## evidence/review/astra_output_r1.txt (part 2/6)
SHA-256: cc3f20f5cf02695aa756cfa7cebd2b41cd96d40f0249509675dbe1fed299c59d
Bytes: 534701
Lines: 12886
Part: 2/6, lines 1167-3660

````text
1167| 205 if (hasUnknownDistribution) {
1168| 206 return {
1169| 207 conclusion: 'INDETERMINATE',
1170| 208 conditionalNote:
1171| 209 'An unknown cash distribution is present; it is never relabelled as an '
1172| 210 + 'ordinary dividend, so the adjustment cannot be judged.',
1173| 211 };
1174| 212 }
1175| 213 if (returnOfCapitalAmount.gt(0)) {
1176| 214 return {
1177| 215 conclusion: 'INDETERMINATE',
1178| 216 conditionalNote:
1179| 217 'A return of capital is present; its adjustment treatment is '
1180| 218 + 'provider-dependent and it is not equated with an ordinary dividend.',
1181| 219 };
1182| 220 }
1183| 221 if (config.dividendsFieldSemantics === 'UNKNOWN') {
1184| 222 return {
1185| 223 conclusion: 'INDETERMINATE',
1186| 224 conditionalNote:
1187| 225 `Matching interpretations: ${matchingKinds(interpretations)}. `
1188| 226 + 'The Dividends field semantics are undeclared, so the matching '
1189| 227 + 'interpretation cannot be selected as the verdict.',
1190| 228 };
1191| 229 }
1192| 230 // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
1193| 231 // expected multiplier always counts the total distribution once, whichever
1194| 232 // way the Dividends field is declared. Field semantics only choose the
1195| 233 // mechanism explanation attached to a failure code.
1196| 234 if (byKind('TOTAL').matches) return { conclusion: 'CONSISTENT' };
1197| 235 if (byKind('DOUBLE_COUNT').matches) {
1198| 236 return { conclusion: 'CONFIRMED_INCONSISTENCY', code: 'CAPITAL_GAIN_DOUBLE_COUNT' };
1199| 237 }
1200| 238 if (byKind('ORDINARY_ONLY').matches && capitalGainAmount.gt(0)) {
1201| 239 return { conclusion: 'CONFIRMED_INCONSISTENCY', code: 'CAPITAL_GAIN_NOT_ADJUSTED' };
1202| 240 }
1203| 241 return { conclusion: 'CONFIRMED_INCONSISTENCY' };
1204| 242 }
1205| 244 function buildCheck(
1206| 245 group: DistributionGroup,
1207| 246 rows: readonly PriceRow[],
1208| 247 config: AuditConfig,
1209| 248 ): DistributionCheck {
1210| 249 const { symbol, exDate, actions } = group;
1211| 250 const actionRefs = actions.map(rowRef);
1212| 252 const prevRow = [...rows].reverse().find((row) => row.date < exDate);
1213| 253 const exRow = rows.find((row) => row.date >= exDate);
1214| 255 const ordinaryAmount = amountOf(actions, 'cash_dividend');
1215| 256 const capitalGainAmount = amountOf(actions, 'capital_gain_distribution');
1216| 257 const returnOfCapitalAmount = amountOf(actions, 'return_of_capital');
1217| 258 const unknownAmount = amountOf(actions, 'unknown_cash_distribution');
1218| 259 const hasUnknownDistribution = actions.some(
1219| 260 (action) => action.actionType === 'unknown_cash_distribution',
1220| 261 );
1221| 262 const missingAmount = actions.some((action) => action.cashAmount === undefined);
1222| 264 const currencies = new Set<string>();
1223| 265 for (const action of actions) if (action.currency !== undefined) currencies.add(action.currency);
1224| 266 if (prevRow?.currency !== undefined) currencies.add(prevRow.currency);
1225| 267 if (exRow?.currency !== undefined) currencies.add(exRow.currency);
1226| 268 const currencyConflict = currencies.size > 1;
1227| 270 const prevClose = prevRow?.close;
1228| 271 let fPrev: Decimal | undefined;
1229| 272 let fEx: Decimal | undefined;
1230| 273 let mObserved: Decimal | undefined;
1231| 274 if (prevRow?.adjClose !== undefined && prevClose !== undefined) {
1232| 275 fPrev = ratioOrUndefined(prevRow.adjClose, prevClose);
1233| 276 }
1234| 277 if (exRow?.adjClose !== undefined) {
1235| 278 fEx = ratioOrUndefined(exRow.adjClose, exRow.close);
1236| 279 }
1237| 280 if (fPrev !== undefined && fEx !== undefined) {
1238| 281 mObserved = ratioOrUndefined(fPrev, fEx);
1239| 282 }
1240| 284 const computable = mObserved !== undefined && !currencyConflict && !missingAmount;
1241| 285 const interpretations = buildInterpretations(
1242| 286 { ordinary: ordinaryAmount, capitalGain: capitalGainAmount, unknown: unknownAmount },
1243| 287 prevClose,
1244| 288 mObserved,
1245| 289 );
1246| 290 const { conclusion, code, conditionalNote } = distributionConclusion(
1247| 291 computable, hasUnknownDistribution, returnOfCapitalAmount, capitalGainAmount,
1248| 292 interpretations, config,
1249| 293 );
1250| 295 const priceRefs: RowRef[] = [];
1251| 296 if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
1252| 297 if (exRow !== undefined) priceRefs.push(rowRef(exRow));
1253| 298 const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
1254| 300 const supportingEvidence: EvidenceItem[] = [{
1255| 301 formulaId: 'DIST.ACTION_RECORD',
1256| 302 observed:
1257| 303 `ordinary=${decimalToString(ordinaryAmount)}, `
1258| 304 + `capitalGain=${decimalToString(capitalGainAmount)}, `
1259| 305 + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
1260| 306 + `unknown=${decimalToString(unknownAmount)}`,
1261| 307 rowRefs: actionRefs,
1262| 308 explanation: `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`,
1263| 309 }];
1264| 310 if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
1265| 311 supportingEvidence.push({
1266| 312 formulaId: 'DIST.ADJ_FACTOR',
1267| 313 observed: decimalToString(mObserved),
1268| 314 rowRefs: evidenceRefs,
1269| 315 explanation:
1270| 316 `F_prev = AdjClose/Close = ${decimalToString(fPrev)} and F_ex = ${decimalToString(fEx)}, `
1271| 317 + 'so m_observed = F_prev/F_ex.',
1272| 318 });
1273| 319 }
1274| 320 for (const interpretation of interpretations) {
1275| 321 if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1276| 322 supportingEvidence.push({
1277| 323 formulaId: 'DIST.MULTIPLIER_MATCH',
1278| 324 observed: decimalToString(mObserved!),
1279| 325 expected: decimalToString(interpretation.theoreticalMultiplier),
1280| 326 rowRefs: evidenceRefs,
1281| 327 explanation:
1282| 328 `The observed multiplier matches the ${INTERPRETATION_LABELS[interpretation.kind]} `
1283| 329 + `interpretation (1 - D/P_prev with D = ${decimalToString(interpretation.distributionAmount)}).`,
1284| 330 });
1285| 331 }
1286| 332 if (returnOfCapitalAmount.gt(0)) {
1287| 333 supportingEvidence.push({
1288| 334 formulaId: 'DIST.RETURN_OF_CAPITAL',
1289| 335 observed: decimalToString(returnOfCapitalAmount),
1290| 336 rowRefs: actionRefs,
1291| 337 explanation:
1292| 338 'The return of capital is reported separately and is not counted as an '
1293| 339 + 'ordinary dividend in any multiplier interpretation.',
1294| 340 });
1295| 341 }
1296| 343 const counterEvidence: EvidenceItem[] = [];
1297| 344 for (const interpretation of interpretations) {
1298| 345 if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1299| 346 if (mObserved === undefined) continue;
1300| 347 counterEvidence.push({
1301| 348 formulaId: 'DIST.MULTIPLIER_MISMATCH',
1302| 349 observed: decimalToString(mObserved),
1303| 350 expected: decimalToString(interpretation.theoreticalMultiplier),
1304| 351 rowRefs: evidenceRefs,
1305| 352 explanation:
1306| 353 `The observed multiplier does not match the ${INTERPRETATION_LABELS[interpretation.kind]} `
1307| 354 + `interpretation (residual ${decimalToString(interpretation.residual ?? new Decimal(0))}).`,
1308| 355 });
1309| 356 }
1310| 357 if (code === 'CAPITAL_GAIN_DOUBLE_COUNT') {
1311| 358 counterEvidence.push({
1312| 359 formulaId: 'DIST.DOUBLE_COUNT',
1313| 360 observed: decimalToString(mObserved!),
1314| 361 expected: decimalToString(
1315| 362 interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1316| 363 ),
1317| 364 rowRefs: evidenceRefs,
1318| 365 explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1319| 366 ? 'The observed multiplier matches the double-count interpretation: the '
1320| 367 + 'Dividends field already includes the capital-gain distribution, and '
1321| 368 + 'the separately listed capital gain appears to have been added again, '
1322| 369 + 'counting it twice.'
1323| 370 : 'The observed multiplier matches the double-count interpretation: the '
1324| 371 + 'capital-gain distribution appears to be counted twice in the '
1325| 372 + 'adjustment.',
1326| 373 });
1327| 374 }
1328| 375 if (code === 'CAPITAL_GAIN_NOT_ADJUSTED') {
1329| 376 counterEvidence.push({
1330| 377 formulaId: 'DIST.CAPITAL_GAIN_NOT_ADJUSTED',
1331| 378 observed: decimalToString(mObserved!),
1332| 379 expected: decimalToString(
1333| 380 interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1334| 381 ),
1335| 382 rowRefs: evidenceRefs,
1336| 383 explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1337| 384 ? 'The observed multiplier matches the ordinary-only interpretation even '
1338| 385 + 'though the Dividends field includes capital gains: the capital-gain '
1339| 386 + 'distribution is not reflected in the adjustment factor.'
1340| 387 : 'The observed multiplier matches the ordinary-only interpretation: the '
1341| 388 + 'adjustment reflects the ordinary dividend only, so the capital-gain '
1342| 389 + 'distribution is not reflected in the adjustment factor.',
1343| 390 });
1344| 391 }
1345| 392 if (counterEvidence.length === 0) {
1346| 393 counterEvidence.push({
1347| 394 formulaId: 'DIST.COUNTER_EVIDENCE_SCAN',
1348| 395 observed: 'none',
1349| 396 rowRefs: actionRefs,
1350| 397 explanation: 'The available multiplier comparisons yielded no counter-evidence.',
1351| 398 });
1352| 399 }
1353| 401 const missingEvidence: string[] = [];
1354| 402 if (prevRow === undefined) {
1355| 403 missingEvidence.push('No price row before the ex-date provides the previous close P_prev.');
1356| 404 }
1357| 405 if (exRow === undefined) {
1358| 406 missingEvidence.push('No price row on or after the ex-date provides the ex-date adjustment factor.');
1359| 407 }
1360| 408 if (prevRow !== undefined && prevRow.adjClose === undefined) {
1361| 409 missingEvidence.push('The previous row has no Adj Close value.');
1362| 410 }
1363| 411 if (exRow !== undefined && exRow.adjClose === undefined) {
1364| 412 missingEvidence.push('The ex-date row has no Adj Close value.');
1365| 413 }
1366| 414 if (missingAmount) {
1367| 415 missingEvidence.push('A cash distribution record is missing its cash amount.');
1368| 416 }
1369| 417 if (currencyConflict) {
1370| 418 missingEvidence.push(
1371| 419 `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
1372| 420 );
1373| 421 }
1374| 422 if (config.adjCloseSemantics === 'UNKNOWN') {
1375| 423 missingEvidence.push('The Adj Close semantics are undeclared.');
1376| 424 }
1377| 425 if (config.dividendsFieldSemantics === 'UNKNOWN') {
1378| 426 missingEvidence.push('The Dividends field semantics are undeclared.');
1379| 427 }
1380| 428 if (hasUnknownDistribution) {
1381| 429 missingEvidence.push('The type of the unknown cash distribution is undeclared.');
1382| 430 }
1383| 431 if (missingEvidence.length === 0) {
1384| 432 missingEvidence.push('The distribution inputs and semantics declarations are complete.');
1385| 433 }
1386| 435 return {
1387| 436 symbol,
1388| 437 exDate,
1389| 438 actionRefs,
1390| 439 prevRowRef: prevRow !== undefined ? rowRef(prevRow) : undefined,
1391| 440 exRowRef: exRow !== undefined ? rowRef(exRow) : undefined,
1392| 441 prevClose,
1393| 442 fPrev,
1394| 443 fEx,
1395| 444 mObserved,
1396| 445 ordinaryAmount,
1397| 446 capitalGainAmount,
1398| 447 returnOfCapitalAmount,
1399| 448 unknownAmount,
1400| 449 hasUnknownDistribution,
1401| 450 interpretations,
1402| 451 conclusion,
1403| 452 code,
1404| 453 conditionalNote,
1405| 454 supportingEvidence,
1406| 455 counterEvidence,
1407| 456 alternatives: [
1408| 457 'The provider Adj Close semantics may differ from the declared semantics.',
1409| 458 'A distribution may be misclassified in the source records.',
1410| 459 'Close and Adj Close may come from different data vintages.',
1411| 460 'The ex-date may be misaligned with the price rows.',
1412| 461 ],
1413| 462 missingEvidence,
1414| 463 };
1415| 464 }
1416| 466 export function checkDistributionEvents(
1417| 467 prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
1418| 468 ): DistributionCheck[] {
1419| 469 const pricesBySymbol = new Map<string, PriceRow[]>();
1420| 470 for (const row of prices) {
1421| 471 const rows = pricesBySymbol.get(row.symbol) ?? [];
1422| 472 rows.push(row);
1423| 473 pricesBySymbol.set(row.symbol, rows);
1424| 474 }
1425| 475 for (const rows of pricesBySymbol.values()) {
1426| 476 rows.sort((a, b) => compareText(a.date, b.date) || a.sourceRow - b.sourceRow);
1427| 477 }
1428| 479 const checks = groupCashActions(actions).map((group) =>
1429| 480 buildCheck(group, pricesBySymbol.get(group.symbol) ?? [], config));
1430| 482 // Multi-day accumulation per symbol, in ex-date order. A gap (an
1431| 483 // uncomputable multiplier) ends the cumulative chain rather than guessing.
1432| 484 const cumulativeBySymbol = new Map<string, {
1433| 485 observed?: Decimal;
1434| 486 theoretical: Map<DistributionInterpretationKind, Decimal | undefined>;
1435| 487 }>();
1436| 488 for (const check of checks) {
1437| 489 const state = cumulativeBySymbol.get(check.symbol) ?? {
1438| 490 observed: new Decimal(1),
1439| 491 theoretical: new Map(),
1440| 492 };
1441| 493 state.observed = state.observed !== undefined && check.mObserved !== undefined
1442| 494 ? state.observed.mul(check.mObserved)
1443| 495 : undefined;
1444| 496 check.cumulativeObservedMultiplier = state.observed;
1445| 497 for (const interpretation of check.interpretations) {
1446| 498 const previous = state.theoretical.get(interpretation.kind) ?? new Decimal(1);
1447| 499 const cumulative = previous !== undefined && interpretation.theoreticalMultiplier !== undefined
1448| 500 ? previous.mul(interpretation.theoreticalMultiplier)
1449| 501 : undefined;
1450| 502 state.theoretical.set(interpretation.kind, cumulative);
1451| 503 interpretation.cumulativeTheoreticalMultiplier = cumulative;
1452| 504 }
1453| 505 cumulativeBySymbol.set(check.symbol, state);
1454| 506 }
1455| 507 return checks;
1456| 508 }
1457| src/core/session-audit.ts
1458| 1 import Decimal from 'decimal.js';
1459| 2 import { decimalFromBigInt, decimalToString, withinRelativeTolerance } from './decimal';
1460| 3 import type {
1461| 4 AuditConfig, AuditStatus, EvidenceItem, FindingCategory, IntradayBar, PriceRow, RowRef,
1462| 5 } from './types';
1463| 7 // Book §6.4: intraday bars carry explicit pre/regular/post/unknown labels.
1464| 8 // regular_only aggregates regular bars; all_sessions aggregates pre+regular+
1465| 9 // post and excludes unknown. Labels are trusted as given, never inferred.
1466| 11 export interface SessionAggregate {
1467| 12 open: Decimal;
1468| 13 high: Decimal;
1469| 14 low: Decimal;
1470| 15 close: Decimal;
1471| 16 volume: bigint;
1472| 17 barCount: number;
1473| 18 /** Contributing bars in time order, one ref per bar. */
1474| 19 rowRefs: RowRef[];
1475| 20 }
1476| 22 export interface SessionFieldComparison {
1477| 23 field: 'open' | 'high' | 'low' | 'close' | 'volume';
1478| 24 regularValue?: Decimal;
1479| 25 allValue?: Decimal;
1480| 26 dailyValue?: Decimal;
1481| 27 regularWithinTolerance?: boolean;
1482| 28 allWithinTolerance?: boolean;
1483| 29 }
1484| 31 export interface SessionCheck {
1485| 32 symbol: string;
1486| 33 sessionDate: string;
1487| 34 category: FindingCategory;
1488| 35 code?: string;
1489| 36 regularOnly?: SessionAggregate;
1490| 37 allSessions?: SessionAggregate;
1491| 38 dailyRowRef?: RowRef;
1492| 39 unknownBarCount: number;
1493| 40 unknownRowRefs: RowRef[];
1494| 41 regularMatchesDaily?: boolean;
1495| 42 allMatchesDaily?: boolean;
1496| 43 fieldComparisons: SessionFieldComparison[];
1497| 44 conclusion: AuditStatus;
1498| 45 supportingEvidence: EvidenceItem[];
1499| 46 counterEvidence: EvidenceItem[];
1500| 47 alternatives: string[];
1501| 48 missingEvidence: string[];
1502| 49 }
1503| 51 const KNOWN_SESSIONS = new Set(['pre', 'regular', 'post']);
1504| 53 function compareText(a: string, b: string): number {
1505| 54 if (a < b) return -1;
1506| 55 return a === b ? 0 : 1;
1507| 56 }
1508| 58 function barRef(bar: IntradayBar): RowRef {
1509| 59 return { file: bar.sourceFile, row: bar.sourceRow };
1510| 60 }
1511| 62 function instantOf(bar: IntradayBar): number {
1512| 63 return Date.parse(bar.timestamp);
1513| 64 }
1514| 66 /**
1515| 67 * Orders bars by actual instant; bars sharing an instant keep file order
1516| 68 * (sourceRow), matching the oracle's stable sort. Returns undefined when a
1517| 69 * timestamp cannot be parsed, so callers downgrade instead of guessing.
1518| 70 */
1519| 71 function orderBars(bars: readonly IntradayBar[]): IntradayBar[] | undefined {
1520| 72 const decorated = bars.map((bar) => ({ bar, instant: instantOf(bar) }));
1521| 73 if (decorated.some(({ instant }) => Number.isNaN(instant))) return undefined;
1522| 74 decorated.sort((a, b) => a.instant - b.instant || a.bar.sourceRow - b.bar.sourceRow);
1523| 75 return decorated.map(({ bar }) => bar);
1524| 76 }
1525| 78 export function aggregateSessionBars(bars: readonly IntradayBar[]): SessionAggregate | undefined {
1526| 79 const ordered = orderBars(bars);
1527| 80 if (ordered === undefined || ordered.length === 0) return undefined;
1528| 81 let high = ordered[0]!.high;
1529| 82 let low = ordered[0]!.low;
1530| 83 let volume = 0n;
1531| 84 for (const bar of ordered) {
1532| 85 if (bar.high.gt(high)) high = bar.high;
1533| 86 if (bar.low.lt(low)) low = bar.low;
1534| 87 volume += bar.volume;
1535| 88 }
1536| 89 return {
1537| 90 open: ordered[0]!.open,
1538| 91 high,
1539| 92 low,
1540| 93 close: ordered[ordered.length - 1]!.close,
1541| 94 volume,
1542| 95 barCount: ordered.length,
1543| 96 rowRefs: ordered.map(barRef),
1544| 97 };
1545| 98 }
1546| 100 function aggregateMatchesDaily(
1547| 101 aggregate: SessionAggregate | undefined,
1548| 102 daily: PriceRow | undefined,
1549| 103 config: AuditConfig,
1550| 104 ): boolean | undefined {
1551| 105 if (aggregate === undefined || daily === undefined) return undefined;
1552| 106 const priceFields: [Decimal, Decimal][] = [
1553| 107 [aggregate.open, daily.open],
1554| 108 [aggregate.high, daily.high],
1555| 109 [aggregate.low, daily.low],
1556| 110 [aggregate.close, daily.close],
1557| 111 ];
1558| 112 const pricesMatch = priceFields.every(([value, dailyValue]) =>
1559| 113 withinRelativeTolerance(value, dailyValue, config.sessionPriceTolerancePct));
1560| 114 const volumeMatches = withinRelativeTolerance(
1561| 115 decimalFromBigInt(aggregate.volume),
1562| 116 decimalFromBigInt(daily.volume),
1563| 117 config.sessionVolumeTolerancePct,
1564| 118 );
1565| 119 return pricesMatch && volumeMatches;
1566| 120 }
1567| 122 function buildFieldComparisons(
1568| 123 regularOnly: SessionAggregate | undefined,
1569| 124 allSessions: SessionAggregate | undefined,
1570| 125 daily: PriceRow | undefined,
1571| 126 config: AuditConfig,
1572| 127 ): SessionFieldComparison[] {
1573| 128 const fields: SessionFieldComparison['field'][] = ['open', 'high', 'low', 'close', 'volume'];
1574| 129 return fields.map((field) => {
1575| 130 const tolerance = field === 'volume'
1576| 131 ? config.sessionVolumeTolerancePct
1577| 132 : config.sessionPriceTolerancePct;
1578| 133 const valueOf = (source: SessionAggregate | PriceRow | undefined): Decimal | undefined => {
1579| 134 if (source === undefined) return undefined;
1580| 135 return field === 'volume' ? decimalFromBigInt(source.volume) : source[field];
1581| 136 };
1582| 137 const regularValue = valueOf(regularOnly);
1583| 138 const allValue = valueOf(allSessions);
1584| 139 const dailyValue = valueOf(daily);
1585| 140 const comparison: SessionFieldComparison = { field, regularValue, allValue, dailyValue };
1586| 141 if (regularValue !== undefined && dailyValue !== undefined) {
1587| 142 comparison.regularWithinTolerance = withinRelativeTolerance(regularValue, dailyValue, tolerance);
1588| 143 }
1589| 144 if (allValue !== undefined && dailyValue !== undefined) {
1590| 145 comparison.allWithinTolerance = withinRelativeTolerance(allValue, dailyValue, tolerance);
1591| 146 }
1592| 147 return comparison;
1593| 148 });
1594| 149 }
1595| 151 function aggregateText(aggregate: SessionAggregate): string {
1596| 152 return `open=${decimalToString(aggregate.open)}, high=${decimalToString(aggregate.high)}, `
1597| 153 + `low=${decimalToString(aggregate.low)}, close=${decimalToString(aggregate.close)}, `
1598| 154 + `volume=${aggregate.volume.toString()}`;
1599| 155 }
1600| 157 function buildCheck(
1601| 158 symbol: string,
1602| 159 sessionDate: string,
1603| 160 bars: readonly IntradayBar[],
1604| 161 daily: PriceRow | undefined,
1605| 162 config: AuditConfig,
1606| 163 ): SessionCheck {
1607| 164 const ordered = orderBars(bars);
1608| 165 const regularBars = bars.filter((bar) => bar.session === 'regular');
1609| 166 const knownBars = bars.filter((bar) => KNOWN_SESSIONS.has(bar.session));
1610| 167 const unknownBars = bars.filter((bar) => bar.session === 'unknown');
1611| 168 const unknownRowRefs = unknownBars.map(barRef);
1612| 170 const regularOnly = ordered === undefined ? undefined : aggregateSessionBars(regularBars);
1613| 171 const allSessions = ordered === undefined ? undefined : aggregateSessionBars(knownBars);
1614| 172 const regularMatchesDaily = aggregateMatchesDaily(regularOnly, daily, config);
1615| 173 const allMatchesDaily = aggregateMatchesDaily(allSessions, daily, config);
1616| 174 const fieldComparisons = buildFieldComparisons(regularOnly, allSessions, daily, config);
1617| 176 let conclusion: AuditStatus;
1618| 177 let code: string | undefined;
1619| 178 if (
1620| 179 ordered === undefined
1621| 180 || daily === undefined
1622| 181 || regularOnly === undefined
1623| 182 || unknownBars.length > 0
1624| 183 ) {
1625| 184 // Missing daily bar, missing regular bars, unparseable timestamps, or an
1626| 185 // unknown label: no verified regular-session conclusion is possible.
1627| 186 conclusion = 'INDETERMINATE';
1628| 187 } else if (regularMatchesDaily === true && allMatchesDaily === true) {
1629| 188 conclusion = 'CONSISTENT';
1630| 189 } else if (regularMatchesDaily === true && allMatchesDaily === false) {
1631| 190 conclusion = 'SUSPECTED_ANOMALY';
1632| 191 code = 'SESSION_CONTAMINATION_SUSPECTED';
1633| 192 } else if (regularMatchesDaily === false && allMatchesDaily === true) {
1634| 193 conclusion = 'SUSPECTED_ANOMALY';
1635| 194 code = 'SESSION_CONTAMINATION_SUSPECTED';
1636| 195 } else {
1637| 196 conclusion = 'CONFIRMED_INCONSISTENCY';
1638| 197 }
1639| 199 const supportingEvidence: EvidenceItem[] = [];
1640| 200 const counterEvidence: EvidenceItem[] = [];
1641| 201 if (regularOnly !== undefined) {
1642| 202 supportingEvidence.push({
1643| 203 formulaId: 'SESSION.REGULAR_AGGREGATE',
1644| 204 observed: aggregateText(regularOnly),
1645| 205 expected: daily !== undefined
1646| 206 ? `open=${decimalToString(daily.open)}, high=${decimalToString(daily.high)}, `
1647| 207 + `low=${decimalToString(daily.low)}, close=${decimalToString(daily.close)}, `
1648| 208 + `volume=${daily.volume.toString()}`
1649| 209 : undefined,
1650| 210 rowRefs: regularOnly.rowRefs,
1651| 211 explanation: regularMatchesDaily === true
1652| 212 ? 'The regular-only aggregation matches the daily bar within session tolerances.'
1653| 213 : 'The regular-only aggregation of the labelled regular bars.',
1654| 214 });
1655| 215 }
1656| 216 if (allSessions !== undefined && regularOnly !== undefined
1657| 217 && allSessions.barCount !== regularOnly.barCount) {
1658| 218 const evidence: EvidenceItem = {
1659| 219 formulaId: 'SESSION.ALL_AGGREGATE',
1660| 220 observed: aggregateText(allSessions),
1661| 221 rowRefs: allSessions.rowRefs,
1662| 222 explanation: allMatchesDaily === true
1663| 223 ? 'The all-session aggregation matches the daily bar, while the regular-only aggregation differs.'
1664| 224 : 'The all-session aggregation (pre+regular+post) differs from the daily bar; '
1665| 225 + 'including pre/post bars would change the daily values.',
1666| 226 };
1667| 227 (code === 'SESSION_CONTAMINATION_SUSPECTED' ? counterEvidence : supportingEvidence).push(evidence);
1668| 228 }
1669| 229 if (conclusion === 'CONFIRMED_INCONSISTENCY' && daily !== undefined) {
1670| 230 const differing = fieldComparisons
1671| 231 .filter((field) => field.regularWithinTolerance === false)
1672| 232 .map((field) => field.field)
1673| 233 .join(', ');
1674| 234 counterEvidence.push({
1675| 235 formulaId: 'SESSION.DAILY_MISMATCH',
1676| 236 observed: differing,
1677| 237 rowRefs: [{ file: daily.sourceFile, row: daily.sourceRow }],
1678| 238 explanation:
1679| 239 'The daily bar matches neither the regular-only nor the all-session '
1680| 240 + `aggregation; differing fields: ${differing}.`,
1681| 241 });
1682| 242 }
1683| 243 if (supportingEvidence.length === 0) {
1684| 244 supportingEvidence.push({
1685| 245 formulaId: 'SESSION.AGGREGATE_SCAN',
1686| 246 observed: 'no regular-session aggregation available',
1687| 247 rowRefs: bars.length > 0 ? [barRef(bars[0]!)] : [{ file: 'intraday.csv', row: 1 }],
1688| 248 explanation: 'No regular-session aggregation could be formed for this session date.',
1689| 249 });
1690| 250 }
1691| 251 if (counterEvidence.length === 0) {
1692| 252 counterEvidence.push({
1693| 253 formulaId: 'SESSION.COUNTER_EVIDENCE_SCAN',
1694| 254 observed: 'none',
1695| 255 rowRefs: regularOnly?.rowRefs ?? (bars.length > 0 ? [barRef(bars[0]!)] : [{ file: 'intraday.csv', row: 1 }]),
1696| 256 explanation: 'The available session comparisons yielded no counter-evidence.',
1697| 257 });
1698| 258 }
1699| 260 const missingEvidence: string[] = [];
1700| 261 if (ordered === undefined) {
1701| 262 missingEvidence.push('A bar timestamp cannot be parsed, so time ordering is unavailable.');
1702| 263 }
1703| 264 if (daily === undefined) {
1704| 265 missingEvidence.push(`No daily bar for ${sessionDate} is available for comparison.`);
1705| 266 }
1706| 267 if (regularOnly === undefined && ordered !== undefined) {
1707| 268 missingEvidence.push('No bars are labelled regular for this session date.');
1708| 269 }
1709| 270 if (unknownBars.length > 0) {
1710| 271 missingEvidence.push(
1711| 272 `${unknownBars.length} bar(s) carry the unknown session label; `
1712| 273 + 'the regular-session reconstruction cannot be verified.',
1713| 274 );
1714| 275 }
1715| 276 if (missingEvidence.length === 0) {
1716| 277 missingEvidence.push('Session labels, timestamps, and the daily bar are complete.');
1717| 278 }
1718| 280 return {
1719| 281 symbol,
1720| 282 sessionDate,
1721| 283 category: 'SESSION',
1722| 284 code,
1723| 285 regularOnly,
1724| 286 allSessions,
1725| 287 dailyRowRef: daily !== undefined ? { file: daily.sourceFile, row: daily.sourceRow } : undefined,
1726| 288 unknownBarCount: unknownBars.length,
1727| 289 unknownRowRefs,
1728| 290 regularMatchesDaily,
1729| 291 allMatchesDaily,
1730| 292 fieldComparisons,
1731| 293 conclusion,
1732| 294 supportingEvidence,
1733| 295 counterEvidence,
1734| 296 alternatives: [
1735| 297 'Session labels in the source data may be wrong; labels are taken as given.',
1736| 298 'The daily bar may come from a different vendor or session definition.',
1737| 299 'The intraday file may be incomplete for this session date.',
1738| 300 ],
1739| 301 missingEvidence,
1740| 302 };
1741| 303 }
1742| 305 export function checkSessions(
1743| 306 prices: readonly PriceRow[], intraday: readonly IntradayBar[], config: AuditConfig,
1744| 307 ): SessionCheck[] {
1745| 308 const dailyByKey = new Map<string, PriceRow>();
1746| 309 for (const row of prices) {
1747| 310 dailyByKey.set(`${row.symbol}\u0000${row.date}`, row);
1748| 311 }
1749| 313 const groups = new Map<string, { symbol: string; sessionDate: string; bars: IntradayBar[] }>();
1750| 314 for (const bar of intraday) {
1751| 315 const key = `${bar.symbol}\u0000${bar.sessionDate}`;
1752| 316 const group = groups.get(key) ?? { symbol: bar.symbol, sessionDate: bar.sessionDate, bars: [] };
1753| 317 group.bars.push(bar);
1754| 318 groups.set(key, group);
1755| 319 }
1756| 321 return [...groups.values()]
1757| 322 .sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.sessionDate, b.sessionDate))
1758| 323 .map((group) => buildCheck(
1759| 324 group.symbol,
1760| 325 group.sessionDate,
1761| 326 group.bars,
1762| 327 dailyByKey.get(`${group.symbol}\u0000${group.sessionDate}`),
1763| 328 config,
1764| 329 ));
1765| 330 }
1766| 
1767| exec
1768| /bin/bash -lc 'for f in src/core/{types,evidence}.ts src/worker/*.ts; do echo $f; git show HEAD:$f | awk '"'NF{ sub(/"'^ +/,""); print NR,$0 }'"'; done" in /home/hatch/workspace/p048-establishment-t013
1769|  succeeded in 984ms:
1770| src/core/types.ts
1771| 1 import Decimal from 'decimal.js';
1772| 3 export const AUDIT_STATUSES = [
1773| 4 'CONFIRMED_INCONSISTENCY', 'SUSPECTED_ANOMALY', 'CONSISTENT', 'INDETERMINATE',
1774| 5 ] as const;
1775| 6 export type AuditStatus = (typeof AUDIT_STATUSES)[number];
1776| 8 export const SEVERITIES = ['INFO', 'LOW', 'MEDIUM', 'HIGH'] as const;
1777| 9 export type Severity = (typeof SEVERITIES)[number];
1778| 11 export const PRICE_BASES = ['UNADJUSTED', 'SPLIT_ADJUSTED', 'UNKNOWN'] as const;
1779| 12 export type PriceBasis = (typeof PRICE_BASES)[number];
1780| 13 // Volume uses the same vocabulary as price, with an independently declared basis.
1781| 14 export type VolumeBasis = PriceBasis;
1782| 16 export const ADJ_CLOSE_SEMANTICS = ['TOTAL_RETURN_ADJUSTED', 'PROVIDER_DEFINED', 'UNKNOWN'] as const;
1783| 17 export type AdjCloseSemantics = (typeof ADJ_CLOSE_SEMANTICS)[number];
1784| 19 export const DIVIDENDS_FIELD_SEMANTICS = ['ORDINARY_ONLY', 'INCLUDES_CAPITAL_GAINS', 'UNKNOWN'] as const;
1785| 20 export type DividendsFieldSemantics = (typeof DIVIDENDS_FIELD_SEMANTICS)[number];
1786| 22 export const ACTION_TYPES = [
1787| 23 'cash_dividend',
1788| 24 'capital_gain_distribution',
1789| 25 'return_of_capital',
1790| 26 'stock_split',
1791| 27 'reverse_split',
1792| 28 'unknown_cash_distribution',
1793| 29 ] as const;
1794| 30 export type ActionType = (typeof ACTION_TYPES)[number];
1795| 32 export const SESSION_LABELS = ['pre', 'regular', 'post', 'unknown'] as const;
1796| 33 export type SessionLabel = (typeof SESSION_LABELS)[number];
1797| 35 export const FINDING_CATEGORIES = ['SPLIT', 'DISTRIBUTION', 'SESSION', 'VALIDATION'] as const;
1798| 36 export type FindingCategory = (typeof FINDING_CATEGORIES)[number];
1799| 38 export const FILE_ROLES = ['prices', 'actions', 'intraday'] as const;
1800| 39 export type FileRole = (typeof FILE_ROLES)[number];
1801| 41 interface SourceLocation {
1802| 42 sourceFile: string;
1803| 43 /** One-based physical CSV line where the record starts. The header is line 1. */
1804| 44 sourceRow: number;
1805| 45 }
1806| 47 export interface PriceRow extends SourceLocation {
1807| 48 symbol: string;
1808| 49 /** YYYY-MM-DD */
1809| 50 date: string;
1810| 51 open: Decimal;
1811| 52 high: Decimal;
1812| 53 low: Decimal;
1813| 54 close: Decimal;
1814| 55 adjClose?: Decimal;
1815| 56 volume: bigint;
1816| 57 currency?: string;
1817| 58 }
1818| 60 export interface CorporateAction extends SourceLocation {
1819| 61 symbol: string;
1820| 62 /** YYYY-MM-DD */
1821| 63 exDate: string;
1822| 64 actionType: ActionType;
1823| 65 cashAmount?: Decimal;
1824| 66 splitNum?: bigint;
1825| 67 splitDen?: bigint;
1826| 68 currency?: string;
1827| 69 sourceRef?: string;
1828| 70 }
1829| 72 export interface IntradayBar extends SourceLocation {
1830| 73 symbol: string;
1831| 74 /** YYYY-MM-DD */
1832| 75 sessionDate: string;
1833| 76 /** ISO 8601 timestamp with UTC offset. */
1834| 77 timestamp: string;
1835| 78 session: SessionLabel;
1836| 79 open: Decimal;
1837| 80 high: Decimal;
1838| 81 low: Decimal;
1839| 82 close: Decimal;
1840| 83 volume: bigint;
1841| 84 }
1842| 86 export interface AuditConfig {
1843| 87 priceBasis: PriceBasis;
1844| 88 volumeBasis: VolumeBasis;
1845| 89 adjCloseSemantics: AdjCloseSemantics;
1846| 90 dividendsFieldSemantics: DividendsFieldSemantics;
1847| 91 priceTolerancePct: number;
1848| 92 volumeSupportTolerancePct: number;
1849| 93 sessionPriceTolerancePct: number;
1850| 94 sessionVolumeTolerancePct: number;
1851| 95 }
1852| 97 // These percentage tolerances are heuristic defaults for synthetic validation, not industry
1853| 98 // standards. They can never upgrade a price jump without an action record to a confirmed split.
1854| 99 export const DEFAULT_AUDIT_CONFIG: AuditConfig = {
1855| 100 priceBasis: 'UNKNOWN',
1856| 101 volumeBasis: 'UNKNOWN',
1857| 102 adjCloseSemantics: 'UNKNOWN',
1858| 103 dividendsFieldSemantics: 'UNKNOWN',
1859| 104 priceTolerancePct: 8,
1860| 105 volumeSupportTolerancePct: 45,
1861| 106 sessionPriceTolerancePct: 0.1,
1862| 107 sessionVolumeTolerancePct: 0.5,
1863| 108 };
1864| 110 export const LIMITS = {
1865| 111 maxSymbols: 20,
1866| 112 maxPriceRows: 100_000,
1867| 113 maxActionRows: 10_000,
1868| 114 maxIntradayRows: 250_000,
1869| 115 maxFileBytes: 25 * 1024 * 1024,
1870| 116 } as const;
1871| 118 // Book §6.2 lists these ratios for hypothesis generation only. Confirmation requires an action record.
1872| 119 export const CANDIDATE_SPLIT_RATIOS: readonly { num: bigint; den: bigint }[] = [
1873| 120 { num: 2n, den: 1n },
1874| 121 { num: 3n, den: 1n },
1875| 122 { num: 4n, den: 1n },
1876| 123 { num: 5n, den: 1n },
1877| 124 { num: 10n, den: 1n },
1878| 125 { num: 20n, den: 1n },
1879| 126 { num: 1n, den: 2n },
1880| 127 { num: 1n, den: 3n },
1881| 128 { num: 1n, den: 4n },
1882| 129 { num: 1n, den: 5n },
1883| 130 { num: 1n, den: 10n },
1884| 131 { num: 1n, den: 20n },
1885| 132 ];
1886| 134 export const REPORT_SCHEMA_VERSION = 'actionaudit.report/v1';
1887| 136 // RowRef refines Book §7.2's number[] to retain the source file identity alongside each physical row.
1888| 137 export interface RowRef {
1889| 138 file: string;
1890| 139 row: number;
1891| 140 }
1892| 142 export interface EvidenceItem {
1893| 143 formulaId: string;
1894| 144 observed: string;
1895| 145 expected?: string;
1896| 146 rowRefs: RowRef[];
1897| 147 explanation: string;
1898| 148 }
1899| 150 export interface AuditFinding {
1900| 151 id: string;
1901| 152 category: FindingCategory;
1902| 153 code?: string;
1903| 154 status: AuditStatus;
1904| 155 severity: Severity;
1905| 156 symbol?: string;
1906| 157 eventDate?: string;
1907| 158 hypothesis: string;
1908| 159 supportingEvidence: EvidenceItem[];
1909| 160 counterEvidence: EvidenceItem[];
1910| 161 alternatives: string[];
1911| 162 missingEvidence: string[];
1912| 163 }
1913| 165 export interface InputManifestEntry {
1914| 166 role: FileRole;
1915| 167 fileName: string;
1916| 168 byteSize: number;
1917| 169 rowCount: number;
1918| 170 sha256: string;
1919| 171 }
1920| 173 export type AuditSummary = Record<AuditStatus, number>;
1921| 175 export interface AuditReport {
1922| 176 schemaVersion: typeof REPORT_SCHEMA_VERSION;
1923| 177 appVersion: string;
1924| 178 createdAt: string;
1925| 179 inputManifest: InputManifestEntry[];
1926| 180 config: AuditConfig;
1927| 181 summary: AuditSummary;
1928| 182 findings: AuditFinding[];
1929| 183 limitations: string[];
1930| 184 rawDataModified: false;
1931| 185 }
1932| 187 export interface AuditInput {
1933| 188 prices: PriceRow[];
1934| 189 actions: CorporateAction[];
1935| 190 intraday: IntradayBar[];
1936| 191 manifest: InputManifestEntry[];
1937| 192 }
1938| 194 export interface ValidationIssue {
1939| 195 code: string;
1940| 196 severity: 'ERROR' | 'WARNING';
1941| 197 message: string;
1942| 198 file?: string;
1943| 199 row?: number;
1944| 200 field?: string;
1945| 201 }
1946| 203 export interface FileParseResult<T> {
1947| 204 role: FileRole;
1948| 205 fileName: string;
1949| 206 rows: T[];
1950| 207 issues: ValidationIssue[];
1951| 208 header: string[];
1952| 209 dataRowCount: number;
1953| 210 }
1954| 212 export const PRICE_FIELDS = ['symbol', 'date', 'open', 'high', 'low', 'close', 'adj_close', 'volume', 'currency'] as const;
1955| 213 export type PriceField = (typeof PRICE_FIELDS)[number];
1956| 214 export const REQUIRED_PRICE_FIELDS = ['date', 'open', 'high', 'low', 'close', 'volume'] as const satisfies readonly PriceField[];
1957| 216 export const ACTION_FIELDS = [
1958| 217 'symbol', 'ex_date', 'action_type', 'cash_amount', 'currency', 'split_num', 'split_den', 'source_ref',
1959| 218 ] as const;
1960| 219 export type ActionField = (typeof ACTION_FIELDS)[number];
1961| 221 export const INTRADAY_FIELDS = [
1962| 222 'symbol', 'session_date', 'timestamp', 'session', 'open', 'high', 'low', 'close', 'volume',
1963| 223 ] as const;
1964| 224 export type IntradayField = (typeof INTRADAY_FIELDS)[number];
1965| 226 /** Maps standard field names to source CSV headers. */
1966| 227 export type ColumnMapping<F extends string = string> = Partial<Record<F, string>>;
1967| 229 function isRecord(value: unknown): value is Record<string, unknown> {
1968| 230 return typeof value === 'object' && value !== null && !Array.isArray(value);
1969| 231 }
1970| 233 function isEnumValue<T extends string>(options: readonly T[], value: unknown): value is T {
1971| 234 return options.some((option) => option === value);
1972| 235 }
1973| 237 export function isAuditStatus(value: unknown): value is AuditStatus {
1974| 238 return isEnumValue(AUDIT_STATUSES, value);
1975| 239 }
1976| 241 export function validateAuditConfigShape(value: unknown): string[] {
1977| 242 if (!isRecord(value)) return ['config must be an object'];
1978| 244 const problems: string[] = [];
1979| 245 const enums = {
1980| 246 priceBasis: PRICE_BASES,
1981| 247 volumeBasis: PRICE_BASES,
1982| 248 adjCloseSemantics: ADJ_CLOSE_SEMANTICS,
1983| 249 dividendsFieldSemantics: DIVIDENDS_FIELD_SEMANTICS,
1984| 250 };
1985| 251 for (const [field, options] of Object.entries(enums)) {
1986| 252 if (!isEnumValue(options, value[field])) {
1987| 253 problems.push(`config.${field} must be one of ${options.join(', ')}`);
1988| 254 }
1989| 255 }
1990| 257 for (const field of [
1991| 258 'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct', 'sessionVolumeTolerancePct',
1992| 259 ]) {
1993| 260 const tolerance = value[field];
1994| 261 if (typeof tolerance !== 'number' || !Number.isFinite(tolerance) || tolerance < 0) {
1995| 262 problems.push(`config.${field} must be a finite, non-negative number`);
1996| 263 }
1997| 264 }
1998| 265 return problems;
1999| 266 }
2000| 268 function validateArray(
2001| 269 value: unknown,
2002| 270 path: string,
2003| 271 problems: string[],
2004| 272 validateEntry: (entry: unknown, entryPath: string, problems: string[]) => void,
2005| 273 ): void {
2006| 274 if (!Array.isArray(value)) {
2007| 275 problems.push(`${path} must be an array`);
2008| 276 return;
2009| 277 }
2010| 278 for (const [index, entry] of value.entries()) {
2011| 279 validateEntry(entry, `${path}[${index}]`, problems);
2012| 280 }
2013| 281 }
2014| 283 // Book §5 FR-10 and §4.2: every finding carries supporting evidence, counter-evidence,
2015| 284 // alternative explanations, and missing evidence. An empty array states none of these,
2016| 285 // so each of the four must hold at least one explicit entry (e.g. a "none found" entry).
2017| 286 function validateNonEmptyArray(
2018| 287 value: unknown,
2019| 288 path: string,
2020| 289 problems: string[],
2021| 290 validateEntry: (entry: unknown, entryPath: string, problems: string[]) => void,
2022| 291 ): void {
2023| 292 if (Array.isArray(value) && value.length === 0) {
2024| 293 problems.push(`${path} must be a non-empty array`);
2025| 294 return;
2026| 295 }
2027| 296 validateArray(value, path, problems, validateEntry);
2028| 297 }
2029| 299 function validateString(value: unknown, path: string, problems: string[]): void {
2030| 300 if (typeof value !== 'string') problems.push(`${path} must be a string`);
2031| 301 }
2032| 303 function validateEvidence(value: unknown, path: string, problems: string[]): void {
2033| 304 if (!isRecord(value)) {
2034| 305 problems.push(`${path} must be an object`);
2035| 306 return;
2036| 307 }
2037| 309 for (const field of ['formulaId', 'observed', 'explanation']) {
2038| 310 validateString(value[field], `${path}.${field}`, problems);
2039| 311 }
2040| 312 if (value.expected !== undefined) validateString(value.expected, `${path}.expected`, problems);
2041| 314 const { rowRefs } = value;
2042| 315 if (!Array.isArray(rowRefs) || rowRefs.length === 0) {
2043| 316 problems.push(`${path}.rowRefs must be a non-empty array`);
2044| 317 return;
2045| 318 }
2046| 319 for (const [index, ref] of rowRefs.entries()) {
2047| 320 const refPath = `${path}.rowRefs[${index}]`;
2048| 321 if (!isRecord(ref)) {
2049| 322 problems.push(`${refPath} must be an object`);
2050| 323 continue;
2051| 324 }
2052| 325 validateString(ref.file, `${refPath}.file`, problems);
2053| 326 if (typeof ref.row !== 'number' || !Number.isInteger(ref.row) || ref.row <= 0) {
2054| 327 problems.push(`${refPath}.row must be a positive integer`);
2055| 328 }
2056| 329 }
2057| 330 }
2058| 332 function validateFinding(value: unknown, path: string, problems: string[]): void {
2059| 333 if (!isRecord(value)) {
2060| 334 problems.push(`${path} must be an object`);
2061| 335 return;
2062| 336 }
2063| 338 validateString(value.id, `${path}.id`, problems);
2064| 339 validateString(value.hypothesis, `${path}.hypothesis`, problems);
2065| 340 if (!isEnumValue(FINDING_CATEGORIES, value.category)) {
2066| 341 problems.push(`${path}.category must be one of ${FINDING_CATEGORIES.join(', ')}`);
2067| 342 }
2068| 343 if (!isAuditStatus(value.status)) {
2069| 344 problems.push(`${path}.status must be one of ${AUDIT_STATUSES.join(', ')}`);
2070| 345 }
2071| 346 if (!isEnumValue(SEVERITIES, value.severity)) {
2072| 347 problems.push(`${path}.severity must be one of ${SEVERITIES.join(', ')}`);
2073| 348 }
2074| 349 for (const field of ['code', 'symbol', 'eventDate']) {
2075| 350 if (value[field] !== undefined) validateString(value[field], `${path}.${field}`, problems);
2076| 351 }
2077| 353 validateNonEmptyArray(value.supportingEvidence, `${path}.supportingEvidence`, problems, validateEvidence);
2078| 354 validateNonEmptyArray(value.counterEvidence, `${path}.counterEvidence`, problems, validateEvidence);
2079| 355 validateNonEmptyArray(value.alternatives, `${path}.alternatives`, problems, validateString);
2080| 356 validateNonEmptyArray(value.missingEvidence, `${path}.missingEvidence`, problems, validateString);
2081| 357 }
2082| 359 function validateManifestEntry(value: unknown, path: string, problems: string[]): void {
2083| 360 if (!isRecord(value)) {
2084| 361 problems.push(`${path} must be an object`);
2085| 362 return;
2086| 363 }
2087| 365 if (!isEnumValue(FILE_ROLES, value.role)) {
2088| 366 problems.push(`${path}.role must be one of ${FILE_ROLES.join(', ')}`);
2089| 367 }
2090| 368 validateString(value.fileName, `${path}.fileName`, problems);
2091| 369 validateString(value.sha256, `${path}.sha256`, problems);
2092| 370 for (const field of ['byteSize', 'rowCount']) {
2093| 371 if (typeof value[field] !== 'number') problems.push(`${path}.${field} must be a number`);
2094| 372 }
2095| 373 }
2096| 375 export function validateAuditReportShape(value: unknown): string[] {
2097| 376 if (!isRecord(value)) return ['report must be an object'];
2098| 378 const problems = validateAuditConfigShape(value.config);
2099| 379 if (value.schemaVersion !== REPORT_SCHEMA_VERSION) {
2100| 380 problems.push(`schemaVersion must be ${REPORT_SCHEMA_VERSION}`);
2101| 381 }
2102| 382 if (value.rawDataModified !== false) problems.push('rawDataModified must be false');
2103| 383 validateString(value.appVersion, 'appVersion', problems);
2104| 384 validateString(value.createdAt, 'createdAt', problems);
2105| 386 const { summary } = value;
2106| 387 if (isRecord(summary)) {
2107| 388 for (const status of AUDIT_STATUSES) {
2108| 389 const count = summary[status];
2109| 390 if (typeof count !== 'number' || !Number.isInteger(count) || count < 0) {
2110| 391 problems.push(`summary.${status} must be a non-negative integer`);
2111| 392 }
2112| 393 }
2113| 394 } else {
2114| 395 problems.push('summary must be an object');
2115| 396 }
2116| 398 validateArray(value.inputManifest, 'inputManifest', problems, validateManifestEntry);
2117| 399 validateArray(value.findings, 'findings', problems, validateFinding);
2118| 400 validateArray(value.limitations, 'limitations', problems, validateString);
2119| 401 return problems;
2120| 402 }
2121| src/core/evidence.ts
2122| 1 import { decimalToString } from './decimal';
2123| 2 import type { DistributionCheck } from './distribution-audit';
2124| 3 import type { SessionCheck } from './session-audit';
2125| 4 import type { SplitEventCheck, SplitHypothesis } from './split-audit';
2126| 5 import type {
2127| 6 AuditFinding,
2128| 7 AuditInput,
2129| 8 AuditStatus,
2130| 9 EvidenceItem,
2131| 10 FindingCategory,
2132| 11 RowRef,
2133| 12 Severity,
2134| 13 ValidationIssue,
2135| 14 } from './types';
2136| 16 // Book §5 FR-10 / §7.2: every finding states supporting evidence,
2137| 17 // counter-evidence, alternative explanations, and missing evidence, each
2138| 18 // evidence item anchored to real source rows. This module only converts the
2139| 19 // frozen T005–T008 check results into findings; it never upgrades a status
2140| 20 // (Book §6.5) and never invents a row reference or a hash. Finding ids are
2141| 21 // assigned by audit.ts after the deterministic sort.
2142| 23 export type FindingDraft = Omit<AuditFinding, 'id'>;
2143| 25 /** Finding code for a split-like jump with no corporate action record. */
2144| 26 export const SPLIT_LIKE_JUMP_NO_RECORD = 'SPLIT_LIKE_JUMP_NO_RECORD';
2145| 27 /** Finding code for a recorded split whose observed factor contradicts the record. */
2146| 28 export const SPLIT_FACTOR_MISMATCH = 'SPLIT_FACTOR_MISMATCH';
2147| 30 /**
2148| 31 * Severity follows the four-state conclusion (Book §6.5): a confirmed
2149| 32 * inconsistency is HIGH, a suspected anomaly MEDIUM, an indeterminate result
2150| 33 * LOW, and a consistent result INFO. Validation WARNINGs are the one
2151| 34 * exception: they stay LOW because a warning alone does not assert an
2152| 35 * anomaly in the audited values.
2153| 36 */
2154| 37 export function severityForStatus(status: AuditStatus, category?: FindingCategory): Severity {
2155| 38 if (category === 'VALIDATION' && status === 'SUSPECTED_ANOMALY') return 'LOW';
2156| 39 switch (status) {
2157| 40 case 'CONFIRMED_INCONSISTENCY':
2158| 41 return 'HIGH';
2159| 42 case 'SUSPECTED_ANOMALY':
2160| 43 return 'MEDIUM';
2161| 44 case 'INDETERMINATE':
2162| 45 return 'LOW';
2163| 46 case 'CONSISTENT':
2164| 47 return 'INFO';
2165| 48 }
2166| 49 }
2167| 51 function copyEvidence(items: readonly EvidenceItem[]): EvidenceItem[] {
2168| 52 return items.map((item) => ({ ...item, rowRefs: item.rowRefs.map((ref) => ({ ...ref })) }));
2169| 53 }
2170| 55 /**
2171| 56 * Guarantees the frozen report shape without fabricating evidence: items
2172| 57 * missing row references inherit the finding's own anchor refs (taken from
2173| 58 * the underlying check), and an empty array gains an explicit scan entry.
2174| 59 */
2175| 60 function ensureEvidence(
2176| 61 items: readonly EvidenceItem[],
2177| 62 fallbackRefs: readonly RowRef[],
2178| 63 scanFormulaId: string,
2179| 64 scanExplanation: string,
2180| 65 ): EvidenceItem[] {
2181| 66 const copied = copyEvidence(items).map((item) =>
2182| 67 item.rowRefs.length > 0 ? item : { ...item, rowRefs: fallbackRefs.map((ref) => ({ ...ref })) },
2183| 68 );
2184| 69 if (copied.length === 0) {
2185| 70 copied.push({
2186| 71 formulaId: scanFormulaId,
2187| 72 observed: 'none',
2188| 73 rowRefs: fallbackRefs.map((ref) => ({ ...ref })),
2189| 74 explanation: scanExplanation,
2190| 75 });
2191| 76 }
2192| 77 return copied;
2193| 78 }
2194| 80 function ensureStrings(items: readonly string[], fallback: string): string[] {
2195| 81 return items.length > 0 ? [...items] : [fallback];
2196| 82 }
2197| 84 function refKey(ref: RowRef): string {
2198| 85 return `${ref.file}\u0000${ref.row}`;
2199| 86 }
2200| 88 function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
2201| 89 const { candidate } = hypothesis;
2202| 90 return (
2203| 91 `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split effective `
2204| 92 + `${hypothesis.eventDate}; the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
2205| 93 + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
2206| 94 );
2207| 95 }
2208| 97 function splitCheckHypothesisText(check: SplitEventCheck): string {
2209| 98 const { factor } = check;
2210| 99 const observed = check.price.observedRatio !== undefined
2211| 100 ? decimalToString(check.price.observedRatio)
2212| 101 : 'unavailable';
2213| 102 const expected = check.expectedPostClose !== undefined
2214| 103 ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
2215| 104 : '';
2216| 105 return (
2217| 106 `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `
2218| 107 + `the window-median close ratio is ${observed}${expected}.`
2219| 108 );
2220| 109 }
2221| 111 function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
2222| 112 const { candidate } = hypothesis;
2223| 113 const volume = hypothesis.volumeRatio !== undefined
2224| 114 ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
2225| 115 : '';
2226| 116 return (
2227| 117 `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
2228| 118 + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
2229| 119 + 'with no split action record.'
2230| 120 );
2231| 121 }
2232| 123 function splitCode(status: AuditStatus): string | undefined {
2233| 124 return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
2234| 125 }
2235| 127 /**
2236| 128 * Assembles SPLIT findings with the coordinator's deduplication rule:
2237| 129 * a hypothesis anchored on an action record carries that record's T005
2238| 130 * conclusion (the matching event check is not repeated), event checks with
2239| 131 * no anchoring hypothesis stand alone, and record-less hypotheses are
2240| 132 * capped by their T006 conclusion.
2241| 133 */
2242| 134 export function splitFindingDrafts(
2243| 135 hypotheses: readonly SplitHypothesis[],
2244| 136 checks: readonly SplitEventCheck[],
2245| 137 ): FindingDraft[] {
2246| 138 const drafts: FindingDraft[] = [];
2247| 139 const anchoredRefs = new Set<string>();
2248| 141 for (const hypothesis of hypotheses) {
2249| 142 if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
2250| 143 const key = refKey(hypothesis.actionRef);
2251| 144 if (anchoredRefs.has(key)) continue;
2252| 145 anchoredRefs.add(key);
2253| 146 const fallbackRefs = [hypothesis.actionRef];
2254| 147 drafts.push({
2255| 148 category: 'SPLIT',
2256| 149 code: splitCode(hypothesis.conclusion),
2257| 150 status: hypothesis.conclusion,
2258| 151 severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
2259| 152 symbol: hypothesis.symbol,
2260| 153 eventDate: hypothesis.eventDate,
2261| 154 hypothesis: splitRecordHypothesisText(hypothesis),
2262| 155 supportingEvidence: ensureEvidence(
2263| 156 hypothesis.supportingEvidence, fallbackRefs,
2264| 157 'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
2265| 158 ),
2266| 159 counterEvidence: ensureEvidence(
2267| 160 hypothesis.counterEvidence, fallbackRefs,
2268| 161 'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
2269| 162 ),
2270| 163 alternatives: ensureStrings(
2271| 164 hypothesis.alternatives,
2272| 165 'Market price movement during the window can affect the median ratios.',
2273| 166 ),
2274| 167 missingEvidence: ensureStrings(
2275| 168 hypothesis.missingEvidence,
2276| 169 'The window and basis declarations are complete.',
2277| 170 ),
2278| 171 });
2279| 172 }
2280| 174 for (const check of checks) {
2281| 175 if (anchoredRefs.has(refKey(check.actionRef))) continue;
2282| 176 const fallbackRefs = [check.actionRef];
2283| 177 drafts.push({
2284| 178 category: 'SPLIT',
2285| 179 code: splitCode(check.conclusion),
2286| 180 status: check.conclusion,
2287| 181 severity: severityForStatus(check.conclusion, 'SPLIT'),
2288| 182 symbol: check.symbol,
2289| 183 eventDate: check.exDate,
2290| 184 hypothesis: splitCheckHypothesisText(check),
2291| 185 supportingEvidence: ensureEvidence(
2292| 186 check.supportingEvidence, fallbackRefs,
2293| 187 'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
2294| 188 ),
2295| 189 counterEvidence: ensureEvidence(
2296| 190 check.counterEvidence, fallbackRefs,
2297| 191 'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
2298| 192 ),
2299| 193 alternatives: ensureStrings(
2300| 194 check.alternatives,
2301| 195 'Market price movement during the window can affect the median ratios.',
2302| 196 ),
2303| 197 missingEvidence: ensureStrings(
2304| 198 check.missingEvidence,
2305| 199 'The window and basis declarations are complete.',
2306| 200 ),
2307| 201 });
2308| 202 }
2309| 204 for (const hypothesis of hypotheses) {
2310| 205 if (hypothesis.hasActionRecord) continue;
2311| 206 const fallbackRefs = [...hypothesis.preRowRefs, ...hypothesis.postRowRefs];
2312| 207 drafts.push({
2313| 208 category: 'SPLIT',
2314| 209 code: SPLIT_LIKE_JUMP_NO_RECORD,
2315| 210 status: hypothesis.conclusion,
2316| 211 severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
2317| 212 symbol: hypothesis.symbol,
2318| 213 eventDate: hypothesis.eventDate,
2319| 214 hypothesis: splitNoRecordHypothesisText(hypothesis),
2320| 215 supportingEvidence: ensureEvidence(
2321| 216 hypothesis.supportingEvidence, fallbackRefs,
2322| 217 'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
2323| 218 ),
2324| 219 counterEvidence: ensureEvidence(
2325| 220 hypothesis.counterEvidence, fallbackRefs,
2326| 221 'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
2327| 222 ),
2328| 223 alternatives: ensureStrings(
2329| 224 hypothesis.alternatives,
2330| 225 'A genuine market price shock can move the price by a split-like ratio.',
2331| 226 ),
2332| 227 missingEvidence: ensureStrings(
2333| 228 hypothesis.missingEvidence,
2334| 229 'A corporate action record for the suspected split is missing.',
2335| 230 ),
2336| 231 });
2337| 232 }
2338| 234 return drafts;
2339| 235 }
2340| 237 function distributionHypothesisText(check: DistributionCheck): string {
2341| 238 const total = check.interpretations.find((item) => item.kind === 'TOTAL');
2342| 239 const observed = check.mObserved !== undefined
2343| 240 ? `observed Adj Close multiplier ${decimalToString(check.mObserved)}`
2344| 241 : 'no computable Adj Close multiplier';
2345| 242 const expected = total?.theoreticalMultiplier !== undefined
2346| 243 ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
2347| 244 : '';
2348| 245 const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
2349| 246 return (
2350| 247 `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${expected} `
2351| 248 + `(ordinary ${decimalToString(check.ordinaryAmount)}, `
2352| 249 + `capital gain ${decimalToString(check.capitalGainAmount)}).${note}`
2353| 250 );
2354| 251 }
2355| 253 export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
2356| 254 return checks.map((check) => ({
2357| 255 category: 'DISTRIBUTION' as const,
2358| 256 code: check.code,
2359| 257 status: check.conclusion,
2360| 258 severity: severityForStatus(check.conclusion, 'DISTRIBUTION'),
2361| 259 symbol: check.symbol,
2362| 260 eventDate: check.exDate,
2363| 261 hypothesis: distributionHypothesisText(check),
2364| 262 supportingEvidence: ensureEvidence(
2365| 263 check.supportingEvidence, check.actionRefs,
2366| 264 'DIST.SUPPORTING_EVIDENCE_SCAN', 'The multiplier comparisons yielded no supporting evidence.',
2367| 265 ),
2368| 266 counterEvidence: ensureEvidence(
2369| 267 check.counterEvidence, check.actionRefs,
2370| 268 'DIST.COUNTER_EVIDENCE_SCAN', 'The available multiplier comparisons yielded no counter-evidence.',
2371| 269 ),
2372| 270 alternatives: ensureStrings(
2373| 271 check.alternatives,
2374| 272 'The provider Adj Close semantics may differ from the declared semantics.',
2375| 273 ),
2376| 274 missingEvidence: ensureStrings(
2377| 275 check.missingEvidence,
2378| 276 'The distribution inputs and semantics declarations are complete.',
2379| 277 ),
2380| 278 }));
2381| 279 }
2382| 281 function sessionHypothesisText(check: SessionCheck): string {
2383| 282 const regular = check.regularMatchesDaily === undefined
2384| 283 ? 'could not be compared with'
2385| 284 : check.regularMatchesDaily
2386| 285 ? 'matches'
2387| 286 : 'differs from';
2388| 287 const all = check.allMatchesDaily === undefined
2389| 288 ? 'could not be compared with'
2390| 289 : check.allMatchesDaily
2391| 290 ? 'matches'
2392| 291 : 'differs from';
2393| 292 const unknown = check.unknownBarCount > 0
2394| 293 ? ` ${check.unknownBarCount} bar(s) carry the unknown session label.`
2395| 294 : '';
2396| 295 return (
2397| 296 `${check.symbol} session ${check.sessionDate}: the regular-only aggregation ${regular} the daily bar `
2398| 297 + `and the all-session aggregation ${all} the daily bar.${unknown}`
2399| 298 );
2400| 299 }
2401| 301 export function sessionFindingDrafts(checks: readonly SessionCheck[]): FindingDraft[] {
2402| 302 return checks.map((check) => {
2403| 303 const fallbackRefs = check.regularOnly?.rowRefs
2404| 304 ?? check.allSessions?.rowRefs
2405| 305 ?? (check.dailyRowRef !== undefined ? [check.dailyRowRef] : check.unknownRowRefs);
2406| 306 return {
2407| 307 category: 'SESSION' as const,
2408| 308 code: check.code,
2409| 309 status: check.conclusion,
2410| 310 severity: severityForStatus(check.conclusion, 'SESSION'),
2411| 311 symbol: check.symbol,
2412| 312 eventDate: check.sessionDate,
2413| 313 hypothesis: sessionHypothesisText(check),
2414| 314 supportingEvidence: ensureEvidence(
2415| 315 check.supportingEvidence, fallbackRefs,
2416| 316 'SESSION.SUPPORTING_EVIDENCE_SCAN', 'The session comparisons yielded no supporting evidence.',
2417| 317 ),
2418| 318 counterEvidence: ensureEvidence(
2419| 319 check.counterEvidence, fallbackRefs,
2420| 320 'SESSION.COUNTER_EVIDENCE_SCAN', 'The available session comparisons yielded no counter-evidence.',
2421| 321 ),
2422| 322 alternatives: ensureStrings(
2423| 323 check.alternatives,
2424| 324 'Session labels in the source data may be wrong; labels are taken as given.',
2425| 325 ),
2426| 326 missingEvidence: ensureStrings(
2427| 327 check.missingEvidence,
2428| 328 'Session labels, timestamps, and the daily bar are complete.',
2429| 329 ),
2430| 330 };
2431| 331 });
2432| 332 }
2433| 334 interface IssueAnchor {
2434| 335 ref: RowRef;
2435| 336 note: string;
2436| 337 symbol?: string;
2437| 338 eventDate?: string;
2438| 339 }
2439| 341 function lookupIssueRow(
2440| 342 input: AuditInput, file: string, row: number,
2441| 343 ): { symbol: string; eventDate: string } | undefined {
2442| 344 const price = input.prices.find((entry) => entry.sourceFile === file && entry.sourceRow === row);
2443| 345 if (price !== undefined) return { symbol: price.symbol, eventDate: price.date };
2444| 346 const action = input.actions.find((entry) => entry.sourceFile === file && entry.sourceRow === row);
2445| 347 if (action !== undefined) return { symbol: action.symbol, eventDate: action.exDate };
2446| 348 const bar = input.intraday.find((entry) => entry.sourceFile === file && entry.sourceRow === row);
2447| 349 if (bar !== undefined) return { symbol: bar.symbol, eventDate: bar.sessionDate };
2448| 350 return undefined;
2449| 351 }
2450| 353 /**
2451| 354 * Anchors a validation issue to a real source row. An issue with a file and
2452| 355 * row points at that row; a file-level issue points at the header row (row
2453| 356 * 1) and says so; an issue with no file points at the header row of the
2454| 357 * manifest's prices file (or the first manifest entry). Row numbers are
2455| 358 * never invented beyond the header row that every CSV has.
2456| 359 */
2457| 360 function anchorIssue(issue: ValidationIssue, input: AuditInput): IssueAnchor {
2458| 361 if (issue.file !== undefined && issue.row !== undefined) {
2459| 362 const located = lookupIssueRow(input, issue.file, issue.row);
2460| 363 return {
2461| 364 ref: { file: issue.file, row: issue.row },
2462| 365 note: 'The issue was reported against this source row.',
2463| 366 symbol: located?.symbol,
2464| 367 eventDate: located?.eventDate,
2465| 368 };
2466| 369 }
2467| 370 if (issue.file !== undefined) {
2468| 371 return {
2469| 372 ref: { file: issue.file, row: 1 },
2470| 373 note: 'This is a file-level issue, so the reference points at the header row (row 1) of the file.',
2471| 374 };
2472| 375 }
2473| 376 const manifestEntry = input.manifest.find((entry) => entry.role === 'prices') ?? input.manifest[0];
2474| 377 const file = manifestEntry?.fileName ?? input.prices[0]?.sourceFile ?? 'prices.csv';
2475| 378 return {
2476| 379 ref: { file, row: 1 },
2477| 380 note:
2478| 381 'The issue named no source file or row, so the reference points at the header row (row 1) '
2479| 382 + `of ${file}; no data row is asserted.`,
2480| 383 };
2481| 384 }
2482| 386 export function validationFindingDrafts(
2483| 387 issues: readonly ValidationIssue[],
2484| 388 input: AuditInput,
2485| 389 ): FindingDraft[] {
2486| 390 return issues.map((issue) => {
2487| 391 const anchor = anchorIssue(issue, input);
2488| 392 const status: AuditStatus = issue.severity === 'ERROR'
2489| 393 ? 'CONFIRMED_INCONSISTENCY'
2490| 394 : 'SUSPECTED_ANOMALY';
2491| 395 const fieldNote = issue.field !== undefined ? ` Field: ${issue.field}.` : '';
2492| 396 const where = anchor.eventDate !== undefined ? ` on ${anchor.eventDate}` : '';
2493| 397 return {
2494| 398 category: 'VALIDATION' as const,
2495| 399 code: issue.code,
2496| 400 status,
2497| 401 severity: severityForStatus(status, 'VALIDATION'),
2498| 402 symbol: anchor.symbol,
2499| 403 eventDate: anchor.eventDate,
2500| 404 hypothesis:
2501| 405 `Validation issue ${issue.code} (${issue.severity}) at ${anchor.ref.file} row ${anchor.ref.row}${where}: `
2502| 406 + issue.message,
2503| 407 supportingEvidence: [{
2504| 408 formulaId: `VALIDATION.${issue.code}`,
2505| 409 observed: issue.message,
2506| 410 rowRefs: [anchor.ref],
2507| 411 explanation: `${anchor.note}${fieldNote}`,
2508| 412 }],
2509| 413 counterEvidence: [{
2510| 414 formulaId: 'VALIDATION.COUNTER_EVIDENCE_SCAN',
2511| 415 observed: 'none',
2512| 416 rowRefs: [anchor.ref],
2513| 417 explanation: 'No counter-evidence was recorded for this validation issue.',
2514| 418 }],
2515| 419 alternatives: [
2516| 420 'The source export may use a different column layout, locale, or unit convention than declared.',
2517| 421 'The file may have been edited, truncated, or merged from multiple exports after creation.',
2518| 422 ],
2519| 423 missingEvidence: [
2520| 424 issue.field !== undefined
2521| 425 ? `A corrected value for field "${issue.field}", or the original unedited export, is needed to clear this issue.`
2522| 426 : 'A corrected source file, or the original unedited export, is needed to clear this issue.',
2523| 427 ],
2524| 428 };
2525| 429 });
2526| 430 }
2527| src/worker/audit.worker.ts
2528| 1 // Single dedicated audit worker (Book §4.1 step 5, Plan T010).
2529| 2 //
2530| 3 // handleAuditRequest holds the testable pipeline; the self.onmessage wiring
2531| 4 // at the bottom only exists inside a real worker scope. Parsing happens
2532| 5 // here (not on the main thread) so the report manifest hashes the untouched
2533| 6 // source bytes and Decimal/bigint values never cross structured-clone.
2534| 7 import { runAudit } from '../core/audit';
2535| 8 import { decimalToString } from '../core/decimal';
2536| 9 import type {
2537| 10 AuditInput,
2538| 11 CorporateAction,
2539| 12 FileParseResult,
2540| 13 IntradayBar,
2541| 14 PriceRow,
2542| 15 ValidationIssue,
2543| 16 } from '../core/types';
2544| 17 import { validateActions, validateIntradayRows, validatePriceRows } from '../core/validate';
2545| 18 import { parseActionsBytes, parseIntradayBytes, parsePricesBytes } from '../io/csv';
2546| 19 import { buildManifestEntry } from '../io/export';
2547| 20 import {
2548| 21 isWorkerRequest,
2549| 22 type TimelineSeries,
2550| 23 type WorkerFilePayload,
2551| 24 type WorkerRequest,
2552| 25 type WorkerResponse,
2553| 26 } from './protocol';
2554| 28 type Post = (response: WorkerResponse) => void;
2555| 30 // requestIds cancelled via a CANCEL message; checked between stages.
2556| 31 const cancelledRequestIds = new Set<string>();
2557| 33 function postCancelled(requestId: string, post: Post): void {
2558| 34 cancelledRequestIds.delete(requestId);
2559| 35 post({ type: 'ERROR', requestId, code: 'CANCELLED', message: 'The audit was cancelled.' });
2560| 36 }
2561| 38 function findFile(files: readonly WorkerFilePayload[], role: WorkerFilePayload['role']): WorkerFilePayload | undefined {
2562| 39 return files.find((file) => file.role === role);
2563| 40 }
2564| 42 function buildTimeline(prices: readonly PriceRow[]): TimelineSeries[] {
2565| 43 const bySymbol = new Map<string, PriceRow[]>();
2566| 44 for (const row of prices) {
2567| 45 const rows = bySymbol.get(row.symbol);
2568| 46 if (rows) rows.push(row);
2569| 47 else bySymbol.set(row.symbol, [row]);
2570| 48 }
2571| 49 return [...bySymbol.entries()]
2572| 50 .sort(([a], [b]) => (a < b ? -1 : a === b ? 0 : 1))
2573| 51 .map(([symbol, rows]) => {
2574| 52 const sorted = [...rows].sort((a, b) => (a.date < b.date ? -1 : a.date === b.date ? 0 : 1));
2575| 53 return {
2576| 54 symbol,
2577| 55 points: sorted.map((row) => ({
2578| 56 date: row.date,
2579| 57 close: decimalToString(row.close),
2580| 58 ...(row.adjClose !== undefined ? { adjClose: decimalToString(row.adjClose) } : {}),
2581| 59 })),
2582| 60 volumes: sorted.map((row) => ({ date: row.date, volume: row.volume.toString() })),
2583| 61 };
2584| 62 });
2585| 63 }
2586| 65 async function runAuditPipeline(
2587| 66 request: Extract<WorkerRequest, { type: 'AUDIT' }>,
2588| 67 post: Post,
2589| 68 ): Promise<void> {
2590| 69 const { requestId, files, mappings, defaultSymbol, config } = request;
2591| 70 const progress = (percent: number, stage: string) => post({ type: 'PROGRESS', requestId, percent, stage });
2592| 71 const isCancelled = () => cancelledRequestIds.has(requestId);
2593| 73 if (isCancelled()) return postCancelled(requestId, post);
2594| 75 const pricesFile = findFile(files, 'prices');
2595| 76 if (!pricesFile) {
2596| 77 post({
2597| 78 type: 'ERROR',
2598| 79 requestId,
2599| 80 code: 'MISSING_PRICES',
2600| 81 message: 'A daily prices CSV is required before an audit can run.',
2601| 82 });
2602| 83 return;
2603| 84 }
2604| 86 progress(10, 'Parsing prices');
2605| 87 const pricesParsed: FileParseResult<PriceRow> = parsePricesBytes(
2606| 88 new Uint8Array(pricesFile.bytes), pricesFile.fileName,
2607| 89 { mapping: mappings?.prices, defaultSymbol },
2608| 90 );
2609| 91 if (isCancelled()) return postCancelled(requestId, post);
2610| 93 progress(25, 'Parsing corporate actions');
2611| 94 const actionsFile = findFile(files, 'actions');
2612| 95 const actionsParsed: FileParseResult<CorporateAction> = actionsFile
2613| 96 ? parseActionsBytes(new Uint8Array(actionsFile.bytes), actionsFile.fileName, {
2614| 97 mapping: mappings?.actions, defaultSymbol,
2615| 98 })
2616| 99 : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0 };
2617| 100 if (isCancelled()) return postCancelled(requestId, post);
2618| 102 progress(40, 'Parsing intraday bars');
2619| 103 const intradayFile = findFile(files, 'intraday');
2620| 104 const intradayParsed: FileParseResult<IntradayBar> = intradayFile
2621| 105 ? parseIntradayBytes(new Uint8Array(intradayFile.bytes), intradayFile.fileName, {
2622| 106 mapping: mappings?.intraday, defaultSymbol,
2623| 107 })
2624| 108 : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0 };
2625| 109 if (isCancelled()) return postCancelled(requestId, post);
2626| 111 progress(55, 'Validating inputs');
2627| 112 const pricesValidated = validatePriceRows(pricesParsed.rows);
2628| 113 const actionsValidated = validateActions(actionsParsed.rows);
2629| 114 const intradayValidated = validateIntradayRows(intradayParsed.rows);
2630| 115 const issues: ValidationIssue[] = [
2631| 116 ...pricesParsed.issues, ...pricesValidated.issues,
2632| 117 ...actionsParsed.issues, ...actionsValidated.issues,
2633| 118 ...intradayParsed.issues, ...intradayValidated.issues,
2634| 119 ];
2635| 120 if (isCancelled()) return postCancelled(requestId, post);
2636| 122 progress(70, 'Building input manifest');
2637| 123 const manifest = [
2638| 124 await buildManifestEntry('prices', pricesFile.fileName, new Uint8Array(pricesFile.bytes), pricesParsed.dataRowCount),
2639| 125 ];
2640| 126 if (actionsFile) {
2641| 127 manifest.push(await buildManifestEntry('actions', actionsFile.fileName, new Uint8Array(actionsFile.bytes), actionsParsed.dataRowCount));
2642| 128 }
2643| 129 if (intradayFile) {
2644| 130 manifest.push(await buildManifestEntry('intraday', intradayFile.fileName, new Uint8Array(intradayFile.bytes), intradayParsed.dataRowCount));
2645| 131 }
2646| 132 if (isCancelled()) return postCancelled(requestId, post);
2647| 134 progress(85, 'Running audit');
2648| 135 const input: AuditInput = {
2649| 136 prices: pricesValidated.rows,
2650| 137 actions: actionsValidated.rows,
2651| 138 intraday: intradayValidated.rows,
2652| 139 manifest,
2653| 140 };
2654| 141 // The worker owns the wall clock; the core stays clock-free (RunAuditOptions).
2655| 142 const report = runAudit(input, config, issues, { createdAt: new Date().toISOString() });
2656| 143 if (isCancelled()) return postCancelled(requestId, post);
2657| 145 progress(95, 'Preparing timeline');
2658| 146 const timeline = buildTimeline(pricesValidated.rows);
2659| 147 cancelledRequestIds.delete(requestId);
2660| 148 post({ type: 'RESULT', requestId, report, timeline });
2661| 149 }
2662| 151 /**
2663| 152 * Handles one worker request. CANCEL records the cancellation and posts
2664| 153 * nothing; the matching AUDIT (in flight or later) observes the flag at the
2665| 154 * next stage boundary and posts ERROR CANCELLED. Any unexpected failure is
2666| 155 * reported as ERROR AUDIT_FAILED instead of escaping to the worker global.
2667| 156 */
2668| 157 export async function handleAuditRequest(request: WorkerRequest, post: Post): Promise<void> {
2669| 158 if (request.type === 'CANCEL') {
2670| 159 cancelledRequestIds.add(request.requestId);
2671| 160 return;
2672| 161 }
2673| 162 try {
2674| 163 await runAuditPipeline(request, post);
2675| 164 } catch (error) {
2676| 165 cancelledRequestIds.delete(request.requestId);
2677| 166 post({
2678| 167 type: 'ERROR',
2679| 168 requestId: request.requestId,
2680| 169 code: 'AUDIT_FAILED',
2681| 170 message: error instanceof Error ? error.message : 'The audit failed unexpectedly.',
2682| 171 });
2683| 172 }
2684| 173 }
2685| 175 // Real-worker wiring only: in Vitest (node) `self` is undefined or lacks the
2686| 176 // worker message surface, so importing this module stays side-effect free.
2687| 177 if (typeof self !== 'undefined' && typeof (self as { postMessage?: unknown }).postMessage === 'function'
2688| 178 && typeof (self as { addEventListener?: unknown }).addEventListener === 'function') {
2689| 179 const scope = self as unknown as {
2690| 180 postMessage: (message: WorkerResponse) => void;
2691| 181 addEventListener: (type: 'message', listener: (event: MessageEvent<unknown>) => void) => void;
2692| 182 };
2693| 183 scope.addEventListener('message', (event) => {
2694| 184 if (!isWorkerRequest(event.data)) {
2695| 185 const requestId = (event.data as { requestId?: unknown } | null)?.requestId;
2696| 186 if (typeof requestId === 'string') {
2697| 187 scope.postMessage({
2698| 188 type: 'ERROR',
2699| 189 requestId,
2700| 190 code: 'INVALID_REQUEST',
2701| 191 message: 'The worker received a malformed audit request.',
2702| 192 });
2703| 193 }
2704| 194 return;
2705| 195 }
2706| 196 void handleAuditRequest(event.data, (response) => scope.postMessage(response));
2707| 197 });
2708| 198 }
2709| src/worker/protocol.ts
2710| 1 // Worker protocol (T010).
2711| 2 //
2712| 3 // Deviation from Plan §4.3: the AUDIT payload carries the original file
2713| 4 // bytes instead of a parsed AuditInput. PriceRow/CorporateAction hold
2714| 5 // Decimal and bigint values, which structured-clone cannot transport
2715| 6 // faithfully (Decimal methods are lost, bigint needs special handling),
2716| 7 // and parsing inside the worker keeps the SHA-256 manifest anchored to the
2717| 8 // untouched source bytes. The RESULT additionally carries a JSON-safe
2718| 9 // timeline projection (decimal values as strings) so the UI can draw the
2719| 10 // price/volume charts without re-parsing on the main thread. AuditReport
2720| 11 // itself is JSON-safe and clones directly.
2721| 12 import {
2722| 13 FILE_ROLES,
2723| 14 validateAuditConfigShape,
2724| 15 validateAuditReportShape,
2725| 16 type AuditConfig,
2726| 17 type AuditReport,
2727| 18 type ColumnMapping,
2728| 19 type FileRole,
2729| 20 } from '../core/types';
2730| 22 export interface WorkerFilePayload {
2731| 23 role: FileRole;
2732| 24 fileName: string;
2733| 25 bytes: ArrayBuffer;
2734| 26 }
2735| 28 export interface TimelinePoint {
2736| 29 /** YYYY-MM-DD */
2737| 30 date: string;
2738| 31 /** Decimal close serialized with decimalToString; the UI converts for drawing only. */
2739| 32 close: string;
2740| 33 adjClose?: string;
2741| 34 }
2742| 36 export interface TimelineVolume {
2743| 37 /** YYYY-MM-DD */
2744| 38 date: string;
2745| 39 /** Non-negative integer volume serialized as a decimal string. */
2746| 40 volume: string;
2747| 41 }
2748| 43 export interface TimelineSeries {
2749| 44 symbol: string;
2750| 45 points: TimelinePoint[];
2751| 46 volumes: TimelineVolume[];
2752| 47 }
2753| 49 export type WorkerRequest =
2754| 50 | {
2755| 51 type: 'AUDIT';
2756| 52 requestId: string;
2757| 53 files: WorkerFilePayload[];
2758| 54 mappings?: Partial<Record<FileRole, ColumnMapping>>;
2759| 55 defaultSymbol?: string;
2760| 56 config: AuditConfig;
2761| 57 }
2762| 58 | { type: 'CANCEL'; requestId: string };
2763| 60 export type WorkerResponse =
2764| 61 | { type: 'PROGRESS'; requestId: string; percent: number; stage: string }
2765| 62 | { type: 'RESULT'; requestId: string; report: AuditReport; timeline: TimelineSeries[] }
2766| 63 | { type: 'ERROR'; requestId: string; code: string; message: string };
2767| 65 function isRecord(value: unknown): value is Record<string, unknown> {
2768| 66 return typeof value === 'object' && value !== null && !Array.isArray(value);
2769| 67 }
2770| 69 function isFileRole(value: unknown): value is FileRole {
2771| 70 return FILE_ROLES.some((role) => role === value);
2772| 71 }
2773| 73 function isWorkerFilePayload(value: unknown): value is WorkerFilePayload {
2774| 74 return isRecord(value)
2775| 75 && isFileRole(value.role)
2776| 76 && typeof value.fileName === 'string'
2777| 77 && value.bytes instanceof ArrayBuffer;
2778| 78 }
2779| 80 function isMappings(value: unknown): boolean {
2780| 81 if (value === undefined) return true;
2781| 82 if (!isRecord(value)) return false;
2782| 83 return Object.entries(value).every(([role, mapping]) => {
2783| 84 if (!isFileRole(role) || !isRecord(mapping)) return false;
2784| 85 return Object.values(mapping).every((header) => typeof header === 'string');
2785| 86 });
2786| 87 }
2787| 89 export function isWorkerRequest(value: unknown): value is WorkerRequest {
2788| 90 if (!isRecord(value) || typeof value.requestId !== 'string') return false;
2789| 91 if (value.type === 'CANCEL') return true;
2790| 92 if (value.type !== 'AUDIT') return false;
2791| 93 return Array.isArray(value.files)
2792| 94 && value.files.every(isWorkerFilePayload)
2793| 95 && isMappings(value.mappings)
2794| 96 && (value.defaultSymbol === undefined || typeof value.defaultSymbol === 'string')
2795| 97 && validateAuditConfigShape(value.config).length === 0;
2796| 98 }
2797| 100 function isTimeline(value: unknown): value is TimelineSeries[] {
2798| 101 if (!Array.isArray(value)) return false;
2799| 102 return value.every((series) => {
2800| 103 if (!isRecord(series) || typeof series.symbol !== 'string') return false;
2801| 104 if (!Array.isArray(series.points) || !Array.isArray(series.volumes)) return false;
2802| 105 const pointsOk = series.points.every((point) => isRecord(point)
2803| 106 && typeof point.date === 'string'
2804| 107 && typeof point.close === 'string'
2805| 108 && (point.adjClose === undefined || typeof point.adjClose === 'string'));
2806| 109 const volumesOk = series.volumes.every((volume) => isRecord(volume)
2807| 110 && typeof volume.date === 'string'
2808| 111 && typeof volume.volume === 'string');
2809| 112 return pointsOk && volumesOk;
2810| 113 });
2811| 114 }
2812| 116 export function isWorkerResponse(value: unknown): value is WorkerResponse {
2813| 117 if (!isRecord(value) || typeof value.requestId !== 'string') return false;
2814| 119 switch (value.type) {
2815| 120 case 'PROGRESS':
2816| 121 return typeof value.percent === 'number' && Number.isFinite(value.percent) && typeof value.stage === 'string';
2817| 122 case 'RESULT':
2818| 123 return validateAuditReportShape(value.report).length === 0 && isTimeline(value.timeline);
2819| 124 case 'ERROR':
2820| 125 return typeof value.code === 'string' && typeof value.message === 'string';
2821| 126 default:
2822| 127 return false;
2823| 128 }
2824| 129 }
2825| 
2826| exec
2827| /bin/bash -lc "git rev-parse --short HEAD; git show HEAD:src/core/evidence.ts | sed -n '159,246p'; wc -l oracle/reference_math.py scripts/verify* tests/{privacy,e2e}/* tests/fixtures/*/expected.json; ls node_modules/.bin | head" in /home/hatch/workspace/p048-establishment-t013
2828|  succeeded in 61ms:
2829| 00e73fc
2830|       counterEvidence: ensureEvidence(
2831|         hypothesis.counterEvidence, fallbackRefs,
2832|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
2833|       ),
2834|       alternatives: ensureStrings(
2835|         hypothesis.alternatives,
2836|         'Market price movement during the window can affect the median ratios.',
2837|       ),
2838|       missingEvidence: ensureStrings(
2839|         hypothesis.missingEvidence,
2840|         'The window and basis declarations are complete.',
2841|       ),
2842|     });
2843|   }
2844| 
2845|   for (const check of checks) {
2846|     if (anchoredRefs.has(refKey(check.actionRef))) continue;
2847|     const fallbackRefs = [check.actionRef];
2848|     drafts.push({
2849|       category: 'SPLIT',
2850|       code: splitCode(check.conclusion),
2851|       status: check.conclusion,
2852|       severity: severityForStatus(check.conclusion, 'SPLIT'),
2853|       symbol: check.symbol,
2854|       eventDate: check.exDate,
2855|       hypothesis: splitCheckHypothesisText(check),
2856|       supportingEvidence: ensureEvidence(
2857|         check.supportingEvidence, fallbackRefs,
2858|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
2859|       ),
2860|       counterEvidence: ensureEvidence(
2861|         check.counterEvidence, fallbackRefs,
2862|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
2863|       ),
2864|       alternatives: ensureStrings(
2865|         check.alternatives,
2866|         'Market price movement during the window can affect the median ratios.',
2867|       ),
2868|       missingEvidence: ensureStrings(
2869|         check.missingEvidence,
2870|         'The window and basis declarations are complete.',
2871|       ),
2872|     });
2873|   }
2874| 
2875|   for (const hypothesis of hypotheses) {
2876|     if (hypothesis.hasActionRecord) continue;
2877|     const fallbackRefs = [...hypothesis.preRowRefs, ...hypothesis.postRowRefs];
2878|     drafts.push({
2879|       category: 'SPLIT',
2880|       code: SPLIT_LIKE_JUMP_NO_RECORD,
2881|       status: hypothesis.conclusion,
2882|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
2883|       symbol: hypothesis.symbol,
2884|       eventDate: hypothesis.eventDate,
2885|       hypothesis: splitNoRecordHypothesisText(hypothesis),
2886|       supportingEvidence: ensureEvidence(
2887|         hypothesis.supportingEvidence, fallbackRefs,
2888|         'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
2889|       ),
2890|       counterEvidence: ensureEvidence(
2891|         hypothesis.counterEvidence, fallbackRefs,
2892|         'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
2893|       ),
2894|       alternatives: ensureStrings(
2895|         hypothesis.alternatives,
2896|         'A genuine market price shock can move the price by a split-like ratio.',
2897|       ),
2898|       missingEvidence: ensureStrings(
2899|         hypothesis.missingEvidence,
2900|         'A corporate action record for the suspected split is missing.',
2901|       ),
2902|     });
2903|   }
2904| 
2905|   return drafts;
2906| }
2907| 
2908| function distributionHypothesisText(check: DistributionCheck): string {
2909|   const total = check.interpretations.find((item) => item.kind === 'TOTAL');
2910|   const observed = check.mObserved !== undefined
2911|     ? `observed Adj Close multiplier ${decimalToString(check.mObserved)}`
2912|     : 'no computable Adj Close multiplier';
2913|   const expected = total?.theoreticalMultiplier !== undefined
2914|     ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
2915|     : '';
2916|   const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
2917|   return (
2918|   278 oracle/reference_math.py
2919|   156 scripts/verify-fixtures.mjs
2920|    58 scripts/verify-privacy.mjs
2921|    67 tests/privacy/network.spec.ts
2922|   109 tests/privacy/perf.spec.ts
2923|    47 tests/privacy/storage.spec.ts
2924|   203 tests/e2e/audit-flow.spec.ts
2925|    79 tests/e2e/helpers.ts
2926|    28 tests/fixtures/AA-01/expected.json
2927|    28 tests/fixtures/AA-02/expected.json
2928|    16 tests/fixtures/AA-03/expected.json
2929|    37 tests/fixtures/AA-04/expected.json
2930|    37 tests/fixtures/AA-05/expected.json
2931|    37 tests/fixtures/AA-06/expected.json
2932|    46 tests/fixtures/AA-07/expected.json
2933|    39 tests/fixtures/AA-08/expected.json
2934|  1265 total
2935| baseline-browser-mapping
2936| browserslist
2937| esbuild
2938| jsesc
2939| json5
2940| nanoid
2941| parser
2942| playwright
2943| playwright-core
2944| rollup
2945| 
2946| exec
2947| /bin/bash -lc 'for f in src/io/*.ts; do echo $f; git show HEAD:$f | awk '"'NF{ sub(/"'^ +/,""); print NR,$0 }'"'; done" in /home/hatch/workspace/p048-establishment-t013
2948|  succeeded in 5ms:
2949| src/io/csv.ts
2950| 1 import Decimal from 'decimal.js';
2951| 2 import Papa from 'papaparse';
2952| 3 import {
2953| 4 ACTION_FIELDS,
2954| 5 ACTION_TYPES,
2955| 6 INTRADAY_FIELDS,
2956| 7 LIMITS,
2957| 8 PRICE_FIELDS,
2958| 9 REQUIRED_PRICE_FIELDS,
2959| 10 SESSION_LABELS,
2960| 11 type ActionField,
2961| 12 type ColumnMapping,
2962| 13 type CorporateAction,
2963| 14 type FileParseResult,
2964| 15 type FileRole,
2965| 16 type IntradayBar,
2966| 17 type IntradayField,
2967| 18 type PriceField,
2968| 19 type PriceRow,
2969| 20 type ValidationIssue,
2970| 21 } from '../core/types';
2971| 23 export const HEADER_ALIASES = {
2972| 24 adjusted_close: 'adj_close',
2973| 25 exdate: 'ex_date',
2974| 26 ticker: 'symbol',
2975| 27 } as const;
2976| 29 const STANDARD_FIELDS = new Set<string>([...PRICE_FIELDS, ...ACTION_FIELDS, ...INTRADAY_FIELDS]);
2977| 30 // symbol is not a required column: like prices/intraday, a defaultSymbol fills it
2978| 31 // when the column is absent, and its absence without one reports MISSING_SYMBOL.
2979| 32 const REQUIRED_ACTION_FIELDS = ['ex_date', 'action_type'] as const;
2980| 33 const REQUIRED_INTRADAY_FIELDS = [
2981| 34 'session_date', 'timestamp', 'session', 'open', 'high', 'low', 'close', 'volume',
2982| 35 ] as const;
2983| 36 const DECIMAL_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;
2984| 37 const INTEGER_PATTERN = /^\d+$/;
2985| 38 const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
2986| 39 const TIMESTAMP_PATTERN = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:\d{2})?$/;
2987| 41 function normalizeHeader(value: string): string {
2988| 42 const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
2989| 43 return Object.hasOwn(HEADER_ALIASES, normalized)
2990| 44 ? HEADER_ALIASES[normalized as keyof typeof HEADER_ALIASES]
2991| 45 : normalized;
2992| 46 }
2993| 48 function describeValue(value: string): string {
2994| 49 return JSON.stringify(value.length > 100 ? value.slice(0, 100) + '…' : value);
2995| 50 }
2996| 52 // PapaParse uses one record separator per file. Normalize separators outside
2997| 53 // quotes while recording physical lines, preserving line endings inside cells.
2998| 54 function scanRecords(text: string): { text: string; startLines: number[] } {
2999| 55 const startLines = [1];
3000| 56 const chunks: string[] = [];
3001| 57 let inQuotes = false;
3002| 58 let line = 1;
3003| 59 let chunkStart = 0;
3004| 61 for (let index = 0; index < text.length; index += 1) {
3005| 62 const char = text[index];
3006| 63 if (char === '"') {
3007| 64 if (inQuotes && text[index + 1] === '"') {
3008| 65 index += 1;
3009| 66 } else {
3010| 67 inQuotes = !inQuotes;
3011| 68 }
3012| 69 }
3013| 70 if (char !== '\r' && char !== '\n') continue;
3014| 72 line += 1;
3015| 73 const crlf = char === '\r' && text[index + 1] === '\n';
3016| 74 if (!inQuotes) {
3017| 75 startLines.push(line);
3018| 76 if (char === '\r') {
3019| 77 chunks.push(text.slice(chunkStart, index), '\n');
3020| 78 chunkStart = index + (crlf ? 2 : 1);
3021| 79 }
3022| 80 }
3023| 81 if (crlf) index += 1;
3024| 82 }
3025| 84 chunks.push(text.slice(chunkStart));
3026| 85 return { text: chunks.join(''), startLines };
3027| 86 }
3028| 88 type MappingOptions<F extends string> = { mapping?: ColumnMapping<F> };
3029| 89 type SymbolOptions<F extends string> = MappingOptions<F> & { defaultSymbol?: string };
3030| 91 interface CsvSchema<F extends string> {
3031| 92 role: FileRole;
3032| 93 fields: readonly F[];
3033| 94 required: readonly F[];
3034| 95 maxRows: number;
3035| 96 }
3036| 98 const PRICE_SCHEMA: CsvSchema<PriceField> = {
3037| 99 role: 'prices', fields: PRICE_FIELDS, required: REQUIRED_PRICE_FIELDS, maxRows: LIMITS.maxPriceRows,
3038| 100 };
3039| 101 const ACTION_SCHEMA: CsvSchema<ActionField> = {
3040| 102 role: 'actions', fields: ACTION_FIELDS, required: REQUIRED_ACTION_FIELDS, maxRows: LIMITS.maxActionRows,
3041| 103 };
3042| 104 const INTRADAY_SCHEMA: CsvSchema<IntradayField> = {
3043| 105 role: 'intraday', fields: INTRADAY_FIELDS, required: REQUIRED_INTRADAY_FIELDS, maxRows: LIMITS.maxIntradayRows,
3044| 106 };
3045| 108 function emptyResult<T>(role: FileRole, fileName: string): FileParseResult<T> {
3046| 109 return { role, fileName, rows: [], issues: [], header: [], dataRowCount: 0 };
3047| 110 }
3048| 112 function fileTooLarge<T>(result: FileParseResult<T>, byteSize: number): FileParseResult<T> {
3049| 113 result.issues.push({
3050| 114 code: 'FILE_TOO_LARGE',
3051| 115 severity: 'ERROR',
3052| 116 file: result.fileName,
3053| 117 message: `The file has ${byteSize} bytes. The limit is ${LIMITS.maxFileBytes} bytes.`,
3054| 118 });
3055| 119 return result;
3056| 120 }
3057| 122 function resolveColumns<F extends string>(
3058| 123 schema: CsvSchema<F>,
3059| 124 header: string[],
3060| 125 options: SymbolOptions<F>,
3061| 126 report: (code: string, message: string, field?: string) => void,
3062| 127 ): Map<string, number> | undefined {
3063| 128 const normalized = header.map(normalizeHeader);
3064| 129 const byHeader = new Map<string, number[]>();
3065| 130 const prefixes = new Set<string>();
3066| 131 for (const [index, name] of normalized.entries()) {
3067| 132 const indices = byHeader.get(name);
3068| 133 if (indices) indices.push(index);
3069| 134 else byHeader.set(name, [index]);
3070| 136 const prefix = /^(.+?)_(adj_close|open|high|low|close|volume)$/.exec(name)?.[1];
3071| 137 if (prefix && !STANDARD_FIELDS.has(name)) prefixes.add(prefix);
3072| 138 }
3073| 139 if (prefixes.size >= 2) {
3074| 140 report('AMBIGUOUS_STRUCTURE', `The header contains multiple price column prefixes, including ${[...prefixes].slice(0, 2).map(describeValue).join(' and ')}.`);
3075| 141 return;
3076| 142 }
3077| 144 const columns = new Map<string, number>();
3078| 145 const claimed = new Map<number, F>();
3079| 146 for (const field of schema.fields) {
3080| 147 const mappedName = options.mapping?.[field];
3081| 148 const indices = byHeader.get(mappedName === undefined ? field : normalizeHeader(mappedName));
3082| 149 if (!indices) {
3083| 150 if (mappedName !== undefined) {
3084| 151 report('MISSING_REQUIRED_COLUMN', `The column ${describeValue(mappedName)} mapped to ${field} is missing.`, field);
3085| 152 } else if (schema.required.includes(field)) {
3086| 153 report('MISSING_REQUIRED_COLUMN', `The required column ${field} is missing.`, field);
3087| 154 } else if (field === 'symbol' && options.defaultSymbol === undefined) {
3088| 155 report('MISSING_SYMBOL', 'A symbol column or a default symbol is required.', field);
3089| 156 }
3090| 157 continue;
3091| 158 }
3092| 160 const [index] = indices;
3093| 161 if (index === undefined || indices.length > 1) {
3094| 162 report('AMBIGUOUS_STRUCTURE', `Multiple columns resolve to ${field}.`, field);
3095| 163 continue;
3096| 164 }
3097| 165 const previousField = claimed.get(index);
3098| 166 if (previousField !== undefined) {
3099| 167 report('AMBIGUOUS_STRUCTURE', `Column ${describeValue(header[index] ?? '')} resolves to both ${previousField} and ${field}.`, field);
3100| 168 continue;
3101| 169 }
3102| 170 columns.set(field, index);
3103| 171 claimed.set(index, field);
3104| 172 }
3105| 173 return columns;
3106| 174 }
3107| 176 function isBlank(cells: string[]): boolean {
3108| 177 return cells.every((cell) => cell.trim() === '');
3109| 178 }
3110| 180 function parseCsv<T, F extends string>(
3111| 181 text: string,
3112| 182 fileName: string,
3113| 183 schema: CsvSchema<F>,
3114| 184 options: SymbolOptions<F>,
3115| 185 readRow: (record: CsvRecord) => T | undefined,
3116| 186 ): FileParseResult<T> {
3117| 187 const result = emptyResult<T>(schema.role, fileName);
3118| 188 const byteSize = new TextEncoder().encode(text).length;
3119| 189 if (byteSize > LIMITS.maxFileBytes) return fileTooLarge(result, byteSize);
3120| 191 const report = (code: string, message: string, field?: string) => {
3121| 192 result.issues.push({ code, message, severity: 'ERROR', file: fileName, field });
3122| 193 };
3123| 194 const content = text.replace(/^\uFEFF/, '');
3124| 195 if (content === '') {
3125| 196 report('EMPTY_FILE', 'The CSV file is empty.');
3126| 197 return result;
3127| 198 }
3128| 200 const scanned = scanRecords(content);
3129| 201 const { data, errors } = Papa.parse<string[]>(scanned.text, {
3130| 202 header: false, skipEmptyLines: false, delimiter: ',', newline: '\n',
3131| 203 });
3132| 204 const [header] = data;
3133| 205 if (!header) {
3134| 206 report('EMPTY_FILE', 'The CSV file is empty.');
3135| 207 return result;
3136| 208 }
3137| 209 if (data.length !== scanned.startLines.length) {
3138| 210 report('PARSE_STRUCTURE_MISMATCH', `CSV parsing found ${data.length} records but the physical line scan found ${scanned.startLines.length}.`);
3139| 211 return result;
3140| 212 }
3141| 214 result.header = header.map((cell) => cell.trim());
3142| 215 let firstDataRecord: string[] | undefined;
3143| 216 for (let index = 1; index < data.length; index += 1) {
3144| 217 const cells = data[index] ?? [];
3145| 218 if (isBlank(cells)) continue;
3146| 219 firstDataRecord ??= cells;
3147| 220 result.dataRowCount += 1;
3148| 221 }
3149| 223 const headerCellCount = firstDataRecord?.filter((cell) => STANDARD_FIELDS.has(normalizeHeader(cell))).length ?? 0;
3150| 224 if (headerCellCount >= 2) {
3151| 225 report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
3152| 226 return result;
3153| 227 }
3154| 228 if (result.dataRowCount > schema.maxRows) {
3155| 229 report('TOO_MANY_ROWS', `The file has ${result.dataRowCount} data rows. The limit is ${schema.maxRows}.`);
3156| 230 return result;
3157| 231 }
3158| 233 const columns = resolveColumns(schema, result.header, options, report);
3159| 234 if (!columns || result.issues.length > 0) return result;
3160| 236 const quoteErrors = new Map<number, string>();
3161| 237 for (const error of errors) {
3162| 238 if (error.row === undefined || error.row === 0) {
3163| 239 result.issues.push({
3164| 240 code: 'INVALID_CSV', severity: 'ERROR', file: fileName,
3165| 241 row: 1, message: error.message,
3166| 242 });
3167| 243 return result;
3168| 244 }
3169| 245 quoteErrors.set(error.row, error.message);
3170| 246 }
3171| 248 const knownIndices = new Set(columns.values());
3172| 249 for (const [index, field] of header.entries()) {
3173| 250 if (!knownIndices.has(index)) {
3174| 251 result.issues.push({
3175| 252 code: 'UNKNOWN_COLUMN', severity: 'WARNING', file: fileName, field,
3176| 253 message: `Ignoring unknown column ${describeValue(field)}.`,
3177| 254 });
3178| 255 }
3179| 256 }
3180| 258 for (const [index, sourceRow] of scanned.startLines.entries()) {
3181| 259 if (index === 0) continue;
3182| 260 const cells = data[index] ?? [];
3183| 261 const quoteError = quoteErrors.get(index);
3184| 262 if (quoteError === undefined && isBlank(cells)) continue;
3185| 263 const record = new CsvRecord(cells, columns, result.issues, fileName, sourceRow, options.defaultSymbol);
3186| 264 if (quoteError !== undefined) {
3187| 265 record.error('INVALID_CSV', quoteError);
3188| 266 continue;
3189| 267 }
3190| 268 if (cells.length !== header.length) {
3191| 269 record.error('RAGGED_ROW', `The row has ${cells.length} cells. The header has ${header.length} columns.`);
3192| 270 continue;
3193| 271 }
3194| 272 const issueCount = result.issues.length;
3195| 273 const row = readRow(record);
3196| 274 if (row !== undefined && result.issues.length === issueCount) result.rows.push(row);
3197| 275 }
3198| 276 return result;
3199| 277 }
3200| 279 class CsvRecord {
3201| 280 constructor(
3202| 281 private cells: string[],
3203| 282 private columns: Map<string, number>,
3204| 283 private issues: ValidationIssue[],
3205| 284 readonly sourceFile: string,
3206| 285 readonly sourceRow: number,
3207| 286 private defaultSymbol?: string,
3208| 287 ) {}
3209| 289 error(code: string, message: string, field?: string): void {
3210| 290 this.issues.push({
3211| 291 code, message, severity: 'ERROR', file: this.sourceFile, row: this.sourceRow, field,
3212| 292 });
3213| 293 }
3214| 295 optional(field: string): string | undefined {
3215| 296 const index = this.columns.get(field);
3216| 297 if (index === undefined) return;
3217| 298 return this.cells[index]?.trim() || undefined;
3218| 299 }
3219| 301 required(field: string): string | undefined {
3220| 302 const value = this.optional(field);
3221| 303 if (value === undefined) this.error('MISSING_VALUE', `The required value for ${field} is missing.`, field);
3222| 304 return value;
3223| 305 }
3224| 307 symbol(): string | undefined {
3225| 308 const symbol = this.columns.has('symbol') ? this.optional('symbol') : this.defaultSymbol;
3226| 309 if (symbol?.trim()) return symbol;
3227| 310 this.error('MISSING_SYMBOL', 'The symbol is missing.', 'symbol');
3228| 311 }
3229| 313 decimal(field: string, required = false): Decimal | undefined {
3230| 314 const value = required ? this.required(field) : this.optional(field);
3231| 315 if (value === undefined) return;
3232| 316 if (DECIMAL_PATTERN.test(value)) {
3233| 317 const decimal = new Decimal(value);
3234| 318 // Decimal can overflow or underflow on an out-of-range exponent.
3235| 319 const underflow = decimal.isZero() && /^[^eE]*[1-9]/.test(value);
3236| 320 if (decimal.isFinite() && !underflow) return decimal;
3237| 321 }
3238| 322 this.error('INVALID_NUMBER', `${field} has an invalid decimal value ${describeValue(value)}.`, field);
3239| 323 }
3240| 325 integer(field: 'volume' | 'split_num' | 'split_den'): bigint | undefined {
3241| 326 const isVolume = field === 'volume';
3242| 327 const value = isVolume ? this.required(field) : this.optional(field);
3243| 328 if (value === undefined) return;
3244| 329 if (INTEGER_PATTERN.test(value)) return BigInt(value);
3245| 330 this.error(
3246| 331 isVolume ? 'INVALID_VOLUME' : 'INVALID_SPLIT_RATIO',
3247| 332 `${field} must contain only digits. Received ${describeValue(value)}.`,
3248| 333 field,
3249| 334 );
3250| 335 }
3251| 337 date(field: string): string | undefined {
3252| 338 const value = this.required(field);
3253| 339 if (value === undefined) return;
3254| 340 if (DATE_PATTERN.test(value)) {
3255| 341 const year = Number(value.slice(0, 4));
3256| 342 const month = Number(value.slice(5, 7));
3257| 343 const day = Number(value.slice(8));
3258| 344 const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
3259| 345 const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
3260| 346 if (day >= 1 && day <= (daysInMonth[month - 1] ?? 0)) return value;
3261| 347 }
3262| 348 this.error('INVALID_DATE', `${field} must be a calendar date in YYYY-MM-DD format. Received ${describeValue(value)}.`, field);
3263| 349 }
3264| 351 label<T extends string>(field: 'action_type' | 'session', labels: readonly T[]): T | undefined {
3265| 352 const isSession = field === 'session';
3266| 353 const value = isSession ? this.optional(field) : this.required(field);
3267| 354 if (value === undefined) {
3268| 355 if (isSession) this.error('SESSION_LABEL_MISSING', 'A session label is required.', field);
3269| 356 return;
3270| 357 }
3271| 358 const normalized = value.toLowerCase();
3272| 359 const label = labels.find((candidate) => candidate === normalized);
3273| 360 if (label !== undefined) return label;
3274| 361 this.error(
3275| 362 isSession ? 'INVALID_SESSION_LABEL' : 'UNKNOWN_ACTION_TYPE',
3276| 363 `${field} has an unrecognized value ${describeValue(value)}.`,
3277| 364 field,
3278| 365 );
3279| 366 }
3280| 368 timestamp(): string | undefined {
3281| 369 const value = this.required('timestamp');
3282| 370 if (value === undefined) return;
3283| 371 const match = TIMESTAMP_PATTERN.exec(value);
3284| 372 if (match && !match[2]) {
3285| 373 this.error('TIMESTAMP_MISSING_OFFSET', `Timestamp ${describeValue(value)} requires a UTC offset.`, 'timestamp');
3286| 374 } else if (!match || Number.isNaN(Date.parse(value))) {
3287| 375 this.error('INVALID_TIMESTAMP', `Timestamp ${describeValue(value)} is invalid.`, 'timestamp');
3288| 376 } else {
3289| 377 return value;
3290| 378 }
3291| 379 }
3292| 381 ohlcv(): Pick<PriceRow, 'open' | 'high' | 'low' | 'close' | 'volume'> | undefined {
3293| 382 const open = this.decimal('open', true);
3294| 383 const high = this.decimal('high', true);
3295| 384 const low = this.decimal('low', true);
3296| 385 const close = this.decimal('close', true);
3297| 386 const volume = this.integer('volume');
3298| 387 if (open && high && low && close && volume !== undefined) return { open, high, low, close, volume };
3299| 388 }
3300| 389 }
3301| 391 export function parsePricesCsv(text: string, fileName: string, options: SymbolOptions<PriceField> = {}): FileParseResult<PriceRow> {
3302| 392 return parseCsv(text, fileName, PRICE_SCHEMA, options, (record) => {
3303| 393 const symbol = record.symbol();
3304| 394 const date = record.date('date');
3305| 395 const ohlcv = record.ohlcv();
3306| 396 const adjClose = record.decimal('adj_close');
3307| 397 if (!symbol || !date || !ohlcv) return;
3308| 398 return {
3309| 399 ...ohlcv, symbol, date, adjClose, currency: record.optional('currency'),
3310| 400 sourceFile: record.sourceFile, sourceRow: record.sourceRow,
3311| 401 };
3312| 402 });
3313| 403 }
3314| 405 export function parseActionsCsv(text: string, fileName: string, options: SymbolOptions<ActionField> = {}): FileParseResult<CorporateAction> {
3315| 406 return parseCsv(text, fileName, ACTION_SCHEMA, options, (record) => {
3316| 407 const symbol = record.symbol();
3317| 408 const exDate = record.date('ex_date');
3318| 409 const actionType = record.label('action_type', ACTION_TYPES);
3319| 410 const cashAmount = record.decimal('cash_amount');
3320| 411 const splitNum = record.integer('split_num');
3321| 412 const splitDen = record.integer('split_den');
3322| 413 if (!symbol || !exDate || !actionType) return;
3323| 414 return {
3324| 415 symbol, exDate, actionType, cashAmount, splitNum, splitDen,
3325| 416 currency: record.optional('currency'), sourceRef: record.optional('source_ref'),
3326| 417 sourceFile: record.sourceFile, sourceRow: record.sourceRow,
3327| 418 };
3328| 419 });
3329| 420 }
3330| 422 export function parseIntradayCsv(text: string, fileName: string, options: SymbolOptions<IntradayField> = {}): FileParseResult<IntradayBar> {
3331| 423 return parseCsv(text, fileName, INTRADAY_SCHEMA, options, (record) => {
3332| 424 const symbol = record.symbol();
3333| 425 const sessionDate = record.date('session_date');
3334| 426 const timestamp = record.timestamp();
3335| 427 const session = record.label('session', SESSION_LABELS);
3336| 428 const ohlcv = record.ohlcv();
3337| 429 if (!symbol || !sessionDate || !timestamp || !session || !ohlcv) return;
3338| 430 return {
3339| 431 ...ohlcv, symbol, sessionDate, timestamp, session,
3340| 432 sourceFile: record.sourceFile, sourceRow: record.sourceRow,
3341| 433 };
3342| 434 });
3343| 435 }
3344| 437 function parseBytes<T>(
3345| 438 bytes: Uint8Array,
3346| 439 fileName: string,
3347| 440 role: FileRole,
3348| 441 parseText: (text: string) => FileParseResult<T>,
3349| 442 ): FileParseResult<T> {
3350| 443 const result = emptyResult<T>(role, fileName);
3351| 444 if (bytes.length > LIMITS.maxFileBytes) return fileTooLarge(result, bytes.length);
3352| 446 let text: string;
3353| 447 try {
3354| 448 text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
3355| 449 } catch {
3356| 450 result.issues.push({
3357| 451 code: 'INVALID_UTF8', severity: 'ERROR', file: fileName,
3358| 452 message: 'The file contains invalid UTF-8 bytes.',
3359| 453 });
3360| 454 return result;
3361| 455 }
3362| 456 return parseText(text);
3363| 457 }
3364| 459 export function parsePricesBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<PriceField>): FileParseResult<PriceRow> {
3365| 460 return parseBytes(bytes, fileName, 'prices', (text) => parsePricesCsv(text, fileName, options));
3366| 461 }
3367| 463 export function parseActionsBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<ActionField>): FileParseResult<CorporateAction> {
3368| 464 return parseBytes(bytes, fileName, 'actions', (text) => parseActionsCsv(text, fileName, options));
3369| 465 }
3370| 467 export function parseIntradayBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<IntradayField>): FileParseResult<IntradayBar> {
3371| 468 return parseBytes(bytes, fileName, 'intraday', (text) => parseIntradayCsv(text, fileName, options));
3372| 469 }
3373| src/io/export.ts
3374| 1 import {
3375| 2 AUDIT_STATUSES,
3376| 3 type AuditFinding,
3377| 4 type AuditReport,
3378| 5 type EvidenceItem,
3379| 6 type FileRole,
3380| 7 type InputManifestEntry,
3381| 8 } from '../core/types';
3382| 10 // T009 owns the report-data half of export: input-file identity (SHA-256
3383| 11 // manifest) and the Book §7.4 JSON serialization. T011 adds the HTML and
3384| 12 // findings-CSV renderers below; serializeReport behavior is unchanged.
3385| 14 /**
3386| 15 * SHA-256 of the original file bytes as lowercase hex, via WebCrypto.
3387| 16 * Missing bytes throw: a hash is never fabricated or placeholder-filled
3388| 17 * (Plan §0.4, T009 failure fallback).
3389| 18 */
3390| 19 export async function sha256Hex(bytes: Uint8Array): Promise<string> {
3391| 20 if (bytes === undefined || bytes === null || !(bytes instanceof Uint8Array)) {
3392| 21 throw new TypeError('sha256Hex requires the original file bytes as a Uint8Array.');
3393| 22 }
3394| 23 const digest = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes));
3395| 24 return [...new Uint8Array(digest)]
3396| 25 .map((byte) => byte.toString(16).padStart(2, '0'))
3397| 26 .join('');
3398| 27 }
3399| 29 /**
3400| 30 * Builds one input-manifest entry. `rowCount` is the number of data rows
3401| 31 * the parser produced for the file (header excluded); `byteSize` and
3402| 32 * `sha256` describe the untouched original bytes.
3403| 33 */
3404| 34 export async function buildManifestEntry(
3405| 35 role: FileRole,
3406| 36 fileName: string,
3407| 37 bytes: Uint8Array,
3408| 38 rowCount: number,
3409| 39 ): Promise<InputManifestEntry> {
3410| 40 if (!Number.isInteger(rowCount) || rowCount < 0) {
3411| 41 throw new RangeError(`rowCount must be a non-negative integer; received ${rowCount}.`);
3412| 42 }
3413| 43 const sha256 = await sha256Hex(bytes);
3414| 44 return { role, fileName, byteSize: bytes.byteLength, rowCount, sha256 };
3415| 45 }
3416| 47 function serializeEvidence(item: EvidenceItem): Record<string, unknown> {
3417| 48 const serialized: Record<string, unknown> = {
3418| 49 formula_id: item.formulaId,
3419| 50 observed: item.observed,
3420| 51 };
3421| 52 if (item.expected !== undefined) serialized.expected = item.expected;
3422| 53 serialized.row_refs = item.rowRefs.map((ref) => ({ file: ref.file, row: ref.row }));
3423| 54 serialized.explanation = item.explanation;
3424| 55 return serialized;
3425| 56 }
3426| 58 function serializeFinding(finding: AuditFinding): Record<string, unknown> {
3427| 59 const serialized: Record<string, unknown> = {
3428| 60 id: finding.id,
3429| 61 category: finding.category,
3430| 62 };
3431| 63 if (finding.code !== undefined) serialized.code = finding.code;
3432| 64 serialized.status = finding.status;
3433| 65 serialized.severity = finding.severity;
3434| 66 if (finding.symbol !== undefined) serialized.symbol = finding.symbol;
3435| 67 if (finding.eventDate !== undefined) serialized.event_date = finding.eventDate;
3436| 68 serialized.hypothesis = finding.hypothesis;
3437| 69 serialized.supporting_evidence = finding.supportingEvidence.map(serializeEvidence);
3438| 70 serialized.counter_evidence = finding.counterEvidence.map(serializeEvidence);
3439| 71 serialized.alternatives = [...finding.alternatives];
3440| 72 serialized.missing_evidence = [...finding.missingEvidence];
3441| 73 return serialized;
3442| 74 }
3443| 76 /**
3444| 77 * Serializes a report to the Book §7.4 `actionaudit.report/v1` JSON shape:
3445| 78 * snake_case keys in a fixed order, optional keys omitted (never null) when
3446| 79 * undefined, and `raw_data_modified` always false. Identical reports
3447| 80 * serialize byte-identically.
3448| 81 */
3449| 82 export function serializeReport(report: AuditReport): string {
3450| 83 const serialized = {
3451| 84 schema_version: report.schemaVersion,
3452| 85 app_version: report.appVersion,
3453| 86 created_at: report.createdAt,
3454| 87 input_manifest: report.inputManifest.map((entry) => ({
3455| 88 role: entry.role,
3456| 89 file_name: entry.fileName,
3457| 90 sha256: entry.sha256,
3458| 91 bytes: entry.byteSize,
3459| 92 rows: entry.rowCount,
3460| 93 })),
3461| 94 config: {
3462| 95 price_basis: report.config.priceBasis,
3463| 96 volume_basis: report.config.volumeBasis,
3464| 97 adj_close_semantics: report.config.adjCloseSemantics,
3465| 98 dividends_field_semantics: report.config.dividendsFieldSemantics,
3466| 99 price_tolerance_pct: report.config.priceTolerancePct,
3467| 100 volume_support_tolerance_pct: report.config.volumeSupportTolerancePct,
3468| 101 session_price_tolerance_pct: report.config.sessionPriceTolerancePct,
3469| 102 session_volume_tolerance_pct: report.config.sessionVolumeTolerancePct,
3470| 103 },
3471| 104 summary: {
3472| 105 consistent: report.summary.CONSISTENT,
3473| 106 suspected_anomaly: report.summary.SUSPECTED_ANOMALY,
3474| 107 confirmed_inconsistency: report.summary.CONFIRMED_INCONSISTENCY,
3475| 108 indeterminate: report.summary.INDETERMINATE,
3476| 109 },
3477| 110 findings: report.findings.map(serializeFinding),
3478| 111 limitations: [...report.limitations],
3479| 112 raw_data_modified: report.rawDataModified,
3480| 113 };
3481| 114 return JSON.stringify(serialized, null, 2);
3482| 115 }
3483| 117 /** Escapes the five HTML-special characters. Every dynamic string in the
3484| 118 *  HTML report passes through here (T011 acceptance: HTML escaping). */
3485| 119 export function escapeHtml(text: string): string {
3486| 120 return text
3487| 121 .replaceAll('&', '&amp;')
3488| 122 .replaceAll('<', '&lt;')
3489| 123 .replaceAll('>', '&gt;')
3490| 124 .replaceAll('"', '&quot;')
3491| 125 .replaceAll("'", '&#39;');
3492| 126 }
3493| 128 const FORMULA_LEAD_CHARS = new Set(['=', '+', '-', '@', '\t', '\r']);
3494| 130 /**
3495| 131 * Spreadsheet formula-injection guard (OWASP): a value whose first
3496| 132 * character is `=`, `+`, `-`, `@`, tab, or CR — or whose first
3497| 133 * non-space/tab character is one of `= + - @` — is prefixed with a
3498| 134 * single quote so spreadsheet apps treat it as text, never a formula.
3499| 135 */
3500| 136 function guardFormulaLead(text: string): string {
3501| 137 if (text.length === 0) return text;
3502| 138 const first = text[0]!;
3503| 139 const stripped = text.replace(/^[ \t]+/, '');
3504| 140 const strippedFirst = stripped[0];
3505| 141 if (FORMULA_LEAD_CHARS.has(first)
3506| 142 || (strippedFirst !== undefined && ['=', '+', '-', '@'].includes(strippedFirst))) {
3507| 143 return `'${text}`;
3508| 144 }
3509| 145 return text;
3510| 146 }
3511| 148 /**
3512| 149 * Encodes one CSV field per RFC 4180 plus the formula-injection guard:
3513| 150 * fields containing a comma, quote, CR, or LF are wrapped in double
3514| 151 * quotes with inner quotes doubled.
3515| 152 */
3516| 153 export function csvField(text: string): string {
3517| 154 const guarded = guardFormulaLead(text);
3518| 155 if (/[",\r\n]/.test(guarded)) {
3519| 156 return `"${guarded.replaceAll('"', '""')}"`;
3520| 157 }
3521| 158 return guarded;
3522| 159 }
3523| 161 function evidenceCsvText(items: EvidenceItem[]): string {
3524| 162 return items.map((item) => {
3525| 163 const rows = item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(';');
3526| 164 const expected = item.expected !== undefined
3527| 165 ? ` expected=${guardFormulaLead(item.expected)}`
3528| 166 : '';
3529| 167 return `${item.formulaId} observed=${guardFormulaLead(item.observed)}${expected} rows=${rows} :: ${item.explanation}`;
3530| 168 }).join(' | ');
3531| 169 }
3532| 171 export const FINDINGS_CSV_HEADER = [
3533| 172 'id', 'category', 'code', 'status', 'severity', 'symbol', 'event_date',
3534| 173 'hypothesis', 'supporting_evidence', 'counter_evidence', 'alternatives',
3535| 174 'missing_evidence',
3536| 175 ] as const;
3537| 177 /**
3538| 178 * Renders findings as RFC 4180 CSV (CRLF line endings). Evidence columns
3539| 179 * use `formulaId observed=… expected=… rows=file:row;file:row ::
3540| 180 * explanation`, items joined by ` | `; alternatives and missing evidence
3541| 181 * are joined by ` | `. Every text field passes the formula-injection
3542| 182 * guard via csvField.
3543| 183 */
3544| 184 export function renderFindingsCsv(report: AuditReport): string {
3545| 185 const lines = [FINDINGS_CSV_HEADER.join(',')];
3546| 186 for (const finding of report.findings) {
3547| 187 const fields = [
3548| 188 finding.id,
3549| 189 finding.category,
3550| 190 finding.code ?? '',
3551| 191 finding.status,
3552| 192 finding.severity,
3553| 193 finding.symbol ?? '',
3554| 194 finding.eventDate ?? '',
3555| 195 finding.hypothesis,
3556| 196 evidenceCsvText(finding.supportingEvidence),
3557| 197 evidenceCsvText(finding.counterEvidence),
3558| 198 finding.alternatives.join(' | '),
3559| 199 finding.missingEvidence.join(' | '),
3560| 200 ];
3561| 201 lines.push(fields.map(csvField).join(','));
3562| 202 }
3563| 203 return `${lines.join('\r\n')}\r\n`;
3564| 204 }
3565| 206 function evidenceHtmlList(title: string, items: EvidenceItem[]): string {
3566| 207 const rendered = items.map((item) => {
3567| 208 const rows = item.rowRefs
3568| 209 .map((ref) => `<li>${escapeHtml(ref.file)}:${ref.row}</li>`)
3569| 210 .join('');
3570| 211 const expected = item.expected !== undefined
3571| 212 ? `<p><strong>Expected:</strong> ${escapeHtml(item.expected)}</p>`
3572| 213 : '';
3573| 214 return `<li><p><code>${escapeHtml(item.formulaId)}</code></p>`
3574| 215 + `<p><strong>Observed:</strong> ${escapeHtml(item.observed)}</p>${expected}`
3575| 216 + `<p><strong>Rows:</strong></p><ul class="row-refs">${rows}</ul>`
3576| 217 + `<p>${escapeHtml(item.explanation)}</p></li>`;
3577| 218 }).join('');
3578| 219 return `<h4>${escapeHtml(title)}</h4><ul class="evidence">${rendered}</ul>`;
3579| 220 }
3580| 222 function stringListHtml(title: string, items: string[]): string {
3581| 223 const rendered = items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
3582| 224 return `<h4>${escapeHtml(title)}</h4><ul>${rendered}</ul>`;
3583| 225 }
3584| 227 function findingHtml(finding: AuditFinding): string {
3585| 228 const meta = [
3586| 229 finding.category,
3587| 230 finding.code ?? '',
3588| 231 finding.symbol ?? '',
3589| 232 finding.eventDate !== undefined ? `event ${finding.eventDate}` : '',
3590| 233 `severity ${finding.severity}`,
3591| 234 ].filter((part) => part !== '').join(' · ');
3592| 235 return `<article class="finding"><h3>${escapeHtml(finding.id)} `
3593| 236 + `<span class="badge badge-${escapeHtml(finding.status.toLowerCase())}">${escapeHtml(finding.status)}</span></h3>`
3594| 237 + `<p class="muted">${escapeHtml(meta)}</p>`
3595| 238 + `<p class="hypothesis">${escapeHtml(finding.hypothesis)}</p>`
3596| 239 + evidenceHtmlList('Supporting evidence', finding.supportingEvidence)
3597| 240 + evidenceHtmlList('Counter-evidence', finding.counterEvidence)
3598| 241 + stringListHtml('Alternative explanations', finding.alternatives)
3599| 242 + stringListHtml('Missing evidence', finding.missingEvidence)
3600| 243 + '</article>';
3601| 244 }
3602| 246 const REPORT_HTML_STYLE = [
3603| 247 'body{font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#172432;background:#f4f6f8;margin:0;padding:2rem 1rem}',
3604| 248 'main{max-width:60rem;margin:0 auto;background:#fff;border:1px solid #d5dce3;border-radius:.75rem;padding:2rem}',
3605| 249 'h1{margin-top:0}h2{border-top:1px solid #d5dce3;padding-top:1.25rem}',
3606| 250 'table{border-collapse:collapse;width:100%;margin:.5rem 0 1rem;font-size:.92rem}',
3607| 251 'th,td{border:1px solid #d5dce3;padding:.4rem .6rem;text-align:left;vertical-align:top;word-break:break-word}',
3608| 252 'th{background:#eef2f6}.muted{color:#55636f}.hash{font-family:monospace;font-size:.8rem;word-break:break-all}',
3609| 253 '.finding{border:1px solid #d5dce3;border-radius:.5rem;padding:1rem 1.25rem;margin:1rem 0}',
3610| 254 '.badge{color:#fff;font-size:.72rem;font-weight:700;padding:.15rem .5rem;border-radius:999px}',
3611| 255 '.badge-consistent{background:#1a7f37}.badge-suspected_anomaly{background:#b45309}',
3612| 256 '.badge-confirmed_inconsistency{background:#b91c1c}.badge-indeterminate{background:#6b7280}',
3613| 257 '.evidence{list-style:none;padding:0}.evidence li{border:1px solid #d5dce3;border-radius:.375rem;padding:.5rem .75rem;margin:.5rem 0}',
3614| 258 '.row-refs{font-family:monospace;font-size:.85rem}footer{color:#55636f;border-top:1px solid #d5dce3;margin-top:2rem;padding-top:1rem}',
3615| 259 ].join('');
3616| 261 /**
3617| 262 * Renders a self-contained, offline HTML report: one file, inline styles,
3618| 263 * no scripts and no external resources, so it opens by double-click with
3619| 264 * no network. Every dynamic string is escaped via escapeHtml. The four
3620| 265 * status counts are shown as counts only; there is no aggregate score.
3621| 266 */
3622| 267 export function renderReportHtml(report: AuditReport): string {
3623| 268 const summaryRows = AUDIT_STATUSES.map((status) => (
3624| 269 `<tr><th>${escapeHtml(status)}</th><td>${report.summary[status]}</td></tr>`
3625| 270 )).join('');
3626| 271 const manifestRows = report.inputManifest.map((entry) => (
3627| 272 `<tr><td>${escapeHtml(entry.role)}</td><td>${escapeHtml(entry.fileName)}</td>`
3628| 273 + `<td>${entry.rowCount}</td><td>${entry.byteSize}</td>`
3629| 274 + `<td class="hash">${escapeHtml(entry.sha256)}</td></tr>`
3630| 275 )).join('');
3631| 276 const configRows = [
3632| 277 ['price_basis', report.config.priceBasis],
3633| 278 ['volume_basis', report.config.volumeBasis],
3634| 279 ['adj_close_semantics', report.config.adjCloseSemantics],
3635| 280 ['dividends_field_semantics', report.config.dividendsFieldSemantics],
3636| 281 ['price_tolerance_pct', String(report.config.priceTolerancePct)],
3637| 282 ['volume_support_tolerance_pct', String(report.config.volumeSupportTolerancePct)],
3638| 283 ['session_price_tolerance_pct', String(report.config.sessionPriceTolerancePct)],
3639| 284 ['session_volume_tolerance_pct', String(report.config.sessionVolumeTolerancePct)],
3640| 285 ].map(([key, value]) => `<tr><th>${escapeHtml(key!)}</th><td>${escapeHtml(value!)}</td></tr>`).join('');
3641| 286 const limitations = report.limitations
3642| 287 .map((item) => `<li>${escapeHtml(item)}</li>`)
3643| 288 .join('');
3644| 289 const findings = report.findings.map(findingHtml).join('');
3645| 291 return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
3646| 292 + `<title>ActionAudit report ${escapeHtml(report.createdAt)}</title>\n`
3647| 293 + `<style>${REPORT_HTML_STYLE}</style>\n</head>\n<body>\n<main>\n`
3648| 294 + '<h1>ActionAudit report</h1>\n'
3649| 295 + `<p>Generated: ${escapeHtml(report.createdAt)}<br>`
3650| 296 + `Schema: ${escapeHtml(report.schemaVersion)}<br>`
3651| 297 + `App version: ${escapeHtml(report.appVersion)}</p>\n`
3652| 298 + '<h2>Summary (counts by status)</h2>\n'
3653| 299 + `<table><thead><tr><th>Status</th><th>Findings</th></tr></thead><tbody>${summaryRows}</tbody></table>\n`
3654| 300 + '<h2>Input manifest</h2>\n'
3655| 301 + '<table><thead><tr><th>Role</th><th>File</th><th>Rows</th><th>Bytes</th><th>SHA-256</th></tr></thead>'
3656| 302 + `<tbody>${manifestRows}</tbody></table>\n`
3657| 303 + '<h2>Audit configuration (declared bases and tolerances)</h2>\n'
3658| 304 + `<table><tbody>${configRows}</tbody></table>\n`
3659| 305 + '<h2>Limitations</h2>\n'
3660| 306 + `<ul>${limitations}</ul>\n`
````

