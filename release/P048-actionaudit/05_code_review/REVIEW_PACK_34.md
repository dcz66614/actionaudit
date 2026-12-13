## evidence/review/astra_output_round4.txt (part 3/4)
SHA-256: 14b827c6a396280a2ca11bfb625c2b7db64302cedb9d949d5d1aa5ec9404ca65
Bytes: 312702
Lines: 5116
Part: 3/4, lines 2984-4909

````text
2984| for(let rev of [false,true])await run('invalid'+rev,[P,...(rev?[x,z+'50,40,50,50,50,2']:[z+'50,40,50,50,50,2',x])],null,[I,i[1]])
2985| await run('mixed',f,[...g,z+'cash_dividend,bad,,',',bad,cash_dividend,2,,'],null,true)
2986| await run('multi',[P,x],null,[I,i[1],'\"Y\"z,\"2026-\"03-10,\"bad\\r\\nX,bad'],true)
2987| await run('large',[P,x.slice(0,-1)+'123456789012345678901234567891'],null,[I,i[1].slice(0,-1)+'123456789012345678901234567891'],true)
2988| await run('badD',[P,x],[A,z+'stock_split,,2,-1'],null,true)
2989| EOF
2990| sed -i '/"'^console.log(n/i if(["K2","K3","K4"].includes(n))console.log(n,JSON.stringify(R.findings.filter(h=>h.symbol!="Y").map(h=>[h.code,h.summary,...[...h.supportingEvidence,...h.counterEvidence].filter(e=>/NO_ACTION|ACTION_RECORD|TOO_MANY/.test(e.formulaId))])))'"' /tmp/p.ts
2991| bash /tmp/runit|sed -n '/K1s/,"'$p'"'; grep -n '.*' src/core/evidence.ts|sed -n '118,136p'; grep -n '.*' src/io/csv.ts|sed -n '525,531p;590,614p'; grep -n 'manifest\\|expect' tests/unit/worker.test.ts|head -12" in /home/hatch/workspace/p048-establishment-r4
2992|  succeeded in 466ms:
2993| 
2994|   ../../../../tmp/p.mjs  208.7kb
2995| 
2996| ⚡ Done in 22ms
2997| K1s SPX:CONS SPY:INDEp22?+ SEX:CONS SEY:INDEp22?+ PARSE_UNTERMINATED_QUOTE [
2998|   [
2999|     'File prices:prices had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3000|   ],
3001|   [ 'The window and basis declarations are complete.' ],
3002|   [ [ 'prices', 21 ], [ 'actions', 2 ], [ 'intraday', 2 ] ]
3003| ]
3004| K1d DIX:CONS DIY:INDEa4?+ PARSE_UNTERMINATED_QUOTE [
3005|   [
3006|     'File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3007|   ],
3008|   [
3009|     'The distribution inputs and semantics declarations are complete.'
3010|   ],
3011|   [ [ 'prices', 4 ], [ 'actions', 3 ] ]
3012| ]
3013| K1i SPX:INDE SEX:CONS PARSE_UNTERMINATED_QUOTE [
3014|   [
3015|     'File intraday:intraday had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3016|   ],
3017|   [
3018|     'The price window needs rows both before and on or after the ex-date.'
3019|   ],
3020|   [ [ 'prices', 1 ], [ 'actions', 1 ], [ 'intraday', 2 ] ]
3021| ]
3022| K1c SPX:INDEp22?+ SPY:INDEp22?+ SEX:INDEp22?+ SEY:INDEp22?+ RAGGED_ROW [
3023|   [
3024|     'File prices:prices had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3025|   ],
3026|   [
3027|     '1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (RAGGED_ROW); the window input is incomplete.'
3028|   ],
3029|   [ [ 'prices', 21 ], [ 'actions', 2 ], [ 'intraday', 2 ] ]
3030| ]
3031| K2 [["SPLIT_LIKE_JUMP_NO_RECORD",null,{"formulaId":"SPLIT.HYPOTHESIS.NO_ACTION_RECORD","observed":"no split action record","rowRefs":[{"file":"prices:prices","row":2},{"file":"prices:prices","row":3},{"file":"prices:prices","row":4},{"file":"prices:prices","row":5},{"file":"prices:prices","row":6},{"file":"prices:prices","row":7},{"file":"prices:prices","row":8},{"file":"prices:prices","row":9},{"file":"prices:prices","row":10},{"file":"prices:prices","row":11}],"explanation":"No corporate action record declares a split at this date, so the jump cannot be confirmed as a split."}],["INVALID_SPLIT_RATIO",null]]
3032| K2 SPX:SUSPa2!+ SPY:SUSP INVALID_SPLIT_RATIO [
3033|   [
3034|     'File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3035|   ],
3036|   [
3037|     'A corporate action record for the suspected split is missing.',
3038|     '1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.'
3039|   ],
3040|   [ [ 'prices', 20 ], [ 'actions', 1 ] ]
3041| ]
3042| K3 [["SPLIT_LIKE_JUMP_NO_RECORD",null,{"formulaId":"SPLIT.HYPOTHESIS.NO_ACTION_RECORD","observed":"no split action record","rowRefs":[{"file":"prices:prices","row":2},{"file":"prices:prices","row":3},{"file":"prices:prices","row":4},{"file":"prices:prices","row":5},{"file":"prices:prices","row":6},{"file":"prices:prices","row":7},{"file":"prices:prices","row":8},{"file":"prices:prices","row":9},{"file":"prices:prices","row":10},{"file":"prices:prices","row":11}],"explanation":"No corporate action record declares a split at this date, so the jump cannot be confirmed as a split."}],[null,null,{"formulaId":"DIST.ACTION_RECORD","observed":"cashDividend=0, ordinary=0, capitalGain=0, returnOfCapital=0, unknown=0","rowRefs":[{"file":"actions:actions","row":2}],"explanation":"Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown."}],["INVALID_CSV",null]]
3043| K3 SPX:SUSPa2!+ SPY:SUSP DIX:INDEa2!+ INVALID_CSV [
3044|   [
3045|     'File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3046|   ],
3047|   [
3048|     'A corporate action record for the suspected split is missing.',
3049|     '1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_CSV); the window input is incomplete.'
3050|   ],
3051|   [ [ 'prices', 20 ], [ 'actions', 1 ] ]
3052| ]
3053| K4 [["TOO_MANY_SYMBOLS",null,{"formulaId":"VALIDATION.TOO_MANY_SYMBOLS","observed":"Received 21 symbols. The limit is 20.","rowRefs":[{"file":"prices:prices","row":1}],"explanation":"The issue named no source file or row, so the reference points at the header row (row 1) of prices:prices; no data row is asserted."}]]
3054| K4 TOO_MANY_SYMBOLS [
3055|   [
3056|     'At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.'
3057|   ],
3058|   undefined,
3059|   [ [ 'prices', 21 ] ]
3060| ]
3061| invalidfalse SEX:INDEp2!+  
3062| invalidtrue SEX:INDEp3!+  
3063| mixed DIX:INDEa4+a5?+ DIY:INDEa5?+ INVALID_NUMBER INVALID_DATE MISSING_SYMBOL [
3064|   [
3065|     'File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3066|   ],
3067|   [
3068|     'A cash distribution record is missing its cash amount.',
3069|     '2 dropped action row(s) may fall in the interval (attribution unknown) and were dropped before the audit (INVALID_NUMBER, MISSING_SYMBOL); their amounts are unknown.'
3070|   ],
3071|   [ [ 'prices', 4 ], [ 'actions', 4 ] ]
3072| ]
3073| multi SEX:INDEi3+i4?+ PARSE_UNTERMINATED_QUOTE [
3074|   [
3075|     'File intraday:intraday had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3076|   ],
3077|   [
3078|     '2 dropped intraday row(s) may belong to this session date (attribution unknown) and were dropped before the audit (PARSE_UNTERMINATED_QUOTE, PARSE_UNTERMINATED_QUOTE); their session labels and values are unavailable.'
3079|   ],
3080|   [ [ 'prices', 1 ], [ 'intraday', 3 ] ]
3081| ]
3082| large SEX:CONS [
3083|   [
3084|     'Raw input data is not modified; the report only describes the supplied rows.'
3085|   ],
3086|   [ 'Session labels, timestamps, and the daily bar are complete.' ],
3087|   [ [ 'prices', 1 ], [ 'intraday', 1 ] ]
3088| ]
3089| badD INVALID_SPLIT_RATIO [
3090|   [
3091|     'File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3092|   ],
3093|   undefined,
3094|   [ [ 'prices', 1 ], [ 'actions', 1 ] ]
3095| ]
3096| 118:    : '';
3097| 119:  // Fix-3 M-04: an unavailable actions file supports only "no usable
3098| 120:  // record", never the assertion that no record exists.
3099| 121:  const recordNote = hypothesis.actionsUnavailableCode !== undefined
3100| 122:    ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
3101| 123:    : 'with no split action record.';
3102| 124:  return (
3103| 125:    `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
3104| 126:    + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
3105| 127:    + recordNote
3106| 128:  );
3107| 129:}
3108| 130:
3109| 131:function splitCode(status: AuditStatus): string | undefined {
3110| 132:  return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
3111| 133:}
3112| 134:
3113| 135:/**
3114| 136: * Assembles SPLIT findings with the coordinator's deduplication rule:
3115| 525:    const alignmentUnreliable = detail?.swallowed === true
3116| 526:      || (cells.length !== header.length
3117| 527:        && detail?.tokenized?.unterminatedFieldIndex === undefined);
3118| 528:    const fieldClean = (field: string): boolean => {
3119| 529:      if (alignmentUnreliable) return false;
3120| 530:      const tokenized = detail?.tokenized;
3121| 531:      if (tokenized === undefined) return true;
3122| 590:      // swallowed input propagates conservatively instead of
3123| 591:      // vanishing. The PARSE_UNTERMINATED_QUOTE issue stays anchored
3124| 592:      // at the first line.
3125| 593:      const primary = primaryTokenizerError(tokenized);
3126| 594:      record.error(primary.code, primary.message);
3127| 595:      noteDropped(cells, sourceRow, primary.code, { tokenized });
3128| 596:      for (const swallowedLine of tokenized.swallowedLines) {
3129| 597:        noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
3130| 598:      }
3131| 599:      continue;
3132| 600:    }
3133| 601:    if (cells.length !== header.length) {
3134| 602:      record.error('RAGGED_ROW', `The row has ${cells.length} cells. The header has ${header.length} columns.`);
3135| 603:      noteDropped(cells, sourceRow, 'RAGGED_ROW');
3136| 604:      continue;
3137| 605:    }
3138| 606:    const issueCount = result.issues.length;
3139| 607:    const row = readRow(record);
3140| 608:    if (row !== undefined && result.issues.length === issueCount) {
3141| 609:      result.rows.push(row);
3142| 610:    } else {
3143| 611:      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
3144| 612:    }
3145| 613:  }
3146| 614:  return result;
3147| 3:import { describe, expect, it } from 'vitest';
3148| 39:    expect(progress.length).toBeGreaterThanOrEqual(3);
3149| 41:    expect(percents).toEqual([...percents].sort((a, b) => a - b));
3150| 42:    expect(progress.every((r) => r.requestId === 'w-aa05')).toBe(true);
3151| 45:    if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
3152| 46:    expect(validateAuditReportShape(result.report)).toEqual([]);
3153| 47:    expect(result.report.inputManifest.map((entry) => entry.role)).toEqual(['prices', 'actions']);
3154| 48:    expect(result.report.inputManifest[0]?.rowCount).toBe(4);
3155| 51:    expect(distribution.some((f) => f.status === 'INDETERMINATE' && f.eventDate === '2026-06-15')).toBe(true);
3156| 53:    expect(result.timeline).toHaveLength(1);
3157| 55:    expect(series?.symbol).toBe('SYNTH');
3158| 56:    expect(series?.points).toHaveLength(4);
3159| 
3160| exec
3161| /bin/bash -lc "sed -n '218,244p' src/core/types.ts; sed -n '212,244p' src/core/evidence.ts; grep -nE 'no .*record|No .*record|without .*record' src/core/{split-audit,evidence}.ts; sed -n '462,489p' tests/unit/repro-r3-coordinator.test.ts; grep -nE 'N-14|N-11|R-04|R-05' 05_code_review/REVIEW_REPORT_R3.md|head -9; grep 'SPLIT_WINDOW_SIZE' src/core/split-audit.ts|head; grep -n 'split_num\\|integer' docs/DATA_DICTIONARY.md|head -4; git diff --stat" in /home/hatch/workspace/p048-establishment-r4
3162|  succeeded in 0ms:
3163|  * format (calendar-valid for dates), and unpolluted by a malformed or
3164|  * unterminated quote; a ragged record (cell count differing from the
3165|  * header) makes every attribution field unreliable because alignment is
3166|  * guesswork. Value fields carry a value only when the matching
3167|  * reliability flag is true; propagation scopes by reliable fields only
3168|  * and treats an unreliable field as unknown (conservative), never as
3169|  * the recovered guess.
3170|  */
3171| export interface DroppedRow {
3172|   /** File role the dropped record came from (fix-2: structured propagation). */
3173|   role: FileRole;
3174|   /** Source file identity the dropped record came from. */
3175|   file: string;
3176|   /** One-based physical CSV line where the dropped record starts. */
3177|   row: number;
3178|   /** Issue code that caused the drop. */
3179|   code: string;
3180|   /** Symbol, present only when reliableSymbol is true. */
3181|   symbol?: string;
3182|   /** Price-row date (role 'prices'), present only when reliableDate is true. */
3183|   date?: string;
3184|   /** Intraday session date (role 'intraday'), present only when reliableDate is true. */
3185|   sessionDate?: string;
3186|   /** Action ex-date (role 'actions'), present only when reliableDate is true. */
3187|   exDate?: string;
3188|   /** Lowercased action_type, present only when reliableActionType is true. */
3189|   actionType?: string;
3190|   for (const hypothesis of hypotheses) {
3191|     if (hypothesis.hasActionRecord) continue;
3192|     const fallbackRefs = [...hypothesis.preRowRefs, ...hypothesis.postRowRefs];
3193|     drafts.push({
3194|       category: 'SPLIT',
3195|       code: SPLIT_LIKE_JUMP_NO_RECORD,
3196|       status: hypothesis.conclusion,
3197|       severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
3198|       symbol: hypothesis.symbol,
3199|       eventDate: hypothesis.eventDate,
3200|       hypothesis: splitNoRecordHypothesisText(hypothesis),
3201|       supportingEvidence: ensureEvidence(
3202|         hypothesis.supportingEvidence, fallbackRefs,
3203|         'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
3204|       ),
3205|       counterEvidence: ensureEvidence(
3206|         hypothesis.counterEvidence, fallbackRefs,
3207|         'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
3208|       ),
3209|       alternatives: ensureStrings(
3210|         hypothesis.alternatives,
3211|         'A genuine market price shock can move the price by a split-like ratio.',
3212|       ),
3213|       missingEvidence: ensureStrings(
3214|         hypothesis.missingEvidence,
3215|         'A corporate action record for the suspected split is missing.',
3216|       ),
3217|     });
3218|   }
3219| 
3220|   return drafts;
3221| }
3222| 
3223| src/core/split-audit.ts:502:// weak corroboration, and without an explicit action record the conclusion
3224| src/core/split-audit.ts:559:   * record, never that no record exists.
3225| src/core/split-audit.ts:783:  // hypothesis must not assert that no record exists — only that no
3226| src/core/split-audit.ts:788:      ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
3227| src/core/split-audit.ts:789:      : 'no split action record',
3228| src/core/split-audit.ts:792:      ? 'The actions file is unavailable, so no usable corporate action record can be '
3229| src/core/split-audit.ts:794:      : 'No corporate action record declares a split at this date, so the jump '
3230| src/core/split-audit.ts:799:      ? 'No usable corporate action record is available for the suspected split '
3231| src/core/split-audit.ts:886:    // Hard cap (Book §0.3): without an action record a split-like jump is at
3232| src/core/evidence.ts:25:/** Finding code for a split-like jump with no corporate action record. */
3233| src/core/evidence.ts:120:  // record", never the assertion that no record exists.
3234| src/core/evidence.ts:122:    ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
3235| src/core/evidence.ts:123:    : 'with no split action record.';
3236| src/core/evidence.ts:139: * no anchoring hypothesis stand alone, and record-less hypotheses are
3237| src/core/evidence.ts:506:        explanation: 'No counter-evidence was recorded for this validation issue.',
3238|   it('theoretical cumulative breaks when an interval endpoint may be displaced', async () => {
3239|     // Interval 1 (ex 03-10): a second 03-09 price row was dropped, so
3240|     // which row is P_prev is contested; the theoretical link uses the
3241|     // surviving row's close. Spec-correct per the R-16 principle: a
3242|     // link computed from contested endpoints must not silently feed
3243|     // the cumulative theoretical chain. (Cumulative values are
3244|     // check-level math compared by oracle parity; they are not
3245|     // currently rendered into findings, so this probes the math
3246|     // contract directly.)
3247|     const { checkDistributionEvents } = await import('../../src/core/distribution-audit');
3248|     const { parseActionsCsv, parsePricesCsv } = await import('../../src/io/csv');
3249|     const prices = parsePricesCsv([PRICE_HEADER,
3250|       'X,2026-03-09,100,100,100,100,98,1',
3251|       'X,2026-03-09,abc,100,100,100,100,1',
3252|       'X,2026-03-10,100,100,100,100,100,1',
3253|       'X,2026-03-11,100,100,100,100,100,1'].join('\n'), 'prices:prices.csv');
3254|     const actions = parseActionsCsv([ACTION_HEADER,
3255|       'X,2026-03-10,cash_dividend,2,,',
3256|       'X,2026-03-11,cash_dividend,3,,'].join('\n'), 'actions:actions.csv');
3257|     const checks = checkDistributionEvents(
3258|       prices.rows, actions.rows, DECLARED, actions.droppedRows, prices.droppedRows,
3259|     );
3260|     const second = checks.find((c) => c.exDate === '2026-03-11');
3261|     expect(second).toBeDefined();
3262|     const total = second!.interpretations.find((i) => i.kind === 'TOTAL');
3263|     expect(total?.cumulativeTheoreticalMultiplier).toBeUndefined();
3264|   });
3265| });
3266| 29:21 条裁定汇总：FIXED 16、PARTIALLY_FIXED 5（R-04、R-05、N-02、N-11、N-14）、NOT_FIXED 0。fix-2 的传播架构在单点路径上成立（协调员 16 项对照探针与 Astra 20 组矩阵中 15 组正确），残余缺陷集中在**归属可靠性的组合面**：同一记录多个畸形字段（M-01）、未终止引号吞并后续记录（M-02）、ragged 行字段错位（M-08）——三者都是「归属提取把猜测值当可靠值」，与 R2 的 N-02 同根；另有一条跨检查通道遗漏（被删日线未达 session，M-03）。
3267| 46:| R-04 | **PARTIALLY_FIXED** | 直接路径（缺标签、日历无效、空 symbol）已修复；多畸形字段（M-01）与吞行（M-02）仍可绕过保守归属，双复现确认 |
3268| 47:| R-05 | **PARTIALLY_FIXED** | 区间传播与合成组已实现；归属不可靠时仍误归属（M-01/M-08），且缺 symbol 时区间外误降级（M-05） |
3269| 62:| N-11 | **PARTIALLY_FIXED** | 尾随畸形引号恢复已修复（探针 P4b）；未终止引号吞行（M-02）与多错误字段（M-01）未覆盖 |
3270| 65:| N-14 | **PARTIALLY_FIXED** | 普通拼写错误双通道已覆盖；畸形 action_type 作第二错误字段时被误认已知现金类型（M-01 变体 B） |
3271| 99:- **期望**（§6.4、§6.5、§7.4、N-11 裁定）：无法无歧义恢复记录边界时，未解析尾部作为归属不明的输入缺失传播，禁止据此确认一致。
3272| 195:1. **归属可靠性统一化（P0 根因组）**：tokenizer 记录全部不可靠字段（M-01）；未终止引号尾部按归属不明传播（M-02）；ragged 行归属不可提取（M-08）。三者同一契约：提取值不可靠时一律走不可归属保守通道。此组同时关闭 R-04/R-05/N-02/N-11/N-14 的 PARTIALLY_FIXED。
3273| export const SPLIT_WINDOW_SIZE = 5;
3274|     pre: rows.slice(Math.max(preFloor, start - SPLIT_WINDOW_SIZE), start),
3275|     post: rows.slice(start, Math.min(postCeiling, start + SPLIT_WINDOW_SIZE)),
3276|   if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
3277|   if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
3278|   const preStart = Math.max(prevAnchorIndex ?? 0, firstIndex - SPLIT_WINDOW_SIZE);
3279|   const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
3280|       if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
3281| 7:T001 locks `decimal.js` at 10.6.0. Parse prices and cash amounts directly from decimal strings into `Decimal`. Passing through a JavaScript `number` first loses exact decimal information. Store volume as non-negative `bigint` and both split parts as positive `bigint`. The ratio `r = split_num / split_den` is a positive rational in new shares per old share. Preserve both parts for calculations so integer division cannot truncate a fractional ratio.
3282| 9:Integer fields (`volume`, `split_num`, `split_den`) accept an optional leading `+`/`-` sign followed by digits and parse to `bigint` (fix-3 M-10): a signed value is a parsed number, so a negative volume reports `INVALID_VOLUME` and a non-positive split part reports `INVALID_SPLIT_RATIO` — deterministic contradictions (`CONFIRMED_INCONSISTENCY`) raised by validation. Text that is not a signed integer (decimals, grouped numbers, words) remains a parse failure (`INVALID_NUMBER`, `INDETERMINATE`).
3283| 109:Numeric bounds (C-03): decimal fields longer than 64 characters or with |exponent| > 30 are rejected as `INVALID_NUMBER`; integer fields longer than 64 characters are rejected. Serialized decimals whose adjusted exponent exceeds ±30 use scientific notation, so evidence strings stay bounded.
3284| 140:| `splitNum` | `bigint` | No | `split_num` | Positive numerator of a split ratio. |
3285| 
3286| exec
3287| /bin/bash -lc "cat >>/tmp/p.ts <<'EOF'
3288| await run('K1type',p,[...r,z+'cash_dividend,stock_split,,2,\"1'],null,true)
3289| await run('K1confirm',[...p.map(l=>l.replace(v,'100,100,100,100,100,2')),'Y,X,2026-03-10,50,50,50,50,50,\"2'],r,null,true)
3290| await run('K1baseline',p,r,i)
3291| await run('dbase',f,g)
3292| await run('hbase',p,[A])
3293| await run('hOutside',p,[A,',2026-03-15,stock_split,,2,1'])
3294| await run('hInside',p,[A,',2026-03-10,stock_split,,2,1'])
3295| await run('splitmix',p,[...r,z+'stock_split,,x,1',',bad,stock_split,,2,1'],null,true)
3296| await run('zero',[P,x.slice(0,-1)+'-0'],null,null,true)
3297| EOF
3298| bash /tmp/runit |sed -n '/K1type/,"'$p'"'; npm test -- --no-cache tests/unit/repro-r3-astra.test.ts tests/unit/repro-r3-coordinator.test.ts tests/unit/fix3-regressions.test.ts" in /home/hatch/workspace/p048-establishment-r4
3299|  succeeded in 2592ms:
3300| 
3301|   ../../../../tmp/p.mjs  209.3kb
3302| 
3303| ⚡ Done in 104ms
3304| K1type SPX:CONS SPY:CONS DIX:INDEa4!+ PARSE_UNTERMINATED_QUOTE [
3305|   [
3306|     'File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3307|   ],
3308|   [ 'The window and basis declarations are complete.' ],
3309|   [ [ 'prices', 20 ], [ 'actions', 3 ] ]
3310| ]
3311| K1confirm SPX:CONF SPY:SUSPp22?+ PARSE_UNTERMINATED_QUOTE [
3312|   [
3313|     'File prices:prices had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3314|   ],
3315|   [ 'The window and basis declarations are complete.' ],
3316|   [ [ 'prices', 21 ], [ 'actions', 2 ] ]
3317| ]
3318| K1baseline SPX:CONS SPY:CONS SEX:CONS SEY:CONS 
3319| dbase DIX:CONS DIY:CONS 
3320| hbase SPX:SUSP SPY:SUSP 
3321| hOutside SPX:SUSP SPY:SUSP  
3322| hInside SPX:SUSPa2?+ SPY:SUSPa2?+  
3323| splitmix SPX:INDEa4+a5?+ SPY:INDEa5?+ INVALID_NUMBER INVALID_DATE MISSING_SYMBOL [
3324|   [
3325|     'File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.'
3326|   ],
3327|   [
3328|     '2 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (INVALID_NUMBER, MISSING_SYMBOL); the window input is incomplete.'
3329|   ],
3330|   [ [ 'prices', 20 ], [ 'actions', 4 ] ]
3331| ]
3332| zero  [
3333|   [
3334|     'Raw input data is not modified; the report only describes the supplied rows.'
3335|   ],
3336|   undefined,
3337|   [ [ 'prices', 1 ] ]
3338| ]
3339| 
3340| > actionaudit@0.1.0 test
3341| > vitest run --no-cache tests/unit/repro-r3-astra.test.ts tests/unit/repro-r3-coordinator.test.ts tests/unit/fix3-regressions.test.ts
3342| 
3343| 
3344|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r4
3345| 
3346| 
3347|  Test Files  3 passed (3)
3348|       Tests  39 passed (39)
3349|    Start at  05:13:02
3350|    Duration  1.14s (tests 55%, import 27%, transform 16%, worker 2%)
3351| 
3352| 
3353| exec
3354| /bin/bash -lc "sed -n '213,222p' src/core/types.ts; sed -n '79,110p;117,146p' 05_code_review/REVIEW_REPORT_R3.md; sed -n '156,170p' src/core/audit.ts; sed -n '154,181p' tests/unit/export.test.ts; grep -n 'it(' tests/unit/repro-r2-dropped.test.ts|grep -i 'unknown\\|recogn\\|typo'; git status --short" in /home/hatch/workspace/p048-establishment-r4
3355|  succeeded in 0ms:
3356|  * cannot be judged on the surviving rows alone.
3357|  *
3358|  * Fix-3 per-field reliability contract: each attribution field (symbol,
3359|  * the role's date field, action_type) is judged independently. A field
3360|  * is reliable only when its own cell parsed cleanly — present, in valid
3361|  * format (calendar-valid for dates), and unpolluted by a malformed or
3362|  * unterminated quote; a ragged record (cell count differing from the
3363|  * header) makes every attribution field unreliable because alignment is
3364|  * guesswork. Value fields carry a value only when the matching
3365|  * reliability flag is true; propagation scopes by reliable fields only
3366| 
3367| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r3_astra_run.txt`（M-01–M-07、M-10）与 `repro_r3_coordinator_run.txt`（M-08、M-09）。
3368| 
3369| ### 5.1 M-01 同一记录多个畸形字段，后续错误字段仍被当作可靠身份（Astra）
3370| 
3371| - **严重度**：P0｜**状态**：CONFIRMED（双变体复现）
3372| - **位置**：`src/io/csv.ts:167-180`（`error ??=` 只保留首个错误）、`csv.ts:446-462`（reliable() 只排除单个 fieldIndex）
3373| - **问题**：tokenizer 每条记录只保存第一个错误的 fieldIndex；归属判断只排除该索引。第二个畸形字段的恢复值（如 `"Y"z`→`Yz`、`"cash_"dividend`→`cash_dividend`）被认作可靠 symbol/action_type。
3374| - **触发 A**（session）：intraday 含 note 首列，行 `"a"b,"Y"z,...` → 被删行归属 Yz，X 的 session 仍 `CONSISTENT` 且不引用该行。
3375| - **触发 B**（拆股）：actions 行 `"X"z,2026-03-10,"cash_"dividend,2,,` → action_type 被认作已知现金类型，拆股检查排除该行 → `CONSISTENT`（仅保留一个错误字段时为 INDETERMINATE——多一个错误反而升级结论）。
3376| - **期望**（§6.2、§6.4、§6.5、§7.4、计划 §0）：全部畸形字段均不可靠；归属按完整不可靠字段集判定。
3377| - **复现**：`repro-r3-astra.test.ts` M-01 ×2。
3378| - **修复方向**：tokenizer 保存全部不可靠字段索引（及未终止引号的不可提取起始索引），noteDropped 按集合判定；补 symbol/date/action_type 分别作第二错误字段的回归。
3379| 
3380| ### 5.2 M-02 未终止引号吞并后续有效记录（Astra）
3381| 
3382| - **严重度**：P0｜**状态**：CONFIRMED（复现，含对照组）
3383| - **位置**：`src/io/csv.ts:147-172`（未闭合时 index=length）、`csv.ts:446-462`
3384| - **问题**：未终止引号把文件尾部全部吞入该字段；被吞的后续记录不产生任何 droppedRow。droppedRow 本身按引号前字段归属（Y/03-10），被吞内容可能属于其他 symbol/日期却无任何传播。
3385| - **触发**：X 日线 50；intraday 依次 X bar 50、Y 行 `"bad` 未终止、X bar 70。X session `CONSISTENT`；删去 Y 行的对照为 `CONFIRMED_INCONSISTENCY`。
3386| - **期望**（§6.4、§6.5、§7.4、N-11 裁定）：无法无歧义恢复记录边界时，未解析尾部作为归属不明的输入缺失传播，禁止据此确认一致。
3387| - **复现**：`repro-r3-astra.test.ts` M-02。
3388| - **修复方向**：确认 EOF 未闭合后，未终止记录的归属一律按不可归属处理（或尾部单独生成归属不明 droppedRow）；补「未终止引号后接同/异 symbol 有效记录」回归。
3389| 
3390| ### 5.3 M-03 被删日线未传播至 session 检查（Astra）
3391| 
3392| - **严重度**：P0｜**状态**：CONFIRMED（双顺序复现）
3393| - **位置**：`src/core/audit.ts:151`（checkSessions 只收 droppedIntraday）；`src/core/session-audit.ts:423-476`
3394| - **问题**：Worker 已构造 droppedPrices 并传给拆股/分配，但 session 检查未接收。同一 (symbol,date) 两条冲突日线时，验证保留首条、删除次条；session 对照基准随文件顺序翻转。
3395| - **触发**：日线 50 与 70 同日冲突 + intraday 50。50 在前 → session `CONSISTENT`；70 在前 → `CONFIRMED_INCONSISTENCY`。两次均无被删日线引用。
3396| - **期望**（§6.4、§6.5、计划 §0）：同日竞争日线使对照基准不可靠，session 降 `INDETERMINATE` 并引用被删日线。fix-2 裁定列举价格传播时未列 session，属跨检查遗漏。
3397| - **复现**：`repro-r3-astra.test.ts` M-03（双顺序均断言 INDETERMINATE + 引用行 3）。
3398| - **问题**：actions 文件超限（10001 行）整体拒绝后，核心以空行动数组生成无记录假设，missingEvidence 称「A corporate action record for the suspected split is missing」——断言记录不存在，而事实是文件未读。结论被无记录上限压在 SUSPECTED，未观察到误确认，故 P1。
3399| - **期望**（§6.2、§6.5、§7.4）：区分「已完整审计、未找到记录」与「行动文件无法解析、无法判断」；相关 findings 携带文件级缺失事实。
3400| - **复现**：`repro-r3-astra.test.ts` M-04。
3401| - **修复方向**：增加文件级输入完整性状态（超限/缺必要列/结构拒绝），向相关检查传播文件级缺失证据（不虚构逐行 droppedRows）。
3402| 
3403| ### 5.5 M-05 现金行动缺 symbol 但日期可靠时区间外误降级（Astra）
3404| 
3405| - **严重度**：P2｜**状态**：CONFIRMED（复现）
3406| - **位置**：`src/core/distribution-audit.ts:837-839`（unattributable 只过滤 symbol）
3407| - **问题**：cashDropped 不可归属路径丢弃已可靠提取的 exDate：缺 symbol、exDate=03-11 的被删现金行降级了 (03-09,03-10] 区间的分配结论。过度保守，无错误确认/一致。
3408| - **期望**（§6.3、§6.5）：未知 symbol 扩大 symbol 集合，但可靠日期仍可排除无关区间（与 clusterSplitDropped 的开闭区间过滤一致）。
3409| - **复现**：`repro-r3-astra.test.ts` M-05。
3410| - **修复方向**：现金不可归属路径与拆股路径共用区间过滤，symbol 与日期可靠性分别判断。
3411| 
3412| ### 5.6 M-06 不可归属行动在证据中被描述为确定落在区间内（Astra）
3413| 
3414| - **严重度**：P2｜**状态**：CONFIRMED（复现）
3415| - **位置**：`src/core/distribution-audit.ts:686-692`（对照价格分支 693-700 有不可归属说明）
3416| - **问题**：exDate 不可提取的被删拆股行使分配降级（正确），但 missingEvidence 称「split record(s) inside the observation interval were dropped」——无证据证明其确在区间内。拆股侧同类文本正确注明归属不明，两处不一致。
3417| - **期望**（§7.4、计划 §0）：区分「确定落入区间」与「无法排除落入区间」。
3418| - **复现**：`repro-r3-astra.test.ts` M-06。
3419| - **修复方向**：现金/拆股行动的 missingEvidence 与价格分支一致地附加不可归属说明。
3420| 
3421| ### 5.7 M-07 仅含未终止空引用的错误记录未计入 manifest 行数（Astra）
3422| 
3423| - **严重度**：P1｜**状态**：CONFIRMED（复现）
3424| - **位置**：`src/io/csv.ts:395-401`（计数 `isBlank` 跳过）vs `csv.ts:487`（处理时 error 记录不跳过）
3425| - **问题**：记录 `"`（未终止空引用）恢复为 cells=[''] 并携带错误：计数阶段按 blank 跳过（manifest rowCount 不含它），处理阶段却生成 PARSE_UNTERMINATE_QUOTE 并进 droppedRows。manifest 行数与实际参与解析/错误报告的记录数不一致，削弱 §7.4 可追溯性与 R-25 性能门禁的证明力。
3426| - **期望**（§7.4）：计数与处理采用同一空记录标准；该例 rowCount 应为 2。
3427| - **复现**：`repro-r3-astra.test.ts` M-07。
3428|         input.prices, input.intraday, config, input.droppedIntraday ?? [],
3429|         input.droppedPrices ?? [], unavailableFiles,
3430|       ),
3431|     ),
3432|     ...validationFindingDrafts(issues, input),
3433|   ];
3434| 
3435|   const findings: AuditFinding[] = [...drafts]
3436|     .sort(compareDrafts)
3437|     .map((draft, index) => ({ id: findingId(index), ...draft }));
3438| 
3439|   return {
3440|     schemaVersion: REPORT_SCHEMA_VERSION,
3441|     appVersion: options.appVersion ?? APP_VERSION,
3442|     createdAt: options.createdAt,
3443|   it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
3444|     const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
3445|       { code: 'B_CODE', severity: 'WARNING', message: 'Second by code.', file: 'prices.csv', row: 9 },
3446|       { code: 'A_CODE', severity: 'WARNING', message: 'First by row.', file: 'prices.csv', row: 3 },
3447|     ], { createdAt: CREATED_AT });
3448|     expect(report.findings.map((finding) => finding.code)).toEqual(['A_CODE', 'B_CODE']);
3449|     expect(report.findings.map((finding) => finding.id)).toEqual(['F-0001', 'F-0002']);
3450|   });
3451| });
3452| 211:  it('distribution is not CONSISTENT when a same-date row of unknown type was dropped', async () => {
3453| ?? evidence/review/astra_output_round4.txt
3454| ?? evidence/review/astra_prompt_round4.md
3455| 
3456| codex
3457| # P048 ActionAudit — T013 Round 4 定向复审报告
3458| 
3459| **总评：NO-GO，暂不可进入发布冻结。**
3460| 
3461| 被审提交 `43f356b`，本轮发现 **P0 × 1、P1 × 2、P2 × 3、P3 × 0**。15 条复审项中，10 条 FIXED，5 条 PARTIALLY_FIXED，0 条 NOT_FIXED。
3462| 
3463| 最重要的残余问题是 **K-01：ragged 行与未终止引号同时出现时，逐字段可靠性契约仍可失效**。本地 Worker 行为测试已经复现错误的 `CONSISTENT` 和 `CONFIRMED_INCONSISTENCY`。
3464| 
3465| 现有回归测试全部通过，包括 301 项单元测试、28 项 R3 迁移测试和 11 项 fix-3 新增测试。上述缺陷位于既有测试未覆盖的组合面。
3466| 
3467| ## 审查范围与证据口径
3468| 
3469| - 已核实 HEAD 为 `43f356b`。
3470| - 阅读了 R3 报告、FIX3_REPORT、BUILD_LOG 末两节、有关源码及回归测试。
3471| - 当前工作树未包含独立的 `PROJECT_BOOK.md` 和 `IMPLEMENTATION_PLAN.md`。冻结规格依据本地 `evidence/review/astra_output_round3.txt:839–1048` 保存的章节原文，以及 R3 各项裁定引用。未独立核对原始规格文件哈希。
3472| - 全程使用本地合成数据，调用实际 CSV 解析器及 `handleAuditRequest`，检查 Worker 报告和 `validateAuditReportShape`。组合测试脚本置于 `/tmp`，没有修改项目源码、测试或受版本控制的文档。
3473| - 项目实际枚举使用 `SUSPECTED_ANOMALY`。下文使用该名称，与冻结规格及源码保持一致。
3474| 
3475| ---
3476| 
3477| # 一、逐条裁定表
3478| 
3479| 为控制表格宽度，使用以下路径缩写。
3480| 
3481| | 缩写 | 当前源码或测试文件 |
3482| |---|---|
3483| | CSV | `src/io/csv.ts` |
3484| | SPL | `src/core/split-audit.ts` |
3485| | DIST | `src/core/distribution-audit.ts` |
3486| | SES | `src/core/session-audit.ts` |
3487| | AUD | `src/core/audit.ts` |
3488| | VAL | `src/core/validate.ts` |
3489| | EVD | `src/core/evidence.ts` |
3490| | WRK | `src/worker/audit.worker.ts` |
3491| | TYP | `src/core/types.ts` |
3492| | A | `tests/unit/repro-r3-astra.test.ts` |
3493| | C | `tests/unit/repro-r3-coordinator.test.ts` |
3494| | F | `tests/unit/fix3-regressions.test.ts` |
3495| 
3496| 测试评价中，**强**表示直接断言目标规格属性，**部分**表示断言覆盖目标属性的一部分，仍存在漏检可能。
3497| 
3498| | ID | 裁定 | 当前代码证据 | 回归测试位置与用例 | 理由 |
3499| |---|---|---|---|---|
3500| | M-01 | **FIXED** | CSV:170–172、201–205、223–226、528–536、543–573 | A:54、74 `second malformed field` 两变体；F:67 `two malformed fields are both unreliable` | tokenizer 保存全部错误索引，第二个畸形字段不再使用恢复值。F 为强断言，A 的非 CONSISTENT 断言较弱。 |
3501| | M-02 | **FIXED** | CSV:198–217、593–598 | A:95 `a swallowed conflicting bar must not leave the session CONSISTENT`；F:80 `an unterminated quote yields one dropped record per swallowed line` | 被吞物理行分别生成全不可靠 dropped 记录。F 强断言行号及归属，A 有冲突对照。首行自身的独立错位问题归 K-01。 |
3502| | M-03 | **FIXED** | WRK:230–235；AUD:155–158；SES:221–235、340–353、405–414、542–565 | A:129 `conflicting duplicate daily bars`；F:149 `a parse-dropped competing daily bar` | 解析及验证丢弃的日线均进入 session。双顺序、明确状态和 RowRef 均有强断言。 |
3503| | M-04 | **FIXED** | CSV:433–440、469–481、799；WRK:187–208；SPL:785–803；EVD:121–127 | A:148 `an over-limit actions file`；F:173 `an unavailable prices file` | 整文件拒绝已传递至相关检查。A 只检查 missingEvidence 正则，F 检查明确状态、错误码及结构。逐行删除后的记录存在性另计 K-02。 |
3504| | M-05 | **FIXED** | DIST:852–855、877–881 | A:170 `dropped cash row dated after the interval`；C:148 `dropped cash row after the interval` | 可靠日期用于 `(prevRow, exRow]` 筛选，两项均直接断言区间外仍 CONSISTENT。 |
3505| | M-06 | **FIXED** | DIST:353–356、604–613、705–716；SPL:272–275 | A:192 `missingEvidence does not claim the row is certainly inside the interval` | 单条不可归属行动已改用 may-fall。原测试仅排除旧字符串，未正向断言新措辞。混合确定性分组另计 K-05。 |
3506| | M-07 | **FIXED** | CSV:453–460、581–598 | A:214 `an unterminated lone quote counts as a data record`；F:195、209 `pure blank lines`、`an unterminated span` | 含错误的空记录不再被计数阶段忽略。计数和实际删除记录数均有强断言。 |
3507| | M-08 | **PARTIALLY_FIXED** | CSV:525–527、593–604 | C:75、96 `extra leading cell`、`extra date-like cell`；F:54 `a ragged record marks every attribution field unreliable` | 普通多列、缺列已修；未终止引号无条件豁免列数错位，额外列仍可能被信任。见 K-01。 |
3508| | M-09 | **FIXED** | DIST:485–489、965–992 | C:462 `theoretical cumulative breaks when an interval endpoint may be displaced`；C:210 `distribution confirmation downgrades to SUSPECTED` | 理论及观察累计链永久断裂，区间乘数仍用于本区间判断。累计测试只覆盖 TOTAL 理论值，观察链主要由代码核实。 |
3509| | M-10 | **FIXED** | CSV:44、670–684；VAL:63–64、113–123、169–170；EVD:430–439 | A:234 `volume=-1 ...`；F:221、236 `split_num=-2`、`volume=+5 ... volume=5.0` | 可选符号整数进入 bigint，再由验证层判域违反。负量、负比例、正号、非整数均有规格断言。 |
3510| | R-04 | **PARTIALLY_FIXED** | CSV:525–536；SES:518–534 | A:54、95；F:102 `a malformed session_date downgrades only its own symbol` | 普通畸形和吞行已覆盖，但 K-01 的错位 intraday 首行仍能使 X session 误 CONSISTENT。 |
3511| | R-05 | **PARTIALLY_FIXED** | CSV:525–527；DIST:836–849、862–881 | F:125 `a dropped cash row with reliable symbol but unreliable date`；C:303 `unattributable dropped action row` | 普通区间传播、日期过滤和合成组已修；K-01 可令被删现金行错误排除 X。 |
3512| | N-02 | **PARTIALLY_FIXED** | CSV:498–507、525–536、543–573；TYP:215–224 | C:345、366 `unterminated quote in the symbol field`、`malformed quote on the amount field`；F:54、67 | 日历合法性和多字段标记正常，组合错位仍直接违反归属可靠性契约。 |
3513| | N-11 | **PARTIALLY_FIXED** | CSV:198–232、525–527、583–599 | A:95；C:388 `BOM + CRLF + quoted CRLF keep physical row numbers`；F:80 | 独立吞并行恢复成功。未终止记录自身存在已可证明的错位时仍错误保留身份，属于同一恢复契约。 |
3514| | N-14 | **FIXED** | CSV:534–536、556–560；SPL:247–257；DIST:829–835 | A:74 `second malformed field (action_type) must not be trusted as known cash`；F:67 | 畸形 action_type 的恢复值不会再被识别为已知现金类型。额外列导致整体错位属于 K-01；未知类型的标志语义见 K-06。 |
3515| 
3516| ### 裁定汇总
3517| 
3518| | 裁定 | 数量 | ID |
3519| |---|---:|---|
3520| | FIXED | 10 | M-01–M-07、M-09、M-10、N-14 |
3521| | PARTIALLY_FIXED | 5 | M-08、R-04、R-05、N-02、N-11 |
3522| | NOT_FIXED | 0 | — |
3523| 
3524| 五条 PARTIALLY_FIXED 共用 K-01 根因，严重度统计只计一次。
3525| 
3526| ---
3527| 
3528| # 二、归属可靠性矩阵抽查
3529| 
3530| ## 2.1 输入构造与断言标准
3531| 
3532| 使用与 `A:16–22` 一致的明确口径配置。
3533| 
3534| - `priceBasis=UNADJUSTED`
3535| - `volumeBasis=UNADJUSTED`
3536| - `adjCloseSemantics=TOTAL_RETURN_ADJUSTED`
3537| - `dividendsFieldSemantics=ORDINARY_ONLY`
3538| 
3539| 基础数据如下，X、Y 两个 symbol 分别构造相同对照。
3540| 
3541| | 基线 | 构造 | 实测基线 |
3542| |---|---|---|
3543| | S，记录型拆股 | 03-05 至 03-09 收盘 100、量 1；03-10 至 03-14 收盘 50、量 2；03-10 明确 2:1 拆股 | X、Y 均 CONSISTENT |
3544| | H，无记录假设 | 同 S 的日线，移除有效拆股记录 | X、Y 均 SUSPECTED_ANOMALY |
3545| | D，现金分配 | 03-09 Close=100、AdjClose=98；03-10 两者均为 100；现金分红 2 | X、Y 均 CONSISTENT |
3546| | T，session | 03-10 日线 OHLC 全 50、量 2；regular bar 与之相同 | X、Y 均 CONSISTENT |
3547| 
3548| 以下使用简写：
3549| 
3550| - `d` = `2026-03-10`，`o` = `2026-03-11`。
3551| - `V` = `50,50,50,50,50,2`，用于 prices。
3552| - `B` = `2026-03-10T10:00:00Z,regular,50,50,50,50,2`，用于 intraday。
3553| - `C` = CONSISTENT，`I` = INDETERMINATE，`S` = SUSPECTED_ANOMALY，`F` = CONFIRMED_INCONSISTENCY。
3554| - `p22`、`a4`、`i4` 分别表示相应角色文件的物理行号，Worker 使用 `role:fileName` 身份。
3555| - 四项断言顺序为 **方向 / 作用域 / 措辞 / RowRef 与 missingEvidence**。
3556| - `—` 表示该项不应产生降级证据，实际也未产生。对于 H，状态维持 S 仍须验证相关证据是否增加。
3557| 
3558| ## 2.2 实测矩阵
3559| 
3560| | # | 组合及追加关键行 | 预期 | 实际结果及路径 | 四项断言 / 判定 |
3561| |---|---|---|---|---|
3562| | 01 | T，symbol 畸形 `"Y"z,d,B` | X、Y 均 C→I | X、Y 均 I，i4 may belong。CSV:223–226、536 → SES:527–534、425–434 | ✓✓✓✓ 正确 |
3563| | 02 | T，日期坏 `X,bad,B` | X→I，Y 保持 C | X I 引 i4，Y C。CSV:498–507 → SES:527–534 | ✓✓✓✓ 正确 |
3564| | 03 | T，双坏 `,bad,B` | 跨 symbol 全降 I | X、Y 均 I，引 i4，归属未知。SES:517–534、325–338 | ✓✓✓✓ 正确 |
3565| | 04 | T，ragged 缺列 `Y,d,bad` | 全降 I | X、Y 均 I，引 i4。CSV:525–527、601–604 → SES:527–534 | ✓✓✓✓ 正确 |
3566| | 05 | T，ragged 多列 `Y,d,B,extra` | 全降 I | X、Y 均 I，引 i4，未按 Y 精确归属。CSV:525–527 → SES:527–534 | ✓✓✓✓ 正确 |
3567| | 06 | S+T，日线缺 symbol、日期命中 `,d,bad,50,50,50,50,2` | 两机制、两个 symbol 均 C→I | 四个检查均 I，均引 p22，may。SPL:239–246；SES:542–549 | ✓✓✓✓ 正确 |
3568| | 07 | S+T，缺 symbol、日期窗口内但 session 不命中 `,o,bad,50,50,50,50,2` | S 双降，T 双保留 | 两个 SPLIT 为 I 引 p22，两个 SESSION 为 C。SPL:202–214、239–246；SES:542–549 | ✓✓✓✓ 正确 |
3569| | 08 | S+T，缺 symbol、完整窗口外 `,2026-03-15,V` | S、T 均保持 C | 四个检查均 C，无误引。SPL:209–213；SES:545–548 | ✓✓—— 正确 |
3570| | 09 | S+T，可靠 X、日期坏 `X,bad,V` | X 两检查降 I，Y 均保持 C | X SPLIT、SESSION 均引 p22，Y 无降级。TYP:265–267；SPL:240–245；SES:545–549 | ✓✓✓✓ 正确 |
3571| | 10 | S+T，日线 OHLC 矛盾 `X,d,50,40,50,50,50,2` | X 两检查降 I，Y 不变 | X 两检查均 I，p22 确定覆盖；Y C。VAL:58–75 → WRK:54–73 → SPL:239–246、SES:542–549 | ✓✓✓✓ 正确 |
3572| | 11 | D，现金缺 symbol、区间内 `,d,cash_dividend,2,,` | X、Y 均 C→I | 双 I，a4，may fall。DIST:836–849、877–881、705–710 | ✓✓✓✓ 正确 |
3573| | 12 | D，现金缺 symbol、区间外 `,o,cash_dividend,2,,` | X、Y 均保持 C | 双 C，无降级证据。DIST:852–855、877–881 | ✓✓—— 正确 |
3574| | 13 | D，现金日期坏 `X,bad,cash_dividend,2,,` | X→I，Y 保持 C | X I 引 a4，Y C。DIST:877–881、705–710 | ✓✓✓✓ 正确 |
3575| | 14 | D，金额坏、归属可靠 `X,d,cash_dividend,bad,,` | X→I，确定覆盖 | X I，a4，`falls in the interval`；Y C。DIST:837–845、872–875、593–603 | ✓✓✓✓ 正确 |
3576| | 15 | S+D，类型畸形 `X,d,"cash_"dividend,2,,` | X 两机制降 I，Y 不变 | X 两机制 I，引 a4；未将恢复值作为可靠现金类型。CSV:534–536、556–560；SPL:251–257；DIST:829–845 | ✓✓✓✓ 正确，合成组另见 K-03 |
3577| | 16 | S+D，symbol 和类型均畸形 `"Y"z,d,"cash_"dividend,2,,` | 两机制跨 symbol 降 I | 四个检查均 I，引 a4，may。CSV:223–226、536；SPL:247–257；DIST:877–881 | ✓✓✓✓ 正确 |
3578| | 17 | S+D，双坏拆股 `,bad,stock_split,,2,1` | 两机制跨 symbol 降 I | 四个检查均 I，引 a4，may。SPL:247–257；DIST:887–898 | ✓✓✓✓ 正确 |
3579| | 18 | H，窗口内缺 symbol 拆股 `,d,stock_split,,2,1` | 两假设仍 S，增加归属不明证据 | 均 S，引 a2，may；仍有无记录断言。SPL:785–803、844–866、888–890 | ✓✓✗✗ **K-02** |
3580| | 19 | H，窗口外缺 symbol 拆股 `,2026-03-15,stock_split,,2,1` | 两假设保持 S，不附加该删除行 | 双 S，无 a2。SPL:202–214、844–852 | ✓✓—— 正确 |
3581| | 20 | H，验证删除 `X,d,stock_split,,-2,1` | X 保持 S，须说明存在不可用拆股记录 | X S，a2 确定落窗，同时称无拆股记录；Y S。VAL:113–123 → WRK:221–227 → SPL:785–803 | ✓✓✗✗ **K-02** |
3582| | 21 | D，确定现金行与未知现金行同现，a4=`X,d,cash_dividend,bad,,`，a5=`,bad,cash_dividend,2,,` | X 两行分别确定/可能，Y 仅可能 | X I 引 a4+a5，统一 may；Y I 引 a5。DIST:353–356、593–603、705–710 | ✓✓✗✓ **K-05** |
3583| | 22 | S+T，多出前导列且最后字段未闭合 `Y,X,d,50,50,50,50,50,"2` | X、Y 均降 I | X 两项仍 C，Y 两项 I，仅 Y 引 p22。CSV:525–527 → SPL:240、SES:545 | ✗✗✗✗ **K-01** |
3584| | 23 | D，错位且未闭合 `Y,X,d,cash_dividend,2,,"bad` | X、Y 均降 I | X C，Y I；X 未引 a4。CSV:525–527 → DIST:877–881 | ✗✗✗✗ **K-01** |
3585| | 24 | S，错位类型 `X,d,cash_dividend,stock_split,,2,"1` | 不能排除拆股，跨 symbol 降 I | X、Y 拆股均 C，错误排除为现金。CSV:525–527、556–560 → SPL:251–252 | ✗✗✗✗ **K-01** |
3586| | 25 | S，无跳变的明确拆股矛盾，同时追加 #22 | X、Y 均 F→S | X 仍 F，Y S；X 声称窗口完整。CSV:525–527 → SPL:239–246、410–419、441 | ✗✗✗✗ **K-01** |
3587| 
3588| ### 2.3 未终止记录首行专项
3589| 
3590| 单独构造相同日线、两条有效 intraday 基准行，然后追加：
3591| 
3592| ```csv
3593| Y,2026-03-10,"bad
3594| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
3595| ```
3596| 
3597| | 场景 | 预期 | 实际 | 判定 |
3598| |---|---|---|---|
3599| | 只有首行未闭合，无尾部 | Y 降 I，X 保持 C | X C；Y I，引 i4，确定归属 | ✓✓✓✓ |
3600| | 首行未闭合并吞下一行 | X、Y 均降 I | X I 引 i5；Y I 引 i4+i5 | 方向、范围、引用正确；Y 混合措辞见 K-05 |
3601| | 两个畸形字段再加未闭合字段，尾部 CRLF | 首行及尾部均保守传播，未终止 issue 一条 | X I，引 i3+i4；只有一条 `PARSE_UNTERMINATED_QUOTE` | ✓✓✓✓ |
3602| | 首行已经多出列，再遇未闭合字段，无尾部 | 首行整体不可靠 | X 保持 C，错误保留了 Y 身份 | K-01 |
3603| 
3604| 实现路径为 `CSV:198–217、525–536、593–598 → SES:518–534`。
3605| 
3606| **专项结论：**正常对齐时首行的精确归属没有吸收被吞行，尾部完整保守传播。偏离①只在首行对齐仍然成立时安全。当前代码把所有未终止记录都视为可以保留前缀，范围过宽。
3607| 
3608| ### 2.4 恢复值、验证标志及多检查传播
3609| 
3610| | 核查项 | 结论 | 证据 |
3611| |---|---|---|
3612| | 第二个畸形 symbol 的恢复值参与精确匹配 | 未发现 | CSV:534–547 逐错误字段排除；DIST:837–838 要求 symbol 和日期均可靠 |
3613| | `"cash_"dividend` 恢复为已知现金类型 | 未发现普通 tokenizer 恢复值误用 | CSV:556–560、570；SPL:251–252 |
3614| | 列错位造成表面合法的现金类型 | **有问题** | K-01，未终止分支豁免 ragged 保护 |
3615| | 验证段日线、intraday 归属可靠 | 成立 | CSV:606–611、645–649、690–693；WRK:54–73 |
3616| | 验证段 actions 三个字段可靠 | 成立 | CSV:750–764、696–711；WRK:221–227。必须先通过枚举、日期和 symbol 解析 |
3617| | 未识别 action_type 的解析删除标志 | **有问题** | CSV:556–560 对任意非空文本置可靠，见 K-06 |
3618| | 同一价格删除行同时命中 SPLIT 和 SESSION | 正常 | 矩阵 #06、#09、#10 |
3619| | 同一类型不明行动同时命中 SPLIT 和 DISTRIBUTION | 正常 | 矩阵 #15、#16、#17 |
3620| 
3621| ---
3622| 
3623| # 三、新代码面核查
3624| 
3625| ## 3.1 Tokenizer 吞并传播
3626| 
3627| **结论：有问题，主要为 K-01。物理行追踪本身通过。**
3628| 
3629| ### 行号与计数实测
3630| 
3631| | 输入情形 | dataRowCount | 已解析 | dropped 物理行 | 未终止 issue 锚点 |
3632| |---|---:|---:|---|---|
3633| | 文件首行即 `"bad`，后接 CRLF、CR 内容 | 0 | 0 | 无 | 1，整文件拒绝 |
3634| | 正常表头，第一数据行未闭合，后接 CRLF、CR | 3 | 0 | 2、3、4 | 2 |
3635| | 表头、有效数据行、未闭合行、两个被吞物理行 | 4 | 1 | 3、4、5 | 3 |
3636| | 有效行、纯空白行、独立 `"` | 2 | 1 | 4 | 4 |
3637| | 未闭合记录位于 EOF，无后续物理行 | 该记录计 1 | 0 个新增 | 首行自身 | 首行自身 |
3638| 
3639| 相关实现：
3640| 
3641| - `CSV:115–125` 将 CRLF 计为一次换行，独立 CR/LF 分别计一次。
3642| - `CSV:186–200` 正确推进引号内物理行。
3643| - `CSV:210–215` 尾部分隔符不额外生成空的 EOF 物理行。
3644| - `CSV:453–460、581` 对计数及处理采用一致的空记录判定。
3645| - `CSV:593–598` 只生成首行 issue，逐个添加被吞 dropped 记录。
3646| - `CSV:109–111` 多错误时未终止引号优先。
3647| 
3648| ### rowCount 恒等式的适用范围
3649| 
3650| 进入逐记录解析流程后，实测满足：
3651| 
3652| ```text
3653| dataRowCount = rows.length + droppedRows.length
3654| ```
3655| 
3656| 该等式**不能无条件扩展到整文件拒绝**。
3657| 
3658| 例如 `TOO_MANY_ROWS` 情形下，实际 `dataRowCount=10001`，`rows=[]`，`droppedRows=[]`。列结构拒绝也可能保留已统计的行数。对应 `CSV:453–481`。
3659| 
3660| 这符合整文件拒绝时保留逻辑输入规模、避免虚构逐行删除事实的设计。建议将该例外写入计数契约。未另计缺陷。
3661| 
3662| 表头未终止则由 `CSV:433–440` 直接整文件拒绝，未进入数据记录处理。该行为与数据区域未终止的处置应明确区分。
3663| 
3664| ## 3.2 被删日线传播至 session
3665| 
3666| **结论：正常归属路径正确，组合错位受 K-01 影响。**
3667| 
3668| | 情形 | 实际结果 | 判定 |
3669| |---|---|---|
3670| | 50 日线在前、70 日线在后，intraday=50 | I，引被删第 3 行 | 正确 |
3671| | 70 日线在前、50 日线在后 | I，引被删第 3 行 | 正确 |
3672| | OHLC 矛盾行在前，有效行在后 | I，引被删第 2 行 | 正确 |
3673| | 有效行在前，OHLC 矛盾行在后 | I，引被删第 3 行 | 正确 |
3674| | 非数值竞争日线 | I，引用解析删除行 | 正确 |
3675| | symbol 不可靠，日期命中 | 对相同 sessionDate 跨 symbol 降 I | 正确 |
3676| | symbol 不可靠，日期不命中 | 保持原状态 | 正确 |
3677| | 日期不可靠，symbol 可靠 | 只降该 symbol | 正确 |
3678| 
3679| 代码证据：
3680| 
3681| - `VAL:70–93` 无效日线不会占用唯一键，首个有效行胜出。
3682| - `WRK:215–235` 解析删除和验证删除汇入统一输入。
3683| - `AUD:155–158` 两路 dropped 输入均传给 `checkSessions`。
3684| - `SES:221–235` 对竞争日线直接判 I。
3685| - `SES:340–353、405–414` 输出 `SESSION.DROPPED_DAILY_BAR`、原始行引用及日线歧义/缺失说明。
3686| 
3687| **关于降级方向的口径差异：**用户概括中包含 CONFIRMED→SUSPECTED，但 M-03 原裁定及 `docs/DATA_DICTIONARY.md:262` 明确要求竞争日线导致 session INDETERMINATE。此处采用更具体的 M-03 冻结裁定，两种顺序均 I 为正确行为。
3688| 
3689| ## 3.3 文件级不可用
3690| 
3691| **结论：检查方向及报告结构正确，报告 limitations 存在 K-04。**
3692| 
3693| 全部下列 Worker 结果都成功返回，`validateAuditReportShape` 均为空数组。
3694| 
3695| | 输入 | 验证 finding | 相关检查 | limitations |
3696| |---|---|---|---|
3697| | actions 10001 行 | `TOO_MANY_ROWS` | 无记录假设 S，明确 `no usable ... unavailable: TOO_MANY_ROWS` | 只称该文件存在解析或验证错误 |
3698| | prices 字节 `FF` | `INVALID_UTF8` | SPLIT、DISTRIBUTION、SESSION 均 I；相关检查说明 prices 不可用 | 未区分整体拒绝和部分解析 |
3699| | intraday 首行未闭合 | `PARSE_UNTERMINATED_QUOTE` | 不产生虚构 SESSION；其他检查正常 | 只称 intraday 解析不完整 |
3700| | intraday 缺必要列 | `MISSING_REQUIRED_COLUMN` | 无 SESSION；保留验证结果 | 同上 |
3701| | prices 21 个 symbol | `TOO_MANY_SYMBOLS` | 依赖检查均 I，明确 prices 不可用 | 称存在未命名的输入错误 |
3702| | 只有超 symbol 限额的 prices | `TOO_MANY_SYMBOLS` | 只有验证发现，无可构造的业务事件 | 无具体文件级不可用说明 |
3703| 
3704| 代码追踪：
3705| 
3706| - 解析拒绝码 `CSV:325、422、430、439、466、471、479、799`。
3707| - 验证限额转不可用 `WRK:187–208`。
3708| - 拆股假设文件级措辞 `SPL:785–803`、`EVD:121–127`。
3709| - prices 不可用的证据 `SPL:420–424`、`DIST:690–695`、`SES:399–404`。
3710| - 结构化不可用事实未传播至 limitations，见 `AUD:98–114、175`。
3711| 
3712| 当前只有 prices 验证层具有 `TOO_MANY_SYMBOLS` 检查，见 `VAL:41–49`。actions 和 intraday 的超行数通常已经被解析层拦截，不能把 Worker 的通用分支存在视为所有角色均实际经过该验证分支。
3713| 
3714| ## 3.4 带符号整数
3715| 
3716| **结论：本轮范围内正确。**
3717| 
3718| | 关键值 | 解析及验证结果 | 判定 |
3719| |---|---|---|
3720| | `volume=-0` | `0n`，无 `INVALID_VOLUME` | 正确 |
3721| | `volume=+5` | `5n`，无验证错误 | 正确 |
3722| | `volume=-2` | `-2n`，进入 `INVALID_VOLUME` | 正确 |
3723| | `split_num=-2` | `INVALID_SPLIT_RATIO`，CONFIRMED | 正确 |
3724| | `split_den=-1` | `INVALID_SPLIT_RATIO` | 正确 |
3725| | `123456789012345678901234567891` | 完整 bigint，日线与 intraday 相同大整数时 SESSION 为 C | 正确 |
3726| | `5.0` | `INVALID_NUMBER` | 正确 |
3727| | `+` | `INVALID_NUMBER` | 正确 |
3728| | `--5` | `INVALID_NUMBER` | 正确 |
3729| | ` 5` | trim 后 `5n` | 符合已有 CSV 字段统一 trim 语义 |
3730| 
3731| 代码证据：
3732| 
3733| - `CSV:44、633–636、670–684` 可选单个符号、数字及 64 字符界限。
3734| - `VAL:63–64、113–123、169–170` 域检查。
3735| - `EVD:430–439` 域违反属于确定性验证矛盾。
3736| - `SES:122、148–152、189` 使用 bigint 聚合、字符串及 Decimal 比较。
3737| - `SPL:340–341、669–670、750–751` 从 bigint 进入 Decimal。
3738| - `src/core/decimal.ts:3–7` 使用 `new Decimal(value.toString())`，没有先转 JavaScript Number。
3739| 
3740| 精度边界需要明确：bigint 存储、求和及文本输出保留整数精度，后续 Decimal 比率运算采用项目既定 **28 位有效数字**。不能将其描述为所有后续算术均具有无限精度。未发现本轮整数修改引入 Number 转换或整数溢出。
3741| 
3742| ---
3743| 
3744| # 四、新发现
3745| 
3746| ## K-01 — Ragged 多列与未终止引号组合使错误身份重新可信
3747| 
3748| **严重度：P0，发布阻断。**
3749| 
3750| **位置**
3751| 
3752| - `src/io/csv.ts:525–527、528–536、543–573、593–604`
3753| - `src/core/split-audit.ts:239–257、410–419、441`
3754| - `src/core/distribution-audit.ts:836–849、877–881`
3755| - `src/core/session-audit.ts:518–534、542–549`
3756| 
3757| ### 根因
3758| 
3759| 当前实现为：
3760| 
3761| ```ts
3762| const alignmentUnreliable = detail?.swallowed === true
3763|   || (cells.length !== header.length
3764|     && detail?.tokenized?.unterminatedFieldIndex === undefined);
3765| ```
3766| 
3767| 存在未终止字段时，整个列数不等条件被豁免。
3768| 
3769| 未闭合引号可以解释后续分隔符被吞并导致的列数不足，却无法解释**已经在引号前出现的额外列**。当实际列数已经超过表头，固定索引提取出的 symbol、日期、类型仍可能只是错位文本。
3770| 
3771| ### 本地行为复现 A：拆股及 session
3772| 
3773| 使用矩阵 S+T 基线，在 prices 第 22 行追加：
3774| 
3775| ```csv
3776| Y,X,2026-03-10,50,50,50,50,50,"2
3777| ```
3778| 
3779| prices 有 8 列，该记录已经产生 9 个单元格，最后一个引号未闭合。
3780| 
3781| 通过实际 Worker 审计，结果为：
3782| 
3783| | 检查 | 应有 | 实际 |
3784| |---|---|---|
3785| | X SPLIT | INDETERMINATE | **CONSISTENT** |
3786| | Y SPLIT | INDETERMINATE | INDETERMINATE |
3787| | X SESSION | INDETERMINATE | **CONSISTENT** |
3788| | Y SESSION | INDETERMINATE | INDETERMINATE |
3789| 
3790| X 检查没有引用第 22 行，拆股 missingEvidence 甚至显示：
3791| 
3792| > The window and basis declarations are complete.
3793| 
3794| 对照组只去掉额外的未闭合引号，保留相同的前导错位列：
3795| 
3796| ```csv
3797| Y,X,2026-03-10,50,50,50,50,50,2
3798| ```
3799| 
3800| 四个检查全部正确降为 I，均引用第 22 行。
3801| 
3802| 这证明增加一个解析错误反而恢复了确定性结论。
3803| 
3804| ### 本地行为复现 B：错误 CONFIRMED
3805| 
3806| 将上述基线的拆股后价格改为 100，保留明确 2:1 拆股，使未受删除影响时产生确定性矛盾。
3807| 
3808| 追加同一未闭合错位行后：
3809| 
3810| - 期望 X、Y 均从 CONFIRMED 降为 SUSPECTED。
3811| - 实际 X 仍为 **CONFIRMED_INCONSISTENCY**。
3812| - Y 正确降为 SUSPECTED_ANOMALY。
3813| 
3814| ### 本地行为复现 C：现金分配
3815| 
3816| 矩阵 D 基线追加：
3817| 
3818| ```csv
3819| Y,X,2026-03-10,cash_dividend,2,,"bad
3820| ```
3821| 
3822| 实际 X 分配仍 **CONSISTENT**，Y 为 INDETERMINATE。X 没有引用删除行。
3823| 
3824| ### 本地行为复现 D：action_type 错位
3825| 
3826| 矩阵 S 基线追加：
3827| 
3828| ```csv
3829| X,2026-03-10,cash_dividend,stock_split,,2,"1
3830| ```
3831| 
3832| 实际 X、Y 拆股全部保持 CONSISTENT。代码将错位得到的 `cash_dividend` 视为可靠现金标签，直接排除了拆股传播。
3833| 
3834| ### 本地行为复现 E：intraday 自身错位
3835| 
3836| X 日线和有效 regular bar 均为 50，追加：
3837| 
3838| ```csv
3839| Y,X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,"2
3840| ```
3841| 
3842| X SESSION 实际仍为 **CONSISTENT**。
3843| 
3844| ### 规格依据与修复方向
3845| 
3846| PROJECT_BOOK §6.2、§6.3、§6.4、§6.5、§7.4，IMPLEMENTATION_PLAN §0，以及 M-08 的逐字段可靠性裁定。
3847| 
3848| 至少应保证已超过表头列数的记录无条件全归属不可靠。未终止字段只能在前缀对齐仍成立时保留前缀可靠性。补齐上述五个 Worker 回归，并直接断言三标志、被删行 RowRef 和确切降级状态。
3849| 
3850| ---
3851| 
3852| ## K-02 — 已存在但被删除的拆股记录仍被描述成记录不存在
3853| 
3854| **严重度：P1，发布阻断。**
3855| 
3856| **位置**
3857| 
3858| - `src/core/split-audit.ts:785–803、844–866`
3859| - `src/core/evidence.ts:119–127、212–239`
3860| - `src/worker/audit.worker.ts:221–227`
3861| 
3862| ### 输入和复现
3863| 
3864| 使用矩阵 H 基线，actions 只有：
3865| 
3866| ```csv
3867| symbol,ex_date,action_type,cash_amount,split_num,split_den
3868| X,2026-03-10,stock_split,,-2,1
3869| ```
3870| 
3871| 本地通过 Worker 运行，获得：
3872| 
3873| - `INVALID_SPLIT_RATIO`，验证结论 CONFIRMED。
3874| - X 的 `SPLIT_LIKE_JUMP_NO_RECORD`，SUSPECTED。
3875| - `SPLIT.DROPPED_ROWS` 正确引用 actions 第 2 行。
3876| - 同一 finding 的反证却写：
3877| 
3878| > No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
3879| 
3880| missingEvidence 同时声称：
3881| 
3882| > A corporate action record for the suspected split is missing.
3883| 
3884| 这些陈述与实际输入冲突。记录明确存在，缺少的是有效拆股比例。
3885| 
3886| 另以 `,2026-03-10,stock_split,,2,1` 运行，无法确定 symbol 的删除行也没有阻止绝对的无记录断言。
3887| 
3888| ### 期望
3889| 
3890| 依据 §6.2、§6.5、§7.4 和计划 §0：
3891| 
3892| - 可靠归属且已知为拆股的删除行，应说明已提供拆股记录但无法用于计算。
3893| - 可能属于该窗口的未知归属行动，应说明无法确定是否存在适用记录。
3894| - 只有输入和相关归属足以排除适用记录时，才能作确定的无记录陈述。
3895| 
3896| M-04 已经修复整文件拒绝分支，但未覆盖逐行删除这一独立通道。
3897| 
3898| ---
3899| 
3900| ## K-03 — action_type 不可靠时，合成分配组仍断言存在现金分配记录
3901| 
3902| **严重度：P1，发布阻断。**
3903| 
3904| **位置**
3905| 
3906| - `src/core/distribution-audit.ts:375–377、496–512、829–845`
3907| - `src/io/csv.ts:534–536、556–560`
3908| 
3909| ### 输入和复现
3910| 
3911| 使用矩阵 H 的价格基线，actions 唯一数据行为：
3912| 
3913| ```csv
3914| X,2026-03-10,"cash_"dividend,2,,
3915| ```
3916| 
3917| 本地 Worker 结果：
3918| 
3919| - `INVALID_CSV`。
3920| - 拆股假设 S。
3921| - 合成 DISTRIBUTION 为 I。
3922| - `DIST.ACTION_RECORD` 引用 actions 第 2 行，observed 为：
3923| 
3924| ```text
3925| cashDividend=0, ordinary=0, capitalGain=0,
3926| returnOfCapital=0, unknown=0
3927| ```
3928| 
3929| 解释为：
3930| 
3931| > Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.
3932| 
3933| ### 问题与期望
3934| 
3935| 该行的 action_type 已被正确标为不可靠，实际无法确认它是现金分配。保守地将它纳入两条检查通道是正确的，但证据不能进一步断言其现金身份，更不能让全零聚合值看上去像已观测到的金额。
3936| 
3937| 依据 §6.3、§6.5、§7.4 和计划 §0，应明确区分：
3938| 
3939| - 有可靠现金类型，但金额缺失。
3940| - 行动类型未知，可能涉及现金分配。
3941| - 未提供可用现金金额，无法计算。
3942| 
3943| 建议对合成组增加来源分类，并在没有可靠现金记录时使用 unavailable/unknown 表述。
3944| 
3945| ---
3946| 
3947| ## K-04 — 整文件不可用事实在 limitations 中退化为普通解析错误
3948| 
3949| **严重度：P2。**
3950| 
3951| **位置**
3952| 
3953| - `src/core/audit.ts:98–114、136、175`
3954| - `src/core/validate.ts:21–23、46–49`
3955| - `src/worker/audit.worker.ts:161–165、187–208`
3956| - `src/core/evidence.ts:394–411`
3957| 
3958| ### 输入和复现
3959| 
3960| 分别运行以下本地 Worker 输入：
3961| 
3962| 1. actions 10001 行。
3963| 2. prices 含非法 UTF-8 字节 `FF`。
3964| 3. intraday 表头未终止或列不足。
3965| 4. prices 含 21 个不同 symbol。
3966| 
3967| 前三类均仅返回类似下面的 limitation：
3968| 
3969| > File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
3970| 
3971| 第四类实际返回：
3972| 
3973| > At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.
3974| 
3975| `unavailableFiles` 已携带角色和错误码，但 `errorFileLimitations()` 只使用原始 issues。
3976| 
3977| ### 期望
3978| 
3979| 依据 §7.4 和 M-04 的文件级证据要求，limitations 应明确标出：
3980| 
3981| - 被整体拒绝的文件身份。
3982| - 拒绝原因。
3983| - 零可用记录。
3984| - 因此未执行或受限制的检查。
3985| 
3986| 验证 finding 已保留关键错误码，相关业务检查方向正确，因此列为 P2。intraday 不合成 SESSION 的决定可以保留。
3987| 
3988| ---
3989| 
3990| ## K-05 — 确定覆盖与可能覆盖混合时，所有删除行被统一描述为可能覆盖
3991| 
3992| **严重度：P2。**
3993| 
3994| **位置**
3995| 
3996| - `src/core/split-audit.ts:272–275、392–414、853–866`
3997| - `src/core/distribution-audit.ts:353–356、593–623、705–724`
3998| - `src/core/session-audit.ts:325–353、405–434`
3999| 
4000| ### 输入和复现
4001| 
4002| 矩阵 D 基线追加：
4003| 
4004| ```csv
4005| X,2026-03-10,cash_dividend,bad,,
4006| ,bad,cash_dividend,2,,
4007| ```
4008| 
4009| X 的实际结果为 I，正确引用两行，但 missingEvidence 为：
4010| 
4011| > 2 dropped action row(s) may fall in the interval (attribution unknown) ...
4012| 
4013| 第 4 行的 X 和日期均可靠，能够确定落入区间，第 5 行才属于可能覆盖。
4014| 
4015| 相同现象已在拆股混合输入以及未终止记录的 Y 首行与未知尾部组合中复现。
4016| 
4017| ### 期望
4018| 
4019| 依据 §7.4、计划 §0 和 `TYP:271–288` 的逐行确定性契约，将确定覆盖与可能覆盖分开描述，并分别关联对应 RowRef。
4020| 
4021| 现有实现没有把未知行升级成确定覆盖，也没有遗漏 RowRef，属于证据精度退化，列 P2。
4022| 
4023| ---
4024| 
4025| ## K-06 — 未识别 action_type 的 reliableActionType 仍为 true
4026| 
4027| **严重度：P2。**
4028| 
4029| **位置**
4030| 
4031| - `src/io/csv.ts:556–560、570–573、696–711`
4032| - `src/core/types.ts:215–224、241–249`
4033| - `src/core/split-audit.ts:247–257`
4034| - `src/core/distribution-audit.ts:829–835`
4035| 
4036| ### 输入和复现
4037| 
4038| 调用实际 `parseActionsCsv`：
4039| 
4040| ```csv
4041| symbol,ex_date,action_type,cash_amount,split_num,split_den
4042| X,2026-03-10,mistyped,2,,
4043| ```
4044| 
4045| 返回的删除记录包含：
4046| 
4047| ```json
4048| {
4049|   "code": "UNKNOWN_ACTION_TYPE",
4050|   "symbol": "X",
4051|   "exDate": "2026-03-10",
4052|   "actionType": "mistyped",
4053|   "reliableSymbol": true,
4054|   "reliableDate": true,
4055|   "reliableActionType": true
4056| }
4057| ```
4058| 
4059| 解析器的枚举检查已经拒绝该值，`noteDropped` 仅检查其非空及 tokenizer 清洁性。
4060| 
4061| ### 期望
4062| 
4063| 依据 §6.5、计划 §0 及逐字段可靠性契约，未通过正式 action_type 枚举解析的值应标为不可靠；如需保留原始标签用于诊断，应与可靠类型分开存储。
4064| 
4065| 当前拆股、分配消费者仍通过已知类型集合二次判断，因此未观察到因此产生的错误确定性结论。该项属于结构化字段语义不一致，列 P2。
4066| 
4067| 如果项目决定将 `reliableActionType` 定义为“原始文本可准确提取”，则需要同步修改类型契约及相关文档，明确区别于已验证的行动类型。
4068| 
4069| ---
4070| 
4071| # 五、FIX3_REPORT §5 六项偏离裁定
4072| 
4073| | 偏离项 | 裁定 | 实现证据及理由 |
4074| |---|---|---|
4075| | ① 未终止记录保留前缀可靠性 | **部分满足** | CSV:525–536。正常对齐及真实吞并尾部测试通过；已多列的首行仍豁免错位保护，导致 K-01。 |
4076| | ② M-09 在累计层断链 | **满足** | DIST:485–489、972–990。保留区间判断所需乘数，累计值在断裂后不再恢复；P9 降级方向保持。 |
4077| | ③ intraday 不合成 session，验证整文件限额视为不可用 | **部分满足** | AUD:155–158；WRK:187–208。无分组时不虚构 SESSION 合理，验证限额正常识别；limitations 文件级事实不足，见 K-04。 |
4078| | ④ rowCount 按吞并物理行计 | **满足，逐行处理范围内** | CSV:210–215、453–460、593–598。物理行、EOF、空记录对账正确。整文件拒绝需要明确例外。 |
4079| | ⑤ 多 tokenizer 错误只发一条 issue | **满足** | CSV:109–111、223–226、534–536、593–598。全部错误字段独立标记，未终止错误优先，首行单 issue。 |
4080| | ⑥ 日期作用域现金行使用 may-fall | **满足，单一确定性集合内** | DIST:877–881、353–356。可靠日期不能替代未知 symbol。混合确定性呈现问题见 K-05。 |
4081| 
4082| 偏离中直接引入错误结论方向的是①的实现边界。
4083| 
4084| ---
4085| 
4086| # 六、回归抽查
4087| 
4088| ## 6.1 实际运行结果
4089| 
4090| 全量运行：
4091| 
4092| ```bash
4093| npm test -- --no-cache
4094| ```
4095| 
4096| | 项目 | 结果 |
4097| |---|---:|
4098| | Test Files | 33 / 33 passed |
4099| | Tests | 301 / 301 passed |
4100| | Exit code | 0 |
4101| | Duration | 19.14s |
4102| 
4103| 首次受限环境运行出现 23 个失败，错误均涉及 `spawnSync python3 EPERM`。允许本地 oracle 子进程后，以相同命令重跑，全量通过。首次失败没有作为产品缺陷计入。
4104| 
4105| 专项运行：
4106| 
4107| ```bash
4108| npm test -- --no-cache \
4109|   tests/unit/repro-r3-astra.test.ts \
4110|   tests/unit/repro-r3-coordinator.test.ts \
4111|   tests/unit/fix3-regressions.test.ts
4112| ```
4113| 
4114| | 项目 | 结果 |
4115| |---|---:|
4116| | Test Files | 3 / 3 passed |
4117| | Tests | 39 / 39 passed |
4118| | Exit code | 0 |
4119| | Duration | 1.14s |
4120| 
4121| ## 6.2 AA-01 至 AA-08 精确状态集合
4122| 
4123| `tests/unit/audit.test.ts:75–84、88–126` 使用完整的 `category:status` 多重集比较，同时检查 summary、证据结构和 ID。
4124| 
4125| | Fixture | 预期精确集合 | 实际 | 错误 CONFIRMED |
4126| |---|---|---|---:|
4127| | AA-01 | SPLIT:CONSISTENT | 一致 | 0 |
4128| | AA-02 | SPLIT:CONSISTENT | 一致 | 0 |
4129| | AA-03 | SPLIT:SUSPECTED_ANOMALY | 一致 | 0 |
4130| | AA-04 | DISTRIBUTION:CONSISTENT | 一致 | 0 |
4131| | AA-05 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
4132| | AA-06 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
4133| | AA-07 | SESSION:SUSPECTED_ANOMALY | 一致 | 0 |
4134| | AA-08 | SESSION:INDETERMINATE | 一致 | 0 |
4135| 
4136| **八组完全一致，错误 CONFIRMED 合计 0。** 独立 Python oracle 相关单测亦在重跑中全绿。
4137| 
4138| ## 6.3 1000 扰动 Worker 路径
4139| 
4140| `tests/unit/worker.test.ts:138–179`：
4141| 
4142| - 固定种子 `20261213`。
4143| - 循环构造 1000 组价格 CSV。
4144| - 每次通过 `handleAuditRequest`，包含真实输入解析、验证、审计和报告生成。
4145| - 每次要求存在 RESULT。
4146| - 所有 SPLIT finding 状态限定在 SUSPECTED_ANOMALY 或 INDETERMINATE。
4147| - 最后直接断言 `splitFindings > 300`。
4148| 
4149| 实测通过，证明：
4150| 
4151| | 指标 | 结果 |
4152| |---|---:|
4153| | 输入案例 | 1000 |
4154| | 错误 CONFIRMED | 0 |
4155| | 错误 CONSISTENT | 0 |
4156| | 实际检测数 | >300 |
4157| 
4158| 测试没有打印精确检测总数，因此只报告已由断言证明的下界。
4159| 
4160| ## 6.4 确定性序列化
4161| 
4162| | 属性 | 实现或测试位置 | 结论 |
4163| |---|---|---|
4164| | 同输入、配置、createdAt 字节一致 | `audit.test.ts:198–201` | 通过 |
4165| | 改变 createdAt 仅改变对应行 | `audit.test.ts:204–213` | 通过 |
4166| | findings 排序 | AUD:163–165；`export.test.ts:154–164` | 通过 |
4167| | 连续 ID 分配 | AUD:163–165；`audit.test.ts:125–126` | 通过 |
4168| | manifest 角色顺序 | AUD:117–120、171；`worker.test.ts:47` | 通过 |
4169| | 顶层、summary、config、finding 键序 | `export.test.ts:82–121、140–152` | 通过 |
4170| | undefined 可选键省略 | `export.test.ts:124` 起 | 通过 |
4171| 
4172| 覆盖边界：现有 manifest 顺序测试直接断言 prices、actions 两角色。本轮临时 Worker 测试还逆序传入 intraday、actions、prices，实际报告按 prices、actions、intraday 排列。现有排序测试对完整排序比较器的各级 tie-breaker 并没有逐一构造独立反例。
4173| 
4174| ## 6.5 repro-r3 迁移完整性
4175| 
4176| 使用迁移前 Git 历史提取原始文件，与当前文件进行统一 diff：
4177| 
4178| ```bash
4179| git show c22fb1d^:evidence/review/repro-r3-astra.test.ts \
4180|   | diff -u - tests/unit/repro-r3-astra.test.ts
4181| 
4182| git show c22fb1d^:evidence/review/repro-r3-coordinator.test.ts \
4183|   | diff -u - tests/unit/repro-r3-coordinator.test.ts
4184| ```
4185| 
4186| 两份文件的差异均只有开头新增两行迁移说明注释。
4187| 
4188| | 测试集 | 项数 | 断言迁移 | 运行结果 |
4189| |---|---:|---|---|
4190| | repro-r3-astra | 9 | 原样保留 | 9/9 |
4191| | repro-r3-coordinator | 19 | 原样保留 | 19/19 |
4192| | 合计 | 28 | 未弱化 | **28/28** |
4193| 
4194| **迁移没有弱化断言。** 原始断言自身仍存在证明力边界：
4195| 
4196| - A:67–70、88–90、111–112 一类 `every(status !== CONSISTENT)` 未统一要求 finding 非空或精确目标状态。
4197| - A:162–166 文件不可用仅要求正则命中，未同时禁止其他证据作相反陈述。
4198| - A:207–210 M-06 仅排除特定旧字符串。
4199| - C:93、112 ragged 两项检查非 CONSISTENT，没有禁止错误 CONFIRMED。
4200| - C:485–487 累计断链使用可选链，缺失 TOTAL interpretation 也可能通过 `toBeUndefined()`。
4201| 
4202| 这些限制有助于解释 28 项迁移回归全绿时仍能发现组合问题。
4203| 
4204| ## 6.6 fix3-regressions 11 项测试质量
4205| 
4206| | 位置 | 用例 | 评价 |
4207| |---|---|---|
4208| | F:54–65 | `a ragged record marks every attribution field unreliable` | **强**，直接检查标志和恢复值删除；仅普通 ragged |
4209| | F:67–78 | `two malformed fields are both unreliable while a clean field stays reliable` | **强**，检查独立可靠性及未污染日期 |
4210| | F:80–98 | `an unterminated quote yields one dropped record per swallowed line` | **强**，逐行号和归属检查；未覆盖多列首行 |
4211| | F:102–123 | `a malformed session_date downgrades only its own symbol` | **部分**，Y 精确断言，X 仅检查非 C |
4212| | F:125–145 | `a dropped cash row ... stays within its symbol` | **部分**，隔离目标正确，X 未精确断言 I |
4213| | F:149–171 | `a parse-dropped competing daily bar ...` | **强**，状态、RowRef、歧义措辞 |
4214| | F:173–191 | `an unavailable prices file still produces a report ...` | **强**，错误码、状态、结构及文件级说明 |
4215| | F:195–207 | `pure blank lines are not counted but dropped records are` | **强**，对账删除记录和计数 |
4216| | F:209–219 | `an unterminated span counts once per physical line it covers` | **强**，恒等式和精确数量 |
4217| | F:221–234 | `split_num=-2 is a parsed domain violation` | **强**，明确域违反及 CONFIRMED |
4218| | F:236–249 | `volume=+5 ... volume=5.0 ...` | **部分**，区分文法正确，+5 分支未直接检查 bigint 值 |
4219| 
4220| 总体评价：**8 项强、3 项部分**。11 项均有实际规格目的，没有发现纯粹复制实现现状作为期望的测试。
4221| 
4222| ---
4223| 
4224| # 七、已查无发现项
4225| 
4226| 以下路径在本轮限定输入内已验证正常，可作为后续复审的稳定对照。
4227| 
4228| 1. **普通多畸形字段**：第二个错误字段为 symbol、日期或 action_type 时，恢复出的猜测值均不会直接进入可靠身份。
4229| 2. **普通 ragged 行**：多列、缺列均能触发全归属不可靠。
4230| 3. **吞并尾部**：每个被吞物理行产生独立删除记录，首行身份不会缩小尾部传播范围。
4231| 4. **换行计数**：CRLF、独立 CR、独立 LF、EOF 无额外内容的结尾换行均正确。
4232| 5. **空记录**：纯空白记录排除，带错误的独立空引号记录计入。
4233| 6. **单 issue 优先级**：多 tokenizer 错误合并为单 issue 时，未闭合错误优先，全部污染字段仍标记。
4234| 7. **现金日期边界**：可靠日期排除区间外记录，前端点开区间与后端点闭区间保持。
4235| 8. **拆股窗口边界**：完整窗口之外的删除行不误降，短窗口跨度内保守降级。
4236| 9. **跨 symbol 隔离**：可靠 symbol 与未知日期组合只影响该 symbol。
4237| 10. **日线解析删除和验证删除**：两条路径均传播至同日 SESSION。
4238| 11. **重复日线顺序**：冲突双有效行的前后次序不会再翻转 session 结论。
4239| 12. **无效行不占唯一键**：首个有效行胜出，删除记录仍保留原始物理引用。
4240| 13. **累计断链**：价格端点不可靠时，理论和观察累计均保持 undefined。
4241| 14. **整文件 actions 超行数**：假设改述为无可用行动记录，文件错误码正确。
4242| 15. **prices 非法 UTF-8**：仍返回结构合法的报告，现有依赖检查全部 I。
4243| 16. **intraday 表头拒绝**：不合成不存在的 SESSION，保留验证 finding。
4244| 17. **验证整文件 symbol 限额**：Worker 正确识别为不可用输入，业务检查未恢复确定性。
4245| 18. **带符号整数与 30 位整数**：解析、域分类、bigint 聚合及字符串传递通过。
4246| 19. **AA 固定样本、1000 Worker 扰动、确定性序列化**：现有门禁全部通过。
4247| 20. **R3 迁移**：28 项原始测试无断言变更，迁移后全部通过。
4248| 
4249| 本轮没有重新运行浏览器 e2e、性能门禁及浏览器竞态测试，未对这些范围给出新的通过结论。
4250| 
4251| ---
4252| 
4253| # 八、总评与修复优先级
4254| 
4255| ## 8.1 缺陷统计
4256| 
4257| | 严重度 | 数量 | ID | 发布影响 |
4258| |---|---:|---|---|
4259| | P0 | **1** | K-01 | 错误 CONSISTENT、错误 CONFIRMED |
4260| | P1 | **2** | K-02、K-03 | 证据作出与输入事实冲突或无法证明的陈述 |
4261| | P2 | **3** | K-04、K-05、K-06 | 文件级事实、混合确定性措辞及标志契约 |
4262| | P3 | 0 | — | — |
4263| | **合计** | **6** | | |
4264| 
4265| ## 8.2 建议修复顺序
4266| 
4267| **第一优先级：K-01。**
4268| 
4269| 收紧 `CSV:525–527` 的未终止记录对齐豁免，增加多列与未闭合引号的交叉测试。必须同时验证拆股的 C→I、F→S、分配降级、session 降级以及 action_type 错位。
4270| 
4271| **第二优先级：K-02、K-03。**
4272| 
4273| 统一拆股记录存在性与现金记录存在性的证据生成逻辑，区分有效记录、已知存在但不可用、类型或归属不明、文件不可用、确实未找到记录。增加对完整 hypothesis、supportingEvidence、counterEvidence、missingEvidence 的联合断言。
4274| 
4275| **第三优先级：K-04、K-05、K-06。**
4276| 
4277| 将 `unavailableFiles` 写入 limitations，将确定和可能覆盖的删除记录分开陈述，统一未知行动类型的可靠性标志语义。
4278| 
4279| ## 8.3 发布裁定
4280| 
4281| **NO-GO。**
4282| 
4283| `43f356b` 的 fix-3 已经关闭大部分 R3 原始缺陷，现有 301 项单测全部通过，迁移完整性也成立。但 K-01 的实测结果直接违反 §6.5 的充分输入要求，同时影响三种业务检查，并能造成两种错误确定性方向。K-02、K-03 进一步表明删除行传播到达检查之后，报告证据仍可能超出输入能够证明的事实。
4284| 
4285| 在 **K-01、K-02、K-03 修复并补入可复现的强断言回归之前，不满足 P0/P1=0 的发布冻结条件**。
4286| tokens used
4287| 83,235
4288| # P048 ActionAudit — T013 Round 4 定向复审报告
4289| 
4290| **总评：NO-GO，暂不可进入发布冻结。**
4291| 
4292| 被审提交 `43f356b`，本轮发现 **P0 × 1、P1 × 2、P2 × 3、P3 × 0**。15 条复审项中，10 条 FIXED，5 条 PARTIALLY_FIXED，0 条 NOT_FIXED。
4293| 
4294| 最重要的残余问题是 **K-01：ragged 行与未终止引号同时出现时，逐字段可靠性契约仍可失效**。本地 Worker 行为测试已经复现错误的 `CONSISTENT` 和 `CONFIRMED_INCONSISTENCY`。
4295| 
4296| 现有回归测试全部通过，包括 301 项单元测试、28 项 R3 迁移测试和 11 项 fix-3 新增测试。上述缺陷位于既有测试未覆盖的组合面。
4297| 
4298| ## 审查范围与证据口径
4299| 
4300| - 已核实 HEAD 为 `43f356b`。
4301| - 阅读了 R3 报告、FIX3_REPORT、BUILD_LOG 末两节、有关源码及回归测试。
4302| - 当前工作树未包含独立的 `PROJECT_BOOK.md` 和 `IMPLEMENTATION_PLAN.md`。冻结规格依据本地 `evidence/review/astra_output_round3.txt:839–1048` 保存的章节原文，以及 R3 各项裁定引用。未独立核对原始规格文件哈希。
4303| - 全程使用本地合成数据，调用实际 CSV 解析器及 `handleAuditRequest`，检查 Worker 报告和 `validateAuditReportShape`。组合测试脚本置于 `/tmp`，没有修改项目源码、测试或受版本控制的文档。
4304| - 项目实际枚举使用 `SUSPECTED_ANOMALY`。下文使用该名称，与冻结规格及源码保持一致。
4305| 
4306| ---
4307| 
4308| # 一、逐条裁定表
4309| 
4310| 为控制表格宽度，使用以下路径缩写。
4311| 
4312| | 缩写 | 当前源码或测试文件 |
4313| |---|---|
4314| | CSV | `src/io/csv.ts` |
4315| | SPL | `src/core/split-audit.ts` |
4316| | DIST | `src/core/distribution-audit.ts` |
4317| | SES | `src/core/session-audit.ts` |
4318| | AUD | `src/core/audit.ts` |
4319| | VAL | `src/core/validate.ts` |
4320| | EVD | `src/core/evidence.ts` |
4321| | WRK | `src/worker/audit.worker.ts` |
4322| | TYP | `src/core/types.ts` |
4323| | A | `tests/unit/repro-r3-astra.test.ts` |
4324| | C | `tests/unit/repro-r3-coordinator.test.ts` |
4325| | F | `tests/unit/fix3-regressions.test.ts` |
4326| 
4327| 测试评价中，**强**表示直接断言目标规格属性，**部分**表示断言覆盖目标属性的一部分，仍存在漏检可能。
4328| 
4329| | ID | 裁定 | 当前代码证据 | 回归测试位置与用例 | 理由 |
4330| |---|---|---|---|---|
4331| | M-01 | **FIXED** | CSV:170–172、201–205、223–226、528–536、543–573 | A:54、74 `second malformed field` 两变体；F:67 `two malformed fields are both unreliable` | tokenizer 保存全部错误索引，第二个畸形字段不再使用恢复值。F 为强断言，A 的非 CONSISTENT 断言较弱。 |
4332| | M-02 | **FIXED** | CSV:198–217、593–598 | A:95 `a swallowed conflicting bar must not leave the session CONSISTENT`；F:80 `an unterminated quote yields one dropped record per swallowed line` | 被吞物理行分别生成全不可靠 dropped 记录。F 强断言行号及归属，A 有冲突对照。首行自身的独立错位问题归 K-01。 |
4333| | M-03 | **FIXED** | WRK:230–235；AUD:155–158；SES:221–235、340–353、405–414、542–565 | A:129 `conflicting duplicate daily bars`；F:149 `a parse-dropped competing daily bar` | 解析及验证丢弃的日线均进入 session。双顺序、明确状态和 RowRef 均有强断言。 |
4334| | M-04 | **FIXED** | CSV:433–440、469–481、799；WRK:187–208；SPL:785–803；EVD:121–127 | A:148 `an over-limit actions file`；F:173 `an unavailable prices file` | 整文件拒绝已传递至相关检查。A 只检查 missingEvidence 正则，F 检查明确状态、错误码及结构。逐行删除后的记录存在性另计 K-02。 |
4335| | M-05 | **FIXED** | DIST:852–855、877–881 | A:170 `dropped cash row dated after the interval`；C:148 `dropped cash row after the interval` | 可靠日期用于 `(prevRow, exRow]` 筛选，两项均直接断言区间外仍 CONSISTENT。 |
4336| | M-06 | **FIXED** | DIST:353–356、604–613、705–716；SPL:272–275 | A:192 `missingEvidence does not claim the row is certainly inside the interval` | 单条不可归属行动已改用 may-fall。原测试仅排除旧字符串，未正向断言新措辞。混合确定性分组另计 K-05。 |
4337| | M-07 | **FIXED** | CSV:453–460、581–598 | A:214 `an unterminated lone quote counts as a data record`；F:195、209 `pure blank lines`、`an unterminated span` | 含错误的空记录不再被计数阶段忽略。计数和实际删除记录数均有强断言。 |
4338| | M-08 | **PARTIALLY_FIXED** | CSV:525–527、593–604 | C:75、96 `extra leading cell`、`extra date-like cell`；F:54 `a ragged record marks every attribution field unreliable` | 普通多列、缺列已修；未终止引号无条件豁免列数错位，额外列仍可能被信任。见 K-01。 |
4339| | M-09 | **FIXED** | DIST:485–489、965–992 | C:462 `theoretical cumulative breaks when an interval endpoint may be displaced`；C:210 `distribution confirmation downgrades to SUSPECTED` | 理论及观察累计链永久断裂，区间乘数仍用于本区间判断。累计测试只覆盖 TOTAL 理论值，观察链主要由代码核实。 |
4340| | M-10 | **FIXED** | CSV:44、670–684；VAL:63–64、113–123、169–170；EVD:430–439 | A:234 `volume=-1 ...`；F:221、236 `split_num=-2`、`volume=+5 ... volume=5.0` | 可选符号整数进入 bigint，再由验证层判域违反。负量、负比例、正号、非整数均有规格断言。 |
4341| | R-04 | **PARTIALLY_FIXED** | CSV:525–536；SES:518–534 | A:54、95；F:102 `a malformed session_date downgrades only its own symbol` | 普通畸形和吞行已覆盖，但 K-01 的错位 intraday 首行仍能使 X session 误 CONSISTENT。 |
4342| | R-05 | **PARTIALLY_FIXED** | CSV:525–527；DIST:836–849、862–881 | F:125 `a dropped cash row with reliable symbol but unreliable date`；C:303 `unattributable dropped action row` | 普通区间传播、日期过滤和合成组已修；K-01 可令被删现金行错误排除 X。 |
4343| | N-02 | **PARTIALLY_FIXED** | CSV:498–507、525–536、543–573；TYP:215–224 | C:345、366 `unterminated quote in the symbol field`、`malformed quote on the amount field`；F:54、67 | 日历合法性和多字段标记正常，组合错位仍直接违反归属可靠性契约。 |
4344| | N-11 | **PARTIALLY_FIXED** | CSV:198–232、525–527、583–599 | A:95；C:388 `BOM + CRLF + quoted CRLF keep physical row numbers`；F:80 | 独立吞并行恢复成功。未终止记录自身存在已可证明的错位时仍错误保留身份，属于同一恢复契约。 |
4345| | N-14 | **FIXED** | CSV:534–536、556–560；SPL:247–257；DIST:829–835 | A:74 `second malformed field (action_type) must not be trusted as known cash`；F:67 | 畸形 action_type 的恢复值不会再被识别为已知现金类型。额外列导致整体错位属于 K-01；未知类型的标志语义见 K-06。 |
4346| 
4347| ### 裁定汇总
4348| 
4349| | 裁定 | 数量 | ID |
4350| |---|---:|---|
4351| | FIXED | 10 | M-01–M-07、M-09、M-10、N-14 |
4352| | PARTIALLY_FIXED | 5 | M-08、R-04、R-05、N-02、N-11 |
4353| | NOT_FIXED | 0 | — |
4354| 
4355| 五条 PARTIALLY_FIXED 共用 K-01 根因，严重度统计只计一次。
4356| 
4357| ---
4358| 
4359| # 二、归属可靠性矩阵抽查
4360| 
4361| ## 2.1 输入构造与断言标准
4362| 
4363| 使用与 `A:16–22` 一致的明确口径配置。
4364| 
4365| - `priceBasis=UNADJUSTED`
4366| - `volumeBasis=UNADJUSTED`
4367| - `adjCloseSemantics=TOTAL_RETURN_ADJUSTED`
4368| - `dividendsFieldSemantics=ORDINARY_ONLY`
4369| 
4370| 基础数据如下，X、Y 两个 symbol 分别构造相同对照。
4371| 
4372| | 基线 | 构造 | 实测基线 |
4373| |---|---|---|
4374| | S，记录型拆股 | 03-05 至 03-09 收盘 100、量 1；03-10 至 03-14 收盘 50、量 2；03-10 明确 2:1 拆股 | X、Y 均 CONSISTENT |
4375| | H，无记录假设 | 同 S 的日线，移除有效拆股记录 | X、Y 均 SUSPECTED_ANOMALY |
4376| | D，现金分配 | 03-09 Close=100、AdjClose=98；03-10 两者均为 100；现金分红 2 | X、Y 均 CONSISTENT |
4377| | T，session | 03-10 日线 OHLC 全 50、量 2；regular bar 与之相同 | X、Y 均 CONSISTENT |
4378| 
4379| 以下使用简写：
4380| 
4381| - `d` = `2026-03-10`，`o` = `2026-03-11`。
4382| - `V` = `50,50,50,50,50,2`，用于 prices。
4383| - `B` = `2026-03-10T10:00:00Z,regular,50,50,50,50,2`，用于 intraday。
4384| - `C` = CONSISTENT，`I` = INDETERMINATE，`S` = SUSPECTED_ANOMALY，`F` = CONFIRMED_INCONSISTENCY。
4385| - `p22`、`a4`、`i4` 分别表示相应角色文件的物理行号，Worker 使用 `role:fileName` 身份。
4386| - 四项断言顺序为 **方向 / 作用域 / 措辞 / RowRef 与 missingEvidence**。
4387| - `—` 表示该项不应产生降级证据，实际也未产生。对于 H，状态维持 S 仍须验证相关证据是否增加。
4388| 
4389| ## 2.2 实测矩阵
4390| 
4391| | # | 组合及追加关键行 | 预期 | 实际结果及路径 | 四项断言 / 判定 |
4392| |---|---|---|---|---|
4393| | 01 | T，symbol 畸形 `"Y"z,d,B` | X、Y 均 C→I | X、Y 均 I，i4 may belong。CSV:223–226、536 → SES:527–534、425–434 | ✓✓✓✓ 正确 |
4394| | 02 | T，日期坏 `X,bad,B` | X→I，Y 保持 C | X I 引 i4，Y C。CSV:498–507 → SES:527–534 | ✓✓✓✓ 正确 |
4395| | 03 | T，双坏 `,bad,B` | 跨 symbol 全降 I | X、Y 均 I，引 i4，归属未知。SES:517–534、325–338 | ✓✓✓✓ 正确 |
4396| | 04 | T，ragged 缺列 `Y,d,bad` | 全降 I | X、Y 均 I，引 i4。CSV:525–527、601–604 → SES:527–534 | ✓✓✓✓ 正确 |
4397| | 05 | T，ragged 多列 `Y,d,B,extra` | 全降 I | X、Y 均 I，引 i4，未按 Y 精确归属。CSV:525–527 → SES:527–534 | ✓✓✓✓ 正确 |
4398| | 06 | S+T，日线缺 symbol、日期命中 `,d,bad,50,50,50,50,2` | 两机制、两个 symbol 均 C→I | 四个检查均 I，均引 p22，may。SPL:239–246；SES:542–549 | ✓✓✓✓ 正确 |
4399| | 07 | S+T，缺 symbol、日期窗口内但 session 不命中 `,o,bad,50,50,50,50,2` | S 双降，T 双保留 | 两个 SPLIT 为 I 引 p22，两个 SESSION 为 C。SPL:202–214、239–246；SES:542–549 | ✓✓✓✓ 正确 |
4400| | 08 | S+T，缺 symbol、完整窗口外 `,2026-03-15,V` | S、T 均保持 C | 四个检查均 C，无误引。SPL:209–213；SES:545–548 | ✓✓—— 正确 |
4401| | 09 | S+T，可靠 X、日期坏 `X,bad,V` | X 两检查降 I，Y 均保持 C | X SPLIT、SESSION 均引 p22，Y 无降级。TYP:265–267；SPL:240–245；SES:545–549 | ✓✓✓✓ 正确 |
4402| | 10 | S+T，日线 OHLC 矛盾 `X,d,50,40,50,50,50,2` | X 两检查降 I，Y 不变 | X 两检查均 I，p22 确定覆盖；Y C。VAL:58–75 → WRK:54–73 → SPL:239–246、SES:542–549 | ✓✓✓✓ 正确 |
4403| | 11 | D，现金缺 symbol、区间内 `,d,cash_dividend,2,,` | X、Y 均 C→I | 双 I，a4，may fall。DIST:836–849、877–881、705–710 | ✓✓✓✓ 正确 |
4404| | 12 | D，现金缺 symbol、区间外 `,o,cash_dividend,2,,` | X、Y 均保持 C | 双 C，无降级证据。DIST:852–855、877–881 | ✓✓—— 正确 |
4405| | 13 | D，现金日期坏 `X,bad,cash_dividend,2,,` | X→I，Y 保持 C | X I 引 a4，Y C。DIST:877–881、705–710 | ✓✓✓✓ 正确 |
4406| | 14 | D，金额坏、归属可靠 `X,d,cash_dividend,bad,,` | X→I，确定覆盖 | X I，a4，`falls in the interval`；Y C。DIST:837–845、872–875、593–603 | ✓✓✓✓ 正确 |
4407| | 15 | S+D，类型畸形 `X,d,"cash_"dividend,2,,` | X 两机制降 I，Y 不变 | X 两机制 I，引 a4；未将恢复值作为可靠现金类型。CSV:534–536、556–560；SPL:251–257；DIST:829–845 | ✓✓✓✓ 正确，合成组另见 K-03 |
4408| | 16 | S+D，symbol 和类型均畸形 `"Y"z,d,"cash_"dividend,2,,` | 两机制跨 symbol 降 I | 四个检查均 I，引 a4，may。CSV:223–226、536；SPL:247–257；DIST:877–881 | ✓✓✓✓ 正确 |
4409| | 17 | S+D，双坏拆股 `,bad,stock_split,,2,1` | 两机制跨 symbol 降 I | 四个检查均 I，引 a4，may。SPL:247–257；DIST:887–898 | ✓✓✓✓ 正确 |
4410| | 18 | H，窗口内缺 symbol 拆股 `,d,stock_split,,2,1` | 两假设仍 S，增加归属不明证据 | 均 S，引 a2，may；仍有无记录断言。SPL:785–803、844–866、888–890 | ✓✓✗✗ **K-02** |
4411| | 19 | H，窗口外缺 symbol 拆股 `,2026-03-15,stock_split,,2,1` | 两假设保持 S，不附加该删除行 | 双 S，无 a2。SPL:202–214、844–852 | ✓✓—— 正确 |
4412| | 20 | H，验证删除 `X,d,stock_split,,-2,1` | X 保持 S，须说明存在不可用拆股记录 | X S，a2 确定落窗，同时称无拆股记录；Y S。VAL:113–123 → WRK:221–227 → SPL:785–803 | ✓✓✗✗ **K-02** |
4413| | 21 | D，确定现金行与未知现金行同现，a4=`X,d,cash_dividend,bad,,`，a5=`,bad,cash_dividend,2,,` | X 两行分别确定/可能，Y 仅可能 | X I 引 a4+a5，统一 may；Y I 引 a5。DIST:353–356、593–603、705–710 | ✓✓✗✓ **K-05** |
4414| | 22 | S+T，多出前导列且最后字段未闭合 `Y,X,d,50,50,50,50,50,"2` | X、Y 均降 I | X 两项仍 C，Y 两项 I，仅 Y 引 p22。CSV:525–527 → SPL:240、SES:545 | ✗✗✗✗ **K-01** |
4415| | 23 | D，错位且未闭合 `Y,X,d,cash_dividend,2,,"bad` | X、Y 均降 I | X C，Y I；X 未引 a4。CSV:525–527 → DIST:877–881 | ✗✗✗✗ **K-01** |
4416| | 24 | S，错位类型 `X,d,cash_dividend,stock_split,,2,"1` | 不能排除拆股，跨 symbol 降 I | X、Y 拆股均 C，错误排除为现金。CSV:525–527、556–560 → SPL:251–252 | ✗✗✗✗ **K-01** |
4417| | 25 | S，无跳变的明确拆股矛盾，同时追加 #22 | X、Y 均 F→S | X 仍 F，Y S；X 声称窗口完整。CSV:525–527 → SPL:239–246、410–419、441 | ✗✗✗✗ **K-01** |
4418| 
4419| ### 2.3 未终止记录首行专项
4420| 
4421| 单独构造相同日线、两条有效 intraday 基准行，然后追加：
4422| 
4423| ```csv
4424| Y,2026-03-10,"bad
4425| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
4426| ```
4427| 
4428| | 场景 | 预期 | 实际 | 判定 |
4429| |---|---|---|---|
4430| | 只有首行未闭合，无尾部 | Y 降 I，X 保持 C | X C；Y I，引 i4，确定归属 | ✓✓✓✓ |
4431| | 首行未闭合并吞下一行 | X、Y 均降 I | X I 引 i5；Y I 引 i4+i5 | 方向、范围、引用正确；Y 混合措辞见 K-05 |
4432| | 两个畸形字段再加未闭合字段，尾部 CRLF | 首行及尾部均保守传播，未终止 issue 一条 | X I，引 i3+i4；只有一条 `PARSE_UNTERMINATED_QUOTE` | ✓✓✓✓ |
4433| | 首行已经多出列，再遇未闭合字段，无尾部 | 首行整体不可靠 | X 保持 C，错误保留了 Y 身份 | K-01 |
4434| 
4435| 实现路径为 `CSV:198–217、525–536、593–598 → SES:518–534`。
4436| 
4437| **专项结论：**正常对齐时首行的精确归属没有吸收被吞行，尾部完整保守传播。偏离①只在首行对齐仍然成立时安全。当前代码把所有未终止记录都视为可以保留前缀，范围过宽。
4438| 
4439| ### 2.4 恢复值、验证标志及多检查传播
4440| 
4441| | 核查项 | 结论 | 证据 |
4442| |---|---|---|
4443| | 第二个畸形 symbol 的恢复值参与精确匹配 | 未发现 | CSV:534–547 逐错误字段排除；DIST:837–838 要求 symbol 和日期均可靠 |
4444| | `"cash_"dividend` 恢复为已知现金类型 | 未发现普通 tokenizer 恢复值误用 | CSV:556–560、570；SPL:251–252 |
4445| | 列错位造成表面合法的现金类型 | **有问题** | K-01，未终止分支豁免 ragged 保护 |
4446| | 验证段日线、intraday 归属可靠 | 成立 | CSV:606–611、645–649、690–693；WRK:54–73 |
4447| | 验证段 actions 三个字段可靠 | 成立 | CSV:750–764、696–711；WRK:221–227。必须先通过枚举、日期和 symbol 解析 |
4448| | 未识别 action_type 的解析删除标志 | **有问题** | CSV:556–560 对任意非空文本置可靠，见 K-06 |
4449| | 同一价格删除行同时命中 SPLIT 和 SESSION | 正常 | 矩阵 #06、#09、#10 |
4450| | 同一类型不明行动同时命中 SPLIT 和 DISTRIBUTION | 正常 | 矩阵 #15、#16、#17 |
4451| 
4452| ---
4453| 
4454| # 三、新代码面核查
4455| 
4456| ## 3.1 Tokenizer 吞并传播
4457| 
4458| **结论：有问题，主要为 K-01。物理行追踪本身通过。**
4459| 
4460| ### 行号与计数实测
4461| 
4462| | 输入情形 | dataRowCount | 已解析 | dropped 物理行 | 未终止 issue 锚点 |
4463| |---|---:|---:|---|---|
4464| | 文件首行即 `"bad`，后接 CRLF、CR 内容 | 0 | 0 | 无 | 1，整文件拒绝 |
4465| | 正常表头，第一数据行未闭合，后接 CRLF、CR | 3 | 0 | 2、3、4 | 2 |
4466| | 表头、有效数据行、未闭合行、两个被吞物理行 | 4 | 1 | 3、4、5 | 3 |
4467| | 有效行、纯空白行、独立 `"` | 2 | 1 | 4 | 4 |
4468| | 未闭合记录位于 EOF，无后续物理行 | 该记录计 1 | 0 个新增 | 首行自身 | 首行自身 |
4469| 
4470| 相关实现：
4471| 
4472| - `CSV:115–125` 将 CRLF 计为一次换行，独立 CR/LF 分别计一次。
4473| - `CSV:186–200` 正确推进引号内物理行。
4474| - `CSV:210–215` 尾部分隔符不额外生成空的 EOF 物理行。
4475| - `CSV:453–460、581` 对计数及处理采用一致的空记录判定。
4476| - `CSV:593–598` 只生成首行 issue，逐个添加被吞 dropped 记录。
4477| - `CSV:109–111` 多错误时未终止引号优先。
4478| 
4479| ### rowCount 恒等式的适用范围
4480| 
4481| 进入逐记录解析流程后，实测满足：
4482| 
4483| ```text
4484| dataRowCount = rows.length + droppedRows.length
4485| ```
4486| 
4487| 该等式**不能无条件扩展到整文件拒绝**。
4488| 
4489| 例如 `TOO_MANY_ROWS` 情形下，实际 `dataRowCount=10001`，`rows=[]`，`droppedRows=[]`。列结构拒绝也可能保留已统计的行数。对应 `CSV:453–481`。
4490| 
4491| 这符合整文件拒绝时保留逻辑输入规模、避免虚构逐行删除事实的设计。建议将该例外写入计数契约。未另计缺陷。
4492| 
4493| 表头未终止则由 `CSV:433–440` 直接整文件拒绝，未进入数据记录处理。该行为与数据区域未终止的处置应明确区分。
4494| 
4495| ## 3.2 被删日线传播至 session
4496| 
4497| **结论：正常归属路径正确，组合错位受 K-01 影响。**
4498| 
4499| | 情形 | 实际结果 | 判定 |
4500| |---|---|---|
4501| | 50 日线在前、70 日线在后，intraday=50 | I，引被删第 3 行 | 正确 |
4502| | 70 日线在前、50 日线在后 | I，引被删第 3 行 | 正确 |
4503| | OHLC 矛盾行在前，有效行在后 | I，引被删第 2 行 | 正确 |
4504| | 有效行在前，OHLC 矛盾行在后 | I，引被删第 3 行 | 正确 |
4505| | 非数值竞争日线 | I，引用解析删除行 | 正确 |
4506| | symbol 不可靠，日期命中 | 对相同 sessionDate 跨 symbol 降 I | 正确 |
4507| | symbol 不可靠，日期不命中 | 保持原状态 | 正确 |
4508| | 日期不可靠，symbol 可靠 | 只降该 symbol | 正确 |
4509| 
4510| 代码证据：
4511| 
4512| - `VAL:70–93` 无效日线不会占用唯一键，首个有效行胜出。
4513| - `WRK:215–235` 解析删除和验证删除汇入统一输入。
4514| - `AUD:155–158` 两路 dropped 输入均传给 `checkSessions`。
4515| - `SES:221–235` 对竞争日线直接判 I。
4516| - `SES:340–353、405–414` 输出 `SESSION.DROPPED_DAILY_BAR`、原始行引用及日线歧义/缺失说明。
4517| 
4518| **关于降级方向的口径差异：**用户概括中包含 CONFIRMED→SUSPECTED，但 M-03 原裁定及 `docs/DATA_DICTIONARY.md:262` 明确要求竞争日线导致 session INDETERMINATE。此处采用更具体的 M-03 冻结裁定，两种顺序均 I 为正确行为。
4519| 
4520| ## 3.3 文件级不可用
4521| 
4522| **结论：检查方向及报告结构正确，报告 limitations 存在 K-04。**
4523| 
4524| 全部下列 Worker 结果都成功返回，`validateAuditReportShape` 均为空数组。
4525| 
4526| | 输入 | 验证 finding | 相关检查 | limitations |
4527| |---|---|---|---|
4528| | actions 10001 行 | `TOO_MANY_ROWS` | 无记录假设 S，明确 `no usable ... unavailable: TOO_MANY_ROWS` | 只称该文件存在解析或验证错误 |
4529| | prices 字节 `FF` | `INVALID_UTF8` | SPLIT、DISTRIBUTION、SESSION 均 I；相关检查说明 prices 不可用 | 未区分整体拒绝和部分解析 |
4530| | intraday 首行未闭合 | `PARSE_UNTERMINATED_QUOTE` | 不产生虚构 SESSION；其他检查正常 | 只称 intraday 解析不完整 |
4531| | intraday 缺必要列 | `MISSING_REQUIRED_COLUMN` | 无 SESSION；保留验证结果 | 同上 |
4532| | prices 21 个 symbol | `TOO_MANY_SYMBOLS` | 依赖检查均 I，明确 prices 不可用 | 称存在未命名的输入错误 |
4533| | 只有超 symbol 限额的 prices | `TOO_MANY_SYMBOLS` | 只有验证发现，无可构造的业务事件 | 无具体文件级不可用说明 |
4534| 
4535| 代码追踪：
4536| 
4537| - 解析拒绝码 `CSV:325、422、430、439、466、471、479、799`。
4538| - 验证限额转不可用 `WRK:187–208`。
4539| - 拆股假设文件级措辞 `SPL:785–803`、`EVD:121–127`。
4540| - prices 不可用的证据 `SPL:420–424`、`DIST:690–695`、`SES:399–404`。
4541| - 结构化不可用事实未传播至 limitations，见 `AUD:98–114、175`。
4542| 
4543| 当前只有 prices 验证层具有 `TOO_MANY_SYMBOLS` 检查，见 `VAL:41–49`。actions 和 intraday 的超行数通常已经被解析层拦截，不能把 Worker 的通用分支存在视为所有角色均实际经过该验证分支。
4544| 
4545| ## 3.4 带符号整数
4546| 
4547| **结论：本轮范围内正确。**
4548| 
4549| | 关键值 | 解析及验证结果 | 判定 |
4550| |---|---|---|
4551| | `volume=-0` | `0n`，无 `INVALID_VOLUME` | 正确 |
4552| | `volume=+5` | `5n`，无验证错误 | 正确 |
4553| | `volume=-2` | `-2n`，进入 `INVALID_VOLUME` | 正确 |
4554| | `split_num=-2` | `INVALID_SPLIT_RATIO`，CONFIRMED | 正确 |
4555| | `split_den=-1` | `INVALID_SPLIT_RATIO` | 正确 |
4556| | `123456789012345678901234567891` | 完整 bigint，日线与 intraday 相同大整数时 SESSION 为 C | 正确 |
4557| | `5.0` | `INVALID_NUMBER` | 正确 |
4558| | `+` | `INVALID_NUMBER` | 正确 |
4559| | `--5` | `INVALID_NUMBER` | 正确 |
4560| | ` 5` | trim 后 `5n` | 符合已有 CSV 字段统一 trim 语义 |
4561| 
4562| 代码证据：
4563| 
4564| - `CSV:44、633–636、670–684` 可选单个符号、数字及 64 字符界限。
4565| - `VAL:63–64、113–123、169–170` 域检查。
4566| - `EVD:430–439` 域违反属于确定性验证矛盾。
4567| - `SES:122、148–152、189` 使用 bigint 聚合、字符串及 Decimal 比较。
4568| - `SPL:340–341、669–670、750–751` 从 bigint 进入 Decimal。
4569| - `src/core/decimal.ts:3–7` 使用 `new Decimal(value.toString())`，没有先转 JavaScript Number。
4570| 
4571| 精度边界需要明确：bigint 存储、求和及文本输出保留整数精度，后续 Decimal 比率运算采用项目既定 **28 位有效数字**。不能将其描述为所有后续算术均具有无限精度。未发现本轮整数修改引入 Number 转换或整数溢出。
4572| 
4573| ---
4574| 
4575| # 四、新发现
4576| 
4577| ## K-01 — Ragged 多列与未终止引号组合使错误身份重新可信
4578| 
4579| **严重度：P0，发布阻断。**
4580| 
4581| **位置**
4582| 
4583| - `src/io/csv.ts:525–527、528–536、543–573、593–604`
4584| - `src/core/split-audit.ts:239–257、410–419、441`
4585| - `src/core/distribution-audit.ts:836–849、877–881`
4586| - `src/core/session-audit.ts:518–534、542–549`
4587| 
4588| ### 根因
4589| 
4590| 当前实现为：
4591| 
4592| ```ts
4593| const alignmentUnreliable = detail?.swallowed === true
4594|   || (cells.length !== header.length
4595|     && detail?.tokenized?.unterminatedFieldIndex === undefined);
4596| ```
4597| 
4598| 存在未终止字段时，整个列数不等条件被豁免。
4599| 
4600| 未闭合引号可以解释后续分隔符被吞并导致的列数不足，却无法解释**已经在引号前出现的额外列**。当实际列数已经超过表头，固定索引提取出的 symbol、日期、类型仍可能只是错位文本。
4601| 
4602| ### 本地行为复现 A：拆股及 session
4603| 
4604| 使用矩阵 S+T 基线，在 prices 第 22 行追加：
4605| 
4606| ```csv
4607| Y,X,2026-03-10,50,50,50,50,50,"2
4608| ```
4609| 
4610| prices 有 8 列，该记录已经产生 9 个单元格，最后一个引号未闭合。
4611| 
4612| 通过实际 Worker 审计，结果为：
4613| 
4614| | 检查 | 应有 | 实际 |
4615| |---|---|---|
4616| | X SPLIT | INDETERMINATE | **CONSISTENT** |
4617| | Y SPLIT | INDETERMINATE | INDETERMINATE |
4618| | X SESSION | INDETERMINATE | **CONSISTENT** |
4619| | Y SESSION | INDETERMINATE | INDETERMINATE |
4620| 
4621| X 检查没有引用第 22 行，拆股 missingEvidence 甚至显示：
4622| 
4623| > The window and basis declarations are complete.
4624| 
4625| 对照组只去掉额外的未闭合引号，保留相同的前导错位列：
4626| 
4627| ```csv
4628| Y,X,2026-03-10,50,50,50,50,50,2
4629| ```
4630| 
4631| 四个检查全部正确降为 I，均引用第 22 行。
4632| 
4633| 这证明增加一个解析错误反而恢复了确定性结论。
4634| 
4635| ### 本地行为复现 B：错误 CONFIRMED
4636| 
4637| 将上述基线的拆股后价格改为 100，保留明确 2:1 拆股，使未受删除影响时产生确定性矛盾。
4638| 
4639| 追加同一未闭合错位行后：
4640| 
4641| - 期望 X、Y 均从 CONFIRMED 降为 SUSPECTED。
4642| - 实际 X 仍为 **CONFIRMED_INCONSISTENCY**。
4643| - Y 正确降为 SUSPECTED_ANOMALY。
4644| 
4645| ### 本地行为复现 C：现金分配
4646| 
4647| 矩阵 D 基线追加：
4648| 
4649| ```csv
4650| Y,X,2026-03-10,cash_dividend,2,,"bad
4651| ```
4652| 
4653| 实际 X 分配仍 **CONSISTENT**，Y 为 INDETERMINATE。X 没有引用删除行。
4654| 
4655| ### 本地行为复现 D：action_type 错位
4656| 
4657| 矩阵 S 基线追加：
4658| 
4659| ```csv
4660| X,2026-03-10,cash_dividend,stock_split,,2,"1
4661| ```
4662| 
4663| 实际 X、Y 拆股全部保持 CONSISTENT。代码将错位得到的 `cash_dividend` 视为可靠现金标签，直接排除了拆股传播。
4664| 
4665| ### 本地行为复现 E：intraday 自身错位
4666| 
4667| X 日线和有效 regular bar 均为 50，追加：
4668| 
4669| ```csv
4670| Y,X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,"2
4671| ```
4672| 
4673| X SESSION 实际仍为 **CONSISTENT**。
4674| 
4675| ### 规格依据与修复方向
4676| 
4677| PROJECT_BOOK §6.2、§6.3、§6.4、§6.5、§7.4，IMPLEMENTATION_PLAN §0，以及 M-08 的逐字段可靠性裁定。
4678| 
4679| 至少应保证已超过表头列数的记录无条件全归属不可靠。未终止字段只能在前缀对齐仍成立时保留前缀可靠性。补齐上述五个 Worker 回归，并直接断言三标志、被删行 RowRef 和确切降级状态。
4680| 
4681| ---
4682| 
4683| ## K-02 — 已存在但被删除的拆股记录仍被描述成记录不存在
4684| 
4685| **严重度：P1，发布阻断。**
4686| 
4687| **位置**
4688| 
4689| - `src/core/split-audit.ts:785–803、844–866`
4690| - `src/core/evidence.ts:119–127、212–239`
4691| - `src/worker/audit.worker.ts:221–227`
4692| 
4693| ### 输入和复现
4694| 
4695| 使用矩阵 H 基线，actions 只有：
4696| 
4697| ```csv
4698| symbol,ex_date,action_type,cash_amount,split_num,split_den
4699| X,2026-03-10,stock_split,,-2,1
4700| ```
4701| 
4702| 本地通过 Worker 运行，获得：
4703| 
4704| - `INVALID_SPLIT_RATIO`，验证结论 CONFIRMED。
4705| - X 的 `SPLIT_LIKE_JUMP_NO_RECORD`，SUSPECTED。
4706| - `SPLIT.DROPPED_ROWS` 正确引用 actions 第 2 行。
4707| - 同一 finding 的反证却写：
4708| 
4709| > No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
4710| 
4711| missingEvidence 同时声称：
4712| 
4713| > A corporate action record for the suspected split is missing.
4714| 
4715| 这些陈述与实际输入冲突。记录明确存在，缺少的是有效拆股比例。
4716| 
4717| 另以 `,2026-03-10,stock_split,,2,1` 运行，无法确定 symbol 的删除行也没有阻止绝对的无记录断言。
4718| 
4719| ### 期望
4720| 
4721| 依据 §6.2、§6.5、§7.4 和计划 §0：
4722| 
4723| - 可靠归属且已知为拆股的删除行，应说明已提供拆股记录但无法用于计算。
4724| - 可能属于该窗口的未知归属行动，应说明无法确定是否存在适用记录。
4725| - 只有输入和相关归属足以排除适用记录时，才能作确定的无记录陈述。
4726| 
4727| M-04 已经修复整文件拒绝分支，但未覆盖逐行删除这一独立通道。
4728| 
4729| ---
4730| 
4731| ## K-03 — action_type 不可靠时，合成分配组仍断言存在现金分配记录
4732| 
4733| **严重度：P1，发布阻断。**
4734| 
4735| **位置**
4736| 
4737| - `src/core/distribution-audit.ts:375–377、496–512、829–845`
4738| - `src/io/csv.ts:534–536、556–560`
4739| 
4740| ### 输入和复现
4741| 
4742| 使用矩阵 H 的价格基线，actions 唯一数据行为：
4743| 
4744| ```csv
4745| X,2026-03-10,"cash_"dividend,2,,
4746| ```
4747| 
4748| 本地 Worker 结果：
4749| 
4750| - `INVALID_CSV`。
4751| - 拆股假设 S。
4752| - 合成 DISTRIBUTION 为 I。
4753| - `DIST.ACTION_RECORD` 引用 actions 第 2 行，observed 为：
4754| 
4755| ```text
4756| cashDividend=0, ordinary=0, capitalGain=0,
4757| returnOfCapital=0, unknown=0
4758| ```
4759| 
4760| 解释为：
4761| 
4762| > Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.
4763| 
4764| ### 问题与期望
4765| 
4766| 该行的 action_type 已被正确标为不可靠，实际无法确认它是现金分配。保守地将它纳入两条检查通道是正确的，但证据不能进一步断言其现金身份，更不能让全零聚合值看上去像已观测到的金额。
4767| 
4768| 依据 §6.3、§6.5、§7.4 和计划 §0，应明确区分：
4769| 
4770| - 有可靠现金类型，但金额缺失。
4771| - 行动类型未知，可能涉及现金分配。
4772| - 未提供可用现金金额，无法计算。
4773| 
4774| 建议对合成组增加来源分类，并在没有可靠现金记录时使用 unavailable/unknown 表述。
4775| 
4776| ---
4777| 
4778| ## K-04 — 整文件不可用事实在 limitations 中退化为普通解析错误
4779| 
4780| **严重度：P2。**
4781| 
4782| **位置**
4783| 
4784| - `src/core/audit.ts:98–114、136、175`
4785| - `src/core/validate.ts:21–23、46–49`
4786| - `src/worker/audit.worker.ts:161–165、187–208`
4787| - `src/core/evidence.ts:394–411`
4788| 
4789| ### 输入和复现
4790| 
4791| 分别运行以下本地 Worker 输入：
4792| 
4793| 1. actions 10001 行。
4794| 2. prices 含非法 UTF-8 字节 `FF`。
4795| 3. intraday 表头未终止或列不足。
4796| 4. prices 含 21 个不同 symbol。
4797| 
4798| 前三类均仅返回类似下面的 limitation：
4799| 
4800| > File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
4801| 
4802| 第四类实际返回：
4803| 
4804| > At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.
4805| 
4806| `unavailableFiles` 已携带角色和错误码，但 `errorFileLimitations()` 只使用原始 issues。
4807| 
4808| ### 期望
4809| 
4810| 依据 §7.4 和 M-04 的文件级证据要求，limitations 应明确标出：
4811| 
4812| - 被整体拒绝的文件身份。
4813| - 拒绝原因。
4814| - 零可用记录。
4815| - 因此未执行或受限制的检查。
4816| 
4817| 验证 finding 已保留关键错误码，相关业务检查方向正确，因此列为 P2。intraday 不合成 SESSION 的决定可以保留。
4818| 
4819| ---
4820| 
4821| ## K-05 — 确定覆盖与可能覆盖混合时，所有删除行被统一描述为可能覆盖
4822| 
4823| **严重度：P2。**
4824| 
4825| **位置**
4826| 
4827| - `src/core/split-audit.ts:272–275、392–414、853–866`
4828| - `src/core/distribution-audit.ts:353–356、593–623、705–724`
4829| - `src/core/session-audit.ts:325–353、405–434`
4830| 
4831| ### 输入和复现
4832| 
4833| 矩阵 D 基线追加：
4834| 
4835| ```csv
4836| X,2026-03-10,cash_dividend,bad,,
4837| ,bad,cash_dividend,2,,
4838| ```
4839| 
4840| X 的实际结果为 I，正确引用两行，但 missingEvidence 为：
4841| 
4842| > 2 dropped action row(s) may fall in the interval (attribution unknown) ...
4843| 
4844| 第 4 行的 X 和日期均可靠，能够确定落入区间，第 5 行才属于可能覆盖。
4845| 
4846| 相同现象已在拆股混合输入以及未终止记录的 Y 首行与未知尾部组合中复现。
4847| 
4848| ### 期望
4849| 
4850| 依据 §7.4、计划 §0 和 `TYP:271–288` 的逐行确定性契约，将确定覆盖与可能覆盖分开描述，并分别关联对应 RowRef。
4851| 
4852| 现有实现没有把未知行升级成确定覆盖，也没有遗漏 RowRef，属于证据精度退化，列 P2。
4853| 
4854| ---
4855| 
4856| ## K-06 — 未识别 action_type 的 reliableActionType 仍为 true
4857| 
4858| **严重度：P2。**
4859| 
4860| **位置**
4861| 
4862| - `src/io/csv.ts:556–560、570–573、696–711`
4863| - `src/core/types.ts:215–224、241–249`
4864| - `src/core/split-audit.ts:247–257`
4865| - `src/core/distribution-audit.ts:829–835`
4866| 
4867| ### 输入和复现
4868| 
4869| 调用实际 `parseActionsCsv`：
4870| 
4871| ```csv
4872| symbol,ex_date,action_type,cash_amount,split_num,split_den
4873| X,2026-03-10,mistyped,2,,
4874| ```
4875| 
4876| 返回的删除记录包含：
4877| 
4878| ```json
4879| {
4880|   "code": "UNKNOWN_ACTION_TYPE",
4881|   "symbol": "X",
4882|   "exDate": "2026-03-10",
4883|   "actionType": "mistyped",
4884|   "reliableSymbol": true,
4885|   "reliableDate": true,
4886|   "reliableActionType": true
4887| }
4888| ```
4889| 
4890| 解析器的枚举检查已经拒绝该值，`noteDropped` 仅检查其非空及 tokenizer 清洁性。
4891| 
4892| ### 期望
4893| 
4894| 依据 §6.5、计划 §0 及逐字段可靠性契约，未通过正式 action_type 枚举解析的值应标为不可靠；如需保留原始标签用于诊断，应与可靠类型分开存储。
4895| 
4896| 当前拆股、分配消费者仍通过已知类型集合二次判断，因此未观察到因此产生的错误确定性结论。该项属于结构化字段语义不一致，列 P2。
4897| 
4898| 如果项目决定将 `reliableActionType` 定义为“原始文本可准确提取”，则需要同步修改类型契约及相关文档，明确区别于已验证的行动类型。
4899| 
4900| ---
4901| 
4902| # 五、FIX3_REPORT §5 六项偏离裁定
4903| 
4904| | 偏离项 | 裁定 | 实现证据及理由 |
4905| |---|---|---|
4906| | ① 未终止记录保留前缀可靠性 | **部分满足** | CSV:525–536。正常对齐及真实吞并尾部测试通过；已多列的首行仍豁免错位保护，导致 K-01。 |
4907| | ② M-09 在累计层断链 | **满足** | DIST:485–489、972–990。保留区间判断所需乘数，累计值在断裂后不再恢复；P9 降级方向保持。 |
4908| | ③ intraday 不合成 session，验证整文件限额视为不可用 | **部分满足** | AUD:155–158；WRK:187–208。无分组时不虚构 SESSION 合理，验证限额正常识别；limitations 文件级事实不足，见 K-04。 |
4909| | ④ rowCount 按吞并物理行计 | **满足，逐行处理范围内** | CSV:210–215、453–460、593–598。物理行、EOF、空记录对账正确。整文件拒绝需要明确例外。 |
````

