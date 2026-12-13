## tests/unit/repro-r2-dropped.test.ts (part 2/2)
SHA-256: 531af46eacb7537ae4a401b7f0bdd5b42603bdb4593e938ca337d51556efda4f
Bytes: 16813
Lines: 423
Part: 2/2, lines 56-423

````text
0056|     const report = await runWorker('n01', DECLARED, [
0057|       {
0058|         role: 'prices', fileName: 'prices.csv',
0059|         text: [PRICE_HEADER,
0060|           'X,2026-03-06,100,100,100,100,98,1',
0061|           'X,2026-03-09,100,100,100,100,100,1',
0062|         ].join('\n'),
0063|       },
0064|       {
0065|         role: 'actions', fileName: 'actions.csv',
0066|         text: [ACTION_HEADER,
0067|           'X,2026-03-07,cash_dividend,2,,',
0068|           'X,2026-03-08,cash_dividend,,,',
0069|         ].join('\n'),
0070|       },
0071|     ]);
0072|     const dists = report.findings.filter((f) => f.category === 'DISTRIBUTION');
0073|     // Spec-correct (§6.3/§6.5): the shared interval input is incomplete,
0074|     // so no member may be CONSISTENT.
0075|     expect(dists.length).toBeGreaterThan(0);
0076|     expect(dists.every((f) => f.status !== 'CONSISTENT')).toBe(true);
0077|   });
0078| });
0079| 
0080| describe('N-02A calendar-invalid session_date in a dropped row', () => {
0081|   it('a 2026-02-30 intraday row downgrades the valid session day', async () => {
0082|     const report = await runWorker('n02a', DECLARED, [
0083|       {
0084|         role: 'prices', fileName: 'prices.csv',
0085|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0086|       },
0087|       {
0088|         role: 'intraday', fileName: 'intraday.csv',
0089|         text: [INTRA_HEADER,
0090|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1',
0091|           'X,2026-02-30,2026-02-30T10:00:00Z,regular,100,100,100,100,1',
0092|         ].join('\n'),
0093|       },
0094|     ]);
0095|     const session = report.findings.find(
0096|       (f) => f.category === 'SESSION' && f.eventDate === '2026-03-10',
0097|     );
0098|     // Spec-correct (§6.4/§6.5): the unattributable dropped row cannot be
0099|     // ruled out for the valid day.
0100|     expect(session?.status).not.toBe('CONSISTENT');
0101|   });
0102| });
0103| 
0104| describe('N-02B empty symbol cell with defaultSymbol set', () => {
0105|   it('the dropped row is not silently attributed to the default symbol only', async () => {
0106|     const report = await runWorker('n02b', DECLARED, [
0107|       {
0108|         role: 'prices', fileName: 'prices.csv',
0109|         text: [PRICE_HEADER, 'BBB,2026-03-10,100,100,100,100,100,1'].join('\n'),
0110|       },
0111|       {
0112|         role: 'intraday', fileName: 'intraday.csv',
0113|         text: [INTRA_HEADER,
0114|           'BBB,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1',
0115|           ',2026-03-10,2026-03-10T11:00:00Z,,100,100,100,100,1',
0116|         ].join('\n'),
0117|       },
0118|     ], 'AAA');
0119|     const session = report.findings.find(
0120|       (f) => f.category === 'SESSION' && f.symbol === 'BBB',
0121|     );
0122|     // Spec-correct: the symbol column is mapped, so an empty symbol cell
0123|     // is unattributable; BBB cannot be verified CONSISTENT.
0124|     expect(session?.status).not.toBe('CONSISTENT');
0125|   });
0126| });
0127| 
0128| describe('N-03 synthetic group evidence refs', () => {
0129|   it('report shape stays valid when every cash row of a date was dropped', async () => {
0130|     const report = await runWorker('n03', DECLARED, [
0131|       {
0132|         role: 'prices', fileName: 'prices.csv',
0133|         text: [PRICE_HEADER,
0134|           'X,2026-03-10,100,100,100,100,98,1',
0135|           'X,2026-03-11,100,100,100,100,100,1',
0136|         ].join('\n'),
0137|       },
0138|       {
0139|         role: 'actions', fileName: 'actions.csv',
0140|         text: [ACTION_HEADER, 'X,2026-03-11,cash_dividend,,,'].join('\n'),
0141|       },
0142|     ]);
0143|     expect(validateAuditReportShape(report)).toEqual([]);
0144|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0145|     expect(dist).toBeDefined();
0146|     for (const evidence of [...(dist?.supportingEvidence ?? []), ...(dist?.counterEvidence ?? [])]) {
0147|       expect(evidence.rowRefs.length).toBeGreaterThan(0);
0148|     }
0149|   });
0150| });
0151| 
0152| describe('N-07 theoretical cumulative chain with a missing amount', () => {
0153|   it('theoretical cumulative stays undefined after a missing-amount interval', () => {
0154|     const prices = parsePricesCsv([PRICE_HEADER,
0155|       'X,2026-03-09,100,100,100,100,98,1',
0156|       'X,2026-03-10,100,100,100,100,100,1',
0157|       'X,2026-03-11,100,100,100,100,100,1',
0158|       'X,2026-03-12,100,100,100,100,100,1',
0159|     ].join('\n'), 'prices.csv');
0160|     const actions = parseActionsCsv([ACTION_HEADER,
0161|       'X,2026-03-10,cash_dividend,2,,',
0162|       'X,2026-03-11,cash_dividend,,,',
0163|       'X,2026-03-12,cash_dividend,3,,',
0164|     ].join('\n'), 'actions.csv');
0165|     // Feed the dropped middle row through the droppedActions channel the
0166|     // way the worker does (validation drops it for MISSING_ACTION_FIELD).
0167|     const checks = checkDistributionEvents(prices.rows, actions.rows, DECLARED, [
0168|       {
0169|         role: 'actions', file: 'actions.csv', row: 3, code: 'MISSING_ACTION_FIELD',
0170|         symbol: 'X', exDate: '2026-03-11', actionType: 'cash_dividend',
0171|         reliableSymbol: true, reliableDate: true, reliableActionType: true,
0172|       },
0173|     ]);
0174|     const third = checks.find((c) => c.exDate === '2026-03-12');
0175|     // Spec-correct (R-16): an uncomputable theoretical link breaks the
0176|     // theoretical chain; it must not continue as if the amount were 0.
0177|     const total = third?.interpretations.find((i) => i.kind === 'TOTAL');
0178|     expect(total?.cumulativeTheoreticalMultiplier).toBeUndefined();
0179|   });
0180| });
0181| 
0182| describe('N-13 dropped split record inside a distribution interval', () => {
0183|   it('distribution is not CONFIRMED when the interval split record was dropped as unusable', async () => {
0184|     // 2:1 split + cash dividend 2 on 2026-03-11; combined factor 0.49 is
0185|     // correct, but the split row lacks split_den and is dropped by
0186|     // validation, so the split factor is unknown to the distribution check.
0187|     const report = await runWorker('n-a', DECLARED, [
0188|       {
0189|         role: 'prices', fileName: 'prices.csv',
0190|         text: [PRICE_HEADER,
0191|           'X,2026-03-10,100,100,100,100,49,1',
0192|           'X,2026-03-11,49,49,49,49,49,2',
0193|         ].join('\n'),
0194|       },
0195|       {
0196|         role: 'actions', fileName: 'actions.csv',
0197|         text: [ACTION_HEADER,
0198|           'X,2026-03-11,stock_split,,2,',
0199|           'X,2026-03-11,cash_dividend,2,,',
0200|         ].join('\n'),
0201|       },
0202|     ]);
0203|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0204|     // Spec-correct: the split factor in the interval is unknown, so the
0205|     // distribution cannot be confirmed inconsistent (§6.5).
0206|     expect(dist?.status).not.toBe('CONFIRMED_INCONSISTENCY');
0207|   });
0208| });
0209| 
0210| describe('N-14 dropped action row with unrecognized action_type', () => {
0211|   it('distribution is not CONSISTENT when a same-date row of unknown type was dropped', async () => {
0212|     const report = await runWorker('n-b', DECLARED, [
0213|       {
0214|         role: 'prices', fileName: 'prices.csv',
0215|         text: [PRICE_HEADER,
0216|           'X,2026-03-10,100,100,100,100,98,1',
0217|           'X,2026-03-11,100,100,100,100,100,1',
0218|         ].join('\n'),
0219|       },
0220|       {
0221|         role: 'actions', fileName: 'actions.csv',
0222|         text: [ACTION_HEADER,
0223|           'X,2026-03-11,cash_dividend,2,,',
0224|           'X,2026-03-11,dividnd,5,,',
0225|         ].join('\n'),
0226|       },
0227|     ]);
0228|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0229|     // Spec-correct: the dropped row may be a cash distribution of unknown
0230|     // amount; the same-date total is unknown (§6.3/§6.5, R-05 principle).
0231|     expect(dist?.status).not.toBe('CONSISTENT');
0232|   });
0233| });
0234| 
0235| describe('N-15 dropped price row inside a split window', () => {
0236|   it('split is not CONSISTENT when a post-window price row was dropped', async () => {
0237|     const report = await runWorker('n-e', DECLARED, [
0238|       {
0239|         role: 'prices', fileName: 'prices.csv',
0240|         text: [PRICE_HEADER,
0241|           'X,2026-03-09,100,100,100,100,100,1',
0242|           'X,2026-03-10,100,100,100,100,100,1',
0243|           'X,2026-03-11,50,50,50,50,50,2',
0244|           'X,2026-03-12,50,50,50,abc,50,2',
0245|           'X,2026-03-13,50,50,50,50,50,2',
0246|         ].join('\n'),
0247|       },
0248|       {
0249|         role: 'actions', fileName: 'actions.csv',
0250|         text: [ACTION_HEADER, 'X,2026-03-11,stock_split,,2,1'].join('\n'),
0251|       },
0252|     ]);
0253|     const split = report.findings.find((f) => f.category === 'SPLIT');
0254|     // Spec-correct (§6.5 sufficient input): a dropped row inside the
0255|     // judged window means the window input is incomplete.
0256|     expect(split?.status).not.toBe('CONSISTENT');
0257|   });
0258| });
0259| 
0260| // --- Fix-2 ruling branches beyond the round-2 repro set ---------------
0261| 
0262| describe('fix2-1 dropped price row inside a distribution interval', () => {
0263|   it('downgrades a CONSISTENT distribution to INDETERMINATE', async () => {
0264|     const report = await runWorker('f21-dist-price', DECLARED, [
0265|       {
0266|         role: 'prices', fileName: 'prices.csv',
0267|         text: [PRICE_HEADER,
0268|           'X,2026-03-10,100,100,100,100,98,1',
0269|           'X,2026-03-11,100,100,100,abc,100,1',
0270|           'X,2026-03-12,100,100,100,100,100,1',
0271|         ].join('\n'),
0272|       },
0273|       {
0274|         role: 'actions', fileName: 'actions.csv',
0275|         text: [ACTION_HEADER, 'X,2026-03-12,cash_dividend,2,,'].join('\n'),
0276|       },
0277|     ]);
0278|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0279|     expect(dist?.status).toBe('INDETERMINATE');
0280|     const refs = [...(dist?.supportingEvidence ?? []), ...(dist?.counterEvidence ?? [])]
0281|       .flatMap((e) => e.rowRefs.map((r) => r.row));
0282|     expect(refs).toContain(3);
0283|   });
0284| 
0285|   it('downgrades a CONFIRMED distribution to SUSPECTED', async () => {
0286|     const report = await runWorker('f21-dist-price-confirm', DECLARED, [
0287|       {
0288|         role: 'prices', fileName: 'prices.csv',
0289|         text: [PRICE_HEADER,
0290|           'X,2026-03-10,100,100,100,100,90,1',
0291|           'X,2026-03-11,100,100,100,abc,100,1',
0292|           'X,2026-03-12,100,100,100,100,100,1',
0293|         ].join('\n'),
0294|       },
0295|       {
0296|         role: 'actions', fileName: 'actions.csv',
0297|         text: [ACTION_HEADER, 'X,2026-03-12,cash_dividend,2,,'].join('\n'),
0298|       },
0299|     ]);
0300|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0301|     expect(dist?.status).toBe('SUSPECTED_ANOMALY');
0302|   });
0303| 
0304|   it('a dropped price row in one interval does not downgrade another interval', async () => {
0305|     const report = await runWorker('f21-dist-price-isolated', DECLARED, [
0306|       {
0307|         role: 'prices', fileName: 'prices.csv',
0308|         text: [PRICE_HEADER,
0309|           'X,2026-03-09,100,100,100,100,98,1',
0310|           'X,2026-03-10,100,100,100,100,100,1',
0311|           'X,2026-03-11,100,100,100,abc,100,1',
0312|           'X,2026-03-12,100,100,100,100,100,1',
0313|         ].join('\n'),
0314|       },
0315|       {
0316|         role: 'actions', fileName: 'actions.csv',
0317|         text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
0318|       },
0319|     ]);
0320|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0321|     expect(dist?.status).toBe('CONSISTENT');
0322|   });
0323| });
0324| 
0325| describe('fix2-1 dropped split record inside a split window', () => {
0326|   it('downgrades the recorded split check whose window covers the dropped split ex-date', async () => {
0327|     const report = await runWorker('f21-split-dropped-split', DECLARED, [
0328|       {
0329|         role: 'prices', fileName: 'prices.csv',
0330|         text: [PRICE_HEADER,
0331|           'X,2026-03-09,100,100,100,100,100,1',
0332|           'X,2026-03-10,100,100,100,100,100,1',
0333|           'X,2026-03-11,50,50,50,50,50,2',
0334|           'X,2026-03-12,50,50,50,50,50,2',
0335|           'X,2026-03-13,50,50,50,50,50,2',
0336|         ].join('\n'),
0337|       },
0338|       {
0339|         role: 'actions', fileName: 'actions.csv',
0340|         text: [ACTION_HEADER,
0341|           'X,2026-03-11,stock_split,,2,1',
0342|           'X,2026-03-12,stock_split,,3,',
0343|         ].join('\n'),
0344|       },
0345|     ]);
0346|     const split = report.findings.find(
0347|       (f) => f.category === 'SPLIT' && f.eventDate === '2026-03-11',
0348|     );
0349|     expect(split?.status).toBe('INDETERMINATE');
0350|   });
0351| });
0352| 
0353| describe('fix2-1 unattributable dropped rows', () => {
0354|   it('a cash row with an unextractable ex-date downgrades every interval of its symbol', async () => {
0355|     const report = await runWorker('f21-cash-no-exdate', DECLARED, [
0356|       {
0357|         role: 'prices', fileName: 'prices.csv',
0358|         text: [PRICE_HEADER,
0359|           'X,2026-03-10,100,100,100,100,98,1',
0360|           'X,2026-03-11,100,100,100,100,100,1',
0361|         ].join('\n'),
0362|       },
0363|       {
0364|         role: 'actions', fileName: 'actions.csv',
0365|         text: [ACTION_HEADER,
0366|           'X,2026-03-11,cash_dividend,2,,',
0367|           'X,not-a-date,cash_dividend,5,,',
0368|         ].join('\n'),
0369|       },
0370|     ]);
0371|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0372|     expect(dist?.status).toBe('INDETERMINATE');
0373|   });
0374| 
0375|   it('a price row with an unextractable date downgrades the split check', async () => {
0376|     const report = await runWorker('f21-price-no-date', DECLARED, [
0377|       {
0378|         role: 'prices', fileName: 'prices.csv',
0379|         text: [PRICE_HEADER,
0380|           'X,2026-03-09,100,100,100,100,100,1',
0381|           'X,2026-03-10,100,100,100,100,100,1',
0382|           'X,2026-03-11,50,50,50,50,50,2',
0383|           'X,2026-03-12,50,50,50,50,50,2',
0384|           'X,bad-date,50,50,50,50,50,2',
0385|         ].join('\n'),
0386|       },
0387|       {
0388|         role: 'actions', fileName: 'actions.csv',
0389|         text: [ACTION_HEADER, 'X,2026-03-11,stock_split,,2,1'].join('\n'),
0390|       },
0391|     ]);
0392|     const split = report.findings.find((f) => f.category === 'SPLIT');
0393|     expect(split?.status).toBe('INDETERMINATE');
0394|   });
0395| });
0396| 
0397| describe('fix2-1 N-07 chain independence', () => {
0398|   it('the observed chain continues while the theoretical chain is broken', () => {
0399|     const prices = parsePricesCsv([PRICE_HEADER,
0400|       'X,2026-03-09,100,100,100,100,98,1',
0401|       'X,2026-03-10,100,100,100,100,100,1',
0402|       'X,2026-03-11,100,100,100,100,100,1',
0403|       'X,2026-03-12,100,100,100,100,100,1',
0404|     ].join('\n'), 'prices.csv');
0405|     const actions = parseActionsCsv([ACTION_HEADER,
0406|       'X,2026-03-10,cash_dividend,2,,',
0407|       'X,2026-03-11,cash_dividend,,,',
0408|       'X,2026-03-12,cash_dividend,3,,',
0409|     ].join('\n'), 'actions.csv');
0410|     const checks = checkDistributionEvents(prices.rows, actions.rows, DECLARED, [
0411|       {
0412|         role: 'actions', file: 'actions.csv', row: 3, code: 'MISSING_ACTION_FIELD',
0413|         symbol: 'X', exDate: '2026-03-11', actionType: 'cash_dividend',
0414|         reliableSymbol: true, reliableDate: true, reliableActionType: true,
0415|       },
0416|     ]);
0417|     const third = checks.find((c) => c.exDate === '2026-03-12');
0418|     expect(third?.cumulativeObservedMultiplier).toBeDefined();
0419|     const second = checks.find((c) => c.exDate === '2026-03-11');
0420|     expect(second?.interpretations.find((i) => i.kind === 'TOTAL')?.theoreticalMultiplier)
0421|       .toBeUndefined();
0422|   });
0423| });
````

## tests/unit/repro-r2-status.test.ts
SHA-256: a62a6cefb97ba1b6e94bb98c2ad863a0312b9908981dc1c7110e86e7717bb291
Bytes: 10412
Lines: 238

````text
0001| // T013 fix-2 regression set (group fix2-2): migrated from
0002| // evidence/review/repro-r2-candidates.test.ts (N-04, N-05) and
0003| // repro-r2-astra.test.ts (N-06, N-08). Two assertions are rewritten
0004| // under the fix-2 coordinator rulings (see FIX2_REPORT):
0005| // - N-05: uniqueness now lives in the file identity
0006| //   `${role}:${fileName}` (manifest keeps original names), so the
0007| //   assertion checks identity uniqueness and that every RowRef
0008| //   resolves to exactly one manifest entry — the §7.4 property the
0009| //   original assertion proxied.
0010| // - N-08: the ruling accepts the implementation's separation
0011| //   condition, so recorded 21:10 with observed 1.9 stays
0012| //   SUSPECTED_ANOMALY instead of confirming.
0013| import { describe, expect, it } from 'vitest';
0014| import { checkSplitEvent } from '../../src/core/split-audit';
0015| import {
0016|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport,
0017| } from '../../src/core/types';
0018| import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
0019| import { handleAuditRequest } from '../../src/worker/audit.worker';
0020| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0021| 
0022| const DECLARED: AuditConfig = {
0023|   ...DEFAULT_AUDIT_CONFIG,
0024|   priceBasis: 'UNADJUSTED',
0025|   volumeBasis: 'UNADJUSTED',
0026|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0027|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0028| };
0029| 
0030| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0031| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0032| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0033| 
0034| function bytes(text: string): ArrayBuffer {
0035|   const encoded = new TextEncoder().encode(text);
0036|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0037| }
0038| 
0039| async function runWorker(
0040|   requestId: string,
0041|   config: AuditConfig,
0042|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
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
0057| describe('N-04 distribution CONFIRMED under undeclared price basis', () => {
0058|   it('double-count match does not CONFIRM while priceBasis is UNKNOWN', async () => {
0059|     // cash 2 + capital gain 3; observed m = 0.92 = 1 - (2 + 2*3)/100
0060|     // matches DOUBLE_COUNT. With priceBasis UNKNOWN the D/P_prev basis
0061|     // pairing is undeclared (§6.5: CONFIRMED needs a declared basis;
0062|     // session checks already downgrade CONFIRMED under UNKNOWN, R-08).
0063|     const config: AuditConfig = { ...DECLARED, priceBasis: 'UNKNOWN' };
0064|     const report = await runWorker('n-d', config, [
0065|       {
0066|         role: 'prices', fileName: 'prices.csv',
0067|         text: [PRICE_HEADER,
0068|           'X,2026-03-10,100,100,100,100,92,1',
0069|           'X,2026-03-11,100,100,100,100,100,1',
0070|         ].join('\n'),
0071|       },
0072|       {
0073|         role: 'actions', fileName: 'actions.csv',
0074|         text: [ACTION_HEADER,
0075|           'X,2026-03-11,cash_dividend,2,,',
0076|           'X,2026-03-11,capital_gain_distribution,3,,',
0077|         ].join('\n'),
0078|       },
0079|     ]);
0080|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0081|     expect(dist?.status).not.toBe('CONFIRMED_INCONSISTENCY');
0082|   });
0083| 
0084|   it('a plain mismatch also downgrades to SUSPECTED under UNKNOWN basis, and confirms when declared', async () => {
0085|     const files = [
0086|       {
0087|         role: 'prices' as const, fileName: 'prices.csv',
0088|         text: [PRICE_HEADER,
0089|           'X,2026-03-10,100,100,100,100,90,1',
0090|           'X,2026-03-11,100,100,100,100,100,1',
0091|         ].join('\n'),
0092|       },
0093|       {
0094|         role: 'actions' as const, fileName: 'actions.csv',
0095|         text: [ACTION_HEADER, 'X,2026-03-11,cash_dividend,2,,'].join('\n'),
0096|       },
0097|     ];
0098|     const unknown = await runWorker('n04-plain-unknown', { ...DECLARED, priceBasis: 'UNKNOWN' }, files);
0099|     expect(unknown.findings.find((f) => f.category === 'DISTRIBUTION')?.status)
0100|       .toBe('SUSPECTED_ANOMALY');
0101|     const declared = await runWorker('n04-plain-declared', DECLARED, files);
0102|     expect(declared.findings.find((f) => f.category === 'DISTRIBUTION')?.status)
0103|       .toBe('CONFIRMED_INCONSISTENCY');
0104|   });
0105| });
0106| 
0107| describe('N-05 file identity double collision', () => {
0108|   it('every RowRef resolves to exactly one manifest entry when a literal name equals an identity', async () => {
0109|     const report = await runWorker('n-c', DECLARED, [
0110|       {
0111|         role: 'prices', fileName: 'actions:x.csv',
0112|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0113|       },
0114|       {
0115|         role: 'actions', fileName: 'x.csv',
0116|         text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
0117|       },
0118|       {
0119|         role: 'intraday', fileName: 'x.csv',
0120|         text: [INTRA_HEADER, 'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1'].join('\n'),
0121|       },
0122|     ]);
0123|     // Spec-correct (§7.4, fix-2 ruling): identities are unique and each
0124|     // RowRef.file is one of them, mapping to exactly one SHA-256.
0125|     const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
0126|     expect(new Set(identities).size).toBe(identities.length);
0127|     const refs = report.findings.flatMap((f) => [
0128|       ...f.supportingEvidence, ...f.counterEvidence,
0129|     ]).flatMap((e) => e.rowRefs.map((r) => r.file));
0130|     expect(refs.length).toBeGreaterThan(0);
0131|     for (const ref of refs) {
0132|       expect(identities.filter((identity) => identity === ref)).toHaveLength(1);
0133|     }
0134|   });
0135| 
0136|   it('identities stay unique for the Astra triple-collision shape', async () => {
0137|     const report = await runWorker('n05-astra', DECLARED, [
0138|       {
0139|         role: 'prices', fileName: 'data.csv',
0140|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0141|       },
0142|       {
0143|         role: 'actions', fileName: 'data.csv',
0144|         text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
0145|       },
0146|       {
0147|         role: 'intraday', fileName: 'prices:data.csv',
0148|         text: [INTRA_HEADER, 'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1'].join('\n'),
0149|       },
0150|     ]);
0151|     const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
0152|     expect(new Set(identities).size).toBe(3);
0153|     expect(identities).toContain('intraday:prices:data.csv');
0154|   });
0155| });
0156| 
0157| describe('N-06 non-numeric integer input classification', () => {
0158|   it('volume "N/A" is input insufficiency, not a confirmed formula violation', async () => {
0159|     const report = await runWorker('n06a', DECLARED, [
0160|       {
0161|         role: 'prices', fileName: 'prices.csv',
0162|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,N/A'].join('\n'),
0163|       },
0164|     ]);
0165|     const validation = report.findings.filter((f) => f.category === 'VALIDATION');
0166|     expect(validation.length).toBeGreaterThan(0);
0167|     expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTENCY')).toBe(true);
0168|   });
0169| 
0170|   it('split_num "unknown" is input insufficiency, not a confirmed formula violation', async () => {
0171|     const report = await runWorker('n06b', DECLARED, [
0172|       {
0173|         role: 'prices', fileName: 'prices.csv',
0174|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0175|       },
0176|       {
0177|         role: 'actions', fileName: 'actions.csv',
0178|         text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,unknown,1'].join('\n'),
0179|       },
0180|     ]);
0181|     const validation = report.findings.filter((f) => f.category === 'VALIDATION');
0182|     expect(validation.length).toBeGreaterThan(0);
0183|     expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTENCY')).toBe(true);
0184|   });
0185| 
0186|   it('a parsed but misdirected split ratio still confirms (deterministic contradiction)', async () => {
0187|     const report = await runWorker('n06c', DECLARED, [
0188|       {
0189|         role: 'prices', fileName: 'prices.csv',
0190|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0191|       },
0192|       {
0193|         role: 'actions', fileName: 'actions.csv',
0194|         text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,1,2'].join('\n'),
0195|       },
0196|     ]);
0197|     const validation = report.findings.filter((f) => f.category === 'VALIDATION');
0198|     expect(validation.some((f) => f.code === 'INVALID_SPLIT_RATIO'
0199|       && f.status === 'CONFIRMED_INCONSISTENCY')).toBe(true);
0200|   });
0201| });
0202| 
0203| describe('N-08 alternative candidate separation condition (fix-2 ruling)', () => {
0204|   it('recorded 21:10 with observed 1.9 stays SUSPECTED: the 2.0 candidate is not separated from 2.1', () => {
0205|     const prices = parsePricesCsv([PRICE_HEADER,
0206|       'X,2026-03-09,190,190,190,190,190,1',
0207|       'X,2026-03-10,190,190,190,190,190,1',
0208|       'X,2026-03-11,100,100,100,100,100,2',
0209|       'X,2026-03-12,100,100,100,100,100,2',
0210|     ].join('\n'), 'prices.csv');
0211|     const actions = parseActionsCsv([ACTION_HEADER,
0212|       'X,2026-03-11,stock_split,,21,10',
0213|     ].join('\n'), 'actions.csv');
0214|     const check = checkSplitEvent(prices.rows, actions.rows[0]!, DECLARED);
0215|     // Fix-2 N-08 ruling: the separation condition stands. Candidate 2.0
0216|     // is within 8% of the recorded 2.1, so observed 1.9 cannot
0217|     // deterministically distinguish the candidate from the record.
0218|     expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
0219|     expect(check.counterEvidence.some((e) => e.formulaId === 'SPLIT.PRICE_DEVIATION_UNCONFIRMED'))
0220|       .toBe(true);
0221|   });
0222| 
0223|   it('a separated alternative still confirms: recorded 3:1 with observed 2.0', () => {
0224|     const prices = parsePricesCsv([PRICE_HEADER,
0225|       'X,2026-03-09,200,200,200,200,200,1',
0226|       'X,2026-03-10,200,200,200,200,200,1',
0227|       'X,2026-03-11,100,100,100,100,100,2',
0228|       'X,2026-03-12,100,100,100,100,100,2',
0229|     ].join('\n'), 'prices.csv');
0230|     const actions = parseActionsCsv([ACTION_HEADER,
0231|       'X,2026-03-11,stock_split,,3,1',
0232|     ].join('\n'), 'actions.csv');
0233|     const check = checkSplitEvent(prices.rows, actions.rows[0]!, DECLARED);
0234|     expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
0235|     expect(check.counterEvidence.some((e) => e.formulaId === 'SPLIT.ALTERNATIVE_FACTOR_MATCH'))
0236|       .toBe(true);
0237|   });
0238| });
````

## tests/unit/repro-r22-r23-r24-input.test.ts
SHA-256: 8eeaa831303b2c423d5a5bde6ee0346b6636ae2ef6442bad16e8162534e2fa26
Bytes: 2550
Lines: 57

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| import { describe, expect, it } from 'vitest';
0004| import { validatePriceRows } from '../../src/core/validate';
0005| import { parsePricesCsv } from '../../src/io/csv';
0006| import { previewHeaders } from '../../src/ui/ImportWizard';
0007| 
0008| const PRICES_WITH_ADJ = [
0009|   'symbol,date,open,high,low,close,adj_close,volume',
0010|   'X,2026-03-06,100,100,100,100,98,1',
0011|   'X,2026-03-09,100,100,100,100,100,1',
0012| ].join('\n');
0013| 
0014| describe('R-22 unmapped optional field is still auto-matched', () => {
0015|   it('a field the user unmapped contributes no values', () => {
0016|     // Coordinator ruling R-22: the UI represents "(none)" with the ''
0017|     // sentinel (the original repro deleted the key; the ruling defines
0018|     // '' as do-not-read, so the setup uses the sentinel — the assertion
0019|     // that the unmapped field contributes no values is unchanged).
0020|     const result = parsePricesCsv(PRICES_WITH_ADJ, 'prices.csv', {
0021|       mapping: { date: 'date', open: 'open', high: 'high', low: 'low', close: 'close', volume: 'volume', adj_close: '' },
0022|     });
0023|     expect(result.rows[0]?.adjClose).toBeUndefined();
0024|   });
0025| 
0026|   it('a required field mapped to the sentinel is a missing-column error', () => {
0027|     const result = parsePricesCsv(PRICES_WITH_ADJ, 'prices.csv', {
0028|       mapping: { date: 'date', open: 'open', high: 'high', low: 'low', close: '', volume: 'volume' },
0029|     });
0030|     expect(result.rows).toHaveLength(0);
0031|     expect(result.issues.some((issue) => issue.code === 'MISSING_REQUIRED_COLUMN')).toBe(true);
0032|   });
0033| });
0034| 
0035| describe('R-23 header preview disagrees with the real parser', () => {
0036|   it('preview keeps a quoted comma header as one column', () => {
0037|     const text = [
0038|       'symbol,date,open,high,low,"Closing, Price",volume',
0039|       'X,2026-03-10,100,100,100,100,10',
0040|     ].join('\n');
0041|     const preview = previewHeaders(text);
0042|     const parsed = parsePricesCsv(text, 'prices.csv', { mapping: { close: 'Closing, Price' } });
0043|     expect(preview).toContain('Closing, Price');
0044|   });
0045| });
0046| 
0047| describe('R-24 invalid first row occupies the dedupe key', () => {
0048|   it('the valid second row for the same symbol+date survives validation', () => {
0049|     const parsed = parsePricesCsv([
0050|       'symbol,date,open,high,low,close,adj_close,volume',
0051|       'X,2026-03-10,0,0,0,0,0,1',
0052|       'X,2026-03-10,100,100,100,100,100,1',
0053|     ].join('\n'), 'prices.csv');
0054|     const validated = validatePriceRows(parsed.rows);
0055|     expect(validated.rows).toHaveLength(1);
0056|   });
0057| });
````

## tests/unit/repro-r3-astra.test.ts
SHA-256: 8a687e677c0898b3081800f51a7caf7358d05ae26ce6552545ccc32fcddeff22
Bytes: 10497
Lines: 245

````text
0001| // Migrated from evidence/review/ after fix-3 turned every assertion green;
0002| // assertions unchanged. Regression set for M-01..M-07 + M-10.
0003| // T013 round 3: coordinator reproductions of Astra findings
0004| // M-01..M-07 (evidence/review/astra_final_round3.md) plus M-10
0005| // (signed-integer classification, from Astra's observation).
0006| // Assertions state spec-correct behaviour; a failing assertion
0007| // reproduces the defect through the real Worker pipeline.
0008| import { describe, expect, it } from 'vitest';
0009| import {
0010|   DEFAULT_AUDIT_CONFIG, validateAuditReportShape,
0011|   type AuditConfig, type AuditReport,
0012| } from '../../src/core/types';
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
0053| describe('M-01 multiple malformed fields in one record', () => {
0054|   it('second malformed field (symbol) must not be trusted for session attribution', async () => {
0055|     const report = await runWorker('m01a', [
0056|       {
0057|         role: 'prices', fileName: 'prices.csv',
0058|         text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0059|       },
0060|       {
0061|         role: 'intraday', fileName: 'intraday.csv',
0062|         text: [`note,${INTRA_HEADER}`,
0063|           'a,X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0064|           '"a"b,"Y"z,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n'),
0065|       },
0066|     ]);
0067|     const xSession = byCategory(report, 'SESSION', 'X');
0068|     expect(xSession.length).toBeGreaterThan(0);
0069|     // The recovered symbol "Yz" is a guess; the row is unattributable
0070|     // and must downgrade X's session check too.
0071|     expect(xSession.every((f) => f.status !== 'CONSISTENT')).toBe(true);
0072|   });
0073| 
0074|   it('second malformed field (action_type) must not be trusted as known cash', async () => {
0075|     const prices = [PRICE_HEADER,
0076|       'X,2026-03-09,100,100,100,100,100,1',
0077|       'X,2026-03-10,50,50,50,50,50,2'].join('\n');
0078|     const report = await runWorker('m01b', [
0079|       { role: 'prices', fileName: 'prices.csv', text: prices },
0080|       {
0081|         role: 'actions', fileName: 'actions.csv',
0082|         text: [ACTION_HEADER,
0083|           'X,2026-03-10,stock_split,,2,1',
0084|           '"X"z,2026-03-10,"cash_"dividend,2,,'].join('\n'),
0085|       },
0086|     ]);
0087|     // action_type recovered as cash_dividend is a guess; the row may
0088|     // be a split, so the split check must downgrade as well.
0089|     expect(byCategory(report, 'SPLIT', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0090|     expect(byCategory(report, 'DISTRIBUTION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0091|   });
0092| });
0093| 
0094| describe('M-02 unterminated quote swallowing later records', () => {
0095|   it('a swallowed conflicting bar must not leave the session CONSISTENT', async () => {
0096|     const prices = [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n');
0097|     const control = await runWorker('m02-control', [
0098|       { role: 'prices', fileName: 'prices.csv', text: prices },
0099|       {
0100|         role: 'intraday', fileName: 'intraday.csv',
0101|         text: [INTRA_HEADER,
0102|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0103|           'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n'),
0104|       },
0105|     ]);
0106|     expect(byCategory(control, 'SESSION', 'X')[0]?.status).toBe('CONFIRMED_INCONSISTENCY');
0107| 
0108|     const report = await runWorker('m02', [
0109|       { role: 'prices', fileName: 'prices.csv', text: prices },
0110|       {
0111|         role: 'intraday', fileName: 'intraday.csv',
0112|         text: [INTRA_HEADER,
0113|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0114|           'Y,2026-03-10,"bad',
0115|           'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n'),
0116|       },
0117|     ]);
0118|     // The unparsed tail may contain X records; X cannot be verified.
0119|     expect(byCategory(report, 'SESSION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0120|   });
0121| });
0122| 
0123| describe('M-03 dropped daily bar must reach the session check', () => {
0124|   const intraday = [INTRA_HEADER,
0125|     'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n');
0126|   const dupA = 'X,2026-03-10,50,50,50,50,50,2';
0127|   const dupB = 'X,2026-03-10,70,70,70,70,50,2';
0128| 
0129|   it('conflicting duplicate daily bars: session is INDETERMINATE in both orders', async () => {
0130|     for (const [id, rows] of [['m03a', [dupA, dupB]], ['m03b', [dupB, dupA]]] as const) {
0131|       const report = await runWorker(id, [
0132|         { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, ...rows].join('\n') },
0133|         { role: 'intraday', fileName: 'intraday.csv', text: intraday },
0134|       ]);
0135|       const session = byCategory(report, 'SESSION', 'X')[0];
0136|       expect(session?.status).toBe('INDETERMINATE');
0137|       const refs = [
0138|         ...session!.supportingEvidence.flatMap((e) => e.rowRefs),
0139|         ...session!.counterEvidence.flatMap((e) => e.rowRefs),
0140|       ];
0141|       // The dropped competing daily bar (physical row 3) is cited.
0142|       expect(refs).toContainEqual({ file: 'prices:prices.csv', row: 3 });
0143|     }
0144|   });
0145| });
0146| 
0147| describe('M-04 whole-file rejection evidence', () => {
0148|   it('an over-limit actions file marks split hypotheses as lacking action input', async () => {
0149|     const prices = [PRICE_HEADER,
0150|       'X,2026-03-09,100,100,100,100,100,1',
0151|       'X,2026-03-10,50,50,50,50,50,2'].join('\n');
0152|     const actions = [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1',
0153|       ...Array.from({ length: 10000 }, () => 'X,2026-03-10,cash_dividend,2,,')].join('\n');
0154|     const report = await runWorker('m04', [
0155|       { role: 'prices', fileName: 'prices.csv', text: prices },
0156|       { role: 'actions', fileName: 'actions.csv', text: actions },
0157|     ]);
0158|     expect(report.findings.some((f) => f.code === 'TOO_MANY_ROWS')).toBe(true);
0159|     const split = byCategory(report, 'SPLIT', 'X')[0];
0160|     expect(split).toBeDefined();
0161|     expect(split!.status).not.toBe('CONSISTENT');
0162|     const missing = split!.missingEvidence.join(' ');
0163|     // The hypothesis must not assert that no record exists when the
0164|     // actions file was rejected unread.
0165|     expect(missing).toMatch(/unavailable|rejected|over.*limit|TOO_MANY_ROWS/i);
0166|   });
0167| });
0168| 
0169| describe('M-05 reliable date must bound unattributable cash propagation', () => {
0170|   it('dropped cash row dated after the interval does not downgrade it', async () => {
0171|     const report = await runWorker('m05', [
0172|       {
0173|         role: 'prices', fileName: 'prices.csv',
0174|         text: [PRICE_HEADER,
0175|           'X,2026-03-09,100,100,100,100,98,1',
0176|           'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0177|       },
0178|       {
0179|         role: 'actions', fileName: 'actions.csv',
0180|         text: [ACTION_HEADER,
0181|           'X,2026-03-10,cash_dividend,2,,',
0182|           ',2026-03-11,cash_dividend,2,,'].join('\n'),
0183|       },
0184|     ]);
0185|     const dist = byCategory(report, 'DISTRIBUTION', 'X')
0186|       .find((f) => f.eventDate === '2026-03-10');
0187|     expect(dist?.status).toBe('CONSISTENT');
0188|   });
0189| });
0190| 
0191| describe('M-06 unattributable split row evidence wording', () => {
0192|   it('missingEvidence does not claim the row is certainly inside the interval', async () => {
0193|     const report = await runWorker('m06', [
0194|       {
0195|         role: 'prices', fileName: 'prices.csv',
0196|         text: [PRICE_HEADER,
0197|           'X,2026-03-09,100,100,100,100,98,1',
0198|           'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0199|       },
0200|       {
0201|         role: 'actions', fileName: 'actions.csv',
0202|         text: [ACTION_HEADER,
0203|           'X,2026-03-10,cash_dividend,2,,',
0204|           'X,xxx,stock_split,,x,1'].join('\n'),
0205|       },
0206|     ]);
0207|     const dist = byCategory(report, 'DISTRIBUTION', 'X')[0];
0208|     expect(dist?.status).toBe('INDETERMINATE');
0209|     expect(dist!.missingEvidence.join(' ')).not.toContain('inside the observation interval were dropped');
0210|   });
0211| });
0212| 
0213| describe('M-07 manifest row count for blank-but-erroneous records', () => {
0214|   it('an unterminated lone quote counts as a data record', async () => {
0215|     const report = await runWorker('m07', [
0216|       {
0217|         role: 'prices', fileName: 'prices.csv',
0218|         text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0219|       },
0220|       {
0221|         role: 'intraday', fileName: 'intraday.csv',
0222|         text: [INTRA_HEADER,
0223|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0224|           '"'].join('\n'),
0225|       },
0226|     ]);
0227|     const entry = report.inputManifest.find((e) => e.role === 'intraday');
0228|     expect(entry?.rowCount).toBe(2);
0229|     expect(validateAuditReportShape(report)).toEqual([]);
0230|   });
0231| });
0232| 
0233| describe('M-10 signed integer classification (coordinator elevation of Astra observation)', () => {
0234|   it('volume=-1 is a parsed domain violation (CONFIRMED), not a parse failure', async () => {
0235|     const report = await runWorker('m10', [
0236|       {
0237|         role: 'prices', fileName: 'prices.csv',
0238|         text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,-1'].join('\n'),
0239|       },
0240|     ]);
0241|     const validation = report.findings.find((f) => f.category === 'VALIDATION');
0242|     expect(validation?.code).toBe('INVALID_VOLUME');
0243|     expect(validation?.status).toBe('CONFIRMED_INCONSISTENCY');
0244|   });
0245| });
````

## tests/unit/repro-r3-coordinator.test.ts
SHA-256: 81b931d2a75e71a8c807683be91e9642422769b982191ba31544f6b51d9e3ac3
Bytes: 20817
Lines: 489

````text
0001| // Migrated from evidence/review/ after fix-3 turned every assertion green;
0002| // assertions unchanged. Regression set for M-08/M-09 + propagation controls.
0003| // T013 round 3 coordinator probes: droppedRows propagation matrix
0004| // combinations + candidate defects spotted while reading the fix-2
0005| // code. Assertions state spec-correct behaviour (PROJECT_BOOK
0006| // §6.3/§6.5, Plan §0: dropped rows only downgrade, never upgrade;
0007| // unreliable attribution is treated as unattributable). A failing
0008| // assertion reproduces a defect; passing control assertions pin
0009| // correct boundary behaviour.
0010| import { describe, expect, it } from 'vitest';
0011| import {
0012|   DEFAULT_AUDIT_CONFIG, validateAuditReportShape,
0013|   type AuditConfig, type AuditReport,
0014| } from '../../src/core/types';
0015| import { handleAuditRequest } from '../../src/worker/audit.worker';
0016| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0017| 
0018| const DECLARED: AuditConfig = {
0019|   ...DEFAULT_AUDIT_CONFIG,
0020|   priceBasis: 'UNADJUSTED',
0021|   volumeBasis: 'UNADJUSTED',
0022|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0023|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0024| };
0025| 
0026| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0027| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0028| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0029| 
0030| function bytes(text: string): ArrayBuffer {
0031|   const encoded = new TextEncoder().encode(text);
0032|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0033| }
0034| 
0035| async function runWorker(
0036|   requestId: string,
0037|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0038|   config: AuditConfig = DECLARED,
0039| ): Promise<AuditReport> {
0040|   const responses: WorkerResponse[] = [];
0041|   const request: WorkerRequest = {
0042|     type: 'AUDIT',
0043|     requestId,
0044|     config,
0045|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0046|   };
0047|   await handleAuditRequest(request, (r) => responses.push(r));
0048|   const result = responses.find((r) => r.type === 'RESULT');
0049|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0050|   return result.report;
0051| }
0052| 
0053| const splitFinding = (report: AuditReport, symbol = 'X') =>
0054|   report.findings.find((f) => f.category === 'SPLIT' && f.symbol === symbol);
0055| const distFindings = (report: AuditReport, symbol = 'X') =>
0056|   report.findings.filter((f) => f.category === 'DISTRIBUTION' && f.symbol === symbol);
0057| const sessionFindings = (report: AuditReport, symbol = 'X') =>
0058|   report.findings.filter((f) => f.category === 'SESSION' && f.symbol === symbol);
0059| 
0060| // A clean 2:1 split: five pre rows at 100 (volume 1), post rows at 50
0061| // (volume 2), ex-date 2026-03-11. Full pre window starts 2026-03-04.
0062| const SPLIT_PRICES = [
0063|   'X,2026-03-04,100,100,100,100,100,1',
0064|   'X,2026-03-05,100,100,100,100,100,1',
0065|   'X,2026-03-06,100,100,100,100,100,1',
0066|   'X,2026-03-09,100,100,100,100,100,1',
0067|   'X,2026-03-10,100,100,100,100,100,1',
0068|   'X,2026-03-11,50,50,50,50,50,2',
0069|   'X,2026-03-12,50,50,50,50,50,2',
0070|   'X,2026-03-13,50,50,50,50,50,2',
0071| ];
0072| const SPLIT_ACTION = 'X,2026-03-11,stock_split,,2,1';
0073| 
0074| describe('P1 candidate: RAGGED_ROW attribution reliability', () => {
0075|   it('extra leading cell must not misattribute a dropped price row to another symbol', async () => {
0076|     // The ragged row has 9 cells (header has 8): a leading stray cell
0077|     // shifts every field right, so index-based extraction reads
0078|     // symbol "Y" and no date. The row's cells otherwise describe an X
0079|     // price row dated 2026-03-12, inside the split post window.
0080|     // Spec-correct: ragged alignment is unreliable, so the row is
0081|     // unattributable and the X split check must downgrade.
0082|     const report = await runWorker('p1a', [
0083|       {
0084|         role: 'prices', fileName: 'prices.csv',
0085|         text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
0086|           'Y,X,2026-03-12,50,50,50,50,50,2',
0087|           ...SPLIT_PRICES.slice(7)].join('\n'),
0088|       },
0089|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
0090|     ]);
0091|     const finding = splitFinding(report);
0092|     expect(finding).toBeDefined();
0093|     expect(finding!.status).not.toBe('CONSISTENT');
0094|   });
0095| 
0096|   it('extra date-like cell must not move a dropped price row outside the window', async () => {
0097|     // 9-cell ragged row: index extraction reads date 2026-03-03
0098|     // (before the full pre window, hence "not covered"), while the
0099|     // row's remaining cells describe 2026-03-12. Spec-correct:
0100|     // unattributable, so the split check downgrades.
0101|     const report = await runWorker('p1b', [
0102|       {
0103|         role: 'prices', fileName: 'prices.csv',
0104|         text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
0105|           'X,2026-03-03,2026-03-12,50,50,50,50,50,2',
0106|           ...SPLIT_PRICES.slice(7)].join('\n'),
0107|       },
0108|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
0109|     ]);
0110|     const finding = splitFinding(report);
0111|     expect(finding).toBeDefined();
0112|     expect(finding!.status).not.toBe('CONSISTENT');
0113|   });
0114| });
0115| 
0116| describe('P3 boundary controls: window-edge and interval-edge dropped rows', () => {
0117|   it('dropped price row before a full pre window does not downgrade the split', async () => {
0118|     const report = await runWorker('p3a', [
0119|       {
0120|         role: 'prices', fileName: 'prices.csv',
0121|         text: [PRICE_HEADER,
0122|           'X,2026-03-03,abc,100,100,100,100,1',
0123|           ...SPLIT_PRICES].join('\n'),
0124|       },
0125|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
0126|     ]);
0127|     expect(splitFinding(report)?.status).toBe('CONSISTENT');
0128|   });
0129| 
0130|   it('dropped price row inside a short pre-window span downgrades the split', async () => {
0131|     // Only two surviving pre rows: the window would have included a
0132|     // 2026-03-06 row, so its loss makes the window incomplete.
0133|     const report = await runWorker('p3b', [
0134|       {
0135|         role: 'prices', fileName: 'prices.csv',
0136|         text: [PRICE_HEADER,
0137|           'X,2026-03-06,abc,100,100,100,100,1',
0138|           'X,2026-03-09,100,100,100,100,100,1',
0139|           'X,2026-03-10,100,100,100,100,100,1',
0140|           'X,2026-03-11,50,50,50,50,50,2',
0141|           'X,2026-03-12,50,50,50,50,50,2'].join('\n'),
0142|       },
0143|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
0144|     ]);
0145|     expect(splitFinding(report)?.status).toBe('INDETERMINATE');
0146|   });
0147| 
0148|   it('dropped cash row after the interval does not downgrade the interval conclusion', async () => {
0149|     const report = await runWorker('p3c', [
0150|       {
0151|         role: 'prices', fileName: 'prices.csv',
0152|         text: [PRICE_HEADER,
0153|           'X,2026-03-09,100,100,100,100,98,1',
0154|           'X,2026-03-10,100,100,100,100,100,1',
0155|           'X,2026-03-11,100,100,100,100,100,1'].join('\n'),
0156|       },
0157|       {
0158|         role: 'actions', fileName: 'actions.csv',
0159|         text: [ACTION_HEADER,
0160|           'X,2026-03-10,cash_dividend,2,,',
0161|           'X,2026-03-12,cash_dividend,,,'].join('\n'),
0162|       },
0163|     ]);
0164|     const first = distFindings(report).find((f) => f.eventDate === '2026-03-10');
0165|     expect(first?.status).toBe('CONSISTENT');
0166|   });
0167| 
0168|   it('dropped split record on the prevRow date does not downgrade the distribution', async () => {
0169|     // Split ex-date equals the interval's prevRow date: both interval
0170|     // endpoints already trade ex-split, so the factor cannot enter
0171|     // the interval multiplier.
0172|     const report = await runWorker('p3d', [
0173|       {
0174|         role: 'prices', fileName: 'prices.csv',
0175|         text: [PRICE_HEADER,
0176|           'X,2026-03-09,100,100,100,100,98,1',
0177|           'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0178|       },
0179|       {
0180|         role: 'actions', fileName: 'actions.csv',
0181|         text: [ACTION_HEADER,
0182|           'X,2026-03-09,stock_split,,2,',
0183|           'X,2026-03-10,cash_dividend,2,,'].join('\n'),
0184|       },
0185|     ]);
0186|     const dist = distFindings(report).find((f) => f.eventDate === '2026-03-10');
0187|     expect(dist?.status).toBe('CONSISTENT');
0188|   });
0189| });
0190| 
0191| describe('P8/P9 downgrade direction: CONFIRMED becomes SUSPECTED, never INDETERMINATE or stays', () => {
0192|   it('split confirmation downgrades to SUSPECTED when a window price row was dropped', async () => {
0193|     // Recorded 3:1, prices follow 2:1 (alternative factor match ->
0194|     // CONFIRMED without the dropped row).
0195|     const report = await runWorker('p8', [
0196|       {
0197|         role: 'prices', fileName: 'prices.csv',
0198|         text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
0199|           'X,2026-03-12,abc,50,50,50,50,2',
0200|           ...SPLIT_PRICES.slice(7)].join('\n'),
0201|       },
0202|       {
0203|         role: 'actions', fileName: 'actions.csv',
0204|         text: [ACTION_HEADER, 'X,2026-03-11,stock_split,,3,1'].join('\n'),
0205|       },
0206|     ]);
0207|     expect(splitFinding(report)?.status).toBe('SUSPECTED_ANOMALY');
0208|   });
0209| 
0210|   it('distribution confirmation downgrades to SUSPECTED when an interval price row was dropped', async () => {
0211|     // Cash 2 + capital gain 3, m=0.92 -> DOUBLE_COUNT match ->
0212|     // CONFIRMED without the dropped row.
0213|     const report = await runWorker('p9', [
0214|       {
0215|         role: 'prices', fileName: 'prices.csv',
0216|         text: [PRICE_HEADER,
0217|           'X,2026-03-09,100,100,100,100,92,1',
0218|           'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0219|       },
0220|       {
0221|         role: 'actions', fileName: 'actions.csv',
0222|         text: [ACTION_HEADER,
0223|           'X,2026-03-10,cash_dividend,2,,',
0224|           'X,2026-03-10,capital_gain_distribution,3,,'].join('\n'),
0225|       },
0226|     ]);
0227|     // Control: no dropped row -> CONFIRMED.
0228|     expect(distFindings(report)[0]?.status).toBe('CONFIRMED_INCONSISTENCY');
0229| 
0230|     const withDropped = await runWorker('p9b', [
0231|       {
0232|         role: 'prices', fileName: 'prices.csv',
0233|         text: [PRICE_HEADER,
0234|           'X,2026-03-09,100,100,100,100,92,1',
0235|           'X,2026-03-09,abc,100,100,100,100,1',
0236|           'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0237|       },
0238|       {
0239|         role: 'actions', fileName: 'actions.csv',
0240|         text: [ACTION_HEADER,
0241|           'X,2026-03-10,cash_dividend,2,,',
0242|           'X,2026-03-10,capital_gain_distribution,3,,'].join('\n'),
0243|       },
0244|     ]);
0245|     expect(distFindings(withDropped)[0]?.status).toBe('SUSPECTED_ANOMALY');
0246|   });
0247| });
0248| 
0249| describe('P6 validation-channel dropped price row', () => {
0250|   it('INVALID_OHLC price row inside the split window downgrades like a parse drop', async () => {
0251|     const report = await runWorker('p6', [
0252|       {
0253|         role: 'prices', fileName: 'prices.csv',
0254|         text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
0255|           'X,2026-03-12,50,40,60,50,50,2',
0256|           ...SPLIT_PRICES.slice(7)].join('\n'),
0257|       },
0258|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
0259|     ]);
0260|     expect(splitFinding(report)?.status).toBe('INDETERMINATE');
0261|     const validation = report.findings.find((f) => f.code === 'INVALID_OHLC');
0262|     expect(validation?.status).toBe('CONFIRMED_INCONSISTENCY');
0263|   });
0264| });
0265| 
0266| describe('P7/P10/P11/P12 session and cross-symbol propagation', () => {
0267|   const sessionPrices = [
0268|     'X,2026-03-10,100,110,90,105,105,10',
0269|     'Y,2026-03-10,100,110,90,105,105,10',
0270|   ];
0271|   const sessionBars = (symbol: string) => [
0272|     `${symbol},2026-03-10,2026-03-10T09:30:00Z,regular,100,110,95,102,4`,
0273|     `${symbol},2026-03-10,2026-03-10T10:00:00Z,regular,102,108,90,105,6`,
0274|   ];
0275| 
0276|   it('dropped intraday row with calendar-invalid session_date downgrades only its symbol', async () => {
0277|     const report = await runWorker('p7', [
0278|       { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, ...sessionPrices].join('\n') },
0279|       {
0280|         role: 'intraday', fileName: 'intraday.csv',
0281|         text: [INTRA_HEADER, ...sessionBars('X'), ...sessionBars('Y'),
0282|           'X,2026-02-30,2026-03-10T11:00:00Z,regular,105,106,104,105,1'].join('\n'),
0283|       },
0284|     ]);
0285|     expect(sessionFindings(report, 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0286|     expect(sessionFindings(report, 'Y')[0]?.status).toBe('CONSISTENT');
0287|   });
0288| 
0289|   it('dropped daily bar leaves the session check INDETERMINATE, never CONSISTENT', async () => {
0290|     const report = await runWorker('p10', [
0291|       {
0292|         role: 'prices', fileName: 'prices.csv',
0293|         text: [PRICE_HEADER, 'X,2026-03-10,abc,110,90,105,105,10'].join('\n'),
0294|       },
0295|       {
0296|         role: 'intraday', fileName: 'intraday.csv',
0297|         text: [INTRA_HEADER, ...sessionBars('X')].join('\n'),
0298|       },
0299|     ]);
0300|     expect(sessionFindings(report, 'X')[0]?.status).toBe('INDETERMINATE');
0301|   });
0302| 
0303|   it('unattributable dropped action row downgrades distribution checks of every symbol', async () => {
0304|     const report = await runWorker('p11', [
0305|       {
0306|         role: 'prices', fileName: 'prices.csv',
0307|         text: [PRICE_HEADER,
0308|           'X,2026-03-09,100,100,100,100,98,1',
0309|           'X,2026-03-10,100,100,100,100,100,1',
0310|           'Y,2026-03-09,100,100,100,100,98,1',
0311|           'Y,2026-03-10,100,100,100,100,100,1'].join('\n'),
0312|       },
0313|       {
0314|         role: 'actions', fileName: 'actions.csv',
0315|         text: [ACTION_HEADER,
0316|           'X,2026-03-10,cash_dividend,2,,',
0317|           'Y,2026-03-10,cash_dividend,2,,',
0318|           ',2026-03-10,cash_dividend,5,,'].join('\n'),
0319|       },
0320|     ]);
0321|     expect(distFindings(report, 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0322|     expect(distFindings(report, 'Y').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0323|   });
0324| 
0325|   it('dropped price row for X does not downgrade the Y split check', async () => {
0326|     const yPrices = SPLIT_PRICES.map((row) => row.replace(/^X/, 'Y'));
0327|     const report = await runWorker('p12', [
0328|       {
0329|         role: 'prices', fileName: 'prices.csv',
0330|         text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
0331|           'X,2026-03-12,abc,50,50,50,50,2',
0332|           ...SPLIT_PRICES.slice(7), ...yPrices].join('\n'),
0333|       },
0334|       {
0335|         role: 'actions', fileName: 'actions.csv',
0336|         text: [ACTION_HEADER, SPLIT_ACTION, 'Y,2026-03-11,stock_split,,2,1'].join('\n'),
0337|       },
0338|     ]);
0339|     expect(splitFinding(report, 'X')?.status).toBe('INDETERMINATE');
0340|     expect(splitFinding(report, 'Y')?.status).toBe('CONSISTENT');
0341|   });
0342| });
0343| 
0344| describe('P4 tokenizer probes', () => {
0345|   it('unterminated quote in the symbol field makes the action row unattributable', async () => {
0346|     const report = await runWorker('p4a', [
0347|       {
0348|         role: 'prices', fileName: 'prices.csv',
0349|         text: [PRICE_HEADER,
0350|           'X,2026-03-09,100,100,100,100,98,1',
0351|           'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0352|       },
0353|       {
0354|         role: 'actions', fileName: 'actions.csv',
0355|         text: [ACTION_HEADER,
0356|           'X,2026-03-10,cash_dividend,2,,',
0357|           '"X,2026-03-10,cash_dividend,5,,'].join('\n'),
0358|       },
0359|     ]);
0360|     const validation = report.findings.find((f) => f.code === 'PARSE_UNTERMINATED_QUOTE');
0361|     expect(validation).toBeDefined();
0362|     expect(distFindings(report).every((f) => f.status !== 'CONSISTENT')).toBe(true);
0363|     expect(validateAuditReportShape(report)).toEqual([]);
0364|   });
0365| 
0366|   it('malformed quote on the amount field keeps symbol/date attribution', async () => {
0367|     const report = await runWorker('p4b', [
0368|       {
0369|         role: 'prices', fileName: 'prices.csv',
0370|         text: [PRICE_HEADER,
0371|           'X,2026-03-09,100,100,100,100,98,1',
0372|           'X,2026-03-10,100,100,100,100,100,1',
0373|           'Y,2026-03-09,100,100,100,100,98,1',
0374|           'Y,2026-03-10,100,100,100,100,100,1'].join('\n'),
0375|       },
0376|       {
0377|         role: 'actions', fileName: 'actions.csv',
0378|         text: [ACTION_HEADER,
0379|           'X,2026-03-10,cash_dividend,2,,',
0380|           'Y,2026-03-10,cash_dividend,2,,',
0381|           'X,2026-03-10,cash_dividend,"5"x,,'].join('\n'),
0382|       },
0383|     ]);
0384|     expect(distFindings(report, 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0385|     expect(distFindings(report, 'Y')[0]?.status).toBe('CONSISTENT');
0386|   });
0387| 
0388|   it('BOM + CRLF + quoted CRLF keep physical row numbers', async () => {
0389|     const text = '\uFEFF' + [PRICE_HEADER,
0390|       'X,2026-03-09,100,100,100,100,98,1',
0391|       '"X\r\nZ",2026-03-10,100,100,100,100,100,1',
0392|       'X,2026-03-10,abc,100,100,100,100,1',
0393|     ].join('\r\n') + '\r\n';
0394|     const report = await runWorker('p4c', [
0395|       { role: 'prices', fileName: 'prices.csv', text },
0396|       {
0397|         role: 'actions', fileName: 'actions.csv',
0398|         text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
0399|       },
0400|     ]);
0401|     // Physical lines: 1 header, 2 X 03-09, 3-4 quoted record (CRLF
0402|     // inside quotes), 5 the INVALID_NUMBER row.
0403|     const validation = report.findings.find((f) => f.code === 'INVALID_NUMBER');
0404|     expect(validation).toBeDefined();
0405|     const refs = validation!.supportingEvidence.flatMap((e) => e.rowRefs);
0406|     expect(refs).toContainEqual({ file: 'prices:prices.csv', row: 5 });
0407|     expect(validateAuditReportShape(report)).toEqual([]);
0408|   });
0409| 
0410|   it('empty prices file and header-only actions file fail closed without crashing', async () => {
0411|     const report = await runWorker('p4d', [
0412|       { role: 'prices', fileName: 'prices.csv', text: '' },
0413|       { role: 'actions', fileName: 'actions.csv', text: `${ACTION_HEADER}\n` },
0414|     ]);
0415|     expect(report.findings.some((f) => f.code === 'EMPTY_FILE')).toBe(true);
0416|     expect(report.findings.every((f) => f.status !== 'CONSISTENT')).toBe(true);
0417|     expect(validateAuditReportShape(report)).toEqual([]);
0418|   });
0419| });
0420| 
0421| describe('P5 file identity with literal role-prefix names', () => {
0422|   it('every RowRef resolves to exactly one manifest entry', async () => {
0423|     const report = await runWorker('p5', [
0424|       {
0425|         role: 'prices', fileName: 'same.csv',
0426|         text: [PRICE_HEADER,
0427|           'X,2026-03-09,100,100,100,100,98,1',
0428|           'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0429|       },
0430|       {
0431|         role: 'actions', fileName: 'prices:same.csv',
0432|         text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
0433|       },
0434|       {
0435|         role: 'intraday', fileName: 'same.csv',
0436|         text: [INTRA_HEADER,
0437|           'X,2026-03-10,2026-03-10T09:30:00Z,regular,100,100,100,100,1',
0438|           'X,2026-03-10,2026-03-10T10:00:00Z,bogus,100,100,100,100,1'].join('\n'),
0439|       },
0440|     ]);
0441|     const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
0442|     expect(new Set(identities).size).toBe(3);
0443|     const allRefs = report.findings.flatMap((f) => [
0444|       ...f.supportingEvidence.flatMap((e) => e.rowRefs),
0445|       ...f.counterEvidence.flatMap((e) => e.rowRefs),
0446|     ]);
0447|     expect(allRefs.length).toBeGreaterThan(0);
0448|     for (const ref of allRefs) {
0449|       expect(identities.filter((id) => id === ref.file)).toHaveLength(1);
0450|     }
0451|     // The intraday validation issue must anchor to the intraday file,
0452|     // not to the prices file that shares its literal name.
0453|     const sessionIssue = report.findings.find((f) => f.code === 'INVALID_SESSION_LABEL');
0454|     expect(sessionIssue).toBeDefined();
0455|     const refs = sessionIssue!.supportingEvidence.flatMap((e) => e.rowRefs);
0456|     expect(refs).toContainEqual({ file: 'intraday:same.csv', row: 3 });
0457|     expect(validateAuditReportShape(report)).toEqual([]);
0458|   });
0459| });
0460| 
0461| describe('P2 candidate: cumulative chain through a dropped-price interval', () => {
0462|   it('theoretical cumulative breaks when an interval endpoint may be displaced', async () => {
0463|     // Interval 1 (ex 03-10): a second 03-09 price row was dropped, so
0464|     // which row is P_prev is contested; the theoretical link uses the
0465|     // surviving row's close. Spec-correct per the R-16 principle: a
0466|     // link computed from contested endpoints must not silently feed
0467|     // the cumulative theoretical chain. (Cumulative values are
0468|     // check-level math compared by oracle parity; they are not
0469|     // currently rendered into findings, so this probes the math
0470|     // contract directly.)
0471|     const { checkDistributionEvents } = await import('../../src/core/distribution-audit');
0472|     const { parseActionsCsv, parsePricesCsv } = await import('../../src/io/csv');
0473|     const prices = parsePricesCsv([PRICE_HEADER,
0474|       'X,2026-03-09,100,100,100,100,98,1',
0475|       'X,2026-03-09,abc,100,100,100,100,1',
0476|       'X,2026-03-10,100,100,100,100,100,1',
0477|       'X,2026-03-11,100,100,100,100,100,1'].join('\n'), 'prices:prices.csv');
0478|     const actions = parseActionsCsv([ACTION_HEADER,
0479|       'X,2026-03-10,cash_dividend,2,,',
0480|       'X,2026-03-11,cash_dividend,3,,'].join('\n'), 'actions:actions.csv');
0481|     const checks = checkDistributionEvents(
0482|       prices.rows, actions.rows, DECLARED, actions.droppedRows, prices.droppedRows,
0483|     );
0484|     const second = checks.find((c) => c.exDate === '2026-03-11');
0485|     expect(second).toBeDefined();
0486|     const total = second!.interpretations.find((i) => i.kind === 'TOTAL');
0487|     expect(total?.cumulativeTheoreticalMultiplier).toBeUndefined();
0488|   });
0489| });
````

## tests/unit/repro-r4-astra.test.ts
SHA-256: 6215064f8b610df631e1a831f13f212c010723db80d30d7202dff63107bf99fa
Bytes: 12730
Lines: 278

````text
0001| // T013 round 4: coordinator reproductions of Astra findings
0002| // K-01..K-06 (evidence/review/astra_final_round4.md). Assertions
0003| // state spec-correct behaviour; a failing assertion reproduces the
0004| // defect through the real Worker pipeline (or the parse API).
0005| // Migrated into tests/unit by fix-4 as a permanent regression set
0006| // (all 12 defect assertions green; no assertion weakened).
0007| import { describe, expect, it } from 'vitest';
0008| import {
0009|   DEFAULT_AUDIT_CONFIG,
0010|   type AuditConfig, type AuditReport,
0011| } from '../../src/core/types';
0012| import { handleAuditRequest } from '../../src/worker/audit.worker';
0013| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0014| import { parseActionsCsv } from '../../src/io/csv';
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
0056| // X/Y 2:1 splits on 2026-03-10 with full windows (same shape as
0057| // the coordinator matrix fixture).
0058| function splitPrices(postClose = 50, extra: string[] = []): string {
0059|   const rows = [PRICE_HEADER];
0060|   for (const s of ['X', 'Y']) {
0061|     rows.push(
0062|       `${s},2026-03-03,100,100,100,100,100,1`,
0063|       `${s},2026-03-04,100,100,100,100,100,1`,
0064|       `${s},2026-03-05,100,100,100,100,100,1`,
0065|       `${s},2026-03-06,100,100,100,100,100,1`,
0066|       `${s},2026-03-09,100,100,100,100,100,1`,
0067|       `${s},2026-03-10,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0068|       `${s},2026-03-11,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0069|       `${s},2026-03-12,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0070|       `${s},2026-03-13,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0071|       `${s},2026-03-16,${postClose},${postClose},${postClose},${postClose},${postClose},2`,
0072|     );
0073|   }
0074|   return [...rows, ...extra].join('\n');
0075| }
0076| 
0077| const SPLIT_ACTIONS = [ACTION_HEADER,
0078|   'X,2026-03-10,stock_split,,2,1',
0079|   'Y,2026-03-10,stock_split,,2,1',
0080| ].join('\n');
0081| 
0082| describe('K-01 ragged + unterminated quote defeats per-field reliability', () => {
0083|   it('A: extra leading cell + unterminated last field must downgrade both symbols (split + session)', async () => {
0084|     const report = await runWorker('k01a', [
0085|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['Y,X,2026-03-10,50,50,50,50,50,"2']) },
0086|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0087|       {
0088|         role: 'intraday', fileName: 'intraday.csv',
0089|         text: [INTRA_HEADER,
0090|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0091|           'Y,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n'),
0092|       },
0093|     ]);
0094|     // 9 cells vs 8-column header: alignment is guesswork even though
0095|     // the last field is unterminated; the row may be X's.
0096|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0097|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
0098|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
0099|     expect(statuses(report, 'SESSION', 'Y')).toEqual(['INDETERMINATE']);
0100|   });
0101| 
0102|   it('B: same row must downgrade CONFIRMED to SUSPECTED for both symbols', async () => {
0103|     const report = await runWorker('k01b', [
0104|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(100, ['Y,X,2026-03-10,50,50,50,50,50,"2']) },
0105|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0106|     ]);
0107|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['SUSPECTED_ANOMALY']);
0108|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['SUSPECTED_ANOMALY']);
0109|   });
0110| 
0111|   it('C: misaligned cash row + unterminated tail must downgrade X distribution', async () => {
0112|     const report = await runWorker('k01c', [
0113|       {
0114|         role: 'prices', fileName: 'prices.csv',
0115|         text: [PRICE_HEADER,
0116|           'X,2026-03-09,100,100,100,100,100,1',
0117|           'X,2026-03-10,100,100,100,100,102,1',
0118|           'Y,2026-03-09,100,100,100,100,100,1',
0119|           'Y,2026-03-10,100,100,100,100,102,1'].join('\n'),
0120|       },
0121|       {
0122|         role: 'actions', fileName: 'actions.csv',
0123|         text: [ACTION_HEADER,
0124|           'X,2026-03-10,cash_dividend,2,,',
0125|           'Y,2026-03-10,cash_dividend,2,,',
0126|           'Y,X,2026-03-10,cash_dividend,2,,"bad'].join('\n'),
0127|       },
0128|     ]);
0129|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
0130|     expect(statuses(report, 'DISTRIBUTION', 'Y')).toEqual(['INDETERMINATE']);
0131|   });
0132| 
0133|   it('D: misaligned action_type must not be trusted as known cash', async () => {
0134|     const report = await runWorker('k01d', [
0135|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0136|       {
0137|         role: 'actions', fileName: 'actions.csv',
0138|         text: [ACTION_HEADER,
0139|           'X,2026-03-10,stock_split,,2,1',
0140|           'Y,2026-03-10,stock_split,,2,1',
0141|           'X,2026-03-10,cash_dividend,stock_split,,2,"1'].join('\n'),
0142|       },
0143|     ]);
0144|     // 7 cells vs 6-column header with unterminated tail: the
0145|     // cash_dividend cell is shifted text, not a reliable type.
0146|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0147|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
0148|   });
0149| 
0150|   it('E: misaligned intraday row + unterminated tail must downgrade X session', async () => {
0151|     const report = await runWorker('k01e', [
0152|       { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
0153|       {
0154|         role: 'intraday', fileName: 'intraday.csv',
0155|         text: [INTRA_HEADER,
0156|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0157|           'Y,X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,"2'].join('\n'),
0158|       },
0159|     ]);
0160|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
0161|   });
0162| 
0163|   it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
0164|     // 4 cells vs 8-column header; the extra leading cell shifts
0165|     // symbol/date to plausible-but-wrong values (Y / 2026-03-11)
0166|     // while the true symbol X sits in the open column. The prefix
0167|     // alignment cannot be proven from the cell count.
0168|     const report = await runWorker('k01f', [
0169|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['Y,2026-03-11,X,"bad']) },
0170|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0171|     ]);
0172|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0173|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
0174|   });
0175| });
0176| 
0177| describe('K-02 dropped split record still described as nonexistent', () => {
0178|   it('validation-dropped split record: hypothesis must not assert no record declares a split', async () => {
0179|     const report = await runWorker('k02a', [
0180|       {
0181|         role: 'prices', fileName: 'prices.csv',
0182|         text: [PRICE_HEADER,
0183|           'X,2026-03-09,100,100,100,100,100,1',
0184|           'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0185|       },
0186|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n') },
0187|     ]);
0188|     const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
0189|     const text = JSON.stringify(hypothesis);
0190|     expect(text).not.toContain('No corporate action record declares a split at this date');
0191|     expect(text).not.toContain('A corporate action record for the suspected split is missing');
0192|   });
0193| 
0194|   it('unattributable split row: hypothesis must not assert record absence either', async () => {
0195|     const report = await runWorker('k02b', [
0196|       {
0197|         role: 'prices', fileName: 'prices.csv',
0198|         text: [PRICE_HEADER,
0199|           'X,2026-03-09,100,100,100,100,100,1',
0200|           'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0201|       },
0202|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, ',2026-03-10,stock_split,,2,1'].join('\n') },
0203|     ]);
0204|     const text = JSON.stringify(byCategory(report, 'SPLIT', 'X')[0]);
0205|     expect(text).not.toContain('No corporate action record declares a split at this date');
0206|     expect(text).not.toContain('A corporate action record for the suspected split is missing');
0207|   });
0208| });
0209| 
0210| describe('K-03 synthetic distribution group asserts cash identity for type-unreliable row', () => {
0211|   it('type-unreliable sole action row: evidence must not claim cash distribution records', async () => {
0212|     const report = await runWorker('k03', [
0213|       {
0214|         role: 'prices', fileName: 'prices.csv',
0215|         text: [PRICE_HEADER,
0216|           'X,2026-03-09,100,100,100,100,100,1',
0217|           'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0218|       },
0219|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,"cash_"dividend,2,,'].join('\n') },
0220|     ]);
0221|     const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0222|     expect(distribution.status).toBe('INDETERMINATE');
0223|     const text = JSON.stringify(distribution);
0224|     expect(text).not.toContain('Every cash distribution record for 2026-03-10 was dropped');
0225|   });
0226| });
0227| 
0228| describe('K-04 file-level unavailability degraded in limitations', () => {
0229|   it('limitations name the unavailable file and its rejection code', async () => {
0230|     const rows = [ACTION_HEADER];
0231|     for (let i = 0; i < 10001; i += 1) rows.push('W,2026-01-05,cash_dividend,1,,');
0232|     const report = await runWorker('k04', [
0233|       { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
0234|       { role: 'actions', fileName: 'actions.csv', text: rows.join('\n') },
0235|     ]);
0236|     expect(report.limitations.some((l) => l.includes('TOO_MANY_ROWS'))).toBe(true);
0237|   });
0238| });
0239| 
0240| describe('K-05 mixed certain/possible coverage collapsed into may-fall', () => {
0241|   it('certain and possible dropped rows are described separately', async () => {
0242|     const report = await runWorker('k05', [
0243|       {
0244|         role: 'prices', fileName: 'prices.csv',
0245|         text: [PRICE_HEADER,
0246|           'X,2026-03-09,100,100,100,100,100,1',
0247|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0248|       },
0249|       {
0250|         role: 'actions', fileName: 'actions.csv',
0251|         text: [ACTION_HEADER,
0252|           'X,2026-03-10,cash_dividend,2,,',
0253|           'X,2026-03-10,cash_dividend,bad,,',
0254|           ',bad,cash_dividend,2,,'].join('\n'),
0255|       },
0256|     ]);
0257|     const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0258|     expect(distribution.status).toBe('INDETERMINATE');
0259|     const text = JSON.stringify(distribution);
0260|     // Row 3 certainly falls in the interval; row 4 only possibly.
0261|     // The evidence must keep the two apart (types.ts contract).
0262|     expect(text).toContain('falls in the interval');
0263|     expect(text).toContain('may fall in the interval');
0264|   });
0265| });
0266| 
0267| describe('K-06 unrecognized action_type marked reliable', () => {
0268|   it('enum-invalid action_type is not a reliable attribution field', () => {
0269|     const parsed = parseActionsCsv(
0270|       [ACTION_HEADER, 'X,2026-03-10,mistyped,2,,'].join('\n'), 'actions.csv',
0271|     );
0272|     expect(parsed.droppedRows.length).toBe(1);
0273|     expect(parsed.droppedRows[0]?.code).toBe('UNKNOWN_ACTION_TYPE');
0274|     // Parallel with calendar-invalid dates: a value failing the
0275|     // field's formal validation is unreliable attribution.
0276|     expect(parsed.droppedRows[0]?.reliableActionType).toBe(false);
0277|   });
0278| });
````

## tests/unit/repro-r4-coordinator.test.ts
SHA-256: 4e149e6140844f638ff4f53a6a828a60bcda643dff87ab16af0e526418e86182
Bytes: 31308
Lines: 647

````text
0001| // T013 round 4: coordinator independent probes for the fix-3
0002| // per-field attribution reliability contract, tokenizer swallow
0003| // propagation, dropped-daily-to-session channel, file-level
0004| // unavailability, and signed integers. Assertions state
0005| // spec-correct behaviour; a failing assertion reproduces a defect
0006| // through the real Worker pipeline (or the parse API where noted).
0007| // Migrated into tests/unit by fix-4 as a permanent regression set.
0008| // Fix-4 contract rewrites (each marked inline): Q10/Q11/Q13 encode
0009| // the fix-3 deviation-1 first-record prefix reliability that K-01
0010| // narrowed to last-column quotes; Q25 encodes the pre-K-07 rowCount
0011| // reconciliation; Q6's weak not-CONSISTENT assertions are
0012| // strengthened to exact statuses.
0013| import { describe, expect, it } from 'vitest';
0014| import {
0015|   DEFAULT_AUDIT_CONFIG, LIMITS, validateAuditReportShape,
0016|   type AuditConfig, type AuditReport,
0017| } from '../../src/core/types';
0018| import { handleAuditRequest } from '../../src/worker/audit.worker';
0019| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0020| import { parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
0021| 
0022| const DECLARED: AuditConfig = {
0023|   ...DEFAULT_AUDIT_CONFIG,
0024|   priceBasis: 'UNADJUSTED',
0025|   volumeBasis: 'UNADJUSTED',
0026|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0027|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0028| };
0029| 
0030| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0031| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0032| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0033| 
0034| function bytes(text: string): ArrayBuffer {
0035|   const encoded = new TextEncoder().encode(text);
0036|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0037| }
0038| 
0039| async function runWorker(
0040|   requestId: string,
0041|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0042| ): Promise<AuditReport> {
0043|   const responses: WorkerResponse[] = [];
0044|   const request: WorkerRequest = {
0045|     type: 'AUDIT',
0046|     requestId,
0047|     config: DECLARED,
0048|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0049|   };
0050|   await handleAuditRequest(request, (r) => responses.push(r));
0051|   const result = responses.find((r) => r.type === 'RESULT');
0052|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0053|   return result.report;
0054| }
0055| 
0056| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0057|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0058| 
0059| const statuses = (report: AuditReport, category: string, symbol?: string) =>
0060|   byCategory(report, category, symbol).map((f) => f.status);
0061| 
0062| // Two-symbol split fixture: X and Y both split 2:1 on 2026-03-10
0063| // with full 5-day windows; Z splits on 2026-04-10 (disjoint window).
0064| function splitPrices(extra: string[] = []): string {
0065|   const rows = [PRICE_HEADER];
0066|   for (const s of ['X', 'Y']) {
0067|     rows.push(
0068|       `${s},2026-03-03,100,100,100,100,100,1`,
0069|       `${s},2026-03-04,100,100,100,100,100,1`,
0070|       `${s},2026-03-05,100,100,100,100,100,1`,
0071|       `${s},2026-03-06,100,100,100,100,100,1`,
0072|       `${s},2026-03-09,100,100,100,100,100,1`,
0073|       `${s},2026-03-10,50,50,50,50,50,2`,
0074|       `${s},2026-03-11,50,50,50,50,50,2`,
0075|       `${s},2026-03-12,50,50,50,50,50,2`,
0076|       `${s},2026-03-13,50,50,50,50,50,2`,
0077|       `${s},2026-03-16,50,50,50,50,50,2`,
0078|     );
0079|   }
0080|   rows.push(
0081|     'Z,2026-04-03,100,100,100,100,100,1',
0082|     'Z,2026-04-06,100,100,100,100,100,1',
0083|     'Z,2026-04-07,100,100,100,100,100,1',
0084|     'Z,2026-04-08,100,100,100,100,100,1',
0085|     'Z,2026-04-09,100,100,100,100,100,1',
0086|     'Z,2026-04-10,50,50,50,50,50,2',
0087|     'Z,2026-04-13,50,50,50,50,50,2',
0088|     'Z,2026-04-14,50,50,50,50,50,2',
0089|     'Z,2026-04-15,50,50,50,50,50,2',
0090|     'Z,2026-04-16,50,50,50,50,50,2',
0091|   );
0092|   return [...rows, ...extra].join('\n');
0093| }
0094| 
0095| const SPLIT_ACTIONS = [ACTION_HEADER,
0096|   'X,2026-03-10,stock_split,,2,1',
0097|   'Y,2026-03-10,stock_split,,2,1',
0098|   'Z,2026-04-10,stock_split,,2,1',
0099| ].join('\n');
0100| 
0101| describe('R4 matrix: per-field reliability scoping (split checks)', () => {
0102|   it('Q0 control: clean fixture splits are CONSISTENT', async () => {
0103|     const report = await runWorker('q0', [
0104|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0105|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0106|     ]);
0107|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['CONSISTENT']);
0108|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
0109|     expect(statuses(report, 'SPLIT', 'Z')).toEqual(['CONSISTENT']);
0110|   });
0111| 
0112|   it('Q1 symbol malformed + date reliable: date-bounded cross-symbol downgrade, disjoint window untouched', async () => {
0113|     // Dropped price row: malformed symbol quote, reliable date 2026-03-11
0114|     // (inside X/Y windows, outside Z window).
0115|     const report = await runWorker('q1', [
0116|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(['"W"z,2026-03-11,50,50,50,50,50,2']) },
0117|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0118|     ]);
0119|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0120|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
0121|     // Reliable date bounds scope: Z window (April) must not downgrade.
0122|     expect(statuses(report, 'SPLIT', 'Z')).toEqual(['CONSISTENT']);
0123|     // Wording: attribution unknown -> may-fall, and the dropped row is cited.
0124|     const x = byCategory(report, 'SPLIT', 'X')[0]!;
0125|     const text = JSON.stringify(x);
0126|     expect(text).toContain('may fall in the judged window');
0127|     expect(text).toContain('32'); // dropped row physical line (header + 30 rows + 1)
0128|   });
0129| 
0130|   it('Q2 symbol reliable + date calendar-invalid: symbol-bounded downgrade only', async () => {
0131|     const report = await runWorker('q2', [
0132|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-02-30,50,50,50,50,50,2']) },
0133|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0134|     ]);
0135|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0136|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
0137|     expect(statuses(report, 'SPLIT', 'Z')).toEqual(['CONSISTENT']);
0138|   });
0139| 
0140|   it('Q3 ragged missing trailing fields: all attribution unreliable, every window downgrades', async () => {
0141|     // 6 cells vs 8-column header; leading symbol/date look aligned but
0142|     // the contract treats ragged alignment as guesswork.
0143|     const report = await runWorker('q3', [
0144|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-05-01,50,50,50,50']) },
0145|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0146|     ]);
0147|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0148|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
0149|     expect(statuses(report, 'SPLIT', 'Z')).toEqual(['INDETERMINATE']);
0150|   });
0151| 
0152|   it('Q4 ragged extra trailing field: all attribution unreliable', async () => {
0153|     const report = await runWorker('q4', [
0154|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-03-11,50,50,50,50,50,2,EXTRA']) },
0155|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0156|     ]);
0157|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0158|     expect(statuses(report, 'SPLIT', 'Z')).toEqual(['INDETERMINATE']);
0159|   });
0160| 
0161|   it('Q5 reliable symbol+date outside full window: no over-downgrade, certain wording inside', async () => {
0162|     // Dropped (bad volume) X price row dated 2026-03-02, before the
0163|     // full 5-row pre-window (starts 2026-03-03): must not downgrade.
0164|     const report = await runWorker('q5', [
0165|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-03-02,50,50,50,50,50,abc']) },
0166|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0167|     ]);
0168|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['CONSISTENT']);
0169| 
0170|     // Same row inside the window: downgrades with certain wording.
0171|     const inside = await runWorker('q5b', [
0172|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-03-11,50,50,50,50,50,abc']) },
0173|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
0174|     ]);
0175|     expect(statuses(inside, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0176|     const text = JSON.stringify(byCategory(inside, 'SPLIT', 'X')[0]);
0177|     // Fix-8 G-07: a single dropped row takes the singular verb.
0178|     expect(text).toContain('falls in the judged window');
0179|     expect(text).not.toContain('may fall in the judged window');
0180|   });
0181| 
0182|   it('Q6 action_type malformed as sole error: split and distribution both downgrade', async () => {
0183|     const prices = [PRICE_HEADER,
0184|       'X,2026-03-09,100,100,100,100,100,1',
0185|       'X,2026-03-10,50,50,50,50,50,2',
0186|       'X,2026-03-11,50,50,50,50,50,2'].join('\n');
0187|     const report = await runWorker('q6', [
0188|       { role: 'prices', fileName: 'prices.csv', text: prices },
0189|       {
0190|         role: 'actions', fileName: 'actions.csv',
0191|         text: [ACTION_HEADER,
0192|           'X,2026-03-10,stock_split,,2,1',
0193|           'X,2026-03-10,"cash_"dividend,2,,'].join('\n'),
0194|       },
0195|     ]);
0196|     // Recovered type cash_dividend is a guess: possibly a split and
0197|     // possibly cash, so neither check may stay CONSISTENT. Fix-4
0198|     // strengthening: exact statuses plus the dropped row citation.
0199|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0200|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
0201|     const refs = byCategory(report, 'SPLIT', 'X')[0]!.counterEvidence
0202|       .flatMap((entry) => entry.rowRefs);
0203|     expect(refs).toContainEqual({ file: 'actions:actions.csv', row: 3 });
0204|   });
0205| });
0206| 
0207| describe('R4 matrix: distribution interval scoping', () => {
0208|   const distPrices = [PRICE_HEADER,
0209|     'X,2026-03-09,100,100,100,100,100,1',
0210|     'X,2026-03-10,100,100,100,100,102,1'].join('\n');
0211|   const distActions = (extra: string[]) => [ACTION_HEADER,
0212|     'X,2026-03-10,cash_dividend,2,,', ...extra].join('\n');
0213| 
0214|   it('Q7 dropped cash, symbol unreliable + reliable date outside interval: no downgrade', async () => {
0215|     const report = await runWorker('q7', [
0216|       { role: 'prices', fileName: 'prices.csv', text: distPrices },
0217|       { role: 'actions', fileName: 'actions.csv', text: distActions(['"W"z,2026-03-11,cash_dividend,5,,']) },
0218|     ]);
0219|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['CONSISTENT']);
0220|   });
0221| 
0222|   it('Q8 dropped cash, symbol unreliable + reliable date inside interval: downgrade with may-fall wording', async () => {
0223|     const report = await runWorker('q8', [
0224|       { role: 'prices', fileName: 'prices.csv', text: distPrices },
0225|       { role: 'actions', fileName: 'actions.csv', text: distActions(['"W"z,2026-03-10,cash_dividend,5,,']) },
0226|     ]);
0227|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
0228|     expect(JSON.stringify(byCategory(report, 'DISTRIBUTION', 'X')[0]))
0229|       .toContain('may fall in the interval');
0230|   });
0231| 
0232|   it('Q9 dropped cash, symbol reliable + date unreliable: only that symbol downgrades', async () => {
0233|     const prices = [PRICE_HEADER,
0234|       'X,2026-03-09,100,100,100,100,100,1',
0235|       'X,2026-03-10,100,100,100,100,102,1',
0236|       'Y,2026-03-09,100,100,100,100,100,1',
0237|       'Y,2026-03-10,100,100,100,100,102,1'].join('\n');
0238|     const report = await runWorker('q9', [
0239|       { role: 'prices', fileName: 'prices.csv', text: prices },
0240|       {
0241|         role: 'actions', fileName: 'actions.csv',
0242|         text: [ACTION_HEADER,
0243|           'X,2026-03-10,cash_dividend,2,,',
0244|           'Y,2026-03-10,cash_dividend,2,,',
0245|           'X,2026-02-30,cash_dividend,5,,'].join('\n'),
0246|       },
0247|     ]);
0248|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
0249|     expect(statuses(report, 'DISTRIBUTION', 'Y')).toEqual(['CONSISTENT']);
0250|   });
0251| });
0252| 
0253| describe('R4 new surface: tokenizer swallow propagation', () => {
0254|   it('Q10 unterminated first data record swallows the tail; rowCount reconciles', async () => {
0255|     const text = [PRICE_HEADER,
0256|       'X,2026-03-10,"bad',
0257|       'X,2026-03-11,50,50,50,50,50,2',
0258|       'Y,2026-03-11,50,50,50,50,50,2'].join('\n');
0259|     const parsed = parsePricesCsv(text, 'prices.csv');
0260|     expect(parsed.rows.length).toBe(0);
0261|     // First record + two swallowed lines = three dropped records.
0262|     expect(parsed.droppedRows.map((d) => d.row)).toEqual([2, 3, 4]);
0263|     expect(parsed.dataRowCount).toBe(3);
0264|     expect(parsed.dataRowCount).toBe(parsed.rows.length + parsed.droppedRows.length);
0265|     // Fix-4 K-01 rewrite (was: the first record keeps pre-quote
0266|     // reliability): the first record has 3 fields against the
0267|     // 8-column header, so its alignment is unprovable and every
0268|     // attribution field is unreliable, exactly like the swallowed
0269|     // lines. Only a quote occupying the last column (field count ==
0270|     // header) keeps prefix reliability.
0271|     expect(parsed.droppedRows[0]).toMatchObject({ reliableSymbol: false, reliableDate: false });
0272|     expect(parsed.droppedRows[1]).toMatchObject({ reliableSymbol: false, reliableDate: false });
0273|     expect(parsed.droppedRows[2]).toMatchObject({ reliableSymbol: false, reliableDate: false });
0274|     // Exactly one unterminated-quote issue, anchored at the first line.
0275|     const issues = parsed.issues.filter((i) => i.code === 'PARSE_UNTERMINATED_QUOTE');
0276|     expect(issues.length).toBe(1);
0277|     expect(issues[0]?.row).toBe(2);
0278|   });
0279| 
0280|   it('Q11 unterminated at tail with no swallowed lines: alignment unprovable, every symbol downgrades', async () => {
0281|     const report = await runWorker('q11', [
0282|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0283|       {
0284|         role: 'actions', fileName: 'actions.csv',
0285|         text: [ACTION_HEADER,
0286|           'X,2026-03-10,stock_split,,2,1',
0287|           'Y,2026-03-10,stock_split,,2,1',
0288|           'Z,2026-04-10,stock_split,,2,1',
0289|           'X,2026-03-10,"bad'].join('\n'),
0290|       },
0291|     ]);
0292|     // Fix-4 K-01 rewrite (was: symbol/date reliable, Y and Z stay
0293|     // CONSISTENT): the dropped record has 3 fields against the
0294|     // 6-column header, so its alignment is unprovable — the X and
0295|     // 2026-03-10 cells could be shifted text. Attribution unknown
0296|     // reaches every split window; no symbol may stay CONSISTENT.
0297|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0298|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
0299|     expect(statuses(report, 'SPLIT', 'Z')).toEqual(['INDETERMINATE']);
0300|     expect(JSON.stringify(byCategory(report, 'SPLIT', 'Y')[0]))
0301|       .toContain('may fall in the judged window');
0302|   });
0303| 
0304|   it('Q12 swallowed lines with CRLF inside the quote keep physical line numbers', async () => {
0305|     const text = [PRICE_HEADER,
0306|       'X,2026-03-09,100,100,100,100,100,1',
0307|       'X,2026-03-10,"bad',
0308|       'X,2026-03-11,50,50,50,50,50,2',
0309|       'X,2026-03-12,50,50,50,50,50,2'].join('\r\n');
0310|     const parsed = parsePricesCsv(text, 'prices.csv');
0311|     expect(parsed.rows.length).toBe(1);
0312|     expect(parsed.droppedRows.map((d) => d.row)).toEqual([3, 4, 5]);
0313|     expect(parsed.dataRowCount).toBe(4);
0314|   });
0315| 
0316|   it('Q13 deviation-1 narrowed: early quote makes first record and swallowed tail fully unreliable', async () => {
0317|     // Intraday: a row with an unterminated quote in the timestamp
0318|     // field swallows an X bar. Fix-4 K-01 rewrite (was: the first
0319|     // record's pre-quote symbol/date stay reliable and create a Y
0320|     // session check): the first record has 3 fields against the
0321|     // 9-column header, so its alignment is unprovable and no symbol
0322|     // may be guessed from it. The existing X session downgrades,
0323|     // citing both dropped lines; no Y session check is synthesized
0324|     // from unattributable rows, and no session stays CONSISTENT.
0325|     const intradayText = [INTRA_HEADER,
0326|       'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0327|       'Y,2026-03-10,"bad',
0328|       'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n');
0329|     const parsed = parseIntradayCsv(intradayText, 'intraday:intraday.csv');
0330|     expect(parsed.droppedRows.map((entry) => entry.row)).toEqual([3, 4]);
0331|     expect(parsed.droppedRows.every(
0332|       (entry) => !entry.reliableSymbol && !entry.reliableDate,
0333|     )).toBe(true);
0334|     const report = await runWorker('q13', [
0335|       {
0336|         role: 'prices', fileName: 'prices.csv',
0337|         text: [PRICE_HEADER,
0338|           'X,2026-03-10,50,50,50,50,50,2',
0339|           'Y,2026-03-10,50,50,50,50,50,2'].join('\n'),
0340|       },
0341|       { role: 'intraday', fileName: 'intraday.csv', text: intradayText },
0342|     ]);
0343|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
0344|     expect(byCategory(report, 'SESSION', 'Y')).toEqual([]);
0345|     expect(byCategory(report, 'SESSION').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0346|     // X session cites both dropped lines (physical lines 3 and 4).
0347|     const refs = byCategory(report, 'SESSION', 'X')[0]!.counterEvidence
0348|       .flatMap((entry) => entry.rowRefs);
0349|     expect(refs).toContainEqual({ file: 'intraday:intraday.csv', row: 3 });
0350|     expect(refs).toContainEqual({ file: 'intraday:intraday.csv', row: 4 });
0351|   });
0352| });
0353| 
0354| describe('R4 new surface: dropped daily bars reach session checks', () => {
0355|   const intra = [INTRA_HEADER,
0356|     'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n');
0357| 
0358|   it('Q14 duplicate valid dailies: INDETERMINATE in both file orders, citing the dropped row', async () => {
0359|     for (const [id, rows] of [
0360|       ['q14a', ['X,2026-03-10,50,50,50,50,50,2', 'X,2026-03-10,70,70,70,70,70,2']],
0361|       ['q14b', ['X,2026-03-10,70,70,70,70,70,2', 'X,2026-03-10,50,50,50,50,50,2']],
0362|     ] as const) {
0363|       const report = await runWorker(id, [
0364|         { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, ...rows].join('\n') },
0365|         { role: 'intraday', fileName: 'intraday.csv', text: intra },
0366|       ]);
0367|       expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
0368|       const text = JSON.stringify(byCategory(report, 'SESSION', 'X')[0]);
0369|       expect(text).toContain('SESSION.DROPPED_DAILY_BAR');
0370|       // Fix-5 L-03: per-row wording carries the file identity.
0371|       expect(text).toContain('DUPLICATE_SYMBOL_DATE at prices:prices.csv:3');
0372|     }
0373|   });
0374| 
0375|   it('Q15 first daily invalid (OHLC), second valid: session INDETERMINATE, validation CONFIRMED', async () => {
0376|     const report = await runWorker('q15', [
0377|       {
0378|         role: 'prices', fileName: 'prices.csv',
0379|         text: [PRICE_HEADER,
0380|           'X,2026-03-10,50,40,60,50,50,2', // high < low: INVALID_OHLC
0381|           'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0382|       },
0383|       { role: 'intraday', fileName: 'intraday.csv', text: intra },
0384|     ]);
0385|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
0386|     const validation = byCategory(report, 'VALIDATION');
0387|     expect(validation.some((f) => f.status === 'CONFIRMED_INCONSISTENCY')).toBe(true);
0388|   });
0389| 
0390|   it('Q16 parse-dropped daily (bad volume) also reaches session, scoped by reliable date', async () => {
0391|     const report = await runWorker('q16', [
0392|       {
0393|         role: 'prices', fileName: 'prices.csv',
0394|         text: [PRICE_HEADER,
0395|           'X,2026-03-10,50,50,50,50,50,2',
0396|           'X,2026-03-10,50,50,50,50,50,abc',
0397|           'X,2026-03-11,50,50,50,50,50,2'].join('\n'),
0398|       },
0399|       {
0400|         role: 'intraday', fileName: 'intraday.csv',
0401|         text: [INTRA_HEADER,
0402|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0403|           'X,2026-03-11,2026-03-11T10:00:00Z,regular,50,50,50,50,2'].join('\n'),
0404|       },
0405|     ]);
0406|     const sessions = byCategory(report, 'SESSION', 'X');
0407|     const byDate = new Map(sessions.map((f) => [f.eventDate, f.status]));
0408|     expect(byDate.get('2026-03-10')).toBe('INDETERMINATE');
0409|     expect(byDate.get('2026-03-11')).toBe('CONSISTENT');
0410|   });
0411| });
0412| 
0413| describe('R4 new surface: file-level unavailability', () => {
0414|   it('Q17 actions over row limit: hypothesis states unavailability, never asserts absence', async () => {
0415|     const rows = [ACTION_HEADER];
0416|     for (let i = 0; i < 10001; i += 1) rows.push('W,2026-01-05,cash_dividend,1,,');
0417|     const report = await runWorker('q17', [
0418|       {
0419|         role: 'prices', fileName: 'prices.csv',
0420|         text: [PRICE_HEADER,
0421|           'X,2026-03-09,100,100,100,100,100,1',
0422|           'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0423|       },
0424|       { role: 'actions', fileName: 'actions.csv', text: rows.join('\n') },
0425|     ]);
0426|     expect(validateAuditReportShape(report)).toEqual([]);
0427|     const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
0428|     const text = JSON.stringify(hypothesis);
0429|     expect(text).toContain('unavailable');
0430|     expect(text).toContain('TOO_MANY_ROWS');
0431|     expect(text).not.toContain('is missing');
0432|     expect(hypothesis.status).not.toBe('CONSISTENT');
0433|     expect(hypothesis.status).not.toBe('CONFIRMED_INCONSISTENCY');
0434|   });
0435| 
0436|   it('Q18 prices invalid UTF-8: report stays valid, checks INDETERMINATE with file-level evidence', async () => {
0437|     const responses: WorkerResponse[] = [];
0438|     const badBytes = new Uint8Array([0x58, 0x2c, 0xff, 0xfe, 0x0a]).buffer as ArrayBuffer;
0439|     const request: WorkerRequest = {
0440|       type: 'AUDIT',
0441|       requestId: 'q18',
0442|       config: DECLARED,
0443|       files: [
0444|         { role: 'prices', fileName: 'prices.csv', bytes: badBytes },
0445|         { role: 'actions', fileName: 'actions.csv', bytes: bytes([ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n')) },
0446|         { role: 'intraday', fileName: 'intraday.csv', bytes: bytes([INTRA_HEADER, 'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n')) },
0447|       ],
0448|     };
0449|     await handleAuditRequest(request, (r) => responses.push(r));
0450|     const result = responses.find((r) => r.type === 'RESULT');
0451|     if (!result || result.type !== 'RESULT') throw new Error('expected RESULT');
0452|     const report = result.report;
0453|     expect(validateAuditReportShape(report)).toEqual([]);
0454|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
0455|     expect(JSON.stringify(byCategory(report, 'DISTRIBUTION', 'X')[0])).toContain('INVALID_UTF8');
0456|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
0457|     expect(JSON.stringify(byCategory(report, 'SESSION', 'X')[0])).toContain('INVALID_UTF8');
0458|     expect(report.limitations.some((l) => l.includes('prices.csv'))).toBe(true);
0459|   });
0460| 
0461|   it('Q19 intraday header error: no session checks synthesized, file fact carried by validation + limitations', async () => {
0462|     const report = await runWorker('q19', [
0463|       { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
0464|       {
0465|         role: 'intraday', fileName: 'intraday.csv',
0466|         text: ['symbol,session_date,session,open,high,low,close,volume',
0467|           'X,2026-03-10,regular,50,50,50,50,2'].join('\n'),
0468|       },
0469|     ]);
0470|     expect(validateAuditReportShape(report)).toEqual([]);
0471|     expect(byCategory(report, 'SESSION').length).toBe(0);
0472|     expect(byCategory(report, 'VALIDATION').length).toBeGreaterThan(0);
0473|     expect(report.limitations.some((l) => l.includes('intraday.csv'))).toBe(true);
0474|   });
0475| });
0476| 
0477| describe('R4 new surface: signed integers', () => {
0478|   it('Q20 volume=-0 and volume=+5 parse as valid values', async () => {
0479|     const report = await runWorker('q20', [
0480|       {
0481|         role: 'prices', fileName: 'prices.csv',
0482|         text: [PRICE_HEADER,
0483|           'X,2026-03-09,100,100,100,100,100,-0',
0484|           'X,2026-03-10,100,100,100,100,100,+5'].join('\n'),
0485|       },
0486|     ]);
0487|     const text = JSON.stringify(report.findings);
0488|     expect(text).not.toContain('INVALID_VOLUME');
0489|     expect(text).not.toContain('INVALID_NUMBER');
0490|   });
0491| 
0492|   it('Q21 split_num=-2 is a deterministic domain violation (CONFIRMED)', async () => {
0493|     const report = await runWorker('q21', [
0494|       { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
0495|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n') },
0496|     ]);
0497|     const validation = byCategory(report, 'VALIDATION');
0498|     expect(validation.some((f) => f.status === 'CONFIRMED_INCONSISTENCY'
0499|       && JSON.stringify(f).includes('INVALID_SPLIT_RATIO'))).toBe(true);
0500|   });
0501| 
0502|   it('Q22 30-digit volume parses exactly; 5.0 stays INVALID_NUMBER', async () => {
0503|     const big = '123456789012345678901234567890';
0504|     const report = await runWorker('q22', [
0505|       {
0506|         role: 'prices', fileName: 'prices.csv',
0507|         text: [PRICE_HEADER,
0508|           `X,2026-03-09,100,100,100,100,100,${big}`,
0509|           'X,2026-03-10,100,100,100,100,100,5.0'].join('\n'),
0510|       },
0511|     ]);
0512|     const validation = byCategory(report, 'VALIDATION');
0513|     // Only the 5.0 row is a parse failure (INDETERMINATE class).
0514|     expect(validation.length).toBe(1);
0515|     expect(validation[0]?.status).toBe('INDETERMINATE');
0516|     expect(JSON.stringify(validation[0])).toContain('INVALID_NUMBER');
0517|     // The 30-digit volume parses exactly as bigint (checked at the
0518|     // parse API; no finding needs to quote it).
0519|     const parsed = parsePricesCsv([PRICE_HEADER,
0520|       `X,2026-03-09,100,100,100,100,100,${big}`].join('\n'), 'prices.csv');
0521|     expect(parsed.rows[0]?.volume).toBe(BigInt(big));
0522|   });
0523| });
0524| 
0525| describe('R4 additional probes: file-unavailable split events and rowCount reconciliation', () => {
0526|   it('Q24 split event check with prices unavailable: INDETERMINATE with file-level evidence, shape valid', async () => {
0527|     const responses: WorkerResponse[] = [];
0528|     const badBytes = new Uint8Array([0x58, 0x2c, 0xff, 0x0a]).buffer as ArrayBuffer;
0529|     const request: WorkerRequest = {
0530|       type: 'AUDIT',
0531|       requestId: 'q24',
0532|       config: DECLARED,
0533|       files: [
0534|         { role: 'prices', fileName: 'prices.csv', bytes: badBytes },
0535|         { role: 'actions', fileName: 'actions.csv', bytes: bytes([ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1'].join('\n')) },
0536|       ],
0537|     };
0538|     await handleAuditRequest(request, (r) => responses.push(r));
0539|     const result = responses.find((r) => r.type === 'RESULT');
0540|     if (!result || result.type !== 'RESULT') throw new Error('expected RESULT');
0541|     expect(validateAuditReportShape(result.report)).toEqual([]);
0542|     expect(statuses(result.report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0543|     expect(JSON.stringify(byCategory(result.report, 'SPLIT', 'X')[0])).toContain('INVALID_UTF8');
0544|   });
0545| 
0546|   it('Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)', async () => {
0547|     // Usable mixed file: 2 valid, 1 parse-dropped, 1 blank line.
0548|     const usable = parsePricesCsv([PRICE_HEADER,
0549|       'X,2026-03-09,100,100,100,100,100,1',
0550|       'X,2026-03-10,100,100,100,100,100,abc',
0551|       '',
0552|       'X,2026-03-11,100,100,100,100,100,1'].join('\n'), 'prices.csv');
0553|     expect(usable.dataRowCount).toBe(usable.rows.length + usable.droppedRows.length);
0554| 
0555|     // Whole-file limit rejection (TOO_MANY_ROWS), fix-4 K-07
0556|     // contract (was: rowCount always equals rows + droppedRows):
0557|     // rowCount is the tokenizer-encountered record count, capped at
0558|     // the limit plus one. The reconciliation is parsed + dropped +
0559|     // encountered-but-unprocessed; here every encountered record is
0560|     // unprocessed, so rowCount is the cap itself.
0561|     const many = [PRICE_HEADER];
0562|     for (let i = 0; i < 100005; i += 1) many.push('X,2026-03-09,100,100,100,100,100,1');
0563|     const rejected = parsePricesCsv(many.join('\n'), 'prices.csv');
0564|     expect(rejected.unavailableCode).toBe('TOO_MANY_ROWS');
0565|     expect(rejected.rows).toEqual([]);
0566|     expect(rejected.droppedRows).toEqual([]);
0567|     expect(rejected.dataRowCount).toBe(LIMITS.maxPriceRows + 1);
0568|     const encounteredUnprocessed = rejected.dataRowCount
0569|       - rejected.rows.length - rejected.droppedRows.length;
0570|     expect(encounteredUnprocessed).toBe(LIMITS.maxPriceRows + 1);
0571|     expect(rejected.issues[0]?.message).toContain('counting stopped');
0572|   });
0573| 
0574|   it('Q26 dropped split-typed action, symbol unreliable + date reliable: distribution and split both downgrade', async () => {
0575|     const report = await runWorker('q26', [
0576|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0577|       {
0578|         role: 'actions', fileName: 'actions.csv',
0579|         text: [ACTION_HEADER,
0580|           'X,2026-03-10,stock_split,,2,1',
0581|           'Y,2026-03-10,stock_split,,2,1',
0582|           'Z,2026-04-10,stock_split,,2,1',
0583|           'X,2026-03-10,cash_dividend,2,,',
0584|           '"W"z,2026-03-10,stock_split,,3,1'].join('\n'),
0585|       },
0586|     ]);
0587|     // The dropped split record may be X's (date in interval/window):
0588|     // X distribution and X split downgrade; Z (April) untouched.
0589|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
0590|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0591|     expect(statuses(report, 'SPLIT', 'Z')).toEqual(['CONSISTENT']);
0592|   });
0593| 
0594|   it('Q27 dropped intraday row, date reliable + symbol unreliable: cross-symbol same-date downgrade only', async () => {
0595|     const report = await runWorker('q27', [
0596|       {
0597|         role: 'prices', fileName: 'prices.csv',
0598|         text: [PRICE_HEADER,
0599|           'X,2026-03-10,50,50,50,50,50,2',
0600|           'Y,2026-03-10,50,50,50,50,50,2',
0601|           'X,2026-03-11,50,50,50,50,50,2'].join('\n'),
0602|       },
0603|       {
0604|         role: 'intraday', fileName: 'intraday.csv',
0605|         text: [INTRA_HEADER,
0606|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0607|           'Y,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0608|           'X,2026-03-11,2026-03-11T10:00:00Z,regular,50,50,50,50,2',
0609|           '"W"z,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,2'].join('\n'),
0610|       },
0611|     ]);
0612|     const sessions = byCategory(report, 'SESSION');
0613|     const key = (f: (typeof sessions)[number]) => `${f.symbol}@${f.eventDate}`;
0614|     const byKey = new Map(sessions.map((f) => [key(f), f.status]));
0615|     expect(byKey.get('X@2026-03-10')).toBe('INDETERMINATE');
0616|     expect(byKey.get('Y@2026-03-10')).toBe('INDETERMINATE');
0617|     expect(byKey.get('X@2026-03-11')).toBe('CONSISTENT');
0618|   });
0619| });
0620| 
0621| describe('R4 regression: downgrade direction preserved under M-09 cumulative break', () => {
0622|   it('Q23 CONFIRMED distribution downgrades to SUSPECTED (not INDETERMINATE) with dropped price in interval', async () => {
0623|     // Cash 2 on prevClose 100, adj factor jumps as if 4 paid:
0624|     // double-count style mismatch -> CONFIRMED without dropped rows.
0625|     const base = [PRICE_HEADER,
0626|       'X,2026-03-09,100,100,100,100,100,1',
0627|       'X,2026-03-10,100,100,100,100,104,1'].join('\n');
0628|     const actions = [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n');
0629|     const clean = await runWorker('q23a', [
0630|       { role: 'prices', fileName: 'prices.csv', text: base },
0631|       { role: 'actions', fileName: 'actions.csv', text: actions },
0632|     ]);
0633|     expect(statuses(clean, 'DISTRIBUTION', 'X')).toEqual(['CONFIRMED_INCONSISTENCY']);
0634| 
0635|     const dropped = await runWorker('q23b', [
0636|       {
0637|         role: 'prices', fileName: 'prices.csv',
0638|         text: [PRICE_HEADER,
0639|           'X,2026-03-09,100,100,100,100,100,1',
0640|           'X,2026-03-10,100,100,100,100,104,1',
0641|           'X,2026-03-10,100,100,100,100,104,abc'].join('\n'),
0642|       },
0643|       { role: 'actions', fileName: 'actions.csv', text: actions },
0644|     ]);
0645|     expect(statuses(dropped, 'DISTRIBUTION', 'X')).toEqual(['SUSPECTED_ANOMALY']);
0646|   });
0647| });
````

## tests/unit/repro-r5-astra.test.ts (part 1/2)
SHA-256: 5a87d0f75c8fe481016f2bcc61d68f4ad47966408cde6825cd741c291a0e48f1
Bytes: 9465
Lines: 203
Part: 1/2, lines 1-45

````text
0001| // T013 round 5: coordinator reproductions of Astra findings
0002| // L-01..L-05 (evidence/review/astra_final_round5.md). Assertions
0003| // state spec-correct behaviour; a failing assertion reproduces the
0004| // defect through the real Worker pipeline (or the parse API).
0005| import { describe, expect, it } from 'vitest';
0006| import {
0007|   DEFAULT_AUDIT_CONFIG,
0008|   type AuditConfig, type AuditReport,
0009| } from '../../src/core/types';
0010| import { handleAuditRequest } from '../../src/worker/audit.worker';
0011| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0012| import { parseActionsCsv } from '../../src/io/csv';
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
0033| ): Promise<AuditReport> {
0034|   const responses: WorkerResponse[] = [];
0035|   const request: WorkerRequest = {
0036|     type: 'AUDIT',
0037|     requestId,
0038|     config: DECLARED,
0039|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0040|   };
0041|   await handleAuditRequest(request, (r) => responses.push(r));
0042|   const result = responses.find((r) => r.type === 'RESULT');
0043|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0044|   return result.report;
0045| }
````

