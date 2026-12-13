## evidence/review/astra_output_round7.txt (part 2/5)
SHA-256: 853b56a447c07a154ee6fa1233a3e8326be477f5ee438b7b164e0625ebf66d53
Bytes: 422927
Lines: 5953
Part: 2/5, lines 610-2196

````text
0610| 776:        + 'multiplier is unknown and cannot be stripped.',
0611| 779:  if (droppedPrices.length > 0) {
0612| 782:      observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0613| 783:      rowRefs: droppedPriceRefs,
0614| 785:        `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
0615| 786:        + 'and were dropped during parsing or validation, so the interval endpoints and '
0616| 799:        `The observed multiplier does not match the ${INTERPRETATION_LABELS[interpretation.kind]} `
0617| 812:        ? 'The observed multiplier matches the double-count interpretation: the '
0618| 816:        : 'The observed multiplier matches the double-count interpretation: the '
0619| 830:        ? 'The observed multiplier matches the ordinary-only interpretation even '
0620| 833:        : 'The observed multiplier matches the ordinary-only interpretation: the '
0621| 843:      explanation: 'The available multiplier comparisons yielded no counter-evidence.',
0622| 857:      + 'no usable price rows could be read for the observation interval.',
0623| 869:  if (dropped.length > 0) {
0624| 870:    if (!hasCertainCash && attributionUnknownCash.length === 0 && unknownTypeCandidates.size === 0) {
0625| 871:      droppedMissingClauses.push(`any cash distribution amount for ${exDate} beyond the usable records is unknown`);
0626| 874:      `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
0627| 875:      + `and were dropped before the audit (${dropped.map((entry) => entry.code).join(', ')}); `
0628| 876:      + `${droppedMissingClauses.join('; ')}.`,
0629| 879:  if (droppedSplits.length > 0) {
0630| 881:      `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
0631| 882:      + `and were dropped before the audit (${droppedSplits.map((entry) => entry.code).join(', ')}); `
0632| 883:      + 'the split factor is unknown.',
0633| 886:  if (droppedPrices.length > 0) {
0634| 888:      `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
0635| 889:      + `and were dropped before the audit (${droppedPrices.map((entry) => entry.code).join(', ')}); `
0636| 910:  if (currentGroupProvenNegative) {
0637| 916:  if (includesCapitalGains && !currentEvent.amountsComplete) {
0638| 919:      + (currentEvent.droppedAmountsUnknown
0639| 920:        ? 'because dropped rows leave the cash and capital-gain totals unknown.'
0640| 921:        : 'because a usable record is missing its cash amount.'),
0641| 924:  if (hasUnknownDistribution) {
0642| 925:    missingEvidence.push('The type of the unknown cash distribution is undeclared.');
0643| 945:    droppedActionRefs,
0644| 946:    droppedPriceRefs,
0645| 947:    amountsUnknown,
0646| 952:    unknownAmount,
0647| 953:    hasUnknownDistribution,
0648| 976:  droppedActions: readonly DroppedRow[] = [],
0649| 977:  droppedPrices: readonly DroppedRow[] = [],
0650| 993:  // reliability contract: dropped action rows must reach every
0651| 996:  // dropped action row (cash-typed, unrecognized type, or unreliable
0652| 1008:  const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
0653| 1009:  const splitDropped = droppedActions.filter(isReliableSplit);
0654| 1010:  const droppedByKey = new Map<string, DroppedRow[]>();
0655| 1016:      const list = droppedByKey.get(key) ?? [];
0656| 1018:      droppedByKey.set(key, list);
0657| 1034:  // multiplier, so they share the dropped-row facts of the whole
0658| 1035:  // interval: the cluster's cash-dropped set is the union over its
0659| 1049:      for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
0660| 1054:      if (droppedSymbolExcluded(entry, symbol)) continue;
0661| 1061:  // Fix-2 N-13: a dropped split record whose ex-date falls in
0662| 1062:  // (prevDate, exRowDate] leaves the interval's split factor unknown.
0663| 1067:      if (droppedSymbolExcluded(entry, symbol)) continue;
0664| 1076:  // Fix-2 N-15: a dropped price row dated within [prevDate, exRowDate]
0665| 1082:    for (const entry of droppedPrices) {
0666| 1083:      if (droppedSymbolExcluded(entry, symbol)) continue;
0667| 1143:    // by dropped price rows breaks the cumulative chains (theoretical
0668| 1145:    // interval's own multipliers still judge its conclusion (with the
0669| 1146:    // dropped-row downgrade), but no cumulative value may silently
0670| 1148:    const chainBroken = representative.droppedPriceRefs.length > 0;
0671| 8:  affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
0672| 105:  droppedRowRefs: RowRef[];
0673| 181:  'cash_dividend', 'capital_gain_distribution', 'return_of_capital', 'unknown_cash_distribution',
0674| 185: * Fix-2 dropped-row downgrade (downgrade only, never upgrade): a check
0675| 197: * Whether a dropped row dated `date` would have fallen inside the judged
0676| 219: * window (N-15), dropped split records whose ex-date the window
0677| 220: * covers (N-13), and dropped action rows of unrecognized or
0678| 226: * unreliable field is treated as unknown (the row may belong to the
0679| 235:  droppedPrices: readonly DroppedRow[],
0680| 236:  droppedActions: readonly DroppedRow[],
0681| 239:  for (const entry of droppedPrices) {
0682| 240:    if (droppedSymbolExcluded(entry, symbol)) continue;
0683| 247:  for (const entry of droppedActions) {
0684| 253:    if (droppedSymbolExcluded(entry, symbol)) continue;
0685| 263:function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
0686| 264:  return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
0687| 273:function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
0688| 274:  return droppedCoverageText(
0689| 275:    dropped,
0690| 277:    'may fall in the judged window (attribution unknown)',
0691| 292:  // Plan §0.5: an unknown volume basis (or an uncomputable volume ratio) must
0692| 333:  dropped: readonly AffectingDroppedRow[] = [],
0693| 394:  const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0694| 395:  if (dropped.length > 0) {
0695| 398:      observed: droppedEvidenceText(dropped),
0696| 399:      rowRefs: droppedRowRefs,
0697| 401:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
0698| 413:  if (dropped.length > 0) {
0699| 415:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
0700| 416:      + `and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}); `
0701| 425:      `The prices file is unavailable (${pricesUnavailableCode}); `
0702| 426:      + 'no usable price rows could be read for the window.',
0703| 441:    symbol, exDate, actionRef, factor, preRowRefs, postRowRefs, droppedRowRefs,
0704| 444:    conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
0705| 453:  droppedPrices: readonly DroppedRow[] = [],
0706| 454:  droppedActions: readonly DroppedRow[] = [],
0707| 460:    affectingDroppedRows(action.symbol, window.pre, window.post, {}, droppedPrices, droppedActions),
0708| 466:  droppedPrices: readonly DroppedRow[] = [],
0709| 467:  droppedActions: readonly DroppedRow[] = [],
0710| 468:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0711| 497:      affectingDroppedRows(action.symbol, window.pre, window.post, bounds, droppedPrices, droppedActions),
0712| 498:      unavailableFiles.prices,
0713| 562:   * 'dropped' — a split record was provided for this symbol and this
0714| 563:   * exact event date but dropped before the audit (a dropped split
0715| 565:   * window evidence only, never event-date existence); 'unavailable'
0716| 568:   * 'absent' — the usable actions file contains no split record for
0717| 569:   * this date; 'unknown' — dropped rows may include an event-date split
0718| 571:   * unknown symbol attribution. Only 'absent' supports a definite
0719| 574:  recordExistence: 'usable' | 'dropped' | 'unavailable' | 'not-provided' | 'absent' | 'unknown';
0720| 575:  unknownOffDateOnly?: boolean;
0721| 576:  offDateUnknownDates?: string[];
0722| 587:  droppedRowRefs: RowRef[];
0723| 667:  droppedPrices: readonly DroppedRow[] = [],
0724| 668:  droppedActions: readonly DroppedRow[] = [],
0725| 701:      current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
0726| 722:    droppedRowRefs: check.droppedRowRefs,
0727| 737:  droppedPrices: readonly DroppedRow[] = [],
0728| 738:  droppedActions: readonly DroppedRow[] = [],
0729| 805:  // Fix-2: dropped rows inside the hypothesis window downgrade like
0730| 809:  // fix-4 K-02 five-tier wording needs the dropped action rows.
0731| 810:  const dropped = affectingDroppedRows(
0732| 816:    droppedPrices, droppedActions,
0733| 818:  const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0734| 823:  // unknown. Unreliable symbol attribution can still leave the
0735| 826:  const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
0736| 830:  const certainSplitDropped = droppedActionRows.filter((row) =>
0737| 832:  const offDateSplitDropped = droppedActionRows.filter((row) =>
0738| 834:  const unknownActionRows = droppedActionRows.filter((row) => !isCertainSplit(row));
0739| 837:  const offDateUnknownRows = unknownActionRows.filter(isOffDate);
0740| 838:  const eventDateUnknownRows = unknownActionRows.filter((row) => !isOffDate(row));
0741| 839:  const offDateSymbolUnknown = offDateUnknownRows.some(({ entry }) => !entry.reliableSymbol);
0742| 842:      : actionsUnavailableCode !== undefined ? 'unavailable'
0743| 843:        : certainSplitDropped.length > 0 ? 'dropped'
0744| 844:          : eventDateUnknownRows.length > 0 || offDateSymbolUnknown ? 'unknown'
0745| 845:            : 'absent';
0746| 846:  const unknownOffDateOnly = recordExistence === 'unknown' && eventDateUnknownRows.length === 0;
0747| 847:  const offDateUnknownDates = unknownOffDateOnly
0748| 848:    ? [...new Set(offDateUnknownRows.map(({ entry }) => entry.exDate!))].sort()
0749| 850:  const offDateUnknownDateText = offDateUnknownDates?.join(', ');
0750| 851:  const droppedSplitRefs = certainSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0751| 852:  const droppedSplitText = droppedEvidenceText(certainSplitDropped);
0752| 853:  const unknownEvidenceRows = unknownOffDateOnly ? offDateUnknownRows : eventDateUnknownRows;
0753| 854:  const unknownActionRefs = unknownEvidenceRows.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0754| 855:  const unknownActionText = droppedEvidenceText(unknownEvidenceRows);
0755| 856:  const eventDateUnknownIdentities = eventDateUnknownRows
0756| 857:    .map(({ entry }) => droppedRowIdentity(entry)).join(', ');
0757| 858:  const offDateUnknownText = droppedEvidenceText(offDateUnknownRows);
0758| 859:  const offDateUnknownSentences = offDateUnknownRows.map(({ entry }) => entry.reliableSymbol
0759| 860:    ? `A dropped record for this symbol dated ${entry.exDate} (${droppedRowIdentity(entry)}) has unknown type `
0760| 862:    : `A dropped record reliably dated ${entry.exDate} (${droppedRowIdentity(entry)}) falls in the judged window; `
0761| 866:  const offDateSplitText = droppedEvidenceText(offDateSplitDropped);
0762| 869:      `A dropped split record dated ${entry.exDate} (${droppedRowIdentity(entry)}) falls in the `
0763| 870:      + 'judged window; whether it relates to this jump is unknown.')
0764| 873:  const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
0765| 876:      observed: `split action record provided but dropped (${droppedSplitText})`,
0766| 877:      rowRefs: droppedSplitRefs,
0767| 879:        'A corporate action record declares a split at this date, but it was dropped '
0768| 883:    : recordExistence === 'unknown'
0769| 886:        observed: `split record existence undetermined (dropped action rows: ${unknownActionText})`,
0770| 887:        rowRefs: unknownActionRefs,
0771| 888:        explanation: unknownOffDateOnly
0772| 890:            + `The only dropped candidate row(s) are reliably dated ${offDateUnknownDateText}, `
0773| 892:            + 'whether they belong to this symbol cannot be determined for the row(s) whose symbol attribution is unknown, '
0774| 895:            + `dropped action row(s) whose attribution is unknown (${eventDateUnknownIdentities}) may include `
0775| 903:            ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
0776| 911:            ? 'The actions file is unavailable, so no usable corporate action record can be '
0777| 916:  // Fix-5 L-01: window-internal dropped split records reliably
0778| 923:      observed: `dropped split record(s) dated inside the window but not at this date (${offDateSplitText})`,
0779| 930:  if (offDateUnknownRows.length > 0) {
0780| 933:      observed: 'dropped record(s) reliably dated inside the window but not at this date, '
0781| 934:        + `with unknown attribution (${offDateUnknownText})`,
0782| 935:      rowRefs: offDateUnknownRows.map(({ entry }) => ({ file: entry.file, row: entry.row })),
0783| 936:      explanation: offDateUnknownSentences,
0784| 941:    recordExistence === 'dropped'
0785| 942:      ? `A usable split ratio from the dropped split record (${droppedSplitText}); `
0786| 943:        + 'the record was provided but dropped before the audit, so its ratio is unknown.'
0787| 944:      : recordExistence === 'unknown'
0788| 945:        ? unknownOffDateOnly
0789| 947:            + `The dropped candidate row(s) are reliably dated ${offDateUnknownDateText} and cannot be records `
0790| 949:            + `(symbol attribution unknown: ${droppedEvidenceText(offDateUnknownRows.filter(({ entry }) => !entry.reliableSymbol))}). ${splitRecordNeeded}`
0791| 952:            + `(dropped action rows with unknown attribution: ${unknownActionText}).`
0792| 958:              + `(the actions file is unavailable: ${actionsUnavailableCode}); `
0793| 965:  if (offDateUnknownRows.length > 0) {
0794| 966:    if (recordExistence === 'absent') {
0795| 967:      missingEvidence.push(`${offDateUnknownSentences} ${splitRecordNeeded}`);
0796| 968:    } else if (recordExistence === 'unknown' && !unknownOffDateOnly) {
0797| 969:      missingEvidence.push(offDateUnknownSentences);
0798| 998:      'Volume corroboration is unavailable because a window median volume is zero or missing.',
0799| 1009:  if (dropped.length > 0) {
0800| 1012:      observed: droppedEvidenceText(dropped),
0801| 1013:      rowRefs: droppedRowRefs,
0802| 1015:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
0803| 1019:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
0804| 1020:      + `and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}); `
0805| 1039:    ...(unknownOffDateOnly ? { unknownOffDateOnly, offDateUnknownDates } : {}),
0806| 1043:    droppedRowRefs,
0807| 1066:  droppedPrices: readonly DroppedRow[] = [],
0808| 1067:  droppedActions: readonly DroppedRow[] = [],
0809| 1068:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0810| 1094:        rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
0811| 1095:        unavailableFiles.actions, notProvidedFiles.actions === true,
0812| 1112:          droppedPrices,
0813| 1113:          droppedActions,
0814| 
0815| exec
0816| /bin/bash -lc "tail -28 /tmp/r7log; sed -n '15,74p' tests/unit/repro-r6-astra*; cd src/core; grep -nE 'missingAmount|Complete|Negative|unknown|Unknown|usable|multiplier|contradict|DroppedCash' distribution-audit.ts; sed -n '884,915p;944,963p' split-audit.ts" in /home/hatch/workspace/p048-establishment-r7
0817|  succeeded in 114ms:
0818|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 392ms
0819|    ❯ distribution downgrades and grouping (T007) (7)
0820|      × accumulates multipliers across ex-dates in line with the oracle 280ms
0821|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 824ms
0822|    ❯ split event checks against fixtures and oracle (T005) (13)
0823|      × matches oracle cumulative factors across multiple events 227ms
0824|      × accumulates split factors per symbol in line with the oracle (R-18) 255ms
0825|      × matches the oracle on a reverse split 216ms
0826|  ❯ tests/unit/oracle-parity.test.ts (19 tests | 18 failed) 4454ms
0827|    ❯ independent Python oracle parity (T003) (19)
0828|      × AA-01: oracle output equals the hand-derived expected values 332ms
0829|      × AA-02: oracle output equals the hand-derived expected values 185ms
0830|      × AA-03: oracle output equals the hand-derived expected values 296ms
0831|      × AA-04: oracle output equals the hand-derived expected values 222ms
0832|      × AA-05: oracle output equals the hand-derived expected values 189ms
0833|      × AA-06: oracle output equals the hand-derived expected values 480ms
0834|      × AA-07: oracle output equals the hand-derived expected values 316ms
0835|      × AA-08: oracle output equals the hand-derived expected values 276ms
0836|      × is deterministic: repeated oracle runs are byte-identical 208ms
0837|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 197ms
0838|      × orders bars by actual instant across differing UTC offsets 126ms
0839|      × keeps file order for bars sharing the same instant 186ms
0840|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 200ms
0841|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 313ms
0842|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 278ms
0843|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 202ms
0844|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 187ms
0845|      × never confirms a split without an action record (AA-03 guard) 200ms
0846|   priceBasis: 'UNADJUSTED',
0847|   volumeBasis: 'UNADJUSTED',
0848|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0849|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0850| };
0851| 
0852| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0853| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0854| 
0855| function bytes(text: string): ArrayBuffer {
0856|   const encoded = new TextEncoder().encode(text);
0857|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0858| }
0859| 
0860| async function runWorker(
0861|   requestId: string,
0862|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0863|   config: AuditConfig = DECLARED,
0864| ): Promise<AuditReport> {
0865|   const responses: WorkerResponse[] = [];
0866|   const request: WorkerRequest = {
0867|     type: 'AUDIT',
0868|     requestId,
0869|     config,
0870|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0871|   };
0872|   await handleAuditRequest(request, (r) => responses.push(r));
0873|   const result = responses.find((r) => r.type === 'RESULT');
0874|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0875|   return result.report;
0876| }
0877| 
0878| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0879|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0880| 
0881| function splitPrices(): string {
0882|   const rows = [PRICE_HEADER];
0883|   for (const s of ['X', 'Y']) {
0884|     rows.push(
0885|       `${s},2026-03-03,100,100,100,100,100,1`,
0886|       `${s},2026-03-04,100,100,100,100,100,1`,
0887|       `${s},2026-03-05,100,100,100,100,100,1`,
0888|       `${s},2026-03-06,100,100,100,100,100,1`,
0889|       `${s},2026-03-09,100,100,100,100,100,1`,
0890|       `${s},2026-03-10,50,50,50,50,50,2`,
0891|       `${s},2026-03-11,50,50,50,50,50,2`,
0892|       `${s},2026-03-12,50,50,50,50,50,2`,
0893|       `${s},2026-03-13,50,50,50,50,50,2`,
0894|       `${s},2026-03-16,50,50,50,50,50,2`,
0895|     );
0896|   }
0897|   return rows.join('\n');
0898| }
0899| 
0900| const JOINT_PRICES = [PRICE_HEADER,
0901|   'X,2026-03-09,100,100,100,100,100,1',
0902|   'X,2026-03-12,50,50,50,50,50,2'].join('\n');
0903| 
0904| describe('J-01 reliably other-dated cash row described as attribution unknown', () => {
0905|   it('A: mistyped 03-10 + certain cash 03-11 — 03-10 text must not call the 03-11 row unprovable', async () => {
0906| 16:// multiplier counts the total distribution once. cash_dividend records
0907| 20:// negative result contradicts the declaration and stays INDETERMINATE);
0908| 23:// DOUBLE_COUNT = ordinary + 2 x capital gain). Unknown semantics never
0909| 34: * Multiplier matching tolerance (percent, relative). Distribution multipliers
0910| 36: * window heuristic would bless multipliers that are wrong by several percent
0911| 73:   * True when this ex-date has no usable cash distribution record
0912| 78:  amountsUnknown: boolean;
0913| 85:  unknownAmount: Decimal;
0914| 86:  hasUnknownDistribution: boolean;
0915| 102:  'unknown_cash_distribution',
0916| 109:  UNKNOWN_COUNTED: 'ordinary, capital-gain, and unknown distributions counted once',
0917| 151:  unknown: Decimal;
0918| 163:      return amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown);
0919| 174: * theoretical multiplier is the product of the per-event multipliers
0920| 175: * (1 - D_kind_i / P_prev); the single observed multiplier is compared
0921| 191:    // leaves the theoretical multiplier undefined so the cumulative
0922| 192:    // theoretical chain breaks instead of continuing as if the unknown
0923| 242:  hasUnknownDistribution: boolean,
0924| 247:  provenNegativeDates: readonly string[],
0925| 254:  if (provenNegativeDates.length > 0) {
0926| 255:    const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
0927| 260:        + `the capital-gain total for ${dateLabel} ${provenNegativeDates.join(', ')}, yielding `
0928| 261:        + 'a negative derived ordinary amount. The records contradict the declared field '
0929| 283:  if (hasUnknownDistribution) {
0930| 287:        'An unknown cash distribution is present; it is never relabelled as an '
0931| 309:  // expected multiplier always counts the total distribution once, whichever
0932| 319:          'The observed multiplier matches the total-distribution expectation, but the price '
0933| 337:          'The observed multiplier deviates from the total-distribution expectation, but the '
0934| 361: * (attribution unknown)"; a mixed set states both, each tied to
0935| 368:    'may fall in the interval (attribution unknown)',
0936| 413:  const unknownAmount = amountOf(actions, 'unknown_cash_distribution');
0937| 414:  const hasUnknownDistribution = actions.some(
0938| 415:    (action) => action.actionType === 'unknown_cash_distribution',
0939| 421:  // subtracting them (a negative result means the records contradict the
0940| 435:  // out other dates even when the row's symbol or type is unknown.
0941| 436:  const classifyDroppedCash = (date: string) => {
0942| 442:    const attributionUnknownCash = droppedAffecting.filter(({ entry, certain }) =>
0943| 444:    const unknownTypeThisDate = droppedAffecting.filter(({ entry }) =>
0944| 446:    const unknownTypeOtherDate = droppedAffecting.filter(({ entry }) =>
0945| 448:    const unknownTypeUnattributed = droppedAffecting.filter(({ entry }) =>
0946| 451:      certainCashDropped, otherDateProvenCash, attributionUnknownCash,
0947| 452:      unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
0948| 455:  const currentDroppedCash = classifyDroppedCash(exDate);
0949| 464:    const groupDroppedCash = entry === group ? currentDroppedCash : classifyDroppedCash(entry.exDate);
0950| 465:    const droppedAmountsUnknown = groupDroppedCash.certainCashDropped.length > 0
0951| 466:      || groupDroppedCash.attributionUnknownCash.length > 0
0952| 467:      || groupDroppedCash.unknownTypeThisDate.length > 0
0953| 468:      || groupDroppedCash.unknownTypeUnattributed.length > 0;
0954| 471:      droppedAmountsUnknown,
0955| 472:      amountsComplete: !droppedAmountsUnknown
0956| 476:      unknown: amountOf(entry.actions, 'unknown_cash_distribution'),
0957| 480:  const provenNegativeDates = includesCapitalGains
0958| 481:    ? clusterEvents.filter((event) => event.amountsComplete && event.ordinary.lt(0))
0959| 485:  const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
0960| 486:  const clusterHasUnknown = clusterActions.some(
0961| 487:    (action) => action.actionType === 'unknown_cash_distribution',
0962| 491:  const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
0963| 542:  // split factor unknown, so the observed multiplier cannot be stripped
0964| 544:  const splitFactorUnknown = droppedSplits.length > 0;
0965| 545:  if (splitFactorUnknown) mDistribution = undefined;
0966| 547:  // An incomplete group's amounts already make missingAmount true for
0967| 548:  // the whole interval, even when its usable records suggest a negative.
0968| 549:  const theoryBroken = missingAmount || currencyConflict || provenNegativeDates.length > 0;
0969| 550:  const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
0970| 553:    computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
0971| 554:    interpretations, config, provenNegativeDates,
0972| 570:  // even when the symbol or type is unknown.
0973| 572:    certainCashDropped, attributionUnknownCash, otherDateProvenCash,
0974| 573:    unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
0975| 574:  } = currentDroppedCash;
0976| 575:  const amountsUnknown = actions.length === 0;
0977| 577:  const unknownTypeCandidates = new Set([...unknownTypeThisDate, ...unknownTypeUnattributed]);
0978| 581:    droppedMissingClauses.push(`the dropped cash amounts for ${exDate} are unknown`);
0979| 583:  if (attributionUnknownCash.length > 0) {
0980| 585:      ? `Additional dropped cash-type record(s) with attribution unknown may also involve ${exDate}; `
0981| 587:      : `dropped cash-type record(s) with unreliable attribution exist (${droppedIdentities(attributionUnknownCash)}), `
0982| 590:      'whether the cash-type rows with attribution unknown belong to this symbol and date is unknown',
0983| 605:        + 'and their amounts are unknown',
0984| 615:        + 'and whether they belong to this symbol is unknown',
0985| 619:  if (unknownTypeCandidates.size > 0) {
0986| 620:    const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
0987| 622:      (hasCertainCash ? 'Additional dropped row(s) with unknown type' : 'the dropped row(s) with unknown type')
0988| 626:      `whether the unknown-type rows (${identities}) involve a cash distribution for ${exDate} is unknown`,
0989| 629:  for (const [date, rows] of droppedRowsByDate(unknownTypeOtherDate)) {
0990| 632:      + `has unknown type and is not a record for ${exDate}`,
0991| 635:      `the dropped row(s) reliably dated ${date} have unknown type and are not records for ${exDate}`,
0992| 639:  // certain dropped cash or a dropped row of unknown type at this date.
0993| 642:      + 'the references cite the dropped records, whose amounts are unknown.'
0994| 643:      + (syntheticClauses.length > 0 ? ` ${syntheticClauses.join('. ')}. All amounts are unknown.` : '')
0995| 644:    : `No usable cash distribution record is available for ${exDate}; `
0996| 646:      + 'and any amount is unknown.';
0997| 649:    observed: amountsUnknown
0998| 650:      ? 'amounts unknown (no usable cash distribution record)'
0999| 655:        + `unknown=${decimalToString(unknownAmount)}`
1000| 656:        + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
1001| 658:    explanation: amountsUnknown
1002| 666:          ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
1003| 688:        + `= ${decimalToString(mDistribution)}, which is compared with the distribution multipliers.`,
1004| 693:      if (!event.amountsComplete) return `${event.exDate}: D=unknown, multiplier=unknown`;
1005| 695:      const multiplier = new Decimal(1).minus(total.div(prevClose));
1006| 696:      return `${event.exDate}: D=${decimalToString(total)}, multiplier=${decimalToString(multiplier)}`;
1007| 704:        + 'multipliers are multiplied together and compared once with the single observed '
1008| 705:        + 'multiplier; the interval is never counted twice.'
1009| 706:        + (clusterEvents.some((event) => !event.amountsComplete)
1010| 707:          ? ' The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
1011| 708:            + (clusterEvents.some((event) => event.droppedAmountsUnknown)
1012| 722:        `The observed multiplier matches the ${INTERPRETATION_LABELS[interpretation.kind]} `
1013| 724:          ? `interpretation (product of per-event 1 - D_i/P_prev multipliers; combined D = ${decimalToString(interpretation.distributionAmount)}).`
1014| 735:        + 'ordinary dividend in any multiplier interpretation.'
1015| 737:          ? ' The amount sums only the usable records; dropped rows may add unknown amounts.'
1016| 743:  if (currentGroupProvenNegative) {
1017| 754:        + 'the ordinary amount negative, so the records contradict the declared semantics.',
1018| 765:        + 'so the total distribution amount is unknown and the check cannot be judged.',
1019| 776:        + 'multiplier is unknown and cannot be stripped.',
1020| 799:        `The observed multiplier does not match the ${INTERPRETATION_LABELS[interpretation.kind]} `
1021| 812:        ? 'The observed multiplier matches the double-count interpretation: the '
1022| 816:        : 'The observed multiplier matches the double-count interpretation: the '
1023| 830:        ? 'The observed multiplier matches the ordinary-only interpretation even '
1024| 833:        : 'The observed multiplier matches the ordinary-only interpretation: the '
1025| 843:      explanation: 'The available multiplier comparisons yielded no counter-evidence.',
1026| 857:      + 'no usable price rows could be read for the observation interval.',
1027| 870:    if (!hasCertainCash && attributionUnknownCash.length === 0 && unknownTypeCandidates.size === 0) {
1028| 871:      droppedMissingClauses.push(`any cash distribution amount for ${exDate} beyond the usable records is unknown`);
1029| 883:      + 'the split factor is unknown.',
1030| 910:  if (currentGroupProvenNegative) {
1031| 916:  if (includesCapitalGains && !currentEvent.amountsComplete) {
1032| 919:      + (currentEvent.droppedAmountsUnknown
1033| 920:        ? 'because dropped rows leave the cash and capital-gain totals unknown.'
1034| 921:        : 'because a usable record is missing its cash amount.'),
1035| 924:  if (hasUnknownDistribution) {
1036| 925:    missingEvidence.push('The type of the unknown cash distribution is undeclared.');
1037| 947:    amountsUnknown,
1038| 952:    unknownAmount,
1039| 953:    hasUnknownDistribution,
1040| 1034:  // multiplier, so they share the dropped-row facts of the whole
1041| 1062:  // (prevDate, exRowDate] leaves the interval's split factor unknown.
1042| 1145:    // interval's own multipliers still judge its conclusion (with the
1043|       ? {
1044|         formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
1045|         observed: `split record existence undetermined (dropped action rows: ${unknownActionText})`,
1046|         rowRefs: unknownActionRefs,
1047|         explanation: unknownOffDateOnly
1048|           ? 'No usable split record is available for this date. '
1049|             + `The only dropped candidate row(s) are reliably dated ${offDateUnknownDateText}, `
1050|             + `which excludes them as records for the event date ${current.date}; `
1051|             + 'whether they belong to this symbol cannot be determined for the row(s) whose symbol attribution is unknown, '
1052|             + 'so the window input is incomplete and the jump cannot be confirmed as a split.'
1053|           : 'Whether a corporate action record declares a split at this date cannot be determined: '
1054|             + `dropped action row(s) whose attribution is unknown (${eventDateUnknownIdentities}) may include `
1055|             + 'a split record for this symbol at this date, so the jump cannot be confirmed as a split.',
1056|       }
1057|       : {
1058|         formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
1059|         observed: recordExistence === 'not-provided'
1060|           ? 'no corporate action record can be consulted (no actions file was provided)'
1061|           : actionsUnavailableCode !== undefined
1062|             ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
1063|             : 'no split action record',
1064|         rowRefs: windowRefs,
1065|         explanation: recordExistence === 'not-provided'
1066|           ? 'No actions file was provided, so whether a corporate action record declares '
1067|             + 'a split at this date cannot be determined and the jump cannot be confirmed '
1068|             + 'as a split.'
1069|           : actionsUnavailableCode !== undefined
1070|             ? 'The actions file is unavailable, so no usable corporate action record can be '
1071|               + 'consulted for this date and the jump cannot be confirmed as a split.'
1072|             : 'No corporate action record declares a split at this date, so the jump '
1073|               + 'cannot be confirmed as a split.',
1074|       }];
1075|       : recordExistence === 'unknown'
1076|         ? unknownOffDateOnly
1077|           ? 'No usable corporate action record is available for the suspected split. '
1078|             + `The dropped candidate row(s) are reliably dated ${offDateUnknownDateText} and cannot be records `
1079|             + 'for the event date; whether they belong to this symbol cannot be determined '
1080|             + `(symbol attribution unknown: ${droppedEvidenceText(offDateUnknownRows.filter(({ entry }) => !entry.reliableSymbol))}). ${splitRecordNeeded}`
1081|           : 'No usable corporate action record is available for the suspected split; whether an original record '
1082|             + 'declaring a split at this date exists cannot be determined '
1083|             + `(dropped action rows with unknown attribution: ${unknownActionText}).`
1084|         : recordExistence === 'not-provided'
1085|           ? 'Whether a corporate action record exists for the suspected split cannot be '
1086|             + 'determined because no actions file was provided.'
1087|           : actionsUnavailableCode !== undefined
1088|             ? 'No usable corporate action record is available for the suspected split '
1089|               + `(the actions file is unavailable: ${actionsUnavailableCode}); `
1090|               + 'whether a split record exists cannot be determined.'
1091|             : 'A corporate action record for the suspected split is missing.',
1092|   ];
1093|   if (offDateSplitDropped.length > 0) {
1094|     missingEvidence.push(`${offDateSplitSentences} ${splitRecordNeeded}`);
1095| 
1096| exec
1097| /bin/bash -lc "tail -12 /tmp/r7log;grep -m3 -E 'Error|Traceback' /tmp/r7log; nl -ba src/core/distribution-audit.ts|sed -n '480,715p;860,879p'" in /home/hatch/workspace/p048-establishment-r7
1098|  succeeded in 351ms:
1099|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 197ms
1100|      × orders bars by actual instant across differing UTC offsets 126ms
1101|      × keeps file order for bars sharing the same instant 186ms
1102|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 200ms
1103|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 313ms
1104|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 278ms
1105|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 202ms
1106|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 187ms
1107|      × never confirms a split without an action record (AA-03 guard) 200ms
1108|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 7530ms
1109|    ❯ split-like hypotheses (T006) (10)
1110|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 283ms
1111|    480	  const provenNegativeDates = includesCapitalGains
1112|    481	    ? clusterEvents.filter((event) => event.amountsComplete && event.ordinary.lt(0))
1113|    482	      .map((event) => event.exDate)
1114|    483	    : [];
1115|    484	  const currentEvent = clusterEvents.find((event) => event.exDate === exDate)!;
1116|    485	  const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
1117|    486	  const clusterHasUnknown = clusterActions.some(
1118|    487	    (action) => action.actionType === 'unknown_cash_distribution',
1119|    488	  );
1120|    489	  const clusterReturnOfCapital = amountOf(clusterActions, 'return_of_capital');
1121|    490	  const clusterCapitalGain = amountOf(clusterActions, 'capital_gain_distribution');
1122|    491	  const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
1123|    492	    || dropped.length > 0;
1124|    493	
1125|    494	  const currencies = new Set<string>();
1126|    495	  for (const action of clusterActions) if (action.currency !== undefined) currencies.add(action.currency);
1127|    496	  if (prevRow?.currency !== undefined) currencies.add(prevRow.currency);
1128|    497	  if (exRow?.currency !== undefined) currencies.add(exRow.currency);
1129|    498	  const currencyConflict = currencies.size > 1;
1130|    499	
1131|    500	  const prevClose = prevRow?.close;
1132|    501	  let fPrev: Decimal | undefined;
1133|    502	  let fEx: Decimal | undefined;
1134|    503	  let mObserved: Decimal | undefined;
1135|    504	  if (prevRow?.adjClose !== undefined && prevClose !== undefined) {
1136|    505	    fPrev = ratioOrUndefined(prevRow.adjClose, prevClose);
1137|    506	  }
1138|    507	  if (exRow?.adjClose !== undefined) {
1139|    508	    fEx = ratioOrUndefined(exRow.adjClose, exRow.close);
1140|    509	  }
1141|    510	  if (fPrev !== undefined && fEx !== undefined) {
1142|    511	    mObserved = ratioOrUndefined(fPrev, fEx);
1143|    512	  }
1144|    513	
1145|    514	  // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
1146|    515	  // their factor 1/r to m_observed; strip it back out (m_dist = m_obs × Πr)
1147|    516	  // so the distribution comparison sees only the distribution factor. D is
1148|    517	  // per share on the P_prev basis (Book §6.3), matching the stripped value.
1149|    518	  const intervalSplits = prevRow !== undefined && exRow !== undefined
1150|    519	    ? splitActions.filter((action) =>
1151|    520	      action.symbol === symbol
1152|    521	      && isValidSplit(action)
1153|    522	      && action.exDate > prevRow.date
1154|    523	      && action.exDate <= exRow.date)
1155|    524	    : [];
1156|    525	  let splitFactorProduct: Decimal | undefined;
1157|    526	  let mDistribution = mObserved;
1158|    527	  if (intervalSplits.length > 0 && mObserved !== undefined) {
1159|    528	    splitFactorProduct = intervalSplits.reduce(
1160|    529	      (product, action) => product.mul(
1161|    530	        new Decimal(action.splitNum!.toString()).div(new Decimal(action.splitDen!.toString())),
1162|    531	      ),
1163|    532	      new Decimal(1),
1164|    533	    );
1165|    534	    mDistribution = mObserved.mul(splitFactorProduct);
1166|    535	  }
1167|    536	  const splitActionRefs = intervalSplits.map(rowRef);
1168|    537	  const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
1169|    538	  const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
1170|    539	  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
1171|    540	
1172|    541	  // Fix-2 N-13: a split record dropped inside the interval leaves the
1173|    542	  // split factor unknown, so the observed multiplier cannot be stripped
1174|    543	  // and the distribution cannot be judged.
1175|    544	  const splitFactorUnknown = droppedSplits.length > 0;
1176|    545	  if (splitFactorUnknown) mDistribution = undefined;
1177|    546	
1178|    547	  // An incomplete group's amounts already make missingAmount true for
1179|    548	  // the whole interval, even when its usable records suggest a negative.
1180|    549	  const theoryBroken = missingAmount || currencyConflict || provenNegativeDates.length > 0;
1181|    550	  const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
1182|    551	  const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, !theoryBroken);
1183|    552	  const outcome = distributionConclusion(
1184|    553	    computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
1185|    554	    interpretations, config, provenNegativeDates,
1186|    555	  );
1187|    556	  const { code, conditionalNote } = outcome;
1188|    557	  // Fix-2 N-15: dropped price rows inside the interval downgrade the
1189|    558	  // conclusion (CONSISTENT -> INDETERMINATE, CONFIRMED -> SUSPECTED).
1190|    559	  const conclusion = droppedPrices.length > 0
1191|    560	    ? downgradeForDroppedRows(outcome.conclusion)
1192|    561	    : outcome.conclusion;
1193|    562	
1194|    563	  const priceRefs: RowRef[] = [];
1195|    564	  if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
1196|    565	  if (exRow !== undefined) priceRefs.push(rowRef(exRow));
1197|    566	  const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
1198|    567	
1199|    568	  // Fix-6 J-01/J-05: report the same date-scoped subsets the amount
1200|    569	  // computation uses. Reliable dates exclude event-date candidacy
1201|    570	  // even when the symbol or type is unknown.
1202|    571	  const {
1203|    572	    certainCashDropped, attributionUnknownCash, otherDateProvenCash,
1204|    573	    unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
1205|    574	  } = currentDroppedCash;
1206|    575	  const amountsUnknown = actions.length === 0;
1207|    576	  const hasCertainCash = certainCashDropped.length > 0;
1208|    577	  const unknownTypeCandidates = new Set([...unknownTypeThisDate, ...unknownTypeUnattributed]);
1209|    578	  const syntheticClauses: string[] = [];
1210|    579	  const droppedMissingClauses: string[] = [];
1211|    580	  if (hasCertainCash) {
1212|    581	    droppedMissingClauses.push(`the dropped cash amounts for ${exDate} are unknown`);
1213|    582	  }
1214|    583	  if (attributionUnknownCash.length > 0) {
1215|    584	    syntheticClauses.push(hasCertainCash
1216|    585	      ? `Additional dropped cash-type record(s) with attribution unknown may also involve ${exDate}; `
1217|    586	        + 'whether they belong to this symbol and date cannot be proven'
1218|    587	      : `dropped cash-type record(s) with unreliable attribution exist (${droppedIdentities(attributionUnknownCash)}), `
1219|    588	        + 'but whether they belong to this symbol and date cannot be proven');
1220|    589	    droppedMissingClauses.push(
1221|    590	      'whether the cash-type rows with attribution unknown belong to this symbol and date is unknown',
1222|    591	    );
1223|    592	  }
1224|    593	  const article = hasCertainCash ? 'A' : 'a';
1225|    594	  for (const [date, rows] of droppedRowsByDate(otherDateProvenCash)) {
1226|    595	    const certainRows = rows.filter(({ certain }) => certain);
1227|    596	    const uncertainRows = rows.filter(({ certain }) => !certain);
1228|    597	    if (certainRows.length > 0) {
1229|    598	      syntheticClauses.push(
1230|    599	        `${article} dropped cash record dated ${date} (${droppedIdentities(certainRows)}) `
1231|    600	        + 'is proven to belong to another ex-date of the joint interval'
1232|    601	        + (hasCertainCash ? ` and is not a record for ${exDate}` : ''),
1233|    602	      );
1234|    603	      droppedMissingClauses.push(
1235|    604	        `the dropped cash record(s) dated ${date} belong to another ex-date of the interval `
1236|    605	        + 'and their amounts are unknown',
1237|    606	      );
1238|    607	    }
1239|    608	    if (uncertainRows.length > 0) {
1240|    609	      syntheticClauses.push(
1241|    610	        `${article} dropped cash-type record reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
1242|    611	        + `is not a record for ${exDate}, although whether it belongs to this symbol cannot be proven`,
1243|    612	      );
1244|    613	      droppedMissingClauses.push(
1245|    614	        `the dropped cash-type record(s) reliably dated ${date} are not records for ${exDate}, `
1246|    615	        + 'and whether they belong to this symbol is unknown',
1247|    616	      );
1248|    617	    }
1249|    618	  }
1250|    619	  if (unknownTypeCandidates.size > 0) {
1251|    620	    const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
1252|    621	    syntheticClauses.push(
1253|    622	      (hasCertainCash ? 'Additional dropped row(s) with unknown type' : 'the dropped row(s) with unknown type')
1254|    623	      + ` (${identities}) may ${hasCertainCash ? 'also ' : ''}involve a cash distribution`,
1255|    624	    );
1256|    625	    droppedMissingClauses.push(
1257|    626	      `whether the unknown-type rows (${identities}) involve a cash distribution for ${exDate} is unknown`,
1258|    627	    );
1259|    628	  }
1260|    629	  for (const [date, rows] of droppedRowsByDate(unknownTypeOtherDate)) {
1261|    630	    syntheticClauses.push(
1262|    631	      `${article} dropped row reliably dated ${date} (${droppedIdentities(rows)}) `
1263|    632	      + `has unknown type and is not a record for ${exDate}`,
1264|    633	    );
1265|    634	    droppedMissingClauses.push(
1266|    635	      `the dropped row(s) reliably dated ${date} have unknown type and are not records for ${exDate}`,
1267|    636	    );
1268|    637	  }
1269|    638	  // A synthetic group always has at least one this-date candidate:
1270|    639	  // certain dropped cash or a dropped row of unknown type at this date.
1271|    640	  const syntheticExplanation = hasCertainCash
1272|    641	    ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
1273|    642	      + 'the references cite the dropped records, whose amounts are unknown.'
1274|    643	      + (syntheticClauses.length > 0 ? ` ${syntheticClauses.join('. ')}. All amounts are unknown.` : '')
1275|    644	    : `No usable cash distribution record is available for ${exDate}; `
1276|    645	      + `${syntheticClauses.join('; ')}, so whether a cash distribution record exists cannot be determined for ${exDate} `
1277|    646	      + 'and any amount is unknown.';
1278|    647	  const supportingEvidence: EvidenceItem[] = [{
1279|    648	    formulaId: 'DIST.ACTION_RECORD',
1280|    649	    observed: amountsUnknown
1281|    650	      ? 'amounts unknown (no usable cash distribution record)'
1282|    651	      : `cashDividend=${decimalToString(cashDividendAmount)}, `
1283|    652	        + `ordinary=${decimalToString(ordinaryAmount)}, `
1284|    653	        + `capitalGain=${decimalToString(capitalGainAmount)}, `
1285|    654	        + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
1286|    655	        + `unknown=${decimalToString(unknownAmount)}`
1287|    656	        + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
1288|    657	    rowRefs: actionRefs,
1289|    658	    explanation: amountsUnknown
1290|    659	      ? syntheticExplanation
1291|    660	      : (config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1292|    661	        ? `Cash distribution records declare distributions on ${exDate}; same-day records are merged. `
1293|    662	          + 'The cash_dividend records transcribe a Dividends field that already includes capital '
1294|    663	          + 'gains, so the ordinary amount is derived by subtracting the capital-gain total.'
1295|    664	        : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`)
1296|    665	        + (dropped.length > 0
1297|    666	          ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
1298|    667	          : ''),
1299|    668	  }];
1300|    669	  if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
1301|    670	    supportingEvidence.push({
1302|    671	      formulaId: 'DIST.ADJ_FACTOR',
1303|    672	      observed: decimalToString(mObserved),
1304|    673	      rowRefs: evidenceRefs,
1305|    674	      explanation:
1306|    675	        `F_prev = AdjClose/Close = ${decimalToString(fPrev)} and F_ex = ${decimalToString(fEx)}, `
1307|    676	        + 'so m_observed = F_prev/F_ex.',
1308|    677	    });
1309|    678	  }
1310|    679	  if (splitFactorProduct !== undefined && mObserved !== undefined && mDistribution !== undefined) {
1311|    680	    supportingEvidence.push({
1312|    681	      formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
1313|    682	      observed: decimalToString(mDistribution),
1314|    683	      expected: decimalToString(mObserved),
1315|    684	      rowRefs: [...splitActionRefs, ...evidenceRefs],
1316|    685	      explanation:
1317|    686	        `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
1318|    687	        + `to m_observed; stripping it gives m_dist = m_observed × ${decimalToString(splitFactorProduct)} `
1319|    688	        + `= ${decimalToString(mDistribution)}, which is compared with the distribution multipliers.`,
1320|    689	    });
1321|    690	  }
1322|    691	  if (joint && prevClose !== undefined && !prevClose.isZero()) {
1323|    692	    const perEvent = clusterEvents.map((event) => {
1324|    693	      if (!event.amountsComplete) return `${event.exDate}: D=unknown, multiplier=unknown`;
1325|    694	      const total = kindAmount('TOTAL', event);
1326|    695	      const multiplier = new Decimal(1).minus(total.div(prevClose));
1327|    696	      return `${event.exDate}: D=${decimalToString(total)}, multiplier=${decimalToString(multiplier)}`;
1328|    697	    });
1329|    698	    supportingEvidence.push({
1330|    699	      formulaId: 'DIST.INTERVAL_JOINT',
1331|    700	      observed: perEvent.join('; '),
1332|    701	      rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
1333|    702	      explanation:
1334|    703	        `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
1335|    704	        + 'multipliers are multiplied together and compared once with the single observed '
1336|    705	        + 'multiplier; the interval is never counted twice.'
1337|    706	        + (clusterEvents.some((event) => !event.amountsComplete)
1338|    707	          ? ' The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
1339|    708	            + (clusterEvents.some((event) => event.droppedAmountsUnknown)
1340|    709	              ? ' The references include dropped records that may add amounts.'
1341|    710	              : '')
1342|    711	          : ''),
1343|    712	    });
1344|    713	  }
1345|    714	  for (const interpretation of interpretations) {
1346|    715	    if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1347|    860	  if (prevRow !== undefined && prevRow.adjClose === undefined) {
1348|    861	    missingEvidence.push('The previous row has no Adj Close value.');
1349|    862	  }
1350|    863	  if (exRow !== undefined && exRow.adjClose === undefined) {
1351|    864	    missingEvidence.push('The ex-date row has no Adj Close value.');
1352|    865	  }
1353|    866	  if (clusterActions.some((action) => action.cashAmount === undefined)) {
1354|    867	    missingEvidence.push('A cash distribution record is missing its cash amount.');
1355|    868	  }
1356|    869	  if (dropped.length > 0) {
1357|    870	    if (!hasCertainCash && attributionUnknownCash.length === 0 && unknownTypeCandidates.size === 0) {
1358|    871	      droppedMissingClauses.push(`any cash distribution amount for ${exDate} beyond the usable records is unknown`);
1359|    872	    }
1360|    873	    missingEvidence.push(
1361|    874	      `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
1362|    875	      + `and were dropped before the audit (${dropped.map((entry) => entry.code).join(', ')}); `
1363|    876	      + `${droppedMissingClauses.join('; ')}.`,
1364|    877	    );
1365|    878	  }
1366|    879	  if (droppedSplits.length > 0) {
1367| 
1368|  succeeded in 25307ms:
1369| v24.22.1
1370| 
1371| 
1372|  Test Files  4 failed | 38 passed (42)
1373|       Tests  23 failed | 406 passed (429)
1374|    Start at  06:47:36
1375|    Duration  24.25s (tests 82%, import 12%, transform 4%, worker 2%)
1376| 
1377|     Isolate  42 workers spawned · ~638ms startup each (spawn + environment, per file)
1378|              at least ~8.29s faster with isolate: false — reuses workers across files instead of one per file
1379| 
1380| 
1381| exec
1382| /bin/bash -lc "grep -m5 -E 'Error|Traceback' /tmp/r7log; tail -6 /tmp/r7log; nl -ba src/core/distribution-audit.ts|sed -n '416,479p;583,622p;743,772p';grep -nE 'unknownOff|amountsUnknown|usable|unknown attribution' src/core/evidence.ts; head -14 tests/unit/repro-r6-astra*; grep -nE 'cashAmount|cash_amount' src/{core/validate,io/csv}.ts; ls tests/e2e" in /home/hatch/workspace/p048-establishment-r7
1383|  succeeded in 0ms:
1384| Error: spawnSync python3 EPERM
1385| Error: spawnSync python3 EPERM
1386| Error: spawnSync python3 EPERM
1387| Error: spawnSync python3 EPERM
1388| Error: spawnSync python3 EPERM
1389|    Start at  06:47:36
1390|    Duration  24.25s (tests 82%, import 12%, transform 4%, worker 2%)
1391| 
1392|     Isolate  42 workers spawned · ~638ms startup each (spawn + environment, per file)
1393|              at least ~8.29s faster with isolate: false — reuses workers across files instead of one per file
1394| 
1395|    416	  );
1396|    417	
1397|    418	  // R-06 semantic merge: cash_dividend records transcribe the source
1398|    419	  // Dividends field. Under INCLUDES_CAPITAL_GAINS that field already
1399|    420	  // contains the capital gains, so the ordinary amount is derived by
1400|    421	  // subtracting them (a negative result means the records contradict the
1401|    422	  // declaration). Under ORDINARY_ONLY (and UNKNOWN, where interpretations
1402|    423	  // are presented without a verdict) the field total is the ordinary amount.
1403|    424	  const deriveOrdinary = (cashTotal: Decimal, capitalGainTotal: Decimal): Decimal =>
1404|    425	    config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1405|    426	      ? cashTotal.minus(capitalGainTotal)
1406|    427	      : cashTotal;
1407|    428	  const ordinaryAmount = deriveOrdinary(cashDividendAmount, capitalGainAmount);
1408|    429	
1409|    430	  const isReliableCash = (entry: DroppedRow): boolean =>
1410|    431	    entry.reliableActionType && entry.actionType !== undefined
1411|    432	    && CASH_ACTION_TYPES.has(entry.actionType);
1412|    433	  // Fix-6 J-02/J-03: evidence inherits the amount computation's
1413|    434	  // constraints at the ex-date it describes. A reliable date rules
1414|    435	  // out other dates even when the row's symbol or type is unknown.
1415|    436	  const classifyDroppedCash = (date: string) => {
1416|    437	    const isOtherDate = (entry: DroppedRow): boolean => entry.reliableDate && entry.exDate !== date;
1417|    438	    const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
1418|    439	      certain && isReliableCash(entry) && entry.exDate === date);
1419|    440	    const otherDateProvenCash = droppedAffecting.filter(({ entry }) =>
1420|    441	      isReliableCash(entry) && isOtherDate(entry));
1421|    442	    const attributionUnknownCash = droppedAffecting.filter(({ entry, certain }) =>
1422|    443	      isReliableCash(entry) && !(certain && entry.exDate === date) && !isOtherDate(entry));
1423|    444	    const unknownTypeThisDate = droppedAffecting.filter(({ entry }) =>
1424|    445	      !entry.reliableActionType && entry.reliableDate && entry.exDate === date);
1425|    446	    const unknownTypeOtherDate = droppedAffecting.filter(({ entry }) =>
1426|    447	      !entry.reliableActionType && isOtherDate(entry));
1427|    448	    const unknownTypeUnattributed = droppedAffecting.filter(({ entry }) =>
1428|    449	      !entry.reliableActionType && !entry.reliableDate);
1429|    450	    return {
1430|    451	      certainCashDropped, otherDateProvenCash, attributionUnknownCash,
1431|    452	      unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
1432|    453	    };
1433|    454	  };
1434|    455	  const currentDroppedCash = classifyDroppedCash(exDate);
1435|    456	
1436|    457	  // Interval-level aggregates: ex-dates sharing one (prevRow, exRow)
1437|    458	  // observation interval are judged jointly (R-03), so the conclusion
1438|    459	  // inputs come from the whole cluster, not this ex-date alone.
1439|    460	  const clusterActions = cluster.groups.flatMap((entry) => entry.actions);
1440|    461	  const clusterEvents = cluster.groups.map((entry) => {
1441|    462	    const cash = amountOf(entry.actions, 'cash_dividend');
1442|    463	    const capitalGain = amountOf(entry.actions, 'capital_gain_distribution');
1443|    464	    const groupDroppedCash = entry === group ? currentDroppedCash : classifyDroppedCash(entry.exDate);
1444|    465	    const droppedAmountsUnknown = groupDroppedCash.certainCashDropped.length > 0
1445|    466	      || groupDroppedCash.attributionUnknownCash.length > 0
1446|    467	      || groupDroppedCash.unknownTypeThisDate.length > 0
1447|    468	      || groupDroppedCash.unknownTypeUnattributed.length > 0;
1448|    469	    return {
1449|    470	      exDate: entry.exDate,
1450|    471	      droppedAmountsUnknown,
1451|    472	      amountsComplete: !droppedAmountsUnknown
1452|    473	        && entry.actions.every((action) => action.cashAmount !== undefined),
1453|    474	      ordinary: deriveOrdinary(cash, capitalGain),
1454|    475	      capitalGain,
1455|    476	      unknown: amountOf(entry.actions, 'unknown_cash_distribution'),
1456|    477	    };
1457|    478	  });
1458|    479	  const includesCapitalGains = config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS';
1459|    583	  if (attributionUnknownCash.length > 0) {
1460|    584	    syntheticClauses.push(hasCertainCash
1461|    585	      ? `Additional dropped cash-type record(s) with attribution unknown may also involve ${exDate}; `
1462|    586	        + 'whether they belong to this symbol and date cannot be proven'
1463|    587	      : `dropped cash-type record(s) with unreliable attribution exist (${droppedIdentities(attributionUnknownCash)}), `
1464|    588	        + 'but whether they belong to this symbol and date cannot be proven');
1465|    589	    droppedMissingClauses.push(
1466|    590	      'whether the cash-type rows with attribution unknown belong to this symbol and date is unknown',
1467|    591	    );
1468|    592	  }
1469|    593	  const article = hasCertainCash ? 'A' : 'a';
1470|    594	  for (const [date, rows] of droppedRowsByDate(otherDateProvenCash)) {
1471|    595	    const certainRows = rows.filter(({ certain }) => certain);
1472|    596	    const uncertainRows = rows.filter(({ certain }) => !certain);
1473|    597	    if (certainRows.length > 0) {
1474|    598	      syntheticClauses.push(
1475|    599	        `${article} dropped cash record dated ${date} (${droppedIdentities(certainRows)}) `
1476|    600	        + 'is proven to belong to another ex-date of the joint interval'
1477|    601	        + (hasCertainCash ? ` and is not a record for ${exDate}` : ''),
1478|    602	      );
1479|    603	      droppedMissingClauses.push(
1480|    604	        `the dropped cash record(s) dated ${date} belong to another ex-date of the interval `
1481|    605	        + 'and their amounts are unknown',
1482|    606	      );
1483|    607	    }
1484|    608	    if (uncertainRows.length > 0) {
1485|    609	      syntheticClauses.push(
1486|    610	        `${article} dropped cash-type record reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
1487|    611	        + `is not a record for ${exDate}, although whether it belongs to this symbol cannot be proven`,
1488|    612	      );
1489|    613	      droppedMissingClauses.push(
1490|    614	        `the dropped cash-type record(s) reliably dated ${date} are not records for ${exDate}, `
1491|    615	        + 'and whether they belong to this symbol is unknown',
1492|    616	      );
1493|    617	    }
1494|    618	  }
1495|    619	  if (unknownTypeCandidates.size > 0) {
1496|    620	    const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
1497|    621	    syntheticClauses.push(
1498|    622	      (hasCertainCash ? 'Additional dropped row(s) with unknown type' : 'the dropped row(s) with unknown type')
1499|    743	  if (currentGroupProvenNegative) {
1500|    744	    counterEvidence.push({
1501|    745	      formulaId: 'DIST.FIELD_SEMANTICS_CONTRADICTION',
1502|    746	      observed:
1503|    747	        `cashDividend=${decimalToString(cashDividendAmount)}, `
1504|    748	        + `capitalGain=${decimalToString(capitalGainAmount)}, `
1505|    749	        + `derivedOrdinary=${decimalToString(ordinaryAmount)}`,
1506|    750	      rowRefs: actionRefs,
1507|    751	      explanation:
1508|    752	        'The Dividends field is declared to include capital gains, yet the cash_dividend total '
1509|    753	        + `is smaller than the capital-gain total for ex-date ${exDate}. Subtracting would make `
1510|    754	        + 'the ordinary amount negative, so the records contradict the declared semantics.',
1511|    755	    });
1512|    756	  }
1513|    757	  if (dropped.length > 0) {
1514|    758	    counterEvidence.push({
1515|    759	      formulaId: 'DIST.DROPPED_ACTION',
1516|    760	      observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
1517|    761	      rowRefs: droppedCashRefs,
1518|    762	      explanation:
1519|    763	        `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
1520|    764	        + 'and bear on this distribution; they were dropped during parsing or validation, '
1521|    765	        + 'so the total distribution amount is unknown and the check cannot be judged.',
1522|    766	    });
1523|    767	  }
1524|    768	  if (droppedSplits.length > 0) {
1525|    769	    counterEvidence.push({
1526|    770	      formulaId: 'DIST.DROPPED_SPLIT_ACTION',
1527|    771	      observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
1528|    772	      rowRefs: droppedSplitRefs,
1529| 120:  // 'not-provided'): only the 'absent' tier (usable actions file,
1530| 127:      ? hypothesis.unknownOffDateOnly
1531| 128:        ? 'with no usable split action record; the only dropped candidate rows are reliably dated '
1532| 131:        : 'with no usable split action record; whether one exists cannot be determined '
1533| 132:          + '(dropped rows with unknown attribution may include one).'
1534| 134:        ? 'with no usable split action record; no actions file was provided, so whether '
1535| 137:          ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
1536| 252:        'A usable corporate action record for the suspected split is unavailable.',
1537| 275:  // Fix-4 K-03: a synthetic group has no usable cash record, so its
1538| 277:  // Fix-6: with dropped action rows, qualify sums of usable records.
1539| 278:  const amounts = check.amountsUnknown
1540| 279:    ? '(distribution amounts unknown: no usable cash distribution record)'
1541| 282:      + (check.droppedActionRefs.length > 0 ? ', usable records only (dropped rows may add unknown amounts)' : '')
1542| // T013 round 6: coordinator reproductions of Astra findings
1543| // J-01..J-05 (05_code_review/astra_final_round6.md). Assertions
1544| // state spec-correct behaviour; a failing assertion reproduces
1545| // the defect through the real Worker pipeline.
1546| import { describe, expect, it } from 'vitest';
1547| import {
1548|   DEFAULT_AUDIT_CONFIG,
1549|   type AuditConfig, type AuditReport,
1550| } from '../../src/core/types';
1551| import { handleAuditRequest } from '../../src/worker/audit.worker';
1552| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
1553| 
1554| const DECLARED: AuditConfig = {
1555|   ...DEFAULT_AUDIT_CONFIG,
1556| src/core/validate.ts:111:    const { actionType, splitNum, splitDen, cashAmount } = row;
1557| src/core/validate.ts:126:      if (cashAmount !== undefined) {
1558| src/core/validate.ts:128:          row, 'UNEXPECTED_FIELD', `Unexpected cash_amount ${cashAmount} on a ${actionType} row.`,
1559| src/core/validate.ts:129:          'cash_amount', 'WARNING',
1560| src/core/validate.ts:133:      if (cashAmount === undefined) {
1561| src/core/validate.ts:134:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires cash_amount.`, 'cash_amount'));
1562| src/core/validate.ts:135:      } else if (cashAmount.lte(0)) {
1563| src/core/validate.ts:136:        issues.push(rowIssue(row, 'INVALID_CASH_AMOUNT', `cash_amount must be positive. Received ${cashAmount}.`, 'cash_amount'));
1564| src/core/validate.ts:138:      // Symmetric with cash_amount on a split row: warn, but keep the row.
1565| src/io/csv.ts:808:    const cashAmount = record.decimal('cash_amount');
1566| src/io/csv.ts:813:      symbol, exDate, actionType, cashAmount, splitNum, splitDen,
1567| audit-flow.spec.ts
1568| helpers.ts
1569| 
1570| exec
1571| /bin/bash -lc 'npm test -- --no-cache > /tmp/r7full 2>&1; tail -12 /tmp/r7full' in /home/hatch/workspace/p048-establishment-r7
1572| exec
1573| /bin/bash -lc "sed -n '583,622p;1025,1092p' src/core/distribution-audit.ts; sed -n '124,133p;278,298p' src/core/evidence.ts; grep -nE 'attempt|50_000|250_000|rowCount|elapsed|perf' tests/e2e/*;grep -nE 'AA-|expected|sort|manifest' tests/unit/audit.test.ts|head -28; git diff f3c272f"'^ HEAD src/io/csv.ts|grep '"'"'^[+-]'"'; ls node_modules/.bin|grep -E 'tsx|esbuild|vite'" in /home/hatch/workspace/p048-establishment-r7
1574|  succeeded in 435ms:
1575|   if (attributionUnknownCash.length > 0) {
1576|     syntheticClauses.push(hasCertainCash
1577|       ? `Additional dropped cash-type record(s) with attribution unknown may also involve ${exDate}; `
1578|         + 'whether they belong to this symbol and date cannot be proven'
1579|       : `dropped cash-type record(s) with unreliable attribution exist (${droppedIdentities(attributionUnknownCash)}), `
1580|         + 'but whether they belong to this symbol and date cannot be proven');
1581|     droppedMissingClauses.push(
1582|       'whether the cash-type rows with attribution unknown belong to this symbol and date is unknown',
1583|     );
1584|   }
1585|   const article = hasCertainCash ? 'A' : 'a';
1586|   for (const [date, rows] of droppedRowsByDate(otherDateProvenCash)) {
1587|     const certainRows = rows.filter(({ certain }) => certain);
1588|     const uncertainRows = rows.filter(({ certain }) => !certain);
1589|     if (certainRows.length > 0) {
1590|       syntheticClauses.push(
1591|         `${article} dropped cash record dated ${date} (${droppedIdentities(certainRows)}) `
1592|         + 'is proven to belong to another ex-date of the joint interval'
1593|         + (hasCertainCash ? ` and is not a record for ${exDate}` : ''),
1594|       );
1595|       droppedMissingClauses.push(
1596|         `the dropped cash record(s) dated ${date} belong to another ex-date of the interval `
1597|         + 'and their amounts are unknown',
1598|       );
1599|     }
1600|     if (uncertainRows.length > 0) {
1601|       syntheticClauses.push(
1602|         `${article} dropped cash-type record reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
1603|         + `is not a record for ${exDate}, although whether it belongs to this symbol cannot be proven`,
1604|       );
1605|       droppedMissingClauses.push(
1606|         `the dropped cash-type record(s) reliably dated ${date} are not records for ${exDate}, `
1607|         + 'and whether they belong to this symbol is unknown',
1608|       );
1609|     }
1610|   }
1611|   if (unknownTypeCandidates.size > 0) {
1612|     const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
1613|     syntheticClauses.push(
1614|       (hasCertainCash ? 'Additional dropped row(s) with unknown type' : 'the dropped row(s) with unknown type')
1615|   }
1616|   groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1617| 
1618|   /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
1619|   const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
1620|     (cluster.prevRow === undefined || date > cluster.prevRow.date)
1621|     && (cluster.exRow === undefined || date <= cluster.exRow.date);
1622| 
1623|   // Fix-2 N-01: members of one observation interval share one observed
1624|   // multiplier, so they share the dropped-row facts of the whole
1625|   // interval: the cluster's cash-dropped set is the union over its
1626|   // ex-dates (certain attribution) plus unattributable rows scoped by
1627|   // whichever fields are reliable, passed to every member check.
1628|   const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1629|     const symbol = cluster.groups[0]!.symbol;
1630|     const union: AffectingDroppedRow[] = [];
1631|     const seen = new Set<string>();
1632|     const add = (entry: DroppedRow, certain: boolean) => {
1633|       const key = `${entry.file}\u0000${entry.row}`;
1634|       if (seen.has(key)) return;
1635|       seen.add(key);
1636|       union.push({ entry, certain });
1637|     };
1638|     for (const group of cluster.groups) {
1639|       for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
1640|         add(entry, true);
1641|       }
1642|     }
1643|     for (const entry of unattributable) {
1644|       if (droppedSymbolExcluded(entry, symbol)) continue;
1645|       if (entry.reliableDate && entry.exDate !== undefined
1646|         && !cashDateInInterval(cluster, entry.exDate)) continue;
1647|       add(entry, false);
1648|     }
1649|     return union;
1650|   };
1651|   // Fix-2 N-13: a dropped split record whose ex-date falls in
1652|   // (prevDate, exRowDate] leaves the interval's split factor unknown.
1653|   const clusterSplitDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1654|     const symbol = cluster.groups[0]!.symbol;
1655|     const affecting: AffectingDroppedRow[] = [];
1656|     for (const entry of splitDropped) {
1657|       if (droppedSymbolExcluded(entry, symbol)) continue;
1658|       const inScope = entry.reliableDate && entry.exDate !== undefined
1659|         ? cashDateInInterval(cluster, entry.exDate)
1660|         : undefined;
1661|       if (inScope === false) continue;
1662|       affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1663|     }
1664|     return affecting;
1665|   };
1666|   // Fix-2 N-15: a dropped price row dated within [prevDate, exRowDate]
1667|   // could have been an interval endpoint (or displaced one), so the
1668|   // interval input is incomplete.
1669|   const clusterPriceDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1670|     const symbol = cluster.groups[0]!.symbol;
1671|     const affecting: AffectingDroppedRow[] = [];
1672|     for (const entry of droppedPrices) {
1673|       if (droppedSymbolExcluded(entry, symbol)) continue;
1674|       const inScope = entry.reliableDate && entry.date !== undefined
1675|         ? (cluster.prevRow === undefined || entry.date >= cluster.prevRow.date)
1676|           && (cluster.exRow === undefined || entry.date <= cluster.exRow.date)
1677|         : undefined;
1678|       if (inScope === false) continue;
1679|       affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1680|     }
1681|     return affecting;
1682|   };
1683|   const recordNote = hypothesis.recordExistence === 'dropped'
1684|     ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
1685|     : hypothesis.recordExistence === 'unknown'
1686|       ? hypothesis.unknownOffDateOnly
1687|         ? 'with no usable split action record; the only dropped candidate rows are reliably dated '
1688|           + `${hypothesis.offDateUnknownDates?.join(', ')} (not the event date), so they cannot be split records `
1689|           + 'for this date, but whether they all belong to this symbol cannot be determined.'
1690|         : 'with no usable split action record; whether one exists cannot be determined '
1691|           + '(dropped rows with unknown attribution may include one).'
1692|       : hypothesis.recordExistence === 'not-provided'
1693|   const amounts = check.amountsUnknown
1694|     ? '(distribution amounts unknown: no usable cash distribution record)'
1695|     : `(ordinary ${decimalToString(check.ordinaryAmount)}, `
1696|       + `capital gain ${decimalToString(check.capitalGainAmount)}`
1697|       + (check.droppedActionRefs.length > 0 ? ', usable records only (dropped rows may add unknown amounts)' : '')
1698|       + ')';
1699|   return (
1700|     `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
1701|     + `${amounts}.${joint}${note}`
1702|   );
1703| }
1704| 
1705| export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
1706|   return checks.map((check) => ({
1707|     category: 'DISTRIBUTION' as const,
1708|     code: check.code,
1709|     status: check.conclusion,
1710|     severity: severityForStatus(check.conclusion, 'DISTRIBUTION'),
1711|     symbol: check.symbol,
1712|     eventDate: check.exDate,
1713|     hypothesis: distributionHypothesisText(check),
1714| 18:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
1715| 28:  expectedStatus: string;
1716| 32:    expectedStatus: string;
1717| 43:  const manifest = [
1718| 54:    manifest.push(
1719| 60:    input: { prices: validPrices.rows, actions: validActions.rows, intraday, manifest },
1720| 63:    expectedStatus: fixture.expectedStatus,
1721| 72:// R-19: exact expected finding multisets (category:status), hand-checked
1722| 73:// against each fixture's derivation. A weaker "expected status present"
1723| 76:  'AA-01': ['SPLIT:CONSISTENT'],
1724| 77:  'AA-02': ['SPLIT:CONSISTENT'],
1725| 78:  'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
1726| 79:  'AA-04': ['DISTRIBUTION:CONSISTENT'],
1727| 80:  'AA-05': ['DISTRIBUTION:INDETERMINATE'],
1728| 81:  'AA-06': ['DISTRIBUTION:INDETERMINATE'],
1729| 82:  'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
1730| 83:  'AA-08': ['SESSION:INDETERMINATE'],
1731| 87:  it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
1732| 88:    const { expectedStatus } = await loadAuditFixture(id);
1733| 114:      .sort();
1734| 115:    expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
1735| 116:    // The fixture's declared expected status is part of the multiset, and
1736| 118:    expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
1737| 119:    const expectedConfirmed = EXPECTED_FINDING_MULTISETS[id]!
1738| 123:    ).toHaveLength(expectedConfirmed);
1739| 129:  it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
1740| 130:    const report = await runFixture('AA-03');
1741| 137:  it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
1742| --- a/src/io/csv.ts
1743| +++ b/src/io/csv.ts
1744| -  // unprocessed. Only a row-limit rejection caps the encountered
1745| -  // count at the limit plus one (counting stops there, and the
1746| -  // report limitations state the cap and that the true count may
1747| -  // be higher); every other whole-file rejection — header
1748| -  // tokenizer errors, multi-layer headers, header structure
1749| -  // errors — reports the full encountered count, even past the
1750| -  // row limit. Files rejected before tokenization (oversized,
1751| +  // unprocessed. Header tokenizer errors and MULTI_LAYER_HEADER
1752| +  // take precedence over the row limit and report the full
1753| +  // encountered count even past the limit. Header structure is
1754| +  // checked after the row limit. Past the limit, TOO_MANY_ROWS
1755| +  // reports a disclosed count capped at the limit plus one and
1756| +  // the structure defect is not separately reported. At or below
1757| +  // the limit, a structure rejection reports the full encountered
1758| +  // count. Files rejected before tokenization (oversized,
1759| -    // (fix-5 L-04: a header rejection never caps the count).
1760| +    // (fix-5 L-04: a header tokenizer rejection never caps the count).
1761| esbuild
1762| vite
1763| vitest
1764| 
1765| codex
1766| 两个 repro 文件的 Git 比对显示为 100% 重命名，`csv.ts` 只改了注释。首轮全测中，沙箱阻止了 Vitest 启动 Python oracle，我已启动复跑。接下来会重点核对完整组与异日删行并存时的金额措辞。
1767| exec
1768| /bin/bash -lc "tail /tmp/r7full; grep -nE 'attempt|50_000|250_000|rowCount|elapsed|perf' tests/e2e/*; sed -n '974,1027p' src/core/distribution-audit.ts; grep -n 'expect(' tests/unit/fix6*; grep -nE 'it\\(' tests/unit/repro-r5*|grep -Ei 'quote|limit|ragged|column'; git log -2 --format=%h --name-status 31d86e2 -- tests/unit; head -16 05_code_review/astra_final_round6.md" in /home/hatch/workspace/p048-establishment-r7
1769|  succeeded in 401ms:
1770| 
1771| > actionaudit@0.1.0 test
1772| > vitest run --no-cache
1773| 
1774| 
1775|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r7
1776| 
1777|   actions: readonly CorporateAction[],
1778|   config: AuditConfig,
1779|   droppedActions: readonly DroppedRow[] = [],
1780|   droppedPrices: readonly DroppedRow[] = [],
1781|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
1782| ): DistributionCheck[] {
1783|   const pricesBySymbol = new Map<string, PriceRow[]>();
1784|   for (const row of prices) {
1785|     const rows = pricesBySymbol.get(row.symbol) ?? [];
1786|     rows.push(row);
1787|     pricesBySymbol.set(row.symbol, rows);
1788|   }
1789|   for (const rows of pricesBySymbol.values()) {
1790|     rows.sort((a, b) => compareText(a.date, b.date) || a.sourceRow - b.sourceRow);
1791|   }
1792| 
1793|   const groups = groupCashActions(actions);
1794| 
1795|   // R-05 + fix-2 (N-01/N-13/N-14), scoped by the fix-3 per-field
1796|   // reliability contract: dropped action rows must reach every
1797|   // distribution check they could bear on. Reliably split-typed rows
1798|   // bear on the interval containing their ex-date (N-13); every other
1799|   // dropped action row (cash-typed, unrecognized type, or unreliable
1800|   // type — possibly cash, N-14) is cash-possible. A cash-possible row
1801|   // with reliable symbol+exDate is attributed to that ex-date and
1802|   // creates a synthetic group when no surviving cash row shares it.
1803|   // Scoping uses reliable fields only (fix-3 ruling 5): a reliable
1804|   // date bounds propagation to intervals covering that date even when
1805|   // the symbol is unreliable (M-05), a reliable symbol bounds it to
1806|   // that symbol's checks when the date is unreliable, and a row with
1807|   // neither reliable reaches every check.
1808|   const isReliableSplit = (entry: DroppedRow): boolean =>
1809|     entry.reliableActionType && entry.actionType !== undefined
1810|     && SPLIT_ACTION_TYPES.has(entry.actionType);
1811|   const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
1812|   const splitDropped = droppedActions.filter(isReliableSplit);
1813|   const droppedByKey = new Map<string, DroppedRow[]>();
1814|   const unattributable: DroppedRow[] = [];
1815|   for (const entry of cashDropped) {
1816|     if (entry.reliableSymbol && entry.symbol !== undefined
1817|       && entry.reliableDate && entry.exDate !== undefined) {
1818|       const key = `${entry.symbol}\u0000${entry.exDate}`;
1819|       const list = droppedByKey.get(key) ?? [];
1820|       list.push(entry);
1821|       droppedByKey.set(key, list);
1822|       if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
1823|         groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
1824|       }
1825|     } else {
1826|       unattributable.push(entry);
1827|     }
1828|   }
1829|   groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1830| 
1831| 90:    expect(joint.observed).toContain('2026-03-10: D=unknown');
1832| 91:    expect(joint.observed).toContain('2026-03-11: D=unknown');
1833| 92:    expect(joint.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 4)).toBe(true);
1834| 109:    expect(joint.observed).toContain('2026-03-10: D=2');
1835| 110:    expect(joint.observed).toContain('2026-03-11: D=3');
1836| 111:    expect(joint.observed).not.toContain('unknown');
1837| 132:    expect(finding.counterEvidence
1838| 134:    expect(finding.missingEvidence.join('\n')).toContain('cannot be verified');
1839| 153:    expect(record.explanation).toContain('2026-03-11');
1840| 154:    expect(record.explanation).not.toContain('may also involve 2026-03-10');
1841| 155:    expect(record.explanation).not.toContain('their symbol or date cannot be proven');
1842| 156:    expect(record.explanation).not.toContain('unreliable attribution');
1843| 173:    expect(record.explanation).toContain('Every cash distribution record for 2026-03-10 was dropped');
1844| 174:    expect(record.explanation).toContain('unknown type (actions:actions.csv:3)');
1845| 175:    expect(record.explanation).not.toContain('the dropped action row(s) cited have unknown type');
1846| 189:    expect(finding.status).toBe('SUSPECTED_ANOMALY');
1847| 191:    expect(text).toContain('No corporate action record declares a split at this date');
1848| 192:    expect(text).toContain('2026-03-09');
1849| 195:    expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
1850| 196:    expect(offDate.explanation).toContain('unknown type');
1851| 211:    expect(text).toContain('cannot be determined');
1852| 212:    expect(text).not.toContain('No corporate action record declares a split at this date');
1853| 215:    expect(offDate.explanation).toContain('2026-03-09');
1854| 216:    expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 3 }]);
1855| 220:    expect(unknown.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
1856| 235:    expect(finding.counterEvidence
1857| 237:    expect(finding.counterEvidence
1858| 239:    expect(text).not.toContain('No corporate action record declares a split at this date');
1859| 240:    expect(text).not.toContain('may include a split record for this symbol');
1860| 241:    expect(finding.hypothesis).not.toContain('whether one exists cannot be determined');
1861| 242:    expect(text).toContain('cannot be determined');
1862| tests/unit/repro-r5-astra.test.ts:175:  it('multi-layer actions beyond the limit must report all encountered records or disclose the cap', () => {
1863| tests/unit/repro-r5-coordinator.test.ts:79:  it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
1864| tests/unit/repro-r5-coordinator.test.ts:88:  it('Q2 cells>header with quote in final present column: count unprovable, both downgrade', async () => {
1865| tests/unit/repro-r5-coordinator.test.ts:97:  it('Q3 malformed trailing quote in volume only, cells==header: precise X downgrade', async () => {
1866| tests/unit/repro-r5-coordinator.test.ts:106:  it('Q4 malformed symbol quote, reliable date outside windows: no downgrade', async () => {
1867| tests/unit/repro-r5-coordinator.test.ts:115:  it('Q4b malformed symbol quote, reliable date inside windows: cross-symbol downgrade', async () => {
1868| tests/unit/repro-r5-coordinator.test.ts:124:  it('Q11 permuted header, quote in symbol column (last): symbol unreliable, date scopes cross-symbol', async () => {
1869| tests/unit/repro-r5-coordinator.test.ts:150:  it('Q12 properly quoted symbol + last-column quote: symbol reliable, X only', async () => {
1870| tests/unit/repro-r5-coordinator.test.ts:159:  it('Q17 precise last-column-quote row downgrades CONFIRMED to SUSPECTED for X only', async () => {
1871| tests/unit/repro-r5-coordinator.test.ts:168:  it('Q18 session: last-column quote intraday row scoped to its session date and symbol', async () => {
1872| tests/unit/repro-r5-coordinator.test.ts:344:  it('Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped', () => {
1873| 31d86e2
1874| 
1875| A	tests/unit/fix6-regressions.test.ts
1876| A	tests/unit/repro-r6-astra.test.ts
1877| A	tests/unit/repro-r6-coordinator.test.ts
1878| edbb020
1879| 
1880| M	tests/unit/fix4-regressions.test.ts
1881| M	tests/unit/fix5-regressions.test.ts
1882| A	tests/unit/repro-r5-astra.test.ts
1883| A	tests/unit/repro-r5-coordinator.test.ts
1884| # P048 ActionAudit — T013 Round 6 定向复审报告
1885| 
1886| **总评：NO-GO，暂不进入 T014 发布冻结。**
1887| 
1888| 被审分支 `p048-r6`，commit `0e2e141`。本轮确认 fix-5 已消除 R5 的主要触发缺陷，但联合区间、现金金额呈现和拆股存在性解释仍有直接反例。
1889| 
1890| | 指标 | 本轮结果 |
1891| |---|---:|
1892| | FIXED | 7 |
1893| | PARTIALLY_FIXED | 2 |
1894| | NOT_FIXED | 0 |
1895| | P0 | 0 |
1896| | P1 | 4 |
1897| | P2 | 1 |
1898| | P3 | 0 |
1899| | 原仓库单测 | 394/394 通过 |
1900| 
1901|  succeeded in 21966ms:
1902| 
1903|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r7
1904| 
1905| 
1906|  Test Files  42 passed (42)
1907|       Tests  429 passed (429)
1908|    Start at  06:48:10
1909|    Duration  20.95s (tests 83%, import 13%, transform 3%, worker 2%)
1910| 
1911|     Isolate  42 workers spawned · ~561ms startup each (spawn + environment, per file)
1912|              at least ~7.29s faster with isolate: false — reuses workers across files instead of one per file
1913| 
1914| 
1915| exec
1916| /bin/bash -lc "cat >/tmp/r7tail <<'EOF'
1917| import {serializeReport} from './src/io/export'
1918| const c='cash_dividend',g='capital_gain_distribution',s='stock_split'
1919| const cases={both:'10c"'!/11c!'"',half:'10c2/11c"'!'"',neg:'10c2/11g3',bad:'10c"'!/10g3'"',gain:'10c2/10g"'!'"',two:'10g3/11g4',zero:'10c3/10g3/11g4',ord:'10c2/11g3',roc:'10r2/10c"'!/11c3'"',mixed:'10c"'!/11c!/_11c!/xxc!/10t/11t/xxt'"',other:'10t/11c"'!'"',unc:'10c2/11c3/xxc"'!'"',cur:'10c2/10g3/11c4',single:'10c2/_11c"'!'"',usable:'10s2',drop:'10s-',abs:'',none:'',reject:'',a1:'_09s-',a2:'09t',b:'_10s-',ab:'_10s-/_09s-',cd:'09s-/_09s-',mix:'09t/_06s-',cash:'10c2',multi:'10c2/10s-'}
1920| for(const [id,spec] of Object.entries(cases)){
1921| const split=Object.keys(cases).indexOf(id)>=14
1922| const rows=spec?spec.split('/').map((str,i)=>{
1923| const [,u,d,t,v]=str.match(/"'^(_?)(..)(.)(.*)$/)
1924| return [u?'"'':'X','2026-03-'+d,({c,g,s,t:'typo',r:'return_of_capital'})[t],t=='s'?'':v=='"'!'"'?'-1':v,t=='s'?v=='-'?'-2':'2':'',t=='s'?'1':''].join(',')+(id=='cur'?i==1?',EUR':',USD':'')
1925| }):[]
1926| const files:any=[{role:'prices',fileName:'p',text:split?splitPrices():JOINT_PRICES}]
1927| if(id"'!=='"'none')files.push({role:'actions',fileName:'a',text:id=='reject'?'x,y\\na,b':[ACTION_HEADER+(id=='cur'?',currency':''),...rows].join('\\n')})
1928| const run=()=>runWorker(id,files,{...DECLARED,dividendsFieldSemantics:id==='ord'||split?'ORDINARY_ONLY':'INCLUDES_CAPITAL_GAINS'})
1929| const r=await run(),r2=await run();r2.createdAt=r.createdAt
1930| if(serializeReport(r)"'!==serializeReport(r2))throw Error(id)
1931| console.log(JSON.stringify([id,rows,r.findings.filter(f=>f.symbol==='"'X'&&f.category===(split?'SPLIT':'DISTRIBUTION')),r.limitations]))
1932| }
1933| EOF
1934| (sed -n '6,72p' tests/unit/repro-r6-astra*|sed \"s@'../../src@'./src@g\";cat /tmp/r7tail)|node_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r7.mjs && node /tmp/r7.mjs >/tmp/r7out; tail /tmp/r7full; git grep -nE '250_000|250000|attempts' -- tests | head -20; git diff --summary f3c272f"'^ HEAD|tail -4' in /home/hatch/workspace/p048-establishment-r7
1935|  succeeded in 438ms:
1936| 
1937|   ../../../../tmp/r7.mjs  223.1kb
1938| 
1939| ⚡ Done in 24ms
1940| 
1941| 
1942|  Test Files  42 passed (42)
1943|       Tests  429 passed (429)
1944|    Start at  06:48:10
1945|    Duration  20.95s (tests 83%, import 13%, transform 3%, worker 2%)
1946| 
1947|     Isolate  42 workers spawned · ~561ms startup each (spawn + environment, per file)
1948|              at least ~7.29s faster with isolate: false — reuses workers across files instead of one per file
1949| 
1950| tests/privacy/perf.spec.ts:20:// Each case therefore runs three timed attempts and asserts the minimum
1951| tests/privacy/perf.spec.ts:30:  writeFileSync(PERF_LOG, 'T012 performance measurements (click Run -> results rendered, min of 3 attempts)\n');
1952| tests/privacy/perf.spec.ts:84:  const attempts: number[] = [];
1953| tests/privacy/perf.spec.ts:87:    attempts.push(elapsed);
1954| tests/privacy/perf.spec.ts:90:  const best = Math.min(...attempts);
1955| tests/privacy/perf.spec.ts:93:    `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
1956| tests/privacy/perf.spec.ts:95:  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1957| tests/privacy/perf.spec.ts:120:      intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1958| tests/privacy/perf.spec.ts:123:    '250000 intraday rows',
1959| tests/privacy/perf.spec.ts:124:    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1960| tests/privacy/perf.spec.ts:126:  await screenshot(page, 'T012-perf-250000-intraday.png');
1961| tests/unit/types-schema.test.ts:72:    expect(LIMITS.maxIntradayRows).toBe(250_000);
1962|  create mode 100644 evidence/test_logs/FIX6-2-gates.txt
1963|  create mode 100644 tests/unit/fix6-regressions.test.ts
1964|  rename {evidence/review => tests/unit}/repro-r6-astra.test.ts (100%)
1965|  rename {evidence/review => tests/unit}/repro-r6-coordinator.test.ts (100%)
1966| 
1967| exec
1968| /bin/bash -lc "python3 - <<'PY'
1969| import json
1970| for k,r,F,l in map(json.loads,open('/tmp/r7out')):
1971|  for f in F[:1]:
1972|   a=f['supportingEvidence']+f['counterEvidence'];m=f['missingEvidence'];h=f['hypothesis']
1973|   print(k,[x['status'][:4] for x in F],h if k in ['a1','mix','cur','half','cash','multi','neg','roc'] else '')
1974|   if k in ['half','mixed','a1','cur','single','multi']:print(m,[(i['observed'],i['explanation']) for i in a if i['formulaId'].startswith(('DIST.ACTION','DIST.INTERVAL','SPLIT.HYPOTHESIS.RECORD'))])
1975| PY" in /home/hatch/workspace/p048-establishment-r7
1976|  succeeded in 0ms:
1977| both ['INDE', 'INDE'] 
1978| half ['INDE', 'INDE'] X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly.
1979| ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_CASH_AMOUNT); the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval and their amounts are unknown; any cash distribution amount for 2026-03-10 beyond the usable records is unknown.'] [('cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)', 'Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.'), ('2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown', 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice. The joint comparison cannot be completed because the marked ex-date amounts are unknown. The references include dropped records that may add amounts.')]
1980| neg ['INDE', 'INDE'] X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than the capital-gain total for ex-date 2026-03-11, yielding a negative derived ordinary amount. The records contradict the declared field semantics and the distribution cannot be judged.
1981| bad ['INDE'] 
1982| gain ['INDE'] 
1983| two ['INDE', 'INDE'] 
1984| zero ['INDE', 'INDE'] 
1985| ord ['CONF', 'CONF'] 
1986| roc ['INDE', 'INDE'] X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 0, capital gain 0, usable records only (dropped rows may add unknown amounts)). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly.
1987| mixed ['INDE', 'INDE'] 
1988| ['7 dropped action row(s) falls in the interval (actions:a:6, actions:a:2, actions:a:7, actions:a:3) and may fall in the interval (attribution unknown) (actions:a:4, actions:a:5, actions:a:8) and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_CASH_AMOUNT, UNKNOWN_ACTION_TYPE, INVALID_CASH_AMOUNT, MISSING_SYMBOL, INVALID_DATE, INVALID_DATE); the dropped cash amounts for 2026-03-10 are unknown; whether the cash-type rows with attribution unknown belong to this symbol and date is unknown; the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval and their amounts are unknown; the dropped cash-type record(s) reliably dated 2026-03-11 are not records for 2026-03-10, and whether they belong to this symbol is unknown; whether the unknown-type rows (actions:a:6, actions:a:8) involve a cash distribution for 2026-03-10 is unknown; the dropped row(s) reliably dated 2026-03-11 have unknown type and are not records for 2026-03-10.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.'] [('amounts unknown (no usable cash distribution record)', 'Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. A dropped cash record dated 2026-03-11 (actions:a:3) is proven to belong to another ex-date of the joint interval and is not a record for 2026-03-10. A dropped cash-type record reliably dated 2026-03-11 (actions:a:4) is not a record for 2026-03-10, although whether it belongs to this symbol cannot be proven. Additional dropped row(s) with unknown type (actions:a:6, actions:a:8) may also involve a cash distribution. A dropped row reliably dated 2026-03-11 (actions:a:7) has unknown type and is not a record for 2026-03-10. All amounts are unknown.'), ('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown', 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice. The joint comparison cannot be completed because the marked ex-date amounts are unknown. The references include dropped records that may add amounts.')]
1989| other ['INDE', 'INDE'] 
1990| unc ['INDE', 'INDE'] 
1991| cur ['INDE', 'INDE'] X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary -1, capital gain 3). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly.
1992| ['Conflicting currencies (EUR, USD) prevent comparing amounts with prices.', 'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.'] [('cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0', 'Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total.'), ('2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=4, multiplier=0.96', 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.')]
1993| single ['INDE'] 
1994| ['1 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the dropped cash-type record(s) reliably dated 2026-03-11 are not records for 2026-03-10, and whether they belong to this symbol is unknown; any cash distribution amount for 2026-03-10 beyond the usable records is unknown.'] [('cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)', 'Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.')]
1995| usable ['CONS'] 
1996| drop ['SUSP'] 
1997| abs ['SUSP'] 
1998| none ['SUSP'] 
1999| reject ['SUSP'] 
2000| a1 ['SUSP'] X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; the only dropped candidate rows are reliably dated 2026-03-09 (not the event date), so they cannot be split records for this date, but whether they all belong to this symbol cannot be determined.
2001| ['No usable corporate action record is available for the suspected split. The dropped candidate row(s) are reliably dated 2026-03-09 and cannot be records for the event date; whether they belong to this symbol cannot be determined (symbol attribution unknown: MISSING_SYMBOL at actions:a:2). A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.', '1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the window input is incomplete.'] [('split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2)', 'No usable split record is available for this date. The only dropped candidate row(s) are reliably dated 2026-03-09, which excludes them as records for the event date 2026-03-10; whether they belong to this symbol cannot be determined for the row(s) whose symbol attribution is unknown, so the window input is incomplete and the jump cannot be confirmed as a split.')]
2002| a2 ['SUSP'] 
2003| b ['SUSP'] 
2004| ab ['SUSP'] 
2005| cd ['SUSP'] 
2006| mix ['SUSP'] X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; the only dropped candidate rows are reliably dated 2026-03-06, 2026-03-09 (not the event date), so they cannot be split records for this date, but whether they all belong to this symbol cannot be determined.
2007| cash ['SUSP'] X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record.
2008| multi ['SUSP'] X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used.
2009| ['A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:a:3); the record was provided but dropped before the audit, so its ratio is unknown.', '1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.'] []
2010| 
2011| exec
2012| /bin/bash -lc "python3 - <<'PY'
2013| import json
2014| for k,r,F,l in map(json.loads,open('/tmp/r7out')):
2015|  for f in F[:1]:
2016|   a=f['supportingEvidence']+f['counterEvidence'];m=f['missingEvidence'];h=f['hypothesis']
2017|   if k in ['cur','ord','neg','zero','two','a1','mix','roc','mixed','multi','bad','reject','none']:print(k,m[:2] if k in ['cur','reject','none','bad'] else '',[(i['formulaId'],i['observed'],i['explanation'] if k in ['a1','mix','mixed','roc'] else '') for i in a if any(w in i['formulaId'] for w in ['JOINT','CONTRAD','OFF_DATE','RETURN_OF','ACTION_RECORD'])],l if k in ['reject','none'] else '')
2018| PY" in /home/hatch/workspace/p048-establishment-r7
2019|  succeeded in 0ms:
2020| neg  [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', ''), ('DIST.INTERVAL_JOINT', '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1', '')] 
2021| bad ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_CASH_AMOUNT); the dropped cash amounts for 2026-03-10 are unknown.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.'] [('DIST.ACTION_RECORD', 'cashDividend=0, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)', '')] 
2022| two  [('DIST.ACTION_RECORD', 'cashDividend=0, ordinary=-3, capitalGain=3, returnOfCapital=0, unknown=0', ''), ('DIST.INTERVAL_JOINT', '2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1', ''), ('DIST.FIELD_SEMANTICS_CONTRADICTION', 'cashDividend=0, capitalGain=3, derivedOrdinary=-3', '')] 
2023| zero  [('DIST.ACTION_RECORD', 'cashDividend=3, ordinary=0, capitalGain=3, returnOfCapital=0, unknown=0', ''), ('DIST.INTERVAL_JOINT', '2026-03-10: D=3, multiplier=0.97; 2026-03-11: D=0, multiplier=1', '')] 
2024| ord  [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', ''), ('DIST.INTERVAL_JOINT', '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=3, multiplier=0.97', '')] 
2025| roc  [('DIST.ACTION_RECORD', 'cashDividend=0, ordinary=0, capitalGain=0, returnOfCapital=2, unknown=0 (usable records only; dropped rows may add unknown amounts)', 'Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.'), ('DIST.INTERVAL_JOINT', '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=3, multiplier=0.97', 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice. The joint comparison cannot be completed because the marked ex-date amounts are unknown. The references include dropped records that may add amounts.'), ('DIST.RETURN_OF_CAPITAL', '2', 'The return of capital is reported separately and is not counted as an ordinary dividend in any multiplier interpretation. The amount sums only the usable records; dropped rows may add unknown amounts.')] 
2026| mixed  [('DIST.ACTION_RECORD', 'amounts unknown (no usable cash distribution record)', 'Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. A dropped cash record dated 2026-03-11 (actions:a:3) is proven to belong to another ex-date of the joint interval and is not a record for 2026-03-10. A dropped cash-type record reliably dated 2026-03-11 (actions:a:4) is not a record for 2026-03-10, although whether it belongs to this symbol cannot be proven. Additional dropped row(s) with unknown type (actions:a:6, actions:a:8) may also involve a cash distribution. A dropped row reliably dated 2026-03-11 (actions:a:7) has unknown type and is not a record for 2026-03-10. All amounts are unknown.'), ('DIST.INTERVAL_JOINT', '2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=unknown, multiplier=unknown', 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice. The joint comparison cannot be completed because the marked ex-date amounts are unknown. The references include dropped records that may add amounts.')] 
2027| cur ['Conflicting currencies (EUR, USD) prevent comparing amounts with prices.', 'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.'] [('DIST.ACTION_RECORD', 'cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0', ''), ('DIST.INTERVAL_JOINT', '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=4, multiplier=0.96', ''), ('DIST.FIELD_SEMANTICS_CONTRADICTION', 'cashDividend=2, capitalGain=3, derivedOrdinary=-1', '')] 
2028| none ['Whether a corporate action record exists for the suspected split cannot be determined because no actions file was provided.'] [('SPLIT.HYPOTHESIS.NO_ACTION_RECORD', 'no corporate action record can be consulted (no actions file was provided)', '')] ['Session labels are taken as given in the input and are never inferred.', 'Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.', 'Distribution multiplier matching uses a fixed 0.1% relative tolerance.', 'Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.', 'No external data is fetched; the audit uses only the supplied files.', 'Raw input data is not modified; the report only describes the supplied rows.', 'No actions file was provided; corporate action records could not be consulted, so split and distribution checks that depend on them cannot confirm records.', 'No intraday file was provided; session checks could not be performed.']
2029| reject ['No usable corporate action record is available for the suspected split (the actions file is unavailable: MISSING_SYMBOL); whether a split record exists cannot be determined.'] [('SPLIT.HYPOTHESIS.NO_ACTION_RECORD', 'no usable split action record (actions file unavailable: MISSING_SYMBOL)', '')] ['Session labels are taken as given in the input and are never inferred.', 'Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.', 'Distribution multiplier matching uses a fixed 0.1% relative tolerance.', 'Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.', 'No external data is fetched; the audit uses only the supplied files.', 'Raw input data is not modified; the report only describes the supplied rows.', 'No intraday file was provided; session checks could not be performed.', 'File actions:a was unavailable (MISSING_SYMBOL); no usable rows could be read from it, so checks depending on it are indeterminate.']
2030| a1  [('SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION', 'dropped record(s) reliably dated inside the window but not at this date, with unknown attribution (MISSING_SYMBOL at actions:a:2)', 'A dropped record reliably dated 2026-03-09 (actions:a:2) falls in the judged window; its reliable date excludes it as a record for the event date 2026-03-10, although whether it belongs to this symbol cannot be proven.')] 
2031| mix  [('SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION', 'dropped record(s) reliably dated inside the window but not at this date, with unknown attribution (UNKNOWN_ACTION_TYPE at actions:a:2; MISSING_SYMBOL at actions:a:3)', 'A dropped record for this symbol dated 2026-03-09 (actions:a:2) has unknown type and falls in the judged window; its reliable date excludes it as a record for the event date 2026-03-10. A dropped record reliably dated 2026-03-06 (actions:a:3) falls in the judged window; its reliable date excludes it as a record for the event date 2026-03-10, although whether it belongs to this symbol cannot be proven.')] 
2032| multi  [('SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD', 'split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:3)', '')] 
2033| 
2034| exec
2035| /bin/bash -lc "nl -ba tests/privacy/perf.spec.ts|sed -n '48,125p'; sed -n '246,285p;469,479p;900,925p' src/core/distribution-audit.ts; grep -nE 'reliable|aligned|opening' src/io/csv.ts |head -20;grep -nE 'sort|ID|manifest|order' tests/unit/audit.test.ts|tail -15; cat evidence/test_logs/FIX6-2*|tail -14" in /home/hatch/workspace/p048-establishment-r7
2036|  succeeded in 0ms:
2037|     48	async function timedAttempt(page: Page, files: Record<string, string>, expectation: PerfExpectation): Promise<number> {
2038|     49	  await openApp(page);
2039|     50	  for (const [role, path] of Object.entries(files)) {
2040|     51	    await page.getByTestId(`file-${role}`).setInputFiles(path);
2041|     52	    // Wait until the slot has actually read and mapped the file: the
2042|     53	    // Continue button can enable on the prices slot alone while a large
2043|     54	    // intraday file is still being read, which would silently time a
2044|     55	    // prices-only audit (observed: a bogus 320 ms "250k" attempt).
2045|     56	    await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
2046|     57	    await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
2047|     58	  }
2048|     59	  await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
2049|     60	  await goToProfile(page);
2050|     61	  const started = Date.now();
2051|     62	  await page.getByTestId('run-audit').click();
2052|     63	  await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
2053|     64	  const elapsed = Date.now() - started;
2054|     65	  await expect(page.getByTestId('error-box')).toHaveCount(0);
2055|     66	  // Prove the timed run really audited the intended input volume: the
2056|     67	  // manifest rowCounts must match the generated files exactly.
2057|     68	  for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
2058|     69	    await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
2059|     70	  }
2060|     71	  if (expectation.expectSplitFinding) {
2061|     72	    await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
2062|     73	  }
2063|     74	  return elapsed;
2064|     75	}
2065|     76	
2066|     77	async function perfGate(
2067|     78	  page: Page,
2068|     79	  files: Record<string, string>,
2069|     80	  limitMs: number,
2070|     81	  label: string,
2071|     82	  expectation: PerfExpectation,
2072|     83	): Promise<void> {
2073|     84	  const attempts: number[] = [];
2074|     85	  for (let i = 0; i < 3; i += 1) {
2075|     86	    const elapsed = await timedAttempt(page, files, expectation);
2076|     87	    attempts.push(elapsed);
2077|     88	    appendFileSync(PERF_LOG, `${label} attempt ${i + 1}: ${elapsed} ms (loadavg ${loadAverage()})\n`);
2078|     89	  }
2079|     90	  const best = Math.min(...attempts);
2080|     91	  appendFileSync(
2081|     92	    PERF_LOG,
2082|     93	    `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
2083|     94	  );
2084|     95	  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
2085|     96	    .toBeLessThanOrEqual(limitMs);
2086|     97	}
2087|     98	
2088|     99	test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
2089|    100	  test.setTimeout(300_000);
2090|    101	  const consoleErrors = watchConsoleErrors(page);
2091|    102	  await perfGate(
2092|    103	    page,
2093|    104	    { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
2094|    105	    5_000,
2095|    106	    '50000 daily rows',
2096|    107	    { rowCounts: { prices: '50000' } },
2097|    108	  );
2098|    109	  await screenshot(page, 'T012-perf-50000-daily.png');
2099|    110	  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2100|    111	});
2101|    112	
2102|    113	test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
2103|    114	  test.setTimeout(300_000);
2104|    115	  const consoleErrors = watchConsoleErrors(page);
2105|    116	  await perfGate(
2106|    117	    page,
2107|    118	    {
2108|    119	      prices: join(PERF_DIR, 'perf-prices-2500.csv'),
2109|    120	      intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
2110|    121	    },
2111|    122	    8_000,
2112|    123	    '250000 intraday rows',
2113|    124	    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
2114|    125	  );
2115|   config: AuditConfig,
2116|   provenNegativeDates: readonly string[],
2117| ): ConclusionOutcome {
2118|   const byKind = (kind: DistributionInterpretationKind) =>
2119|     interpretations.find((item) => item.kind === kind)!;
2120| 
2121|   if (!computable) return { conclusion: 'INDETERMINATE' };
2122| 
2123|   if (provenNegativeDates.length > 0) {
2124|     const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
2125|     return {
2126|       conclusion: 'INDETERMINATE',
2127|       conditionalNote:
2128|         'Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than '
2129|         + `the capital-gain total for ${dateLabel} ${provenNegativeDates.join(', ')}, yielding `
2130|         + 'a negative derived ordinary amount. The records contradict the declared field '
2131|         + 'semantics and the distribution cannot be judged.',
2132|     };
2133|   }
2134| 
2135|   if (config.adjCloseSemantics === 'UNKNOWN') {
2136|     return {
2137|       conclusion: 'INDETERMINATE',
2138|       conditionalNote:
2139|         `Matching interpretations: ${matchingKinds(interpretations)}. `
2140|         + 'The Adj Close semantics are undeclared, so no interpretation can be '
2141|         + 'judged consistent or inconsistent.',
2142|     };
2143|   }
2144|   if (config.adjCloseSemantics === 'PROVIDER_DEFINED') {
2145|     return {
2146|       conclusion: 'INDETERMINATE',
2147|       conditionalNote:
2148|         `Matching interpretations under a total-return assumption: ${matchingKinds(interpretations)}. `
2149|         + 'Provider-defined Adj Close semantics prevent a firm conclusion.',
2150|     };
2151|   }
2152|   if (hasUnknownDistribution) {
2153|     return {
2154|       conclusion: 'INDETERMINATE',
2155|     return {
2156|       exDate: entry.exDate,
2157|       droppedAmountsUnknown,
2158|       amountsComplete: !droppedAmountsUnknown
2159|         && entry.actions.every((action) => action.cashAmount !== undefined),
2160|       ordinary: deriveOrdinary(cash, capitalGain),
2161|       capitalGain,
2162|       unknown: amountOf(entry.actions, 'unknown_cash_distribution'),
2163|     };
2164|   });
2165|   const includesCapitalGains = config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS';
2166|   }
2167|   if (config.dividendsFieldSemantics === 'UNKNOWN') {
2168|     missingEvidence.push('The Dividends field semantics are undeclared.');
2169|   }
2170|   if (config.priceBasis === 'UNKNOWN') {
2171|     missingEvidence.push(
2172|       'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
2173|       + 'basis cannot be verified.',
2174|     );
2175|   }
2176|   if (currentGroupProvenNegative) {
2177|     missingEvidence.push(
2178|       'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total '
2179|       + 'at least the capital-gain total), or a corrected field-semantics declaration.',
2180|     );
2181|   }
2182|   if (includesCapitalGains && !currentEvent.amountsComplete) {
2183|     missingEvidence.push(
2184|       `Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date ${exDate} `
2185|       + (currentEvent.droppedAmountsUnknown
2186|         ? 'because dropped rows leave the cash and capital-gain totals unknown.'
2187|         : 'because a usable record is missing its cash amount.'),
2188|     );
2189|   }
2190|   if (hasUnknownDistribution) {
2191|     missingEvidence.push('The type of the unknown cash distribution is undeclared.');
2192| 78:  /** Field the error occurred in; its recovered value is unreliable. */
2193| 97:   * can mark every polluted field unreliable. An unterminated quote
2194| 106:   * unreliable attribution, so swallowed input never vanishes silently.
2195| 115: * fields unreliable for attribution.
2196| 564:    // quote's opening position (the quote then occupies the last
````

