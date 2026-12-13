# P048 ActionAudit — T013 Round 5 定向复审报告

**被审提交** `b2f0484`，分支 `p048-r5`  
**复审结论** **NO-GO，暂不进入发布冻结。**

本轮确认 K-01 的对齐可证性修复有效，R4 遗留的五条 PARTIALLY_FIXED 均可关闭。五档证据与逐行措辞仍存在直接反例，另有整文件拒绝计数的交叉遗漏。

| 指标 | 本轮结果 |
|---|---:|
| 逐条裁定 FIXED | 8 |
| PARTIALLY_FIXED | 4 |
| NOT_FIXED | 0 |
| P0 | 0 |
| P1 | 3 |
| P2 | 1 |
| P3 | 1 |
| 全量单测 | 357/357 PASS |
| repro-r4 迁移集 | 40/40 PASS |
| fix4-regressions | 16/16 PASS |
| AA-01–AA-08 错误 CONFIRMED | 0 |

**审查边界说明**

- 已核对当前 HEAD、R4 报告、FIX4_REPORT、BUILD_LOG 末两节、数据字典、当前实现及测试。仓库中未找到 `PROJECT_BOOK` 和 `IMPLEMENTATION_PLAN` 原文，因此下文规格章节引用沿用 R4 报告的章节映射及本次请求所述冻结契约，无法独立核验两份原文的完整上下文。
- 仓库存在未跟踪的 Round 5 协调员探针及相关输出。我参考了其中的测试构造，并使用仓库外独立行为测试复核相关反例。没有把其已有运行结果当作本轮实测结果。
- 未修改仓库源码、测试或规格。独立测试在 `/tmp` 中构造，通过当前源码的 `handleAuditRequest`、解析函数和分配检查函数运行。
- 当前源码 `src/core/types.ts:4` 使用 `SUSPECTED_ANOMALY`。下文以 **S** 表示此状态，对应请求中的 SUSPECTED_INCONSISTENCY，避免混淆实际枚举值。

---

## 1. 逐条裁定表

为便于定位，下表使用以下测试文件简称，均位于 `tests/unit/`。

| 简称 | 文件 |
|---|---|
| A | `repro-r4-astra.test.ts` |
| Q | `repro-r4-coordinator.test.ts` |
| F3 | `fix3-regressions.test.ts` |
| F4 | `fix4-regressions.test.ts` |

### 1.1 K-01–K-07

| ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
|---|---|---|---|---|
| K-01 | **FIXED** | `src/io/csv.ts:183–226,259–276,569–579,643–659` | A:83–177，A–F 六变体；F4:57、72、86，`an unterminated quote in the last column keeps prefix reliability` 等。强断言 | 字段数相等成为记录级前置条件，未终止字段位置成为字段级条件。正反例均通过 |
| K-02 | **PARTIALLY_FIXED** | `src/core/split-audit.ts:803–827,835–879`；`src/core/evidence.ts:114–134` | A:178、194；F4:116、129、140；Q:412 Q17。覆盖正向措辞及否定断言，缺跨日期测试 | 五档基本实现，但窗口覆盖被用作事件当日记录存在性的证明；另有未提供 actions 文件的档位问题。见 L-01、L-05 |
| K-03 | **PARTIALLY_FIXED** | `src/core/distribution-audit.ts:380–388,432–433,488–490,511–545,739–750,811`；`src/core/evidence.ts:269` | A:211；F4:149、164、246。检查未知金额和现金身份，缺归属不明现金混合反例 | 单行与同日混合正确；可靠现金类型、日期却不可靠的行仍可能被用来证明特定日期存在现金记录。见 L-02 |
| K-04 | **FIXED** | `src/worker/audit.worker.ts:158–178,205–227`；`src/core/audit.ts:117–145`；`src/core/evidence.ts:396–411` | A:229；F4:270、291、305；Q17–Q19、Q24。检查文件身份、拒绝码、普通解析错误隔离 | 三角色文件整体拒绝均能生成独立 limitation，验证段限额问题具有正确文件锚点 |
| K-05 | **PARTIALLY_FIXED** | `src/core/types.ts:295–320`；`src/core/split-audit.ts:273–278,401–415,919–928` | A:241；F4:184、220。明确检查混合措辞，但行号均可区分 | 同文件不同物理行正确；跨文件相同行号会丢失确定性与具体 RowRef 的对应关系。见 L-03 |
| K-06 | **FIXED** | `src/io/csv.ts:598–621,802–806`；`src/core/split-audit.ts:247–258`；`src/core/distribution-audit.ts:869–880` | A:268 `enum-invalid action_type is not a reliable attribution field`；F4:246 `a mistyped action_type downgrades as unknown type, never as known cash` | 枚举成员资格已纳入可靠性判定，解析层和传播层均有行为断言 |
| K-07 | **PARTIALLY_FIXED** | `src/io/csv.ts:444–506`；`src/core/audit.ts:123–130`；`src/worker/audit.worker.ts:182–195` | Q:544 Q25；F4:270、322、334。正常、普通表头拒绝及限额拒绝均有精确计数断言 | 表头拒绝和超限同现时，计数被静默截断，拒绝码与 limitations 未披露封顶。见 L-04 |

### 1.2 R4 五条残余

| ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
|---|---|---|---|---|
| M-08 | **FIXED** | `src/io/csv.ts:569–579,643–651` | Q3、Q4；A:83–177 A–F；F4:72。验证缺列、多列及引号组合 | 普通 ragged 与未终止 ragged 采用统一计数条件 |
| R-04 | **FIXED** | `src/io/csv.ts:643–645`；`src/core/session-audit.ts:274–281,548–580` | A:150 E；Q13、Q16、Q27；F4:220。状态、物理行和日期作用域均有覆盖 | 错位 intraday 行及被吞行能够到达已有 session，未复现误 CONSISTENT |
| R-05 | **FIXED** | `src/core/distribution-audit.ts:869–880,897–953` | A:111 C；Q7–Q9、Q23、Q26。验证区间内外、跨 symbol 和降级方向 | 原始错位现金行排除目标 symbol 的问题关闭；L-02 属于存在性证据问题 |
| N-02 | **FIXED** | `src/io/csv.ts:569–621`；`src/worker/audit.worker.ts:48–73` | F3:54、67；Q1、Q2、Q6；A:268。字段可靠性与实际结论均有验证 | symbol、日期、类型独立判定，计数不可证时统一失效 |
| N-11 | **FIXED** | `src/io/csv.ts:185–226,259–276,632–645` | F3:80；Q10、Q12、Q13；A:163 F。检查物理行、吞行和首行可靠性 | 首行不再因未终止而豁免计数证明，被吞行单独传播 |

**裁定汇总**：FIXED 8，PARTIALLY_FIXED 4，NOT_FIXED 0。残余按下面 L 项计数，不重复累计严重度。

---

## 2. 对齐可证性矩阵抽查

### 2.1 测试构造与实际路径

独立测试采用以下基础输入，X、Y 各有相同的两日价格及 2:1 拆股记录。

```csv
symbol,date,open,high,low,close,adj_close,volume
X,2026-03-09,100,100,100,100,100,1
Y,2026-03-09,100,100,100,100,100,1
X,2026-03-10,50,50,50,50,50,2
Y,2026-03-10,50,50,50,50,50,2
```

配置采用 F4:16–22 的明确价格、成交量和 Adj Close 语义。CONFIRMED 对照改为除权前后价格与成交量均不变。

为压缩矩阵，定义以下实际代码路径。

| 路径 | 文件与行号 |
|---|---|
| T | `src/io/csv.ts:185–226,246–276`，tokenizer 产生字段数、未终止下标及吞行 |
| R | `src/io/csv.ts:569–621,632–659`，记录对齐及逐字段归属 |
| S | `src/core/split-audit.ts:190–194,201–211,239–260,397–444`，有记录拆股 |
| H | `src/core/split-audit.ts:803–879,917–953`，无可用记录拆股假设 |
| D | `src/core/distribution-audit.ts:432–433,488–500,869–953`，分配 |
| I | `src/core/session-audit.ts:274–281,350–370,548–580`，session |
| W | `src/core/types.ts:295–320`，确定与可能覆盖措辞 |

状态简称为 C＝CONSISTENT、I＝INDETERMINATE、S＝SUSPECTED_ANOMALY、F＝CONFIRMED_INCONSISTENCY。

证据列中的 `p6` 表示 `{file:"prices:p",row:6}`，`a2`、`i4` 同理。`确定` 表示 falls，`可能` 表示 may-fall / attribution unknown。每行的判定同时涵盖归属、状态方向、措辞及引用。

### 2.2 实测矩阵

下表日期简写 `d` 为 `2026-03-10`，`t` 为 `2026-03-10T10:00:00Z`。

| # | 组合及关键输入 | 预期 | 实际路径及观察 | 判定 |
|---|---|---|---|---|
| 01 | 价格 8/8，末列未终止 `X,d,50,50,50,50,50,"2` | X C→I，Y C | T→R→S→W；X I、Y C；X 确定 p6，Y 无引用 | 正确 |
| 02 | 价格 9/8，无引号 `X,d,50,50,50,50,50,2,3` | X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
| 03 | 价格 3/8，早引号 `X,d,"a` | 前缀不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
| 04 | 价格 9/8，前置额外列 `Y,X,d,50,50,50,50,50,"2` | 全字段不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
| 05 | 价格 1/8，首列未终止 `"X,d,50,50,50,50,50,` | 全字段不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
| 06 | 价格 8/8 末列引号，另吞 `Z,bad` | X 受两行影响，Y 只受吞行影响 | T→R→S→W；X I，确定 p6＋可能 p7；Y I，仅可能 p7 | 正确 |
| 07 | 价格 8/8，字段中间引号 `X,d,50,50,50,50,50,a"b` | 引号是普通字符，数值失败，X I、Y C | T→R→S；X 确定 p6，Y 无引用 | 正确 |
| 08 | 价格 8/8，末列转义双引号 `X,d,50,50,50,50,50,"a""b` | 前缀可靠，X I、Y C | T→R→S；X 确定 p6，Y 无引用 | 正确 |
| 09 | 价格 3/8，无引号 `X,d,3` | 计数不符，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
| 10 | actions 6/6，末列未终止 `X,d,stock_split,,2,"1`，无其他 action | X dropped、Y absent，均 S | T→R→H；X 确定 a2，Y 无该引用 | 正确 |
| 11 | actions 3/6，类型列未终止 `X,d,"bad` | X/Y 均 unknown，维持 S | T→R→H；双方 S，均可能 a2 | 正确 |
| 12 | intraday 9/9，末列引号 `X,d,t,regular,50,50,50,50,"2` | X C→I，Y C | T→R→I；X 确定 i4，Y 无引用 | 正确 |
| 13 | intraday 3/9，早引号 `X,d,"a` | X/Y C→I | T→R→I；双方 I，均可能 i4 | 正确 |
| 14 | intraday 10/9，额外列 `Y,X,d,t,regular,50,50,50,50,"2` | X/Y C→I | T→R→I；双方 I，均可能 i4 | 正确 |
| 15 | intraday 9/9 末列引号并吞 `Z,bad` | X 受两行影响，Y 只受吞行影响 | T→R→I→W；X 确定 i4＋可能 i5；Y 仅可能 i5 | 正确 |
| 16 | 价格 8/8，末列引号，原始结论 F | X F→S，Y F | T→R→S；X S，确定 p6；Y 保持 F | 正确 |
| 17 | 分配 7/6，额外列 `Y,X,d,cash_dividend,2,,"2` | X/Y C→I | T→R→D；双方 I，均可能 a4 | 正确 |
| 18 | 价格 8/8，完整五日窗口外 `X,2026-02-01,50,50,50,50,50,"2` | X/Y 保持 C | T→R→S；双方 C，均无该行引用 | 正确 |
| 19 | 价格 3/8，第三列开始吞入多个逗号 `X,d,"2,3,4,5,6,7,8` | 逗号不增加字段数，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
| 20 | 有可用拆股，另追加 `X,d,stock_split,,2,"1` | X C→I，其他 symbol 不受追加行影响 | T→R→S；X I，确定 a3；Y 无 a3 引用 | 正确 |

另外，A:102–109 的 B 变体实测 X/Y 同时 F→S；Q23:620–643 验证了分配因被删价格行 F→S。未发现降级反向升级。

### 2.3 不可构造组合及 tokenizer 文法

有一个维度需要区分物理 CSV 文本和实际 tokenizer 输出。

**首列开启且一直未终止的引号，不可能产生 `fieldCount > header.length`。** `src/io/csv.ts:185–226` 会将后续逗号全部解释为该引号字段的内容，实际 `fieldCount` 为 1。同理，未终止引号之后不存在同一逻辑记录的独立字段。

对于文本上看似中间列、但前面已有足够多额外列的未终止引号，A 的 A–E 变体验证了计数超出时前缀失效。不能将引号内部的逗号当作已解析字段来声称覆盖了另一种 `fieldCount` 组合。

独立提取当前 tokenizer 函数进行取值检查，结果如下。下标从零开始。

| 输入特征 | fieldCount | unterminatedFieldIndex | 其他结果 |
|---|---:|---:|---|
| 末列 `a"b` | 8 | undefined | 无 tokenizer 错误，后续数值验证失败 |
| 末列 `"a""b` | 8 | 7 | 未终止，转义双引号未误判为结束 |
| `"X"z,2026-03-10,"a""b` | 3 | 2 | 错误字段下标 `[0,2]` |
| `"X,3,4,5` | 1 | 0 | 首列未终止 |
| 末列 `"2` 后换行 `Z,bad` | 8 | 7 | `swallowedLines=[2]`，按独立输入的物理行计 |

相关代码为 `src/io/csv.ts:143–153,185–226,229–259`。多候选情形中，早先可恢复的畸形字段错误与最后的未终止字段错误能够同时保留。

### 2.4 验证段被删行

检查结果正确。

- `src/io/csv.ts:643–659` 先排除 tokenizer 错误与 ragged，随后通过字段解析的记录才进入验证。
- `src/worker/audit.worker.ts:48–73` 对验证阶段被删记录设置 `reliableSymbol=true`、`reliableDate=true`，以及 `reliableActionType=role==='actions'`。
- `X,2026-03-10,stock_split,,-2,1` 实测产生 `INVALID_SPLIT_RATIO`，引用 `actions:a` 第 2 行；该行仍可以证明日期、symbol、拆股类型。
- 对无 action_type 的 prices、intraday，第三标志为 false，符合字段适用性。

未发现验证阶段绕过对齐证明的路径。

---

## 3. 五档证据抽查

### 3.1 拆股假设

使用上述 100→50、成交量 1→2 的跳变价格，分别改变 actions 输入。

| 档位 | 输入 | 实际观察 | 判定 |
|---|---|---|---|
| usable | `X,d,stock_split,,2,1` | 有记录路径，X 为 C；`SPLIT.ACTION_RECORD` 引用 a2，比例 2:1 | 正确 |
| dropped | `X,d,stock_split,,-2,1` | X 为 S；`DROPPED_ACTION_RECORD` 包含 `INVALID_SPLIT_RATIO at row 2`；缺失证据为可用比例 | 正确 |
| unavailable | actions 表头仅 `bad` | X 为 S；注明 `MISSING_SYMBOL`，无确定记录缺失陈述 | 正确 |
| absent | 只有合法 actions 表头 | X 为 S；出现 `No corporate action record declares a split at this date` 和 `is missing` | 正确 |
| unknown | `X,d,mistyped,2,,` | X 为 S；`RECORD_EXISTENCE_UNKNOWN` 明确存在性不可判断，引用 a2 | 正确 |

代码依据为 `src/core/split-audit.ts:711,803–879,946–953` 及 `src/core/evidence.ts:114–134`。

五个典型样本都通过。扩展检查发现两项边界问题。

1. **窗口内其他日期的记录被当作当日记录**，见 L-01。
2. **未提供可选 actions 文件被等同于合法空文件**，见 L-05。

### 3.2 合成分配组

直接调用 `checkDistributionEvents` 检查内部 `amountsUnknown`、`interpretations`，同时核对 Worker 最终 finding。

| 场景 | 实际 amountsUnknown | 理论乘数 | 结论及证据 | 判定 |
|---|---|---|---|---|
| `mistyped,2,,` | true | 全 undefined | I；金额未知，无确定现金身份 | 正确 |
| 畸形类型 `"mistyped"z,2,,` | true | 全 undefined | I；金额未知 | 正确 |
| `cash_dividend,bad,,` | true | 全 undefined | I；保留现金身份，金额未知 | 正确 |
| 同日可靠现金被删＋mistyped | true | 全 undefined | I；分别说明现金记录与未知类型 | 正确 |
| 可用现金 2＋mistyped | false | 全 undefined | I；observed 仅列可用金额，注明 `usable records only` | 正确 |
| 当日 mistyped＋日期不可靠的现金行 | true | 全 undefined | I；特定日期现金身份被过度断言 | **L-02** |
| 当日现金被删＋日期不可靠现金行 | true | 全 undefined | I；后者被共同引用作确定日期记录 | **L-02** |

关键调用链：

- `src/core/distribution-audit.ts:178–200` 决定理论乘数是否可计算。
- `:432–433,488–490` 将被删记录纳入金额缺失判断。
- `:511–545,811` 控制金额未知标志与 ACTION_RECORD 文案。
- `src/core/evidence.ts:252–273` 控制 finding hypothesis。

没有发现未知金额被最终报告呈现为已观测全零金额的反例。当前残余集中在现金身份与归属范围的证明。

### 3.3 整文件 limitations

三角色独立行为测试均获得以下形式的结果。

| 角色 | 构造 | 实际 limitation / 锚点 | 判定 |
|---|---|---|---|
| actions | 10,004 条数据，超过 10,000 | `actions:f`、`TOO_MANY_ROWS`、零可用行、依赖检查 indeterminate、封顶说明；锚点 `actions:f:1` | 正确 |
| prices | 21 个不同 symbol | `prices:f`、`TOO_MANY_SYMBOLS`、零可用行；锚点 `prices:f:1` | 正确 |
| intraday | 缺少 timestamp 列 | `intraday:f`、`MISSING_REQUIRED_COLUMN`、零可用行；锚点 `intraday:f:1` | 正确 |

另由 Q18 验证非法 UTF-8 的 prices 能使分配与 session 进入 I，并携带拒绝码。

当前实现的关键事实：

- `src/worker/audit.worker.ts:165–178` 为验证阶段的两种限额 issue 补入文件身份。
- `src/core/audit.ts:117–145` 将 unavailable 文件身份从普通解析错误集合排除。
- `src/core/evidence.ts:406–411` 将具备文件身份、没有行号的 issue 锚定在该文件表头。

未复现整文件不可用同时出现 `conclusions use only the rows that parsed successfully` 的原始问题。

验证段 `TOO_MANY_ROWS` 的补身份分支有代码覆盖；正常 Worker 管线由解析器预先拦截同一行数限额，因此此次实际触达的验证段限额为 `TOO_MANY_SYMBOLS`。

### 3.4 rowCount 对账

依据 `docs/DATA_DICTIONARY.md:277`，使用以下对账式：

```text
rowCount = parsed + dropped + encountered-but-unprocessed
```

| 场景 | 实际结果 | 判定 |
|---|---|---|
| 正常文件，2 有效＋1 被删＋1 空白 | 3＝2＋1＋0 | 正确 |
| 末列未终止，另吞一行 | 两条独立 dropped，均进入遇到计数 | 正确 |
| prices 100,005 条 | 100,001＝0＋0＋100,001；消息含 counting stopped | 正确 |
| actions 10,004 条 | manifest 为 10,001；limitation 披露封顶 | 正确 |
| MULTI_LAYER_HEADER，普通规模 | 数据行数 2，全部 unprocessed | 正确 |
| 表头引号吞并 `a`、`b` | `PARSE_UNTERMINATED_QUOTE`，rowCount 2 | 正确 |
| 普通结构拒绝 `bad` 表头＋两行 | `MISSING_SYMBOL`，rowCount 2 | 正确 |
| 25 MiB＋1 字节 | `FILE_TOO_LARGE`，0 | 正确 |
| 非法 UTF-8 `0xff` | `INVALID_UTF8`，0 | 正确 |
| 空文件 | `EMPTY_FILE`，0 | 正确 |
| MULTI_LAYER_HEADER 同时超限 | 10,005 条数据记录只报 10,001，无封顶说明 | **L-04** |

该问题不会直接改变业务检查四态，但会使 manifest 中的已遇记录规模缺少必要解释。

---

## 4. 新发现

### L-01　P1　窗口内被删拆股记录被误述为跳变当日的记录

**位置**

- `src/core/split-audit.ts:239–258`
- `src/core/split-audit.ts:803–827,835–844,868–870`
- `src/core/evidence.ts:123–124`

**规格依据**　PROJECT_BOOK §6.2、§6.5、§7.4，IMPLEMENTATION_PLAN §0，K-02 五档记录存在性契约。

**输入构造**

价格为 3 月 9 日 100、3 月 10 日 50，成交量相应翻倍。actions 为：

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
X,2026-03-09,stock_split,,-2,1
```

**本地复现**

用明确价格语义运行 Worker，取 X 在 `2026-03-10` 的 SPLIT finding。

实际结论为 S，counterEvidence 出现：

> A corporate action record declares a split at this date, but it was dropped during parsing or validation ...

同时引用 `INVALID_SPLIT_RATIO at row 2`。该行真实 ex_date 为 **3 月 9 日**。

**原因**

`affectingDroppedRows` 判断被删行是否在拆股窗口内。随后 `certainSplitDropped` 只检查 `certain`、可靠类型及拆股枚举，没有要求 `entry.exDate === current.date`。

因此，能够确定覆盖窗口的事实被用来证明具体日期存在记录。

**期望**

- 3 月 9 日的被删记录保留在窗口不完整证据中。
- 3 月 10 日的存在性按该日期可适用的记录独立计算。
- 当其他日期可明确排除时，不得将它们判为当日 dropped；若仅剩不确定归属行，应为 unknown。

**严重度理由**　业务状态仍是 S，但核心记录存在性证据错误，属于 P1。K-02 保留 PARTIALLY_FIXED。

---

### L-02　P1　现金类型可靠但归属不可靠的记录被用于证明特定日期现金身份

**位置**

- `src/core/distribution-audit.ts:380–388`
- `src/core/distribution-audit.ts:511–539`
- `src/core/distribution-audit.ts:739–750`
- `src/core/distribution-audit.ts:897–924`

**规格依据**　PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0，K-03 五档及逐字段可靠性契约。

**输入构造 A**

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
X,2026-03-10,mistyped,2,,
X,wrong,cash_dividend,2,,
```

第二条记录类型可靠、日期不可靠。第一条能够归属至 3 月 10 日，但类型未知。

**实际输出**

`DIST.ACTION_RECORD` 引用 a2、a3，并包含：

> Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation ...

实际没有一行能够同时证明 **3 月 10 日＋现金分配类型**。

**输入构造 B**

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
X,2026-03-10,cash_dividend,bad,,
X,wrong,cash_dividend,2,,
```

实际输出：

> Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records ...

引用同时包含日期未知的 a3。另一个 DROPPED_ACTION 证据项正确说明 a3 仅可能覆盖，两个证据项的确定性不一致。

**原因**

`reliableCashDropped` 只检查 `reliableActionType` 和现金枚举。`droppedAffecting` 是整个区间的集合，包含确定覆盖行及可能覆盖行。`actionRefs` 又直接使用该集合的全部引用。

**期望**

区分三类事实：

1. 确定归属本 symbol、本 exDate 的已知现金行。
2. 类型确为现金，但日期或 symbol 不确定的行。
3. 本组类型未知的行。

只有第一类能够证明本日现金记录存在。第二类应限定为可能适用，第三类不得断言现金身份。

实测金额未知标志、理论乘数及 I 状态均正确。

**严重度理由**　存在性证据作出输入无法支持的确定陈述，P1。K-03 保留 PARTIALLY_FIXED。

---

### L-03　P1　跨文件相同行号使混合覆盖措辞无法对应具体 RowRef

**位置**

- `src/core/types.ts:307–320`
- `src/core/split-audit.ts:263–278,397–415,919–928`

**规格依据**　PROJECT_BOOK §7.4，IMPLEMENTATION_PLAN §0，K-05 逐行确定性及 RowRef 契约。

**输入构造**

在两 symbol 的拆股基线中，使以下两行均为各自文件物理第 6 行。

```csv
X,2026-03-10,50,50,50,50,50,bad
```

```csv
,2026-03-10,stock_split,,2,1
```

prices 行确定覆盖 X 的窗口。actions 行 symbol 为空，只能判定可能覆盖。

**本地复现**

运行 Worker，读取 X 的 `SPLIT.DROPPED_ROWS`。

实际 explanation 为：

> 2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 6) ...

实际结构化引用完整：

```json
[
  {"file":"prices:p","row":6},
  {"file":"actions:a","row":6}
]
```

但证据正文两个集合都只写 `row 6`，读者无法由集合标记辨认哪条确定、哪条可能。

**原因**

`droppedCoverageText` 的 `rowList` 仅插值 `entry.row`，未保留 `entry.file`。

**期望**

混合集合至少在物理行号冲突时输出文件身份，例如：

```text
fall in the judged window (prices:p row 6)
may fall in the judged window (actions:a row 6; attribution unknown)
```

**严重度理由**　引用集合完整，但无法唯一核对确定性与证据行的对应关系，属于证明力缺口，P1。K-05 保留 PARTIALLY_FIXED。

---

### L-04　P2　表头拒绝与行数超限叠加时静默截断 manifest 计数

**位置**

- `src/io/csv.ts:461–473,476–490,494–506`
- `src/core/audit.ts:123–130`
- `docs/DATA_DICTIONARY.md:277`

**规格依据**　PROJECT_BOOK §7.4，K-07 已遇记录及封顶披露契约。

**输入构造**

actions 文件第一行为合法表头，第二行重复该表头，随后追加 10,004 条正常现金记录。

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
symbol,ex_date,action_type,cash_amount,split_num,split_den
X,2026-03-10,cash_dividend,2,,
```

最后一行重复至上述规模，共 10,005 条数据记录。

**实际输出**

| 字段 | 实际值 |
|---|---|
| 拒绝码 | MULTI_LAYER_HEADER |
| manifest.rowCount | 10001 |
| parsed / dropped | 0 / 0 |
| counting stopped | 未披露 |
| limitation 封顶说明 | 无 |

limitation 实际只说明 `actions:a` 因 `MULTI_LAYER_HEADER` 不可用。

**原因**

`countEncountered()` 无条件使用 `Math.min(..., schema.maxRows + 1)`，随后先处理 MULTI_LAYER_HEADER 并返回。limitations 仅在拒绝码为 TOO_MANY_ROWS 时披露封顶。

表头 tokenizer 错误路径也使用同类封顶逻辑。

**期望**

以下两种处理均可保持契约一致：

- 非限额原因整文件拒绝时保留完整已遇计数。
- 明确记录计数已截断的独立事实，对所有实际封顶路径披露上限及计数停止原因。

**严重度理由**　无错误业务状态，但规模与对账披露不完整，P2。K-07 保留 PARTIALLY_FIXED。

---

### L-05　P3　可选 actions 文件未提供时仍给出确定无记录措辞

**位置**

- `src/worker/audit.worker.ts:139–145,218–222`
- `src/core/split-audit.ts:823–827,855–879`
- `src/core/evidence.ts:123–130`
- `docs/DATA_DICTIONARY.md:131`

**规格依据**　PROJECT_BOOK §6.2、§7.4，K-02 对 absent 的定义。

**输入构造**

只上传正常跳变价格文件，不提供 actions 文件。

**实际输出**

Worker 生成空的 actions 解析结果，没有 unavailable 标志。X 拆股假设为 S，输出：

> No corporate action record declares a split at this date ...

缺失证据包含 `A corporate action record for the suspected split is missing.`

**期望**

将「未提供 actions 文件」和「提供了可用文件、经检查无适用记录」明确区分。可使用“未提供公司行动文件，无法核实该日期是否存在拆股记录”的措辞。

**严重度理由**　actions 本身是可选输入，当前业务结论保守。按本轮对 absent 的严格定义，这一措辞超出了输入能证明的范围。由于无法取得 PROJECT_BOOK 原文核验其对未提供文件的特殊约定，本项按 P3 保守记录，建议冻结前确认。

---

## 5. 回归抽查与 FIX4_REPORT 偏离评估

### 5.1 实际运行命令

全量单测：

```bash
node_modules/.bin/vitest run --no-cache --maxWorkers=2
```

实际结果：

```text
Test Files  36 passed (36)
Tests       357 passed (357)
Duration    18.02s
```

第一次在默认沙箱中运行时，23 项调用 Python oracle 的测试因 `spawnSync python3 EPERM` 失败。允许正常启动本地 Python 后复跑全部通过，未修改测试断言。

定向回归：

```bash
node_modules/.bin/vitest run --no-cache \
  tests/unit/repro-r4-{astra,coordinator}.test.ts \
  tests/unit/fix4-regressions.test.ts \
  --reporter=verbose
```

| 测试文件 | 结果 |
|---|---:|
| repro-r4-astra.test.ts | 12/12 |
| repro-r4-coordinator.test.ts | 28/28 |
| fix4-regressions.test.ts | 16/16 |
| 合计 | **56/56 PASS** |

定向运行耗时 2.29 秒。

### 5.2 AA-01–AA-08 精确状态集合

`tests/unit/audit.test.ts:75–126` 对每项 fixture 使用精确 multiset 比较，检查 finding 数量、类别、状态、引用、严重度和连续 ID，并单独断言 CONFIRMED 数量。

| Fixture | 预期发现集合 | 实际 | 错误 CONFIRMED |
|---|---|---|---:|
| AA-01 | SPLIT:C | 一致 | 0 |
| AA-02 | SPLIT:C | 一致 | 0 |
| AA-03 | SPLIT:S | 一致 | 0 |
| AA-04 | DISTRIBUTION:C | 一致 | 0 |
| AA-05 | DISTRIBUTION:I | 一致 | 0 |
| AA-06 | DISTRIBUTION:I | 一致 | 0 |
| AA-07 | SESSION:S | 一致 | 0 |
| AA-08 | SESSION:I | 一致 | 0 |

精确集合检查仍能阻止额外错误 finding 被存在性断言掩盖。

### 5.3 FIX4_REPORT §4 断言改写

| 改写 | 当前测试位置 | 复审判断 |
|---|---|---|
| F:80 | `fix3-regressions.test.ts:80` | 合理。3/9 字段无法证明首行前缀归属，检查全不可靠及吞行 |
| Q6 | `repro-r4-coordinator.test.ts:181–203` | **明确增强**。精确等于单个 I，另检查拆股证据 a3 |
| Q10 | 同文件 `:253–278` | 合理。3/8 首行可靠性按新对齐契约失效，保留物理行与计数验证 |
| Q11 | 同文件 `:279–302` | 合理。精确要求 X/Y/Z 均 I，并检查 may-fall |
| Q13 | 同文件 `:315–350` | **增强**。检查解析层标志、X I、无猜测 Y、无 C、两条物理 RowRef |
| Q25 | 同文件 `:544–569` | 新契约下合理。断言封顶值、空 parsed/dropped、拒绝码和 counting stopped |

没有发现以上改写将确定状态断言弱化成宽泛通过条件。

Q25 中 `encounteredUnprocessed` 通过差值定义，单独对该差值的断言存在一定重复性，但前置的精确行数、拒绝状态和空集合断言具备实际证明力。其遗漏是 L-04 的拒绝原因交叉组合。

### 5.4 fix4-regressions 16 项证明力

| 测试组 | 位置 | 数量 | 结论 |
|---|---|---:|---|
| 末列引号对齐 | F4:57、72、86 | 3 | 有正反例及实际作用域状态，证明力强 |
| K-02 正向档位 | F4:116、129、140 | 3 | 检查被删、未知、确无记录措辞；未覆盖窗口内其他日期 |
| K-03 金额未知 | F4:149、164 | 2 | 检查现金身份和未知金额；缺跨归属混合 |
| K-05 混合措辞 | F4:184、220 | 2 | 检查两种措辞；缺跨文件行号冲突 |
| K-06 mistyped | F4:246 | 1 | 检查拆股、分配两个业务结果 |
| K-04 limitations | F4:270、291、305 | 3 | 检查限额、验证段文件身份、普通错误隔离 |
| K-07 表头计数 | F4:322、334 | 2 | 直接检查遇到计数；缺表头拒绝叠加超限 |

整体属于规格属性测试，具备阻止原始缺陷回归的价值。新增反例主要位于多个已分别验证的条件同时出现时。

### 5.5 FIX4_REPORT §5 五项偏离

| 偏离 | 判断 | 依据 |
|---|---|---|
| ① Q11/Q13 同根因改写 | **接受** | 与 F:80、Q10 使用相同对齐契约，且补充精确状态和 RowRef |
| ② 五档分散承载 | **有条件接受** | usable 有记录路径与 unavailable limitations 的分工合理。档位判定仍需修复 L-01、L-02、L-05 |
| ③ 统一已遇计数 | **部分接受** | 普通拒绝和预 tokenize 路径正确；叠加限额时存在 L-04 |
| ④ 单一确定性集合保留原措辞 | **接受该设计** | 单一集合由结构化 RowRef 共同支撑；混合集合仍需解决 L-03 |
| ⑤ e2e 证据噪声隔离 | **接受** | 检查相关提交文件差异，未发现门禁截图、T012 性能日志被混入此次实现变更 |

### 5.6 确定性序列化

| 属性 | 代码与测试证据 | 结果 |
|---|---|---|
| 固定 createdAt 两次运行字节一致 | `tests/unit/audit.test.ts:198–202` | PASS |
| createdAt 单独改变 | 同文件 `:204–214` | PASS |
| finding 排序 | `src/core/audit.ts:56–72,200–201`；`tests/unit/export.test.ts:154` | PASS |
| 连续 ID | `src/core/audit.ts:72,200–201`；`tests/unit/audit.test.ts:124–126` | PASS |
| manifest 排序 | `src/core/audit.ts:153–156,207` | 实现保留 |
| JSON 键序 | `src/io/export.ts:80–84`；`tests/unit/export.test.ts:82–112,140` | PASS |

manifest 按角色再按文件名排序的代码仍存在。当前所查测试对 manifest 内容、身份解析及固定输出有覆盖，未确认存在独立的多文件任意排列穷举测试，因此不把这一项描述成穷举证明。

### 5.7 性能门禁

此次核查性能门禁源码与已提交测量记录，**未重新执行浏览器性能测试**。

`tests/privacy/perf.spec.ts:57–75,84–96,99–125` 保留：

- 每次测量前确认映射及运行准备状态。
- 每次运行检查错误框为空。
- 精确检查目标角色的 manifest 行数。
- 250k 场景检查存在 SPLIT finding。
- 三次运行取最小值，逐次记录耗时与系统负载。
- 50k 限额 5,000 ms，250k 限额 8,000 ms。

`evidence/test_logs/T012-perf.txt` 中的已提交数据为：

| 场景 | 三次 attempts，ms | min，ms | 限额，ms | 结果 |
|---|---|---:|---:|---|
| 50k daily | 864、837、864 | 837 | 5000 | PASS |
| 250k intraday | 2938、4075、3901 | 2938 | 8000 | PASS |

**R-25 证明力判断**：加强面仍保留。`scripts/gen-perf-data.mjs:38–40` 将植入拆股设置在 250k 对应的日线输入中；50k 场景仅要求精确行数。250k 门禁检查 SPLIT 类别存在，没有进一步锁定植入日期、symbol 和状态，因此能证明业务检查确实产生拆股发现，对植入事件身份的证明仍有限。未发现本轮放宽限额或移除已有断言。

---

## 6. 已查无发现项

以下路径可作为下一轮保留的回归基线。

1. **计数不等时的归属失效**：普通缺列、多列、早引号、额外列叠加未终止引号。
2. **末列未终止的精确作用域**：可靠前缀保留，其他 symbol 及完整窗口外记录不被误降级。
3. **吞行与首行叠加**：每条物理行单独引用，首行局部作用域不会覆盖吞行的全局保守传播。
4. **tokenizer 文法**：字段中间字面引号、转义双引号、多个字段错误、CRLF 物理行追踪。
5. **日期与枚举校验**：非法日历日期、`mistyped`、畸形恢复类型均不能作为可靠类型或日期使用。
6. **验证删除身份**：解析成功后因数值域删除的拆股记录保留正确归属。
7. **只降不升**：拆股 C→I、F→S，分配 F→S，未观察到输入不完整导致升级。
8. **五档典型样本**：可用、当日被删、整文件不可用、合法空文件、归属未知。
9. **金额未知呈现**：未知类型单行及同日已知现金与未知类型混合时，金额不冒充可用零值。
10. **三角色整文件拒绝身份**：独立 limitations、拒绝码、文件级 finding 锚点。
11. **常规 rowCount**：正常文件、直接超限、普通表头拒绝、表头吞行、预 tokenize 拒绝。
12. **AA 精确集合、序列化稳定性、迁移回归及门禁阈值**：未发现相对 fix-4 的退化。

---

## 7. 总评与修复优先级

### 7.1 严重度对账

| 严重度 | ID | 数量 |
|---|---|---:|
| P0 | 无 | **0** |
| P1 | L-01、L-02、L-03 | **3** |
| P2 | L-04 | **1** |
| P3 | L-05 | **1** |
| 合计 | L-01–L-05 | **5** |

### 7.2 建议 fix-5 顺序

| 顺序 | 修复项 | 验收条件 |
|---|---|---|
| 1 | L-01 拆股记录存在性 | 窗口影响集合与事件日期存在性集合分别计算；其他日期不能证明当日记录 |
| 2 | L-02 合成分配组 | 确认现金身份同时要求可靠类型及确定的本组归属；各证据引用与措辞一致 |
| 3 | L-03 混合覆盖 | 同号跨文件输入能由措辞唯一对应结构化 RowRef |
| 4 | L-04 已遇计数 | MULTI_LAYER_HEADER、表头 tokenizer 错误与超限交叉时，完整计数或明确披露封顶 |
| 5 | L-05 可选文件 | 明确未提供 actions 的存在性语义，并加入独立于合法空文件的回归 |

建议保留现有 357 项单测，新增上述交叉条件的正反例，尤其不要通过放宽现有五档措辞断言来消除失败。

**最终裁定：NO-GO。** 本轮未复现 R4 的 P0 对齐错误，结论方向已明显收敛。但三项 P1 仍影响审计报告对记录存在性及逐行证据的证明能力，尚不满足 P0/P1 均为零的冻结条件。
