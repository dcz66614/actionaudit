## tests/unit/fix10-regressions.test.ts (part 2/2)
SHA-256: b77924973147727bcb7d7a09f4af776b8ff1bdd1b82487a18a9f382536308267
Bytes: 20018
Lines: 392
Part: 2/2, lines 360-392

````text
0360|       + `spanning dropped price data dated 2026-03-10 (prices:prices.csv:5); ${mergeNote}`,
0361|       `Single-day close ratio into 2026-03-12; ${mergeNote}`,
0362|     ]);
0363|     expect(split.hypothesis).toContain(
0364|       'Dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the previous surviving row '
0365|       + 'and 2026-03-11, so the first day of the move cannot be proven.',
0366|     );
0367|   });
0368| 
0369|   it('qualifies the ratio and hypothesis when a dropped price row has no reliable date', async () => {
0370|     const prices = [...mergedPrices];
0371|     prices.splice(3, 0, 'X,bad-date,50,50,50,50,50,200,EUR');
0372|     const split = finding(await workerReport(prices, []), 'SPLIT', SIBLING_DATE);
0373|     expect(ratios(split)[0]).toBe(
0374|       'Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09; '
0375|       + 'dropped price data with unknown attribution (prices:prices.csv:5) may fall in this gap. '
0376|       + 'Adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).',
0377|     );
0378|     expect(split.hypothesis).toContain(
0379|       'Dropped price data with unknown attribution (prices:prices.csv:5) may fall between the previous surviving row '
0380|       + 'and 2026-03-11, so the first day of the move cannot be proven.',
0381|     );
0382|   });
0383| 
0384|   it('keeps both original ratio explanations and omits a gap note when there are no drops', async () => {
0385|     const split = finding(await workerReport(mergedPrices, []), 'SPLIT', SIBLING_DATE);
0386|     expect(ratios(split)).toEqual([
0387|       `Single-day close ratio into 2026-03-11; ${mergeNote}`,
0388|       `Single-day close ratio into 2026-03-12; ${mergeNote}`,
0389|     ]);
0390|     expect(split.hypothesis).not.toMatch(/dropped price data|first day of the move cannot be proven/i);
0391|   });
0392| });
````

## tests/unit/fix11-regressions.test.ts
SHA-256: d330fe19cfa5926de5b467005e3aa677121c18977096316ef06a5468de82e766
Bytes: 10411
Lines: 222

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
0010| const CONFIG: AuditConfig = {
0011|   ...DEFAULT_AUDIT_CONFIG,
0012|   priceBasis: 'UNADJUSTED',
0013|   volumeBasis: 'UNADJUSTED',
0014|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0015|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0016| };
0017| const EVENT_DATE = '2026-03-10';
0018| const ASSUMPTION = 'assumes a common currency basis';
0019| 
0020| async function workerReport(prices: string[], actions: string[]) {
0021|   const encoder = new TextEncoder();
0022|   const responses: WorkerResponse[] = [];
0023|   await handleAuditRequest({
0024|     type: 'AUDIT', requestId: 'fix11', config: CONFIG,
0025|     files: [
0026|       {
0027|         role: 'prices', fileName: 'prices.csv',
0028|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0029|       },
0030|       {
0031|         role: 'actions', fileName: 'actions.csv',
0032|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0033|       },
0034|     ],
0035|   }, (response) => responses.push(response));
0036|   const result = responses.find((response) => response.type === 'RESULT');
0037|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0038|   return result.report;
0039| }
0040| 
0041| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0042|   const value = new Decimal(close);
0043|   return {
0044|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0045|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0046|   };
0047| }
0048| 
0049| function splitRecord(num: bigint, currency: string | undefined): CorporateAction {
0050|   return {
0051|     symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency,
0052|     splitNum: num, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0053|   };
0054| }
0055| 
0056| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0057|   return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
0058| }
0059| 
0060| function splitFinding(report: AuditReport, date = EVENT_DATE) {
0061|   const matches = report.findings.filter((entry) => entry.category === 'SPLIT' && entry.eventDate === date);
0062|   expect(matches).toHaveLength(1);
0063|   return matches[0]!;
0064| }
0065| 
0066| describe('fix11-1 D-01 zero-median self-consistency', () => {
0067|   it('check-only zero pre-median (no jump anchor) never presents a ratio of 0', () => {
0068|     const report = coreReport([
0069|       price('2026-03-07', 0, 2, 'EUR'), price('2026-03-08', 0, 3, 'EUR'),
0070|       price('2026-03-09', 50, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
0071|       price('2026-03-11', 50, 6, 'EUR'), price('2026-03-12', 50, 7, 'EUR'),
0072|     ], [splitRecord(2n, 'EUR')]);
0073|     const finding = splitFinding(report);
0074|     expect(finding.status).toBe('INDETERMINATE');
0075|     expect(finding.hypothesis).not.toContain('ratio is 0');
0076|     expect(finding.missingEvidence.join(' ')).toContain(
0077|       'A zero pre-split median close is not a usable price observation, so the price ratio cannot be judged.',
0078|     );
0079|     expect(finding.missingEvidence.join(' ')).not.toContain('prevents computing the price ratio');
0080|   });
0081| 
0082|   it('zero post-median uses the same cannot-be-judged wording', () => {
0083|     const report = coreReport([
0084|       price('2026-03-07', 100, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
0085|       price('2026-03-09', 100, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
0086|       price('2026-03-11', 0, 6, 'EUR'), price('2026-03-12', 0, 7, 'EUR'),
0087|     ], [splitRecord(2n, 'EUR')]);
0088|     const finding = splitFinding(report);
0089|     expect(finding.missingEvidence.join(' ')).toContain(
0090|       'A zero post-split median close is not a usable price observation, so the price ratio cannot be judged.',
0091|     );
0092|   });
0093| });
0094| 
0095| describe('fix11-1 D-02 merged per-leg dating', () => {
0096|   it('dates each of three legs separately and leaves the combined ratio undated', async () => {
0097|     const report = await workerReport([
0098|       'X,2026-03-06,200,200,200,200,200,100,EUR',
0099|       'X,2026-03-07,200,200,200,200,200,100,EUR',
0100|       'X,2026-03-08,200,200,200,200,200,100,EUR',
0101|       'X,2026-03-09,200,200,200,200,200,100,EUR',
0102|       'X,2026-03-11,100,100,100,100,100,200,EUR',
0103|       'X,2026-03-12,50,50,50,50,50,400,EUR',
0104|       'X,2026-03-13,20,20,20,20,20,1000,EUR',
0105|       'X,2026-03-14,20,20,20,20,20,1000,EUR',
0106|       'X,2026-03-15,20,20,20,20,20,1000,EUR',
0107|     ], []);
0108|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0109|     expect(finding.hypothesis).toContain('a split-like ratio of 2 on 2026-03-11');
0110|     expect(finding.hypothesis).toContain('a further split-like ratio of 2 on 2026-03-12');
0111|     // R13 B-01 reclassifies 2.5 as neutral because it is 16.7% from candidate 3, outside the 8% tolerance.
0112|     expect(finding.hypothesis).toContain('a further close ratio of 2.5 on 2026-03-13');
0113|     expect(finding.hypothesis).not.toContain('split-like ratio of 2.5');
0114|     expect(finding.hypothesis).toContain('a combined window ratio of 10');
0115|     expect(finding.hypothesis).not.toContain('ratio of 10 on');
0116|   });
0117| 
0118|   it('keeps the single-anchor move sentence byte-identical', async () => {
0119|     const report = await workerReport([
0120|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0121|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0122|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0123|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0124|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0125|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0126|     ], []);
0127|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0128|     expect(finding.hypothesis).toContain('X close moved by a split-like ratio of 4 on 2026-03-10');
0129|     expect(finding.hypothesis).not.toContain('combined window ratio');
0130|   });
0131| });
0132| 
0133| describe('fix11-1 D-07 empty-gap guard', () => {
0134|   it('a definite dropped row on the ex-date itself does not unprove the first trading day', async () => {
0135|     const report = await workerReport([
0136|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0137|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0138|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0139|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0140|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0141|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0142|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0143|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0144|     ], ['X,2026-03-10,stock_split,,4,1,EUR']);
0145|     const finding = splitFinding(report);
0146|     const record = finding.supportingEvidence.find((entry) => entry.formulaId === 'SPLIT.ACTION_RECORD')!;
0147|     expect(record.explanation).toContain('The first trading day on or after the ex-date in the price data is 2026-03-10.');
0148|     expect(record.explanation).not.toContain('cannot be proven');
0149|     // The dropped row is still named by the dropped-rows evidence.
0150|     expect(finding.missingEvidence.join(' ')).toContain('INVALID_NUMBER');
0151|   });
0152| });
0153| 
0154| describe('fix11-2 D-03 expected-median disclosure scope', () => {
0155|   it('SPLIT_ADJUSTED pre-only expected presentation also discloses', () => {
0156|     const report = coreReport([
0157|       price('2026-03-07', 80, 2, undefined), price('2026-03-08', 100, 3, undefined),
0158|       price('2026-03-09', 120, 4, undefined),
0159|     ], [splitRecord(4n, undefined)], { ...CONFIG, priceBasis: 'SPLIT_ADJUSTED' });
0160|     const finding = splitFinding(report);
0161|     expect(finding.hypothesis).toContain('expected post-split median close 100');
0162|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0163|   });
0164| 
0165|   it('post-only window presents no derived median and needs no disclosure', () => {
0166|     const report = coreReport([
0167|       price('2026-03-10', 25, 2, undefined), price('2026-03-11', 25, 3, undefined),
0168|       price('2026-03-12', 25, 4, undefined),
0169|     ], [splitRecord(4n, undefined)]);
0170|     const finding = splitFinding(report);
0171|     expect(finding.hypothesis).not.toContain('expected post-split median close');
0172|     expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0173|   });
0174| 
0175|   it('declared-currency pre-only window needs no common-basis disclosure', () => {
0176|     const report = coreReport([
0177|       price('2026-03-07', 80, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
0178|       price('2026-03-09', 120, 4, 'EUR'),
0179|     ], [splitRecord(4n, 'EUR')]);
0180|     const finding = splitFinding(report);
0181|     expect(finding.hypothesis).toContain('expected post-split median close 25');
0182|     expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0183|   });
0184| });
0185| 
0186| describe('fix11-2 D-06 single-anchor gap evidence', () => {
0187|   it('single anchor with a definite-only gap gets a spanning ratio explanation', async () => {
0188|     const report = await workerReport([
0189|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0190|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0191|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0192|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0193|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0194|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0195|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0196|     ], []);
0197|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0198|     const ratio = finding.supportingEvidence.find(
0199|       (entry) => entry.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0200|     )!;
0201|     expect(ratio.explanation).toBe(
0202|       'Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09, '
0203|       + 'spanning dropped price data dated 2026-03-10 (prices:prices.csv:5).',
0204|     );
0205|     expect(ratio.rowRefs.map((ref) => ref.row)).toContain(5);
0206|   });
0207| 
0208|   it('single anchor without a gap emits no single-day ratio evidence', async () => {
0209|     const report = await workerReport([
0210|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0211|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0212|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0213|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0214|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0215|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0216|     ], []);
0217|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0218|     expect(finding.supportingEvidence.some(
0219|       (entry) => entry.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0220|     )).toBe(false);
0221|   });
0222| });
````

## tests/unit/fix12-regressions.test.ts
SHA-256: 61d3c64bd6f4e593051fc890983cfcd71d92b1fa105c5076b08c5c33de4b4f94
Bytes: 10516
Lines: 213

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { checkSplitEvent } from '../../src/core/split-audit';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0007| } from '../../src/core/types';
0008| import { handleAuditRequest } from '../../src/worker/audit.worker';
0009| import type { WorkerResponse } from '../../src/worker/protocol';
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
0020| const SPLIT_ACTION = 'X,2026-03-10,stock_split,,4,1,EUR';
0021| 
0022| async function workerReport(prices: string[], actions: string[]) {
0023|   const encoder = new TextEncoder();
0024|   const responses: WorkerResponse[] = [];
0025|   await handleAuditRequest({
0026|     type: 'AUDIT', requestId: 'fix12', config: CONFIG,
0027|     files: [
0028|       {
0029|         role: 'prices', fileName: 'prices.csv',
0030|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0031|       },
0032|       {
0033|         role: 'actions', fileName: 'actions.csv',
0034|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0035|       },
0036|     ],
0037|   }, (response) => responses.push(response));
0038|   const result = responses.find((response) => response.type === 'RESULT');
0039|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0040|   return result.report;
0041| }
0042| 
0043| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0044|   const value = new Decimal(close);
0045|   return {
0046|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0047|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0048|   };
0049| }
0050| 
0051| function splitRecord(num: bigint, currency: string | undefined): CorporateAction {
0052|   return {
0053|     symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency,
0054|     splitNum: num, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0055|   };
0056| }
0057| 
0058| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0059|   return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
0060| }
0061| 
0062| function splitFinding(report: AuditReport, date = EVENT_DATE) {
0063|   const matches = report.findings.filter((entry) => entry.category === 'SPLIT' && entry.eventDate === date);
0064|   expect(matches).toHaveLength(1);
0065|   return matches[0]!;
0066| }
0067| 
0068| describe('fix12-1 C-01 window statistic vs anchor observation', () => {
0069|   it('equal anchor and window ratios: dated move is the anchor ratio, window ratio carries its window scope', async () => {
0070|     const report = await workerReport([
0071|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0072|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0073|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0074|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0075|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0076|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0077|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0078|     ], []);
0079|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0080|     expect(finding.hypothesis).toContain('X close moved by a split-like ratio of 4 on 2026-03-10');
0081|     expect(finding.hypothesis).toContain('a window-median ratio of 4');
0082|     expect(finding.hypothesis).toContain('(window 2026-03-07 to 2026-03-13;');
0083|     expect(finding.hypothesis).not.toContain('combined window ratio');
0084|   });
0085| 
0086|   it('divergent anchor ratio without a gap dates 4.24 and scopes the window ratio separately', async () => {
0087|     const report = await workerReport([
0088|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0089|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0090|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0091|       'X,2026-03-09,106,106,106,106,106,100,EUR',
0092|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0093|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0094|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0095|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0096|     ], []);
0097|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0098|     expect(finding.hypothesis).toContain('split-like ratio of 4.24 on 2026-03-10');
0099|     expect(finding.hypothesis).toContain('a window-median ratio of 4');
0100|     expect(finding.hypothesis).toContain('(window 2026-03-06 to 2026-03-13;');
0101|     expect(finding.hypothesis).not.toContain('ratio of 4 on');
0102|   });
0103| });
0104| 
0105| describe('fix12-1 C-02 per-leg split-like scoring', () => {
0106|   it('uses close ratios for both legs outside the R13 B-01 tolerance', async () => {
0107|     // Legs 120 -> 100 (1.2) and 100 -> 30 (3.333...) yield a window ratio of 4.
0108|     const report = await workerReport([
0109|       'X,2026-03-06,120,120,120,120,120,100,EUR',
0110|       'X,2026-03-07,120,120,120,120,120,100,EUR',
0111|       'X,2026-03-08,120,120,120,120,120,100,EUR',
0112|       'X,2026-03-09,120,120,120,120,120,100,EUR',
0113|       'X,2026-03-10,100,100,100,100,100,100,EUR',
0114|       'X,2026-03-11,30,30,30,30,30,400,EUR',
0115|       'X,2026-03-12,30,30,30,30,30,400,EUR',
0116|       'X,2026-03-13,30,30,30,30,30,400,EUR',
0117|       'X,2026-03-14,30,30,30,30,30,400,EUR',
0118|     ], []);
0119|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0120|     expect(finding.hypothesis).toContain('by a close ratio of 1.2 on 2026-03-10');
0121|     // R13 B-01 reclassifies 3.333 as neutral because it is 11.1% from candidate 3, outside the 8% tolerance.
0122|     expect(finding.hypothesis).toContain('by a further close ratio of 3.333');
0123|     expect(finding.hypothesis).not.toContain('split-like ratio of 3.333');
0124|     expect(finding.hypothesis).toContain('combined window ratio of 4');
0125|     expect(finding.hypothesis).not.toContain('split-like ratio of 1.2');
0126|   });
0127| 
0128|   it('uses a close ratio for the 4.4 leg outside the R13 B-01 tolerance', async () => {
0129|     const report = await workerReport([
0130|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0131|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0132|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0133|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0134|       'X,2026-03-10,110,110,110,110,110,100,EUR',
0135|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0136|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0137|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0138|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0139|     ], []);
0140|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0141|     expect(finding.hypothesis).toContain('by a close ratio of 0.909');
0142|     // R13 B-01 reclassifies 4.4 as neutral because it is 10% from candidate 4, outside the 8% tolerance.
0143|     expect(finding.hypothesis).toContain('by a further close ratio of 4.4 on 2026-03-11');
0144|     expect(finding.hypothesis).not.toContain('split-like ratio of 4.4');
0145|     expect(finding.hypothesis).not.toContain('split-like ratio of 0.909');
0146|   });
0147| });
0148| 
0149| describe('fix12-2 C-03 single-day label by measurement interval', () => {
0150|   it('an unknown-attribution dropped row keeps the label surviving-row while the first day stays proven', async () => {
0151|     const report = await workerReport([
0152|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0153|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0154|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0155|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0156|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0157|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0158|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0159|       'X,not-a-date,50,50,50,50,50,200,EUR',
0160|     ], [SPLIT_ACTION]);
0161|     const finding = splitFinding(report);
0162|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0163|     expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
0164|     // The measurement interval 2026-03-09 -> 2026-03-10 may contain the
0165|     // unknown-attribution row, so the ratio is not a single-day ratio.
0166|     expect(finding.hypothesis).toContain('surviving-row ratio 4');
0167|     expect(finding.hypothesis).not.toContain('single-day ratio');
0168|   });
0169| 
0170|   it('a dropped row dated on the previous surviving day does not span the measurement interval', async () => {
0171|     const report = await workerReport([
0172|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0173|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0174|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0175|       'X,2026-03-09,100,100,100,bad,100,100,EUR',
0176|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0177|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0178|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0179|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0180|     ], [SPLIT_ACTION]);
0181|     const finding = splitFinding(report);
0182|     expect(finding.hypothesis).toContain('single-day ratio 4');
0183|   });
0184| });
0185| 
0186| describe('fix12-2 C-04 zero pre-median expected value', () => {
0187|   it('SPLIT_ADJUSTED zero pre median: expected withheld with explicit cannot-be-judged clause', () => {
0188|     const prices = [
0189|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0190|       price('2026-03-09', 0, 4, undefined), price('2026-03-10', 50, 5, undefined),
0191|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0192|     ];
0193|     const config = { ...CONFIG, priceBasis: 'SPLIT_ADJUSTED' as const };
0194|     const check = checkSplitEvent(prices, splitRecord(2n, undefined), config);
0195|     expect(check.expectedPostClose).toBeUndefined();
0196|     const finding = splitFinding(coreReport(prices, [splitRecord(2n, undefined)], config));
0197|     expect(finding.hypothesis).toContain('no expected post-split median close can be judged');
0198|     expect(finding.hypothesis).toContain('not a usable price observation');
0199|     expect(finding.hypothesis).not.toContain('expected post-split median close 0');
0200|   });
0201| 
0202|   it('pre-only zero pre median presents no derived value and needs no common-basis disclosure', () => {
0203|     const prices = [
0204|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0205|       price('2026-03-09', 0, 4, undefined),
0206|     ];
0207|     const report = coreReport(prices, [splitRecord(2n, undefined)]);
0208|     const finding = splitFinding(report);
0209|     expect(finding.hypothesis).toContain('no expected post-split median close can be judged');
0210|     expect(finding.hypothesis).not.toContain('expected post-split median close 0');
0211|     expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0212|   });
0213| });
````

## tests/unit/fix13-regressions.test.ts
SHA-256: 5a2ad59a135553b3754d518df91fed90a3416a86facb0dec96f645d945b7da4d
Bytes: 7777
Lines: 169

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { runAudit } from '../../src/core/audit';
0004| import { checkSplitEvent } from '../../src/core/split-audit';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0007| } from '../../src/core/types';
0008| import { handleAuditRequest } from '../../src/worker/audit.worker';
0009| import type { WorkerResponse } from '../../src/worker/protocol';
0010| 
0011| const CONFIG: AuditConfig = {
0012|   ...DEFAULT_AUDIT_CONFIG,
0013|   priceBasis: 'UNADJUSTED',
0014|   volumeBasis: 'UNADJUSTED',
0015|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0016|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0017| };
0018| const EVENT_DATE = '2026-03-10';
0019| 
0020| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
0021|   const encoder = new TextEncoder();
0022|   const responses: WorkerResponse[] = [];
0023|   await handleAuditRequest({
0024|     type: 'AUDIT', requestId: 'fix13', config,
0025|     files: [
0026|       {
0027|         role: 'prices', fileName: 'prices.csv',
0028|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0029|       },
0030|       {
0031|         role: 'actions', fileName: 'actions.csv',
0032|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0033|       },
0034|     ],
0035|   }, (response) => responses.push(response));
0036|   const result = responses.find((response) => response.type === 'RESULT');
0037|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0038|   return result.report;
0039| }
0040| 
0041| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0042|   const value = new Decimal(close);
0043|   return {
0044|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0045|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0046|   };
0047| }
0048| 
0049| function splitRecord(num: bigint, currency: string | undefined): CorporateAction {
0050|   return {
0051|     symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency,
0052|     splitNum: num, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0053|   };
0054| }
0055| 
0056| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0057|   return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
0058| }
0059| 
0060| function splitFinding(report: AuditReport, date = EVENT_DATE) {
0061|   const matches = report.findings.filter((entry) => entry.category === 'SPLIT' && entry.eventDate === date);
0062|   expect(matches).toHaveLength(1);
0063|   return matches[0]!;
0064| }
0065| 
0066| describe('fix13 B-01 per-leg tolerance criterion', () => {
0067|   it('the leg criterion follows the configured tolerance, not a hard-coded 8%', async () => {
0068|     // P5 shape: legs 2, 2, 2.5; combined window ratio 10. At the default
0069|     // 8% tolerance the 2.5 leg (16.7% from candidate 3) is neutral; at a
0070|     // configured 20% tolerance the same leg is split-like.
0071|     const rows = [
0072|       'X,2026-03-06,1000,1000,1000,1000,1000,100,EUR',
0073|       'X,2026-03-07,1000,1000,1000,1000,1000,100,EUR',
0074|       'X,2026-03-08,1000,1000,1000,1000,1000,100,EUR',
0075|       'X,2026-03-09,1000,1000,1000,1000,1000,100,EUR',
0076|       'X,2026-03-10,1000,1000,1000,1000,1000,100,EUR',
0077|       'X,2026-03-11,500,500,500,500,500,200,EUR',
0078|       'X,2026-03-12,250,250,250,250,250,400,EUR',
0079|       'X,2026-03-13,100,100,100,100,100,1000,EUR',
0080|       'X,2026-03-14,100,100,100,100,100,1000,EUR',
0081|       'X,2026-03-15,100,100,100,100,100,1000,EUR',
0082|       'X,2026-03-16,100,100,100,100,100,1000,EUR',
0083|     ];
0084|     const wide = await workerReport(rows, [], { ...CONFIG, priceTolerancePct: 20 });
0085|     const finding = wide.findings.find((entry) => entry.category === 'SPLIT')!;
0086|     expect(finding.hypothesis).toContain('further split-like ratio of 2.5 on 2026-03-13');
0087|   });
0088| });
0089| 
0090| describe('fix13 B-02 window range on recorded and check paths', () => {
0091|   it('check path with no post rows presents no window range and no ratio', () => {
0092|     const prices = [
0093|       price('2026-03-06', 100, 2, 'EUR'),
0094|       price('2026-03-07', 100, 3, 'EUR'),
0095|       price('2026-03-08', 100, 4, 'EUR'),
0096|       price('2026-03-09', 100, 5, 'EUR'),
0097|     ];
0098|     const check = checkSplitEvent(prices, splitRecord(4n, 'EUR'), CONFIG);
0099|     expect(check.windowStartDate).toBeUndefined();
0100|     expect(check.windowEndDate).toBeUndefined();
0101|     const finding = splitFinding(coreReport(prices, [splitRecord(4n, 'EUR')]));
0102|     expect(finding.hypothesis).toContain('window-median close ratio is unavailable');
0103|     expect(finding.hypothesis).not.toContain('(window ');
0104|   });
0105| 
0106|   it('recorded zero-median text keeps the ratio label and adds the window range', () => {
0107|     const prices = [
0108|       price('2026-03-06', 0, 2, 'EUR'),
0109|       price('2026-03-07', 0, 3, 'EUR'),
0110|       price('2026-03-08', 0, 4, 'EUR'),
0111|       price('2026-03-09', 100, 5, 'EUR'),
0112|       price('2026-03-10', 25, 6, 'EUR'),
0113|       price('2026-03-11', 25, 7, 'EUR'),
0114|       price('2026-03-12', 25, 8, 'EUR'),
0115|       price('2026-03-13', 25, 9, 'EUR'),
0116|     ];
0117|     const finding = splitFinding(coreReport(prices, [splitRecord(4n, 'EUR')]));
0118|     expect(finding.hypothesis).toContain('window-median close ratio is 0 (single-day ratio 4)');
0119|     expect(finding.hypothesis).toContain('(window 2026-03-06 to 2026-03-13)');
0120|     expect(finding.hypothesis).toContain('cannot be judged as a split factor');
0121|   });
0122| });
0123| 
0124| describe('fix13 B-03 merge sentence grouped by per-leg qualification', () => {
0125|   it('a cluster whose legs are all split-like keeps the split-like jumps sentence', async () => {
0126|     const report = await workerReport([
0127|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0128|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0129|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0130|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0131|       'X,2026-03-10,50,50,50,50,50,200,EUR',
0132|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0133|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0134|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0135|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0136|     ], []);
0137|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0138|     const legEvidence = finding.supportingEvidence.filter((e) => e.formulaId.endsWith('SINGLE_DAY_RATIO'));
0139|     expect(legEvidence.length).toBeGreaterThan(0);
0140|     for (const evidence of legEvidence) {
0141|       expect(evidence.explanation).toContain('adjacent split-like jumps');
0142|     }
0143|   });
0144| 
0145|   it('a mixed cluster uses the neutral sentence on every leg evidence, including the split-like leg', async () => {
0146|     // Legs 300 -> 150 (2, split-like) and 150 -> 100 (1.5, neutral);
0147|     // window ratio 3.
0148|     const report = await workerReport([
0149|       'X,2026-03-06,300,300,300,300,300,100,EUR',
0150|       'X,2026-03-07,300,300,300,300,300,100,EUR',
0151|       'X,2026-03-08,300,300,300,300,300,100,EUR',
0152|       'X,2026-03-09,300,300,300,300,300,100,EUR',
0153|       'X,2026-03-10,150,150,150,150,150,200,EUR',
0154|       'X,2026-03-11,100,100,100,100,100,300,EUR',
0155|       'X,2026-03-12,100,100,100,100,100,300,EUR',
0156|       'X,2026-03-13,100,100,100,100,100,300,EUR',
0157|       'X,2026-03-14,100,100,100,100,100,300,EUR',
0158|     ], []);
0159|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0160|     expect(finding.hypothesis).toContain('split-like ratio of 2 on 2026-03-10');
0161|     expect(finding.hypothesis).toContain('further close ratio of 1.5 on 2026-03-11');
0162|     const legEvidence = finding.supportingEvidence.filter((e) => e.formulaId.endsWith('SINGLE_DAY_RATIO'));
0163|     expect(legEvidence.length).toBeGreaterThan(0);
0164|     for (const evidence of legEvidence) {
0165|       expect(evidence.explanation).not.toContain('split-like jumps');
0166|       expect(evidence.explanation).toContain('close-ratio jumps');
0167|     }
0168|   });
0169| });
````

## tests/unit/fix3-regressions.test.ts
SHA-256: de07c6a196d00c5d4aea97a78d68dd00ba0a4300466a83a73d85363761567aff
Bytes: 11253
Lines: 260

````text
0001| // T013 fix-3 additional regressions: ruling branches the round-3
0002| // repro set does not cover (date as the second malformed field,
0003| // swallowed same-symbol records, signed split parts, blank-line
0004| // counting, prices-file unavailability, symbol-bounded propagation
0005| // with an unreliable date, parse-channel dropped daily bars, and the
0006| // per-field reliability flags themselves).
0007| import { describe, expect, it } from 'vitest';
0008| import {
0009|   DEFAULT_AUDIT_CONFIG, validateAuditReportShape,
0010|   type AuditConfig, type AuditReport,
0011| } from '../../src/core/types';
0012| import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
0013| import { handleAuditRequest } from '../../src/worker/audit.worker';
0014| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0015| 
0016| const DECLARED: AuditConfig = {
0017|   ...DEFAULT_AUDIT_CONFIG,
0018|   priceBasis: 'UNADJUSTED',
0019|   volumeBasis: 'UNADJUSTED',
0020|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0021|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0022| };
0023| 
0024| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0025| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0026| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0027| 
0028| function bytes(text: string): ArrayBuffer {
0029|   const encoded = new TextEncoder().encode(text);
0030|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0031| }
0032| 
0033| async function runWorker(
0034|   requestId: string,
0035|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0036| ): Promise<AuditReport> {
0037|   const responses: WorkerResponse[] = [];
0038|   const request: WorkerRequest = {
0039|     type: 'AUDIT',
0040|     requestId,
0041|     config: DECLARED,
0042|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0043|   };
0044|   await handleAuditRequest(request, (r) => responses.push(r));
0045|   const result = responses.find((r) => r.type === 'RESULT');
0046|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0047|   return result.report;
0048| }
0049| 
0050| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0051|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0052| 
0053| describe('fix3-1 per-field reliability flags', () => {
0054|   it('a ragged record marks every attribution field unreliable', () => {
0055|     const result = parsePricesCsv(
0056|       [PRICE_HEADER, 'Y,X,2026-03-12,50,50,50,50,50,2'].join('\n'), 'prices:prices.csv',
0057|     );
0058|     expect(result.droppedRows).toHaveLength(1);
0059|     const dropped = result.droppedRows[0]!;
0060|     expect(dropped.code).toBe('RAGGED_ROW');
0061|     expect(dropped.reliableSymbol).toBe(false);
0062|     expect(dropped.reliableDate).toBe(false);
0063|     expect(dropped.symbol).toBeUndefined();
0064|     expect(dropped.date).toBeUndefined();
0065|   });
0066| 
0067|   it('two malformed fields are both unreliable while a clean field stays reliable', () => {
0068|     const result = parseActionsCsv(
0069|       [ACTION_HEADER, '"X"z,2026-03-10,"cash_"dividend,2,,'].join('\n'), 'actions:actions.csv',
0070|     );
0071|     expect(result.droppedRows).toHaveLength(1);
0072|     const dropped = result.droppedRows[0]!;
0073|     expect(dropped.reliableSymbol).toBe(false);
0074|     expect(dropped.reliableActionType).toBe(false);
0075|     expect(dropped.reliableDate).toBe(true);
0076|     expect(dropped.exDate).toBe('2026-03-10');
0077|     expect(dropped.actionType).toBeUndefined();
0078|   });
0079| 
0080|   it('an unterminated quote yields one dropped record per swallowed line', () => {
0081|     const result = parseIntradayCsv(
0082|       [INTRA_HEADER,
0083|         'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0084|         'Y,2026-03-10,"bad',
0085|         'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2',
0086|         'X,2026-03-10,2026-03-10T12:00:00Z,regular,70,70,70,70,2'].join('\n'),
0087|       'intraday:intraday.csv',
0088|     );
0089|     expect(result.rows).toHaveLength(1);
0090|     expect(result.droppedRows.map((entry) => entry.row)).toEqual([3, 4, 5]);
0091|     expect(result.droppedRows.every((entry) => entry.code === 'PARSE_UNTERMINATED_QUOTE')).toBe(true);
0092|     const swallowed = result.droppedRows[1]!;
0093|     expect(swallowed.reliableSymbol).toBe(false);
0094|     expect(swallowed.reliableDate).toBe(false);
0095|     // Fix-4 K-01 rewrite (was: pre-quote fields keep reliability): the
0096|     // first record has 3 fields against a 9-column header, so its
0097|     // alignment is unprovable — an extra leading cell could have
0098|     // shifted symbol/date into plausible-but-wrong columns. Every
0099|     // attribution field of the first record is therefore unreliable
0100|     // too; only an unterminated quote occupying the last column
0101|     // (field count == header) keeps prefix reliability (see
0102|     // fix4-regressions).
0103|     expect(result.droppedRows[0]?.reliableSymbol).toBe(false);
0104|     expect(result.droppedRows[0]?.reliableDate).toBe(false);
0105|     expect(result.droppedRows[0]?.symbol).toBeUndefined();
0106|     expect(result.droppedRows[0]?.sessionDate).toBeUndefined();
0107|   });
0108| });
0109| 
0110| describe('fix3-1 date as the second malformed field', () => {
0111|   it('a malformed session_date downgrades only its own symbol', async () => {
0112|     const prices = [PRICE_HEADER,
0113|       'X,2026-03-10,100,110,90,105,105,10',
0114|       'Y,2026-03-10,100,110,90,105,105,10'].join('\n');
0115|     const bars = (symbol: string) => [
0116|       `${symbol},2026-03-10,2026-03-10T09:30:00Z,regular,100,110,95,102,4`,
0117|       `${symbol},2026-03-10,2026-03-10T10:00:00Z,regular,102,108,90,105,6`,
0118|     ];
0119|     const report = await runWorker('fix3-date-second', [
0120|       { role: 'prices', fileName: 'prices.csv', text: prices },
0121|       {
0122|         role: 'intraday', fileName: 'intraday.csv',
0123|         text: [`note,${INTRA_HEADER}`,
0124|           ...bars('X').map((row) => `a,${row}`),
0125|           ...bars('Y').map((row) => `a,${row}`),
0126|           '"a"b,X,"2026-03-10"z,2026-03-10T11:00:00Z,regular,105,106,104,105,1'].join('\n'),
0127|       },
0128|     ]);
0129|     // Symbol X is reliable, the date is not: X downgrades, Y does not.
0130|     expect(byCategory(report, 'SESSION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0131|     expect(byCategory(report, 'SESSION', 'Y')[0]?.status).toBe('CONSISTENT');
0132|   });
0133| 
0134|   it('a dropped cash row with reliable symbol but unreliable date stays within its symbol', async () => {
0135|     const report = await runWorker('fix3-symbol-bounded', [
0136|       {
0137|         role: 'prices', fileName: 'prices.csv',
0138|         text: [PRICE_HEADER,
0139|           'X,2026-03-09,100,100,100,100,98,1',
0140|           'X,2026-03-10,100,100,100,100,100,1',
0141|           'Y,2026-03-09,100,100,100,100,98,1',
0142|           'Y,2026-03-10,100,100,100,100,100,1'].join('\n'),
0143|       },
0144|       {
0145|         role: 'actions', fileName: 'actions.csv',
0146|         text: [ACTION_HEADER,
0147|           'X,2026-03-10,cash_dividend,2,,',
0148|           'Y,2026-03-10,cash_dividend,2,,',
0149|           'X,xxx,cash_dividend,5,,'].join('\n'),
0150|       },
0151|     ]);
0152|     expect(byCategory(report, 'DISTRIBUTION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0153|     expect(byCategory(report, 'DISTRIBUTION', 'Y')[0]?.status).toBe('CONSISTENT');
0154|   });
0155| });
0156| 
0157| describe('fix3-2 dropped daily bars and file unavailability', () => {
0158|   it('a parse-dropped competing daily bar also makes the session INDETERMINATE', async () => {
0159|     const report = await runWorker('fix3-daily-parse-drop', [
0160|       {
0161|         role: 'prices', fileName: 'prices.csv',
0162|         text: [PRICE_HEADER,
0163|           'X,2026-03-10,50,50,50,50,50,2',
0164|           'X,2026-03-10,abc,70,70,70,70,2'].join('\n'),
0165|       },
0166|       {
0167|         role: 'intraday', fileName: 'intraday.csv',
0168|         text: [INTRA_HEADER,
0169|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n'),
0170|       },
0171|     ]);
0172|     const session = byCategory(report, 'SESSION', 'X')[0];
0173|     expect(session?.status).toBe('INDETERMINATE');
0174|     const refs = [
0175|       ...session!.supportingEvidence.flatMap((e) => e.rowRefs),
0176|       ...session!.counterEvidence.flatMap((e) => e.rowRefs),
0177|     ];
0178|     expect(refs).toContainEqual({ file: 'prices:prices.csv', row: 3 });
0179|     expect(session!.missingEvidence.join(' ')).toMatch(/ambiguous or missing/);
0180|   });
0181| 
0182|   it('an unavailable prices file still produces a report with INDETERMINATE checks', async () => {
0183|     const report = await runWorker('fix3-prices-unavailable', [
0184|       {
0185|         role: 'prices', fileName: 'prices.csv',
0186|         // Missing the required close column: whole-file rejection.
0187|         text: ['symbol,date,open,high,low,volume', 'X,2026-03-10,50,50,50,2'].join('\n'),
0188|       },
0189|       {
0190|         role: 'actions', fileName: 'actions.csv',
0191|         text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1'].join('\n'),
0192|       },
0193|     ]);
0194|     expect(report.findings.some((f) => f.code === 'MISSING_REQUIRED_COLUMN')).toBe(true);
0195|     const split = byCategory(report, 'SPLIT', 'X')[0];
0196|     expect(split?.status).toBe('INDETERMINATE');
0197|     expect(split!.missingEvidence.join(' ')).toMatch(/prices file is unavailable \(MISSING_REQUIRED_COLUMN\)/i);
0198|     expect(report.findings.every((f) => f.status !== 'CONSISTENT')).toBe(true);
0199|     expect(validateAuditReportShape(report)).toEqual([]);
0200|   });
0201| });
0202| 
0203| describe('fix3-3 rowCount standard and signed integers', () => {
0204|   it('pure blank lines are not counted but dropped records are', () => {
0205|     const result = parsePricesCsv(
0206|       [PRICE_HEADER,
0207|         'X,2026-03-10,50,50,50,50,50,2',
0208|         '',
0209|         'X,2026-03-11,abc,50,50,50,50,2',
0210|         '   '].join('\n'),
0211|       'prices:prices.csv',
0212|     );
0213|     expect(result.rows).toHaveLength(1);
0214|     expect(result.droppedRows).toHaveLength(1);
0215|     expect(result.dataRowCount).toBe(2);
0216|   });
0217| 
0218|   it('an unterminated span counts once per physical line it covers', () => {
0219|     const result = parseIntradayCsv(
0220|       [INTRA_HEADER,
0221|         'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0222|         'Y,2026-03-10,"bad',
0223|         'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n'),
0224|       'intraday:intraday.csv',
0225|     );
0226|     expect(result.dataRowCount).toBe(result.rows.length + result.droppedRows.length);
0227|     expect(result.dataRowCount).toBe(3);
0228|   });
0229| 
0230|   it('split_num=-2 is a parsed domain violation (INVALID_SPLIT_RATIO, CONFIRMED)', async () => {
0231|     const report = await runWorker('fix3-neg-split', [
0232|       {
0233|         role: 'prices', fileName: 'prices.csv',
0234|         text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0235|       },
0236|       {
0237|         role: 'actions', fileName: 'actions.csv',
0238|         text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n'),
0239|       },
0240|     ]);
0241|     const validation = report.findings.find((f) => f.code === 'INVALID_SPLIT_RATIO');
0242|     expect(validation?.status).toBe('CONFIRMED_INCONSISTENCY');
0243|   });
0244| 
0245|   it('volume=+5 parses as a valid volume and volume=5.0 stays INVALID_NUMBER', async () => {
0246|     const ok = await runWorker('fix3-plus-volume', [
0247|       {
0248|         role: 'prices', fileName: 'prices.csv',
0249|         text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,+5'].join('\n'),
0250|       },
0251|     ]);
0252|     expect(ok.findings.some((f) => f.category === 'VALIDATION')).toBe(false);
0253| 
0254|     const bad = parsePricesCsv(
0255|       [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,5.0'].join('\n'), 'prices:prices.csv',
0256|     );
0257|     expect(bad.rows).toEqual([]);
0258|     expect(bad.issues.map((issue) => issue.code)).toContain('INVALID_NUMBER');
0259|   });
0260| });
````

## tests/unit/fix4-regressions.test.ts
SHA-256: b1d3de7b222dfbdb8356300a584a5d351fbd335fad9b860dce243e3e10182570
Bytes: 15567
Lines: 346

````text
0001| // T013 fix-4 additional regressions: ruling branches the round-4
0002| // repro set does not cover directly (alignment provability at the
0003| // last column, five-tier record-existence wording, mixed
0004| // certain/possible coverage in split and session evidence,
0005| // limitations for whole-file unavailability, and the rowCount
0006| // limit-cap contract).
0007| import { describe, expect, it } from 'vitest';
0008| import {
0009|   DEFAULT_AUDIT_CONFIG, LIMITS,
0010|   type AuditConfig, type AuditReport,
0011| } from '../../src/core/types';
0012| import { parsePricesCsv } from '../../src/io/csv';
0013| import { handleAuditRequest } from '../../src/worker/audit.worker';
0014| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0015| 
0016| const DECLARED: AuditConfig = {
0017|   ...DEFAULT_AUDIT_CONFIG,
0018|   priceBasis: 'UNADJUSTED',
0019|   volumeBasis: 'UNADJUSTED',
0020|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0021|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0022| };
0023| 
0024| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0025| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0026| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0027| 
0028| function bytes(text: string): ArrayBuffer {
0029|   const encoded = new TextEncoder().encode(text);
0030|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0031| }
0032| 
0033| async function runWorker(
0034|   requestId: string,
0035|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0036| ): Promise<AuditReport> {
0037|   const responses: WorkerResponse[] = [];
0038|   const request: WorkerRequest = {
0039|     type: 'AUDIT',
0040|     requestId,
0041|     config: DECLARED,
0042|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0043|   };
0044|   await handleAuditRequest(request, (r) => responses.push(r));
0045|   const result = responses.find((r) => r.type === 'RESULT');
0046|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0047|   return result.report;
0048| }
0049| 
0050| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0051|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0052| 
0053| const statuses = (report: AuditReport, category: string, symbol?: string) =>
0054|   byCategory(report, category, symbol).map((f) => f.status);
0055| 
0056| describe('fix4-1 K-01 alignment provability', () => {
0057|   it('an unterminated quote in the last column keeps prefix reliability', () => {
0058|     // 8 fields against the 8-column header; the quote opens in the
0059|     // last column, so symbol/date alignment is provable.
0060|     const result = parsePricesCsv(
0061|       [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,"2'].join('\n'), 'prices:prices.csv',
0062|     );
0063|     expect(result.droppedRows).toHaveLength(1);
0064|     const dropped = result.droppedRows[0]!;
0065|     expect(dropped.code).toBe('PARSE_UNTERMINATED_QUOTE');
0066|     expect(dropped.reliableSymbol).toBe(true);
0067|     expect(dropped.reliableDate).toBe(true);
0068|     expect(dropped.symbol).toBe('X');
0069|     expect(dropped.date).toBe('2026-03-10');
0070|   });
0071| 
0072|   it('an extra cell before a last-column quote still defeats alignment', () => {
0073|     // 9 fields against the 8-column header: the count proof fails
0074|     // even though the quote itself sits in the final field.
0075|     const result = parsePricesCsv(
0076|       [PRICE_HEADER, 'Y,X,2026-03-10,50,50,50,50,50,"2'].join('\n'), 'prices:prices.csv',
0077|     );
0078|     expect(result.droppedRows).toHaveLength(1);
0079|     const dropped = result.droppedRows[0]!;
0080|     expect(dropped.reliableSymbol).toBe(false);
0081|     expect(dropped.reliableDate).toBe(false);
0082|     expect(dropped.symbol).toBeUndefined();
0083|     expect(dropped.date).toBeUndefined();
0084|   });
0085| 
0086|   it('last-column quote attribution stays scoped to its own symbol', async () => {
0087|     const prices = [PRICE_HEADER];
0088|     for (const s of ['X', 'Y']) {
0089|       prices.push(
0090|         `${s},2026-03-09,100,100,100,100,100,1`,
0091|         `${s},2026-03-10,50,50,50,50,50,2`,
0092|       );
0093|     }
0094|     const report = await runWorker('fix4-lastcol', [
0095|       {
0096|         role: 'prices', fileName: 'prices.csv',
0097|         text: [...prices, 'X,2026-03-10,50,50,50,50,50,"2'].join('\n'),
0098|       },
0099|       {
0100|         role: 'actions', fileName: 'actions.csv',
0101|         text: [ACTION_HEADER,
0102|           'X,2026-03-10,stock_split,,2,1',
0103|           'Y,2026-03-10,stock_split,,2,1'].join('\n'),
0104|       },
0105|     ]);
0106|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0107|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
0108|   });
0109| });
0110| 
0111| describe('fix4-2 K-02/K-03 five-tier record existence', () => {
0112|   const jumpPrices = [PRICE_HEADER,
0113|     'X,2026-03-09,100,100,100,100,100,1',
0114|     'X,2026-03-10,50,50,50,50,50,2'].join('\n');
0115| 
0116|   it('a dropped split record is stated as provided-but-dropped with its row', async () => {
0117|     const report = await runWorker('fix4-k02-dropped', [
0118|       { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
0119|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n') },
0120|     ]);
0121|     const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
0122|     const text = JSON.stringify(hypothesis);
0123|     expect(text).toContain('split action record provided but dropped');
0124|     // Fix-5 L-03: per-row wording carries the file identity.
0125|     expect(text).toContain('INVALID_SPLIT_RATIO at actions:actions.csv:2');
0126|     expect(hypothesis.hypothesis).toContain('provided but dropped');
0127|     expect(hypothesis.status).toBe('SUSPECTED_ANOMALY');
0128|   });
0129| 
0130|   it('an unattributable split row leaves existence undetermined', async () => {
0131|     const report = await runWorker('fix4-k02-unknown', [
0132|       { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
0133|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, ',2026-03-10,stock_split,,2,1'].join('\n') },
0134|     ]);
0135|     const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
0136|     const text = JSON.stringify(hypothesis);
0137|     expect(text).toContain('cannot be determined');
0138|     expect(text).not.toContain('No corporate action record declares a split at this date');
0139|   });
0140| 
0141|   it('a clean usable actions file still supports the definite no-record claim', async () => {
0142|     const report = await runWorker('fix4-k02-absent', [
0143|       { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
0144|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n') },
0145|     ]);
0146|     const text = JSON.stringify(byCategory(report, 'SPLIT', 'X')[0]);
0147|     expect(text).toContain('No corporate action record declares a split at this date');
0148|   });
0149| 
0150|   it('a type-unreliable sole action row presents amounts as unknown, never zero aggregates', async () => {
0151|     const report = await runWorker('fix4-k03-unknown', [
0152|       { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
0153|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,"cash_"dividend,2,,'].join('\n') },
0154|     ]);
0155|     const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0156|     expect(distribution.status).toBe('INDETERMINATE');
0157|     const text = JSON.stringify(distribution);
0158|     expect(text).toContain('amounts unknown (no usable cash distribution record)');
0159|     expect(text).toContain('whether a cash distribution record exists cannot be determined');
0160|     expect(text).not.toContain('cashDividend=0');
0161|     expect(distribution.hypothesis).toContain('distribution amounts unknown');
0162|     expect(distribution.hypothesis).not.toContain('ordinary 0');
0163|   });
0164| 
0165|   it('a reliably cash-typed dropped row keeps the cash identity but unknown amounts', async () => {
0166|     const report = await runWorker('fix4-k03-dropped', [
0167|       {
0168|         role: 'prices', fileName: 'prices.csv',
0169|         text: [PRICE_HEADER,
0170|           'X,2026-03-09,100,100,100,100,100,1',
0171|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0172|       },
0173|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,bad,,'].join('\n') },
0174|     ]);
0175|     const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0176|     expect(distribution.status).toBe('INDETERMINATE');
0177|     const text = JSON.stringify(distribution);
0178|     expect(text).toContain('Every cash distribution record for 2026-03-10 was dropped');
0179|     expect(text).toContain('amounts unknown (no usable cash distribution record)');
0180|     expect(text).not.toContain('cashDividend=0');
0181|   });
0182| });
0183| 
0184| describe('fix4-2 K-05 mixed certain/possible coverage', () => {
0185|   it('split window evidence states certain and possible rows separately', async () => {
0186|     const prices = [PRICE_HEADER];
0187|     for (const s of ['X', 'Y']) {
0188|       prices.push(
0189|         `${s},2026-03-03,100,100,100,100,100,1`,
0190|         `${s},2026-03-04,100,100,100,100,100,1`,
0191|         `${s},2026-03-05,100,100,100,100,100,1`,
0192|         `${s},2026-03-06,100,100,100,100,100,1`,
0193|         `${s},2026-03-09,100,100,100,100,100,1`,
0194|         `${s},2026-03-10,50,50,50,50,50,2`,
0195|         `${s},2026-03-11,50,50,50,50,50,2`,
0196|         `${s},2026-03-12,50,50,50,50,50,2`,
0197|         `${s},2026-03-13,50,50,50,50,50,2`,
0198|         `${s},2026-03-16,50,50,50,50,50,2`,
0199|       );
0200|     }
0201|     const report = await runWorker('fix4-k05-split', [
0202|       {
0203|         role: 'prices', fileName: 'prices.csv',
0204|         text: [...prices,
0205|           'X,2026-03-11,50,50,50,50,50,abc', // certain: reliable X + date in window
0206|           '"W"z,2026-03-11,50,50,50,50,50,2', // possible: symbol unreliable
0207|         ].join('\n'),
0208|       },
0209|       {
0210|         role: 'actions', fileName: 'actions.csv',
0211|         text: [ACTION_HEADER,
0212|           'X,2026-03-10,stock_split,,2,1',
0213|           'Y,2026-03-10,stock_split,,2,1'].join('\n'),
0214|       },
0215|     ]);
0216|     const text = JSON.stringify(byCategory(report, 'SPLIT', 'X')[0]);
0217|     // Fix-5 L-03: row lists carry the per-row file identity.
0218|     expect(text).toContain('fall in the judged window (prices:prices.csv:22)');
0219|     expect(text).toContain('may fall in the judged window (attribution unknown) (prices:prices.csv:23)');
0220|   });
0221| 
0222|   it('session evidence states certain and possible rows separately', async () => {
0223|     const report = await runWorker('fix4-k05-session', [
0224|       {
0225|         role: 'prices', fileName: 'prices.csv',
0226|         text: [PRICE_HEADER,
0227|           'X,2026-03-10,50,50,50,50,50,2',
0228|           'Y,2026-03-10,50,50,50,50,50,2'].join('\n'),
0229|       },
0230|       {
0231|         role: 'intraday', fileName: 'intraday.csv',
0232|         text: [INTRA_HEADER,
0233|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0234|           'X,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,abc', // certain X drop
0235|           '"W"z,2026-03-10,2026-03-10T12:00:00Z,regular,50,50,50,50,2', // possible drop
0236|         ].join('\n'),
0237|       },
0238|     ]);
0239|     const session = byCategory(report, 'SESSION', 'X')[0]!;
0240|     expect(session.status).toBe('INDETERMINATE');
0241|     const text = JSON.stringify(session);
0242|     expect(text).toContain('1 intraday row for this session date was dropped');
0243|     expect(text).toContain('may belong to this session date');
0244|   });
0245| });
0246| 
0247| describe('fix4-2 K-06 enum-invalid action_type', () => {
0248|   it('a mistyped action_type downgrades as unknown type, never as known cash', async () => {
0249|     const report = await runWorker('fix4-k06', [
0250|       {
0251|         role: 'prices', fileName: 'prices.csv',
0252|         text: [PRICE_HEADER,
0253|           'X,2026-03-09,100,100,100,100,100,1',
0254|           'X,2026-03-10,50,50,50,50,50,2',
0255|           'X,2026-03-11,50,50,50,50,50,2'].join('\n'),
0256|       },
0257|       {
0258|         role: 'actions', fileName: 'actions.csv',
0259|         text: [ACTION_HEADER,
0260|           'X,2026-03-10,stock_split,,2,1',
0261|           'X,2026-03-10,mistyped,2,,'].join('\n'),
0262|       },
0263|     ]);
0264|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0265|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
0266|     const text = JSON.stringify(byCategory(report, 'DISTRIBUTION', 'X')[0]);
0267|     expect(text).not.toContain('Every cash distribution record');
0268|   });
0269| });
0270| 
0271| describe('fix4-3 K-04 limitations for whole-file unavailability', () => {
0272|   it('a limit-rejected actions file is stated as unavailable, apart from parse errors', async () => {
0273|     const rows = [ACTION_HEADER];
0274|     for (let i = 0; i < 10005; i += 1) rows.push('W,2026-01-05,cash_dividend,1,,');
0275|     const report = await runWorker('fix4-k04-limit', [
0276|       { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
0277|       { role: 'actions', fileName: 'actions.csv', text: rows.join('\n') },
0278|     ]);
0279|     const unavailable = report.limitations.filter((l) => l.includes('was unavailable'));
0280|     expect(unavailable).toEqual([
0281|       'File actions:actions.csv was unavailable (TOO_MANY_ROWS); no usable rows could be '
0282|       + 'read from it, so checks depending on it are indeterminate. The manifest rowCount '
0283|       // Fix-5 L-04: cap disclosure states the true count may be higher.
0284|       + 'is capped at the row limit plus one (limit rejection); the true encountered '
0285|       + 'record count may be higher.',
0286|     ]);
0287|     expect(report.limitations.some(
0288|       (l) => l.includes('actions:actions.csv had parse or validation errors'),
0289|     )).toBe(false);
0290|     // K-07: the manifest rowCount is the capped encountered count.
0291|     const entry = report.inputManifest.find((candidate) => candidate.role === 'actions')!;
0292|     expect(entry.rowCount).toBe(LIMITS.maxActionRows + 1);
0293|   });
0294| 
0295|   it('a validation symbol-limit rejection names its file in limitations', async () => {
0296|     const prices = [PRICE_HEADER];
0297|     for (let i = 0; i < 21; i += 1) prices.push(`S${i},2026-03-10,50,50,50,50,50,2`);
0298|     const report = await runWorker('fix4-k04-symbols', [
0299|       { role: 'prices', fileName: 'prices.csv', text: prices.join('\n') },
0300|     ]);
0301|     expect(report.limitations.some(
0302|       (l) => l.includes('File prices:prices.csv was unavailable (TOO_MANY_SYMBOLS)'),
0303|     )).toBe(true);
0304|     expect(report.limitations.some((l) => l.includes('without a named file'))).toBe(false);
0305|     const validation = report.findings.find((f) => f.code === 'TOO_MANY_SYMBOLS')!;
0306|     expect(validation.supportingEvidence[0]?.rowRefs[0]?.file).toBe('prices:prices.csv');
0307|   });
0308| 
0309|   it('ordinary parse errors in a usable file keep the incomplete-parsing limitation', async () => {
0310|     const report = await runWorker('fix4-k04-ordinary', [
0311|       {
0312|         role: 'prices', fileName: 'prices.csv',
0313|         text: [PRICE_HEADER,
0314|           'X,2026-03-10,50,50,50,50,50,2',
0315|           'X,2026-03-11,50,50,50,50,50,abc'].join('\n'),
0316|       },
0317|     ]);
0318|     expect(report.limitations.some(
0319|       (l) => l.includes('prices:prices.csv had parse or validation errors'),
0320|     )).toBe(true);
0321|     expect(report.limitations.some((l) => l.includes('was unavailable'))).toBe(false);
0322|   });
0323| });
0324| 
0325| describe('fix4-3 K-07 rowCount contract', () => {
0326|   it('a multi-layer header rejection reports encountered records as unprocessed', () => {
0327|     const result = parsePricesCsv(
0328|       [PRICE_HEADER, 'symbol,date,open,high,low,close,adj_close,volume',
0329|         'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0330|       'prices:prices.csv',
0331|     );
0332|     expect(result.unavailableCode).toBe('MULTI_LAYER_HEADER');
0333|     expect(result.rows).toEqual([]);
0334|     expect(result.droppedRows).toEqual([]);
0335|     expect(result.dataRowCount).toBe(2);
0336|   });
0337| 
0338|   it('a header tokenizer error still counts encountered data records', () => {
0339|     const result = parsePricesCsv(
0340|       ['"symbol,date', 'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0341|       'prices:prices.csv',
0342|     );
0343|     expect(result.unavailableCode).toBe('PARSE_UNTERMINATED_QUOTE');
0344|     expect(result.dataRowCount).toBe(1);
0345|   });
0346| });
````

## tests/unit/fix5-regressions.test.ts
SHA-256: 6aa02185f2821b73fe07a1142c004f67f341e8e75e6cf206fd5bd41125e1ac8f
Bytes: 15414
Lines: 328

````text
0001| // T013 fix-5 additional regressions: ruling branches the round-5
0002| // repro set does not cover directly (L-01 off-date window wording
0003| // and its interplay with the unknown tier, L-02 symbol-unreliable
0004| // variant and joint-interval attribution, L-03 per-row file
0005| // identity in distribution and session wording, L-05 not-provided
0006| // versus usable-empty versus unavailable).
0007| import { describe, expect, it } from 'vitest';
0008| import {
0009|   DEFAULT_AUDIT_CONFIG,
0010|   type AuditConfig, type AuditReport,
0011| } from '../../src/core/types';
0012| import { parsePricesCsv } from '../../src/io/csv';
0013| import { handleAuditRequest } from '../../src/worker/audit.worker';
0014| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0015| 
0016| const DECLARED: AuditConfig = {
0017|   ...DEFAULT_AUDIT_CONFIG,
0018|   priceBasis: 'UNADJUSTED',
0019|   volumeBasis: 'UNADJUSTED',
0020|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0021|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0022| };
0023| 
0024| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0025| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0026| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0027| 
0028| function bytes(text: string): ArrayBuffer {
0029|   const encoded = new TextEncoder().encode(text);
0030|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0031| }
0032| 
0033| async function runWorker(
0034|   requestId: string,
0035|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0036| ): Promise<AuditReport> {
0037|   const responses: WorkerResponse[] = [];
0038|   const request: WorkerRequest = {
0039|     type: 'AUDIT',
0040|     requestId,
0041|     config: DECLARED,
0042|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0043|   };
0044|   await handleAuditRequest(request, (r) => responses.push(r));
0045|   const result = responses.find((r) => r.type === 'RESULT');
0046|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0047|   return result.report;
0048| }
0049| 
0050| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0051|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0052| 
0053| function splitPrices(): string {
0054|   const rows = [PRICE_HEADER];
0055|   for (const s of ['X', 'Y']) {
0056|     rows.push(
0057|       `${s},2026-03-03,100,100,100,100,100,1`,
0058|       `${s},2026-03-04,100,100,100,100,100,1`,
0059|       `${s},2026-03-05,100,100,100,100,100,1`,
0060|       `${s},2026-03-06,100,100,100,100,100,1`,
0061|       `${s},2026-03-09,100,100,100,100,100,1`,
0062|       `${s},2026-03-10,50,50,50,50,50,2`,
0063|       `${s},2026-03-11,50,50,50,50,50,2`,
0064|       `${s},2026-03-12,50,50,50,50,50,2`,
0065|       `${s},2026-03-13,50,50,50,50,50,2`,
0066|       `${s},2026-03-16,50,50,50,50,50,2`,
0067|     );
0068|   }
0069|   return rows.join('\n');
0070| }
0071| 
0072| describe('fix5-1 L-01 existence set separated from window set', () => {
0073|   it('an off-date dropped split record is stated as window evidence, not as an event-date record', async () => {
0074|     const report = await runWorker('fix5-l01-offdate', [
0075|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0076|       {
0077|         role: 'actions', fileName: 'actions.csv',
0078|         text: [ACTION_HEADER, 'X,2026-03-09,stock_split,,-2,1'].join('\n'),
0079|       },
0080|     ]);
0081|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0082|     const offDate = finding.counterEvidence
0083|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
0084|     expect(offDate.explanation).toContain(
0085|       'A dropped split record dated 2026-03-09 (actions:actions.csv:2) falls in the judged window',
0086|     );
0087|     expect(offDate.explanation).toContain('whether it relates to this jump is unknown');
0088|     expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
0089|     // The reliably off-date record excludes itself: the definite
0090|     // no-record claim for 2026-03-10 remains provable.
0091|     const text = JSON.stringify(finding);
0092|     expect(text).toContain('No corporate action record declares a split at this date');
0093|     expect(finding.hypothesis).not.toContain('provided but dropped');
0094|   });
0095| 
0096|   it('an off-date record outside the window leaves the absent tier untouched', async () => {
0097|     const report = await runWorker('fix5-l01-outside', [
0098|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0099|       {
0100|         role: 'actions', fileName: 'actions.csv',
0101|         text: [ACTION_HEADER, 'X,2026-01-05,stock_split,,-2,1'].join('\n'),
0102|       },
0103|     ]);
0104|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0105|     expect(finding.counterEvidence
0106|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(false);
0107|     expect(JSON.stringify(finding)).toContain('No corporate action record declares a split at this date');
0108|   });
0109| 
0110|   it('same-date and off-date dropped split records are stated apart', async () => {
0111|     const report = await runWorker('fix5-l01-both', [
0112|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0113|       {
0114|         role: 'actions', fileName: 'actions.csv',
0115|         text: [ACTION_HEADER,
0116|           'X,2026-03-10,stock_split,,-2,1',
0117|           'X,2026-03-09,stock_split,,-3,1'].join('\n'),
0118|       },
0119|     ]);
0120|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0121|     const droppedRecord = finding.counterEvidence
0122|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD')!;
0123|     expect(droppedRecord.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
0124|     const offDate = finding.counterEvidence
0125|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
0126|     expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 3 }]);
0127|     expect(finding.hypothesis).toContain('provided but dropped');
0128|   });
0129| 
0130|   it('an off-date record plus an unattributable row leaves existence undetermined', async () => {
0131|     const report = await runWorker('fix5-l01-unknown', [
0132|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0133|       {
0134|         role: 'actions', fileName: 'actions.csv',
0135|         text: [ACTION_HEADER,
0136|           'X,2026-03-09,stock_split,,-2,1',
0137|           ',2026-03-10,stock_split,,2,1'].join('\n'),
0138|       },
0139|     ]);
0140|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0141|     const text = JSON.stringify(finding);
0142|     expect(text).toContain('cannot be determined');
0143|     expect(text).not.toContain('No corporate action record declares a split at this date');
0144|     expect(finding.counterEvidence
0145|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(true);
0146|   });
0147| });
0148| 
0149| describe('fix5-1 L-02 cash identity requires certain attribution', () => {
0150|   const distPrices = [PRICE_HEADER,
0151|     'X,2026-03-09,100,100,100,100,100,1',
0152|     'X,2026-03-10,100,100,100,100,102,1'].join('\n');
0153| 
0154|   it('symbol-unreliable cash row cannot prove cash identity for the date', async () => {
0155|     const report = await runWorker('fix5-l02-symbol', [
0156|       { role: 'prices', fileName: 'prices.csv', text: distPrices },
0157|       {
0158|         role: 'actions', fileName: 'actions.csv',
0159|         text: [ACTION_HEADER,
0160|           'X,2026-03-10,mistyped,2,,',
0161|           ',2026-03-10,cash_dividend,2,,'].join('\n'),
0162|       },
0163|     ]);
0164|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0165|     expect(finding.status).toBe('INDETERMINATE');
0166|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0167|     expect(record.observed).toContain('amounts unknown');
0168|     expect(record.explanation).not.toContain('cash distribution record for 2026-03-10 was dropped');
0169|     expect(record.explanation).toContain('unreliable attribution');
0170|     expect(record.explanation).toContain('cannot be determined');
0171|   });
0172| 
0173|   it('a cash row certain only for another ex-date of the joint interval does not prove this date', async () => {
0174|     const prices = [PRICE_HEADER,
0175|       'X,2026-03-09,100,100,100,100,100,1',
0176|       'X,2026-03-12,100,100,100,100,102,1'].join('\n');
0177|     const report = await runWorker('fix5-l02-joint', [
0178|       { role: 'prices', fileName: 'prices.csv', text: prices },
0179|       {
0180|         role: 'actions', fileName: 'actions.csv',
0181|         text: [ACTION_HEADER,
0182|           'X,2026-03-10,mistyped,2,,',
0183|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
0184|       },
0185|     ]);
0186|     const findings = byCategory(report, 'DISTRIBUTION', 'X');
0187|     const march10 = findings.find((f) => f.eventDate === '2026-03-10')!;
0188|     const march11 = findings.find((f) => f.eventDate === '2026-03-11')!;
0189|     const record10 = march10.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0190|     expect(record10.explanation).not.toContain('Every cash distribution record for 2026-03-10 was dropped');
0191|     expect(record10.explanation).toContain('cannot be determined');
0192|     const record11 = march11.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0193|     expect(record11.explanation).toContain('Every cash distribution record for 2026-03-11 was dropped');
0194|   });
0195| });
0196| 
0197| describe('fix5-1 L-03 per-row file identity in coverage wording', () => {
0198|   it('distribution interval wording carries file identities per row', async () => {
0199|     const report = await runWorker('fix5-l03-dist', [
0200|       {
0201|         role: 'prices', fileName: 'prices.csv',
0202|         text: [PRICE_HEADER,
0203|           'X,2026-03-09,100,100,100,100,100,1',
0204|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0205|       },
0206|       {
0207|         role: 'actions', fileName: 'actions.csv',
0208|         text: [ACTION_HEADER,
0209|           'X,2026-03-10,cash_dividend,bad,,',
0210|           ',2026-03-10,cash_dividend,2,,'].join('\n'),
0211|       },
0212|     ]);
0213|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0214|     const text = JSON.stringify(finding);
0215|     expect(text).toContain('falls in the interval (actions:actions.csv:2)');
0216|     expect(text).toContain('may fall in the interval (attribution unknown) (actions:actions.csv:3)');
0217|     expect(text).toContain('at actions:actions.csv:2');
0218|   });
0219| 
0220|   it('session dropped-row wording carries file identities per row', async () => {
0221|     const report = await runWorker('fix5-l03-session', [
0222|       {
0223|         role: 'prices', fileName: 'prices.csv',
0224|         text: [PRICE_HEADER,
0225|           'X,2026-03-10,50,50,50,50,50,2',
0226|           'Y,2026-03-10,50,50,50,50,50,2'].join('\n'),
0227|       },
0228|       {
0229|         role: 'intraday', fileName: 'intraday.csv',
0230|         text: [INTRA_HEADER,
0231|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0232|           'X,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,abc',
0233|           '"W"z,2026-03-10,2026-03-10T12:00:00Z,regular,50,50,50,50,2'].join('\n'),
0234|       },
0235|     ]);
0236|     const session = byCategory(report, 'SESSION', 'X')[0]!;
0237|     const text = JSON.stringify(session);
0238|     expect(text).toContain('intraday:intraday.csv:3');
0239|     expect(text).toContain('intraday:intraday.csv:4');
0240|   });
0241| });
0242| 
0243| describe('fix5-2 L-04 rowCount cap disclosure', () => {
0244|   it('a header tokenizer error combined with overflow reports the full encountered count', () => {
0245|     const rows = ['symbol,date,open,high,low,close,adj_close,"volume'];
0246|     for (let i = 0; i < 100002; i += 1) rows.push('X,2026-03-09,100,100,100,100,100,1');
0247|     const parsed = parsePricesCsv(rows.join('\n'), 'prices:prices.csv');
0248|     expect(parsed.unavailableCode).toBe('PARSE_UNTERMINATED_QUOTE');
0249|     // The header quote swallows every data line; all 100002 are
0250|     // encountered data records, past the 100000 limit, uncapped.
0251|     expect(parsed.dataRowCount).toBe(100002);
0252|   });
0253| 
0254|   it('a row-limit rejection caps at limit+1 and limitations disclose the cap', async () => {
0255|     const actionRows = [ACTION_HEADER];
0256|     for (let i = 0; i < 10005; i += 1) actionRows.push('X,2026-03-10,cash_dividend,2,,');
0257|     const report = await runWorker('fix5-l04-cap', [
0258|       {
0259|         role: 'prices', fileName: 'prices.csv',
0260|         text: [PRICE_HEADER,
0261|           'X,2026-03-09,100,100,100,100,100,1',
0262|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0263|       },
0264|       { role: 'actions', fileName: 'actions.csv', text: actionRows.join('\n') },
0265|     ]);
0266|     const entry = report.inputManifest.find((candidate) => candidate.role === 'actions')!;
0267|     expect(entry.rowCount).toBe(10001);
0268|     const line = report.limitations.find((candidate) => candidate.includes('TOO_MANY_ROWS'))!;
0269|     expect(line).toContain('capped at the row limit plus one');
0270|     expect(line).toContain('true encountered record count may be higher');
0271|   });
0272| 
0273|   it('a multi-layer rejection past the limit reports the full count and claims no cap', async () => {
0274|     const actionRows = [ACTION_HEADER, ACTION_HEADER];
0275|     for (let i = 0; i < 10003; i += 1) actionRows.push('X,2026-03-10,cash_dividend,2,,');
0276|     const report = await runWorker('fix5-l04-multilayer', [
0277|       {
0278|         role: 'prices', fileName: 'prices.csv',
0279|         text: [PRICE_HEADER,
0280|           'X,2026-03-09,100,100,100,100,100,1',
0281|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0282|       },
0283|       { role: 'actions', fileName: 'actions.csv', text: actionRows.join('\n') },
0284|     ]);
0285|     const entry = report.inputManifest.find((candidate) => candidate.role === 'actions')!;
0286|     expect(entry.rowCount).toBe(10004);
0287|     const line = report.limitations.find((candidate) => candidate.includes('MULTI_LAYER_HEADER'))!;
0288|     expect(line).not.toContain('capped');
0289|   });
0290| });
0291| 
0292| describe('fix5-1 L-05 not-provided optional files', () => {
0293|   it('no actions file: not-provided wording in hypothesis, evidence, and limitations', async () => {
0294|     const report = await runWorker('fix5-l05-none', [
0295|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0296|     ]);
0297|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0298|     expect(finding.hypothesis).toContain('no actions file was provided');
0299|     expect(finding.hypothesis).toContain('cannot be determined');
0300|     expect(report.limitations.some((line) => line.includes('No actions file was provided'))).toBe(true);
0301|     expect(report.limitations.some((line) => line.includes('No intraday file was provided'))).toBe(true);
0302|   });
0303| 
0304|   it('a provided usable empty actions file keeps the absent tier and no not-provided limitation', async () => {
0305|     const report = await runWorker('fix5-l05-empty', [
0306|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0307|       { role: 'actions', fileName: 'actions.csv', text: ACTION_HEADER },
0308|     ]);
0309|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0310|     expect(JSON.stringify(finding)).toContain('No corporate action record declares a split at this date');
0311|     expect(finding.hypothesis).not.toContain('no actions file was provided');
0312|     expect(report.limitations.some((line) => line.includes('No actions file was provided'))).toBe(false);
0313|   });
0314| 
0315|   it('a provided but rejected actions file keeps the unavailable tier, not not-provided', async () => {
0316|     const report = await runWorker('fix5-l05-unavailable', [
0317|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0318|       {
0319|         role: 'actions', fileName: 'actions.csv',
0320|         text: [ACTION_HEADER, ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
0321|       },
0322|     ]);
0323|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0324|     expect(finding.hypothesis).toContain('the actions file is unavailable: MULTI_LAYER_HEADER');
0325|     expect(finding.hypothesis).not.toContain('no actions file was provided');
0326|     expect(report.limitations.some((line) => line.includes('No actions file was provided'))).toBe(false);
0327|   });
0328| });
````

## tests/unit/fix6-regressions.test.ts
SHA-256: fc643efbd7bf7d769b4f22dfc3057fe8d8b58c046498b045353e206c138b6b41
Bytes: 10926
Lines: 244

````text
0001| // T013 fix-6 regressions beyond the migrated R6 repro sets:
0002| // joint-interval completeness edges, semantics-verifiability,
0003| // other-date wording variants, and split off-date tier branches.
0004| import { describe, expect, it } from 'vitest';
0005| import {
0006|   DEFAULT_AUDIT_CONFIG,
0007|   type AuditConfig, type AuditReport,
0008| } from '../../src/core/types';
0009| import { handleAuditRequest } from '../../src/worker/audit.worker';
0010| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0011| 
0012| const DECLARED: AuditConfig = {
0013|   ...DEFAULT_AUDIT_CONFIG,
0014|   priceBasis: 'UNADJUSTED',
0015|   volumeBasis: 'UNADJUSTED',
0016|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0017|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0018| };
0019| 
0020| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0021| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0022| 
0023| function bytes(text: string): ArrayBuffer {
0024|   const encoded = new TextEncoder().encode(text);
0025|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0026| }
0027| 
0028| async function runWorker(
0029|   requestId: string,
0030|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0031|   config: AuditConfig = DECLARED,
0032| ): Promise<AuditReport> {
0033|   const responses: WorkerResponse[] = [];
0034|   const request: WorkerRequest = {
0035|     type: 'AUDIT',
0036|     requestId,
0037|     config,
0038|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0039|   };
0040|   await handleAuditRequest(request, (r) => responses.push(r));
0041|   const result = responses.find((r) => r.type === 'RESULT');
0042|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0043|   return result.report;
0044| }
0045| 
0046| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0047|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0048| 
0049| function splitPrices(): string {
0050|   const rows = [PRICE_HEADER];
0051|   for (const s of ['X', 'Y']) {
0052|     rows.push(
0053|       `${s},2026-03-03,100,100,100,100,100,1`,
0054|       `${s},2026-03-04,100,100,100,100,100,1`,
0055|       `${s},2026-03-05,100,100,100,100,100,1`,
0056|       `${s},2026-03-06,100,100,100,100,100,1`,
0057|       `${s},2026-03-09,100,100,100,100,100,1`,
0058|       `${s},2026-03-10,50,50,50,50,50,2`,
0059|       `${s},2026-03-11,50,50,50,50,50,2`,
0060|       `${s},2026-03-12,50,50,50,50,50,2`,
0061|       `${s},2026-03-13,50,50,50,50,50,2`,
0062|       `${s},2026-03-16,50,50,50,50,50,2`,
0063|     );
0064|   }
0065|   return rows.join('\n');
0066| }
0067| 
0068| const JOINT_PRICES = [PRICE_HEADER,
0069|   'X,2026-03-09,100,100,100,100,100,1',
0070|   'X,2026-03-12,50,50,50,50,50,2'].join('\n');
0071| 
0072| describe('fix6-1 J-02 joint completeness edges', () => {
0073|   it('an unattributable cash row makes even a usable group amount-incomplete in INTERVAL_JOINT', async () => {
0074|     const report = await runWorker('fix6-j02-unattr', [
0075|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0076|       {
0077|         role: 'actions', fileName: 'actions.csv',
0078|         text: [ACTION_HEADER,
0079|           'X,2026-03-10,cash_dividend,2,,',
0080|           'X,2026-03-11,cash_dividend,3,,',
0081|           'X,wrong,cash_dividend,5,,'].join('\n'),
0082|       },
0083|     ]);
0084|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0085|       .find((f) => f.eventDate === '2026-03-10')!;
0086|     const joint = finding.supportingEvidence
0087|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0088|     // The wrong-date row could belong to either group, so neither
0089|     // group may present a numeric total.
0090|     expect(joint.observed).toContain('2026-03-10: D=unknown');
0091|     expect(joint.observed).toContain('2026-03-11: D=unknown');
0092|     expect(joint.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 4)).toBe(true);
0093|   });
0094| 
0095|   it('a complete joint interval still renders numeric per-event amounts', async () => {
0096|     const report = await runWorker('fix6-j02-complete', [
0097|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0098|       {
0099|         role: 'actions', fileName: 'actions.csv',
0100|         text: [ACTION_HEADER,
0101|           'X,2026-03-10,cash_dividend,2,,',
0102|           'X,2026-03-11,cash_dividend,3,,'].join('\n'),
0103|       },
0104|     ]);
0105|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0106|       .find((f) => f.eventDate === '2026-03-10')!;
0107|     const joint = finding.supportingEvidence
0108|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0109|     expect(joint.observed).toContain('2026-03-10: D=2');
0110|     expect(joint.observed).toContain('2026-03-11: D=3');
0111|     expect(joint.observed).not.toContain('unknown');
0112|   });
0113| });
0114| 
0115| describe('fix6-1 J-03 semantics verifiability', () => {
0116|   const INCLUDES: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };
0117| 
0118|   it('a dropped capital-gain amount leaves semantics unverifiable, never contradicted', async () => {
0119|     const prices = [PRICE_HEADER,
0120|       'X,2026-03-09,100,100,100,100,100,1',
0121|       'X,2026-03-12,100,100,100,100,102,1'].join('\n');
0122|     const report = await runWorker('fix6-j03-capgain-dropped', [
0123|       { role: 'prices', fileName: 'prices.csv', text: prices },
0124|       {
0125|         role: 'actions', fileName: 'actions.csv',
0126|         text: [ACTION_HEADER,
0127|           'X,2026-03-11,cash_dividend,2,,',
0128|           'X,2026-03-11,capital_gain_distribution,bad,,'].join('\n'),
0129|       },
0130|     ], INCLUDES);
0131|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0132|     expect(finding.counterEvidence
0133|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
0134|     expect(finding.missingEvidence.join('\n')).toContain('cannot be verified');
0135|   });
0136| });
0137| 
0138| describe('fix6-2 J-01/J-05 wording variants', () => {
0139|   it('symbol-unreliable cash row reliably dated the other date is disclosed by date, never as possibly involving this date', async () => {
0140|     const report = await runWorker('fix6-j01-symunrel', [
0141|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0142|       {
0143|         role: 'actions', fileName: 'actions.csv',
0144|         text: [ACTION_HEADER,
0145|           'X,2026-03-10,mistyped,2,,',
0146|           ',2026-03-11,cash_dividend,2,,'].join('\n'),
0147|       },
0148|     ]);
0149|     const march10 = byCategory(report, 'DISTRIBUTION', 'X')
0150|       .find((f) => f.eventDate === '2026-03-10')!;
0151|     const record = march10.supportingEvidence
0152|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0153|     expect(record.explanation).toContain('2026-03-11');
0154|     expect(record.explanation).not.toContain('may also involve 2026-03-10');
0155|     expect(record.explanation).not.toContain('their symbol or date cannot be proven');
0156|     expect(record.explanation).not.toContain('unreliable attribution');
0157|   });
0158| 
0159|   it('certain branch scopes the unknown-type clause to its row identity', async () => {
0160|     const report = await runWorker('fix6-j05-certain', [
0161|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0162|       {
0163|         role: 'actions', fileName: 'actions.csv',
0164|         text: [ACTION_HEADER,
0165|           'X,2026-03-10,cash_dividend,bad,,',
0166|           'X,2026-03-10,mistyped,2,,'].join('\n'),
0167|       },
0168|     ]);
0169|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0170|       .find((f) => f.eventDate === '2026-03-10')!;
0171|     const record = finding.supportingEvidence
0172|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0173|     expect(record.explanation).toContain('Every cash distribution record for 2026-03-10 was dropped');
0174|     expect(record.explanation).toContain('unknown type (actions:actions.csv:3)');
0175|     expect(record.explanation).not.toContain('the dropped action row(s) cited have unknown type');
0176|   });
0177| });
0178| 
0179| describe('fix6-2 J-04 split off-date tier branches', () => {
0180|   it('symbol-reliable type-unreliable off-date row yields absent with off-date disclosure', async () => {
0181|     const report = await runWorker('fix6-j04-absent', [
0182|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0183|       {
0184|         role: 'actions', fileName: 'actions.csv',
0185|         text: [ACTION_HEADER, 'X,2026-03-09,mistyped,2,,'].join('\n'),
0186|       },
0187|     ]);
0188|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0189|     expect(finding.status).toBe('SUSPECTED_ANOMALY');
0190|     const text = JSON.stringify(finding);
0191|     expect(text).toContain('No corporate action record declares a split at this date');
0192|     expect(text).toContain('2026-03-09');
0193|     const offDate = finding.counterEvidence
0194|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION')!;
0195|     expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
0196|     expect(offDate.explanation).toContain('unknown type');
0197|   });
0198| 
0199|   it('event-date unattributable plus off-date unknown row: standard unknown with off-date disclosure', async () => {
0200|     const report = await runWorker('fix6-j04-mixed', [
0201|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0202|       {
0203|         role: 'actions', fileName: 'actions.csv',
0204|         text: [ACTION_HEADER,
0205|           ',2026-03-10,stock_split,,2,1',
0206|           'X,2026-03-09,mistyped,2,,'].join('\n'),
0207|       },
0208|     ]);
0209|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0210|     const text = JSON.stringify(finding);
0211|     expect(text).toContain('cannot be determined');
0212|     expect(text).not.toContain('No corporate action record declares a split at this date');
0213|     const offDate = finding.counterEvidence
0214|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION')!;
0215|     expect(offDate.explanation).toContain('2026-03-09');
0216|     expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 3 }]);
0217|     // The standard unknown claim is scoped to the event-date row.
0218|     const unknown = finding.counterEvidence
0219|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN')!;
0220|     expect(unknown.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
0221|   });
0222| 
0223|   it('certain off-date split plus symbol-unreliable off-date row keeps unknown tier and both disclosures', async () => {
0224|     const report = await runWorker('fix6-j04-certain-plus-unknown', [
0225|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0226|       {
0227|         role: 'actions', fileName: 'actions.csv',
0228|         text: [ACTION_HEADER,
0229|           'X,2026-03-09,stock_split,,-2,1',
0230|           ',2026-03-09,stock_split,,-3,1'].join('\n'),
0231|       },
0232|     ]);
0233|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0234|     const text = JSON.stringify(finding);
0235|     expect(finding.counterEvidence
0236|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(true);
0237|     expect(finding.counterEvidence
0238|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION')).toBe(true);
0239|     expect(text).not.toContain('No corporate action record declares a split at this date');
0240|     expect(text).not.toContain('may include a split record for this symbol');
0241|     expect(finding.hypothesis).not.toContain('whether one exists cannot be determined');
0242|     expect(text).toContain('cannot be determined');
0243|   });
0244| });
````

## tests/unit/fix7-regressions.test.ts
SHA-256: 2fde1c793aa3d49b12dd2a065ab4af133a2fd9455394539b0e618ce5479de845
Bytes: 14571
Lines: 271

````text
0001| import { describe, expect, it } from 'vitest';
0002| import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditFinding } from '../../src/core/types';
0003| import { handleAuditRequest } from '../../src/worker/audit.worker';
0004| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0005| 
0006| const INCLUDES: AuditConfig = {
0007|   ...DEFAULT_AUDIT_CONFIG,
0008|   priceBasis: 'UNADJUSTED',
0009|   volumeBasis: 'UNADJUSTED',
0010|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0011|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0012| };
0013| 
0014| const DISTRIBUTION_PRICES = [
0015|   'X,2026-03-09,100,100,100,100,98,1,USD',
0016|   'X,2026-03-13,100,100,100,100,100,1,USD',
0017| ];
0018| const SPLIT_PRICES = [
0019|   'X,2026-03-05,100,100,100,100,100,1,USD',
0020|   'X,2026-03-06,100,100,100,100,100,1,USD',
0021|   'X,2026-03-09,100,100,100,100,100,1,USD',
0022|   'X,2026-03-10,50,50,50,50,50,2,USD',
0023|   'X,2026-03-11,50,50,50,50,50,2,USD',
0024|   'X,2026-03-12,50,50,50,50,50,2,USD',
0025| ];
0026| 
0027| async function runWorker(
0028|   requestId: string, actions: string[], prices = DISTRIBUTION_PRICES,
0029|   category: AuditFinding['category'] = 'DISTRIBUTION',
0030| ): Promise<AuditFinding[]> {
0031|   const encoder = new TextEncoder();
0032|   const request: WorkerRequest = {
0033|     type: 'AUDIT',
0034|     requestId,
0035|     config: INCLUDES,
0036|     files: [
0037|       {
0038|         role: 'prices',
0039|         fileName: 'prices.csv',
0040|         bytes: encoder.encode([
0041|           'symbol,date,open,high,low,close,adj_close,volume,currency',
0042|           ...prices,
0043|         ].join('\n')).buffer,
0044|       },
0045|       {
0046|         role: 'actions',
0047|         fileName: 'actions.csv',
0048|         bytes: encoder.encode([
0049|           'symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
0050|           ...actions,
0051|         ].join('\n')).buffer,
0052|       },
0053|     ],
0054|   };
0055|   const responses: WorkerResponse[] = [];
0056|   await handleAuditRequest(request, (response) => responses.push(response));
0057|   const result = responses.find((response) => response.type === 'RESULT');
0058|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0059|   return result.report.findings.filter((finding) => finding.category === category);
0060| }
0061| 
0062| describe('fix7-1 distribution evidence', () => {
0063|   it('withholds the derived ordinary amount and contradiction for a single mixed-currency group', async () => {
0064|     const [finding] = await runWorker('fix7-single-currency-conflict', [
0065|       'X,2026-03-10,cash_dividend,2,,,USD',
0066|       'X,2026-03-10,capital_gain_distribution,3,,,EUR',
0067|     ]);
0068|     expect(finding!.status).toBe('INDETERMINATE');
0069|     expect(finding!.hypothesis).toContain('ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
0070|     expect(finding!.hypothesis).not.toMatch(/ordinary\s+-?\d|total-distribution expectation/);
0071|     const record = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.ACTION_RECORD')!;
0072|     expect(record.observed).toBe(
0073|       'cashDividend=2, ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), '
0074|       + 'actions:actions.csv:3 (EUR)), capitalGain=3, returnOfCapital=0, unknown=0',
0075|     );
0076|     expect(record.explanation).toContain('the ordinary amount cannot be derived by subtraction');
0077|     expect(finding!.counterEvidence.map((item) => item.formulaId))
0078|       .not.toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
0079|   });
0080| 
0081|   it('retains D but withholds the multiplier for an internally comparable group in a currency conflict', async () => {
0082|     const [finding] = await runWorker('fix7-joint-currency-conflict', [
0083|       'X,2026-03-10,cash_dividend,2,,,USD',
0084|       'X,2026-03-10,capital_gain_distribution,3,,,EUR',
0085|       'X,2026-03-11,cash_dividend,4,,,USD',
0086|     ]);
0087|     const joint = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
0088|     expect(joint.observed).toBe('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown');
0089|     expect(joint.explanation).toContain('Conflicting currencies prevent comparing amounts with prices.');
0090|     expect(joint.explanation).not.toContain('multiplied together and compared once');
0091|   });
0092| 
0093|   it('retains a genuine zero and compares the single product for a complete joint interval', async () => {
0094|     const [finding] = await runWorker('fix7-joint-zero', [
0095|       'X,2026-03-10,cash_dividend,2,,,USD',
0096|       'X,2026-03-11,cash_dividend,3,,,USD',
0097|       'X,2026-03-11,capital_gain_distribution,3,,,USD',
0098|       'X,2026-03-12,return_of_capital,1,,,USD',
0099|     ]);
0100|     const joint = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
0101|     expect(joint.observed).toBe(
0102|       '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=3, multiplier=0.97; 2026-03-12: D=0, multiplier=1',
0103|     );
0104|     expect(joint.explanation).toContain('multiplied together and compared once');
0105|   });
0106| 
0107|   it('preserves complete D and proves negative ordinary on a separate date when only ROC rows drop', async () => {
0108|     const findings = await runWorker('fix7-joint-roc', [
0109|       'X,2026-03-10,cash_dividend,2,,,USD',
0110|       'X,2026-03-10,return_of_capital,-1,,,USD',
0111|       'X,2026-03-11,cash_dividend,2,,,USD',
0112|       'X,2026-03-11,capital_gain_distribution,3,,,USD',
0113|       'X,2026-03-11,return_of_capital,-1,,,USD',
0114|     ]);
0115|     const negative = findings.find((finding) => finding.eventDate === '2026-03-11')!;
0116|     expect(negative.status).toBe('INDETERMINATE');
0117|     expect(negative.missingEvidence.join('\n')).not.toContain('Consistency with the INCLUDES_CAPITAL_GAINS');
0118|     expect(negative.counterEvidence.find((item) => item.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')?.observed)
0119|       .toContain('derivedOrdinary=-1');
0120|     const joint = negative.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
0121|     expect(joint.observed).toBe('2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown');
0122|     expect(joint.explanation).toContain('The INCLUDES_CAPITAL_GAINS theory is negated for ex-date 2026-03-11');
0123|     expect(joint.explanation).not.toContain('marked ex-date amounts are unknown');
0124|     expect(joint.explanation).not.toContain('multiplied together and compared once');
0125|   });
0126| 
0127|   it('still proves a same-currency negative ordinary amount', async () => {
0128|     const [finding] = await runWorker('fix7-negative-control', [
0129|       'X,2026-03-10,cash_dividend,2,,,USD',
0130|       'X,2026-03-10,capital_gain_distribution,3,,,USD',
0131|     ]);
0132|     expect(finding!.status).toBe('INDETERMINATE');
0133|     expect(finding!.counterEvidence.find((item) => item.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')?.observed)
0134|       .toBe('cashDividend=2, capitalGain=3, derivedOrdinary=-1');
0135|   });
0136| 
0137|   it('reports every applicable joint blocker without suppressing an internally comparable contradiction', async () => {
0138|     const findings = await runWorker('fix7-joint-blockers', [
0139|       'X,2026-03-10,cash_dividend,-1,,,USD',
0140|       'X,2026-03-11,cash_dividend,2,,,USD',
0141|       'X,2026-03-11,capital_gain_distribution,3,,,USD',
0142|       'X,2026-03-12,cash_dividend,4,,,EUR',
0143|     ]);
0144|     const negative = findings.find((finding) => finding.eventDate === '2026-03-11')!;
0145|     expect(negative.counterEvidence.map((item) => item.formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
0146|     const joint = negative.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
0147|     expect(joint.observed).toBe(
0148|       '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown; '
0149|       + '2026-03-12: D=4, multiplier=unknown',
0150|     );
0151|     expect(joint.explanation).toContain('The joint comparison cannot be completed because the marked ex-date amounts are unknown.');
0152|     expect(joint.explanation).toContain('The references include dropped records that may add amounts.');
0153|     expect(joint.explanation).toContain('Conflicting currencies prevent comparing amounts with prices.');
0154|     expect(joint.explanation).toContain('The INCLUDES_CAPITAL_GAINS theory is negated for ex-date 2026-03-11');
0155|     expect(joint.explanation).not.toContain('multiplied together and compared once');
0156|   });
0157| 
0158|   it.each([
0159|     { droppedType: 'cash_dividend', unknownTotal: 'the cash total is unknown' },
0160|     { droppedType: 'capital_gain_distribution', unknownTotal: 'the capital-gain total is unknown' },
0161|     { droppedType: 'mistyped', unknownTotal: 'the cash and capital-gain totals are unknown' },
0162|   ])('attributes unknown totals to a dropped $droppedType row', async ({ droppedType, unknownTotal }) => {
0163|     const [finding] = await runWorker(`fix7-dropped-${droppedType}`, [
0164|       'X,2026-03-10,cash_dividend,2,,,USD',
0165|       'X,2026-03-10,capital_gain_distribution,3,,,USD',
0166|       `X,2026-03-10,${droppedType},-1,,,USD`,
0167|     ]);
0168|     const reason = finding!.missingEvidence.find((text) => text.startsWith('Consistency with the INCLUDES_CAPITAL_GAINS'));
0169|     expect(reason).toContain(unknownTotal);
0170|     expect(reason).not.toContain('a usable record is missing its cash amount');
0171|     expect(finding!.counterEvidence.map((item) => item.formulaId))
0172|       .not.toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
0173|   });
0174| });
0175| 
0176| describe('fix7-2 distribution evidence scope', () => {
0177|   it.each([
0178|     { droppedType: 'return_of_capital', rocQualified: true, hypothesisQualified: false },
0179|     { droppedType: 'cash_dividend', rocQualified: false, hypothesisQualified: true },
0180|   ])('qualifies only the affected amounts with a same-date dropped $droppedType row', async ({
0181|     droppedType, rocQualified, hypothesisQualified,
0182|   }) => {
0183|     const [finding] = await runWorker(`fix7-same-date-${droppedType}`, [
0184|       'X,2026-03-10,cash_dividend,2,,,USD',
0185|       'X,2026-03-10,return_of_capital,1,,,USD',
0186|       `X,2026-03-10,${droppedType},bad,,,USD`,
0187|     ]);
0188|     const record = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.ACTION_RECORD')!;
0189|     const roc = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.RETURN_OF_CAPITAL')!;
0190|     const qualifier = 'dropped rows may add unknown amounts';
0191|     expect(record.observed).toContain(qualifier);
0192|     expect(record.explanation).toContain(qualifier);
0193|     expect(roc.explanation.includes(qualifier)).toBe(rocQualified);
0194|     expect(finding!.hypothesis.includes(qualifier)).toBe(hypothesisQualified);
0195|   });
0196| 
0197|   it('names the observation interval when a dropped record leaves a different ex-date incomplete', async () => {
0198|     const [finding] = await runWorker('fix7-interval-total', [
0199|       'X,2026-03-10,cash_dividend,2,,,USD',
0200|       'X,2026-03-11,cash_dividend,bad,,,USD',
0201|     ]);
0202|     expect(finding!.eventDate).toBe('2026-03-10');
0203|     const dropped = finding!.counterEvidence.find((item) => item.formulaId === 'DIST.DROPPED_ACTION')!;
0204|     expect(dropped.explanation).toContain('the total distribution amount across the observation interval is unknown');
0205|     expect(finding!.missingEvidence.join(' ')).toContain('the dropped cash record dated 2026-03-11 belongs to another ex-date');
0206|   });
0207| 
0208|   it.each([
0209|     { firstType: 'cash_dividend', initial: 'Dropped' },
0210|     { firstType: 'mistyped', initial: 'dropped' },
0211|   ])('uses plural clauses for multiple other-date rows with a $firstType lead', async ({ firstType, initial }) => {
0212|     const [finding] = await runWorker(`fix7-plural-${firstType}`, [
0213|       `X,2026-03-10,${firstType},bad,,,USD`,
0214|       ',2026-03-11,cash_dividend,bad,,,USD',
0215|       ',2026-03-11,capital_gain_distribution,bad,,,USD',
0216|       'X,2026-03-11,mistyped,2,,,USD',
0217|       'X,2026-03-11,mistyped,3,,,USD',
0218|     ]);
0219|     const record = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.ACTION_RECORD')!;
0220|     expect(record.explanation).toContain(
0221|       `${initial} cash-type records reliably dated 2026-03-11 (actions:actions.csv:3, actions:actions.csv:4) `
0222|       + 'are not records for 2026-03-10, although whether they belong to this symbol cannot be proven',
0223|     );
0224|     expect(record.explanation).toContain(
0225|       `${initial} rows reliably dated 2026-03-11 (actions:actions.csv:5, actions:actions.csv:6) `
0226|       + 'have unknown type and are not records for 2026-03-10',
0227|     );
0228|   });
0229| });
0230| 
0231| describe('fix7-2 split evidence scope', () => {
0232|   it.each([
0233|     { kind: 'recorded', actions: ['X,2026-03-10,stock_split,,2,1,USD'] },
0234|     { kind: 'hypothesized', actions: [] },
0235|   ])('uses conditional median wording for a $kind split with a possibly in-window price row', async ({ kind, actions }) => {
0236|     const [finding] = await runWorker(`fix7-possible-price-${kind}`, [
0237|       ...actions, 'X,2026-03-09,stock_split,,-2,1,USD',
0238|     ], [...SPLIT_PRICES, ',2026-03-06,100,100,100,bad,100,1,USD'], 'SPLIT');
0239|     const dropped = finding!.counterEvidence.find((item) => item.formulaId === 'SPLIT.DROPPED_ROWS')!;
0240|     expect(dropped.explanation).toContain('may fall in the judged window');
0241|     expect(dropped.explanation).toContain('window medians may rest on incomplete input');
0242|     expect(dropped.explanation).not.toContain('window medians were computed from incomplete input');
0243|     expect(dropped.explanation).toContain('The corporate-action input for the window is incomplete.');
0244|     expect(finding!.missingEvidence.join(' ')).toContain('The window price input may be incomplete.');
0245|   });
0246| 
0247|   it('scopes off-date existence evidence to rows with unresolved symbol attribution', async () => {
0248|     const [finding] = await runWorker('fix7-off-date-unknown-type', [
0249|       ',2026-03-06,stock_split,,-2,1,USD',
0250|       'X,2026-03-09,mistyped,2,,,USD',
0251|     ], SPLIT_PRICES, 'SPLIT');
0252|     const unknown = finding!.counterEvidence.find((item) =>
0253|       item.formulaId === 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN')!;
0254|     const offDate = finding!.counterEvidence.find((item) =>
0255|       item.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION')!;
0256|     const dropped = finding!.counterEvidence.find((item) => item.formulaId === 'SPLIT.DROPPED_ROWS')!;
0257|     expect(unknown.observed).toContain('no split record for the event date');
0258|     expect(unknown.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
0259|     for (const text of [finding!.hypothesis, unknown.explanation, finding!.missingEvidence[0]]) {
0260|       expect(text).toContain('reliably dated 2026-03-06');
0261|       expect(text).not.toContain('2026-03-09');
0262|     }
0263|     expect(offDate.explanation).toContain('has a date inside the judged window range');
0264|     expect(offDate.explanation).toContain(
0265|       'dated 2026-03-09 (actions:actions.csv:3) has unknown type and falls in the judged window',
0266|     );
0267|     expect(dropped.explanation).toContain('The corporate-action input for the window is incomplete.');
0268|     expect(dropped.explanation).not.toContain('window medians');
0269|     expect(finding!.missingEvidence.join(' ')).not.toContain('window price input');
0270|   });
0271| });
````

## tests/unit/fix8-regressions.test.ts (part 1/2)
SHA-256: 69f87f70fe409638505707236712277b9bec74bae4748bc2db5e811b3baa3aaa
Bytes: 20019
Lines: 395
Part: 1/2, lines 1-149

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
0073| function evidence(finding: AuditFinding, formulaId: string) {
0074|   return [...finding.supportingEvidence, ...finding.counterEvidence].find((item) => item.formulaId === formulaId);
0075| }
0076| 
0077| function expectWithheldMultiplier(finding: AuditFinding) {
0078|   expect(finding.hypothesis).not.toContain('total-distribution expectation');
0079|   expect(evidence(finding, 'DIST.MULTIPLIER_MATCH')).toBeUndefined();
0080|   expect(evidence(finding, 'DIST.MULTIPLIER_MISMATCH')).toBeUndefined();
0081| }
0082| 
0083| describe('fix8-1 distribution currency basis', () => {
0084|   it.each([
0085|     { cash: 2, gain: 3, direction: 'contradiction' },
0086|     { cash: 2, gain: 1, direction: 'CONSISTENT' },
0087|     { cash: 4, gain: 1, direction: 'CONFIRMED_INCONSISTENCY' },
0088|   ])('withholds $direction with an undeclared cash participant', async ({ cash, gain }) => {
0089|     const finding = await findingFor([
0090|       `X,2026-03-10,cash_dividend,${cash},,,`,
0091|       `X,2026-03-10,capital_gain_distribution,${gain},,,EUR`,
0092|     ]);
0093| 
0094|     expect(finding.status).toBe('INDETERMINATE');
0095|     expect(evidence(finding, 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBeUndefined();
0096|     expectWithheldMultiplier(finding);
0097|     const reason = 'not computable (currency not declared for actions:actions.csv:2)';
0098|     const record = evidence(finding, 'DIST.ACTION_RECORD');
0099|     expect(record?.observed).toContain(`cashDividend=undeclared ${cash}, ordinary=${reason}`);
0100|     expect(record?.explanation).toMatch(/actions:actions\.csv:2.*common pricing basis cannot be proven.*the ordinary amount cannot be derived by subtraction/);
0101|     expect(finding.hypothesis).toContain(`ordinary ${reason}`);
0102|     expect(finding.missingEvidence.join(' ')).toMatch(/amount row actions:actions\.csv:2.*common pricing basis/);
0103|   });
0104| 
0105|   it.each([
0106|     { basis: 'all undeclared', currency: '' },
0107|     { basis: 'declared consistent', currency: 'EUR' },
0108|   ])('can confirm a match on the $basis basis', async ({ currency }) => {
0109|     const finding = await findingFor([
0110|       `X,2026-03-10,cash_dividend,2,,,${currency}`,
0111|       `X,2026-03-10,capital_gain_distribution,1,,,${currency}`,
0112|     ], distributionPrices(currency));
0113| 
0114|     expect(finding.status).toBe('CONSISTENT');
0115|     expect(finding.hypothesis).toContain('total-distribution expectation 0.98 (ordinary 1, capital gain 1)');
0116|     expect(evidence(finding, 'DIST.ACTION_RECORD')?.observed).toBe(
0117|       'cashDividend=2, ordinary=1, capitalGain=1, returnOfCapital=0, unknown=0',
0118|     );
0119|     expect(evidence(finding, 'DIST.MULTIPLIER_MATCH')).toMatchObject({ observed: '0.98', expected: '0.98' });
0120|   });
0121| 
0122|   it.each([
0123|     { field: 'cashDividend', category: 'cash_dividend' },
0124|     { field: 'returnOfCapital', category: 'return_of_capital' },
0125|     { field: 'capitalGain', category: 'capital_gain_distribution' },
0126|     { field: 'unknown', category: 'unknown_cash_distribution' },
0127|   ])('shows a currency breakdown for mixed $category amounts', async ({ field, category }) => {
0128|     const finding = await findingFor([
0129|       `X,2026-03-10,${category},2,,,USD`,
0130|       `X,2026-03-10,${category},3,,,EUR`,
0131|     ], distributionPrices('USD'), 'DISTRIBUTION', 'ORDINARY_ONLY');
0132| 
0133|     expect(finding.status).toBe('INDETERMINATE');
0134|     expectWithheldMultiplier(finding);
0135|     const record = evidence(finding, 'DIST.ACTION_RECORD');
0136|     expect(record?.observed.split(', ')).toContain(`${field}=EUR 3 + USD 2`);
0137|     expect(record?.observed).not.toContain(`${field}=5`);
0138|     if (field === 'cashDividend') {
0139|       expect(record?.observed).toContain('ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
0140|       expect(finding.hypothesis).toContain('ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
0141|     }
0142|     if (field === 'returnOfCapital') {
0143|       expect(evidence(finding, 'DIST.RETURN_OF_CAPITAL')?.observed).toBe('EUR 3 + USD 2');
0144|     }
0145|     if (field === 'capitalGain') {
0146|       expect(finding.hypothesis).toContain('capital gain EUR 3 + USD 2');
0147|     }
0148|   });
0149| 
````

