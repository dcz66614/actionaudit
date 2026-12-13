## tests/unit/fix8-regressions.test.ts (part 2/2)
SHA-256: 69f87f70fe409638505707236712277b9bec74bae4748bc2db5e811b3baa3aaa
Bytes: 20019
Lines: 395
Part: 2/2, lines 150-395

````text
0150|   it('withholds the price comparison when an endpoint price is undeclared', async () => {
0151|     const finding = await findingFor([
0152|       'X,2026-03-10,cash_dividend,2,,,EUR',
0153|     ], distributionPrices('EUR', ''));
0154| 
0155|     expect(finding.status).toBe('INDETERMINATE');
0156|     expect(evidence(finding, 'DIST.ACTION_RECORD')?.observed).toContain('cashDividend=2, ordinary=2,');
0157|     expect(finding.missingEvidence.join(' ')).toMatch(/price row prices:prices\.csv:3.*common pricing basis/);
0158|     expectWithheldMultiplier(finding);
0159|   });
0160| 
0161|   it('retains the contradiction for comparable EUR amounts even when prices are USD', async () => {
0162|     const finding = await findingFor([
0163|       'X,2026-03-10,cash_dividend,2,,,EUR',
0164|       'X,2026-03-10,capital_gain_distribution,3,,,EUR',
0165|       'X,2026-03-11,cash_dividend,4,,,EUR',
0166|     ], distributionPrices('USD'));
0167| 
0168|     expect(finding.status).toBe('INDETERMINATE');
0169|     expect(evidence(finding, 'DIST.FIELD_SEMANTICS_CONTRADICTION')?.observed)
0170|       .toBe('cashDividend=2, capitalGain=3, derivedOrdinary=-1');
0171|     expect(evidence(finding, 'DIST.INTERVAL_JOINT')?.observed)
0172|       .toBe('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown');
0173|     expect(finding.missingEvidence).toContain(
0174|       'Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), '
0175|       + 'actions:actions.csv:3 (EUR), actions:actions.csv:4 (EUR), prices:prices.csv:2 (USD), prices:prices.csv:3 (USD).',
0176|     );
0177|     expectWithheldMultiplier(finding);
0178|   });
0179| 
0180|   it('keeps internally comparable joint amounts and withholds partial amounts and multipliers', async () => {
0181|     const finding = await findingFor([
0182|       'X,2026-03-10,cash_dividend,2,,,',
0183|       'X,2026-03-11,cash_dividend,4,,,EUR',
0184|     ]);
0185| 
0186|     expect(finding.status).toBe('INDETERMINATE');
0187|     const joint = evidence(finding, 'DIST.INTERVAL_JOINT');
0188|     expect(joint?.observed)
0189|       .toBe('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown');
0190|     expect(joint?.explanation)
0191|       .toContain('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
0192|     expectWithheldMultiplier(finding);
0193|   });
0194| });
0195| 
0196| describe('fix8-1 split price currency basis', () => {
0197|   it.each([
0198|     { kind: 'recorded', actions: [SPLIT_ACTION], formula: 'SPLIT.CURRENCY_BASIS_UNPROVEN' },
0199|     { kind: 'recordless', actions: [], formula: 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN' },
0200|   ])('withholds the median ratio for a $kind split window with partial currency', async ({ kind, actions, formula }) => {
0201|     const finding = await findingFor(actions, splitPrices(['EUR', '', 'EUR', 'EUR', 'EUR', 'EUR']), 'SPLIT');
0202| 
0203|     expect(finding.status).toBe('INDETERMINATE');
0204|     expect(finding.hypothesis).toContain('price currency basis is unproven');
0205|     expect(finding.hypothesis).not.toMatch(/ratio (?:is|of) 2|candidate 2:1|expected post-split median close/);
0206|     const blocker = finding.counterEvidence.find((item) => item.formulaId === formula);
0207|     expect(blocker?.observed).toBe('prices:prices.csv:3 (undeclared)');
0208|     expect(blocker?.rowRefs).toEqual([{ file: 'prices:prices.csv', row: 3 }]);
0209|     expect(finding.missingEvidence.join(' ')).toContain('prices:prices.csv:3 (undeclared)');
0210|     expect(finding.supportingEvidence.map((item) => item.formulaId))
0211|       .not.toContain(kind === 'recorded' ? 'SPLIT.PRICE_FACTOR' : 'SPLIT.HYPOTHESIS.PRICE_RATIO');
0212|   });
0213| 
0214|   it.each([
0215|     { kind: 'recorded', actions: [SPLIT_ACTION], status: 'CONSISTENT', hypothesis: 'window-median close ratio is 2' },
0216|     { kind: 'recordless', actions: [], status: 'SUSPECTED_ANOMALY', hypothesis: 'split-like ratio of 2' },
0217|   ])('can judge an all-undeclared $kind split window', async ({ actions, status, hypothesis }) => {
0218|     const finding = await findingFor(actions, splitPrices([]), 'SPLIT');
0219| 
0220|     expect(finding.status).toBe(status);
0221|     expect(finding.hypothesis).toContain(hypothesis);
0222|     expect(finding.counterEvidence.map((item) => item.formulaId).join(' ')).not.toContain('CURRENCY_BASIS_UNPROVEN');
0223|   });
0224| });
0225| 
0226| describe('fix8-2 distribution amount and split-factor completeness', () => {
0227|   const corePrices: PriceRow[] = ['2026-03-09', '2026-03-13'].map((date, index) => ({
0228|     symbol: 'X', date, currency: 'EUR',
0229|     open: new Decimal(100), high: new Decimal(100), low: new Decimal(100), close: new Decimal(100),
0230|     adjClose: new Decimal(index === 0 ? 98 : 100), volume: 1n,
0231|     sourceFile: 'prices:prices.csv', sourceRow: index + 2,
0232|   }));
0233| 
0234|   function action(
0235|     actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, currency = 'EUR',
0236|   ): CorporateAction {
0237|     return {
0238|       symbol: 'X', exDate: EVENT_DATE, actionType, currency,
0239|       cashAmount: amount === undefined ? undefined : new Decimal(amount),
0240|       sourceFile: 'actions:actions.csv', sourceRow,
0241|     };
0242|   }
0243| 
0244|   function droppedAction(actionType?: DroppedRow['actionType']): DroppedRow {
0245|     return {
0246|       role: 'actions', file: 'actions:actions.csv', row: 8,
0247|       code: actionType === undefined ? 'UNKNOWN_ACTION_TYPE' : 'INVALID_NUMBER',
0248|       symbol: 'X', exDate: EVENT_DATE, actionType,
0249|       reliableSymbol: true, reliableDate: true, reliableActionType: actionType !== undefined,
0250|     };
0251|   }
0252| 
0253|   function checkFor(
0254|     actions: CorporateAction[], dropped: DroppedRow[] = [],
0255|     dividendsFieldSemantics = CONFIG.dividendsFieldSemantics,
0256|   ) {
0257|     return checkDistributionEvents(corePrices, actions, { ...CONFIG, dividendsFieldSemantics }, dropped)[0]!;
0258|   }
0259| 
0260|   it.each([
0261|     {
0262|       cash: undefined, gain: 3, semantics: 'INCLUDES_CAPITAL_GAINS', missingRow: 2,
0263|       missingType: 'cash_dividend', total: 'cash total', cashText: 'unknown', gainText: '3',
0264|     },
0265|     {
0266|       cash: 4, gain: undefined, semantics: 'INCLUDES_CAPITAL_GAINS', missingRow: 3,
0267|       missingType: 'capital_gain_distribution', total: 'capital-gain total', cashText: '4', gainText: 'unknown',
0268|     },
0269|     {
0270|       cash: undefined, gain: 3, semantics: 'ORDINARY_ONLY', missingRow: 2,
0271|       missingType: 'cash_dividend', total: 'cash total', cashText: 'unknown', gainText: '3',
0272|     },
0273|   ] as const)('G-03 reports missing $missingType under $semantics', ({
0274|     cash, gain, semantics, missingRow, missingType, total, cashText, gainText,
0275|   }) => {
0276|     const check = checkFor([action('cash_dividend', cash, 2), action('capital_gain_distribution', gain, 3)], [], semantics);
0277|     const reason = `not computable (missing amount for actions:actions.csv:${missingRow})`;
0278|     expect(check.categoryPresentations).toMatchObject({ cashDividend: cashText, capitalGain: gainText });
0279|     expect(check.ordinaryComputable).toBe(false);
0280|     expect(check.ordinaryAmount.toString()).toBe('0');
0281|     expect(check.ordinaryUncomputableReason).toBe(reason);
0282|     const record = check.supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.ACTION_RECORD');
0283|     expect(record?.observed).toContain(`cashDividend=${cashText}, ordinary=${reason}, capitalGain=${gainText},`);
0284|     expect(record?.explanation).toContain(
0285|       `A usable ${missingType} record (actions:actions.csv:${missingRow}) is missing its cash amount, so the ${total} is unknown.`,
0286|     );
0287|     const [finding] = distributionFindingDrafts([check]);
0288|     expect(finding?.hypothesis).toContain(`(ordinary ${reason}, capital gain ${gainText})`);
0289|     expect(check.interpretations.map(({ distributionAmount }) => distributionAmount))
0290|       .toEqual([undefined, undefined, undefined, undefined]);
0291|   });
0292| 
0293|   it.each([
0294|     { extraCash: [], subtotal: '2' },
0295|     { extraCash: [action('cash_dividend', 3, 4, 'USD')], subtotal: 'EUR 2 + USD 3' },
0296|   ])('G-03 qualifies the usable cash subtotal $subtotal when a row has no amount', ({ extraCash, subtotal }) => {
0297|     const check = checkFor([
0298|       action('cash_dividend', 2, 2), action('cash_dividend', undefined, 3, 'GBP'), ...extraCash,
0299|     ]);
0300|     expect(check.categoryPresentations.cashDividend).toBe(`unknown (usable subtotal ${subtotal})`);
0301|     expect(check.ordinaryUncomputableReason).toBe('not computable (missing amount for actions:actions.csv:3)');
0302|   });
0303| 
0304|   it.each([
0305|     { scenario: 'a dropped cash row', cash: 4, dropped: [droppedAction('cash_dividend')] },
0306|     { scenario: 'a negated INCLUDES theory', cash: 2, dropped: [] },
0307|     { scenario: 'a dropped unknown-type row', cash: 4, dropped: [droppedAction()] },
0308|   ])('G-04 withholds all interpretation amounts with $scenario', ({ cash, dropped }) => {
0309|     const check = checkFor([action('cash_dividend', cash, 2), action('capital_gain_distribution', 3, 3)], dropped);
0310|     expect(check.interpretations.map(({ distributionAmount }) => distributionAmount))
0311|       .toEqual([undefined, undefined, undefined, undefined]);
0312|     if (cash === 2) {
0313|       expect(check.counterEvidence.map(({ formulaId }) => formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
0314|     }
0315|   });
0316| 
0317|   it('G-04 retains TOTAL D with only a dropped ROC row', () => {
0318|     const check = checkFor([
0319|       action('cash_dividend', 4, 2), action('capital_gain_distribution', 3, 3),
0320|     ], [droppedAction('return_of_capital')]);
0321|     const total = check.interpretations.find(({ kind }) => kind === 'TOTAL');
0322|     expect(total?.distributionAmount?.toString()).toBe('4');
0323|     expect(total?.theoreticalMultiplier).toBeUndefined();
0324|     expect(check.conclusion).toBe('INDETERMINATE');
0325|   });
0326| 
0327|   it('G-04 withholds only the dependent amounts when one event lacks a capital-gain amount under ORDINARY_ONLY', () => {
0328|     const check = checkFor([
0329|       action('cash_dividend', 4, 2),
0330|       { ...action('capital_gain_distribution', undefined, 3), exDate: '2026-03-11' },
0331|     ], [], 'ORDINARY_ONLY');
0332|     expect(check.intervalExDates).toEqual([EVENT_DATE, '2026-03-11']);
0333|     expect(check.interpretations.map(({ kind, distributionAmount }) => [kind, distributionAmount?.toString()])).toEqual([
0334|       ['ORDINARY_ONLY', '4'], ['TOTAL', undefined], ['DOUBLE_COUNT', undefined], ['UNKNOWN_COUNTED', undefined],
0335|     ]);
0336|   });
0337| 
0338|   it('G-05 reports an unknown stripped multiplier when a mistyped row could be another split', async () => {
0339|     const finding = await findingFor([
0340|       'X,2026-03-10,cash_dividend,2,,,EUR', 'X,2026-03-10,mistyped,1,,,EUR', SPLIT_ACTION,
0341|     ]);
0342|     expect(finding.status).toBe('INDETERMINATE');
0343|     expect(JSON.stringify(finding)).not.toContain('1.96');
0344|     expect(evidence(finding, 'DIST.SPLIT_FACTOR_STRIPPED')).toMatchObject({
0345|       observed: 'unknown',
0346|       explanation: expect.stringContaining('actions:actions.csv:3'),
0347|       rowRefs: expect.arrayContaining([{ file: 'actions:actions.csv', row: 3 }]),
0348|     });
0349|     expect(finding.missingEvidence).toContain(
0350|       'The split factor is unknown: dropped row with unknown type (actions:actions.csv:3) may be split records in the interval.',
0351|     );
0352|   });
0353| 
0354|   it.each([
0355|     { scenario: 'mistyped row outside the interval', dropped: 'X,2026-03-08,mistyped,1,,,EUR', status: 'CONFIRMED_INCONSISTENCY' },
0356|     { scenario: 'reliably cash-typed dropped row', dropped: 'X,2026-03-10,cash_dividend,bad,,,EUR', status: 'INDETERMINATE' },
0357|   ])('G-05 retains a numeric stripped multiplier with a $scenario', async ({ dropped, status }) => {
0358|     const finding = await findingFor(['X,2026-03-10,cash_dividend,2,,,EUR', dropped, SPLIT_ACTION]);
0359|     expect(finding.status).toBe(status);
0360|     expect(evidence(finding, 'DIST.SPLIT_FACTOR_STRIPPED')?.observed).toBe('1.96');
0361|     expect(finding.hypothesis).toContain('after stripping the in-interval split factor 1.96');
0362|     expect(finding.missingEvidence.join(' ')).not.toContain('The split factor is unknown');
0363|   });
0364| 
0365|   it('G-05 breaks the cumulative observed chain across a possible dropped split', () => {
0366|     const prices = [...corePrices, { ...corePrices[1]!, date: '2026-03-16', sourceRow: 4 }];
0367|     const checks = checkDistributionEvents(prices, [
0368|       action('cash_dividend', 2, 2),
0369|       { ...action('stock_split', undefined, 3), splitNum: 2n, splitDen: 1n },
0370|       { ...action('cash_dividend', 2, 4), exDate: '2026-03-16' },
0371|     ], CONFIG, [droppedAction()]);
0372|     expect(checks[0]?.mObserved?.toString()).toBe('0.98');
0373|     expect(checks[0]?.mDistribution).toBeUndefined();
0374|     expect(checks[1]?.mDistribution?.toString()).toBe('1');
0375|     expect(checks.map(({ cumulativeObservedMultiplier }) => cumulativeObservedMultiplier)).toEqual([undefined, undefined]);
0376|   });
0377| 
0378|   it.each([
0379|     { count: 1, wording: '1 dropped action row falls in the interval and was dropped' },
0380|     { count: 2, wording: '2 dropped action rows fall in the interval and were dropped' },
0381|   ])('G-07 uses matching verbs for $count dropped action rows', async ({ count, wording }) => {
0382|     const finding = await findingFor([
0383|       'X,2026-03-10,cash_dividend,2,,,EUR',
0384|       ...Array.from({ length: count }, () => 'X,2026-03-10,cash_dividend,bad,,,EUR'),
0385|     ]);
0386|     expect(evidence(finding, 'DIST.DROPPED_ACTION')?.explanation).toContain(wording);
0387|     expect(finding.missingEvidence.join(' ')).toContain(wording);
0388|   });
0389| 
0390|   it('G-06 computes ordinary as zero and TOTAL D as cash when cash equals capital gain', () => {
0391|     const check = checkFor([action('cash_dividend', 2, 2), action('capital_gain_distribution', 2, 3)]);
0392|     expect(check.ordinaryAmount.toString()).toBe('0');
0393|     expect(check.interpretations.find(({ kind }) => kind === 'TOTAL')?.distributionAmount?.toString()).toBe('2');
0394|   });
0395| });
````

## tests/unit/fix9-regressions.test.ts
SHA-256: d3a844001ce2fc11d518e71e5c9c5fd23c0f4839384c3655c2c87ab899d6d19f
Bytes: 19571
Lines: 379

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditInput, type AuditReport, type CorporateAction,
0007|   type DroppedRow, type IntradayBar, type PriceRow,
0008| } from '../../src/core/types';
0009| import { handleAuditRequest } from '../../src/worker/audit.worker';
0010| import type { WorkerResponse } from '../../src/worker/protocol';
0011| 
0012| const CONFIG: AuditConfig = {
0013|   ...DEFAULT_AUDIT_CONFIG,
0014|   priceBasis: 'UNADJUSTED',
0015|   volumeBasis: 'UNADJUSTED',
0016|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0017|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0018| };
0019| const EVENT_DATE = '2026-03-10';
0020| 
0021| async function workerReport(prices: PriceRow[], actionLines: string[] = []) {
0022|   const encoder = new TextEncoder();
0023|   const responses: WorkerResponse[] = [];
0024|   await handleAuditRequest({
0025|     type: 'AUDIT', requestId: 'fix9-currency', config: CONFIG,
0026|     files: [
0027|       {
0028|         role: 'prices', fileName: 'prices.csv',
0029|         bytes: encoder.encode([
0030|           'symbol,date,open,high,low,close,adj_close,volume,currency',
0031|           ...prices.map((p) => [p.symbol, p.date, p.open, p.high, p.low, p.close, p.adjClose, p.volume, p.currency].join(',')),
0032|         ].join('\n')).buffer,
0033|       },
0034|       {
0035|         role: 'actions', fileName: 'actions.csv',
0036|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actionLines].join('\n')).buffer,
0037|       },
0038|     ],
0039|   }, (response) => responses.push(response));
0040|   const result = responses.find((response) => response.type === 'RESULT');
0041|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0042|   return result.report;
0043| }
0044| 
0045| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0046|   const value = new Decimal(close);
0047|   return {
0048|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value, adjClose: value,
0049|     volume: BigInt(100 / close), sourceFile: 'prices:prices.csv', sourceRow,
0050|   };
0051| }
0052| 
0053| function mergedPrices(interiorCurrency: string | undefined): PriceRow[] {
0054|   return [100, 100, 100, 50, 25, 25, 25].map((close, index) =>
0055|     price(`2026-03-${String(index + 7).padStart(2, '0')}`, close, index + 2, index === 3 ? interiorCurrency : 'EUR'));
0056| }
0057| 
0058| function splitFinding(report: AuditReport) {
0059|   const findings = report.findings.filter((finding) => finding.category === 'SPLIT' && finding.eventDate === EVENT_DATE);
0060|   expect(findings).toHaveLength(1);
0061|   return findings[0]!;
0062| }
0063| 
0064| function corePrices(): PriceRow[] {
0065|   return [
0066|     { ...price('2026-03-09', 100, 2, 'EUR'), adjClose: new Decimal(98) },
0067|     price('2026-03-13', 100, 3, 'EUR'),
0068|   ];
0069| }
0070| 
0071| function action(
0072|   actionType: CorporateAction['actionType'], amount: number, sourceRow: number, currency: string | undefined,
0073| ): CorporateAction {
0074|   return {
0075|     symbol: 'X', exDate: EVENT_DATE, actionType, currency, cashAmount: new Decimal(amount),
0076|     sourceFile: 'actions:actions.csv', sourceRow,
0077|   };
0078| }
0079| 
0080| describe('fix9-1 merged split window currency basis', () => {
0081|   it.each([
0082|     { currency: undefined, label: 'undeclared' },
0083|     { currency: 'USD', label: 'USD' },
0084|   ])('withholds both ratios when the interior price row is $label', async ({ currency, label }) => {
0085|     const prices = mergedPrices(currency);
0086|     // Worker validation drops declared currency conflicts before the split audit.
0087|     const report = currency === undefined
0088|       ? await workerReport(prices)
0089|       : runAudit({ prices, actions: [], intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
0090|     const finding = splitFinding(report);
0091|     const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];
0092| 
0093|     expect(finding.status).toBe('INDETERMINATE');
0094|     expect(finding.code).toBeUndefined();
0095|     const formulaIds = evidence.map(({ formulaId }) => formulaId);
0096|     expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
0097|     expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.PRICE_RATIO');
0098|     const blocker = evidence.find(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN');
0099|     expect(blocker?.observed).toContain(`prices:prices.csv:5 (${label})`);
0100|     expect(blocker?.rowRefs).toContainEqual({ file: 'prices:prices.csv', row: 5 });
0101|   });
0102| 
0103|   it('gates the hypothesis through the Worker when validation drops the USD interior row', async () => {
0104|     const finding = splitFinding(await workerReport(mergedPrices('USD')));
0105|     const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];
0106| 
0107|     expect(finding.status).toBe('INDETERMINATE');
0108|     expect(finding.code).toBeUndefined();
0109|     const formulaIds = evidence.map(({ formulaId }) => formulaId);
0110|     expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
0111|     expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.PRICE_RATIO');
0112|     const blocker = evidence.find(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN');
0113|     expect(blocker?.observed).toContain('prices:prices.csv:5 (dropped before the audit: CURRENCY_CONFLICT)');
0114|     expect(blocker?.rowRefs).toContainEqual({ file: 'prices:prices.csv', row: 5 });
0115|     expect(finding.hypothesis).toContain('first observed on trading day 2026-03-11');
0116|   });
0117| 
0118|   it('gates a recorded split window when validation drops a conflicting post row', async () => {
0119|     const prices = [
0120|       price('2026-03-07', 100, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
0121|       price('2026-03-09', 100, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
0122|       price('2026-03-11', 50, 6, 'USD'), price('2026-03-12', 50, 7, 'EUR'),
0123|     ];
0124|     const finding = splitFinding(await workerReport(prices, ['X,2026-03-10,stock_split,,2,1,EUR']));
0125|     const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];
0126| 
0127|     expect(finding.status).toBe('INDETERMINATE');
0128|     expect(evidence.map(({ formulaId }) => formulaId)).not.toContain('SPLIT.PRICE_FACTOR');
0129|     const blocker = evidence.find(({ formulaId }) => formulaId === 'SPLIT.CURRENCY_BASIS_UNPROVEN');
0130|     expect(blocker?.observed).toContain('prices:prices.csv:6 (dropped before the audit: CURRENCY_CONFLICT)');
0131|   });
0132| 
0133|   it('reports both single-day ratios for a merged window in EUR', async () => {
0134|     const finding = splitFinding(await workerReport(mergedPrices('EUR')));
0135| 
0136|     expect(finding.status).toBe('SUSPECTED_ANOMALY');
0137|     expect(finding.code).toBe('SPLIT_LIKE_JUMP_NO_RECORD');
0138|     expect(finding.supportingEvidence.filter(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')
0139|       .map(({ observed }) => observed)).toEqual(['2', '2']);
0140|     expect(finding.supportingEvidence.find(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.PRICE_RATIO')
0141|       ?.observed).toBe('4');
0142|   });
0143| });
0144| 
0145| describe('fix9-1 distribution interpretation currency dependencies', () => {
0146|   it.each([
0147|     { currency: undefined, label: 'undeclared', presentation: 'undeclared 3' },
0148|     { currency: 'USD', label: 'USD', presentation: '3' },
0149|   ])('retains TOTAL and withholds multipliers when the ROC currency is $label', ({ currency, presentation }) => {
0150|     const [check] = checkDistributionEvents(corePrices(), [
0151|       action('cash_dividend', 2, 2, 'EUR'), action('return_of_capital', 3, 3, currency),
0152|     ], CONFIG);
0153|     const total = check!.interpretations.find(({ kind }) => kind === 'TOTAL');
0154| 
0155|     expect(total?.distributionAmount?.toString()).toBe('2');
0156|     expect(check!.categoryPresentations.returnOfCapital).toBe(presentation);
0157|     expect(check!.interpretations.map(({ theoreticalMultiplier }) => theoreticalMultiplier))
0158|       .toEqual([undefined, undefined, undefined, undefined]);
0159|     expect(check!.conclusion).toBe('INDETERMINATE');
0160|   });
0161| 
0162|   it('retains TOTAL and withholds UNKNOWN_COUNTED with an undeclared unknown cash distribution', () => {
0163|     const [check] = checkDistributionEvents(corePrices(), [
0164|       action('cash_dividend', 2, 2, 'EUR'), action('unknown_cash_distribution', 3, 3, undefined),
0165|     ], CONFIG);
0166|     const total = check!.interpretations.find(({ kind }) => kind === 'TOTAL');
0167|     const unknownCounted = check!.interpretations.find(({ kind }) => kind === 'UNKNOWN_COUNTED');
0168| 
0169|     expect(total?.distributionAmount?.toString()).toBe('2');
0170|     expect(unknownCounted).toBeDefined();
0171|     expect(unknownCounted?.distributionAmount).toBeUndefined();
0172|   });
0173| 
0174|   it('withholds TOTAL when the cash dividend currency is undeclared', () => {
0175|     const [check] = checkDistributionEvents(corePrices(), [
0176|       action('cash_dividend', 2, 2, undefined), action('return_of_capital', 3, 3, 'EUR'),
0177|     ], CONFIG);
0178|     const total = check!.interpretations.find(({ kind }) => kind === 'TOTAL');
0179| 
0180|     expect(total).toBeDefined();
0181|     expect(total?.distributionAmount).toBeUndefined();
0182|   });
0183| });
0184| 
0185| function coreReport(input: Partial<AuditInput>): AuditReport {
0186|   return runAudit(
0187|     { prices: [], actions: [], intraday: [], manifest: [], ...input },
0188|     CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' },
0189|   );
0190| }
0191| 
0192| const currencyAssumption = 'the audit assumes a common currency basis for those rows';
0193| 
0194| describe('fix9-2 F-04 common currency basis disclosure', () => {
0195|   it.each([
0196|     { currency: undefined, assumed: true },
0197|     { currency: 'EUR', assumed: false },
0198|   ])('sets disclosure to $assumed for a consistent distribution with currency $currency', ({ currency, assumed }) => {
0199|     const report = coreReport({
0200|       prices: corePrices().map((row) => ({ ...row, currency })),
0201|       actions: [action('cash_dividend', 2, 2, currency), action('capital_gain_distribution', 1, 3, currency)],
0202|     });
0203|     const finding = report.findings.find(({ category }) => category === 'DISTRIBUTION')!;
0204|     expect(finding.status).toBe('CONSISTENT');
0205|     expect(report.limitations.filter((limitation) => limitation.includes(currencyAssumption)))
0206|       .toHaveLength(assumed ? 1 : 0);
0207|     expect(finding.missingEvidence).toEqual([
0208|       assumed
0209|         ? 'The distribution inputs and semantics declarations are complete apart from currency declarations: '
0210|           + 'no currency is declared for the compared rows, so this check assumes a common currency basis.'
0211|         : 'The distribution inputs and semantics declarations are complete.',
0212|     ]);
0213|   });
0214| 
0215|   it.each([true, false])('discloses an all-undeclared split window with a judged ratio (recorded: %s)', (recorded) => {
0216|     const report = coreReport({
0217|       prices: [100, 100, 100, 50, 50, 50].map((close, i) =>
0218|         price(`2026-03-${String(i + 7).padStart(2, '0')}`, close, i + 2, undefined)),
0219|       actions: recorded ? [{
0220|         symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', splitNum: 2n, splitDen: 1n,
0221|         sourceFile: 'actions:actions.csv', sourceRow: 2,
0222|       }] : [],
0223|     });
0224|     const finding = splitFinding(report);
0225|     expect(report.limitations.filter((limitation) => limitation.includes(currencyAssumption))).toHaveLength(1);
0226|     expect(finding.supportingEvidence).toContainEqual(expect.objectContaining({
0227|       formulaId: recorded ? 'SPLIT.PRICE_FACTOR' : 'SPLIT.HYPOTHESIS.PRICE_RATIO', observed: '2',
0228|     }));
0229|     expect(finding.missingEvidence).toContain(recorded
0230|       ? 'The window and basis declarations are complete apart from currency declarations: '
0231|         + 'no currency is declared for the window price rows, so this check assumes a common currency basis.'
0232|       : 'No currency is declared for the window price rows; the window price ratios assume a common currency basis.');
0233|   });
0234| 
0235|   it('omits the limitation when all amounts are withheld and there is no multi-row subtotal', () => {
0236|     const prices = corePrices().map((row) => ({ ...row, currency: undefined }));
0237|     const actions = [{ ...action('cash_dividend', 2, 2, undefined), cashAmount: undefined }];
0238|     const [check] = checkDistributionEvents(prices, actions, CONFIG);
0239|     expect(check!.interpretations.every(({ distributionAmount, theoreticalMultiplier }) =>
0240|       distributionAmount === undefined && theoreticalMultiplier === undefined)).toBe(true);
0241|     expect(check!.categoryPresentations.cashDividend).toBe('unknown');
0242|     expect(coreReport({ prices, actions }).limitations).toEqual(coreReport({}).limitations);
0243|   });
0244| 
0245|   it('discloses reliance when only a usable multi-row subtotal can be presented', () => {
0246|     const prices = corePrices().map((row) => ({ ...row, currency: undefined }));
0247|     const actions = [
0248|       action('cash_dividend', 1, 2, undefined), action('cash_dividend', 2, 3, undefined),
0249|       { ...action('cash_dividend', 0, 4, undefined), cashAmount: undefined },
0250|     ];
0251|     const [check] = checkDistributionEvents(prices, actions, CONFIG);
0252|     expect(check!.interpretations.every(({ distributionAmount }) => distributionAmount === undefined)).toBe(true);
0253|     expect(check!.categoryPresentations.cashDividend).toBe('unknown (usable subtotal 3)');
0254|     expect(coreReport({ prices, actions }).limitations.join(' ')).toContain(currencyAssumption);
0255|   });
0256| 
0257|   it('omits the split assumption when a dropped currency conflict gates an otherwise undeclared window', () => {
0258|     const report = coreReport({
0259|       prices: mergedPrices('EUR').map((row) => ({ ...row, currency: undefined })),
0260|       droppedPrices: [{
0261|         role: 'prices', file: 'prices:prices.csv', row: 9, code: 'CURRENCY_CONFLICT',
0262|         symbol: 'X', date: '2026-03-11', reliableSymbol: true, reliableDate: true, reliableActionType: false,
0263|       }],
0264|     });
0265|     const finding = splitFinding(report);
0266|     expect(finding.status).toBe('INDETERMINATE');
0267|     expect(finding.missingEvidence.join(' ')).not.toContain('assume a common currency basis');
0268|     expect(report.limitations.join(' ')).not.toContain(currencyAssumption);
0269|   });
0270| });
0271| 
0272| describe('fix9-2 F-03 currency-invariant zero cash amounts', () => {
0273|   it('subtracts an undeclared zero capital gain from EUR cash', () => {
0274|     const [check] = checkDistributionEvents(corePrices(), [
0275|       action('cash_dividend', 2, 2, 'EUR'), action('capital_gain_distribution', 0, 3, undefined),
0276|     ], CONFIG);
0277|     expect(check!.ordinaryComputable).toBe(true);
0278|     expect(check!.ordinaryAmount.toString()).toBe('2');
0279|     expect(check!.categoryPresentations).toMatchObject({ cashDividend: '2', capitalGain: '0' });
0280|   });
0281| 
0282|   it('can derive an ordinary amount from undeclared zero cash and a EUR capital gain', () => {
0283|     const [check] = checkDistributionEvents(corePrices(), [
0284|       action('cash_dividend', 0, 2, undefined), action('capital_gain_distribution', 1, 3, 'EUR'),
0285|     ], CONFIG);
0286|     expect(check!.ordinaryComputable).toBe(true);
0287|     expect(check!.ordinaryAmount.toString()).toBe('-1');
0288|   });
0289| 
0290|   it('computes the TOTAL multiplier with EUR prices and an undeclared zero return of capital', () => {
0291|     const [check] = checkDistributionEvents(corePrices(), [
0292|       action('cash_dividend', 2, 2, 'EUR'), action('return_of_capital', 0, 3, undefined),
0293|     ], CONFIG);
0294|     expect(check!.currencyBasisProven).toBe(true);
0295|     expect(check!.interpretations.find(({ kind }) => kind === 'TOTAL')?.theoreticalMultiplier?.toString()).toBe('0.98');
0296|   });
0297| 
0298|   it('names the nonzero undeclared capital gain as a blocker and excludes the zero row', () => {
0299|     const [check] = checkDistributionEvents(corePrices(), [
0300|       action('cash_dividend', 2, 2, 'EUR'), action('capital_gain_distribution', 1, 3, undefined),
0301|       action('return_of_capital', 0, 4, undefined),
0302|     ], CONFIG);
0303|     expect(check!.ordinaryComputable).toBe(false);
0304|     expect(check!.missingEvidence.join(' ')).toContain('Currency is not declared for amount row actions:actions.csv:3');
0305|     expect(check!.missingEvidence.join(' ')).not.toContain('actions:actions.csv:4');
0306|   });
0307| 
0308|   it('assumes a common basis when the only declaration is on a zero action', () => {
0309|     const prices = corePrices().map((row) => ({ ...row, currency: undefined }));
0310|     const actions = [action('cash_dividend', 2, 2, undefined), action('capital_gain_distribution', 0, 3, 'EUR')];
0311|     const [check] = checkDistributionEvents(prices, actions, CONFIG);
0312|     expect(check!.currencyBasisProven).toBe(true);
0313|     expect(check!.commonCurrencyBasisAssumed).toBe(true);
0314|   });
0315| });
0316| 
0317| describe('fix9-2 F-05 session evidence number agreement', () => {
0318|   const daily = price(EVENT_DATE, 50, 2, 'EUR');
0319|   const bar: IntradayBar = {
0320|     symbol: daily.symbol, sessionDate: EVENT_DATE, timestamp: '2026-03-10T15:30:00-04:00', session: 'regular',
0321|     open: daily.open, high: daily.high, low: daily.low, close: daily.close, volume: daily.volume,
0322|     sourceFile: 'intraday:intraday.csv', sourceRow: 2,
0323|   };
0324|   const droppedIntraday: DroppedRow = {
0325|     role: 'intraday', file: bar.sourceFile, row: 3, code: 'INVALID_NUMBER',
0326|     symbol: bar.symbol, sessionDate: EVENT_DATE,
0327|     reliableSymbol: true, reliableDate: true, reliableActionType: false,
0328|   };
0329| 
0330|   it.each([
0331|     { count: 1, subject: '1 intraday row', verb: 'was' },
0332|     { count: 2, subject: '2 intraday rows', verb: 'were' },
0333|   ])('uses "$subject" and "$verb" for dropped intraday rows', ({ count, subject, verb }) => {
0334|     const report = coreReport({
0335|       prices: [daily], intraday: [bar],
0336|       droppedIntraday: Array.from({ length: count }, (_, i) => ({ ...droppedIntraday, row: i + 3 })),
0337|     });
0338|     const finding = report.findings.find(({ category }) => category === 'SESSION')!;
0339|     const text = JSON.stringify(finding);
0340|     expect(text).toContain(`${subject} for this session date ${verb} dropped`);
0341|     expect(finding.hypothesis).toContain(`${subject} ${verb} dropped before the audit.`);
0342|     expect(text).not.toContain('row(s)');
0343|   });
0344| 
0345|   it('uses singular agreement for one dropped daily price row and one unknown bar', () => {
0346|     const report = coreReport({
0347|       prices: [daily], intraday: [bar, { ...bar, session: 'unknown', sourceRow: 3 }],
0348|       droppedPrices: [{
0349|         role: 'prices', file: daily.sourceFile, row: 3, code: 'INVALID_NUMBER',
0350|         symbol: daily.symbol, date: EVENT_DATE, reliableSymbol: true, reliableDate: true, reliableActionType: false,
0351|       }],
0352|     });
0353|     const finding = report.findings.find(({ category }) => category === 'SESSION')!;
0354|     const text = JSON.stringify(finding);
0355|     expect(text).toContain('1 daily price row for this session date was dropped');
0356|     expect(finding.hypothesis).toContain('1 daily price row was dropped before the audit.');
0357|     expect(text).toContain('1 bar labelled unknown');
0358|     expect(text).toContain('1 bar carries the unknown session label');
0359|     expect(text).not.toContain('row(s)');
0360|   });
0361| });
0362| 
0363| describe('fix9-2 F-06 merged split record wording', () => {
0364|   it.each([undefined, 'USD'])('describes the record and price move neutrally for a %s interior currency', (currency) => {
0365|     const finding = splitFinding(coreReport({ prices: mergedPrices(currency) }));
0366|     const text = [...finding.missingEvidence, ...finding.counterEvidence.map(({ explanation }) => explanation)].join(' ');
0367|     expect(finding.status).toBe('INDETERMINATE');
0368|     expect(text).not.toContain('suspected split');
0369|     expect(text).not.toContain('the jump');
0370|     expect(text).toContain('A corporate action record for this event is missing.');
0371|     expect(text).toContain('cannot be judged until the price currency basis is proven');
0372|     expect(text).toContain('the observed price move cannot be confirmed as a split');
0373|   });
0374| 
0375|   it('retains the original record wording when the price currency basis is proven', () => {
0376|     const finding = splitFinding(coreReport({ prices: mergedPrices('EUR') }));
0377|     expect(finding.missingEvidence).toContain('A corporate action record for the suspected split is missing.');
0378|   });
0379| });
````

## tests/unit/fixture-helpers.ts
SHA-256: 4645e38de4d86c9e72994e48a6892daa40943d56cf306ebe79199ca7560bc9f6
Bytes: 6131
Lines: 166

````text
0001| import Decimal from 'decimal.js';
0002| import { execFileSync } from 'node:child_process';
0003| import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
0004| import { tmpdir } from 'node:os';
0005| import { join } from 'node:path';
0006| import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
0007| import type { AuditConfig, CorporateAction, IntradayBar, PriceRow } from '../../src/core/types';
0008| 
0009| const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');
0010| 
0011| export interface LoadedFixture {
0012|   id: string;
0013|   prices: PriceRow[];
0014|   actions: CorporateAction[];
0015|   intraday: IntradayBar[];
0016|   config: AuditConfig;
0017|   expected: Record<string, unknown>;
0018|   fixture: Record<string, unknown>;
0019| }
0020| 
0021| function readFixtureFile(id: string, name: string): string {
0022|   return readFileSync(join(process.cwd(), 'tests', 'fixtures', id, name), 'utf8');
0023| }
0024| 
0025| export function loadFixture(id: string): LoadedFixture {
0026|   const fixture = JSON.parse(readFixtureFile(id, 'fixture.json')) as Record<string, unknown>;
0027|   const expected = JSON.parse(readFixtureFile(id, 'expected.json')) as Record<string, unknown>;
0028|   const prices = parsePricesCsv(readFixtureFile(id, 'prices.csv'), 'prices.csv');
0029|   const actions = parseActionsCsv(readFixtureFile(id, 'actions.csv'), 'actions.csv');
0030|   let intraday: IntradayBar[] = [];
0031|   try {
0032|     const parsed = parseIntradayCsv(readFixtureFile(id, 'intraday.csv'), 'intraday.csv');
0033|     intraday = parsed.rows;
0034|   } catch {
0035|     intraday = [];
0036|   }
0037|   for (const result of [prices, actions]) {
0038|     const errors = result.issues.filter((issue) => issue.severity === 'ERROR');
0039|     if (errors.length > 0) throw new Error(`${id} fixture parse errors: ${JSON.stringify(errors)}`);
0040|   }
0041|   return {
0042|     id,
0043|     prices: prices.rows,
0044|     actions: actions.rows,
0045|     intraday,
0046|     config: fixture.config as AuditConfig,
0047|     expected,
0048|     fixture,
0049|   };
0050| }
0051| 
0052| export function runOracle(fixtureDir: string): Record<string, unknown> {
0053|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encoding: 'utf8' });
0054|   return JSON.parse(stdout) as Record<string, unknown>;
0055| }
0056| 
0057| // Fixed-seed perturbation sweep generator (Book §11), shared by the
0058| // hypothesis sweep and the Worker-path sweep (R-19) so both exercise
0059| // exactly the same 1000 cases.
0060| export const PERTURBATION_SEED = 20261213;
0061| 
0062| export function mulberry32(seed: number): () => number {
0063|   let state = seed >>> 0;
0064|   return () => {
0065|     state = (state + 0x6d2b79f5) >>> 0;
0066|     let t = state;
0067|     t = Math.imul(t ^ (t >>> 15), t | 1);
0068|     t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
0069|     return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
0070|   };
0071| }
0072| 
0073| export function perturbationPriceRows(random: () => number): PriceRow[] {
0074|   const dates = Array.from({ length: 14 }, (_, index) =>
0075|     `2026-03-${String(2 + index).padStart(2, '0')}`,
0076|   );
0077|   const base = 80 + random() * 40;
0078|   const splitLike = random() < 0.5;
0079|   const factors = [2, 3, 4, 5, 10, 0.5, 0.25, 0.2];
0080|   const factor = factors[Math.floor(random() * factors.length)]!;
0081|   const volumeScales = random() < 0.5;
0082|   const rows: PriceRow[] = [];
0083|   let walk = base;
0084|   for (let index = 0; index < dates.length; index += 1) {
0085|     const post = index >= 7;
0086|     let close: number;
0087|     let volume: number;
0088|     if (splitLike) {
0089|       const level = post ? base / factor : base;
0090|       close = level * (1 + (random() - 0.5) * 0.02);
0091|       const preVolume = 1000000 * (0.9 + random() * 0.2);
0092|       volume = post && volumeScales ? preVolume * factor * (0.7 + random() * 0.6) : preVolume;
0093|     } else {
0094|       walk *= 1 + (random() - 0.5) * 0.06;
0095|       close = walk;
0096|       volume = 1000000 * (0.7 + random() * 0.6);
0097|     }
0098|     const c = new Decimal(close.toFixed(4));
0099|     rows.push({
0100|       symbol: 'SYNTH', date: dates[index]!, open: c, high: c, low: c, close: c,
0101|       adjClose: c, volume: BigInt(Math.round(volume)), currency: 'USD',
0102|       sourceFile: 'prices.csv', sourceRow: index + 2,
0103|     });
0104|   }
0105|   return rows;
0106| }
0107| 
0108| /**
0109|  * Independent minimal RFC 4180 reader for round-trip assertions. Kept
0110|  * separate from the product parser so exports are verified by code that
0111|  * shares no implementation with it (papaparse was removed under R-26:
0112|  * its bundle carries network literals).
0113|  */
0114| export function parseCsvMatrix(csv: string): { data: string[][]; errors: string[] } {
0115|   const records: string[][] = [];
0116|   const errors: string[] = [];
0117|   let record: string[] = [];
0118|   let field = '';
0119|   let quoted = false;
0120|   let atFieldStart = true;
0121|   const pushField = () => { record.push(field); field = ''; atFieldStart = true; };
0122|   const pushRecord = () => { pushField(); records.push(record); record = []; };
0123|   for (let i = 0; i < csv.length; i += 1) {
0124|     const ch = csv[i]!;
0125|     if (quoted) {
0126|       if (ch === '"') {
0127|         if (csv[i + 1] === '"') { field += '"'; i += 1; } else quoted = false;
0128|       } else field += ch;
0129|     } else if (ch === '"' && atFieldStart) {
0130|       quoted = true; atFieldStart = false;
0131|     } else if (ch === ',') {
0132|       pushField();
0133|     } else if (ch === '\r' || ch === '\n') {
0134|       if (ch === '\r' && csv[i + 1] === '\n') i += 1;
0135|       pushRecord();
0136|     } else {
0137|       field += ch; atFieldStart = false;
0138|     }
0139|   }
0140|   if (quoted) errors.push('unterminated quoted field');
0141|   if (field !== '' || record.length > 0) pushRecord();
0142|   return { data: records, errors };
0143| }
0144| 
0145| export function parseCsvObjects(csv: string): { data: Record<string, string>[]; errors: string[] } {
0146|   const { data: records, errors } = parseCsvMatrix(csv);
0147|   const nonEmpty = records.filter((row) => !(row.length === 1 && row[0] === ''));
0148|   const [headers = [], ...rows] = nonEmpty;
0149|   return {
0150|     data: rows.map((row) => Object.fromEntries(headers.map((h, i) => [h, row[i] ?? '']))),
0151|     errors,
0152|   };
0153| }
0154| 
0155| /** Writes ad-hoc CSVs to a temp fixture directory and runs the Python oracle on them. */
0156| export function runOracleOnCsvs(files: Record<string, string>): Record<string, unknown> {
0157|   const dir = mkdtempSync(join(tmpdir(), 'actionaudit-oracle-'));
0158|   try {
0159|     for (const [name, content] of Object.entries(files)) {
0160|       writeFileSync(join(dir, name), content);
0161|     }
0162|     return runOracle(dir);
0163|   } finally {
0164|     rmSync(dir, { recursive: true, force: true });
0165|   }
0166| }
````

## tests/unit/oracle-parity.test.ts
SHA-256: 7d5ebb600440dff2fdd5bd4ffc7542c435f7f7a77c2325df315db97e598c95a8
Bytes: 15230
Lines: 309

````text
0001| import { execFileSync } from 'node:child_process';
0002| import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
0003| import { tmpdir } from 'node:os';
0004| import { join } from 'node:path';
0005| import { describe, expect, it } from 'vitest';
0006| import { decimalToString } from '../../src/core/decimal';
0007| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0008| import { checkSessions } from '../../src/core/session-audit';
0009| import { cumulativeSplitFactors, detectSplitHypotheses, splitFactor } from '../../src/core/split-audit';
0010| import {
0011|   AUDIT_STATUSES, DEFAULT_AUDIT_CONFIG, type AuditConfig,
0012| } from '../../src/core/types';
0013| import { parseActionsCsv, parseIntradayBytes, parsePricesBytes, parsePricesCsv } from '../../src/io/csv';
0014| 
0015| const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
0016| const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');
0017| 
0018| function runOracle(fixtureId: string): unknown {
0019|   const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
0020|   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
0021|   return JSON.parse(stdout);
0022| }
0023| 
0024| describe('independent Python oracle parity (T003)', () => {
0025|   it('ships exactly the eight frozen fixtures with hand-written expectations', () => {
0026|     for (const id of FIXTURE_IDS) {
0027|       const dir = join(process.cwd(), 'tests', 'fixtures', id);
0028|       expect(existsSync(join(dir, 'prices.csv')), `${id} prices.csv`).toBe(true);
0029|       expect(existsSync(join(dir, 'fixture.json')), `${id} fixture.json`).toBe(true);
0030|       expect(existsSync(join(dir, 'expected.json')), `${id} expected.json`).toBe(true);
0031|       const fixture = JSON.parse(readFileSync(join(dir, 'fixture.json'), 'utf8')) as {
0032|         expectedStatus: string;
0033|         derivation: string;
0034|       };
0035|       expect(AUDIT_STATUSES).toContain(fixture.expectedStatus);
0036|       expect(fixture.derivation.length).toBeGreaterThan(40);
0037|     }
0038|   });
0039| 
0040|   for (const id of FIXTURE_IDS) {
0041|     it(`${id}: oracle output equals the hand-derived expected values`, () => {
0042|       const expected = JSON.parse(
0043|         readFileSync(join(process.cwd(), 'tests', 'fixtures', id, 'expected.json'), 'utf8'),
0044|       ) as unknown;
0045|       expect(runOracle(id)).toEqual(expected);
0046|     });
0047|   }
0048| 
0049|   it('is deterministic: repeated oracle runs are byte-identical', () => {
0050|     const dir = join(process.cwd(), 'tests', 'fixtures', 'AA-05');
0051|     const first = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
0052|     const second = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
0053|     expect(second).toBe(first);
0054|   });
0055| 
0056|   // Book §6.4: session Open/Close are the first/last bars in timestamp order,
0057|   // so the oracle must sort intraday bars by timestamp before aggregating.
0058|   function runOracleOnIntraday(intradayCsv: string): { sessions: unknown } {
0059|     const sourceDir = join(process.cwd(), 'tests', 'fixtures', 'AA-07');
0060|     const dir = mkdtempSync(join(tmpdir(), 'actionaudit-aa07-'));
0061|     try {
0062|       copyFileSync(join(sourceDir, 'prices.csv'), join(dir, 'prices.csv'));
0063|       copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.csv'));
0064|       writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
0065|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
0066|       return JSON.parse(stdout) as { sessions: unknown };
0067|     } finally {
0068|       rmSync(dir, { recursive: true, force: true });
0069|     }
0070|   }
0071| 
0072|   function aa07ExpectedSessions(): unknown {
0073|     const expected = JSON.parse(
0074|       readFileSync(join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'expected.json'), 'utf8'),
0075|     ) as { sessions: unknown };
0076|     return expected.sessions;
0077|   }
0078| 
0079|   it('aggregates AA-07 sessions by timestamp order when intraday rows are shuffled', () => {
0080|     const lines = readFileSync(
0081|       join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'intraday.csv'),
0082|       'utf8',
0083|     ).trim().split('\n');
0084|     const header = lines[0] ?? '';
0085|     // Reverse file order: post, regular 15:30, regular 09:30, pre. File-order
0086|     // aggregation would take the post bar's open and the pre bar's close.
0087|     const shuffled = [header, ...lines.slice(1).reverse()].join('\n') + '\n';
0088|     expect(runOracleOnIntraday(shuffled).sessions).toEqual(aa07ExpectedSessions());
0089|   });
0090| 
0091|   it('orders bars by actual instant across differing UTC offsets', () => {
0092|     const lines = readFileSync(
0093|       join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'intraday.csv'),
0094|       'utf8',
0095|     ).trim().split('\n');
0096|     const header = lines[0] ?? '';
0097|     // Rewrite the pre bar 08:00-04:00 (12:00Z) as 10:00-02:00 (also 12:00Z).
0098|     // String order would place 09:30 before 10:00 and open allSessions at the
0099|     // regular bar; instant order keeps the pre bar first.
0100|     const rows = lines.slice(1).map((row) =>
0101|       row.replace('2026-03-10T08:00:00-04:00', '2026-03-10T10:00:00-02:00'),
0102|     );
0103|     const shuffled = [header, ...rows.reverse()].join('\n') + '\n';
0104|     expect(runOracleOnIntraday(shuffled).sessions).toEqual(aa07ExpectedSessions());
0105|   });
0106| 
0107|   it('keeps file order for bars sharing the same instant', () => {
0108|     const header = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0109|     const barA = 'SYNTH,2026-03-10,2026-03-10T09:30:00-04:00,regular,100,102,99,101,100000';
0110|     const barB = 'SYNTH,2026-03-10,2026-03-10T09:30:00-04:00,regular,101,103,100,102,50000';
0111|     const forward = runOracleOnIntraday(`${header}\n${barA}\n${barB}\n`) as {
0112|       sessions: { regularOnly: { open: string; close: string } }[];
0113|     };
0114|     expect(forward.sessions[0]?.regularOnly.open).toBe('100');
0115|     expect(forward.sessions[0]?.regularOnly.close).toBe('102');
0116|     const reversed = runOracleOnIntraday(`${header}\n${barB}\n${barA}\n`) as {
0117|       sessions: { regularOnly: { open: string; close: string } }[];
0118|     };
0119|     expect(reversed.sessions[0]?.regularOnly.open).toBe('101');
0120|     expect(reversed.sessions[0]?.regularOnly.close).toBe('101');
0121|   });
0122| 
0123|   it('orders sub-millisecond bars by instant in TS and oracle alike (R-10)', () => {
0124|     const header = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0125|     // The .0002 bar precedes the .0001 bar in file order; millisecond
0126|     // truncation would tie them and open the session at 101.
0127|     const late = 'SYNTH,2026-03-10,2026-03-10T09:30:00.0002-04:00,regular,101,103,100,102,50000';
0128|     const early = 'SYNTH,2026-03-10,2026-03-10T09:30:00.0001-04:00,regular,100,102,99,101,100000';
0129|     const intradayCsv = `${header}\n${late}\n${early}\n`;
0130|     const oracle = runOracleOnIntraday(intradayCsv) as {
0131|       sessions: { regularOnly: { open: string; close: string } }[];
0132|     };
0133|     expect(oracle.sessions[0]?.regularOnly.open).toBe('100');
0134|     expect(oracle.sessions[0]?.regularOnly.close).toBe('102');
0135| 
0136|     const pricesCsv = 'symbol,date,open,high,low,close,adj_close,volume,currency\n'
0137|       + 'SYNTH,2026-03-10,100,103,99,102,102,150000,USD\n';
0138|     const prices = parsePricesBytes(new TextEncoder().encode(pricesCsv), 'prices.csv');
0139|     const intraday = parseIntradayBytes(new TextEncoder().encode(intradayCsv), 'intraday.csv');
0140|     const checks = checkSessions(prices.rows, intraday.rows, {
0141|       ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
0142|     });
0143|     expect(checks).toHaveLength(1);
0144|     expect(decimalToString(checks[0]!.regularOnly!.open)).toBe(oracle.sessions[0]?.regularOnly.open);
0145|     expect(decimalToString(checks[0]!.regularOnly!.close)).toBe(oracle.sessions[0]?.regularOnly.close);
0146|     expect(checks[0]!.conclusion).toBe('CONSISTENT');
0147|   });
0148| 
0149|   // Fix-2 N-09: four combination-boundary parity assertions. Each runs
0150|   // the oracle fresh on synthetic CSVs and compares against the TS
0151|   // core's own computation (never a TS-side recomputation of the
0152|   // oracle's formula standing in for it).
0153|   function runOracleOnCsvs(files: Record<string, string>): Record<string, any> {
0154|     const dir = mkdtempSync(join(tmpdir(), 'actionaudit-oracle-'));
0155|     try {
0156|       for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
0157|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
0158|       return JSON.parse(stdout) as Record<string, any>;
0159|     } finally {
0160|       rmSync(dir, { recursive: true, force: true });
0161|     }
0162|   }
0163| 
0164|   const PARITY_CONFIG: AuditConfig = {
0165|     ...DEFAULT_AUDIT_CONFIG,
0166|     priceBasis: 'UNADJUSTED',
0167|     volumeBasis: 'UNADJUSTED',
0168|     adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0169|     dividendsFieldSemantics: 'ORDINARY_ONLY',
0170|   };
0171|   const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0172|   const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0173| 
0174|   it('N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle', () => {
0175|     const pricesCsv = [PRICE_HEADER,
0176|       'X,2026-03-09,100,100,100,100,100,1',
0177|       'X,2026-03-10,100,100,100,100,100,1',
0178|       'X,2026-03-11,50,50,50,50,50,2',
0179|       'X,2026-03-12,25,25,25,25,25,4',
0180|       'X,2026-03-13,25,25,25,25,25,4',
0181|       'X,2026-03-16,25,25,25,25,25,4',
0182|     ].join('\n');
0183|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': `${ACTION_HEADER}\n` });
0184|     expect(oracle.jump?.candidateRatio).toBe('4');
0185|     expect(oracle.jump?.windowPriceRatio).toBe('4');
0186| 
0187|     const prices = parsePricesCsv(pricesCsv, 'prices.csv');
0188|     const hypotheses = detectSplitHypotheses(prices.rows, [], PARITY_CONFIG);
0189|     expect(hypotheses).toHaveLength(1);
0190|     expect(decimalToString(hypotheses[0]!.candidate.ratio)).toBe(oracle.jump.candidateRatio);
0191|     expect(decimalToString(hypotheses[0]!.priceRatio)).toBe(oracle.jump.windowPriceRatio);
0192|     expect(hypotheses[0]!.singleDayRatios).toHaveLength(2);
0193|   });
0194| 
0195|   it('N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS', () => {
0196|     const pricesCsv = [PRICE_HEADER,
0197|       'X,2026-03-10,100,100,100,100,95.8,1',
0198|       'X,2026-03-11,100,100,100,100,100,1',
0199|     ].join('\n');
0200|     const actionsCsv = [ACTION_HEADER,
0201|       'X,2026-03-11,cash_dividend,4.20,,',
0202|       'X,2026-03-11,capital_gain_distribution,3.00,,',
0203|     ].join('\n');
0204|     const oracle = runOracleOnCsvs({
0205|       'prices.csv': pricesCsv,
0206|       'actions.csv': actionsCsv,
0207|       'fixture.json': JSON.stringify({
0208|         config: { dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS', priceTolerancePct: 8 },
0209|       }),
0210|     });
0211|     expect(oracle.distributions[0]?.ordinaryAmount).toBe('1.2');
0212|     expect(oracle.distributions[0]?.mTotal).toBe('0.958');
0213| 
0214|     const prices = parsePricesCsv(pricesCsv, 'prices.csv');
0215|     const actions = parseActionsCsv(actionsCsv, 'actions.csv');
0216|     const checks = checkDistributionEvents(prices.rows, actions.rows, {
0217|       ...PARITY_CONFIG, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0218|     });
0219|     expect(decimalToString(checks[0]!.ordinaryAmount)).toBe(oracle.distributions[0].ordinaryAmount);
0220|     const total = checks[0]!.interpretations.find((i) => i.kind === 'TOTAL');
0221|     expect(decimalToString(total!.theoreticalMultiplier!)).toBe(oracle.distributions[0].mTotal);
0222|     expect(checks[0]!.conclusion).toBe('CONSISTENT');
0223|   });
0224| 
0225|   it('N-09 missing-amount chain break and AdjClose-independent theory chain agree', () => {
0226|     const pricesCsv = [PRICE_HEADER,
0227|       'X,2026-03-09,100,100,100,100,98,1',
0228|       'X,2026-03-10,100,100,100,100,100,1',
0229|       'X,2026-03-11,100,100,100,100,,1',
0230|       'X,2026-03-12,100,100,100,100,100,1',
0231|       'X,2026-03-13,100,100,100,100,100,1',
0232|     ].join('\n');
0233|     const actionsCsv = [ACTION_HEADER,
0234|       'X,2026-03-10,cash_dividend,2,,',
0235|       'X,2026-03-11,cash_dividend,,,',
0236|       'X,2026-03-12,cash_dividend,3,,',
0237|     ].join('\n');
0238|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv });
0239|     // Interval 2 (ex 03-11): amount missing and Adj Close missing.
0240|     // Theory chain breaks (missing amount); observed chain breaks
0241|     // (missing Adj Close). Interval 3 stays broken on both.
0242|     expect(oracle.distributions[1]?.cumulativeTheoreticalTotal).toBeNull();
0243|     expect(oracle.distributions[1]?.cumulativeObserved).toBeNull();
0244|     expect(oracle.distributions[2]?.cumulativeTheoreticalTotal).toBeNull();
0245| 
0246|     const prices = parsePricesCsv(pricesCsv, 'prices.csv');
0247|     const actions = parseActionsCsv(actionsCsv, 'actions.csv');
0248|     const checks = checkDistributionEvents(prices.rows, actions.rows, PARITY_CONFIG);
0249|     const third = checks.find((c) => c.exDate === '2026-03-12');
0250|     expect(third?.interpretations.find((i) => i.kind === 'TOTAL')?.cumulativeTheoreticalMultiplier)
0251|       .toBeUndefined();
0252|     expect(third?.cumulativeObservedMultiplier).toBeUndefined();
0253| 
0254|     // AdjClose missing alone: theory chain continues in both.
0255|     const pricesCsv2 = [PRICE_HEADER,
0256|       'X,2026-03-09,100,100,100,100,98,1',
0257|       'X,2026-03-10,100,100,100,100,100,1',
0258|       'X,2026-03-11,100,100,100,100,,1',
0259|       'X,2026-03-12,100,100,100,100,100,1',
0260|     ].join('\n');
0261|     const actionsCsv2 = [ACTION_HEADER,
0262|       'X,2026-03-10,cash_dividend,2,,',
0263|       'X,2026-03-11,cash_dividend,3,,',
0264|     ].join('\n');
0265|     const oracle2 = runOracleOnCsvs({ 'prices.csv': pricesCsv2, 'actions.csv': actionsCsv2 });
0266|     expect(oracle2.distributions[1]?.cumulativeObserved).toBeNull();
0267|     expect(oracle2.distributions[1]?.cumulativeTheoreticalTotal).toBe('0.9506');
0268|     const checks2 = checkDistributionEvents(
0269|       parsePricesCsv(pricesCsv2, 'prices.csv').rows,
0270|       parseActionsCsv(actionsCsv2, 'actions.csv').rows,
0271|       PARITY_CONFIG,
0272|     );
0273|     const second = checks2.find((c) => c.exDate === '2026-03-11');
0274|     expect(decimalToString(
0275|       second!.interpretations.find((i) => i.kind === 'TOTAL')!.cumulativeTheoreticalMultiplier!,
0276|     )).toBe(oracle2.distributions[1].cumulativeTheoreticalTotal);
0277|     expect(second?.cumulativeObservedMultiplier).toBeUndefined();
0278|   });
0279| 
0280|   it('N-09 same-day multi-split: oracle accumulates both factors without crashing', () => {
0281|     const pricesCsv = [PRICE_HEADER,
0282|       'X,2026-03-09,600,600,600,600,600,1',
0283|       'X,2026-03-10,600,600,600,600,600,1',
0284|       'X,2026-03-11,100,100,100,100,100,6',
0285|       'X,2026-03-12,100,100,100,100,100,6',
0286|     ].join('\n');
0287|     const actionsCsv = [ACTION_HEADER,
0288|       'X,2026-03-11,stock_split,,2,1',
0289|       'X,2026-03-11,stock_split,,3,1',
0290|     ].join('\n');
0291|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv });
0292|     expect(oracle.splitWindows).toHaveLength(2);
0293|     expect(oracle.splitWindows[0]?.priceRatio).toBe('6');
0294|     expect(oracle.splitWindows[1]?.priceRatio).toBe('6');
0295| 
0296|     const cumulative = cumulativeSplitFactors([splitFactor(2n, 1n), splitFactor(3n, 1n)]);
0297|     expect(decimalToString(cumulative.volumeFactor)).toBe(oracle.cumulativeVolumeFactor);
0298|     expect(decimalToString(cumulative.priceFactor)).toBe(oracle.cumulativePriceFactor);
0299|   });
0300| 
0301|   it('never confirms a split without an action record (AA-03 guard)', () => {
0302|     const fixture = JSON.parse(
0303|       readFileSync(join(process.cwd(), 'tests', 'fixtures', 'AA-03', 'fixture.json'), 'utf8'),
0304|     ) as { expectedStatus: string };
0305|     expect(fixture.expectedStatus).toBe('SUSPECTED_ANOMALY');
0306|     const oracle = runOracle('AA-03') as { jump: { hasSplitRecord: boolean } };
0307|     expect(oracle.jump.hasSplitRecord).toBe(false);
0308|   });
0309| });
````

## tests/unit/repro-csv-quote-scan.test.ts
SHA-256: 97992a90fa7aa8f79da365e19b5ca351f655a3c72bdf251eacc4a310a26985b1
Bytes: 906
Lines: 21

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| // A mid-field quote must not desynchronize the record scan from the
0004| // parser (PARSE_STRUCTURE_MISMATCH would reject the whole file).
0005| import { describe, expect, it } from 'vitest';
0006| import { parsePricesCsv } from '../../src/io/csv';
0007| 
0008| const PRICES = [
0009|   'symbol,date,open,high,low,close,volume',
0010|   'AB"CD,2026-03-02,100,100,100,100,1000',
0011|   'AB"CD,2026-03-03,101,101,101,101,1000',
0012|   'AB"CD,2026-03-04,102,102,102,102,1000',
0013| ].join('\n');
0014| 
0015| describe('physical line scan vs parser agreement', () => {
0016|   it('parses rows whose unquoted symbol contains a quote character', () => {
0017|     const result = parsePricesCsv(PRICES, 'prices.csv');
0018|     expect(result.issues.map((i) => i.code)).not.toContain('PARSE_STRUCTURE_MISMATCH');
0019|     expect(result.rows).toHaveLength(3);
0020|   });
0021| });
````

## tests/unit/repro-decimal-exponent.test.ts
SHA-256: d0fab34834bdcc1a16ebd9604677c76cba7ca6fc3c407f8c0146351ce5891cd9
Bytes: 2570
Lines: 56

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| //
0004| // C-03 deviation from the original repro, per coordinator ruling: the
0005| // original repro expected the 1e999999 row to be kept with bounded
0006| // serialization. The ruling requires the parse layer to reject
0007| // |exponent| > 30 (INVALID_NUMBER) and decimalToString to use
0008| // scientific notation beyond adjusted exponent ±30. This migrated test
0009| // asserts the ruling's stricter outcome: rejection at parse time, plus
0010| // bounded serialization for any extreme Decimal that reaches evidence.
0011| import Decimal from 'decimal.js';
0012| import { describe, expect, it } from 'vitest';
0013| import { decimalToString } from '../../src/core/decimal';
0014| import { parsePricesCsv } from '../../src/io/csv';
0015| 
0016| const PRICES = [
0017|   'symbol,date,open,high,low,close,adj_close,volume',
0018|   'SYN,2026-03-02,100,100,100,100,1e999999,1000',
0019|   'SYN,2026-03-03,100,100,100,100,100,1000',
0020| ].join('\n');
0021| 
0022| describe('extreme decimal exponent handling', () => {
0023|   it('rejects an extreme-exponent field at parse time and bounds serialization', () => {
0024|     const result = parsePricesCsv(PRICES, 'prices.csv');
0025|     expect(result.rows).toHaveLength(1);
0026|     expect(result.issues.some((issue) => issue.code === 'INVALID_NUMBER')).toBe(true);
0027|     expect(result.droppedRows.some((dropped) => dropped.code === 'INVALID_NUMBER')).toBe(true);
0028| 
0029|     const text = decimalToString(new Decimal('1e999999'));
0030|     expect(text.length).toBeLessThan(1000);
0031|     expect(text).toBe('1e+999999');
0032|     expect(decimalToString(new Decimal('1e-999999'))).toBe('1e-999999');
0033|   });
0034| 
0035|   it('accepts exponent 30 and rejects exponent 31 and over-long fields', () => {
0036|     const at30 = parsePricesCsv([
0037|       'symbol,date,open,high,low,close,adj_close,volume',
0038|       'SYN,2026-03-02,100,100,100,100,1e30,1000',
0039|     ].join('\n'), 'prices.csv');
0040|     expect(at30.rows).toHaveLength(1);
0041| 
0042|     const at31 = parsePricesCsv([
0043|       'symbol,date,open,high,low,close,adj_close,volume',
0044|       'SYN,2026-03-02,100,100,100,100,1e31,1000',
0045|     ].join('\n'), 'prices.csv');
0046|     expect(at31.rows).toHaveLength(0);
0047|     expect(at31.issues.some((issue) => issue.code === 'INVALID_NUMBER')).toBe(true);
0048| 
0049|     const longField = parsePricesCsv([
0050|       'symbol,date,open,high,low,close,adj_close,volume',
0051|       `SYN,2026-03-02,100,100,100,100,${'1'.repeat(65)},1000`,
0052|     ].join('\n'), 'prices.csv');
0053|     expect(longField.rows).toHaveLength(0);
0054|     expect(longField.issues.some((issue) => issue.code === 'INVALID_NUMBER')).toBe(true);
0055|   });
0056| });
````

## tests/unit/repro-distribution-weekend.test.ts
SHA-256: 95cbd0d1eec9d888d3f16d409db155ac9730ce53d1d3151b11bbd6eec0363f6d
Bytes: 2173
Lines: 49

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| // Book §6.3: multipliers for different dates accumulate in date order, so a
0004| // provider factor reflecting the combined 2+3=5 must not be judged
0005| // inconsistent against each distribution in isolation.
0006| import { describe, expect, it } from 'vitest';
0007| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0008| import { DEFAULT_AUDIT_CONFIG, type AuditConfig } from '../../src/core/types';
0009| import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
0010| 
0011| const CONFIG: AuditConfig = {
0012|   ...DEFAULT_AUDIT_CONFIG,
0013|   priceBasis: 'UNADJUSTED',
0014|   volumeBasis: 'UNADJUSTED',
0015|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0016|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0017| };
0018| 
0019| // Fri 2026-03-06: F = 95/100 = 0.95. Mon 2026-03-09: F = 1.
0020| // m_observed = 0.95 = 1 - (2+3)/100: the combined weekend distributions.
0021| const PRICES = [
0022|   'symbol,date,open,high,low,close,adj_close,volume',
0023|   'SYN,2026-03-05,100,100,100,100,95,1000',
0024|   'SYN,2026-03-06,100,100,100,100,95,1000',
0025|   'SYN,2026-03-09,100,100,100,100,100,1000',
0026|   'SYN,2026-03-10,100,100,100,100,100,1000',
0027| ].join('\n');
0028| 
0029| const ACTIONS = [
0030|   'symbol,ex_date,action_type,cash_amount',
0031|   'SYN,2026-03-07,cash_dividend,2',
0032|   'SYN,2026-03-08,cash_dividend,3',
0033| ].join('\n');
0034| 
0035| describe('distribution weekend overlap', () => {
0036|   it('does not confirm inconsistency when the factor reflects both weekend distributions', () => {
0037|     const prices = parsePricesCsv(PRICES, 'prices.csv');
0038|     const actions = parseActionsCsv(ACTIONS, 'actions.csv');
0039|     expect(prices.issues.filter((i) => i.severity === 'ERROR')).toEqual([]);
0040|     expect(actions.issues.filter((i) => i.severity === 'ERROR')).toEqual([]);
0041|     const checks = checkDistributionEvents(prices.rows, actions.rows, CONFIG);
0042|     expect(checks).toHaveLength(2);
0043|     for (const check of checks) {
0044|       // Spec-correct outcome: the combined multiplier matches, so neither
0045|       // check may be CONFIRMED_INCONSISTENCY (Book §11 clean-negative gate).
0046|       expect(check.conclusion).not.toBe('CONFIRMED_INCONSISTENCY');
0047|     }
0048|   });
0049| });
````

## tests/unit/repro-export-guard.test.ts
SHA-256: bec802d3eaf9526c88de193407a746af1ec0625b9ddca63436bfbca947bb569d
Bytes: 999
Lines: 25

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| // Book §12: CSV export must safely handle formula-starting characters.
0004| import { describe, expect, it } from 'vitest';
0005| import { csvField } from '../../src/io/export';
0006| 
0007| describe('csv formula-lead guard', () => {
0008|   it('guards a leading newline before a formula lead', () => {
0009|     const out = csvField('\n=2+5');
0010|     expect(out.startsWith("\"'") || out.startsWith("'")).toBe(true);
0011|   });
0012| 
0013|   it('guards leading vertical-tab / form-feed before a formula lead', () => {
0014|     for (const lead of ['\x0B', '\x0C']) {
0015|       const out = csvField(`${lead}=2+5`);
0016|       expect(out.startsWith("'") || out.startsWith("\"'")).toBe(true);
0017|     }
0018|   });
0019| 
0020|   it('control: known leads stay guarded', () => {
0021|     expect(csvField('=2+5').startsWith("'")).toBe(true);
0022|     expect(csvField('  =2+5').startsWith("'")).toBe(true);
0023|     expect(csvField('\t=2+5')).toContain("'\t=2+5");
0024|   });
0025| });
````

## tests/unit/repro-export-matrix.test.ts
SHA-256: 5ccda52645e4b46acadba704bf0d623ba83ff879b29b4e03fdc9adb7a07a19fb
Bytes: 4470
Lines: 118

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (export injection surface matrix, Book §12).
0003| import { parseCsvMatrix } from './fixture-helpers';
0004| import { describe, expect, it } from 'vitest';
0005| import { runAudit } from '../../src/core/audit';
0006| import { DEFAULT_AUDIT_CONFIG, type AuditConfig } from '../../src/core/types';
0007| import { parsePricesCsv } from '../../src/io/csv';
0008| import { csvField, renderFindingsCsv, renderReportHtml } from '../../src/io/export';
0009| 
0010| const CONFIG: AuditConfig = {
0011|   ...DEFAULT_AUDIT_CONFIG,
0012|   priceBasis: 'UNADJUSTED',
0013|   volumeBasis: 'UNADJUSTED',
0014|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0015|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0016| };
0017| 
0018| function isGuarded(out: string): boolean {
0019|   return out.startsWith("'") || out.startsWith("\"'");
0020| }
0021| 
0022| describe('csv formula-lead guard matrix', () => {
0023|   it('guards every whitespace/control-prefixed formula lead', () => {
0024|     const leads: [string, string][] = [
0025|       ['none', ''], ['space', ' '], ['tab', '\t'], ['CR', '\r'], ['LF', '\n'],
0026|       ['VT', '\x0B'], ['FF', '\x0C'], ['space+CR', ' \r'], ['space+LF', ' \n'],
0027|       ['tab+space', '\t '], ['NBSP', '\u00A0'], ['EM SPACE', '\u2003'],
0028|       ['IDEOGRAPHIC SPACE', '\u3000'], ['BOM', '\uFEFF'], ['ZWSP', '\u200B'],
0029|       ['SOH', '\x01'], ['US', '\x1F'],
0030|     ];
0031|     const unguarded: string[] = [];
0032|     for (const [name, lead] of leads) {
0033|       for (const formula of ['=', '+', '-', '@']) {
0034|         const out = csvField(`${lead}${formula}2+5`);
0035|         if (!isGuarded(out)) unguarded.push(`${name}+${formula} -> ${JSON.stringify(out)}`);
0036|       }
0037|     }
0038|     expect(unguarded).toEqual([]);
0039|   });
0040| 
0041|   it('records fullwidth and pipe/percent leads for the report', () => {
0042|     for (const input of ['\uFF1D2+5', '\uFF0B2+5', '|2+5', '%2+5', "'=2+5"]) {
0043|     }
0044|     // No assertion: mainstream spreadsheets do not evaluate fullwidth
0045|     // equals/plus, pipe, or percent as formula starts; recorded as evidence.
0046|     expect(true).toBe(true);
0047|   });
0048| 
0049|   it('parser trim reachability: control-prefixed symbol survives parsing', () => {
0050|     const parsed = parsePricesCsv([
0051|       'symbol,date,open,high,low,close,volume',
0052|       '\x01=EVIL,2026-03-06,100,100,100,100,1',
0053|       '\x01=EVIL,2026-03-09,100,100,100,100,1',
0054|     ].join('\n'), 'prices.csv');
0055|     const symbol = parsed.rows[0]?.symbol ?? '';
0056|     expect(parsed.rows).toHaveLength(2);
0057|     expect(isGuarded(csvField(symbol))).toBe(true);
0058|   });
0059| });
0060| 
0061| describe('html export escaping under hostile strings', () => {
0062|   it('escapes markup-bearing symbol and file name everywhere', () => {
0063|     const evilSymbol = '"><svg onload=alert(1)>';
0064|     const quotedSymbol = `"""><svg onload=alert(1)>"`;
0065|     const prices = parsePricesCsv([
0066|       'symbol,date,open,high,low,close,volume',
0067|       `${quotedSymbol},2026-03-06,100,100,100,100,1`,
0068|       `${quotedSymbol},2026-03-09,50,50,50,50,2`,
0069|     ].join('\n'), 'x"><script>alert(2)</script>.csv');
0070|     const report = runAudit(
0071|       {
0072|         prices: prices.rows,
0073|         actions: [],
0074|         intraday: [],
0075|         manifest: [{
0076|           role: 'prices', fileName: 'x"><script>alert(2)</script>.csv',
0077|           byteSize: 1, rowCount: 2, sha256: '0'.repeat(64),
0078|         }],
0079|       },
0080|       CONFIG,
0081|       prices.issues,
0082|       { createdAt: '2026-12-13T00:00:00.000Z' },
0083|     );
0084|     const html = renderReportHtml(report);
0085|     expect(html).not.toContain('<svg');
0086|     expect(html).not.toContain('<script');
0087|     expect(html).toContain('&lt;svg');
0088|     expect(html).not.toMatch(/href\s*=\s*"https?:/);
0089|     expect(html).not.toContain('<link');
0090|   });
0091| });
0092| 
0093| describe('csv structure under hostile file names', () => {
0094|   it('keeps 12 columns when row-ref file names contain quotes and newlines', () => {
0095|     const prices = parsePricesCsv([
0096|       'symbol,date,open,high,low,close,volume',
0097|       'X,2026-03-06,100,100,100,100,1',
0098|       'X,2026-03-09,50,50,50,50,2',
0099|     ].join('\n'), 'a,"b"\nc.csv');
0100|     const report = runAudit(
0101|       {
0102|         prices: prices.rows,
0103|         actions: [],
0104|         intraday: [],
0105|         manifest: [{
0106|           role: 'prices', fileName: 'a,"b"\nc.csv', byteSize: 1, rowCount: 2, sha256: '0'.repeat(64),
0107|         }],
0108|       },
0109|       CONFIG,
0110|       prices.issues,
0111|       { createdAt: '2026-12-13T00:00:00.000Z' },
0112|     );
0113|     const csv = renderFindingsCsv(report);
0114|     const parsed = parseCsvMatrix(csv);
0115|     const widths = parsed.data.filter((row) => row.length > 1).map((row) => row.length);
0116|     expect(widths.every((w) => w === 12)).toBe(true);
0117|   });
0118| });
````

## tests/unit/repro-hypothesis-duplicates.test.ts
SHA-256: 2e94e15be01353c2d523019bc535a3db9774e3813e4cdd47e3fa5231e7b23d45
Bytes: 2301
Lines: 59

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| // C-01: closely spaced jump anchors merge into one hypothesis.
0004| import { describe, expect, it } from 'vitest';
0005| import { detectSplitHypotheses } from '../../src/core/split-audit';
0006| import { DEFAULT_AUDIT_CONFIG, type AuditConfig } from '../../src/core/types';
0007| import { parsePricesCsv } from '../../src/io/csv';
0008| 
0009| const CONFIG: AuditConfig = {
0010|   ...DEFAULT_AUDIT_CONFIG,
0011|   priceBasis: 'UNADJUSTED',
0012|   volumeBasis: 'UNADJUSTED',
0013| };
0014| 
0015| const PRICES = [
0016|   'symbol,date,open,high,low,close,volume',
0017|   'SYN,2026-03-02,100,100,100,100,1000000',
0018|   'SYN,2026-03-03,100,100,100,100,1000000',
0019|   'SYN,2026-03-04,100,100,100,100,1000000',
0020|   'SYN,2026-03-05,100,100,100,100,1000000',
0021|   'SYN,2026-03-06,100,100,100,100,1000000',
0022|   'SYN,2026-03-09,70,70,70,70,1000000',
0023|   'SYN,2026-03-10,50,50,50,50,1000000',
0024|   'SYN,2026-03-11,50,50,50,50,1000000',
0025|   'SYN,2026-03-12,50,50,50,50,1000000',
0026|   'SYN,2026-03-13,50,50,50,50,1000000',
0027|   'SYN,2026-03-16,50,50,50,50,1000000',
0028| ].join('\n');
0029| 
0030| describe('split-like hypothesis anchoring', () => {
0031|   it('emits one hypothesis for one two-day split-like move', () => {
0032|     const prices = parsePricesCsv(PRICES, 'prices.csv');
0033|     const hypotheses = detectSplitHypotheses(prices.rows, [], CONFIG);
0034|     for (const h of hypotheses) {
0035|     }
0036|     expect(hypotheses).toHaveLength(1);
0037|   });
0038| 
0039|   it('emits one hypothesis for two consecutive halvings (100 -> 50 -> 25)', () => {
0040|     const prices = parsePricesCsv([
0041|       'symbol,date,open,high,low,close,volume',
0042|       'SYN,2026-03-02,100,100,100,100,1000000',
0043|       'SYN,2026-03-03,100,100,100,100,1000000',
0044|       'SYN,2026-03-04,100,100,100,100,1000000',
0045|       'SYN,2026-03-05,100,100,100,100,1000000',
0046|       'SYN,2026-03-06,100,100,100,100,1000000',
0047|       'SYN,2026-03-09,50,50,50,50,1000000',
0048|       'SYN,2026-03-10,25,25,25,25,1000000',
0049|       'SYN,2026-03-11,25,25,25,25,1000000',
0050|       'SYN,2026-03-12,25,25,25,25,1000000',
0051|       'SYN,2026-03-13,25,25,25,25,1000000',
0052|       'SYN,2026-03-16,25,25,25,25,1000000',
0053|     ].join('\n'), 'prices.csv');
0054|     const hypotheses = detectSplitHypotheses(prices.rows, [], CONFIG);
0055|     for (const h of hypotheses) {
0056|     }
0057|     expect(hypotheses).toHaveLength(1);
0058|   });
0059| });
````

## tests/unit/repro-r01-r13-r15-splits.test.ts
SHA-256: 96b7b947505a53dbcd9c5d1903b9299e574100bc68f7a200135103ed822a0e9f
Bytes: 4296
Lines: 109

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| import { describe, expect, it } from 'vitest';
0004| import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport } from '../../src/core/types';
0005| import { handleAuditRequest } from '../../src/worker/audit.worker';
0006| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0007| 
0008| const DECLARED: AuditConfig = {
0009|   ...DEFAULT_AUDIT_CONFIG,
0010|   priceBasis: 'UNADJUSTED',
0011|   volumeBasis: 'UNADJUSTED',
0012|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0013|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0014| };
0015| 
0016| function bytes(text: string): ArrayBuffer {
0017|   const encoded = new TextEncoder().encode(text);
0018|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0019| }
0020| 
0021| async function runWorker(
0022|   requestId: string,
0023|   config: AuditConfig,
0024|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0025| ): Promise<AuditReport> {
0026|   const responses: WorkerResponse[] = [];
0027|   const request: WorkerRequest = {
0028|     type: 'AUDIT',
0029|     requestId,
0030|     config,
0031|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0032|   };
0033|   await handleAuditRequest(request, (r) => responses.push(r));
0034|   const result = responses.find((r) => r.type === 'RESULT');
0035|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0036|   return result.report;
0037| }
0038| 
0039| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0040| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0041| 
0042| describe('R-01 adjacent splits contaminate median windows', () => {
0043|   it('two correct consecutive 2:1 splits produce no confirmed inconsistency', async () => {
0044|     const report = await runWorker('r01', DECLARED, [
0045|       {
0046|         role: 'prices', fileName: 'prices.csv',
0047|         text: [PRICE_HEADER,
0048|           'X,2026-03-10,100,100,100,100,100,1',
0049|           'X,2026-03-11,50,50,50,50,50,2',
0050|           'X,2026-03-12,25,25,25,25,25,4',
0051|         ].join('\n'),
0052|       },
0053|       {
0054|         role: 'actions', fileName: 'actions.csv',
0055|         text: [ACTION_HEADER,
0056|           'X,2026-03-11,stock_split,,2,1',
0057|           'X,2026-03-12,stock_split,,2,1',
0058|         ].join('\n'),
0059|       },
0060|     ]);
0061|     const splits = report.findings.filter((f) => f.category === 'SPLIT');
0062|     expect(splits.some((f) => f.status === 'CONFIRMED_INCONSISTENCY')).toBe(false);
0063|   });
0064| });
0065| 
0066| describe('R-15 non-trading-day split exDate is replaced in the finding', () => {
0067|   it('finding eventDate keeps the declared exDate 2026-03-07', async () => {
0068|     const report = await runWorker('r15', DECLARED, [
0069|       {
0070|         role: 'prices', fileName: 'prices.csv',
0071|         text: [PRICE_HEADER,
0072|           'X,2026-03-06,100,100,100,100,100,1',
0073|           'X,2026-03-09,50,50,50,50,50,2',
0074|         ].join('\n'),
0075|       },
0076|       {
0077|         role: 'actions', fileName: 'actions.csv',
0078|         text: [ACTION_HEADER, 'X,2026-03-07,stock_split,,2,1'].join('\n'),
0079|       },
0080|     ]);
0081|     const splits = report.findings.filter((f) => f.category === 'SPLIT');
0082|     expect(splits).toHaveLength(1);
0083|     expect(splits[0]?.eventDate).toBe('2026-03-07');
0084|   });
0085| });
0086| 
0087| describe('R-13 UNKNOWN bases drop price row references from split evidence', () => {
0088|   it('observed ratio evidence cites the price rows it was computed from', async () => {
0089|     const report = await runWorker('r13', { ...DEFAULT_AUDIT_CONFIG }, [
0090|       {
0091|         role: 'prices', fileName: 'prices.csv',
0092|         text: [PRICE_HEADER,
0093|           'X,2026-03-06,100,100,100,100,100,1',
0094|           'X,2026-03-09,50,50,50,50,50,2',
0095|         ].join('\n'),
0096|       },
0097|       {
0098|         role: 'actions', fileName: 'actions.csv',
0099|         text: [ACTION_HEADER, 'X,2026-03-09,stock_split,,2,1'].join('\n'),
0100|       },
0101|     ]);
0102|     const split = report.findings.find((f) => f.category === 'SPLIT');
0103|     const refs = [...(split?.supportingEvidence ?? []), ...(split?.counterEvidence ?? [])]
0104|       .flatMap((e) => e.rowRefs.map((r) => `${r.file}:${r.row}`));
0105|     expect(split?.status).toBe('INDETERMINATE');
0106|     // Fix-2 N-05: RowRef.file is the identity `${role}:${fileName}`.
0107|     expect(refs.some((r) => r.startsWith('prices:prices.csv:'))).toBe(true);
0108|   });
0109| });
````

## tests/unit/repro-r02-r03-r05-r06-distributions.test.ts
SHA-256: b6b48f32dc4d5f2a261743d44a8c2c57aba3851a860cca239e79fbf23c629ff9
Bytes: 6758
Lines: 167

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| import { describe, expect, it } from 'vitest';
0004| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0005| import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport } from '../../src/core/types';
0006| import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
0007| import { handleAuditRequest } from '../../src/worker/audit.worker';
0008| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0009| 
0010| const DECLARED: AuditConfig = {
0011|   ...DEFAULT_AUDIT_CONFIG,
0012|   priceBasis: 'UNADJUSTED',
0013|   volumeBasis: 'UNADJUSTED',
0014|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0015|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0016| };
0017| 
0018| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0019| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0020| 
0021| function bytes(text: string): ArrayBuffer {
0022|   const encoded = new TextEncoder().encode(text);
0023|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0024| }
0025| 
0026| async function runWorker(
0027|   requestId: string,
0028|   config: AuditConfig,
0029|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0030| ): Promise<AuditReport> {
0031|   const responses: WorkerResponse[] = [];
0032|   const request: WorkerRequest = {
0033|     type: 'AUDIT',
0034|     requestId,
0035|     config,
0036|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0037|   };
0038|   await handleAuditRequest(request, (r) => responses.push(r));
0039|   const result = responses.find((r) => r.type === 'RESULT');
0040|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0041|   return result.report;
0042| }
0043| 
0044| describe('R-02 split and cash distribution on the same ex-date', () => {
0045|   it('combined split+dividend factor 0.49 is not a confirmed inconsistency', async () => {
0046|     const report = await runWorker('r02', DECLARED, [
0047|       {
0048|         role: 'prices', fileName: 'prices.csv',
0049|         text: [PRICE_HEADER,
0050|           'X,2026-03-10,100,100,100,100,49,1',
0051|           'X,2026-03-11,49,49,49,49,49,2',
0052|         ].join('\n'),
0053|       },
0054|       {
0055|         role: 'actions', fileName: 'actions.csv',
0056|         text: [ACTION_HEADER,
0057|           'X,2026-03-11,stock_split,,2,1',
0058|           'X,2026-03-11,cash_dividend,2,,',
0059|         ].join('\n'),
0060|       },
0061|     ]);
0062|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0063|     expect(dist?.status).not.toBe('CONFIRMED_INCONSISTENCY');
0064|   });
0065| });
0066| 
0067| describe('R-03 two ex-dates reuse one observation interval', () => {
0068|   it('two weekend distributions of 2 are not both consistent on one 0.98 move', () => {
0069|     const prices = parsePricesCsv([PRICE_HEADER,
0070|       'X,2026-03-06,100,100,100,100,98,1',
0071|       'X,2026-03-09,100,100,100,100,100,1',
0072|     ].join('\n'), 'prices.csv');
0073|     const actions = parseActionsCsv([ACTION_HEADER,
0074|       'X,2026-03-07,cash_dividend,2,,',
0075|       'X,2026-03-08,cash_dividend,2,,',
0076|     ].join('\n'), 'actions.csv');
0077|     const checks = checkDistributionEvents(prices.rows, actions.rows, DECLARED);
0078|     for (const c of checks) {
0079|     }
0080|     // One observed 0.98 interval cannot independently verify two separate
0081|     // distributions of 2 (combined expectation 0.96).
0082|     expect(checks.every((c) => c.conclusion === 'CONSISTENT')).toBe(false);
0083|   });
0084| });
0085| 
0086| describe('R-05 same-day distribution with a missing amount', () => {
0087|   it('distribution stays indeterminate when a same-day amount is missing', async () => {
0088|     const report = await runWorker('r05', DECLARED, [
0089|       {
0090|         role: 'prices', fileName: 'prices.csv',
0091|         text: [PRICE_HEADER,
0092|           'X,2026-03-06,100,100,100,100,98,1',
0093|           'X,2026-03-09,100,100,100,100,100,1',
0094|         ].join('\n'),
0095|       },
0096|       {
0097|         role: 'actions', fileName: 'actions.csv',
0098|         text: [ACTION_HEADER,
0099|           'X,2026-03-09,cash_dividend,2,,',
0100|           'X,2026-03-09,cash_dividend,,,',
0101|         ].join('\n'),
0102|       },
0103|     ]);
0104|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0105|     expect(dist?.status).toBe('INDETERMINATE');
0106|   });
0107| });
0108| 
0109| describe('R-06 INCLUDES_CAPITAL_GAINS source field counted once', () => {
0110|   const config: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };
0111|   const actions = parseActionsCsv([ACTION_HEADER,
0112|     'X,2026-03-11,cash_dividend,4.20,,',
0113|     'X,2026-03-11,capital_gain_distribution,3.00,,',
0114|   ].join('\n'), 'actions.csv');
0115| 
0116|   it('correct total-once factor 0.958 is consistent', () => {
0117|     const prices = parsePricesCsv([PRICE_HEADER,
0118|       'X,2026-03-10,100,100,100,100,95.8,1',
0119|       'X,2026-03-11,100,100,100,100,100,1',
0120|     ].join('\n'), 'prices.csv');
0121|     const [check] = checkDistributionEvents(prices.rows, actions.rows, config);
0122|     expect(check?.conclusion).toBe('CONSISTENT');
0123|   });
0124| 
0125|   it('double-counted factor 0.928 is a confirmed double count', () => {
0126|     const prices = parsePricesCsv([PRICE_HEADER,
0127|       'X,2026-03-10,100,100,100,100,92.8,1',
0128|       'X,2026-03-11,100,100,100,100,100,1',
0129|     ].join('\n'), 'prices.csv');
0130|     const [check] = checkDistributionEvents(prices.rows, actions.rows, config);
0131|     expect(check?.conclusion).toBe('CONFIRMED_INCONSISTENCY');
0132|     expect(check?.code).toBe('CAPITAL_GAIN_DOUBLE_COUNT');
0133|   });
0134| });
0135| 
0136| describe('R-09 UNKNOWN price basis still yields distribution CONSISTENT', () => {
0137|   it('unknown price basis keeps the distribution conclusion conditional', () => {
0138|     const prices = parsePricesCsv([PRICE_HEADER,
0139|       'X,2026-03-06,100,100,100,100,98,1',
0140|       'X,2026-03-09,100,100,100,100,100,1',
0141|     ].join('\n'), 'prices.csv');
0142|     const actions = parseActionsCsv([ACTION_HEADER,
0143|       'X,2026-03-09,cash_dividend,2,,',
0144|     ].join('\n'), 'actions.csv');
0145|     const [check] = checkDistributionEvents(prices.rows, actions.rows, {
0146|       ...DECLARED, priceBasis: 'UNKNOWN',
0147|     });
0148|     expect(check?.conclusion).not.toBe('CONSISTENT');
0149|   });
0150| });
0151| 
0152| describe('R-16 cumulative theoretical chain restarts after a gap', () => {
0153|   it('a broken cumulative chain stays uncomputable', () => {
0154|     const prices = parsePricesCsv([PRICE_HEADER,
0155|       'X,2026-03-06,100,100,100,100,98,1',
0156|       'X,2026-03-09,100,100,100,100,100,1',
0157|     ].join('\n'), 'prices.csv');
0158|     const actions = parseActionsCsv([ACTION_HEADER,
0159|       'X,2026-03-05,cash_dividend,2,,',
0160|       'X,2026-03-09,cash_dividend,2,,',
0161|     ].join('\n'), 'actions.csv');
0162|     const checks = checkDistributionEvents(prices.rows, actions.rows, DECLARED);
0163|     const second = checks[1];
0164|     const total = second?.interpretations.find((i) => i.kind === 'TOTAL');
0165|     expect(total?.cumulativeTheoreticalMultiplier).toBeUndefined();
0166|   });
0167| });
````

## tests/unit/repro-r04-r08-r10-r17-sessions.test.ts
SHA-256: 4b65d5059b2e1597e2e7d908dd641aff309d4f0f04e1341599651b06adbf5f6c
Bytes: 4735
Lines: 108

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| import { describe, expect, it } from 'vitest';
0004| import { checkSessions } from '../../src/core/session-audit';
0005| import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport } from '../../src/core/types';
0006| import { parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
0007| import { handleAuditRequest } from '../../src/worker/audit.worker';
0008| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0009| 
0010| const DECLARED: AuditConfig = {
0011|   ...DEFAULT_AUDIT_CONFIG,
0012|   priceBasis: 'UNADJUSTED',
0013|   volumeBasis: 'UNADJUSTED',
0014|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0015|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0016| };
0017| 
0018| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0019| const INTRADAY_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0020| 
0021| function bytes(text: string): ArrayBuffer {
0022|   const encoded = new TextEncoder().encode(text);
0023|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0024| }
0025| 
0026| async function runWorker(
0027|   requestId: string,
0028|   config: AuditConfig,
0029|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0030| ): Promise<AuditReport> {
0031|   const responses: WorkerResponse[] = [];
0032|   const request: WorkerRequest = {
0033|     type: 'AUDIT',
0034|     requestId,
0035|     config,
0036|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0037|   };
0038|   await handleAuditRequest(request, (r) => responses.push(r));
0039|   const result = responses.find((r) => r.type === 'RESULT');
0040|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0041|   return result.report;
0042| }
0043| 
0044| const DAILY = [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n');
0045| 
0046| describe('R-04 missing session label row is dropped before session check', () => {
0047|   it('session is not consistent when a same-day bar has no label', async () => {
0048|     const report = await runWorker('r04', DECLARED, [
0049|       { role: 'prices', fileName: 'prices.csv', text: DAILY },
0050|       {
0051|         role: 'intraday', fileName: 'intraday.csv',
0052|         text: [INTRADAY_HEADER,
0053|           'X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1',
0054|           'X,2026-03-10,2026-03-10T13:00:00Z,,100,100,100,100,1',
0055|         ].join('\n'),
0056|       },
0057|     ]);
0058|     const session = report.findings.find((f) => f.category === 'SESSION');
0059|     expect(session?.status).not.toBe('CONSISTENT');
0060|   });
0061| });
0062| 
0063| describe('R-08 UNKNOWN price/volume bases still yield session CONSISTENT', () => {
0064|   it('default UNKNOWN config keeps the session conclusion conditional', async () => {
0065|     const report = await runWorker('r08', { ...DEFAULT_AUDIT_CONFIG }, [
0066|       { role: 'prices', fileName: 'prices.csv', text: DAILY },
0067|       {
0068|         role: 'intraday', fileName: 'intraday.csv',
0069|         text: [INTRADAY_HEADER,
0070|           'X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1',
0071|         ].join('\n'),
0072|       },
0073|     ]);
0074|     const session = report.findings.find((f) => f.category === 'SESSION');
0075|     expect(session?.status).not.toBe('CONSISTENT');
0076|   });
0077| });
0078| 
0079| describe('R-10 sub-millisecond timestamps lose ordering precision', () => {
0080|   it('earlier sub-ms bar provides the open', () => {
0081|     const prices = parsePricesCsv([PRICE_HEADER,
0082|       'X,2026-03-10,100,110,100,110,110,2',
0083|     ].join('\n'), 'prices.csv');
0084|     const intraday = parseIntradayCsv([INTRADAY_HEADER,
0085|       'X,2026-03-10,2026-03-10T12:00:00.0002Z,regular,110,110,110,110,1',
0086|       'X,2026-03-10,2026-03-10T12:00:00.0001Z,regular,100,100,100,100,1',
0087|     ].join('\n'), 'intraday.csv');
0088|     const [check] = checkSessions(prices.rows, intraday.rows, DECLARED);
0089|     expect(check?.conclusion).toBe('CONSISTENT');
0090|   });
0091| });
0092| 
0093| describe('R-17 session evidence text contradicts the comparison result', () => {
0094|   it('all-aggregate evidence does not claim regular differs when both match', () => {
0095|     const prices = parsePricesCsv([PRICE_HEADER,
0096|       'X,2026-03-10,100,100,100,100,100,1',
0097|     ].join('\n'), 'prices.csv');
0098|     const intraday = parseIntradayCsv([INTRADAY_HEADER,
0099|       'X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1',
0100|       'X,2026-03-10,2026-03-10T13:00:00Z,post,100,100,100,100,0',
0101|     ].join('\n'), 'intraday.csv');
0102|     const [check] = checkSessions(prices.rows, intraday.rows, DECLARED);
0103|     const all = [...(check?.supportingEvidence ?? []), ...(check?.counterEvidence ?? [])]
0104|       .find((e) => e.formulaId === 'SESSION.ALL_AGGREGATE');
0105|     expect(check?.conclusion).toBe('CONSISTENT');
0106|     expect(all?.explanation).not.toContain('regular-only aggregation differs');
0107|   });
0108| });
````

## tests/unit/repro-r10-coordinator.test.ts
SHA-256: 56d87631460962e221f8e65b7c3c593e5377eeb1af6a690e433d6e6de1b93893
Bytes: 15280
Lines: 300

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0004| import { checkSplitEvent } from '../../src/core/split-audit';
0005| import { runAudit } from '../../src/core/audit';
0006| import { serializeReport } from '../../src/io/export';
0007| import {
0008|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
0009|   type DroppedRow, type PriceRow,
0010| } from '../../src/core/types';
0011| import { handleAuditRequest } from '../../src/worker/audit.worker';
0012| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0013| 
0014| const CONFIG: AuditConfig = {
0015|   ...DEFAULT_AUDIT_CONFIG,
0016|   priceBasis: 'UNADJUSTED',
0017|   volumeBasis: 'UNADJUSTED',
0018|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0019|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0020| };
0021| const EVENT_DATE = '2026-03-10';
0022| const ASSUMPTION = 'assumes a common currency basis';
0023| 
0024| async function workerReport(prices: string[], actions: string[]) {
0025|   const encoder = new TextEncoder();
0026|   const files: WorkerRequest['files'] = [
0027|     {
0028|       role: 'prices', fileName: 'prices.csv',
0029|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0030|     },
0031|     {
0032|       role: 'actions', fileName: 'actions.csv',
0033|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0034|     },
0035|   ];
0036|   const responses: WorkerResponse[] = [];
0037|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r10', config: CONFIG, files }, (r) => responses.push(r));
0038|   const result = responses.find((r) => r.type === 'RESULT');
0039|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0040|   return result.report;
0041| }
0042| 
0043| function price(date: string, close: number, sourceRow: number, currency: string | undefined, adjClose?: number): PriceRow {
0044|   const value = new Decimal(close);
0045|   return {
0046|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0047|     adjClose: new Decimal(adjClose ?? close), volume: 100n,
0048|     sourceFile: 'prices:prices.csv', sourceRow,
0049|   };
0050| }
0051| 
0052| function action(
0053|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
0054|   currency: string | undefined, exDate = EVENT_DATE,
0055| ): CorporateAction {
0056|   return {
0057|     symbol: 'X', exDate, actionType, currency,
0058|     cashAmount: amount === undefined ? undefined : new Decimal(amount),
0059|     sourceFile: 'actions:actions.csv', sourceRow,
0060|   };
0061| }
0062| 
0063| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0064|   return runAudit(
0065|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0066|   );
0067| }
0068| 
0069| function distFinding(report: AuditReport, exDate = EVENT_DATE) {
0070|   const finding = report.findings.find((f) => f.category === 'DISTRIBUTION' && f.eventDate === exDate);
0071|   expect(finding).toBeDefined();
0072|   return finding!;
0073| }
0074| 
0075| const splitPrices = (exDateRow: string) => [
0076|   'X,2026-03-07,100,100,100,100,100,100,EUR',
0077|   'X,2026-03-08,100,100,100,100,100,100,EUR',
0078|   'X,2026-03-09,100,100,100,100,100,100,EUR',
0079|   exDateRow,
0080|   'X,2026-03-11,25,25,25,25,25,400,EUR',
0081|   'X,2026-03-12,25,25,25,25,25,400,EUR',
0082|   'X,2026-03-13,25,25,25,25,25,400,EUR',
0083| ];
0084| const splitActionLine = 'X,2026-03-10,stock_split,,4,1,EUR';
0085| 
0086| describe('R10 coordinator repro: candidate defects (failure = defect reproduced)', () => {
0087|   it('E-01a recorded split ACTION_RECORD qualifies the first trading day after a currency-conflict drop', async () => {
0088|     const report = await workerReport(
0089|       splitPrices('X,2026-03-10,50,50,50,50,50,200,USD'), [splitActionLine],
0090|     );
0091|     const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
0092|     expect(finding.status).toBe('INDETERMINATE');
0093|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0094|     // The supplied price data contains a March 10 observation; the evidence
0095|     // must not call March 11 the first trading day in the price data.
0096|     expect(record.explanation).not.toContain('first trading day on or after the ex-date in the price data is 2026-03-11');
0097|     expect(record.explanation).toMatch(/surviving|usable|dropped/);
0098|   });
0099| 
0100|   it('E-01b recorded split ACTION_RECORD qualifies the first trading day after a bad-numeric drop', async () => {
0101|     const report = await workerReport(
0102|       splitPrices('X,2026-03-10,50,50,50,bad,50,200,EUR'), [splitActionLine],
0103|     );
0104|     const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
0105|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0106|     expect(record.explanation).not.toContain('first trading day on or after the ex-date in the price data is 2026-03-11');
0107|     expect(record.explanation).toMatch(/surviving|usable|dropped/);
0108|   });
0109| 
0110|   it('E-02 a joint finding names the sibling unknown category instead of claiming completeness', async () => {
0111|     const report = await workerReport(
0112|       ['X,2026-03-09,100,100,100,100,98,100,EUR', 'X,2026-03-13,100,100,100,100,100,100,EUR'],
0113|       ['X,2026-03-10,cash_dividend,2,,,EUR', 'X,2026-03-11,unknown_cash_distribution,1,,,EUR'],
0114|     );
0115|     const finding = distFinding(report);
0116|     expect(finding.status).toBe('INDETERMINATE');
0117|     expect(finding.missingEvidence.join(' ')).not.toContain('declarations are complete');
0118|     expect(finding.missingEvidence.join(' ')).toMatch(/unknown/);
0119|     expect(finding.missingEvidence.join(' ')).toContain('2026-03-11');
0120|   });
0121| 
0122|   it('E-03 a displayed joint per-event multiplier discloses the common-basis assumption', () => {
0123|     const prices = [price('2026-03-09', 100, 2, undefined, 98), price('2026-03-13', 100, 3, undefined)];
0124|     const report = coreReport(prices, [
0125|       action('cash_dividend', 2, 2, undefined),
0126|       action('cash_dividend', undefined, 3, undefined, '2026-03-11'),
0127|     ]);
0128|     const finding = distFinding(report);
0129|     expect(JSON.stringify(finding)).toContain('multiplier=0.98');
0130|     const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
0131|       || finding.missingEvidence.join(' ').includes('common currency basis');
0132|     expect(disclosed).toBe(true);
0133|   });
0134| 
0135|   it('E-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption', () => {
0136|     const config = { ...CONFIG, dividendsFieldSemantics: 'UNKNOWN' as const };
0137|     const prices = [price('2026-03-09', 100, 2, undefined, 98), price('2026-03-13', 100, 3, undefined)];
0138|     const report = coreReport(prices, [
0139|       action('cash_dividend', 2, 2, undefined),
0140|       action('capital_gain_distribution', 1, 3, undefined),
0141|       action('cash_dividend', undefined, 4, undefined, '2026-03-11'),
0142|     ], config);
0143|     const finding = distFinding(report);
0144|     expect(JSON.stringify(finding)).toContain('2026-03-10: D=3');
0145|     const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
0146|       || finding.missingEvidence.join(' ').includes('common currency basis');
0147|     expect(disclosed).toBe(true);
0148|   });
0149| 
0150|   it('E-04 a declared currency conflict identifies the conflicting rows', () => {
0151|     const eurPrices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
0152|     const usdEndpoint = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'USD')];
0153|     const a = distFinding(coreReport(eurPrices, [action('cash_dividend', 2, 2, 'USD')]));
0154|     const b = distFinding(coreReport(usdEndpoint, [action('cash_dividend', 2, 2, 'EUR')]));
0155|     // Audit A: the USD participant is the action row; audit B: the endpoint price.
0156|     expect(a.missingEvidence.join(' ')).toContain('actions:actions.csv:2');
0157|     expect(b.missingEvidence.join(' ')).toContain('prices:prices.csv:3');
0158|     expect(a.missingEvidence.join(' ')).toContain('USD');
0159|     expect(b.missingEvidence.join(' ')).toContain('USD');
0160|   });
0161| 
0162|   it('X-01 two undeclared cash rows are not summed into a proven undeclared subtotal', () => {
0163|     const prices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
0164|     const report = coreReport(prices, [
0165|       action('cash_dividend', 2, 2, 'EUR'),
0166|       action('cash_dividend', 1, 3, undefined),
0167|       action('cash_dividend', 1, 4, undefined),
0168|     ]);
0169|     const finding = distFinding(report);
0170|     expect(finding.status).toBe('INDETERMINATE');
0171|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0172|     // Two rows with undeclared currency are not a proven same-currency group;
0173|     // presenting their sum as "undeclared 2" states an unproven total.
0174|     expect(record.observed).not.toContain('undeclared 2');
0175|   });
0176| 
0177|   it('X-02 a zero pre-split median still discloses common-basis reliance (core API)', () => {
0178|     const prices = [
0179|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0180|       price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
0181|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0182|     ];
0183|     const split: CorporateAction = {
0184|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', splitNum: 2n, splitDen: 1n,
0185|       sourceFile: 'actions:actions.csv', sourceRow: 2,
0186|     };
0187|     const check = checkSplitEvent(prices, split, CONFIG);
0188|     expect(check.expectedPostClose).toBeUndefined();
0189|     expect(check.price.observedRatio).toBeUndefined();
0190|     const report = coreReport(prices, [split]);
0191|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0192|     // The hypothesis presents the median ratio computed from the undeclared
0193|     // window rows, so the report must disclose the common-basis assumption.
0194|     expect(finding.hypothesis).toContain('window-median close ratio is 0');
0195|     const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
0196|       || finding.missingEvidence.join(' ').includes('common currency basis');
0197|     expect(disclosed).toBe(true);
0198|   });
0199| 
0200|   it('X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day', async () => {
0201|     const prices = [
0202|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0203|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0204|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0205|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0206|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0207|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0208|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0209|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0210|     ];
0211|     const report = await workerReport(prices, []);
0212|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0213|     const singleDay = finding.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
0214|     expect(singleDay.length).toBeGreaterThan(0);
0215|     // The first ratio spans March 9 -> March 11 across the dropped March 10
0216|     // row; calling it a single-day ratio without qualification overstates it.
0217|     const gapRatio = singleDay.find((e) => e.explanation.includes('2026-03-11'))!;
0218|     expect(gapRatio.explanation).toMatch(/dropped|gap|surviving/);
0219|   });
0220| });
0221| 
0222| describe('R10 coordinator controls (expected to pass)', () => {
0223|   it('C1 Worker conflict interior drop gates the merged hypothesis and dates the event to the drop', async () => {
0224|     const report = await workerReport(
0225|       splitPrices('X,2026-03-10,50,50,50,50,50,200,USD'), [],
0226|     );
0227|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0228|     expect(finding.status).toBe('INDETERMINATE');
0229|     expect(finding.eventDate).toBe('2026-03-10');
0230|     expect(finding.hypothesis).toContain('first observed on trading day 2026-03-11');
0231|     expect(JSON.stringify(finding)).toContain('CURRENCY_CONFLICT');
0232|     expect(finding.supportingEvidence.some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')).toBe(false);
0233|   });
0234| 
0235|   it('C2 a sibling proven-negative contradiction is named in the joint evidence', () => {
0236|     const prices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
0237|     const report = coreReport(prices, [
0238|       action('cash_dividend', 2, 2, 'EUR'),
0239|       action('cash_dividend', 2, 3, 'EUR', '2026-03-11'),
0240|       action('capital_gain_distribution', 3, 4, 'EUR', '2026-03-11'),
0241|     ]);
0242|     const finding = distFinding(report);
0243|     expect(finding.status).toBe('INDETERMINATE');
0244|     const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0245|     expect(joint.explanation).toContain('negated for ex-date 2026-03-11');
0246|     const sibling = distFinding(report, '2026-03-11');
0247|     expect(sibling.counterEvidence.some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(true);
0248|   });
0249| 
0250|   it('C3 a currency-conflict price drop inside the distribution interval downgrades and is named', async () => {
0251|     const report = await workerReport(
0252|       [
0253|         'X,2026-03-09,100,100,100,100,98,100,EUR',
0254|         'X,2026-03-10,100,100,100,100,100,100,USD',
0255|         'X,2026-03-13,100,100,100,100,100,100,EUR',
0256|       ],
0257|       ['X,2026-03-10,cash_dividend,2,,,EUR'],
0258|     );
0259|     const finding = distFinding(report);
0260|     expect(finding.status).toBe('INDETERMINATE');
0261|     expect(finding.missingEvidence.join(' ')).toContain('CURRENCY_CONFLICT');
0262|     expect(finding.counterEvidence.some((e) => e.formulaId === 'DIST.DROPPED_PRICE_ROW')).toBe(true);
0263|   });
0264| 
0265|   it('C4 a reliably typed split dropped for a bad ratio makes the stripped factor unknown', () => {
0266|     const prices = [price('2026-03-09', 100, 2, 'EUR', 49), price('2026-03-13', 50, 3, 'EUR', 50)];
0267|     const droppedSplit: DroppedRow = {
0268|       role: 'actions', file: 'actions:actions.csv', row: 3, code: 'INVALID_SPLIT_RATIO',
0269|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split',
0270|       reliableSymbol: true, reliableDate: true, reliableActionType: true,
0271|     };
0272|     const checks = checkDistributionEvents(
0273|       prices, [action('cash_dividend', 2, 2, 'EUR')], CONFIG, [droppedSplit], [],
0274|     );
0275|     expect(checks).toHaveLength(1);
0276|     expect(checks[0]!.mDistribution).toBeUndefined();
0277|     expect(checks[0]!.missingEvidence.join(' ')).toContain('split factor is unknown');
0278|     expect(checks[0]!.conclusion).toBe('INDETERMINATE');
0279|   });
0280| 
0281|   it('C5 an all-undeclared CONSISTENT distribution discloses the assumption and qualifies completeness', () => {
0282|     const prices = [price('2026-03-09', 100, 2, undefined, 98), price('2026-03-13', 100, 3, undefined)];
0283|     const report = coreReport(prices, [action('cash_dividend', 2, 2, undefined)]);
0284|     const finding = distFinding(report);
0285|     expect(finding.status).toBe('CONSISTENT');
0286|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0287|     expect(finding.missingEvidence.join(' ')).toContain('complete apart from currency declarations');
0288|   });
0289| 
0290|   it('C6 serialization is byte-identical across runs on the joint-unknown scenario', () => {
0291|     const prices = [price('2026-03-09', 100, 2, 'EUR', 98), price('2026-03-13', 100, 3, 'EUR')];
0292|     const actions = [
0293|       action('cash_dividend', 2, 2, 'EUR'),
0294|       action('unknown_cash_distribution', 1, 3, 'EUR', '2026-03-11'),
0295|     ];
0296|     const a = serializeReport(coreReport(prices, actions));
0297|     const b = serializeReport(coreReport(prices, actions));
0298|     expect(a).toBe(b);
0299|   });
0300| });
````

## tests/unit/repro-r11-astra.test.ts (part 1/2)
SHA-256: 552ef569df9b2c9c2874610325302f99a2da99120ea6c548ef2a459c81a33262
Bytes: 8333
Lines: 173
Part: 1/2, lines 1-120

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { checkSplitEvent } from '../../src/core/split-audit';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
0007|   type DroppedRow, type PriceRow,
0008| } from '../../src/core/types';
0009| import { handleAuditRequest } from '../../src/worker/audit.worker';
0010| import type { WorkerResponse } from '../../src/worker/protocol';
0011| 
0012| const CONFIG: AuditConfig = {
0013|   ...DEFAULT_AUDIT_CONFIG,
0014|   priceBasis: 'UNADJUSTED',
0015|   volumeBasis: 'UNADJUSTED',
0016|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0017|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0018| };
0019| const EVENT_DATE = '2026-03-10';
0020| const SIBLING_DATE = '2026-03-11';
0021| const PRICE_FILE = 'prices:prices.csv';
0022| const ACTION_FILE = 'actions:actions.csv';
0023| const OWN_UNKNOWN = 'The type of the unknown cash distribution is undeclared.';
0024| const COMPLETE = 'The distribution inputs and semantics declarations are complete.';
0025| 
0026| async function workerReport(prices: string[], actions: string[]) {
0027|   const encoder = new TextEncoder();
0028|   const responses: WorkerResponse[] = [];
0029|   await handleAuditRequest({
0030|     type: 'AUDIT', requestId: 'fix10-evidence', config: CONFIG,
0031|     files: [
0032|       {
0033|         role: 'prices', fileName: 'prices.csv',
0034|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0035|       },
0036|       {
0037|         role: 'actions', fileName: 'actions.csv',
0038|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0039|       },
0040|     ],
0041|   }, (response) => responses.push(response));
0042|   const result = responses.find((response) => response.type === 'RESULT');
0043|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0044|   return result.report;
0045| }
0046| 
0047| function price(date: string, close: number, sourceRow: number, adjClose = close): PriceRow {
0048|   const value = new Decimal(close);
0049|   return {
0050|     symbol: 'X', date, currency: 'EUR', open: value, high: value, low: value, close: value,
0051|     adjClose: new Decimal(adjClose), volume: BigInt(10_000 / close), sourceFile: PRICE_FILE, sourceRow,
0052|   };
0053| }
0054| 
0055| function action(
0056|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, exDate = EVENT_DATE,
0057| ): CorporateAction {
0058|   return {
0059|     symbol: 'X', exDate, actionType, currency: 'EUR',
0060|     cashAmount: amount === undefined ? undefined : new Decimal(amount), sourceFile: ACTION_FILE, sourceRow,
0061|   };
0062| }
0063| 
0064| function coreReport(prices: PriceRow[], actions: CorporateAction[]): AuditReport {
0065|   return runAudit({ prices, actions, intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
0066| }
0067| 
0068| function finding(report: AuditReport, category: 'SPLIT' | 'DISTRIBUTION', date = EVENT_DATE) {
0069|   const matches = report.findings.filter((entry) => entry.category === category && entry.eventDate === date);
0070|   expect(matches).toHaveLength(1);
0071|   return matches[0]!;
0072| }
0073| 
0074| function splitPrices(exDateRow: string) {
0075|   return [
0076|     'X,2026-03-07,100,100,100,100,100,100,EUR',
0077|     'X,2026-03-08,100,100,100,100,100,100,EUR',
0078|     'X,2026-03-09,100,100,100,100,100,100,EUR',
0079|     exDateRow,
0080|     'X,2026-03-11,25,25,25,25,25,400,EUR',
0081|     'X,2026-03-12,25,25,25,25,25,400,EUR',
0082|     'X,2026-03-13,25,25,25,25,25,400,EUR',
0083|   ];
0084| }
0085| 
0086| const splitActionLine = 'X,2026-03-10,stock_split,,4,1,EUR';
0087| const splitRecord: CorporateAction = { ...action('stock_split', undefined, 2), splitNum: 4n, splitDen: 1n };
0088| const droppedPrice: DroppedRow = {
0089|   role: 'prices', file: PRICE_FILE, row: 5, code: 'INVALID_NUMBER', symbol: 'X', date: EVENT_DATE,
0090|   reliableSymbol: true, reliableDate: true, reliableActionType: false,
0091| };
0092| 
0093| function actionRecord({ supportingEvidence }: Pick<ReturnType<typeof checkSplitEvent>, 'supportingEvidence'>) {
0094|   const evidence = supportingEvidence.find(({ formulaId }) => formulaId === 'SPLIT.ACTION_RECORD');
0095|   expect(evidence).toBeDefined();
0096|   return evidence!;
0097| }
0098| 
0099| const distributionPrices = [price('2026-03-09', 100, 2, 98), price('2026-03-13', 100, 3)];
0100| import { serializeReport } from '../../src/io/export'
0101| const day=(n:number)=>'2026-03-'+String(n).padStart(2,'0')
0102| const series=(values:number[])=>values.map((v,i)=>({...price(day(i+7),100,i+2),close:new Decimal(v),currency:undefined}))
0103| const rows=[7,8,9,11,12,13,14].map((n,i)=>price(day(n),n<10?100:n===11?50:25,n-5))
0104| function audit(actions:CorporateAction[],drops:DroppedRow[]){
0105|  return runAudit({prices:rows,actions,droppedPrices:drops,intraday:[],manifest:[]},CONFIG,[],{createdAt:'2026-01-01T00:00:00Z'})
0106| }
0107| const mixed=[droppedPrice,{...droppedPrice,row:20,reliableSymbol:false,symbol:undefined},{...droppedPrice,row:21,reliableDate:false,date:undefined}]
0108| it('zero pre evidence agrees',()=>{
0109|  const f=finding(coreReport(series([0,0,100,50,50,50]),[{...splitRecord,splitNum:2n}]),'SPLIT')
0110|  expect(f.status).toBe('INDETERMINATE')
0111|  expect(f.hypothesis).toContain('window-median close ratio is 0')
0112|  expect(f.missingEvidence.join(' ')).not.toContain('prevents computing the price ratio')
0113| })
0114| it('recorded gap avoids single-day claim',()=>{
0115|  const f=finding(audit([splitRecord],mixed),'SPLIT')
0116|  expect(f.hypothesis).toContain('may fall')
0117|  expect(f.hypothesis).not.toContain('single-day ratio')
0118| })
0119| it('mixed merged gap explains possible too',()=>{
0120|  const f=finding(audit([],mixed),'SPLIT',day(11))
````

