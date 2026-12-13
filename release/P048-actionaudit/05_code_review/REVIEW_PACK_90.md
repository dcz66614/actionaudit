## tests/unit/repro-r9-coordinator.test.ts (part 2/2)
SHA-256: 64e4d3e81dbd67e60e930524e23a517b331e6a4c6d5bf040170eca641e25a8d9
Bytes: 12708
Lines: 250
Part: 2/2, lines 52-250

````text
0052|     adjClose: new Decimal(index === 0 ? 98 : 100), volume: 1n,
0053|     sourceFile: 'prices:prices.csv', sourceRow: index + 2,
0054|   }));
0055| }
0056| 
0057| function action(
0058|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
0059|   currency: string | null = 'EUR', exDate = EVENT_DATE,
0060| ): CorporateAction {
0061|   return {
0062|     symbol: 'X', exDate, actionType, currency: currency ?? undefined,
0063|     cashAmount: amount === undefined ? undefined : new Decimal(amount),
0064|     sourceFile: 'actions:actions.csv', sourceRow,
0065|   };
0066| }
0067| 
0068| describe('R9 coordinator repro: candidate defects (failure = defect reproduced)', () => {
0069|   it('F-01 merged-jump interior price row with undeclared currency gates the hypothesis', async () => {
0070|     const closes = [100, 100, 100, 50, 25, 25, 25];
0071|     const prices = closes.map((v, i) =>
0072|       `X,2026-03-${String(i + 7).padStart(2, '0')},${v},${v},${v},${v},${v},${100 / v},${i === 3 ? '' : 'EUR'}`);
0073|     const report = await workerReport(prices, []);
0074|     const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
0075|     expect(finding.status).toBe('INDETERMINATE');
0076|     expect(finding.code).toBeUndefined();
0077|     const all = [...finding.supportingEvidence, ...finding.counterEvidence];
0078|     expect(all.find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')).toBeUndefined();
0079|     expect(all.find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN')).toBeDefined();
0080|   });
0081| 
0082|   it('F-01b merged-jump interior price row in USD gates the hypothesis', async () => {
0083|     const closes = [100, 100, 100, 50, 25, 25, 25];
0084|     const prices = closes.map((v, i) =>
0085|       `X,2026-03-${String(i + 7).padStart(2, '0')},${v},${v},${v},${v},${v},${100 / v},${i === 3 ? 'USD' : 'EUR'}`);
0086|     const report = await workerReport(prices, []);
0087|     const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
0088|     expect(finding.status).toBe('INDETERMINATE');
0089|     expect(finding.code).toBeUndefined();
0090|     const all = [...finding.supportingEvidence, ...finding.counterEvidence];
0091|     expect(all.find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')).toBeUndefined();
0092|   });
0093| 
0094|   it('F-02 an undeclared-currency ROC row does not void the TOTAL amount (no dependency)', () => {
0095|     const check = checkDistributionEvents(corePrices(), [
0096|       action('cash_dividend', 2, 2), action('return_of_capital', 3, 3 , null),
0097|     ], CONFIG)[0]!;
0098|     const total = check.interpretations.find((i) => i.kind === 'TOTAL')!;
0099|     expect(total.distributionAmount?.toString()).toBe('2');
0100|     expect(check.categoryPresentations.returnOfCapital).toBe('undeclared 3');
0101|   });
0102| 
0103|   it('F-02b an undeclared-currency unknown-distribution row does not void the TOTAL amount', () => {
0104|     const check = checkDistributionEvents(corePrices(), [
0105|       action('cash_dividend', 2, 2), action('unknown_cash_distribution', 3, 3 , null),
0106|     ], CONFIG)[0]!;
0107|     const total = check.interpretations.find((i) => i.kind === 'TOTAL')!;
0108|     expect(total.distributionAmount?.toString()).toBe('2');
0109|     const counted = check.interpretations.find((i) => i.kind === 'UNKNOWN_COUNTED')!;
0110|     expect(counted.distributionAmount).toBeUndefined();
0111|   });
0112| 
0113|   it('F-03 a zero capital-gain amount is currency-invariant for subtraction', () => {
0114|     const check = checkDistributionEvents(corePrices(), [
0115|       action('cash_dividend', 2, 2), action('capital_gain_distribution', 0, 3 , null),
0116|     ], CONFIG)[0]!;
0117|     expect(check.ordinaryComputable).toBe(true);
0118|     expect(check.ordinaryAmount.toString()).toBe('2');
0119|   });
0120| 
0121|   it('F-04 the all-undeclared common-basis assumption is disclosed in the report', async () => {
0122|     const prices = [
0123|       'X,2026-03-09,100,100,100,100,98,1,',
0124|       'X,2026-03-13,100,100,100,100,100,1,',
0125|     ];
0126|     const report = await workerReport(prices, [
0127|       'X,2026-03-10,cash_dividend,2,,,',
0128|       'X,2026-03-10,capital_gain_distribution,1,,,',
0129|     ]);
0130|     const finding = report.findings.find((f) => f.category === 'DISTRIBUTION')!;
0131|     expect(finding.status).toBe('CONSISTENT');
0132|     const disclosure = [...report.limitations, ...finding.missingEvidence].join(' ');
0133|     expect(disclosure).toMatch(/undeclared currenc|common.*currency basis|currency.*assum/i);
0134|   });
0135| 
0136|   it('F-05 a single dropped intraday row uses singular wording in session evidence', () => {
0137|     const daily: PriceRow = {
0138|       symbol: 'SYNTH', date: EVENT_DATE, open: new Decimal(100), high: new Decimal(103),
0139|       low: new Decimal(99), close: new Decimal(102), adjClose: new Decimal(102), volume: 50000n,
0140|       currency: 'USD', sourceFile: 'prices.csv', sourceRow: 2,
0141|     };
0142|     const bar: IntradayBar = {
0143|       symbol: 'SYNTH', sessionDate: EVENT_DATE, timestamp: '2026-03-10T15:30:00-04:00',
0144|       session: 'regular', open: new Decimal(101), high: new Decimal(103), low: new Decimal(100),
0145|       close: new Decimal(102), volume: 50000n, sourceFile: 'intraday.csv', sourceRow: 2,
0146|     };
0147|     const dropped = {
0148|       role: 'intraday', file: 'intraday:intraday.csv', row: 3, code: 'INVALID_NUMBER',
0149|       symbol: 'SYNTH', sessionDate: EVENT_DATE,
0150|       reliableSymbol: true, reliableDate: true, reliableActionType: false,
0151|     } as unknown as DroppedRow;
0152|     const check = checkSessions([daily], [bar], CONFIG, [dropped])[0]!;
0153|     const text = [...check.supportingEvidence, ...check.counterEvidence]
0154|       .map((e) => `${e.observed} ${e.explanation}`).join(' ') + check.missingEvidence.join(' ');
0155|     expect(text).not.toMatch(/1 (dropped )?intraday row\(s\)[^.]*were dropped/);
0156|     expect(text).not.toMatch(/1 (dropped )?daily price row\(s\)[^.]*were dropped/);
0157|   });
0158| 
0159|   it('F-06 an unproven-currency hypothesis does not presuppose a suspected split', async () => {
0160|     const dates = ['2026-03-05', '2026-03-06', '2026-03-09', EVENT_DATE, '2026-03-11', '2026-03-12'];
0161|     const prices = dates.map((date, i) => {
0162|       const close = i < 3 ? 100 : 50;
0163|       return `X,${date},${close},${close},${close},${close},${close},${i < 3 ? 1 : 2},${i === 1 ? '' : 'EUR'}`;
0164|     });
0165|     const report = await workerReport(prices, []);
0166|     const finding = report.findings.find((f) => f.category === 'SPLIT' && f.eventDate === EVENT_DATE)!;
0167|     expect(finding.status).toBe('INDETERMINATE');
0168|     expect(finding.missingEvidence.join(' ')).not.toContain('suspected split');
0169|   });
0170| });
0171| 
0172| describe('R9 coordinator controls (expected to pass)', () => {
0173|   it('C1 undeclared prices gate the comparison but keep the internal subtraction', () => {
0174|     const check = checkDistributionEvents(corePrices(null), [
0175|       action('cash_dividend', 2, 2), action('capital_gain_distribution', 1, 3),
0176|     ], CONFIG)[0]!;
0177|     expect(check.conclusion).toBe('INDETERMINATE');
0178|     expect(check.ordinaryComputable).toBe(true);
0179|     expect(check.ordinaryAmount.toString()).toBe('1');
0180|     expect(check.missingEvidence.join(' ')).toMatch(/price row\(s\) prices:prices\.csv:2/);
0181|   });
0182| 
0183|   it('C2 internally comparable EUR amounts vs USD prices prove the contradiction only', () => {
0184|     const check = checkDistributionEvents(corePrices('USD'), [
0185|       action('cash_dividend', 2, 2), action('capital_gain_distribution', 3, 3),
0186|     ], CONFIG)[0]!;
0187|     expect(check.conclusion).toBe('INDETERMINATE');
0188|     expect(check.counterEvidence.map((e) => e.formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
0189|     expect(check.interpretations.every((i) => i.theoreticalMultiplier === undefined)).toBe(true);
0190|   });
0191| 
0192|   it('C3 a symbol-unreliable row reliably dated in-interval retains this-date amounts', () => {
0193|     const split: CorporateAction = {
0194|       ...action('stock_split', undefined, 7), splitNum: 2n, splitDen: 1n,
0195|     };
0196|     const dropped = {
0197|       role: 'actions', file: 'actions:actions.csv', row: 8, code: 'UNKNOWN_ACTION_TYPE',
0198|       exDate: '2026-03-11', reliableSymbol: false, reliableDate: true, reliableActionType: false,
0199|     } as unknown as DroppedRow;
0200|     const check = checkDistributionEvents(corePrices(), [
0201|       action('cash_dividend', 2, 2), split,
0202|     ], CONFIG, [dropped])[0]!;
0203|     expect(check.interpretations.find((i) => i.kind === 'TOTAL')?.distributionAmount?.toString()).toBe('2');
0204|     expect(check.interpretations.every((i) => i.theoreticalMultiplier === undefined)).toBe(true);
0205|     const record = check.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0206|     expect(record.observed).not.toContain('usable records only');
0207|   });
0208| 
0209|   it('C4 serialization is byte-identical across runs with mixed-currency breakdowns', () => {
0210|     const input = {
0211|       prices: corePrices(),
0212|       actions: [
0213|         action('cash_dividend', 2, 2, 'USD'), action('cash_dividend', 3, 3, 'EUR'),
0214|         action('cash_dividend', 1, 4 , null), action('return_of_capital', 5, 5, 'USD'),
0215|       ],
0216|       intraday: [], manifest: [],
0217|     };
0218|     const a = serializeReport(runAudit(input, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' }));
0219|     const b = serializeReport(runAudit(input, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' }));
0220|     expect(a).toBe(b);
0221|     expect(a).toContain('EUR 3 + USD 2 + undeclared 1');
0222|   });
0223| 
0224|   it('C5 a reliable cash dropped row does not make the stripped factor unknown', () => {
0225|     const split: CorporateAction = {
0226|       ...action('stock_split', undefined, 7), splitNum: 2n, splitDen: 1n,
0227|     };
0228|     const dropped = {
0229|       role: 'actions', file: 'actions:actions.csv', row: 8, code: 'INVALID_NUMBER',
0230|       symbol: 'X', exDate: EVENT_DATE, actionType: 'cash_dividend',
0231|       reliableSymbol: true, reliableDate: true, reliableActionType: true,
0232|     } as unknown as DroppedRow;
0233|     const check = checkDistributionEvents(corePrices(), [
0234|       action('cash_dividend', 2, 2), split,
0235|     ], CONFIG, [dropped])[0]!;
0236|     expect(check.mDistribution?.toString()).toBe('1.96');
0237|     const stripped = check.supportingEvidence.find((e) => e.formulaId === 'DIST.SPLIT_FACTOR_STRIPPED')!;
0238|     expect(stripped.observed).toBe('1.96');
0239|   });
0240| 
0241|   it('C6 a missing ROC amount retains the TOTAL amount but withholds the multiplier', () => {
0242|     const check = checkDistributionEvents(corePrices(), [
0243|       action('cash_dividend', 2, 2), action('return_of_capital', undefined, 3),
0244|     ], CONFIG)[0]!;
0245|     const total = check.interpretations.find((i) => i.kind === 'TOTAL')!;
0246|     expect(total.distributionAmount?.toString()).toBe('2');
0247|     expect(total.theoreticalMultiplier).toBeUndefined();
0248|     expect(check.categoryPresentations.returnOfCapital).toBe('unknown');
0249|   });
0250| });
````

## tests/unit/repro-split-rally.test.ts
SHA-256: 89609bf1e2761b232be966d95e7a0535e745b5a362ed52d1279dee757044f100
Bytes: 2121
Lines: 48

````text
0001| // T013 regression set: migrated from evidence/review repro tests
0002| // (independent review findings; assertions unchanged unless noted).
0003| // support/non-support and market movement is not a mathematical identity;
0004| // §6.5: heuristic evidence must not be upgraded to CONFIRMED_INCONSISTENCY.
0005| import { describe, expect, it } from 'vitest';
0006| import { checkSplitEvents } from '../../src/core/split-audit';
0007| import { DEFAULT_AUDIT_CONFIG, type AuditConfig } from '../../src/core/types';
0008| import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
0009| 
0010| const CONFIG: AuditConfig = {
0011|   ...DEFAULT_AUDIT_CONFIG,
0012|   priceBasis: 'UNADJUSTED',
0013|   volumeBasis: 'UNADJUSTED',
0014| };
0015| 
0016| function pricesCsv(postCloses: number[]): string {
0017|   const pre = [2, 3, 4, 5, 6].map(
0018|     (d) => `SYN,2026-03-0${d},100,100,100,100,1000000`,
0019|   );
0020|   const post = postCloses.map(
0021|     (close, i) => `SYN,2026-03-${String(9 + i).padStart(2, '0')},${close},${close},${close},${close},2000000`,
0022|   );
0023|   return ['symbol,date,open,high,low,close,volume', ...pre, ...post].join('\n');
0024| }
0025| 
0026| const ACTIONS = [
0027|   'symbol,ex_date,action_type,split_num,split_den',
0028|   'SYN,2026-03-09,stock_split,2,1',
0029| ].join('\n');
0030| 
0031| describe('recorded split with post-window rally', () => {
0032|   it('control: flat post-split prices are CONSISTENT', () => {
0033|     const prices = parsePricesCsv(pricesCsv([50, 50, 50, 50, 50]), 'prices.csv');
0034|     const actions = parseActionsCsv(ACTIONS, 'actions.csv');
0035|     const [check] = checkSplitEvents(prices.rows, actions.rows, CONFIG);
0036|     expect(check?.conclusion).toBe('CONSISTENT');
0037|   });
0038| 
0039|   it('rally inside the post window is not a confirmed inconsistency', () => {
0040|     // Post closes 50,52,55,58,60 -> median 55; ratio 100/55 = 1.818,
0041|     // residual vs 2 is 9.09% > 8% tolerance, purely from market movement.
0042|     const prices = parsePricesCsv(pricesCsv([50, 52, 55, 58, 60]), 'prices.csv');
0043|     const actions = parseActionsCsv(ACTIONS, 'actions.csv');
0044|     const [check] = checkSplitEvents(prices.rows, actions.rows, CONFIG);
0045|     expect(check?.volume.supported).toBe(true);
0046|     expect(check?.conclusion).not.toBe('CONFIRMED_INCONSISTENCY');
0047|   });
0048| });
````

## tests/unit/session-audit.test.ts
SHA-256: 22f1d51be57d384b7a2d9bbfbe75ae2db9cb0f1faa4b7390b7c56c119621b93d
Bytes: 11526
Lines: 278

````text
0001| import Decimal from 'decimal.js';
0002| import { describe, expect, it } from 'vitest';
0003| import { decimalToString } from '../../src/core/decimal';
0004| import {
0005|   aggregateSessionBars,
0006|   checkSessions,
0007|   type SessionAggregate,
0008| } from '../../src/core/session-audit';
0009| import {
0010|   DEFAULT_AUDIT_CONFIG,
0011|   type IntradayBar,
0012|   type PriceRow,
0013|   type SessionLabel,
0014| } from '../../src/core/types';
0015| import { loadFixture } from './fixture-helpers';
0016| 
0017| const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));
0018| 
0019| // R-08: a verified session conclusion needs both bases declared; tests
0020| // asserting CONSISTENT/CONFIRMED use this declared config, while
0021| // DEFAULT_AUDIT_CONFIG (both UNKNOWN) exercises the downgrade.
0022| const DECLARED = {
0023|   ...DEFAULT_AUDIT_CONFIG,
0024|   priceBasis: 'UNADJUSTED' as const,
0025|   volumeBasis: 'UNADJUSTED' as const,
0026| };
0027| 
0028| function aggregateStrings(aggregate: SessionAggregate | undefined) {
0029|   if (aggregate === undefined) return undefined;
0030|   return {
0031|     open: str(aggregate.open),
0032|     high: str(aggregate.high),
0033|     low: str(aggregate.low),
0034|     close: str(aggregate.close),
0035|     volume: aggregate.volume.toString(),
0036|   };
0037| }
0038| 
0039| function bar(
0040|   timestamp: string,
0041|   session: SessionLabel,
0042|   open: string,
0043|   high: string,
0044|   low: string,
0045|   close: string,
0046|   volume: bigint,
0047|   sourceRow: number,
0048|   sessionDate = '2026-03-10',
0049| ): IntradayBar {
0050|   return {
0051|     symbol: 'SYNTH',
0052|     sessionDate,
0053|     timestamp,
0054|     session,
0055|     open: new Decimal(open),
0056|     high: new Decimal(high),
0057|     low: new Decimal(low),
0058|     close: new Decimal(close),
0059|     volume,
0060|     sourceFile: 'intraday.csv',
0061|     sourceRow,
0062|   };
0063| }
0064| 
0065| function dailyRow(
0066|   open: string, high: string, low: string, close: string, volume: bigint,
0067|   date = '2026-03-10', sourceRow = 2,
0068| ): PriceRow {
0069|   return {
0070|     symbol: 'SYNTH', date,
0071|     open: new Decimal(open), high: new Decimal(high), low: new Decimal(low),
0072|     close: new Decimal(close), adjClose: new Decimal(close), volume,
0073|     currency: 'USD', sourceFile: 'prices.csv', sourceRow,
0074|   };
0075| }
0076| 
0077| describe('session aggregation (T008)', () => {
0078|   it('aggregates first open, max high, min low, last close, summed volume in time order', () => {
0079|     const bars = [
0080|       bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
0081|       bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
0082|     ];
0083|     const aggregate = aggregateSessionBars(bars)!;
0084|     expect(aggregateStrings(aggregate)).toEqual({
0085|       open: '100', high: '103', low: '99', close: '102', volume: '150000',
0086|     });
0087|     expect(aggregate.rowRefs).toEqual([
0088|       { file: 'intraday.csv', row: 2 },
0089|       { file: 'intraday.csv', row: 3 },
0090|     ]);
0091|     expect(aggregateSessionBars([])).toBeUndefined();
0092|   });
0093| 
0094|   it('orders bars by actual instant when UTC offsets differ', () => {
0095|     // 10:00+01:00 is 09:00Z, which precedes 09:30-04:00 (13:30Z) in time
0096|     // even though its string form sorts later.
0097|     const bars = [
0098|       bar('2026-03-10T09:30:00-04:00', 'regular', '200', '201', '199', '200', 10n, 3),
0099|       bar('2026-03-10T10:00:00+01:00', 'regular', '100', '101', '99', '100', 10n, 2),
0100|     ];
0101|     const aggregate = aggregateSessionBars(bars)!;
0102|     expect(str(aggregate.open)).toBe('100');
0103|     expect(str(aggregate.close)).toBe('200');
0104|   });
0105| 
0106|   it('keeps file order for bars sharing an instant', () => {
0107|     const bars = [
0108|       bar('2026-03-10T09:30:00-04:00', 'regular', '100', '101', '99', '100', 10n, 2),
0109|       bar('2026-03-10T09:30:00-04:00', 'regular', '105', '106', '104', '105', 10n, 3),
0110|     ];
0111|     const aggregate = aggregateSessionBars(bars)!;
0112|     expect(str(aggregate.open)).toBe('100');
0113|     expect(str(aggregate.close)).toBe('105');
0114|   });
0115| });
0116| 
0117| describe('session checks against fixtures and oracle (T008)', () => {
0118|   it('AA-07: regular-only matches daily while all-session differs -> contamination suspected', () => {
0119|     const fixture = loadFixture('AA-07');
0120|     const checks = checkSessions(fixture.prices, fixture.intraday, fixture.config);
0121|     expect(checks).toHaveLength(1);
0122|     const check = checks[0]!;
0123|     const expected = (fixture.expected as { sessions: Record<string, unknown>[] }).sessions[0]!;
0124|     expect(aggregateStrings(check.regularOnly)).toEqual(expected.regularOnly);
0125|     expect(aggregateStrings(check.allSessions)).toEqual(expected.allSessions);
0126|     expect(check.unknownBarCount).toBe(expected.unknownBarCount);
0127|     expect(check.regularMatchesDaily).toBe(true);
0128|     expect(check.allMatchesDaily).toBe(false);
0129|     expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
0130|     expect(check.category).toBe('SESSION');
0131|     expect(check.code).toBe('SESSION_CONTAMINATION_SUSPECTED');
0132|     expect(check.regularOnly!.rowRefs.map((ref) => ref.row)).toEqual([3, 4]);
0133|     expect(check.allSessions!.rowRefs.map((ref) => ref.row)).toEqual([2, 3, 4, 5]);
0134|     expect(check.dailyRowRef).toEqual({ file: 'prices.csv', row: 3 });
0135|     expect(check.supportingEvidence.length).toBeGreaterThan(0);
0136|     expect(check.counterEvidence.length).toBeGreaterThan(0);
0137|     expect(check.alternatives.length).toBeGreaterThan(0);
0138|     expect(check.missingEvidence.length).toBeGreaterThan(0);
0139|   });
0140| 
0141|   it('AA-08: an unknown session label blocks any verified conclusion', () => {
0142|     const fixture = loadFixture('AA-08');
0143|     const check = checkSessions(fixture.prices, fixture.intraday, fixture.config)[0]!;
0144|     const expected = (fixture.expected as { sessions: Record<string, unknown>[] }).sessions[0]!;
0145|     expect(aggregateStrings(check.regularOnly)).toEqual(expected.regularOnly);
0146|     expect(check.unknownBarCount).toBe(1);
0147|     expect(check.unknownRowRefs).toEqual([{ file: 'intraday.csv', row: 3 }]);
0148|     expect(check.regularMatchesDaily).toBe(true);
0149|     expect(check.conclusion).toBe('INDETERMINATE');
0150|     expect(check.missingEvidence.join(' ')).toMatch(/unknown/i);
0151|   });
0152| 
0153|   it('is CONSISTENT when both tracks match the daily bar within tolerance', () => {
0154|     const bars = [
0155|       bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
0156|       bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
0157|     ];
0158|     const check = checkSessions(
0159|       [dailyRow('100', '103', '99', '102', 150000n)], bars, DECLARED,
0160|     )[0]!;
0161|     expect(check.regularMatchesDaily).toBe(true);
0162|     expect(check.allMatchesDaily).toBe(true);
0163|     expect(check.conclusion).toBe('CONSISTENT');
0164|     expect(check.code).toBeUndefined();
0165| 
0166|     // R-08: the same numeric match under UNKNOWN bases stays conditional.
0167|     const undeclared = checkSessions(
0168|       [dailyRow('100', '103', '99', '102', 150000n)], bars, DEFAULT_AUDIT_CONFIG,
0169|     )[0]!;
0170|     expect(undeclared.regularMatchesDaily).toBe(true);
0171|     expect(undeclared.conclusion).toBe('INDETERMINATE');
0172|     expect(undeclared.missingEvidence.join(' ')).toMatch(/basis is undeclared/i);
0173|   });
0174| 
0175|   it('suspects contamination when the daily bar matches all-session but not regular-only', () => {
0176|     const bars = [
0177|       bar('2026-03-10T08:00:00-04:00', 'pre', '98', '99', '97', '98.5', 10000n, 2),
0178|       bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 3),
0179|       bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 4),
0180|     ];
0181|     const check = checkSessions(
0182|       [dailyRow('98', '103', '97', '102', 160000n)], bars, DEFAULT_AUDIT_CONFIG,
0183|     )[0]!;
0184|     expect(check.regularMatchesDaily).toBe(false);
0185|     expect(check.allMatchesDaily).toBe(true);
0186|     expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
0187|     expect(check.code).toBe('SESSION_CONTAMINATION_SUSPECTED');
0188|   });
0189| 
0190|   it('confirms inconsistency when the daily bar matches neither track', () => {
0191|     const bars = [
0192|       bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
0193|       bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
0194|     ];
0195|     const check = checkSessions(
0196|       [dailyRow('100', '110', '99', '102', 150000n)], bars, DECLARED,
0197|     )[0]!;
0198|     expect(check.regularMatchesDaily).toBe(false);
0199|     expect(check.allMatchesDaily).toBe(false);
0200|     expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
0201|     const highField = check.fieldComparisons.find((field) => field.field === 'high')!;
0202|     expect(highField.regularWithinTolerance).toBe(false);
0203|     expect(str(highField.dailyValue)).toBe('110');
0204| 
0205|     // R-08: with an UNKNOWN basis the same mismatch cannot be confirmed.
0206|     const undeclared = checkSessions(
0207|       [dailyRow('100', '110', '99', '102', 150000n)], bars, DEFAULT_AUDIT_CONFIG,
0208|     )[0]!;
0209|     expect(undeclared.conclusion).toBe('SUSPECTED_ANOMALY');
0210|   });
0211| 
0212|   it('downgrades when the daily bar is missing', () => {
0213|     const bars = [
0214|       bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
0215|     ];
0216|     const check = checkSessions([], bars, DEFAULT_AUDIT_CONFIG)[0]!;
0217|     expect(check.conclusion).toBe('INDETERMINATE');
0218|     expect(check.regularMatchesDaily).toBeUndefined();
0219|     expect(check.missingEvidence.join(' ')).toMatch(/daily/i);
0220|   });
0221| 
0222|   it('downgrades when no regular-session bars exist', () => {
0223|     const bars = [
0224|       bar('2026-03-10T08:00:00-04:00', 'pre', '98', '99', '97', '98.5', 10000n, 2),
0225|       bar('2026-03-10T16:30:00-04:00', 'post', '102', '105', '101', '104', 20000n, 3),
0226|     ];
0227|     const check = checkSessions(
0228|       [dailyRow('100', '103', '99', '102', 150000n)], bars, DEFAULT_AUDIT_CONFIG,
0229|     )[0]!;
0230|     expect(check.regularOnly).toBeUndefined();
0231|     expect(check.conclusion).toBe('INDETERMINATE');
0232|     expect(check.missingEvidence.join(' ')).toMatch(/regular/i);
0233|   });
0234| 
0235|   it('applies session tolerances: tiny deviations match, larger ones do not', () => {
0236|     const bars = [
0237|       bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
0238|       bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
0239|     ];
0240|     const within = checkSessions(
0241|       [dailyRow('100', '103.05', '99', '102', 150500n)], bars, DECLARED,
0242|     )[0]!;
0243|     expect(within.conclusion).toBe('CONSISTENT');
0244|     const beyond = checkSessions(
0245|       [dailyRow('100', '103.05', '99', '102', 152000n)], bars, DECLARED,
0246|     )[0]!;
0247|     expect(beyond.conclusion).toBe('CONFIRMED_INCONSISTENCY');
0248|   });
0249| 
0250|   it('is invariant to intraday input order', () => {
0251|     const fixture = loadFixture('AA-07');
0252|     const shuffled = [...fixture.intraday].reverse();
0253|     const summarize = (bars: IntradayBar[]) =>
0254|       checkSessions(fixture.prices, bars, fixture.config).map((check) => ({
0255|         conclusion: check.conclusion,
0256|         code: check.code,
0257|         regularOnly: aggregateStrings(check.regularOnly),
0258|         allSessions: aggregateStrings(check.allSessions),
0259|         regularRefs: check.regularOnly!.rowRefs,
0260|         allRefs: check.allSessions!.rowRefs,
0261|       }));
0262|     expect(summarize(shuffled)).toEqual(summarize(fixture.intraday));
0263|   });
0264| 
0265|   it('groups by symbol and session date independently', () => {
0266|     const bars = [
0267|       bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
0268|       bar('2026-03-11T09:30:00-04:00', 'regular', '50', '52', '49', '51', 20000n, 3, '2026-03-11'),
0269|     ];
0270|     const prices = [
0271|       dailyRow('100', '102', '99', '101', 100000n, '2026-03-10', 2),
0272|       dailyRow('50', '52', '49', '51', 20000n, '2026-03-11', 3),
0273|     ];
0274|     const checks = checkSessions(prices, bars, DECLARED);
0275|     expect(checks.map((check) => check.sessionDate)).toEqual(['2026-03-10', '2026-03-11']);
0276|     expect(checks.map((check) => check.conclusion)).toEqual(['CONSISTENT', 'CONSISTENT']);
0277|   });
0278| });
````

## tests/unit/smoke.test.ts
SHA-256: b85a87ab3c54053d24b5b81023e311de703d4431ab7634d5fbc8556178a3a0ff
Bytes: 218
Lines: 10

````text
0001| import { expect, it } from 'vitest';
0002| import App from '../../src/ui/App';
0003| 
0004| it('exports App as a function', () => {
0005|   expect(typeof App).toBe('function');
0006| });
0007| 
0008| it('adds two numbers', () => {
0009|   expect(2 + 2).toBe(4);
0010| });
````

## tests/unit/split-audit.test.ts
SHA-256: d1b2b5dfc4407ab6667ac15fb290a9db2efd32727d282cc8e8d0fcefd1b4c63c
Bytes: 17785
Lines: 366

````text
0001| import Decimal from 'decimal.js';
0002| import { describe, expect, it } from 'vitest';
0003| import { decimalToString } from '../../src/core/decimal';
0004| import {
0005|   SPLIT_WINDOW_SIZE,
0006|   checkSplitEvent,
0007|   checkSplitEvents,
0008|   cumulativeSplitFactors,
0009|   priceWindows,
0010|   splitFactor,
0011| } from '../../src/core/split-audit';
0012| import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type PriceRow } from '../../src/core/types';
0013| import { loadFixture, runOracleOnCsvs } from './fixture-helpers';
0014| 
0015| const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));
0016| 
0017| function priceRow(date: string, close: string, volume: bigint, sourceRow: number): PriceRow {
0018|   const c = new Decimal(close);
0019|   return {
0020|     symbol: 'SYNTH', date, open: c, high: c, low: c, close: c,
0021|     adjClose: c, volume, currency: 'USD', sourceFile: 'prices.csv', sourceRow,
0022|   };
0023| }
0024| 
0025| const UNADJUSTED: AuditConfig = {
0026|   ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
0027| };
0028| 
0029| describe('split factor math (T005)', () => {
0030|   it('computes rational factors for 2:1, 3:2, and reverse splits', () => {
0031|     const two = splitFactor(2n, 1n);
0032|     expect(str(two.ratio)).toBe('2');
0033|     expect(str(two.priceFactor)).toBe('0.5');
0034|     expect(str(two.volumeFactor)).toBe('2');
0035| 
0036|     const threeTwo = splitFactor(3n, 2n);
0037|     expect(str(threeTwo.ratio)).toBe('1.5');
0038|     expect(str(threeTwo.priceFactor)).toBe('0.6666666666666666666666666667');
0039|     expect(str(threeTwo.volumeFactor)).toBe('1.5');
0040| 
0041|     const reverse = splitFactor(1n, 5n);
0042|     expect(str(reverse.ratio)).toBe('0.2');
0043|     expect(str(reverse.priceFactor)).toBe('5');
0044|     expect(str(reverse.volumeFactor)).toBe('0.2');
0045|   });
0046| 
0047|   it('keeps price and volume factors reciprocal within decimal precision', () => {
0048|     const pairs: [bigint, bigint][] = [
0049|       [2n, 1n], [3n, 1n], [3n, 2n], [4n, 3n], [1n, 5n], [7n, 3n], [20n, 1n], [1n, 20n],
0050|     ];
0051|     for (const [num, den] of pairs) {
0052|       const factor = splitFactor(num, den);
0053|       const product = factor.priceFactor.mul(factor.volumeFactor);
0054|       expect(product.minus(1).abs().lte(new Decimal('1e-27')), `${num}/${den}`).toBe(true);
0055|     }
0056|     const cumulative = cumulativeSplitFactors([splitFactor(2n, 1n), splitFactor(3n, 2n)]);
0057|     // Sequential 28-digit multiplication, matching the Python oracle exactly:
0058|     // 0.5 * 0.6666666666666666666666666667 rounds to ...334, not 1/3's ...333.
0059|     expect(str(cumulative.priceFactor)).toBe('0.3333333333333333333333333334');
0060|     expect(str(cumulative.volumeFactor)).toBe('3');
0061|     expect(cumulative.priceFactor.mul(cumulative.volumeFactor).minus(1).abs().lte(new Decimal('1e-27'))).toBe(true);
0062|   });
0063| 
0064|   it('uses at most five trading days on each side of the window', () => {
0065|     expect(SPLIT_WINDOW_SIZE).toBe(5);
0066|     const rows = [
0067|       priceRow('2026-03-02', '999', 1n, 2),
0068|       priceRow('2026-03-03', '999', 1n, 3),
0069|       priceRow('2026-03-04', '100', 1000000n, 4),
0070|       priceRow('2026-03-05', '100', 1000000n, 5),
0071|       priceRow('2026-03-06', '100', 1000000n, 6),
0072|       priceRow('2026-03-07', '100', 1000000n, 7),
0073|       priceRow('2026-03-08', '100', 1000000n, 8),
0074|       priceRow('2026-03-09', '50', 2000000n, 9),
0075|     ];
0076|     const { pre, post } = priceWindows(rows, '2026-03-09');
0077|     expect(pre.map((row) => row.date)).toEqual([
0078|       '2026-03-04', '2026-03-05', '2026-03-06', '2026-03-07', '2026-03-08',
0079|     ]);
0080|     expect(post.map((row) => row.date)).toEqual(['2026-03-09']);
0081|   });
0082| });
0083| 
0084| describe('split event checks against fixtures and oracle (T005)', () => {
0085|   it('AA-01: clean 2:1 split is CONSISTENT and matches the oracle', () => {
0086|     const fixture = loadFixture('AA-01');
0087|     const checks = checkSplitEvents(fixture.prices, fixture.actions, fixture.config);
0088|     expect(checks).toHaveLength(1);
0089|     const check = checks[0]!;
0090|     const expected = fixture.expected as {
0091|       splits: { ratio: string; priceFactor: string; volumeFactor: string }[];
0092|       splitWindow: Record<string, string>;
0093|     };
0094|     expect(str(check.factor.ratio)).toBe(expected.splits[0]!.ratio);
0095|     expect(str(check.factor.priceFactor)).toBe(expected.splits[0]!.priceFactor);
0096|     expect(str(check.factor.volumeFactor)).toBe(expected.splits[0]!.volumeFactor);
0097|     expect(str(check.preMedianClose)).toBe(expected.splitWindow.preMedianClose);
0098|     expect(str(check.postMedianClose)).toBe(expected.splitWindow.postMedianClose);
0099|     expect(str(check.price.observedRatio)).toBe(expected.splitWindow.priceRatio);
0100|     expect(str(check.volume.observedRatio)).toBe(expected.splitWindow.volumeRatio);
0101|     expect(str(check.expectedPostClose)).toBe(expected.splitWindow.expectedPostCloseUnadjusted);
0102|     expect(check.price.supported).toBe(true);
0103|     expect(check.volume.supported).toBe(true);
0104|     expect(check.conclusion).toBe('CONSISTENT');
0105|     expect(check.actionRef).toEqual({ file: 'actions.csv', row: 2 });
0106|     expect(check.preRowRefs.map((ref) => ref.row)).toEqual([2, 3, 4]);
0107|     expect(check.postRowRefs.map((ref) => ref.row)).toEqual([5, 6, 7]);
0108|     expect(check.supportingEvidence.length).toBeGreaterThan(0);
0109|     expect(check.alternatives.length).toBeGreaterThan(0);
0110|     expect(check.missingEvidence.length).toBeGreaterThan(0);
0111|   });
0112| 
0113|   it('AA-02: split-adjusted history is CONSISTENT under the declared basis', () => {
0114|     const fixture = loadFixture('AA-02');
0115|     const check = checkSplitEvents(fixture.prices, fixture.actions, fixture.config)[0]!;
0116|     expect(str(check.price.expectedRatio)).toBe('1');
0117|     expect(str(check.price.observedRatio)).toBe('1');
0118|     expect(check.price.supported).toBe(true);
0119|     expect(check.volume.supported).toBe(true);
0120|     expect(check.conclusion).toBe('CONSISTENT');
0121| 
0122|     // The same adjusted history contradicts an UNADJUSTED declaration.
0123|     const contradicted = checkSplitEvent(fixture.prices, fixture.actions[0]!, UNADJUSTED);
0124|     expect(contradicted.price.supported).toBe(false);
0125|     expect(contradicted.conclusion).toBe('CONFIRMED_INCONSISTENCY');
0126|   });
0127| 
0128|   it('UNKNOWN price basis reports observed ratios but never CONSISTENT', () => {
0129|     const fixture = loadFixture('AA-01');
0130|     const check = checkSplitEvent(fixture.prices, fixture.actions[0]!, {
0131|       ...fixture.config, priceBasis: 'UNKNOWN',
0132|     });
0133|     expect(str(check.price.observedRatio)).toBe('2');
0134|     expect(check.price.expectedRatio).toBeUndefined();
0135|     expect(check.price.supported).toBeUndefined();
0136|     expect(check.conclusion).toBe('INDETERMINATE');
0137|   });
0138| 
0139|   it('UNKNOWN volume basis never yields CONSISTENT even when price checks out', () => {
0140|     const fixture = loadFixture('AA-01');
0141|     const check = checkSplitEvent(fixture.prices, fixture.actions[0]!, {
0142|       ...fixture.config, volumeBasis: 'UNKNOWN',
0143|     });
0144|     expect(check.price.supported).toBe(true);
0145|     expect(check.volume.supported).toBeUndefined();
0146|     expect(check.conclusion).toBe('INDETERMINATE');
0147|     expect(check.missingEvidence.join(' ')).toMatch(/volume basis/i);
0148|   });
0149| 
0150|   it('zero pre-split median volume downgrades to INDETERMINATE', () => {
0151|     const fixture = loadFixture('AA-01');
0152|     const zeroVolume = fixture.prices.map((row) =>
0153|       row.date < '2026-03-09' ? { ...row, volume: 0n } : row,
0154|     );
0155|     const check = checkSplitEvent(zeroVolume, fixture.actions[0]!, fixture.config);
0156|     expect(check.price.supported).toBe(true);
0157|     expect(check.volume.observedRatio).toBeUndefined();
0158|     expect(check.conclusion).toBe('INDETERMINATE');
0159|   });
0160| 
0161|   it('confirms an inconsistency when the observed ratio matches a different concrete factor (R-07)', () => {
0162|     const fixture = loadFixture('AA-01');
0163|     // Post-split closes stay at 100: the observed ratio 1.0 matches the
0164|     // no-split-effect candidate while refuting the recorded 2:1 factor, so
0165|     // the data deterministically follow a different concrete factor.
0166|     const unadjusted = fixture.prices.map((row) =>
0167|       row.date >= '2026-03-09' ? { ...row, close: new Decimal('100') } : row,
0168|     );
0169|     const check = checkSplitEvent(unadjusted, fixture.actions[0]!, fixture.config);
0170|     expect(check.price.supported).toBe(false);
0171|     expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
0172|     expect(check.counterEvidence.some(
0173|       (item) => item.formulaId === 'SPLIT.ALTERNATIVE_FACTOR_MATCH',
0174|     )).toBe(true);
0175|   });
0176| 
0177|   it('only suspects an anomaly when the deviation matches no concrete factor (R-07)', () => {
0178|     const fixture = loadFixture('AA-01');
0179|     // Post-split closes at 60 (split plus a market rally): ratio 1.667
0180|     // deviates from 2 beyond tolerance but matches no candidate factor, so
0181|     // market movement remains a reasonable explanation.
0182|     const rallied = fixture.prices.map((row) =>
0183|       row.date >= '2026-03-09' ? { ...row, close: new Decimal('60') } : row,
0184|     );
0185|     const check = checkSplitEvent(rallied, fixture.actions[0]!, fixture.config);
0186|     expect(check.price.supported).toBe(false);
0187|     expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
0188|     expect(check.counterEvidence.some(
0189|       (item) => item.formulaId === 'SPLIT.PRICE_DEVIATION_UNCONFIRMED',
0190|     )).toBe(true);
0191|   });
0192| 
0193|   it('downgrades to SUSPECTED when only the weak volume evidence contradicts', () => {
0194|     const fixture = loadFixture('AA-01');
0195|     const flatVolume = fixture.prices.map((row) =>
0196|       row.date >= '2026-03-09' ? { ...row, volume: 1000000n } : row,
0197|     );
0198|     const check = checkSplitEvent(flatVolume, fixture.actions[0]!, fixture.config);
0199|     expect(check.price.supported).toBe(true);
0200|     expect(check.volume.supported).toBe(false);
0201|     expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
0202|   });
0203| 
0204|   it('is INDETERMINATE when the event has no post window', () => {
0205|     const fixture = loadFixture('AA-01');
0206|     const lateAction = { ...fixture.actions[0]!, exDate: '2026-04-01' };
0207|     const check = checkSplitEvent(fixture.prices, lateAction, fixture.config);
0208|     expect(check.conclusion).toBe('INDETERMINATE');
0209|     expect(check.missingEvidence.join(' ')).toMatch(/window|窗口/i);
0210|   });
0211| 
0212|   it('matches oracle cumulative factors across multiple events', () => {
0213|     // Five rows per segment keep each event's 5-day window inside its own segment.
0214|     const segment = (dates: string[], close: string, volume: string) =>
0215|       dates.map((date) => `SYNTH,${date},${close},${close},${close},${close},${close},${volume},USD`);
0216|     const pricesCsv = [
0217|       'symbol,date,open,high,low,close,adj_close,volume,currency',
0218|       ...segment(['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06'], '120', '1000'),
0219|       ...segment(['2026-03-09', '2026-03-10', '2026-03-11', '2026-03-12', '2026-03-13'], '60', '2000'),
0220|       ...segment(['2026-03-16', '2026-03-17', '2026-03-18', '2026-03-19', '2026-03-20'], '40', '3000'),
0221|       '',
0222|     ].join('\n');
0223|     const actionsCsv = [
0224|       'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
0225|       'SYNTH,2026-03-09,stock_split,,,2,1,multi',
0226|       'SYNTH,2026-03-16,stock_split,,,3,2,multi',
0227|       '',
0228|     ].join('\n');
0229|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv }) as {
0230|       cumulativePriceFactor: string;
0231|       cumulativeVolumeFactor: string;
0232|       cumulativeBySymbol: Record<string, { cumulativePriceFactor: string; cumulativeVolumeFactor: string }>;
0233|       splits: { priceFactor: string; volumeFactor: string }[];
0234|       splitWindows: { exDate: string; priceRatio: string; volumeRatio: string }[];
0235|     };
0236|     const cumulative = cumulativeSplitFactors([splitFactor(2n, 1n), splitFactor(3n, 2n)]);
0237|     expect(str(cumulative.priceFactor)).toBe(oracle.cumulativePriceFactor);
0238|     expect(str(cumulative.volumeFactor)).toBe(oracle.cumulativeVolumeFactor);
0239|     expect(str(splitFactor(3n, 2n).priceFactor)).toBe(oracle.splits[1]!.priceFactor);
0240|     // R-18: per-symbol cumulative factors and per-split windows.
0241|     expect(oracle.cumulativeBySymbol.SYNTH).toEqual({
0242|       cumulativePriceFactor: oracle.cumulativePriceFactor,
0243|       cumulativeVolumeFactor: oracle.cumulativeVolumeFactor,
0244|     });
0245|     expect(oracle.splitWindows.map((window) => window.exDate)).toEqual(['2026-03-09', '2026-03-16']);
0246|     expect(oracle.splitWindows.map((window) => window.priceRatio)).toEqual(['2', '1.5']);
0247| 
0248|     const segmentRows = (dates: string[], close: string, volume: bigint, firstRow: number) =>
0249|       dates.map((date, index) => priceRow(date, close, volume, firstRow + index));
0250|     const rows = [
0251|       ...segmentRows(['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06'], '120', 1000n, 2),
0252|       ...segmentRows(['2026-03-09', '2026-03-10', '2026-03-11', '2026-03-12', '2026-03-13'], '60', 2000n, 7),
0253|       ...segmentRows(['2026-03-16', '2026-03-17', '2026-03-18', '2026-03-19', '2026-03-20'], '40', 3000n, 12),
0254|     ];
0255|     const actions = [
0256|       {
0257|         symbol: 'SYNTH', exDate: '2026-03-09', actionType: 'stock_split' as const,
0258|         splitNum: 2n, splitDen: 1n, sourceFile: 'actions.csv', sourceRow: 2,
0259|       },
0260|       {
0261|         symbol: 'SYNTH', exDate: '2026-03-16', actionType: 'stock_split' as const,
0262|         splitNum: 3n, splitDen: 2n, sourceFile: 'actions.csv', sourceRow: 3,
0263|       },
0264|     ];
0265|     const checks = checkSplitEvents(rows, actions, UNADJUSTED);
0266|     expect(checks.map((check) => check.conclusion)).toEqual(['CONSISTENT', 'CONSISTENT']);
0267|     // TS window ratios equal the oracle's isolated per-split windows.
0268|     expect(checks.map((check) => str(check.price.observedRatio))).toEqual(
0269|       oracle.splitWindows.map((window) => window.priceRatio),
0270|     );
0271|     expect(checks.map((check) => str(check.volume.observedRatio))).toEqual(
0272|       oracle.splitWindows.map((window) => window.volumeRatio),
0273|     );
0274|   });
0275| 
0276|   it('accumulates split factors per symbol in line with the oracle (R-18)', () => {
0277|     const pricesCsv = [
0278|       'symbol,date,open,high,low,close,adj_close,volume,currency',
0279|       'AAA,2026-03-02,100,100,100,100,100,1000,USD',
0280|       'AAA,2026-03-03,100,100,100,100,100,1000,USD',
0281|       'AAA,2026-03-04,50,50,50,50,50,2000,USD',
0282|       'AAA,2026-03-05,50,50,50,50,50,2000,USD',
0283|       'BBB,2026-03-02,90,90,90,90,90,900,USD',
0284|       'BBB,2026-03-03,90,90,90,90,90,900,USD',
0285|       'BBB,2026-03-04,30,30,30,30,30,2700,USD',
0286|       'BBB,2026-03-05,30,30,30,30,30,2700,USD',
0287|       'BBB,2026-03-06,15,15,15,15,15,5400,USD',
0288|       'BBB,2026-03-09,15,15,15,15,15,5400,USD',
0289|       '',
0290|     ].join('\n');
0291|     const actionsCsv = [
0292|       'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
0293|       'AAA,2026-03-04,stock_split,,,2,1,multi',
0294|       'BBB,2026-03-04,stock_split,,,3,1,multi',
0295|       'BBB,2026-03-06,stock_split,,,2,1,multi',
0296|       '',
0297|     ].join('\n');
0298|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv }) as {
0299|       cumulativeBySymbol: Record<string, { cumulativePriceFactor: string; cumulativeVolumeFactor: string }>;
0300|     };
0301|     // AAA: one 2:1 split. BBB: 3:1 then 2:1. A single global product
0302|     // (the pre-R-18 oracle) would report 1/12 for both symbols.
0303|     expect(oracle.cumulativeBySymbol.AAA).toEqual({
0304|       cumulativePriceFactor: '0.5', cumulativeVolumeFactor: '2',
0305|     });
0306|     expect(oracle.cumulativeBySymbol.BBB).toEqual({
0307|       cumulativePriceFactor: '0.1666666666666666666666666666', cumulativeVolumeFactor: '6',
0308|     });
0309|     const aaa = cumulativeSplitFactors([splitFactor(2n, 1n)]);
0310|     const bbb = cumulativeSplitFactors([splitFactor(3n, 1n), splitFactor(2n, 1n)]);
0311|     expect(str(aaa.priceFactor)).toBe(oracle.cumulativeBySymbol.AAA!.cumulativePriceFactor);
0312|     expect(str(bbb.priceFactor)).toBe(oracle.cumulativeBySymbol.BBB!.cumulativePriceFactor);
0313|     expect(str(bbb.volumeFactor)).toBe(oracle.cumulativeBySymbol.BBB!.cumulativeVolumeFactor);
0314|   });
0315| 
0316|   it('matches the oracle on a reverse split', () => {
0317|     const pricesCsv = [
0318|       'symbol,date,open,high,low,close,adj_close,volume,currency',
0319|       'SYNTH,2026-03-02,10,10,10,10,10,5000,USD',
0320|       'SYNTH,2026-03-03,10,10,10,10,10,5000,USD',
0321|       'SYNTH,2026-03-04,50,50,50,50,50,1000,USD',
0322|       'SYNTH,2026-03-05,50,50,50,50,50,1000,USD',
0323|       '',
0324|     ].join('\n');
0325|     const actionsCsv = [
0326|       'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
0327|       'SYNTH,2026-03-04,reverse_split,,,1,5,reverse',
0328|       '',
0329|     ].join('\n');
0330|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv }) as {
0331|       splits: { ratio: string; priceFactor: string; volumeFactor: string }[];
0332|       splitWindow: { priceRatio: string; volumeRatio: string };
0333|     };
0334|     const factor = splitFactor(1n, 5n);
0335|     expect(str(factor.ratio)).toBe(oracle.splits[0]!.ratio);
0336|     expect(str(factor.priceFactor)).toBe(oracle.splits[0]!.priceFactor);
0337|     expect(str(factor.volumeFactor)).toBe(oracle.splits[0]!.volumeFactor);
0338| 
0339|     const rows = [
0340|       priceRow('2026-03-02', '10', 5000n, 2),
0341|       priceRow('2026-03-03', '10', 5000n, 3),
0342|       priceRow('2026-03-04', '50', 1000n, 4),
0343|       priceRow('2026-03-05', '50', 1000n, 5),
0344|     ];
0345|     const check = checkSplitEvent(rows, {
0346|       symbol: 'SYNTH', exDate: '2026-03-04', actionType: 'reverse_split',
0347|       splitNum: 1n, splitDen: 5n, sourceFile: 'actions.csv', sourceRow: 2,
0348|     }, UNADJUSTED);
0349|     expect(str(check.price.observedRatio)).toBe(oracle.splitWindow.priceRatio);
0350|     expect(str(check.volume.observedRatio)).toBe(oracle.splitWindow.volumeRatio);
0351|     expect(check.conclusion).toBe('CONSISTENT');
0352|   });
0353| 
0354|   it('is deterministic across repeated runs', () => {
0355|     const fixture = loadFixture('AA-01');
0356|     const summarize = () =>
0357|       checkSplitEvents(fixture.prices, fixture.actions, fixture.config).map((check) => ({
0358|         conclusion: check.conclusion,
0359|         priceRatio: str(check.price.observedRatio),
0360|         volumeRatio: str(check.volume.observedRatio),
0361|         preMedianClose: str(check.preMedianClose),
0362|         postMedianClose: str(check.postMedianClose),
0363|       }));
0364|     expect(summarize()).toEqual(summarize());
0365|   });
0366| });
````

## tests/unit/split-hypothesis.test.ts
SHA-256: 5bfb4b149bd2f76f7e729564194cae846e357491324b63e96b4a5d5a92d44a4c
Bytes: 12443
Lines: 261

````text
0001| import Decimal from 'decimal.js';
0002| import { describe, expect, it } from 'vitest';
0003| import { decimalToString } from '../../src/core/decimal';
0004| import {
0005|   detectSplitHypotheses,
0006|   selectSplitCandidate,
0007|   type SplitHypothesis,
0008| } from '../../src/core/split-audit';
0009| import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type PriceRow } from '../../src/core/types';
0010| import {
0011|   loadFixture,
0012|   mulberry32,
0013|   perturbationPriceRows,
0014|   PERTURBATION_SEED,
0015|   runOracleOnCsvs,
0016| } from './fixture-helpers';
0017| 
0018| const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));
0019| 
0020| const UNADJUSTED: AuditConfig = {
0021|   ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
0022| };
0023| 
0024| function priceRow(date: string, close: string, volume: bigint, sourceRow: number): PriceRow {
0025|   const c = new Decimal(close);
0026|   return {
0027|     symbol: 'SYNTH', date, open: c, high: c, low: c, close: c,
0028|     adjClose: c, volume, currency: 'USD', sourceFile: 'prices.csv', sourceRow,
0029|   };
0030| }
0031| 
0032| function jumpRows(postClose: string, postVolume: bigint, preVolume = 1000000n): PriceRow[] {
0033|   return [
0034|     priceRow('2026-03-04', '100', preVolume, 2),
0035|     priceRow('2026-03-05', '100', preVolume, 3),
0036|     priceRow('2026-03-06', '100', preVolume, 4),
0037|     priceRow('2026-03-09', postClose, postVolume, 5),
0038|     priceRow('2026-03-10', postClose, postVolume, 6),
0039|     priceRow('2026-03-11', postClose, postVolume, 7),
0040|   ];
0041| }
0042| 
0043| describe('split candidate selection (T006)', () => {
0044|   it('selects the frozen candidate with the smallest log residual', () => {
0045|     expect(str(selectSplitCandidate(new Decimal('2')).factor.ratio)).toBe('2');
0046|     expect(str(selectSplitCandidate(new Decimal('2.1')).factor.ratio)).toBe('2');
0047|     expect(str(selectSplitCandidate(new Decimal('3.9')).factor.ratio)).toBe('4');
0048|     expect(str(selectSplitCandidate(new Decimal('0.48')).factor.ratio)).toBe('0.5');
0049|     expect(str(selectSplitCandidate(new Decimal('0.21')).factor.ratio)).toBe('0.2');
0050|     expect(str(selectSplitCandidate(new Decimal('1.45')).factor.ratio)).toBe('2');
0051|   });
0052| 
0053|   it('breaks exact log-residual ties by frozen candidate order', () => {
0054|     // Ratio 1 is equidistant in log space from 2 and 1/2; 2 comes first in the frozen set.
0055|     const selection = selectSplitCandidate(new Decimal('1'));
0056|     expect(str(selection.factor.ratio)).toBe('2');
0057|     expect(selection.factor.num).toBe(2n);
0058|     expect(selection.factor.den).toBe(1n);
0059|   });
0060| 
0061|   it('is deterministic across repeated selections', () => {
0062|     const first = selectSplitCandidate(new Decimal('2.449489742783178'));
0063|     const second = selectSplitCandidate(new Decimal('2.449489742783178'));
0064|     expect(str(first.factor.ratio)).toBe(str(second.factor.ratio));
0065|     expect(str(first.logResidual)).toBe(str(second.logResidual));
0066|   });
0067| });
0068| 
0069| describe('split-like hypotheses (T006)', () => {
0070|   it('chooses the jump candidate from the window median, in line with the oracle (R-18)', () => {
0071|     // First post close 50 makes the single-day ratio exactly 2, but the
0072|     // post window median is 33, so the window ratio 100/33 selects 3.
0073|     const rows = [
0074|       priceRow('2026-03-02', '100', 1000000n, 2),
0075|       priceRow('2026-03-03', '100', 1000000n, 3),
0076|       priceRow('2026-03-04', '100', 1000000n, 4),
0077|       priceRow('2026-03-05', '100', 1000000n, 5),
0078|       priceRow('2026-03-06', '100', 1000000n, 6),
0079|       priceRow('2026-03-09', '50', 1000000n, 7),
0080|       priceRow('2026-03-10', '33', 1000000n, 8),
0081|       priceRow('2026-03-11', '33', 1000000n, 9),
0082|       priceRow('2026-03-12', '33', 1000000n, 10),
0083|       priceRow('2026-03-13', '33', 1000000n, 11),
0084|     ];
0085|     const pricesCsv = [
0086|       'symbol,date,open,high,low,close,adj_close,volume,currency',
0087|       ...rows.map((row) => `SYNTH,${row.date},${str(row.close)},${str(row.close)},${str(row.close)},${str(row.close)},${str(row.close)},1000000,USD`),
0088|       '',
0089|     ].join('\n');
0090|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv }) as {
0091|       jump: { priceRatio: string; windowPriceRatio: string; candidateRatio: string };
0092|     };
0093|     expect(oracle.jump.priceRatio).toBe('2');
0094|     expect(oracle.jump.candidateRatio).toBe('3');
0095| 
0096|     const hypotheses = detectSplitHypotheses(rows, [], UNADJUSTED);
0097|     expect(hypotheses).toHaveLength(1);
0098|     expect(str(hypotheses[0]!.candidate.ratio)).toBe(oracle.jump.candidateRatio);
0099|     expect(str(hypotheses[0]!.priceRatio)).toBe(oracle.jump.windowPriceRatio);
0100|   });
0101| 
0102|   it('AA-03: price shock without a record caps at SUSPECTED_ANOMALY with full counter-evidence', () => {
0103|     const fixture = loadFixture('AA-03');
0104|     const hypotheses = detectSplitHypotheses(fixture.prices, fixture.actions, fixture.config);
0105|     expect(hypotheses).toHaveLength(1);
0106|     const hypothesis = hypotheses[0]!;
0107|     const jump = (fixture.expected as { jump: Record<string, string> }).jump;
0108|     expect(hypothesis.eventDate).toBe(jump.toDate);
0109|     expect(hypothesis.fromDate).toBe(jump.fromDate);
0110|     expect(str(hypothesis.priceRatio)).toBe(jump.priceRatio);
0111|     expect(str(hypothesis.candidate.ratio)).toBe(jump.candidateRatio);
0112|     expect(str(hypothesis.volumeRatio)).toBe(jump.volumeRatio);
0113|     expect(hypothesis.hasActionRecord).toBe(false);
0114|     expect(hypothesis.conclusion).toBe('SUSPECTED_ANOMALY');
0115|     expect(hypothesis.volumeSupport).toBe('CONTRADICTS');
0116| 
0117|     const counterText = hypothesis.counterEvidence.map((item) => item.explanation).join(' ');
0118|     expect(counterText).toMatch(/no (split )?action record|no corporate action record/i);
0119|     expect(counterText).toMatch(/volume/i);
0120|     const alternativesText = hypothesis.alternatives.join(' ');
0121|     expect(alternativesText).toMatch(/price shock/i);
0122|     expect(alternativesText).toMatch(/currency|unit/i);
0123|     expect(alternativesText).toMatch(/basis/i);
0124|     expect(hypothesis.supportingEvidence.length).toBeGreaterThan(0);
0125|     expect(hypothesis.missingEvidence.length).toBeGreaterThan(0);
0126|     for (const item of [...hypothesis.supportingEvidence, ...hypothesis.counterEvidence]) {
0127|       expect(item.rowRefs.length).toBeGreaterThan(0);
0128|     }
0129|   });
0130| 
0131|   it('AA-01: a jump with a matching action record assembles recorded evidence', () => {
0132|     const fixture = loadFixture('AA-01');
0133|     const hypotheses = detectSplitHypotheses(fixture.prices, fixture.actions, fixture.config);
0134|     expect(hypotheses).toHaveLength(1);
0135|     const hypothesis = hypotheses[0]!;
0136|     expect(hypothesis.hasActionRecord).toBe(true);
0137|     expect(hypothesis.actionRef).toEqual({ file: 'actions.csv', row: 2 });
0138|     expect(hypothesis.conclusion).toBe('CONSISTENT');
0139|     expect(
0140|       hypothesis.supportingEvidence.some((item) => item.formulaId === 'SPLIT.ACTION_RECORD'),
0141|     ).toBe(true);
0142|   });
0143| 
0144|   it('caps a volume-supported 4:1 shape at SUSPECTED without a record', () => {
0145|     const hypotheses = detectSplitHypotheses(jumpRows('25', 4000000n), [], UNADJUSTED);
0146|     expect(hypotheses).toHaveLength(1);
0147|     expect(str(hypotheses[0]!.candidate.ratio)).toBe('4');
0148|     expect(hypotheses[0]!.volumeSupport).toBe('SUPPORTS');
0149|     expect(hypotheses[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
0150|   });
0151| 
0152|   it('detects a reverse-split shape without a record', () => {
0153|     const rows = jumpRows('500', 200000n);
0154|     const hypotheses = detectSplitHypotheses(rows, [], UNADJUSTED);
0155|     expect(hypotheses).toHaveLength(1);
0156|     expect(str(hypotheses[0]!.candidate.ratio)).toBe('0.2');
0157|     expect(hypotheses[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
0158|   });
0159| 
0160|   it('downgrades to INDETERMINATE when volume data is zero', () => {
0161|     const hypotheses = detectSplitHypotheses(jumpRows('50', 2000000n, 0n), [], UNADJUSTED);
0162|     expect(hypotheses).toHaveLength(1);
0163|     expect(hypotheses[0]!.volumeSupport).toBe('MISSING');
0164|     expect(hypotheses[0]!.conclusion).toBe('INDETERMINATE');
0165|     expect(hypotheses[0]!.missingEvidence.join(' ')).toMatch(/volume/i);
0166|   });
0167| 
0168|   it('notes an undeclared volume basis without confirming anything', () => {
0169|     const hypotheses = detectSplitHypotheses(jumpRows('50', 2000000n), [], {
0170|       ...UNADJUSTED, volumeBasis: 'UNKNOWN',
0171|     });
0172|     expect(hypotheses).toHaveLength(1);
0173|     expect(hypotheses[0]!.volumeSupport).toBe('UNDECLARED_BASIS');
0174|     expect(hypotheses[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
0175|     expect(hypotheses[0]!.missingEvidence.join(' ')).toMatch(/volume basis/i);
0176|   });
0177| 
0178|   it('confirms inconsistency only when a record exists and price matches a different factor (R-07)', () => {
0179|     const fixture = loadFixture('AA-01');
0180|     // Post-split closes at 33: ratio ~3.03 matches the 3:1 candidate while
0181|     // refuting the recorded 2:1 factor.
0182|     const wrongFactor = fixture.prices.map((row) =>
0183|       row.date >= '2026-03-09' ? { ...row, close: new Decimal('33') } : row,
0184|     );
0185|     const hypotheses = detectSplitHypotheses(wrongFactor, fixture.actions, fixture.config);
0186|     expect(hypotheses).toHaveLength(1);
0187|     expect(hypotheses[0]!.hasActionRecord).toBe(true);
0188|     expect(hypotheses[0]!.conclusion).toBe('CONFIRMED_INCONSISTENCY');
0189| 
0190|     // A deviation matching no concrete factor (60 -> ratio 1.667) can be
0191|     // market movement, so it stays suspected even with a record.
0192|     const rallied = fixture.prices.map((row) =>
0193|       row.date >= '2026-03-09' ? { ...row, close: new Decimal('60') } : row,
0194|     );
0195|     const suspected = detectSplitHypotheses(rallied, fixture.actions, fixture.config);
0196|     expect(suspected).toHaveLength(1);
0197|     expect(suspected[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
0198|   });
0199| 
0200|   it('emits no hypothesis for flat prices or sub-tolerance moves', () => {
0201|     expect(detectSplitHypotheses(jumpRows('100', 1000000n), [], UNADJUSTED)).toHaveLength(0);
0202|     expect(detectSplitHypotheses(jumpRows('95', 1000000n), [], UNADJUSTED)).toHaveLength(0);
0203|     expect(detectSplitHypotheses(jumpRows('70', 1000000n), [], UNADJUSTED)).toHaveLength(0);
0204|   });
0205| 
0206|   it('status matrix: no-record hypotheses never reach CONFIRMED or CONSISTENT', () => {
0207|     const cases: { rows: PriceRow[]; config: AuditConfig; expected: string }[] = [
0208|       { rows: jumpRows('50', 2000000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
0209|       { rows: jumpRows('50', 1050000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
0210|       { rows: jumpRows('50', 2000000n, 0n), config: UNADJUSTED, expected: 'INDETERMINATE' },
0211|       { rows: jumpRows('25', 4000000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
0212|       { rows: jumpRows('500', 200000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
0213|       {
0214|         rows: jumpRows('50', 2000000n),
0215|         config: { ...UNADJUSTED, priceBasis: 'UNKNOWN' },
0216|         expected: 'SUSPECTED_ANOMALY',
0217|       },
0218|       {
0219|         rows: jumpRows('50', 2000000n),
0220|         config: { ...UNADJUSTED, priceBasis: 'SPLIT_ADJUSTED', volumeBasis: 'SPLIT_ADJUSTED' },
0221|         expected: 'SUSPECTED_ANOMALY',
0222|       },
0223|     ];
0224|     for (const { rows, config, expected } of cases) {
0225|       const hypotheses = detectSplitHypotheses(rows, [], config);
0226|       expect(hypotheses).toHaveLength(1);
0227|       expect(hypotheses[0]!.conclusion).toBe(expected);
0228|       expect(hypotheses[0]!.conclusion).not.toBe('CONFIRMED_INCONSISTENCY');
0229|       expect(hypotheses[0]!.conclusion).not.toBe('CONSISTENT');
0230|     }
0231|   });
0232| });
0233| 
0234| describe('1000-case perturbation sweep (T006, seed 20261213)', () => {
0235|   it('never upgrades a no-record jump to CONFIRMED or CONSISTENT', () => {
0236|     const runSweep = (): SplitHypothesis[] => {
0237|       const random = mulberry32(PERTURBATION_SEED);
0238|       const all: SplitHypothesis[] = [];
0239|       for (let index = 0; index < 1000; index += 1) {
0240|         all.push(...detectSplitHypotheses(perturbationPriceRows(random), [], UNADJUSTED));
0241|       }
0242|       return all;
0243|     };
0244|     const hypotheses = runSweep();
0245|     // Sanity: the sweep must actually produce split-like detections.
0246|     expect(hypotheses.length).toBeGreaterThan(300);
0247|     const confirmed = hypotheses.filter((item) => item.conclusion === 'CONFIRMED_INCONSISTENCY');
0248|     const consistent = hypotheses.filter((item) => item.conclusion === 'CONSISTENT');
0249|     expect(confirmed).toHaveLength(0);
0250|     expect(consistent).toHaveLength(0);
0251|     for (const hypothesis of hypotheses) {
0252|       expect(hypothesis.hasActionRecord).toBe(false);
0253|       expect(['SUSPECTED_ANOMALY', 'INDETERMINATE']).toContain(hypothesis.conclusion);
0254|     }
0255|     // Determinism: the same seed reproduces the same conclusions.
0256|     const rerun = runSweep();
0257|     expect(rerun.map((item) => `${item.eventDate}:${item.conclusion}`)).toEqual(
0258|       hypotheses.map((item) => `${item.eventDate}:${item.conclusion}`),
0259|     );
0260|   }, 60_000);
0261| });
````

## tests/unit/types-schema.test.ts
SHA-256: 9acb8fbbfaed96a320ff9f8216dd8a75a0223c780321e630b875d8ebdca1cb90
Bytes: 9968
Lines: 276

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import {
0004|   ACTION_TYPES,
0005|   ADJ_CLOSE_SEMANTICS,
0006|   AUDIT_STATUSES,
0007|   CANDIDATE_SPLIT_RATIOS,
0008|   DEFAULT_AUDIT_CONFIG,
0009|   DIVIDENDS_FIELD_SEMANTICS,
0010|   LIMITS,
0011|   PRICE_BASES,
0012|   REPORT_SCHEMA_VERSION,
0013|   SESSION_LABELS,
0014|   validateAuditConfigShape,
0015|   validateAuditReportShape,
0016|   type AuditReport,
0017|   type PriceRow,
0018| } from '../../src/core/types';
0019| import { isWorkerRequest, isWorkerResponse } from '../../src/worker/protocol';
0020| 
0021| describe('frozen enums (Book §6–§8)', () => {
0022|   it('exposes the four audit statuses verbatim', () => {
0023|     expect([...AUDIT_STATUSES].sort()).toEqual(
0024|       ['CONFIRMED_INCONSISTENCY', 'CONSISTENT', 'INDETERMINATE', 'SUSPECTED_ANOMALY'].sort(),
0025|     );
0026|   });
0027| 
0028|   it('exposes the six action types verbatim', () => {
0029|     expect([...ACTION_TYPES].sort()).toEqual(
0030|       [
0031|         'capital_gain_distribution',
0032|         'cash_dividend',
0033|         'return_of_capital',
0034|         'reverse_split',
0035|         'stock_split',
0036|         'unknown_cash_distribution',
0037|       ].sort(),
0038|     );
0039|   });
0040| 
0041|   it('exposes session labels and basis semantics verbatim', () => {
0042|     expect([...SESSION_LABELS].sort()).toEqual(['post', 'pre', 'regular', 'unknown'].sort());
0043|     expect([...PRICE_BASES].sort()).toEqual(['SPLIT_ADJUSTED', 'UNADJUSTED', 'UNKNOWN'].sort());
0044|     expect([...ADJ_CLOSE_SEMANTICS].sort()).toEqual(
0045|       ['PROVIDER_DEFINED', 'TOTAL_RETURN_ADJUSTED', 'UNKNOWN'].sort(),
0046|     );
0047|     expect([...DIVIDENDS_FIELD_SEMANTICS].sort()).toEqual(
0048|       ['INCLUDES_CAPITAL_GAINS', 'ORDINARY_ONLY', 'UNKNOWN'].sort(),
0049|     );
0050|   });
0051| });
0052| 
0053| describe('frozen defaults and limits (Plan §4.1–§4.2)', () => {
0054|   it('defaults tolerances to 8 / 45 / 0.1 / 0.5 percent', () => {
0055|     expect(DEFAULT_AUDIT_CONFIG.priceTolerancePct).toBe(8);
0056|     expect(DEFAULT_AUDIT_CONFIG.volumeSupportTolerancePct).toBe(45);
0057|     expect(DEFAULT_AUDIT_CONFIG.sessionPriceTolerancePct).toBe(0.1);
0058|     expect(DEFAULT_AUDIT_CONFIG.sessionVolumeTolerancePct).toBe(0.5);
0059|   });
0060| 
0061|   it('defaults every basis/semantics to UNKNOWN (never guessed)', () => {
0062|     expect(DEFAULT_AUDIT_CONFIG.priceBasis).toBe('UNKNOWN');
0063|     expect(DEFAULT_AUDIT_CONFIG.volumeBasis).toBe('UNKNOWN');
0064|     expect(DEFAULT_AUDIT_CONFIG.adjCloseSemantics).toBe('UNKNOWN');
0065|     expect(DEFAULT_AUDIT_CONFIG.dividendsFieldSemantics).toBe('UNKNOWN');
0066|   });
0067| 
0068|   it('freezes input limits', () => {
0069|     expect(LIMITS.maxSymbols).toBe(20);
0070|     expect(LIMITS.maxPriceRows).toBe(100_000);
0071|     expect(LIMITS.maxActionRows).toBe(10_000);
0072|     expect(LIMITS.maxIntradayRows).toBe(250_000);
0073|     expect(LIMITS.maxFileBytes).toBe(25 * 1024 * 1024);
0074|   });
0075| 
0076|   it('freezes the candidate split-ratio set (Book §6.2)', () => {
0077|     expect(CANDIDATE_SPLIT_RATIOS).toHaveLength(12);
0078|     const asStrings = CANDIDATE_SPLIT_RATIOS.map((r) => `${r.num}/${r.den}`);
0079|     expect(asStrings).toContain('2/1');
0080|     expect(asStrings).toContain('1/2');
0081|     expect(asStrings).toContain('20/1');
0082|     expect(asStrings).toContain('1/20');
0083|     for (const r of CANDIDATE_SPLIT_RATIOS) {
0084|       expect(r.num).toBeGreaterThan(0n);
0085|       expect(r.den).toBeGreaterThan(0n);
0086|     }
0087|   });
0088| });
0089| 
0090| describe('decimal policy (Book §6.1)', () => {
0091|   it('parses prices from strings without binary-float error', () => {
0092|     expect(new Decimal('0.1').plus(new Decimal('0.2')).toString()).toBe('0.3');
0093|     const row: PriceRow = {
0094|       symbol: 'SYNTH',
0095|       date: '2026-03-09',
0096|       open: new Decimal('99.5'),
0097|       high: new Decimal('101'),
0098|       low: new Decimal('98.5'),
0099|       close: new Decimal('100'),
0100|       adjClose: new Decimal('98'),
0101|       volume: 1_000_000n,
0102|       sourceFile: 'prices.csv',
0103|       sourceRow: 2,
0104|     };
0105|     expect(row.close.equals(new Decimal('100'))).toBe(true);
0106|     expect(row.volume).toBe(1_000_000n);
0107|   });
0108| });
0109| 
0110| function validReport(): AuditReport {
0111|   return {
0112|     schemaVersion: REPORT_SCHEMA_VERSION,
0113|     appVersion: '0.1.0',
0114|     createdAt: '2026-12-13T00:00:00Z',
0115|     inputManifest: [
0116|       { role: 'prices', fileName: 'prices.csv', byteSize: 123, rowCount: 2, sha256: 'a'.repeat(64) },
0117|     ],
0118|     config: { ...DEFAULT_AUDIT_CONFIG },
0119|     summary: {
0120|       CONFIRMED_INCONSISTENCY: 0,
0121|       SUSPECTED_ANOMALY: 0,
0122|       CONSISTENT: 1,
0123|       INDETERMINATE: 0,
0124|     },
0125|     findings: [
0126|       {
0127|         id: 'F-1',
0128|         category: 'SPLIT',
0129|         status: 'CONSISTENT',
0130|         severity: 'INFO',
0131|         symbol: 'SYNTH',
0132|         eventDate: '2026-03-10',
0133|         hypothesis: '2:1 split explains the price change',
0134|         supportingEvidence: [
0135|           {
0136|             formulaId: 'SPLIT-PRICE-FACTOR',
0137|             observed: '50',
0138|             expected: '50',
0139|             rowRefs: [{ file: 'prices.csv', row: 3 }],
0140|             explanation: '100 / 2 = 50',
0141|           },
0142|         ],
0143|         // Book §5 FR-10 / §4.2: all four evidence arrays must be non-empty. When no
0144|         // counter-evidence, alternative, or missing evidence exists, say so with an
0145|         // explicit "none found" entry instead of an empty array.
0146|         counterEvidence: [
0147|           {
0148|             formulaId: 'SPLIT-COUNTER-CHECK',
0149|             observed: 'none found',
0150|             rowRefs: [{ file: 'prices.csv', row: 3 }],
0151|             explanation: 'No counter-evidence found: no price or volume observation contradicts the 2:1 split.',
0152|           },
0153|         ],
0154|         alternatives: ['none found: no alternative explanation identified for the price change'],
0155|         missingEvidence: ['none found: no missing evidence identified'],
0156|       },
0157|     ],
0158|     limitations: [],
0159|     rawDataModified: false,
0160|   };
0161| }
0162| 
0163| describe('report schema shape validation (Book §7.4)', () => {
0164|   it('accepts a well-formed report', () => {
0165|     expect(validateAuditReportShape(validReport())).toEqual([]);
0166|     expect(REPORT_SCHEMA_VERSION).toBe('actionaudit.report/v1');
0167|   });
0168| 
0169|   it('rejects rawDataModified=true', () => {
0170|     const bad = { ...validReport(), rawDataModified: true };
0171|     expect(validateAuditReportShape(bad).length).toBeGreaterThan(0);
0172|   });
0173| 
0174|   it('rejects an unknown finding status', () => {
0175|     const report = validReport();
0176|     const bad = {
0177|       ...report,
0178|       findings: [{ ...report.findings[0], status: 'PROBABLY_FINE' }],
0179|     };
0180|     expect(validateAuditReportShape(bad).length).toBeGreaterThan(0);
0181|   });
0182| 
0183|   it('rejects a wrong schema version and a missing findings array', () => {
0184|     expect(validateAuditReportShape({ ...validReport(), schemaVersion: 'other/v9' }).length).toBeGreaterThan(0);
0185|     const { findings: _dropped, ...noFindings } = validReport();
0186|     expect(validateAuditReportShape(noFindings).length).toBeGreaterThan(0);
0187|   });
0188| 
0189|   it('rejects findings with any empty evidence array (Book §5 FR-10)', () => {
0190|     const report = validReport();
0191|     for (const field of ['supportingEvidence', 'counterEvidence', 'alternatives', 'missingEvidence'] as const) {
0192|       const bad = {
0193|         ...report,
0194|         findings: [{ ...report.findings[0], [field]: [] }],
0195|       };
0196|       const problems = validateAuditReportShape(bad);
0197|       expect(problems.length, field).toBeGreaterThan(0);
0198|       expect(problems.some((p) => p.includes(field)), field).toBe(true);
0199|     }
0200|   });
0201| 
0202|   it('rejects evidence without row references', () => {
0203|     const report = validReport();
0204|     const bad = {
0205|       ...report,
0206|       findings: [
0207|         {
0208|           ...report.findings[0],
0209|           supportingEvidence: [{ formulaId: 'X', observed: '1', rowRefs: [], explanation: 'x' }],
0210|         },
0211|       ],
0212|     };
0213|     expect(validateAuditReportShape(bad).length).toBeGreaterThan(0);
0214|   });
0215| });
0216| 
0217| describe('config shape validation', () => {
0218|   it('accepts the default config', () => {
0219|     expect(validateAuditConfigShape({ ...DEFAULT_AUDIT_CONFIG })).toEqual([]);
0220|   });
0221| 
0222|   it('rejects negative tolerances and unknown bases', () => {
0223|     expect(
0224|       validateAuditConfigShape({ ...DEFAULT_AUDIT_CONFIG, priceTolerancePct: -1 }).length,
0225|     ).toBeGreaterThan(0);
0226|     expect(
0227|       validateAuditConfigShape({ ...DEFAULT_AUDIT_CONFIG, priceBasis: 'GUessed' }).length,
0228|     ).toBeGreaterThan(0);
0229|   });
0230| });
0231| 
0232| // T010 deviation from Plan §4.3 (see src/worker/protocol.ts header): the
0233| // AUDIT payload carries original file bytes, and RESULT carries a timeline.
0234| describe('worker protocol guards (T010 byte payload)', () => {
0235|   it('accepts AUDIT and CANCEL requests', () => {
0236|     expect(
0237|       isWorkerRequest({
0238|         type: 'AUDIT',
0239|         requestId: 'r1',
0240|         files: [{ role: 'prices', fileName: 'prices.csv', bytes: new ArrayBuffer(4) }],
0241|         config: { ...DEFAULT_AUDIT_CONFIG },
0242|       }),
0243|     ).toBe(true);
0244|     expect(isWorkerRequest({ type: 'CANCEL', requestId: 'r1' })).toBe(true);
0245|   });
0246| 
0247|   it('rejects malformed requests', () => {
0248|     expect(isWorkerRequest({ type: 'AUDIT', requestId: 'r1' })).toBe(false);
0249|     expect(
0250|       isWorkerRequest({
0251|         type: 'AUDIT',
0252|         requestId: 'r1',
0253|         files: [{ role: 'nope', fileName: 'prices.csv', bytes: new ArrayBuffer(4) }],
0254|         config: { ...DEFAULT_AUDIT_CONFIG },
0255|       }),
0256|     ).toBe(false);
0257|     expect(
0258|       isWorkerRequest({
0259|         type: 'AUDIT',
0260|         requestId: 'r1',
0261|         files: [{ role: 'prices', fileName: 'prices.csv', bytes: 'not-bytes' }],
0262|         config: { ...DEFAULT_AUDIT_CONFIG },
0263|       }),
0264|     ).toBe(false);
0265|     expect(isWorkerRequest({ type: 'NOPE', requestId: 'r1' })).toBe(false);
0266|     expect(isWorkerRequest(null)).toBe(false);
0267|   });
0268| 
0269|   it('accepts PROGRESS/RESULT/ERROR responses and rejects others', () => {
0270|     expect(isWorkerResponse({ type: 'PROGRESS', requestId: 'r1', percent: 50, stage: 'split' })).toBe(true);
0271|     expect(isWorkerResponse({ type: 'RESULT', requestId: 'r1', report: validReport(), timeline: [] })).toBe(true);
0272|     expect(isWorkerResponse({ type: 'RESULT', requestId: 'r1', report: validReport() })).toBe(false);
0273|     expect(isWorkerResponse({ type: 'ERROR', requestId: 'r1', code: 'X', message: 'boom' })).toBe(true);
0274|     expect(isWorkerResponse({ type: 'PROGRESS', requestId: 'r1', percent: '50', stage: 'split' })).toBe(false);
0275|   });
0276| });
````

## tests/unit/validate.test.ts
SHA-256: 9499b592ce1c8673eb8b980e0ec13ba4947ebc3cc75f4a5da112a815c650c082
Bytes: 7486
Lines: 195

````text
0001| import { describe, expect, it } from 'vitest';
0002| import Decimal from 'decimal.js';
0003| import type { CorporateAction, IntradayBar, PriceRow } from '../../src/core/types';
0004| import { validateActions, validateIntradayRows, validatePriceRows } from '../../src/core/validate';
0005| 
0006| function price(overrides: Partial<PriceRow> = {}): PriceRow {
0007|   return {
0008|     symbol: 'SYNTH',
0009|     date: '2026-03-09',
0010|     open: new Decimal('99.5'),
0011|     high: new Decimal('101'),
0012|     low: new Decimal('98.5'),
0013|     close: new Decimal('100'),
0014|     adjClose: new Decimal('98'),
0015|     volume: 1000000n,
0016|     currency: 'USD',
0017|     sourceFile: 'prices.csv',
0018|     sourceRow: 2,
0019|     ...overrides,
0020|   };
0021| }
0022| 
0023| function action(overrides: Partial<CorporateAction> = {}): CorporateAction {
0024|   return {
0025|     symbol: 'SYNTH',
0026|     exDate: '2026-03-10',
0027|     actionType: 'stock_split',
0028|     splitNum: 2n,
0029|     splitDen: 1n,
0030|     sourceFile: 'actions.csv',
0031|     sourceRow: 2,
0032|     ...overrides,
0033|   };
0034| }
0035| 
0036| function bar(overrides: Partial<IntradayBar> = {}): IntradayBar {
0037|   return {
0038|     symbol: 'SYNTH',
0039|     sessionDate: '2026-03-10',
0040|     timestamp: '2026-03-10T09:30:00-04:00',
0041|     session: 'regular',
0042|     open: new Decimal('100'),
0043|     high: new Decimal('102'),
0044|     low: new Decimal('99'),
0045|     close: new Decimal('101'),
0046|     volume: 100000n,
0047|     sourceFile: 'intraday.csv',
0048|     sourceRow: 2,
0049|     ...overrides,
0050|   };
0051| }
0052| 
0053| function codes(result: { issues: { code: string }[] }): string[] {
0054|   return result.issues.map((i) => i.code);
0055| }
0056| 
0057| describe('validatePriceRows', () => {
0058|   it('accepts clean rows', () => {
0059|     const result = validatePriceRows([price(), price({ date: '2026-03-10', sourceRow: 3 })]);
0060|     expect(result.rows).toHaveLength(2);
0061|     expect(result.issues).toEqual([]);
0062|   });
0063| 
0064|   it('rejects duplicate symbol+date, keeping the first occurrence', () => {
0065|     const result = validatePriceRows([price(), price({ sourceRow: 3 })]);
0066|     expect(result.rows).toHaveLength(1);
0067|     expect(codes(result)).toContain('DUPLICATE_SYMBOL_DATE');
0068|     expect(result.issues[0]?.row).toBe(3);
0069|   });
0070| 
0071|   it('rejects non-positive prices', () => {
0072|     const result = validatePriceRows([price({ close: new Decimal('0') })]);
0073|     expect(result.rows).toEqual([]);
0074|     expect(codes(result)).toContain('NON_POSITIVE_PRICE');
0075|     const negative = validatePriceRows([price({ open: new Decimal('-1') })]);
0076|     expect(codes(negative)).toContain('NON_POSITIVE_PRICE');
0077|   });
0078| 
0079|   it('rejects illegal OHLC relations', () => {
0080|     const highBelowClose = validatePriceRows([price({ high: new Decimal('99') })]);
0081|     expect(highBelowClose.rows).toEqual([]);
0082|     expect(codes(highBelowClose)).toContain('INVALID_OHLC');
0083|     const lowAboveOpen = validatePriceRows([price({ low: new Decimal('100') })]);
0084|     expect(codes(lowAboveOpen)).toContain('INVALID_OHLC');
0085|   });
0086| 
0087|   it('rejects negative volume on directly constructed rows', () => {
0088|     const result = validatePriceRows([price({ volume: -5n })]);
0089|     expect(result.rows).toEqual([]);
0090|     expect(codes(result)).toContain('INVALID_VOLUME');
0091|     expect(result.issues[0]?.field).toBe('volume');
0092|   });
0093| 
0094|   it('rejects currency conflicts within a symbol', () => {
0095|     const result = validatePriceRows([
0096|       price(),
0097|       price({ date: '2026-03-10', currency: 'EUR', sourceRow: 3 }),
0098|     ]);
0099|     expect(result.rows).toHaveLength(1);
0100|     expect(codes(result)).toContain('CURRENCY_CONFLICT');
0101|   });
0102| 
0103|   it('rejects more than 20 symbols', () => {
0104|     const rows = Array.from({ length: 21 }, (_, i) =>
0105|       price({ symbol: `S${i}`, sourceRow: i + 2 }),
0106|     );
0107|     const result = validatePriceRows(rows);
0108|     expect(result.rows).toEqual([]);
0109|     expect(codes(result)).toContain('TOO_MANY_SYMBOLS');
0110|   });
0111| });
0112| 
0113| describe('validateActions', () => {
0114|   it('accepts a valid 2:1 split and a valid reverse split', () => {
0115|     expect(validateActions([action()]).rows).toHaveLength(1);
0116|     const reverse = validateActions([
0117|       action({ actionType: 'reverse_split', splitNum: 1n, splitDen: 2n }),
0118|     ]);
0119|     expect(reverse.rows).toHaveLength(1);
0120|   });
0121| 
0122|   it('rejects invalid split ratios', () => {
0123|     expect(codes(validateActions([action({ splitNum: 0n })]))).toContain('INVALID_SPLIT_RATIO');
0124|     expect(codes(validateActions([action({ splitNum: 1n, splitDen: 2n })]))).toContain('INVALID_SPLIT_RATIO');
0125|     expect(
0126|       codes(validateActions([action({ actionType: 'reverse_split', splitNum: 2n, splitDen: 1n })])),
0127|     ).toContain('INVALID_SPLIT_RATIO');
0128|     expect(codes(validateActions([action({ splitNum: 2n, splitDen: 2n })]))).toContain('INVALID_SPLIT_RATIO');
0129|     const missing = validateActions([action({ splitNum: undefined, splitDen: undefined })]);
0130|     expect(codes(missing)).toContain('MISSING_ACTION_FIELD');
0131|   });
0132| 
0133|   it('requires positive cash amounts for cash distributions', () => {
0134|     const ok = validateActions([
0135|       action({ actionType: 'cash_dividend', cashAmount: new Decimal('2'), splitNum: undefined, splitDen: undefined }),
0136|     ]);
0137|     expect(ok.rows).toHaveLength(1);
0138|     const missing = validateActions([
0139|       action({ actionType: 'capital_gain_distribution', splitNum: undefined, splitDen: undefined }),
0140|     ]);
0141|     expect(codes(missing)).toContain('MISSING_ACTION_FIELD');
0142|     const negative = validateActions([
0143|       action({ actionType: 'unknown_cash_distribution', cashAmount: new Decimal('-1'), splitNum: undefined, splitDen: undefined }),
0144|     ]);
0145|     expect(codes(negative)).toContain('INVALID_CASH_AMOUNT');
0146|     const zero = validateActions([
0147|       action({ actionType: 'return_of_capital', cashAmount: new Decimal('0'), splitNum: undefined, splitDen: undefined }),
0148|     ]);
0149|     expect(codes(zero)).toContain('INVALID_CASH_AMOUNT');
0150|   });
0151| });
0152| 
0153| describe('validateActions stray fields', () => {
0154|   it('warns on stray split fields on cash rows and keeps the row', () => {
0155|     const result = validateActions([
0156|       action({ actionType: 'cash_dividend', cashAmount: new Decimal('2'), splitNum: 2n, splitDen: 1n }),
0157|     ]);
0158|     expect(result.rows).toHaveLength(1);
0159|     const warnings = result.issues.filter((i) => i.code === 'UNEXPECTED_FIELD');
0160|     expect(warnings).toHaveLength(2);
0161|     expect(warnings.every((i) => i.severity === 'WARNING')).toBe(true);
0162|     expect(warnings.map((i) => i.field).sort()).toEqual(['split_den', 'split_num']);
0163|     // Symmetric case: a split row carrying cash_amount warns and is kept.
0164|     const split = validateActions([action({ cashAmount: new Decimal('2') })]);
0165|     expect(split.rows).toHaveLength(1);
0166|     expect(
0167|       split.issues.some(
0168|         (i) => i.code === 'UNEXPECTED_FIELD' && i.severity === 'WARNING' && i.field === 'cash_amount',
0169|       ),
0170|     ).toBe(true);
0171|   });
0172| });
0173| 
0174| describe('validateIntradayRows', () => {
0175|   it('accepts clean bars and rejects illegal OHLC', () => {
0176|     expect(validateIntradayRows([bar()]).rows).toHaveLength(1);
0177|     const bad = validateIntradayRows([bar({ high: new Decimal('100') })]);
0178|     expect(bad.rows).toEqual([]);
0179|     expect(codes(bad)).toContain('INVALID_OHLC');
0180|   });
0181| 
0182|   it('rejects negative volume on directly constructed bars', () => {
0183|     const result = validateIntradayRows([bar({ volume: -1n })]);
0184|     expect(result.rows).toEqual([]);
0185|     expect(codes(result)).toContain('INVALID_VOLUME');
0186|     expect(result.issues[0]?.field).toBe('volume');
0187|   });
0188| 
0189|   it('rejects more than 250,000 intraday rows', () => {
0190|     const rows = Array.from({ length: 250_001 }, (_, i) => bar({ sourceRow: i + 2 }));
0191|     const result = validateIntradayRows(rows);
0192|     expect(result.rows).toEqual([]);
0193|     expect(codes(result)).toContain('TOO_MANY_ROWS');
0194|   });
0195| });
````

## tests/unit/validation-codes.test.ts
SHA-256: cb4d4812f636008445d45905ceab6d0d01d11820e96ce59b9a2cb0126d92bf14
Bytes: 3165
Lines: 73

````text
0001| // Fix-2 N-06/R-14 fail-closed code classification: every validation
0002| // issue code emitted by src/io/csv.ts and src/core/validate.ts must be
0003| // classified in exactly one grading set in src/core/evidence.ts, and
0004| // every set member must still be emitted (no stale entries). Adding a
0005| // new code without classifying it fails this test.
0006| import { readFileSync } from 'node:fs';
0007| import { join } from 'node:path';
0008| import { describe, expect, it } from 'vitest';
0009| import {
0010|   CONFIRMED_VALIDATION_CODES,
0011|   INDETERMINATE_VALIDATION_CODES,
0012|   WARNING_VALIDATION_CODES,
0013|   validationStatusForIssue,
0014| } from '../../src/core/evidence';
0015| 
0016| // Uppercase literals that are not validation issue codes: severity
0017| // names, and the dropped-row internal markers (DroppedRow.code values
0018| // that never reach validation grading; round-2 R-14 note).
0019| const NON_ISSUE_LITERALS = new Set(['ERROR', 'WARNING', 'PARSE_DROPPED', 'VALIDATION_DROPPED']);
0020| 
0021| function emittedIssueCodes(): Set<string> {
0022|   const codes = new Set<string>();
0023|   for (const path of ['src/io/csv.ts', 'src/core/validate.ts']) {
0024|     const source = readFileSync(join(process.cwd(), path), 'utf8');
0025|     for (const match of source.matchAll(/'([A-Z][A-Z0-9_]{2,})'/g)) {
0026|       const literal = match[1]!;
0027|       if (!NON_ISSUE_LITERALS.has(literal)) codes.add(literal);
0028|     }
0029|   }
0030|   return codes;
0031| }
0032| 
0033| describe('validation code classification (R-14, fix-2 N-06)', () => {
0034|   it('classifies every emitted code in exactly one grading set', () => {
0035|     const emitted = emittedIssueCodes();
0036|     expect(emitted.size).toBeGreaterThan(20);
0037|     for (const code of emitted) {
0038|       const memberships = [
0039|         CONFIRMED_VALIDATION_CODES.has(code),
0040|         INDETERMINATE_VALIDATION_CODES.has(code),
0041|         WARNING_VALIDATION_CODES.has(code),
0042|       ].filter(Boolean).length;
0043|       expect(memberships, `code ${code} must be classified exactly once`).toBe(1);
0044|     }
0045|   });
0046| 
0047|   it('has no stale set entries: every classified code is still emitted', () => {
0048|     const emitted = emittedIssueCodes();
0049|     for (const set of [CONFIRMED_VALIDATION_CODES, INDETERMINATE_VALIDATION_CODES, WARNING_VALIDATION_CODES]) {
0050|       for (const code of set) {
0051|         expect(emitted.has(code), `classified code ${code} is no longer emitted`).toBe(true);
0052|       }
0053|     }
0054|   });
0055| 
0056|   it('grades parse failures INDETERMINATE and parsed contradictions CONFIRMED', () => {
0057|     const grade = (code: string) =>
0058|       validationStatusForIssue({ code, severity: 'ERROR', message: 'probe' });
0059|     // Parse failures (N-06): unparseable values confirm nothing.
0060|     for (const code of ['INVALID_NUMBER', 'INVALID_DATE', 'INVALID_TIMESTAMP', 'RAGGED_ROW', 'INVALID_CSV']) {
0061|       expect(grade(code), code).toBe('INDETERMINATE');
0062|     }
0063|     // Parsed domain contradictions confirm.
0064|     for (const code of [
0065|       'INVALID_VOLUME', 'NON_POSITIVE_PRICE', 'INVALID_OHLC', 'DUPLICATE_SYMBOL_DATE',
0066|       'INVALID_CASH_AMOUNT', 'INVALID_SPLIT_RATIO', 'CURRENCY_CONFLICT',
0067|     ]) {
0068|       expect(grade(code), code).toBe('CONFIRMED_INCONSISTENCY');
0069|     }
0070|     expect(validationStatusForIssue({ code: 'UNKNOWN_COLUMN', severity: 'WARNING', message: 'probe' }))
0071|       .toBe('SUSPECTED_ANOMALY');
0072|   });
0073| });
````

## tests/unit/worker.test.ts
SHA-256: 751efb5c4f608e97c9a4df33b564cad3f19c37039b98db0f859bd6c08158fb2a
Bytes: 8281
Lines: 180

````text
0001| import { readFileSync } from 'node:fs';
0002| import { join } from 'node:path';
0003| import { describe, expect, it } from 'vitest';
0004| import { decimalToString } from '../../src/core/decimal';
0005| import { DEFAULT_AUDIT_CONFIG, validateAuditReportShape, type AuditConfig } from '../../src/core/types';
0006| import { handleAuditRequest } from '../../src/worker/audit.worker';
0007| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0008| import { mulberry32, perturbationPriceRows, PERTURBATION_SEED } from './fixture-helpers';
0009| 
0010| function fixtureBytes(id: string, name: string): ArrayBuffer {
0011|   const buffer = readFileSync(join(process.cwd(), 'tests', 'fixtures', id, name));
0012|   return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
0013| }
0014| 
0015| const AA05_CONFIG: AuditConfig = {
0016|   ...DEFAULT_AUDIT_CONFIG,
0017|   priceBasis: 'UNADJUSTED',
0018|   volumeBasis: 'UNADJUSTED',
0019|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0020|   dividendsFieldSemantics: 'UNKNOWN',
0021| };
0022| 
0023| function auditRequest(requestId: string, files: Extract<WorkerRequest, { type: 'AUDIT' }>['files']): WorkerRequest {
0024|   return { type: 'AUDIT', requestId, files, config: { ...AA05_CONFIG } };
0025| }
0026| 
0027| describe('audit worker handler', () => {
0028|   it('audits AA-05 bytes end to end with monotonic progress and a timeline', async () => {
0029|     const responses: WorkerResponse[] = [];
0030|     await handleAuditRequest(
0031|       auditRequest('w-aa05', [
0032|         { role: 'prices', fileName: 'prices.csv', bytes: fixtureBytes('AA-05', 'prices.csv') },
0033|         { role: 'actions', fileName: 'actions.csv', bytes: fixtureBytes('AA-05', 'actions.csv') },
0034|       ]),
0035|       (response) => responses.push(response),
0036|     );
0037| 
0038|     const progress = responses.filter((r) => r.type === 'PROGRESS');
0039|     expect(progress.length).toBeGreaterThanOrEqual(3);
0040|     const percents = progress.map((r) => (r.type === 'PROGRESS' ? r.percent : -1));
0041|     expect(percents).toEqual([...percents].sort((a, b) => a - b));
0042|     expect(progress.every((r) => r.requestId === 'w-aa05')).toBe(true);
0043| 
0044|     const result = responses.find((r) => r.type === 'RESULT');
0045|     if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0046|     expect(validateAuditReportShape(result.report)).toEqual([]);
0047|     expect(result.report.inputManifest.map((entry) => entry.role)).toEqual(['prices', 'actions']);
0048|     expect(result.report.inputManifest[0]?.rowCount).toBe(4);
0049| 
0050|     const distribution = result.report.findings.filter((f) => f.category === 'DISTRIBUTION');
0051|     expect(distribution.some((f) => f.status === 'INDETERMINATE' && f.eventDate === '2026-06-15')).toBe(true);
0052| 
0053|     expect(result.timeline).toHaveLength(1);
0054|     const series = result.timeline[0];
0055|     expect(series?.symbol).toBe('SYNTH');
0056|     expect(series?.points).toHaveLength(4);
0057|     expect(series?.points.map((p) => p.date)).toEqual(['2026-06-11', '2026-06-12', '2026-06-15', '2026-06-16']);
0058|     expect(series?.points.map((p) => p.close)).toEqual(['100', '100', '100', '100']);
0059|     expect(series?.points.map((p) => p.adjClose)).toEqual(['95.8', '95.8', '100', '100']);
0060|     expect(series?.volumes.map((v) => v.volume)).toEqual(['1000000', '1000000', '1000000', '1000000']);
0061|   });
0062| 
0063|   it('reports CANCELLED and no RESULT when cancellation is preset', async () => {
0064|     const responses: WorkerResponse[] = [];
0065|     const post = (response: WorkerResponse) => responses.push(response);
0066|     await handleAuditRequest({ type: 'CANCEL', requestId: 'w-cancel' }, post);
0067|     await handleAuditRequest(
0068|       auditRequest('w-cancel', [
0069|         { role: 'prices', fileName: 'prices.csv', bytes: fixtureBytes('AA-05', 'prices.csv') },
0070|       ]),
0071|       post,
0072|     );
0073|     expect(responses.some((r) => r.type === 'RESULT')).toBe(false);
0074|     expect(responses).toContainEqual(
0075|       expect.objectContaining({ type: 'ERROR', requestId: 'w-cancel', code: 'CANCELLED' }),
0076|     );
0077|   });
0078| 
0079|   it('reports MISSING_PRICES when no prices file is supplied', async () => {
0080|     const responses: WorkerResponse[] = [];
0081|     await handleAuditRequest(
0082|       auditRequest('w-noprices', [
0083|         { role: 'actions', fileName: 'actions.csv', bytes: fixtureBytes('AA-05', 'actions.csv') },
0084|       ]),
0085|       (response) => responses.push(response),
0086|     );
0087|     expect(responses).toContainEqual(
0088|       expect.objectContaining({ type: 'ERROR', requestId: 'w-noprices', code: 'MISSING_PRICES' }),
0089|     );
0090|     expect(responses.some((r) => r.type === 'RESULT')).toBe(false);
0091|   });
0092| 
0093|   it('survives non-UTF-8 prices bytes and returns a VALIDATION finding', async () => {
0094|     const responses: WorkerResponse[] = [];
0095|     const badBytes = new Uint8Array([0xff, 0xfe, 0x00, 0x61, 0x80, 0x81]).buffer as ArrayBuffer;
0096|     await handleAuditRequest(
0097|       auditRequest('w-badbytes', [{ role: 'prices', fileName: 'prices.csv', bytes: badBytes }]),
0098|       (response) => responses.push(response),
0099|     );
0100|     const result = responses.find((r) => r.type === 'RESULT');
0101|     if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0102|     expect(validateAuditReportShape(result.report)).toEqual([]);
0103|     expect(result.report.findings.some((f) => f.category === 'VALIDATION' && f.code === 'INVALID_UTF8')).toBe(true);
0104|     expect(result.timeline).toEqual([]);
0105|   });
0106| 
0107|   it('applies column mappings and a default symbol', async () => {
0108|     const csv = [
0109|       'Day,Open,High,Low,Close,Shares',
0110|       '2026-01-05,10,11,9,10,5000',
0111|       '2026-01-06,10,11,9,10,5000',
0112|       '',
0113|     ].join('\n');
0114|     const bytes = new TextEncoder().encode(csv).buffer as ArrayBuffer;
0115|     const responses: WorkerResponse[] = [];
0116|     await handleAuditRequest(
0117|       {
0118|         type: 'AUDIT',
0119|         requestId: 'w-mapping',
0120|         files: [{ role: 'prices', fileName: 'mapped.csv', bytes }],
0121|         mappings: { prices: { date: 'Day', volume: 'Shares' } },
0122|         defaultSymbol: 'MAPX',
0123|         config: { ...AA05_CONFIG },
0124|       },
0125|       (response) => responses.push(response),
0126|     );
0127|     const result = responses.find((r) => r.type === 'RESULT');
0128|     if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0129|     expect(result.timeline[0]?.symbol).toBe('MAPX');
0130|     expect(result.timeline[0]?.points).toHaveLength(2);
0131|   });
0132| });
0133| 
0134| // R-19: the 1000-case perturbation sweep also runs through the full
0135| // Worker pipeline (CSV bytes -> parse -> validate -> audit -> report),
0136| // asserting no no-record jump is ever upgraded to CONFIRMED or
0137| // CONSISTENT anywhere in the assembled findings.
0138| describe('1000-case perturbation sweep through the Worker (R-19, seed 20261213)', () => {
0139|   it('never produces a CONFIRMED or CONSISTENT SPLIT finding', async () => {
0140|     const random = mulberry32(PERTURBATION_SEED);
0141|     let splitFindings = 0;
0142|     for (let index = 0; index < 1000; index += 1) {
0143|       const rows = perturbationPriceRows(random);
0144|       const csv = [
0145|         'symbol,date,open,high,low,close,adj_close,volume,currency',
0146|         ...rows.map((row) => {
0147|           const c = decimalToString(row.close);
0148|           return `SYNTH,${row.date},${c},${c},${c},${c},${c},${row.volume.toString()},USD`;
0149|         }),
0150|         '',
0151|       ].join('\n');
0152|       const responses: WorkerResponse[] = [];
0153|       await handleAuditRequest(
0154|         {
0155|           type: 'AUDIT',
0156|           requestId: `sweep-${index}`,
0157|           files: [{
0158|             role: 'prices', fileName: 'prices.csv',
0159|             bytes: new TextEncoder().encode(csv).buffer as ArrayBuffer,
0160|           }],
0161|           config: {
0162|             ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
0163|           },
0164|         },
0165|         (response) => responses.push(response),
0166|       );
0167|       const result = responses.find((r) => r.type === 'RESULT');
0168|       if (!result || result.type !== 'RESULT') {
0169|         throw new Error(`case ${index}: expected RESULT, got ${JSON.stringify(responses)}`);
0170|       }
0171|       const splits = result.report.findings.filter((finding) => finding.category === 'SPLIT');
0172|       splitFindings += splits.length;
0173|       for (const finding of splits) {
0174|         expect(['SUSPECTED_ANOMALY', 'INDETERMINATE']).toContain(finding.status);
0175|       }
0176|     }
0177|     // Sanity: the sweep must actually produce split-like detections.
0178|     expect(splitFindings).toBeGreaterThan(300);
0179|   }, 180_000);
0180| });
````

## tsconfig.json
SHA-256: 7e6c5129b9309215df79f6f124d613f9b40aba6ecc91229e8756d03d843d28da
Bytes: 299
Lines: 13

````text
0001| {
0002|   "compilerOptions": {
0003|     "target": "ES2022",
0004|     "module": "ESNext",
0005|     "moduleResolution": "bundler",
0006|     "jsx": "react-jsx",
0007|     "strict": true,
0008|     "noUncheckedIndexedAccess": true,
0009|     "noEmit": true,
0010|     "types": ["vite/client", "node"]
0011|   },
0012|   "include": ["src", "tests", "*.config.ts"]
0013| }
````

## vite.config.ts
SHA-256: e231271864bdeb3e2b9ff7c642daeb6b3600520218ddfd69f2b3b8d81bf161c8
Bytes: 446
Lines: 12

````text
0001| import react from '@vitejs/plugin-react';
0002| import { defineConfig } from 'vite';
0003| 
0004| export default defineConfig({
0005|   plugins: [react()],
0006|   preview: { host: '127.0.0.1' },
0007|   worker: { format: 'es' },
0008|   // R-26: the modulepreload polyfill injects a fetch() call into the
0009|   // bundle; modern browsers support modulepreload natively, and the
0010|   // privacy gate forbids network literals in shipped code.
0011|   build: { modulePreload: { polyfill: false } },
0012| });
````

## vitest.config.ts
SHA-256: 016a76d81c848aa6dea21cf554b76af770c400a3e749ee1b15fb32747bf40bd7
Bytes: 163
Lines: 8

````text
0001| import { defineConfig } from 'vitest/config';
0002| 
0003| export default defineConfig({
0004|   test: {
0005|     include: ['tests/unit/**/*.test.ts'],
0006|     environment: 'node',
0007|   },
0008| });
````

