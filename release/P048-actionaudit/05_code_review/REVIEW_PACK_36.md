## evidence/review/astra_output_round5.txt (part 2/3)
SHA-256: 88a8c774bdc3e9ed830f56f6dbbb5606272b05510b1384ed266bd0ef56ec596e
Bytes: 271851
Lines: 4578
Part: 2/3, lines 1471-3277

````text
1471| 18 X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. [('SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD', 'split action record provided but dropped (INVALID_SPLIT_RATIO at row 2)', [{'file': 'actions:a', 'row': 2}]), ('SPLIT.DROPPED_ROWS', 'INVALID_SPLIT_RATIO at row 2', [{'file': 'actions:a', 'row': 2}])] ['A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at row 2); the record was provided but dropped before the audit, so its ratio is unknown.', '1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.']
1472| 21 X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). [('DIST.ACTION_RECORD', 'amounts unknown (no usable cash distribution record)', [{'file': 'actions:a', 'row': 2}]), ('DIST.DROPPED_ACTION', 'UNKNOWN_ACTION_TYPE at row 2', [{'file': 'actions:a', 'row': 2}])] ['1 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE); whether they involve a cash distribution, and any amount, is unknown.']
1473| function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
1474|   role: DroppedRow['role'],
1475|   parsed: readonly T[],
1476|   validated: { rows: T[]; issues: ValidationIssue[] },
1477|   identity: (row: T) => Partial<DroppedRow>,
1478| ): DroppedRow[] {
1479|   const kept = new Set(validated.rows.map((row) => row.sourceRow));
1480|   const dropped: DroppedRow[] = [];
1481|   for (const row of parsed) {
1482|     if (kept.has(row.sourceRow)) continue;
1483|     const issue = validated.issues.find(
1484|       (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
1485|     ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
1486|     dropped.push({
1487|       role,
1488|       file: row.sourceFile,
1489|       row: row.sourceRow,
1490|       code: issue?.code ?? 'VALIDATION_DROPPED',
1491|       symbol: row.symbol,
1492|       // A validation-dropped row parsed cleanly, so its attribution
1493|       // fields are reliable by construction (fix-3 contract).
1494|       reliableSymbol: true,
1495|       reliableDate: true,
1496|       reliableActionType: role === 'actions',
1497|       ...identity(row),
1498|     });
1499|   }
1500|   return dropped;
1501| }
1502| 
1503|     ? parseIntradayBytes(new Uint8Array(intradayFile.bytes), identityOf(intradayFile), {
1504|         mapping: mappings?.intraday, defaultSymbol,
1505|       })
1506|     : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
1507|   if (isCancelled()) return postCancelled(requestId, post);
1508| 
1509|   progress(55, 'Validating inputs');
1510|   const pricesValidated = validatePriceRows(pricesParsed.rows);
1511|   const actionsValidated = validateActions(actionsParsed.rows);
1512|   const intradayValidated = validateIntradayRows(intradayParsed.rows);
1513|   // Fix-4 K-04: validation whole-file limit issues carry no file
1514|   // identity of their own; stamp the identity of the file they
1515|   // rejected so limitations and finding anchors name the right file
1516|   // instead of degrading to an unnamed input.
1517|   const stampLimitFile = (
1518|     validated: { issues: ValidationIssue[] }, file: WorkerFilePayload | undefined,
1519|   ): void => {
1520|     if (file === undefined) return;
1521|     for (const issue of validated.issues) {
1522|       if (issue.file === undefined
1523|         && (issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS')) {
1524|         issue.file = identityOf(file);
1525|       }
1526|     }
1527|   };
1528|   stampLimitFile(pricesValidated, pricesFile);
1529|   stampLimitFile(actionsValidated, actionsFile);
1530|   stampLimitFile(intradayValidated, intradayFile);
1531|   const issues: ValidationIssue[] = [
1532|     ...pricesParsed.issues, ...pricesValidated.issues,
1533|     ...actionsParsed.issues, ...actionsValidated.issues,
1534|     await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
1535|     await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
1536|   }
1537|   await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
1538|   await goToProfile(page);
1539|   const started = Date.now();
1540|   await page.getByTestId('run-audit').click();
1541|   await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
1542|   const elapsed = Date.now() - started;
1543|   await expect(page.getByTestId('error-box')).toHaveCount(0);
1544|   // Prove the timed run really audited the intended input volume: the
1545|   // manifest rowCounts must match the generated files exactly.
1546|   for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
1547|     await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
1548|   }
1549|   if (expectation.expectSplitFinding) {
1550|     await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
1551|   }
1552|   return elapsed;
1553| }
1554| 
1555| async function perfGate(
1556|   page: Page,
1557|   files: Record<string, string>,
1558|   limitMs: number,
1559|   label: string,
1560| test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
1561|   test.setTimeout(300_000);
1562|   const consoleErrors = watchConsoleErrors(page);
1563|   await perfGate(
1564|     page,
1565|     { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
1566|     5_000,
1567|     '50000 daily rows',
1568|     { rowCounts: { prices: '50000' } },
1569|   );
1570|   await screenshot(page, 'T012-perf-50000-daily.png');
1571|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1572| });
1573| 
1574| test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
1575|   test.setTimeout(300_000);
1576|   const consoleErrors = watchConsoleErrors(page);
1577|   await perfGate(
1578|     page,
1579|     {
1580|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
1581|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1582|     },
1583|     8_000,
1584|     '250000 intraday rows',
1585|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1586|   );
1587|   await screenshot(page, 'T012-perf-250000-intraday.png');
1588|  */
1589| export interface AffectingDroppedRow {
1590|   entry: DroppedRow;
1591|   certain: boolean;
1592| }
1593| 
1594| export function affectingCertainty(
1595|   entry: DroppedRow, symbol: string, dateInScope: boolean,
1596| ): boolean {
1597|   return entry.reliableSymbol && entry.symbol === symbol
1598|     && entry.reliableDate && dateInScope;
1599| }
1600| 
1601| /**
1602|  * Fix-4 K-05 per-row coverage wording: certain coverage and possible
1603|  * coverage are stated separately, each tied to its own dropped rows,
1604|  * never collapsed into one may-fall claim that hides the certain
1605|  * rows. A single-certainty set keeps the plain phrase.
1606|  */
1607| export function droppedCoverageText(
1608|   dropped: readonly AffectingDroppedRow[],
1609|   certainPhrase: string,
1610|   possiblePhrase: string,
1611| ): string {
1612|   const certain = dropped.filter(({ certain: isCertain }) => isCertain);
1613|   const possible = dropped.filter(({ certain: isCertain }) => !isCertain);
1614|   const rowList = (rows: readonly AffectingDroppedRow[]): string =>
1615|     rows.length === 1
1616|       ? `row ${rows[0]!.entry.row}`
1617|       : `rows ${rows.map(({ entry }) => entry.row).join(', ')}`;
1618|   if (possible.length === 0) return certainPhrase;
1619| 590:      symbol = reliableSymbol ? value : undefined;
1620| 593:      reliableSymbol = true;
1621| 598:    const reliableDate = fieldClean(dateField) && dateValue !== undefined;
1622| 599:    const actionTypeValue = schema.role === 'actions'
1623| 603:    // validation (membership in ACTION_TYPES), the same standard as
1624| 605:    // "mistyped" is unreliable attribution, never a known type.
1625| 606:    const reliableActionType = schema.role === 'actions'
1626| 607:      && fieldClean('action_type') && actionTypeValue !== undefined
1627| 608:      && (ACTION_TYPES as readonly string[]).includes(actionTypeValue);
1628| 615:      date: schema.role === 'prices' && reliableDate ? dateValue : undefined,
1629| 616:      sessionDate: schema.role === 'intraday' && reliableDate ? dateValue : undefined,
1630| 617:      exDate: schema.role === 'actions' && reliableDate ? dateValue : undefined,
1631| 618:      ...(reliableActionType ? { actionType: actionTypeValue } : {}),
1632| 619:      reliableSymbol,
1633| 620:      reliableDate,
1634| 621:      reliableActionType,
1635| 637:      // dropped record with fully unreliable attribution, so the
1636| 802:    const actionType = record.label('action_type', ACTION_TYPES);
1637| 806:    if (!symbol || !exDate || !actionType) return;
1638| 808:      symbol, exDate, actionType, cashAmount, splitNum, splitDen,
1639| 224:| `inputManifest` | `input_manifest` | An array of entries with `role`, `fileName`, `byteSize`, `rowCount`, and `sha256` for each source file. |
1640| 277:`buildManifestEntry(role, fileName, bytes, rowCount)` in `src/io/export.ts` hashes the untouched original bytes with WebCrypto SHA-256 (`sha256Hex`, lowercase hex). Missing bytes throw instead of producing a placeholder hash. `byteSize` is the original byte length. `rowCount` is the number of data records the tokenizer encountered for the file, header excluded (fix-3 M-07, contract completed by fix-4 K-07): pure blank lines excluded, an unterminated record counting once per physical line it spans. Counting and per-row processing share one ignorable standard (a record is blank only with no tokenizer error and all cells blank). The count reconciles as parsed rows + dropped records + encountered-but-unprocessed records: for a usable file the last term is zero, so `rowCount` equals parsed plus dropped; when a file is rejected as a whole, its encountered records were neither parsed nor dropped and form the last term. A row-limit rejection (`TOO_MANY_ROWS`) caps the encountered count at the row limit plus one — counting stops there — and the report limitations state the limit rejection; files rejected before tokenization (oversized, invalid UTF-8, empty) encountered no data records and report `rowCount` 0. The report's `inputManifest` is sorted by role (`prices`, `actions`, `intraday`), then file name.
1641| 288:| `inputManifest[]` | `input_manifest[]` | Each entry: `role`, `file_name`, `sha256`, `bytes` (from `byteSize`), `rows` (from `rowCount`). |
1642| 297:Every report carries a static limitations list: session labels are taken as given and never inferred; split windows use the 5-trading-day median heuristic with volume as weak corroboration only; distribution multiplier matching uses the fixed 0.1% relative tolerance (`DISTRIBUTION_MATCH_TOLERANCE_PCT`); vendor basis declarations are trusted as declared and not independently verified; no external data is fetched; raw input data is not modified. When any input file has an `ERROR` validation issue, the report appends a line naming that file and stating that parsing is incomplete and conclusions use only the rows that parsed successfully. A file rejected as a whole is stated separately (fix-4 K-04): the line names the file identity and its rejection code, states that no usable rows could be read and that checks depending on it are indeterminate, and — for a `TOO_MANY_ROWS` limit rejection — that the manifest `rowCount` counts encountered records only up to the limit plus one.
1643| 
1644| exec
1645| /bin/bash -lc "sed -n '288,319p' src/core/types.ts; sed -n '57,79p;100,125p' tests/privacy/perf.spec.ts; sed -n '135,184p' src/worker/audit.worker.ts; sed -n '187,225p' src/core/split-audit.ts; grep -nE 'theoreticalMultiplier|amountsUnknown' src/core/distribution-audit.ts; grep -nE 'it\\(' tests/unit/fix4* |tail -6; grep -nE 'it\\(' tests/unit/export.test.ts|head; sed -n '81,106p' tests/unit/repro-r4-astra*" in /home/hatch/workspace/p048-establishment-r5
1646|  succeeded in 0ms:
1647|  */
1648| export interface AffectingDroppedRow {
1649|   entry: DroppedRow;
1650|   certain: boolean;
1651| }
1652| 
1653| export function affectingCertainty(
1654|   entry: DroppedRow, symbol: string, dateInScope: boolean,
1655| ): boolean {
1656|   return entry.reliableSymbol && entry.symbol === symbol
1657|     && entry.reliableDate && dateInScope;
1658| }
1659| 
1660| /**
1661|  * Fix-4 K-05 per-row coverage wording: certain coverage and possible
1662|  * coverage are stated separately, each tied to its own dropped rows,
1663|  * never collapsed into one may-fall claim that hides the certain
1664|  * rows. A single-certainty set keeps the plain phrase.
1665|  */
1666| export function droppedCoverageText(
1667|   dropped: readonly AffectingDroppedRow[],
1668|   certainPhrase: string,
1669|   possiblePhrase: string,
1670| ): string {
1671|   const certain = dropped.filter(({ certain: isCertain }) => isCertain);
1672|   const possible = dropped.filter(({ certain: isCertain }) => !isCertain);
1673|   const rowList = (rows: readonly AffectingDroppedRow[]): string =>
1674|     rows.length === 1
1675|       ? `row ${rows[0]!.entry.row}`
1676|       : `rows ${rows.map(({ entry }) => entry.row).join(', ')}`;
1677|   if (possible.length === 0) return certainPhrase;
1678|   if (certain.length === 0) return possiblePhrase;
1679|     await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
1680|   }
1681|   await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
1682|   await goToProfile(page);
1683|   const started = Date.now();
1684|   await page.getByTestId('run-audit').click();
1685|   await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
1686|   const elapsed = Date.now() - started;
1687|   await expect(page.getByTestId('error-box')).toHaveCount(0);
1688|   // Prove the timed run really audited the intended input volume: the
1689|   // manifest rowCounts must match the generated files exactly.
1690|   for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
1691|     await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
1692|   }
1693|   if (expectation.expectSplitFinding) {
1694|     await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
1695|   }
1696|   return elapsed;
1697| }
1698| 
1699| async function perfGate(
1700|   page: Page,
1701|   files: Record<string, string>,
1702|   test.setTimeout(300_000);
1703|   const consoleErrors = watchConsoleErrors(page);
1704|   await perfGate(
1705|     page,
1706|     { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
1707|     5_000,
1708|     '50000 daily rows',
1709|     { rowCounts: { prices: '50000' } },
1710|   );
1711|   await screenshot(page, 'T012-perf-50000-daily.png');
1712|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1713| });
1714| 
1715| test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
1716|   test.setTimeout(300_000);
1717|   const consoleErrors = watchConsoleErrors(page);
1718|   await perfGate(
1719|     page,
1720|     {
1721|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
1722|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1723|     },
1724|     8_000,
1725|     '250000 intraday rows',
1726|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1727|   );
1728|     { mapping: mappings?.prices, defaultSymbol },
1729|   );
1730|   if (isCancelled()) return postCancelled(requestId, post);
1731| 
1732|   progress(25, 'Parsing corporate actions');
1733|   const actionsFile = findFile(files, 'actions');
1734|   const actionsParsed: FileParseResult<CorporateAction> = actionsFile
1735|     ? parseActionsBytes(new Uint8Array(actionsFile.bytes), identityOf(actionsFile), {
1736|         mapping: mappings?.actions, defaultSymbol,
1737|       })
1738|     : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
1739|   if (isCancelled()) return postCancelled(requestId, post);
1740| 
1741|   progress(40, 'Parsing intraday bars');
1742|   const intradayFile = findFile(files, 'intraday');
1743|   const intradayParsed: FileParseResult<IntradayBar> = intradayFile
1744|     ? parseIntradayBytes(new Uint8Array(intradayFile.bytes), identityOf(intradayFile), {
1745|         mapping: mappings?.intraday, defaultSymbol,
1746|       })
1747|     : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
1748|   if (isCancelled()) return postCancelled(requestId, post);
1749| 
1750|   progress(55, 'Validating inputs');
1751|   const pricesValidated = validatePriceRows(pricesParsed.rows);
1752|   const actionsValidated = validateActions(actionsParsed.rows);
1753|   const intradayValidated = validateIntradayRows(intradayParsed.rows);
1754|   // Fix-4 K-04: validation whole-file limit issues carry no file
1755|   // identity of their own; stamp the identity of the file they
1756|   // rejected so limitations and finding anchors name the right file
1757|   // instead of degrading to an unnamed input.
1758|   const stampLimitFile = (
1759|     validated: { issues: ValidationIssue[] }, file: WorkerFilePayload | undefined,
1760|   ): void => {
1761|     if (file === undefined) return;
1762|     for (const issue of validated.issues) {
1763|       if (issue.file === undefined
1764|         && (issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS')) {
1765|         issue.file = identityOf(file);
1766|       }
1767|     }
1768|   };
1769|   stampLimitFile(pricesValidated, pricesFile);
1770|   stampLimitFile(actionsValidated, actionsFile);
1771|   stampLimitFile(intradayValidated, intradayFile);
1772|   const issues: ValidationIssue[] = [
1773|     ...pricesParsed.issues, ...pricesValidated.issues,
1774|     ...actionsParsed.issues, ...actionsValidated.issues,
1775|     ...intradayParsed.issues, ...intradayValidated.issues,
1776|   ];
1777|   if (isCancelled()) return postCancelled(requestId, post);
1778|  * (input is not sufficient) and cannot stay CONFIRMED (the deviation may
1779|  * be an artifact of the missing rows).
1780|  */
1781| export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
1782|   if (status === 'CONSISTENT') return 'INDETERMINATE';
1783|   if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
1784|   return status;
1785| }
1786| 
1787| /**
1788|  * Whether a dropped row dated `date` would have fallen inside the judged
1789|  * window: within the isolation bounds, and not displaced by a full
1790|  * window on its side (a full pre window of 5 rows already excludes
1791|  * earlier dates; a short window would have included them).
1792|  */
1793| function windowCoversDate(
1794|   pre: readonly PriceRow[],
1795|   post: readonly PriceRow[],
1796|   date: string,
1797|   lowerInclusive?: string,
1798|   upperExclusive?: string,
1799| ): boolean {
1800|   if (lowerInclusive !== undefined && date < lowerInclusive) return false;
1801|   if (upperExclusive !== undefined && date >= upperExclusive) return false;
1802|   if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
1803|   if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
1804|   return true;
1805| }
1806| 
1807| /**
1808|  * Dropped rows bearing on one split window (fix-2, scoped by the
1809|  * fix-3 per-field reliability contract): price rows dated inside the
1810|  * window (N-15), dropped split records whose ex-date the window
1811|  * covers (N-13), and dropped action rows of unrecognized or
1812|  * unreliable type (N-14 — possibly splits; the window-coverage test
1813|  * includes the same-exDate case). Reliably-known cash rows cannot
1814|  * affect a split factor and are excluded. Scoping uses reliable
1815|  * fields only: a reliable symbol different from the check's excludes
1816|  * the row, a reliable date outside the window excludes it, and an
1817| 45:  theoreticalMultiplier?: Decimal;
1818| 78:  amountsUnknown: boolean;
1819| 199:      interpretation.theoreticalMultiplier = product;
1820| 201:    if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
1821| 202:      interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
1822| 213:    const { theoreticalMultiplier } = interpretation;
1823| 214:    if (mObserved === undefined || theoreticalMultiplier === undefined) continue;
1824| 216:      mObserved, theoreticalMultiplier, DISTRIBUTION_MATCH_TOLERANCE_PCT,
1825| 515:  const amountsUnknown = actions.length === 0;
1826| 528:    observed: amountsUnknown
1827| 537:    explanation: amountsUnknown
1828| 588:    if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1829| 592:      expected: decimalToString(interpretation.theoreticalMultiplier),
1830| 661:    if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1831| 666:      expected: decimalToString(interpretation.theoreticalMultiplier),
1832| 678:        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1833| 696:        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1834| 811:    amountsUnknown,
1835| 1019:      const cumulative = !chainBroken && previous !== undefined && interpretation.theoreticalMultiplier !== undefined
1836| 1020:        ? previous.mul(interpretation.theoreticalMultiplier)
1837| 246:  it('a mistyped action_type downgrades as unknown type, never as known cash', async () => {
1838| 270:  it('a limit-rejected actions file is stated as unavailable, apart from parse errors', async () => {
1839| 291:  it('a validation symbol-limit rejection names its file in limitations', async () => {
1840| 305:  it('ordinary parse errors in a usable file keep the incomplete-parsing limitation', async () => {
1841| 322:  it('a multi-layer header rejection reports encountered records as unprocessed', () => {
1842| 334:  it('a header tokenizer error still counts encountered data records', () => {
1843| 36:  it('matches the empty-input SHA-256 known vector', async () => {
1844| 42:  it('matches the "abc" SHA-256 known vector', async () => {
1845| 48:  it('throws instead of fabricating a hash when bytes are missing', async () => {
1846| 55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
1847| 66:  it('rejects a negative or fractional row count', async () => {
1848| 73:  it('emits the fail-closed schema literals and a complete four-state summary', async () => {
1849| 74:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [], { createdAt: CREATED_AT });
1850| 124:  it('omits undefined optional keys instead of writing null', async () => {
1851| 125:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
1852| 154:  it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
1853| 
1854| describe('K-01 ragged + unterminated quote defeats per-field reliability', () => {
1855|   it('A: extra leading cell + unterminated last field must downgrade both symbols (split + session)', async () => {
1856|     const report = await runWorker('k01a', [
1857|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['Y,X,2026-03-10,50,50,50,50,50,"2']) },
1858|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
1859|       {
1860|         role: 'intraday', fileName: 'intraday.csv',
1861|         text: [INTRA_HEADER,
1862|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
1863|           'Y,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n'),
1864|       },
1865|     ]);
1866|     // 9 cells vs 8-column header: alignment is guesswork even though
1867|     // the last field is unterminated; the row may be X's.
1868|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
1869|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
1870|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
1871|     expect(statuses(report, 'SESSION', 'Y')).toEqual(['INDETERMINATE']);
1872|   });
1873| 
1874|   it('B: same row must downgrade CONFIRMED to SUSPECTED for both symbols', async () => {
1875|     const report = await runWorker('k01b', [
1876|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(100, ['Y,X,2026-03-10,50,50,50,50,50,"2']) },
1877|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
1878|     ]);
1879| 
1880| exec
1881| /bin/bash -lc "sed -n '158,207p' src/worker/audit.worker.ts; sed -n '183,222p' src/core/split-audit.ts; sed -n '452,482p;733,757p' src/core/distribution-audit.ts; grep -nE 'shock|split|50000|jump' scripts/gen-perf-data.mjs; grep -n 'it(' tests/unit/export.test.ts|tail -10; grep -nE 'optional|no action|absent' docs/DATA_DICTIONARY.md |cut -c1-180|head -10; find evidence -iname '*perf*' | head; git status --short" in /home/hatch/workspace/p048-establishment-r5
1882|  succeeded in 0ms:
1883|   const pricesValidated = validatePriceRows(pricesParsed.rows);
1884|   const actionsValidated = validateActions(actionsParsed.rows);
1885|   const intradayValidated = validateIntradayRows(intradayParsed.rows);
1886|   // Fix-4 K-04: validation whole-file limit issues carry no file
1887|   // identity of their own; stamp the identity of the file they
1888|   // rejected so limitations and finding anchors name the right file
1889|   // instead of degrading to an unnamed input.
1890|   const stampLimitFile = (
1891|     validated: { issues: ValidationIssue[] }, file: WorkerFilePayload | undefined,
1892|   ): void => {
1893|     if (file === undefined) return;
1894|     for (const issue of validated.issues) {
1895|       if (issue.file === undefined
1896|         && (issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS')) {
1897|         issue.file = identityOf(file);
1898|       }
1899|     }
1900|   };
1901|   stampLimitFile(pricesValidated, pricesFile);
1902|   stampLimitFile(actionsValidated, actionsFile);
1903|   stampLimitFile(intradayValidated, intradayFile);
1904|   const issues: ValidationIssue[] = [
1905|     ...pricesParsed.issues, ...pricesValidated.issues,
1906|     ...actionsParsed.issues, ...actionsValidated.issues,
1907|     ...intradayParsed.issues, ...intradayValidated.issues,
1908|   ];
1909|   if (isCancelled()) return postCancelled(requestId, post);
1910| 
1911|   progress(70, 'Building input manifest');
1912|   // Manifest entries keep the original file name; (role, fileName) is
1913|   // the mapping key that recovers the RowRef identity (fix-2 N-05).
1914|   const manifest = [
1915|     await buildManifestEntry('prices', pricesFile.fileName, new Uint8Array(pricesFile.bytes), pricesParsed.dataRowCount),
1916|   ];
1917|   if (actionsFile) {
1918|     manifest.push(await buildManifestEntry('actions', actionsFile.fileName, new Uint8Array(actionsFile.bytes), actionsParsed.dataRowCount));
1919|   }
1920|   if (intradayFile) {
1921|     manifest.push(await buildManifestEntry('intraday', intradayFile.fileName, new Uint8Array(intradayFile.bytes), intradayParsed.dataRowCount));
1922|   }
1923|   if (isCancelled()) return postCancelled(requestId, post);
1924| 
1925|   progress(85, 'Running audit');
1926|   // Fix-3 M-04: a provided file rejected as a whole (parse-level
1927|   // unavailableCode, or a validation whole-file limit that emptied a
1928|   // non-empty parse) is unavailable input, not evidence that records
1929|   // do not exist; the checks state this instead of asserting absence.
1930|   const unavailableCodeOf = <T,>(
1931|     parsed: FileParseResult<T>,
1932|     validated: { rows: T[]; issues: ValidationIssue[] },
1933| 
1934| /**
1935|  * Fix-2 dropped-row downgrade (downgrade only, never upgrade): a check
1936|  * whose judged window or interval lost input rows cannot stay CONSISTENT
1937|  * (input is not sufficient) and cannot stay CONFIRMED (the deviation may
1938|  * be an artifact of the missing rows).
1939|  */
1940| export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
1941|   if (status === 'CONSISTENT') return 'INDETERMINATE';
1942|   if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
1943|   return status;
1944| }
1945| 
1946| /**
1947|  * Whether a dropped row dated `date` would have fallen inside the judged
1948|  * window: within the isolation bounds, and not displaced by a full
1949|  * window on its side (a full pre window of 5 rows already excludes
1950|  * earlier dates; a short window would have included them).
1951|  */
1952| function windowCoversDate(
1953|   pre: readonly PriceRow[],
1954|   post: readonly PriceRow[],
1955|   date: string,
1956|   lowerInclusive?: string,
1957|   upperExclusive?: string,
1958| ): boolean {
1959|   if (lowerInclusive !== undefined && date < lowerInclusive) return false;
1960|   if (upperExclusive !== undefined && date >= upperExclusive) return false;
1961|   if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
1962|   if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
1963|   return true;
1964| }
1965| 
1966| /**
1967|  * Dropped rows bearing on one split window (fix-2, scoped by the
1968|  * fix-3 per-field reliability contract): price rows dated inside the
1969|  * window (N-15), dropped split records whose ex-date the window
1970|  * covers (N-13), and dropped action rows of unrecognized or
1971|  * unreliable type (N-14 — possibly splits; the window-coverage test
1972|  * includes the same-exDate case). Reliably-known cash rows cannot
1973|     mObserved = ratioOrUndefined(fPrev, fEx);
1974|   }
1975| 
1976|   // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
1977|   // their factor 1/r to m_observed; strip it back out (m_dist = m_obs × Πr)
1978|   // so the distribution comparison sees only the distribution factor. D is
1979|   // per share on the P_prev basis (Book §6.3), matching the stripped value.
1980|   const intervalSplits = prevRow !== undefined && exRow !== undefined
1981|     ? splitActions.filter((action) =>
1982|       action.symbol === symbol
1983|       && isValidSplit(action)
1984|       && action.exDate > prevRow.date
1985|       && action.exDate <= exRow.date)
1986|     : [];
1987|   let splitFactorProduct: Decimal | undefined;
1988|   let mDistribution = mObserved;
1989|   if (intervalSplits.length > 0 && mObserved !== undefined) {
1990|     splitFactorProduct = intervalSplits.reduce(
1991|       (product, action) => product.mul(
1992|         new Decimal(action.splitNum!.toString()).div(new Decimal(action.splitDen!.toString())),
1993|       ),
1994|       new Decimal(1),
1995|     );
1996|     mDistribution = mObserved.mul(splitFactorProduct);
1997|   }
1998|   const splitActionRefs = intervalSplits.map(rowRef);
1999|   const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
2000|   const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
2001|   const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
2002| 
2003|   // Fix-2 N-13: a split record dropped inside the interval leaves the
2004|   if (exRow !== undefined && exRow.adjClose === undefined) {
2005|     missingEvidence.push('The ex-date row has no Adj Close value.');
2006|   }
2007|   if (clusterActions.some((action) => action.cashAmount === undefined)) {
2008|     missingEvidence.push('A cash distribution record is missing its cash amount.');
2009|   }
2010|   if (dropped.length > 0) {
2011|     missingEvidence.push(
2012|       `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
2013|       + `and were dropped before the audit (${dropped.map((entry) => entry.code).join(', ')}); `
2014|       + (reliableCashDropped.length > 0 && unknownTypeDropped.length === 0
2015|         ? 'their amounts are unknown.'
2016|         : reliableCashDropped.length > 0
2017|           ? 'the dropped cash amounts are unknown, and whether the unknown-type rows '
2018|             + 'involve a cash distribution is unknown.'
2019|           : 'whether they involve a cash distribution, and any amount, is unknown.'),
2020|     );
2021|   }
2022|   if (droppedSplits.length > 0) {
2023|     missingEvidence.push(
2024|       `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
2025|       + `and were dropped before the audit (${droppedSplits.map((entry) => entry.code).join(', ')}); `
2026|       + 'the split factor is unknown.',
2027|     );
2028|   }
2029| 6://   perf-prices-50000.csv   50,000 daily rows, one symbol, flat prices
2030| 8://   perf-intraday-250000.csv 250,000 regular-session bars (100 per day)
2031| 11:// (parse -> validate -> split/distribution/session scans -> report)
2032| 33:  writeFileSync(join(OUT_DIR, 'perf-prices-50000.csv'), `${lines.join('\n')}\n`);
2033| 34:  console.log('wrote perf-prices-50000.csv (50000 rows)');
2034| 38:// R-25: a 2:1 split is planted at day 1250 (close 100 -> 50, volume
2035| 40:// bars switch to post-split values the same day, keeping every session
2036| 66:  writeFileSync(join(OUT_DIR, 'perf-intraday-250000.csv'), `${intradayLines.join('\n')}\n`);
2037| 67:  console.log('wrote perf-prices-2500.csv (2500 rows) and perf-intraday-250000.csv (250000 rows)');
2038| 42:  it('matches the "abc" SHA-256 known vector', async () => {
2039| 48:  it('throws instead of fabricating a hash when bytes are missing', async () => {
2040| 55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
2041| 66:  it('rejects a negative or fractional row count', async () => {
2042| 73:  it('emits the fail-closed schema literals and a complete four-state summary', async () => {
2043| 74:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [], { createdAt: CREATED_AT });
2044| 124:  it('omits undefined optional keys instead of writing null', async () => {
2045| 125:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
2046| 154:  it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
2047| 155:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
2048| 9:Integer fields (`volume`, `split_num`, `split_den`) accept an optional leading `+`/`-` sign followed by digits and parse to `bigint` (fix-3 M-10): a signed value is a parsed numb
2049| 105:Column mapping rules (R-22): an absent mapping key auto-matches the standard header name; the empty string `''` is the explicit "do not read this column" sentinel (the import U
2050| 131:The `actions` file is optional. `ACTION_FIELDS` lists all standard columns below. A parsed action requires `symbol`, `ex_date`, and `action_type`. A split calculation requires 
2051| 148:The `intraday` file is optional. Each parsed bar requires all nine standard columns listed below, which make up `INTRADAY_FIELDS`. The source supplies the trading session date 
2052| 164:`FileParseResult<T>` carries the `role`, `fileName`, parsed `rows`, validation `issues`, source `header`, and `dataRowCount`. A `ValidationIssue` has a `code`, `severity`, and 
2053| 231:Each finding carries `id`, `category`, `status`, `severity`, and `hypothesis`, with optional `code`, `symbol`, and `eventDate`. The `supportingEvidence` and `counterEvidence` a
2054| 233:Each `EvidenceItem` carries `formulaId`, `observed`, optional `expected`, `explanation`, and a non-empty `rowRefs` array. `RowRef` refines Book §7.2's `number[]` into `{ file:
2055| 291:| `findings[]` | `findings[]` | `id`, `category`, optional `code`, `status`, `severity`, optional `symbol`, optional `event_date`, `hypothesis`, `supporting_evidence`, `counter
2056| 309:Optional finding fields (`code`, `symbol`, `event_date`) render as empty fields when absent. Each evidence column joins its items with ` | `, and each item uses the format `for
2057| evidence/review/perf_round3_rerun.txt
2058| evidence/screenshots/T012-perf-250000-intraday.png
2059| evidence/screenshots/T012-perf-50000-daily.png
2060| evidence/test_logs/T012-perf.txt
2061| ?? evidence/review/astra_output_round5.txt
2062| ?? evidence/review/astra_output_round5_attempt1_partial.txt
2063| ?? evidence/review/astra_prompt_round5.md
2064| ?? evidence/review/gates_round5.txt
2065| ?? evidence/review/privacy_round5.txt
2066| ?? evidence/review/repro-r5-coordinator.test.ts
2067| ?? evidence/review/repro_r5_coordinator_run.txt
2068| ?? evidence/review/vitest.repro-r5.config.ts
2069| 
2070| exec
2071| /bin/bash -lc "grep -n 'it(' evidence/review/repro-r5-coordinator.test.ts|head -32; cat evidence/test_logs/T012-perf.txt |head -5; sed -n '457,478p;734,754p' src/core/distribution-audit.ts; sed -n '570,609p' src/io/csv.ts; grep -nE 'key order|manifest order|key ordering|Object.keys' tests/unit/{audit,export*,types*} |head -15; sed -n '160,180p' tests/unit/repro-r4-coordinator*" in /home/hatch/workspace/p048-establishment-r5
2072|  succeeded in 0ms:
2073| 79:  it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
2074| 88:  it('Q2 cells>header with quote in final present column: count unprovable, both downgrade', async () => {
2075| 97:  it('Q3 malformed trailing quote in volume only, cells==header: precise X downgrade', async () => {
2076| 106:  it('Q4 malformed symbol quote, reliable date outside windows: no downgrade', async () => {
2077| 115:  it('Q4b malformed symbol quote, reliable date inside windows: cross-symbol downgrade', async () => {
2078| 124:  it('Q11 permuted header, quote in symbol column (last): symbol unreliable, date scopes cross-symbol', async () => {
2079| 150:  it('Q12 properly quoted symbol + last-column quote: symbol reliable, X only', async () => {
2080| 159:  it('Q17 precise last-column-quote row downgrades CONFIRMED to SUSPECTED for X only', async () => {
2081| 168:  it('Q18 session: last-column quote intraday row scoped to its session date and symbol', async () => {
2082| 189:  it('Q5 dropped tier with an additional unknown row: definite no-record text absent', async () => {
2083| 204:  it('Q6 unknown tier, symbol reliable + date unreliable split row: existence undetermined', async () => {
2084| 218:  it('Q13 synthetic group, mistyped type only: amounts unknown, no cash identity claim', async () => {
2085| 240:  it('Q7 synthetic mixed: certain cash dropped + unattributable cash dropped', async () => {
2086| 267:  it('Q7b synthetic branch-1 references must not present an unattributable row as a record for the ex-date', async () => {
2087| 294:  it('Q8 mixed coverage row lists must distinguish files when row numbers collide', async () => {
2088| 333:  it('Q14 usable file with swallowed lines: rowCount == parsed + dropped', () => {
2089| 344:  it('Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped', () => {
2090| T012 performance measurements (click Run -> results rendered, min of 3 attempts)
2091| 50000 daily rows attempt 1: 864 ms (loadavg 2.99 3.70 4.01)
2092| 50000 daily rows attempt 2: 837 ms (loadavg 2.91 3.67 4.00)
2093| 50000 daily rows attempt 3: 864 ms (loadavg 2.91 3.67 4.00)
2094| 50000 daily rows: min 837 ms of [864, 837, 864] (limit 5000 ms) -> PASS
2095|   // so the distribution comparison sees only the distribution factor. D is
2096|   // per share on the P_prev basis (Book §6.3), matching the stripped value.
2097|   const intervalSplits = prevRow !== undefined && exRow !== undefined
2098|     ? splitActions.filter((action) =>
2099|       action.symbol === symbol
2100|       && isValidSplit(action)
2101|       && action.exDate > prevRow.date
2102|       && action.exDate <= exRow.date)
2103|     : [];
2104|   let splitFactorProduct: Decimal | undefined;
2105|   let mDistribution = mObserved;
2106|   if (intervalSplits.length > 0 && mObserved !== undefined) {
2107|     splitFactorProduct = intervalSplits.reduce(
2108|       (product, action) => product.mul(
2109|         new Decimal(action.splitNum!.toString()).div(new Decimal(action.splitDen!.toString())),
2110|       ),
2111|       new Decimal(1),
2112|     );
2113|     mDistribution = mObserved.mul(splitFactorProduct);
2114|   }
2115|   const splitActionRefs = intervalSplits.map(rowRef);
2116|   const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
2117|     missingEvidence.push('The ex-date row has no Adj Close value.');
2118|   }
2119|   if (clusterActions.some((action) => action.cashAmount === undefined)) {
2120|     missingEvidence.push('A cash distribution record is missing its cash amount.');
2121|   }
2122|   if (dropped.length > 0) {
2123|     missingEvidence.push(
2124|       `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
2125|       + `and were dropped before the audit (${dropped.map((entry) => entry.code).join(', ')}); `
2126|       + (reliableCashDropped.length > 0 && unknownTypeDropped.length === 0
2127|         ? 'their amounts are unknown.'
2128|         : reliableCashDropped.length > 0
2129|           ? 'the dropped cash amounts are unknown, and whether the unknown-type rows '
2130|             + 'involve a cash distribution is unknown.'
2131|           : 'whether they involve a cash distribution, and any amount, is unknown.'),
2132|     );
2133|   }
2134|   if (droppedSplits.length > 0) {
2135|     missingEvidence.push(
2136|       `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
2137|       + `and were dropped before the audit (${droppedSplits.map((entry) => entry.code).join(', ')}); `
2138|     const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
2139|     const fieldClean = (field: string): boolean => {
2140|       if (!alignmentProvable) return false;
2141|       const tokenized = detail?.tokenized;
2142|       if (tokenized === undefined) return true;
2143|       const columnIndex = columns.get(field);
2144|       if (columnIndex === undefined) return true;
2145|       if (tokenized.unterminatedFieldIndex !== undefined
2146|         && columnIndex >= tokenized.unterminatedFieldIndex) return false;
2147|       return !tokenized.errors.some((entry) => entry.fieldIndex === columnIndex);
2148|     };
2149|     // Fix-2 N-02: the default symbol fills attribution only when no
2150|     // symbol column is mapped (the same condition under which the formal
2151|     // parser would use it). A mapped-but-empty symbol cell is
2152|     // unattributable, never silently the default symbol's row.
2153|     let symbol: string | undefined;
2154|     let reliableSymbol = false;
2155|     if (columns.has('symbol')) {
2156|       const value = rawValue(cells, 'symbol');
2157|       reliableSymbol = fieldClean('symbol') && value !== undefined;
2158|       symbol = reliableSymbol ? value : undefined;
2159|     } else if (alignmentProvable && options.defaultSymbol?.trim()) {
2160|       symbol = options.defaultSymbol;
2161|       reliableSymbol = true;
2162|     }
2163|     const dateField = schema.role === 'prices' ? 'date'
2164|       : schema.role === 'intraday' ? 'session_date' : 'ex_date';
2165|     const dateValue = rawDate(cells, dateField);
2166|     const reliableDate = fieldClean(dateField) && dateValue !== undefined;
2167|     const actionTypeValue = schema.role === 'actions'
2168|       ? rawValue(cells, 'action_type')?.toLowerCase()
2169|       : undefined;
2170|     // Fix-4 K-06: action_type reliability uses the field's formal
2171|     // validation (membership in ACTION_TYPES), the same standard as
2172|     // calendar validity for dates. An enum-invalid value such as
2173|     // "mistyped" is unreliable attribution, never a known type.
2174|     const reliableActionType = schema.role === 'actions'
2175|       && fieldClean('action_type') && actionTypeValue !== undefined
2176|       && (ACTION_TYPES as readonly string[]).includes(actionTypeValue);
2177|     result.droppedRows.push({
2178| grep: tests/unit/audit: No such file or directory
2179| tests/unit/export.test.ts:82:    expect(Object.keys(parsed)).toEqual([
2180| tests/unit/export.test.ts:94:    expect(Object.keys(summary)).toEqual([
2181| tests/unit/export.test.ts:112:    expect(Object.keys(config)).toEqual([
2182| tests/unit/export.test.ts:140:    expect(Object.keys(finding)).toEqual([
2183| 
2184|   it('Q5 reliable symbol+date outside full window: no over-downgrade, certain wording inside', async () => {
2185|     // Dropped (bad volume) X price row dated 2026-03-02, before the
2186|     // full 5-row pre-window (starts 2026-03-03): must not downgrade.
2187|     const report = await runWorker('q5', [
2188|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-03-02,50,50,50,50,50,abc']) },
2189|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
2190|     ]);
2191|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['CONSISTENT']);
2192| 
2193|     // Same row inside the window: downgrades with certain wording.
2194|     const inside = await runWorker('q5b', [
2195|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(['X,2026-03-11,50,50,50,50,50,abc']) },
2196|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
2197|     ]);
2198|     expect(statuses(inside, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
2199|     const text = JSON.stringify(byCategory(inside, 'SPLIT', 'X')[0]);
2200|     expect(text).toContain('fall in the judged window');
2201|     expect(text).not.toContain('may fall in the judged window');
2202|   });
2203| 
2204| 
2205| exec
2206| /bin/bash -lc "sed -n '530,551p;895,924p;477,507p' src/core/distribution-audit.ts; sed -n '280,333p' evidence/review/repro-r5-coordinator.test.ts; tail -4 evidence/test_logs/T012-perf.txt; grep -nE 'maxAction|export function parseActions' src/{core/types,io/csv}.ts; grep -n 'no record\\|no action\\|absent\\|未提供' 05_code_review/REVIEW_REPORT_R4.md|cut -c1-220" in /home/hatch/workspace/p048-establishment-r5
2207|  succeeded in 0ms:
2208|   const splitActionRefs = intervalSplits.map(rowRef);
2209|   const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
2210|   const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
2211|   const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
2212| 
2213|   // Fix-2 N-13: a split record dropped inside the interval leaves the
2214|   // split factor unknown, so the observed multiplier cannot be stripped
2215|   // and the distribution cannot be judged.
2216|   const splitFactorUnknown = droppedSplits.length > 0;
2217|   if (splitFactorUnknown) mDistribution = undefined;
2218| 
2219|   const theoryBroken = missingAmount || currencyConflict || ordinaryNegative;
2220|   const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
2221|   const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, !theoryBroken);
2222|   const outcome = distributionConclusion(
2223|     computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
2224|     interpretations, config, ordinaryNegative,
2225|   );
2226|   const { code, conditionalNote } = outcome;
2227|   // Fix-2 N-15: dropped price rows inside the interval downgrade the
2228|   // conclusion (CONSISTENT -> INDETERMINATE, CONFIRMED -> SUSPECTED).
2229|   const conclusion = droppedPrices.length > 0
2230|     ? downgradeForDroppedRows(outcome.conclusion)
2231|     : outcome.conclusion;
2232| 
2233|   const priceRefs: RowRef[] = [];
2234|   if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
2235|   if (exRow !== undefined) priceRefs.push(rowRef(exRow));
2236|   const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
2237| 
2238|   // Fix-4 K-03 five-tier record existence for the synthetic group:
2239|       : `cashDividend=${decimalToString(cashDividendAmount)}, `
2240|         + `ordinary=${decimalToString(ordinaryAmount)}, `
2241|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
2242|         + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
2243|         + `unknown=${decimalToString(unknownAmount)}`
2244|         + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
2245|     rowRefs: actionRefs,
2246|     explanation: amountsUnknown
2247|       ? syntheticExplanation
2248|       : (config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
2249|         ? `Cash distribution records declare distributions on ${exDate}; same-day records are merged. `
2250|           + 'The cash_dividend records transcribe a Dividends field that already includes capital '
2251|           + 'gains, so the ordinary amount is derived by subtracting the capital-gain total.'
2252|         : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`)
2253|         + (dropped.length > 0
2254|           ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
2255|           : ''),
2256|   }];
2257|   if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
2258|     supportingEvidence.push({
2259|       formulaId: 'DIST.ADJ_FACTOR',
2260|       observed: decimalToString(mObserved),
2261|     && (cluster.exRow === undefined || date <= cluster.exRow.date);
2262| 
2263|   // Fix-2 N-01: members of one observation interval share one observed
2264|   // multiplier, so they share the dropped-row facts of the whole
2265|   // interval: the cluster's cash-dropped set is the union over its
2266|   // ex-dates (certain attribution) plus unattributable rows scoped by
2267|   // whichever fields are reliable, passed to every member check.
2268|   const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
2269|     const symbol = cluster.groups[0]!.symbol;
2270|     const union: AffectingDroppedRow[] = [];
2271|     const seen = new Set<string>();
2272|     const add = (entry: DroppedRow, certain: boolean) => {
2273|       const key = `${entry.file}\u0000${entry.row}`;
2274|       if (seen.has(key)) return;
2275|       seen.add(key);
2276|       union.push({ entry, certain });
2277|     };
2278|     for (const group of cluster.groups) {
2279|       for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
2280|         add(entry, true);
2281|       }
2282|     }
2283|     for (const entry of unattributable) {
2284|       if (droppedSymbolExcluded(entry, symbol)) continue;
2285|       if (entry.reliableDate && entry.exDate !== undefined
2286|         && !cashDateInInterval(cluster, entry.exDate)) continue;
2287|       add(entry, false);
2288|     }
2289|     return union;
2290|   };
2291|       },
2292|     ]);
2293|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
2294|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
2295|     // Row 3 has an invalid date: it may belong to any interval. The
2296|     // branch-1 text claims every cash record "for 2026-03-10" was
2297|     // dropped and that the references cite those records; citing
2298|     // row 3 under that claim overstates what the input proves.
2299|     const citesRow3 = record.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 3);
2300|     const qualifies = record.explanation.includes('attribution unknown')
2301|       || record.explanation.includes('may also');
2302|     expect(citesRow3 && !qualifies).toBe(false);
2303|   });
2304| 
2305|   it('Q8 mixed coverage row lists must distinguish files when row numbers collide', async () => {
2306|     const priceRows = [PRICE_HEADER];
2307|     for (const s of ['X', 'Y']) {
2308|       priceRows.push(
2309|         `${s},2026-03-03,100,100,100,100,100,1`,
2310|         `${s},2026-03-04,100,100,100,100,100,1`,
2311|         `${s},2026-03-05,100,100,100,100,100,1`,
2312|         `${s},2026-03-06,100,100,100,100,100,1`,
2313|         `${s},2026-03-09,100,100,100,100,100,1`,
2314|         `${s},2026-03-10,50,50,50,50,50,2`,
2315|         `${s},2026-03-11,50,50,50,50,50,2`,
2316|         `${s},2026-03-12,50,50,50,50,50,2`,
2317|         `${s},2026-03-13,50,50,50,50,50,2`,
2318|         `${s},2026-03-16,50,50,50,50,50,2`,
2319|       );
2320|     }
2321|     // Physical line 22: certain dropped price row for X in-window.
2322|     priceRows.push('X,2026-03-10,50,50,50,50,50,notanumber');
2323|     const actionRows = [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1', 'Y,2026-03-10,stock_split,,2,1'];
2324|     for (let i = 0; i < 18; i += 1) actionRows.push(`Z${i},2026-01-05,cash_dividend,1,,`);
2325|     // Physical line 22: possible dropped action row (symbol empty).
2326|     actionRows.push(',2026-03-10,stock_split,,2,1');
2327|     const report = await runWorker('r5q8', [
2328|       { role: 'prices', fileName: 'prices.csv', text: priceRows.join('\n') },
2329|       { role: 'actions', fileName: 'actions.csv', text: actionRows.join('\n') },
2330|     ]);
2331|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
2332|     const droppedEvidence = finding.counterEvidence.find((e) => e.formulaId === 'SPLIT.DROPPED_ROWS')!;
2333|     // Both groups cite "row 22" (different files). The text must
2334|     // keep the two row-22 references distinguishable.
2335|     expect(droppedEvidence.explanation).toContain('fall in the judged window');
2336|     expect(droppedEvidence.explanation).toContain('may fall in the judged window');
2337|     const mentionsFiles = droppedEvidence.explanation.includes('prices:prices.csv')
2338|       || droppedEvidence.explanation.includes('actions:actions.csv');
2339|     expect(mentionsFiles).toBe(true);
2340|   });
2341| });
2342| 
2343| describe('R5 coordinator: rowCount reconciliation', () => {
2344|   it('Q14 usable file with swallowed lines: rowCount == parsed + dropped', () => {
2345| 250000 intraday rows attempt 1: 2938 ms (loadavg 3.24 3.73 4.02)
2346| 250000 intraday rows attempt 2: 4075 ms (loadavg 3.14 3.70 4.00)
2347| 250000 intraday rows attempt 3: 3901 ms (loadavg 3.14 3.70 4.00)
2348| 250000 intraday rows: min 2938 ms of [2938, 4075, 3901] (limit 8000 ms) -> PASS
2349| src/core/types.ts:113:  maxActionRows: 10_000,
2350| src/io/csv.ts:326:  role: 'actions', fields: ACTION_FIELDS, required: REQUIRED_ACTION_FIELDS, maxRows: LIMITS.maxActionRows,
2351| src/io/csv.ts:798:export function parseActionsCsv(text: string, fileName: string, options: SymbolOptions<ActionField> = {}): FileParseResult<CorporateAction> {
2352| src/io/csv.ts:857:export function parseActionsBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<ActionField>): FileParseResult<CorporateAction> {
2353| 
2354| exec
2355| /bin/bash -lc "cat >> /tmp/r5.ts <<EOF
2356| await go(26,u+'\\nX,wrong,cash_dividend,2,,')
2357| await go(27,b+'\\nX,wrong,cash_dividend,2,,')
2358| await go(28,pair(s)+'\\n'+c+'\\n'+c+'\\n,2026-03-10,stock_split,,2,1',p+'bad')
2359| await go(29,ACTION_HEADER+'\\n'+(c+'\\n').repeat(10004))
2360| await go(30,pair(s),p+'\"2','',P.replaceAll('50,50,50,50,50,2','100,100,100,100,100,1'))
2361| await go(31,pair(c)+'\\nY,'+c+'\"2','','',P.replaceAll('50,50,50,50,50,2','100,100,100,100,102,1'))
2362| await go(32,pair(s),p.replace(d,'2026-02-01')+'\"2','',P+'\\n'+[3,4,5,6].map(k=>pair('X,2026-03-0'+k+',100,100,100,100,100,1')).join('\\n'))
2363| await go(33,pair(s),'X,2026-03-10,\"2,3,4,5,6,7,8')
2364| await go(34,'X,2026-03-10,stock_split,,2,1\\nX,2026-03-10,stock_split,,2,\"1')
2365| await go(35,'X,2026-03-10,stock_split,,-2,1\\n,2026-03-10,stock_split,,2,1')
2366| EOF
2367| node_modules/.bin/esbuild /tmp/r5.ts --bundle --platform=node --format=esm --outfile=/tmp/r5.mjs && node /tmp/r5.mjs >/tmp/r5out; grep '"'^[0-9]'"' /tmp/r5out | tail -10
2368| grep -nE 'missingAmount|actionRefs =' src/core/distribution-audit.ts; grep -n 'dataRowCount\\|rows.length\\|header' tests/unit/fix4* |tail -10; sed -n '208,235p' src/worker/audit.worker.ts; grep -n 'record\\|split' src/core/evidence.ts|head -20" in /home/hatch/workspace/p048-establishment-r5
2369|  succeeded in 382ms:
2370| 
2371|   ../../../../tmp/r5.mjs  209.1kb
2372| 
2373| ⚡ Done in 27ms
2374| 26 SPXS SPYS DIXI
2375| 27 SPXS SPYS DIXI
2376| 28 SPXI SPYI DIXI
2377| 29 SPXS SPYS
2378| 30 SPXS SPYC
2379| 31 DIXI DIYI
2380| 32 SPXC SPYC
2381| 33 SPXI SPYI
2382| 34 SPXI SPYS
2383| 35 SPXS SPYS
2384| 388:  const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
2385| 432:  const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
2386| 488:  const theoryBroken = missingAmount || currencyConflict || ordinaryNegative;
2387| 489:  const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
2388| 58:    // 8 fields against the 8-column header; the quote opens in the
2389| 73:    // 9 fields against the 8-column header: the count proof fails
2390| 322:  it('a multi-layer header rejection reports encountered records as unprocessed', () => {
2391| 331:    expect(result.dataRowCount).toBe(2);
2392| 334:  it('a header tokenizer error still counts encountered data records', () => {
2393| 340:    expect(result.dataRowCount).toBe(1);
2394|   ): string | undefined => {
2395|     if (parsed.unavailableCode !== undefined) return parsed.unavailableCode;
2396|     if (validated.rows.length === 0 && parsed.rows.length > 0) {
2397|       return validated.issues.find(
2398|         (issue) => issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS',
2399|       )?.code;
2400|     }
2401|     return undefined;
2402|   };
2403|   const unavailableFiles: AuditInput['unavailableFiles'] = {};
2404|   const pricesUnavailable = unavailableCodeOf(pricesParsed, pricesValidated);
2405|   if (pricesUnavailable !== undefined) unavailableFiles.prices = pricesUnavailable;
2406|   if (actionsFile) {
2407|     const code = unavailableCodeOf(actionsParsed, actionsValidated);
2408|     if (code !== undefined) unavailableFiles.actions = code;
2409|   }
2410|   if (intradayFile) {
2411|     const code = unavailableCodeOf(intradayParsed, intradayValidated);
2412|     if (code !== undefined) unavailableFiles.intraday = code;
2413|   }
2414|   const input: AuditInput = {
2415|     prices: pricesValidated.rows,
2416|     actions: actionsValidated.rows,
2417|     intraday: intradayValidated.rows,
2418|     manifest,
2419|     droppedIntraday: [
2420|       ...intradayParsed.droppedRows,
2421|       ...validationDropped('intraday', intradayParsed.rows, intradayValidated, (row) => ({
2422| 4:import type { SplitEventCheck, SplitHypothesis } from './split-audit';
2423| 25:/** Finding code for a split-like jump with no corporate action record. */
2424| 27:/** Finding code for a recorded split whose observed factor contradicts the record. */
2425| 88:function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
2426| 94:    `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
2427| 100:function splitCheckHypothesisText(check: SplitEventCheck): string {
2428| 106:    ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
2429| 109:    `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `
2430| 114:function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
2431| 119:  // Fix-4 K-02 five-tier record existence: only the 'absent' tier
2432| 120:  // (usable actions file, no split record for the date) supports a
2433| 121:  // definite no-record claim; dropped, unavailable, and unknown
2434| 123:  const recordNote = hypothesis.recordExistence === 'dropped'
2435| 124:    ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
2436| 125:    : hypothesis.recordExistence === 'unknown'
2437| 126:      ? 'with no usable split action record; whether one exists cannot be determined '
2438| 129:        ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
2439| 130:        : 'with no split action record.';
2440| 132:    `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
2441| 134:    + recordNote
2442| 
2443| exec
2444| /bin/bash -lc "python3 - <<'PY'
2445| import json
2446| r=list(map(json.loads,open('/tmp/r5out').readlines()[1::2]))
2447| for n in [26,27,28,29,30,31,34]:
2448|  f=next(f for f in r[n]['findings'] if f['category']==('DISTRIBUTION' if n in [26,27,31] else 'SPLIT'))
2449|  print(n,f['status'],[(e['explanation'],e['rowRefs']) for e in f['supportingEvidence']+f['counterEvidence'] if 'DROP' in e['formulaId'] or 'DIST.ACTION' in e['formulaId']])
2450| print(r[29]['inputManifest'],r[29]['limitations'][-1])
2451| PY
2452| sed -n '427,439p' src/core/distribution-audit.ts; sed -n '545,570p' tests/unit/repro-r4-coordinator*; grep -n 'it(' tests/unit/fix3* | head -5; grep -nE 'EMPTY_FILE|INVALID_UTF8|FILE_TOO_LARGE|INVALID_CSV' src/io/csv.ts; git ls-files '*BOOK*' '*PLAN*'" in /home/hatch/workspace/p048-establishment-r5
2453|  succeeded in 485ms:
2454| 26 INDETERMINATE [('Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation; additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.', [{'file': 'actions:a', 'row': 2}, {'file': 'actions:a', 'row': 3}]), ('2 dropped action row(s) falls in the interval (row 2) and may fall in the interval (attribution unknown) (row 3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.', [{'file': 'actions:a', 'row': 2}, {'file': 'actions:a', 'row': 3}])]
2455| 27 INDETERMINATE [('Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.', [{'file': 'actions:a', 'row': 2}, {'file': 'actions:a', 'row': 3}]), ('2 dropped action row(s) falls in the interval (row 2) and may fall in the interval (attribution unknown) (row 3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.', [{'file': 'actions:a', 'row': 2}, {'file': 'actions:a', 'row': 3}])]
2456| 28 INDETERMINATE [('2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 6), so the window medians were computed from incomplete input.', [{'file': 'prices:p', 'row': 6}, {'file': 'actions:a', 'row': 6}])]
2457| 29 SUSPECTED_ANOMALY []
2458| 30 SUSPECTED_ANOMALY [('1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.', [{'file': 'prices:p', 'row': 6}])]
2459| 31 INDETERMINATE [('Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.', [{'file': 'actions:a', 'row': 2}]), ('1 dropped action row(s) may fall in the interval (attribution unknown) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.', [{'file': 'actions:a', 'row': 4}])]
2460| 34 INDETERMINATE [('1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.', [{'file': 'actions:a', 'row': 3}])]
2461| [{'role': 'prices', 'fileName': 'p', 'byteSize': 178, 'rowCount': 4, 'sha256': '6a23b5f94818a27b5ccd99d787dd6bfef0c54220f59f91e77c0520450cdbf276'}, {'role': 'actions', 'fileName': 'a', 'byteSize': 310242, 'rowCount': 10001, 'sha256': 'df71ce708493cd727d913aa025d524658a3733f0a5c068061bbbc24488329807'}] File actions:a was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.
2462|   const clusterHasUnknown = clusterActions.some(
2463|     (action) => action.actionType === 'unknown_cash_distribution',
2464|   );
2465|   const clusterReturnOfCapital = amountOf(clusterActions, 'return_of_capital');
2466|   const clusterCapitalGain = amountOf(clusterActions, 'capital_gain_distribution');
2467|   const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
2468|     || dropped.length > 0;
2469| 
2470|   const currencies = new Set<string>();
2471|   for (const action of clusterActions) if (action.currency !== undefined) currencies.add(action.currency);
2472|   if (prevRow?.currency !== undefined) currencies.add(prevRow.currency);
2473|   if (exRow?.currency !== undefined) currencies.add(exRow.currency);
2474|   const currencyConflict = currencies.size > 1;
2475|     // Usable mixed file: 2 valid, 1 parse-dropped, 1 blank line.
2476|     const usable = parsePricesCsv([PRICE_HEADER,
2477|       'X,2026-03-09,100,100,100,100,100,1',
2478|       'X,2026-03-10,100,100,100,100,100,abc',
2479|       '',
2480|       'X,2026-03-11,100,100,100,100,100,1'].join('\n'), 'prices.csv');
2481|     expect(usable.dataRowCount).toBe(usable.rows.length + usable.droppedRows.length);
2482| 
2483|     // Whole-file limit rejection (TOO_MANY_ROWS), fix-4 K-07
2484|     // contract (was: rowCount always equals rows + droppedRows):
2485|     // rowCount is the tokenizer-encountered record count, capped at
2486|     // the limit plus one. The reconciliation is parsed + dropped +
2487|     // encountered-but-unprocessed; here every encountered record is
2488|     // unprocessed, so rowCount is the cap itself.
2489|     const many = [PRICE_HEADER];
2490|     for (let i = 0; i < 100005; i += 1) many.push('X,2026-03-09,100,100,100,100,100,1');
2491|     const rejected = parsePricesCsv(many.join('\n'), 'prices.csv');
2492|     expect(rejected.unavailableCode).toBe('TOO_MANY_ROWS');
2493|     expect(rejected.rows).toEqual([]);
2494|     expect(rejected.droppedRows).toEqual([]);
2495|     expect(rejected.dataRowCount).toBe(LIMITS.maxPriceRows + 1);
2496|     const encounteredUnprocessed = rejected.dataRowCount
2497|       - rejected.rows.length - rejected.droppedRows.length;
2498|     expect(encounteredUnprocessed).toBe(LIMITS.maxPriceRows + 1);
2499|     expect(rejected.issues[0]?.message).toContain('counting stopped');
2500|   });
2501| 54:  it('a ragged record marks every attribution field unreliable', () => {
2502| 67:  it('two malformed fields are both unreliable while a clean field stays reliable', () => {
2503| 80:  it('an unterminated quote yields one dropped record per swallowed line', () => {
2504| 111:  it('a malformed session_date downgrades only its own symbol', async () => {
2505| 134:  it('a dropped cash row with reliable symbol but unreliable date stays within its symbol', async () => {
2506| 149: *   separator, or EOF is malformed: the record carries an INVALID_CSV
2507| 236:              code: 'INVALID_CSV', message: 'Trailing quote on quoted field is malformed',
2508| 337:  result.unavailableCode = 'FILE_TOO_LARGE';
2509| 339:    code: 'FILE_TOO_LARGE',
2510| 433:    report('EMPTY_FILE', 'The CSV file is empty.');
2511| 434:    result.unavailableCode = 'EMPTY_FILE';
2512| 441:    report('EMPTY_FILE', 'The CSV file is empty.');
2513| 442:    result.unavailableCode = 'EMPTY_FILE';
2514| 844:      code: 'INVALID_UTF8', severity: 'ERROR', file: fileName,
2515| 847:    result.unavailableCode = 'INVALID_UTF8';
2516| 
2517| codex
2518| 357 项单测复跑全部通过。独立测试发现，窗口内其他日期的被删拆股记录会被写成跳变当日的记录，跨文件同号行也会让确定和可能覆盖的说明无法区分。我会继续核对分配组与整文件拒绝路径。
2519| exec
2520| /bin/bash -lc "sed -n '244,261p;444,474p' src/io/csv.ts; sed -n '76,96p' tests/privacy/perf.spec.ts; sed -n '198,204p' tests/unit/audit.test.ts; sed -n '285,316p' tests/unit/fix4*; grep -nE 'theoreticalMultiplier|function buildInterpretations|export function' src/core/distribution-audit.ts|head -12; grep -nE 'maxFile|LIMIT' src/core/types.ts|head; grep -nE 'sort|keys|serializeReport' src/io/export.ts |head -15; grep -n 'it(' tests/unit/repro-r4-astra*|tail -6; sed -n '57,66p' 05_code_review/FIX4_REPORT.md" in /home/hatch/workspace/p048-establishment-r5
2521|  succeeded in 0ms:
2522|           }
2523|         }
2524|       } else {
2525|         let end = length;
2526|         const comma = text.indexOf(',', index);
2527|         if (comma !== -1 && comma < end) end = comma;
2528|         const lf = text.indexOf('\n', index);
2529|         if (lf !== -1 && lf < end) end = lf;
2530|         const cr = text.indexOf('\r', index);
2531|         if (cr !== -1 && cr < end) end = cr;
2532|         cells.push(text.slice(index, end));
2533|         index = end;
2534|       }
2535| 
2536|       if (index >= length) {
2537|         records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
2538|         return records;
2539|       }
2540|   }
2541|   // Fix-3 M-07 + fix-4 K-07 rowCount contract: counting and per-row
2542|   // processing share one ignorable standard — a record is a pure
2543|   // blank line only when it carries no tokenizer error and every
2544|   // cell is blank. dataRowCount (the manifest rowCount) is the
2545|   // number of data records the tokenizer encountered, pure blank
2546|   // lines excluded, an unterminated record counting once per
2547|   // physical line it spans. For a usable file it reconciles exactly
2548|   // as parsed rows + dropped records. When the file is rejected as
2549|   // a whole, the encountered records were neither parsed nor
2550|   // dropped, so the reconciliation is parsed + dropped +
2551|   // encountered-but-unprocessed; a row-limit rejection caps the
2552|   // encountered count at the limit plus one (counting stops there,
2553|   // and the report limitations state the limit rejection). Files
2554|   // rejected before tokenization (oversized, invalid UTF-8, empty)
2555|   // encountered no data records and report 0.
2556|   const isIgnorable = (record: TokenizedRecord): boolean =>
2557|     record.errors.length === 0 && isBlank(record.cells);
2558|   const countEncountered = (): string[] | undefined => {
2559|     let first: string[] | undefined;
2560|     for (let index = 1; index < records.length; index += 1) {
2561|       const record = records[index]!;
2562|       if (isIgnorable(record)) continue;
2563|       first ??= record.cells;
2564|       result.dataRowCount = Math.min(
2565|         result.dataRowCount + 1 + record.swallowedLines.length,
2566|         schema.maxRows + 1,
2567|       );
2568|       if (result.dataRowCount > schema.maxRows) break;
2569|     }
2570|     return first;
2571| 
2572| async function perfGate(
2573|   page: Page,
2574|   files: Record<string, string>,
2575|   limitMs: number,
2576|   label: string,
2577|   expectation: PerfExpectation,
2578| ): Promise<void> {
2579|   const attempts: number[] = [];
2580|   for (let i = 0; i < 3; i += 1) {
2581|     const elapsed = await timedAttempt(page, files, expectation);
2582|     attempts.push(elapsed);
2583|     appendFileSync(PERF_LOG, `${label} attempt ${i + 1}: ${elapsed} ms (loadavg ${loadAverage()})\n`);
2584|   }
2585|   const best = Math.min(...attempts);
2586|   appendFileSync(
2587|     PERF_LOG,
2588|     `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
2589|   );
2590|   expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
2591|     .toBeLessThanOrEqual(limitMs);
2592|   it('serializes byte-identically for identical input, config, and createdAt', async () => {
2593|     const first = serializeReport(await runFixture('AA-05'));
2594|     const second = serializeReport(await runFixture('AA-05'));
2595|     expect(second).toBe(first);
2596|   });
2597| 
2598|   it('changing createdAt changes only the created_at line', async () => {
2599|     )).toBe(false);
2600|     // K-07: the manifest rowCount is the capped encountered count.
2601|     const entry = report.inputManifest.find((candidate) => candidate.role === 'actions')!;
2602|     expect(entry.rowCount).toBe(LIMITS.maxActionRows + 1);
2603|   });
2604| 
2605|   it('a validation symbol-limit rejection names its file in limitations', async () => {
2606|     const prices = [PRICE_HEADER];
2607|     for (let i = 0; i < 21; i += 1) prices.push(`S${i},2026-03-10,50,50,50,50,50,2`);
2608|     const report = await runWorker('fix4-k04-symbols', [
2609|       { role: 'prices', fileName: 'prices.csv', text: prices.join('\n') },
2610|     ]);
2611|     expect(report.limitations.some(
2612|       (l) => l.includes('File prices:prices.csv was unavailable (TOO_MANY_SYMBOLS)'),
2613|     )).toBe(true);
2614|     expect(report.limitations.some((l) => l.includes('without a named file'))).toBe(false);
2615|     const validation = report.findings.find((f) => f.code === 'TOO_MANY_SYMBOLS')!;
2616|     expect(validation.supportingEvidence[0]?.rowRefs[0]?.file).toBe('prices:prices.csv');
2617|   });
2618| 
2619|   it('ordinary parse errors in a usable file keep the incomplete-parsing limitation', async () => {
2620|     const report = await runWorker('fix4-k04-ordinary', [
2621|       {
2622|         role: 'prices', fileName: 'prices.csv',
2623|         text: [PRICE_HEADER,
2624|           'X,2026-03-10,50,50,50,50,50,2',
2625|           'X,2026-03-11,50,50,50,50,50,abc'].join('\n'),
2626|       },
2627|     ]);
2628|     expect(report.limitations.some(
2629|       (l) => l.includes('prices:prices.csv had parse or validation errors'),
2630|     )).toBe(true);
2631| 45:  theoreticalMultiplier?: Decimal;
2632| 178:function buildInterpretations(
2633| 199:      interpretation.theoreticalMultiplier = product;
2634| 201:    if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
2635| 202:      interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
2636| 213:    const { theoreticalMultiplier } = interpretation;
2637| 214:    if (mObserved === undefined || theoreticalMultiplier === undefined) continue;
2638| 216:      mObserved, theoreticalMultiplier, DISTRIBUTION_MATCH_TOLERANCE_PCT,
2639| 588:    if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
2640| 592:      expected: decimalToString(interpretation.theoreticalMultiplier),
2641| 661:    if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
2642| 666:      expected: decimalToString(interpretation.theoreticalMultiplier),
2643| 110:export const LIMITS = {
2644| 115:  maxFileBytes: 25 * 1024 * 1024,
2645| 12:// findings-CSV renderers below; serializeReport behavior is unchanged.
2646| 80: * snake_case keys in a fixed order, optional keys omitted (never null) when
2647| 84:export function serializeReport(report: AuditReport): string {
2648| 178:  it('validation-dropped split record: hypothesis must not assert no record declares a split', async () => {
2649| 194:  it('unattributable split row: hypothesis must not assert record absence either', async () => {
2650| 211:  it('type-unreliable sole action row: evidence must not claim cash distribution records', async () => {
2651| 229:  it('limitations name the unavailable file and its rejection code', async () => {
2652| 241:  it('certain and possible dropped rows are described separately', async () => {
2653| 268:  it('enum-invalid action_type is not a reliable attribution field', () => {
2654| 既有单测其余 301 项无一改写即全过。
2655| 
2656| ## 5. 与裁定的偏离与实现细化
2657| 
2658| 1. **Q11/Q13 改写范围**：派工简报点名改写 F:80 与 Q10；Q11/Q13 编码同一偏离①（未终止首行前缀可靠性），在 K-01 新契约下原期望（他 symbol CONSISTENT、Y 检查由猜测归属合成）与裁定直接冲突，按「既有单测与裁定冲突时按裁定改写」一并改写，理由逐项记于 §4 与测试内注释。改写方向均为更保守（降级面扩大），无断言弱化。
2659| 2. **K-02/K-03 五档的档位①与③落点**：档位①（可用记录存在）由有记录假设/非合成分配组既有证据承载；档位③（文件整体不可用）在分配侧无检查可承载（actions 不可用时无分配组生成），由拆股假设 unavailable 档 + K-04 limitations 承载。合成分配组只可能出现在可用文件内（被删行来自可用文件），故其档位集合为 ②/⑤ 及混合。
2660| 3. **K-07 已遇计数覆盖面**：裁定字面为「整文件限额拒绝」封顶计数；实现将已遇计数统一到全部整文件拒绝路径（MULTI_LAYER_HEADER、表头结构拒绝、表头 tokenizer 错误含表头引号吞并行），预 tokenize 拒绝（FILE_TOO_LARGE/INVALID_UTF8/EMPTY_FILE）已遇为 0。三种拒绝路径口径由此统一，对账式恒成立。
2661| 4. **K-05 单一确定性集合措辞不变**：分组措辞仅在混合集合时展开行号列表；全确定/全可能集合保持 fix-3 原措辞字符串，既有措辞断言（Q1/Q5/Q8）无一改写。
2662| 5. **e2e 证据噪声隔离**：fix4-2/fix4-3 门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试与门禁日志。
2663| 
2664| 
2665| exec
2666| /bin/bash -lc "sed -n '837,847p;178,200p' src/core/distribution-audit.ts; grep -n 'function tokenize' src/io/csv.ts; sed -n '60,83p' tests/unit/repro-r4-coordinator*; grep -n 'SUSPECTED' src/core/types.ts |head; grep -nE 'no action|not supplied|no record|未提供|无记录' docs/DATA_DICTIONARY.md |cut -c1-300|head; git diff --name-only 5ecfd8f b2f0484 |head -30; sed -n '315,350p' tests/unit/repro-r4-coordinator*" in /home/hatch/workspace/p048-establishment-r5
2667|  succeeded in 54ms:
2668| function buildInterpretations(
2669|   events: readonly EventAmounts[],
2670|   prevClose: Decimal | undefined,
2671|   mObserved: Decimal | undefined,
2672|   theoryComputable = true,
2673| ): DistributionInterpretation[] {
2674|   const interpretations = INTERPRETATION_KINDS.map((kind) => {
2675|     const interpretation: DistributionInterpretation = {
2676|       kind,
2677|       distributionAmount: sumDecimals(events.map((event) => kindAmount(kind, event))),
2678|       matches: false,
2679|     };
2680|     // Fix-2 N-07: a missing amount (or another theory-breaking input)
2681|     // leaves the theoretical multiplier undefined so the cumulative
2682|     // theoretical chain breaks instead of continuing as if the unknown
2683|     // amount were 0.
2684|     if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
2685|       let product = new Decimal(1);
2686|       for (const event of events) {
2687|         product = product.mul(new Decimal(1).minus(kindAmount(kind, event).div(prevClose)));
2688|       }
2689|       interpretation.theoreticalMultiplier = product;
2690|     }
2691|   prices: readonly PriceRow[],
2692|   actions: readonly CorporateAction[],
2693|   config: AuditConfig,
2694|   droppedActions: readonly DroppedRow[] = [],
2695|   droppedPrices: readonly DroppedRow[] = [],
2696|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
2697| ): DistributionCheck[] {
2698|   const pricesBySymbol = new Map<string, PriceRow[]>();
2699|   for (const row of prices) {
2700|     const rows = pricesBySymbol.get(row.symbol) ?? [];
2701|     rows.push(row);
2702| 158:function tokenizeCsv(text: string): TokenizedRecord[] {
2703|   byCategory(report, category, symbol).map((f) => f.status);
2704| 
2705| // Two-symbol split fixture: X and Y both split 2:1 on 2026-03-10
2706| // with full 5-day windows; Z splits on 2026-04-10 (disjoint window).
2707| function splitPrices(extra: string[] = []): string {
2708|   const rows = [PRICE_HEADER];
2709|   for (const s of ['X', 'Y']) {
2710|     rows.push(
2711|       `${s},2026-03-03,100,100,100,100,100,1`,
2712|       `${s},2026-03-04,100,100,100,100,100,1`,
2713|       `${s},2026-03-05,100,100,100,100,100,1`,
2714|       `${s},2026-03-06,100,100,100,100,100,1`,
2715|       `${s},2026-03-09,100,100,100,100,100,1`,
2716|       `${s},2026-03-10,50,50,50,50,50,2`,
2717|       `${s},2026-03-11,50,50,50,50,50,2`,
2718|       `${s},2026-03-12,50,50,50,50,50,2`,
2719|       `${s},2026-03-13,50,50,50,50,50,2`,
2720|       `${s},2026-03-16,50,50,50,50,50,2`,
2721|     );
2722|   }
2723|   rows.push(
2724|     'Z,2026-04-03,100,100,100,100,100,1',
2725|     'Z,2026-04-06,100,100,100,100,100,1',
2726|     'Z,2026-04-07,100,100,100,100,100,1',
2727| 4:  'CONFIRMED_INCONSISTENCY', 'SUSPECTED_ANOMALY', 'CONSISTENT', 'INDETERMINATE',
2728| 00_control/BUILD_LOG.md
2729| 00_control/TASK_INDEX.md
2730| 05_code_review/FIX4_PROGRESS.md
2731| 05_code_review/FIX4_REPORT.md
2732| docs/DATA_DICTIONARY.md
2733| evidence/review/vitest.repro-r4.config.ts
2734| evidence/test_logs/FIX4-2-gates.txt
2735| evidence/test_logs/FIX4-3-gates.txt
2736| src/core/audit.ts
2737| src/core/distribution-audit.ts
2738| src/core/evidence.ts
2739| src/core/session-audit.ts
2740| src/core/split-audit.ts
2741| src/core/types.ts
2742| src/io/csv.ts
2743| src/io/export.ts
2744| src/worker/audit.worker.ts
2745| tests/unit/fix4-regressions.test.ts
2746| tests/unit/repro-r4-astra.test.ts
2747| tests/unit/repro-r4-coordinator.test.ts
2748|   it('Q13 deviation-1 narrowed: early quote makes first record and swallowed tail fully unreliable', async () => {
2749|     // Intraday: a row with an unterminated quote in the timestamp
2750|     // field swallows an X bar. Fix-4 K-01 rewrite (was: the first
2751|     // record's pre-quote symbol/date stay reliable and create a Y
2752|     // session check): the first record has 3 fields against the
2753|     // 9-column header, so its alignment is unprovable and no symbol
2754|     // may be guessed from it. The existing X session downgrades,
2755|     // citing both dropped lines; no Y session check is synthesized
2756|     // from unattributable rows, and no session stays CONSISTENT.
2757|     const intradayText = [INTRA_HEADER,
2758|       'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
2759|       'Y,2026-03-10,"bad',
2760|       'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n');
2761|     const parsed = parseIntradayCsv(intradayText, 'intraday:intraday.csv');
2762|     expect(parsed.droppedRows.map((entry) => entry.row)).toEqual([3, 4]);
2763|     expect(parsed.droppedRows.every(
2764|       (entry) => !entry.reliableSymbol && !entry.reliableDate,
2765|     )).toBe(true);
2766|     const report = await runWorker('q13', [
2767|       {
2768|         role: 'prices', fileName: 'prices.csv',
2769|         text: [PRICE_HEADER,
2770|           'X,2026-03-10,50,50,50,50,50,2',
2771|           'Y,2026-03-10,50,50,50,50,50,2'].join('\n'),
2772|       },
2773|       { role: 'intraday', fileName: 'intraday.csv', text: intradayText },
2774|     ]);
2775|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
2776|     expect(byCategory(report, 'SESSION', 'Y')).toEqual([]);
2777|     expect(byCategory(report, 'SESSION').every((f) => f.status !== 'CONSISTENT')).toBe(true);
2778|     // X session cites both dropped lines (physical lines 3 and 4).
2779|     const refs = byCategory(report, 'SESSION', 'X')[0]!.counterEvidence
2780|       .flatMap((entry) => entry.rowRefs);
2781|     expect(refs).toContainEqual({ file: 'intraday:intraday.csv', row: 3 });
2782|     expect(refs).toContainEqual({ file: 'intraday:intraday.csv', row: 4 });
2783|   });
2784| 
2785| exec
2786| /bin/bash -lc "sed -n '836p' src/core/distribution-audit.ts; head -12 src/io/csv.ts; grep -n 'SPLIT.HYPOTHESIS\\|absent\\|no split' docs/DATA_DICTIONARY.md |cut -c1-250; grep -nE 'adjust|SPLIT|status' src/core/split-audit.ts|tail -14; sed -n '135,152p' src/io/csv.ts; grep -n 'it(' tests/unit/repro-r4-coordinator*|grep -E 'Q(6 |10 |11 )'" in /home/hatch/workspace/p048-establishment-r5
2787|  succeeded in 0ms:
2788| export function checkDistributionEvents(
2789| import Decimal from 'decimal.js';
2790| // No third-party CSV parser: papaparse's bundle carries an XHR-based
2791| // NetworkStreamer, which would put network literals into the shipped
2792| // code (R-26). tokenizeCsv below implements the exact record/quote
2793| // semantics this module relies on.
2794| import {
2795|   ACTION_FIELDS,
2796|   ACTION_TYPES,
2797|   INTRADAY_FIELDS,
2798|   LIMITS,
2799|   PRICE_FIELDS,
2800|   REQUIRED_PRICE_FIELDS,
2801| 105:Column mapping rules (R-22): an absent mapping key auto-matches the standard header name; the empty string `''` is the explicit "do not read this column" sentinel (the import UI's "(none)" choice) — a required field mapped to `''` is a `MISSING
2802| 211:**Split confirmation standard (T013 R-01/R-07; separation condition accepted by fix-2 N-08).** Split windows are isolated by neighboring split ex-dates (and neighboring jump anchors for hypotheses), so adjacent splits never enter each other's med
2803| 248:Split deduplication: a hypothesis anchored on an action record (matched by the record's `{ file, row }`) carries that record's T005 conclusion, and the matching event check is not repeated. Event checks with no anchoring hypothesis — for exampl
2804| 309:Optional finding fields (`code`, `symbol`, `event_date`) render as empty fields when absent. Each evidence column joins its items with ` | `, and each item uses the format `formulaId observed=… expected=… rows=file:row;file:row :: explanation
2805| 591:  'A provider basis change (adjusted vs unadjusted history) can mimic a split ratio.',
2806| 648:  const preStart = Math.max(prevAnchorIndex ?? 0, firstIndex - SPLIT_WINDOW_SIZE);
2807| 649:  const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
2808| 777:    formulaId: 'SPLIT.HYPOTHESIS.PRICE_RATIO',
2809| 788:        formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
2810| 818:  const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
2811| 822:    && SPLIT_TYPES.has(entry.actionType));
2812| 837:      formulaId: 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD',
2813| 847:        formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
2814| 856:        formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
2815| 883:      formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
2816| 895:      formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
2817| 919:      formulaId: 'SPLIT.DROPPED_ROWS',
2818| 1025:      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
2819| 
2820| /**
2821|  * Fix-2 N-11: one tokenizer state machine splits records, extracts
2822|  * cells, and reports each record's physical start line, so record
2823|  * boundaries can never diverge between a scan pass and a parse pass
2824|  * (the old two-pass design rejected whole files with
2825|  * PARSE_STRUCTURE_MISMATCH on malformed trailing quotes).
2826|  *
2827|  * Semantics:
2828|  * - a quote opens a quoted field only at field start (C-02: a quote
2829|  *   inside an unquoted field, e.g. symbol AB"CD, is literal text);
2830|  *   inside quotes `""` is an escaped quote and separators/delimiters
2831|  *   are literal (physical lines still advance);
2832|  * - a closing quote followed by a character other than a delimiter,
2833|  *   separator, or EOF is malformed: the record carries an INVALID_CSV
2834|  *   error, the field continues as unquoted text to the next delimiter,
2835|  *   and the record is dropped with its true start line while later
2836|  *   records parse normally;
2837| 181:  it('Q6 action_type malformed as sole error: split and distribution both downgrade', async () => {
2838| 253:  it('Q10 unterminated first data record swallows the tail; rowCount reconciles', async () => {
2839| 279:  it('Q11 unterminated at tail with no swallowed lines: alignment unprovable, every symbol downgrades', async () => {
2840| 
2841| exec
2842| /bin/bash -lc "sed -n '110,282p' src/io/csv.ts|grep -nE '"'^function|''^const|''^}'"'; sed -n '110,118p' src/core/types.ts; sed -n '371,390p' src/core/distribution-audit.ts; sed -n '56,83p' src/worker/audit.worker.ts; sed -n '913,937p' src/core/split-audit.ts; grep -nE 'rowRefs|coverageText|CoverageText' src/core/session-audit.ts|tail -12" in /home/hatch/workspace/p048-establishment-r5
2843|  succeeded in 0ms:
2844| 8:function primaryTokenizerError(record: TokenizedRecord): TokenizerError {
2845| 11:}
2846| 13:function countPhysicalLines(text: string, from: number, to: number): number {
2847| 25:}
2848| 49:function tokenizeCsv(text: string): TokenizedRecord[] {
2849| 173:}
2850| export const LIMITS = {
2851|   maxSymbols: 20,
2852|   maxPriceRows: 100_000,
2853|   maxActionRows: 10_000,
2854|   maxIntradayRows: 250_000,
2855|   maxFileBytes: 25 * 1024 * 1024,
2856| } as const;
2857| 
2858| // Book §6.2 lists these ratios for hypothesis generation only. Confirmation requires an action record.
2859|   group: DistributionGroup,
2860|   cluster: IntervalCluster,
2861|   splitActions: readonly CorporateAction[],
2862|   droppedAffecting: readonly AffectingDroppedRow[],
2863|   droppedSplitsAffecting: readonly AffectingDroppedRow[],
2864|   droppedPricesAffecting: readonly AffectingDroppedRow[],
2865|   config: AuditConfig,
2866|   pricesUnavailableCode?: string,
2867| ): DistributionCheck {
2868|   const dropped = droppedAffecting.map(({ entry }) => entry);
2869|   const droppedSplits = droppedSplitsAffecting.map(({ entry }) => entry);
2870|   const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
2871|   const { symbol, exDate, actions } = group;
2872|   // Fix-2 N-03: a synthetic group whose cash rows were all dropped has
2873|   // no surviving action rows; its evidence cites the dropped rows
2874|   // instead of an empty reference list.
2875|   const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
2876|   const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
2877|   const { prevRow, exRow } = cluster;
2878|   const intervalExDates = cluster.groups.map((entry) => entry.exDate);
2879|   for (const row of parsed) {
2880|     if (kept.has(row.sourceRow)) continue;
2881|     const issue = validated.issues.find(
2882|       (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
2883|     ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
2884|     dropped.push({
2885|       role,
2886|       file: row.sourceFile,
2887|       row: row.sourceRow,
2888|       code: issue?.code ?? 'VALIDATION_DROPPED',
2889|       symbol: row.symbol,
2890|       // A validation-dropped row parsed cleanly, so its attribution
2891|       // fields are reliable by construction (fix-3 contract).
2892|       reliableSymbol: true,
2893|       reliableDate: true,
2894|       reliableActionType: role === 'actions',
2895|       ...identity(row),
2896|     });
2897|   }
2898|   return dropped;
2899| }
2900| 
2901| function buildTimeline(prices: readonly PriceRow[]): TimelineSeries[] {
2902|   const bySymbol = new Map<string, PriceRow[]>();
2903|   for (const row of prices) {
2904|     const rows = bySymbol.get(row.symbol);
2905|     if (rows) rows.push(row);
2906|     else bySymbol.set(row.symbol, [row]);
2907|   if (config.priceBasis === 'UNKNOWN') {
2908|     missingEvidence.push('The price basis is undeclared.');
2909|   }
2910| 
2911|   if (dropped.length > 0) {
2912|     counterEvidence.push({
2913|       formulaId: 'SPLIT.DROPPED_ROWS',
2914|       observed: droppedEvidenceText(dropped),
2915|       rowRefs: droppedRowRefs,
2916|       explanation:
2917|         `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
2918|         + 'so the window medians were computed from incomplete input.',
2919|     });
2920|     missingEvidence.push(
2921|       `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
2922|       + `and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}); `
2923|       + 'the window input is incomplete.',
2924|     );
2925|   }
2926| 
2927|   return {
2928|     symbol: current.symbol,
2929|     eventDate: current.date,
2930|     firstObservedDate: current.date,
2931|     fromDate: previous.date,
2932| 22:  rowRefs: RowRef[];
2933| 156:    rowRefs: ordered.map(barRef),
2934| 295:      rowRefs: regularOnly.rowRefs,
2935| 322:      rowRefs: allSessions.rowRefs,
2936| 336:      rowRefs: [{ file: daily.sourceFile, row: daily.sourceRow }],
2937| 344:      rowRefs: unknownRowRefs,
2938| 354:      rowRefs: droppedRowRefs,
2939| 370:      rowRefs: droppedPriceRefs,
2940| 391:      rowRefs: [{ file: daily.sourceFile, row: daily.sourceRow }],
2941| 406:      rowRefs: fallbackRefs,
2942| 414:      rowRefs: regularOnly?.rowRefs ?? fallbackRefs,
2943| 
2944| exec
2945| /bin/bash -lc "sed -n '122,282p' src/io/csv.ts >> /tmp/r5.ts
2946| cat >>/tmp/r5.ts <<'EOF'
2947| for(let t of [p+'a\"b',p+'\"a\"\"b','\"X\"z,2026-03-10,\"a\"\"b','\"X,3,4,5',p+'\"2\\nZ,bad']){let k=tokenizeCsv(t)[0];console.log('token',k.fieldCount,k.unterminatedFieldIndex,k.swallowedLines,k.errors.map(e=>e.fieldIndex))}
2948| let no=await runWorker('test',[{role:'prices',fileName:'p',text:P}]);console.log('omit',no.findings[0].counterEvidence[0].explanation)
2949| EOF
2950| cat >>/tmp/r5.ts <<EOF
2951| import {parseActionsCsv,parsePricesBytes} from '"'$PWD/src/io/csv'"'
2952| import {checkDistributionEvents} from '"'$PWD/src/core/distribution-audit'"'
2953| for(let t of [u,b,b+'\\n'+u,c+'\\n'+u,x+'\"mistyped\"z,2,,']){
2954| let a=parseActionsCsv(ACTION_HEADER+'\\n'+t,'a'),k=checkDistributionEvents(parsePricesCsv(P,'p').rows,a.rows,DECLARED,a.droppedRows)[0];console.log('theory',k.amountsUnknown,k.conclusion,k.interpretations.every(f=>f.theoreticalMultiplier===undefined),k.supportingEvidence[0].observed)}
2955| for(let q of [new Uint8Array(0),new Uint8Array([255]),new Uint8Array(26214401),new TextEncoder().encode('\"symbol,date\\na\\nb'),new TextEncoder().encode('bad\\na\\nb')]){let t=parsePricesBytes(q,'p');console.log('count',t.unavailableCode,t.dataRowCount)}
2956| EOF
2957| node_modules/.bin/esbuild /tmp/r5.ts --bundle --platform=node --format=esm --outfile=/tmp/r5.mjs && node /tmp/r5.mjs >/tmp/r5out; tail -16 /tmp/r5out|cut -c1-160; grep -nE 'SUSPECTED|missing' tests/unit/repro-r4-coordinator*|tail -6" in /home/hatch/workspace/p048-establishment-r5
2958|  succeeded in 581ms:
2959| 
2960|   ../../../../tmp/r5.mjs  214.4kb
2961| 
2962| ⚡ Done in 25ms
2963| token 8 undefined [] []
2964| token 8 7 [] [ 7 ]
2965| token 3 2 [] [ 0, 2 ]
2966| token 1 0 [] [ 0 ]
2967| token 8 7 [ 2 ] [ 7 ]
2968| omit No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
2969| theory true INDETERMINATE true amounts unknown (no usable cash distribution record)
2970| theory true INDETERMINATE true amounts unknown (no usable cash distribution record)
2971| theory true INDETERMINATE true amounts unknown (no usable cash distribution record)
2972| theory false INDETERMINATE true cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amoun
2973| theory true INDETERMINATE true amounts unknown (no usable cash distribution record)
2974| count EMPTY_FILE 0
2975| count INVALID_UTF8 0
2976| count FILE_TOO_LARGE 0
2977| count PARSE_UNTERMINATED_QUOTE 2
2978| count MISSING_SYMBOL 2
2979| 140:  it('Q3 ragged missing trailing fields: all attribution unreliable, every window downgrades', async () => {
2980| 429:    expect(text).not.toContain('is missing');
2981| 620:  it('Q23 CONFIRMED distribution downgrades to SUSPECTED (not INDETERMINATE) with dropped price in interval', async () => {
2982| 643:    expect(statuses(dropped, 'DISTRIBUTION', 'X')).toEqual(['SUSPECTED_ANOMALY']);
2983| 
2984| exec
2985| /bin/bash -lc "python3 - <<'PY'
2986| import json
2987| r=list(map(json.loads,open('/tmp/r5out').readlines()[1:72:2]))
2988| for n in [0,1,2,3,4,5,6,7,8,12,13,19,20,22,23,24,25,30,31,32,33,34]:
2989|  print(n,end=' ')
2990|  for f in r[n]['findings']:
2991|   if f['category']"'!=('"'SESSION' if 22<=n<=25 else 'DISTRIBUTION' if n==31 else 'SPLIT'):continue
2992|   print(f['symbol'],f['status'][:3],[(e['rowRefs'],'may' in e['explanation'])for e in f['counterEvidence'] if 'DROP' in e['formulaId']],end=' ')
2993|  print()
2994| PY
2995| grep -n 'function\\|rowRefs' src/core/evidence.ts|tail -13; grep -n 'it(' tests/unit/repro-r4-astra*|head -6; grep -n 'downgradeForDroppedRows\\|windowCoverageText' src/core/{split,session}-audit.ts; sed -n '437,455p;459,473p' tests/unit/repro-r4-coordinator*" in /home/hatch/workspace/p048-establishment-r5
2996|  succeeded in 7ms:
2997| 0 X IND [([{'file': 'prices:p', 'row': 6}], False)] Y CON [] 
2998| 1 X IND [([{'file': 'prices:p', 'row': 6}], True)] Y IND [([{'file': 'prices:p', 'row': 6}], True)] 
2999| 2 X IND [([{'file': 'prices:p', 'row': 6}], True)] Y IND [([{'file': 'prices:p', 'row': 6}], True)] 
3000| 3 X IND [([{'file': 'prices:p', 'row': 6}], True)] Y IND [([{'file': 'prices:p', 'row': 6}], True)] 
3001| 4 X IND [([{'file': 'prices:p', 'row': 6}], True)] Y IND [([{'file': 'prices:p', 'row': 6}], True)] 
3002| 5 X IND [([{'file': 'prices:p', 'row': 6}, {'file': 'prices:p', 'row': 7}], True)] Y IND [([{'file': 'prices:p', 'row': 7}], True)] 
3003| 6 X IND [([{'file': 'prices:p', 'row': 6}], False)] Y CON [] 
3004| 7 X IND [([{'file': 'prices:p', 'row': 6}], False)] Y CON [] 
3005| 8 X IND [([{'file': 'prices:p', 'row': 6}], True)] Y IND [([{'file': 'prices:p', 'row': 6}], True)] 
3006| 12 X SUS [([{'file': 'actions:a', 'row': 2}], False), ([{'file': 'actions:a', 'row': 2}], False)] Y SUS [] 
3007| 13 X SUS [([{'file': 'actions:a', 'row': 2}], False)] Y SUS [] 
3008| 19 X SUS [([{'file': 'actions:a', 'row': 2}], False), ([{'file': 'actions:a', 'row': 2}], False)] Y SUS [] 
3009| 20 X SUS [([{'file': 'actions:a', 'row': 2}], True)] Y SUS [([{'file': 'actions:a', 'row': 2}], True)] 
3010| 22 X IND [([{'file': 'intraday:i', 'row': 4}], False)] Y CON [] 
3011| 23 X IND [([{'file': 'intraday:i', 'row': 4}], True)] Y IND [([{'file': 'intraday:i', 'row': 4}], True)] 
3012| 24 X IND [([{'file': 'intraday:i', 'row': 4}], True)] Y IND [([{'file': 'intraday:i', 'row': 4}], True)] 
3013| 25 X IND [([{'file': 'intraday:i', 'row': 4}, {'file': 'intraday:i', 'row': 5}], True)] Y IND [([{'file': 'intraday:i', 'row': 5}], True)] 
3014| 30 X SUS [([{'file': 'prices:p', 'row': 6}], False)] Y CON [] 
3015| 31 X IND [([{'file': 'actions:a', 'row': 4}], True)] Y IND [([{'file': 'actions:a', 'row': 4}], True)] 
3016| 32 X CON [] Y CON [] 
3017| 33 X IND [([{'file': 'prices:p', 'row': 6}], True)] Y IND [([{'file': 'prices:p', 'row': 6}], True)] 
3018| 34 X IND [([{'file': 'actions:a', 'row': 3}], False)] Y SUS [] 
3019| 149:export function splitFindingDrafts(
3020| 252:function distributionHypothesisText(check: DistributionCheck): string {
3021| 279:export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
3022| 311:function sessionHypothesisText(check: SessionCheck): string {
3023| 337:export function sessionFindingDrafts(checks: readonly SessionCheck[]): FindingDraft[] {
3024| 339:    const fallbackRefs = check.regularOnly?.rowRefs
3025| 340:      ?? check.allSessions?.rowRefs
3026| 377:function lookupIssueRow(
3027| 396:function anchorIssue(issue: ValidationIssue, input: AuditInput): IssueAnchor {
3028| 482:export function validationStatusForIssue(issue: ValidationIssue): AuditStatus {
3029| 489:export function validationFindingDrafts(
3030| 511:        rowRefs: [anchor.ref],
3031| 517:        rowRefs: [anchor.ref],
3032| 83:  it('A: extra leading cell + unterminated last field must downgrade both symbols (split + session)', async () => {
3033| 102:  it('B: same row must downgrade CONFIRMED to SUSPECTED for both symbols', async () => {
3034| 111:  it('C: misaligned cash row + unterminated tail must downgrade X distribution', async () => {
3035| 133:  it('D: misaligned action_type must not be trusted as known cash', async () => {
3036| 150:  it('E: misaligned intraday row + unterminated tail must downgrade X session', async () => {
3037| 163:  it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
3038| src/core/split-audit.ts:190:export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
3039| src/core/split-audit.ts:273:function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
3040| src/core/split-audit.ts:401:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
3041| src/core/split-audit.ts:415:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
3042| src/core/split-audit.ts:444:    conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
3043| src/core/split-audit.ts:923:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
3044| src/core/split-audit.ts:927:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
3045| src/core/split-audit.ts:953:    conclusion: downgradeForDroppedRows(
3046|     const request: WorkerRequest = {
3047|       type: 'AUDIT',
3048|       requestId: 'q18',
3049|       config: DECLARED,
3050|       files: [
3051|         { role: 'prices', fileName: 'prices.csv', bytes: badBytes },
3052|         { role: 'actions', fileName: 'actions.csv', bytes: bytes([ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n')) },
3053|         { role: 'intraday', fileName: 'intraday.csv', bytes: bytes([INTRA_HEADER, 'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n')) },
3054|       ],
3055|     };
3056|     await handleAuditRequest(request, (r) => responses.push(r));
3057|     const result = responses.find((r) => r.type === 'RESULT');
3058|     if (!result || result.type !== 'RESULT') throw new Error('expected RESULT');
3059|     const report = result.report;
3060|     expect(validateAuditReportShape(report)).toEqual([]);
3061|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
3062|     expect(JSON.stringify(byCategory(report, 'DISTRIBUTION', 'X')[0])).toContain('INVALID_UTF8');
3063|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
3064|     expect(JSON.stringify(byCategory(report, 'SESSION', 'X')[0])).toContain('INVALID_UTF8');
3065|   it('Q19 intraday header error: no session checks synthesized, file fact carried by validation + limitations', async () => {
3066|     const report = await runWorker('q19', [
3067|       { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
3068|       {
3069|         role: 'intraday', fileName: 'intraday.csv',
3070|         text: ['symbol,session_date,session,open,high,low,close,volume',
3071|           'X,2026-03-10,regular,50,50,50,50,2'].join('\n'),
3072|       },
3073|     ]);
3074|     expect(validateAuditReportShape(report)).toEqual([]);
3075|     expect(byCategory(report, 'SESSION').length).toBe(0);
3076|     expect(byCategory(report, 'VALIDATION').length).toBeGreaterThan(0);
3077|     expect(report.limitations.some((l) => l.includes('intraday.csv'))).toBe(true);
3078|   });
3079| });
3080| 
3081| exec
3082| /bin/bash -lc "node_modules/.bin/vitest run --no-cache tests/unit/repro-r4-{astra,coordinator}.test.ts tests/unit/fix4-regressions.test.ts --reporter=verbose >/tmp/r5target; grep -c 'repro-r4-astra.test.ts' /tmp/r5target; tail -9 /tmp/r5target; sed -n '396,423p' src/core/evidence.ts; sed -n '102,112p' tests/unit/repro-r4-astra*; grep -nE 'manifest|key order' tests/unit/*test.ts|grep -Ei 'it\\(|expect\\(.*Manifest'|head -12; grep -n 'SUSPECTED\\|downgrade' src/core/session-audit.ts|head" in /home/hatch/workspace/p048-establishment-r5
3083|  succeeded in 3467ms:
3084| 12
3085|  ✓ tests/unit/repro-r4-coordinator.test.ts > R4 additional probes: file-unavailable split events and rowCount reconciliation > Q26 dropped split-typed action, symbol unreliable + date reliable: distribution and split both downgrade 66ms
3086|  ✓ tests/unit/repro-r4-coordinator.test.ts > R4 additional probes: file-unavailable split events and rowCount reconciliation > Q27 dropped intraday row, date reliable + symbol unreliable: cross-symbol same-date downgrade only 7ms
3087|  ✓ tests/unit/repro-r4-coordinator.test.ts > R4 regression: downgrade direction preserved under M-09 cumulative break > Q23 CONFIRMED distribution downgrades to SUSPECTED (not INDETERMINATE) with dropped price in interval 3ms
3088| 
3089|  Test Files  3 passed (3)
3090|       Tests  56 passed (56)
3091|    Start at  05:45:21
3092|    Duration  2.29s (tests 72%, import 14%, transform 13%, worker 1%)
3093| 
3094| function anchorIssue(issue: ValidationIssue, input: AuditInput): IssueAnchor {
3095|   if (issue.file !== undefined && issue.row !== undefined) {
3096|     const located = lookupIssueRow(input, issue.file, issue.row);
3097|     return {
3098|       ref: { file: issue.file, row: issue.row },
3099|       note: 'The issue was reported against this source row.',
3100|       symbol: located?.symbol,
3101|       eventDate: located?.eventDate,
3102|     };
3103|   }
3104|   if (issue.file !== undefined) {
3105|     return {
3106|       ref: { file: issue.file, row: 1 },
3107|       note: 'This is a file-level issue, so the reference points at the header row (row 1) of the file.',
3108|     };
3109|   }
3110|   const manifestEntry = input.manifest.find((entry) => entry.role === 'prices') ?? input.manifest[0];
3111|   // Fix-2 N-05: RowRef.file is the file identity `${role}:${fileName}`;
3112|   // the manifest stores the original name, so rebuild the identity.
3113|   const file = manifestEntry !== undefined
3114|     ? `${manifestEntry.role}:${manifestEntry.fileName}`
3115|     : input.prices[0]?.sourceFile ?? 'prices:prices.csv';
3116|   return {
3117|     ref: { file, row: 1 },
3118|     note:
3119|       'The issue named no source file or row, so the reference points at the header row (row 1) '
3120|       + `of ${file}; no data row is asserted.`,
3121|   };
3122|   it('B: same row must downgrade CONFIRMED to SUSPECTED for both symbols', async () => {
3123|     const report = await runWorker('k01b', [
3124|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(100, ['Y,X,2026-03-10,50,50,50,50,50,"2']) },
3125|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
3126|     ]);
3127|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['SUSPECTED_ANOMALY']);
3128|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['SUSPECTED_ANOMALY']);
3129|   });
3130| 
3131|   it('C: misaligned cash row + unterminated tail must downgrade X distribution', async () => {
3132|     const report = await runWorker('k01c', [
3133| tests/unit/audit.test.ts:273:  it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
3134| tests/unit/export.test.ts:55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
3135| tests/unit/export.test.ts:103:    expect(manifest[0]).toEqual({
3136| tests/unit/repro-r11-r12-r14-traceability.test.ts:45:  it('every row ref resolves to exactly one manifest hash', async () => {
3137| tests/unit/repro-r2-status.test.ts:108:  it('every RowRef resolves to exactly one manifest entry when a literal name equals an identity', async () => {
3138| tests/unit/repro-r3-coordinator.test.ts:422:  it('every RowRef resolves to exactly one manifest entry', async () => {
3139| tests/unit/repro-r4-coordinator.test.ts:544:  it('Q25 manifest rowCount reconciles with parsed + dropped records (usable and rejected files)', async () => {
3140| 111: * timestamp cannot be parsed, so callers downgrade instead of guessing.
3141| 126: * timestamp cannot be parsed, so callers downgrade instead of guessing.
3142| 264:    conclusion = 'SUSPECTED_ANOMALY';
3143| 265:    code = 'SESSION_CONTAMINATION_SUSPECTED';
3144| 267:    conclusion = 'SUSPECTED_ANOMALY';
3145| 268:    code = 'SESSION_CONTAMINATION_SUSPECTED';
3146| 276:  // be confirmed (SUSPECTED_ANOMALY); SUSPECTED outcomes are unchanged.
3147| 281:    conclusion = 'SUSPECTED_ANOMALY';
3148| 325:    (code === 'SESSION_CONTAMINATION_SUSPECTED' ? counterEvidence : supportingEvidence).push(evidence);
3149| 
3150| exec
3151| /bin/bash -lc "cat >>/tmp/r5.ts <<'EOF'
3152| for(let [role,text] of [['intraday','symbol,session_date,session,open,high,low,close,volume\\nX,2026-03-10,regular,50,50,50,50,2'],['prices',PRICE_HEADER+'\\n'+Array.from({length:21},(_,j)=>'A'+j+p.slice(1)+'2').join('\\n')],['actions',ACTION_HEADER+'\\n'+(c+'\\n').repeat(10004)]]){
3153| let r=await runWorker('t',[...role==='prices'?[]:[{role:'prices',fileName:'p',text:P}],{role,fileName:'f',text}]);console.log('lim',r.limitations.slice(-1),r.findings.filter(f=>f.category==='VALIDATION')[0].supportingEvidence[0].rowRefs)}
3154| EOF
3155| node_modules/.bin/esbuild /tmp/r5.ts --bundle --platform=node --format=esm --outfile=/tmp/r5.mjs && node /tmp/r5.mjs >/tmp/r5out; tail -9 /tmp/r5out; grep -n 'it(' tests/unit/repro-r4-astra*|sed -n '5,6p'; sed -n '191,211p;289,302p' tests/unit/repro-r4-coordinator*; grep -n 'maxRows\\|headerRecord' src/io/csv.ts|head -10" in /home/hatch/workspace/p048-establishment-r5
3156|  succeeded in 417ms:
3157| 
3158|   ../../../../tmp/r5.mjs  215.0kb
3159| 
3160| ⚡ Done in 25ms
3161| lim [
3162|   'File intraday:f was unavailable (MISSING_REQUIRED_COLUMN); no usable rows could be read from it, so checks depending on it are indeterminate.'
3163| ] [ { file: 'intraday:f', row: 1 } ]
3164| lim [
3165|   'File prices:f was unavailable (TOO_MANY_SYMBOLS); no usable rows could be read from it, so checks depending on it are indeterminate.'
3166| ] [ { file: 'prices:f', row: 1 } ]
3167| lim [
3168|   'File actions:f was unavailable (TOO_MANY_ROWS); no usable rows could be read from it, so checks depending on it are indeterminate. The manifest rowCount counts encountered data records only up to the row limit plus one (limit rejection).'
3169| ] [ { file: 'actions:f', row: 1 } ]
3170| 150:  it('E: misaligned intraday row + unterminated tail must downgrade X session', async () => {
3171| 163:  it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
3172|           'X,2026-03-10,stock_split,,2,1',
3173|           'X,2026-03-10,"cash_"dividend,2,,'].join('\n'),
3174|       },
3175|     ]);
3176|     // Recovered type cash_dividend is a guess: possibly a split and
3177|     // possibly cash, so neither check may stay CONSISTENT. Fix-4
3178|     // strengthening: exact statuses plus the dropped row citation.
3179|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
3180|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
3181|     const refs = byCategory(report, 'SPLIT', 'X')[0]!.counterEvidence
3182|       .flatMap((entry) => entry.rowRefs);
3183|     expect(refs).toContainEqual({ file: 'actions:actions.csv', row: 3 });
3184|   });
3185| });
3186| 
3187| describe('R4 matrix: distribution interval scoping', () => {
3188|   const distPrices = [PRICE_HEADER,
3189|     'X,2026-03-09,100,100,100,100,100,1',
3190|     'X,2026-03-10,100,100,100,100,102,1'].join('\n');
3191|   const distActions = (extra: string[]) => [ACTION_HEADER,
3192|     'X,2026-03-10,cash_dividend,2,,', ...extra].join('\n');
3193|       },
3194|     ]);
3195|     // Fix-4 K-01 rewrite (was: symbol/date reliable, Y and Z stay
3196|     // CONSISTENT): the dropped record has 3 fields against the
3197|     // 6-column header, so its alignment is unprovable — the X and
3198|     // 2026-03-10 cells could be shifted text. Attribution unknown
3199|     // reaches every split window; no symbol may stay CONSISTENT.
3200|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
3201|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
3202|     expect(statuses(report, 'SPLIT', 'Z')).toEqual(['INDETERMINATE']);
3203|     expect(JSON.stringify(byCategory(report, 'SPLIT', 'Y')[0]))
3204|       .toContain('may fall in the judged window');
3205|   });
3206| 
3207| 319:  maxRows: number;
3208| 323:  role: 'prices', fields: PRICE_FIELDS, required: REQUIRED_PRICE_FIELDS, maxRows: LIMITS.maxPriceRows,
3209| 326:  role: 'actions', fields: ACTION_FIELDS, required: REQUIRED_ACTION_FIELDS, maxRows: LIMITS.maxActionRows,
3210| 329:  role: 'intraday', fields: INTRADAY_FIELDS, required: REQUIRED_INTRADAY_FIELDS, maxRows: LIMITS.maxIntradayRows,
3211| 439:  const [headerRecord] = records;
3212| 440:  if (!headerRecord) {
3213| 470:        schema.maxRows + 1,
3214| 472:      if (result.dataRowCount > schema.maxRows) break;
3215| 476:  if (headerRecord.errors.length > 0) {
3216| 477:    const primary = primaryTokenizerError(headerRecord);
3217| 
3218| codex
3219| # P048 ActionAudit — T013 Round 5 定向复审报告
3220| 
3221| **被审提交** `b2f0484`，分支 `p048-r5`  
3222| **复审结论** **NO-GO，暂不进入发布冻结。**
3223| 
3224| 本轮确认 K-01 的对齐可证性修复有效，R4 遗留的五条 PARTIALLY_FIXED 均可关闭。五档证据与逐行措辞仍存在直接反例，另有整文件拒绝计数的交叉遗漏。
3225| 
3226| | 指标 | 本轮结果 |
3227| |---|---:|
3228| | 逐条裁定 FIXED | 8 |
3229| | PARTIALLY_FIXED | 4 |
3230| | NOT_FIXED | 0 |
3231| | P0 | 0 |
3232| | P1 | 3 |
3233| | P2 | 1 |
3234| | P3 | 1 |
3235| | 全量单测 | 357/357 PASS |
3236| | repro-r4 迁移集 | 40/40 PASS |
3237| | fix4-regressions | 16/16 PASS |
3238| | AA-01–AA-08 错误 CONFIRMED | 0 |
3239| 
3240| **审查边界说明**
3241| 
3242| - 已核对当前 HEAD、R4 报告、FIX4_REPORT、BUILD_LOG 末两节、数据字典、当前实现及测试。仓库中未找到 `PROJECT_BOOK` 和 `IMPLEMENTATION_PLAN` 原文，因此下文规格章节引用沿用 R4 报告的章节映射及本次请求所述冻结契约，无法独立核验两份原文的完整上下文。
3243| - 仓库存在未跟踪的 Round 5 协调员探针及相关输出。我参考了其中的测试构造，并使用仓库外独立行为测试复核相关反例。没有把其已有运行结果当作本轮实测结果。
3244| - 未修改仓库源码、测试或规格。独立测试在 `/tmp` 中构造，通过当前源码的 `handleAuditRequest`、解析函数和分配检查函数运行。
3245| - 当前源码 `src/core/types.ts:4` 使用 `SUSPECTED_ANOMALY`。下文以 **S** 表示此状态，对应请求中的 SUSPECTED_INCONSISTENCY，避免混淆实际枚举值。
3246| 
3247| ---
3248| 
3249| ## 1. 逐条裁定表
3250| 
3251| 为便于定位，下表使用以下测试文件简称，均位于 `tests/unit/`。
3252| 
3253| | 简称 | 文件 |
3254| |---|---|
3255| | A | `repro-r4-astra.test.ts` |
3256| | Q | `repro-r4-coordinator.test.ts` |
3257| | F3 | `fix3-regressions.test.ts` |
3258| | F4 | `fix4-regressions.test.ts` |
3259| 
3260| ### 1.1 K-01–K-07
3261| 
3262| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
3263| |---|---|---|---|---|
3264| | K-01 | **FIXED** | `src/io/csv.ts:183–226,259–276,569–579,643–659` | A:83–177，A–F 六变体；F4:57、72、86，`an unterminated quote in the last column keeps prefix reliability` 等。强断言 | 字段数相等成为记录级前置条件，未终止字段位置成为字段级条件。正反例均通过 |
3265| | K-02 | **PARTIALLY_FIXED** | `src/core/split-audit.ts:803–827,835–879`；`src/core/evidence.ts:114–134` | A:178、194；F4:116、129、140；Q:412 Q17。覆盖正向措辞及否定断言，缺跨日期测试 | 五档基本实现，但窗口覆盖被用作事件当日记录存在性的证明；另有未提供 actions 文件的档位问题。见 L-01、L-05 |
3266| | K-03 | **PARTIALLY_FIXED** | `src/core/distribution-audit.ts:380–388,432–433,488–490,511–545,739–750,811`；`src/core/evidence.ts:269` | A:211；F4:149、164、246。检查未知金额和现金身份，缺归属不明现金混合反例 | 单行与同日混合正确；可靠现金类型、日期却不可靠的行仍可能被用来证明特定日期存在现金记录。见 L-02 |
3267| | K-04 | **FIXED** | `src/worker/audit.worker.ts:158–178,205–227`；`src/core/audit.ts:117–145`；`src/core/evidence.ts:396–411` | A:229；F4:270、291、305；Q17–Q19、Q24。检查文件身份、拒绝码、普通解析错误隔离 | 三角色文件整体拒绝均能生成独立 limitation，验证段限额问题具有正确文件锚点 |
3268| | K-05 | **PARTIALLY_FIXED** | `src/core/types.ts:295–320`；`src/core/split-audit.ts:273–278,401–415,919–928` | A:241；F4:184、220。明确检查混合措辞，但行号均可区分 | 同文件不同物理行正确；跨文件相同行号会丢失确定性与具体 RowRef 的对应关系。见 L-03 |
3269| | K-06 | **FIXED** | `src/io/csv.ts:598–621,802–806`；`src/core/split-audit.ts:247–258`；`src/core/distribution-audit.ts:869–880` | A:268 `enum-invalid action_type is not a reliable attribution field`；F4:246 `a mistyped action_type downgrades as unknown type, never as known cash` | 枚举成员资格已纳入可靠性判定，解析层和传播层均有行为断言 |
3270| | K-07 | **PARTIALLY_FIXED** | `src/io/csv.ts:444–506`；`src/core/audit.ts:123–130`；`src/worker/audit.worker.ts:182–195` | Q:544 Q25；F4:270、322、334。正常、普通表头拒绝及限额拒绝均有精确计数断言 | 表头拒绝和超限同现时，计数被静默截断，拒绝码与 limitations 未披露封顶。见 L-04 |
3271| 
3272| ### 1.2 R4 五条残余
3273| 
3274| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
3275| |---|---|---|---|---|
3276| | M-08 | **FIXED** | `src/io/csv.ts:569–579,643–651` | Q3、Q4；A:83–177 A–F；F4:72。验证缺列、多列及引号组合 | 普通 ragged 与未终止 ragged 采用统一计数条件 |
3277| | R-04 | **FIXED** | `src/io/csv.ts:643–645`；`src/core/session-audit.ts:274–281,548–580` | A:150 E；Q13、Q16、Q27；F4:220。状态、物理行和日期作用域均有覆盖 | 错位 intraday 行及被吞行能够到达已有 session，未复现误 CONSISTENT |
````

