## evidence/review/fix10_2_codex_output.txt (part 2/3)
SHA-256: d1a3e5596d2b47e01a9a43e0cd5a2efefc62b8800114216a36f70f009b75c17c
Bytes: 304486
Lines: 5646
Part: 2/3, lines 1561-3662

````text
1561|  * missing row references inherit the finding's own anchor refs (taken from
1562|  * the underlying check), and an empty array gains an explicit scan entry.
1563|  */
1564| function ensureEvidence(
1565|   items: readonly EvidenceItem[],
1566|   fallbackRefs: readonly RowRef[],
1567|   scanFormulaId: string,
1568|   scanExplanation: string,
1569| ): EvidenceItem[] {
1570|   const copied = copyEvidence(items).map((item) =>
1571|     item.rowRefs.length > 0 ? item : { ...item, rowRefs: fallbackRefs.map((ref) => ({ ...ref })) },
1572|   );
1573|   if (copied.length === 0) {
1574|     copied.push({
1575|       formulaId: scanFormulaId,
1576|       observed: 'none',
1577|       rowRefs: fallbackRefs.map((ref) => ({ ...ref })),
1578|       explanation: scanExplanation,
1579|     });
1580|   }
1581|   return copied;
1582| }
1583| 
1584| function ensureStrings(items: readonly string[], fallback: string): string[] {
1585|   return items.length > 0 ? [...items] : [fallback];
1586| }
1587| 
1588| function refKey(ref: RowRef): string {
1589|   return `${ref.file}\u0000${ref.row}`;
1590| }
1591| 
1592| const UNPROVEN_SPLIT_CURRENCY_TEXT =
1593|   'the window price currency basis is unproven, so the window price ratios cannot be judged.';
1594| 
1595| function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
1596|   const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
1597|   let observed = '';
1598|   if (firstObservedDate !== eventDate) {
1599|     observed = gapDroppedPrices?.length
1600|       ? `, first observed in the surviving price rows on trading day ${firstObservedDate}; `
1601|         + droppedPriceGapText(gapDroppedPrices)
1602|       : `, first observed on trading day ${firstObservedDate}`;
1603|   }
1604|   return (
1605|     `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
1606|     + `${eventDate}${observed}; `
1607|     + (hypothesis.priceCurrencyBasisProven
1608|       ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
1609|         + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
1610|       : UNPROVEN_SPLIT_CURRENCY_TEXT)
1611|   );
1612| }
1613| 
1614| function splitCheckHypothesisText(check: SplitEventCheck): string {
1615|   const { factor } = check;
1616|   const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
1617|   if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
1618| 
1619|   const observed = check.price.observedRatio !== undefined
1620|     ? decimalToString(check.price.observedRatio)
1621|     : 'unavailable';
1622|   const expected = check.expectedPostClose !== undefined
1623|     ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
1624|     : '';
1625|   return declaration + `the window-median close ratio is ${observed}${expected}.`;
1626| }
1627| 
1628| function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
1629|   const { candidate } = hypothesis;
1630|   const volume = hypothesis.volumeRatio !== undefined
1631|     ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
1632|     : '';
1633|   // Fix-4 K-02 record-existence tiers (fix-5 L-05 adds
1634|   // 'not-provided'): the absent tier and the off-date-only
1635|   // unknown variant both rule out an event-date split record.
1636|   const recordNote = hypothesis.recordExistence === 'dropped'
1637|     ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
1638|     : hypothesis.recordExistence === 'unknown'
1639|       ? hypothesis.unknownOffDateOnly
1640|         ? 'with no split action record for the event date. The dropped rows with unresolved symbol attribution '
1641|           + `are reliably dated ${hypothesis.offDateUnknownDates?.join(', ')}. `
1642|           + 'Whether they belong to this symbol cannot be determined.'
1643|         : 'with no usable split action record; whether one exists cannot be determined '
1644|           + '(dropped rows with unknown attribution may include one).'
1645|       : hypothesis.recordExistence === 'not-provided'
1646|         ? 'with no usable split action record; no actions file was provided, so whether '
1647|           + 'one exists cannot be determined.'
1648|         : hypothesis.actionsUnavailableCode !== undefined
1649|           ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
1650|           : 'with no split action record.';
1651|   // Fix-9 F-01: when a certain price row dropped inside the anchor
1652|   // gap dates the event earlier than the first surviving post-jump
1653|   // row, say so; the move is first observed on firstObservedDate.
1654|   const observedNote = hypothesis.firstObservedDate !== hypothesis.eventDate
1655|     ? ` The move is first observed on trading day ${hypothesis.firstObservedDate}; `
1656|       + 'the audit dropped price data dated in between, '
1657|       + 'so the first day of the move cannot be proven.'
1658|     : '';
1659|   if (!hypothesis.priceCurrencyBasisProven) {
1660|     return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
1661|       + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
1662|   }
1663|   return (
1664|     `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
1665| 
1666|  succeeded in 40ms:
1667|     const key = `${action.symbol}\u0000${action.exDate}`;
1668|     const group = groups.get(key) ?? { symbol: action.symbol, exDate: action.exDate, actions: [] };
1669|     group.actions.push(action);
1670|     groups.set(key, group);
1671|   }
1672|   return [...groups.values()].sort((a, b) =>
1673|     compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1674| }
1675| 
1676| function participatesInCurrencyBasis(row: CorporateAction | PriceRow): boolean {
1677|   return !('cashAmount' in row && row.cashAmount?.isZero());
1678| }
1679| 
1680| function currencyBasis<T extends CorporateAction | PriceRow>(rows: readonly T[], universeUndeclared: boolean) {
1681|   const declared = new Set<string>();
1682|   const undeclared: T[] = [];
1683|   for (const row of rows) {
1684|     if (!participatesInCurrencyBasis(row)) continue;
1685|     if (row.currency === undefined) undeclared.push(row);
1686|     else declared.add(row.currency);
1687|   }
1688|   return { declared, undeclared, comparable: declared.size <= 1 && (universeUndeclared || undeclared.length === 0) };
1689| }
1690| 
1691| export function distributionCompletenessText(commonCurrencyBasisAssumed: boolean): string {
1692|   return commonCurrencyBasisAssumed
1693|     ? 'The distribution inputs and semantics declarations are complete apart from currency declarations: '
1694|       + 'no currency is declared for the compared rows, so this check assumes a common currency basis.'
1695|     : 'The distribution inputs and semantics declarations are complete.';
1696| }
1697| 
1698| function rowIdentities(rows: readonly (CorporateAction | PriceRow)[]): string {
1699|   return rows.map((row) => `${row.sourceFile}:${row.sourceRow}`).join(', ');
1700| }
1701| 
1702| function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
1703|   const sums = new Map<string | undefined, Decimal>();
1704|   for (const row of rows) {
1705|     sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
1706|   }
1707|   const declared = [...sums.keys()].filter((currency) => currency !== undefined).sort(compareText);
1708|   return [...declared, ...(sums.has(undefined) ? [undefined] : [])]
1709|     .map((currency) => `${currency ?? 'undeclared'} ${decimalToString(sums.get(currency)!)}`).join(' + ');
1710| }
1711| 
1712| interface EventAmounts {
1713|   ordinary: Decimal;
1714|   capitalGain: Decimal;
1715|   unknown: Decimal;
1716| }
1717| 
1718| function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
1719|   switch (kind) {
1720|     case 'ORDINARY_ONLY':
1721|     const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
1722|       certain && isReliableCash(entry) && entry.exDate === date);
1723|     const otherDateProvenCash = droppedAffecting.filter(({ entry }) =>
1724|       isReliableCash(entry) && isOtherDate(entry));
1725|     const attributionUnknownCash = droppedAffecting.filter(({ entry, certain }) =>
1726|       isReliableCash(entry) && !(certain && entry.exDate === date) && !isOtherDate(entry));
1727|     const unknownTypeThisDate = droppedAffecting.filter(({ entry }) =>
1728|       !entry.reliableActionType && entry.reliableDate && entry.exDate === date);
1729|     const unknownTypeOtherDate = droppedAffecting.filter(({ entry }) =>
1730|       !entry.reliableActionType && isOtherDate(entry));
1731|     const unknownTypeUnattributed = droppedAffecting.filter(({ entry }) =>
1732|       !entry.reliableActionType && !entry.reliableDate);
1733|     return {
1734|       certainCashDropped, otherDateProvenCash, attributionUnknownCash,
1735|       unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
1736|     };
1737|   };
1738|   const currentDroppedCash = classifyDroppedCash(exDate);
1739| 
1740|   // Interval-level aggregates: ex-dates sharing one (prevRow, exRow)
1741|   // observation interval are judged jointly (R-03), so the conclusion
1742|   // inputs come from the whole cluster, not this ex-date alone.
1743|   const clusterActions = cluster.groups.flatMap((entry) => entry.actions);
1744|   // Missing amounts, zero amounts, and absent categories add no currency participant.
1745|   const clusterAmountRows = clusterActions.filter(
1746|     (action) => action.cashAmount !== undefined && participatesInCurrencyBasis(action),
1747|   );
1748|   const priceRows = [prevRow, exRow].filter((row) => row !== undefined);
1749|   const universe = [...clusterAmountRows, ...priceRows];
1750|   const universeUndeclared = universe.every((row) => row.currency === undefined);
1751|   const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
1752|   const currencyConflict = currencies.size > 1;
1753|   const clusterEvents = cluster.groups.map((entry) => {
1754|     const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
1755|       (certain && row.exDate === entry.exDate) || !(row.reliableDate && row.exDate !== entry.exDate));
1756|     const category = (actionType: string) => {
1757|       const droppedUnknown = possibleDropped.some(({ entry: row }) =>
1758|         !row.reliableActionType || row.actionType === actionType);
1759|       const rows = entry.actions.filter((action) => action.actionType === actionType);
1760|       const amountRows = rows.filter(
1761|         (action): action is CorporateAction & { cashAmount: Decimal } => action.cashAmount !== undefined,
1762|       cashCapGainDroppedUnknown,
1763|       rocDroppedUnknown: rocCoverage.droppedUnknown,
1764|       amountsDroppedUnknown: cashCapGainDroppedUnknown || rocCoverage.droppedUnknown || unknownCoverage.droppedUnknown,
1765|       amountsComplete: cashCapGainComplete && complete(rocCoverage) && complete(unknownCoverage),
1766|       subtractionComparable,
1767|       ordinaryBasis,
1768|       ordinaryComputable,
1769|       missingOrdinaryRows,
1770|       ordinary,
1771|       capitalGain: capGainCoverage.amount,
1772|       unknown: unknownCoverage.amount,
1773|     };
1774|   });
1775|   const provenNegativeDates = includesCapitalGains
1776|     ? clusterEvents.filter((event) => event.cashCapGainComplete && event.subtractionComparable && event.ordinary.lt(0))
1777|       .map((event) => event.exDate)
1778|     : [];
1779|   const currentEvent = clusterEvents.find((event) => event.exDate === exDate)!;
1780|   const hasUnknownDistribution = currentEvent.unknownRows.length > 0;
1781|   const {
1782|     cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
1783|     ordinaryBasis, ordinaryComputable, missingOrdinaryRows,
1784|   } = currentEvent;
1785|   const presentCategory = ({ amountRows, amount, basis, missingAmountRows }: typeof cashCoverage) => {
1786|     const subtotal = basis.comparable ? decimalToString(amount) : currencyBreakdown(amountRows);
1787|     if (missingAmountRows.length === 0) return subtotal;
1788|     return amountRows.length === 0 ? 'unknown' : `unknown (usable subtotal ${subtotal})`;
1789|   };
1790|   const categoryPresentations = {
1791|     cashDividend: presentCategory(cashCoverage),
1792|     capitalGain: presentCategory(capGainCoverage),
1793|     returnOfCapital: presentCategory(rocCoverage),
1794|     unknown: presentCategory(unknownCoverage),
1795|   };
1796|   const cashDividendAmount = cashCoverage.amount;
1797|   const capitalGainAmount = capGainCoverage.amount;
1798|   const returnOfCapitalAmount = rocCoverage.amount;
1799|   const unknownAmount = unknownCoverage.amount;
1800|   const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
1801|   const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
1802|   const ordinaryUncomputableReason = ordinaryComputable ? undefined
1803|     : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
1804|       : ordinaryCurrencyConflict ? 'not computable (conflicting currencies)'
1805|         : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
1806|   const ordinaryAmount = currentEvent.ordinary;
1807|   const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
1808|   const clusterHasUnknown = clusterEvents.some((event) => event.unknownRows.length > 0);
1809|   const clusterReturnOfCapital = sumDecimals(clusterEvents.map((event) => event.rocCoverage.amount));
1810|   const clusterCapitalGain = sumDecimals(clusterEvents.map((event) => event.capitalGain));
1811|   const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
1812|     || dropped.length > 0;
1813| 
1814|   const prevClose = prevRow?.close;
1815|   let fPrev: Decimal | undefined;
1816|   let fEx: Decimal | undefined;
1817|   let mObserved: Decimal | undefined;
1818|   if (prevRow?.adjClose !== undefined && prevClose !== undefined) {
1819|     fPrev = ratioOrUndefined(prevRow.adjClose, prevClose);
1820|   }
1821|   if (exRow?.adjClose !== undefined) {
1822|     fEx = ratioOrUndefined(exRow.adjClose, exRow.close);
1823|   }
1824|   if (fPrev !== undefined && fEx !== undefined) {
1825|     mObserved = ratioOrUndefined(fPrev, fEx);
1826|   }
1827| 
1828|   // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
1829| 
1830|   // An incomplete group's amounts already make missingAmount true for
1831|   // the whole interval, even when its usable records suggest a negative.
1832|   const theoryBroken = missingAmount || !priceComparisonProven || provenNegativeDates.length > 0;
1833|   const computable = mDistribution !== undefined && priceComparisonProven && !missingAmount && !splitFactorUnknown;
1834|   const computableKinds = new Set<DistributionInterpretationKind>();
1835|   if (provenNegativeDates.length === 0) {
1836|     const cashRows = clusterEvents.flatMap((event) => event.cashCoverage.amountRows);
1837|     const totalRows = [...cashRows, ...clusterEvents.flatMap((event) => event.capGainCoverage.amountRows)];
1838|     const unknownCountedRows = [...totalRows, ...clusterEvents.flatMap((event) => event.unknownCoverage.amountRows)];
1839|     const cashComplete = clusterEvents.every((event) => event.cashComplete);
1840|     const cashCapGainComplete = clusterEvents.every((event) => event.cashCapGainComplete);
1841|     if ((includesCapitalGains ? cashCapGainComplete : cashComplete)
1842|       && currencyBasis(includesCapitalGains ? totalRows : cashRows, universeUndeclared).comparable) {
1843|       computableKinds.add('ORDINARY_ONLY');
1844|     }
1845|     if (cashCapGainComplete && currencyBasis(totalRows, universeUndeclared).comparable) {
1846|       computableKinds.add('TOTAL');
1847|       computableKinds.add('DOUBLE_COUNT');
1848|     }
1849|     if (cashCapGainComplete && clusterEvents.every((event) => event.unknownComplete)
1850|       && currencyBasis(unknownCountedRows, universeUndeclared).comparable) {
1851|       computableKinds.add('UNKNOWN_COUNTED');
1852|     }
1853|   }
1854|   const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
1855|   const commonCurrencyBasisAssumed = universeUndeclared && (
1856|     interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
1857|     || provenNegativeDates.length > 0
1858|     || [cashCoverage, capGainCoverage, rocCoverage, unknownCoverage].some(
1859|       ({ basis, amountRows }) => basis.comparable && amountRows.length >= 2,
1860|     )
1861|     || (includesCapitalGains && ordinaryComputable
1862|       && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
1863|   );
1864|   const outcome = distributionConclusion(
1865|     computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
1866|     interpretations, config, provenNegativeDates,
1867|   );
1868|   const { code, conditionalNote } = outcome;
1869|   // Fix-2 N-15: dropped price rows inside the interval downgrade the
1870|   // conclusion (CONSISTENT -> INDETERMINATE, CONFIRMED -> SUSPECTED).
1871|   const conclusion = droppedPrices.length > 0
1872|     ? downgradeForDroppedRows(outcome.conclusion)
1873|     : outcome.conclusion;
1874| 
1875|   const priceRefs: RowRef[] = [];
1876|   if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
1877|   if (exRow !== undefined) priceRefs.push(rowRef(exRow));
1878|   const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
1879| 
1880|   // Fix-6 J-01/J-05: report the same date-scoped subsets the amount
1881|   // computation uses. Reliable dates exclude event-date candidacy
1882|   // even when the symbol or type is unknown.
1883|   const {
1884|     certainCashDropped, attributionUnknownCash, otherDateProvenCash,
1885|     unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
1886|       explanation:
1887|         `The known split factor product ${decimalToString(splitFactorProduct)} is not provably complete because `
1888|         + `dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
1889|         + `(${droppedIdentities(droppedPossibleSplits)}) may be further split records, so the stripped multiplier is unknown.`,
1890|     });
1891|   }
1892|   if (joint && prevClose !== undefined && !prevClose.isZero()) {
1893|     const perEvent = clusterEvents.map((event) => {
1894|       if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
1895|         return `${event.exDate}: D=unknown, multiplier=unknown`;
1896|       }
1897|       const total = kindAmount('TOTAL', event);
1898|       const multiplier = priceComparisonProven ? decimalToString(new Decimal(1).minus(total.div(prevClose))) : 'unknown';
1899|       return `${event.exDate}: D=${decimalToString(total)}, multiplier=${multiplier}`;
1900|     });
1901|     const unknownEventAmounts = clusterEvents.some((event) => !event.cashCapGainComplete);
1902|     // theoryBroken covers missing amounts (including categories outside D),
1903|     // an unproven currency basis, and negated theories.
1904|     const jointComparable = !theoryBroken && mDistribution !== undefined;
1905|     const jointLimitations = [
1906|       unknownEventAmounts
1907|         ? 'The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
1908|         : 'The joint comparison cannot be completed.',
1909|     ];
1910|     if (!unknownEventAmounts && missingAmount) {
1911|       jointLimitations.push(clusterEvents.some((event) => !event.amountsComplete)
1912|         ? 'Other distribution amounts are unknown.'
1913|         : 'Dropped distribution records leave the interval incomplete.');
1914|     }
1915|     if (currencyConflict) {
1916|       jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
1917|     } else if (!priceComparisonProven) {
1918|       jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
1919|     }
1920|     if (provenNegativeDates.length > 0) {
1921|       const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
1922|       jointLimitations.push(
1923|         `The INCLUDES_CAPITAL_GAINS theory is negated for ${dateLabel} ${provenNegativeDates.join(', ')} `
1924|         + 'because the records contradict the declared semantics.',
1925|       );
1926|     }
1927|     if (mDistribution === undefined) {
1928|       jointLimitations.push('The observed distribution multiplier is unavailable.');
1929|     }
1930|     supportingEvidence.push({
1931|       formulaId: 'DIST.INTERVAL_JOINT',
1932|       observed: perEvent.join('; '),
1933|       rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
1934|       explanation:
1935|         `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
1936|         + (jointComparable
1937|           ? 'multipliers are multiplied together and compared once with the single observed '
1938|     );
1939|   }
1940|   if (droppedPossibleSplits.length > 0) {
1941|     missingEvidence.push(
1942|       `The split factor is unknown: dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
1943|       + `(${droppedIdentities(droppedPossibleSplits)}) may be split records in the interval.`,
1944|     );
1945|   }
1946|   if (droppedPrices.length > 0) {
1947|     missingEvidence.push(
1948|       `${intervalCoverageText(droppedPricesAffecting, 'price row')} before the audit `
1949|       + `(${droppedPrices.map((entry) => entry.code).join(', ')}); `
1950|       + 'the interval input is incomplete.',
1951|     );
1952|   }
1953|   if (currencyConflict) {
1954|     missingEvidence.push(
1955|       `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
1956|     );
1957|   }
1958|   if (!priceComparisonProven) {
1959|     const undeclaredAmounts = clusterAmountRows.filter((row) => row.currency === undefined);
1960|     const undeclaredPrices = priceRows.filter((row) => row.currency === undefined);
1961|     const undeclaredRows = [
1962|       ...(undeclaredAmounts.length > 0
1963|         ? [`amount ${undeclaredAmounts.length === 1 ? 'row' : 'rows'} ${rowIdentities(undeclaredAmounts)}`] : []),
1964|       // The byte-identical R9 control pins the existing label for two undeclared prices.
1965|       ...(undeclaredPrices.length > 0
1966|         ? [`price ${undeclaredPrices.length === 1 ? 'row' : 'row(s)'} ${rowIdentities(undeclaredPrices)}`] : []),
1967|     ];
1968|     if (undeclaredRows.length > 0) {
1969|       missingEvidence.push(
1970|         `Currency is not declared for ${undeclaredRows.join(' and ')}, `
1971|         + 'so a common pricing basis for the amounts and prices cannot be proven.',
1972|       );
1973|     }
1974|   }
1975|   if (config.adjCloseSemantics === 'UNKNOWN') {
1976|     missingEvidence.push('The Adj Close semantics are undeclared.');
1977|   }
1978|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
1979|     missingEvidence.push('The Dividends field semantics are undeclared.');
1980|   }
1981|   if (config.priceBasis === 'UNKNOWN') {
1982|     missingEvidence.push(
1983|       'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
1984|       + 'basis cannot be verified.',
1985|     );
1986|   }
1987|   if (currentGroupProvenNegative) {
1988|     missingEvidence.push(
1989| 
1990|  succeeded in 114ms:
1991|   requestId: string, actions: string[], prices = DISTRIBUTION_PRICES,
1992|   category: AuditFinding['category'] = 'DISTRIBUTION',
1993| ): Promise<AuditFinding[]> {
1994|   const encoder = new TextEncoder();
1995|   const request: WorkerRequest = {
1996|     type: 'AUDIT',
1997|     requestId,
1998|     config: INCLUDES,
1999|     files: [
2000|       {
2001|         role: 'prices',
2002|         fileName: 'prices.csv',
2003|         bytes: encoder.encode([
2004|           'symbol,date,open,high,low,close,adj_close,volume,currency',
2005|           ...prices,
2006|         ].join('\n')).buffer,
2007|       },
2008|       {
2009|         role: 'actions',
2010|         fileName: 'actions.csv',
2011|         bytes: encoder.encode([
2012|           'symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
2013|           ...actions,
2014|         ].join('\n')).buffer,
2015|       },
2016|     ],
2017|   };
2018|   const responses: WorkerResponse[] = [];
2019|   await handleAuditRequest(request, (response) => responses.push(response));
2020|   const result = responses.find((response) => response.type === 'RESULT');
2021|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
2022|   return result.report.findings.filter((finding) => finding.category === category);
2023| }
2024| 
2025| describe('fix7-1 distribution evidence', () => {
2026|   it('withholds the derived ordinary amount and contradiction for a single mixed-currency group', async () => {
2027|     const [finding] = await runWorker('fix7-single-currency-conflict', [
2028|       'X,2026-03-10,cash_dividend,2,,,USD',
2029|       'X,2026-03-10,capital_gain_distribution,3,,,EUR',
2030|     ]);
2031|     expect(finding!.status).toBe('INDETERMINATE');
2032|     expect(finding!.hypothesis).toContain('ordinary not computable (conflicting currencies)');
2033|     expect(finding!.hypothesis).not.toMatch(/ordinary\s+-?\d|total-distribution expectation/);
2034|     const record = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.ACTION_RECORD')!;
2035|     expect(record.observed).toBe(
2036|       'cashDividend=2, ordinary=not computable (conflicting currencies), capitalGain=3, returnOfCapital=0, unknown=0',
2037|     );
2038|     expect(record.explanation).toContain('the ordinary amount cannot be derived by subtraction');
2039|     expect(finding!.counterEvidence.map((item) => item.formulaId))
2040|       .not.toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
2041|   });
2042| 
2043|   it('retains D but withholds the multiplier for an internally comparable group in a currency conflict', async () => {
2044|     const [finding] = await runWorker('fix7-joint-currency-conflict', [
2045|       'X,2026-03-10,cash_dividend,2,,,USD',
2046|   return findings[0]!;
2047| }
2048| 
2049| function evidence(finding: AuditFinding, formulaId: string) {
2050|   return [...finding.supportingEvidence, ...finding.counterEvidence].find((item) => item.formulaId === formulaId);
2051| }
2052| 
2053| function expectWithheldMultiplier(finding: AuditFinding) {
2054|   expect(finding.hypothesis).not.toContain('total-distribution expectation');
2055|   expect(evidence(finding, 'DIST.MULTIPLIER_MATCH')).toBeUndefined();
2056|   expect(evidence(finding, 'DIST.MULTIPLIER_MISMATCH')).toBeUndefined();
2057| }
2058| 
2059| describe('fix8-1 distribution currency basis', () => {
2060|   it.each([
2061|     { cash: 2, gain: 3, direction: 'contradiction' },
2062|     { cash: 2, gain: 1, direction: 'CONSISTENT' },
2063|     { cash: 4, gain: 1, direction: 'CONFIRMED_INCONSISTENCY' },
2064|   ])('withholds $direction with an undeclared cash participant', async ({ cash, gain }) => {
2065|     const finding = await findingFor([
2066|       `X,2026-03-10,cash_dividend,${cash},,,`,
2067|       `X,2026-03-10,capital_gain_distribution,${gain},,,EUR`,
2068|     ]);
2069| 
2070|     expect(finding.status).toBe('INDETERMINATE');
2071|     expect(evidence(finding, 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBeUndefined();
2072|     expectWithheldMultiplier(finding);
2073|     const reason = 'not computable (currency not declared for actions:actions.csv:2)';
2074|     const record = evidence(finding, 'DIST.ACTION_RECORD');
2075|     expect(record?.observed).toContain(`cashDividend=undeclared ${cash}, ordinary=${reason}`);
2076|     expect(record?.explanation).toMatch(/actions:actions\.csv:2.*common pricing basis cannot be proven.*the ordinary amount cannot be derived by subtraction/);
2077|     expect(finding.hypothesis).toContain(`ordinary ${reason}`);
2078|     expect(finding.missingEvidence.join(' ')).toMatch(/amount row actions:actions\.csv:2.*common pricing basis/);
2079|   });
2080| 
2081|   it.each([
2082|     { basis: 'all undeclared', currency: '' },
2083|     { basis: 'declared consistent', currency: 'EUR' },
2084|   ])('can confirm a match on the $basis basis', async ({ currency }) => {
2085|     const finding = await findingFor([
2086|       `X,2026-03-10,cash_dividend,2,,,${currency}`,
2087|       `X,2026-03-10,capital_gain_distribution,1,,,${currency}`,
2088|     ], distributionPrices(currency));
2089| 
2090|     expect(finding.status).toBe('CONSISTENT');
2091|     expect(finding.hypothesis).toContain('total-distribution expectation 0.98 (ordinary 1, capital gain 1)');
2092|     expect(evidence(finding, 'DIST.ACTION_RECORD')?.observed).toBe(
2093|       'cashDividend=2, ordinary=1, capitalGain=1, returnOfCapital=0, unknown=0',
2094|     );
2095|     expect(evidence(finding, 'DIST.MULTIPLIER_MATCH')).toMatchObject({ observed: '0.98', expected: '0.98' });
2096|   });
2097| 
2098|   it.each([
2099|     { field: 'cashDividend', category: 'cash_dividend' },
2100|     { field: 'returnOfCapital', category: 'return_of_capital' },
2101|     { field: 'capitalGain', category: 'capital_gain_distribution' },
2102|     { field: 'unknown', category: 'unknown_cash_distribution' },
2103|   ])('shows a currency breakdown for mixed $category amounts', async ({ field, category }) => {
2104|     const finding = await findingFor([
2105|       `X,2026-03-10,${category},2,,,USD`,
2106|       `X,2026-03-10,${category},3,,,EUR`,
2107|     ], distributionPrices('USD'), 'DISTRIBUTION', 'ORDINARY_ONLY');
2108| 
2109|     expect(finding.status).toBe('INDETERMINATE');
2110|     expectWithheldMultiplier(finding);
2111|     const record = evidence(finding, 'DIST.ACTION_RECORD');
2112|     expect(record?.observed.split(', ')).toContain(`${field}=EUR 3 + USD 2`);
2113|     expect(record?.observed).not.toContain(`${field}=5`);
2114|     if (field === 'cashDividend') {
2115|       expect(record?.observed).toContain('ordinary=not computable (conflicting currencies)');
2116|       expect(finding.hypothesis).toContain('ordinary not computable (conflicting currencies)');
2117|     }
2118|     if (field === 'returnOfCapital') {
2119|       expect(evidence(finding, 'DIST.RETURN_OF_CAPITAL')?.observed).toBe('EUR 3 + USD 2');
2120|     }
2121|     if (field === 'capitalGain') {
2122|       expect(finding.hypothesis).toContain('capital gain EUR 3 + USD 2');
2123|     }
2124|   });
2125| 
2126|   it('withholds the price comparison when an endpoint price is undeclared', async () => {
2127|     const finding = await findingFor([
2128|       'X,2026-03-10,cash_dividend,2,,,EUR',
2129|     ], distributionPrices('EUR', ''));
2130| 
2131|     expect(finding.status).toBe('INDETERMINATE');
2132|     expect(evidence(finding, 'DIST.ACTION_RECORD')?.observed).toContain('cashDividend=2, ordinary=2,');
2133|     expect(finding.missingEvidence.join(' ')).toMatch(/price row prices:prices\.csv:3.*common pricing basis/);
2134|     expectWithheldMultiplier(finding);
2135|   });
2136| 
2137|   it('retains the contradiction for comparable EUR amounts even when prices are USD', async () => {
2138|     const finding = await findingFor([
2139|       'X,2026-03-10,cash_dividend,2,,,EUR',
2140|       'X,2026-03-10,capital_gain_distribution,3,,,EUR',
2141|       'X,2026-03-11,cash_dividend,4,,,EUR',
2142|     ], distributionPrices('USD'));
2143| 
2144|     expect(finding.status).toBe('INDETERMINATE');
2145|     expect(evidence(finding, 'DIST.FIELD_SEMANTICS_CONTRADICTION')?.observed)
2146|       .toBe('cashDividend=2, capitalGain=3, derivedOrdinary=-1');
2147|     expect(evidence(finding, 'DIST.INTERVAL_JOINT')?.observed)
2148|       .toBe('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown');
2149|     expect(finding.missingEvidence).toContain('Conflicting currencies (EUR, USD) prevent comparing amounts with prices.');
2150|     expectWithheldMultiplier(finding);
2151|   });
2152| 
2153|   it('keeps internally comparable joint amounts and withholds partial amounts and multipliers', async () => {
2154|     const finding = await findingFor([
2155|       'X,2026-03-10,cash_dividend,2,,,',
2156|       'X,2026-03-11,cash_dividend,4,,,EUR',
2157|     ]);
2158| 
2159|     expect(finding.status).toBe('INDETERMINATE');
2160|     const joint = evidence(finding, 'DIST.INTERVAL_JOINT');
2161|     expect(joint?.observed)
2162| import { describe, expect, it } from 'vitest';
2163| import Decimal from 'decimal.js';
2164| import { runAudit } from '../../src/core/audit';
2165| import { checkDistributionEvents } from '../../src/core/distribution-audit';
2166| import {
2167|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditInput, type AuditReport, type CorporateAction,
2168|   type DroppedRow, type IntradayBar, type PriceRow,
2169| } from '../../src/core/types';
2170| import { handleAuditRequest } from '../../src/worker/audit.worker';
2171| import type { WorkerResponse } from '../../src/worker/protocol';
2172| 
2173| const CONFIG: AuditConfig = {
2174|   ...DEFAULT_AUDIT_CONFIG,
2175|   priceBasis: 'UNADJUSTED',
2176|   volumeBasis: 'UNADJUSTED',
2177|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
2178|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
2179| };
2180| const EVENT_DATE = '2026-03-10';
2181| 
2182| async function workerReport(prices: PriceRow[], actionLines: string[] = []) {
2183|   const encoder = new TextEncoder();
2184|   const responses: WorkerResponse[] = [];
2185|   await handleAuditRequest({
2186|     type: 'AUDIT', requestId: 'fix9-currency', config: CONFIG,
2187|     files: [
2188|       {
2189|         role: 'prices', fileName: 'prices.csv',
2190|         bytes: encoder.encode([
2191|           'symbol,date,open,high,low,close,adj_close,volume,currency',
2192|           ...prices.map((p) => [p.symbol, p.date, p.open, p.high, p.low, p.close, p.adjClose, p.volume, p.currency].join(',')),
2193|         ].join('\n')).buffer,
2194|       },
2195|       {
2196|         role: 'actions', fileName: 'actions.csv',
2197|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actionLines].join('\n')).buffer,
2198|       },
2199|     ],
2200|   }, (response) => responses.push(response));
2201|   const result = responses.find((response) => response.type === 'RESULT');
2202|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
2203|   return result.report;
2204| }
2205| 
2206| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
2207|   const value = new Decimal(close);
2208|   return {
2209|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value, adjClose: value,
2210|     volume: BigInt(100 / close), sourceFile: 'prices:prices.csv', sourceRow,
2211|   };
2212| }
2213| 
2214| function mergedPrices(interiorCurrency: string | undefined): PriceRow[] {
2215|   return [100, 100, 100, 50, 25, 25, 25].map((close, index) =>
2216|     price(`2026-03-${String(index + 7).padStart(2, '0')}`, close, index + 2, index === 3 ? interiorCurrency : 'EUR'));
2217| }
2218| 
2219| function splitFinding(report: AuditReport) {
2220|   const findings = report.findings.filter((finding) => finding.category === 'SPLIT' && finding.eventDate === EVENT_DATE);
2221|   expect(findings).toHaveLength(1);
2222|   return findings[0]!;
2223| }
2224| 
2225| function corePrices(): PriceRow[] {
2226|   return [
2227|     { ...price('2026-03-09', 100, 2, 'EUR'), adjClose: new Decimal(98) },
2228|     price('2026-03-13', 100, 3, 'EUR'),
2229|   ];
2230| }
2231| 
2232| function action(
2233|   actionType: CorporateAction['actionType'], amount: number, sourceRow: number, currency: string | undefined,
2234| ): CorporateAction {
2235|   return {
2236|     symbol: 'X', exDate: EVENT_DATE, actionType, currency, cashAmount: new Decimal(amount),
2237|     sourceFile: 'actions:actions.csv', sourceRow,
2238|   };
2239| }
2240| 
2241| describe('fix9-1 merged split window currency basis', () => {
2242|   it.each([
2243|     { currency: undefined, label: 'undeclared' },
2244|     { currency: 'USD', label: 'USD' },
2245|   ])('withholds both ratios when the interior price row is $label', async ({ currency, label }) => {
2246|     const prices = mergedPrices(currency);
2247|     // Worker validation drops declared currency conflicts before the split audit.
2248|     const report = currency === undefined
2249|       ? await workerReport(prices)
2250|       : runAudit({ prices, actions: [], intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
2251|     const finding = splitFinding(report);
2252|     const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];
2253| 
2254|     expect(finding.status).toBe('INDETERMINATE');
2255|     expect(finding.code).toBeUndefined();
2256|     const formulaIds = evidence.map(({ formulaId }) => formulaId);
2257|     expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO');
2258|     expect(formulaIds).not.toContain('SPLIT.HYPOTHESIS.PRICE_RATIO');
2259|     const blocker = evidence.find(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN');
2260|     expect(blocker?.observed).toContain(`prices:prices.csv:5 (${label})`);
2261|     expect(blocker?.rowRefs).toContainEqual({ file: 'prices:prices.csv', row: 5 });
2262|   });
2263| 
2264|   it('gates the hypothesis through the Worker when validation drops the USD interior row', async () => {
2265|     const finding = splitFinding(await workerReport(mergedPrices('USD')));
2266|     const evidence = [...finding.supportingEvidence, ...finding.counterEvidence];
2267| drwxrwx--- 1 root root 1210 Dec 13 08:32 node_modules
2268| /usr/bin/node
2269| /opt/hatch-image/bin/npm
2270| 
2271| exec
2272| /bin/bash -lc "rg -n 'function .*Gap|priceGap|gapDropped|commonCurrencyBasisAssumed|const joint|ordinaryRows' src/core/{split-audit,distribution-audit,evidence}.ts
2273| sed -n '265,390p;483,517p;587,606p;905,1050p;1080,1148p;1295,1342p' src/core/split-audit.ts
2274| sed -n '1,18p;139,173p' src/core/evidence.ts
2275| sed -n '518,556p' src/core/distribution-audit.ts" in /home/hatch/workspace/p048-establishment-fix10
2276|  succeeded in 0ms:
2277| src/core/evidence.ts:92:  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
2278| src/core/evidence.ts:95:    observed = gapDroppedPrices?.length
2279| src/core/evidence.ts:97:        + droppedPriceGapText(gapDroppedPrices)
2280| src/core/evidence.ts:212:        splitWindowCompletenessText(hypothesis.commonCurrencyBasisAssumed),
2281| src/core/evidence.ts:242:        splitWindowCompletenessText(check.commonCurrencyBasisAssumed),
2282| src/core/evidence.ts:292:  const joint = check.intervalExDates.length > 1
2283| src/core/evidence.ts:338:      distributionCompletenessText(check.commonCurrencyBasisAssumed),
2284| src/core/distribution-audit.ts:85:  commonCurrencyBasisAssumed: boolean;
2285| src/core/distribution-audit.ts:169:export function distributionCompletenessText(commonCurrencyBasisAssumed: boolean): string {
2286| src/core/distribution-audit.ts:170:  return commonCurrencyBasisAssumed
2287| src/core/distribution-audit.ts:459:  const joint = cluster.groups.length > 1;
2288| src/core/distribution-audit.ts:678:  const commonCurrencyBasisAssumed = universeUndeclared && (
2289| src/core/distribution-audit.ts:896:    const jointComparable = !theoryBroken && mDistribution !== undefined;
2290| src/core/distribution-audit.ts:897:    const jointLimitations = [
2291| src/core/distribution-audit.ts:1195:    missingEvidence.push(distributionCompletenessText(commonCurrencyBasisAssumed));
2292| src/core/distribution-audit.ts:1221:    commonCurrencyBasisAssumed,
2293| src/core/split-audit.ts:112:  commonCurrencyBasisAssumed: boolean;
2294| src/core/split-audit.ts:328:function gapDroppedPriceRows(
2295| src/core/split-audit.ts:347:export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
2296| src/core/split-audit.ts:476:export function splitWindowCompletenessText(commonCurrencyBasisAssumed: boolean): string {
2297| src/core/split-audit.ts:477:  return commonCurrencyBasisAssumed
2298| src/core/split-audit.ts:505:  const commonCurrencyBasisAssumed = price.observedRatio !== undefined
2299| src/core/split-audit.ts:519:    const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
2300| src/core/split-audit.ts:604:  if (missingEvidence.length === 0) missingEvidence.push(splitWindowCompletenessText(commonCurrencyBasisAssumed));
2301| src/core/split-audit.ts:610:    price, priceCurrencyBasisProven, commonCurrencyBasisAssumed, volume, expectedPostClose,
2302| src/core/split-audit.ts:715:  gapDroppedPrices?: readonly GapDroppedPrice[];
2303| src/core/split-audit.ts:726:  commonCurrencyBasisAssumed: boolean;
2304| src/core/split-audit.ts:873:  const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
2305| src/core/split-audit.ts:874:  const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
2306| src/core/split-audit.ts:880:    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
2307| src/core/split-audit.ts:888:    commonCurrencyBasisAssumed: check.commonCurrencyBasisAssumed,
2308| src/core/split-audit.ts:944:  const commonCurrencyBasisAssumed = priceCurrencyBasisProven
2309| src/core/split-audit.ts:955:  const gapDroppedDates = dropped
2310| src/core/split-audit.ts:962:  const eventDate = gapDroppedDates[0] ?? current.date;
2311| src/core/split-audit.ts:1182:  if (commonCurrencyBasisAssumed) {
2312| src/core/split-audit.ts:1255:    commonCurrencyBasisAssumed,
2313|   post: readonly PriceRow[],
2314|   date: string,
2315|   lowerInclusive?: string,
2316|   upperExclusive?: string,
2317| ): boolean {
2318|   if (lowerInclusive !== undefined && date < lowerInclusive) return false;
2319|   if (upperExclusive !== undefined && date >= upperExclusive) return false;
2320|   if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
2321|   if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
2322|   return true;
2323| }
2324| 
2325| /**
2326|  * Dropped rows bearing on one split window (fix-2, scoped by the
2327|  * fix-3 per-field reliability contract): price rows dated inside the
2328|  * window (N-15), dropped split records whose ex-date the window
2329|  * covers (N-13), and dropped action rows of unrecognized or
2330|  * unreliable type (N-14 — possibly splits; the window-coverage test
2331|  * includes the same-exDate case). Reliably-known cash rows cannot
2332|  * affect a split factor and are excluded. Scoping uses reliable
2333|  * fields only: a reliable symbol different from the check's excludes
2334|  * the row, a reliable date outside the window excludes it, and an
2335|  * unreliable field is treated as unknown (the row may belong to the
2336|  * window). Each result records whether attribution to this window is
2337|  * certain, for evidence wording (fix-3 ruling 5).
2338|  */
2339| function affectingDroppedRows(
2340|   symbol: string,
2341|   pre: readonly PriceRow[],
2342|   post: readonly PriceRow[],
2343|   bounds: WindowBounds,
2344|   droppedPrices: readonly DroppedRow[],
2345|   droppedActions: readonly DroppedRow[],
2346| ): AffectingDroppedRow[] {
2347|   const affecting: AffectingDroppedRow[] = [];
2348|   for (const entry of droppedPrices) {
2349|     if (droppedSymbolExcluded(entry, symbol)) continue;
2350|     const inScope = entry.reliableDate && entry.date !== undefined
2351|       ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
2352|       : undefined;
2353|     if (inScope === false) continue;
2354|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
2355|   }
2356|   for (const entry of droppedActions) {
2357|     // Reliably-known cash rows cannot affect a split factor; split
2358|     // records and rows whose type is unrecognized or unreliable
2359|     // (possibly splits) can.
2360|     if (entry.reliableActionType && entry.actionType !== undefined
2361|       && CASH_ACTION_TYPES.has(entry.actionType)) continue;
2362|     if (droppedSymbolExcluded(entry, symbol)) continue;
2363|     const inScope = entry.reliableDate && entry.exDate !== undefined
2364|       ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
2365|       : undefined;
2366|     if (inScope === false) continue;
2367|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
2368|   }
2369|   return affecting;
2370| }
2371| 
2372| type GapDroppedPrice =
2373|   | { date: string; identity: string; certain: true }
2374|   | { identity: string; certain: false };
2375| 
2376| function gapDroppedPriceRows(
2377|   dropped: readonly AffectingDroppedRow[], exDate: string, firstSurvivingDate: string,
2378| ) {
2379|   const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
2380|   const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
2381|   for (const { entry, certain } of dropped) {
2382|     if (entry.role !== 'prices') continue;
2383|     const date = entry.date;
2384|     const identity = droppedRowIdentity(entry);
2385|     if (!entry.reliableDate) {
2386|       possible.push({ entry, identity, certain: false });
2387|     } else if (date !== undefined && exDate <= date && date < firstSurvivingDate) {
2388|       if (certain) definite.push({ entry, date, identity, certain: true });
2389|       else possible.push({ entry, identity, certain: false });
2390|     }
2391|   }
2392|   return { definite, possible };
2393| }
2394| 
2395| export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
2396|   const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
2397|   const possible = rows.filter((row) => !row.certain);
2398|   const clauses: string[] = [];
2399|   if (definite.length > 0) {
2400|     clauses.push(
2401|       `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
2402|       + `(${definite.map(({ identity }) => identity).join(', ')}) `
2403|       + `${definite.length === 1 ? 'falls' : 'fall'} between the ex-date and that row`,
2404|     );
2405|   }
2406|   if (possible.length > 0) {
2407|     clauses.push(
2408|       `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
2409|       + 'may fall between the ex-date and that row',
2410|     );
2411|   }
2412|   return clauses.join(', and ');
2413| }
2414| 
2415| function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
2416|   return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
2417| }
2418| 
2419| /**
2420|  * Fix-3 ruling 5 wording, per-row by fix-4 K-05: certain coverage is
2421|  * stated as falling in the scope; coverage that rests on an
2422|  * unreliable attribution field is stated as possibly falling in it,
2423|  * never as certain; a mixed set states both, each tied to its rows.
2424|  */
2425| function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
2426|   // Fix-8 G-07 same-family: the certain-coverage verb agrees with
2427|   // the dropped set's actual count, as in the distribution templates.
2428|   return droppedCoverageText(
2429|     dropped,
2430|     dropped.length === 1 ? 'falls in the judged window' : 'fall in the judged window',
2431|     'may fall in the judged window (attribution unknown)',
2432|   );
2433| }
2434| 
2435| function droppedWindowEvidence(
2436|   dropped: readonly AffectingDroppedRow[], rowRefs: RowRef[], hasMedians: boolean,
2437| ): { evidence: EvidenceItem; missing: string } {
2438|   const prices = dropped.filter(({ entry }) => entry.role === 'prices');
2439| function checkSplitWindow(
2440|   { pre, post }: ReturnType<typeof priceWindows>, action: ValidSplitAction, config: AuditConfig,
2441|   dropped: readonly AffectingDroppedRow[] = [],
2442|   pricesUnavailableCode?: string,
2443| ): SplitEventCheck {
2444|   const { symbol, exDate, splitNum, splitDen } = action;
2445|   const factor = splitFactor(splitNum, splitDen);
2446|   const actionRef = rowRef(action);
2447|   const preRowRefs = pre.map(rowRef);
2448|   const postRowRefs = post.map(rowRef);
2449|   const windowRows = [...pre, ...post];
2450|   const currencyEvidence = unprovenWindowCurrencyEvidence(
2451|     windowRows, 'SPLIT.CURRENCY_BASIS_UNPROVEN', droppedCurrencyConflictRows(dropped),
2452|   );
2453|   const priceCurrencyBasisProven = currencyEvidence === undefined;
2454|   const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
2455|   const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
2456|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
2457|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
2458|   const price = priceCurrencyBasisProven
2459|     ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
2460|     : { basis: config.priceBasis };
2461|   const commonCurrencyBasisAssumed = price.observedRatio !== undefined
2462|     && windowRows.every((row) => row.currency === undefined);
2463|   const volume = checkSide(
2464|     config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
2465|   );
2466| 
2467|   let expectedPostClose: Decimal | undefined;
2468|   if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
2469|   if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
2470| 
2471|   const actionRecordRefs = [actionRef];
2472|   const firstPost = post[0];
2473|   let firstPostEvidence = '';
2474|   if (pre.length === 0 || post.length === 0) {
2475|     missingEvidence.push('The price window needs rows both before and on or after the ex-date.');
2476|   }
2477|   if (pricesUnavailableCode !== undefined) {
2478|     missingEvidence.push(
2479|       `The prices file is unavailable (${pricesUnavailableCode}); `
2480|       + 'no usable price rows could be read for the window.',
2481|     );
2482|   }
2483|   if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
2484|   if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
2485|   if (volume.basis === 'UNKNOWN') {
2486|     missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
2487|   }
2488|   if (preMedianVolume?.isZero()) {
2489|     missingEvidence.push('A zero pre-split median volume prevents computing the volume ratio.');
2490|   }
2491|   if (missingEvidence.length === 0) missingEvidence.push(splitWindowCompletenessText(commonCurrencyBasisAssumed));
2492| 
2493|   const baseConclusion = splitConclusion(price, volume, config.priceTolerancePct);
2494| function buildMergedHypothesis(
2495|   rows: PriceRow[],
2496|   cluster: JumpAnchor[],
2497|   prevAnchorIndex: number | undefined,
2498|   nextAnchorIndex: number | undefined,
2499|   config: AuditConfig,
2500|   droppedPrices: readonly DroppedRow[] = [],
2501|   droppedActions: readonly DroppedRow[] = [],
2502|   actionsUnavailableCode?: string,
2503|   actionsNotProvided = false,
2504| ): SplitHypothesis | undefined {
2505|   const first = cluster[0]!;
2506|   const last = cluster[cluster.length - 1]!;
2507|   const previous = rows[first.index - 1]!;
2508|   const current = rows[first.index]!;
2509|   const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
2510|   const interior = rows.slice(first.index, last.index);
2511|   // Fix-2: dropped rows inside the hypothesis window downgrade like
2512|   // any split check (the no-record cap already keeps this at
2513|   // SUSPECTED or below, so the downgrade is recorded as evidence and
2514|   // missing input). Computed before the currency gate and the
2515|   // record-existence evidence: fix-4 K-02 five-tier wording needs
2516|   // the dropped action rows, and fix-9 F-01 puts certain
2517|   // currency-conflict price drops inside the gate set.
2518|   const dropped = affectingDroppedRows(
2519|     current.symbol, pre, post,
2520|     {
2521|       prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
2522|       nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
2523|     },
2524|     droppedPrices, droppedActions,
2525|   );
2526|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
2527|   const gateRows = [...pre, ...interior, ...post];
2528|   const currencyEvidence = unprovenWindowCurrencyEvidence(
2529|     gateRows, 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN',
2530|     droppedCurrencyConflictRows(dropped),
2531|   );
2532|   const priceCurrencyBasisProven = currencyEvidence === undefined;
2533|   const commonCurrencyBasisAssumed = priceCurrencyBasisProven
2534|     && gateRows.every((row) => row.currency === undefined);
2535|   // Fix-9 F-01: a certain price row dropped inside the first anchor
2536|   // gap (between the last pre-jump row and the first post-jump row)
2537|   // for a currency conflict is a complete price observation rejected
2538|   // only for its currency declaration: the series contains an
2539|   // observation on that day, so the move's first leg is dated there.
2540|   // The event is dated to the earliest such day; firstObservedDate
2541|   // keeps the first surviving post-jump row, and the hypothesis text
2542|   // discloses the difference. Rows dropped for unusable values carry
2543|   // no observation to date a leg to and do not shift the event date.
2544|   const gapDroppedDates = dropped
2545|     .filter(({ entry, certain }) =>
2546|       certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT'
2547|       && entry.reliableDate && entry.date !== undefined
2548|       && entry.date > previous.date && entry.date < current.date)
2549|     .map(({ entry }) => entry.date!)
2550|     .sort();
2551|   const eventDate = gapDroppedDates[0] ?? current.date;
2552| 
2553|   // The scan locates potentially relevant windows by their raw close values.
2554|   // Candidate-based evidence requires a proven window currency basis.
2555|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
2556|   const postMedianClose = medianDecimal(post.map((row) => row.close));
2557|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
2558|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
2559|   if (priceRatio === undefined) return undefined;
2560| 
2561|   const windowCandidate = selectSplitCandidate(priceRatio);
2562|   if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
2563|     return undefined;
2564|   }
2565|   // The anchoring jump itself must sit closer to the candidate than to no
2566|   // jump. For a merged cluster the relevant jump is the combined overnight
2567|   // move (product of the single-day ratios): one leg of a two-day move can
2568|   // sit marginally closer to no-jump while the combined move is split-like.
2569|   const combinedJump = cluster.reduce(
2570|     (product, anchor) => product.mul(anchor.singleDayRatio),
2571|     new Decimal(1),
2572|   );
2573|   if (
2574|     logResidual(combinedJump, windowCandidate.factor.ratio)
2575|       .gt(logResidual(combinedJump, new Decimal(1)))
2576|   ) {
2577|     return undefined;
2578|   }
2579| 
2580|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
2581|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
2582|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
2583|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
2584|     : undefined;
2585|   const volumeSupport = priceCurrencyBasisProven
2586|     ? hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config)
2587|     : 'UNPROVEN_PRICE_CURRENCY';
2588| 
2589|   const preRowRefs = pre.map(rowRef);
2590|   const postRowRefs = post.map(rowRef);
2591|   const windowRefs = [...preRowRefs, ...postRowRefs];
2592| 
2593|   const supportingEvidence: EvidenceItem[] = priceCurrencyBasisProven ? [{
2594|     formulaId: 'SPLIT.HYPOTHESIS.PRICE_RATIO',
2595|     observed: decimalToString(priceRatio),
2596|     expected: decimalToString(windowCandidate.factor.ratio),
2597|     rowRefs: windowRefs,
2598|     explanation:
2599|       'The window-median price ratio is within tolerance of the candidate split ratio; '
2600|       + 'a price ratio alone can never confirm a split.',
2601|   }] : [];
2602|   if (priceCurrencyBasisProven && cluster.length > 1) {
2603|     for (const anchor of cluster) {
2604|       supportingEvidence.push({
2605|         formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
2606|         observed: decimalToString(anchor.singleDayRatio),
2607|         rowRefs: [rowRef(rows[anchor.index - 1]!), rowRef(rows[anchor.index]!)],
2608|         explanation:
2609|           `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
2610|           + 'within one window are reported as one hypothesis (combined window ratio above).',
2611|       });
2612|     }
2613|   }
2614|   // Fix-6 J-04: evidence inherits the main computation's window,
2615|   // symbol and type constraints. Within that window a reliable
2616|   // date excludes event-date candidacy even if symbol or type is
2617|   // unknown. Unreliable symbol attribution can still leave the
2618|   // window input for this symbol incomplete.
2619|   const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
2620|   const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
2621|   const isCertainSplit = ({ entry, certain }: AffectingDroppedRow): boolean =>
2622|     certain && entry.reliableActionType && entry.actionType !== undefined
2623|     && SPLIT_TYPES.has(entry.actionType);
2624|   const certainSplitDropped = droppedActionRows.filter((row) =>
2625|     isCertainSplit(row) && row.entry.exDate === current.date);
2626|   const offDateSplitDropped = droppedActionRows.filter((row) =>
2627|     isCertainSplit(row) && row.entry.exDate !== current.date);
2628|   const unknownActionRows = droppedActionRows.filter((row) => !isCertainSplit(row));
2629|   const isOffDate = ({ entry }: AffectingDroppedRow): boolean =>
2630|     entry.reliableDate && entry.exDate !== current.date;
2631|   const offDateUnknownRows = unknownActionRows.filter(isOffDate);
2632|   const eventDateUnknownRows = unknownActionRows.filter((row) => !isOffDate(row));
2633|   const offDateSymbolUnknownRows = offDateUnknownRows.filter(({ entry }) => !entry.reliableSymbol);
2634|   const recordExistence: SplitHypothesis['recordExistence'] =
2635|     actionsNotProvided ? 'not-provided'
2636|       : actionsUnavailableCode !== undefined ? 'unavailable'
2637|         : certainSplitDropped.length > 0 ? 'dropped'
2638|           : eventDateUnknownRows.length > 0 || offDateSymbolUnknownRows.length > 0 ? 'unknown'
2639|             : 'absent';
2640|   const offDateSplitSentences = offDateSplitDropped
2641|     .map(({ entry }) =>
2642|       `A dropped split record dated ${entry.exDate} (${droppedRowIdentity(entry)}) falls in the `
2643|       + `judged window; whether it relates to this ${priceCurrencyBasisProven ? 'jump' : 'observed price move'} is unknown.`)
2644|     .join(' ');
2645| 
2646|   const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
2647|     ? {
2648|       formulaId: 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD',
2649|       observed: `split action record provided but dropped (${droppedSplitText})`,
2650|       rowRefs: droppedSplitRefs,
2651|       explanation:
2652|         'A corporate action record declares a split at this date, but it was dropped '
2653|         + `during parsing or validation, so its declared ratio cannot be used and ${unconfirmed}.`,
2654|     }
2655|     : recordExistence === 'unknown'
2656|       ? {
2657|         formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
2658|         observed: (unknownOffDateOnly
2659|           ? `no split record for the event date; symbol attribution of off-date dropped ${unresolvedRows} undetermined`
2660|           : 'split record existence undetermined') + ` (dropped action ${unresolvedRows}: ${unknownActionText})`,
2661|         rowRefs: unknownActionRefs,
2662|         explanation: unknownOffDateOnly
2663|           ? `The dropped ${unresolvedRows} with unresolved symbol attribution ${dated} ${offDateUnknownDateText}, `
2664|             + `which excludes ${singleUnresolvedRow ? 'it as a record' : 'them as records'} for the event date ${current.date}. `
2665|             + `Whether ${belongs} to this symbol cannot be determined. `
2666|             + `Without a split record for the event date, ${unconfirmed}.`
2667|           : 'Whether a corporate action record declares a split at this date cannot be determined: '
2668|             + `${singleUnresolvedRow ? 'a dropped action row' : 'dropped action rows'} `
2669|             + `whose attribution is unknown (${eventDateUnknownIdentities}) may include `
2670|             + `a split record for this symbol at this date, so ${unconfirmed}.`,
2671|       }
2672|       : {
2673|         formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
2674|         observed: recordExistence === 'not-provided'
2675|           ? 'no corporate action record can be consulted (no actions file was provided)'
2676|           : actionsUnavailableCode !== undefined
2677|             ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
2678|             : 'no split action record',
2679|         rowRefs: windowRefs,
2680|         explanation: recordExistence === 'not-provided'
2681|           ? 'No actions file was provided, so whether a corporate action record declares '
2682|             + `a split at this date cannot be determined and ${unconfirmed}.`
2683|           : actionsUnavailableCode !== undefined
2684|             ? 'The actions file is unavailable, so no usable corporate action record can be '
2685|               + `consulted for this date and ${unconfirmed}.`
2686|             : `No corporate action record declares a split at this date, so ${unconfirmed}.`,
2687|       }];
2688|   // Fix-5 L-01: window-internal dropped split records reliably
2689|   // dated on another date are window evidence only. They are
2690|   // stated on their own, with their dates and row identities, and
2691|   // never as a record for the event date.
2692|   if (offDateSplitDropped.length > 0) {
2693|     counterEvidence.push({
2694|       formulaId: 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT',
2695|       observed: `dropped split ${singleOffDateSplit ? 'record' : 'records'} dated inside the window `
2696|         + `but not at this date (${offDateSplitText})`,
2697|       rowRefs: offDateSplitRefs,
2698|       explanation:
2699|         `${offDateSplitSentences} The ${singleOffDateSplit ? 'record is' : 'records are'} not dated ${current.date}, `
2700|         + `so ${singleOffDateSplit ? 'it does' : 'they do'} not prove a split record `
2701|         + `for this ${priceCurrencyBasisProven ? 'jump' : 'event'}.`,
2702|     });
2703|   }
2704|   if (offDateUnknownRows.length > 0) {
2705|     counterEvidence.push({
2706|       formulaId: 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION',
2707|       observed: `dropped ${offDateUnknownRows.length === 1 ? 'record' : 'records'} reliably dated inside the window but not at this date, `
2708|         + `with unknown attribution (${offDateUnknownText})`,
2709|     rows.push(row);
2710|     pricesBySymbol.set(row.symbol, rows);
2711|   }
2712| 
2713|   const hypotheses: SplitHypothesis[] = [];
2714|   for (const symbol of [...pricesBySymbol.keys()].sort(compareText)) {
2715|     const rows = pricesBySymbol.get(symbol)!.sort(comparePriceRows);
2716|     const anchors = findAnchors(rows, actions, config);
2717|     const splitExDates = [...new Set(
2718|       actions.filter(isValidSplitAction)
2719|         .filter((action) => action.symbol === symbol)
2720|         .map((action) => action.exDate),
2721|     )].sort(compareText);
2722| 
2723|     let cluster: JumpAnchor[] = [];
2724|     const flushCluster = (nextAnchorIndex: number | undefined) => {
2725|       if (cluster.length === 0) return;
2726|       const firstPosition = anchors.indexOf(cluster[0]!);
2727|       const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
2728|       const hypothesis = buildMergedHypothesis(
2729|         rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
2730|         unavailableFiles.actions, notProvidedFiles.actions === true,
2731|       );
2732|       if (hypothesis !== undefined) hypotheses.push(hypothesis);
2733|       cluster = [];
2734|     };
2735| 
2736|     for (let position = 0; position < anchors.length; position += 1) {
2737|       const anchor = anchors[position]!;
2738|       if (anchor.record !== undefined) {
2739|         flushCluster(anchor.index);
2740|         const hypothesis = buildRecordedHypothesis(
2741|           rows,
2742|           anchor,
2743|           position > 0 ? anchors[position - 1]!.index : undefined,
2744|           position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
2745|           splitExDates,
2746|           config,
2747|           droppedPrices,
2748|           droppedActions,
2749|         );
2750|         if (hypothesis !== undefined) hypotheses.push(hypothesis);
2751|         continue;
2752|       }
2753|       const lastInCluster = cluster[cluster.length - 1];
2754|       if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
2755|         flushCluster(anchor.index);
2756|       }
2757| import { decimalToString } from './decimal';
2758| import { distributionCompletenessText, type DistributionCheck } from './distribution-audit';
2759| import type { SessionCheck } from './session-audit';
2760| import { droppedPriceGapText, splitWindowCompletenessText, type SplitEventCheck, type SplitHypothesis } from './split-audit';
2761| import type {
2762|   AuditFinding,
2763|   AuditInput,
2764|   AuditStatus,
2765|   EvidenceItem,
2766|   FindingCategory,
2767|   RowRef,
2768|   Severity,
2769|   ValidationIssue,
2770| } from './types';
2771| 
2772| // Book §5 FR-10 / §7.2: every finding states supporting evidence,
2773| // counter-evidence, alternative explanations, and missing evidence, each
2774| // evidence item anchored to real source rows. This module only converts the
2775|         : 'with no usable split action record; whether one exists cannot be determined '
2776|           + '(dropped rows with unknown attribution may include one).'
2777|       : hypothesis.recordExistence === 'not-provided'
2778|         ? 'with no usable split action record; no actions file was provided, so whether '
2779|           + 'one exists cannot be determined.'
2780|         : hypothesis.actionsUnavailableCode !== undefined
2781|           ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
2782|           : 'with no split action record.';
2783|   // Fix-9 F-01: when a certain price row dropped inside the anchor
2784|   // gap dates the event earlier than the first surviving post-jump
2785|   // row, say so; the move is first observed on firstObservedDate.
2786|   const observedNote = hypothesis.firstObservedDate !== hypothesis.eventDate
2787|     ? ` The move is first observed on trading day ${hypothesis.firstObservedDate}; `
2788|       + 'the audit dropped price data dated in between, '
2789|       + 'so the first day of the move cannot be proven.'
2790|     : '';
2791|   if (!hypothesis.priceCurrencyBasisProven) {
2792|     return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
2793|       + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
2794|   }
2795|   return (
2796|     `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
2797|     + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
2798|     + recordNote + observedNote
2799|   );
2800| }
2801| 
2802| function splitCode(status: AuditStatus): string | undefined {
2803|   return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
2804| }
2805| 
2806| /**
2807|  * Assembles SPLIT findings with the coordinator's deduplication rule:
2808|  * a hypothesis anchored on an action record carries that record's T005
2809|  * conclusion (the matching event check is not repeated), event checks with
2810|       );
2811|       const missingAmountRows = rows.filter((action) => action.cashAmount === undefined);
2812|       const basis = currencyBasis(amountRows, universeUndeclared);
2813|       const amount = sumDecimals(amountRows.map((action) => action.cashAmount));
2814|       return { droppedUnknown, amountRows, missingAmountRows, basis, amount };
2815|     };
2816|     const cashCoverage = category('cash_dividend');
2817|     const capGainCoverage = category('capital_gain_distribution');
2818|     const rocCoverage = category('return_of_capital');
2819|     const unknownCoverage = category('unknown_cash_distribution');
2820|     const complete = (coverage: ReturnType<typeof category>) =>
2821|       !coverage.droppedUnknown && coverage.missingAmountRows.length === 0;
2822|     const cashCapGainComplete = complete(cashCoverage) && complete(capGainCoverage);
2823|     const cashCapGainDroppedUnknown = cashCoverage.droppedUnknown || capGainCoverage.droppedUnknown;
2824|     const subtractionBasis = currencyBasis(
2825|       [...cashCoverage.amountRows, ...capGainCoverage.amountRows], universeUndeclared,
2826|     );
2827|     const subtractionComparable = subtractionBasis.comparable;
2828|     const ordinaryBasis = includesCapitalGains ? subtractionBasis : cashCoverage.basis;
2829|     const missingOrdinaryRows = includesCapitalGains
2830|       ? [...cashCoverage.missingAmountRows, ...capGainCoverage.missingAmountRows]
2831|       : cashCoverage.missingAmountRows;
2832|     const ordinaryComputable = ordinaryBasis.comparable && missingOrdinaryRows.length === 0;
2833|     const ordinary = ordinaryComputable
2834|       ? includesCapitalGains ? cashCoverage.amount.minus(capGainCoverage.amount) : cashCoverage.amount
2835|       : new Decimal(0);
2836|     return {
2837|       exDate: entry.exDate,
2838|       cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
2839|       unknownRows: [...unknownCoverage.amountRows, ...unknownCoverage.missingAmountRows],
2840|       cashComplete: complete(cashCoverage),
2841|       capGainComplete: complete(capGainCoverage),
2842|       cashCapGainComplete,
2843|       unknownComplete: complete(unknownCoverage),
2844|       cashDroppedUnknown: cashCoverage.droppedUnknown,
2845|       capGainDroppedUnknown: capGainCoverage.droppedUnknown,
2846|       cashCapGainDroppedUnknown,
2847|       rocDroppedUnknown: rocCoverage.droppedUnknown,
2848|       amountsDroppedUnknown: cashCapGainDroppedUnknown || rocCoverage.droppedUnknown || unknownCoverage.droppedUnknown,
2849| 
2850| exec
2851| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
2852| npx vitest run --config evidence/review/vitest.repro-r10.config.ts >/tmp/p048-fix10-2-baseline.log 2>&1
2853| result=$?
2854| tail -16 /tmp/p048-fix10-2-baseline.log
2855| exit "$result"' in /home/hatch/workspace/p048-establishment-fix10
2856|  exited 1 in 3613ms:
2857|  ❯ evidence/review/repro-r10-coordinator.test.ts:218:34
2858|     216|     // row; calling it a single-day ratio without qualification overst…
2859|     217|     const gapRatio = singleDay.find((e) => e.explanation.includes('202…
2860|     218|     expect(gapRatio.explanation).toMatch(/dropped|gap|surviving/);
2861|        |                                  ^
2862|     219|   });
2863|     220| });
2864| 
2865| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/6]⎯
2866| 
2867| 
2868|  Test Files  1 failed (1)
2869|       Tests  6 failed | 9 passed (15)
2870|    Start at  08:57:30
2871|    Duration  990ms (tests 59%, transform 21%, import 17%, worker 3%)
2872| 
2873| 
2874| exec
2875| /bin/bash -lc "sed -n '518,550p;1233,1265p' src/core/split-audit.ts
2876| sed -n '910,935p' src/core/distribution-audit.ts
2877| rg -n 'function affectingCertainty' src/core/types.ts
2878| cat playwright.config.ts
2879| ls -ld .git; git ls-files evidence/review/repro-r10-coordinator.test.ts evidence/review/vitest.repro-r10.config.ts" in /home/hatch/workspace/p048-establishment-fix10
2880|  succeeded in 9ms:
2881|   if (firstPost !== undefined) {
2882|     const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
2883|     const gapRows = [...definite, ...possible];
2884|     if (gapRows.length === 0) {
2885|       firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
2886|     } else {
2887|       const gapText = droppedPriceGapText(gapRows);
2888|       firstPostEvidence = ` The first surviving usable price row on or after the ex-date is ${firstPost.date}. `
2889|         + gapText.charAt(0).toUpperCase() + gapText.slice(1)
2890|         + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
2891|       actionRecordRefs.push(...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })));
2892|     }
2893|   }
2894|   const supportingEvidence: EvidenceItem[] = [{
2895|     formulaId: 'SPLIT.ACTION_RECORD',
2896|     observed: `${splitNum}:${splitDen}`,
2897|     rowRefs: actionRecordRefs,
2898|     explanation:
2899|       `The corporate action record declares a ${action.actionType} ex-date ${exDate}.`
2900|       + firstPostEvidence,
2901|   }];
2902|   const counterEvidence: EvidenceItem[] = [];
2903|   const windowRefs = [...preRowRefs, ...postRowRefs];
2904|   addSideEvidence('price', price, windowRefs, supportingEvidence, counterEvidence);
2905|   addSideEvidence('volume', volume, windowRefs, supportingEvidence, counterEvidence);
2906|   if (price.supported === false && price.observedRatio !== undefined && price.expectedRatio !== undefined) {
2907|     const alternative = matchedAlternativeCandidate(
2908|       price.observedRatio, price.expectedRatio, config.priceTolerancePct,
2909|     );
2910|     counterEvidence.push(alternative !== undefined
2911|       ? {
2912|         formulaId: 'SPLIT.ALTERNATIVE_FACTOR_MATCH',
2913|         observed: decimalToString(price.observedRatio),
2914|   }
2915|   if (config.priceBasis === 'UNKNOWN') {
2916|     missingEvidence.push('The price basis is undeclared.');
2917|   }
2918| 
2919|   if (dropped.length > 0) {
2920|     const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, true);
2921|     counterEvidence.push(evidence);
2922|     missingEvidence.push(missing);
2923|   }
2924| 
2925|   return {
2926|     symbol: current.symbol,
2927|     eventDate,
2928|     firstObservedDate: current.date,
2929|     fromDate: previous.date,
2930|     candidate: windowCandidate.factor,
2931|     windowCandidate,
2932|     singleDayRatio: first.singleDayRatio,
2933|     singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
2934|     priceRatio,
2935|     priceCurrencyBasisProven,
2936|     commonCurrencyBasisAssumed,
2937|     volumeRatio,
2938|     volumeSupport,
2939|     hasActionRecord: false,
2940|     recordExistence,
2941|     ...(unknownOffDateOnly ? { unknownOffDateOnly, offDateUnknownDates } : {}),
2942|     actionsUnavailableCode,
2943|     preRowRefs,
2944|     postRowRefs,
2945|     droppedRowRefs,
2946|     // Hard cap (Book §0.3): without an action record a split-like jump is at
2947|       jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
2948|     }
2949|     if (provenNegativeDates.length > 0) {
2950|       const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
2951|       jointLimitations.push(
2952|         `The INCLUDES_CAPITAL_GAINS theory is negated for ${dateLabel} ${provenNegativeDates.join(', ')} `
2953|         + 'because the records contradict the declared semantics.',
2954|       );
2955|     }
2956|     if (mDistribution === undefined) {
2957|       jointLimitations.push('The observed distribution multiplier is unavailable.');
2958|     }
2959|     supportingEvidence.push({
2960|       formulaId: 'DIST.INTERVAL_JOINT',
2961|       observed: perEvent.join('; '),
2962|       rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
2963|       explanation:
2964|         `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
2965|         + (jointComparable
2966|           ? 'multipliers are multiplied together and compared once with the single observed '
2967|             + 'multiplier; the interval is never counted twice.'
2968|           : 'multipliers would be combined into a single product for one comparison. '
2969|             + jointLimitations.join(' '))
2970|         + (clusterEvents.some((event) => event.cashCapGainDroppedUnknown)
2971|           ? ' The references include dropped records that may add amounts.'
2972|           : ''),
2973| 303:export function affectingCertainty(
2974| import { defineConfig, devices } from '@playwright/test';
2975| 
2976| // T012: E2E (tests/e2e) and privacy/perf gates (tests/privacy) run against
2977| // the production build served by `vite preview` on 4173. The webServer is
2978| // never reused (a stale server from an earlier run must not mask a broken
2979| // build) and gets a generous 120s startup budget; tests run serially
2980| // against the single preview server. Same anti-hang discipline as the
2981| // t010/t011 screenshot scripts: every wait carries a timeout.
2982| export default defineConfig({
2983|   testDir: 'tests',
2984|   testMatch: /(e2e|privacy)\/.*\.spec\.ts/,
2985|   workers: 1,
2986|   timeout: 90_000,
2987|   expect: { timeout: 20_000 },
2988|   reporter: [['list'], ['html', { open: 'never' }]],
2989|   use: {
2990|     ...devices['Desktop Chrome'],
2991|     baseURL: 'http://127.0.0.1:4173',
2992|     viewport: { width: 1280, height: 900 },
2993|     acceptDownloads: true,
2994|   },
2995|   webServer: {
2996|     command: 'npm run preview',
2997|     port: 4173,
2998|     reuseExistingServer: false,
2999|     timeout: 120_000,
3000|   },
3001| });
3002| -rw-rw---- 1 root root 89 Dec 13 08:45 .git
3003| evidence/review/repro-r10-coordinator.test.ts
3004| evidence/review/vitest.repro-r10.config.ts
3005| 
3006| apply patch
3007| patch: completed
3008| /home/hatch/workspace/p048-establishment-fix10/src/core/distribution-audit.ts
3009| diff --git a/src/core/distribution-audit.ts b/src/core/distribution-audit.ts
3010| index 5867683173398402f63343ba29acff3381e5ec60..48e59b70c1ede0f8e4c71d47e725be7d9bf63c95
3011| --- a/src/core/distribution-audit.ts
3012| +++ b/src/core/distribution-audit.ts
3013| @@ -177,14 +177,24 @@
3014|    return rows.map((row) => `${row.sourceFile}:${row.sourceRow}`).join(', ');
3015|  }
3016|  
3017| +function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
3018| +  return rows.filter((row) => row.currency !== undefined)
3019| +    .map((row) => `${row.sourceFile}:${row.sourceRow} (${row.currency})`).join(', ');
3020| +}
3021| +
3022|  function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
3023| -  const sums = new Map<string | undefined, Decimal>();
3024| +  const sums = new Map<string, Decimal>();
3025| +  const undeclared: string[] = [];
3026|    for (const row of rows) {
3027| -    sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3028| +    if (row.currency === undefined) {
3029| +      undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
3030| +    } else {
3031| +      sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3032| +    }
3033|    }
3034| -  const declared = [...sums.keys()].filter((currency) => currency !== undefined).sort(compareText);
3035| -  return [...declared, ...(sums.has(undefined) ? [undefined] : [])]
3036| -    .map((currency) => `${currency ?? 'undeclared'} ${decimalToString(sums.get(currency)!)}`).join(' + ');
3037| +  const declared = [...sums.keys()].sort(compareText)
3038| +    .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
3039| +  return [...declared, ...undeclared].join(' + ');
3040|  }
3041|  
3042|  interface EventAmounts {
3043| @@ -506,6 +516,7 @@
3044|    const universeUndeclared = universe.every((row) => row.currency === undefined);
3045|    const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
3046|    const currencyConflict = currencies.size > 1;
3047| +  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
3048|    const clusterEvents = cluster.groups.map((entry) => {
3049|      const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
3050|        (certain && row.exDate === entry.exDate) || !(row.reliableDate && row.exDate !== entry.exDate));
3051| @@ -590,10 +601,13 @@
3052|    const returnOfCapitalAmount = rocCoverage.amount;
3053|    const unknownAmount = unknownCoverage.amount;
3054|    const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
3055| +  const ordinaryAmountRows = includesCapitalGains
3056| +    ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
3057| +    : cashCoverage.amountRows;
3058|    const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
3059|    const ordinaryUncomputableReason = ordinaryComputable ? undefined
3060|      : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
3061| -      : ordinaryCurrencyConflict ? 'not computable (conflicting currencies)'
3062| +      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
3063|          : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
3064|    const ordinaryAmount = currentEvent.ordinary;
3065|    const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
3066| @@ -675,6 +689,8 @@
3067|      }
3068|    }
3069|    const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
3070| +  const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
3071| +    !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
3072|    const commonCurrencyBasisAssumed = universeUndeclared && (
3073|      interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
3074|      || provenNegativeDates.length > 0
3075| @@ -683,6 +699,7 @@
3076|      )
3077|      || (includesCapitalGains && ordinaryComputable
3078|        && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
3079| +    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
3080|    );
3081|    const outcome = distributionConclusion(
3082|      computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
3083| @@ -883,7 +900,7 @@
3084|    }
3085|    if (joint && prevClose !== undefined && !prevClose.isZero()) {
3086|      const perEvent = clusterEvents.map((event) => {
3087| -      if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
3088| +      if (!presentsJointEventAmount(event)) {
3089|          return `${event.exDate}: D=unknown, multiplier=unknown`;
3090|        }
3091|        const total = kindAmount('TOTAL', event);
3092| @@ -904,8 +921,9 @@
3093|          ? 'Other distribution amounts are unknown.'
3094|          : 'Dropped distribution records leave the interval incomplete.');
3095|      }
3096| -    if (currencyConflict) {
3097| +    if (conflictingRows !== undefined) {
3098|        jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
3099| +      jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
3100|      } else if (!priceComparisonProven) {
3101|        jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
3102|      }
3103| @@ -1122,9 +1140,9 @@
3104|        + 'the interval input is incomplete.',
3105|      );
3106|    }
3107| -  if (currencyConflict) {
3108| +  if (conflictingRows !== undefined) {
3109|      missingEvidence.push(
3110| -      `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
3111| +      `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
3112|      );
3113|    }
3114|    if (!priceComparisonProven) {
3115| 
3116| apply patch
3117| patch: completed
3118| /home/hatch/workspace/p048-establishment-fix10/src/core/split-audit.ts
3119| diff --git a/src/core/distribution-audit.ts b/src/core/distribution-audit.ts
3120| index 5867683173398402f63343ba29acff3381e5ec60..48e59b70c1ede0f8e4c71d47e725be7d9bf63c95
3121| --- a/src/core/distribution-audit.ts
3122| +++ b/src/core/distribution-audit.ts
3123| @@ -177,14 +177,24 @@
3124|    return rows.map((row) => `${row.sourceFile}:${row.sourceRow}`).join(', ');
3125|  }
3126|  
3127| +function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
3128| +  return rows.filter((row) => row.currency !== undefined)
3129| +    .map((row) => `${row.sourceFile}:${row.sourceRow} (${row.currency})`).join(', ');
3130| +}
3131| +
3132|  function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
3133| -  const sums = new Map<string | undefined, Decimal>();
3134| +  const sums = new Map<string, Decimal>();
3135| +  const undeclared: string[] = [];
3136|    for (const row of rows) {
3137| -    sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3138| +    if (row.currency === undefined) {
3139| +      undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
3140| +    } else {
3141| +      sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3142| +    }
3143|    }
3144| -  const declared = [...sums.keys()].filter((currency) => currency !== undefined).sort(compareText);
3145| -  return [...declared, ...(sums.has(undefined) ? [undefined] : [])]
3146| -    .map((currency) => `${currency ?? 'undeclared'} ${decimalToString(sums.get(currency)!)}`).join(' + ');
3147| +  const declared = [...sums.keys()].sort(compareText)
3148| +    .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
3149| +  return [...declared, ...undeclared].join(' + ');
3150|  }
3151|  
3152|  interface EventAmounts {
3153| @@ -506,6 +516,7 @@
3154|    const universeUndeclared = universe.every((row) => row.currency === undefined);
3155|    const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
3156|    const currencyConflict = currencies.size > 1;
3157| +  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
3158|    const clusterEvents = cluster.groups.map((entry) => {
3159|      const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
3160|        (certain && row.exDate === entry.exDate) || !(row.reliableDate && row.exDate !== entry.exDate));
3161| @@ -590,10 +601,13 @@
3162|    const returnOfCapitalAmount = rocCoverage.amount;
3163|    const unknownAmount = unknownCoverage.amount;
3164|    const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
3165| +  const ordinaryAmountRows = includesCapitalGains
3166| +    ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
3167| +    : cashCoverage.amountRows;
3168|    const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
3169|    const ordinaryUncomputableReason = ordinaryComputable ? undefined
3170|      : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
3171| -      : ordinaryCurrencyConflict ? 'not computable (conflicting currencies)'
3172| +      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
3173|          : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
3174|    const ordinaryAmount = currentEvent.ordinary;
3175|    const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
3176| @@ -675,6 +689,8 @@
3177|      }
3178|    }
3179|    const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
3180| +  const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
3181| +    !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
3182|    const commonCurrencyBasisAssumed = universeUndeclared && (
3183|      interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
3184|      || provenNegativeDates.length > 0
3185| @@ -683,6 +699,7 @@
3186|      )
3187|      || (includesCapitalGains && ordinaryComputable
3188|        && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
3189| +    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
3190|    );
3191|    const outcome = distributionConclusion(
3192|      computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
3193| @@ -883,7 +900,7 @@
3194|    }
3195|    if (joint && prevClose !== undefined && !prevClose.isZero()) {
3196|      const perEvent = clusterEvents.map((event) => {
3197| -      if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
3198| +      if (!presentsJointEventAmount(event)) {
3199|          return `${event.exDate}: D=unknown, multiplier=unknown`;
3200|        }
3201|        const total = kindAmount('TOTAL', event);
3202| @@ -904,8 +921,9 @@
3203|          ? 'Other distribution amounts are unknown.'
3204|          : 'Dropped distribution records leave the interval incomplete.');
3205|      }
3206| -    if (currencyConflict) {
3207| +    if (conflictingRows !== undefined) {
3208|        jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
3209| +      jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
3210|      } else if (!priceComparisonProven) {
3211|        jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
3212|      }
3213| @@ -1122,9 +1140,9 @@
3214|        + 'the interval input is incomplete.',
3215|      );
3216|    }
3217| -  if (currencyConflict) {
3218| +  if (conflictingRows !== undefined) {
3219|      missingEvidence.push(
3220| -      `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
3221| +      `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
3222|      );
3223|    }
3224|    if (!priceComparisonProven) {
3225| diff --git a/src/core/split-audit.ts b/src/core/split-audit.ts
3226| index 309aa55e5abdb3b2a4fae059f001473eb93618f8..1a3d195b168dbb7c1a1bd7611723bb890f1cc02f
3227| --- a/src/core/split-audit.ts
3228| +++ b/src/core/split-audit.ts
3229| @@ -326,7 +326,7 @@
3230|    | { identity: string; certain: false };
3231|  
3232|  function gapDroppedPriceRows(
3233| -  dropped: readonly AffectingDroppedRow[], exDate: string, firstSurvivingDate: string,
3234| +  dropped: readonly AffectingDroppedRow[], start: string, end: string, includeStart = true,
3235|  ) {
3236|    const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
3237|    const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
3238| @@ -336,7 +336,7 @@
3239|      const identity = droppedRowIdentity(entry);
3240|      if (!entry.reliableDate) {
3241|        possible.push({ entry, identity, certain: false });
3242| -    } else if (date !== undefined && exDate <= date && date < firstSurvivingDate) {
3243| +    } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
3244|        if (certain) definite.push({ entry, date, identity, certain: true });
3245|        else possible.push({ entry, identity, certain: false });
3246|      }
3247| @@ -344,7 +344,9 @@
3248|    return { definite, possible };
3249|  }
3250|  
3251| -export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
3252| +export function droppedPriceGapText(
3253| +  rows: readonly GapDroppedPrice[], between = 'between the ex-date and that row',
3254| +): string {
3255|    const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
3256|    const possible = rows.filter((row) => !row.certain);
3257|    const clauses: string[] = [];
3258| @@ -352,13 +354,13 @@
3259|      clauses.push(
3260|        `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
3261|        + `(${definite.map(({ identity }) => identity).join(', ')}) `
3262| -      + `${definite.length === 1 ? 'falls' : 'fall'} between the ex-date and that row`,
3263| +      + `${definite.length === 1 ? 'falls' : 'fall'} ${between}`,
3264|      );
3265|    }
3266|    if (possible.length > 0) {
3267|      clauses.push(
3268|        `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
3269| -      + 'may fall between the ex-date and that row',
3270| +      + `may fall ${between}`,
3271|      );
3272|    }
3273|    return clauses.join(', and ');
3274| @@ -499,10 +501,11 @@
3275|    const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
3276|    const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
3277|    const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
3278| +  const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
3279|    const price = priceCurrencyBasisProven
3280| -    ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
3281| +    ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
3282|      : { basis: config.priceBasis };
3283| -  const commonCurrencyBasisAssumed = price.observedRatio !== undefined
3284| +  const commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined
3285|      && windowRows.every((row) => row.currency === undefined);
3286|    const volume = checkSide(
3287|      config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
3288| @@ -594,6 +597,7 @@
3289|      );
3290|    }
3291|    if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
3292| +  if (preMedianClose?.isZero()) missingEvidence.push('A zero pre-split median close prevents computing the price ratio.');
3293|    if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
3294|    if (volume.basis === 'UNKNOWN') {
3295|      missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
3296| @@ -943,6 +947,15 @@
3297|    const priceCurrencyBasisProven = currencyEvidence === undefined;
3298|    const commonCurrencyBasisAssumed = priceCurrencyBasisProven
3299|      && gateRows.every((row) => row.currency === undefined);
3300| +  const anchorGap = (start: string, end: string) => {
3301| +    const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
3302| +    return {
3303| +      definite: definite.sort((a, b) => compareText(a.date, b.date)),
3304| +      possible: possible.filter(({ entry }) => !entry.reliableDate),
3305| +    };
3306| +  };
3307| +  const firstGap = anchorGap(previous.date, current.date);
3308| +  const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
3309|    // Fix-9 F-01: a certain price row dropped inside the first anchor
3310|    // gap (between the last pre-jump row and the first post-jump row)
3311|    // for a currency conflict is a complete price observation rejected
3312| @@ -952,14 +965,7 @@
3313|    // keeps the first surviving post-jump row, and the hypothesis text
3314|    // discloses the difference. Rows dropped for unusable values carry
3315|    // no observation to date a leg to and do not shift the event date.
3316| -  const gapDroppedDates = dropped
3317| -    .filter(({ entry, certain }) =>
3318| -      certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT'
3319| -      && entry.reliableDate && entry.date !== undefined
3320| -      && entry.date > previous.date && entry.date < current.date)
3321| -    .map(({ entry }) => entry.date!)
3322| -    .sort();
3323| -  const eventDate = gapDroppedDates[0] ?? current.date;
3324| +  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
3325|  
3326|    // The scan locates potentially relevant windows by their raw close values.
3327|    // Candidate-based evidence requires a proven window currency basis.
3328| @@ -1012,13 +1018,25 @@
3329|    }] : [];
3330|    if (priceCurrencyBasisProven && cluster.length > 1) {
3331|      for (const anchor of cluster) {
3332| +      const previousRow = rows[anchor.index - 1]!;
3333| +      const anchorRow = rows[anchor.index]!;
3334| +      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
3335| +      const mergeNote = 'adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
3336| +      const ratioInto = `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`;
3337| +      let explanation = `Single-day close ratio into ${anchorRow.date}; ${mergeNote}`;
3338| +      if (definite.length > 0) {
3339| +        explanation = `${ratioInto}, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
3340| +          + `(${definite.map(({ identity }) => identity).join(', ')}); ${mergeNote}`;
3341| +      } else if (possible.length > 0) {
3342| +        explanation = `${ratioInto}; dropped price data with unknown attribution `
3343| +          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap. `
3344| +          + `Adjacent${mergeNote.slice('adjacent'.length)}`;
3345| +      }
3346|        supportingEvidence.push({
3347|          formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
3348|          observed: decimalToString(anchor.singleDayRatio),
3349| -        rowRefs: [rowRef(rows[anchor.index - 1]!), rowRef(rows[anchor.index]!)],
3350| -        explanation:
3351| -          `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
3352| -          + 'within one window are reported as one hypothesis (combined window ratio above).',
3353| +        rowRefs: [rowRef(previousRow), rowRef(anchorRow)],
3354| +        explanation,
3355|        });
3356|      }
3357|    }
3358| @@ -1245,6 +1263,7 @@
3359|      symbol: current.symbol,
3360|      eventDate,
3361|      firstObservedDate: current.date,
3362| +    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
3363|      fromDate: previous.date,
3364|      candidate: windowCandidate.factor,
3365|      windowCandidate,
3366| 
3367| apply patch
3368| patch: completed
3369| /home/hatch/workspace/p048-establishment-fix10/src/core/split-audit.ts
3370| diff --git a/src/core/distribution-audit.ts b/src/core/distribution-audit.ts
3371| index 5867683173398402f63343ba29acff3381e5ec60..48e59b70c1ede0f8e4c71d47e725be7d9bf63c95
3372| --- a/src/core/distribution-audit.ts
3373| +++ b/src/core/distribution-audit.ts
3374| @@ -177,14 +177,24 @@
3375|    return rows.map((row) => `${row.sourceFile}:${row.sourceRow}`).join(', ');
3376|  }
3377|  
3378| +function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
3379| +  return rows.filter((row) => row.currency !== undefined)
3380| +    .map((row) => `${row.sourceFile}:${row.sourceRow} (${row.currency})`).join(', ');
3381| +}
3382| +
3383|  function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
3384| -  const sums = new Map<string | undefined, Decimal>();
3385| +  const sums = new Map<string, Decimal>();
3386| +  const undeclared: string[] = [];
3387|    for (const row of rows) {
3388| -    sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3389| +    if (row.currency === undefined) {
3390| +      undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
3391| +    } else {
3392| +      sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3393| +    }
3394|    }
3395| -  const declared = [...sums.keys()].filter((currency) => currency !== undefined).sort(compareText);
3396| -  return [...declared, ...(sums.has(undefined) ? [undefined] : [])]
3397| -    .map((currency) => `${currency ?? 'undeclared'} ${decimalToString(sums.get(currency)!)}`).join(' + ');
3398| +  const declared = [...sums.keys()].sort(compareText)
3399| +    .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
3400| +  return [...declared, ...undeclared].join(' + ');
3401|  }
3402|  
3403|  interface EventAmounts {
3404| @@ -506,6 +516,7 @@
3405|    const universeUndeclared = universe.every((row) => row.currency === undefined);
3406|    const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
3407|    const currencyConflict = currencies.size > 1;
3408| +  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
3409|    const clusterEvents = cluster.groups.map((entry) => {
3410|      const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
3411|        (certain && row.exDate === entry.exDate) || !(row.reliableDate && row.exDate !== entry.exDate));
3412| @@ -590,10 +601,13 @@
3413|    const returnOfCapitalAmount = rocCoverage.amount;
3414|    const unknownAmount = unknownCoverage.amount;
3415|    const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
3416| +  const ordinaryAmountRows = includesCapitalGains
3417| +    ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
3418| +    : cashCoverage.amountRows;
3419|    const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
3420|    const ordinaryUncomputableReason = ordinaryComputable ? undefined
3421|      : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
3422| -      : ordinaryCurrencyConflict ? 'not computable (conflicting currencies)'
3423| +      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
3424|          : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
3425|    const ordinaryAmount = currentEvent.ordinary;
3426|    const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
3427| @@ -675,6 +689,8 @@
3428|      }
3429|    }
3430|    const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
3431| +  const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
3432| +    !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
3433|    const commonCurrencyBasisAssumed = universeUndeclared && (
3434|      interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
3435|      || provenNegativeDates.length > 0
3436| @@ -683,6 +699,7 @@
3437|      )
3438|      || (includesCapitalGains && ordinaryComputable
3439|        && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
3440| +    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
3441|    );
3442|    const outcome = distributionConclusion(
3443|      computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
3444| @@ -883,7 +900,7 @@
3445|    }
3446|    if (joint && prevClose !== undefined && !prevClose.isZero()) {
3447|      const perEvent = clusterEvents.map((event) => {
3448| -      if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
3449| +      if (!presentsJointEventAmount(event)) {
3450|          return `${event.exDate}: D=unknown, multiplier=unknown`;
3451|        }
3452|        const total = kindAmount('TOTAL', event);
3453| @@ -904,8 +921,9 @@
3454|          ? 'Other distribution amounts are unknown.'
3455|          : 'Dropped distribution records leave the interval incomplete.');
3456|      }
3457| -    if (currencyConflict) {
3458| +    if (conflictingRows !== undefined) {
3459|        jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
3460| +      jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
3461|      } else if (!priceComparisonProven) {
3462|        jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
3463|      }
3464| @@ -1122,9 +1140,9 @@
3465|        + 'the interval input is incomplete.',
3466|      );
3467|    }
3468| -  if (currencyConflict) {
3469| +  if (conflictingRows !== undefined) {
3470|      missingEvidence.push(
3471| -      `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
3472| +      `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
3473|      );
3474|    }
3475|    if (!priceComparisonProven) {
3476| diff --git a/src/core/split-audit.ts b/src/core/split-audit.ts
3477| index 309aa55e5abdb3b2a4fae059f001473eb93618f8..0827156274f84a5add20ebfa166f3f0d8256981a
3478| --- a/src/core/split-audit.ts
3479| +++ b/src/core/split-audit.ts
3480| @@ -326,7 +326,7 @@
3481|    | { identity: string; certain: false };
3482|  
3483|  function gapDroppedPriceRows(
3484| -  dropped: readonly AffectingDroppedRow[], exDate: string, firstSurvivingDate: string,
3485| +  dropped: readonly AffectingDroppedRow[], start: string, end: string, includeStart = true,
3486|  ) {
3487|    const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
3488|    const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
3489| @@ -336,7 +336,7 @@
3490|      const identity = droppedRowIdentity(entry);
3491|      if (!entry.reliableDate) {
3492|        possible.push({ entry, identity, certain: false });
3493| -    } else if (date !== undefined && exDate <= date && date < firstSurvivingDate) {
3494| +    } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
3495|        if (certain) definite.push({ entry, date, identity, certain: true });
3496|        else possible.push({ entry, identity, certain: false });
3497|      }
3498| @@ -344,7 +344,9 @@
3499|    return { definite, possible };
3500|  }
3501|  
3502| -export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
3503| +export function droppedPriceGapText(
3504| +  rows: readonly GapDroppedPrice[], between = 'between the ex-date and that row',
3505| +): string {
3506|    const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
3507|    const possible = rows.filter((row) => !row.certain);
3508|    const clauses: string[] = [];
3509| @@ -352,13 +354,13 @@
3510|      clauses.push(
3511|        `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
3512|        + `(${definite.map(({ identity }) => identity).join(', ')}) `
3513| -      + `${definite.length === 1 ? 'falls' : 'fall'} between the ex-date and that row`,
3514| +      + `${definite.length === 1 ? 'falls' : 'fall'} ${between}`,
3515|      );
3516|    }
3517|    if (possible.length > 0) {
3518|      clauses.push(
3519|        `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
3520| -      + 'may fall between the ex-date and that row',
3521| +      + `may fall ${between}`,
3522|      );
3523|    }
3524|    return clauses.join(', and ');
3525| @@ -499,10 +501,11 @@
3526|    const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
3527|    const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
3528|    const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
3529| +  const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
3530|    const price = priceCurrencyBasisProven
3531| -    ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
3532| +    ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
3533|      : { basis: config.priceBasis };
3534| -  const commonCurrencyBasisAssumed = price.observedRatio !== undefined
3535| +  const commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined
3536|      && windowRows.every((row) => row.currency === undefined);
3537|    const volume = checkSide(
3538|      config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
3539| @@ -594,6 +597,7 @@
3540|      );
3541|    }
3542|    if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
3543| +  if (preMedianClose?.isZero()) missingEvidence.push('A zero pre-split median close prevents computing the price ratio.');
3544|    if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
3545|    if (volume.basis === 'UNKNOWN') {
3546|      missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
3547| @@ -943,6 +947,15 @@
3548|    const priceCurrencyBasisProven = currencyEvidence === undefined;
3549|    const commonCurrencyBasisAssumed = priceCurrencyBasisProven
3550|      && gateRows.every((row) => row.currency === undefined);
3551| +  const anchorGap = (start: string, end: string) => {
3552| +    const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
3553| +    return {
3554| +      definite: definite.sort((a, b) => compareText(a.date, b.date)),
3555| +      possible: possible.filter(({ entry }) => !entry.reliableDate),
3556| +    };
3557| +  };
3558| +  const firstGap = anchorGap(previous.date, current.date);
3559| +  const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
3560|    // Fix-9 F-01: a certain price row dropped inside the first anchor
3561|    // gap (between the last pre-jump row and the first post-jump row)
3562|    // for a currency conflict is a complete price observation rejected
3563| @@ -952,14 +965,7 @@
3564|    // keeps the first surviving post-jump row, and the hypothesis text
3565|    // discloses the difference. Rows dropped for unusable values carry
3566|    // no observation to date a leg to and do not shift the event date.
3567| -  const gapDroppedDates = dropped
3568| -    .filter(({ entry, certain }) =>
3569| -      certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT'
3570| -      && entry.reliableDate && entry.date !== undefined
3571| -      && entry.date > previous.date && entry.date < current.date)
3572| -    .map(({ entry }) => entry.date!)
3573| -    .sort();
3574| -  const eventDate = gapDroppedDates[0] ?? current.date;
3575| +  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
3576|  
3577|    // The scan locates potentially relevant windows by their raw close values.
3578|    // Candidate-based evidence requires a proven window currency basis.
3579| @@ -1012,13 +1018,25 @@
3580|    }] : [];
3581|    if (priceCurrencyBasisProven && cluster.length > 1) {
3582|      for (const anchor of cluster) {
3583| +      const previousRow = rows[anchor.index - 1]!;
3584| +      const anchorRow = rows[anchor.index]!;
3585| +      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
3586| +      const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
3587| +      const ratioInto = `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`;
3588| +      let explanation = `Single-day close ratio into ${anchorRow.date}; adjacent ${mergeNote}`;
3589| +      if (definite.length > 0) {
3590| +        explanation = `${ratioInto}, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
3591| +          + `(${definite.map(({ identity }) => identity).join(', ')}); adjacent ${mergeNote}`;
3592| +      } else if (possible.length > 0) {
3593| +        explanation = `${ratioInto}; dropped price data with unknown attribution `
3594| +          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap. `
3595| +          + `Adjacent ${mergeNote}`;
3596| +      }
3597|        supportingEvidence.push({
3598|          formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
3599|          observed: decimalToString(anchor.singleDayRatio),
3600| -        rowRefs: [rowRef(rows[anchor.index - 1]!), rowRef(rows[anchor.index]!)],
3601| -        explanation:
3602| -          `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
3603| -          + 'within one window are reported as one hypothesis (combined window ratio above).',
3604| +        rowRefs: [rowRef(previousRow), rowRef(anchorRow)],
3605| +        explanation,
3606|        });
3607|      }
3608|    }
3609| @@ -1245,6 +1263,7 @@
3610|      symbol: current.symbol,
3611|      eventDate,
3612|      firstObservedDate: current.date,
3613| +    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
3614|      fromDate: previous.date,
3615|      candidate: windowCandidate.factor,
3616|      windowCandidate,
3617| 
3618| apply patch
3619| patch: completed
3620| /home/hatch/workspace/p048-establishment-fix10/src/core/evidence.ts
3621| diff --git a/src/core/distribution-audit.ts b/src/core/distribution-audit.ts
3622| index 5867683173398402f63343ba29acff3381e5ec60..48e59b70c1ede0f8e4c71d47e725be7d9bf63c95
3623| --- a/src/core/distribution-audit.ts
3624| +++ b/src/core/distribution-audit.ts
3625| @@ -177,14 +177,24 @@
3626|    return rows.map((row) => `${row.sourceFile}:${row.sourceRow}`).join(', ');
3627|  }
3628|  
3629| +function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
3630| +  return rows.filter((row) => row.currency !== undefined)
3631| +    .map((row) => `${row.sourceFile}:${row.sourceRow} (${row.currency})`).join(', ');
3632| +}
3633| +
3634|  function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
3635| -  const sums = new Map<string | undefined, Decimal>();
3636| +  const sums = new Map<string, Decimal>();
3637| +  const undeclared: string[] = [];
3638|    for (const row of rows) {
3639| -    sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3640| +    if (row.currency === undefined) {
3641| +      undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
3642| +    } else {
3643| +      sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3644| +    }
3645|    }
3646| -  const declared = [...sums.keys()].filter((currency) => currency !== undefined).sort(compareText);
3647| -  return [...declared, ...(sums.has(undefined) ? [undefined] : [])]
3648| -    .map((currency) => `${currency ?? 'undeclared'} ${decimalToString(sums.get(currency)!)}`).join(' + ');
3649| +  const declared = [...sums.keys()].sort(compareText)
3650| +    .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
3651| +  return [...declared, ...undeclared].join(' + ');
3652|  }
3653|  
3654|  interface EventAmounts {
3655| @@ -506,6 +516,7 @@
3656|    const universeUndeclared = universe.every((row) => row.currency === undefined);
3657|    const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
3658|    const currencyConflict = currencies.size > 1;
3659| +  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
3660|    const clusterEvents = cluster.groups.map((entry) => {
3661|      const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
3662|        (certain && row.exDate === entry.exDate) || !(row.reliableDate && row.exDate !== entry.exDate));
````

