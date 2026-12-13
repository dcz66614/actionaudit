## evidence/review/astra_output_r1.txt (part 5/6)
SHA-256: cc3f20f5cf02695aa756cfa7cebd2b41cd96d40f0249509675dbe1fed299c59d
Bytes: 534701
Lines: 12886
Part: 5/6, lines 8319-11047

````text
8319| 63 expect(DEFAULT_AUDIT_CONFIG.volumeBasis).toBe('UNKNOWN');
8320| 64 expect(DEFAULT_AUDIT_CONFIG.adjCloseSemantics).toBe('UNKNOWN');
8321| 65 expect(DEFAULT_AUDIT_CONFIG.dividendsFieldSemantics).toBe('UNKNOWN');
8322| 66 });
8323| 68 it('freezes input limits', () => {
8324| 69 expect(LIMITS.maxSymbols).toBe(20);
8325| 70 expect(LIMITS.maxPriceRows).toBe(100_000);
8326| 71 expect(LIMITS.maxActionRows).toBe(10_000);
8327| 72 expect(LIMITS.maxIntradayRows).toBe(250_000);
8328| 73 expect(LIMITS.maxFileBytes).toBe(25 * 1024 * 1024);
8329| 74 });
8330| 76 it('freezes the candidate split-ratio set (Book §6.2)', () => {
8331| 77 expect(CANDIDATE_SPLIT_RATIOS).toHaveLength(12);
8332| 78 const asStrings = CANDIDATE_SPLIT_RATIOS.map((r) => `${r.num}/${r.den}`);
8333| 79 expect(asStrings).toContain('2/1');
8334| 80 expect(asStrings).toContain('1/2');
8335| 81 expect(asStrings).toContain('20/1');
8336| 82 expect(asStrings).toContain('1/20');
8337| 83 for (const r of CANDIDATE_SPLIT_RATIOS) {
8338| 84 expect(r.num).toBeGreaterThan(0n);
8339| 85 expect(r.den).toBeGreaterThan(0n);
8340| 86 }
8341| 87 });
8342| 88 });
8343| 90 describe('decimal policy (Book §6.1)', () => {
8344| 91 it('parses prices from strings without binary-float error', () => {
8345| 92 expect(new Decimal('0.1').plus(new Decimal('0.2')).toString()).toBe('0.3');
8346| 93 const row: PriceRow = {
8347| 94 symbol: 'SYNTH',
8348| 95 date: '2026-03-09',
8349| 96 open: new Decimal('99.5'),
8350| 97 high: new Decimal('101'),
8351| 98 low: new Decimal('98.5'),
8352| 99 close: new Decimal('100'),
8353| 100 adjClose: new Decimal('98'),
8354| 101 volume: 1_000_000n,
8355| 102 sourceFile: 'prices.csv',
8356| 103 sourceRow: 2,
8357| 104 };
8358| 105 expect(row.close.equals(new Decimal('100'))).toBe(true);
8359| 106 expect(row.volume).toBe(1_000_000n);
8360| 107 });
8361| 108 });
8362| 110 function validReport(): AuditReport {
8363| 111 return {
8364| 112 schemaVersion: REPORT_SCHEMA_VERSION,
8365| 113 appVersion: '0.1.0',
8366| 114 createdAt: '2026-12-13T00:00:00Z',
8367| 115 inputManifest: [
8368| 116 { role: 'prices', fileName: 'prices.csv', byteSize: 123, rowCount: 2, sha256: 'a'.repeat(64) },
8369| 117 ],
8370| 118 config: { ...DEFAULT_AUDIT_CONFIG },
8371| 119 summary: {
8372| 120 CONFIRMED_INCONSISTENCY: 0,
8373| 121 SUSPECTED_ANOMALY: 0,
8374| 122 CONSISTENT: 1,
8375| 123 INDETERMINATE: 0,
8376| 124 },
8377| 125 findings: [
8378| 126 {
8379| 127 id: 'F-1',
8380| 128 category: 'SPLIT',
8381| 129 status: 'CONSISTENT',
8382| 130 severity: 'INFO',
8383| 131 symbol: 'SYNTH',
8384| 132 eventDate: '2026-03-10',
8385| 133 hypothesis: '2:1 split explains the price change',
8386| 134 supportingEvidence: [
8387| 135 {
8388| 136 formulaId: 'SPLIT-PRICE-FACTOR',
8389| 137 observed: '50',
8390| 138 expected: '50',
8391| 139 rowRefs: [{ file: 'prices.csv', row: 3 }],
8392| 140 explanation: '100 / 2 = 50',
8393| 141 },
8394| 142 ],
8395| 143 // Book §5 FR-10 / §4.2: all four evidence arrays must be non-empty. When no
8396| 144 // counter-evidence, alternative, or missing evidence exists, say so with an
8397| 145 // explicit "none found" entry instead of an empty array.
8398| 146 counterEvidence: [
8399| 147 {
8400| 148 formulaId: 'SPLIT-COUNTER-CHECK',
8401| 149 observed: 'none found',
8402| 150 rowRefs: [{ file: 'prices.csv', row: 3 }],
8403| 151 explanation: 'No counter-evidence found: no price or volume observation contradicts the 2:1 split.',
8404| 152 },
8405| 153 ],
8406| 154 alternatives: ['none found: no alternative explanation identified for the price change'],
8407| 155 missingEvidence: ['none found: no missing evidence identified'],
8408| 156 },
8409| 157 ],
8410| 158 limitations: [],
8411| 159 rawDataModified: false,
8412| 160 };
8413| 161 }
8414| 163 describe('report schema shape validation (Book §7.4)', () => {
8415| 164 it('accepts a well-formed report', () => {
8416| 165 expect(validateAuditReportShape(validReport())).toEqual([]);
8417| 166 expect(REPORT_SCHEMA_VERSION).toBe('actionaudit.report/v1');
8418| 167 });
8419| 169 it('rejects rawDataModified=true', () => {
8420| 170 const bad = { ...validReport(), rawDataModified: true };
8421| 171 expect(validateAuditReportShape(bad).length).toBeGreaterThan(0);
8422| 172 });
8423| 174 it('rejects an unknown finding status', () => {
8424| 175 const report = validReport();
8425| 176 const bad = {
8426| 177 ...report,
8427| 178 findings: [{ ...report.findings[0], status: 'PROBABLY_FINE' }],
8428| 179 };
8429| 180 expect(validateAuditReportShape(bad).length).toBeGreaterThan(0);
8430| 181 });
8431| 183 it('rejects a wrong schema version and a missing findings array', () => {
8432| 184 expect(validateAuditReportShape({ ...validReport(), schemaVersion: 'other/v9' }).length).toBeGreaterThan(0);
8433| 185 const { findings: _dropped, ...noFindings } = validReport();
8434| 186 expect(validateAuditReportShape(noFindings).length).toBeGreaterThan(0);
8435| 187 });
8436| 189 it('rejects findings with any empty evidence array (Book §5 FR-10)', () => {
8437| 190 const report = validReport();
8438| 191 for (const field of ['supportingEvidence', 'counterEvidence', 'alternatives', 'missingEvidence'] as const) {
8439| 192 const bad = {
8440| 193 ...report,
8441| 194 findings: [{ ...report.findings[0], [field]: [] }],
8442| 195 };
8443| 196 const problems = validateAuditReportShape(bad);
8444| 197 expect(problems.length, field).toBeGreaterThan(0);
8445| 198 expect(problems.some((p) => p.includes(field)), field).toBe(true);
8446| 199 }
8447| 200 });
8448| 202 it('rejects evidence without row references', () => {
8449| 203 const report = validReport();
8450| 204 const bad = {
8451| 205 ...report,
8452| 206 findings: [
8453| 207 {
8454| 208 ...report.findings[0],
8455| 209 supportingEvidence: [{ formulaId: 'X', observed: '1', rowRefs: [], explanation: 'x' }],
8456| 210 },
8457| 211 ],
8458| 212 };
8459| 213 expect(validateAuditReportShape(bad).length).toBeGreaterThan(0);
8460| 214 });
8461| 215 });
8462| 217 describe('config shape validation', () => {
8463| 218 it('accepts the default config', () => {
8464| 219 expect(validateAuditConfigShape({ ...DEFAULT_AUDIT_CONFIG })).toEqual([]);
8465| 220 });
8466| 222 it('rejects negative tolerances and unknown bases', () => {
8467| 223 expect(
8468| 224 validateAuditConfigShape({ ...DEFAULT_AUDIT_CONFIG, priceTolerancePct: -1 }).length,
8469| 225 ).toBeGreaterThan(0);
8470| 226 expect(
8471| 227 validateAuditConfigShape({ ...DEFAULT_AUDIT_CONFIG, priceBasis: 'GUessed' }).length,
8472| 228 ).toBeGreaterThan(0);
8473| 229 });
8474| 230 });
8475| 232 // T010 deviation from Plan §4.3 (see src/worker/protocol.ts header): the
8476| 233 // AUDIT payload carries original file bytes, and RESULT carries a timeline.
8477| 234 describe('worker protocol guards (T010 byte payload)', () => {
8478| 235 it('accepts AUDIT and CANCEL requests', () => {
8479| 236 expect(
8480| 237 isWorkerRequest({
8481| 238 type: 'AUDIT',
8482| 239 requestId: 'r1',
8483| 240 files: [{ role: 'prices', fileName: 'prices.csv', bytes: new ArrayBuffer(4) }],
8484| 241 config: { ...DEFAULT_AUDIT_CONFIG },
8485| 242 }),
8486| 243 ).toBe(true);
8487| 244 expect(isWorkerRequest({ type: 'CANCEL', requestId: 'r1' })).toBe(true);
8488| 245 });
8489| 247 it('rejects malformed requests', () => {
8490| 248 expect(isWorkerRequest({ type: 'AUDIT', requestId: 'r1' })).toBe(false);
8491| 249 expect(
8492| 250 isWorkerRequest({
8493| 251 type: 'AUDIT',
8494| 252 requestId: 'r1',
8495| 253 files: [{ role: 'nope', fileName: 'prices.csv', bytes: new ArrayBuffer(4) }],
8496| 254 config: { ...DEFAULT_AUDIT_CONFIG },
8497| 255 }),
8498| 256 ).toBe(false);
8499| 257 expect(
8500| 258 isWorkerRequest({
8501| 259 type: 'AUDIT',
8502| 260 requestId: 'r1',
8503| 261 files: [{ role: 'prices', fileName: 'prices.csv', bytes: 'not-bytes' }],
8504| 262 config: { ...DEFAULT_AUDIT_CONFIG },
8505| 263 }),
8506| 264 ).toBe(false);
8507| 265 expect(isWorkerRequest({ type: 'NOPE', requestId: 'r1' })).toBe(false);
8508| 266 expect(isWorkerRequest(null)).toBe(false);
8509| 267 });
8510| 269 it('accepts PROGRESS/RESULT/ERROR responses and rejects others', () => {
8511| 270 expect(isWorkerResponse({ type: 'PROGRESS', requestId: 'r1', percent: 50, stage: 'split' })).toBe(true);
8512| 271 expect(isWorkerResponse({ type: 'RESULT', requestId: 'r1', report: validReport(), timeline: [] })).toBe(true);
8513| 272 expect(isWorkerResponse({ type: 'RESULT', requestId: 'r1', report: validReport() })).toBe(false);
8514| 273 expect(isWorkerResponse({ type: 'ERROR', requestId: 'r1', code: 'X', message: 'boom' })).toBe(true);
8515| 274 expect(isWorkerResponse({ type: 'PROGRESS', requestId: 'r1', percent: '50', stage: 'split' })).toBe(false);
8516| 275 });
8517| 276 });
8518| tests/unit/validate.test.ts
8519| 1 import { describe, expect, it } from 'vitest';
8520| 2 import Decimal from 'decimal.js';
8521| 3 import type { CorporateAction, IntradayBar, PriceRow } from '../../src/core/types';
8522| 4 import { validateActions, validateIntradayRows, validatePriceRows } from '../../src/core/validate';
8523| 6 function price(overrides: Partial<PriceRow> = {}): PriceRow {
8524| 7 return {
8525| 8 symbol: 'SYNTH',
8526| 9 date: '2026-03-09',
8527| 10 open: new Decimal('99.5'),
8528| 11 high: new Decimal('101'),
8529| 12 low: new Decimal('98.5'),
8530| 13 close: new Decimal('100'),
8531| 14 adjClose: new Decimal('98'),
8532| 15 volume: 1000000n,
8533| 16 currency: 'USD',
8534| 17 sourceFile: 'prices.csv',
8535| 18 sourceRow: 2,
8536| 19 ...overrides,
8537| 20 };
8538| 21 }
8539| 23 function action(overrides: Partial<CorporateAction> = {}): CorporateAction {
8540| 24 return {
8541| 25 symbol: 'SYNTH',
8542| 26 exDate: '2026-03-10',
8543| 27 actionType: 'stock_split',
8544| 28 splitNum: 2n,
8545| 29 splitDen: 1n,
8546| 30 sourceFile: 'actions.csv',
8547| 31 sourceRow: 2,
8548| 32 ...overrides,
8549| 33 };
8550| 34 }
8551| 36 function bar(overrides: Partial<IntradayBar> = {}): IntradayBar {
8552| 37 return {
8553| 38 symbol: 'SYNTH',
8554| 39 sessionDate: '2026-03-10',
8555| 40 timestamp: '2026-03-10T09:30:00-04:00',
8556| 41 session: 'regular',
8557| 42 open: new Decimal('100'),
8558| 43 high: new Decimal('102'),
8559| 44 low: new Decimal('99'),
8560| 45 close: new Decimal('101'),
8561| 46 volume: 100000n,
8562| 47 sourceFile: 'intraday.csv',
8563| 48 sourceRow: 2,
8564| 49 ...overrides,
8565| 50 };
8566| 51 }
8567| 53 function codes(result: { issues: { code: string }[] }): string[] {
8568| 54 return result.issues.map((i) => i.code);
8569| 55 }
8570| 57 describe('validatePriceRows', () => {
8571| 58 it('accepts clean rows', () => {
8572| 59 const result = validatePriceRows([price(), price({ date: '2026-03-10', sourceRow: 3 })]);
8573| 60 expect(result.rows).toHaveLength(2);
8574| 61 expect(result.issues).toEqual([]);
8575| 62 });
8576| 64 it('rejects duplicate symbol+date, keeping the first occurrence', () => {
8577| 65 const result = validatePriceRows([price(), price({ sourceRow: 3 })]);
8578| 66 expect(result.rows).toHaveLength(1);
8579| 67 expect(codes(result)).toContain('DUPLICATE_SYMBOL_DATE');
8580| 68 expect(result.issues[0]?.row).toBe(3);
8581| 69 });
8582| 71 it('rejects non-positive prices', () => {
8583| 72 const result = validatePriceRows([price({ close: new Decimal('0') })]);
8584| 73 expect(result.rows).toEqual([]);
8585| 74 expect(codes(result)).toContain('NON_POSITIVE_PRICE');
8586| 75 const negative = validatePriceRows([price({ open: new Decimal('-1') })]);
8587| 76 expect(codes(negative)).toContain('NON_POSITIVE_PRICE');
8588| 77 });
8589| 79 it('rejects illegal OHLC relations', () => {
8590| 80 const highBelowClose = validatePriceRows([price({ high: new Decimal('99') })]);
8591| 81 expect(highBelowClose.rows).toEqual([]);
8592| 82 expect(codes(highBelowClose)).toContain('INVALID_OHLC');
8593| 83 const lowAboveOpen = validatePriceRows([price({ low: new Decimal('100') })]);
8594| 84 expect(codes(lowAboveOpen)).toContain('INVALID_OHLC');
8595| 85 });
8596| 87 it('rejects negative volume on directly constructed rows', () => {
8597| 88 const result = validatePriceRows([price({ volume: -5n })]);
8598| 89 expect(result.rows).toEqual([]);
8599| 90 expect(codes(result)).toContain('INVALID_VOLUME');
8600| 91 expect(result.issues[0]?.field).toBe('volume');
8601| 92 });
8602| 94 it('rejects currency conflicts within a symbol', () => {
8603| 95 const result = validatePriceRows([
8604| 96 price(),
8605| 97 price({ date: '2026-03-10', currency: 'EUR', sourceRow: 3 }),
8606| 98 ]);
8607| 99 expect(result.rows).toHaveLength(1);
8608| 100 expect(codes(result)).toContain('CURRENCY_CONFLICT');
8609| 101 });
8610| 103 it('rejects more than 20 symbols', () => {
8611| 104 const rows = Array.from({ length: 21 }, (_, i) =>
8612| 105 price({ symbol: `S${i}`, sourceRow: i + 2 }),
8613| 106 );
8614| 107 const result = validatePriceRows(rows);
8615| 108 expect(result.rows).toEqual([]);
8616| 109 expect(codes(result)).toContain('TOO_MANY_SYMBOLS');
8617| 110 });
8618| 111 });
8619| 113 describe('validateActions', () => {
8620| 114 it('accepts a valid 2:1 split and a valid reverse split', () => {
8621| 115 expect(validateActions([action()]).rows).toHaveLength(1);
8622| 116 const reverse = validateActions([
8623| 117 action({ actionType: 'reverse_split', splitNum: 1n, splitDen: 2n }),
8624| 118 ]);
8625| 119 expect(reverse.rows).toHaveLength(1);
8626| 120 });
8627| 122 it('rejects invalid split ratios', () => {
8628| 123 expect(codes(validateActions([action({ splitNum: 0n })]))).toContain('INVALID_SPLIT_RATIO');
8629| 124 expect(codes(validateActions([action({ splitNum: 1n, splitDen: 2n })]))).toContain('INVALID_SPLIT_RATIO');
8630| 125 expect(
8631| 126 codes(validateActions([action({ actionType: 'reverse_split', splitNum: 2n, splitDen: 1n })])),
8632| 127 ).toContain('INVALID_SPLIT_RATIO');
8633| 128 expect(codes(validateActions([action({ splitNum: 2n, splitDen: 2n })]))).toContain('INVALID_SPLIT_RATIO');
8634| 129 const missing = validateActions([action({ splitNum: undefined, splitDen: undefined })]);
8635| 130 expect(codes(missing)).toContain('MISSING_ACTION_FIELD');
8636| 131 });
8637| 133 it('requires positive cash amounts for cash distributions', () => {
8638| 134 const ok = validateActions([
8639| 135 action({ actionType: 'cash_dividend', cashAmount: new Decimal('2'), splitNum: undefined, splitDen: undefined }),
8640| 136 ]);
8641| 137 expect(ok.rows).toHaveLength(1);
8642| 138 const missing = validateActions([
8643| 139 action({ actionType: 'capital_gain_distribution', splitNum: undefined, splitDen: undefined }),
8644| 140 ]);
8645| 141 expect(codes(missing)).toContain('MISSING_ACTION_FIELD');
8646| 142 const negative = validateActions([
8647| 143 action({ actionType: 'unknown_cash_distribution', cashAmount: new Decimal('-1'), splitNum: undefined, splitDen: undefined }),
8648| 144 ]);
8649| 145 expect(codes(negative)).toContain('INVALID_CASH_AMOUNT');
8650| 146 const zero = validateActions([
8651| 147 action({ actionType: 'return_of_capital', cashAmount: new Decimal('0'), splitNum: undefined, splitDen: undefined }),
8652| 148 ]);
8653| 149 expect(codes(zero)).toContain('INVALID_CASH_AMOUNT');
8654| 150 });
8655| 151 });
8656| 153 describe('validateActions stray fields', () => {
8657| 154 it('warns on stray split fields on cash rows and keeps the row', () => {
8658| 155 const result = validateActions([
8659| 156 action({ actionType: 'cash_dividend', cashAmount: new Decimal('2'), splitNum: 2n, splitDen: 1n }),
8660| 157 ]);
8661| 158 expect(result.rows).toHaveLength(1);
8662| 159 const warnings = result.issues.filter((i) => i.code === 'UNEXPECTED_FIELD');
8663| 160 expect(warnings).toHaveLength(2);
8664| 161 expect(warnings.every((i) => i.severity === 'WARNING')).toBe(true);
8665| 162 expect(warnings.map((i) => i.field).sort()).toEqual(['split_den', 'split_num']);
8666| 163 // Symmetric case: a split row carrying cash_amount warns and is kept.
8667| 164 const split = validateActions([action({ cashAmount: new Decimal('2') })]);
8668| 165 expect(split.rows).toHaveLength(1);
8669| 166 expect(
8670| 167 split.issues.some(
8671| 168 (i) => i.code === 'UNEXPECTED_FIELD' && i.severity === 'WARNING' && i.field === 'cash_amount',
8672| 169 ),
8673| 170 ).toBe(true);
8674| 171 });
8675| 172 });
8676| 174 describe('validateIntradayRows', () => {
8677| 175 it('accepts clean bars and rejects illegal OHLC', () => {
8678| 176 expect(validateIntradayRows([bar()]).rows).toHaveLength(1);
8679| 177 const bad = validateIntradayRows([bar({ high: new Decimal('100') })]);
8680| 178 expect(bad.rows).toEqual([]);
8681| 179 expect(codes(bad)).toContain('INVALID_OHLC');
8682| 180 });
8683| 182 it('rejects negative volume on directly constructed bars', () => {
8684| 183 const result = validateIntradayRows([bar({ volume: -1n })]);
8685| 184 expect(result.rows).toEqual([]);
8686| 185 expect(codes(result)).toContain('INVALID_VOLUME');
8687| 186 expect(result.issues[0]?.field).toBe('volume');
8688| 187 });
8689| 189 it('rejects more than 250,000 intraday rows', () => {
8690| 190 const rows = Array.from({ length: 250_001 }, (_, i) => bar({ sourceRow: i + 2 }));
8691| 191 const result = validateIntradayRows(rows);
8692| 192 expect(result.rows).toEqual([]);
8693| 193 expect(codes(result)).toContain('TOO_MANY_ROWS');
8694| 194 });
8695| 195 });
8696| tests/unit/export.test.ts
8697| 1 import { describe, expect, it } from 'vitest';
8698| 2 import { runAudit } from '../../src/core/audit';
8699| 3 import {
8700| 4 DEFAULT_AUDIT_CONFIG,
8701| 5 validateAuditReportShape,
8702| 6 type AuditInput,
8703| 7 } from '../../src/core/types';
8704| 8 import { buildManifestEntry, serializeReport, sha256Hex } from '../../src/io/export';
8705| 10 const CREATED_AT = '2026-12-13T02:00:00.000Z';
8706| 12 function collectKeys(value: unknown, keys: string[] = []): string[] {
8707| 13 if (Array.isArray(value)) {
8708| 14 for (const entry of value) collectKeys(entry, keys);
8709| 15 } else if (typeof value === 'object' && value !== null) {
8710| 16 for (const [key, entry] of Object.entries(value)) {
8711| 17 keys.push(key);
8712| 18 collectKeys(entry, keys);
8713| 19 }
8714| 20 }
8715| 21 return keys;
8716| 22 }
8717| 24 async function emptyInput(): Promise<AuditInput> {
8718| 25 return {
8719| 26 prices: [],
8720| 27 actions: [],
8721| 28 intraday: [],
8722| 29 manifest: [
8723| 30 await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode('date,open\n'), 0),
8724| 31 ],
8725| 32 };
8726| 33 }
8727| 35 describe('sha256Hex (T009)', () => {
8728| 36 it('matches the empty-input SHA-256 known vector', async () => {
8729| 37 await expect(sha256Hex(new Uint8Array(0))).resolves.toBe(
8730| 38 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
8731| 39 );
8732| 40 });
8733| 42 it('matches the "abc" SHA-256 known vector', async () => {
8734| 43 await expect(sha256Hex(new TextEncoder().encode('abc'))).resolves.toBe(
8735| 44 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
8736| 45 );
8737| 46 });
8738| 48 it('throws instead of fabricating a hash when bytes are missing', async () => {
8739| 49 await expect(sha256Hex(undefined as unknown as Uint8Array)).rejects.toThrow(TypeError);
8740| 50 await expect(
8741| 51 buildManifestEntry('prices', 'prices.csv', undefined as unknown as Uint8Array, 0),
8742| 52 ).rejects.toThrow(TypeError);
8743| 53 });
8744| 55 it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
8745| 56 const entry = await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode('abc'), 7);
8746| 57 expect(entry).toEqual({
8747| 58 role: 'actions',
8748| 59 fileName: 'actions.csv',
8749| 60 byteSize: 3,
8750| 61 rowCount: 7,
8751| 62 sha256: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
8752| 63 });
8753| 64 });
8754| 66 it('rejects a negative or fractional row count', async () => {
8755| 67 await expect(buildManifestEntry('prices', 'prices.csv', new Uint8Array(0), -1)).rejects.toThrow(RangeError);
8756| 68 await expect(buildManifestEntry('prices', 'prices.csv', new Uint8Array(0), 1.5)).rejects.toThrow(RangeError);
8757| 69 });
8758| 70 });
8759| 72 describe('serializeReport (Book §7.4)', () => {
8760| 73 it('emits the fail-closed schema literals and a complete four-state summary', async () => {
8761| 74 const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [], { createdAt: CREATED_AT });
8762| 75 expect(validateAuditReportShape(report)).toEqual([]);
8763| 77 const text = serializeReport(report);
8764| 78 expect(text).toContain('"schema_version": "actionaudit.report/v1"');
8765| 79 expect(text).toContain('"raw_data_modified": false');
8766| 81 const parsed = JSON.parse(text) as Record<string, unknown>;
8767| 82 expect(Object.keys(parsed)).toEqual([
8768| 83 'schema_version',
8769| 84 'app_version',
8770| 85 'created_at',
8771| 86 'input_manifest',
8772| 87 'config',
8773| 88 'summary',
8774| 89 'findings',
8775| 90 'limitations',
8776| 91 'raw_data_modified',
8777| 92 ]);
8778| 93 const summary = parsed.summary as Record<string, unknown>;
8779| 94 expect(Object.keys(summary)).toEqual([
8780| 95 'consistent',
8781| 96 'suspected_anomaly',
8782| 97 'confirmed_inconsistency',
8783| 98 'indeterminate',
8784| 99 ]);
8785| 100 expect(collectKeys(parsed).some((key) => key.toLowerCase().includes('score'))).toBe(false);
8786| 102 const manifest = parsed.input_manifest as Record<string, unknown>[];
8787| 103 expect(manifest[0]).toEqual({
8788| 104 role: 'prices',
8789| 105 file_name: 'prices.csv',
8790| 106 sha256: (await sha256Hex(new TextEncoder().encode('date,open\n'))),
8791| 107 bytes: 10,
8792| 108 rows: 0,
8793| 109 });
8794| 111 const config = parsed.config as Record<string, unknown>;
8795| 112 expect(Object.keys(config)).toEqual([
8796| 113 'price_basis',
8797| 114 'volume_basis',
8798| 115 'adj_close_semantics',
8799| 116 'dividends_field_semantics',
8800| 117 'price_tolerance_pct',
8801| 118 'volume_support_tolerance_pct',
8802| 119 'session_price_tolerance_pct',
8803| 120 'session_volume_tolerance_pct',
8804| 121 ]);
8805| 122 });
8806| 124 it('omits undefined optional keys instead of writing null', async () => {
8807| 125 const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
8808| 126 { code: 'TOO_MANY_SYMBOLS', severity: 'ERROR', message: 'Received 21 symbols. The limit is 20.' },
8809| 127 ], { createdAt: CREATED_AT });
8810| 128 const parsed = JSON.parse(serializeReport(report)) as {
8811| 129 findings: Record<string, unknown>[];
8812| 130 };
8813| 131 expect(parsed.findings).toHaveLength(1);
8814| 132 const finding = parsed.findings[0]!;
8815| 133 expect(finding.code).toBe('TOO_MANY_SYMBOLS');
8816| 134 expect('symbol' in finding).toBe(false);
8817| 135 expect('event_date' in finding).toBe(false);
8818| 136 const supporting = finding.supporting_evidence as Record<string, unknown>[];
8819| 137 expect('expected' in supporting[0]!).toBe(false);
8820| 138 expect(supporting[0]?.row_refs).toEqual([{ file: 'prices.csv', row: 1 }]);
8821| 139 expect(Object.keys(finding)).toEqual([
8822| 140 'id',
8823| 141 'category',
8824| 142 'code',
8825| 143 'status',
8826| 144 'severity',
8827| 145 'hypothesis',
8828| 146 'supporting_evidence',
8829| 147 'counter_evidence',
8830| 148 'alternatives',
8831| 149 'missing_evidence',
8832| 150 ]);
8833| 151 });
8834| 153 it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
8835| 154 const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
8836| 155 { code: 'B_CODE', severity: 'WARNING', message: 'Second by code.', file: 'prices.csv', row: 9 },
8837| 156 { code: 'A_CODE', severity: 'WARNING', message: 'First by row.', file: 'prices.csv', row: 3 },
8838| 157 ], { createdAt: CREATED_AT });
8839| 158 expect(report.findings.map((finding) => finding.code)).toEqual(['A_CODE', 'B_CODE']);
8840| 159 expect(report.findings.map((finding) => finding.id)).toEqual(['F-0001', 'F-0002']);
8841| 160 });
8842| 161 });
8843| 
8844| exec
8845| /bin/bash -lc 'for f in tests/unit/export-render.test.ts; do echo $f; git show HEAD:$f | awk '"'NF{ sub(/"'^ +/,""); print NR,$0 }'"'; done" in /home/hatch/workspace/p048-establishment-t013
8846|  succeeded in 2139ms:
8847| tests/unit/export-render.test.ts
8848| 1 import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
8849| 2 import { join } from 'node:path';
8850| 3 import Papa from 'papaparse';
8851| 4 import { describe, expect, it } from 'vitest';
8852| 5 import { runAudit } from '../../src/core/audit';
8853| 6 import {
8854| 7 AUDIT_STATUSES,
8855| 8 DEFAULT_AUDIT_CONFIG,
8856| 9 REPORT_SCHEMA_VERSION,
8857| 10 validateAuditReportShape,
8858| 11 type AuditInput,
8859| 12 type AuditReport,
8860| 13 type ValidationIssue,
8861| 14 } from '../../src/core/types';
8862| 15 import { validateActions, validatePriceRows } from '../../src/core/validate';
8863| 16 import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
8864| 17 import {
8865| 18 buildManifestEntry,
8866| 19 csvField,
8867| 20 escapeHtml,
8868| 21 exportFileName,
8869| 22 renderFindingsCsv,
8870| 23 renderReportHtml,
8871| 24 serializeReport,
8872| 25 } from '../../src/io/export';
8873| 27 const CREATED_AT = '2026-12-13T02:00:00.000Z';
8874| 29 async function aa05Report(): Promise<AuditReport> {
8875| 30 const dir = join(process.cwd(), 'tests', 'fixtures', 'AA-05');
8876| 31 const fixture = JSON.parse(readFileSync(join(dir, 'fixture.json'), 'utf8')) as {
8877| 32 config: AuditReport['config'];
8878| 33 };
8879| 34 const pricesText = readFileSync(join(dir, 'prices.csv'), 'utf8');
8880| 35 const actionsText = readFileSync(join(dir, 'actions.csv'), 'utf8');
8881| 36 const prices = parsePricesCsv(pricesText, 'prices.csv');
8882| 37 const actions = parseActionsCsv(actionsText, 'actions.csv');
8883| 38 const validPrices = validatePriceRows(prices.rows);
8884| 39 const validActions = validateActions(actions.rows);
8885| 40 const issues: ValidationIssue[] = [
8886| 41 ...prices.issues, ...actions.issues, ...validPrices.issues, ...validActions.issues,
8887| 42 ];
8888| 43 const input: AuditInput = {
8889| 44 prices: validPrices.rows,
8890| 45 actions: validActions.rows,
8891| 46 intraday: [],
8892| 47 manifest: [
8893| 48 await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode(pricesText), prices.rows.length),
8894| 49 await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode(actionsText), actions.rows.length),
8895| 50 ],
8896| 51 };
8897| 52 return runAudit(input, fixture.config, issues, { createdAt: CREATED_AT });
8898| 53 }
8899| 55 function maliciousReport(): AuditReport {
8900| 56 const report: AuditReport = {
8901| 57 schemaVersion: REPORT_SCHEMA_VERSION,
8902| 58 appVersion: '0.1.0',
8903| 59 createdAt: CREATED_AT,
8904| 60 inputManifest: [{
8905| 61 role: 'prices',
8906| 62 fileName: '<img src=x onerror=alert(1)>.csv',
8907| 63 byteSize: 42,
8908| 64 rowCount: 3,
8909| 65 sha256: 'a'.repeat(64),
8910| 66 }],
8911| 67 config: { ...DEFAULT_AUDIT_CONFIG },
8912| 68 summary: {
8913| 69 CONFIRMED_INCONSISTENCY: 1,
8914| 70 SUSPECTED_ANOMALY: 1,
8915| 71 CONSISTENT: 0,
8916| 72 INDETERMINATE: 0,
8917| 73 },
8918| 74 findings: [
8919| 75 {
8920| 76 id: 'F-0001',
8921| 77 category: 'DISTRIBUTION',
8922| 78 code: 'EVIL_CODE',
8923| 79 status: 'CONFIRMED_INCONSISTENCY',
8924| 80 severity: 'HIGH',
8925| 81 symbol: '<b>EVIL</b>',
8926| 82 eventDate: '2026-06-15',
8927| 83 hypothesis: "=cmd|' /C calc'!A0",
8928| 84 supportingEvidence: [{
8929| 85 formulaId: 'DIST.M_OBSERVED',
8930| 86 observed: '\t=HYPERLINK("x")',
8931| 87 expected: 'a"b\'c&d<e>',
8932| 88 rowRefs: [{ file: '<img src=x onerror=alert(1)>.csv', row: 2 }],
8933| 89 explanation: '<script>alert(1)</script>, "quoted",\nsecond line',
8934| 90 }],
8935| 91 counterEvidence: [{
8936| 92 formulaId: 'DIST.SCAN',
8937| 93 observed: 'none',
8938| 94 rowRefs: [{ file: 'prices.csv', row: 1 }],
8939| 95 explanation: 'No counter-evidence found.',
8940| 96 }],
8941| 97 alternatives: ['@SUM(1+1)', 'plain alternative'],
8942| 98 missingEvidence: ['-2+3+cmd', 'none'],
8943| 99 },
8944| 100 {
8945| 101 id: 'F-0002',
8946| 102 category: 'SPLIT',
8947| 103 status: 'SUSPECTED_ANOMALY',
8948| 104 severity: 'MEDIUM',
8949| 105 hypothesis: '@SUM(1+1)',
8950| 106 supportingEvidence: [{
8951| 107 formulaId: 'SPLIT.RATIO',
8952| 108 observed: '+1+1',
8953| 109 rowRefs: [{ file: 'prices.csv', row: 5 }],
8954| 110 explanation: 'Ratio support.',
8955| 111 }],
8956| 112 counterEvidence: [{
8957| 113 formulaId: 'SPLIT.SCAN',
8958| 114 observed: 'none',
8959| 115 rowRefs: [{ file: 'prices.csv', row: 1 }],
8960| 116 explanation: 'No counter-evidence found.',
8961| 117 }],
8962| 118 alternatives: ['none'],
8963| 119 missingEvidence: ['none'],
8964| 120 },
8965| 121 ],
8966| 122 limitations: ['<script>alert(2)</script> limitation'],
8967| 123 rawDataModified: false,
8968| 124 };
8969| 125 expect(validateAuditReportShape(report)).toEqual([]);
8970| 126 return report;
8971| 127 }
8972| 129 describe('escapeHtml (T011)', () => {
8973| 130 it('escapes script tags and all five special characters', () => {
8974| 131 expect(escapeHtml('<script>alert(1)</script>')).toBe(
8975| 132 '&lt;script&gt;alert(1)&lt;/script&gt;',
8976| 133 );
8977| 134 expect(escapeHtml('a"b\'c&d<e>')).toBe('a&quot;b&#39;c&amp;d&lt;e&gt;');
8978| 135 expect(escapeHtml('plain text 123')).toBe('plain text 123');
8979| 136 });
8980| 137 });
8981| 139 describe('csvField (T011)', () => {
8982| 140 it('prefixes formula-injection lead characters with a single quote', () => {
8983| 141 expect(csvField('=cmd')).toBe("'=cmd");
8984| 142 expect(csvField('+1+1')).toBe("'+1+1");
8985| 143 expect(csvField('-2+3')).toBe("'-2+3");
8986| 144 expect(csvField('@SUM(1+1)')).toBe("'@SUM(1+1)");
8987| 145 expect(csvField('\t=HYPERLINK("x")')).toBe('"\'\t=HYPERLINK(""x"")"');
8988| 146 expect(csvField('\r=cmd')).toBe('"\'\r=cmd"');
8989| 147 });
8990| 149 it('quotes fields containing commas, quotes, or newlines and doubles inner quotes', () => {
8991| 150 expect(csvField('plain')).toBe('plain');
8992| 151 expect(csvField('a,b')).toBe('"a,b"');
8993| 152 expect(csvField('a"b')).toBe('"a""b"');
8994| 153 expect(csvField('a\nb')).toBe('"a\nb"');
8995| 154 expect(csvField('=a,b')).toBe('"\'=a,b"');
8996| 155 expect(csvField('')).toBe('');
8997| 156 });
8998| 157 });
8999| 159 describe('renderReportHtml (T011)', () => {
9000| 160 it('renders the AA-05 report completely, offline, with hashes and row refs', async () => {
9001| 161 const report = await aa05Report();
9002| 162 const html = renderReportHtml(report);
9003| 164 expect(html).toContain(REPORT_SCHEMA_VERSION);
9004| 165 expect(html).toContain(report.appVersion);
9005| 166 expect(html).toContain(CREATED_AT);
9006| 167 for (const status of AUDIT_STATUSES) {
9007| 168 expect(html).toContain(status);
9008| 169 expect(html).toContain(String(report.summary[status]));
9009| 170 }
9010| 171 // No aggregate score anywhere.
9011| 172 expect(html.toLowerCase()).not.toContain('score');
9012| 174 for (const entry of report.inputManifest) {
9013| 175 expect(entry.sha256).toMatch(/^[0-9a-f]{64}$/);
9014| 176 expect(html).toContain(entry.sha256);
9015| 177 expect(html).toContain(entry.fileName);
9016| 178 expect(html).toContain(String(entry.byteSize));
9017| 179 expect(html).toContain(String(entry.rowCount));
9018| 180 }
9019| 182 // All eight config values (the declared bases/semantics and tolerances).
9020| 183 expect(html).toContain(report.config.priceBasis);
9021| 184 expect(html).toContain(report.config.volumeBasis);
9022| 185 expect(html).toContain(report.config.adjCloseSemantics);
9023| 186 expect(html).toContain(report.config.dividendsFieldSemantics);
9024| 187 expect(html).toContain(String(report.config.priceTolerancePct));
9025| 188 expect(html).toContain(String(report.config.volumeSupportTolerancePct));
9026| 189 expect(html).toContain(String(report.config.sessionPriceTolerancePct));
9027| 190 expect(html).toContain(String(report.config.sessionVolumeTolerancePct));
9028| 192 for (const limitation of report.limitations) {
9029| 193 expect(html).toContain(escapeHtml(limitation));
9030| 194 }
9031| 195 expect(report.findings.length).toBeGreaterThan(0);
9032| 196 for (const finding of report.findings) {
9033| 197 expect(html).toContain(finding.id);
9034| 198 expect(html).toContain(escapeHtml(finding.hypothesis));
9035| 199 for (const item of [...finding.supportingEvidence, ...finding.counterEvidence]) {
9036| 200 expect(html).toContain(item.formulaId);
9037| 201 for (const ref of item.rowRefs) {
9038| 202 expect(html).toContain(`${escapeHtml(ref.file)}:${ref.row}`);
9039| 203 }
9040| 204 }
9041| 205 }
9042| 207 // Fully offline: no external resources, no scripts, no URLs at all.
9043| 208 expect(html).not.toContain('http');
9044| 209 expect(html).not.toContain('<link');
9045| 210 expect(html).not.toContain('<script');
9046| 211 expect(html).not.toContain('src=');
9047| 212 });
9048| 214 it('escapes malicious strings everywhere in the HTML output', () => {
9049| 215 const html = renderReportHtml(maliciousReport());
9050| 216 expect(html).not.toContain('<img');
9051| 217 expect(html).not.toContain('<script');
9052| 218 expect(html).not.toContain('<b>EVIL</b>');
9053| 219 expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;.csv');
9054| 220 expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
9055| 221 expect(html).toContain('&lt;b&gt;EVIL&lt;/b&gt;');
9056| 222 expect(html).toContain('a&quot;b&#39;c&amp;d&lt;e&gt;');
9057| 223 });
9058| 225 it('is deterministic: the same report renders byte-identically twice', async () => {
9059| 226 const report = await aa05Report();
9060| 227 expect(renderReportHtml(report)).toBe(renderReportHtml(report));
9061| 228 });
9062| 229 });
9063| 231 describe('renderFindingsCsv (T011)', () => {
9064| 232 it('renders the AA-05 findings with the exact header and traceable evidence', async () => {
9065| 233 const report = await aa05Report();
9066| 234 const csv = renderFindingsCsv(report);
9067| 236 expect(csv.endsWith('\r\n')).toBe(true);
9068| 237 const lines = csv.split('\r\n');
9069| 238 expect(lines[0]).toBe(
9070| 239 'id,category,code,status,severity,symbol,event_date,hypothesis,'
9071| 240 + 'supporting_evidence,counter_evidence,alternatives,missing_evidence',
9072| 241 );
9073| 243 const parsed = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true });
9074| 244 expect(parsed.errors).toEqual([]);
9075| 245 expect(parsed.data).toHaveLength(report.findings.length);
9076| 246 expect(parsed.data.map((row) => row.id)).toEqual(report.findings.map((f) => f.id));
9077| 248 for (const [index, finding] of report.findings.entries()) {
9078| 249 const row = parsed.data[index]!;
9079| 250 expect(row.category).toBe(finding.category);
9080| 251 expect(row.status).toBe(finding.status);
9081| 252 expect(row.severity).toBe(finding.severity);
9082| 253 expect(row.hypothesis).toBe(finding.hypothesis);
9083| 254 for (const item of finding.supportingEvidence) {
9084| 255 expect(row.supporting_evidence).toContain(item.formulaId);
9085| 256 for (const ref of item.rowRefs) {
9086| 257 expect(row.supporting_evidence).toContain(`${ref.file}:${ref.row}`);
9087| 258 }
9088| 259 }
9089| 260 }
9090| 261 expect(renderFindingsCsv(report)).toBe(csv);
9091| 262 });
9092| 264 it('neutralizes formula injection and round-trips quoted fields', () => {
9093| 265 const csv = renderFindingsCsv(maliciousReport());
9094| 266 const parsed = Papa.parse<Record<string, string>>(csv, { header: true, skipEmptyLines: true });
9095| 267 expect(parsed.errors).toEqual([]);
9096| 268 expect(parsed.data).toHaveLength(2);
9097| 270 const first = parsed.data[0]!;
9098| 271 // Dangerous lead characters are prefixed with a single quote after parsing.
9099| 272 expect(first.hypothesis).toBe("'=cmd|' /C calc'!A0");
9100| 273 expect(parsed.data[1]!.hypothesis).toBe("'@SUM(1+1)");
9101| 274 expect(first.supporting_evidence).toContain("observed='\t=HYPERLINK(\"x\")");
9102| 275 expect(first.alternatives).toContain('@SUM(1+1)');
9103| 276 expect(first.missing_evidence).toContain('-2+3+cmd');
9104| 277 // Commas, quotes, and the embedded newline survive the round trip.
9105| 278 expect(first.supporting_evidence).toContain('<script>alert(1)</script>, "quoted",\nsecond line');
9106| 279 expect(first.supporting_evidence).toContain('expected=a"b\'c&d<e>');
9107| 280 expect(first.supporting_evidence).toContain('rows=<img src=x onerror=alert(1)>.csv:2');
9108| 282 // The raw text also carries the defense before any quoting.
9109| 283 expect(csv).toContain("'=cmd|");
9110| 284 expect(csv).toContain("'@SUM(1+1)");
9111| 285 });
9112| 286 });
9113| 288 describe('exportFileName (T011)', () => {
9114| 289 it('derives dated download names from the report createdAt date', () => {
9115| 290 const report = maliciousReport();
9116| 291 expect(exportFileName(report, 'json')).toBe('actionaudit-report-2026-12-13.json');
9117| 292 expect(exportFileName(report, 'html')).toBe('actionaudit-report-2026-12-13.html');
9118| 293 expect(exportFileName(report, 'csv')).toBe('actionaudit-findings-2026-12-13.csv');
9119| 294 const odd = { ...report, createdAt: 'not a date/with:chars' };
9120| 295 expect(exportFileName(odd, 'json')).toMatch(/^actionaudit-report-[A-Za-z0-9-]+\.json$/);
9121| 296 });
9122| 297 });
9123| 299 describe('export samples (T011 evidence)', () => {
9124| 300 it('writes the AA-05 JSON/HTML/CSV samples to evidence/export_samples', async () => {
9125| 301 const report = await aa05Report();
9126| 302 const dir = join(process.cwd(), 'evidence', 'export_samples');
9127| 303 mkdirSync(dir, { recursive: true });
9128| 304 writeFileSync(join(dir, 'report.json'), serializeReport(report));
9129| 305 writeFileSync(join(dir, 'report.html'), renderReportHtml(report));
9130| 306 writeFileSync(join(dir, 'findings.csv'), renderFindingsCsv(report));
9131| 307 expect(existsSync(join(dir, 'report.json'))).toBe(true);
9132| 308 expect(existsSync(join(dir, 'report.html'))).toBe(true);
9133| 309 expect(existsSync(join(dir, 'findings.csv'))).toBe(true);
9134| 310 expect(JSON.parse(readFileSync(join(dir, 'report.json'), 'utf8')).schema_version)
9135| 311 .toBe(REPORT_SCHEMA_VERSION);
9136| 312 });
9137| 313 });
9138| 
9139| exec
9140| /bin/bash -lc "git rev-parse --short HEAD; git diff --no-ext-diff HEAD --stat; ls -d dist; git ls-files tests | grep -vE 'fixtures|unit|privacy|e2e'; grep -nE 'fetch\\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB|caches\\.|document.cookie' node_modules/{papaparse/papaparse.js,decimal.js/decimal.mjs,react/cjs/react.production.js,react-dom/cjs/react-dom-client.production.js,scheduler/cjs/scheduler.production.js}; python3 -B -c 'import decimal;print(decimal.getcontext())'" in /home/hatch/workspace/p048-establishment-t013
9141|  succeeded in 274ms:
9142| 00e73fc
9143| ls: cannot access 'dist': No such file or directory
9144| tests/integration/.gitkeep
9145| node_modules/papaparse/papaparse.js:584:			xhr = new XMLHttpRequest();
9146| node_modules/react-dom/cjs/react-dom-client.production.js:17454:    caches.set(ownerDocument, cache);
9147| node_modules/react-dom/cjs/react-dom-client.production.js:17457:      (cache = caches.get(ownerDocument)),
9148| node_modules/react-dom/cjs/react-dom-client.production.js:17458:      cache || ((cache = new Map()), caches.set(ownerDocument, cache));
9149| Context(prec=28, rounding=ROUND_HALF_EVEN, Emin=-999999, Emax=999999, capitals=1, clamp=0, flags=[], traps=[InvalidOperation, DivisionByZero, Overflow])
9150| 
9151| codex
9152| 已读完指定源码和测试。接下来用内存中的合成 CSV 调用 Worker 处理函数，并对照独立 oracle。仓库部分测试会写入截图、日志或临时文件，我会跳过这些写盘步骤。
9153| exec
9154| /bin/bash -lc "git rev-parse --short HEAD; node --input-type=commonjs <<'JS'
9155| const ts=require('typescript'),fs=require('fs'),path=require('path'),cache={};
9156| function load(f){f=path.resolve(f+'.ts');if(cache[f])return cache[f];let e=cache[f]={};new Function('require','exports',ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText)(s=>s.startsWith('.')?load(path.join(path.dirname(f),s)):require(s),e);return e}
9157| const W=load('src/worker/audit.worker'),C=load('src/io/csv'),D=load('src/core/distribution-audit'),T=load('src/core/types'),E=load('src/io/export'),cfg={...T.DEFAULT_AUDIT_CONFIG,priceBasis:'UNADJUSTED',volumeBasis:'UNADJUSTED',dividendsFieldSemantics:'ORDINARY_ONLY',adjCloseSemantics:'TOTAL_RETURN_ADJUSTED'};
9158| const p='symbol,date,open,high,low,close,adj_close,volume\\n',a='symbol,ex_date,action_type,cash_amount,split_num,split_den\\n',i='symbol,session_date,timestamp,session,open,high,low,close,volume\\n',price=(day,x,v,y=x)=>'X,2026-03-'+day+','+[x,x,x,x,y,v].join(',')+'\\n',b=(t,x,l='regular',v=1)=>'X,2026-03-10,2026-03-10T'+t+'Z,'+[l,x,x,x,x,v].join(',')+'\\n',cash=(day,x)=>'X,2026-03-'+day+',cash_dividend,'+x+',,\\n',s=day=>'X,2026-03-'+day+',stock_split,,2,1\\n';
9159| async function run(prices,actions,intraday,config=cfg,name){let z;await W.handleAuditRequest({type:'AUDIT',requestId:'1',config,files:Object.entries({prices,actions,intraday}).filter(x=>x[1]).map(([role,t])=>({role,fileName:name||role,bytes:new TextEncoder().encode(t).buffer}))},r=>z=r);if("'!z.report)throw Error(z.message);return z.report}
9160| (async()=>{let P=p+price(10,100,1),B=i+b('"'12:00',100),Q=p+price('06',100,1,98)+price('09',100,1),A=a+cash('07',2)+cash('08',2);
9161| for(let args of [[p+price(10,100,1)+price(11,50,2)+price(12,25,4),a+s(11)+s(12)],[P,null,B+b('13:00',100,'')],[P,null,B,T.DEFAULT_AUDIT_CONFIG],[P,null,B+b('13:00',100,'post',0)], [p+'X,2026-03-10,100,110,100,110,110,2',null,i+b('12:00:00.0002',110)+b('12:00:00.0001',100)],[Q,A],[Q,a+cash('09',2)+cash('09','')],[Q,a+cash('09',2),null,{...cfg,priceBasis:'UNKNOWN'}],[p+price('06',100,1)+price('09',50,2),a+s('07'),null,cfg,'same.csv'],[p+price(10,100,1)+price(11,60,2),a+s(11)],[p+price(10,100,1)+price(11,50,2),a+s(11),null,T.DEFAULT_AUDIT_CONFIG]]){
9162| let r=await run(...args);for(let f of r.findings)console.log(f.status,f.hypothesis,f.supportingEvidence.map(e=>e.rowRefs.map(x=>x.file+x.row)),f.supportingEvidence.find(e=>e.formulaId==='SESSION.ALL_AGGREGATE')?.explanation||'')}
9163| for(let ac of [A,a+cash('05',2)+cash('09',2)])console.log(D.checkDistributionEvents(C.parsePricesCsv(Q,'p').rows,C.parseActionsCsv(ac,'a').rows,cfg).map(c=>[c.cumulativeObservedMultiplier?.toString(),c.interpretations[1].cumulativeTheoreticalMultiplier?.toString()]))
9164| })();
9165| JS" in /home/hatch/workspace/p048-establishment-t013
9166|  succeeded in 2468ms:
9167| 00e73fc
9168| CONFIRMED_INCONSISTENCY X declares a 2:1 split effective 2026-03-11; the window-median close ratio is 2.666666666666666666666666667 (single-day ratio 2). [ [ 'actions2' ] ] 
9169| CONFIRMED_INCONSISTENCY X declares a 2:1 split effective 2026-03-12; the window-median close ratio is 3 (single-day ratio 2). [ [ 'actions3' ], [ 'prices2', 'prices3', 'prices4' ] ] 
9170| CONSISTENT X session 2026-03-10: the regular-only aggregation matches the daily bar and the all-session aggregation matches the daily bar. [ [ 'intraday2' ] ] 
9171| CONFIRMED_INCONSISTENCY Validation issue SESSION_LABEL_MISSING (ERROR) at intraday row 3: A session label is required. [ [ 'intraday3' ] ] 
9172| CONSISTENT X session 2026-03-10: the regular-only aggregation matches the daily bar and the all-session aggregation matches the daily bar. [ [ 'intraday2' ] ] 
9173| CONSISTENT X session 2026-03-10: the regular-only aggregation matches the daily bar and the all-session aggregation matches the daily bar. [ [ 'intraday2' ], [ 'intraday2', 'intraday3' ] ] The all-session aggregation matches the daily bar, while the regular-only aggregation differs.
9174| CONFIRMED_INCONSISTENCY X session 2026-03-10: the regular-only aggregation differs from the daily bar and the all-session aggregation differs from the daily bar. [ [ 'intraday2', 'intraday3' ] ] 
9175| CONSISTENT X distribution ex-date 2026-03-07: observed Adj Close multiplier 0.98, total-distribution expectation 0.98 (ordinary 2, capital gain 0). [
9176|   [ 'actions2' ],
9177|   [ 'prices2', 'prices3' ],
9178|   [ 'prices2', 'prices3' ],
9179|   [ 'prices2', 'prices3' ],
9180|   [ 'prices2', 'prices3' ],
9181|   [ 'prices2', 'prices3' ]
9182| ] 
9183| CONSISTENT X distribution ex-date 2026-03-08: observed Adj Close multiplier 0.98, total-distribution expectation 0.98 (ordinary 2, capital gain 0). [
9184|   [ 'actions3' ],
9185|   [ 'prices2', 'prices3' ],
9186|   [ 'prices2', 'prices3' ],
9187|   [ 'prices2', 'prices3' ],
9188|   [ 'prices2', 'prices3' ],
9189|   [ 'prices2', 'prices3' ]
9190| ] 
9191| CONSISTENT X distribution ex-date 2026-03-09: observed Adj Close multiplier 0.98, total-distribution expectation 0.98 (ordinary 2, capital gain 0). [
9192|   [ 'actions2' ],
9193|   [ 'prices2', 'prices3' ],
9194|   [ 'prices2', 'prices3' ],
9195|   [ 'prices2', 'prices3' ],
9196|   [ 'prices2', 'prices3' ],
9197|   [ 'prices2', 'prices3' ]
9198| ] 
9199| CONFIRMED_INCONSISTENCY Validation issue MISSING_ACTION_FIELD (ERROR) at actions row 3: cash_dividend requires cash_amount. [ [ 'actions3' ] ] 
9200| CONSISTENT X distribution ex-date 2026-03-09: observed Adj Close multiplier 0.98, total-distribution expectation 0.98 (ordinary 2, capital gain 0). [
9201|   [ 'actions2' ],
9202|   [ 'prices2', 'prices3' ],
9203|   [ 'prices2', 'prices3' ],
9204|   [ 'prices2', 'prices3' ],
9205|   [ 'prices2', 'prices3' ],
9206|   [ 'prices2', 'prices3' ]
9207| ] 
9208| CONSISTENT X declares a 2:1 split effective 2026-03-09; the window-median close ratio is 2 (single-day ratio 2). [
9209|   [ 'same.csv2' ],
9210|   [ 'same.csv2', 'same.csv3' ],
9211|   [ 'same.csv2', 'same.csv3' ]
9212| ] 
9213| CONFIRMED_INCONSISTENCY X declares a 2:1 split effective 2026-03-11; the window-median close ratio is 1.666666666666666666666666667 (single-day ratio 1.666666666666666666666666667). [ [ 'actions2' ], [ 'prices2', 'prices3' ] ] 
9214| INDETERMINATE X declares a 2:1 split effective 2026-03-11; the window-median close ratio is 2 (single-day ratio 2). [ [ 'actions2' ] ] 
9215| [ [ '0.98', '0.98' ], [ '0.9604', '0.9604' ] ]
9216| [ [ undefined, undefined ], [ undefined, '0.98' ] ]
9217| 
9218| exec
9219| /bin/bash -lc "git rev-parse --short HEAD; sed -n '230,260p' node_modules/papaparse/papaparse.js; node scripts/verify-fixtures.mjs | tail -1; git grep -n 'cumulativeSplitFactors' HEAD -- src; git show HEAD:tests/fixtures/AA-05/fixture.json" in /home/hatch/workspace/p048-establishment-t013
9220|  succeeded in 3543ms:
9221| 00e73fc
9222| 
9223| 			if (Array.isArray(_input.data))
9224| 			{
9225| 				if (!_input.fields)
9226| 					_input.fields = _input.meta && _input.meta.fields || _columns;
9227| 
9228| 				if (!_input.fields)
9229| 					_input.fields =  Array.isArray(_input.data[0])
9230| 						? _input.fields
9231| 						: typeof _input.data[0] === 'object'
9232| 							? Object.keys(_input.data[0])
9233| 							: [];
9234| 
9235| 				if (!(Array.isArray(_input.data[0])) && typeof _input.data[0] !== 'object')
9236| 					_input.data = [_input.data];	// handles input like [1,2,3] or ['asdf']
9237| 			}
9238| 
9239| 			return serialize(_input.fields || [], _input.data || [], _skipEmptyLines);
9240| 		}
9241| 
9242| 		// Default (any valid paths should return before this)
9243| 		throw new Error('Unable to serialize unrecognized input');
9244| 
9245| 
9246| 		function unpackConfig()
9247| 		{
9248| 			if (typeof _config !== 'object')
9249| 				return;
9250| 
9251| 			if (typeof _config.delimiter === 'string'
9252|                 && !Papa.BAD_DELIMITERS.filter(function(value) { return _config.delimiter.indexOf(value) !== -1; }).length)
9253| verify:fixtures FAILED (8 check(s))
9254| HEAD:src/core/split-audit.ts:27:export function cumulativeSplitFactors(
9255| {
9256|   "id": "AA-05",
9257|   "title": "Capital-gain distribution classification ambiguity",
9258|   "config": {
9259|     "priceBasis": "UNADJUSTED",
9260|     "volumeBasis": "UNADJUSTED",
9261|     "adjCloseSemantics": "TOTAL_RETURN_ADJUSTED",
9262|     "dividendsFieldSemantics": "UNKNOWN",
9263|     "priceTolerancePct": 8,
9264|     "volumeSupportTolerancePct": 45,
9265|     "sessionPriceTolerancePct": 0.1,
9266|     "sessionVolumeTolerancePct": 0.5
9267|   },
9268|   "expectedStatus": "INDETERMINATE",
9269|   "derivation": "F_prev = 95.8/100 = 0.958, m_observed = 0.958. Ordinary-only: 1 - 1.20/100 = 0.988 (residual 0.03). Total distribution: 1 - (1.20+3.00)/100 = 0.958 (residual 0). Double-count trap: if the Dividends field already included the capital gain (4.20) and the separate 3.00 were added again, D = 7.20 -> 0.928 (residual 0.03). Observed factor matches total-distribution counted once. Field semantics are UNKNOWN in this fixture, so the audit must present both interpretations and stay INDETERMINATE rather than silently choosing one."
9270| }
9271| exec
9272| /bin/bash -lc "git rev-parse --short HEAD; node --input-type=commonjs <<'JS'
9273| const ts=require('typescript'),fs=require('fs'),path=require('path'),cache={};
9274| function load(f){f=path.resolve(f+'.ts');if(cache[f])return cache[f];let e=cache[f]={};new Function('require','exports',ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText)(s=>s.startsWith('.')?load(path.join(path.dirname(f),s)):require(s),e);return e}
9275| const W=load('src/worker/audit.worker'),C=load('src/io/csv'),D=load('src/core/distribution-audit'),T=load('src/core/types'),E=load('src/io/export'),cfg={...T.DEFAULT_AUDIT_CONFIG,priceBasis:'UNADJUSTED',volumeBasis:'UNADJUSTED',dividendsFieldSemantics:'ORDINARY_ONLY',adjCloseSemantics:'TOTAL_RETURN_ADJUSTED'};
9276| const p='symbol,date,open,high,low,close,adj_close,volume\\n',a='symbol,ex_date,action_type,cash_amount,split_num,split_den\\n',i='symbol,session_date,timestamp,session,open,high,low,close,volume\\n',price=(day,x,v,y=x)=>'X,2026-03-'+day+','+[x,x,x,x,y,v].join(',')+'\\n',b=(t,x,l='regular',v=1)=>'X,2026-03-10,2026-03-10T'+t+'Z,'+[l,x,x,x,x,v].join(',')+'\\n',cash=(day,x)=>'X,2026-03-'+day+',cash_dividend,'+x+',,\\n',s=day=>'X,2026-03-'+day+',stock_split,,2,1\\n';
9277| async function run(prices,actions,intraday,config=cfg,name){let z;await W.handleAuditRequest({type:'AUDIT',requestId:'1',config,files:Object.entries({prices,actions,intraday}).filter(x=>x[1]).map(([role,t])=>({role,fileName:name||role,bytes:new TextEncoder().encode(t).buffer}))},r=>z=r);if("'!z.report)throw Error(z.message);return z.report}
9278| (async()=>{let source=fs.readFileSync('"'tests/unit/split-hypothesis.test.ts','utf8');let sweep=new Function('Decimal','detectSplitHypotheses','UNADJUSTED',ts.transpileModule(source.slice(source.indexOf('function priceRow'),source.indexOf('function jumpRows'))+source.slice(source.indexOf('const PERTURBATION_SEED'),source.indexOf(\"describe('1000-case\"))+source.slice(source.indexOf('const runSweep'),source.indexOf('const hypotheses = runSweep'))+'return runSweep;', {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText)(require('decimal.js'),load('src/core/split-audit').detectSplitHypotheses,cfg);let h=sweep();console.log(h.length,new Set(h.map(x=>x.conclusion)),JSON.stringify(h,(_,v)=>typeof v==='bigint'?String(v):v)===JSON.stringify(sweep(),(_,v)=>typeof v==='bigint'?String(v):v))
9279| for(let j=1;j<=8;j++){let dir='tests/fixtures/AA-0'+j+'/',args=['prices','actions','intraday'].map(k=>fs.existsSync(dir+k+'.csv')?fs.readFileSync(dir+k+'.csv','utf8'):undefined);args.push(JSON.parse(fs.readFileSync(dir+'fixture.json')).config);let r=await run(...args);console.log(j,r.findings.map(x=>x.status),JSON.stringify(r.findings)===JSON.stringify((await run(...args)).findings))}
9280| let pr='\\ufeff'+(p+price(10,100,1)+'\\n'+price(11,50,2)).replaceAll('\\n','\\r\\n'),ac=a.trim()+',source_ref\\r\\n'+s(11).trim()+',\"甲,乙\\r\\n丙\"\\r\\n\\r\\n'+s(12).trim()+',丁\\r\\n';let rep=await run(pr,ac);console.log(rep.inputManifest.map((e,j)=>[e.byteSize,e.rowCount,e.sha256===require('crypto').createHash('sha256').update([pr,ac][j]).digest('hex')]),C.parseActionsCsv(ac,'a').rows.map(x=>x.sourceRow),C.parsePricesCsv(pr,'p').rows.map(x=>x.sourceRow));console.log([107.99,108,108.01].map(x=>load('src/core/decimal').withinRelativeTolerance(new (require('decimal.js'))(String(x)),new (require('decimal.js'))('100'),8)))})();
9281| JS" in /home/hatch/workspace/p048-establishment-t013
9282|  succeeded in 5663ms:
9283| 00e73fc
9284| 507 Set(1) { 'SUSPECTED_ANOMALY' } true
9285| 1 [ 'CONSISTENT' ] true
9286| 2 [ 'CONSISTENT' ] true
9287| 3 [ 'SUSPECTED_ANOMALY' ] true
9288| 4 [ 'CONSISTENT' ] true
9289| 5 [ 'INDETERMINATE' ] true
9290| 6 [ 'INDETERMINATE' ] true
9291| 7 [ 'SUSPECTED_ANOMALY' ] true
9292| 8 [ 'INDETERMINATE' ] true
9293| [ [ 122, 2, true ], [ 154, 2, true ] ] [ 2, 5 ] [ 2, 4 ]
9294| [ true, true, false ]
9295| 
9296| exec
9297| /bin/bash -lc "git rev-parse --short HEAD; node scripts/verify-fixtures.mjs | grep FAIL; grep -nE '_config.download|NetworkStreamer' node_modules/papaparse/papaparse.js; python3 -B -c 'import json, pathlib, oracle.reference_math as r
9298| for d in sorted(pathlib.Path(\"tests/fixtures\").glob(\"AA-*\")):print(d,r.audit(d)==json.loads((d/\"expected.json\").read_text()))'" in /home/hatch/workspace/p048-establishment-t013
9299|  succeeded in 2052ms:
9300| 00e73fc
9301| FAIL AA-01 oracle run — Error: spawnSync python3 EPERM
9302| FAIL AA-02 oracle run — Error: spawnSync python3 EPERM
9303| FAIL AA-03 oracle run — Error: spawnSync python3 EPERM
9304| FAIL AA-04 oracle run — Error: spawnSync python3 EPERM
9305| FAIL AA-05 oracle run — Error: spawnSync python3 EPERM
9306| FAIL AA-06 oracle run — Error: spawnSync python3 EPERM
9307| FAIL AA-07 oracle run — Error: spawnSync python3 EPERM
9308| FAIL AA-08 oracle run — Error: spawnSync python3 EPERM
9309| verify:fixtures FAILED (8 check(s))
9310| 80:	Papa.NetworkStreamer = NetworkStreamer;
9311| 114:		if (_config.downloadTimeout !== undefined)
9312| 116:			var downloadTimeout = parseInt(_config.downloadTimeout);
9313| 119:				throw new Error('Config downloadTimeout value (' + _config.downloadTimeout + ') not parsable by parseInt(val).');
9314| 121:			_config.downloadTimeout = downloadTimeout;
9315| 159:			if (_config.download)
9316| 160:				streamer = new NetworkStreamer(_config);
9317| 545:	function NetworkStreamer(config)
9318| 599:			xhr.open(this._config.downloadRequestBody ? 'POST' : 'GET', this._input, !IS_WORKER);
9319| 601:			if (this._config.downloadTimeout && !IS_WORKER)
9320| 603:				xhr.timeout = this._config.downloadTimeout;
9321| 606:			if (this._config.downloadRequestHeaders)
9322| 608:				var headers = this._config.downloadRequestHeaders;
9323| 623:				xhr.send(this._config.downloadRequestBody);
9324| 658:			this._chunkError('Request timed out after ' + this._config.downloadTimeout + 'ms');
9325| 670:	NetworkStreamer.prototype = Object.create(ChunkStreamer.prototype);
9326| 671:	NetworkStreamer.prototype.constructor = NetworkStreamer;
9327| tests/fixtures/AA-01 True
9328| tests/fixtures/AA-02 True
9329| tests/fixtures/AA-03 True
9330| tests/fixtures/AA-04 True
9331| tests/fixtures/AA-05 True
9332| tests/fixtures/AA-06 True
9333| tests/fixtures/AA-07 True
9334| tests/fixtures/AA-08 True
9335| 
9336| codex
9337| 8 个 fixture 的 findings 各运行两次，序列化结果一致。固定种子 1000 例中检出 507 个无记录候选，均为疑似异常。验证脚本调用 Python 时遇到 `EPERM`，我已直接运行同一 oracle，8 份结果都与 `expected.json` 一致。
9338| exec
9339| /bin/bash -lc "git rev-parse --short HEAD; node --input-type=commonjs <<'JS'
9340| const ts=require('typescript'),fs=require('fs'),path=require('path'),cache={};
9341| function load(f){f=path.resolve(f+'.ts');if(cache[f])return cache[f];let e=cache[f]={};new Function('require','exports',ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText)(s=>s.startsWith('.')?load(path.join(path.dirname(f),s)):require(s),e);return e}
9342| const W=load('src/worker/audit.worker'),C=load('src/io/csv'),D=load('src/core/distribution-audit'),T=load('src/core/types'),E=load('src/io/export'),cfg={...T.DEFAULT_AUDIT_CONFIG,priceBasis:'UNADJUSTED',volumeBasis:'UNADJUSTED',dividendsFieldSemantics:'ORDINARY_ONLY',adjCloseSemantics:'TOTAL_RETURN_ADJUSTED'};
9343| const p='symbol,date,open,high,low,close,adj_close,volume\\n',a='symbol,ex_date,action_type,cash_amount,split_num,split_den\\n',i='symbol,session_date,timestamp,session,open,high,low,close,volume\\n',price=(day,x,v,y=x)=>'X,2026-03-'+day+','+[x,x,x,x,y,v].join(',')+'\\n',b=(t,x,l='regular',v=1)=>'X,2026-03-10,2026-03-10T'+t+'Z,'+[l,x,x,x,x,v].join(',')+'\\n',cash=(day,x)=>'X,2026-03-'+day+',cash_dividend,'+x+',,\\n',s=day=>'X,2026-03-'+day+',stock_split,,2,1\\n';
9344| async function run(prices,actions,intraday,config=cfg,name){let z;await W.handleAuditRequest({type:'AUDIT',requestId:'1',config,files:Object.entries({prices,actions,intraday}).filter(x=>x[1]).map(([role,t])=>({role,fileName:name||role,bytes:new TextEncoder().encode(t).buffer}))},r=>z=r);if("'!z.report)throw Error(z.message);return z.report}
9345| (async()=>{let pr=p+price(10,100,1,95.8)+price(11,100,1),ac=a+cash(11,4.2)+'"'X,2026-03-11,capital_gain_distribution,3,,\\n';for(let y of ['95.8','92.8'])console.log((await run(pr.replace('95.8',y),ac,null,{...cfg,dividendsFieldSemantics:'INCLUDES_CAPITAL_GAINS'})).findings.map(f=>[f.status,f.code]));for(let args of [[p+price(10,100,1),null,i+b('12:00',100)+b('13:00',100,'unknown')],[p+price(10,100,1)+price(11,50,2),a+s(11),null,T.DEFAULT_AUDIT_CONFIG],[p+price(10,100,1)+price(11,50,2,50),a+s(11)+cash(11,2)],[p+price(10,100,1,49)+price(11,49,2),a+s(11)+cash(11,2)]]){let r=await run(...args);console.log(r.findings.map(f=>[f.status,f.code,[...f.supportingEvidence,...f.counterEvidence].flatMap(e=>e.rowRefs.map(x=>x.file+x.row))]))}
9346| let csv=C.parsePricesCsv(p+price(10,100,1)+price(11,50,2),'p',{mapping:{date:'date'}});console.log(csv.rows[0].adjClose.toString());console.log(C.parsePricesCsv(p+price(10,0,1)+price(10,100,1),'p').rows.length);console.log(load('src/core/validate').validatePriceRows(C.parsePricesCsv(p+price(10,0,1)+price(10,100,1),'p').rows).rows.length);console.log((await run(p+price(10,100,1),null,i+b('12:00',100)+b('12:00',100))).findings[0].status);console.log(require('papaparse').parse(E.csvField('甲,\"乙\"\\n丙')+',OK').data)})();
9347| JS" in /home/hatch/workspace/p048-establishment-t013
9348|  succeeded in 3127ms:
9349| 00e73fc
9350| [ [ 'CONFIRMED_INCONSISTENCY', 'CAPITAL_GAIN_NOT_ADJUSTED' ] ]
9351| [ [ 'CONSISTENT', undefined ] ]
9352| [ [ 'INDETERMINATE', undefined, [ 'intraday2', 'intraday2' ] ] ]
9353| [ [ 'INDETERMINATE', undefined, [ 'actions2', 'actions2' ] ] ]
9354| [
9355|   [
9356|     'CONSISTENT',
9357|     undefined,
9358|     [
9359|       'actions2',
9360|       'prices2',
9361|       'prices3',
9362|       'prices2',
9363|       'prices3',
9364|       'actions2'
9365|     ]
9366|   ],
9367|   [
9368|     'CONFIRMED_INCONSISTENCY',
9369|     undefined,
9370|     [
9371|       'actions3', 'prices2',
9372|       'prices3',  'prices2',
9373|       'prices3',  'prices2',
9374|       'prices3',  'prices2',
9375|       'prices3',  'prices2',
9376|       'prices3'
9377|     ]
9378|   ]
9379| ]
9380| [
9381|   [
9382|     'CONSISTENT',
9383|     undefined,
9384|     [
9385|       'actions2',
9386|       'prices2',
9387|       'prices3',
9388|       'prices2',
9389|       'prices3',
9390|       'actions2'
9391|     ]
9392|   ],
9393|   [
9394|     'CONFIRMED_INCONSISTENCY',
9395|     undefined,
9396|     [
9397|       'actions3', 'prices2',
9398|       'prices3',  'prices2',
9399|       'prices3',  'prices2',
9400|       'prices3',  'prices2',
9401|       'prices3',  'prices2',
9402|       'prices3'
9403|     ]
9404|   ]
9405| ]
9406| 100
9407| 2
9408| 0
9409| CONFIRMED_INCONSISTENCY
9410| [ [ '甲,"乙"\n丙', 'OK' ] ]
9411| 
9412| codex
9413| # 覆盖声明
9414| 
9415| **审查对象为 ActionAudit 冻结候选提交 `00e73fc`，审查结论为不可进入发布冻结。**
9416| 
9417| 本次审查对照了指定的项目书章节和实施计划约束。已核对仓库 HEAD，读取指定文件，并对部分数学、状态、解析、追溯及 Worker 处理路径进行了本地合成输入行为验证。
9418| 
9419| 全程未修改仓库文件，未创建或删除测试文件，未连接线上系统。
9420| 
9421| ## 一、实际读完的文件清单
9422| 
9423| ### 核心计算及报告组装
9424| 
9425| - `src/core/types.ts`
9426| - `src/core/decimal.ts`
9427| - `src/core/split-audit.ts`
9428| - `src/core/distribution-audit.ts`
9429| - `src/core/session-audit.ts`
9430| - `src/core/validate.ts`
9431| - `src/core/evidence.ts`
9432| - `src/core/audit.ts`
9433| 
9434| ### 输入输出及 Worker
9435| 
9436| - `src/io/csv.ts`
9437| - `src/io/export.ts`
9438| - `src/worker/protocol.ts`
9439| - `src/worker/audit.worker.ts`
9440| 
9441| ### 用户界面
9442| 
9443| - `src/ui/App.tsx`
9444| - `src/ui/ImportWizard.tsx`
9445| - `src/ui/ProfilePanel.tsx`
9446| - `src/ui/Overview.tsx`
9447| - `src/ui/Findings.tsx`
9448| - `src/ui/EvidenceInspector.tsx`
9449| - `src/ui/Timeline.tsx`
9450| - `src/ui/ExportPanel.tsx`
9451| - `src/ui/styles.css`
9452| - `src/main.tsx`
9453| 
9454| 仓库实际入口是 `src/main.tsx`，不存在 `src/ui/main.tsx`。
9455| 
9456| ### 数学 oracle
9457| 
9458| - `oracle/reference_math.py`
9459| 
9460| ### 单元测试及辅助文件
9461| 
9462| - `tests/unit/audit.test.ts`
9463| - `tests/unit/csv-parse.test.ts`
9464| - `tests/unit/decimal.test.ts`
9465| - `tests/unit/distribution-audit.test.ts`
9466| - `tests/unit/export-render.test.ts`
9467| - `tests/unit/export.test.ts`
9468| - `tests/unit/oracle-parity.test.ts`
9469| - `tests/unit/session-audit.test.ts`
9470| - `tests/unit/smoke.test.ts`
9471| - `tests/unit/split-audit.test.ts`
9472| - `tests/unit/split-hypothesis.test.ts`
9473| - `tests/unit/types-schema.test.ts`
9474| - `tests/unit/validate.test.ts`
9475| - `tests/unit/worker.test.ts`
9476| - `tests/unit/fixture-helpers.ts`
9477| 
9478| ### E2E 与隐私测试
9479| 
9480| - `tests/e2e/audit-flow.spec.ts`
9481| - `tests/e2e/helpers.ts`
9482| - `tests/privacy/network.spec.ts`
9483| - `tests/privacy/storage.spec.ts`
9484| - `tests/privacy/perf.spec.ts`
9485| 
9486| ### 固定 fixture 期望文件
9487| 
9488| - `tests/fixtures/AA-01/expected.json`
9489| - `tests/fixtures/AA-02/expected.json`
9490| - `tests/fixtures/AA-03/expected.json`
9491| - `tests/fixtures/AA-04/expected.json`
9492| - `tests/fixtures/AA-05/expected.json`
9493| - `tests/fixtures/AA-06/expected.json`
9494| - `tests/fixtures/AA-07/expected.json`
9495| - `tests/fixtures/AA-08/expected.json`
9496| 
9497| ### 验收脚本及构建配置
9498| 
9499| - `scripts/verify-fixtures.mjs`
9500| - `scripts/verify-privacy.mjs`
9501| - `vite.config.ts`
9502| - `index.html`
9503| - `package.json`
9504| 
9505| 另读取了 `tests/fixtures/AA-05/fixture.json` 的完整内容，并通过本地程序读取八组 fixture 的 CSV 和配置进行计算验证。
9506| 
9507| ## 二、未覆盖部分及原因
9508| 
9509| - 当前工作区没有 `dist/`。构建会生成文件，因此没有重新构建生产包。
9510| - 没有执行会生成截图、日志、导出样本或临时目录的完整 Vitest、Playwright 测试套件。
9511| - 对已安装的主要运行时依赖进行了针对网络和存储 API 的静态检索，没有逐行审阅全部第三方依赖及传递依赖。
9512| - 第六项完成了导出实现阅读、正常 HTML/CSV 格式和 CSV 往返检查。未开展注入漏洞挖掘、绕过测试或构造注入复现。
9513| - Worker 验证通过内存调用 `handleAuditRequest` 完成，没有启动真实浏览器 Worker。
9514| - 未实际测量浏览器端 50,000 日线和 250,000 intraday 的端到端耗时。
9515| 
9516| ## 三、七个重点覆盖结论
9517| 
9518| | 编号 | 审查重点 | 结论 | 主要发现 |
9519| |---|---|---|---|
9520| | 1 | 拆股价格及成交量因子方向 | 有发现 | 单事件方向正确，相邻事件窗口互相污染 |
9521| | 2 | 分红及资本利得双计 | 有发现 | 含资本利得的原始金额存在语义歧义，同一观察区间可重复累计 |
9522| | 3 | 真实价格冲击错误确认 | 有发现 | 无记录路径封顶正确，有记录路径把窗口偏差直接确认为矛盾 |
9523| | 4 | UNKNOWN 错误升级 | 有发现 | 缺失标签或金额被过滤后，剩余数据可能得到一致结论 |
9524| | 5 | RowRef、SHA-256 与 manifest | 有发现 | 原始字节哈希正确，存在文件身份歧义和关键证据行丢失 |
9525| | 6 | HTML/CSV 导出 | 部分覆盖，正常格式无发现 | 转义及序列化实现已读，注入安全性未作完整验证 |
9526| | 7 | 外部网络及持久化 | 产品源码静态检查无发现，验收覆盖有发现 | 未见产品主动外联或持久化，现有测试不足以证明全部隐私要求 |
9527| 
9528| ## 四、实际执行的只读行为验证
9529| 
9530| 使用本地已安装的 TypeScript 编译器在内存中转换源码，直接调用原有计算函数和 Worker 处理函数，没有生成编译产物。
9531| 
9532| ### 固定 fixture
9533| 
9534| | Fixture | 实际 finding 状态 | Python oracle 与 expected.json | 两次 findings 序列化 |
9535| |---|---|---|---|
9536| | AA-01 | CONSISTENT | 一致 | 字节一致 |
9537| | AA-02 | CONSISTENT | 一致 | 字节一致 |
9538| | AA-03 | SUSPECTED_ANOMALY | 一致 | 字节一致 |
9539| | AA-04 | CONSISTENT | 一致 | 字节一致 |
9540| | AA-05 | INDETERMINATE | 一致 | 字节一致 |
9541| | AA-06 | INDETERMINATE | 一致 | 字节一致 |
9542| | AA-07 | SUSPECTED_ANOMALY | 一致 | 字节一致 |
9543| | AA-08 | INDETERMINATE | 一致 | 字节一致 |
9544| 
9545| `verify-fixtures.mjs` 直接执行时，当前环境拒绝 Node 子进程调用 Python，产生八次 `spawnSync python3 EPERM`。随后直接运行 Python oracle，并逐一比较八份 JSON，全部一致。该环境问题没有计入产品缺陷。
9546| 
9547| ### 其他实测
9548| 
9549| - 使用现有测试中的种子 `20261213` 和生成器执行 1000 个扰动案例，两次均检出 507 个候选，全部为 `SUSPECTED_ANOMALY`。
9550| - 8% 相对容差下，期望值 100、观察值 107.99、108、108.01 的支持结果依次为 `true、true、false`。
9551| - BOM、CRLF、引号内换行、中文、空行及尾随换行组合输入中，价格记录物理起始行为 2、4，行动记录为 2、5，均符合预期。
9552| - 两份上述合成文件的 Worker manifest 字节数为 122、154，数据记录数均为 2，SHA-256 均与独立 Node 哈希计算一致。
9553| - 普通包含中文、逗号、双引号和换行的 CSV 字段可以正确往返。
9554| 
9555| 以下发现中，**实测**表示已执行对应的内存行为测试，**静态确认**表示由已读代码直接确定，**未证实**表示尚缺必要的运行环境或输入契约证据。
9556| 
9557| ---
9558| 
9559| # 审查发现
9560| 
9561| 为减少重复，以下合成 CSV 如未特别说明，均使用这些表头。
9562| 
9563| ```csv
9564| symbol,date,open,high,low,close,adj_close,volume
9565| ```
9566| 
9567| ```csv
9568| symbol,ex_date,action_type,cash_amount,split_num,split_den
9569| ```
9570| 
9571| ```csv
9572| symbol,session_date,timestamp,session,open,high,low,close,volume
9573| ```
9574| 
9575| 默认已声明配置使用 `UNADJUSTED` 价格及成交量、`TOTAL_RETURN_ADJUSTED`、`ORDINARY_ONLY`，其余使用项目默认容差。所有示例均为合成数据。
9576| 
9577| ## R-01　相邻拆股互相污染中位数窗口，正确数据被确认不一致
9578| 
9579| **严重度　P0｜实测**
9580| 
9581| **位置**
9582| 
9583| - `src/core/split-audit.ts:48-61`
9584| - `src/core/split-audit.ts:129-137`
9585| - `src/core/split-audit.ts:158-177`
9586| - `src/core/split-audit.ts:227-240`
9587| - `tests/unit/split-audit.test.ts:191-236`
9588| 
9589| **问题描述**
9590| 
9591| 每个拆股独立使用原始前后五行计算中位数，没有隔离窗口内其他拆股，也没有先统一价格和成交量口径。
9592| 
9593| **触发条件**
9594| 
9595| 价格文件：
9596| 
9597| ```csv
9598| X,2026-03-10,100,100,100,100,100,1
9599| X,2026-03-11,50,50,50,50,50,2
9600| X,2026-03-12,25,25,25,25,25,4
9601| ```
9602| 
9603| 行动文件：
9604| 
9605| ```csv
9606| X,2026-03-11,stock_split,,2,1
9607| X,2026-03-12,stock_split,,2,1
9608| ```
9609| 
9610| **期望行为**
9611| 
9612| 依据项目书 §6.2、§6.5、§11，两次拆股累计价格因子为 `1/4`，成交量因子为 `4`。两个相邻交易日的转换均完全正确，不应产生确定性矛盾。
9613| 
9614| **实际行为**
9615| 
9616| 第一个事件的后窗中位数为 37.5，观察比例为 `100/37.5 = 2.666666…`。
9617| 
9618| 第二个事件的前窗中位数为 75，观察比例为 `75/25 = 3`。
9619| 
9620| 第 132 行将两次价格不支持都升级为 `CONFIRMED_INCONSISTENCY`。
9621| 
9622| 虽然第 27–36 行实现了正确的累计因子函数，但产品其他路径没有调用它。
9623| 
9624| **复现方式**
9625| 
9626| 将上述两份 CSV 以字节载荷传入 `handleAuditRequest`。实测得到两个 `SPLIT_FACTOR_MISMATCH`，两者均为 `CONFIRMED_INCONSISTENCY`，而两个单日比例均为 2。
9627| 
9628| 现有多事件测试第 192 行明确安排每段五行数据，使窗口不会相互覆盖，没有覆盖本反例。
9629| 
9630| **类别　1、额外反例**
9631| 
9632| ---
9633| 
9634| ## R-02　拆股与现金分配同日发生，分配公式未剥离拆股因素
9635| 
9636| **严重度　P0｜实测**
9637| 
9638| **位置**
9639| 
9640| - `src/core/distribution-audit.ts:97-107`
9641| - `src/core/distribution-audit.ts:252-293`
9642| - `src/core/distribution-audit.ts:230-241`
9643| - `src/core/audit.ts:136-143`
9644| 
9645| **问题描述**
9646| 
9647| 分配检查只接收现金类事件组，没有处理相同观察区间内拆股对 `AdjClose/Close` 比率造成的变化。
9648| 
9649| **触发条件**
9650| 
9651| 价格文件：
9652| 
9653| ```csv
9654| X,2026-03-10,100,100,100,100,49,1
9655| X,2026-03-11,49,49,49,49,49,2
9656| ```
9657| 
9658| 行动文件：
9659| 
9660| ```csv
9661| X,2026-03-11,stock_split,,2,1
9662| X,2026-03-11,cash_dividend,2,,
9663| ```
9664| 
9665| 现金额按拆股前每股口径声明。
9666| 
9667| **期望行为**
9668| 
9669| 依据项目书 §6.2、§6.3、§6.5，拆股价格因子为 0.5，现金分配因子为 0.98，组合因子为：
9670| 
9671| \[
9672| 0.5\times0.98=0.49
9673| \]
9674| 
9675| 如果产品无法确认同日分配的每股口径，应返回 `INDETERMINATE`。
9676| 
9677| **实际行为**
9678| 
9679| 第 275–281 行得到 `mObserved=0.49`，第 141 行仅计算现金分配预期 `0.98`，第 241 行确认不一致。
9680| 
9681| **复现方式**
9682| 
9683| 调用 Worker 处理上述输入。实测同一报告出现：
9684| 
9685| - `SPLIT = CONSISTENT`
9686| - `DISTRIBUTION = CONFIRMED_INCONSISTENCY`
9687| 
9688| 没有证据表明分配算法考虑了已知拆股因子。
9689| 
9690| **类别　1、2、额外反例**
9691| 
9692| ---
9693| 
9694| ## R-03　不同除息日期复用同一观察区间，累计乘数被重复应用
9695| 
9696| **严重度　P0｜实测**
9697| 
9698| **位置**
9699| 
9700| - `src/core/distribution-audit.ts:97-107`
9701| - `src/core/distribution-audit.ts:252-253`
9702| - `src/core/distribution-audit.ts:479-505`
9703| - `oracle/reference_math.py:155-167`
9704| 
9705| **问题描述**
9706| 
9707| 多个不同 exDate 如果落在同一对价格记录之间，每个日期都会复用同一个 `F_prev/F_ex`，然后再次连乘。
9708| 
9709| **触发条件**
9710| 
9711| 价格文件：
9712| 
9713| ```csv
9714| X,2026-03-06,100,100,100,100,98,1
9715| X,2026-03-09,100,100,100,100,100,1
9716| ```
9717| 
9718| 行动文件：
9719| 
9720| ```csv
9721| X,2026-03-07,cash_dividend,2,,
9722| X,2026-03-08,cash_dividend,2,,
9723| ```
9724| 
9725| 3 月 7 日和 8 日为周末，输入只有周五和周一的观察值。
9726| 
9727| **期望行为**
9728| 
9729| 依据项目书 §6.3、§6.5，同一观察区间只能使用一次。若无法独立分辨两次事件的贡献，应当进行区间联合检查或保持 `INDETERMINATE`。
9730| 
9731| **实际行为**
9732| 
9733| 两个事件都得到：
9734| 
9735| ```text
9736| mObserved = 0.98
9737| TOTAL = 0.98
9738| conclusion = CONSISTENT
9739| ```
9740| 
9741| 第二个事件累计观察乘数变为：
9742| 
9743| \[
9744| 0.98^2=0.9604
9745| \]
9746| 
9747| 实际输入只提供了一次 0.98 的变化。
9748| 
9749| **复现方式**
9750| 
9751| 调用 `checkDistributionEvents`，断言第二项 `cumulativeObservedMultiplier`。实测第一项为 `0.98`，第二项为 `0.9604`，两个事件均被判一致。
9752| 
9753| Python oracle 同样使用相同的价格区间搜索逻辑，因此单纯核对 oracle 不能排除此问题。
9754| 
9755| **类别　2、额外反例**
9756| 
9757| ---
9758| 
9759| ## R-04　缺失 session 标签的记录被删除，剩余记录仍可获得一致结论
9760| 
9761| **严重度　P0｜实测**
9762| 
9763| **位置**
9764| 
9765| - `src/io/csv.ts:351-365`
9766| - `src/io/csv.ts:422-434`
9767| - `src/worker/audit.worker.ts:111-119`
9768| - `src/worker/audit.worker.ts:135-142`
9769| - `src/core/session-audit.ts:164-188`
9770| - `tests/unit/csv-parse.test.ts:199-213`
9771| 
9772| **问题描述**
9773| 
9774| 空标签和非法标签在解析阶段被过滤，session 检查无法得知同一日期存在被删除的未知时段记录。
9775| 
9776| **触发条件**
9777| 
9778| 日线：
9779| 
9780| ```csv
9781| X,2026-03-10,100,100,100,100,100,1
9782| ```
9783| 
9784| Intraday：
9785| 
9786| ```csv
9787| X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1
9788| X,2026-03-10,2026-03-10T13:00:00Z,,100,100,100,100,1
9789| ```
9790| 
9791| **期望行为**
9792| 
9793| 项目书 §6.4、§6.5、§11 和实施计划 §0 第5条明确要求缺失 session 标签时不得给出 regular-session 已验证结论。
9794| 
9795| **实际行为**
9796| 
9797| 第二行产生 `SESSION_LABEL_MISSING`，随后被删除。
9798| 
9799| `checkSessions` 只能看到第一行，`unknownBars.length` 为零，两个聚合都与日线相同，第 188 行返回 `CONSISTENT`。
9800| 
9801| **复现方式**
9802| 
9803| 调用 Worker，实测同一日期报告同时出现：
9804| 
9805| ```text
9806| SESSION       CONSISTENT
9807| VALIDATION    CONFIRMED_INCONSISTENCY / SESSION_LABEL_MISSING
9808| ```
9809| 
9810| 原有解析测试只验证坏行被拒绝，没有检查坏行删除后的 session 最终状态。
9811| 
9812| **类别　4**
9813| 
9814| ---
9815| 
9816| ## R-05　同日分配金额缺失时，剩余分配仍可被判一致
9817| 
9818| **严重度　P0｜实测**
9819| 
9820| **位置**
9821| 
9822| - `src/core/validate.ts:126-147`
9823| - `src/worker/audit.worker.ts:112-119`
9824| - `src/worker/audit.worker.ts:135-142`
9825| - `src/core/distribution-audit.ts:255-262`
9826| - `src/core/distribution-audit.ts:284-293`
9827| 
9828| **问题描述**
9829| 
9830| Worker 丢弃金额缺失的行动记录，使分配核心原本用于识别缺失金额的判断失去作用。
9831| 
9832| **触发条件**
9833| 
9834| 价格文件：
9835| 
9836| ```csv
9837| X,2026-03-06,100,100,100,100,98,1
9838| X,2026-03-09,100,100,100,100,100,1
9839| ```
9840| 
9841| 行动文件：
9842| 
9843| ```csv
9844| X,2026-03-09,cash_dividend,2,,
9845| X,2026-03-09,cash_dividend,,,
9846| ```
9847| 
9848| **期望行为**
9849| 
9850| 依据项目书 §6.3、§6.5，同日现金总额未知，无法验证理论乘数，应保持 `INDETERMINATE`。
9851| 
9852| **实际行为**
9853| 
9854| 第二条记录因 `MISSING_ACTION_FIELD` 被 `validateActions` 删除。
9855| 
9856| 第 262 行检查 `actions.some(...cashAmount === undefined)` 时，缺金额的记录已经不存在，随后将总金额认定为 2 并返回 `CONSISTENT`。
9857| 
9858| **复现方式**
9859| 
9860| 调用 Worker。实测结果为：
9861| 
9862| ```text
9863| DISTRIBUTION  CONSISTENT
9864| VALIDATION    CONFIRMED_INCONSISTENCY / MISSING_ACTION_FIELD
9865| ```
9866| 
9867| 分配 finding 自身没有说明该日期存在另一笔金额未知的记录。
9868| 
9869| **类别　2、4**
9870| 
9871| ---
9872| 
9873| ## R-06　已含资本利得的原始 Dividends 金额可能再次加上 Capital Gains
9874| 
9875| **严重度　P0｜设计质疑，行为实测，输入契约待确认**
9876| 
9877| **位置**
9878| 
9879| - `src/io/csv.ts:405-418`
9880| - `src/core/distribution-audit.ts:118-134`
9881| - `src/core/distribution-audit.ts:230-241`
9882| - `src/core/distribution-audit.ts:255-258`
9883| - `src/core/distribution-audit.ts:365-387`
9884| - `tests/unit/distribution-audit.test.ts:195-220`
9885| 
9886| **问题描述**
9887| 
9888| 当 `cash_dividend.cash_amount` 保存供应商已经包含资本利得的 Dividends 原始金额时，代码始终将该金额当作纯普通现金分配，再叠加一次资本利得。
9889| 
9890| **触发条件**
9891| 
9892| 配置：
9893| 
9894| ```text
9895| adjCloseSemantics = TOTAL_RETURN_ADJUSTED
9896| dividendsFieldSemantics = INCLUDES_CAPITAL_GAINS
9897| ```
9898| 
9899| 行动文件：
9900| 
9901| ```csv
9902| X,2026-03-11,cash_dividend,4.20,,
9903| X,2026-03-11,capital_gain_distribution,3.00,,
9904| ```
9905| 
9906| 其中 4.20 已包含普通分配 1.20 和资本利得 3.00。前收盘为 100。
9907| 
9908| **期望行为**
9909| 
9910| 依据项目书 §6.3、实施计划 §0 第7条，应比较仅计算 4.20 与重复计算为 7.20 的解释。
9911| 
9912| 总回报正常预期仍然是总分配只计算一次，即 `0.958`。
9913| 
9914| **实际行为**
9915| 
9916| 第 124–129 行构造的解释是：
9917| 
9918| | 解释 | 金额 | 乘数 |
9919| |---|---:|---:|
9920| | ORDINARY_ONLY | 4.20 | 0.958 |
9921| | TOTAL | 7.20 | 0.928 |
9922| | DOUBLE_COUNT | 10.20 | 0.898 |
9923| 
9924| 对于原始字段本身已包含资本利得的输入，解释整体偏移了一档。
9925| 
9926| **复现方式**
9927| 
9928| 保持除息日 Close 和 Adj Close 均为 100。
9929| 
9930| - 前日 Adj Close 为 95.8，实测返回 `CONFIRMED_INCONSISTENCY / CAPITAL_GAIN_NOT_ADJUSTED`。
9931| - 前日 Adj Close 为 92.8，实测返回 `CONSISTENT`。
9932| 
9933| **设计质疑说明**
9934| 
9935| 我没有把 TOTAL_RETURN 固定按总分配一次的决定本身列为缺陷。问题在于该决定依赖 `cash_dividend` 是否已经被预先规范化为纯普通现金。
9936| 
9937| AA-05 使用的是已拆分的 1.20 和 3.00。如果产品契约强制这种规范化，那么上述原始金额输入就需要明确识别、阻止或说明。当前已读 UI 和 CSV 路径未提供这种区分。
9938| 
9939| 因此，计算行为已证实，真实供应商数据是否落入该路径尚取决于输入契约。
9940| 
9941| **类别　2、设计质疑**
9942| 
9943| ---
9944| 
9945| ## R-07　已记录拆股的中位数偏差被直接升级为确定性矛盾
9946| 
9947| **严重度　P0｜设计质疑，实测**
9948| 
9949| **位置**
9950| 
9951| - `src/core/split-audit.ts:129-137`
9952| - `src/core/split-audit.ts:166-177`
9953| - `src/core/split-audit.ts:213-215`
9954| - `src/core/audit.ts:87-92`
9955| - `tests/unit/split-audit.test.ts:161-170`
9956| - `tests/unit/split-hypothesis.test.ts:140-149`
9957| 
9958| **问题描述**
9959| 
9960| 存在行动记录时，代码仅凭市场价格中位数比值超出容差，就确认违反确定性转换公式。
9961| 
9962| **触发条件**
9963| 
9964| 价格文件：
9965| 
9966| ```csv
9967| X,2026-03-10,100,100,100,100,100,1
9968| X,2026-03-11,60,60,60,60,60,2
9969| ```
9970| 
9971| 行动文件：
9972| 
9973| ```csv
9974| X,2026-03-11,stock_split,,2,1
9975| ```
9976| 
9977| 拆股发生，同时存在真实的价格变化。
9978| 
9979| **期望行为**
9980| 
9981| 项目书 §6.1、§6.2、§6.5 将窗口中位数描述为假设检验，容差只用于表示支持程度。
9982| 
9983| 对不同交易日的市场价格，`100/2=50` 是转换后的历史价格基准，未必等于下一交易日实际收盘价。
9984| 
9985| 当缺乏可直接比较的同一价格不同口径数据时，真实市场波动仍是合理解释。
9986| 
9987| **实际行为**
9988| 
9989| 第 132 行：
9990| 
9991| ```ts
9992| if (!price.supported) return 'CONFIRMED_INCONSISTENCY';
9993| ```
9994| 
9995| 即使只有前后各一个价格点，也会触发该判断。第 215 行同时承认市场变化可以影响中位数。
9996| 
9997| **复现方式**
9998| 
9999| 调用 Worker。实测得到窗口比例 `1.666666…` 和 `CONFIRMED_INCONSISTENCY`。
10000| 
10001| 将同一价格输入的显式拆股记录删除，代码不会将跳变确认成拆股。问题集中在有记录后对证据强度的处理。
10002| 
10003| 原有单测明确要求确认该类偏差，因此需要同步重新审视测试判据。
10004| 
10005| **类别　1、3、设计质疑**
10006| 
10007| ---
10008| 
10009| ## R-08　UNKNOWN 价格或成交量口径未约束 session 一致状态
10010| 
10011| **严重度　P1｜实测**
10012| 
10013| **位置**
10014| 
10015| - `src/core/types.ts:99-108`
10016| - `src/core/session-audit.ts:100-119`
10017| - `src/core/session-audit.ts:176-197`
10018| - `tests/unit/session-audit.test.ts:144-155`
10019| 
10020| **问题描述**
10021| 
10022| session 结论完全忽略 `priceBasis` 和 `volumeBasis`，默认两者均未知时依然可以返回 `CONSISTENT`。
10023| 
10024| **触发条件**
10025| 
10026| 使用 `DEFAULT_AUDIT_CONFIG`。
10027| 
10028| 日线：
10029| 
10030| ```csv
10031| X,2026-03-10,100,100,100,100,100,1
10032| ```
10033| 
10034| Intraday：
10035| 
10036| ```csv
10037| X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1
10038| ```
10039| 
10040| **期望行为**
10041| 
10042| 实施计划 §0 第5条和项目书 §6.5 要求未知价格及成交量口径不得判为 `CONSISTENT`。
10043| 
10044| 可以保留数值相符这一条件性观察。
10045| 
10046| **实际行为**
10047| 
10048| 第 187–188 行只判断两条轨道是否匹配，直接返回 `CONSISTENT`。
10049| 
10050| **复现方式**
10051| 
10052| 使用默认配置调用 Worker，实测 session 状态为 `CONSISTENT`。
10053| 
10054| 原有测试第 149–154 行同样用默认 UNKNOWN 配置要求返回一致，测试固化了这一行为。
10055| 
10056| **类别　4**
10057| 
10058| ---
10059| 
10060| ## R-09　分配检查不考虑未知价格口径
10061| 
10062| **严重度　P1｜实测**
10063| 
10064| **位置**
10065| 
10066| - `src/core/distribution-audit.ts:175-241`
10067| - `src/core/distribution-audit.ts:270-293`
10068| - `src/core/distribution-audit.ts:401-432`
10069| 
10070| **问题描述**
10071| 
10072| 计算 `D/P_prev` 时没有判断价格口径是否已声明，已知 Adj Close 和 Dividends 语义即可得到无条件一致结论。
10073| 
10074| **触发条件**
10075| 
10076| 前收盘 100、前日 Adj Close 98，除息日 Close 与 Adj Close 均为 100，现金分配为 2。
10077| 
10078| 配置：
10079| 
10080| ```text
10081| priceBasis = UNKNOWN
10082| adjCloseSemantics = TOTAL_RETURN_ADJUSTED
10083| dividendsFieldSemantics = ORDINARY_ONLY
10084| ```
10085| 
10086| **期望行为**
10087| 
10088| 根据项目书 §6.3、§6.5 和实施计划 §0 第5条，未知价格口径下应保留条件性算术结果，避免无条件判定一致。
10089| 
10090| **实际行为**
10091| 
10092| 第 188–229 行处理 Adj Close、未知现金、返还资本、Dividends 字段语义，但没有价格口径判断。第 234 行返回 `CONSISTENT`。
10093| 
10094| **复现方式**
10095| 
10096| 使用上述参数调用 Worker。实测 `DISTRIBUTION = CONSISTENT`。
10097| 
10098| 已明确为 UNKNOWN 的分配字段语义本身能够正确保持 `INDETERMINATE`，本发现仅针对价格口径。
10099| 
10100| **类别　4**
10101| 
10102| ---
10103| 
10104| ## R-10　亚毫秒时间戳排序丢失精度，正确日线被判不一致
10105| 
10106| **严重度　P1｜实测**
10107| 
10108| **位置**
10109| 
10110| - `src/io/csv.ts:39`
10111| - `src/io/csv.ts:368-378`
10112| - `src/core/session-audit.ts:62-75`
10113| - `src/core/session-audit.ts:89-96`
10114| - `oracle/reference_math.py:211-227`
10115| 
10116| **问题描述**
10117| 
10118| CSV 接受任意位数的小数秒，但 session 排序通过毫秒精度的 `Date.parse`，不同真实时刻可能被视为同一时刻。
10119| 
10120| **触发条件**
10121| 
10122| 日线：
10123| 
10124| ```csv
10125| X,2026-03-10,100,110,100,110,110,2
10126| ```
10127| 
10128| Intraday 按时间倒序输入：
10129| 
10130| ```csv
10131| X,2026-03-10,2026-03-10T12:00:00.0002Z,regular,110,110,110,110,1
10132| X,2026-03-10,2026-03-10T12:00:00.0001Z,regular,100,100,100,100,1
10133| ```
10134| 
10135| **期望行为**
10136| 
10137| 依据项目书 §6.4、§6.5，较早记录提供 Open 100，较晚记录提供 Close 110。
10138| 
10139| **实际行为**
10140| 
10141| 两个时间戳均被解析到同一毫秒，第 74 行使用物理行号打破平局，得到 Open 110、Close 100。
10142| 
10143| Python `datetime.fromisoformat` 能区分该例中的两个微秒级时间。
10144| 
10145| **复现方式**
10146| 
10147| 调用 Worker。实测两条轨道都被判不匹配，返回 `CONFIRMED_INCONSISTENCY`。
10148| 
10149| 已有测试覆盖不同 UTC 偏移和完全相同时间戳，没有覆盖亚毫秒精度。
10150| 
10151| **类别　额外反例**
10152| 
10153| ---
10154| 
10155| ## R-11　文件同名时 RowRef 无法唯一对应 SHA-256
10156| 
10157| **严重度　P1｜实测**
10158| 
10159| **位置**
10160| 
10161| - `src/core/types.ts:136-140`
10162| - `src/core/evidence.ts:341-350`
10163| - `src/ui/App.tsx:108-113`
10164| - `src/worker/audit.worker.ts:122-131`
10165| - `src/io/export.ts:47-54`
10166| 
10167| **问题描述**
10168| 
10169| 不同文件角色可以使用相同文件名，而 RowRef 只保存文件名和物理行号，无法唯一确定原始文件哈希。
10170| 
10171| **触发条件**
10172| 
10173| 通过 Worker 请求传入两份内容不同的文件：
10174| 
10175| ```text
10176| role=prices,  fileName=same.csv
10177| role=actions, fileName=same.csv
10178| ```
10179| 
10180| 两份文件均有第二行，行动文件第二行为拆股，价格文件第二行为前收盘。
10181| 
10182| **期望行为**
10183| 
10184| 项目书 §7.4、§11 和实施计划 §0 第4条要求每个 finding 的行引用都能唯一映射到原始来源。
10185| 
10186| **实际行为**
10187| 
10188| manifest 存在两个不同哈希，证据同时出现：
10189| 
10190| ```text
10191| SPLIT.ACTION_RECORD  same.csv:2
10192| SPLIT.PRICE_FACTOR   same.csv:2
10193| ```
10194| 
10195| 仅凭 `file,row` 无法确定两者分别对应哪个 manifest 条目。
10196| 
10197| 第 344–348 行的 `lookupIssueRow` 还会优先匹配价格文件，存在验证问题关联到另一角色数据的情况。
10198| 
10199| **复现方式**
10200| 
10201| 以相同文件名调用 Worker，使用价格 `100→50`、成交量 `1→2` 和一条 2:1 行动。实测两类证据均包含 `same.csv:2`，manifest 中来源身份不同。
10202| 
10203| RowRef 二元组设计本身可以保留，但必须保证其中的文件身份唯一。
10204| 
10205| **类别　5**
10206| 
10207| ---
10208| 
10209| ## R-12　session finding 丢失日线来源及未知标签来源
10210| 
10211| **严重度　P1｜实测**
10212| 
10213| **位置**
10214| 
10215| - `src/core/session-audit.ts:201-227`
10216| - `src/core/session-audit.ts:229-241`
10217| - `src/core/session-audit.ts:280-291`
10218| - `src/core/evidence.ts:301-330`
10219| - `tests/unit/session-audit.test.ts:132-142`
10220| 
10221| **问题描述**
10222| 
10223| 底层检查保存了日线和 unknown 行引用，转换为正式 finding 时没有完整传递这些引用。
10224| 
10225| **触发条件**
10226| 
10227| 日线与 regular bar 相同，再加入同日一条显式 `unknown` bar。
10228| 
10229| ```csv
10230| X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1
10231| X,2026-03-10,2026-03-10T13:00:00Z,unknown,100,100,100,100,1
10232| ```
10233| 
10234| **期望行为**
10235| 
10236| 依据项目书 §7.4、§11 和实施计划 §0 第4条，聚合值、被比较的日线以及导致无法判断的未知标签，都应能够返回原始行。
10237| 
10238| **实际行为**
10239| 
10240| 第 287–289 行保留了 `dailyRowRef`、`unknownRowRefs`，但 evidence 组装优先使用 regular 聚合行。
10241| 
10242| 只有确认双轨不匹配时，第 237 行才明确添加日线引用。
10243| 
10244| **复现方式**
10245| 
10246| 调用 Worker 检查最终 `supportingEvidence` 和 `counterEvidence` 的全部 `rowRefs`。
10247| 
10248| 实测状态为 `INDETERMINATE`，引用只有 `intraday:2`，缺少：
10249| 
10250| - `prices:2`
10251| - `intraday:3`
10252| 
10253| 原有测试只检查底层 `SessionCheck.unknownRowRefs`，没有检查最终报告。
10254| 
10255| **类别　5**
10256| 
10257| ---
10258| 
10259| ## R-13　双口径 UNKNOWN 的拆股 finding 丢失观察价格来源
10260| 
10261| **严重度　P1｜实测**
10262| 
10263| **位置**
10264| 
10265| - `src/core/split-audit.ts:140-155`
10266| - `src/core/split-audit.ts:179-194`
10267| - `src/core/evidence.ts:88-94`
10268| - `src/core/evidence.ts:141-161`
10269| 
10270| **问题描述**
10271| 
10272| 未声明价格和成交量口径时，报告仍显示具体观察比例，但支持和反证中只保留行动记录行。
10273| 
10274| **触发条件**
10275| 
10276| 默认 UNKNOWN 配置，价格 `100→50`，成交量 `1→2`，显式 2:1 拆股。
10277| 
10278| **期望行为**
10279| 
10280| 项目书 §6.2 要求未知口径只报告观察变化，§7.4、§11 要求观察变化可追溯到价格行。
10281| 
10282| **实际行为**
10283| 
10284| 第 145 行在缺少 `expectedRatio` 或 `supported` 时直接返回，连已经得到的观察值及其行引用也不加入证据。
10285| 
10286| 最终 hypothesis 仍包含中位数比例和单日比例。
10287| 
10288| **复现方式**
10289| 
10290| 调用 Worker。实测：
10291| 
10292| ```text
10293| status = INDETERMINATE
10294| window-median close ratio = 2
10295| single-day ratio = 2
10296| ```
10297| 
10298| 全部支持和反证引用仅为 `actions:2`，没有价格文件引用。
10299| 
10300| 状态正确，证据链不完整。
10301| 
10302| **类别　5**
10303| 
10304| ---
10305| 
10306| ## R-14　验证错误统一映射为确定性矛盾，混淆输入不足和公式违反
10307| 
10308| **严重度　P1｜实测**
10309| 
10310| **位置**
10311| 
10312| - `src/core/evidence.ts:386-395`
10313| - `src/io/csv.ts:112-119`
10314| - `src/io/csv.ts:351-365`
10315| - `src/io/csv.ts:443-454`
10316| - `tests/unit/audit.test.ts:207-257`
10317| 
10318| **问题描述**
10319| 
10320| 所有 `ERROR` 严重度的验证问题都被无条件映射成 `CONFIRMED_INCONSISTENCY`，没有区分解析失败、处理能力上限和数据公式矛盾。
10321| 
10322| **触发条件**
10323| 
10324| 例如：
10325| 
10326| - 缺失 session 标签。
10327| - 缺失必需现金金额。
10328| - 超出文件大小上限。
10329| - 无法按 UTF-8 解码。
10330| 
10331| **期望行为**
10332| 
10333| 项目书 §6.5 和 §11 要求确认不一致具有明确口径、充分输入和确定性公式违反。无法解析或缺少证据时，应区分输入错误与审计结论。
10334| 
10335| **实际行为**
10336| 
10337| 第 392–394 行：
10338| 
10339| ```ts
10340| const status: AuditStatus = issue.severity === 'ERROR'
10341|   ? 'CONFIRMED_INCONSISTENCY'
10342|   : 'SUSPECTED_ANOMALY';
10343| ```
10344| 
10345| 该映射直接进入报告四态计数。
10346| 
10347| **复现方式**
10348| 
10349| 使用 R-04 或 R-05 的合成输入，检查 `summary.CONFIRMED_INCONSISTENCY`。实测均为 1，即便确认项只来自缺失字段。
10350| 
10351| 超限和编码错误由相同代码路径静态确认。
10352| 
10353| **类别　4、额外反例**
10354| 
10355| ---
10356| 
10357| ## R-15　非交易日拆股的声明日期被替换为下一价格日期
10358| 
10359| **严重度　P1｜实测**
10360| 
10361| **位置**
10362| 
10363| - `src/core/split-audit.ts:339-345`
10364| - `src/core/split-audit.ts:376-395`
10365| - `src/core/evidence.ts:88-94`
10366| - `src/core/evidence.ts:141-154`
10367| - `src/core/evidence.ts:173-184`
10368| 
10369| **问题描述**
10370| 
10371| 有跳变的已记录拆股使用首个可观察交易日作为 finding 的事件日期，并在文本中把该日期描述为公司行动声明的生效日期。
10372| 
10373| **触发条件**
10374| 
10375| 前后日线分别为 2026-03-06 和 2026-03-09，价格从 100 变为 50。
10376| 
10377| 行动记录：
10378| 
10379| ```csv
10380| X,2026-03-07,stock_split,,2,1
10381| ```
10382| 
10383| **期望行为**
10384| 
10385| 依据项目书 §6.2、§7.4 和实施计划 §0 第4条，应保留原始行动的 exDate，并区分首次观察到变化的交易日期。
10386| 
10387| **实际行为**
10388| 
10389| 第 380 行使用 `current.date`，第 153 行将该值写入 finding。
10390| 
10391| 已锚定的原始检查随后被去重，因此原始 exDate 不再作为独立 finding 日期保留。
10392| 
10393| **复现方式**
10394| 
10395| 调用 Worker。实测 hypothesis 包含：
10396| 
10397| ```text
10398| X declares a 2:1 split effective 2026-03-09
10399| ```
10400| 
10401| 原始记录实际为 `2026-03-07`。底层行动证据与 finding 标题日期不一致。
10402| 
10403| **类别　5、额外反例**
10404| 
10405| ---
10406| 
10407| ## R-16　分配累计链中断后，理论累计乘数错误重新开始
10408| 
10409| **严重度　P2｜实测**
10410| 
10411| **位置**
10412| 
10413| - `src/core/distribution-audit.ts:482-505`
10414| 
10415| **问题描述**
10416| 
10417| 理论乘数累计使用空值合并，将从未初始化和已经因缺数据而中断的状态都当成初始乘数 1。
10418| 
10419| **触发条件**
10420| 
10421| 只有 2026-03-06 和 2026-03-09 两条价格记录。
10422| 
10423| 行动文件：
10424| 
10425| ```csv
10426| X,2026-03-05,cash_dividend,2,,
10427| X,2026-03-09,cash_dividend,2,,
10428| ```
10429| 
10430| 第一笔缺少前收盘，第二笔可正常计算 0.98。
10431| 
10432| **期望行为**
10433| 
10434| 依据项目书 §6.3、§6.5，完整累计链不可计算时，应保持不可计算，或明确标注新链的起始日期。
10435| 
10436| **实际行为**
10437| 
10438| 第 498 行：
10439| 
10440| ```ts
10441| const previous = state.theoretical.get(interpretation.kind)
10442|   ?? new Decimal(1);
10443| ```
10444| 
10445| 第一笔保存的 `undefined` 在第二次读取时被替换为 1。
10446| 
10447| **复现方式**
10448| 
10449| 调用 `checkDistributionEvents`。实测第二笔为：
10450| 
10451| ```text
10452| cumulativeObservedMultiplier = undefined
10453| cumulativeTheoreticalMultiplier = 0.98
10454| ```
10455| 
10456| 两条累计链对缺失证据的处理不一致。
10457| 
10458| 目前累计值未完整进入最终 finding，因此严重度低于直接错误判定。
10459| 
10460| **类别　2、4**
10461| 
10462| ---
10463| 
10464| ## R-17　session 证据文本可能与实际比较结果相反
10465| 
10466| **严重度　P2｜实测**
10467| 
10468| **位置**
10469| 
10470| - `src/core/session-audit.ts:187-197`
10471| - `src/core/session-audit.ts:216-227`
10472| - `src/core/evidence.ts:281-298`
10473| 
10474| **问题描述**
10475| 
10476| all-session 匹配日线时，证据文本无条件声称 regular-only 不匹配。
10477| 
10478| **触发条件**
10479| 
10480| 日线为 OHLC 全部 100、成交量 1。
10481| 
10482| Intraday：
10483| 
10484| ```csv
10485| X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1
10486| X,2026-03-10,2026-03-10T13:00:00Z,post,100,100,100,100,0
10487| ```
10488| 
10489| 两条轨道均与日线完全相符，但 bar 数不同。
10490| 
10491| **期望行为**
10492| 
10493| 依据项目书 §6.4、§7.4，证据应准确反映两种聚合均匹配。
10494| 
10495| **实际行为**
10496| 
10497| 第 222–225 行仅根据 `allMatchesDaily` 选择文字。实测状态为 `CONSISTENT`，证据却写道：
10498| 
10499| > The all-session aggregation matches the daily bar, while the regular-only aggregation differs.
10500| 
10501| 同一 finding 的 hypothesis 则正确说明两者都相符。
10502| 
10503| **复现方式**
10504| 
10505| 调用 Worker，读取 `SESSION.ALL_AGGREGATE.explanation` 并与两个匹配布尔值比较，即可得到上述矛盾。
10506| 
10507| **类别　4、额外反例**
10508| 
10509| ---
10510| 
10511| ## R-18　分配累计和跳变 oracle 存在独立性及一致性覆盖缺口
10512| 
10513| **严重度　P1｜静态确认**
10514| 
10515| **位置**
10516| 
10517| - `oracle/reference_math.py:86-113`
10518| - `oracle/reference_math.py:116-141`
10519| - `oracle/reference_math.py:145-195`
10520| - `src/core/split-audit.ts:330-337`
10521| - `tests/unit/distribution-audit.test.ts:335-375`
10522| - `tests/unit/oracle-parity.test.ts:33-39`
10523| 
10524| **问题描述**
10525| 
10526| oracle 的部分计算对象与 TS 核心不同，某些累计结果根本没有由 Python 独立重算。
10527| 
10528| **触发条件**
10529| 
10530| 可以分别构造：
10531| 
10532| 1. 两个 symbol 各有一笔拆股。
10533| 2. 单日跳变比例与五日中位数比例不同。
10534| 3. 两次分配使用同一价格观察区间。
10535| 
10536| **期望行为**
10537| 
10538| 依据项目书 §6.1、§6.2、§6.3、§11，独立 oracle 应按照相同数学定义按 symbol 重算结果。
10539| 
10540| **实际行为**
10541| 
10542| - 第 88、101–102 行的累计拆股因子跨全部 symbol 共用。
10543| - 第 103–104 行只计算第一笔拆股窗口。
10544| - 第 121–133 行用单日比例和 `math.log(float(...))` 选候选，而 TS 使用 Decimal 窗口中位数。
10545| - 第 145–195 行计算单笔分配，没有计算累计分配乘数。
10546| - 分配单测第 370–374 行使用 TS Decimal 自行连乘 Python 单笔结果。
10547| 
10548| **复现方式**
10549| 
10550| 构造两个 symbol，A 拆股 2:1、B 拆股 3:1，各自具备充分前后价格。调用 Python 的 `describe_splits`，其累计成交量因子会得到跨 symbol 的 6。
10551| 
10552| 再以 R-03 的合成输入调用分配 oracle，可观察到两个同区间单笔结果，无法验证累计观察值是否重复使用。
10553| 
10554| **类别　1、2、额外反例**
10555| 
10556| ---
10557| 
10558| ## R-19　固定 fixture 的验收断言不足以排除额外错误确认
10559| 
10560| **严重度　P1｜静态确认**
10561| 
10562| **位置**
10563| 
10564| - `tests/unit/audit.test.ts:72-102`
10565| - `tests/unit/audit.test.ts:104-124`
10566| - `tests/unit/split-hypothesis.test.ts:230-256`
10567| - `scripts/verify-fixtures.mjs:71-100`
10568| 
10569| **问题描述**
10570| 
10571| 主要 fixture 验收只要求至少存在一个预期状态，扰动测试只覆盖无记录拆股候选，无法证明完整报告满足错误升级为零的要求。
10572| 
10573| **触发条件**
10574| 
10575| 设一个合成 clean 报告包含：
10576| 
10577| ```text
10578| SPLIT       CONSISTENT
10579| VALIDATION  CONFIRMED_INCONSISTENCY
10580| ```
10581| 
10582| 或者同一个 fixture 同时产生预期 finding 和另一条错误确认。
10583| 
10584| **期望行为**
10585| 
10586| 项目书 §11 要求 clean 和 unknown 负例错误确认数量为零，统计范围应覆盖完整报告及相关分类。
10587| 
10588| **实际行为**
10589| 
10590| 第 98 行核心检查是：
10591| 
10592| ```ts
10593| expect(report.findings.some(
10594|   (finding) => finding.status === expectedStatus
10595| )).toBe(true);
10596| ```
10597| 
10598| 存在期望状态即可通过。第 104–124 行只对三个指定 fixture 的特定分类增加约束。
10599| 
10600| 1000 例扰动测试第 236 行使用空行动集合和 `UNADJUSTED` 配置，直接调用 `detectSplitHypotheses`，没有经过 Worker、验证过滤或最终报告组装。
10601| 
10602| **复现方式**
10603| 
10604| 对上述合成 findings 执行相同的 `.some(...)` 断言，结果为 `true`。
10605| 
10606| 再对照 R-04、R-05 的真实 Worker 输出，可见正确或预期状态与其他错误状态确实可能共存。
10607| 
10608| **类别　3、4、额外反例**
10609| 
10610| ---
10611| 
10612| ## R-20　Worker 并发运行的请求身份分配晚于异步文件读取
10613| 
10614| **严重度　P1｜静态确认，真实浏览器竞态未实测**
10615| 
10616| **位置**
10617| 
10618| - `src/ui/App.tsx:103-134`
10619| - `src/ui/App.tsx:136-148`
10620| - `src/ui/App.tsx:213-218`
10621| - `tests/e2e/audit-flow.spec.ts:165-190`
10622| - `tests/unit/worker.test.ts:61-75`
10623| 
10624| **问题描述**
10625| 
10626| 运行请求先异步读取全部文件，完成后才创建 requestId 并进入 running 阶段，导致请求的新旧顺序由文件读取完成顺序决定。
10627| 
10628| **触发条件**
10629| 
10630| 使用两个可控制完成顺序的本地合成 `File.arrayBuffer()` Promise：
10631| 
10632| 1. 第一次点击 Run，读取 A，暂不完成。
10633| 2. 第二次点击 Run，读取 B。
10634| 3. B 先完成并发送请求。
10635| 4. A 后完成并发送请求。
10636| 
10637| **期望行为**
10638| 
10639| 依据项目书 §7.4、§11 的配置和可复现要求，最终显示的报告应对应用户最后一次发起的配置和输入。
10640| 
10641| **实际行为**
10642| 
10643| 第 111 行等待文件读取，第 120–121 行才建立当前请求身份。
10644| 
10645| 上述顺序下，先发起的 A 最后写入 `currentRequestIdRef`，B 的结果可能被当成旧结果过滤。
10646| 
10647| 另外，取消操作会终止 Worker，但仍在等待文件读取的旧调用保留原 Worker 引用，且没有运行代次检查。
10648| 
10649| **复现方式**
10650| 
10651| 在本地组件行为测试中使用两个不同配置及受控 Promise，按上述顺序完成，检查最终发送的消息与接受的 RESULT。
10652| 
10653| 当前 E2E 第 185 行对相同配置执行双击，即使错误地接受第一次结果，状态也可能完全相同，无法证明最后发起者获胜。
10654| 
10655| **未证实部分**
10656| 
10657| 未启动真实浏览器验证具体调度时序。代码中的异步身份分配顺序已确认。
10658| 
10659| **类别　额外反例**
10660| 
10661| ---
10662| 
10663| ## R-21　导入界面异步读取可能覆盖已选择的其他文件
10664| 
10665| **严重度　P1｜静态确认，真实浏览器竞态未实测**
10666| 
10667| **位置**
10668| 
10669| - `src/ui/ImportWizard.tsx:59-62`
10670| - `src/ui/ImportWizard.tsx:86-90`
10671| - `src/ui/App.tsx:86-90`
10672| - `tests/privacy/perf.spec.ts:43-50`
10673| 
10674| **问题描述**
10675| 
10676| 文件读取完成后基于旧 React `slots` 快照构造完整状态，可能丢失并发载入的其他角色文件。
10677| 
10678| **触发条件**
10679| 
10680| 连续选择较大的 actions 和 intraday 合成文件，使两次 `handleFile` 在前一次 `file.text()` 完成前启动。
10681| 
10682| **期望行为**
10683| 
10684| 项目书 §7.4、§11 要求实际审计输入与 manifest 对应用户选择的文件集合。相互独立的文件导入应全部保留。
10685| 
10686| **实际行为**
10687| 
10688| 第 88–89 行：
10689| 
10690| ```ts
10691| const slot = await slotFromFile(role, file);
10692| onSlotsChange({ ...slots, [role]: slot });
10693| ```
10694| 
10695| 两次调用如果捕获同一快照，则最后完成者会覆盖另一角色的更新。
10696| 
10697| 另外，`importReady` 只强制 prices 存在，未检查其他文件是否仍在加载。
10698| 
10699| **复现方式**
10700| 
10701| 使用受控的 `File.text()` Promise 依次完成两个角色导入，检查最终 `slots` 键集合以及 Worker 的 `files` 数组。
10702| 
10703| 性能测试第 45–49 行已经记录过可选 intraday 尚未加载完毕就开始执行的情况，并通过测试等待规避。
10704| 
10705| **类别　额外反例**
10706| 
10707| ---
10708| 
10709| ## R-22　取消可选字段映射后，CSV 解析仍自动使用该字段
10710| 
10711| **严重度　P1｜解析行为实测，UI 路径静态确认**
10712| 
10713| **位置**
10714| 
10715| - `src/ui/ImportWizard.tsx:92-99`
10716| - `src/ui/ImportWizard.tsx:157-166`
10717| - `src/ui/App.tsx:115-119`
10718| - `src/io/csv.ts:146-148`
10719| - `src/io/csv.ts:391-401`
10720| 
10721| **问题描述**
10722| 
10723| 界面选择 `(none)` 会删除映射键，解析器却将缺失映射键解释为按标准列名自动匹配。
10724| 
10725| **触发条件**
10726| 
10727| 导入包含标准 `adj_close` 列的价格文件，随后在导入界面将 Adj Close 映射改成 `(none)`。
10728| 
10729| **期望行为**
10730| 
10731| 依据项目书 §6.3、§6.5 和 §7.4，如果用户明确不使用 Adj Close 列，相关计算应视为缺少 Adj Close。
10732| 
10733| **实际行为**
10734| 
10735| 第 96 行删除 `mapping.adj_close`。
10736| 
10737| 解析器第 148 行在未指定映射时自动使用字段名，因此仍然读取 `adj_close`。
10738| 
10739| **复现方式**
10740| 
10741| 对包含 Adj Close 的合成价格文件调用：
10742| 
10743| ```ts
10744| parsePricesCsv(text, 'p.csv', {
10745|   mapping: { date: 'date' }
10746| });
10747| ```
10748| 
10749| 实测未显式映射的 `adj_close` 值仍被读取。
10750| 
10751| 结合 UI 删除映射键的路径，用户主动取消字段后仍可能得到分配一致结论。
10752| 
10753| **类别　4、额外反例**
10754| 
10755| ---
10756| 
10757| ## R-23　CSV 表头预览与实际解析规则不一致
10758| 
10759| **严重度　P2｜静态确认**
10760| 
10761| **位置**
10762| 
10763| - `src/ui/ImportWizard.tsx:44-55`
10764| - `src/ui/ImportWizard.tsx:64-72`
10765| - `src/io/csv.ts:52-86`
10766| - `src/io/csv.ts:200-203`
10767| 
10768| **问题描述**
10769| 
10770| 导入界面直接按逗号拆分第一物理行，无法正确处理带引号的逗号表头或跨行表头。
10771| 
10772| **触发条件**
10773| 
10774| ```csv
10775| symbol,date,open,high,low,"Closing, Price",volume
10776| X,2026-03-10,100,100,100,100,10
10777| ```
10778| 
10779| 将自定义的 `Closing, Price` 映射为 `close`。
10780| 
10781| **期望行为**
10782| 
10783| 依据项目书 §6.1、§7.4，界面选中的源列应与实际 CSV 解析出的完整字段一致。
10784| 
10785| **实际行为**
10786| 
10787| 第 47 行：
10788| 
10789| ```ts
10790| return firstLine.split(',').map(...);
10791| ```
10792| 
10793| 预览会拆成两个字段，而 PapaParse 会识别成一个字段。用户不能通过预览选择实际存在的完整表头。
10794| 
10795| **复现方式**
10796| 
10797| 在本地调用 `previewHeaders` 和 `parsePricesCsv`，分别检查 UI 预览与解析器返回的 `header`。上述 CSV 的两者列数不同。
10798| 
10799| **类别　额外反例**
10800| 
10801| ---
10802| 
10803| ## R-24　无效价格行先占用唯一键，后续有效记录也被删除
10804| 
10805| **严重度　P2｜实测**
10806| 
10807| **位置**
10808| 
10809| - `src/core/validate.ts:56-68`
10810| - `src/core/validate.ts:78-91`
10811| - `tests/unit/validate.test.ts:64-69`
10812| 
10813| **问题描述**
10814| 
10815| 价格记录在完成 OHLC、成交量和货币校验前就写入去重集合，使无效的首行阻止后续有效同日行进入计算。
10816| 
10817| **触发条件**
10818| 
10819| ```csv
10820| X,2026-03-10,0,0,0,0,0,1
10821| X,2026-03-10,100,100,100,100,100,1
10822| ```
10823| 
10824| **期望行为**
10825| 
10826| 依据项目书 §6.1、§6.5，应明确区分重复输入歧义与可用于计算的有效数据。若拒绝整个日期，应说明该日期没有采用任何记录。
10827| 
10828| **实际行为**
10829| 
10830| 第一行在第 65 行注册日期，之后因价格为零被拒绝。第二行在第 60–61 行被识别为重复，最终两行都没有保留。
10831| 
10832| 同样的先写入后校验逻辑也用于货币集合。
10833| 
10834| **复现方式**
10835| 
10836| 调用 `parsePricesCsv` 后再调用 `validatePriceRows`。实测解析得到两行，验证后有效行数为零。
10837| 
10838| 现有重复行单测只覆盖两条均有效的记录。
10839| 
10840| **类别　4、额外反例**
10841| 
10842| ---
10843| 
10844| ## R-25　性能验收没有证明 250,000 条 intraday 均进入审计
10845| 
10846| **严重度　P2｜静态确认**
10847| 
10848| **位置**
10849| 
10850| - `tests/privacy/perf.spec.ts:41-61`
10851| - `tests/privacy/perf.spec.ts:94-108`
10852| - `src/ui/Overview.tsx:24-27`
10853| - `src/worker/audit.worker.ts:122-131`
10854| 
10855| **问题描述**
10856| 
10857| 性能测试将 `2500 findings` 作为 250,000 条 intraday 实际参与计算的证明，但 finding 数量由 symbol 和日期分组数量决定。
10858| 
10859| **触发条件**
10860| 
10861| 构造 2500 个日期，每个日期只提供一条合法 regular 记录，而非每日期 100 条。
10862| 
10863| **期望行为**
10864| 
10865| 项目书 §11 的性能验收应证明实际处理了目标行数，并未因解析或验证问题大量丢弃数据。
10866| 
10867| **实际行为**
10868| 
10869| 第 105 行要求：
10870| 
10871| ```ts
10872| '2500 findings'
10873| ```
10874| 
10875| 每日期一条和每日期一百条都可能产生 2500 个 session findings。
10876| 
10877| `error-box` 只表示 Worker/UI 错误，不能排除报告内的输入过滤或验证问题。
10878| 
10879| **复现方式**
10880| 
10881| 对 2500 日各一条 bar 的合成输入调用 `checkSessions`，结果长度仍为 2500。因此该断言不能单独证明目标数据量。
10882| 
10883| 本发现不质疑已决定的 min-of-3 口径，也不表示实际性能已违反阈值。
10884| 
10885| **类别　额外反例**
10886| 
10887| ---
10888| 
10889| ## R-26　隐私验收的证明范围小于项目书要求
10890| 
10891| **严重度　P2｜静态确认**
10892| 
10893| **位置**
10894| 
10895| - `scripts/verify-privacy.mjs:11`
10896| - `scripts/verify-privacy.mjs:28-45`
10897| - `tests/privacy/storage.spec.ts:17-37`
10898| - `tests/privacy/network.spec.ts:19-48`
10899| - `package.json:6-19`
10900| 
10901| **问题描述**
10902| 
10903| 现有隐私测试覆盖部分浏览器存储和请求行为，无法完整证明审计全过程满足所有零持久化及零外联要求。
10904| 
10905| **触发条件**
10906| 
10907| 使用一般的本地合成审计输入，由完整浏览器流程执行导入、审计和导出，再对照测试实际采集的指标。
10908| 
10909| **期望行为**
10910| 
10911| 项目书 §11、§12 要求验证审计期间零外部请求、零遥测、零持久化源数据，包含 Worker 及相关存储机制。
10912| 
10913| **实际行为**
10914| 
10915| 静态脚本检查五个字符串。运行时存储检查主要读取 localStorage、sessionStorage 和 IndexedDB 的最终状态。
10916| 
10917| 现有断言未完整覆盖 Cookie、Cache API 及全过程持久化行为，且静态检查依赖已经生成的 `dist/`。
10918| 
10919| **复现方式**
10920| 
10921| 读取测试中返回的 `storage` 对象和静态检查列表，对照 §12 的验收范围即可确认覆盖差异。
10922| 
10923| 本次没有发现产品源码实际执行外联、遥测或持久化源数据的行为。此项是测试证明范围问题，不代表已经发生隐私违规。
10924| 
10925| **类别　7**
10926| 
10927| ---
10928| 
10929| # 其他反例及无发现项
10930| 
10931| 以下为已经检查但没有独立形成缺陷的路径，避免将正确实现误报为问题。
10932| 
10933| ## 1. 拆股数学方向
10934| 
10935| `src/core/split-audit.ts:22-36、110-125、166-177、306-314、330-337`。
10936| 
10937| | 项目 | 实际实现 | 结论 |
10938| |---|---|---|
10939| | 正向拆股 | `ratio=num/den` | 正确 |
10940| | 历史价格因子 | `1/ratio` | 正确 |
10941| | 历史成交量因子 | `ratio` | 正确 |
10942| | 反向 1:5 拆股 | 价格因子 5，量因子 0.2 | 正确 |
10943| | UNADJUSTED 观察价格 | `preMedianClose/postMedianClose` | 正确 |
10944| | UNADJUSTED 观察成交量 | `postMedianVolume/preMedianVolume` | 正确 |
10945| | SPLIT_ADJUSTED | 预期比值 1 | 正确 |
10946| | 独立累计函数 | 顺序乘各价格、成交量因子 | 正确 |
10947| | 无记录候选集 | 冻结的 12 项 | 正确 |
10948| | 有记录价格相符、成交量反驳 | `SUSPECTED_ANOMALY` | 符合既定决定 |
10949| | 无记录跳变 | 最多 `SUSPECTED_ANOMALY` | 正确 |
10950| 
10951| 实际问题是多事件窗口隔离及确认依据，见 R-01、R-07。
10952| 
10953| ## 2. 分配语义组合
10954| 
10955| `src/core/distribution-audit.ts:175-241`。
10956| 
10957| | 配置或输入 | 实际状态规则 | 结论 |
10958| |---|---|---|
10959| | Adj Close 为 UNKNOWN | INDETERMINATE | 正确 |
10960| | Adj Close 为 PROVIDER_DEFINED | INDETERMINATE | 正确 |
10961| | Dividends 语义 UNKNOWN | INDETERMINATE | 正确 |
10962| | unknown_cash_distribution | INDETERMINATE | 正确 |
10963| | return_of_capital | 独立显示并保持 INDETERMINATE | 正确 |
10964| | 规范化后的普通现金与资本利得 | TOTAL 各计一次 | 正确 |
10965| | 小额资本利得使多解释同时匹配 | TOTAL 匹配优先 | 符合既定决定 |
10966| | 同日多笔明确普通分配 | 汇总一次 | 正确 |
10967| | 不同观察区间的分配 | 按事件日期累计 | 正确 |
10968| | 相同观察区间的不同日期 | 重复使用观察乘数 | R-03 |
10969| 
10970| 没有发现产品对原始 Adj Close 再次执行调整并写回价格数据的路径。代码计算和比较乘数，没有修改原始行情。
10971| 
10972| ## 3. 价格冲击、空窗口与零量
10973| 
10974| - `src/core/split-audit.ts:347-358、457-472` 对无记录候选设置了明确状态上限。
10975| - 第 129–135 行在缺少价格比较时返回 `INDETERMINATE`。
10976| - 前窗成交量中位数为零时，`ratioOrUndefined` 防止除零。
10977| - 后窗成交量为零、前窗非零时，计算得到零比率，可以作为弱反证。
10978| - 价格和成交量方向均没有反转。
10979| - 单点窗口允许参与判断，错误确认风险见 R-07。
10980| - 数据范围外、缺少前窗或后窗的拆股事件不会得到正常一致判定。
10981| 
10982| ## 4. 数值解析与容差
10983| 
10984| `src/core/decimal.ts:3-47`、`src/io/csv.ts:313-334`、`src/ui/ProfilePanel.tsx:24-26`。
10985| 
10986| - 价格及分配金额从字符串直接构造 Decimal。
10987| - 成交量和拆股分子分母从十进制整数字符串构造 BigInt。
10988| - Decimal 精度为 28，有效舍入模式为 `ROUND_HALF_EVEN`。
10989| - 本地 Python decimal 上下文也是 28 位 `ROUND_HALF_EVEN`。
10990| - 除法使用 Decimal 运算，未发现先经 Number 解析价格再声称精确的路径。
10991| - 相对容差使用 `.lte()`，边界包含在内。
10992| - 预期值为零时，观察值同为零支持，否则残差为无穷。
10993| - UI 的 `Number(raw)` 用于容差配置。Timeline 中 Number 转换用于绘图，未回流到数学判定。
10994| - 负量、非整数成交量、零价及负价有拒绝路径。
10995| - oracle 的候选对数计算使用 float，差异已计入 R-18。
10996| 
10997| ## 5. 多 symbol、重复及乱序数据
10998| 
10999| - 拆股、分配、session 产品计算均按 symbol 分组。
11000| - 价格和行动日期有排序步骤，正确格式的 ISO 日期可以按字符串比较。
11001| - CSV 单元格使用 `trim()`，普通首尾空白会移除。
11002| - symbol 大小写保持原样，`X` 与 `x` 被视为不同代码。指定规格没有要求强制合并，因此未作为缺陷。
11003| - intraday 不同 UTC 偏移按实际时刻排序，对完全相同的时间戳按物理行号稳定排序。
11004| - 合法重复 intraday 行会参与求和。由于规格没有定义同一时刻多 bar 是否必然重复，未直接将该行为认定为缺陷。
11005| - 合法同日现金记录按金额合并，同样没有依据仅凭金额相同就判定重复。
11006| - Python oracle 的跨 symbol 拆股累计问题见 R-18。
11007| 
11008| ## 6. 大输入和 CSV 结构
11009| 
11010| `src/core/types.ts:110-116`、`src/io/csv.ts:180-275、437-456`。
11011| 
11012| | 项目 | 当前限制或行为 |
11013| |---|---|
11014| | 日线记录 | 100,000 |
11015| | 公司行动记录 | 10,000 |
11016| | Intraday 记录 | 250,000 |
11017| | 单文件 | 25 MiB |
11018| | 日线 symbol | 20 |
11019| | 单独字段长度 | 未设置独立上限 |
11020| | UTF-8 | fatal 解码 |
11021| | 空白记录 | 跳过 |
11022| | 多余未知列 | WARNING，忽略 |
11023| | 行长度与表头不同 | RAGGED_ROW |
11024| | 记录数超限 | TOO_MANY_ROWS，拒绝 |
11025| | 字节数超限 | FILE_TOO_LARGE，拒绝 |
11026| 
11027| 字节 API 在 UTF-8 解码前检查文件大小。UI 预览仍会先读取整个 `file.text()`，Worker 行数上限检查发生在解析之后。
11028| 
11029| 未对极长字段和高负载情况下的浏览器资源消耗作动态验证，故不声称性能验收通过或失败。
11030| 
11031| ## 7. 原始字节及报告确定性
11032| 
11033| `src/ui/App.tsx:108-133`、`src/worker/audit.worker.ts:122-148`、`src/io/export.ts:19-45`、`src/core/audit.ts:45-84、146-159`。
11034| 
11035| - Worker 通过 ArrayBuffer 接收原文件字节。
11036| - SHA-256 使用原字节副本计算，没有基于重新编码后的 CSV 文本计算。
11037| - `byteSize` 来自原始字节长度。
11038| - `rowCount` 使用 `dataRowCount`，表示不含表头和空白记录的数据记录数，包括后续因字段验证失败而被拒绝的记录。
11039| - 物理行号与记录数属于不同统计口径。
11040| - BOM、CRLF、混合换行及合法引号内换行的实测结果正确。
11041| - finding 采用分类、symbol、事件日期、首证据引用、code 和 hypothesis 排序。
11042| - `Date.now()` 与随机请求 ID 仅用于 UI 请求身份。
11043| - Worker 的当前时间仅写入 `createdAt`。
11044| - 八个 fixture 重复执行的 findings 序列化均完全相同。
11045| - 未发现产品代码导入 Python oracle。
11046| - 未发现修改原始输入字节或将修复值写回源文件的路径。
11047| 
````

