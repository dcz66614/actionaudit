## evidence/review/astra_output_round8.txt (part 2/4)
SHA-256: 341cfa154ac1b3e21cc70e8d588c7e1605a3f461ef311a17c3d3cebcfdfe01eb
Bytes: 319768
Lines: 4700
Part: 2/4, lines 844-2478

````text
0844|    771	      jointLimitations.push('The observed distribution multiplier is unavailable.');
0845|    772	    }
0846|    941	  }
0847|    942	  if (clusterActions.some((action) => action.cashAmount === undefined)) {
0848|    943	    missingEvidence.push('A cash distribution record is missing its cash amount.');
0849|    944	  }
0850|    945	  if (dropped.length > 0) {
0851|   1225	      started: false,
0852|   1226	      observed: undefined,
0853|   1227	      theoretical: new Map(),
0854|   1228	    };
0855|   1229	    const representative = checksByGroup.get(cluster.groups[0]!)!;
0856|   1230	    // Fix-3 M-09: an interval whose endpoints may have been displaced
0857|   1231	    // by dropped price rows breaks the cumulative chains (theoretical
0858|   1232	    // and observed), exactly like an uncomputable link (R-16): the
0859|   1233	    // interval's own multipliers still judge its conclusion (with the
0860|   1234	    // dropped-row downgrade), but no cumulative value may silently
0861|   1235	    // carry through contested endpoints.
0862|   1236	    const chainBroken = representative.droppedPriceRefs.length > 0;
0863|   1237	    const observedBase = state.started ? state.observed : new Decimal(1);
0864|   1238	    state.observed = !chainBroken && observedBase !== undefined && representative.mDistribution !== undefined
0865|   1239	      ? observedBase.mul(representative.mDistribution)
0866|   1240	      : undefined;
0867|   1241	    for (const interpretation of representative.interpretations) {
0868|   1242	      const previous = state.started ? state.theoretical.get(interpretation.kind) : new Decimal(1);
0869|   1243	      const cumulative = !chainBroken && previous !== undefined && interpretation.theoreticalMultiplier !== undefined
0870|   1244	        ? previous.mul(interpretation.theoreticalMultiplier)
0871|   1245	        : undefined;
0872|    155	export function splitFindingDrafts(
0873|    156	  hypotheses: readonly SplitHypothesis[],
0874|    157	  checks: readonly SplitEventCheck[],
0875|    158	): FindingDraft[] {
0876|    159	  const drafts: FindingDraft[] = [];
0877|    160	  const anchoredRefs = new Set<string>();
0878|    161	
0879|    162	  for (const hypothesis of hypotheses) {
0880|    163	    if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
0881|    164	    const key = refKey(hypothesis.actionRef);
0882|    165	    if (anchoredRefs.has(key)) continue;
0883|    166	    anchoredRefs.add(key);
0884|    167	    const fallbackRefs = [hypothesis.actionRef];
0885|    168	    drafts.push({
0886|    169	      category: 'SPLIT',
0887|    170	      code: splitCode(hypothesis.conclusion),
0888|    171	      status: hypothesis.conclusion,
0889|    172	      severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
0890|    173	      symbol: hypothesis.symbol,
0891|    174	      eventDate: hypothesis.eventDate,
0892|    175	      hypothesis: splitRecordHypothesisText(hypothesis),
0893|    176	      supportingEvidence: ensureEvidence(
0894|    177	        hypothesis.supportingEvidence, fallbackRefs,
0895|    178	        'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
0896|    179	      ),
0897|    180	      counterEvidence: ensureEvidence(
0898|    181	        hypothesis.counterEvidence, fallbackRefs,
0899|    182	        'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
0900|    183	      ),
0901|    184	      alternatives: ensureStrings(
0902|    185	        hypothesis.alternatives,
0903|    186	        'Market price movement during the window can affect the median ratios.',
0904|    187	      ),
0905|    188	      missingEvidence: ensureStrings(
0906|    189	        hypothesis.missingEvidence,
0907|    190	        'The window and basis declarations are complete.',
0908|    191	      ),
0909|    192	    });
0910|    193	  }
0911|    194	
0912|    195	  for (const check of checks) {
0913|    196	    if (anchoredRefs.has(refKey(check.actionRef))) continue;
0914|    197	    const fallbackRefs = [check.actionRef];
0915|    198	    drafts.push({
0916|    199	      category: 'SPLIT',
0917|    200	      code: splitCode(check.conclusion),
0918|    201	      status: check.conclusion,
0919|    202	      severity: severityForStatus(check.conclusion, 'SPLIT'),
0920|    203	      symbol: check.symbol,
0921|    204	      eventDate: check.exDate,
0922|    205	      hypothesis: splitCheckHypothesisText(check),
0923| evidence.ts:440: * direction/ratio contradictions, currency conflicts) — confirm an
0924| evidence.ts:458:  'CURRENCY_CONFLICT',
0925| split-audit.ts:623:  'A currency or unit change in the source data can mimic a split ratio.',
0926| types.ts:57:  currency?: string;
0927| types.ts:68:  currency?: string;
0928| types.ts:376:export const PRICE_FIELDS = ['symbol', 'date', 'open', 'high', 'low', 'close', 'adj_close', 'volume', 'currency'] as const;
0929| types.ts:381:  'symbol', 'ex_date', 'action_type', 'cash_amount', 'currency', 'split_num', 'split_den', 'source_ref',
0930| validate.ts:58:    const { symbol, date, currency, adjClose } = row;
0931| validate.ts:71:    // or the symbol's currency slot — the first *valid* row wins, and a
0932| validate.ts:79:        if (currency !== undefined) {
0933| validate.ts:81:          if (expected !== undefined && currency !== expected) {
0934| validate.ts:83:              row, 'CURRENCY_CONFLICT',
0935| validate.ts:84:              `Currency ${JSON.stringify(currency)} conflicts with ${JSON.stringify(expected)} for ${JSON.stringify(symbol)}.`,
0936| validate.ts:85:              'currency',
0937| validate.ts:92:          if (currency !== undefined && !currencies.has(symbol)) currencies.set(symbol, currency);
0938| --- a/tests/unit/fix7-regressions.test.ts
0939| -async function runWorker(requestId: string, actions: string[]): Promise<AuditFinding[]> {
0940| -          'X,2026-03-09,100,100,100,100,98,1,USD',
0941| -          'X,2026-03-13,100,100,100,100,100,1,USD',
0942| -  return result.report.findings.filter((finding) => finding.category === 'DISTRIBUTION');
0943| 
0944| exec
0945| /bin/bash -lc "tail -22 /tmp/r8log; sed -n '499,513p;158,174p;1128,1148p;1195,1218p' src/core/distribution-audit.ts; grep -nE 'ordinary|Amount' src/core/evidence.ts; sed -n '155,268p' tests/unit/fix7-regressions*|grep -E 'expect|it.each|\\]\\)|X,'; ls tests/unit; grep -nE '币种|currency|§11|§12' 05_code_review/astra_final_round7.md|head -12; ls tests/e2e; which python3; which python" in /home/hatch/workspace/p048-establishment-r8
0946|  exited 1 in 421ms:
0947|      × accumulates split factors per symbol in line with the oracle (R-18) 218ms
0948|      × matches the oracle on a reverse split 387ms
0949|  ❯ tests/unit/oracle-parity.test.ts (19 tests | 18 failed) 4708ms
0950|    ❯ independent Python oracle parity (T003) (19)
0951|      × AA-01: oracle output equals the hand-derived expected values 386ms
0952|      × AA-02: oracle output equals the hand-derived expected values 195ms
0953|      × AA-03: oracle output equals the hand-derived expected values 221ms
0954|      × AA-04: oracle output equals the hand-derived expected values 208ms
0955|      × AA-05: oracle output equals the hand-derived expected values 200ms
0956|      × AA-06: oracle output equals the hand-derived expected values 381ms
0957|      × AA-07: oracle output equals the hand-derived expected values 221ms
0958|      × AA-08: oracle output equals the hand-derived expected values 202ms
0959|      × is deterministic: repeated oracle runs are byte-identical 273ms
0960|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 290ms
0961|      × orders bars by actual instant across differing UTC offsets 212ms
0962|      × keeps file order for bars sharing the same instant 499ms
0963|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 406ms
0964|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 190ms
0965|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 204ms
0966|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 197ms
0967|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 204ms
0968|      × never confirms a split without an action record (AA-03 guard) 203ms
0969| function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
0970|   switch (kind) {
0971|     case 'ORDINARY_ONLY':
0972|       return amounts.ordinary;
0973|     case 'TOTAL':
0974|       return amounts.ordinary.plus(amounts.capitalGain);
0975|     case 'DOUBLE_COUNT':
0976|       return amounts.ordinary.plus(amounts.capitalGain.mul(2));
0977|     case 'UNKNOWN_COUNTED':
0978|       return amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown);
0979|   }
0980| }
0981| 
0982| const INTERPRETATION_KINDS: DistributionInterpretationKind[] = [
0983|   'ORDINARY_ONLY', 'TOTAL', 'DOUBLE_COUNT', 'UNKNOWN_COUNTED',
0984| ];
0985| 
0986|       subtractionComparable,
0987|       ordinary: !includesCapitalGains ? cash : subtractionComparable ? cash.minus(capitalGain) : new Decimal(0),
0988|       capitalGain,
0989|       unknown: amountOf(entry.actions, 'unknown_cash_distribution'),
0990|     };
0991|   });
0992|   const provenNegativeDates = includesCapitalGains
0993|     ? clusterEvents.filter((event) => event.cashCapGainComplete && event.subtractionComparable && event.ordinary.lt(0))
0994|       .map((event) => event.exDate)
0995|     : [];
0996|   const currentEvent = clusterEvents.find((event) => event.exDate === exDate)!;
0997|   const ordinaryComputable = !includesCapitalGains || currentEvent.subtractionComparable;
0998|   const ordinaryAmount = currentEvent.ordinary;
0999|   const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
1000|   const clusterHasUnknown = clusterActions.some(
1001|     const union: AffectingDroppedRow[] = [];
1002|     const seen = new Set<string>();
1003|     const add = (entry: DroppedRow, certain: boolean) => {
1004|       const key = `${entry.file}\u0000${entry.row}`;
1005|       if (seen.has(key)) return;
1006|       seen.add(key);
1007|       union.push({ entry, certain });
1008|     };
1009|     for (const group of cluster.groups) {
1010|       for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
1011|         add(entry, true);
1012|       }
1013|     }
1014|     for (const entry of unattributable) {
1015|       if (droppedSymbolExcluded(entry, symbol)) continue;
1016|       if (entry.reliableDate && entry.exDate !== undefined
1017|         && !cashDateInInterval(cluster, entry.exDate)) continue;
1018|       add(entry, false);
1019|     }
1020|     return union;
1021|   };
1022|     clusters.set(key, cluster);
1023|     clusterOf.set(group, cluster);
1024|   }
1025| 
1026|   const checks = groups.map((group) => {
1027|     const cluster = clusterOf.get(group)!;
1028|     return buildCheck(
1029|       group, cluster, actions,
1030|       clusterCashDropped(cluster), clusterSplitDropped(cluster), clusterPriceDropped(cluster),
1031|       config, unavailableFiles.prices,
1032|     );
1033|   });
1034| 
1035|   // Multi-interval accumulation per symbol, in ex-date order. Each
1036|   // observation interval multiplies the chain exactly once (R-03), and a
1037|   // broken chain stays broken: once a link is uncomputable the cumulative
1038|   // value remains undefined instead of restarting from 1 (R-16).
1039|   const checksByGroup = new Map<DistributionGroup, DistributionCheck>();
1040|   groups.forEach((group, index) => checksByGroup.set(group, checks[index]!));
1041|   const orderedClusters = [...clusters.values()].sort((a, b) =>
1042|     compareText(a.groups[0]!.symbol, b.groups[0]!.symbol)
1043|     || compareText(a.groups[0]!.exDate, b.groups[0]!.exDate));
1044|   const cumulativeBySymbol = new Map<string, {
1045|     started: boolean;
1046| 278:    : `(ordinary ${check.ordinaryComputable ? decimalToString(check.ordinaryAmount) : 'not computable (conflicting currencies)'}, `
1047| 279:      + `capital gain ${decimalToString(check.capitalGainAmount)}`
1048|   it.each([
1049|   ])('attributes unknown totals to a dropped $droppedType row', async ({ droppedType, unknownTotal }) => {
1050|       'X,2026-03-10,cash_dividend,2,,,USD',
1051|       'X,2026-03-10,capital_gain_distribution,3,,,USD',
1052|       `X,2026-03-10,${droppedType},-1,,,USD`,
1053|     ]);
1054|     expect(reason).toContain(unknownTotal);
1055|     expect(reason).not.toContain('a usable record is missing its cash amount');
1056|     expect(finding!.counterEvidence.map((item) => item.formulaId))
1057|   it.each([
1058|   ])('qualifies only the affected amounts with a same-date dropped $droppedType row', async ({
1059|       'X,2026-03-10,cash_dividend,2,,,USD',
1060|       'X,2026-03-10,return_of_capital,1,,,USD',
1061|       `X,2026-03-10,${droppedType},bad,,,USD`,
1062|     ]);
1063|     expect(record.observed).toContain(qualifier);
1064|     expect(record.explanation).toContain(qualifier);
1065|     expect(roc.explanation.includes(qualifier)).toBe(rocQualified);
1066|     expect(finding!.hypothesis.includes(qualifier)).toBe(hypothesisQualified);
1067|       'X,2026-03-10,cash_dividend,2,,,USD',
1068|       'X,2026-03-11,cash_dividend,bad,,,USD',
1069|     ]);
1070|     expect(finding!.eventDate).toBe('2026-03-10');
1071|     expect(dropped.explanation).toContain('the total distribution amount across the observation interval is unknown');
1072|     expect(finding!.missingEvidence.join(' ')).toContain('the dropped cash record dated 2026-03-11 belongs to another ex-date');
1073|   it.each([
1074|   ])('uses plural clauses for multiple other-date rows with a $firstType lead', async ({ firstType, initial }) => {
1075|       `X,2026-03-10,${firstType},bad,,,USD`,
1076|       'X,2026-03-11,mistyped,2,,,USD',
1077|       'X,2026-03-11,mistyped,3,,,USD',
1078|     ]);
1079|     expect(record.explanation).toContain(
1080|     expect(record.explanation).toContain(
1081|   it.each([
1082|     { kind: 'recorded', actions: ['X,2026-03-10,stock_split,,2,1,USD'] },
1083|   ])('uses conditional median wording for a $kind split with a possibly in-window price row', async ({ kind, actions }) => {
1084|       ...actions, 'X,2026-03-09,stock_split,,-2,1,USD',
1085|     expect(dropped.explanation).toContain('may fall in the judged window');
1086|     expect(dropped.explanation).toContain('window medians may rest on incomplete input');
1087|     expect(dropped.explanation).not.toContain('window medians were computed from incomplete input');
1088|     expect(dropped.explanation).toContain('The corporate-action input for the window is incomplete.');
1089|     expect(finding!.missingEvidence.join(' ')).toContain('The window price input may be incomplete.');
1090|       'X,2026-03-09,mistyped,2,,,USD',
1091|     expect(unknown.observed).toContain('no split record for the event date');
1092|     expect(unknown.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
1093|     for (const text of [finding!.hypothesis, unknown.explanation, finding!.missingEvidence[0]]) {
1094|       expect(text).toContain('reliably dated 2026-03-06');
1095|       expect(text).not.toContain('2026-03-09');
1096|     expect(offDate.explanation).toContain('has a date inside the judged window range');
1097|     expect(offDate.explanation).toContain(
1098|     expect(dropped.explanation).toContain('The corporate-action input for the window is incomplete.');
1099|     expect(dropped.explanation).not.toContain('window medians');
1100|     expect(finding!.missingEvidence.join(' ')).not.toContain('window price input');
1101| audit.test.ts
1102| csv-parse.test.ts
1103| decimal.test.ts
1104| distribution-audit.test.ts
1105| export-render.test.ts
1106| export.test.ts
1107| fix3-regressions.test.ts
1108| fix4-regressions.test.ts
1109| fix5-regressions.test.ts
1110| fix6-regressions.test.ts
1111| fix7-regressions.test.ts
1112| fixture-helpers.ts
1113| oracle-parity.test.ts
1114| repro-csv-quote-scan.test.ts
1115| repro-decimal-exponent.test.ts
1116| repro-distribution-weekend.test.ts
1117| repro-export-guard.test.ts
1118| repro-export-matrix.test.ts
1119| repro-hypothesis-duplicates.test.ts
1120| repro-r01-r13-r15-splits.test.ts
1121| repro-r02-r03-r05-r06-distributions.test.ts
1122| repro-r04-r08-r10-r17-sessions.test.ts
1123| repro-r11-r12-r14-traceability.test.ts
1124| repro-r2-csv.test.ts
1125| repro-r2-dropped.test.ts
1126| repro-r2-status.test.ts
1127| repro-r22-r23-r24-input.test.ts
1128| repro-r3-astra.test.ts
1129| repro-r3-coordinator.test.ts
1130| repro-r4-astra.test.ts
1131| repro-r4-coordinator.test.ts
1132| repro-r5-astra.test.ts
1133| repro-r5-coordinator.test.ts
1134| repro-r6-astra.test.ts
1135| repro-r6-coordinator.test.ts
1136| repro-r7-astra.test.ts
1137| repro-r7-coordinator.test.ts
1138| repro-split-rally.test.ts
1139| session-audit.test.ts
1140| smoke.test.ts
1141| split-audit.test.ts
1142| split-hypothesis.test.ts
1143| types-schema.test.ts
1144| validate.test.ts
1145| validation-codes.test.ts
1146| worker.test.ts
1147| 19:| J-03 | **FIXED** | D:480–485、743–755、910–922 | A:164 `A: a positive group must not carry a negative-derivation contradiction`；A:192、214；R:118。检查错归、缺失金额及正向对照 | 负值矛盾按本组完整性生成，原始 A/B 场景已修复。币种等独立问题见 H-01 |
1148| 23:| K-03 | **PARTIALLY_FIXED** | D:465–498、549–551、647–667、691–755、869–922；E:278–283 | `fix4-regressions.test.ts`:150、165；Q:303；R:73–174 | 缺失值不再直接证明原始矛盾，但金额、币种、归属和辅助公式仍存在全域反例 |
1149| 88:B_{\rm old}=M\lor currencyConflict\lor ordinaryNegative
1150| 92:B_{\rm new}=M\lor currencyConflict\lor provenNegative
1151| 133:| `cur2`，10 日 USD 2，11 日 EUR 3 | 禁止无共同币种依据的乘数 | D:498、549、691–701。仍生成 0.98 和 0.97 | **H-01** |
1152| 155:`missingEvidence` 的确定性矛盾补救句位于 D:910–915，由 `currentGroupProvenNegative` 控制。普通同币种正向、零值、负值及被删现金场景均未出现跨组误挂。
1153| 247:| `cur`，币种冲突 × 语义矛盾 | 不可相减，不可证明负值 | D:895 声称币种阻止比较；D:748 确定 -1 | **H-01** |
1154| 258:| 币种冲突 | I |
1155| 266:完整且声明充分的分配输入中，`ord`、`valid` 等对照样本出现 F，符合其观测乘数 1 与按声明计算的理论乘数不符的事实。这些对照没有缺失金额或币种冲突。
1156| 336:| R:95–111 | 两组完整数值 2、3，禁止 unknown | 未精确核对全部乘数及币种 |
1157| 443:## H-01 · P1 · 币种冲突仍生成确定性负值矛盾和理论乘数
1158| 450:symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
1159| audit-flow.spec.ts
1160| helpers.ts
1161| /usr/bin/python3
1162| 
1163| exec
1164| /bin/bash -lc "tail -27 /tmp/r8log; grep -nE 'python|spawn' tests/unit/{fixture-helpers,oracle-parity*}.ts; grep -nE 'attempt|250|50_000|manifest|elapsed|planted' tests/e2e/audit*; grep -nE 'AA-|determin|order|createdAt' tests/unit/audit*; sed -n '844,872p;910,924p' src/core/split-audit.ts; sed -n '270,291p' src/core/evidence.ts; grep -nE 'cashAmount|actionType' src/core/validate.ts; grep -nE 'quote|ragged|overflow' tests/unit/fix5*; git status --short" in /home/hatch/workspace/p048-establishment-r8
1165|  succeeded in 525ms:
1166|    ❯ split event checks against fixtures and oracle (T005) (13)
1167|      × matches oracle cumulative factors across multiple events 301ms
1168|      × accumulates split factors per symbol in line with the oracle (R-18) 218ms
1169|      × matches the oracle on a reverse split 387ms
1170|  ❯ tests/unit/oracle-parity.test.ts (19 tests | 18 failed) 4708ms
1171|    ❯ independent Python oracle parity (T003) (19)
1172|      × AA-01: oracle output equals the hand-derived expected values 386ms
1173|      × AA-02: oracle output equals the hand-derived expected values 195ms
1174|      × AA-03: oracle output equals the hand-derived expected values 221ms
1175|      × AA-04: oracle output equals the hand-derived expected values 208ms
1176|      × AA-05: oracle output equals the hand-derived expected values 200ms
1177|      × AA-06: oracle output equals the hand-derived expected values 381ms
1178|      × AA-07: oracle output equals the hand-derived expected values 221ms
1179|      × AA-08: oracle output equals the hand-derived expected values 202ms
1180|      × is deterministic: repeated oracle runs are byte-identical 273ms
1181|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 290ms
1182|      × orders bars by actual instant across differing UTC offsets 212ms
1183|      × keeps file order for bars sharing the same instant 499ms
1184|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 406ms
1185|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 190ms
1186|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 204ms
1187|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 197ms
1188|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 204ms
1189|      × never confirms a split without an action record (AA-03 guard) 203ms
1190|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 9584ms
1191|    ❯ split-like hypotheses (T006) (10)
1192|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 325ms
1193| tests/unit/fixture-helpers.ts:53:  const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encoding: 'utf8' });
1194| tests/unit/oracle-parity.test.ts:20:  const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1195| tests/unit/oracle-parity.test.ts:51:    const first = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1196| tests/unit/oracle-parity.test.ts:52:    const second = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1197| tests/unit/oracle-parity.test.ts:65:      const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1198| tests/unit/oracle-parity.test.ts:157:      const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1199| 137:      input_manifest: { role: string; sha256: string }[];
1200| 141:    const pricesEntry = report.input_manifest.find((entry) => entry.role === 'prices');
1201| 233:  // the final manifest must contain both files.
1202| 234:  test('flow 10: import race — large then small file, manifest keeps both', async ({ page }) => {
1203| 250:    await screenshot(page, 'T013-10-import-race-manifest.png');
1204| 319:      .toHaveText('Showing 250 of 251 matching findings (251 total)');
1205| 320:    await expect(page.locator('[data-testid^="finding-row-"]')).toHaveCount(250);
1206| 18:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
1207| 69:  return runAudit(input, { ...config, ...configOverride }, issues, { createdAt: CREATED_AT });
1208| 76:  'AA-01': ['SPLIT:CONSISTENT'],
1209| 77:  'AA-02': ['SPLIT:CONSISTENT'],
1210| 78:  'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
1211| 79:  'AA-04': ['DISTRIBUTION:CONSISTENT'],
1212| 80:  'AA-05': ['DISTRIBUTION:INDETERMINATE'],
1213| 81:  'AA-06': ['DISTRIBUTION:INDETERMINATE'],
1214| 82:  'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
1215| 83:  'AA-08': ['SESSION:INDETERMINATE'],
1216| 94:    expect(report.createdAt).toBe(CREATED_AT);
1217| 129:  it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
1218| 130:    const report = await runFixture('AA-03');
1219| 137:  it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
1220| 138:    const report = await runFixture('AA-06');
1221| 144:  it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
1222| 145:    const report = await runFixture('AA-08');
1223| 151:  it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
1224| 152:    const report = await runFixture('AA-01');
1225| 187:    const { config } = await loadAuditFixture('AA-01');
1226| 188:    const report = runAudit(input, config, [], { createdAt: CREATED_AT });
1227| 197:describe('runAudit determinism and unknown handling', () => {
1228| 198:  it('serializes byte-identically for identical input, config, and createdAt', async () => {
1229| 199:    const first = serializeReport(await runFixture('AA-05'));
1230| 200:    const second = serializeReport(await runFixture('AA-05'));
1231| 204:  it('changing createdAt changes only the created_at line', async () => {
1232| 205:    const { input, config, issues } = await loadAuditFixture('AA-05');
1233| 206:    const a = serializeReport(runAudit(input, config, issues, { createdAt: CREATED_AT })).split('\n');
1234| 208:      runAudit(input, config, issues, { createdAt: '2026-12-14T02:00:00.000Z' }),
1235| 216:  it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
1236| 217:    const report = await runFixture('AA-01', { priceBasis: 'UNKNOWN' });
1237| 224:  it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
1238| 225:    const report = await runFixture('AA-04', { adjCloseSemantics: 'UNKNOWN' });
1239| 234:    const { input, config } = await loadAuditFixture('AA-01');
1240| 251:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
1241| 274:    const { input, config } = await loadAuditFixture('AA-01');
1242| 278:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
1243|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1244| 
1245|   // Fix-6 J-04: evidence inherits the main computation's window,
1246|   // symbol and type constraints. Within that window a reliable
1247|   // date excludes event-date candidacy even if symbol or type is
1248|   // unknown. Unreliable symbol attribution can still leave the
1249|   // window input for this symbol incomplete.
1250|   const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
1251|   const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
1252|   const isCertainSplit = ({ entry, certain }: AffectingDroppedRow): boolean =>
1253|     certain && entry.reliableActionType && entry.actionType !== undefined
1254|     && SPLIT_TYPES.has(entry.actionType);
1255|   const certainSplitDropped = droppedActionRows.filter((row) =>
1256|     isCertainSplit(row) && row.entry.exDate === current.date);
1257|   const offDateSplitDropped = droppedActionRows.filter((row) =>
1258|     isCertainSplit(row) && row.entry.exDate !== current.date);
1259|   const unknownActionRows = droppedActionRows.filter((row) => !isCertainSplit(row));
1260|   const isOffDate = ({ entry }: AffectingDroppedRow): boolean =>
1261|     entry.reliableDate && entry.exDate !== current.date;
1262|   const offDateUnknownRows = unknownActionRows.filter(isOffDate);
1263|   const eventDateUnknownRows = unknownActionRows.filter((row) => !isOffDate(row));
1264|   const offDateSymbolUnknownRows = offDateUnknownRows.filter(({ entry }) => !entry.reliableSymbol);
1265|   const recordExistence: SplitHypothesis['recordExistence'] =
1266|     actionsNotProvided ? 'not-provided'
1267|       : actionsUnavailableCode !== undefined ? 'unavailable'
1268|         : certainSplitDropped.length > 0 ? 'dropped'
1269|           : eventDateUnknownRows.length > 0 || offDateSymbolUnknownRows.length > 0 ? 'unknown'
1270|             : 'absent';
1271|   const unknownOffDateOnly = recordExistence === 'unknown' && eventDateUnknownRows.length === 0;
1272|       ? {
1273|         formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
1274|         observed: (unknownOffDateOnly
1275|           ? 'no split record for the event date; symbol attribution of off-date dropped row(s) undetermined'
1276|           : 'split record existence undetermined') + ` (dropped action rows: ${unknownActionText})`,
1277|         rowRefs: unknownActionRefs,
1278|         explanation: unknownOffDateOnly
1279|           ? `The dropped row(s) with unresolved symbol attribution are reliably dated ${offDateUnknownDateText}, `
1280|             + `which excludes them as records for the event date ${current.date}. `
1281|             + 'Whether they belong to this symbol cannot be determined. '
1282|             + 'Without a split record for the event date, the jump cannot be confirmed as a split.'
1283|           : 'Whether a corporate action record declares a split at this date cannot be determined: '
1284|             + `dropped action row(s) whose attribution is unknown (${eventDateUnknownIdentities}) may include `
1285|             + 'a split record for this symbol at this date, so the jump cannot be confirmed as a split.',
1286|       }
1287|     ? ` Ex-dates ${check.intervalExDates.join(', ')} share one observation interval and are judged jointly.`
1288|     : '';
1289|   const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
1290|   // Fix-4 K-03: a synthetic group has no usable cash record, so its
1291|   // zero amount placeholders must never read as observed amounts.
1292|   // Qualify the displayed amounts when dropped rows can change either total.
1293|   const amounts = check.amountsUnknown
1294|     ? '(distribution amounts unknown: no usable cash distribution record)'
1295|     : `(ordinary ${check.ordinaryComputable ? decimalToString(check.ordinaryAmount) : 'not computable (conflicting currencies)'}, `
1296|       + `capital gain ${decimalToString(check.capitalGainAmount)}`
1297|       + (check.cashCapGainDroppedUnknown ? ', usable records only (dropped rows may add unknown amounts)' : '')
1298|       + ')';
1299|   return (
1300|     `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
1301|     + `${amounts}.${joint}${note}`
1302|   );
1303| }
1304| 
1305| export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
1306|   return checks.map((check) => ({
1307|     category: 'DISTRIBUTION' as const,
1308|     code: check.code,
1309| 111:    const { actionType, splitNum, splitDen, cashAmount } = row;
1310| 113:    if (actionType === 'stock_split' || actionType === 'reverse_split') {
1311| 115:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_num.`, 'split_num'));
1312| 118:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_den.`, 'split_den'));
1313| 121:        const validDirection = actionType === 'stock_split' ? splitNum > splitDen : splitNum < splitDen;
1314| 123:          issues.push(rowIssue(row, 'INVALID_SPLIT_RATIO', `The ratio ${splitNum}:${splitDen} is invalid for ${actionType}.`));
1315| 126:      if (cashAmount !== undefined) {
1316| 128:          row, 'UNEXPECTED_FIELD', `Unexpected cash_amount ${cashAmount} on a ${actionType} row.`,
1317| 133:      if (cashAmount === undefined) {
1318| 134:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires cash_amount.`, 'cash_amount'));
1319| 135:      } else if (cashAmount.lte(0)) {
1320| 136:        issues.push(rowIssue(row, 'INVALID_CASH_AMOUNT', `cash_amount must be positive. Received ${cashAmount}.`, 'cash_amount'));
1321| 141:          row, 'UNEXPECTED_FIELD', `Unexpected split_num ${splitNum} on a ${actionType} row.`,
1322| 147:          row, 'UNEXPECTED_FIELD', `Unexpected split_den ${splitDen} on a ${actionType} row.`,
1323| 244:  it('a header tokenizer error combined with overflow reports the full encountered count', () => {
1324| 249:    // The header quote swallows every data line; all 100002 are
1325| ?? evidence/review/astra_output_round8.txt
1326| ?? evidence/review/astra_prompt_round8.md
1327| 
1328|  succeeded in 35853ms:
1329| v24.22.1
1330| 
1331| 
1332|  Test Files  4 failed | 41 passed (45)
1333|       Tests  23 failed | 439 passed (462)
1334|    Start at  07:28:24
1335|    Duration  33.65s (tests 73%, import 12%, transform 12%, worker 2%)
1336| 
1337|     Isolate  45 workers spawned · ~769ms startup each (spawn + environment, per file)
1338|              at least ~10.77s faster with isolate: false — reuses workers across files instead of one per file
1339| 
1340| 
1341| exec
1342| /bin/bash -lc "tail -16 /tmp/r8log; grep -nE 'Error|Traceback' /tmp/r8log|head; grep -nE 'attempt|250|50_000|manifest|elapsed|planted' tests/e2e/helpers*; grep -nE 'quote|ragged|overflow' tests/unit/{fix6*,repro-r5-astra*}; sed -n '252,271p' src/core/evidence.ts; sed -n '252,270p;525,558p' src/core/distribution-audit.ts; ls scripts; grep -nE 'reliableActionType' src/**/*.ts |head -20; grep -nE 'spec|原文|§11|§12' 05_code_review/REVIEW_REPORT_R7.md|head" in /home/hatch/workspace/p048-establishment-r8
1343|  succeeded in 22ms:
1344|      54|   return JSON.parse(stdout) as Record<string, unknown>;
1345|      55| }
1346|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
1347|  ❯ tests/unit/split-hypothesis.test.ts:90:20
1348| 
1349| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯
1350| 
1351| 
1352|  Test Files  4 failed | 41 passed (45)
1353|       Tests  23 failed | 439 passed (462)
1354|    Start at  07:28:24
1355|    Duration  33.65s (tests 73%, import 12%, transform 12%, worker 2%)
1356| 
1357|     Isolate  45 workers spawned · ~769ms startup each (spawn + environment, per file)
1358|              at least ~10.77s faster with isolate: false — reuses workers across files instead of one per file
1359| 
1360| 43:Error: spawnSync python3 EPERM
1361| 64:Error: spawnSync python3 EPERM
1362| 77:Error: spawnSync python3 EPERM
1363| 89:Error: spawnSync python3 EPERM
1364| 102:Error: spawnSync python3 EPERM
1365| 115:Error: spawnSync python3 EPERM
1366| 128:Error: spawnSync python3 EPERM
1367| 141:Error: spawnSync python3 EPERM
1368| 154:Error: spawnSync python3 EPERM
1369| 167:Error: spawnSync python3 EPERM
1370| tests/unit/repro-r5-astra.test.ts:174:describe('L-04 header rejection combined with row-limit overflow caps count silently', () => {
1371|     });
1372|   }
1373| 
1374|   return drafts;
1375| }
1376| 
1377| function distributionHypothesisText(check: DistributionCheck): string {
1378|   const total = check.interpretations.find((item) => item.kind === 'TOTAL');
1379|   const observed = check.mObserved !== undefined
1380|     ? `observed Adj Close multiplier ${decimalToString(check.mObserved)}`
1381|     : 'no computable Adj Close multiplier';
1382|   const stripped = check.splitFactorProduct !== undefined && check.mDistribution !== undefined
1383|     ? `, distribution multiplier after stripping the in-interval split factor ${decimalToString(check.mDistribution)}`
1384|     : '';
1385|   const expected = total?.theoreticalMultiplier !== undefined
1386|     ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
1387|     : '';
1388|   const joint = check.intervalExDates.length > 1
1389|     ? ` Ex-dates ${check.intervalExDates.join(', ')} share one observation interval and are judged jointly.`
1390|     : '';
1391| ): ConclusionOutcome {
1392|   const byKind = (kind: DistributionInterpretationKind) =>
1393|     interpretations.find((item) => item.kind === kind)!;
1394| 
1395|   if (!computable) return { conclusion: 'INDETERMINATE' };
1396| 
1397|   if (provenNegativeDates.length > 0) {
1398|     const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
1399|     return {
1400|       conclusion: 'INDETERMINATE',
1401|       conditionalNote:
1402|         'Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than '
1403|         + `the capital-gain total for ${dateLabel} ${provenNegativeDates.join(', ')}, yielding `
1404|         + 'a negative derived ordinary amount. The records contradict the declared field '
1405|         + 'semantics and the distribution cannot be judged.',
1406|     };
1407|   }
1408| 
1409|   if (config.adjCloseSemantics === 'UNKNOWN') {
1410|   const currencyConflict = currencies.size > 1;
1411| 
1412|   const prevClose = prevRow?.close;
1413|   let fPrev: Decimal | undefined;
1414|   let fEx: Decimal | undefined;
1415|   let mObserved: Decimal | undefined;
1416|   if (prevRow?.adjClose !== undefined && prevClose !== undefined) {
1417|     fPrev = ratioOrUndefined(prevRow.adjClose, prevClose);
1418|   }
1419|   if (exRow?.adjClose !== undefined) {
1420|     fEx = ratioOrUndefined(exRow.adjClose, exRow.close);
1421|   }
1422|   if (fPrev !== undefined && fEx !== undefined) {
1423|     mObserved = ratioOrUndefined(fPrev, fEx);
1424|   }
1425| 
1426|   // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
1427|   // their factor 1/r to m_observed; strip it back out (m_dist = m_obs × Πr)
1428|   // so the distribution comparison sees only the distribution factor. D is
1429|   // per share on the P_prev basis (Book §6.3), matching the stripped value.
1430|   const intervalSplits = prevRow !== undefined && exRow !== undefined
1431|     ? splitActions.filter((action) =>
1432|       action.symbol === symbol
1433|       && isValidSplit(action)
1434|       && action.exDate > prevRow.date
1435|       && action.exDate <= exRow.date)
1436|     : [];
1437|   let splitFactorProduct: Decimal | undefined;
1438|   let mDistribution = mObserved;
1439|   if (intervalSplits.length > 0 && mObserved !== undefined) {
1440|     splitFactorProduct = intervalSplits.reduce(
1441|       (product, action) => product.mul(
1442|         new Decimal(action.splitNum!.toString()).div(new Decimal(action.splitDen!.toString())),
1443|       ),
1444| gen-perf-data.mjs
1445| t010-screenshots.mjs
1446| t011-screenshots.mjs
1447| verify-fixtures.mjs
1448| verify-privacy.mjs
1449| src/core/distribution-audit.ts:431:    entry.reliableActionType && entry.actionType !== undefined
1450| src/core/distribution-audit.ts:445:      !entry.reliableActionType && entry.reliableDate && entry.exDate === date);
1451| src/core/distribution-audit.ts:447:      !entry.reliableActionType && isOtherDate(entry));
1452| src/core/distribution-audit.ts:449:      !entry.reliableActionType && !entry.reliableDate);
1453| src/core/distribution-audit.ts:468:        !row.reliableActionType || row.actionType === actionType);
1454| src/core/distribution-audit.ts:1094:    entry.reliableActionType && entry.actionType !== undefined
1455| src/core/split-audit.ts:251:    if (entry.reliableActionType && entry.actionType !== undefined
1456| src/core/split-audit.ts:854:    certain && entry.reliableActionType && entry.actionType !== undefined
1457| src/core/types.ts:259:  /** Lowercased action_type, present only when reliableActionType is true. */
1458| src/core/types.ts:270:  reliableActionType: boolean;
1459| src/io/csv.ts:611:    const reliableActionType = schema.role === 'actions'
1460| src/io/csv.ts:623:      ...(reliableActionType ? { actionType: actionTypeValue } : {}),
1461| src/io/csv.ts:626:      reliableActionType,
1462| src/worker/audit.worker.ts:71:      reliableActionType: role === 'actions',
1463| 11:| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 6 报告 `05_code_review/REVIEW_REPORT_R6.md`、修复报告 `05_code_review/FIX6_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
1464| 17:**核实方法**：协调员逐条阅读了 Astra 7 条裁定与 8 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：H-01、H-02、H-03（拆股删行变体）、H-04（A/B 双变体）、H-05（含价格删行对照通过）、H-06、H-07、H-08 均经复现确认，无 REJECTED。协调员另以 6 项探针独立抽查同 finding 内证据互斥（联合区间完整组限定、单组异日行、ROC 限定、拆股当日现金行对照、完整联合对照、不完整组对照），3 项缺陷复现与 Astra 的 H-03 同根（协调员探针在 Astra 输出完成前独立构造），3 项对照通过。两路独立探针同根命中，交叉印证。协调员另独立核实 FIX6_REPORT §4「断言改写为零」：fix6 两 commit 仅新增 3 个测试文件（fix6-regressions + 两迁移文件），迁移文件与原证据文件逐字节一致，既有测试零改写；csv.ts 仅注释变更。Astra 在临时副本中运行了自构造探针（53 组场景）与完整基线（429/429），并以 git 比对独立核实断言零改写。Astra 注明工作树无独立规格文件，规格依据为 R6 报告与 `astra_final_round6.md` 保存的章节原文，未独立核对规格哈希（如实记录）。
1465| 173:| `evidence/review/astra_output_round7.txt` | 复审完整输出原文（422,927 字节，exit 0） |
1466| 182:未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R6 报告与历史章节引用）；Astra 未重跑浏览器性能测试（核查门禁源码与历史测量记录），协调员本轮 e2e 首跑 250k perf 因负载尖峰超限（min 8204ms）、空闲重跑通过（min 5934ms，50k min 1424ms），min-of-3 口径不变；loadSeq 真实浏览器时序本轮未重测（e2e flow 11 绿）；Astra 首轮全量测试因其执行环境限制出现 oracle 子进程 EPERM，解除限制后重跑 429/429（协调员本机复跑同为 429/429）。
1467| 
1468| exec
1469| /bin/bash -lc 'npm test -- --no-cache' in /home/hatch/workspace/p048-establishment-r8
1470| codex
1471| 两份迁移测试已逐字节比对一致，fix7-2 删除的四行都属于测试辅助代码。全量首跑有 23 项被沙箱拦截 Python 调用，已启动获准的重跑。我还会单独检查同一类别内混用币种时，分类合计是否仍然可信。
1472| exec
1473| /bin/bash -lc "git grep -n 'attempts' -- tests |head -20; sed -n '234,267p' src/core/split-audit.ts; sed -n '599,616p' src/io/csv.ts; grep -nE 'K-01|unterminated|prefix' tests/unit/repro-r{4,5,6}*|head -24; sed -n '90,117p' tests/unit/audit.test.ts; sed -n '125,154p' tests/unit/fix7*; grep -n 'export function' src/core/distribution-audit.ts; head -20 src/worker/audit.worker.ts; ls node_modules/.bin |head -30" in /home/hatch/workspace/p048-establishment-r8
1474|  succeeded in 431ms:
1475| tests/privacy/perf.spec.ts:20:// Each case therefore runs three timed attempts and asserts the minimum
1476| tests/privacy/perf.spec.ts:30:  writeFileSync(PERF_LOG, 'T012 performance measurements (click Run -> results rendered, min of 3 attempts)\n');
1477| tests/privacy/perf.spec.ts:84:  const attempts: number[] = [];
1478| tests/privacy/perf.spec.ts:87:    attempts.push(elapsed);
1479| tests/privacy/perf.spec.ts:90:  const best = Math.min(...attempts);
1480| tests/privacy/perf.spec.ts:93:    `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
1481| tests/privacy/perf.spec.ts:95:  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1482|   bounds: WindowBounds,
1483|   droppedPrices: readonly DroppedRow[],
1484|   droppedActions: readonly DroppedRow[],
1485| ): AffectingDroppedRow[] {
1486|   const affecting: AffectingDroppedRow[] = [];
1487|   for (const entry of droppedPrices) {
1488|     if (droppedSymbolExcluded(entry, symbol)) continue;
1489|     const inScope = entry.reliableDate && entry.date !== undefined
1490|       ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
1491|       : undefined;
1492|     if (inScope === false) continue;
1493|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1494|   }
1495|   for (const entry of droppedActions) {
1496|     // Reliably-known cash rows cannot affect a split factor; split
1497|     // records and rows whose type is unrecognized or unreliable
1498|     // (possibly splits) can.
1499|     if (entry.reliableActionType && entry.actionType !== undefined
1500|       && CASH_ACTION_TYPES.has(entry.actionType)) continue;
1501|     if (droppedSymbolExcluded(entry, symbol)) continue;
1502|     const inScope = entry.reliableDate && entry.exDate !== undefined
1503|       ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
1504|       : undefined;
1505|     if (inScope === false) continue;
1506|     affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1507|   }
1508|   return affecting;
1509| }
1510| 
1511| function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
1512|   return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
1513| }
1514| 
1515| /**
1516|     }
1517|     const dateField = schema.role === 'prices' ? 'date'
1518|       : schema.role === 'intraday' ? 'session_date' : 'ex_date';
1519|     const dateValue = rawDate(cells, dateField);
1520|     const reliableDate = fieldClean(dateField) && dateValue !== undefined;
1521|     const actionTypeValue = schema.role === 'actions'
1522|       ? rawValue(cells, 'action_type')?.toLowerCase()
1523|       : undefined;
1524|     // Fix-4 K-06: action_type reliability uses the field's formal
1525|     // validation (membership in ACTION_TYPES), the same standard as
1526|     // calendar validity for dates. An enum-invalid value such as
1527|     // "mistyped" is unreliable attribution, never a known type.
1528|     const reliableActionType = schema.role === 'actions'
1529|       && fieldClean('action_type') && actionTypeValue !== undefined
1530|       && (ACTION_TYPES as readonly string[]).includes(actionTypeValue);
1531|     result.droppedRows.push({
1532|       role: schema.role,
1533|       file: fileName,
1534| tests/unit/repro-r4-astra.test.ts:2:// K-01..K-06 (evidence/review/astra_final_round4.md). Assertions
1535| tests/unit/repro-r4-astra.test.ts:82:describe('K-01 ragged + unterminated quote defeats per-field reliability', () => {
1536| tests/unit/repro-r4-astra.test.ts:83:  it('A: extra leading cell + unterminated last field must downgrade both symbols (split + session)', async () => {
1537| tests/unit/repro-r4-astra.test.ts:95:    // the last field is unterminated; the row may be X's.
1538| tests/unit/repro-r4-astra.test.ts:111:  it('C: misaligned cash row + unterminated tail must downgrade X distribution', async () => {
1539| tests/unit/repro-r4-astra.test.ts:144:    // 7 cells vs 6-column header with unterminated tail: the
1540| tests/unit/repro-r4-astra.test.ts:150:  it('E: misaligned intraday row + unterminated tail must downgrade X session', async () => {
1541| tests/unit/repro-r4-astra.test.ts:163:  it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
1542| tests/unit/repro-r4-astra.test.ts:166:    // while the true symbol X sits in the open column. The prefix
1543| tests/unit/repro-r4-coordinator.test.ts:9:// the fix-3 deviation-1 first-record prefix reliability that K-01
1544| tests/unit/repro-r4-coordinator.test.ts:253:  it('Q10 unterminated first data record swallows the tail; rowCount reconciles', async () => {
1545| tests/unit/repro-r4-coordinator.test.ts:264:    // Fix-4 K-01 rewrite (was: the first record keeps pre-quote
1546| tests/unit/repro-r4-coordinator.test.ts:269:    // header) keeps prefix reliability.
1547| tests/unit/repro-r4-coordinator.test.ts:273:    // Exactly one unterminated-quote issue, anchored at the first line.
1548| tests/unit/repro-r4-coordinator.test.ts:279:  it('Q11 unterminated at tail with no swallowed lines: alignment unprovable, every symbol downgrades', async () => {
1549| tests/unit/repro-r4-coordinator.test.ts:291:    // Fix-4 K-01 rewrite (was: symbol/date reliable, Y and Z stay
1550| tests/unit/repro-r4-coordinator.test.ts:316:    // Intraday: a row with an unterminated quote in the timestamp
1551| tests/unit/repro-r4-coordinator.test.ts:317:    // field swallows an X bar. Fix-4 K-01 rewrite (was: the first
1552| tests/unit/repro-r5-coordinator.test.ts:79:  it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
1553| 
1554|     expect(validateAuditReportShape(report)).toEqual([]);
1555|     expect(report.rawDataModified).toBe(false);
1556|     expect(report.appVersion).toBe(APP_VERSION);
1557|     expect(report.createdAt).toBe(CREATED_AT);
1558| 
1559|     const summaryTotal = Object.values(report.summary).reduce((sum, count) => sum + count, 0);
1560|     expect(summaryTotal).toBe(report.findings.length);
1561|     expect(report.findings.length).toBeGreaterThan(0);
1562| 
1563|     for (const finding of report.findings) {
1564|       expect(finding.supportingEvidence.length).toBeGreaterThan(0);
1565|       expect(finding.counterEvidence.length).toBeGreaterThan(0);
1566|       expect(finding.alternatives.length).toBeGreaterThan(0);
1567|       expect(finding.missingEvidence.length).toBeGreaterThan(0);
1568|       for (const evidence of [...finding.supportingEvidence, ...finding.counterEvidence]) {
1569|         expect(evidence.rowRefs.length).toBeGreaterThan(0);
1570|         expect(evidence.formulaId.length).toBeGreaterThan(0);
1571|       }
1572|       expect(finding.severity).toBe(severityForStatus(finding.status, finding.category));
1573|     }
1574| 
1575|     const multiset = report.findings
1576|       .map((finding) => `${finding.category}:${finding.status}`)
1577|       .sort();
1578|     expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
1579|     // The fixture's declared expected status is part of the multiset, and
1580|     // no fixture expects a CONFIRMED finding: erroneous CONFIRMED count 0.
1581| 
1582|   it('still proves a same-currency negative ordinary amount', async () => {
1583|     const [finding] = await runWorker('fix7-negative-control', [
1584|       'X,2026-03-10,cash_dividend,2,,,USD',
1585|       'X,2026-03-10,capital_gain_distribution,3,,,USD',
1586|     ]);
1587|     expect(finding!.status).toBe('INDETERMINATE');
1588|     expect(finding!.counterEvidence.find((item) => item.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')?.observed)
1589|       .toBe('cashDividend=2, capitalGain=3, derivedOrdinary=-1');
1590|   });
1591| 
1592|   it('reports every applicable joint blocker without suppressing an internally comparable contradiction', async () => {
1593|     const findings = await runWorker('fix7-joint-blockers', [
1594|       'X,2026-03-10,cash_dividend,-1,,,USD',
1595|       'X,2026-03-11,cash_dividend,2,,,USD',
1596|       'X,2026-03-11,capital_gain_distribution,3,,,USD',
1597|       'X,2026-03-12,cash_dividend,4,,,EUR',
1598|     ]);
1599|     const negative = findings.find((finding) => finding.eventDate === '2026-03-11')!;
1600|     expect(negative.counterEvidence.map((item) => item.formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
1601|     const joint = negative.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
1602|     expect(joint.observed).toBe(
1603|       '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown; '
1604|       + '2026-03-12: D=4, multiplier=unknown',
1605|     );
1606|     expect(joint.explanation).toContain('The joint comparison cannot be completed because the marked ex-date amounts are unknown.');
1607|     expect(joint.explanation).toContain('The references include dropped records that may add amounts.');
1608|     expect(joint.explanation).toContain('Conflicting currencies prevent comparing amounts with prices.');
1609|     expect(joint.explanation).toContain('The INCLUDES_CAPITAL_GAINS theory is negated for ex-date 2026-03-11');
1610|     expect(joint.explanation).not.toContain('multiplied together and compared once');
1611| 1060:export function checkDistributionEvents(
1612| // Single dedicated audit worker (Book §4.1 step 5, Plan T010).
1613| //
1614| // handleAuditRequest holds the testable pipeline; the self.onmessage wiring
1615| // at the bottom only exists inside a real worker scope. Parsing happens
1616| // here (not on the main thread) so the report manifest hashes the untouched
1617| // source bytes and Decimal/bigint values never cross structured-clone.
1618| import { runAudit } from '../core/audit';
1619| import { decimalToString } from '../core/decimal';
1620| import type {
1621|   AuditInput,
1622|   CorporateAction,
1623|   DroppedRow,
1624|   FileParseResult,
1625|   IntradayBar,
1626|   PriceRow,
1627|   ValidationIssue,
1628| } from '../core/types';
1629| import { validateActions, validateIntradayRows, validatePriceRows } from '../core/validate';
1630| import { parseActionsBytes, parseIntradayBytes, parsePricesBytes } from '../io/csv';
1631| import { buildManifestEntry } from '../io/export';
1632| baseline-browser-mapping
1633| browserslist
1634| esbuild
1635| jsesc
1636| json5
1637| nanoid
1638| parser
1639| playwright
1640| playwright-core
1641| rollup
1642| semver
1643| tsc
1644| tsserver
1645| update-browserslist-db
1646| vite
1647| vitest
1648| why-is-node-running
1649| 
1650| exec
1651| /bin/bash -lc "sed -n '2,60p' tests/unit/fix7-regressions.test.ts | sed 's/return result.report.findings.*/return result.report;/' > /tmp/r8src; tail -3 /tmp/r8src; sed -n '46,122p' tests/privacy/perf.spec.ts; sed -n '79,120p' tests/unit/repro-r5-coordinator*; sed -n '1060,1069p' src/core/distribution-audit.ts; grep -nE 'split|anchor' src/core/split-audit.ts|tail -26; grep -nE 'mixed|currency|币种' docs/*.md|head -12; git grep -n 'SUSPECTED_ANOMALY' src/core/types.ts" in /home/hatch/workspace/p048-establishment-r8
1652|  succeeded in 503ms:
1653|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
1654|   return result.report;
1655| }
1656| }
1657| 
1658| async function timedAttempt(page: Page, files: Record<string, string>, expectation: PerfExpectation): Promise<number> {
1659|   await openApp(page);
1660|   for (const [role, path] of Object.entries(files)) {
1661|     await page.getByTestId(`file-${role}`).setInputFiles(path);
1662|     // Wait until the slot has actually read and mapped the file: the
1663|     // Continue button can enable on the prices slot alone while a large
1664|     // intraday file is still being read, which would silently time a
1665|     // prices-only audit (observed: a bogus 320 ms "250k" attempt).
1666|     await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
1667|     await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
1668|   }
1669|   await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
1670|   await goToProfile(page);
1671|   const started = Date.now();
1672|   await page.getByTestId('run-audit').click();
1673|   await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
1674|   const elapsed = Date.now() - started;
1675|   await expect(page.getByTestId('error-box')).toHaveCount(0);
1676|   // Prove the timed run really audited the intended input volume: the
1677|   // manifest rowCounts must match the generated files exactly.
1678|   for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
1679|     await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
1680|   }
1681|   if (expectation.expectSplitFinding) {
1682|     await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
1683|   }
1684|   return elapsed;
1685| }
1686| 
1687| async function perfGate(
1688|   page: Page,
1689|   files: Record<string, string>,
1690|   limitMs: number,
1691|   label: string,
1692|   expectation: PerfExpectation,
1693| ): Promise<void> {
1694|   const attempts: number[] = [];
1695|   for (let i = 0; i < 3; i += 1) {
1696|     const elapsed = await timedAttempt(page, files, expectation);
1697|     attempts.push(elapsed);
1698|     appendFileSync(PERF_LOG, `${label} attempt ${i + 1}: ${elapsed} ms (loadavg ${loadAverage()})\n`);
1699|   }
1700|   const best = Math.min(...attempts);
1701|   appendFileSync(
1702|     PERF_LOG,
1703|     `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
1704|   );
1705|   expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1706|     .toBeLessThanOrEqual(limitMs);
1707| }
1708| 
1709| test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
1710|   test.setTimeout(300_000);
1711|   const consoleErrors = watchConsoleErrors(page);
1712|   await perfGate(
1713|     page,
1714|     { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
1715|     5_000,
1716|     '50000 daily rows',
1717|     { rowCounts: { prices: '50000' } },
1718|   );
1719|   await screenshot(page, 'T012-perf-50000-daily.png');
1720|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1721| });
1722| 
1723| test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
1724|   test.setTimeout(300_000);
1725|   const consoleErrors = watchConsoleErrors(page);
1726|   await perfGate(
1727|     page,
1728|     {
1729|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
1730|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1731|     },
1732|     8_000,
1733|   it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
1734|     const report = await runWorker('r5q1', [
1735|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,"2']) },
1736|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
1737|     ]);
1738|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
1739|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
1740|   });
1741| 
1742|   it('Q2 cells>header with quote in final present column: count unprovable, both downgrade', async () => {
1743|     const report = await runWorker('r5q2', [
1744|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,50,"2']) },
1745|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
1746|     ]);
1747|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
1748|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['INDETERMINATE']);
1749|   });
1750| 
1751|   it('Q3 malformed trailing quote in volume only, cells==header: precise X downgrade', async () => {
1752|     const report = await runWorker('r5q3', [
1753|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,"2"junk']) },
1754|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
1755|     ]);
1756|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
1757|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
1758|   });
1759| 
1760|   it('Q4 malformed symbol quote, reliable date outside windows: no downgrade', async () => {
1761|     const report = await runWorker('r5q4', [
1762|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['"X"junk,2026-01-05,50,50,50,50,50,2']) },
1763|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
1764|     ]);
1765|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['CONSISTENT']);
1766|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
1767|   });
1768| 
1769|   it('Q4b malformed symbol quote, reliable date inside windows: cross-symbol downgrade', async () => {
1770|     const report = await runWorker('r5q4b', [
1771|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['"X"junk,2026-03-10,50,50,50,50,50,2']) },
1772|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
1773|     ]);
1774|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
1775| export function checkDistributionEvents(
1776|   prices: readonly PriceRow[],
1777|   actions: readonly CorporateAction[],
1778|   config: AuditConfig,
1779|   droppedActions: readonly DroppedRow[] = [],
1780|   droppedPrices: readonly DroppedRow[] = [],
1781|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
1782| ): DistributionCheck[] {
1783|   const pricesBySymbol = new Map<string, PriceRow[]>();
1784|   for (const row of prices) {
1785| 989:    missingEvidence.push(`${offDateSplitSentences} ${splitRecordNeeded}`);
1786| 993:      missingEvidence.push(`${offDateUnknownSentences} ${splitRecordNeeded}`);
1787| 1008:        'The window-median volume ratio weakly corroborates the candidate split ratio; '
1788| 1009:        + 'volume corroboration alone cannot confirm a split.',
1789| 1020:        'The window-median volume ratio does not support the candidate split ratio.',
1790| 1049:    singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
1791| 1060:    // Hard cap (Book §0.3): without an action record a split-like jump is at
1792| 1073: * Detects split-like price jumps per symbol. Recorded splits without a
1793| 1074: * split-like jump are covered by checkSplitEvents, not by this scan.
1794| 1075: * Adjacent unrecorded anchors (index gap at most the window size) merge
1795| 1077: * isolated from neighboring anchors so adjacent events cannot contaminate
1796| 1097:    const anchors = findAnchors(rows, actions, config);
1797| 1098:    const splitExDates = [...new Set(
1798| 1107:      const firstPosition = anchors.indexOf(cluster[0]!);
1799| 1108:      const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
1800| 1117:    for (let position = 0; position < anchors.length; position += 1) {
1801| 1118:      const anchor = anchors[position]!;
1802| 1119:      if (anchor.record !== undefined) {
1803| 1120:        flushCluster(anchor.index);
1804| 1123:          anchor,
1805| 1124:          position > 0 ? anchors[position - 1]!.index : undefined,
1806| 1125:          position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
1807| 1126:          splitExDates,
1808| 1135:      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
1809| 1136:        flushCluster(anchor.index);
1810| 1138:      cluster.push(anchor);
1811| 125:| `currency` | `string` | No | `currency` | Source currency for the price values. |
1812| 139:| `currency` | `string` | No | `currency` | Source currency of the cash amount. |
1813| 254:**Validation status grading (T013 R-14, completed by fix-2 N-06).** A validation `WARNING` becomes `SUSPECTED_ANOMALY` (severity `LOW`). A validation `ERROR` becomes `CONFIRMED_INCONSISTENCY` only for deterministic data contradictions — parsed values that violate a formula or domain rule on their face (negative volume, non-positive price, OHLC relations, duplicate keys, cash amount ≤ 0, split direction/ratio contradictions, currency conflicts). Parse failures — `INVALID_NUMBER` and every other unparseable value (bad date or timestamp formats, ragged rows, malformed CSV) — and input insufficiency (missing, oversized, or structurally ambiguous input) become `INDETERMINATE`, because they confirm nothing about the audited values. Every code emitted by `src/io/csv.ts` and `src/core/validate.ts` is classified in exactly one set in `src/core/evidence.ts` (`CONFIRMED_VALIDATION_CODES` / `INDETERMINATE_VALIDATION_CODES` / `WARNING_VALIDATION_CODES`); a unit test enumerates the emitted codes and fails on any unclassified code, and an unlisted code defaults to `INDETERMINATE` at runtime.
1814| src/core/types.ts:4:  'CONFIRMED_INCONSISTENCY', 'SUSPECTED_ANOMALY', 'CONSISTENT', 'INDETERMINATE',
1815| 
1816|  succeeded in 22958ms:
1817| 
1818| > actionaudit@0.1.0 test
1819| > vitest run --no-cache
1820| 
1821| 
1822|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r8
1823| 
1824| 
1825|  Test Files  45 passed (45)
1826|       Tests  462 passed (462)
1827|    Start at  07:29:11
1828|    Duration  21.80s (tests 82%, import 14%, transform 2%, worker 2%)
1829| 
1830|     Isolate  45 workers spawned · ~559ms startup each (spawn + environment, per file)
1831|              at least ~7.82s faster with isolate: false — reuses workers across files instead of one per file
1832| 
1833| 
1834| exec
1835| /bin/bash -lc "tail -10 tests/privacy/perf*; grep -nE 'split|50_000|250_000|jump' scripts/gen-perf*; grep -nE 'aligned|fieldClean|unterminated' src/io/csv.ts|tail -15; sed -n '280,312p;635,659p' src/core/split-audit.ts; sed -n '130,151p' src/core/distribution-audit.ts; grep -nE 'sort|manifest|Id|ID' src/core/audit.ts src/io/export.ts |head -24; ls docs" in /home/hatch/workspace/p048-establishment-r8
1836|  succeeded in 1ms:
1837|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
1838|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1839|     },
1840|     8_000,
1841|     '250000 intraday rows',
1842|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1843|   );
1844|   await screenshot(page, 'T012-perf-250000-intraday.png');
1845|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1846| });
1847| 11:// (parse -> validate -> split/distribution/session scans -> report)
1848| 30:  for (let i = 0; i < 50_000; i += 1) {
1849| 38:// R-25: a 2:1 split is planted at day 1250 (close 100 -> 50, volume
1850| 40:// bars switch to post-split values the same day, keeping every session
1851| 266:          records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
1852| 274:      records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
1853| 451:  // an unterminated record counting once per physical line it
1854| 484:    // Lines swallowed by an unterminated quote in the header itself
1855| 559:    // field counts, not just the first), when an unterminated quote
1856| 563:    // header field count AND the field sits before any unterminated
1857| 566:    // record). Fix-3 exempted unterminated records from the count
1858| 576:    const fieldClean = (field: string): boolean => {
1859| 582:      if (tokenized.unterminatedFieldIndex !== undefined
1860| 583:        && columnIndex >= tokenized.unterminatedFieldIndex) return false;
1861| 594:      reliableSymbol = fieldClean('symbol') && value !== undefined;
1862| 603:    const reliableDate = fieldClean(dateField) && dateValue !== undefined;
1863| 612:      && fieldClean('action_type') && actionTypeValue !== undefined
1864| 637:      // Fix-2 N-11: a malformed or unterminated quote drops only its
1865| 640:      // M-02: an unterminated quote keeps CSV semantics (content runs
1866| 
1867| function droppedWindowEvidence(
1868|   dropped: readonly AffectingDroppedRow[], rowRefs: RowRef[], hasMedians: boolean,
1869| ): { evidence: EvidenceItem; missing: string } {
1870|   const prices = dropped.filter(({ entry }) => entry.role === 'prices');
1871|   const actions = dropped.filter(({ entry }) => entry.role === 'actions');
1872|   const coverage = `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}`;
1873|   const explanation: string[] = [`${coverage}.`];
1874|   const missing: string[] = [
1875|     `${coverage} and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}).`,
1876|   ];
1877|   if (prices.length > 0) {
1878|     const certain = prices.some((row) => row.certain);
1879|     const priceInput = certain ? 'The window price input is incomplete.' : 'The window price input may be incomplete.';
1880|     explanation.push(hasMedians
1881|       ? certain
1882|         ? 'The dropped price input means the window medians were computed from incomplete input.'
1883|         : 'The dropped price input means the window medians may rest on incomplete input.'
1884|       : priceInput);
1885|     missing.push(priceInput);
1886|   }
1887|   if (actions.length > 0) {
1888|     const actionInput = actions.some((row) => row.certain)
1889|       ? 'The corporate-action input for the window is incomplete.'
1890|       : 'The corporate-action input for the window may be incomplete.';
1891|     explanation.push(actionInput);
1892|     missing.push(actionInput);
1893|   }
1894|   return {
1895|     evidence: {
1896|       formulaId: 'SPLIT.DROPPED_ROWS',
1897|       observed: droppedEvidenceText(dropped),
1898|       rowRefs,
1899|     : 'CONTRADICTS';
1900| }
1901| 
1902| interface JumpAnchor {
1903|   /** Index of the first post-jump row. */
1904|   index: number;
1905|   singleDayRatio: Decimal;
1906|   record?: ValidSplitAction;
1907| }
1908| 
1909| function findAnchors(
1910|   rows: PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
1911| ): JumpAnchor[] {
1912|   const anchors: JumpAnchor[] = [];
1913|   for (let index = 1; index < rows.length; index += 1) {
1914|     const previous = rows[index - 1]!;
1915|     const current = rows[index]!;
1916|     if (previous.close.lte(0) || current.close.lte(0)) continue;
1917|     const singleDayRatio = previous.close.div(current.close);
1918|     // Anchor on an actual overnight jump; the window median below does the scoring.
1919|     if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
1920|     const record = actions
1921|       .filter(isValidSplitAction)
1922|       .filter((action) =>
1923|         action.symbol === current.symbol
1924| 
1925| function groupCashActions(actions: readonly CorporateAction[]): DistributionGroup[] {
1926|   const groups = new Map<string, DistributionGroup>();
1927|   for (const action of actions) {
1928|     if (!CASH_ACTION_TYPES.has(action.actionType)) continue;
1929|     const key = `${action.symbol}\u0000${action.exDate}`;
1930|     const group = groups.get(key) ?? { symbol: action.symbol, exDate: action.exDate, actions: [] };
1931|     group.actions.push(action);
1932|     groups.set(key, group);
1933|   }
1934|   return [...groups.values()].sort((a, b) =>
1935|     compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1936| }
1937| 
1938| function amountOf(actions: readonly CorporateAction[], actionType: string): Decimal {
1939|   return sumDecimals(
1940|     actions
1941|       .filter((action) => action.actionType === actionType)
1942|       .map((action) => action.cashAmount ?? new Decimal(0)),
1943|   );
1944| }
1945| 
1946| src/core/audit.ts:36:  VALIDATION: 3,
1947| src/core/audit.ts:56: * VALIDATION), then symbol, event date, and the first supporting row
1948| src/core/audit.ts:72:function findingId(index: number): string {
1949| src/core/audit.ts:108:  manifest: readonly InputManifestEntry[],
1950| src/core/audit.ts:112:    const entry = manifest.find((candidate) => candidate.role === role);
1951| src/core/audit.ts:115:  const unavailableIdentities = new Set<string>();
1952| src/core/audit.ts:122:    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
1953| src/core/audit.ts:132:    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
1954| src/core/audit.ts:135:    unavailableIdentities.add(identity);
1955| src/core/audit.ts:141:        ? ' The manifest rowCount is capped at the row limit plus one (limit '
1956| src/core/audit.ts:151:      if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
1957| src/core/audit.ts:156:  limitations.push(...[...files].sort(compareText).map((file) =>
1958| src/core/audit.ts:167:function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
1959| src/core/audit.ts:168:  return [...manifest]
1960| src/core/audit.ts:170:    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
1961| src/core/audit.ts:215:    .sort(compareDrafts)
1962| src/core/audit.ts:216:    .map((draft, index) => ({ id: findingId(index), ...draft }));
1963| src/core/audit.ts:222:    inputManifest: sortedManifest(input.manifest),
1964| src/core/audit.ts:226:    limitations: [...staticLimitations(), ...errorFileLimitations(issues, unavailableFiles, input.manifest, notProvidedFiles)],
1965| src/io/export.ts:11:// manifest) and the Book §7.4 JSON serialization. T011 adds the HTML and
1966| src/io/export.ts:30: * Builds one input-manifest entry. `rowCount` is the number of data
1967| src/io/export.ts:52:    formula_id: item.formulaId,
1968| src/io/export.ts:82: * undefined, and `raw_data_modified` always false. Identical reports
1969| src/io/export.ts:90:    input_manifest: report.inputManifest.map((entry) => ({
1970| DATA_DICTIONARY.md
1971| 
1972| exec
1973| /bin/bash -lc "cat >> /tmp/r8src <<'EOF'
1974| import {serializeReport} from '../../src/io/export';
1975| import {checkDistributionEvents} from '../../src/core/distribution-audit';
1976| import Decimal from 'decimal.js';
1977| const types={c:'cash_dividend',g:'capital_gain_distribution',r:'return_of_capital',u:'unknown_cash_distribution',m:'mistyped',s:'stock_split'};
1978| const data={base:'c2 g3e 1c4',single:'c2 g3e',same:'c2 c3e g1',roc:'r2 r3e c2',blank:'c2b g3e',blankOk:'c2b g1e',blankBad:'c4b g1e',neg:'c2 g3',dual:'g3 1g4',joint:'c2 1g3',zero:'c2 g2 1c3',all:'c-1 1c2 1g3 2c4e',other:'c2 1c4e',rocd:'c2 g3 rX',rocp:'c2 rX 1c4',cash:'c2 g3 cX',gain:'c2 g3 gX',unk:'c2 g3 uX',untyped:'c2 g3 m1',missing:'c2 g_',off:'c2 1cX',undated:'c2 ?gX',ordinary:'c2 g3',ordinaryMix:'c2 c3e',mix:'c2 g3e cX 1c4',mix2:'c2 g3e 1g3 2cX',onlyroc:'c2 1rX',onlyu:'c2 1uX',split:'c2 s_',splitU:'c2 m1 1c2'};
1979| for(const [k,v] of Object.entries(data)){
1980| INCLUDES.dividendsFieldSemantics=k.startsWith('ordinary')?'ORDINARY_ONLY':'INCLUDES_CAPITAL_GAINS';
1981| let rows=v.split(' ').map(a=>{let [,d,t,n,b]=a.match(/"'^([12?]?)(.)(-?'"\\w)(.*)"'$/);return '"'X,'+(d==='?'?'bad':'2026-03-1'+(d||0))+','+types[t]+','+(n==='_'?'':n)+',,,'+({e:'EUR',b:''}[b]??'USD')});
1982| let run=async()=>{let r=await runWorker(k,rows,DISTRIBUTION_PRICES.map(x=>k.startsWith('blank')?x.replace('USD','EUR'):x));r.createdAt='2026-01-01T00:00:00Z';return r};
1983| let r=await run();if(serializeReport(r)"'!==serializeReport(await run()))throw Error(k);console.log(JSON.stringify([k,r.findings.filter(f=>f.category==='"'DISTRIBUTION')]))}
1984| INCLUDES.dividendsFieldSemantics='INCLUDES_CAPITAL_GAINS';
1985| for(const [k,rows] of Object.entries({A:[',2026-03-06,stock_split,,2,1,USD'],B:[',2026-03-06,stock_split,,2,1,USD','X,2026-03-09,mistyped,2,,,USD'],event:[',2026-03-06,stock_split,,2,1,USD','X,2026-03-10,mistyped,2,,,USD'],rag:[',2026-03-06,stock_split,,2,1,USD','X,2026-03-09,mistyped,2,,,USD,extra'],outside:['X,2026-03-10,stock_split,,2,1,USD']})){
1986| let run=async()=>{let r=await runWorker(k,rows,k==='outside'?[...SPLIT_PRICES,'X,2025-01-01,bad,1,1,1,1,1,USD']:SPLIT_PRICES);r.createdAt='2026-01-01T00:00:00Z';return r};let r=await run();if(serializeReport(r)"'!==serializeReport(await run()))throw Error(k);console.log(JSON.stringify([k,r.findings.filter(f=>f.category==='"'SPLIT')]))}
1987| let acts=['cash_dividend','capital_gain_distribution'].map((actionType,i)=>({symbol:'X',exDate:'2026-03-10',actionType,cashAmount:i?new Decimal(3):undefined,row:i+2,file:'a'}));
1988| console.log(JSON.stringify(['core',checkDistributionEvents([],acts,INCLUDES)]))
1989| EOF
1990| node_modules/.bin/esbuild --loader=ts --sourcefile=tests/unit/probe.ts --bundle --platform=node --format=esm --outfile=/tmp/r8.mjs < /tmp/r8src; node /tmp/r8.mjs >/tmp/probes; wc -l /tmp/probes" in /home/hatch/workspace/p048-establishment-r8
1991|  succeeded in 86ms:
1992| ✘ [ERROR] Could not resolve "../../src/core/types"
1993| 
1994|     tests/unit/probe.ts:1:74:
1995|       1 │ ... type AuditConfig, type AuditFinding } from '../../src/core/types';
1996|         ╵                                                ~~~~~~~~~~~~~~~~~~~~~~
1997| 
1998| ✘ [ERROR] Could not resolve "../../src/worker/audit.worker"
1999| 
2000|     tests/unit/probe.ts:2:35:
2001|       2 │ import { handleAuditRequest } from '../../src/worker/audit.worker';
2002|         ╵                                    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
2003| 
2004| ✘ [ERROR] Could not resolve "../../src/io/export"
2005| 
2006|     tests/unit/probe.ts:60:30:
2007|       60 │ import {serializeReport} from '../../src/io/export';
2008|          ╵                               ~~~~~~~~~~~~~~~~~~~~~
2009| 
2010| ✘ [ERROR] Could not resolve "../../src/core/distribution-audit"
2011| 
2012|     tests/unit/probe.ts:61:38:
2013|       61 │ ...checkDistributionEvents} from '../../src/core/distribution-audit';
2014|          ╵                                  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
2015| 
2016| 4 errors
2017| node:internal/modules/cjs/loader:1568
2018|   throw err;
2019|   ^
2020| 
2021| Error: Cannot find module '/tmp/r8.mjs'
2022|     at Module._resolveFilename (node:internal/modules/cjs/loader:1564:15)
2023|     at wrapResolveFilename (node:internal/modules/cjs/loader:1118:27)
2024|     at defaultResolveImplForCJSLoading (node:internal/modules/cjs/loader:1142:10)
2025|     at resolveForCJSWithHooks (node:internal/modules/cjs/loader:1169:12)
2026|     at Module._load (node:internal/modules/cjs/loader:1341:5)
2027|     at wrapModuleLoad (node:internal/modules/cjs/loader:261:19)
2028|     at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
2029|     at node:internal/main/run_main_module:33:47 {
2030|   code: 'MODULE_NOT_FOUND',
2031|   requireStack: []
2032| }
2033| 
2034| Node.js v24.22.1
2035| 0 /tmp/probes
2036| 
2037| exec
2038| /bin/bash -lc "cd tests/unit; ../../node_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r8.mjs < /tmp/r8src; node /tmp/r8.mjs >/tmp/probes; python3 - <<'PY'
2039| import json
2040| d=dict(map(json.loads,open('/tmp/probes')))
2041| for k,l in d.items():
2042|  f=l[0];print(k,f.get('status'),*[e.get('observed') for e in f['supportingEvidence']+f['counterEvidence'] if e['formulaId'].split('.')[-1] in ('ACTION_RECORD','INTERVAL_JOINT','RECORD_EXISTENCE_UNKNOWN','FIELD_SEMANTICS_CONTRADICTION','RETURN_OF_CAPITAL')])
2043| for k in ['base','cash','core','B','onlyroc','mix2']:
2044|  f=d[k][0];print(k,f.get('hypothesis'),f['missingEvidence'],[e['explanation'] for e in f['supportingEvidence'] if 'JOINT' in e['formulaId']])
2045| PY" in /home/hatch/workspace/p048-establishment-r8
2046|  succeeded in 392ms:
2047| 
2048|   ../../../../../../tmp/r8.mjs  229.2kb
2049| 
2050| ⚡ Done in 45ms
2051| base INDETERMINATE cashDividend=2, ordinary=not computable (conflicting currencies), capitalGain=3, returnOfCapital=0, unknown=0 2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown
2052| single INDETERMINATE cashDividend=2, ordinary=not computable (conflicting currencies), capitalGain=3, returnOfCapital=0, unknown=0
2053| same INDETERMINATE cashDividend=5, ordinary=not computable (conflicting currencies), capitalGain=1, returnOfCapital=0, unknown=0
2054| roc INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=5, unknown=0 5
2055| blank INDETERMINATE cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 cashDividend=2, capitalGain=3, derivedOrdinary=-1
2056| blankOk CONSISTENT cashDividend=2, ordinary=1, capitalGain=1, returnOfCapital=0, unknown=0
2057| blankBad CONFIRMED_INCONSISTENCY cashDividend=4, ordinary=3, capitalGain=1, returnOfCapital=0, unknown=0
2058| neg INDETERMINATE cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 cashDividend=2, capitalGain=3, derivedOrdinary=-1
2059| dual INDETERMINATE cashDividend=0, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0 2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown cashDividend=0, capitalGain=3, derivedOrdinary=-3
2060| joint INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown
2061| zero CONFIRMED_INCONSISTENCY cashDividend=2, ordinary=0, capitalGain=2, returnOfCapital=0, unknown=0 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=3, multiplier=0.97
2062| all INDETERMINATE amounts unknown (no usable cash distribution record) 2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown; 2026-03-12: D=4, multiplier=unknown
2063| other INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 2026-03-10: D=2, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown
2064| rocd INDETERMINATE cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) cashDividend=2, capitalGain=3, derivedOrdinary=-1
2065| rocp INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=4, multiplier=0.96
2066| cash INDETERMINATE cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)
2067| gain INDETERMINATE cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)
2068| unk INDETERMINATE cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) cashDividend=2, capitalGain=3, derivedOrdinary=-1
2069| untyped INDETERMINATE cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)
2070| missing INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)
2071| off INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown
2072| undated INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)
2073| ordinary CONFIRMED_INCONSISTENCY cashDividend=2, ordinary=2, capitalGain=3, returnOfCapital=0, unknown=0
2074| ordinaryMix INDETERMINATE cashDividend=5, ordinary=5, capitalGain=0, returnOfCapital=0, unknown=0
2075| mix INDETERMINATE cashDividend=2, ordinary=not computable (conflicting currencies), capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) 2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown
2076| mix2 INDETERMINATE cashDividend=2, ordinary=not computable (conflicting currencies), capitalGain=3, returnOfCapital=0, unknown=0 2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown; 2026-03-12: D=unknown, multiplier=unknown
2077| onlyroc INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1
2078| onlyu INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1
2079| split INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0
2080| splitU INDETERMINATE cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) 2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=2, multiplier=0.98
2081| A SUSPECTED_ANOMALY no split record for the event date; symbol attribution of off-date dropped row(s) undetermined (dropped action rows: MISSING_SYMBOL at actions:actions.csv:2)
2082| B SUSPECTED_ANOMALY no split record for the event date; symbol attribution of off-date dropped row(s) undetermined (dropped action rows: MISSING_SYMBOL at actions:actions.csv:2)
2083| event SUSPECTED_ANOMALY split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at actions:actions.csv:3)
2084| rag SUSPECTED_ANOMALY split record existence undetermined (dropped action rows: RAGGED_ROW at actions:actions.csv:3)
2085| outside INDETERMINATE 2:1
2086| core None cashDividend=0, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0
2087| base X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary not computable (conflicting currencies), capital gain 3). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. ['Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'] ['Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers would be combined into a single product for one comparison. The joint comparison cannot be completed. Conflicting currencies prevent comparing amounts with prices.']
2088| cash X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary -1, capital gain 3, usable records only (dropped rows may add unknown amounts)). ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash amounts for 2026-03-10 are unknown.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash total is unknown because dropped rows may add to the cash total.'] []
2089| core None ['No price row before the ex-date provides the previous close P_prev.', 'No price row on or after the ex-date provides the ex-date adjustment factor.', 'A cash distribution record is missing its cash amount.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash total is unknown because a usable record is missing its cash amount.'] []
2090| B X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record for the event date. The dropped rows with unresolved symbol attribution are reliably dated 2026-03-06. Whether they belong to this symbol cannot be determined. ['The dropped row(s) with unresolved symbol attribution (MISSING_SYMBOL at actions:actions.csv:2) are reliably dated 2026-03-06 and cannot be records for the event date. Whether they belong to this symbol cannot be determined. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.', '2 dropped row(s) fall in the judged window (actions:actions.csv:3) and may fall in the judged window (attribution unknown) (actions:actions.csv:2) and were dropped before the audit (MISSING_SYMBOL, UNKNOWN_ACTION_TYPE). The corporate-action input for the window is incomplete.'] []
2091| onlyroc X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash record dated 2026-03-11 belongs to another ex-date of the interval and its amount is unknown.'] ['Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers would be combined into a single product for one comparison. The joint comparison cannot be completed. Other distribution amounts are unknown.']
2092| mix2 X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary not computable (conflicting currencies), capital gain 3). Ex-dates 2026-03-10, 2026-03-11, 2026-03-12 share one observation interval and are judged jointly. ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash record dated 2026-03-12 belongs to another ex-date of the interval and its amount is unknown.', 'Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'] ['Ex-dates 2026-03-10, 2026-03-11, 2026-03-12 share one observation interval, so their multipliers would be combined into a single product for one comparison. The joint comparison cannot be completed because the marked ex-date amounts are unknown. Conflicting currencies prevent comparing amounts with prices. The INCLUDES_CAPITAL_GAINS theory is negated for ex-date 2026-03-11 because the records contradict the declared semantics. The references include dropped records that may add amounts.']
2093| 
2094| exec
2095| /bin/bash -lc "git grep -inE '币种缺失|币种未|同币种|currency.*(assum|unspecified|missing)|未.*币种' -- README.md docs 05_code_review/*md |cut -c1-320|head -16; sed -n '92,125p' tests/unit/fix7*; git show eca485c"'^:src/core/distribution-audit.ts|nl -ba|sed -n '"'459,484p'; sed -n '654,668p;205,230p' src/core/split-audit.ts; sed -n '575,586p' src/io/csv.ts; sed -n '24,51p' scripts/gen-perf*; grep -nE 'it\\(' tests/unit/repro-r5-coordinator*|head -10; sed -n '286,332p' 05_code_review/astra_final_round7.md|head -25; grep -nE 'currency|CURRENCY' src/io/csv.ts; sed -n '1090,1119p;968,989p' src/core/distribution-audit.ts" in /home/hatch/workspace/p048-establishment-r8
2096|  succeeded in 12ms:
2097| 05_code_review/FIX7_REPORT.md:20:- **H-02 被否定理论**：INTERVAL_JOINT 逐组三重门禁——provenNegative 组、现金+资本利得不完整组、不可相减组均呈现 `D=unknown, multiplier=unknown`；内部可比但区间币种冲突时保留数值 D、乘数 unknown。真实零组（现金=资本利得�
2098| 05_code_review/FIX7_REPORT.md:40:| 新增 | `tests/unit/fix7-regressions.test.ts` | 17 项：fix7-1 九项（单组跨币种无矛盾/无数值普通金额、真实零组 D=0、仅 ROC 删行联合 D 数值+负值可证、同币种负值对照等）+ fix7-2 八项（ROC 限定同日变体、may-fall 价格行中位数�
2099| 05_code_review/FIX_REPORT.md:34:- **R-14 验证分级**：`evidence.ts` 明示两代码集——确定性数据矛盾类（INVALID_OHLC、DUPLICATE_SYMBOL_DATE、NON_POSITIVE_PRICE、INVALID_VOLUME、INVALID_CASH_AMOUNT、INVALID_SPLIT_RATIO、CURRENCY_CONFLICT）→ CONFIRMED；输入不足类（21 个 code：MISSING_
2100| 05_code_review/REVIEW_REPORT_R7.md:29:7 条裁定汇总：FIXED 4（J-01、J-02、J-03、J-05）、PARTIALLY_FIXED 3（J-04、K-02、K-03）、NOT_FIXED 0。fix-6 的修复在 R6 原始触发上全部成立：现金六分子集逐子集措辞（J-01/J-05）经六子集多类同现抽查无反例；INTERVAL_JOINT 逐组
2101| 05_code_review/REVIEW_REPORT_R7.md:74:- **问题**：currencyConflict 只约束 computable 与 theoryBroken，未约束 provenNegativeDates、派生普通金额与联合乘数。USD 现金 2 与 EUR 资本利得 3 被直接相减证明 derivedOrdinary=−1 并断言记录与声明矛盾，联合项输出 0.98/0.96 数�
2102| 05_code_review/REVIEW_REPORT_R7.md:78:- **修复方向**：分别判定同组金额可否相减（同币种）、组金额可否与价格比较；provenNegativeDates 与 INTERVAL_JOINT 增加币种可比性条件。
2103| 05_code_review/REVIEW_REPORT_R7.md:162:1. **分配公式可证性维度补齐（H-01、H-02、H-06，P1）**：把本组金额完整性、相减同币种可比性、金额与价格可比性、语义有效性、金额类别完整性分别传递给公式生成与证据生成；provenNegativeDates 增加币种条件并改
2104| 05_code_review/astra_final_round7.md:133:| `cur2`，10 日 USD 2，11 日 EUR 3 | 禁止无共同币种依据的乘数 | D:498、549、691–701。仍生成 0.98 和 0.97 | **H-01** |
2105| 05_code_review/astra_final_round7.md:155:`missingEvidence` 的确定性矛盾补救句位于 D:910–915，由 `currentGroupProvenNegative` 控制。普通同币种正向、零值、负值及被删现金场景均未出现跨组误挂。
2106| 05_code_review/astra_final_round7.md:336:| R:95–111 | 两组完整数值 2、3，禁止 unknown | 未精确核对全部乘数及币种 |
2107| 05_code_review/astra_final_round7.md:458:**预期：** PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0。币种不可比时，不得使用不同币种的裸数值相减证明普通金额为负，也不得输出无共同计价基础的确定乘数。
2108| 05_code_review/astra_final_round7.md:782:- 参与相减的金额是否同币种可比；
2109| 05_code_review/astra_final_round7.md:831:**最值得优先处理的是 H-01 和 H-04。** 前者可以在明确存在币种冲突时，直接以不同币种金额相减，生成确定性语义矛盾。后者在可靠异日行已经被排除为当日候选后，仍由 `counterEvidence.observed` 声明拆股记录存在�
2110| 05_code_review/astra_final_round7.md:981:| `cur2`，10 日 USD 2，11 日 EUR 3 | 禁止无共同币种依据的乘数 | D:498、549、691–701。仍生成 0.98 和 0.97 | **H-01** |
2111| 05_code_review/astra_final_round7.md:1003:`missingEvidence` 的确定性矛盾补救句位于 D:910–915，由 `currentGroupProvenNegative` 控制。普通同币种正向、零值、负值及被删现金场景均未出现跨组误挂。
2112| 05_code_review/astra_final_round7.md:1184:| R:95–111 | 两组完整数值 2、3，禁止 unknown | 未精确核对全部乘数及币种 |
2113| cut: write error: Broken pipe
2114|   it('retains a genuine zero and compares the single product for a complete joint interval', async () => {
2115|     const [finding] = await runWorker('fix7-joint-zero', [
2116|       'X,2026-03-10,cash_dividend,2,,,USD',
2117|       'X,2026-03-11,cash_dividend,3,,,USD',
2118|       'X,2026-03-11,capital_gain_distribution,3,,,USD',
2119|       'X,2026-03-12,return_of_capital,1,,,USD',
2120|     ]);
2121|     const joint = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
2122|     expect(joint.observed).toBe(
2123|       '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=3, multiplier=0.97; 2026-03-12: D=0, multiplier=1',
2124|     );
2125|     expect(joint.explanation).toContain('multiplied together and compared once');
2126|   });
2127| 
2128|   it('preserves complete D and proves negative ordinary on a separate date when only ROC rows drop', async () => {
2129|     const findings = await runWorker('fix7-joint-roc', [
2130|       'X,2026-03-10,cash_dividend,2,,,USD',
2131|       'X,2026-03-10,return_of_capital,-1,,,USD',
2132|       'X,2026-03-11,cash_dividend,2,,,USD',
2133|       'X,2026-03-11,capital_gain_distribution,3,,,USD',
2134|       'X,2026-03-11,return_of_capital,-1,,,USD',
2135|     ]);
2136|     const negative = findings.find((finding) => finding.eventDate === '2026-03-11')!;
2137|     expect(negative.status).toBe('INDETERMINATE');
2138|     expect(negative.missingEvidence.join('\n')).not.toContain('Consistency with the INCLUDES_CAPITAL_GAINS');
2139|     expect(negative.counterEvidence.find((item) => item.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION')?.observed)
2140|       .toContain('derivedOrdinary=-1');
2141|     const joint = negative.supportingEvidence.find((item) => item.formulaId === 'DIST.INTERVAL_JOINT')!;
2142|     expect(joint.observed).toBe('2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown');
2143|     expect(joint.explanation).toContain('The INCLUDES_CAPITAL_GAINS theory is negated for ex-date 2026-03-11');
2144|     expect(joint.explanation).not.toContain('marked ex-date amounts are unknown');
2145|     expect(joint.explanation).not.toContain('multiplied together and compared once');
2146|   });
2147| 
2148|    459	  // inputs come from the whole cluster, not this ex-date alone.
2149|    460	  const clusterActions = cluster.groups.flatMap((entry) => entry.actions);
2150|    461	  const clusterEvents = cluster.groups.map((entry) => {
2151|    462	    const cash = amountOf(entry.actions, 'cash_dividend');
2152|    463	    const capitalGain = amountOf(entry.actions, 'capital_gain_distribution');
2153|    464	    const groupDroppedCash = entry === group ? currentDroppedCash : classifyDroppedCash(entry.exDate);
2154|    465	    const droppedAmountsUnknown = groupDroppedCash.certainCashDropped.length > 0
2155|    466	      || groupDroppedCash.attributionUnknownCash.length > 0
2156|    467	      || groupDroppedCash.unknownTypeThisDate.length > 0
2157|    468	      || groupDroppedCash.unknownTypeUnattributed.length > 0;
2158|    469	    return {
2159|    470	      exDate: entry.exDate,
2160|    471	      droppedAmountsUnknown,
2161|    472	      amountsComplete: !droppedAmountsUnknown
2162|    473	        && entry.actions.every((action) => action.cashAmount !== undefined),
2163|    474	      ordinary: deriveOrdinary(cash, capitalGain),
2164|    475	      capitalGain,
2165|    476	      unknown: amountOf(entry.actions, 'unknown_cash_distribution'),
2166|    477	    };
2167|    478	  });
2168|    479	  const includesCapitalGains = config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS';
2169|    480	  const provenNegativeDates = includesCapitalGains
2170|    481	    ? clusterEvents.filter((event) => event.amountsComplete && event.ordinary.lt(0))
2171|    482	      .map((event) => event.exDate)
2172|    483	    : [];
2173|    484	  const currentEvent = clusterEvents.find((event) => event.exDate === exDate)!;
2174|   date: string,
2175|   lowerInclusive?: string,
2176|   upperExclusive?: string,
2177| ): boolean {
2178|   if (lowerInclusive !== undefined && date < lowerInclusive) return false;
2179|   if (upperExclusive !== undefined && date >= upperExclusive) return false;
2180|   if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
2181|   if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
2182|   return true;
2183| }
2184| 
2185| /**
2186|  * Dropped rows bearing on one split window (fix-2, scoped by the
2187|  * fix-3 per-field reliability contract): price rows dated inside the
2188|  * window (N-15), dropped split records whose ex-date the window
2189|  * covers (N-13), and dropped action rows of unrecognized or
2190|  * unreliable type (N-14 — possibly splits; the window-coverage test
2191|  * includes the same-exDate case). Reliably-known cash rows cannot
2192|  * affect a split factor and are excluded. Scoping uses reliable
2193|  * fields only: a reliable symbol different from the check's excludes
2194|  * the row, a reliable date outside the window excludes it, and an
2195|  * unreliable field is treated as unknown (the row may belong to the
2196|  * window). Each result records whether attribution to this window is
2197|  * certain, for evidence wording (fix-3 ruling 5).
2198|  */
2199| function affectingDroppedRows(
2200|     // Anchor on an actual overnight jump; the window median below does the scoring.
2201|     if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
2202|     const record = actions
2203|       .filter(isValidSplitAction)
2204|       .filter((action) =>
2205|         action.symbol === current.symbol
2206|         && action.exDate > previous.date
2207|         && action.exDate <= current.date)
2208|       .sort((a, b) => a.sourceRow - b.sourceRow)[0];
2209|     anchors.push({ index, singleDayRatio, record });
2210|   }
2211|   return anchors;
2212| }
2213| 
2214| /**
2215|     const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
2216|     const fieldClean = (field: string): boolean => {
2217|       if (!alignmentProvable) return false;
2218|       const tokenized = detail?.tokenized;
2219|       if (tokenized === undefined) return true;
2220|       const columnIndex = columns.get(field);
2221|       if (columnIndex === undefined) return true;
2222|       if (tokenized.unterminatedFieldIndex !== undefined
2223|         && columnIndex >= tokenized.unterminatedFieldIndex) return false;
2224|       return !tokenized.errors.some((entry) => entry.fieldIndex === columnIndex);
2225|     };
2226|     // Fix-2 N-02: the default symbol fills attribution only when no
2227| 
2228| const START = new Date(Date.UTC(2000, 0, 3));
2229| 
2230| // 50,000 daily rows.
2231| {
2232|   const lines = ['symbol,date,open,high,low,close,adj_close,volume,currency'];
2233|   for (let i = 0; i < 50_000; i += 1) {
2234|     lines.push(`PERF,${isoDate(START, i)},100,101,99,100,100,1000000,USD`);
2235|   }
2236|   writeFileSync(join(OUT_DIR, 'perf-prices-50000.csv'), `${lines.join('\n')}\n`);
2237|   console.log('wrote perf-prices-50000.csv (50000 rows)');
2238| }
2239| 
2240| // 2,500 daily rows + 250,000 intraday bars aggregating exactly to them.
2241| // R-25: a 2:1 split is planted at day 1250 (close 100 -> 50, volume
2242| // doubles) so the perf run must also produce a SPLIT finding; intraday
2243| // bars switch to post-split values the same day, keeping every session
2244| // aggregation consistent with its daily bar.
2245| {
2246|   const priceLines = ['symbol,date,open,high,low,close,adj_close,volume,currency'];
2247|   const intradayLines = ['symbol,session_date,timestamp,session,open,high,low,close,volume'];
2248|   for (let day = 0; day < 2_500; day += 1) {
2249|     const date = isoDate(START, day);
2250|     const postSplit = day >= 1_250;
2251|     // Daily bar: open = close, high +1%, low -1%, volume 100 bars/day.
2252|     const close = postSplit ? 50 : 100;
2253|     const high = postSplit ? 50.5 : 101;
2254|     const low = postSplit ? 49.5 : 99;
2255| 79:  it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
2256| 88:  it('Q2 cells>header with quote in final present column: count unprovable, both downgrade', async () => {
2257| 97:  it('Q3 malformed trailing quote in volume only, cells==header: precise X downgrade', async () => {
2258| 106:  it('Q4 malformed symbol quote, reliable date outside windows: no downgrade', async () => {
2259| 115:  it('Q4b malformed symbol quote, reliable date inside windows: cross-symbol downgrade', async () => {
2260| 124:  it('Q11 permuted header, quote in symbol column (last): symbol unreliable, date scopes cross-symbol', async () => {
2261| 150:  it('Q12 properly quoted symbol + last-column quote: symbol reliable, X only', async () => {
2262| 159:  it('Q17 precise last-column-quote row downgrades CONFIRMED to SUSPECTED for X only', async () => {
2263| 168:  it('Q18 session: last-column quote intraday row scoped to its session date and symbol', async () => {
2264| 189:  it('Q5 dropped tier with an additional unknown row: definite no-record text absent', async () => {
2265| | AA-05 | DISTRIBUTION:I | 一致 | 0 |
2266| | AA-06 | DISTRIBUTION:I | 一致 | 0 |
2267| | AA-07 | SESSION:S | 一致 | 0 |
2268| | AA-08 | SESSION:I | 一致 | 0 |
2269| 
2270| **结论：正确，8/8，错误 CONFIRMED 为 0。**
2271| 
2272| ## 3.2 全量及迁移回归
2273| 
2274| 实际执行：
2275| 
2276| ```bash
2277| npm test -- --no-cache
2278| ```
2279| 
2280| 首轮由于执行环境禁止启动 Python 子进程，oracle 相关测试出现 `spawnSync python3 EPERM`。解除该执行限制后重新运行完整命令。
2281| 
2282| ```text
2283| Test Files  42 passed (42)
2284| Tests       429 passed (429)
2285| Duration    20.95s
2286| ```
2287| 
2288| 另行独立执行：
2289| 
2290| 797:      ...ohlcv, symbol, date, adjClose, currency: record.optional('currency'),
2291| 814:      currency: record.optional('currency'), sourceRef: record.optional('source_ref'),
2292|       `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
2293|     );
2294|   }
2295|   if (config.adjCloseSemantics === 'UNKNOWN') {
2296|     missingEvidence.push('The Adj Close semantics are undeclared.');
2297|   }
2298|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
2299|     missingEvidence.push('The Dividends field semantics are undeclared.');
2300|   }
2301|   if (config.priceBasis === 'UNKNOWN') {
2302|     missingEvidence.push(
2303|       'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
2304|       + 'basis cannot be verified.',
2305|     );
2306|   }
2307|   if (currentGroupProvenNegative) {
2308|     missingEvidence.push(
2309|       'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total '
2310|       + 'at least the capital-gain total), or a corrected field-semantics declaration.',
2311|     );
2312|   }
2313|   if (includesCapitalGains && !currentEvent.cashCapGainComplete) {
2314|   // the symbol is unreliable (M-05), a reliable symbol bounds it to
2315|   // that symbol's checks when the date is unreliable, and a row with
2316|   // neither reliable reaches every check.
2317|   const isReliableSplit = (entry: DroppedRow): boolean =>
2318|     entry.reliableActionType && entry.actionType !== undefined
2319|     && SPLIT_ACTION_TYPES.has(entry.actionType);
2320|   const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
2321|   const splitDropped = droppedActions.filter(isReliableSplit);
2322|   const droppedByKey = new Map<string, DroppedRow[]>();
2323|   const unattributable: DroppedRow[] = [];
2324|   for (const entry of cashDropped) {
2325|     if (entry.reliableSymbol && entry.symbol !== undefined
2326|       && entry.reliableDate && entry.exDate !== undefined) {
2327|       const key = `${entry.symbol}\u0000${entry.exDate}`;
2328|       const list = droppedByKey.get(key) ?? [];
2329|       list.push(entry);
2330|       droppedByKey.set(key, list);
2331|       if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
2332|         groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
2333|       }
2334|     } else {
2335|       unattributable.push(entry);
2336|     }
2337|   }
2338|   groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
2339| 
2340|   /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
2341|   const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
2342|     (cluster.prevRow === undefined || date > cluster.prevRow.date)
2343|     && (cluster.exRow === undefined || date <= cluster.exRow.date);
2344| 
2345| exec
2346| /bin/bash -lc "python3 - <<'PY'
2347| import json
2348| d=dict(map(json.loads,open('/tmp/probes')))
2349| for k in ['splitU','split','rocd','untyped','outside','onlyroc','blankOk','blankBad']:
2350|  f=d[k][-1];print(k,f['hypothesis'],[(e['formulaId'],e.get('observed')) for e in f['supportingEvidence']],f['missingEvidence'][:2])
2351| print(d['core'][0]['interpretations'])
2352| PY
2353| sed -n '715,735p;864,879p;428,446p' src/core/distribution-audit.ts; sed -n '200,228p' tests/unit/fix7*; grep -n 'SPLIT_WINDOW_SIZE' src/core/split-audit.ts |head; grep -nE 'R-25|性能' 05_code_review/astra_final_round7.md |head; npm test -- --no-cache tests/unit/repro-r7 tests/unit/fix7-regressions tests/unit/audit.test.ts |tail -8" in /home/hatch/workspace/p048-establishment-r8
2354|  succeeded in 2765ms:
2355| splitU X distribution ex-date 2026-03-11: observed Adj Close multiplier 0.98 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0'), ('DIST.ADJ_FACTOR', '0.98'), ('DIST.INTERVAL_JOINT', '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=2, multiplier=0.98')] ['1 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE); the dropped row reliably dated 2026-03-10 has unknown type and is not a record for 2026-03-11.']
2356| split X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98, total-distribution expectation 0.98 (ordinary 2, capital gain 0). [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0'), ('DIST.ADJ_FACTOR', '0.98')] ['1 dropped split record(s) falls in the interval and were dropped before the audit (MISSING_ACTION_FIELD); the split factor is unknown.']
2357| rocd X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary -1, capital gain 3). [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)'), ('DIST.ADJ_FACTOR', '0.98')] ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash amounts for 2026-03-10 are unknown.', 'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.']
2358| untyped X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98 (ordinary -1, capital gain 3, usable records only (dropped rows may add unknown amounts)). [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)'), ('DIST.ADJ_FACTOR', '0.98')] ['1 dropped action row(s) falls in the interval and were dropped before the audit (UNKNOWN_ACTION_TYPE); whether the unknown-type rows (actions:actions.csv:4) involve a cash distribution for 2026-03-10 is unknown.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash and capital-gain totals are unknown because dropped rows may add to the cash and capital-gain totals.']
2359| outside X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). [('SPLIT.ACTION_RECORD', '2:1'), ('SPLIT.PRICE_FACTOR', '2'), ('SPLIT.VOLUME_FACTOR', '2')] ['1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_NUMBER). The window price input is incomplete.']
2360| onlyroc X distribution ex-date 2026-03-11: observed Adj Close multiplier 0.98 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [('DIST.ACTION_RECORD', 'amounts unknown (no usable cash distribution record)'), ('DIST.ADJ_FACTOR', '0.98'), ('DIST.INTERVAL_JOINT', '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1')] ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash amounts for 2026-03-11 are unknown.']
2361| blankOk X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98, total-distribution expectation 0.98 (ordinary 1, capital gain 1). [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=1, capitalGain=1, returnOfCapital=0, unknown=0'), ('DIST.ADJ_FACTOR', '0.98'), ('DIST.MULTIPLIER_MATCH', '0.98'), ('DIST.MULTIPLIER_MATCH', '0.98')] ['The distribution inputs and semantics declarations are complete.']
2362| blankBad X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.98, total-distribution expectation 0.96 (ordinary 3, capital gain 1). [('DIST.ACTION_RECORD', 'cashDividend=4, ordinary=3, capitalGain=1, returnOfCapital=0, unknown=0'), ('DIST.ADJ_FACTOR', '0.98')] ['The distribution inputs and semantics declarations are complete.']
2363| [{'kind': 'ORDINARY_ONLY', 'distributionAmount': '-3', 'matches': False}, {'kind': 'TOTAL', 'distributionAmount': '0', 'matches': False}, {'kind': 'DOUBLE_COUNT', 'distributionAmount': '3', 'matches': False}, {'kind': 'UNKNOWN_COUNTED', 'distributionAmount': '0', 'matches': False}]
2364|   const includesCapitalGains = config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS';
2365| 
2366|   const isReliableCash = (entry: DroppedRow): boolean =>
2367|     entry.reliableActionType && entry.actionType !== undefined
2368|     && CASH_ACTION_TYPES.has(entry.actionType);
2369|   // Fix-6 J-02/J-03: evidence inherits the amount computation's
2370|   // constraints at the ex-date it describes. A reliable date rules
2371|   // out other dates even when the row's symbol or type is unknown.
2372|   const classifyDroppedCash = (date: string) => {
2373|     const isOtherDate = (entry: DroppedRow): boolean => entry.reliableDate && entry.exDate !== date;
2374|     const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
2375|       certain && isReliableCash(entry) && entry.exDate === date);
2376|     const otherDateProvenCash = droppedAffecting.filter(({ entry }) =>
2377|       isReliableCash(entry) && isOtherDate(entry));
2378|     const attributionUnknownCash = droppedAffecting.filter(({ entry, certain }) =>
2379|       isReliableCash(entry) && !(certain && entry.exDate === date) && !isOtherDate(entry));
2380|     const unknownTypeThisDate = droppedAffecting.filter(({ entry }) =>
2381|       !entry.reliableActionType && entry.reliableDate && entry.exDate === date);
2382|     const unknownTypeOtherDate = droppedAffecting.filter(({ entry }) =>
2383|     supportingEvidence.push({
2384|       formulaId: 'DIST.ADJ_FACTOR',
2385|       observed: decimalToString(mObserved),
2386|       rowRefs: evidenceRefs,
2387|       explanation:
2388|         `F_prev = AdjClose/Close = ${decimalToString(fPrev)} and F_ex = ${decimalToString(fEx)}, `
2389|         + 'so m_observed = F_prev/F_ex.',
2390|     });
2391|   }
2392|   if (splitFactorProduct !== undefined && mObserved !== undefined && mDistribution !== undefined) {
2393|     supportingEvidence.push({
2394|       formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
2395|       observed: decimalToString(mDistribution),
2396|       expected: decimalToString(mObserved),
2397|       rowRefs: [...splitActionRefs, ...evidenceRefs],
2398|       explanation:
2399|         `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
2400|         + `to m_observed; stripping it gives m_dist = m_observed × ${decimalToString(splitFactorProduct)} `
2401|         + `= ${decimalToString(mDistribution)}`
2402|         + (!theoryBroken ? ', which is compared with the distribution multipliers.' : '.'),
2403|     });
2404|     });
2405|   }
2406|   for (const interpretation of interpretations) {
2407|     if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
2408|     if (mDistribution === undefined) continue;
2409|     counterEvidence.push({
2410|       formulaId: 'DIST.MULTIPLIER_MISMATCH',
2411|       observed: decimalToString(mDistribution),
2412|       expected: decimalToString(interpretation.theoreticalMultiplier),
2413|       rowRefs: evidenceRefs,
2414|       explanation:
2415|         `The observed multiplier does not match the ${INTERPRETATION_LABELS[interpretation.kind]} `
2416|         + `interpretation (residual ${decimalToString(interpretation.residual ?? new Decimal(0))}).`,
2417|     });
2418|   }
2419|   if (code === 'CAPITAL_GAIN_DOUBLE_COUNT') {
2420|     ]);
2421|     expect(finding!.eventDate).toBe('2026-03-10');
2422|     const dropped = finding!.counterEvidence.find((item) => item.formulaId === 'DIST.DROPPED_ACTION')!;
2423|     expect(dropped.explanation).toContain('the total distribution amount across the observation interval is unknown');
2424|     expect(finding!.missingEvidence.join(' ')).toContain('the dropped cash record dated 2026-03-11 belongs to another ex-date');
2425|   });
2426| 
2427|   it.each([
2428|     { firstType: 'cash_dividend', initial: 'Dropped' },
2429|     { firstType: 'mistyped', initial: 'dropped' },
2430|   ])('uses plural clauses for multiple other-date rows with a $firstType lead', async ({ firstType, initial }) => {
2431|     const [finding] = await runWorker(`fix7-plural-${firstType}`, [
2432|       `X,2026-03-10,${firstType},bad,,,USD`,
2433|       ',2026-03-11,cash_dividend,bad,,,USD',
2434|       ',2026-03-11,capital_gain_distribution,bad,,,USD',
2435|       'X,2026-03-11,mistyped,2,,,USD',
2436|       'X,2026-03-11,mistyped,3,,,USD',
2437|     ]);
2438|     const record = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.ACTION_RECORD')!;
2439|     expect(record.explanation).toContain(
2440|       `${initial} cash-type records reliably dated 2026-03-11 (actions:actions.csv:3, actions:actions.csv:4) `
2441|       + 'are not records for 2026-03-10, although whether they belong to this symbol cannot be proven',
2442|     );
2443|     expect(record.explanation).toContain(
2444|       `${initial} rows reliably dated 2026-03-11 (actions:actions.csv:5, actions:actions.csv:6) `
2445|       + 'have unknown type and are not records for 2026-03-10',
2446|     );
2447|   });
2448| });
2449| 14:export const SPLIT_WINDOW_SIZE = 5;
2450| 80:    pre: rows.slice(Math.max(preFloor, start - SPLIT_WINDOW_SIZE), start),
2451| 81:    post: rows.slice(start, Math.min(postCeiling, start + SPLIT_WINDOW_SIZE)),
2452| 211:  if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
2453| 212:  if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
2454| 681:  const preStart = Math.max(prevAnchorIndex ?? 0, firstIndex - SPLIT_WINDOW_SIZE);
2455| 682:  const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
2456| 1135:      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
2457| 55:| 截图及 T012 性能日志 | 无提交差异 | 正确 |
2458| 390:## 3.5 性能门禁证明力
2459| 421:本轮没有重新运行 Playwright 性能门禁。fix6 提交中的日志证明历史 e2e 整体通过，但没有保存该次独立 attempts，不能把 T012 历史数字标为本轮实测。
2460| 423:**结论：既有 R-25 门禁未退化，原始计时披露机制完整。对 fix-6 行动分类性能的证明力有限。** 未观察到实际超时，故不将未测负载列为已确认性能缺陷。
2461| 760:| 性能门禁限额、min-of-3、manifest 行数 | 未退化 |
2462| 799:建议复跑时额外保存实际性能 attempts，并补充包含大量行动组及删行的独立性能样本。现有 250k intraday 门禁继续保留。
2463| 903:| 截图及 T012 性能日志 | 无提交差异 | 正确 |
2464| 1238:## 3.5 性能门禁证明力
2465| 1269:本轮没有重新运行 Playwright 性能门禁。fix6 提交中的日志证明历史 e2e 整体通过，但没有保存该次独立 attempts，不能把 T012 历史数字标为本轮实测。
2466| 1271:**结论：既有 R-25 门禁未退化，原始计时披露机制完整。对 fix-6 行动分类性能的证明力有限。** 未观察到实际超时，故不将未测负载列为已确认性能缺陷。
2467|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r8
2468| 
2469| 
2470|  Test Files  4 passed (4)
2471|       Tests  53 passed (53)
2472|    Start at  07:30:23
2473|    Duration  1.90s (tests 68%, import 17%, transform 11%, worker 3%)
2474| 
2475| 
2476| codex
2477| 全量重跑 462/462 通过。补充测试发现，空币种现金与 EUR 资本利得组合能得到 CONSISTENT 或 CONFIRMED，同类 USD 与 EUR 金额也会被直接相加。另一个重要区别是，现金等于资本利得时普通金额为零，TOTAL 的 D 仍等于现金金额。
2478| exec
````

