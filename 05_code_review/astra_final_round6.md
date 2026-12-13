# P048 ActionAudit — T013 Round 6 定向复审报告

**总评：NO-GO，暂不进入 T014 发布冻结。**

被审分支 `p048-r6`，commit `0e2e141`。本轮确认 fix-5 已消除 R5 的主要触发缺陷，但联合区间、现金金额呈现和拆股存在性解释仍有直接反例。

| 指标 | 本轮结果 |
|---|---:|
| FIXED | 7 |
| PARTIALLY_FIXED | 2 |
| NOT_FIXED | 0 |
| P0 | 0 |
| P1 | 4 |
| P2 | 1 |
| P3 | 0 |
| 原仓库单测 | 394/394 通过 |
| repro-r5 迁移集 | 23/23 通过 |
| fix5 新增回归 | 14/14 通过 |
| 本轮自构造反例断言 | 8 项失败，归并为 5 个发现 |

**最重要的发现是 J-02。** 同一个分配 finding 一方面明确声明金额未知，另一方面在 `DIST.INTERVAL_JOINT` 中输出 `D=0, multiplier=1`。这直接违反了 K-03 的金额证明精度契约。

### 复审附件

- [下载 R6 本地复现包](sandbox:/tmp/R6-0e2e141.zip) — 包含补充测试源码、43 组 Worker 样本输出、反例运行日志及原始回归日志。
- [逐场景证据原文](sandbox:/tmp/R6-evidence.md) — 包含 hypothesis、supportingEvidence、counterEvidence、missingEvidence、RowRef 及 limitations。
- [原始 Worker 报告数据](sandbox:/tmp/r6.json)

本轮在临时副本中运行测试，没有修改被审仓库源码或既有测试。

**规格依据限制**：已查阅 R5 报告、FIX5_REPORT、BUILD_LOG 末两节、实际存在于 `evidence/review/astra_final_round5.md` 的历史审查材料以及历轮规格引用。工作树没有独立冻结规格文件，未独立核对 PROJECT_BOOK 和 IMPLEMENTATION_PLAN 的规格哈希。下文章节号按历史报告及本轮给定契约引用。

另须说明，当前代码 `src/core/types.ts:4` 的实际四态枚举使用 `SUSPECTED_ANOMALY`。以下将其简称为 S，与任务中的 SUSPECTED 对应。

---

## 1. 逐条裁定表

下文代码路径简写如下。

- `S` = `src/core/split-audit.ts`
- `D` = `src/core/distribution-audit.ts`
- `T` = `src/core/types.ts`
- `E` = `src/core/evidence.ts`
- `A` = `src/core/audit.ts`
- `W` = `src/worker/audit.worker.ts`
- `CSV` = `src/io/csv.ts`
- `Session` = `src/core/session-audit.ts`

测试文件均位于 `tests/unit/`。

| ID | 裁定 | 当前代码证据 | 回归测试位置与证明力 | 裁定理由 |
|---|---|---|---|---|
| L-01 | **FIXED** | S:830–859、903–934 | `repro-r5-astra.test.ts:70`，`a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10`；`fix5-regressions.test.ts:73–149` 四分支。确实检查单列证据和日期引用 | R5 原始 certain 异日拆股不再证明当日存在性。 |
| L-02 | **FIXED** | D:517–550、764–783 | `repro-r5-astra.test.ts:93,111` A/B；`repro-r5-coordinator.test.ts:267` Q7b；`fix5-regressions.test.ts:154` symbol 变体。能阻止原错误身份断言，未完全约束引用限定 | 原触发中归属不可靠的现金行不再独立证明当日现金身份。其他证据通道残余见 J-01、J-05。 |
| L-03 | **FIXED** | T:317–339；S:264、397–405、974–979；D:655–680；Session:84、353–378 | `repro-r5-astra.test.ts:131`；`repro-r5-coordinator.test.ts:294` Q8；`fix5-regressions.test.ts:198,220`。原测试部分断言偏弱，本轮实测补足 | 跨文件同物理行号能够以文件身份区分。 |
| L-04 | **FIXED** | CSV:464–512；A:137–144；W:186–197 | `repro-r5-astra.test.ts:175`；`repro-r5-coordinator.test.ts:344` Q9；`fix5-regressions.test.ts:244,254,273`。全量计数与封顶披露均有精确断言 | 表头 tokenizer、MULTI_LAYER_HEADER 拒绝不再静默封顶。 |
| L-05 | **FIXED** | T:206–215；W:229–233、260–261；S:840–845、883–897、920–927；E:129–134；A:121–130 | `repro-r5-astra.test.ts:193`；`fix5-regressions.test.ts:293,304,315`。明确区分未提供、合法空文件、已拒绝 | 未提供文件不再进入 absent 档。 |
| K-02 | **PARTIALLY_FIXED** | S:835–845、871–879、917–919；E:124–134 | `fix4-regressions.test.ts:116,130,141`；`repro-r5-coordinator.test.ts:189,204` Q5/Q6；本轮 `round6.test.ts` J-04 | 六档典型路径成立，但 unknown 档仍混淆记录存在性、可用性，以及可靠异日与当日候选。 |
| K-03 | **PARTIALLY_FIXED** | D:387–388、417–433、520–550、595–610、638–650 | `fix4-regressions.test.ts:150,165`；`fix5-regressions.test.ts:173`；本轮 J-01、J-02、J-03、J-05 | 主证据的金额未知已修复，联合区间与字段语义证据仍能输出虚构金额或错误归属。 |
| K-05 | **FIXED** | T:303–339；S:236–278；D:652–684；Session:350–379；E:400–425、510–516 | `fix4-regressions.test.ts:185,222`；`repro-r5-coordinator.test.ts:294`；`fix5-regressions.test.ts:198,220`；本轮 `three`、`cross` | 确定/可能分组、CODE observed、validation 锚点的文件身份可以对应结构化 RowRef。 |
| K-07 | **FIXED** | CSV:333–342、426–443、464–525、841–851；W:186–197；A:137–144 | `repro-r5-coordinator.test.ts:333,344` Q14/Q9；`fix4-regressions.test.ts:326,338`；`fix5-regressions.test.ts:244–288` | 正常、封顶拒绝、非限额拒绝和预 tokenize 拒绝均能按约定对账，未发现静默截断。 |

### 1.1 裁定边界

L-01 与 L-02 按本轮指定的原触发条件判 FIXED。K-02 与 K-03 按完整契约判 PARTIALLY_FIXED。

例如 L-02 原始 A 变体已经不会输出「该日期的所有现金记录都被删除」，但同一 finding 的联合区间仍可能虚构 `D=0`。后者属于 K-03 全域反例，单独记入 J-02。

---

## 2. 证据证明精度抽查

### 2.1 构造与结果记号

拆股基准输入采用 `fix5-regressions.test.ts:52–70` 的价格序列，X 在 2026-03-10 从 100 跳至 50，成交量从 1 变为 2，前后各有五个价格观测。

现金联合区间使用以下价格端点。

```csv
symbol,date,open,high,low,close,adj_close,volume
X,2026-03-09,100,100,100,100,100,1
X,2026-03-12,50,50,50,50,50,2
```

actions 表头统一为：

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
```

简称 `a2` 表示 `{file:"actions:a",row:2}`，`p6`、`i6` 同理。C、S、I、F 分别表示 CONSISTENT、SUSPECTED_ANOMALY、INDETERMINATE、CONFIRMED_INCONSISTENCY。

以下表格摘录决定裁定的证据原文。完整证据可在[逐场景附件](sandbox:/tmp/R6-evidence.md)中逐项核对。

### 2.2 第一组：存在性六档

| 场景与关键输入 | 预期 | 实际代码路径与陈述 | 判定 |
|---|---|---|---|
| usable，`X,2026-03-10,stock_split,,2,1` | 有记录，引用 a2，正常计算 | S:626–635、696–722；E:156–190。`X declares a 2:1 split ex-date 2026-03-10`，`SPLIT.ACTION_RECORD` 引用 a2，C | 正确 |
| dropped，`X,2026-03-10,stock_split,,-2,1` | 证明当日记录已提供，缺可用比例 | S:835–848、861–869、914–916。`split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2)`；`A usable split ratio from the dropped split record…`，S | 正确 |
| unavailable，重复 actions 表头 | 说明文件不可用及拒绝码 | CSV:495–499；W:205–227；S:883–895、923–926。`the actions file is unavailable: MULTI_LAYER_HEADER`，引用价格窗口，S | 正确 |
| absent，仅合法 actions 表头 | 唯一允许确定无记录的档位 | S:845、887–897、927。`No corporate action record declares a split at this date`；`A corporate action record for the suspected split is missing.`，价格窗口 p2–p11，S | 正确 |
| unknown，`,2026-03-10,stock_split,,2,1` | 记录存在性未知，已知没有可用记录 | S:871–879、917–919；E:126–128。`split record existence undetermined`，引用 `MISSING_SYMBOL at actions:a:2`，S。但 missingEvidence 写 `Whether a usable corporate action record exists … cannot be determined` | **措辞错误，J-04** |
| not-provided，没有 actions 文件 | 未提供，不能核实，无确定缺失句 | W:231–233；S:883–892、920–922；E:129–131。`No actions file was provided, so whether a corporate action record declares a split at this date cannot be determined`，S | 正确 |
| 当日 certain 被删＋空 symbol 被删 | dropped 优先，未知行仍须引用 | S:843–851、972–985。a2 进入 DROPPED_ACTION_RECORD，a3 进入可能覆盖组，S | 正确 |
| usable＋当日 certain 被删＋空 symbol 被删 | 保留可用记录，降级并引用全部受影响行 | S:696–722、444。`fall in the judged window (actions:a:3) and may fall … (actions:a:4)`，C→I | 正确 |
| unavailable＋同角色 dropped | 整文件不可用不能证明记录缺失 | W:205–227、234–261。标准 Worker 中 actions 整文件解析拒绝返回空 rows 和 droppedRows；actions 验证只有行数限额且先经过解析限额，此组合无正常可达输入 | Worker 路径无反例；未将人为矛盾的核心输入当作真实样本 |

六档典型输入均未误升为 F；只有 absent 出现确定无记录陈述。unknown 档存在性与可用性的文字精度仍有残余。

### 2.3 第二组：窗口内异日被删拆股

窗口边界判断见 S:202–213、239–259、645–655、806–814。

| 场景 | 预期 | 实际路径与陈述 | 判定 |
|---|---|---|---|
| ① `X,2026-03-09,stock_split,,-2,1` | absent＋异日证据 | S:835–859、903–934。`A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown.`，S | 正确 |
| ② 日期改为 2026-01-05 | 窗外不影响 | S:211–212、254–258。无 OFF_DATE_DROPPED_SPLIT，无对应窗口引用，仍 absent/S | 正确 |
| ③ 异日 certain＋当日空 symbol | unknown＋异日单列 | S:837–850、903–934。a2 单列异日，a3 支撑存在性未知，S | 档位及引用正确，unknown 通用措辞见 J-04 |
| ④ 异日 certain＋当日 certain | dropped，两个日期分开引用 | S:835–859、861–869、903–911。当日 a3，异日 a2，S | 正确 |
| ⑤ `,2026-03-09,stock_split,,-2,1` | 日期排除当日身份，symbol 只影响窗口归属 | S:832–845；E:126–128。进入 unknown，出现 `dropped rows with unknown attribution may include one`，没有披露已知异日 | **错误，J-04** |
| ⑤补充 `X,2026-03-09,mistyped,2,,` | 日期可靠、类型未知，只能影响窗口 | S:839、871–879。仍以该异日行表示当日存在性无法判断 | **错误，J-04** |
| ⑤对照 `X,wrong,stock_split,,2,1` | 日期无法确定，确实可能为当日 | S:254–258、839–845。unknown，`INVALID_DATE at actions:a:2`，S | 存在性判定正确 |
| ⑥ 窗口首日 03-03、末日 03-16 | 两端均包含 | S:209–212、855–859。两个日期分别出现在单列解释中，引用 a2、a3 | 正确 |
| ⑥ 截断窗口，03-12 另有已记录锚点 | 03-11 包含、03-12 排除于前一个跳变窗口 | S:209–210、650–654、810–811。03-10 finding 仅引用 `dated 2026-03-11 (actions:a:3)` | 正确 |
| 双腿合并 100→50→25，03-11 被删 | 不冒充首腿 03-10 记录 | S:740–765、903–934、1079–1085。合并事件日期为 03-10，03-11 在窗口中单列 | 正确 |
| usable＋异日被删 | usable 记录保留，窗口降级 | S:696–722、397–405。a2 为可用记录，a3 在 DROPPED_ROWS 引用，C→I | 正确；有记录路径使用通用窗口证据 |

**关于偏离②**：在 symbol、日期、类型均可靠且日期不同的原始情形，异日行足以排除当日身份，因此保留 absent 可证。实现仍将部分可靠异日行送入 unknown，并在措辞中赋予其当日候选可能性，属于 J-04 的扩展反例。

### 2.4 第三组：现金身份三分类

现金作用域并集由 D:903–958 建立。分类发生在 D:517–525。最终证据由 D:526–571、595–610、638–684、764–783 产生。

| 场景与关键行 | 预期 | 实际路径与陈述 | 判定 |
|---|---|---|---|
| ① 当日 `X,2026-03-10,cash_dividend,bad,,` | certainCash，证明身份、金额未知 | D:520–525、533–539。`Every cash distribution record for 2026-03-10 was dropped during parsing or validation`，a2，I | 正确 |
| ② A，`mistyped`＋`X,wrong,cash_dividend,2,,` | unknown，不声称当日现金存在 | D:540–550。`whether a cash distribution record exists cannot be determined for 2026-03-10`，I。随后将全部引用描述为 unknown type | 原身份修复成立；引用表述见 J-05 |
| ② B，当日现金 bad＋wrong 日期现金 | 保留当日 certain，限定可能行 | D:533–539。`Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10`，a2、a3，I | 正确 |
| ② symbol 变体，`mistyped`＋`,2026-03-10,cash_dividend,2,,` | unknown，归属不确定 | D:522–524、540–550。`unreliable attribution`，无确定现金身份，I | 身份正确；同样存在 J-05 措辞问题 |
| ③ 03-10 mistyped＋03-11 certain 现金 bad | 03-10 不可证明现金存在，明确 03-11 是他日 | D:522–523、541–544。`their symbol or date cannot be proven`，但 a3 两字段均可靠 | **错误，J-01** |
| ③ 03-10、03-11 均为 certain 现金 bad | 分别证明各日；他日仅影响联合计算 | D:526–529。03-10 解释称他日记录 `may also involve 2026-03-10`；03-11 对称发生 | **错误，J-01** |
| ③ 他日组自身 | 每组自身身份独立 | D:520–521、533–535。03-11 仍输出 `Every cash distribution record for 2026-03-11 was dropped` | 自身身份正确，交叉限定错误 |
| ④ certain＋possible＋unknownType | 三类均陈述，金额未知 | D:533–539、768–780。三类文字均存在，a2/a4/a3 全部引用，I | 主分类正确；引用顺序确定，未逐类隔离 |
| ⑤ 可用现金 2＋wrong 日期现金 | 仅列可用金额，可能行不证明当日身份 | D:553–571。`cashDividend=2 … (usable records only; dropped rows may add unknown amounts)`，actionRefs 仅 a2，I | 正确 |
| 联合组均无可用金额 | 不输出确定 D、理论乘数 | D:595–610。`2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1` | **错误，J-02** |
| 联合组一日可用 2、另一日 cash bad | 可用日与未知日分开陈述 | D:595–610。`2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1` | **错误，J-02** |
| INCLUDES_CAPITAL_GAINS，联合组一日普通分配为正、另一日推导为负 | 负值反证引用真正发生矛盾的组 | D:426、638–650。`derivedOrdinary=2` 的证据声称 ordinary 为负 | **错误，J-03** |
| INCLUDES_CAPITAL_GAINS，同日现金金额被删＋资本利得 3 | 缺失金额阻止确定语义矛盾 | D:426、432–433、638–650。`cashDividend=0, capitalGain=3, derivedOrdinary=-3` | **错误，J-03** |

**关于偏离③**：联合区间的共享降级有必要，实际身份解释不满足证明精度。可靠日期为 03-11 的行对 03-10 的联合计算有影响，但其属于 03-10 的可能性已被排除。实现复用了归属不可靠行的解释模板，不能接受。

### 2.5 第四组：跨文件同行号逐行身份

| 场景 | 预期 | 实际代码路径与陈述 | 判定 |
|---|---|---|---|
| prices 第 6 行确定＋actions 第 6 行可能 | 两组唯一可辨 | T:317–339；S:264–278、974–979。`fall in the judged window (prices:p:6) and may fall in the judged window (attribution unknown) (actions:a:6)` | 正确 |
| 同文件确定＋可能 | 格式统一 | T:332–339。`(actions:a:2)` 与 `(actions:a:3)` 分组 | 正确 |
| distribution 跨文件第 6 行 | CODE observed 对应 RowRef | D:652–684。`MISSING_SYMBOL at actions:a:6`、`INVALID_NUMBER at prices:p:6` | 正确 |
| session 跨文件第 6 行 | daily 与 intraday 分离 | Session:350–379。`INVALID_NUMBER at intraday:i:6`、`INVALID_NUMBER at prices:p:6` | 正确 |
| validation 锚点 | hypothesis 与 RowRef.file 一致 | E:400–425、498–516。`Validation issue INVALID_NUMBER (ERROR) at prices:p:6` | 正确 |
| 三文件同行号 | 三种身份分别可追溯 | W:123–130；本轮 `three` 样本。p6、a6、i6 均在各自适用的 finding 中保留 | 正确 |
| JSON、HTML、CSV 导出 | 保留完整身份 | `src/io/export.ts:56、85–119、168–211、215–227、274`。本轮三种渲染结果逐一断言三个身份存在 | 正确 |
| CSV 公式防护 | 既有保护不退化 | `src/io/export.ts:145–165、168–175、191–211`。字段仍经 csvField，原导出回归通过 | 正确 |

单一确定性集合在 T:337–338 返回简短覆盖句，不重复列出行列表，但 observed 和 RowRef 仍携带完整身份。R5 允许这一呈现方式，本轮不另计缺陷。

### 2.6 第五组：rowCount 对账

对账式采用字典 `docs/DATA_DICTIONARY.md:277` 的口径。

- P 为解析成功数。
- D 为解析阶段 droppedRows 数。
- U 为已遇但因整文件拒绝而未处理的记录数。
- 正常或非限额拒绝时，`rowCount = P + D + U`。
- TOO_MANY_ROWS 时，报告计数采用 `min(P + D + U, limit+1)` 并披露。

| 场景 | 实测对账 | 代码路径和披露 | 判定 |
|---|---|---|---|
| 正常文件，四条非空记录，一条数值错误 | `4 = 3 + 1 + 0` | CSV:464–476、630–650；空行和纯空白排除 | 正确 |
| 未终止尾引号吞两行 | `4 = 1 + 3 + 0` | CSV:219–226、472、640–650；Q14 | 正确 |
| actions 10,005 条普通数据 | 实际已遇 10,005，报告 10,001 | CSV:501–512；A:137–144。`counting stopped at 10001 encountered records`，limitations 明示 `the true encountered record count may be higher` | 正确，存在实现用语细节 |
| R5 原始重复表头＋10,003 条现金记录 | `10004 = 0 + 0 + 10004` | CSV:493–499，MULTI_LAYER_HEADER，无封顶句 | 正确 |
| 特意构造重复表头＋10,004 条现金记录 | `10005 = 0 + 0 + 10005` | 同上，本轮 `multi` 的 manifest 为 10005 | 正确 |
| prices 重复表头＋100,001 条数据 | `100002 = 0 + 0 + 100002` | CSV:493–499；Q9 精确断言 | 正确 |
| 表头 `"symbol"x`＋10,005 条 | `10005 = 0 + 0 + 10005` | CSV:476–489，INVALID_CSV | 正确 |
| 表头 `"symbol` 未闭合吞 10,005 行 | `10005 = 0 + 0 + 10005` | CSV:219–226、483–488，PARSE_UNTERMINATED_QUOTE | 正确 |
| prices 表头末列引号吞 100,002 行 | `100002 = 0 + 0 + 100002` | `fix5-regressions.test.ts:244–252`，实际运行通过 | 正确 |
| 真正缺少必需列 ex_date，限额内 1 行 | `1 = 0 + 0 + 1` | CSV:516–525，MISSING_REQUIRED_COLUMN | 正确 |
| 同样结构缺陷叠加 10,005 条 | `10001 = min(10005,10001)` | CSV:501–512 先于 resolveColumns，TOO_MANY_ROWS 优先 | 正确，封顶披露适用 |
| FILE_TOO_LARGE，25 MiB＋1 字节 | `0 = 0 + 0 + 0` | CSV:333–342、841 | 正确 |
| INVALID_UTF8，字节 FF | `0 = 0 + 0 + 0` | CSV:841–851 | 正确 |
| EMPTY_FILE，零字节 | `0 = 0 + 0 + 0` | CSV:426–443 | 正确 |
| 21 个 symbol，验证阶段 TOO_MANY_SYMBOLS | parser `21 = 21 + 0 + 0`，validation 保留 0 | `validate.ts:41–48`；W:165–178、190、205–219。manifest 保留 21，无封顶句 | 正确 |

**计数路线裁定：接受偏离①。**

`countEncountered` 现已遍历完整 records，表头未终止引号吞并行在 CSV:486 单独计入。因此非限额拒绝没有截断需要披露。

两点需要在后续维护时保持清晰。

1. 缺少结构必需列且超限时，现有优先级是行数拒绝先发生。不能笼统宣称所有存在表头结构问题的输入都会报告全量。
2. `counting stopped` 是裁定要求保留的输出用语。内部实现已经完成全量扫描，然后才将报告值限制为 limit+1。该措辞可理解为报告计数停止于此；不能据此推断解析器提前中断或节省了扫描成本。本轮不将这一实现细节另计缺陷。

### 2.7 第六组：结论方向与证据精度汇总

| 检查属性 | 当前实现 | 结果 |
|---|---|---|
| 拆股一致结论遇作用域内被删行 | S:190–194、444 | C→I，正确 |
| 拆股已确认矛盾遇作用域内被删行 | 同上；Q17 | F→S，正确 |
| 无可用拆股记录的跳变 | S:1005–1010 | S 上限，无成交量时 I，正确 |
| 分配存在被删现金、可能现金或未知类型 | D:432–433、488–499 | I，正确 |
| 分配存在被删拆股因子 | D:482–493 | I，正确 |
| session 存在被删 intraday 或日线 | Session:246–260 | I，正确 |
| 存在性档位句 | S:830–934；E:124–134 | 有残余，J-04 |
| 现金身份、金额、乘数句 | D:517–571、595–610、638–650 | 有残余，J-01、J-02、J-03、J-05 |
| 确定/可能覆盖句与文件身份 | T:317–339，三个审计模块 | 正确 |
| 计数句与封顶披露 | CSV:464–512；A:137–144 | 正确 |
| 未提供文件、不可用文件 limitations | A:121–144；W:205–233 | 正确 |

本轮业务场景中没有发现输入不完整导致误 C 或误 F 的实例。验证模块针对负拆股比例等已解析的确定数值矛盾独立产生 F，符合 E:429–452 的验证分级规则，不应误算作拆股业务结论升级。

---

## 3. 回归抽查

### 3.1 AA-01–AA-08 精确集合

**结论：正确。**

依据 `tests/unit/audit.test.ts:75–115`，测试比较排序后的完整 category/status 多重集合，同时验证报告结构和证据非空。

| Fixture | 期望完整集合 | 实际 | 一致 |
|---|---|---|---|
| AA-01 | SPLIT:C | SPLIT:C | 是 |
| AA-02 | SPLIT:C | SPLIT:C | 是 |
| AA-03 | SPLIT:S | SPLIT:S | 是 |
| AA-04 | DISTRIBUTION:C | DISTRIBUTION:C | 是 |
| AA-05 | DISTRIBUTION:I | DISTRIBUTION:I | 是 |
| AA-06 | DISTRIBUTION:I | DISTRIBUTION:I | 是 |
| AA-07 | SESSION:S | SESSION:S | 是 |
| AA-08 | SESSION:I | SESSION:I | 是 |

合计 8 个业务 finding，错误 CONFIRMED 为 **0**。

### 3.2 实际测试命令与结果

在临时副本执行完整基线：

```bash
npm test -- --no-cache --maxWorkers=2
```

```text
Test Files  39 passed (39)
Tests       394 passed (394)
Duration    18.82s
```

首次普通沙箱运行有 23 项失败，均涉及 `spawnSync python3 EPERM`。获准在临时副本重跑后，上述 394 项全部通过，包含 Python oracle 对照和 250k validation 用例。

定向运行：

```bash
npm test -- --no-cache repro-r5 fix5-regressions round6 --reporter=verbose
```

在补充反例断言之前，结果为：

| 测试集 | 通过 |
|---|---:|
| `repro-r5-astra.test.ts` | 6/6 |
| `repro-r5-coordinator.test.ts` | 17/17 |
| `fix5-regressions.test.ts` | 14/14 |
| 本轮 Worker 观察与确定性测试 | 1/1 |
| 合计 | **38/38** |

另外对工作树中已有、未纳入被审 commit 的 `evidence/review/repro-r6-coordinator.test.ts` 快照进行了补充运行。结果为 **14 passed / 2 failed**，两项失败均为联合区间他日现金归属措辞，对应 J-01。该文件仅作为补充行为观察，没有作为 `0e2e141` 的既有回归基线。

最终自构造探针：

```bash
npm test -- --no-cache round6 --reporter=verbose
```

```text
Tests  8 failed | 1 passed (9)
```

其中通过项生成完整观察样本，八项失败为刻意按期望行为编写的反例断言，分别落到 J-01–J-05。

### 3.3 FIX5_REPORT §4 五处断言改写

实际比对了 `25aedb0^` 与 `edbb020` 之间的测试差异及原迁移文件。

| 改写 | 核实位置 | 评价 |
|---|---|---|
| L-04，10005→10004 | `repro-r5-astra.test.ts:175–188` | **算术纠正，强度不变**。首表头不计，重复表头 1＋现金 10003。仍会拒绝错误 10001。 |
| K-05 两处覆盖列表 | `fix4-regressions.test.ts:185–221` | **改强**。精确断言角色、文件名、行号及其确定性分组。 |
| K-02 dropped 行 | `fix4-regressions.test.ts:116–129` | **改强**。保留错误码并验证文件身份。 |
| Q14 DUPLICATE_SYMBOL_DATE | `repro-r4-coordinator.test.ts` Q14 | **改强**。错误码和行号保留，增加角色与文件名。 |
| K-04 封顶句 | `fix4-regressions.test.ts:272–294` | **改强**。保留 limit+1，并明确真实计数可能更高。 |

`repro-r5-coordinator.test.ts` 与历史迁移源逐文件对比未发现差异。

**五处改写均未弱化原始断言。**

### 3.4 fix5-regressions 14 项证明力

| 用例位置 | 用例内容 | 证明力评价 |
|---|---|---|
| :73 | 异日拆股单列 | 强，检查日期、行身份、RowRef、关系未知及 absent |
| :96 | 窗外异日 | 有效，检查无异日证据及 absent；未精确比较整体状态 |
| :110 | 当日＋异日 | 强，分别检查两组 RowRef |
| :130 | 异日＋未知归属 | 有效，检查 unknown 和异日证据 |
| :154 | symbol 不可靠现金 | 有效，检查 I、未知金额及拒绝当日身份 |
| :173 | 联合区间他日现金 | **部分证明**，只检查未断言当日存在、他日身份成立，漏过错误的归属不可证明句及 `D=0` |
| :198 | distribution 身份 | 有效，检查确定/可能分组身份；输入实际为同文件 |
| :220 | session 身份 | 部分证明，只检查两个身份存在，未严格检查对应组 |
| :244 | 表头 tokenizer 吞行超限 | 强，精确断言 100002 |
| :254 | TOO_MANY_ROWS 披露 | 强，精确计数和 limitations，两者都检查 |
| :273 | MULTI_LAYER_HEADER 超限 | 强，精确计数并拒绝错误封顶句 |
| :293 | 未提供 actions | 有效，检查 hypothesis、两个可选角色 limitations |
| :304 | 合法空 actions | 有效，肯定 absent 并排除 not-provided |
| :315 | 已提供被拒绝 | 有效，检查 MULTI_LAYER_HEADER 及排除 not-provided |

另外，R5 Astra L-03 与协调员 Q8 的既有断言使用文件名出现条件的逻辑 OR，无法证明两个文件身份均存在且绑定正确。本轮通过独立构造的 `three` 和 `cross` 样本补足这一点。实现本身通过。

### 3.5 K-01 对齐可证性

**结论：正确，未退化。**

关键实现为 CSV:573–584、590–624、648–650。fix-5 的 csv.ts diff 仅涉及此前的计数区域，没有修改这些判定。

| 输入 | 预期和实际 |
|---|---|
| `X,2026-03-10,50,50,50,50,50,"2` | 八列对齐，末列未终止。Q1 只有 X→I，Y 保持 C。 |
| `Y,2026-03-11,X,"bad` | 早引号且字段少于表头。`repro-r4-astra.test.ts:163–177`，X/Y 均 I。 |
| `X,2026-03-10,50,50,50,50,50,50,"2` | 九列对八列表头，全部归属不可靠。Q2，X/Y 均 I。 |
| 末列未终止且原结论为 F | Q17，X→S，Y 保持 F。 |
| 未终止吞两行 | Q14，对账为 4，吞并行均独立计入 dropped。 |

### 3.6 确定性序列化

**结论：正确。**

- `audit.ts:58–70、215–216` 按类别、symbol、日期、首引用、code、hypothesis 排序并分配 ID。
- `audit.ts:167–170、222` 对 manifest 按角色和文件名排序。
- `export.ts:45–119` 显式构造序列化对象和键序。
- `audit.test.ts:125–126、198–214` 检查连续 ID、固定 createdAt 字节一致性及仅改变时间的影响。
- `export.test.ts:73–123、154–164` 检查序列化结构及排序。
- D:935–958 的 `Set` 用于去重，输出由确定的遍历顺序加入数组。S:835–859 的 filter/map 也保留来源顺序。

本轮 43 个 Worker 场景分别运行两次，统一 `createdAt` 后比较 `serializeReport` 完整字符串，全部字节一致。额外核心调用用例也在固定时钟下通过。

某些被删行列表按解析阶段和验证阶段顺序排列，可能出现 `5,2` 或 `2,4,3`。它们没有按物理行号递增，但相同输入的结果稳定，当前确定性契约成立。

### 3.7 性能门禁证明力

**结论：既有 R-25 加强面保留；超限全量扫描的额外成本未被专门测量。**

`tests/privacy/perf.spec.ts:57–75、84–96、99–125` 仍执行每次映射完成检查、manifest 精确行数检查、三次测量取最小值及原始 attempts 记录。

| 门禁 | 断言 | 已提交 attempts，ms | 最小值 | 限额 |
|---|---|---|---:|---:|
| 50k daily | prices=50000 | 864、837、864 | 837 | 5000 |
| 250k intraday | prices=2500、intraday=250000、存在 SPLIT finding | 2938、4075、3901 | 2938 | 8000 |

数据来自 `evidence/test_logs/T012-perf.txt`。本轮未重新执行浏览器性能门禁，不将历史耗时作为本轮实测。

注意以下证明边界。

- `scripts/gen-perf-data.mjs:30–40` 的 50k 是平价数据，没有植入拆股。
- 第 1250 日的植入异常位于 250k 配套日线。当前测试检查 SPLIT 类别存在，未进一步锁定 symbol、日期、状态。
- CSV:466–475 的完整计数遍历是线性扫描。普通合法 250k 文件此前也必须扫描完，因此该路径没有新增提前退出损失。
- 超限且小于 25 MiB 的文件，以及表头拒绝叠加极高记录数，不在现有两项浏览器性能门禁的独立计时覆盖内。
- T:110–116 的 100k prices、10k actions、250k intraday、25 MiB 文件上限未放宽。

以上属于门禁覆盖范围限制，现有证据不足以判定性能回退。本轮不将其计作已确认 J 项。

### 3.8 FIX5_REPORT §5 六项偏离

| 项目 | 本轮裁定 | 依据 |
|---|---|---|
| ① 非限额拒绝全量计数 | 接受 | 无静默封顶，吞并行路径完整，对账成立 |
| ② 异日行不强制 unknown | 原场景接受，扩展场景仍有问题 | certain 异日可排除当日；部分可靠异日进入错误解释，J-04 |
| ③ 他日 certain 现金按 possible | **不接受现有措辞** | 共享区间影响成立，本组日期可能性陈述不成立，J-01 |
| ④ 可选文件由 limitations 分散承载 | 接受 | W:145、154、231–233；A:121–144。未提供 actions 时无分配检查，未提供 intraday 时无 session 检查，三角色拒绝独立列明 |
| ⑤ e2e 重生成噪声隔离 | 接受 | `git diff --name-only 25aedb0^ edbb020` 未包含重生成截图或 T012 原始性能文件 |
| ⑥ validate 250k 超时后重跑 | 接受 | `evidence/test_logs/FIX5-2-gates.txt:10、56、60` 保存干净结果，本轮完整 394 项亦重新通过。历史首次负载数值未独立复测 |

---

## 4. 新发现

### J-01 — P1：联合区间中日期已确定的现金行被描述为归属未知

**位置**

- `src/core/distribution-audit.ts:520–529`
- `src/core/distribution-audit.ts:540–544`
- `src/core/distribution-audit.ts:768–782`
- `src/core/distribution-audit.ts:931–958`

**规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03、L-02 逐字段可靠性与现金身份证明契约。

**触发 A**

使用 03-09、03-12 两个价格端点，输入：

```csv
X,2026-03-10,mistyped,2,,
X,2026-03-11,cash_dividend,bad,,
```

第二行的 symbol、日期和现金类型均可靠，只有金额无法解析。

**实际输出**

03-10 的 `DIST.ACTION_RECORD`：

> dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven

**触发 B**

```csv
X,2026-03-10,cash_dividend,bad,,
X,2026-03-11,cash_dividend,bad,,
```

03-10 的实际输出：

> Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven.

03-11 组发生对称错误。

**错误原因**

D:522–523 将所有未满足「certain 且本组同日」的可靠现金行放入 `possibleCashDropped`。该集合同时包含真正归属未知行和已经证明属于他日的行。两者共用 D:526–529 的解释模板。

**预期**

应分别陈述：

- 可靠的本组现金身份；
- 归属字段未知、可能属于本组的现金行；
- 已知位于联合区间其他日期、仅影响联合计算的现金行。

他日行应明确日期和 RowRef，不得称其可能属于本组日期。

**本地复现**

附件 `round6.test.ts` 的 `other` 与 `both` 样本。两个反例断言均失败。额外协调员 Q2 两个分支独立复现。

结论均为 I，未误升。

---

### J-02 — P1：联合区间 supportingEvidence 将未知现金金额呈现为零

**位置**

- `src/core/distribution-audit.ts:417–433`
- `src/core/distribution-audit.ts:488–490`
- `src/core/distribution-audit.ts:525、553–554`
- `src/core/distribution-audit.ts:595–610`

**规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03 金额未知契约。

**触发**

```csv
X,2026-03-10,cash_dividend,bad,,
X,2026-03-11,cash_dividend,bad,,
```

两个 ex-date 均处于同一观察区间，均没有可用金额。

**实际输出**

`DIST.ACTION_RECORD` 正确声明：

> amounts unknown (no usable cash distribution record)

同一个 finding 的 `DIST.INTERVAL_JOINT.observed` 却输出：

```text
2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1
```

其 RowRef 只有 p2、p3，没有引用造成金额未知的 a2、a3。

再将第一行改成可用金额 2，实际输出：

```text
2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1
```

**错误原因**

主计算已经通过 `missingAmount` 和 `theoryBroken` 阻止了不可靠的理论乘数参与裁定。D:595–610 的补充解释另行从 `clusterEvents` 计算 D 和乘数，缺少相同的可计算性约束。空 actions 集合的内部零占位因而进入用户可见证据。

**预期**

无可用金额的日期应显示 `D=unknown`、乘数不可计算，并引用相应被删行。联合证据应说明为什么无法完成联合比较。

**本地复现**

附件 `both`、`other`、`knownOnly` 样本。`J-02 unavailable amount never rendered as D=0` 断言失败。

结论保持 I。此项是 K-03 最直接的残余反例。

---

### J-03 — P1：字段语义矛盾证据错误归属，并可能使用缺失金额证明负值

**位置**

- `src/core/distribution-audit.ts:407–433`
- `src/core/distribution-audit.ts:638–650`
- `src/core/distribution-audit.ts:816–821`

**规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03 金额及证据引用契约。

配置 `dividendsFieldSemantics = INCLUDES_CAPITAL_GAINS`。

**触发 A：联合区间的其他日期出现负值**

```csv
X,2026-03-10,cash_dividend,2,,
X,2026-03-11,capital_gain_distribution,3,,
```

03-10 的实际反证：

```text
cashDividend=2, capitalGain=0, derivedOrdinary=2
```

对应解释：

> The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.

该项只引用 a2。其自身观察值为 `2−0=2`，无法证明负值。

**触发 B：同日现金金额被删**

```csv
X,2026-03-11,cash_dividend,bad,,
X,2026-03-11,capital_gain_distribution,3,,
```

实际输出：

```text
cashDividend=0, capitalGain=3, derivedOrdinary=-3
```

随后确定陈述记录与声明矛盾。将 `bad` 改为 `4` 的对照样本中，实际推导变为 `4−3=1`，此语义矛盾消失。

另在合成组与其他负值组联合时，复现了：

```text
cashDividend=0, capitalGain=0, derivedOrdinary=0
```

同样被用于负值反证。

**错误原因**

D:426 使用 `clusterEvents.some(...)` 产生联合区间级 `ordinaryNegative`，D:638–650 填入当前组金额和当前组引用。同时，`ordinaryNegative` 的反证生成没有排除不可证明的缺失现金金额。

**预期**

只有在相应日期金额足够完整时才断言语义矛盾。若联合区间内某个日期确有矛盾，应标明该日期、真实推导值及对应引用。金额不足时应明确无法验证。

**本地复现**

附件 `positive`、`syntheticZero`、`incomplete`、`fixed`。两项专门断言失败。缺失输入样本均为 I。

---

### J-04 — P1：拆股 unknown 档将可靠异日行纳入当日候选，并混淆存在性与可用性

**位置**

- `src/core/split-audit.ts:832–845`
- `src/core/split-audit.ts:871–879`
- `src/core/split-audit.ts:917–919`
- `src/core/evidence.ts:124–128`

**规格依据**：PROJECT_BOOK §6.2、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-02、L-01 记录存在性及逐字段可靠性契约。

**触发 A**

跳变日为 03-10，唯一 action 行为：

```csv
,2026-03-09,stock_split,,-2,1
```

symbol 不可靠，日期 03-09 可靠。

**实际输出**

```text
with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one).
```

另一个反证写道：

> Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol

该行确实可能属于 X，但它不可能是 03-10 的记录。可靠日期已经排除了这一点。

将输入改成 `X,2026-03-09,mistyped,2,,`，同样触发。

**触发 B**

```csv
,2026-03-10,stock_split,,2,1
```

此时当日是否存在记录确实无法判断。其 missingEvidence 仍写：

> Whether a usable corporate action record exists for the suspected split cannot be determined

然而该文件已经处理完毕，当前没有可用拆股记录是已知事实。无法确定的是被删行能否证明原始记录存在。

**错误原因**

S:839 将所有不符合 `isCertainSplit` 的窗口内候选统一放入 `unknownActionRows`，未先根据可靠日期排除异日记录。unknown 模板又将记录存在性和可用性混用。

**预期**

- 可靠异日但 symbol 未知的记录可以保守影响窗口。
- 保留 unknown 档时，也必须说明该行已知日期，不得暗示它可能属于本事件日。
- 当日归属不确定时，明确区分「没有可用记录」与「原始记录是否存在无法证明」。

**本地复现**

附件 `offSym`、`offType`、`unknown`、`dateSplit`。两项专门断言失败。

本项没有否定 R5 原始 certain 异日场景的修复。其直接影响 K-02 的完整存在性契约。

---

### J-05 — P2：混合现金类型证据的引用限定不清

**位置**

- `src/core/distribution-audit.ts:387–388`
- `src/core/distribution-audit.ts:540–550`
- `src/core/distribution-audit.ts:561–563`

**规格依据**：PROJECT_BOOK §6.3、§7.4；IMPLEMENTATION_PLAN §0；L-02 三分类证据解释契约。

**触发**

```csv
X,2026-03-10,mistyped,2,,
X,wrong,cash_dividend,2,,
```

a2 类型未知，a3 类型明确为现金且日期未知。

**实际输出**

同一项 `DIST.ACTION_RECORD` 同时引用 a2、a3，解释中先写：

> dropped cash-type record(s) with unreliable attribution exist

随后又写：

> the dropped action row(s) cited have unknown type and may involve a cash distribution

后一处使用整体引用集合描述未知类型，未限定其中只有 a2 的类型未知。a3 已经能证明现金类型。

**预期**

按行或按准确的子集合明确区分 unknownType 与 possibleCash，避免把整个引用集合描述成类型未知。

**本地复现**

附件 `A`、`sym`。`J-05 mixed types cannot all be labelled unknown` 断言失败。

本项定为 P2。主身份判断及金额未知正确，已有前句限定提供了部分解释，但整体引用的阅读仍有歧义。

---

## 5. 已查无发现项

以下路径在当前被审版本中没有发现需要重新开启的缺陷。

1. **K-01 对齐可证性**：末列未终止引号的可靠前缀、字段数不等、早引号、吞并行全不可靠，以及跨 symbol 的精确降级。
2. **L-01 原始触发**：03-09 certain 被删拆股不再被作为 03-10 的确定记录；异日单列引用正确。
3. **L-02 原始身份方向**：归属不可靠现金行不再独立证明特定日期现金存在。certain 现金身份保留。
4. **L-03 及 K-05**：同文件、跨文件、三文件同行号，拆股、分配、session、validation 身份及三种导出格式。
5. **L-04 及 K-07**：正常计数、吞并行、重复表头、表头 tokenizer、结构拒绝、限额封顶、预 tokenize 拒绝及验证阶段 symbol 限额。
6. **L-05**：actions 未提供、合法空文件、已提供被拒绝三态分离。intraday 未提供没有生成 session 检查。
7. **降级方向**：本轮没有发现新增证据句参与结论升级，未复现应降级却保持 C/F 的业务结果。
8. **确定性**：固定时间条件下异日证据、possible 现金解释、行身份和联合集合序列化稳定。
9. **回归迁移**：五处断言改写没有降低既有缺陷检测强度。
10. **性能门禁保留**：既有行数断言、250k 拆股发现检查、min-of-3 和原始耗时披露未被移除，限额未放宽。

---

## 6. 总评与修复优先级

### 6.1 严重度对账

| 严重度 | 数量 | ID |
|---|---:|---|
| P0 | **0** | — |
| P1 | **4** | J-01、J-02、J-03、J-04 |
| P2 | **1** | J-05 |
| P3 | **0** | — |

本轮未发现错误业务结论方向，但发现四项足以影响审计证据可信度的 P1。

### 6.2 建议 fix-6 顺序

| 优先级 | 修复项 | 最低回归要求 |
|---|---|---|
| 1 | **J-02** 联合区间金额未知 | 两个未知组、可用＋未知组均不得输出未知组的零金额或单位乘数，且补齐对应引用 |
| 2 | **J-03** 负值语义证据 | 正值组不得自称负值；缺失现金金额不得证明字段语义矛盾；联合矛盾引用真实发生日期 |
| 3 | **J-01** 联合区间他日现金归属 | 同时覆盖无 certain 和有 certain 两个模板，明确排除他日记录属于本组 |
| 4 | **J-04** 拆股存在性 | 异日＋symbol 不可靠、异日＋类型未知、当日归属未知分别检查 hypothesis、counterEvidence、missingEvidence |
| 5 | **J-05** 三分类引用限定 | 混合类型按集合或逐行准确限定，确保文字与引用一一对应 |

建议将本轮复现包的八个反例断言在修复后迁入独立回归集，同时保留原始 394 项基线。下一轮应重点验证同一 finding 的全部 evidence item，尤其是辅助解释与主计算结果的一致性。

**最终裁定：NO-GO。** 当前 `0e2e141` 尚未满足 P0/P1 均为零的冻结条件。建议完成 fix-6 后再进行 T013 收口复审。
