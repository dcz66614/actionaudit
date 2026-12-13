## evidence/review/astra_output_round3.txt (part 2/4)
SHA-256: 4f0b7b74d163aabb3f5503979e5e7195e46c9ae7338f810226da283ea1e40796
Bytes: 317419
Lines: 5695
Part: 2/4, lines 1211-2953

````text
1211| repro-r2-status.test.ts:186:  it('a parsed but misdirected split ratio still confirms (deterministic contradi
1212| repro-r2-status.test.ts:204:  it('recorded 21:10 with observed 1.9 stays SUSPECTED: the 2.0 candidate is not 
1213| repro-r2-status.test.ts:223:  it('a separated alternative still confirms: recorded 3:1 with observed 2.0', ()
1214| repro-r22-r23-r24-input.test.ts:15:  it('a field the user unmapped contributes no values', () => {
1215| repro-r22-r23-r24-input.test.ts:26:  it('a required field mapped to the sentinel is a missing-column error', 
1216| repro-r22-r23-r24-input.test.ts:36:  it('preview keeps a quoted comma header as one column', () => {
1217| repro-r22-r23-r24-input.test.ts:48:  it('the valid second row for the same symbol+date survives validation', 
1218| 
1219| exec
1220| /bin/bash -lc "tail /tmp/r3unit; sed -n '89,97p;238,260p' tests/unit/repro-r2-dropped.test.ts; grep -nE 'anchorIssue|[Dd]ropped|VALIDATION|[Ss]ort' src/core/audit.ts; grep -nE 'UNKNOWN|missingAmount|theoretical|splitFactorUnknown' src/core/distribution-audit.ts; grep -nE 'loadSeq|Load|loading|Demo|runAudit|disabled' src/ui/{App,ImportWizard}.tsx; grep -nE 'status|1000|expect|it\\(' tests/unit/audit.test.ts |tail -46; grep -nE 'it\\(|exec|expected.json' tests/unit/oracle-parity.test.ts; ls tests/e2e; grep -nE 'max.*Rows' src/core/types.ts" in /home/hatch/workspace/p048-establishment-r3
1221|  succeeded in 355ms:
1222|      × is deterministic: repeated oracle runs are byte-identical 218ms
1223|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 121ms
1224|      × orders bars by actual instant across differing UTC offsets 177ms
1225|      × keeps file order for bars sharing the same instant 200ms
1226|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 185ms
1227|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 229ms
1228|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 464ms
1229|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 209ms
1230|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 192ms
1231|      × never confirms a split without an action record (AA-03 guard) 218ms
1232|         text: [INTRA_HEADER,
1233|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1',
1234|           'X,2026-02-30,2026-02-30T10:00:00Z,regular,100,100,100,100,1',
1235|         ].join('\n'),
1236|       },
1237|     ]);
1238|     const session = report.findings.find(
1239|       (f) => f.category === 'SESSION' && f.eventDate === '2026-03-10',
1240|     );
1241|         role: 'prices', fileName: 'prices.csv',
1242|         text: [PRICE_HEADER,
1243|           'X,2026-03-09,100,100,100,100,100,1',
1244|           'X,2026-03-10,100,100,100,100,100,1',
1245|           'X,2026-03-11,50,50,50,50,50,2',
1246|           'X,2026-03-12,50,50,50,abc,50,2',
1247|           'X,2026-03-13,50,50,50,50,50,2',
1248|         ].join('\n'),
1249|       },
1250|       {
1251|         role: 'actions', fileName: 'actions.csv',
1252|         text: [ACTION_HEADER, 'X,2026-03-11,stock_split,,2,1'].join('\n'),
1253|       },
1254|     ]);
1255|     const split = report.findings.find((f) => f.category === 'SPLIT');
1256|     // Spec-correct (§6.5 sufficient input): a dropped row inside the
1257|     // judged window means the window input is incomplete.
1258|     expect(split?.status).not.toBe('CONSISTENT');
1259|   });
1260| });
1261| 
1262| // --- Fix-2 ruling branches beyond the round-2 repro set ---------------
1263| 
1264| 36:  VALIDATION: 3,
1265| 56: * VALIDATION), then symbol, event date, and the first supporting row
1266| 106:  const limitations = [...files].sort(compareText).map((file) =>
1267| 117:function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
1268| 120:    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
1269| 139:        input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
1270| 142:        input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
1271| 147:        input.prices, input.actions, config, input.droppedActions ?? [], input.droppedPrices ?? [],
1272| 151:      checkSessions(input.prices, input.intraday, config, input.droppedIntraday ?? []),
1273| 157:    .sort(compareDrafts)
1274| 164:    inputManifest: sortedManifest(input.manifest),
1275| 28:  | 'UNKNOWN_COUNTED';
1276| 42:  theoreticalMultiplier?: Decimal;
1277| 99:  UNKNOWN_COUNTED: 'ordinary, capital-gain, and unknown distributions counted once',
1278| 152:    case 'UNKNOWN_COUNTED':
1279| 158:  'ORDINARY_ONLY', 'TOTAL', 'DOUBLE_COUNT', 'UNKNOWN_COUNTED',
1280| 164: * theoretical multiplier is the product of the per-event multipliers
1281| 181:    // leaves the theoretical multiplier undefined so the cumulative
1282| 182:    // theoretical chain breaks instead of continuing as if the unknown
1283| 189:      interpretation.theoreticalMultiplier = product;
1284| 191:    if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
1285| 192:      interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
1286| 203:    const { theoreticalMultiplier } = interpretation;
1287| 204:    if (mObserved === undefined || theoreticalMultiplier === undefined) continue;
1288| 206:      mObserved, theoreticalMultiplier, DISTRIBUTION_MATCH_TOLERANCE_PCT,
1289| 254:  if (config.adjCloseSemantics === 'UNKNOWN') {
1290| 287:  if (config.dividendsFieldSemantics === 'UNKNOWN') {
1291| 303:    if (config.priceBasis === 'UNKNOWN') {
1292| 316:  // may sit on different bases. Under an UNKNOWN basis every would-be
1293| 320:    config.priceBasis === 'UNKNOWN'
1294| 376:  // declaration). Under ORDINARY_ONLY (and UNKNOWN, where interpretations
1295| 403:  const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
1296| 456:  const splitFactorUnknown = droppedSplits.length > 0;
1297| 457:  if (splitFactorUnknown) mDistribution = undefined;
1298| 459:  const theoryBroken = missingAmount || currencyConflict || ordinaryNegative;
1299| 460:  const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
1300| 536:    if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1301| 540:      expected: decimalToString(interpretation.theoreticalMultiplier),
1302| 608:    if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1303| 613:      expected: decimalToString(interpretation.theoreticalMultiplier),
1304| 625:        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1305| 643:        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1306| 677:  if (missingAmount) {
1307| 707:  if (config.adjCloseSemantics === 'UNKNOWN') {
1308| 710:  if (config.dividendsFieldSemantics === 'UNKNOWN') {
1309| 713:  if (config.priceBasis === 'UNKNOWN') {
1310| 906:    theoretical: Map<DistributionInterpretationKind, Decimal | undefined>;
1311| 913:      theoretical: new Map(),
1312| 921:      const previous = state.started ? state.theoretical.get(interpretation.kind) : new Decimal(1);
1313| 922:      const cumulative = previous !== undefined && interpretation.theoreticalMultiplier !== undefined
1314| 923:        ? previous.mul(interpretation.theoreticalMultiplier)
1315| 925:      state.theoretical.set(interpretation.kind, cumulative);
1316| 933:        interpretation.cumulativeTheoreticalMultiplier = state.theoretical.get(interpretation.kind);
1317| src/ui/App.tsx:39:  // disabled until every pending read has landed.
1318| src/ui/App.tsx:40:  const [loadingRoles, setLoadingRoles] = useState<ReadonlySet<FileRole>>(new Set());
1319| src/ui/App.tsx:56:  const handleLoadingChange = useCallback((role: FileRole, loading: boolean) => {
1320| src/ui/App.tsx:57:    setLoadingRoles((previous) => {
1321| src/ui/App.tsx:59:      if (loading) next.add(role);
1322| src/ui/App.tsx:69:  // and the loading flag clears only for the current generation.
1323| src/ui/App.tsx:70:  const loadSeqRef = useRef<Record<FileRole, number>>({ prices: 0, actions: 0, intraday: 0 });
1324| src/ui/App.tsx:71:  const beginLoad = useCallback((role: FileRole): number => {
1325| src/ui/App.tsx:72:    const seq = ++loadSeqRef.current[role];
1326| src/ui/App.tsx:73:    handleLoadingChange(role, true);
1327| src/ui/App.tsx:75:  }, [handleLoadingChange]);
1328| src/ui/App.tsx:76:  const isLoadCurrent = useCallback(
1329| src/ui/App.tsx:77:    (role: FileRole, seq: number): boolean => loadSeqRef.current[role] === seq,
1330| src/ui/App.tsx:80:  const endLoad = useCallback((role: FileRole, seq: number) => {
1331| src/ui/App.tsx:81:    if (loadSeqRef.current[role] === seq) handleLoadingChange(role, false);
1332| src/ui/App.tsx:82:  }, [handleLoadingChange]);
1333| src/ui/App.tsx:83:  const invalidateLoad = useCallback((role: FileRole) => {
1334| src/ui/App.tsx:84:    loadSeqRef.current[role] += 1;
1335| src/ui/App.tsx:85:    handleLoadingChange(role, false);
1336| src/ui/App.tsx:86:  }, [handleLoadingChange]);
1337| src/ui/App.tsx:132:  const loadDemo = useCallback(async () => {
1338| src/ui/App.tsx:138:    // clear its loading flag early).
1339| src/ui/App.tsx:139:    const pricesSeq = beginLoad('prices');
1340| src/ui/App.tsx:140:    const actionsSeq = beginLoad('actions');
1341| src/ui/App.tsx:148:        ...(isLoadCurrent('prices', pricesSeq) ? { prices: pricesSlot } : {}),
1342| src/ui/App.tsx:149:        ...(isLoadCurrent('actions', actionsSeq) ? { actions: actionsSlot } : {}),
1343| src/ui/App.tsx:153:      endLoad('prices', pricesSeq);
1344| src/ui/App.tsx:154:      endLoad('actions', actionsSeq);
1345| src/ui/App.tsx:156:  }, [beginLoad, endLoad, isLoadCurrent]);
1346| src/ui/App.tsx:158:  const runAudit = useCallback(async () => {
1347| src/ui/App.tsx:257:            loadingRoles={loadingRoles}
1348| src/ui/App.tsx:258:            beginLoad={beginLoad}
1349| src/ui/App.tsx:259:            isLoadCurrent={isLoadCurrent}
1350| src/ui/App.tsx:260:            endLoad={endLoad}
1351| src/ui/App.tsx:261:            invalidateLoad={invalidateLoad}
1352| src/ui/App.tsx:264:            onLoadDemo={() => void loadDemo()}
1353| src/ui/App.tsx:271:              disabled={!importReady || loadingRoles.size > 0}
1354| src/ui/App.tsx:294:              disabled={!importReady || !configReady || loadingRoles.size > 0}
1355| src/ui/App.tsx:295:              onClick={() => void runAudit()}
1356| src/ui/ImportWizard.tsx:88:  loadingRoles: ReadonlySet<FileRole>;
1357| src/ui/ImportWizard.tsx:92:   * beginLoad allocates a generation and marks the role loading;
1358| src/ui/ImportWizard.tsx:93:   * endLoad clears loading only for the current generation;
1359| src/ui/ImportWizard.tsx:94:   * invalidateLoad supersedes any in-flight read (slot removal).
1360| src/ui/ImportWizard.tsx:96:  beginLoad: (role: FileRole) => number;
1361| src/ui/ImportWizard.tsx:97:  isLoadCurrent: (role: FileRole, seq: number) => boolean;
1362| src/ui/ImportWizard.tsx:98:  endLoad: (role: FileRole, seq: number) => void;
1363| src/ui/ImportWizard.tsx:99:  invalidateLoad: (role: FileRole) => void;
1364| src/ui/ImportWizard.tsx:102:  onLoadDemo: () => void;
1365| src/ui/ImportWizard.tsx:106:  slots, onSlotsChange, loadingRoles,
1366| src/ui/ImportWizard.tsx:107:  beginLoad, isLoadCurrent, endLoad, invalidateLoad,
1367| src/ui/ImportWizard.tsx:108:  defaultSymbol, onDefaultSymbolChange, onLoadDemo,
1368| src/ui/ImportWizard.tsx:112:    const seq = beginLoad(role);
1369| src/ui/ImportWizard.tsx:115:      if (!isLoadCurrent(role, seq)) return;
1370| src/ui/ImportWizard.tsx:118:      endLoad(role, seq);
1371| src/ui/ImportWizard.tsx:134:    invalidateLoad(role);
1372| src/ui/ImportWizard.tsx:146:        <button type="button" className="btn btn-secondary" data-testid="load-demo" onClick={onLoadDemo}>
1373| src/ui/ImportWizard.tsx:147:          Load demo data
1374| src/ui/ImportWizard.tsx:174:            {loadingRoles.has(role) ? (
1375| src/ui/ImportWizard.tsx:175:              <p className="muted" data-testid={`slot-loading-${role}`}>Reading file…</p>
1376| 190:    expect(splits).toHaveLength(1);
1377| 191:    expect(splits[0]?.status).toBe('CONFIRMED_INCONSISTENCY');
1378| 192:    expect(splits[0]?.code).toBe('SPLIT_FACTOR_MISMATCH');
1379| 193:    expect(validateAuditReportShape(report)).toEqual([]);
1380| 198:  it('serializes byte-identically for identical input, config, and createdAt', async () => {
1381| 201:    expect(second).toBe(first);
1382| 204:  it('changing createdAt changes only the created_at line', async () => {
1383| 206:    const a = serializeReport(runAudit(input, config, issues, { createdAt: CREATED_AT })).split('\n');
1384| 208:      runAudit(input, config, issues, { createdAt: '2026-12-14T02:00:00.000Z' }),
1385| 209:    ).split('\n');
1386| 210:    expect(b).toHaveLength(a.length);
1387| 212:    expect(differing).toHaveLength(1);
1388| 213:    expect(differing[0]).toContain('"created_at"');
1389| 216:  it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
1390| 219:    expect(splits.length).toBeGreaterThan(0);
1391| 220:    expect(splits.some((finding) => finding.status === 'CONSISTENT')).toBe(false);
1392| 221:    expect(splits[0]?.status).toBe('INDETERMINATE');
1393| 224:  it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
1394| 227:    expect(distributions).toHaveLength(1);
1395| 228:    expect(distributions[0]?.status).toBe('INDETERMINATE');
1396| 233:  it('maps ERROR and WARNING issues to findings anchored on real rows', async () => {
1397| 251:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
1398| 253:    expect(validations).toHaveLength(2);
1399| 256:    expect(error?.status).toBe('CONFIRMED_INCONSISTENCY');
1400| 257:    expect(error?.severity).toBe('HIGH');
1401| 258:    expect(error?.supportingEvidence[0]?.formulaId).toBe('VALIDATION.DUPLICATE_SYMBOL_DATE');
1402| 259:    expect(error?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 4 }]);
1403| 260:    expect(error?.eventDate).toBe('2026-03-06');
1404| 261:    expect(error?.symbol).toBe('SYNTH');
1405| 264:    expect(warning?.status).toBe('SUSPECTED_ANOMALY');
1406| 265:    expect(warning?.severity).toBe('LOW');
1407| 266:    expect(warning?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 1 }]);
1408| 267:    expect(warning?.supportingEvidence[0]?.explanation).toContain('header row');
1409| 269:    expect(validateAuditReportShape(report)).toEqual([]);
1410| 270:    expect(report.limitations.some((line) => line.includes('prices.csv') && line.includes('parsed'))).toBe(true);
1411| 273:  it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
1412| 278:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
1413| 280:    expect(validations).toHaveLength(1);
1414| 282:    expect(validations[0]?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices:prices.csv', row: 1 }]);
1415| 283:    expect(validateAuditReportShape(report)).toEqual([]);
1416| 286:  it('severity mapping follows the four-state rule with the validation WARNING exception', () => {
1417| 287:    expect(severityForStatus('CONFIRMED_INCONSISTENCY')).toBe('HIGH');
1418| 288:    expect(severityForStatus('SUSPECTED_ANOMALY')).toBe('MEDIUM');
1419| 289:    expect(severityForStatus('INDETERMINATE')).toBe('LOW');
1420| 290:    expect(severityForStatus('CONSISTENT')).toBe('INFO');
1421| 291:    expect(severityForStatus('SUSPECTED_ANOMALY', 'VALIDATION')).toBe('LOW');
1422| 1:import { execFileSync } from 'node:child_process';
1423| 20:  const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1424| 25:  it('ships exactly the eight frozen fixtures with hand-written expectations', () => {
1425| 30:      expect(existsSync(join(dir, 'expected.json')), `${id} expected.json`).toBe(true);
1426| 41:    it(`${id}: oracle output equals the hand-derived expected values`, () => {
1427| 43:        readFileSync(join(process.cwd(), 'tests', 'fixtures', id, 'expected.json'), 'utf8'),
1428| 49:  it('is deterministic: repeated oracle runs are byte-identical', () => {
1429| 51:    const first = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1430| 52:    const second = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1431| 65:      const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1432| 74:      readFileSync(join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'expected.json'), 'utf8'),
1433| 79:  it('aggregates AA-07 sessions by timestamp order when intraday rows are shuffled', () => {
1434| 83:    ).trim().split('\n');
1435| 91:  it('orders bars by actual instant across differing UTC offsets', () => {
1436| 95:    ).trim().split('\n');
1437| 107:  it('keeps file order for bars sharing the same instant', () => {
1438| 123:  it('orders sub-millisecond bars by instant in TS and oracle alike (R-10)', () => {
1439| 157:      const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1440| 174:  it('N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle', () => {
1441| 195:  it('N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS', () => {
1442| 225:  it('N-09 missing-amount chain break and AdjClose-independent theory chain agree', () => {
1443| 280:  it('N-09 same-day multi-split: oracle accumulates both factors without crashing', () => {
1444| 301:  it('never confirms a split without an action record (AA-03 guard)', () => {
1445| audit-flow.spec.ts
1446| helpers.ts
1447| 112:  maxPriceRows: 100_000,
1448| 113:  maxActionRows: 10_000,
1449| 114:  maxIntradayRows: 250_000,
1450| 
1451| exec
1452| /bin/bash -lc "tail -20 /tmp/r3unit; python3 oracle/reference_math.py tests/fixtures/AA-01|head; grep -nE 'anchorIssue|manifest|issue.file|INVALID_NUMBER|CONFIRMED_CODES' src/core/evidence.ts; sed -n '143,154p' src/ui/App.tsx; grep -nE 'test\\(|row_count' tests/e2e/audit-flow.spec.ts|tail -18; grep -nE '1000|1_000' tests/unit/*.ts|head; grep -nE 'def |import ' oracle/reference_math.py|tail -30; grep -nE 'ref.file|rowRefs|Showing' src/{io/export.ts,ui/*.tsx}|head -20; sed -n '44,98p' tests/unit/audit.test.ts" in /home/hatch/workspace/p048-establishment-r3
1453|  succeeded in 441ms:
1454|      × AA-02: oracle output equals the hand-derived expected values 252ms
1455|      × AA-03: oracle output equals the hand-derived expected values 152ms
1456|      × AA-04: oracle output equals the hand-derived expected values 173ms
1457|      × AA-05: oracle output equals the hand-derived expected values 199ms
1458|      × AA-06: oracle output equals the hand-derived expected values 208ms
1459|      × AA-07: oracle output equals the hand-derived expected values 124ms
1460|      × AA-08: oracle output equals the hand-derived expected values 271ms
1461|      × is deterministic: repeated oracle runs are byte-identical 218ms
1462|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 121ms
1463|      × orders bars by actual instant across differing UTC offsets 177ms
1464|      × keeps file order for bars sharing the same instant 200ms
1465|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 185ms
1466|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 229ms
1467|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 464ms
1468|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 209ms
1469|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 192ms
1470|      × never confirms a split without an action record (AA-03 guard) 218ms
1471|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 7399ms
1472|    ❯ split-like hypotheses (T006) (10)
1473|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 196ms
1474| {
1475|   "fixture": "AA-01",
1476|   "splits": [
1477|     {
1478|       "exDate": "2026-03-09",
1479|       "num": "2",
1480|       "den": "1",
1481|       "ratio": "2",
1482|       "priceFactor": "0.5",
1483|       "volumeFactor": "2"
1484| 373: * manifest's prices file (or the first manifest entry). Row numbers are
1485| 376:function anchorIssue(issue: ValidationIssue, input: AuditInput): IssueAnchor {
1486| 377:  if (issue.file !== undefined && issue.row !== undefined) {
1487| 378:    const located = lookupIssueRow(input, issue.file, issue.row);
1488| 380:      ref: { file: issue.file, row: issue.row },
1489| 386:  if (issue.file !== undefined) {
1490| 388:      ref: { file: issue.file, row: 1 },
1491| 392:  const manifestEntry = input.manifest.find((entry) => entry.role === 'prices') ?? input.manifest[0];
1492| 394:  // the manifest stores the original name, so rebuild the identity.
1493| 395:  const file = manifestEntry !== undefined
1494| 396:    ? `${manifestEntry.role}:${manifestEntry.fileName}`
1495| 412: * inconsistency. Parse failures (INVALID_NUMBER and every other
1496| 438:  'INVALID_NUMBER',
1497| 474:    const anchor = anchorIssue(issue, input);
1498|         slotFromFile('prices', prices),
1499|         slotFromFile('actions', actions),
1500|       ]);
1501|       setSlots((previous) => ({
1502|         ...previous,
1503|         ...(isLoadCurrent('prices', pricesSeq) ? { prices: pricesSlot } : {}),
1504|         ...(isLoadCurrent('actions', actionsSeq) ? { actions: actionsSlot } : {}),
1505|       }));
1506|       setErrorMessage(null);
1507|     } finally {
1508|       endLoad('prices', pricesSeq);
1509|       endLoad('actions', actionsSeq);
1510| 32:  test('flow 1: load AA-01 and see a CONSISTENT split finding', async ({ page }) => {
1511| 43:  test('flow 2: import all three CSV kinds (AA-07) and see a SESSION finding', async ({ page }) => {
1512| 56:  test('flow 3: change the declared profile (AA-05) and the conclusion changes', async ({ page }) => {
1513| 74:  test('flow 4: running the audit shows progress, then results replace it', async ({ page }) => {
1514| 104:  test('flow 5: clicking a finding shows supporting and counter evidence with file:row', async ({ page }) => {
1515| 120:  test('flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header', async ({ page }) => {
1516| 165:  test('flow 7: re-runs show the latest run only (stale requestId never wins)', async ({ page }) => {
1517| 193:  test('flow 8: unknown session label shows INDETERMINATE (AA-08)', async ({ page }) => {
1518| 207:  test('flow 9: cancel during read, re-run with another profile — last run wins', async ({ page }) => {
1519| 234:  test('flow 10: import race — large then small file, manifest keeps both', async ({ page }) => {
1520| 258:  test('flow 11: demo load and manual pick share the load generation — last selection wins', async ({ page }) => {
1521| 293:  test('flow 12: findings count matches the rendered rows beyond one page', async ({ page }) => {
1522| tests/unit/audit.test.ts:163:      'SYNTH,2026-03-04,100,100,100,100,100,1000000,USD',
1523| tests/unit/audit.test.ts:164:      'SYNTH,2026-03-05,100,100,100,100,100,1000000,USD',
1524| tests/unit/audit.test.ts:165:      'SYNTH,2026-03-06,100,100,100,100,100,1000000,USD',
1525| tests/unit/audit.test.ts:166:      'SYNTH,2026-03-09,100,100,100,100,100,1000000,USD',
1526| tests/unit/audit.test.ts:167:      'SYNTH,2026-03-10,100,100,100,100,100,1000000,USD',
1527| tests/unit/audit.test.ts:168:      'SYNTH,2026-03-11,100,100,100,100,100,1000000,USD',
1528| tests/unit/csv-parse.test.ts:22:    const text = `${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\nSYNTH,2026-03-10,49.5,50.5,49,50,50,2000000,USD\n`;
1529| tests/unit/csv-parse.test.ts:30:    expect(result.rows[0]?.volume).toBe(1000000n);
1530| tests/unit/csv-parse.test.ts:50:    const text = `Ticker,Date,Open,High,Low,Close,Adj Close,Volume,Currency\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\n`;
1531| tests/unit/csv-parse.test.ts:56:      `sym,d,o,h,l,c,v\nSYNTH,2026-03-09,99.5,101,98.5,100,1000000\n`,
1532| grep: write error: Broken pipe
1533| 12:import decimal
1534| 13:import json
1535| 14:import re
1536| 15:import sys
1537| 16:from datetime import datetime
1538| 17:from decimal import Decimal
1539| 18:from pathlib import Path
1540| 41:def read_csv(path, *, optional=False):
1541| 48:def read_config(fixture_dir):
1542| 60:def parse_bar(row):
1543| 68:def decimal_text(value):
1544| 72:def text_or_none(value):
1545| 76:def median(values):
1546| 86:def ratio_or_none(numerator, denominator):
1547| 92:def within_tolerance(observed, expected, tolerance_pct):
1548| 100:def valid_split_ratio(action):
1549| 122:def price_windows(rows, date, prev_ex_date=None, next_ex_date=None):
1550| 136:def median_volume(rows):
1551| 140:def split_window(rows, ex_date, ratio, prev_ex_date=None, next_ex_date=None):
1552| 161:def describe_splits(actions, prices_by_symbol):
1553| 220:def find_anchors(rows, actions, tolerance_pct):
1554| 243:def describe_jump(prices_by_symbol, actions, tolerance_pct):
1555| 254:        def build_merged(cluster_anchors, next_anchor_index):
1556| 310:def event_amounts(totals, semantics):
1557| 321:def kind_amount(kind, amounts):
1558| 331:def describe_distributions(actions, prices_by_symbol, semantics):
1559| 495:def aggregate_bars(bars):
1560| 507:def parse_instant_key(timestamp):
1561| 525:def describe_sessions(intraday_rows, daily_rows):
1562| 555:def audit(fixture_dir):
1563| src/io/export.ts:53:  serialized.row_refs = item.rowRefs.map((ref) => ({ file: ref.file, row: ref.row }));
1564| src/io/export.ts:167:    const rows = item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(';');
1565| src/io/export.ts:212:    const rows = item.rowRefs
1566| src/io/export.ts:213:      .map((ref) => `<li>${escapeHtml(ref.file)}:${ref.row}</li>`)
1567| src/ui/EvidenceInspector.tsx:18:                rows {item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(', ')}
1568| src/ui/EvidenceInspector.tsx:25:              {item.rowRefs.map((ref, refIndex) => (
1569| src/ui/EvidenceInspector.tsx:26:                <li key={`${ref.file}-${ref.row}-${refIndex}`}>{ref.file}:{ref.row}</li>
1570| src/ui/Findings.tsx:100:          Showing {rendered.length} of {visible.length} matching findings ({findings.length} total)
1571|     await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode(pricesText), prices.rows.length),
1572|     await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode(actionsText), actions.rows.length),
1573|   ];
1574|   let intraday: AuditInput['intraday'] = [];
1575|   if (existsSync(fixturePath(id, 'intraday.csv'))) {
1576|     const intradayText = readFileSync(fixturePath(id, 'intraday.csv'), 'utf8');
1577|     const parsed = parseIntradayCsv(intradayText, 'intraday.csv');
1578|     const valid = validateIntradayRows(parsed.rows);
1579|     issues.push(...parsed.issues, ...valid.issues);
1580|     intraday = valid.rows;
1581|     manifest.push(
1582|       await buildManifestEntry('intraday', 'intraday.csv', new TextEncoder().encode(intradayText), parsed.rows.length),
1583|     );
1584|   }
1585| 
1586|   return {
1587|     input: { prices: validPrices.rows, actions: validActions.rows, intraday, manifest },
1588|     config: fixture.config,
1589|     issues,
1590|     expectedStatus: fixture.expectedStatus,
1591|   };
1592| }
1593| 
1594| async function runFixture(id: string, configOverride?: Partial<AuditConfig>): Promise<AuditReport> {
1595|   const { input, config, issues } = await loadAuditFixture(id);
1596|   return runAudit(input, { ...config, ...configOverride }, issues, { createdAt: CREATED_AT });
1597| }
1598| 
1599| // R-19: exact expected finding multisets (category:status), hand-checked
1600| // against each fixture's derivation. A weaker "expected status present"
1601| // assertion let an extra erroneous CONFIRMED finding pass unnoticed.
1602| const EXPECTED_FINDING_MULTISETS: Record<string, string[]> = {
1603|   'AA-01': ['SPLIT:CONSISTENT'],
1604|   'AA-02': ['SPLIT:CONSISTENT'],
1605|   'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
1606|   'AA-04': ['DISTRIBUTION:CONSISTENT'],
1607|   'AA-05': ['DISTRIBUTION:INDETERMINATE'],
1608|   'AA-06': ['DISTRIBUTION:INDETERMINATE'],
1609|   'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
1610|   'AA-08': ['SESSION:INDETERMINATE'],
1611| };
1612| 
1613| describe('runAudit fixture end-to-end (T009)', () => {
1614|   it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
1615|     const { expectedStatus } = await loadAuditFixture(id);
1616|     const report = await runFixture(id);
1617| 
1618|     expect(validateAuditReportShape(report)).toEqual([]);
1619|     expect(report.rawDataModified).toBe(false);
1620|     expect(report.appVersion).toBe(APP_VERSION);
1621|     expect(report.createdAt).toBe(CREATED_AT);
1622| 
1623|     const summaryTotal = Object.values(report.summary).reduce((sum, count) => sum + count, 0);
1624|     expect(summaryTotal).toBe(report.findings.length);
1625|     expect(report.findings.length).toBeGreaterThan(0);
1626| 
1627|  succeeded in 18003ms:
1628| 
1629| 
1630|  Test Files  4 failed | 26 passed (30)
1631|       Tests  23 failed | 239 passed (262)
1632|    Start at  04:44:26
1633|    Duration  17.34s (tests 76%, transform 12%, import 10%, worker 2%)
1634| 
1635|     Isolate  30 workers spawned · ~595ms startup each (spawn + environment, per file)
1636|              at least ~5.35s faster with isolate: false — reuses workers across files instead of one per file
1637| 
1638| 
1639| exec
1640| /bin/bash -lc "head -12 /tmp/r3unit; tail -12 /tmp/r3unit; cat vitest.config.ts; grep -nE 'priceBasis|confirmed|separat|downgrade' src/core/split-audit.ts|head -20; grep -nE 'drop|status =' src/core/session-audit.ts|tail -22; ls tests; grep -rnE '1_000|50_000|250_000' tests --include='*.ts'|tail -16; sed -n '150,184p' src/io/export.ts; sed -n '450,478p' src/core/session-audit.ts; sed -n '140,166p' src/worker/audit.worker.ts" in /home/hatch/workspace/p048-establishment-r3
1641|  succeeded in 0ms:
1642| 
1643|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r3
1644| 
1645|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 483ms
1646|    ❯ distribution downgrades and grouping (T007) (7)
1647|      × accumulates multipliers across ex-dates in line with the oracle 273ms
1648|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 722ms
1649|    ❯ split event checks against fixtures and oracle (T005) (13)
1650|      × matches oracle cumulative factors across multiple events 283ms
1651|      × accumulates split factors per symbol in line with the oracle (R-18) 120ms
1652|      × matches the oracle on a reverse split 203ms
1653|  ❯ tests/unit/oracle-parity.test.ts (19 tests | 18 failed) 3879ms
1654| 
1655| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯
1656| 
1657| 
1658|  Test Files  4 failed | 26 passed (30)
1659|       Tests  23 failed | 239 passed (262)
1660|    Start at  04:44:26
1661|    Duration  17.34s (tests 76%, transform 12%, import 10%, worker 2%)
1662| 
1663|     Isolate  30 workers spawned · ~595ms startup each (spawn + environment, per file)
1664|              at least ~5.35s faster with isolate: false — reuses workers across files instead of one per file
1665| 
1666| import { defineConfig } from 'vitest/config';
1667| 
1668| export default defineConfig({
1669|   test: {
1670|     include: ['tests/unit/**/*.test.ts'],
1671|     environment: 'node',
1672|   },
1673| });
1674| 151: * R-07 confirmation standard (separation condition accepted by the
1675| 157: * tolerance, and the alternative candidate is itself separated from
1676| 158: * the recorded factor beyond tolerance. The separation condition
1677| 183: * Fix-2 dropped-row downgrade (downgrade only, never upgrade): a check
1678| 188:export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
1679| 321:  const price = checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct);
1680| 367:          + 'can produce such a deviation, so it is suspected, not confirmed.',
1681| 417:    conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
1682| 755:      + 'cannot be confirmed as a split.',
1683| 793:  if (config.priceBasis === 'UNKNOWN') {
1684| 797:  // Fix-2: dropped rows inside the hypothesis window downgrade like any
1685| 799:  // below, so the downgrade is recorded as evidence and missing input).
1686| 842:    conclusion: downgradeForDroppedRows(
1687| 309:  if (dropped.length > 0) {
1688| 312:      observed: dropped.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
1689| 313:      rowRefs: droppedRowRefs,
1690| 315:        `${dropped.length} intraday row(s) for this session date were dropped during parsing or `
1691| 334:  const fallbackRefs = droppedRowRefs.length > 0
1692| 335:    ? droppedRowRefs
1693| 370:  if (dropped.length > 0) {
1694| 371:    const unattributed = dropped.some((entry) =>
1695| 374:      `${dropped.length} intraday row(s) for this session date were dropped before the audit `
1696| 375:      + `(${dropped.map((entry) => entry.code).join(', ')})`
1697| 376:      + `${unattributed ? '; at least one dropped row could not be attributed to a symbol or session date' : ''}`
1698| 406:    droppedBarCount: dropped.length,
1699| 407:    droppedRowRefs,
1700| 427:  droppedIntraday: readonly DroppedRow[] = [],
1701| 438:    dropped: DroppedRow[];
1702| 443:    const group = groups.get(key) ?? { symbol, sessionDate, bars: [], dropped: [] };
1703| 450:  // dropped row whose symbol or session date could not be extracted cannot
1704| 453:  // also unknown. A day whose bars were all dropped still gets a check.
1705| 455:  for (const entry of droppedIntraday) {
1706| 457:      groupFor(entry.symbol, entry.sessionDate).dropped.push(entry);
1707| 464:      if (entry.symbol === undefined || entry.symbol === group.symbol) group.dropped.push(entry);
1708| 476:      group.dropped,
1709| e2e
1710| fixtures
1711| integration
1712| privacy
1713| unit
1714| tests/unit/types-schema.test.ts:72:    expect(LIMITS.maxIntradayRows).toBe(250_000);
1715| tests/unit/types-schema.test.ts:101:      volume: 1_000_000n,
1716| tests/unit/types-schema.test.ts:106:    expect(row.volume).toBe(1_000_000n);
1717| }
1718| 
1719| /**
1720|  * Encodes one CSV field per RFC 4180 plus the formula-injection guard:
1721|  * fields containing a comma, quote, CR, or LF are wrapped in double
1722|  * quotes with inner quotes doubled.
1723|  */
1724| export function csvField(text: string): string {
1725|   const guarded = guardFormulaLead(text);
1726|   if (/[",\r\n]/.test(guarded)) {
1727|     return `"${guarded.replaceAll('"', '""')}"`;
1728|   }
1729|   return guarded;
1730| }
1731| 
1732| function evidenceCsvText(items: EvidenceItem[]): string {
1733|   return items.map((item) => {
1734|     const rows = item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(';');
1735|     const expected = item.expected !== undefined
1736|       ? ` expected=${guardFormulaLead(item.expected)}`
1737|       : '';
1738|     return `${item.formulaId} observed=${guardFormulaLead(item.observed)}${expected} rows=${rows} :: ${item.explanation}`;
1739|   }).join(' | ');
1740| }
1741| 
1742| export const FINDINGS_CSV_HEADER = [
1743|   'id', 'category', 'code', 'status', 'severity', 'symbol', 'event_date',
1744|   'hypothesis', 'supporting_evidence', 'counter_evidence', 'alternatives',
1745|   'missing_evidence',
1746| ] as const;
1747| 
1748| /**
1749|  * Renders findings as RFC 4180 CSV (CRLF line endings). Evidence columns
1750|  * use `formulaId observed=… expected=… rows=file:row;file:row ::
1751|  * explanation`, items joined by ` | `; alternatives and missing evidence
1752|   // dropped row whose symbol or session date could not be extracted cannot
1753|   // be ruled out for any session day, so it is attributed conservatively:
1754|   // to every group of its symbol, or to every group when the symbol is
1755|   // also unknown. A day whose bars were all dropped still gets a check.
1756|   const unattributable: DroppedRow[] = [];
1757|   for (const entry of droppedIntraday) {
1758|     if (entry.symbol !== undefined && entry.sessionDate !== undefined) {
1759|       groupFor(entry.symbol, entry.sessionDate).dropped.push(entry);
1760|     } else {
1761|       unattributable.push(entry);
1762|     }
1763|   }
1764|   for (const entry of unattributable) {
1765|     for (const group of groups.values()) {
1766|       if (entry.symbol === undefined || entry.symbol === group.symbol) group.dropped.push(entry);
1767|     }
1768|   }
1769| 
1770|   return [...groups.values()]
1771|     .sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.sessionDate, b.sessionDate))
1772|     .map((group) => buildCheck(
1773|       group.symbol,
1774|       group.sessionDate,
1775|       group.bars,
1776|       dailyByKey.get(`${group.symbol}\u0000${group.sessionDate}`),
1777|       config,
1778|       group.dropped,
1779|     ));
1780| }
1781|     : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
1782|   if (isCancelled()) return postCancelled(requestId, post);
1783| 
1784|   progress(40, 'Parsing intraday bars');
1785|   const intradayFile = findFile(files, 'intraday');
1786|   const intradayParsed: FileParseResult<IntradayBar> = intradayFile
1787|     ? parseIntradayBytes(new Uint8Array(intradayFile.bytes), identityOf(intradayFile), {
1788|         mapping: mappings?.intraday, defaultSymbol,
1789|       })
1790|     : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
1791|   if (isCancelled()) return postCancelled(requestId, post);
1792| 
1793|   progress(55, 'Validating inputs');
1794|   const pricesValidated = validatePriceRows(pricesParsed.rows);
1795|   const actionsValidated = validateActions(actionsParsed.rows);
1796|   const intradayValidated = validateIntradayRows(intradayParsed.rows);
1797|   const issues: ValidationIssue[] = [
1798|     ...pricesParsed.issues, ...pricesValidated.issues,
1799|     ...actionsParsed.issues, ...actionsValidated.issues,
1800|     ...intradayParsed.issues, ...intradayValidated.issues,
1801|   ];
1802|   if (isCancelled()) return postCancelled(requestId, post);
1803| 
1804|   progress(70, 'Building input manifest');
1805|   // Manifest entries keep the original file name; (role, fileName) is
1806|   // the mapping key that recovers the RowRef identity (fix-2 N-05).
1807|   const manifest = [
1808| 
1809| exec
1810| /bin/bash -lc "sed -n '38,49p' /tmp/r3unit; ls tests/integration; grep -rnE '50_?000|250_?000|1000 perturb|1,000' tests/{integration,unit/worker*} |head -16; sed -n '97,109p' tests/unit/repro-r2-csv.test.ts; grep -nE 'INVALID_VOLUME|INVALID_SPLIT_RATIO|DUPLICATE|INVALID_OHLC' src/core/validate.ts; ls node_modules/.bin/esbuild; sed -n '560,590p' src/io/csv.ts; grep -n 'negative\\|signed\\|INTEGER' src/io/csv.ts" in /home/hatch/workspace/p048-establishment-r3
1811|  succeeded in 0ms:
1812|  FAIL  tests/unit/distribution-audit.test.ts > distribution downgrades and grouping (T007) > accumulates multipliers across ex-dates in line with the oracle
1813| Error: spawnSync python3 EPERM
1814|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
1815|      51|
1816|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
1817|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
1818|        |                  ^
1819|      54|   return JSON.parse(stdout) as Record<string, unknown>;
1820|      55| }
1821|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
1822|  ❯ tests/unit/distribution-audit.test.ts:402:20
1823| 
1824| describe('N-11 unterminated quote', () => {
1825|   it('reports PARSE_UNTERMINATED_QUOTE on the record start line and drops only that record', () => {
1826|     const parsed = parseIntradayCsv([
1827|       INTRA_HEADER,
1828|       'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1',
1829|       '"X,2026-03-10,2026-03-10T11:00:00Z,regular,100,100,100,100,1',
1830|     ].join('\n'), 'intraday.csv');
1831|     expect(parsed.rows).toHaveLength(1);
1832|     expect(parsed.issues.some((i) => i.code === 'PARSE_UNTERMINATED_QUOTE' && i.row === 3)).toBe(true);
1833|     expect(parsed.droppedRows.some((d) => d.code === 'PARSE_UNTERMINATED_QUOTE' && d.row === 3)).toBe(true);
1834|   });
1835| 
1836|   it('an unterminated intraday record downgrades the session day through droppedRows', async () => {
1837| 35:      row, 'INVALID_OHLC',
1838| 64:      issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
1839| 73:    // rejected. Two valid rows for one key still yield DUPLICATE.
1840| 77:        issues.push(rowIssue(row, 'DUPLICATE_SYMBOL_DATE', `Duplicate price row for ${JSON.stringify(symbol)} on ${date}.`));
1841| 123:          issues.push(rowIssue(row, 'INVALID_SPLIT_RATIO', `The ratio ${splitNum}:${splitDen} is invalid for ${actionType}.`));
1842| 170:      issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
1843| node_modules/.bin/esbuild
1844|       const underflow = decimal.isZero() && /^[^eE]*[1-9]/.test(value);
1845|       if (decimal.isFinite() && !underflow) return decimal;
1846|     }
1847|     this.error('INVALID_NUMBER', `${field} has an invalid decimal value ${describeValue(value)}.`, field);
1848|   }
1849| 
1850|   integer(field: 'volume' | 'split_num' | 'split_den'): bigint | undefined {
1851|     const isVolume = field === 'volume';
1852|     const value = isVolume ? this.required(field) : this.optional(field);
1853|     if (value === undefined) return;
1854|     if (value.length <= 64 && INTEGER_PATTERN.test(value)) return BigInt(value);
1855|     // Fix-2 N-06: an unparseable integer (non-numeric text, over-length)
1856|     // is a parse failure (INVALID_NUMBER -> INDETERMINATE), not a
1857|     // deterministic domain violation. INVALID_VOLUME /
1858|     // INVALID_SPLIT_RATIO are reserved for parsed values that violate
1859|     // the domain (negative volume, non-positive or misdirected ratio),
1860|     // which validation reports.
1861|     this.error(
1862|       'INVALID_NUMBER',
1863|       `${field} must contain only digits. Received ${describeValue(value)}.`,
1864|       field,
1865|     );
1866|   }
1867| 
1868|   date(field: string): string | undefined {
1869|     const value = this.required(field);
1870|     if (value === undefined) return;
1871|     if (isCalendarDate(value)) return value;
1872|     this.error('INVALID_DATE', `${field} must be a calendar date in YYYY-MM-DD format. Received ${describeValue(value)}.`, field);
1873|   }
1874| 
1875| 40:const INTEGER_PATTERN = /^\d+$/;
1876| 570:    if (value.length <= 64 && INTEGER_PATTERN.test(value)) return BigInt(value);
1877| 575:    // the domain (negative volume, non-positive or misdirected ratio),
1878| 
1879| exec
1880| /bin/bash -lc 'node_modules/.bin/vitest run --no-cache --maxWorkers=3 >/tmp/r3rerun 2>&1; tail /tmp/r3rerun' in /home/hatch/workspace/p048-establishment-r3
1881| codex
1882| 我发现 tokenizer 只保存首个错误字段，未终止引号也会读到文件末尾。我会用同一行有两个坏字段、坏行后跟有效记录的输入，验证这两处是否会漏掉降级。首轮单测有 23 项因沙箱阻止启动 Python 而失败，已开始复跑。
1883| exec
1884| /bin/bash -lc "tail /tmp/r3rerun; grep -rnE '50_?000|250_?000|1000 perturb|1,000|1_000' tests --include='*.ts'|grep -Ei 'perf|worker|perturb|seed|guard|count|cases' |head -20; ls scripts; grep -nE 'max|limit|TOO_MANY|EMPTY' src/io/csv.ts|tail -18; sed -n '180,204p' src/worker/audit.worker.ts; sed -n '610,655p' src/core/split-audit.ts; grep -nE 'negative|负量|负数|整数' docs/DATA_DICTIONARY.md|head" in /home/hatch/workspace/p048-establishment-r3
1885|  succeeded in 392ms:
1886| 
1887|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r3
1888| 
1889| tests/privacy/perf.spec.ts:104:    { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
1890| tests/privacy/perf.spec.ts:106:    '50000 daily rows',
1891| tests/privacy/perf.spec.ts:107:    { rowCounts: { prices: '50000' } },
1892| tests/privacy/perf.spec.ts:109:  await screenshot(page, 'T012-perf-50000-daily.png');
1893| tests/privacy/perf.spec.ts:120:      intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1894| tests/privacy/perf.spec.ts:123:    '250000 intraday rows',
1895| tests/privacy/perf.spec.ts:124:    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1896| tests/privacy/perf.spec.ts:126:  await screenshot(page, 'T012-perf-250000-intraday.png');
1897| gen-perf-data.mjs
1898| t010-screenshots.mjs
1899| t011-screenshots.mjs
1900| verify-fixtures.mjs
1901| verify-privacy.mjs
1902| 108: *   inside quotes `""` is an escaped quote and separators/delimiters
1903| 110: * - a closing quote followed by a character other than a delimiter,
1904| 112: *   error, the field continues as unquoted text to the next delimiter,
1905| 262:  maxRows: number;
1906| 266:  role: 'prices', fields: PRICE_FIELDS, required: REQUIRED_PRICE_FIELDS, maxRows: LIMITS.maxPriceRows,
1907| 269:  role: 'actions', fields: ACTION_FIELDS, required: REQUIRED_ACTION_FIELDS, maxRows: LIMITS.maxActionRows,
1908| 272:  role: 'intraday', fields: INTRADAY_FIELDS, required: REQUIRED_INTRADAY_FIELDS, maxRows: LIMITS.maxIntradayRows,
1909| 284:    message: `The file has ${byteSize} bytes. The limit is ${LIMITS.maxFileBytes} bytes.`,
1910| 368:  if (byteSize > LIMITS.maxFileBytes) return fileTooLarge(result, byteSize);
1911| 375:    report('EMPTY_FILE', 'The CSV file is empty.');
1912| 382:    report('EMPTY_FILE', 'The CSV file is empty.');
1913| 408:  if (result.dataRowCount > schema.maxRows) {
1914| 409:    report('TOO_MANY_ROWS', `The file has ${result.dataRowCount} data rows. The limit is ${schema.maxRows}.`);
1915| 684:  if (bytes.length > LIMITS.maxFileBytes) return fileTooLarge(result, bytes.length);
1916|     actions: actionsValidated.rows,
1917|     intraday: intradayValidated.rows,
1918|     manifest,
1919|     droppedIntraday: [
1920|       ...intradayParsed.droppedRows,
1921|       ...validationDropped('intraday', intradayParsed.rows, intradayValidated, (row) => ({
1922|         sessionDate: row.sessionDate,
1923|       })),
1924|     ],
1925|     droppedActions: [
1926|       ...actionsParsed.droppedRows,
1927|       ...validationDropped('actions', actionsParsed.rows, actionsValidated, (row) => ({
1928|         exDate: row.exDate,
1929|         actionType: row.actionType,
1930|       })),
1931|     ],
1932|     // Fix-2 N-15: dropped price rows reach the split/distribution checks
1933|     // whose windows or intervals cover their dates.
1934|     droppedPrices: [
1935|       ...pricesParsed.droppedRows,
1936|       ...validationDropped('prices', pricesParsed.rows, pricesValidated, (row) => ({
1937|         date: row.date,
1938|       })),
1939|     ],
1940|   };
1941|   prevAnchorIndex: number | undefined,
1942|   nextAnchorIndex: number | undefined,
1943|   splitExDates: readonly string[],
1944|   config: AuditConfig,
1945|   droppedPrices: readonly DroppedRow[] = [],
1946|   droppedActions: readonly DroppedRow[] = [],
1947| ): SplitHypothesis | undefined {
1948|   const previous = rows[anchor.index - 1]!;
1949|   const current = rows[anchor.index]!;
1950|   const record = anchor.record!;
1951|   let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
1952|   // Neighboring recorded splits bound the window as well (R-01).
1953|   const position = splitExDates.indexOf(record.exDate);
1954|   const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
1955|   const nextExDate = position >= 0 && position < splitExDates.length - 1
1956|     ? splitExDates[position + 1]
1957|     : undefined;
1958|   if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
1959|   if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
1960| 
1961|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
1962|   const postMedianClose = medianDecimal(post.map((row) => row.close));
1963|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
1964|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1965|   if (priceRatio === undefined) return undefined;
1966| 
1967|   const windowCandidate = selectSplitCandidate(priceRatio);
1968|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1969|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
1970|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1971|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1972|     : undefined;
1973|   const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
1974|   const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
1975| 
1976|   const check = checkSplitWindow(
1977|     { pre, post }, record, config,
1978|     affectingDroppedRows(
1979|       current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
1980|     ),
1981|   );
1982|   return {
1983|     symbol: current.symbol,
1984|     eventDate: record.exDate,
1985|     declaredExDate: record.exDate,
1986|     firstObservedDate: current.date,
1987| 7:T001 locks `decimal.js` at 10.6.0. Parse prices and cash amounts directly from decimal strings into `Decimal`. Passing through a JavaScript `number` first loses exact decimal information. Store volume as non-negative `bigint` and both split parts as positive `bigint`. The ratio `r = split_num / split_den` is a positive rational in new shares per old share. Preserve both parts for calculations so integer division cannot truncate a fractional ratio.
1988| 177:Tolerances are finite, non-negative percentages and are heuristic defaults for synthetic validation. They express how closely an observation supports a hypothesis. A check whose result depends on an `UNKNOWN` basis cannot yield `CONSISTENT`. A price jump without an action record can reach at most `SUSPECTED_ANOMALY` at any tolerance.
1989| 203:**Semantic merge (T013 R-06).** `cash_dividend` records transcribe the source Dividends field as-is; the audit derives the ordinary amount from the declared field semantics instead of assuming the records are pre-normalized. Under `INCLUDES_CAPITAL_GAINS`, ordinary = `cash_dividend` total − capital-gain total; a negative result means the records contradict the declaration and the check stays `INDETERMINATE` (`DIST.FIELD_SEMANTICS_CONTRADICTION` evidence). Under `ORDINARY_ONLY`, ordinary = `cash_dividend` total. Interpretations are built from the derived amounts: `TOTAL` = ordinary + capital gain, `DOUBLE_COUNT` = ordinary + 2 × capital gain, `UNKNOWN_COUNTED` = ordinary + capital gain + unknown.
1990| 224:| `summary` | `summary` | One non-negative integer count for each of the four audit statuses. |
1991| 252:**Validation status grading (T013 R-14, completed by fix-2 N-06).** A validation `WARNING` becomes `SUSPECTED_ANOMALY` (severity `LOW`). A validation `ERROR` becomes `CONFIRMED_INCONSISTENCY` only for deterministic data contradictions — parsed values that violate a formula or domain rule on their face (negative volume, non-positive price, OHLC relations, duplicate keys, cash amount ≤ 0, split direction/ratio contradictions, currency conflicts). Parse failures — `INVALID_NUMBER` and every other unparseable value (bad date or timestamp formats, ragged rows, malformed CSV) — and input insufficiency (missing, oversized, or structurally ambiguous input) become `INDETERMINATE`, because they confirm nothing about the audited values. Every code emitted by `src/io/csv.ts` and `src/core/validate.ts` is classified in exactly one set in `src/core/evidence.ts` (`CONFIRMED_VALIDATION_CODES` / `INDETERMINATE_VALIDATION_CODES` / `WARNING_VALIDATION_CODES`); a unit test enumerates the emitted codes and fails on any unclassified code, and an unlisted code defaults to `INDETERMINATE` at runtime.
1992| 
1993|  succeeded in 19280ms:
1994| 
1995| 
1996|  Test Files  30 passed (30)
1997|       Tests  262 passed (262)
1998|    Start at  04:45:03
1999|    Duration  18.78s (tests 85%, import 10%, transform 3%, worker 1%)
2000| 
2001|     Isolate  30 workers spawned · ~664ms startup each (spawn + environment, per file)
2002|              at least ~5.97s faster with isolate: false — reuses workers across files instead of one per file
2003| 
2004| 
2005| exec
2006| /bin/bash -lc "sed -n '8,52p' tests/unit/repro-r2-dropped.test.ts|sed \"s@../../src@"'$PWD/src@g" >/tmp/r3.ts
2007| cat >>/tmp/r3.ts <<'"'EOF'
2008| const dt=n=>'2026-03-'+String(n).padStart(2,'0'), p=n=>{let a=n<10?100:50;return 'X,'+dt(n)+','+[a,a,a,a,n<10?98:a,n<10?1:2].join(',')}, P=Array.from({length:10},(_,i)=>p(i+5)), S='X,2026-03-10,stock_split,,2,1',C='X,2026-03-10,cash_dividend,2,,',B='X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'
2009| async function r(id,ps=P,as=[S,C],bs=[],h=INTRA_HEADER){
2010| let f=await runWorker(id,DECLARED,[[PRICE_HEADER,...ps],[ACTION_HEADER,...as],[h,...bs]].filter(x=>x.length>1).map((x,i)=>({role:['prices','actions','intraday'][i],fileName:'same',text:x.join('\\n')})))
2011| console.log(id,f.findings.map(x=>x.category.slice(0,2)+x.eventDate?.slice(-2)+'='+x.status.split('_')[0]+(x.category==='VALIDATION'?x.code:':'+x.counterEvidence.filter(e=>e.formulaId.includes('DROP')).flatMap(e=>e.rowRefs.map(y=>y.file[0]+y.row))+'/'+x.missingEvidence.filter(y=>/drop/i.test(y)).length)).join(' '))
2012| }
2013| await r('base')
2014| for(let n of [4,10,15])await r('price'+n,[...P,p(n).replace(',50,',',abc,').replace(',100,',',abc,')])
2015| await r('short',[...P.slice(1),'X,2026-03-04,x,1,1,1,1,1'])
2016| await r('val',[...P,p(10)])
2017| await r('jump',[...P,p(10)],[])
2018| for(let a of [C.replace(',2,',',,'),C.replace('cash_dividend','typo'),S.replace('2,1','1,2'),S.replace('2,1','x,1').replace('-10','-09'),S.replace('2,1','x,1').replace('-10','-11')])await r(a,P,[S,C,a])
2019| for(let b of [B.replace('regular','bad'),B.replace(/T10.*?Z/,'Z'),B.replace('X,2026-03-10',','),B.replace('X,2026-03-10','X,xxx'),B.replace(/2"'$/,'"'1'.repeat(65)),B.replace('regular','\"regular')])await r(b.slice(0,40),P,[S,C],[B,b])
2020| await r('double',P,[S,C],['a,'+B,'\"a\"b,\"Y\"z,'+B.slice(2)],'note,'+INTRA_HEADER)
2021| await r('over',P,Array(10001).fill(S))
2022| await r('swallow',P,[S,C],[B,'\"oops',B.replace('50,50,50,50','70,70,70,70')])
2023| for(let t of ['',PRICE_HEADER,'\\ufeff'+PRICE_HEADER+'\\r\\n'+p(9)+'\\r\\n'+p(10),PRICE_HEADER+'\\n'+p(9)+'\\n'+p(10),PRICE_HEADER+'\\n'+p(9).replace(/1"'$/,'"'-1')]){let x=parsePricesCsv(t,'p');console.log(x.rows.map(p=>p.sourceRow),x.issues.map(i=>i.code))}
2024| EOF
2025| node_modules/.bin/esbuild /tmp/r3.ts --bundle --platform=node --format=esm --outfile=/tmp/r3.mjs && node /tmp/r3.mjs; tail /tmp/r3rerun; grep -nEi 'perturb|1.?000 cases' tests/unit/*.ts |tail -10" in /home/hatch/workspace/p048-establishment-r3
2026|  succeeded in 379ms:
2027| 
2028|   ../../../../tmp/r3.mjs  190.9kb
2029| 
2030| ⚡ Done in 27ms
2031| base SP10=CONSISTENT:/0 DI10=CONFIRMED:/0
2032| price4 SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 VAundefined=INDETERMINATEINVALID_NUMBER
2033| price10 SP10=INDETERMINATE:p12/1 DI10=SUSPECTED:p12/1 VAundefined=INDETERMINATEINVALID_NUMBER
2034| price15 SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 VAundefined=INDETERMINATEINVALID_NUMBER
2035| short SP10=INDETERMINATE:p11/1 DI10=CONFIRMED:/0 VAundefined=INDETERMINATEINVALID_NUMBER
2036| val SP10=INDETERMINATE:p12/1 DI10=SUSPECTED:p12/1 VAundefined=CONFIRMEDDUPLICATE_SYMBOL_DATE
2037| jump SP10=SUSPECTED:p12/1 VAundefined=CONFIRMEDDUPLICATE_SYMBOL_DATE
2038| X,2026-03-10,cash_dividend,,, SP10=CONSISTENT:/0 DI10=INDETERMINATE:a4/1 VAundefined=INDETERMINATEMISSING_ACTION_FIELD
2039| X,2026-03-10,typo,2,, SP10=INDETERMINATE:a4/1 DI10=INDETERMINATE:a4/1 VAundefined=INDETERMINATEUNKNOWN_ACTION_TYPE
2040| X,2026-03-10,stock_split,,1,2 SP10=INDETERMINATE:a4/1 DI10=INDETERMINATE:a4/1 VAundefined=CONFIRMEDINVALID_SPLIT_RATIO
2041| X,2026-03-09,stock_split,,x,1 SP10=INDETERMINATE:a4/1 DI10=CONFIRMED:/0 VAundefined=INDETERMINATEINVALID_NUMBER
2042| X,2026-03-11,stock_split,,x,1 SP10=INDETERMINATE:a4/1 DI10=CONFIRMED:/0 VAundefined=INDETERMINATEINVALID_NUMBER
2043| X,2026-03-10,2026-03-10T10:00:00Z,bad,50 SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEINVALID_SESSION_LABEL
2044| X,2026-03-10,2026-03-10Z,regular,50,50,5 SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEINVALID_TIMESTAMP
2045| ,,2026-03-10T10:00:00Z,regular,50,50,50, SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEMISSING_SYMBOL VAundefined=INDETERMINATEMISSING_VALUE
2046| X,xxx,2026-03-10T10:00:00Z,regular,50,50 SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEINVALID_DATE
2047| X,2026-03-10,2026-03-10T10:00:00Z,regula SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEINVALID_NUMBER
2048| X,2026-03-10,2026-03-10T10:00:00Z,"regul SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEPARSE_UNTERMINATED_QUOTE
2049| double SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=CONSISTENT:/0 SE10=INDETERMINATE:i3/1 VAundefined=SUSPECTEDUNKNOWN_COLUMN VAundefined=INDETERMINATEINVALID_CSV
2050| over SP10=SUSPECTED:/0 VAundefined=INDETERMINATETOO_MANY_ROWS
2051| swallow SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEPARSE_UNTERMINATED_QUOTE
2052| [] [ 'EMPTY_FILE' ]
2053| [] []
2054| [ 2, 3 ] []
2055| [ 2, 3 ] []
2056| [] [ 'INVALID_NUMBER' ]
2057| 
2058| 
2059|  Test Files  30 passed (30)
2060|       Tests  262 passed (262)
2061|    Start at  04:45:03
2062|    Duration  18.78s (tests 85%, import 10%, transform 3%, worker 1%)
2063| 
2064|     Isolate  30 workers spawned · ~664ms startup each (spawn + environment, per file)
2065|              at least ~5.97s faster with isolate: false — reuses workers across files instead of one per file
2066| 
2067| tests/unit/split-hypothesis.test.ts:13:  perturbationPriceRows,
2068| tests/unit/split-hypothesis.test.ts:14:  PERTURBATION_SEED,
2069| tests/unit/split-hypothesis.test.ts:234:describe('1000-case perturbation sweep (T006, seed 20261213)', () => {
2070| tests/unit/split-hypothesis.test.ts:237:      const random = mulberry32(PERTURBATION_SEED);
2071| tests/unit/split-hypothesis.test.ts:240:        all.push(...detectSplitHypotheses(perturbationPriceRows(random), [], UNADJUSTED));
2072| tests/unit/worker.test.ts:8:import { mulberry32, perturbationPriceRows, PERTURBATION_SEED } from './fixture-helpers';
2073| tests/unit/worker.test.ts:134:// R-19: the 1000-case perturbation sweep also runs through the full
2074| tests/unit/worker.test.ts:138:describe('1000-case perturbation sweep through the Worker (R-19, seed 20261213)', () => {
2075| tests/unit/worker.test.ts:140:    const random = mulberry32(PERTURBATION_SEED);
2076| tests/unit/worker.test.ts:143:      const rows = perturbationPriceRows(random);
2077| 
2078| exec
2079| /bin/bash -lc "sed -n '138,181p' tests/unit/worker.test.ts; sed -n '39,74p' tests/privacy/perf.spec.ts; sed -n '174,300p' tests/unit/oracle-parity.test.ts|grep -E 'expect|oracle|parse|check|drop'; grep -nE 'missing|currency|broken|expected.json|fixture.json|ex_dates' oracle/reference_math.py; grep -nE 'it\\(' tests/unit/{audit,export,validation-codes}.test.ts|grep -Ei 'order|determin|stable|sort|class|code|id '; grep -nE 'missing|unknown|if \\(dropped' src/core/session-audit.ts|head -12; sed -n '258,293p' tests/e2e/audit-flow.spec.ts; grep -nE 'raw|file|limit|行号|未终止' 05_code_review/REVIEW_REPORT_R2.md|tail -12; sed -n '110,141p' src/core/validate.ts; sed -n '525,551p' src/io/csv.ts" in /home/hatch/workspace/p048-establishment-r3
2080|  succeeded in 0ms:
2081| describe('1000-case perturbation sweep through the Worker (R-19, seed 20261213)', () => {
2082|   it('never produces a CONFIRMED or CONSISTENT SPLIT finding', async () => {
2083|     const random = mulberry32(PERTURBATION_SEED);
2084|     let splitFindings = 0;
2085|     for (let index = 0; index < 1000; index += 1) {
2086|       const rows = perturbationPriceRows(random);
2087|       const csv = [
2088|         'symbol,date,open,high,low,close,adj_close,volume,currency',
2089|         ...rows.map((row) => {
2090|           const c = decimalToString(row.close);
2091|           return `SYNTH,${row.date},${c},${c},${c},${c},${c},${row.volume.toString()},USD`;
2092|         }),
2093|         '',
2094|       ].join('\n');
2095|       const responses: WorkerResponse[] = [];
2096|       await handleAuditRequest(
2097|         {
2098|           type: 'AUDIT',
2099|           requestId: `sweep-${index}`,
2100|           files: [{
2101|             role: 'prices', fileName: 'prices.csv',
2102|             bytes: new TextEncoder().encode(csv).buffer as ArrayBuffer,
2103|           }],
2104|           config: {
2105|             ...DEFAULT_AUDIT_CONFIG, priceBasis: 'UNADJUSTED', volumeBasis: 'UNADJUSTED',
2106|           },
2107|         },
2108|         (response) => responses.push(response),
2109|       );
2110|       const result = responses.find((r) => r.type === 'RESULT');
2111|       if (!result || result.type !== 'RESULT') {
2112|         throw new Error(`case ${index}: expected RESULT, got ${JSON.stringify(responses)}`);
2113|       }
2114|       const splits = result.report.findings.filter((finding) => finding.category === 'SPLIT');
2115|       splitFindings += splits.length;
2116|       for (const finding of splits) {
2117|         expect(['SUSPECTED_ANOMALY', 'INDETERMINATE']).toContain(finding.status);
2118|       }
2119|     }
2120|     // Sanity: the sweep must actually produce split-like detections.
2121|     expect(splitFindings).toBeGreaterThan(300);
2122|   }, 180_000);
2123| });
2124| }
2125| 
2126| interface PerfExpectation {
2127|   /** Exact manifest rowCount per role (R-25: proves the full input ran). */
2128|   rowCounts: Record<string, string>;
2129|   /** The 2:1 split planted in the 2,500-day data must surface. */
2130|   expectSplitFinding?: boolean;
2131| }
2132| 
2133| async function timedAttempt(page: Page, files: Record<string, string>, expectation: PerfExpectation): Promise<number> {
2134|   await openApp(page);
2135|   for (const [role, path] of Object.entries(files)) {
2136|     await page.getByTestId(`file-${role}`).setInputFiles(path);
2137|     // Wait until the slot has actually read and mapped the file: the
2138|     // Continue button can enable on the prices slot alone while a large
2139|     // intraday file is still being read, which would silently time a
2140|     // prices-only audit (observed: a bogus 320 ms "250k" attempt).
2141|     await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
2142|     await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
2143|   }
2144|   await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
2145|   await goToProfile(page);
2146|   const started = Date.now();
2147|   await page.getByTestId('run-audit').click();
2148|   await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
2149|   const elapsed = Date.now() - started;
2150|   await expect(page.getByTestId('error-box')).toHaveCount(0);
2151|   // Prove the timed run really audited the intended input volume: the
2152|   // manifest rowCounts must match the generated files exactly.
2153|   for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
2154|     await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
2155|   }
2156|   if (expectation.expectSplitFinding) {
2157|     await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
2158|   }
2159|   return elapsed;
2160|   it('N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle', () => {
2161|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': `${ACTION_HEADER}\n` });
2162|     expect(oracle.jump?.candidateRatio).toBe('4');
2163|     expect(oracle.jump?.windowPriceRatio).toBe('4');
2164|     const prices = parsePricesCsv(pricesCsv, 'prices.csv');
2165|     expect(hypotheses).toHaveLength(1);
2166|     expect(decimalToString(hypotheses[0]!.candidate.ratio)).toBe(oracle.jump.candidateRatio);
2167|     expect(decimalToString(hypotheses[0]!.priceRatio)).toBe(oracle.jump.windowPriceRatio);
2168|     expect(hypotheses[0]!.singleDayRatios).toHaveLength(2);
2169|   it('N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS', () => {
2170|     const oracle = runOracleOnCsvs({
2171|     expect(oracle.distributions[0]?.ordinaryAmount).toBe('1.2');
2172|     expect(oracle.distributions[0]?.mTotal).toBe('0.958');
2173|     const prices = parsePricesCsv(pricesCsv, 'prices.csv');
2174|     const actions = parseActionsCsv(actionsCsv, 'actions.csv');
2175|     const checks = checkDistributionEvents(prices.rows, actions.rows, {
2176|     expect(decimalToString(checks[0]!.ordinaryAmount)).toBe(oracle.distributions[0].ordinaryAmount);
2177|     const total = checks[0]!.interpretations.find((i) => i.kind === 'TOTAL');
2178|     expect(decimalToString(total!.theoreticalMultiplier!)).toBe(oracle.distributions[0].mTotal);
2179|     expect(checks[0]!.conclusion).toBe('CONSISTENT');
2180|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv });
2181|     expect(oracle.distributions[1]?.cumulativeTheoreticalTotal).toBeNull();
2182|     expect(oracle.distributions[1]?.cumulativeObserved).toBeNull();
2183|     expect(oracle.distributions[2]?.cumulativeTheoreticalTotal).toBeNull();
2184|     const prices = parsePricesCsv(pricesCsv, 'prices.csv');
2185|     const actions = parseActionsCsv(actionsCsv, 'actions.csv');
2186|     const checks = checkDistributionEvents(prices.rows, actions.rows, PARITY_CONFIG);
2187|     const third = checks.find((c) => c.exDate === '2026-03-12');
2188|     expect(third?.interpretations.find((i) => i.kind === 'TOTAL')?.cumulativeTheoreticalMultiplier)
2189|     expect(third?.cumulativeObservedMultiplier).toBeUndefined();
2190|     const oracle2 = runOracleOnCsvs({ 'prices.csv': pricesCsv2, 'actions.csv': actionsCsv2 });
2191|     expect(oracle2.distributions[1]?.cumulativeObserved).toBeNull();
2192|     expect(oracle2.distributions[1]?.cumulativeTheoreticalTotal).toBe('0.9506');
2193|     const checks2 = checkDistributionEvents(
2194|       parsePricesCsv(pricesCsv2, 'prices.csv').rows,
2195|       parseActionsCsv(actionsCsv2, 'actions.csv').rows,
2196|     const second = checks2.find((c) => c.exDate === '2026-03-11');
2197|     expect(decimalToString(
2198|     )).toBe(oracle2.distributions[1].cumulativeTheoreticalTotal);
2199|     expect(second?.cumulativeObservedMultiplier).toBeUndefined();
2200|   it('N-09 same-day multi-split: oracle accumulates both factors without crashing', () => {
2201|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv });
2202|     expect(oracle.splitWindows).toHaveLength(2);
2203|     expect(oracle.splitWindows[0]?.priceRatio).toBe('6');
2204|     expect(oracle.splitWindows[1]?.priceRatio).toBe('6');
2205|     expect(decimalToString(cumulative.volumeFactor)).toBe(oracle.cumulativeVolumeFactor);
2206|     expect(decimalToString(cumulative.priceFactor)).toBe(oracle.cumulativePriceFactor);
2207| 5:derived ordinary amounts, missing-amount chain breaks, same-day
2208| 49:    """Fixture-declared audit config (fixture.json), with TS defaults."""
2209| 51:    fixture_path = fixture_dir / "fixture.json"
2210| 175:    ex_dates_by_symbol = {}
2211| 177:        dates = ex_dates_by_symbol.setdefault(action["symbol"], [])
2212| 180:    for dates in ex_dates_by_symbol.values():
2213| 194:        siblings = ex_dates_by_symbol[symbol]
2214| 340:            totals = events_by_key.setdefault(key, {"missingAmount": False, "currencies": set()})
2215| 343:                totals["missingAmount"] = True
2216| 346:            if action.get("currency"):
2217| 347:                totals["currencies"].add(action["currency"])
2218| 360:        # Fix-2 N-09: a missing endpoint still forms a cluster (TS
2219| 377:    # missing amount, a currency conflict, a negative derived ordinary
2220| 378:    # amount, or a missing previous close; the observed chain breaks
2221| 379:    # when the observed multiplier is uncomputable (missing endpoint
2222| 380:    # or missing Adj Close). The chains break independently.
2223| 415:        missing_amount = False
2224| 417:            missing_amount = missing_amount or event_totals["missingAmount"]
2225| 423:            if row is not None and row.get("currency"):
2226| 424:                currencies.add(row["currency"])
2227| 431:        theory_broken = (
2228| 432:            missing_amount or len(currencies) > 1 or ordinary_negative
2229| 438:            if theory_broken:
2230| tests/unit/audit.test.ts:224:  it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
2231| tests/unit/export.test.ts:154:  it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
2232| tests/unit/validation-codes.test.ts:34:  it('classifies every emitted code in exactly one grading set', () => {
2233| tests/unit/validation-codes.test.ts:47:  it('has no stale set entries: every classified code is still emitted', () => {
2234| tests/unit/validation-codes.test.ts:56:  it('grades parse failures INDETERMINATE and parsed contradictions CONFIRMED', () => {
2235| 7:// Book §6.4: intraday bars carry explicit pre/regular/post/unknown labels.
2236| 9:// post and excludes unknown. Labels are trusted as given, never inferred.
2237| 39:  unknownBarCount: number;
2238| 40:  unknownRowRefs: RowRef[];
2239| 51:  missingEvidence: string[];
2240| 197:  const unknownBars = bars.filter((bar) => bar.session === 'unknown');
2241| 198:  const unknownRowRefs = unknownBars.map(barRef);
2242| 214:    || unknownBars.length > 0
2243| 217:    // Missing daily bar, missing regular bars, unparseable timestamps, or an
2244| 218:    // unknown label: no verified regular-session conclusion is possible.
2245| 286:  // R-12: the compared daily row and any unknown-label bars are evidence
2246| 299:  if (unknownBars.length > 0) {
2247|   test('flow 11: demo load and manual pick share the load generation — last selection wins', async ({ page }) => {
2248|     await page.evaluate(() => {
2249|       const proto = File.prototype as unknown as { text: () => Promise<string> };
2250|       const original = proto.text;
2251|       proto.text = async function (this: File) {
2252|         if (this.name.startsWith('demo-')) {
2253|           await new Promise((resolve) => setTimeout(resolve, 1500));
2254|         }
2255|         return original.call(this);
2256|       };
2257|     });
2258| 
2259|     await page.getByTestId('load-demo').click();
2260|     await page.getByTestId('file-prices').setInputFiles({
2261|       name: 'manual-prices.csv',
2262|       mimeType: 'text/csv',
2263|       buffer: readFileSync(join(FIXTURES, 'AA-01', 'prices.csv')),
2264|     });
2265| 
2266|     await expect(page.getByTestId('slot-prices')).toContainText('manual-prices.csv');
2267|     // The delayed demo read finishes now; it must not clobber prices.
2268|     await page.waitForTimeout(2000);
2269|     await expect(page.getByTestId('slot-prices')).toContainText('manual-prices.csv');
2270|     await expect(page.getByTestId('slot-actions')).toContainText('demo-aa05-actions.csv');
2271|     await expect(page.getByTestId('continue-profile')).toBeEnabled();
2272| 
2273|     // A fresh demo click is the last selection and wins prices back.
2274|     await page.getByTestId('load-demo').click();
2275|     await expect(page.getByTestId('slot-prices')).toContainText('demo-aa05-prices.csv', { timeout: 10_000 });
2276|     await expect(page.getByTestId('continue-profile')).toBeEnabled();
2277|     await screenshot(page, 'FIX2-11-demo-race.png');
2278|   });
2279| 
2280|   // Fix-2 N-12: with more findings than one rendered page, the count
2281|   // text states rendered vs matching counts exactly.
2282|   test('flow 12: findings count matches the rendered rows beyond one page', async ({ page }) => {
2283| 15:| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 26 files / 224 tests 全过（含迁移 repro 38/38）；`npm run build` exit 0；`npm run test:e2e` 16 passed；`npm run verify:fixtures` exit 0（日志 `evidence/review/gates_round2.txt`、`e2e_round2.txt`） |
2284| 45:协调员核实结论与 Astra 一致（24 FIXED / 6 PARTIALLY_FIXED / 0 NOT_FIXED）。下表为 Astra 裁定 + 协调员核实方式；证据行号与回归测试用例名见 `astra_final_round2.md` §1.2–§1.4，此处不重复抄录。
2285| 74:| R-26 | FIXED | 针集 11 项 + Cookie/Cache 运行时检查 + file:// 离线断言已落地，e2e 绿 |
2286| 100:- **问题**：① `rawDate` 只验日期形状（`^\d{4}-\d{2}-\d{2}$`），正式解析还验日历；`2026-02-30` 的被删行被归入一个永不存在的日期组，有效日期组收不到无法归属标记。② droppedRows 提取 symbol 时无条件回退 `defaultSymbol`，但 symbol 列已映射时空单元格正式解析报 `MISSING_SYMBOL`——被删行被归给默认 symbol，其他 symbol 组仍可 `CONSISTENT`。
2287| 105:- **修复方向**：`rawDate` 复用正式日历校验；symbol 回退仅在 symbol 列未映射/未声明时启用，否则 symbol 记为 undefined 走无法归属通道。
2288| 131:- **问题**：消歧只统计原始文件名冲突。prices=`data.csv`、actions=`data.csv`、intraday=`prices:data.csv` 时，prices 身份生成为 `prices:data.csv`，与 intraday 的原始名重合——manifest 出现两个相同 fileName、不同 SHA-256，RowRef 再次歧义。协调员变体（prices=`actions:x.csv`、actions=`x.csv`、intraday=`x.csv`）同理复现（3 条 manifest 仅 2 个唯一名）。
2289| 134:- **修复方向**：身份生成后验证最终唯一性（冲突时追加稳定后缀或改用与展示名独立的来源身份）；或对全部文件无条件使用 `role:fileName` 并对字面含角色前缀者再消歧。
2290|   for (const row of rows) {
2291|     const { actionType, splitNum, splitDen, cashAmount } = row;
2292|     const issueCount = issues.length;
2293|     if (actionType === 'stock_split' || actionType === 'reverse_split') {
2294|       if (splitNum === undefined) {
2295|         issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_num.`, 'split_num'));
2296|       }
2297|       if (splitDen === undefined) {
2298|         issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_den.`, 'split_den'));
2299|       }
2300|       if (splitNum !== undefined && splitDen !== undefined) {
2301|         const validDirection = actionType === 'stock_split' ? splitNum > splitDen : splitNum < splitDen;
2302|         if (splitNum <= 0n || splitDen <= 0n || !validDirection) {
2303|           issues.push(rowIssue(row, 'INVALID_SPLIT_RATIO', `The ratio ${splitNum}:${splitDen} is invalid for ${actionType}.`));
2304|         }
2305|       }
2306|       if (cashAmount !== undefined) {
2307|         issues.push(rowIssue(
2308|           row, 'UNEXPECTED_FIELD', `Unexpected cash_amount ${cashAmount} on a ${actionType} row.`,
2309|           'cash_amount', 'WARNING',
2310|         ));
2311|       }
2312|     } else {
2313|       if (cashAmount === undefined) {
2314|         issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires cash_amount.`, 'cash_amount'));
2315|       } else if (cashAmount.lte(0)) {
2316|         issues.push(rowIssue(row, 'INVALID_CASH_AMOUNT', `cash_amount must be positive. Received ${cashAmount}.`, 'cash_amount'));
2317|       }
2318|       // Symmetric with cash_amount on a split row: warn, but keep the row.
2319|       if (splitNum !== undefined) {
2320|         issues.push(rowIssue(
2321|           row, 'UNEXPECTED_FIELD', `Unexpected split_num ${splitNum} on a ${actionType} row.`,
2322|       code, message, severity: 'ERROR', file: this.sourceFile, row: this.sourceRow, field,
2323|     });
2324|   }
2325| 
2326|   optional(field: string): string | undefined {
2327|     const index = this.columns.get(field);
2328|     if (index === undefined) return;
2329|     return this.cells[index]?.trim() || undefined;
2330|   }
2331| 
2332|   required(field: string): string | undefined {
2333|     const value = this.optional(field);
2334|     if (value === undefined) this.error('MISSING_VALUE', `The required value for ${field} is missing.`, field);
2335|     return value;
2336|   }
2337| 
2338|   symbol(): string | undefined {
2339|     const symbol = this.columns.has('symbol') ? this.optional('symbol') : this.defaultSymbol;
2340|     if (symbol?.trim()) return symbol;
2341|     this.error('MISSING_SYMBOL', 'The symbol is missing.', 'symbol');
2342|   }
2343| 
2344|   decimal(field: string, required = false): Decimal | undefined {
2345|     const value = required ? this.required(field) : this.optional(field);
2346|     if (value === undefined) return;
2347|     // C-03: bound the numeric domain at parse time. An extreme exponent
2348|     // (1e999999) is finite but expands without bound in fixed-notation
2349| 
2350| exec
2351| /bin/bash -lc "sed -n '290,337p;395,409p;455,476p' src/core/distribution-audit.ts; sed -n '120,143p;188,214p' src/io/csv.ts; sed -n '91,131p' tests/unit/audit.test.ts; grep -nEi 'key|order|manifest|id\\)' tests/unit/export.test.ts|tail -18; sed -n '146,163p' src/core/audit.ts; grep -nE 'nonnumeric|negative|负|整数' 05_code_review/REVIEW_REPORT_R2.md|tail -5; grep -nE 'maxRows|TOO_MANY|oversiz|exceed' src/ui/ImportWizard.tsx; git status --short; sed -n '150,181p' src/core/split-audit.ts; sed -n '31,39p;80,90p' tests/unit/repro-r2-status.test.ts" in /home/hatch/workspace/p048-establishment-r3
2352|  succeeded in 51ms:
2353|       conditionalNote:
2354|         `Matching interpretations: ${matchingKinds(interpretations)}. `
2355|         + 'The Dividends field semantics are undeclared, so the matching '
2356|         + 'interpretation cannot be selected as the verdict.',
2357|     };
2358|   }
2359|   // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
2360|   // expected multiplier always counts the total distribution once, whichever
2361|   // way the Dividends field is declared. Field semantics only choose the
2362|   // mechanism explanation attached to a failure code.
2363|   if (byKind('TOTAL').matches) {
2364|     // R-09: D/P_prev presumes amounts and P_prev share a price basis; an
2365|     // undeclared price basis keeps the match conditional.
2366|     if (config.priceBasis === 'UNKNOWN') {
2367|       return {
2368|         conclusion: 'INDETERMINATE',
2369|         conditionalNote:
2370|           'The observed multiplier matches the total-distribution expectation, but the price '
2371|           + 'basis is undeclared, so whether the distribution amounts and P_prev share a basis '
2372|           + 'cannot be verified.',
2373|       };
2374|     }
2375|     return { conclusion: 'CONSISTENT' };
2376|   }
2377|   // Fix-2 N-04: confirming an inconsistency requires a declared price
2378|   // basis (Book §6.5) — D/P_prev is meaningless if amounts and P_prev
2379|   // may sit on different bases. Under an UNKNOWN basis every would-be
2380|   // confirmation downgrades to SUSPECTED_ANOMALY, mirroring the session
2381|   // R-08 rule; the mechanism code and conditional evidence are kept.
2382|   const confirm = (code?: string): ConclusionOutcome =>
2383|     config.priceBasis === 'UNKNOWN'
2384|       ? {
2385|         conclusion: 'SUSPECTED_ANOMALY',
2386|         code,
2387|         conditionalNote:
2388|           'The observed multiplier deviates from the total-distribution expectation, but the '
2389|           + 'price basis is undeclared, so whether the distribution amounts and P_prev share a '
2390|           + 'basis cannot be verified and the deviation cannot be confirmed.',
2391|       }
2392|       : { conclusion: 'CONFIRMED_INCONSISTENCY', code };
2393|   if (byKind('DOUBLE_COUNT').matches) {
2394|     return confirm('CAPITAL_GAIN_DOUBLE_COUNT');
2395|   }
2396|   if (byKind('ORDINARY_ONLY').matches && capitalGainAmount.gt(0)) {
2397|     return confirm('CAPITAL_GAIN_NOT_ADJUSTED');
2398|   }
2399|   return confirm();
2400| }
2401|     };
2402|   });
2403|   const ordinaryNegative = clusterEvents.some((event) => event.ordinary.lt(0));
2404|   const clusterHasUnknown = clusterActions.some(
2405|     (action) => action.actionType === 'unknown_cash_distribution',
2406|   );
2407|   const clusterReturnOfCapital = amountOf(clusterActions, 'return_of_capital');
2408|   const clusterCapitalGain = amountOf(clusterActions, 'capital_gain_distribution');
2409|   const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
2410|     || dropped.length > 0;
2411| 
2412|   const currencies = new Set<string>();
2413|   for (const action of clusterActions) if (action.currency !== undefined) currencies.add(action.currency);
2414|   if (prevRow?.currency !== undefined) currencies.add(prevRow.currency);
2415|   if (exRow?.currency !== undefined) currencies.add(exRow.currency);
2416|   // and the distribution cannot be judged.
2417|   const splitFactorUnknown = droppedSplits.length > 0;
2418|   if (splitFactorUnknown) mDistribution = undefined;
2419| 
2420|   const theoryBroken = missingAmount || currencyConflict || ordinaryNegative;
2421|   const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
2422|   const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, !theoryBroken);
2423|   const outcome = distributionConclusion(
2424|     computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
2425|     interpretations, config, ordinaryNegative,
2426|   );
2427|   const { code, conditionalNote } = outcome;
2428|   // Fix-2 N-15: dropped price rows inside the interval downgrade the
2429|   // conclusion (CONSISTENT -> INDETERMINATE, CONFIRMED -> SUSPECTED).
2430|   const conclusion = droppedPrices.length > 0
2431|     ? downgradeForDroppedRows(outcome.conclusion)
2432|     : outcome.conclusion;
2433| 
2434|   const priceRefs: RowRef[] = [];
2435|   if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
2436|   if (exRow !== undefined) priceRefs.push(rowRef(exRow));
2437|   const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
2438| function tokenizeCsv(text: string): TokenizedRecord[] {
2439|   if (text === '') return [];
2440|   // Fast path: no quotes and no CR means records are plain lines.
2441|   if (!text.includes('"') && !text.includes('\r')) {
2442|     return text.split('\n').map((lineText, index) => ({
2443|       cells: lineText.split(','),
2444|       startLine: index + 1,
2445|     }));
2446|   }
2447| 
2448|   const records: TokenizedRecord[] = [];
2449|   const length = text.length;
2450|   let index = 0;
2451|   let line = 1;
2452| 
2453|   for (;;) {
2454|     const startLine = line;
2455|     const cells: string[] = [];
2456|     let error: TokenizedRecord['error'];
2457| 
2458|     for (;;) {
2459|       if (text[index] === '"') {
2460|         const segments: string[] = [];
2461|         let segmentStart = index + 1;
2462|         }
2463|       } else {
2464|         let end = length;
2465|         const comma = text.indexOf(',', index);
2466|         if (comma !== -1 && comma < end) end = comma;
2467|         const lf = text.indexOf('\n', index);
2468|         if (lf !== -1 && lf < end) end = lf;
2469|         const cr = text.indexOf('\r', index);
2470|         if (cr !== -1 && cr < end) end = cr;
2471|         cells.push(text.slice(index, end));
2472|         index = end;
2473|       }
2474| 
2475|       if (index >= length) {
2476|         records.push({ cells, startLine, error });
2477|         return records;
2478|       }
2479|       if (text[index] === ',') {
2480|         index += 1;
2481|         if (index >= length) {
2482|           cells.push('');
2483|           records.push({ cells, startLine, error });
2484|           return records;
2485|         }
2486|         continue;
2487|       }
2488|       // Separator: the record is complete.
2489|     expect(validateAuditReportShape(report)).toEqual([]);
2490|     expect(report.rawDataModified).toBe(false);
2491|     expect(report.appVersion).toBe(APP_VERSION);
2492|     expect(report.createdAt).toBe(CREATED_AT);
2493| 
2494|     const summaryTotal = Object.values(report.summary).reduce((sum, count) => sum + count, 0);
2495|     expect(summaryTotal).toBe(report.findings.length);
2496|     expect(report.findings.length).toBeGreaterThan(0);
2497| 
2498|     for (const finding of report.findings) {
2499|       expect(finding.supportingEvidence.length).toBeGreaterThan(0);
2500|       expect(finding.counterEvidence.length).toBeGreaterThan(0);
2501|       expect(finding.alternatives.length).toBeGreaterThan(0);
2502|       expect(finding.missingEvidence.length).toBeGreaterThan(0);
2503|       for (const evidence of [...finding.supportingEvidence, ...finding.counterEvidence]) {
2504|         expect(evidence.rowRefs.length).toBeGreaterThan(0);
2505|         expect(evidence.formulaId.length).toBeGreaterThan(0);
2506|       }
2507|       expect(finding.severity).toBe(severityForStatus(finding.status, finding.category));
2508|     }
2509| 
2510|     const multiset = report.findings
2511|       .map((finding) => `${finding.category}:${finding.status}`)
2512|       .sort();
2513|     expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
2514|     // The fixture's declared expected status is part of the multiset, and
2515|     // no fixture expects a CONFIRMED finding: erroneous CONFIRMED count 0.
2516|     expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
2517|     const expectedConfirmed = EXPECTED_FINDING_MULTISETS[id]!
2518|       .filter((entry) => entry.endsWith(':CONFIRMED_INCONSISTENCY')).length;
2519|     expect(
2520|       report.findings.filter((finding) => finding.status === 'CONFIRMED_INCONSISTENCY'),
2521|     ).toHaveLength(expectedConfirmed);
2522| 
2523|     const ids = report.findings.map((finding) => finding.id);
2524|     expect(ids).toEqual(ids.map((_, index) => `F-${String(index + 1).padStart(4, '0')}`));
2525|   });
2526| 
2527|   it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
2528|     const report = await runFixture('AA-03');
2529|     const splits = report.findings.filter((finding) => finding.category === 'SPLIT');
2530| 29:    manifest: [
2531| 30:      await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode('date,open\n'), 0),
2532| 51:      buildManifestEntry('prices', 'prices.csv', undefined as unknown as Uint8Array, 0),
2533| 55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
2534| 56:    const entry = await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode('abc'), 7);
2535| 67:    await expect(buildManifestEntry('prices', 'prices.csv', new Uint8Array(0), -1)).rejects.toThrow(RangeError);
2536| 68:    await expect(buildManifestEntry('prices', 'prices.csv', new Uint8Array(0), 1.5)).rejects.toThrow(RangeError);
2537| 82:    expect(Object.keys(parsed)).toEqual([
2538| 86:      'input_manifest',
2539| 94:    expect(Object.keys(summary)).toEqual([
2540| 100:    expect(collectKeys(parsed).some((key) => key.toLowerCase().includes('score'))).toBe(false);
2541| 102:    const manifest = parsed.input_manifest as Record<string, unknown>[];
2542| 103:    expect(manifest[0]).toEqual({
2543| 112:    expect(Object.keys(config)).toEqual([
2544| 124:  it('omits undefined optional keys instead of writing null', async () => {
2545| 140:    expect(Object.keys(finding)).toEqual([
2546| 154:  it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
2547| 160:    expect(report.findings.map((finding) => finding.id)).toEqual(['F-0001', 'F-0002']);
2548|       checkDistributionEvents(
2549|         input.prices, input.actions, config, input.droppedActions ?? [], input.droppedPrices ?? [],
2550|       ),
2551|     ),
2552|     ...sessionFindingDrafts(
2553|       checkSessions(input.prices, input.intraday, config, input.droppedIntraday ?? []),
2554|     ),
2555|     ...validationFindingDrafts(issues, input),
2556|   ];
2557| 
2558|   const findings: AuditFinding[] = [...drafts]
2559|     .sort(compareDrafts)
2560|     .map((draft, index) => ({ id: findingId(index), ...draft }));
2561| 
2562|   return {
2563|     schemaVersion: REPORT_SCHEMA_VERSION,
2564|     appVersion: options.appVersion ?? APP_VERSION,
2565|     createdAt: options.createdAt,
2566| 140:- **问题**：CSV 层整数解析失败（非数字、超 64 字符）编码为 `INVALID_VOLUME`/`INVALID_SPLIT_RATIO`，两码均在 R-14 的确定性确认集合内。格式错误没有形成可验证正负/方向/比例的数值，属输入不足而非公式违反；验证层对已解析数值的同名 code（负量、非正比例、方向错误）才是确定性矛盾。两层共用 code 使分级失效。
2567| 141:- **触发**：volume=`N/A` → `VALIDATION CONFIRMED_INCONSISTENCY`；split_num=`unknown` → 同。65 位整数 split_den 同理（C-03 长度拒绝被误分类为确认）。
2568| 144:- **修复方向**：整数解析失败改用独立解析 code（如 `INVALID_NUMBER`），保留验证层确定性 code；同步 R-14 代码表与 DATA_DICTIONARY。
2569| 243:- **时间戳偏移处理**：不同 offset 同刻（-04:00/+05:45/负偏移）、纳秒级差异（.000000001 vs .000000002）、`.1Z` 与 `.100000000Z` 等刻、缺 offset 拒绝均正确；闰秒 `:60` 经 Date.parse 进入 INVALID_TIMESTAMP（依赖引擎，V8 实测路径为拒绝）；超过九位小数不参与比较（精度边界，oracle 微秒差异计入 N-09）。
2570| 253:2. **确认标准对称化**：priceBasis UNKNOWN 时分配确认分支降级（N-04，须先裁定降级目标态）；整数解析失败与确定性违反拆分 code（N-06，R-14 收尾）。
2571| ?? evidence/review/astra_output_round3.txt
2572| ?? evidence/review/astra_prompt_round3.md
2573| /**
2574|  * R-07 confirmation standard (separation condition accepted by the
2575|  * fix-2 N-08 ruling): a median-ratio deviation is heuristic evidence
2576|  * (Book §6.1: market movement is not a mathematical identity), so it
2577|  * confirms an inconsistency only when the observed ratio matches a
2578|  * different concrete factor — another frozen candidate, or 1.0 (no
2579|  * split effect) — within tolerance, refutes the recorded factor beyond
2580|  * tolerance, and the alternative candidate is itself separated from
2581|  * the recorded factor beyond tolerance. The separation condition
2582|  * matters: when the candidate and the recorded factor are within
2583|  * tolerance of each other, an observation matching the candidate
2584|  * cannot deterministically distinguish "candidate factor" from
2585|  * "recorded factor plus market drift", so it stays SUSPECTED_ANOMALY.
2586|  * A deviation matching no concrete alternative also stays
2587|  * SUSPECTED_ANOMALY.
2588|  */
2589| function matchedAlternativeCandidate(
2590|   observed: Decimal, expected: Decimal, tolerancePct: number,
2591| ): Decimal | undefined {
2592|   const candidates = [
2593|     ...CANDIDATE_SPLIT_RATIOS.map(({ num, den }) => splitFactor(num, den).ratio),
2594|     new Decimal(1),
2595|   ];
2596|   return candidates.find((candidate) =>
2597|     withinRelativeTolerance(observed, candidate, tolerancePct)
2598|     && !withinRelativeTolerance(candidate, expected, tolerancePct));
2599| }
2600| 
2601| const CASH_ACTION_TYPES = new Set([
2602|   'cash_dividend', 'capital_gain_distribution', 'return_of_capital', 'unknown_cash_distribution',
2603| ]);
2604| 
2605| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
2606| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
2607| 
2608| function bytes(text: string): ArrayBuffer {
2609|   const encoded = new TextEncoder().encode(text);
2610|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
2611| }
2612| 
2613| async function runWorker(
2614|     const dist = report.findings.find((f) => f.category === 'DISTRIBUTION');
2615|     expect(dist?.status).not.toBe('CONFIRMED_INCONSISTENCY');
2616|   });
2617| 
2618|   it('a plain mismatch also downgrades to SUSPECTED under UNKNOWN basis, and confirms when declared', async () => {
2619|     const files = [
2620|       {
2621|         role: 'prices' as const, fileName: 'prices.csv',
2622|         text: [PRICE_HEADER,
2623|           'X,2026-03-10,100,100,100,100,90,1',
2624|           'X,2026-03-11,100,100,100,100,100,1',
2625| 
2626| exec
2627| /bin/bash -lc "cat >>/tmp/r3.ts <<'EOF'
2628| await r('lost',P,[S,C],[B,'Y,2026-03-10,\"bad',B.replace('50,50,50,50','70,70,70,70')])
2629| await r('control',P,[S,C],[B,B.replace('50,50,50,50','70,70,70,70')])
2630| await r('dupDaily', [...P,p(10).replace('50,50,50,50','70,70,70,70')],[S,C],[B])
2631| await r('isolate',[...P,p(13)],[S,S.replace('-10','-13')])
2632| await r('cashoutside',P,[S,C,C.replace('-10','-09').replace(',2,',',,')])
2633| await r('orphan',P,[S,C,C.replace('-10','-09').replace(',2,',',,').slice(1)])
2634| await r('multi', [p(8),p(10)],[C,C.replace('-10','-09').replace(',2,',',,')])
2635| await r('blankquote',P,[S,C],[B,'\"'])
2636| await r('unknown',P,[S,C,'X,2026-03-10,\"bad'])
2637| EOF
2638| node_modules/.bin/esbuild /tmp/r3.ts --bundle --platform=node --format=esm --outfile=/tmp/r3.mjs && node /tmp/r3.mjs|tail -9; grep -nE 'manifest.*(order|role)|inputManifest.map' tests/unit/*.ts|head; sed -n '204,245p' src/core/session-audit.ts; grep -nE 'actionType|action_type' src/io/csv.ts|tail -8; sed -n '435,443p' src/io/csv.ts; sed -n '207,222p' src/core/distribution-audit.ts; grep -nE 'limits|rowCount|row_count' docs/DATA_DICTIONARY.md|head" in /home/hatch/workspace/p048-establishment-r3
2639|  succeeded in 465ms:
2640| 
2641|   ../../../../tmp/r3.mjs  191.5kb
2642| 
2643| ⚡ Done in 37ms
2644| lost SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=CONSISTENT:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEPARSE_UNTERMINATED_QUOTE
2645| control SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=CONFIRMED:/0
2646| dupDaily SP10=INDETERMINATE:p12/1 DI10=SUSPECTED:p12/1 SE10=CONSISTENT:/0 VAundefined=CONFIRMEDDUPLICATE_SYMBOL_DATE
2647| isolate SP10=CONSISTENT:/0 SP13=SUSPECTED:p12/1 VAundefined=CONFIRMEDDUPLICATE_SYMBOL_DATE
2648| cashoutside SP10=CONSISTENT:/0 DI09=INDETERMINATE:a4/1 DI10=CONFIRMED:/0 VAundefined=INDETERMINATEMISSING_ACTION_FIELD
2649| orphan SP10=CONSISTENT:/0 DI10=INDETERMINATE:a4/1 VAundefined=INDETERMINATEMISSING_SYMBOL
2650| multi SP10=SUSPECTED:/0 DI09=INDETERMINATE:a3/1 DI10=INDETERMINATE:a3/1 VAundefined=INDETERMINATEMISSING_ACTION_FIELD
2651| blankquote SP10=CONSISTENT:/0 DI10=CONFIRMED:/0 SE10=INDETERMINATE:i3/1 VAundefined=INDETERMINATEPARSE_UNTERMINATED_QUOTE
2652| unknown SP10=INDETERMINATE:a4/1 DI10=INDETERMINATE:a4/1 VAundefined=INDETERMINATEPARSE_UNTERMINATED_QUOTE
2653| tests/unit/repro-r11-r12-r14-traceability.test.ts:65:    const identities = report.inputManifest.map((m) => `${m.role}:${m.fileName}`);
2654| tests/unit/repro-r2-status.test.ts:125:    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
2655| tests/unit/repro-r2-status.test.ts:151:    const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
2656| tests/unit/worker.test.ts:47:    expect(result.report.inputManifest.map((entry) => entry.role)).toEqual(['prices', 'actions']);
2657|   const fieldComparisons = buildFieldComparisons(regularOnly, allSessions, daily, config);
2658| 
2659|   const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
2660| 
2661|   let conclusion: AuditStatus;
2662|   let code: string | undefined;
2663|   if (
2664|     ordered === undefined
2665|     || daily === undefined
2666|     || regularOnly === undefined
2667|     || unknownBars.length > 0
2668|     || dropped.length > 0
2669|   ) {
2670|     // Missing daily bar, missing regular bars, unparseable timestamps, or an
2671|     // unknown label: no verified regular-session conclusion is possible.
2672|     conclusion = 'INDETERMINATE';
2673|   } else if (regularMatchesDaily === true && allMatchesDaily === true) {
2674|     conclusion = 'CONSISTENT';
2675|   } else if (regularMatchesDaily === true && allMatchesDaily === false) {
2676|     conclusion = 'SUSPECTED_ANOMALY';
2677|     code = 'SESSION_CONTAMINATION_SUSPECTED';
2678|   } else if (regularMatchesDaily === false && allMatchesDaily === true) {
2679|     conclusion = 'SUSPECTED_ANOMALY';
2680|     code = 'SESSION_CONTAMINATION_SUSPECTED';
2681|   } else {
2682|     conclusion = 'CONFIRMED_INCONSISTENCY';
2683|   }
2684| 
2685|   // R-08 (Plan §0.5): the comparison presumes the daily and intraday series
2686|   // share declared price/volume bases. With either basis UNKNOWN a numeric
2687|   // match stays conditional (INDETERMINATE) and a numeric mismatch cannot
2688|   // be confirmed (SUSPECTED_ANOMALY); SUSPECTED outcomes are unchanged.
2689|   const basisUnknown = config.priceBasis === 'UNKNOWN' || config.volumeBasis === 'UNKNOWN';
2690|   if (basisUnknown && conclusion === 'CONSISTENT') {
2691|     conclusion = 'INDETERMINATE';
2692|   } else if (basisUnknown && conclusion === 'CONFIRMED_INCONSISTENCY') {
2693|     conclusion = 'SUSPECTED_ANOMALY';
2694|   }
2695| 
2696|   const supportingEvidence: EvidenceItem[] = [];
2697|   const counterEvidence: EvidenceItem[] = [];
2698|   if (regularOnly !== undefined) {
2699| 35:const REQUIRED_ACTION_FIELDS = ['ex_date', 'action_type'] as const;
2700| 462:    const actionType = attributedValue('action_type')?.toLowerCase();
2701| 479:      ...(actionType !== undefined ? { actionType } : {}),
2702| 591:  label<T extends string>(field: 'action_type' | 'session', labels: readonly T[]): T | undefined {
2703| 649:    const actionType = record.label('action_type', ACTION_TYPES);
2704| 653:    if (!symbol || !exDate || !actionType) return;
2705| 655:      symbol, exDate, actionType, cashAmount, splitNum, splitDen,
2706|   const rawDate = (cells: string[], field: string): string | undefined => {
2707|     const value = rawValue(cells, field);
2708|     // Fix-2 N-02: attribution reuses the formal calendar validation, so a
2709|     // calendar-invalid date leaves the dropped row unattributable instead
2710|     // of filing it under a day that can never be checked.
2711|     return value !== undefined && isCalendarDate(value) ? value : undefined;
2712|   };
2713|   const noteDropped = (
2714|     cells: string[], sourceRow: number, code: string,
2715|     );
2716|   }
2717|   return interpretations;
2718| }
2719| 
2720| function isValidSplit(action: CorporateAction): boolean {
2721|   const { actionType, splitNum, splitDen } = action;
2722|   if (splitNum === undefined || splitDen === undefined || splitNum <= 0n || splitDen <= 0n) return false;
2723|   return (actionType === 'stock_split' && splitNum > splitDen)
2724|     || (actionType === 'reverse_split' && splitNum < splitDen);
2725| }
2726| 
2727| function matchingKinds(interpretations: readonly DistributionInterpretation[]): string {
2728|   const kinds = interpretations.filter((item) => item.matches).map((item) => item.kind);
2729|   return kinds.length > 0 ? kinds.join(', ') : 'none';
2730| }
2731| 97:| `WARNING` | An input condition that needs attention or limits an audit check. |
2732| 179:### Input limits
2733| 222:| `inputManifest` | `input_manifest` | An array of entries with `role`, `fileName`, `byteSize`, `rowCount`, and `sha256` for each source file. |
2734| 275:`buildManifestEntry(role, fileName, bytes, rowCount)` in `src/io/export.ts` hashes the untouched original bytes with WebCrypto SHA-256 (`sha256Hex`, lowercase hex). Missing bytes throw instead of producing a placeholder hash. `byteSize` is the original byte length. `rowCount` is the number of data rows the parser produced for the file, header excluded; it is not a count of physical lines. The report's `inputManifest` is sorted by role (`prices`, `actions`, `intraday`), then file name.
2735| 286:| `inputManifest[]` | `input_manifest[]` | Each entry: `role`, `file_name`, `sha256`, `bytes` (from `byteSize`), `rows` (from `rowCount`). |
2736| 
2737| exec
2738| /bin/bash -lc "sed -n '671,704p' src/core/distribution-audit.ts; sed -n '113,121p;369,385p' src/io/csv.ts; sed -n '103,135p' tests/unit/repro-r2-status.test.ts; sed -n '48,70p' src/worker/audit.worker.ts; sed -n '174,190p' docs/DATA_DICTIONARY.md; sed -n '88,106p' 05_code_review/REVIEW_REPORT_R2.md; grep -nE '"'^(##|###)|''^- '"\\*\\*问题' 05_code_review/REVIEW_REPORT_R2.md|tail -26; grep -nE 'if.*price|empty|EMPTY' src/worker/audit.worker.ts; sed -n '227,255p' tests/unit/oracle-parity.test.ts; grep -nE 'it\\(' tests/unit/repro-r04*|head" in /home/hatch/workspace/p048-establishment-r3
2739|  succeeded in 0ms:
2740|   if (prevRow !== undefined && prevRow.adjClose === undefined) {
2741|     missingEvidence.push('The previous row has no Adj Close value.');
2742|   }
2743|   if (exRow !== undefined && exRow.adjClose === undefined) {
2744|     missingEvidence.push('The ex-date row has no Adj Close value.');
2745|   }
2746|   if (missingAmount) {
2747|     missingEvidence.push('A cash distribution record is missing its cash amount.');
2748|   }
2749|   if (dropped.length > 0) {
2750|     missingEvidence.push(
2751|       `${dropped.length} action row(s) for this distribution were dropped before the audit `
2752|       + `(${dropped.map((entry) => entry.code).join(', ')}); their amounts are unknown.`,
2753|     );
2754|   }
2755|   if (droppedSplits.length > 0) {
2756|     missingEvidence.push(
2757|       `${droppedSplits.length} split record(s) inside the observation interval were dropped `
2758|       + `before the audit (${droppedSplits.map((entry) => entry.code).join(', ')}); `
2759|       + 'the split factor is unknown.',
2760|     );
2761|   }
2762|   if (droppedPrices.length > 0) {
2763|     const unattributed = droppedPrices.some((entry) => entry.symbol === undefined || entry.date === undefined);
2764|     missingEvidence.push(
2765|       `${droppedPrices.length} price row(s) inside the observation interval were dropped `
2766|       + `before the audit (${droppedPrices.map((entry) => entry.code).join(', ')})`
2767|       + `${unattributed ? '; at least one dropped row could not be attributed to a symbol or date' : ''}`
2768|       + '; the interval input is incomplete.',
2769|     );
2770|   }
2771|   if (currencyConflict) {
2772|     missingEvidence.push(
2773|       `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
2774|  *   and the record is dropped with its true start line while later
2775|  *   records parse normally;
2776|  * - a quoted field unterminated at EOF carries a
2777|  *   PARSE_UNTERMINATED_QUOTE error on its record;
2778|  * - every separator ends a record, so text ending in a separator
2779|  *   yields a trailing single-empty-field record; empty text yields [].
2780|  */
2781| function tokenizeCsv(text: string): TokenizedRecord[] {
2782|   if (text === '') return [];
2783| 
2784|   const report = (code: string, message: string, field?: string) => {
2785|     result.issues.push({ code, message, severity: 'ERROR', file: fileName, field });
2786|   };
2787|   const content = text.replace(/^\uFEFF/, '');
2788|   if (content === '') {
2789|     report('EMPTY_FILE', 'The CSV file is empty.');
2790|     return result;
2791|   }
2792| 
2793|   const records = tokenizeCsv(content);
2794|   const [headerRecord] = records;
2795|   if (!headerRecord) {
2796|     report('EMPTY_FILE', 'The CSV file is empty.');
2797|     return result;
2798|   }
2799|   if (headerRecord.error !== undefined) {
2800|       .toBe('CONFIRMED_INCONSISTENCY');
2801|   });
2802| });
2803| 
2804| describe('N-05 file identity double collision', () => {
2805|   it('every RowRef resolves to exactly one manifest entry when a literal name equals an identity', async () => {
2806|     const report = await runWorker('n-c', DECLARED, [
2807|       {
2808|         role: 'prices', fileName: 'actions:x.csv',
2809|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
2810|       },
2811|       {
2812|         role: 'actions', fileName: 'x.csv',
2813|         text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
2814|       },
2815|       {
2816|         role: 'intraday', fileName: 'x.csv',
2817|         text: [INTRA_HEADER, 'X,2026-03-10,2026-03-10T10:00:00Z,regular,100,100,100,100,1'].join('\n'),
2818|       },
2819|     ]);
2820|     // Spec-correct (§7.4, fix-2 ruling): identities are unique and each
2821|     // RowRef.file is one of them, mapping to exactly one SHA-256.
2822|     const identities = report.inputManifest.map((entry) => `${entry.role}:${entry.fileName}`);
2823|     expect(new Set(identities).size).toBe(identities.length);
2824|     const refs = report.findings.flatMap((f) => [
2825|       ...f.supportingEvidence, ...f.counterEvidence,
2826|     ]).flatMap((e) => e.rowRefs.map((r) => r.file));
2827|     expect(refs.length).toBeGreaterThan(0);
2828|     for (const ref of refs) {
2829|       expect(identities.filter((identity) => identity === ref)).toHaveLength(1);
2830|     }
2831|   });
2832| 
2833| function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
2834|   role: DroppedRow['role'],
2835|   parsed: readonly T[],
2836|   validated: { rows: T[]; issues: ValidationIssue[] },
2837|   identity: (row: T) => Partial<DroppedRow>,
2838| ): DroppedRow[] {
2839|   const kept = new Set(validated.rows.map((row) => row.sourceRow));
2840|   const dropped: DroppedRow[] = [];
2841|   for (const row of parsed) {
2842|     if (kept.has(row.sourceRow)) continue;
2843|     const issue = validated.issues.find(
2844|       (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
2845|     ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
2846|     dropped.push({
2847|       role,
2848|       file: row.sourceFile,
2849|       row: row.sourceRow,
2850|       code: issue?.code ?? 'VALIDATION_DROPPED',
2851|       symbol: row.symbol,
2852|       ...identity(row),
2853|     });
2854|   }
2855|   return dropped;
2856| | `sessionPriceTolerancePct` | `number` | 0.1% | Relative error tolerance for session OHLC comparisons. |
2857| | `sessionVolumeTolerancePct` | `number` | 0.5% | Relative error tolerance for session volume comparisons. |
2858| 
2859| Tolerances are finite, non-negative percentages and are heuristic defaults for synthetic validation. They express how closely an observation supports a hypothesis. A check whose result depends on an `UNKNOWN` basis cannot yield `CONSISTENT`. A price jump without an action record can reach at most `SUSPECTED_ANOMALY` at any tolerance.
2860| 
2861| ### Input limits
2862| 
2863| | Constant | Maximum |
2864| | --- | ---: |
2865| | `maxSymbols` | 20 symbols |
2866| | `maxPriceRows` | 100,000 daily price rows |
2867| | `maxActionRows` | 10,000 corporate action rows |
2868| | `maxIntradayRows` | 250,000 intraday bars |
2869| | `maxFileBytes` | 25 MiB per file (26,214,400 bytes) |
2870| 
2871| ## Formulas and session aggregation
2872| 
2873| - **严重度**：P0｜**状态**：CONFIRMED（复现）
2874| - **位置**：`src/core/distribution-audit.ts:354-374,706-748,765-790`
2875| - **问题**：`clusterEvents` 使用整个区间的有效事件联合判定，但 `buildCheck` 只接收 `droppedFor(group)`（本组 exDate 的被删行）。同一区间两个成员共享同一观察乘数，却得到不同的输入完整性判断。
2876| - **触发**：周五 Adj 98、周一 Adj 100（m=0.98）；周六现金分配 2、周日现金分配金额缺失（被删）。周六检查 `CONSISTENT`，周日合成组 `INDETERMINATE`。
2877| - **期望**（§6.3、§6.5、计划 §0）：同一区间全部成员共享缺失事实，均降 `INDETERMINATE` 并引用被删行。
2878| - **复现**：`repro-r2-astra.test.ts` N-01（周六成员 CONSISTENT，断言失败）。
2879| - **修复方向**：区间生成后聚合去重 droppedRows，传入每个成员检查与累计逻辑。
2880| 
2881| ### 4.2 N-02 日期或 symbol 无法可靠提取时保守降级不完整（Astra）
2882| 
2883| - **严重度**：P0｜**状态**：CONFIRMED（双变体复现）
2884| - **位置**：`src/io/csv.ts:41,436-455,514-518,551-562`；`src/core/session-audit.ts:445-460`；`src/core/distribution-audit.ts:706-727`
2885| - **问题**：① `rawDate` 只验日期形状（`^\d{4}-\d{2}-\d{2}$`），正式解析还验日历；`2026-02-30` 的被删行被归入一个永不存在的日期组，有效日期组收不到无法归属标记。② droppedRows 提取 symbol 时无条件回退 `defaultSymbol`，但 symbol 列已映射时空单元格正式解析报 `MISSING_SYMBOL`——被删行被归给默认 symbol，其他 symbol 组仍可 `CONSISTENT`。
2886| - **触发 A**：有效 regular bars 完全匹配日线 + 一条 `session_date=2026-02-30` 记录 → 有效日 `SESSION CONSISTENT`。
2887| - **触发 B**：`defaultSymbol=AAA`、symbol 列已映射；BBB 完整 session + 一条 symbol 为空的记录 → BBB 组 `CONSISTENT`。
2888| - **期望**（§6.4、§6.5、计划 §0）：不能可靠识别日期/symbol 时按无法归属行保守处理；仅当确实使用默认 symbol 映射（无 symbol 列）时才归入 defaultSymbol。
2889| - **复现**：`repro-r2-astra.test.ts` N-02A、N-02B（均 CONSISTENT，断言失败）。
2890| - **修复方向**：`rawDate` 复用正式日历校验；symbol 回退仅在 symbol 列未映射/未声明时启用，否则 symbol 记为 undefined 走无法归属通道。
2891| 
2892| 117:### 4.4 N-04 未声明 priceBasis 的分配偏差仍可被确认（Astra；协调员独立同现）
2893| 121:- **问题**：R-09 修复只在 TOTAL 匹配分支检查 priceBasis。DOUBLE_COUNT 匹配、ORDINARY_ONLY 匹配与普通不匹配分支在 `priceBasis=UNKNOWN` 时仍直接 `CONFIRMED_INCONSISTENCY`。D 与 P_prev 是否同口径未确认时，偏差不构成确定性公式违反（§6.5 确认须已声明口径）；session 检查（R-08）已对同类情形降级，两处标准不一致。
2894| 127:### 4.5 N-05 消歧后的文件身份仍可能与第三个原始文件名重合（Astra；协调员独立同现）
2895| 131:- **问题**：消歧只统计原始文件名冲突。prices=`data.csv`、actions=`data.csv`、intraday=`prices:data.csv` 时，prices 身份生成为 `prices:data.csv`，与 intraday 的原始名重合——manifest 出现两个相同 fileName、不同 SHA-256，RowRef 再次歧义。协调员变体（prices=`actions:x.csv`、actions=`x.csv`、intraday=`x.csv`）同理复现（3 条 manifest 仅 2 个唯一名）。
2896| 136:### 4.6 N-06 非数值整数输入被分类为确定性公式违反（Astra）
2897| 140:- **问题**：CSV 层整数解析失败（非数字、超 64 字符）编码为 `INVALID_VOLUME`/`INVALID_SPLIT_RATIO`，两码均在 R-14 的确定性确认集合内。格式错误没有形成可验证正负/方向/比例的数值，属输入不足而非公式违反；验证层对已解析数值的同名 code（负量、非正比例、方向错误）才是确定性矛盾。两层共用 code 使分级失效。
2898| 146:### 4.7 N-07 缺失金额被隐式当作零，理论累计链仍可能继续（Astra）
2899| 150:- **问题**：`amountOf` 对缺失金额取 0、空合成组求和为 0；`computable=false` 约束了结论，但理论解释与累计链不使用同一完整性条件。缺失金额区间被算作乘数 1，理论链继续连乘。
2900| 156:### 4.8 N-08 拆股替代候选判定比裁定多一道容差条件（Astra）
2901| 160:- **问题**：`matchedAlternativeCandidate` 要求三条件：观察值反驳期望、观察值支持替代候选、**替代候选本身也不支持期望**。裁定原文只写前两项（「观察比值在容差内匹配另一冻结候选且超出容差地反驳记录比例」）。记录 21:10、观察 1.9、候选 2:1（容差 8%）：观察相对 2.1 偏差 9.52%（反驳）、相对 2.0 偏差 5%（匹配），按裁定字面应 CONFIRMED；实现因 2.0 相对 2.1 偏差 4.76%（候选与期望不可分离）排除候选 → SUSPECTED。
2902| 165:### 4.9 N-09 Oracle 尚未完整复现 TS 的区间、锚点和断链定义（Astra）
2903| 181:### 4.10 N-10 Demo 与手动导入没有共享最新选择代次（Astra）
2904| 185:- **问题**：手动导入以 `loadSeqRef` 按角色管理代次，`loadDemo` 在 App 层直接合并 prices/actions 槽位，不参与该序号；两者共用布尔式 `loadingRoles`。Demo 读取完成可覆盖其后选择的手动文件（或反向使较早的手动选择胜过较晚的 Demo 点击），且 Demo 的 finally 可在手动读取未完成时清除加载标记，使 Continue/Run 提前可用。Demo 载荷为内存小字符串、读取快，竞态窗口窄，故时序部分未在真实浏览器验证。
2905| 189:### 4.11 N-11 畸形尾随引号使扫描/解析状态机分歧，整文件被拒（Astra）
2906| 193:- **问题**：扫描器将字段内第一个非转义闭引号视为引用结束；记录解析器在闭引号后跟非分隔符字符时继续寻找下一个闭引号（吞并后续行）。两状态机记录数不一致 → `PARSE_STRUCTURE_MISMATCH` 整文件拒绝，后续有效行丢失，错误归属退化为文件级。
2907| 199:### 4.12 N-12 Findings 显示数量与已渲染数量不一致（Astra）
2908| 203:- **问题**：计数文案用 `visible.length`（筛选匹配数），DOM 实际渲染 `visible.slice(0,250)`。251 条匹配未展开时界面显示「251 of 251 shown」，实际只有 250 个 finding 按钮。
2909| 207:### 4.13 N-13 区间内被删拆股记录未使分配检查降级（协调员新增）
2910| 211:- **问题**：R-02 因子剥离只处理通过验证的拆股（`isValidSplit` over surviving actions）。拆股记录被删时（缺 split_den、格式错误、RAGGED_ROW 等），其因子不被剥离，分配检查也不知道区间内存在一个不可用的拆股记录：`cashDropped` 过滤将 split 类型被删行排除在分配降级之外。价格实际含拆股因子时，分配被误判确认不一致。
2911| 217:### 4.14 N-14 无法识别 action_type 的被删行被排除在保守降级之外（协调员新增）
2912| 221:- **问题**：`cashDropped` 仅保留 `actionType===undefined` 或属于现金类型集的被删行。被删行的 action_type 单元格若为无法识别的字符串（如拼写错误 `dividnd`），提取值非空且不在现金集内 → 被过滤排除。该行完全可能是一笔金额未知的现金分配（其被删原因正是 `UNKNOWN_ACTION_TYPE`），同日总额未知却仍可判一致。
2913| 227:### 4.15 N-15 被删价格行未传播至拆股/分配检查（协调员新增）
2914| 231:- **问题**：R-04/R-05 通道只传递被删 intraday 与 action 行。价格行被删（INVALID_NUMBER、INVALID_OHLC、RAGGED_ROW 等）时，拆股窗口中位数与分配区间映射在缺行数据上照常判定：窗口实际输入不完整却可判 `CONSISTENT`（小窗口时中位数可被缺行改变）；分配的 prevRow/exRow 被迫改用更远行，F 值跨越更长区间。被删行虽有 VALIDATION finding，但 §6.5 的 CONSISTENT 须「充分输入」——受影响的窗口/区间结论未降级，missingEvidence 仍声称窗口完整。
2915| 237:## 5. 已查无发现项（避免误报）
2916| 250:## 6. 修复优先级建议（供修复会话，T013 复审不改源码）
2917| 262:## 7. 证据索引
2918| 107:  if (!pricesFile) {
2919| 167:    await buildManifestEntry('prices', pricesFile.fileName, new Uint8Array(pricesFile.bytes), pricesParsed.dataRowCount),
2920|       'X,2026-03-09,100,100,100,100,98,1',
2921|       'X,2026-03-10,100,100,100,100,100,1',
2922|       'X,2026-03-11,100,100,100,100,,1',
2923|       'X,2026-03-12,100,100,100,100,100,1',
2924|       'X,2026-03-13,100,100,100,100,100,1',
2925|     ].join('\n');
2926|     const actionsCsv = [ACTION_HEADER,
2927|       'X,2026-03-10,cash_dividend,2,,',
2928|       'X,2026-03-11,cash_dividend,,,',
2929|       'X,2026-03-12,cash_dividend,3,,',
2930|     ].join('\n');
2931|     const oracle = runOracleOnCsvs({ 'prices.csv': pricesCsv, 'actions.csv': actionsCsv });
2932|     // Interval 2 (ex 03-11): amount missing and Adj Close missing.
2933|     // Theory chain breaks (missing amount); observed chain breaks
2934|     // (missing Adj Close). Interval 3 stays broken on both.
2935|     expect(oracle.distributions[1]?.cumulativeTheoreticalTotal).toBeNull();
2936|     expect(oracle.distributions[1]?.cumulativeObserved).toBeNull();
2937|     expect(oracle.distributions[2]?.cumulativeTheoreticalTotal).toBeNull();
2938| 
2939|     const prices = parsePricesCsv(pricesCsv, 'prices.csv');
2940|     const actions = parseActionsCsv(actionsCsv, 'actions.csv');
2941|     const checks = checkDistributionEvents(prices.rows, actions.rows, PARITY_CONFIG);
2942|     const third = checks.find((c) => c.exDate === '2026-03-12');
2943|     expect(third?.interpretations.find((i) => i.kind === 'TOTAL')?.cumulativeTheoreticalMultiplier)
2944|       .toBeUndefined();
2945|     expect(third?.cumulativeObservedMultiplier).toBeUndefined();
2946| 
2947|     // AdjClose missing alone: theory chain continues in both.
2948|     const pricesCsv2 = [PRICE_HEADER,
2949| 47:  it('session is not consistent when a same-day bar has no label', async () => {
2950| 64:  it('default UNKNOWN config keeps the session conclusion conditional', async () => {
2951| 80:  it('earlier sub-ms bar provides the open', () => {
2952| 94:  it('all-aggregate evidence does not claim regular differs when both match', () => {
2953| 
````

