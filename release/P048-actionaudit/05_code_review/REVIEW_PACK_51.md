## evidence/review/astra_output_round9.txt (part 2/3)
SHA-256: aa1c594a19f13bd140c553d3141d67fced0596c2f9a54fe5bda9103619c1df00
Bytes: 305498
Lines: 4611
Part: 2/3, lines 971-2857

````text
0971|    652	    const cashCapGainComplete = clusterEvents.every((event) => event.cashCapGainComplete);
0972|    653	    if ((includesCapitalGains ? cashCapGainComplete : cashComplete)
0973|    654	      && currencyBasis(includesCapitalGains ? totalRows : cashRows, universeUndeclared).comparable) {
0974|    655	      computableKinds.add('ORDINARY_ONLY');
0975|    656	    }
0976|    657	    if (cashCapGainComplete && currencyBasis(totalRows, universeUndeclared).comparable) {
0977|    658	      computableKinds.add('TOTAL');
0978|    659	      computableKinds.add('DOUBLE_COUNT');
0979|    660	    }
0980|    661	    if (cashCapGainComplete && clusterEvents.every((event) => event.unknownComplete)
0981|    662	      && currencyBasis(unknownCountedRows, universeUndeclared).comparable) {
0982|    663	      computableKinds.add('UNKNOWN_COUNTED');
0983|    664	    }
0984|    665	  }
0985|    666	  const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
0986|    667	  const outcome = distributionConclusion(
0987|    668	    computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
0988|    669	    interpretations, config, provenNegativeDates,
0989|    670	  );
0990|    671	  const { code, conditionalNote } = outcome;
0991|    672	  // Fix-2 N-15: dropped price rows inside the interval downgrade the
0992|    673	  // conclusion (CONSISTENT -> INDETERMINATE, CONFIRMED -> SUSPECTED).
0993|    674	  const conclusion = droppedPrices.length > 0
0994|    675	    ? downgradeForDroppedRows(outcome.conclusion)
0995|    676	    : outcome.conclusion;
0996|    677	
0997|    678	  const priceRefs: RowRef[] = [];
0998|    679	  if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
0999|    680	  if (exRow !== undefined) priceRefs.push(rowRef(exRow));
1000|    681	  const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
1001|    682	
1002|    683	  // Fix-6 J-01/J-05: report the same date-scoped subsets the amount
1003|    684	  // computation uses. Reliable dates exclude event-date candidacy
1004|    685	  // even when the symbol or type is unknown.
1005|    686	  const {
1006|    687	    certainCashDropped, attributionUnknownCash, otherDateProvenCash,
1007|    688	    unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
1008|    689	  } = currentDroppedCash;
1009|    690	  const amountsUnknown = actions.length === 0;
1010|    691	  const hasCertainCash = certainCashDropped.length > 0;
1011|    692	  const unknownTypeCandidates = new Set([...unknownTypeThisDate, ...unknownTypeUnattributed]);
1012|    693	  const syntheticClauses: string[] = [];
1013|    694	  const droppedMissingClauses: string[] = [];
1014|    695	  if (hasCertainCash) {
1015|    696	    droppedMissingClauses.push(`the dropped cash amounts for ${exDate} are unknown`);
1016|    697	  }
1017|    698	  if (attributionUnknownCash.length > 0) {
1018|    699	    syntheticClauses.push(hasCertainCash
1019|    700	      ? `Additional dropped cash-type record(s) with attribution unknown (${droppedIdentities(attributionUnknownCash)}) `
1020|    701	        + `may also involve ${exDate}; `
1021|    702	        + 'whether they belong to this symbol and date cannot be proven'
1022|    703	      : `dropped cash-type record(s) with unreliable attribution exist (${droppedIdentities(attributionUnknownCash)}), `
1023|    765	  }
1024|    766	  // A synthetic group always has at least one this-date candidate:
1025|    767	  // certain dropped cash or a dropped row of unknown type at this date.
1026|    768	  const syntheticExplanation = hasCertainCash
1027|    769	    ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
1028|    770	      + 'the references cite the dropped records, whose amounts are unknown.'
1029|    771	      + (syntheticClauses.length > 0 ? ` ${syntheticClauses.join('. ')}. All amounts are unknown.` : '')
1030|    772	    : `No usable cash distribution record is available for ${exDate}; `
1031|    773	      + `${syntheticClauses.join('; ')}, so whether a cash distribution record exists cannot be determined for ${exDate} `
1032|    774	      + 'and any amount is unknown.';
1033|    775	  const ordinaryExplanation = ordinaryComputable
1034|    776	    ? 'The ordinary amount is derived by subtracting the capital-gain total.'
1035|    777	    : missingOrdinaryRows.length > 0
1036|    778	      ? 'The ordinary amount cannot be derived by subtraction while an input total is unknown.'
1037|    779	      : ordinaryCurrencyConflict
1038|    780	        ? 'The cash and capital-gain amounts are stated in conflicting currencies, '
1039|    781	          + 'so the ordinary amount cannot be derived by subtraction.'
1040|    782	        : `Currency is not declared for ${undeclaredOrdinaryRows}. A common pricing basis cannot be proven, `
1041|    783	          + 'so the ordinary amount cannot be derived by subtraction.';
1042|    784	  const missingAmountExplanation = (coverage: typeof cashCoverage, total: string) => {
1043|    785	    const rows = coverage.missingAmountRows;
1044|    786	    if (rows.length === 0) return '';
1045|    787	    const subject = rows.length === 1
1046|    788	      ? `A usable ${rows[0]!.actionType} record (${rowIdentities(rows)}) is missing its cash amount`
1047|    789	      : `Usable ${rows[0]!.actionType} records (${rowIdentities(rows)}) are missing their cash amounts`;
1048|    790	    return ` ${subject}, so the ${total} is unknown.`;
1049|    791	  };
1050|    792	  const supportingEvidence: EvidenceItem[] = [{
1051|    793	    formulaId: 'DIST.ACTION_RECORD',
1052|    794	    observed: amountsUnknown
1053|    795	      ? 'amounts unknown (no usable cash distribution record)'
1054|    796	      : `cashDividend=${categoryPresentations.cashDividend}, `
1055|    797	        + `ordinary=${ordinaryUncomputableReason ?? decimalToString(ordinaryAmount)}, `
1056|    798	        + `capitalGain=${categoryPresentations.capitalGain}, `
1057|    799	        + `returnOfCapital=${categoryPresentations.returnOfCapital}, `
1058|    800	        + `unknown=${categoryPresentations.unknown}`
1059|    801	        + (currentEvent.amountsDroppedUnknown ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
1060|    802	    rowRefs: actionRefs,
1061|    803	    explanation: amountsUnknown
1062|    804	      ? syntheticExplanation
1063|    805	      : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`
1064|    806	        + (includesCapitalGains
1065|    807	          ? ' The cash_dividend records transcribe a Dividends field that already includes capital gains. '
1066|    808	            + ordinaryExplanation
1067|    809	          : '')
1068|    810	        + missingAmountExplanation(cashCoverage, 'cash total')
1069|    811	        + missingAmountExplanation(capGainCoverage, 'capital-gain total')
1070|    812	        + missingAmountExplanation(rocCoverage, 'return-of-capital total')
1071|    813	        + missingAmountExplanation(unknownCoverage, 'unknown cash distribution total')
1072|    814	        + (currentEvent.amountsDroppedUnknown
1073|    815	          ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
1074|    816	          : ''),
1075|    817	  }];
1076|    818	  // Each adjustment factor divides two prices from the same row. The
1077|    819	  // observed and split-stripped multipliers are ratios of dimensionless factors.
1078|    820	  if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
1079|    821	    supportingEvidence.push({
1080|    822	      formulaId: 'DIST.ADJ_FACTOR',
1081|    823	      observed: decimalToString(mObserved),
1082|    824	      rowRefs: evidenceRefs,
1083|    825	      explanation:
1084|    826	        `F_prev = AdjClose/Close = ${decimalToString(fPrev)} and F_ex = ${decimalToString(fEx)}, `
1085|    827	        + 'so m_observed = F_prev/F_ex.',
1086|    828	    });
1087|    829	  }
1088|    830	  if (splitFactorProduct !== undefined && mObserved !== undefined && mDistribution !== undefined) {
1089|    831	    supportingEvidence.push({
1090|    832	      formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
1091|    833	      observed: decimalToString(mDistribution),
1092|    834	      expected: decimalToString(mObserved),
1093|    835	      rowRefs: [...splitActionRefs, ...evidenceRefs],
1094|    836	      explanation:
1095|    837	        `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
1096|    838	        + `to m_observed; stripping it gives m_dist = m_observed × ${decimalToString(splitFactorProduct)} `
1097|    839	        + `= ${decimalToString(mDistribution)}`
1098|    840	        + (!theoryBroken ? ', which is compared with the distribution multipliers.' : '.'),
1099|    841	    });
1100|    842	  } else if (splitFactorProduct !== undefined && mObserved !== undefined && droppedPossibleSplits.length > 0) {
1101|    843	    supportingEvidence.push({
1102|    844	      formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
1103|    845	      observed: 'unknown',
1104|    846	      expected: decimalToString(mObserved),
1105|    847	      rowRefs: [...splitActionRefs, ...evidenceRefs, ...droppedSplitRefs,
1106|    848	        ...droppedPossibleSplits.map(({ entry }) => ({ file: entry.file, row: entry.row }))],
1107|    849	      explanation:
1108|    850	        `The known split factor product ${decimalToString(splitFactorProduct)} is not provably complete because `
1109|    851	        + `dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
1110|    852	        + `(${droppedIdentities(droppedPossibleSplits)}) may be further split records, so the stripped multiplier is unknown.`,
1111|    853	    });
1112|    854	  }
1113|    855	  if (joint && prevClose !== undefined && !prevClose.isZero()) {
1114| 91:  expectedRatio?: Decimal;
1115| 92:  observedRatio?: Decimal;
1116| 111:  priceCurrencyBasisProven: boolean;
1117| 134:function unprovenWindowCurrencyEvidence(
1118| 137:  const currencies = new Set(rows.flatMap((row) => row.currency === undefined ? [] : [row.currency]));
1119| 139:  const undeclared = rows.filter((row) => row.currency === undefined);
1120| 142:  const conflicts = currencies.size > 1 ? rows.filter((row) => row.currency !== undefined) : [];
1121| 144:    `${row.sourceFile}:${row.sourceRow} (${row.currency ?? 'undeclared'})`).join(', ');
1122| 149:    explanation: `The window price currency basis is unproven for ${observed}, `
1123| 155:  basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
1124| 159:  if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
1125| 160:  if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
1126| 162:    const observedRatio = ratioOrUndefined(numerator, denominator);
1127| 163:    if (observedRatio !== undefined) side.observedRatio = observedRatio;
1128| 165:  const { observedRatio, expectedRatio } = side;
1129| 166:  if (observedRatio !== undefined && expectedRatio !== undefined) {
1130| 167:    side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
1131| 168:    side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
1132| 304:function droppedWindowEvidence(
1133| 344:  // Price support requires usable windows and proven price and currency bases.
1134| 347:    const { observedRatio, expectedRatio } = price;
1135| 348:    if (observedRatio !== undefined && expectedRatio !== undefined
1136| 349:      && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
1137| 365:  const { observedRatio, expectedRatio, supported } = side;
1138| 369:  if (observedRatio !== undefined && (expectedRatio === undefined || supported === undefined)) {
1139| 372:      observed: decimalToString(observedRatio),
1140| 380:  if (observedRatio === undefined || expectedRatio === undefined || supported === undefined) return;
1141| 383:    observed: decimalToString(observedRatio),
1142| 384:    expected: decimalToString(expectedRatio),
1143| 403:  const currencyEvidence = unprovenWindowCurrencyEvidence([...pre, ...post], 'SPLIT.CURRENCY_BASIS_UNPROVEN');
1144| 404:  const priceCurrencyBasisProven = currencyEvidence === undefined;
1145| 405:  const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
1146| 406:  const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
1147| 409:  const price = priceCurrencyBasisProven
1148| 434:  if (price.supported === false && price.observedRatio !== undefined && price.expectedRatio !== undefined) {
1149| 436:      price.observedRatio, price.expectedRatio, config.priceTolerancePct,
1150| 441:        observed: decimalToString(price.observedRatio),
1151| 446:          + `within tolerance while refuting the recorded factor ${decimalToString(price.expectedRatio)}; `
1152| 451:        observed: decimalToString(price.observedRatio),
1153| 452:        expected: decimalToString(price.expectedRatio),
1154| 462:  if (currencyEvidence !== undefined) {
1155| 463:    counterEvidence.push(currencyEvidence);
1156| 464:    missingEvidence.push(currencyEvidence.explanation);
1157| 467:    const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, pre.length + post.length > 0);
1158| 501:    price, priceCurrencyBasisProven, volume, expectedPostClose,
1159| 576:export function selectSplitCandidate(priceRatio: Decimal): SplitCandidateSelection {
1160| 580:    const residual = logResidual(priceRatio, factor.ratio);
1161| 585:        relativeResidual: relativeResidual(priceRatio, factor.ratio),
1162| 610:  singleDayRatio: Decimal;
1163| 612:  singleDayRatios: Decimal[];
1164| 613:  /** Scan ratio used to locate candidate windows. Judging it requires a proven currency basis. */
1165| 614:  priceRatio: Decimal;
1166| 615:  priceCurrencyBasisProven: boolean;
1167| 616:  volumeRatio?: Decimal;
1168| 657:  'A currency or unit change in the source data can mimic a split ratio.',
1169| 662:  volumeRatio: Decimal | undefined, candidateRatio: Decimal, config: AuditConfig,
1170| 664:  if (volumeRatio === undefined) return 'MISSING';
1171| 666:  const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
1172| 667:  return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
1173| 675:  singleDayRatio: Decimal;
1174| 687:    const singleDayRatio = previous.close.div(current.close);
1175| 689:    if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
1176| 697:    anchors.push({ index, singleDayRatio, record });
1177| 746:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1178| 747:  if (priceRatio === undefined) return undefined;
1179| 749:  const windowCandidate = selectSplitCandidate(priceRatio);
1180| 752:  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1181| 755:  const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
1182| 756:  const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
1183| 772:    singleDayRatio: anchor.singleDayRatio,
1184| 773:    singleDayRatios: [anchor.singleDayRatio],
1185| 774:    priceRatio,
1186| 775:    priceCurrencyBasisProven: check.priceCurrencyBasisProven,
1187| 776:    volumeRatio,
1188| 808:  const currencyEvidence = unprovenWindowCurrencyEvidence(
1189| 811:  const priceCurrencyBasisProven = currencyEvidence === undefined;
1190| 814:  // Candidate-based evidence requires a proven window currency basis.
1191| 818:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1192| 819:  if (priceRatio === undefined) return undefined;
1193| 821:  const windowCandidate = selectSplitCandidate(priceRatio);
1194| 822:  if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
1195| 830:    (product, anchor) => product.mul(anchor.singleDayRatio),
1196| 842:  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1197| 845:  const volumeSupport = priceCurrencyBasisProven
1198| 846:    ? hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config)
1199| 853:  const supportingEvidence: EvidenceItem[] = priceCurrencyBasisProven ? [{
1200| 855:    observed: decimalToString(priceRatio),
1201| 862:  if (priceCurrencyBasisProven && cluster.length > 1) {
1202| 866:        observed: decimalToString(anchor.singleDayRatio),
1203| 1042:  if (volumeSupport === 'SUPPORTS' && volumeRatio !== undefined) {
1204| 1045:      observed: decimalToString(volumeRatio),
1205| 1054:  } else if (volumeSupport === 'CONTRADICTS' && volumeRatio !== undefined) {
1206| 1057:      observed: decimalToString(volumeRatio),
1207| 1069:  } else if (priceCurrencyBasisProven) {
1208| 1074:  if (currencyEvidence !== undefined) {
1209| 1075:    counterEvidence.push(currencyEvidence);
1210| 1076:    missingEvidence.push(currencyEvidence.explanation);
1211| 1083:    const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, true);
1212| 1095:    singleDayRatio: first.singleDayRatio,
1213| 1096:    singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
1214| 1097:    priceRatio,
1215| 1098:    priceCurrencyBasisProven,
1216| 1099:    volumeRatio,
1217| 1111:      !priceCurrencyBasisProven || volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
1218|         'A usable corporate action record for the suspected split is unavailable.',
1219|       ),
1220|     });
1221|   }
1222| 
1223|   return drafts;
1224| }
1225| 
1226| function distributionHypothesisText(check: DistributionCheck): string {
1227|   const total = check.interpretations.find((item) => item.kind === 'TOTAL');
1228|   const observed = check.mObserved !== undefined
1229|     ? `observed Adj Close multiplier ${decimalToString(check.mObserved)}`
1230|     : 'no computable Adj Close multiplier';
1231|   const stripped = check.splitFactorProduct !== undefined && check.mDistribution !== undefined
1232|     ? `, distribution multiplier after stripping the in-interval split factor ${decimalToString(check.mDistribution)}`
1233|     : '';
1234|   // The theoretical multiplier is available only on a proven currency basis.
1235|   const expected = total?.theoreticalMultiplier !== undefined
1236|     ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
1237|     : '';
1238|   const joint = check.intervalExDates.length > 1
1239|     ? ` Ex-dates ${check.intervalExDates.join(', ')} share one observation interval and are judged jointly.`
1240|     : '';
1241|   const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
1242|   // Fix-4 K-03: a synthetic group has no usable cash record, so its
1243|   // zero amount placeholders must never read as observed amounts.
1244|   // Qualify the displayed amounts when dropped rows can change either total.
1245|   const amounts = check.amountsUnknown
1246|     ? '(distribution amounts unknown: no usable cash distribution record)'
1247|     : `(ordinary ${check.ordinaryUncomputableReason ?? decimalToString(check.ordinaryAmount)}, `
1248|       + `capital gain ${check.categoryPresentations.capitalGain}`
1249|       + (check.cashCapGainDroppedUnknown ? ', usable records only (dropped rows may add unknown amounts)' : '')
1250|       + ')';
1251|   return (
1252|     `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
1253|     + `${amounts}.${joint}${note}`
1254|   );
1255| }
1256| 
1257| export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
1258|   return checks.map((check) => ({
1259|     category: 'DISTRIBUTION' as const,
1260|     code: check.code,
1261|     status: check.conclusion,
1262|     severity: severityForStatus(check.conclusion, 'DISTRIBUTION'),
1263|     symbol: check.symbol,
1264| 
1265|  RUN  v5.1.2 /tmp/r9.oxJF
1266| 
1267| 
1268| exec
1269| /bin/bash -lc "nl -ba src/core/distribution-audit.ts|sed -n '670,789p;855,935p'; grep -nE 'cluster|Dropped|cumulative' src/core/distribution-audit.ts|tail -42; head -80 tests/unit/fix8-regressions*; grep -nE 'it\\(|test\\(' tests/unit/fix8*; tail "'$(cat /tmp/r9dir)/unit.log' in /home/hatch/workspace/p048-establishment-r9
1270|  succeeded in 322ms:
1271|    670	  );
1272|    671	  const { code, conditionalNote } = outcome;
1273|    672	  // Fix-2 N-15: dropped price rows inside the interval downgrade the
1274|    673	  // conclusion (CONSISTENT -> INDETERMINATE, CONFIRMED -> SUSPECTED).
1275|    674	  const conclusion = droppedPrices.length > 0
1276|    675	    ? downgradeForDroppedRows(outcome.conclusion)
1277|    676	    : outcome.conclusion;
1278|    677	
1279|    678	  const priceRefs: RowRef[] = [];
1280|    679	  if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
1281|    680	  if (exRow !== undefined) priceRefs.push(rowRef(exRow));
1282|    681	  const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
1283|    682	
1284|    683	  // Fix-6 J-01/J-05: report the same date-scoped subsets the amount
1285|    684	  // computation uses. Reliable dates exclude event-date candidacy
1286|    685	  // even when the symbol or type is unknown.
1287|    686	  const {
1288|    687	    certainCashDropped, attributionUnknownCash, otherDateProvenCash,
1289|    688	    unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
1290|    689	  } = currentDroppedCash;
1291|    690	  const amountsUnknown = actions.length === 0;
1292|    691	  const hasCertainCash = certainCashDropped.length > 0;
1293|    692	  const unknownTypeCandidates = new Set([...unknownTypeThisDate, ...unknownTypeUnattributed]);
1294|    693	  const syntheticClauses: string[] = [];
1295|    694	  const droppedMissingClauses: string[] = [];
1296|    695	  if (hasCertainCash) {
1297|    696	    droppedMissingClauses.push(`the dropped cash amounts for ${exDate} are unknown`);
1298|    697	  }
1299|    698	  if (attributionUnknownCash.length > 0) {
1300|    699	    syntheticClauses.push(hasCertainCash
1301|    700	      ? `Additional dropped cash-type record(s) with attribution unknown (${droppedIdentities(attributionUnknownCash)}) `
1302|    701	        + `may also involve ${exDate}; `
1303|    702	        + 'whether they belong to this symbol and date cannot be proven'
1304|    703	      : `dropped cash-type record(s) with unreliable attribution exist (${droppedIdentities(attributionUnknownCash)}), `
1305|    704	        + 'but whether they belong to this symbol and date cannot be proven');
1306|    705	    droppedMissingClauses.push(
1307|    706	      'whether the cash-type rows with attribution unknown belong to this symbol and date is unknown',
1308|    707	    );
1309|    708	  }
1310|    709	  const article = hasCertainCash ? 'A' : 'a';
1311|    710	  const droppedSubject = hasCertainCash ? 'Dropped' : 'dropped';
1312|    711	  for (const [date, rows] of droppedRowsByDate(otherDateProvenCash)) {
1313|    712	    const certainRows = rows.filter(({ certain }) => certain);
1314|    713	    const uncertainRows = rows.filter(({ certain }) => !certain);
1315|    714	    if (certainRows.length > 0) {
1316|    715	      const single = certainRows.length === 1;
1317|    716	      syntheticClauses.push(
1318|    717	        `${single ? `${article} dropped cash record` : `${droppedSubject} cash records`} `
1319|    718	        + `dated ${date} (${droppedIdentities(certainRows)}) `
1320|    719	        + `${single ? 'is' : 'are'} proven to belong to another ex-date of the joint interval`
1321|    720	        + (hasCertainCash ? ` and ${single ? 'is not a record' : 'are not records'} for ${exDate}` : ''),
1322|    721	      );
1323|    722	      droppedMissingClauses.push(
1324|    723	        single
1325|    724	          ? `the dropped cash record dated ${date} belongs to another ex-date of the interval and its amount is unknown`
1326|    725	          : `the dropped cash records dated ${date} belong to another ex-date of the interval and their amounts are unknown`,
1327|    726	      );
1328|    727	    }
1329|    728	    if (uncertainRows.length > 0) {
1330|    729	      const single = uncertainRows.length === 1;
1331|    730	      syntheticClauses.push(
1332|    731	        `${single ? `${article} dropped cash-type record` : `${droppedSubject} cash-type records`} `
1333|    732	        + `reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
1334|    733	        + `${single ? 'is not a record' : 'are not records'} for ${exDate}, `
1335|    734	        + `although whether ${single ? 'it belongs' : 'they belong'} to this symbol cannot be proven`,
1336|    735	      );
1337|    736	      droppedMissingClauses.push(
1338|    737	        single
1339|    738	          ? `whether the dropped cash-type record reliably dated ${date} belongs to this symbol is unknown, `
1340|    739	            + `and records reliably dated ${date} are not records for ${exDate}`
1341|    740	          : `the dropped cash-type records reliably dated ${date} are not records for ${exDate}, `
1342|    741	            + 'and whether they belong to this symbol is unknown',
1343|    742	      );
1344|    743	    }
1345|    744	  }
1346|    745	  if (unknownTypeCandidates.size > 0) {
1347|    746	    const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
1348|    747	    syntheticClauses.push(
1349|    748	      (hasCertainCash ? 'Additional dropped row(s) with unknown type' : 'the dropped row(s) with unknown type')
1350|    749	      + ` (${identities}) may ${hasCertainCash ? 'also ' : ''}involve a cash distribution`,
1351|    750	    );
1352|    751	    droppedMissingClauses.push(
1353|    752	      `whether the unknown-type rows (${identities}) involve a cash distribution for ${exDate} is unknown`,
1354|    753	    );
1355|    754	  }
1356|    755	  for (const [date, rows] of droppedRowsByDate(unknownTypeOtherDate)) {
1357|    756	    const single = rows.length === 1;
1358|    757	    const typeAndDate = single ? 'has unknown type and is not a record' : 'have unknown type and are not records';
1359|    758	    syntheticClauses.push(
1360|    759	      `${single ? `${article} dropped row` : `${droppedSubject} rows`} `
1361|    760	      + `reliably dated ${date} (${droppedIdentities(rows)}) ${typeAndDate} for ${exDate}`,
1362|    761	    );
1363|    762	    droppedMissingClauses.push(
1364|    763	      `the dropped ${single ? 'row' : 'rows'} reliably dated ${date} ${typeAndDate} for ${exDate}`,
1365|    764	    );
1366|    765	  }
1367|    766	  // A synthetic group always has at least one this-date candidate:
1368|    767	  // certain dropped cash or a dropped row of unknown type at this date.
1369|    768	  const syntheticExplanation = hasCertainCash
1370|    769	    ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
1371|    770	      + 'the references cite the dropped records, whose amounts are unknown.'
1372|    771	      + (syntheticClauses.length > 0 ? ` ${syntheticClauses.join('. ')}. All amounts are unknown.` : '')
1373|    772	    : `No usable cash distribution record is available for ${exDate}; `
1374|    773	      + `${syntheticClauses.join('; ')}, so whether a cash distribution record exists cannot be determined for ${exDate} `
1375|    774	      + 'and any amount is unknown.';
1376|    775	  const ordinaryExplanation = ordinaryComputable
1377|    776	    ? 'The ordinary amount is derived by subtracting the capital-gain total.'
1378|    777	    : missingOrdinaryRows.length > 0
1379|    778	      ? 'The ordinary amount cannot be derived by subtraction while an input total is unknown.'
1380|    779	      : ordinaryCurrencyConflict
1381|    780	        ? 'The cash and capital-gain amounts are stated in conflicting currencies, '
1382|    781	          + 'so the ordinary amount cannot be derived by subtraction.'
1383|    782	        : `Currency is not declared for ${undeclaredOrdinaryRows}. A common pricing basis cannot be proven, `
1384|    783	          + 'so the ordinary amount cannot be derived by subtraction.';
1385|    784	  const missingAmountExplanation = (coverage: typeof cashCoverage, total: string) => {
1386|    785	    const rows = coverage.missingAmountRows;
1387|    786	    if (rows.length === 0) return '';
1388|    787	    const subject = rows.length === 1
1389|    788	      ? `A usable ${rows[0]!.actionType} record (${rowIdentities(rows)}) is missing its cash amount`
1390|    789	      : `Usable ${rows[0]!.actionType} records (${rowIdentities(rows)}) are missing their cash amounts`;
1391|    855	  if (joint && prevClose !== undefined && !prevClose.isZero()) {
1392|    856	    const perEvent = clusterEvents.map((event) => {
1393|    857	      if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
1394|    858	        return `${event.exDate}: D=unknown, multiplier=unknown`;
1395|    859	      }
1396|    860	      const total = kindAmount('TOTAL', event);
1397|    861	      const multiplier = priceComparisonProven ? decimalToString(new Decimal(1).minus(total.div(prevClose))) : 'unknown';
1398|    862	      return `${event.exDate}: D=${decimalToString(total)}, multiplier=${multiplier}`;
1399|    863	    });
1400|    864	    const unknownEventAmounts = clusterEvents.some((event) => !event.cashCapGainComplete);
1401|    865	    // theoryBroken covers missing amounts (including categories outside D),
1402|    866	    // an unproven currency basis, and negated theories.
1403|    867	    const jointComparable = !theoryBroken && mDistribution !== undefined;
1404|    868	    const jointLimitations = [
1405|    869	      unknownEventAmounts
1406|    870	        ? 'The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
1407|    871	        : 'The joint comparison cannot be completed.',
1408|    872	    ];
1409|    873	    if (!unknownEventAmounts && missingAmount) {
1410|    874	      jointLimitations.push(clusterEvents.some((event) => !event.amountsComplete)
1411|    875	        ? 'Other distribution amounts are unknown.'
1412|    876	        : 'Dropped distribution records leave the interval incomplete.');
1413|    877	    }
1414|    878	    if (currencyConflict) {
1415|    879	      jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
1416|    880	    } else if (!priceComparisonProven) {
1417|    881	      jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
1418|    882	    }
1419|    883	    if (provenNegativeDates.length > 0) {
1420|    884	      const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
1421|    885	      jointLimitations.push(
1422|    886	        `The INCLUDES_CAPITAL_GAINS theory is negated for ${dateLabel} ${provenNegativeDates.join(', ')} `
1423|    887	        + 'because the records contradict the declared semantics.',
1424|    888	      );
1425|    889	    }
1426|    890	    if (mDistribution === undefined) {
1427|    891	      jointLimitations.push('The observed distribution multiplier is unavailable.');
1428|    892	    }
1429|    893	    supportingEvidence.push({
1430|    894	      formulaId: 'DIST.INTERVAL_JOINT',
1431|    895	      observed: perEvent.join('; '),
1432|    896	      rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
1433|    897	      explanation:
1434|    898	        `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
1435|    899	        + (jointComparable
1436|    900	          ? 'multipliers are multiplied together and compared once with the single observed '
1437|    901	            + 'multiplier; the interval is never counted twice.'
1438|    902	          : 'multipliers would be combined into a single product for one comparison. '
1439|    903	            + jointLimitations.join(' '))
1440|    904	        + (clusterEvents.some((event) => event.cashCapGainDroppedUnknown)
1441|    905	          ? ' The references include dropped records that may add amounts.'
1442|    906	          : ''),
1443|    907	    });
1444|    908	  }
1445|    909	  // Match and mismatch evidence require a theoretical multiplier, which
1446|    910	  // already requires a proven amount-to-price basis.
1447|    911	  for (const interpretation of interpretations) {
1448|    912	    if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined
1449|    913	      || interpretation.distributionAmount === undefined) continue;
1450|    914	    supportingEvidence.push({
1451|    915	      formulaId: 'DIST.MULTIPLIER_MATCH',
1452|    916	      observed: decimalToString(mDistribution!),
1453|    917	      expected: decimalToString(interpretation.theoreticalMultiplier),
1454|    918	      rowRefs: evidenceRefs,
1455|    919	      explanation:
1456|    920	        `The observed multiplier matches the ${INTERPRETATION_LABELS[interpretation.kind]} `
1457|    921	        + (joint
1458|    922	          ? `interpretation (product of per-event 1 - D_i/P_prev multipliers; combined D = ${decimalToString(interpretation.distributionAmount)}).`
1459|    923	          : `interpretation (1 - D/P_prev with D = ${decimalToString(interpretation.distributionAmount)}).`),
1460|    924	    });
1461|    925	  }
1462|    926	  if (rocCoverage.amountRows.some((action) => action.cashAmount.gt(0))) {
1463|    927	    supportingEvidence.push({
1464|    928	      formulaId: 'DIST.RETURN_OF_CAPITAL',
1465|    929	      observed: categoryPresentations.returnOfCapital,
1466|    930	      rowRefs: actionRefs,
1467|    931	      explanation:
1468|    932	        'The return of capital is reported separately and is not counted as an '
1469|    933	        + 'ordinary dividend in any multiplier interpretation.'
1470|    934	        + (currentEvent.rocDroppedUnknown
1471|    935	          ? ' The amount sums only the usable records; dropped rows may add unknown amounts.'
1472| 1271:  // interval: the cluster's cash-dropped set is the union over its
1473| 1274:  const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1474| 1275:    const symbol = cluster.groups[0]!.symbol;
1475| 1276:    const union: AffectingDroppedRow[] = [];
1476| 1278:    const add = (entry: DroppedRow, certain: boolean) => {
1477| 1284:    for (const group of cluster.groups) {
1478| 1292:        && !cashDateInInterval(cluster, entry.exDate)) continue;
1479| 1299:  const clusterSplitDropped = (cluster: IntervalCluster, candidates: readonly DroppedRow[]): AffectingDroppedRow[] => {
1480| 1300:    const symbol = cluster.groups[0]!.symbol;
1481| 1301:    const affecting: AffectingDroppedRow[] = [];
1482| 1305:        ? cashDateInInterval(cluster, entry.exDate)
1483| 1315:  const clusterPriceDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1484| 1316:    const symbol = cluster.groups[0]!.symbol;
1485| 1317:    const affecting: AffectingDroppedRow[] = [];
1486| 1321:        ? (cluster.prevRow === undefined || entry.date >= cluster.prevRow.date)
1487| 1322:          && (cluster.exRow === undefined || entry.date <= cluster.exRow.date)
1488| 1330:  // R-03: cluster ex-dates by observation interval (prevRow, exRow). The
1489| 1332:  const clusters = new Map<string, IntervalCluster>();
1490| 1333:  const clusterOf = new Map<DistributionGroup, IntervalCluster>();
1491| 1341:    const cluster = clusters.get(key) ?? { groups: [], prevRow, exRow };
1492| 1342:    cluster.groups.push(group);
1493| 1343:    clusters.set(key, cluster);
1494| 1344:    clusterOf.set(group, cluster);
1495| 1348:    const cluster = clusterOf.get(group)!;
1496| 1350:      group, cluster, actions,
1497| 1351:      clusterCashDropped(cluster), clusterSplitDropped(cluster, splitDropped),
1498| 1352:      clusterSplitDropped(cluster, possibleSplitsDropped), clusterPriceDropped(cluster),
1499| 1359:  // broken chain stays broken: once a link is uncomputable the cumulative
1500| 1363:  const orderedClusters = [...clusters.values()].sort((a, b) =>
1501| 1366:  const cumulativeBySymbol = new Map<string, {
1502| 1371:  for (const cluster of orderedClusters) {
1503| 1372:    const symbol = cluster.groups[0]!.symbol;
1504| 1373:    const state = cumulativeBySymbol.get(symbol) ?? {
1505| 1378:    const representative = checksByGroup.get(cluster.groups[0]!)!;
1506| 1380:    // by dropped price rows breaks the cumulative chains (theoretical
1507| 1383:    // dropped-row downgrade), but no cumulative value may silently
1508| 1392:      const cumulative = !chainBroken && previous !== undefined && interpretation.theoreticalMultiplier !== undefined
1509| 1395:      state.theoretical.set(interpretation.kind, cumulative);
1510| 1398:    cumulativeBySymbol.set(symbol, state);
1511| 1399:    for (const group of cluster.groups) {
1512| 1401:      check.cumulativeObservedMultiplier = state.observed;
1513| 1403:        interpretation.cumulativeTheoreticalMultiplier = state.theoretical.get(interpretation.kind);
1514| import { describe, expect, it } from 'vitest';
1515| import Decimal from 'decimal.js';
1516| import { checkDistributionEvents } from '../../src/core/distribution-audit';
1517| import { distributionFindingDrafts } from '../../src/core/evidence';
1518| import {
1519|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditFinding, type CorporateAction,
1520|   type DroppedRow, type PriceRow,
1521| } from '../../src/core/types';
1522| import { handleAuditRequest } from '../../src/worker/audit.worker';
1523| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
1524| 
1525| const CONFIG: AuditConfig = {
1526|   ...DEFAULT_AUDIT_CONFIG,
1527|   priceBasis: 'UNADJUSTED',
1528|   volumeBasis: 'UNADJUSTED',
1529|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
1530|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
1531| };
1532| 
1533| const EVENT_DATE = '2026-03-10';
1534| const SPLIT_ACTION = 'X,2026-03-10,stock_split,,2,1,';
1535| 
1536| function distributionPrices(previousCurrency = 'EUR', exCurrency = previousCurrency): string[] {
1537|   return [
1538|     `X,2026-03-09,100,100,100,100,98,1,${previousCurrency}`,
1539|     `X,2026-03-13,100,100,100,100,100,1,${exCurrency}`,
1540|   ];
1541| }
1542| 
1543| function splitPrices(currencies: string[]): string[] {
1544|   return ['2026-03-05', '2026-03-06', '2026-03-09', EVENT_DATE, '2026-03-11', '2026-03-12']
1545|     .map((date, index) => {
1546|       const close = index < 3 ? 100 : 50;
1547|       return `X,${date},${close},${close},${close},${close},${close},${index < 3 ? 1 : 2},${currencies[index] ?? ''}`;
1548|     });
1549| }
1550| 
1551| async function findingFor(
1552|   actions: string[], prices = distributionPrices(),
1553|   category: AuditFinding['category'] = 'DISTRIBUTION',
1554|   dividendsFieldSemantics = CONFIG.dividendsFieldSemantics,
1555| ): Promise<AuditFinding> {
1556|   const encoder = new TextEncoder();
1557|   const request: WorkerRequest = {
1558|     type: 'AUDIT',
1559|     requestId: 'fix8-currency',
1560|     config: { ...CONFIG, dividendsFieldSemantics },
1561|     files: [
1562|       {
1563|         role: 'prices', fileName: 'prices.csv',
1564|         bytes: encoder.encode([
1565|           'symbol,date,open,high,low,close,adj_close,volume,currency', ...prices,
1566|         ].join('\n')).buffer,
1567|       },
1568|       {
1569|         role: 'actions', fileName: 'actions.csv',
1570|         bytes: encoder.encode([
1571|           'symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions,
1572|         ].join('\n')).buffer,
1573|       },
1574|     ],
1575|   };
1576|   const responses: WorkerResponse[] = [];
1577|   await handleAuditRequest(request, (response) => responses.push(response));
1578|   const result = responses.find((response) => response.type === 'RESULT');
1579|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
1580|   const findings = result.report.findings.filter((finding) =>
1581|     finding.category === category && finding.symbol === 'X' && finding.eventDate === EVENT_DATE);
1582|   expect(findings).toHaveLength(1);
1583|   return findings[0]!;
1584| }
1585| 
1586| function evidence(finding: AuditFinding, formulaId: string) {
1587|   return [...finding.supportingEvidence, ...finding.counterEvidence].find((item) => item.formulaId === formulaId);
1588| }
1589| 
1590| function expectWithheldMultiplier(finding: AuditFinding) {
1591|   expect(finding.hypothesis).not.toContain('total-distribution expectation');
1592|   expect(evidence(finding, 'DIST.MULTIPLIER_MATCH')).toBeUndefined();
1593|   expect(evidence(finding, 'DIST.MULTIPLIER_MISMATCH')).toBeUndefined();
1594| 136:    expect(record?.observed.split(', ')).toContain(`${field}=EUR 3 + USD 2`);
1595| 150:  it('withholds the price comparison when an endpoint price is undeclared', async () => {
1596| 161:  it('retains the contradiction for comparable EUR amounts even when prices are USD', async () => {
1597| 177:  it('keeps internally comparable joint amounts and withholds partial amounts and multipliers', async () => {
1598| 314:  it('G-04 retains TOTAL D with only a dropped ROC row', () => {
1599| 324:  it('G-04 withholds only the dependent amounts when one event lacks a capital-gain amount under ORDINARY_ONLY', () => {
1600| 335:  it('G-05 reports an unknown stripped multiplier when a mistyped row could be another split', async () => {
1601| 362:  it('G-05 breaks the cumulative observed chain across a possible dropped split', () => {
1602| 387:  it('G-06 computes ordinary as zero and TOTAL D as cash when cash equals capital gain', () => {
1603| 
1604|  RUN  v5.1.2 /tmp/r9.oxJF
1605| 
1606| 
1607| exec
1608| /bin/bash -lc "nl -ba src/core/distribution-audit.ts|sed -n '550,579p;791,888p;945,1040p;1384,1395p'; sed -n '200,265p' tests/unit/fix8*; ls tests/unit; ls scripts" in /home/hatch/workspace/p048-establishment-r9
1609|  succeeded in 605ms:
1610|    550	      ordinary,
1611|    551	      capitalGain: capGainCoverage.amount,
1612|    552	      unknown: unknownCoverage.amount,
1613|    553	    };
1614|    554	  });
1615|    555	  const provenNegativeDates = includesCapitalGains
1616|    556	    ? clusterEvents.filter((event) => event.cashCapGainComplete && event.subtractionComparable && event.ordinary.lt(0))
1617|    557	      .map((event) => event.exDate)
1618|    558	    : [];
1619|    559	  const currentEvent = clusterEvents.find((event) => event.exDate === exDate)!;
1620|    560	  const {
1621|    561	    cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
1622|    562	    ordinaryBasis, ordinaryComputable, missingOrdinaryRows,
1623|    563	  } = currentEvent;
1624|    564	  const presentCategory = ({ amountRows, amount, basis, missingAmountRows }: typeof cashCoverage) => {
1625|    565	    const subtotal = basis.comparable ? decimalToString(amount) : currencyBreakdown(amountRows);
1626|    566	    if (missingAmountRows.length === 0) return subtotal;
1627|    567	    return amountRows.length === 0 ? 'unknown' : `unknown (usable subtotal ${subtotal})`;
1628|    568	  };
1629|    569	  const categoryPresentations = {
1630|    570	    cashDividend: presentCategory(cashCoverage),
1631|    571	    capitalGain: presentCategory(capGainCoverage),
1632|    572	    returnOfCapital: presentCategory(rocCoverage),
1633|    573	    unknown: presentCategory(unknownCoverage),
1634|    574	  };
1635|    575	  const cashDividendAmount = cashCoverage.amount;
1636|    576	  const capitalGainAmount = capGainCoverage.amount;
1637|    577	  const returnOfCapitalAmount = rocCoverage.amount;
1638|    578	  const unknownAmount = unknownCoverage.amount;
1639|    579	  const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
1640|    791	  };
1641|    792	  const supportingEvidence: EvidenceItem[] = [{
1642|    793	    formulaId: 'DIST.ACTION_RECORD',
1643|    794	    observed: amountsUnknown
1644|    795	      ? 'amounts unknown (no usable cash distribution record)'
1645|    796	      : `cashDividend=${categoryPresentations.cashDividend}, `
1646|    797	        + `ordinary=${ordinaryUncomputableReason ?? decimalToString(ordinaryAmount)}, `
1647|    798	        + `capitalGain=${categoryPresentations.capitalGain}, `
1648|    799	        + `returnOfCapital=${categoryPresentations.returnOfCapital}, `
1649|    800	        + `unknown=${categoryPresentations.unknown}`
1650|    801	        + (currentEvent.amountsDroppedUnknown ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
1651|    802	    rowRefs: actionRefs,
1652|    803	    explanation: amountsUnknown
1653|    804	      ? syntheticExplanation
1654|    805	      : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`
1655|    806	        + (includesCapitalGains
1656|    807	          ? ' The cash_dividend records transcribe a Dividends field that already includes capital gains. '
1657|    808	            + ordinaryExplanation
1658|    809	          : '')
1659|    810	        + missingAmountExplanation(cashCoverage, 'cash total')
1660|    811	        + missingAmountExplanation(capGainCoverage, 'capital-gain total')
1661|    812	        + missingAmountExplanation(rocCoverage, 'return-of-capital total')
1662|    813	        + missingAmountExplanation(unknownCoverage, 'unknown cash distribution total')
1663|    814	        + (currentEvent.amountsDroppedUnknown
1664|    815	          ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
1665|    816	          : ''),
1666|    817	  }];
1667|    818	  // Each adjustment factor divides two prices from the same row. The
1668|    819	  // observed and split-stripped multipliers are ratios of dimensionless factors.
1669|    820	  if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
1670|    821	    supportingEvidence.push({
1671|    822	      formulaId: 'DIST.ADJ_FACTOR',
1672|    823	      observed: decimalToString(mObserved),
1673|    824	      rowRefs: evidenceRefs,
1674|    825	      explanation:
1675|    826	        `F_prev = AdjClose/Close = ${decimalToString(fPrev)} and F_ex = ${decimalToString(fEx)}, `
1676|    827	        + 'so m_observed = F_prev/F_ex.',
1677|    828	    });
1678|    829	  }
1679|    830	  if (splitFactorProduct !== undefined && mObserved !== undefined && mDistribution !== undefined) {
1680|    831	    supportingEvidence.push({
1681|    832	      formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
1682|    833	      observed: decimalToString(mDistribution),
1683|    834	      expected: decimalToString(mObserved),
1684|    835	      rowRefs: [...splitActionRefs, ...evidenceRefs],
1685|    836	      explanation:
1686|    837	        `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
1687|    838	        + `to m_observed; stripping it gives m_dist = m_observed × ${decimalToString(splitFactorProduct)} `
1688|    839	        + `= ${decimalToString(mDistribution)}`
1689|    840	        + (!theoryBroken ? ', which is compared with the distribution multipliers.' : '.'),
1690|    841	    });
1691|    842	  } else if (splitFactorProduct !== undefined && mObserved !== undefined && droppedPossibleSplits.length > 0) {
1692|    843	    supportingEvidence.push({
1693|    844	      formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
1694|    845	      observed: 'unknown',
1695|    846	      expected: decimalToString(mObserved),
1696|    847	      rowRefs: [...splitActionRefs, ...evidenceRefs, ...droppedSplitRefs,
1697|    848	        ...droppedPossibleSplits.map(({ entry }) => ({ file: entry.file, row: entry.row }))],
1698|    849	      explanation:
1699|    850	        `The known split factor product ${decimalToString(splitFactorProduct)} is not provably complete because `
1700|    851	        + `dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
1701|    852	        + `(${droppedIdentities(droppedPossibleSplits)}) may be further split records, so the stripped multiplier is unknown.`,
1702|    853	    });
1703|    854	  }
1704|    855	  if (joint && prevClose !== undefined && !prevClose.isZero()) {
1705|    856	    const perEvent = clusterEvents.map((event) => {
1706|    857	      if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
1707|    858	        return `${event.exDate}: D=unknown, multiplier=unknown`;
1708|    859	      }
1709|    860	      const total = kindAmount('TOTAL', event);
1710|    861	      const multiplier = priceComparisonProven ? decimalToString(new Decimal(1).minus(total.div(prevClose))) : 'unknown';
1711|    862	      return `${event.exDate}: D=${decimalToString(total)}, multiplier=${multiplier}`;
1712|    863	    });
1713|    864	    const unknownEventAmounts = clusterEvents.some((event) => !event.cashCapGainComplete);
1714|    865	    // theoryBroken covers missing amounts (including categories outside D),
1715|    866	    // an unproven currency basis, and negated theories.
1716|    867	    const jointComparable = !theoryBroken && mDistribution !== undefined;
1717|    868	    const jointLimitations = [
1718|    869	      unknownEventAmounts
1719|    870	        ? 'The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
1720|    871	        : 'The joint comparison cannot be completed.',
1721|    872	    ];
1722|    873	    if (!unknownEventAmounts && missingAmount) {
1723|    874	      jointLimitations.push(clusterEvents.some((event) => !event.amountsComplete)
1724|    875	        ? 'Other distribution amounts are unknown.'
1725|    876	        : 'Dropped distribution records leave the interval incomplete.');
1726|    877	    }
1727|    878	    if (currencyConflict) {
1728|    879	      jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
1729|    880	    } else if (!priceComparisonProven) {
1730|    881	      jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
1731|    882	    }
1732|    883	    if (provenNegativeDates.length > 0) {
1733|    884	      const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
1734|    885	      jointLimitations.push(
1735|    886	        `The INCLUDES_CAPITAL_GAINS theory is negated for ${dateLabel} ${provenNegativeDates.join(', ')} `
1736|    887	        + 'because the records contradict the declared semantics.',
1737|    888	      );
1738|    945	      formulaId: 'DIST.FIELD_SEMANTICS_CONTRADICTION',
1739|    946	      observed:
1740|    947	        `cashDividend=${decimalToString(cashDividendAmount)}, `
1741|    948	        + `capitalGain=${decimalToString(capitalGainAmount)}, `
1742|    949	        + `derivedOrdinary=${decimalToString(ordinaryAmount)}`,
1743|    950	      rowRefs: actionRefs,
1744|    951	      explanation:
1745|    952	        'The Dividends field is declared to include capital gains, yet the cash_dividend total '
1746|    953	        + `is smaller than the capital-gain total for ex-date ${exDate}. Subtracting would make `
1747|    954	        + 'the ordinary amount negative, so the records contradict the declared semantics.',
1748|    955	    });
1749|    956	  }
1750|    957	  if (dropped.length > 0) {
1751|    958	    counterEvidence.push({
1752|    959	      formulaId: 'DIST.DROPPED_ACTION',
1753|    960	      observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
1754|    961	      rowRefs: droppedCashRefs,
1755|    962	      explanation:
1756|    963	        `${intervalCoverageText(droppedAffecting, 'action row')} during parsing or validation, `
1757|    964	        + 'so the total distribution amount '
1758|    965	        + 'across the observation interval is unknown and the interval comparison cannot be completed.',
1759|    966	    });
1760|    967	  }
1761|    968	  if (droppedSplits.length > 0) {
1762|    969	    counterEvidence.push({
1763|    970	      formulaId: 'DIST.DROPPED_SPLIT_ACTION',
1764|    971	      observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
1765|    972	      rowRefs: droppedSplitRefs,
1766|    973	      explanation:
1767|    974	        `${intervalCoverageText(droppedSplitsAffecting, 'split record')} during parsing or validation, `
1768|    975	        + 'so the split factor in the observed '
1769|    976	        + 'multiplier is unknown and cannot be stripped.',
1770|    977	    });
1771|    978	  }
1772|    979	  if (droppedPrices.length > 0) {
1773|    980	    counterEvidence.push({
1774|    981	      formulaId: 'DIST.DROPPED_PRICE_ROW',
1775|    982	      observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
1776|    983	      rowRefs: droppedPriceRefs,
1777|    984	      explanation:
1778|    985	        `${intervalCoverageText(droppedPricesAffecting, 'price row')} during parsing or validation, `
1779|    986	        + 'so the interval endpoints and '
1780|    987	        + 'factors rest on incomplete input.',
1781|    988	    });
1782|    989	  }
1783|    990	  for (const interpretation of interpretations) {
1784|    991	    if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1785|    992	    if (mDistribution === undefined) continue;
1786|    993	    counterEvidence.push({
1787|    994	      formulaId: 'DIST.MULTIPLIER_MISMATCH',
1788|    995	      observed: decimalToString(mDistribution),
1789|    996	      expected: decimalToString(interpretation.theoreticalMultiplier),
1790|    997	      rowRefs: evidenceRefs,
1791|    998	      explanation:
1792|    999	        `The observed multiplier does not match the ${INTERPRETATION_LABELS[interpretation.kind]} `
1793|   1000	        + `interpretation (residual ${decimalToString(interpretation.residual ?? new Decimal(0))}).`,
1794|   1001	    });
1795|   1002	  }
1796|   1003	  if (code === 'CAPITAL_GAIN_DOUBLE_COUNT') {
1797|   1004	    counterEvidence.push({
1798|   1005	      formulaId: 'DIST.DOUBLE_COUNT',
1799|   1006	      observed: decimalToString(mDistribution!),
1800|   1007	      expected: decimalToString(
1801|   1008	        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1802|   1009	      ),
1803|   1010	      rowRefs: evidenceRefs,
1804|   1011	      explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1805|   1012	        ? 'The observed multiplier matches the double-count interpretation: the '
1806|   1013	          + 'Dividends field already includes the capital-gain distribution, and '
1807|   1014	          + 'the separately listed capital gain appears to have been added again, '
1808|   1015	          + 'counting it twice.'
1809|   1016	        : 'The observed multiplier matches the double-count interpretation: the '
1810|   1017	          + 'capital-gain distribution appears to be counted twice in the '
1811|   1018	          + 'adjustment.',
1812|   1019	    });
1813|   1020	  }
1814|   1021	  if (code === 'CAPITAL_GAIN_NOT_ADJUSTED') {
1815|   1022	    counterEvidence.push({
1816|   1023	      formulaId: 'DIST.CAPITAL_GAIN_NOT_ADJUSTED',
1817|   1024	      observed: decimalToString(mDistribution!),
1818|   1025	      expected: decimalToString(
1819|   1026	        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1820|   1027	      ),
1821|   1028	      rowRefs: evidenceRefs,
1822|   1029	      explanation: config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1823|   1030	        ? 'The observed multiplier matches the ordinary-only interpretation even '
1824|   1031	          + 'though the Dividends field includes capital gains: the capital-gain '
1825|   1032	          + 'distribution is not reflected in the adjustment factor.'
1826|   1033	        : 'The observed multiplier matches the ordinary-only interpretation: the '
1827|   1034	          + 'adjustment reflects the ordinary dividend only, so the capital-gain '
1828|   1035	          + 'distribution is not reflected in the adjustment factor.',
1829|   1036	    });
1830|   1037	  }
1831|   1038	  if (counterEvidence.length === 0) {
1832|   1039	    counterEvidence.push({
1833|   1040	      formulaId: 'DIST.COUNTER_EVIDENCE_SCAN',
1834|   1384	    // carry through contested endpoints.
1835|   1385	    const chainBroken = representative.droppedPriceRefs.length > 0;
1836|   1386	    const observedBase = state.started ? state.observed : new Decimal(1);
1837|   1387	    state.observed = !chainBroken && observedBase !== undefined && representative.mDistribution !== undefined
1838|   1388	      ? observedBase.mul(representative.mDistribution)
1839|   1389	      : undefined;
1840|   1390	    for (const interpretation of representative.interpretations) {
1841|   1391	      const previous = state.started ? state.theoretical.get(interpretation.kind) : new Decimal(1);
1842|   1392	      const cumulative = !chainBroken && previous !== undefined && interpretation.theoreticalMultiplier !== undefined
1843|   1393	        ? previous.mul(interpretation.theoreticalMultiplier)
1844|   1394	        : undefined;
1845|   1395	      state.theoretical.set(interpretation.kind, cumulative);
1846|     expect(finding.status).toBe('INDETERMINATE');
1847|     expect(finding.hypothesis).toContain('price currency basis is unproven');
1848|     expect(finding.hypothesis).not.toMatch(/ratio (?:is|of) 2|candidate 2:1|expected post-split median close/);
1849|     const blocker = finding.counterEvidence.find((item) => item.formulaId === formula);
1850|     expect(blocker?.observed).toBe('prices:prices.csv:3 (undeclared)');
1851|     expect(blocker?.rowRefs).toEqual([{ file: 'prices:prices.csv', row: 3 }]);
1852|     expect(finding.missingEvidence.join(' ')).toContain('prices:prices.csv:3 (undeclared)');
1853|     expect(finding.supportingEvidence.map((item) => item.formulaId))
1854|       .not.toContain(kind === 'recorded' ? 'SPLIT.PRICE_FACTOR' : 'SPLIT.HYPOTHESIS.PRICE_RATIO');
1855|   });
1856| 
1857|   it.each([
1858|     { kind: 'recorded', actions: [SPLIT_ACTION], status: 'CONSISTENT', hypothesis: 'window-median close ratio is 2' },
1859|     { kind: 'recordless', actions: [], status: 'SUSPECTED_ANOMALY', hypothesis: 'split-like ratio of 2' },
1860|   ])('can judge an all-undeclared $kind split window', async ({ actions, status, hypothesis }) => {
1861|     const finding = await findingFor(actions, splitPrices([]), 'SPLIT');
1862| 
1863|     expect(finding.status).toBe(status);
1864|     expect(finding.hypothesis).toContain(hypothesis);
1865|     expect(finding.counterEvidence.map((item) => item.formulaId).join(' ')).not.toContain('CURRENCY_BASIS_UNPROVEN');
1866|   });
1867| });
1868| 
1869| describe('fix8-2 distribution amount and split-factor completeness', () => {
1870|   const corePrices: PriceRow[] = ['2026-03-09', '2026-03-13'].map((date, index) => ({
1871|     symbol: 'X', date, currency: 'EUR',
1872|     open: new Decimal(100), high: new Decimal(100), low: new Decimal(100), close: new Decimal(100),
1873|     adjClose: new Decimal(index === 0 ? 98 : 100), volume: 1n,
1874|     sourceFile: 'prices:prices.csv', sourceRow: index + 2,
1875|   }));
1876| 
1877|   function action(
1878|     actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, currency = 'EUR',
1879|   ): CorporateAction {
1880|     return {
1881|       symbol: 'X', exDate: EVENT_DATE, actionType, currency,
1882|       cashAmount: amount === undefined ? undefined : new Decimal(amount),
1883|       sourceFile: 'actions:actions.csv', sourceRow,
1884|     };
1885|   }
1886| 
1887|   function droppedAction(actionType?: DroppedRow['actionType']): DroppedRow {
1888|     return {
1889|       role: 'actions', file: 'actions:actions.csv', row: 8,
1890|       code: actionType === undefined ? 'UNKNOWN_ACTION_TYPE' : 'INVALID_NUMBER',
1891|       symbol: 'X', exDate: EVENT_DATE, actionType,
1892|       reliableSymbol: true, reliableDate: true, reliableActionType: actionType !== undefined,
1893|     };
1894|   }
1895| 
1896|   function checkFor(
1897|     actions: CorporateAction[], dropped: DroppedRow[] = [],
1898|     dividendsFieldSemantics = CONFIG.dividendsFieldSemantics,
1899|   ) {
1900|     return checkDistributionEvents(corePrices, actions, { ...CONFIG, dividendsFieldSemantics }, dropped)[0]!;
1901|   }
1902| 
1903|   it.each([
1904|     {
1905|       cash: undefined, gain: 3, semantics: 'INCLUDES_CAPITAL_GAINS', missingRow: 2,
1906|       missingType: 'cash_dividend', total: 'cash total', cashText: 'unknown', gainText: '3',
1907|     },
1908|     {
1909|       cash: 4, gain: undefined, semantics: 'INCLUDES_CAPITAL_GAINS', missingRow: 3,
1910|       missingType: 'capital_gain_distribution', total: 'capital-gain total', cashText: '4', gainText: 'unknown',
1911|     },
1912| audit.test.ts
1913| csv-parse.test.ts
1914| decimal.test.ts
1915| distribution-audit.test.ts
1916| export-render.test.ts
1917| export.test.ts
1918| fix3-regressions.test.ts
1919| fix4-regressions.test.ts
1920| fix5-regressions.test.ts
1921| fix6-regressions.test.ts
1922| fix7-regressions.test.ts
1923| fix8-regressions.test.ts
1924| fixture-helpers.ts
1925| oracle-parity.test.ts
1926| repro-csv-quote-scan.test.ts
1927| repro-decimal-exponent.test.ts
1928| repro-distribution-weekend.test.ts
1929| repro-export-guard.test.ts
1930| repro-export-matrix.test.ts
1931| repro-hypothesis-duplicates.test.ts
1932| repro-r01-r13-r15-splits.test.ts
1933| repro-r02-r03-r05-r06-distributions.test.ts
1934| repro-r04-r08-r10-r17-sessions.test.ts
1935| repro-r11-r12-r14-traceability.test.ts
1936| repro-r2-csv.test.ts
1937| repro-r2-dropped.test.ts
1938| repro-r2-status.test.ts
1939| repro-r22-r23-r24-input.test.ts
1940| repro-r3-astra.test.ts
1941| repro-r3-coordinator.test.ts
1942| repro-r4-astra.test.ts
1943| repro-r4-coordinator.test.ts
1944| repro-r5-astra.test.ts
1945| repro-r5-coordinator.test.ts
1946| repro-r6-astra.test.ts
1947| repro-r6-coordinator.test.ts
1948| repro-r7-astra.test.ts
1949| repro-r7-coordinator.test.ts
1950| repro-r8-astra.test.ts
1951| repro-r8-coordinator.test.ts
1952| repro-split-rally.test.ts
1953| session-audit.test.ts
1954| smoke.test.ts
1955| split-audit.test.ts
1956| split-hypothesis.test.ts
1957| types-schema.test.ts
1958| validate.test.ts
1959| validation-codes.test.ts
1960| worker.test.ts
1961| gen-perf-data.mjs
1962| t010-screenshots.mjs
1963| t011-screenshots.mjs
1964| verify-fixtures.mjs
1965| verify-privacy.mjs
1966| 
1967| exec
1968| /bin/bash -lc "cd src/core; nl -ba distribution-audit.ts|sed -n '864,903p;1040,1097p;1220,1299p'; nl -ba split-audit.ts|sed -n '795,841p;1130,1198p'; tail -12 "'$(cat /tmp/r9dir)/unit.log; cd ../..; grep -nE "it'"\\(|\\]\\)\\('\" tests/unit/repro-r8*; grep -nE '50_?000|250_?000|attempts|Math.min' tests/e2e/*ts" in /home/hatch/workspace/p048-establishment-r9
1969|  exited 1 in 899ms:
1970|    864	    const unknownEventAmounts = clusterEvents.some((event) => !event.cashCapGainComplete);
1971|    865	    // theoryBroken covers missing amounts (including categories outside D),
1972|    866	    // an unproven currency basis, and negated theories.
1973|    867	    const jointComparable = !theoryBroken && mDistribution !== undefined;
1974|    868	    const jointLimitations = [
1975|    869	      unknownEventAmounts
1976|    870	        ? 'The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
1977|    871	        : 'The joint comparison cannot be completed.',
1978|    872	    ];
1979|    873	    if (!unknownEventAmounts && missingAmount) {
1980|    874	      jointLimitations.push(clusterEvents.some((event) => !event.amountsComplete)
1981|    875	        ? 'Other distribution amounts are unknown.'
1982|    876	        : 'Dropped distribution records leave the interval incomplete.');
1983|    877	    }
1984|    878	    if (currencyConflict) {
1985|    879	      jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
1986|    880	    } else if (!priceComparisonProven) {
1987|    881	      jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
1988|    882	    }
1989|    883	    if (provenNegativeDates.length > 0) {
1990|    884	      const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
1991|    885	      jointLimitations.push(
1992|    886	        `The INCLUDES_CAPITAL_GAINS theory is negated for ${dateLabel} ${provenNegativeDates.join(', ')} `
1993|    887	        + 'because the records contradict the declared semantics.',
1994|    888	      );
1995|    889	    }
1996|    890	    if (mDistribution === undefined) {
1997|    891	      jointLimitations.push('The observed distribution multiplier is unavailable.');
1998|    892	    }
1999|    893	    supportingEvidence.push({
2000|    894	      formulaId: 'DIST.INTERVAL_JOINT',
2001|    895	      observed: perEvent.join('; '),
2002|    896	      rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
2003|    897	      explanation:
2004|    898	        `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
2005|    899	        + (jointComparable
2006|    900	          ? 'multipliers are multiplied together and compared once with the single observed '
2007|    901	            + 'multiplier; the interval is never counted twice.'
2008|    902	          : 'multipliers would be combined into a single product for one comparison. '
2009|    903	            + jointLimitations.join(' '))
2010|   1040	      formulaId: 'DIST.COUNTER_EVIDENCE_SCAN',
2011|   1041	      observed: 'none',
2012|   1042	      rowRefs: actionRefs,
2013|   1043	      explanation: 'The available multiplier comparisons yielded no counter-evidence.',
2014|   1044	    });
2015|   1045	  }
2016|   1046	
2017|   1047	  const missingEvidence: string[] = [];
2018|   1048	  if (prevRow === undefined) {
2019|   1049	    missingEvidence.push('No price row before the ex-date provides the previous close P_prev.');
2020|   1050	  }
2021|   1051	  if (exRow === undefined) {
2022|   1052	    missingEvidence.push('No price row on or after the ex-date provides the ex-date adjustment factor.');
2023|   1053	  }
2024|   1054	  if (pricesUnavailableCode !== undefined) {
2025|   1055	    missingEvidence.push(
2026|   1056	      `The prices file is unavailable (${pricesUnavailableCode}); `
2027|   1057	      + 'no usable price rows could be read for the observation interval.',
2028|   1058	    );
2029|   1059	  }
2030|   1060	  if (prevRow !== undefined && prevRow.adjClose === undefined) {
2031|   1061	    missingEvidence.push('The previous row has no Adj Close value.');
2032|   1062	  }
2033|   1063	  if (exRow !== undefined && exRow.adjClose === undefined) {
2034|   1064	    missingEvidence.push('The ex-date row has no Adj Close value.');
2035|   1065	  }
2036|   1066	  if (clusterActions.some((action) => action.cashAmount === undefined)) {
2037|   1067	    missingEvidence.push('A cash distribution record is missing its cash amount.');
2038|   1068	  }
2039|   1069	  if (dropped.length > 0) {
2040|   1070	    missingEvidence.push(
2041|   1071	      `${intervalCoverageText(droppedAffecting, 'action row')} before the audit `
2042|   1072	      + `(${dropped.map((entry) => entry.code).join(', ')}); `
2043|   1073	      + `${droppedMissingClauses.join('; ')}.`,
2044|   1074	    );
2045|   1075	  }
2046|   1076	  if (droppedSplits.length > 0) {
2047|   1077	    missingEvidence.push(
2048|   1078	      `${intervalCoverageText(droppedSplitsAffecting, 'split record')} before the audit `
2049|   1079	      + `(${droppedSplits.map((entry) => entry.code).join(', ')}); `
2050|   1080	      + 'the split factor is unknown.',
2051|   1081	    );
2052|   1082	  }
2053|   1083	  if (droppedPossibleSplits.length > 0) {
2054|   1084	    missingEvidence.push(
2055|   1085	      `The split factor is unknown: dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
2056|   1086	      + `(${droppedIdentities(droppedPossibleSplits)}) may be split records in the interval.`,
2057|   1087	    );
2058|   1088	  }
2059|   1089	  if (droppedPrices.length > 0) {
2060|   1090	    missingEvidence.push(
2061|   1091	      `${intervalCoverageText(droppedPricesAffecting, 'price row')} before the audit `
2062|   1092	      + `(${droppedPrices.map((entry) => entry.code).join(', ')}); `
2063|   1093	      + 'the interval input is incomplete.',
2064|   1094	    );
2065|   1095	  }
2066|   1096	  if (currencyConflict) {
2067|   1097	    missingEvidence.push(
2068|   1220	  }
2069|   1221	  for (const rows of pricesBySymbol.values()) {
2070|   1222	    rows.sort((a, b) => compareText(a.date, b.date) || a.sourceRow - b.sourceRow);
2071|   1223	  }
2072|   1224	
2073|   1225	  const groups = groupCashActions(actions);
2074|   1226	
2075|   1227	  // R-05 + fix-2 (N-01/N-13/N-14), scoped by the fix-3 per-field
2076|   1228	  // reliability contract: dropped action rows must reach every
2077|   1229	  // distribution check they could bear on. Reliably split-typed rows
2078|   1230	  // bear on the interval containing their ex-date (N-13); every other
2079|   1231	  // dropped action row (cash-typed, unrecognized type, or unreliable
2080|   1232	  // type — possibly cash, N-14) is cash-possible. A cash-possible row
2081|   1233	  // with reliable symbol+exDate is attributed to that ex-date and
2082|   1234	  // creates a synthetic group when no surviving cash row shares it.
2083|   1235	  // Scoping uses reliable fields only (fix-3 ruling 5): a reliable
2084|   1236	  // date bounds propagation to intervals covering that date even when
2085|   1237	  // the symbol is unreliable (M-05), a reliable symbol bounds it to
2086|   1238	  // that symbol's checks when the date is unreliable, and a row with
2087|   1239	  // neither reliable reaches every check.
2088|   1240	  const isReliableSplit = (entry: DroppedRow): boolean =>
2089|   1241	    entry.reliableActionType && entry.actionType !== undefined
2090|   1242	    && SPLIT_ACTION_TYPES.has(entry.actionType);
2091|   1243	  const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
2092|   1244	  const splitDropped = droppedActions.filter(isReliableSplit);
2093|   1245	  const possibleSplitsDropped = droppedActions.filter((entry) => entry.role === 'actions' && !entry.reliableActionType);
2094|   1246	  const droppedByKey = new Map<string, DroppedRow[]>();
2095|   1247	  const unattributable: DroppedRow[] = [];
2096|   1248	  for (const entry of cashDropped) {
2097|   1249	    if (entry.reliableSymbol && entry.symbol !== undefined
2098|   1250	      && entry.reliableDate && entry.exDate !== undefined) {
2099|   1251	      const key = `${entry.symbol}\u0000${entry.exDate}`;
2100|   1252	      const list = droppedByKey.get(key) ?? [];
2101|   1253	      list.push(entry);
2102|   1254	      droppedByKey.set(key, list);
2103|   1255	      if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
2104|   1256	        groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
2105|   1257	      }
2106|   1258	    } else {
2107|   1259	      unattributable.push(entry);
2108|   1260	    }
2109|   1261	  }
2110|   1262	  groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
2111|   1263	
2112|   1264	  /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
2113|   1265	  const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
2114|   1266	    (cluster.prevRow === undefined || date > cluster.prevRow.date)
2115|   1267	    && (cluster.exRow === undefined || date <= cluster.exRow.date);
2116|   1268	
2117|   1269	  // Fix-2 N-01: members of one observation interval share one observed
2118|   1270	  // multiplier, so they share the dropped-row facts of the whole
2119|   1271	  // interval: the cluster's cash-dropped set is the union over its
2120|   1272	  // ex-dates (certain attribution) plus unattributable rows scoped by
2121|   1273	  // whichever fields are reliable, passed to every member check.
2122|   1274	  const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
2123|   1275	    const symbol = cluster.groups[0]!.symbol;
2124|   1276	    const union: AffectingDroppedRow[] = [];
2125|   1277	    const seen = new Set<string>();
2126|   1278	    const add = (entry: DroppedRow, certain: boolean) => {
2127|   1279	      const key = `${entry.file}\u0000${entry.row}`;
2128|   1280	      if (seen.has(key)) return;
2129|   1281	      seen.add(key);
2130|   1282	      union.push({ entry, certain });
2131|   1283	    };
2132|   1284	    for (const group of cluster.groups) {
2133|   1285	      for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
2134|   1286	        add(entry, true);
2135|   1287	      }
2136|   1288	    }
2137|   1289	    for (const entry of unattributable) {
2138|   1290	      if (droppedSymbolExcluded(entry, symbol)) continue;
2139|   1291	      if (entry.reliableDate && entry.exDate !== undefined
2140|   1292	        && !cashDateInInterval(cluster, entry.exDate)) continue;
2141|   1293	      add(entry, false);
2142|   1294	    }
2143|   1295	    return union;
2144|   1296	  };
2145|   1297	  // Fix-2 N-13: a dropped split record whose ex-date falls in
2146|   1298	  // (prevDate, exRowDate] leaves the interval's split factor unknown.
2147|   1299	  const clusterSplitDropped = (cluster: IntervalCluster, candidates: readonly DroppedRow[]): AffectingDroppedRow[] => {
2148|    795	  prevAnchorIndex: number | undefined,
2149|    796	  nextAnchorIndex: number | undefined,
2150|    797	  config: AuditConfig,
2151|    798	  droppedPrices: readonly DroppedRow[] = [],
2152|    799	  droppedActions: readonly DroppedRow[] = [],
2153|    800	  actionsUnavailableCode?: string,
2154|    801	  actionsNotProvided = false,
2155|    802	): SplitHypothesis | undefined {
2156|    803	  const first = cluster[0]!;
2157|    804	  const last = cluster[cluster.length - 1]!;
2158|    805	  const previous = rows[first.index - 1]!;
2159|    806	  const current = rows[first.index]!;
2160|    807	  const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
2161|    808	  const currencyEvidence = unprovenWindowCurrencyEvidence(
2162|    809	    [...pre, ...post], 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN',
2163|    810	  );
2164|    811	  const priceCurrencyBasisProven = currencyEvidence === undefined;
2165|    812	
2166|    813	  // The scan locates potentially relevant windows by their raw close values.
2167|    814	  // Candidate-based evidence requires a proven window currency basis.
2168|    815	  const preMedianClose = medianDecimal(pre.map((row) => row.close));
2169|    816	  const postMedianClose = medianDecimal(post.map((row) => row.close));
2170|    817	  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
2171|    818	  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
2172|    819	  if (priceRatio === undefined) return undefined;
2173|    820	
2174|    821	  const windowCandidate = selectSplitCandidate(priceRatio);
2175|    822	  if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
2176|    823	    return undefined;
2177|    824	  }
2178|    825	  // The anchoring jump itself must sit closer to the candidate than to no
2179|    826	  // jump. For a merged cluster the relevant jump is the combined overnight
2180|    827	  // move (product of the single-day ratios): one leg of a two-day move can
2181|    828	  // sit marginally closer to no-jump while the combined move is split-like.
2182|    829	  const combinedJump = cluster.reduce(
2183|    830	    (product, anchor) => product.mul(anchor.singleDayRatio),
2184|    831	    new Decimal(1),
2185|    832	  );
2186|    833	  if (
2187|    834	    logResidual(combinedJump, windowCandidate.factor.ratio)
2188|    835	      .gt(logResidual(combinedJump, new Decimal(1)))
2189|    836	  ) {
2190|    837	    return undefined;
2191|    838	  }
2192|    839	
2193|    840	  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
2194|    841	  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
2195|   1130	  droppedPrices: readonly DroppedRow[] = [],
2196|   1131	  droppedActions: readonly DroppedRow[] = [],
2197|   1132	  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
2198|   1133	  notProvidedFiles: Partial<Record<'prices' | 'actions' | 'intraday', true>> = {},
2199|   1134	): SplitHypothesis[] {
2200|   1135	  const pricesBySymbol = new Map<string, PriceRow[]>();
2201|   1136	  for (const row of prices) {
2202|   1137	    const rows = pricesBySymbol.get(row.symbol) ?? [];
2203|   1138	    rows.push(row);
2204|   1139	    pricesBySymbol.set(row.symbol, rows);
2205|   1140	  }
2206|   1141	
2207|   1142	  const hypotheses: SplitHypothesis[] = [];
2208|   1143	  for (const symbol of [...pricesBySymbol.keys()].sort(compareText)) {
2209|   1144	    const rows = pricesBySymbol.get(symbol)!.sort(comparePriceRows);
2210|   1145	    const anchors = findAnchors(rows, actions, config);
2211|   1146	    const splitExDates = [...new Set(
2212|   1147	      actions.filter(isValidSplitAction)
2213|   1148	        .filter((action) => action.symbol === symbol)
2214|   1149	        .map((action) => action.exDate),
2215|   1150	    )].sort(compareText);
2216|   1151	
2217|   1152	    let cluster: JumpAnchor[] = [];
2218|   1153	    const flushCluster = (nextAnchorIndex: number | undefined) => {
2219|   1154	      if (cluster.length === 0) return;
2220|   1155	      const firstPosition = anchors.indexOf(cluster[0]!);
2221|   1156	      const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
2222|   1157	      const hypothesis = buildMergedHypothesis(
2223|   1158	        rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
2224|   1159	        unavailableFiles.actions, notProvidedFiles.actions === true,
2225|   1160	      );
2226|   1161	      if (hypothesis !== undefined) hypotheses.push(hypothesis);
2227|   1162	      cluster = [];
2228|   1163	    };
2229|   1164	
2230|   1165	    for (let position = 0; position < anchors.length; position += 1) {
2231|   1166	      const anchor = anchors[position]!;
2232|   1167	      if (anchor.record !== undefined) {
2233|   1168	        flushCluster(anchor.index);
2234|   1169	        const hypothesis = buildRecordedHypothesis(
2235|   1170	          rows,
2236|   1171	          anchor,
2237|   1172	          position > 0 ? anchors[position - 1]!.index : undefined,
2238|   1173	          position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
2239|   1174	          splitExDates,
2240|   1175	          config,
2241|   1176	          droppedPrices,
2242|   1177	          droppedActions,
2243|   1178	        );
2244|   1179	        if (hypothesis !== undefined) hypotheses.push(hypothesis);
2245|   1180	        continue;
2246|   1181	      }
2247|   1182	      const lastInCluster = cluster[cluster.length - 1];
2248|   1183	      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
2249|   1184	        flushCluster(anchor.index);
2250|   1185	      }
2251|   1186	      cluster.push(anchor);
2252|   1187	    }
2253|   1188	    flushCluster(undefined);
2254|   1189	  }
2255|   1190	  return hypotheses;
2256|   1191	}
2257|      × AA-07: oracle output equals the hand-derived expected values 865ms
2258|      × AA-08: oracle output equals the hand-derived expected values 431ms
2259|      × is deterministic: repeated oracle runs are byte-identical 870ms
2260|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 503ms
2261|      × orders bars by actual instant across differing UTC offsets 404ms
2262|      × keeps file order for bars sharing the same instant 389ms
2263|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 412ms
2264|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 390ms
2265|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 496ms
2266|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 527ms
2267|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 879ms
2268|      × never confirms a split without an action record (AA-03 guard) 319ms
2269| tests/unit/repro-r8-astra.test.ts:70:  it('unstated cash 2 minus EUR capital gain 3 proves no contradiction', async () => {
2270| tests/unit/repro-r8-astra.test.ts:86:  it('unstated cash 2 with EUR capital gain 1 does not yield CONSISTENT', async () => {
2271| tests/unit/repro-r8-astra.test.ts:102:  it('unstated cash 4 with EUR capital gain 1 does not yield CONFIRMED', async () => {
2272| tests/unit/repro-r8-astra.test.ts:118:  it('USD 2 + EUR 3 cash is not presented as a single definite total 5', async () => {
2273| tests/unit/repro-r8-astra.test.ts:134:  it('USD 2 + EUR 3 ROC is not presented as a single definite total 5', async () => {
2274| tests/unit/repro-r8-astra.test.ts:172:  it('a usable cash record without an amount is not presented as cashDividend=0, ordinary=-3', () => {
2275| tests/unit/repro-r8-astra.test.ts:185:  it('a dropped cash row leaves interpretation amounts undefined, not usable subtotals', () => {
2276| tests/unit/repro-r8-astra.test.ts:204:  it('a possibly-split dropped row leaves the stripped multiplier unknown', async () => {
2277| tests/unit/repro-r8-astra.test.ts:226:  it('cash = capital gain gives ordinary=0 but TOTAL D = cash, not D=0', async () => {
2278| tests/unit/repro-r8-astra.test.ts:253:  it('one dropped row is not described with mixed singular/plural verbs', async () => {
2279| tests/unit/repro-r8-coordinator.test.ts:65:  it('C1 missing-amount cash row: presented totals carry an incompleteness qualifier', async () => {
2280| tests/unit/repro-r8-coordinator.test.ts:85:  it('C2 unstated cash currency vs stated EUR capital gain and USD price: no proven contradiction', async () => {
2281| tests/unit/repro-r8-coordinator.test.ts:110:  it('C3 internally comparable EUR group vs USD price: contradiction is provable, joint D unknown', async () => {
2282| tests/unit/repro-r8-coordinator.test.ts:136:  it('C4 ROC-only incompleteness in a joint group keeps numeric D and names other amounts unknown', async () => {
2283| tests/unit/repro-r8-coordinator.test.ts:156:  it('C5 dropped price row older than the median window does not make medians incomplete', async () => {
2284| tests/unit/repro-r8-coordinator.test.ts:183:  it('C6 dropped price row inside the median window does make medians incomplete (control)', async () => {
2285| tests/unit/repro-r8-coordinator.test.ts:206:  it('C7 off-date unknown variant with a usable event-date cash record still proves no event-date split record', async () => {
2286| tests/unit/repro-r8-coordinator.test.ts:232:  it('C8 unknown-type dropped row makes every category unknown but keeps per-category naming complete', async () => {
2287| 
2288| exec
2289| /bin/bash -lc "sed -n '797,843p;861,879p' src/core/split-audit.ts; sed -n '1096,1124p;1145,1174p' src/core/distribution-audit.ts; grep -nE 'currency|Currency|ratio' src/core/evidence.ts; tail -22 "'$(cat /tmp/r9dir)/unit.log; head -48 tests/unit/oracle-parity*; ls tests/e2e; grep -nE "AA-|expect" tests/unit/audit.test.ts | head -34; grep -nE '"'\\]\\)\\(' tests/unit/fix8*" in /home/hatch/workspace/p048-establishment-r9
2290|  succeeded in 526ms:
2291|   config: AuditConfig,
2292|   droppedPrices: readonly DroppedRow[] = [],
2293|   droppedActions: readonly DroppedRow[] = [],
2294|   actionsUnavailableCode?: string,
2295|   actionsNotProvided = false,
2296| ): SplitHypothesis | undefined {
2297|   const first = cluster[0]!;
2298|   const last = cluster[cluster.length - 1]!;
2299|   const previous = rows[first.index - 1]!;
2300|   const current = rows[first.index]!;
2301|   const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
2302|   const currencyEvidence = unprovenWindowCurrencyEvidence(
2303|     [...pre, ...post], 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN',
2304|   );
2305|   const priceCurrencyBasisProven = currencyEvidence === undefined;
2306| 
2307|   // The scan locates potentially relevant windows by their raw close values.
2308|   // Candidate-based evidence requires a proven window currency basis.
2309|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
2310|   const postMedianClose = medianDecimal(post.map((row) => row.close));
2311|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
2312|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
2313|   if (priceRatio === undefined) return undefined;
2314| 
2315|   const windowCandidate = selectSplitCandidate(priceRatio);
2316|   if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
2317|     return undefined;
2318|   }
2319|   // The anchoring jump itself must sit closer to the candidate than to no
2320|   // jump. For a merged cluster the relevant jump is the combined overnight
2321|   // move (product of the single-day ratios): one leg of a two-day move can
2322|   // sit marginally closer to no-jump while the combined move is split-like.
2323|   const combinedJump = cluster.reduce(
2324|     (product, anchor) => product.mul(anchor.singleDayRatio),
2325|     new Decimal(1),
2326|   );
2327|   if (
2328|     logResidual(combinedJump, windowCandidate.factor.ratio)
2329|       .gt(logResidual(combinedJump, new Decimal(1)))
2330|   ) {
2331|     return undefined;
2332|   }
2333| 
2334|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
2335|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
2336|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
2337|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
2338|   }] : [];
2339|   if (priceCurrencyBasisProven && cluster.length > 1) {
2340|     for (const anchor of cluster) {
2341|       supportingEvidence.push({
2342|         formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
2343|         observed: decimalToString(anchor.singleDayRatio),
2344|         rowRefs: [rowRef(rows[anchor.index - 1]!), rowRef(rows[anchor.index]!)],
2345|         explanation:
2346|           `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
2347|           + 'within one window are reported as one hypothesis (combined window ratio above).',
2348|       });
2349|     }
2350|   }
2351|   // Fix-2: dropped rows inside the hypothesis window downgrade like
2352|   // any split check (the no-record cap already keeps this at
2353|   // SUSPECTED or below, so the downgrade is recorded as evidence and
2354|   // missing input). Computed before the record-existence evidence:
2355|   // fix-4 K-02 five-tier wording needs the dropped action rows.
2356|   const dropped = affectingDroppedRows(
2357|   if (currencyConflict) {
2358|     missingEvidence.push(
2359|       `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
2360|     );
2361|   }
2362|   if (!priceComparisonProven) {
2363|     const undeclaredAmounts = clusterAmountRows.filter((row) => row.currency === undefined);
2364|     const undeclaredPrices = priceRows.filter((row) => row.currency === undefined);
2365|     const undeclaredRows = [
2366|       ...(undeclaredAmounts.length > 0 ? [`amount row(s) ${rowIdentities(undeclaredAmounts)}`] : []),
2367|       ...(undeclaredPrices.length > 0 ? [`price row(s) ${rowIdentities(undeclaredPrices)}`] : []),
2368|     ];
2369|     if (undeclaredRows.length > 0) {
2370|       missingEvidence.push(
2371|         `Currency is not declared for ${undeclaredRows.join(' and ')}, `
2372|         + 'so a common pricing basis for the amounts and prices cannot be proven.',
2373|       );
2374|     }
2375|   }
2376|   if (config.adjCloseSemantics === 'UNKNOWN') {
2377|     missingEvidence.push('The Adj Close semantics are undeclared.');
2378|   }
2379|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
2380|     missingEvidence.push('The Dividends field semantics are undeclared.');
2381|   }
2382|   if (config.priceBasis === 'UNKNOWN') {
2383|     missingEvidence.push(
2384|       'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
2385|       + 'basis cannot be verified.',
2386|         ? ` because dropped rows may add to ${droppedTotals}.`
2387|         : ' because a usable record is missing its cash amount.';
2388|     missingEvidence.push(
2389|       `Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date ${exDate} `
2390|       + `since ${unknownTotals} ${bothUnknown ? 'are' : 'is'} unknown${cause}`,
2391|     );
2392|   }
2393|   if (hasUnknownDistribution) {
2394|     missingEvidence.push('The type of the unknown cash distribution is undeclared.');
2395|   }
2396|   if (missingEvidence.length === 0) {
2397|     missingEvidence.push('The distribution inputs and semantics declarations are complete.');
2398|   }
2399| 
2400|   return {
2401|     symbol,
2402|     exDate,
2403|     actionRefs,
2404|     prevRowRef: prevRow !== undefined ? rowRef(prevRow) : undefined,
2405|     exRowRef: exRow !== undefined ? rowRef(exRow) : undefined,
2406|     prevClose,
2407|     fPrev,
2408|     fEx,
2409|     mObserved,
2410|     mDistribution,
2411|     splitFactorProduct,
2412|     splitActionRefs,
2413|     intervalExDates,
2414|     droppedActionRefs,
2415|     droppedPriceRefs,
2416| 89:  'the window price currency basis is unproven, so the median close ratio cannot be judged.';
2417| 99:    + (hypothesis.priceCurrencyBasisProven
2418| 100:      ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
2419| 101:        + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
2420| 108:  const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
2421| 109:  if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
2422| 117:  return declaration + `the window-median close ratio is ${observed}${expected}.`;
2423| 123:    ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
2424| 143:  if (!hypothesis.priceCurrencyBasisProven) {
2425| 144:    return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
2426| 145:      + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}`;
2427| 148:    `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
2428| 196:        'Market price movement during the window can affect the median ratios.',
2429| 200:        'The window and basis declarations are complete.',
2430| 226:        'Market price movement during the window can affect the median ratios.',
2431| 230:        'The window and basis declarations are complete.',
2432| 240:      code: hypothesis.priceCurrencyBasisProven ? SPLIT_LIKE_JUMP_NO_RECORD : undefined,
2433| 248:        'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
2434| 252:        'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
2435| 256:        'A genuine market price shock can move the price by a split-like ratio.',
2436| 276:  // The theoretical multiplier is available only on a proven currency basis.
2437| 326:      'The distribution inputs and semantics declarations are complete.',
2438| 451: * direction/ratio contradictions, currency conflicts) — confirm an
2439|    ❯ independent Python oracle parity (T003) (19)
2440|      × AA-01: oracle output equals the hand-derived expected values 1328ms
2441|      × AA-02: oracle output equals the hand-derived expected values 1006ms
2442|      × AA-03: oracle output equals the hand-derived expected values 323ms
2443|      × AA-04: oracle output equals the hand-derived expected values 1266ms
2444|      × AA-05: oracle output equals the hand-derived expected values 418ms
2445|      × AA-06: oracle output equals the hand-derived expected values 411ms
2446|      × AA-07: oracle output equals the hand-derived expected values 865ms
2447|      × AA-08: oracle output equals the hand-derived expected values 431ms
2448|      × is deterministic: repeated oracle runs are byte-identical 870ms
2449|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 503ms
2450|      × orders bars by actual instant across differing UTC offsets 404ms
2451|      × keeps file order for bars sharing the same instant 389ms
2452|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 412ms
2453|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 390ms
2454|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 496ms
2455|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 527ms
2456|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 879ms
2457|      × never confirms a split without an action record (AA-03 guard) 319ms
2458|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 6222ms
2459|    ❯ validateIntradayRows (3)
2460|      × rejects more than 250,000 intraday rows 5993ms
2461| import { execFileSync } from 'node:child_process';
2462| import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
2463| import { tmpdir } from 'node:os';
2464| import { join } from 'node:path';
2465| import { describe, expect, it } from 'vitest';
2466| import { decimalToString } from '../../src/core/decimal';
2467| import { checkDistributionEvents } from '../../src/core/distribution-audit';
2468| import { checkSessions } from '../../src/core/session-audit';
2469| import { cumulativeSplitFactors, detectSplitHypotheses, splitFactor } from '../../src/core/split-audit';
2470| import {
2471|   AUDIT_STATUSES, DEFAULT_AUDIT_CONFIG, type AuditConfig,
2472| } from '../../src/core/types';
2473| import { parseActionsCsv, parseIntradayBytes, parsePricesBytes, parsePricesCsv } from '../../src/io/csv';
2474| 
2475| const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
2476| const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');
2477| 
2478| function runOracle(fixtureId: string): unknown {
2479|   const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
2480|   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
2481|   return JSON.parse(stdout);
2482| }
2483| 
2484| describe('independent Python oracle parity (T003)', () => {
2485|   it('ships exactly the eight frozen fixtures with hand-written expectations', () => {
2486|     for (const id of FIXTURE_IDS) {
2487|       const dir = join(process.cwd(), 'tests', 'fixtures', id);
2488|       expect(existsSync(join(dir, 'prices.csv')), `${id} prices.csv`).toBe(true);
2489|       expect(existsSync(join(dir, 'fixture.json')), `${id} fixture.json`).toBe(true);
2490|       expect(existsSync(join(dir, 'expected.json')), `${id} expected.json`).toBe(true);
2491|       const fixture = JSON.parse(readFileSync(join(dir, 'fixture.json'), 'utf8')) as {
2492|         expectedStatus: string;
2493|         derivation: string;
2494|       };
2495|       expect(AUDIT_STATUSES).toContain(fixture.expectedStatus);
2496|       expect(fixture.derivation.length).toBeGreaterThan(40);
2497|     }
2498|   });
2499| 
2500|   for (const id of FIXTURE_IDS) {
2501|     it(`${id}: oracle output equals the hand-derived expected values`, () => {
2502|       const expected = JSON.parse(
2503|         readFileSync(join(process.cwd(), 'tests', 'fixtures', id, 'expected.json'), 'utf8'),
2504|       ) as unknown;
2505|       expect(runOracle(id)).toEqual(expected);
2506|     });
2507|   }
2508| 
2509| audit-flow.spec.ts
2510| helpers.ts
2511| 3:import { describe, expect, it } from 'vitest';
2512| 18:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
2513| 28:  expectedStatus: string;
2514| 32:    expectedStatus: string;
2515| 63:    expectedStatus: fixture.expectedStatus,
2516| 72:// R-19: exact expected finding multisets (category:status), hand-checked
2517| 73:// against each fixture's derivation. A weaker "expected status present"
2518| 76:  'AA-01': ['SPLIT:CONSISTENT'],
2519| 77:  'AA-02': ['SPLIT:CONSISTENT'],
2520| 78:  'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
2521| 79:  'AA-04': ['DISTRIBUTION:CONSISTENT'],
2522| 80:  'AA-05': ['DISTRIBUTION:INDETERMINATE'],
2523| 81:  'AA-06': ['DISTRIBUTION:INDETERMINATE'],
2524| 82:  'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
2525| 83:  'AA-08': ['SESSION:INDETERMINATE'],
2526| 87:  it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
2527| 88:    const { expectedStatus } = await loadAuditFixture(id);
2528| 91:    expect(validateAuditReportShape(report)).toEqual([]);
2529| 92:    expect(report.rawDataModified).toBe(false);
2530| 93:    expect(report.appVersion).toBe(APP_VERSION);
2531| 94:    expect(report.createdAt).toBe(CREATED_AT);
2532| 97:    expect(summaryTotal).toBe(report.findings.length);
2533| 98:    expect(report.findings.length).toBeGreaterThan(0);
2534| 101:      expect(finding.supportingEvidence.length).toBeGreaterThan(0);
2535| 102:      expect(finding.counterEvidence.length).toBeGreaterThan(0);
2536| 103:      expect(finding.alternatives.length).toBeGreaterThan(0);
2537| 104:      expect(finding.missingEvidence.length).toBeGreaterThan(0);
2538| 106:        expect(evidence.rowRefs.length).toBeGreaterThan(0);
2539| 107:        expect(evidence.formulaId.length).toBeGreaterThan(0);
2540| 109:      expect(finding.severity).toBe(severityForStatus(finding.status, finding.category));
2541| 115:    expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
2542| 116:    // The fixture's declared expected status is part of the multiset, and
2543| 117:    // no fixture expects a CONFIRMED finding: erroneous CONFIRMED count 0.
2544| 118:    expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
2545| 88:  ])('withholds $direction with an undeclared cash participant', async ({ cash, gain }) => {
2546| 108:  ])('can confirm a match on the $basis basis', async ({ currency }) => {
2547| 127:  ])('shows a currency breakdown for mixed $category amounts', async ({ field, category }) => {
2548| 197:  ])('withholds the median ratio for a $kind split window with partial currency', async ({ kind, actions, formula }) => {
2549| 214:  ])('can judge an all-undeclared $kind split window', async ({ actions, status, hypothesis }) => {
2550| 293:  ])('G-03 qualifies the usable cash subtotal $subtotal when a row has no amount', ({ extraCash, subtotal }) => {
2551| 305:  ])('G-04 withholds all interpretation amounts with $scenario', ({ cash, dropped }) => {
2552| 354:  ])('G-05 retains a numeric stripped multiplier with a $scenario', async ({ dropped, status }) => {
2553| 378:  ])('G-07 uses matching verbs for $count dropped action rows', async ({ count, wording }) => {
2554| 
2555| exec
2556| /bin/bash -lc 'tail -22 $(cat /tmp/r9dir)/unit.log; head -22 tests/unit/oracle-parity*; grep -nE '"'250|50k|attempt|elapsed' tests/e2e/*; grep -nE 'currency|Currency|ratio' src/core/evidence.ts; sed -n '1109,1172p' src/core/distribution-audit.ts; sed -n '80,128p' tests/unit/fix8*; grep -nE 'assum|complete|available' src/core/{audit,distribution-audit}.ts|tail -15" in /home/hatch/workspace/p048-establishment-r9
2557|  succeeded in 423ms:
2558|      × AA-03: oracle output equals the hand-derived expected values 323ms
2559|      × AA-04: oracle output equals the hand-derived expected values 1266ms
2560|      × AA-05: oracle output equals the hand-derived expected values 418ms
2561|      × AA-06: oracle output equals the hand-derived expected values 411ms
2562|      × AA-07: oracle output equals the hand-derived expected values 865ms
2563|      × AA-08: oracle output equals the hand-derived expected values 431ms
2564|      × is deterministic: repeated oracle runs are byte-identical 870ms
2565|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 503ms
2566|      × orders bars by actual instant across differing UTC offsets 404ms
2567|      × keeps file order for bars sharing the same instant 389ms
2568|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 412ms
2569|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 390ms
2570|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 496ms
2571|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 527ms
2572|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 879ms
2573|      × never confirms a split without an action record (AA-03 guard) 319ms
2574|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 6222ms
2575|    ❯ validateIntradayRows (3)
2576|      × rejects more than 250,000 intraday rows 5993ms
2577|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 24517ms
2578|    ❯ split-like hypotheses (T006) (10)
2579|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 426ms
2580| import { execFileSync } from 'node:child_process';
2581| import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
2582| import { tmpdir } from 'node:os';
2583| import { join } from 'node:path';
2584| import { describe, expect, it } from 'vitest';
2585| import { decimalToString } from '../../src/core/decimal';
2586| import { checkDistributionEvents } from '../../src/core/distribution-audit';
2587| import { checkSessions } from '../../src/core/session-audit';
2588| import { cumulativeSplitFactors, detectSplitHypotheses, splitFactor } from '../../src/core/split-audit';
2589| import {
2590|   AUDIT_STATUSES, DEFAULT_AUDIT_CONFIG, type AuditConfig,
2591| } from '../../src/core/types';
2592| import { parseActionsCsv, parseIntradayBytes, parsePricesBytes, parsePricesCsv } from '../../src/io/csv';
2593| 
2594| const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
2595| const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');
2596| 
2597| function runOracle(fixtureId: string): unknown {
2598|   const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
2599|   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
2600|   return JSON.parse(stdout);
2601| }
2602| tests/e2e/audit-flow.spec.ts:319:      .toHaveText('Showing 250 of 251 matching findings (251 total)');
2603| tests/e2e/audit-flow.spec.ts:320:    await expect(page.locator('[data-testid^="finding-row-"]')).toHaveCount(250);
2604| 89:  'the window price currency basis is unproven, so the median close ratio cannot be judged.';
2605| 99:    + (hypothesis.priceCurrencyBasisProven
2606| 100:      ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
2607| 101:        + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
2608| 108:  const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
2609| 109:  if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
2610| 117:  return declaration + `the window-median close ratio is ${observed}${expected}.`;
2611| 123:    ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
2612| 143:  if (!hypothesis.priceCurrencyBasisProven) {
2613| 144:    return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
2614| 145:      + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}`;
2615| 148:    `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
2616| 196:        'Market price movement during the window can affect the median ratios.',
2617| 200:        'The window and basis declarations are complete.',
2618| 226:        'Market price movement during the window can affect the median ratios.',
2619| 230:        'The window and basis declarations are complete.',
2620| 240:      code: hypothesis.priceCurrencyBasisProven ? SPLIT_LIKE_JUMP_NO_RECORD : undefined,
2621| 248:        'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
2622| 252:        'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
2623| 256:        'A genuine market price shock can move the price by a split-like ratio.',
2624| 276:  // The theoretical multiplier is available only on a proven currency basis.
2625| 326:      'The distribution inputs and semantics declarations are complete.',
2626| 451: * direction/ratio contradictions, currency conflicts) — confirm an
2627|       missingEvidence.push(
2628|         `Currency is not declared for ${undeclaredRows.join(' and ')}, `
2629|         + 'so a common pricing basis for the amounts and prices cannot be proven.',
2630|       );
2631|     }
2632|   }
2633|   if (config.adjCloseSemantics === 'UNKNOWN') {
2634|     missingEvidence.push('The Adj Close semantics are undeclared.');
2635|   }
2636|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
2637|     missingEvidence.push('The Dividends field semantics are undeclared.');
2638|   }
2639|   if (config.priceBasis === 'UNKNOWN') {
2640|     missingEvidence.push(
2641|       'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
2642|       + 'basis cannot be verified.',
2643|     );
2644|   }
2645|   if (currentGroupProvenNegative) {
2646|     missingEvidence.push(
2647|       'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total '
2648|       + 'at least the capital-gain total), or a corrected field-semantics declaration.',
2649|     );
2650|   }
2651|   if (includesCapitalGains && !currentEvent.cashCapGainComplete) {
2652|     const { cashComplete, capGainComplete, cashDroppedUnknown, capGainDroppedUnknown } = currentEvent;
2653|     const bothUnknown = !cashComplete && !capGainComplete;
2654|     const unknownTotals = bothUnknown ? 'the cash and capital-gain totals'
2655|       : !cashComplete ? 'the cash total' : 'the capital-gain total';
2656|     const droppedTotals = cashDroppedUnknown && capGainDroppedUnknown ? 'the cash and capital-gain totals'
2657|       : cashDroppedUnknown ? 'the cash total' : 'the capital-gain total';
2658|     const mixedCauses = bothUnknown && cashDroppedUnknown !== capGainDroppedUnknown;
2659|     const cause = mixedCauses
2660|       ? `. Dropped rows may add to ${droppedTotals}. The ${cashDroppedUnknown ? 'capital-gain' : 'cash'} total `
2661|         + 'is unknown because a usable record is missing its cash amount.'
2662|       : currentEvent.cashCapGainDroppedUnknown
2663|         ? ` because dropped rows may add to ${droppedTotals}.`
2664|         : ' because a usable record is missing its cash amount.';
2665|     missingEvidence.push(
2666|       `Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date ${exDate} `
2667|       + `since ${unknownTotals} ${bothUnknown ? 'are' : 'is'} unknown${cause}`,
2668|     );
2669|   }
2670|   if (hasUnknownDistribution) {
2671|     missingEvidence.push('The type of the unknown cash distribution is undeclared.');
2672|   }
2673|   if (missingEvidence.length === 0) {
2674|     missingEvidence.push('The distribution inputs and semantics declarations are complete.');
2675|   }
2676| 
2677|   return {
2678|     symbol,
2679|     exDate,
2680|     actionRefs,
2681|     prevRowRef: prevRow !== undefined ? rowRef(prevRow) : undefined,
2682|     exRowRef: exRow !== undefined ? rowRef(exRow) : undefined,
2683|     prevClose,
2684|     fPrev,
2685|     fEx,
2686|     mObserved,
2687|     mDistribution,
2688|     splitFactorProduct,
2689|     splitActionRefs,
2690|     intervalExDates,
2691|   expect(evidence(finding, 'DIST.MULTIPLIER_MISMATCH')).toBeUndefined();
2692| }
2693| 
2694| describe('fix8-1 distribution currency basis', () => {
2695|   it.each([
2696|     { cash: 2, gain: 3, direction: 'contradiction' },
2697|     { cash: 2, gain: 1, direction: 'CONSISTENT' },
2698|     { cash: 4, gain: 1, direction: 'CONFIRMED_INCONSISTENCY' },
2699|   ])('withholds $direction with an undeclared cash participant', async ({ cash, gain }) => {
2700|     const finding = await findingFor([
2701|       `X,2026-03-10,cash_dividend,${cash},,,`,
2702|       `X,2026-03-10,capital_gain_distribution,${gain},,,EUR`,
2703|     ]);
2704| 
2705|     expect(finding.status).toBe('INDETERMINATE');
2706|     expect(evidence(finding, 'DIST.FIELD_SEMANTICS_CONTRADICTION')).toBeUndefined();
2707|     expectWithheldMultiplier(finding);
2708|     const reason = 'not computable (currency not declared for actions:actions.csv:2)';
2709|     const record = evidence(finding, 'DIST.ACTION_RECORD');
2710|     expect(record?.observed).toContain(`cashDividend=undeclared ${cash}, ordinary=${reason}`);
2711|     expect(record?.explanation).toMatch(/actions:actions\.csv:2.*common pricing basis cannot be proven.*the ordinary amount cannot be derived by subtraction/);
2712|     expect(finding.hypothesis).toContain(`ordinary ${reason}`);
2713|     expect(finding.missingEvidence.join(' ')).toMatch(/amount row\(s\) actions:actions\.csv:2.*common pricing basis/);
2714|   });
2715| 
2716|   it.each([
2717|     { basis: 'all undeclared', currency: '' },
2718|     { basis: 'declared consistent', currency: 'EUR' },
2719|   ])('can confirm a match on the $basis basis', async ({ currency }) => {
2720|     const finding = await findingFor([
2721|       `X,2026-03-10,cash_dividend,2,,,${currency}`,
2722|       `X,2026-03-10,capital_gain_distribution,1,,,${currency}`,
2723|     ], distributionPrices(currency));
2724| 
2725|     expect(finding.status).toBe('CONSISTENT');
2726|     expect(finding.hypothesis).toContain('total-distribution expectation 0.98 (ordinary 1, capital gain 1)');
2727|     expect(evidence(finding, 'DIST.ACTION_RECORD')?.observed).toBe(
2728|       'cashDividend=2, ordinary=1, capitalGain=1, returnOfCapital=0, unknown=0',
2729|     );
2730|     expect(evidence(finding, 'DIST.MULTIPLIER_MATCH')).toMatchObject({ observed: '0.98', expected: '0.98' });
2731|   });
2732| 
2733|   it.each([
2734|     { field: 'cashDividend', category: 'cash_dividend' },
2735|     { field: 'returnOfCapital', category: 'return_of_capital' },
2736|     { field: 'capitalGain', category: 'capital_gain_distribution' },
2737|     { field: 'unknown', category: 'unknown_cash_distribution' },
2738|   ])('shows a currency breakdown for mixed $category amounts', async ({ field, category }) => {
2739|     const finding = await findingFor([
2740| src/core/distribution-audit.ts:870:        ? 'The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
2741| src/core/distribution-audit.ts:871:        : 'The joint comparison cannot be completed.',
2742| src/core/distribution-audit.ts:876:        : 'Dropped distribution records leave the interval incomplete.');
2743| src/core/distribution-audit.ts:891:      jointLimitations.push('The observed distribution multiplier is unavailable.');
2744| src/core/distribution-audit.ts:941:  // A contradiction depends on complete, comparable subtraction participants
2745| src/core/distribution-audit.ts:965:        + 'across the observation interval is unknown and the interval comparison cannot be completed.',
2746| src/core/distribution-audit.ts:987:        + 'factors rest on incomplete input.',
2747| src/core/distribution-audit.ts:1043:      explanation: 'The available multiplier comparisons yielded no counter-evidence.',
2748| src/core/distribution-audit.ts:1054:  if (pricesUnavailableCode !== undefined) {
2749| src/core/distribution-audit.ts:1056:      `The prices file is unavailable (${pricesUnavailableCode}); `
2750| src/core/distribution-audit.ts:1093:      + 'the interval input is incomplete.',
2751| src/core/distribution-audit.ts:1156:    missingEvidence.push('The distribution inputs and semantics declarations are complete.');
2752| src/core/distribution-audit.ts:1213:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
2753| src/core/distribution-audit.ts:1314:  // interval input is incomplete.
2754| src/core/distribution-audit.ts:1353:      config, unavailableFiles.prices,
2755| 
2756| exec
2757| /bin/bash -lc 'cd $(cat /tmp/r9dir); python3 oracle/reference_math.py tests/fixtures/AA-01 | head; git -C - status 2>/dev/null; grep -n '"'currencyBasisProven\\|cashDividendAmount\\|capitalGainAmount' src/core/distribution-audit.ts; sed -n '937,977p;1111,1159p' src/core/distribution-audit.ts; sed -n '92,126p' src/core/evidence.ts; find . -iname '*perf*'|head -20; sed -n '32,55p' 05_code_review/FIX8_REPORT.md" in /home/hatch/workspace/p048-establishment-r9
2758|  succeeded in 1216ms:
2759| {
2760|   "fixture": "AA-01",
2761|   "splits": [
2762|     {
2763|       "exDate": "2026-03-09",
2764|       "num": "2",
2765|       "den": "1",
2766|       "ratio": "2",
2767|       "priceFactor": "0.5",
2768|       "volumeFactor": "2"
2769| 84:  currencyBasisProven: boolean;
2770| 92:  cashDividendAmount: Decimal;
2771| 96:  capitalGainAmount: Decimal;
2772| 275:  capitalGainAmount: Decimal,
2773| 376:  if (byKind('ORDINARY_ONLY').matches && capitalGainAmount.gt(0)) {
2774| 575:  const cashDividendAmount = cashCoverage.amount;
2775| 576:  const capitalGainAmount = capGainCoverage.amount;
2776| 947:        `cashDividend=${decimalToString(cashDividendAmount)}, `
2777| 948:        + `capitalGain=${decimalToString(capitalGainAmount)}, `
2778| 1181:    currencyBasisProven: priceComparisonProven,
2779| 1183:    cashDividendAmount,
2780| 1185:    capitalGainAmount,
2781|     });
2782|   }
2783| 
2784|   const counterEvidence: EvidenceItem[] = [];
2785|   // A contradiction depends on complete, comparable subtraction participants
2786|   // for this event, even when those amounts cannot be compared with prices.
2787|   if (currentGroupProvenNegative) {
2788|     counterEvidence.push({
2789|       formulaId: 'DIST.FIELD_SEMANTICS_CONTRADICTION',
2790|       observed:
2791|         `cashDividend=${decimalToString(cashDividendAmount)}, `
2792|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
2793|         + `derivedOrdinary=${decimalToString(ordinaryAmount)}`,
2794|       rowRefs: actionRefs,
2795|       explanation:
2796|         'The Dividends field is declared to include capital gains, yet the cash_dividend total '
2797|         + `is smaller than the capital-gain total for ex-date ${exDate}. Subtracting would make `
2798|         + 'the ordinary amount negative, so the records contradict the declared semantics.',
2799|     });
2800|   }
2801|   if (dropped.length > 0) {
2802|     counterEvidence.push({
2803|       formulaId: 'DIST.DROPPED_ACTION',
2804|       observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
2805|       rowRefs: droppedCashRefs,
2806|       explanation:
2807|         `${intervalCoverageText(droppedAffecting, 'action row')} during parsing or validation, `
2808|         + 'so the total distribution amount '
2809|         + 'across the observation interval is unknown and the interval comparison cannot be completed.',
2810|     });
2811|   }
2812|   if (droppedSplits.length > 0) {
2813|     counterEvidence.push({
2814|       formulaId: 'DIST.DROPPED_SPLIT_ACTION',
2815|       observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
2816|       rowRefs: droppedSplitRefs,
2817|       explanation:
2818|         `${intervalCoverageText(droppedSplitsAffecting, 'split record')} during parsing or validation, `
2819|         + 'so the split factor in the observed '
2820|         + 'multiplier is unknown and cannot be stripped.',
2821|     });
2822|         + 'so a common pricing basis for the amounts and prices cannot be proven.',
2823|       );
2824|     }
2825|   }
2826|   if (config.adjCloseSemantics === 'UNKNOWN') {
2827|     missingEvidence.push('The Adj Close semantics are undeclared.');
2828|   }
2829|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
2830|     missingEvidence.push('The Dividends field semantics are undeclared.');
2831|   }
2832|   if (config.priceBasis === 'UNKNOWN') {
2833|     missingEvidence.push(
2834|       'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
2835|       + 'basis cannot be verified.',
2836|     );
2837|   }
2838|   if (currentGroupProvenNegative) {
2839|     missingEvidence.push(
2840|       'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total '
2841|       + 'at least the capital-gain total), or a corrected field-semantics declaration.',
2842|     );
2843|   }
2844|   if (includesCapitalGains && !currentEvent.cashCapGainComplete) {
2845|     const { cashComplete, capGainComplete, cashDroppedUnknown, capGainDroppedUnknown } = currentEvent;
2846|     const bothUnknown = !cashComplete && !capGainComplete;
2847|     const unknownTotals = bothUnknown ? 'the cash and capital-gain totals'
2848|       : !cashComplete ? 'the cash total' : 'the capital-gain total';
2849|     const droppedTotals = cashDroppedUnknown && capGainDroppedUnknown ? 'the cash and capital-gain totals'
2850|       : cashDroppedUnknown ? 'the cash total' : 'the capital-gain total';
2851|     const mixedCauses = bothUnknown && cashDroppedUnknown !== capGainDroppedUnknown;
2852|     const cause = mixedCauses
2853|       ? `. Dropped rows may add to ${droppedTotals}. The ${cashDroppedUnknown ? 'capital-gain' : 'cash'} total `
2854|         + 'is unknown because a usable record is missing its cash amount.'
2855|       : currentEvent.cashCapGainDroppedUnknown
2856|         ? ` because dropped rows may add to ${droppedTotals}.`
2857|         : ' because a usable record is missing its cash amount.';
````

