## tests/unit/repro-r11-astra.test.ts (part 2/2)
SHA-256: 552ef569df9b2c9c2874610325302f99a2da99120ea6c548ef2a459c81a33262
Bytes: 8333
Lines: 173
Part: 2/2, lines 121-173

````text
0121|  const e=f.supportingEvidence.find(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))!
0122|  expect(e.rowRefs.map(r=>r.row)).toEqual(expect.arrayContaining([20,21]))
0123|  expect(e.explanation).toContain('may fall')
0124| })
0125| it('mixed gap deterministic',()=>{
0126|  for(const a of [[],[splitRecord]])expect(serializeReport(audit(a,mixed))).toBe(serializeReport(audit(a,mixed)))
0127| })
0128| it('before and action excluded',()=>{
0129|  const e=actionRecord(checkSplitEvent(rows,splitRecord,CONFIG,[{...droppedPrice,date:day(8)}],[{...droppedPrice,role:'actions',file:ACTION_FILE,exDate:EVENT_DATE}]))
0130|  expect(e.rowRefs).toHaveLength(1)
0131| })
0132| const endpoints=[price(day(9),100,2,98),price(day(13),100,3)]
0133| const cash=(n:number,r:number,d=10)=>action('cash_dividend',n,r,day(d))
0134| it('middle unknown',()=>{
0135|  const report=coreReport(endpoints,[cash(1,2),action('unknown_cash_distribution',1,3,day(11)),cash(1,4,12)])
0136|  for(const n of [10,11,12]){
0137|  const f=finding(report,'DISTRIBUTION',day(n))
0138|  expect(f.missingEvidence).not.toContain(COMPLETE)
0139|  expect(f.status).toBe('INDETERMINATE')
0140|  if(n!==11)expect(f.missingEvidence.join(' ')).toContain(day(11)+' (actions:actions.csv:3)')
0141|  }
0142| })
0143| it('ordinary excludes zero',()=>{
0144|  const f=finding(coreReport(endpoints,[cash(2,2),{...cash(1,3),currency:'USD'},{...cash(0,4),currency:'GBP'}]),'DISTRIBUTION')
0145|  expect(f.missingEvidence.join(' ')).not.toContain('GBP')
0146|  expect(f.hypothesis).not.toContain('GBP')
0147| })
0148| it('undeclared zeros listed',()=>{
0149|  const f=finding(coreReport(endpoints,[cash(2,2),...[3,0,1].map((v,i)=>({...cash(v,i+3),currency:undefined}))]),'DISTRIBUTION')
0150|  expect(JSON.stringify(f)).toContain('EUR 2 + undeclared 3 + undeclared 0 + undeclared 1')
0151| })
0152| it('zero previous close suppresses joint',()=>{
0153|  const f=finding(coreReport([{...endpoints[0]!,close:new Decimal(0)},endpoints[1]!],[cash(2,2),cash(1,3,11)]),'DISTRIBUTION')
0154|  expect(JSON.stringify(f)).not.toContain('INTERVAL_JOINT')
0155| })
0156| it('D without multiplier and endpoint scope',()=>{
0157|  const f=finding(coreReport([{...price(day(8),100,5),currency:'GBP'},...endpoints],[cash(2,2),{...cash(1,3,11),currency:'USD'}]),'DISTRIBUTION')
0158|  const e=f.supportingEvidence.find(e=>e.formulaId==='DIST.INTERVAL_JOINT')!
0159|  expect(e.observed).toContain('D=2, multiplier=unknown')
0160|  expect(e.explanation).not.toContain('GBP')
0161| })
0162| it('pre-only expected median discloses basis',()=>{
0163|  const report=coreReport(series([80,100,120]),[splitRecord])
0164|  const f=finding(report,'SPLIT')
0165|  expect(f.status).toBe('INDETERMINATE')
0166|  expect(f.hypothesis).toContain('expected post-split median close 25')
0167|  expect([...report.limitations,...f.missingEvidence].join(' ')).toContain('common currency basis')
0168| })
0169| it('combined move is not dated to first leg',()=>{
0170|  const f=finding(audit([],[]),'SPLIT',day(11))
0171|  expect(f.supportingEvidence.filter(e=>e.formulaId.endsWith('SINGLE_DAY_RATIO')).map(e=>e.observed)).toEqual(['2','2'])
0172|  expect(f.hypothesis).not.toContain('ratio of 4 on 2026-03-11')
0173| })
````

## tests/unit/repro-r11-coordinator.test.ts
SHA-256: 7888c0225ada38f62ab38ddab7bc7af957e1e12a9923ada03c33a0d378d99a70
Bytes: 18871
Lines: 398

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
0034|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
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
0059| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0060|   return runAudit(
0061|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0062|   );
0063| }
0064| 
0065| function distFinding(report: AuditReport, exDate = EVENT_DATE) {
0066|   const finding = report.findings.find((f) => f.category === 'DISTRIBUTION' && f.eventDate === exDate);
0067|   expect(finding).toBeDefined();
0068|   return finding!;
0069| }
0070| 
0071| function splitFinding(report: AuditReport, exDate = EVENT_DATE) {
0072|   const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === exDate);
0073|   expect(finding).toBeDefined();
0074|   return finding!;
0075| }
0076| 
0077| // Recorded 4:1 split, ex-date 03-10, surviving row ON ex-date, plus one
0078| // price row whose date field is unusable (unreliable date -> possible set).
0079| const ON_DATE_PRICES = [
0080|   'X,2026-03-07,100,100,100,100,100,100,EUR',
0081|   'X,2026-03-08,100,100,100,100,100,100,EUR',
0082|   'X,2026-03-09,100,100,100,100,100,100,EUR',
0083|   'X,2026-03-10,25,25,25,25,25,400,EUR',
0084|   'X,2026-03-11,25,25,25,25,25,400,EUR',
0085|   'X,2026-03-12,25,25,25,25,25,400,EUR',
0086|   'X,2026-03-13,25,25,25,25,25,400,EUR',
0087|   'X,not-a-date,50,50,50,50,50,200,EUR',
0088| ];
0089| const SPLIT_ACTION = 'X,2026-03-10,stock_split,,4,1,EUR';
0090| 
0091| describe('R11 coordinator probes: candidate defects (failure = defect reproduced)', () => {
0092|   it('D-cand-1 ACTION_RECORD does not claim the first trading day is unprovable when a surviving row sits on the ex-date', async () => {
0093|     const report = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
0094|     const finding = splitFinding(report);
0095|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0096|     // A surviving price row exists on the ex-date itself, so the first
0097|     // trading day on/after the ex-date IS provable (= ex-date).
0098|     expect(record.explanation).not.toContain('cannot be proven');
0099|   });
0100| 
0101|   it('D-cand-2 zero pre-median: hypothesis text and missingEvidence do not contradict on computability', () => {
0102|     const prices = [
0103|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0104|       price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
0105|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0106|     ];
0107|     const split: CorporateAction = {
0108|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: undefined,
0109|       splitNum: 2n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0110|     };
0111|     const report = coreReport(prices, [split]);
0112|     const finding = splitFinding(report);
0113|     expect(finding.status).toBe('INDETERMINATE');
0114|     expect(finding.missingEvidence.join(' ')).toContain('zero pre-split median');
0115|     // The hypothesis text presents a computed window-median ratio; the
0116|     // missing-evidence sentence must not simultaneously say the ratio
0117|     // cannot be computed.
0118|     const presentsRatio = /window-median close ratio is/.test(finding.hypothesis);
0119|     const saysUncomputable = /prevents computing the price ratio/.test(finding.missingEvidence.join(' '));
0120|     expect(presentsRatio && saysUncomputable).toBe(false);
0121|   });
0122| 
0123|   it('D-cand-3 (Astra D-02) merged hypothesis does not date the combined ratio to the first leg', async () => {
0124|     const report = await workerReport([
0125|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0126|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0127|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0128|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0129|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0130|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0131|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0132|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0133|     ], []);
0134|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0135|     // On 2026-03-11 the close moved 100 -> 50 (ratio 2); the ratio-4 move
0136|     // completed on 2026-03-12. The hypothesis must not date ratio 4 to 03-11.
0137|     expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-11');
0138|   });
0139| 
0140|   it('D-cand-4 (Astra D-03) pre-only expected median presentation discloses the basis assumption', () => {
0141|     const split: CorporateAction = {
0142|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: undefined,
0143|       splitNum: 4n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0144|     };
0145|     const report = coreReport([
0146|       price('2026-03-07', 80, 2, undefined), price('2026-03-08', 100, 3, undefined),
0147|       price('2026-03-09', 120, 4, undefined),
0148|     ], [split]);
0149|     const finding = splitFinding(report);
0150|     expect(finding.hypothesis).toContain('expected post-split median close 25');
0151|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0152|   });
0153| 
0154|   it('D-cand-5 (Astra D-04) ordinary conflict reason does not name a zero-amount row', () => {
0155|     const report = coreReport(
0156|       [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-10', 97, 3, 'EUR')],
0157|       [
0158|         action('cash_dividend', 2, 2, 'EUR'),
0159|         action('cash_dividend', 1, 3, 'USD'),
0160|         action('cash_dividend', 0, 4, 'GBP'),
0161|       ],
0162|     );
0163|     const finding = distFinding(report);
0164|     expect(finding.hypothesis).toContain('conflicting currencies:');
0165|     expect(finding.hypothesis).not.toContain('(GBP)');
0166|   });
0167| 
0168|   it('D-cand-6 (Astra D-05) recorded hypothesis does not call a gap-spanning ratio single-day', async () => {
0169|     const report = await workerReport([
0170|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0171|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0172|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0173|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0174|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0175|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0176|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0177|     ], [SPLIT_ACTION]);
0178|     const finding = splitFinding(report);
0179|     expect(finding.hypothesis).toContain('first observed in the surviving price rows');
0180|     expect(finding.hypothesis).not.toContain('single-day ratio');
0181|   });
0182| 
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

## tests/unit/repro-r11-r12-r14-traceability.test.ts
SHA-256: 3d00f6d27f8705809623ce52482762ea4765b624daae60f4e821ba2b7cf38d50
Bytes: 5435
Lines: 123

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| import { describe, expect, it } from 'vitest';
0004| import { validationFindingDrafts } from '../../src/core/evidence';
0005| import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport } from '../../src/core/types';
0006| import { handleAuditRequest } from '../../src/worker/audit.worker';
0007| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0008| 
0009| const DECLARED: AuditConfig = {
0010|   ...DEFAULT_AUDIT_CONFIG,
0011|   priceBasis: 'UNADJUSTED',
0012|   volumeBasis: 'UNADJUSTED',
0013|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0014|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0015| };
0016| 
0017| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0018| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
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
0044| describe('R-11 identical file names make RowRefs ambiguous', () => {
0045|   it('every row ref resolves to exactly one manifest hash', async () => {
0046|     const report = await runWorker('r11', DECLARED, [
0047|       {
0048|         role: 'prices', fileName: 'same.csv',
0049|         text: [PRICE_HEADER,
0050|           'X,2026-03-06,100,100,100,100,100,1',
0051|           'X,2026-03-09,50,50,50,50,50,2',
0052|         ].join('\n'),
0053|       },
0054|       {
0055|         role: 'actions', fileName: 'same.csv',
0056|         text: [ACTION_HEADER, 'X,2026-03-09,stock_split,,2,1'].join('\n'),
0057|       },
0058|     ]);
0059|     const split = report.findings.find((f) => f.category === 'SPLIT');
0060|     const refs = [...(split?.supportingEvidence ?? []), ...(split?.counterEvidence ?? [])]
0061|       .flatMap((e) => e.rowRefs.map((r) => `${e.formulaId} ${r.file}:${r.row}`));
0062|     // Fix-2 N-05 supersedes the R-11 collision-only scheme: the manifest
0063|     // keeps original names (both files are 'same.csv'), and uniqueness
0064|     // lives in the identity `${role}:${fileName}` that RowRefs carry.
0065|     const identities = report.inputManifest.map((m) => `${m.role}:${m.fileName}`);
0066|     expect(new Set(identities).size).toBe(identities.length);
0067|     expect(refs.some((r) => r.includes('prices:same.csv:'))).toBe(true);
0068|     expect(refs.some((r) => r.includes('actions:same.csv:'))).toBe(true);
0069|   });
0070| });
0071| 
0072| describe('R-12 session finding omits daily and unknown-bar row refs', () => {
0073|   it('indeterminate session evidence cites the daily row and the unknown bar', async () => {
0074|     const report = await runWorker('r12', DECLARED, [
0075|       {
0076|         role: 'prices', fileName: 'prices.csv',
0077|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0078|       },
0079|       {
0080|         role: 'intraday', fileName: 'intraday.csv',
0081|         text: [INTRADAY_HEADER,
0082|           'X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1',
0083|           'X,2026-03-10,2026-03-10T13:00:00Z,unknown,100,100,100,100,1',
0084|         ].join('\n'),
0085|       },
0086|     ]);
0087|     const session = report.findings.find((f) => f.category === 'SESSION');
0088|     const refs = [...(session?.supportingEvidence ?? []), ...(session?.counterEvidence ?? [])]
0089|       .flatMap((e) => e.rowRefs.map((r) => `${r.file}:${r.row}`));
0090|     expect(session?.status).toBe('INDETERMINATE');
0091|     // Fix-2 N-05: RowRef.file is the identity `${role}:${fileName}`.
0092|     expect(refs).toContain('prices:prices.csv:2');
0093|     expect(refs).toContain('intraday:intraday.csv:3');
0094|   });
0095| });
0096| 
0097| describe('R-14 input-insufficiency errors become confirmed inconsistencies', () => {
0098|   it('a missing session label alone does not confirm an inconsistency', async () => {
0099|     const report = await runWorker('r14', DECLARED, [
0100|       {
0101|         role: 'prices', fileName: 'prices.csv',
0102|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0103|       },
0104|       {
0105|         role: 'intraday', fileName: 'intraday.csv',
0106|         text: [INTRADAY_HEADER,
0107|           'X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1',
0108|           'X,2026-03-10,2026-03-10T13:00:00Z,,100,100,100,100,1',
0109|         ].join('\n'),
0110|       },
0111|     ]);
0112|     const validation = report.findings.filter((f) => f.category === 'VALIDATION');
0113|     expect(validation.every((f) => f.status !== 'CONFIRMED_INCONSISTENCY')).toBe(true);
0114|   });
0115| 
0116|   it('an oversized-file error is indeterminate, not a formula violation', () => {
0117|     const drafts = validationFindingDrafts(
0118|       [{ code: 'FILE_TOO_LARGE', severity: 'ERROR', file: 'prices.csv', message: 'too large' }],
0119|       { prices: [], actions: [], intraday: [], manifest: [] },
0120|     );
0121|     expect(drafts[0]?.status).toBe('INDETERMINATE');
0122|   });
0123| });
````

## tests/unit/repro-r12-astra.test.ts
SHA-256: 9fd6769961f5c8f6ed71b503d07efa2b01fb30372d11de549b4a4b63aaa81655
Bytes: 6832
Lines: 137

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
0034|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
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
0059| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0060|   return runAudit(
0061|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0062|   );
0063| }
0064| 
0065| const p=(d:number,c:number)=>`X,2026-03-${String(d).padStart(2,'0')},${c},${c},${c},${c},${c},100,EUR`
0066| const bad=(d:number)=>p(d,50).replace(',50,',',bad,')
0067| const possible=p(8,50).replace('2026-03-08','invalid')
0068| const record=['X,2026-03-10,stock_split,,4,1,EUR']
0069| const pre=[p(6,100),p(7,100),p(8,100)]
0070| const post=[p(11,25),p(12,25),p(13,25),p(14,25)]
0071| async function get(rows:string[],acts:string[]=[]){
0072|  const f=(await workerReport(rows,acts)).findings.find(x=>x.category==='SPLIT')!
0073|  console.log(f.status,f.hypothesis)
0074|  expect(f.status).not.toBe('CONFIRMED')
0075|  return f
0076| }
0077| it('pre-ex gap',async()=>{
0078|  const f=await get([...pre,bad(9),p(10,25),...post],record)
0079|  expect(f.supportingEvidence.find(x=>x.formulaId==='SPLIT.ACTION_RECORD')!.explanation).toContain('is 2026-03-10')
0080|  expect(f.hypothesis).toContain('surviving-row ratio 4')
0081| })
0082| it('zero and gap',async()=>{
0083|  const prices=[0,0,100,25,25,25].map((c,i)=>price('2026-03-'+String(i+7+Number(i>=3)).padStart(2,'0'),c,i+2,'EUR'))
0084|  const f=runAudit({prices,actions:[{...action('stock_split',undefined,2,'EUR'),splitNum:4n,splitDen:1n}],manifest:[],intraday:[],droppedPrices:[{role:'prices',file:'prices:prices.csv',row:8,code:'INVALID_NUMBER',symbol:'X',date:EVENT_DATE,reliableSymbol:true,reliableDate:true,reliableActionType:false}]},CONFIG,[],{createdAt:'T'}).findings.find(x=>x.category==='SPLIT')!
0085|  expect(f.status).toBe('INDETERMINATE')
0086|  expect(f.hypothesis).toMatch(/ratio is 0 \(surviving-row ratio 4\).*cannot be judged/)
0087| })
0088| for(const multi of [false,true])for(const shape of [0,1,2,3])it('gap '+multi+' '+shape,async()=>{
0089|  const rows=[...pre,p(9,100),...(shape&1?[bad(10)]:[]),...(shape&2?[possible]:[]),...(multi?[p(11,50)]:[]),...post.slice(+multi)]
0090|  const r=await workerReport(rows,[])
0091|  const f=r.findings.find(x=>x.category==='SPLIT')!
0092|  const legs=f.supportingEvidence.filter(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))
0093|  expect(legs.map(x=>x.observed)).toEqual(multi?['2','2']:shape?['4']:[])
0094|  if(shape){
0095|  const l=legs[0]!
0096|  expect(l.explanation.includes('spanning')).toBe(Boolean(shape&1))
0097|  expect(l.explanation.includes('may fall')).toBe(Boolean(shape&2))
0098|  expect(l.rowRefs.map(x=>x.row)).toEqual(expect.arrayContaining(shape===3?[6,7]:[6]))
0099|  expect(f.status).not.toBe('CONFIRMED')
0100|  }
0101|  expect(serializeReport({...r,createdAt:'T'})).toEqual(serializeReport({...await workerReport(rows,[]),createdAt:'T'}))
0102| })
0103| it('single date distinguishes median from anchor',async()=>{
0104|  const f=await get([...pre,p(9,106),bad(10),...post])
0105|  expect(f.supportingEvidence.find(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))!.observed).toBe('4.24')
0106|  expect(f.hypothesis).not.toContain('ratio of 4 on')
0107| })
0108| it('joint zero',()=>{
0109|  const r=coreReport([price('2026-03-09',0,2,'USD'),price('2026-03-12',98,3,'EUR')],[action('cash_dividend',2,2,'EUR'),action('return_of_capital',0,3,'GBP'),action('cash_dividend',1,4,'USD','2026-03-11'),action('return_of_capital',0,5,undefined)])
0110|  const fs=r.findings.filter(x=>x.category==='DISTRIBUTION')
0111|  expect(fs).toHaveLength(2)
0112|  for(const f of fs){
0113|  expect(f.missingEvidence.join(' ')).toContain('prices:prices.csv:2 (USD)')
0114|  expect(JSON.stringify(f)).not.toContain('actions:actions.csv:3 (GBP)')
0115|  }
0116| })
0117| it('unscored leg',async()=>{
0118|  const f=await get([...pre,p(9,100),p(10,110),...post])
0119|  expect(f.hypothesis).not.toContain('split-like ratio of 0.909')
0120| })
0121| it('three dates and leg observations',async()=>{
0122|  const f=await get([...pre,p(9,100),p(10,50),p(11,25),p(12,10),p(13,10),p(14,10),p(15,10)])
0123|  const legs=f.supportingEvidence.filter(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))
0124|  expect(legs.map(x=>x.observed)).toEqual(['2','2','2.5'])
0125|  legs.forEach((l,i)=>{
0126|  expect(l.explanation).toContain('into 2026-03-'+(10+i))
0127|  expect(f.hypothesis).toContain('ratio of '+l.observed+' on 2026-03-'+(10+i))
0128|  })
0129|  expect(f.hypothesis).toContain('combined window ratio of 10 (')
0130| })
0131| it('conflict first gap gates both legs',async()=>{
0132|  const f=await get([...pre,p(9,100),p(10,60).replace('EUR','USD'),p(11,50),...post.slice(1)])
0133|  expect(f.eventDate).toBe(EVENT_DATE)
0134|  expect(f.status).toBe('INDETERMINATE')
0135|  expect(f.hypothesis).toContain('cannot be judged')
0136|  expect(f.supportingEvidence.some(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))).toBe(false)
0137| })
````

## tests/unit/repro-r12-coordinator.test.ts
SHA-256: c90c412cc448c4790649e34a6479a981ec274a4eb9135f5cbae74ef311239138
Bytes: 26939
Lines: 559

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
0180|     // R13 B-01 reclassifies 2.5 as neutral because it is 16.7% from candidate 3, outside the 8% tolerance.
0181|     expect(finding.hypothesis).toContain('further close ratio of 2.5 on 2026-03-13');
0182|     expect(finding.hypothesis).not.toContain('split-like ratio of 2.5');
0183|     expect(finding.hypothesis).toContain('combined window ratio of 10');
0184|     expect(finding.hypothesis).not.toContain('ratio of 10 on');
0185|   });
0186| 
0187|   it('P6 legs product vs window-median ratio divergence stays coherent (median basis stated)', async () => {
0188|     // Legs 100->50->25 (product 4) but the post window median drifts to
0189|     // 20, so the window-median ratio is 5. The text must keep the two
0190|     // quantities distinguishable: legs are single-day ratios, the
0191|     // combined figure is the window-median ratio.
0192|     const report = await workerReport([
0193|       'X,2026-03-05,100,100,100,100,100,100,EUR',
0194|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0195|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0196|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0197|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0198|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0199|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0200|       'X,2026-03-13,20,20,20,20,20,400,EUR',
0201|       'X,2026-03-14,20,20,20,20,20,400,EUR',
0202|       'X,2026-03-15,20,20,20,20,20,400,EUR',
0203|       'X,2026-03-16,20,20,20,20,20,400,EUR',
0204|     ], []);
0205|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0206|     expect(finding.hypothesis).toContain('combined window ratio of 5');
0207|     const windowRatio = finding.supportingEvidence.find(
0208|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.PRICE_RATIO',
0209|     );
0210|     expect(windowRatio?.explanation ?? '').toContain('median');
0211|   });
0212| 
0213|   it('P7 currency-conflict-dated merge presents no leg ratios (unproven branch)', async () => {
0214|     const report = await workerReport([
0215|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0216|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0217|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0218|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0219|       'X,2026-03-10,50,50,50,50,50,200,USD',
0220|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0221|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0222|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0223|     ], []);
0224|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0225|     expect(finding.hypothesis).toContain('currency basis is unproven');
0226|     expect(finding.hypothesis).not.toContain('split-like ratio of');
0227|     expect(finding.hypothesis).toContain('first observed on trading day 2026-03-11');
0228|   });
0229| });
0230| 
0231| describe('R12 coordinator probes: D-07 empty-interval guard', () => {
0232|   it('P8 possible-only gap on ex-date: first trading day proven, dropped row still named', async () => {
0233|     const report = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
0234|     const finding = splitFinding(report);
0235|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0236|     expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
0237|     expect(record.explanation).not.toContain('cannot be proven');
0238|     const dropped = finding.counterEvidence.find((e) => e.formulaId.includes('DROPPED'));
0239|     const named = (dropped?.rowRefs ?? []).some((r) => r.file === 'prices:prices.csv' && r.row === 9)
0240|       || finding.missingEvidence.join(' ').includes('prices:prices.csv:9');
0241|     expect(named).toBe(true);
0242|   });
0243| 
0244|   it('P9 definite row dated exactly on ex-date with surviving ex-date row: first day still proven', async () => {
0245|     const report = await workerReport([
0246|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0247|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0248|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0249|       'X,2026-03-10,25,25,25,bad,25,400,EUR',
0250|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0251|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0252|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0253|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0254|     ], [SPLIT_ACTION]);
0255|     const finding = splitFinding(report);
0256|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0257|     expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
0258|     expect(record.explanation).not.toContain('cannot be proven');
0259|   });
0260| 
0261|   it('P10 non-degenerate gap keeps the cannot-be-proven wording (control)', async () => {
0262|     const report = await workerReport([
0263|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0264|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0265|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0266|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0267|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0268|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0269|       'X,not-a-date,50,50,50,50,50,200,EUR',
0270|     ], [SPLIT_ACTION]);
0271|     const finding = splitFinding(report);
0272|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0273|     expect(record.explanation).toContain('first surviving usable price row');
0274|     expect(record.explanation).toContain('cannot be proven');
0275|   });
0276| });
0277| 
0278| describe('R12 coordinator probes: D-03 expected-median disclosure boundary', () => {
0279|   const preOnly = [
0280|     price('2026-03-07', 80, 2, undefined), price('2026-03-08', 100, 3, undefined),
0281|     price('2026-03-09', 120, 4, undefined),
0282|   ];
0283| 
0284|   it('P11 pre-only UNADJUSTED discloses the common-basis assumption', () => {
0285|     const report = coreReport(preOnly, [splitAction(4n, 1n, undefined)]);
0286|     const finding = splitFinding(report);
0287|     expect(finding.hypothesis).toContain('expected post-split median close 25');
0288|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0289|   });
0290| 
0291|   it('P12 pre-only SPLIT_ADJUSTED discloses the common-basis assumption', () => {
0292|     const report = coreReport(preOnly, [splitAction(4n, 1n, undefined)], { ...CONFIG, priceBasis: 'SPLIT_ADJUSTED' });
0293|     const finding = splitFinding(report);
0294|     expect(finding.hypothesis).toContain('expected post-split median close 100');
0295|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0296|   });
0297| 
0298|   it('P13 post-only presents no derived value and needs no disclosure (control)', () => {
0299|     const postOnly = [
0300|       price('2026-03-10', 25, 2, undefined), price('2026-03-11', 25, 3, undefined),
0301|       price('2026-03-12', 25, 4, undefined),
0302|     ];
0303|     const report = coreReport(postOnly, [splitAction(4n, 1n, undefined)]);
0304|     const finding = splitFinding(report);
0305|     expect(finding.hypothesis).not.toContain('expected post-split median close');
0306|     expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0307|   });
0308| 
0309|   it('P14 declared-currency pre-only needs no disclosure (control)', () => {
0310|     const declared = preOnly.map((row) => ({ ...row, currency: 'EUR' }));
0311|     const report = coreReport(declared, [splitAction(4n, 1n, 'EUR')]);
0312|     const finding = splitFinding(report);
0313|     expect(finding.hypothesis).toContain('expected post-split median close 25');
0314|     expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0315|   });
0316| });
0317| 
0318| describe('R12 coordinator probes: D-04 zero-row conflict naming', () => {
0319|   it('P15 ordinary conflict reason names only participating rows', () => {
0320|     const report = coreReport(
0321|       [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-10', 97, 3, 'EUR')],
0322|       [
0323|         action('cash_dividend', 2, 2, 'EUR'),
0324|         action('cash_dividend', 1, 3, 'USD'),
0325|         action('cash_dividend', 0, 4, 'GBP'),
0326|       ],
0327|     );
0328|     const finding = distFinding(report);
0329|     expect(finding.hypothesis).toContain('conflicting currencies');
0330|     expect(finding.hypothesis).toContain('actions:actions.csv:2 (EUR)');
0331|     expect(finding.hypothesis).toContain('actions:actions.csv:3 (USD)');
0332|     expect(finding.hypothesis).not.toContain('GBP');
0333|   });
0334| 
0335|   it('P16 joint interval: zero row excluded from every conflict channel', () => {
0336|     const report = coreReport(
0337|       [price('2026-03-09', 100, 2, 'EUR'), price('2026-03-13', 94, 3, 'EUR')],
0338|       [
0339|         action('cash_dividend', 2, 2, 'EUR', '2026-03-10'),
0340|         action('cash_dividend', 1, 3, 'USD', '2026-03-11'),
0341|         action('cash_dividend', 0, 4, 'GBP', '2026-03-11'),
0342|       ],
0343|     );
0344|     for (const exDate of ['2026-03-10', '2026-03-11']) {
0345|       const finding = distFinding(report, exDate);
0346|       const allText = [
0347|         finding.hypothesis,
0348|         ...finding.supportingEvidence.map((e) => `${e.observed ?? ''} ${e.explanation}`),
0349|         ...finding.counterEvidence.map((e) => `${e.observed ?? ''} ${e.explanation}`),
0350|         ...finding.missingEvidence,
0351|       ].join('\n');
0352|       expect(allText).not.toContain('actions:actions.csv:4 (GBP)');
0353|       expect(allText).not.toContain('(GBP)');
0354|     }
0355|   });
0356| });
0357| 
0358| describe('R12 coordinator probes: D-05/D-06 gap wording', () => {
0359|   it('P17 recorded gap uses surviving-row label, no single-day claim', async () => {
0360|     const report = await workerReport([
0361|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0362|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0363|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0364|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0365|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0366|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0367|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0368|     ], [SPLIT_ACTION]);
0369|     const finding = splitFinding(report);
0370|     expect(finding.hypothesis).toContain('surviving-row ratio 4');
0371|     expect(finding.hypothesis).not.toContain('single-day ratio');
0372|   });
0373| 
0374|   it('P18 zero ratio plus gap: surviving-row label and cannot-be-judged qualification combine', () => {
0375|     // Core layer: zero closes are dropped by Worker validation, so the
0376|     // zero-median + gap combination is constructed at the core API with
0377|     // a structured dropped price row dated on the ex-date.
0378|     const report = runAudit(
0379|       {
0380|         prices: [
0381|           price('2026-03-07', 0, 2, 'EUR'), price('2026-03-08', 0, 3, 'EUR'),
0382|           price('2026-03-09', 100, 4, 'EUR'), price('2026-03-11', 50, 6, 'EUR'),
0383|           price('2026-03-12', 50, 7, 'EUR'), price('2026-03-13', 50, 8, 'EUR'),
0384|         ],
0385|         actions: [splitAction(2n, 1n, 'EUR')],
0386|         intraday: [],
0387|         manifest: [],
0388|         droppedPrices: [{
0389|           role: 'prices', file: 'prices:prices.csv', row: 5, code: 'INVALID_NUMBER',
0390|           symbol: 'X', date: '2026-03-10',
0391|           reliableSymbol: true, reliableDate: true, reliableActionType: false,
0392|         }],
0393|       },
0394|       CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' },
0395|     );
0396|     const finding = splitFinding(report);
0397|     expect(finding.hypothesis).toContain('surviving-row ratio');
0398|     expect(finding.hypothesis).toContain('cannot be judged as a split factor');
0399|     expect(finding.hypothesis).not.toContain('single-day ratio');
0400|     expect(finding.missingEvidence.join(' ')).not.toContain('prevents computing');
0401|   });
0402| 
0403|   it('P19 mixed gap single anchor: dual clauses and gap rows referenced', async () => {
0404|     const report = await workerReport([
0405|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0406|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0407|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0408|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0409|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0410|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0411|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0412|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0413|       'X,not-a-date,50,50,50,50,50,200,EUR',
0414|     ], []);
0415|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0416|     const ratio = finding.supportingEvidence.find(
0417|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0418|     )!;
0419|     expect(ratio.explanation).toContain('spanning dropped price data dated 2026-03-10');
0420|     expect(ratio.explanation).toContain('may fall in this gap');
0421|     expect(ratio.rowRefs.some((r) => r.file === 'prices:prices.csv' && r.row === 6)).toBe(true);
0422|     expect(ratio.rowRefs.some((r) => r.file === 'prices:prices.csv' && r.row === 10)).toBe(true);
0423|   });
0424| 
0425|   it('P20 single anchor without gap emits no SINGLE_DAY_RATIO evidence (control)', async () => {
0426|     const report = await workerReport([
0427|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0428|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0429|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0430|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0431|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0432|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0433|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0434|     ], []);
0435|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0436|     expect(finding.supportingEvidence.some(
0437|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0438|     )).toBe(false);
0439|     expect(finding.hypothesis).toContain('split-like ratio of 4 on 2026-03-10');
0440|   });
0441| 
0442|   it('P21 mixed gap multi-anchor: first anchor dual clauses with merge note', async () => {
0443|     const report = await workerReport([
0444|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0445|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0446|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0447|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0448|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0449|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0450|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0451|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0452|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0453|       'X,not-a-date,50,50,50,50,50,200,EUR',
0454|     ], []);
0455|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0456|     const ratios = finding.supportingEvidence.filter(
0457|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0458|     );
0459|     expect(ratios.length).toBe(2);
0460|     expect(ratios[0]!.explanation).toContain('spanning dropped price data dated 2026-03-10');
0461|     expect(ratios[0]!.explanation).toContain('may fall in this gap');
0462|     expect(ratios[0]!.explanation).toContain('Adjacent split-like jumps');
0463|     expect(finding.hypothesis).toContain('split-like ratio of 2 on 2026-03-11');
0464|     expect(finding.hypothesis).toContain('further split-like ratio of 2 on 2026-03-12');
0465|   });
0466| 
0467|   it('P23 candidate (Astra C-01): single-anchor dated move uses the anchor ratio, not the window median', async () => {
0468|     const report = await workerReport([
0469|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0470|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0471|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0472|       'X,2026-03-09,106,106,106,106,106,100,EUR',
0473|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0474|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0475|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0476|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0477|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0478|     ], []);
0479|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0480|     const anchor = finding.supportingEvidence.find(
0481|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0482|     )!;
0483|     expect(anchor.observed).toBe('4.24');
0484|     // The dated movement on 2026-03-11 is 106 -> 25 (ratio 4.24); the
0485|     // hypothesis must not date the window-median ratio 4 as that move.
0486|     expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-11');
0487|   });
0488| 
0489|   it('P24 candidate (C-01 scope): single-anchor dated move without a gap also uses the anchor ratio', async () => {
0490|     const report = await workerReport([
0491|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0492|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0493|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0494|       'X,2026-03-09,106,106,106,106,106,100,EUR',
0495|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0496|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0497|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0498|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0499|     ], []);
0500|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0501|     expect(finding.hypothesis).not.toContain('ratio of 4 on 2026-03-10');
0502|   });
0503| 
0504|   it('P25 candidate (Astra C-02): an unscored leg is not characterized as split-like', async () => {
0505|     const report = await workerReport([
0506|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0507|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0508|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0509|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0510|       'X,2026-03-10,110,110,110,110,110,100,EUR',
0511|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0512|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0513|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0514|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0515|     ], []);
0516|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0517|     expect(finding.hypothesis).toContain('combined window ratio of 4');
0518|     expect(finding.hypothesis).not.toContain('split-like ratio of 0.909');
0519|   });
0520| 
0521|   it('P26 candidate (Astra C-03): recorded ratio spanning a pre-ex-date dropped row is not single-day', async () => {
0522|     const report = await workerReport([
0523|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0524|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0525|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0526|       'X,2026-03-09,100,100,100,bad,100,100,EUR',
0527|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0528|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0529|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0530|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0531|     ], [SPLIT_ACTION]);
0532|     const finding = splitFinding(report);
0533|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0534|     expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
0535|     // The anchor ratio is measured 2026-03-08 -> 2026-03-10 across the
0536|     // dropped 2026-03-09 observation, so it is not a single-day ratio.
0537|     expect(finding.hypothesis).not.toContain('single-day ratio');
0538|   });
0539| 
0540|   it('P22 determinism: mixed-gap multi-anchor report serializes byte-identically twice', async () => {
0541|     const prices = [
0542|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0543|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0544|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0545|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0546|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0547|       'X,2026-03-11,50,50,50,50,50,200,EUR',
0548|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0549|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0550|       'X,not-a-date,50,50,50,50,50,200,EUR',
0551|     ];
0552|     const first = await workerReport(prices, []);
0553|     const second = await workerReport(prices, []);
0554|     // The Worker injects the wall clock as created_at; findings content
0555|     // must be byte-identical apart from that injected timestamp.
0556|     const stripClock = (text: string) => text.replace(/"created_at": "[^"]*"/, '"created_at": "T"');
0557|     expect(stripClock(serializeReport(first))).toBe(stripClock(serializeReport(second)));
0558|   });
0559| });
````

## tests/unit/repro-r13-astra.test.ts
SHA-256: 6e563d45b4d0d264e36c95c995eba333d38128f0f1b6274d6d55a3d01cba806e
Bytes: 6296
Lines: 126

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
0034|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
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
0059| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0060|   return runAudit(
0061|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0062|   );
0063| }
0064| 
0065| const p=(d:number,c:number)=>`X,2026-03-${String(d).padStart(2,'0')},${c},${c},${c},${c},${c},100,EUR`
0066| const bad=(d:number)=>p(d,50).replace(',50,',',bad,')
0067| const possible=p(8,50).replace('2026-03-08','invalid')
0068| const record=['X,2026-03-10,stock_split,,4,1,EUR']
0069| const pre=[p(6,100),p(7,100),p(8,100)]
0070| const post=[p(11,25),p(12,25),p(13,25),p(14,25)]
0071| import { detectSplitHypotheses, checkSplitEvent } from '../../src/core/split-audit'
0072| const day=(i:number)=>'2026-03-'+String(i).padStart(2,'0')
0073| const rows=(cs:number[])=>cs.map((c,i)=>price(day(i+5),c,i+2,'EUR'))
0074| const split=(d=10)=>({...action('stock_split',undefined,d,'EUR',day(d)),splitNum:4n,splitDen:1n})
0075| const finding=(r:AuditReport)=>r.findings.find(f=>f.category==='SPLIT')!
0076| for(const x of [1.2,1.42,1.5,2.5,7.07,.65,.909,2,1.84,2.16]){
0077|  for(const merged of [true,false])it((merged?'merged ':'single ')+x,()=>{
0078|  const a=Math.round(x*1000)
0079|  const k=x<1?.94:x===2.5?1.045:x===2||x===1.84||x===2.16?1:1.078
0080|  const cs=merged?[a,a,a,a,a,1000,a/4,a/4,a/4,a/4,a/4]:
0081|  [a*k*k,a*k*k,a*k*k,a*k,a,1000,1000/k,1000/k/k,1000/k/k,1000/k/k]
0082|  const f=finding(coreReport(rows(cs),[]))
0083|  if(!merged && [1.2,.909].includes(x)){expect(f).toBeUndefined();return}
0084|  console.log(f?.status,f?.hypothesis)
0085|  expect(f.status).toMatch(/SUSPECTED|INDETERMINATE/)
0086|  expect(f.hypothesis).toContain('window '+day(5)+' to '+day(cs.length+4))
0087|  expect(f.hypothesis).toContain('ratio of '+x+' on '+day(10))
0088|  expect(f.hypothesis.includes('split-like ratio of '+x+' on')).toBe([2,1.84,2.16].includes(x))
0089|  })
0090| }
0091| for(const d of [8,9,10,11,0])it('drop '+d,async()=>{
0092|  const f=finding(await workerReport([...pre,d?bad(d):possible,...post],record))
0093|  expect(f.hypothesis).toContain(([8,11].includes(d)?'single-day':'surviving-row')+' ratio 4')
0094|  expect(f.supportingEvidence.find(e=>e.formulaId==='SPLIT.ACTION_RECORD')!.explanation.includes('cannot be proven')).toBe(!d||d===10)
0095| })
0096| it('same date cannot bind record',()=>{
0097|  const rs=rows([100,25]);rs[1]!.date=rs[0]!.date
0098|  expect(detectSplitHypotheses(rs,[split(5)],CONFIG).some(h=>h.declaredExDate)).toBe(false)
0099| })
0100| it('neighbors',()=>{
0101|  const h=detectSplitHypotheses(rows([100,100,100,100,100,25,25,25,25,25]),[split(7),split(),split(13)],CONFIG).find(h=>h.eventDate===EVENT_DATE)!
0102|  expect([h.windowStartDate,h.windowEndDate]).toEqual([day(7),day(12)])
0103| })
0104| for(const side of ['pre','post'])it('volume '+side,()=>{
0105|  const rs=rows([100,100,100,100,100,25,25,25])
0106|  rs.forEach((r,i)=>{if((i<5)===(side==='pre'))r.volume=0n})
0107|  const c=checkSplitEvent(rs,split(),CONFIG)
0108|  console.log(c.volume,c.missingEvidence,finding(coreReport(rs,[])).hypothesis)
0109|  expect(c.volume.observedRatio?.toString()).toBe(side==='pre'?undefined:'0')
0110| })
0111| it('stable mixed gap',async()=>{
0112|  const run=async()=>serializeReport({...await workerReport([...pre,bad(10),possible,bad(9),p(11,50),...post.slice(1)],[]),createdAt:'T'})
0113|  expect(await run()).toEqual(await run())
0114| })
0115| for(const anchored of [true,false])it('range '+anchored,()=>{
0116|  const f=finding(coreReport(rows([100,100,100,100,100,...Array(5).fill(anchored?25:100)]),[split()]))
0117|  expect(f.hypothesis).toContain('window-median close ratio is '+(anchored?4:1))
0118|  expect([...f.supportingEvidence,...f.counterEvidence].some(e=>e.formulaId.includes('PRICE')&&e.rowRefs.length===10)).toBe(true)
0119|  expect(f.hypothesis).toContain('window 2026-03-05 to 2026-03-14')
0120| })
0121| it('neutral merge explanation',()=>{
0122|  const f=finding(coreReport(rows([120,120,120,120,120,100,30,30,30,30]),[]))
0123|  expect(f.hypothesis).toContain('close ratio of 1.2')
0124|  const e=f.supportingEvidence.find(e=>e.formulaId.endsWith('SINGLE_DAY_RATIO')&&e.observed==='1.2')!
0125|  expect(e.explanation).not.toContain('adjacent split-like jumps')
0126| })
````

## tests/unit/repro-r13-coordinator.test.ts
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

## tests/unit/repro-r14-coordinator.test.ts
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

## tests/unit/repro-r2-csv.test.ts
SHA-256: 72008ac14c643e9fe5f517f552728a85769aaa0c38cfd34cecbd8aa5b24de5a5
Bytes: 6259
Lines: 147

````text
0001| // T013 fix-2 regression set (group fix2-3, N-11): migrated from
0002| // evidence/review/repro-r2-astra.test.ts (N-11) and
0003| // repro-r2-candidates.test.ts (CSV parser boundary controls).
0004| // Assertions unchanged. Additional tests cover the
0005| // PARSE_UNTERMINATED_QUOTE row-level error and dropped-row
0006| // propagation of tokenizer errors.
0007| import { describe, expect, it } from 'vitest';
0008| import {
0009|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport,
0010| } from '../../src/core/types';
0011| import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
0012| import { handleAuditRequest } from '../../src/worker/audit.worker';
0013| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0014| 
0015| const DECLARED: AuditConfig = {
0016|   ...DEFAULT_AUDIT_CONFIG,
0017|   priceBasis: 'UNADJUSTED',
0018|   volumeBasis: 'UNADJUSTED',
0019|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0020|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0021| };
0022| 
0023| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0024| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0025| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0026| 
0027| function bytes(text: string): ArrayBuffer {
0028|   const encoded = new TextEncoder().encode(text);
0029|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0030| }
0031| 
0032| async function runWorker(
0033|   requestId: string,
0034|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0035| ): Promise<AuditReport> {
0036|   const responses: WorkerResponse[] = [];
0037|   const request: WorkerRequest = {
0038|     type: 'AUDIT',
0039|     requestId,
0040|     config: DECLARED,
0041|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0042|   };
0043|   await handleAuditRequest(request, (r) => responses.push(r));
0044|   const result = responses.find((r) => r.type === 'RESULT');
0045|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0046|   return result.report;
0047| }
0048| 
0049| describe('N-11 malformed trailing quote error attribution', () => {
0050|   it('valid row after a malformed-quote row survives with a row-level error', () => {
0051|     const parsed = parseActionsCsv([
0052|       'symbol,ex_date,action_type,cash_amount',
0053|       '"AAA"x,2026-03-01,cash_dividend,2',
0054|       'BBB,2026-03-02,cash_dividend,3',
0055|     ].join('\n'), 'actions.csv');
0056|     expect(parsed.rows.map((r) => r.symbol)).toEqual(['BBB']);
0057|     expect(parsed.issues.some((i) => i.code === 'INVALID_CSV' && i.row === 2)).toBe(true);
0058|   });
0059| 
0060|   it('the malformed record enters droppedRows with its physical line and identity', () => {
0061|     const parsed = parseActionsCsv([
0062|       'symbol,ex_date,action_type,cash_amount',
0063|       '"AAA"x,2026-03-01,cash_dividend,2',
0064|       'BBB,2026-03-02,cash_dividend,3',
0065|     ].join('\n'), 'actions.csv');
0066|     expect(parsed.droppedRows).toHaveLength(1);
0067|     expect(parsed.droppedRows[0]).toMatchObject({
0068|       role: 'actions', row: 2, code: 'INVALID_CSV', exDate: '2026-03-01', actionType: 'cash_dividend',
0069|     });
0070|     // The malformed symbol field's recovered value ('AAAx') is a guess,
0071|     // so attribution leaves the symbol unextractable (conservative).
0072|     expect(parsed.droppedRows[0]?.symbol).toBeUndefined();
0073|   });
0074| 
0075|   it('a malformed-quote cash row downgrades its distribution through droppedRows', async () => {
0076|     const report = await runWorker('n11-propagation', [
0077|       {
0078|         role: 'prices', fileName: 'prices.csv',
0079|         text: [PRICE_HEADER,
0080|           'X,2026-03-10,100,100,100,100,98,1',
0081|           'X,2026-03-11,100,100,100,100,100,1',
0082|         ].join('\n'),
0083|       },
0084|       {
0085|         role: 'actions', fileName: 'actions.csv',
0086|         text: [ACTION_HEADER,
0087|           'X,2026-03-11,cash_dividend,2,,',
0088|           '"X"y,2026-03-11,cash_dividend,5,,',
0089|         ].join('\n'),
0090|       },
0091|     ]);
0092|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
0093|     expect(dist?.status).toBe('INDETERMINATE');
0094|   });
0095| });
0096| 
0097| describe('N-11 unterminated quote', () => {
0098|   it('reports PARSE_UNTERMINATED_QUOTE on the record start line and drops only that record', () => {
0099|     const parsed = parseIntradayCsv([
0100|       INTRA_HEADER,
0101|       'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1',
0102|       '"X,2026-03-10,2026-03-10T11:00:00Z,regular,100,100,100,100,1',
0103|     ].join('\n'), 'intraday.csv');
0104|     expect(parsed.rows).toHaveLength(1);
0105|     expect(parsed.issues.some((i) => i.code === 'PARSE_UNTERMINATED_QUOTE' && i.row === 3)).toBe(true);
0106|     expect(parsed.droppedRows.some((d) => d.code === 'PARSE_UNTERMINATED_QUOTE' && d.row === 3)).toBe(true);
0107|   });
0108| 
0109|   it('an unterminated intraday record downgrades the session day through droppedRows', async () => {
0110|     const report = await runWorker('n11-unterminated-session', [
0111|       {
0112|         role: 'prices', fileName: 'prices.csv',
0113|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0114|       },
0115|       {
0116|         role: 'intraday', fileName: 'intraday.csv',
0117|         text: [INTRA_HEADER,
0118|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1',
0119|           '"X,2026-03-10,2026-03-10T11:00:00Z,regular,100,100,100,100,1',
0120|         ].join('\n'),
0121|       },
0122|     ]);
0123|     const session = report.findings.find((f) => f.category === 'SESSION');
0124|     expect(session?.status).toBe('INDETERMINATE');
0125|   });
0126| });
0127| 
0128| describe('CSV parser boundary (no-finding evidence) physical lines with CR-only separators and quotes', () => {
0129|   it('CR-only file with a quoted field parses with correct physical rows', () => {
0130|     const text = 'symbol,date,open,high,low,close,volume\r"X,1",2026-03-10,100,100,100,100,1\rX,2026-03-11,100,100,100,100,1';
0131|     const parsed = parsePricesCsv(text, 'prices.csv');
0132|     expect(parsed.rows.length).toBe(2);
0133|     expect(parsed.rows[0]?.sourceRow).toBe(2);
0134|     expect(parsed.rows[1]?.sourceRow).toBe(3);
0135|   });
0136| 
0137|   it('quoted field with embedded CRLF keeps later physical rows correct', () => {
0138|     const text = [
0139|       'symbol,date,open,high,low,close,volume',
0140|       '"X\r\nY",2026-03-10,100,100,100,100,1',
0141|       'X,2026-03-11,100,100,100,100,1',
0142|     ].join('\n');
0143|     const parsed = parsePricesCsv(text, 'prices.csv');
0144|     expect(parsed.rows.length).toBe(2);
0145|     expect(parsed.rows[1]?.sourceRow).toBe(4);
0146|   });
0147| });
````

## tests/unit/repro-r2-dropped.test.ts (part 1/2)
SHA-256: 531af46eacb7537ae4a401b7f0bdd5b42603bdb4593e938ca337d51556efda4f
Bytes: 16813
Lines: 423
Part: 1/2, lines 1-55

````text
0001| // T013 fix-2 regression set (group fix2-1): migrated from
0002| // evidence/review/repro-r2-astra.test.ts (N-01, N-02A/B, N-03, N-07)
0003| // and repro-r2-candidates.test.ts (N-13, N-14, N-15). Assertions are
0004| // unchanged; the N-07 dropped-row literal gains the structured `role`
0005| // field the fix-2 DroppedRow contract requires. Additional tests at the
0006| // end cover ruling branches the round-2 repro set did not exercise.
0007| import { describe, expect, it } from 'vitest';
0008| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0009| import {
0010|   DEFAULT_AUDIT_CONFIG, validateAuditReportShape,
0011|   type AuditConfig, type AuditReport,
0012| } from '../../src/core/types';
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
0036|   config: AuditConfig,
0037|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0038|   defaultSymbol?: string,
0039| ): Promise<AuditReport> {
0040|   const responses: WorkerResponse[] = [];
0041|   const request: WorkerRequest = {
0042|     type: 'AUDIT',
0043|     requestId,
0044|     config,
0045|     ...(defaultSymbol !== undefined ? { defaultSymbol } : {}),
0046|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0047|   };
0048|   await handleAuditRequest(request, (r) => responses.push(r));
0049|   const result = responses.find((r) => r.type === 'RESULT');
0050|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0051|   return result.report;
0052| }
0053| 
0054| describe('N-01 dropped cash row in a shared observation interval', () => {
0055|   it('both interval members downgrade when one member amount is missing', async () => {
````

