## evidence/review/astra_output_round2.txt (part 2/4)
SHA-256: 94644aad8289960c3c055b21d08b3473d34f49e0c7e83fc72c5c38932bc74b3b
Bytes: 298154
Lines: 4979
Part: 2/4, lines 510-2336

````text
0510| 434:    dropped: DroppedRow[];
0511| 439:    const group = groups.get(key) ?? { symbol, sessionDate, bars: [], dropped: [] };
0512| 445:  // Dropped intraday rows (R-04) are attributed by symbol+sessionDate. A
0513| 446:  // dropped row whose symbol or session date could not be extracted cannot
0514| 449:  // also unknown. A day whose bars were all dropped still gets a check.
0515| 450:  const unattributable: DroppedRow[] = [];
0516| 451:  for (const entry of droppedIntraday) {
0517| 453:      groupFor(entry.symbol, entry.sessionDate).dropped.push(entry);
0518| 460:      if (entry.symbol === undefined || entry.symbol === group.symbol) group.dropped.push(entry);
0519| 472:      group.dropped,
0520| src/core/split-audit.ts
0521| 9:  type PriceBasis, type PriceRow, type RowRef,
0522| 22:export function splitFactor(num: bigint, den: bigint): SplitFactor {
0523| 27:export function cumulativeSplitFactors(
0524| 39:function compareText(a: string, b: string): number {
0525| 44:function comparePriceRows(a: PriceRow, b: PriceRow): number {
0526| 55:function firstIndexOnOrAfter(rows: readonly PriceRow[], date: string): number {
0527| 67:function sortedPriceWindows(
0528| 68:  rows: readonly PriceRow[], exDate: string, bounds: WindowBounds = {},
0529| 75:  const preFloor = bounds.prevExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.prevExDate) : 0;
0530| 76:  const postCeiling = bounds.nextExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.nextExDate) : rows.length;
0531| 83:export function priceWindows(rows: readonly PriceRow[], exDate: string): { pre: PriceRow[]; post: PriceRow[] } {
0532| 88:  basis: PriceBasis;
0533| 112:  alternatives: string[];
0534| 118:function isValidSplitAction(action: CorporateAction): action is ValidSplitAction {
0535| 125:function rowRef(row: PriceRow | CorporateAction): RowRef {
0536| 129:function checkSide(
0537| 130:  basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
0538| 150: * evidence (Book §6.1: market movement is not a mathematical identity), so
0539| 154: * deviation matching no concrete alternative stays SUSPECTED_ANOMALY.
0540| 156:function matchedAlternativeCandidate(
0541| 168:function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
0542| 174:      && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
0543| 186:function addSideEvidence(
0544| 218:function checkSplitWindow(
0545| 230:  const price = checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct);
0546| 232:    config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
0547| 254:    const alternative = matchedAlternativeCandidate(
0548| 257:    counterEvidence.push(alternative !== undefined
0549| 261:        expected: decimalToString(alternative),
0550| 264:          `The observed price ratio matches the alternative factor ${decimalToString(alternative)} `
0551| 305:    alternatives: ['Market price movement or trading activity during the window can affect the median ratios.'],
0552| 310:export function checkSplitEvent(
0553| 317:export function checkSplitEvents(
0554| 364:export function selectSplitCandidate(priceRatio: Decimal): SplitCandidateSelection {
0555| 399:  /** Single-day ratios of every merged anchor (C-01); one entry when unmerged. */
0556| 411:  alternatives: string[];
0557| 421:function hypothesisVolumeSupport(
0558| 425:  if (config.volumeBasis === 'UNKNOWN') return 'UNDECLARED_BASIS';
0559| 426:  const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
0560| 439:function findAnchors(
0561| 442:  const anchors: JumpAnchor[] = [];
0562| 457:    anchors.push({ index, singleDayRatio, record });
0563| 459:  return anchors;
0564| 463: * Window rows for an anchor span [firstIndex, lastIndex], isolated from
0565| 464: * neighboring anchors (R-01): the pre window starts no earlier than the
0566| 465: * previous anchor's first post-jump row, and the post window ends before
0567| 466: * the next anchor's first post-jump row.
0568| 468:function anchorWindows(
0569| 480:function buildRecordedHypothesis(
0570| 482:  anchor: JumpAnchor,
0571| 488:  const previous = rows[anchor.index - 1]!;
0572| 489:  const current = rows[anchor.index]!;
0573| 490:  const record = anchor.record!;
0574| 491:  let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
0575| 525:    singleDayRatio: anchor.singleDayRatio,
0576| 526:    singleDayRatios: [anchor.singleDayRatio],
0577| 537:    alternatives: [...new Set([...check.alternatives, ...HYPOTHESIS_ALTERNATIVES])],
0578| 542:function buildMergedHypothesis(
0579| 553:  const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
0580| 565:  // The anchoring jump itself must sit closer to the candidate than to no
0581| 570:    (product, anchor) => product.mul(anchor.singleDayRatio),
0582| 601:    for (const anchor of cluster) {
0583| 604:        observed: decimalToString(anchor.singleDayRatio),
0584| 605:        rowRefs: [rowRef(rows[anchor.index - 1]!), rowRef(rows[anchor.index]!)],
0585| 607:          `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
0586| 629:        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
0587| 641:        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
0588| 656:  if (config.priceBasis === 'UNKNOWN') {
0589| 668:    singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
0590| 680:    alternatives: [...HYPOTHESIS_ALTERNATIVES],
0591| 688: * Adjacent unrecorded anchors (index gap at most the window size) merge
0592| 690: * isolated from neighboring anchors so adjacent events cannot contaminate
0593| 693:export function detectSplitHypotheses(
0594| 706:    const anchors = findAnchors(rows, actions, config);
0595| 716:      const firstPosition = anchors.indexOf(cluster[0]!);
0596| 717:      const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
0597| 723:    for (let position = 0; position < anchors.length; position += 1) {
0598| 724:      const anchor = anchors[position]!;
0599| 725:      if (anchor.record !== undefined) {
0600| 726:        flushCluster(anchor.index);
0601| 729:          anchor,
0602| 730:          position > 0 ? anchors[position - 1]!.index : undefined,
0603| 731:          position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
0604| 739:      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
0605| 740:        flushCluster(anchor.index);
0606| 742:      cluster.push(anchor);
0607| src/io/csv.ts
0608| 5:// semantics this module relies on.
0609| 44:function normalizeHeader(value: string): string {
0610| 51:function describeValue(value: string): string {
0611| 60:function scanRecords(text: string): { text: string; startLines: number[] } {
0612| 123:export function parseHeaderRecord(text: string): string[] {
0613| 138:function internDecimal(value: string): Decimal {
0614| 155: * Semantics (matching the behaviour this module was built against):
0615| 165:function parseCsvRecords(
0616| 273:function emptyResult<T>(role: FileRole, fileName: string): FileParseResult<T> {
0617| 274:  return { role, fileName, rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
0618| 277:function fileTooLarge<T>(result: FileParseResult<T>, byteSize: number): FileParseResult<T> {
0619| 287:function resolveColumns<F extends string>(
0620| 353:function isBlank(cells: string[]): boolean {
0621| 357:function parseCsv<T, F extends string>(
0622| 433:  // Dropped records keep an identity extracted from their raw cells so the
0623| 446:  const noteDropped = (cells: string[], sourceRow: number, code: string) => {
0624| 448:    result.droppedRows.push({
0625| 467:      noteDropped(cells, sourceRow, 'INVALID_CSV');
0626| 472:      noteDropped(cells, sourceRow, 'RAGGED_ROW');
0627| 480:      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
0628| 605:export function parsePricesCsv(text: string, fileName: string, options: SymbolOptions<PriceField> = {}): FileParseResult<PriceRow> {
0629| 619:export function parseActionsCsv(text: string, fileName: string, options: SymbolOptions<ActionField> = {}): FileParseResult<CorporateAction> {
0630| 636:export function parseIntradayCsv(text: string, fileName: string, options: SymbolOptions<IntradayField> = {}): FileParseResult<IntradayBar> {
0631| 651:function parseBytes<T>(
0632| 673:export function parsePricesBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<PriceField>): FileParseResult<PriceRow> {
0633| 677:export function parseActionsBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<ActionField>): FileParseResult<CorporateAction> {
0634| 681:export function parseIntradayBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<IntradayField>): FileParseResult<IntradayBar> {
0635| src/worker/audit.worker.ts
0636| 12:  DroppedRow,
0637| 34:function postCancelled(requestId: string, post: Post): void {
0638| 39:function findFile(files: readonly WorkerFilePayload[], role: WorkerFilePayload['role']): WorkerFilePayload | undefined {
0639| 44: * Rows that validation removed from the parsed set, as DroppedRow entries
0640| 48:function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
0641| 51:  identity: (row: T) => Partial<DroppedRow>,
0642| 52:): DroppedRow[] {
0643| 54:  const dropped: DroppedRow[] = [];
0644| 60:    dropped.push({
0645| 65:      ...identity(row),
0646| 68:  return dropped;
0647| 71:function buildTimeline(prices: readonly PriceRow[]): TimelineSeries[] {
0648| 94:async function runAuditPipeline(
0649| 117:  // name collision every colliding file gets the identity
0650| 122:  const identityOf = (file: WorkerFilePayload): string =>
0651| 127:    new Uint8Array(pricesFile.bytes), identityOf(pricesFile),
0652| 135:    ? parseActionsBytes(new Uint8Array(actionsFile.bytes), identityOf(actionsFile), {
0653| 138:    : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
0654| 144:    ? parseIntradayBytes(new Uint8Array(intradayFile.bytes), identityOf(intradayFile), {
0655| 147:    : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
0656| 163:    await buildManifestEntry('prices', identityOf(pricesFile), new Uint8Array(pricesFile.bytes), pricesParsed.dataRowCount),
0657| 166:    manifest.push(await buildManifestEntry('actions', identityOf(actionsFile), new Uint8Array(actionsFile.bytes), actionsParsed.dataRowCount));
0658| 169:    manifest.push(await buildManifestEntry('intraday', identityOf(intradayFile), new Uint8Array(intradayFile.bytes), intradayParsed.dataRowCount));
0659| 179:    droppedIntraday: [
0660| 180:      ...intradayParsed.droppedRows,
0661| 181:      ...validationDropped(intradayParsed.rows, intradayValidated, (row) => ({
0662| 185:    droppedActions: [
0663| 186:      ...actionsParsed.droppedRows,
0664| 187:      ...validationDropped(actionsParsed.rows, actionsValidated, (row) => ({
0665| 209:export async function handleAuditRequest(request: WorkerRequest, post: Post): Promise<void> {
0666| oracle/reference_math.py
0667| 30:def read_csv(path, *, optional=False):
0668| 37:def parse_bar(row):
0669| 45:def decimal_text(value):
0670| 49:def median(values):
0671| 57:def price_windows(rows, date, prev_ex_date=None, next_ex_date=None):
0672| 59:    # the same symbol, mirroring the TypeScript sortedPriceWindows bounds.
0673| 71:def median_volume(rows):
0674| 75:def split_window(rows, ex_date, ratio, prev_ex_date=None, next_ex_date=None):
0675| 94:def describe_splits(actions, prices_by_symbol):
0676| 96:    cumulative_price = cumulative_volume = ONE
0677| 97:    # R-18: cumulative factors accumulate per symbol; the top-level pair
0678| 99:    cumulative_by_symbol = {}
0679| 117:        cumulative_price *= price_factor
0680| 118:        cumulative_volume *= ratio
0681| 119:        symbol_cumulative = cumulative_by_symbol.setdefault(
0682| 122:        symbol_cumulative["price"] *= price_factor
0683| 123:        symbol_cumulative["volume"] *= ratio
0684| 140:    cumulative_text = {
0685| 142:            "cumulativePriceFactor": decimal_text(values["price"]),
0686| 143:            "cumulativeVolumeFactor": decimal_text(values["volume"]),
0687| 145:        for symbol, values in cumulative_by_symbol.items()
0688| 148:    return splits, cumulative_price, cumulative_volume, window, windows, cumulative_text
0689| 151:def describe_jump(prices_by_symbol):
0690| 186:def kind_amount(kind, totals):
0691| 199:def describe_distributions(actions, prices_by_symbol):
0692| 201:    # one observation interval (same previous and ex rows) form a cluster
0693| 319:            "cumulativeObserved": text_or_none(chain["observed"]),
0694| 320:            "cumulativeTheoreticalOrdinary": text_or_none(chain["ordinary"]),
0695| 321:            "cumulativeTheoreticalTotal": text_or_none(chain["total"]),
0696| 322:            "cumulativeTheoreticalDoubleCount": text_or_none(chain["double_count"]),
0697| 323:            "cumulativeTheoreticalUnknownCounted": text_or_none(chain["unknown_counted"]),
0698| 329:def aggregate_bars(bars):
0699| 341:def parse_instant(timestamp):
0700| 347:def describe_sessions(intraday_rows, daily_rows):
0701| 377:def audit(fixture_dir):
0702| 391:    splits, cumulative_price, cumulative_volume, window, windows, cumulative_by_symbol = (
0703| 398:        "cumulativePriceFactor": decimal_text(cumulative_price),
0704| 399:        "cumulativeVolumeFactor": decimal_text(cumulative_volume),
0705| 400:        "cumulativeBySymbol": cumulative_by_symbol,
0706| 
0707| exec
0708| /bin/bash -lc "nl -ba src/io/csv.ts | sed -n '60,125p;175,272p;354,462p;495,568p'; nl -ba src/core/distribution-audit.ts | sed -n '170,204p;263,313p;340,429p;706,784p'; cat -n src/ui/Findings.tsx | head -110" in /home/hatch/workspace/p048-establishment-r2
0709|  succeeded in 0ms:
0710|     60	function scanRecords(text: string): { text: string; startLines: number[] } {
0711|     61	  // Fast path: no quotes and no CR means separators are already '\n'
0712|     62	  // and record starts are plain line starts.
0713|     63	  if (!text.includes('"') && !text.includes('\r')) {
0714|     64	    const startLines = [1];
0715|     65	    let line = 1;
0716|     66	    let index = text.indexOf('\n');
0717|     67	    while (index !== -1) {
0718|     68	      line += 1;
0719|     69	      startLines.push(line);
0720|     70	      index = text.indexOf('\n', index + 1);
0721|     71	    }
0722|     72	    return { text, startLines };
0723|     73	  }
0724|     74	  const startLines = [1];
0725|     75	  const chunks: string[] = [];
0726|     76	  let inQuotes = false;
0727|     77	  let fieldStart = true;
0728|     78	  let line = 1;
0729|     79	  let chunkStart = 0;
0730|     80	
0731|     81	  for (let index = 0; index < text.length; index += 1) {
0732|     82	    const char = text[index];
0733|     83	    if (char === '"') {
0734|     84	      if (inQuotes && text[index + 1] === '"') {
0735|     85	        index += 1;
0736|     86	      } else if (inQuotes) {
0737|     87	        inQuotes = false;
0738|     88	        fieldStart = false;
0739|     89	      } else if (fieldStart) {
0740|     90	        inQuotes = true;
0741|     91	        fieldStart = false;
0742|     92	      }
0743|     93	      continue;
0744|     94	    }
0745|     95	    if (char !== '\r' && char !== '\n') {
0746|     96	      if (!inQuotes) fieldStart = char === ',';
0747|     97	      continue;
0748|     98	    }
0749|     99	
0750|    100	    line += 1;
0751|    101	    const crlf = char === '\r' && text[index + 1] === '\n';
0752|    102	    if (!inQuotes) {
0753|    103	      startLines.push(line);
0754|    104	      fieldStart = true;
0755|    105	      if (char === '\r') {
0756|    106	        chunks.push(text.slice(chunkStart, index), '\n');
0757|    107	        chunkStart = index + (crlf ? 2 : 1);
0758|    108	      }
0759|    109	    }
0760|    110	    if (crlf) index += 1;
0761|    111	  }
0762|    112	
0763|    113	  chunks.push(text.slice(chunkStart));
0764|    114	  return { text: chunks.join(''), startLines };
0765|    115	}
0766|    116	
0767|    117	/**
0768|    118	 * R-23: parses the first CSV record (the header) with the same
0769|    119	 * quote-aware rules as the full parser, so the import preview offers
0770|    120	 * exactly the columns the parser will see — including quoted headers
0771|    121	 * containing commas or line breaks. Returns trimmed header cells.
0772|    122	 */
0773|    123	export function parseHeaderRecord(text: string): string[] {
0774|    124	  const content = text.replace(/^\uFEFF/, '');
0775|    125	  if (content === '') return [];
0776|    175	
0777|    176	  const endRecord = (): boolean => {
0778|    177	    data.push(record);
0779|    178	    record = [];
0780|    179	    return preview !== undefined && data.length >= preview;
0781|    180	  };
0782|    181	
0783|    182	  while (index < length) {
0784|    183	    if (text[index] === '"') {
0785|    184	      // Quoted field: collect slices between escapes, join once.
0786|    185	      const quoteRow = data.length;
0787|    186	      const segments: string[] = [];
0788|    187	      let segmentStart = index + 1;
0789|    188	      index += 1;
0790|    189	      let closed = false;
0791|    190	      while (index < length) {
0792|    191	        const quote = text.indexOf('"', index);
0793|    192	        if (quote === -1) {
0794|    193	          index = length;
0795|    194	          break;
0796|    195	        }
0797|    196	        if (text[quote + 1] === '"') {
0798|    197	          segments.push(text.slice(segmentStart, quote), '"');
0799|    198	          index = quote + 2;
0800|    199	          segmentStart = index;
0801|    200	          continue;
0802|    201	        }
0803|    202	        const next = text[quote + 1];
0804|    203	        if (next === undefined || next === ',' || next === '\n') {
0805|    204	          segments.push(text.slice(segmentStart, quote));
0806|    205	          index = quote + 1;
0807|    206	          closed = true;
0808|    207	          break;
0809|    208	        }
0810|    209	        errors.push({ row: quoteRow, message: 'Trailing quote on quoted field is malformed' });
0811|    210	        segments.push(text.slice(segmentStart, quote), '"');
0812|    211	        index = quote + 1;
0813|    212	        segmentStart = index;
0814|    213	      }
0815|    214	      if (!closed) {
0816|    215	        segments.push(text.slice(segmentStart, length));
0817|    216	        errors.push({ row: quoteRow, message: 'Quoted field unterminated' });
0818|    217	      }
0819|    218	      record.push(segments.join(''));
0820|    219	    } else {
0821|    220	      // Unquoted field: slice up to the next delimiter or separator.
0822|    221	      // A quote anywhere but field start is literal slice content.
0823|    222	      const comma = text.indexOf(',', index);
0824|    223	      const newline = text.indexOf('\n', index);
0825|    224	      let end = length;
0826|    225	      if (comma !== -1 && comma < end) end = comma;
0827|    226	      if (newline !== -1 && newline < end) end = newline;
0828|    227	      record.push(text.slice(index, end));
0829|    228	      index = end;
0830|    229	    }
0831|    230	    if (index >= length) break;
0832|    231	    if (text[index] === ',') {
0833|    232	      index += 1;
0834|    233	      if (index >= length) {
0835|    234	        // Trailing delimiter: one final empty field.
0836|    235	        record.push('');
0837|    236	        break;
0838|    237	      }
0839|    238	      continue;
0840|    239	    }
0841|    240	    // Separator: record complete.
0842|    241	    index += 1;
0843|    242	    if (endRecord()) return { data, errors };
0844|    243	    if (index >= length) {
0845|    244	      // Trailing separator: one final single-empty-field record.
0846|    245	      record.push('');
0847|    246	      break;
0848|    247	    }
0849|    248	  }
0850|    249	  data.push(record);
0851|    250	  return { data, errors };
0852|    251	}
0853|    252	
0854|    253	type MappingOptions<F extends string> = { mapping?: ColumnMapping<F> };
0855|    254	type SymbolOptions<F extends string> = MappingOptions<F> & { defaultSymbol?: string };
0856|    255	
0857|    256	interface CsvSchema<F extends string> {
0858|    257	  role: FileRole;
0859|    258	  fields: readonly F[];
0860|    259	  required: readonly F[];
0861|    260	  maxRows: number;
0862|    261	}
0863|    262	
0864|    263	const PRICE_SCHEMA: CsvSchema<PriceField> = {
0865|    264	  role: 'prices', fields: PRICE_FIELDS, required: REQUIRED_PRICE_FIELDS, maxRows: LIMITS.maxPriceRows,
0866|    265	};
0867|    266	const ACTION_SCHEMA: CsvSchema<ActionField> = {
0868|    267	  role: 'actions', fields: ACTION_FIELDS, required: REQUIRED_ACTION_FIELDS, maxRows: LIMITS.maxActionRows,
0869|    268	};
0870|    269	const INTRADAY_SCHEMA: CsvSchema<IntradayField> = {
0871|    270	  role: 'intraday', fields: INTRADAY_FIELDS, required: REQUIRED_INTRADAY_FIELDS, maxRows: LIMITS.maxIntradayRows,
0872|    271	};
0873|    272	
0874|    354	  return cells.every((cell) => cell.trim() === '');
0875|    355	}
0876|    356	
0877|    357	function parseCsv<T, F extends string>(
0878|    358	  text: string,
0879|    359	  fileName: string,
0880|    360	  schema: CsvSchema<F>,
0881|    361	  options: SymbolOptions<F>,
0882|    362	  readRow: (record: CsvRecord) => T | undefined,
0883|    363	): FileParseResult<T> {
0884|    364	  const result = emptyResult<T>(schema.role, fileName);
0885|    365	  const byteSize = new TextEncoder().encode(text).length;
0886|    366	  if (byteSize > LIMITS.maxFileBytes) return fileTooLarge(result, byteSize);
0887|    367	
0888|    368	  const report = (code: string, message: string, field?: string) => {
0889|    369	    result.issues.push({ code, message, severity: 'ERROR', file: fileName, field });
0890|    370	  };
0891|    371	  const content = text.replace(/^\uFEFF/, '');
0892|    372	  if (content === '') {
0893|    373	    report('EMPTY_FILE', 'The CSV file is empty.');
0894|    374	    return result;
0895|    375	  }
0896|    376	
0897|    377	  const scanned = scanRecords(content);
0898|    378	  const { data, errors } = parseCsvRecords(scanned.text);
0899|    379	  const [header] = data;
0900|    380	  if (!header) {
0901|    381	    report('EMPTY_FILE', 'The CSV file is empty.');
0902|    382	    return result;
0903|    383	  }
0904|    384	  if (data.length !== scanned.startLines.length) {
0905|    385	    report('PARSE_STRUCTURE_MISMATCH', `CSV parsing found ${data.length} records but the physical line scan found ${scanned.startLines.length}.`);
0906|    386	    return result;
0907|    387	  }
0908|    388	
0909|    389	  result.header = header.map((cell) => cell.trim());
0910|    390	  let firstDataRecord: string[] | undefined;
0911|    391	  for (let index = 1; index < data.length; index += 1) {
0912|    392	    const cells = data[index] ?? [];
0913|    393	    if (isBlank(cells)) continue;
0914|    394	    firstDataRecord ??= cells;
0915|    395	    result.dataRowCount += 1;
0916|    396	  }
0917|    397	
0918|    398	  const headerCellCount = firstDataRecord?.filter((cell) => STANDARD_FIELDS.has(normalizeHeader(cell))).length ?? 0;
0919|    399	  if (headerCellCount >= 2) {
0920|    400	    report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
0921|    401	    return result;
0922|    402	  }
0923|    403	  if (result.dataRowCount > schema.maxRows) {
0924|    404	    report('TOO_MANY_ROWS', `The file has ${result.dataRowCount} data rows. The limit is ${schema.maxRows}.`);
0925|    405	    return result;
0926|    406	  }
0927|    407	
0928|    408	  const columns = resolveColumns(schema, result.header, options, report);
0929|    409	  if (!columns || result.issues.length > 0) return result;
0930|    410	
0931|    411	  const quoteErrors = new Map<number, string>();
0932|    412	  for (const error of errors) {
0933|    413	    if (error.row === undefined || error.row === 0) {
0934|    414	      result.issues.push({
0935|    415	        code: 'INVALID_CSV', severity: 'ERROR', file: fileName,
0936|    416	        row: 1, message: error.message,
0937|    417	      });
0938|    418	      return result;
0939|    419	    }
0940|    420	    quoteErrors.set(error.row, error.message);
0941|    421	  }
0942|    422	
0943|    423	  const knownIndices = new Set(columns.values());
0944|    424	  for (const [index, field] of header.entries()) {
0945|    425	    if (!knownIndices.has(index)) {
0946|    426	      result.issues.push({
0947|    427	        code: 'UNKNOWN_COLUMN', severity: 'WARNING', file: fileName, field,
0948|    428	        message: `Ignoring unknown column ${describeValue(field)}.`,
0949|    429	      });
0950|    430	    }
0951|    431	  }
0952|    432	
0953|    433	  // Dropped records keep an identity extracted from their raw cells so the
0954|    434	  // audit checks can attribute the loss to a symbol and date (R-04/R-05)
0955|    435	  // instead of judging the surviving rows as if nothing were missing.
0956|    436	  const rawValue = (cells: string[], field: string): string | undefined => {
0957|    437	    const columnIndex = columns.get(field);
0958|    438	    if (columnIndex === undefined) return undefined;
0959|    439	    const value = cells[columnIndex]?.trim();
0960|    440	    return value === undefined || value === '' ? undefined : value;
0961|    441	  };
0962|    442	  const rawDate = (cells: string[], field: string): string | undefined => {
0963|    443	    const value = rawValue(cells, field);
0964|    444	    return value !== undefined && DATE_PATTERN.test(value) ? value : undefined;
0965|    445	  };
0966|    446	  const noteDropped = (cells: string[], sourceRow: number, code: string) => {
0967|    447	    const actionType = rawValue(cells, 'action_type')?.toLowerCase();
0968|    448	    result.droppedRows.push({
0969|    449	      file: fileName,
0970|    450	      row: sourceRow,
0971|    451	      code,
0972|    452	      symbol: rawValue(cells, 'symbol') ?? options.defaultSymbol,
0973|    453	      sessionDate: rawDate(cells, 'session_date'),
0974|    454	      exDate: rawDate(cells, 'ex_date'),
0975|    455	      ...(actionType !== undefined ? { actionType } : {}),
0976|    456	    });
0977|    457	  };
0978|    458	
0979|    459	  for (const [index, sourceRow] of scanned.startLines.entries()) {
0980|    460	    if (index === 0) continue;
0981|    461	    const cells = data[index] ?? [];
0982|    462	    const quoteError = quoteErrors.get(index);
0983|    495	
0984|    496	  error(code: string, message: string, field?: string): void {
0985|    497	    this.issues.push({
0986|    498	      code, message, severity: 'ERROR', file: this.sourceFile, row: this.sourceRow, field,
0987|    499	    });
0988|    500	  }
0989|    501	
0990|    502	  optional(field: string): string | undefined {
0991|    503	    const index = this.columns.get(field);
0992|    504	    if (index === undefined) return;
0993|    505	    return this.cells[index]?.trim() || undefined;
0994|    506	  }
0995|    507	
0996|    508	  required(field: string): string | undefined {
0997|    509	    const value = this.optional(field);
0998|    510	    if (value === undefined) this.error('MISSING_VALUE', `The required value for ${field} is missing.`, field);
0999|    511	    return value;
1000|    512	  }
1001|    513	
1002|    514	  symbol(): string | undefined {
1003|    515	    const symbol = this.columns.has('symbol') ? this.optional('symbol') : this.defaultSymbol;
1004|    516	    if (symbol?.trim()) return symbol;
1005|    517	    this.error('MISSING_SYMBOL', 'The symbol is missing.', 'symbol');
1006|    518	  }
1007|    519	
1008|    520	  decimal(field: string, required = false): Decimal | undefined {
1009|    521	    const value = required ? this.required(field) : this.optional(field);
1010|    522	    if (value === undefined) return;
1011|    523	    // C-03: bound the numeric domain at parse time. An extreme exponent
1012|    524	    // (1e999999) is finite but expands without bound in fixed-notation
1013|    525	    // evidence strings; reject |exponent| > 30 and fields over 64 chars.
1014|    526	    const exponent = value.includes('e') || value.includes('E')
1015|    527	      ? /[eE]([+-]?\d+)$/.exec(value)?.[1]
1016|    528	      : undefined;
1017|    529	    const exponentOutOfRange = exponent !== undefined && Math.abs(Number(exponent)) > 30;
1018|    530	    if (!exponentOutOfRange && value.length <= 64 && DECIMAL_PATTERN.test(value)) {
1019|    531	      const decimal = internDecimal(value);
1020|    532	      // Decimal can overflow or underflow on an out-of-range exponent.
1021|    533	      const underflow = decimal.isZero() && /^[^eE]*[1-9]/.test(value);
1022|    534	      if (decimal.isFinite() && !underflow) return decimal;
1023|    535	    }
1024|    536	    this.error('INVALID_NUMBER', `${field} has an invalid decimal value ${describeValue(value)}.`, field);
1025|    537	  }
1026|    538	
1027|    539	  integer(field: 'volume' | 'split_num' | 'split_den'): bigint | undefined {
1028|    540	    const isVolume = field === 'volume';
1029|    541	    const value = isVolume ? this.required(field) : this.optional(field);
1030|    542	    if (value === undefined) return;
1031|    543	    if (value.length <= 64 && INTEGER_PATTERN.test(value)) return BigInt(value);
1032|    544	    this.error(
1033|    545	      isVolume ? 'INVALID_VOLUME' : 'INVALID_SPLIT_RATIO',
1034|    546	      `${field} must contain only digits. Received ${describeValue(value)}.`,
1035|    547	      field,
1036|    548	    );
1037|    549	  }
1038|    550	
1039|    551	  date(field: string): string | undefined {
1040|    552	    const value = this.required(field);
1041|    553	    if (value === undefined) return;
1042|    554	    if (DATE_PATTERN.test(value)) {
1043|    555	      const year = Number(value.slice(0, 4));
1044|    556	      const month = Number(value.slice(5, 7));
1045|    557	      const day = Number(value.slice(8));
1046|    558	      const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
1047|    559	      const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
1048|    560	      if (day >= 1 && day <= (daysInMonth[month - 1] ?? 0)) return value;
1049|    561	    }
1050|    562	    this.error('INVALID_DATE', `${field} must be a calendar date in YYYY-MM-DD format. Received ${describeValue(value)}.`, field);
1051|    563	  }
1052|    564	
1053|    565	  label<T extends string>(field: 'action_type' | 'session', labels: readonly T[]): T | undefined {
1054|    566	    const isSession = field === 'session';
1055|    567	    const value = isSession ? this.optional(field) : this.required(field);
1056|    568	    if (value === undefined) {
1057|    170	  const interpretations = INTERPRETATION_KINDS.map((kind) => {
1058|    171	    const interpretation: DistributionInterpretation = {
1059|    172	      kind,
1060|    173	      distributionAmount: sumDecimals(events.map((event) => kindAmount(kind, event))),
1061|    174	      matches: false,
1062|    175	    };
1063|    176	    if (prevClose !== undefined && !prevClose.isZero()) {
1064|    177	      let product = new Decimal(1);
1065|    178	      for (const event of events) {
1066|    179	        product = product.mul(new Decimal(1).minus(kindAmount(kind, event).div(prevClose)));
1067|    180	      }
1068|    181	      interpretation.theoreticalMultiplier = product;
1069|    182	    }
1070|    183	    if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
1071|    184	      interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
1072|    185	    }
1073|    186	    return interpretation;
1074|    187	  });
1075|    188	
1076|    189	  // Matching is pure tolerance: an interpretation whose relative residual is
1077|    190	  // within the distribution tolerance is supported by the observation. Rival
1078|    191	  // interpretations may match at once when a capital gain is tiny; the
1079|    192	  // conclusion logic, not the match flag, decides which supported
1080|    193	  // interpretation governs the verdict (TOTAL matching always wins).
1081|    194	  for (const interpretation of interpretations) {
1082|    195	    const { theoreticalMultiplier } = interpretation;
1083|    196	    if (mObserved === undefined || theoreticalMultiplier === undefined) continue;
1084|    197	    interpretation.matches = withinRelativeTolerance(
1085|    198	      mObserved, theoreticalMultiplier, DISTRIBUTION_MATCH_TOLERANCE_PCT,
1086|    199	    );
1087|    200	  }
1088|    201	  return interpretations;
1089|    202	}
1090|    203	
1091|    204	function isValidSplit(action: CorporateAction): boolean {
1092|    263	  if (hasUnknownDistribution) {
1093|    264	    return {
1094|    265	      conclusion: 'INDETERMINATE',
1095|    266	      conditionalNote:
1096|    267	        'An unknown cash distribution is present; it is never relabelled as an '
1097|    268	        + 'ordinary dividend, so the adjustment cannot be judged.',
1098|    269	    };
1099|    270	  }
1100|    271	  if (returnOfCapitalAmount.gt(0)) {
1101|    272	    return {
1102|    273	      conclusion: 'INDETERMINATE',
1103|    274	      conditionalNote:
1104|    275	        'A return of capital is present; its adjustment treatment is '
1105|    276	        + 'provider-dependent and it is not equated with an ordinary dividend.',
1106|    277	    };
1107|    278	  }
1108|    279	  if (config.dividendsFieldSemantics === 'UNKNOWN') {
1109|    280	    return {
1110|    281	      conclusion: 'INDETERMINATE',
1111|    282	      conditionalNote:
1112|    283	        `Matching interpretations: ${matchingKinds(interpretations)}. `
1113|    284	        + 'The Dividends field semantics are undeclared, so the matching '
1114|    285	        + 'interpretation cannot be selected as the verdict.',
1115|    286	    };
1116|    287	  }
1117|    288	  // TOTAL_RETURN_ADJUSTED with declared field semantics (Book §6.3): the
1118|    289	  // expected multiplier always counts the total distribution once, whichever
1119|    290	  // way the Dividends field is declared. Field semantics only choose the
1120|    291	  // mechanism explanation attached to a failure code.
1121|    292	  if (byKind('TOTAL').matches) {
1122|    293	    // R-09: D/P_prev presumes amounts and P_prev share a price basis; an
1123|    294	    // undeclared price basis keeps the match conditional.
1124|    295	    if (config.priceBasis === 'UNKNOWN') {
1125|    296	      return {
1126|    297	        conclusion: 'INDETERMINATE',
1127|    298	        conditionalNote:
1128|    299	          'The observed multiplier matches the total-distribution expectation, but the price '
1129|    300	          + 'basis is undeclared, so whether the distribution amounts and P_prev share a basis '
1130|    301	          + 'cannot be verified.',
1131|    302	      };
1132|    303	    }
1133|    304	    return { conclusion: 'CONSISTENT' };
1134|    305	  }
1135|    306	  if (byKind('DOUBLE_COUNT').matches) {
1136|    307	    return { conclusion: 'CONFIRMED_INCONSISTENCY', code: 'CAPITAL_GAIN_DOUBLE_COUNT' };
1137|    308	  }
1138|    309	  if (byKind('ORDINARY_ONLY').matches && capitalGainAmount.gt(0)) {
1139|    310	    return { conclusion: 'CONFIRMED_INCONSISTENCY', code: 'CAPITAL_GAIN_NOT_ADJUSTED' };
1140|    311	  }
1141|    312	  return { conclusion: 'CONFIRMED_INCONSISTENCY' };
1142|    313	}
1143|    340	  );
1144|    341	
1145|    342	  // R-06 semantic merge: cash_dividend records transcribe the source
1146|    343	  // Dividends field. Under INCLUDES_CAPITAL_GAINS that field already
1147|    344	  // contains the capital gains, so the ordinary amount is derived by
1148|    345	  // subtracting them (a negative result means the records contradict the
1149|    346	  // declaration). Under ORDINARY_ONLY (and UNKNOWN, where interpretations
1150|    347	  // are presented without a verdict) the field total is the ordinary amount.
1151|    348	  const deriveOrdinary = (cashTotal: Decimal, capitalGainTotal: Decimal): Decimal =>
1152|    349	    config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1153|    350	      ? cashTotal.minus(capitalGainTotal)
1154|    351	      : cashTotal;
1155|    352	  const ordinaryAmount = deriveOrdinary(cashDividendAmount, capitalGainAmount);
1156|    353	
1157|    354	  // Interval-level aggregates: ex-dates sharing one (prevRow, exRow)
1158|    355	  // observation interval are judged jointly (R-03), so the conclusion
1159|    356	  // inputs come from the whole cluster, not this ex-date alone.
1160|    357	  const clusterActions = cluster.groups.flatMap((entry) => entry.actions);
1161|    358	  const clusterEvents: EventAmounts[] = cluster.groups.map((entry) => {
1162|    359	    const cash = amountOf(entry.actions, 'cash_dividend');
1163|    360	    const capitalGain = amountOf(entry.actions, 'capital_gain_distribution');
1164|    361	    return {
1165|    362	      ordinary: deriveOrdinary(cash, capitalGain),
1166|    363	      capitalGain,
1167|    364	      unknown: amountOf(entry.actions, 'unknown_cash_distribution'),
1168|    365	    };
1169|    366	  });
1170|    367	  const ordinaryNegative = clusterEvents.some((event) => event.ordinary.lt(0));
1171|    368	  const clusterHasUnknown = clusterActions.some(
1172|    369	    (action) => action.actionType === 'unknown_cash_distribution',
1173|    370	  );
1174|    371	  const clusterReturnOfCapital = amountOf(clusterActions, 'return_of_capital');
1175|    372	  const clusterCapitalGain = amountOf(clusterActions, 'capital_gain_distribution');
1176|    373	  const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
1177|    374	    || dropped.length > 0;
1178|    375	
1179|    376	  const currencies = new Set<string>();
1180|    377	  for (const action of clusterActions) if (action.currency !== undefined) currencies.add(action.currency);
1181|    378	  if (prevRow?.currency !== undefined) currencies.add(prevRow.currency);
1182|    379	  if (exRow?.currency !== undefined) currencies.add(exRow.currency);
1183|    380	  const currencyConflict = currencies.size > 1;
1184|    381	
1185|    382	  const prevClose = prevRow?.close;
1186|    383	  let fPrev: Decimal | undefined;
1187|    384	  let fEx: Decimal | undefined;
1188|    385	  let mObserved: Decimal | undefined;
1189|    386	  if (prevRow?.adjClose !== undefined && prevClose !== undefined) {
1190|    387	    fPrev = ratioOrUndefined(prevRow.adjClose, prevClose);
1191|    388	  }
1192|    389	  if (exRow?.adjClose !== undefined) {
1193|    390	    fEx = ratioOrUndefined(exRow.adjClose, exRow.close);
1194|    391	  }
1195|    392	  if (fPrev !== undefined && fEx !== undefined) {
1196|    393	    mObserved = ratioOrUndefined(fPrev, fEx);
1197|    394	  }
1198|    395	
1199|    396	  // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
1200|    397	  // their factor 1/r to m_observed; strip it back out (m_dist = m_obs × Πr)
1201|    398	  // so the distribution comparison sees only the distribution factor. D is
1202|    399	  // per share on the P_prev basis (Book §6.3), matching the stripped value.
1203|    400	  const intervalSplits = prevRow !== undefined && exRow !== undefined
1204|    401	    ? splitActions.filter((action) =>
1205|    402	      action.symbol === symbol
1206|    403	      && isValidSplit(action)
1207|    404	      && action.exDate > prevRow.date
1208|    405	      && action.exDate <= exRow.date)
1209|    406	    : [];
1210|    407	  let splitFactorProduct: Decimal | undefined;
1211|    408	  let mDistribution = mObserved;
1212|    409	  if (intervalSplits.length > 0 && mObserved !== undefined) {
1213|    410	    splitFactorProduct = intervalSplits.reduce(
1214|    411	      (product, action) => product.mul(
1215|    412	        new Decimal(action.splitNum!.toString()).div(new Decimal(action.splitDen!.toString())),
1216|    413	      ),
1217|    414	      new Decimal(1),
1218|    415	    );
1219|    416	    mDistribution = mObserved.mul(splitFactorProduct);
1220|    417	  }
1221|    418	  const splitActionRefs = intervalSplits.map(rowRef);
1222|    419	  const droppedActionRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
1223|    420	
1224|    421	  const computable = mDistribution !== undefined && !currencyConflict && !missingAmount;
1225|    422	  const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution);
1226|    423	  const { conclusion, code, conditionalNote } = distributionConclusion(
1227|    424	    computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
1228|    425	    interpretations, config, ordinaryNegative,
1229|    426	  );
1230|    427	
1231|    428	  const priceRefs: RowRef[] = [];
1232|    429	  if (prevRow !== undefined) priceRefs.push(rowRef(prevRow));
1233|    706	  const cashDropped = droppedActions.filter((entry) =>
1234|    707	    entry.actionType === undefined || CASH_ACTION_TYPES.has(entry.actionType));
1235|    708	  const droppedByKey = new Map<string, DroppedRow[]>();
1236|    709	  const unattributable: DroppedRow[] = [];
1237|    710	  for (const entry of cashDropped) {
1238|    711	    if (entry.symbol !== undefined && entry.exDate !== undefined) {
1239|    712	      const key = `${entry.symbol}\u0000${entry.exDate}`;
1240|    713	      const list = droppedByKey.get(key) ?? [];
1241|    714	      list.push(entry);
1242|    715	      droppedByKey.set(key, list);
1243|    716	      if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
1244|    717	        groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
1245|    718	      }
1246|    719	    } else {
1247|    720	      unattributable.push(entry);
1248|    721	    }
1249|    722	  }
1250|    723	  groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1251|    724	  const droppedFor = (group: DistributionGroup): DroppedRow[] => [
1252|    725	    ...(droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []),
1253|    726	    ...unattributable.filter((entry) => entry.symbol === undefined || entry.symbol === group.symbol),
1254|    727	  ];
1255|    728	
1256|    729	  // R-03: cluster ex-dates by observation interval (prevRow, exRow). The
1257|    730	  // interval identity is the pair of price rows the ex-date maps to.
1258|    731	  const clusters = new Map<string, IntervalCluster>();
1259|    732	  const clusterOf = new Map<DistributionGroup, IntervalCluster>();
1260|    733	  for (const group of groups) {
1261|    734	    const rows = pricesBySymbol.get(group.symbol) ?? [];
1262|    735	    const prevRow = [...rows].reverse().find((row) => row.date < group.exDate);
1263|    736	    const exRow = rows.find((row) => row.date >= group.exDate);
1264|    737	    const rowKey = (row: PriceRow | undefined) =>
1265|    738	      row === undefined ? 'none' : `${row.sourceFile}\u0000${row.sourceRow}`;
1266|    739	    const key = `${group.symbol}\u0000${rowKey(prevRow)}\u0000${rowKey(exRow)}`;
1267|    740	    const cluster = clusters.get(key) ?? { groups: [], prevRow, exRow };
1268|    741	    cluster.groups.push(group);
1269|    742	    clusters.set(key, cluster);
1270|    743	    clusterOf.set(group, cluster);
1271|    744	  }
1272|    745	
1273|    746	  const checks = groups.map((group) => buildCheck(
1274|    747	    group, clusterOf.get(group)!, actions, droppedFor(group), config,
1275|    748	  ));
1276|    749	
1277|    750	  // Multi-interval accumulation per symbol, in ex-date order. Each
1278|    751	  // observation interval multiplies the chain exactly once (R-03), and a
1279|    752	  // broken chain stays broken: once a link is uncomputable the cumulative
1280|    753	  // value remains undefined instead of restarting from 1 (R-16).
1281|    754	  const checksByGroup = new Map<DistributionGroup, DistributionCheck>();
1282|    755	  groups.forEach((group, index) => checksByGroup.set(group, checks[index]!));
1283|    756	  const orderedClusters = [...clusters.values()].sort((a, b) =>
1284|    757	    compareText(a.groups[0]!.symbol, b.groups[0]!.symbol)
1285|    758	    || compareText(a.groups[0]!.exDate, b.groups[0]!.exDate));
1286|    759	  const cumulativeBySymbol = new Map<string, {
1287|    760	    started: boolean;
1288|    761	    observed?: Decimal;
1289|    762	    theoretical: Map<DistributionInterpretationKind, Decimal | undefined>;
1290|    763	  }>();
1291|    764	  for (const cluster of orderedClusters) {
1292|    765	    const symbol = cluster.groups[0]!.symbol;
1293|    766	    const state = cumulativeBySymbol.get(symbol) ?? {
1294|    767	      started: false,
1295|    768	      observed: undefined,
1296|    769	      theoretical: new Map(),
1297|    770	    };
1298|    771	    const representative = checksByGroup.get(cluster.groups[0]!)!;
1299|    772	    const observedBase = state.started ? state.observed : new Decimal(1);
1300|    773	    state.observed = observedBase !== undefined && representative.mDistribution !== undefined
1301|    774	      ? observedBase.mul(representative.mDistribution)
1302|    775	      : undefined;
1303|    776	    for (const interpretation of representative.interpretations) {
1304|    777	      const previous = state.started ? state.theoretical.get(interpretation.kind) : new Decimal(1);
1305|    778	      const cumulative = previous !== undefined && interpretation.theoreticalMultiplier !== undefined
1306|    779	        ? previous.mul(interpretation.theoreticalMultiplier)
1307|    780	        : undefined;
1308|    781	      state.theoretical.set(interpretation.kind, cumulative);
1309|    782	    }
1310|    783	    state.started = true;
1311|    784	    cumulativeBySymbol.set(symbol, state);
1312|      1	import { useEffect, useMemo, useState } from 'react';
1313|      2	import {
1314|      3	  AUDIT_STATUSES,
1315|      4	  FINDING_CATEGORIES,
1316|      5	  type AuditFinding,
1317|      6	} from '../core/types';
1318|      7	import { STATUS_COLORS } from './Timeline';
1319|      8	
1320|      9	interface FindingsProps {
1321|     10	  findings: AuditFinding[];
1322|     11	  selectedFindingId: string | null;
1323|     12	  onSelectFinding: (id: string) => void;
1324|     13	}
1325|     14	
1326|     15	/**
1327|     16	 * Filter bar plus the selectable findings list. The detail view for the
1328|     17	 * selected finding lives in EvidenceInspector (T011); this component only
1329|     18	 * filters, lists, and reports the selection.
1330|     19	 */
1331|     20	const FINDINGS_PAGE_SIZE = 250;
1332|     21	
1333|     22	export default function Findings({ findings, selectedFindingId, onSelectFinding }: FindingsProps) {
1334|     23	  const [statusFilter, setStatusFilter] = useState<string>('ALL');
1335|     24	  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
1336|     25	  const [symbolFilter, setSymbolFilter] = useState<string>('ALL');
1337|     26	  const [search, setSearch] = useState<string>('');
1338|     27	  const [expanded, setExpanded] = useState(false);
1339|     28	
1340|     29	  const symbols = useMemo(
1341|     30	    () => [...new Set(findings.map((f) => f.symbol).filter((s): s is string => s !== undefined))].sort(),
1342|     31	    [findings],
1343|     32	  );
1344|     33	
1345|     34	  const visible = useMemo(() => {
1346|     35	    const needle = search.trim().toLowerCase();
1347|     36	    return findings.filter((finding) => {
1348|     37	      if (statusFilter !== 'ALL' && finding.status !== statusFilter) return false;
1349|     38	      if (categoryFilter !== 'ALL' && finding.category !== categoryFilter) return false;
1350|     39	      if (symbolFilter !== 'ALL' && finding.symbol !== symbolFilter) return false;
1351|     40	      if (needle !== '') {
1352|     41	        const haystack = `${finding.id} ${finding.code ?? ''} ${finding.hypothesis}`.toLowerCase();
1353|     42	        if (!haystack.includes(needle)) return false;
1354|     43	      }
1355|     44	      return true;
1356|     45	    });
1357|     46	  }, [findings, statusFilter, categoryFilter, symbolFilter, search]);
1358|     47	
1359|     48	  // Render at most one page of rows: a 250k-bar audit yields thousands
1360|     49	  // of findings, and painting every row delays the results view. The
1361|     50	  // full list is one click away, and selecting a finding outside the
1362|     51	  // rendered page (e.g. from the timeline) expands the list.
1363|     52	  const rendered = expanded ? visible : visible.slice(0, FINDINGS_PAGE_SIZE);
1364|     53	  useEffect(() => {
1365|     54	    setExpanded(false);
1366|     55	  }, [statusFilter, categoryFilter, symbolFilter, search, findings]);
1367|     56	  useEffect(() => {
1368|     57	    if (selectedFindingId === null || expanded) return;
1369|     58	    const index = visible.findIndex((finding) => finding.id === selectedFindingId);
1370|     59	    if (index >= FINDINGS_PAGE_SIZE) setExpanded(true);
1371|     60	  }, [selectedFindingId, visible, expanded]);
1372|     61	
1373|     62	  return (
1374|     63	    <section className="card findings-card" aria-label="Findings">
1375|     64	      <h2>Findings</h2>
1376|     65	      <div className="filter-bar">
1377|     66	        <label>
1378|     67	          Status
1379|     68	          <select value={statusFilter} data-testid="filter-status" onChange={(event) => setStatusFilter(event.target.value)}>
1380|     69	            <option value="ALL">All statuses</option>
1381|     70	            {AUDIT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
1382|     71	          </select>
1383|     72	        </label>
1384|     73	        <label>
1385|     74	          Category
1386|     75	          <select value={categoryFilter} data-testid="filter-category" onChange={(event) => setCategoryFilter(event.target.value)}>
1387|     76	            <option value="ALL">All categories</option>
1388|     77	            {FINDING_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
1389|     78	          </select>
1390|     79	        </label>
1391|     80	        <label>
1392|     81	          Symbol
1393|     82	          <select value={symbolFilter} data-testid="filter-symbol" onChange={(event) => setSymbolFilter(event.target.value)}>
1394|     83	            <option value="ALL">All symbols</option>
1395|     84	            {symbols.map((symbol) => <option key={symbol} value={symbol}>{symbol}</option>)}
1396|     85	          </select>
1397|     86	        </label>
1398|     87	        <label>
1399|     88	          Search
1400|     89	          <input
1401|     90	            type="search"
1402|     91	            value={search}
1403|     92	            placeholder="hypothesis or code"
1404|     93	            data-testid="filter-search"
1405|     94	            onChange={(event) => setSearch(event.target.value)}
1406|     95	          />
1407|     96	        </label>
1408|     97	        <span className="muted">{visible.length} of {findings.length} shown</span>
1409|     98	      </div>
1410|     99	
1411|    100	      <div className="findings-list">
1412|    101	          {visible.length === 0 ? <p className="muted">No findings match these filters.</p> : null}
1413|    102	          {rendered.map((finding) => (
1414|    103	            <button
1415|    104	              key={finding.id}
1416|    105	              type="button"
1417|    106	              className={finding.id === selectedFindingId ? 'finding-row finding-selected' : 'finding-row'}
1418|    107	              data-testid={`finding-row-${finding.id}`}
1419|    108	              data-category={finding.category}
1420|    109	              data-status={finding.status}
1421|    110	              onClick={() => onSelectFinding(finding.id)}
1422| 
1423| exec
1424| /bin/bash -lc "grep -nE \"'[A-Z_]{3,}'\" src/core/validate.ts src/io/csv.ts |grep -vE 'severity|UNKNOWN\\x27'; grep -nE 'issue|ERROR|CONFIRMED|INDETERMINATE|MISSING|INVALID|TOO_|COLUMN|FILE|ROW|CONFLICT|HEADER|POSITIVE|MISMATCH' src/core/evidence.ts; sed -n '78,106p;210,246p;268,305p' src/core/session-audit.ts; sed -n '130,183p;317,346p;439,459p;491,505p;552,577p' src/core/split-audit.ts; nl -ba oracle/reference_math.py|sed -n '151,184p;204,288p;341,353p'; find tests -name '*.spec.ts'" in /home/hatch/workspace/p048-establishment-r2
1425|  succeeded in 0ms:
1426| src/core/validate.ts:29:      issues.push(rowIssue(row, 'NON_POSITIVE_PRICE', `${field} must be positive. Received ${row[field]}.`, field));
1427| src/core/validate.ts:35:      row, 'INVALID_OHLC',
1428| src/core/validate.ts:43:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} price rows. The limit is ${LIMITS.maxPriceRows}.`);
1429| src/core/validate.ts:48:    return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
1430| src/core/validate.ts:64:      issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
1431| src/core/validate.ts:67:      issues.push(rowIssue(row, 'NON_POSITIVE_PRICE', `adj_close must be positive. Received ${adjClose}.`, 'adj_close'));
1432| src/core/validate.ts:77:        issues.push(rowIssue(row, 'DUPLICATE_SYMBOL_DATE', `Duplicate price row for ${JSON.stringify(symbol)} on ${date}.`));
1433| src/core/validate.ts:83:              row, 'CURRENCY_CONFLICT',
1434| src/core/validate.ts:105:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} action rows. The limit is ${LIMITS.maxActionRows}.`);
1435| src/core/validate.ts:115:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_num.`, 'split_num'));
1436| src/core/validate.ts:118:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_den.`, 'split_den'));
1437| src/core/validate.ts:123:          issues.push(rowIssue(row, 'INVALID_SPLIT_RATIO', `The ratio ${splitNum}:${splitDen} is invalid for ${actionType}.`));
1438| src/core/validate.ts:128:          row, 'UNEXPECTED_FIELD', `Unexpected cash_amount ${cashAmount} on a ${actionType} row.`,
1439| src/core/validate.ts:129:          'cash_amount', 'WARNING',
1440| src/core/validate.ts:134:        issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires cash_amount.`, 'cash_amount'));
1441| src/core/validate.ts:136:        issues.push(rowIssue(row, 'INVALID_CASH_AMOUNT', `cash_amount must be positive. Received ${cashAmount}.`, 'cash_amount'));
1442| src/core/validate.ts:141:          row, 'UNEXPECTED_FIELD', `Unexpected split_num ${splitNum} on a ${actionType} row.`,
1443| src/core/validate.ts:142:          'split_num', 'WARNING',
1444| src/core/validate.ts:147:          row, 'UNEXPECTED_FIELD', `Unexpected split_den ${splitDen} on a ${actionType} row.`,
1445| src/core/validate.ts:148:          'split_den', 'WARNING',
1446| src/core/validate.ts:161:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} intraday rows. The limit is ${LIMITS.maxIntradayRows}.`);
1447| src/core/validate.ts:170:      issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
1448| src/io/csv.ts:279:    code: 'FILE_TOO_LARGE',
1449| src/io/csv.ts:305:    report('AMBIGUOUS_STRUCTURE', `The header contains multiple price column prefixes, including ${[...prefixes].slice(0, 2).map(describeValue).join(' and ')}.`);
1450| src/io/csv.ts:319:        report('MISSING_REQUIRED_COLUMN', `The required column ${field} is explicitly unmapped.`, field);
1451| src/io/csv.ts:321:        report('MISSING_SYMBOL', 'A symbol column or a default symbol is required.', field);
1452| src/io/csv.ts:328:        report('MISSING_REQUIRED_COLUMN', `The column ${describeValue(mappedName)} mapped to ${field} is missing.`, field);
1453| src/io/csv.ts:330:        report('MISSING_REQUIRED_COLUMN', `The required column ${field} is missing.`, field);
1454| src/io/csv.ts:332:        report('MISSING_SYMBOL', 'A symbol column or a default symbol is required.', field);
1455| src/io/csv.ts:339:      report('AMBIGUOUS_STRUCTURE', `Multiple columns resolve to ${field}.`, field);
1456| src/io/csv.ts:344:      report('AMBIGUOUS_STRUCTURE', `Column ${describeValue(header[index] ?? '')} resolves to both ${previousField} and ${field}.`, field);
1457| src/io/csv.ts:373:    report('EMPTY_FILE', 'The CSV file is empty.');
1458| src/io/csv.ts:381:    report('EMPTY_FILE', 'The CSV file is empty.');
1459| src/io/csv.ts:385:    report('PARSE_STRUCTURE_MISMATCH', `CSV parsing found ${data.length} records but the physical line scan found ${scanned.startLines.length}.`);
1460| src/io/csv.ts:400:    report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
1461| src/io/csv.ts:404:    report('TOO_MANY_ROWS', `The file has ${result.dataRowCount} data rows. The limit is ${schema.maxRows}.`);
1462| src/io/csv.ts:466:      record.error('INVALID_CSV', quoteError);
1463| src/io/csv.ts:467:      noteDropped(cells, sourceRow, 'INVALID_CSV');
1464| src/io/csv.ts:471:      record.error('RAGGED_ROW', `The row has ${cells.length} cells. The header has ${header.length} columns.`);
1465| src/io/csv.ts:472:      noteDropped(cells, sourceRow, 'RAGGED_ROW');
1466| src/io/csv.ts:480:      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
1467| src/io/csv.ts:510:    if (value === undefined) this.error('MISSING_VALUE', `The required value for ${field} is missing.`, field);
1468| src/io/csv.ts:517:    this.error('MISSING_SYMBOL', 'The symbol is missing.', 'symbol');
1469| src/io/csv.ts:536:    this.error('INVALID_NUMBER', `${field} has an invalid decimal value ${describeValue(value)}.`, field);
1470| src/io/csv.ts:545:      isVolume ? 'INVALID_VOLUME' : 'INVALID_SPLIT_RATIO',
1471| src/io/csv.ts:562:    this.error('INVALID_DATE', `${field} must be a calendar date in YYYY-MM-DD format. Received ${describeValue(value)}.`, field);
1472| src/io/csv.ts:569:      if (isSession) this.error('SESSION_LABEL_MISSING', 'A session label is required.', field);
1473| src/io/csv.ts:576:      isSession ? 'INVALID_SESSION_LABEL' : 'UNKNOWN_ACTION_TYPE',
1474| src/io/csv.ts:587:      this.error('TIMESTAMP_MISSING_OFFSET', `Timestamp ${describeValue(value)} requires a UTC offset.`, 'timestamp');
1475| src/io/csv.ts:589:      this.error('INVALID_TIMESTAMP', `Timestamp ${describeValue(value)} is invalid.`, 'timestamp');
1476| 28:export const SPLIT_FACTOR_MISMATCH = 'SPLIT_FACTOR_MISMATCH';
1477| 40:    case 'CONFIRMED_INCONSISTENCY':
1478| 44:    case 'INDETERMINATE':
1479| 127:  return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
1480| 366: * Anchors a validation issue to a real source row. An issue with a file and
1481| 367: * row points at that row; a file-level issue points at the header row (row
1482| 368: * 1) and says so; an issue with no file points at the header row of the
1483| 372:function anchorIssue(issue: ValidationIssue, input: AuditInput): IssueAnchor {
1484| 373:  if (issue.file !== undefined && issue.row !== undefined) {
1485| 374:    const located = lookupIssueRow(input, issue.file, issue.row);
1486| 376:      ref: { file: issue.file, row: issue.row },
1487| 377:      note: 'The issue was reported against this source row.',
1488| 382:  if (issue.file !== undefined) {
1489| 384:      ref: { file: issue.file, row: 1 },
1490| 385:      note: 'This is a file-level issue, so the reference points at the header row (row 1) of the file.',
1491| 393:      'The issue named no source file or row, so the reference points at the header row (row 1) '
1492| 403: * anything about the audited values and stays INDETERMINATE. Every code
1493| 405: * an unlisted code defaults to INDETERMINATE (fail-safe). WARNINGs remain
1494| 408:export const CONFIRMED_VALIDATION_CODES: ReadonlySet<string> = new Set([
1495| 409:  'INVALID_OHLC',
1496| 411:  'NON_POSITIVE_PRICE',
1497| 412:  'INVALID_VOLUME',
1498| 413:  'INVALID_CASH_AMOUNT',
1499| 414:  'INVALID_SPLIT_RATIO',
1500| 415:  'CURRENCY_CONFLICT',
1501| 418:export const INDETERMINATE_VALIDATION_CODES: ReadonlySet<string> = new Set([
1502| 420:  'EMPTY_FILE',
1503| 421:  'FILE_TOO_LARGE',
1504| 422:  'INVALID_CSV',
1505| 423:  'INVALID_DATE',
1506| 424:  'INVALID_NUMBER',
1507| 425:  'INVALID_SESSION_LABEL',
1508| 426:  'INVALID_TIMESTAMP',
1509| 427:  'INVALID_UTF8',
1510| 428:  'MISSING_ACTION_FIELD',
1511| 429:  'MISSING_REQUIRED_COLUMN',
1512| 430:  'MISSING_SYMBOL',
1513| 431:  'MISSING_VALUE',
1514| 432:  'MULTI_LAYER_HEADER',
1515| 433:  'PARSE_STRUCTURE_MISMATCH',
1516| 434:  'RAGGED_ROW',
1517| 435:  'SESSION_LABEL_MISSING',
1518| 436:  'TIMESTAMP_MISSING_OFFSET',
1519| 437:  'TOO_MANY_ROWS',
1520| 438:  'TOO_MANY_SYMBOLS',
1521| 442:export function validationStatusForIssue(issue: ValidationIssue): AuditStatus {
1522| 443:  if (issue.severity === 'WARNING') return 'SUSPECTED_ANOMALY';
1523| 444:  return CONFIRMED_VALIDATION_CODES.has(issue.code)
1524| 445:    ? 'CONFIRMED_INCONSISTENCY'
1525| 446:    : 'INDETERMINATE';
1526| 450:  issues: readonly ValidationIssue[],
1527| 453:  return issues.map((issue) => {
1528| 454:    const anchor = anchorIssue(issue, input);
1529| 455:    const status: AuditStatus = validationStatusForIssue(issue);
1530| 456:    const fieldNote = issue.field !== undefined ? ` Field: ${issue.field}.` : '';
1531| 460:      code: issue.code,
1532| 466:        `Validation issue ${issue.code} (${issue.severity}) at ${anchor.ref.file} row ${anchor.ref.row}${where}: `
1533| 467:        + issue.message,
1534| 469:        formulaId: `VALIDATION.${issue.code}`,
1535| 470:        observed: issue.message,
1536| 478:        explanation: 'No counter-evidence was recorded for this validation issue.',
1537| 485:        issue.field !== undefined
1538| 486:          ? `A corrected value for field "${issue.field}", or the original unedited export, is needed to clear this issue.`
1539| 487:          : 'A corrected source file, or the original unedited export, is needed to clear this issue.',
1540|  * digit, padded to nanosecond scale and compared as a string — matching
1541|  * the oracle's microsecond-aware ordering. Returns undefined when the
1542|  * timestamp cannot be parsed, so callers downgrade instead of guessing.
1543|  */
1544| function instantKeyOf(timestamp: string): InstantKey | undefined {
1545|   const match = TIMESTAMP_PARTS.exec(timestamp);
1546|   if (match === null) return undefined;
1547|   const millis = Date.parse(timestamp);
1548|   if (Number.isNaN(millis)) return undefined;
1549|   const fraction = match[2] ?? '';
1550|   const remainder = fraction.slice(3, 9).padEnd(6, '0');
1551|   return { millis, remainder };
1552| }
1553| 
1554| /**
1555|  * Orders bars by actual instant; bars sharing an instant keep file order
1556|  * (sourceRow), matching the oracle's stable sort. Returns undefined when a
1557|  * timestamp cannot be parsed, so callers downgrade instead of guessing.
1558|  */
1559| function orderBars(bars: readonly IntradayBar[]): IntradayBar[] | undefined {
1560|   const decorated = bars.map((bar) => ({ bar, key: instantKeyOf(bar.timestamp) }));
1561|   if (decorated.some(({ key }) => key === undefined)) return undefined;
1562|   decorated.sort((a, b) =>
1563|     a.key!.millis - b.key!.millis
1564|     || compareText(a.key!.remainder, b.key!.remainder)
1565|     || a.bar.sourceRow - b.bar.sourceRow);
1566|   return decorated.map(({ bar }) => bar);
1567| }
1568| 
1569|   if (
1570|     ordered === undefined
1571|     || daily === undefined
1572|     || regularOnly === undefined
1573|     || unknownBars.length > 0
1574|     || dropped.length > 0
1575|   ) {
1576|     // Missing daily bar, missing regular bars, unparseable timestamps, or an
1577|     // unknown label: no verified regular-session conclusion is possible.
1578|     conclusion = 'INDETERMINATE';
1579|   } else if (regularMatchesDaily === true && allMatchesDaily === true) {
1580|     conclusion = 'CONSISTENT';
1581|   } else if (regularMatchesDaily === true && allMatchesDaily === false) {
1582|     conclusion = 'SUSPECTED_ANOMALY';
1583|     code = 'SESSION_CONTAMINATION_SUSPECTED';
1584|   } else if (regularMatchesDaily === false && allMatchesDaily === true) {
1585|     conclusion = 'SUSPECTED_ANOMALY';
1586|     code = 'SESSION_CONTAMINATION_SUSPECTED';
1587|   } else {
1588|     conclusion = 'CONFIRMED_INCONSISTENCY';
1589|   }
1590| 
1591|   // R-08 (Plan §0.5): the comparison presumes the daily and intraday series
1592|   // share declared price/volume bases. With either basis UNKNOWN a numeric
1593|   // match stays conditional (INDETERMINATE) and a numeric mismatch cannot
1594|   // be confirmed (SUSPECTED_ANOMALY); SUSPECTED outcomes are unchanged.
1595|   const basisUnknown = config.priceBasis === 'UNKNOWN' || config.volumeBasis === 'UNKNOWN';
1596|   if (basisUnknown && conclusion === 'CONSISTENT') {
1597|     conclusion = 'INDETERMINATE';
1598|   } else if (basisUnknown && conclusion === 'CONFIRMED_INCONSISTENCY') {
1599|     conclusion = 'SUSPECTED_ANOMALY';
1600|   }
1601| 
1602|   const supportingEvidence: EvidenceItem[] = [];
1603|   const counterEvidence: EvidenceItem[] = [];
1604|   if (regularOnly !== undefined) {
1605|     supportingEvidence.push({
1606|       : regularMatchesDaily === true && allMatchesDaily === false
1607|         ? 'The all-session aggregation (pre+regular+post) differs from the daily bar while the '
1608|           + 'regular-only aggregation matches; including pre/post bars would change the daily values.'
1609|         : regularMatchesDaily === false && allMatchesDaily === true
1610|           ? 'The all-session aggregation matches the daily bar, while the regular-only aggregation '
1611|             + 'differs; the daily bar appears to include pre/post bars.'
1612|           : regularMatchesDaily === false && allMatchesDaily === false
1613|             ? 'The all-session aggregation (pre+regular+post) differs from the daily bar, as does '
1614|               + 'the regular-only aggregation; neither track reproduces the daily values.'
1615|             : 'The all-session aggregation (pre+regular+post) of the labelled bars.';
1616|     const evidence: EvidenceItem = {
1617|       formulaId: 'SESSION.ALL_AGGREGATE',
1618|       observed: aggregateText(allSessions),
1619|       rowRefs: allSessions.rowRefs,
1620|       explanation,
1621|     };
1622|     (code === 'SESSION_CONTAMINATION_SUSPECTED' ? counterEvidence : supportingEvidence).push(evidence);
1623|   }
1624|   // R-12: the compared daily row and any unknown-label bars are evidence
1625|   // in their own right; their row refs must reach the finding.
1626|   if (daily !== undefined) {
1627|     supportingEvidence.push({
1628|       formulaId: 'SESSION.DAILY_BAR',
1629|       observed:
1630|         `open=${decimalToString(daily.open)}, high=${decimalToString(daily.high)}, `
1631|         + `low=${decimalToString(daily.low)}, close=${decimalToString(daily.close)}, `
1632|         + `volume=${daily.volume.toString()}`,
1633|       rowRefs: [{ file: daily.sourceFile, row: daily.sourceRow }],
1634|       explanation: 'The daily bar the session aggregations are compared against.',
1635|     });
1636|   }
1637|   if (unknownBars.length > 0) {
1638|     counterEvidence.push({
1639|       formulaId: 'SESSION.UNKNOWN_LABELS',
1640|       observed: `${unknownBars.length} bar(s) labelled unknown`,
1641|       rowRefs: unknownRowRefs,
1642|       explanation:
1643|         'Bars with the unknown session label are excluded from both aggregations; because their '
1644|   basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
1645|   denominator: Decimal | undefined, tolerancePct: number,
1646| ): SplitSideCheck {
1647|   const side: SplitSideCheck = { basis };
1648|   if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
1649|   if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
1650|   if (numerator !== undefined && denominator !== undefined) {
1651|     const observedRatio = ratioOrUndefined(numerator, denominator);
1652|     if (observedRatio !== undefined) side.observedRatio = observedRatio;
1653|   }
1654|   const { observedRatio, expectedRatio } = side;
1655|   if (observedRatio !== undefined && expectedRatio !== undefined) {
1656|     side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
1657|     side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
1658|   }
1659|   return side;
1660| }
1661| 
1662| /**
1663|  * R-07 confirmation standard: a median-ratio deviation is heuristic
1664|  * evidence (Book §6.1: market movement is not a mathematical identity), so
1665|  * it confirms an inconsistency only when the observed ratio matches a
1666|  * different concrete factor — another frozen candidate, or 1.0 (no split
1667|  * effect) — within tolerance while refuting the recorded factor. A
1668|  * deviation matching no concrete alternative stays SUSPECTED_ANOMALY.
1669|  */
1670| function matchedAlternativeCandidate(
1671|   observed: Decimal, expected: Decimal, tolerancePct: number,
1672| ): Decimal | undefined {
1673|   const candidates = [
1674|     ...CANDIDATE_SPLIT_RATIOS.map(({ num, den }) => splitFactor(num, den).ratio),
1675|     new Decimal(1),
1676|   ];
1677|   return candidates.find((candidate) =>
1678|     withinRelativeTolerance(observed, candidate, tolerancePct)
1679|     && !withinRelativeTolerance(candidate, expected, tolerancePct));
1680| }
1681| 
1682| function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
1683|   // An empty window or an undeclared price basis leaves price support undefined.
1684|   if (price.supported === undefined) return 'INDETERMINATE';
1685|   if (!price.supported) {
1686|     const { observedRatio, expectedRatio } = price;
1687|     if (observedRatio !== undefined && expectedRatio !== undefined
1688|       && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
1689|       return 'CONFIRMED_INCONSISTENCY';
1690|     }
1691|     return 'SUSPECTED_ANOMALY';
1692|   }
1693|   // Plan §0.5: an unknown volume basis (or an uncomputable volume ratio) must
1694|   // never be reported as CONSISTENT, even when the price factor checks out.
1695|   if (volume.supported === undefined) return 'INDETERMINATE';
1696|   if (volume.supported === false) return 'SUSPECTED_ANOMALY';
1697|   return 'CONSISTENT';
1698| export function checkSplitEvents(
1699|   prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
1700| ): SplitEventCheck[] {
1701|   const splitActions = actions.filter(isValidSplitAction).sort((a, b) =>
1702|     compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate) || a.sourceRow - b.sourceRow,
1703|   );
1704|   const pricesBySymbol = new Map<string, PriceRow[]>();
1705|   for (const { symbol } of splitActions) pricesBySymbol.set(symbol, []);
1706|   for (const row of prices) pricesBySymbol.get(row.symbol)?.push(row);
1707|   for (const rows of pricesBySymbol.values()) rows.sort(comparePriceRows);
1708| 
1709|   const exDatesBySymbol = new Map<string, string[]>();
1710|   for (const action of splitActions) {
1711|     const dates = exDatesBySymbol.get(action.symbol) ?? [];
1712|     if (!dates.includes(action.exDate)) dates.push(action.exDate);
1713|     exDatesBySymbol.set(action.symbol, dates);
1714|   }
1715| 
1716|   return splitActions.map((action) => {
1717|     const dates = exDatesBySymbol.get(action.symbol) ?? [];
1718|     const position = dates.indexOf(action.exDate);
1719|     return checkSplitWindow(
1720|       sortedPriceWindows(pricesBySymbol.get(action.symbol) ?? [], action.exDate, {
1721|         prevExDate: position > 0 ? dates[position - 1] : undefined,
1722|         nextExDate: position >= 0 && position < dates.length - 1 ? dates[position + 1] : undefined,
1723|       }),
1724|       action,
1725|       config,
1726|     );
1727|   });
1728| function findAnchors(
1729|   rows: PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
1730| ): JumpAnchor[] {
1731|   const anchors: JumpAnchor[] = [];
1732|   for (let index = 1; index < rows.length; index += 1) {
1733|     const previous = rows[index - 1]!;
1734|     const current = rows[index]!;
1735|     if (previous.close.lte(0) || current.close.lte(0)) continue;
1736|     const singleDayRatio = previous.close.div(current.close);
1737|     // Anchor on an actual overnight jump; the window median below does the scoring.
1738|     if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
1739|     const record = actions
1740|       .filter(isValidSplitAction)
1741|       .filter((action) =>
1742|         action.symbol === current.symbol
1743|         && action.exDate > previous.date
1744|         && action.exDate <= current.date)
1745|       .sort((a, b) => a.sourceRow - b.sourceRow)[0];
1746|     anchors.push({ index, singleDayRatio, record });
1747|   }
1748|   return anchors;
1749|   let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
1750|   // Neighboring recorded splits bound the window as well (R-01).
1751|   const position = splitExDates.indexOf(record.exDate);
1752|   const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
1753|   const nextExDate = position >= 0 && position < splitExDates.length - 1
1754|     ? splitExDates[position + 1]
1755|     : undefined;
1756|   if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
1757|   if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
1758| 
1759|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
1760|   const postMedianClose = medianDecimal(post.map((row) => row.close));
1761|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
1762|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1763|   if (priceRatio === undefined) return undefined;
1764|   const current = rows[first.index]!;
1765|   const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
1766| 
1767|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
1768|   const postMedianClose = medianDecimal(post.map((row) => row.close));
1769|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
1770|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
1771|   if (priceRatio === undefined) return undefined;
1772| 
1773|   const windowCandidate = selectSplitCandidate(priceRatio);
1774|   if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
1775|     return undefined;
1776|   }
1777|   // The anchoring jump itself must sit closer to the candidate than to no
1778|   // jump. For a merged cluster the relevant jump is the combined overnight
1779|   // move (product of the single-day ratios): one leg of a two-day move can
1780|   // sit marginally closer to no-jump while the combined move is split-like.
1781|   const combinedJump = cluster.reduce(
1782|     (product, anchor) => product.mul(anchor.singleDayRatio),
1783|     new Decimal(1),
1784|   );
1785|   if (
1786|     logResidual(combinedJump, windowCandidate.factor.ratio)
1787|       .gt(logResidual(combinedJump, new Decimal(1)))
1788|   ) {
1789|     return undefined;
1790|    151	def describe_jump(prices_by_symbol):
1791|    152	    best_rank = (math.inf, "", "")
1792|    153	    best_pair = None
1793|    154	    for rows in prices_by_symbol.values():
1794|    155	        for previous, current in zip(rows, rows[1:]):
1795|    156	            ratio = previous["close"] / current["close"]
1796|    157	            log_ratio = math.log(float(ratio))
1797|    158	            rank = (-abs(log_ratio), previous["date"], current["date"])
1798|    159	            if rank < best_rank:
1799|    160	                best_rank = rank
1800|    161	                best_pair = (previous, current, ratio, log_ratio)
1801|    162	
1802|    163	    if best_pair is None:
1803|    164	        return None
1804|    165	
1805|    166	    previous, current, ratio, log_ratio = best_pair
1806|    167	    before, after = price_windows(prices_by_symbol[current["symbol"]], current["date"])
1807|    168	    # R-18: the candidate is chosen from the window-median ratio by
1808|    169	    # Decimal log residual, matching the TypeScript hypothesis statistic
1809|    170	    # (chooseCandidate over median window closes), not from the single
1810|    171	    # day's ratio. min preserves the frozen candidate order on ties.
1811|    172	    window_ratio = median(row["close"] for row in before) / median(row["close"] for row in after)
1812|    173	    window_log = window_ratio.ln()
1813|    174	    candidate = min(CANDIDATES, key=lambda value: abs(window_log - value.ln()))
1814|    175	    return {
1815|    176	        "fromDate": previous["date"],
1816|    177	        "toDate": current["date"],
1817|    178	        "priceRatio": decimal_text(ratio),
1818|    179	        "windowPriceRatio": decimal_text(window_ratio),
1819|    180	        "candidateRatio": decimal_text(candidate),
1820|    181	        "volumeRatio": decimal_text(median_volume(after) / median_volume(before)),
1821|    182	        "hasSplitRecord": False,
1822|    183	    }
1823|    184	
1824|    204	    for action in actions:
1825|    205	        kind = action["action_type"]
1826|    206	        if kind in CASH_TYPES:
1827|    207	            key = (action["symbol"], action["ex_date"])
1828|    208	            totals = events_by_key.setdefault(key, {})
1829|    209	            totals[kind] = totals.get(kind, ZERO) + Decimal(action.get("cash_amount") or "0")
1830|    210	
1831|    211	    splits_by_symbol = {}
1832|    212	    for action in actions:
1833|    213	        if action["action_type"] in SPLIT_TYPES and action.get("split_num") and action.get("split_den"):
1834|    214	            ratio = Decimal(action["split_num"]) / Decimal(action["split_den"])
1835|    215	            splits_by_symbol.setdefault(action["symbol"], []).append((action["ex_date"], ratio))
1836|    216	
1837|    217	    clusters = {}
1838|    218	    for (symbol, ex_date), totals in sorted(events_by_key.items()):
1839|    219	        rows = prices_by_symbol.get(symbol, [])
1840|    220	        previous = next((row for row in reversed(rows) if row["date"] < ex_date), None)
1841|    221	        current = next((row for row in rows if row["date"] >= ex_date), None)
1842|    222	        if previous is None or current is None:
1843|    223	            continue
1844|    224	        key = (symbol, previous["date"], current["date"])
1845|    225	        cluster = clusters.setdefault(key, {
1846|    226	            "symbol": symbol, "previous": previous, "current": current, "events": [],
1847|    227	        })
1848|    228	        cluster["events"].append((ex_date, totals))
1849|    229	
1850|    230	    distributions = []
1851|    231	    # Cumulative chains run per symbol in ex-date order; a link that
1852|    232	    # cannot be computed breaks the chain (null thereafter), mirroring
1853|    233	    # the TypeScript R-16 rule.
1854|    234	    chain_by_symbol = {}
1855|    235	    ordered = sorted(clusters.values(), key=lambda cluster: (cluster["events"][0][0], cluster["symbol"]))
1856|    236	    for cluster in ordered:
1857|    237	        symbol = cluster["symbol"]
1858|    238	        previous = cluster["previous"]
1859|    239	        current = cluster["current"]
1860|    240	        events = cluster["events"]
1861|    241	        chain = chain_by_symbol.setdefault(symbol, {
1862|    242	            "observed": ONE, "ordinary": ONE, "total": ONE,
1863|    243	            "double_count": ONE, "unknown_counted": ONE,
1864|    244	        })
1865|    245	        if previous["adj_close"] is None or current["adj_close"] is None:
1866|    246	            for field in chain:
1867|    247	                chain[field] = None
1868|    248	            continue
1869|    249	
1870|    250	        prev_close = previous["close"]
1871|    251	        f_prev = previous["adj_close"] / prev_close
1872|    252	        f_ex = current["adj_close"] / current["close"]
1873|    253	        observed = f_prev / f_ex
1874|    254	        # R-02: strip split factors inside (prevDate, exRowDate].
1875|    255	        split_product = ONE
1876|    256	        has_split = False
1877|    257	        for split_ex_date, ratio in splits_by_symbol.get(symbol, []):
1878|    258	            if previous["date"] < split_ex_date <= current["date"]:
1879|    259	                split_product *= ratio
1880|    260	                has_split = True
1881|    261	        m_distribution = observed * split_product
1882|    262	
1883|    263	        totals = {}
1884|    264	        for _, event_totals in events:
1885|    265	            for kind, amount in event_totals.items():
1886|    266	                totals[kind] = totals.get(kind, ZERO) + amount
1887|    267	        ordinary = totals.get("cash_dividend", ZERO)
1888|    268	        capital_gain = totals.get("capital_gain_distribution", ZERO)
1889|    269	        return_of_capital = totals.get("return_of_capital", ZERO)
1890|    270	        unknown = totals.get("unknown_cash_distribution", ZERO)
1891|    271	
1892|    272	        theoretical = {}
1893|    273	        for kind in ("ordinary", "total", "double_count", "unknown_counted"):
1894|    274	            if prev_close == ZERO:
1895|    275	                theoretical[kind] = None
1896|    276	                continue
1897|    277	            product = ONE
1898|    278	            for _, event_totals in events:
1899|    279	                product *= ONE - kind_amount(kind, event_totals) / prev_close
1900|    280	            theoretical[kind] = product
1901|    281	
1902|    282	        chain["observed"] = (
1903|    283	            chain["observed"] * m_distribution if chain["observed"] is not None else None
1904|    284	        )
1905|    285	        for kind in ("ordinary", "total", "double_count", "unknown_counted"):
1906|    286	            chain[kind] = (
1907|    287	                chain[kind] * theoretical[kind]
1908|    288	                if chain[kind] is not None and theoretical[kind] is not None else None
1909|    341	def parse_instant(timestamp):
1910|    342	    # Compare actual instants: parse the offset-bearing ISO timestamp into an
1911|    343	    # aware datetime. String order is wrong when offsets differ within a day.
1912|    344	    return datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
1913|    345	
1914|    346	
1915|    347	def describe_sessions(intraday_rows, daily_rows):
1916|    348	    bars_by_session = {}
1917|    349	    for row in intraday_rows:
1918|    350	        key = (row["symbol"], row["session_date"])
1919|    351	        bars_by_session.setdefault(key, []).append(parse_bar(row))
1920|    352	
1921|    353	    sessions = []
1922| tests/e2e/audit-flow.spec.ts
1923| tests/privacy/network.spec.ts
1924| tests/privacy/perf.spec.ts
1925| tests/privacy/storage.spec.ts
1926| 
1927| exec
1928| /bin/bash -lc "grep -nE 'sort|[Ss]plit|[Dd]ropped|serializ|JSON|csvField|escapeHtml|[Ff]indingId' src/core/audit.ts src/io/export.ts; grep -nE 'requestId|loading|setSlots|sequence|parseHeader|slice\\(|fileName|anchor.time|\\x27\\x27' src/ui/{App,ImportWizard,Overview,Timeline}.tsx; grep -nE 'test\\(|it\\(|AA-0|expectedStatus|toEqual|CONFIRMED' tests/unit/{audit,oracle-parity}.test.ts tests/{privacy/*.ts,e2e/audit-flow.spec.ts} | tail -90; grep -nE 'TIMESTAMP|DATE_PATTERN|INVALID_UTF8|isBlank' src/io/csv.ts; grep -nE 'lookupIssueRow|eventDate|declaredExDate' src/core/evidence.ts; grep -nE 'toExponential' src/core/decimal.ts; grep -nE 'fetch|cookie|caches' scripts/verify-privacy.mjs; tail -22 src/ui/Findings.tsx; sed -n '390,414p' oracle/reference_math.py" in /home/hatch/workspace/p048-establishment-r2
1929|  succeeded in 0ms:
1930| src/core/audit.ts:5:  splitFindingDrafts,
1931| src/core/audit.ts:10:import { checkSplitEvents, detectSplitHypotheses, SPLIT_WINDOW_SIZE } from './split-audit';
1932| src/core/audit.ts:58: * inputs always serialize byte-identically.
1933| src/core/audit.ts:72:function findingId(index: number): string {
1934| src/core/audit.ts:90:    `Split windows use a ${SPLIT_WINDOW_SIZE}-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.`,
1935| src/core/audit.ts:106:  const limitations = [...files].sort(compareText).map((file) =>
1936| src/core/audit.ts:117:function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
1937| src/core/audit.ts:120:    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
1938| src/core/audit.ts:124: * Runs the full audit: split hypotheses and event checks, distribution
1939| src/core/audit.ts:137:    ...splitFindingDrafts(
1940| src/core/audit.ts:138:      detectSplitHypotheses(input.prices, input.actions, config),
1941| src/core/audit.ts:139:      checkSplitEvents(input.prices, input.actions, config),
1942| src/core/audit.ts:142:      checkDistributionEvents(input.prices, input.actions, config, input.droppedActions ?? []),
1943| src/core/audit.ts:145:      checkSessions(input.prices, input.intraday, config, input.droppedIntraday ?? []),
1944| src/core/audit.ts:151:    .sort(compareDrafts)
1945| src/core/audit.ts:152:    .map((draft, index) => ({ id: findingId(index), ...draft }));
1946| src/core/audit.ts:158:    inputManifest: sortedManifest(input.manifest),
1947| src/io/export.ts:11:// manifest) and the Book §7.4 JSON serialization. T011 adds the HTML and
1948| src/io/export.ts:12:// findings-CSV renderers below; serializeReport behavior is unchanged.
1949| src/io/export.ts:47:function serializeEvidence(item: EvidenceItem): Record<string, unknown> {
1950| src/io/export.ts:48:  const serialized: Record<string, unknown> = {
1951| src/io/export.ts:52:  if (item.expected !== undefined) serialized.expected = item.expected;
1952| src/io/export.ts:53:  serialized.row_refs = item.rowRefs.map((ref) => ({ file: ref.file, row: ref.row }));
1953| src/io/export.ts:54:  serialized.explanation = item.explanation;
1954| src/io/export.ts:55:  return serialized;
1955| src/io/export.ts:58:function serializeFinding(finding: AuditFinding): Record<string, unknown> {
1956| src/io/export.ts:59:  const serialized: Record<string, unknown> = {
1957| src/io/export.ts:63:  if (finding.code !== undefined) serialized.code = finding.code;
1958| src/io/export.ts:64:  serialized.status = finding.status;
1959| src/io/export.ts:65:  serialized.severity = finding.severity;
1960| src/io/export.ts:66:  if (finding.symbol !== undefined) serialized.symbol = finding.symbol;
1961| src/io/export.ts:67:  if (finding.eventDate !== undefined) serialized.event_date = finding.eventDate;
1962| src/io/export.ts:68:  serialized.hypothesis = finding.hypothesis;
1963| src/io/export.ts:69:  serialized.supporting_evidence = finding.supportingEvidence.map(serializeEvidence);
1964| src/io/export.ts:70:  serialized.counter_evidence = finding.counterEvidence.map(serializeEvidence);
1965| src/io/export.ts:71:  serialized.alternatives = [...finding.alternatives];
1966| src/io/export.ts:72:  serialized.missing_evidence = [...finding.missingEvidence];
1967| src/io/export.ts:73:  return serialized;
1968| src/io/export.ts:77: * Serializes a report to the Book §7.4 `actionaudit.report/v1` JSON shape:
1969| src/io/export.ts:80: * serialize byte-identically.
1970| src/io/export.ts:82:export function serializeReport(report: AuditReport): string {
1971| src/io/export.ts:83:  const serialized = {
1972| src/io/export.ts:110:    findings: report.findings.map(serializeFinding),
1973| src/io/export.ts:114:  return JSON.stringify(serialized, null, 2);
1974| src/io/export.ts:119:export function escapeHtml(text: string): string {
1975| src/io/export.ts:157:export function csvField(text: string): string {
1976| src/io/export.ts:186: * guard via csvField.
1977| src/io/export.ts:205:    lines.push(fields.map(csvField).join(','));
1978| src/io/export.ts:213:      .map((ref) => `<li>${escapeHtml(ref.file)}:${ref.row}</li>`)
1979| src/io/export.ts:216:      ? `<p><strong>Expected:</strong> ${escapeHtml(item.expected)}</p>`
1980| src/io/export.ts:218:    return `<li><p><code>${escapeHtml(item.formulaId)}</code></p>`
1981| src/io/export.ts:219:      + `<p><strong>Observed:</strong> ${escapeHtml(item.observed)}</p>${expected}`
1982| src/io/export.ts:221:      + `<p>${escapeHtml(item.explanation)}</p></li>`;
1983| src/io/export.ts:223:  return `<h4>${escapeHtml(title)}</h4><ul class="evidence">${rendered}</ul>`;
1984| src/io/export.ts:227:  const rendered = items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
1985| src/io/export.ts:228:  return `<h4>${escapeHtml(title)}</h4><ul>${rendered}</ul>`;
1986| src/io/export.ts:239:  return `<article class="finding"><h3>${escapeHtml(finding.id)} `
1987| src/io/export.ts:240:    + `<span class="badge badge-${escapeHtml(finding.status.toLowerCase())}">${escapeHtml(finding.status)}</span></h3>`
1988| src/io/export.ts:241:    + `<p class="muted">${escapeHtml(meta)}</p>`
1989| src/io/export.ts:242:    + `<p class="hypothesis">${escapeHtml(finding.hypothesis)}</p>`
1990| src/io/export.ts:268: * no network. Every dynamic string is escaped via escapeHtml. The four
1991| src/io/export.ts:273:    `<tr><th>${escapeHtml(status)}</th><td>${report.summary[status]}</td></tr>`
1992| src/io/export.ts:276:    `<tr><td>${escapeHtml(entry.role)}</td><td>${escapeHtml(entry.fileName)}</td>`
1993| src/io/export.ts:278:    + `<td class="hash">${escapeHtml(entry.sha256)}</td></tr>`
1994| src/io/export.ts:289:  ].map(([key, value]) => `<tr><th>${escapeHtml(key!)}</th><td>${escapeHtml(value!)}</td></tr>`).join('');
1995| src/io/export.ts:291:    .map((item) => `<li>${escapeHtml(item)}</li>`)
1996| src/io/export.ts:296:    + `<title>ActionAudit report ${escapeHtml(report.createdAt)}</title>\n`
1997| src/io/export.ts:299:    + `<p>Generated: ${escapeHtml(report.createdAt)}<br>`
1998| src/io/export.ts:300:    + `Schema: ${escapeHtml(report.schemaVersion)}<br>`
1999| src/io/export.ts:301:    + `App version: ${escapeHtml(report.appVersion)}</p>\n`
2000| src/ui/App.tsx:37:  const [slots, setSlots] = useState<ImportSlots>({});
2001| src/ui/App.tsx:40:  const [loadingRoles, setLoadingRoles] = useState<ReadonlySet<FileRole>>(new Set());
2002| src/ui/App.tsx:56:  const handleLoadingChange = useCallback((role: FileRole, loading: boolean) => {
2003| src/ui/App.tsx:59:      if (loading) next.add(role);
2004| src/ui/App.tsx:71:      if (response.requestId !== currentRequestIdRef.current) return;
2005| src/ui/App.tsx:121:      setSlots((previous) => ({ ...previous, prices: pricesSlot, actions: actionsSlot }));
2006| src/ui/App.tsx:130:    // R-20: allocate the generation/requestId and enter the running
2007| src/ui/App.tsx:136:    const requestId = newRequestId();
2008| src/ui/App.tsx:137:    currentRequestIdRef.current = requestId;
2009| src/ui/App.tsx:151:      files.push({ role, fileName: slot.file.name, bytes });
2010| src/ui/App.tsx:163:      requestId,
2011| src/ui/App.tsx:181:      const cancel: WorkerRequest = { type: 'CANCEL', requestId: currentRequestIdRef.current };
2012| src/ui/App.tsx:185:    // Invalidate the requestId so no late message can land, then rebuild.
2013| src/ui/App.tsx:227:            onSlotsChange={setSlots}
2014| src/ui/App.tsx:228:            loadingRoles={loadingRoles}
2015| src/ui/App.tsx:239:              disabled={!importReady || loadingRoles.size > 0}
2016| src/ui/App.tsx:262:              disabled={!importReady || !configReady || loadingRoles.size > 0}
2017| src/ui/ImportWizard.tsx:9:import { HEADER_ALIASES, parseHeaderRecord } from '../io/csv';
2018| src/ui/ImportWizard.tsx:51:  return parseHeaderRecord(text);
2019| src/ui/ImportWizard.tsx:88:  loadingRoles: ReadonlySet<FileRole>;
2020| src/ui/ImportWizard.tsx:89:  onLoadingChange: (role: FileRole, loading: boolean) => void;
2021| src/ui/ImportWizard.tsx:96:  slots, onSlotsChange, loadingRoles, onLoadingChange,
2022| src/ui/ImportWizard.tsx:99:  // R-21: per-role load sequence. A read that finishes after a newer
2023| src/ui/ImportWizard.tsx:170:            {loadingRoles.has(role) ? (
2024| src/ui/ImportWizard.tsx:171:              <p className="muted" data-testid={`slot-loading-${role}`}>Reading file…</p>
2025| src/ui/Overview.tsx:50:            <tr key={`${entry.role}-${entry.fileName}`} data-testid={`manifest-row-${entry.role}`}>
2026| src/ui/Overview.tsx:52:              <td>{entry.fileName}</td>
2027| src/ui/Overview.tsx:55:              <td><code title={entry.sha256}>{entry.sha256.slice(0, 12)}…</code></td>
2028| src/ui/Timeline.tsx:157:        add(marker.finding.eventDate, marker.anchor.time, 0);
2029| src/ui/Timeline.tsx:251:          const markerX = x(anchor.time);
2030| tests/unit/oracle-parity.test.ts:87:  it('orders bars by actual instant across differing UTC offsets', () => {
2031| tests/unit/oracle-parity.test.ts:89:      join(process.cwd(), 'tests', 'fixtures', 'AA-07', 'intraday.csv'),
2032| tests/unit/oracle-parity.test.ts:91:    ).trim().split('\n');
2033| tests/unit/oracle-parity.test.ts:100:    expect(runOracleOnIntraday(shuffled).sessions).toEqual(aa07ExpectedSessions());
2034| tests/unit/oracle-parity.test.ts:103:  it('keeps file order for bars sharing the same instant', () => {
2035| tests/unit/oracle-parity.test.ts:119:  it('orders sub-millisecond bars by instant in TS and oracle alike (R-10)', () => {
2036| tests/unit/oracle-parity.test.ts:145:  it('never confirms a split without an action record (AA-03 guard)', () => {
2037| tests/unit/oracle-parity.test.ts:147:      readFileSync(join(process.cwd(), 'tests', 'fixtures', 'AA-03', 'fixture.json'), 'utf8'),
2038| tests/unit/oracle-parity.test.ts:148:    ) as { expectedStatus: string };
2039| tests/unit/oracle-parity.test.ts:149:    expect(fixture.expectedStatus).toBe('SUSPECTED_ANOMALY');
2040| tests/unit/oracle-parity.test.ts:150:    const oracle = runOracle('AA-03') as { jump: { hasSplitRecord: boolean } };
2041| tests/privacy/network.spec.ts:19:test('privacy: full audit + exports make zero external requests', async ({ page }) => {
2042| tests/privacy/network.spec.ts:38:  await uploadFixture(page, 'AA-07', ['prices', 'actions', 'intraday']);
2043| tests/privacy/network.spec.ts:40:  await setProfile(page, fixtureProfile('AA-07'));
2044| tests/privacy/network.spec.ts:41:  await runAudit(page);
2045| tests/privacy/network.spec.ts:55:    'T012 network request log (full audit: AA-07 import -> profile -> run -> JSON/HTML/CSV export)',
2046| tests/privacy/network.spec.ts:64:  expect(external, `external requests: ${external.join(' | ')}`).toEqual([]);
2047| tests/privacy/network.spec.ts:66:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2048| tests/privacy/network.spec.ts:71:test('privacy: exported HTML opened via file:// makes zero network requests', async ({ page }) => {
2049| tests/privacy/network.spec.ts:74:  await uploadFixture(page, 'AA-01', ['prices', 'actions']);
2050| tests/privacy/network.spec.ts:76:  await setProfile(page, fixtureProfile('AA-01'));
2051| tests/privacy/network.spec.ts:77:  await runAudit(page);
2052| tests/privacy/network.spec.ts:92:  const networkRequests = requests.filter((url) => /^https?:/i.test(url));
2053| tests/privacy/network.spec.ts:93:  expect(networkRequests, `network requests from exported HTML: ${networkRequests.join(' | ')}`).toEqual([]);
2054| tests/privacy/network.spec.ts:95:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2055| tests/privacy/perf.spec.ts:35:    return readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
2056| tests/privacy/perf.spec.ts:56:    await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
2057| tests/privacy/perf.spec.ts:99:test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
2058| tests/privacy/perf.spec.ts:110:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2059| tests/privacy/perf.spec.ts:113:test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
2060| tests/privacy/perf.spec.ts:127:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2061| tests/privacy/storage.spec.ts:17:test('privacy: audit leaves browser storage empty', async ({ page }) => {
2062| tests/privacy/storage.spec.ts:20:  await uploadFixture(page, 'AA-01', ['prices', 'actions']);
2063| tests/privacy/storage.spec.ts:22:  await setProfile(page, fixtureProfile('AA-01'));
2064| tests/privacy/storage.spec.ts:23:  await runAudit(page);
2065| tests/privacy/storage.spec.ts:39:  expect(storage.databaseNames.filter((name) => /actionaudit/i.test(name))).toEqual([]);
2066| tests/privacy/storage.spec.ts:40:  expect(storage.databaseNames).toEqual([]);
2067| tests/privacy/storage.spec.ts:42:  expect(storage.cacheNames).toEqual([]);
2068| tests/privacy/storage.spec.ts:43:  expect(await page.context().cookies()).toEqual([]);
2069| tests/privacy/storage.spec.ts:51:    expect(workerCaches).toEqual([]);
2070| tests/privacy/storage.spec.ts:53:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2071| tests/privacy/storage.spec.ts:56:test('privacy: no storage/telemetry literals in src or dist', () => {
2072| tests/e2e/audit-flow.spec.ts:29:    expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
2073| tests/e2e/audit-flow.spec.ts:32:  test('flow 1: load AA-01 and see a CONSISTENT split finding', async ({ page }) => {
2074| tests/e2e/audit-flow.spec.ts:33:    await uploadFixture(page, 'AA-01', ['prices', 'actions']);
2075| tests/e2e/audit-flow.spec.ts:35:    await setProfile(page, fixtureProfile('AA-01'));
2076| tests/e2e/audit-flow.spec.ts:36:    await runAudit(page);
2077| tests/e2e/audit-flow.spec.ts:43:  test('flow 2: import all three CSV kinds (AA-07) and see a SESSION finding', async ({ page }) => {
2078| tests/e2e/audit-flow.spec.ts:44:    await uploadFixture(page, 'AA-07', ['prices', 'actions', 'intraday']);
2079| tests/e2e/audit-flow.spec.ts:46:    await setProfile(page, fixtureProfile('AA-07'));
2080| tests/e2e/audit-flow.spec.ts:47:    await runAudit(page);
2081| tests/e2e/audit-flow.spec.ts:51:    // AA-07 derivation: daily matches regular-only but not all-session.
2082| tests/e2e/audit-flow.spec.ts:56:  test('flow 3: change the declared profile (AA-05) and the conclusion changes', async ({ page }) => {
2083| tests/e2e/audit-flow.spec.ts:57:    await uploadFixture(page, 'AA-05', ['prices', 'actions']);
2084| tests/e2e/audit-flow.spec.ts:60:    await setProfile(page, fixtureProfile('AA-05'));
2085| tests/e2e/audit-flow.spec.ts:61:    await runAudit(page);
2086| tests/e2e/audit-flow.spec.ts:67:    await setProfile(page, { ...fixtureProfile('AA-05'), dividendsFieldSemantics: 'ORDINARY_ONLY' });
2087| tests/e2e/audit-flow.spec.ts:68:    await runAudit(page);
2088| tests/e2e/audit-flow.spec.ts:74:  test('flow 4: running the audit shows progress, then results replace it', async ({ page }) => {
2089| tests/e2e/audit-flow.spec.ts:104:  test('flow 5: clicking a finding shows supporting and counter evidence with file:row', async ({ page }) => {
2090| tests/e2e/audit-flow.spec.ts:105:    await uploadFixture(page, 'AA-01', ['prices', 'actions']);
2091| tests/e2e/audit-flow.spec.ts:107:    await setProfile(page, fixtureProfile('AA-01'));
2092| tests/e2e/audit-flow.spec.ts:108:    await runAudit(page);
2093| tests/e2e/audit-flow.spec.ts:120:  test('flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header', async ({ page }) => {
2094| tests/e2e/audit-flow.spec.ts:121:    const pricesPath = join(FIXTURES, 'AA-01', 'prices.csv');
2095| tests/e2e/audit-flow.spec.ts:124:    await uploadFixture(page, 'AA-01', ['prices', 'actions']);
2096| tests/e2e/audit-flow.spec.ts:126:    await setProfile(page, fixtureProfile('AA-01'));
2097| tests/e2e/audit-flow.spec.ts:127:    await runAudit(page);
2098| tests/e2e/audit-flow.spec.ts:156:    expect(csv.split('\r\n')[0]).toBe(
2099| tests/e2e/audit-flow.spec.ts:165:  test('flow 7: re-runs show the latest run only (stale requestId never wins)', async ({ page }) => {
2100| tests/e2e/audit-flow.spec.ts:166:    await uploadFixture(page, 'AA-05', ['prices', 'actions']);
2101| tests/e2e/audit-flow.spec.ts:168:    await setProfile(page, fixtureProfile('AA-05'));
2102| tests/e2e/audit-flow.spec.ts:169:    await runAudit(page);
2103| tests/e2e/audit-flow.spec.ts:175:    await setProfile(page, { ...fixtureProfile('AA-05'), dividendsFieldSemantics: 'ORDINARY_ONLY' });
2104| tests/e2e/audit-flow.spec.ts:176:    await runAudit(page);
2105| tests/e2e/audit-flow.spec.ts:193:  test('flow 8: unknown session label shows INDETERMINATE (AA-08)', async ({ page }) => {
2106| tests/e2e/audit-flow.spec.ts:194:    await uploadFixture(page, 'AA-08', ['prices', 'actions', 'intraday']);
2107| tests/e2e/audit-flow.spec.ts:196:    await setProfile(page, fixtureProfile('AA-08'));
2108| tests/e2e/audit-flow.spec.ts:197:    await runAudit(page);
2109| tests/e2e/audit-flow.spec.ts:207:  test('flow 9: cancel during read, re-run with another profile — last run wins', async ({ page }) => {
2110| tests/e2e/audit-flow.spec.ts:211:    await page.getByTestId('file-actions').setInputFiles(join(FIXTURES, 'AA-05', 'actions.csv'));
2111| tests/e2e/audit-flow.spec.ts:214:    await setProfile(page, fixtureProfile('AA-05')); // UNKNOWN semantics -> INDETERMINATE
2112| tests/e2e/audit-flow.spec.ts:223:    await setProfile(page, { ...fixtureProfile('AA-05'), dividendsFieldSemantics: 'ORDINARY_ONLY' });
2113| tests/e2e/audit-flow.spec.ts:224:    await runAudit(page, 60_000);
2114| tests/e2e/audit-flow.spec.ts:234:  test('flow 10: import race — large then small file, manifest keeps both', async ({ page }) => {
2115| tests/e2e/audit-flow.spec.ts:239:    await page.getByTestId('file-actions').setInputFiles(join(FIXTURES, 'AA-05', 'actions.csv'));
2116| tests/e2e/audit-flow.spec.ts:246:    await setProfile(page, fixtureProfile('AA-05'));
2117| tests/e2e/audit-flow.spec.ts:247:    await runAudit(page, 60_000);
2118| tests/e2e/audit-flow.spec.ts:255: * ~9,600 flat filler rows followed by the AA-05 price rows, so file
2119| tests/e2e/audit-flow.spec.ts:257: * AA-05 distribution finding.
2120| 41:const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
2121| 42:const TIMESTAMP_PATTERN = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:\d{2})?$/;
2122| 353:function isBlank(cells: string[]): boolean {
2123| 393:    if (isBlank(cells)) continue;
2124| 444:    return value !== undefined && DATE_PATTERN.test(value) ? value : undefined;
2125| 463:    if (quoteError === undefined && isBlank(cells)) continue;
2126| 554:    if (DATE_PATTERN.test(value)) {
2127| 585:    const match = TIMESTAMP_PATTERN.exec(value);
2128| 587:      this.error('TIMESTAMP_MISSING_OFFSET', `Timestamp ${describeValue(value)} requires a UTC offset.`, 'timestamp');
2129| 589:      this.error('INVALID_TIMESTAMP', `Timestamp ${describeValue(value)} is invalid.`, 'timestamp');
2130| 665:      code: 'INVALID_UTF8', severity: 'ERROR', file: fileName,
2131| 90:  const observed = hypothesis.firstObservedDate !== hypothesis.eventDate
2132| 95:    + `${hypothesis.eventDate}${observed}; the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
2133| 121:    + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
2134| 156:      eventDate: hypothesis.eventDate,
2135| 186:      eventDate: check.exDate,
2136| 216:      eventDate: hypothesis.eventDate,
2137| 269:    eventDate: check.exDate,
2138| 324:      eventDate: check.sessionDate,
2139| 350:  eventDate?: string;
2140| 353:function lookupIssueRow(
2141| 355:): { symbol: string; eventDate: string } | undefined {
2142| 357:  if (price !== undefined) return { symbol: price.symbol, eventDate: price.date };
2143| 359:  if (action !== undefined) return { symbol: action.symbol, eventDate: action.exDate };
2144| 361:  if (bar !== undefined) return { symbol: bar.symbol, eventDate: bar.sessionDate };
2145| 374:    const located = lookupIssueRow(input, issue.file, issue.row);
2146| 379:      eventDate: located?.eventDate,
2147| 457:    const where = anchor.eventDate !== undefined ? ` on ${anchor.eventDate}` : '';
2148| 464:      eventDate: anchor.eventDate,
2149| 16:  if (value.e > 30 || value.e < -30) return value.toExponential();
2150| 14:// (React's internal `cacheSignal`) do not false-positive on `caches`.
2151| 21:  { label: 'fetch(', pattern: /\bfetch\s*\(/i },
2152| 25:  { label: 'document.cookie', pattern: /\bdocument\.cookie\b/i },
2153| 26:  { label: 'caches', pattern: /\bcaches\b/i },
2154|                   {finding.code ? ` · ${finding.code}` : ''}
2155|                   {finding.symbol ? ` · ${finding.symbol}` : ''}
2156|                   {finding.eventDate ? ` · ${finding.eventDate}` : ''}
2157|                 </span>
2158|               </span>
2159|               <span className="finding-hypothesis">{finding.hypothesis}</span>
2160|             </button>
2161|           ))}
2162|           {!expanded && visible.length > rendered.length ? (
2163|             <button
2164|               type="button"
2165|               className="btn btn-secondary"
2166|               data-testid="show-all-findings"
2167|               onClick={() => setExpanded(true)}
2168|             >
2169|               Show all {visible.length} findings
2170|             </button>
2171|           ) : null}
2172|       </div>
2173|     </section>
2174|   );
2175| }
2176|     actions.sort(key=lambda row: row["ex_date"])
2177|     splits, cumulative_price, cumulative_volume, window, windows, cumulative_by_symbol = (
2178|         describe_splits(actions, prices_by_symbol)
2179|     )
2180|     intraday_rows = read_csv(fixture_dir / "intraday.csv", optional=True)
2181|     return {
2182|         "fixture": fixture_dir.name,
2183|         "splits": splits,
2184|         "cumulativePriceFactor": decimal_text(cumulative_price),
2185|         "cumulativeVolumeFactor": decimal_text(cumulative_volume),
2186|         "cumulativeBySymbol": cumulative_by_symbol,
2187|         "splitWindow": window,
2188|         "splitWindows": windows,
2189|         "jump": None if splits else describe_jump(prices_by_symbol),
2190|         "distributions": describe_distributions(actions, prices_by_symbol),
2191|         "sessions": describe_sessions(intraday_rows, daily_rows),
2192|     }
2193| 
2194| 
2195| if __name__ == "__main__":
2196|     if len(sys.argv) != 2:
2197|         sys.exit("Usage: python3 oracle/reference_math.py <fixture_dir>")
2198|     print(json.dumps(audit(Path(sys.argv[1])), indent=2, sort_keys=False))
2199| 
2200| exec
2201| /bin/bash -lc "grep -nE 'it\\(|it.each|AA-0|expectedStatus|toEqual|CONFIRMED|byte' tests/unit/audit.test.ts; grep expectedStatus tests/fixtures/*/fixture.json; grep -n 'it(' tests/unit/{distribution-audit,session-audit,split-audit,oracle-parity}.test.ts|grep -Ei 'include|unknown|candidate|market|cumul|median|oracle|negative'; sed -n '133,215p;418,441p' src/core/evidence.ts; sed -n '565,595p' src/io/csv.ts; sed -n '110,125p;171,199p' src/worker/audit.worker.ts; sed -n '102,142p' src/ui/ImportWizard.tsx; sed -n '109,130p;147,163p' src/ui/App.tsx; sed -n '145,164p' src/io/export.ts; grep -nE 'manifest|SPLIT' tests/privacy/perf.spec.ts; grep -nE 'CANDIDATE|TolerancePct' src/core/types.ts; sed -n '475,500p' src/core/distribution-audit.ts; grep -nE 'it\\(' tests/unit/*test.ts|grep -E 'symbol.*cumul|median.*jump|byte-identical|jump.*median|cumulative.*symbol'" in /home/hatch/workspace/p048-establishment-r2
2202|  succeeded in 58ms:
2203| 18:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
2204| 28:  expectedStatus: string;
2205| 32:    expectedStatus: string;
2206| 63:    expectedStatus: fixture.expectedStatus,
2207| 69:  return runAudit(input, { ...config, ...configOverride }, issues, { createdAt: CREATED_AT });
2208| 74:// assertion let an extra erroneous CONFIRMED finding pass unnoticed.
2209| 76:  'AA-01': ['SPLIT:CONSISTENT'],
2210| 77:  'AA-02': ['SPLIT:CONSISTENT'],
2211| 78:  'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
2212| 79:  'AA-04': ['DISTRIBUTION:CONSISTENT'],
2213| 80:  'AA-05': ['DISTRIBUTION:INDETERMINATE'],
2214| 81:  'AA-06': ['DISTRIBUTION:INDETERMINATE'],
2215| 82:  'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
2216| 83:  'AA-08': ['SESSION:INDETERMINATE'],
2217| 87:  it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
2218| 88:    const { expectedStatus } = await loadAuditFixture(id);
2219| 91:    expect(validateAuditReportShape(report)).toEqual([]);
2220| 115:    expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
2221| 117:    // no fixture expects a CONFIRMED finding: erroneous CONFIRMED count 0.
2222| 118:    expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
2223| 120:      .filter((entry) => entry.endsWith(':CONFIRMED_INCONSISTENCY')).length;
2224| 122:      report.findings.filter((finding) => finding.status === 'CONFIRMED_INCONSISTENCY'),
2225| 126:    expect(ids).toEqual(ids.map((_, index) => `F-${String(index + 1).padStart(4, '0')}`));
2226| 129:  it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
2227| 130:    const report = await runFixture('AA-03');
2228| 133:    expect(splits.some((finding) => finding.status === 'CONFIRMED_INCONSISTENCY')).toBe(false);
2229| 137:  it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
2230| 138:    const report = await runFixture('AA-06');
2231| 144:  it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
2232| 145:    const report = await runFixture('AA-08');
2233| 151:  it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
2234| 152:    const report = await runFixture('AA-01');
2235| 160:  it('a recorded split with no price jump yields exactly one CONFIRMED split finding', async () => {
2236| 187:    const { config } = await loadAuditFixture('AA-01');
2237| 188:    const report = runAudit(input, config, [], { createdAt: CREATED_AT });
2238| 191:    expect(splits[0]?.status).toBe('CONFIRMED_INCONSISTENCY');
2239| 193:    expect(validateAuditReportShape(report)).toEqual([]);
2240| 198:  it('serializes byte-identically for identical input, config, and createdAt', async () => {
2241| 199:    const first = serializeReport(await runFixture('AA-05'));
2242| 200:    const second = serializeReport(await runFixture('AA-05'));
2243| 204:  it('changing createdAt changes only the created_at line', async () => {
2244| 205:    const { input, config, issues } = await loadAuditFixture('AA-05');
2245| 206:    const a = serializeReport(runAudit(input, config, issues, { createdAt: CREATED_AT })).split('\n');
2246| 208:      runAudit(input, config, issues, { createdAt: '2026-12-14T02:00:00.000Z' }),
2247| 209:    ).split('\n');
2248| 216:  it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
2249| 217:    const report = await runFixture('AA-01', { priceBasis: 'UNKNOWN' });
2250| 224:  it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
2251| 225:    const report = await runFixture('AA-04', { adjCloseSemantics: 'UNKNOWN' });
2252| 233:  it('maps ERROR and WARNING issues to findings anchored on real rows', async () => {
2253| 234:    const { input, config } = await loadAuditFixture('AA-01');
2254| 251:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
2255| 256:    expect(error?.status).toBe('CONFIRMED_INCONSISTENCY');
2256| 259:    expect(error?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 4 }]);
2257| 266:    expect(warning?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 1 }]);
2258| 269:    expect(validateAuditReportShape(report)).toEqual([]);
2259| 273:  it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
2260| 274:    const { input, config } = await loadAuditFixture('AA-01');
2261| 278:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
2262| 281:    expect(validations[0]?.supportingEvidence[0]?.rowRefs).toEqual([{ file: 'prices.csv', row: 1 }]);
2263| 282:    expect(validateAuditReportShape(report)).toEqual([]);
2264| 285:  it('severity mapping follows the four-state rule with the validation WARNING exception', () => {
2265| 286:    expect(severityForStatus('CONFIRMED_INCONSISTENCY')).toBe('HIGH');
2266| tests/fixtures/AA-01/fixture.json:  "expectedStatus": "CONSISTENT",
2267| tests/fixtures/AA-02/fixture.json:  "expectedStatus": "CONSISTENT",
2268| tests/fixtures/AA-03/fixture.json:  "expectedStatus": "SUSPECTED_ANOMALY",
2269| tests/fixtures/AA-04/fixture.json:  "expectedStatus": "CONSISTENT",
2270| tests/fixtures/AA-05/fixture.json:  "expectedStatus": "INDETERMINATE",
2271| tests/fixtures/AA-06/fixture.json:  "expectedStatus": "INDETERMINATE",
2272| tests/fixtures/AA-07/fixture.json:  "expectedStatus": "SUSPECTED_ANOMALY",
2273| tests/fixtures/AA-08/fixture.json:  "expectedStatus": "INDETERMINATE",
2274| tests/unit/distribution-audit.test.ts:57:  it('AA-04: ordinary dividend matches the oracle and is CONSISTENT', () => {
2275| tests/unit/distribution-audit.test.ts:83:  it('AA-05: capital-gain ambiguity stays INDETERMINATE under UNKNOWN semantics', () => {
2276| tests/unit/distribution-audit.test.ts:174:  it('treats a zero capital gain as ordinary equals total under INCLUDES_CAPITAL_GAINS', () => {
2277| tests/unit/distribution-audit.test.ts:224:  it('field-style records are CONSISTENT under INCLUDES_CAPITAL_GAINS counted once (R-06)', () => {
2278| tests/unit/distribution-audit.test.ts:240:  it('AA-05 literal records contradict an INCLUDES_CAPITAL_GAINS declaration (R-06)', () => {
2279| tests/unit/distribution-audit.test.ts:253:  it('flags a double-counted capital gain under INCLUDES_CAPITAL_GAINS', () => {
2280| tests/unit/distribution-audit.test.ts:274:  it('AA-06: unknown distribution downgrades even when the counted interpretation matches', () => {
2281| tests/unit/distribution-audit.test.ts:284:  it('unknown semantics downgrade 100%: never CONSISTENT, never CONFIRMED', () => {
2282| tests/unit/distribution-audit.test.ts:386:  it('accumulates multipliers across ex-dates in line with the oracle', () => {
2283| tests/unit/session-audit.test.ts:141:  it('AA-08: an unknown session label blocks any verified conclusion', () => {
2284| tests/unit/split-audit.test.ts:85:  it('AA-01: clean 2:1 split is CONSISTENT and matches the oracle', () => {
2285| tests/unit/split-audit.test.ts:128:  it('UNKNOWN price basis reports observed ratios but never CONSISTENT', () => {
2286| tests/unit/split-audit.test.ts:139:  it('UNKNOWN volume basis never yields CONSISTENT even when price checks out', () => {
2287| tests/unit/split-audit.test.ts:150:  it('zero pre-split median volume downgrades to INDETERMINATE', () => {
2288| tests/unit/split-audit.test.ts:212:  it('matches oracle cumulative factors across multiple events', () => {
2289| tests/unit/split-audit.test.ts:276:  it('accumulates split factors per symbol in line with the oracle (R-18)', () => {
2290| tests/unit/split-audit.test.ts:316:  it('matches the oracle on a reverse split', () => {
2291| tests/unit/oracle-parity.test.ts:21:  it('ships exactly the eight frozen fixtures with hand-written expectations', () => {
2292| tests/unit/oracle-parity.test.ts:37:    it(`${id}: oracle output equals the hand-derived expected values`, () => {
2293| tests/unit/oracle-parity.test.ts:45:  it('is deterministic: repeated oracle runs are byte-identical', () => {
2294| tests/unit/oracle-parity.test.ts:75:  it('aggregates AA-07 sessions by timestamp order when intraday rows are shuffled', () => {
2295| tests/unit/oracle-parity.test.ts:79:    ).trim().split('\n');
2296| tests/unit/oracle-parity.test.ts:87:  it('orders bars by actual instant across differing UTC offsets', () => {
2297| tests/unit/oracle-parity.test.ts:91:    ).trim().split('\n');
2298| tests/unit/oracle-parity.test.ts:103:  it('keeps file order for bars sharing the same instant', () => {
2299| tests/unit/oracle-parity.test.ts:119:  it('orders sub-millisecond bars by instant in TS and oracle alike (R-10)', () => {
2300| tests/unit/oracle-parity.test.ts:145:  it('never confirms a split without an action record (AA-03 guard)', () => {
2301|  * conclusion (the matching event check is not repeated), event checks with
2302|  * no anchoring hypothesis stand alone, and record-less hypotheses are
2303|  * capped by their T006 conclusion.
2304|  */
2305| export function splitFindingDrafts(
2306|   hypotheses: readonly SplitHypothesis[],
2307|   checks: readonly SplitEventCheck[],
2308| ): FindingDraft[] {
2309|   const drafts: FindingDraft[] = [];
2310|   const anchoredRefs = new Set<string>();
2311| 
2312|   for (const hypothesis of hypotheses) {
2313|     if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
2314|     const key = refKey(hypothesis.actionRef);
2315|     if (anchoredRefs.has(key)) continue;
2316|     anchoredRefs.add(key);
2317|     const fallbackRefs = [hypothesis.actionRef];
2318|     drafts.push({
2319|       category: 'SPLIT',
2320|       code: splitCode(hypothesis.conclusion),
2321|       status: hypothesis.conclusion,
2322|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
2323|       symbol: hypothesis.symbol,
2324|       eventDate: hypothesis.eventDate,
2325|       hypothesis: splitRecordHypothesisText(hypothesis),
2326|       supportingEvidence: ensureEvidence(
2327|         hypothesis.supportingEvidence, fallbackRefs,
2328|         'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
2329|       ),
2330|       counterEvidence: ensureEvidence(
2331|         hypothesis.counterEvidence, fallbackRefs,
2332|         'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
2333|       ),
2334|       alternatives: ensureStrings(
2335|         hypothesis.alternatives,
2336|         'Market price movement during the window can affect the median ratios.',
````

