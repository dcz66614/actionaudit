## evidence/review/astra_output_round13.txt (part 2/2)
SHA-256: f49f75dbccd1364a94dfa081c9f9a53befb8b908f8fa4963ea10af0c087be4de
Bytes: 174891
Lines: 2636
Part: 2/2, lines 1500-2636

````text
1500| SUSPECTED_ANOMALY X close moved by a close ratio of 0.909 on 2026-03-10 and by a further split-like ratio of 4.4004400440044004400440044 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1501|  × evidence/review/r13.test.ts > merged 0.65 89ms
1502|  × evidence/review/r13.test.ts > single 0.65 30ms
1503| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 and by a further split-like ratio of 2 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1504| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10, a window-median ratio of 2 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
1505| SUSPECTED_ANOMALY X close moved by a split-like ratio of 1.84 on 2026-03-10 and by a further split-like ratio of 2.173913043478260869565217391 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1506| SUSPECTED_ANOMALY X close moved by a split-like ratio of 1.84 on 2026-03-10, a window-median ratio of 1.84 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
1507| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2.16 on 2026-03-10 and by a further split-like ratio of 1.851851851851851851851851852 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1508| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2.16 on 2026-03-10, a window-median ratio of 2.16 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
1509| ⎯⎯⎯⎯⎯⎯ Failed Tests 10 ⎯⎯⎯⎯⎯⎯⎯
1510| AssertionError: expected true to be false // Object.is equality
1511|       Tests  10 failed | 20 passed (30)
1512| 
1513|  succeeded in 35785ms:
1514| fixtures=0
1515| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
1516| verify:fixtures OK (all checks passed)
1517| unit=0
1518| 
1519| 
1520|  Test Files  58 passed (58)
1521|       Tests  684 passed (684)
1522|    Start at  10:12:48
1523|    Duration  34.26s (tests 83%, import 14%, worker 2%, transform 1%)
1524| 
1525|     Isolate  58 workers spawned · ~665ms startup each (spawn + environment, per file)
1526|              at least ~12.20s faster with isolate: false — reuses workers across files instead of one per file
1527| 
1528| 
1529| codex
1530| The probes reproduced out-of-tolerance labels in both single and merged findings. The date-boundary cases passed. I’ll now check whether the missing window dates affect attribution and whether the zero-volume cases conflict with the report wording.
1531| exec
1532| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; sed -n '200,264p' src/core/evidence.ts; sed -n '1049,1087p' src/core/split-audit.ts; grep -A10 'stdout.*volume' /tmp/probe13; grep -n 'AA-0\\|exact' tests/unit/*fixture*|head -15; grep -n 'zero\\|volume' tests/unit/fix10-regressions.test.ts|tail -14; git status --short; ls ~/workspace/verify/p048/ 2>/dev/null|head" in /home/hatch/workspace/p048-establishment-r13
1533|  succeeded in 0ms:
1534|  * a hypothesis anchored on an action record carries that record's T005
1535|  * conclusion (the matching event check is not repeated), event checks with
1536|  * no anchoring hypothesis stand alone, and record-less hypotheses are
1537|  * capped by their T006 conclusion.
1538|  */
1539| export function splitFindingDrafts(
1540|   hypotheses: readonly SplitHypothesis[],
1541|   checks: readonly SplitEventCheck[],
1542| ): FindingDraft[] {
1543|   const drafts: FindingDraft[] = [];
1544|   const anchoredRefs = new Set<string>();
1545| 
1546|   for (const hypothesis of hypotheses) {
1547|     if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
1548|     const key = refKey(hypothesis.actionRef);
1549|     if (anchoredRefs.has(key)) continue;
1550|     anchoredRefs.add(key);
1551|     const fallbackRefs = [hypothesis.actionRef];
1552|     drafts.push({
1553|       category: 'SPLIT',
1554|       code: splitCode(hypothesis.conclusion),
1555|       status: hypothesis.conclusion,
1556|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
1557|       symbol: hypothesis.symbol,
1558|       eventDate: hypothesis.eventDate,
1559|       hypothesis: splitRecordHypothesisText(hypothesis),
1560|       supportingEvidence: ensureEvidence(
1561|         hypothesis.supportingEvidence, fallbackRefs,
1562|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
1563|       ),
1564|       counterEvidence: ensureEvidence(
1565|         hypothesis.counterEvidence, fallbackRefs,
1566|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
1567|       ),
1568|       alternatives: ensureStrings(
1569|         hypothesis.alternatives,
1570|         'Market price movement during the window can affect the median ratios.',
1571|       ),
1572|       missingEvidence: ensureStrings(
1573|         hypothesis.missingEvidence,
1574|         splitWindowCompletenessText(hypothesis.commonCurrencyBasisAssumed),
1575|       ),
1576|     });
1577|   }
1578| 
1579|   for (const check of checks) {
1580|     if (anchoredRefs.has(refKey(check.actionRef))) continue;
1581|     const fallbackRefs = [check.actionRef];
1582|     drafts.push({
1583|       category: 'SPLIT',
1584|       code: splitCode(check.conclusion),
1585|       status: check.conclusion,
1586|       severity: severityForStatus(check.conclusion, 'SPLIT'),
1587|       symbol: check.symbol,
1588|       eventDate: check.exDate,
1589|       hypothesis: splitCheckHypothesisText(check),
1590|       supportingEvidence: ensureEvidence(
1591|         check.supportingEvidence, fallbackRefs,
1592|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
1593|       ),
1594|       counterEvidence: ensureEvidence(
1595|         check.counterEvidence, fallbackRefs,
1596|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
1597|       ),
1598|       alternatives: ensureStrings(
1599|     explanation:
1600|       'The window-median price ratio is within tolerance of the candidate split ratio; '
1601|       + 'a price ratio alone can never confirm a split.',
1602|   }] : [];
1603|   const isMerged = cluster.length > 1;
1604|   if (priceCurrencyBasisProven) {
1605|     for (const anchor of cluster) {
1606|       const previousRow = rows[anchor.index - 1]!;
1607|       const anchorRow = rows[anchor.index]!;
1608|       const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
1609|       const gapRows = [...definite, ...possible];
1610|       if (!isMerged && gapRows.length === 0) continue;
1611| 
1612|       const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
1613|       let explanation = gapRows.length > 0
1614|         ? `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`
1615|         : `Single-day close ratio into ${anchorRow.date}`;
1616|       if (definite.length > 0) {
1617|         explanation += `, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
1618|           + `(${definite.map(({ identity }) => identity).join(', ')})`;
1619|       }
1620|       if (possible.length > 0) {
1621|         explanation += '; dropped price data with unknown attribution '
1622|           + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap`;
1623|       }
1624|       if (isMerged) {
1625|         explanation += possible.length > 0 ? `. Adjacent ${mergeNote}` : `; adjacent ${mergeNote}`;
1626|       } else {
1627|         explanation += '.';
1628|       }
1629|       supportingEvidence.push({
1630|         formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
1631|         observed: decimalToString(anchor.singleDayRatio),
1632|         rowRefs: [
1633|           rowRef(previousRow), rowRef(anchorRow),
1634|           ...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })),
1635|         ],
1636|         explanation,
1637|       });
1638| stdout | evidence/review/r13.test.ts > volume pre
1639| { basis: 'UNADJUSTED', expectedRatio: 4 } [
1640|   'A zero pre-split median volume prevents computing the volume ratio.'
1641| ] X close moved by a split-like ratio of 4 on 2026-03-10, a window-median ratio of 4 (window 2026-03-05 to 2026-03-12; candidate 4:1) with no split action record.
1642| 
1643| stdout | evidence/review/r13.test.ts > volume post
1644| {
1645|   basis: 'UNADJUSTED',
1646|   expectedRatio: 4,
1647|   observedRatio: 0,
1648|   relativeResidual: 1,
1649|   supported: false
1650| } [ 'The window and basis declarations are complete.' ] X close moved by a split-like ratio of 4 on 2026-03-10, a window-median ratio of 4 (window 2026-03-05 to 2026-03-12; candidate 4:1, window-median volume ratio 0) with no split action record.
1651| 
1652|  ✓ evidence/review/r13.test.ts > volume pre 72ms
1653|  ✓ evidence/review/r13.test.ts > volume post 6ms
1654| 59:// exactly the same 1000 cases.
1655| 15:  volumeBasis: 'UNADJUSTED',
1656| 34:        bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
1657| 51:    adjClose: new Decimal(adjClose), volume: BigInt(10_000 / close), sourceFile: PRICE_FILE, sourceRow,
1658| 301:    { zeroSide: 'pre', currency: undefined, closes: [0, 0, 100, 50, 50, 50] },
1659| 302:    { zeroSide: 'post', currency: undefined, closes: [100, 100, 100, 50, 0, 0] },
1660| 303:    { zeroSide: 'pre', currency: 'EUR', closes: [0, 0, 100, 50, 50, 50] },
1661| 304:  ] as const)('withholds the price check for a zero $zeroSide median ($currency)', ({ zeroSide, currency, closes }) => {
1662| 316:    if (zeroSide === 'pre') {
1663| 324:      `A zero ${zeroSide}-split median close is not a usable price observation, so the price ratio cannot be judged.`,
1664| 332:    if (zeroSide === 'pre') {
1665| ?? evidence/review/astra_output_round13.txt
1666| ?? evidence/review/astra_prompt_round13.md
1667| ?? evidence/review/r13.test.ts
1668| ?? evidence/review/vitest.r13.config.ts
1669| GPT_ESTABLISHMENT_REPLY_NOTE.md
1670| IMPLEMENTATION_PLAN.docx
1671| IMPLEMENTATION_PLAN.md
1672| PROJECT_BOOK.docx
1673| PROJECT_BOOK.md
1674| drive
1675| 
1676| exec
1677| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; grep -nE '6\\.2|7\\.4|8\\.2|中位数|8%|零成交|成交量为' ~/workspace/verify/p048/PROJECT_BOOK.md|head -25; grep -nE 'split-like jumps|mergeNote' tests/unit/*.ts|head; grep -n 'windowRefs\\|addSideEvidence' src/core/split-audit.ts; grep -nE 'AA-01|exact conclusion' tests/unit/*audit*.ts |head -12; grep -n 'mergeNote\\|adjacent split-like' 05_code_review/REVIEW_REPORT_R12.md" in /home/hatch/workspace/p048-establishment-r13
1678|  exited 1 in 0ms:
1679| 130:  #3060](https://github.com/ranaroussi/yfinance/issues/3060)   38 只美国股票、ETF 和 ADR 的 18,425 条样本中观察到 79.8%       
1680| 347:### 6.2 拆股因子
1681| 367:对事件日前后窗口使用中位数，而非只看单日收盘跳变。计算
1682| 562:### 7.4 报告 Schema
1683| 585:### 8.2 模块
1684| 592:  `src/core/split-audit.ts`          拆股因子、窗口中位数、反证和候选
1685| 635:输入：Close 从 100 变为 50，没有拆股记录；成交量中位数只变化 5%。
1686| tests/unit/fix10-regressions.test.ts:349:  const mergeNote = 'adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
1687| tests/unit/fix10-regressions.test.ts:360:      + `spanning dropped price data dated 2026-03-10 (prices:prices.csv:5); ${mergeNote}`,
1688| tests/unit/fix10-regressions.test.ts:361:      `Single-day close ratio into 2026-03-12; ${mergeNote}`,
1689| tests/unit/fix10-regressions.test.ts:376:      + 'Adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).',
1690| tests/unit/fix10-regressions.test.ts:387:      `Single-day close ratio into 2026-03-11; ${mergeNote}`,
1691| tests/unit/fix10-regressions.test.ts:388:      `Single-day close ratio into 2026-03-12; ${mergeNote}`,
1692| tests/unit/repro-r12-coordinator.test.ts:460:    expect(ratios[0]!.explanation).toContain('Adjacent split-like jumps');
1693| 447:function addSideEvidence(
1694| 547:  const windowRefs = [...preRowRefs, ...postRowRefs];
1695| 548:  addSideEvidence('price', price, windowRefs, supportingEvidence, counterEvidence);
1696| 549:  addSideEvidence('volume', volume, windowRefs, supportingEvidence, counterEvidence);
1697| 559:        rowRefs: windowRefs,
1698| 569:        rowRefs: windowRefs,
1699| 1042:  const windowRefs = [...preRowRefs, ...postRowRefs];
1700| 1048:    rowRefs: windowRefs,
1701| 1184:        rowRefs: windowRefs,
1702| 1270:      rowRefs: windowRefs,
1703| 1282:      rowRefs: windowRefs,
1704| tests/unit/audit.test.ts:18:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
1705| tests/unit/audit.test.ts:76:  'AA-01': ['SPLIT:CONSISTENT'],
1706| tests/unit/audit.test.ts:151:  it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
1707| tests/unit/audit.test.ts:152:    const report = await runFixture('AA-01');
1708| tests/unit/audit.test.ts:187:    const { config } = await loadAuditFixture('AA-01');
1709| tests/unit/audit.test.ts:216:  it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
1710| tests/unit/audit.test.ts:217:    const report = await runFixture('AA-01', { priceBasis: 'UNKNOWN' });
1711| tests/unit/audit.test.ts:234:    const { input, config } = await loadAuditFixture('AA-01');
1712| tests/unit/audit.test.ts:274:    const { input, config } = await loadAuditFixture('AA-01');
1713| tests/unit/split-audit.test.ts:85:  it('AA-01: clean 2:1 split is CONSISTENT and matches the oracle', () => {
1714| tests/unit/split-audit.test.ts:86:    const fixture = loadFixture('AA-01');
1715| tests/unit/split-audit.test.ts:129:    const fixture = loadFixture('AA-01');
1716| 
1717| exec
1718| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; sed -n '363,385p;562,575p' ~/workspace/verify/p048/PROJECT_BOOK.md; sed -n '74,110p' tests/unit/audit.test.ts; sed -n '448,460p;882,888p' src/core/split-audit.ts; grep -n 'zero\\|零' 05_code_review/REVIEW_REPORT_R12.md|grep '量'|cut -c1-220|head -5" in /home/hatch/workspace/p048-establishment-r13
1719|  succeeded in 0ms:
1720| -   `price_basis=SPLIT_ADJUSTED`：历史价格应已按 `1/r` 调整。
1721| -   `UNKNOWN`：只报告观察到的价格/成交量变化，不做"已一致"判定。
1722| 
1723| **Split hypothesis：**
1724| 对事件日前后窗口使用中位数，而非只看单日收盘跳变。计算
1725| `pre_close_median / post_close_median`
1726| 与候选拆股比例的对数残差；成交量用
1727| `post_volume_median / pre_volume_median`
1728| 作弱佐证。成交量波动不能单独证实拆股。没有显式 action record
1729| 时，即使比例接近 2:1 或 4:1，也只能是 `SUSPECTED_ANOMALY`。
1730| 
1731| 候选比例集冻结为常见正向/反向比例：`2, 3, 4, 5, 10, 20, 1/2, 1/3, 1/4, 1/5, 1/10, 1/20`。该集合用于产生候选，不代表完整覆盖所有公司行动。
1732| 
1733| ### 6.3 现金分配与 `Adj Close`
1734| 
1735| 定义观察到的调整因子：
1736| 
1737| \[ F_t = `\frac{AdjClose_t}{Close_t}`{=tex} \]
1738| 
1739| 若除息日为 `t`，前一交易日收盘价为 `P_{t-1}`，现金分配为
1740| `D`，常见价格调整乘数为：
1741| 
1742| \[ m_D = 1 - `\frac{D}{P_{t-1}}`{=tex} \]
1743| ### 7.4 报告 Schema
1744| 
1745| `actionaudit.report/v1` 至少包含：
1746| 
1747| -   `schema_version`、`app_version`、`created_at`；
1748| -   `input_manifest[]`：文件角色、名称、字节数、行数、SHA-256；
1749| -   `config`：价格/成交量/Adj Close/Dividends 口径和容差；
1750| -   `summary`：四态计数，不输出综合黑箱分数；
1751| -   `findings[]`：类型、状态、严重程度、公式、观测/预期、原始行号、支持证据、反证、替代解释和缺失证据；
1752| -   `limitations[]`：本次未覆盖的数据和假设；
1753| -   `raw_data_modified: false`。
1754| 
1755| ## 8. 技术架构与模块划分
1756| 
1757| // assertion let an extra erroneous CONFIRMED finding pass unnoticed.
1758| const EXPECTED_FINDING_MULTISETS: Record<string, string[]> = {
1759|   'AA-01': ['SPLIT:CONSISTENT'],
1760|   'AA-02': ['SPLIT:CONSISTENT'],
1761|   'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
1762|   'AA-04': ['DISTRIBUTION:CONSISTENT'],
1763|   'AA-05': ['DISTRIBUTION:INDETERMINATE'],
1764|   'AA-06': ['DISTRIBUTION:INDETERMINATE'],
1765|   'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
1766|   'AA-08': ['SESSION:INDETERMINATE'],
1767| };
1768| 
1769| describe('runAudit fixture end-to-end (T009)', () => {
1770|   it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
1771|     const { expectedStatus } = await loadAuditFixture(id);
1772|     const report = await runFixture(id);
1773| 
1774|     expect(validateAuditReportShape(report)).toEqual([]);
1775|     expect(report.rawDataModified).toBe(false);
1776|     expect(report.appVersion).toBe(APP_VERSION);
1777|     expect(report.createdAt).toBe(CREATED_AT);
1778| 
1779|     const summaryTotal = Object.values(report.summary).reduce((sum, count) => sum + count, 0);
1780|     expect(summaryTotal).toBe(report.findings.length);
1781|     expect(report.findings.length).toBeGreaterThan(0);
1782| 
1783|     for (const finding of report.findings) {
1784|       expect(finding.supportingEvidence.length).toBeGreaterThan(0);
1785|       expect(finding.counterEvidence.length).toBeGreaterThan(0);
1786|       expect(finding.alternatives.length).toBeGreaterThan(0);
1787|       expect(finding.missingEvidence.length).toBeGreaterThan(0);
1788|       for (const evidence of [...finding.supportingEvidence, ...finding.counterEvidence]) {
1789|         expect(evidence.rowRefs.length).toBeGreaterThan(0);
1790|         expect(evidence.formulaId.length).toBeGreaterThan(0);
1791|       }
1792|       expect(finding.severity).toBe(severityForStatus(finding.status, finding.category));
1793|     }
1794|   label: 'price' | 'volume', side: SplitSideCheck, rowRefs: RowRef[],
1795|   supportingEvidence: EvidenceItem[], counterEvidence: EvidenceItem[],
1796| ): void {
1797|   const { observedRatio, expectedRatio, supported } = side;
1798|   // R-13: under an UNKNOWN basis there is no expected ratio to judge
1799|   // against, but the observed ratio and the price rows it came from are
1800|   // still evidence (Book §6.2: UNKNOWN reports the observed change).
1801|   if (observedRatio !== undefined && (expectedRatio === undefined || supported === undefined)) {
1802|     supportingEvidence.push({
1803|       formulaId: label === 'price' ? 'SPLIT.PRICE_OBSERVED' : 'SPLIT.VOLUME_OBSERVED',
1804|       observed: decimalToString(observedRatio),
1805|       rowRefs,
1806|       explanation:
1807|   const postMedianClose = medianDecimal(post.map((row) => row.close));
1808|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
1809|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1810|   if (priceRatio === undefined) return undefined;
1811| 
1812|   const windowCandidate = selectSplitCandidate(priceRatio);
1813|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1814| 17:**核实方法**：Astra 完成 10 条逐条裁定、D-01 口径裁量、同 finding 自洽 7 点抽查、回归 4 点抽查与 15 项新探针。协调员逐条阅读了裁定与新发现引用的源码行；对每�
1815| 29:10 条裁定汇总：FIXED 8（D-01、D-02、D-03、D-04、D-06、D-07、E-04、F-04）、PARTIALLY_FIXED 2（D-05、K-03）、NOT_FIXED 0。fix-11 的主线在原始触发上全部成立：零中位数表述自洽（
1816| 49:| D-01 | FIXED | 读码记录文本零比值限定句（evidence.ts:103-111）、双侧 cannot-be-judged 句（split-audit.ts:602-607）、检查侧 withheld（:505-507）；协调员 P1/P2/P18 通过（记录/零 pos
1817| 60:FIX11_REPORT §4 唯一断言改写复核（协调员 git diff 独立核实）：fix10-regressions 零中位数期望句改 cannot-be-judged 形 + 新增「not a usable price observation」断言，仍钉同一子句�
1818| 68:**错误**：C-01（单锚点窗口比值定日为实际移动）、C-02（逐腿 split-like 定性无逐腿评分）、C-03（记录标签区间错位）、C-04（零中位数 expected 值无限定）。错误集中�
1819| 
1820| exec
1821| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; cat >> evidence/review/r13.test.ts <<'EOF'
1822| for(const anchored of [true,false])it('range '+anchored,()=>{
1823|  const f=finding(coreReport(rows([100,100,100,100,100,...Array(5).fill(anchored?25:100)]),[split()]))
1824|  expect(f.hypothesis).toContain('window-median close ratio is '+(anchored?4:1))
1825|  expect([...f.supportingEvidence,...f.counterEvidence].some(e=>e.formulaId.includes('PRICE')&&e.rowRefs.length===10)).toBe(true)
1826|  expect(f.hypothesis).toContain('window 2026-03-05 to 2026-03-14')
1827| })
1828| it('neutral merge explanation',()=>{
1829|  const f=finding(coreReport(rows([120,120,120,120,120,100,30,30,30,30]),[]))
1830|  expect(f.hypothesis).toContain('close ratio of 1.2')
1831|  const e=f.supportingEvidence.find(e=>e.formulaId.endsWith('SINGLE_DAY_RATIO')&&e.observed==='1.2')"'!
1832|  expect(e.explanation).not.toContain('"'adjacent split-like jumps')
1833| })
1834| EOF
1835| node_modules/.bin/vitest run --config evidence/review/vitest.r13.config.ts >/tmp/probe13final 2>&1; echo probes="'$?; grep -E '"'AssertionError|Tests  |Received:|× range' /tmp/probe13final
1836| node_modules/.bin/vitest run tests/unit/repro-r12-{astra,coordinator}.test.ts --reporter=verbose >/tmp/migrations13 2>&1; echo migrations="'$?; for t in astra coordinator; do grep -c "✓ tests/unit/repro-r12-$t" /tmp/migrations13; done; tail -7 /tmp/migrations13' in /home/hatch/workspace/p048-establishment-r13
1837|  succeeded in 3892ms:
1838| probes=1
1839|    × range true 11ms
1840|    × range false 3ms
1841| AssertionError: expected true to be false // Object.is equality
1842| AssertionError: expected 'X declares a 4:1 split ex-date 2026-0…' to contain 'window 2026-03-05 to 2026-03-14'
1843| Received: "X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 (single-day ratio 4)."
1844| AssertionError: expected 'X declares a 4:1 split ex-date 2026-0…' to contain 'window 2026-03-05 to 2026-03-14'
1845| Received: "X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 1, expected post-split median close 25."
1846| AssertionError: expected 'Single-day close ratio into 2026-03-1…' not to contain 'adjacent split-like jumps'
1847| Received: "Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
1848|       Tests  13 failed | 20 passed (33)
1849| migrations=0
1850| 15
1851| 26
1852|  ✓ tests/unit/repro-r12-astra.test.ts > conflict first gap gates both legs 63ms
1853| 
1854|  Test Files  2 passed (2)
1855|       Tests  41 passed (41)
1856|    Start at  10:13:50
1857|    Duration  1.37s (tests 86%, import 9%, transform 4%, worker 1%)
1858| 
1859| 
1860| exec
1861| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; nl -ba evidence/review/r13.test.ts|tail -58; sed -n '110,122p' tests/unit/audit.test.ts; grep -n 'P[0-9].*gap\\|P[0-9].*single-day' tests/unit/repro-r12-coordinator.test.ts|head; grep -n 'conclusion:' src/core/split-audit.ts|tail; grep -n 'ATTEMPTS' tests/privacy/perf.spec.ts; grep -n 'it(' tests/unit/repro-r10-coordinator.test.ts|grep '"'^1[6789]'"'" in /home/hatch/workspace/p048-establishment-r13
1862|  succeeded in 0ms:
1863|     69	const pre=[p(6,100),p(7,100),p(8,100)]
1864|     70	const post=[p(11,25),p(12,25),p(13,25),p(14,25)]
1865|     71	import { detectSplitHypotheses, checkSplitEvent } from '../../src/core/split-audit'
1866|     72	const day=(i:number)=>'2026-03-'+String(i).padStart(2,'0')
1867|     73	const rows=(cs:number[])=>cs.map((c,i)=>price(day(i+5),c,i+2,'EUR'))
1868|     74	const split=(d=10)=>({...action('stock_split',undefined,d,'EUR',day(d)),splitNum:4n,splitDen:1n})
1869|     75	const finding=(r:AuditReport)=>r.findings.find(f=>f.category==='SPLIT')!
1870|     76	for(const x of [1.2,1.42,1.5,2.5,7.07,.65,.909,2,1.84,2.16]){
1871|     77	 for(const merged of [true,false])it((merged?'merged ':'single ')+x,()=>{
1872|     78	 const a=Math.round(x*1000)
1873|     79	 const k=x<1?.94:x===2.5?1.045:x===2||x===1.84||x===2.16?1:1.078
1874|     80	 const cs=merged?[a,a,a,a,a,1000,a/4,a/4,a/4,a/4,a/4]:
1875|     81	 [a*k*k,a*k*k,a*k*k,a*k,a,1000,1000/k,1000/k/k,1000/k/k,1000/k/k]
1876|     82	 const f=finding(coreReport(rows(cs),[]))
1877|     83	 if(!merged && [1.2,.909].includes(x)){expect(f).toBeUndefined();return}
1878|     84	 console.log(f?.status,f?.hypothesis)
1879|     85	 expect(f.status).toMatch(/SUSPECTED|INDETERMINATE/)
1880|     86	 expect(f.hypothesis).toContain('window '+day(5)+' to '+day(cs.length+4))
1881|     87	 expect(f.hypothesis).toContain('ratio of '+x+' on '+day(10))
1882|     88	 expect(f.hypothesis.includes('split-like ratio of '+x+' on')).toBe([2,1.84,2.16].includes(x))
1883|     89	 })
1884|     90	}
1885|     91	for(const d of [8,9,10,11,0])it('drop '+d,async()=>{
1886|     92	 const f=finding(await workerReport([...pre,d?bad(d):possible,...post],record))
1887|     93	 expect(f.hypothesis).toContain(([8,11].includes(d)?'single-day':'surviving-row')+' ratio 4')
1888|     94	 expect(f.supportingEvidence.find(e=>e.formulaId==='SPLIT.ACTION_RECORD')!.explanation.includes('cannot be proven')).toBe(!d||d===10)
1889|     95	})
1890|     96	it('same date cannot bind record',()=>{
1891|     97	 const rs=rows([100,25]);rs[1]!.date=rs[0]!.date
1892|     98	 expect(detectSplitHypotheses(rs,[split(5)],CONFIG).some(h=>h.declaredExDate)).toBe(false)
1893|     99	})
1894|    100	it('neighbors',()=>{
1895|    101	 const h=detectSplitHypotheses(rows([100,100,100,100,100,25,25,25,25,25]),[split(7),split(),split(13)],CONFIG).find(h=>h.eventDate===EVENT_DATE)!
1896|    102	 expect([h.windowStartDate,h.windowEndDate]).toEqual([day(7),day(12)])
1897|    103	})
1898|    104	for(const side of ['pre','post'])it('volume '+side,()=>{
1899|    105	 const rs=rows([100,100,100,100,100,25,25,25])
1900|    106	 rs.forEach((r,i)=>{if((i<5)===(side==='pre'))r.volume=0n})
1901|    107	 const c=checkSplitEvent(rs,split(),CONFIG)
1902|    108	 console.log(c.volume,c.missingEvidence,finding(coreReport(rs,[])).hypothesis)
1903|    109	 expect(c.volume.observedRatio?.toString()).toBe(side==='pre'?undefined:'0')
1904|    110	})
1905|    111	it('stable mixed gap',async()=>{
1906|    112	 const run=async()=>serializeReport({...await workerReport([...pre,bad(10),possible,bad(9),p(11,50),...post.slice(1)],[]),createdAt:'T'})
1907|    113	 expect(await run()).toEqual(await run())
1908|    114	})
1909|    115	for(const anchored of [true,false])it('range '+anchored,()=>{
1910|    116	 const f=finding(coreReport(rows([100,100,100,100,100,...Array(5).fill(anchored?25:100)]),[split()]))
1911|    117	 expect(f.hypothesis).toContain('window-median close ratio is '+(anchored?4:1))
1912|    118	 expect([...f.supportingEvidence,...f.counterEvidence].some(e=>e.formulaId.includes('PRICE')&&e.rowRefs.length===10)).toBe(true)
1913|    119	 expect(f.hypothesis).toContain('window 2026-03-05 to 2026-03-14')
1914|    120	})
1915|    121	it('neutral merge explanation',()=>{
1916|    122	 const f=finding(coreReport(rows([120,120,120,120,120,100,30,30,30,30]),[]))
1917|    123	 expect(f.hypothesis).toContain('close ratio of 1.2')
1918|    124	 const e=f.supportingEvidence.find(e=>e.formulaId.endsWith('SINGLE_DAY_RATIO')&&e.observed==='1.2')!
1919|    125	 expect(e.explanation).not.toContain('adjacent split-like jumps')
1920|    126	})
1921|     }
1922| 
1923|     const multiset = report.findings
1924|       .map((finding) => `${finding.category}:${finding.status}`)
1925|       .sort();
1926|     expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
1927|     // The fixture's declared expected status is part of the multiset, and
1928|     // no fixture expects a CONFIRMED finding: erroneous CONFIRMED count 0.
1929|     expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
1930|     const expectedConfirmed = EXPECTED_FINDING_MULTISETS[id]!
1931|       .filter((entry) => entry.endsWith(':CONFIRMED_INCONSISTENCY')).length;
1932|     expect(
1933|       report.findings.filter((finding) => finding.status === 'CONFIRMED_INCONSISTENCY'),
1934| 230:  it('P8 possible-only gap on ex-date: first trading day proven, dropped row still named', async () => {
1935| 259:  it('P10 non-degenerate gap keeps the cannot-be-proven wording (control)', async () => {
1936| 357:  it('P17 recorded gap uses surviving-row label, no single-day claim', async () => {
1937| 372:  it('P18 zero ratio plus gap: surviving-row label and cannot-be-judged qualification combine', () => {
1938| 401:  it('P19 mixed gap single anchor: dual clauses and gap rows referenced', async () => {
1939| 423:  it('P20 single anchor without gap emits no SINGLE_DAY_RATIO evidence (control)', async () => {
1940| 440:  it('P21 mixed gap multi-anchor: first anchor dual clauses with merge note', async () => {
1941| 487:  it('P24 candidate (C-01 scope): single-anchor dated move without a gap also uses the anchor ratio', async () => {
1942| 519:  it('P26 candidate (Astra C-03): recorded ratio spanning a pre-ex-date dropped row is not single-day', async () => {
1943| 538:  it('P22 determinism: mixed-gap multi-anchor report serializes byte-identically twice', async () => {
1944| 115:  conclusion: AuditStatus;
1945| 623:    conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
1946| 786:  conclusion: AuditStatus;
1947| 935:    conclusion: check.conclusion,
1948| 1340:    conclusion: downgradeForDroppedRows(
1949| 162:  it('X-01 two undeclared cash rows are not summed into a proven undeclared subtotal', () => {
1950| 177:  it('X-02 a zero pre-split median still discloses common-basis reliance (core API)', () => {
1951| 
1952| codex
1953| # P048 ActionAudit — Round 13 targeted re-review
1954| 
1955| **Overall verdict: GO for T014 release freeze under the stated P0/P1 gate.**
1956| 
1957| | Severity | Findings |
1958| |---|---:|
1959| | P0 | 0 |
1960| | P1 | 0 |
1961| | P2 | 1 |
1962| | P3 | 2 |
1963| 
1964| Four of the six reviewed items are FIXED. C-02 and K-03 remain PARTIALLY_FIXED because the new per-leg scoring criterion permits qualitative claims beyond the product’s normal matching tolerance.
1965| 
1966| Reviewed commit `1e52bcb`, branch `p048-r13`. All testing was local. Product source and existing regression tests were unchanged.
1967| 
1968| ## 1. Per-item verdicts
1969| 
1970| Code references below are relative to `src/core/`. Regression references are relative to `tests/unit/`.
1971| 
1972| | ID | Verdict | Code evidence | Regression test location |
1973| |---|---|---|---|
1974| | C-01 | **FIXED** | `evidence.ts:172–190`, `split-audit.ts:1315–1324` | `repro-r12-coordinator.test.ts:465,487` — P23 single-anchor dated move, P24 without a gap |
1975| | C-02 | **PARTIALLY_FIXED** | `split-audit.ts:697–716,1321–1324`, `evidence.ts:175–182` | `repro-r12-coordinator.test.ts:502` — P25 unscored leg. New `r13.test.ts:76–89` boundary cases |
1976| | C-03 | **FIXED** | `split-audit.ts:328–345,900–903`, `evidence.ts:93–106` | `repro-r12-coordinator.test.ts:519` — P26 pre-ex-date dropped row |
1977| | C-04 | **FIXED** | `split-audit.ts:505–519`, `evidence.ts:120–128` | `repro-r12-coordinator.test.ts:126` — P3 zero pre with no anchor |
1978| | D-05 | **FIXED** | `split-audit.ts:328–345,902–903,1055–1085`, `evidence.ts:93` | `repro-r12-coordinator.test.ts:357,519` — P17 recorded gap and P26 pre-ex gap |
1979| | K-03 | **PARTIALLY_FIXED** | `split-audit.ts:714–716,1062–1076`, `evidence.ts:175–190` | `repro-r12-astra.test.ts:103,117,121` — single date, unscored leg, three dates. New `r13.test.ts:76–89,121–126` |
1980| 
1981| C-02’s original neutral-leg trigger is fixed. The remaining counterexample concerns the same qualitative attribution contract, so PARTIALLY_FIXED is appropriate.
1982| 
1983| ## 2. Per-leg criterion ruling
1984| 
1985| ### 2.1 The current criterion is insufficient
1986| 
1987| `src/core/split-audit.ts:714–716` determines whether a leg is split-like using:
1988| 
1989| ```ts
1990| candidate.logResidual.lt(logResidual(ratio, new Decimal(1)))
1991| ```
1992| 
1993| This establishes that a candidate explains the ratio better than no change does. It does not establish that the candidate is a sufficiently close match.
1994| 
1995| The distinction matters because the nearest frozen forward candidate is 2. The comparison starts accepting forward ratios immediately above √2, approximately 1.4142. A ratio of 1.42 therefore qualifies despite being 29% below candidate 2.
1996| 
1997| The surrounding implementation uses stronger matching criteria.
1998| 
1999| | Comparison | Code | Criterion |
2000| |---|---|---|
2001| | Recorded side support | `split-audit.ts:194–208` | Relative tolerance |
2002| | Alternative candidate | `split-audit.ts:237–238` | Relative tolerance |
2003| | Window candidate | `split-audit.ts:1006–1015` | Relative tolerance |
2004| | Combined anchor gate | `split-audit.ts:1016–1028` | Additional log-distance veto |
2005| | Individual leg label | `split-audit.ts:714–716` | Log-distance comparison alone |
2006| 
2007| `src/core/types.ts:104,119–132` establishes the default 8% tolerance and frozen candidate set.
2008| 
2009| **Ruling:** Require the configured price tolerance for categorical split-like leg labels, or use neutral observational wording for legs outside tolerance. Retaining the log-distance comparison as an additional condition is reasonable.
2010| 
2011| The exact overlay is an implementation consistency ruling under PROJECT_BOOK §6.2 and §7.4. The book itself does not prescribe a separate leg-labeling algorithm.
2012| 
2013| ### 2.2 Behavioral probe results
2014| 
2015| The probes independently construct merged jumps with a window ratio of 4 and single-anchor series whose surrounding prices gradually move the window median into tolerance.
2016| 
2017| | Leg | Nearest candidate | Relative residual | Merged label | Single-anchor label | Ruling |
2018| |---:|---:|---:|---|---|---|
2019| | 1.2 | 2 | 40% | Neutral | No finding | PASS |
2020| | 1.42 | 2 | 29% | Split-like | Split-like | FAIL |
2021| | 1.5 | 2 | 25% | Split-like | Split-like | FAIL |
2022| | 2.5 | 3 | 16.67% | Split-like | Split-like | FAIL |
2023| | 7.07 | 5 | 41.4% | Split-like | Split-like | FAIL |
2024| | 0.65 | 0.5 | 30% | Split-like | Split-like | FAIL |
2025| | 0.909 | 0.5 | 81.8% | Neutral | No finding | PASS |
2026| | 1.84 | 2 | 8% | Split-like | Split-like | PASS |
2027| | 2 | 2 | 0% | Split-like | Split-like | PASS |
2028| | 2.16 | 2 | 8% | Split-like | Split-like | PASS |
2029| 
2030| The 1.2 and 0.909 single-anchor inputs produced no qualifying hypothesis. Their merged variants exercised the neutral wording directly.
2031| 
2032| Representative observed output:
2033| 
2034| > X close moved by a split-like ratio of 1.42 on 2026-03-10, a window-median ratio of 1.917623696739520331783416762 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
2035| 
2036| The window qualifies against 2. The dated leg does not satisfy that tolerance.
2037| 
2038| All emitted boundary-probe findings remained `SUSPECTED_ANOMALY`.
2039| 
2040| **Severity: P2.** The numerical observations remain accurate and the conclusion remains conservative. The qualitative characterization overstates the strength of the match.
2041| 
2042| ### 2.3 Candidate attribution
2043| 
2044| **PASS for explicit candidate attribution.**
2045| 
2046| The combined gate compares the product against `windowCandidate.factor.ratio` at `split-audit.ts:1020–1027`. Individual legs select their own nearest candidate at `:714–716`.
2047| 
2048| The text at `evidence.ts:179–190` attaches the candidate bracket to the combined window statistic. For a 2 × 2 sequence, it correctly presents two dated ratios of 2 followed by the combined window ratio of 4 and candidate 4:1.
2049| 
2050| It does not explicitly claim that either leg independently matched 4:1. I would retain this bracket placement. The unsupported individual labels remain B-01 below.
2051| 
2052| ## 3. Three-quantity spot checks
2053| 
2054| | # | Check | Result | Evidence |
2055| |---|---|---|---|
2056| | 1 | Window statistics versus dated observations | **PASS** | `evidence.ts:91–128,172–190`, `split-audit.ts:917–922,1315–1324` |
2057| | 2 | Window-range completeness | **FAIL — B-02** | `split-audit.ts:76–81,853–855,872–879,913–914,1315–1316`, `evidence.ts:101–128,188–190` |
2058| | 3 | Measurement interval and endpoint convention | **PASS** | `split-audit.ts:328–345,523–543,828–834,900–903` |
2059| | 4 | Zero-median presentation and disclosure | **PASS** | `split-audit.ts:501–519,604–615,1031–1037`, `evidence.ts:104–128` |
2060| | 5 | Same-finding evidence consistency | **FAIL — B-01/B-03** | `split-audit.ts:1062–1076,1321–1324`, `evidence.ts:175–182` |
2061| | 6 | Conclusion conservativeness | **PASS** | `split-audit.ts:429–445,618–623,935,1340–1344` |
2062| 
2063| ### 3.1 Window statistics and dated observations
2064| 
2065| The original 106→25 trigger now presents 4.24 as the dated observation and 4 as the window statistic. Both gap and no-gap variants pass.
2066| 
2067| The equal-value case also passes. Although the two ratios are numerically identical, the text identifies their separate roles.
2068| 
2069| Merged hypotheses retain individual dates and ratios, followed by the combined window statistic. Recorded and check-only hypotheses identify the ratio as a window median.
2070| 
2071| Currency-conflict suppression remains intact. The existing `repro-r12-astra.test.ts:131` test confirms the first-gap conflict does not expose unsupported leg observations.
2072| 
2073| ### 3.2 Window ranges
2074| 
2075| Both no-record builders correctly derive the outer window dates from the actual median slices.
2076| 
2077| - `anchorWindows` bounds the pre and post slices at `split-audit.ts:853–855`.
2078| - The recorded builder applies neighboring ex-date filters at `:872–879`.
2079| - The endpoint fields use the filtered first pre row and last post row at `:913–914` and `:1315–1316`.
2080| 
2081| The new `neighbors` probe confirms an event bounded by neighboring March 7 and March 13 splits uses March 7–12.
2082| 
2083| The recorded and check-only presentation paths omit those endpoint dates. Their underlying price evidence retains the participating row references at `split-audit.ts:547–549`.
2084| 
2085| This is a **P3 presentation omission** under the explicit fix-12 window-range ruling. It does not invalidate the arithmetic or create a false dated claim.
2086| 
2087| ### 3.3 Measurement interval
2088| 
2089| The measurement interval is open at both surviving endpoints. The first-day interval includes the ex-date and excludes the first surviving post row.
2090| 
2091| For previous March 8, ex-date March 10, and current March 11, the behavioral results were:
2092| 
2093| | Dropped input | Ratio label | First-day statement |
2094| |---|---|---|
2095| | March 8, previous endpoint | Single-day | Proven |
2096| | March 9, before ex-date | Surviving-row | Proven |
2097| | March 10, ex-date | Surviving-row | Unproven |
2098| | March 11, current endpoint | Single-day | Proven |
2099| | Unreliable date | Surviving-row | Unproven |
2100| 
2101| All five passed.
2102| 
2103| When the current row is exactly on the ex-date, the first-day interval is empty. The existing fix-12 unknown-attribution regression correctly retains a proven first-day statement while reporting the measurement as surviving-row.
2104| 
2105| Equal previous/current dates cannot bind a recorded anchor because `split-audit.ts:832–833` requires `previous.date < exDate <= current.date`. The `same date cannot bind record` probe passed. The interval helper also returns empty sets for `end <= start`.
2106| 
2107| ### 3.4 Zero medians
2108| 
2109| | Shape | Observed behavior | Result |
2110| |---|---|---|
2111| | Recorded zero pre median | Arithmetic ratio 0 retained with explicit unusable-price qualification | PASS |
2112| | Check-only zero pre median | Expected close withheld, explicit inability to judge | PASS |
2113| | Zero pre without post | No derived expected value or associated common-basis disclosure | PASS |
2114| | Zero pre with post | Common-basis reliance retained when applicable | PASS |
2115| | Zero post price median | Ratio unavailable, missing evidence explains unusable observation | PASS |
2116| | Zero pre volume median | Volume denominator unavailable, missing evidence explains why | PASS |
2117| | Zero post volume median | Computable volume ratio 0, unsupported under declared basis | PASS |
2118| 
2119| The volume treatment is consistent with PROJECT_BOOK §6.2’s `post_volume_median / pre_volume_median` formula. A zero numerator yields an observed volume ratio of zero. The code does not simultaneously claim that the ratio is uncomputable.
2120| 
2121| The D-01 qualified-arithmetic ruling remains satisfied.
2122| 
2123| ### 3.5 Same-finding consistency
2124| 
2125| No numerical mismatch between a dated observation and its corresponding anchor evidence was reproduced.
2126| 
2127| One residual wording issue occurs in merged findings. A neutral leg’s evidence still receives the generic explanation about grouping “adjacent split-like jumps.” This can imply broader individual qualification than the scoring supports. I classify it as B-03, P3, because the sentence describes grouping policy and does not explicitly state that every contributing leg passed a candidate match.
2128| 
2129| ### 3.6 Conclusion conservativeness
2130| 
2131| The fix-12 diff does not strengthen conclusion selection. Recorded hypotheses continue inheriting the event check conclusion, and no-record hypotheses remain capped.
2132| 
2133| No erroneous `CONFIRMED_INCONSISTENCY` or `CONSISTENT` was observed in the targeted probes. The existing exact fixture multisets remained unchanged.
2134| 
2135| ## 4. Regression spot checks
2136| 
2137| ### 4.1 Gate results
2138| 
2139| | Gate | Result | Exit |
2140| |---|---|---:|
2141| | `npm run typecheck` | PASS | 0 |
2142| | `npm test` | 684/684, 58 files | 0 |
2143| | `npm run verify:fixtures` | All checks passed | 0 |
2144| | R12 migrated tests, isolated rerun | 41/41 | 0 |
2145| | R13 behavioral probes | 20 passed, 13 failed, 33 total | 1 |
2146| 
2147| The initial sandboxed unit run had 23 failures and 661 passes. Fixture verification initially failed eight checks. Node’s `spawnSync python3` returned `EPERM`. Both commands passed when rerun with authorization for local Python oracle execution.
2148| 
2149| The 13 R13 failures are intentional contract assertions reproducing the findings, distributed as follows:
2150| 
2151| | Finding | Failed probes |
2152| |---|---:|
2153| | B-01 | 10 |
2154| | B-02 | 2 |
2155| | B-03 | 1 |
2156| 
2157| ### 4.2 AA-01 through AA-08
2158| 
2159| `tests/unit/audit.test.ts:75–83,112–123` verifies exact category/status multisets, including unexpected additional confirmed findings.
2160| 
2161| | Fixture | Exact conclusion |
2162| |---|---|
2163| | AA-01 | SPLIT — CONSISTENT |
2164| | AA-02 | SPLIT — CONSISTENT |
2165| | AA-03 | SPLIT — SUSPECTED_ANOMALY |
2166| | AA-04 | DISTRIBUTION — CONSISTENT |
2167| | AA-05 | DISTRIBUTION — INDETERMINATE |
2168| | AA-06 | DISTRIBUTION — INDETERMINATE |
2169| | AA-07 | SESSION — SUSPECTED_ANOMALY |
2170| | AA-08 | SESSION — INDETERMINATE |
2171| 
2172| All passed.
2173| 
2174| ### 4.3 Migration byte checks
2175| 
2176| | Migration | Tests | `cmp` |
2177| |---|---:|---:|
2178| | `evidence/review/repro-r12-coordinator.test.ts` → `tests/unit/repro-r12-coordinator.test.ts` | 26/26 | 0 |
2179| | `evidence/review/r12.test.ts` → `tests/unit/repro-r12-astra.test.ts` | 15/15 | 0 |
2180| 
2181| Both migrations are byte-identical.
2182| 
2183| ### 4.4 Deterministic serialization
2184| 
2185| **PASS.**
2186| 
2187| `evidence/review/r13.test.ts:111–114`, `stable mixed gap`, runs the same merged input twice with out-of-order definite gap rows and an unreliable-date row. The serialized reports compare byte-for-byte after fixing `createdAt`.
2188| 
2189| This also exercises the new window bracket, chronological leg ordering and gap-row listing. Existing coordinator P22 at `repro-r12-coordinator.test.ts:538` remains green.
2190| 
2191| ### 4.5 Performance gate
2192| 
2193| **PASS for unchanged proving power.**
2194| 
2195| `git diff fe698e0..1e52bcb --stat` lists 13 changed files. No performance specification or e2e assertion was changed.
2196| 
2197| `tests/privacy/perf.spec.ts` retains:
2198| 
2199| | Assertion | Location |
2200| |---|---|
2201| | Daily 50,000 rows within 5,000 ms | `:99–107` |
2202| | Intraday 250,000 rows within 8,000 ms | `:113–124` |
2203| | Minimum of three timed attempts | `:84–96` |
2204| | Manifest row counts on every attempt | `:68–70` |
2205| | Intraday companion prices count 2,500 | `:124` |
2206| | Visible split finding for planted anomaly | `:71–72,124` |
2207| 
2208| The inherited limitation remains. The planted-anomaly assertion verifies visibility of a split finding without validating its specific identity or status.
2209| 
2210| I inspected the performance assertions and diff. I did not rerun the browser performance suite.
2211| 
2212| ### 4.6 FIX12_REPORT §4 assertion rewrites
2213| 
2214| Both rewrites are valid.
2215| 
2216| | Location | Diff verification | Ruling |
2217| |---|---|---|
2218| | `tests/unit/fix10-regressions.test.ts:316–320` | Zero pre changes from expected `'0'` to `toBeUndefined()`. Zero post retains `'50'`. | PASS |
2219| | `tests/unit/repro-r10-coordinator.test.ts:188` | `toBeDefined()` changes to `toBeUndefined()`. X-02 common-basis disclosure remains asserted. | PASS |
2220| 
2221| Each assertion continues checking the same internal field under the revised withheld-value contract. Neither rewrite removes the associated behavioral protection.
2222| 
2223| ## 5. New findings
2224| 
2225| ### B-01 — Out-of-tolerance legs receive categorical split-like labels
2226| 
2227| **Severity: P2**
2228| 
2229| **Location:** `src/core/split-audit.ts:714–716,1321–1324`, `src/core/evidence.ts:175–182`.
2230| 
2231| **Trigger:** A qualifying window contains a leg closer to a frozen candidate than to 1, with a relative residual exceeding the configured tolerance.
2232| 
2233| For example, `2500 → 1000 → 625` produces dated ratios of 2.5 and 1.6 with a combined window ratio of 4. Both legs are described as split-like.
2234| 
2235| **Expected behavior:** Under PROJECT_BOOK §6.2 and §7.4, distinguish observed anchor ratios from supported candidate matches. Apply the configured relative tolerance to individual categorical labels or use neutral wording outside tolerance.
2236| 
2237| **Local reproduction:** `evidence/review/r13.test.ts:76–89`, merged and single cases for 1.42, 1.5, 2.5, 7.07 and 0.65.
2238| 
2239| **Result:** 10 failed contract assertions. Conclusions remained conservative.
2240| 
2241| ### B-02 — Recorded and check-only median ratios omit window dates
2242| 
2243| **Severity: P3**
2244| 
2245| **Location:** `src/core/evidence.ts:101–128`, `src/core/split-audit.ts:913–914,547–549`.
2246| 
2247| **Trigger:** Supply a recorded 4:1 action on March 10 with five pre and five post rows spanning March 5–14. Use either a 100→25 anchored series or a flat 100 series.
2248| 
2249| The resulting hypotheses present the window-median ratio without its range.
2250| 
2251| **Expected behavior:** Apply the fix-12 ruling in `00_control/BUILD_LOG.md` consistently across hypothesis generators, following PROJECT_BOOK §6.2 and §7.4. State the dates actually bounding the underlying median inputs.
2252| 
2253| **Local reproduction:** `evidence/review/r13.test.ts:115–120`, `range true` and `range false`.
2254| 
2255| **Result:** Two failed assertions. Both findings retained all ten price row references, limiting the impact to presentation completeness.
2256| 
2257| ### B-03 — Generic merge explanation implies split-like qualification for neutral legs
2258| 
2259| **Severity: P3**
2260| 
2261| **Location:** `src/core/split-audit.ts:1062–1076`.
2262| 
2263| **Trigger:** A 120→100→30 sequence produces a first leg of 1.2. The hypothesis correctly describes that leg as a close ratio, while its individual evidence explanation says:
2264| 
2265| > Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).
2266| 
2267| **Expected behavior:** Under PROJECT_BOOK §6.2 and §7.4, use neutral grouping terminology whenever the merge includes legs without independently established split-like qualification.
2268| 
2269| **Local reproduction:** `evidence/review/r13.test.ts:121–126`, `neutral merge explanation`.
2270| 
2271| **Result:** One failed assertion. The generic grouping sentence creates ambiguity but does not explicitly contradict the numerical observation or assert a particular candidate match.
2272| 
2273| ## 6. Overall verdict
2274| 
2275| **P0 = 0. P1 = 0. T014 freeze eligibility: GO.**
2276| 
2277| The original release-blocking C-01 defect is resolved. The recorded measurement interval, zero-pre withholding behavior and existing exact conclusion protections all pass.
2278| 
2279| I recommend recording B-01 as the highest-priority outstanding evidence-quality issue. B-02 and B-03 can be tracked as wording and disclosure improvements. None meets the supplied P0/P1 blocking threshold.
2280| 
2281| ### Review artifacts
2282| 
2283| - [R13 behavioral probes](evidence/review/r13.test.ts)
2284| - [R13 Vitest configuration](evidence/review/vitest.r13.config.ts)
2285| 
2286| Reproduce the targeted probes locally with:
2287| 
2288| ```bash
2289| node_modules/.bin/vitest run \
2290|   --config evidence/review/vitest.r13.config.ts
2291| ```
2292| 
2293| Expected on `1e52bcb`: **20 passed, 13 failed, exit 1**.
2294| tokens used
2295| 51,692
2296| # P048 ActionAudit — Round 13 targeted re-review
2297| 
2298| **Overall verdict: GO for T014 release freeze under the stated P0/P1 gate.**
2299| 
2300| | Severity | Findings |
2301| |---|---:|
2302| | P0 | 0 |
2303| | P1 | 0 |
2304| | P2 | 1 |
2305| | P3 | 2 |
2306| 
2307| Four of the six reviewed items are FIXED. C-02 and K-03 remain PARTIALLY_FIXED because the new per-leg scoring criterion permits qualitative claims beyond the product’s normal matching tolerance.
2308| 
2309| Reviewed commit `1e52bcb`, branch `p048-r13`. All testing was local. Product source and existing regression tests were unchanged.
2310| 
2311| ## 1. Per-item verdicts
2312| 
2313| Code references below are relative to `src/core/`. Regression references are relative to `tests/unit/`.
2314| 
2315| | ID | Verdict | Code evidence | Regression test location |
2316| |---|---|---|---|
2317| | C-01 | **FIXED** | `evidence.ts:172–190`, `split-audit.ts:1315–1324` | `repro-r12-coordinator.test.ts:465,487` — P23 single-anchor dated move, P24 without a gap |
2318| | C-02 | **PARTIALLY_FIXED** | `split-audit.ts:697–716,1321–1324`, `evidence.ts:175–182` | `repro-r12-coordinator.test.ts:502` — P25 unscored leg. New `r13.test.ts:76–89` boundary cases |
2319| | C-03 | **FIXED** | `split-audit.ts:328–345,900–903`, `evidence.ts:93–106` | `repro-r12-coordinator.test.ts:519` — P26 pre-ex-date dropped row |
2320| | C-04 | **FIXED** | `split-audit.ts:505–519`, `evidence.ts:120–128` | `repro-r12-coordinator.test.ts:126` — P3 zero pre with no anchor |
2321| | D-05 | **FIXED** | `split-audit.ts:328–345,902–903,1055–1085`, `evidence.ts:93` | `repro-r12-coordinator.test.ts:357,519` — P17 recorded gap and P26 pre-ex gap |
2322| | K-03 | **PARTIALLY_FIXED** | `split-audit.ts:714–716,1062–1076`, `evidence.ts:175–190` | `repro-r12-astra.test.ts:103,117,121` — single date, unscored leg, three dates. New `r13.test.ts:76–89,121–126` |
2323| 
2324| C-02’s original neutral-leg trigger is fixed. The remaining counterexample concerns the same qualitative attribution contract, so PARTIALLY_FIXED is appropriate.
2325| 
2326| ## 2. Per-leg criterion ruling
2327| 
2328| ### 2.1 The current criterion is insufficient
2329| 
2330| `src/core/split-audit.ts:714–716` determines whether a leg is split-like using:
2331| 
2332| ```ts
2333| candidate.logResidual.lt(logResidual(ratio, new Decimal(1)))
2334| ```
2335| 
2336| This establishes that a candidate explains the ratio better than no change does. It does not establish that the candidate is a sufficiently close match.
2337| 
2338| The distinction matters because the nearest frozen forward candidate is 2. The comparison starts accepting forward ratios immediately above √2, approximately 1.4142. A ratio of 1.42 therefore qualifies despite being 29% below candidate 2.
2339| 
2340| The surrounding implementation uses stronger matching criteria.
2341| 
2342| | Comparison | Code | Criterion |
2343| |---|---|---|
2344| | Recorded side support | `split-audit.ts:194–208` | Relative tolerance |
2345| | Alternative candidate | `split-audit.ts:237–238` | Relative tolerance |
2346| | Window candidate | `split-audit.ts:1006–1015` | Relative tolerance |
2347| | Combined anchor gate | `split-audit.ts:1016–1028` | Additional log-distance veto |
2348| | Individual leg label | `split-audit.ts:714–716` | Log-distance comparison alone |
2349| 
2350| `src/core/types.ts:104,119–132` establishes the default 8% tolerance and frozen candidate set.
2351| 
2352| **Ruling:** Require the configured price tolerance for categorical split-like leg labels, or use neutral observational wording for legs outside tolerance. Retaining the log-distance comparison as an additional condition is reasonable.
2353| 
2354| The exact overlay is an implementation consistency ruling under PROJECT_BOOK §6.2 and §7.4. The book itself does not prescribe a separate leg-labeling algorithm.
2355| 
2356| ### 2.2 Behavioral probe results
2357| 
2358| The probes independently construct merged jumps with a window ratio of 4 and single-anchor series whose surrounding prices gradually move the window median into tolerance.
2359| 
2360| | Leg | Nearest candidate | Relative residual | Merged label | Single-anchor label | Ruling |
2361| |---:|---:|---:|---|---|---|
2362| | 1.2 | 2 | 40% | Neutral | No finding | PASS |
2363| | 1.42 | 2 | 29% | Split-like | Split-like | FAIL |
2364| | 1.5 | 2 | 25% | Split-like | Split-like | FAIL |
2365| | 2.5 | 3 | 16.67% | Split-like | Split-like | FAIL |
2366| | 7.07 | 5 | 41.4% | Split-like | Split-like | FAIL |
2367| | 0.65 | 0.5 | 30% | Split-like | Split-like | FAIL |
2368| | 0.909 | 0.5 | 81.8% | Neutral | No finding | PASS |
2369| | 1.84 | 2 | 8% | Split-like | Split-like | PASS |
2370| | 2 | 2 | 0% | Split-like | Split-like | PASS |
2371| | 2.16 | 2 | 8% | Split-like | Split-like | PASS |
2372| 
2373| The 1.2 and 0.909 single-anchor inputs produced no qualifying hypothesis. Their merged variants exercised the neutral wording directly.
2374| 
2375| Representative observed output:
2376| 
2377| > X close moved by a split-like ratio of 1.42 on 2026-03-10, a window-median ratio of 1.917623696739520331783416762 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
2378| 
2379| The window qualifies against 2. The dated leg does not satisfy that tolerance.
2380| 
2381| All emitted boundary-probe findings remained `SUSPECTED_ANOMALY`.
2382| 
2383| **Severity: P2.** The numerical observations remain accurate and the conclusion remains conservative. The qualitative characterization overstates the strength of the match.
2384| 
2385| ### 2.3 Candidate attribution
2386| 
2387| **PASS for explicit candidate attribution.**
2388| 
2389| The combined gate compares the product against `windowCandidate.factor.ratio` at `split-audit.ts:1020–1027`. Individual legs select their own nearest candidate at `:714–716`.
2390| 
2391| The text at `evidence.ts:179–190` attaches the candidate bracket to the combined window statistic. For a 2 × 2 sequence, it correctly presents two dated ratios of 2 followed by the combined window ratio of 4 and candidate 4:1.
2392| 
2393| It does not explicitly claim that either leg independently matched 4:1. I would retain this bracket placement. The unsupported individual labels remain B-01 below.
2394| 
2395| ## 3. Three-quantity spot checks
2396| 
2397| | # | Check | Result | Evidence |
2398| |---|---|---|---|
2399| | 1 | Window statistics versus dated observations | **PASS** | `evidence.ts:91–128,172–190`, `split-audit.ts:917–922,1315–1324` |
2400| | 2 | Window-range completeness | **FAIL — B-02** | `split-audit.ts:76–81,853–855,872–879,913–914,1315–1316`, `evidence.ts:101–128,188–190` |
2401| | 3 | Measurement interval and endpoint convention | **PASS** | `split-audit.ts:328–345,523–543,828–834,900–903` |
2402| | 4 | Zero-median presentation and disclosure | **PASS** | `split-audit.ts:501–519,604–615,1031–1037`, `evidence.ts:104–128` |
2403| | 5 | Same-finding evidence consistency | **FAIL — B-01/B-03** | `split-audit.ts:1062–1076,1321–1324`, `evidence.ts:175–182` |
2404| | 6 | Conclusion conservativeness | **PASS** | `split-audit.ts:429–445,618–623,935,1340–1344` |
2405| 
2406| ### 3.1 Window statistics and dated observations
2407| 
2408| The original 106→25 trigger now presents 4.24 as the dated observation and 4 as the window statistic. Both gap and no-gap variants pass.
2409| 
2410| The equal-value case also passes. Although the two ratios are numerically identical, the text identifies their separate roles.
2411| 
2412| Merged hypotheses retain individual dates and ratios, followed by the combined window statistic. Recorded and check-only hypotheses identify the ratio as a window median.
2413| 
2414| Currency-conflict suppression remains intact. The existing `repro-r12-astra.test.ts:131` test confirms the first-gap conflict does not expose unsupported leg observations.
2415| 
2416| ### 3.2 Window ranges
2417| 
2418| Both no-record builders correctly derive the outer window dates from the actual median slices.
2419| 
2420| - `anchorWindows` bounds the pre and post slices at `split-audit.ts:853–855`.
2421| - The recorded builder applies neighboring ex-date filters at `:872–879`.
2422| - The endpoint fields use the filtered first pre row and last post row at `:913–914` and `:1315–1316`.
2423| 
2424| The new `neighbors` probe confirms an event bounded by neighboring March 7 and March 13 splits uses March 7–12.
2425| 
2426| The recorded and check-only presentation paths omit those endpoint dates. Their underlying price evidence retains the participating row references at `split-audit.ts:547–549`.
2427| 
2428| This is a **P3 presentation omission** under the explicit fix-12 window-range ruling. It does not invalidate the arithmetic or create a false dated claim.
2429| 
2430| ### 3.3 Measurement interval
2431| 
2432| The measurement interval is open at both surviving endpoints. The first-day interval includes the ex-date and excludes the first surviving post row.
2433| 
2434| For previous March 8, ex-date March 10, and current March 11, the behavioral results were:
2435| 
2436| | Dropped input | Ratio label | First-day statement |
2437| |---|---|---|
2438| | March 8, previous endpoint | Single-day | Proven |
2439| | March 9, before ex-date | Surviving-row | Proven |
2440| | March 10, ex-date | Surviving-row | Unproven |
2441| | March 11, current endpoint | Single-day | Proven |
2442| | Unreliable date | Surviving-row | Unproven |
2443| 
2444| All five passed.
2445| 
2446| When the current row is exactly on the ex-date, the first-day interval is empty. The existing fix-12 unknown-attribution regression correctly retains a proven first-day statement while reporting the measurement as surviving-row.
2447| 
2448| Equal previous/current dates cannot bind a recorded anchor because `split-audit.ts:832–833` requires `previous.date < exDate <= current.date`. The `same date cannot bind record` probe passed. The interval helper also returns empty sets for `end <= start`.
2449| 
2450| ### 3.4 Zero medians
2451| 
2452| | Shape | Observed behavior | Result |
2453| |---|---|---|
2454| | Recorded zero pre median | Arithmetic ratio 0 retained with explicit unusable-price qualification | PASS |
2455| | Check-only zero pre median | Expected close withheld, explicit inability to judge | PASS |
2456| | Zero pre without post | No derived expected value or associated common-basis disclosure | PASS |
2457| | Zero pre with post | Common-basis reliance retained when applicable | PASS |
2458| | Zero post price median | Ratio unavailable, missing evidence explains unusable observation | PASS |
2459| | Zero pre volume median | Volume denominator unavailable, missing evidence explains why | PASS |
2460| | Zero post volume median | Computable volume ratio 0, unsupported under declared basis | PASS |
2461| 
2462| The volume treatment is consistent with PROJECT_BOOK §6.2’s `post_volume_median / pre_volume_median` formula. A zero numerator yields an observed volume ratio of zero. The code does not simultaneously claim that the ratio is uncomputable.
2463| 
2464| The D-01 qualified-arithmetic ruling remains satisfied.
2465| 
2466| ### 3.5 Same-finding consistency
2467| 
2468| No numerical mismatch between a dated observation and its corresponding anchor evidence was reproduced.
2469| 
2470| One residual wording issue occurs in merged findings. A neutral leg’s evidence still receives the generic explanation about grouping “adjacent split-like jumps.” This can imply broader individual qualification than the scoring supports. I classify it as B-03, P3, because the sentence describes grouping policy and does not explicitly state that every contributing leg passed a candidate match.
2471| 
2472| ### 3.6 Conclusion conservativeness
2473| 
2474| The fix-12 diff does not strengthen conclusion selection. Recorded hypotheses continue inheriting the event check conclusion, and no-record hypotheses remain capped.
2475| 
2476| No erroneous `CONFIRMED_INCONSISTENCY` or `CONSISTENT` was observed in the targeted probes. The existing exact fixture multisets remained unchanged.
2477| 
2478| ## 4. Regression spot checks
2479| 
2480| ### 4.1 Gate results
2481| 
2482| | Gate | Result | Exit |
2483| |---|---|---:|
2484| | `npm run typecheck` | PASS | 0 |
2485| | `npm test` | 684/684, 58 files | 0 |
2486| | `npm run verify:fixtures` | All checks passed | 0 |
2487| | R12 migrated tests, isolated rerun | 41/41 | 0 |
2488| | R13 behavioral probes | 20 passed, 13 failed, 33 total | 1 |
2489| 
2490| The initial sandboxed unit run had 23 failures and 661 passes. Fixture verification initially failed eight checks. Node’s `spawnSync python3` returned `EPERM`. Both commands passed when rerun with authorization for local Python oracle execution.
2491| 
2492| The 13 R13 failures are intentional contract assertions reproducing the findings, distributed as follows:
2493| 
2494| | Finding | Failed probes |
2495| |---|---:|
2496| | B-01 | 10 |
2497| | B-02 | 2 |
2498| | B-03 | 1 |
2499| 
2500| ### 4.2 AA-01 through AA-08
2501| 
2502| `tests/unit/audit.test.ts:75–83,112–123` verifies exact category/status multisets, including unexpected additional confirmed findings.
2503| 
2504| | Fixture | Exact conclusion |
2505| |---|---|
2506| | AA-01 | SPLIT — CONSISTENT |
2507| | AA-02 | SPLIT — CONSISTENT |
2508| | AA-03 | SPLIT — SUSPECTED_ANOMALY |
2509| | AA-04 | DISTRIBUTION — CONSISTENT |
2510| | AA-05 | DISTRIBUTION — INDETERMINATE |
2511| | AA-06 | DISTRIBUTION — INDETERMINATE |
2512| | AA-07 | SESSION — SUSPECTED_ANOMALY |
2513| | AA-08 | SESSION — INDETERMINATE |
2514| 
2515| All passed.
2516| 
2517| ### 4.3 Migration byte checks
2518| 
2519| | Migration | Tests | `cmp` |
2520| |---|---:|---:|
2521| | `evidence/review/repro-r12-coordinator.test.ts` → `tests/unit/repro-r12-coordinator.test.ts` | 26/26 | 0 |
2522| | `evidence/review/r12.test.ts` → `tests/unit/repro-r12-astra.test.ts` | 15/15 | 0 |
2523| 
2524| Both migrations are byte-identical.
2525| 
2526| ### 4.4 Deterministic serialization
2527| 
2528| **PASS.**
2529| 
2530| `evidence/review/r13.test.ts:111–114`, `stable mixed gap`, runs the same merged input twice with out-of-order definite gap rows and an unreliable-date row. The serialized reports compare byte-for-byte after fixing `createdAt`.
2531| 
2532| This also exercises the new window bracket, chronological leg ordering and gap-row listing. Existing coordinator P22 at `repro-r12-coordinator.test.ts:538` remains green.
2533| 
2534| ### 4.5 Performance gate
2535| 
2536| **PASS for unchanged proving power.**
2537| 
2538| `git diff fe698e0..1e52bcb --stat` lists 13 changed files. No performance specification or e2e assertion was changed.
2539| 
2540| `tests/privacy/perf.spec.ts` retains:
2541| 
2542| | Assertion | Location |
2543| |---|---|
2544| | Daily 50,000 rows within 5,000 ms | `:99–107` |
2545| | Intraday 250,000 rows within 8,000 ms | `:113–124` |
2546| | Minimum of three timed attempts | `:84–96` |
2547| | Manifest row counts on every attempt | `:68–70` |
2548| | Intraday companion prices count 2,500 | `:124` |
2549| | Visible split finding for planted anomaly | `:71–72,124` |
2550| 
2551| The inherited limitation remains. The planted-anomaly assertion verifies visibility of a split finding without validating its specific identity or status.
2552| 
2553| I inspected the performance assertions and diff. I did not rerun the browser performance suite.
2554| 
2555| ### 4.6 FIX12_REPORT §4 assertion rewrites
2556| 
2557| Both rewrites are valid.
2558| 
2559| | Location | Diff verification | Ruling |
2560| |---|---|---|
2561| | `tests/unit/fix10-regressions.test.ts:316–320` | Zero pre changes from expected `'0'` to `toBeUndefined()`. Zero post retains `'50'`. | PASS |
2562| | `tests/unit/repro-r10-coordinator.test.ts:188` | `toBeDefined()` changes to `toBeUndefined()`. X-02 common-basis disclosure remains asserted. | PASS |
2563| 
2564| Each assertion continues checking the same internal field under the revised withheld-value contract. Neither rewrite removes the associated behavioral protection.
2565| 
2566| ## 5. New findings
2567| 
2568| ### B-01 — Out-of-tolerance legs receive categorical split-like labels
2569| 
2570| **Severity: P2**
2571| 
2572| **Location:** `src/core/split-audit.ts:714–716,1321–1324`, `src/core/evidence.ts:175–182`.
2573| 
2574| **Trigger:** A qualifying window contains a leg closer to a frozen candidate than to 1, with a relative residual exceeding the configured tolerance.
2575| 
2576| For example, `2500 → 1000 → 625` produces dated ratios of 2.5 and 1.6 with a combined window ratio of 4. Both legs are described as split-like.
2577| 
2578| **Expected behavior:** Under PROJECT_BOOK §6.2 and §7.4, distinguish observed anchor ratios from supported candidate matches. Apply the configured relative tolerance to individual categorical labels or use neutral wording outside tolerance.
2579| 
2580| **Local reproduction:** `evidence/review/r13.test.ts:76–89`, merged and single cases for 1.42, 1.5, 2.5, 7.07 and 0.65.
2581| 
2582| **Result:** 10 failed contract assertions. Conclusions remained conservative.
2583| 
2584| ### B-02 — Recorded and check-only median ratios omit window dates
2585| 
2586| **Severity: P3**
2587| 
2588| **Location:** `src/core/evidence.ts:101–128`, `src/core/split-audit.ts:913–914,547–549`.
2589| 
2590| **Trigger:** Supply a recorded 4:1 action on March 10 with five pre and five post rows spanning March 5–14. Use either a 100→25 anchored series or a flat 100 series.
2591| 
2592| The resulting hypotheses present the window-median ratio without its range.
2593| 
2594| **Expected behavior:** Apply the fix-12 ruling in `00_control/BUILD_LOG.md` consistently across hypothesis generators, following PROJECT_BOOK §6.2 and §7.4. State the dates actually bounding the underlying median inputs.
2595| 
2596| **Local reproduction:** `evidence/review/r13.test.ts:115–120`, `range true` and `range false`.
2597| 
2598| **Result:** Two failed assertions. Both findings retained all ten price row references, limiting the impact to presentation completeness.
2599| 
2600| ### B-03 — Generic merge explanation implies split-like qualification for neutral legs
2601| 
2602| **Severity: P3**
2603| 
2604| **Location:** `src/core/split-audit.ts:1062–1076`.
2605| 
2606| **Trigger:** A 120→100→30 sequence produces a first leg of 1.2. The hypothesis correctly describes that leg as a close ratio, while its individual evidence explanation says:
2607| 
2608| > Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).
2609| 
2610| **Expected behavior:** Under PROJECT_BOOK §6.2 and §7.4, use neutral grouping terminology whenever the merge includes legs without independently established split-like qualification.
2611| 
2612| **Local reproduction:** `evidence/review/r13.test.ts:121–126`, `neutral merge explanation`.
2613| 
2614| **Result:** One failed assertion. The generic grouping sentence creates ambiguity but does not explicitly contradict the numerical observation or assert a particular candidate match.
2615| 
2616| ## 6. Overall verdict
2617| 
2618| **P0 = 0. P1 = 0. T014 freeze eligibility: GO.**
2619| 
2620| The original release-blocking C-01 defect is resolved. The recorded measurement interval, zero-pre withholding behavior and existing exact conclusion protections all pass.
2621| 
2622| I recommend recording B-01 as the highest-priority outstanding evidence-quality issue. B-02 and B-03 can be tracked as wording and disclosure improvements. None meets the supplied P0/P1 blocking threshold.
2623| 
2624| ### Review artifacts
2625| 
2626| - [R13 behavioral probes](evidence/review/r13.test.ts)
2627| - [R13 Vitest configuration](evidence/review/vitest.r13.config.ts)
2628| 
2629| Reproduce the targeted probes locally with:
2630| 
2631| ```bash
2632| node_modules/.bin/vitest run \
2633|   --config evidence/review/vitest.r13.config.ts
2634| ```
2635| 
2636| Expected on `1e52bcb`: **20 passed, 13 failed, exit 1**.
````

## evidence/review/astra_output_round14.txt (part 1/2)
SHA-256: 3f946fd7891d16c1846f3d8d901f3693a1f2fa2539937be4bfb597d2fa21a9f8
Bytes: 102463
Lines: 1786
Part: 1/2, lines 1-756

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r14
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26ef2-3ac2-75c1-bff7-339725111984
0011| --------
0012| user
0013| 这是一次授权的防御性代码审查：对象是我们自有开源项目 ActionAudit 的发布前复核（T013 round 14，B 条定向复核）。只做只读本地分析，不开发任何攻击工具，不接触任何 live 系统；目的是在发布前确认上一轮（round 13）三条残余发现的修复成立。任何复现一律写成 local behavioral test（本地行为测试）。请使用英文作答（代码与文件引用用原文）。
0014| 
0015| ## 背景
0016| 
0017| - 被审 commit：`e5ea9e5`（分支 p048-r14；fix-13 commit `7b869cb` 已合并，base `757e345`）。
0018| - Round 13 报告：`05_code_review/REVIEW_REPORT_R13.md`（总评 GO，P0=0/P1=0；6 条裁定 FIXED 4 / PARTIALLY_FIXED 2（C-02、K-03）；新发现 B-01 P2、B-02/B-03 P3）。
0019| - Fix-13 报告：`05_code_review/FIX13_REPORT.md`（B-01 legIsSplitLike 叠加 priceTolerancePct 容差 + log 距离附加条件；B-02 记录/check 路径补窗口范围括注；B-03 合并证据句按 cluster 逐腿资格分流；断言改写 4 处）。
0020| - 规格依据：PROJECT_BOOK.md §6.2、§7.4（规格原文不在工作树，章节引用沿历轮报告，如实记录此限制即可）。
0021| - 复现集：`tests/unit/repro-r13-coordinator.test.ts`（15 项）、`tests/unit/repro-r13-astra.test.ts`（33 项）、`tests/unit/fix13-regressions.test.ts`（5 项）。
0022| 
0023| ## 复核任务
0024| 
0025| ### 1. 逐条裁定（5 条）
0026| 对 B-01、B-02、B-03 与 R13 的 2 条 PARTIAL（C-02、K-03）逐条给出 FIXED / PARTIALLY_FIXED / NOT_FIXED，并附：
0027| - 代码证据（文件:行号，引当前 commit 的实现）；
0028| - 回归测试位置（文件:行号或测试名）。
0029| 
0030| ### 2. 判据抽查
0031| - legIsSplitLike 容差判据边界：相对残差恰在 8% 边界内外两侧（1.84/2.16 边界、刚出边界的比值）、配置容差变更时判据是否跟随（非硬编码）、log 距离附加条件是否过严（容差内但 log 距离条件否决的情形）或过松。
0032| - 窗口范围括注三路径一致性（无记录路径、记录路径、check 路径）：括注日期是否等于实际中位数行集；pre 或 post 任一侧为空时是否不呈现范围（且不呈现误导性比值）。
0033| - 合并句 cluster 分流：含任一中性腿时整句改中性是否过度降级（对 split-like 腿的信息损失）；逐腿定性是否仍在假设文本中逐腿呈现（split-like / close ratio 分别标注）。
0034| - 同 finding 内证据互斥扫描：假设文本、证据说明、missingEvidence、披露口径之间有无新的互相矛盾陈述。
0035| - 结论保守性：有无任何错误 CONFIRMED 或结论被错误上调。
0036| 
0037| ### 3. 回归抽查
0038| - AA-01..AA-08 精确结论集（verify:fixtures 期望未动，结论集精确一致）；
0039| - repro-r13 迁移集 15+33 项仍绿（请实际跑测试确认；注意沙箱内 oracle 子进程可能 EPERM，历轮需授权重跑，如遇此情况如实记录）；
0040| - 确定性序列化（同输入双跑字节一致）。
0041| 
0042| ### 4. 输出格式
0043| - 逐条裁定表（5 条：ID、裁定、代码证据、回归测试位置）；
0044| - 新发现清单（ID 用 A-01…，每条给严重度 P0–P3、文件:行号、触发条件、复现描述——复现写成 local behavioral test 的输入与期望）；
0045| - 总评（P0–P3 计数、是否可进入发布冻结）。
0046| 
0047| 严重度口径沿历轮：P0/P1 = 数值/结论错误或证据陈述被同 finding 自身数据证伪且影响结论可信度；P2 = 定性超出证明范围但数值与结论正确；P3 = 呈现/措辞精度。
0048| 
0049| 请基于真实读码与实测作答；未实测的项如实标注「未实测」及原因，不要假装跑过。
0050| 
0051| codex
0052| I’ll verify the commit and prior findings, then run the local suites and check the evidence text against the rows used in each calculation.
0053| exec
0054| /bin/bash -lc "git rev-parse --short HEAD; git status --short; ls; cat package.json | head -65; grep -nE 'C-02|K-03' 05_code_review/REVIEW_REPORT_R13.md | head -10; git diff --stat 757e345 HEAD | head -30" in /home/hatch/workspace/p048-establishment-r14
0055|  succeeded in 16ms:
0056| e5ea9e5
0057| ?? evidence/review/astra_output_round14.txt
0058| ?? evidence/review/astra_prompt_round14.md
0059| 00_control
0060| 05_code_review
0061| LICENSE
0062| README.md
0063| THIRD_PARTY_NOTICES.md
0064| docs
0065| evidence
0066| index.html
0067| node_modules
0068| oracle
0069| package-lock.json
0070| package.json
0071| playwright.config.ts
0072| scripts
0073| src
0074| tests
0075| tsconfig.json
0076| vite.config.ts
0077| vitest.config.ts
0078| {
0079|   "name": "actionaudit",
0080|   "version": "0.1.0",
0081|   "private": true,
0082|   "type": "module",
0083|   "scripts": {
0084|     "dev": "vite",
0085|     "build": "vite build",
0086|     "preview": "vite preview --port 4173",
0087|     "typecheck": "tsc --noEmit",
0088|     "test": "vitest run",
0089|     "test:e2e": "playwright test",
0090|     "verify:fixtures": "node scripts/verify-fixtures.mjs"
0091|   },
0092|   "dependencies": {
0093|     "decimal.js": "^10.6.0",
0094|     "react": "^19.3.1",
0095|     "react-dom": "^19.3.1"
0096|   },
0097|   "devDependencies": {
0098|     "@playwright/test": "^1.66.0",
0099|     "@types/node": "^24.19.5",
0100|     "@types/react": "^19.3.3",
0101|     "@types/react-dom": "^19.3.0",
0102|     "@vitejs/plugin-react": "^5.2.0",
0103|     "typescript": "^5.9.3",
0104|     "vite": "^7.3.8",
0105|     "vitest": "^5.1.2"
0106|   }
0107| }
0108| 8:| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——单次调用 exit 0 完整产出最终答复（51,692 tokens），无额度失败、无 cybersecurity-risk flag 拦截。Astra 裁定：C-01/C-03/C-04/D-05 FIXED、C-02/K-03 PARTIALLY_FIXED；新发现 B-01–B-03（P2×1、P3×2）；总评 GO。协调员逐条读码核实并以独立探针复现全部三条新发现，与 Astra 裁定完全一致 |
0109| 29:6 条裁定汇总：FIXED 4（C-01、C-03、C-04、D-05）、PARTIALLY_FIXED 2（C-02、K-03）、NOT_FIXED 0。fix-12 的主线在原始触发上全部成立：单锚点定日移动改用锚点观测、窗口比值作窗口归属并标窗口范围；记录标签按测量区间判定、端点约定双侧正确；零中位数 expected withheld + 明示、披露口径自洽。残余集中在逐腿定性的判据强度：legIsSplitLike 只证明腿比值离候选比离无跳变更近，未叠加产品其余各处统一的 8% 容差，带宽内的腿（1.42/1.5/2.17/2.5/7.07/0.65 等）仍被定性为 split-like（B-01，P2）；记录/check 两路径的窗口比值未带窗口范围（B-02，P3）；合并证据的通用分组句对中性腿仍称 split-like jumps（B-03，P3）。
0110| 41:**(c) 探针证据。** Astra 边界探针（合并 + 单锚点双形）：1.42/1.5/2.5/7.07/0.65 五档均被标 split-like（相对残差 29%/25%/16.7%/41.4%/30%），1.84/2.16（8% 边界）与 2 正确标 split-like，1.2/0.909 正确中性。协调员独立复现：Q1 合并腿 1.5、Q2 单锚点腿 2.17（8.5%）、Q3 三腿 2.5、Q4 反向腿 0.6667（33%）四形均失败复现；Q5 腿 1.9（容差内）与 Q6 腿 1.41（阈值下）对照通过。全部探针 finding 结论均为 SUSPECTED_ANOMALY，数值无误，故 P2（定性过强，C-02 同类）。
0111| 54:| C-02 | **PARTIALLY_FIXED** | 原始触发（0.909 腿无评分定性）已修复：P25 与 fix12 两项逐腿回归全绿，1.2/0.909 判中性（Q6 对照）。残余：判据未叠加容差，带宽腿仍被分类定性（B-01 四形复现）——同一「定性不得超出证明范围」契约的直接反例 |
0112| 58:| K-03 | **PARTIALLY_FIXED** | 门禁行集与公式可证性全域无新缺口；证据陈述可证性残余三条（B-01 逐腿定性、B-02 窗口范围缺失、B-03 通用分组句），均为 P2/P3 呈现类，无数值或结论错误 |
0113| 78:- **问题**：腿比值离最近候选比离 1.0 更近即标 split-like，未叠加 8% 相对容差。合并腿 1.5（距候选 2 残差 25%）文本称「split-like ratio of 1.5 on 2026-03-10」；单锚点腿 2.17（8.5%）、三腿形 2.5（16.7%）、反向腿 0.6667（距 1/2 残差 33%）同然。同一比值作窗口比值时通不过容差门禁，作腿时却称 split-like，定性超出判据证明范围（判据只证明候选优于无跳变）。数值无误、结论 SUSPECTED 保守，故 P2（C-02 同类残余）。
0114| 108:- **fix-12 原始触发面**：C-01 间隙/无间隙/等值三形、C-02 原始 0.909 触发、C-03 删行 ex-date 前/恰在/后三形、C-04 UNADJUSTED/SPLIT_ADJUSTED/pre-only 三形——原始触发全部消除（C-02 残余为判据带宽 B-01）。
0115|  00_control/BUILD_LOG.md                  |   6 +
0116|  00_control/TASK_INDEX.md                 |   2 +-
0117|  05_code_review/FIX13_PROGRESS.md         |  11 +
0118|  05_code_review/FIX13_REPORT.md           |  55 +++++
0119|  evidence/test_logs/FIX13-gates.txt       | 139 +++++++++++++
0120|  src/core/evidence.ts                     |   6 +-
0121|  src/core/split-audit.ts                  |  30 ++-
0122|  tests/unit/fix11-regressions.test.ts     |   4 +-
0123|  tests/unit/fix12-regressions.test.ts     |  15 +-
0124|  tests/unit/fix13-regressions.test.ts     | 169 ++++++++++++++++
0125|  tests/unit/repro-r12-coordinator.test.ts |   4 +-
0126|  tests/unit/repro-r13-astra.test.ts       | 126 ++++++++++++
0127|  tests/unit/repro-r13-coordinator.test.ts | 338 +++++++++++++++++++++++++++++++
0128|  13 files changed, 886 insertions(+), 19 deletions(-)
0129| 
0130| exec
0131| /bin/bash -lc "node -v; head -55 scripts/verify-fixtures.mjs; git diff 757e345 HEAD -- src; head -65 tests/unit/fix13-regressions.test.ts; grep -nE 'it\\(|test\\(' tests/unit/{fix13-regressions,repro-r13*}.test.ts | tail -24" in /home/hatch/workspace/p048-establishment-r14
0132|  succeeded in 0ms:
0133| v24.22.1
0134| // T012 verify:fixtures — fail-closed fixture + frozen-literal gate.
0135| //
0136| // Checks, each printed with PASS/FAIL (any FAIL exits 1):
0137| //   1. All eight fixtures (AA-01..AA-08) carry fixture.json with id, config
0138| //      (all eight AuditConfig fields), expectedStatus in the four audit
0139| //      states, and a non-empty derivation.
0140| //   2. Each fixture's expected.json equals a fresh run of the independent
0141| //      Python oracle (oracle/reference_math.py <fixtureDir>), field for
0142| //      field — the same mechanism tests/unit/fixture-helpers.ts uses.
0143| //   3. Frozen specification literals in src/core/types.ts and audit.ts:
0144| //      REPORT_SCHEMA_VERSION, rawDataModified: false, CANDIDATE_SPLIT_RATIOS
0145| //      (2,3,4,5,10,20 and reciprocals), LIMITS (20 / 100000 / 10000 /
0146| //      250000 / 25 MiB), default tolerances (8 / 45 / 0.1 / 0.5).
0147| //
0148| // Runs under plain node (no build artifacts needed): reads files and calls
0149| // python3 for the oracle.
0150| import { execFileSync } from 'node:child_process';
0151| import { readFileSync } from 'node:fs';
0152| import { join } from 'node:path';
0153| 
0154| const ROOT = process.cwd();
0155| const FOUR_STATES = ['CONSISTENT', 'SUSPECTED_ANOMALY', 'CONFIRMED_INCONSISTENCY', 'INDETERMINATE'];
0156| const CONFIG_FIELDS = [
0157|   'priceBasis', 'volumeBasis', 'adjCloseSemantics', 'dividendsFieldSemantics',
0158|   'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct',
0159|   'sessionVolumeTolerancePct',
0160| ];
0161| 
0162| let failures = 0;
0163| function check(name, ok, detail = '') {
0164|   if (ok) {
0165|     console.log(`PASS ${name}`);
0166|   } else {
0167|     failures += 1;
0168|     console.log(`FAIL ${name}${detail ? ` — ${detail}` : ''}`);
0169|   }
0170| }
0171| 
0172| function canonical(value) {
0173|   if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
0174|   if (value !== null && typeof value === 'object') {
0175|     return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
0176|   }
0177|   return JSON.stringify(value);
0178| }
0179| 
0180| function firstDiff(actual, expected, path) {
0181|   if (canonical(actual) === canonical(expected)) return null;
0182|   if (actual === null || expected === null || typeof actual !== 'object' || typeof expected !== 'object') {
0183|     return `${path}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`;
0184|   }
0185|   if (Array.isArray(actual) !== Array.isArray(expected)) return `${path}: array/object mismatch`;
0186|   const keys = new Set([...Object.keys(actual), ...Object.keys(expected)]);
0187|   for (const key of keys) {
0188|     const diff = firstDiff(actual[key], expected[key], `${path}.${key}`);
0189| diff --git a/src/core/evidence.ts b/src/core/evidence.ts
0190| index 4868742..65f1a9d 100644
0191| --- a/src/core/evidence.ts
0192| +++ b/src/core/evidence.ts
0193| @@ -104,6 +104,7 @@ function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
0194|      + (hypothesis.priceCurrencyBasisProven
0195|        ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
0196|          + `(${ratioLabel} ${decimalToString(hypothesis.singleDayRatio)})`
0197| +        + ` (window ${hypothesis.windowStartDate} to ${hypothesis.windowEndDate})`
0198|          + (hypothesis.priceRatio.isZero()
0199|            ? ', but the pre-split median close is 0 and is not a usable price observation, '
0200|              + 'so the window-median ratio cannot be judged as a split factor.'
0201| @@ -125,7 +126,10 @@ function splitCheckHypothesisText(check: SplitEventCheck): string {
0202|      : check.expectedPostClose !== undefined
0203|        ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
0204|        : '';
0205| -  return declaration + `the window-median close ratio is ${observed}${expected}.`;
0206| +  const window = check.windowStartDate !== undefined && check.windowEndDate !== undefined
0207| +    ? ` (window ${check.windowStartDate} to ${check.windowEndDate})`
0208| +    : '';
0209| +  return declaration + `the window-median close ratio is ${observed}${expected}${window}.`;
0210|  }
0211|  
0212|  function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
0213| diff --git a/src/core/split-audit.ts b/src/core/split-audit.ts
0214| index b326474..0721f06 100644
0215| --- a/src/core/split-audit.ts
0216| +++ b/src/core/split-audit.ts
0217| @@ -101,6 +101,8 @@ export interface SplitEventCheck {
0218|    factor: SplitFactor;
0219|    preRowRefs: RowRef[];
0220|    postRowRefs: RowRef[];
0221| +  windowStartDate?: string;
0222| +  windowEndDate?: string;
0223|    /** Dropped rows falling inside the judged window (fix-2 N-13/N-14/N-15). */
0224|    droppedRowRefs: RowRef[];
0225|    preMedianClose?: Decimal;
0226| @@ -618,6 +620,10 @@ function checkSplitWindow(
0227|    const baseConclusion = splitConclusion(price, volume, config.priceTolerancePct);
0228|    return {
0229|      symbol, exDate, actionRef, factor, preRowRefs, postRowRefs, droppedRowRefs,
0230| +    ...(pre.length > 0 && post.length > 0 ? {
0231| +      windowStartDate: pre[0]!.date,
0232| +      windowEndDate: post[post.length - 1]!.date,
0233| +    } : {}),
0234|      preMedianClose, postMedianClose, preMedianVolume, postMedianVolume,
0235|      price, priceCurrencyBasisProven, commonCurrencyBasisAssumed, volume, expectedPostClose,
0236|      conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
0237| @@ -711,9 +717,12 @@ export function selectSplitCandidate(priceRatio: Decimal): SplitCandidateSelecti
0238|    return best!;
0239|  }
0240|  
0241| -function legIsSplitLike(ratio: Decimal): boolean {
0242| +function legIsSplitLike(ratio: Decimal, tolerancePct: number): boolean {
0243|    const candidate = selectSplitCandidate(ratio);
0244| -  return candidate.logResidual.lt(logResidual(ratio, new Decimal(1)));
0245| +  // R13 B-01 requires the same configured tolerance as other split matches
0246| +  // for the nearest frozen candidate. Log distance alone only showed it beat no-jump.
0247| +  return withinRelativeTolerance(ratio, candidate.factor.ratio, tolerancePct)
0248| +    && candidate.logResidual.lt(logResidual(ratio, new Decimal(1)));
0249|  }
0250|  
0251|  export type VolumeSupport = 'SUPPORTS' | 'CONTRADICTS' | 'MISSING' | 'UNDECLARED_BASIS' | 'UNPROVEN_PRICE_CURRENCY';
0252| @@ -919,7 +928,7 @@ function buildRecordedHypothesis(
0253|      legs: [{
0254|        date: current.date,
0255|        ratio: anchor.singleDayRatio,
0256| -      splitLike: legIsSplitLike(anchor.singleDayRatio),
0257| +      splitLike: legIsSplitLike(anchor.singleDayRatio, config.priceTolerancePct),
0258|      }],
0259|      priceRatio,
0260|      priceCurrencyBasisProven: check.priceCurrencyBasisProven,
0261| @@ -1051,7 +1060,15 @@ function buildMergedHypothesis(
0262|        + 'a price ratio alone can never confirm a split.',
0263|    }] : [];
0264|    const isMerged = cluster.length > 1;
0265| +  const legs = cluster.map((anchor, index) => ({
0266| +    date: index === 0 ? eventDate : rows[anchor.index]!.date,
0267| +    ratio: anchor.singleDayRatio,
0268| +    splitLike: legIsSplitLike(anchor.singleDayRatio, config.priceTolerancePct),
0269| +  }));
0270|    if (priceCurrencyBasisProven) {
0271| +    const mergeNote = legs.every((leg) => leg.splitLike)
0272| +      ? 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).'
0273| +      : 'close-ratio jumps within one window are reported as one hypothesis (combined window ratio above).';
0274|      for (const anchor of cluster) {
0275|        const previousRow = rows[anchor.index - 1]!;
0276|        const anchorRow = rows[anchor.index]!;
0277| @@ -1059,7 +1076,6 @@ function buildMergedHypothesis(
0278|        const gapRows = [...definite, ...possible];
0279|        if (!isMerged && gapRows.length === 0) continue;
0280|  
0281| -      const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
0282|        let explanation = gapRows.length > 0
0283|          ? `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`
0284|          : `Single-day close ratio into ${anchorRow.date}`;
0285| @@ -1318,11 +1334,7 @@ function buildMergedHypothesis(
0286|      windowCandidate,
0287|      singleDayRatio: first.singleDayRatio,
0288|      singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
0289| -    legs: cluster.map((anchor, index) => ({
0290| -      date: index === 0 ? eventDate : rows[anchor.index]!.date,
0291| -      ratio: anchor.singleDayRatio,
0292| -      splitLike: legIsSplitLike(anchor.singleDayRatio),
0293| -    })),
0294| +    legs,
0295|      priceRatio,
0296|      priceCurrencyBasisProven,
0297|      commonCurrencyBasisAssumed,
0298| import { describe, expect, it } from 'vitest';
0299| import Decimal from 'decimal.js';
0300| import { runAudit } from '../../src/core/audit';
0301| import { checkSplitEvent } from '../../src/core/split-audit';
0302| import {
0303|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0304| } from '../../src/core/types';
0305| import { handleAuditRequest } from '../../src/worker/audit.worker';
0306| import type { WorkerResponse } from '../../src/worker/protocol';
0307| 
0308| const CONFIG: AuditConfig = {
0309|   ...DEFAULT_AUDIT_CONFIG,
0310|   priceBasis: 'UNADJUSTED',
0311|   volumeBasis: 'UNADJUSTED',
0312|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0313|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0314| };
0315| const EVENT_DATE = '2026-03-10';
0316| 
0317| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
0318|   const encoder = new TextEncoder();
0319|   const responses: WorkerResponse[] = [];
0320|   await handleAuditRequest({
0321|     type: 'AUDIT', requestId: 'fix13', config,
0322|     files: [
0323|       {
0324|         role: 'prices', fileName: 'prices.csv',
0325|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0326|       },
0327|       {
0328|         role: 'actions', fileName: 'actions.csv',
0329|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0330|       },
0331|     ],
0332|   }, (response) => responses.push(response));
0333|   const result = responses.find((response) => response.type === 'RESULT');
0334|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0335|   return result.report;
0336| }
0337| 
0338| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0339|   const value = new Decimal(close);
0340|   return {
0341|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0342|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0343|   };
0344| }
0345| 
0346| function splitRecord(num: bigint, currency: string | undefined): CorporateAction {
0347|   return {
0348|     symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency,
0349|     splitNum: num, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0350|   };
0351| }
0352| 
0353| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0354|   return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
0355| }
0356| 
0357| function splitFinding(report: AuditReport, date = EVENT_DATE) {
0358|   const matches = report.findings.filter((entry) => entry.category === 'SPLIT' && entry.eventDate === date);
0359|   expect(matches).toHaveLength(1);
0360|   return matches[0]!;
0361| }
0362| 
0363| tests/unit/repro-r13-astra.test.ts:100:it('neighbors',()=>{
0364| tests/unit/repro-r13-astra.test.ts:101: const h=detectSplitHypotheses(rows([100,100,100,100,100,25,25,25,25,25]),[split(7),split(),split(13)],CONFIG).find(h=>h.eventDate===EVENT_DATE)!
0365| tests/unit/repro-r13-astra.test.ts:104:for(const side of ['pre','post'])it('volume '+side,()=>{
0366| tests/unit/repro-r13-astra.test.ts:107: const c=checkSplitEvent(rs,split(),CONFIG)
0367| tests/unit/repro-r13-astra.test.ts:111:it('stable mixed gap',async()=>{
0368| tests/unit/repro-r13-astra.test.ts:115:for(const anchored of [true,false])it('range '+anchored,()=>{
0369| tests/unit/repro-r13-astra.test.ts:116: const f=finding(coreReport(rows([100,100,100,100,100,...Array(5).fill(anchored?25:100)]),[split()]))
0370| tests/unit/repro-r13-astra.test.ts:121:it('neutral merge explanation',()=>{
0371| tests/unit/repro-r13-coordinator.test.ts:56:  return runAudit(
0372| tests/unit/repro-r13-coordinator.test.ts:78:  it('Q1 merged leg 1.5 (25% from candidate 2) is not labeled split-like', async () => {
0373| tests/unit/repro-r13-coordinator.test.ts:96:  it('Q2 single-anchor leg 2.17 (8.5% from candidate 2) is not labeled split-like', async () => {
0374| tests/unit/repro-r13-coordinator.test.ts:116:  it('Q3 three-leg merge: 2.5 leg (16.7% from candidate 3) is not labeled split-like', async () => {
0375| tests/unit/repro-r13-coordinator.test.ts:136:  it('Q4 reverse-direction leg 0.6667 (33% from candidate 1/2) is not labeled split-like', async () => {
0376| tests/unit/repro-r13-coordinator.test.ts:154:  it('Q5 control: leg 1.9 (within 8% of candidate 2) stays split-like', async () => {
0377| tests/unit/repro-r13-coordinator.test.ts:171:  it('Q6 control: leg 1.41 (below sqrt(2) threshold) stays neutral', async () => {
0378| tests/unit/repro-r13-coordinator.test.ts:191:  it('Q7 recorded-path window-median ratio carries its window range', async () => {
0379| tests/unit/repro-r13-coordinator.test.ts:207:  it('Q8 check-only window-median ratio carries its window range', () => {
0380| tests/unit/repro-r13-coordinator.test.ts:220:  it('Q9 control: no-record bracket dates equal the median window row dates', async () => {
0381| tests/unit/repro-r13-coordinator.test.ts:245:  it('Q10 control: dropped row on current date does not span the measurement interval', async () => {
0382| tests/unit/repro-r13-coordinator.test.ts:260:  it('Q11 control: zero pre median with post rows still discloses the common-basis assumption', () => {
0383| tests/unit/repro-r13-coordinator.test.ts:273:  it('Q12 control: zero post median presents expected value with zero-post missing evidence', () => {
0384| tests/unit/repro-r13-coordinator.test.ts:285:  it('Q13 control: deterministic serialization across two runs (merged legs + bracket)', () => {
0385| tests/unit/repro-r13-coordinator.test.ts:298:  it('Q15 neutral-leg merge evidence does not describe the jumps as split-like (B-03)', async () => {
0386| tests/unit/repro-r13-coordinator.test.ts:321:  it('Q14 control: C-01 gap variant dates the anchor ratio, window ratio scoped', async () => {
0387| 
0388| exec
0389| /bin/bash -lc 'npm run verify:fixtures | tail -5; npm test -- --no-cache tests/unit > /tmp/aa14-tests.log 2>&1; tail -12 /tmp/aa14-tests.log' in /home/hatch/workspace/p048-establishment-r14
0390| exec
0391| /bin/bash -lc "nl -ba src/core/evidence.ts | sed -n '114,178p'; grep -nE 'windowStartDate|windowEndDate|slice\\(|CONFIRMED|withinRelativeTolerance' src/core/split-audit.ts; sed -n '1,64p' tests/unit/repro-r13-astra.test.ts; grep -n 'it(' tests/unit/fix13-regressions.test.ts; grep -n 'priceTolerancePct' src/core/{types,audit}.ts; tail /tmp/aa14-tests.log" in /home/hatch/workspace/p048-establishment-r14
0392|  succeeded in 252ms:
0393|    114	}
0394|    115	
0395|    116	function splitCheckHypothesisText(check: SplitEventCheck): string {
0396|    117	  const { factor } = check;
0397|    118	  const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
0398|    119	  if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
0399|    120	
0400|    121	  const observed = check.price.observedRatio !== undefined
0401|    122	    ? decimalToString(check.price.observedRatio)
0402|    123	    : 'unavailable';
0403|    124	  const expected = check.preMedianClose?.isZero()
0404|    125	    ? ', and no expected post-split median close can be judged because the pre-split median close is 0 and is not a usable price observation'
0405|    126	    : check.expectedPostClose !== undefined
0406|    127	      ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
0407|    128	      : '';
0408|    129	  const window = check.windowStartDate !== undefined && check.windowEndDate !== undefined
0409|    130	    ? ` (window ${check.windowStartDate} to ${check.windowEndDate})`
0410|    131	    : '';
0411|    132	  return declaration + `the window-median close ratio is ${observed}${expected}${window}.`;
0412|    133	}
0413|    134	
0414|    135	function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
0415|    136	  const { candidate, eventDate, firstObservedDate, gapDroppedPrices, legs, priceRatio } = hypothesis;
0416|    137	  const volume = hypothesis.volumeRatio !== undefined
0417|    138	    ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
0418|    139	    : '';
0419|    140	  // Fix-4 K-02 record-existence tiers (fix-5 L-05 adds
0420|    141	  // 'not-provided'): the absent tier and the off-date-only
0421|    142	  // unknown variant both rule out an event-date split record.
0422|    143	  const recordNote = hypothesis.recordExistence === 'dropped'
0423|    144	    ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
0424|    145	    : hypothesis.recordExistence === 'unknown'
0425|    146	      ? hypothesis.unknownOffDateOnly
0426|    147	        ? 'with no split action record for the event date. The dropped rows with unresolved symbol attribution '
0427|    148	          + `are reliably dated ${hypothesis.offDateUnknownDates?.join(', ')}. `
0428|    149	          + 'Whether they belong to this symbol cannot be determined.'
0429|    150	        : 'with no usable split action record; whether one exists cannot be determined '
0430|    151	          + '(dropped rows with unknown attribution may include one).'
0431|    152	      : hypothesis.recordExistence === 'not-provided'
0432|    153	        ? 'with no usable split action record; no actions file was provided, so whether '
0433|    154	          + 'one exists cannot be determined.'
0434|    155	        : hypothesis.actionsUnavailableCode !== undefined
0435|    156	          ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
0436|    157	          : 'with no split action record.';
0437|    158	  // Fix-9 F-01: when a certain price row dropped inside the anchor
0438|    159	  // gap dates the event earlier than the first surviving post-jump
0439|    160	  // row, say so; the move is first observed on firstObservedDate.
0440|    161	  let observedNote = '';
0441|    162	  if (firstObservedDate !== eventDate) {
0442|    163	    observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
0443|    164	      + 'the audit dropped price data dated in between, '
0444|    165	      + 'so the first day of the move cannot be proven.';
0445|    166	  } else if (gapDroppedPrices?.length) {
0446|    167	    const gapText = droppedPriceGapText(
0447|    168	      gapDroppedPrices, `between the previous surviving row and ${eventDate}`,
0448|    169	    );
0449|    170	    observedNote = ` ${gapText.charAt(0).toUpperCase()}${gapText.slice(1)}, so the first day of the move cannot be proven.`;
0450|    171	  }
0451|    172	  if (!hypothesis.priceCurrencyBasisProven) {
0452|    173	    return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
0453|    174	      + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
0454|    175	  }
0455|    176	  let move: string;
0456|    177	  if (legs.length === 1) {
0457|    178	    const leg = legs[0]!;
0458| 4:  relativeResidual, withinRelativeTolerance,
0459| 80:    pre: rows.slice(Math.max(preFloor, start - SPLIT_WINDOW_SIZE), start),
0460| 81:    post: rows.slice(start, Math.min(postCeiling, start + SPLIT_WINDOW_SIZE)),
0461| 104:  windowStartDate?: string;
0462| 105:  windowEndDate?: string;
0463| 210:    side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
0464| 239:    withinRelativeTolerance(observed, candidate, tolerancePct)
0465| 240:    && !withinRelativeTolerance(candidate, expected, tolerancePct));
0466| 250: * (input is not sufficient) and cannot stay CONFIRMED (the deviation may
0467| 255:  if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
0468| 438:      return 'CONFIRMED_INCONSISTENCY';
0469| 535:        + gapText.charAt(0).toUpperCase() + gapText.slice(1)
0470| 568:        formulaId: 'SPLIT.PRICE_DEVIATION_UNCONFIRMED',
0471| 624:      windowStartDate: pre[0]!.date,
0472| 625:      windowEndDate: post[post.length - 1]!.date,
0473| 724:  return withinRelativeTolerance(ratio, candidate.factor.ratio, tolerancePct)
0474| 749:  windowStartDate: string;
0475| 751:  windowEndDate: string;
0476| 814:  return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
0477| 836:    if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
0478| 864:  return { pre: rows.slice(preStart, firstIndex), post: rows.slice(lastIndex, postEnd) };
0479| 922:    windowStartDate: pre[0]!.date,
0480| 923:    windowEndDate: post[post.length - 1]!.date,
0481| 968:  const interior = rows.slice(first.index, last.index);
0482| 1022:  if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
0483| 1331:    windowStartDate: pre[0]!.date,
0484| 1332:    windowEndDate: post[post.length - 1]!.date,
0485| import { describe, expect, it } from 'vitest';
0486| import Decimal from 'decimal.js';
0487| import { runAudit } from '../../src/core/audit';
0488| import { serializeReport } from '../../src/io/export';
0489| import {
0490|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0491| } from '../../src/core/types';
0492| import { handleAuditRequest } from '../../src/worker/audit.worker';
0493| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0494| 
0495| const CONFIG: AuditConfig = {
0496|   ...DEFAULT_AUDIT_CONFIG,
0497|   priceBasis: 'UNADJUSTED',
0498|   volumeBasis: 'UNADJUSTED',
0499|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0500|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0501| };
0502| const EVENT_DATE = '2026-03-10';
0503| const ASSUMPTION = 'assumes a common currency basis';
0504| 
0505| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
0506|   const encoder = new TextEncoder();
0507|   const files: WorkerRequest['files'] = [
0508|     {
0509|       role: 'prices', fileName: 'prices.csv',
0510|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0511|     },
0512|     {
0513|       role: 'actions', fileName: 'actions.csv',
0514|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0515|     },
0516|   ];
0517|   const responses: WorkerResponse[] = [];
0518|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
0519|   const result = responses.find((r) => r.type === 'RESULT');
0520|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0521|   return result.report;
0522| }
0523| 
0524| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0525|   const value = new Decimal(close);
0526|   return {
0527|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0528|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0529|   };
0530| }
0531| 
0532| function action(
0533|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
0534|   currency: string | undefined, exDate = EVENT_DATE,
0535| ): CorporateAction {
0536|   return {
0537|     symbol: 'X', exDate, actionType, currency,
0538|     cashAmount: amount === undefined ? undefined : new Decimal(amount),
0539|     sourceFile: 'actions:actions.csv', sourceRow,
0540|   };
0541| }
0542| 
0543| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0544|   return runAudit(
0545|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0546|   );
0547| }
0548| 
0549| 57:  return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
0550| 67:  it('the leg criterion follows the configured tolerance, not a hard-coded 8%', async () => {
0551| 91:  it('check path with no post rows presents no window range and no ratio', () => {
0552| 106:  it('recorded zero-median text keeps the ratio label and adds the window range', () => {
0553| 125:  it('a cluster whose legs are all split-like keeps the split-like jumps sentence', async () => {
0554| 145:  it('a mixed cluster uses the neutral sentence on every leg evidence, including the split-like leg', async () => {
0555| src/core/types.ts:91:  priceTolerancePct: number;
0556| src/core/types.ts:104:  priceTolerancePct: 8,
0557| src/core/types.ts:422:    'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct', 'sessionVolumeTolerancePct',
0558| 
0559| > actionaudit@0.1.0 test
0560| > vitest run --no-cache tests/unit
0561| 
0562| 
0563|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r14
0564| 
0565|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 676ms
0566|    ❯ distribution downgrades and grouping (T007) (7)
0567|      × accumulates multipliers across ex-dates in line with the oracle 321ms
0568| 
0569| exec
0570| /bin/bash -lc "grep -m3 -E 'Error|EPERM' /tmp/aa14-tests.log; sed -n '65,88p' tests/unit/repro-r13-astra.test.ts; sed -n '176,201p' src/core/evidence.ts; sed -n '420,437p' src/core/types.ts; ls tests/unit/*fixture*; grep -h expectedStatus tests/fixtures/AA*/fixture.json" in /home/hatch/workspace/p048-establishment-r14
0571|  succeeded in 20ms:
0572| const p=(d:number,c:number)=>`X,2026-03-${String(d).padStart(2,'0')},${c},${c},${c},${c},${c},100,EUR`
0573| const bad=(d:number)=>p(d,50).replace(',50,',',bad,')
0574| const possible=p(8,50).replace('2026-03-08','invalid')
0575| const record=['X,2026-03-10,stock_split,,4,1,EUR']
0576| const pre=[p(6,100),p(7,100),p(8,100)]
0577| const post=[p(11,25),p(12,25),p(13,25),p(14,25)]
0578| import { detectSplitHypotheses, checkSplitEvent } from '../../src/core/split-audit'
0579| const day=(i:number)=>'2026-03-'+String(i).padStart(2,'0')
0580| const rows=(cs:number[])=>cs.map((c,i)=>price(day(i+5),c,i+2,'EUR'))
0581| const split=(d=10)=>({...action('stock_split',undefined,d,'EUR',day(d)),splitNum:4n,splitDen:1n})
0582| const finding=(r:AuditReport)=>r.findings.find(f=>f.category==='SPLIT')!
0583| for(const x of [1.2,1.42,1.5,2.5,7.07,.65,.909,2,1.84,2.16]){
0584|  for(const merged of [true,false])it((merged?'merged ':'single ')+x,()=>{
0585|  const a=Math.round(x*1000)
0586|  const k=x<1?.94:x===2.5?1.045:x===2||x===1.84||x===2.16?1:1.078
0587|  const cs=merged?[a,a,a,a,a,1000,a/4,a/4,a/4,a/4,a/4]:
0588|  [a*k*k,a*k*k,a*k*k,a*k,a,1000,1000/k,1000/k/k,1000/k/k,1000/k/k]
0589|  const f=finding(coreReport(rows(cs),[]))
0590|  if(!merged && [1.2,.909].includes(x)){expect(f).toBeUndefined();return}
0591|  console.log(f?.status,f?.hypothesis)
0592|  expect(f.status).toMatch(/SUSPECTED|INDETERMINATE/)
0593|  expect(f.hypothesis).toContain('window '+day(5)+' to '+day(cs.length+4))
0594|  expect(f.hypothesis).toContain('ratio of '+x+' on '+day(10))
0595|  expect(f.hypothesis.includes('split-like ratio of '+x+' on')).toBe([2,1.84,2.16].includes(x))
0596|   let move: string;
0597|   if (legs.length === 1) {
0598|     const leg = legs[0]!;
0599|     const description = leg.splitLike ? 'split-like ratio' : 'close ratio';
0600|     move = `by a ${description} of ${decimalToString(leg.ratio)} on ${leg.date}, `
0601|       + `a window-median ratio of ${decimalToString(priceRatio)}`;
0602|   } else {
0603|     const legMoves = legs.map(({ date, ratio, splitLike }, index) => {
0604|       const description = splitLike ? 'split-like ratio' : 'close ratio';
0605|       const further = index === 0 ? '' : 'further ';
0606|       return `by a ${further}${description} of ${decimalToString(ratio)} on ${date}`;
0607|     });
0608|     const separator = legMoves.length === 2 ? ' and ' : ', and ';
0609|     move = legMoves.slice(0, -1).join(', ') + separator + legMoves[legMoves.length - 1]
0610|       + `, a combined window ratio of ${decimalToString(priceRatio)}`;
0611|   }
0612|   return `${hypothesis.symbol} close moved ${move} `
0613|     + `(window ${hypothesis.windowStartDate} to ${hypothesis.windowEndDate}; `
0614|     + `candidate ${candidate.num}:${candidate.den}${volume}) `
0615|     + recordNote + observedNote;
0616| }
0617| 
0618| function splitCode(status: AuditStatus): string | undefined {
0619|   return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
0620| }
0621| 
0622| 
0623|   for (const field of [
0624|     'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct', 'sessionVolumeTolerancePct',
0625|   ]) {
0626|     const tolerance = value[field];
0627|     if (typeof tolerance !== 'number' || !Number.isFinite(tolerance) || tolerance < 0) {
0628|       problems.push(`config.${field} must be a finite, non-negative number`);
0629|     }
0630|   }
0631|   return problems;
0632| }
0633| 
0634| function validateArray(
0635|   value: unknown,
0636|   path: string,
0637|   problems: string[],
0638|   validateEntry: (entry: unknown, entryPath: string, problems: string[]) => void,
0639| ): void {
0640| tests/unit/fixture-helpers.ts
0641|   "expectedStatus": "CONSISTENT",
0642|   "expectedStatus": "CONSISTENT",
0643|   "expectedStatus": "SUSPECTED_ANOMALY",
0644|   "expectedStatus": "CONSISTENT",
0645|   "expectedStatus": "INDETERMINATE",
0646|   "expectedStatus": "INDETERMINATE",
0647|   "expectedStatus": "SUSPECTED_ANOMALY",
0648|   "expectedStatus": "INDETERMINATE",
0649| 
0650| exec
0651| /bin/bash -lc "npm run verify:fixtures | grep FAIL | head -2; tail -15 /tmp/aa14-tests.log; which python3; ls node_modules/.bin | grep esbuild; cat tests/unit/fixture-helpers.ts | head -75; sed -n '826,843p' src/core/split-audit.ts" in /home/hatch/workspace/p048-establishment-r14
0652|  succeeded in 3116ms:
0653| FAIL AA-01 oracle run — Error: spawnSync python3 EPERM
0654| FAIL AA-02 oracle run — Error: spawnSync python3 EPERM
0655|      × AA-04: oracle output equals the hand-derived expected values 199ms
0656|      × AA-05: oracle output equals the hand-derived expected values 204ms
0657|      × AA-06: oracle output equals the hand-derived expected values 201ms
0658|      × AA-07: oracle output equals the hand-derived expected values 124ms
0659|      × AA-08: oracle output equals the hand-derived expected values 178ms
0660|      × is deterministic: repeated oracle runs are byte-identical 207ms
0661|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 192ms
0662|      × orders bars by actual instant across differing UTC offsets 193ms
0663|      × keeps file order for bars sharing the same instant 217ms
0664|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 183ms
0665|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 124ms
0666|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 175ms
0667|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 121ms
0668|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 192ms
0669|      × never confirms a split without an action record (AA-03 guard) 189ms
0670| /usr/bin/python3
0671| esbuild
0672| import Decimal from 'decimal.js';
0673| import { execFileSync } from 'node:child_process';
0674| import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
0675| import { tmpdir } from 'node:os';
0676| import { join } from 'node:path';
0677| import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
0678| import type { AuditConfig, CorporateAction, IntradayBar, PriceRow } from '../../src/core/types';
0679| 
0680| const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');
0681| 
0682| export interface LoadedFixture {
0683|   id: string;
0684|   prices: PriceRow[];
0685|   actions: CorporateAction[];
0686|   intraday: IntradayBar[];
0687|   config: AuditConfig;
0688|   expected: Record<string, unknown>;
0689|   fixture: Record<string, unknown>;
0690| }
0691| 
0692| function readFixtureFile(id: string, name: string): string {
0693|   return readFileSync(join(process.cwd(), 'tests', 'fixtures', id, name), 'utf8');
0694| }
0695| 
0696| export function loadFixture(id: string): LoadedFixture {
0697|   const fixture = JSON.parse(readFixtureFile(id, 'fixture.json')) as Record<string, unknown>;
0698|   const expected = JSON.parse(readFixtureFile(id, 'expected.json')) as Record<string, unknown>;
0699|   const prices = parsePricesCsv(readFixtureFile(id, 'prices.csv'), 'prices.csv');
0700|   const actions = parseActionsCsv(readFixtureFile(id, 'actions.csv'), 'actions.csv');
0701|   let intraday: IntradayBar[] = [];
0702|   try {
0703|     const parsed = parseIntradayCsv(readFixtureFile(id, 'intraday.csv'), 'intraday.csv');
0704|     intraday = parsed.rows;
0705|   } catch {
0706|     intraday = [];
0707|   }
0708|   for (const result of [prices, actions]) {
0709|     const errors = result.issues.filter((issue) => issue.severity === 'ERROR');
0710|     if (errors.length > 0) throw new Error(`${id} fixture parse errors: ${JSON.stringify(errors)}`);
0711|   }
0712|   return {
0713|     id,
0714|     prices: prices.rows,
0715|     actions: actions.rows,
0716|     intraday,
0717|     config: fixture.config as AuditConfig,
0718|     expected,
0719|     fixture,
0720|   };
0721| }
0722| 
0723| export function runOracle(fixtureDir: string): Record<string, unknown> {
0724|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encoding: 'utf8' });
0725|   return JSON.parse(stdout) as Record<string, unknown>;
0726| }
0727| 
0728| // Fixed-seed perturbation sweep generator (Book §11), shared by the
0729| // hypothesis sweep and the Worker-path sweep (R-19) so both exercise
0730| // exactly the same 1000 cases.
0731| export const PERTURBATION_SEED = 20261213;
0732| 
0733| export function mulberry32(seed: number): () => number {
0734|   let state = seed >>> 0;
0735|   return () => {
0736|     state = (state + 0x6d2b79f5) >>> 0;
0737|     let t = state;
0738|     t = Math.imul(t ^ (t >>> 15), t | 1);
0739|     t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
0740|     return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
0741|   };
0742| }
0743| 
0744| export function perturbationPriceRows(random: () => number): PriceRow[] {
0745|   const dates = Array.from({ length: 14 }, (_, index) =>
0746|     `2026-03-${String(2 + index).padStart(2, '0')}`,
0747| function findAnchors(
0748|   rows: PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
0749| ): JumpAnchor[] {
0750|   const anchors: JumpAnchor[] = [];
0751|   for (let index = 1; index < rows.length; index += 1) {
0752|     const previous = rows[index - 1]!;
0753|     const current = rows[index]!;
0754|     if (previous.close.lte(0) || current.close.lte(0)) continue;
0755|     const singleDayRatio = previous.close.div(current.close);
0756|     // Anchor on an actual overnight jump; the window median below does the scoring.
````

