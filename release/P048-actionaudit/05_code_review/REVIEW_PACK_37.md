## evidence/review/astra_output_round5.txt (part 3/3)
SHA-256: 88a8c774bdc3e9ed830f56f6dbbb5606272b05510b1384ed266bd0ef56ec596e
Bytes: 271851
Lines: 4578
Part: 3/3, lines 3278-4578

````text
3278| | R-05 | **FIXED** | `src/core/distribution-audit.ts:869–880,897–953` | A:111 C；Q7–Q9、Q23、Q26。验证区间内外、跨 symbol 和降级方向 | 原始错位现金行排除目标 symbol 的问题关闭；L-02 属于存在性证据问题 |
3279| | N-02 | **FIXED** | `src/io/csv.ts:569–621`；`src/worker/audit.worker.ts:48–73` | F3:54、67；Q1、Q2、Q6；A:268。字段可靠性与实际结论均有验证 | symbol、日期、类型独立判定，计数不可证时统一失效 |
3280| | N-11 | **FIXED** | `src/io/csv.ts:185–226,259–276,632–645` | F3:80；Q10、Q12、Q13；A:163 F。检查物理行、吞行和首行可靠性 | 首行不再因未终止而豁免计数证明，被吞行单独传播 |
3281| 
3282| **裁定汇总**：FIXED 8，PARTIALLY_FIXED 4，NOT_FIXED 0。残余按下面 L 项计数，不重复累计严重度。
3283| 
3284| ---
3285| 
3286| ## 2. 对齐可证性矩阵抽查
3287| 
3288| ### 2.1 测试构造与实际路径
3289| 
3290| 独立测试采用以下基础输入，X、Y 各有相同的两日价格及 2:1 拆股记录。
3291| 
3292| ```csv
3293| symbol,date,open,high,low,close,adj_close,volume
3294| X,2026-03-09,100,100,100,100,100,1
3295| Y,2026-03-09,100,100,100,100,100,1
3296| X,2026-03-10,50,50,50,50,50,2
3297| Y,2026-03-10,50,50,50,50,50,2
3298| ```
3299| 
3300| 配置采用 F4:16–22 的明确价格、成交量和 Adj Close 语义。CONFIRMED 对照改为除权前后价格与成交量均不变。
3301| 
3302| 为压缩矩阵，定义以下实际代码路径。
3303| 
3304| | 路径 | 文件与行号 |
3305| |---|---|
3306| | T | `src/io/csv.ts:185–226,246–276`，tokenizer 产生字段数、未终止下标及吞行 |
3307| | R | `src/io/csv.ts:569–621,632–659`，记录对齐及逐字段归属 |
3308| | S | `src/core/split-audit.ts:190–194,201–211,239–260,397–444`，有记录拆股 |
3309| | H | `src/core/split-audit.ts:803–879,917–953`，无可用记录拆股假设 |
3310| | D | `src/core/distribution-audit.ts:432–433,488–500,869–953`，分配 |
3311| | I | `src/core/session-audit.ts:274–281,350–370,548–580`，session |
3312| | W | `src/core/types.ts:295–320`，确定与可能覆盖措辞 |
3313| 
3314| 状态简称为 C＝CONSISTENT、I＝INDETERMINATE、S＝SUSPECTED_ANOMALY、F＝CONFIRMED_INCONSISTENCY。
3315| 
3316| 证据列中的 `p6` 表示 `{file:"prices:p",row:6}`，`a2`、`i4` 同理。`确定` 表示 falls，`可能` 表示 may-fall / attribution unknown。每行的判定同时涵盖归属、状态方向、措辞及引用。
3317| 
3318| ### 2.2 实测矩阵
3319| 
3320| 下表日期简写 `d` 为 `2026-03-10`，`t` 为 `2026-03-10T10:00:00Z`。
3321| 
3322| | # | 组合及关键输入 | 预期 | 实际路径及观察 | 判定 |
3323| |---|---|---|---|---|
3324| | 01 | 价格 8/8，末列未终止 `X,d,50,50,50,50,50,"2` | X C→I，Y C | T→R→S→W；X I、Y C；X 确定 p6，Y 无引用 | 正确 |
3325| | 02 | 价格 9/8，无引号 `X,d,50,50,50,50,50,2,3` | X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
3326| | 03 | 价格 3/8，早引号 `X,d,"a` | 前缀不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
3327| | 04 | 价格 9/8，前置额外列 `Y,X,d,50,50,50,50,50,"2` | 全字段不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
3328| | 05 | 价格 1/8，首列未终止 `"X,d,50,50,50,50,50,` | 全字段不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
3329| | 06 | 价格 8/8 末列引号，另吞 `Z,bad` | X 受两行影响，Y 只受吞行影响 | T→R→S→W；X I，确定 p6＋可能 p7；Y I，仅可能 p7 | 正确 |
3330| | 07 | 价格 8/8，字段中间引号 `X,d,50,50,50,50,50,a"b` | 引号是普通字符，数值失败，X I、Y C | T→R→S；X 确定 p6，Y 无引用 | 正确 |
3331| | 08 | 价格 8/8，末列转义双引号 `X,d,50,50,50,50,50,"a""b` | 前缀可靠，X I、Y C | T→R→S；X 确定 p6，Y 无引用 | 正确 |
3332| | 09 | 价格 3/8，无引号 `X,d,3` | 计数不符，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
3333| | 10 | actions 6/6，末列未终止 `X,d,stock_split,,2,"1`，无其他 action | X dropped、Y absent，均 S | T→R→H；X 确定 a2，Y 无该引用 | 正确 |
3334| | 11 | actions 3/6，类型列未终止 `X,d,"bad` | X/Y 均 unknown，维持 S | T→R→H；双方 S，均可能 a2 | 正确 |
3335| | 12 | intraday 9/9，末列引号 `X,d,t,regular,50,50,50,50,"2` | X C→I，Y C | T→R→I；X 确定 i4，Y 无引用 | 正确 |
3336| | 13 | intraday 3/9，早引号 `X,d,"a` | X/Y C→I | T→R→I；双方 I，均可能 i4 | 正确 |
3337| | 14 | intraday 10/9，额外列 `Y,X,d,t,regular,50,50,50,50,"2` | X/Y C→I | T→R→I；双方 I，均可能 i4 | 正确 |
3338| | 15 | intraday 9/9 末列引号并吞 `Z,bad` | X 受两行影响，Y 只受吞行影响 | T→R→I→W；X 确定 i4＋可能 i5；Y 仅可能 i5 | 正确 |
3339| | 16 | 价格 8/8，末列引号，原始结论 F | X F→S，Y F | T→R→S；X S，确定 p6；Y 保持 F | 正确 |
3340| | 17 | 分配 7/6，额外列 `Y,X,d,cash_dividend,2,,"2` | X/Y C→I | T→R→D；双方 I，均可能 a4 | 正确 |
3341| | 18 | 价格 8/8，完整五日窗口外 `X,2026-02-01,50,50,50,50,50,"2` | X/Y 保持 C | T→R→S；双方 C，均无该行引用 | 正确 |
3342| | 19 | 价格 3/8，第三列开始吞入多个逗号 `X,d,"2,3,4,5,6,7,8` | 逗号不增加字段数，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
3343| | 20 | 有可用拆股，另追加 `X,d,stock_split,,2,"1` | X C→I，其他 symbol 不受追加行影响 | T→R→S；X I，确定 a3；Y 无 a3 引用 | 正确 |
3344| 
3345| 另外，A:102–109 的 B 变体实测 X/Y 同时 F→S；Q23:620–643 验证了分配因被删价格行 F→S。未发现降级反向升级。
3346| 
3347| ### 2.3 不可构造组合及 tokenizer 文法
3348| 
3349| 有一个维度需要区分物理 CSV 文本和实际 tokenizer 输出。
3350| 
3351| **首列开启且一直未终止的引号，不可能产生 `fieldCount > header.length`。** `src/io/csv.ts:185–226` 会将后续逗号全部解释为该引号字段的内容，实际 `fieldCount` 为 1。同理，未终止引号之后不存在同一逻辑记录的独立字段。
3352| 
3353| 对于文本上看似中间列、但前面已有足够多额外列的未终止引号，A 的 A–E 变体验证了计数超出时前缀失效。不能将引号内部的逗号当作已解析字段来声称覆盖了另一种 `fieldCount` 组合。
3354| 
3355| 独立提取当前 tokenizer 函数进行取值检查，结果如下。下标从零开始。
3356| 
3357| | 输入特征 | fieldCount | unterminatedFieldIndex | 其他结果 |
3358| |---|---:|---:|---|
3359| | 末列 `a"b` | 8 | undefined | 无 tokenizer 错误，后续数值验证失败 |
3360| | 末列 `"a""b` | 8 | 7 | 未终止，转义双引号未误判为结束 |
3361| | `"X"z,2026-03-10,"a""b` | 3 | 2 | 错误字段下标 `[0,2]` |
3362| | `"X,3,4,5` | 1 | 0 | 首列未终止 |
3363| | 末列 `"2` 后换行 `Z,bad` | 8 | 7 | `swallowedLines=[2]`，按独立输入的物理行计 |
3364| 
3365| 相关代码为 `src/io/csv.ts:143–153,185–226,229–259`。多候选情形中，早先可恢复的畸形字段错误与最后的未终止字段错误能够同时保留。
3366| 
3367| ### 2.4 验证段被删行
3368| 
3369| 检查结果正确。
3370| 
3371| - `src/io/csv.ts:643–659` 先排除 tokenizer 错误与 ragged，随后通过字段解析的记录才进入验证。
3372| - `src/worker/audit.worker.ts:48–73` 对验证阶段被删记录设置 `reliableSymbol=true`、`reliableDate=true`，以及 `reliableActionType=role==='actions'`。
3373| - `X,2026-03-10,stock_split,,-2,1` 实测产生 `INVALID_SPLIT_RATIO`，引用 `actions:a` 第 2 行；该行仍可以证明日期、symbol、拆股类型。
3374| - 对无 action_type 的 prices、intraday，第三标志为 false，符合字段适用性。
3375| 
3376| 未发现验证阶段绕过对齐证明的路径。
3377| 
3378| ---
3379| 
3380| ## 3. 五档证据抽查
3381| 
3382| ### 3.1 拆股假设
3383| 
3384| 使用上述 100→50、成交量 1→2 的跳变价格，分别改变 actions 输入。
3385| 
3386| | 档位 | 输入 | 实际观察 | 判定 |
3387| |---|---|---|---|
3388| | usable | `X,d,stock_split,,2,1` | 有记录路径，X 为 C；`SPLIT.ACTION_RECORD` 引用 a2，比例 2:1 | 正确 |
3389| | dropped | `X,d,stock_split,,-2,1` | X 为 S；`DROPPED_ACTION_RECORD` 包含 `INVALID_SPLIT_RATIO at row 2`；缺失证据为可用比例 | 正确 |
3390| | unavailable | actions 表头仅 `bad` | X 为 S；注明 `MISSING_SYMBOL`，无确定记录缺失陈述 | 正确 |
3391| | absent | 只有合法 actions 表头 | X 为 S；出现 `No corporate action record declares a split at this date` 和 `is missing` | 正确 |
3392| | unknown | `X,d,mistyped,2,,` | X 为 S；`RECORD_EXISTENCE_UNKNOWN` 明确存在性不可判断，引用 a2 | 正确 |
3393| 
3394| 代码依据为 `src/core/split-audit.ts:711,803–879,946–953` 及 `src/core/evidence.ts:114–134`。
3395| 
3396| 五个典型样本都通过。扩展检查发现两项边界问题。
3397| 
3398| 1. **窗口内其他日期的记录被当作当日记录**，见 L-01。
3399| 2. **未提供可选 actions 文件被等同于合法空文件**，见 L-05。
3400| 
3401| ### 3.2 合成分配组
3402| 
3403| 直接调用 `checkDistributionEvents` 检查内部 `amountsUnknown`、`interpretations`，同时核对 Worker 最终 finding。
3404| 
3405| | 场景 | 实际 amountsUnknown | 理论乘数 | 结论及证据 | 判定 |
3406| |---|---|---|---|---|
3407| | `mistyped,2,,` | true | 全 undefined | I；金额未知，无确定现金身份 | 正确 |
3408| | 畸形类型 `"mistyped"z,2,,` | true | 全 undefined | I；金额未知 | 正确 |
3409| | `cash_dividend,bad,,` | true | 全 undefined | I；保留现金身份，金额未知 | 正确 |
3410| | 同日可靠现金被删＋mistyped | true | 全 undefined | I；分别说明现金记录与未知类型 | 正确 |
3411| | 可用现金 2＋mistyped | false | 全 undefined | I；observed 仅列可用金额，注明 `usable records only` | 正确 |
3412| | 当日 mistyped＋日期不可靠的现金行 | true | 全 undefined | I；特定日期现金身份被过度断言 | **L-02** |
3413| | 当日现金被删＋日期不可靠现金行 | true | 全 undefined | I；后者被共同引用作确定日期记录 | **L-02** |
3414| 
3415| 关键调用链：
3416| 
3417| - `src/core/distribution-audit.ts:178–200` 决定理论乘数是否可计算。
3418| - `:432–433,488–490` 将被删记录纳入金额缺失判断。
3419| - `:511–545,811` 控制金额未知标志与 ACTION_RECORD 文案。
3420| - `src/core/evidence.ts:252–273` 控制 finding hypothesis。
3421| 
3422| 没有发现未知金额被最终报告呈现为已观测全零金额的反例。当前残余集中在现金身份与归属范围的证明。
3423| 
3424| ### 3.3 整文件 limitations
3425| 
3426| 三角色独立行为测试均获得以下形式的结果。
3427| 
3428| | 角色 | 构造 | 实际 limitation / 锚点 | 判定 |
3429| |---|---|---|---|
3430| | actions | 10,004 条数据，超过 10,000 | `actions:f`、`TOO_MANY_ROWS`、零可用行、依赖检查 indeterminate、封顶说明；锚点 `actions:f:1` | 正确 |
3431| | prices | 21 个不同 symbol | `prices:f`、`TOO_MANY_SYMBOLS`、零可用行；锚点 `prices:f:1` | 正确 |
3432| | intraday | 缺少 timestamp 列 | `intraday:f`、`MISSING_REQUIRED_COLUMN`、零可用行；锚点 `intraday:f:1` | 正确 |
3433| 
3434| 另由 Q18 验证非法 UTF-8 的 prices 能使分配与 session 进入 I，并携带拒绝码。
3435| 
3436| 当前实现的关键事实：
3437| 
3438| - `src/worker/audit.worker.ts:165–178` 为验证阶段的两种限额 issue 补入文件身份。
3439| - `src/core/audit.ts:117–145` 将 unavailable 文件身份从普通解析错误集合排除。
3440| - `src/core/evidence.ts:406–411` 将具备文件身份、没有行号的 issue 锚定在该文件表头。
3441| 
3442| 未复现整文件不可用同时出现 `conclusions use only the rows that parsed successfully` 的原始问题。
3443| 
3444| 验证段 `TOO_MANY_ROWS` 的补身份分支有代码覆盖；正常 Worker 管线由解析器预先拦截同一行数限额，因此此次实际触达的验证段限额为 `TOO_MANY_SYMBOLS`。
3445| 
3446| ### 3.4 rowCount 对账
3447| 
3448| 依据 `docs/DATA_DICTIONARY.md:277`，使用以下对账式：
3449| 
3450| ```text
3451| rowCount = parsed + dropped + encountered-but-unprocessed
3452| ```
3453| 
3454| | 场景 | 实际结果 | 判定 |
3455| |---|---|---|
3456| | 正常文件，2 有效＋1 被删＋1 空白 | 3＝2＋1＋0 | 正确 |
3457| | 末列未终止，另吞一行 | 两条独立 dropped，均进入遇到计数 | 正确 |
3458| | prices 100,005 条 | 100,001＝0＋0＋100,001；消息含 counting stopped | 正确 |
3459| | actions 10,004 条 | manifest 为 10,001；limitation 披露封顶 | 正确 |
3460| | MULTI_LAYER_HEADER，普通规模 | 数据行数 2，全部 unprocessed | 正确 |
3461| | 表头引号吞并 `a`、`b` | `PARSE_UNTERMINATED_QUOTE`，rowCount 2 | 正确 |
3462| | 普通结构拒绝 `bad` 表头＋两行 | `MISSING_SYMBOL`，rowCount 2 | 正确 |
3463| | 25 MiB＋1 字节 | `FILE_TOO_LARGE`，0 | 正确 |
3464| | 非法 UTF-8 `0xff` | `INVALID_UTF8`，0 | 正确 |
3465| | 空文件 | `EMPTY_FILE`，0 | 正确 |
3466| | MULTI_LAYER_HEADER 同时超限 | 10,005 条数据记录只报 10,001，无封顶说明 | **L-04** |
3467| 
3468| 该问题不会直接改变业务检查四态，但会使 manifest 中的已遇记录规模缺少必要解释。
3469| 
3470| ---
3471| 
3472| ## 4. 新发现
3473| 
3474| ### L-01　P1　窗口内被删拆股记录被误述为跳变当日的记录
3475| 
3476| **位置**
3477| 
3478| - `src/core/split-audit.ts:239–258`
3479| - `src/core/split-audit.ts:803–827,835–844,868–870`
3480| - `src/core/evidence.ts:123–124`
3481| 
3482| **规格依据**　PROJECT_BOOK §6.2、§6.5、§7.4，IMPLEMENTATION_PLAN §0，K-02 五档记录存在性契约。
3483| 
3484| **输入构造**
3485| 
3486| 价格为 3 月 9 日 100、3 月 10 日 50，成交量相应翻倍。actions 为：
3487| 
3488| ```csv
3489| symbol,ex_date,action_type,cash_amount,split_num,split_den
3490| X,2026-03-09,stock_split,,-2,1
3491| ```
3492| 
3493| **本地复现**
3494| 
3495| 用明确价格语义运行 Worker，取 X 在 `2026-03-10` 的 SPLIT finding。
3496| 
3497| 实际结论为 S，counterEvidence 出现：
3498| 
3499| > A corporate action record declares a split at this date, but it was dropped during parsing or validation ...
3500| 
3501| 同时引用 `INVALID_SPLIT_RATIO at row 2`。该行真实 ex_date 为 **3 月 9 日**。
3502| 
3503| **原因**
3504| 
3505| `affectingDroppedRows` 判断被删行是否在拆股窗口内。随后 `certainSplitDropped` 只检查 `certain`、可靠类型及拆股枚举，没有要求 `entry.exDate === current.date`。
3506| 
3507| 因此，能够确定覆盖窗口的事实被用来证明具体日期存在记录。
3508| 
3509| **期望**
3510| 
3511| - 3 月 9 日的被删记录保留在窗口不完整证据中。
3512| - 3 月 10 日的存在性按该日期可适用的记录独立计算。
3513| - 当其他日期可明确排除时，不得将它们判为当日 dropped；若仅剩不确定归属行，应为 unknown。
3514| 
3515| **严重度理由**　业务状态仍是 S，但核心记录存在性证据错误，属于 P1。K-02 保留 PARTIALLY_FIXED。
3516| 
3517| ---
3518| 
3519| ### L-02　P1　现金类型可靠但归属不可靠的记录被用于证明特定日期现金身份
3520| 
3521| **位置**
3522| 
3523| - `src/core/distribution-audit.ts:380–388`
3524| - `src/core/distribution-audit.ts:511–539`
3525| - `src/core/distribution-audit.ts:739–750`
3526| - `src/core/distribution-audit.ts:897–924`
3527| 
3528| **规格依据**　PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0，K-03 五档及逐字段可靠性契约。
3529| 
3530| **输入构造 A**
3531| 
3532| ```csv
3533| symbol,ex_date,action_type,cash_amount,split_num,split_den
3534| X,2026-03-10,mistyped,2,,
3535| X,wrong,cash_dividend,2,,
3536| ```
3537| 
3538| 第二条记录类型可靠、日期不可靠。第一条能够归属至 3 月 10 日，但类型未知。
3539| 
3540| **实际输出**
3541| 
3542| `DIST.ACTION_RECORD` 引用 a2、a3，并包含：
3543| 
3544| > Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation ...
3545| 
3546| 实际没有一行能够同时证明 **3 月 10 日＋现金分配类型**。
3547| 
3548| **输入构造 B**
3549| 
3550| ```csv
3551| symbol,ex_date,action_type,cash_amount,split_num,split_den
3552| X,2026-03-10,cash_dividend,bad,,
3553| X,wrong,cash_dividend,2,,
3554| ```
3555| 
3556| 实际输出：
3557| 
3558| > Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records ...
3559| 
3560| 引用同时包含日期未知的 a3。另一个 DROPPED_ACTION 证据项正确说明 a3 仅可能覆盖，两个证据项的确定性不一致。
3561| 
3562| **原因**
3563| 
3564| `reliableCashDropped` 只检查 `reliableActionType` 和现金枚举。`droppedAffecting` 是整个区间的集合，包含确定覆盖行及可能覆盖行。`actionRefs` 又直接使用该集合的全部引用。
3565| 
3566| **期望**
3567| 
3568| 区分三类事实：
3569| 
3570| 1. 确定归属本 symbol、本 exDate 的已知现金行。
3571| 2. 类型确为现金，但日期或 symbol 不确定的行。
3572| 3. 本组类型未知的行。
3573| 
3574| 只有第一类能够证明本日现金记录存在。第二类应限定为可能适用，第三类不得断言现金身份。
3575| 
3576| 实测金额未知标志、理论乘数及 I 状态均正确。
3577| 
3578| **严重度理由**　存在性证据作出输入无法支持的确定陈述，P1。K-03 保留 PARTIALLY_FIXED。
3579| 
3580| ---
3581| 
3582| ### L-03　P1　跨文件相同行号使混合覆盖措辞无法对应具体 RowRef
3583| 
3584| **位置**
3585| 
3586| - `src/core/types.ts:307–320`
3587| - `src/core/split-audit.ts:263–278,397–415,919–928`
3588| 
3589| **规格依据**　PROJECT_BOOK §7.4，IMPLEMENTATION_PLAN §0，K-05 逐行确定性及 RowRef 契约。
3590| 
3591| **输入构造**
3592| 
3593| 在两 symbol 的拆股基线中，使以下两行均为各自文件物理第 6 行。
3594| 
3595| ```csv
3596| X,2026-03-10,50,50,50,50,50,bad
3597| ```
3598| 
3599| ```csv
3600| ,2026-03-10,stock_split,,2,1
3601| ```
3602| 
3603| prices 行确定覆盖 X 的窗口。actions 行 symbol 为空，只能判定可能覆盖。
3604| 
3605| **本地复现**
3606| 
3607| 运行 Worker，读取 X 的 `SPLIT.DROPPED_ROWS`。
3608| 
3609| 实际 explanation 为：
3610| 
3611| > 2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 6) ...
3612| 
3613| 实际结构化引用完整：
3614| 
3615| ```json
3616| [
3617|   {"file":"prices:p","row":6},
3618|   {"file":"actions:a","row":6}
3619| ]
3620| ```
3621| 
3622| 但证据正文两个集合都只写 `row 6`，读者无法由集合标记辨认哪条确定、哪条可能。
3623| 
3624| **原因**
3625| 
3626| `droppedCoverageText` 的 `rowList` 仅插值 `entry.row`，未保留 `entry.file`。
3627| 
3628| **期望**
3629| 
3630| 混合集合至少在物理行号冲突时输出文件身份，例如：
3631| 
3632| ```text
3633| fall in the judged window (prices:p row 6)
3634| may fall in the judged window (actions:a row 6; attribution unknown)
3635| ```
3636| 
3637| **严重度理由**　引用集合完整，但无法唯一核对确定性与证据行的对应关系，属于证明力缺口，P1。K-05 保留 PARTIALLY_FIXED。
3638| 
3639| ---
3640| 
3641| ### L-04　P2　表头拒绝与行数超限叠加时静默截断 manifest 计数
3642| 
3643| **位置**
3644| 
3645| - `src/io/csv.ts:461–473,476–490,494–506`
3646| - `src/core/audit.ts:123–130`
3647| - `docs/DATA_DICTIONARY.md:277`
3648| 
3649| **规格依据**　PROJECT_BOOK §7.4，K-07 已遇记录及封顶披露契约。
3650| 
3651| **输入构造**
3652| 
3653| actions 文件第一行为合法表头，第二行重复该表头，随后追加 10,004 条正常现金记录。
3654| 
3655| ```csv
3656| symbol,ex_date,action_type,cash_amount,split_num,split_den
3657| symbol,ex_date,action_type,cash_amount,split_num,split_den
3658| X,2026-03-10,cash_dividend,2,,
3659| ```
3660| 
3661| 最后一行重复至上述规模，共 10,005 条数据记录。
3662| 
3663| **实际输出**
3664| 
3665| | 字段 | 实际值 |
3666| |---|---|
3667| | 拒绝码 | MULTI_LAYER_HEADER |
3668| | manifest.rowCount | 10001 |
3669| | parsed / dropped | 0 / 0 |
3670| | counting stopped | 未披露 |
3671| | limitation 封顶说明 | 无 |
3672| 
3673| limitation 实际只说明 `actions:a` 因 `MULTI_LAYER_HEADER` 不可用。
3674| 
3675| **原因**
3676| 
3677| `countEncountered()` 无条件使用 `Math.min(..., schema.maxRows + 1)`，随后先处理 MULTI_LAYER_HEADER 并返回。limitations 仅在拒绝码为 TOO_MANY_ROWS 时披露封顶。
3678| 
3679| 表头 tokenizer 错误路径也使用同类封顶逻辑。
3680| 
3681| **期望**
3682| 
3683| 以下两种处理均可保持契约一致：
3684| 
3685| - 非限额原因整文件拒绝时保留完整已遇计数。
3686| - 明确记录计数已截断的独立事实，对所有实际封顶路径披露上限及计数停止原因。
3687| 
3688| **严重度理由**　无错误业务状态，但规模与对账披露不完整，P2。K-07 保留 PARTIALLY_FIXED。
3689| 
3690| ---
3691| 
3692| ### L-05　P3　可选 actions 文件未提供时仍给出确定无记录措辞
3693| 
3694| **位置**
3695| 
3696| - `src/worker/audit.worker.ts:139–145,218–222`
3697| - `src/core/split-audit.ts:823–827,855–879`
3698| - `src/core/evidence.ts:123–130`
3699| - `docs/DATA_DICTIONARY.md:131`
3700| 
3701| **规格依据**　PROJECT_BOOK §6.2、§7.4，K-02 对 absent 的定义。
3702| 
3703| **输入构造**
3704| 
3705| 只上传正常跳变价格文件，不提供 actions 文件。
3706| 
3707| **实际输出**
3708| 
3709| Worker 生成空的 actions 解析结果，没有 unavailable 标志。X 拆股假设为 S，输出：
3710| 
3711| > No corporate action record declares a split at this date ...
3712| 
3713| 缺失证据包含 `A corporate action record for the suspected split is missing.`
3714| 
3715| **期望**
3716| 
3717| 将「未提供 actions 文件」和「提供了可用文件、经检查无适用记录」明确区分。可使用“未提供公司行动文件，无法核实该日期是否存在拆股记录”的措辞。
3718| 
3719| **严重度理由**　actions 本身是可选输入，当前业务结论保守。按本轮对 absent 的严格定义，这一措辞超出了输入能证明的范围。由于无法取得 PROJECT_BOOK 原文核验其对未提供文件的特殊约定，本项按 P3 保守记录，建议冻结前确认。
3720| 
3721| ---
3722| 
3723| ## 5. 回归抽查与 FIX4_REPORT 偏离评估
3724| 
3725| ### 5.1 实际运行命令
3726| 
3727| 全量单测：
3728| 
3729| ```bash
3730| node_modules/.bin/vitest run --no-cache --maxWorkers=2
3731| ```
3732| 
3733| 实际结果：
3734| 
3735| ```text
3736| Test Files  36 passed (36)
3737| Tests       357 passed (357)
3738| Duration    18.02s
3739| ```
3740| 
3741| 第一次在默认沙箱中运行时，23 项调用 Python oracle 的测试因 `spawnSync python3 EPERM` 失败。允许正常启动本地 Python 后复跑全部通过，未修改测试断言。
3742| 
3743| 定向回归：
3744| 
3745| ```bash
3746| node_modules/.bin/vitest run --no-cache \
3747|   tests/unit/repro-r4-{astra,coordinator}.test.ts \
3748|   tests/unit/fix4-regressions.test.ts \
3749|   --reporter=verbose
3750| ```
3751| 
3752| | 测试文件 | 结果 |
3753| |---|---:|
3754| | repro-r4-astra.test.ts | 12/12 |
3755| | repro-r4-coordinator.test.ts | 28/28 |
3756| | fix4-regressions.test.ts | 16/16 |
3757| | 合计 | **56/56 PASS** |
3758| 
3759| 定向运行耗时 2.29 秒。
3760| 
3761| ### 5.2 AA-01–AA-08 精确状态集合
3762| 
3763| `tests/unit/audit.test.ts:75–126` 对每项 fixture 使用精确 multiset 比较，检查 finding 数量、类别、状态、引用、严重度和连续 ID，并单独断言 CONFIRMED 数量。
3764| 
3765| | Fixture | 预期发现集合 | 实际 | 错误 CONFIRMED |
3766| |---|---|---|---:|
3767| | AA-01 | SPLIT:C | 一致 | 0 |
3768| | AA-02 | SPLIT:C | 一致 | 0 |
3769| | AA-03 | SPLIT:S | 一致 | 0 |
3770| | AA-04 | DISTRIBUTION:C | 一致 | 0 |
3771| | AA-05 | DISTRIBUTION:I | 一致 | 0 |
3772| | AA-06 | DISTRIBUTION:I | 一致 | 0 |
3773| | AA-07 | SESSION:S | 一致 | 0 |
3774| | AA-08 | SESSION:I | 一致 | 0 |
3775| 
3776| 精确集合检查仍能阻止额外错误 finding 被存在性断言掩盖。
3777| 
3778| ### 5.3 FIX4_REPORT §4 断言改写
3779| 
3780| | 改写 | 当前测试位置 | 复审判断 |
3781| |---|---|---|
3782| | F:80 | `fix3-regressions.test.ts:80` | 合理。3/9 字段无法证明首行前缀归属，检查全不可靠及吞行 |
3783| | Q6 | `repro-r4-coordinator.test.ts:181–203` | **明确增强**。精确等于单个 I，另检查拆股证据 a3 |
3784| | Q10 | 同文件 `:253–278` | 合理。3/8 首行可靠性按新对齐契约失效，保留物理行与计数验证 |
3785| | Q11 | 同文件 `:279–302` | 合理。精确要求 X/Y/Z 均 I，并检查 may-fall |
3786| | Q13 | 同文件 `:315–350` | **增强**。检查解析层标志、X I、无猜测 Y、无 C、两条物理 RowRef |
3787| | Q25 | 同文件 `:544–569` | 新契约下合理。断言封顶值、空 parsed/dropped、拒绝码和 counting stopped |
3788| 
3789| 没有发现以上改写将确定状态断言弱化成宽泛通过条件。
3790| 
3791| Q25 中 `encounteredUnprocessed` 通过差值定义，单独对该差值的断言存在一定重复性，但前置的精确行数、拒绝状态和空集合断言具备实际证明力。其遗漏是 L-04 的拒绝原因交叉组合。
3792| 
3793| ### 5.4 fix4-regressions 16 项证明力
3794| 
3795| | 测试组 | 位置 | 数量 | 结论 |
3796| |---|---|---:|---|
3797| | 末列引号对齐 | F4:57、72、86 | 3 | 有正反例及实际作用域状态，证明力强 |
3798| | K-02 正向档位 | F4:116、129、140 | 3 | 检查被删、未知、确无记录措辞；未覆盖窗口内其他日期 |
3799| | K-03 金额未知 | F4:149、164 | 2 | 检查现金身份和未知金额；缺跨归属混合 |
3800| | K-05 混合措辞 | F4:184、220 | 2 | 检查两种措辞；缺跨文件行号冲突 |
3801| | K-06 mistyped | F4:246 | 1 | 检查拆股、分配两个业务结果 |
3802| | K-04 limitations | F4:270、291、305 | 3 | 检查限额、验证段文件身份、普通错误隔离 |
3803| | K-07 表头计数 | F4:322、334 | 2 | 直接检查遇到计数；缺表头拒绝叠加超限 |
3804| 
3805| 整体属于规格属性测试，具备阻止原始缺陷回归的价值。新增反例主要位于多个已分别验证的条件同时出现时。
3806| 
3807| ### 5.5 FIX4_REPORT §5 五项偏离
3808| 
3809| | 偏离 | 判断 | 依据 |
3810| |---|---|---|
3811| | ① Q11/Q13 同根因改写 | **接受** | 与 F:80、Q10 使用相同对齐契约，且补充精确状态和 RowRef |
3812| | ② 五档分散承载 | **有条件接受** | usable 有记录路径与 unavailable limitations 的分工合理。档位判定仍需修复 L-01、L-02、L-05 |
3813| | ③ 统一已遇计数 | **部分接受** | 普通拒绝和预 tokenize 路径正确；叠加限额时存在 L-04 |
3814| | ④ 单一确定性集合保留原措辞 | **接受该设计** | 单一集合由结构化 RowRef 共同支撑；混合集合仍需解决 L-03 |
3815| | ⑤ e2e 证据噪声隔离 | **接受** | 检查相关提交文件差异，未发现门禁截图、T012 性能日志被混入此次实现变更 |
3816| 
3817| ### 5.6 确定性序列化
3818| 
3819| | 属性 | 代码与测试证据 | 结果 |
3820| |---|---|---|
3821| | 固定 createdAt 两次运行字节一致 | `tests/unit/audit.test.ts:198–202` | PASS |
3822| | createdAt 单独改变 | 同文件 `:204–214` | PASS |
3823| | finding 排序 | `src/core/audit.ts:56–72,200–201`；`tests/unit/export.test.ts:154` | PASS |
3824| | 连续 ID | `src/core/audit.ts:72,200–201`；`tests/unit/audit.test.ts:124–126` | PASS |
3825| | manifest 排序 | `src/core/audit.ts:153–156,207` | 实现保留 |
3826| | JSON 键序 | `src/io/export.ts:80–84`；`tests/unit/export.test.ts:82–112,140` | PASS |
3827| 
3828| manifest 按角色再按文件名排序的代码仍存在。当前所查测试对 manifest 内容、身份解析及固定输出有覆盖，未确认存在独立的多文件任意排列穷举测试，因此不把这一项描述成穷举证明。
3829| 
3830| ### 5.7 性能门禁
3831| 
3832| 此次核查性能门禁源码与已提交测量记录，**未重新执行浏览器性能测试**。
3833| 
3834| `tests/privacy/perf.spec.ts:57–75,84–96,99–125` 保留：
3835| 
3836| - 每次测量前确认映射及运行准备状态。
3837| - 每次运行检查错误框为空。
3838| - 精确检查目标角色的 manifest 行数。
3839| - 250k 场景检查存在 SPLIT finding。
3840| - 三次运行取最小值，逐次记录耗时与系统负载。
3841| - 50k 限额 5,000 ms，250k 限额 8,000 ms。
3842| 
3843| `evidence/test_logs/T012-perf.txt` 中的已提交数据为：
3844| 
3845| | 场景 | 三次 attempts，ms | min，ms | 限额，ms | 结果 |
3846| |---|---|---:|---:|---|
3847| | 50k daily | 864、837、864 | 837 | 5000 | PASS |
3848| | 250k intraday | 2938、4075、3901 | 2938 | 8000 | PASS |
3849| 
3850| **R-25 证明力判断**：加强面仍保留。`scripts/gen-perf-data.mjs:38–40` 将植入拆股设置在 250k 对应的日线输入中；50k 场景仅要求精确行数。250k 门禁检查 SPLIT 类别存在，没有进一步锁定植入日期、symbol 和状态，因此能证明业务检查确实产生拆股发现，对植入事件身份的证明仍有限。未发现本轮放宽限额或移除已有断言。
3851| 
3852| ---
3853| 
3854| ## 6. 已查无发现项
3855| 
3856| 以下路径可作为下一轮保留的回归基线。
3857| 
3858| 1. **计数不等时的归属失效**：普通缺列、多列、早引号、额外列叠加未终止引号。
3859| 2. **末列未终止的精确作用域**：可靠前缀保留，其他 symbol 及完整窗口外记录不被误降级。
3860| 3. **吞行与首行叠加**：每条物理行单独引用，首行局部作用域不会覆盖吞行的全局保守传播。
3861| 4. **tokenizer 文法**：字段中间字面引号、转义双引号、多个字段错误、CRLF 物理行追踪。
3862| 5. **日期与枚举校验**：非法日历日期、`mistyped`、畸形恢复类型均不能作为可靠类型或日期使用。
3863| 6. **验证删除身份**：解析成功后因数值域删除的拆股记录保留正确归属。
3864| 7. **只降不升**：拆股 C→I、F→S，分配 F→S，未观察到输入不完整导致升级。
3865| 8. **五档典型样本**：可用、当日被删、整文件不可用、合法空文件、归属未知。
3866| 9. **金额未知呈现**：未知类型单行及同日已知现金与未知类型混合时，金额不冒充可用零值。
3867| 10. **三角色整文件拒绝身份**：独立 limitations、拒绝码、文件级 finding 锚点。
3868| 11. **常规 rowCount**：正常文件、直接超限、普通表头拒绝、表头吞行、预 tokenize 拒绝。
3869| 12. **AA 精确集合、序列化稳定性、迁移回归及门禁阈值**：未发现相对 fix-4 的退化。
3870| 
3871| ---
3872| 
3873| ## 7. 总评与修复优先级
3874| 
3875| ### 7.1 严重度对账
3876| 
3877| | 严重度 | ID | 数量 |
3878| |---|---|---:|
3879| | P0 | 无 | **0** |
3880| | P1 | L-01、L-02、L-03 | **3** |
3881| | P2 | L-04 | **1** |
3882| | P3 | L-05 | **1** |
3883| | 合计 | L-01–L-05 | **5** |
3884| 
3885| ### 7.2 建议 fix-5 顺序
3886| 
3887| | 顺序 | 修复项 | 验收条件 |
3888| |---|---|---|
3889| | 1 | L-01 拆股记录存在性 | 窗口影响集合与事件日期存在性集合分别计算；其他日期不能证明当日记录 |
3890| | 2 | L-02 合成分配组 | 确认现金身份同时要求可靠类型及确定的本组归属；各证据引用与措辞一致 |
3891| | 3 | L-03 混合覆盖 | 同号跨文件输入能由措辞唯一对应结构化 RowRef |
3892| | 4 | L-04 已遇计数 | MULTI_LAYER_HEADER、表头 tokenizer 错误与超限交叉时，完整计数或明确披露封顶 |
3893| | 5 | L-05 可选文件 | 明确未提供 actions 的存在性语义，并加入独立于合法空文件的回归 |
3894| 
3895| 建议保留现有 357 项单测，新增上述交叉条件的正反例，尤其不要通过放宽现有五档措辞断言来消除失败。
3896| 
3897| **最终裁定：NO-GO。** 本轮未复现 R4 的 P0 对齐错误，结论方向已明显收敛。但三项 P1 仍影响审计报告对记录存在性及逐行证据的证明能力，尚不满足 P0/P1 均为零的冻结条件。
3898| tokens used
3899| 64,922
3900| # P048 ActionAudit — T013 Round 5 定向复审报告
3901| 
3902| **被审提交** `b2f0484`，分支 `p048-r5`  
3903| **复审结论** **NO-GO，暂不进入发布冻结。**
3904| 
3905| 本轮确认 K-01 的对齐可证性修复有效，R4 遗留的五条 PARTIALLY_FIXED 均可关闭。五档证据与逐行措辞仍存在直接反例，另有整文件拒绝计数的交叉遗漏。
3906| 
3907| | 指标 | 本轮结果 |
3908| |---|---:|
3909| | 逐条裁定 FIXED | 8 |
3910| | PARTIALLY_FIXED | 4 |
3911| | NOT_FIXED | 0 |
3912| | P0 | 0 |
3913| | P1 | 3 |
3914| | P2 | 1 |
3915| | P3 | 1 |
3916| | 全量单测 | 357/357 PASS |
3917| | repro-r4 迁移集 | 40/40 PASS |
3918| | fix4-regressions | 16/16 PASS |
3919| | AA-01–AA-08 错误 CONFIRMED | 0 |
3920| 
3921| **审查边界说明**
3922| 
3923| - 已核对当前 HEAD、R4 报告、FIX4_REPORT、BUILD_LOG 末两节、数据字典、当前实现及测试。仓库中未找到 `PROJECT_BOOK` 和 `IMPLEMENTATION_PLAN` 原文，因此下文规格章节引用沿用 R4 报告的章节映射及本次请求所述冻结契约，无法独立核验两份原文的完整上下文。
3924| - 仓库存在未跟踪的 Round 5 协调员探针及相关输出。我参考了其中的测试构造，并使用仓库外独立行为测试复核相关反例。没有把其已有运行结果当作本轮实测结果。
3925| - 未修改仓库源码、测试或规格。独立测试在 `/tmp` 中构造，通过当前源码的 `handleAuditRequest`、解析函数和分配检查函数运行。
3926| - 当前源码 `src/core/types.ts:4` 使用 `SUSPECTED_ANOMALY`。下文以 **S** 表示此状态，对应请求中的 SUSPECTED_INCONSISTENCY，避免混淆实际枚举值。
3927| 
3928| ---
3929| 
3930| ## 1. 逐条裁定表
3931| 
3932| 为便于定位，下表使用以下测试文件简称，均位于 `tests/unit/`。
3933| 
3934| | 简称 | 文件 |
3935| |---|---|
3936| | A | `repro-r4-astra.test.ts` |
3937| | Q | `repro-r4-coordinator.test.ts` |
3938| | F3 | `fix3-regressions.test.ts` |
3939| | F4 | `fix4-regressions.test.ts` |
3940| 
3941| ### 1.1 K-01–K-07
3942| 
3943| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
3944| |---|---|---|---|---|
3945| | K-01 | **FIXED** | `src/io/csv.ts:183–226,259–276,569–579,643–659` | A:83–177，A–F 六变体；F4:57、72、86，`an unterminated quote in the last column keeps prefix reliability` 等。强断言 | 字段数相等成为记录级前置条件，未终止字段位置成为字段级条件。正反例均通过 |
3946| | K-02 | **PARTIALLY_FIXED** | `src/core/split-audit.ts:803–827,835–879`；`src/core/evidence.ts:114–134` | A:178、194；F4:116、129、140；Q:412 Q17。覆盖正向措辞及否定断言，缺跨日期测试 | 五档基本实现，但窗口覆盖被用作事件当日记录存在性的证明；另有未提供 actions 文件的档位问题。见 L-01、L-05 |
3947| | K-03 | **PARTIALLY_FIXED** | `src/core/distribution-audit.ts:380–388,432–433,488–490,511–545,739–750,811`；`src/core/evidence.ts:269` | A:211；F4:149、164、246。检查未知金额和现金身份，缺归属不明现金混合反例 | 单行与同日混合正确；可靠现金类型、日期却不可靠的行仍可能被用来证明特定日期存在现金记录。见 L-02 |
3948| | K-04 | **FIXED** | `src/worker/audit.worker.ts:158–178,205–227`；`src/core/audit.ts:117–145`；`src/core/evidence.ts:396–411` | A:229；F4:270、291、305；Q17–Q19、Q24。检查文件身份、拒绝码、普通解析错误隔离 | 三角色文件整体拒绝均能生成独立 limitation，验证段限额问题具有正确文件锚点 |
3949| | K-05 | **PARTIALLY_FIXED** | `src/core/types.ts:295–320`；`src/core/split-audit.ts:273–278,401–415,919–928` | A:241；F4:184、220。明确检查混合措辞，但行号均可区分 | 同文件不同物理行正确；跨文件相同行号会丢失确定性与具体 RowRef 的对应关系。见 L-03 |
3950| | K-06 | **FIXED** | `src/io/csv.ts:598–621,802–806`；`src/core/split-audit.ts:247–258`；`src/core/distribution-audit.ts:869–880` | A:268 `enum-invalid action_type is not a reliable attribution field`；F4:246 `a mistyped action_type downgrades as unknown type, never as known cash` | 枚举成员资格已纳入可靠性判定，解析层和传播层均有行为断言 |
3951| | K-07 | **PARTIALLY_FIXED** | `src/io/csv.ts:444–506`；`src/core/audit.ts:123–130`；`src/worker/audit.worker.ts:182–195` | Q:544 Q25；F4:270、322、334。正常、普通表头拒绝及限额拒绝均有精确计数断言 | 表头拒绝和超限同现时，计数被静默截断，拒绝码与 limitations 未披露封顶。见 L-04 |
3952| 
3953| ### 1.2 R4 五条残余
3954| 
3955| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
3956| |---|---|---|---|---|
3957| | M-08 | **FIXED** | `src/io/csv.ts:569–579,643–651` | Q3、Q4；A:83–177 A–F；F4:72。验证缺列、多列及引号组合 | 普通 ragged 与未终止 ragged 采用统一计数条件 |
3958| | R-04 | **FIXED** | `src/io/csv.ts:643–645`；`src/core/session-audit.ts:274–281,548–580` | A:150 E；Q13、Q16、Q27；F4:220。状态、物理行和日期作用域均有覆盖 | 错位 intraday 行及被吞行能够到达已有 session，未复现误 CONSISTENT |
3959| | R-05 | **FIXED** | `src/core/distribution-audit.ts:869–880,897–953` | A:111 C；Q7–Q9、Q23、Q26。验证区间内外、跨 symbol 和降级方向 | 原始错位现金行排除目标 symbol 的问题关闭；L-02 属于存在性证据问题 |
3960| | N-02 | **FIXED** | `src/io/csv.ts:569–621`；`src/worker/audit.worker.ts:48–73` | F3:54、67；Q1、Q2、Q6；A:268。字段可靠性与实际结论均有验证 | symbol、日期、类型独立判定，计数不可证时统一失效 |
3961| | N-11 | **FIXED** | `src/io/csv.ts:185–226,259–276,632–645` | F3:80；Q10、Q12、Q13；A:163 F。检查物理行、吞行和首行可靠性 | 首行不再因未终止而豁免计数证明，被吞行单独传播 |
3962| 
3963| **裁定汇总**：FIXED 8，PARTIALLY_FIXED 4，NOT_FIXED 0。残余按下面 L 项计数，不重复累计严重度。
3964| 
3965| ---
3966| 
3967| ## 2. 对齐可证性矩阵抽查
3968| 
3969| ### 2.1 测试构造与实际路径
3970| 
3971| 独立测试采用以下基础输入，X、Y 各有相同的两日价格及 2:1 拆股记录。
3972| 
3973| ```csv
3974| symbol,date,open,high,low,close,adj_close,volume
3975| X,2026-03-09,100,100,100,100,100,1
3976| Y,2026-03-09,100,100,100,100,100,1
3977| X,2026-03-10,50,50,50,50,50,2
3978| Y,2026-03-10,50,50,50,50,50,2
3979| ```
3980| 
3981| 配置采用 F4:16–22 的明确价格、成交量和 Adj Close 语义。CONFIRMED 对照改为除权前后价格与成交量均不变。
3982| 
3983| 为压缩矩阵，定义以下实际代码路径。
3984| 
3985| | 路径 | 文件与行号 |
3986| |---|---|
3987| | T | `src/io/csv.ts:185–226,246–276`，tokenizer 产生字段数、未终止下标及吞行 |
3988| | R | `src/io/csv.ts:569–621,632–659`，记录对齐及逐字段归属 |
3989| | S | `src/core/split-audit.ts:190–194,201–211,239–260,397–444`，有记录拆股 |
3990| | H | `src/core/split-audit.ts:803–879,917–953`，无可用记录拆股假设 |
3991| | D | `src/core/distribution-audit.ts:432–433,488–500,869–953`，分配 |
3992| | I | `src/core/session-audit.ts:274–281,350–370,548–580`，session |
3993| | W | `src/core/types.ts:295–320`，确定与可能覆盖措辞 |
3994| 
3995| 状态简称为 C＝CONSISTENT、I＝INDETERMINATE、S＝SUSPECTED_ANOMALY、F＝CONFIRMED_INCONSISTENCY。
3996| 
3997| 证据列中的 `p6` 表示 `{file:"prices:p",row:6}`，`a2`、`i4` 同理。`确定` 表示 falls，`可能` 表示 may-fall / attribution unknown。每行的判定同时涵盖归属、状态方向、措辞及引用。
3998| 
3999| ### 2.2 实测矩阵
4000| 
4001| 下表日期简写 `d` 为 `2026-03-10`，`t` 为 `2026-03-10T10:00:00Z`。
4002| 
4003| | # | 组合及关键输入 | 预期 | 实际路径及观察 | 判定 |
4004| |---|---|---|---|---|
4005| | 01 | 价格 8/8，末列未终止 `X,d,50,50,50,50,50,"2` | X C→I，Y C | T→R→S→W；X I、Y C；X 确定 p6，Y 无引用 | 正确 |
4006| | 02 | 价格 9/8，无引号 `X,d,50,50,50,50,50,2,3` | X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
4007| | 03 | 价格 3/8，早引号 `X,d,"a` | 前缀不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
4008| | 04 | 价格 9/8，前置额外列 `Y,X,d,50,50,50,50,50,"2` | 全字段不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
4009| | 05 | 价格 1/8，首列未终止 `"X,d,50,50,50,50,50,` | 全字段不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
4010| | 06 | 价格 8/8 末列引号，另吞 `Z,bad` | X 受两行影响，Y 只受吞行影响 | T→R→S→W；X I，确定 p6＋可能 p7；Y I，仅可能 p7 | 正确 |
4011| | 07 | 价格 8/8，字段中间引号 `X,d,50,50,50,50,50,a"b` | 引号是普通字符，数值失败，X I、Y C | T→R→S；X 确定 p6，Y 无引用 | 正确 |
4012| | 08 | 价格 8/8，末列转义双引号 `X,d,50,50,50,50,50,"a""b` | 前缀可靠，X I、Y C | T→R→S；X 确定 p6，Y 无引用 | 正确 |
4013| | 09 | 价格 3/8，无引号 `X,d,3` | 计数不符，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
4014| | 10 | actions 6/6，末列未终止 `X,d,stock_split,,2,"1`，无其他 action | X dropped、Y absent，均 S | T→R→H；X 确定 a2，Y 无该引用 | 正确 |
4015| | 11 | actions 3/6，类型列未终止 `X,d,"bad` | X/Y 均 unknown，维持 S | T→R→H；双方 S，均可能 a2 | 正确 |
4016| | 12 | intraday 9/9，末列引号 `X,d,t,regular,50,50,50,50,"2` | X C→I，Y C | T→R→I；X 确定 i4，Y 无引用 | 正确 |
4017| | 13 | intraday 3/9，早引号 `X,d,"a` | X/Y C→I | T→R→I；双方 I，均可能 i4 | 正确 |
4018| | 14 | intraday 10/9，额外列 `Y,X,d,t,regular,50,50,50,50,"2` | X/Y C→I | T→R→I；双方 I，均可能 i4 | 正确 |
4019| | 15 | intraday 9/9 末列引号并吞 `Z,bad` | X 受两行影响，Y 只受吞行影响 | T→R→I→W；X 确定 i4＋可能 i5；Y 仅可能 i5 | 正确 |
4020| | 16 | 价格 8/8，末列引号，原始结论 F | X F→S，Y F | T→R→S；X S，确定 p6；Y 保持 F | 正确 |
4021| | 17 | 分配 7/6，额外列 `Y,X,d,cash_dividend,2,,"2` | X/Y C→I | T→R→D；双方 I，均可能 a4 | 正确 |
4022| | 18 | 价格 8/8，完整五日窗口外 `X,2026-02-01,50,50,50,50,50,"2` | X/Y 保持 C | T→R→S；双方 C，均无该行引用 | 正确 |
4023| | 19 | 价格 3/8，第三列开始吞入多个逗号 `X,d,"2,3,4,5,6,7,8` | 逗号不增加字段数，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
4024| | 20 | 有可用拆股，另追加 `X,d,stock_split,,2,"1` | X C→I，其他 symbol 不受追加行影响 | T→R→S；X I，确定 a3；Y 无 a3 引用 | 正确 |
4025| 
4026| 另外，A:102–109 的 B 变体实测 X/Y 同时 F→S；Q23:620–643 验证了分配因被删价格行 F→S。未发现降级反向升级。
4027| 
4028| ### 2.3 不可构造组合及 tokenizer 文法
4029| 
4030| 有一个维度需要区分物理 CSV 文本和实际 tokenizer 输出。
4031| 
4032| **首列开启且一直未终止的引号，不可能产生 `fieldCount > header.length`。** `src/io/csv.ts:185–226` 会将后续逗号全部解释为该引号字段的内容，实际 `fieldCount` 为 1。同理，未终止引号之后不存在同一逻辑记录的独立字段。
4033| 
4034| 对于文本上看似中间列、但前面已有足够多额外列的未终止引号，A 的 A–E 变体验证了计数超出时前缀失效。不能将引号内部的逗号当作已解析字段来声称覆盖了另一种 `fieldCount` 组合。
4035| 
4036| 独立提取当前 tokenizer 函数进行取值检查，结果如下。下标从零开始。
4037| 
4038| | 输入特征 | fieldCount | unterminatedFieldIndex | 其他结果 |
4039| |---|---:|---:|---|
4040| | 末列 `a"b` | 8 | undefined | 无 tokenizer 错误，后续数值验证失败 |
4041| | 末列 `"a""b` | 8 | 7 | 未终止，转义双引号未误判为结束 |
4042| | `"X"z,2026-03-10,"a""b` | 3 | 2 | 错误字段下标 `[0,2]` |
4043| | `"X,3,4,5` | 1 | 0 | 首列未终止 |
4044| | 末列 `"2` 后换行 `Z,bad` | 8 | 7 | `swallowedLines=[2]`，按独立输入的物理行计 |
4045| 
4046| 相关代码为 `src/io/csv.ts:143–153,185–226,229–259`。多候选情形中，早先可恢复的畸形字段错误与最后的未终止字段错误能够同时保留。
4047| 
4048| ### 2.4 验证段被删行
4049| 
4050| 检查结果正确。
4051| 
4052| - `src/io/csv.ts:643–659` 先排除 tokenizer 错误与 ragged，随后通过字段解析的记录才进入验证。
4053| - `src/worker/audit.worker.ts:48–73` 对验证阶段被删记录设置 `reliableSymbol=true`、`reliableDate=true`，以及 `reliableActionType=role==='actions'`。
4054| - `X,2026-03-10,stock_split,,-2,1` 实测产生 `INVALID_SPLIT_RATIO`，引用 `actions:a` 第 2 行；该行仍可以证明日期、symbol、拆股类型。
4055| - 对无 action_type 的 prices、intraday，第三标志为 false，符合字段适用性。
4056| 
4057| 未发现验证阶段绕过对齐证明的路径。
4058| 
4059| ---
4060| 
4061| ## 3. 五档证据抽查
4062| 
4063| ### 3.1 拆股假设
4064| 
4065| 使用上述 100→50、成交量 1→2 的跳变价格，分别改变 actions 输入。
4066| 
4067| | 档位 | 输入 | 实际观察 | 判定 |
4068| |---|---|---|---|
4069| | usable | `X,d,stock_split,,2,1` | 有记录路径，X 为 C；`SPLIT.ACTION_RECORD` 引用 a2，比例 2:1 | 正确 |
4070| | dropped | `X,d,stock_split,,-2,1` | X 为 S；`DROPPED_ACTION_RECORD` 包含 `INVALID_SPLIT_RATIO at row 2`；缺失证据为可用比例 | 正确 |
4071| | unavailable | actions 表头仅 `bad` | X 为 S；注明 `MISSING_SYMBOL`，无确定记录缺失陈述 | 正确 |
4072| | absent | 只有合法 actions 表头 | X 为 S；出现 `No corporate action record declares a split at this date` 和 `is missing` | 正确 |
4073| | unknown | `X,d,mistyped,2,,` | X 为 S；`RECORD_EXISTENCE_UNKNOWN` 明确存在性不可判断，引用 a2 | 正确 |
4074| 
4075| 代码依据为 `src/core/split-audit.ts:711,803–879,946–953` 及 `src/core/evidence.ts:114–134`。
4076| 
4077| 五个典型样本都通过。扩展检查发现两项边界问题。
4078| 
4079| 1. **窗口内其他日期的记录被当作当日记录**，见 L-01。
4080| 2. **未提供可选 actions 文件被等同于合法空文件**，见 L-05。
4081| 
4082| ### 3.2 合成分配组
4083| 
4084| 直接调用 `checkDistributionEvents` 检查内部 `amountsUnknown`、`interpretations`，同时核对 Worker 最终 finding。
4085| 
4086| | 场景 | 实际 amountsUnknown | 理论乘数 | 结论及证据 | 判定 |
4087| |---|---|---|---|---|
4088| | `mistyped,2,,` | true | 全 undefined | I；金额未知，无确定现金身份 | 正确 |
4089| | 畸形类型 `"mistyped"z,2,,` | true | 全 undefined | I；金额未知 | 正确 |
4090| | `cash_dividend,bad,,` | true | 全 undefined | I；保留现金身份，金额未知 | 正确 |
4091| | 同日可靠现金被删＋mistyped | true | 全 undefined | I；分别说明现金记录与未知类型 | 正确 |
4092| | 可用现金 2＋mistyped | false | 全 undefined | I；observed 仅列可用金额，注明 `usable records only` | 正确 |
4093| | 当日 mistyped＋日期不可靠的现金行 | true | 全 undefined | I；特定日期现金身份被过度断言 | **L-02** |
4094| | 当日现金被删＋日期不可靠现金行 | true | 全 undefined | I；后者被共同引用作确定日期记录 | **L-02** |
4095| 
4096| 关键调用链：
4097| 
4098| - `src/core/distribution-audit.ts:178–200` 决定理论乘数是否可计算。
4099| - `:432–433,488–490` 将被删记录纳入金额缺失判断。
4100| - `:511–545,811` 控制金额未知标志与 ACTION_RECORD 文案。
4101| - `src/core/evidence.ts:252–273` 控制 finding hypothesis。
4102| 
4103| 没有发现未知金额被最终报告呈现为已观测全零金额的反例。当前残余集中在现金身份与归属范围的证明。
4104| 
4105| ### 3.3 整文件 limitations
4106| 
4107| 三角色独立行为测试均获得以下形式的结果。
4108| 
4109| | 角色 | 构造 | 实际 limitation / 锚点 | 判定 |
4110| |---|---|---|---|
4111| | actions | 10,004 条数据，超过 10,000 | `actions:f`、`TOO_MANY_ROWS`、零可用行、依赖检查 indeterminate、封顶说明；锚点 `actions:f:1` | 正确 |
4112| | prices | 21 个不同 symbol | `prices:f`、`TOO_MANY_SYMBOLS`、零可用行；锚点 `prices:f:1` | 正确 |
4113| | intraday | 缺少 timestamp 列 | `intraday:f`、`MISSING_REQUIRED_COLUMN`、零可用行；锚点 `intraday:f:1` | 正确 |
4114| 
4115| 另由 Q18 验证非法 UTF-8 的 prices 能使分配与 session 进入 I，并携带拒绝码。
4116| 
4117| 当前实现的关键事实：
4118| 
4119| - `src/worker/audit.worker.ts:165–178` 为验证阶段的两种限额 issue 补入文件身份。
4120| - `src/core/audit.ts:117–145` 将 unavailable 文件身份从普通解析错误集合排除。
4121| - `src/core/evidence.ts:406–411` 将具备文件身份、没有行号的 issue 锚定在该文件表头。
4122| 
4123| 未复现整文件不可用同时出现 `conclusions use only the rows that parsed successfully` 的原始问题。
4124| 
4125| 验证段 `TOO_MANY_ROWS` 的补身份分支有代码覆盖；正常 Worker 管线由解析器预先拦截同一行数限额，因此此次实际触达的验证段限额为 `TOO_MANY_SYMBOLS`。
4126| 
4127| ### 3.4 rowCount 对账
4128| 
4129| 依据 `docs/DATA_DICTIONARY.md:277`，使用以下对账式：
4130| 
4131| ```text
4132| rowCount = parsed + dropped + encountered-but-unprocessed
4133| ```
4134| 
4135| | 场景 | 实际结果 | 判定 |
4136| |---|---|---|
4137| | 正常文件，2 有效＋1 被删＋1 空白 | 3＝2＋1＋0 | 正确 |
4138| | 末列未终止，另吞一行 | 两条独立 dropped，均进入遇到计数 | 正确 |
4139| | prices 100,005 条 | 100,001＝0＋0＋100,001；消息含 counting stopped | 正确 |
4140| | actions 10,004 条 | manifest 为 10,001；limitation 披露封顶 | 正确 |
4141| | MULTI_LAYER_HEADER，普通规模 | 数据行数 2，全部 unprocessed | 正确 |
4142| | 表头引号吞并 `a`、`b` | `PARSE_UNTERMINATED_QUOTE`，rowCount 2 | 正确 |
4143| | 普通结构拒绝 `bad` 表头＋两行 | `MISSING_SYMBOL`，rowCount 2 | 正确 |
4144| | 25 MiB＋1 字节 | `FILE_TOO_LARGE`，0 | 正确 |
4145| | 非法 UTF-8 `0xff` | `INVALID_UTF8`，0 | 正确 |
4146| | 空文件 | `EMPTY_FILE`，0 | 正确 |
4147| | MULTI_LAYER_HEADER 同时超限 | 10,005 条数据记录只报 10,001，无封顶说明 | **L-04** |
4148| 
4149| 该问题不会直接改变业务检查四态，但会使 manifest 中的已遇记录规模缺少必要解释。
4150| 
4151| ---
4152| 
4153| ## 4. 新发现
4154| 
4155| ### L-01　P1　窗口内被删拆股记录被误述为跳变当日的记录
4156| 
4157| **位置**
4158| 
4159| - `src/core/split-audit.ts:239–258`
4160| - `src/core/split-audit.ts:803–827,835–844,868–870`
4161| - `src/core/evidence.ts:123–124`
4162| 
4163| **规格依据**　PROJECT_BOOK §6.2、§6.5、§7.4，IMPLEMENTATION_PLAN §0，K-02 五档记录存在性契约。
4164| 
4165| **输入构造**
4166| 
4167| 价格为 3 月 9 日 100、3 月 10 日 50，成交量相应翻倍。actions 为：
4168| 
4169| ```csv
4170| symbol,ex_date,action_type,cash_amount,split_num,split_den
4171| X,2026-03-09,stock_split,,-2,1
4172| ```
4173| 
4174| **本地复现**
4175| 
4176| 用明确价格语义运行 Worker，取 X 在 `2026-03-10` 的 SPLIT finding。
4177| 
4178| 实际结论为 S，counterEvidence 出现：
4179| 
4180| > A corporate action record declares a split at this date, but it was dropped during parsing or validation ...
4181| 
4182| 同时引用 `INVALID_SPLIT_RATIO at row 2`。该行真实 ex_date 为 **3 月 9 日**。
4183| 
4184| **原因**
4185| 
4186| `affectingDroppedRows` 判断被删行是否在拆股窗口内。随后 `certainSplitDropped` 只检查 `certain`、可靠类型及拆股枚举，没有要求 `entry.exDate === current.date`。
4187| 
4188| 因此，能够确定覆盖窗口的事实被用来证明具体日期存在记录。
4189| 
4190| **期望**
4191| 
4192| - 3 月 9 日的被删记录保留在窗口不完整证据中。
4193| - 3 月 10 日的存在性按该日期可适用的记录独立计算。
4194| - 当其他日期可明确排除时，不得将它们判为当日 dropped；若仅剩不确定归属行，应为 unknown。
4195| 
4196| **严重度理由**　业务状态仍是 S，但核心记录存在性证据错误，属于 P1。K-02 保留 PARTIALLY_FIXED。
4197| 
4198| ---
4199| 
4200| ### L-02　P1　现金类型可靠但归属不可靠的记录被用于证明特定日期现金身份
4201| 
4202| **位置**
4203| 
4204| - `src/core/distribution-audit.ts:380–388`
4205| - `src/core/distribution-audit.ts:511–539`
4206| - `src/core/distribution-audit.ts:739–750`
4207| - `src/core/distribution-audit.ts:897–924`
4208| 
4209| **规格依据**　PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0，K-03 五档及逐字段可靠性契约。
4210| 
4211| **输入构造 A**
4212| 
4213| ```csv
4214| symbol,ex_date,action_type,cash_amount,split_num,split_den
4215| X,2026-03-10,mistyped,2,,
4216| X,wrong,cash_dividend,2,,
4217| ```
4218| 
4219| 第二条记录类型可靠、日期不可靠。第一条能够归属至 3 月 10 日，但类型未知。
4220| 
4221| **实际输出**
4222| 
4223| `DIST.ACTION_RECORD` 引用 a2、a3，并包含：
4224| 
4225| > Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation ...
4226| 
4227| 实际没有一行能够同时证明 **3 月 10 日＋现金分配类型**。
4228| 
4229| **输入构造 B**
4230| 
4231| ```csv
4232| symbol,ex_date,action_type,cash_amount,split_num,split_den
4233| X,2026-03-10,cash_dividend,bad,,
4234| X,wrong,cash_dividend,2,,
4235| ```
4236| 
4237| 实际输出：
4238| 
4239| > Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records ...
4240| 
4241| 引用同时包含日期未知的 a3。另一个 DROPPED_ACTION 证据项正确说明 a3 仅可能覆盖，两个证据项的确定性不一致。
4242| 
4243| **原因**
4244| 
4245| `reliableCashDropped` 只检查 `reliableActionType` 和现金枚举。`droppedAffecting` 是整个区间的集合，包含确定覆盖行及可能覆盖行。`actionRefs` 又直接使用该集合的全部引用。
4246| 
4247| **期望**
4248| 
4249| 区分三类事实：
4250| 
4251| 1. 确定归属本 symbol、本 exDate 的已知现金行。
4252| 2. 类型确为现金，但日期或 symbol 不确定的行。
4253| 3. 本组类型未知的行。
4254| 
4255| 只有第一类能够证明本日现金记录存在。第二类应限定为可能适用，第三类不得断言现金身份。
4256| 
4257| 实测金额未知标志、理论乘数及 I 状态均正确。
4258| 
4259| **严重度理由**　存在性证据作出输入无法支持的确定陈述，P1。K-03 保留 PARTIALLY_FIXED。
4260| 
4261| ---
4262| 
4263| ### L-03　P1　跨文件相同行号使混合覆盖措辞无法对应具体 RowRef
4264| 
4265| **位置**
4266| 
4267| - `src/core/types.ts:307–320`
4268| - `src/core/split-audit.ts:263–278,397–415,919–928`
4269| 
4270| **规格依据**　PROJECT_BOOK §7.4，IMPLEMENTATION_PLAN §0，K-05 逐行确定性及 RowRef 契约。
4271| 
4272| **输入构造**
4273| 
4274| 在两 symbol 的拆股基线中，使以下两行均为各自文件物理第 6 行。
4275| 
4276| ```csv
4277| X,2026-03-10,50,50,50,50,50,bad
4278| ```
4279| 
4280| ```csv
4281| ,2026-03-10,stock_split,,2,1
4282| ```
4283| 
4284| prices 行确定覆盖 X 的窗口。actions 行 symbol 为空，只能判定可能覆盖。
4285| 
4286| **本地复现**
4287| 
4288| 运行 Worker，读取 X 的 `SPLIT.DROPPED_ROWS`。
4289| 
4290| 实际 explanation 为：
4291| 
4292| > 2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 6) ...
4293| 
4294| 实际结构化引用完整：
4295| 
4296| ```json
4297| [
4298|   {"file":"prices:p","row":6},
4299|   {"file":"actions:a","row":6}
4300| ]
4301| ```
4302| 
4303| 但证据正文两个集合都只写 `row 6`，读者无法由集合标记辨认哪条确定、哪条可能。
4304| 
4305| **原因**
4306| 
4307| `droppedCoverageText` 的 `rowList` 仅插值 `entry.row`，未保留 `entry.file`。
4308| 
4309| **期望**
4310| 
4311| 混合集合至少在物理行号冲突时输出文件身份，例如：
4312| 
4313| ```text
4314| fall in the judged window (prices:p row 6)
4315| may fall in the judged window (actions:a row 6; attribution unknown)
4316| ```
4317| 
4318| **严重度理由**　引用集合完整，但无法唯一核对确定性与证据行的对应关系，属于证明力缺口，P1。K-05 保留 PARTIALLY_FIXED。
4319| 
4320| ---
4321| 
4322| ### L-04　P2　表头拒绝与行数超限叠加时静默截断 manifest 计数
4323| 
4324| **位置**
4325| 
4326| - `src/io/csv.ts:461–473,476–490,494–506`
4327| - `src/core/audit.ts:123–130`
4328| - `docs/DATA_DICTIONARY.md:277`
4329| 
4330| **规格依据**　PROJECT_BOOK §7.4，K-07 已遇记录及封顶披露契约。
4331| 
4332| **输入构造**
4333| 
4334| actions 文件第一行为合法表头，第二行重复该表头，随后追加 10,004 条正常现金记录。
4335| 
4336| ```csv
4337| symbol,ex_date,action_type,cash_amount,split_num,split_den
4338| symbol,ex_date,action_type,cash_amount,split_num,split_den
4339| X,2026-03-10,cash_dividend,2,,
4340| ```
4341| 
4342| 最后一行重复至上述规模，共 10,005 条数据记录。
4343| 
4344| **实际输出**
4345| 
4346| | 字段 | 实际值 |
4347| |---|---|
4348| | 拒绝码 | MULTI_LAYER_HEADER |
4349| | manifest.rowCount | 10001 |
4350| | parsed / dropped | 0 / 0 |
4351| | counting stopped | 未披露 |
4352| | limitation 封顶说明 | 无 |
4353| 
4354| limitation 实际只说明 `actions:a` 因 `MULTI_LAYER_HEADER` 不可用。
4355| 
4356| **原因**
4357| 
4358| `countEncountered()` 无条件使用 `Math.min(..., schema.maxRows + 1)`，随后先处理 MULTI_LAYER_HEADER 并返回。limitations 仅在拒绝码为 TOO_MANY_ROWS 时披露封顶。
4359| 
4360| 表头 tokenizer 错误路径也使用同类封顶逻辑。
4361| 
4362| **期望**
4363| 
4364| 以下两种处理均可保持契约一致：
4365| 
4366| - 非限额原因整文件拒绝时保留完整已遇计数。
4367| - 明确记录计数已截断的独立事实，对所有实际封顶路径披露上限及计数停止原因。
4368| 
4369| **严重度理由**　无错误业务状态，但规模与对账披露不完整，P2。K-07 保留 PARTIALLY_FIXED。
4370| 
4371| ---
4372| 
4373| ### L-05　P3　可选 actions 文件未提供时仍给出确定无记录措辞
4374| 
4375| **位置**
4376| 
4377| - `src/worker/audit.worker.ts:139–145,218–222`
4378| - `src/core/split-audit.ts:823–827,855–879`
4379| - `src/core/evidence.ts:123–130`
4380| - `docs/DATA_DICTIONARY.md:131`
4381| 
4382| **规格依据**　PROJECT_BOOK §6.2、§7.4，K-02 对 absent 的定义。
4383| 
4384| **输入构造**
4385| 
4386| 只上传正常跳变价格文件，不提供 actions 文件。
4387| 
4388| **实际输出**
4389| 
4390| Worker 生成空的 actions 解析结果，没有 unavailable 标志。X 拆股假设为 S，输出：
4391| 
4392| > No corporate action record declares a split at this date ...
4393| 
4394| 缺失证据包含 `A corporate action record for the suspected split is missing.`
4395| 
4396| **期望**
4397| 
4398| 将「未提供 actions 文件」和「提供了可用文件、经检查无适用记录」明确区分。可使用“未提供公司行动文件，无法核实该日期是否存在拆股记录”的措辞。
4399| 
4400| **严重度理由**　actions 本身是可选输入，当前业务结论保守。按本轮对 absent 的严格定义，这一措辞超出了输入能证明的范围。由于无法取得 PROJECT_BOOK 原文核验其对未提供文件的特殊约定，本项按 P3 保守记录，建议冻结前确认。
4401| 
4402| ---
4403| 
4404| ## 5. 回归抽查与 FIX4_REPORT 偏离评估
4405| 
4406| ### 5.1 实际运行命令
4407| 
4408| 全量单测：
4409| 
4410| ```bash
4411| node_modules/.bin/vitest run --no-cache --maxWorkers=2
4412| ```
4413| 
4414| 实际结果：
4415| 
4416| ```text
4417| Test Files  36 passed (36)
4418| Tests       357 passed (357)
4419| Duration    18.02s
4420| ```
4421| 
4422| 第一次在默认沙箱中运行时，23 项调用 Python oracle 的测试因 `spawnSync python3 EPERM` 失败。允许正常启动本地 Python 后复跑全部通过，未修改测试断言。
4423| 
4424| 定向回归：
4425| 
4426| ```bash
4427| node_modules/.bin/vitest run --no-cache \
4428|   tests/unit/repro-r4-{astra,coordinator}.test.ts \
4429|   tests/unit/fix4-regressions.test.ts \
4430|   --reporter=verbose
4431| ```
4432| 
4433| | 测试文件 | 结果 |
4434| |---|---:|
4435| | repro-r4-astra.test.ts | 12/12 |
4436| | repro-r4-coordinator.test.ts | 28/28 |
4437| | fix4-regressions.test.ts | 16/16 |
4438| | 合计 | **56/56 PASS** |
4439| 
4440| 定向运行耗时 2.29 秒。
4441| 
4442| ### 5.2 AA-01–AA-08 精确状态集合
4443| 
4444| `tests/unit/audit.test.ts:75–126` 对每项 fixture 使用精确 multiset 比较，检查 finding 数量、类别、状态、引用、严重度和连续 ID，并单独断言 CONFIRMED 数量。
4445| 
4446| | Fixture | 预期发现集合 | 实际 | 错误 CONFIRMED |
4447| |---|---|---|---:|
4448| | AA-01 | SPLIT:C | 一致 | 0 |
4449| | AA-02 | SPLIT:C | 一致 | 0 |
4450| | AA-03 | SPLIT:S | 一致 | 0 |
4451| | AA-04 | DISTRIBUTION:C | 一致 | 0 |
4452| | AA-05 | DISTRIBUTION:I | 一致 | 0 |
4453| | AA-06 | DISTRIBUTION:I | 一致 | 0 |
4454| | AA-07 | SESSION:S | 一致 | 0 |
4455| | AA-08 | SESSION:I | 一致 | 0 |
4456| 
4457| 精确集合检查仍能阻止额外错误 finding 被存在性断言掩盖。
4458| 
4459| ### 5.3 FIX4_REPORT §4 断言改写
4460| 
4461| | 改写 | 当前测试位置 | 复审判断 |
4462| |---|---|---|
4463| | F:80 | `fix3-regressions.test.ts:80` | 合理。3/9 字段无法证明首行前缀归属，检查全不可靠及吞行 |
4464| | Q6 | `repro-r4-coordinator.test.ts:181–203` | **明确增强**。精确等于单个 I，另检查拆股证据 a3 |
4465| | Q10 | 同文件 `:253–278` | 合理。3/8 首行可靠性按新对齐契约失效，保留物理行与计数验证 |
4466| | Q11 | 同文件 `:279–302` | 合理。精确要求 X/Y/Z 均 I，并检查 may-fall |
4467| | Q13 | 同文件 `:315–350` | **增强**。检查解析层标志、X I、无猜测 Y、无 C、两条物理 RowRef |
4468| | Q25 | 同文件 `:544–569` | 新契约下合理。断言封顶值、空 parsed/dropped、拒绝码和 counting stopped |
4469| 
4470| 没有发现以上改写将确定状态断言弱化成宽泛通过条件。
4471| 
4472| Q25 中 `encounteredUnprocessed` 通过差值定义，单独对该差值的断言存在一定重复性，但前置的精确行数、拒绝状态和空集合断言具备实际证明力。其遗漏是 L-04 的拒绝原因交叉组合。
4473| 
4474| ### 5.4 fix4-regressions 16 项证明力
4475| 
4476| | 测试组 | 位置 | 数量 | 结论 |
4477| |---|---|---:|---|
4478| | 末列引号对齐 | F4:57、72、86 | 3 | 有正反例及实际作用域状态，证明力强 |
4479| | K-02 正向档位 | F4:116、129、140 | 3 | 检查被删、未知、确无记录措辞；未覆盖窗口内其他日期 |
4480| | K-03 金额未知 | F4:149、164 | 2 | 检查现金身份和未知金额；缺跨归属混合 |
4481| | K-05 混合措辞 | F4:184、220 | 2 | 检查两种措辞；缺跨文件行号冲突 |
4482| | K-06 mistyped | F4:246 | 1 | 检查拆股、分配两个业务结果 |
4483| | K-04 limitations | F4:270、291、305 | 3 | 检查限额、验证段文件身份、普通错误隔离 |
4484| | K-07 表头计数 | F4:322、334 | 2 | 直接检查遇到计数；缺表头拒绝叠加超限 |
4485| 
4486| 整体属于规格属性测试，具备阻止原始缺陷回归的价值。新增反例主要位于多个已分别验证的条件同时出现时。
4487| 
4488| ### 5.5 FIX4_REPORT §5 五项偏离
4489| 
4490| | 偏离 | 判断 | 依据 |
4491| |---|---|---|
4492| | ① Q11/Q13 同根因改写 | **接受** | 与 F:80、Q10 使用相同对齐契约，且补充精确状态和 RowRef |
4493| | ② 五档分散承载 | **有条件接受** | usable 有记录路径与 unavailable limitations 的分工合理。档位判定仍需修复 L-01、L-02、L-05 |
4494| | ③ 统一已遇计数 | **部分接受** | 普通拒绝和预 tokenize 路径正确；叠加限额时存在 L-04 |
4495| | ④ 单一确定性集合保留原措辞 | **接受该设计** | 单一集合由结构化 RowRef 共同支撑；混合集合仍需解决 L-03 |
4496| | ⑤ e2e 证据噪声隔离 | **接受** | 检查相关提交文件差异，未发现门禁截图、T012 性能日志被混入此次实现变更 |
4497| 
4498| ### 5.6 确定性序列化
4499| 
4500| | 属性 | 代码与测试证据 | 结果 |
4501| |---|---|---|
4502| | 固定 createdAt 两次运行字节一致 | `tests/unit/audit.test.ts:198–202` | PASS |
4503| | createdAt 单独改变 | 同文件 `:204–214` | PASS |
4504| | finding 排序 | `src/core/audit.ts:56–72,200–201`；`tests/unit/export.test.ts:154` | PASS |
4505| | 连续 ID | `src/core/audit.ts:72,200–201`；`tests/unit/audit.test.ts:124–126` | PASS |
4506| | manifest 排序 | `src/core/audit.ts:153–156,207` | 实现保留 |
4507| | JSON 键序 | `src/io/export.ts:80–84`；`tests/unit/export.test.ts:82–112,140` | PASS |
4508| 
4509| manifest 按角色再按文件名排序的代码仍存在。当前所查测试对 manifest 内容、身份解析及固定输出有覆盖，未确认存在独立的多文件任意排列穷举测试，因此不把这一项描述成穷举证明。
4510| 
4511| ### 5.7 性能门禁
4512| 
4513| 此次核查性能门禁源码与已提交测量记录，**未重新执行浏览器性能测试**。
4514| 
4515| `tests/privacy/perf.spec.ts:57–75,84–96,99–125` 保留：
4516| 
4517| - 每次测量前确认映射及运行准备状态。
4518| - 每次运行检查错误框为空。
4519| - 精确检查目标角色的 manifest 行数。
4520| - 250k 场景检查存在 SPLIT finding。
4521| - 三次运行取最小值，逐次记录耗时与系统负载。
4522| - 50k 限额 5,000 ms，250k 限额 8,000 ms。
4523| 
4524| `evidence/test_logs/T012-perf.txt` 中的已提交数据为：
4525| 
4526| | 场景 | 三次 attempts，ms | min，ms | 限额，ms | 结果 |
4527| |---|---|---:|---:|---|
4528| | 50k daily | 864、837、864 | 837 | 5000 | PASS |
4529| | 250k intraday | 2938、4075、3901 | 2938 | 8000 | PASS |
4530| 
4531| **R-25 证明力判断**：加强面仍保留。`scripts/gen-perf-data.mjs:38–40` 将植入拆股设置在 250k 对应的日线输入中；50k 场景仅要求精确行数。250k 门禁检查 SPLIT 类别存在，没有进一步锁定植入日期、symbol 和状态，因此能证明业务检查确实产生拆股发现，对植入事件身份的证明仍有限。未发现本轮放宽限额或移除已有断言。
4532| 
4533| ---
4534| 
4535| ## 6. 已查无发现项
4536| 
4537| 以下路径可作为下一轮保留的回归基线。
4538| 
4539| 1. **计数不等时的归属失效**：普通缺列、多列、早引号、额外列叠加未终止引号。
4540| 2. **末列未终止的精确作用域**：可靠前缀保留，其他 symbol 及完整窗口外记录不被误降级。
4541| 3. **吞行与首行叠加**：每条物理行单独引用，首行局部作用域不会覆盖吞行的全局保守传播。
4542| 4. **tokenizer 文法**：字段中间字面引号、转义双引号、多个字段错误、CRLF 物理行追踪。
4543| 5. **日期与枚举校验**：非法日历日期、`mistyped`、畸形恢复类型均不能作为可靠类型或日期使用。
4544| 6. **验证删除身份**：解析成功后因数值域删除的拆股记录保留正确归属。
4545| 7. **只降不升**：拆股 C→I、F→S，分配 F→S，未观察到输入不完整导致升级。
4546| 8. **五档典型样本**：可用、当日被删、整文件不可用、合法空文件、归属未知。
4547| 9. **金额未知呈现**：未知类型单行及同日已知现金与未知类型混合时，金额不冒充可用零值。
4548| 10. **三角色整文件拒绝身份**：独立 limitations、拒绝码、文件级 finding 锚点。
4549| 11. **常规 rowCount**：正常文件、直接超限、普通表头拒绝、表头吞行、预 tokenize 拒绝。
4550| 12. **AA 精确集合、序列化稳定性、迁移回归及门禁阈值**：未发现相对 fix-4 的退化。
4551| 
4552| ---
4553| 
4554| ## 7. 总评与修复优先级
4555| 
4556| ### 7.1 严重度对账
4557| 
4558| | 严重度 | ID | 数量 |
4559| |---|---|---:|
4560| | P0 | 无 | **0** |
4561| | P1 | L-01、L-02、L-03 | **3** |
4562| | P2 | L-04 | **1** |
4563| | P3 | L-05 | **1** |
4564| | 合计 | L-01–L-05 | **5** |
4565| 
4566| ### 7.2 建议 fix-5 顺序
4567| 
4568| | 顺序 | 修复项 | 验收条件 |
4569| |---|---|---|
4570| | 1 | L-01 拆股记录存在性 | 窗口影响集合与事件日期存在性集合分别计算；其他日期不能证明当日记录 |
4571| | 2 | L-02 合成分配组 | 确认现金身份同时要求可靠类型及确定的本组归属；各证据引用与措辞一致 |
4572| | 3 | L-03 混合覆盖 | 同号跨文件输入能由措辞唯一对应结构化 RowRef |
4573| | 4 | L-04 已遇计数 | MULTI_LAYER_HEADER、表头 tokenizer 错误与超限交叉时，完整计数或明确披露封顶 |
4574| | 5 | L-05 可选文件 | 明确未提供 actions 的存在性语义，并加入独立于合法空文件的回归 |
4575| 
4576| 建议保留现有 357 项单测，新增上述交叉条件的正反例，尤其不要通过放宽现有五档措辞断言来消除失败。
4577| 
4578| **最终裁定：NO-GO。** 本轮未复现 R4 的 P0 对齐错误，结论方向已明显收敛。但三项 P1 仍影响审计报告对记录存在性及逐行证据的证明能力，尚不满足 P0/P1 均为零的冻结条件。
````

## evidence/review/astra_output_round5_attempt1_partial.txt (part 1/3)
SHA-256: e8dd3a602c8ba96bdf2db22bec3faea2a2651ca9136c5d2e651c6578713d2d62
Bytes: 227195
Lines: 3398
Part: 1/3, lines 1-537

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r5
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26de5-630b-7fb2-bfab-8f0008b6c55d
0011| --------
0012| user
0013| # P048 ActionAudit — T013 Round 5 定向复审请求
0014| 
0015| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0016| 
0017| ## 背景
0018| 
0019| - 被审 commit：`b2f0484`（分支 p048-r5）。审查轮次收敛：R1 P0×7 → R2 → R3 → R4（10 FIXED / 5 PARTIAL + 新发现 K-01–K-07 全 CONFIRMED，P0×1）→ fix-4 已修复 K-01–K-07（commit `5ecfd8f` K-01 对齐可证性、`5d538fb` K-02/K-03 五档证据 + K-05 逐行措辞 + K-06 枚举可靠性、`b58a876` K-04 limitations + K-07 rowCount 契约 + repro 迁移、`0aca802` FIX4_REPORT）。
0020| - 必读：`05_code_review/REVIEW_REPORT_R4.md`（R4 裁定与 K-01–K-07 明细、§7 修复优先级）、`05_code_review/FIX4_REPORT.md`（fix-4 逐条修复说明、回归迁移映射、断言改写理由、5 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-4 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R4 报告各 K 项期望）。
0021| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理；作用域精确化：symbol 不可靠但日期可靠 → 只降级区间/窗口/sessionDate 覆盖该日期的检查（跨 symbol）；日期不可靠但 symbol 可靠 → 只降级该 symbol；两者皆不可靠 → 全降级。证据措辞：归属可靠且确定覆盖 → falls；归属不明 → may-fall（attribution unknown）。fix-4 新增两条契约：① 对齐可证性——归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前（引号占末列时其前字段可证对齐）；cells < header 的早引号情形同样不可证；不满足条件时该字段及之后字段归属不可靠（计数不可证时全字段不可靠）；被吞行全不可靠。② 记录存在性五档证据——usable（有可用记录）/ dropped（记录存在但被删）/ unavailable（文件整体不可用）/ absent（可用文件中确无记录）/ unknown（归属不明、存在性不可判定）；仅 absent 档可断言记录不存在；合成分配组在 action_type 不可靠时不得断言现金身份、不得以全零金额聚合冒充已观测金额（金额标未知，amountsUnknown）。
0022| 
0023| ## 任务 1：逐条裁定（12 条）
0024| 
0025| 对 K-01–K-07 与 R4 的 5 条 PARTIALLY_FIXED（M-08、R-04、R-05、N-02、N-11）逐条给出：
0026| 
0027| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0028| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX4_REPORT 的自述）；
0029| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0030| 
0031| 裁定口径（沿用 R4）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 L 项；同一对齐可证性 / 记录存在性 / 恢复契约仍有直接反例的判 PARTIALLY_FIXED。
0032| 
0033| 特别注意 FIX4_REPORT §4 断言改写与 §5 的 5 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致）：① Q11/Q13 与 F:80、Q10 同根因改写（改写方向均为更保守、无断言弱化）；② 五档①（可用记录存在）由有记录路径承载、③（文件整体不可用）在分配侧无检查可承载、由拆股假设 unavailable 档 + K-04 limitations 承载，合成分配组档位集合为 ②/⑤ 及混合；③ K-07 已遇计数统一到全部整文件拒绝路径（MULTI_LAYER_HEADER、表头结构拒绝、表头 tokenizer 错误含表头引号吞并行），预 tokenize 拒绝（FILE_TOO_LARGE/INVALID_UTF8/EMPTY_FILE）已遇为 0；④ K-05 单一确定性集合措辞保持原字符串，混合集合才展开行号列表；⑤ e2e 证据噪声未入提交。若偏离引入了新的错误结论方向，计入新发现。
0034| 
0035| ## 任务 2：对齐可证性矩阵抽查（本轮重点）
0036| 
0037| 构造组合验证 fix-4 的对齐可证性新契约。维度：
0038| 
0039| - 字段数：== 表头 / < 表头 / > 表头；
0040| - 未终止引号位置：无 / 末列 / 中间列 / 首列；
0041| - 归属字段位置：引号前 / 引号列 / 引号后（被吞行的归属字段视作引号后）；
0042| - 检查类型：拆股（记录型与无记录假设两路）/ 分配 / session。
0043| 
0044| 要求：
0045| 
0046| 1. 至少抽查 10 个组合（须跨越上述维度的不同取值，不要 10 个都只变一个维度）。每个组合写明：输入构造（关键行）、预期结论与降级方向、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误结论）。
0047| 2. 每组合断言：可证对齐时归属被采用（精确作用域、不误降级无关检查）、不可证时保守降级且不误 CONSISTENT（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED 方向保持）、证据措辞与可靠性一致（falls / may-fall 按行可靠性）、被删行 RowRef 引用齐全。
0048| 3. 特别验证：① 引号占末列且字段数 == 表头时前缀字段确实被采用（不误杀——只降本 symbol / 本日期作用域，他 symbol / 窗口外检查保持 CONSISTENT）；② cells < header 早引号情形不采用错位字段（K-01 变体 F 类：引号前额外列不可排除时全不可靠）；③ cells > header 且引号在中间列 / 首列时引号前字段仍不可靠（计数条件为记录级）；④ 引号列自身与引号后字段在任何可证情形下均不可靠；⑤ 被吞行与首行叠加时首行精确归属不吸收被吞行的保守范围。
0049| 4. 另查：tokenizer 输出的 fieldCount 与 unterminatedFieldIndex 在引号开启于字段中间（非字段起始引号）、引号内含转义双引号、多未终止引号候选等边缘文法下的取值是否正确；noteDropped 的对齐判定是否对每条被删记录（含验证段被删行——验证段记录 fieldCount 恒等于表头、无未终止引号，其三标志是否仍按构造可靠）一致适用。
0050| 
0051| ## 任务 3：五档证据抽查
0052| 
0053| 1. **拆股假设五档**（`SplitHypothesis.recordExistence`）：usable / dropped / unavailable / absent / unknown 各构造一例，断言措辞与引用正确——仅 absent 档出现「No corporate action record declares a split at this date」与「…is missing」确定无记录陈述；dropped 档引用被删行 code 与行号、missingEvidence 改述为缺可用比例（不写记录缺失）；unknown 档明示存在性不可判定；unavailable 档注明拒绝 code；usable 档走有记录假设路径。五例的结论方向（SUSPECTED 上限等）逐例核对。
0054| 2. **合成分配组**：action_type 不可靠时（畸形恢复值、枚举无效如 mistyped）金额未知呈现——`DistributionCheck.amountsUnknown` 标记、`DIST.ACTION_RECORD` observed 与 finding hypothesis 不得呈现全零聚合为事实、不得断言现金身份；可靠现金被删时保留现金身份陈述；混合情形（可靠现金被删 + 类型不明被删同现）分别陈述；有可用记录但有被删行时金额标注「usable records only」；理论乘数在金额未知时保持 undefined、结论 INDETERMINATE。
0055| 3. **limitations 整文件不可用表述**：整文件不可用单独成行（文件身份 role:fileName、拒绝 code、零可用记录、受影响检查 indeterminate），与普通解析错误行分开；不可用文件不再同时出现「conclusions use only the rows that parsed successfully」；验证段整文件限额 issue（TOO_MANY_ROWS / TOO_MANY_SYMBOLS）携带 file 身份，limitations 与 finding 锚点不退化为 unnamed input；actions / prices / intraday 三角色各一例核对。
0056| 4. **rowCount 对账**：正常 / 限额拒绝 / 表头错误三情形 parsed + dropped + encountered 对账式成立——正常文件 rowCount = parsed + dropped；限额拒绝在限额+1 处封顶计数、消息注明 counting stopped、limitations 注明封顶口径；表头 tokenizer 错误（含表头引号吞并行）计已遇记录；MULTI_LAYER_HEADER 与预 tokenize 拒绝（超大 / 非法 UTF-8 / 空文件）已遇口径与字典一致；manifest rowCount 与 dropped 记录数可按对账式复核。
0057| 
0058| ## 任务 4：回归抽查
0059| 
0060| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
0061| 2. repro-r4 迁移集 40 项（`tests/unit/repro-r4-astra.test.ts` 12 项 + `tests/unit/repro-r4-coordinator.test.ts` 28 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX4_REPORT §4 改写表判断改写是否为改强或等价收紧（Q6 弱断言改强、Q10/Q11/Q13 按新契约改写、Q25 按封顶契约改写），有无断言被弱化；`tests/unit/fix4-regressions.test.ts` 16 项是否断言规格属性（末列引号可证性、五档正向措辞、金额未知、混合措辞、mistyped 传播、limitations 三情形、已遇计数）。
0062| 3. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在。
0063| 4. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽。
0064| 
0065| ## 输出格式
0066| 
0067| 1. **逐条裁定表**：12 条（K-01–K-07、M-08、R-04、R-05、N-02、N-11），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0068| 2. **对齐可证性矩阵抽查表**：至少 10 个组合，每行：组合描述 / 预期 / 实际路径 / 判定（含四条契约断言结果）；末列引号正向用例与早引号用例须单独成行。
0069| 3. **五档证据抽查**：拆股五档各一例 + 合成分配组 + limitations + rowCount 三情形，各给出结论（正确 / 有问题），有问题者转入新发现编号。
0070| 4. **新发现**：L-01、L-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据/证明力缺口或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0071| 5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0072| 6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0073| 
0074| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX4_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
0075| 
0076| codex
0077| 我会先核对提交、冻结规格和 R4 裁定，再运行本地测试。复审报告会区分实测结果、源码推断和无法构造的组合。
0078| exec
0079| /bin/bash -lc 'df -h . /tmp; df -i .; git rev-parse --short HEAD; ls; git ls-files | grep -E "PROJECT_BOOK|IMPLEMENTATION_PLAN|package.json$|src/.*ts$" | head -80' in /home/hatch/workspace/p048-establishment-r5
0080|  succeeded in 0ms:
0081| Filesystem      Size  Used Avail Use% Mounted on
0082| /dev/mapper/rv  150G   93G   55G  63% /home/hatch
0083| tmpfs           512M   85M  428M  17% /tmp
0084| Filesystem     Inodes IUsed IFree IUse% Mounted on
0085| /dev/mapper/rv      0     0     0     - /home/hatch
0086| b2f0484
0087| 00_control
0088| 05_code_review
0089| LICENSE
0090| README.md
0091| THIRD_PARTY_NOTICES.md
0092| docs
0093| evidence
0094| index.html
0095| node_modules
0096| oracle
0097| package-lock.json
0098| package.json
0099| playwright.config.ts
0100| scripts
0101| src
0102| tests
0103| tsconfig.json
0104| vite.config.ts
0105| vitest.config.ts
0106| package.json
0107| src/core/audit.ts
0108| src/core/decimal.ts
0109| src/core/distribution-audit.ts
0110| src/core/evidence.ts
0111| src/core/session-audit.ts
0112| src/core/split-audit.ts
0113| src/core/types.ts
0114| src/core/validate.ts
0115| src/io/csv.ts
0116| src/io/export.ts
0117| src/worker/audit.worker.ts
0118| src/worker/protocol.ts
0119| 
0120| exec
0121| /bin/bash -lc 'ls 00_control docs; grep -n "''^## " 00_control/BUILD_LOG.md|tail -2; node -v' in /home/hatch/workspace/p048-establishment-r5
0122|  succeeded in 0ms:
0123| 00_control:
0124| BUILD_LOG.md
0125| DAY1_GATE.md
0126| GATE_MATRIX.md
0127| TASK_INDEX.md
0128| 
0129| docs:
0130| DATA_DICTIONARY.md
0131| 107:## 2026-12-13 T013 round 4 与 fix-4 裁定
0132| 116:## 2026-12-13 T013 fix-4 完成与合并
0133| v24.22.1
0134| 
0135| exec
0136| /bin/bash -lc "ls 05_code_review tests/unit; find . -iname '*project_book*' -o -iname '*implementation_plan*'; tail -n+107 00_control/BUILD_LOG.md; grep '"'^#'"' 05_code_review/{REVIEW_REPORT_R4,FIX4_REPORT}.md; cat vitest.config.ts; git status --short" in /home/hatch/workspace/p048-establishment-r5
0137|  succeeded in 0ms:
0138| 05_code_review:
0139| FIX2_PROGRESS.md
0140| FIX2_REPORT.md
0141| FIX3_PROGRESS.md
0142| FIX3_REPORT.md
0143| FIX4_PROGRESS.md
0144| FIX4_REPORT.md
0145| FIX_PROGRESS.md
0146| FIX_REPORT.md
0147| REVIEW_REPORT.md
0148| REVIEW_REPORT_R2.md
0149| REVIEW_REPORT_R3.md
0150| REVIEW_REPORT_R4.md
0151| 
0152| tests/unit:
0153| audit.test.ts
0154| csv-parse.test.ts
0155| decimal.test.ts
0156| distribution-audit.test.ts
0157| export-render.test.ts
0158| export.test.ts
0159| fix3-regressions.test.ts
0160| fix4-regressions.test.ts
0161| fixture-helpers.ts
0162| oracle-parity.test.ts
0163| repro-csv-quote-scan.test.ts
0164| repro-decimal-exponent.test.ts
0165| repro-distribution-weekend.test.ts
0166| repro-export-guard.test.ts
0167| repro-export-matrix.test.ts
0168| repro-hypothesis-duplicates.test.ts
0169| repro-r01-r13-r15-splits.test.ts
0170| repro-r02-r03-r05-r06-distributions.test.ts
0171| repro-r04-r08-r10-r17-sessions.test.ts
0172| repro-r11-r12-r14-traceability.test.ts
0173| repro-r2-csv.test.ts
0174| repro-r2-dropped.test.ts
0175| repro-r2-status.test.ts
0176| repro-r22-r23-r24-input.test.ts
0177| repro-r3-astra.test.ts
0178| repro-r3-coordinator.test.ts
0179| repro-r4-astra.test.ts
0180| repro-r4-coordinator.test.ts
0181| repro-split-rally.test.ts
0182| session-audit.test.ts
0183| smoke.test.ts
0184| split-audit.test.ts
0185| split-hypothesis.test.ts
0186| types-schema.test.ts
0187| validate.test.ts
0188| validation-codes.test.ts
0189| worker.test.ts
0190| ## 2026-12-13 T013 round 4 与 fix-4 裁定
0191| 
0192| - R4 裁定（commit 3e1c58b，merge 45f310e）：15 条中 10 FIXED / 5 PARTIAL（M-08、R-04、R-05、N-02、N-11，同根 K-01）/ 0 NOT_FIXED；新发现 K-01–K-07 全 CONFIRMED（P0×1、P1×2、P2×3、P3×1）。收敛趋势：R1 P0×7 → R2 P0×9（含部分项）→ R3 P0×4 → R4 P0×1，残余收敛到单一根因。基线门禁全绿（301 unit、18 e2e）。
0193| - 协调员 fix-4 裁定：
0194|   - **K-01 对齐可证性收紧**：移除 csv.ts 对齐检查的无条件豁免。归属字段对齐可证条件：记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前（引号占末列时其前字段可证对齐）；cells < header 的早引号情形同样不可证（变体 F）。不满足→该字段及之后字段归属不可靠。F:80 与探针 Q10 的首行可靠性断言按新契约改写。
0195|   - **K-02/K-03 记录存在性五档证据**：可用记录存在 / 记录存在但被删（引用被删行）/ 文件整体不可用 / 可用文件中无记录 / 归属不明——拆股假设与合成分配组证据按档位措辞；action_type 不可靠时不得断言现金身份、不得呈现全零金额聚合为事实（金额标未知）。
0196|   - **K-04**：limitations 读取 unavailableFiles，整文件不可用与普通解析错误分开表述。**K-05**：确定覆盖与可能覆盖逐行分别措辞（falls / may-fall 按行可靠性）。**K-06**：action_type 值不在枚举内→reliableActionType=false（与日期日历校验同标准）。**K-07**：rowCount 契约对账——整文件限额拒绝时 rowCount = tokenizer 已遇数据记录数（限额+1 封顶计数并在 limitations 注明），字典与代码一致。
0197| - fix-4 后 Astra round 5 定向复审（K 条逐条 + 对齐可证性矩阵）；P0/P1=0 → T014。
0198| 
0199| ## 2026-12-13 T013 fix-4 完成与合并
0200| 
0201| - fix-4 四 commit：`5ecfd8f`（K-01 对齐可证性：tokenizer 输出 fieldCount+unterminatedFieldIndex、移除未终止豁免）、`5d538fb`（K-02/K-03 五档证据、K-05 逐行措辞、K-06 枚举可靠性）、`b58a876`（K-04 limitations、K-07 rowCount 契约、repro 迁移）、`0aca802`（FIX4_REPORT）。K-01–K-07 全修，repro-r4 基线 13 failed/27 passed → 40/40 全绿。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 357/357，e2e 18/18。逐 commit 合并（merge b907549…1a26bb4），树一致。
0202| - 偏离 5 项（FIX4_REPORT §5）协调员接受：Q11/Q13 同根因改写、五档①由有记录路径承载、K-07 已遇计数统一全部整文件拒绝路径、K-05 单一确定性集合保持原措辞、e2e 噪声未入提交。
0203| - 下一步：Astra round 5 定向复审（K-01–K-07 + 5 PARTIAL 逐条裁定、对齐可证性矩阵、五档证据抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0204| 05_code_review/REVIEW_REPORT_R4.md:# P048 ActionAudit — T013 定向复审报告（Round 4）
0205| 05_code_review/REVIEW_REPORT_R4.md:## 1. 元信息
0206| 05_code_review/REVIEW_REPORT_R4.md:## 2. 总评：不可进入发布冻结（NO-GO）
0207| 05_code_review/REVIEW_REPORT_R4.md:## 3. 逐条裁定核实（15 条）
0208| 05_code_review/REVIEW_REPORT_R4.md:## 4. 归属可靠性矩阵抽查汇总
0209| 05_code_review/REVIEW_REPORT_R4.md:## 5. 新发现明细
0210| 05_code_review/REVIEW_REPORT_R4.md:### 5.1 K-01 ragged 多列与未终止引号组合使错误身份重新可信（Astra）
0211| 05_code_review/REVIEW_REPORT_R4.md:### 5.2 K-02 已存在但被删除的拆股记录仍被描述为记录不存在（Astra）
0212| 05_code_review/REVIEW_REPORT_R4.md:### 5.3 K-03 action_type 不可靠时合成分配组仍断言存在现金分配记录（Astra）
0213| 05_code_review/REVIEW_REPORT_R4.md:### 5.4 K-04 整文件不可用事实在 limitations 中退化为普通解析错误（Astra）
0214| 05_code_review/REVIEW_REPORT_R4.md:### 5.5 K-05 确定覆盖与可能覆盖混合时统一描述为可能覆盖（Astra）
0215| 05_code_review/REVIEW_REPORT_R4.md:### 5.6 K-06 未识别 action_type 的 reliableActionType 仍为 true（Astra）
0216| 05_code_review/REVIEW_REPORT_R4.md:### 5.7 K-07 整文件拒绝时 rowCount 与对账契约不一致（协调员新增）
0217| 05_code_review/REVIEW_REPORT_R4.md:## 6. 已查无发现项（避免误报）
0218| 05_code_review/REVIEW_REPORT_R4.md:## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0219| 05_code_review/REVIEW_REPORT_R4.md:## 8. 证据索引
0220| 05_code_review/FIX4_REPORT.md:# P048 ActionAudit T013 fix-4 修复报告
0221| 05_code_review/FIX4_REPORT.md:## 1. 分组提交
0222| 05_code_review/FIX4_REPORT.md:## 2. 逐条修复说明
0223| 05_code_review/FIX4_REPORT.md:### fix4-1（`5ecfd8f`）
0224| 05_code_review/FIX4_REPORT.md:### fix4-2（`5d538fb`）
0225| 05_code_review/FIX4_REPORT.md:### fix4-3（`b58a876`）
0226| 05_code_review/FIX4_REPORT.md:## 3. 回归测试位置与迁移映射
0227| 05_code_review/FIX4_REPORT.md:## 4. 断言改写与理由
0228| 05_code_review/FIX4_REPORT.md:## 5. 与裁定的偏离与实现细化
0229| 05_code_review/FIX4_REPORT.md:## 6. 最终门禁
0230| import { defineConfig } from 'vitest/config';
0231| 
0232| export default defineConfig({
0233|   test: {
0234|     include: ['tests/unit/**/*.test.ts'],
0235|     environment: 'node',
0236|   },
0237| });
0238| ?? evidence/review/astra_output_round5.txt
0239| ?? evidence/review/astra_prompt_round5.md
0240| 
0241| exec
0242| /bin/bash -lc "node_modules/.bin/vitest run --no-cache --configLoader runner > /tmp/r5log 2>&1; tail /tmp/r5log; grep -E 'M-08|R-04|R-05|N-02|N-11|期望|§' 05_code_review/REVIEW_REPORT_R4.md; sed -n '/## 4/,/## 6/p' 05_code_review/FIX4_REPORT.md; ls node_modules/.bin" in /home/hatch/workspace/p048-establishment-r5
0243| exec
0244| /bin/bash -lc "tail /tmp/r5log; grep -nE 'fieldCount|unterminated|noteDropped|rowCount|quote|swallow|reliable' src/io/csv.ts; for f in src/core/{validate,split-audit,distribution-audit,session-audit,audit,evidence}.ts; do echo "'$f; grep -nE '"'reliable|recordExistence|amountsUnknown|unavailableFiles|droppedRows|may fall|falls|counting stopped|usable records only' "'$f; done; head -55 tests/unit/fix4-regressions.test.ts' in /home/hatch/workspace/p048-establishment-r5
0245|  succeeded in 238ms:
0246|      × keeps file order for bars sharing the same instant 398ms
0247|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 178ms
0248|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 126ms
0249|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 198ms
0250|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 186ms
0251|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 194ms
0252|      × never confirms a split without an action record (AA-03 guard) 219ms
0253|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 7546ms
0254|    ❯ split-like hypotheses (T006) (10)
0255|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 214ms
0256| 4:// code (R-26). tokenizeCsv below implements the exact record/quote
0257| 78:  /** Field the error occurred in; its recovered value is unreliable. */
0258| 86:   * K-01): together with unterminatedFieldIndex this is the input to
0259| 88:   * is provable only when fieldCount equals the header field count
0260| 89:   * and the field sits before any unterminated quote.
0261| 91:  fieldCount: number;
0262| 97:   * can mark every polluted field unreliable. An unterminated quote
0263| 98:   * adds its own error and sets unterminatedFieldIndex.
0264| 101:  /** Field index of an unterminated quote; it and every later field are swallowed. */
0265| 102:  unterminatedFieldIndex?: number;
0266| 104:   * Physical lines after startLine swallowed by an unterminated quote
0267| 106:   * unreliable attribution, so swallowed input never vanishes silently.
0268| 108:  swallowedLines: number[];
0269| 112: * The tokenizer error a record is reported under: an unterminated quote
0270| 113: * outranks malformed trailing quotes (it also swallows the file tail);
0271| 115: * fields unreliable for attribution.
0272| 141: * PARSE_STRUCTURE_MISMATCH on malformed trailing quotes).
0273| 144: * - a quote opens a quoted field only at field start (C-02: a quote
0274| 145: *   inside an unquoted field, e.g. symbol AB"CD, is literal text);
0275| 146: *   inside quotes `""` is an escaped quote and separators/delimiters
0276| 148: * - a closing quote followed by a character other than a delimiter,
0277| 150: *   error, the field continues as unquoted text to the next delimiter,
0278| 153: * - a quoted field unterminated at EOF carries a
0279| 160:  // Fast path: no quotes and no CR means records are plain lines.
0280| 166:        fieldCount: cells.length,
0281| 169:        swallowedLines: [],
0282| 183:    let unterminatedFieldIndex: number | undefined;
0283| 184:    let swallowedLines: number[] = [];
0284| 193:          const quote = text.indexOf('"', index);
0285| 194:          if (quote === -1) {
0286| 198:          line += countPhysicalLines(text, segmentStart, quote);
0287| 199:          if (text[quote + 1] === '"') {
0288| 200:            segments.push(text.slice(segmentStart, quote), '"');
0289| 201:            index = quote + 2;
0290| 205:          segments.push(text.slice(segmentStart, quote));
0291| 206:          index = quote + 1;
0292| 213:          unterminatedFieldIndex = cells.length;
0293| 215:            code: 'PARSE_UNTERMINATED_QUOTE', message: 'Quoted field unterminated',
0294| 218:          // Fix-3 M-02: report every physical line the unterminated
0295| 219:          // field swallowed. The line at EOF counts only when it holds
0296| 220:          // characters; a trailing separator inside the quote leaves an
0297| 221:          // empty final line that is not a swallowed record.
0298| 224:          swallowedLines = [];
0299| 225:          for (let swallowed = startLine + 1; swallowed <= lastSwallowedLine; swallowed += 1) {
0300| 226:            swallowedLines.push(swallowed);
0301| 236:              code: 'INVALID_CSV', message: 'Trailing quote on quoted field is malformed',
0302| 259:        records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0303| 266:          records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0304| 274:      records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0305| 276:        records.push({ cells: [''], fieldCount: 1, startLine: line, errors: [], swallowedLines: [] });
0306| 287: * the columns the parser will see — including quoted headers
0307| 445:  // Fix-3 M-07 + fix-4 K-07 rowCount contract: counting and per-row
0308| 448:  // cell is blank. dataRowCount (the manifest rowCount) is the
0309| 450:  // lines excluded, an unterminated record counting once per
0310| 469:        result.dataRowCount + 1 + record.swallowedLines.length,
0311| 483:    // Lines swallowed by an unterminated quote in the header itself
0312| 486:      headerRecord.swallowedLines.length, schema.maxRows + 1,
0313| 547:  const noteDropped = (
0314| 549:    detail?: { tokenized?: TokenizedRecord; swallowed?: boolean },
0315| 554:    // field counts, not just the first), when an unterminated quote
0316| 555:    // swallows it, when the whole physical line was swallowed, or
0317| 558:    // header field count AND the field sits before any unterminated
0318| 559:    // quote's opening position (the quote then occupies the last
0319| 561:    // record). Fix-3 exempted unterminated records from the count
0320| 562:    // check, but an extra cell written before the quote shifts every
0321| 564:    // early-quote case (fieldCount < header, R4 variant F), where
0322| 566:    // unprovable, that field and every field after it are unreliable
0323| 568:    // unprovable count makes every attribution field unreliable.
0324| 569:    const fieldCount = detail?.tokenized?.fieldCount ?? cells.length;
0325| 570:    const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
0326| 577:      if (tokenized.unterminatedFieldIndex !== undefined
0327| 578:        && columnIndex >= tokenized.unterminatedFieldIndex) return false;
0328| 586:    let reliableSymbol = false;
0329| 589:      reliableSymbol = fieldClean('symbol') && value !== undefined;
0330| 590:      symbol = reliableSymbol ? value : undefined;
0331| 593:      reliableSymbol = true;
0332| 598:    const reliableDate = fieldClean(dateField) && dateValue !== undefined;
0333| 605:    // "mistyped" is unreliable attribution, never a known type.
0334| 606:    const reliableActionType = schema.role === 'actions'
0335| 615:      date: schema.role === 'prices' && reliableDate ? dateValue : undefined,
0336| 616:      sessionDate: schema.role === 'intraday' && reliableDate ? dateValue : undefined,
0337| 617:      exDate: schema.role === 'actions' && reliableDate ? dateValue : undefined,
0338| 618:      ...(reliableActionType ? { actionType: actionTypeValue } : {}),
0339| 619:      reliableSymbol,
0340| 620:      reliableDate,
0341| 621:      reliableActionType,
0342| 632:      // Fix-2 N-11: a malformed or unterminated quote drops only its
0343| 635:      // M-02: an unterminated quote keeps CSV semantics (content runs
0344| 636:      // to EOF), but every swallowed physical line also becomes a
0345| 637:      // dropped record with fully unreliable attribution, so the
0346| 638:      // swallowed input propagates conservatively instead of
0347| 643:      noteDropped(cells, sourceRow, primary.code, { tokenized });
0348| 644:      for (const swallowedLine of tokenized.swallowedLines) {
0349| 645:        noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
0350| 651:      noteDropped(cells, sourceRow, 'RAGGED_ROW');
0351| 659:      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
0352| src/core/validate.ts
0353| src/core/split-audit.ts
0354| 221: * unreliable type (N-14 — possibly splits; the window-coverage test
0355| 223: * affect a split factor and are excluded. Scoping uses reliable
0356| 224: * fields only: a reliable symbol different from the check's excludes
0357| 225: * the row, a reliable date outside the window excludes it, and an
0358| 226: * unreliable field is treated as unknown (the row may belong to the
0359| 241:    const inScope = entry.reliableDate && entry.date !== undefined
0360| 249:    // records and rows whose type is unrecognized or unreliable
0361| 251:    if (entry.reliableActionType && entry.actionType !== undefined
0362| 254:    const inScope = entry.reliableDate && entry.exDate !== undefined
0363| 270: * unreliable attribution field is stated as possibly falling in it,
0364| 277:    'may fall in the judged window (attribution unknown)',
0365| 326:      : `The median ${label} ratio falls outside tolerance for the declared ${side.basis} basis.`,
0366| 468:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0367| 498:      unavailableFiles.prices,
0368| 569:  recordExistence: 'usable' | 'dropped' | 'unavailable' | 'absent' | 'unknown';
0369| 711:    recordExistence: 'usable',
0370| 821:    certain && entry.reliableActionType && entry.actionType !== undefined
0371| 823:  const recordExistence: SplitHypothesis['recordExistence'] =
0372| 835:  const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
0373| 845:    : recordExistence === 'unknown'
0374| 868:    recordExistence === 'dropped'
0375| 871:      : recordExistence === 'unknown'
0376| 946:    recordExistence,
0377| 975:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0378| 1001:        unavailableFiles.actions,
0379| src/core/distribution-audit.ts
0380| 61:  /** mObserved with in-interval split factors stripped (R-02); equals mObserved when no split falls in the interval. */
0381| 78:  amountsUnknown: boolean;
0382| 357: * K-05: certain attribution "falls in the interval"; coverage
0383| 358: * resting on an unreliable field "may fall in the interval
0384| 365:    'falls in the interval',
0385| 366:    'may fall in the interval (attribution unknown)',
0386| 455:  // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
0387| 509:  // were dropped; type-unreliable dropped rows (including
0388| 511:  const reliableCashDropped = droppedAffecting.filter(({ entry }) =>
0389| 512:    entry.reliableActionType && entry.actionType !== undefined
0390| 514:  const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
0391| 515:  const amountsUnknown = actions.length === 0;
0392| 516:  const syntheticExplanation = reliableCashDropped.length > 0 && unknownTypeDropped.length === 0
0393| 519:    : reliableCashDropped.length > 0
0394| 528:    observed: amountsUnknown
0395| 535:        + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
0396| 537:    explanation: amountsUnknown
0397| 743:      + (reliableCashDropped.length > 0 && unknownTypeDropped.length === 0
0398| 745:        : reliableCashDropped.length > 0
0399| 811:    amountsUnknown,
0400| 842:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0401| 860:  // dropped action row (cash-typed, unrecognized type, or unreliable
0402| 862:  // with reliable symbol+exDate is attributed to that ex-date and
0403| 864:  // Scoping uses reliable fields only (fix-3 ruling 5): a reliable
0404| 866:  // the symbol is unreliable (M-05), a reliable symbol bounds it to
0405| 867:  // that symbol's checks when the date is unreliable, and a row with
0406| 868:  // neither reliable reaches every check.
0407| 870:    entry.reliableActionType && entry.actionType !== undefined
0408| 877:    if (entry.reliableSymbol && entry.symbol !== undefined
0409| 878:      && entry.reliableDate && entry.exDate !== undefined) {
0410| 901:  // whichever fields are reliable, passed to every member check.
0411| 919:      if (entry.reliableDate && entry.exDate !== undefined
0412| 925:  // Fix-2 N-13: a dropped split record whose ex-date falls in
0413| 932:      const inScope = entry.reliableDate && entry.exDate !== undefined
0414| 948:      const inScope = entry.reliableDate && entry.date !== undefined
0415| 980:      config, unavailableFiles.prices,
0416| src/core/session-audit.ts
0417| 518:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0418| 541:  // reliability contract: a row with reliable symbol+sessionDate is
0419| 544:  // are reliable (ruling 5): a reliable session date bounds the row
0420| 545:  // to that date's session checks across symbols, a reliable symbol
0421| 547:  // reliable reaches every check.
0422| 550:    if (entry.reliableSymbol && entry.symbol !== undefined
0423| 551:      && entry.reliableDate && entry.sessionDate !== undefined) {
0424| 560:      if (entry.reliableDate && entry.sessionDate !== group.sessionDate) continue;
0425| 577:      if (entry.reliableDate && entry.date !== group.sessionDate) continue;
0426| 596:      unavailableFiles.prices,
0427| src/core/audit.ts
0428| 107:  unavailableFiles: Partial<Record<InputManifestEntry['role'], string>>,
0429| 117:  for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
0430| 119:    const code = unavailableFiles[role]!;
0431| 172:  const unavailableFiles = input.unavailableFiles ?? {};
0432| 177:        unavailableFiles,
0433| 181:        unavailableFiles,
0434| 187:        unavailableFiles,
0435| 193:        input.droppedPrices ?? [], unavailableFiles,
0436| 211:    limitations: [...staticLimitations(), ...errorFileLimitations(issues, unavailableFiles, input.manifest)],
0437| src/core/evidence.ts
0438| 123:  const recordNote = hypothesis.recordExistence === 'dropped'
0439| 125:    : hypothesis.recordExistence === 'unknown'
0440| 269:  const amounts = check.amountsUnknown
0441| // T013 fix-4 additional regressions: ruling branches the round-4
0442| // repro set does not cover directly (alignment provability at the
0443| // last column, five-tier record-existence wording, mixed
0444| // certain/possible coverage in split and session evidence,
0445| // limitations for whole-file unavailability, and the rowCount
0446| // limit-cap contract).
0447| import { describe, expect, it } from 'vitest';
0448| import {
0449|   DEFAULT_AUDIT_CONFIG, LIMITS,
0450|   type AuditConfig, type AuditReport,
0451| } from '../../src/core/types';
0452| import { parsePricesCsv } from '../../src/io/csv';
0453| import { handleAuditRequest } from '../../src/worker/audit.worker';
0454| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0455| 
0456| const DECLARED: AuditConfig = {
0457|   ...DEFAULT_AUDIT_CONFIG,
0458|   priceBasis: 'UNADJUSTED',
0459|   volumeBasis: 'UNADJUSTED',
0460|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0461|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0462| };
0463| 
0464| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0465| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0466| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0467| 
0468| function bytes(text: string): ArrayBuffer {
0469|   const encoded = new TextEncoder().encode(text);
0470|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0471| }
0472| 
0473| async function runWorker(
0474|   requestId: string,
0475|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0476| ): Promise<AuditReport> {
0477|   const responses: WorkerResponse[] = [];
0478|   const request: WorkerRequest = {
0479|     type: 'AUDIT',
0480|     requestId,
0481|     config: DECLARED,
0482|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0483|   };
0484|   await handleAuditRequest(request, (r) => responses.push(r));
0485|   const result = responses.find((r) => r.type === 'RESULT');
0486|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0487|   return result.report;
0488| }
0489| 
0490| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0491|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0492| 
0493| const statuses = (report: AuditReport, category: string, symbol?: string) =>
0494|   byCategory(report, category, symbol).map((f) => f.status);
0495| 
0496| 
0497|  succeeded in 23516ms:
0498| 
0499| 
0500|  Test Files  4 failed | 32 passed (36)
0501|       Tests  23 failed | 334 passed (357)
0502|    Start at  05:35:10
0503|    Duration  22.84s (tests 77%, transform 11%, import 10%, worker 2%)
0504| 
0505|     Isolate  36 workers spawned · ~696ms startup each (spawn + environment, per file)
0506|              at least ~7.66s faster with isolate: false — reuses workers across files instead of one per file
0507| 
0508| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 3 报告 `05_code_review/REVIEW_REPORT_R3.md`、修复报告 `05_code_review/FIX3_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0509| **核实方法**：协调员逐条阅读了 Astra 15 条裁定与 6 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：K-01（五变体 + 协调员扩展变体 F）、K-02（双变体）、K-03、K-04、K-05、K-06 均经复现确认，无 REJECTED。协调员另行发现 1 条 Astra 未计入的问题（K-07，Astra 在 §3.1 讨论后未另计缺陷），已复现。协调员另以 28 项探针独立抽查归属可靠性矩阵与新代码面（作用域精确性、措辞、吞并行号、被删日线双通道、文件级不可用三情形、带符号整数、降级方向），27 项对照通过。
0510| 15 条裁定汇总：FIXED 10、PARTIALLY_FIXED 5（M-08、R-04、R-05、N-02、N-11）、NOT_FIXED 0。fix-3 的逐字段可靠性契约在普通组合面上成立（协调员 27 项对照探针与 Astra 25 组矩阵中 20 组正确），残余集中在**未终止引号与列错位的交叉面**：fix-3 偏离①对未终止记录无条件豁免 ragged 对齐检查，引号前已出现的额外列使错位字段仍被当作可靠身份（K-01）。另有两条证据真实性问题：被删拆股记录仍被假设证据描述为记录不存在（K-02）、类型不可靠的合成分配组断言现金身份（K-03）——结论方向保守，但证据陈述超出输入可证明的事实。
0511| 按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。修复须另开全新会话（任务卡纪律），优先级见 §7。
0512| 协调员核实结论与 Astra 一致（10 FIXED / 5 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R3：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 K 项（M-04→K-02、M-06→K-05、N-14→K-06）；同一归属/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回归用例名见 `astra_final_round4.md` §1，此处记协调员核实方式。
0513| | M-08 | **PARTIALLY_FIXED** | 普通 ragged 已修复（探针 Q3/Q4）；未终止引号豁免对齐检查（csv.ts:525-527），ragged+未终止组合仍误归属（K-01，六变体复现） |
0514| | R-04 | **PARTIALLY_FIXED** | 普通畸形与吞行已覆盖；K-01 变体 E 使 X session 误 CONSISTENT |
0515| | R-05 | **PARTIALLY_FIXED** | 区间传播与日期作用域已实现（探针 Q7-Q9）；K-01 变体 C 使被删现金行错误排除 X |
0516| | N-02 | **PARTIALLY_FIXED** | 日历合法性与多字段标记正常；K-01 错位组合直接违反归属可靠性契约 |
0517| | N-11 | **PARTIALLY_FIXED** | 吞并恢复与物理行正确（探针 Q10/Q12）；未终止记录自身错位时错误保留身份（K-01），属同一恢复契约 |
0518| FIX3_REPORT §5 六项偏离复核（协调员与 Astra 一致）：① 未终止记录首行前缀可靠性——部分满足，正常对齐时安全，已多列首行豁免错位保护致 K-01，且协调员扩展变体 F 证明 cells ≤ header 的早引号情形同样不可证对齐（见 §5.1）；② M-09 累计层断链——满足；③ intraday 不合成 session、验证整文件限额按不可用——部分满足，limitations 文件级事实不足（K-04）；④ rowCount 吞并按物理行计——逐行处理范围内满足，整文件拒绝例外未写入契约（K-07）；⑤ 多 tokenizer 错误单 issue——满足；⑥ 日期作用域现金行 may-fall——单一确定性集合内满足，混合集合呈现问题见 K-05。
0519| - **期望**（§6.2–§6.5、§7.4、计划 §0、M-08 裁定）：对齐不可证时全部归属不可靠；未终止记录仅当 cells == header（引号占末列）时保留前缀可靠性，其余情形首行与被吞行同按全不可靠保守传播。
0520| - **期望**（§6.2、§6.5、§7.4、计划 §0）：区分「已提供拆股记录但不可用」「可能存在适用记录（归属不明）」「确无记录」三档措辞；仅当输入足以排除适用记录时才作确定无记录陈述。
0521| - **期望**（§6.3、§6.5、§7.4、计划 §0）：区分「可靠现金类型但金额缺失」与「类型未知、可能涉及现金分配」；无可靠现金记录时金额表述为 unavailable/unknown，不得呈现全零聚合。
0522| - **期望**（§7.4、M-04 文件级证据要求）：limitations 明示被整体拒绝的文件身份、拒绝码、零可用记录及受影响检查范围。
0523| - **问题**：同一检查同时有确定覆盖与可能覆盖的被删行时，全部被描述为 may-fall。方向保守（低估确定性）、RowRef 齐全、无结论错误，但违反 types.ts AffectingDroppedRow 契约「Evidence wording must keep the two apart」与 §7.4 证据精度。
0524| - **期望**（§7.4、计划 §0）：确定与可能覆盖分开陈述并分别关联 RowRef。
0525| - **期望**（§6.5、计划 §0、逐字段可靠性契约）：未通过枚举校验的值标不可靠（原始文本如需诊断另存）；或修订契约明示该标志仅表提取可靠性并同步字典。
0526| - **严重度**：P3｜**状态**：CONFIRMED（复现；Astra §3.1 讨论后未另计缺陷，协调员按字典契约计 P3）
0527| - **期望**（§7.4、M-07 裁定）：或拒绝文件 rowCount 归零保持对账，或在字典与类型注释中明示整文件拒绝例外（rowCount 表文件内记录规模）并统一三种路径。
0528| 以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round4.md` §3、§7 与协调员探针对照组）：
0529| 1. **对齐可证性收紧（K-01，P0）**：未终止记录仅当 cells == header 时保留前缀可靠性，其余全不可靠；六变体（含早引号变体 F）转强断言回归；同步改写 F:80 与字典偏离①表述。此项同时关闭 M-08/R-04/R-05/N-02/N-11 的 PARTIALLY_FIXED。
0530| ## 4. 断言改写与理由
0531| 
0532| | 测试 | 改写 | 理由 |
0533| | --- | --- | --- |
0534| | `fix3-regressions.test.ts` F:80（未终止首行前缀可靠性） | 首行 `symbol='Y'`/`sessionDate` 可靠 → 三标志全不可靠、值不携带 | 裁定 1：3 字段 vs 9 列头对齐不可证；fix-3 偏离①收窄至末列情形 |
0535| | repro-r4 Q10 首行可靠性 | `reliableSymbol/Date: true` → false/false | 同上（3 vs 8 列头） |
0536| | repro-r4 Q11（尾部未终止、他 symbol 不受影响） | Y/Z CONSISTENT → X/Y/Z 全 INDETERMINATE + may-fall 措辞断言 | 同上（3 vs 6 列头）：归属不明到达每个拆股窗口；原断言编码偏离①的精确归属，属同一改写类（派工简报点名 F:80 与 Q10，Q11/Q13 同根因一并改写并在此说明） |
0537| | repro-r4 Q13（偏离①组合） | Y session 由被删行可靠归属创建 → 不再合成 Y 检查；断言改为 X INDETERMINATE + 双行 RowRef + 无 CONSISTENT session + 解析层全不可靠 | 同上（3 vs 9 列头）：归属不明的被删行只降级既有检查，不以猜测身份合成检查 |
````

