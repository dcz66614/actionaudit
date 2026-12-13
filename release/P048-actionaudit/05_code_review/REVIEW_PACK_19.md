## evidence/review/astra_output_round10.txt (part 2/3)
SHA-256: 3178a4b63e2a3e935272bea028767e047754c0dc84891181f0bcf116b2f1838d
Bytes: 251435
Lines: 4189
Part: 2/3, lines 1083-3191

````text
1083|   const last = cluster[cluster.length - 1]!;
1084|   const previous = rows[first.index - 1]!;
1085|   const current = rows[first.index]!;
1086|   const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
1087|   const interior = rows.slice(first.index, last.index);
1088|   // Fix-2: dropped rows inside the hypothesis window downgrade like
1089|   // any split check (the no-record cap already keeps this at
1090|   // SUSPECTED or below, so the downgrade is recorded as evidence and
1091|   // missing input). Computed before the currency gate and the
1092|   // record-existence evidence: fix-4 K-02 five-tier wording needs
1093|   // the dropped action rows, and fix-9 F-01 puts certain
1094|   // currency-conflict price drops inside the gate set.
1095|   const dropped = affectingDroppedRows(
1096|     current.symbol, pre, post,
1097|     {
1098|       prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
1099|       nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
1100|     },
1101|     droppedPrices, droppedActions,
1102|   );
1103|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1104|   const gateRows = [...pre, ...interior, ...post];
1105|   const currencyEvidence = unprovenWindowCurrencyEvidence(
1106|     gateRows, 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN',
1107|     droppedCurrencyConflictRows(dropped),
1108|   );
1109|   const priceCurrencyBasisProven = currencyEvidence === undefined;
1110|   const commonCurrencyBasisAssumed = priceCurrencyBasisProven
1111|     && gateRows.every((row) => row.currency === undefined);
1112|   // Fix-9 F-01: a certain price row dropped inside the first anchor
1113|   // gap (between the last pre-jump row and the first post-jump row)
1114|   // for a currency conflict is a complete price observation rejected
1115|   // only for its currency declaration: the series contains an
1116|   // observation on that day, so the move's first leg is dated there.
1117|   // The event is dated to the earliest such day; firstObservedDate
1118|   // keeps the first surviving post-jump row, and the hypothesis text
1119|   // discloses the difference. Rows dropped for unusable values carry
1120|   // no observation to date a leg to and do not shift the event date.
1121|   const gapDroppedDates = dropped
1122|     .filter(({ entry, certain }) =>
1123|       certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT'
1124|       && entry.reliableDate && entry.date !== undefined
1125|       && entry.date > previous.date && entry.date < current.date)
1126|     .map(({ entry }) => entry.date!)
1127|     .sort();
1128|   const eventDate = gapDroppedDates[0] ?? current.date;
1129| 
1130|   // The scan locates potentially relevant windows by their raw close values.
1131|   // Candidate-based evidence requires a proven window currency basis.
1132|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
1133|   const postMedianClose = medianDecimal(post.map((row) => row.close));
1134|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
1135|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1136|   if (priceRatio === undefined) return undefined;
1137| 
1138|   const windowCandidate = selectSplitCandidate(priceRatio);
1139|   if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
1140|     return undefined;
1141|   }
1142|   // The anchoring jump itself must sit closer to the candidate than to no
1143|   // jump. For a merged cluster the relevant jump is the combined overnight
1144|   // move (product of the single-day ratios): one leg of a two-day move can
1145|   // sit marginally closer to no-jump while the combined move is split-like.
1146|   const combinedJump = cluster.reduce(
1147|     (product, anchor) => product.mul(anchor.singleDayRatio),
1148|     new Decimal(1),
1149|   );
1150|   if (
1151|     logResidual(combinedJump, windowCandidate.factor.ratio)
1152|       .gt(logResidual(combinedJump, new Decimal(1)))
1153|   ) {
1154|     return undefined;
1155|   }
1156| 
1157|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1158|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
1159|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1160|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1161|     : undefined;
1162|   const volumeSupport = priceCurrencyBasisProven
1163|     ? hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config)
1164|     : 'UNPROVEN_PRICE_CURRENCY';
1165| 
1166|   return {
1167|     symbol: current.symbol,
1168|     eventDate,
1169|     firstObservedDate: current.date,
1170|     fromDate: previous.date,
1171|     candidate: windowCandidate.factor,
1172|     windowCandidate,
1173|     singleDayRatio: first.singleDayRatio,
1174|     singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
1175|     priceRatio,
1176|     priceCurrencyBasisProven,
1177|     commonCurrencyBasisAssumed,
1178|     volumeRatio,
1179|     volumeSupport,
1180|     hasActionRecord: false,
1181|     recordExistence,
1182|     ...(unknownOffDateOnly ? { unknownOffDateOnly, offDateUnknownDates } : {}),
1183|     actionsUnavailableCode,
1184|     preRowRefs,
1185|     postRowRefs,
1186|     droppedRowRefs,
1187|     // Hard cap (Book §0.3): without an action record a split-like jump is at
1188|     // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
1189|     conclusion: downgradeForDroppedRows(
1190|       !priceCurrencyBasisProven || volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
1191|     ),
1192|     supportingEvidence,
1193|     counterEvidence,
1194|     alternatives: [...HYPOTHESIS_ALTERNATIVES],
1195|     });
1196|   }
1197| 
1198|   return drafts;
1199| }
1200| 
1201| function distributionHypothesisText(check: DistributionCheck): string {
1202|   const total = check.interpretations.find((item) => item.kind === 'TOTAL');
1203|   const observed = check.mObserved !== undefined
1204|     ? `observed Adj Close multiplier ${decimalToString(check.mObserved)}`
1205|     : 'no computable Adj Close multiplier';
1206|   const stripped = check.splitFactorProduct !== undefined && check.mDistribution !== undefined
1207|     ? `, distribution multiplier after stripping the in-interval split factor ${decimalToString(check.mDistribution)}`
1208|     : '';
1209|   // The theoretical multiplier is available only on a proven currency basis.
1210|   const expected = total?.theoreticalMultiplier !== undefined
1211|     ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
1212|     : '';
1213|   const joint = check.intervalExDates.length > 1
1214|     ? ` Ex-dates ${check.intervalExDates.join(', ')} share one observation interval and are judged jointly.`
1215|     : '';
1216|   const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
1217|   // Fix-4 K-03: a synthetic group has no usable cash record, so its
1218|   // zero amount placeholders must never read as observed amounts.
1219|   // Qualify the displayed amounts when dropped rows can change either total.
1220|   const amounts = check.amountsUnknown
1221|     ? '(distribution amounts unknown: no usable cash distribution record)'
1222|     : `(ordinary ${check.ordinaryUncomputableReason ?? decimalToString(check.ordinaryAmount)}, `
1223|       + `capital gain ${check.categoryPresentations.capitalGain}`
1224|       + (check.cashCapGainDroppedUnknown ? ', usable records only (dropped rows may add unknown amounts)' : '')
1225|       + ')';
1226|   return (
1227|     `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
1228|     + `${amounts}.${joint}${note}`
1229|   );
1230| }
1231| 
1232| export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
1233|   return checks.map((check) => ({
1234|     category: 'DISTRIBUTION' as const,
1235|     code: check.code,
1236|     status: check.conclusion,
1237|     severity: severityForStatus(check.conclusion, 'DISTRIBUTION'),
1238|     symbol: check.symbol,
1239|     eventDate: check.exDate,
1240|     hypothesis: distributionHypothesisText(check),
1241|     // Fix-2 N-03: a synthetic group (all cash rows dropped) anchors its
1242|     // evidence on the dropped rows, never on an empty reference list.
1243|     supportingEvidence: ensureEvidence(
1244|       check.supportingEvidence,
1245|       check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
1246|       'DIST.SUPPORTING_EVIDENCE_SCAN', 'The multiplier comparisons yielded no supporting evidence.',
1247|     ),
1248|     counterEvidence: ensureEvidence(
1249|       check.counterEvidence,
1250|       check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
1251|       'DIST.COUNTER_EVIDENCE_SCAN', 'The available multiplier comparisons yielded no counter-evidence.',
1252|     ),
1253|     alternatives: ensureStrings(
1254|       check.alternatives,
1255|       'The provider Adj Close semantics may differ from the declared semantics.',
1256|     ),
1257|     missingEvidence: ensureStrings(
1258|       check.missingEvidence,
1259|       distributionCompletenessText(check.commonCurrencyBasisAssumed),
1260|     ),
1261|   }));
1262| }
1263| 
1264| function sessionHypothesisText(check: SessionCheck): string {
1265|   const regular = check.regularMatchesDaily === undefined
1266|     ? 'could not be compared with'
1267|     : check.regularMatchesDaily
1268|       ? 'matches'
1269|       : 'differs from';
1270| 
1271|   // Matching is pure tolerance: an interpretation whose relative residual is
1272|   // within the distribution tolerance is supported by the observation. Rival
1273|   // interpretations may match at once when a capital gain is tiny; the
1274|   // conclusion logic, not the match flag, decides which supported
1275|   // interpretation governs the verdict (TOTAL matching always wins).
1276|   for (const interpretation of interpretations) {
1277|     const { theoreticalMultiplier } = interpretation;
1278|     if (mObserved === undefined || theoreticalMultiplier === undefined) continue;
1279|     interpretation.matches = withinRelativeTolerance(
1280|       mObserved, theoreticalMultiplier, DISTRIBUTION_MATCH_TOLERANCE_PCT,
1281|     );
1282|   }
1283|   return interpretations;
1284| }
1285| 
1286| function isValidSplit(action: CorporateAction): boolean {
1287|   const { actionType, splitNum, splitDen } = action;
1288|   if (splitNum === undefined || splitDen === undefined || splitNum <= 0n || splitDen <= 0n) return false;
1289|   return (actionType === 'stock_split' && splitNum > splitDen)
1290|     || (actionType === 'reverse_split' && splitNum < splitDen);
1291| }
1292| 
1293| function matchingKinds(interpretations: readonly DistributionInterpretation[]): string {
1294|   const kinds = interpretations.filter((item) => item.matches).map((item) => item.kind);
1295|   return kinds.length > 0 ? kinds.join(', ') : 'none';
1296| }
1297| 
1298| interface ConclusionOutcome {
1299|   conclusion: AuditStatus;
1300|   code?: string;
1301|   conditionalNote?: string;
1302| }
1303| 
1304| function distributionConclusion(
1305|   computable: boolean,
1306|   hasUnknownDistribution: boolean,
1307|   returnOfCapitalAmount: Decimal,
1308|   capitalGainAmount: Decimal,
1309|   interpretations: readonly DistributionInterpretation[],
1310|   config: AuditConfig,
1311|   provenNegativeDates: readonly string[],
1312| ): ConclusionOutcome {
1313|   const byKind = (kind: DistributionInterpretationKind) =>
1314|     interpretations.find((item) => item.kind === kind)!;
1315| 
1316|   if (!computable) return { conclusion: 'INDETERMINATE' };
1317| 
1318|   if (provenNegativeDates.length > 0) {
1319|     const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
1320|     return {
1321|       conclusion: 'INDETERMINATE',
1322|       conditionalNote:
1323|         'Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than '
1324|         + `the capital-gain total for ${dateLabel} ${provenNegativeDates.join(', ')}, yielding `
1325|         + 'a negative derived ordinary amount. The records contradict the declared field '
1326|         + 'semantics and the distribution cannot be judged.',
1327|     };
1328|   }
1329| 
1330|   if (config.adjCloseSemantics === 'UNKNOWN') {
1331|     return {
1332|       conclusion: 'INDETERMINATE',
1333|       conditionalNote:
1334|         `Matching interpretations: ${matchingKinds(interpretations)}. `
1335|         + 'The Adj Close semantics are undeclared, so no interpretation can be '
1336|         + 'judged consistent or inconsistent.',
1337|     };
1338|   }
1339|   if (config.adjCloseSemantics === 'PROVIDER_DEFINED') {
1340|     return {
1341|       conclusion: 'INDETERMINATE',
1342|       conditionalNote:
1343|         `Matching interpretations under a total-return assumption: ${matchingKinds(interpretations)}. `
1344|         + 'Provider-defined Adj Close semantics prevent a firm conclusion.',
1345|     };
1346|   }
1347|   if (hasUnknownDistribution) {
1348|     return {
1349|       conclusion: 'INDETERMINATE',
1350|       conditionalNote:
1351|   it('gates the hypothesis through the Worker when validation drops the USD interior row', async () => {
1352|     const finding = splitFinding(await workerReport(mergedPrices('USD')));
1353|     const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];
1354| 
1355|     expect(finding.status).toBe('INDETERMINATE');
1356|     expect(finding.code).toBeUndefined();
1357|     const formulaIds = evidence.map(({ formulaId }) => formulaId);
1358|     expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
1359|     expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.PRICE_RATIO');
1360|     const blocker = evidence.find(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN');
1361|     expect(blocker?.observed).toContain('prices:prices.csv:5 (dropped before the audit: CURRENCY_CONFLICT)');
1362|     expect(blocker?.rowRefs).toContainEqual({ file: 'prices:prices.csv', row: 5 });
1363|     expect(finding.hypothesis).toContain('first observed on trading day 2026-03-11');
1364|   });
1365| 
1366|   it('gates a recorded split window when validation drops a conflicting post row', async () => {
1367|     const prices = [
1368|       price('2026-03-07', 100, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
1369|       price('2026-03-09', 100, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
1370|       price('2026-03-11', 50, 6, 'USD'), price('2026-03-12', 50, 7, 'EUR'),
1371|     ];
1372|     const finding = splitFinding(await workerReport(prices, ['X,2026-03-10,stock_split,,2,1,EUR']));
1373|     const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];
1374| 
1375|     expect(finding.status).toBe('INDETERMINATE');
1376|     expect(evidence.map(({ formulaId }) => formulaId)).not.toContain('SPLIT.PRICE_FACTOR');
1377|     const blocker = evidence.find(({ formulaId }) => formulaId === 'SPLIT.CURRENCY_BASIS_UNPROVEN');
1378|     expect(blocker?.observed).toContain('prices:prices.csv:6 (dropped before the audit: CURRENCY_CONFLICT)');
1379|   });
1380| 
1381|   it('reports both single-day ratios for a merged window in EUR', async () => {
1382| describe('fix9-2 F-04 common currency basis disclosure', () => {
1383|   it.each([
1384|     { currency: undefined, assumed: true },
1385|     { currency: 'EUR', assumed: false },
1386|   ])('sets disclosure to $assumed for a consistent distribution with currency $currency', ({ currency, assumed }) => {
1387|     const report = coreReport({
1388|       prices: corePrices().map((row) => ({ ...row, currency })),
1389|       actions: [action('cash_dividend', 2, 2, currency), action('capital_gain_distribution', 1, 3, currency)],
1390|     });
1391|     const finding = report.findings.find(({ category }) => category === 'DISTRIBUTION')!;
1392|     expect(finding.status).toBe('CONSISTENT');
1393|     expect(report.limitations.filter((limitation) => limitation.includes(currencyAssumption)))
1394|       .toHaveLength(assumed ? 1 : 0);
1395|     expect(finding.missingEvidence).toEqual([
1396|       assumed
1397|         ? 'The distribution inputs and semantics declarations are complete apart from currency declarations: '
1398|           + 'no currency is declared for the compared rows, so this check assumes a common currency basis.'
1399|         : 'The distribution inputs and semantics declarations are complete.',
1400|     ]);
1401|   });
1402| 
1403|   it.each([true, false])('discloses an all-undeclared split window with a judged ratio (recorded: %s)', (recorded) => {
1404|     const report = coreReport({
1405|       prices: [100, 100, 100, 50, 50, 50].map((close, i) =>
1406|         price(`2026-03-${String(i + 7).padStart(2, '0')}`, close, i + 2, undefined)),
1407|       actions: recorded ? [{
1408|         symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', splitNum: 2n, splitDen: 1n,
1409|         sourceFile: 'actions:actions.csv', sourceRow: 2,
1410|       }] : [],
1411|     });
1412|     const finding = splitFinding(report);
1413|     expect(report.limitations.filter((limitation) => limitation.includes(currencyAssumption))).toHaveLength(1);
1414|     expect(finding.supportingEvidence).toContainEqual(expect.objectContaining({
1415|       formulaId: recorded ? 'SPLIT.PRICE_FACTOR' : 'SPLIT.HYPOTHESIS.PRICE_RATIO', observed: '2',
1416|     }));
1417|     expect(finding.missingEvidence).toContain(recorded
1418|       ? 'The window and basis declarations are complete apart from currency declarations: '
1419|         + 'no currency is declared for the window price rows, so this check assumes a common currency basis.'
1420|       : 'No currency is declared for the window price rows; the window price ratios assume a common currency basis.');
1421|   });
1422| 
1423|   it('omits the limitation when all amounts are withheld and there is no multi-row subtotal', () => {
1424|     const prices = corePrices().map((row) => ({ ...row, currency: undefined }));
1425|     const actions = [{ ...action('cash_dividend', 2, 2, undefined), cashAmount: undefined }];
1426|     const [check] = checkDistributionEvents(prices, actions, CONFIG);
1427|     expect(check!.interpretations.every(({ distributionAmount, theoreticalMultiplier }) =>
1428|       distributionAmount === undefined && theoreticalMultiplier === undefined)).toBe(true);
1429|     expect(check!.categoryPresentations.cashDividend).toBe('unknown');
1430|     expect(coreReport({ prices, actions }).limitations).toEqual(coreReport({}).limitations);
1431|   });
1432| 
1433|   it('discloses reliance when only a usable multi-row subtotal can be presented', () => {
1434| describe('fix9-2 F-05 session evidence number agreement', () => {
1435|   const daily = price(EVENT_DATE, 50, 2, 'EUR');
1436|   const bar: IntradayBar = {
1437|     symbol: daily.symbol, sessionDate: EVENT_DATE, timestamp: '2026-03-10T15:30:00-04:00', session: 'regular',
1438|     open: daily.open, high: daily.high, low: daily.low, close: daily.close, volume: daily.volume,
1439|     sourceFile: 'intraday:intraday.csv', sourceRow: 2,
1440|   };
1441|   const droppedIntraday: DroppedRow = {
1442|     role: 'intraday', file: bar.sourceFile, row: 3, code: 'INVALID_NUMBER',
1443|     symbol: bar.symbol, sessionDate: EVENT_DATE,
1444|     reliableSymbol: true, reliableDate: true, reliableActionType: false,
1445|   };
1446| 
1447|   it.each([
1448|     { count: 1, subject: '1 intraday row', verb: 'was' },
1449|     { count: 2, subject: '2 intraday rows', verb: 'were' },
1450|   ])('uses "$subject" and "$verb" for dropped intraday rows', ({ count, subject, verb }) => {
1451|     const report = coreReport({
1452|       prices: [daily], intraday: [bar],
1453|       droppedIntraday: Array.from({ length: count }, (_, i) => ({ ...droppedIntraday, row: i + 3 })),
1454|     });
1455|     const finding = report.findings.find(({ category }) => category === 'SESSION')!;
1456|     const text = JSON.stringify(finding);
1457|     expect(text).toContain(`${subject} for this session date ${verb} dropped`);
1458|     expect(finding.hypothesis).toContain(`${subject} ${verb} dropped before the audit.`);
1459|     expect(text).not.toContain('row(s)');
1460|   });
1461| 
1462|   it('uses singular agreement for one dropped daily price row and one unknown bar', () => {
1463|     const report = coreReport({
1464|       prices: [daily], intraday: [bar, { ...bar, session: 'unknown', sourceRow: 3 }],
1465|       droppedPrices: [{
1466|         role: 'prices', file: daily.sourceFile, row: 3, code: 'INVALID_NUMBER',
1467|         symbol: daily.symbol, date: EVENT_DATE, reliableSymbol: true, reliableDate: true, reliableActionType: false,
1468|       }],
1469|     });
1470|     const finding = report.findings.find(({ category }) => category === 'SESSION')!;
1471|     const text = JSON.stringify(finding);
1472|     expect(text).toContain('1 daily price row for this session date was dropped');
1473|     expect(finding.hypothesis).toContain('1 daily price row was dropped before the audit.');
1474|     expect(text).toContain('1 bar labelled unknown');
1475|     expect(text).toContain('1 bar carries the unknown session label');
1476|     expect(text).not.toContain('row(s)');
1477|   });
1478| fixture-helpers.ts
1479| /usr/bin/node
1480| vite
1481| vitest
1482| 
1483| exec
1484| /bin/bash -lc "tail -16 /tmp/aa10log; grep -m3 -E 'Error|failed|EPERM' /tmp/aa10log; ls tests/unit; grep -nE 'close|open|high|low|volume|conclusion' src/core/session-audit.ts|head -50; sed -n '740,842p;1080,1126p' src/core/distribution-audit.ts; sed -n '180,193p' tests/unit/fix9-regressions.test.ts; cat scripts/verify-fixtures.mjs|head -25" in /home/hatch/workspace/p048-establishment-r10
1485|  succeeded in 220ms:
1486|      × orders bars by actual instant across differing UTC offsets 291ms
1487|      × keeps file order for bars sharing the same instant 238ms
1488|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 298ms
1489|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 304ms
1490|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 264ms
1491|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 142ms
1492|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 260ms
1493|      × never confirms a split without an action record (AA-03 guard) 221ms
1494|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 11291ms
1495|    ❯ split-like hypotheses (T006) (10)
1496|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 287ms
1497|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 979ms
1498|    ❯ split event checks against fixtures and oracle (T005) (13)
1499|      × matches oracle cumulative factors across multiple events 312ms
1500|      × accumulates split factors per symbol in line with the oracle (R-18) 294ms
1501|      × matches the oracle on a reverse split 283ms
1502|  ❯ tests/unit/oracle-parity.test.ts (19 tests | 18 failed) 5019ms
1503|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 11291ms
1504|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 979ms
1505| audit.test.ts
1506| csv-parse.test.ts
1507| decimal.test.ts
1508| distribution-audit.test.ts
1509| export-render.test.ts
1510| export.test.ts
1511| fix3-regressions.test.ts
1512| fix4-regressions.test.ts
1513| fix5-regressions.test.ts
1514| fix6-regressions.test.ts
1515| fix7-regressions.test.ts
1516| fix8-regressions.test.ts
1517| fix9-regressions.test.ts
1518| fixture-helpers.ts
1519| oracle-parity.test.ts
1520| repro-csv-quote-scan.test.ts
1521| repro-decimal-exponent.test.ts
1522| repro-distribution-weekend.test.ts
1523| repro-export-guard.test.ts
1524| repro-export-matrix.test.ts
1525| repro-hypothesis-duplicates.test.ts
1526| repro-r01-r13-r15-splits.test.ts
1527| repro-r02-r03-r05-r06-distributions.test.ts
1528| repro-r04-r08-r10-r17-sessions.test.ts
1529| repro-r11-r12-r14-traceability.test.ts
1530| repro-r2-csv.test.ts
1531| repro-r2-dropped.test.ts
1532| repro-r2-status.test.ts
1533| repro-r22-r23-r24-input.test.ts
1534| repro-r3-astra.test.ts
1535| repro-r3-coordinator.test.ts
1536| repro-r4-astra.test.ts
1537| repro-r4-coordinator.test.ts
1538| repro-r5-astra.test.ts
1539| repro-r5-coordinator.test.ts
1540| repro-r6-astra.test.ts
1541| repro-r6-coordinator.test.ts
1542| repro-r7-astra.test.ts
1543| repro-r7-coordinator.test.ts
1544| repro-r8-astra.test.ts
1545| repro-r8-coordinator.test.ts
1546| repro-r9-coordinator.test.ts
1547| repro-split-rally.test.ts
1548| session-audit.test.ts
1549| smoke.test.ts
1550| split-audit.test.ts
1551| split-hypothesis.test.ts
1552| types-schema.test.ts
1553| validate.test.ts
1554| validation-codes.test.ts
1555| worker.test.ts
1556| 15:  open: Decimal;
1557| 16:  high: Decimal;
1558| 17:  low: Decimal;
1559| 18:  close: Decimal;
1560| 19:  volume: bigint;
1561| 26:  field: 'open' | 'high' | 'low' | 'close' | 'volume';
1562| 53:  conclusion: AuditStatus;
1563| 149:  let high = ordered[0]!.high;
1564| 150:  let low = ordered[0]!.low;
1565| 151:  let volume = 0n;
1566| 153:    if (bar.high.gt(high)) high = bar.high;
1567| 154:    if (bar.low.lt(low)) low = bar.low;
1568| 155:    volume += bar.volume;
1569| 158:    open: ordered[0]!.open,
1570| 159:    high,
1571| 160:    low,
1572| 161:    close: ordered[ordered.length - 1]!.close,
1573| 162:    volume,
1574| 175:    [aggregate.open, daily.open],
1575| 176:    [aggregate.high, daily.high],
1576| 177:    [aggregate.low, daily.low],
1577| 178:    [aggregate.close, daily.close],
1578| 182:  const volumeMatches = withinRelativeTolerance(
1579| 183:    decimalFromBigInt(aggregate.volume),
1580| 184:    decimalFromBigInt(daily.volume),
1581| 187:  return pricesMatch && volumeMatches;
1582| 196:  const fields: SessionFieldComparison['field'][] = ['open', 'high', 'low', 'close', 'volume'];
1583| 198:    const tolerance = field === 'volume'
1584| 203:      return field === 'volume' ? decimalFromBigInt(source.volume) : source[field];
1585| 220:  return `open=${decimalToString(aggregate.open)}, high=${decimalToString(aggregate.high)}, `
1586| 221:    + `low=${decimalToString(aggregate.low)}, close=${decimalToString(aggregate.close)}, `
1587| 222:    + `volume=${aggregate.volume.toString()}`;
1588| 252:  let conclusion: AuditStatus;
1589| 267:    // unknown label: no verified regular-session conclusion is possible.
1590| 268:    conclusion = 'INDETERMINATE';
1591| 270:    conclusion = 'CONSISTENT';
1592| 272:    conclusion = 'SUSPECTED_ANOMALY';
1593| 275:    conclusion = 'SUSPECTED_ANOMALY';
1594| 278:    conclusion = 'CONFIRMED_INCONSISTENCY';
1595| 282:  // share declared price/volume bases. With either basis UNKNOWN a numeric
1596| 285:  const basisUnknown = config.priceBasis === 'UNKNOWN' || config.volumeBasis === 'UNKNOWN';
1597| 286:  if (basisUnknown && conclusion === 'CONSISTENT') {
1598| 287:    conclusion = 'INDETERMINATE';
1599| 288:  } else if (basisUnknown && conclusion === 'CONFIRMED_INCONSISTENCY') {
1600| 289:    conclusion = 'SUSPECTED_ANOMALY';
1601| 299:        ? `open=${decimalToString(daily.open)}, high=${decimalToString(daily.high)}, `
1602| 300:          + `low=${decimalToString(daily.low)}, close=${decimalToString(daily.close)}, `
1603| 301:          + `volume=${daily.volume.toString()}`
1604| 341:        `open=${decimalToString(daily.open)}, high=${decimalToString(daily.high)}, `
1605| 342:        + `low=${decimalToString(daily.low)}, close=${decimalToString(daily.close)}, `
1606|   const droppedSubject = hasCertainCash ? 'Dropped' : 'dropped';
1607|   for (const [date, rows] of droppedRowsByDate(otherDateProvenCash)) {
1608|     const certainRows = rows.filter(({ certain }) => certain);
1609|     const uncertainRows = rows.filter(({ certain }) => !certain);
1610|     if (certainRows.length > 0) {
1611|       const single = certainRows.length === 1;
1612|       syntheticClauses.push(
1613|         `${single ? `${article} dropped cash record` : `${droppedSubject} cash records`} `
1614|         + `dated ${date} (${droppedIdentities(certainRows)}) `
1615|         + `${single ? 'is' : 'are'} proven to belong to another ex-date of the joint interval`
1616|         + (hasCertainCash ? ` and ${single ? 'is not a record' : 'are not records'} for ${exDate}` : ''),
1617|       );
1618|       droppedMissingClauses.push(
1619|         single
1620|           ? `the dropped cash record dated ${date} belongs to another ex-date of the interval and its amount is unknown`
1621|           : `the dropped cash records dated ${date} belong to another ex-date of the interval and their amounts are unknown`,
1622|       );
1623|     }
1624|     if (uncertainRows.length > 0) {
1625|       const single = uncertainRows.length === 1;
1626|       syntheticClauses.push(
1627|         `${single ? `${article} dropped cash-type record` : `${droppedSubject} cash-type records`} `
1628|         + `reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
1629|         + `${single ? 'is not a record' : 'are not records'} for ${exDate}, `
1630|         + `although whether ${single ? 'it belongs' : 'they belong'} to this symbol cannot be proven`,
1631|       );
1632|       droppedMissingClauses.push(
1633|         single
1634|           ? `whether the dropped cash-type record reliably dated ${date} belongs to this symbol is unknown, `
1635|             + `and records reliably dated ${date} are not records for ${exDate}`
1636|           : `the dropped cash-type records reliably dated ${date} are not records for ${exDate}, `
1637|             + 'and whether they belong to this symbol is unknown',
1638|       );
1639|     }
1640|   }
1641|   if (unknownTypeCandidates.size > 0) {
1642|     const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
1643|     const single = unknownTypeCandidates.size === 1;
1644|     syntheticClauses.push(
1645|       `${hasCertainCash ? (single ? 'An additional' : 'Additional') : 'the'} `
1646|       + `dropped ${single ? 'row' : 'rows'} with unknown type`
1647|       + ` (${identities}) may ${hasCertainCash ? 'also ' : ''}involve a cash distribution`,
1648|     );
1649|     droppedMissingClauses.push(
1650|       `whether the unknown-type ${single ? 'row' : 'rows'} (${identities}) `
1651|       + `${single ? 'involves' : 'involve'} a cash distribution for ${exDate} is unknown`,
1652|     );
1653|   }
1654|   for (const [date, rows] of droppedRowsByDate(unknownTypeOtherDate)) {
1655|     const single = rows.length === 1;
1656|     const typeAndDate = single ? 'has unknown type and is not a record' : 'have unknown type and are not records';
1657|     syntheticClauses.push(
1658|       `${single ? `${article} dropped row` : `${droppedSubject} rows`} `
1659|       + `reliably dated ${date} (${droppedIdentities(rows)}) ${typeAndDate} for ${exDate}`,
1660|     );
1661|     droppedMissingClauses.push(
1662|       `the dropped ${single ? 'row' : 'rows'} reliably dated ${date} ${typeAndDate} for ${exDate}`,
1663|     );
1664|   }
1665|   // A synthetic group always has at least one this-date candidate:
1666|   // certain dropped cash or a dropped row of unknown type at this date.
1667|   const syntheticExplanation = hasCertainCash
1668|     ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
1669|       + 'the references cite the dropped records, whose amounts are unknown.'
1670|       + (syntheticClauses.length > 0 ? ` ${syntheticClauses.join('. ')}. All amounts are unknown.` : '')
1671|     : `No usable cash distribution record is available for ${exDate}; `
1672|       + `${syntheticClauses.join('; ')}, so whether a cash distribution record exists cannot be determined for ${exDate} `
1673|       + 'and any amount is unknown.';
1674|   const ordinaryExplanation = ordinaryComputable
1675|     ? 'The ordinary amount is derived by subtracting the capital-gain total.'
1676|     : missingOrdinaryRows.length > 0
1677|       ? 'The ordinary amount cannot be derived by subtraction while an input total is unknown.'
1678|       : ordinaryCurrencyConflict
1679|         ? 'The cash and capital-gain amounts are stated in conflicting currencies, '
1680|           + 'so the ordinary amount cannot be derived by subtraction.'
1681|         : `Currency is not declared for ${undeclaredOrdinaryRows}. A common pricing basis cannot be proven, `
1682|           + 'so the ordinary amount cannot be derived by subtraction.';
1683|   const missingAmountExplanation = (coverage: typeof cashCoverage, total: string) => {
1684|     const rows = coverage.missingAmountRows;
1685|     if (rows.length === 0) return '';
1686|     const subject = rows.length === 1
1687|       ? `A usable ${rows[0]!.actionType} record (${rowIdentities(rows)}) is missing its cash amount`
1688|       : `Usable ${rows[0]!.actionType} records (${rowIdentities(rows)}) are missing their cash amounts`;
1689|     return ` ${subject}, so the ${total} is unknown.`;
1690|   };
1691|   const supportingEvidence: EvidenceItem[] = [{
1692|     formulaId: 'DIST.ACTION_RECORD',
1693|     observed: amountsUnknown
1694|       ? 'amounts unknown (no usable cash distribution record)'
1695|       : `cashDividend=${categoryPresentations.cashDividend}, `
1696|         + `ordinary=${ordinaryUncomputableReason ?? decimalToString(ordinaryAmount)}, `
1697|         + `capitalGain=${categoryPresentations.capitalGain}, `
1698|         + `returnOfCapital=${categoryPresentations.returnOfCapital}, `
1699|         + `unknown=${categoryPresentations.unknown}`
1700|         + (currentEvent.amountsDroppedUnknown ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
1701|     rowRefs: actionRefs,
1702|     explanation: amountsUnknown
1703|       ? syntheticExplanation
1704|       : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`
1705|         + (includesCapitalGains
1706|           ? ' The cash_dividend records transcribe a Dividends field that already includes capital gains. '
1707|             + ordinaryExplanation
1708|           : '')
1709|   const missingEvidence: string[] = [];
1710|   if (prevRow === undefined) {
1711|     missingEvidence.push('No price row before the ex-date provides the previous close P_prev.');
1712|   }
1713|   if (exRow === undefined) {
1714|     missingEvidence.push('No price row on or after the ex-date provides the ex-date adjustment factor.');
1715|   }
1716|   if (pricesUnavailableCode !== undefined) {
1717|     missingEvidence.push(
1718|       `The prices file is unavailable (${pricesUnavailableCode}); `
1719|       + 'no usable price rows could be read for the observation interval.',
1720|     );
1721|   }
1722|   if (prevRow !== undefined && prevRow.adjClose === undefined) {
1723|     missingEvidence.push('The previous row has no Adj Close value.');
1724|   }
1725|   if (exRow !== undefined && exRow.adjClose === undefined) {
1726|     missingEvidence.push('The ex-date row has no Adj Close value.');
1727|   }
1728|   if (clusterActions.some((action) => action.cashAmount === undefined)) {
1729|     missingEvidence.push('A cash distribution record is missing its cash amount.');
1730|   }
1731|   if (dropped.length > 0) {
1732|     missingEvidence.push(
1733|       `${intervalCoverageText(droppedAffecting, 'action row')} before the audit `
1734|       + `(${dropped.map((entry) => entry.code).join(', ')}); `
1735|       + `${droppedMissingClauses.join('; ')}.`,
1736|     );
1737|   }
1738|   if (droppedSplits.length > 0) {
1739|     missingEvidence.push(
1740|       `${intervalCoverageText(droppedSplitsAffecting, 'split record')} before the audit `
1741|       + `(${droppedSplits.map((entry) => entry.code).join(', ')}); `
1742|       + 'the split factor is unknown.',
1743|     );
1744|   }
1745|   if (droppedPossibleSplits.length > 0) {
1746|     missingEvidence.push(
1747|       `The split factor is unknown: dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
1748|       + `(${droppedIdentities(droppedPossibleSplits)}) may be split records in the interval.`,
1749|     );
1750|   }
1751|   if (droppedPrices.length > 0) {
1752|     missingEvidence.push(
1753|       `${intervalCoverageText(droppedPricesAffecting, 'price row')} before the audit `
1754|       + `(${droppedPrices.map((entry) => entry.code).join(', ')}); `
1755|       + 'the interval input is incomplete.',
1756|     expect(total).toBeDefined();
1757|     expect(total?.distributionAmount).toBeUndefined();
1758|   });
1759| });
1760| 
1761| function coreReport(input: Partial<AuditInput>): AuditReport {
1762|   return runAudit(
1763|     { prices: [], actions: [], intraday: [], manifest: [], ...input },
1764|     CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' },
1765|   );
1766| }
1767| 
1768| const currencyAssumption = 'the audit assumes a common currency basis for those rows';
1769| 
1770| // T012 verify:fixtures — fail-closed fixture + frozen-literal gate.
1771| //
1772| // Checks, each printed with PASS/FAIL (any FAIL exits 1):
1773| //   1. All eight fixtures (AA-01..AA-08) carry fixture.json with id, config
1774| //      (all eight AuditConfig fields), expectedStatus in the four audit
1775| //      states, and a non-empty derivation.
1776| //   2. Each fixture's expected.json equals a fresh run of the independent
1777| //      Python oracle (oracle/reference_math.py <fixtureDir>), field for
1778| //      field — the same mechanism tests/unit/fixture-helpers.ts uses.
1779| //   3. Frozen specification literals in src/core/types.ts and audit.ts:
1780| //      REPORT_SCHEMA_VERSION, rawDataModified: false, CANDIDATE_SPLIT_RATIOS
1781| //      (2,3,4,5,10,20 and reciprocals), LIMITS (20 / 100000 / 10000 /
1782| //      250000 / 25 MiB), default tolerances (8 / 45 / 0.1 / 0.5).
1783| //
1784| // Runs under plain node (no build artifacts needed): reads files and calls
1785| // python3 for the oracle.
1786| import { execFileSync } from 'node:child_process';
1787| import { readFileSync } from 'node:fs';
1788| import { join } from 'node:path';
1789| 
1790| const ROOT = process.cwd();
1791| const FOUR_STATES = ['CONSISTENT', 'SUSPECTED_ANOMALY', 'CONFIRMED_INCONSISTENCY', 'INDETERMINATE'];
1792| const CONFIG_FIELDS = [
1793|   'priceBasis', 'volumeBasis', 'adjCloseSemantics', 'dividendsFieldSemantics',
1794|   'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct',
1795| 
1796| exec
1797| /bin/bash -lc "grep -nEi 'session|intraday|basis' docs/DATA_DICTIONARY.md|head -28; tail -20 /tmp/aa10log; grep -nE 'AA-|expected|exact' tests/unit/audit.test.ts|head -28; grep -nHE '100_000|250_000' tests/unit/*.ts; sed -n '1151,1186p;850,885p' src/core/distribution-audit.ts; grep -nE 'currency|Intraday' src/core/types.ts; git status --short" in /home/hatch/workspace/p048-establishment-r10
1798|  succeeded in 389ms:
1799| 17:| `CONFIRMED_INCONSISTENCY` | A deterministic formula is violated under an explicit basis with sufficient input. |
1800| 19:| `CONSISTENT` | The checks found no contradiction within the declared basis and scope. Data authenticity and completeness are outside this conclusion. |
1801| 20:| `INDETERMINATE` | An essential basis, action record, session label, or data item is missing or insufficient for a reliable judgment. |
1802| 31:### PriceBasis and VolumeBasis
1803| 37:| `UNADJUSTED` | The series uses the historical share basis in effect on each observation date. |
1804| 39:| `UNKNOWN` | The basis is unspecified or unverified. |
1805| 68:### SessionLabel
1806| 72:| `pre` | Before the regular session. |
1807| 73:| `regular` | Within the regular session. |
1808| 74:| `post` | After the regular session. |
1809| 75:| `unknown` | The source explicitly marks the session as unknown. |
1810| 83:| `SESSION` | Intraday session aggregation or comparison with a daily row. |
1811| 92:| `intraday` | Intraday bar CSV. |
1812| 124:| `volume` | `bigint` | Yes | `volume` | Daily volume under the declared volume basis. |
1813| 146:### Currency basis contract (fix-8)
1814| 150:| Currency declarations among participants | Basis |
1815| 152:| All undeclared throughout the window or distribution interval | The audit assumes a common undeclared currency basis and allows deterministic calculations. |
1816| 153:| Undeclared participant with a declaration elsewhere in the window or distribution interval | The basis is unproven for formulas using the undeclared participant. Affected comparisons are `INDETERMINATE` and the evidence names the undeclared rows. |
1817| 154:| One consistent currency declared on every participant | The formula has a proven currency basis. |
1818| 155:| More than one declared currency | The basis is unproven because the currencies conflict. Affected comparisons are `INDETERMINATE`. |
1819| 157:When a finding's amounts, ratios, or conclusion rely on the all-undeclared common currency basis assumption, the report discloses the assumption in its limitations. The finding's missing-evidence text qualifies any claim that the inputs and declarations are complete, and split hypotheses without a usable action record explicitly disclose the assumption in their missing evidence.
1820| 159:Subtraction and definite category totals require a proven basis for their own amount rows. The audit reports per-currency subtotals, including an undeclared group when applicable, when a category's amounts cannot be combined. A within-amount comparison can use a proven basis even if the prices use a different currency.
1821| 161:An interpretation's `distributionAmount` requires complete component categories and a proven currency basis among its own component amount rows only. `TOTAL`, `ORDINARY_ONLY`, and `DOUBLE_COUNT` use cash and, where required by the interpretation, capital gains. `UNKNOWN_COUNTED` also uses unknown cash distributions. Return of capital is presented separately.
1822| 163:Amount-to-price comparisons require a proven currency basis across the participating distribution amount rows and the available endpoint price rows. This applies to theoretical distribution multipliers and conclusions that depend on them. Split window price ratios require a proven basis across every price row participating in the judged ratios, including interior rows of a merged multi-anchor window that enter single-day ratios. A price row dropped before the audit for a currency conflict inside the window also leaves the basis unproven. When a price row dropped for a currency conflict falls between the last pre-jump row and the first post-jump row, the hypothesis event date is the earliest such dropped row's date, and the first observed post-jump trading day is stated separately.
1823| 165:### IntradayBar
1824| 167:The `intraday` file is optional. Each parsed bar requires all nine standard columns listed below, which make up `INTRADAY_FIELDS`. The source supplies the trading session date and label explicitly.
1825| 172:| `sessionDate` | `string` | Yes | `session_date` | Trading session date in `YYYY-MM-DD` format. |
1826| 174:| `session` | `SessionLabel` | Yes | `session` | Session label supplied by the user or data source. |
1827|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 173ms
1828|      × orders bars by actual instant across differing UTC offsets 291ms
1829|      × keeps file order for bars sharing the same instant 238ms
1830|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 298ms
1831|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 304ms
1832|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 264ms
1833|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 142ms
1834|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 260ms
1835|      × never confirms a split without an action record (AA-03 guard) 221ms
1836|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 11291ms
1837|    ❯ split-like hypotheses (T006) (10)
1838|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 287ms
1839|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 979ms
1840|    ❯ split event checks against fixtures and oracle (T005) (13)
1841|      × matches oracle cumulative factors across multiple events 312ms
1842|      × accumulates split factors per symbol in line with the oracle (R-18) 294ms
1843|      × matches the oracle on a reverse split 283ms
1844|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 661ms
1845|    ❯ distribution downgrades and grouping (T007) (7)
1846|      × accumulates multipliers across ex-dates in line with the oracle 299ms
1847| 18:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
1848| 28:  expectedStatus: string;
1849| 32:    expectedStatus: string;
1850| 63:    expectedStatus: fixture.expectedStatus,
1851| 72:// R-19: exact expected finding multisets (category:status), hand-checked
1852| 73:// against each fixture's derivation. A weaker "expected status present"
1853| 76:  'AA-01': ['SPLIT:CONSISTENT'],
1854| 77:  'AA-02': ['SPLIT:CONSISTENT'],
1855| 78:  'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
1856| 79:  'AA-04': ['DISTRIBUTION:CONSISTENT'],
1857| 80:  'AA-05': ['DISTRIBUTION:INDETERMINATE'],
1858| 81:  'AA-06': ['DISTRIBUTION:INDETERMINATE'],
1859| 82:  'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
1860| 83:  'AA-08': ['SESSION:INDETERMINATE'],
1861| 87:  it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
1862| 88:    const { expectedStatus } = await loadAuditFixture(id);
1863| 116:    // The fixture's declared expected status is part of the multiset, and
1864| 118:    expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
1865| 119:    const expectedConfirmed = EXPECTED_FINDING_MULTISETS[id]!
1866| 123:    ).toHaveLength(expectedConfirmed);
1867| 129:  it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
1868| 130:    const report = await runFixture('AA-03');
1869| 137:  it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
1870| 138:    const report = await runFixture('AA-06');
1871| 144:  it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
1872| 145:    const report = await runFixture('AA-08');
1873| 151:  it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
1874| 152:    const report = await runFixture('AA-01');
1875| tests/unit/types-schema.test.ts:70:    expect(LIMITS.maxPriceRows).toBe(100_000);
1876| tests/unit/types-schema.test.ts:72:    expect(LIMITS.maxIntradayRows).toBe(250_000);
1877|   }];
1878|   // Each adjustment factor divides two prices from the same row. The
1879|   // observed and split-stripped multipliers are ratios of dimensionless factors.
1880|   if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
1881|     supportingEvidence.push({
1882|       formulaId: 'DIST.ADJ_FACTOR',
1883|       observed: decimalToString(mObserved),
1884|       rowRefs: evidenceRefs,
1885|       explanation:
1886|         `F_prev = AdjClose/Close = ${decimalToString(fPrev)} and F_ex = ${decimalToString(fEx)}, `
1887|         + 'so m_observed = F_prev/F_ex.',
1888|     });
1889|   }
1890|   if (splitFactorProduct !== undefined && mObserved !== undefined && mDistribution !== undefined) {
1891|     supportingEvidence.push({
1892|       formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
1893|       observed: decimalToString(mDistribution),
1894|       expected: decimalToString(mObserved),
1895|       rowRefs: [...splitActionRefs, ...evidenceRefs],
1896|       explanation:
1897|         `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
1898|         + `to m_observed; stripping it gives m_dist = m_observed × ${decimalToString(splitFactorProduct)} `
1899|         + `= ${decimalToString(mDistribution)}`
1900|         + (!theoryBroken ? ', which is compared with the distribution multipliers.' : '.'),
1901|     });
1902|   } else if (splitFactorProduct !== undefined && mObserved !== undefined && droppedPossibleSplits.length > 0) {
1903|     supportingEvidence.push({
1904|       formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
1905|       observed: 'unknown',
1906|       expected: decimalToString(mObserved),
1907|       rowRefs: [...splitActionRefs, ...evidenceRefs, ...droppedSplitRefs,
1908|         ...droppedPossibleSplits.map(({ entry }) => ({ file: entry.file, row: entry.row }))],
1909|       explanation:
1910|         `The known split factor product ${decimalToString(splitFactorProduct)} is not provably complete because `
1911|         + `dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
1912|         + `(${droppedIdentities(droppedPossibleSplits)}) may be further split records, so the stripped multiplier is unknown.`,
1913|   if (config.adjCloseSemantics === 'UNKNOWN') {
1914|     missingEvidence.push('The Adj Close semantics are undeclared.');
1915|   }
1916|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
1917|     missingEvidence.push('The Dividends field semantics are undeclared.');
1918|   }
1919|   if (config.priceBasis === 'UNKNOWN') {
1920|     missingEvidence.push(
1921|       'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
1922|       + 'basis cannot be verified.',
1923|     );
1924|   }
1925|   if (currentGroupProvenNegative) {
1926|     missingEvidence.push(
1927|       'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total '
1928|       + 'at least the capital-gain total), or a corrected field-semantics declaration.',
1929|     );
1930|   }
1931|   if (includesCapitalGains && !currentEvent.cashCapGainComplete) {
1932|     const { cashComplete, capGainComplete, cashDroppedUnknown, capGainDroppedUnknown } = currentEvent;
1933|     const bothUnknown = !cashComplete && !capGainComplete;
1934|     const unknownTotals = bothUnknown ? 'the cash and capital-gain totals'
1935|       : !cashComplete ? 'the cash total' : 'the capital-gain total';
1936|     const droppedTotals = cashDroppedUnknown && capGainDroppedUnknown ? 'the cash and capital-gain totals'
1937|       : cashDroppedUnknown ? 'the cash total' : 'the capital-gain total';
1938|     const mixedCauses = bothUnknown && cashDroppedUnknown !== capGainDroppedUnknown;
1939|     const cause = mixedCauses
1940|       ? `. Dropped rows may add to ${droppedTotals}. The ${cashDroppedUnknown ? 'capital-gain' : 'cash'} total `
1941|         + 'is unknown because a usable record is missing its cash amount.'
1942|       : currentEvent.cashCapGainDroppedUnknown
1943|         ? ` because dropped rows may add to ${droppedTotals}.`
1944|         : ' because a usable record is missing its cash amount.';
1945|     missingEvidence.push(
1946|       `Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date ${exDate} `
1947|       + `since ${unknownTotals} ${bothUnknown ? 'are' : 'is'} unknown${cause}`,
1948|     );
1949| 57:  currency?: string;
1950| 68:  currency?: string;
1951| 72:export interface IntradayBar extends SourceLocation {
1952| 114:  maxIntradayRows: 250_000,
1953| 190:  intraday: IntradayBar[];
1954| 192:  /** Intraday rows dropped by parsing/validation (R-04); absent means none known. */
1955| 193:  droppedIntraday?: DroppedRow[];
1956| 255:  /** Intraday session date (role 'intraday'), present only when reliableDate is true. */
1957| 376:export const PRICE_FIELDS = ['symbol', 'date', 'open', 'high', 'low', 'close', 'adj_close', 'volume', 'currency'] as const;
1958| 381:  'symbol', 'ex_date', 'action_type', 'cash_amount', 'currency', 'split_num', 'split_den', 'source_ref',
1959| 388:export type IntradayField = (typeof INTRADAY_FIELDS)[number];
1960| ?? evidence/review/astra_output_round10.txt
1961| ?? evidence/review/astra_prompt_round10.md
1962| 
1963| exec
1964| /bin/bash -lc "tail -18 /tmp/aa10log; grep -n 'python' tests/unit/fixture-helpers.ts; python3 --version; grep -nHE 'planted|performance.now|100000' tests/{unit,e2e}/*.ts|head -24; sed -n '328,385p;555,606p' src/core/distribution-audit.ts; sed -n '510,549p' src/core/split-audit.ts; ls node_modules/.bin|grep -E 'tsx|esbuild'" in /home/hatch/workspace/p048-establishment-r10
1965|  succeeded in 214ms:
1966|      × keeps file order for bars sharing the same instant 238ms
1967|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 298ms
1968|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 304ms
1969|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 264ms
1970|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 142ms
1971|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 260ms
1972|      × never confirms a split without an action record (AA-03 guard) 221ms
1973|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 11291ms
1974|    ❯ split-like hypotheses (T006) (10)
1975|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 287ms
1976|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 979ms
1977|    ❯ split event checks against fixtures and oracle (T005) (13)
1978|      × matches oracle cumulative factors across multiple events 312ms
1979|      × accumulates split factors per symbol in line with the oracle (R-18) 294ms
1980|      × matches the oracle on a reverse split 283ms
1981|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 661ms
1982|    ❯ distribution downgrades and grouping (T007) (7)
1983|      × accumulates multipliers across ex-dates in line with the oracle 299ms
1984| 53:  const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encoding: 'utf8' });
1985| Python 3.12.3
1986| tests/unit/audit.test.ts:163:      'SYNTH,2026-03-04,100,100,100,100,100,1000000,USD',
1987| tests/unit/audit.test.ts:164:      'SYNTH,2026-03-05,100,100,100,100,100,1000000,USD',
1988| tests/unit/audit.test.ts:165:      'SYNTH,2026-03-06,100,100,100,100,100,1000000,USD',
1989| tests/unit/audit.test.ts:166:      'SYNTH,2026-03-09,100,100,100,100,100,1000000,USD',
1990| tests/unit/audit.test.ts:167:      'SYNTH,2026-03-10,100,100,100,100,100,1000000,USD',
1991| tests/unit/audit.test.ts:168:      'SYNTH,2026-03-11,100,100,100,100,100,1000000,USD',
1992| tests/unit/csv-parse.test.ts:22:    const text = `${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\nSYNTH,2026-03-10,49.5,50.5,49,50,50,2000000,USD\n`;
1993| tests/unit/csv-parse.test.ts:30:    expect(result.rows[0]?.volume).toBe(1000000n);
1994| tests/unit/csv-parse.test.ts:50:    const text = `Ticker,Date,Open,High,Low,Close,Adj Close,Volume,Currency\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\n`;
1995| tests/unit/csv-parse.test.ts:56:      `sym,d,o,h,l,c,v\nSYNTH,2026-03-09,99.5,101,98.5,100,1000000\n`,
1996| tests/unit/csv-parse.test.ts:65:    const text = `date,open,high,low,close,volume\n2026-03-09,99.5,101,98.5,100,1000000\n`;
1997| tests/unit/csv-parse.test.ts:79:    const text = `${PRICE_HEADER}\nsymbol,date,open,high,low,close,adj_close,volume,currency\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD\n`;
1998| tests/unit/csv-parse.test.ts:93:    const text = `${PRICE_HEADER},vendor_score\nSYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD,42\n`;
1999| tests/unit/csv-parse.test.ts:100:    const grouped = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-03-09,99.5,101,98.5,"1,000",98,1000000,USD\n`, 'p.csv');
2000| tests/unit/csv-parse.test.ts:119:    const badDate = parsePricesCsv(`${PRICE_HEADER}\nSYNTH,2026-02-30,99.5,101,98.5,100,98,1000000,USD\n`, 'p.csv');
2001| tests/unit/csv-parse.test.ts:145:      lines.push(`SYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD`);
2002| tests/unit/csv-parse.test.ts:192:    const text = `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00-04:00,regular,100,102,99,101,100000\n`;
2003| tests/unit/csv-parse.test.ts:200:    const text = `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00,regular,100,102,99,101,100000\n`;
2004| tests/unit/csv-parse.test.ts:208:      `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00-04:00,,100,102,99,101,100000\n`,
2005| tests/unit/csv-parse.test.ts:215:      `${INTRADAY_HEADER}\nSYNTH,2026-03-10,2026-03-10T09:30:00-04:00,extended,100,102,99,101,100000\n`,
2006| tests/unit/csv-parse.test.ts:223:    const result = parseIntradayCsv(`symbol,open,high,low,close,volume\nSYNTH,100,102,99,101,100000\n`, 'i.csv');
2007| tests/unit/decimal.test.ts:46:    expect(decimalToString(medianDecimal([d('1000000'), d('1000001')])!)).toBe('1000000.5');
2008| tests/unit/distribution-audit.test.ts:31:    volume: 1000000n, currency, sourceFile: 'prices.csv', sourceRow,
2009| tests/unit/distribution-audit.test.ts:389:      'SYNTH,2026-04-13,100,100,100,100,98,1000000,USD',
2010| grep: write error: Broken pipe
2011|     return {
2012|       conclusion: 'INDETERMINATE',
2013|       conditionalNote:
2014|         'An unknown cash distribution is present; it is never relabelled as an '
2015|         + 'ordinary dividend, so the adjustment cannot be judged.',
2016|     };
2017|   }
2018|   if (returnOfCapitalAmount.gt(0)) {
2019|     return {
2020|       conclusion: 'INDETERMINATE',
2021|       conditionalNote:
2022|         'A return of capital is present; its adjustment treatment is '
2023|         + 'provider-dependent and it is not equated with an ordinary dividend.',
2024|     };
2025|   }
2026|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
2027|     return {
2028|       conclusion: 'INDETERMINATE',
2029|       conditionalNote:
2030|         `Matching interpretations: ${matchingKinds(interpretations)}. `
2031|         + 'The Dividends field semantics are undeclared, so the matching '
2032|         + 'interpretation cannot be selected as the verdict.',
2033|     };
2034|   }
2035|   // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
2036|   // expected multiplier always counts the total distribution once, whichever
2037|   // way the Dividends field is declared. Field semantics only choose the
2038|   // mechanism explanation attached to a failure code.
2039|   if (byKind('TOTAL').matches) {
2040|     // R-09: D/P_prev presumes amounts and P_prev share a price basis; an
2041|     // undeclared price basis keeps the match conditional.
2042|     if (config.priceBasis === 'UNKNOWN') {
2043|       return {
2044|         conclusion: 'INDETERMINATE',
2045|         conditionalNote:
2046|           'The observed multiplier matches the total-distribution expectation, but the price '
2047|           + 'basis is undeclared, so whether the distribution amounts and P_prev share a basis '
2048|           + 'cannot be verified.',
2049|       };
2050|     }
2051|     return { conclusion: 'CONSISTENT' };
2052|   }
2053|   // Fix-2 N-04: confirming an inconsistency requires a declared price
2054|   // basis (Book §6.5) — D/P_prev is meaningless if amounts and P_prev
2055|   // may sit on different bases. Under an UNKNOWN basis every would-be
2056|   // confirmation downgrades to SUSPECTED_ANOMALY, mirroring the session
2057|   // R-08 rule; the mechanism code and conditional evidence are kept.
2058|   const confirm = (code?: string): ConclusionOutcome =>
2059|     config.priceBasis === 'UNKNOWN'
2060|       ? {
2061|         conclusion: 'SUSPECTED_ANOMALY',
2062|         code,
2063|         conditionalNote:
2064|           'The observed multiplier deviates from the total-distribution expectation, but the '
2065|           + 'price basis is undeclared, so whether the distribution amounts and P_prev share a '
2066|           + 'basis cannot be verified and the deviation cannot be confirmed.',
2067|       }
2068|       : { conclusion: 'CONFIRMED_INCONSISTENCY', code };
2069|       cashDroppedUnknown: cashCoverage.droppedUnknown,
2070|       capGainDroppedUnknown: capGainCoverage.droppedUnknown,
2071|       cashCapGainDroppedUnknown,
2072|       rocDroppedUnknown: rocCoverage.droppedUnknown,
2073|       amountsDroppedUnknown: cashCapGainDroppedUnknown || rocCoverage.droppedUnknown || unknownCoverage.droppedUnknown,
2074|       amountsComplete: cashCapGainComplete && complete(rocCoverage) && complete(unknownCoverage),
2075|       subtractionComparable,
2076|       ordinaryBasis,
2077|       ordinaryComputable,
2078|       missingOrdinaryRows,
2079|       ordinary,
2080|       capitalGain: capGainCoverage.amount,
2081|       unknown: unknownCoverage.amount,
2082|     };
2083|   });
2084|   const provenNegativeDates = includesCapitalGains
2085|     ? clusterEvents.filter((event) => event.cashCapGainComplete && event.subtractionComparable && event.ordinary.lt(0))
2086|       .map((event) => event.exDate)
2087|     : [];
2088|   const currentEvent = clusterEvents.find((event) => event.exDate === exDate)!;
2089|   const {
2090|     cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
2091|     ordinaryBasis, ordinaryComputable, missingOrdinaryRows,
2092|   } = currentEvent;
2093|   const presentCategory = ({ amountRows, amount, basis, missingAmountRows }: typeof cashCoverage) => {
2094|     const subtotal = basis.comparable ? decimalToString(amount) : currencyBreakdown(amountRows);
2095|     if (missingAmountRows.length === 0) return subtotal;
2096|     return amountRows.length === 0 ? 'unknown' : `unknown (usable subtotal ${subtotal})`;
2097|   };
2098|   const categoryPresentations = {
2099|     cashDividend: presentCategory(cashCoverage),
2100|     capitalGain: presentCategory(capGainCoverage),
2101|     returnOfCapital: presentCategory(rocCoverage),
2102|     unknown: presentCategory(unknownCoverage),
2103|   };
2104|   const cashDividendAmount = cashCoverage.amount;
2105|   const capitalGainAmount = capGainCoverage.amount;
2106|   const returnOfCapitalAmount = rocCoverage.amount;
2107|   const unknownAmount = unknownCoverage.amount;
2108|   const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
2109|   const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
2110|   const ordinaryUncomputableReason = ordinaryComputable ? undefined
2111|     : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
2112|       : ordinaryCurrencyConflict ? 'not computable (conflicting currencies)'
2113|         : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
2114|   const ordinaryAmount = currentEvent.ordinary;
2115|   const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
2116|   const clusterHasUnknown = clusterActions.some(
2117|     (action) => action.actionType === 'unknown_cash_distribution',
2118|   );
2119|   const clusterReturnOfCapital = sumDecimals(clusterEvents.map((event) => event.rocCoverage.amount));
2120|   const clusterCapitalGain = sumDecimals(clusterEvents.map((event) => event.capitalGain));
2121|       });
2122|   }
2123|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
2124|   const missingEvidence: string[] = [];
2125|   if (currencyEvidence !== undefined) {
2126|     counterEvidence.push(currencyEvidence);
2127|     missingEvidence.push(currencyEvidence.explanation);
2128|   }
2129|   if (dropped.length > 0) {
2130|     const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, pre.length + post.length > 0);
2131|     counterEvidence.push(evidence);
2132|     missingEvidence.push(missing);
2133|   }
2134|   if (counterEvidence.length === 0) {
2135|     counterEvidence.push({
2136|       formulaId: 'SPLIT.COUNTER_EVIDENCE_SCAN', observed: 'none', rowRefs: [actionRef],
2137|       explanation: 'The available factor comparisons yielded no counter-evidence.',
2138|     });
2139|   }
2140| 
2141|   if (pre.length === 0 || post.length === 0) {
2142|     missingEvidence.push('The price window needs rows both before and on or after the ex-date.');
2143|   }
2144|   if (pricesUnavailableCode !== undefined) {
2145|     missingEvidence.push(
2146|       `The prices file is unavailable (${pricesUnavailableCode}); `
2147|       + 'no usable price rows could be read for the window.',
2148|     );
2149|   }
2150|   if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
2151|   if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
2152|   if (volume.basis === 'UNKNOWN') {
2153|     missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
2154|   }
2155|   if (preMedianVolume?.isZero()) {
2156|     missingEvidence.push('A zero pre-split median volume prevents computing the volume ratio.');
2157|   }
2158|   if (missingEvidence.length === 0) missingEvidence.push(splitWindowCompletenessText(commonCurrencyBasisAssumed));
2159| 
2160|   const baseConclusion = splitConclusion(price, volume, config.priceTolerancePct);
2161| esbuild
2162| 
2163| exec
2164| /bin/bash -lc "tail -14 /tmp/aa10log; grep -nHE 'planted|performance.now|100_000|250_000' tests/e2e/*.ts; sed -n '937,1016p' src/core/distribution-audit.ts; npm run verify:fixtures 2>&1|head -15; find . -name PROJECT_BOOK.md" in /home/hatch/workspace/p048-establishment-r10
2165|  succeeded in 39946ms:
2166|      55| }
2167|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
2168|  ❯ tests/unit/split-hypothesis.test.ts:90:20
2169| 
2170| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯
2171| 
2172| 
2173|  Test Files  4 failed | 46 passed (50)
2174|       Tests  23 failed | 531 passed (554)
2175|    Start at  08:37:55
2176|    Duration  37.80s (tests 71%, import 14%, transform 12%, worker 2%)
2177| 
2178|     Isolate  50 workers spawned · ~834ms startup each (spawn + environment, per file)
2179|              at least ~13.06s faster with isolate: false — reuses workers across files instead of one per file
2180| 
2181| 
2182|  succeeded in 3314ms:
2183|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 142ms
2184|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 260ms
2185|      × never confirms a split without an action record (AA-03 guard) 221ms
2186|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 11291ms
2187|    ❯ split-like hypotheses (T006) (10)
2188|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 287ms
2189|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 979ms
2190|    ❯ split event checks against fixtures and oracle (T005) (13)
2191|      × matches oracle cumulative factors across multiple events 312ms
2192|      × accumulates split factors per symbol in line with the oracle (R-18) 294ms
2193|      × matches the oracle on a reverse split 283ms
2194|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 661ms
2195|    ❯ distribution downgrades and grouping (T007) (7)
2196|      × accumulates multipliers across ex-dates in line with the oracle 299ms
2197|         + (clusterEvents.some((event) => event.cashCapGainDroppedUnknown)
2198|           ? ' The references include dropped records that may add amounts.'
2199|           : ''),
2200|     });
2201|   }
2202|   // Match and mismatch evidence require a theoretical multiplier, which
2203|   // already requires a proven amount-to-price basis.
2204|   for (const interpretation of interpretations) {
2205|     if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined
2206|       || interpretation.distributionAmount === undefined) continue;
2207|     supportingEvidence.push({
2208|       formulaId: 'DIST.MULTIPLIER_MATCH',
2209|       observed: decimalToString(mDistribution!),
2210|       expected: decimalToString(interpretation.theoreticalMultiplier),
2211|       rowRefs: evidenceRefs,
2212|       explanation:
2213|         `The observed multiplier matches the ${INTERPRETATION_LABELS[interpretation.kind]} `
2214|         + (joint
2215|           ? `interpretation (product of per-event 1 - D_i/P_prev multipliers; combined D = ${decimalToString(interpretation.distributionAmount)}).`
2216|           : `interpretation (1 - D/P_prev with D = ${decimalToString(interpretation.distributionAmount)}).`),
2217|     });
2218|   }
2219|   if (rocCoverage.amountRows.some((action) => action.cashAmount.gt(0))) {
2220|     supportingEvidence.push({
2221|       formulaId: 'DIST.RETURN_OF_CAPITAL',
2222|       observed: categoryPresentations.returnOfCapital,
2223|       rowRefs: actionRefs,
2224|       explanation:
2225|         'The return of capital is reported separately and is not counted as an '
2226|         + 'ordinary dividend in any multiplier interpretation.'
2227|         + (currentEvent.rocDroppedUnknown
2228|           ? ' The amount sums only the usable records; dropped rows may add unknown amounts.'
2229|           : ''),
2230|     });
2231|   }
2232| 
2233|   const counterEvidence: EvidenceItem[] = [];
2234|   // A contradiction depends on complete, comparable subtraction participants
2235|   // for this event, even when those amounts cannot be compared with prices.
2236|   if (currentGroupProvenNegative) {
2237|     counterEvidence.push({
2238|       formulaId: 'DIST.FIELD_SEMANTICS_CONTRADICTION',
2239|       observed:
2240|         `cashDividend=${decimalToString(cashDividendAmount)}, `
2241|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
2242|         + `derivedOrdinary=${decimalToString(ordinaryAmount)}`,
2243|       rowRefs: actionRefs,
2244|       explanation:
2245|         'The Dividends field is declared to include capital gains, yet the cash_dividend total '
2246|         + `is smaller than the capital-gain total for ex-date ${exDate}. Subtracting would make `
2247|         + 'the ordinary amount negative, so the records contradict the declared semantics.',
2248|     });
2249|   }
2250|   if (dropped.length > 0) {
2251|     counterEvidence.push({
2252|       formulaId: 'DIST.DROPPED_ACTION',
2253|       observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
2254|       rowRefs: droppedCashRefs,
2255|       explanation:
2256|         `${intervalCoverageText(droppedAffecting, 'action row')} during parsing or validation, `
2257|         + 'so the total distribution amount '
2258|         + 'across the observation interval is unknown and the interval comparison cannot be completed.',
2259|     });
2260|   }
2261|   if (droppedSplits.length > 0) {
2262|     counterEvidence.push({
2263|       formulaId: 'DIST.DROPPED_SPLIT_ACTION',
2264|       observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
2265|       rowRefs: droppedSplitRefs,
2266|       explanation:
2267|         `${intervalCoverageText(droppedSplitsAffecting, 'split record')} during parsing or validation, `
2268|         + 'so the split factor in the observed '
2269|         + 'multiplier is unknown and cannot be stripped.',
2270|     });
2271|   }
2272|   if (droppedPrices.length > 0) {
2273|     counterEvidence.push({
2274|       formulaId: 'DIST.DROPPED_PRICE_ROW',
2275|       observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
2276|       rowRefs: droppedPriceRefs,
2277| 
2278| > actionaudit@0.1.0 verify:fixtures
2279| > node scripts/verify-fixtures.mjs
2280| 
2281| PASS AA-01 fixture.json id
2282| PASS AA-01 fixture.json config complete
2283| PASS AA-01 fixture.json expectedStatus in four states
2284| PASS AA-01 fixture.json derivation present
2285| FAIL AA-01 oracle run — Error: spawnSync python3 EPERM
2286| PASS AA-02 fixture.json id
2287| PASS AA-02 fixture.json config complete
2288| PASS AA-02 fixture.json expectedStatus in four states
2289| PASS AA-02 fixture.json derivation present
2290| FAIL AA-02 oracle run — Error: spawnSync python3 EPERM
2291| PASS AA-03 fixture.json id
2292| 
2293| exec
2294| /bin/bash -lc 'npm run verify:fixtures && npm test -- --maxWorkers=3' in /home/hatch/workspace/p048-establishment-r10
2295| codex
2296| The split gates include the merged interior rows and recorded median windows. I found a disclosure risk in joint distributions where one event can show a multiplier even though another event blocks the product. I’ll test that boundary directly. The sandbox also blocked the Python oracle, so I’m rerunning those checks with subprocess access.
2297| exec
2298| /bin/bash -lc "tail -12 /tmp/aa10log; git grep -nEi 'planted|100_000|250_000' -- tests |grep -v fixtures|tail -22; sed -n '225,250p' src/core/distribution-audit.ts; sed -n '250,280p' src/core/session-audit.ts; sed -n '135,169p' src/core/split-audit.ts; ls tests/e2e" in /home/hatch/workspace/p048-establishment-r10
2299|  succeeded in 317ms:
2300| 
2301| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯
2302| 
2303| 
2304|  Test Files  4 failed | 46 passed (50)
2305|       Tests  23 failed | 531 passed (554)
2306|    Start at  08:37:55
2307|    Duration  37.80s (tests 71%, import 14%, transform 12%, worker 2%)
2308| 
2309|     Isolate  50 workers spawned · ~834ms startup each (spawn + environment, per file)
2310|              at least ~13.06s faster with isolate: false — reuses workers across files instead of one per file
2311| 
2312| tests/privacy/perf.spec.ts:44:  /** The 2:1 split planted in the 2,500-day data must surface. */
2313| tests/unit/types-schema.test.ts:70:    expect(LIMITS.maxPriceRows).toBe(100_000);
2314| tests/unit/types-schema.test.ts:72:    expect(LIMITS.maxIntradayRows).toBe(250_000);
2315|   theoryComputable: boolean,
2316| ): DistributionInterpretation[] {
2317|   const interpretations = INTERPRETATION_KINDS.map((kind) => {
2318|     const interpretation: DistributionInterpretation = {
2319|       kind,
2320|       matches: false,
2321|     };
2322|     if (!computableKinds.has(kind)) return interpretation;
2323|     interpretation.distributionAmount = sumDecimals(events.map((event) => kindAmount(kind, event)));
2324|     // Fix-2 N-07: a missing amount (or another theory-breaking input)
2325|     // leaves the theoretical multiplier undefined so the cumulative
2326|     // theoretical chain breaks instead of continuing as if the unknown
2327|     // amount were 0.
2328|     if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
2329|       let product = new Decimal(1);
2330|       for (const event of events) {
2331|         product = product.mul(new Decimal(1).minus(kindAmount(kind, event).div(prevClose)));
2332|       }
2333|       interpretation.theoreticalMultiplier = product;
2334|     }
2335|     if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
2336|       interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
2337|     }
2338|     return interpretation;
2339|   });
2340| 
2341|   const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
2342| 
2343|   let conclusion: AuditStatus;
2344|   let code: string | undefined;
2345|   if (
2346|     ordered === undefined
2347|     || daily === undefined
2348|     || regularOnly === undefined
2349|     || unknownBars.length > 0
2350|     || dropped.length > 0
2351|     // Fix-3 M-03: a dropped daily bar for this session date (for
2352|     // example a competing duplicate removed by validation) makes the
2353|     // comparison benchmark ambiguous or missing, so the session
2354|     // cannot be verified either way.
2355|     || droppedPrices.length > 0
2356|   ) {
2357|     // Missing daily bar, missing regular bars, unparseable timestamps, or an
2358|     // unknown label: no verified regular-session conclusion is possible.
2359|     conclusion = 'INDETERMINATE';
2360|   } else if (regularMatchesDaily === true && allMatchesDaily === true) {
2361|     conclusion = 'CONSISTENT';
2362|   } else if (regularMatchesDaily === true && allMatchesDaily === false) {
2363|     conclusion = 'SUSPECTED_ANOMALY';
2364|     code = 'SESSION_CONTAMINATION_SUSPECTED';
2365|   } else if (regularMatchesDaily === false && allMatchesDaily === true) {
2366|     conclusion = 'SUSPECTED_ANOMALY';
2367|     code = 'SESSION_CONTAMINATION_SUSPECTED';
2368|   } else {
2369|     conclusion = 'CONFIRMED_INCONSISTENCY';
2370|   }
2371| 
2372| function unprovenWindowCurrencyEvidence(
2373|   rows: readonly PriceRow[], formulaId: string,
2374|   droppedConflict: readonly AffectingDroppedRow[] = [],
2375| ): EvidenceItem | undefined {
2376|   const currencies = new Set(rows.flatMap((row) => row.currency === undefined ? [] : [row.currency]));
2377|   const undeclared = rows.filter((row) => row.currency === undefined);
2378|   const usableUnproven = currencies.size > 0 && !(currencies.size === 1 && undeclared.length === 0);
2379|   if (!usableUnproven && droppedConflict.length === 0) return undefined;
2380| 
2381|   const conflicts = currencies.size > 1 ? rows.filter((row) => row.currency !== undefined) : [];
2382|   const usableRows = usableUnproven ? [...undeclared, ...conflicts] : [];
2383|   const usableObserved = usableRows.map((row) =>
2384|     `${row.sourceFile}:${row.sourceRow} (${row.currency ?? 'undeclared'})`).join(', ');
2385|   const droppedObserved = droppedConflict.map(({ entry }) =>
2386|     `${entry.file}:${entry.row} (dropped before the audit: CURRENCY_CONFLICT)`).join(', ');
2387|   const observed = [usableObserved, droppedObserved].filter((part) => part !== '').join(', ');
2388|   const explanationParts: string[] = [];
2389|   if (usableUnproven) {
2390|     explanationParts.push(
2391|       `The window price currency basis is unproven for ${usableObserved}, `
2392|       + 'so the window price ratios that use these rows cannot be judged.',
2393|     );
2394|   }
2395|   if (droppedConflict.length > 0) {
2396|     // Fix-9 F-01 (Worker channel): a price row inside the window that
2397|     // validation dropped for a currency conflict declared a different
2398|     // currency than the surviving rows, so the basis across the event
2399|     // cannot be proven from the survivors alone.
2400|     const single = droppedConflict.length === 1;
2401|     explanationParts.push(
2402|       `${single ? 'A price row' : 'Price rows'} inside the window ${single ? 'was' : 'were'} `
2403|       + `dropped before the audit for a currency conflict (${droppedObserved}), `
2404|       + 'so the window price currency basis cannot be proven.',
2405|     );
2406|   }
2407| audit-flow.spec.ts
2408| helpers.ts
2409| 
2410| exec
2411| /bin/bash -lc "sed -n '47,101p;1195,1230p' src/core/distribution-audit.ts; grep -nE 'expect|planted|assert' tests/privacy/perf.spec.ts; grep -n 'function affectingDroppedRows' -A54 src/core/split-audit.ts; grep -nE 'K-03|G-02' 05_code_review/REVIEW_REPORT_R9.md|grep '"'^4'"'|cut -c1-400" in /home/hatch/workspace/p048-establishment-r10
2412|  succeeded in 411ms:
2413|   matches: boolean;
2414|   cumulativeTheoreticalMultiplier?: Decimal;
2415| }
2416| 
2417| export interface DistributionCheck {
2418|   symbol: string;
2419|   exDate: string;
2420|   actionRefs: RowRef[];
2421|   prevRowRef?: RowRef;
2422|   exRowRef?: RowRef;
2423|   prevClose?: Decimal;
2424|   fPrev?: Decimal;
2425|   fEx?: Decimal;
2426|   mObserved?: Decimal;
2427|   /** mObserved with in-interval split factors stripped (R-02); equals mObserved when no split falls in the interval. */
2428|   mDistribution?: Decimal;
2429|   /** Product of split ratios stripped from mObserved, when any split fell in the interval. */
2430|   splitFactorProduct?: Decimal;
2431|   splitActionRefs: RowRef[];
2432|   /** Ex-dates sharing this check's observation interval (R-03); includes exDate. */
2433|   intervalExDates: string[];
2434|   /** Action rows dropped before the audit that bear on this check (R-05). */
2435|   droppedActionRefs: RowRef[];
2436|   /** Price rows dropped inside this check's observation interval (fix-2 N-15). */
2437|   droppedPriceRefs: RowRef[];
2438|   /**
2439|    * True when this ex-date has no usable cash distribution record
2440|    * (synthetic group: every candidate record was dropped, fix-4
2441|    * K-03). The amount fields then hold zero placeholders that must
2442|    * never be presented as observed amounts.
2443|    */
2444|   amountsUnknown: boolean;
2445|   cashCapGainDroppedUnknown: boolean;
2446|   rocDroppedUnknown: boolean;
2447|   amountsDroppedUnknown: boolean;
2448|   ordinaryComputable: boolean;
2449|   ordinaryUncomputableReason?: string;
2450|   currencyBasisProven: boolean;
2451|   commonCurrencyBasisAssumed: boolean;
2452|   categoryPresentations: {
2453|     cashDividend: string;
2454|     capitalGain: string;
2455|     returnOfCapital: string;
2456|     unknown: string;
2457|   };
2458|   /** Usable-record sum for the source Dividends field. Present via categoryPresentations. */
2459|   cashDividendAmount: Decimal;
2460|   /** Ordinary amount derived under the declared field semantics (R-06). Zero when ordinaryComputable is false. */
2461|   ordinaryAmount: Decimal;
2462|   /** Usable-record sums. Present via categoryPresentations. */
2463|   capitalGainAmount: Decimal;
2464|   returnOfCapitalAmount: Decimal;
2465|   unknownAmount: Decimal;
2466|   hasUnknownDistribution: boolean;
2467|   interpretations: DistributionInterpretation[];
2468|   return {
2469|     symbol,
2470|     exDate,
2471|     actionRefs,
2472|     prevRowRef: prevRow !== undefined ? rowRef(prevRow) : undefined,
2473|     exRowRef: exRow !== undefined ? rowRef(exRow) : undefined,
2474|     prevClose,
2475|     fPrev,
2476|     fEx,
2477|     mObserved,
2478|     mDistribution,
2479|     splitFactorProduct,
2480|     splitActionRefs,
2481|     intervalExDates,
2482|     droppedActionRefs,
2483|     droppedPriceRefs,
2484|     amountsUnknown,
2485|     cashCapGainDroppedUnknown: currentEvent.cashCapGainDroppedUnknown,
2486|     rocDroppedUnknown: currentEvent.rocDroppedUnknown,
2487|     amountsDroppedUnknown: currentEvent.amountsDroppedUnknown,
2488|     ordinaryComputable,
2489|     ordinaryUncomputableReason,
2490|     currencyBasisProven: priceComparisonProven,
2491|     commonCurrencyBasisAssumed,
2492|     categoryPresentations,
2493|     cashDividendAmount,
2494|     ordinaryAmount,
2495|     capitalGainAmount,
2496|     returnOfCapitalAmount,
2497|     unknownAmount,
2498|     hasUnknownDistribution,
2499|     interpretations,
2500|     conclusion,
2501|     code,
2502|     conditionalNote,
2503|     supportingEvidence,
2504| 5:import { expect, test, type Page } from '@playwright/test';
2505| 20:// Each case therefore runs three timed attempts and asserts the minimum
2506| 44:  /** The 2:1 split planted in the 2,500-day data must surface. */
2507| 45:  expectSplitFinding?: boolean;
2508| 48:async function timedAttempt(page: Page, files: Record<string, string>, expectation: PerfExpectation): Promise<number> {
2509| 56:    await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
2510| 57:    await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
2511| 59:  await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
2512| 63:  await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
2513| 65:  await expect(page.getByTestId('error-box')).toHaveCount(0);
2514| 68:  for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
2515| 69:    await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
2516| 71:  if (expectation.expectSplitFinding) {
2517| 72:    await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
2518| 82:  expectation: PerfExpectation,
2519| 86:    const elapsed = await timedAttempt(page, files, expectation);
2520| 95:  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
2521| 110:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2522| 124:    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
2523| 127:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2524| 291:function affectingDroppedRows(
2525| 292-  symbol: string,
2526| 293-  pre: readonly PriceRow[],
2527| 294-  post: readonly PriceRow[],
2528| 295-  bounds: WindowBounds,
2529| 296-  droppedPrices: readonly DroppedRow[],
2530| 297-  droppedActions: readonly DroppedRow[],
2531| 298-): AffectingDroppedRow[] {
2532| 299-  const affecting: AffectingDroppedRow[] = [];
2533| 300-  for (const entry of droppedPrices) {
2534| 301-    if (droppedSymbolExcluded(entry, symbol)) continue;
2535| 302-    const inScope = entry.reliableDate && entry.date !== undefined
2536| 303-      ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
2537| 304-      : undefined;
2538| 305-    if (inScope === false) continue;
2539| 306-    affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
2540| 307-  }
2541| 308-  for (const entry of droppedActions) {
2542| 309-    // Reliably-known cash rows cannot affect a split factor; split
2543| 310-    // records and rows whose type is unrecognized or unreliable
2544| 311-    // (possibly splits) can.
2545| 312-    if (entry.reliableActionType && entry.actionType !== undefined
2546| 313-      && CASH_ACTION_TYPES.has(entry.actionType)) continue;
2547| 314-    if (droppedSymbolExcluded(entry, symbol)) continue;
2548| 315-    const inScope = entry.reliableDate && entry.exDate !== undefined
2549| 316-      ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
2550| 317-      : undefined;
2551| 318-    if (inScope === false) continue;
2552| 319-    affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
2553| 320-  }
2554| 321-  return affecting;
2555| 322-}
2556| 323-
2557| 324-function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
2558| 325-  return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
2559| 326-}
2560| 327-
2561| 328-/**
2562| 329- * Fix-3 ruling 5 wording, per-row by fix-4 K-05: certain coverage is
2563| 330- * stated as falling in the scope; coverage that rests on an
2564| 331- * unreliable attribution field is stated as possibly falling in it,
2565| 332- * never as certain; a mixed set states both, each tied to its rows.
2566| 333- */
2567| 334-function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
2568| 335-  // Fix-8 G-07 same-family: the certain-coverage verb agrees with
2569| 336-  // the dropped set's actual count, as in the distribution templates.
2570| 337-  return droppedCoverageText(
2571| 338-    dropped,
2572| 339-    dropped.length === 1 ? 'falls in the judged window' : 'fall in the judged window',
2573| 340-    'may fall in the judged window (attribution unknown)',
2574| 341-  );
2575| 342-}
2576| 343-
2577| 344-function droppedWindowEvidence(
2578| 345-  dropped: readonly AffectingDroppedRow[], rowRefs: RowRef[], hasMedians: boolean,
2579| 40:| G-02 | FIXED | 读码 presentCategory 与 currencyBreakdown（distribution-audit.ts:168-176、565-578）；Astra 探针 c2s c3 g1（EUR 3 + USD 2）、r2s r3、g2s g3、c2s c3 c1u（EUR 3 + USD 2 + undeclared 1）四类别明细全对、无跨组合计；协调员 C4 序列化对照含明细字符串通过 |
2580| 46:| K-03 | **PARTIALLY_FIXED** | 原始公式可证性触发全对；合并窗口中间行币种门禁缺口（F-01）、币种维度依赖门禁不一致（F-02）仍为契约全域反例 |
2581| 
2582|  succeeded in 34519ms:
2583| 
2584| > actionaudit@0.1.0 verify:fixtures
2585| > node scripts/verify-fixtures.mjs
2586| 
2587| PASS AA-01 fixture.json id
2588| PASS AA-01 fixture.json config complete
2589| PASS AA-01 fixture.json expectedStatus in four states
2590| PASS AA-01 fixture.json derivation present
2591| PASS AA-01 expected.json == oracle (field for field)
2592| PASS AA-02 fixture.json id
2593| PASS AA-02 fixture.json config complete
2594| PASS AA-02 fixture.json expectedStatus in four states
2595| PASS AA-02 fixture.json derivation present
2596| PASS AA-02 expected.json == oracle (field for field)
2597| PASS AA-03 fixture.json id
2598| PASS AA-03 fixture.json config complete
2599| PASS AA-03 fixture.json expectedStatus in four states
2600| PASS AA-03 fixture.json derivation present
2601| PASS AA-03 expected.json == oracle (field for field)
2602| PASS AA-04 fixture.json id
2603| PASS AA-04 fixture.json config complete
2604| PASS AA-04 fixture.json expectedStatus in four states
2605| PASS AA-04 fixture.json derivation present
2606| PASS AA-04 expected.json == oracle (field for field)
2607| PASS AA-05 fixture.json id
2608| PASS AA-05 fixture.json config complete
2609| PASS AA-05 fixture.json expectedStatus in four states
2610| PASS AA-05 fixture.json derivation present
2611| PASS AA-05 expected.json == oracle (field for field)
2612| PASS AA-06 fixture.json id
2613| PASS AA-06 fixture.json config complete
2614| PASS AA-06 fixture.json expectedStatus in four states
2615| PASS AA-06 fixture.json derivation present
2616| PASS AA-06 expected.json == oracle (field for field)
2617| PASS AA-07 fixture.json id
2618| PASS AA-07 fixture.json config complete
2619| PASS AA-07 fixture.json expectedStatus in four states
2620| PASS AA-07 fixture.json derivation present
2621| PASS AA-07 expected.json == oracle (field for field)
2622| PASS AA-08 fixture.json id
2623| PASS AA-08 fixture.json config complete
2624| PASS AA-08 fixture.json expectedStatus in four states
2625| PASS AA-08 fixture.json derivation present
2626| PASS AA-08 expected.json == oracle (field for field)
2627| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
2628| PASS audit.ts rawDataModified literal false
2629| PASS types.ts rawDataModified: false type literal
2630| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
2631| PASS types.ts LIMITS maxSymbols 20
2632| PASS types.ts LIMITS maxPriceRows 100000
2633| PASS types.ts LIMITS maxActionRows 10000
2634| PASS types.ts LIMITS maxIntradayRows 250000
2635| PASS types.ts LIMITS maxFileBytes 25 MiB
2636| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
2637| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
2638| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
2639| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
2640| verify:fixtures OK (all checks passed)
2641| 
2642| > actionaudit@0.1.0 test
2643| > vitest run --maxWorkers=3
2644| 
2645| 
2646|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r10
2647| 
2648| 
2649|  Test Files  50 passed (50)
2650|       Tests  554 passed (554)
2651|    Start at  08:38:43
2652|    Duration  32.18s (tests 80%, import 14%, transform 4%, worker 2%)
2653| 
2654|     Isolate  50 workers spawned · ~734ms startup each (spawn + environment, per file)
2655|              at least ~11.51s faster with isolate: false — reuses workers across files instead of one per file
2656| 
2657| 
2658| exec
2659| /bin/bash -lc "cd evidence/review
2660| echo \"export default {test:{include:['evidence/review/r10.test.ts']}}\" > r10.config.ts
2661| sed -n '1,79p;185,193p' ../../tests/unit/fix9-regressions.test.ts > r10.test.ts
2662| cat >> r10.test.ts <<'EOF'
2663| const cash=action('cash_dividend',2,2,'EUR')
2664| const second={...cash,sourceRow:3,exDate:'2026-03-11'}
2665| const split={symbol:'X',actionType:'stock_split' as const,exDate:EVENT_DATE,splitNum:2n,splitDen:1n,sourceFile:'actions:actions.csv',sourceRow:4}
2666| const blank=corePrices().map(p=>({...p,currency:undefined}))
2667| const conflict:DroppedRow={role:'prices',file:'prices:prices.csv',row:5,date:EVENT_DATE,code:'CURRENCY_CONFLICT',symbol:'X',reliableDate:true,reliableSymbol:true,reliableActionType:false}
2668| it('joint partial reliance',()=>{
2669|  const r=coreReport({prices:blank,actions:[{...cash,currency:undefined},{...second,currency:undefined,cashAmount:undefined}]})
2670|  for(const f of r.findings.filter(f=>f.category==='DISTRIBUTION')){
2671|  expect(JSON.stringify(f)).toContain('multiplier=0.98')
2672|  expect(JSON.stringify(f.missingEvidence)).not.toContain('common currency basis')
2673|  }
2674|  expect(r.limitations.join()).not.toContain(currencyAssumption)
2675| })
2676| it('single incomplete disclosure control',()=>{
2677|  const r=coreReport({prices:blank,actions:[{...cash,currency:undefined},action('unknown_cash_distribution',1,3,undefined)]})
2678|  expect(r.limitations.join()).toContain(currencyAssumption)
2679|  expect(JSON.stringify(r.findings)).not.toContain('declarations are complete')
2680| })
2681| it('negative sibling fallback',()=>{
2682|  const r=coreReport({prices:corePrices(),actions:[cash,second,{...action('capital_gain_distribution',3,4,'EUR'),exDate:second.exDate}]})
2683|  console.log(r.findings.filter(f=>f.category==='DISTRIBUTION').map(f=>[f.eventDate,f.missingEvidence]))
2684| })
2685| for(const currency of [undefined,'USD']){
2686|  for(const i of [1,5])it('recorded median '+i+currency,()=>{
2687|  const prices=mergedPrices('EUR');prices[i]"'!.currency=currency
2688|  const f=splitFinding(coreReport({prices,actions:[split]}))
2689|  expect(f.status).toBe('"'INDETERMINATE')
2690|  expect(f.missingEvidence.join()).toContain('prices.csv:'+(i+2))
2691|  })
2692|  it('joint and strip '+currency,()=>{
2693|  for(const endpoint of [true,false]){
2694|  const prices=corePrices();if(endpoint)prices[1]"'!.currency=currency
2695|  const actions=[cash,endpoint?second:{...second,currency},split]
2696|  const checks=checkDistributionEvents(prices,actions,CONFIG)
2697|  expect(checks).toHaveLength(2)
2698|  for(const c of checks){
2699|  expect(c.conclusion).toBe('"'INDETERMINATE')
2700|  expect(c.mDistribution?.toString()).toBe('1.96')
2701|  expect(c.interpretations.every(i=>"'!i.theoreticalMultiplier)).toBe(true)
2702|  console.log(currency,c.missingEvidence)
2703|  }
2704|  }
2705|  })
2706| }
2707| it('"'bad numeric gap',async()=>{
2708|  const prices=mergedPrices('EUR'); prices[3]"'!.close=new Decimal(-1)
2709|  const f=(await workerReport(prices)).findings.find(f=>f.category==='"'SPLIT')"'!
2710|  expect(f.eventDate).toBe('"'2026-03-11')
2711|  expect(JSON.stringify(f)).toContain('prices.csv:5')
2712| })
2713| it('session and interval drops',()=>{
2714|  const daily=price(EVENT_DATE,50,5,'USD')
2715|  const bar={symbol:'X',sessionDate:EVENT_DATE,timestamp:EVENT_DATE+'T15:30:00Z',session:'regular' as const,open:daily.open,high:daily.high,low:daily.low,close:daily.close,volume:daily.volume,sourceFile:'intraday:i.csv',sourceRow:2}
2716|  const r=coreReport({prices:corePrices(),actions:[cash,split],intraday:[bar],droppedPrices:[conflict]})
2717|  for(const cat of ['SESSION','DISTRIBUTION','SPLIT']){
2718|  const f=r.findings.find(f=>f.category===cat)"'!
2719|  expect(['"'INDETERMINATE','SUSPECTED_ANOMALY']).toContain(f.status)
2720|  expect(JSON.stringify(f)).toContain('prices.csv:5')
2721|  }
2722| })
2723| EOF
2724| cd ../..
2725| node_modules/.bin/vitest run --config evidence/review/r10.config.ts >/tmp/r10out 2>&1; tail -65 /tmp/r10out" in /home/hatch/workspace/p048-establishment-r10
2726|  succeeded in 2823ms:
2727| 
2728|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r10
2729| 
2730|  ❯ evidence/review/r10.test.ts (11 tests | 2 failed) 391ms
2731|    × recorded median 5undefined 29ms
2732|    × recorded median 5USD 65ms
2733| 
2734| ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
2735| 
2736|  FAIL  evidence/review/r10.test.ts > recorded median 5undefined
2737|  FAIL  evidence/review/r10.test.ts > recorded median 5USD
2738| AssertionError: expected 'CONSISTENT' to be 'INDETERMINATE' // Object.is equality
2739| 
2740| Expected: "INDETERMINATE"
2741| Received: "CONSISTENT"
2742| 
2743|  ❯ evidence/review/r10.test.ts:115:19
2744|     113|  const prices=mergedPrices('EUR');prices[i]!.currency=currency
2745|     114|  const f=splitFinding(coreReport({prices,actions:[split]}))
2746|     115|  expect(f.status).toBe('INDETERMINATE')
2747|        |                   ^
2748|     116|  expect(f.missingEvidence.join()).toContain('prices.csv:'+(i+2))
2749|     117|  })
2750| 
2751| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
2752| 
2753| 
2754|  Test Files  1 failed (1)
2755|       Tests  2 failed | 9 passed (11)
2756|    Start at  08:39:29
2757|    Duration  1.97s (transform 66%, tests 28%, import 5%, worker 1%)
2758| 
2759| 
2760| exec
2761| /bin/bash -lc "tail -65 /tmp/r10out; sed -n '101,127p' tests/privacy/perf.spec.ts; sed -n '65,97p' src/core/validate.ts; sed -n '165,184p' docs/DATA_DICTIONARY.md" in /home/hatch/workspace/p048-establishment-r10
2762|  succeeded in 1ms:
2763| 
2764|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r10
2765| 
2766|  ❯ evidence/review/r10.test.ts (11 tests | 2 failed) 391ms
2767|    × recorded median 5undefined 29ms
2768|    × recorded median 5USD 65ms
2769| 
2770| ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
2771| 
2772|  FAIL  evidence/review/r10.test.ts > recorded median 5undefined
2773|  FAIL  evidence/review/r10.test.ts > recorded median 5USD
2774| AssertionError: expected 'CONSISTENT' to be 'INDETERMINATE' // Object.is equality
2775| 
2776| Expected: "INDETERMINATE"
2777| Received: "CONSISTENT"
2778| 
2779|  ❯ evidence/review/r10.test.ts:115:19
2780|     113|  const prices=mergedPrices('EUR');prices[i]!.currency=currency
2781|     114|  const f=splitFinding(coreReport({prices,actions:[split]}))
2782|     115|  expect(f.status).toBe('INDETERMINATE')
2783|        |                   ^
2784|     116|  expect(f.missingEvidence.join()).toContain('prices.csv:'+(i+2))
2785|     117|  })
2786| 
2787| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
2788| 
2789| 
2790|  Test Files  1 failed (1)
2791|       Tests  2 failed | 9 passed (11)
2792|    Start at  08:39:29
2793|    Duration  1.97s (transform 66%, tests 28%, import 5%, worker 1%)
2794| 
2795|   const consoleErrors = watchConsoleErrors(page);
2796|   await perfGate(
2797|     page,
2798|     { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
2799|     5_000,
2800|     '50000 daily rows',
2801|     { rowCounts: { prices: '50000' } },
2802|   );
2803|   await screenshot(page, 'T012-perf-50000-daily.png');
2804|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2805| });
2806| 
2807| test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
2808|   test.setTimeout(300_000);
2809|   const consoleErrors = watchConsoleErrors(page);
2810|   await perfGate(
2811|     page,
2812|     {
2813|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
2814|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
2815|     },
2816|     8_000,
2817|     '250000 intraday rows',
2818|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
2819|   );
2820|   await screenshot(page, 'T012-perf-250000-intraday.png');
2821|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2822|     }
2823|     if (adjClose?.lte(0)) {
2824|       issues.push(rowIssue(row, 'NON_POSITIVE_PRICE', `adj_close must be positive. Received ${adjClose}.`, 'adj_close'));
2825|     }
2826| 
2827|     // R-24: an invalid row must not occupy the (symbol, date) dedupe key
2828|     // or the symbol's currency slot — the first *valid* row wins, and a
2829|     // later valid row for the same key survives when the earlier row was
2830|     // rejected. Two valid rows for one key still yield DUPLICATE.
2831|     if (issues.length === issueCount) {
2832|       const dates = datesBySymbol.get(symbol);
2833|       if (dates?.has(date)) {
2834|         issues.push(rowIssue(row, 'DUPLICATE_SYMBOL_DATE', `Duplicate price row for ${JSON.stringify(symbol)} on ${date}.`));
2835|       } else {
2836|         if (currency !== undefined) {
2837|           const expected = currencies.get(symbol);
2838|           if (expected !== undefined && currency !== expected) {
2839|             issues.push(rowIssue(
2840|               row, 'CURRENCY_CONFLICT',
2841|               `Currency ${JSON.stringify(currency)} conflicts with ${JSON.stringify(expected)} for ${JSON.stringify(symbol)}.`,
2842|               'currency',
2843|             ));
2844|           }
2845|         }
2846|         if (issues.length === issueCount) {
2847|           if (dates) dates.add(date);
2848|           else datesBySymbol.set(symbol, new Set([date]));
2849|           if (currency !== undefined && !currencies.has(symbol)) currencies.set(symbol, currency);
2850|         }
2851|       }
2852|     }
2853| 
2854|     if (issues.length === issueCount) validRows.push(row);
2855| ### IntradayBar
2856| 
2857| The `intraday` file is optional. Each parsed bar requires all nine standard columns listed below, which make up `INTRADAY_FIELDS`. The source supplies the trading session date and label explicitly.
2858| 
2859| | Field | Type | Required in row? | CSV column | Notes |
2860| | --- | --- | --- | --- | --- |
2861| | `symbol` | `string` | Yes | `symbol` | Instrument to which the bar applies. |
2862| | `sessionDate` | `string` | Yes | `session_date` | Trading session date in `YYYY-MM-DD` format. |
2863| | `timestamp` | `string` | Yes | `timestamp` | ISO 8601 timestamp with an explicit UTC offset. |
2864| | `session` | `SessionLabel` | Yes | `session` | Session label supplied by the user or data source. |
2865| | `open` | `Decimal` | Yes | `open` | Bar opening price. |
2866| | `high` | `Decimal` | Yes | `high` | Bar high price. |
2867| | `low` | `Decimal` | Yes | `low` | Bar low price. |
2868| | `close` | `Decimal` | Yes | `close` | Bar closing price. |
2869| | `volume` | `bigint` | Yes | `volume` | Bar volume. |
2870| | `sourceFile` | `string` | Yes | — | Source CSV file name. |
2871| | `sourceRow` | `number` | Yes | — | Physical CSV line where the bar record starts. |
2872| 
2873| `FileParseResult<T>` carries the `role`, `fileName`, parsed `rows`, validation `issues`, source `header`, and `dataRowCount`. A `ValidationIssue` has a `code`, `severity`, and `message`, with optional `file`, `row`, and `field`. `AuditInput` groups the parsed `prices`, `actions`, and `intraday` arrays with the `manifest`.
2874| 
2875| 
2876| exec
2877| /bin/bash -lc "grep -nE 'anchorWindows|checkSplitWindow|nextAnchor|priceWindows' src/core/split-audit.ts; sed -i \"113s/mergedPrices('EUR')/mergedPrices('EUR').map((p,i)=>i<3?p:price(p.date,50,p.sourceRow,'EUR'))/;s/new Decimal(-1)/'bad' as unknown as Decimal/\" evidence/review/r10.test.ts
2878| node_modules/.bin/vitest run --config evidence/review/r10.config.ts --silent=false |head -70" in /home/hatch/workspace/p048-establishment-r10
2879|  succeeded in 925ms:
2880| 85:export function priceWindows(rows: readonly PriceRow[], exDate: string): { pre: PriceRow[]; post: PriceRow[] } {
2881| 440:function checkSplitWindow(
2882| 441:  { pre, post }: ReturnType<typeof priceWindows>, action: ValidSplitAction, config: AuditConfig,
2883| 567:  const window = priceWindows(prices.filter((row) => row.symbol === action.symbol), action.exDate);
2884| 568:  return checkSplitWindow(
2885| 603:    return checkSplitWindow(
2886| 761:function anchorWindows(
2887| 766:  nextAnchorIndex: number | undefined,
2888| 769:  const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
2889| 777:  nextAnchorIndex: number | undefined,
2890| 786:  let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
2891| 811:  const check = checkSplitWindow(
2892| 850:  nextAnchorIndex: number | undefined,
2893| 861:  const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
2894| 874:      nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
2895| 1251:    const flushCluster = (nextAnchorIndex: number | undefined) => {
2896| 1256:        rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
2897| 
2898|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r10
2899| 
2900| stdout | evidence/review/r10.test.ts > negative sibling fallback
2901| [
2902|   [
2903|     '2026-03-10',
2904|     [
2905|       'The distribution inputs and semantics declarations are complete.'
2906|     ]
2907|   ],
2908|   [
2909|     '2026-03-11',
2910|     [
2911|       'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.'
2912|     ]
2913|   ]
2914| ]
2915| 
2916| stdout | evidence/review/r10.test.ts > joint and strip undefined
2917| undefined [
2918|   'Currency is not declared for price row prices:prices.csv:3, so a common pricing basis for the amounts and prices cannot be proven.'
2919| ]
2920| undefined [
2921|   'Currency is not declared for price row prices:prices.csv:3, so a common pricing basis for the amounts and prices cannot be proven.'
2922| ]
2923| undefined [
2924|   'Currency is not declared for amount row actions:actions.csv:3, so a common pricing basis for the amounts and prices cannot be proven.'
2925| ]
2926| undefined [
2927|   'Currency is not declared for amount row actions:actions.csv:3, so a common pricing basis for the amounts and prices cannot be proven.'
2928| ]
2929| 
2930| stdout | evidence/review/r10.test.ts > joint and strip USD
2931| USD [
2932|   'Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'
2933| ]
2934| USD [
2935|   'Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'
2936| ]
2937| USD [
2938|   'Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'
2939| ]
2940| USD [
2941|   'Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'
2942| ]
2943| 
2944| 
2945|  Test Files  1 passed (1)
2946|       Tests  11 passed (11)
2947|    Start at  08:39:37
2948|    Duration  563ms (transform 40%, tests 37%, import 20%, worker 3%)
2949| 
2950| 
2951| exec
2952| /bin/bash -lc "sed -n '754,838p;1245,1289p' src/core/split-audit.ts; sed -n '174,244p' src/core/evidence.ts; grep -n 'hasUnknownDistribution' src/core/distribution-audit.ts; cat 00_control/BUILD_LOG.md|sed -n '182p'; git status --short" in /home/hatch/workspace/p048-establishment-r10
2953|  succeeded in 0ms:
2954| 
2955| /**
2956|  * Window rows for an anchor span [firstIndex, lastIndex], isolated from
2957|  * neighboring anchors (R-01): the pre window starts no earlier than the
2958|  * previous anchor's first post-jump row, and the post window ends before
2959|  * the next anchor's first post-jump row.
2960|  */
2961| function anchorWindows(
2962|   rows: PriceRow[],
2963|   firstIndex: number,
2964|   lastIndex: number,
2965|   prevAnchorIndex: number | undefined,
2966|   nextAnchorIndex: number | undefined,
2967| ): { pre: PriceRow[]; post: PriceRow[] } {
2968|   const preStart = Math.max(prevAnchorIndex ?? 0, firstIndex - SPLIT_WINDOW_SIZE);
2969|   const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
2970|   return { pre: rows.slice(preStart, firstIndex), post: rows.slice(lastIndex, postEnd) };
2971| }
2972| 
2973| function buildRecordedHypothesis(
2974|   rows: PriceRow[],
2975|   anchor: JumpAnchor,
2976|   prevAnchorIndex: number | undefined,
2977|   nextAnchorIndex: number | undefined,
2978|   splitExDates: readonly string[],
2979|   config: AuditConfig,
2980|   droppedPrices: readonly DroppedRow[] = [],
2981|   droppedActions: readonly DroppedRow[] = [],
2982| ): SplitHypothesis | undefined {
2983|   const previous = rows[anchor.index - 1]!;
2984|   const current = rows[anchor.index]!;
2985|   const record = anchor.record!;
2986|   let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
2987|   // Neighboring recorded splits bound the window as well (R-01).
2988|   const position = splitExDates.indexOf(record.exDate);
2989|   const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
2990|   const nextExDate = position >= 0 && position < splitExDates.length - 1
2991|     ? splitExDates[position + 1]
2992|     : undefined;
2993|   if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
2994|   if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
2995| 
2996|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
2997|   const postMedianClose = medianDecimal(post.map((row) => row.close));
2998|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
2999|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
3000|   if (priceRatio === undefined) return undefined;
3001| 
3002|   const windowCandidate = selectSplitCandidate(priceRatio);
3003|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
3004|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
3005|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
3006|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
3007|     : undefined;
3008|   const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
3009|   const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
3010| 
3011|   const check = checkSplitWindow(
3012|     { pre, post }, record, config,
3013|     affectingDroppedRows(
3014|       current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
3015|     ),
3016|   );
3017|   return {
3018|     symbol: current.symbol,
3019|     eventDate: record.exDate,
3020|     declaredExDate: record.exDate,
3021|     firstObservedDate: current.date,
3022|     fromDate: previous.date,
3023|     candidate: check.factor,
3024|     windowCandidate,
3025|     singleDayRatio: anchor.singleDayRatio,
3026|     singleDayRatios: [anchor.singleDayRatio],
3027|     priceRatio,
3028|     priceCurrencyBasisProven: check.priceCurrencyBasisProven,
3029|     commonCurrencyBasisAssumed: check.commonCurrencyBasisAssumed,
3030|     volumeRatio,
3031|     volumeSupport,
3032|     hasActionRecord: true,
3033|     recordExistence: 'usable',
3034|     actionRef: check.actionRef,
3035|     preRowRefs: pre.map(rowRef),
3036|     postRowRefs: post.map(rowRef),
3037|     droppedRowRefs: check.droppedRowRefs,
3038|     conclusion: check.conclusion,
3039|       actions.filter(isValidSplitAction)
3040|         .filter((action) => action.symbol === symbol)
3041|         .map((action) => action.exDate),
3042|     )].sort(compareText);
3043| 
3044|     let cluster: JumpAnchor[] = [];
3045|     const flushCluster = (nextAnchorIndex: number | undefined) => {
3046|       if (cluster.length === 0) return;
3047|       const firstPosition = anchors.indexOf(cluster[0]!);
3048|       const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
3049|       const hypothesis = buildMergedHypothesis(
3050|         rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
3051|         unavailableFiles.actions, notProvidedFiles.actions === true,
3052|       );
3053|       if (hypothesis !== undefined) hypotheses.push(hypothesis);
3054|       cluster = [];
3055|     };
3056| 
3057|     for (let position = 0; position < anchors.length; position += 1) {
3058|       const anchor = anchors[position]!;
3059|       if (anchor.record !== undefined) {
3060|         flushCluster(anchor.index);
3061|         const hypothesis = buildRecordedHypothesis(
3062|           rows,
3063|           anchor,
3064|           position > 0 ? anchors[position - 1]!.index : undefined,
3065|           position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
3066|           splitExDates,
3067|           config,
3068|           droppedPrices,
3069|           droppedActions,
3070|         );
3071|         if (hypothesis !== undefined) hypotheses.push(hypothesis);
3072|         continue;
3073|       }
3074|       const lastInCluster = cluster[cluster.length - 1];
3075|       if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
3076|         flushCluster(anchor.index);
3077|       }
3078|       cluster.push(anchor);
3079|     }
3080|     flushCluster(undefined);
3081|   }
3082|   return hypotheses;
3083| }
3084|   hypotheses: readonly SplitHypothesis[],
3085|   checks: readonly SplitEventCheck[],
3086| ): FindingDraft[] {
3087|   const drafts: FindingDraft[] = [];
3088|   const anchoredRefs = new Set<string>();
3089| 
3090|   for (const hypothesis of hypotheses) {
3091|     if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
3092|     const key = refKey(hypothesis.actionRef);
3093|     if (anchoredRefs.has(key)) continue;
3094|     anchoredRefs.add(key);
3095|     const fallbackRefs = [hypothesis.actionRef];
3096|     drafts.push({
3097|       category: 'SPLIT',
3098|       code: splitCode(hypothesis.conclusion),
3099|       status: hypothesis.conclusion,
3100|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
3101|       symbol: hypothesis.symbol,
3102|       eventDate: hypothesis.eventDate,
3103|       hypothesis: splitRecordHypothesisText(hypothesis),
3104|       supportingEvidence: ensureEvidence(
3105|         hypothesis.supportingEvidence, fallbackRefs,
3106|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
3107|       ),
3108|       counterEvidence: ensureEvidence(
3109|         hypothesis.counterEvidence, fallbackRefs,
3110|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
3111|       ),
3112|       alternatives: ensureStrings(
3113|         hypothesis.alternatives,
3114|         'Market price movement during the window can affect the median ratios.',
3115|       ),
3116|       missingEvidence: ensureStrings(
3117|         hypothesis.missingEvidence,
3118|         splitWindowCompletenessText(hypothesis.commonCurrencyBasisAssumed),
3119|       ),
3120|     });
3121|   }
3122| 
3123|   for (const check of checks) {
3124|     if (anchoredRefs.has(refKey(check.actionRef))) continue;
3125|     const fallbackRefs = [check.actionRef];
3126|     drafts.push({
3127|       category: 'SPLIT',
3128|       code: splitCode(check.conclusion),
3129|       status: check.conclusion,
3130|       severity: severityForStatus(check.conclusion, 'SPLIT'),
3131|       symbol: check.symbol,
3132|       eventDate: check.exDate,
3133|       hypothesis: splitCheckHypothesisText(check),
3134|       supportingEvidence: ensureEvidence(
3135|         check.supportingEvidence, fallbackRefs,
3136|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
3137|       ),
3138|       counterEvidence: ensureEvidence(
3139|         check.counterEvidence, fallbackRefs,
3140|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
3141|       ),
3142|       alternatives: ensureStrings(
3143|         check.alternatives,
3144|         'Market price movement during the window can affect the median ratios.',
3145|       ),
3146|       missingEvidence: ensureStrings(
3147|         check.missingEvidence,
3148|         splitWindowCompletenessText(check.commonCurrencyBasisAssumed),
3149|       ),
3150|     });
3151|   }
3152| 
3153|   for (const hypothesis of hypotheses) {
3154|     if (hypothesis.hasActionRecord) continue;
3155| 100:  hasUnknownDistribution: boolean;
3156| 286:  hasUnknownDistribution: boolean,
3157| 327:  if (hasUnknownDistribution) {
3158| 461:  const hasUnknownDistribution = actions.some(
3159| 1188:  if (hasUnknownDistribution) {
3160| 1225:    hasUnknownDistribution,
3161| - **协调员裁定（fix-9）：门禁行集完整性 + 披露自洽**——① F-01：币种门禁行集并入合并假设的中间价格行（凡参与比值/中位数计算的价格行全部进入门禁行集）；② F-02：TOTAL 金额按真实分量依赖门禁（ROC/unknown 未声明只影响依赖它们的解释，不作废 TOTAL）；③ F-04：全部未声明共同基础假设进入报告 limitations（动态披露：当且仅当本次审计实际依赖该假设时），missingEvidence 不得称输入完整；④ F-03 零金额参与者币种不变性建模；F-05 session 模板单复数；F-06 币种未证时 missingEvidence 措辞不预设结论。
3162| ?? evidence/review/astra_output_round10.txt
3163| ?? evidence/review/astra_prompt_round10.md
3164| ?? evidence/review/r10.config.ts
3165| ?? evidence/review/r10.test.ts
3166| 
3167| exec
3168| /bin/bash -lc "sed -n '90,124p' src/core/evidence.ts; sed -n '205,232p;352,378p' src/core/split-audit.ts; grep -n 'rowRefs\\|formulaId' src/core/distribution-audit.ts|tail -23; grep -n 'unknown' tests/unit/repro-r02-r03-r05-r06-distributions.test.ts|head" in /home/hatch/workspace/p048-establishment-r10
3169|  succeeded in 0ms:
3170| 
3171| function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
3172|   const { candidate } = hypothesis;
3173|   const observed = hypothesis.firstObservedDate !== hypothesis.eventDate
3174|     ? `, first observed on trading day ${hypothesis.firstObservedDate}`
3175|     : '';
3176|   return (
3177|     `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
3178|     + `${hypothesis.eventDate}${observed}; `
3179|     + (hypothesis.priceCurrencyBasisProven
3180|       ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
3181|         + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
3182|       : UNPROVEN_SPLIT_CURRENCY_TEXT)
3183|   );
3184| }
3185| 
3186| function splitCheckHypothesisText(check: SplitEventCheck): string {
3187|   const { factor } = check;
3188|   const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
3189|   if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
3190| 
3191|   const observed = check.price.observedRatio !== undefined
````

