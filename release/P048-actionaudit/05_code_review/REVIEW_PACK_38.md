## evidence/review/astra_output_round5_attempt1_partial.txt (part 2/3)
SHA-256: e8dd3a602c8ba96bdf2db22bec3faea2a2651ca9136c5d2e651c6578713d2d62
Bytes: 227195
Lines: 3398
Part: 2/3, lines 538-2189

````text
0538| | repro-r4 Q25（rowCount 对账） | `dataRowCount == rows + droppedRows`（拒绝文件）→ 封顶契约：100005 行输入仍 `dataRowCount == maxPriceRows+1`，对账式含 encountered-unprocessed 项，消息含 counting stopped | 裁定 6 新契约替代旧「恒对账」表述 |
0539| | repro-r4 Q6 弱断言 | `every(status !== CONSISTENT)` → 精确 `['INDETERMINATE']` + 被删行 RowRef 引用 | R4 §6 门禁补强建议（改强非改弱） |
0540| 
0541| 既有单测其余 301 项无一改写即全过。
0542| 
0543| ## 5. 与裁定的偏离与实现细化
0544| 
0545| 1. **Q11/Q13 改写范围**：派工简报点名改写 F:80 与 Q10；Q11/Q13 编码同一偏离①（未终止首行前缀可靠性），在 K-01 新契约下原期望（他 symbol CONSISTENT、Y 检查由猜测归属合成）与裁定直接冲突，按「既有单测与裁定冲突时按裁定改写」一并改写，理由逐项记于 §4 与测试内注释。改写方向均为更保守（降级面扩大），无断言弱化。
0546| 2. **K-02/K-03 五档的档位①与③落点**：档位①（可用记录存在）由有记录假设/非合成分配组既有证据承载；档位③（文件整体不可用）在分配侧无检查可承载（actions 不可用时无分配组生成），由拆股假设 unavailable 档 + K-04 limitations 承载。合成分配组只可能出现在可用文件内（被删行来自可用文件），故其档位集合为 ②/⑤ 及混合。
0547| 3. **K-07 已遇计数覆盖面**：裁定字面为「整文件限额拒绝」封顶计数；实现将已遇计数统一到全部整文件拒绝路径（MULTI_LAYER_HEADER、表头结构拒绝、表头 tokenizer 错误含表头引号吞并行），预 tokenize 拒绝（FILE_TOO_LARGE/INVALID_UTF8/EMPTY_FILE）已遇为 0。三种拒绝路径口径由此统一，对账式恒成立。
0548| 4. **K-05 单一确定性集合措辞不变**：分组措辞仅在混合集合时展开行号列表；全确定/全可能集合保持 fix-3 原措辞字符串，既有措辞断言（Q1/Q5/Q8）无一改写。
0549| 5. **e2e 证据噪声隔离**：fix4-2/fix4-3 门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试与门禁日志。
0550| 
0551| ## 6. 最终门禁
0552| baseline-browser-mapping
0553| browserslist
0554| esbuild
0555| jsesc
0556| json5
0557| nanoid
0558| parser
0559| playwright
0560| playwright-core
0561| rollup
0562| semver
0563| tsc
0564| tsserver
0565| update-browserslist-db
0566| vite
0567| vitest
0568| why-is-node-running
0569| 
0570| exec
0571| /bin/bash -lc "grep -E 'Error|FAIL ' /tmp/r5log|sort -u|head -15; grep -n ' it(' tests/unit/fix4-regressions.test.ts; sed -n '56,94p' tests/unit/fix4-regressions.test.ts; nl -ba src/io/csv.ts|sed -n '560,605p'; grep -nE 'recordExistence|amountsUnknown|reliableActionType|counting stopped|TOO_MANY|may fall|falls |usable records only' src/core/*.ts; ls tests; ls evidence" in /home/hatch/workspace/p048-establishment-r5
0572|  succeeded in 0ms:
0573|  FAIL  tests/unit/distribution-audit.test.ts > distribution downgrades and grouping (T007) > accumulates multipliers across ex-dates in line with the oracle
0574|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-01: oracle output equals the hand-derived expected values
0575|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-02: oracle output equals the hand-derived expected values
0576|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-03: oracle output equals the hand-derived expected values
0577|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-04: oracle output equals the hand-derived expected values
0578|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-05: oracle output equals the hand-derived expected values
0579|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-06: oracle output equals the hand-derived expected values
0580|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-07: oracle output equals the hand-derived expected values
0581|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-08: oracle output equals the hand-derived expected values
0582|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS
0583|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle
0584|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 missing-amount chain break and AdjClose-independent theory chain agree
0585|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 same-day multi-split: oracle accumulates both factors without crashing
0586|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > aggregates AA-07 sessions by timestamp order when intraday rows are shuffled
0587|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > is deterministic: repeated oracle runs are byte-identical
0588| 57:  it('an unterminated quote in the last column keeps prefix reliability', () => {
0589| 72:  it('an extra cell before a last-column quote still defeats alignment', () => {
0590| 86:  it('last-column quote attribution stays scoped to its own symbol', async () => {
0591| 116:  it('a dropped split record is stated as provided-but-dropped with its row', async () => {
0592| 129:  it('an unattributable split row leaves existence undetermined', async () => {
0593| 140:  it('a clean usable actions file still supports the definite no-record claim', async () => {
0594| 149:  it('a type-unreliable sole action row presents amounts as unknown, never zero aggregates', async () => {
0595| 164:  it('a reliably cash-typed dropped row keeps the cash identity but unknown amounts', async () => {
0596| 184:  it('split window evidence states certain and possible rows separately', async () => {
0597| 220:  it('session evidence states certain and possible rows separately', async () => {
0598| 246:  it('a mistyped action_type downgrades as unknown type, never as known cash', async () => {
0599| 270:  it('a limit-rejected actions file is stated as unavailable, apart from parse errors', async () => {
0600| 291:  it('a validation symbol-limit rejection names its file in limitations', async () => {
0601| 305:  it('ordinary parse errors in a usable file keep the incomplete-parsing limitation', async () => {
0602| 322:  it('a multi-layer header rejection reports encountered records as unprocessed', () => {
0603| 334:  it('a header tokenizer error still counts encountered data records', () => {
0604| describe('fix4-1 K-01 alignment provability', () => {
0605|   it('an unterminated quote in the last column keeps prefix reliability', () => {
0606|     // 8 fields against the 8-column header; the quote opens in the
0607|     // last column, so symbol/date alignment is provable.
0608|     const result = parsePricesCsv(
0609|       [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,"2'].join('\n'), 'prices:prices.csv',
0610|     );
0611|     expect(result.droppedRows).toHaveLength(1);
0612|     const dropped = result.droppedRows[0]!;
0613|     expect(dropped.code).toBe('PARSE_UNTERMINATED_QUOTE');
0614|     expect(dropped.reliableSymbol).toBe(true);
0615|     expect(dropped.reliableDate).toBe(true);
0616|     expect(dropped.symbol).toBe('X');
0617|     expect(dropped.date).toBe('2026-03-10');
0618|   });
0619| 
0620|   it('an extra cell before a last-column quote still defeats alignment', () => {
0621|     // 9 fields against the 8-column header: the count proof fails
0622|     // even though the quote itself sits in the final field.
0623|     const result = parsePricesCsv(
0624|       [PRICE_HEADER, 'Y,X,2026-03-10,50,50,50,50,50,"2'].join('\n'), 'prices:prices.csv',
0625|     );
0626|     expect(result.droppedRows).toHaveLength(1);
0627|     const dropped = result.droppedRows[0]!;
0628|     expect(dropped.reliableSymbol).toBe(false);
0629|     expect(dropped.reliableDate).toBe(false);
0630|     expect(dropped.symbol).toBeUndefined();
0631|     expect(dropped.date).toBeUndefined();
0632|   });
0633| 
0634|   it('last-column quote attribution stays scoped to its own symbol', async () => {
0635|     const prices = [PRICE_HEADER];
0636|     for (const s of ['X', 'Y']) {
0637|       prices.push(
0638|         `${s},2026-03-09,100,100,100,100,100,1`,
0639|         `${s},2026-03-10,50,50,50,50,50,2`,
0640|       );
0641|     }
0642|     const report = await runWorker('fix4-lastcol', [
0643|    560	    // column, and the count proof works exactly as for an ordinary
0644|    561	    // record). Fix-3 exempted unterminated records from the count
0645|    562	    // check, but an extra cell written before the quote shifts every
0646|    563	    // later field while the count stays unprovable — including the
0647|    564	    // early-quote case (fieldCount < header, R4 variant F), where
0648|    565	    // shifted values can still look plausible. When alignment is
0649|    566	    // unprovable, that field and every field after it are unreliable
0650|    567	    // attribution; since the count condition is record-wide, an
0651|    568	    // unprovable count makes every attribution field unreliable.
0652|    569	    const fieldCount = detail?.tokenized?.fieldCount ?? cells.length;
0653|    570	    const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
0654|    571	    const fieldClean = (field: string): boolean => {
0655|    572	      if (!alignmentProvable) return false;
0656|    573	      const tokenized = detail?.tokenized;
0657|    574	      if (tokenized === undefined) return true;
0658|    575	      const columnIndex = columns.get(field);
0659|    576	      if (columnIndex === undefined) return true;
0660|    577	      if (tokenized.unterminatedFieldIndex !== undefined
0661|    578	        && columnIndex >= tokenized.unterminatedFieldIndex) return false;
0662|    579	      return !tokenized.errors.some((entry) => entry.fieldIndex === columnIndex);
0663|    580	    };
0664|    581	    // Fix-2 N-02: the default symbol fills attribution only when no
0665|    582	    // symbol column is mapped (the same condition under which the formal
0666|    583	    // parser would use it). A mapped-but-empty symbol cell is
0667|    584	    // unattributable, never silently the default symbol's row.
0668|    585	    let symbol: string | undefined;
0669|    586	    let reliableSymbol = false;
0670|    587	    if (columns.has('symbol')) {
0671|    588	      const value = rawValue(cells, 'symbol');
0672|    589	      reliableSymbol = fieldClean('symbol') && value !== undefined;
0673|    590	      symbol = reliableSymbol ? value : undefined;
0674|    591	    } else if (alignmentProvable && options.defaultSymbol?.trim()) {
0675|    592	      symbol = options.defaultSymbol;
0676|    593	      reliableSymbol = true;
0677|    594	    }
0678|    595	    const dateField = schema.role === 'prices' ? 'date'
0679|    596	      : schema.role === 'intraday' ? 'session_date' : 'ex_date';
0680|    597	    const dateValue = rawDate(cells, dateField);
0681|    598	    const reliableDate = fieldClean(dateField) && dateValue !== undefined;
0682|    599	    const actionTypeValue = schema.role === 'actions'
0683|    600	      ? rawValue(cells, 'action_type')?.toLowerCase()
0684|    601	      : undefined;
0685|    602	    // Fix-4 K-06: action_type reliability uses the field's formal
0686|    603	    // validation (membership in ACTION_TYPES), the same standard as
0687|    604	    // calendar validity for dates. An enum-invalid value such as
0688|    605	    // "mistyped" is unreliable attribution, never a known type.
0689| src/core/audit.ts:126:      + (code === 'TOO_MANY_ROWS'
0690| src/core/distribution-audit.ts:61:  /** mObserved with in-interval split factors stripped (R-02); equals mObserved when no split falls in the interval. */
0691| src/core/distribution-audit.ts:78:  amountsUnknown: boolean;
0692| src/core/distribution-audit.ts:357: * K-05: certain attribution "falls in the interval"; coverage
0693| src/core/distribution-audit.ts:358: * resting on an unreliable field "may fall in the interval
0694| src/core/distribution-audit.ts:365:    'falls in the interval',
0695| src/core/distribution-audit.ts:366:    'may fall in the interval (attribution unknown)',
0696| src/core/distribution-audit.ts:455:  // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
0697| src/core/distribution-audit.ts:512:    entry.reliableActionType && entry.actionType !== undefined
0698| src/core/distribution-audit.ts:514:  const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
0699| src/core/distribution-audit.ts:515:  const amountsUnknown = actions.length === 0;
0700| src/core/distribution-audit.ts:528:    observed: amountsUnknown
0701| src/core/distribution-audit.ts:535:        + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
0702| src/core/distribution-audit.ts:537:    explanation: amountsUnknown
0703| src/core/distribution-audit.ts:811:    amountsUnknown,
0704| src/core/distribution-audit.ts:870:    entry.reliableActionType && entry.actionType !== undefined
0705| src/core/distribution-audit.ts:925:  // Fix-2 N-13: a dropped split record whose ex-date falls in
0706| src/core/evidence.ts:123:  const recordNote = hypothesis.recordExistence === 'dropped'
0707| src/core/evidence.ts:125:    : hypothesis.recordExistence === 'unknown'
0708| src/core/evidence.ts:269:  const amounts = check.amountsUnknown
0709| src/core/evidence.ts:471:  'TOO_MANY_ROWS',
0710| src/core/evidence.ts:472:  'TOO_MANY_SYMBOLS',
0711| src/core/split-audit.ts:251:    if (entry.reliableActionType && entry.actionType !== undefined
0712| src/core/split-audit.ts:277:    'may fall in the judged window (attribution unknown)',
0713| src/core/split-audit.ts:326:      : `The median ${label} ratio falls outside tolerance for the declared ${side.basis} basis.`,
0714| src/core/split-audit.ts:569:  recordExistence: 'usable' | 'dropped' | 'unavailable' | 'absent' | 'unknown';
0715| src/core/split-audit.ts:711:    recordExistence: 'usable',
0716| src/core/split-audit.ts:821:    certain && entry.reliableActionType && entry.actionType !== undefined
0717| src/core/split-audit.ts:823:  const recordExistence: SplitHypothesis['recordExistence'] =
0718| src/core/split-audit.ts:835:  const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
0719| src/core/split-audit.ts:845:    : recordExistence === 'unknown'
0720| src/core/split-audit.ts:868:    recordExistence === 'dropped'
0721| src/core/split-audit.ts:871:      : recordExistence === 'unknown'
0722| src/core/split-audit.ts:946:    recordExistence,
0723| src/core/types.ts:201:   * TOO_MANY_ROWS, header structure errors, ...). Checks depending on
0724| src/core/types.ts:250:  /** Lowercased action_type, present only when reliableActionType is true. */
0725| src/core/types.ts:261:  reliableActionType: boolean;
0726| src/core/types.ts:286: * (fix-3 ruling 5): certain coverage "falls in" the scope, possible
0727| src/core/types.ts:287: * coverage "may fall in" it.
0728| src/core/validate.ts:43:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} price rows. The limit is ${LIMITS.maxPriceRows}.`);
0729| src/core/validate.ts:48:    return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
0730| src/core/validate.ts:105:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} action rows. The limit is ${LIMITS.maxActionRows}.`);
0731| src/core/validate.ts:161:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} intraday rows. The limit is ${LIMITS.maxIntradayRows}.`);
0732| e2e
0733| fixtures
0734| integration
0735| privacy
0736| unit
0737| environment
0738| export_samples
0739| hashes
0740| release
0741| review
0742| screenshots
0743| test_logs
0744| 
0745| exec
0746| /bin/bash -lc "grep 'Error' /tmp/r5log|head -4; sed -n '86,130p' tests/unit/fix4-regressions.test.ts; nl -ba src/io/csv.ts|sed -n '560,599p'; sed -n '810,859p' src/core/split-audit.ts; grep -nE 'reliable|fileName|rowCount' src/worker/audit.worker.ts; ls tests/integration; grep -nE 'AA-|determin|order' tests/unit/audit.test.ts; grep -n 'K-01\\|K-02\\|K-03' tests/unit/repro-r4-astra.test.ts" in /home/hatch/workspace/p048-establishment-r5
0747|  succeeded in 0ms:
0748| Error: spawnSync python3 EPERM
0749| Error: spawnSync python3 EPERM
0750| Error: spawnSync python3 EPERM
0751| Error: spawnSync python3 EPERM
0752|   it('last-column quote attribution stays scoped to its own symbol', async () => {
0753|     const prices = [PRICE_HEADER];
0754|     for (const s of ['X', 'Y']) {
0755|       prices.push(
0756|         `${s},2026-03-09,100,100,100,100,100,1`,
0757|         `${s},2026-03-10,50,50,50,50,50,2`,
0758|       );
0759|     }
0760|     const report = await runWorker('fix4-lastcol', [
0761|       {
0762|         role: 'prices', fileName: 'prices.csv',
0763|         text: [...prices, 'X,2026-03-10,50,50,50,50,50,"2'].join('\n'),
0764|       },
0765|       {
0766|         role: 'actions', fileName: 'actions.csv',
0767|         text: [ACTION_HEADER,
0768|           'X,2026-03-10,stock_split,,2,1',
0769|           'Y,2026-03-10,stock_split,,2,1'].join('\n'),
0770|       },
0771|     ]);
0772|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0773|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
0774|   });
0775| });
0776| 
0777| describe('fix4-2 K-02/K-03 five-tier record existence', () => {
0778|   const jumpPrices = [PRICE_HEADER,
0779|     'X,2026-03-09,100,100,100,100,100,1',
0780|     'X,2026-03-10,50,50,50,50,50,2'].join('\n');
0781| 
0782|   it('a dropped split record is stated as provided-but-dropped with its row', async () => {
0783|     const report = await runWorker('fix4-k02-dropped', [
0784|       { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
0785|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n') },
0786|     ]);
0787|     const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
0788|     const text = JSON.stringify(hypothesis);
0789|     expect(text).toContain('split action record provided but dropped');
0790|     expect(text).toContain('INVALID_SPLIT_RATIO at row 2');
0791|     expect(hypothesis.hypothesis).toContain('provided but dropped');
0792|     expect(hypothesis.status).toBe('SUSPECTED_ANOMALY');
0793|   });
0794| 
0795|   it('an unattributable split row leaves existence undetermined', async () => {
0796|     const report = await runWorker('fix4-k02-unknown', [
0797|    560	    // column, and the count proof works exactly as for an ordinary
0798|    561	    // record). Fix-3 exempted unterminated records from the count
0799|    562	    // check, but an extra cell written before the quote shifts every
0800|    563	    // later field while the count stays unprovable — including the
0801|    564	    // early-quote case (fieldCount < header, R4 variant F), where
0802|    565	    // shifted values can still look plausible. When alignment is
0803|    566	    // unprovable, that field and every field after it are unreliable
0804|    567	    // attribution; since the count condition is record-wide, an
0805|    568	    // unprovable count makes every attribution field unreliable.
0806|    569	    const fieldCount = detail?.tokenized?.fieldCount ?? cells.length;
0807|    570	    const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
0808|    571	    const fieldClean = (field: string): boolean => {
0809|    572	      if (!alignmentProvable) return false;
0810|    573	      const tokenized = detail?.tokenized;
0811|    574	      if (tokenized === undefined) return true;
0812|    575	      const columnIndex = columns.get(field);
0813|    576	      if (columnIndex === undefined) return true;
0814|    577	      if (tokenized.unterminatedFieldIndex !== undefined
0815|    578	        && columnIndex >= tokenized.unterminatedFieldIndex) return false;
0816|    579	      return !tokenized.errors.some((entry) => entry.fieldIndex === columnIndex);
0817|    580	    };
0818|    581	    // Fix-2 N-02: the default symbol fills attribution only when no
0819|    582	    // symbol column is mapped (the same condition under which the formal
0820|    583	    // parser would use it). A mapped-but-empty symbol cell is
0821|    584	    // unattributable, never silently the default symbol's row.
0822|    585	    let symbol: string | undefined;
0823|    586	    let reliableSymbol = false;
0824|    587	    if (columns.has('symbol')) {
0825|    588	      const value = rawValue(cells, 'symbol');
0826|    589	      reliableSymbol = fieldClean('symbol') && value !== undefined;
0827|    590	      symbol = reliableSymbol ? value : undefined;
0828|    591	    } else if (alignmentProvable && options.defaultSymbol?.trim()) {
0829|    592	      symbol = options.defaultSymbol;
0830|    593	      reliableSymbol = true;
0831|    594	    }
0832|    595	    const dateField = schema.role === 'prices' ? 'date'
0833|    596	      : schema.role === 'intraday' ? 'session_date' : 'ex_date';
0834|    597	    const dateValue = rawDate(cells, dateField);
0835|    598	    const reliableDate = fieldClean(dateField) && dateValue !== undefined;
0836|    599	    const actionTypeValue = schema.role === 'actions'
0837|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0838| 
0839|   // Fix-4 K-02 five-tier record existence. Affecting action rows
0840|   // are already split-possible (reliably-cash rows are excluded by
0841|   // affectingDroppedRows). A certainly-attributed, reliably
0842|   // split-typed dropped row proves a record was provided but
0843|   // dropped; any other affecting action row leaves existence
0844|   // undetermined; only a clean usable file supports "no record".
0845|   const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
0846|   const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
0847|   const certainSplitDropped = droppedActionRows.filter(({ entry, certain }) =>
0848|     certain && entry.reliableActionType && entry.actionType !== undefined
0849|     && SPLIT_TYPES.has(entry.actionType));
0850|   const recordExistence: SplitHypothesis['recordExistence'] =
0851|     actionsUnavailableCode !== undefined ? 'unavailable'
0852|       : certainSplitDropped.length > 0 ? 'dropped'
0853|         : droppedActionRows.length > 0 ? 'unknown'
0854|           : 'absent';
0855|   const droppedSplitRefs = certainSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0856|   const droppedSplitText = certainSplitDropped
0857|     .map(({ entry }) => `${entry.code} at row ${entry.row}`).join('; ');
0858|   const unknownActionRefs = droppedActionRows.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0859|   const unknownActionText = droppedActionRows
0860|     .map(({ entry }) => `${entry.code} at row ${entry.row}`).join('; ');
0861| 
0862|   const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
0863|     ? {
0864|       formulaId: 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD',
0865|       observed: `split action record provided but dropped (${droppedSplitText})`,
0866|       rowRefs: droppedSplitRefs,
0867|       explanation:
0868|         'A corporate action record declares a split at this date, but it was dropped '
0869|         + 'during parsing or validation, so its declared ratio cannot be used and the '
0870|         + 'jump cannot be confirmed as a split.',
0871|     }
0872|     : recordExistence === 'unknown'
0873|       ? {
0874|         formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
0875|         observed: `split record existence undetermined (dropped action rows: ${unknownActionText})`,
0876|         rowRefs: unknownActionRefs,
0877|         explanation:
0878|           'Whether a corporate action record declares a split at this date cannot be '
0879|           + 'determined: dropped action row(s) whose attribution is unknown may include '
0880|           + 'a split record for this symbol, so the jump cannot be confirmed as a split.',
0881|       }
0882|       : {
0883|         formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
0884|         observed: actionsUnavailableCode !== undefined
0885|           ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
0886|           : 'no split action record',
0887| 68:      // fields are reliable by construction (fix-3 contract).
0888| 69:      reliableSymbol: true,
0889| 70:      reliableDate: true,
0890| 71:      reliableActionType: role === 'actions',
0891| 123:  // identity is always `${role}:${fileName}`. Roles are unique per
0892| 128:  // the manifest keeps the original fileName next to its role, and the
0893| 129:  // identity is recovered as `${role}:${fileName}`.
0894| 130:  const identityOf = (file: WorkerFilePayload): string => `${file.role}:${file.fileName}`;
0895| 145:    : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
0896| 154:    : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
0897| 187:  // Manifest entries keep the original file name; (role, fileName) is
0898| 190:    await buildManifestEntry('prices', pricesFile.fileName, new Uint8Array(pricesFile.bytes), pricesParsed.dataRowCount),
0899| 193:    manifest.push(await buildManifestEntry('actions', actionsFile.fileName, new Uint8Array(actionsFile.bytes), actionsParsed.dataRowCount));
0900| 196:    manifest.push(await buildManifestEntry('intraday', intradayFile.fileName, new Uint8Array(intradayFile.bytes), intradayParsed.dataRowCount));
0901| 18:const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
0902| 76:  'AA-01': ['SPLIT:CONSISTENT'],
0903| 77:  'AA-02': ['SPLIT:CONSISTENT'],
0904| 78:  'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
0905| 79:  'AA-04': ['DISTRIBUTION:CONSISTENT'],
0906| 80:  'AA-05': ['DISTRIBUTION:INDETERMINATE'],
0907| 81:  'AA-06': ['DISTRIBUTION:INDETERMINATE'],
0908| 82:  'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
0909| 83:  'AA-08': ['SESSION:INDETERMINATE'],
0910| 129:  it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
0911| 130:    const report = await runFixture('AA-03');
0912| 137:  it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
0913| 138:    const report = await runFixture('AA-06');
0914| 144:  it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
0915| 145:    const report = await runFixture('AA-08');
0916| 151:  it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
0917| 152:    const report = await runFixture('AA-01');
0918| 187:    const { config } = await loadAuditFixture('AA-01');
0919| 197:describe('runAudit determinism and unknown handling', () => {
0920| 199:    const first = serializeReport(await runFixture('AA-05'));
0921| 200:    const second = serializeReport(await runFixture('AA-05'));
0922| 205:    const { input, config, issues } = await loadAuditFixture('AA-05');
0923| 216:  it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
0924| 217:    const report = await runFixture('AA-01', { priceBasis: 'UNKNOWN' });
0925| 224:  it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
0926| 225:    const report = await runFixture('AA-04', { adjCloseSemantics: 'UNKNOWN' });
0927| 234:    const { input, config } = await loadAuditFixture('AA-01');
0928| 274:    const { input, config } = await loadAuditFixture('AA-01');
0929| 2:// K-01..K-06 (evidence/review/astra_final_round4.md). Assertions
0930| 82:describe('K-01 ragged + unterminated quote defeats per-field reliability', () => {
0931| 177:describe('K-02 dropped split record still described as nonexistent', () => {
0932| 210:describe('K-03 synthetic distribution group asserts cash identity for type-unreliable row', () => {
0933| 
0934| exec
0935| /bin/bash -lc 'PYTHONDONTWRITEBYTECODE=1 node_modules/.bin/vitest run --no-cache --configLoader runner --reporter=verbose > /tmp/r5full 2>&1; tail /tmp/r5full' in /home/hatch/workspace/p048-establishment-r5
0936| exec
0937| /bin/bash -lc "sed -n '573,600p' src/io/csv.ts; sed -n '816,868p' src/core/split-audit.ts; sed -n '510,551p;870,925p' src/core/distribution-audit.ts; sed -n '110,145p' src/core/audit.ts; grep -nE 'reliable|unavailable|file:' src/worker/audit.worker.ts; grep -n 'it(' tests/unit/repro-r4-astra.test.ts; grep -rnE 'min-of-3|250_000' tests scripts|head; grep -n 'rowCount' docs/*" in /home/hatch/workspace/p048-establishment-r5
0938|  succeeded in 220ms:
0939|       const tokenized = detail?.tokenized;
0940|       if (tokenized === undefined) return true;
0941|       const columnIndex = columns.get(field);
0942|       if (columnIndex === undefined) return true;
0943|       if (tokenized.unterminatedFieldIndex !== undefined
0944|         && columnIndex >= tokenized.unterminatedFieldIndex) return false;
0945|       return !tokenized.errors.some((entry) => entry.fieldIndex === columnIndex);
0946|     };
0947|     // Fix-2 N-02: the default symbol fills attribution only when no
0948|     // symbol column is mapped (the same condition under which the formal
0949|     // parser would use it). A mapped-but-empty symbol cell is
0950|     // unattributable, never silently the default symbol's row.
0951|     let symbol: string | undefined;
0952|     let reliableSymbol = false;
0953|     if (columns.has('symbol')) {
0954|       const value = rawValue(cells, 'symbol');
0955|       reliableSymbol = fieldClean('symbol') && value !== undefined;
0956|       symbol = reliableSymbol ? value : undefined;
0957|     } else if (alignmentProvable && options.defaultSymbol?.trim()) {
0958|       symbol = options.defaultSymbol;
0959|       reliableSymbol = true;
0960|     }
0961|     const dateField = schema.role === 'prices' ? 'date'
0962|       : schema.role === 'intraday' ? 'session_date' : 'ex_date';
0963|     const dateValue = rawDate(cells, dateField);
0964|     const reliableDate = fieldClean(dateField) && dateValue !== undefined;
0965|     const actionTypeValue = schema.role === 'actions'
0966|       ? rawValue(cells, 'action_type')?.toLowerCase()
0967|   // dropped; any other affecting action row leaves existence
0968|   // undetermined; only a clean usable file supports "no record".
0969|   const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
0970|   const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
0971|   const certainSplitDropped = droppedActionRows.filter(({ entry, certain }) =>
0972|     certain && entry.reliableActionType && entry.actionType !== undefined
0973|     && SPLIT_TYPES.has(entry.actionType));
0974|   const recordExistence: SplitHypothesis['recordExistence'] =
0975|     actionsUnavailableCode !== undefined ? 'unavailable'
0976|       : certainSplitDropped.length > 0 ? 'dropped'
0977|         : droppedActionRows.length > 0 ? 'unknown'
0978|           : 'absent';
0979|   const droppedSplitRefs = certainSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0980|   const droppedSplitText = certainSplitDropped
0981|     .map(({ entry }) => `${entry.code} at row ${entry.row}`).join('; ');
0982|   const unknownActionRefs = droppedActionRows.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0983|   const unknownActionText = droppedActionRows
0984|     .map(({ entry }) => `${entry.code} at row ${entry.row}`).join('; ');
0985| 
0986|   const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
0987|     ? {
0988|       formulaId: 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD',
0989|       observed: `split action record provided but dropped (${droppedSplitText})`,
0990|       rowRefs: droppedSplitRefs,
0991|       explanation:
0992|         'A corporate action record declares a split at this date, but it was dropped '
0993|         + 'during parsing or validation, so its declared ratio cannot be used and the '
0994|         + 'jump cannot be confirmed as a split.',
0995|     }
0996|     : recordExistence === 'unknown'
0997|       ? {
0998|         formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
0999|         observed: `split record existence undetermined (dropped action rows: ${unknownActionText})`,
1000|         rowRefs: unknownActionRefs,
1001|         explanation:
1002|           'Whether a corporate action record declares a split at this date cannot be '
1003|           + 'determined: dropped action row(s) whose attribution is unknown may include '
1004|           + 'a split record for this symbol, so the jump cannot be confirmed as a split.',
1005|       }
1006|       : {
1007|         formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
1008|         observed: actionsUnavailableCode !== undefined
1009|           ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
1010|           : 'no split action record',
1011|         rowRefs: windowRefs,
1012|         explanation: actionsUnavailableCode !== undefined
1013|           ? 'The actions file is unavailable, so no usable corporate action record can be '
1014|             + 'consulted for this date and the jump cannot be confirmed as a split.'
1015|           : 'No corporate action record declares a split at this date, so the jump '
1016|             + 'cannot be confirmed as a split.',
1017|       }];
1018|   const missingEvidence: string[] = [
1019|     recordExistence === 'dropped'
1020|   // enum-invalid types, K-06) prove nothing about cash identity.
1021|   const reliableCashDropped = droppedAffecting.filter(({ entry }) =>
1022|     entry.reliableActionType && entry.actionType !== undefined
1023|     && CASH_ACTION_TYPES.has(entry.actionType));
1024|   const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
1025|   const amountsUnknown = actions.length === 0;
1026|   const syntheticExplanation = reliableCashDropped.length > 0 && unknownTypeDropped.length === 0
1027|     ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
1028|       + 'the references cite the dropped records, whose amounts are unknown.'
1029|     : reliableCashDropped.length > 0
1030|       ? `Every usable cash distribution record for ${exDate} was dropped during parsing or `
1031|         + 'validation; additional dropped row(s) with unknown type may also involve a cash '
1032|         + 'distribution. All amounts are unknown.'
1033|       : `No usable cash distribution record is available for ${exDate}; the dropped action `
1034|         + 'row(s) cited have unknown type and may involve a cash distribution, so whether a '
1035|         + 'cash distribution record exists cannot be determined and any amount is unknown.';
1036|   const supportingEvidence: EvidenceItem[] = [{
1037|     formulaId: 'DIST.ACTION_RECORD',
1038|     observed: amountsUnknown
1039|       ? 'amounts unknown (no usable cash distribution record)'
1040|       : `cashDividend=${decimalToString(cashDividendAmount)}, `
1041|         + `ordinary=${decimalToString(ordinaryAmount)}, `
1042|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
1043|         + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
1044|         + `unknown=${decimalToString(unknownAmount)}`
1045|         + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
1046|     rowRefs: actionRefs,
1047|     explanation: amountsUnknown
1048|       ? syntheticExplanation
1049|       : (config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1050|         ? `Cash distribution records declare distributions on ${exDate}; same-day records are merged. `
1051|           + 'The cash_dividend records transcribe a Dividends field that already includes capital '
1052|           + 'gains, so the ordinary amount is derived by subtracting the capital-gain total.'
1053|         : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`)
1054|         + (dropped.length > 0
1055|           ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
1056|           : ''),
1057|   }];
1058|   if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
1059|     supportingEvidence.push({
1060|       formulaId: 'DIST.ADJ_FACTOR',
1061|       observed: decimalToString(mObserved),
1062|     entry.reliableActionType && entry.actionType !== undefined
1063|     && SPLIT_ACTION_TYPES.has(entry.actionType);
1064|   const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
1065|   const splitDropped = droppedActions.filter(isReliableSplit);
1066|   const droppedByKey = new Map<string, DroppedRow[]>();
1067|   const unattributable: DroppedRow[] = [];
1068|   for (const entry of cashDropped) {
1069|     if (entry.reliableSymbol && entry.symbol !== undefined
1070|       && entry.reliableDate && entry.exDate !== undefined) {
1071|       const key = `${entry.symbol}\u0000${entry.exDate}`;
1072|       const list = droppedByKey.get(key) ?? [];
1073|       list.push(entry);
1074|       droppedByKey.set(key, list);
1075|       if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
1076|         groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
1077|       }
1078|     } else {
1079|       unattributable.push(entry);
1080|     }
1081|   }
1082|   groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1083| 
1084|   /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
1085|   const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
1086|     (cluster.prevRow === undefined || date > cluster.prevRow.date)
1087|     && (cluster.exRow === undefined || date <= cluster.exRow.date);
1088| 
1089|   // Fix-2 N-01: members of one observation interval share one observed
1090|   // multiplier, so they share the dropped-row facts of the whole
1091|   // interval: the cluster's cash-dropped set is the union over its
1092|   // ex-dates (certain attribution) plus unattributable rows scoped by
1093|   // whichever fields are reliable, passed to every member check.
1094|   const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1095|     const symbol = cluster.groups[0]!.symbol;
1096|     const union: AffectingDroppedRow[] = [];
1097|     const seen = new Set<string>();
1098|     const add = (entry: DroppedRow, certain: boolean) => {
1099|       const key = `${entry.file}\u0000${entry.row}`;
1100|       if (seen.has(key)) return;
1101|       seen.add(key);
1102|       union.push({ entry, certain });
1103|     };
1104|     for (const group of cluster.groups) {
1105|       for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
1106|         add(entry, true);
1107|       }
1108|     }
1109|     for (const entry of unattributable) {
1110|       if (droppedSymbolExcluded(entry, symbol)) continue;
1111|       if (entry.reliableDate && entry.exDate !== undefined
1112|         && !cashDateInInterval(cluster, entry.exDate)) continue;
1113|       add(entry, false);
1114|     }
1115|     return union;
1116|   };
1117|   // Fix-2 N-13: a dropped split record whose ex-date falls in
1118|   const identityOf = (role: InputManifestEntry['role']): string => {
1119|     const entry = manifest.find((candidate) => candidate.role === role);
1120|     return entry !== undefined ? `${entry.role}:${entry.fileName}` : role;
1121|   };
1122|   const unavailableIdentities = new Set<string>();
1123|   const unavailableCodes = new Set<string>();
1124|   const limitations: string[] = [];
1125|   for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
1126|     .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
1127|     const code = unavailableFiles[role]!;
1128|     const identity = identityOf(role);
1129|     unavailableIdentities.add(identity);
1130|     unavailableCodes.add(code);
1131|     limitations.push(
1132|       `File ${identity} was unavailable (${code}); no usable rows could be read from it, `
1133|       + 'so checks depending on it are indeterminate.'
1134|       + (code === 'TOO_MANY_ROWS'
1135|         ? ' The manifest rowCount counts encountered data records only up to the row '
1136|           + 'limit plus one (limit rejection).'
1137|         : ''),
1138|     );
1139|   }
1140|   const files = new Set<string>();
1141|   let unnamed = false;
1142|   for (const issue of issues) {
1143|     if (issue.severity !== 'ERROR') continue;
1144|     if (issue.file !== undefined) {
1145|       if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
1146|     } else if (!unavailableCodes.has(issue.code)) {
1147|       unnamed = true;
1148|     }
1149|   }
1150|   limitations.push(...[...files].sort(compareText).map((file) =>
1151|     `File ${file} had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.`,
1152|   ));
1153|   if (unnamed) {
1154| 63:      file: row.sourceFile,
1155| 68:      // fields are reliable by construction (fix-3 contract).
1156| 69:      reliableSymbol: true,
1157| 70:      reliableDate: true,
1158| 71:      reliableActionType: role === 'actions',
1159| 130:  const identityOf = (file: WorkerFilePayload): string => `${file.role}:${file.fileName}`;
1160| 166:    validated: { issues: ValidationIssue[] }, file: WorkerFilePayload | undefined,
1161| 202:  // unavailableCode, or a validation whole-file limit that emptied a
1162| 203:  // non-empty parse) is unavailable input, not evidence that records
1163| 205:  const unavailableCodeOf = <T,>(
1164| 209:    if (parsed.unavailableCode !== undefined) return parsed.unavailableCode;
1165| 217:  const unavailableFiles: AuditInput['unavailableFiles'] = {};
1166| 218:  const pricesUnavailable = unavailableCodeOf(pricesParsed, pricesValidated);
1167| 219:  if (pricesUnavailable !== undefined) unavailableFiles.prices = pricesUnavailable;
1168| 221:    const code = unavailableCodeOf(actionsParsed, actionsValidated);
1169| 222:    if (code !== undefined) unavailableFiles.actions = code;
1170| 225:    const code = unavailableCodeOf(intradayParsed, intradayValidated);
1171| 226:    if (code !== undefined) unavailableFiles.intraday = code;
1172| 254:    unavailableFiles,
1173| 83:  it('A: extra leading cell + unterminated last field must downgrade both symbols (split + session)', async () => {
1174| 102:  it('B: same row must downgrade CONFIRMED to SUSPECTED for both symbols', async () => {
1175| 111:  it('C: misaligned cash row + unterminated tail must downgrade X distribution', async () => {
1176| 133:  it('D: misaligned action_type must not be trusted as known cash', async () => {
1177| 150:  it('E: misaligned intraday row + unterminated tail must downgrade X session', async () => {
1178| 163:  it('F (coordinator extension): early unterminated quote with cells <= header still misaligns', async () => {
1179| 178:  it('validation-dropped split record: hypothesis must not assert no record declares a split', async () => {
1180| 194:  it('unattributable split row: hypothesis must not assert record absence either', async () => {
1181| 211:  it('type-unreliable sole action row: evidence must not claim cash distribution records', async () => {
1182| 229:  it('limitations name the unavailable file and its rejection code', async () => {
1183| 241:  it('certain and possible dropped rows are described separately', async () => {
1184| 268:  it('enum-invalid action_type is not a reliable attribution field', () => {
1185| tests/privacy/perf.spec.ts:95:  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1186| tests/unit/types-schema.test.ts:72:    expect(LIMITS.maxIntradayRows).toBe(250_000);
1187| 224:| `inputManifest` | `input_manifest` | An array of entries with `role`, `fileName`, `byteSize`, `rowCount`, and `sha256` for each source file. |
1188| 277:`buildManifestEntry(role, fileName, bytes, rowCount)` in `src/io/export.ts` hashes the untouched original bytes with WebCrypto SHA-256 (`sha256Hex`, lowercase hex). Missing bytes throw instead of producing a placeholder hash. `byteSize` is the original byte length. `rowCount` is the number of data records the tokenizer encountered for the file, header excluded (fix-3 M-07, contract completed by fix-4 K-07): pure blank lines excluded, an unterminated record counting once per physical line it spans. Counting and per-row processing share one ignorable standard (a record is blank only with no tokenizer error and all cells blank). The count reconciles as parsed rows + dropped records + encountered-but-unprocessed records: for a usable file the last term is zero, so `rowCount` equals parsed plus dropped; when a file is rejected as a whole, its encountered records were neither parsed nor dropped and form the last term. A row-limit rejection (`TOO_MANY_ROWS`) caps the encountered count at the row limit plus one — counting stops there — and the report limitations state the limit rejection; files rejected before tokenization (oversized, invalid UTF-8, empty) encountered no data records and report `rowCount` 0. The report's `inputManifest` is sorted by role (`prices`, `actions`, `intraday`), then file name.
1189| 288:| `inputManifest[]` | `input_manifest[]` | Each entry: `role`, `file_name`, `sha256`, `bytes` (from `byteSize`), `rows` (from `rowCount`). |
1190| 297:Every report carries a static limitations list: session labels are taken as given and never inferred; split windows use the 5-trading-day median heuristic with volume as weak corroboration only; distribution multiplier matching uses the fixed 0.1% relative tolerance (`DISTRIBUTION_MATCH_TOLERANCE_PCT`); vendor basis declarations are trusted as declared and not independently verified; no external data is fetched; raw input data is not modified. When any input file has an `ERROR` validation issue, the report appends a line naming that file and stating that parsing is incomplete and conclusions use only the rows that parsed successfully. A file rejected as a whole is stated separately (fix-4 K-04): the line names the file identity and its rejection code, states that no usable rows could be read and that checks depending on it are indeterminate, and — for a `TOO_MANY_ROWS` limit rejection — that the manifest `rowCount` counts encountered records only up to the limit plus one.
1191| 
1192| exec
1193| /bin/bash -lc "nl -ba src/core/split-audit.ts|sed -n '242,278p;799,815p;868,887p'; nl -ba src/core/distribution-audit.ts|sed -n '519,542p;897,943p'; sed -n '115,141p;265,285p' src/core/evidence.ts; sed -n '44,77p' src/worker/audit.worker.ts; grep -nE 'export function|ACTION_TYPES' src/io/csv.ts; tail /tmp/r5full; sed -n '60,120p' tests/privacy/perf.spec.ts" in /home/hatch/workspace/p048-establishment-r5
1194|  succeeded in 206ms:
1195|    242	      ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
1196|    243	      : undefined;
1197|    244	    if (inScope === false) continue;
1198|    245	    affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1199|    246	  }
1200|    247	  for (const entry of droppedActions) {
1201|    248	    // Reliably-known cash rows cannot affect a split factor; split
1202|    249	    // records and rows whose type is unrecognized or unreliable
1203|    250	    // (possibly splits) can.
1204|    251	    if (entry.reliableActionType && entry.actionType !== undefined
1205|    252	      && CASH_ACTION_TYPES.has(entry.actionType)) continue;
1206|    253	    if (droppedSymbolExcluded(entry, symbol)) continue;
1207|    254	    const inScope = entry.reliableDate && entry.exDate !== undefined
1208|    255	      ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
1209|    256	      : undefined;
1210|    257	    if (inScope === false) continue;
1211|    258	    affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1212|    259	  }
1213|    260	  return affecting;
1214|    261	}
1215|    262	
1216|    263	function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
1217|    264	  return dropped.map(({ entry }) => `${entry.code} at row ${entry.row}`).join('; ');
1218|    265	}
1219|    266	
1220|    267	/**
1221|    268	 * Fix-3 ruling 5 wording, per-row by fix-4 K-05: certain coverage is
1222|    269	 * stated as falling in the scope; coverage that rests on an
1223|    270	 * unreliable attribution field is stated as possibly falling in it,
1224|    271	 * never as certain; a mixed set states both, each tied to its rows.
1225|    272	 */
1226|    273	function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
1227|    274	  return droppedCoverageText(
1228|    275	    dropped,
1229|    276	    'fall in the judged window',
1230|    277	    'may fall in the judged window (attribution unknown)',
1231|    278	  );
1232|    799	  // SUSPECTED or below, so the downgrade is recorded as evidence and
1233|    800	  // missing input). Computed before the record-existence evidence:
1234|    801	  // fix-4 K-02 five-tier wording needs the dropped action rows.
1235|    802	  const dropped = affectingDroppedRows(
1236|    803	    current.symbol, pre, post,
1237|    804	    {
1238|    805	      prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
1239|    806	      nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
1240|    807	    },
1241|    808	    droppedPrices, droppedActions,
1242|    809	  );
1243|    810	  const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1244|    811	
1245|    812	  // Fix-4 K-02 five-tier record existence. Affecting action rows
1246|    813	  // are already split-possible (reliably-cash rows are excluded by
1247|    814	  // affectingDroppedRows). A certainly-attributed, reliably
1248|    815	  // split-typed dropped row proves a record was provided but
1249|    868	    recordExistence === 'dropped'
1250|    869	      ? `A usable split ratio from the dropped split record (${droppedSplitText}); `
1251|    870	        + 'the record was provided but dropped before the audit, so its ratio is unknown.'
1252|    871	      : recordExistence === 'unknown'
1253|    872	        ? 'Whether a usable corporate action record exists for the suspected split '
1254|    873	          + `cannot be determined (dropped action rows with unknown attribution: ${unknownActionText}).`
1255|    874	        : actionsUnavailableCode !== undefined
1256|    875	          ? 'No usable corporate action record is available for the suspected split '
1257|    876	            + `(the actions file is unavailable: ${actionsUnavailableCode}); `
1258|    877	            + 'whether a split record exists cannot be determined.'
1259|    878	          : 'A corporate action record for the suspected split is missing.',
1260|    879	  ];
1261|    880	
1262|    881	  if (volumeSupport === 'SUPPORTS' && volumeRatio !== undefined) {
1263|    882	    supportingEvidence.push({
1264|    883	      formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
1265|    884	      observed: decimalToString(volumeRatio),
1266|    885	      expected: decimalToString(
1267|    886	        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
1268|    887	      ),
1269|    519	    : reliableCashDropped.length > 0
1270|    520	      ? `Every usable cash distribution record for ${exDate} was dropped during parsing or `
1271|    521	        + 'validation; additional dropped row(s) with unknown type may also involve a cash '
1272|    522	        + 'distribution. All amounts are unknown.'
1273|    523	      : `No usable cash distribution record is available for ${exDate}; the dropped action `
1274|    524	        + 'row(s) cited have unknown type and may involve a cash distribution, so whether a '
1275|    525	        + 'cash distribution record exists cannot be determined and any amount is unknown.';
1276|    526	  const supportingEvidence: EvidenceItem[] = [{
1277|    527	    formulaId: 'DIST.ACTION_RECORD',
1278|    528	    observed: amountsUnknown
1279|    529	      ? 'amounts unknown (no usable cash distribution record)'
1280|    530	      : `cashDividend=${decimalToString(cashDividendAmount)}, `
1281|    531	        + `ordinary=${decimalToString(ordinaryAmount)}, `
1282|    532	        + `capitalGain=${decimalToString(capitalGainAmount)}, `
1283|    533	        + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
1284|    534	        + `unknown=${decimalToString(unknownAmount)}`
1285|    535	        + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
1286|    536	    rowRefs: actionRefs,
1287|    537	    explanation: amountsUnknown
1288|    538	      ? syntheticExplanation
1289|    539	      : (config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1290|    540	        ? `Cash distribution records declare distributions on ${exDate}; same-day records are merged. `
1291|    541	          + 'The cash_dividend records transcribe a Dividends field that already includes capital '
1292|    542	          + 'gains, so the ordinary amount is derived by subtracting the capital-gain total.'
1293|    897	  // Fix-2 N-01: members of one observation interval share one observed
1294|    898	  // multiplier, so they share the dropped-row facts of the whole
1295|    899	  // interval: the cluster's cash-dropped set is the union over its
1296|    900	  // ex-dates (certain attribution) plus unattributable rows scoped by
1297|    901	  // whichever fields are reliable, passed to every member check.
1298|    902	  const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1299|    903	    const symbol = cluster.groups[0]!.symbol;
1300|    904	    const union: AffectingDroppedRow[] = [];
1301|    905	    const seen = new Set<string>();
1302|    906	    const add = (entry: DroppedRow, certain: boolean) => {
1303|    907	      const key = `${entry.file}\u0000${entry.row}`;
1304|    908	      if (seen.has(key)) return;
1305|    909	      seen.add(key);
1306|    910	      union.push({ entry, certain });
1307|    911	    };
1308|    912	    for (const group of cluster.groups) {
1309|    913	      for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
1310|    914	        add(entry, true);
1311|    915	      }
1312|    916	    }
1313|    917	    for (const entry of unattributable) {
1314|    918	      if (droppedSymbolExcluded(entry, symbol)) continue;
1315|    919	      if (entry.reliableDate && entry.exDate !== undefined
1316|    920	        && !cashDateInInterval(cluster, entry.exDate)) continue;
1317|    921	      add(entry, false);
1318|    922	    }
1319|    923	    return union;
1320|    924	  };
1321|    925	  // Fix-2 N-13: a dropped split record whose ex-date falls in
1322|    926	  // (prevDate, exRowDate] leaves the interval's split factor unknown.
1323|    927	  const clusterSplitDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1324|    928	    const symbol = cluster.groups[0]!.symbol;
1325|    929	    const affecting: AffectingDroppedRow[] = [];
1326|    930	    for (const entry of splitDropped) {
1327|    931	      if (droppedSymbolExcluded(entry, symbol)) continue;
1328|    932	      const inScope = entry.reliableDate && entry.exDate !== undefined
1329|    933	        ? cashDateInInterval(cluster, entry.exDate)
1330|    934	        : undefined;
1331|    935	      if (inScope === false) continue;
1332|    936	      affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1333|    937	    }
1334|    938	    return affecting;
1335|    939	  };
1336|    940	  // Fix-2 N-15: a dropped price row dated within [prevDate, exRowDate]
1337|    941	  // could have been an interval endpoint (or displaced one), so the
1338|    942	  // interval input is incomplete.
1339|    943	  const clusterPriceDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1340|   const { candidate } = hypothesis;
1341|   const volume = hypothesis.volumeRatio !== undefined
1342|     ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
1343|     : '';
1344|   // Fix-4 K-02 five-tier record existence: only the 'absent' tier
1345|   // (usable actions file, no split record for the date) supports a
1346|   // definite no-record claim; dropped, unavailable, and unknown
1347|   // tiers state exactly what the input proves.
1348|   const recordNote = hypothesis.recordExistence === 'dropped'
1349|     ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
1350|     : hypothesis.recordExistence === 'unknown'
1351|       ? 'with no usable split action record; whether one exists cannot be determined '
1352|         + '(dropped rows with unknown attribution may include one).'
1353|       : hypothesis.actionsUnavailableCode !== undefined
1354|         ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
1355|         : 'with no split action record.';
1356|   return (
1357|     `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
1358|     + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
1359|     + recordNote
1360|   );
1361| }
1362| 
1363| function splitCode(status: AuditStatus): string | undefined {
1364|   return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
1365| }
1366| 
1367|     : '';
1368|   const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
1369|   // Fix-4 K-03: a synthetic group has no usable cash record, so its
1370|   // zero amount placeholders must never read as observed amounts.
1371|   const amounts = check.amountsUnknown
1372|     ? '(distribution amounts unknown: no usable cash distribution record)'
1373|     : `(ordinary ${decimalToString(check.ordinaryAmount)}, `
1374|       + `capital gain ${decimalToString(check.capitalGainAmount)})`;
1375|   return (
1376|     `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
1377|     + `${amounts}.${joint}${note}`
1378|   );
1379| }
1380| 
1381| export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
1382|   return checks.map((check) => ({
1383|     category: 'DISTRIBUTION' as const,
1384|     code: check.code,
1385|     status: check.conclusion,
1386|     severity: severityForStatus(check.conclusion, 'DISTRIBUTION'),
1387|     symbol: check.symbol,
1388|  * Rows that validation removed from the parsed set, as DroppedRow entries
1389|  * (R-04/R-05): the audit checks must see that these rows existed, with the
1390|  * validation code that removed them.
1391|  */
1392| function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
1393|   role: DroppedRow['role'],
1394|   parsed: readonly T[],
1395|   validated: { rows: T[]; issues: ValidationIssue[] },
1396|   identity: (row: T) => Partial<DroppedRow>,
1397| ): DroppedRow[] {
1398|   const kept = new Set(validated.rows.map((row) => row.sourceRow));
1399|   const dropped: DroppedRow[] = [];
1400|   for (const row of parsed) {
1401|     if (kept.has(row.sourceRow)) continue;
1402|     const issue = validated.issues.find(
1403|       (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
1404|     ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
1405|     dropped.push({
1406|       role,
1407|       file: row.sourceFile,
1408|       row: row.sourceRow,
1409|       code: issue?.code ?? 'VALIDATION_DROPPED',
1410|       symbol: row.symbol,
1411|       // A validation-dropped row parsed cleanly, so its attribution
1412|       // fields are reliable by construction (fix-3 contract).
1413|       reliableSymbol: true,
1414|       reliableDate: true,
1415|       reliableActionType: role === 'actions',
1416|       ...identity(row),
1417|     });
1418|   }
1419|   return dropped;
1420| }
1421| 
1422| 8:  ACTION_TYPES,
1423| 65:export function isCalendarDate(value: string): boolean {
1424| 290:export function parseHeaderRecord(text: string): string[] {
1425| 603:    // validation (membership in ACTION_TYPES), the same standard as
1426| 608:      && (ACTION_TYPES as readonly string[]).includes(actionTypeValue);
1427| 784:export function parsePricesCsv(text: string, fileName: string, options: SymbolOptions<PriceField> = {}): FileParseResult<PriceRow> {
1428| 798:export function parseActionsCsv(text: string, fileName: string, options: SymbolOptions<ActionField> = {}): FileParseResult<CorporateAction> {
1429| 802:    const actionType = record.label('action_type', ACTION_TYPES);
1430| 815:export function parseIntradayCsv(text: string, fileName: string, options: SymbolOptions<IntradayField> = {}): FileParseResult<IntradayBar> {
1431| 853:export function parsePricesBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<PriceField>): FileParseResult<PriceRow> {
1432| 857:export function parseActionsBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<ActionField>): FileParseResult<CorporateAction> {
1433| 861:export function parseIntradayBytes(bytes: Uint8Array, fileName: string, options?: SymbolOptions<IntradayField>): FileParseResult<IntradayBar> {
1434|  ✓ tests/unit/session-audit.test.ts > session checks against fixtures and oracle (T008) > AA-08: an unknown session label blocks any verified conclusion 4ms
1435|  ✓ tests/unit/session-audit.test.ts > session checks against fixtures and oracle (T008) > is CONSISTENT when both tracks match the daily bar within tolerance 2ms
1436|  ✓ tests/unit/session-audit.test.ts > session checks against fixtures and oracle (T008) > suspects contamination when the daily bar matches all-session but not regular-only 1ms
1437|  ✓ tests/unit/session-audit.test.ts > session checks against fixtures and oracle (T008) > confirms inconsistency when the daily bar matches neither track 6ms
1438|  ✓ tests/unit/session-audit.test.ts > session checks against fixtures and oracle (T008) > downgrades when the daily bar is missing 1ms
1439|  ✓ tests/unit/session-audit.test.ts > session checks against fixtures and oracle (T008) > downgrades when no regular-session bars exist 4ms
1440|  ✓ tests/unit/session-audit.test.ts > session checks against fixtures and oracle (T008) > applies session tolerances: tiny deviations match, larger ones do not 2ms
1441|  ✓ tests/unit/session-audit.test.ts > session checks against fixtures and oracle (T008) > is invariant to intraday input order 3ms
1442|  ✓ tests/unit/session-audit.test.ts > session checks against fixtures and oracle (T008) > groups by symbol and session date independently 2ms
1443|  ✓ tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 194ms
1444|   await goToProfile(page);
1445|   const started = Date.now();
1446|   await page.getByTestId('run-audit').click();
1447|   await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
1448|   const elapsed = Date.now() - started;
1449|   await expect(page.getByTestId('error-box')).toHaveCount(0);
1450|   // Prove the timed run really audited the intended input volume: the
1451|   // manifest rowCounts must match the generated files exactly.
1452|   for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
1453|     await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
1454|   }
1455|   if (expectation.expectSplitFinding) {
1456|     await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
1457|   }
1458|   return elapsed;
1459| }
1460| 
1461| async function perfGate(
1462|   page: Page,
1463|   files: Record<string, string>,
1464|   limitMs: number,
1465|   label: string,
1466|   expectation: PerfExpectation,
1467| ): Promise<void> {
1468|   const attempts: number[] = [];
1469|   for (let i = 0; i < 3; i += 1) {
1470|     const elapsed = await timedAttempt(page, files, expectation);
1471|     attempts.push(elapsed);
1472|     appendFileSync(PERF_LOG, `${label} attempt ${i + 1}: ${elapsed} ms (loadavg ${loadAverage()})\n`);
1473|   }
1474|   const best = Math.min(...attempts);
1475|   appendFileSync(
1476|     PERF_LOG,
1477|     `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
1478|   );
1479|   expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1480|     .toBeLessThanOrEqual(limitMs);
1481| }
1482| 
1483| test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
1484|   test.setTimeout(300_000);
1485|   const consoleErrors = watchConsoleErrors(page);
1486|   await perfGate(
1487|     page,
1488|     { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
1489|     5_000,
1490|     '50000 daily rows',
1491|     { rowCounts: { prices: '50000' } },
1492|   );
1493|   await screenshot(page, 'T012-perf-50000-daily.png');
1494|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1495| });
1496| 
1497| test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
1498|   test.setTimeout(300_000);
1499|   const consoleErrors = watchConsoleErrors(page);
1500|   await perfGate(
1501|     page,
1502|     {
1503|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
1504|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1505| 
1506| codex
1507| 已确认 HEAD 为 `b2f0484`。仓库里没有找到两份冻结规格原文，我会标明哪些判断依据来自任务摘录。全套单测首次运行有 23 项因沙箱阻止启动 Python oracle 而失败，已发起离线复跑。源码里还发现拆股假设可能把窗口内其他日期的记录算到跳变当天，我会用本地样例核实。
1508| exec
1509| /bin/bash -lc "sed -n '519,542p;900,925p' src/core/distribution-audit.ts; sed -n '118,131p' tests/privacy/perf.spec.ts; sed -n '43,76p' src/worker/audit.worker.ts; sed -n '112,132p;269,280p' src/core/evidence.ts; grep -nE 'noteDropped|counting stopped|reliableActionType|tokenizeCsv\\(' src/io/csv.ts; tail -8 /tmp/r5full; grep -nE 'it\\(' tests/unit/repro-r4-coordinator.test.ts|cut -c1-88; grep -n '§' 05_code_review/REVIEW_REPORT_R4.md|cut -c1-150" in /home/hatch/workspace/p048-establishment-r5
1510|  succeeded in 270ms:
1511|     : reliableCashDropped.length > 0
1512|       ? `Every usable cash distribution record for ${exDate} was dropped during parsing or `
1513|         + 'validation; additional dropped row(s) with unknown type may also involve a cash '
1514|         + 'distribution. All amounts are unknown.'
1515|       : `No usable cash distribution record is available for ${exDate}; the dropped action `
1516|         + 'row(s) cited have unknown type and may involve a cash distribution, so whether a '
1517|         + 'cash distribution record exists cannot be determined and any amount is unknown.';
1518|   const supportingEvidence: EvidenceItem[] = [{
1519|     formulaId: 'DIST.ACTION_RECORD',
1520|     observed: amountsUnknown
1521|       ? 'amounts unknown (no usable cash distribution record)'
1522|       : `cashDividend=${decimalToString(cashDividendAmount)}, `
1523|         + `ordinary=${decimalToString(ordinaryAmount)}, `
1524|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
1525|         + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
1526|         + `unknown=${decimalToString(unknownAmount)}`
1527|         + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
1528|     rowRefs: actionRefs,
1529|     explanation: amountsUnknown
1530|       ? syntheticExplanation
1531|       : (config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1532|         ? `Cash distribution records declare distributions on ${exDate}; same-day records are merged. `
1533|           + 'The cash_dividend records transcribe a Dividends field that already includes capital '
1534|           + 'gains, so the ordinary amount is derived by subtracting the capital-gain total.'
1535|   // ex-dates (certain attribution) plus unattributable rows scoped by
1536|   // whichever fields are reliable, passed to every member check.
1537|   const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1538|     const symbol = cluster.groups[0]!.symbol;
1539|     const union: AffectingDroppedRow[] = [];
1540|     const seen = new Set<string>();
1541|     const add = (entry: DroppedRow, certain: boolean) => {
1542|       const key = `${entry.file}\u0000${entry.row}`;
1543|       if (seen.has(key)) return;
1544|       seen.add(key);
1545|       union.push({ entry, certain });
1546|     };
1547|     for (const group of cluster.groups) {
1548|       for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
1549|         add(entry, true);
1550|       }
1551|     }
1552|     for (const entry of unattributable) {
1553|       if (droppedSymbolExcluded(entry, symbol)) continue;
1554|       if (entry.reliableDate && entry.exDate !== undefined
1555|         && !cashDateInInterval(cluster, entry.exDate)) continue;
1556|       add(entry, false);
1557|     }
1558|     return union;
1559|   };
1560|   // Fix-2 N-13: a dropped split record whose ex-date falls in
1561|     {
1562|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
1563|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1564|     },
1565|     8_000,
1566|     '250000 intraday rows',
1567|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1568|   );
1569|   await screenshot(page, 'T012-perf-250000-intraday.png');
1570|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1571| });
1572| /**
1573|  * Rows that validation removed from the parsed set, as DroppedRow entries
1574|  * (R-04/R-05): the audit checks must see that these rows existed, with the
1575|  * validation code that removed them.
1576|  */
1577| function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
1578|   role: DroppedRow['role'],
1579|   parsed: readonly T[],
1580|   validated: { rows: T[]; issues: ValidationIssue[] },
1581|   identity: (row: T) => Partial<DroppedRow>,
1582| ): DroppedRow[] {
1583|   const kept = new Set(validated.rows.map((row) => row.sourceRow));
1584|   const dropped: DroppedRow[] = [];
1585|   for (const row of parsed) {
1586|     if (kept.has(row.sourceRow)) continue;
1587|     const issue = validated.issues.find(
1588|       (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
1589|     ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
1590|     dropped.push({
1591|       role,
1592|       file: row.sourceFile,
1593|       row: row.sourceRow,
1594|       code: issue?.code ?? 'VALIDATION_DROPPED',
1595|       symbol: row.symbol,
1596|       // A validation-dropped row parsed cleanly, so its attribution
1597|       // fields are reliable by construction (fix-3 contract).
1598|       reliableSymbol: true,
1599|       reliableDate: true,
1600|       reliableActionType: role === 'actions',
1601|       ...identity(row),
1602|     });
1603|   }
1604|   return dropped;
1605| }
1606| }
1607| 
1608| function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
1609|   const { candidate } = hypothesis;
1610|   const volume = hypothesis.volumeRatio !== undefined
1611|     ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
1612|     : '';
1613|   // Fix-4 K-02 five-tier record existence: only the 'absent' tier
1614|   // (usable actions file, no split record for the date) supports a
1615|   // definite no-record claim; dropped, unavailable, and unknown
1616|   // tiers state exactly what the input proves.
1617|   const recordNote = hypothesis.recordExistence === 'dropped'
1618|     ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
1619|     : hypothesis.recordExistence === 'unknown'
1620|       ? 'with no usable split action record; whether one exists cannot be determined '
1621|         + '(dropped rows with unknown attribution may include one).'
1622|       : hypothesis.actionsUnavailableCode !== undefined
1623|         ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
1624|         : 'with no split action record.';
1625|   return (
1626|     `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
1627|   const amounts = check.amountsUnknown
1628|     ? '(distribution amounts unknown: no usable cash distribution record)'
1629|     : `(ordinary ${decimalToString(check.ordinaryAmount)}, `
1630|       + `capital gain ${decimalToString(check.capitalGainAmount)})`;
1631|   return (
1632|     `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
1633|     + `${amounts}.${joint}${note}`
1634|   );
1635| }
1636| 
1637| export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
1638|   return checks.map((check) => ({
1639| 158:function tokenizeCsv(text: string): TokenizedRecord[] {
1640| 293:  const [header] = tokenizeCsv(content);
1641| 438:  const records = tokenizeCsv(content);
1642| 506:      + `(counting stopped at ${result.dataRowCount} encountered records). The limit is ${schema.maxRows}.`,
1643| 547:  const noteDropped = (
1644| 606:    const reliableActionType = schema.role === 'actions'
1645| 618:      ...(reliableActionType ? { actionType: actionTypeValue } : {}),
1646| 621:      reliableActionType,
1647| 643:      noteDropped(cells, sourceRow, primary.code, { tokenized });
1648| 645:        noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
1649| 651:      noteDropped(cells, sourceRow, 'RAGGED_ROW');
1650| 659:      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
1651|  ✓ tests/unit/repro-export-matrix.test.ts > csv formula-lead guard matrix > guards every whitespace/control-prefixed formula lead 4ms
1652|  ✓ tests/unit/repro-export-matrix.test.ts > csv formula-lead guard matrix > records fullwidth and pipe/percent leads for the report 1ms
1653|  ✓ tests/unit/repro-export-matrix.test.ts > csv formula-lead guard matrix > parser trim reachability: control-prefixed symbol survives parsing 8ms
1654|  ✓ tests/unit/repro-export-matrix.test.ts > html export escaping under hostile strings > escapes markup-bearing symbol and file name everywhere 67ms
1655|  ✓ tests/unit/repro-export-matrix.test.ts > csv structure under hostile file names > keeps 12 columns when row-ref file names contain quotes and newlines 9ms
1656|  ✓ tests/unit/repro-r01-r13-r15-splits.test.ts > R-01 adjacent splits contaminate median windows > two correct consecutive 2:1 splits produce no confirmed inconsistency 175ms
1657|  ✓ tests/unit/repro-r01-r13-r15-splits.test.ts > R-15 non-trading-day split exDate is replaced in the finding > finding eventDate keeps the declared exDate 2026-03-07 10ms
1658|  ✓ tests/unit/repro-r01-r13-r15-splits.test.ts > R-13 UNKNOWN bases drop price row references from split evidence > observed ratio evidence cites the price rows it was computed from 6ms
1659| 102:  it('Q0 control: clean fixture splits are CONSISTENT', async () => {
1660| 112:  it('Q1 symbol malformed + date reliable: date-bounded cross-symbol downgrade, disj
1661| 130:  it('Q2 symbol reliable + date calendar-invalid: symbol-bounded downgrade only', as
1662| 140:  it('Q3 ragged missing trailing fields: all attribution unreliable, every window do
1663| 152:  it('Q4 ragged extra trailing field: all attribution unreliable', async () => {
1664| 161:  it('Q5 reliable symbol+date outside full window: no over-downgrade, certain wordin
1665| 181:  it('Q6 action_type malformed as sole error: split and distribution both downgrade'
1666| 213:  it('Q7 dropped cash, symbol unreliable + reliable date outside interval: no downgr
1667| 221:  it('Q8 dropped cash, symbol unreliable + reliable date inside interval: downgrade 
1668| 231:  it('Q9 dropped cash, symbol reliable + date unreliable: only that symbol downgrade
1669| 253:  it('Q10 unterminated first data record swallows the tail; rowCount reconciles', as
1670| 279:  it('Q11 unterminated at tail with no swallowed lines: alignment unprovable, every 
1671| 303:  it('Q12 swallowed lines with CRLF inside the quote keep physical line numbers', as
1672| 315:  it('Q13 deviation-1 narrowed: early quote makes first record and swallowed tail fu
1673| 357:  it('Q14 duplicate valid dailies: INDETERMINATE in both file orders, citing the dro
1674| 373:  it('Q15 first daily invalid (OHLC), second valid: session INDETERMINATE, validatio
1675| 388:  it('Q16 parse-dropped daily (bad volume) also reaches session, scoped by reliable 
1676| 412:  it('Q17 actions over row limit: hypothesis states unavailability, never asserts ab
1677| 434:  it('Q18 prices invalid UTF-8: report stays valid, checks INDETERMINATE with file-l
1678| 459:  it('Q19 intraday header error: no session checks synthesized, file fact carried by
1679| 476:  it('Q20 volume=-0 and volume=+5 parse as valid values', async () => {
1680| 490:  it('Q21 split_num=-2 is a deterministic domain violation (CONFIRMED)', async () =>
1681| 500:  it('Q22 30-digit volume parses exactly; 5.0 stays INVALID_NUMBER', async () => {
1682| 524:  it('Q24 split event check with prices unavailable: INDETERMINATE with file-level e
1683| 544:  it('Q25 manifest rowCount reconciles with parsed + dropped records (usable and rej
1684| 572:  it('Q26 dropped split-typed action, symbol unreliable + date reliable: distributio
1685| 592:  it('Q27 dropped intraday row, date reliable + symbol unreliable: cross-symbol same
1686| 620:  it('Q23 CONFIRMED distribution downgrades to SUSPECTED (not INDETERMINATE) with dr
1687| 11:| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 3 报告 `05_code_review/REVIEW_REPOR
1688| 17:**核实方法**：协调员逐条阅读了 Astra 15 条裁定与 6 条新发现引用的源码行；对每条新发现编写了本地行为测试�
1689| 37:按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。修复须另开全新会话（任务卡纪律）
1690| 41:协调员核实结论与 Astra 一致（10 FIXED / 5 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R3：原始缺陷已修复、但新增�
1691| 61:FIX3_REPORT §5 六项偏离复核（协调员与 Astra 一致）：① 未终止记录首行前缀可靠性——部分满足，正常对齐时安
1692| 84:- **期望**（§6.2–§6.5、§7.4、计划 §0、M-08 裁定）：对齐不可证时全部归属不可靠；未终止记录仅当 cells == heade
1693| 94:- **期望**（§6.2、§6.5、§7.4、计划 §0）：区分「已提供拆股记录但不可用」「可能存在适用记录（归属不明）�
1694| 103:- **期望**（§6.3、§6.5、§7.4、计划 §0）：区分「可靠现金类型但金额缺失」与「类型未知、可能涉及现金分配�
1695| 112:- **期望**（§7.4、M-04 文件级证据要求）：limitations 明示被整体拒绝的文件身份、拒绝码、零可用记录及受影响�
1696| 120:- **问题**：同一检查同时有确定覆盖与可能覆盖的被删行时，全部被描述为 may-fall。方向保守（低估确定性）�
1697| 122:- **期望**（§7.4、计划 §0）：确定与可能覆盖分开陈述并分别关联 RowRef。
1698| 131:- **期望**（§6.5、计划 §0、逐字段可靠性契约）：未通过枚举校验的值标不可靠（原始文本如需诊断另存）；�
1699| 137:- **严重度**：P3｜**状态**：CONFIRMED（复现；Astra §3.1 讨论后未另计缺陷，协调员按字典契约计 P3）
1700| 140:- **期望**（§7.4、M-07 裁定）：或拒绝文件 rowCount 归零保持对账，或在字典与类型注释中明示整文件拒绝例外（
1701| 146:以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round4.md` §3、§7 与协调员探针对照组）：
1702| 
1703|  succeeded in 20042ms:
1704|  ✓ tests/unit/smoke.test.ts > adds two numbers 0ms
1705| 
1706|  Test Files  36 passed (36)
1707|       Tests  357 passed (357)
1708|    Start at  05:35:51
1709|    Duration  19.59s (tests 83%, import 12%, transform 3%, worker 2%)
1710| 
1711|     Isolate  36 workers spawned · ~611ms startup each (spawn + environment, per file)
1712|              at least ~6.72s faster with isolate: false — reuses workers across files instead of one per file
1713| 
1714| 
1715| exec
1716| /bin/bash -lc "sed -n '43,75p' src/worker/audit.worker.ts; sed -n '122,137p;269,280p' src/core/evidence.ts; grep -nE 'noteDropped|counting stopped|reliableActionType|tokenizeCsv\\(' src/io/csv.ts; grep -nE 'it\\(' tests/unit/repro-r4-coordinator.test.ts|head -16; sed -n '149,176p' tests/unit/fix4-regressions.test.ts; grep -nE 'droppedCoverageText|rowNumbers' src/core/types.ts; grep -n 'max.*Rows' src/core/types.ts; grep -nE 'sort|serialize|id:' src/core/audit.ts src/io/export.ts|head -20" in /home/hatch/workspace/p048-establishment-r5
1717|  succeeded in 0ms:
1718| /**
1719|  * Rows that validation removed from the parsed set, as DroppedRow entries
1720|  * (R-04/R-05): the audit checks must see that these rows existed, with the
1721|  * validation code that removed them.
1722|  */
1723| function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
1724|   role: DroppedRow['role'],
1725|   parsed: readonly T[],
1726|   validated: { rows: T[]; issues: ValidationIssue[] },
1727|   identity: (row: T) => Partial<DroppedRow>,
1728| ): DroppedRow[] {
1729|   const kept = new Set(validated.rows.map((row) => row.sourceRow));
1730|   const dropped: DroppedRow[] = [];
1731|   for (const row of parsed) {
1732|     if (kept.has(row.sourceRow)) continue;
1733|     const issue = validated.issues.find(
1734|       (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
1735|     ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
1736|     dropped.push({
1737|       role,
1738|       file: row.sourceFile,
1739|       row: row.sourceRow,
1740|       code: issue?.code ?? 'VALIDATION_DROPPED',
1741|       symbol: row.symbol,
1742|       // A validation-dropped row parsed cleanly, so its attribution
1743|       // fields are reliable by construction (fix-3 contract).
1744|       reliableSymbol: true,
1745|       reliableDate: true,
1746|       reliableActionType: role === 'actions',
1747|       ...identity(row),
1748|     });
1749|   }
1750|   return dropped;
1751|   // tiers state exactly what the input proves.
1752|   const recordNote = hypothesis.recordExistence === 'dropped'
1753|     ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
1754|     : hypothesis.recordExistence === 'unknown'
1755|       ? 'with no usable split action record; whether one exists cannot be determined '
1756|         + '(dropped rows with unknown attribution may include one).'
1757|       : hypothesis.actionsUnavailableCode !== undefined
1758|         ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
1759|         : 'with no split action record.';
1760|   return (
1761|     `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
1762|     + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
1763|     + recordNote
1764|   );
1765| }
1766| 
1767|   const amounts = check.amountsUnknown
1768|     ? '(distribution amounts unknown: no usable cash distribution record)'
1769|     : `(ordinary ${decimalToString(check.ordinaryAmount)}, `
1770|       + `capital gain ${decimalToString(check.capitalGainAmount)})`;
1771|   return (
1772|     `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
1773|     + `${amounts}.${joint}${note}`
1774|   );
1775| }
1776| 
1777| export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
1778|   return checks.map((check) => ({
1779| 158:function tokenizeCsv(text: string): TokenizedRecord[] {
1780| 293:  const [header] = tokenizeCsv(content);
1781| 438:  const records = tokenizeCsv(content);
1782| 506:      + `(counting stopped at ${result.dataRowCount} encountered records). The limit is ${schema.maxRows}.`,
1783| 547:  const noteDropped = (
1784| 606:    const reliableActionType = schema.role === 'actions'
1785| 618:      ...(reliableActionType ? { actionType: actionTypeValue } : {}),
1786| 621:      reliableActionType,
1787| 643:      noteDropped(cells, sourceRow, primary.code, { tokenized });
1788| 645:        noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
1789| 651:      noteDropped(cells, sourceRow, 'RAGGED_ROW');
1790| 659:      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
1791| 102:  it('Q0 control: clean fixture splits are CONSISTENT', async () => {
1792| 112:  it('Q1 symbol malformed + date reliable: date-bounded cross-symbol downgrade, disjoint window untouched', async () => {
1793| 130:  it('Q2 symbol reliable + date calendar-invalid: symbol-bounded downgrade only', async () => {
1794| 140:  it('Q3 ragged missing trailing fields: all attribution unreliable, every window downgrades', async () => {
1795| 152:  it('Q4 ragged extra trailing field: all attribution unreliable', async () => {
1796| 161:  it('Q5 reliable symbol+date outside full window: no over-downgrade, certain wording inside', async () => {
1797| 181:  it('Q6 action_type malformed as sole error: split and distribution both downgrade', async () => {
1798| 213:  it('Q7 dropped cash, symbol unreliable + reliable date outside interval: no downgrade', async () => {
1799| 221:  it('Q8 dropped cash, symbol unreliable + reliable date inside interval: downgrade with may-fall wording', async () => {
1800| 231:  it('Q9 dropped cash, symbol reliable + date unreliable: only that symbol downgrades', async () => {
1801| 253:  it('Q10 unterminated first data record swallows the tail; rowCount reconciles', async () => {
1802| 279:  it('Q11 unterminated at tail with no swallowed lines: alignment unprovable, every symbol downgrades', async () => {
1803| 303:  it('Q12 swallowed lines with CRLF inside the quote keep physical line numbers', async () => {
1804| 315:  it('Q13 deviation-1 narrowed: early quote makes first record and swallowed tail fully unreliable', async () => {
1805| 357:  it('Q14 duplicate valid dailies: INDETERMINATE in both file orders, citing the dropped row', async () => {
1806| 373:  it('Q15 first daily invalid (OHLC), second valid: session INDETERMINATE, validation CONFIRMED', async () => {
1807|   it('a type-unreliable sole action row presents amounts as unknown, never zero aggregates', async () => {
1808|     const report = await runWorker('fix4-k03-unknown', [
1809|       { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
1810|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,"cash_"dividend,2,,'].join('\n') },
1811|     ]);
1812|     const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
1813|     expect(distribution.status).toBe('INDETERMINATE');
1814|     const text = JSON.stringify(distribution);
1815|     expect(text).toContain('amounts unknown (no usable cash distribution record)');
1816|     expect(text).toContain('whether a cash distribution record exists cannot be determined');
1817|     expect(text).not.toContain('cashDividend=0');
1818|     expect(distribution.hypothesis).toContain('distribution amounts unknown');
1819|     expect(distribution.hypothesis).not.toContain('ordinary 0');
1820|   });
1821| 
1822|   it('a reliably cash-typed dropped row keeps the cash identity but unknown amounts', async () => {
1823|     const report = await runWorker('fix4-k03-dropped', [
1824|       {
1825|         role: 'prices', fileName: 'prices.csv',
1826|         text: [PRICE_HEADER,
1827|           'X,2026-03-09,100,100,100,100,100,1',
1828|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
1829|       },
1830|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,bad,,'].join('\n') },
1831|     ]);
1832|     const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
1833|     expect(distribution.status).toBe('INDETERMINATE');
1834|     const text = JSON.stringify(distribution);
1835| 307:export function droppedCoverageText(
1836| 112:  maxPriceRows: 100_000,
1837| 113:  maxActionRows: 10_000,
1838| 114:  maxIntradayRows: 250_000,
1839| src/core/audit.ts:58: * inputs always serialize byte-identically.
1840| src/core/audit.ts:118:    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
1841| src/core/audit.ts:142:  limitations.push(...[...files].sort(compareText).map((file) =>
1842| src/core/audit.ts:153:function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
1843| src/core/audit.ts:156:    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
1844| src/core/audit.ts:200:    .sort(compareDrafts)
1845| src/core/audit.ts:201:    .map((draft, index) => ({ id: findingId(index), ...draft }));
1846| src/core/audit.ts:207:    inputManifest: sortedManifest(input.manifest),
1847| src/io/export.ts:12:// findings-CSV renderers below; serializeReport behavior is unchanged.
1848| src/io/export.ts:49:function serializeEvidence(item: EvidenceItem): Record<string, unknown> {
1849| src/io/export.ts:50:  const serialized: Record<string, unknown> = {
1850| src/io/export.ts:51:    formula_id: item.formulaId,
1851| src/io/export.ts:54:  if (item.expected !== undefined) serialized.expected = item.expected;
1852| src/io/export.ts:55:  serialized.row_refs = item.rowRefs.map((ref) => ({ file: ref.file, row: ref.row }));
1853| src/io/export.ts:56:  serialized.explanation = item.explanation;
1854| src/io/export.ts:57:  return serialized;
1855| src/io/export.ts:60:function serializeFinding(finding: AuditFinding): Record<string, unknown> {
1856| src/io/export.ts:61:  const serialized: Record<string, unknown> = {
1857| src/io/export.ts:62:    id: finding.id,
1858| src/io/export.ts:65:  if (finding.code !== undefined) serialized.code = finding.code;
1859| 
1860| exec
1861| /bin/bash -lc "sed -n '307,334p' src/core/types.ts; sed -n '110,130p;150,161p' tests/unit/repro-r4-astra.test.ts; sed -n '118,139p' src/core/audit.ts; sed -n '225,253p' src/worker/audit.worker.ts; grep -n 'theoreticalMultiplier\\|theoryMultiplier\\|droppedAffecting' src/core/distribution-audit.ts; grep -n 'it(' tests/unit/repro-r4-coordinator.test.ts |head -14; grep -n 'it(' tests/unit/fix4-regressions.test.ts|tail -2" in /home/hatch/workspace/p048-establishment-r5
1862|  succeeded in 0ms:
1863| export function droppedCoverageText(
1864|   dropped: readonly AffectingDroppedRow[],
1865|   certainPhrase: string,
1866|   possiblePhrase: string,
1867| ): string {
1868|   const certain = dropped.filter(({ certain: isCertain }) => isCertain);
1869|   const possible = dropped.filter(({ certain: isCertain }) => !isCertain);
1870|   const rowList = (rows: readonly AffectingDroppedRow[]): string =>
1871|     rows.length === 1
1872|       ? `row ${rows[0]!.entry.row}`
1873|       : `rows ${rows.map(({ entry }) => entry.row).join(', ')}`;
1874|   if (possible.length === 0) return certainPhrase;
1875|   if (certain.length === 0) return possiblePhrase;
1876|   return `${certainPhrase} (${rowList(certain)}) and ${possiblePhrase} (${rowList(possible)})`;
1877| }
1878| 
1879| export interface ValidationIssue {
1880|   code: string;
1881|   severity: 'ERROR' | 'WARNING';
1882|   message: string;
1883|   file?: string;
1884|   row?: number;
1885|   field?: string;
1886| }
1887| 
1888| export interface FileParseResult<T> {
1889|   role: FileRole;
1890|   fileName: string;
1891| 
1892|   it('C: misaligned cash row + unterminated tail must downgrade X distribution', async () => {
1893|     const report = await runWorker('k01c', [
1894|       {
1895|         role: 'prices', fileName: 'prices.csv',
1896|         text: [PRICE_HEADER,
1897|           'X,2026-03-09,100,100,100,100,100,1',
1898|           'X,2026-03-10,100,100,100,100,102,1',
1899|           'Y,2026-03-09,100,100,100,100,100,1',
1900|           'Y,2026-03-10,100,100,100,100,102,1'].join('\n'),
1901|       },
1902|       {
1903|         role: 'actions', fileName: 'actions.csv',
1904|         text: [ACTION_HEADER,
1905|           'X,2026-03-10,cash_dividend,2,,',
1906|           'Y,2026-03-10,cash_dividend,2,,',
1907|           'Y,X,2026-03-10,cash_dividend,2,,"bad'].join('\n'),
1908|       },
1909|     ]);
1910|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
1911|     expect(statuses(report, 'DISTRIBUTION', 'Y')).toEqual(['INDETERMINATE']);
1912|   it('E: misaligned intraday row + unterminated tail must downgrade X session', async () => {
1913|     const report = await runWorker('k01e', [
1914|       { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n') },
1915|       {
1916|         role: 'intraday', fileName: 'intraday.csv',
1917|         text: [INTRA_HEADER,
1918|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
1919|           'Y,X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,"2'].join('\n'),
1920|       },
1921|     ]);
1922|     expect(statuses(report, 'SESSION', 'X')).toEqual(['INDETERMINATE']);
1923|   });
1924|     .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
1925|     const code = unavailableFiles[role]!;
1926|     const identity = identityOf(role);
1927|     unavailableIdentities.add(identity);
1928|     unavailableCodes.add(code);
1929|     limitations.push(
1930|       `File ${identity} was unavailable (${code}); no usable rows could be read from it, `
1931|       + 'so checks depending on it are indeterminate.'
1932|       + (code === 'TOO_MANY_ROWS'
1933|         ? ' The manifest rowCount counts encountered data records only up to the row '
1934|           + 'limit plus one (limit rejection).'
1935|         : ''),
1936|     );
1937|   }
1938|   const files = new Set<string>();
1939|   let unnamed = false;
1940|   for (const issue of issues) {
1941|     if (issue.severity !== 'ERROR') continue;
1942|     if (issue.file !== undefined) {
1943|       if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
1944|     } else if (!unavailableCodes.has(issue.code)) {
1945|       unnamed = true;
1946|     const code = unavailableCodeOf(intradayParsed, intradayValidated);
1947|     if (code !== undefined) unavailableFiles.intraday = code;
1948|   }
1949|   const input: AuditInput = {
1950|     prices: pricesValidated.rows,
1951|     actions: actionsValidated.rows,
1952|     intraday: intradayValidated.rows,
1953|     manifest,
1954|     droppedIntraday: [
1955|       ...intradayParsed.droppedRows,
1956|       ...validationDropped('intraday', intradayParsed.rows, intradayValidated, (row) => ({
1957|         sessionDate: row.sessionDate,
1958|       })),
1959|     ],
1960|     droppedActions: [
1961|       ...actionsParsed.droppedRows,
1962|       ...validationDropped('actions', actionsParsed.rows, actionsValidated, (row) => ({
1963|         exDate: row.exDate,
1964|         actionType: row.actionType,
1965|       })),
1966|     ],
1967|     // Fix-2 N-15: dropped price rows reach the split/distribution checks
1968|     // whose windows or intervals cover their dates.
1969|     droppedPrices: [
1970|       ...pricesParsed.droppedRows,
1971|       ...validationDropped('prices', pricesParsed.rows, pricesValidated, (row) => ({
1972|         date: row.date,
1973|       })),
1974|     ],
1975| 45:  theoreticalMultiplier?: Decimal;
1976| 199:      interpretation.theoreticalMultiplier = product;
1977| 201:    if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
1978| 202:      interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
1979| 213:    const { theoreticalMultiplier } = interpretation;
1980| 214:    if (mObserved === undefined || theoreticalMultiplier === undefined) continue;
1981| 216:      mObserved, theoreticalMultiplier, DISTRIBUTION_MATCH_TOLERANCE_PCT,
1982| 374:  droppedAffecting: readonly AffectingDroppedRow[],
1983| 380:  const dropped = droppedAffecting.map(({ entry }) => entry);
1984| 511:  const reliableCashDropped = droppedAffecting.filter(({ entry }) =>
1985| 514:  const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
1986| 588:    if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1987| 592:      expected: decimalToString(interpretation.theoreticalMultiplier),
1988| 633:        `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
1989| 661:    if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
1990| 666:      expected: decimalToString(interpretation.theoreticalMultiplier),
1991| 678:        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1992| 696:        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
1993| 741:      `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
1994| 1019:      const cumulative = !chainBroken && previous !== undefined && interpretation.theoreticalMultiplier !== undefined
1995| 1020:        ? previous.mul(interpretation.theoreticalMultiplier)
1996| 102:  it('Q0 control: clean fixture splits are CONSISTENT', async () => {
1997| 112:  it('Q1 symbol malformed + date reliable: date-bounded cross-symbol downgrade, disjoint window untouched', async () => {
1998| 130:  it('Q2 symbol reliable + date calendar-invalid: symbol-bounded downgrade only', async () => {
1999| 140:  it('Q3 ragged missing trailing fields: all attribution unreliable, every window downgrades', async () => {
2000| 152:  it('Q4 ragged extra trailing field: all attribution unreliable', async () => {
2001| 161:  it('Q5 reliable symbol+date outside full window: no over-downgrade, certain wording inside', async () => {
2002| 181:  it('Q6 action_type malformed as sole error: split and distribution both downgrade', async () => {
2003| 213:  it('Q7 dropped cash, symbol unreliable + reliable date outside interval: no downgrade', async () => {
2004| 221:  it('Q8 dropped cash, symbol unreliable + reliable date inside interval: downgrade with may-fall wording', async () => {
2005| 231:  it('Q9 dropped cash, symbol reliable + date unreliable: only that symbol downgrades', async () => {
2006| 253:  it('Q10 unterminated first data record swallows the tail; rowCount reconciles', async () => {
2007| 279:  it('Q11 unterminated at tail with no swallowed lines: alignment unprovable, every symbol downgrades', async () => {
2008| 303:  it('Q12 swallowed lines with CRLF inside the quote keep physical line numbers', async () => {
2009| 315:  it('Q13 deviation-1 narrowed: early quote makes first record and swallowed tail fully unreliable', async () => {
2010| 322:  it('a multi-layer header rejection reports encountered records as unprocessed', () => {
2011| 334:  it('a header tokenizer error still counts encountered data records', () => {
2012| 
2013| exec
2014| /bin/bash -lc "cat >/tmp/r5.cjs <<'EOF'
2015| const fs=require('fs'),es=require(process.cwd()+'/node_modules/esbuild')
2016| es.buildSync({stdin:{contents:"'`export * from '"'./src/io/csv';export * from './src/core/types';export * from './src/worker/audit.worker'"'`,resolveDir:process.cwd()},bundle:true,platform:'"'node',outfile:'/tmp/r5b.cjs'})
2017| let b=fs.readFileSync('/tmp/r5b.cjs','utf8');fs.writeFileSync('/tmp/r5b.cjs',b+'\\nmodule.exports.t=tokenizeCsv;')
2018| const {handleAuditRequest,DEFAULT_AUDIT_CONFIG,t,parseActionsCsv,parsePricesCsv,parseIntradayCsv}=require('./r5b.cjs')
2019| let H=['symbol,date,open,high,low,close,adj_close,volume','symbol,ex_date,action_type,cash_amount,split_num,split_den','symbol,session_date,timestamp,session,open,high,low,close,volume'],S=['X','Y'],D='2026-03-10',P=S.flatMap(s=>[s+',2026-03-09,100,100,100,100,100,1',s+','+D+',50,50,50,50,50,2']),A=S.map(s=>s+','+D+',stock_split,,2,1'),I=S.map(s=>s+','+D+','+D+'T10:00:00Z,regular,50,50,50,50,2'),C=S.map(s=>s+','+D+',cash_dividend,2,,'),B=P.map(x=>x.replace('50,50,50,50,50,2','100,100,100,100,102,1'))
2020| async function run(k,p=P,a=A,i=I,h=H){
2021| let r;await handleAuditRequest({type:'AUDIT',requestId:k,config:{...DEFAULT_AUDIT_CONFIG,priceBasis:'UNADJUSTED',volumeBasis:'UNADJUSTED',adjCloseSemantics:'TOTAL_RETURN_ADJUSTED',dividendsFieldSemantics:'ORDINARY_ONLY'},files:[p,a,i].map((z,j)=>({role:['prices','actions','intraday'][j],fileName:'f'+j,bytes:new TextEncoder().encode([h[j],...z].join('\\n')).buffer}))},x=>{if(x.type==='RESULT')r=x.report})
2022| fs.writeFileSync('/tmp/out'+k,JSON.stringify(r));console.log(k,r.findings.filter(f=>['SPLIT','DISTRIBUTION','SESSION'].includes(f.category)).map(f=>f.symbol+f.category.slice(0,2)+f.status[0]).join(' '))}
2023| ;(async()=>{
2024| for(let [j,x] of ['X,@,1,1,1,1,1,\"2','Y,X,@,\"bad','\"X,@,1','Y,X,@,1,1,1,1,1,\"2','X,@,1','X,@,1,1,1,1,1,2,3','X,@,1,1,1,1,1,\"2\\nY,abc','X,@,1,1,1,1,1,bad','\"X\"z,@,1,1,1,1,1,2','X,bad,1,1,1,1,1,2'].entries())await run(j,[...P,x.replace('@',D)])
2025| for(let [j,x] of ['X,@,stock_split,,-2,1','X,@,mistyped,2,,','X,2026-03-09,stock_split,,-2,1','','X,@,stock_split,,2,1','X,@,stock_split,,2,\"1','Y,X,@,\"bad'].entries())await run('h'+j,P,x?[x.replace('@',D)]:[],[])
2026| await run('u',P,['x'],[],[H[0],'foo',H[2]])
2027| for(let [j,a] of [['X,@,cash_dividend,bad,,','X,@,mistyped,2,,'],[...C,'X,@,cash_dividend,bad,,'],[...C,'Y,X,@,cash_dividend,2,,\"bad'],['X,@,mistyped,2,,'],['X,@,cash_dividend,bad,,','Y,X,@,\"bad'],[...C,'X,@,cash_dividend,2,,\"bad']].entries())await run('d'+j,B,a.map(x=>x.replace('@',D)),[])
2028| await run('i',P,A,[...I,I[0].slice(0,-1)+'\"2'])
2029| for(let x of ['ab\"c,d,e','a,\"b\"\"c,d','\"a\"b,\"c\"d,\"e','\"a,b,c'])console.log(t(x).map(y=>[y.fieldCount,y.unterminatedFieldIndex,y.errors.map(e=>e.fieldIndex)]))
2030| })()
2031| EOF
2032| node /tmp/r5.cjs; head -c 650 /tmp/outh2" in /home/hatch/workspace/p048-establishment-r5
2033|  succeeded in 483ms:
2034| 0 XSPI YSPC XSEI YSEC
2035| 1 XSPI YSPI XSEI YSEI
2036| 2 XSPI YSPI XSEI YSEI
2037| 3 XSPI YSPI XSEI YSEI
2038| 4 XSPI YSPI XSEI YSEI
2039| 5 XSPI YSPI XSEI YSEI
2040| 6 XSPI YSPI XSEI YSEI
2041| 7 XSPI YSPC XSEI YSEC
2042| 8 XSPI YSPI XSEI YSEI
2043| 9 XSPI YSPC XSEI YSEC
2044| h0 XSPS YSPS
2045| h1 XSPS YSPS XDII
2046| h2 XSPS YSPS
2047| h3 XSPS YSPS
2048| h4 XSPC YSPS
2049| h5 XSPS YSPS
2050| h6 XSPS YSPS
2051| u XSPS YSPS
2052| d0 XDII
2053| d1 XDII YDIC
2054| d2 XDII YDII
2055| d3 XDII
2056| d4 XDII
2057| d5 XDII YDIC
2058| i XSPC YSPC XSEI YSEC
2059| [ [ 3, undefined, [] ] ]
2060| [ [ 2, 1, [ 1 ] ] ]
2061| [ [ 3, 2, [ 0, 1, 2 ] ] ]
2062| [ [ 1, 0, [ 0 ] ] ]
2063| {"schemaVersion":"actionaudit.report/v1","appVersion":"0.1.0","createdAt":"2026-12-13T05:36:46.281Z","inputManifest":[{"role":"prices","fileName":"f0","byteSize":178,"rowCount":4,"sha256":"2760c7c6642fe197f197ec0719fbeee5524c12d75bb1696c863f5971e477e4b0"},{"role":"actions","fileName":"f1","byteSize":89,"rowCount":1,"sha256":"d3f5c168bfc54071400e571588f7a2ba649b0de445c2d227f55ae87f9fa7933b"},{"role":"intraday","fileName":"f2","byteSize":64,"rowCount":0,"sha256":"6a82949ee6234dd1f5a28b0ee62eec6a14db10a57f700a6edd7e6e9d0d3d035b"}],"config":{"priceBasis":"UNADJUSTED","volumeBasis":"UNADJUSTED","adjCloseSemantics":"TOTAL_RETURN_ADJUSTED","dividend
2064| exec
2065| /bin/bash -lc "python3 - <<'PY'
2066| import json
2067| for k in 'h2 h0 h1 h3 u d0 d1 d4 6'.split():
2068|  f=next(x for x in json.load(open('/tmp/out'+k))['findings'] if x['symbol']=='X' and x['category'] in ('SPLIT','DISTRIBUTION'))
2069|  print(k,f['hypothesis'],f.keys() if k=='6' else '')
2070|  for a in f['counterEvidence']+f['supportingEvidence']:
2071|   if 'RECORD' in a['formulaId'] or 'DROP' in a['formulaId']: print(a['formulaId'],a['observed'], a['explanation'][:205],a['rowRefs'][:4])
2072| PY
2073| grep -nE 'interpretations =|theory|amountsMissing|missingAmount|actionRefs|droppedSplit' src/core/distribution-audit.ts |tail -30; grep -nE 'rowCount|unavailable|TOO_MANY' src/io/csv.ts|tail -16; grep -n 'it(' tests/unit/repro-r4-coordinator.test.ts|sed -n '15,20p'" in /home/hatch/workspace/p048-establishment-r5
2074|  succeeded in 164ms:
2075| h2 X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. 
2076| SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD split action record provided but dropped (INVALID_SPLIT_RATIO at row 2) A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split. [{'file': 'actions:f1', 'row': 2}]
2077| SPLIT.DROPPED_ROWS INVALID_SPLIT_RATIO at row 2 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input. [{'file': 'actions:f1', 'row': 2}]
2078| h0 X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. 
2079| SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD split action record provided but dropped (INVALID_SPLIT_RATIO at row 2) A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split. [{'file': 'actions:f1', 'row': 2}]
2080| SPLIT.DROPPED_ROWS INVALID_SPLIT_RATIO at row 2 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input. [{'file': 'actions:f1', 'row': 2}]
2081| h1 X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
2082| SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN split record existence undetermined (dropped action rows: UNKNOWN_ACTION_TYPE at row 2) Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be co [{'file': 'actions:f1', 'row': 2}]
2083| SPLIT.DROPPED_ROWS UNKNOWN_ACTION_TYPE at row 2 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input. [{'file': 'actions:f1', 'row': 2}]
2084| h3 X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 
2085| SPLIT.HYPOTHESIS.NO_ACTION_RECORD no split action record No corporate action record declares a split at this date, so the jump cannot be confirmed as a split. [{'file': 'prices:f0', 'row': 2}, {'file': 'prices:f0', 'row': 3}]
2086| u X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record (the actions file is unavailable: MISSING_SYMBOL). 
2087| SPLIT.HYPOTHESIS.NO_ACTION_RECORD no usable split action record (actions file unavailable: MISSING_SYMBOL) The actions file is unavailable, so no usable corporate action record can be consulted for this date and the jump cannot be confirmed as a split. [{'file': 'prices:f0', 'row': 2}, {'file': 'prices:f0', 'row': 3}]
2088| d0 X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.9803921568627450980392156863 (distribution amounts unknown: no usable cash distribution record). 
2089| DIST.DROPPED_ACTION INVALID_NUMBER at row 2; UNKNOWN_ACTION_TYPE at row 3 2 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged. [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}]
2090| DIST.ACTION_RECORD amounts unknown (no usable cash distribution record) Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation; additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown. [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}]
2091| d1 X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.9803921568627450980392156863 (ordinary 2, capital gain 0). 
2092| DIST.DROPPED_ACTION INVALID_NUMBER at row 4 1 dropped action row(s) falls in the interval and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged. [{'file': 'actions:f1', 'row': 4}]
2093| DIST.ACTION_RECORD cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts) Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts. [{'file': 'actions:f1', 'row': 2}]
2094| d4 X distribution ex-date 2026-03-10: observed Adj Close multiplier 0.9803921568627450980392156863 (distribution amounts unknown: no usable cash distribution record). 
2095| DIST.DROPPED_ACTION INVALID_NUMBER at row 2; PARSE_UNTERMINATED_QUOTE at row 3 2 dropped action row(s) falls in the interval (row 2) and may fall in the interval (attribution unknown) (row 3) and bear on this distribution; they were dropped during parsing or validation, so the total  [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}]
2096| DIST.ACTION_RECORD amounts unknown (no usable cash distribution record) Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation; additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown. [{'file': 'actions:f1', 'row': 2}, {'file': 'actions:f1', 'row': 3}]
2097| 6 X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). dict_keys(['id', 'category', 'status', 'severity', 'symbol', 'eventDate', 'hypothesis', 'supportingEvidence', 'counterEvidence', 'alternatives', 'missingEvidence'])
2098| SPLIT.DROPPED_ROWS PARSE_UNTERMINATED_QUOTE at row 6; PARSE_UNTERMINATED_QUOTE at row 7 2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 7), so the window medians were computed from incomplete input. [{'file': 'prices:f0', 'row': 6}, {'file': 'prices:f0', 'row': 7}]
2099| SPLIT.ACTION_RECORD 2:1 The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10. [{'file': 'actions:f1', 'row': 2}]
2100| 54:  actionRefs: RowRef[];
2101| 182:  theoryComputable = true,
2102| 184:  const interpretations = INTERPRETATION_KINDS.map((kind) => {
2103| 190:    // Fix-2 N-07: a missing amount (or another theory-breaking input)
2104| 194:    if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
2105| 375:  droppedSplitsAffecting: readonly AffectingDroppedRow[],
2106| 381:  const droppedSplits = droppedSplitsAffecting.map(({ entry }) => entry);
2107| 388:  const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
2108| 432:  const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
2109| 478:  const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
2110| 479:  const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
2111| 485:  const splitFactorUnknown = droppedSplits.length > 0;
2112| 488:  const theoryBroken = missingAmount || currencyConflict || ordinaryNegative;
2113| 489:  const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
2114| 490:  const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, !theoryBroken);
2115| 505:  const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
2116| 536:    rowRefs: actionRefs,
2117| 605:      rowRefs: actionRefs,
2118| 620:      rowRefs: actionRefs,
2119| 638:  if (droppedSplits.length > 0) {
2120| 641:      observed: droppedSplits.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
2121| 642:      rowRefs: droppedSplitRefs,
2122| 644:        `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
2123| 712:      rowRefs: actionRefs,
2124| 751:  if (droppedSplits.length > 0) {
2125| 753:      `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
2126| 754:      + `and were dropped before the audit (${droppedSplits.map((entry) => entry.code).join(', ')}); `
2127| 798:    actionRefs,
2128| 337:  result.unavailableCode = 'FILE_TOO_LARGE';
2129| 434:    result.unavailableCode = 'EMPTY_FILE';
2130| 442:    result.unavailableCode = 'EMPTY_FILE';
2131| 445:  // Fix-3 M-07 + fix-4 K-07 rowCount contract: counting and per-row
2132| 448:  // cell is blank. dataRowCount (the manifest rowCount) is the
2133| 482:    result.unavailableCode = primary.code;
2134| 499:    result.unavailableCode = 'MULTI_LAYER_HEADER';
2135| 504:      'TOO_MANY_ROWS',
2136| 508:    result.unavailableCode = 'TOO_MANY_ROWS';
2137| 514:    // Header structure rejection: the file as a whole is unavailable
2138| 516:    result.unavailableCode = result.issues.find((issue) => issue.severity === 'ERROR')?.code
2139| 847:    result.unavailableCode = 'INVALID_UTF8';
2140| 357:  it('Q14 duplicate valid dailies: INDETERMINATE in both file orders, citing the dropped row', async () => {
2141| 373:  it('Q15 first daily invalid (OHLC), second valid: session INDETERMINATE, validation CONFIRMED', async () => {
2142| 388:  it('Q16 parse-dropped daily (bad volume) also reaches session, scoped by reliable date', async () => {
2143| 412:  it('Q17 actions over row limit: hypothesis states unavailability, never asserts absence', async () => {
2144| 434:  it('Q18 prices invalid UTF-8: report stays valid, checks INDETERMINATE with file-level evidence', async () => {
2145| 459:  it('Q19 intraday header error: no session checks synthesized, file fact carried by validation + limitations', async () => {
2146| 
2147| exec
2148| /bin/bash -lc "sed -n '384,392p;430,438p;870,900p' src/core/distribution-audit.ts; sed -n '455,504p' src/io/csv.ts; sed -n '230,252p' src/worker/audit.worker.ts; sed -n '120,145p' src/core/audit.ts; grep -nE 'drop|session date' src/core/session-audit.ts|head -17; grep -n 'noteDropped' src/io/csv.ts; grep -n 'test\\|it(' tests/unit/export.test.ts|head; grep -n '50000\\|250000\\|jump\\|shock' scripts/*perf*; for k in 0 6 d0 d1 d4 i; do python3 -c \"import json; f=next(x for x in json.load(open('/tmp/out"'$k'"'))['findings'] if x['status']=='INDETERMINATE' and x['category']"'!='"'VALIDATION');print('"'$k'"',[(a['formulaId'],a['explanation'][:170],a['rowRefs']) for a in f['counterEvidence']+f['supportingEvidence'] if 'DROP' in a['formulaId'] or 'DIST.ACTION' in a['formulaId']])\"; done" in /home/hatch/workspace/p048-establishment-r5
2149|  succeeded in 515ms:
2150|   // Fix-2 N-03: a synthetic group whose cash rows were all dropped has
2151|   // no surviving action rows; its evidence cites the dropped rows
2152|   // instead of an empty reference list.
2153|   const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
2154|   const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
2155|   const { prevRow, exRow } = cluster;
2156|   const intervalExDates = cluster.groups.map((entry) => entry.exDate);
2157|   const joint = cluster.groups.length > 1;
2158| 
2159|   const clusterReturnOfCapital = amountOf(clusterActions, 'return_of_capital');
2160|   const clusterCapitalGain = amountOf(clusterActions, 'capital_gain_distribution');
2161|   const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
2162|     || dropped.length > 0;
2163| 
2164|   const currencies = new Set<string>();
2165|   for (const action of clusterActions) if (action.currency !== undefined) currencies.add(action.currency);
2166|   if (prevRow?.currency !== undefined) currencies.add(prevRow.currency);
2167|   if (exRow?.currency !== undefined) currencies.add(exRow.currency);
2168|     entry.reliableActionType && entry.actionType !== undefined
2169|     && SPLIT_ACTION_TYPES.has(entry.actionType);
2170|   const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
2171|   const splitDropped = droppedActions.filter(isReliableSplit);
2172|   const droppedByKey = new Map<string, DroppedRow[]>();
2173|   const unattributable: DroppedRow[] = [];
2174|   for (const entry of cashDropped) {
2175|     if (entry.reliableSymbol && entry.symbol !== undefined
2176|       && entry.reliableDate && entry.exDate !== undefined) {
2177|       const key = `${entry.symbol}\u0000${entry.exDate}`;
2178|       const list = droppedByKey.get(key) ?? [];
2179|       list.push(entry);
2180|       droppedByKey.set(key, list);
2181|       if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
2182|         groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
2183|       }
2184|     } else {
2185|       unattributable.push(entry);
2186|     }
2187|   }
2188|   groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
2189| 
````

