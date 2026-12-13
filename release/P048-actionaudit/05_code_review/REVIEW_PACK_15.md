## evidence/review/astra_output_r1.txt (part 4/6)
SHA-256: cc3f20f5cf02695aa756cfa7cebd2b41cd96d40f0249509675dbe1fed299c59d
Bytes: 534701
Lines: 12886
Part: 4/6, lines 6013-8318

````text
6013| 34 expect(storage.localStorageLength).toBe(0);
6014| 35 expect(storage.sessionStorageLength).toBe(0);
6015| 36 expect(storage.databaseNames.filter((name) => /actionaudit/i.test(name))).toEqual([]);
6016| 37 expect(storage.databaseNames).toEqual([]);
6017| 38 expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
6018| 39 });
6019| 41 test('privacy: no storage/telemetry literals in src or dist', () => {
6020| 42 const stdout = execFileSync('node', ['scripts/verify-privacy.mjs'], {
6021| 43 cwd: process.cwd(),
6022| 44 encoding: 'utf8',
6023| 45 });
6024| 46 expect(stdout).toContain('verify-privacy OK');
6025| 47 });
6026| tests/fixtures/AA-01/expected.json
6027| 1 {
6028| 2 "fixture": "AA-01",
6029| 3 "splits": [
6030| 4 {
6031| 5 "exDate": "2026-03-09",
6032| 6 "num": "2",
6033| 7 "den": "1",
6034| 8 "ratio": "2",
6035| 9 "priceFactor": "0.5",
6036| 10 "volumeFactor": "2"
6037| 11 }
6038| 12 ],
6039| 13 "cumulativePriceFactor": "0.5",
6040| 14 "cumulativeVolumeFactor": "2",
6041| 15 "splitWindow": {
6042| 16 "exDate": "2026-03-09",
6043| 17 "preMedianClose": "100",
6044| 18 "postMedianClose": "50",
6045| 19 "priceRatio": "2",
6046| 20 "preMedianVolume": "1000000",
6047| 21 "postMedianVolume": "2000000",
6048| 22 "volumeRatio": "2",
6049| 23 "expectedPostCloseUnadjusted": "50",
6050| 24 "hasSplitRecord": true
6051| 25 },
6052| 26 "jump": null,
6053| 27 "distributions": [],
6054| 28 "sessions": []
6055| 29 }
6056| tests/fixtures/AA-02/expected.json
6057| 1 {
6058| 2 "fixture": "AA-02",
6059| 3 "splits": [
6060| 4 {
6061| 5 "exDate": "2026-03-09",
6062| 6 "num": "2",
6063| 7 "den": "1",
6064| 8 "ratio": "2",
6065| 9 "priceFactor": "0.5",
6066| 10 "volumeFactor": "2"
6067| 11 }
6068| 12 ],
6069| 13 "cumulativePriceFactor": "0.5",
6070| 14 "cumulativeVolumeFactor": "2",
6071| 15 "splitWindow": {
6072| 16 "exDate": "2026-03-09",
6073| 17 "preMedianClose": "50",
6074| 18 "postMedianClose": "50",
6075| 19 "priceRatio": "1",
6076| 20 "preMedianVolume": "2000000",
6077| 21 "postMedianVolume": "2000000",
6078| 22 "volumeRatio": "1",
6079| 23 "expectedPostCloseUnadjusted": "25",
6080| 24 "hasSplitRecord": true
6081| 25 },
6082| 26 "jump": null,
6083| 27 "distributions": [],
6084| 28 "sessions": []
6085| 29 }
6086| tests/fixtures/AA-03/expected.json
6087| 1 {
6088| 2 "fixture": "AA-03",
6089| 3 "splits": [],
6090| 4 "cumulativePriceFactor": "1",
6091| 5 "cumulativeVolumeFactor": "1",
6092| 6 "splitWindow": null,
6093| 7 "jump": {
6094| 8 "fromDate": "2026-03-06",
6095| 9 "toDate": "2026-03-09",
6096| 10 "priceRatio": "2",
6097| 11 "candidateRatio": "2",
6098| 12 "volumeRatio": "1.05",
6099| 13 "hasSplitRecord": false
6100| 14 },
6101| 15 "distributions": [],
6102| 16 "sessions": []
6103| 17 }
6104| tests/fixtures/AA-04/expected.json
6105| 1 {
6106| 2 "fixture": "AA-04",
6107| 3 "splits": [],
6108| 4 "cumulativePriceFactor": "1",
6109| 5 "cumulativeVolumeFactor": "1",
6110| 6 "splitWindow": null,
6111| 7 "jump": {
6112| 8 "fromDate": "2026-04-13",
6113| 9 "toDate": "2026-04-14",
6114| 10 "priceRatio": "1",
6115| 11 "candidateRatio": "2",
6116| 12 "volumeRatio": "1",
6117| 13 "hasSplitRecord": false
6118| 14 },
6119| 15 "distributions": [
6120| 16 {
6121| 17 "exDate": "2026-04-15",
6122| 18 "prevClose": "100",
6123| 19 "fPrev": "0.98",
6124| 20 "fEx": "1",
6125| 21 "mObserved": "0.98",
6126| 22 "ordinaryAmount": "2",
6127| 23 "capitalGainAmount": "0",
6128| 24 "returnOfCapitalAmount": "0",
6129| 25 "unknownAmount": "0",
6130| 26 "mOrdinary": "0.98",
6131| 27 "mTotal": "0.98",
6132| 28 "mDoubleCount": "0.98",
6133| 29 "mUnknownCounted": "0.98",
6134| 30 "residualOrdinary": "0",
6135| 31 "residualTotal": "0",
6136| 32 "residualDoubleCount": "0",
6137| 33 "residualUnknownCounted": "0",
6138| 34 "hasUnknownDistribution": false
6139| 35 }
6140| 36 ],
6141| 37 "sessions": []
6142| 38 }
6143| tests/fixtures/AA-05/expected.json
6144| 1 {
6145| 2 "fixture": "AA-05",
6146| 3 "splits": [],
6147| 4 "cumulativePriceFactor": "1",
6148| 5 "cumulativeVolumeFactor": "1",
6149| 6 "splitWindow": null,
6150| 7 "jump": {
6151| 8 "fromDate": "2026-06-11",
6152| 9 "toDate": "2026-06-12",
6153| 10 "priceRatio": "1",
6154| 11 "candidateRatio": "2",
6155| 12 "volumeRatio": "1",
6156| 13 "hasSplitRecord": false
6157| 14 },
6158| 15 "distributions": [
6159| 16 {
6160| 17 "exDate": "2026-06-15",
6161| 18 "prevClose": "100",
6162| 19 "fPrev": "0.958",
6163| 20 "fEx": "1",
6164| 21 "mObserved": "0.958",
6165| 22 "ordinaryAmount": "1.2",
6166| 23 "capitalGainAmount": "3",
6167| 24 "returnOfCapitalAmount": "0",
6168| 25 "unknownAmount": "0",
6169| 26 "mOrdinary": "0.988",
6170| 27 "mTotal": "0.958",
6171| 28 "mDoubleCount": "0.928",
6172| 29 "mUnknownCounted": "0.958",
6173| 30 "residualOrdinary": "0.03",
6174| 31 "residualTotal": "0",
6175| 32 "residualDoubleCount": "0.03",
6176| 33 "residualUnknownCounted": "0",
6177| 34 "hasUnknownDistribution": false
6178| 35 }
6179| 36 ],
6180| 37 "sessions": []
6181| 38 }
6182| tests/fixtures/AA-06/expected.json
6183| 1 {
6184| 2 "fixture": "AA-06",
6185| 3 "splits": [],
6186| 4 "cumulativePriceFactor": "1",
6187| 5 "cumulativeVolumeFactor": "1",
6188| 6 "splitWindow": null,
6189| 7 "jump": {
6190| 8 "fromDate": "2026-07-13",
6191| 9 "toDate": "2026-07-14",
6192| 10 "priceRatio": "1",
6193| 11 "candidateRatio": "2",
6194| 12 "volumeRatio": "1",
6195| 13 "hasSplitRecord": false
6196| 14 },
6197| 15 "distributions": [
6198| 16 {
6199| 17 "exDate": "2026-07-15",
6200| 18 "prevClose": "100",
6201| 19 "fPrev": "0.975",
6202| 20 "fEx": "1",
6203| 21 "mObserved": "0.975",
6204| 22 "ordinaryAmount": "0",
6205| 23 "capitalGainAmount": "0",
6206| 24 "returnOfCapitalAmount": "0",
6207| 25 "unknownAmount": "2.5",
6208| 26 "mOrdinary": "1",
6209| 27 "mTotal": "1",
6210| 28 "mDoubleCount": "1",
6211| 29 "mUnknownCounted": "0.975",
6212| 30 "residualOrdinary": "0.025",
6213| 31 "residualTotal": "0.025",
6214| 32 "residualDoubleCount": "0.025",
6215| 33 "residualUnknownCounted": "0",
6216| 34 "hasUnknownDistribution": true
6217| 35 }
6218| 36 ],
6219| 37 "sessions": []
6220| 38 }
6221| tests/fixtures/AA-07/expected.json
6222| 1 {
6223| 2 "fixture": "AA-07",
6224| 3 "splits": [],
6225| 4 "cumulativePriceFactor": "1",
6226| 5 "cumulativeVolumeFactor": "1",
6227| 6 "splitWindow": null,
6228| 7 "jump": {
6229| 8 "fromDate": "2026-03-09",
6230| 9 "toDate": "2026-03-10",
6231| 10 "priceRatio": "0.9803921568627450980392156863",
6232| 11 "candidateRatio": "0.5",
6233| 12 "volumeRatio": "0.145",
6234| 13 "hasSplitRecord": false
6235| 14 },
6236| 15 "distributions": [],
6237| 16 "sessions": [
6238| 17 {
6239| 18 "symbol": "SYNTH",
6240| 19 "sessionDate": "2026-03-10",
6241| 20 "regularOnly": {
6242| 21 "open": "100",
6243| 22 "high": "103",
6244| 23 "low": "99",
6245| 24 "close": "102",
6246| 25 "volume": "150000"
6247| 26 },
6248| 27 "allSessions": {
6249| 28 "open": "98",
6250| 29 "high": "105",
6251| 30 "low": "97",
6252| 31 "close": "104",
6253| 32 "volume": "180000"
6254| 33 },
6255| 34 "unknownBarCount": 0,
6256| 35 "sessionVerifiable": true,
6257| 36 "daily": {
6258| 37 "open": "100",
6259| 38 "high": "103",
6260| 39 "low": "99",
6261| 40 "close": "102",
6262| 41 "volume": "150000"
6263| 42 },
6264| 43 "regularMatchesDaily": true,
6265| 44 "allMatchesDaily": false
6266| 45 }
6267| 46 ]
6268| 47 }
6269| tests/fixtures/AA-08/expected.json
6270| 1 {
6271| 2 "fixture": "AA-08",
6272| 3 "splits": [],
6273| 4 "cumulativePriceFactor": "1",
6274| 5 "cumulativeVolumeFactor": "1",
6275| 6 "splitWindow": null,
6276| 7 "jump": null,
6277| 8 "distributions": [],
6278| 9 "sessions": [
6279| 10 {
6280| 11 "symbol": "SYNTH",
6281| 12 "sessionDate": "2026-03-10",
6282| 13 "regularOnly": {
6283| 14 "open": "100",
6284| 15 "high": "103",
6285| 16 "low": "99",
6286| 17 "close": "102",
6287| 18 "volume": "150000"
6288| 19 },
6289| 20 "allSessions": {
6290| 21 "open": "100",
6291| 22 "high": "103",
6292| 23 "low": "99",
6293| 24 "close": "102",
6294| 25 "volume": "150000"
6295| 26 },
6296| 27 "unknownBarCount": 1,
6297| 28 "sessionVerifiable": false,
6298| 29 "daily": {
6299| 30 "open": "100",
6300| 31 "high": "103",
6301| 32 "low": "99",
6302| 33 "close": "102",
6303| 34 "volume": "150000"
6304| 35 },
6305| 36 "regularMatchesDaily": true,
6306| 37 "allMatchesDaily": true
6307| 38 }
6308| 39 ]
6309| 40 }
6310| 
6311| exec
6312| /bin/bash -lc 'for f in tests/unit/{audit,csv-parse,decimal}.test.ts tests/unit/fixture-helpers.ts; do echo $f; git show HEAD:$f | awk '"'NF{ sub(/"'^ +/,""); print NR,$0 }'"'; done" in /home/hatch/workspace/p048-establishment-t013
6313|  succeeded in 77ms:
6314| tests/unit/audit.test.ts
6315| 1 import { existsSync, readFileSync } from 'node:fs';
6316| 2 import { join } from 'node:path';
6317| 3 import { describe, expect, it } from 'vitest';
6318| 4 import { APP_VERSION, runAudit } from '../../src/core/audit';
6319| 5 import { severityForStatus } from '../../src/core/evidence';
6320| 6 import {
6321| 7 validateAuditReportShape,
6322| 8 type AuditConfig,
6323| 9 type AuditInput,
6324| 10 type AuditReport,
6325| 11 type ValidationIssue,
6326| 12 } from '../../src/core/types';
6327| 13 import { validateActions, validateIntradayRows, validatePriceRows } from '../../src/core/validate';
6328| 14 import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
6329| 15 import { buildManifestEntry, serializeReport } from '../../src/io/export';
6330| 17 const CREATED_AT = '2026-12-13T02:00:00.000Z';
6331| 18 const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
6332| 20 function fixturePath(id: string, name: string): string {
6333| 21 return join(process.cwd(), 'tests', 'fixtures', id, name);
6334| 22 }
6335| 24 async function loadAuditFixture(id: string): Promise<{
6336| 25 input: AuditInput;
6337| 26 config: AuditConfig;
6338| 27 issues: ValidationIssue[];
6339| 28 expectedStatus: string;
6340| 29 }> {
6341| 30 const fixture = JSON.parse(readFileSync(fixturePath(id, 'fixture.json'), 'utf8')) as {
6342| 31 config: AuditConfig;
6343| 32 expectedStatus: string;
6344| 33 };
6345| 34 const pricesText = readFileSync(fixturePath(id, 'prices.csv'), 'utf8');
6346| 35 const actionsText = readFileSync(fixturePath(id, 'actions.csv'), 'utf8');
6347| 36 const prices = parsePricesCsv(pricesText, 'prices.csv');
6348| 37 const actions = parseActionsCsv(actionsText, 'actions.csv');
6349| 38 const issues: ValidationIssue[] = [...prices.issues, ...actions.issues];
6350| 39 const validPrices = validatePriceRows(prices.rows);
6351| 40 const validActions = validateActions(actions.rows);
6352| 41 issues.push(...validPrices.issues, ...validActions.issues);
6353| 43 const manifest = [
6354| 44 await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode(pricesText), prices.rows.length),
6355| 45 await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode(actionsText), actions.rows.length),
6356| 46 ];
6357| 47 let intraday: AuditInput['intraday'] = [];
6358| 48 if (existsSync(fixturePath(id, 'intraday.csv'))) {
6359| 49 const intradayText = readFileSync(fixturePath(id, 'intraday.csv'), 'utf8');
6360| 50 const parsed = parseIntradayCsv(intradayText, 'intraday.csv');
6361| 51 const valid = validateIntradayRows(parsed.rows);
6362| 52 issues.push(...parsed.issues, ...valid.issues);
6363| 53 intraday = valid.rows;
6364| 54 manifest.push(
6365| 55 await buildManifestEntry('intraday', 'intraday.csv', new TextEncoder().encode(intradayText), parsed.rows.length),
6366| 56 );
6367| 57 }
6368| 59 return {
6369| 60 input: { prices: validPrices.rows, actions: validActions.rows, intraday, manifest },
6370| 61 config: fixture.config,
6371| 62 issues,
6372| 63 expectedStatus: fixture.expectedStatus,
6373| 64 };
6374| 65 }
6375| 67 async function runFixture(id: string, configOverride?: Partial<AuditConfig>): Promise<AuditReport> {
6376| 68 const { input, config, issues } = await loadAuditFixture(id);
6377| 69 return runAudit(input, { ...config, ...configOverride }, issues, { createdAt: CREATED_AT });
6378| 70 }
6379| 72 describe('runAudit fixture end-to-end (T009)', () => {
6380| 73 it.each(FIXTURE_IDS)('%s produces a shape-valid report with the expected status present', async (id) => {
6381| 74 const { expectedStatus } = await loadAuditFixture(id);
6382| 75 const report = await runFixture(id);
6383| 77 expect(validateAuditReportShape(report)).toEqual([]);
6384| 78 expect(report.rawDataModified).toBe(false);
6385| 79 expect(report.appVersion).toBe(APP_VERSION);
6386| 80 expect(report.createdAt).toBe(CREATED_AT);
6387| 82 const summaryTotal = Object.values(report.summary).reduce((sum, count) => sum + count, 0);
6388| 83 expect(summaryTotal).toBe(report.findings.length);
6389| 84 expect(report.findings.length).toBeGreaterThan(0);
6390| 86 for (const finding of report.findings) {
6391| 87 expect(finding.supportingEvidence.length).toBeGreaterThan(0);
6392| 88 expect(finding.counterEvidence.length).toBeGreaterThan(0);
6393| 89 expect(finding.alternatives.length).toBeGreaterThan(0);
6394| 90 expect(finding.missingEvidence.length).toBeGreaterThan(0);
6395| 91 for (const evidence of [...finding.supportingEvidence, ...finding.counterEvidence]) {
6396| 92 expect(evidence.rowRefs.length).toBeGreaterThan(0);
6397| 93 expect(evidence.formulaId.length).toBeGreaterThan(0);
6398| 94 }
6399| 95 expect(finding.severity).toBe(severityForStatus(finding.status, finding.category));
6400| 96 }
6401| 98 expect(report.findings.some((finding) => finding.status === expectedStatus)).toBe(true);
6402| 100 const ids = report.findings.map((finding) => finding.id);
6403| 101 expect(ids).toEqual(ids.map((_, index) => `F-${String(index + 1).padStart(4, '0')}`));
6404| 102 });
6405| 104 it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
6406| 105 const report = await runFixture('AA-03');
6407| 106 const splits = report.findings.filter((finding) => finding.category === 'SPLIT');
6408| 107 expect(splits.length).toBeGreaterThan(0);
6409| 108 expect(splits.some((finding) => finding.status === 'CONFIRMED_INCONSISTENCY')).toBe(false);
6410| 109 expect(splits[0]?.code).toBe('SPLIT_LIKE_JUMP_NO_RECORD');
6411| 110 });
6412| 112 it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
6413| 113 const report = await runFixture('AA-06');
6414| 114 const distributions = report.findings.filter((finding) => finding.category === 'DISTRIBUTION');
6415| 115 expect(distributions.length).toBeGreaterThan(0);
6416| 116 expect(distributions.some((finding) => finding.status === 'CONSISTENT')).toBe(false);
6417| 117 });
6418| 119 it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
6419| 120 const report = await runFixture('AA-08');
6420| 121 const sessions = report.findings.filter((finding) => finding.category === 'SESSION');
6421| 122 expect(sessions.length).toBeGreaterThan(0);
6422| 123 expect(sessions.some((finding) => finding.status === 'CONSISTENT')).toBe(false);
6423| 124 });
6424| 126 it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
6425| 127 const report = await runFixture('AA-01');
6426| 128 const splits = report.findings.filter((finding) => finding.category === 'SPLIT');
6427| 129 expect(splits).toHaveLength(1);
6428| 130 expect(splits[0]?.status).toBe('CONSISTENT');
6429| 131 expect(splits[0]?.symbol).toBe('SYNTH');
6430| 132 expect(splits[0]?.eventDate).toBe('2026-03-09');
6431| 133 });
6432| 135 it('a recorded split with no price jump yields exactly one CONFIRMED split finding', async () => {
6433| 136 const pricesText = [
6434| 137 'symbol,date,open,high,low,close,adj_close,volume,currency',
6435| 138 'SYNTH,2026-03-04,100,100,100,100,100,1000000,USD',
6436| 139 'SYNTH,2026-03-05,100,100,100,100,100,1000000,USD',
6437| 140 'SYNTH,2026-03-06,100,100,100,100,100,1000000,USD',
6438| 141 'SYNTH,2026-03-09,100,100,100,100,100,1000000,USD',
6439| 142 'SYNTH,2026-03-10,100,100,100,100,100,1000000,USD',
6440| 143 'SYNTH,2026-03-11,100,100,100,100,100,1000000,USD',
6441| 144 '',
6442| 145 ].join('\n');
6443| 146 const actionsText = [
6444| 147 'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
6445| 148 'SYNTH,2026-03-09,stock_split,,,2,1,synthetic-no-jump',
6446| 149 '',
6447| 150 ].join('\n');
6448| 151 const prices = parsePricesCsv(pricesText, 'prices.csv');
6449| 152 const actions = parseActionsCsv(actionsText, 'actions.csv');
6450| 153 const input: AuditInput = {
6451| 154 prices: prices.rows,
6452| 155 actions: actions.rows,
6453| 156 intraday: [],
6454| 157 manifest: [
6455| 158 await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode(pricesText), prices.rows.length),
6456| 159 await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode(actionsText), actions.rows.length),
6457| 160 ],
6458| 161 };
6459| 162 const { config } = await loadAuditFixture('AA-01');
6460| 163 const report = runAudit(input, config, [], { createdAt: CREATED_AT });
6461| 164 const splits = report.findings.filter((finding) => finding.category === 'SPLIT');
6462| 165 expect(splits).toHaveLength(1);
6463| 166 expect(splits[0]?.status).toBe('CONFIRMED_INCONSISTENCY');
6464| 167 expect(splits[0]?.code).toBe('SPLIT_FACTOR_MISMATCH');
6465| 168 expect(validateAuditReportShape(report)).toEqual([]);
6466| 169 });
6467| 170 });
6468| 172 describe('runAudit determinism and unknown handling', () => {
6469| 173 it('serializes byte-identically for identical input, config, and createdAt', async () => {
6470| 174 const first = serializeReport(await runFixture('AA-05'));
6471| 175 const second = serializeReport(await runFixture('AA-05'));
6472| 176 expect(second).toBe(first);
6473| 177 });
6474| 179 it('changing createdAt changes only the created_at line', async () => {
6475| 180 const { input, config, issues } = await loadAuditFixture('AA-05');
6476| 181 const a = serializeReport(runAudit(input, config, issues, { createdAt: CREATED_AT })).split('\n');
6477| 182 const b = serializeReport(
6478| 183 runAudit(input, config, issues, { createdAt: '2026-12-14T02:00:00.000Z' }),
6479| 184 ).split('\n');
6480| 185 expect(b).toHaveLength(a.length);
6481| 186 const differing = a.filter((line, index) => line !== b[index]);
6482| 187 expect(differing).toHaveLength(1);
6483| 188 expect(differing[0]).toContain('"created_at"');
6484| 189 });
6485| 191 it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
6486| 192 const report = await runFixture('AA-01', { priceBasis: 'UNKNOWN' });
6487| 193 const splits = report.findings.filter((finding) => finding.category === 'SPLIT');
6488| 194 expect(splits.length).toBeGreaterThan(0);
6489| 195 expect(splits.some((finding) => finding.status === 'CONSISTENT')).toBe(false);
6490| 196 expect(splits[0]?.status).toBe('INDETERMINATE');
6491| 197 });
6492| 199 it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
6493| 200 const report = await runFixture('AA-04', { adjCloseSemantics: 'UNKNOWN' });
6494| 201 const distributions = report.findings.filter((finding) => finding.category === 'DISTRIBUTION');
6495| 202 expect(distributions).toHaveLength(1);
6496| 203 expect(distributions[0]?.status).toBe('INDETERMINATE');
6497| 204 });
6498| 205 });
6499| 207 describe('validation finding assembly', () => {
6500| 208 it('maps ERROR and WARNING issues to findings anchored on real rows', async () => {
6501| 209 const { input, config } = await loadAuditFixture('AA-01');
6502| 210 const issues: ValidationIssue[] = [
6503| 211 {
6504| 212 code: 'DUPLICATE_DATE',
6505| 213 severity: 'ERROR',
6506| 214 message: 'Duplicate price row for SYNTH on 2026-03-06.',
6507| 215 file: 'prices.csv',
6508| 216 row: 4,
6509| 217 field: 'date',
6510| 218 },
6511| 219 {
6512| 220 code: 'MISSING_CURRENCY',
6513| 221 severity: 'WARNING',
6514| 222 message: 'The prices file declares no currency.',
6515| 223 file: 'prices.csv',
6516| 224 },
6517| 225 ];
6518| 226 const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
6519| 227 const validations = report.findings.filter((finding) => finding.category === 'VALIDATION');
6520| 228 expect(validations).toHaveLength(2);
6521| 230 const error = validations.find((finding) => finding.code === 'DUPLICATE_DATE');
6522| 231 expect(error?.status).toBe('CONFIRMED_INCONSISTENCY');
6523| 232 expect(error?.severity).toBe('HIGH');
6524| 233 expect(error?.supportingEvidence[0]?.formulaId).toBe('VALIDATION.DUPLICATE_DATE');
6525| 234 expect(error?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 4 }]);
6526| 235 expect(error?.eventDate).toBe('2026-03-06');
6527| 236 expect(error?.symbol).toBe('SYNTH');
6528| 238 const warning = validations.find((finding) => finding.code === 'MISSING_CURRENCY');
6529| 239 expect(warning?.status).toBe('SUSPECTED_ANOMALY');
6530| 240 expect(warning?.severity).toBe('LOW');
6531| 241 expect(warning?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 1 }]);
6532| 242 expect(warning?.supportingEvidence[0]?.explanation).toContain('header row');
6533| 244 expect(validateAuditReportShape(report)).toEqual([]);
6534| 245 expect(report.limitations.some((line) => line.includes('prices.csv') && line.includes('parsed'))).toBe(true);
6535| 246 });
6536| 248 it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
6537| 249 const { input, config } = await loadAuditFixture('AA-01');
6538| 250 const issues: ValidationIssue[] = [
6539| 251 { code: 'TOO_MANY_SYMBOLS', severity: 'ERROR', message: 'Received 21 symbols. The limit is 20.' },
6540| 252 ];
6541| 253 const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
6542| 254 const validations = report.findings.filter((finding) => finding.category === 'VALIDATION');
6543| 255 expect(validations).toHaveLength(1);
6544| 256 expect(validations[0]?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 1 }]);
6545| 257 expect(validateAuditReportShape(report)).toEqual([]);
6546| 258 });
6547| 260 it('severity mapping follows the four-state rule with the validation WARNING exception', () => {
6548| 261 expect(severityForStatus('CONFIRMED_INCONSISTENCY')).toBe('HIGH');
6549| 262 expect(severityForStatus('SUSPECTED_ANOMALY')).toBe('MEDIUM');
6550| 263 expect(severityForStatus('INDETERMINATE')).toBe('LOW');
6551| 264 expect(severityForStatus('CONSISTENT')).toBe('INFO');
6552| 265 expect(severityForStatus('SUSPECTED_ANOMALY', 'VALIDATION')).toBe('LOW');
6553| 266 });
6554| 267 });
6555| tests/unit/csv-parse.test.ts
6556| 1 import { readFileSync } from 'node:fs';
6557| 2 import { join } from 'node:path';
6558| 3 import { describe, expect, it } from 'vitest';
6559| 4 import {
6560| 5 parseActionsBytes,
6561| 6 parseActionsCsv,
6562| 7 parseIntradayCsv,
6563| 8 parsePricesBytes,
6564| 9 parsePricesCsv,
6565| 10 } from '../../src/io/csv';
6566| 12 const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume,currency';
6567| 13 const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref';
6568| 14 const INTRADAY_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
6569| 16 function codes(result: { issues: { code: string }[] }): string[] {
6570| 17 return result.issues.map((i) => i.code);
6571| 18 }
6572| 20 describe('prices parsing', () => {
6573| 21 it('parses a flat UTF-8 CSV with physical line numbers', () => {
6574| 22 const text = `${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\nSYNTH,2026-03-10,49.5,50.5,49,50,50,2000000,USD\n`;
6575| 23 const result = parsePricesCsv(text, 'prices.csv');
6576| 24 expect(result.issues.filter((i) => i.severity === 'ERROR')).toEqual([]);
6577| 25 expect(result.rows).toHaveLength(2);
6578| 26 expect(result.rows[0]?.sourceFile).toBe('prices.csv');
6579| 27 expect(result.rows[0]?.sourceRow).toBe(2);
6580| 28 expect(result.rows[1]?.sourceRow).toBe(3);
6581| 29 expect(result.rows[0]?.close.toString()).toBe('100');
6582| 30 expect(result.rows[0]?.volume).toBe(1000000n);
6583| 31 expect(result.dataRowCount).toBe(2);
6584| 32 });
6585| 34 it('handles CRLF, quoted commas and embedded newlines with correct line tracking', () => {
6586| 35 const text =
6587| 36 `${ACTION_HEADER}\r\n` +
6588| 37 `SYNTH,2026-03-10,stock_split,,,2,1,"note, with comma"\r\n` +
6589| 38 `SYNTH,2026-04-15,cash_dividend,2.00,USD,,,"line one\nline two"\r\n` +
6590| 39 `SYNTH,2026-05-01,cash_dividend,1.00,USD,,,plain\r\n`;
6591| 40 const result = parseActionsCsv(text, 'actions.csv');
6592| 41 expect(result.issues.filter((i) => i.severity === 'ERROR')).toEqual([]);
6593| 42 expect(result.rows).toHaveLength(3);
6594| 43 expect(result.rows[0]?.sourceRow).toBe(2);
6595| 44 expect(result.rows[0]?.sourceRef).toBe('note, with comma');
6596| 45 expect(result.rows[1]?.sourceRow).toBe(3);
6597| 46 expect(result.rows[2]?.sourceRow).toBe(5);
6598| 47 });
6599| 49 it('supports explicit column mapping and header aliases', () => {
6600| 50 const text = `Ticker,Date,Open,High,Low,Close,Adj Close,Volume,Currency\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\n`;
6601| 51 const result = parsePricesCsv(text, 'prices.csv');
6602| 52 expect(result.rows).toHaveLength(1);
6603| 53 expect(result.rows[0]?.adjClose?.toString()).toBe('98');
6604| 55 const mapped = parsePricesCsv(
6605| 56 `sym,d,o,h,l,c,v\nSYNTH,2026-03-09,99.5,101,98.5,100,1000000\n`,
6606| 57 'prices.csv',
6607| 58 { mapping: { symbol: 'sym', date: 'd', open: 'o', high: 'h', low: 'l', close: 'c', volume: 'v' } },
6608| 59 );
6609| 60 expect(mapped.rows).toHaveLength(1);
6610| 61 expect(mapped.rows[0]?.close.toString()).toBe('100');
6611| 62 });
6612| 64 it('uses defaultSymbol when the symbol column is absent, and errors without one', () => {
6613| 65 const text = `date,open,high,low,close,volume\n2026-03-09,99.5,101,98.5,100,1000000\n`;
6614| 66 expect(parsePricesCsv(text, 'p.csv', { defaultSymbol: 'SYNTH' }).rows[0]?.symbol).toBe('SYNTH');
6615| 67 const noSymbol = parsePricesCsv(text, 'p.csv');
6616| 68 expect(noSymbol.rows).toEqual([]);
6617| 69 expect(codes(noSymbol)).toContain('MISSING_SYMBOL');
6618| 70 });
6619| 72 it('rejects a missing required column', () => {
6620| 73 const result = parsePricesCsv(`symbol,date,open,high,low,volume\nSYNTH,2026-03-09,1,2,1,10\n`, 'p.csv');
6621| 74 expect(result.rows).toEqual([]);
6622| 75 expect(codes(result)).toContain('MISSING_REQUIRED_COLUMN');
6623| 76 });
6624| 78 it('rejects multi-layer headers', () => {
6625| 79 const text = `${PRICE_HEADER}\nsymbol,date,open,high,low,close,adj_close,volume,currency\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\n`;
6626| 80 const result = parsePricesCsv(text, 'p.csv');
6627| 81 expect(result.rows).toEqual([]);
6628| 82 expect(codes(result)).toContain('MULTI_LAYER_HEADER');
6629| 83 });
6630| 85 it('rejects ambiguous wide multi-ticker structure', () => {
6631| 86 const text = `date,AAPL_close,MSFT_close,AAPL_volume,MSFT_volume\n2026-03-09,100,200,10,20\n`;
6632| 87 const result = parsePricesCsv(text, 'p.csv');
6633| 88 expect(result.rows).toEqual([]);
6634| 89 expect(codes(result)).toContain('AMBIGUOUS_STRUCTURE');
6635| 90 });
6636| 92 it('warns on unknown columns without interpreting them', () => {
6637| 93 const text = `${PRICE_HEADER},vendor_score\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD,42\n`;
6638| 94 const result = parsePricesCsv(text, 'p.csv');
6639| 95 expect(result.rows).toHaveLength(1);
6640| 96 expect(result.issues.some((i) => i.code === 'UNKNOWN_COLUMN' && i.severity === 'WARNING')).toBe(true);
6641| 97 });
6642| 99 it('rejects silent-coercion candidates: grouped numbers, decimal volume, bad dates', () => {
6643| 100 const grouped = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,"1,000",98,1000000,USD\n`, 'p.csv');
6644| 101 expect(grouped.rows).toEqual([]);
6645| 102 expect(codes(grouped)).toContain('INVALID_NUMBER');
6646| 104 const decVol = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,100,98,100.5,USD\n`, 'p.csv');
6647| 105 expect(decVol.rows).toEqual([]);
6648| 106 expect(codes(decVol)).toContain('INVALID_VOLUME');
6649| 108 const negVol = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,100,98,-5,USD\n`, 'p.csv');
6650| 109 expect(negVol.rows).toEqual([]);
6651| 110 expect(codes(negVol)).toContain('INVALID_VOLUME');
6652| 112 const badDate = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-02-30,99.5,101,98.5,100,98,1000000,USD\n`, 'p.csv');
6653| 113 expect(badDate.rows).toEqual([]);
6654| 114 expect(codes(badDate)).toContain('INVALID_DATE');
6655| 115 });
6656| 117 it('rejects ragged rows and empty files', () => {
6657| 118 const ragged = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101\n`, 'p.csv');
6658| 119 expect(ragged.rows).toEqual([]);
6659| 120 expect(codes(ragged)).toContain('RAGGED_ROW');
6660| 121 expect(codes(parsePricesCsv('', 'p.csv'))).toContain('EMPTY_FILE');
6661| 122 });
6662| 124 it('rejects non-UTF-8 bytes and oversized files', () => {
6663| 125 const bad = parsePricesBytes(new Uint8Array([0xff, 0xfe, 0x41, 0x42]), 'p.csv');
6664| 126 expect(bad.rows).toEqual([]);
6665| 127 expect(codes(bad)).toContain('INVALID_UTF8');
6666| 129 const big = new Uint8Array(25 * 1024 * 1024 + 1).fill(0x61);
6667| 130 const tooBig = parsePricesBytes(big, 'p.csv');
6668| 131 expect(tooBig.rows).toEqual([]);
6669| 132 expect(codes(tooBig)).toContain('FILE_TOO_LARGE');
6670| 133 });
6671| 135 it('rejects more than 100,000 price rows', () => {
6672| 136 const lines = [PRICE_HEADER];
6673| 137 for (let i = 0; i < 100_001; i += 1) {
6674| 138 lines.push(`SYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD`);
6675| 139 }
6676| 140 const result = parsePricesCsv(lines.join('\n'), 'p.csv');
6677| 141 expect(result.rows).toEqual([]);
6678| 142 expect(codes(result)).toContain('TOO_MANY_ROWS');
6679| 143 });
6680| 144 });
6681| 146 describe('actions parsing', () => {
6682| 147 it('parses splits and cash distributions', () => {
6683| 148 const text = `${ACTION_HEADER}\nSYNTH,2026-03-10,stock_split,,,2,1,ref-a\nSYNTH,2026-04-15,cash_dividend,2.00,USD,,,ref-b\n`;
6684| 149 const result = parseActionsCsv(text, 'a.csv');
6685| 150 expect(result.rows).toHaveLength(2);
6686| 151 expect(result.rows[0]?.splitNum).toBe(2n);
6687| 152 expect(result.rows[0]?.splitDen).toBe(1n);
6688| 153 expect(result.rows[1]?.cashAmount?.toString()).toBe('2');
6689| 154 });
6690| 156 it('uses defaultSymbol when the symbol column is absent, and errors without one', () => {
6691| 157 const text = `ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref\n2026-03-10,stock_split,,,2,1,ref-a\n`;
6692| 158 const withDefault = parseActionsCsv(text, 'a.csv', { defaultSymbol: 'SYNTH' });
6693| 159 expect(withDefault.rows).toHaveLength(1);
6694| 160 expect(withDefault.rows[0]?.symbol).toBe('SYNTH');
6695| 161 const noSymbol = parseActionsCsv(text, 'a.csv');
6696| 162 expect(noSymbol.rows).toEqual([]);
6697| 163 expect(codes(noSymbol)).toContain('MISSING_SYMBOL');
6698| 164 const bytes = parseActionsBytes(new TextEncoder().encode(text), 'a.csv', { defaultSymbol: 'SYNTH' });
6699| 165 expect(bytes.rows).toHaveLength(1);
6700| 166 expect(bytes.rows[0]?.symbol).toBe('SYNTH');
6701| 167 });
6702| 169 it('rejects an empty symbol cell even when a default symbol is supplied', () => {
6703| 170 const text = `${ACTION_HEADER}\n,2026-03-10,stock_split,,,2,1,ref-a\n`;
6704| 171 const result = parseActionsCsv(text, 'a.csv', { defaultSymbol: 'SYNTH' });
6705| 172 expect(result.rows).toEqual([]);
6706| 173 expect(codes(result)).toContain('MISSING_SYMBOL');
6707| 174 });
6708| 176 it('rejects unknown action types instead of guessing', () => {
6709| 177 const result = parseActionsCsv(`${ACTION_HEADER}\nSYNTH,2026-03-10,spin_off,5,USD,,,x\n`, 'a.csv');
6710| 178 expect(result.rows).toEqual([]);
6711| 179 expect(codes(result)).toContain('UNKNOWN_ACTION_TYPE');
6712| 180 });
6713| 181 });
6714| 183 describe('intraday parsing', () => {
6715| 184 it('parses labelled bars with offsets', () => {
6716| 185 const text = `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00-04:00,regular,100,102,99,101,100000\n`;
6717| 186 const result = parseIntradayCsv(text, 'i.csv');
6718| 187 expect(result.rows).toHaveLength(1);
6719| 188 expect(result.rows[0]?.session).toBe('regular');
6720| 189 expect(result.rows[0]?.sessionDate).toBe('2026-03-10');
6721| 190 });
6722| 192 it('rejects timestamps without a UTC offset', () => {
6723| 193 const text = `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00,regular,100,102,99,101,100000\n`;
6724| 194 const result = parseIntradayCsv(text, 'i.csv');
6725| 195 expect(result.rows).toEqual([]);
6726| 196 expect(codes(result)).toContain('TIMESTAMP_MISSING_OFFSET');
6727| 197 });
6728| 199 it('rejects missing or invalid session labels without guessing', () => {
6729| 200 const missing = parseIntradayCsv(
6730| 201 `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00-04:00,,100,102,99,101,100000\n`,
6731| 202 'i.csv',
6732| 203 );
6733| 204 expect(missing.rows).toEqual([]);
6734| 205 expect(codes(missing)).toContain('SESSION_LABEL_MISSING');
6735| 207 const invalid = parseIntradayCsv(
6736| 208 `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00-04:00,extended,100,102,99,101,100000\n`,
6737| 209 'i.csv',
6738| 210 );
6739| 211 expect(invalid.rows).toEqual([]);
6740| 212 expect(codes(invalid)).toContain('INVALID_SESSION_LABEL');
6741| 213 });
6742| 215 it('rejects an intraday file without session_date/timestamp/session columns', () => {
6743| 216 const result = parseIntradayCsv(`symbol,open,high,low,close,volume\nSYNTH,100,102,99,101,100000\n`, 'i.csv');
6744| 217 expect(result.rows).toEqual([]);
6745| 218 expect(codes(result)).toContain('MISSING_REQUIRED_COLUMN');
6746| 219 });
6747| 220 });
6748| 222 describe('fixture integration', () => {
6749| 223 it('parses the AA-01 and AA-07 fixtures with full traceability', () => {
6750| 224 const dir = join(process.cwd(), 'tests', 'fixtures', 'AA-01');
6751| 225 const prices = parsePricesCsv(readFileSync(join(dir, 'prices.csv'), 'utf8'), 'prices.csv');
6752| 226 expect(prices.rows).toHaveLength(6);
6753| 227 expect(prices.rows.map((r) => r.sourceRow)).toEqual([2, 3, 4, 5, 6, 7]);
6754| 228 const actions = parseActionsCsv(readFileSync(join(dir, 'actions.csv'), 'utf8'), 'actions.csv');
6755| 229 expect(actions.rows).toHaveLength(1);
6756| 230 expect(actions.rows[0]?.actionType).toBe('stock_split');
6757| 232 const dir7 = join(process.cwd(), 'tests', 'fixtures', 'AA-07');
6758| 233 const intraday = parseIntradayCsv(readFileSync(join(dir7, 'intraday.csv'), 'utf8'), 'intraday.csv');
6759| 234 expect(intraday.rows.map((r) => r.session)).toEqual(['pre', 'regular', 'regular', 'post']);
6760| 235 });
6761| 236 });
6762| tests/unit/decimal.test.ts
6763| 1 import Decimal from 'decimal.js';
6764| 2 import { describe, expect, it } from 'vitest';
6765| 3 import {
6766| 4 absoluteResidual,
6767| 5 decimalFromBigInt,
6768| 6 decimalToString,
6769| 7 logResidual,
6770| 8 medianDecimal,
6771| 9 ratioOrUndefined,
6772| 10 relativeResidual,
6773| 11 sumDecimals,
6774| 12 withinRelativeTolerance,
6775| 13 } from '../../src/core/decimal';
6776| 15 const d = (value: string) => new Decimal(value);
6777| 17 describe('decimal helpers (T005)', () => {
6778| 18 it('formats canonical strings matching the Python oracle decimal_text', () => {
6779| 19 expect(decimalToString(d('2.00'))).toBe('2');
6780| 20 expect(decimalToString(d('0.500'))).toBe('0.5');
6781| 21 expect(decimalToString(d('1.20'))).toBe('1.2');
6782| 22 expect(decimalToString(d('100'))).toBe('100');
6783| 23 expect(decimalToString(d('0'))).toBe('0');
6784| 24 expect(decimalToString(d('-0'))).toBe('0');
6785| 25 expect(decimalToString(d('0.9803921568627450980392156863'))).toBe('0.9803921568627450980392156863');
6786| 26 expect(decimalToString(d('0.00000001'))).toBe('0.00000001');
6787| 27 expect(decimalToString(d('2000000'))).toBe('2000000');
6788| 28 expect(decimalToString(d('-12.340'))).toBe('-12.34');
6789| 29 });
6790| 31 it('uses 28 significant digits like the oracle context', () => {
6791| 32 expect(decimalToString(d('1').div(d('3')))).toBe('0.3333333333333333333333333333');
6792| 33 expect(decimalToString(d('2').div(d('3')))).toBe('0.6666666666666666666666666667');
6793| 34 });
6794| 36 it('converts bigint exactly', () => {
6795| 37 expect(decimalToString(decimalFromBigInt(2000000n))).toBe('2000000');
6796| 38 expect(decimalToString(decimalFromBigInt(0n))).toBe('0');
6797| 39 expect(decimalToString(decimalFromBigInt(12345678901234567890n))).toBe('12345678901234567890');
6798| 40 });
6799| 42 it('computes medians for odd, even, single, and empty inputs', () => {
6800| 43 expect(decimalToString(medianDecimal([d('3'), d('1'), d('2')])!)).toBe('2');
6801| 44 expect(decimalToString(medianDecimal([d('1'), d('2'), d('3'), d('4')])!)).toBe('2.5');
6802| 45 expect(decimalToString(medianDecimal([d('7')])!)).toBe('7');
6803| 46 expect(decimalToString(medianDecimal([d('1000000'), d('1000001')])!)).toBe('1000000.5');
6804| 47 expect(medianDecimal([])).toBeUndefined();
6805| 48 });
6806| 50 it('computes absolute and relative residuals without binary floats', () => {
6807| 51 expect(decimalToString(absoluteResidual(d('0.958'), d('0.988')))).toBe('0.03');
6808| 52 expect(decimalToString(relativeResidual(d('110'), d('100')))).toBe('0.1');
6809| 53 expect(decimalToString(relativeResidual(d('90'), d('100')))).toBe('0.1');
6810| 54 expect(decimalToString(relativeResidual(d('0'), d('0')))).toBe('0');
6811| 55 expect(relativeResidual(d('5'), d('0')).isFinite()).toBe(false);
6812| 56 });
6813| 58 it('marks tolerance support inclusively at the boundary', () => {
6814| 59 expect(withinRelativeTolerance(d('108'), d('100'), 8)).toBe(true);
6815| 60 expect(withinRelativeTolerance(d('92'), d('100'), 8)).toBe(true);
6816| 61 expect(withinRelativeTolerance(d('108.01'), d('100'), 8)).toBe(false);
6817| 62 expect(withinRelativeTolerance(d('100.1'), d('100'), 0.1)).toBe(true);
6818| 63 expect(withinRelativeTolerance(d('100.11'), d('100'), 0.1)).toBe(false);
6819| 64 expect(withinRelativeTolerance(d('100'), d('100'), 0)).toBe(true);
6820| 65 expect(withinRelativeTolerance(d('100.0001'), d('100'), 0)).toBe(false);
6821| 66 });
6822| 68 it('computes log residuals for candidate matching', () => {
6823| 69 expect(decimalToString(logResidual(d('2'), d('2')))).toBe('0');
6824| 70 expect(logResidual(d('4'), d('2')).eq(logResidual(d('2'), d('4')))).toBe(true);
6825| 71 expect(logResidual(d('2.1'), d('2')).lt(logResidual(d('3'), d('2')))).toBe(true);
6826| 72 expect(logResidual(d('0'), d('2')).isFinite()).toBe(false);
6827| 73 expect(logResidual(d('2'), d('-1')).isFinite()).toBe(false);
6828| 74 });
6829| 76 it('guards division by zero and sums decimals', () => {
6830| 77 expect(ratioOrUndefined(d('1'), d('0'))).toBeUndefined();
6831| 78 expect(decimalToString(ratioOrUndefined(d('1'), d('4'))!)).toBe('0.25');
6832| 79 expect(decimalToString(sumDecimals([d('0.1'), d('0.2')]))).toBe('0.3');
6833| 80 expect(decimalToString(sumDecimals([]))).toBe('0');
6834| 81 });
6835| 82 });
6836| tests/unit/fixture-helpers.ts
6837| 1 import { execFileSync } from 'node:child_process';
6838| 2 import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
6839| 3 import { tmpdir } from 'node:os';
6840| 4 import { join } from 'node:path';
6841| 5 import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
6842| 6 import type { AuditConfig, CorporateAction, IntradayBar, PriceRow } from '../../src/core/types';
6843| 8 const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');
6844| 10 export interface LoadedFixture {
6845| 11 id: string;
6846| 12 prices: PriceRow[];
6847| 13 actions: CorporateAction[];
6848| 14 intraday: IntradayBar[];
6849| 15 config: AuditConfig;
6850| 16 expected: Record<string, unknown>;
6851| 17 fixture: Record<string, unknown>;
6852| 18 }
6853| 20 function readFixtureFile(id: string, name: string): string {
6854| 21 return readFileSync(join(process.cwd(), 'tests', 'fixtures', id, name), 'utf8');
6855| 22 }
6856| 24 export function loadFixture(id: string): LoadedFixture {
6857| 25 const fixture = JSON.parse(readFixtureFile(id, 'fixture.json')) as Record<string, unknown>;
6858| 26 const expected = JSON.parse(readFixtureFile(id, 'expected.json')) as Record<string, unknown>;
6859| 27 const prices = parsePricesCsv(readFixtureFile(id, 'prices.csv'), 'prices.csv');
6860| 28 const actions = parseActionsCsv(readFixtureFile(id, 'actions.csv'), 'actions.csv');
6861| 29 let intraday: IntradayBar[] = [];
6862| 30 try {
6863| 31 const parsed = parseIntradayCsv(readFixtureFile(id, 'intraday.csv'), 'intraday.csv');
6864| 32 intraday = parsed.rows;
6865| 33 } catch {
6866| 34 intraday = [];
6867| 35 }
6868| 36 for (const result of [prices, actions]) {
6869| 37 const errors = result.issues.filter((issue) => issue.severity === 'ERROR');
6870| 38 if (errors.length > 0) throw new Error(`${id} fixture parse errors: ${JSON.stringify(errors)}`);
6871| 39 }
6872| 40 return {
6873| 41 id,
6874| 42 prices: prices.rows,
6875| 43 actions: actions.rows,
6876| 44 intraday,
6877| 45 config: fixture.config as AuditConfig,
6878| 46 expected,
6879| 47 fixture,
6880| 48 };
6881| 49 }
6882| 51 export function runOracle(fixtureDir: string): Record<string, unknown> {
6883| 52 const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encoding: 'utf8' });
6884| 53 return JSON.parse(stdout) as Record<string, unknown>;
6885| 54 }
6886| 56 /** Writes ad-hoc CSVs to a temp fixture directory and runs the Python oracle on them. */
6887| 57 export function runOracleOnCsvs(files: Record<string, string>): Record<string, unknown> {
6888| 58 const dir = mkdtempSync(join(tmpdir(), 'actionaudit-oracle-'));
6889| 59 try {
6890| 60 for (const [name, content] of Object.entries(files)) {
6891| 61 writeFileSync(join(dir, name), content);
6892| 62 }
6893| 63 return runOracle(dir);
6894| 64 } finally {
6895| 65 rmSync(dir, { recursive: true, force: true });
6896| 66 }
6897| 67 }
6898| 
6899| exec
6900| /bin/bash -lc 'for f in tests/unit/{distribution-audit,session-audit,oracle-parity}.test.ts; do echo $f; git show HEAD:$f | awk '"'NF{ sub(/"'^ +/,""); print NR,$0 }'"'; done" in /home/hatch/workspace/p048-establishment-t013
6901|  succeeded in 333ms:
6902| tests/unit/distribution-audit.test.ts
6903| 1 import Decimal from 'decimal.js';
6904| 2 import { describe, expect, it } from 'vitest';
6905| 3 import { decimalToString } from '../../src/core/decimal';
6906| 4 import {
6907| 5 checkDistributionEvents,
6908| 6 type DistributionCheck,
6909| 7 type DistributionInterpretationKind,
6910| 8 } from '../../src/core/distribution-audit';
6911| 9 import {
6912| 10 DEFAULT_AUDIT_CONFIG,
6913| 11 type AuditConfig,
6914| 12 type CorporateAction,
6915| 13 type PriceRow,
6916| 14 } from '../../src/core/types';
6917| 15 import { loadFixture, runOracleOnCsvs } from './fixture-helpers';
6918| 17 const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));
6919| 19 function interpretation(check: DistributionCheck, kind: DistributionInterpretationKind) {
6920| 20 return check.interpretations.find((item) => item.kind === kind)!;
6921| 21 }
6922| 23 function priceRow(
6923| 24 date: string, close: string, adjClose: string | undefined, sourceRow: number,
6924| 25 currency = 'USD',
6925| 26 ): PriceRow {
6926| 27 const c = new Decimal(close);
6927| 28 return {
6928| 29 symbol: 'SYNTH', date, open: c, high: c, low: c, close: c,
6929| 30 adjClose: adjClose === undefined ? undefined : new Decimal(adjClose),
6930| 31 volume: 1000000n, currency, sourceFile: 'prices.csv', sourceRow,
6931| 32 };
6932| 33 }
6933| 35 function cashAction(
6934| 36 exDate: string,
6935| 37 actionType: CorporateAction['actionType'],
6936| 38 amount: string,
6937| 39 sourceRow: number,
6938| 40 currency = 'USD',
6939| 41 ): CorporateAction {
6940| 42 return {
6941| 43 symbol: 'SYNTH', exDate, actionType, cashAmount: new Decimal(amount), currency,
6942| 44 sourceFile: 'actions.csv', sourceRow,
6943| 45 };
6944| 46 }
6945| 48 const TOTAL_RETURN_ORDINARY: AuditConfig = {
6946| 49 ...DEFAULT_AUDIT_CONFIG,
6947| 50 priceBasis: 'UNADJUSTED',
6948| 51 volumeBasis: 'UNADJUSTED',
6949| 52 adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
6950| 53 dividendsFieldSemantics: 'ORDINARY_ONLY',
6951| 54 };
6952| 56 describe('distribution checks against fixtures and oracle (T007)', () => {
6953| 57 it('AA-04: ordinary dividend matches the oracle and is CONSISTENT', () => {
6954| 58 const fixture = loadFixture('AA-04');
6955| 59 const checks = checkDistributionEvents(fixture.prices, fixture.actions, fixture.config);
6956| 60 expect(checks).toHaveLength(1);
6957| 61 const check = checks[0]!;
6958| 62 const expected = (fixture.expected as { distributions: Record<string, string>[] }).distributions[0]!;
6959| 63 expect(str(check.prevClose)).toBe(expected.prevClose);
6960| 64 expect(str(check.fPrev)).toBe(expected.fPrev);
6961| 65 expect(str(check.fEx)).toBe(expected.fEx);
6962| 66 expect(str(check.mObserved)).toBe(expected.mObserved);
6963| 67 expect(str(check.ordinaryAmount)).toBe(expected.ordinaryAmount);
6964| 68 expect(str(interpretation(check, 'ORDINARY_ONLY').theoreticalMultiplier)).toBe(expected.mOrdinary);
6965| 69 expect(str(interpretation(check, 'TOTAL').theoreticalMultiplier)).toBe(expected.mTotal);
6966| 70 expect(str(interpretation(check, 'DOUBLE_COUNT').theoreticalMultiplier)).toBe(expected.mDoubleCount);
6967| 71 expect(str(interpretation(check, 'UNKNOWN_COUNTED').theoreticalMultiplier)).toBe(expected.mUnknownCounted);
6968| 72 expect(str(interpretation(check, 'ORDINARY_ONLY').residual)).toBe(expected.residualOrdinary);
6969| 73 expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(true);
6970| 74 expect(check.conclusion).toBe('CONSISTENT');
6971| 75 expect(check.prevRowRef).toEqual({ file: 'prices.csv', row: 3 });
6972| 76 expect(check.exRowRef).toEqual({ file: 'prices.csv', row: 4 });
6973| 77 expect(check.supportingEvidence.length).toBeGreaterThan(0);
6974| 78 expect(check.counterEvidence.length).toBeGreaterThan(0);
6975| 79 expect(check.alternatives.length).toBeGreaterThan(0);
6976| 80 expect(check.missingEvidence.length).toBeGreaterThan(0);
6977| 81 });
6978| 83 it('AA-05: capital-gain ambiguity stays INDETERMINATE under UNKNOWN semantics', () => {
6979| 84 const fixture = loadFixture('AA-05');
6980| 85 const check = checkDistributionEvents(fixture.prices, fixture.actions, fixture.config)[0]!;
6981| 86 const expected = (fixture.expected as { distributions: Record<string, string>[] }).distributions[0]!;
6982| 87 expect(str(check.mObserved)).toBe(expected.mObserved);
6983| 88 expect(str(check.capitalGainAmount)).toBe(expected.capitalGainAmount);
6984| 89 expect(str(interpretation(check, 'ORDINARY_ONLY').residual)).toBe(expected.residualOrdinary);
6985| 90 expect(str(interpretation(check, 'TOTAL').residual)).toBe(expected.residualTotal);
6986| 91 expect(str(interpretation(check, 'DOUBLE_COUNT').residual)).toBe(expected.residualDoubleCount);
6987| 92 expect(interpretation(check, 'TOTAL').matches).toBe(true);
6988| 93 expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(false);
6989| 94 expect(interpretation(check, 'DOUBLE_COUNT').matches).toBe(false);
6990| 95 expect(check.conclusion).toBe('INDETERMINATE');
6991| 96 expect(check.conditionalNote).toMatch(/total/i);
6992| 97 });
6993| 99 it('AA-05 data is CONSISTENT under ORDINARY_ONLY: the field semantics do not narrow the total-return expectation', () => {
6994| 100 const fixture = loadFixture('AA-05');
6995| 101 const check = checkDistributionEvents(fixture.prices, fixture.actions, {
6996| 102 ...fixture.config, dividendsFieldSemantics: 'ORDINARY_ONLY',
6997| 103 })[0]!;
6998| 104 // Book §6.3: ORDINARY_ONLY declares the Dividends field content, not the
6999| 105 // adjustment scope. Under TOTAL_RETURN_ADJUSTED the expected multiplier
7000| 106 // counts the total distribution once, and AA-05 observed matches it.
7001| 107 expect(interpretation(check, 'TOTAL').matches).toBe(true);
7002| 108 expect(check.conclusion).toBe('CONSISTENT');
7003| 109 expect(check.code).toBeUndefined();
7004| 110 });
7005| 112 it('flags an unadjusted capital gain under both field-semantics declarations', () => {
7006| 113 const prices = [
7007| 114 priceRow('2026-06-12', '100', '98.8', 2),
7008| 115 priceRow('2026-06-15', '100', '100', 3),
7009| 116 ];
7010| 117 const actions = [
7011| 118 cashAction('2026-06-15', 'cash_dividend', '1.20', 2),
7012| 119 cashAction('2026-06-15', 'capital_gain_distribution', '3.00', 3),
7013| 120 ];
7014| 121 for (const dividendsFieldSemantics of ['ORDINARY_ONLY', 'INCLUDES_CAPITAL_GAINS'] as const) {
7015| 122 const check = checkDistributionEvents(prices, actions, {
7016| 123 ...TOTAL_RETURN_ORDINARY, dividendsFieldSemantics,
7017| 124 })[0]!;
7018| 125 expect(str(check.mObserved)).toBe('0.988');
7019| 126 expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(true);
7020| 127 expect(interpretation(check, 'TOTAL').matches).toBe(false);
7021| 128 expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
7022| 129 expect(check.code).toBe('CAPITAL_GAIN_NOT_ADJUSTED');
7023| 130 const entry = check.counterEvidence.find(
7024| 131 (item) => item.formulaId === 'DIST.CAPITAL_GAIN_NOT_ADJUSTED',
7025| 132 );
7026| 133 expect(entry).toBeDefined();
7027| 134 expect(entry!.observed).toBe('0.988');
7028| 135 expect(entry!.expected).toBe('0.958');
7029| 136 expect(entry!.rowRefs.length).toBeGreaterThan(0);
7030| 137 expect(entry!.explanation).toMatch(/capital-gain/i);
7031| 138 }
7032| 139 });
7033| 141 it('flags a double-counted capital gain under ORDINARY_ONLY as well', () => {
7034| 142 const prices = [
7035| 143 priceRow('2026-06-12', '100', '92.8', 2),
7036| 144 priceRow('2026-06-15', '100', '100', 3),
7037| 145 ];
7038| 146 const actions = [
7039| 147 cashAction('2026-06-15', 'cash_dividend', '1.20', 2),
7040| 148 cashAction('2026-06-15', 'capital_gain_distribution', '3.00', 3),
7041| 149 ];
7042| 150 const check = checkDistributionEvents(prices, actions, TOTAL_RETURN_ORDINARY)[0]!;
7043| 151 expect(str(check.mObserved)).toBe('0.928');
7044| 152 expect(interpretation(check, 'DOUBLE_COUNT').matches).toBe(true);
7045| 153 expect(interpretation(check, 'TOTAL').matches).toBe(false);
7046| 154 expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
7047| 155 expect(check.code).toBe('CAPITAL_GAIN_DOUBLE_COUNT');
7048| 156 });
7049| 158 it('treats a zero capital gain as ordinary equals total under INCLUDES_CAPITAL_GAINS', () => {
7050| 159 const fixture = loadFixture('AA-04');
7051| 160 const check = checkDistributionEvents(fixture.prices, fixture.actions, {
7052| 161 ...fixture.config, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
7053| 162 })[0]!;
7054| 163 expect(str(check.capitalGainAmount)).toBe('0');
7055| 164 expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(true);
7056| 165 expect(interpretation(check, 'TOTAL').matches).toBe(true);
7057| 166 expect(check.conclusion).toBe('CONSISTENT');
7058| 167 expect(check.code).toBeUndefined();
7059| 168 });
7060| 170 it('stays CONSISTENT when a tiny capital gain puts TOTAL and DOUBLE_COUNT both within tolerance', () => {
7061| 171 const prices = [
7062| 172 priceRow('2026-06-12', '100', '98.7', 2),
7063| 173 priceRow('2026-06-15', '100', '100', 3),
7064| 174 ];
7065| 175 const actions = [
7066| 176 cashAction('2026-06-15', 'cash_dividend', '1.20', 2),
7067| 177 cashAction('2026-06-15', 'capital_gain_distribution', '0.05', 3),
7068| 178 ];
7069| 179 for (const dividendsFieldSemantics of ['ORDINARY_ONLY', 'INCLUDES_CAPITAL_GAINS'] as const) {
7070| 180 const check = checkDistributionEvents(prices, actions, {
7071| 181 ...TOTAL_RETURN_ORDINARY, dividendsFieldSemantics,
7072| 182 })[0]!;
7073| 183 expect(str(check.mObserved)).toBe('0.987');
7074| 184 // Matching is pure tolerance: TOTAL (0.9875) and DOUBLE_COUNT (0.987)
7075| 185 // are both within 0.1% of the observation, so the total-return
7076| 186 // expectation is supported and no double-count verdict may fire.
7077| 187 expect(interpretation(check, 'TOTAL').matches).toBe(true);
7078| 188 expect(interpretation(check, 'DOUBLE_COUNT').matches).toBe(true);
7079| 189 expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(false);
7080| 190 expect(check.conclusion).toBe('CONSISTENT');
7081| 191 expect(check.code).toBeUndefined();
7082| 192 }
7083| 193 });
7084| 195 it('AA-05 data is CONSISTENT under INCLUDES_CAPITAL_GAINS counted once', () => {
7085| 196 const fixture = loadFixture('AA-05');
7086| 197 const check = checkDistributionEvents(fixture.prices, fixture.actions, {
7087| 198 ...fixture.config, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
7088| 199 })[0]!;
7089| 200 expect(check.conclusion).toBe('CONSISTENT');
7090| 201 expect(interpretation(check, 'DOUBLE_COUNT').matches).toBe(false);
7091| 202 });
7092| 204 it('flags a double-counted capital gain under INCLUDES_CAPITAL_GAINS', () => {
7093| 205 const prices = [
7094| 206 priceRow('2026-06-12', '100', '92.8', 2),
7095| 207 priceRow('2026-06-15', '100', '100', 3),
7096| 208 ];
7097| 209 const actions = [
7098| 210 cashAction('2026-06-15', 'cash_dividend', '1.20', 2),
7099| 211 cashAction('2026-06-15', 'capital_gain_distribution', '3.00', 3),
7100| 212 ];
7101| 213 const check = checkDistributionEvents(prices, actions, {
7102| 214 ...TOTAL_RETURN_ORDINARY, dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
7103| 215 })[0]!;
7104| 216 expect(str(check.mObserved)).toBe('0.928');
7105| 217 expect(interpretation(check, 'DOUBLE_COUNT').matches).toBe(true);
7106| 218 expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
7107| 219 expect(check.code).toBe('CAPITAL_GAIN_DOUBLE_COUNT');
7108| 220 expect(check.counterEvidence.map((item) => item.explanation).join(' ')).toMatch(/double/i);
7109| 221 });
7110| 223 it('AA-06: unknown distribution downgrades even when the counted interpretation matches', () => {
7111| 224 const fixture = loadFixture('AA-06');
7112| 225 const check = checkDistributionEvents(fixture.prices, fixture.actions, fixture.config)[0]!;
7113| 226 const expected = (fixture.expected as { distributions: Record<string, string>[] }).distributions[0]!;
7114| 227 expect(str(check.unknownAmount)).toBe(expected.unknownAmount);
7115| 228 expect(check.hasUnknownDistribution).toBe(true);
7116| 229 expect(interpretation(check, 'UNKNOWN_COUNTED').matches).toBe(true);
7117| 230 expect(check.conclusion).toBe('INDETERMINATE');
7118| 231 });
7119| 233 it('unknown semantics downgrade 100%: never CONSISTENT, never CONFIRMED', () => {
7120| 234 const fixture = loadFixture('AA-05');
7121| 235 const variants: AuditConfig[] = [
7122| 236 { ...fixture.config, adjCloseSemantics: 'UNKNOWN', dividendsFieldSemantics: 'ORDINARY_ONLY' },
7123| 237 { ...fixture.config, adjCloseSemantics: 'UNKNOWN', dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' },
7124| 238 { ...fixture.config, adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED', dividendsFieldSemantics: 'UNKNOWN' },
7125| 239 { ...fixture.config, adjCloseSemantics: 'PROVIDER_DEFINED', dividendsFieldSemantics: 'ORDINARY_ONLY' },
7126| 240 { ...fixture.config, adjCloseSemantics: 'PROVIDER_DEFINED', dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS' },
7127| 241 { ...fixture.config, adjCloseSemantics: 'PROVIDER_DEFINED', dividendsFieldSemantics: 'UNKNOWN' },
7128| 242 { ...fixture.config, adjCloseSemantics: 'UNKNOWN', dividendsFieldSemantics: 'UNKNOWN' },
7129| 243 ];
7130| 244 for (const config of variants) {
7131| 245 const check = checkDistributionEvents(fixture.prices, fixture.actions, config)[0]!;
7132| 246 expect(check.conclusion).toBe('INDETERMINATE');
7133| 247 expect(check.conditionalNote).toBeDefined();
7134| 248 }
7135| 249 });
7136| 251 it('confirms inconsistency when the observed multiplier violates the declared semantics', () => {
7137| 252 const prices = [
7138| 253 priceRow('2026-04-14', '100', '95', 2),
7139| 254 priceRow('2026-04-15', '100', '100', 3),
7140| 255 ];
7141| 256 const check = checkDistributionEvents(
7142| 257 prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2)], TOTAL_RETURN_ORDINARY,
7143| 258 )[0]!;
7144| 259 expect(interpretation(check, 'ORDINARY_ONLY').matches).toBe(false);
7145| 260 expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
7146| 261 });
7147| 262 });
7148| 264 describe('distribution downgrades and grouping (T007)', () => {
7149| 265 it('is INDETERMINATE when adjClose is missing', () => {
7150| 266 const prices = [
7151| 267 priceRow('2026-04-14', '100', undefined, 2),
7152| 268 priceRow('2026-04-15', '100', '100', 3),
7153| 269 ];
7154| 270 const check = checkDistributionEvents(
7155| 271 prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2)], TOTAL_RETURN_ORDINARY,
7156| 272 )[0]!;
7157| 273 expect(check.mObserved).toBeUndefined();
7158| 274 expect(check.conclusion).toBe('INDETERMINATE');
7159| 275 expect(check.missingEvidence.join(' ')).toMatch(/adj/i);
7160| 276 });
7161| 278 it('is INDETERMINATE when the previous close is missing', () => {
7162| 279 const prices = [priceRow('2026-04-15', '100', '100', 2)];
7163| 280 const check = checkDistributionEvents(
7164| 281 prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2)], TOTAL_RETURN_ORDINARY,
7165| 282 )[0]!;
7166| 283 expect(check.conclusion).toBe('INDETERMINATE');
7167| 284 expect(check.missingEvidence.join(' ')).toMatch(/previous|prior/i);
7168| 285 });
7169| 287 it('is INDETERMINATE on a currency conflict', () => {
7170| 288 const prices = [
7171| 289 priceRow('2026-04-14', '100', '98', 2),
7172| 290 priceRow('2026-04-15', '100', '100', 3),
7173| 291 ];
7174| 292 const check = checkDistributionEvents(
7175| 293 prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2, 'EUR')], TOTAL_RETURN_ORDINARY,
7176| 294 )[0]!;
7177| 295 expect(check.conclusion).toBe('INDETERMINATE');
7178| 296 expect(check.missingEvidence.join(' ')).toMatch(/currenc/i);
7179| 297 });
7180| 299 it('does not equate return of capital with an ordinary dividend', () => {
7181| 300 const prices = [
7182| 301 priceRow('2026-04-14', '100', '98', 2),
7183| 302 priceRow('2026-04-15', '100', '100', 3),
7184| 303 ];
7185| 304 const actions = [
7186| 305 cashAction('2026-04-15', 'cash_dividend', '2.00', 2),
7187| 306 cashAction('2026-04-15', 'return_of_capital', '1.00', 3),
7188| 307 ];
7189| 308 const check = checkDistributionEvents(prices, actions, TOTAL_RETURN_ORDINARY)[0]!;
7190| 309 expect(str(check.returnOfCapitalAmount)).toBe('1');
7191| 310 expect(str(interpretation(check, 'ORDINARY_ONLY').distributionAmount)).toBe('2');
7192| 311 expect(str(interpretation(check, 'TOTAL').distributionAmount)).toBe('2');
7193| 312 expect(check.conclusion).toBe('INDETERMINATE');
7194| 313 const text = [
7195| 314 ...check.supportingEvidence, ...check.counterEvidence,
7196| 315 ].map((item) => item.explanation).join(' ') + check.missingEvidence.join(' ');
7197| 316 expect(text).toMatch(/return of capital/i);
7198| 317 });
7199| 319 it('merges same-day distributions into one check', () => {
7200| 320 const prices = [
7201| 321 priceRow('2026-04-14', '100', '98', 2),
7202| 322 priceRow('2026-04-15', '100', '100', 3),
7203| 323 ];
7204| 324 const actions = [
7205| 325 cashAction('2026-04-15', 'cash_dividend', '1.00', 2),
7206| 326 cashAction('2026-04-15', 'cash_dividend', '1.00', 3),
7207| 327 ];
7208| 328 const checks = checkDistributionEvents(prices, actions, TOTAL_RETURN_ORDINARY);
7209| 329 expect(checks).toHaveLength(1);
7210| 330 expect(str(checks[0]!.ordinaryAmount)).toBe('2');
7211| 331 expect(checks[0]!.actionRefs).toHaveLength(2);
7212| 332 expect(checks[0]!.conclusion).toBe('CONSISTENT');
7213| 333 });
7214| 335 it('accumulates multipliers across ex-dates in line with the oracle', () => {
7215| 336 const pricesCsv = [
7216| 337 'symbol,date,open,high,low,close,adj_close,volume,currency',
7217| 338 'SYNTH,2026-04-13,100,100,100,100,98,1000000,USD',
7218| 339 'SYNTH,2026-04-14,100,100,100,100,98,1000000,USD',
7219| 340 'SYNTH,2026-04-15,100,100,100,100,100,1000000,USD',
7220| 341 'SYNTH,2026-04-16,100,100,100,100,97,1000000,USD',
7221| 342 'SYNTH,2026-04-17,100,100,100,100,100,1000000,USD',
7222| 343 '',
7223| 344 ].join('\n');
7224| 345 const actionsCsv = [
7225| 346 'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
7226| 347 'SYNTH,2026-04-15,cash_dividend,2.00,USD,,,multi',
7227| 348 'SYNTH,2026-04-17,cash_dividend,3.00,USD,,,multi',
7228| 349 '',
7229| 350 ].join('\n');
7230| 351 const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv }) as {
7231| 352 distributions: { mObserved: string; mOrdinary: string }[];
7232| 353 };
7233| 354 const prices = [
7234| 355 priceRow('2026-04-13', '100', '98', 2),
7235| 356 priceRow('2026-04-14', '100', '98', 3),
7236| 357 priceRow('2026-04-15', '100', '100', 4),
7237| 358 priceRow('2026-04-16', '100', '97', 5),
7238| 359 priceRow('2026-04-17', '100', '100', 6),
7239| 360 ];
7240| 361 const actions = [
7241| 362 cashAction('2026-04-15', 'cash_dividend', '2.00', 2),
7242| 363 cashAction('2026-04-17', 'cash_dividend', '3.00', 3),
7243| 364 ];
7244| 365 const checks = checkDistributionEvents(prices, actions, TOTAL_RETURN_ORDINARY);
7245| 366 expect(checks).toHaveLength(2);
7246| 367 expect(checks.map((check) => str(check.mObserved))).toEqual(
7247| 368 oracle.distributions.map((item) => item.mObserved),
7248| 369 );
7249| 370 const expectedCumulative = new Decimal(oracle.distributions[0]!.mObserved)
7250| 371 .mul(new Decimal(oracle.distributions[1]!.mObserved));
7251| 372 expect(str(checks[1]!.cumulativeObservedMultiplier)).toBe(decimalToString(expectedCumulative));
7252| 373 expect(str(interpretation(checks[1]!, 'ORDINARY_ONLY').cumulativeTheoreticalMultiplier))
7253| 374 .toBe(decimalToString(expectedCumulative));
7254| 375 expect(checks.map((check) => check.conclusion)).toEqual(['CONSISTENT', 'CONSISTENT']);
7255| 376 });
7256| 378 it('is deterministic across repeated runs', () => {
7257| 379 const fixture = loadFixture('AA-05');
7258| 380 const summarize = () =>
7259| 381 checkDistributionEvents(fixture.prices, fixture.actions, fixture.config).map((check) => ({
7260| 382 conclusion: check.conclusion,
7261| 383 mObserved: str(check.mObserved),
7262| 384 matches: check.interpretations.map((item) => item.matches),
7263| 385 }));
7264| 386 expect(summarize()).toEqual(summarize());
7265| 387 });
7266| 388 });
7267| tests/unit/session-audit.test.ts
7268| 1 import Decimal from 'decimal.js';
7269| 2 import { describe, expect, it } from 'vitest';
7270| 3 import { decimalToString } from '../../src/core/decimal';
7271| 4 import {
7272| 5 aggregateSessionBars,
7273| 6 checkSessions,
7274| 7 type SessionAggregate,
7275| 8 } from '../../src/core/session-audit';
7276| 9 import {
7277| 10 DEFAULT_AUDIT_CONFIG,
7278| 11 type IntradayBar,
7279| 12 type PriceRow,
7280| 13 type SessionLabel,
7281| 14 } from '../../src/core/types';
7282| 15 import { loadFixture } from './fixture-helpers';
7283| 17 const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));
7284| 19 function aggregateStrings(aggregate: SessionAggregate | undefined) {
7285| 20 if (aggregate === undefined) return undefined;
7286| 21 return {
7287| 22 open: str(aggregate.open),
7288| 23 high: str(aggregate.high),
7289| 24 low: str(aggregate.low),
7290| 25 close: str(aggregate.close),
7291| 26 volume: aggregate.volume.toString(),
7292| 27 };
7293| 28 }
7294| 30 function bar(
7295| 31 timestamp: string,
7296| 32 session: SessionLabel,
7297| 33 open: string,
7298| 34 high: string,
7299| 35 low: string,
7300| 36 close: string,
7301| 37 volume: bigint,
7302| 38 sourceRow: number,
7303| 39 sessionDate = '2026-03-10',
7304| 40 ): IntradayBar {
7305| 41 return {
7306| 42 symbol: 'SYNTH',
7307| 43 sessionDate,
7308| 44 timestamp,
7309| 45 session,
7310| 46 open: new Decimal(open),
7311| 47 high: new Decimal(high),
7312| 48 low: new Decimal(low),
7313| 49 close: new Decimal(close),
7314| 50 volume,
7315| 51 sourceFile: 'intraday.csv',
7316| 52 sourceRow,
7317| 53 };
7318| 54 }
7319| 56 function dailyRow(
7320| 57 open: string, high: string, low: string, close: string, volume: bigint,
7321| 58 date = '2026-03-10', sourceRow = 2,
7322| 59 ): PriceRow {
7323| 60 return {
7324| 61 symbol: 'SYNTH', date,
7325| 62 open: new Decimal(open), high: new Decimal(high), low: new Decimal(low),
7326| 63 close: new Decimal(close), adjClose: new Decimal(close), volume,
7327| 64 currency: 'USD', sourceFile: 'prices.csv', sourceRow,
7328| 65 };
7329| 66 }
7330| 68 describe('session aggregation (T008)', () => {
7331| 69 it('aggregates first open, max high, min low, last close, summed volume in time order', () => {
7332| 70 const bars = [
7333| 71 bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
7334| 72 bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
7335| 73 ];
7336| 74 const aggregate = aggregateSessionBars(bars)!;
7337| 75 expect(aggregateStrings(aggregate)).toEqual({
7338| 76 open: '100', high: '103', low: '99', close: '102', volume: '150000',
7339| 77 });
7340| 78 expect(aggregate.rowRefs).toEqual([
7341| 79 { file: 'intraday.csv', row: 2 },
7342| 80 { file: 'intraday.csv', row: 3 },
7343| 81 ]);
7344| 82 expect(aggregateSessionBars([])).toBeUndefined();
7345| 83 });
7346| 85 it('orders bars by actual instant when UTC offsets differ', () => {
7347| 86 // 10:00+01:00 is 09:00Z, which precedes 09:30-04:00 (13:30Z) in time
7348| 87 // even though its string form sorts later.
7349| 88 const bars = [
7350| 89 bar('2026-03-10T09:30:00-04:00', 'regular', '200', '201', '199', '200', 10n, 3),
7351| 90 bar('2026-03-10T10:00:00+01:00', 'regular', '100', '101', '99', '100', 10n, 2),
7352| 91 ];
7353| 92 const aggregate = aggregateSessionBars(bars)!;
7354| 93 expect(str(aggregate.open)).toBe('100');
7355| 94 expect(str(aggregate.close)).toBe('200');
7356| 95 });
7357| 97 it('keeps file order for bars sharing an instant', () => {
7358| 98 const bars = [
7359| 99 bar('2026-03-10T09:30:00-04:00', 'regular', '100', '101', '99', '100', 10n, 2),
7360| 100 bar('2026-03-10T09:30:00-04:00', 'regular', '105', '106', '104', '105', 10n, 3),
7361| 101 ];
7362| 102 const aggregate = aggregateSessionBars(bars)!;
7363| 103 expect(str(aggregate.open)).toBe('100');
7364| 104 expect(str(aggregate.close)).toBe('105');
7365| 105 });
7366| 106 });
7367| 108 describe('session checks against fixtures and oracle (T008)', () => {
7368| 109 it('AA-07: regular-only matches daily while all-session differs -> contamination suspected', () => {
7369| 110 const fixture = loadFixture('AA-07');
7370| 111 const checks = checkSessions(fixture.prices, fixture.intraday, fixture.config);
7371| 112 expect(checks).toHaveLength(1);
7372| 113 const check = checks[0]!;
7373| 114 const expected = (fixture.expected as { sessions: Record<string, unknown>[] }).sessions[0]!;
7374| 115 expect(aggregateStrings(check.regularOnly)).toEqual(expected.regularOnly);
7375| 116 expect(aggregateStrings(check.allSessions)).toEqual(expected.allSessions);
7376| 117 expect(check.unknownBarCount).toBe(expected.unknownBarCount);
7377| 118 expect(check.regularMatchesDaily).toBe(true);
7378| 119 expect(check.allMatchesDaily).toBe(false);
7379| 120 expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
7380| 121 expect(check.category).toBe('SESSION');
7381| 122 expect(check.code).toBe('SESSION_CONTAMINATION_SUSPECTED');
7382| 123 expect(check.regularOnly!.rowRefs.map((ref) => ref.row)).toEqual([3, 4]);
7383| 124 expect(check.allSessions!.rowRefs.map((ref) => ref.row)).toEqual([2, 3, 4, 5]);
7384| 125 expect(check.dailyRowRef).toEqual({ file: 'prices.csv', row: 3 });
7385| 126 expect(check.supportingEvidence.length).toBeGreaterThan(0);
7386| 127 expect(check.counterEvidence.length).toBeGreaterThan(0);
7387| 128 expect(check.alternatives.length).toBeGreaterThan(0);
7388| 129 expect(check.missingEvidence.length).toBeGreaterThan(0);
7389| 130 });
7390| 132 it('AA-08: an unknown session label blocks any verified conclusion', () => {
7391| 133 const fixture = loadFixture('AA-08');
7392| 134 const check = checkSessions(fixture.prices, fixture.intraday, fixture.config)[0]!;
7393| 135 const expected = (fixture.expected as { sessions: Record<string, unknown>[] }).sessions[0]!;
7394| 136 expect(aggregateStrings(check.regularOnly)).toEqual(expected.regularOnly);
7395| 137 expect(check.unknownBarCount).toBe(1);
7396| 138 expect(check.unknownRowRefs).toEqual([{ file: 'intraday.csv', row: 3 }]);
7397| 139 expect(check.regularMatchesDaily).toBe(true);
7398| 140 expect(check.conclusion).toBe('INDETERMINATE');
7399| 141 expect(check.missingEvidence.join(' ')).toMatch(/unknown/i);
7400| 142 });
7401| 144 it('is CONSISTENT when both tracks match the daily bar within tolerance', () => {
7402| 145 const bars = [
7403| 146 bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
7404| 147 bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
7405| 148 ];
7406| 149 const check = checkSessions(
7407| 150 [dailyRow('100', '103', '99', '102', 150000n)], bars, DEFAULT_AUDIT_CONFIG,
7408| 151 )[0]!;
7409| 152 expect(check.regularMatchesDaily).toBe(true);
7410| 153 expect(check.allMatchesDaily).toBe(true);
7411| 154 expect(check.conclusion).toBe('CONSISTENT');
7412| 155 expect(check.code).toBeUndefined();
7413| 156 });
7414| 158 it('suspects contamination when the daily bar matches all-session but not regular-only', () => {
7415| 159 const bars = [
7416| 160 bar('2026-03-10T08:00:00-04:00', 'pre', '98', '99', '97', '98.5', 10000n, 2),
7417| 161 bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 3),
7418| 162 bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 4),
7419| 163 ];
7420| 164 const check = checkSessions(
7421| 165 [dailyRow('98', '103', '97', '102', 160000n)], bars, DEFAULT_AUDIT_CONFIG,
7422| 166 )[0]!;
7423| 167 expect(check.regularMatchesDaily).toBe(false);
7424| 168 expect(check.allMatchesDaily).toBe(true);
7425| 169 expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
7426| 170 expect(check.code).toBe('SESSION_CONTAMINATION_SUSPECTED');
7427| 171 });
7428| 173 it('confirms inconsistency when the daily bar matches neither track', () => {
7429| 174 const bars = [
7430| 175 bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
7431| 176 bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
7432| 177 ];
7433| 178 const check = checkSessions(
7434| 179 [dailyRow('100', '110', '99', '102', 150000n)], bars, DEFAULT_AUDIT_CONFIG,
7435| 180 )[0]!;
7436| 181 expect(check.regularMatchesDaily).toBe(false);
7437| 182 expect(check.allMatchesDaily).toBe(false);
7438| 183 expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
7439| 184 const highField = check.fieldComparisons.find((field) => field.field === 'high')!;
7440| 185 expect(highField.regularWithinTolerance).toBe(false);
7441| 186 expect(str(highField.dailyValue)).toBe('110');
7442| 187 });
7443| 189 it('downgrades when the daily bar is missing', () => {
7444| 190 const bars = [
7445| 191 bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
7446| 192 ];
7447| 193 const check = checkSessions([], bars, DEFAULT_AUDIT_CONFIG)[0]!;
7448| 194 expect(check.conclusion).toBe('INDETERMINATE');
7449| 195 expect(check.regularMatchesDaily).toBeUndefined();
7450| 196 expect(check.missingEvidence.join(' ')).toMatch(/daily/i);
7451| 197 });
7452| 199 it('downgrades when no regular-session bars exist', () => {
7453| 200 const bars = [
7454| 201 bar('2026-03-10T08:00:00-04:00', 'pre', '98', '99', '97', '98.5', 10000n, 2),
7455| 202 bar('2026-03-10T16:30:00-04:00', 'post', '102', '105', '101', '104', 20000n, 3),
7456| 203 ];
7457| 204 const check = checkSessions(
7458| 205 [dailyRow('100', '103', '99', '102', 150000n)], bars, DEFAULT_AUDIT_CONFIG,
7459| 206 )[0]!;
7460| 207 expect(check.regularOnly).toBeUndefined();
7461| 208 expect(check.conclusion).toBe('INDETERMINATE');
7462| 209 expect(check.missingEvidence.join(' ')).toMatch(/regular/i);
7463| 210 });
7464| 212 it('applies session tolerances: tiny deviations match, larger ones do not', () => {
7465| 213 const bars = [
7466| 214 bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
7467| 215 bar('2026-03-10T15:30:00-04:00', 'regular', '101', '103', '100', '102', 50000n, 3),
7468| 216 ];
7469| 217 const within = checkSessions(
7470| 218 [dailyRow('100', '103.05', '99', '102', 150500n)], bars, DEFAULT_AUDIT_CONFIG,
7471| 219 )[0]!;
7472| 220 expect(within.conclusion).toBe('CONSISTENT');
7473| 221 const beyond = checkSessions(
7474| 222 [dailyRow('100', '103.05', '99', '102', 152000n)], bars, DEFAULT_AUDIT_CONFIG,
7475| 223 )[0]!;
7476| 224 expect(beyond.conclusion).toBe('CONFIRMED_INCONSISTENCY');
7477| 225 });
7478| 227 it('is invariant to intraday input order', () => {
7479| 228 const fixture = loadFixture('AA-07');
7480| 229 const shuffled = [...fixture.intraday].reverse();
7481| 230 const summarize = (bars: IntradayBar[]) =>
7482| 231 checkSessions(fixture.prices, bars, fixture.config).map((check) => ({
7483| 232 conclusion: check.conclusion,
7484| 233 code: check.code,
7485| 234 regularOnly: aggregateStrings(check.regularOnly),
7486| 235 allSessions: aggregateStrings(check.allSessions),
7487| 236 regularRefs: check.regularOnly!.rowRefs,
7488| 237 allRefs: check.allSessions!.rowRefs,
7489| 238 }));
7490| 239 expect(summarize(shuffled)).toEqual(summarize(fixture.intraday));
7491| 240 });
7492| 242 it('groups by symbol and session date independently', () => {
7493| 243 const bars = [
7494| 244 bar('2026-03-10T09:30:00-04:00', 'regular', '100', '102', '99', '101', 100000n, 2),
7495| 245 bar('2026-03-11T09:30:00-04:00', 'regular', '50', '52', '49', '51', 20000n, 3, '2026-03-11'),
7496| 246 ];
7497| 247 const prices = [
7498| 248 dailyRow('100', '102', '99', '101', 100000n, '2026-03-10', 2),
7499| 249 dailyRow('50', '52', '49', '51', 20000n, '2026-03-11', 3),
7500| 250 ];
7501| 251 const checks = checkSessions(prices, bars, DEFAULT_AUDIT_CONFIG);
7502| 252 expect(checks.map((check) => check.sessionDate)).toEqual(['2026-03-10', '2026-03-11']);
7503| 253 expect(checks.map((check) => check.conclusion)).toEqual(['CONSISTENT', 'CONSISTENT']);
7504| 254 });
7505| 255 });
7506| tests/unit/oracle-parity.test.ts
7507| 1 import { execFileSync } from 'node:child_process';
7508| 2 import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
7509| 3 import { tmpdir } from 'node:os';
7510| 4 import { join } from 'node:path';
7511| 5 import { describe, expect, it } from 'vitest';
7512| 6 import { AUDIT_STATUSES } from '../../src/core/types';
7513| 8 const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
7514| 9 const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');
7515| 11 function runOracle(fixtureId: string): unknown {
7516| 12 const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
7517| 13 const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
7518| 14 return JSON.parse(stdout);
7519| 15 }
7520| 17 describe('independent Python oracle parity (T003)', () => {
7521| 18 it('ships exactly the eight frozen fixtures with hand-written expectations', () => {
7522| 19 for (const id of FIXTURE_IDS) {
7523| 20 const dir = join(process.cwd(), 'tests', 'fixtures', id);
7524| 21 expect(existsSync(join(dir, 'prices.csv')), `${id} prices.csv`).toBe(true);
7525| 22 expect(existsSync(join(dir, 'fixture.json')), `${id} fixture.json`).toBe(true);
7526| 23 expect(existsSync(join(dir, 'expected.json')), `${id} expected.json`).toBe(true);
7527| 24 const fixture = JSON.parse(readFileSync(join(dir, 'fixture.json'), 'utf8')) as {
7528| 25 expectedStatus: string;
7529| 26 derivation: string;
7530| 27 };
7531| 28 expect(AUDIT_STATUSES).toContain(fixture.expectedStatus);
7532| 29 expect(fixture.derivation.length).toBeGreaterThan(40);
7533| 30 }
7534| 31 });
7535| 33 for (const id of FIXTURE_IDS) {
7536| 34 it(`${id}: oracle output equals the hand-derived expected values`, () => {
7537| 35 const expected = JSON.parse(
7538| 36 readFileSync(join(process.cwd(), 'tests', 'fixtures', id, 'expected.json'), 'utf8'),
7539| 37 ) as unknown;
7540| 38 expect(runOracle(id)).toEqual(expected);
7541| 39 });
7542| 40 }
7543| 42 it('is deterministic: repeated oracle runs are byte-identical', () => {
7544| 43 const dir = join(process.cwd(), 'tests', 'fixtures', 'AA-05');
7545| 44 const first = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
7546| 45 const second = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
7547| 46 expect(second).toBe(first);
7548| 47 });
7549| 49 // Book §6.4: session Open/Close are the first/last bars in timestamp order,
7550| 50 // so the oracle must sort intraday bars by timestamp before aggregating.
7551| 51 function runOracleOnIntraday(intradayCsv: string): { sessions: unknown } {
7552| 52 const sourceDir = join(process.cwd(), 'tests', 'fixtures', 'AA-07');
7553| 53 const dir = mkdtempSync(join(tmpdir(), 'actionaudit-aa07-'));
7554| 54 try {
7555| 55 copyFileSync(join(sourceDir, 'prices.csv'), join(dir, 'prices.csv'));
7556| 56 copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.csv'));
7557| 57 writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
7558| 58 const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
7559| 59 return JSON.parse(stdout) as { sessions: unknown };
7560| 60 } finally {
7561| 61 rmSync(dir, { recursive: true, force: true });
7562| 62 }
7563| 63 }
7564| 65 function aa07ExpectedSessions(): unknown {
7565| 66 const expected = JSON.parse(
7566| 67 readFileSync(join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'expected.json'), 'utf8'),
7567| 68 ) as { sessions: unknown };
7568| 69 return expected.sessions;
7569| 70 }
7570| 72 it('aggregates AA-07 sessions by timestamp order when intraday rows are shuffled', () => {
7571| 73 const lines = readFileSync(
7572| 74 join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'intraday.csv'),
7573| 75 'utf8',
7574| 76 ).trim().split('\n');
7575| 77 const header = lines[0] ?? '';
7576| 78 // Reverse file order: post, regular 15:30, regular 09:30, pre. File-order
7577| 79 // aggregation would take the post bar's open and the pre bar's close.
7578| 80 const shuffled = [header, ...lines.slice(1).reverse()].join('\n') + '\n';
7579| 81 expect(runOracleOnIntraday(shuffled).sessions).toEqual(aa07ExpectedSessions());
7580| 82 });
7581| 84 it('orders bars by actual instant across differing UTC offsets', () => {
7582| 85 const lines = readFileSync(
7583| 86 join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'intraday.csv'),
7584| 87 'utf8',
7585| 88 ).trim().split('\n');
7586| 89 const header = lines[0] ?? '';
7587| 90 // Rewrite the pre bar 08:00-04:00 (12:00Z) as 10:00-02:00 (also 12:00Z).
7588| 91 // String order would place 09:30 before 10:00 and open allSessions at the
7589| 92 // regular bar; instant order keeps the pre bar first.
7590| 93 const rows = lines.slice(1).map((row) =>
7591| 94 row.replace('2026-03-10T08:00:00-04:00', '2026-03-10T10:00:00-02:00'),
7592| 95 );
7593| 96 const shuffled = [header, ...rows.reverse()].join('\n') + '\n';
7594| 97 expect(runOracleOnIntraday(shuffled).sessions).toEqual(aa07ExpectedSessions());
7595| 98 });
7596| 100 it('keeps file order for bars sharing the same instant', () => {
7597| 101 const header = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
7598| 102 const barA = 'SYNTH,2026-03-10,2026-03-10T09:30:00-04:00,regular,100,102,99,101,100000';
7599| 103 const barB = 'SYNTH,2026-03-10,2026-03-10T09:30:00-04:00,regular,101,103,100,102,50000';
7600| 104 const forward = runOracleOnIntraday(`${header}\n${barA}\n${barB}\n`) as {
7601| 105 sessions: { regularOnly: { open: string; close: string } }[];
7602| 106 };
7603| 107 expect(forward.sessions[0]?.regularOnly.open).toBe('100');
7604| 108 expect(forward.sessions[0]?.regularOnly.close).toBe('102');
7605| 109 const reversed = runOracleOnIntraday(`${header}\n${barB}\n${barA}\n`) as {
7606| 110 sessions: { regularOnly: { open: string; close: string } }[];
7607| 111 };
7608| 112 expect(reversed.sessions[0]?.regularOnly.open).toBe('101');
7609| 113 expect(reversed.sessions[0]?.regularOnly.close).toBe('101');
7610| 114 });
7611| 116 it('never confirms a split without an action record (AA-03 guard)', () => {
7612| 117 const fixture = JSON.parse(
7613| 118 readFileSync(join(process.cwd(), 'tests', 'fixtures', 'AA-03', 'fixture.json'), 'utf8'),
7614| 119 ) as { expectedStatus: string };
7615| 120 expect(fixture.expectedStatus).toBe('SUSPECTED_ANOMALY');
7616| 121 const oracle = runOracle('AA-03') as { jump: { hasSplitRecord: boolean } };
7617| 122 expect(oracle.jump.hasSplitRecord).toBe(false);
7618| 123 });
7619| 124 });
7620| 
7621| exec
7622| /bin/bash -lc 'for f in tests/unit/{split*,smoke,worker}.test.ts; do echo $f; git show HEAD:$f | awk '"'NF{ sub(/"'^ +/,""); print NR,$0 }'"'; done" in /home/hatch/workspace/p048-establishment-t013
7623|  succeeded in 233ms:
7624| tests/unit/split-audit.test.ts
7625| 1 import Decimal from 'decimal.js';
7626| 2 import { describe, expect, it } from 'vitest';
7627| 3 import { decimalToString } from '../../src/core/decimal';
7628| 4 import {
7629| 5 SPLIT_WINDOW_SIZE,
7630| 6 checkSplitEvent,
7631| 7 checkSplitEvents,
7632| 8 cumulativeSplitFactors,
7633| 9 priceWindows,
7634| 10 splitFactor,
7635| 11 } from '../../src/core/split-audit';
7636| 12 import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type PriceRow } from '../../src/core/types';
7637| 13 import { loadFixture, runOracleOnCsvs } from './fixture-helpers';
7638| 15 const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));
7639| 17 function priceRow(date: string, close: string, volume: bigint, sourceRow: number): PriceRow {
7640| 18 const c = new Decimal(close);
7641| 19 return {
7642| 20 symbol: 'SYNTH', date, open: c, high: c, low: c, close: c,
7643| 21 adjClose: c, volume, currency: 'USD', sourceFile: 'prices.csv', sourceRow,
7644| 22 };
7645| 23 }
7646| 25 const UNADJUSTED: AuditConfig = {
7647| 26 ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
7648| 27 };
7649| 29 describe('split factor math (T005)', () => {
7650| 30 it('computes rational factors for 2:1, 3:2, and reverse splits', () => {
7651| 31 const two = splitFactor(2n, 1n);
7652| 32 expect(str(two.ratio)).toBe('2');
7653| 33 expect(str(two.priceFactor)).toBe('0.5');
7654| 34 expect(str(two.volumeFactor)).toBe('2');
7655| 36 const threeTwo = splitFactor(3n, 2n);
7656| 37 expect(str(threeTwo.ratio)).toBe('1.5');
7657| 38 expect(str(threeTwo.priceFactor)).toBe('0.6666666666666666666666666667');
7658| 39 expect(str(threeTwo.volumeFactor)).toBe('1.5');
7659| 41 const reverse = splitFactor(1n, 5n);
7660| 42 expect(str(reverse.ratio)).toBe('0.2');
7661| 43 expect(str(reverse.priceFactor)).toBe('5');
7662| 44 expect(str(reverse.volumeFactor)).toBe('0.2');
7663| 45 });
7664| 47 it('keeps price and volume factors reciprocal within decimal precision', () => {
7665| 48 const pairs: [bigint, bigint][] = [
7666| 49 [2n, 1n], [3n, 1n], [3n, 2n], [4n, 3n], [1n, 5n], [7n, 3n], [20n, 1n], [1n, 20n],
7667| 50 ];
7668| 51 for (const [num, den] of pairs) {
7669| 52 const factor = splitFactor(num, den);
7670| 53 const product = factor.priceFactor.mul(factor.volumeFactor);
7671| 54 expect(product.minus(1).abs().lte(new Decimal('1e-27')), `${num}/${den}`).toBe(true);
7672| 55 }
7673| 56 const cumulative = cumulativeSplitFactors([splitFactor(2n, 1n), splitFactor(3n, 2n)]);
7674| 57 // Sequential 28-digit multiplication, matching the Python oracle exactly:
7675| 58 // 0.5 * 0.6666666666666666666666666667 rounds to ...334, not 1/3's ...333.
7676| 59 expect(str(cumulative.priceFactor)).toBe('0.3333333333333333333333333334');
7677| 60 expect(str(cumulative.volumeFactor)).toBe('3');
7678| 61 expect(cumulative.priceFactor.mul(cumulative.volumeFactor).minus(1).abs().lte(new Decimal('1e-27'))).toBe(true);
7679| 62 });
7680| 64 it('uses at most five trading days on each side of the window', () => {
7681| 65 expect(SPLIT_WINDOW_SIZE).toBe(5);
7682| 66 const rows = [
7683| 67 priceRow('2026-03-02', '999', 1n, 2),
7684| 68 priceRow('2026-03-03', '999', 1n, 3),
7685| 69 priceRow('2026-03-04', '100', 1000000n, 4),
7686| 70 priceRow('2026-03-05', '100', 1000000n, 5),
7687| 71 priceRow('2026-03-06', '100', 1000000n, 6),
7688| 72 priceRow('2026-03-07', '100', 1000000n, 7),
7689| 73 priceRow('2026-03-08', '100', 1000000n, 8),
7690| 74 priceRow('2026-03-09', '50', 2000000n, 9),
7691| 75 ];
7692| 76 const { pre, post } = priceWindows(rows, '2026-03-09');
7693| 77 expect(pre.map((row) => row.date)).toEqual([
7694| 78 '2026-03-04', '2026-03-05', '2026-03-06', '2026-03-07', '2026-03-08',
7695| 79 ]);
7696| 80 expect(post.map((row) => row.date)).toEqual(['2026-03-09']);
7697| 81 });
7698| 82 });
7699| 84 describe('split event checks against fixtures and oracle (T005)', () => {
7700| 85 it('AA-01: clean 2:1 split is CONSISTENT and matches the oracle', () => {
7701| 86 const fixture = loadFixture('AA-01');
7702| 87 const checks = checkSplitEvents(fixture.prices, fixture.actions, fixture.config);
7703| 88 expect(checks).toHaveLength(1);
7704| 89 const check = checks[0]!;
7705| 90 const expected = fixture.expected as {
7706| 91 splits: { ratio: string; priceFactor: string; volumeFactor: string }[];
7707| 92 splitWindow: Record<string, string>;
7708| 93 };
7709| 94 expect(str(check.factor.ratio)).toBe(expected.splits[0]!.ratio);
7710| 95 expect(str(check.factor.priceFactor)).toBe(expected.splits[0]!.priceFactor);
7711| 96 expect(str(check.factor.volumeFactor)).toBe(expected.splits[0]!.volumeFactor);
7712| 97 expect(str(check.preMedianClose)).toBe(expected.splitWindow.preMedianClose);
7713| 98 expect(str(check.postMedianClose)).toBe(expected.splitWindow.postMedianClose);
7714| 99 expect(str(check.price.observedRatio)).toBe(expected.splitWindow.priceRatio);
7715| 100 expect(str(check.volume.observedRatio)).toBe(expected.splitWindow.volumeRatio);
7716| 101 expect(str(check.expectedPostClose)).toBe(expected.splitWindow.expectedPostCloseUnadjusted);
7717| 102 expect(check.price.supported).toBe(true);
7718| 103 expect(check.volume.supported).toBe(true);
7719| 104 expect(check.conclusion).toBe('CONSISTENT');
7720| 105 expect(check.actionRef).toEqual({ file: 'actions.csv', row: 2 });
7721| 106 expect(check.preRowRefs.map((ref) => ref.row)).toEqual([2, 3, 4]);
7722| 107 expect(check.postRowRefs.map((ref) => ref.row)).toEqual([5, 6, 7]);
7723| 108 expect(check.supportingEvidence.length).toBeGreaterThan(0);
7724| 109 expect(check.alternatives.length).toBeGreaterThan(0);
7725| 110 expect(check.missingEvidence.length).toBeGreaterThan(0);
7726| 111 });
7727| 113 it('AA-02: split-adjusted history is CONSISTENT under the declared basis', () => {
7728| 114 const fixture = loadFixture('AA-02');
7729| 115 const check = checkSplitEvents(fixture.prices, fixture.actions, fixture.config)[0]!;
7730| 116 expect(str(check.price.expectedRatio)).toBe('1');
7731| 117 expect(str(check.price.observedRatio)).toBe('1');
7732| 118 expect(check.price.supported).toBe(true);
7733| 119 expect(check.volume.supported).toBe(true);
7734| 120 expect(check.conclusion).toBe('CONSISTENT');
7735| 122 // The same adjusted history contradicts an UNADJUSTED declaration.
7736| 123 const contradicted = checkSplitEvent(fixture.prices, fixture.actions[0]!, UNADJUSTED);
7737| 124 expect(contradicted.price.supported).toBe(false);
7738| 125 expect(contradicted.conclusion).toBe('CONFIRMED_INCONSISTENCY');
7739| 126 });
7740| 128 it('UNKNOWN price basis reports observed ratios but never CONSISTENT', () => {
7741| 129 const fixture = loadFixture('AA-01');
7742| 130 const check = checkSplitEvent(fixture.prices, fixture.actions[0]!, {
7743| 131 ...fixture.config, priceBasis: 'UNKNOWN',
7744| 132 });
7745| 133 expect(str(check.price.observedRatio)).toBe('2');
7746| 134 expect(check.price.expectedRatio).toBeUndefined();
7747| 135 expect(check.price.supported).toBeUndefined();
7748| 136 expect(check.conclusion).toBe('INDETERMINATE');
7749| 137 });
7750| 139 it('UNKNOWN volume basis never yields CONSISTENT even when price checks out', () => {
7751| 140 const fixture = loadFixture('AA-01');
7752| 141 const check = checkSplitEvent(fixture.prices, fixture.actions[0]!, {
7753| 142 ...fixture.config, volumeBasis: 'UNKNOWN',
7754| 143 });
7755| 144 expect(check.price.supported).toBe(true);
7756| 145 expect(check.volume.supported).toBeUndefined();
7757| 146 expect(check.conclusion).toBe('INDETERMINATE');
7758| 147 expect(check.missingEvidence.join(' ')).toMatch(/volume basis/i);
7759| 148 });
7760| 150 it('zero pre-split median volume downgrades to INDETERMINATE', () => {
7761| 151 const fixture = loadFixture('AA-01');
7762| 152 const zeroVolume = fixture.prices.map((row) =>
7763| 153 row.date < '2026-03-09' ? { ...row, volume: 0n } : row,
7764| 154 );
7765| 155 const check = checkSplitEvent(zeroVolume, fixture.actions[0]!, fixture.config);
7766| 156 expect(check.price.supported).toBe(true);
7767| 157 expect(check.volume.observedRatio).toBeUndefined();
7768| 158 expect(check.conclusion).toBe('INDETERMINATE');
7769| 159 });
7770| 161 it('confirms an inconsistency when the post-split price violates the factor', () => {
7771| 162 const fixture = loadFixture('AA-01');
7772| 163 const wrong = fixture.prices.map((row) =>
7773| 164 row.date >= '2026-03-09' ? { ...row, close: new Decimal('60') } : row,
7774| 165 );
7775| 166 const check = checkSplitEvent(wrong, fixture.actions[0]!, fixture.config);
7776| 167 expect(check.price.supported).toBe(false);
7777| 168 expect(check.conclusion).toBe('CONFIRMED_INCONSISTENCY');
7778| 169 expect(check.counterEvidence.length).toBeGreaterThan(0);
7779| 170 });
7780| 172 it('downgrades to SUSPECTED when only the weak volume evidence contradicts', () => {
7781| 173 const fixture = loadFixture('AA-01');
7782| 174 const flatVolume = fixture.prices.map((row) =>
7783| 175 row.date >= '2026-03-09' ? { ...row, volume: 1000000n } : row,
7784| 176 );
7785| 177 const check = checkSplitEvent(flatVolume, fixture.actions[0]!, fixture.config);
7786| 178 expect(check.price.supported).toBe(true);
7787| 179 expect(check.volume.supported).toBe(false);
7788| 180 expect(check.conclusion).toBe('SUSPECTED_ANOMALY');
7789| 181 });
7790| 183 it('is INDETERMINATE when the event has no post window', () => {
7791| 184 const fixture = loadFixture('AA-01');
7792| 185 const lateAction = { ...fixture.actions[0]!, exDate: '2026-04-01' };
7793| 186 const check = checkSplitEvent(fixture.prices, lateAction, fixture.config);
7794| 187 expect(check.conclusion).toBe('INDETERMINATE');
7795| 188 expect(check.missingEvidence.join(' ')).toMatch(/window|窗口/i);
7796| 189 });
7797| 191 it('matches oracle cumulative factors across multiple events', () => {
7798| 192 // Five rows per segment keep each event's 5-day window inside its own segment.
7799| 193 const segment = (dates: string[], close: string, volume: string) =>
7800| 194 dates.map((date) => `SYNTH,${date},${close},${close},${close},${close},${close},${volume},USD`);
7801| 195 const pricesCsv = [
7802| 196 'symbol,date,open,high,low,close,adj_close,volume,currency',
7803| 197 ...segment(['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06'], '120', '1000'),
7804| 198 ...segment(['2026-03-09', '2026-03-10', '2026-03-11', '2026-03-12', '2026-03-13'], '60', '2000'),
7805| 199 ...segment(['2026-03-16', '2026-03-17', '2026-03-18', '2026-03-19', '2026-03-20'], '40', '3000'),
7806| 200 '',
7807| 201 ].join('\n');
7808| 202 const actionsCsv = [
7809| 203 'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
7810| 204 'SYNTH,2026-03-09,stock_split,,,2,1,multi',
7811| 205 'SYNTH,2026-03-16,stock_split,,,3,2,multi',
7812| 206 '',
7813| 207 ].join('\n');
7814| 208 const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv }) as {
7815| 209 cumulativePriceFactor: string;
7816| 210 cumulativeVolumeFactor: string;
7817| 211 splits: { priceFactor: string; volumeFactor: string }[];
7818| 212 };
7819| 213 const cumulative = cumulativeSplitFactors([splitFactor(2n, 1n), splitFactor(3n, 2n)]);
7820| 214 expect(str(cumulative.priceFactor)).toBe(oracle.cumulativePriceFactor);
7821| 215 expect(str(cumulative.volumeFactor)).toBe(oracle.cumulativeVolumeFactor);
7822| 216 expect(str(splitFactor(3n, 2n).priceFactor)).toBe(oracle.splits[1]!.priceFactor);
7823| 218 const segmentRows = (dates: string[], close: string, volume: bigint, firstRow: number) =>
7824| 219 dates.map((date, index) => priceRow(date, close, volume, firstRow + index));
7825| 220 const rows = [
7826| 221 ...segmentRows(['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06'], '120', 1000n, 2),
7827| 222 ...segmentRows(['2026-03-09', '2026-03-10', '2026-03-11', '2026-03-12', '2026-03-13'], '60', 2000n, 7),
7828| 223 ...segmentRows(['2026-03-16', '2026-03-17', '2026-03-18', '2026-03-19', '2026-03-20'], '40', 3000n, 12),
7829| 224 ];
7830| 225 const actions = [
7831| 226 {
7832| 227 symbol: 'SYNTH', exDate: '2026-03-09', actionType: 'stock_split' as const,
7833| 228 splitNum: 2n, splitDen: 1n, sourceFile: 'actions.csv', sourceRow: 2,
7834| 229 },
7835| 230 {
7836| 231 symbol: 'SYNTH', exDate: '2026-03-16', actionType: 'stock_split' as const,
7837| 232 splitNum: 3n, splitDen: 2n, sourceFile: 'actions.csv', sourceRow: 3,
7838| 233 },
7839| 234 ];
7840| 235 const checks = checkSplitEvents(rows, actions, UNADJUSTED);
7841| 236 expect(checks.map((check) => check.conclusion)).toEqual(['CONSISTENT', 'CONSISTENT']);
7842| 237 });
7843| 239 it('matches the oracle on a reverse split', () => {
7844| 240 const pricesCsv = [
7845| 241 'symbol,date,open,high,low,close,adj_close,volume,currency',
7846| 242 'SYNTH,2026-03-02,10,10,10,10,10,5000,USD',
7847| 243 'SYNTH,2026-03-03,10,10,10,10,10,5000,USD',
7848| 244 'SYNTH,2026-03-04,50,50,50,50,50,1000,USD',
7849| 245 'SYNTH,2026-03-05,50,50,50,50,50,1000,USD',
7850| 246 '',
7851| 247 ].join('\n');
7852| 248 const actionsCsv = [
7853| 249 'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
7854| 250 'SYNTH,2026-03-04,reverse_split,,,1,5,reverse',
7855| 251 '',
7856| 252 ].join('\n');
7857| 253 const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv }) as {
7858| 254 splits: { ratio: string; priceFactor: string; volumeFactor: string }[];
7859| 255 splitWindow: { priceRatio: string; volumeRatio: string };
7860| 256 };
7861| 257 const factor = splitFactor(1n, 5n);
7862| 258 expect(str(factor.ratio)).toBe(oracle.splits[0]!.ratio);
7863| 259 expect(str(factor.priceFactor)).toBe(oracle.splits[0]!.priceFactor);
7864| 260 expect(str(factor.volumeFactor)).toBe(oracle.splits[0]!.volumeFactor);
7865| 262 const rows = [
7866| 263 priceRow('2026-03-02', '10', 5000n, 2),
7867| 264 priceRow('2026-03-03', '10', 5000n, 3),
7868| 265 priceRow('2026-03-04', '50', 1000n, 4),
7869| 266 priceRow('2026-03-05', '50', 1000n, 5),
7870| 267 ];
7871| 268 const check = checkSplitEvent(rows, {
7872| 269 symbol: 'SYNTH', exDate: '2026-03-04', actionType: 'reverse_split',
7873| 270 splitNum: 1n, splitDen: 5n, sourceFile: 'actions.csv', sourceRow: 2,
7874| 271 }, UNADJUSTED);
7875| 272 expect(str(check.price.observedRatio)).toBe(oracle.splitWindow.priceRatio);
7876| 273 expect(str(check.volume.observedRatio)).toBe(oracle.splitWindow.volumeRatio);
7877| 274 expect(check.conclusion).toBe('CONSISTENT');
7878| 275 });
7879| 277 it('is deterministic across repeated runs', () => {
7880| 278 const fixture = loadFixture('AA-01');
7881| 279 const summarize = () =>
7882| 280 checkSplitEvents(fixture.prices, fixture.actions, fixture.config).map((check) => ({
7883| 281 conclusion: check.conclusion,
7884| 282 priceRatio: str(check.price.observedRatio),
7885| 283 volumeRatio: str(check.volume.observedRatio),
7886| 284 preMedianClose: str(check.preMedianClose),
7887| 285 postMedianClose: str(check.postMedianClose),
7888| 286 }));
7889| 287 expect(summarize()).toEqual(summarize());
7890| 288 });
7891| 289 });
7892| tests/unit/split-hypothesis.test.ts
7893| 1 import Decimal from 'decimal.js';
7894| 2 import { describe, expect, it } from 'vitest';
7895| 3 import { decimalToString } from '../../src/core/decimal';
7896| 4 import {
7897| 5 detectSplitHypotheses,
7898| 6 selectSplitCandidate,
7899| 7 type SplitHypothesis,
7900| 8 } from '../../src/core/split-audit';
7901| 9 import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type PriceRow } from '../../src/core/types';
7902| 10 import { loadFixture } from './fixture-helpers';
7903| 12 const str = (value: Decimal | undefined) => (value === undefined ? undefined : decimalToString(value));
7904| 14 const UNADJUSTED: AuditConfig = {
7905| 15 ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
7906| 16 };
7907| 18 function priceRow(date: string, close: string, volume: bigint, sourceRow: number): PriceRow {
7908| 19 const c = new Decimal(close);
7909| 20 return {
7910| 21 symbol: 'SYNTH', date, open: c, high: c, low: c, close: c,
7911| 22 adjClose: c, volume, currency: 'USD', sourceFile: 'prices.csv', sourceRow,
7912| 23 };
7913| 24 }
7914| 26 function jumpRows(postClose: string, postVolume: bigint, preVolume = 1000000n): PriceRow[] {
7915| 27 return [
7916| 28 priceRow('2026-03-04', '100', preVolume, 2),
7917| 29 priceRow('2026-03-05', '100', preVolume, 3),
7918| 30 priceRow('2026-03-06', '100', preVolume, 4),
7919| 31 priceRow('2026-03-09', postClose, postVolume, 5),
7920| 32 priceRow('2026-03-10', postClose, postVolume, 6),
7921| 33 priceRow('2026-03-11', postClose, postVolume, 7),
7922| 34 ];
7923| 35 }
7924| 37 describe('split candidate selection (T006)', () => {
7925| 38 it('selects the frozen candidate with the smallest log residual', () => {
7926| 39 expect(str(selectSplitCandidate(new Decimal('2')).factor.ratio)).toBe('2');
7927| 40 expect(str(selectSplitCandidate(new Decimal('2.1')).factor.ratio)).toBe('2');
7928| 41 expect(str(selectSplitCandidate(new Decimal('3.9')).factor.ratio)).toBe('4');
7929| 42 expect(str(selectSplitCandidate(new Decimal('0.48')).factor.ratio)).toBe('0.5');
7930| 43 expect(str(selectSplitCandidate(new Decimal('0.21')).factor.ratio)).toBe('0.2');
7931| 44 expect(str(selectSplitCandidate(new Decimal('1.45')).factor.ratio)).toBe('2');
7932| 45 });
7933| 47 it('breaks exact log-residual ties by frozen candidate order', () => {
7934| 48 // Ratio 1 is equidistant in log space from 2 and 1/2; 2 comes first in the frozen set.
7935| 49 const selection = selectSplitCandidate(new Decimal('1'));
7936| 50 expect(str(selection.factor.ratio)).toBe('2');
7937| 51 expect(selection.factor.num).toBe(2n);
7938| 52 expect(selection.factor.den).toBe(1n);
7939| 53 });
7940| 55 it('is deterministic across repeated selections', () => {
7941| 56 const first = selectSplitCandidate(new Decimal('2.449489742783178'));
7942| 57 const second = selectSplitCandidate(new Decimal('2.449489742783178'));
7943| 58 expect(str(first.factor.ratio)).toBe(str(second.factor.ratio));
7944| 59 expect(str(first.logResidual)).toBe(str(second.logResidual));
7945| 60 });
7946| 61 });
7947| 63 describe('split-like hypotheses (T006)', () => {
7948| 64 it('AA-03: price shock without a record caps at SUSPECTED_ANOMALY with full counter-evidence', () => {
7949| 65 const fixture = loadFixture('AA-03');
7950| 66 const hypotheses = detectSplitHypotheses(fixture.prices, fixture.actions, fixture.config);
7951| 67 expect(hypotheses).toHaveLength(1);
7952| 68 const hypothesis = hypotheses[0]!;
7953| 69 const jump = (fixture.expected as { jump: Record<string, string> }).jump;
7954| 70 expect(hypothesis.eventDate).toBe(jump.toDate);
7955| 71 expect(hypothesis.fromDate).toBe(jump.fromDate);
7956| 72 expect(str(hypothesis.priceRatio)).toBe(jump.priceRatio);
7957| 73 expect(str(hypothesis.candidate.ratio)).toBe(jump.candidateRatio);
7958| 74 expect(str(hypothesis.volumeRatio)).toBe(jump.volumeRatio);
7959| 75 expect(hypothesis.hasActionRecord).toBe(false);
7960| 76 expect(hypothesis.conclusion).toBe('SUSPECTED_ANOMALY');
7961| 77 expect(hypothesis.volumeSupport).toBe('CONTRADICTS');
7962| 79 const counterText = hypothesis.counterEvidence.map((item) => item.explanation).join(' ');
7963| 80 expect(counterText).toMatch(/no (split )?action record|no corporate action record/i);
7964| 81 expect(counterText).toMatch(/volume/i);
7965| 82 const alternativesText = hypothesis.alternatives.join(' ');
7966| 83 expect(alternativesText).toMatch(/price shock/i);
7967| 84 expect(alternativesText).toMatch(/currency|unit/i);
7968| 85 expect(alternativesText).toMatch(/basis/i);
7969| 86 expect(hypothesis.supportingEvidence.length).toBeGreaterThan(0);
7970| 87 expect(hypothesis.missingEvidence.length).toBeGreaterThan(0);
7971| 88 for (const item of [...hypothesis.supportingEvidence, ...hypothesis.counterEvidence]) {
7972| 89 expect(item.rowRefs.length).toBeGreaterThan(0);
7973| 90 }
7974| 91 });
7975| 93 it('AA-01: a jump with a matching action record assembles recorded evidence', () => {
7976| 94 const fixture = loadFixture('AA-01');
7977| 95 const hypotheses = detectSplitHypotheses(fixture.prices, fixture.actions, fixture.config);
7978| 96 expect(hypotheses).toHaveLength(1);
7979| 97 const hypothesis = hypotheses[0]!;
7980| 98 expect(hypothesis.hasActionRecord).toBe(true);
7981| 99 expect(hypothesis.actionRef).toEqual({ file: 'actions.csv', row: 2 });
7982| 100 expect(hypothesis.conclusion).toBe('CONSISTENT');
7983| 101 expect(
7984| 102 hypothesis.supportingEvidence.some((item) => item.formulaId === 'SPLIT.ACTION_RECORD'),
7985| 103 ).toBe(true);
7986| 104 });
7987| 106 it('caps a volume-supported 4:1 shape at SUSPECTED without a record', () => {
7988| 107 const hypotheses = detectSplitHypotheses(jumpRows('25', 4000000n), [], UNADJUSTED);
7989| 108 expect(hypotheses).toHaveLength(1);
7990| 109 expect(str(hypotheses[0]!.candidate.ratio)).toBe('4');
7991| 110 expect(hypotheses[0]!.volumeSupport).toBe('SUPPORTS');
7992| 111 expect(hypotheses[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
7993| 112 });
7994| 114 it('detects a reverse-split shape without a record', () => {
7995| 115 const rows = jumpRows('500', 200000n);
7996| 116 const hypotheses = detectSplitHypotheses(rows, [], UNADJUSTED);
7997| 117 expect(hypotheses).toHaveLength(1);
7998| 118 expect(str(hypotheses[0]!.candidate.ratio)).toBe('0.2');
7999| 119 expect(hypotheses[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
8000| 120 });
8001| 122 it('downgrades to INDETERMINATE when volume data is zero', () => {
8002| 123 const hypotheses = detectSplitHypotheses(jumpRows('50', 2000000n, 0n), [], UNADJUSTED);
8003| 124 expect(hypotheses).toHaveLength(1);
8004| 125 expect(hypotheses[0]!.volumeSupport).toBe('MISSING');
8005| 126 expect(hypotheses[0]!.conclusion).toBe('INDETERMINATE');
8006| 127 expect(hypotheses[0]!.missingEvidence.join(' ')).toMatch(/volume/i);
8007| 128 });
8008| 130 it('notes an undeclared volume basis without confirming anything', () => {
8009| 131 const hypotheses = detectSplitHypotheses(jumpRows('50', 2000000n), [], {
8010| 132 ...UNADJUSTED, volumeBasis: 'UNKNOWN',
8011| 133 });
8012| 134 expect(hypotheses).toHaveLength(1);
8013| 135 expect(hypotheses[0]!.volumeSupport).toBe('UNDECLARED_BASIS');
8014| 136 expect(hypotheses[0]!.conclusion).toBe('SUSPECTED_ANOMALY');
8015| 137 expect(hypotheses[0]!.missingEvidence.join(' ')).toMatch(/volume basis/i);
8016| 138 });
8017| 140 it('confirms inconsistency only when a record exists and price contradicts it', () => {
8018| 141 const fixture = loadFixture('AA-01');
8019| 142 const wrong = fixture.prices.map((row) =>
8020| 143 row.date >= '2026-03-09' ? { ...row, close: new Decimal('60') } : row,
8021| 144 );
8022| 145 const hypotheses = detectSplitHypotheses(wrong, fixture.actions, fixture.config);
8023| 146 expect(hypotheses).toHaveLength(1);
8024| 147 expect(hypotheses[0]!.hasActionRecord).toBe(true);
8025| 148 expect(hypotheses[0]!.conclusion).toBe('CONFIRMED_INCONSISTENCY');
8026| 149 });
8027| 151 it('emits no hypothesis for flat prices or sub-tolerance moves', () => {
8028| 152 expect(detectSplitHypotheses(jumpRows('100', 1000000n), [], UNADJUSTED)).toHaveLength(0);
8029| 153 expect(detectSplitHypotheses(jumpRows('95', 1000000n), [], UNADJUSTED)).toHaveLength(0);
8030| 154 expect(detectSplitHypotheses(jumpRows('70', 1000000n), [], UNADJUSTED)).toHaveLength(0);
8031| 155 });
8032| 157 it('status matrix: no-record hypotheses never reach CONFIRMED or CONSISTENT', () => {
8033| 158 const cases: { rows: PriceRow[]; config: AuditConfig; expected: string }[] = [
8034| 159 { rows: jumpRows('50', 2000000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
8035| 160 { rows: jumpRows('50', 1050000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
8036| 161 { rows: jumpRows('50', 2000000n, 0n), config: UNADJUSTED, expected: 'INDETERMINATE' },
8037| 162 { rows: jumpRows('25', 4000000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
8038| 163 { rows: jumpRows('500', 200000n), config: UNADJUSTED, expected: 'SUSPECTED_ANOMALY' },
8039| 164 {
8040| 165 rows: jumpRows('50', 2000000n),
8041| 166 config: { ...UNADJUSTED, priceBasis: 'UNKNOWN' },
8042| 167 expected: 'SUSPECTED_ANOMALY',
8043| 168 },
8044| 169 {
8045| 170 rows: jumpRows('50', 2000000n),
8046| 171 config: { ...UNADJUSTED, priceBasis: 'SPLIT_ADJUSTED', volumeBasis: 'SPLIT_ADJUSTED' },
8047| 172 expected: 'SUSPECTED_ANOMALY',
8048| 173 },
8049| 174 ];
8050| 175 for (const { rows, config, expected } of cases) {
8051| 176 const hypotheses = detectSplitHypotheses(rows, [], config);
8052| 177 expect(hypotheses).toHaveLength(1);
8053| 178 expect(hypotheses[0]!.conclusion).toBe(expected);
8054| 179 expect(hypotheses[0]!.conclusion).not.toBe('CONFIRMED_INCONSISTENCY');
8055| 180 expect(hypotheses[0]!.conclusion).not.toBe('CONSISTENT');
8056| 181 }
8057| 182 });
8058| 183 });
8059| 185 // Fixed-seed perturbation sweep (Book §11): the generator lives in this test
8060| 186 // file and the seed is recorded here so the sweep is reproducible.
8061| 187 const PERTURBATION_SEED = 20261213;
8062| 189 function mulberry32(seed: number): () => number {
8063| 190 let state = seed >>> 0;
8064| 191 return () => {
8065| 192 state = (state + 0x6d2b79f5) >>> 0;
8066| 193 let t = state;
8067| 194 t = Math.imul(t ^ (t >>> 15), t | 1);
8068| 195 t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
8069| 196 return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
8070| 197 };
8071| 198 }
8072| 200 function perturbationCase(random: () => number): PriceRow[] {
8073| 201 const dates = Array.from({ length: 14 }, (_, index) =>
8074| 202 `2026-03-${String(2 + index).padStart(2, '0')}`,
8075| 203 );
8076| 204 const base = 80 + random() * 40;
8077| 205 const splitLike = random() < 0.5;
8078| 206 const factors = [2, 3, 4, 5, 10, 0.5, 0.25, 0.2];
8079| 207 const factor = factors[Math.floor(random() * factors.length)]!;
8080| 208 const volumeScales = random() < 0.5;
8081| 209 const rows: PriceRow[] = [];
8082| 210 let walk = base;
8083| 211 for (let index = 0; index < dates.length; index += 1) {
8084| 212 const post = index >= 7;
8085| 213 let close: number;
8086| 214 let volume: number;
8087| 215 if (splitLike) {
8088| 216 const level = post ? base / factor : base;
8089| 217 close = level * (1 + (random() - 0.5) * 0.02);
8090| 218 const preVolume = 1000000 * (0.9 + random() * 0.2);
8091| 219 volume = post && volumeScales ? preVolume * factor * (0.7 + random() * 0.6) : preVolume;
8092| 220 } else {
8093| 221 walk *= 1 + (random() - 0.5) * 0.06;
8094| 222 close = walk;
8095| 223 volume = 1000000 * (0.7 + random() * 0.6);
8096| 224 }
8097| 225 rows.push(priceRow(dates[index]!, close.toFixed(4), BigInt(Math.round(volume)), index + 2));
8098| 226 }
8099| 227 return rows;
8100| 228 }
8101| 230 describe('1000-case perturbation sweep (T006, seed 20261213)', () => {
8102| 231 it('never upgrades a no-record jump to CONFIRMED or CONSISTENT', () => {
8103| 232 const runSweep = (): SplitHypothesis[] => {
8104| 233 const random = mulberry32(PERTURBATION_SEED);
8105| 234 const all: SplitHypothesis[] = [];
8106| 235 for (let index = 0; index < 1000; index += 1) {
8107| 236 all.push(...detectSplitHypotheses(perturbationCase(random), [], UNADJUSTED));
8108| 237 }
8109| 238 return all;
8110| 239 };
8111| 240 const hypotheses = runSweep();
8112| 241 // Sanity: the sweep must actually produce split-like detections.
8113| 242 expect(hypotheses.length).toBeGreaterThan(300);
8114| 243 const confirmed = hypotheses.filter((item) => item.conclusion === 'CONFIRMED_INCONSISTENCY');
8115| 244 const consistent = hypotheses.filter((item) => item.conclusion === 'CONSISTENT');
8116| 245 expect(confirmed).toHaveLength(0);
8117| 246 expect(consistent).toHaveLength(0);
8118| 247 for (const hypothesis of hypotheses) {
8119| 248 expect(hypothesis.hasActionRecord).toBe(false);
8120| 249 expect(['SUSPECTED_ANOMALY', 'INDETERMINATE']).toContain(hypothesis.conclusion);
8121| 250 }
8122| 251 // Determinism: the same seed reproduces the same conclusions.
8123| 252 const rerun = runSweep();
8124| 253 expect(rerun.map((item) => `${item.eventDate}:${item.conclusion}`)).toEqual(
8125| 254 hypotheses.map((item) => `${item.eventDate}:${item.conclusion}`),
8126| 255 );
8127| 256 }, 60_000);
8128| 257 });
8129| tests/unit/smoke.test.ts
8130| 1 import { expect, it } from 'vitest';
8131| 2 import App from '../../src/ui/App';
8132| 4 it('exports App as a function', () => {
8133| 5 expect(typeof App).toBe('function');
8134| 6 });
8135| 8 it('adds two numbers', () => {
8136| 9 expect(2 + 2).toBe(4);
8137| 10 });
8138| tests/unit/worker.test.ts
8139| 1 import { readFileSync } from 'node:fs';
8140| 2 import { join } from 'node:path';
8141| 3 import { describe, expect, it } from 'vitest';
8142| 4 import { DEFAULT_AUDIT_CONFIG, validateAuditReportShape, type AuditConfig } from '../../src/core/types';
8143| 5 import { handleAuditRequest } from '../../src/worker/audit.worker';
8144| 6 import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
8145| 8 function fixtureBytes(id: string, name: string): ArrayBuffer {
8146| 9 const buffer = readFileSync(join(process.cwd(), 'tests', 'fixtures', id, name));
8147| 10 return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
8148| 11 }
8149| 13 const AA05_CONFIG: AuditConfig = {
8150| 14 ...DEFAULT_AUDIT_CONFIG,
8151| 15 priceBasis: 'UNADJUSTED',
8152| 16 volumeBasis: 'UNADJUSTED',
8153| 17 adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
8154| 18 dividendsFieldSemantics: 'UNKNOWN',
8155| 19 };
8156| 21 function auditRequest(requestId: string, files: Extract<WorkerRequest, { type: 'AUDIT' }>['files']): WorkerRequest {
8157| 22 return { type: 'AUDIT', requestId, files, config: { ...AA05_CONFIG } };
8158| 23 }
8159| 25 describe('audit worker handler', () => {
8160| 26 it('audits AA-05 bytes end to end with monotonic progress and a timeline', async () => {
8161| 27 const responses: WorkerResponse[] = [];
8162| 28 await handleAuditRequest(
8163| 29 auditRequest('w-aa05', [
8164| 30 { role: 'prices', fileName: 'prices.csv', bytes: fixtureBytes('AA-05', 'prices.csv') },
8165| 31 { role: 'actions', fileName: 'actions.csv', bytes: fixtureBytes('AA-05', 'actions.csv') },
8166| 32 ]),
8167| 33 (response) => responses.push(response),
8168| 34 );
8169| 36 const progress = responses.filter((r) => r.type === 'PROGRESS');
8170| 37 expect(progress.length).toBeGreaterThanOrEqual(3);
8171| 38 const percents = progress.map((r) => (r.type === 'PROGRESS' ? r.percent : -1));
8172| 39 expect(percents).toEqual([...percents].sort((a, b) => a - b));
8173| 40 expect(progress.every((r) => r.requestId === 'w-aa05')).toBe(true);
8174| 42 const result = responses.find((r) => r.type === 'RESULT');
8175| 43 if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
8176| 44 expect(validateAuditReportShape(result.report)).toEqual([]);
8177| 45 expect(result.report.inputManifest.map((entry) => entry.role)).toEqual(['prices', 'actions']);
8178| 46 expect(result.report.inputManifest[0]?.rowCount).toBe(4);
8179| 48 const distribution = result.report.findings.filter((f) => f.category === 'DISTRIBUTION');
8180| 49 expect(distribution.some((f) => f.status === 'INDETERMINATE' && f.eventDate === '2026-06-15')).toBe(true);
8181| 51 expect(result.timeline).toHaveLength(1);
8182| 52 const series = result.timeline[0];
8183| 53 expect(series?.symbol).toBe('SYNTH');
8184| 54 expect(series?.points).toHaveLength(4);
8185| 55 expect(series?.points.map((p) => p.date)).toEqual(['2026-06-11', '2026-06-12', '2026-06-15', '2026-06-16']);
8186| 56 expect(series?.points.map((p) => p.close)).toEqual(['100', '100', '100', '100']);
8187| 57 expect(series?.points.map((p) => p.adjClose)).toEqual(['95.8', '95.8', '100', '100']);
8188| 58 expect(series?.volumes.map((v) => v.volume)).toEqual(['1000000', '1000000', '1000000', '1000000']);
8189| 59 });
8190| 61 it('reports CANCELLED and no RESULT when cancellation is preset', async () => {
8191| 62 const responses: WorkerResponse[] = [];
8192| 63 const post = (response: WorkerResponse) => responses.push(response);
8193| 64 await handleAuditRequest({ type: 'CANCEL', requestId: 'w-cancel' }, post);
8194| 65 await handleAuditRequest(
8195| 66 auditRequest('w-cancel', [
8196| 67 { role: 'prices', fileName: 'prices.csv', bytes: fixtureBytes('AA-05', 'prices.csv') },
8197| 68 ]),
8198| 69 post,
8199| 70 );
8200| 71 expect(responses.some((r) => r.type === 'RESULT')).toBe(false);
8201| 72 expect(responses).toContainEqual(
8202| 73 expect.objectContaining({ type: 'ERROR', requestId: 'w-cancel', code: 'CANCELLED' }),
8203| 74 );
8204| 75 });
8205| 77 it('reports MISSING_PRICES when no prices file is supplied', async () => {
8206| 78 const responses: WorkerResponse[] = [];
8207| 79 await handleAuditRequest(
8208| 80 auditRequest('w-noprices', [
8209| 81 { role: 'actions', fileName: 'actions.csv', bytes: fixtureBytes('AA-05', 'actions.csv') },
8210| 82 ]),
8211| 83 (response) => responses.push(response),
8212| 84 );
8213| 85 expect(responses).toContainEqual(
8214| 86 expect.objectContaining({ type: 'ERROR', requestId: 'w-noprices', code: 'MISSING_PRICES' }),
8215| 87 );
8216| 88 expect(responses.some((r) => r.type === 'RESULT')).toBe(false);
8217| 89 });
8218| 91 it('survives non-UTF-8 prices bytes and returns a VALIDATION finding', async () => {
8219| 92 const responses: WorkerResponse[] = [];
8220| 93 const badBytes = new Uint8Array([0xff, 0xfe, 0x00, 0x61, 0x80, 0x81]).buffer as ArrayBuffer;
8221| 94 await handleAuditRequest(
8222| 95 auditRequest('w-badbytes', [{ role: 'prices', fileName: 'prices.csv', bytes: badBytes }]),
8223| 96 (response) => responses.push(response),
8224| 97 );
8225| 98 const result = responses.find((r) => r.type === 'RESULT');
8226| 99 if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
8227| 100 expect(validateAuditReportShape(result.report)).toEqual([]);
8228| 101 expect(result.report.findings.some((f) => f.category === 'VALIDATION' && f.code === 'INVALID_UTF8')).toBe(true);
8229| 102 expect(result.timeline).toEqual([]);
8230| 103 });
8231| 105 it('applies column mappings and a default symbol', async () => {
8232| 106 const csv = [
8233| 107 'Day,Open,High,Low,Close,Shares',
8234| 108 '2026-01-05,10,11,9,10,5000',
8235| 109 '2026-01-06,10,11,9,10,5000',
8236| 110 '',
8237| 111 ].join('\n');
8238| 112 const bytes = new TextEncoder().encode(csv).buffer as ArrayBuffer;
8239| 113 const responses: WorkerResponse[] = [];
8240| 114 await handleAuditRequest(
8241| 115 {
8242| 116 type: 'AUDIT',
8243| 117 requestId: 'w-mapping',
8244| 118 files: [{ role: 'prices', fileName: 'mapped.csv', bytes }],
8245| 119 mappings: { prices: { date: 'Day', volume: 'Shares' } },
8246| 120 defaultSymbol: 'MAPX',
8247| 121 config: { ...AA05_CONFIG },
8248| 122 },
8249| 123 (response) => responses.push(response),
8250| 124 );
8251| 125 const result = responses.find((r) => r.type === 'RESULT');
8252| 126 if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
8253| 127 expect(result.timeline[0]?.symbol).toBe('MAPX');
8254| 128 expect(result.timeline[0]?.points).toHaveLength(2);
8255| 129 });
8256| 130 });
8257| 
8258| exec
8259| /bin/bash -lc 'for f in tests/unit/{types-schema,validate,export}.test.ts; do echo $f; git show HEAD:$f | awk '"'NF{ sub(/"'^ +/,""); print NR,$0 }'"'; done" in /home/hatch/workspace/p048-establishment-t013
8260|  succeeded in 15ms:
8261| tests/unit/types-schema.test.ts
8262| 1 import { describe, expect, it } from 'vitest';
8263| 2 import Decimal from 'decimal.js';
8264| 3 import {
8265| 4 ACTION_TYPES,
8266| 5 ADJ_CLOSE_SEMANTICS,
8267| 6 AUDIT_STATUSES,
8268| 7 CANDIDATE_SPLIT_RATIOS,
8269| 8 DEFAULT_AUDIT_CONFIG,
8270| 9 DIVIDENDS_FIELD_SEMANTICS,
8271| 10 LIMITS,
8272| 11 PRICE_BASES,
8273| 12 REPORT_SCHEMA_VERSION,
8274| 13 SESSION_LABELS,
8275| 14 validateAuditConfigShape,
8276| 15 validateAuditReportShape,
8277| 16 type AuditReport,
8278| 17 type PriceRow,
8279| 18 } from '../../src/core/types';
8280| 19 import { isWorkerRequest, isWorkerResponse } from '../../src/worker/protocol';
8281| 21 describe('frozen enums (Book §6–§8)', () => {
8282| 22 it('exposes the four audit statuses verbatim', () => {
8283| 23 expect([...AUDIT_STATUSES].sort()).toEqual(
8284| 24 ['CONFIRMED_INCONSISTENCY', 'CONSISTENT', 'INDETERMINATE', 'SUSPECTED_ANOMALY'].sort(),
8285| 25 );
8286| 26 });
8287| 28 it('exposes the six action types verbatim', () => {
8288| 29 expect([...ACTION_TYPES].sort()).toEqual(
8289| 30 [
8290| 31 'capital_gain_distribution',
8291| 32 'cash_dividend',
8292| 33 'return_of_capital',
8293| 34 'reverse_split',
8294| 35 'stock_split',
8295| 36 'unknown_cash_distribution',
8296| 37 ].sort(),
8297| 38 );
8298| 39 });
8299| 41 it('exposes session labels and basis semantics verbatim', () => {
8300| 42 expect([...SESSION_LABELS].sort()).toEqual(['post', 'pre', 'regular', 'unknown'].sort());
8301| 43 expect([...PRICE_BASES].sort()).toEqual(['SPLIT_ADJUSTED', 'UNADJUSTED', 'UNKNOWN'].sort());
8302| 44 expect([...ADJ_CLOSE_SEMANTICS].sort()).toEqual(
8303| 45 ['PROVIDER_DEFINED', 'TOTAL_RETURN_ADJUSTED', 'UNKNOWN'].sort(),
8304| 46 );
8305| 47 expect([...DIVIDENDS_FIELD_SEMANTICS].sort()).toEqual(
8306| 48 ['INCLUDES_CAPITAL_GAINS', 'ORDINARY_ONLY', 'UNKNOWN'].sort(),
8307| 49 );
8308| 50 });
8309| 51 });
8310| 53 describe('frozen defaults and limits (Plan §4.1–§4.2)', () => {
8311| 54 it('defaults tolerances to 8 / 45 / 0.1 / 0.5 percent', () => {
8312| 55 expect(DEFAULT_AUDIT_CONFIG.priceTolerancePct).toBe(8);
8313| 56 expect(DEFAULT_AUDIT_CONFIG.volumeSupportTolerancePct).toBe(45);
8314| 57 expect(DEFAULT_AUDIT_CONFIG.sessionPriceTolerancePct).toBe(0.1);
8315| 58 expect(DEFAULT_AUDIT_CONFIG.sessionVolumeTolerancePct).toBe(0.5);
8316| 59 });
8317| 61 it('defaults every basis/semantics to UNKNOWN (never guessed)', () => {
8318| 62 expect(DEFAULT_AUDIT_CONFIG.priceBasis).toBe('UNKNOWN');
````

