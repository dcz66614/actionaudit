## tests/unit/repro-r5-astra.test.ts (part 2/2)
SHA-256: 5a87d0f75c8fe481016f2bcc61d68f4ad47966408cde6825cd741c291a0e48f1
Bytes: 9465
Lines: 203
Part: 2/2, lines 46-203

````text
0046| 
0047| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0048|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0049| 
0050| function splitPrices(postClose = 50, extra: string[] = []): string {
0051|   const rows = [PRICE_HEADER];
0052|   for (const s of ['X', 'Y']) {
0053|     rows.push(
0054|       `${s},2026-03-03,100,100,100,100,100,1`,
0055|       `${s},2026-03-04,100,100,100,100,100,1`,
0056|       `${s},2026-03-05,100,100,100,100,100,1`,
0057|       `${s},2026-03-06,100,100,100,100,100,1`,
0058|       `${s},2026-03-09,100,100,100,100,100,1`,
0059|       `${s},2026-03-10,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0060|       `${s},2026-03-11,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0061|       `${s},2026-03-12,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0062|       `${s},2026-03-13,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0063|       `${s},2026-03-16,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0064|     );
0065|   }
0066|   return [...rows, ...extra].join('\n');
0067| }
0068| 
0069| describe('L-01 window-scoped dropped split record stated as event-date record', () => {
0070|   it('a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10', async () => {
0071|     const report = await runWorker('l01', [
0072|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50) },
0073|       {
0074|         role: 'actions', fileName: 'actions.csv',
0075|         text: [ACTION_HEADER, 'X,2026-03-09,stock_split,,-2,1'].join('\n'),
0076|       },
0077|     ]);
0078|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0079|     expect(finding.status).toBe('SUSPECTED_ANOMALY');
0080|     const allText = JSON.stringify(finding);
0081|     // The only dropped split record is dated 2026-03-09; existence
0082|     // at 2026-03-10 must not be stated as provided-but-dropped.
0083|     expect(allText).not.toContain('declares a split at this date, but it was dropped');
0084|     expect(finding.hypothesis).not.toContain('provided but dropped');
0085|   });
0086| });
0087| 
0088| describe('L-02 type-reliable but attribution-unreliable cash row proves date cash identity', () => {
0089|   const distPrices = [PRICE_HEADER,
0090|     'X,2026-03-09,100,100,100,100,100,1',
0091|     'X,2026-03-10,100,100,100,100,102,1'].join('\n');
0092| 
0093|   it('A: mistyped certain row + wrong-date cash row must not assert cash records for the ex-date', async () => {
0094|     const report = await runWorker('l02a', [
0095|       { role: 'prices', fileName: 'prices.csv', text: distPrices },
0096|       {
0097|         role: 'actions', fileName: 'actions.csv',
0098|         text: [ACTION_HEADER,
0099|           'X,2026-03-10,mistyped,2,,',
0100|           'X,wrong,cash_dividend,2,,'].join('\n'),
0101|       },
0102|     ]);
0103|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0104|     expect(finding.status).toBe('INDETERMINATE');
0105|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0106|     // No row proves cash-type at 2026-03-10 simultaneously.
0107|     expect(record.explanation).not.toContain('cash distribution record for 2026-03-10 was dropped');
0108|     expect(record.explanation).toContain('cannot be determined');
0109|   });
0110| 
0111|   it('B: certain cash dropped + wrong-date cash row must not cite the latter as a record for the ex-date', async () => {
0112|     const report = await runWorker('l02b', [
0113|       { role: 'prices', fileName: 'prices.csv', text: distPrices },
0114|       {
0115|         role: 'actions', fileName: 'actions.csv',
0116|         text: [ACTION_HEADER,
0117|           'X,2026-03-10,cash_dividend,bad,,',
0118|           'X,wrong,cash_dividend,2,,'].join('\n'),
0119|       },
0120|     ]);
0121|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0122|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0123|     const citesRow3 = record.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 3);
0124|     const qualifies = record.explanation.includes('attribution unknown')
0125|       || record.explanation.includes('may also');
0126|     expect(citesRow3 && !qualifies).toBe(false);
0127|   });
0128| });
0129| 
0130| describe('L-03 cross-file same row number in mixed coverage wording', () => {
0131|   it('row lists must distinguish files when physical row numbers collide', async () => {
0132|     const priceRows = [PRICE_HEADER,
0133|       'X,2026-03-03,100,100,100,100,100,1',
0134|       'X,2026-03-04,100,100,100,100,100,1',
0135|       'X,2026-03-05,100,100,100,100,100,1',
0136|       'X,2026-03-06,100,100,100,100,100,1',
0137|       'X,2026-03-10,50,50,50,50,50,bad',
0138|       'X,2026-03-11,50,50,50,50,50,2',
0139|       'X,2026-03-12,50,50,50,50,50,2',
0140|       'X,2026-03-13,50,50,50,50,50,2',
0141|       'X,2026-03-16,50,50,50,50,50,2',
0142|       'Y,2026-03-03,100,100,100,100,100,1',
0143|       'Y,2026-03-04,100,100,100,100,100,1',
0144|       'Y,2026-03-05,100,100,100,100,100,1',
0145|       'Y,2026-03-06,100,100,100,100,100,1',
0146|       'Y,2026-03-09,100,100,100,100,100,1',
0147|       'Y,2026-03-10,50,50,50,50,50,2',
0148|       'Y,2026-03-11,50,50,50,50,50,2',
0149|       'Y,2026-03-12,50,50,50,50,50,2',
0150|       'Y,2026-03-13,50,50,50,50,50,2',
0151|       'Y,2026-03-16,50,50,50,50,50,2'];
0152|     const actionRows = [ACTION_HEADER,
0153|       'Z1,2026-01-05,cash_dividend,1,,',
0154|       'Z2,2026-01-05,cash_dividend,1,,',
0155|       'Z3,2026-01-05,cash_dividend,1,,',
0156|       'Z4,2026-01-05,cash_dividend,1,,',
0157|       ',2026-03-10,stock_split,,2,1',
0158|       'X,2026-03-10,stock_split,,2,1',
0159|       'Y,2026-03-10,stock_split,,2,1'];
0160|     const report = await runWorker('l03', [
0161|       { role: 'prices', fileName: 'p', text: priceRows.join('\n') },
0162|       { role: 'actions', fileName: 'a', text: actionRows.join('\n') },
0163|     ]);
0164|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0165|     const droppedEvidence = finding.counterEvidence.find((e) => e.formulaId === 'SPLIT.DROPPED_ROWS')!;
0166|     expect(droppedEvidence.explanation).toContain('fall in the judged window');
0167|     expect(droppedEvidence.explanation).toContain('may fall in the judged window');
0168|     const mentionsFiles = droppedEvidence.explanation.includes('prices:p')
0169|       || droppedEvidence.explanation.includes('actions:a');
0170|     expect(mentionsFiles).toBe(true);
0171|   });
0172| });
0173| 
0174| describe('L-04 header rejection combined with row-limit overflow caps count silently', () => {
0175|   it('multi-layer actions beyond the limit must report all encountered records or disclose the cap', () => {
0176|     const rows = [ACTION_HEADER, ACTION_HEADER];
0177|     for (let i = 0; i < 10003; i += 1) rows.push('X,2026-03-10,cash_dividend,2,,');
0178|     const parsed = parseActionsCsv(rows.join('\n'), 'actions:a');
0179|     expect(parsed.unavailableCode).toBe('MULTI_LAYER_HEADER');
0180|     // 10004 data records encountered (the duplicate header line
0181|     // plus 10003 cash records; the header itself is excluded by
0182|     // the rowCount contract, matching coordinator Q9's count).
0183|     // Only a row-limit rejection may cap at limit+1, with
0184|     // disclosure; the pre-fix capped value was 10001.
0185|     // (Fix-5 migration note: the round-5 original asserted 10005,
0186|     // counting the header line as a data record; corrected to the
0187|     // contract count without weakening the defect assertion.)
0188|     expect(parsed.dataRowCount).toBe(10004);
0189|   });
0190| });
0191| 
0192| describe('L-05 actions file not provided stated as definite no-record', () => {
0193|   it('no actions file must not produce the absent-tier definite wording', async () => {
0194|     const report = await runWorker('l05', [
0195|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50) },
0196|     ]);
0197|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0198|     expect(finding.status).toBe('SUSPECTED_ANOMALY');
0199|     const allText = JSON.stringify(finding);
0200|     expect(allText).not.toContain('No corporate action record declares a split at this date');
0201|     expect(allText).not.toContain('is missing');
0202|   });
0203| });
````

## tests/unit/repro-r5-coordinator.test.ts
SHA-256: eee78980d06dde0fb63b29baf61924582b49ba590faf6bb687baad3f5103cedf
Bytes: 16846
Lines: 355

````text
0001| // T013 round 5: coordinator probes for the fix-4 alignment
0002| // provability contract and five-tier record evidence. Assertions
0003| // state spec-correct behaviour; a failing assertion reproduces a
0004| // defect through the real Worker pipeline (or the parse API).
0005| import { describe, expect, it } from 'vitest';
0006| import {
0007|   DEFAULT_AUDIT_CONFIG,
0008|   type AuditConfig, type AuditReport,
0009| } from '../../src/core/types';
0010| import { handleAuditRequest } from '../../src/worker/audit.worker';
0011| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0012| import { parsePricesCsv } from '../../src/io/csv';
0013| 
0014| const DECLARED: AuditConfig = {
0015|   ...DEFAULT_AUDIT_CONFIG,
0016|   priceBasis: 'UNADJUSTED',
0017|   volumeBasis: 'UNADJUSTED',
0018|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0019|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0020| };
0021| 
0022| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0023| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0024| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0025| 
0026| function bytes(text: string): ArrayBuffer {
0027|   const encoded = new TextEncoder().encode(text);
0028|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0029| }
0030| 
0031| async function runWorker(
0032|   requestId: string,
0033|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0034| ): Promise<AuditReport> {
0035|   const responses: WorkerResponse[] = [];
0036|   const request: WorkerRequest = {
0037|     type: 'AUDIT',
0038|     requestId,
0039|     config: DECLARED,
0040|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0041|   };
0042|   await handleAuditRequest(request, (r) => responses.push(r));
0043|   const result = responses.find((r) => r.type === 'RESULT');
0044|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0045|   return result.report;
0046| }
0047| 
0048| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0049|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0050| 
0051| const statuses = (report: AuditReport, category: string, symbol?: string) =>
0052|   byCategory(report, category, symbol).map((f) => f.status);
0053| 
0054| function splitPrices(postClose = 50, extra: string[] = []): string {
0055|   const rows = [PRICE_HEADER];
0056|   for (const s of ['X', 'Y']) {
0057|     rows.push(
0058|       `${s},2026-03-03,100,100,100,100,100,1`,
0059|       `${s},2026-03-04,100,100,100,100,100,1`,
0060|       `${s},2026-03-05,100,100,100,100,100,1`,
0061|       `${s},2026-03-06,100,100,100,100,100,1`,
0062|       `${s},2026-03-09,100,100,100,100,100,1`,
0063|       `${s},2026-03-10,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0064|       `${s},2026-03-11,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0065|       `${s},2026-03-12,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0066|       `${s},2026-03-13,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0067|       `${s},2026-03-16,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0068|     );
0069|   }
0070|   return [...rows, ...extra].join('\n');
0071| }
0072| 
0073| const SPLIT_ACTIONS = [ACTION_HEADER,
0074|   'X,2026-03-10,stock_split,,2,1',
0075|   'Y,2026-03-10,stock_split,,2,1',
0076| ].join('\n');
0077| 
0078| describe('R5 coordinator: alignment provability matrix', () => {
0079|   it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
0080|     const report = await runWorker('r5q1', [
0081|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,"2']) },
0082|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0083|     ]);
0084|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0085|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
0086|   });
0087| 
0088|   it('Q2 cells>header with quote in final present column: count unprovable, both downgrade', async () => {
0089|     const report = await runWorker('r5q2', [
0090|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,50,"2']) },
0091|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0092|     ]);
0093|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0094|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
0095|   });
0096| 
0097|   it('Q3 malformed trailing quote in volume only, cells==header: precise X downgrade', async () => {
0098|     const report = await runWorker('r5q3', [
0099|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,"2"junk']) },
0100|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0101|     ]);
0102|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0103|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
0104|   });
0105| 
0106|   it('Q4 malformed symbol quote, reliable date outside windows: no downgrade', async () => {
0107|     const report = await runWorker('r5q4', [
0108|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['"X"junk,2026-01-05,50,50,50,50,50,2']) },
0109|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0110|     ]);
0111|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['CONSISTENT']);
0112|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
0113|   });
0114| 
0115|   it('Q4b malformed symbol quote, reliable date inside windows: cross-symbol downgrade', async () => {
0116|     const report = await runWorker('r5q4b', [
0117|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['"X"junk,2026-03-10,50,50,50,50,50,2']) },
0118|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0119|     ]);
0120|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0121|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
0122|   });
0123| 
0124|   it('Q11 permuted header, quote in symbol column (last): symbol unreliable, date scopes cross-symbol', async () => {
0125|     const header = 'volume,date,open,high,low,close,adj_close,symbol';
0126|     const rows = [header];
0127|     for (const s of ['X', 'Y']) {
0128|       rows.push(
0129|         `1,2026-03-03,100,100,100,100,100,${s}`,
0130|         `1,2026-03-04,100,100,100,100,100,${s}`,
0131|         `1,2026-03-05,100,100,100,100,100,${s}`,
0132|         `1,2026-03-06,100,100,100,100,100,${s}`,
0133|         `1,2026-03-09,100,100,100,100,100,${s}`,
0134|         `2,2026-03-10,50,50,50,50,50,${s}`,
0135|         `2,2026-03-11,50,50,50,50,50,${s}`,
0136|         `2,2026-03-12,50,50,50,50,50,${s}`,
0137|         `2,2026-03-13,50,50,50,50,50,${s}`,
0138|         `2,2026-03-16,50,50,50,50,50,${s}`,
0139|       );
0140|     }
0141|     rows.push('2,2026-03-10,50,50,50,50,50,"X');
0142|     const report = await runWorker('r5q11', [
0143|       { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
0144|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0145|     ]);
0146|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0147|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
0148|   });
0149| 
0150|   it('Q12 properly quoted symbol + last-column quote: symbol reliable, X only', async () => {
0151|     const report = await runWorker('r5q12', [
0152|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['"X",2026-03-10,50,50,50,50,50,"2']) },
0153|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0154|     ]);
0155|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0156|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
0157|   });
0158| 
0159|   it('Q17 precise last-column-quote row downgrades CONFIRMED to SUSPECTED for X only', async () => {
0160|     const report = await runWorker('r5q17', [
0161|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(100, ['X,2026-03-10,50,50,50,50,50,"2']) },
0162|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0163|     ]);
0164|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['SUSPECTED_ANOMALY']);
0165|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONFIRMED_INCONSISTENCY']);
0166|   });
0167| 
0168|   it('Q18 session: last-column quote intraday row scoped to its session date and symbol', async () => {
0169|     const report = await runWorker('r5q18', [
0170|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50) },
0171|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0172|       {
0173|         role: 'intraday', fileName: 'intraday.csv',
0174|         text: [INTRA_HEADER,
0175|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0176|           'Y,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0177|           'X,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,"2'].join('\n'),
0178|       },
0179|     ]);
0180|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
0181|     expect(statuses(report, 'SESSION', 'Y')).toEqual(['CONSISTENT']);
0182|   });
0183| });
0184| 
0185| describe('R5 coordinator: five-tier evidence', () => {
0186|   const jumpPrices = (extra: string[] = []) => splitPrices(50, extra);
0187|   const jumpActions = (rows: string[]) => [ACTION_HEADER, ...rows].join('\n');
0188| 
0189|   it('Q5 dropped tier with an additional unknown row: definite no-record text absent', async () => {
0190|     const report = await runWorker('r5q5', [
0191|       { role: 'prices', fileName: 'prices.csv', text: jumpPrices() },
0192|       {
0193|         role: 'actions', fileName: 'actions.csv',
0194|         text: jumpActions(['X,2026-03-10,stock_split,,-2,1', ',2026-03-10,stock_split,,2,1']),
0195|       },
0196|     ]);
0197|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0198|     const allText = JSON.stringify(finding);
0199|     expect(allText).not.toContain('No corporate action record declares a split at this date');
0200|     expect(allText).not.toContain('is missing');
0201|     expect(finding.hypothesis).toContain('provided but dropped');
0202|   });
0203| 
0204|   it('Q6 unknown tier, symbol reliable + date unreliable split row: existence undetermined', async () => {
0205|     const report = await runWorker('r5q6', [
0206|       { role: 'prices', fileName: 'prices.csv', text: jumpPrices() },
0207|       {
0208|         role: 'actions', fileName: 'actions.csv',
0209|         text: jumpActions(['X,2026-02-30,stock_split,,2,1']),
0210|       },
0211|     ]);
0212|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0213|     const allText = JSON.stringify(finding);
0214|     expect(allText).not.toContain('No corporate action record declares a split at this date');
0215|     expect(allText).toContain('cannot be determined');
0216|   });
0217| 
0218|   it('Q13 synthetic group, mistyped type only: amounts unknown, no cash identity claim', async () => {
0219|     const report = await runWorker('r5q13', [
0220|       {
0221|         role: 'prices', fileName: 'prices.csv',
0222|         text: [PRICE_HEADER,
0223|           'X,2026-03-09,100,100,100,100,100,1',
0224|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0225|       },
0226|       {
0227|         role: 'actions', fileName: 'actions.csv',
0228|         text: [ACTION_HEADER, 'X,2026-03-10,mistyped,2,,'].join('\n'),
0229|       },
0230|     ]);
0231|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0232|     expect(finding.status).toBe('INDETERMINATE');
0233|     expect(finding.hypothesis).toContain('amounts unknown');
0234|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0235|     expect(record.observed).toContain('amounts unknown');
0236|     expect(record.explanation).not.toContain('Every cash distribution record');
0237|     expect(record.explanation).toContain('cannot be determined');
0238|   });
0239| 
0240|   it('Q7 synthetic mixed: certain cash dropped + unattributable cash dropped', async () => {
0241|     const report = await runWorker('r5q7', [
0242|       {
0243|         role: 'prices', fileName: 'prices.csv',
0244|         text: [PRICE_HEADER,
0245|           'X,2026-03-09,100,100,100,100,100,1',
0246|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0247|       },
0248|       {
0249|         role: 'actions', fileName: 'actions.csv',
0250|         text: [ACTION_HEADER,
0251|           'X,2026-03-10,cash_dividend,,,',
0252|           'X,2026-02-30,cash_dividend,2,,'].join('\n'),
0253|       },
0254|     ]);
0255|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0256|     expect(finding.status).toBe('INDETERMINATE');
0257|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0258|     expect(record.observed).toContain('amounts unknown');
0259|     // The certain row proves a cash record for 2026-03-10; the
0260|     // unattributable row (invalid date) must not be described as a
0261|     // record for that date.
0262|     expect(record.explanation).toContain('Every cash distribution record for 2026-03-10 was dropped');
0263|   });
0264| });
0265| 
0266| describe('R5 coordinator: evidence precision edges', () => {
0267|   it('Q7b synthetic branch-1 references must not present an unattributable row as a record for the ex-date', async () => {
0268|     const report = await runWorker('r5q7b', [
0269|       {
0270|         role: 'prices', fileName: 'prices.csv',
0271|         text: [PRICE_HEADER,
0272|           'X,2026-03-09,100,100,100,100,100,1',
0273|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0274|       },
0275|       {
0276|         role: 'actions', fileName: 'actions.csv',
0277|         text: [ACTION_HEADER,
0278|           'X,2026-03-10,cash_dividend,,,',
0279|           'X,2026-02-30,cash_dividend,2,,'].join('\n'),
0280|       },
0281|     ]);
0282|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0283|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0284|     // Row 3 has an invalid date: it may belong to any interval. The
0285|     // branch-1 text claims every cash record "for 2026-03-10" was
0286|     // dropped and that the references cite those records; citing
0287|     // row 3 under that claim overstates what the input proves.
0288|     const citesRow3 = record.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 3);
0289|     const qualifies = record.explanation.includes('attribution unknown')
0290|       || record.explanation.includes('may also');
0291|     expect(citesRow3 && !qualifies).toBe(false);
0292|   });
0293| 
0294|   it('Q8 mixed coverage row lists must distinguish files when row numbers collide', async () => {
0295|     const priceRows = [PRICE_HEADER];
0296|     for (const s of ['X', 'Y']) {
0297|       priceRows.push(
0298|         `${s},2026-03-03,100,100,100,100,100,1`,
0299|         `${s},2026-03-04,100,100,100,100,100,1`,
0300|         `${s},2026-03-05,100,100,100,100,100,1`,
0301|         `${s},2026-03-06,100,100,100,100,100,1`,
0302|         `${s},2026-03-09,100,100,100,100,100,1`,
0303|         `${s},2026-03-10,50,50,50,50,50,2`,
0304|         `${s},2026-03-11,50,50,50,50,50,2`,
0305|         `${s},2026-03-12,50,50,50,50,50,2`,
0306|         `${s},2026-03-13,50,50,50,50,50,2`,
0307|         `${s},2026-03-16,50,50,50,50,50,2`,
0308|       );
0309|     }
0310|     // Physical line 22: certain dropped price row for X in-window.
0311|     priceRows.push('X,2026-03-10,50,50,50,50,50,notanumber');
0312|     const actionRows = [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1', 'Y,2026-03-10,stock_split,,2,1'];
0313|     for (let i = 0; i < 18; i += 1) actionRows.push(`Z${i},2026-01-05,cash_dividend,1,,`);
0314|     // Physical line 22: possible dropped action row (symbol empty).
0315|     actionRows.push(',2026-03-10,stock_split,,2,1');
0316|     const report = await runWorker('r5q8', [
0317|       { role: 'prices', fileName: 'prices.csv', text: priceRows.join('\n') },
0318|       { role: 'actions', fileName: 'actions.csv', text: actionRows.join('\n') },
0319|     ]);
0320|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0321|     const droppedEvidence = finding.counterEvidence.find((e) => e.formulaId === 'SPLIT.DROPPED_ROWS')!;
0322|     // Both groups cite "row 22" (different files). The text must
0323|     // keep the two row-22 references distinguishable.
0324|     expect(droppedEvidence.explanation).toContain('fall in the judged window');
0325|     expect(droppedEvidence.explanation).toContain('may fall in the judged window');
0326|     const mentionsFiles = droppedEvidence.explanation.includes('prices:prices.csv')
0327|       || droppedEvidence.explanation.includes('actions:actions.csv');
0328|     expect(mentionsFiles).toBe(true);
0329|   });
0330| });
0331| 
0332| describe('R5 coordinator: rowCount reconciliation', () => {
0333|   it('Q14 usable file with swallowed lines: rowCount == parsed + dropped', () => {
0334|     const text = [PRICE_HEADER,
0335|       'X,2026-03-09,100,100,100,100,100,1',
0336|       'X,2026-03-10,50,50,50,50,50,"2',
0337|       'X,2026-03-11,50,50,50,50,50,2',
0338|       'X,2026-03-12,50,50,50,50,50,2'].join('\n');
0339|     const parsed = parsePricesCsv(text, 'prices:prices.csv');
0340|     expect(parsed.dataRowCount).toBe(parsed.rows.length + parsed.droppedRows.length);
0341|     expect(parsed.dataRowCount).toBe(4);
0342|   });
0343| 
0344|   it('Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped', () => {
0345|     const rows = [PRICE_HEADER, 'symbol,date,open,high,low,close,adj_close,volume'];
0346|     for (let i = 0; i < 100001; i += 1) rows.push('X,2026-03-09,100,100,100,100,100,1');
0347|     const parsed = parsePricesCsv(rows.join('\n'), 'prices:prices.csv');
0348|     expect(parsed.unavailableCode).toBe('MULTI_LAYER_HEADER');
0349|     // Contract (types.ts / DATA_DICTIONARY): only a row-limit
0350|     // rejection caps the encountered count at limit+1. A
0351|     // multi-layer rejection must report every encountered record,
0352|     // or state the cap; 100002 records were encountered.
0353|     expect(parsed.dataRowCount).toBe(100002);
0354|   });
0355| });
````

## tests/unit/repro-r6-astra.test.ts
SHA-256: 9d4e047e7fa8dfb9570f6f72a90c38a3cb82f9b46de535493986593ca84d45dc
Bytes: 13571
Lines: 309

````text
0001| // T013 round 6: coordinator reproductions of Astra findings
0002| // J-01..J-05 (05_code_review/astra_final_round6.md). Assertions
0003| // state spec-correct behaviour; a failing assertion reproduces
0004| // the defect through the real Worker pipeline.
0005| import { describe, expect, it } from 'vitest';
0006| import {
0007|   DEFAULT_AUDIT_CONFIG,
0008|   type AuditConfig, type AuditReport,
0009| } from '../../src/core/types';
0010| import { handleAuditRequest } from '../../src/worker/audit.worker';
0011| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0012| 
0013| const DECLARED: AuditConfig = {
0014|   ...DEFAULT_AUDIT_CONFIG,
0015|   priceBasis: 'UNADJUSTED',
0016|   volumeBasis: 'UNADJUSTED',
0017|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0018|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0019| };
0020| 
0021| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0022| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0023| 
0024| function bytes(text: string): ArrayBuffer {
0025|   const encoded = new TextEncoder().encode(text);
0026|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0027| }
0028| 
0029| async function runWorker(
0030|   requestId: string,
0031|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0032|   config: AuditConfig = DECLARED,
0033| ): Promise<AuditReport> {
0034|   const responses: WorkerResponse[] = [];
0035|   const request: WorkerRequest = {
0036|     type: 'AUDIT',
0037|     requestId,
0038|     config,
0039|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0040|   };
0041|   await handleAuditRequest(request, (r) => responses.push(r));
0042|   const result = responses.find((r) => r.type === 'RESULT');
0043|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0044|   return result.report;
0045| }
0046| 
0047| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0048|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0049| 
0050| function splitPrices(): string {
0051|   const rows = [PRICE_HEADER];
0052|   for (const s of ['X', 'Y']) {
0053|     rows.push(
0054|       `${s},2026-03-03,100,100,100,100,100,1`,
0055|       `${s},2026-03-04,100,100,100,100,100,1`,
0056|       `${s},2026-03-05,100,100,100,100,100,1`,
0057|       `${s},2026-03-06,100,100,100,100,100,1`,
0058|       `${s},2026-03-09,100,100,100,100,100,1`,
0059|       `${s},2026-03-10,50,50,50,50,50,2`,
0060|       `${s},2026-03-11,50,50,50,50,50,2`,
0061|       `${s},2026-03-12,50,50,50,50,50,2`,
0062|       `${s},2026-03-13,50,50,50,50,50,2`,
0063|       `${s},2026-03-16,50,50,50,50,50,2`,
0064|     );
0065|   }
0066|   return rows.join('\n');
0067| }
0068| 
0069| const JOINT_PRICES = [PRICE_HEADER,
0070|   'X,2026-03-09,100,100,100,100,100,1',
0071|   'X,2026-03-12,50,50,50,50,50,2'].join('\n');
0072| 
0073| describe('J-01 reliably other-dated cash row described as attribution unknown', () => {
0074|   it('A: mistyped 03-10 + certain cash 03-11 — 03-10 text must not call the 03-11 row unprovable', async () => {
0075|     const report = await runWorker('j01a', [
0076|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0077|       {
0078|         role: 'actions', fileName: 'actions.csv',
0079|         text: [ACTION_HEADER,
0080|           'X,2026-03-10,mistyped,2,,',
0081|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
0082|       },
0083|     ]);
0084|     const march10 = byCategory(report, 'DISTRIBUTION', 'X')
0085|       .find((f) => f.eventDate === '2026-03-10')!;
0086|     expect(march10.status).toBe('INDETERMINATE');
0087|     const record = march10.supportingEvidence
0088|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0089|     expect(record.explanation).not.toContain('their symbol or date cannot be proven');
0090|     expect(record.explanation).not.toContain('unreliable attribution');
0091|   });
0092| 
0093|   it('B: certain cash both days — neither finding may say the other-date row may involve its date', async () => {
0094|     const report = await runWorker('j01b', [
0095|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0096|       {
0097|         role: 'actions', fileName: 'actions.csv',
0098|         text: [ACTION_HEADER,
0099|           'X,2026-03-10,cash_dividend,bad,,',
0100|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
0101|       },
0102|     ]);
0103|     for (const [date, other] of [['2026-03-10', '2026-03-11'], ['2026-03-11', '2026-03-10']] as const) {
0104|       const finding = byCategory(report, 'DISTRIBUTION', 'X')
0105|         .find((f) => f.eventDate === date)!;
0106|       const record = finding.supportingEvidence
0107|         .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0108|       expect(record.explanation).toContain(`Every cash distribution record for ${date} was dropped`);
0109|       expect(record.explanation).not.toContain(`may also involve ${date}`);
0110|       expect(record.explanation).not.toContain('attribution unknown');
0111|       void other;
0112|     }
0113|   });
0114| });
0115| 
0116| describe('J-02 joint-interval evidence renders unknown amounts as D=0', () => {
0117|   it('both groups amount-unknown: INTERVAL_JOINT must not present D=0 / multiplier=1 as observed', async () => {
0118|     const report = await runWorker('j02a', [
0119|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0120|       {
0121|         role: 'actions', fileName: 'actions.csv',
0122|         text: [ACTION_HEADER,
0123|           'X,2026-03-10,cash_dividend,bad,,',
0124|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
0125|       },
0126|     ]);
0127|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0128|       .find((f) => f.eventDate === '2026-03-10')!;
0129|     expect(finding.status).toBe('INDETERMINATE');
0130|     const joint = finding.supportingEvidence
0131|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT');
0132|     if (joint !== undefined) {
0133|       expect(joint.observed).not.toContain('D=0');
0134|       expect(joint.observed).not.toContain('multiplier=1');
0135|       // The dropped rows that make the amounts unknown must be cited.
0136|       expect(joint.rowRefs.some((r) => r.file === 'actions:actions.csv')).toBe(true);
0137|     }
0138|   });
0139| 
0140|   it('one group usable, one unknown: only the usable group may show a numeric D', async () => {
0141|     const report = await runWorker('j02b', [
0142|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0143|       {
0144|         role: 'actions', fileName: 'actions.csv',
0145|         text: [ACTION_HEADER,
0146|           'X,2026-03-10,cash_dividend,2,,',
0147|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
0148|       },
0149|     ]);
0150|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0151|       .find((f) => f.eventDate === '2026-03-11')!;
0152|     const joint = finding.supportingEvidence
0153|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT');
0154|     if (joint !== undefined) {
0155|       expect(joint.observed).toContain('2026-03-10: D=2');
0156|       expect(joint.observed).not.toContain('2026-03-11: D=0');
0157|     }
0158|   });
0159| });
0160| 
0161| describe('J-03 field-semantics contradiction evidence misattributed / from missing amounts', () => {
0162|   const INCLUDES: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };
0163| 
0164|   it('A: a positive group must not carry a negative-derivation contradiction', async () => {
0165|     const report = await runWorker('j03a', [
0166|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0167|       {
0168|         role: 'actions', fileName: 'actions.csv',
0169|         text: [ACTION_HEADER,
0170|           'X,2026-03-10,cash_dividend,2,,',
0171|           'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
0172|       },
0173|     ], INCLUDES);
0174|     const march10 = byCategory(report, 'DISTRIBUTION', 'X')
0175|       .find((f) => f.eventDate === '2026-03-10')!;
0176|     const contradiction = march10.counterEvidence
0177|       .find((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION');
0178|     if (contradiction !== undefined) {
0179|       // If stated at all on this finding, it must cite the
0180|       // 2026-03-11 group that actually derives negative, with
0181|       // that group's numbers.
0182|       expect(contradiction.observed).not.toContain('derivedOrdinary=2');
0183|       expect(contradiction.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 3)).toBe(true);
0184|     }
0185|     const march11 = byCategory(report, 'DISTRIBUTION', 'X')
0186|       .find((f) => f.eventDate === '2026-03-11')!;
0187|     const own = march11.counterEvidence
0188|       .find((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')!;
0189|     expect(own.observed).toContain('derivedOrdinary=-3');
0190|   });
0191| 
0192|   it('B: a dropped cash amount must not prove a semantics contradiction', async () => {
0193|     const prices = [PRICE_HEADER,
0194|       'X,2026-03-09,100,100,100,100,100,1',
0195|       'X,2026-03-12,100,100,100,100,102,1'].join('\n');
0196|     const report = await runWorker('j03b', [
0197|       { role: 'prices', fileName: 'prices.csv', text: prices },
0198|       {
0199|         role: 'actions', fileName: 'actions.csv',
0200|         text: [ACTION_HEADER,
0201|           'X,2026-03-11,cash_dividend,bad,,',
0202|           'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
0203|       },
0204|     ], INCLUDES);
0205|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0206|     expect(finding.status).toBe('INDETERMINATE');
0207|     const contradiction = finding.counterEvidence
0208|       .find((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION');
0209|     // The cash total is unknown (its only record was dropped);
0210|     // 0 - 3 = -3 must not be presented as a proven contradiction.
0211|     expect(contradiction).toBeUndefined();
0212|   });
0213| 
0214|   it('B control: the same input with a usable cash amount of 4 derives positive and states no contradiction', async () => {
0215|     const prices = [PRICE_HEADER,
0216|       'X,2026-03-09,100,100,100,100,100,1',
0217|       'X,2026-03-12,100,100,100,100,102,1'].join('\n');
0218|     const report = await runWorker('j03c', [
0219|       { role: 'prices', fileName: 'prices.csv', text: prices },
0220|       {
0221|         role: 'actions', fileName: 'actions.csv',
0222|         text: [ACTION_HEADER,
0223|           'X,2026-03-11,cash_dividend,4,,',
0224|           'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
0225|       },
0226|     ], INCLUDES);
0227|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0228|     expect(finding.counterEvidence
0229|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
0230|   });
0231| });
0232| 
0233| describe('J-04 split unknown tier treats reliably off-date rows as event-date candidates', () => {
0234|   it('A1: symbol-unreliable split row reliably dated 03-09 must not be implied to be a 03-10 candidate', async () => {
0235|     const report = await runWorker('j04a1', [
0236|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0237|       {
0238|         role: 'actions', fileName: 'actions.csv',
0239|         text: [ACTION_HEADER, ',2026-03-09,stock_split,,-2,1'].join('\n'),
0240|       },
0241|     ]);
0242|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0243|     expect(finding.status).toBe('SUSPECTED_ANOMALY');
0244|     // The row's date is reliable and is not the event date: the
0245|     // finding must disclose the known date and must not claim
0246|     // event-date existence is undeterminable because of this row.
0247|     const text = JSON.stringify(finding);
0248|     expect(text).toContain('2026-03-09');
0249|     expect(text).not.toContain('may include a split record for this symbol');
0250|     expect(finding.hypothesis).not.toContain('whether one exists cannot be determined');
0251|   });
0252| 
0253|   it('A2: type-unreliable row reliably dated 03-09 must not support event-date undeterminability', async () => {
0254|     const report = await runWorker('j04a2', [
0255|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0256|       {
0257|         role: 'actions', fileName: 'actions.csv',
0258|         text: [ACTION_HEADER, 'X,2026-03-09,mistyped,2,,'].join('\n'),
0259|       },
0260|     ]);
0261|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0262|     const text = JSON.stringify(finding);
0263|     expect(text).toContain('2026-03-09');
0264|     expect(text).not.toContain('may include a split record for this symbol');
0265|     expect(finding.hypothesis).not.toContain('whether one exists cannot be determined');
0266|   });
0267| 
0268|   it('B: event-date unattributable row — missing evidence must distinguish usable from existing', async () => {
0269|     const report = await runWorker('j04b', [
0270|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0271|       {
0272|         role: 'actions', fileName: 'actions.csv',
0273|         text: [ACTION_HEADER, ',2026-03-10,stock_split,,2,1'].join('\n'),
0274|       },
0275|     ]);
0276|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0277|     const missing = finding.missingEvidence.join('\n');
0278|     // No usable record is a known fact; only the dropped row's
0279|     // original existence is undeterminable.
0280|     expect(missing).not.toContain('Whether a usable corporate action record exists');
0281|     expect(missing).toContain('cannot be determined');
0282|   });
0283| });
0284| 
0285| describe('J-05 mixed-type citation wording labels the whole cited set unknown-type', () => {
0286|   it('the unknown-type clause must be scoped to the type-unknown row only', async () => {
0287|     const prices = [PRICE_HEADER,
0288|       'X,2026-03-09,100,100,100,100,100,1',
0289|       'X,2026-03-10,100,100,100,100,102,1'].join('\n');
0290|     const report = await runWorker('j05', [
0291|       { role: 'prices', fileName: 'prices.csv', text: prices },
0292|       {
0293|         role: 'actions', fileName: 'actions.csv',
0294|         text: [ACTION_HEADER,
0295|           'X,2026-03-10,mistyped,2,,',
0296|           'X,wrong,cash_dividend,2,,'].join('\n'),
0297|       },
0298|     ]);
0299|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0300|     expect(finding.status).toBe('INDETERMINATE');
0301|     const record = finding.supportingEvidence
0302|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0303|     expect(record.explanation).toContain('cannot be determined');
0304|     // Row 3 is reliably cash-typed; the explanation must not
0305|     // describe the cited rows collectively as unknown-type
0306|     // without scoping to row 2.
0307|     expect(record.explanation).not.toContain('the dropped action row(s) cited have unknown type');
0308|   });
0309| });
````

## tests/unit/repro-r6-coordinator.test.ts
SHA-256: c361b96f5f24cd0b0c356cc57f2f8f3f81e719448b5a4322360df84c6b140a1d
Bytes: 20237
Lines: 446

````text
0001| // T013 round 6: coordinator probes on fix-5 evidence proof
0002| // precision, constructed independently of the round-6 Astra
0003| // output. Assertions state spec-correct behaviour; a failing
0004| // assertion reproduces a defect through the real Worker pipeline
0005| // (or the parse / core API).
0006| import { describe, expect, it } from 'vitest';
0007| import {
0008|   DEFAULT_AUDIT_CONFIG,
0009|   type AuditConfig, type AuditInput, type AuditReport,
0010| } from '../../src/core/types';
0011| import { runAudit } from '../../src/core/audit';
0012| import { serializeReport } from '../../src/io/export';
0013| import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
0014| import { handleAuditRequest } from '../../src/worker/audit.worker';
0015| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0016| 
0017| const DECLARED: AuditConfig = {
0018|   ...DEFAULT_AUDIT_CONFIG,
0019|   priceBasis: 'UNADJUSTED',
0020|   volumeBasis: 'UNADJUSTED',
0021|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0022|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0023| };
0024| 
0025| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0026| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0027| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0028| 
0029| function bytes(text: string): ArrayBuffer {
0030|   const encoded = new TextEncoder().encode(text);
0031|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0032| }
0033| 
0034| async function runWorker(
0035|   requestId: string,
0036|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0037| ): Promise<AuditReport> {
0038|   const responses: WorkerResponse[] = [];
0039|   const request: WorkerRequest = {
0040|     type: 'AUDIT',
0041|     requestId,
0042|     config: DECLARED,
0043|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0044|   };
0045|   await handleAuditRequest(request, (r) => responses.push(r));
0046|   const result = responses.find((r) => r.type === 'RESULT');
0047|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0048|   return result.report;
0049| }
0050| 
0051| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0052|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0053| 
0054| function splitPrices(): string {
0055|   const rows = [PRICE_HEADER];
0056|   for (const s of ['X', 'Y']) {
0057|     rows.push(
0058|       `${s},2026-03-03,100,100,100,100,100,1`,
0059|       `${s},2026-03-04,100,100,100,100,100,1`,
0060|       `${s},2026-03-05,100,100,100,100,100,1`,
0061|       `${s},2026-03-06,100,100,100,100,100,1`,
0062|       `${s},2026-03-09,100,100,100,100,100,1`,
0063|       `${s},2026-03-10,50,50,50,50,50,2`,
0064|       `${s},2026-03-11,50,50,50,50,50,2`,
0065|       `${s},2026-03-12,50,50,50,50,50,2`,
0066|       `${s},2026-03-13,50,50,50,50,50,2`,
0067|       `${s},2026-03-16,50,50,50,50,50,2`,
0068|     );
0069|   }
0070|   return rows.join('\n');
0071| }
0072| 
0073| describe('R6-Q1 merged two-day jump with dropped split record at the second leg', () => {
0074|   it('a split record dated at leg 2 must not be dismissed as unrelated to the combined jump', async () => {
0075|     // Combined 4:1 move over two legs (100 -> 50 -> 25). The only
0076|     // split record is dropped and dated at the second leg date.
0077|     const rows = [PRICE_HEADER];
0078|     for (const s of ['X']) {
0079|       rows.push(
0080|         `${s},2026-03-03,100,100,100,100,100,1`,
0081|         `${s},2026-03-04,100,100,100,100,100,1`,
0082|         `${s},2026-03-05,100,100,100,100,100,1`,
0083|         `${s},2026-03-06,100,100,100,100,100,1`,
0084|         `${s},2026-03-09,100,100,100,100,100,1`,
0085|         `${s},2026-03-10,50,50,50,50,50,2`,
0086|         `${s},2026-03-11,25,25,25,25,25,4`,
0087|         `${s},2026-03-12,25,25,25,25,25,4`,
0088|         `${s},2026-03-13,25,25,25,25,25,4`,
0089|         `${s},2026-03-16,25,25,25,25,25,4`,
0090|         `${s},2026-03-17,25,25,25,25,25,4`,
0091|       );
0092|     }
0093|     const report = await runWorker('r6-q1', [
0094|       { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
0095|       {
0096|         role: 'actions', fileName: 'actions.csv',
0097|         text: [ACTION_HEADER, 'X,2026-03-11,stock_split,,-2,1'].join('\n'),
0098|       },
0099|     ]);
0100|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0101|     expect(finding.status).toBe('SUSPECTED_ANOMALY');
0102|     expect(finding.eventDate).toBe('2026-03-10');
0103|     // The dropped split record is dated at the second leg of this
0104|     // merged hypothesis. The absent-tier claim is scoped to the
0105|     // event date (2026-03-10) and stays provable, but the leg-2
0106|     // record must be disclosed as window evidence with its date,
0107|     // and the missing-evidence list must carry the off-date
0108|     // qualification next to any "record is missing" statement.
0109|     const offDate = finding.counterEvidence
0110|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
0111|     expect(offDate.explanation).toContain('dated 2026-03-11');
0112|     expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
0113|     const missing = finding.missingEvidence.join('\n');
0114|     expect(missing).toContain('A usable split record dated 2026-03-10 would be needed');
0115|     // No statement may claim the leg-2 record proves a split
0116|     // record at the event date.
0117|     expect(JSON.stringify(finding))
0118|       .not.toContain('declares a split at this date, but it was dropped');
0119|   });
0120| });
0121| 
0122| describe('R6-Q2 joint interval: other-date certain cash row wording', () => {
0123|   it('a reliably other-dated cash row must not be described as unprovable attribution', async () => {
0124|     const prices = [PRICE_HEADER,
0125|       'X,2026-03-09,100,100,100,100,100,1',
0126|       'X,2026-03-12,100,100,100,100,102,1'].join('\n');
0127|     const report = await runWorker('r6-q2', [
0128|       { role: 'prices', fileName: 'prices.csv', text: prices },
0129|       {
0130|         role: 'actions', fileName: 'actions.csv',
0131|         text: [ACTION_HEADER,
0132|           'X,2026-03-10,mistyped,2,,',
0133|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
0134|       },
0135|     ]);
0136|     const march10 = byCategory(report, 'DISTRIBUTION', 'X')
0137|       .find((f) => f.eventDate === '2026-03-10')!;
0138|     const record = march10.supportingEvidence
0139|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0140|     expect(record.explanation).not.toContain('Every cash distribution record for 2026-03-10 was dropped');
0141|     expect(record.explanation).toContain('cannot be determined');
0142|     // The 2026-03-11 cash row is reliably attributed (symbol X,
0143|     // date 2026-03-11): its attribution CAN be proven, and it is
0144|     // proven not to be a 2026-03-10 record. The 2026-03-10
0145|     // explanation must not claim its symbol or date cannot be
0146|     // proven, nor that it may involve 2026-03-10.
0147|     expect(record.explanation).not.toContain('their symbol or date cannot be proven');
0148|     expect(record.explanation).not.toContain('may also involve 2026-03-10');
0149|   });
0150| 
0151|   it('certain branch: an other-date certain cash row must not be said to possibly involve this date', async () => {
0152|     const prices = [PRICE_HEADER,
0153|       'X,2026-03-09,100,100,100,100,100,1',
0154|       'X,2026-03-12,100,100,100,100,102,1'].join('\n');
0155|     const report = await runWorker('r6-q2b', [
0156|       { role: 'prices', fileName: 'prices.csv', text: prices },
0157|       {
0158|         role: 'actions', fileName: 'actions.csv',
0159|         text: [ACTION_HEADER,
0160|           'X,2026-03-10,cash_dividend,bad,,',
0161|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
0162|       },
0163|     ]);
0164|     const march10 = byCategory(report, 'DISTRIBUTION', 'X')
0165|       .find((f) => f.eventDate === '2026-03-10')!;
0166|     const record = march10.supportingEvidence
0167|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0168|     expect(record.explanation).toContain('Every cash distribution record for 2026-03-10 was dropped');
0169|     // The 2026-03-11 row is proven to belong to 2026-03-11; it
0170|     // cannot "also involve" 2026-03-10, and its belonging is not
0171|     // unknown.
0172|     expect(record.explanation).not.toContain('may also involve 2026-03-10');
0173|     expect(record.explanation).not.toContain('attribution unknown');
0174|     const missing = march10.missingEvidence.join('\n');
0175|     expect(missing).not.toContain('attribution unknown belong to this symbol and date is unknown');
0176|   });
0177| });
0178| 
0179| describe('R6-Q3 off-date split row with unreliable symbol', () => {
0180|   it('symbol-unreliable off-date split row forces unknown, never absent or off-date certainty', async () => {
0181|     const report = await runWorker('r6-q3', [
0182|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0183|       {
0184|         role: 'actions', fileName: 'actions.csv',
0185|         text: [ACTION_HEADER, ',2026-03-09,stock_split,,-2,1'].join('\n'),
0186|       },
0187|     ]);
0188|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0189|     const text = JSON.stringify(finding);
0190|     expect(text).toContain('cannot be determined');
0191|     expect(text).not.toContain('No corporate action record declares a split at this date');
0192|     expect(text).not.toContain('declares a split at this date, but it was dropped');
0193|     // The off-date sentence asserts a reliably dated record for
0194|     // this symbol; with the symbol unreliable it must not appear.
0195|     expect(finding.counterEvidence
0196|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(false);
0197|   });
0198| });
0199| 
0200| describe('R6-Q4 off-date split row for another symbol', () => {
0201|   it('a reliably other-symbol split row does not touch the absent tier', async () => {
0202|     const report = await runWorker('r6-q4', [
0203|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0204|       {
0205|         role: 'actions', fileName: 'actions.csv',
0206|         text: [ACTION_HEADER, 'Z,2026-03-09,stock_split,,-2,1'].join('\n'),
0207|       },
0208|     ]);
0209|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0210|     const text = JSON.stringify(finding);
0211|     expect(text).toContain('No corporate action record declares a split at this date');
0212|     expect(finding.counterEvidence
0213|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(false);
0214|   });
0215| });
0216| 
0217| describe('R6-Q5 ragged split row at the event date', () => {
0218|   it('a ragged split-typed row at the event date proves neither existence nor absence', async () => {
0219|     const report = await runWorker('r6-q5', [
0220|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0221|       {
0222|         role: 'actions', fileName: 'actions.csv',
0223|         // Five cells against a six-column header: alignment
0224|         // unprovable, every attribution field unreliable.
0225|         text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2'].join('\n'),
0226|       },
0227|     ]);
0228|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0229|     const text = JSON.stringify(finding);
0230|     expect(text).toContain('cannot be determined');
0231|     expect(text).not.toContain('declares a split at this date, but it was dropped');
0232|     expect(text).not.toContain('No corporate action record declares a split at this date');
0233|   });
0234| });
0235| 
0236| describe('R6-Q6 off-date split record at window boundaries', () => {
0237|   it('records dated at the first pre-window date and last post-window date are off-date evidence', async () => {
0238|     const report = await runWorker('r6-q6a', [
0239|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0240|       {
0241|         role: 'actions', fileName: 'actions.csv',
0242|         text: [ACTION_HEADER,
0243|           'X,2026-03-03,stock_split,,-2,1',
0244|           'X,2026-03-16,stock_split,,-3,1'].join('\n'),
0245|       },
0246|     ]);
0247|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0248|     const offDate = finding.counterEvidence
0249|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
0250|     expect(offDate.rowRefs).toEqual([
0251|       { file: 'actions:actions.csv', row: 2 },
0252|       { file: 'actions:actions.csv', row: 3 },
0253|     ]);
0254|     expect(offDate.explanation).toContain('dated 2026-03-03');
0255|     expect(offDate.explanation).toContain('dated 2026-03-16');
0256|   });
0257| 
0258|   it('a record dated one day before the full pre-window is outside and silent', async () => {
0259|     const report = await runWorker('r6-q6b', [
0260|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0261|       {
0262|         role: 'actions', fileName: 'actions.csv',
0263|         text: [ACTION_HEADER, 'X,2026-03-02,stock_split,,-2,1'].join('\n'),
0264|       },
0265|     ]);
0266|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0267|     expect(finding.counterEvidence
0268|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(false);
0269|     expect(JSON.stringify(finding)).toContain('No corporate action record declares a split at this date');
0270|   });
0271| });
0272| 
0273| describe('R6-Q7 session wording with cross-file row-number collision', () => {
0274|   it('prices row 6 and intraday row 6 stay distinguishable in session evidence', async () => {
0275|     const priceRows = [PRICE_HEADER,
0276|       'X,2026-03-03,100,100,100,100,100,1',
0277|       'X,2026-03-04,100,100,100,100,100,1',
0278|       'X,2026-03-05,100,100,100,100,100,1',
0279|       'X,2026-03-06,100,100,100,100,100,1',
0280|       'X,2026-03-10,50,50,50,50,50,bad',
0281|       'X,2026-03-11,50,50,50,50,50,2'];
0282|     const intraRows = [INTRA_HEADER,
0283|       'Z1,2026-03-10,2026-03-10T09:00:00Z,regular,50,50,50,50,2',
0284|       'Z2,2026-03-10,2026-03-10T09:30:00Z,regular,50,50,50,50,2',
0285|       'Z3,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0286|       'Z4,2026-03-10,2026-03-10T10:30:00Z,regular,50,50,50,50,2',
0287|       ',2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,2',
0288|       'X,2026-03-10,2026-03-10T12:00:00Z,regular,50,50,50,50,2'];
0289|     const report = await runWorker('r6-q7', [
0290|       { role: 'prices', fileName: 'p', text: priceRows.join('\n') },
0291|       { role: 'intraday', fileName: 'i', text: intraRows.join('\n') },
0292|     ]);
0293|     const session = byCategory(report, 'SESSION', 'X')
0294|       .find((f) => f.eventDate === '2026-03-10')!;
0295|     const text = JSON.stringify(session);
0296|     expect(text).toContain('prices:p:6');
0297|     expect(text).toContain('intraday:i:6');
0298|     expect(text).not.toContain('(row 6)');
0299|   });
0300| });
0301| 
0302| describe('R6-Q8 usable cash record plus attribution-unreliable dropped cash row', () => {
0303|   it('amounts are labelled usable-only and the dropped row is not asserted as a record for the date', async () => {
0304|     const report = await runWorker('r6-q8', [
0305|       {
0306|         role: 'prices', fileName: 'prices.csv',
0307|         text: [PRICE_HEADER,
0308|           'X,2026-03-09,100,100,100,100,100,1',
0309|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0310|       },
0311|       {
0312|         role: 'actions', fileName: 'actions.csv',
0313|         text: [ACTION_HEADER,
0314|           'X,2026-03-10,cash_dividend,2,,',
0315|           'X,wrong,cash_dividend,5,,'].join('\n'),
0316|       },
0317|     ]);
0318|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0319|     const record = finding.supportingEvidence
0320|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0321|     expect(record.observed).toContain('cashDividend=2');
0322|     expect(record.observed).toContain('usable records only');
0323|     expect(record.explanation).not.toContain('cash distribution record for 2026-03-10 was dropped');
0324|     expect(finding.status).toBe('INDETERMINATE');
0325|   });
0326| });
0327| 
0328| describe('R6-Q9 usable split record plus same-date dropped split record', () => {
0329|   it('the recorded check is downgraded and cites the dropped row with its identity', async () => {
0330|     const report = await runWorker('r6-q9', [
0331|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0332|       {
0333|         role: 'actions', fileName: 'actions.csv',
0334|         text: [ACTION_HEADER,
0335|           'X,2026-03-10,stock_split,,2,1',
0336|           'X,2026-03-10,stock_split,,-3,1'].join('\n'),
0337|       },
0338|     ]);
0339|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0340|     expect(finding.status).toBe('INDETERMINATE');
0341|     const text = JSON.stringify(finding);
0342|     expect(text).toContain('actions:actions.csv:3');
0343|     expect(text).not.toContain('No corporate action record declares a split at this date');
0344|   });
0345| });
0346| 
0347| describe('R6-Q10 header structure rejection and the row limit', () => {
0348|   it('under the limit: a missing required column reports the structure code and the full count', () => {
0349|     const rows = ['symbol,ex_date,cash_amount,split_num,split_den'];
0350|     for (let i = 0; i < 5; i += 1) rows.push('X,2026-03-10,2,,');
0351|     const parsed = parseActionsCsv(rows.join('\n'), 'actions:a');
0352|     expect(parsed.unavailableCode).toBeDefined();
0353|     expect(parsed.unavailableCode).not.toBe('TOO_MANY_ROWS');
0354|     expect(parsed.dataRowCount).toBe(5);
0355|   });
0356| 
0357|   it('past the limit: the limit rejection fires first; its cap must be disclosed', async () => {
0358|     // Observed precedence (csv.ts): tokenizer header errors and
0359|     // MULTI_LAYER_HEADER are judged before the row limit, header
0360|     // structure after it. A structure-invalid file past the limit
0361|     // is therefore rejected as TOO_MANY_ROWS with a capped,
0362|     // disclosed count; the structure defect is not separately
0363|     // reported. The L-04 contract (no silent truncation) is met
0364|     // via disclosure; this probe pins that contract.
0365|     const rows = ['symbol,ex_date,cash_amount,split_num,split_den'];
0366|     for (let i = 0; i < 10005; i += 1) rows.push('X,2026-03-10,2,,');
0367|     const parsed = parseActionsCsv(rows.join('\n'), 'actions:a');
0368|     expect(parsed.unavailableCode).toBe('TOO_MANY_ROWS');
0369|     expect(parsed.dataRowCount).toBe(10001);
0370|     const report = await runWorker('r6-q10', [
0371|       {
0372|         role: 'prices', fileName: 'prices.csv',
0373|         text: [PRICE_HEADER,
0374|           'X,2026-03-09,100,100,100,100,100,1',
0375|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0376|       },
0377|       { role: 'actions', fileName: 'a', text: rows.join('\n') },
0378|     ]);
0379|     const line = report.limitations.find((candidate) => candidate.includes('actions:a'))!;
0380|     expect(line).toContain('capped at the row limit plus one');
0381|     expect(line).toContain('true encountered record count may be higher');
0382|   });
0383| });
0384| 
0385| describe('R6-Q11 normal-file rowCount reconciliation', () => {
0386|   it('parsed + dropped equals the manifest rowCount, blank lines excluded', () => {
0387|     const text = [PRICE_HEADER,
0388|       'X,2026-03-09,100,100,100,100,100,1',
0389|       '',
0390|       'X,2026-03-10,100,100,100,100,100,bad',
0391|       '   ',
0392|       'X,2026-03-11,100,100,100,100,100,1',
0393|       'X,2026-03-12,100,100,100,100,100,1'].join('\n');
0394|     const parsed = parsePricesCsv(text, 'prices:prices.csv');
0395|     expect(parsed.dataRowCount).toBe(4);
0396|     expect(parsed.rows.length + parsed.droppedRows.length).toBe(4);
0397|   });
0398| });
0399| 
0400| describe('R6-Q12 determinism with fix-5 evidence text', () => {
0401|   it('two runs over the same rich input serialize byte-identically', async () => {
0402|     const files = [
0403|       { role: 'prices' as const, fileName: 'prices.csv', text: splitPrices() },
0404|       {
0405|         role: 'actions' as const, fileName: 'actions.csv',
0406|         text: [ACTION_HEADER,
0407|           'X,2026-03-09,stock_split,,-2,1',
0408|           'X,2026-03-10,mistyped,2,,',
0409|           'X,wrong,cash_dividend,5,,',
0410|           ',2026-03-10,stock_split,,2,1'].join('\n'),
0411|       },
0412|     ];
0413|     const normalize = (report: AuditReport): string =>
0414|       serializeReport(report).replace(/"created_at": "[^"]*"/, '"created_at": "FIXED"');
0415|     const first = normalize(await runWorker('r6-q12a', files));
0416|     const second = normalize(await runWorker('r6-q12b', files));
0417|     expect(second).toBe(first);
0418|     // The rich input really exercises fix-5 text.
0419|     expect(first).toContain('OFF_DATE_DROPPED_SPLIT');
0420|     expect(first).toContain('actions:actions.csv:2');
0421|   });
0422| 
0423|   it('core runAudit with an injected clock is byte-identical across runs', () => {
0424|     const input: AuditInput = {
0425|       prices: [],
0426|       actions: [],
0427|       intraday: [],
0428|       manifest: [],
0429|       droppedActions: [
0430|         {
0431|           role: 'actions', file: 'actions:actions.csv', row: 3, code: 'INVALID_SPLIT_RATIO',
0432|           symbol: 'X', exDate: '2026-03-09', actionType: 'stock_split',
0433|           reliableSymbol: true, reliableDate: true, reliableActionType: true,
0434|         },
0435|         {
0436|           role: 'actions', file: 'actions:actions.csv', row: 2, code: 'INVALID_CASH_AMOUNT',
0437|           symbol: 'X', exDate: '2026-03-11', actionType: 'cash_dividend',
0438|           reliableSymbol: true, reliableDate: true, reliableActionType: true,
0439|         },
0440|       ],
0441|     };
0442|     const first = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
0443|     const second = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
0444|     expect(second).toBe(first);
0445|   });
0446| });
````

## tests/unit/repro-r7-astra.test.ts
SHA-256: 2ba3f0166f5daed8d047fcb726e41fab266ea8eb90ede1b0bfa255eafee2fee8
Bytes: 12321
Lines: 281

````text
0001| // T013 round 7: coordinator reproductions of Astra findings
0002| // H-01..H-08 (05_code_review/astra_final_round7.md). Assertions
0003| // state spec-correct behaviour; a failing assertion reproduces
0004| // the defect through the real Worker pipeline.
0005| import { describe, expect, it } from 'vitest';
0006| import {
0007|   DEFAULT_AUDIT_CONFIG,
0008|   type AuditConfig, type AuditReport,
0009| } from '../../src/core/types';
0010| import { handleAuditRequest } from '../../src/worker/audit.worker';
0011| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0012| 
0013| const DECLARED: AuditConfig = {
0014|   ...DEFAULT_AUDIT_CONFIG,
0015|   priceBasis: 'UNADJUSTED',
0016|   volumeBasis: 'UNADJUSTED',
0017|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0018|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0019| };
0020| const INCLUDES: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };
0021| 
0022| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0023| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0024| 
0025| function bytes(text: string): ArrayBuffer {
0026|   const encoded = new TextEncoder().encode(text);
0027|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0028| }
0029| 
0030| async function runWorker(
0031|   requestId: string,
0032|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0033|   config: AuditConfig = DECLARED,
0034| ): Promise<AuditReport> {
0035|   const responses: WorkerResponse[] = [];
0036|   const request: WorkerRequest = {
0037|     type: 'AUDIT',
0038|     requestId,
0039|     config,
0040|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0041|   };
0042|   await handleAuditRequest(request, (r) => responses.push(r));
0043|   const result = responses.find((r) => r.type === 'RESULT');
0044|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0045|   return result.report;
0046| }
0047| 
0048| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0049|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0050| 
0051| function allText(finding: AuditReport['findings'][number]): string {
0052|   return [
0053|     finding.hypothesis,
0054|     ...finding.supportingEvidence.map((e) => `${e.observed} ${e.explanation}`),
0055|     ...finding.counterEvidence.map((e) => `${e.observed} ${e.explanation}`),
0056|     ...finding.missingEvidence,
0057|   ].join('\n');
0058| }
0059| 
0060| function splitPrices(): string {
0061|   const rows = [PRICE_HEADER];
0062|   for (const s of ['X', 'Y']) {
0063|     rows.push(
0064|       `${s},2026-03-03,100,100,100,100,100,1`,
0065|       `${s},2026-03-04,100,100,100,100,100,1`,
0066|       `${s},2026-03-05,100,100,100,100,100,1`,
0067|       `${s},2026-03-06,100,100,100,100,100,1`,
0068|       `${s},2026-03-09,100,100,100,100,100,1`,
0069|       `${s},2026-03-10,50,50,50,50,50,2`,
0070|       `${s},2026-03-11,50,50,50,50,50,2`,
0071|       `${s},2026-03-12,50,50,50,50,50,2`,
0072|       `${s},2026-03-13,50,50,50,50,50,2`,
0073|       `${s},2026-03-16,50,50,50,50,50,2`,
0074|     );
0075|   }
0076|   return rows.join('\n');
0077| }
0078| 
0079| const JOINT_PRICES = [PRICE_HEADER,
0080|   'X,2026-03-09,100,100,100,100,100,1',
0081|   'X,2026-03-12,50,50,50,50,50,2'].join('\n');
0082| 
0083| describe('R7 Astra H-01 currency conflict', () => {
0084|   it('cross-currency amounts do not prove a negative ordinary amount or numeric multipliers', async () => {
0085|     const report = await runWorker('r7-h01', [
0086|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0087|       {
0088|         role: 'actions', fileName: 'actions.csv',
0089|         text: ['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
0090|           'X,2026-03-10,cash_dividend,2,,,USD',
0091|           'X,2026-03-10,capital_gain_distribution,3,,,EUR',
0092|           'X,2026-03-11,cash_dividend,4,,,USD'].join('\n'),
0093|       },
0094|     ], INCLUDES);
0095|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0096|       .find((f) => f.eventDate === '2026-03-10')!;
0097|     expect(finding.status).toBe('INDETERMINATE');
0098|     expect(allText(finding)).toContain('Conflicting currencies');
0099|     // Spec-correct: USD 2 minus EUR 3 proves nothing.
0100|     expect(finding.counterEvidence
0101|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
0102|     expect(allText(finding)).not.toContain('derivedOrdinary=-1');
0103|     const joint = finding.supportingEvidence
0104|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0105|     expect(joint.observed).not.toContain('multiplier=0.98');
0106|   });
0107| });
0108| 
0109| describe('R7 Astra H-02 negated theory in joint evidence', () => {
0110|   it('a proven-negative group is not presented as a valid multiplier-1 event', async () => {
0111|     const report = await runWorker('r7-h02', [
0112|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0113|       {
0114|         role: 'actions', fileName: 'actions.csv',
0115|         text: [ACTION_HEADER,
0116|           'X,2026-03-10,cash_dividend,2,,',
0117|           'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
0118|       },
0119|     ], INCLUDES);
0120|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0121|       .find((f) => f.eventDate === '2026-03-11')!;
0122|     // Control: the contradiction itself is correctly proven here.
0123|     expect(finding.counterEvidence
0124|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(true);
0125|     const joint = finding.supportingEvidence
0126|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0127|     // Spec-correct: the negated group carries no valid theoretical multiplier.
0128|     expect(joint.observed).not.toContain('2026-03-11: D=0, multiplier=1');
0129|     expect(joint.explanation).not.toContain('multiplied together and compared once');
0130|   });
0131| });
0132| 
0133| describe('R7 Astra H-03 dropped-split qualifier', () => {
0134|   it('a dropped split row does not make cash amounts possibly incomplete', async () => {
0135|     const report = await runWorker('r7-h03b', [
0136|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0137|       {
0138|         role: 'actions', fileName: 'actions.csv',
0139|         text: [ACTION_HEADER,
0140|           'X,2026-03-10,cash_dividend,2,,',
0141|           'X,2026-03-10,stock_split,,-2,1'].join('\n'),
0142|       },
0143|     ]);
0144|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0145|       .find((f) => f.eventDate === '2026-03-10')!;
0146|     expect(allText(finding)).toContain('the split factor is unknown');
0147|     expect(finding.hypothesis).not.toContain('dropped rows may add unknown amounts');
0148|     const record = finding.supportingEvidence
0149|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0150|     expect(record.observed).not.toContain('dropped rows may add unknown amounts');
0151|   });
0152| });
0153| 
0154| describe('R7 Astra H-04 off-date unknown variant scope', () => {
0155|   it('A1: observed scopes the unknown to symbol attribution, event date excluded', async () => {
0156|     const report = await runWorker('r7-h04a', [
0157|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0158|       {
0159|         role: 'actions', fileName: 'actions.csv',
0160|         text: [ACTION_HEADER, ',2026-03-09,stock_split,,-2,1'].join('\n'),
0161|       },
0162|     ]);
0163|     const finding = byCategory(report, 'SPLIT', 'X')
0164|       .find((f) => f.eventDate === '2026-03-10')!;
0165|     const unknown = finding.counterEvidence
0166|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN')!;
0167|     // Explanation correctly excludes the event date; observed must too.
0168|     expect(unknown.explanation).toContain('excludes it as a record for the event date 2026-03-10');
0169|     expect(unknown.observed).not.toContain('split record existence undetermined');
0170|     expect(allText(finding)).not.toContain('falls in the judged window; its reliable date excludes');
0171|   });
0172| 
0173|   it('B: hypothesis does not call one off-date set the only dropped candidates', async () => {
0174|     const report = await runWorker('r7-h04b', [
0175|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0176|       {
0177|         role: 'actions', fileName: 'actions.csv',
0178|         text: [ACTION_HEADER,
0179|           'X,2026-03-09,stock_split,,-2,1',
0180|           ',2026-03-06,stock_split,,-2,1'].join('\n'),
0181|       },
0182|     ]);
0183|     const finding = byCategory(report, 'SPLIT', 'X')
0184|       .find((f) => f.eventDate === '2026-03-10')!;
0185|     expect(finding.counterEvidence
0186|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(true);
0187|     expect(finding.hypothesis).not.toContain('the only dropped candidate rows are reliably dated 2026-03-06');
0188|   });
0189| });
0190| 
0191| describe('R7 Astra H-05 median-input claim', () => {
0192|   it('a dropped action row does not make price/volume medians incomplete', async () => {
0193|     const report = await runWorker('r7-h05', [
0194|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0195|       {
0196|         role: 'actions', fileName: 'actions.csv',
0197|         text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n'),
0198|       },
0199|     ]);
0200|     const finding = byCategory(report, 'SPLIT', 'X')
0201|       .find((f) => f.eventDate === '2026-03-10')!;
0202|     expect(allText(finding)).toContain('INVALID_SPLIT_RATIO');
0203|     expect(allText(finding)).not.toContain('window medians were computed from incomplete input');
0204|   });
0205| 
0206|   it('control: a dropped price row in the window does support the median claim', async () => {
0207|     const prices = splitPrices().replace(
0208|       'X,2026-03-09,100,100,100,100,100,1',
0209|       'X,2026-03-09,100,100,100,bad,100,1',
0210|     );
0211|     const report = await runWorker('r7-h05-control', [
0212|       { role: 'prices', fileName: 'prices.csv', text: prices },
0213|       { role: 'actions', fileName: 'actions.csv', text: ACTION_HEADER },
0214|     ]);
0215|     const finding = byCategory(report, 'SPLIT', 'X')
0216|       .find((f) => f.eventDate === '2026-03-10')!;
0217|     expect(allText(finding)).toContain('window medians were computed from incomplete input');
0218|   });
0219| });
0220| 
0221| describe('R7 Astra H-06 reliable ROC dropped row', () => {
0222|   it('cash and capital-gain totals stay provable when only the ROC amount is missing', async () => {
0223|     const report = await runWorker('r7-h06', [
0224|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0225|       {
0226|         role: 'actions', fileName: 'actions.csv',
0227|         text: [ACTION_HEADER,
0228|           'X,2026-03-10,cash_dividend,2,,',
0229|           'X,2026-03-10,capital_gain_distribution,3,,',
0230|           'X,2026-03-10,return_of_capital,-1,,'].join('\n'),
0231|       },
0232|     ], INCLUDES);
0233|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0234|       .find((f) => f.eventDate === '2026-03-10')!;
0235|     expect(finding.status).toBe('INDETERMINATE');
0236|     // Cash 2 and capital gain 3 are complete: derived -1 is proven.
0237|     expect(allText(finding))
0238|       .not.toContain('dropped rows leave the cash and capital-gain totals unknown');
0239|     expect(finding.counterEvidence
0240|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(true);
0241|   });
0242| });
0243| 
0244| describe('R7 Astra H-07/H-08 traceability and number agreement', () => {
0245|   it('H-07: certain-branch attribution-unknown clause names its rows', async () => {
0246|     const report = await runWorker('r7-h07', [
0247|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0248|       {
0249|         role: 'actions', fileName: 'actions.csv',
0250|         text: [ACTION_HEADER,
0251|           'X,2026-03-10,cash_dividend,-1,,',
0252|           'X,2026-03-10,mistyped,2,,',
0253|           'X,2026-03-xx,cash_dividend,-1,,',
0254|           'X,2026-03-xx,mistyped,2,,'].join('\n'),
0255|       },
0256|     ]);
0257|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0258|       .find((f) => f.eventDate === '2026-03-10')!;
0259|     const record = finding.supportingEvidence
0260|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0261|     expect(record.explanation).toContain('attribution unknown (actions:actions.csv:4)');
0262|   });
0263| 
0264|   it('H-08: two same-date other-date records are not described in the singular', async () => {
0265|     const report = await runWorker('r7-h08', [
0266|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0267|       {
0268|         role: 'actions', fileName: 'actions.csv',
0269|         text: [ACTION_HEADER,
0270|           'X,2026-03-10,cash_dividend,-1,,',
0271|           'X,2026-03-11,cash_dividend,-1,,',
0272|           'X,2026-03-11,cash_dividend,-1,,'].join('\n'),
0273|       },
0274|     ]);
0275|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0276|       .find((f) => f.eventDate === '2026-03-10')!;
0277|     const record = finding.supportingEvidence
0278|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0279|     expect(record.explanation).not.toContain('A dropped cash record dated 2026-03-11 (actions:actions.csv:3, actions:actions.csv:4) is proven');
0280|   });
0281| });
````

## tests/unit/repro-r7-coordinator.test.ts
SHA-256: c1c403c854dd3dbacba7cfadb46956f0c82200b1afac9bc3ecb657e994c7d792
Bytes: 9059
Lines: 206

````text
0001| // T013 round 7: coordinator probes for same-finding evidence
0002| // mutual-exclusion (fix-6 ruling: evidence inherits the main
0003| // computation's per-ex-date constraints). Assertions state
0004| // spec-correct behaviour; a failing assertion reproduces a defect
0005| // through the real Worker pipeline.
0006| import { describe, expect, it } from 'vitest';
0007| import {
0008|   DEFAULT_AUDIT_CONFIG,
0009|   type AuditConfig, type AuditReport,
0010| } from '../../src/core/types';
0011| import { handleAuditRequest } from '../../src/worker/audit.worker';
0012| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0013| 
0014| const DECLARED: AuditConfig = {
0015|   ...DEFAULT_AUDIT_CONFIG,
0016|   priceBasis: 'UNADJUSTED',
0017|   volumeBasis: 'UNADJUSTED',
0018|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0019|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0020| };
0021| 
0022| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0023| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0024| 
0025| function bytes(text: string): ArrayBuffer {
0026|   const encoded = new TextEncoder().encode(text);
0027|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0028| }
0029| 
0030| async function runWorker(
0031|   requestId: string,
0032|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0033|   config: AuditConfig = DECLARED,
0034| ): Promise<AuditReport> {
0035|   const responses: WorkerResponse[] = [];
0036|   const request: WorkerRequest = {
0037|     type: 'AUDIT',
0038|     requestId,
0039|     config,
0040|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0041|   };
0042|   await handleAuditRequest(request, (r) => responses.push(r));
0043|   const result = responses.find((r) => r.type === 'RESULT');
0044|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0045|   return result.report;
0046| }
0047| 
0048| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0049|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0050| 
0051| const JOINT_PRICES = [PRICE_HEADER,
0052|   'X,2026-03-09,100,100,100,100,100,1',
0053|   'X,2026-03-12,50,50,50,50,50,2'].join('\n');
0054| 
0055| function allText(finding: AuditReport['findings'][number]): string {
0056|   return [
0057|     finding.hypothesis,
0058|     ...finding.supportingEvidence.map((e) => `${e.observed} ${e.explanation}`),
0059|     ...finding.counterEvidence.map((e) => `${e.observed} ${e.explanation}`),
0060|     ...finding.missingEvidence,
0061|   ].join('\n');
0062| }
0063| 
0064| describe('R7 coordinator probes: complete-group qualifiers', () => {
0065|   it('R7-C1 joint: complete 03-10 group is not described as possibly incomplete', async () => {
0066|     const report = await runWorker('r7-c1', [
0067|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0068|       {
0069|         role: 'actions', fileName: 'actions.csv',
0070|         text: [ACTION_HEADER,
0071|           'X,2026-03-10,cash_dividend,2,,',
0072|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
0073|       },
0074|     ]);
0075|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0076|       .find((f) => f.eventDate === '2026-03-10')!;
0077|     // Control: INTERVAL_JOINT treats 03-10 as complete, 03-11 unknown.
0078|     const joint = finding.supportingEvidence
0079|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0080|     expect(joint.observed).toContain('2026-03-10: D=2');
0081|     expect(joint.observed).toContain('2026-03-11: D=unknown');
0082|     expect(finding.status).toBe('INDETERMINATE');
0083|     // Spec-correct: the only dropped row is proven to belong to
0084|     // 2026-03-11, so no evidence may imply 03-10 amounts may grow.
0085|     const record = finding.supportingEvidence
0086|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0087|     expect(record.observed).not.toContain('dropped rows may add unknown amounts');
0088|     expect(record.explanation).not.toContain('dropped rows may add unknown amounts');
0089|     expect(finding.missingEvidence.join('\n'))
0090|       .not.toContain('any cash distribution amount for 2026-03-10 beyond the usable records is unknown');
0091|     expect(finding.hypothesis)
0092|       .not.toContain('usable records only (dropped rows may add unknown amounts)');
0093|   });
0094| 
0095|   it('R7-C2 single group: symbol-unreliable other-date row does not make ex-date amount unknown', async () => {
0096|     const report = await runWorker('r7-c2', [
0097|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0098|       {
0099|         role: 'actions', fileName: 'actions.csv',
0100|         text: [ACTION_HEADER,
0101|           'X,2026-03-10,cash_dividend,2,,',
0102|           ',2026-03-11,cash_dividend,bad,,'].join('\n'),
0103|       },
0104|     ]);
0105|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0106|       .find((f) => f.eventDate === '2026-03-10')!;
0107|     // Control: interval cannot be judged (row may be X's 03-11 cash).
0108|     expect(finding.status).toBe('INDETERMINATE');
0109|     expect(allText(finding)).toContain('are not records for 2026-03-10');
0110|     // Spec-correct: the row is reliably dated 03-11, so the 03-10
0111|     // amount beyond usable records is known to be none.
0112|     expect(finding.missingEvidence.join('\n'))
0113|       .not.toContain('any cash distribution amount for 2026-03-10 beyond the usable records is unknown');
0114|     const record = finding.supportingEvidence
0115|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0116|     expect(record.observed).not.toContain('dropped rows may add unknown amounts');
0117|     expect(finding.hypothesis)
0118|       .not.toContain('usable records only (dropped rows may add unknown amounts)');
0119|   });
0120| 
0121|   it('R7-C5 return-of-capital note is scoped to rows that could add to this ex-date', async () => {
0122|     const report = await runWorker('r7-c5', [
0123|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0124|       {
0125|         role: 'actions', fileName: 'actions.csv',
0126|         text: [ACTION_HEADER,
0127|           'X,2026-03-10,cash_dividend,2,,',
0128|           'X,2026-03-10,return_of_capital,1,,',
0129|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
0130|       },
0131|     ]);
0132|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0133|       .find((f) => f.eventDate === '2026-03-10')!;
0134|     const roc = finding.supportingEvidence
0135|       .find((e) => e.formulaId === 'DIST.RETURN_OF_CAPITAL')!;
0136|     // The dropped 03-11 cash row cannot add return of capital to 03-10.
0137|     expect(roc.explanation).not.toContain('dropped rows may add unknown amounts');
0138|   });
0139| });
0140| 
0141| describe('R7 coordinator controls', () => {
0142|   it('R7-C3 certain cash row dropped at split event date stays absent tier', async () => {
0143|     const rows = [PRICE_HEADER];
0144|     for (const s of ['X', 'Y']) {
0145|       rows.push(
0146|         `${s},2026-03-03,100,100,100,100,100,1`,
0147|         `${s},2026-03-04,100,100,100,100,100,1`,
0148|         `${s},2026-03-05,100,100,100,100,100,1`,
0149|         `${s},2026-03-06,100,100,100,100,100,1`,
0150|         `${s},2026-03-09,100,100,100,100,100,1`,
0151|         `${s},2026-03-10,50,50,50,50,50,2`,
0152|         `${s},2026-03-11,50,50,50,50,50,2`,
0153|         `${s},2026-03-12,50,50,50,50,50,2`,
0154|         `${s},2026-03-13,50,50,50,50,50,2`,
0155|         `${s},2026-03-16,50,50,50,50,50,2`,
0156|       );
0157|     }
0158|     const report = await runWorker('r7-c3', [
0159|       { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
0160|       {
0161|         role: 'actions', fileName: 'actions.csv',
0162|         text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,bad,,'].join('\n'),
0163|       },
0164|     ]);
0165|     const finding = byCategory(report, 'SPLIT', 'X')
0166|       .find((f) => f.eventDate === '2026-03-10')!;
0167|     const text = allText(finding);
0168|     expect(text).toContain('No corporate action record declares a split at this date');
0169|     expect(text).not.toContain('may include a split record');
0170|     expect(text).not.toContain('has unknown type');
0171|   });
0172| 
0173|   it('R7-C4 complete joint interval carries no dropped-row qualifiers', async () => {
0174|     const report = await runWorker('r7-c4', [
0175|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0176|       {
0177|         role: 'actions', fileName: 'actions.csv',
0178|         text: [ACTION_HEADER,
0179|           'X,2026-03-10,cash_dividend,2,,',
0180|           'X,2026-03-11,cash_dividend,3,,'].join('\n'),
0181|       },
0182|     ]);
0183|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0184|       .find((f) => f.eventDate === '2026-03-10')!;
0185|     expect(allText(finding)).not.toContain('dropped rows may add unknown amounts');
0186|     expect(allText(finding)).not.toContain('beyond the usable records is unknown');
0187|   });
0188| 
0189|   it('R7-C6 incomplete group keeps its usable-only qualifier', async () => {
0190|     const report = await runWorker('r7-c6', [
0191|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0192|       {
0193|         role: 'actions', fileName: 'actions.csv',
0194|         text: [ACTION_HEADER,
0195|           'X,2026-03-10,cash_dividend,2,,',
0196|           'X,2026-03-10,cash_dividend,bad,,'].join('\n'),
0197|       },
0198|     ]);
0199|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0200|       .find((f) => f.eventDate === '2026-03-10')!;
0201|     // A same-date certain dropped cash row genuinely leaves the
0202|     // ex-date total unknown, so the qualifier must remain.
0203|     expect(allText(finding)).toContain('dropped rows may add unknown amounts');
0204|     expect(finding.status).toBe('INDETERMINATE');
0205|   });
0206| });
````

## tests/unit/repro-r8-astra.test.ts
SHA-256: ce070169fddf6fac2f716fbab62ae1c17948210856b841923f0d67e2d6634f85
Bytes: 11501
Lines: 266

````text
0001| // T013 round 8: coordinator reproductions of Astra findings
0002| // G-01..G-07 (05_code_review/astra_final_round8.md). Assertions
0003| // state spec-correct behaviour; a failing assertion reproduces
0004| // the defect through the real Worker pipeline (G-03/G-04 use the
0005| // public core API, matching Astra's reachability note).
0006| import { describe, expect, it } from 'vitest';
0007| import Decimal from 'decimal.js';
0008| import {
0009|   DEFAULT_AUDIT_CONFIG,
0010|   type AuditConfig, type AuditReport, type CorporateAction,
0011|   type DroppedRow, type PriceRow,
0012| } from '../../src/core/types';
0013| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0014| import { handleAuditRequest } from '../../src/worker/audit.worker';
0015| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0016| 
0017| const DECLARED: AuditConfig = {
0018|   ...DEFAULT_AUDIT_CONFIG,
0019|   priceBasis: 'UNADJUSTED',
0020|   volumeBasis: 'UNADJUSTED',
0021|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0022|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0023| };
0024| const INCLUDES: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };
0025| 
0026| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den,currency';
0027| const EUR_PRICES = ['symbol,date,open,high,low,close,adj_close,volume,currency',
0028|   'X,2026-03-09,100,100,100,100,98,1,EUR',
0029|   'X,2026-03-13,100,100,100,100,100,1,EUR'].join('\n');
0030| const USD_PRICES = ['symbol,date,open,high,low,close,adj_close,volume,currency',
0031|   'X,2026-03-09,100,100,100,100,98,1,USD',
0032|   'X,2026-03-13,100,100,100,100,100,1,USD'].join('\n');
0033| 
0034| function bytes(text: string): ArrayBuffer {
0035|   const encoded = new TextEncoder().encode(text);
0036|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0037| }
0038| 
0039| async function runWorker(
0040|   requestId: string,
0041|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0042|   config: AuditConfig = DECLARED,
0043| ): Promise<AuditReport> {
0044|   const responses: WorkerResponse[] = [];
0045|   const request: WorkerRequest = {
0046|     type: 'AUDIT',
0047|     requestId,
0048|     config,
0049|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0050|   };
0051|   await handleAuditRequest(request, (r) => responses.push(r));
0052|   const result = responses.find((r) => r.type === 'RESULT');
0053|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0054|   return result.report;
0055| }
0056| 
0057| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0058|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0059| 
0060| function allText(finding: AuditReport['findings'][number]): string {
0061|   return [
0062|     finding.hypothesis,
0063|     ...finding.supportingEvidence.map((e) => `${e.observed} ${e.explanation}`),
0064|     ...finding.counterEvidence.map((e) => `${e.observed} ${e.explanation}`),
0065|     ...finding.missingEvidence,
0066|   ].join('\n');
0067| }
0068| 
0069| describe('R8 Astra G-01 unstated currency in deterministic formulas', () => {
0070|   it('unstated cash 2 minus EUR capital gain 3 proves no contradiction', async () => {
0071|     const report = await runWorker('r8-g01a', [
0072|       { role: 'prices', fileName: 'prices.csv', text: EUR_PRICES },
0073|       {
0074|         role: 'actions', fileName: 'actions.csv',
0075|         text: [ACTION_HEADER,
0076|           'X,2026-03-10,cash_dividend,2,,,',
0077|           'X,2026-03-10,capital_gain_distribution,3,,,EUR'].join('\n'),
0078|       },
0079|     ], INCLUDES);
0080|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0081|     expect(finding.counterEvidence
0082|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
0083|     expect(allText(finding)).not.toContain('derivedOrdinary=-1');
0084|   });
0085| 
0086|   it('unstated cash 2 with EUR capital gain 1 does not yield CONSISTENT', async () => {
0087|     const report = await runWorker('r8-g01b', [
0088|       { role: 'prices', fileName: 'prices.csv', text: EUR_PRICES },
0089|       {
0090|         role: 'actions', fileName: 'actions.csv',
0091|         text: [ACTION_HEADER,
0092|           'X,2026-03-10,cash_dividend,2,,,',
0093|           'X,2026-03-10,capital_gain_distribution,1,,,EUR'].join('\n'),
0094|       },
0095|     ], INCLUDES);
0096|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0097|     // Without a proven common currency basis the 0.98 match
0098|     // proves nothing; the conclusion must stay indeterminate.
0099|     expect(finding.status).toBe('INDETERMINATE');
0100|   });
0101| 
0102|   it('unstated cash 4 with EUR capital gain 1 does not yield CONFIRMED', async () => {
0103|     const report = await runWorker('r8-g01c', [
0104|       { role: 'prices', fileName: 'prices.csv', text: EUR_PRICES },
0105|       {
0106|         role: 'actions', fileName: 'actions.csv',
0107|         text: [ACTION_HEADER,
0108|           'X,2026-03-10,cash_dividend,4,,,',
0109|           'X,2026-03-10,capital_gain_distribution,1,,,EUR'].join('\n'),
0110|       },
0111|     ], INCLUDES);
0112|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0113|     expect(finding.status).toBe('INDETERMINATE');
0114|   });
0115| });
0116| 
0117| describe('R8 Astra G-02 category totals summed across currencies', () => {
0118|   it('USD 2 + EUR 3 cash is not presented as a single definite total 5', async () => {
0119|     const report = await runWorker('r8-g02a', [
0120|       { role: 'prices', fileName: 'prices.csv', text: USD_PRICES },
0121|       {
0122|         role: 'actions', fileName: 'actions.csv',
0123|         text: [ACTION_HEADER,
0124|           'X,2026-03-10,cash_dividend,2,,,USD',
0125|           'X,2026-03-10,cash_dividend,3,,,EUR',
0126|           'X,2026-03-10,capital_gain_distribution,1,,,USD'].join('\n'),
0127|       },
0128|     ], INCLUDES);
0129|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0130|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0131|     expect(record.observed).not.toContain('cashDividend=5');
0132|   });
0133| 
0134|   it('USD 2 + EUR 3 ROC is not presented as a single definite total 5', async () => {
0135|     const report = await runWorker('r8-g02b', [
0136|       { role: 'prices', fileName: 'prices.csv', text: USD_PRICES },
0137|       {
0138|         role: 'actions', fileName: 'actions.csv',
0139|         text: [ACTION_HEADER,
0140|           'X,2026-03-10,cash_dividend,1,,,USD',
0141|           'X,2026-03-10,return_of_capital,2,,,USD',
0142|           'X,2026-03-10,return_of_capital,3,,,EUR'].join('\n'),
0143|       },
0144|     ], INCLUDES);
0145|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0146|     const roc = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.RETURN_OF_CAPITAL')!;
0147|     expect(roc.observed).not.toBe('5');
0148|   });
0149| });
0150| 
0151| function corePrices(): PriceRow[] {
0152|   const row = (date: string, adj: string, sourceRow: number): PriceRow => ({
0153|     symbol: 'X', date,
0154|     open: new Decimal(100), high: new Decimal(100), low: new Decimal(100),
0155|     close: new Decimal(100), adjClose: new Decimal(adj), volume: 1n,
0156|     sourceFile: 'prices:prices.csv', sourceRow,
0157|   });
0158|   return [row('2026-03-09', '98', 2), row('2026-03-13', '100', 3)];
0159| }
0160| 
0161| function coreAction(
0162|   actionType: CorporateAction['actionType'], cashAmount: string | undefined, sourceRow: number,
0163| ): CorporateAction {
0164|   return {
0165|     symbol: 'X', exDate: '2026-03-10', actionType,
0166|     cashAmount: cashAmount === undefined ? undefined : new Decimal(cashAmount),
0167|     sourceFile: 'actions:actions.csv', sourceRow,
0168|   };
0169| }
0170| 
0171| describe('R8 Astra G-03 core API missing amount zero-substituted', () => {
0172|   it('a usable cash record without an amount is not presented as cashDividend=0, ordinary=-3', () => {
0173|     const checks = checkDistributionEvents(corePrices(), [
0174|       coreAction('cash_dividend', undefined, 2),
0175|       coreAction('capital_gain_distribution', '3', 3),
0176|     ], INCLUDES);
0177|     const check = checks[0]!;
0178|     const record = check.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0179|     expect(record.observed).not.toContain('cashDividend=0');
0180|     expect(record.observed).not.toContain('ordinary=-3');
0181|   });
0182| });
0183| 
0184| describe('R8 Astra G-04 core interpretations expose unprovable distributionAmount', () => {
0185|   it('a dropped cash row leaves interpretation amounts undefined, not usable subtotals', () => {
0186|     const droppedCash: DroppedRow = {
0187|       role: 'actions', file: 'actions:actions.csv', row: 4,
0188|       code: 'INVALID_NUMBER', symbol: 'X', exDate: '2026-03-10',
0189|       actionType: 'cash_dividend',
0190|       reliableSymbol: true, reliableDate: true, reliableActionType: true,
0191|     };
0192|     const checks = checkDistributionEvents(corePrices(), [
0193|       coreAction('cash_dividend', '4', 2),
0194|       coreAction('capital_gain_distribution', '3', 3),
0195|     ], INCLUDES, [droppedCash]);
0196|     const check = checks[0]!;
0197|     for (const interpretation of check.interpretations) {
0198|       expect(interpretation.distributionAmount).toBeUndefined();
0199|     }
0200|   });
0201| });
0202| 
0203| describe('R8 Astra G-05 unknown-type dropped row and split stripping', () => {
0204|   it('a possibly-split dropped row leaves the stripped multiplier unknown', async () => {
0205|     const report = await runWorker('r8-g05', [
0206|       { role: 'prices', fileName: 'prices.csv', text: USD_PRICES },
0207|       {
0208|         role: 'actions', fileName: 'actions.csv',
0209|         text: [ACTION_HEADER,
0210|           'X,2026-03-10,cash_dividend,2,,,USD',
0211|           'X,2026-03-10,mistyped,1,,,USD',
0212|           'X,2026-03-10,stock_split,,2,1,USD'].join('\n'),
0213|       },
0214|     ], INCLUDES);
0215|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0216|     // The mistyped row may be a further split record, so the
0217|     // known 2:1 factor is not provably the complete factor.
0218|     expect(allText(finding)).not.toContain('after stripping the in-interval split factor 1.96');
0219|     const stripped = finding.supportingEvidence
0220|       .find((e) => e.formulaId === 'DIST.SPLIT_FACTOR_STRIPPED');
0221|     expect(stripped?.observed).not.toBe('1.96');
0222|   });
0223| });
0224| 
0225| describe('R8 Astra G-06 zero-group definition (program behaviour)', () => {
0226|   it('cash = capital gain gives ordinary=0 but TOTAL D = cash, not D=0', async () => {
0227|     const report = await runWorker('r8-g06', [
0228|       {
0229|         role: 'prices', fileName: 'prices.csv',
0230|         text: ['symbol,date,open,high,low,close,adj_close,volume,currency',
0231|           'X,2026-03-09,100,100,100,100,100,1,USD',
0232|           'X,2026-03-13,100,100,100,100,100,1,USD'].join('\n'),
0233|       },
0234|       {
0235|         role: 'actions', fileName: 'actions.csv',
0236|         text: [ACTION_HEADER,
0237|           'X,2026-03-10,cash_dividend,2,,,USD',
0238|           'X,2026-03-10,capital_gain_distribution,2,,,USD',
0239|           'X,2026-03-11,cash_dividend,3,,,USD'].join('\n'),
0240|       },
0241|     ], INCLUDES);
0242|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0243|       .find((f) => f.eventDate === '2026-03-10')!;
0244|     const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0245|     // Program is correct per §6.3 (TOTAL D = ordinary + capital
0246|     // gain = cash); FIX7_REPORT:20 mislabels this group D=0.
0247|     expect(joint.observed).toContain('2026-03-10: D=2');
0248|     expect(allText(finding)).toContain('ordinary=0');
0249|   });
0250| });
0251| 
0252| describe('R8 Astra G-07 singular/plural in dropped-row templates', () => {
0253|   it('one dropped row is not described with mixed singular/plural verbs', async () => {
0254|     const report = await runWorker('r8-g07', [
0255|       { role: 'prices', fileName: 'prices.csv', text: USD_PRICES },
0256|       {
0257|         role: 'actions', fileName: 'actions.csv',
0258|         text: [ACTION_HEADER,
0259|           'X,2026-03-10,cash_dividend,2,,,USD',
0260|           'X,2026-03-10,cash_dividend,bad,,,USD'].join('\n'),
0261|       },
0262|     ], INCLUDES);
0263|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0264|     expect(allText(finding)).not.toContain('row(s) falls in the interval and were dropped');
0265|   });
0266| });
````

## tests/unit/repro-r8-coordinator.test.ts
SHA-256: 6bae7e101a5b1d93833d582449311c46b8a3394d222548dd38dc00dff8f0ff0e
Bytes: 11123
Lines: 249

````text
0001| // T013 round 8: coordinator independent probes of the fix-7 formula
0002| // provability matrix (written before the Astra round-8 output was
0003| // read). Assertions state spec-correct behaviour; a failing
0004| // assertion reproduces a defect through the real Worker pipeline.
0005| import { describe, expect, it } from 'vitest';
0006| import {
0007|   DEFAULT_AUDIT_CONFIG,
0008|   type AuditConfig, type AuditReport,
0009| } from '../../src/core/types';
0010| import { handleAuditRequest } from '../../src/worker/audit.worker';
0011| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0012| 
0013| const DECLARED: AuditConfig = {
0014|   ...DEFAULT_AUDIT_CONFIG,
0015|   priceBasis: 'UNADJUSTED',
0016|   volumeBasis: 'UNADJUSTED',
0017|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0018|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0019| };
0020| const INCLUDES: AuditConfig = { ...DECLARED, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' };
0021| 
0022| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0023| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0024| 
0025| function bytes(text: string): ArrayBuffer {
0026|   const encoded = new TextEncoder().encode(text);
0027|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0028| }
0029| 
0030| async function runWorker(
0031|   requestId: string,
0032|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0033|   config: AuditConfig = DECLARED,
0034| ): Promise<AuditReport> {
0035|   const responses: WorkerResponse[] = [];
0036|   const request: WorkerRequest = {
0037|     type: 'AUDIT',
0038|     requestId,
0039|     config,
0040|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0041|   };
0042|   await handleAuditRequest(request, (r) => responses.push(r));
0043|   const result = responses.find((r) => r.type === 'RESULT');
0044|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0045|   return result.report;
0046| }
0047| 
0048| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0049|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0050| 
0051| function allText(finding: AuditReport['findings'][number]): string {
0052|   return [
0053|     finding.hypothesis,
0054|     ...finding.supportingEvidence.map((e) => `${e.observed} ${e.explanation}`),
0055|     ...finding.counterEvidence.map((e) => `${e.observed} ${e.explanation}`),
0056|     ...finding.missingEvidence,
0057|   ].join('\n');
0058| }
0059| 
0060| const JOINT_PRICES = [PRICE_HEADER,
0061|   'X,2026-03-09,100,100,100,100,100,1',
0062|   'X,2026-03-12,50,50,50,50,50,2'].join('\n');
0063| 
0064| describe('R8 coordinator probes', () => {
0065|   it('C1 missing-amount cash row: presented totals carry an incompleteness qualifier', async () => {
0066|     const report = await runWorker('r8-c1', [
0067|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0068|       {
0069|         role: 'actions', fileName: 'actions.csv',
0070|         text: [ACTION_HEADER,
0071|           'X,2026-03-10,cash_dividend,2,,',
0072|           'X,2026-03-10,cash_dividend,,,'].join('\n'),
0073|       },
0074|     ], INCLUDES);
0075|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0076|       .find((f) => f.eventDate === '2026-03-10')!;
0077|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0078|     // The second cash row has no amount: the cash total is not
0079|     // provably 2, so the presented sums must be qualified.
0080|     expect(record.observed + record.explanation).toMatch(/usable records only|incomplete|unknown amounts/);
0081|     expect(finding.counterEvidence
0082|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
0083|   });
0084| 
0085|   it('C2 unstated cash currency vs stated EUR capital gain and USD price: no proven contradiction', async () => {
0086|     const report = await runWorker('r8-c2', [
0087|       {
0088|         role: 'prices', fileName: 'prices.csv',
0089|         text: ['symbol,date,open,high,low,close,adj_close,volume,currency',
0090|           'X,2026-03-09,100,100,100,100,100,1,USD',
0091|           'X,2026-03-12,50,50,50,50,50,2,USD'].join('\n'),
0092|       },
0093|       {
0094|         role: 'actions', fileName: 'actions.csv',
0095|         text: ['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
0096|           'X,2026-03-10,cash_dividend,2,,,',
0097|           'X,2026-03-10,capital_gain_distribution,3,,,EUR'].join('\n'),
0098|       },
0099|     ], INCLUDES);
0100|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0101|       .find((f) => f.eventDate === '2026-03-10')!;
0102|     expect(allText(finding)).toContain('Conflicting currencies');
0103|     // The cash amount's currency is unstated; subtracting a EUR
0104|     // capital gain from it proves no negative ordinary amount.
0105|     expect(finding.counterEvidence
0106|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
0107|     expect(allText(finding)).not.toContain('derivedOrdinary=-1');
0108|   });
0109| 
0110|   it('C3 internally comparable EUR group vs USD price: contradiction is provable, joint D unknown', async () => {
0111|     const report = await runWorker('r8-c3', [
0112|       {
0113|         role: 'prices', fileName: 'prices.csv',
0114|         text: ['symbol,date,open,high,low,close,adj_close,volume,currency',
0115|           'X,2026-03-09,100,100,100,100,100,1,USD',
0116|           'X,2026-03-12,50,50,50,50,50,2,USD'].join('\n'),
0117|       },
0118|       {
0119|         role: 'actions', fileName: 'actions.csv',
0120|         text: ['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
0121|           'X,2026-03-10,cash_dividend,2,,,EUR',
0122|           'X,2026-03-10,capital_gain_distribution,3,,,EUR',
0123|           'X,2026-03-11,cash_dividend,4,,,EUR'].join('\n'),
0124|       },
0125|     ], INCLUDES);
0126|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0127|       .find((f) => f.eventDate === '2026-03-10')!;
0128|     // EUR 2 < EUR 3 is provable within one currency.
0129|     expect(finding.counterEvidence
0130|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(true);
0131|     const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0132|     expect(joint.observed).toContain('2026-03-10: D=unknown');
0133|     expect(joint.observed).not.toMatch(/multiplier=0\./);
0134|   });
0135| 
0136|   it('C4 ROC-only incompleteness in a joint group keeps numeric D and names other amounts unknown', async () => {
0137|     const report = await runWorker('r8-c4', [
0138|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0139|       {
0140|         role: 'actions', fileName: 'actions.csv',
0141|         text: [ACTION_HEADER,
0142|           'X,2026-03-10,cash_dividend,5,,',
0143|           'X,2026-03-10,return_of_capital,-1,,',
0144|           'X,2026-03-11,cash_dividend,4,,'].join('\n'),
0145|       },
0146|     ], INCLUDES);
0147|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0148|       .find((f) => f.eventDate === '2026-03-10')!;
0149|     const joint = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.INTERVAL_JOINT')!;
0150|     // D depends only on cash + capital gain, both complete here.
0151|     expect(joint.observed).toContain('2026-03-10: D=5');
0152|     expect(joint.explanation).toContain('Other distribution amounts are unknown');
0153|     expect(joint.explanation).not.toContain('marked ex-date amounts are unknown');
0154|   });
0155| 
0156|   it('C5 dropped price row older than the median window does not make medians incomplete', async () => {
0157|     const rows = [PRICE_HEADER,
0158|       'X,2026-03-02,100,100,100,bad,100,1',
0159|       'X,2026-03-03,100,100,100,100,100,1',
0160|       'X,2026-03-04,100,100,100,100,100,1',
0161|       'X,2026-03-05,100,100,100,100,100,1',
0162|       'X,2026-03-06,100,100,100,100,100,1',
0163|       'X,2026-03-09,100,100,100,100,100,1',
0164|       'X,2026-03-10,50,50,50,50,50,2',
0165|       'X,2026-03-11,50,50,50,50,50,2',
0166|       'X,2026-03-12,50,50,50,50,50,2',
0167|       'X,2026-03-13,50,50,50,50,50,2',
0168|       'X,2026-03-16,50,50,50,50,50,2'];
0169|     const report = await runWorker('r8-c5', [
0170|       { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
0171|       {
0172|         role: 'actions', fileName: 'actions.csv',
0173|         text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1'].join('\n'),
0174|       },
0175|     ]);
0176|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0177|     // Five usable pre rows (03-03..03-09) fill the median window;
0178|     // the dropped 03-02 row could not enter it, so the medians
0179|     // rest on a complete sample.
0180|     expect(allText(finding)).not.toContain('window medians were computed from incomplete input');
0181|   });
0182| 
0183|   it('C6 dropped price row inside the median window does make medians incomplete (control)', async () => {
0184|     const rows = [PRICE_HEADER,
0185|       'X,2026-03-03,100,100,100,100,100,1',
0186|       'X,2026-03-04,100,100,100,100,100,1',
0187|       'X,2026-03-05,100,100,100,bad,100,1',
0188|       'X,2026-03-06,100,100,100,100,100,1',
0189|       'X,2026-03-09,100,100,100,100,100,1',
0190|       'X,2026-03-10,50,50,50,50,50,2',
0191|       'X,2026-03-11,50,50,50,50,50,2',
0192|       'X,2026-03-12,50,50,50,50,50,2',
0193|       'X,2026-03-13,50,50,50,50,50,2',
0194|       'X,2026-03-16,50,50,50,50,50,2'];
0195|     const report = await runWorker('r8-c6', [
0196|       { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
0197|       {
0198|         role: 'actions', fileName: 'actions.csv',
0199|         text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1'].join('\n'),
0200|       },
0201|     ]);
0202|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0203|     expect(allText(finding)).toContain('window medians were computed from incomplete input');
0204|   });
0205| 
0206|   it('C7 off-date unknown variant with a usable event-date cash record still proves no event-date split record', async () => {
0207|     const rows = [PRICE_HEADER,
0208|       'X,2026-03-03,100,100,100,100,100,1',
0209|       'X,2026-03-04,100,100,100,100,100,1',
0210|       'X,2026-03-05,100,100,100,100,100,1',
0211|       'X,2026-03-06,100,100,100,100,100,1',
0212|       'X,2026-03-09,100,100,100,100,100,1',
0213|       'X,2026-03-10,50,50,50,50,50,2',
0214|       'X,2026-03-11,50,50,50,50,50,2',
0215|       'X,2026-03-12,50,50,50,50,50,2',
0216|       'X,2026-03-13,50,50,50,50,50,2',
0217|       'X,2026-03-16,50,50,50,50,50,2'];
0218|     const report = await runWorker('r8-c7', [
0219|       { role: 'prices', fileName: 'prices.csv', text: rows.join('\n') },
0220|       {
0221|         role: 'actions', fileName: 'actions.csv',
0222|         text: [ACTION_HEADER,
0223|           'X,2026-03-10,cash_dividend,1,,',
0224|           ',2026-03-09,stock_split,,-2,1'].join('\n'),
0225|       },
0226|     ]);
0227|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0228|     expect(allText(finding)).toContain('no split record for the event date');
0229|     expect(finding.status).not.toBe('CONFIRMED_INCONSISTENCY');
0230|   });
0231| 
0232|   it('C8 unknown-type dropped row makes every category unknown but keeps per-category naming complete', async () => {
0233|     const report = await runWorker('r8-c8', [
0234|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
0235|       {
0236|         role: 'actions', fileName: 'actions.csv',
0237|         text: [ACTION_HEADER,
0238|           'X,2026-03-10,cash_dividend,2,,',
0239|           'X,2026-03-10,mistyped,3,,'].join('\n'),
0240|       },
0241|     ], INCLUDES);
0242|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
0243|       .find((f) => f.eventDate === '2026-03-10')!;
0244|     expect(finding.counterEvidence
0245|       .some((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBe(false);
0246|     expect(finding.missingEvidence.join('\n'))
0247|       .toContain('the cash and capital-gain totals are unknown');
0248|   });
0249| });
````

## tests/unit/repro-r9-coordinator.test.ts (part 1/2)
SHA-256: 64e4d3e81dbd67e60e930524e23a517b331e6a4c6d5bf040170eca641e25a8d9
Bytes: 12708
Lines: 250
Part: 1/2, lines 1-51

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0004| import { checkSessions } from '../../src/core/session-audit';
0005| import { runAudit } from '../../src/core/audit';
0006| import { serializeReport } from '../../src/io/export';
0007| import {
0008|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type CorporateAction,
0009|   type DroppedRow, type IntradayBar, type PriceRow,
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
0022| 
0023| async function workerReport(prices: string[], actions: string[], intraday?: string[]) {
0024|   const encoder = new TextEncoder();
0025|   const files: WorkerRequest['files'] = [
0026|     {
0027|       role: 'prices', fileName: 'prices.csv',
0028|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0029|     },
0030|     {
0031|       role: 'actions', fileName: 'actions.csv',
0032|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0033|     },
0034|   ];
0035|   if (intraday !== undefined) {
0036|     files.push({
0037|       role: 'intraday', fileName: 'intraday.csv',
0038|       bytes: encoder.encode(['symbol,session_date,timestamp,session,open,high,low,close,volume', ...intraday].join('\n')).buffer,
0039|     });
0040|   }
0041|   const responses: WorkerResponse[] = [];
0042|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r9', config: CONFIG, files }, (r) => responses.push(r));
0043|   const result = responses.find((r) => r.type === 'RESULT');
0044|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0045|   return result.report;
0046| }
0047| 
0048| function corePrices(currency: string | null = 'EUR'): PriceRow[] {
0049|   return ['2026-03-09', '2026-03-13'].map((date, index) => ({
0050|     symbol: 'X', date, currency: currency ?? undefined,
0051|     open: new Decimal(100), high: new Decimal(100), low: new Decimal(100), close: new Decimal(100),
````

