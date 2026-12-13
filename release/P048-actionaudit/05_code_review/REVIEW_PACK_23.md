## evidence/review/astra_output_round12.txt (part 2/3)
SHA-256: 3aa11522021e7da54fb23d2cbf03707882b25c23bbb94c26996130eae60ef2e2
Bytes: 196459
Lines: 2853
Part: 2/3, lines 857-2826

````text
0857| 620:    price, priceCurrencyBasisProven, commonCurrencyBasisAssumed, volume, expectedPostClose,
0858| 695:export function selectSplitCandidate(priceRatio: Decimal): SplitCandidateSelection {
0859| 699:    const residual = logResidual(priceRatio, factor.ratio);
0860| 704:        relativeResidual: relativeResidual(priceRatio, factor.ratio),
0861| 718:   * else the first trading day on/after the suspected ex-date.
0862| 724:  firstObservedDate: string;
0863| 730:  singleDayRatio: Decimal;
0864| 732:  singleDayRatios: Decimal[];
0865| 735:  priceRatio: Decimal;
0866| 737:  commonCurrencyBasisAssumed: boolean;
0867| 797:  singleDayRatio: Decimal;
0868| 809:    const singleDayRatio = previous.close.div(current.close);
0869| 811:    if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
0870| 819:    anchors.push({ index, singleDayRatio, record });
0871| 868:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0872| 869:  if (priceRatio === undefined) return undefined;
0873| 871:  const windowCandidate = selectSplitCandidate(priceRatio);
0874| 884:  const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
0875| 890:    firstObservedDate: current.date,
0876| 895:    singleDayRatio: anchor.singleDayRatio,
0877| 896:    singleDayRatios: [anchor.singleDayRatio],
0878| 897:    legs: [{ date: current.date, ratio: anchor.singleDayRatio }],
0879| 898:    priceRatio,
0880| 900:    commonCurrencyBasisAssumed: check.commonCurrencyBasisAssumed,
0881| 956:  const commonCurrencyBasisAssumed = priceCurrencyBasisProven
0882| 959:    const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
0883| 972:  // The event is dated to the earliest such day; firstObservedDate
0884| 976:  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
0885| 983:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0886| 984:  if (priceRatio === undefined) return undefined;
0887| 986:  const windowCandidate = selectSplitCandidate(priceRatio);
0888| 987:  if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
0889| 995:    (product, anchor) => product.mul(anchor.singleDayRatio),
0890| 1020:    observed: decimalToString(priceRatio),
0891| 1055:        observed: decimalToString(anchor.singleDayRatio),
0892| 1221:  if (commonCurrencyBasisAssumed) {
0893| 1286:    firstObservedDate: current.date,
0894| 1291:    singleDayRatio: first.singleDayRatio,
0895| 1292:    singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
0896| 1295:      ratio: anchor.singleDayRatio,
0897| 1297:    priceRatio,
0898| 1299:    commonCurrencyBasisAssumed,
0899| 154:function participatesInCurrencyBasis(row: CorporateAction | PriceRow): boolean {
0900| 160:  const undeclared: T[] = [];
0901| 162:    if (!participatesInCurrencyBasis(row)) continue;
0902| 163:    if (row.currency === undefined) undeclared.push(row);
0903| 166:  return { declared, undeclared, comparable: declared.size <= 1 && (universeUndeclared || undeclared.length === 0) };
0904| 180:function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
0905| 181:  return rows.filter((row) => row.currency !== undefined && participatesInCurrencyBasis(row))
0906| 187:  const undeclared: string[] = [];
0907| 190:      undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
0908| 197:  return [...declared, ...undeclared].join(' + ');
0909| 325:        + 'The Adj Close semantics are undeclared, so no interpretation can be '
0910| 358:        + 'The Dividends field semantics are undeclared, so the matching '
0911| 368:    // undeclared price basis keeps the match conditional.
0912| 374:          + 'basis is undeclared, so whether the distribution amounts and P_prev share a basis '
0913| 392:          + 'price basis is undeclared, so whether the distribution amounts and P_prev share a '
0914| 512:    (action) => action.cashAmount !== undefined && participatesInCurrencyBasis(action),
0915| 519:  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
0916| 607:  const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
0917| 610:      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
0918| 611:        : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
0919| 826:        ? 'The cash and capital-gain amounts are stated in conflicting currencies, '
0920| 828:        : `Currency is not declared for ${undeclaredOrdinaryRows}. A common pricing basis cannot be proven, `
0921| 924:    if (conflictingRows !== undefined) {
0922| 926:      jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
0923| 1143:  if (conflictingRows !== undefined) {
0924| 1145:      `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
0925| 1149:    const undeclaredAmounts = clusterAmountRows.filter((row) => row.currency === undefined);
0926| 1150:    const undeclaredPrices = priceRows.filter((row) => row.currency === undefined);
0927| 1151:    const undeclaredRows = [
0928| 1152:      ...(undeclaredAmounts.length > 0
0929| 1153:        ? [`amount ${undeclaredAmounts.length === 1 ? 'row' : 'rows'} ${rowIdentities(undeclaredAmounts)}`] : []),
0930| 1154:      // The byte-identical R9 control pins the existing label for two undeclared prices.
0931| 1155:      ...(undeclaredPrices.length > 0
0932| 1156:        ? [`price ${undeclaredPrices.length === 1 ? 'row' : 'row(s)'} ${rowIdentities(undeclaredPrices)}`] : []),
0933| 1158:    if (undeclaredRows.length > 0) {
0934| 1160:        `Currency is not declared for ${undeclaredRows.join(' and ')}, `
0935| 1166:    missingEvidence.push('The Adj Close semantics are undeclared.');
0936| 1169:    missingEvidence.push('The Dividends field semantics are undeclared.');
0937| 1173:      'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
0938| 1203:    missingEvidence.push('The type of the unknown cash distribution is undeclared.');
0939| 1209:      + 'shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed.',
0940| 137:      input_manifest: { role: string; sha256: string }[];
0941| 141:    const pricesEntry = report.input_manifest.find((entry) => entry.role === 'prices');
0942| 233:  // the final manifest must contain both files.
0943| 234:  test('flow 10: import race — large then small file, manifest keeps both', async ({ page }) => {
0944| 250:    await screenshot(page, 'T013-10-import-race-manifest.png');
0945| 
0946|   it('D-cand-2 zero pre-median: hypothesis text and missingEvidence do not contradict on computability', () => {
0947|     const prices = [
0948|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0949|       price('2026-03-09', 100, 4, undefined), price('2026-03-10', 50, 5, undefined),
0950|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0951|     ];
0952|     const split: CorporateAction = {
0953|       symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency: undefined,
0954|       splitNum: 2n, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0955|     };
0956|     const report = coreReport(prices, [split]);
0957|     const finding = splitFinding(report);
0958|     expect(finding.status).toBe('INDETERMINATE');
0959|     expect(finding.missingEvidence.join(' ')).toContain('zero pre-split median');
0960|     // The hypothesis text presents a computed window-median ratio; the
0961|     // missing-evidence sentence must not simultaneously say the ratio
0962|     // cannot be computed.
0963|     const presentsRatio = /window-median close ratio is/.test(finding.hypothesis);
0964|     const saysUncomputable = /prevents computing the price ratio/.test(finding.missingEvidence.join(' '));
0965|     expect(presentsRatio && saysUncomputable).toBe(false);
0966|   });
0967| 
0968|   it('D-cand-3 (Astra D-02) merged hypothesis does not date the combined ratio to the first leg', async () => {
0969|   it('D-cand-6 (Astra D-05) recorded hypothesis does not call a gap-spanning ratio single-day', async () => {
0970|     const report = await workerReport([
0971|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0972|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0973|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0974|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0975|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0976|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0977|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0978|     ], [SPLIT_ACTION]);
0979|     const finding = splitFinding(report);
0980|     expect(finding.hypothesis).toContain('first observed in the surviving price rows');
0981|     expect(finding.hypothesis).not.toContain('single-day ratio');
0982|   });
0983| 
0984|   it('D-cand-7 (Astra D-06) mixed merged gap explanation mentions possible rows too', async () => {
0985|     const report = await workerReport([
0986|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0987|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0988|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0989|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0990|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0991|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0992|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0993|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0994|       'X,not-a-date,50,50,50,50,50,200,EUR',
0995|     ], []);
0996|     const finding = report.findings.find((f) => f.category === 'SPLIT')!;
0997|     const ratio = finding.supportingEvidence.find(
0998|       (e) => e.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0999|     )!;
1000|     expect(ratio.explanation).toContain('spanning dropped price data dated 2026-03-10');
1001|     expect(ratio.explanation).toContain('may fall');
1002|   });
1003| });
1004| tail: cannot open '/tmp/r12test' for reading: No such file or directory
1005| 
1006| exec
1007| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; ls /tmp/r12*; cat /tmp/r12typecheck | tail; git ls-files '*perf*spec*'; nl -ba src/core/split-audit.ts | sed -n '333,352p;544,567p;1024,1055p'; sed -n '150,157p;186,198p' src/core/distribution-audit.ts; grep -n declaredCurrencyRows src/core/distribution-audit.ts; sed -n '115,165p' src/core/evidence.ts; grep -n '§' 05_code_review/REVIEW_REPORT_R11.md |grep 'D-0'|cut -c1-170 | tail -8" in /home/hatch/workspace/p048-establishment-r12
1008|  succeeded in 47ms:
1009| /tmp/r12typecheck
1010| 
1011| > actionaudit@0.1.0 typecheck
1012| > tsc --noEmit
1013| 
1014| tests/privacy/perf.spec.ts
1015|    333	  const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
1016|    334	  for (const { entry, certain } of dropped) {
1017|    335	    if (entry.role !== 'prices') continue;
1018|    336	    const date = entry.date;
1019|    337	    const identity = droppedRowIdentity(entry);
1020|    338	    if (!entry.reliableDate) {
1021|    339	      possible.push({ entry, identity, certain: false });
1022|    340	    } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
1023|    341	      if (certain) definite.push({ entry, date, identity, certain: true });
1024|    342	      else possible.push({ entry, identity, certain: false });
1025|    343	    }
1026|    344	  }
1027|    345	  return { definite, possible };
1028|    346	}
1029|    347	
1030|    348	export function droppedPriceGapText(
1031|    349	  rows: readonly GapDroppedPrice[], between = 'between the ex-date and that row',
1032|    350	): string {
1033|    351	  const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
1034|    352	  const possible = rows.filter((row) => !row.certain);
1035|    544	  const counterEvidence: EvidenceItem[] = [];
1036|    545	  const windowRefs = [...preRowRefs, ...postRowRefs];
1037|    546	  addSideEvidence('price', price, windowRefs, supportingEvidence, counterEvidence);
1038|    547	  addSideEvidence('volume', volume, windowRefs, supportingEvidence, counterEvidence);
1039|    548	  if (price.supported === false && price.observedRatio !== undefined && price.expectedRatio !== undefined) {
1040|    549	    const alternative = matchedAlternativeCandidate(
1041|    550	      price.observedRatio, price.expectedRatio, config.priceTolerancePct,
1042|    551	    );
1043|    552	    counterEvidence.push(alternative !== undefined
1044|    553	      ? {
1045|    554	        formulaId: 'SPLIT.ALTERNATIVE_FACTOR_MATCH',
1046|    555	        observed: decimalToString(price.observedRatio),
1047|    556	        expected: decimalToString(alternative),
1048|    557	        rowRefs: windowRefs,
1049|    558	        explanation:
1050|    559	          `The observed price ratio matches the alternative factor ${decimalToString(alternative)} `
1051|    560	          + `within tolerance while refuting the recorded factor ${decimalToString(price.expectedRatio)}; `
1052|    561	          + 'the data deterministically follow a different concrete factor than the record declares.',
1053|    562	      }
1054|    563	      : {
1055|    564	        formulaId: 'SPLIT.PRICE_DEVIATION_UNCONFIRMED',
1056|    565	        observed: decimalToString(price.observedRatio),
1057|    566	        expected: decimalToString(price.expectedRatio),
1058|    567	        rowRefs: windowRefs,
1059|   1024	      'The window-median price ratio is within tolerance of the candidate split ratio; '
1060|   1025	      + 'a price ratio alone can never confirm a split.',
1061|   1026	  }] : [];
1062|   1027	  const isMerged = cluster.length > 1;
1063|   1028	  if (priceCurrencyBasisProven) {
1064|   1029	    for (const anchor of cluster) {
1065|   1030	      const previousRow = rows[anchor.index - 1]!;
1066|   1031	      const anchorRow = rows[anchor.index]!;
1067|   1032	      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
1068|   1033	      const gapRows = [...definite, ...possible];
1069|   1034	      if (!isMerged && gapRows.length === 0) continue;
1070|   1035	
1071|   1036	      const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
1072|   1037	      let explanation = gapRows.length > 0
1073|   1038	        ? `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`
1074|   1039	        : `Single-day close ratio into ${anchorRow.date}`;
1075|   1040	      if (definite.length > 0) {
1076|   1041	        explanation += `, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
1077|   1042	          + `(${definite.map(({ identity }) => identity).join(', ')})`;
1078|   1043	      }
1079|   1044	      if (possible.length > 0) {
1080|   1045	        explanation += '; dropped price data with unknown attribution '
1081|   1046	          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap`;
1082|   1047	      }
1083|   1048	      if (isMerged) {
1084|   1049	        explanation += possible.length > 0 ? `. Adjacent ${mergeNote}` : `; adjacent ${mergeNote}`;
1085|   1050	      } else {
1086|   1051	        explanation += '.';
1087|   1052	      }
1088|   1053	      supportingEvidence.push({
1089|   1054	        formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
1090|   1055	        observed: decimalToString(anchor.singleDayRatio),
1091|   return [...groups.values()].sort((a, b) =>
1092|     compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1093| }
1094| 
1095| function participatesInCurrencyBasis(row: CorporateAction | PriceRow): boolean {
1096|   return !('cashAmount' in row && row.cashAmount?.isZero());
1097| }
1098| 
1099|   const sums = new Map<string, Decimal>();
1100|   const undeclared: string[] = [];
1101|   for (const row of rows) {
1102|     if (row.currency === undefined) {
1103|       undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
1104|     } else {
1105|       sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
1106|     }
1107|   }
1108|   const declared = [...sums.keys()].sort(compareText)
1109|     .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
1110|   return [...declared, ...undeclared].join(' + ');
1111| }
1112| 180:function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
1113| 519:  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
1114| 610:      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
1115| function splitCheckHypothesisText(check: SplitEventCheck): string {
1116|   const { factor } = check;
1117|   const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
1118|   if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
1119| 
1120|   const observed = check.price.observedRatio !== undefined
1121|     ? decimalToString(check.price.observedRatio)
1122|     : 'unavailable';
1123|   const expected = check.expectedPostClose !== undefined
1124|     ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
1125|     : '';
1126|   return declaration + `the window-median close ratio is ${observed}${expected}.`;
1127| }
1128| 
1129| function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
1130|   const { candidate, eventDate, firstObservedDate, gapDroppedPrices, legs, priceRatio } = hypothesis;
1131|   const volume = hypothesis.volumeRatio !== undefined
1132|     ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
1133|     : '';
1134|   // Fix-4 K-02 record-existence tiers (fix-5 L-05 adds
1135|   // 'not-provided'): the absent tier and the off-date-only
1136|   // unknown variant both rule out an event-date split record.
1137|   const recordNote = hypothesis.recordExistence === 'dropped'
1138|     ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
1139|     : hypothesis.recordExistence === 'unknown'
1140|       ? hypothesis.unknownOffDateOnly
1141|         ? 'with no split action record for the event date. The dropped rows with unresolved symbol attribution '
1142|           + `are reliably dated ${hypothesis.offDateUnknownDates?.join(', ')}. `
1143|           + 'Whether they belong to this symbol cannot be determined.'
1144|         : 'with no usable split action record; whether one exists cannot be determined '
1145|           + '(dropped rows with unknown attribution may include one).'
1146|       : hypothesis.recordExistence === 'not-provided'
1147|         ? 'with no usable split action record; no actions file was provided, so whether '
1148|           + 'one exists cannot be determined.'
1149|         : hypothesis.actionsUnavailableCode !== undefined
1150|           ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
1151|           : 'with no split action record.';
1152|   // Fix-9 F-01: when a certain price row dropped inside the anchor
1153|   // gap dates the event earlier than the first surviving post-jump
1154|   // row, say so; the move is first observed on firstObservedDate.
1155|   let observedNote = '';
1156|   if (firstObservedDate !== eventDate) {
1157|     observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
1158|       + 'the audit dropped price data dated in between, '
1159|       + 'so the first day of the move cannot be proven.';
1160|   } else if (gapDroppedPrices?.length) {
1161|     const gapText = droppedPriceGapText(
1162|       gapDroppedPrices, `between the previous surviving row and ${eventDate}`,
1163|     );
1164|     observedNote = ` ${gapText.charAt(0).toUpperCase()}${gapText.slice(1)}, so the first day of the move cannot be proven.`;
1165|   }
1166| 17:**核实方法**：Astra 完成 9 条逐条裁定、E-06 专项复核、陈述作用域 7 点抽查、回归 4 点抽查与 12 项新探针。协调员逐条阅读了�
1167| 31:**阻断发布的直接理由**（已复现的证据过强，非推测）：其一，零 pre 中位数时同一 finding 的假设文本称「the window-median close ra
1168| 54:| E-06 | FIXED | 披露标志按中位数呈现判定（split-audit.ts:508-509），零 pre 中位数比值不可计算 + 对称 missingEvidence 句（:504-506、:600�
1169| 57:| K-03 | **PARTIALLY_FIXED** | 门禁行集与公式可证性全域无新缺口（§5 矩阵）；证据陈述可证性仍有直接反例（D-01 自相矛盾、D-02 �
1170| 59:FIX10_REPORT §4「断言改写五处」复核（协调员 git diff 独立核实）：恰五处，均为 E-04 冲突句改述的必然结果，改写后仍逐字钉同
1171| 172:未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 D-01–D-06 经协调员读码 + 独立复现成立，D-07 为协调员独�
1172| 
1173| exec
1174| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; sed -n '150,157p;186,198p' src/core/distribution-audit.ts; grep -n declaredCurrencyRows src/core/distribution-audit.ts; nl -ba tests/privacy/perf.spec.ts|tail -56; sed -n '1030,1045p;953,978p' src/core/split-audit.ts; sed -n '115,127p' src/core/evidence.ts; ls /tmp/r12*; grep '规格' 05_code_review/REVIEW_REPORT_R11.md|cut -c1-120|tail -9" in /home/hatch/workspace/p048-establishment-r12
1175|  succeeded in 112ms:
1176|   return [...groups.values()].sort((a, b) =>
1177|     compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1178| }
1179| 
1180| function participatesInCurrencyBasis(row: CorporateAction | PriceRow): boolean {
1181|   return !('cashAmount' in row && row.cashAmount?.isZero());
1182| }
1183| 
1184|   const sums = new Map<string, Decimal>();
1185|   const undeclared: string[] = [];
1186|   for (const row of rows) {
1187|     if (row.currency === undefined) {
1188|       undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
1189|     } else {
1190|       sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
1191|     }
1192|   }
1193|   const declared = [...sums.keys()].sort(compareText)
1194|     .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
1195|   return [...declared, ...undeclared].join(' + ');
1196| }
1197| 180:function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
1198| 519:  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
1199| 610:      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
1200|     73	  }
1201|     74	  return elapsed;
1202|     75	}
1203|     76	
1204|     77	async function perfGate(
1205|     78	  page: Page,
1206|     79	  files: Record<string, string>,
1207|     80	  limitMs: number,
1208|     81	  label: string,
1209|     82	  expectation: PerfExpectation,
1210|     83	): Promise<void> {
1211|     84	  const attempts: number[] = [];
1212|     85	  for (let i = 0; i < 3; i += 1) {
1213|     86	    const elapsed = await timedAttempt(page, files, expectation);
1214|     87	    attempts.push(elapsed);
1215|     88	    appendFileSync(PERF_LOG, `${label} attempt ${i + 1}: ${elapsed} ms (loadavg ${loadAverage()})\n`);
1216|     89	  }
1217|     90	  const best = Math.min(...attempts);
1218|     91	  appendFileSync(
1219|     92	    PERF_LOG,
1220|     93	    `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
1221|     94	  );
1222|     95	  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1223|     96	    .toBeLessThanOrEqual(limitMs);
1224|     97	}
1225|     98	
1226|     99	test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
1227|    100	  test.setTimeout(300_000);
1228|    101	  const consoleErrors = watchConsoleErrors(page);
1229|    102	  await perfGate(
1230|    103	    page,
1231|    104	    { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
1232|    105	    5_000,
1233|    106	    '50000 daily rows',
1234|    107	    { rowCounts: { prices: '50000' } },
1235|    108	  );
1236|    109	  await screenshot(page, 'T012-perf-50000-daily.png');
1237|    110	  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1238|    111	});
1239|    112	
1240|    113	test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
1241|    114	  test.setTimeout(300_000);
1242|    115	  const consoleErrors = watchConsoleErrors(page);
1243|    116	  await perfGate(
1244|    117	    page,
1245|    118	    {
1246|    119	      prices: join(PERF_DIR, 'perf-prices-2500.csv'),
1247|    120	      intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1248|    121	    },
1249|    122	    8_000,
1250|    123	    '250000 intraday rows',
1251|    124	    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1252|    125	  );
1253|    126	  await screenshot(page, 'T012-perf-250000-intraday.png');
1254|    127	  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1255|    128	});
1256|     droppedCurrencyConflictRows(dropped),
1257|   );
1258|   const priceCurrencyBasisProven = currencyEvidence === undefined;
1259|   const commonCurrencyBasisAssumed = priceCurrencyBasisProven
1260|     && gateRows.every((row) => row.currency === undefined);
1261|   const anchorGap = (start: string, end: string) => {
1262|     const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
1263|     return {
1264|       definite: definite.sort((a, b) => compareText(a.date, b.date)),
1265|       possible,
1266|     };
1267|   };
1268|   const firstGap = anchorGap(previous.date, current.date);
1269|   const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
1270|   // Fix-9 F-01: a certain price row dropped inside the first anchor
1271|   // gap (between the last pre-jump row and the first post-jump row)
1272|   // for a currency conflict is a complete price observation rejected
1273|   // only for its currency declaration: the series contains an
1274|   // observation on that day, so the move's first leg is dated there.
1275|   // The event is dated to the earliest such day; firstObservedDate
1276|   // keeps the first surviving post-jump row, and the hypothesis text
1277|   // discloses the difference. Rows dropped for unusable values carry
1278|   // no observation to date a leg to and do not shift the event date.
1279|   const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
1280| 
1281|   // The scan locates potentially relevant windows by their raw close values.
1282|       const previousRow = rows[anchor.index - 1]!;
1283|       const anchorRow = rows[anchor.index]!;
1284|       const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
1285|       const gapRows = [...definite, ...possible];
1286|       if (!isMerged && gapRows.length === 0) continue;
1287| 
1288|       const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
1289|       let explanation = gapRows.length > 0
1290|         ? `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`
1291|         : `Single-day close ratio into ${anchorRow.date}`;
1292|       if (definite.length > 0) {
1293|         explanation += `, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
1294|           + `(${definite.map(({ identity }) => identity).join(', ')})`;
1295|       }
1296|       if (possible.length > 0) {
1297|         explanation += '; dropped price data with unknown attribution '
1298| function splitCheckHypothesisText(check: SplitEventCheck): string {
1299|   const { factor } = check;
1300|   const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
1301|   if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
1302| 
1303|   const observed = check.price.observedRatio !== undefined
1304|     ? decimalToString(check.price.observedRatio)
1305|     : 'unavailable';
1306|   const expected = check.expectedPostClose !== undefined
1307|     ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
1308|     : '';
1309|   return declaration + `the window-median close ratio is ${observed}${expected}.`;
1310| }
1311| /tmp/r12test
1312| /tmp/r12typecheck
1313| /tmp/r12verify:fixtures
1314| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§8.2、§11、§12（规格原文不在工作树，章节引
1315| **核实方法**：Astra 完成 9 条逐条裁定、E-06 专项复核、陈述作用域 7 点抽查、回归 4 点抽查
1316| **(a) 零 pre 中位数比值定为不可计算——正确。** 数学上 pre 中位数 0、post 中位数 50 时商数
1317| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺�
1318| - **非缺陷观察（不计 D 项）**：perf 植入异常断言只要求拆股 finding 可见、不核对植入事件�
1319| 未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 D-01–D-06 经协调员读�
1320| 
1321| exec
1322| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; head -68 tests/unit/repro-r11-co*; sed -n '985,1019p' src/core/split-audit.ts; sed -n '56,73p;122,127p' tests/privacy/perf*; tail -8 /tmp/r12test; grep -n 'conflictingRows' src/core/distribution-audit.ts; git status -sb; git rev-parse --short HEAD" in /home/hatch/workspace/p048-establishment-r12
1323|  succeeded in 708ms:
1324| import { describe, expect, it } from 'vitest';
1325| import Decimal from 'decimal.js';
1326| import { runAudit } from '../../src/core/audit';
1327| import { serializeReport } from '../../src/io/export';
1328| import {
1329|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
1330| } from '../../src/core/types';
1331| import { handleAuditRequest } from '../../src/worker/audit.worker';
1332| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
1333| 
1334| const CONFIG: AuditConfig = {
1335|   ...DEFAULT_AUDIT_CONFIG,
1336|   priceBasis: 'UNADJUSTED',
1337|   volumeBasis: 'UNADJUSTED',
1338|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
1339|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
1340| };
1341| const EVENT_DATE = '2026-03-10';
1342| const ASSUMPTION = 'assumes a common currency basis';
1343| 
1344| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
1345|   const encoder = new TextEncoder();
1346|   const files: WorkerRequest['files'] = [
1347|     {
1348|       role: 'prices', fileName: 'prices.csv',
1349|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
1350|     },
1351|     {
1352|       role: 'actions', fileName: 'actions.csv',
1353|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
1354|     },
1355|   ];
1356|   const responses: WorkerResponse[] = [];
1357|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
1358|   const result = responses.find((r) => r.type === 'RESULT');
1359|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
1360|   return result.report;
1361| }
1362| 
1363| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
1364|   const value = new Decimal(close);
1365|   return {
1366|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
1367|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
1368|   };
1369| }
1370| 
1371| function action(
1372|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
1373|   currency: string | undefined, exDate = EVENT_DATE,
1374| ): CorporateAction {
1375|   return {
1376|     symbol: 'X', exDate, actionType, currency,
1377|     cashAmount: amount === undefined ? undefined : new Decimal(amount),
1378|     sourceFile: 'actions:actions.csv', sourceRow,
1379|   };
1380| }
1381| 
1382| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
1383|   return runAudit(
1384|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
1385|   );
1386| }
1387| 
1388| function distFinding(report: AuditReport, exDate = EVENT_DATE) {
1389|   const finding = report.findings.find((f) => f.category === 'DISTRIBUTION' && f.eventDate === exDate);
1390|   expect(finding).toBeDefined();
1391|   return finding!;
1392| 
1393|   const windowCandidate = selectSplitCandidate(priceRatio);
1394|   if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
1395|     return undefined;
1396|   }
1397|   // The anchoring jump itself must sit closer to the candidate than to no
1398|   // jump. For a merged cluster the relevant jump is the combined overnight
1399|   // move (product of the single-day ratios): one leg of a two-day move can
1400|   // sit marginally closer to no-jump while the combined move is split-like.
1401|   const combinedJump = cluster.reduce(
1402|     (product, anchor) => product.mul(anchor.singleDayRatio),
1403|     new Decimal(1),
1404|   );
1405|   if (
1406|     logResidual(combinedJump, windowCandidate.factor.ratio)
1407|       .gt(logResidual(combinedJump, new Decimal(1)))
1408|   ) {
1409|     return undefined;
1410|   }
1411| 
1412|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1413|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
1414|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1415|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1416|     : undefined;
1417|   const volumeSupport = priceCurrencyBasisProven
1418|     ? hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config)
1419|     : 'UNPROVEN_PRICE_CURRENCY';
1420| 
1421|   const preRowRefs = pre.map(rowRef);
1422|   const postRowRefs = post.map(rowRef);
1423|   const windowRefs = [...preRowRefs, ...postRowRefs];
1424| 
1425|   const supportingEvidence: EvidenceItem[] = priceCurrencyBasisProven ? [{
1426|     formulaId: 'SPLIT.HYPOTHESIS.PRICE_RATIO',
1427|     await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
1428|     await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
1429|   }
1430|   await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
1431|   await goToProfile(page);
1432|   const started = Date.now();
1433|   await page.getByTestId('run-audit').click();
1434|   await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
1435|   const elapsed = Date.now() - started;
1436|   await expect(page.getByTestId('error-box')).toHaveCount(0);
1437|   // Prove the timed run really audited the intended input volume: the
1438|   // manifest rowCounts must match the generated files exactly.
1439|   for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
1440|     await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
1441|   }
1442|   if (expectation.expectSplitFinding) {
1443|     await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
1444|   }
1445|     8_000,
1446|     '250000 intraday rows',
1447|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1448|   );
1449|   await screenshot(page, 'T012-perf-250000-intraday.png');
1450|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1451|      × orders bars by actual instant across differing UTC offsets 132ms
1452|      × keeps file order for bars sharing the same instant 180ms
1453|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 202ms
1454|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 186ms
1455|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 137ms
1456|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 110ms
1457|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 169ms
1458|      × never confirms a split without an action record (AA-03 guard) 117ms
1459| 519:  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
1460| 924:    if (conflictingRows !== undefined) {
1461| 926:      jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
1462| 1143:  if (conflictingRows !== undefined) {
1463| 1145:      `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
1464| ## p048-r12
1465| ?? evidence/review/astra_output_round12.txt
1466| ?? evidence/review/astra_prompt_round12.md
1467| 1b09a5f
1468| 
1469| exec
1470| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; head -18 /tmp/r12verify*; grep -m2 -E 'Error|EPERM' /tmp/r12test; sed -n '990,1003p;598,611p' src/core/split-audit.ts; grep -nE '§6|§7' 05_code_review/REVIEW_REPORT_R11.md|cut -c1-170|tail -10" in /home/hatch/workspace/p048-establishment-r12
1471|  succeeded in 37ms:
1472| 
1473| > actionaudit@0.1.0 verify:fixtures
1474| > node scripts/verify-fixtures.mjs
1475| 
1476| PASS AA-01 fixture.json id
1477| PASS AA-01 fixture.json config complete
1478| PASS AA-01 fixture.json expectedStatus in four states
1479| PASS AA-01 fixture.json derivation present
1480| FAIL AA-01 oracle run — Error: spawnSync python3 EPERM
1481| PASS AA-02 fixture.json id
1482| PASS AA-02 fixture.json config complete
1483| PASS AA-02 fixture.json expectedStatus in four states
1484| PASS AA-02 fixture.json derivation present
1485| FAIL AA-02 oracle run — Error: spawnSync python3 EPERM
1486| PASS AA-03 fixture.json id
1487| PASS AA-03 fixture.json config complete
1488| PASS AA-03 fixture.json expectedStatus in four states
1489| PASS AA-03 fixture.json derivation present
1490|       + 'no usable price rows could be read for the window.',
1491|     );
1492|   }
1493|   if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
1494|   if (preMedianClose?.isZero()) {
1495|     missingEvidence.push('A zero pre-split median close is not a usable price observation, so the price ratio cannot be judged.');
1496|   }
1497|   if (postMedianClose?.isZero()) {
1498|     missingEvidence.push('A zero post-split median close is not a usable price observation, so the price ratio cannot be judged.');
1499|   }
1500|   if (volume.basis === 'UNKNOWN') {
1501|     missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
1502|   }
1503|   if (preMedianVolume?.isZero()) {
1504|   // The anchoring jump itself must sit closer to the candidate than to no
1505|   // jump. For a merged cluster the relevant jump is the combined overnight
1506|   // move (product of the single-day ratios): one leg of a two-day move can
1507|   // sit marginally closer to no-jump while the combined move is split-like.
1508|   const combinedJump = cluster.reduce(
1509|     (product, anchor) => product.mul(anchor.singleDayRatio),
1510|     new Decimal(1),
1511|   );
1512|   if (
1513|     logResidual(combinedJump, windowCandidate.factor.ratio)
1514|       .gt(logResidual(combinedJump, new Decimal(1)))
1515|   ) {
1516|     return undefined;
1517|   }
1518| 11:| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§8.2、§11、§12（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如�
1519| 31:**阻断发布的直接理由**（已复现的证据过强，非推测）：其一，零 pre 中位数时同一 finding 的假设文本称「the window-median close ra
1520| 79:- **期望**（§7.4、§8.2、K-03 契约）：同一商数表述一致——或明示「算术比值为 0 但零中位数不可用于因子推断」，或一致 with
1521| 89:- **期望**（§6.2、§7.4）：组合窗口结果归属观察区间/合并假设（如「across the window ending …」或逐腿定日），首锚点日可作事�
1522| 99:- **期望**（§6.2、§7.4）：首个幸存行日期等于 ex-date 时首个交易日已证，证据保留原句或仅点名 possible 行而不称不可证明；pos
1523| 109:- **期望**（§7.4、§11、F-04 裁定）：披露判定以「依赖假设的数值已呈现」为准——expectedPostClose 已呈现且窗口全未声明即披�
1524| 119:- **期望**（§6.3、§7.4、F-03 契约）：冲突清单只列参与行（participatesInCurrencyBasis 为真者），与主句 universe 口径一致。
1525| 129:- **期望**（§7.4、E-07 裁定）：gapDroppedPrices 非空时改述为相邻幸存行比值（如「surviving-row ratio」），与合并证据通道同口径。
1526| 139:- **期望**（§7.4、fix-10 两集裁定）：混合间隙双集均述（definite falls/fall + possible may fall），与记录路径同口径。
1527| 
1528| exec
1529| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; npm run verify:fixtures >/tmp/r12fixtures2 2>&1; echo fixtures $?; npm run test >/tmp/r12tests2 2>&1; echo tests $?' in /home/hatch/workspace/p048-establishment-r12
1530| codex
1531| The migration checks match the report. The sandbox blocked the Python oracle, so I’ve started an approved rerun. I’m also testing whether a dropped row immediately before the ex-date changes how the recorded ratio should be described.
1532|  succeeded in 43646ms:
1533| typecheck 0
1534| 
1535| > actionaudit@0.1.0 typecheck
1536| > tsc --noEmit
1537| 
1538| verify:fixtures 1
1539| PASS types.ts LIMITS maxFileBytes 25 MiB
1540| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
1541| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
1542| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
1543| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
1544| verify:fixtures FAILED (8 check(s))
1545| test 1
1546|    Start at  09:49:05
1547|    Duration  27.84s (tests 70%, import 16%, transform 12%, worker 2%)
1548| 
1549|     Isolate  55 workers spawned · ~572ms startup each (spawn + environment, per file)
1550|              at least ~9.91s faster with isolate: false — reuses workers across files instead of one per file
1551| 
1552| 
1553| exec
1554| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; sed -n '301,317p;377,385p' tests/unit/repro-r11-co*; tail -5 /tmp/r12fixtures2; grep -n 'CURRENCY_CONFLICT' tests/unit/fix9*; sed -n '491,506p;874,890p' src/core/split-audit.ts; tail -6 /tmp/r12test" in /home/hatch/workspace/p048-establishment-r12
1555|  succeeded in 303ms:
1556|   it('C7 E-04 conflict naming covers endpoint price rows and amount rows; zero row not named', () => {
1557|     const report = coreReport(
1558|       [price('2026-03-09', 100, 2, 'USD'), price('2026-03-10', 98, 3, 'EUR')],
1559|       [
1560|         action('cash_dividend', 2, 2, 'EUR'),
1561|         action('return_of_capital', 0, 3, 'USD'),
1562|       ],
1563|     );
1564|     const finding = distFinding(report);
1565|     const text = finding.missingEvidence.join(' ');
1566|     expect(text).toContain('prices:prices.csv:2 (USD)');
1567|     expect(text).toContain('prices:prices.csv:3 (EUR)');
1568|     expect(text).toContain('actions:actions.csv:2 (EUR)');
1569|     expect(text).not.toContain('actions:actions.csv:3 (USD)');
1570|   });
1571| 
1572|   it('C8 E-05 two undeclared rows listed singly after the declared subtotal', () => {
1573| 
1574|   it('C11 determinism: gap scenario serializes byte-identically across two runs', async () => {
1575|     const a = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
1576|     const b = await workerReport(ON_DATE_PRICES, [SPLIT_ACTION]);
1577|     const strip = (s: string) => s.replace(/"created_at": "[^"]*"/, '"created_at": "T"');
1578|     expect(strip(serializeReport(a))).toBe(strip(serializeReport(b)));
1579|   });
1580| 
1581|   it('C12 E-06 all-undeclared zero pre-median carries the assumption disclosure', () => {
1582| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
1583| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
1584| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
1585| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
1586| verify:fixtures OK (all checks passed)
1587| 113:    expect(blocker?.observed).toContain('prices:prices.csv:5 (dropped before the audit: CURRENCY_CONFLICT)');
1588| 130:    expect(blocker?.observed).toContain('prices:prices.csv:6 (dropped before the audit: CURRENCY_CONFLICT)');
1589| 261:        role: 'prices', file: 'prices:prices.csv', row: 9, code: 'CURRENCY_CONFLICT',
1590|   const { symbol, exDate, splitNum, splitDen } = action;
1591|   const factor = splitFactor(splitNum, splitDen);
1592|   const actionRef = rowRef(action);
1593|   const preRowRefs = pre.map(rowRef);
1594|   const postRowRefs = post.map(rowRef);
1595|   const windowRows = [...pre, ...post];
1596|   const currencyEvidence = unprovenWindowCurrencyEvidence(
1597|     windowRows, 'SPLIT.CURRENCY_BASIS_UNPROVEN', droppedCurrencyConflictRows(dropped),
1598|   );
1599|   const priceCurrencyBasisProven = currencyEvidence === undefined;
1600|   const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
1601|   const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
1602|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1603|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
1604|   const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
1605|   const price = priceCurrencyBasisProven
1606|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1607|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1608|     : undefined;
1609|   const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
1610|   const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
1611| 
1612|   const dropped = affectingDroppedRows(
1613|     current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
1614|   );
1615|   const check = checkSplitWindow({ pre, post }, record, config, dropped);
1616|   const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
1617|   const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
1618|   return {
1619|     symbol: current.symbol,
1620|     eventDate: record.exDate,
1621|     declaredExDate: record.exDate,
1622|     firstObservedDate: current.date,
1623|    Start at  09:49:05
1624|    Duration  27.84s (tests 70%, import 16%, transform 12%, worker 2%)
1625| 
1626|     Isolate  55 workers spawned · ~572ms startup each (spawn + environment, per file)
1627|              at least ~9.91s faster with isolate: false — reuses workers across files instead of one per file
1628| 
1629| 
1630| exec
1631| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; cd evidence/review
1632| echo \"export default {test:{include:['evidence/review/r12.test.ts']}}\" > vitest.r12.config.ts
1633| head -64 repro-r11-coordinator.test.ts > r12.test.ts
1634| cat >>r12.test.ts <<'EOF'
1635| const p=(d:number,c:number)=>"'`X,2026-03-${String(d).padStart(2,'"'0')},"'${c},${c},${c},${c},${c},100,EUR`
1636| const bad=(d:number)=>p(d,50).replace('"',50,',',bad,')
1637| const possible=p(8,50).replace('2026-03-08','invalid')
1638| const record=['X,2026-03-10,stock_split,,4,1,EUR']
1639| const pre=[p(6,100),p(7,100),p(8,100)]
1640| const post=[p(11,25),p(12,25),p(13,25),p(14,25)]
1641| async function get(rows:string[],acts:string[]=[]){
1642|  const f=(await workerReport(rows,acts)).findings.find(x=>x.category==='SPLIT')"'!
1643|  console.log(f.status,f.hypothesis)
1644|  expect(f.status).not.toBe('"'CONFIRMED')
1645|  return f
1646| }
1647| it('pre-ex gap',async()=>{
1648|  const f=await get([...pre,bad(9),p(10,25),...post],record)
1649|  expect(f.supportingEvidence.find(x=>x.formulaId==='SPLIT.ACTION_RECORD')"'!.explanation).toContain('"'is 2026-03-10')
1650|  expect(f.hypothesis).toContain('surviving-row ratio 4')
1651| })
1652| it('zero and gap',async()=>{
1653|  const f=await get([p(7,0),p(8,0),p(9,100),bad(10),...post],record)
1654|  expect(f.hypothesis).toMatch(/ratio is 0 \\(surviving-row ratio 4\\).*cannot be judged/)
1655| })
1656| for(const multi of [false,true])for(const shape of [0,1,2,3])it('gap '+multi+' '+shape,async()=>{
1657|  const rows=[...pre,p(9,100),...(shape&1?[bad(10)]:[]),...(shape&2?[possible]:[]),...(multi?[p(11,50)]:[]),...post.slice(+multi)]
1658|  const r=await workerReport(rows,[])
1659|  const f=r.findings.find(x=>x.category==='SPLIT')"'!
1660|  const legs=f.supportingEvidence.filter(x=>x.formulaId.endsWith('"'SINGLE_DAY_RATIO'))
1661|  expect(legs.map(x=>x.observed)).toEqual(multi?['2','2']:shape?['4']:[])
1662|  if(shape){
1663|  const l=legs[0]"'!
1664|  expect(l.explanation.includes('"'spanning')).toBe(Boolean(shape&1))
1665|  expect(l.explanation.includes('may fall')).toBe(Boolean(shape&2))
1666|  expect(l.rowRefs.map(x=>x.row)).toEqual(expect.arrayContaining(shape===3?[6,7]:[6]))
1667|  expect(f.status).not.toBe('CONFIRMED')
1668|  }
1669|  expect(serializeReport({...r,createdAt:'T'})).toEqual(serializeReport({...await workerReport(rows,[]),createdAt:'T'}))
1670| })
1671| it('single date distinguishes median from anchor',async()=>{
1672|  const f=await get([...pre,p(9,106),bad(10),...post])
1673|  expect(f.supportingEvidence.find(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))"'!.observed).toBe('"'4.24')
1674|  expect(f.hypothesis).not.toContain('ratio of 4 on')
1675| })
1676| it('joint zero',()=>{
1677|  const r=coreReport([price('2026-03-09',0,2,'USD'),price('2026-03-12',98,3,'EUR')],[action('cash_dividend',2,2,'EUR'),action('return_of_capital',0,3,'GBP'),action('cash_dividend',1,4,'USD','2026-03-11'),action('return_of_capital',0,5,undefined)])
1678|  const fs=r.findings.filter(x=>x.category==='DISTRIBUTION')
1679|  expect(fs).toHaveLength(2)
1680|  for(const f of fs){
1681|  expect(f.missingEvidence.join(' ')).toContain('prices:prices.csv:2 (USD)')
1682|  expect(JSON.stringify(f)).not.toContain('actions:actions.csv:3 (GBP)')
1683|  }
1684| })
1685| EOF
1686| cd ../..
1687| node_modules/.bin/vitest run --config evidence/review/vitest.r12.config.ts >/tmp/r12probe 2>&1; echo "'$?; head -36 /tmp/r12probe; grep -E '"'Tests |repro-r11' /tmp/r12tests2" in /home/hatch/workspace/p048-establishment-r12
1688|  succeeded in 30733ms:
1689| fixtures 0
1690| tests 0
1691| 
1692|  succeeded in 2701ms:
1693| 1
1694| 
1695|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r12
1696| 
1697| stdout | evidence/review/r12.test.ts > pre-ex gap
1698| SUSPECTED_ANOMALY X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 (single-day ratio 4).
1699| 
1700| stdout | evidence/review/r12.test.ts > zero and gap
1701| SUSPECTED_ANOMALY X declares a 4:1 split ex-date 2026-03-10, first observed in the surviving price rows on trading day 2026-03-11; dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the ex-date and that row; the window-median close ratio is 4 (surviving-row ratio 4).
1702| 
1703| stdout | evidence/review/r12.test.ts > single date distinguishes median from anchor
1704| SUSPECTED_ANOMALY X close moved by a split-like ratio of 4 on 2026-03-11 (candidate 4:1, window-median volume ratio 1) with no split action record. Dropped price data dated 2026-03-10 (prices:prices.csv:6) falls between the previous surviving row and 2026-03-11, so the first day of the move cannot be proven.
1705| 
1706|  ❯ evidence/review/r12.test.ts (12 tests | 3 failed) 150ms
1707|    × pre-ex gap 34ms
1708|    × zero and gap 9ms
1709|    × single date distinguishes median from anchor 6ms
1710| 
1711| ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
1712| 
1713|  FAIL  evidence/review/r12.test.ts > pre-ex gap
1714| AssertionError: expected 'X declares a 4:1 split ex-date 2026-0…' to contain 'surviving-row ratio 4'
1715| 
1716| Expected: "surviving-row ratio 4"
1717| Received: "X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 (single-day ratio 4)."
1718| 
1719|  ❯ evidence/review/r12.test.ts:80:23
1720|      78|  const f=await get([...pre,bad(9),p(10,25),...post],record)
1721|      79|  expect(f.supportingEvidence.find(x=>x.formulaId==='SPLIT.ACTION_RECOR…
1722|      80|  expect(f.hypothesis).toContain('surviving-row ratio 4')
1723|        |                       ^
1724|      81| })
1725|      82| it('zero and gap',async()=>{
1726| 
1727| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯
1728| 
1729|  FAIL  evidence/review/r12.test.ts > zero and gap
1730|       Tests  635 passed (635)
1731| 
1732| exec
1733| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; head -12 evidence/review/r11.test.ts; grep -nE 'expectedPostClose|preMedianClose|postMedianClose' src/core/evidence.ts; sed -n '245,278p' tests/unit/fix9*; grep -E 'Tests ' /tmp/r12test; grep 'AA-0. .*exact' /tmp/r12fixtures2; grep -n 'it(' tests/unit/fix11*; sed -n '945,962p' src/core/split-audit.ts" in /home/hatch/workspace/p048-establishment-r12
1734|  succeeded in 0ms:
1735| import { describe, expect, it } from 'vitest';
1736| import Decimal from 'decimal.js';
1737| import { runAudit } from '../../src/core/audit';
1738| import { checkSplitEvent } from '../../src/core/split-audit';
1739| import {
1740|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
1741|   type DroppedRow, type PriceRow,
1742| } from '../../src/core/types';
1743| import { handleAuditRequest } from '../../src/worker/audit.worker';
1744| import type { WorkerResponse } from '../../src/worker/protocol';
1745| 
1746| const CONFIG: AuditConfig = {
1747| 123:  const expected = check.expectedPostClose !== undefined
1748| 124:    ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
1749|   it('discloses reliance when only a usable multi-row subtotal can be presented', () => {
1750|     const prices = corePrices().map((row) => ({ ...row, currency: undefined }));
1751|     const actions = [
1752|       action('cash_dividend', 1, 2, undefined), action('cash_dividend', 2, 3, undefined),
1753|       { ...action('cash_dividend', 0, 4, undefined), cashAmount: undefined },
1754|     ];
1755|     const [check] = checkDistributionEvents(prices, actions, CONFIG);
1756|     expect(check!.interpretations.every(({ distributionAmount }) => distributionAmount === undefined)).toBe(true);
1757|     expect(check!.categoryPresentations.cashDividend).toBe('unknown (usable subtotal 3)');
1758|     expect(coreReport({ prices, actions }).limitations.join(' ')).toContain(currencyAssumption);
1759|   });
1760| 
1761|   it('omits the split assumption when a dropped currency conflict gates an otherwise undeclared window', () => {
1762|     const report = coreReport({
1763|       prices: mergedPrices('EUR').map((row) => ({ ...row, currency: undefined })),
1764|       droppedPrices: [{
1765|         role: 'prices', file: 'prices:prices.csv', row: 9, code: 'CURRENCY_CONFLICT',
1766|         symbol: 'X', date: '2026-03-11', reliableSymbol: true, reliableDate: true, reliableActionType: false,
1767|       }],
1768|     });
1769|     const finding = splitFinding(report);
1770|     expect(finding.status).toBe('INDETERMINATE');
1771|     expect(finding.missingEvidence.join(' ')).not.toContain('assume a common currency basis');
1772|     expect(report.limitations.join(' ')).not.toContain(currencyAssumption);
1773|   });
1774| });
1775| 
1776| describe('fix9-2 F-03 currency-invariant zero cash amounts', () => {
1777|   it('subtracts an undeclared zero capital gain from EUR cash', () => {
1778|     const [check] = checkDistributionEvents(corePrices(), [
1779|       action('cash_dividend', 2, 2, 'EUR'), action('capital_gain_distribution', 0, 3, undefined),
1780|     ], CONFIG);
1781|     expect(check!.ordinaryComputable).toBe(true);
1782|     expect(check!.ordinaryAmount.toString()).toBe('2');
1783| ⎯⎯⎯⎯⎯⎯ Failed Tests 23 ⎯⎯⎯⎯⎯⎯⎯
1784|       Tests  23 failed | 612 passed (635)
1785| 57:  return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
1786| 67:  it('check-only zero pre-median (no jump anchor) never presents a ratio of 0', () => {
1787| 82:  it('zero post-median uses the same cannot-be-judged wording', () => {
1788| 96:  it('dates each of three legs separately and leaves the combined ratio undated', async () => {
1789| 116:  it('keeps the single-anchor move sentence byte-identical', async () => {
1790| 132:  it('a definite dropped row on the ex-date itself does not unprove the first trading day', async () => {
1791| 153:  it('SPLIT_ADJUSTED pre-only expected presentation also discloses', () => {
1792| 163:  it('post-only window presents no derived median and needs no disclosure', () => {
1793| 173:  it('declared-currency pre-only window needs no common-basis disclosure', () => {
1794| 185:  it('single anchor with a definite-only gap gets a spanning ratio explanation', async () => {
1795| 206:  it('single anchor without a gap emits no single-day ratio evidence', async () => {
1796|       nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
1797|     },
1798|     droppedPrices, droppedActions,
1799|   );
1800|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1801|   const gateRows = [...pre, ...interior, ...post];
1802|   const currencyEvidence = unprovenWindowCurrencyEvidence(
1803|     gateRows, 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN',
1804|     droppedCurrencyConflictRows(dropped),
1805|   );
1806|   const priceCurrencyBasisProven = currencyEvidence === undefined;
1807|   const commonCurrencyBasisAssumed = priceCurrencyBasisProven
1808|     && gateRows.every((row) => row.currency === undefined);
1809|   const anchorGap = (start: string, end: string) => {
1810|     const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
1811|     return {
1812|       definite: definite.sort((a, b) => compareText(a.date, b.date)),
1813|       possible,
1814| 
1815| exec
1816| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; sed -n '800,822p;920,941p' src/core/split-audit.ts; grep -n 'droppedPrices' src/core/audit.ts; grep -n 'AA-01' /tmp/r12fixtures2|head; cat vitest.config.ts|head -25; grep -n 'split.*atio\\|ratio.*split' tests/unit/repro-r11-astra*|tail -5" in /home/hatch/workspace/p048-establishment-r12
1817|  succeeded in 0ms:
1818| 
1819| function findAnchors(
1820|   rows: PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
1821| ): JumpAnchor[] {
1822|   const anchors: JumpAnchor[] = [];
1823|   for (let index = 1; index < rows.length; index += 1) {
1824|     const previous = rows[index - 1]!;
1825|     const current = rows[index]!;
1826|     if (previous.close.lte(0) || current.close.lte(0)) continue;
1827|     const singleDayRatio = previous.close.div(current.close);
1828|     // Anchor on an actual overnight jump; the window median below does the scoring.
1829|     if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
1830|     const record = actions
1831|       .filter(isValidSplitAction)
1832|       .filter((action) =>
1833|         action.symbol === current.symbol
1834|         && action.exDate > previous.date
1835|         && action.exDate <= current.date)
1836|       .sort((a, b) => a.sourceRow - b.sourceRow)[0];
1837|     anchors.push({ index, singleDayRatio, record });
1838|   }
1839|   return anchors;
1840| }
1841|   prevAnchorIndex: number | undefined,
1842|   nextAnchorIndex: number | undefined,
1843|   config: AuditConfig,
1844|   droppedPrices: readonly DroppedRow[] = [],
1845|   droppedActions: readonly DroppedRow[] = [],
1846|   actionsUnavailableCode?: string,
1847|   actionsNotProvided = false,
1848| ): SplitHypothesis | undefined {
1849|   const first = cluster[0]!;
1850|   const last = cluster[cluster.length - 1]!;
1851|   const previous = rows[first.index - 1]!;
1852|   const current = rows[first.index]!;
1853|   const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
1854|   const interior = rows.slice(first.index, last.index);
1855|   // Fix-2: dropped rows inside the hypothesis window downgrade like
1856|   // any split check (the no-record cap already keeps this at
1857|   // SUSPECTED or below, so the downgrade is recorded as evidence and
1858|   // missing input). Computed before the currency gate and the
1859|   // record-existence evidence: fix-4 K-02 five-tier wording needs
1860|   // the dropped action rows, and fix-9 F-01 puts certain
1861|   // currency-conflict price drops inside the gate set.
1862|   const dropped = affectingDroppedRows(
1863| 189:    input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
1864| 193:    input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
1865| 197:    input.prices, input.actions, config, input.droppedActions ?? [], input.droppedPrices ?? [],
1866| 206:        input.droppedPrices ?? [], unavailableFiles,
1867| 5:PASS AA-01 fixture.json id
1868| 6:PASS AA-01 fixture.json config complete
1869| 7:PASS AA-01 fixture.json expectedStatus in four states
1870| 8:PASS AA-01 fixture.json derivation present
1871| 9:PASS AA-01 expected.json == oracle (field for field)
1872| import { defineConfig } from 'vitest/config';
1873| 
1874| export default defineConfig({
1875|   test: {
1876|     include: ['tests/unit/**/*.test.ts'],
1877|     environment: 'node',
1878|   },
1879| });
1880| 
1881| exec
1882| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; sed -i 's/\\[p(7,0),p(8,0),p(9,100),bad(10),...post\\],record)/[p(7,0),p(8,0),p(9,100),bad(10),...post],record)/' evidence/review/r12.test.ts
1883| python3 - <<'PY'
1884| p='evidence/review/r12.test.ts'
1885| s=open(p).read().replace(\" const f=await get([p(7,0),p(8,0),p(9,100),bad(10),...post],record)\", \"\"\" const prices=[0,0,100,25,25,25].map((c,i)=>price('2026-03-'+String(i+7+Number(i>=3)).padStart(2,'0'),c,i+2,'EUR'))
1886|  const f=runAudit({prices,actions:[{...action('stock_split',undefined,2,'EUR'),splitNum:4n,splitDen:1n}],manifest:[],intraday:[],droppedPrices:[{role:'prices',file:'prices:prices.csv',row:8,code:'INVALID_NUMBER',symbol:'X',date:EVENT_DATE,reliableSymbol:true,reliableDate:true,reliableActionType:false}]},CONFIG,[],{createdAt:'T'}).findings.find(x=>x.category==='SPLIT')"'!
1887|  expect(f.status).toBe('"'INDETERMINATE')\"\"\")
1888| open(p,'w').write(s)
1889| PY
1890| cat >>evidence/review/r12.test.ts <<'EOF'
1891| it('unscored leg',async()=>{
1892|  const f=await get([...pre,p(9,100),p(10,110),...post])
1893|  expect(f.hypothesis).not.toContain('split-like ratio of 0.909')
1894| })
1895| EOF
1896| node_modules/.bin/vitest run --config evidence/review/vitest.r12.config.ts >/tmp/r12probe 2>&1; echo "'$?; head -17 /tmp/r12probe; node_modules/.bin/vitest run --config evidence/review/vitest.r11.config.ts |grep Tests; echo ${PIPESTATUS[0]}; node_modules/.bin/vitest run tests/unit/repro-r11* --reporter=verbose >/tmp/r12m; echo $?; grep -c '"'✓.*coordinator' /tmp/r12m; grep Tests /tmp/r12m; grep -nE 'CANDIDATE|FACTORS|candidateFactors' src/core/split-audit.ts" in /home/hatch/workspace/p048-establishment-r12
1897|  succeeded in 4369ms:
1898| 1
1899| 
1900|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r12
1901| 
1902| stdout | evidence/review/r12.test.ts > pre-ex gap
1903| SUSPECTED_ANOMALY X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 (single-day ratio 4).
1904| 
1905| stdout | evidence/review/r12.test.ts > single date distinguishes median from anchor
1906| SUSPECTED_ANOMALY X close moved by a split-like ratio of 4 on 2026-03-11 (candidate 4:1, window-median volume ratio 1) with no split action record. Dropped price data dated 2026-03-10 (prices:prices.csv:6) falls between the previous surviving row and 2026-03-11, so the first day of the move cannot be proven.
1907| 
1908| stdout | evidence/review/r12.test.ts > unscored leg
1909| SUSPECTED_ANOMALY X close moved by a split-like ratio of 0.9090909090909090909090909091 on 2026-03-10 and by a further split-like ratio of 4.4 on 2026-03-11, a combined window ratio of 4 (candidate 4:1, window-median volume ratio 1) with no split action record.
1910| 
1911|  ❯ evidence/review/r12.test.ts (13 tests | 3 failed) 148ms
1912|    × pre-ex gap 39ms
1913|    × single date distinguishes median from anchor 5ms
1914|    × unscored leg 4ms
1915| 
1916|       Tests  27 passed (27)
1917| 0
1918| 0
1919| 19
1920|       Tests  35 passed (35)
1921| 7:  CANDIDATE_SPLIT_RATIOS,
1922| 233:    ...CANDIDATE_SPLIT_RATIOS.map(({ num, den }) => splitFactor(num, den).ratio),
1923| 693: * log space. Exact ties keep the earlier entry of CANDIDATE_SPLIT_RATIOS.
1924| 697:  for (const { num, den } of CANDIDATE_SPLIT_RATIOS) {
1925| 708:  // CANDIDATE_SPLIT_RATIOS is frozen non-empty, so a selection always exists.
1926| 
1927| exec
1928| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; grep -A15 'const CANDIDATE_SPLIT' src/core/types.ts; grep -n 'commonCurrencyBasisAssumed' src/core/audit.ts; grep -n 'it(' evidence/review/r12.test.ts; grep -n 'conflict\\|off-date' tests/unit/fix9* |head; grep -n 'ratioOrUndefined' src/core/split-audit.ts|head; grep -n 'mergeNote\\|description =' src/core/{split-audit,evidence}.ts; tail -9 /tmp/r12probe" in /home/hatch/workspace/p048-establishment-r12
1929|  succeeded in 0ms:
1930| export const CANDIDATE_SPLIT_RATIOS: readonly { num: bigint; den: bigint }[] = [
1931|   { num: 2n, den: 1n },
1932|   { num: 3n, den: 1n },
1933|   { num: 4n, den: 1n },
1934|   { num: 5n, den: 1n },
1935|   { num: 10n, den: 1n },
1936|   { num: 20n, den: 1n },
1937|   { num: 1n, den: 2n },
1938|   { num: 1n, den: 3n },
1939|   { num: 1n, den: 4n },
1940|   { num: 1n, den: 5n },
1941|   { num: 1n, den: 10n },
1942|   { num: 1n, den: 20n },
1943| ];
1944| 
1945| export const REPORT_SCHEMA_VERSION = 'actionaudit.report/v1';
1946| 216:  if (splitHypotheses.some((check) => check.commonCurrencyBasisAssumed)
1947| 217:    || splitChecks.some((check) => check.commonCurrencyBasisAssumed)
1948| 218:    || distributionChecks.some((check) => check.commonCurrencyBasisAssumed)) {
1949| 60:  return runAudit(
1950| 77:it('pre-ex gap',async()=>{
1951| 82:it('zero and gap',async()=>{
1952| 84: const f=runAudit({prices,actions:[{...action('stock_split',undefined,2,'EUR'),splitNum:4n,splitDen:1n}],manifest:[],intraday:[],droppedPrices:[{role:'prices',file:'prices:prices.csv',row:8,code:'INVALID_NUMBER',symbol:'X',date:EVENT_DATE,reliableSymbol:true,reliableDate:true,reliableActionType:false}]},CONFIG,[],{createdAt:'T'}).findings.find(x=>x.category==='SPLIT')!
1953| 88:for(const multi of [false,true])for(const shape of [0,1,2,3])it('gap '+multi+' '+shape,async()=>{
1954| 103:it('single date distinguishes median from anchor',async()=>{
1955| 108:it('joint zero',()=>{
1956| 117:it('unscored leg',async()=>{
1957| 86:    // Worker validation drops declared currency conflicts before the split audit.
1958| 118:  it('gates a recorded split window when validation drops a conflicting post row', async () => {
1959| 257:  it('omits the split assumption when a dropped currency conflict gates an otherwise undeclared window', () => {
1960| 3:  decimalFromBigInt, decimalToString, logResidual, medianDecimal, ratioOrUndefined,
1961| 202:    const observedRatio = ratioOrUndefined(numerator, denominator);
1962| 868:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1963| 875:    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1964| 983:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1965| 1008:    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1966| src/core/split-audit.ts:1036:      const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
1967| src/core/split-audit.ts:1049:        explanation += possible.length > 0 ? `. Adjacent ${mergeNote}` : `; adjacent ${mergeNote}`;
1968| src/core/evidence.ts:173:      const description = index === 0 ? 'a split-like ratio' : 'a further split-like ratio';
1969| 
1970| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯
1971| 
1972| 
1973|  Test Files  1 failed (1)
1974|       Tests  3 failed | 10 passed (13)
1975|    Start at  09:50:28
1976|    Duration  554ms (tests 46%, transform 35%, import 18%, worker 2%)
1977| 
1978| 
1979| codex
1980| I reproduced a same-finding mismatch. A single-anchor hypothesis dates the window ratio of 4 to a day whose own evidence shows 4.24. The qualified zero-ratio case passed, including with a gap. I’ll finish checking the three-leg and currency-conflict paths.
1981| exec
1982| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; cat >>evidence/review/r12.test.ts <<'EOF'
1983| it('three dates and leg observations',async()=>{
1984|  const f=await get([...pre,p(9,100),p(10,50),p(11,25),p(12,10),p(13,10),p(14,10),p(15,10)])
1985|  const legs=f.supportingEvidence.filter(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))
1986|  expect(legs.map(x=>x.observed)).toEqual(['2','2','2.5'])
1987|  legs.forEach((l,i)=>{
1988|  expect(l.explanation).toContain('into 2026-03-'+(10+i))
1989|  expect(f.hypothesis).toContain('ratio of '+l.observed+' on 2026-03-'+(10+i))
1990|  })
1991|  expect(f.hypothesis).toContain('combined window ratio of 10 (')
1992| })
1993| it('conflict first gap gates both legs',async()=>{
1994|  const f=await get([...pre,p(9,100),p(10,60).replace('EUR','USD'),p(11,50),...post.slice(1)])
1995|  expect(f.eventDate).toBe(EVENT_DATE)
1996|  expect(f.status).toBe('INDETERMINATE')
1997|  expect(f.hypothesis).toContain('cannot be judged')
1998|  expect(f.supportingEvidence.some(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))).toBe(false)
1999| })
2000| EOF
2001| node_modules/.bin/vitest run --config evidence/review/vitest.r12.config.ts >/tmp/r12probe 2>&1; echo "'$?; sed -n '"'12,25p' /tmp/r12probe; grep -n 'const CANDIDATE_SPLIT' src/core/types.ts; grep -n 'it(' tests/unit/repro-r11-astra* | tail -4; git status --short; grep -n 'expectedStatus\\|exact' tests/unit/*fixture* |head" in /home/hatch/workspace/p048-establishment-r12
2002|  succeeded in 1074ms:
2003| 1
2004| 
2005|  ❯ evidence/review/r12.test.ts (15 tests | 3 failed) 186ms
2006|    × pre-ex gap 33ms
2007|    × single date distinguishes median from anchor 37ms
2008|    × unscored leg 7ms
2009| 
2010| ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
2011| 
2012|  FAIL  evidence/review/r12.test.ts > pre-ex gap
2013| AssertionError: expected 'X declares a 4:1 split ex-date 2026-0…' to contain 'surviving-row ratio 4'
2014| 
2015| Expected: "surviving-row ratio 4"
2016| Received: "X declares a 4:1 split ex-date 2026-03-10; the window-median close ratio is 4 (single-day ratio 4)."
2017| 
2018| 119:export const CANDIDATE_SPLIT_RATIOS: readonly { num: bigint; den: bigint }[] = [
2019| 156:it('D without multiplier and endpoint scope',()=>{
2020| 162:it('pre-only expected median discloses basis',()=>{
2021| 169:it('combined move is not dated to first leg',()=>{
2022| 170: const f=finding(audit([],[]),'SPLIT',day(11))
2023| ?? evidence/review/astra_output_round12.txt
2024| ?? evidence/review/astra_prompt_round12.md
2025| ?? evidence/review/r12.test.ts
2026| ?? evidence/review/vitest.r12.config.ts
2027| 59:// exactly the same 1000 cases.
2028| 
2029| exec
2030| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; grep -n 'Tests ' /tmp/r12probe; grep -n 'AA-0\\|exact conclusion' tests/unit/*test.ts|grep 'exact\\|AA-08'|head; grep -n 'expected.json == oracle' /tmp/r12fixtures2; grep -nE 'expectedPostClose|preMedianClose|postMedianClose' src/core/split-audit.ts|head -20; grep -n 'split-like\\|anchor' src/core/split-audit.ts|tail -10; grep -n 'it(' tests/unit/repro-r11-astra*|head -10" in /home/hatch/workspace/p048-establishment-r12
2031|  succeeded in 0ms:
2032| 18:⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
2033| 70:      Tests  3 failed | 12 passed (15)
2034| tests/unit/audit.test.ts:18:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
2035| tests/unit/audit.test.ts:83:  'AA-08': ['SESSION:INDETERMINATE'],
2036| tests/unit/audit.test.ts:144:  it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
2037| tests/unit/audit.test.ts:145:    const report = await runFixture('AA-08');
2038| tests/unit/export-render.test.ts:232:  it('renders the AA-05 findings with the exact header and traceable evidence', async () => {
2039| tests/unit/oracle-parity.test.ts:15:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
2040| tests/unit/session-audit.test.ts:141:  it('AA-08: an unknown session label blocks any verified conclusion', () => {
2041| tests/unit/session-audit.test.ts:142:    const fixture = loadFixture('AA-08');
2042| 9:PASS AA-01 expected.json == oracle (field for field)
2043| 14:PASS AA-02 expected.json == oracle (field for field)
2044| 19:PASS AA-03 expected.json == oracle (field for field)
2045| 24:PASS AA-04 expected.json == oracle (field for field)
2046| 29:PASS AA-05 expected.json == oracle (field for field)
2047| 34:PASS AA-06 expected.json == oracle (field for field)
2048| 39:PASS AA-07 expected.json == oracle (field for field)
2049| 44:PASS AA-08 expected.json == oracle (field for field)
2050| 106:  preMedianClose?: Decimal;
2051| 107:  postMedianClose?: Decimal;
2052| 114:  expectedPostClose?: Decimal;
2053| 501:  const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
2054| 502:  const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
2055| 505:  const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
2056| 507:    ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
2057| 513:  let expectedPostClose: Decimal | undefined;
2058| 514:  if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
2059| 515:  if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
2060| 516:  const commonCurrencyBasisAssumed = preMedianClose !== undefined
2061| 517:    && (postMedianClose !== undefined || expectedPostClose !== undefined)
2062| 602:  if (preMedianClose?.isZero()) {
2063| 605:  if (postMedianClose?.isZero()) {
2064| 619:    preMedianClose, postMedianClose, preMedianVolume, postMedianVolume,
2065| 620:    price, priceCurrencyBasisProven, commonCurrencyBasisAssumed, volume, expectedPostClose,
2066| 865:  const preMedianClose = medianDecimal(pre.map((row) => row.close));
2067| 866:  const postMedianClose = medianDecimal(post.map((row) => row.close));
2068| 867:  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
2069| 868:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
2070| 1366:    for (let position = 0; position < anchors.length; position += 1) {
2071| 1367:      const anchor = anchors[position]!;
2072| 1368:      if (anchor.record !== undefined) {
2073| 1369:        flushCluster(anchor.index);
2074| 1372:          anchor,
2075| 1373:          position > 0 ? anchors[position - 1]!.index : undefined,
2076| 1374:          position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
2077| 1384:      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
2078| 1385:        flushCluster(anchor.index);
2079| 1387:      cluster.push(anchor);
2080| 65:  return runAudit({ prices, actions, intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
2081| 104:function audit(actions:CorporateAction[],drops:DroppedRow[]){
2082| 105: return runAudit({prices:rows,actions,droppedPrices:drops,intraday:[],manifest:[]},CONFIG,[],{createdAt:'2026-01-01T00:00:00Z'})
2083| 108:it('zero pre evidence agrees',()=>{
2084| 114:it('recorded gap avoids single-day claim',()=>{
2085| 115: const f=finding(audit([splitRecord],mixed),'SPLIT')
2086| 119:it('mixed merged gap explains possible too',()=>{
2087| 120: const f=finding(audit([],mixed),'SPLIT',day(11))
2088| 125:it('mixed gap deterministic',()=>{
2089| 126: for(const a of [[],[splitRecord]])expect(serializeReport(audit(a,mixed))).toBe(serializeReport(audit(a,mixed)))
2090| 
2091| codex
2092| # ActionAudit — T013 Round 12 targeted re-review
2093| 
2094| **Overall verdict: NO-GO for T014 release freeze.**
2095| 
2096| Reviewed commit `1b09a5f` on `p048-r12`. The original R11 reproductions are green, but three additional local behavioral tests expose residual evidence-quality defects.
2097| 
2098| | Severity | Count |
2099| |---|---:|
2100| | P0 | 0 |
2101| | P1 | 1 |
2102| | P2 | 1 |
2103| | P3 | 1 |
2104| 
2105| All product source files remain unchanged. New probes are under `evidence/review/`.
2106| 
2107| The original `PROJECT_BOOK.md` is absent from this worktree. Specification references below follow the section mappings established in the preceding review reports.
2108| 
2109| ## 1. Per-item verdicts
2110| 
2111| File abbreviations used below:
2112| 
2113| - **S** = `src/core/split-audit.ts`
2114| - **E** = `src/core/evidence.ts`
2115| - **D** = `src/core/distribution-audit.ts`
2116| - **R** = `tests/unit/repro-r11-coordinator.test.ts`
2117| - **F** = `tests/unit/fix11-regressions.test.ts`
2118| - **P** = `evidence/review/r12.test.ts`
2119| 
2120| | ID | Verdict | Code evidence | Regression test location |
2121| |---|---|---|---|
2122| | D-01 | **FIXED** | E:103–111, 115–126; S:505–507, 602–607 | R:101 `D-cand-2 zero pre-median`; F:67 `check-only zero pre-median`; F:82 `zero post-median`; P:82 `zero and gap` |
2123| | D-02 | **FIXED** | E:170–181; S:1291–1297 | R:123 `D-cand-3 (Astra D-02) merged hypothesis does not date the combined ratio to the first leg`; F:96 `dates each of three legs separately and leaves the combined ratio undated` |
2124| | D-03 | **FIXED** | S:513–518; E:123–126; `src/core/audit.ts:216–218` | R:140 `D-cand-4 (Astra D-03) pre-only expected median presentation discloses the basis assumption`; F:153,163,173 |
2125| | D-04 | **FIXED** | D:154–166,180–182,519,610 | R:154 `D-cand-5 (Astra D-04) ordinary conflict reason does not name a zero-amount row` |
2126| | D-05 | **PARTIALLY_FIXED** | E:93–106; S:880–885 | R:168 `D-cand-6 (Astra D-05) recorded hypothesis does not call a gap-spanning ratio single-day`; P:77 `pre-ex gap` fails |
2127| | D-06 | **FIXED** | S:1027–1061 | R:183 `D-cand-7 (Astra D-06) mixed merged gap explanation mentions possible rows too`; F:185,206; P:88 gap matrix |
2128| | D-07 | **FIXED** | S:328–345,521–533 | R:92 `D-cand-1 ACTION_RECORD does not claim the first trading day is unprovable when a surviving row sits on the ex-date`; F:132 `a definite dropped row on the ex-date itself does not unprove the first trading day` |
2129| | E-04 | **FIXED** | D:154–166,180–182,519,610,924–926,1143–1146 | R:301 `C7 E-04 conflict naming covers endpoint price rows and amount rows; zero row not named`; P:108 `joint zero` |
2130| | F-04 | **FIXED** | S:501–518,900,956–957; `src/core/audit.ts:216–218` | R:273 `C5 E-03 joint all-undeclared with one presenting event discloses the assumption`; R:287 `C6`; F:153,163,173 |
2131| | K-03 | **PARTIALLY_FIXED** | E:170–181; S:809–811,983–1002,1035–1059 | P:103 `single date distinguishes median from anchor`; P:117 `unscored leg`; P:77 `pre-ex gap` |
2132| 
2133| **Summary:** 8 FIXED, 2 PARTIALLY_FIXED, 0 NOT_FIXED.
2134| 
2135| D-02 retains FIXED because its original multi-leg combined-ratio dating defect is corrected. C-01 concerns the independent single-anchor presentation channel. D-05 remains partial because the recorded-split hypothesis still directly describes a gap-spanning ratio as single-day in another placement of the gap.
2136| 
2137| ## 2. D-01 presentation ruling
2138| 
2139| **The qualified numeric presentation is sufficient. Withholding the arithmetic zero is not required.**
2140| 
2141| The relevant distinction is between the arithmetic quotient and its usability as evidence of a split factor.
2142| 
2143| | Path | Result | Evidence |
2144| |---|---|---|
2145| | Recorded hypothesis, zero pre-median | PASS | E:103–111 presents zero and explicitly disqualifies factor inference. |
2146| | Missing evidence | PASS | S:602–607 describes the zero median as unusable and the ratio as unjudgeable. |
2147| | Check-only finding | PASS | E:115–126 renders an unavailable observed ratio when the check has none. F:67 verifies this path. |
2148| | Zero post-median | PASS | S:506–507,602–607 and F:82 preserve the symmetric conservative treatment. |
2149| | Zero pre-median plus gap | PASS | E:93–111 and P:82–87 verify the surviving-row label and explicit qualification together. |
2150| 
2151| The zero-pre-median case can legitimately present the arithmetic result \(0/25=0\) while declining to infer a split factor. The revised missing-evidence sentence makes no competing claim that the arithmetic operation itself is impossible.
2152| 
2153| The new combined probe also verifies that this outcome retains `INDETERMINATE`.
2154| 
2155| **Ruling on FIX11_REPORT §5.1:** accepted. The implementation satisfies the self-consistency requirement of R11 §6.1 option 1.
2156| 
2157| ## 3. Same-finding self-consistency checks
2158| 
2159| ### 3.1 Per-leg dating — FAIL
2160| 
2161| The multi-anchor correction works as intended.
2162| 
2163| - E:170–181 generates individual dated leg descriptions and an undated combined window ratio.
2164| - S:1291–1297 supplies each leg's actual anchor ratio and date.
2165| - S:976 retains the first-leg event-date rule for dropped currency-conflict observations.
2166| - S:897 supplies a single leg for recorded hypotheses.
2167| - S:1027–1061 emits the corresponding per-anchor observations.
2168| 
2169| Two-leg and three-leg controls pass. The new three-leg probe verifies ratios 2, 2 and 2.5 against the individual evidence dates and the combined window ratio of 10.
2170| 
2171| The conflict-dropped-row probe also passes. The event date follows the existing rule, while the currency gate suppresses numerical leg claims.
2172| 
2173| The unchanged single-anchor sentence still uses the window median as a dated movement. When the actual surviving-row ratio differs from that median, the newly emitted evidence exposes a contradiction. See **C-01**.
2174| 
2175| The individual multi-anchor descriptions additionally characterize every leg as split-like without establishing that property for each leg. See **C-02**.
2176| 
2177| ### 3.2 Empty-interval guard — PASS
2178| 
2179| S:331 returns empty definite and possible sets when `end <= start`. This occurs before unreliable-date rows can enter the possible set.
2180| 
2181| S:524–533 consequently distinguishes:
2182| 
2183| - A surviving row exactly on the ex-date, which establishes the first trading day.
2184| - A surviving row after the ex-date with intervening dropped observations, which may leave the first trading day unprovable.
2185| 
2186| The equal-date tests pass for both possible and definite dropped rows. The inverted-boundary case is covered directly by the same guard.
2187| 
2188| S:420 and the surrounding dropped-row evidence construction preserve the dropped-input disclosures. F:132 verifies the `INVALID_NUMBER` disclosure remains present.
2189| 
2190| ### 3.3 Expected post-median disclosure — PASS
2191| 
2192| S:513–518 covers a pre-median whenever either the post-median or the expected post-close is available, provided all window currencies are undeclared.
2193| 
2194| | Scenario | Expected disclosure | Result |
2195| |---|---:|---|
2196| | UNADJUSTED pre-only | Yes | PASS |
2197| | SPLIT_ADJUSTED pre-only | Yes | PASS |
2198| | Post-only, no derived presentation | No | PASS |
2199| | Declared-currency pre-only | No | PASS |
2200| | Both medians, all undeclared | Yes | PASS |
2201| | Currency-unproven window | No unsupported numerical presentation | PASS |
2202| 
2203| E:123–126 presents the expected value. S:900 propagates the check-level assumption into recorded hypotheses. S:956–957 covers the no-record hypothesis window. `src/core/audit.ts:216–218` aggregates reliance into report limitations.
2204| 
2205| No additional uncovered derived-median presentation was identified.
2206| 
2207| ### 3.4 Conflict naming and zero rows — PASS
2208| 
2209| D:154–156 defines participation using zero **cash amounts**. A price row with a zero close remains a participating endpoint price row.
2210| 
2211| D:180–182 now applies that predicate consistently to both callers:
2212| 
2213| - D:519 supplies the main conflict and joint-interval sentences.
2214| - D:610 supplies the ordinary-amount conflict reason.
2215| 
2216| D:924–926 and D:1143–1146 consume the filtered conflict identities.
2217| 
2218| The new joint probe verifies that a USD endpoint with zero close remains named, while a declared zero GBP cash row is excluded from the conflict attribution.
2219| 
2220| D:186–197 preserves undeclared amounts in the underlying breakdown. A descriptive breakdown that includes an undeclared zero does not itself attribute the conflict to that row.
2221| 
2222| ### 3.5 Mixed-gap evidence — PASS, with a separate recorded-path defect
2223| 
2224| S:1027–1061 correctly constructs the evidence for each no-record anchor.
2225| 
2226| | Gap shape | Single anchor | Multiple anchors |
2227| |---|---|---|
2228| | None | PASS, no extra anchor evidence | PASS |
2229| | Definite only | PASS | PASS |
2230| | Possible only | PASS | PASS |
2231| | Definite and possible | PASS | PASS |
2232| 
2233| The eight new matrix cases verify observed ratios, definite and possible wording, relevant gap row references, and deterministic serialization.
2234| 
2235| The currency-unproven control confirms that the numerical evidence remains suppressed.
2236| 
2237| The recorded-hypothesis path uses a different interval for determining its label. That residual issue is **C-03**.
2238| 
2239| ### 3.6 Mutually exclusive evidence scan — FAIL
2240| 
2241| | Evidence relationship | Result |
2242| |---|---|
2243| | Zero arithmetic ratio versus inability to judge a split factor | PASS |
2244| | Multi-leg dates versus combined window ratio | PASS |
2245| | Single-anchor dated movement versus surviving-row ratio | **FAIL — C-01** |
2246| | First-day assertion versus dropped-row evidence | PASS |
2247| | Presented distribution amount versus unknown-amount limitations | PASS in reviewed controls |
2248| | Presented derived values versus assumption disclosure | PASS |
2249| | Recorded single-day wording versus intervening dropped row | **FAIL — C-03** |
2250| 
2251| C-02 is a further provability overstatement, even where the numerical values themselves agree.
2252| 
2253| ### 3.7 Conclusion conservativeness — PASS
2254| 
2255| No fix-11 product change introduces a stronger conclusion path.
2256| 
2257| The product diff is confined to evidence construction, gap selection, currency attribution, and disclosure predicates. Candidate selection, confirmation thresholds and the underlying status decision machinery remain unchanged.
2258| 
2259| The three reproduced findings all retain `SUSPECTED_ANOMALY`. The zero-median and currency-unproven probes retain `INDETERMINATE`.
2260| 
2261| No incorrect `CONFIRMED` or `CONSISTENT` was observed.
2262| 
2263| ## 4. Regression spot checks
2264| 
2265| ### 4.1 Gates and fixtures
2266| 
2267| | Gate | Result | Exit |
2268| |---|---|---:|
2269| | `npm run typecheck` | PASS | 0 |
2270| | `npm run verify:fixtures` | PASS, AA-01 through AA-08 | 0 |
2271| | `npm run test` | PASS, 55 files / 635 tests | 0 |
2272| | Migrated R11 unit files | PASS, 35/35 | 0 |
2273| | Original Astra R11 config | PASS, 27/27 | 0 |
2274| | New R12 probes | 12 passed / 3 failed | 1 |
2275| 
2276| The initial sandboxed fixture and unit runs encountered Python oracle `EPERM`. Those runs exited 1, with eight fixture oracle failures and 23 unit failures respectively. The approved local reruns completed successfully.
2277| 
2278| All eight fixture expected JSON files matched the oracle field for field. The exact conclusion-set assertions in `tests/unit/audit.test.ts:18,74–83` passed. No fixture expectations changed in the reviewed diff.
2279| 
2280| ### 4.2 R11 migration integrity
2281| 
2282| | Migration | Verification |
2283| |---|---|
2284| | Coordinator | `cmp` confirms byte-identical migration. All 19 tests pass. |
2285| | Astra | Exactly one changed line, line 153, adding `!` to `endpoints[0]` and `endpoints[1]`. No runtime assertion changes. |
2286| 
2287| The migrated Astra file contains 16 tests. Its original `evidence/review/vitest.r11.config.ts` additionally includes the 11 R10 coordinator tests, producing the requested 27-test run.
2288| 
2289| The reported counts reconcile correctly.
2290| 
2291| ### 4.3 Deterministic serialization
2292| 
2293| **PASS.**
2294| 
2295| - `tests/unit/repro-r11-astra.test.ts:125–126` compares serialized fixed-time reports for recorded and no-record mixed gaps.
2296| - R:378–383 compares repeated worker reports after normalizing the creation timestamp.
2297| - P:88–102 repeats serialization across all eight new gap configurations with a fixed timestamp.
2298| 
2299| S:959–962 sorts definite gap rows by date. S:1032–1033 assembles the definite and possible groups consistently. S:1291–1297 preserves cluster ordering for legs.
2300| 
2301| No ordering or serialization difference was observed.
2302| 
2303| ### 4.4 Performance gate proving power
2304| 
2305| **PASS by inspection.** The performance specifications were unchanged in `git diff 280b90b..1b09a5f --stat`.
2306| 
2307| `tests/privacy/perf.spec.ts` retains the following checks.
2308| 
2309| | Assertion | Location |
2310| |---|---|
2311| | Audit reaches the timeline, with no error box | 61–65 |
2312| | Exact manifest row counts | 66–70 |
2313| | Visible planted split finding | 71–73 |
2314| | Three timed attempts | 84–89 |
2315| | Minimum elapsed time within limit | 90–96 |
2316| | 50,000 daily rows within 5,000 ms | 99–108 |
2317| | 2,500 price rows and 250,000 intraday rows within 8,000 ms | 113–125 |
2318| 
2319| The previously noted limitation remains. The planted-anomaly assertion establishes visibility of a split finding without matching the planted event's exact identity or status.
2320| 
2321| I inspected the performance gate and its diff. I did not rerun the browser performance suite.
2322| 
2323| ### 4.5 FIX11_REPORT §4 assertion rewrite
2324| 
2325| **PASS.**
2326| 
2327| The `tests/unit/fix10-regressions.test.ts:316–332` diff contains one changed zero-median sentence assertion and an additional qualification assertion.
2328| 
2329| It continues to pin:
2330| 
2331| - The zero side, pre or post.
2332| - The inability to judge the price ratio.
2333| - The `INDETERMINATE` conclusion.
2334| - The common-basis disclosure behavior.
2335| - The arithmetic zero presentation for the pre-zero case.
2336| 
2337| It now additionally requires the unusable-price-observation wording. The rewrite strengthens coverage of the revised contract.
2338| 
2339| ## 5. New findings
2340| 
2341| ### C-01 — P1 — Single-anchor hypothesis dates a window median as the actual movement
2342| 
2343| **Locations:** E:170–181; S:983–986,1027–1059.
2344| 
2345| **Trigger:** A no-record, single-anchor gap where the previous surviving close differs from the pre-window median.
2346| 
2347| The local reproduction uses:
2348| 
2349| | Observation | Close |
2350| |---|---:|
2351| | March 6–8 | 100 |
2352| | March 9 | 106 |
2353| | March 10 | Invalid price row, dropped |
2354| | March 11–14 | 25 |
2355| 
2356| The window-median ratio is \(100/25=4\). The actual surviving-row ratio is \(106/25=4.24\).
2357| 
2358| **Observed behavior**
2359| 
2360| The hypothesis states:
2361| 
2362| > X close moved by a split-like ratio of 4 on 2026-03-11
2363| 
2364| The same finding's `SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO` evidence gives `observed = 4.24`.
2365| 
2366| The gap explanation correctly identifies the previous surviving observation. The dated numerical claim disagrees with that observation.
2367| 
2368| **Expected behavior**
2369| 
2370| Under PROJECT_BOOK §§6.2 and 7.4 and the K-03 evidence-provability contract, the dated movement should use the actual anchor ratio. The median-derived ratio should be identified separately as a window result.
2371| 
2372| The existing byte-identical single-anchor wording remains appropriate when the two values coincide.
2373| 
2374| **Local reproduction:** `evidence/review/r12.test.ts:103`, `single date distinguishes median from anchor`.
2375| 
2376| **Result:** FAIL. Conclusion remains `SUSPECTED_ANOMALY`.
2377| 
2378| **Release impact:** Blocking P1.
2379| 
2380| ### C-02 — P2 — Individual merged legs are characterized as split-like without individual qualification
2381| 
2382| **Locations:** E:171–178; S:809–811,983–1002,1036; `src/core/types.ts:119–132`.
2383| 
2384| **Trigger:** A merged candidate whose combined window matches a supported factor while an individual anchor is an ordinary intervening price movement.
2385| 
2386| The probe uses a stable pre-window of 100, followed by 110 and then 25.
2387| 
2388| **Observed behavior**
2389| 
2390| The hypothesis describes:
2391| 
2392| > a split-like ratio of 0.9090909090909090909090909091 on 2026-03-10 and by a further split-like ratio of 4.4 on 2026-03-11
2393| 
2394| The combined ratio is 4. The first ratio is substantially closer to 1 than to any configured split candidate.
2395| 
2396| S:809–811 only establishes that a movement exceeds the no-jump tolerance. S:983–1002 evaluates the window and combined jump. Neither establishes that each individual leg independently qualifies as split-like.
2397| 
2398| **Expected behavior**
2399| 
2400| Under PROJECT_BOOK §§6.2 and 7.4, use neutral language for the individual observed close ratios unless each leg independently satisfies the relevant split-like criteria. Reserve the candidate assessment for the scope actually evaluated.
2401| 
2402| **Local reproduction:** `evidence/review/r12.test.ts:117`, `unscored leg`.
2403| 
2404| **Result:** FAIL. Conclusion remains `SUSPECTED_ANOMALY`.
2405| 
2406| **Severity rationale:** The numerical observations are correct. Their individual characterization exceeds the evidence established by the algorithm.
2407| 
2408| ### C-03 — P3 — Recorded ratio still called single-day when the dropped observation precedes the ex-date
2409| 
2410| **Locations:** S:880–885; E:93–106.
2411| 
2412| **Trigger:** A surviving price exactly on the ex-date, with a dropped price between the previous surviving row and that ex-date.
2413| 
2414| | Observation | Close |
2415| |---|---:|
2416| | March 6–8 | 100 |
2417| | March 9 | Invalid price row, dropped |
2418| | March 10 | 25, recorded 4:1 split ex-date |
2419| | March 11–14 | 25 |
2420| 
2421| **Observed behavior**
2422| 
2423| The recorded hypothesis states:
2424| 
2425| > the window-median close ratio is 4 (single-day ratio 4).
2426| 
2427| The first trading-day assertion correctly identifies March 10.
2428| 
2429| However, the anchor ratio uses March 8 and March 10. The dropped March 9 row lies within that measurement interval.
2430| 
2431| S:884 checks the interval starting at `record.exDate`. Since the current row is exactly on the ex-date, the new empty-interval guard returns no gap. E:93 consequently chooses the single-day label.
2432| 
2433| **Expected behavior**
2434| 
2435| Under PROJECT_BOOK §7.4 and the R11 E-07/D-05 wording contract, determine the recorded ratio label from the interval between its two surviving endpoint rows.
2436| 
2437| The first-trading-day decision should retain its existing ex-date-based interval. These two assertions concern different intervals.
2438| 
2439| **Local reproduction:** `evidence/review/r12.test.ts:77`, `pre-ex gap`.
2440| 
2441| **Result:** FAIL. The first-day assertion passes, and the conclusion remains `SUSPECTED_ANOMALY`.
2442| 
2443| ## 6. Overall release verdict
2444| 
2445| | Decision | Result |
2446| |---|---|
2447| | Original R11 regressions | All green |
2448| | Per-item verdicts | 8 fixed, 2 partially fixed |
2449| | New P0 | 0 |
2450| | New P1 | 1 |
2451| | New P2 | 1 |
2452| | New P3 | 1 |
2453| | T014 release freeze | **NO-GO** |
2454| 
2455| C-01 independently prevents satisfying the P0/P1 zero requirement. C-02 and C-03 should be addressed alongside it.
2456| 
2457| The recommended correction is to keep the window statistic, anchor observation, and first-trading-day interval distinct throughout evidence construction.
2458| 
2459| ### Reproduction artifacts
2460| 
2461| - [Round 12 behavioral probes](evidence/review/r12.test.ts)
2462| - [Round 12 Vitest configuration](evidence/review/vitest.r12.config.ts)
2463| 
2464| Run locally with:
2465| 
2466| ```bash
2467| node_modules/.bin/vitest run \
2468|   --config evidence/review/vitest.r12.config.ts
2469| ```
2470| 
2471| Current reproducible result: **15 tests, 12 passed, 3 failed, exit 1**. The three failures correspond to C-01, C-02 and C-03.
2472| tokens used
2473| 65,197
2474| # ActionAudit — T013 Round 12 targeted re-review
2475| 
2476| **Overall verdict: NO-GO for T014 release freeze.**
2477| 
2478| Reviewed commit `1b09a5f` on `p048-r12`. The original R11 reproductions are green, but three additional local behavioral tests expose residual evidence-quality defects.
2479| 
2480| | Severity | Count |
2481| |---|---:|
2482| | P0 | 0 |
2483| | P1 | 1 |
2484| | P2 | 1 |
2485| | P3 | 1 |
2486| 
2487| All product source files remain unchanged. New probes are under `evidence/review/`.
2488| 
2489| The original `PROJECT_BOOK.md` is absent from this worktree. Specification references below follow the section mappings established in the preceding review reports.
2490| 
2491| ## 1. Per-item verdicts
2492| 
2493| File abbreviations used below:
2494| 
2495| - **S** = `src/core/split-audit.ts`
2496| - **E** = `src/core/evidence.ts`
2497| - **D** = `src/core/distribution-audit.ts`
2498| - **R** = `tests/unit/repro-r11-coordinator.test.ts`
2499| - **F** = `tests/unit/fix11-regressions.test.ts`
2500| - **P** = `evidence/review/r12.test.ts`
2501| 
2502| | ID | Verdict | Code evidence | Regression test location |
2503| |---|---|---|---|
2504| | D-01 | **FIXED** | E:103–111, 115–126; S:505–507, 602–607 | R:101 `D-cand-2 zero pre-median`; F:67 `check-only zero pre-median`; F:82 `zero post-median`; P:82 `zero and gap` |
2505| | D-02 | **FIXED** | E:170–181; S:1291–1297 | R:123 `D-cand-3 (Astra D-02) merged hypothesis does not date the combined ratio to the first leg`; F:96 `dates each of three legs separately and leaves the combined ratio undated` |
2506| | D-03 | **FIXED** | S:513–518; E:123–126; `src/core/audit.ts:216–218` | R:140 `D-cand-4 (Astra D-03) pre-only expected median presentation discloses the basis assumption`; F:153,163,173 |
2507| | D-04 | **FIXED** | D:154–166,180–182,519,610 | R:154 `D-cand-5 (Astra D-04) ordinary conflict reason does not name a zero-amount row` |
2508| | D-05 | **PARTIALLY_FIXED** | E:93–106; S:880–885 | R:168 `D-cand-6 (Astra D-05) recorded hypothesis does not call a gap-spanning ratio single-day`; P:77 `pre-ex gap` fails |
2509| | D-06 | **FIXED** | S:1027–1061 | R:183 `D-cand-7 (Astra D-06) mixed merged gap explanation mentions possible rows too`; F:185,206; P:88 gap matrix |
2510| | D-07 | **FIXED** | S:328–345,521–533 | R:92 `D-cand-1 ACTION_RECORD does not claim the first trading day is unprovable when a surviving row sits on the ex-date`; F:132 `a definite dropped row on the ex-date itself does not unprove the first trading day` |
2511| | E-04 | **FIXED** | D:154–166,180–182,519,610,924–926,1143–1146 | R:301 `C7 E-04 conflict naming covers endpoint price rows and amount rows; zero row not named`; P:108 `joint zero` |
2512| | F-04 | **FIXED** | S:501–518,900,956–957; `src/core/audit.ts:216–218` | R:273 `C5 E-03 joint all-undeclared with one presenting event discloses the assumption`; R:287 `C6`; F:153,163,173 |
2513| | K-03 | **PARTIALLY_FIXED** | E:170–181; S:809–811,983–1002,1035–1059 | P:103 `single date distinguishes median from anchor`; P:117 `unscored leg`; P:77 `pre-ex gap` |
2514| 
2515| **Summary:** 8 FIXED, 2 PARTIALLY_FIXED, 0 NOT_FIXED.
2516| 
2517| D-02 retains FIXED because its original multi-leg combined-ratio dating defect is corrected. C-01 concerns the independent single-anchor presentation channel. D-05 remains partial because the recorded-split hypothesis still directly describes a gap-spanning ratio as single-day in another placement of the gap.
2518| 
2519| ## 2. D-01 presentation ruling
2520| 
2521| **The qualified numeric presentation is sufficient. Withholding the arithmetic zero is not required.**
2522| 
2523| The relevant distinction is between the arithmetic quotient and its usability as evidence of a split factor.
2524| 
2525| | Path | Result | Evidence |
2526| |---|---|---|
2527| | Recorded hypothesis, zero pre-median | PASS | E:103–111 presents zero and explicitly disqualifies factor inference. |
2528| | Missing evidence | PASS | S:602–607 describes the zero median as unusable and the ratio as unjudgeable. |
2529| | Check-only finding | PASS | E:115–126 renders an unavailable observed ratio when the check has none. F:67 verifies this path. |
2530| | Zero post-median | PASS | S:506–507,602–607 and F:82 preserve the symmetric conservative treatment. |
2531| | Zero pre-median plus gap | PASS | E:93–111 and P:82–87 verify the surviving-row label and explicit qualification together. |
2532| 
2533| The zero-pre-median case can legitimately present the arithmetic result \(0/25=0\) while declining to infer a split factor. The revised missing-evidence sentence makes no competing claim that the arithmetic operation itself is impossible.
2534| 
2535| The new combined probe also verifies that this outcome retains `INDETERMINATE`.
2536| 
2537| **Ruling on FIX11_REPORT §5.1:** accepted. The implementation satisfies the self-consistency requirement of R11 §6.1 option 1.
2538| 
2539| ## 3. Same-finding self-consistency checks
2540| 
2541| ### 3.1 Per-leg dating — FAIL
2542| 
2543| The multi-anchor correction works as intended.
2544| 
2545| - E:170–181 generates individual dated leg descriptions and an undated combined window ratio.
2546| - S:1291–1297 supplies each leg's actual anchor ratio and date.
2547| - S:976 retains the first-leg event-date rule for dropped currency-conflict observations.
2548| - S:897 supplies a single leg for recorded hypotheses.
2549| - S:1027–1061 emits the corresponding per-anchor observations.
2550| 
2551| Two-leg and three-leg controls pass. The new three-leg probe verifies ratios 2, 2 and 2.5 against the individual evidence dates and the combined window ratio of 10.
2552| 
2553| The conflict-dropped-row probe also passes. The event date follows the existing rule, while the currency gate suppresses numerical leg claims.
2554| 
2555| The unchanged single-anchor sentence still uses the window median as a dated movement. When the actual surviving-row ratio differs from that median, the newly emitted evidence exposes a contradiction. See **C-01**.
2556| 
2557| The individual multi-anchor descriptions additionally characterize every leg as split-like without establishing that property for each leg. See **C-02**.
2558| 
2559| ### 3.2 Empty-interval guard — PASS
2560| 
2561| S:331 returns empty definite and possible sets when `end <= start`. This occurs before unreliable-date rows can enter the possible set.
2562| 
2563| S:524–533 consequently distinguishes:
2564| 
2565| - A surviving row exactly on the ex-date, which establishes the first trading day.
2566| - A surviving row after the ex-date with intervening dropped observations, which may leave the first trading day unprovable.
2567| 
2568| The equal-date tests pass for both possible and definite dropped rows. The inverted-boundary case is covered directly by the same guard.
2569| 
2570| S:420 and the surrounding dropped-row evidence construction preserve the dropped-input disclosures. F:132 verifies the `INVALID_NUMBER` disclosure remains present.
2571| 
2572| ### 3.3 Expected post-median disclosure — PASS
2573| 
2574| S:513–518 covers a pre-median whenever either the post-median or the expected post-close is available, provided all window currencies are undeclared.
2575| 
2576| | Scenario | Expected disclosure | Result |
2577| |---|---:|---|
2578| | UNADJUSTED pre-only | Yes | PASS |
2579| | SPLIT_ADJUSTED pre-only | Yes | PASS |
2580| | Post-only, no derived presentation | No | PASS |
2581| | Declared-currency pre-only | No | PASS |
2582| | Both medians, all undeclared | Yes | PASS |
2583| | Currency-unproven window | No unsupported numerical presentation | PASS |
2584| 
2585| E:123–126 presents the expected value. S:900 propagates the check-level assumption into recorded hypotheses. S:956–957 covers the no-record hypothesis window. `src/core/audit.ts:216–218` aggregates reliance into report limitations.
2586| 
2587| No additional uncovered derived-median presentation was identified.
2588| 
2589| ### 3.4 Conflict naming and zero rows — PASS
2590| 
2591| D:154–156 defines participation using zero **cash amounts**. A price row with a zero close remains a participating endpoint price row.
2592| 
2593| D:180–182 now applies that predicate consistently to both callers:
2594| 
2595| - D:519 supplies the main conflict and joint-interval sentences.
2596| - D:610 supplies the ordinary-amount conflict reason.
2597| 
2598| D:924–926 and D:1143–1146 consume the filtered conflict identities.
2599| 
2600| The new joint probe verifies that a USD endpoint with zero close remains named, while a declared zero GBP cash row is excluded from the conflict attribution.
2601| 
2602| D:186–197 preserves undeclared amounts in the underlying breakdown. A descriptive breakdown that includes an undeclared zero does not itself attribute the conflict to that row.
2603| 
2604| ### 3.5 Mixed-gap evidence — PASS, with a separate recorded-path defect
2605| 
2606| S:1027–1061 correctly constructs the evidence for each no-record anchor.
2607| 
2608| | Gap shape | Single anchor | Multiple anchors |
2609| |---|---|---|
2610| | None | PASS, no extra anchor evidence | PASS |
2611| | Definite only | PASS | PASS |
2612| | Possible only | PASS | PASS |
2613| | Definite and possible | PASS | PASS |
2614| 
2615| The eight new matrix cases verify observed ratios, definite and possible wording, relevant gap row references, and deterministic serialization.
2616| 
2617| The currency-unproven control confirms that the numerical evidence remains suppressed.
2618| 
2619| The recorded-hypothesis path uses a different interval for determining its label. That residual issue is **C-03**.
2620| 
2621| ### 3.6 Mutually exclusive evidence scan — FAIL
2622| 
2623| | Evidence relationship | Result |
2624| |---|---|
2625| | Zero arithmetic ratio versus inability to judge a split factor | PASS |
2626| | Multi-leg dates versus combined window ratio | PASS |
2627| | Single-anchor dated movement versus surviving-row ratio | **FAIL — C-01** |
2628| | First-day assertion versus dropped-row evidence | PASS |
2629| | Presented distribution amount versus unknown-amount limitations | PASS in reviewed controls |
2630| | Presented derived values versus assumption disclosure | PASS |
2631| | Recorded single-day wording versus intervening dropped row | **FAIL — C-03** |
2632| 
2633| C-02 is a further provability overstatement, even where the numerical values themselves agree.
2634| 
2635| ### 3.7 Conclusion conservativeness — PASS
2636| 
2637| No fix-11 product change introduces a stronger conclusion path.
2638| 
2639| The product diff is confined to evidence construction, gap selection, currency attribution, and disclosure predicates. Candidate selection, confirmation thresholds and the underlying status decision machinery remain unchanged.
2640| 
2641| The three reproduced findings all retain `SUSPECTED_ANOMALY`. The zero-median and currency-unproven probes retain `INDETERMINATE`.
2642| 
2643| No incorrect `CONFIRMED` or `CONSISTENT` was observed.
2644| 
2645| ## 4. Regression spot checks
2646| 
2647| ### 4.1 Gates and fixtures
2648| 
2649| | Gate | Result | Exit |
2650| |---|---|---:|
2651| | `npm run typecheck` | PASS | 0 |
2652| | `npm run verify:fixtures` | PASS, AA-01 through AA-08 | 0 |
2653| | `npm run test` | PASS, 55 files / 635 tests | 0 |
2654| | Migrated R11 unit files | PASS, 35/35 | 0 |
2655| | Original Astra R11 config | PASS, 27/27 | 0 |
2656| | New R12 probes | 12 passed / 3 failed | 1 |
2657| 
2658| The initial sandboxed fixture and unit runs encountered Python oracle `EPERM`. Those runs exited 1, with eight fixture oracle failures and 23 unit failures respectively. The approved local reruns completed successfully.
2659| 
2660| All eight fixture expected JSON files matched the oracle field for field. The exact conclusion-set assertions in `tests/unit/audit.test.ts:18,74–83` passed. No fixture expectations changed in the reviewed diff.
2661| 
2662| ### 4.2 R11 migration integrity
2663| 
2664| | Migration | Verification |
2665| |---|---|
2666| | Coordinator | `cmp` confirms byte-identical migration. All 19 tests pass. |
2667| | Astra | Exactly one changed line, line 153, adding `!` to `endpoints[0]` and `endpoints[1]`. No runtime assertion changes. |
2668| 
2669| The migrated Astra file contains 16 tests. Its original `evidence/review/vitest.r11.config.ts` additionally includes the 11 R10 coordinator tests, producing the requested 27-test run.
2670| 
2671| The reported counts reconcile correctly.
2672| 
2673| ### 4.3 Deterministic serialization
2674| 
2675| **PASS.**
2676| 
2677| - `tests/unit/repro-r11-astra.test.ts:125–126` compares serialized fixed-time reports for recorded and no-record mixed gaps.
2678| - R:378–383 compares repeated worker reports after normalizing the creation timestamp.
2679| - P:88–102 repeats serialization across all eight new gap configurations with a fixed timestamp.
2680| 
2681| S:959–962 sorts definite gap rows by date. S:1032–1033 assembles the definite and possible groups consistently. S:1291–1297 preserves cluster ordering for legs.
2682| 
2683| No ordering or serialization difference was observed.
2684| 
2685| ### 4.4 Performance gate proving power
2686| 
2687| **PASS by inspection.** The performance specifications were unchanged in `git diff 280b90b..1b09a5f --stat`.
2688| 
2689| `tests/privacy/perf.spec.ts` retains the following checks.
2690| 
2691| | Assertion | Location |
2692| |---|---|
2693| | Audit reaches the timeline, with no error box | 61–65 |
2694| | Exact manifest row counts | 66–70 |
2695| | Visible planted split finding | 71–73 |
2696| | Three timed attempts | 84–89 |
2697| | Minimum elapsed time within limit | 90–96 |
2698| | 50,000 daily rows within 5,000 ms | 99–108 |
2699| | 2,500 price rows and 250,000 intraday rows within 8,000 ms | 113–125 |
2700| 
2701| The previously noted limitation remains. The planted-anomaly assertion establishes visibility of a split finding without matching the planted event's exact identity or status.
2702| 
2703| I inspected the performance gate and its diff. I did not rerun the browser performance suite.
2704| 
2705| ### 4.5 FIX11_REPORT §4 assertion rewrite
2706| 
2707| **PASS.**
2708| 
2709| The `tests/unit/fix10-regressions.test.ts:316–332` diff contains one changed zero-median sentence assertion and an additional qualification assertion.
2710| 
2711| It continues to pin:
2712| 
2713| - The zero side, pre or post.
2714| - The inability to judge the price ratio.
2715| - The `INDETERMINATE` conclusion.
2716| - The common-basis disclosure behavior.
2717| - The arithmetic zero presentation for the pre-zero case.
2718| 
2719| It now additionally requires the unusable-price-observation wording. The rewrite strengthens coverage of the revised contract.
2720| 
2721| ## 5. New findings
2722| 
2723| ### C-01 — P1 — Single-anchor hypothesis dates a window median as the actual movement
2724| 
2725| **Locations:** E:170–181; S:983–986,1027–1059.
2726| 
2727| **Trigger:** A no-record, single-anchor gap where the previous surviving close differs from the pre-window median.
2728| 
2729| The local reproduction uses:
2730| 
2731| | Observation | Close |
2732| |---|---:|
2733| | March 6–8 | 100 |
2734| | March 9 | 106 |
2735| | March 10 | Invalid price row, dropped |
2736| | March 11–14 | 25 |
2737| 
2738| The window-median ratio is \(100/25=4\). The actual surviving-row ratio is \(106/25=4.24\).
2739| 
2740| **Observed behavior**
2741| 
2742| The hypothesis states:
2743| 
2744| > X close moved by a split-like ratio of 4 on 2026-03-11
2745| 
2746| The same finding's `SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO` evidence gives `observed = 4.24`.
2747| 
2748| The gap explanation correctly identifies the previous surviving observation. The dated numerical claim disagrees with that observation.
2749| 
2750| **Expected behavior**
2751| 
2752| Under PROJECT_BOOK §§6.2 and 7.4 and the K-03 evidence-provability contract, the dated movement should use the actual anchor ratio. The median-derived ratio should be identified separately as a window result.
2753| 
2754| The existing byte-identical single-anchor wording remains appropriate when the two values coincide.
2755| 
2756| **Local reproduction:** `evidence/review/r12.test.ts:103`, `single date distinguishes median from anchor`.
2757| 
2758| **Result:** FAIL. Conclusion remains `SUSPECTED_ANOMALY`.
2759| 
2760| **Release impact:** Blocking P1.
2761| 
2762| ### C-02 — P2 — Individual merged legs are characterized as split-like without individual qualification
2763| 
2764| **Locations:** E:171–178; S:809–811,983–1002,1036; `src/core/types.ts:119–132`.
2765| 
2766| **Trigger:** A merged candidate whose combined window matches a supported factor while an individual anchor is an ordinary intervening price movement.
2767| 
2768| The probe uses a stable pre-window of 100, followed by 110 and then 25.
2769| 
2770| **Observed behavior**
2771| 
2772| The hypothesis describes:
2773| 
2774| > a split-like ratio of 0.9090909090909090909090909091 on 2026-03-10 and by a further split-like ratio of 4.4 on 2026-03-11
2775| 
2776| The combined ratio is 4. The first ratio is substantially closer to 1 than to any configured split candidate.
2777| 
2778| S:809–811 only establishes that a movement exceeds the no-jump tolerance. S:983–1002 evaluates the window and combined jump. Neither establishes that each individual leg independently qualifies as split-like.
2779| 
2780| **Expected behavior**
2781| 
2782| Under PROJECT_BOOK §§6.2 and 7.4, use neutral language for the individual observed close ratios unless each leg independently satisfies the relevant split-like criteria. Reserve the candidate assessment for the scope actually evaluated.
2783| 
2784| **Local reproduction:** `evidence/review/r12.test.ts:117`, `unscored leg`.
2785| 
2786| **Result:** FAIL. Conclusion remains `SUSPECTED_ANOMALY`.
2787| 
2788| **Severity rationale:** The numerical observations are correct. Their individual characterization exceeds the evidence established by the algorithm.
2789| 
2790| ### C-03 — P3 — Recorded ratio still called single-day when the dropped observation precedes the ex-date
2791| 
2792| **Locations:** S:880–885; E:93–106.
2793| 
2794| **Trigger:** A surviving price exactly on the ex-date, with a dropped price between the previous surviving row and that ex-date.
2795| 
2796| | Observation | Close |
2797| |---|---:|
2798| | March 6–8 | 100 |
2799| | March 9 | Invalid price row, dropped |
2800| | March 10 | 25, recorded 4:1 split ex-date |
2801| | March 11–14 | 25 |
2802| 
2803| **Observed behavior**
2804| 
2805| The recorded hypothesis states:
2806| 
2807| > the window-median close ratio is 4 (single-day ratio 4).
2808| 
2809| The first trading-day assertion correctly identifies March 10.
2810| 
2811| However, the anchor ratio uses March 8 and March 10. The dropped March 9 row lies within that measurement interval.
2812| 
2813| S:884 checks the interval starting at `record.exDate`. Since the current row is exactly on the ex-date, the new empty-interval guard returns no gap. E:93 consequently chooses the single-day label.
2814| 
2815| **Expected behavior**
2816| 
2817| Under PROJECT_BOOK §7.4 and the R11 E-07/D-05 wording contract, determine the recorded ratio label from the interval between its two surviving endpoint rows.
2818| 
2819| The first-trading-day decision should retain its existing ex-date-based interval. These two assertions concern different intervals.
2820| 
2821| **Local reproduction:** `evidence/review/r12.test.ts:77`, `pre-ex gap`.
2822| 
2823| **Result:** FAIL. The first-day assertion passes, and the conclusion remains `SUSPECTED_ANOMALY`.
2824| 
2825| ## 6. Overall release verdict
2826| 
````

