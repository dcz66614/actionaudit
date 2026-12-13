## evidence/review/repro-r11-coordinator.test.ts (part 2/2)
SHA-256: 7888c0225ada38f62ab38ddab7bc7af957e1e12a9923ada03c33a0d378d99a70
Bytes: 18871
Lines: 398
Part: 2/2, lines 183-398

````text
0183|   it('D-cand-7 (Astra D-06) mixed merged gap explanation mentions possible rows too', async () => {
0184|     const report = await workerReport([
0185|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0186|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0187|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0188|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0189|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0190|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0191|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0192|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0193|       'X,not-a-date,50,50,50,50,50,200,EUR',
0194|     ], []);
0195|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0196|     const ratio = finding.supportingEvidence.find(
0197|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0198|     )!;
0199|     expect(ratio.explanation).toContain('spanning dropped price data dated 2026-03-10');
0200|     expect(ratio.explanation).toContain('may fall');
0201|   });
0202| });
0203| 
0204| describe('R11 coordinator probes: controls (must pass)', () => {
0205|   it('C1 E-01 definite+possible gap mix: falls/fall and may-fall clauses with row identities', async () => {
0206|     const report = await workerReport([
0207|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0208|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0209|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0210|       'X,2026-03-10,50,50,50,50,50,200,USD',
0211|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0212|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0213|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0214|       'X,not-a-date,50,50,50,50,50,200,EUR',
0215|     ], [SPLIT_ACTION]);
0216|     const finding = splitFinding(report);
0217|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0218|     expect(record.explanation).toContain('first surviving usable price row');
0219|     expect(record.explanation).toContain('falls between the ex-date and that row');
0220|     expect(record.explanation).toContain('may fall between the ex-date and that row');
0221|     expect(record.explanation).toContain('prices:prices.csv:5');
0222|     expect(finding.hypothesis).toContain('first observed in the surviving price rows');
0223|   });
0224| 
0225|   it('C2 E-01 dropped price row before the ex-date does not trigger gap wording', async () => {
0226|     const report = await workerReport([
0227|       'X,2026-03-06,100,100,100,bad,100,100,EUR',
0228|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0229|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0230|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0231|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0232|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0233|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0234|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0235|     ], [SPLIT_ACTION]);
0236|     const finding = splitFinding(report);
0237|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0238|     expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
0239|   });
0240| 
0241|   it('C3 E-02 three-event cluster: both outer findings name the middle unknown sibling', async () => {
0242|     const report = await workerReport([
0243|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0244|       'X,2026-03-13,90,90,90,90,90,100,EUR',
0245|     ], [
0246|       'X,2026-03-10,cash_dividend,2,,,EUR',
0247|       'X,2026-03-11,unknown_cash_distribution,1,,,EUR',
0248|       'X,2026-03-12,cash_dividend,1,,,EUR',
0249|     ]);
0250|     for (const exDate of ['2026-03-10', '2026-03-12']) {
0251|       const finding = distFinding(report, exDate);
0252|       expect(finding.status).toBe('INDETERMINATE');
0253|       expect(finding.missingEvidence.join(' ')).toContain('unknown cash distribution on ex-date 2026-03-11');
0254|       expect(finding.missingEvidence.join(' ')).not.toContain('declarations are complete');
0255|     }
0256|     const middle = distFinding(report, '2026-03-11');
0257|     expect(middle.missingEvidence.join(' ')).toContain('type of the unknown cash distribution is undeclared');
0258|   });
0259| 
0260|   it('C4 E-02 sibling unknown row dropped (bad amount): completeness fallback stays suppressed', async () => {
0261|     const report = await workerReport([
0262|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0263|       'X,2026-03-13,90,90,90,90,90,100,EUR',
0264|     ], [
0265|       'X,2026-03-10,cash_dividend,2,,,EUR',
0266|       'X,2026-03-11,unknown_cash_distribution,bad,,,EUR',
0267|     ]);
0268|     const finding = distFinding(report, '2026-03-10');
0269|     expect(finding.status).toBe('INDETERMINATE');
0270|     expect(finding.missingEvidence.join(' ')).not.toContain('declarations are complete');
0271|   });
0272| 
0273|   it('C5 E-03 joint all-undeclared with one presenting event discloses the assumption', () => {
0274|     const report = coreReport(
0275|       [price('2026-03-09', 100, 2, undefined), price('2026-03-13', 97, 3, undefined)],
0276|       [
0277|         action('cash_dividend', 2, 2, undefined, '2026-03-10'),
0278|         action('cash_dividend', undefined, 3, undefined, '2026-03-11'),
0279|       ],
0280|     );
0281|     const finding = distFinding(report, '2026-03-10');
0282|     const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0283|     expect(joint.observed).toContain('D=2');
0284|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0285|   });
0286| 
0287|   it('C6 E-03 joint with zero prevClose presents no D and needs no assumption disclosure', () => {
0288|     const report = coreReport(
0289|       [price('2026-03-09', 0, 2, undefined), price('2026-03-13', 0, 3, undefined)],
0290|       [
0291|         action('cash_dividend', 2, 2, undefined, '2026-03-10'),
0292|         action('cash_dividend', 1, 3, undefined, '2026-03-11'),
0293|       ],
0294|     );
0295|     const finding = distFinding(report, '2026-03-10');
0296|     const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT');
0297|     expect(joint?.explanation ?? '').not.toContain('D=2');
0298|     expect(finding.status).toBe('INDETERMINATE');
0299|   });
0300| 
0301|   it('C7 E-04 conflict naming covers endpoint price rows and amount rows; zero row not named', () => {
0302|     const report = coreReport(
0303|       [price('2026-03-09', 100, 2, 'USD'), price('2026-03-10', 98, 3, 'EUR')],
0304|       [
0305|         action('cash_dividend', 2, 2, 'EUR'),
0306|         action('return_of_capital', 0, 3, 'USD'),
0307|       ],
0308|     );
0309|     const finding = distFinding(report);
0310|     const text = finding.missingEvidence.join(' ');
0311|     expect(text).toContain('prices:prices.csv:2 (USD)');
0312|     expect(text).toContain('prices:prices.csv:3 (EUR)');
0313|     expect(text).toContain('actions:actions.csv:2 (EUR)');
0314|     expect(text).not.toContain('actions:actions.csv:3 (USD)');
0315|   });
0316| 
0317|   it('C8 E-05 two undeclared rows listed singly after the declared subtotal', () => {
0318|     const report = coreReport(
0319|       [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-10', 96, 3, 'EUR')],
0320|       [
0321|         action('cash_dividend', 2, 2, 'EUR'),
0322|         action('cash_dividend', 1, 3, undefined),
0323|         action('cash_dividend', 3, 4, undefined),
0324|       ],
0325|     );
0326|     const finding = distFinding(report);
0327|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0328|     expect(record.observed).toContain('cashDividend=EUR 2 + undeclared 1 + undeclared 3');
0329|     expect(finding.status).toBe('INDETERMINATE');
0330|   });
0331| 
0332|   it('C9 E-06 zero post-median symmetry and declared-currency zero pre-median', () => {
0333|     const split: CorporateAction = {
0334|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: 'EUR',
0335|       splitNum: 2n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0336|     };
0337|     const zeroPost = coreReport([
0338|       price('2026-03-07', 100, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
0339|       price('2026-03-09', 100, 4, 'EUR'), price('2026-03-10', 0, 5, 'EUR'),
0340|       price('2026-03-11', 0, 6, 'EUR'), price('2026-03-12', 50, 7, 'EUR'),
0341|     ], [split]);
0342|     const f1 = splitFinding(zeroPost);
0343|     expect(f1.status).toBe('INDETERMINATE');
0344|     expect(f1.missingEvidence.join(' ')).toContain('zero post-split median');
0345| 
0346|     const zeroPre = coreReport([
0347|       price('2026-03-07', 0, 2, 'EUR'), price('2026-03-08', 0, 3, 'EUR'),
0348|       price('2026-03-09', 100, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
0349|       price('2026-03-11', 50, 6, 'EUR'), price('2026-03-12', 50, 7, 'EUR'),
0350|     ], [split]);
0351|     const f2 = splitFinding(zeroPre);
0352|     expect(f2.status).toBe('INDETERMINATE');
0353|     expect(f2.missingEvidence.join(' ')).toContain('zero pre-split median');
0354|     expect(zeroPre.limitations.join(' ')).not.toContain(ASSUMPTION);
0355|   });
0356| 
0357|   it('C10 E-07 merged second-anchor gap reworded; no-gap anchor keeps single-day wording', async () => {
0358|     const report = await workerReport([
0359|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0360|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0361|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0362|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0363|       'X,2026-03-10,50,50,50,50,50,200,EUR',
0364|       'X,2026-03-11,50,50,50,bad,50,200,EUR',
0365|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0366|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0367|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0368|     ], []);
0369|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0370|     const ratios = finding.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
0371|     expect(ratios.length).toBeGreaterThanOrEqual(2);
0372|     expect(ratios[0]!.explanation).toContain('Single-day close ratio into 2026-03-10');
0373|     const gapped = ratios.find((e) => e.explanation.includes('2026-03-12'))!;
0374|     expect(gapped.explanation).toContain('previous surviving row dated 2026-03-10');
0375|     expect(gapped.explanation).toContain('spanning dropped price data dated 2026-03-11');
0376|   });
0377| 
0378|   it('C11 determinism: gap scenario serializes byte-identically across two runs', async () => {
0379|     const a = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
0380|     const b = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
0381|     const strip = (s: string) => s.replace(/"created_at": "[^"]*"/, '"created_at": "T"');
0382|     expect(strip(serializeReport(a))).toBe(strip(serializeReport(b)));
0383|   });
0384| 
0385|   it('C12 E-06 all-undeclared zero pre-median carries the assumption disclosure', () => {
0386|     const prices = [
0387|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0388|       price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
0389|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0390|     ];
0391|     const split: CorporateAction = {
0392|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: undefined,
0393|       splitNum: 2n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0394|     };
0395|     const report = coreReport(prices, [split]);
0396|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0397|   });
0398| });
````

## evidence/review/repro-r12-coordinator.test.ts
SHA-256: ae1a323ac14132e62363d28f461a07ed796fd91e15399584fab29f625bc92253
Bytes: 26763
Lines: 557

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { serializeReport } from '../../src/io/export';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0007| } from '../../src/core/types';
0008| import { handleAuditRequest } from '../../src/worker/audit.worker';
0009| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0010| 
0011| const CONFIG: AuditConfig = {
0012|   ...DEFAULT_AUDIT_CONFIG,
0013|   priceBasis: 'UNADJUSTED',
0014|   volumeBasis: 'UNADJUSTED',
0015|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0016|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0017| };
0018| const EVENT_DATE = '2026-03-10';
0019| const ASSUMPTION = 'assumes a common currency basis';
0020| 
0021| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
0022|   const encoder = new TextEncoder();
0023|   const files: WorkerRequest['files'] = [
0024|     {
0025|       role: 'prices', fileName: 'prices.csv',
0026|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0027|     },
0028|     {
0029|       role: 'actions', fileName: 'actions.csv',
0030|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0031|     },
0032|   ];
0033|   const responses: WorkerResponse[] = [];
0034|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r12', config, files }, (r) => responses.push(r));
0035|   const result = responses.find((r) => r.type === 'RESULT');
0036|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0037|   return result.report;
0038| }
0039| 
0040| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0041|   const value = new Decimal(close);
0042|   return {
0043|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0044|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0045|   };
0046| }
0047| 
0048| function action(
0049|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
0050|   currency: string | undefined, exDate = EVENT_DATE,
0051| ): CorporateAction {
0052|   return {
0053|     symbol: 'X', exDate, actionType, currency,
0054|     cashAmount: amount === undefined ? undefined : new Decimal(amount),
0055|     sourceFile: 'actions:actions.csv', sourceRow,
0056|   };
0057| }
0058| 
0059| function splitAction(num: bigint, den: bigint, currency: string | undefined, exDate = EVENT_DATE): CorporateAction {
0060|   return {
0061|     symbol: 'X', exDate, actionType: 'stock_split', currency,
0062|     splitNum: num, splitDen: den, sourceFile: 'actions:actions.csv', sourceRow: 2,
0063|   };
0064| }
0065| 
0066| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0067|   return runAudit(
0068|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0069|   );
0070| }
0071| 
0072| function distFinding(report: AuditReport, exDate = EVENT_DATE) {
0073|   const finding = report.findings.find((f) => f.category === 'DISTRIBUTION' && f.eventDate === exDate);
0074|   expect(finding).toBeDefined();
0075|   return finding!;
0076| }
0077| 
0078| function splitFinding(report: AuditReport, exDate = EVENT_DATE) {
0079|   const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === exDate);
0080|   expect(finding).toBeDefined();
0081|   return finding!;
0082| }
0083| 
0084| const SPLIT_ACTION = 'X,2026-03-10,stock_split,,4,1,EUR';
0085| const ON_DATE_PRICES = [
0086|   'X,2026-03-07,100,100,100,100,100,100,EUR',
0087|   'X,2026-03-08,100,100,100,100,100,100,EUR',
0088|   'X,2026-03-09,100,100,100,100,100,100,EUR',
0089|   'X,2026-03-10,25,25,25,25,25,400,EUR',
0090|   'X,2026-03-11,25,25,25,25,25,400,EUR',
0091|   'X,2026-03-12,25,25,25,25,25,400,EUR',
0092|   'X,2026-03-13,25,25,25,25,25,400,EUR',
0093|   'X,not-a-date,50,50,50,50,50,200,EUR',
0094| ];
0095| 
0096| describe('R12 coordinator probes: D-01 zero-median self-consistency', () => {
0097|   it('P1 recorded zero pre: ratio 0 presented with cannot-be-judged qualification, no contradiction', () => {
0098|     const prices = [
0099|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0100|       price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
0101|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0102|     ];
0103|     const report = coreReport(prices, [splitAction(2n, 1n, undefined)]);
0104|     const finding = splitFinding(report);
0105|     expect(finding.status).toBe('INDETERMINATE');
0106|     expect(finding.hypothesis).toContain('window-median close ratio is 0');
0107|     expect(finding.hypothesis).toContain('cannot be judged as a split factor');
0108|     expect(finding.missingEvidence.join(' ')).toContain('not a usable price observation');
0109|     expect(finding.missingEvidence.join(' ')).not.toContain('prevents computing');
0110|   });
0111| 
0112|   it('P2 zero post check: ratio unavailable, symmetric cannot-be-judged wording', () => {
0113|     const prices = [
0114|       price('2026-03-07', 100, 2, undefined), price('2026-03-08', 100, 3, undefined),
0115|       price('2026-03-09', 100, 4, undefined), price('2026-03-10', 0, 5, undefined),
0116|       price('2026-03-11', 0, 6, undefined), price('2026-03-12', 50, 7, undefined),
0117|     ];
0118|     const report = coreReport(prices, [splitAction(2n, 1n, undefined)]);
0119|     const finding = splitFinding(report);
0120|     expect(finding.status).toBe('INDETERMINATE');
0121|     expect(finding.hypothesis).toContain('window-median close ratio is unavailable');
0122|     expect(finding.missingEvidence.join(' ')).toContain('zero post-split median close is not a usable price observation');
0123|     expect(finding.missingEvidence.join(' ')).not.toContain('prevents computing');
0124|   });
0125| 
0126|   it('P3 candidate: zero pre with no anchor does not present an unqualified expected post median of 0', () => {
0127|     // Pre closes all zero: no jump anchor can form, so the standalone
0128|     // check text surfaces. It must not present a derived expected post
0129|     // median computed from a median declared unusable, without the
0130|     // cannot-be-judged qualification the recorded text carries.
0131|     const prices = [
0132|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0133|       price('2026-03-09', 0, 4, undefined), price('2026-03-10', 50, 5, undefined),
0134|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0135|     ];
0136|     const report = coreReport(prices, [splitAction(2n, 1n, undefined)]);
0137|     const finding = splitFinding(report);
0138|     expect(finding.status).toBe('INDETERMINATE');
0139|     expect(finding.hypothesis).not.toContain('expected post-split median close 0');
0140|   });
0141| });
0142| 
0143| describe('R12 coordinator probes: D-02 per-leg dating', () => {
0144|   it('P4 two-leg merge dates each leg to its own day; combined ratio is a window result', async () => {
0145|     const report = await workerReport([
0146|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0147|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0148|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0149|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0150|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0151|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0152|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0153|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0154|       'X,2026-03-15,25,25,25,25,25,400,EUR',
0155|     ], []);
0156|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0157|     expect(finding.hypothesis).toContain('split-like ratio of 2 on 2026-03-11');
0158|     expect(finding.hypothesis).toContain('further split-like ratio of 2 on 2026-03-12');
0159|     expect(finding.hypothesis).toContain('combined window ratio of 4');
0160|     expect(finding.hypothesis).not.toContain('ratio of 4 on');
0161|   });
0162| 
0163|   it('P5 three-leg merge dates all three legs', async () => {
0164|     const report = await workerReport([
0165|       'X,2026-03-05,100,100,100,100,100,100,EUR',
0166|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0167|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0168|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0169|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0170|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0171|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0172|       'X,2026-03-13,10,10,10,10,10,1000,EUR',
0173|       'X,2026-03-14,10,10,10,10,10,1000,EUR',
0174|       'X,2026-03-15,10,10,10,10,10,1000,EUR',
0175|       'X,2026-03-16,10,10,10,10,10,1000,EUR',
0176|     ], []);
0177|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0178|     expect(finding.hypothesis).toContain('split-like ratio of 2 on 2026-03-11');
0179|     expect(finding.hypothesis).toContain('further split-like ratio of 2 on 2026-03-12');
0180|     expect(finding.hypothesis).toContain('further split-like ratio of 2.5 on 2026-03-13');
0181|     expect(finding.hypothesis).toContain('combined window ratio of 10');
0182|     expect(finding.hypothesis).not.toContain('ratio of 10 on');
0183|   });
0184| 
0185|   it('P6 legs product vs window-median ratio divergence stays coherent (median basis stated)', async () => {
0186|     // Legs 100->50->25 (product 4) but the post window median drifts to
0187|     // 20, so the window-median ratio is 5. The text must keep the two
0188|     // quantities distinguishable: legs are single-day ratios, the
0189|     // combined figure is the window-median ratio.
0190|     const report = await workerReport([
0191|       'X,2026-03-05,100,100,100,100,100,100,EUR',
0192|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0193|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0194|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0195|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0196|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0197|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0198|       'X,2026-03-13,20,20,20,20,20,400,EUR',
0199|       'X,2026-03-14,20,20,20,20,20,400,EUR',
0200|       'X,2026-03-15,20,20,20,20,20,400,EUR',
0201|       'X,2026-03-16,20,20,20,20,20,400,EUR',
0202|     ], []);
0203|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0204|     expect(finding.hypothesis).toContain('combined window ratio of 5');
0205|     const windowRatio = finding.supportingEvidence.find(
0206|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.PRICE_RATIO',
0207|     );
0208|     expect(windowRatio?.explanation ?? '').toContain('median');
0209|   });
0210| 
0211|   it('P7 currency-conflict-dated merge presents no leg ratios (unproven branch)', async () => {
0212|     const report = await workerReport([
0213|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0214|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0215|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0216|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0217|       'X,2026-03-10,50,50,50,50,50,200,USD',
0218|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0219|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0220|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0221|     ], []);
0222|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0223|     expect(finding.hypothesis).toContain('currency basis is unproven');
0224|     expect(finding.hypothesis).not.toContain('split-like ratio of');
0225|     expect(finding.hypothesis).toContain('first observed on trading day 2026-03-11');
0226|   });
0227| });
0228| 
0229| describe('R12 coordinator probes: D-07 empty-interval guard', () => {
0230|   it('P8 possible-only gap on ex-date: first trading day proven, dropped row still named', async () => {
0231|     const report = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
0232|     const finding = splitFinding(report);
0233|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0234|     expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
0235|     expect(record.explanation).not.toContain('cannot be proven');
0236|     const dropped = finding.counterEvidence.find((e) => e.formulaId.includes('DROPPED'));
0237|     const named = (dropped?.rowRefs ?? []).some((r) => r.file === 'prices:prices.csv' && r.row === 9)
0238|       || finding.missingEvidence.join(' ').includes('prices:prices.csv:9');
0239|     expect(named).toBe(true);
0240|   });
0241| 
0242|   it('P9 definite row dated exactly on ex-date with surviving ex-date row: first day still proven', async () => {
0243|     const report = await workerReport([
0244|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0245|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0246|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0247|       'X,2026-03-10,25,25,25,bad,25,400,EUR',
0248|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0249|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0250|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0251|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0252|     ], [SPLIT_ACTION]);
0253|     const finding = splitFinding(report);
0254|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0255|     expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
0256|     expect(record.explanation).not.toContain('cannot be proven');
0257|   });
0258| 
0259|   it('P10 non-degenerate gap keeps the cannot-be-proven wording (control)', async () => {
0260|     const report = await workerReport([
0261|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0262|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0263|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0264|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0265|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0266|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0267|       'X,not-a-date,50,50,50,50,50,200,EUR',
0268|     ], [SPLIT_ACTION]);
0269|     const finding = splitFinding(report);
0270|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0271|     expect(record.explanation).toContain('first surviving usable price row');
0272|     expect(record.explanation).toContain('cannot be proven');
0273|   });
0274| });
0275| 
0276| describe('R12 coordinator probes: D-03 expected-median disclosure boundary', () => {
0277|   const preOnly = [
0278|     price('2026-03-07', 80, 2, undefined), price('2026-03-08', 100, 3, undefined),
0279|     price('2026-03-09', 120, 4, undefined),
0280|   ];
0281| 
0282|   it('P11 pre-only UNADJUSTED discloses the common-basis assumption', () => {
0283|     const report = coreReport(preOnly, [splitAction(4n, 1n, undefined)]);
0284|     const finding = splitFinding(report);
0285|     expect(finding.hypothesis).toContain('expected post-split median close 25');
0286|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0287|   });
0288| 
0289|   it('P12 pre-only SPLIT_ADJUSTED discloses the common-basis assumption', () => {
0290|     const report = coreReport(preOnly, [splitAction(4n, 1n, undefined)], { ...CONFIG, priceBasis: 'SPLIT_ADJUSTED' });
0291|     const finding = splitFinding(report);
0292|     expect(finding.hypothesis).toContain('expected post-split median close 100');
0293|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0294|   });
0295| 
0296|   it('P13 post-only presents no derived value and needs no disclosure (control)', () => {
0297|     const postOnly = [
0298|       price('2026-03-10', 25, 2, undefined), price('2026-03-11', 25, 3, undefined),
0299|       price('2026-03-12', 25, 4, undefined),
0300|     ];
0301|     const report = coreReport(postOnly, [splitAction(4n, 1n, undefined)]);
0302|     const finding = splitFinding(report);
0303|     expect(finding.hypothesis).not.toContain('expected post-split median close');
0304|     expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0305|   });
0306| 
0307|   it('P14 declared-currency pre-only needs no disclosure (control)', () => {
0308|     const declared = preOnly.map((row) => ({ ...row, currency: 'EUR' }));
0309|     const report = coreReport(declared, [splitAction(4n, 1n, 'EUR')]);
0310|     const finding = splitFinding(report);
0311|     expect(finding.hypothesis).toContain('expected post-split median close 25');
0312|     expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0313|   });
0314| });
0315| 
0316| describe('R12 coordinator probes: D-04 zero-row conflict naming', () => {
0317|   it('P15 ordinary conflict reason names only participating rows', () => {
0318|     const report = coreReport(
0319|       [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-10', 97, 3, 'EUR')],
0320|       [
0321|         action('cash_dividend', 2, 2, 'EUR'),
0322|         action('cash_dividend', 1, 3, 'USD'),
0323|         action('cash_dividend', 0, 4, 'GBP'),
0324|       ],
0325|     );
0326|     const finding = distFinding(report);
0327|     expect(finding.hypothesis).toContain('conflicting currencies');
0328|     expect(finding.hypothesis).toContain('actions:actions.csv:2 (EUR)');
0329|     expect(finding.hypothesis).toContain('actions:actions.csv:3 (USD)');
0330|     expect(finding.hypothesis).not.toContain('GBP');
0331|   });
0332| 
0333|   it('P16 joint interval: zero row excluded from every conflict channel', () => {
0334|     const report = coreReport(
0335|       [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-13', 94, 3, 'EUR')],
0336|       [
0337|         action('cash_dividend', 2, 2, 'EUR', '2026-03-10'),
0338|         action('cash_dividend', 1, 3, 'USD', '2026-03-11'),
0339|         action('cash_dividend', 0, 4, 'GBP', '2026-03-11'),
0340|       ],
0341|     );
0342|     for (const exDate of ['2026-03-10', '2026-03-11']) {
0343|       const finding = distFinding(report, exDate);
0344|       const allText = [
0345|         finding.hypothesis,
0346|         ...finding.supportingEvidence.map((e) => `${e.observed ?? ''} ${e.explanation}`),
0347|         ...finding.counterEvidence.map((e) => `${e.observed ?? ''} ${e.explanation}`),
0348|         ...finding.missingEvidence,
0349|       ].join('\n');
0350|       expect(allText).not.toContain('actions:actions.csv:4 (GBP)');
0351|       expect(allText).not.toContain('(GBP)');
0352|     }
0353|   });
0354| });
0355| 
0356| describe('R12 coordinator probes: D-05/D-06 gap wording', () => {
0357|   it('P17 recorded gap uses surviving-row label, no single-day claim', async () => {
0358|     const report = await workerReport([
0359|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0360|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0361|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0362|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0363|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0364|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0365|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0366|     ], [SPLIT_ACTION]);
0367|     const finding = splitFinding(report);
0368|     expect(finding.hypothesis).toContain('surviving-row ratio 4');
0369|     expect(finding.hypothesis).not.toContain('single-day ratio');
0370|   });
0371| 
0372|   it('P18 zero ratio plus gap: surviving-row label and cannot-be-judged qualification combine', () => {
0373|     // Core layer: zero closes are dropped by Worker validation, so the
0374|     // zero-median + gap combination is constructed at the core API with
0375|     // a structured dropped price row dated on the ex-date.
0376|     const report = runAudit(
0377|       {
0378|         prices: [
0379|           price('2026-03-07', 0, 2, 'EUR'), price('2026-03-08', 0, 3, 'EUR'),
0380|           price('2026-03-09', 100, 4, 'EUR'), price('2026-03-11', 50, 6, 'EUR'),
0381|           price('2026-03-12', 50, 7, 'EUR'), price('2026-03-13', 50, 8, 'EUR'),
0382|         ],
0383|         actions: [splitAction(2n, 1n, 'EUR')],
0384|         intraday: [],
0385|         manifest: [],
0386|         droppedPrices: [{
0387|           role: 'prices', file: 'prices:prices.csv', row: 5, code: 'INVALID_NUMBER',
0388|           symbol: 'X', date: '2026-03-10',
0389|           reliableSymbol: true, reliableDate: true, reliableActionType: false,
0390|         }],
0391|       },
0392|       CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' },
0393|     );
0394|     const finding = splitFinding(report);
0395|     expect(finding.hypothesis).toContain('surviving-row ratio');
0396|     expect(finding.hypothesis).toContain('cannot be judged as a split factor');
0397|     expect(finding.hypothesis).not.toContain('single-day ratio');
0398|     expect(finding.missingEvidence.join(' ')).not.toContain('prevents computing');
0399|   });
0400| 
0401|   it('P19 mixed gap single anchor: dual clauses and gap rows referenced', async () => {
0402|     const report = await workerReport([
0403|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0404|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0405|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0406|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0407|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0408|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0409|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0410|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0411|       'X,not-a-date,50,50,50,50,50,200,EUR',
0412|     ], []);
0413|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0414|     const ratio = finding.supportingEvidence.find(
0415|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0416|     )!;
0417|     expect(ratio.explanation).toContain('spanning dropped price data dated 2026-03-10');
0418|     expect(ratio.explanation).toContain('may fall in this gap');
0419|     expect(ratio.rowRefs.some((r) => r.file === 'prices:prices.csv' && r.row === 6)).toBe(true);
0420|     expect(ratio.rowRefs.some((r) => r.file === 'prices:prices.csv' && r.row === 10)).toBe(true);
0421|   });
0422| 
0423|   it('P20 single anchor without gap emits no SINGLE_DAY_RATIO evidence (control)', async () => {
0424|     const report = await workerReport([
0425|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0426|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0427|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0428|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0429|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0430|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0431|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0432|     ], []);
0433|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0434|     expect(finding.supportingEvidence.some(
0435|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0436|     )).toBe(false);
0437|     expect(finding.hypothesis).toContain('split-like ratio of 4 on 2026-03-10');
0438|   });
0439| 
0440|   it('P21 mixed gap multi-anchor: first anchor dual clauses with merge note', async () => {
0441|     const report = await workerReport([
0442|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0443|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0444|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0445|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0446|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0447|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0448|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0449|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0450|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0451|       'X,not-a-date,50,50,50,50,50,200,EUR',
0452|     ], []);
0453|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0454|     const ratios = finding.supportingEvidence.filter(
0455|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0456|     );
0457|     expect(ratios.length).toBe(2);
0458|     expect(ratios[0]!.explanation).toContain('spanning dropped price data dated 2026-03-10');
0459|     expect(ratios[0]!.explanation).toContain('may fall in this gap');
0460|     expect(ratios[0]!.explanation).toContain('Adjacent split-like jumps');
0461|     expect(finding.hypothesis).toContain('split-like ratio of 2 on 2026-03-11');
0462|     expect(finding.hypothesis).toContain('further split-like ratio of 2 on 2026-03-12');
0463|   });
0464| 
0465|   it('P23 candidate (Astra C-01): single-anchor dated move uses the anchor ratio, not the window median', async () => {
0466|     const report = await workerReport([
0467|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0468|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0469|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0470|       'X,2026-03-09,106,106,106,106,106,100,EUR',
0471|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0472|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0473|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0474|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0475|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0476|     ], []);
0477|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0478|     const anchor = finding.supportingEvidence.find(
0479|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0480|     )!;
0481|     expect(anchor.observed).toBe('4.24');
0482|     // The dated movement on 2026-03-11 is 106 -> 25 (ratio 4.24); the
0483|     // hypothesis must not date the window-median ratio 4 as that move.
0484|     expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-11');
0485|   });
0486| 
0487|   it('P24 candidate (C-01 scope): single-anchor dated move without a gap also uses the anchor ratio', async () => {
0488|     const report = await workerReport([
0489|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0490|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0491|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0492|       'X,2026-03-09,106,106,106,106,106,100,EUR',
0493|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0494|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0495|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0496|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0497|     ], []);
0498|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0499|     expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-10');
0500|   });
0501| 
0502|   it('P25 candidate (Astra C-02): an unscored leg is not characterized as split-like', async () => {
0503|     const report = await workerReport([
0504|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0505|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0506|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0507|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0508|       'X,2026-03-10,110,110,110,110,110,100,EUR',
0509|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0510|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0511|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0512|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0513|     ], []);
0514|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0515|     expect(finding.hypothesis).toContain('combined window ratio of 4');
0516|     expect(finding.hypothesis).not.toContain('split-like ratio of 0.909');
0517|   });
0518| 
0519|   it('P26 candidate (Astra C-03): recorded ratio spanning a pre-ex-date dropped row is not single-day', async () => {
0520|     const report = await workerReport([
0521|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0522|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0523|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0524|       'X,2026-03-09,100,100,100,bad,100,100,EUR',
0525|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0526|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0527|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0528|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0529|     ], [SPLIT_ACTION]);
0530|     const finding = splitFinding(report);
0531|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0532|     expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
0533|     // The anchor ratio is measured 2026-03-08 -> 2026-03-10 across the
0534|     // dropped 2026-03-09 observation, so it is not a single-day ratio.
0535|     expect(finding.hypothesis).not.toContain('single-day ratio');
0536|   });
0537| 
0538|   it('P22 determinism: mixed-gap multi-anchor report serializes byte-identically twice', async () => {
0539|     const prices = [
0540|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0541|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0542|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0543|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0544|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0545|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0546|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0547|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0548|       'X,not-a-date,50,50,50,50,50,200,EUR',
0549|     ];
0550|     const first = await workerReport(prices, []);
0551|     const second = await workerReport(prices, []);
0552|     // The Worker injects the wall clock as created_at; findings content
0553|     // must be byte-identical apart from that injected timestamp.
0554|     const stripClock = (text: string) => text.replace(/"created_at": "[^"]*"/, '"created_at": "T"');
0555|     expect(stripClock(serializeReport(first))).toBe(stripClock(serializeReport(second)));
0556|   });
0557| });
````

## evidence/review/repro-r13-coordinator.test.ts
SHA-256: 38af48bf15b8c99362c04015b9562990e6f0409167c5d60da7d6ae9ff40f3549
Bytes: 16233
Lines: 338

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { serializeReport } from '../../src/io/export';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0007| } from '../../src/core/types';
0008| import { handleAuditRequest } from '../../src/worker/audit.worker';
0009| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0010| 
0011| const CONFIG: AuditConfig = {
0012|   ...DEFAULT_AUDIT_CONFIG,
0013|   priceBasis: 'UNADJUSTED',
0014|   volumeBasis: 'UNADJUSTED',
0015|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0016|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0017| };
0018| const EVENT_DATE = '2026-03-10';
0019| const ASSUMPTION = 'assumes a common currency basis';
0020| 
0021| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
0022|   const encoder = new TextEncoder();
0023|   const files: WorkerRequest['files'] = [
0024|     {
0025|       role: 'prices', fileName: 'prices.csv',
0026|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0027|     },
0028|     {
0029|       role: 'actions', fileName: 'actions.csv',
0030|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0031|     },
0032|   ];
0033|   const responses: WorkerResponse[] = [];
0034|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r13', config, files }, (r) => responses.push(r));
0035|   const result = responses.find((r) => r.type === 'RESULT');
0036|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0037|   return result.report;
0038| }
0039| 
0040| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0041|   const value = new Decimal(close);
0042|   return {
0043|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0044|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0045|   };
0046| }
0047| 
0048| function splitAction(num: bigint, den: bigint, currency: string | undefined, exDate = EVENT_DATE): CorporateAction {
0049|   return {
0050|     symbol: 'X', exDate, actionType: 'stock_split', currency,
0051|     splitNum: num, splitDen: den, sourceFile: 'actions:actions.csv', sourceRow: 2,
0052|   };
0053| }
0054| 
0055| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0056|   return runAudit(
0057|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0058|   );
0059| }
0060| 
0061| function splitFinding(report: AuditReport, exDate = EVENT_DATE) {
0062|   const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === exDate);
0063|   expect(finding).toBeDefined();
0064|   return finding!;
0065| }
0066| 
0067| function anySplitFinding(report: AuditReport) {
0068|   const finding = report.findings.find((f) => f.category === 'SPLIT');
0069|   expect(finding).toBeDefined();
0070|   return finding!;
0071| }
0072| 
0073| // R13 coordinator probes. Assertions state the spec-correct behavior;
0074| // a failure reproduces a candidate defect. Controls assert behavior
0075| // that must already hold after fix-12.
0076| 
0077| describe('R13 coordinator probes: per-leg split-like criterion band (B-01 candidates)', () => {
0078|   it('Q1 merged leg 1.5 (25% from candidate 2) is not labeled split-like', async () => {
0079|     // Legs 150 -> 100 (1.5) and 100 -> 37.5 (2.6667); window ratio 4.
0080|     const report = await workerReport([
0081|       'X,2026-03-06,150,150,150,150,150,100,EUR',
0082|       'X,2026-03-07,150,150,150,150,150,100,EUR',
0083|       'X,2026-03-08,150,150,150,150,150,100,EUR',
0084|       'X,2026-03-09,150,150,150,150,150,100,EUR',
0085|       'X,2026-03-10,100,100,100,100,100,100,EUR',
0086|       'X,2026-03-11,37.5,37.5,37.5,37.5,37.5,400,EUR',
0087|       'X,2026-03-12,37.5,37.5,37.5,37.5,37.5,400,EUR',
0088|       'X,2026-03-13,37.5,37.5,37.5,37.5,37.5,400,EUR',
0089|       'X,2026-03-14,37.5,37.5,37.5,37.5,37.5,400,EUR',
0090|     ], []);
0091|     const finding = anySplitFinding(report);
0092|     expect(finding.hypothesis).toContain('by a close ratio of 1.5 on 2026-03-10');
0093|     expect(finding.hypothesis).not.toContain('split-like ratio of 1.5');
0094|   });
0095| 
0096|   it('Q2 single-anchor leg 2.17 (8.5% from candidate 2) is not labeled split-like', async () => {
0097|     // Pre closes 100,100,100,108.5 (median 100; 100 -> 108.5 is within
0098|     // no-jump tolerance, so no second anchor); anchor ratio 108.5/50 = 2.17,
0099|     // window ratio 2.
0100|     const report = await workerReport([
0101|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0102|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0103|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0104|       'X,2026-03-09,108.5,108.5,108.5,108.5,108.5,100,EUR',
0105|       'X,2026-03-10,50,50,50,50,50,200,EUR',
0106|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0107|       'X,2026-03-12,50,50,50,50,50,200,EUR',
0108|       'X,2026-03-13,50,50,50,50,50,200,EUR',
0109|     ], []);
0110|     const finding = anySplitFinding(report);
0111|     expect(finding.hypothesis).toContain('by a close ratio of 2.17 on 2026-03-10');
0112|     expect(finding.hypothesis).not.toContain('split-like ratio of 2.17');
0113|     expect(finding.hypothesis).toContain('a window-median ratio of 2');
0114|   });
0115| 
0116|   it('Q3 three-leg merge: 2.5 leg (16.7% from candidate 3) is not labeled split-like', async () => {
0117|     // Legs 2, 2, 2.5; combined window ratio 10 (P5 shape).
0118|     const report = await workerReport([
0119|       'X,2026-03-06,1000,1000,1000,1000,1000,100,EUR',
0120|       'X,2026-03-07,1000,1000,1000,1000,1000,100,EUR',
0121|       'X,2026-03-08,1000,1000,1000,1000,1000,100,EUR',
0122|       'X,2026-03-09,1000,1000,1000,1000,1000,100,EUR',
0123|       'X,2026-03-10,1000,1000,1000,1000,1000,100,EUR',
0124|       'X,2026-03-11,500,500,500,500,500,200,EUR',
0125|       'X,2026-03-12,250,250,250,250,250,400,EUR',
0126|       'X,2026-03-13,100,100,100,100,100,1000,EUR',
0127|       'X,2026-03-14,100,100,100,100,100,1000,EUR',
0128|       'X,2026-03-15,100,100,100,100,100,1000,EUR',
0129|       'X,2026-03-16,100,100,100,100,100,1000,EUR',
0130|     ], []);
0131|     const finding = anySplitFinding(report);
0132|     expect(finding.hypothesis).toContain('further close ratio of 2.5 on 2026-03-13');
0133|     expect(finding.hypothesis).not.toContain('split-like ratio of 2.5');
0134|   });
0135| 
0136|   it('Q4 reverse-direction leg 0.6667 (33% from candidate 1/2) is not labeled split-like', async () => {
0137|     // Legs 100 -> 150 (0.6667) and 150 -> 25 (6); window ratio 4.
0138|     const report = await workerReport([
0139|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0140|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0141|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0142|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0143|       'X,2026-03-10,150,150,150,150,150,100,EUR',
0144|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0145|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0146|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0147|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0148|     ], []);
0149|     const finding = anySplitFinding(report);
0150|     expect(finding.hypothesis).toContain('by a close ratio of 0.666');
0151|     expect(finding.hypothesis).not.toContain('split-like ratio of 0.666');
0152|   });
0153| 
0154|   it('Q5 control: leg 1.9 (within 8% of candidate 2) stays split-like', async () => {
0155|     // Legs 190 -> 100 (1.9) and 100 -> 47.5 (2.1053); window ratio 4.
0156|     const report = await workerReport([
0157|       'X,2026-03-06,190,190,190,190,190,100,EUR',
0158|       'X,2026-03-07,190,190,190,190,190,100,EUR',
0159|       'X,2026-03-08,190,190,190,190,190,100,EUR',
0160|       'X,2026-03-09,190,190,190,190,190,100,EUR',
0161|       'X,2026-03-10,100,100,100,100,100,100,EUR',
0162|       'X,2026-03-11,47.5,47.5,47.5,47.5,47.5,400,EUR',
0163|       'X,2026-03-12,47.5,47.5,47.5,47.5,47.5,400,EUR',
0164|       'X,2026-03-13,47.5,47.5,47.5,47.5,47.5,400,EUR',
0165|       'X,2026-03-14,47.5,47.5,47.5,47.5,47.5,400,EUR',
0166|     ], []);
0167|     const finding = anySplitFinding(report);
0168|     expect(finding.hypothesis).toContain('split-like ratio of 1.9 on 2026-03-10');
0169|   });
0170| 
0171|   it('Q6 control: leg 1.41 (below sqrt(2) threshold) stays neutral', async () => {
0172|     // Legs 141 -> 100 (1.41) and 100 -> 35.25 (2.8369); window ratio 4.
0173|     const report = await workerReport([
0174|       'X,2026-03-06,141,141,141,141,141,100,EUR',
0175|       'X,2026-03-07,141,141,141,141,141,100,EUR',
0176|       'X,2026-03-08,141,141,141,141,141,100,EUR',
0177|       'X,2026-03-09,141,141,141,141,141,100,EUR',
0178|       'X,2026-03-10,100,100,100,100,100,100,EUR',
0179|       'X,2026-03-11,35.25,35.25,35.25,35.25,35.25,400,EUR',
0180|       'X,2026-03-12,35.25,35.25,35.25,35.25,35.25,400,EUR',
0181|       'X,2026-03-13,35.25,35.25,35.25,35.25,35.25,400,EUR',
0182|       'X,2026-03-14,35.25,35.25,35.25,35.25,35.25,400,EUR',
0183|     ], []);
0184|     const finding = anySplitFinding(report);
0185|     expect(finding.hypothesis).toContain('by a close ratio of 1.41 on 2026-03-10');
0186|     expect(finding.hypothesis).not.toContain('split-like ratio of 1.41');
0187|   });
0188| });
0189| 
0190| describe('R13 coordinator probes: window-range bracket completeness (B-02 candidates)', () => {
0191|   it('Q7 recorded-path window-median ratio carries its window range', async () => {
0192|     const report = await workerReport([
0193|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0194|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0195|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0196|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0197|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0198|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0199|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0200|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0201|     ], ['X,2026-03-10,stock_split,,4,1,EUR']);
0202|     const finding = splitFinding(report);
0203|     expect(finding.hypothesis).toContain('window-median close ratio is 4');
0204|     expect(finding.hypothesis).toContain('window 2026-03-06 to 2026-03-13');
0205|   });
0206| 
0207|   it('Q8 check-only window-median ratio carries its window range', () => {
0208|     // Record with no anchor jump: check finding stands alone.
0209|     const prices = [
0210|       price('2026-03-06', 100, 2, undefined), price('2026-03-07', 100, 3, undefined),
0211|       price('2026-03-08', 100, 4, undefined), price('2026-03-09', 100, 5, undefined),
0212|       price('2026-03-10', 100, 6, undefined), price('2026-03-11', 100, 7, undefined),
0213|       price('2026-03-12', 100, 8, undefined), price('2026-03-13', 100, 9, undefined),
0214|     ];
0215|     const finding = splitFinding(coreReport(prices, [splitAction(4n, 1n, undefined)]));
0216|     expect(finding.hypothesis).toContain('window-median close ratio is 1');
0217|     expect(finding.hypothesis).toContain('window 2026-03-06 to 2026-03-13');
0218|   });
0219| 
0220|   it('Q9 control: no-record bracket dates equal the median window row dates', async () => {
0221|     const report = await workerReport([
0222|       'X,2026-03-04,100,100,100,100,100,100,EUR',
0223|       'X,2026-03-05,100,100,100,100,100,100,EUR',
0224|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0225|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0226|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0227|       'X,2026-03-09,106,106,106,106,106,100,EUR',
0228|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0229|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0230|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0231|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0232|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0233|     ], []);
0234|     const finding = anySplitFinding(report);
0235|     const ratioEvidence = finding.supportingEvidence.find(
0236|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.PRICE_RATIO',
0237|     )!;
0238|     // Window size 5: pre rows 03-05..03-09, post rows 03-10..03-14.
0239|     expect(finding.hypothesis).toContain('(window 2026-03-05 to 2026-03-14;');
0240|     expect(ratioEvidence.rowRefs).toHaveLength(10);
0241|   });
0242| });
0243| 
0244| describe('R13 coordinator probes: measurement-interval endpoints and zero-median channels', () => {
0245|   it('Q10 control: dropped row on current date does not span the measurement interval', async () => {
0246|     const report = await workerReport([
0247|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0248|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0249|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0250|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0251|       'X,2026-03-10,25,25,25,bad,25,400,EUR',
0252|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0253|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0254|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0255|     ], ['X,2026-03-10,stock_split,,4,1,EUR']);
0256|     const finding = splitFinding(report);
0257|     expect(finding.hypothesis).toContain('single-day ratio 4');
0258|   });
0259| 
0260|   it('Q11 control: zero pre median with post rows still discloses the common-basis assumption', () => {
0261|     const prices = [
0262|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0263|       price('2026-03-09', 0, 4, undefined), price('2026-03-10', 50, 5, undefined),
0264|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0265|     ];
0266|     const report = coreReport(prices, [splitAction(2n, 1n, undefined)]);
0267|     const finding = splitFinding(report);
0268|     expect(finding.hypothesis).toContain('no expected post-split median close can be judged');
0269|     expect(finding.hypothesis).not.toContain('expected post-split median close 0');
0270|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0271|   });
0272| 
0273|   it('Q12 control: zero post median presents expected value with zero-post missing evidence', () => {
0274|     const prices = [
0275|       price('2026-03-07', 100, 2, undefined), price('2026-03-08', 100, 3, undefined),
0276|       price('2026-03-09', 100, 4, undefined), price('2026-03-10', 0, 5, undefined),
0277|       price('2026-03-11', 0, 6, undefined), price('2026-03-12', 0, 7, undefined),
0278|     ];
0279|     const finding = splitFinding(coreReport(prices, [splitAction(2n, 1n, undefined)]));
0280|     expect(finding.hypothesis).toContain('window-median close ratio is unavailable');
0281|     expect(finding.hypothesis).toContain('expected post-split median close 50');
0282|     expect(finding.missingEvidence.join(' ')).toContain('zero post-split median close');
0283|   });
0284| 
0285|   it('Q13 control: deterministic serialization across two runs (merged legs + bracket)', () => {
0286|     const prices = [
0287|       price('2026-03-06', 150, 2, undefined), price('2026-03-07', 150, 3, undefined),
0288|       price('2026-03-08', 150, 4, undefined), price('2026-03-09', 150, 5, undefined),
0289|       price('2026-03-10', 100, 6, undefined), price('2026-03-11', 37.5, 7, undefined),
0290|       price('2026-03-12', 37.5, 8, undefined), price('2026-03-13', 37.5, 9, undefined),
0291|       price('2026-03-14', 37.5, 10, undefined),
0292|     ];
0293|     const first = coreReport(prices, []);
0294|     const second = coreReport(prices, []);
0295|     expect(serializeReport(second)).toBe(serializeReport(first));
0296|   });
0297| 
0298|   it('Q15 neutral-leg merge evidence does not describe the jumps as split-like (B-03)', async () => {
0299|     // Legs 120 -> 100 (1.2, neutral) and 100 -> 30 (3.333); window ratio 4.
0300|     const report = await workerReport([
0301|       'X,2026-03-06,120,120,120,120,120,100,EUR',
0302|       'X,2026-03-07,120,120,120,120,120,100,EUR',
0303|       'X,2026-03-08,120,120,120,120,120,100,EUR',
0304|       'X,2026-03-09,120,120,120,120,120,100,EUR',
0305|       'X,2026-03-10,100,100,100,100,100,100,EUR',
0306|       'X,2026-03-11,30,30,30,30,30,400,EUR',
0307|       'X,2026-03-12,30,30,30,30,30,400,EUR',
0308|       'X,2026-03-13,30,30,30,30,30,400,EUR',
0309|       'X,2026-03-14,30,30,30,30,30,400,EUR',
0310|     ], []);
0311|     const finding = anySplitFinding(report);
0312|     expect(finding.hypothesis).toContain('by a close ratio of 1.2 on 2026-03-10');
0313|     const legEvidence = finding.supportingEvidence.filter(
0314|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0315|     );
0316|     expect(legEvidence.length).toBeGreaterThan(0);
0317|     const neutralLeg = legEvidence.find((e) => e.observed.startsWith('1.2'))!;
0318|     expect(neutralLeg.explanation).not.toContain('split-like jumps');
0319|   });
0320| 
0321|   it('Q14 control: C-01 gap variant dates the anchor ratio, window ratio scoped', async () => {
0322|     const report = await workerReport([
0323|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0324|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0325|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0326|       'X,2026-03-09,106,106,106,106,106,100,EUR',
0327|       'X,2026-03-10,25,25,25,bad,25,400,EUR',
0328|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0329|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0330|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0331|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0332|     ], []);
0333|     const finding = anySplitFinding(report);
0334|     expect(finding.hypothesis).toContain('split-like ratio of 4.24 on 2026-03-11');
0335|     expect(finding.hypothesis).toContain('a window-median ratio of 4');
0336|     expect(finding.hypothesis).not.toContain('ratio of 4 on');
0337|   });
0338| });
````

## evidence/review/repro-r14-coordinator.test.ts
SHA-256: 976ba7735ca09bd40733e52d2218aefc9b0ee75fe946270548460b121bc5c1d5
Bytes: 12858
Lines: 275

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import {
0005|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0006| } from '../../src/core/types';
0007| import { handleAuditRequest } from '../../src/worker/audit.worker';
0008| import type { WorkerResponse } from '../../src/worker/protocol';
0009| 
0010| // R14 coordinator probes: B-01 tolerance boundary / config-follow / log-veto,
0011| // B-02 window-range row-set identity on record+check paths, B-03 mixed-cluster
0012| // per-leg hypothesis text, determinism, conclusion conservatism.
0013| 
0014| const CONFIG: AuditConfig = {
0015|   ...DEFAULT_AUDIT_CONFIG,
0016|   priceBasis: 'UNADJUSTED',
0017|   volumeBasis: 'UNADJUSTED',
0018|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0019|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0020| };
0021| const EVENT_DATE = '2026-03-10';
0022| 
0023| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
0024|   const encoder = new TextEncoder();
0025|   const responses: WorkerResponse[] = [];
0026|   await handleAuditRequest({
0027|     type: 'AUDIT', requestId: 'r14', config,
0028|     files: [
0029|       {
0030|         role: 'prices', fileName: 'prices.csv',
0031|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0032|       },
0033|       {
0034|         role: 'actions', fileName: 'actions.csv',
0035|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0036|       },
0037|     ],
0038|   }, (response) => responses.push(response));
0039|   const result = responses.find((response) => response.type === 'RESULT');
0040|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0041|   return result.report;
0042| }
0043| 
0044| function rows(closes: [string, number][], currency: string | undefined = 'USD'): PriceRow[] {
0045|   return closes.map(([date, close], i) => {
0046|     const value = new Decimal(close);
0047|     return {
0048|       symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0049|       adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow: i + 2,
0050|     };
0051|   });
0052| }
0053| 
0054| function splitRecord(num: bigint, exDate = EVENT_DATE): CorporateAction {
0055|   return {
0056|     symbol: 'X', exDate, actionType: 'stock_split', currency: 'USD',
0057|     splitNum: num, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0058|   };
0059| }
0060| 
0061| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0062|   return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
0063| }
0064| 
0065| function finding(report: AuditReport, date = EVENT_DATE) {
0066|   const found = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === date);
0067|   if (!found) throw new Error(`no finding for ${date}: ${JSON.stringify(report.findings.map((f) => [f.category, f.eventDate, f.hypothesis]))}`);
0068|   return found;
0069| }
0070| 
0071| const PRE5: [string, number][] = [
0072|   ['2026-03-03', 100], ['2026-03-04', 100], ['2026-03-05', 100], ['2026-03-06', 100], ['2026-03-09', 100],
0073| ];
0074| 
0075| describe('R14 B-01 boundary and config-follow', () => {
0076|   it('R1: leg 1.83 (8.5% residual, just outside) is neutral; window ratio 2 still gates', async () => {
0077|     // merged: pre 183 x4, 03-10 close 100 (leg 1.83), 03-11+ 45.75 (leg 2.1857... use 50 -> leg 2, window 183/50=3.66 no)
0078|     // simpler single-anchor: pre 100,100,100,91.5 -> anchor 91.5/50=1.83, window median 100/50=2
0079|     const report = await workerReport([
0080|       'X,2026-03-04,100,100,100,100,100,100,USD',
0081|       'X,2026-03-05,100,100,100,100,100,100,USD',
0082|       'X,2026-03-06,98,98,98,98,98,100,USD',
0083|       'X,2026-03-09,91.5,91.5,91.5,91.5,91.5,100,USD',
0084|       'X,2026-03-10,50,50,50,50,50,100,USD',
0085|       'X,2026-03-11,50,50,50,50,50,100,USD',
0086|       'X,2026-03-12,50,50,50,50,50,100,USD',
0087|     ], []);
0088|     const f = finding(report);
0089|     expect(f.hypothesis).toContain('close ratio of 1.83 on 2026-03-10');
0090|     expect(f.hypothesis).not.toContain('split-like ratio of 1.83');
0091|     expect(f.status).toBe('SUSPECTED_ANOMALY');
0092|   });
0093| 
0094|   it('R2: leg 2.16 (exactly 8%) split-like; leg 2.17 (8.5%) neutral', async () => {
0095|     const mk = (anchorClose: number) => workerReport([
0096|       'X,2026-03-05,100,100,100,100,100,100,USD',
0097|       'X,2026-03-06,100,100,100,100,100,100,USD',
0098|       `X,2026-03-09,${anchorClose},${anchorClose},${anchorClose},${anchorClose},${anchorClose},100,USD`,
0099|       'X,2026-03-10,50,50,50,50,50,100,USD',
0100|       'X,2026-03-11,50,50,50,50,50,100,USD',
0101|       'X,2026-03-12,50,50,50,50,50,100,USD',
0102|     ], []);
0103|     const inside = finding(await mk(108));
0104|     expect(inside.hypothesis).toContain('split-like ratio of 2.16 on 2026-03-10');
0105|     const outside = finding(await mk(108.5));
0106|     expect(outside.hypothesis).toContain('close ratio of 2.17 on 2026-03-10');
0107|     expect(outside.hypothesis).not.toContain('split-like ratio of 2.17');
0108|   });
0109| 
0110|   it('R3: tolerance 4% makes leg 1.9 (5% residual) neutral — criterion follows config downward', async () => {
0111|     const report = await workerReport([
0112|       'X,2026-03-04,100,100,100,100,100,100,USD',
0113|       'X,2026-03-05,100,100,100,100,100,100,USD',
0114|       'X,2026-03-06,98.5,98.5,98.5,98.5,98.5,100,USD',
0115|       'X,2026-03-09,95,95,95,95,95,100,USD',
0116|       'X,2026-03-10,50,50,50,50,50,100,USD',
0117|       'X,2026-03-11,50,50,50,50,50,100,USD',
0118|       'X,2026-03-12,50,50,50,50,50,100,USD',
0119|     ], [], { ...CONFIG, priceTolerancePct: 4 });
0120|     const f = finding(report);
0121|     expect(f.hypothesis).toContain('close ratio of 1.9 on 2026-03-10');
0122|     expect(f.hypothesis).not.toContain('split-like ratio of 1.9');
0123|   });
0124| 
0125|   it('R4: tolerance 31% — log-distance veto keeps leg 1.4 neutral (30% residual passes tolerance, closer to no-jump) while leg 2.857 qualifies', async () => {
0126|     const report = await workerReport([
0127|       'X,2026-03-05,140,140,140,140,140,100,USD',
0128|       'X,2026-03-06,140,140,140,140,140,100,USD',
0129|       'X,2026-03-09,140,140,140,140,140,100,USD',
0130|       'X,2026-03-10,100,100,100,100,100,100,USD',
0131|       'X,2026-03-11,35,35,35,35,35,100,USD',
0132|       'X,2026-03-12,35,35,35,35,35,100,USD',
0133|       'X,2026-03-13,35,35,35,35,35,100,USD',
0134|     ], [], { ...CONFIG, priceTolerancePct: 31 });
0135|     const f = finding(report);
0136|     expect(f.hypothesis).toContain('close ratio of 1.4 on 2026-03-10');
0137|     expect(f.hypothesis).not.toContain('split-like ratio of 1.4');
0138|     expect(f.hypothesis).toMatch(/further split-like ratio of 2\.857/);
0139|     expect(f.hypothesis).toContain('combined window ratio of 4');
0140|     expect(f.status).toBe('SUSPECTED_ANOMALY');
0141|   });
0142| });
0143| 
0144| describe('R14 B-02 window range identity', () => {
0145|   it('R5: record path window dates equal the actual median row set (6 pre rows, window 5)', () => {
0146|     const prices = rows([
0147|       ['2026-03-02', 200], ['2026-03-03', 200], ['2026-03-04', 200],
0148|       ['2026-03-05', 200], ['2026-03-06', 200], ['2026-03-09', 200],
0149|       ['2026-03-10', 50], ['2026-03-11', 50], ['2026-03-12', 50], ['2026-03-13', 50], ['2026-03-16', 50],
0150|       ['2026-03-17', 50],
0151|     ]);
0152|     const report = coreReport(prices, [splitRecord(4n)]);
0153|     const f = finding(report);
0154|     // window size 5: pre rows used are 03-03..03-09, post 03-10..03-16
0155|     expect(f.hypothesis).toContain('(window 2026-03-03 to 2026-03-16)');
0156|     const ratioEvidence = f.supportingEvidence.find((e) => e.formulaId.includes('PRICE_RATIO') || e.formulaId.includes('WINDOW'));
0157|     if (ratioEvidence) {
0158|       const dates = new Set(ratioEvidence.rowRefs.map((r) => prices.find((p) => p.sourceRow === r.row)?.date));
0159|       expect(dates.has('2026-03-03')).toBe(true);
0160|       expect(dates.has('2026-03-16')).toBe(true);
0161|       expect(dates.has('2026-03-02')).toBe(false);
0162|       expect(dates.has('2026-03-17')).toBe(false);
0163|     }
0164|   });
0165| 
0166|   it('R6: check path with zero post median — ratio unavailable but window dates are the real row set', () => {
0167|     const prices = rows([
0168|       ...PRE5,
0169|       ['2026-03-10', 0], ['2026-03-11', 0], ['2026-03-12', 0],
0170|     ]);
0171|     const report = coreReport(prices, [splitRecord(2n)]);
0172|     const f = finding(report);
0173|     expect(f.hypothesis).toContain('the window-median close ratio is unavailable');
0174|     expect(f.hypothesis).toContain('(window 2026-03-03 to 2026-03-12)');
0175|     expect(f.hypothesis).not.toContain('undefined');
0176|   });
0177| 
0178|   it('R7: check path with no post rows — no window range, no undefined text', () => {
0179|     const prices = rows(PRE5);
0180|     const report = coreReport(prices, [splitRecord(2n)]);
0181|     const f = finding(report);
0182|     expect(f.hypothesis).not.toContain('(window');
0183|     expect(f.hypothesis).not.toContain('undefined');
0184|   });
0185| });
0186| 
0187| describe('R14 B-03 mixed cluster', () => {
0188|   it('R8: mixed cluster — hypothesis text keeps per-leg labels; evidence sentence neutral', async () => {
0189|     // leg1 300->150 = 2 (split-like), leg2 150->100 = 1.5 (neutral, 25% residual);
0190|     // combined window ratio 300/100 = 3 gates on candidate 3.
0191|     const report = await workerReport([
0192|       'X,2026-03-05,300,300,300,300,300,100,USD',
0193|       'X,2026-03-06,300,300,300,300,300,100,USD',
0194|       'X,2026-03-09,300,300,300,300,300,100,USD',
0195|       'X,2026-03-10,150,150,150,150,150,100,USD',
0196|       'X,2026-03-11,100,100,100,100,100,100,USD',
0197|       'X,2026-03-12,100,100,100,100,100,100,USD',
0198|       'X,2026-03-13,100,100,100,100,100,100,USD',
0199|     ], []);
0200|     const f = finding(report);
0201|     expect(f.hypothesis).toContain('split-like ratio of 2 on 2026-03-10');
0202|     expect(f.hypothesis).toContain('further close ratio of 1.5 on 2026-03-11');
0203|     expect(f.hypothesis).toContain('combined window ratio of 3');
0204|     const legEvidence = f.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
0205|     expect(legEvidence.length).toBe(2);
0206|     for (const e of legEvidence) {
0207|       expect(e.explanation).toContain('adjacent close-ratio jumps');
0208|       expect(e.explanation).not.toContain('split-like jumps');
0209|     }
0210|     expect(f.status).toBe('SUSPECTED_ANOMALY');
0211|   });
0212| });
0213| 
0214| describe('R14 determinism and conservatism', () => {
0215|   it('R9: double-run byte-identical on mixed-cluster + record + check shapes', () => {
0216|     const prices = rows([
0217|       ...PRE5.map(([d]) => [d, 300] as [string, number]),
0218|       ['2026-03-10', 150], ['2026-03-11', 100], ['2026-03-12', 100], ['2026-03-13', 100],
0219|     ]);
0220|     const a = coreReport(prices, []);
0221|     const b = coreReport(prices, []);
0222|     expect(JSON.stringify(a)).toBe(JSON.stringify(b));
0223|     const c = coreReport(prices, [splitRecord(2n)]);
0224|     const d = coreReport(prices, [splitRecord(2n)]);
0225|     expect(JSON.stringify(c)).toBe(JSON.stringify(d));
0226|   });
0227| 
0228|   it('R10: no CONFIRMED conclusions across probe shapes', async () => {
0229|     const report = await workerReport([
0230|       'X,2026-03-05,300,300,300,300,300,100,USD',
0231|       'X,2026-03-06,300,300,300,300,300,100,USD',
0232|       'X,2026-03-09,300,300,300,300,300,100,USD',
0233|       'X,2026-03-10,150,150,150,150,150,100,USD',
0234|       'X,2026-03-11,100,100,100,100,100,100,USD',
0235|       'X,2026-03-12,100,100,100,100,100,100,USD',
0236|       'X,2026-03-13,100,100,100,100,100,100,USD',
0237|     ], []);
0238|     for (const f of report.findings) {
0239|       expect(f.status).not.toBe('CONFIRMED_INCONSISTENCY');
0240|     }
0241|   });
0242| });
0243| 
0244| describe('R14 A-01 adjacent wording', () => {
0245|   it('R11: anchors five rows apart with flat rows between — explanation must not call them adjacent jumps', () => {
0246|     const closes: [string, number][] = [
0247|       ['2026-03-05', 100], ['2026-03-06', 100], ['2026-03-07', 100], ['2026-03-08', 100], ['2026-03-09', 100],
0248|       ['2026-03-10', 50], ['2026-03-11', 50], ['2026-03-12', 50], ['2026-03-13', 50], ['2026-03-14', 50],
0249|       ['2026-03-15', 25], ['2026-03-16', 25], ['2026-03-17', 25], ['2026-03-18', 25], ['2026-03-19', 25],
0250|     ];
0251|     const report = coreReport(rows(closes), []);
0252|     const f = finding(report);
0253|     expect(f.hypothesis).toContain('split-like ratio of 2 on 2026-03-10');
0254|     expect(f.hypothesis).toContain('further split-like ratio of 2 on 2026-03-15');
0255|     const legEvidence = f.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
0256|     expect(legEvidence.length).toBe(2);
0257|     for (const e of legEvidence) {
0258|       expect(e.explanation).not.toContain('adjacent split-like jumps');
0259|     }
0260|   });
0261| 
0262|   it('R12 (control): consecutive-day anchors — adjacent wording is accurate', () => {
0263|     const closes: [string, number][] = [
0264|       ['2026-03-05', 100], ['2026-03-06', 100], ['2026-03-09', 100],
0265|       ['2026-03-10', 50], ['2026-03-11', 25], ['2026-03-12', 25], ['2026-03-13', 25], ['2026-03-16', 25],
0266|     ];
0267|     const report = coreReport(rows(closes), []);
0268|     const f = finding(report);
0269|     const legEvidence = f.supportingEvidence.filter((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
0270|     expect(legEvidence.length).toBe(2);
0271|     for (const e of legEvidence) {
0272|       expect(e.explanation).toContain('adjacent split-like jumps');
0273|     }
0274|   });
0275| });
````

## evidence/review/repro_decimal_hang.txt
SHA-256: 8ef68b7b84d2891f6acd2daccb8c1fc616df58b051536dc0bdbf040e5aa80993
Bytes: 147
Lines: 3

````text
0001| command: timeout 10 node decimalToString(1e999999999)
0002| parsed finite=true
0003| EXIT=124 (124 = killed by timeout: stringification did not finish in 10s)
````

## evidence/review/repro_export_matrix_run.txt
SHA-256: 58387e237a7c1e5ba9239f1d945665983973e038f10ea45c8aa71668b0005bb5
Bytes: 9042
Lines: 177

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-t013[39m
0003| 
0004| [90mstdout[2m | evidence/review/repro-export-matrix.test.ts[2m > [22m[2mcsv formula-lead guard matrix[2m > [22m[2mguards every whitespace/control-prefixed formula lead
0005| [22m[39munguarded combinations (48):
0006| LF+= -> "\"\n=2+5\""
0007| LF++ -> "\"\n+2+5\""
0008| LF+- -> "\"\n-2+5\""
0009| LF+@ -> "\"\n@2+5\""
0010| VT+= -> "\u000b=2+5"
0011| VT++ -> "\u000b+2+5"
0012| VT+- -> "\u000b-2+5"
0013| VT+@ -> "\u000b@2+5"
0014| FF+= -> "\f=2+5"
0015| FF++ -> "\f+2+5"
0016| FF+- -> "\f-2+5"
0017| FF+@ -> "\f@2+5"
0018| space+CR+= -> "\" \r=2+5\""
0019| space+CR++ -> "\" \r+2+5\""
0020| space+CR+- -> "\" \r-2+5\""
0021| space+CR+@ -> "\" \r@2+5\""
0022| space+LF+= -> "\" \n=2+5\""
0023| space+LF++ -> "\" \n+2+5\""
0024| space+LF+- -> "\" \n-2+5\""
0025| space+LF+@ -> "\" \n@2+5\""
0026| NBSP+= -> " =2+5"
0027| NBSP++ -> " +2+5"
0028| NBSP+- -> " -2+5"
0029| NBSP+@ -> " @2+5"
0030| EM SPACE+= -> " =2+5"
0031| EM SPACE++ -> " +2+5"
0032| EM SPACE+- -> " -2+5"
0033| EM SPACE+@ -> " @2+5"
0034| IDEOGRAPHIC SPACE+= -> "　=2+5"
0035| IDEOGRAPHIC SPACE++ -> "　+2+5"
0036| IDEOGRAPHIC SPACE+- -> "　-2+5"
0037| IDEOGRAPHIC SPACE+@ -> "　@2+5"
0038| BOM+= -> "﻿=2+5"
0039| BOM++ -> "﻿+2+5"
0040| BOM+- -> "﻿-2+5"
0041| BOM+@ -> "﻿@2+5"
0042| ZWSP+= -> "​=2+5"
0043| ZWSP++ -> "​+2+5"
0044| ZWSP+- -> "​-2+5"
0045| ZWSP+@ -> "​@2+5"
0046| SOH+= -> "\u0001=2+5"
0047| SOH++ -> "\u0001+2+5"
0048| SOH+- -> "\u0001-2+5"
0049| SOH+@ -> "\u0001@2+5"
0050| US+= -> "\u001f=2+5"
0051| US++ -> "\u001f+2+5"
0052| US+- -> "\u001f-2+5"
0053| US+@ -> "\u001f@2+5"
0054| 
0055| [90mstdout[2m | evidence/review/repro-export-matrix.test.ts[2m > [22m[2mcsv formula-lead guard matrix[2m > [22m[2mrecords fullwidth and pipe/percent leads for the report
0056| [22m[39mlead "＝2+5" -> "＝2+5"
0057| lead "＋2+5" -> "＋2+5"
0058| lead "|2+5" -> "|2+5"
0059| lead "%2+5" -> "%2+5"
0060| lead "'=2+5" -> "'=2+5"
0061| 
0062| [90mstdout[2m | evidence/review/repro-export-matrix.test.ts[2m > [22m[2mcsv formula-lead guard matrix[2m > [22m[2mparser trim reachability: control-prefixed symbol survives parsing
0063| [22m[39mparsed symbol="\u0001=EVIL" csvField(symbol)="\u0001=EVIL"
0064| 
0065| [90mstdout[2m | evidence/review/repro-export-matrix.test.ts[2m > [22m[2mhtml export escaping under hostile strings[2m > [22m[2mescapes markup-bearing symbol and file name everywhere
0066| [22m[39mparsed symbol="\"><svg onload=alert(1)>" rows=2
0067| html contains <svg: false <script: false
0068| 
0069| [90mstdout[2m | evidence/review/repro-export-matrix.test.ts[2m > [22m[2mcsv structure under hostile file names[2m > [22m[2mkeeps 12 columns when row-ref file names contain quotes and newlines
0070| [22m[39mfindings=1 csv="id,category,code,status,severity,symbol,event_date,hypothesis,supporting_evidence,counter_evidence,alternatives,missing_evidence\r\nF-0001,SPLIT,SPLIT_LIKE_JUMP_NO_RECORD,SUSPECTED_ANOMALY,MEDIUM,X,2026-03-09,\"X close moved by a split-like ratio of 2 on 2026-03-09 (candidate 2:1, window-median volume ratio 2) with no split action record.\",\"SPLIT.HYPOTHESIS.PRICE_RATIO observed=2 expected=2 rows=a,\"\"b\"\"\nc.csv:2;a,\"\"b\"\"\nc.csv:3 :: The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split. | SPLIT.HYPOTHESIS.VOLUME_RATIO observed=2 expected=2 rows=a,\"\"b\"\"\nc.csv:2;a,\"\"b\"\"\nc.csv:3 :: The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.\",\"SPLIT.HYPOTHESIS.NO_ACTION_RECORD observed=no split action record rows=a,\"\"b\"\"\nc.csv:2;a,\"\"b\"\"\nc.csv:3 :: No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.\",A genuine market price shock can move the price by a split-like ratio. | A currency or unit change in the source data can mimic a split ratio. | A provider basis change (adjusted vs unadjusted history) can mimic a split ratio.,A corporate action record for the suspected split is missing.\r\n"
0071| csv row widths=[12,12]
0072| 
0073|  [31m❯[39m evidence/review/repro-export-matrix.test.ts [2m([22m[2m5 tests[22m[2m | [22m[31m2 failed[39m[2m)[22m[32m 76[2mms[22m[39m
0074|    [31m❯[39m csv formula-lead guard matrix [2m(3)[22m
0075| [31m     [31m×[31m guards every whitespace/control-prefixed formula lead[39m[32m 19[2mms[22m[39m
0076|      [32m✓[39m records fullwidth and pipe/percent leads for the report[32m 1[2mms[22m[39m
0077| [31m     [31m×[31m parser trim reachability: control-prefixed symbol survives parsing[39m[32m 13[2mms[22m[39m
0078|    [32m✓[39m html export escaping under hostile strings [2m(1)[22m
0079|      [32m✓[39m escapes markup-bearing symbol and file name everywhere[32m 21[2mms[22m[39m
0080|    [32m✓[39m csv structure under hostile file names [2m(1)[22m
0081|      [32m✓[39m keeps 12 columns when row-ref file names contain quotes and newlines[32m 19[2mms[22m[39m
0082| 
0083| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 2 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0084| 
0085| [41m[1m FAIL [22m[49m evidence/review/repro-export-matrix.test.ts[2m > [22mcsv formula-lead guard matrix[2m > [22mguards every whitespace/control-prefixed formula lead
0086| [31m[1mAssertionError[22m: expected [ 'LF+= -> "\"\n=2+5\""', …(47) ] to deeply equal [][39m
0087| 
0088| [32m- Expected[39m
0089| [31m+ Received[39m
0090| 
0091| [32m- [][39m
0092| [31m+ [[39m
0093| [31m+   "LF+= -> \"\\\"\\n=2+5\\\"\"",[39m
0094| [31m+   "LF++ -> \"\\\"\\n+2+5\\\"\"",[39m
0095| [31m+   "LF+- -> \"\\\"\\n-2+5\\\"\"",[39m
0096| [31m+   "LF+@ -> \"\\\"\\n@2+5\\\"\"",[39m
0097| [31m+   "VT+= -> \"\\u000b=2+5\"",[39m
0098| [31m+   "VT++ -> \"\\u000b+2+5\"",[39m
0099| [31m+   "VT+- -> \"\\u000b-2+5\"",[39m
0100| [31m+   "VT+@ -> \"\\u000b@2+5\"",[39m
0101| [31m+   "FF+= -> \"\\f=2+5\"",[39m
0102| [31m+   "FF++ -> \"\\f+2+5\"",[39m
0103| [31m+   "FF+- -> \"\\f-2+5\"",[39m
0104| [31m+   "FF+@ -> \"\\f@2+5\"",[39m
0105| [31m+   "space+CR+= -> \"\\\" \\r=2+5\\\"\"",[39m
0106| [31m+   "space+CR++ -> \"\\\" \\r+2+5\\\"\"",[39m
0107| [31m+   "space+CR+- -> \"\\\" \\r-2+5\\\"\"",[39m
0108| [31m+   "space+CR+@ -> \"\\\" \\r@2+5\\\"\"",[39m
0109| [31m+   "space+LF+= -> \"\\\" \\n=2+5\\\"\"",[39m
0110| [31m+   "space+LF++ -> \"\\\" \\n+2+5\\\"\"",[39m
0111| [31m+   "space+LF+- -> \"\\\" \\n-2+5\\\"\"",[39m
0112| [31m+   "space+LF+@ -> \"\\\" \\n@2+5\\\"\"",[39m
0113| [31m+   "NBSP+= -> \" =2+5\"",[39m
0114| [31m+   "NBSP++ -> \" +2+5\"",[39m
0115| [31m+   "NBSP+- -> \" -2+5\"",[39m
0116| [31m+   "NBSP+@ -> \" @2+5\"",[39m
0117| [31m+   "EM SPACE+= -> \" =2+5\"",[39m
0118| [31m+   "EM SPACE++ -> \" +2+5\"",[39m
0119| [31m+   "EM SPACE+- -> \" -2+5\"",[39m
0120| [31m+   "EM SPACE+@ -> \" @2+5\"",[39m
0121| [31m+   "IDEOGRAPHIC SPACE+= -> \"　=2+5\"",[39m
0122| [31m+   "IDEOGRAPHIC SPACE++ -> \"　+2+5\"",[39m
0123| [31m+   "IDEOGRAPHIC SPACE+- -> \"　-2+5\"",[39m
0124| [31m+   "IDEOGRAPHIC SPACE+@ -> \"　@2+5\"",[39m
0125| [31m+   "BOM+= -> \"﻿=2+5\"",[39m
0126| [31m+   "BOM++ -> \"﻿+2+5\"",[39m
0127| [31m+   "BOM+- -> \"﻿-2+5\"",[39m
0128| [31m+   "BOM+@ -> \"﻿@2+5\"",[39m
0129| [31m+   "ZWSP+= -> \"​=2+5\"",[39m
0130| [31m+   "ZWSP++ -> \"​+2+5\"",[39m
0131| [31m+   "ZWSP+- -> \"​-2+5\"",[39m
0132| [31m+   "ZWSP+@ -> \"​@2+5\"",[39m
0133| [31m+   "SOH+= -> \"\\u0001=2+5\"",[39m
0134| [31m+   "SOH++ -> \"\\u0001+2+5\"",[39m
0135| [31m+   "SOH+- -> \"\\u0001-2+5\"",[39m
0136| [31m+   "SOH+@ -> \"\\u0001@2+5\"",[39m
0137| [31m+   "US+= -> \"\\u001f=2+5\"",[39m
0138| [31m+   "US++ -> \"\\u001f+2+5\"",[39m
0139| [31m+   "US+- -> \"\\u001f-2+5\"",[39m
0140| [31m+   "US+@ -> \"\\u001f@2+5\"",[39m
0141| [31m+ ][39m
0142| 
0143| [36m [2m❯[22m evidence/review/repro-export-matrix.test.ts:[2m41:23[22m[39m
0144|     [90m 39|[39m     }
0145|     [90m 40|[39m     console.log(`unguarded combinations (${unguarded.length}):\n${ungu…
0146|     [90m 41|[39m     [34mexpect[39m(unguarded)[33m.[39m[34mtoEqual[39m([])[33m;[39m
0147|     [90m   |[39m                       [31m^[39m
0148|     [90m 42|[39m   })[33m;[39m
0149|     [90m 43|[39m
0150| 
0151| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯[22m[39m
0152| 
0153| [41m[1m FAIL [22m[49m evidence/review/repro-export-matrix.test.ts[2m > [22mcsv formula-lead guard matrix[2m > [22mparser trim reachability: control-prefixed symbol survives parsing
0154| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0155| 
0156| [32m- Expected[39m
0157| [31m+ Received[39m
0158| 
0159| [32m- true[39m
0160| [31m+ false[39m
0161| 
0162| [36m [2m❯[22m evidence/review/repro-export-matrix.test.ts:[2m64:41[22m[39m
0163|     [90m 62|[39m     )[33m;[39m
0164|     [90m 63|[39m     [34mexpect[39m(parsed[33m.[39mrows)[33m.[39m[34mtoHaveLength[39m([34m2[39m)[33m;[39m
0165|     [90m 64|[39m     [34mexpect[39m([34misGuarded[39m([34mcsvField[39m(symbol)))[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0166|     [90m   |[39m                                         [31m^[39m
0167|     [90m 65|[39m   })[33m;[39m
0168|     [90m 66|[39m })[33m;[39m
0169| 
0170| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯[22m[39m
0171| 
0172| 
0173| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0174| [2m      Tests [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m3 passed[39m[22m[90m (5)[39m
0175| [2m   Start at [22m 03:02:51
0176| [2m   Duration [22m 1.46s[2m (transform 50%, import 34%, tests 14%, worker 2%)[22m
0177| 
````

## evidence/review/repro_r10_coordinator_run.txt
SHA-256: 249913d43898f6c8ce05f975536040c93dd386a89ca7804f480b7b76ad6ac156
Bytes: 14383
Lines: 193

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r10[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r10-coordinator.test.ts [2m([22m[2m15 tests[22m[2m | [22m[31m9 failed[39m[2m)[22m[32m 102[2mms[22m[39m
0005|    [31m❯[39m R10 coordinator repro: candidate defects (failure = defect reproduced) [2m(9)[22m
0006| [31m     [31m×[31m E-01a recorded split ACTION_RECORD qualifies the first trading day after a currency-conflict drop[39m[32m 29[2mms[22m[39m
0007| [31m     [31m×[31m E-01b recorded split ACTION_RECORD qualifies the first trading day after a bad-numeric drop[39m[32m 7[2mms[22m[39m
0008| [31m     [31m×[31m E-02 a joint finding names the sibling unknown category instead of claiming completeness[39m[32m 7[2mms[22m[39m
0009| [31m     [31m×[31m E-03 a displayed joint per-event multiplier discloses the common-basis assumption[39m[32m 4[2mms[22m[39m
0010| [31m     [31m×[31m E-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption[39m[32m 2[2mms[22m[39m
0011| [31m     [31m×[31m E-04 a declared currency conflict identifies the conflicting rows[39m[32m 2[2mms[22m[39m
0012| [31m     [31m×[31m X-01 two undeclared cash rows are not summed into a proven undeclared subtotal[39m[32m 2[2mms[22m[39m
0013| [31m     [31m×[31m X-02 a zero pre-split median still discloses common-basis reliance (core API)[39m[32m 3[2mms[22m[39m
0014| [31m     [31m×[31m X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day[39m[32m 10[2mms[22m[39m
0015|    [32m✓[39m R10 coordinator controls (expected to pass) [2m(6)[22m
0016|      [32m✓[39m C1 Worker conflict interior drop gates the merged hypothesis and dates the event to the drop[32m 8[2mms[22m[39m
0017|      [32m✓[39m C2 a sibling proven-negative contradiction is named in the joint evidence[32m 1[2mms[22m[39m
0018|      [32m✓[39m C3 a currency-conflict price drop inside the distribution interval downgrades and is named[32m 20[2mms[22m[39m
0019|      [32m✓[39m C4 a reliably typed split dropped for a bad ratio makes the stripped factor unknown[32m 1[2mms[22m[39m
0020|      [32m✓[39m C5 an all-undeclared CONSISTENT distribution discloses the assumption and qualifies completeness[32m 1[2mms[22m[39m
0021|      [32m✓[39m C6 serialization is byte-identical across runs on the joint-unknown scenario[32m 2[2mms[22m[39m
0022| 
0023| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 9 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0024| 
0025| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mE-01a recorded split ACTION_RECORD qualifies the first trading day after a currency-conflict drop
0026| [31m[1mAssertionError[22m: expected 'The corporate action record declares …' not to contain 'first trading day on or after the ex-…'[39m
0027| 
0028| Expected: [32m"first trading day on or after the ex-date in the price data is 2026-03-11"[39m
0029| Received: [31m"[7mThe corporate action record declares a stock_split ex-date 2026-03-10. The [27mfirst trading day on or after the ex-date in the price data is 2026-03-11[7m.[27m"[39m
0030| 
0031| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m96:36[22m[39m
0032|     [90m 94|[39m     // The supplied price data contains a March 10 observation; the ev…
0033|     [90m 95|[39m     [90m// must not call March 11 the first trading day in the price data.[39m
0034|     [90m 96|[39m     expect(record.explanation).not.toContain('first trading day on or …
0035|     [90m   |[39m                                    [31m^[39m
0036|     [90m 97|[39m     [34mexpect[39m(record[33m.[39mexplanation)[33m.[39m[34mtoMatch[39m([36m/surviving|usable|dropped/[39m)[33m;[39m
0037|     [90m 98|[39m   })[33m;[39m
0038| 
0039| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/9]⎯[22m[39m
0040| 
0041| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mE-01b recorded split ACTION_RECORD qualifies the first trading day after a bad-numeric drop
0042| [31m[1mAssertionError[22m: expected 'The corporate action record declares …' not to contain 'first trading day on or after the ex-…'[39m
0043| 
0044| Expected: [32m"first trading day on or after the ex-date in the price data is 2026-03-11"[39m
0045| Received: [31m"[7mThe corporate action record declares a stock_split ex-date 2026-03-10. The [27mfirst trading day on or after the ex-date in the price data is 2026-03-11[7m.[27m"[39m
0046| 
0047| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m106:36[22m[39m
0048|     [90m104|[39m     const finding = report.findings.find((f) => f.category === 'SPLIT'…
0049|     [90m105|[39m     const record = finding.supportingEvidence.find((e) => e.formulaId …
0050|     [90m106|[39m     expect(record.explanation).not.toContain('first trading day on or …
0051|     [90m   |[39m                                    [31m^[39m
0052|     [90m107|[39m     [34mexpect[39m(record[33m.[39mexplanation)[33m.[39m[34mtoMatch[39m([36m/surviving|usable|dropped/[39m)[33m;[39m
0053|     [90m108|[39m   })[33m;[39m
0054| 
0055| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/9]⎯[22m[39m
0056| 
0057| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mE-02 a joint finding names the sibling unknown category instead of claiming completeness
0058| [31m[1mAssertionError[22m: expected 'The distribution inputs and semantics…' not to contain 'declarations are complete'[39m
0059| 
0060| Expected: [32m"declarations are complete"[39m
0061| Received: [31m"[7mThe distribution inputs and semantics [27mdeclarations are complete[7m.[27m"[39m
0062| 
0063| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m117:51[22m[39m
0064|     [90m115|[39m     [35mconst[39m finding [33m=[39m [34mdistFinding[39m(report)[33m;[39m
0065|     [90m116|[39m     [34mexpect[39m(finding[33m.[39mstatus)[33m.[39m[34mtoBe[39m([32m'INDETERMINATE'[39m)[33m;[39m
0066|     [90m117|[39m     expect(finding.missingEvidence.join(' ')).not.toContain('declarati…
0067|     [90m   |[39m                                                   [31m^[39m
0068|     [90m118|[39m     [34mexpect[39m(finding[33m.[39mmissingEvidence[33m.[39m[34mjoin[39m([32m' '[39m))[33m.[39m[34mtoMatch[39m([36m/unknown/[39m)[33m;[39m
0069|     [90m119|[39m     [34mexpect[39m(finding[33m.[39mmissingEvidence[33m.[39m[34mjoin[39m([32m' '[39m))[33m.[39m[34mtoContain[39m([32m'2026-03-11'[39m)[33m;[39m
0070| 
0071| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/9]⎯[22m[39m
0072| 
0073| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mE-03 a displayed joint per-event multiplier discloses the common-basis assumption
0074| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0075| 
0076| [32m- Expected[39m
0077| [31m+ Received[39m
0078| 
0079| [32m- true[39m
0080| [31m+ false[39m
0081| 
0082| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m132:23[22m[39m
0083|     [90m130|[39m     [35mconst[39m disclosed [33m=[39m report[33m.[39mlimitations[33m.[39m[34mjoin[39m([32m' '[39m)[33m.[39m[34mincludes[39m([33mASSUMPTION[39m)
0084|     [90m131|[39m       || finding.missingEvidence.join(' ').includes('common currency b…
0085|     [90m132|[39m     [34mexpect[39m(disclosed)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0086|     [90m   |[39m                       [31m^[39m
0087|     [90m133|[39m   })[33m;[39m
0088|     [90m134|[39m
0089| 
0090| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/9]⎯[22m[39m
0091| 
0092| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mE-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption
0093| [31m[1mAssertionError[22m: expected false to be true // Object.is equality[39m
0094| 
0095| [32m- Expected[39m
0096| [31m+ Received[39m
0097| 
0098| [32m- true[39m
0099| [31m+ false[39m
0100| 
0101| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m147:23[22m[39m
0102|     [90m145|[39m     [35mconst[39m disclosed [33m=[39m report[33m.[39mlimitations[33m.[39m[34mjoin[39m([32m' '[39m)[33m.[39m[34mincludes[39m([33mASSUMPTION[39m)
0103|     [90m146|[39m       || finding.missingEvidence.join(' ').includes('common currency b…
0104|     [90m147|[39m     [34mexpect[39m(disclosed)[33m.[39m[34mtoBe[39m([35mtrue[39m)[33m;[39m
0105|     [90m   |[39m                       [31m^[39m
0106|     [90m148|[39m   })[33m;[39m
0107|     [90m149|[39m
0108| 
0109| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/9]⎯[22m[39m
0110| 
0111| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mE-04 a declared currency conflict identifies the conflicting rows
0112| [31m[1mAssertionError[22m: expected 'Conflicting currencies (EUR, USD) pre…' to contain 'actions:actions.csv:2'[39m
0113| 
0114| Expected: [32m"actions:actions.csv:2"[39m
0115| Received: [31m"Conflicting currencies (EUR, USD) prevent comparing amounts with prices."[39m
0116| 
0117| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m156:41[22m[39m
0118|     [90m154|[39m     const b = distFinding(coreReport(usdEndpoint, [action('cash_divide…
0119|     [90m155|[39m     // Audit A: the USD participant is the action row; audit B: the en…
0120|     [90m156|[39m     expect(a.missingEvidence.join(' ')).toContain('actions:actions.csv…
0121|     [90m   |[39m                                         [31m^[39m
0122|     [90m157|[39m     expect(b.missingEvidence.join(' ')).toContain('prices:prices.csv:3…
0123|     [90m158|[39m     [34mexpect[39m(a[33m.[39mmissingEvidence[33m.[39m[34mjoin[39m([32m' '[39m))[33m.[39m[34mtoContain[39m([32m'USD'[39m)[33m;[39m
0124| 
0125| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/9]⎯[22m[39m
0126| 
0127| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mX-01 two undeclared cash rows are not summed into a proven undeclared subtotal
0128| [31m[1mAssertionError[22m: expected 'cashDividend=EUR 2 + undeclared 2, or…' not to contain 'undeclared 2'[39m
0129| 
0130| Expected: [32m"undeclared 2"[39m
0131| Received: [31m"cashDividend=EUR 2 + undeclared 2, ordinary=not computable (currency not declared for actions:actions.csv:3, actions:actions.csv:4), capitalGain=0, returnOfCapital=0, unknown=0"[39m
0132| 
0133| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m174:33[22m[39m
0134|     [90m172|[39m     // Two rows with undeclared currency are not a proven same-currenc…
0135|     [90m173|[39m     [90m// presenting their sum as "undeclared 2" states an unproven total.[39m
0136|     [90m174|[39m     [34mexpect[39m(record[33m.[39mobserved)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'undeclared 2'[39m)[33m;[39m
0137|     [90m   |[39m                                 [31m^[39m
0138|     [90m175|[39m   })[33m;[39m
0139|     [90m176|[39m
0140| 
0141| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/9]⎯[22m[39m
0142| 
0143| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mX-02 a zero pre-split median still discloses common-basis reliance (core API)
0144| [31m[1mAssertionError[22m: expected 0 to be undefined[39m
0145| 
0146| [32m- Expected:[39m
0147| undefined
0148| 
0149| [31m+ Received:[39m
0150| Decimal {
0151|   "constructor": [Function Decimal],
0152|   "d": [
0153|     0,
0154|   ],
0155|   "e": 0,
0156|   "s": 1,
0157| }
0158| 
0159| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m189:39[22m[39m
0160|     [90m187|[39m     [35mconst[39m check [33m=[39m [34mcheckSplitEvent[39m(prices[33m,[39m split[33m,[39m [33mCONFIG[39m)[33m;[39m
0161|     [90m188|[39m     [34mexpect[39m(check[33m.[39mexpectedPostClose)[33m.[39m[34mtoBeDefined[39m()[33m;[39m
0162|     [90m189|[39m     [34mexpect[39m(check[33m.[39mprice[33m.[39mobservedRatio)[33m.[39m[34mtoBeUndefined[39m()[33m;[39m
0163|     [90m   |[39m                                       [31m^[39m
0164|     [90m190|[39m     [35mconst[39m report [33m=[39m [34mcoreReport[39m(prices[33m,[39m [split])[33m;[39m
0165|     [90m191|[39m     const finding = report.findings.find((f) => f.category === 'SPLIT'…
0166| 
0167| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/9]⎯[22m[39m
0168| 
0169| [41m[1m FAIL [22m[49m evidence/review/repro-r10-coordinator.test.ts[2m > [22mR10 coordinator repro: candidate defects (failure = defect reproduced)[2m > [22mX-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day
0170| [31m[1mAssertionError[22m: expected 'Single-day close ratio into 2026-03-1…' to match /dropped|gap|surviving/[39m
0171| 
0172| [32m- Expected:[39m
0173| /dropped|gap|surviving/
0174| 
0175| [31m+ Received:[39m
0176| "Single-day close ratio into 2026-03-11; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
0177| 
0178| [36m [2m❯[22m evidence/review/repro-r10-coordinator.test.ts:[2m218:34[22m[39m
0179|     [90m216|[39m     // row; calling it a single-day ratio without qualification overst…
0180|     [90m217|[39m     const gapRatio = singleDay.find((e) => e.explanation.includes('202…
0181|     [90m218|[39m     [34mexpect[39m(gapRatio[33m.[39mexplanation)[33m.[39m[34mtoMatch[39m([36m/dropped|gap|surviving/[39m)[33m;[39m
0182|     [90m   |[39m                                  [31m^[39m
0183|     [90m219|[39m   })[33m;[39m
0184|     [90m220|[39m })[33m;[39m
0185| 
0186| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/9]⎯[22m[39m
0187| 
0188| 
0189| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0190| [2m      Tests [22m [1m[31m9 failed[39m[22m[2m | [22m[1m[32m6 passed[39m[22m[90m (15)[39m
0191| [2m   Start at [22m 08:43:16
0192| [2m   Duration [22m 536ms[2m (tests 42%, transform 35%, import 21%, worker 2%)[22m
0193| 
````

## evidence/review/repro_r11_coordinator_run.txt
SHA-256: 4e4ad4e6acc23220970094ab701b41d18234c7a1a3b47ec72eceab7a9634cddc
Bytes: 12443
Lines: 145

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r11[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r11-coordinator.test.ts [2m([22m[2m19 tests[22m[2m | [22m[31m7 failed[39m[2m)[22m[32m 217[2mms[22m[39m
0005|    [31m❯[39m R11 coordinator probes: candidate defects (failure = defect reproduced) [2m(7)[22m
0006| [31m     [31m×[31m D-cand-1 ACTION_RECORD does not claim the first trading day is unprovable when a surviving row sits on the ex-date[39m[32m 36[2mms[22m[39m
0007| [31m     [31m×[31m D-cand-2 zero pre-median: hypothesis text and missingEvidence do not contradict on computability[39m[32m 8[2mms[22m[39m
0008| [31m     [31m×[31m D-cand-3 (Astra D-02) merged hypothesis does not date the combined ratio to the first leg[39m[32m 16[2mms[22m[39m
0009| [31m     [31m×[31m D-cand-4 (Astra D-03) pre-only expected median presentation discloses the basis assumption[39m[32m 11[2mms[22m[39m
0010| [31m     [31m×[31m D-cand-5 (Astra D-04) ordinary conflict reason does not name a zero-amount row[39m[32m 7[2mms[22m[39m
0011| [31m     [31m×[31m D-cand-6 (Astra D-05) recorded hypothesis does not call a gap-spanning ratio single-day[39m[32m 31[2mms[22m[39m
0012| [31m     [31m×[31m D-cand-7 (Astra D-06) mixed merged gap explanation mentions possible rows too[39m[32m 11[2mms[22m[39m
0013|    [32m✓[39m R11 coordinator probes: controls (must pass) [2m(12)[22m
0014|      [32m✓[39m C1 E-01 definite+possible gap mix: falls/fall and may-fall clauses with row identities[32m 9[2mms[22m[39m
0015|      [32m✓[39m C2 E-01 dropped price row before the ex-date does not trigger gap wording[32m 4[2mms[22m[39m
0016|      [32m✓[39m C3 E-02 three-event cluster: both outer findings name the middle unknown sibling[32m 6[2mms[22m[39m
0017|      [32m✓[39m C4 E-02 sibling unknown row dropped (bad amount): completeness fallback stays suppressed[32m 5[2mms[22m[39m
0018|      [32m✓[39m C5 E-03 joint all-undeclared with one presenting event discloses the assumption[32m 1[2mms[22m[39m
0019|      [32m✓[39m C6 E-03 joint with zero prevClose presents no D and needs no assumption disclosure[32m 1[2mms[22m[39m
0020|      [32m✓[39m C7 E-04 conflict naming covers endpoint price rows and amount rows; zero row not named[32m 1[2mms[22m[39m
0021|      [32m✓[39m C8 E-05 two undeclared rows listed singly after the declared subtotal[32m 0[2mms[22m[39m
0022|      [32m✓[39m C9 E-06 zero post-median symmetry and declared-currency zero pre-median[32m 1[2mms[22m[39m
0023|      [32m✓[39m C10 E-07 merged second-anchor gap reworded; no-gap anchor keeps single-day wording[32m 58[2mms[22m[39m
0024|      [32m✓[39m C11 determinism: gap scenario serializes byte-identically across two runs[32m 7[2mms[22m[39m
0025|      [32m✓[39m C12 E-06 all-undeclared zero pre-median carries the assumption disclosure[32m 1[2mms[22m[39m
0026| 
0027| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 7 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0028| 
0029| [41m[1m FAIL [22m[49m evidence/review/repro-r11-coordinator.test.ts[2m > [22mR11 coordinator probes: candidate defects (failure = defect reproduced)[2m > [22mD-cand-1 ACTION_RECORD does not claim the first trading day is unprovable when a surviving row sits on the ex-date
0030| [31m[1mAssertionError[22m: expected 'The corporate action record declares …' not to contain 'cannot be proven'[39m
0031| 
0032| Expected: [32m"cannot be proven"[39m
0033| Received: [31m"The corporate action record declares a stock_split ex-date 2026-03-10. The first surviving usable price row on or after the ex-date is 2026-03-10. Dropped price data with unknown attribution (prices:prices.csv:9) may fall between the ex-date and that row, so the first trading day in the supplied price data cannot be proven from the surviving rows."[39m
0034| 
0035| [36m [2m❯[22m evidence/review/repro-r11-coordinator.test.ts:[2m98:36[22m[39m
0036|     [90m 96|[39m     [90m// A surviving price row exists on the ex-date itself, so the first[39m
0037|     [90m 97|[39m     [90m// trading day on/after the ex-date IS provable (= ex-date).[39m
0038|     [90m 98|[39m     [34mexpect[39m(record[33m.[39mexplanation)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'cannot be proven'[39m)[33m;[39m
0039|     [90m   |[39m                                    [31m^[39m
0040|     [90m 99|[39m   })[33m;[39m
0041|     [90m100|[39m
0042| 
0043| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/7]⎯[22m[39m
0044| 
0045| [41m[1m FAIL [22m[49m evidence/review/repro-r11-coordinator.test.ts[2m > [22mR11 coordinator probes: candidate defects (failure = defect reproduced)[2m > [22mD-cand-2 zero pre-median: hypothesis text and missingEvidence do not contradict on computability
0046| [31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m
0047| 
0048| [32m- Expected[39m
0049| [31m+ Received[39m
0050| 
0051| [32m- false[39m
0052| [31m+ true[39m
0053| 
0054| [36m [2m❯[22m evidence/review/repro-r11-coordinator.test.ts:[2m120:47[22m[39m
0055|     [90m118|[39m     const presentsRatio = /window-median close ratio is/.test(finding.…
0056|     [90m119|[39m     const saysUncomputable = /prevents computing the price ratio/.test…
0057|     [90m120|[39m     [34mexpect[39m(presentsRatio [33m&&[39m saysUncomputable)[33m.[39m[34mtoBe[39m([35mfalse[39m)[33m;[39m
0058|     [90m   |[39m                                               [31m^[39m
0059|     [90m121|[39m   })[33m;[39m
0060|     [90m122|[39m
0061| 
0062| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/7]⎯[22m[39m
0063| 
0064| [41m[1m FAIL [22m[49m evidence/review/repro-r11-coordinator.test.ts[2m > [22mR11 coordinator probes: candidate defects (failure = defect reproduced)[2m > [22mD-cand-3 (Astra D-02) merged hypothesis does not date the combined ratio to the first leg
0065| [31m[1mAssertionError[22m: expected 'X close moved by a split-like ratio o…' not to contain 'ratio of 4 on 2026-03-11'[39m
0066| 
0067| Expected: [32m"ratio of 4 on 2026-03-11"[39m
0068| Received: [31m"X close moved by a split-like ratio of 4 on 2026-03-11 (candidate 4:1, window-median volume ratio 4) with no split action record."[39m
0069| 
0070| [36m [2m❯[22m evidence/review/repro-r11-coordinator.test.ts:[2m137:36[22m[39m
0071|     [90m135|[39m     // On 2026-03-11 the close moved 100 -> 50 (ratio 2); the ratio-4 …
0072|     [90m136|[39m     // completed on 2026-03-12. The hypothesis must not date ratio 4 t…
0073|     [90m137|[39m     expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-11…
0074|     [90m   |[39m                                    [31m^[39m
0075|     [90m138|[39m   })[33m;[39m
0076|     [90m139|[39m
0077| 
0078| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/7]⎯[22m[39m
0079| 
0080| [41m[1m FAIL [22m[49m evidence/review/repro-r11-coordinator.test.ts[2m > [22mR11 coordinator probes: candidate defects (failure = defect reproduced)[2m > [22mD-cand-4 (Astra D-03) pre-only expected median presentation discloses the basis assumption
0081| [31m[1mAssertionError[22m: expected 'Session labels are taken as given in …' to contain 'assumes a common currency basis'[39m
0082| 
0083| Expected: [32m"assumes a common currency basis"[39m
0084| Received: [31m"Session labels are taken as given in the input and are never inferred. Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split. Distribution multiplier matching uses a fixed 0.1% relative tolerance. Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified. No external data is fetched; the audit uses only the supplied files. Raw input data is not modified; the report only describes the supplied rows."[39m
0085| 
0086| [36m [2m❯[22m evidence/review/repro-r11-coordinator.test.ts:[2m151:42[22m[39m
0087|     [90m149|[39m     [35mconst[39m finding [33m=[39m [34msplitFinding[39m(report)[33m;[39m
0088|     [90m150|[39m     expect(finding.hypothesis).toContain('expected post-split median c…
0089|     [90m151|[39m     [34mexpect[39m(report[33m.[39mlimitations[33m.[39m[34mjoin[39m([32m' '[39m))[33m.[39m[34mtoContain[39m([33mASSUMPTION[39m)[33m;[39m
0090|     [90m   |[39m                                          [31m^[39m
0091|     [90m152|[39m   })[33m;[39m
0092|     [90m153|[39m
0093| 
0094| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/7]⎯[22m[39m
0095| 
0096| [41m[1m FAIL [22m[49m evidence/review/repro-r11-coordinator.test.ts[2m > [22mR11 coordinator probes: candidate defects (failure = defect reproduced)[2m > [22mD-cand-5 (Astra D-04) ordinary conflict reason does not name a zero-amount row
0097| [31m[1mAssertionError[22m: expected 'X distribution ex-date 2026-03-10: ob…' not to contain '(GBP)'[39m
0098| 
0099| Expected: [32m"(GBP)"[39m
0100| Received: [31m"X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary not computable (conflicting currencies: actions:actions.csv:2 (EUR), actions:actions.csv:3 (USD), actions:actions.csv:4 (GBP)), capital gain 0)."[39m
0101| 
0102| [36m [2m❯[22m evidence/review/repro-r11-coordinator.test.ts:[2m165:36[22m[39m
0103|     [90m163|[39m     [35mconst[39m finding [33m=[39m [34mdistFinding[39m(report)[33m;[39m
0104|     [90m164|[39m     [34mexpect[39m(finding[33m.[39mhypothesis)[33m.[39m[34mtoContain[39m([32m'conflicting currencies:'[39m)[33m;[39m
0105|     [90m165|[39m     [34mexpect[39m(finding[33m.[39mhypothesis)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'(GBP)'[39m)[33m;[39m
0106|     [90m   |[39m                                    [31m^[39m
0107|     [90m166|[39m   })[33m;[39m
0108|     [90m167|[39m
0109| 
0110| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/7]⎯[22m[39m
0111| 
0112| [41m[1m FAIL [22m[49m evidence/review/repro-r11-coordinator.test.ts[2m > [22mR11 coordinator probes: candidate defects (failure = defect reproduced)[2m > [22mD-cand-6 (Astra D-05) recorded hypothesis does not call a gap-spanning ratio single-day
0113| [31m[1mAssertionError[22m: expected 'X declares a 4:1 split ex-date 2026-0…' not to contain 'single-day ratio'[39m
0114| 
0115| Expected: [32m"single-day ratio"[39m
0116| Received: [31m"[7mX declares a 4:1 split ex-date 2026-03-10, first observed in the surviving price rows on trading day 2026-03-11; dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the ex-date and that row; the window-median close ratio is 4 ([27msingle-day ratio[7m 4).[27m"[39m
0117| 
0118| [36m [2m❯[22m evidence/review/repro-r11-coordinator.test.ts:[2m180:36[22m[39m
0119|     [90m178|[39m     [35mconst[39m finding [33m=[39m [34msplitFinding[39m(report)[33m;[39m
0120|     [90m179|[39m     expect(finding.hypothesis).toContain('first observed in the surviv…
0121|     [90m180|[39m     [34mexpect[39m(finding[33m.[39mhypothesis)[33m.[39mnot[33m.[39m[34mtoContain[39m([32m'single-day ratio'[39m)[33m;[39m
0122|     [90m   |[39m                                    [31m^[39m
0123|     [90m181|[39m   })[33m;[39m
0124|     [90m182|[39m
0125| 
0126| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/7]⎯[22m[39m
0127| 
0128| [41m[1m FAIL [22m[49m evidence/review/repro-r11-coordinator.test.ts[2m > [22mR11 coordinator probes: candidate defects (failure = defect reproduced)[2m > [22mD-cand-7 (Astra D-06) mixed merged gap explanation mentions possible rows too
0129| [31m[1mTypeError[22m: Cannot read properties of undefined (reading 'explanation')[39m
0130| [36m [2m❯[22m evidence/review/repro-r11-coordinator.test.ts:[2m199:18[22m[39m
0131|     [90m197|[39m       (e) [33m=>[39m e[33m.[39mformulaId [33m===[39m [32m'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO'[39m[33m,[39m
0132|     [90m198|[39m     )[33m![39m[33m;[39m
0133|     [90m199|[39m     expect(ratio.explanation).toContain('spanning dropped price data d…
0134|     [90m   |[39m                  [31m^[39m
0135|     [90m200|[39m     [34mexpect[39m(ratio[33m.[39mexplanation)[33m.[39m[34mtoContain[39m([32m'may fall'[39m)[33m;[39m
0136|     [90m201|[39m   })[33m;[39m
0137| 
0138| [31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/7]⎯[22m[39m
0139| 
0140| 
0141| [2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
0142| [2m      Tests [22m [1m[31m7 failed[39m[22m[2m | [22m[1m[32m12 passed[39m[22m[90m (19)[39m
0143| [2m   Start at [22m 09:18:15
0144| [2m   Duration [22m 1.94s[2m (transform 74%, tests 16%, import 7%, worker 4%)[22m
0145| 
````

## evidence/review/repro_r12_coordinator_run.txt (part 1/2)
SHA-256: df313dfd878667e4ed41778d74950ae775db88f04f1533e64883a32a47910db9
Bytes: 10508
Lines: 125
Part: 1/2, lines 1-42

````text
0001| 
0002| [1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90m/home/hatch/workspace/p048-establishment-r12[39m
0003| 
0004|  [31m❯[39m evidence/review/repro-r12-coordinator.test.ts [2m([22m[2m26 tests[22m[2m | [22m[31m5 failed[39m[2m)[22m[32m 173[2mms[22m[39m
0005|    [31m❯[39m R12 coordinator probes: D-01 zero-median self-consistency [2m(3)[22m
0006|      [32m✓[39m P1 recorded zero pre: ratio 0 presented with cannot-be-judged qualification, no contradiction[32m 21[2mms[22m[39m
0007|      [32m✓[39m P2 zero post check: ratio unavailable, symmetric cannot-be-judged wording[32m 1[2mms[22m[39m
0008| [31m     [31m×[31m P3 candidate: zero pre with no anchor does not present an unqualified expected post median of 0[39m[32m 12[2mms[22m[39m
0009|    [32m✓[39m R12 coordinator probes: D-02 per-leg dating [2m(4)[22m
0010|      [32m✓[39m P4 two-leg merge dates each leg to its own day; combined ratio is a window result[32m 20[2mms[22m[39m
0011|      [32m✓[39m P5 three-leg merge dates all three legs[32m 5[2mms[22m[39m
0012|      [32m✓[39m P6 legs product vs window-median ratio divergence stays coherent (median basis stated)[32m 10[2mms[22m[39m
0013|      [32m✓[39m P7 currency-conflict-dated merge presents no leg ratios (unproven branch)[32m 9[2mms[22m[39m
0014|    [32m✓[39m R12 coordinator probes: D-07 empty-interval guard [2m(3)[22m
0015|      [32m✓[39m P8 possible-only gap on ex-date: first trading day proven, dropped row still named[32m 5[2mms[22m[39m
0016|      [32m✓[39m P9 definite row dated exactly on ex-date with surviving ex-date row: first day still proven[32m 3[2mms[22m[39m
0017|      [32m✓[39m P10 non-degenerate gap keeps the cannot-be-proven wording (control)[32m 4[2mms[22m[39m
0018|    [32m✓[39m R12 coordinator probes: D-03 expected-median disclosure boundary [2m(4)[22m
0019|      [32m✓[39m P11 pre-only UNADJUSTED discloses the common-basis assumption[32m 4[2mms[22m[39m
0020|      [32m✓[39m P12 pre-only SPLIT_ADJUSTED discloses the common-basis assumption[32m 3[2mms[22m[39m
0021|      [32m✓[39m P13 post-only presents no derived value and needs no disclosure (control)[32m 1[2mms[22m[39m
0022|      [32m✓[39m P14 declared-currency pre-only needs no disclosure (control)[32m 4[2mms[22m[39m
0023|    [32m✓[39m R12 coordinator probes: D-04 zero-row conflict naming [2m(2)[22m
0024|      [32m✓[39m P15 ordinary conflict reason names only participating rows[32m 4[2mms[22m[39m
0025|      [32m✓[39m P16 joint interval: zero row excluded from every conflict channel[32m 1[2mms[22m[39m
0026|    [31m❯[39m R12 coordinator probes: D-05/D-06 gap wording [2m(10)[22m
0027|      [32m✓[39m P17 recorded gap uses surviving-row label, no single-day claim[32m 24[2mms[22m[39m
0028|      [32m✓[39m P18 zero ratio plus gap: surviving-row label and cannot-be-judged qualification combine[32m 1[2mms[22m[39m
0029|      [32m✓[39m P19 mixed gap single anchor: dual clauses and gap rows referenced[32m 4[2mms[22m[39m
0030|      [32m✓[39m P20 single anchor without gap emits no SINGLE_DAY_RATIO evidence (control)[32m 4[2mms[22m[39m
0031|      [32m✓[39m P21 mixed gap multi-anchor: first anchor dual clauses with merge note[32m 4[2mms[22m[39m
0032| [31m     [31m×[31m P23 candidate (Astra C-01): single-anchor dated move uses the anchor ratio, not the window median[39m[32m 5[2mms[22m[39m
0033| [31m     [31m×[31m P24 candidate (C-01 scope): single-anchor dated move without a gap also uses the anchor ratio[39m[32m 5[2mms[22m[39m
0034| [31m     [31m×[31m P25 candidate (Astra C-02): an unscored leg is not characterized as split-like[39m[32m 4[2mms[22m[39m
0035| [31m     [31m×[31m P26 candidate (Astra C-03): recorded ratio spanning a pre-ex-date dropped row is not single-day[39m[32m 3[2mms[22m[39m
0036|      [32m✓[39m P22 determinism: mixed-gap multi-anchor report serializes byte-identically twice[32m 7[2mms[22m[39m
0037| 
0038| [31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 5 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
0039| 
0040| [41m[1m FAIL [22m[49m evidence/review/repro-r12-coordinator.test.ts[2m > [22mR12 coordinator probes: D-01 zero-median self-consistency[2m > [22mP3 candidate: zero pre with no anchor does not present an unqualified expected post median of 0
0041| [31m[1mAssertionError[22m: expected 'X declares a 2:1 split ex-date 2026-0…' not to contain 'expected post-split median close 0'[39m
0042| 
````

