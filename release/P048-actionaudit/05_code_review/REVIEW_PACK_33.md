## evidence/review/astra_output_round4.txt (part 2/4)
SHA-256: 14b827c6a396280a2ca11bfb625c2b7db64302cedb9d949d5d1aa5ec9404ca65
Bytes: 312702
Lines: 5116
Part: 2/4, lines 1177-2983

````text
1177| d:376:  const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
1178| d:377:  const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
1179| d:422:    || dropped.length > 0;
1180| d:444:  // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
1181| d:467:  const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
1182| d:468:  const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
1183| d:469:  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
1184| d:471:  // Fix-2 N-13: a split record dropped inside the interval leaves the
1185| d:474:  const splitFactorUnknown = droppedSplits.length > 0;
1186| d:485:  // Fix-2 N-15: dropped price rows inside the interval downgrade the
1187| d:487:  const conclusion = droppedPrices.length > 0
1188| d:488:    ? downgradeForDroppedRows(outcome.conclusion)
1189| d:506:      ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
1190| d:507:        + 'the references cite the dropped records, whose amounts are unknown.'
1191| d:593:  if (dropped.length > 0) {
1192| d:595:      formulaId: 'DIST.DROPPED_ACTION',
1193| d:596:      observed: dropped.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
1194| d:597:      rowRefs: droppedCashRefs,
1195| d:599:        `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
1196| d:600:        + 'and bear on this distribution; they were dropped during parsing or validation, '
1197| d:604:  if (droppedSplits.length > 0) {
1198| d:606:      formulaId: 'DIST.DROPPED_SPLIT_ACTION',
1199| d:607:      observed: droppedSplits.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
1200| d:608:      rowRefs: droppedSplitRefs,
1201| d:610:        `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
1202| d:611:        + 'and were dropped during parsing or validation, so the split factor in the observed '
1203| d:615:  if (droppedPrices.length > 0) {
1204| d:617:      formulaId: 'DIST.DROPPED_PRICE_ROW',
1205| d:618:      observed: droppedPrices.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
1206| d:619:      rowRefs: droppedPriceRefs,
1207| d:621:        `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
1208| d:622:        + 'and were dropped during parsing or validation, so the interval endpoints and '
1209| d:690:  if (pricesUnavailableCode !== undefined) {
1210| d:692:      `The prices file is unavailable (${pricesUnavailableCode}); `
1211| d:705:  if (dropped.length > 0) {
1212| d:707:      `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
1213| d:708:      + `and were dropped before the audit (${dropped.map((entry) => entry.code).join(', ')}); `
1214| d:712:  if (droppedSplits.length > 0) {
1215| d:714:      `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
1216| d:715:      + `and were dropped before the audit (${droppedSplits.map((entry) => entry.code).join(', ')}); `
1217| d:719:  if (droppedPrices.length > 0) {
1218| d:721:      `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
1219| d:722:      + `and were dropped before the audit (${droppedPrices.map((entry) => entry.code).join(', ')}); `
1220| d:770:    droppedActionRefs,
1221| d:771:    droppedPriceRefs,
1222| d:800:  droppedActions: readonly DroppedRow[] = [],
1223| d:801:  droppedPrices: readonly DroppedRow[] = [],
1224| d:802:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
1225| d:817:  // reliability contract: dropped action rows must reach every
1226| d:820:  // dropped action row (cash-typed, unrecognized type, or unreliable
1227| d:829:  const isReliableSplit = (entry: DroppedRow): boolean =>
1228| d:832:  const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
1229| d:833:  const splitDropped = droppedActions.filter(isReliableSplit);
1230| d:834:  const droppedByKey = new Map<string, DroppedRow[]>();
1231| d:835:  const unattributable: DroppedRow[] = [];
1232| d:836:  for (const entry of cashDropped) {
1233| d:840:      const list = droppedByKey.get(key) ?? [];
1234| d:842:      droppedByKey.set(key, list);
1235| d:858:  // multiplier, so they share the dropped-row facts of the whole
1236| d:859:  // interval: the cluster's cash-dropped set is the union over its
1237| d:862:  const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1238| d:864:    const union: AffectingDroppedRow[] = [];
1239| d:866:    const add = (entry: DroppedRow, certain: boolean) => {
1240| d:873:      for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
1241| d:878:      if (droppedSymbolExcluded(entry, symbol)) continue;
1242| d:885:  // Fix-2 N-13: a dropped split record whose ex-date falls in
1243| d:887:  const clusterSplitDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1244| d:889:    const affecting: AffectingDroppedRow[] = [];
1245| d:890:    for (const entry of splitDropped) {
1246| d:891:      if (droppedSymbolExcluded(entry, symbol)) continue;
1247| d:900:  // Fix-2 N-15: a dropped price row dated within [prevDate, exRowDate]
1248| d:903:  const clusterPriceDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1249| d:905:    const affecting: AffectingDroppedRow[] = [];
1250| d:906:    for (const entry of droppedPrices) {
1251| d:907:      if (droppedSymbolExcluded(entry, symbol)) continue;
1252| d:939:      clusterCashDropped(cluster), clusterSplitDropped(cluster), clusterPriceDropped(cluster),
1253| d:940:      config, unavailableFiles.prices,
1254| d:967:    // by dropped price rows breaks the cumulative chains (theoretical
1255| d:970:    // dropped-row downgrade), but no cumulative value may silently
1256| d:972:    const chainBroken = representative.droppedPriceRefs.length > 0;
1257| s:4:  affectingCertainty, droppedSymbolExcluded,
1258| s:5:  type AffectingDroppedRow,
1259| s:6:  type AuditConfig, type AuditStatus, type DroppedRow, type EvidenceItem,
1260| s:44:  /** Intraday rows dropped before this check ran (R-04). */
1261| s:45:  droppedBarCount: number;
1262| s:46:  droppedRowRefs: RowRef[];
1263| s:47:  /** Daily price rows dropped for this session date (fix-3 M-03). */
1264| s:48:  droppedDailyCount: number;
1265| s:49:  droppedPriceRefs: RowRef[];
1266| s:198:  droppedAffecting: readonly AffectingDroppedRow[] = [],
1267| s:199:  droppedPricesAffecting: readonly AffectingDroppedRow[] = [],
1268| s:200:  pricesUnavailableCode?: string,
1269| s:202:  const dropped = droppedAffecting.map(({ entry }) => entry);
1270| s:203:  const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
1271| s:216:  const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
1272| s:217:  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
1273| s:226:    || dropped.length > 0
1274| s:227:    // Fix-3 M-03: a dropped daily bar for this session date (for
1275| s:231:    || droppedPrices.length > 0
1276| s:325:  if (dropped.length > 0) {
1277| s:326:    const certain = droppedAffecting.every(({ certain: isCertain }) => isCertain);
1278| s:328:      formulaId: 'SESSION.DROPPED_ROWS',
1279| s:329:      observed: dropped.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
1280| s:330:      rowRefs: droppedRowRefs,
1281| s:332:        ? `${dropped.length} intraday row(s) for this session date were dropped during parsing or `
1282| s:335:        : `${dropped.length} dropped intraday row(s) may belong to this session date `
1283| s:336:          + '(attribution unknown) and were dropped during parsing or validation, so the '
1284| s:340:  if (droppedPrices.length > 0) {
1285| s:341:    const certain = droppedPricesAffecting.every(({ certain: isCertain }) => isCertain);
1286| s:343:      formulaId: 'SESSION.DROPPED_DAILY_BAR',
1287| s:344:      observed: droppedPrices.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
1288| s:345:      rowRefs: droppedPriceRefs,
1289| s:347:        ? `${droppedPrices.length} daily price row(s) for this session date were dropped during `
1290| s:350:        : `${droppedPrices.length} dropped daily price row(s) may belong to this session date `
1291| s:351:          + '(attribution unknown) and were dropped during parsing or validation, so the daily '
1292| s:370:  const fallbackRefs = droppedRowRefs.length > 0
1293| s:371:    ? droppedRowRefs
1294| s:372:    : droppedPriceRefs.length > 0
1295| s:373:      ? droppedPriceRefs
1296| s:394:    missingEvidence.push('A bar timestamp cannot be parsed, so time ordering is unavailable.');
1297| s:399:  if (pricesUnavailableCode !== undefined) {
1298| s:401:      `The prices file is unavailable (${pricesUnavailableCode}); `
1299| s:405:  if (droppedPrices.length > 0) {
1300| s:406:    const certain = droppedPricesAffecting.every(({ certain: isCertain }) => isCertain);
1301| s:408:      ? `${droppedPrices.length} daily price row(s) for this session date were dropped before `
1302| s:409:        + `the audit (${droppedPrices.map((entry) => entry.code).join(', ')}); `
1303| s:411:      : `${droppedPrices.length} dropped daily price row(s) may belong to this session date `
1304| s:412:        + `(attribution unknown) and were dropped before the audit `
1305| s:413:        + `(${droppedPrices.map((entry) => entry.code).join(', ')}); `
1306| s:425:  if (dropped.length > 0) {
1307| s:426:    const certain = droppedAffecting.every(({ certain: isCertain }) => isCertain);
1308| s:428:      ? `${dropped.length} intraday row(s) for this session date were dropped before the audit `
1309| s:429:        + `(${dropped.map((entry) => entry.code).join(', ')}); `
1310| s:430:        + 'their session labels and values are unavailable.'
1311| s:431:      : `${dropped.length} dropped intraday row(s) may belong to this session date `
1312| s:432:        + `(attribution unknown) and were dropped before the audit `
1313| s:433:        + `(${dropped.map((entry) => entry.code).join(', ')}); `
1314| s:434:        + 'their session labels and values are unavailable.');
1315| s:462:    droppedBarCount: dropped.length,
1316| s:463:    droppedRowRefs,
1317| s:464:    droppedDailyCount: droppedPrices.length,
1318| s:465:    droppedPriceRefs,
1319| s:485:  droppedIntraday: readonly DroppedRow[] = [],
1320| s:486:  droppedPrices: readonly DroppedRow[] = [],
1321| s:487:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
1322| s:498:    dropped: AffectingDroppedRow[];
1323| s:503:    const group = groups.get(key) ?? { symbol, sessionDate, bars: [], dropped: [] };
1324| s:509:  // Dropped intraday rows (R-04) are scoped by the fix-3 per-field
1325| s:511:  // attributed to that session day (a day whose bars were all dropped
1326| s:517:  const unattributable: DroppedRow[] = [];
1327| s:518:  for (const entry of droppedIntraday) {
1328| s:521:      groupFor(entry.symbol, entry.sessionDate).dropped.push({ entry, certain: true });
1329| s:528:      if (droppedSymbolExcluded(entry, group.symbol)) continue;
1330| s:530:      group.dropped.push({
1331| s:537:  // Fix-3 M-03: dropped daily bars reach the session check of their
1332| s:539:  // rules as dropped intraday rows. Dropped price rows never create
1333| s:542:  const affectingPricesFor = (group: SessionGroup): AffectingDroppedRow[] => {
1334| s:543:    const affecting: AffectingDroppedRow[] = [];
1335| s:544:    for (const entry of droppedPrices) {
1336| s:545:      if (droppedSymbolExcluded(entry, group.symbol)) continue;
1337| s:563:      group.dropped,
1338| s:565:      unavailableFiles.prices,
1339| a:136:  const unavailableFiles = input.unavailableFiles ?? {};
1340| a:140:        input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
1341| a:141:        unavailableFiles,
1342| a:144:        input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
1343| a:145:        unavailableFiles,
1344| a:150:        input.prices, input.actions, config, input.droppedActions ?? [], input.droppedPrices ?? [],
1345| a:151:        unavailableFiles,
1346| a:156:        input.prices, input.intraday, config, input.droppedIntraday ?? [],
1347| a:157:        input.droppedPrices ?? [], unavailableFiles,
1348| src/worker/audit.worker.ts:12:  DroppedRow,
1349| src/worker/audit.worker.ts:44: * Rows that validation removed from the parsed set, as DroppedRow entries
1350| src/worker/audit.worker.ts:48:function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
1351| src/worker/audit.worker.ts:49:  role: DroppedRow['role'],
1352| src/worker/audit.worker.ts:52:  identity: (row: T) => Partial<DroppedRow>,
1353| src/worker/audit.worker.ts:53:): DroppedRow[] {
1354| src/worker/audit.worker.ts:55:  const dropped: DroppedRow[] = [];
1355| src/worker/audit.worker.ts:61:    dropped.push({
1356| src/worker/audit.worker.ts:65:      code: issue?.code ?? 'VALIDATION_DROPPED',
1357| src/worker/audit.worker.ts:67:      // A validation-dropped row parsed cleanly, so its attribution
1358| src/worker/audit.worker.ts:75:  return dropped;
1359| src/worker/audit.worker.ts:145:    : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
1360| src/worker/audit.worker.ts:154:    : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
1361| src/worker/audit.worker.ts:184:  // unavailableCode, or a validation whole-file limit that emptied a
1362| src/worker/audit.worker.ts:185:  // non-empty parse) is unavailable input, not evidence that records
1363| src/worker/audit.worker.ts:187:  const unavailableCodeOf = <T,>(
1364| src/worker/audit.worker.ts:191:    if (parsed.unavailableCode !== undefined) return parsed.unavailableCode;
1365| src/worker/audit.worker.ts:199:  const unavailableFiles: AuditInput['unavailableFiles'] = {};
1366| src/worker/audit.worker.ts:200:  const pricesUnavailable = unavailableCodeOf(pricesParsed, pricesValidated);
1367| src/worker/audit.worker.ts:201:  if (pricesUnavailable !== undefined) unavailableFiles.prices = pricesUnavailable;
1368| src/worker/audit.worker.ts:203:    const code = unavailableCodeOf(actionsParsed, actionsValidated);
1369| src/worker/audit.worker.ts:204:    if (code !== undefined) unavailableFiles.actions = code;
1370| src/worker/audit.worker.ts:207:    const code = unavailableCodeOf(intradayParsed, intradayValidated);
1371| src/worker/audit.worker.ts:208:    if (code !== undefined) unavailableFiles.intraday = code;
1372| src/worker/audit.worker.ts:215:    droppedIntraday: [
1373| src/worker/audit.worker.ts:216:      ...intradayParsed.droppedRows,
1374| src/worker/audit.worker.ts:217:      ...validationDropped('intraday', intradayParsed.rows, intradayValidated, (row) => ({
1375| src/worker/audit.worker.ts:221:    droppedActions: [
1376| src/worker/audit.worker.ts:222:      ...actionsParsed.droppedRows,
1377| src/worker/audit.worker.ts:223:      ...validationDropped('actions', actionsParsed.rows, actionsValidated, (row) => ({
1378| src/worker/audit.worker.ts:228:    // Fix-2 N-15: dropped price rows reach the split/distribution checks
1379| src/worker/audit.worker.ts:230:    droppedPrices: [
1380| src/worker/audit.worker.ts:231:      ...pricesParsed.droppedRows,
1381| src/worker/audit.worker.ts:232:      ...validationDropped('prices', pricesParsed.rows, pricesValidated, (row) => ({
1382| src/worker/audit.worker.ts:236:    unavailableFiles,
1383| 
1384| exec
1385| /bin/bash -lc "tail -20 /tmp/r4log; head -25 oracle/reference_math.py; grep -nE 'python|execFile' tests/unit/fixture-helpers.ts; nl -ba src/io/csv.ts|sed -n '175,244p;425,445p;550,565p;617,651p;749,766p'; sed -n '52,74p;185,199p' src/worker/audit.worker.ts; grep -nEi 'limit|unavail|no .*record|without .*record' src/core/{audit,evidence}.ts; sed -n '202,259p' src/core/split-audit.ts; grep -nEi 'symbol|date|type|volume' src/core/validate.ts|tail -42; ls node_modules/.bin" in /home/hatch/workspace/p048-establishment-r4
1386|  succeeded in 0ms:
1387|      × AA-02: oracle output equals the hand-derived expected values 131ms
1388|      × AA-03: oracle output equals the hand-derived expected values 188ms
1389|      × AA-04: oracle output equals the hand-derived expected values 194ms
1390|      × AA-05: oracle output equals the hand-derived expected values 208ms
1391|      × AA-06: oracle output equals the hand-derived expected values 186ms
1392|      × AA-07: oracle output equals the hand-derived expected values 220ms
1393|      × AA-08: oracle output equals the hand-derived expected values 192ms
1394|      × is deterministic: repeated oracle runs are byte-identical 208ms
1395|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 301ms
1396|      × orders bars by actual instant across differing UTC offsets 206ms
1397|      × keeps file order for bars sharing the same instant 186ms
1398|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 203ms
1399|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 274ms
1400|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 120ms
1401|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 191ms
1402|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 189ms
1403|      × never confirms a split without an action record (AA-03 guard) 120ms
1404|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 7903ms
1405|    ❯ split-like hypotheses (T006) (10)
1406|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 206ms
1407| """Compute ActionAudit's fixture arithmetic directly from CSV inputs.
1408| 
1409| The oracle mirrors the TypeScript core's mathematical definitions
1410| (including the fix-2 N-09 alignments: anchor merging, INCLUDES
1411| derived ordinary amounts, missing-amount chain breaks, same-day
1412| multi-split windows, undefined-on-empty-window handling, and
1413| nanosecond timestamp ordering) so parity tests compare two
1414| independent implementations of the same definitions.
1415| """
1416| 
1417| import csv
1418| import decimal
1419| import json
1420| import re
1421| import sys
1422| from datetime import datetime
1423| from decimal import Decimal
1424| from pathlib import Path
1425| 
1426| 
1427| decimal.getcontext().prec = 28
1428| ONE = Decimal(1)
1429| ZERO = Decimal(0)
1430| WINDOW_SIZE = 5
1431| SPLIT_TYPES = {"stock_split", "reverse_split"}
1432| 2:import { execFileSync } from 'node:child_process';
1433| 53:  const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encoding: 'utf8' });
1434|    175	      if (text[index] === '"') {
1435|    176	        const segments: string[] = [];
1436|    177	        let segmentStart = index + 1;
1437|    178	        index += 1;
1438|    179	        let closed = false;
1439|    180	        while (index < length) {
1440|    181	          const quote = text.indexOf('"', index);
1441|    182	          if (quote === -1) {
1442|    183	            index = length;
1443|    184	            break;
1444|    185	          }
1445|    186	          line += countPhysicalLines(text, segmentStart, quote);
1446|    187	          if (text[quote + 1] === '"') {
1447|    188	            segments.push(text.slice(segmentStart, quote), '"');
1448|    189	            index = quote + 2;
1449|    190	            segmentStart = index;
1450|    191	            continue;
1451|    192	          }
1452|    193	          segments.push(text.slice(segmentStart, quote));
1453|    194	          index = quote + 1;
1454|    195	          closed = true;
1455|    196	          break;
1456|    197	        }
1457|    198	        if (!closed) {
1458|    199	          line += countPhysicalLines(text, segmentStart, length);
1459|    200	          segments.push(text.slice(segmentStart, length));
1460|    201	          unterminatedFieldIndex = cells.length;
1461|    202	          errors.push({
1462|    203	            code: 'PARSE_UNTERMINATED_QUOTE', message: 'Quoted field unterminated',
1463|    204	            fieldIndex: cells.length,
1464|    205	          });
1465|    206	          // Fix-3 M-02: report every physical line the unterminated
1466|    207	          // field swallowed. The line at EOF counts only when it holds
1467|    208	          // characters; a trailing separator inside the quote leaves an
1468|    209	          // empty final line that is not a swallowed record.
1469|    210	          const lastChar = text[length - 1];
1470|    211	          const lastSwallowedLine = lastChar === '\n' || lastChar === '\r' ? line - 1 : line;
1471|    212	          swallowedLines = [];
1472|    213	          for (let swallowed = startLine + 1; swallowed <= lastSwallowedLine; swallowed += 1) {
1473|    214	            swallowedLines.push(swallowed);
1474|    215	          }
1475|    216	          cells.push(segments.join(''));
1476|    217	          index = length;
1477|    218	        } else {
1478|    219	          const next = text[index];
1479|    220	          if (next === undefined || next === ',' || next === '\r' || next === '\n') {
1480|    221	            cells.push(segments.join(''));
1481|    222	          } else {
1482|    223	            errors.push({
1483|    224	              code: 'INVALID_CSV', message: 'Trailing quote on quoted field is malformed',
1484|    225	              fieldIndex: cells.length,
1485|    226	            });
1486|    227	            let end = index;
1487|    228	            while (end < length && text[end] !== ',' && text[end] !== '\r' && text[end] !== '\n') end += 1;
1488|    229	            segments.push(text.slice(index, end));
1489|    230	            cells.push(segments.join(''));
1490|    231	            index = end;
1491|    232	          }
1492|    233	        }
1493|    234	      } else {
1494|    235	        let end = length;
1495|    236	        const comma = text.indexOf(',', index);
1496|    237	        if (comma !== -1 && comma < end) end = comma;
1497|    238	        const lf = text.indexOf('\n', index);
1498|    239	        if (lf !== -1 && lf < end) end = lf;
1499|    240	        const cr = text.indexOf('\r', index);
1500|    241	        if (cr !== -1 && cr < end) end = cr;
1501|    242	        cells.push(text.slice(index, end));
1502|    243	        index = end;
1503|    244	      }
1504|    425	
1505|    426	  const records = tokenizeCsv(content);
1506|    427	  const [headerRecord] = records;
1507|    428	  if (!headerRecord) {
1508|    429	    report('EMPTY_FILE', 'The CSV file is empty.');
1509|    430	    result.unavailableCode = 'EMPTY_FILE';
1510|    431	    return result;
1511|    432	  }
1512|    433	  if (headerRecord.errors.length > 0) {
1513|    434	    const primary = primaryTokenizerError(headerRecord);
1514|    435	    result.issues.push({
1515|    436	      code: primary.code, severity: 'ERROR', file: fileName,
1516|    437	      row: 1, message: primary.message,
1517|    438	    });
1518|    439	    result.unavailableCode = primary.code;
1519|    440	    return result;
1520|    441	  }
1521|    442	  const header = headerRecord.cells;
1522|    443	
1523|    444	  result.header = header.map((cell) => cell.trim());
1524|    445	  // Fix-3 M-07: counting and per-row processing share one ignorable
1525|    550	      reliableSymbol = true;
1526|    551	    }
1527|    552	    const dateField = schema.role === 'prices' ? 'date'
1528|    553	      : schema.role === 'intraday' ? 'session_date' : 'ex_date';
1529|    554	    const dateValue = rawDate(cells, dateField);
1530|    555	    const reliableDate = fieldClean(dateField) && dateValue !== undefined;
1531|    556	    const actionTypeValue = schema.role === 'actions'
1532|    557	      ? rawValue(cells, 'action_type')?.toLowerCase()
1533|    558	      : undefined;
1534|    559	    const reliableActionType = schema.role === 'actions'
1535|    560	      && fieldClean('action_type') && actionTypeValue !== undefined;
1536|    561	    result.droppedRows.push({
1537|    562	      role: schema.role,
1538|    563	      file: fileName,
1539|    564	      row: sourceRow,
1540|    565	      code,
1541|    617	class CsvRecord {
1542|    618	  constructor(
1543|    619	    private cells: string[],
1544|    620	    private columns: Map<string, number>,
1545|    621	    private issues: ValidationIssue[],
1546|    622	    readonly sourceFile: string,
1547|    623	    readonly sourceRow: number,
1548|    624	    private defaultSymbol?: string,
1549|    625	  ) {}
1550|    626	
1551|    627	  error(code: string, message: string, field?: string): void {
1552|    628	    this.issues.push({
1553|    629	      code, message, severity: 'ERROR', file: this.sourceFile, row: this.sourceRow, field,
1554|    630	    });
1555|    631	  }
1556|    632	
1557|    633	  optional(field: string): string | undefined {
1558|    634	    const index = this.columns.get(field);
1559|    635	    if (index === undefined) return;
1560|    636	    return this.cells[index]?.trim() || undefined;
1561|    637	  }
1562|    638	
1563|    639	  required(field: string): string | undefined {
1564|    640	    const value = this.optional(field);
1565|    641	    if (value === undefined) this.error('MISSING_VALUE', `The required value for ${field} is missing.`, field);
1566|    642	    return value;
1567|    643	  }
1568|    644	
1569|    645	  symbol(): string | undefined {
1570|    646	    const symbol = this.columns.has('symbol') ? this.optional('symbol') : this.defaultSymbol;
1571|    647	    if (symbol?.trim()) return symbol;
1572|    648	    this.error('MISSING_SYMBOL', 'The symbol is missing.', 'symbol');
1573|    649	  }
1574|    650	
1575|    651	  decimal(field: string, required = false): Decimal | undefined {
1576|    749	
1577|    750	export function parseActionsCsv(text: string, fileName: string, options: SymbolOptions<ActionField> = {}): FileParseResult<CorporateAction> {
1578|    751	  return parseCsv(text, fileName, ACTION_SCHEMA, options, (record) => {
1579|    752	    const symbol = record.symbol();
1580|    753	    const exDate = record.date('ex_date');
1581|    754	    const actionType = record.label('action_type', ACTION_TYPES);
1582|    755	    const cashAmount = record.decimal('cash_amount');
1583|    756	    const splitNum = record.integer('split_num');
1584|    757	    const splitDen = record.integer('split_den');
1585|    758	    if (!symbol || !exDate || !actionType) return;
1586|    759	    return {
1587|    760	      symbol, exDate, actionType, cashAmount, splitNum, splitDen,
1588|    761	      currency: record.optional('currency'), sourceRef: record.optional('source_ref'),
1589|    762	      sourceFile: record.sourceFile, sourceRow: record.sourceRow,
1590|    763	    };
1591|    764	  });
1592|    765	}
1593|    766	
1594|   identity: (row: T) => Partial<DroppedRow>,
1595| ): DroppedRow[] {
1596|   const kept = new Set(validated.rows.map((row) => row.sourceRow));
1597|   const dropped: DroppedRow[] = [];
1598|   for (const row of parsed) {
1599|     if (kept.has(row.sourceRow)) continue;
1600|     const issue = validated.issues.find(
1601|       (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
1602|     ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
1603|     dropped.push({
1604|       role,
1605|       file: row.sourceFile,
1606|       row: row.sourceRow,
1607|       code: issue?.code ?? 'VALIDATION_DROPPED',
1608|       symbol: row.symbol,
1609|       // A validation-dropped row parsed cleanly, so its attribution
1610|       // fields are reliable by construction (fix-3 contract).
1611|       reliableSymbol: true,
1612|       reliableDate: true,
1613|       reliableActionType: role === 'actions',
1614|       ...identity(row),
1615|     });
1616|   }
1617|   // non-empty parse) is unavailable input, not evidence that records
1618|   // do not exist; the checks state this instead of asserting absence.
1619|   const unavailableCodeOf = <T,>(
1620|     parsed: FileParseResult<T>,
1621|     validated: { rows: T[]; issues: ValidationIssue[] },
1622|   ): string | undefined => {
1623|     if (parsed.unavailableCode !== undefined) return parsed.unavailableCode;
1624|     if (validated.rows.length === 0 && parsed.rows.length > 0) {
1625|       return validated.issues.find(
1626|         (issue) => issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS',
1627|       )?.code;
1628|     }
1629|     return undefined;
1630|   };
1631|   const unavailableFiles: AuditInput['unavailableFiles'] = {};
1632| src/core/audit.ts:87:function staticLimitations(): string[] {
1633| src/core/audit.ts:98:function errorFileLimitations(issues: readonly ValidationIssue[]): string[] {
1634| src/core/audit.ts:106:  const limitations = [...files].sort(compareText).map((file) =>
1635| src/core/audit.ts:110:    limitations.push(
1636| src/core/audit.ts:114:  return limitations;
1637| src/core/audit.ts:136:  const unavailableFiles = input.unavailableFiles ?? {};
1638| src/core/audit.ts:141:        unavailableFiles,
1639| src/core/audit.ts:145:        unavailableFiles,
1640| src/core/audit.ts:151:        unavailableFiles,
1641| src/core/audit.ts:157:        input.droppedPrices ?? [], unavailableFiles,
1642| src/core/audit.ts:175:    limitations: [...staticLimitations(), ...errorFileLimitations(issues)],
1643| src/core/evidence.ts:25:/** Finding code for a split-like jump with no corporate action record. */
1644| src/core/evidence.ts:104:    : 'unavailable';
1645| src/core/evidence.ts:119:  // Fix-3 M-04: an unavailable actions file supports only "no usable
1646| src/core/evidence.ts:120:  // record", never the assertion that no record exists.
1647| src/core/evidence.ts:121:  const recordNote = hypothesis.actionsUnavailableCode !== undefined
1648| src/core/evidence.ts:122:    ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
1649| src/core/evidence.ts:123:    : 'with no split action record.';
1650| src/core/evidence.ts:139: * no anchoring hypothesis stand alone, and record-less hypotheses are
1651| src/core/evidence.ts:506:        explanation: 'No counter-evidence was recorded for this validation issue.',
1652| function windowCoversDate(
1653|   pre: readonly PriceRow[],
1654|   post: readonly PriceRow[],
1655|   date: string,
1656|   lowerInclusive?: string,
1657|   upperExclusive?: string,
1658| ): boolean {
1659|   if (lowerInclusive !== undefined && date < lowerInclusive) return false;
1660|   if (upperExclusive !== undefined && date >= upperExclusive) return false;
1661|   if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
1662|   if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
1663|   return true;
1664| }
1665| 
1666| /**
1667|  * Dropped rows bearing on one split window (fix-2, scoped by the
1668|  * fix-3 per-field reliability contract): price rows dated inside the
1669|  * window (N-15), dropped split records whose ex-date the window
1670|  * covers (N-13), and dropped action rows of unrecognized or
1671|  * unreliable type (N-14 — possibly splits; the window-coverage test
1672|  * includes the same-exDate case). Reliably-known cash rows cannot
1673|  * affect a split factor and are excluded. Scoping uses reliable
1674|  * fields only: a reliable symbol different from the check's excludes
1675|  * the row, a reliable date outside the window excludes it, and an
1676|  * unreliable field is treated as unknown (the row may belong to the
1677|  * window). Each result records whether attribution to this window is
1678|  * certain, for evidence wording (fix-3 ruling 5).
1679|  */
1680| function affectingDroppedRows(
1681|   symbol: string,
1682|   pre: readonly PriceRow[],
1683|   post: readonly PriceRow[],
1684|   bounds: WindowBounds,
1685|   droppedPrices: readonly DroppedRow[],
1686|   droppedActions: readonly DroppedRow[],
1687| ): AffectingDroppedRow[] {
1688|   const affecting: AffectingDroppedRow[] = [];
1689|   for (const entry of droppedPrices) {
1690|     if (droppedSymbolExcluded(entry, symbol)) continue;
1691|     const inScope = entry.reliableDate && entry.date !== undefined
1692|       ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
1693|       : undefined;
1694|     if (inScope === false) continue;
1695|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1696|   }
1697|   for (const entry of droppedActions) {
1698|     // Reliably-known cash rows cannot affect a split factor; split
1699|     // records and rows whose type is unrecognized or unreliable
1700|     // (possibly splits) can.
1701|     if (entry.reliableActionType && entry.actionType !== undefined
1702|       && CASH_ACTION_TYPES.has(entry.actionType)) continue;
1703|     if (droppedSymbolExcluded(entry, symbol)) continue;
1704|     const inScope = entry.reliableDate && entry.exDate !== undefined
1705|       ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
1706|       : undefined;
1707|     if (inScope === false) continue;
1708|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1709|   }
1710| 1:import { LIMITS, type CorporateAction, type IntradayBar, type PriceRow, type ValidationIssue } from './types';
1711| 8:type SourceRow = Pick<PriceRow, 'sourceFile' | 'sourceRow'>;
1712| 9:type OhlcRow = Pick<PriceRow, 'open' | 'high' | 'low' | 'close' | 'sourceFile' | 'sourceRow'>;
1713| 25:function validateOhlc(row: OhlcRow, issues: ValidationIssue[]): void {
1714| 41:export function validatePriceRows(rows: PriceRow[]): ValidationResult<PriceRow> {
1715| 46:  const symbolCount = new Set(rows.map((row) => row.symbol)).size;
1716| 47:  if (symbolCount > LIMITS.maxSymbols) {
1717| 48:    return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
1718| 51:  const datesBySymbol = new Map<string, Set<string>>();
1719| 58:    const { symbol, date, currency, adjClose } = row;
1720| 60:    validateOhlc(row, issues);
1721| 61:    // The CSV parser already rejects negative volume, but validation must also
1722| 63:    if (row.volume < 0n) {
1723| 64:      issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
1724| 70:    // R-24: an invalid row must not occupy the (symbol, date) dedupe key
1725| 71:    // or the symbol's currency slot — the first *valid* row wins, and a
1726| 75:      const dates = datesBySymbol.get(symbol);
1727| 76:      if (dates?.has(date)) {
1728| 77:        issues.push(rowIssue(row, 'DUPLICATE_SYMBOL_DATE', `Duplicate price row for ${JSON.stringify(symbol)} on ${date}.`));
1729| 80:          const expected = currencies.get(symbol);
1730| 84:              `Currency ${JSON.stringify(currency)} conflicts with ${JSON.stringify(expected)} for ${JSON.stringify(symbol)}.`,
1731| 90:          if (dates) dates.add(date);
1732| 91:          else datesBySymbol.set(symbol, new Set([date]));
1733| 92:          if (currency !== undefined && !currencies.has(symbol)) currencies.set(symbol, currency);
1734| 103:export function validateActions(rows: CorporateAction[]): ValidationResult<CorporateAction> {
1735| 111:    const { actionType, splitNum, splitDen, cashAmount } = row;
1736| 113:    if (actionType === 'stock_split' || actionType === 'reverse_split') {
1737| 115:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_num.`, 'split_num'));
1738| 118:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_den.`, 'split_den'));
1739| 121:        const validDirection = actionType === 'stock_split' ? splitNum > splitDen : splitNum < splitDen;
1740| 123:          issues.push(rowIssue(row, 'INVALID_SPLIT_RATIO', `The ratio ${splitNum}:${splitDen} is invalid for ${actionType}.`));
1741| 128:          row, 'UNEXPECTED_FIELD', `Unexpected cash_amount ${cashAmount} on a ${actionType} row.`,
1742| 134:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires cash_amount.`, 'cash_amount'));
1743| 141:          row, 'UNEXPECTED_FIELD', `Unexpected split_num ${splitNum} on a ${actionType} row.`,
1744| 147:          row, 'UNEXPECTED_FIELD', `Unexpected split_den ${splitDen} on a ${actionType} row.`,
1745| 159:export function validateIntradayRows(rows: IntradayBar[]): ValidationResult<IntradayBar> {
1746| 168:    validateOhlc(row, issues);
1747| 169:    if (row.volume < 0n) {
1748| 170:      issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
1749| baseline-browser-mapping
1750| browserslist
1751| esbuild
1752| jsesc
1753| json5
1754| nanoid
1755| parser
1756| playwright
1757| playwright-core
1758| rollup
1759| semver
1760| tsc
1761| tsserver
1762| update-browserslist-db
1763| vite
1764| vitest
1765| why-is-node-running
1766| 
1767|  exited 1 in 19724ms:
1768| exec
1769| /bin/bash -lc "tail -16 /tmp/r4log; sed -n '98,115p' src/core/audit.ts; sed -n '829,855p;875,916p' src/core/distribution-audit.ts; grep -nE 'maxSymbols|affectingCertainty' src/core/types.ts; grep -nE 'it\\(|expect\\(|1000|handleAudit' tests/unit/{audit,split-hypothesis}.test.ts|grep -E 'audit.test|1000|handleAudit|detected'; which python3; python3 --version; grep -n 'import.meta\\|APP_VERSION' src/worker/audit.worker.ts; grep -nE 'quote|引号|空白' docs/DATA_DICTIONARY.md" in /home/hatch/workspace/p048-establishment-r4
1770|  succeeded in 0ms:
1771|      54|   return JSON.parse(stdout) as Record<string, unknown>;
1772|      55| }
1773|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
1774|  ❯ tests/unit/split-hypothesis.test.ts:90:20
1775| 
1776| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯
1777| 
1778| 
1779|  Test Files  4 failed | 29 passed (33)
1780|       Tests  23 failed | 278 passed (301)
1781|    Start at  05:10:47
1782|    Duration  18.70s (tests 78%, import 10%, transform 10%, worker 2%)
1783| 
1784|     Isolate  33 workers spawned · ~595ms startup each (spawn + environment, per file)
1785|              at least ~5.95s faster with isolate: false — reuses workers across files instead of one per file
1786| 
1787| function errorFileLimitations(issues: readonly ValidationIssue[]): string[] {
1788|   const files = new Set<string>();
1789|   let unnamed = false;
1790|   for (const issue of issues) {
1791|     if (issue.severity !== 'ERROR') continue;
1792|     if (issue.file !== undefined) files.add(issue.file);
1793|     else unnamed = true;
1794|   }
1795|   const limitations = [...files].sort(compareText).map((file) =>
1796|     `File ${file} had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.`,
1797|   );
1798|   if (unnamed) {
1799|     limitations.push(
1800|       'At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.',
1801|     );
1802|   }
1803|   return limitations;
1804| }
1805|   const isReliableSplit = (entry: DroppedRow): boolean =>
1806|     entry.reliableActionType && entry.actionType !== undefined
1807|     && SPLIT_ACTION_TYPES.has(entry.actionType);
1808|   const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
1809|   const splitDropped = droppedActions.filter(isReliableSplit);
1810|   const droppedByKey = new Map<string, DroppedRow[]>();
1811|   const unattributable: DroppedRow[] = [];
1812|   for (const entry of cashDropped) {
1813|     if (entry.reliableSymbol && entry.symbol !== undefined
1814|       && entry.reliableDate && entry.exDate !== undefined) {
1815|       const key = `${entry.symbol}\u0000${entry.exDate}`;
1816|       const list = droppedByKey.get(key) ?? [];
1817|       list.push(entry);
1818|       droppedByKey.set(key, list);
1819|       if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
1820|         groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
1821|       }
1822|     } else {
1823|       unattributable.push(entry);
1824|     }
1825|   }
1826|   groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1827| 
1828|   /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
1829|   const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
1830|     (cluster.prevRow === undefined || date > cluster.prevRow.date)
1831|     && (cluster.exRow === undefined || date <= cluster.exRow.date);
1832|       }
1833|     }
1834|     for (const entry of unattributable) {
1835|       if (droppedSymbolExcluded(entry, symbol)) continue;
1836|       if (entry.reliableDate && entry.exDate !== undefined
1837|         && !cashDateInInterval(cluster, entry.exDate)) continue;
1838|       add(entry, false);
1839|     }
1840|     return union;
1841|   };
1842|   // Fix-2 N-13: a dropped split record whose ex-date falls in
1843|   // (prevDate, exRowDate] leaves the interval's split factor unknown.
1844|   const clusterSplitDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1845|     const symbol = cluster.groups[0]!.symbol;
1846|     const affecting: AffectingDroppedRow[] = [];
1847|     for (const entry of splitDropped) {
1848|       if (droppedSymbolExcluded(entry, symbol)) continue;
1849|       const inScope = entry.reliableDate && entry.exDate !== undefined
1850|         ? cashDateInInterval(cluster, entry.exDate)
1851|         : undefined;
1852|       if (inScope === false) continue;
1853|       affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1854|     }
1855|     return affecting;
1856|   };
1857|   // Fix-2 N-15: a dropped price row dated within [prevDate, exRowDate]
1858|   // could have been an interval endpoint (or displaced one), so the
1859|   // interval input is incomplete.
1860|   const clusterPriceDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1861|     const symbol = cluster.groups[0]!.symbol;
1862|     const affecting: AffectingDroppedRow[] = [];
1863|     for (const entry of droppedPrices) {
1864|       if (droppedSymbolExcluded(entry, symbol)) continue;
1865|       const inScope = entry.reliableDate && entry.date !== undefined
1866|         ? (cluster.prevRow === undefined || entry.date >= cluster.prevRow.date)
1867|           && (cluster.exRow === undefined || entry.date <= cluster.exRow.date)
1868|         : undefined;
1869|       if (inScope === false) continue;
1870|       affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1871|     }
1872|     return affecting;
1873|   };
1874| 111:  maxSymbols: 20,
1875| 283:export function affectingCertainty(
1876| tests/unit/audit.test.ts:69:  return runAudit(input, { ...config, ...configOverride }, issues, { createdAt: CREATED_AT });
1877| tests/unit/audit.test.ts:91:    expect(validateAuditReportShape(report)).toEqual([]);
1878| tests/unit/audit.test.ts:92:    expect(report.rawDataModified).toBe(false);
1879| tests/unit/audit.test.ts:93:    expect(report.appVersion).toBe(APP_VERSION);
1880| tests/unit/audit.test.ts:94:    expect(report.createdAt).toBe(CREATED_AT);
1881| tests/unit/audit.test.ts:97:    expect(summaryTotal).toBe(report.findings.length);
1882| tests/unit/audit.test.ts:98:    expect(report.findings.length).toBeGreaterThan(0);
1883| tests/unit/audit.test.ts:101:      expect(finding.supportingEvidence.length).toBeGreaterThan(0);
1884| tests/unit/audit.test.ts:102:      expect(finding.counterEvidence.length).toBeGreaterThan(0);
1885| tests/unit/audit.test.ts:103:      expect(finding.alternatives.length).toBeGreaterThan(0);
1886| tests/unit/audit.test.ts:104:      expect(finding.missingEvidence.length).toBeGreaterThan(0);
1887| tests/unit/audit.test.ts:106:        expect(evidence.rowRefs.length).toBeGreaterThan(0);
1888| tests/unit/audit.test.ts:107:        expect(evidence.formulaId.length).toBeGreaterThan(0);
1889| tests/unit/audit.test.ts:109:      expect(finding.severity).toBe(severityForStatus(finding.status, finding.category));
1890| tests/unit/audit.test.ts:115:    expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
1891| tests/unit/audit.test.ts:118:    expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
1892| tests/unit/audit.test.ts:121:    expect(
1893| tests/unit/audit.test.ts:126:    expect(ids).toEqual(ids.map((_, index) => `F-${String(index + 1).padStart(4, '0')}`));
1894| tests/unit/audit.test.ts:129:  it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
1895| tests/unit/audit.test.ts:132:    expect(splits.length).toBeGreaterThan(0);
1896| tests/unit/audit.test.ts:133:    expect(splits.some((finding) => finding.status === 'CONFIRMED_INCONSISTENCY')).toBe(false);
1897| tests/unit/audit.test.ts:134:    expect(splits[0]?.code).toBe('SPLIT_LIKE_JUMP_NO_RECORD');
1898| tests/unit/audit.test.ts:137:  it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
1899| tests/unit/audit.test.ts:140:    expect(distributions.length).toBeGreaterThan(0);
1900| tests/unit/audit.test.ts:141:    expect(distributions.some((finding) => finding.status === 'CONSISTENT')).toBe(false);
1901| tests/unit/audit.test.ts:144:  it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
1902| tests/unit/audit.test.ts:147:    expect(sessions.length).toBeGreaterThan(0);
1903| tests/unit/audit.test.ts:148:    expect(sessions.some((finding) => finding.status === 'CONSISTENT')).toBe(false);
1904| tests/unit/audit.test.ts:151:  it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
1905| tests/unit/audit.test.ts:154:    expect(splits).toHaveLength(1);
1906| tests/unit/audit.test.ts:155:    expect(splits[0]?.status).toBe('CONSISTENT');
1907| tests/unit/audit.test.ts:156:    expect(splits[0]?.symbol).toBe('SYNTH');
1908| tests/unit/audit.test.ts:157:    expect(splits[0]?.eventDate).toBe('2026-03-09');
1909| tests/unit/audit.test.ts:160:  it('a recorded split with no price jump yields exactly one CONFIRMED split finding', async () => {
1910| tests/unit/audit.test.ts:163:      'SYNTH,2026-03-04,100,100,100,100,100,1000000,USD',
1911| tests/unit/audit.test.ts:164:      'SYNTH,2026-03-05,100,100,100,100,100,1000000,USD',
1912| tests/unit/audit.test.ts:165:      'SYNTH,2026-03-06,100,100,100,100,100,1000000,USD',
1913| tests/unit/audit.test.ts:166:      'SYNTH,2026-03-09,100,100,100,100,100,1000000,USD',
1914| tests/unit/audit.test.ts:167:      'SYNTH,2026-03-10,100,100,100,100,100,1000000,USD',
1915| tests/unit/audit.test.ts:168:      'SYNTH,2026-03-11,100,100,100,100,100,1000000,USD',
1916| tests/unit/audit.test.ts:188:    const report = runAudit(input, config, [], { createdAt: CREATED_AT });
1917| tests/unit/audit.test.ts:190:    expect(splits).toHaveLength(1);
1918| tests/unit/audit.test.ts:191:    expect(splits[0]?.status).toBe('CONFIRMED_INCONSISTENCY');
1919| tests/unit/audit.test.ts:192:    expect(splits[0]?.code).toBe('SPLIT_FACTOR_MISMATCH');
1920| tests/unit/audit.test.ts:193:    expect(validateAuditReportShape(report)).toEqual([]);
1921| tests/unit/audit.test.ts:198:  it('serializes byte-identically for identical input, config, and createdAt', async () => {
1922| tests/unit/audit.test.ts:201:    expect(second).toBe(first);
1923| tests/unit/audit.test.ts:204:  it('changing createdAt changes only the created_at line', async () => {
1924| tests/unit/audit.test.ts:206:    const a = serializeReport(runAudit(input, config, issues, { createdAt: CREATED_AT })).split('\n');
1925| tests/unit/audit.test.ts:208:      runAudit(input, config, issues, { createdAt: '2026-12-14T02:00:00.000Z' }),
1926| tests/unit/audit.test.ts:209:    ).split('\n');
1927| tests/unit/audit.test.ts:210:    expect(b).toHaveLength(a.length);
1928| tests/unit/audit.test.ts:212:    expect(differing).toHaveLength(1);
1929| tests/unit/audit.test.ts:213:    expect(differing[0]).toContain('"created_at"');
1930| tests/unit/audit.test.ts:216:  it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
1931| tests/unit/audit.test.ts:219:    expect(splits.length).toBeGreaterThan(0);
1932| tests/unit/audit.test.ts:220:    expect(splits.some((finding) => finding.status === 'CONSISTENT')).toBe(false);
1933| tests/unit/audit.test.ts:221:    expect(splits[0]?.status).toBe('INDETERMINATE');
1934| tests/unit/audit.test.ts:224:  it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
1935| tests/unit/audit.test.ts:227:    expect(distributions).toHaveLength(1);
1936| tests/unit/audit.test.ts:228:    expect(distributions[0]?.status).toBe('INDETERMINATE');
1937| tests/unit/audit.test.ts:233:  it('maps ERROR and WARNING issues to findings anchored on real rows', async () => {
1938| tests/unit/audit.test.ts:251:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
1939| tests/unit/audit.test.ts:253:    expect(validations).toHaveLength(2);
1940| tests/unit/audit.test.ts:256:    expect(error?.status).toBe('CONFIRMED_INCONSISTENCY');
1941| tests/unit/audit.test.ts:257:    expect(error?.severity).toBe('HIGH');
1942| tests/unit/audit.test.ts:258:    expect(error?.supportingEvidence[0]?.formulaId).toBe('VALIDATION.DUPLICATE_SYMBOL_DATE');
1943| tests/unit/audit.test.ts:259:    expect(error?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 4 }]);
1944| tests/unit/audit.test.ts:260:    expect(error?.eventDate).toBe('2026-03-06');
1945| tests/unit/audit.test.ts:261:    expect(error?.symbol).toBe('SYNTH');
1946| tests/unit/audit.test.ts:264:    expect(warning?.status).toBe('SUSPECTED_ANOMALY');
1947| tests/unit/audit.test.ts:265:    expect(warning?.severity).toBe('LOW');
1948| tests/unit/audit.test.ts:266:    expect(warning?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 1 }]);
1949| tests/unit/audit.test.ts:267:    expect(warning?.supportingEvidence[0]?.explanation).toContain('header row');
1950| tests/unit/audit.test.ts:269:    expect(validateAuditReportShape(report)).toEqual([]);
1951| tests/unit/audit.test.ts:270:    expect(report.limitations.some((line) => line.includes('prices.csv') && line.includes('parsed'))).toBe(true);
1952| tests/unit/audit.test.ts:273:  it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
1953| tests/unit/audit.test.ts:278:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
1954| tests/unit/audit.test.ts:280:    expect(validations).toHaveLength(1);
1955| tests/unit/audit.test.ts:282:    expect(validations[0]?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices:prices.csv', row: 1 }]);
1956| tests/unit/audit.test.ts:283:    expect(validateAuditReportShape(report)).toEqual([]);
1957| tests/unit/audit.test.ts:286:  it('severity mapping follows the four-state rule with the validation WARNING exception', () => {
1958| tests/unit/audit.test.ts:287:    expect(severityForStatus('CONFIRMED_INCONSISTENCY')).toBe('HIGH');
1959| tests/unit/audit.test.ts:288:    expect(severityForStatus('SUSPECTED_ANOMALY')).toBe('MEDIUM');
1960| tests/unit/audit.test.ts:289:    expect(severityForStatus('INDETERMINATE')).toBe('LOW');
1961| tests/unit/audit.test.ts:290:    expect(severityForStatus('CONSISTENT')).toBe('INFO');
1962| tests/unit/audit.test.ts:291:    expect(severityForStatus('SUSPECTED_ANOMALY', 'VALIDATION')).toBe('LOW');
1963| tests/unit/split-hypothesis.test.ts:32:function jumpRows(postClose: string, postVolume: bigint, preVolume = 1000000n): PriceRow[] {
1964| tests/unit/split-hypothesis.test.ts:74:      priceRow('2026-03-02', '100', 1000000n, 2),
1965| tests/unit/split-hypothesis.test.ts:75:      priceRow('2026-03-03', '100', 1000000n, 3),
1966| tests/unit/split-hypothesis.test.ts:76:      priceRow('2026-03-04', '100', 1000000n, 4),
1967| tests/unit/split-hypothesis.test.ts:77:      priceRow('2026-03-05', '100', 1000000n, 5),
1968| tests/unit/split-hypothesis.test.ts:78:      priceRow('2026-03-06', '100', 1000000n, 6),
1969| tests/unit/split-hypothesis.test.ts:79:      priceRow('2026-03-09', '50', 1000000n, 7),
1970| tests/unit/split-hypothesis.test.ts:80:      priceRow('2026-03-10', '33', 1000000n, 8),
1971| tests/unit/split-hypothesis.test.ts:81:      priceRow('2026-03-11', '33', 1000000n, 9),
1972| tests/unit/split-hypothesis.test.ts:82:      priceRow('2026-03-12', '33', 1000000n, 10),
1973| tests/unit/split-hypothesis.test.ts:83:      priceRow('2026-03-13', '33', 1000000n, 11),
1974| tests/unit/split-hypothesis.test.ts:87:      ...rows.map((row) => `SYNTH,${row.date},${str(row.close)},${str(row.close)},${str(row.close)},${str(row.close)},${str(row.close)},1000000,USD`),
1975| tests/unit/split-hypothesis.test.ts:201:    expect(detectSplitHypotheses(jumpRows('100', 1000000n), [], UNADJUSTED)).toHaveLength(0);
1976| tests/unit/split-hypothesis.test.ts:202:    expect(detectSplitHypotheses(jumpRows('95', 1000000n), [], UNADJUSTED)).toHaveLength(0);
1977| tests/unit/split-hypothesis.test.ts:203:    expect(detectSplitHypotheses(jumpRows('70', 1000000n), [], UNADJUSTED)).toHaveLength(0);
1978| tests/unit/split-hypothesis.test.ts:234:describe('1000-case perturbation sweep (T006, seed 20261213)', () => {
1979| tests/unit/split-hypothesis.test.ts:239:      for (let index = 0; index < 1000; index += 1) {
1980| /usr/bin/python3
1981| Python 3.12.3
1982| 209:Distribution multipliers match by pure tolerance: an interpretation matches when its relative residual against `m_dist` is at most `DISTRIBUTION_MATCH_TOLERANCE_PCT = 0.1` (percent, relative). Multipliers are ratios of quoted prices, so they take this tight tolerance; the 8% split-window heuristic would accept multipliers that are wrong by several percent of the share price. Several interpretations may match at once when a capital gain is tiny, so the conclusion logic decides the verdict: under `TOTAL_RETURN_ADJUSTED` the expected multiplier always counts the total distribution once, and a `TOTAL` match is `CONSISTENT` even if `DOUBLE_COUNT` also matches — except that an `UNKNOWN` price basis keeps a `TOTAL` match conditional (`INDETERMINATE`, T013 R-09) and downgrades every would-be confirmation to `SUSPECTED_ANOMALY` (fix-2 N-04), because `D/P_prev` presumes the amounts and `P_prev` share a basis and a confirmation requires that basis to be declared. The `dividendsFieldSemantics` declaration states what the source Dividends field contains; it never narrows the total-return expectation. It selects the mechanism explanation and failure code: a `DOUBLE_COUNT` match without a `TOTAL` match yields `CAPITAL_GAIN_DOUBLE_COUNT`, and an `ORDINARY_ONLY` match with a positive capital gain but no `TOTAL` match yields `CAPITAL_GAIN_NOT_ADJUSTED`.
1983| 262:Rows dropped by parsing or validation are carried into the audit checks as structured `DroppedRow` entries (`role`, `file`, `row`, `code`, symbol/date/action-type identity, and per-field reliability flags `reliableSymbol`/`reliableDate`/`reliableActionType`; `FileParseResult.droppedRows` plus validation drops assembled by the Worker). Per-field reliability (fix-3): each attribution field is reliable only when its own cell parsed cleanly — present, calendar-valid for dates, unpolluted by any malformed quote in the record (every malformed field counts), not swallowed by an unterminated quote, and the record not ragged (a cell count differing from the header makes every attribution field unreliable). Value fields carry a value only when reliable; an unreliable field is treated as unknown. An unterminated quote keeps CSV semantics (content runs to EOF) but every swallowed physical line becomes its own dropped record with fully unreliable attribution. Propagation is unified (fix-2) and scoped by reliable fields only (fix-3): a reliable symbol excludes other symbols, a reliable date bounds propagation to windows/intervals/session dates covering it, and an unreliable field widens conservatively. A dropped intraday row makes its `(symbol, sessionDate)` session check `INDETERMINATE`; a dropped daily price row (including a duplicate removed by validation) likewise makes its session check `INDETERMINATE` because the comparison benchmark is ambiguous or missing; a dropped price row downgrades the split checks whose windows cover its date and the distribution checks whose intervals cover it (`CONSISTENT` → `INDETERMINATE`, `CONFIRMED` → `SUSPECTED`) and breaks the distribution cumulative chains; a dropped cash or unrecognized-type action row makes every member of its observation interval `INDETERMINATE`; a dropped split record makes interval distribution checks `INDETERMINATE` (factor unknown) and downgrades split checks whose windows cover its ex-date. Evidence wording separates certain coverage ("falls in the interval") from possible coverage ("may fall in the interval (attribution unknown)"). Downgrades only ever weaken a conclusion, and the affected findings cite the dropped rows. A provided file rejected as a whole (oversized, invalid UTF-8, header structure errors, row limits) is recorded as unavailable input (`AuditInput.unavailableFiles`): dependent checks state that the file is unavailable instead of asserting that records do not exist.
1984| 311:`csvField(text)` encodes every CSV field: a field containing a comma, double quote, CR, or LF is wrapped in double quotes with inner quotes doubled. Before quoting, the spreadsheet formula-injection guard (OWASP) applies to every text field: a value whose first character is `=`, `+`, `-`, `@`, tab, or CR — or whose first non-space/tab character is one of `= + - @` — is prefixed with a single quote (`'`) so spreadsheet applications treat it as text, never as a formula. The same guard is applied to the `observed=` and `expected=` values embedded in evidence columns. The guard intentionally changes the displayed value by one leading quote; the JSON and HTML exports carry the original strings unchanged.
1985| 
1986| exec
1987| /bin/bash -lc "grep -A10 -m1 'Error:' /tmp/r4log; grep -nE '1000|handleAudit|detected|manifest' tests/unit/worker.test.ts|tail -18; sed -n '72,88p' tests/unit/audit.test.ts; grep -nE 'volume|Number\\(' src/core/{split-audit,session-audit}.ts|grep -E 'Number|toString|\\+=|Decimal'; sed -n '271,300p' src/core/types.ts; grep -nE 'sort|createdAt' src/core/audit.ts; cat vitest.config.ts; git status --short" in /home/hatch/workspace/p048-establishment-r4
1988|  succeeded in 0ms:
1989| Error: spawnSync python3 EPERM
1990|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
1991|      51|
1992|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
1993|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
1994|        |                  ^
1995|      54|   return JSON.parse(stdout) as Record<string, unknown>;
1996|      55| }
1997|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
1998|  ❯ tests/unit/distribution-audit.test.ts:402:20
1999| 
2000| 6:import { handleAuditRequest } from '../../src/worker/audit.worker';
2001| 30:    await handleAuditRequest(
2002| 60:    expect(series?.volumes.map((v) => v.volume)).toEqual(['1000000', '1000000', '1000000', '1000000']);
2003| 66:    await handleAuditRequest({ type: 'CANCEL', requestId: 'w-cancel' }, post);
2004| 67:    await handleAuditRequest(
2005| 81:    await handleAuditRequest(
2006| 96:    await handleAuditRequest(
2007| 116:    await handleAuditRequest(
2008| 134:// R-19: the 1000-case perturbation sweep also runs through the full
2009| 138:describe('1000-case perturbation sweep through the Worker (R-19, seed 20261213)', () => {
2010| 142:    for (let index = 0; index < 1000; index += 1) {
2011| 153:      await handleAuditRequest(
2012| // R-19: exact expected finding multisets (category:status), hand-checked
2013| // against each fixture's derivation. A weaker "expected status present"
2014| // assertion let an extra erroneous CONFIRMED finding pass unnoticed.
2015| const EXPECTED_FINDING_MULTISETS: Record<string, string[]> = {
2016|   'AA-01': ['SPLIT:CONSISTENT'],
2017|   'AA-02': ['SPLIT:CONSISTENT'],
2018|   'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
2019|   'AA-04': ['DISTRIBUTION:CONSISTENT'],
2020|   'AA-05': ['DISTRIBUTION:INDETERMINATE'],
2021|   'AA-06': ['DISTRIBUTION:INDETERMINATE'],
2022|   'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
2023|   'AA-08': ['SESSION:INDETERMINATE'],
2024| };
2025| 
2026| describe('runAudit fixture end-to-end (T009)', () => {
2027|   it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
2028|     const { expectedStatus } = await loadAuditFixture(id);
2029| src/core/split-audit.ts:21:  volumeFactor: Decimal;
2030| src/core/split-audit.ts:26:  return { num, den, ratio, priceFactor: new Decimal(1).div(ratio), volumeFactor: ratio };
2031| src/core/split-audit.ts:31:): { priceFactor: Decimal; volumeFactor: Decimal } {
2032| src/core/split-audit.ts:33:  let volumeFactor = new Decimal(1);
2033| src/core/split-audit.ts:340:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
2034| src/core/split-audit.ts:341:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
2035| src/core/split-audit.ts:553:  volumeRatio?: Decimal;
2036| src/core/split-audit.ts:581:  volumeRatio: Decimal | undefined, candidateRatio: Decimal, config: AuditConfig,
2037| src/core/split-audit.ts:585:  const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
2038| src/core/split-audit.ts:669:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
2039| src/core/split-audit.ts:670:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
2040| src/core/split-audit.ts:750:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
2041| src/core/split-audit.ts:751:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
2042| src/core/split-audit.ts:810:        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
2043| src/core/split-audit.ts:822:        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
2044| src/core/session-audit.ts:122:    volume += bar.volume;
2045| src/core/session-audit.ts:189:    + `volume=${aggregate.volume.toString()}`;
2046| src/core/session-audit.ts:268:          + `volume=${daily.volume.toString()}`
2047| src/core/session-audit.ts:310:        + `volume=${daily.volume.toString()}`,
2048|  * A dropped row bearing on one check, with whether its attribution to
2049|  * that check is certain (reliable symbol matching the check and a
2050|  * reliable date inside the judged scope) or merely possible
2051|  * (attribution unknown). Evidence wording must keep the two apart
2052|  * (fix-3 ruling 5): certain coverage "falls in" the scope, possible
2053|  * coverage "may fall in" it.
2054|  */
2055| export interface AffectingDroppedRow {
2056|   entry: DroppedRow;
2057|   certain: boolean;
2058| }
2059| 
2060| export function affectingCertainty(
2061|   entry: DroppedRow, symbol: string, dateInScope: boolean,
2062| ): boolean {
2063|   return entry.reliableSymbol && entry.symbol === symbol
2064|     && entry.reliableDate && dateInScope;
2065| }
2066| 
2067| export interface ValidationIssue {
2068|   code: string;
2069|   severity: 'ERROR' | 'WARNING';
2070|   message: string;
2071|   file?: string;
2072|   row?: number;
2073|   field?: string;
2074| }
2075| 
2076| export interface FileParseResult<T> {
2077|   role: FileRole;
2078| 28:  createdAt: string;
2079| 106:  const limitations = [...files].sort(compareText).map((file) =>
2080| 117:function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
2081| 120:    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
2082| 164:    .sort(compareDrafts)
2083| 170:    createdAt: options.createdAt,
2084| 171:    inputManifest: sortedManifest(input.manifest),
2085| import { defineConfig } from 'vitest/config';
2086| 
2087| export default defineConfig({
2088|   test: {
2089|     include: ['tests/unit/**/*.test.ts'],
2090|     environment: 'node',
2091|   },
2092| });
2093| ?? evidence/review/astra_output_round4.txt
2094| ?? evidence/review/astra_prompt_round4.md
2095| 
2096| exec
2097| /bin/bash -lc 'npm test -- --no-cache' in /home/hatch/workspace/p048-establishment-r4
2098| codex
2099| 两份迁移测试与 Git 历史原件逐行对照后，差异只有两行文件头注释。首次全量运行有 23 项因本机 Python 子进程权限失败，我正在重跑。工作树缺少两份独立规格文件，我使用了 R3 本地日志里保存的对应章节原文。
2100| exec
2101| /bin/bash -lc "sed -n '138,183p' tests/unit/worker.test.ts; grep -nE 'export function parse|defaultSymbol' src/io/csv.ts; grep -nE 'issues|file:|role' src/worker/audit.worker.ts|tail -31; grep -nE 'order|keys|sort' tests/unit/{export,types-schema,audit,worker}.test.ts|head -22; grep -nE 'precision|decimalFromBigInt' src/core/decimal.ts; cat /tmp/r4log |grep 'Error:'|sort|uniq -c|head; sed -n '1047,1055p' evidence/review/astra_output_round3.txt" in /home/hatch/workspace/p048-establishment-r4
2102|  succeeded in 337ms:
2103| describe('1000-case perturbation sweep through the Worker (R-19, seed 20261213)', () => {
2104|   it('never produces a CONFIRMED or CONSISTENT SPLIT finding', async () => {
2105|     const random = mulberry32(PERTURBATION_SEED);
2106|     let splitFindings = 0;
2107|     for (let index = 0; index < 1000; index += 1) {
2108|       const rows = perturbationPriceRows(random);
2109|       const csv = [
2110|         'symbol,date,open,high,low,close,adj_close,volume,currency',
2111|         ...rows.map((row) => {
2112|           const c = decimalToString(row.close);
2113|           return `SYNTH,${row.date},${c},${c},${c},${c},${c},${row.volume.toString()},USD`;
2114|         }),
2115|         '',
2116|       ].join('\n');
2117|       const responses: WorkerResponse[] = [];
2118|       await handleAuditRequest(
2119|         {
2120|           type: 'AUDIT',
2121|           requestId: `sweep-${index}`,
2122|           files: [{
2123|             role: 'prices', fileName: 'prices.csv',
2124|             bytes: new TextEncoder().encode(csv).buffer as ArrayBuffer,
2125|           }],
2126|           config: {
2127|             ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
2128|           },
2129|         },
2130|         (response) => responses.push(response),
2131|       );
2132|       const result = responses.find((r) => r.type === 'RESULT');
2133|       if (!result || result.type !== 'RESULT') {
2134|         throw new Error(`case ${index}: expected RESULT, got ${JSON.stringify(responses)}`);
2135|       }
2136|       const splits = result.report.findings.filter((finding) => finding.category === 'SPLIT');
2137|       splitFindings += splits.length;
2138|       for (const finding of splits) {
2139|         expect(['SUSPECTED_ANOMALY', 'INDETERMINATE']).toContain(finding.status);
2140|       }
2141|     }
2142|     // Sanity: the sweep must actually produce split-like detections.
2143|     expect(splitFindings).toBeGreaterThan(300);
2144|   }, 180_000);
2145| });
2146| 33:// symbol is not a required column: like prices/intraday, a defaultSymbol fills it
2147| 278:export function parseHeaderRecord(text: string): string[] {
2148| 301:type SymbolOptions<F extends string> = MappingOptions<F> & { defaultSymbol?: string };
2149| 368:      } else if (field === 'symbol' && options.defaultSymbol === undefined) {
2150| 379:      } else if (field === 'symbol' && options.defaultSymbol === undefined) {
2151| 548:    } else if (!alignmentUnreliable && options.defaultSymbol?.trim()) {
2152| 549:      symbol = options.defaultSymbol;
2153| 582:    const record = new CsvRecord(cells, columns, result.issues, fileName, sourceRow, options.defaultSymbol);
2154| 624:    private defaultSymbol?: string,
2155| 646:    const symbol = this.columns.has('symbol') ? this.optional('symbol') : this.defaultSymbol;
2156| 736:export function parsePricesCsv(text: string, fileName: string, options: SymbolOptions<PriceField> = {}): FileParseResult<PriceRow> {
2157| 750:export function parseActionsCsv(text: string, fileName: string, options: SymbolOptions<ActionField> = {}): FileParseResult<CorporateAction> {
2158| 767:export function parseIntradayCsv(text: string, fileName: string, options: SymbolOptions<IntradayField> = {}): FileParseResult<IntradayBar> {
2159| 805:export function parsePricesBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<PriceField>): FileParseResult<PriceRow> {
2160| 809:export function parseActionsBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<ActionField>): FileParseResult<CorporateAction> {
2161| 813:export function parseIntradayBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<IntradayField>): FileParseResult<IntradayBar> {
2162| 39:function findFile(files: readonly WorkerFilePayload[], role: WorkerFilePayload['role']): WorkerFilePayload | undefined {
2163| 40:  return files.find((file) => file.role === role);
2164| 49:  role: DroppedRow['role'],
2165| 51:  validated: { rows: T[]; issues: ValidationIssue[] },
2166| 58:    const issue = validated.issues.find(
2167| 60:    ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
2168| 62:      role,
2169| 63:      file: row.sourceFile,
2170| 71:      reliableActionType: role === 'actions',
2171| 123:  // identity is always `${role}:${fileName}`. Roles are unique per
2172| 128:  // the manifest keeps the original fileName next to its role, and the
2173| 129:  // identity is recovered as `${role}:${fileName}`.
2174| 130:  const identityOf = (file: WorkerFilePayload): string => `${file.role}:${file.fileName}`;
2175| 145:    : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
2176| 154:    : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
2177| 161:  const issues: ValidationIssue[] = [
2178| 162:    ...pricesParsed.issues, ...pricesValidated.issues,
2179| 163:    ...actionsParsed.issues, ...actionsValidated.issues,
2180| 164:    ...intradayParsed.issues, ...intradayValidated.issues,
2181| 169:  // Manifest entries keep the original file name; (role, fileName) is
2182| 189:    validated: { rows: T[]; issues: ValidationIssue[] },
2183| 193:      return validated.issues.find(
2184| 239:  const report = runAudit(input, config, issues, { createdAt: new Date().toISOString() });
2185| tests/unit/export.test.ts:12:function collectKeys(value: unknown, keys: string[] = []): string[] {
2186| tests/unit/export.test.ts:14:    for (const entry of value) collectKeys(entry, keys);
2187| tests/unit/export.test.ts:17:      keys.push(key);
2188| tests/unit/export.test.ts:18:      collectKeys(entry, keys);
2189| tests/unit/export.test.ts:21:  return keys;
2190| tests/unit/export.test.ts:82:    expect(Object.keys(parsed)).toEqual([
2191| tests/unit/export.test.ts:94:    expect(Object.keys(summary)).toEqual([
2192| tests/unit/export.test.ts:112:    expect(Object.keys(config)).toEqual([
2193| tests/unit/export.test.ts:124:  it('omits undefined optional keys instead of writing null', async () => {
2194| tests/unit/export.test.ts:140:    expect(Object.keys(finding)).toEqual([
2195| tests/unit/export.test.ts:154:  it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
2196| tests/unit/types-schema.test.ts:23:    expect([...AUDIT_STATUSES].sort()).toEqual(
2197| tests/unit/types-schema.test.ts:24:      ['CONFIRMED_INCONSISTENCY', 'CONSISTENT', 'INDETERMINATE', 'SUSPECTED_ANOMALY'].sort(),
2198| tests/unit/types-schema.test.ts:29:    expect([...ACTION_TYPES].sort()).toEqual(
2199| tests/unit/types-schema.test.ts:37:      ].sort(),
2200| tests/unit/types-schema.test.ts:42:    expect([...SESSION_LABELS].sort()).toEqual(['post', 'pre', 'regular', 'unknown'].sort());
2201| tests/unit/types-schema.test.ts:43:    expect([...PRICE_BASES].sort()).toEqual(['SPLIT_ADJUSTED', 'UNADJUSTED', 'UNKNOWN'].sort());
2202| tests/unit/types-schema.test.ts:44:    expect([...ADJ_CLOSE_SEMANTICS].sort()).toEqual(
2203| tests/unit/types-schema.test.ts:45:      ['PROVIDER_DEFINED', 'TOTAL_RETURN_ADJUSTED', 'UNKNOWN'].sort(),
2204| tests/unit/types-schema.test.ts:47:    expect([...DIVIDENDS_FIELD_SEMANTICS].sort()).toEqual(
2205| tests/unit/types-schema.test.ts:48:      ['INCLUDES_CAPITAL_GAINS', 'ORDINARY_ONLY', 'UNKNOWN'].sort(),
2206| tests/unit/audit.test.ts:114:      .sort();
2207| 3:Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_EVEN });
2208| 5:export function decimalFromBigInt(value: bigint): Decimal {
2209|      16 Error: spawnSync python3 EPERM
2210| 9.  全部验证使用合成数据，零真人参与；测试 oracle 与产品核心实现独立。
2211| 10. 开工前必须完成四份规范实体文件的内容与章节一致性核验，并归档到
2212|    161	          closed = true;
2213|    162	          break;
2214|    163	        }
2215|    164	        if (!closed) {
2216|    165	          line += countPhysicalLines(text, segmentStart, length);
2217|    166	          segments.push(text.slice(segmentStart, length));
2218|    167	          error ??= {
2219| 
2220| exec
2221| /bin/bash -lc "grep -n 'manifest\\|Manifest' tests/unit/export.test.ts; sed -n '410,425p;485,510p;690,724p' src/io/csv.ts; sed -n '380,442p' src/core/evidence.ts; grep -nE 'function|if ' src/core/session-audit.ts|head -30" in /home/hatch/workspace/p048-establishment-r4
2222|  succeeded in 98ms:
2223| 8:import { buildManifestEntry, serializeReport, sha256Hex } from '../../src/io/export';
2224| 29:    manifest: [
2225| 30:      await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode('date,open\n'), 0),
2226| 51:      buildManifestEntry('prices', 'prices.csv', undefined as unknown as Uint8Array, 0),
2227| 55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
2228| 56:    const entry = await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode('abc'), 7);
2229| 67:    await expect(buildManifestEntry('prices', 'prices.csv', new Uint8Array(0), -1)).rejects.toThrow(RangeError);
2230| 68:    await expect(buildManifestEntry('prices', 'prices.csv', new Uint8Array(0), 1.5)).rejects.toThrow(RangeError);
2231| 86:      'input_manifest',
2232| 102:    const manifest = parsed.input_manifest as Record<string, unknown>[];
2233| 103:    expect(manifest[0]).toEqual({
2234|   readRow: (record: CsvRecord) => T | undefined,
2235| ): FileParseResult<T> {
2236|   const result = emptyResult<T>(schema.role, fileName);
2237|   const byteSize = new TextEncoder().encode(text).length;
2238|   if (byteSize > LIMITS.maxFileBytes) return fileTooLarge(result, byteSize);
2239| 
2240|   const report = (code: string, message: string, field?: string) => {
2241|     result.issues.push({ code, message, severity: 'ERROR', file: fileName, field });
2242|   };
2243|   const content = text.replace(/^\uFEFF/, '');
2244|   if (content === '') {
2245|     report('EMPTY_FILE', 'The CSV file is empty.');
2246|     result.unavailableCode = 'EMPTY_FILE';
2247|     return result;
2248|   }
2249| 
2250|   for (const [index, field] of header.entries()) {
2251|     if (!knownIndices.has(index)) {
2252|       result.issues.push({
2253|         code: 'UNKNOWN_COLUMN', severity: 'WARNING', file: fileName, field,
2254|         message: `Ignoring unknown column ${describeValue(field)}.`,
2255|       });
2256|     }
2257|   }
2258| 
2259|   // Dropped records keep an identity extracted from their raw cells so the
2260|   // audit checks can attribute the loss to a symbol and date (R-04/R-05)
2261|   // instead of judging the surviving rows as if nothing were missing.
2262|   const rawValue = (cells: string[], field: string): string | undefined => {
2263|     const columnIndex = columns.get(field);
2264|     if (columnIndex === undefined) return undefined;
2265|     const value = cells[columnIndex]?.trim();
2266|     return value === undefined || value === '' ? undefined : value;
2267|   };
2268|   const rawDate = (cells: string[], field: string): string | undefined => {
2269|     const value = rawValue(cells, field);
2270|     // Fix-2 N-02: attribution reuses the formal calendar validation, so a
2271|     // calendar-invalid date leaves the dropped row unattributable instead
2272|     // of filing it under a day that can never be checked.
2273|     return value !== undefined && isCalendarDate(value) ? value : undefined;
2274|   };
2275|   const noteDropped = (
2276|     const value = this.required(field);
2277|     if (value === undefined) return;
2278|     if (isCalendarDate(value)) return value;
2279|     this.error('INVALID_DATE', `${field} must be a calendar date in YYYY-MM-DD format. Received ${describeValue(value)}.`, field);
2280|   }
2281| 
2282|   label<T extends string>(field: 'action_type' | 'session', labels: readonly T[]): T | undefined {
2283|     const isSession = field === 'session';
2284|     const value = isSession ? this.optional(field) : this.required(field);
2285|     if (value === undefined) {
2286|       if (isSession) this.error('SESSION_LABEL_MISSING', 'A session label is required.', field);
2287|       return;
2288|     }
2289|     const normalized = value.toLowerCase();
2290|     const label = labels.find((candidate) => candidate === normalized);
2291|     if (label !== undefined) return label;
2292|     this.error(
2293|       isSession ? 'INVALID_SESSION_LABEL' : 'UNKNOWN_ACTION_TYPE',
2294|       `${field} has an unrecognized value ${describeValue(value)}.`,
2295|       field,
2296|     );
2297|   }
2298| 
2299|   timestamp(): string | undefined {
2300|     const value = this.required('timestamp');
2301|     if (value === undefined) return;
2302|     const match = TIMESTAMP_PATTERN.exec(value);
2303|     if (match && !match[2]) {
2304|       this.error('TIMESTAMP_MISSING_OFFSET', `Timestamp ${describeValue(value)} requires a UTC offset.`, 'timestamp');
2305|     } else if (!match || Number.isNaN(Date.parse(value))) {
2306|       this.error('INVALID_TIMESTAMP', `Timestamp ${describeValue(value)} is invalid.`, 'timestamp');
2307|     } else {
2308|       return value;
2309|     }
2310|   }
2311|  * 1) and says so; an issue with no file points at the header row of the
2312|  * manifest's prices file (or the first manifest entry). Row numbers are
2313|  * never invented beyond the header row that every CSV has.
2314|  */
2315| function anchorIssue(issue: ValidationIssue, input: AuditInput): IssueAnchor {
2316|   if (issue.file !== undefined && issue.row !== undefined) {
2317|     const located = lookupIssueRow(input, issue.file, issue.row);
2318|     return {
2319|       ref: { file: issue.file, row: issue.row },
2320|       note: 'The issue was reported against this source row.',
2321|       symbol: located?.symbol,
2322|       eventDate: located?.eventDate,
2323|     };
2324|   }
2325|   if (issue.file !== undefined) {
2326|     return {
2327|       ref: { file: issue.file, row: 1 },
2328|       note: 'This is a file-level issue, so the reference points at the header row (row 1) of the file.',
2329|     };
2330|   }
2331|   const manifestEntry = input.manifest.find((entry) => entry.role === 'prices') ?? input.manifest[0];
2332|   // Fix-2 N-05: RowRef.file is the file identity `${role}:${fileName}`;
2333|   // the manifest stores the original name, so rebuild the identity.
2334|   const file = manifestEntry !== undefined
2335|     ? `${manifestEntry.role}:${manifestEntry.fileName}`
2336|     : input.prices[0]?.sourceFile ?? 'prices:prices.csv';
2337|   return {
2338|     ref: { file, row: 1 },
2339|     note:
2340|       'The issue named no source file or row, so the reference points at the header row (row 1) '
2341|       + `of ${file}; no data row is asserted.`,
2342|   };
2343| }
2344| 
2345| /**
2346|  * R-14 validation grading (Book §6.5), completed by fix-2 N-06: only
2347|  * deterministic data contradictions — parsed values that violate a
2348|  * formula or domain rule on their face (negative volume, non-positive
2349|  * price, OHLC relations, duplicate keys, cash amount <= 0, split
2350|  * direction/ratio contradictions, currency conflicts) — confirm an
2351|  * inconsistency. Parse failures (INVALID_NUMBER and every other
2352|  * unparseable value: bad dates, bad timestamps, ragged rows) and input
2353|  * insufficiency (missing, oversized, or structurally ambiguous input)
2354|  * cannot confirm anything about the audited values and stay
2355|  * INDETERMINATE. Every code emitted by src/io/csv.ts and
2356|  * src/core/validate.ts is classified in exactly one set below (a unit
2357|  * test enumerates the emitted codes and fails on any unclassified
2358|  * code); an unlisted code defaults to INDETERMINATE (fail-safe).
2359|  * WARNINGs remain SUSPECTED_ANOMALY/LOW.
2360|  */
2361| export const CONFIRMED_VALIDATION_CODES: ReadonlySet<string> = new Set([
2362|   'INVALID_OHLC',
2363|   'DUPLICATE_SYMBOL_DATE',
2364|   'NON_POSITIVE_PRICE',
2365|   'INVALID_VOLUME',
2366|   'INVALID_CASH_AMOUNT',
2367|   'INVALID_SPLIT_RATIO',
2368|   'CURRENCY_CONFLICT',
2369| ]);
2370| 
2371| export const INDETERMINATE_VALIDATION_CODES: ReadonlySet<string> = new Set([
2372|   'AMBIGUOUS_STRUCTURE',
2373|   'EMPTY_FILE',
2374| 62:function compareText(a: string, b: string): number {
2375| 63:  if (a < b) return -1;
2376| 67:function barRef(bar: IntradayBar): RowRef {
2377| 88:function instantKeyOf(timestamp: string): InstantKey | undefined {
2378| 90:  if (match === null) return undefined;
2379| 92:  if (Number.isNaN(millis)) return undefined;
2380| 103:function orderBars(bars: readonly IntradayBar[]): IntradayBar[] | undefined {
2381| 105:  if (decorated.some(({ key }) => key === undefined)) return undefined;
2382| 113:export function aggregateSessionBars(bars: readonly IntradayBar[]): SessionAggregate | undefined {
2383| 115:  if (ordered === undefined || ordered.length === 0) return undefined;
2384| 120:    if (bar.high.gt(high)) high = bar.high;
2385| 121:    if (bar.low.lt(low)) low = bar.low;
2386| 135:function aggregateMatchesDaily(
2387| 140:  if (aggregate === undefined || daily === undefined) return undefined;
2388| 157:function buildFieldComparisons(
2389| 169:      if (source === undefined) return undefined;
2390| 176:    if (regularValue !== undefined && dailyValue !== undefined) {
2391| 179:    if (allValue !== undefined && dailyValue !== undefined) {
2392| 186:function aggregateText(aggregate: SessionAggregate): string {
2393| 192:function buildCheck(
2394| 221:  if (
2395| 236:  } else if (regularMatchesDaily === true && allMatchesDaily === true) {
2396| 238:  } else if (regularMatchesDaily === true && allMatchesDaily === false) {
2397| 241:  } else if (regularMatchesDaily === false && allMatchesDaily === true) {
2398| 253:  if (basisUnknown && conclusion === 'CONSISTENT') {
2399| 255:  } else if (basisUnknown && conclusion === 'CONFIRMED_INCONSISTENCY') {
2400| 261:  if (regularOnly !== undefined) {
2401| 276:  if (allSessions !== undefined && regularOnly !== undefined
2402| 304:  if (daily !== undefined) {
2403| 315:  if (unknownBars.length > 0) {
2404| 
2405|  succeeded in 20172ms:
2406| 
2407| > actionaudit@0.1.0 test
2408| > vitest run --no-cache
2409| 
2410| 
2411|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r4
2412| 
2413| 
2414|  Test Files  33 passed (33)
2415|       Tests  301 passed (301)
2416|    Start at  05:11:24
2417|    Duration  19.14s (tests 85%, import 12%, worker 2%, transform 2%)
2418| 
2419|     Isolate  33 workers spawned · ~653ms startup each (spawn + environment, per file)
2420|              at least ~6.53s faster with isolate: false — reuses workers across files instead of one per file
2421| 
2422| 
2423| exec
2424| /bin/bash -lc "cat >/tmp/p.ts <<'EOF'
2425| import {handleAuditRequest} from './src/worker/audit.worker'
2426| import {DEFAULT_AUDIT_CONFIG,validateAuditReportShape} from './src/core/types'
2427| import {parsePricesCsv as pp,parseActionsCsv as pa} from './src/io/csv'
2428| const P='symbol,date,open,high,low,close,adj_close,volume',A='symbol,ex_date,action_type,cash_amount,split_num,split_den',I='symbol,session_date,timestamp,session,open,high,low,close,volume',d='2026-03-10',b='2026-03-09',o='2026-03-11',t=d+'T10:00:00Z,regular,50,50,50,50,2',v='50,50,50,50,50,2',z='X,'+d+',',x=z+v,s=z+'stock_split,,2,1',c=z+'cash_dividend,2,,',a=['X','Y'],i=[I,...a.map(q=>q+','+d+','+t)],p=[P,...a.flatMap(q=>Array.from({length:10},(_,j)=>q+',2026-03-'+String(5+j).padStart(2,'0')+','+(j<5?'100,100,100,100,100,1':v)))],r=[A,s,s.replace('X','Y')],f=[P,...a.flatMap(q=>[q+','+b+',100,100,100,100,98,1',q+','+d+',100,100,100,100,100,1'])],g=[A,c,c.replace('X','Y')]
2429| async function run(n,prices,actions,intraday,detail=false){
2430| let R;await handleAuditRequest({type:'AUDIT',requestId:String(n),config:{...DEFAULT_AUDIT_CONFIG,priceBasis:'UNADJUSTED',volumeBasis:'UNADJUSTED',adjCloseSemantics:'TOTAL_RETURN_ADJUSTED',dividendsFieldSemantics:'ORDINARY_ONLY'},files:Object.entries({intraday,actions,prices}).filter(([k,v])=>v).map(([role,data])=>({role,fileName:role,bytes:Array.isArray(data)?new TextEncoder().encode(data.join('\\n')).buffer:data}))},m=>{if(m.type=='RESULT')R=m.report})
2431| if(validateAuditReportShape(R).length)throw Error(n)
2432| console.log(n,R.findings.map(h=>{if(h.category=='VALIDATION')return detail?h.code:'';let e=[...h.supportingEvidence,...h.counterEvidence].filter(y=>y.formulaId.includes('DROPPED'));return h.category[0]+h.category[1]+h.symbol+':'+h.status.slice(0,4)+e.map(y=>y.rowRefs.map(u=>u.file[0]+u.row).join('+')+(/may/.test(y.explanation)?'?':'"'!'"')+(/dropped/.test(h.missingEvidence.join())?'+':'-')).join()}).join(' '),detail?[R.limitations.slice(-1),R.findings.find(h=>h.category"'!='"'VALIDATION')?.missingEvidence,R.inputManifest.map(y=>[y.role,y.rowCount])]: '')
2433| }
2434| for(let [k,l] of ['\"Y\"z,'+d+','+t,'X,bad,'+t,',bad,'+t,'Y,'+d+',\"bad\\n'+z+t,'Y,'+d+',\"bad','Y,'+d+','+t+',extra','Y,'+d+',bad', 'Y\",'+d+',bad,regular,50,50,50,50,2','Y,'+d+','+t+',extra,\"bad'].entries())await run('i'+k,[P,x,x.replace('X','Y')],null,[...i,l])
2435| for(let [k,l] of [','+d+',bad,50,50,50,50,2',','+o+',bad,50,50,50,50,2','X,bad,'+v,'Y,bad','Y,'+d+','+v+',q',z+'50,40,50,50,50,2',',2026-03-15,'+v].entries())await run('p'+k,[...p,l],r,i)
2436| for(let [k,l] of [','+d+',cash_dividend,2,,',','+o+',cash_dividend,2,,','X,bad,cash_dividend,2,,',z+'\"cash_\"dividend,2,,',z+'cash_dividend,bad,,',',bad,stock_split,,2,1','\"Y\"z,'+d+',\"cash_\"dividend,2,,',z+'stock_split,,-2,1'].entries()){await run('d'+k,f,[...g,l]);await run('s'+k,p,[...r,l]);await run('h'+k,p,[A,l])}
2437| await run('utf',new Uint8Array([255]).buffer,[A,s,c],i,true)
2438| await run('head',p,null,['\"bad',x],true)
2439| await run('col',p,null,['symbol,session_date',z],true)
2440| await run('limit',[P,...Array.from({length:21},(_,j)=>j+x)],r,i,true)
2441| await run('over',p,[A,...Array(10001).fill(s)],null,true)
2442| for(let l of ['-0','+5','-2','123456789012345678901234567891','5.0','+','--5',' 5']){let y=pp(P+'\\n'+x.slice(0,-1)+l,'p');console.log(l,y.rows[0]?.volume,y.issues[0]?.code)}
2443| for(let l of ['\"bad\\r\\nx\\ry\\n',P+'\\r\"bad\\r\\nx\\ry\\n',P+'\\n'+x+'\\n\"bad\\r\\nx\\ry\\n',P+'\\n'+x+'\\n  \\n\"']){let y=pp(l,'p');console.log(y.dataRowCount,y.rows.length,y.droppedRows.map(h=>h.row),y.issues.map(h=>[h.code,h.row]))}
2444| console.log(pa(A+'\\n'+z+'mistyped,2,,','a').droppedRows)
2445| EOF
2446| sed -i \"s|'./src|'"'$PWD/src|g" /tmp/p.ts
2447| echo '"'node_modules/.bin/esbuild /tmp/p.ts --bundle --platform=node --format=esm --outfile=/tmp/p.mjs && node /tmp/p.mjs' >/tmp/runit
2448| bash /tmp/runit" in /home/hatch/workspace/p048-establishment-r4
2449|  succeeded in 539ms:
2450| 
2451|   ../../../../tmp/p.mjs  207.4kb
2452| 
2453| ⚡ Done in 28ms
2454| i0 SEX:INDEi4?+ SEY:INDEi4?+  
2455| i1 SEX:INDEi4?+ SEY:CONS  
2456| i2 SEX:INDEi4?+ SEY:INDEi4?+   
2457| i3 SEX:INDEi5?+ SEY:INDEi4+i5?+  
2458| i4 SEX:CONS SEY:INDEi4!+  
2459| i5 SEX:INDEi4?+ SEY:INDEi4?+  
2460| i6 SEX:INDEi4?+ SEY:INDEi4?+  
2461| i7 SEX:CONS SEY:CONS SEY":INDEi4!+  
2462| i8 SEX:CONS SEY:INDEi4!+  
2463| p0 SPX:INDEp22?+ SPY:INDEp22?+ SEX:INDEp22?+ SEY:INDEp22?+   
2464| p1 SPX:INDEp22?+ SPY:INDEp22?+ SEX:CONS SEY:CONS   
2465| p2 SPX:INDEp22?+ SPY:CONS SEX:INDEp22?+ SEY:CONS  
2466| p3 SPX:INDEp22?+ SPY:INDEp22?+ SEX:INDEp22?+ SEY:INDEp22?+  
2467| p4 SPX:INDEp22?+ SPY:INDEp22?+ SEX:INDEp22?+ SEY:INDEp22?+  
2468| p5 SPX:INDEp22!+ SPY:CONS SEX:INDEp22!+ SEY:CONS  
2469| p6 SPX:CONS SPY:CONS SEX:CONS SEY:CONS  
2470| d0 DIX:INDEa4?+ DIY:INDEa4?+  
2471| s0 SPX:CONS SPY:CONS  
2472| h0 SPX:SUSP SPY:SUSP  
2473| d1 DIX:CONS DIY:CONS  
2474| s1 SPX:CONS SPY:CONS  
2475| h1 SPX:SUSP SPY:SUSP  
2476| d2 DIX:INDEa4?+ DIY:CONS  
2477| s2 SPX:CONS SPY:CONS  
2478| h2 SPX:SUSP SPY:SUSP  
2479| d3 DIX:INDEa4!+ DIY:CONS  
2480| s3 SPX:INDEa4!+ SPY:CONS DIX:INDEa4!+  
2481| h3 SPX:SUSPa2!+ SPY:SUSP DIX:INDEa2!+  
2482| d4 DIX:INDEa4!+ DIY:CONS  
2483| s4 SPX:CONS SPY:CONS DIX:INDEa4!+  
2484| h4 SPX:SUSP SPY:SUSP DIX:INDEa2!+  
2485| d5 DIX:INDEa4?+ DIY:INDEa4?+   
2486| s5 SPX:INDEa4?+ SPY:INDEa4?+   
2487| h5 SPX:SUSPa2?+ SPY:SUSPa2?+   
2488| d6 DIX:INDEa4?+ DIY:INDEa4?+  
2489| s6 SPX:INDEa4?+ SPY:INDEa4?+  
2490| h6 SPX:SUSPa2?+ SPY:SUSPa2?+  
2491| d7 DIX:INDEa4!+ DIY:CONS  
2492| s7 SPX:INDEa4!+ SPY:CONS  
2493| h7 SPX:SUSPa2!+ SPY:SUSP  
2494| utf SPX:INDE DIX:INDE SEX:INDE SEY:INDE INVALID_UTF8 [
2495|   [
2496|     'File prices:prices had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
2497|   ],
2498|   [
2499|     'The price window needs rows both before and on or after the ex-date.',
2500|     'The prices file is unavailable (INVALID_UTF8); no usable price rows could be read for the window.'
2501|   ],
2502|   [ [ 'prices', 0 ], [ 'actions', 2 ], [ 'intraday', 2 ] ]
2503| ]
2504| head SPX:SUSP SPY:SUSP PARSE_UNTERMINATED_QUOTE [
2505|   [
2506|     'File intraday:intraday had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
2507|   ],
2508|   [ 'A corporate action record for the suspected split is missing.' ],
2509|   [ [ 'prices', 20 ], [ 'intraday', 0 ] ]
2510| ]
2511| col SPX:SUSP SPY:SUSP MISSING_REQUIRED_COLUMN MISSING_REQUIRED_COLUMN MISSING_REQUIRED_COLUMN MISSING_REQUIRED_COLUMN MISSING_REQUIRED_COLUMN MISSING_REQUIRED_COLUMN MISSING_REQUIRED_COLUMN [
2512|   [
2513|     'File intraday:intraday had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
2514|   ],
2515|   [ 'A corporate action record for the suspected split is missing.' ],
2516|   [ [ 'prices', 20 ], [ 'intraday', 1 ] ]
2517| ]
2518| limit SPX:INDE SPY:INDE SEX:INDE SEY:INDE TOO_MANY_SYMBOLS [
2519|   [
2520|     'At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.'
2521|   ],
2522|   [
2523|     'The price window needs rows both before and on or after the ex-date.',
2524|     'The prices file is unavailable (TOO_MANY_SYMBOLS); no usable price rows could be read for the window.'
2525|   ],
2526|   [ [ 'prices', 21 ], [ 'actions', 2 ], [ 'intraday', 2 ] ]
2527| ]
2528| over SPX:SUSP SPY:SUSP TOO_MANY_ROWS [
2529|   [
2530|     'File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
2531|   ],
2532|   [
2533|     'No usable corporate action record is available for the suspected split (the actions file is unavailable: TOO_MANY_ROWS); whether a split record exists cannot be determined.'
2534|   ],
2535|   [ [ 'prices', 20 ], [ 'actions', 10001 ] ]
2536| ]
2537| -0 0n undefined
2538| +5 5n undefined
2539| -2 -2n undefined
2540| 123456789012345678901234567891 123456789012345678901234567891n undefined
2541| 5.0 undefined INVALID_NUMBER
2542| + undefined INVALID_NUMBER
2543| --5 undefined INVALID_NUMBER
2544|  5 5n undefined
2545| 0 0 [] [ [ 'PARSE_UNTERMINATED_QUOTE', 1 ] ]
2546| 3 0 [ 2, 3, 4 ] [ [ 'PARSE_UNTERMINATED_QUOTE', 2 ] ]
2547| 4 1 [ 3, 4, 5 ] [ [ 'PARSE_UNTERMINATED_QUOTE', 3 ] ]
2548| 2 1 [ 4 ] [ [ 'PARSE_UNTERMINATED_QUOTE', 4 ] ]
2549| [
2550|   {
2551|     role: 'actions',
2552|     file: 'a',
2553|     row: 2,
2554|     code: 'UNKNOWN_ACTION_TYPE',
2555|     symbol: 'X',
2556|     date: undefined,
2557|     sessionDate: undefined,
2558|     exDate: '2026-03-10',
2559|     actionType: 'mistyped',
2560|     reliableSymbol: true,
2561|     reliableDate: true,
2562|     reliableActionType: true
2563|   }
2564| ]
2565| 
2566| exec
2567| /bin/bash -lc "nl -ba src/core/split-audit.ts|sed -n '783,807p;884,895p'; nl -ba src/core/distribution-audit.ts|sed -n '492,514p;965,996p'; sed -n '240,271p' src/core/types.ts; sed -n '117,151p;459,479p' src/io/csv.ts; grep -nE 'manifest.*(order|sort)|inputManifest.map|input_manifest.map' tests/unit/*.ts; grep -n 'quote\\|quoted' tests/unit/csv-parse.test.ts; grep -nE 'it\\(' tests/unit/repro-r3-astra.test.ts; head -19 src/core/validate.ts; sed -n '1,14p' src/core/decimal.ts" in /home/hatch/workspace/p048-establishment-r4
2568|  succeeded in 0ms:
2569|    783	  // hypothesis must not assert that no record exists — only that no
2570|    784	  // usable record is available because the file is unavailable.
2571|    785	  const counterEvidence: EvidenceItem[] = [{
2572|    786	    formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
2573|    787	    observed: actionsUnavailableCode !== undefined
2574|    788	      ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
2575|    789	      : 'no split action record',
2576|    790	    rowRefs: windowRefs,
2577|    791	    explanation: actionsUnavailableCode !== undefined
2578|    792	      ? 'The actions file is unavailable, so no usable corporate action record can be '
2579|    793	        + 'consulted for this date and the jump cannot be confirmed as a split.'
2580|    794	      : 'No corporate action record declares a split at this date, so the jump '
2581|    795	        + 'cannot be confirmed as a split.',
2582|    796	  }];
2583|    797	  const missingEvidence: string[] = [
2584|    798	    actionsUnavailableCode !== undefined
2585|    799	      ? 'No usable corporate action record is available for the suspected split '
2586|    800	        + `(the actions file is unavailable: ${actionsUnavailableCode}); `
2587|    801	        + 'whether a split record exists cannot be determined.'
2588|    802	      : 'A corporate action record for the suspected split is missing.',
2589|    803	  ];
2590|    804	
2591|    805	  if (volumeSupport === 'SUPPORTS' && volumeRatio !== undefined) {
2592|    806	    supportingEvidence.push({
2593|    807	      formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
2594|    884	    postRowRefs,
2595|    885	    droppedRowRefs,
2596|    886	    // Hard cap (Book §0.3): without an action record a split-like jump is at
2597|    887	    // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
2598|    888	    conclusion: downgradeForDroppedRows(
2599|    889	      volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
2600|    890	    ),
2601|    891	    supportingEvidence,
2602|    892	    counterEvidence,
2603|    893	    alternatives: [...HYPOTHESIS_ALTERNATIVES],
2604|    894	    missingEvidence,
2605|    895	  };
2606|    492	  if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
2607|    493	  if (exRow !== undefined) priceRefs.push(rowRef(exRow));
2608|    494	  const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
2609|    495	
2610|    496	  const supportingEvidence: EvidenceItem[] = [{
2611|    497	    formulaId: 'DIST.ACTION_RECORD',
2612|    498	    observed:
2613|    499	      `cashDividend=${decimalToString(cashDividendAmount)}, `
2614|    500	      + `ordinary=${decimalToString(ordinaryAmount)}, `
2615|    501	      + `capitalGain=${decimalToString(capitalGainAmount)}, `
2616|    502	      + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
2617|    503	      + `unknown=${decimalToString(unknownAmount)}`,
2618|    504	    rowRefs: actionRefs,
2619|    505	    explanation: actions.length === 0
2620|    506	      ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
2621|    507	        + 'the references cite the dropped records, whose amounts are unknown.'
2622|    508	      : config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
2623|    509	        ? `Cash distribution records declare distributions on ${exDate}; same-day records are merged. `
2624|    510	          + 'The cash_dividend records transcribe a Dividends field that already includes capital '
2625|    511	          + 'gains, so the ordinary amount is derived by subtracting the capital-gain total.'
2626|    512	        : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`,
2627|    513	  }];
2628|    514	  if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
2629|    965	    const representative = checksByGroup.get(cluster.groups[0]!)!;
2630|    966	    // Fix-3 M-09: an interval whose endpoints may have been displaced
2631|    967	    // by dropped price rows breaks the cumulative chains (theoretical
2632|    968	    // and observed), exactly like an uncomputable link (R-16): the
2633|    969	    // interval's own multipliers still judge its conclusion (with the
2634|    970	    // dropped-row downgrade), but no cumulative value may silently
2635|    971	    // carry through contested endpoints.
2636|    972	    const chainBroken = representative.droppedPriceRefs.length > 0;
2637|    973	    const observedBase = state.started ? state.observed : new Decimal(1);
2638|    974	    state.observed = !chainBroken && observedBase !== undefined && representative.mDistribution !== undefined
2639|    975	      ? observedBase.mul(representative.mDistribution)
2640|    976	      : undefined;
2641|    977	    for (const interpretation of representative.interpretations) {
2642|    978	      const previous = state.started ? state.theoretical.get(interpretation.kind) : new Decimal(1);
2643|    979	      const cumulative = !chainBroken && previous !== undefined && interpretation.theoreticalMultiplier !== undefined
2644|    980	        ? previous.mul(interpretation.theoreticalMultiplier)
2645|    981	        : undefined;
2646|    982	      state.theoretical.set(interpretation.kind, cumulative);
2647|    983	    }
2648|    984	    state.started = true;
2649|    985	    cumulativeBySymbol.set(symbol, state);
2650|    986	    for (const group of cluster.groups) {
2651|    987	      const check = checksByGroup.get(group)!;
2652|    988	      check.cumulativeObservedMultiplier = state.observed;
2653|    989	      for (const interpretation of check.interpretations) {
2654|    990	        interpretation.cumulativeTheoreticalMultiplier = state.theoretical.get(interpretation.kind);
2655|    991	      }
2656|    992	    }
2657|    993	  }
2658|    994	  return checks;
2659|    995	}
2660|   sessionDate?: string;
2661|   /** Action ex-date (role 'actions'), present only when reliableDate is true. */
2662|   exDate?: string;
2663|   /** Lowercased action_type, present only when reliableActionType is true. */
2664|   actionType?: string;
2665|   /** The symbol cell parsed cleanly and is non-empty (or is the declared default symbol). */
2666|   reliableSymbol: boolean;
2667|   /** The role's date cell parsed cleanly and is a real calendar date. */
2668|   reliableDate: boolean;
2669|   /** The action_type cell parsed cleanly and is non-empty (actions role only). */
2670|   reliableActionType: boolean;
2671| }
2672| 
2673| /** The dropped row's date value for its role, when reliable. */
2674| export function droppedDateOf(entry: DroppedRow): string | undefined {
2675|   if (!entry.reliableDate) return undefined;
2676|   return entry.role === 'prices' ? entry.date
2677|     : entry.role === 'intraday' ? entry.sessionDate
2678|       : entry.exDate;
2679| }
2680| 
2681| /**
2682|  * Whether the dropped row's symbol attribution rules it out for `symbol`:
2683|  * only a reliable symbol different from the check's symbol excludes it.
2684|  * An unreliable symbol could belong to any symbol.
2685|  */
2686| export function droppedSymbolExcluded(entry: DroppedRow, symbol: string): boolean {
2687|   return entry.reliableSymbol && entry.symbol !== symbol;
2688| }
2689| 
2690| /**
2691|  * A dropped row bearing on one check, with whether its attribution to
2692|     const char = text[index];
2693|     if (char === '\r') {
2694|       lines += 1;
2695|       if (text[index + 1] === '\n') index += 1;
2696|     } else if (char === '\n') {
2697|       lines += 1;
2698|     }
2699|   }
2700|   return lines;
2701| }
2702| 
2703| /**
2704|  * Fix-2 N-11: one tokenizer state machine splits records, extracts
2705|  * cells, and reports each record's physical start line, so record
2706|  * boundaries can never diverge between a scan pass and a parse pass
2707|  * (the old two-pass design rejected whole files with
2708|  * PARSE_STRUCTURE_MISMATCH on malformed trailing quotes).
2709|  *
2710|  * Semantics:
2711|  * - a quote opens a quoted field only at field start (C-02: a quote
2712|  *   inside an unquoted field, e.g. symbol AB"CD, is literal text);
2713|  *   inside quotes `""` is an escaped quote and separators/delimiters
2714|  *   are literal (physical lines still advance);
2715|  * - a closing quote followed by a character other than a delimiter,
2716|  *   separator, or EOF is malformed: the record carries an INVALID_CSV
2717|  *   error, the field continues as unquoted text to the next delimiter,
2718|  *   and the record is dropped with its true start line while later
2719|  *   records parse normally;
2720|  * - a quoted field unterminated at EOF carries a
2721|  *   PARSE_UNTERMINATED_QUOTE error on its record;
2722|  * - every separator ends a record, so text ending in a separator
2723|  *   yields a trailing single-empty-field record; empty text yields [].
2724|  */
2725| function tokenizeCsv(text: string): TokenizedRecord[] {
2726|   if (text === '') return [];
2727|     firstDataRecord ??= record.cells;
2728|     result.dataRowCount += 1 + record.swallowedLines.length;
2729|   }
2730| 
2731|   const headerCellCount = firstDataRecord?.filter((cell) => STANDARD_FIELDS.has(normalizeHeader(cell))).length ?? 0;
2732|   if (headerCellCount >= 2) {
2733|     report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
2734|     result.unavailableCode = 'MULTI_LAYER_HEADER';
2735|     return result;
2736|   }
2737|   if (result.dataRowCount > schema.maxRows) {
2738|     report('TOO_MANY_ROWS', `The file has ${result.dataRowCount} data rows. The limit is ${schema.maxRows}.`);
2739|     result.unavailableCode = 'TOO_MANY_ROWS';
2740|     return result;
2741|   }
2742| 
2743|   const columns = resolveColumns(schema, result.header, options, report);
2744|   if (!columns || result.issues.length > 0) {
2745|     // Header structure rejection: the file as a whole is unavailable
2746|     // (fix-3 M-04), under the first structural error code.
2747|     result.unavailableCode = result.issues.find((issue) => issue.severity === 'ERROR')?.code
2748| tests/unit/repro-r11-r12-r14-traceability.test.ts:65:    const identities = report.inputManifest.map((m) => `${m.role}:${m.fileName}`);
2749| tests/unit/repro-r2-status.test.ts:125:    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
2750| tests/unit/repro-r2-status.test.ts:151:    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
2751| tests/unit/repro-r3-coordinator.test.ts:441:    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
2752| tests/unit/worker.test.ts:47:    expect(result.report.inputManifest.map((entry) => entry.role)).toEqual(['prices', 'actions']);
2753| 34:  it('handles CRLF, quoted commas and embedded newlines with correct line tracking', () => {
2754| 54:  it('second malformed field (symbol) must not be trusted for session attribution', async () => {
2755| 74:  it('second malformed field (action_type) must not be trusted as known cash', async () => {
2756| 95:  it('a swallowed conflicting bar must not leave the session CONSISTENT', async () => {
2757| 129:  it('conflicting duplicate daily bars: session is INDETERMINATE in both orders', async () => {
2758| 148:  it('an over-limit actions file marks split hypotheses as lacking action input', async () => {
2759| 170:  it('dropped cash row dated after the interval does not downgrade it', async () => {
2760| 192:  it('missingEvidence does not claim the row is certainly inside the interval', async () => {
2761| 214:  it('an unterminated lone quote counts as a data record', async () => {
2762| 234:  it('volume=-1 is a parsed domain violation (CONFIRMED), not a parse failure', async () => {
2763| import { LIMITS, type CorporateAction, type IntradayBar, type PriceRow, type ValidationIssue } from './types';
2764| 
2765| interface ValidationResult<T> {
2766|   rows: T[];
2767|   issues: ValidationIssue[];
2768| }
2769| 
2770| type SourceRow = Pick<PriceRow, 'sourceFile' | 'sourceRow'>;
2771| type OhlcRow = Pick<PriceRow, 'open' | 'high' | 'low' | 'close' | 'sourceFile' | 'sourceRow'>;
2772| 
2773| function rowIssue(
2774|   row: SourceRow,
2775|   code: string,
2776|   message: string,
2777|   field?: string,
2778|   severity: ValidationIssue['severity'] = 'ERROR',
2779| ): ValidationIssue {
2780|   return { code, message, severity, file: row.sourceFile, row: row.sourceRow, field };
2781| }
2782| import Decimal from 'decimal.js';
2783| 
2784| Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_EVEN });
2785| 
2786| export function decimalFromBigInt(value: bigint): Decimal {
2787|   return new Decimal(value.toString());
2788| }
2789| 
2790| export function decimalToString(value: Decimal): string {
2791|   // C-03: fixed notation expands extreme exponents without bound
2792|   // (1e999999 -> a million characters). Values whose adjusted exponent
2793|   // exceeds ±30 serialize in scientific notation instead; values inside
2794|   // the range (including every fixture) keep the exact fixed form the
2795|   // Python oracle produces.
2796| 
2797| exec
2798| /bin/bash -lc "sed -n '135,155p;220,251p' src/core/session-audit.ts; sed -n '20,26p;40,50p' src/core/validate.ts; sed -n '76,123p' src/worker/audit.worker.ts; sed -n '510,535p' src/core/evidence.ts; sed -n '84,106p' tests/unit/repro-r3-coordinator.test.ts; grep -n 'M-0\\|M-10' 05_code_review/REVIEW_REPORT_R3.md|tail -14; grep -nE 'reliableActionType|actionType' tests/unit/repro-r2-dropped.test.ts; git status --short" in /home/hatch/workspace/p048-establishment-r4
2799|  succeeded in 0ms:
2800| function aggregateMatchesDaily(
2801|   aggregate: SessionAggregate | undefined,
2802|   daily: PriceRow | undefined,
2803|   config: AuditConfig,
2804| ): boolean | undefined {
2805|   if (aggregate === undefined || daily === undefined) return undefined;
2806|   const priceFields: [Decimal, Decimal][] = [
2807|     [aggregate.open, daily.open],
2808|     [aggregate.high, daily.high],
2809|     [aggregate.low, daily.low],
2810|     [aggregate.close, daily.close],
2811|   ];
2812|   const pricesMatch = priceFields.every(([value, dailyValue]) =>
2813|     withinRelativeTolerance(value, dailyValue, config.sessionPriceTolerancePct));
2814|   const volumeMatches = withinRelativeTolerance(
2815|     decimalFromBigInt(aggregate.volume),
2816|     decimalFromBigInt(daily.volume),
2817|     config.sessionVolumeTolerancePct,
2818|   );
2819|   return pricesMatch && volumeMatches;
2820| }
2821|   let code: string | undefined;
2822|   if (
2823|     ordered === undefined
2824|     || daily === undefined
2825|     || regularOnly === undefined
2826|     || unknownBars.length > 0
2827|     || dropped.length > 0
2828|     // Fix-3 M-03: a dropped daily bar for this session date (for
2829|     // example a competing duplicate removed by validation) makes the
2830|     // comparison benchmark ambiguous or missing, so the session
2831|     // cannot be verified either way.
2832|     || droppedPrices.length > 0
2833|   ) {
2834|     // Missing daily bar, missing regular bars, unparseable timestamps, or an
2835|     // unknown label: no verified regular-session conclusion is possible.
2836|     conclusion = 'INDETERMINATE';
2837|   } else if (regularMatchesDaily === true && allMatchesDaily === true) {
2838|     conclusion = 'CONSISTENT';
2839|   } else if (regularMatchesDaily === true && allMatchesDaily === false) {
2840|     conclusion = 'SUSPECTED_ANOMALY';
2841|     code = 'SESSION_CONTAMINATION_SUSPECTED';
2842|   } else if (regularMatchesDaily === false && allMatchesDaily === true) {
2843|     conclusion = 'SUSPECTED_ANOMALY';
2844|     code = 'SESSION_CONTAMINATION_SUSPECTED';
2845|   } else {
2846|     conclusion = 'CONFIRMED_INCONSISTENCY';
2847|   }
2848| 
2849|   // R-08 (Plan §0.5): the comparison presumes the daily and intraday series
2850|   // share declared price/volume bases. With either basis UNKNOWN a numeric
2851|   // match stays conditional (INDETERMINATE) and a numeric mismatch cannot
2852|   // be confirmed (SUSPECTED_ANOMALY); SUSPECTED outcomes are unchanged.
2853| 
2854| function limitExceeded<T>(code: string, message: string): ValidationResult<T> {
2855|   return { rows: [], issues: [{ code, severity: 'ERROR', message }] };
2856| }
2857| 
2858| function validateOhlc(row: OhlcRow, issues: ValidationIssue[]): void {
2859|   const { open, high, low, close } = row;
2860| 
2861| export function validatePriceRows(rows: PriceRow[]): ValidationResult<PriceRow> {
2862|   if (rows.length > LIMITS.maxPriceRows) {
2863|     return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} price rows. The limit is ${LIMITS.maxPriceRows}.`);
2864|   }
2865| 
2866|   const symbolCount = new Set(rows.map((row) => row.symbol)).size;
2867|   if (symbolCount > LIMITS.maxSymbols) {
2868|     return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
2869|   }
2870| 
2871| }
2872| 
2873| function buildTimeline(prices: readonly PriceRow[]): TimelineSeries[] {
2874|   const bySymbol = new Map<string, PriceRow[]>();
2875|   for (const row of prices) {
2876|     const rows = bySymbol.get(row.symbol);
2877|     if (rows) rows.push(row);
2878|     else bySymbol.set(row.symbol, [row]);
2879|   }
2880|   return [...bySymbol.entries()]
2881|     .sort(([a], [b]) => (a < b ? -1 : a === b ? 0 : 1))
2882|     .map(([symbol, rows]) => {
2883|       const sorted = [...rows].sort((a, b) => (a.date < b.date ? -1 : a.date === b.date ? 0 : 1));
2884|       return {
2885|         symbol,
2886|         points: sorted.map((row) => ({
2887|           date: row.date,
2888|           close: decimalToString(row.close),
2889|           ...(row.adjClose !== undefined ? { adjClose: decimalToString(row.adjClose) } : {}),
2890|         })),
2891|         volumes: sorted.map((row) => ({ date: row.date, volume: row.volume.toString() })),
2892|       };
2893|     });
2894| }
2895| 
2896| async function runAuditPipeline(
2897|   request: Extract<WorkerRequest, { type: 'AUDIT' }>,
2898|   post: Post,
2899| ): Promise<void> {
2900|   const { requestId, files, mappings, defaultSymbol, config } = request;
2901|   const progress = (percent: number, stage: string) => post({ type: 'PROGRESS', requestId, percent, stage });
2902|   const isCancelled = () => cancelledRequestIds.has(requestId);
2903| 
2904|   if (isCancelled()) return postCancelled(requestId, post);
2905| 
2906|   const pricesFile = findFile(files, 'prices');
2907|   if (!pricesFile) {
2908|     post({
2909|       type: 'ERROR',
2910|       requestId,
2911|       code: 'MISSING_PRICES',
2912|       message: 'A daily prices CSV is required before an audit can run.',
2913|     });
2914|     return;
2915|   }
2916| 
2917|   // Fix-2 N-05 (superseding R-11's collision-only scheme): a file's
2918|   // identity is always `${role}:${fileName}`. Roles are unique per
2919|         'The file may have been edited, truncated, or merged from multiple exports after creation.',
2920|       ],
2921|       missingEvidence: [
2922|         issue.field !== undefined
2923|           ? `A corrected value for field "${issue.field}", or the original unedited export, is needed to clear this issue.`
2924|           : 'A corrected source file, or the original unedited export, is needed to clear this issue.',
2925|       ],
2926|     };
2927|   });
2928| }
2929|         role: 'prices', fileName: 'prices.csv',
2930|         text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
2931|           'Y,X,2026-03-12,50,50,50,50,50,2',
2932|           ...SPLIT_PRICES.slice(7)].join('\n'),
2933|       },
2934|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, SPLIT_ACTION].join('\n') },
2935|     ]);
2936|     const finding = splitFinding(report);
2937|     expect(finding).toBeDefined();
2938|     expect(finding!.status).not.toBe('CONSISTENT');
2939|   });
2940| 
2941|   it('extra date-like cell must not move a dropped price row outside the window', async () => {
2942|     // 9-cell ragged row: index extraction reads date 2026-03-03
2943|     // (before the full pre window, hence "not covered"), while the
2944|     // row's remaining cells describe 2026-03-12. Spec-correct:
2945|     // unattributable, so the split check downgrades.
2946|     const report = await runWorker('p1b', [
2947|       {
2948|         role: 'prices', fileName: 'prices.csv',
2949|         text: [PRICE_HEADER, ...SPLIT_PRICES.slice(0, 6),
2950|           'X,2026-03-03,2026-03-12,50,50,50,50,50,2',
2951|           ...SPLIT_PRICES.slice(7)].join('\n'),
2952| 149:### 5.8 M-08 ragged 行字段错位使被删行被误归属（协调员新增）
2953| 153:- **问题**：ragged 行（单元格数 ≠ 表头）按固定列索引提取 symbol/date。多出单元格使字段错位时，提取值是猜测：前导杂散单元格使 symbol 读成他值、date 读成空；多出日期状单元格使 date 读成窗口外日期。与 M-01 同属归属可靠性契约，但机制不同（M-01 的修复不覆盖 ragged）。
2954| 160:### 5.9 M-09 被删价格行区间的累计链未断裂（协调员新增）
2955| 170:### 5.10 M-10 带符号整数被分类为解析失败而非域违反（协调员提升 Astra 观察）
2956| 176:- **复现**：`repro-r3-astra.test.ts` M-10。
2957| 191:- **回归抽查**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 合计 0；1000 扰动 Worker 路径 0 CONFIRMED/0 CONSISTENT 且检测数 >300 非空转；固定 createdAt 字节确定性成立。性能门禁：manifest 精确行数 + 植入异常存在断言在位，但行数证明的是逻辑记录规模而非有效行数——协调员同意 Astra 意见，fix-3 应补有效行数断言（解析/验证错误为 0、validated rows 精确计数、植入异常精确匹配），本轮不另计 M 项（M-07 为其计数一致性反例，已计 P1）。
2958| 195:1. **归属可靠性统一化（P0 根因组）**：tokenizer 记录全部不可靠字段（M-01）；未终止引号尾部按归属不明传播（M-02）；ragged 行归属不可提取（M-08）。三者同一契约：提取值不可靠时一律走不可归属保守通道。此组同时关闭 R-04/R-05/N-02/N-11/N-14 的 PARTIALLY_FIXED。
2959| 196:2. **被删日线传播至 session（M-03）**：checkSessions 接收 droppedPrices，同日竞争日线降 INDETERMINATE。
2960| 197:3. **文件级完整性传播（M-04）+ 计数一致性（M-07）**：整体拒绝产生文件级缺失事实；计数与处理共用空记录判定。
2961| 198:4. **保守范围与呈现收紧**：M-05 日期有界过滤、M-06 证据措辞、M-10 带符号整数文法、M-09 累计链断裂对齐。
2962| 209:| `evidence/review/astra_final_round3.md` | 复审最终答复提取件（逐条裁定、20 组矩阵、M-01–M-07、新代码面、总评） |
2963| 210:| `evidence/review/repro-r3-astra.test.ts` | Astra 新发现复现（M-01×2、M-02、M-03、M-04、M-05、M-06、M-07、M-10） |
2964| 211:| `evidence/review/repro-r3-coordinator.test.ts` | 协调员探针（M-08×2、M-09 + 16 项对照：窗口/区间边缘、双向降级、验证通道、跨 symbol、tokenizer、文件身份） |
2965| 217:未验证事项（如实记录）：loadSeq 反向并发的真实浏览器时序（静态追踪 + flow 11 部分覆盖）；M-09 的累计值无用户面呈现（grep 核实，未做 UI 全量走查）；与 PapaParse 的历史行为差分等价性（延续 R2 记录）；性能门禁本轮首跑受并发负载影响、空闲重跑通过（min-of-3 口径不变）。
2966| 170:        symbol: 'X', exDate: '2026-03-11', actionType: 'cash_dividend',
2967| 171:        reliableSymbol: true, reliableDate: true, reliableActionType: true,
2968| 413:        symbol: 'X', exDate: '2026-03-11', actionType: 'cash_dividend',
2969| 414:        reliableSymbol: true, reliableDate: true, reliableActionType: true,
2970| ?? evidence/review/astra_output_round4.txt
2971| ?? evidence/review/astra_prompt_round4.md
2972| 
2973| codex
2974| 全量单测重跑已通过，33 个文件共 301 项。组合测试发现一个会漏降级的边界情况：记录已经多出列，末尾又有未闭合引号，解析器仍信任前面的归属字段。我会用拆股、分配和 session 三条路径分别确认影响。
2975| exec
2976| /bin/bash -lc "cat >>/tmp/p.ts <<'EOF'
2977| await run('K1s',[...p,'Y,X,2026-03-10,50,50,50,50,50,\"2'],r,i,true)
2978| await run('K1d',f,[...g,'Y,X,2026-03-10,cash_dividend,2,,\"bad'],null,true)
2979| await run('K1i',[P,x],[A,s],[I,i[1],'Y,X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,\"2'],true)
2980| await run('K1c',[...p,'Y,X,2026-03-10,50,50,50,50,50,2'],r,i,true)
2981| await run('K2',p,[A,z+'stock_split,,-2,1'],null,true)
2982| await run('K3',p,[A,z+'\"cash_\"dividend,2,,'],null,true)
2983| await run('K4',[P,...Array.from({length:21},(_,j)=>j+x)],null,null,true)
````

