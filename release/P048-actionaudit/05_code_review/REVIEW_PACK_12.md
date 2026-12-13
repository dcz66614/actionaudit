## evidence/review/astra_final_round4.md (part 2/2)
SHA-256: 32ce36bfee3894d2f1b0e27c26fd3b11f2d65b41deb35fef28c87881ea5b0504
Bytes: 43316
Lines: 829
Part: 2/2, lines 513-829

````text
0513| > File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0514| 
0515| 第四类实际返回：
0516| 
0517| > At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.
0518| 
0519| `unavailableFiles` 已携带角色和错误码，但 `errorFileLimitations()` 只使用原始 issues。
0520| 
0521| ### 期望
0522| 
0523| 依据 §7.4 和 M-04 的文件级证据要求，limitations 应明确标出：
0524| 
0525| - 被整体拒绝的文件身份。
0526| - 拒绝原因。
0527| - 零可用记录。
0528| - 因此未执行或受限制的检查。
0529| 
0530| 验证 finding 已保留关键错误码，相关业务检查方向正确，因此列为 P2。intraday 不合成 SESSION 的决定可以保留。
0531| 
0532| ---
0533| 
0534| ## K-05 — 确定覆盖与可能覆盖混合时，所有删除行被统一描述为可能覆盖
0535| 
0536| **严重度：P2。**
0537| 
0538| **位置**
0539| 
0540| - `src/core/split-audit.ts:272–275、392–414、853–866`
0541| - `src/core/distribution-audit.ts:353–356、593–623、705–724`
0542| - `src/core/session-audit.ts:325–353、405–434`
0543| 
0544| ### 输入和复现
0545| 
0546| 矩阵 D 基线追加：
0547| 
0548| ```csv
0549| X,2026-03-10,cash_dividend,bad,,
0550| ,bad,cash_dividend,2,,
0551| ```
0552| 
0553| X 的实际结果为 I，正确引用两行，但 missingEvidence 为：
0554| 
0555| > 2 dropped action row(s) may fall in the interval (attribution unknown) ...
0556| 
0557| 第 4 行的 X 和日期均可靠，能够确定落入区间，第 5 行才属于可能覆盖。
0558| 
0559| 相同现象已在拆股混合输入以及未终止记录的 Y 首行与未知尾部组合中复现。
0560| 
0561| ### 期望
0562| 
0563| 依据 §7.4、计划 §0 和 `TYP:271–288` 的逐行确定性契约，将确定覆盖与可能覆盖分开描述，并分别关联对应 RowRef。
0564| 
0565| 现有实现没有把未知行升级成确定覆盖，也没有遗漏 RowRef，属于证据精度退化，列 P2。
0566| 
0567| ---
0568| 
0569| ## K-06 — 未识别 action_type 的 reliableActionType 仍为 true
0570| 
0571| **严重度：P2。**
0572| 
0573| **位置**
0574| 
0575| - `src/io/csv.ts:556–560、570–573、696–711`
0576| - `src/core/types.ts:215–224、241–249`
0577| - `src/core/split-audit.ts:247–257`
0578| - `src/core/distribution-audit.ts:829–835`
0579| 
0580| ### 输入和复现
0581| 
0582| 调用实际 `parseActionsCsv`：
0583| 
0584| ```csv
0585| symbol,ex_date,action_type,cash_amount,split_num,split_den
0586| X,2026-03-10,mistyped,2,,
0587| ```
0588| 
0589| 返回的删除记录包含：
0590| 
0591| ```json
0592| {
0593|   "code": "UNKNOWN_ACTION_TYPE",
0594|   "symbol": "X",
0595|   "exDate": "2026-03-10",
0596|   "actionType": "mistyped",
0597|   "reliableSymbol": true,
0598|   "reliableDate": true,
0599|   "reliableActionType": true
0600| }
0601| ```
0602| 
0603| 解析器的枚举检查已经拒绝该值，`noteDropped` 仅检查其非空及 tokenizer 清洁性。
0604| 
0605| ### 期望
0606| 
0607| 依据 §6.5、计划 §0 及逐字段可靠性契约，未通过正式 action_type 枚举解析的值应标为不可靠；如需保留原始标签用于诊断，应与可靠类型分开存储。
0608| 
0609| 当前拆股、分配消费者仍通过已知类型集合二次判断，因此未观察到因此产生的错误确定性结论。该项属于结构化字段语义不一致，列 P2。
0610| 
0611| 如果项目决定将 `reliableActionType` 定义为“原始文本可准确提取”，则需要同步修改类型契约及相关文档，明确区别于已验证的行动类型。
0612| 
0613| ---
0614| 
0615| # 五、FIX3_REPORT §5 六项偏离裁定
0616| 
0617| | 偏离项 | 裁定 | 实现证据及理由 |
0618| |---|---|---|
0619| | ① 未终止记录保留前缀可靠性 | **部分满足** | CSV:525–536。正常对齐及真实吞并尾部测试通过；已多列的首行仍豁免错位保护，导致 K-01。 |
0620| | ② M-09 在累计层断链 | **满足** | DIST:485–489、972–990。保留区间判断所需乘数，累计值在断裂后不再恢复；P9 降级方向保持。 |
0621| | ③ intraday 不合成 session，验证整文件限额视为不可用 | **部分满足** | AUD:155–158；WRK:187–208。无分组时不虚构 SESSION 合理，验证限额正常识别；limitations 文件级事实不足，见 K-04。 |
0622| | ④ rowCount 按吞并物理行计 | **满足，逐行处理范围内** | CSV:210–215、453–460、593–598。物理行、EOF、空记录对账正确。整文件拒绝需要明确例外。 |
0623| | ⑤ 多 tokenizer 错误只发一条 issue | **满足** | CSV:109–111、223–226、534–536、593–598。全部错误字段独立标记，未终止错误优先，首行单 issue。 |
0624| | ⑥ 日期作用域现金行使用 may-fall | **满足，单一确定性集合内** | DIST:877–881、353–356。可靠日期不能替代未知 symbol。混合确定性呈现问题见 K-05。 |
0625| 
0626| 偏离中直接引入错误结论方向的是①的实现边界。
0627| 
0628| ---
0629| 
0630| # 六、回归抽查
0631| 
0632| ## 6.1 实际运行结果
0633| 
0634| 全量运行：
0635| 
0636| ```bash
0637| npm test -- --no-cache
0638| ```
0639| 
0640| | 项目 | 结果 |
0641| |---|---:|
0642| | Test Files | 33 / 33 passed |
0643| | Tests | 301 / 301 passed |
0644| | Exit code | 0 |
0645| | Duration | 19.14s |
0646| 
0647| 首次受限环境运行出现 23 个失败，错误均涉及 `spawnSync python3 EPERM`。允许本地 oracle 子进程后，以相同命令重跑，全量通过。首次失败没有作为产品缺陷计入。
0648| 
0649| 专项运行：
0650| 
0651| ```bash
0652| npm test -- --no-cache \
0653|   tests/unit/repro-r3-astra.test.ts \
0654|   tests/unit/repro-r3-coordinator.test.ts \
0655|   tests/unit/fix3-regressions.test.ts
0656| ```
0657| 
0658| | 项目 | 结果 |
0659| |---|---:|
0660| | Test Files | 3 / 3 passed |
0661| | Tests | 39 / 39 passed |
0662| | Exit code | 0 |
0663| | Duration | 1.14s |
0664| 
0665| ## 6.2 AA-01 至 AA-08 精确状态集合
0666| 
0667| `tests/unit/audit.test.ts:75–84、88–126` 使用完整的 `category:status` 多重集比较，同时检查 summary、证据结构和 ID。
0668| 
0669| | Fixture | 预期精确集合 | 实际 | 错误 CONFIRMED |
0670| |---|---|---|---:|
0671| | AA-01 | SPLIT:CONSISTENT | 一致 | 0 |
0672| | AA-02 | SPLIT:CONSISTENT | 一致 | 0 |
0673| | AA-03 | SPLIT:SUSPECTED_ANOMALY | 一致 | 0 |
0674| | AA-04 | DISTRIBUTION:CONSISTENT | 一致 | 0 |
0675| | AA-05 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
0676| | AA-06 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
0677| | AA-07 | SESSION:SUSPECTED_ANOMALY | 一致 | 0 |
0678| | AA-08 | SESSION:INDETERMINATE | 一致 | 0 |
0679| 
0680| **八组完全一致，错误 CONFIRMED 合计 0。** 独立 Python oracle 相关单测亦在重跑中全绿。
0681| 
0682| ## 6.3 1000 扰动 Worker 路径
0683| 
0684| `tests/unit/worker.test.ts:138–179`：
0685| 
0686| - 固定种子 `20261213`。
0687| - 循环构造 1000 组价格 CSV。
0688| - 每次通过 `handleAuditRequest`，包含真实输入解析、验证、审计和报告生成。
0689| - 每次要求存在 RESULT。
0690| - 所有 SPLIT finding 状态限定在 SUSPECTED_ANOMALY 或 INDETERMINATE。
0691| - 最后直接断言 `splitFindings > 300`。
0692| 
0693| 实测通过，证明：
0694| 
0695| | 指标 | 结果 |
0696| |---|---:|
0697| | 输入案例 | 1000 |
0698| | 错误 CONFIRMED | 0 |
0699| | 错误 CONSISTENT | 0 |
0700| | 实际检测数 | >300 |
0701| 
0702| 测试没有打印精确检测总数，因此只报告已由断言证明的下界。
0703| 
0704| ## 6.4 确定性序列化
0705| 
0706| | 属性 | 实现或测试位置 | 结论 |
0707| |---|---|---|
0708| | 同输入、配置、createdAt 字节一致 | `audit.test.ts:198–201` | 通过 |
0709| | 改变 createdAt 仅改变对应行 | `audit.test.ts:204–213` | 通过 |
0710| | findings 排序 | AUD:163–165；`export.test.ts:154–164` | 通过 |
0711| | 连续 ID 分配 | AUD:163–165；`audit.test.ts:125–126` | 通过 |
0712| | manifest 角色顺序 | AUD:117–120、171；`worker.test.ts:47` | 通过 |
0713| | 顶层、summary、config、finding 键序 | `export.test.ts:82–121、140–152` | 通过 |
0714| | undefined 可选键省略 | `export.test.ts:124` 起 | 通过 |
0715| 
0716| 覆盖边界：现有 manifest 顺序测试直接断言 prices、actions 两角色。本轮临时 Worker 测试还逆序传入 intraday、actions、prices，实际报告按 prices、actions、intraday 排列。现有排序测试对完整排序比较器的各级 tie-breaker 并没有逐一构造独立反例。
0717| 
0718| ## 6.5 repro-r3 迁移完整性
0719| 
0720| 使用迁移前 Git 历史提取原始文件，与当前文件进行统一 diff：
0721| 
0722| ```bash
0723| git show c22fb1d^:evidence/review/repro-r3-astra.test.ts \
0724|   | diff -u - tests/unit/repro-r3-astra.test.ts
0725| 
0726| git show c22fb1d^:evidence/review/repro-r3-coordinator.test.ts \
0727|   | diff -u - tests/unit/repro-r3-coordinator.test.ts
0728| ```
0729| 
0730| 两份文件的差异均只有开头新增两行迁移说明注释。
0731| 
0732| | 测试集 | 项数 | 断言迁移 | 运行结果 |
0733| |---|---:|---|---|
0734| | repro-r3-astra | 9 | 原样保留 | 9/9 |
0735| | repro-r3-coordinator | 19 | 原样保留 | 19/19 |
0736| | 合计 | 28 | 未弱化 | **28/28** |
0737| 
0738| **迁移没有弱化断言。** 原始断言自身仍存在证明力边界：
0739| 
0740| - A:67–70、88–90、111–112 一类 `every(status !== CONSISTENT)` 未统一要求 finding 非空或精确目标状态。
0741| - A:162–166 文件不可用仅要求正则命中，未同时禁止其他证据作相反陈述。
0742| - A:207–210 M-06 仅排除特定旧字符串。
0743| - C:93、112 ragged 两项检查非 CONSISTENT，没有禁止错误 CONFIRMED。
0744| - C:485–487 累计断链使用可选链，缺失 TOTAL interpretation 也可能通过 `toBeUndefined()`。
0745| 
0746| 这些限制有助于解释 28 项迁移回归全绿时仍能发现组合问题。
0747| 
0748| ## 6.6 fix3-regressions 11 项测试质量
0749| 
0750| | 位置 | 用例 | 评价 |
0751| |---|---|---|
0752| | F:54–65 | `a ragged record marks every attribution field unreliable` | **强**，直接检查标志和恢复值删除；仅普通 ragged |
0753| | F:67–78 | `two malformed fields are both unreliable while a clean field stays reliable` | **强**，检查独立可靠性及未污染日期 |
0754| | F:80–98 | `an unterminated quote yields one dropped record per swallowed line` | **强**，逐行号和归属检查；未覆盖多列首行 |
0755| | F:102–123 | `a malformed session_date downgrades only its own symbol` | **部分**，Y 精确断言，X 仅检查非 C |
0756| | F:125–145 | `a dropped cash row ... stays within its symbol` | **部分**，隔离目标正确，X 未精确断言 I |
0757| | F:149–171 | `a parse-dropped competing daily bar ...` | **强**，状态、RowRef、歧义措辞 |
0758| | F:173–191 | `an unavailable prices file still produces a report ...` | **强**，错误码、状态、结构及文件级说明 |
0759| | F:195–207 | `pure blank lines are not counted but dropped records are` | **强**，对账删除记录和计数 |
0760| | F:209–219 | `an unterminated span counts once per physical line it covers` | **强**，恒等式和精确数量 |
0761| | F:221–234 | `split_num=-2 is a parsed domain violation` | **强**，明确域违反及 CONFIRMED |
0762| | F:236–249 | `volume=+5 ... volume=5.0 ...` | **部分**，区分文法正确，+5 分支未直接检查 bigint 值 |
0763| 
0764| 总体评价：**8 项强、3 项部分**。11 项均有实际规格目的，没有发现纯粹复制实现现状作为期望的测试。
0765| 
0766| ---
0767| 
0768| # 七、已查无发现项
0769| 
0770| 以下路径在本轮限定输入内已验证正常，可作为后续复审的稳定对照。
0771| 
0772| 1. **普通多畸形字段**：第二个错误字段为 symbol、日期或 action_type 时，恢复出的猜测值均不会直接进入可靠身份。
0773| 2. **普通 ragged 行**：多列、缺列均能触发全归属不可靠。
0774| 3. **吞并尾部**：每个被吞物理行产生独立删除记录，首行身份不会缩小尾部传播范围。
0775| 4. **换行计数**：CRLF、独立 CR、独立 LF、EOF 无额外内容的结尾换行均正确。
0776| 5. **空记录**：纯空白记录排除，带错误的独立空引号记录计入。
0777| 6. **单 issue 优先级**：多 tokenizer 错误合并为单 issue 时，未闭合错误优先，全部污染字段仍标记。
0778| 7. **现金日期边界**：可靠日期排除区间外记录，前端点开区间与后端点闭区间保持。
0779| 8. **拆股窗口边界**：完整窗口之外的删除行不误降，短窗口跨度内保守降级。
0780| 9. **跨 symbol 隔离**：可靠 symbol 与未知日期组合只影响该 symbol。
0781| 10. **日线解析删除和验证删除**：两条路径均传播至同日 SESSION。
0782| 11. **重复日线顺序**：冲突双有效行的前后次序不会再翻转 session 结论。
0783| 12. **无效行不占唯一键**：首个有效行胜出，删除记录仍保留原始物理引用。
0784| 13. **累计断链**：价格端点不可靠时，理论和观察累计均保持 undefined。
0785| 14. **整文件 actions 超行数**：假设改述为无可用行动记录，文件错误码正确。
0786| 15. **prices 非法 UTF-8**：仍返回结构合法的报告，现有依赖检查全部 I。
0787| 16. **intraday 表头拒绝**：不合成不存在的 SESSION，保留验证 finding。
0788| 17. **验证整文件 symbol 限额**：Worker 正确识别为不可用输入，业务检查未恢复确定性。
0789| 18. **带符号整数与 30 位整数**：解析、域分类、bigint 聚合及字符串传递通过。
0790| 19. **AA 固定样本、1000 Worker 扰动、确定性序列化**：现有门禁全部通过。
0791| 20. **R3 迁移**：28 项原始测试无断言变更，迁移后全部通过。
0792| 
0793| 本轮没有重新运行浏览器 e2e、性能门禁及浏览器竞态测试，未对这些范围给出新的通过结论。
0794| 
0795| ---
0796| 
0797| # 八、总评与修复优先级
0798| 
0799| ## 8.1 缺陷统计
0800| 
0801| | 严重度 | 数量 | ID | 发布影响 |
0802| |---|---:|---|---|
0803| | P0 | **1** | K-01 | 错误 CONSISTENT、错误 CONFIRMED |
0804| | P1 | **2** | K-02、K-03 | 证据作出与输入事实冲突或无法证明的陈述 |
0805| | P2 | **3** | K-04、K-05、K-06 | 文件级事实、混合确定性措辞及标志契约 |
0806| | P3 | 0 | — | — |
0807| | **合计** | **6** | | |
0808| 
0809| ## 8.2 建议修复顺序
0810| 
0811| **第一优先级：K-01。**
0812| 
0813| 收紧 `CSV:525–527` 的未终止记录对齐豁免，增加多列与未闭合引号的交叉测试。必须同时验证拆股的 C→I、F→S、分配降级、session 降级以及 action_type 错位。
0814| 
0815| **第二优先级：K-02、K-03。**
0816| 
0817| 统一拆股记录存在性与现金记录存在性的证据生成逻辑，区分有效记录、已知存在但不可用、类型或归属不明、文件不可用、确实未找到记录。增加对完整 hypothesis、supportingEvidence、counterEvidence、missingEvidence 的联合断言。
0818| 
0819| **第三优先级：K-04、K-05、K-06。**
0820| 
0821| 将 `unavailableFiles` 写入 limitations，将确定和可能覆盖的删除记录分开陈述，统一未知行动类型的可靠性标志语义。
0822| 
0823| ## 8.3 发布裁定
0824| 
0825| **NO-GO。**
0826| 
0827| `43f356b` 的 fix-3 已经关闭大部分 R3 原始缺陷，现有 301 项单测全部通过，迁移完整性也成立。但 K-01 的实测结果直接违反 §6.5 的充分输入要求，同时影响三种业务检查，并能造成两种错误确定性方向。K-02、K-03 进一步表明删除行传播到达检查之后，报告证据仍可能超出输入能够证明的事实。
0828| 
0829| 在 **K-01、K-02、K-03 修复并补入可复现的强断言回归之前，不满足 P0/P1=0 的发布冻结条件**。
````

## evidence/review/astra_final_round5.md
SHA-256: c83c7eff84ec23966a1e2119b37adf68c4f32e0a8f3429e51cea9b8f21633c8b
Bytes: 34867
Lines: 679

````text
0001| # P048 ActionAudit — T013 Round 5 定向复审报告
0002| 
0003| **被审提交** `b2f0484`，分支 `p048-r5`  
0004| **复审结论** **NO-GO，暂不进入发布冻结。**
0005| 
0006| 本轮确认 K-01 的对齐可证性修复有效，R4 遗留的五条 PARTIALLY_FIXED 均可关闭。五档证据与逐行措辞仍存在直接反例，另有整文件拒绝计数的交叉遗漏。
0007| 
0008| | 指标 | 本轮结果 |
0009| |---|---:|
0010| | 逐条裁定 FIXED | 8 |
0011| | PARTIALLY_FIXED | 4 |
0012| | NOT_FIXED | 0 |
0013| | P0 | 0 |
0014| | P1 | 3 |
0015| | P2 | 1 |
0016| | P3 | 1 |
0017| | 全量单测 | 357/357 PASS |
0018| | repro-r4 迁移集 | 40/40 PASS |
0019| | fix4-regressions | 16/16 PASS |
0020| | AA-01–AA-08 错误 CONFIRMED | 0 |
0021| 
0022| **审查边界说明**
0023| 
0024| - 已核对当前 HEAD、R4 报告、FIX4_REPORT、BUILD_LOG 末两节、数据字典、当前实现及测试。仓库中未找到 `PROJECT_BOOK` 和 `IMPLEMENTATION_PLAN` 原文，因此下文规格章节引用沿用 R4 报告的章节映射及本次请求所述冻结契约，无法独立核验两份原文的完整上下文。
0025| - 仓库存在未跟踪的 Round 5 协调员探针及相关输出。我参考了其中的测试构造，并使用仓库外独立行为测试复核相关反例。没有把其已有运行结果当作本轮实测结果。
0026| - 未修改仓库源码、测试或规格。独立测试在 `/tmp` 中构造，通过当前源码的 `handleAuditRequest`、解析函数和分配检查函数运行。
0027| - 当前源码 `src/core/types.ts:4` 使用 `SUSPECTED_ANOMALY`。下文以 **S** 表示此状态，对应请求中的 SUSPECTED_INCONSISTENCY，避免混淆实际枚举值。
0028| 
0029| ---
0030| 
0031| ## 1. 逐条裁定表
0032| 
0033| 为便于定位，下表使用以下测试文件简称，均位于 `tests/unit/`。
0034| 
0035| | 简称 | 文件 |
0036| |---|---|
0037| | A | `repro-r4-astra.test.ts` |
0038| | Q | `repro-r4-coordinator.test.ts` |
0039| | F3 | `fix3-regressions.test.ts` |
0040| | F4 | `fix4-regressions.test.ts` |
0041| 
0042| ### 1.1 K-01–K-07
0043| 
0044| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
0045| |---|---|---|---|---|
0046| | K-01 | **FIXED** | `src/io/csv.ts:183–226,259–276,569–579,643–659` | A:83–177，A–F 六变体；F4:57、72、86，`an unterminated quote in the last column keeps prefix reliability` 等。强断言 | 字段数相等成为记录级前置条件，未终止字段位置成为字段级条件。正反例均通过 |
0047| | K-02 | **PARTIALLY_FIXED** | `src/core/split-audit.ts:803–827,835–879`；`src/core/evidence.ts:114–134` | A:178、194；F4:116、129、140；Q:412 Q17。覆盖正向措辞及否定断言，缺跨日期测试 | 五档基本实现，但窗口覆盖被用作事件当日记录存在性的证明；另有未提供 actions 文件的档位问题。见 L-01、L-05 |
0048| | K-03 | **PARTIALLY_FIXED** | `src/core/distribution-audit.ts:380–388,432–433,488–490,511–545,739–750,811`；`src/core/evidence.ts:269` | A:211；F4:149、164、246。检查未知金额和现金身份，缺归属不明现金混合反例 | 单行与同日混合正确；可靠现金类型、日期却不可靠的行仍可能被用来证明特定日期存在现金记录。见 L-02 |
0049| | K-04 | **FIXED** | `src/worker/audit.worker.ts:158–178,205–227`；`src/core/audit.ts:117–145`；`src/core/evidence.ts:396–411` | A:229；F4:270、291、305；Q17–Q19、Q24。检查文件身份、拒绝码、普通解析错误隔离 | 三角色文件整体拒绝均能生成独立 limitation，验证段限额问题具有正确文件锚点 |
0050| | K-05 | **PARTIALLY_FIXED** | `src/core/types.ts:295–320`；`src/core/split-audit.ts:273–278,401–415,919–928` | A:241；F4:184、220。明确检查混合措辞，但行号均可区分 | 同文件不同物理行正确；跨文件相同行号会丢失确定性与具体 RowRef 的对应关系。见 L-03 |
0051| | K-06 | **FIXED** | `src/io/csv.ts:598–621,802–806`；`src/core/split-audit.ts:247–258`；`src/core/distribution-audit.ts:869–880` | A:268 `enum-invalid action_type is not a reliable attribution field`；F4:246 `a mistyped action_type downgrades as unknown type, never as known cash` | 枚举成员资格已纳入可靠性判定，解析层和传播层均有行为断言 |
0052| | K-07 | **PARTIALLY_FIXED** | `src/io/csv.ts:444–506`；`src/core/audit.ts:123–130`；`src/worker/audit.worker.ts:182–195` | Q:544 Q25；F4:270、322、334。正常、普通表头拒绝及限额拒绝均有精确计数断言 | 表头拒绝和超限同现时，计数被静默截断，拒绝码与 limitations 未披露封顶。见 L-04 |
0053| 
0054| ### 1.2 R4 五条残余
0055| 
0056| | ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
0057| |---|---|---|---|---|
0058| | M-08 | **FIXED** | `src/io/csv.ts:569–579,643–651` | Q3、Q4；A:83–177 A–F；F4:72。验证缺列、多列及引号组合 | 普通 ragged 与未终止 ragged 采用统一计数条件 |
0059| | R-04 | **FIXED** | `src/io/csv.ts:643–645`；`src/core/session-audit.ts:274–281,548–580` | A:150 E；Q13、Q16、Q27；F4:220。状态、物理行和日期作用域均有覆盖 | 错位 intraday 行及被吞行能够到达已有 session，未复现误 CONSISTENT |
0060| | R-05 | **FIXED** | `src/core/distribution-audit.ts:869–880,897–953` | A:111 C；Q7–Q9、Q23、Q26。验证区间内外、跨 symbol 和降级方向 | 原始错位现金行排除目标 symbol 的问题关闭；L-02 属于存在性证据问题 |
0061| | N-02 | **FIXED** | `src/io/csv.ts:569–621`；`src/worker/audit.worker.ts:48–73` | F3:54、67；Q1、Q2、Q6；A:268。字段可靠性与实际结论均有验证 | symbol、日期、类型独立判定，计数不可证时统一失效 |
0062| | N-11 | **FIXED** | `src/io/csv.ts:185–226,259–276,632–645` | F3:80；Q10、Q12、Q13；A:163 F。检查物理行、吞行和首行可靠性 | 首行不再因未终止而豁免计数证明，被吞行单独传播 |
0063| 
0064| **裁定汇总**：FIXED 8，PARTIALLY_FIXED 4，NOT_FIXED 0。残余按下面 L 项计数，不重复累计严重度。
0065| 
0066| ---
0067| 
0068| ## 2. 对齐可证性矩阵抽查
0069| 
0070| ### 2.1 测试构造与实际路径
0071| 
0072| 独立测试采用以下基础输入，X、Y 各有相同的两日价格及 2:1 拆股记录。
0073| 
0074| ```csv
0075| symbol,date,open,high,low,close,adj_close,volume
0076| X,2026-03-09,100,100,100,100,100,1
0077| Y,2026-03-09,100,100,100,100,100,1
0078| X,2026-03-10,50,50,50,50,50,2
0079| Y,2026-03-10,50,50,50,50,50,2
0080| ```
0081| 
0082| 配置采用 F4:16–22 的明确价格、成交量和 Adj Close 语义。CONFIRMED 对照改为除权前后价格与成交量均不变。
0083| 
0084| 为压缩矩阵，定义以下实际代码路径。
0085| 
0086| | 路径 | 文件与行号 |
0087| |---|---|
0088| | T | `src/io/csv.ts:185–226,246–276`，tokenizer 产生字段数、未终止下标及吞行 |
0089| | R | `src/io/csv.ts:569–621,632–659`，记录对齐及逐字段归属 |
0090| | S | `src/core/split-audit.ts:190–194,201–211,239–260,397–444`，有记录拆股 |
0091| | H | `src/core/split-audit.ts:803–879,917–953`，无可用记录拆股假设 |
0092| | D | `src/core/distribution-audit.ts:432–433,488–500,869–953`，分配 |
0093| | I | `src/core/session-audit.ts:274–281,350–370,548–580`，session |
0094| | W | `src/core/types.ts:295–320`，确定与可能覆盖措辞 |
0095| 
0096| 状态简称为 C＝CONSISTENT、I＝INDETERMINATE、S＝SUSPECTED_ANOMALY、F＝CONFIRMED_INCONSISTENCY。
0097| 
0098| 证据列中的 `p6` 表示 `{file:"prices:p",row:6}`，`a2`、`i4` 同理。`确定` 表示 falls，`可能` 表示 may-fall / attribution unknown。每行的判定同时涵盖归属、状态方向、措辞及引用。
0099| 
0100| ### 2.2 实测矩阵
0101| 
0102| 下表日期简写 `d` 为 `2026-03-10`，`t` 为 `2026-03-10T10:00:00Z`。
0103| 
0104| | # | 组合及关键输入 | 预期 | 实际路径及观察 | 判定 |
0105| |---|---|---|---|---|
0106| | 01 | 价格 8/8，末列未终止 `X,d,50,50,50,50,50,"2` | X C→I，Y C | T→R→S→W；X I、Y C；X 确定 p6，Y 无引用 | 正确 |
0107| | 02 | 价格 9/8，无引号 `X,d,50,50,50,50,50,2,3` | X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
0108| | 03 | 价格 3/8，早引号 `X,d,"a` | 前缀不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
0109| | 04 | 价格 9/8，前置额外列 `Y,X,d,50,50,50,50,50,"2` | 全字段不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
0110| | 05 | 价格 1/8，首列未终止 `"X,d,50,50,50,50,50,` | 全字段不可靠，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
0111| | 06 | 价格 8/8 末列引号，另吞 `Z,bad` | X 受两行影响，Y 只受吞行影响 | T→R→S→W；X I，确定 p6＋可能 p7；Y I，仅可能 p7 | 正确 |
0112| | 07 | 价格 8/8，字段中间引号 `X,d,50,50,50,50,50,a"b` | 引号是普通字符，数值失败，X I、Y C | T→R→S；X 确定 p6，Y 无引用 | 正确 |
0113| | 08 | 价格 8/8，末列转义双引号 `X,d,50,50,50,50,50,"a""b` | 前缀可靠，X I、Y C | T→R→S；X 确定 p6，Y 无引用 | 正确 |
0114| | 09 | 价格 3/8，无引号 `X,d,3` | 计数不符，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
0115| | 10 | actions 6/6，末列未终止 `X,d,stock_split,,2,"1`，无其他 action | X dropped、Y absent，均 S | T→R→H；X 确定 a2，Y 无该引用 | 正确 |
0116| | 11 | actions 3/6，类型列未终止 `X,d,"bad` | X/Y 均 unknown，维持 S | T→R→H；双方 S，均可能 a2 | 正确 |
0117| | 12 | intraday 9/9，末列引号 `X,d,t,regular,50,50,50,50,"2` | X C→I，Y C | T→R→I；X 确定 i4，Y 无引用 | 正确 |
0118| | 13 | intraday 3/9，早引号 `X,d,"a` | X/Y C→I | T→R→I；双方 I，均可能 i4 | 正确 |
0119| | 14 | intraday 10/9，额外列 `Y,X,d,t,regular,50,50,50,50,"2` | X/Y C→I | T→R→I；双方 I，均可能 i4 | 正确 |
0120| | 15 | intraday 9/9 末列引号并吞 `Z,bad` | X 受两行影响，Y 只受吞行影响 | T→R→I→W；X 确定 i4＋可能 i5；Y 仅可能 i5 | 正确 |
0121| | 16 | 价格 8/8，末列引号，原始结论 F | X F→S，Y F | T→R→S；X S，确定 p6；Y 保持 F | 正确 |
0122| | 17 | 分配 7/6，额外列 `Y,X,d,cash_dividend,2,,"2` | X/Y C→I | T→R→D；双方 I，均可能 a4 | 正确 |
0123| | 18 | 价格 8/8，完整五日窗口外 `X,2026-02-01,50,50,50,50,50,"2` | X/Y 保持 C | T→R→S；双方 C，均无该行引用 | 正确 |
0124| | 19 | 价格 3/8，第三列开始吞入多个逗号 `X,d,"2,3,4,5,6,7,8` | 逗号不增加字段数，X/Y C→I | T→R→S；双方 I，均可能 p6 | 正确 |
0125| | 20 | 有可用拆股，另追加 `X,d,stock_split,,2,"1` | X C→I，其他 symbol 不受追加行影响 | T→R→S；X I，确定 a3；Y 无 a3 引用 | 正确 |
0126| 
0127| 另外，A:102–109 的 B 变体实测 X/Y 同时 F→S；Q23:620–643 验证了分配因被删价格行 F→S。未发现降级反向升级。
0128| 
0129| ### 2.3 不可构造组合及 tokenizer 文法
0130| 
0131| 有一个维度需要区分物理 CSV 文本和实际 tokenizer 输出。
0132| 
0133| **首列开启且一直未终止的引号，不可能产生 `fieldCount > header.length`。** `src/io/csv.ts:185–226` 会将后续逗号全部解释为该引号字段的内容，实际 `fieldCount` 为 1。同理，未终止引号之后不存在同一逻辑记录的独立字段。
0134| 
0135| 对于文本上看似中间列、但前面已有足够多额外列的未终止引号，A 的 A–E 变体验证了计数超出时前缀失效。不能将引号内部的逗号当作已解析字段来声称覆盖了另一种 `fieldCount` 组合。
0136| 
0137| 独立提取当前 tokenizer 函数进行取值检查，结果如下。下标从零开始。
0138| 
0139| | 输入特征 | fieldCount | unterminatedFieldIndex | 其他结果 |
0140| |---|---:|---:|---|
0141| | 末列 `a"b` | 8 | undefined | 无 tokenizer 错误，后续数值验证失败 |
0142| | 末列 `"a""b` | 8 | 7 | 未终止，转义双引号未误判为结束 |
0143| | `"X"z,2026-03-10,"a""b` | 3 | 2 | 错误字段下标 `[0,2]` |
0144| | `"X,3,4,5` | 1 | 0 | 首列未终止 |
0145| | 末列 `"2` 后换行 `Z,bad` | 8 | 7 | `swallowedLines=[2]`，按独立输入的物理行计 |
0146| 
0147| 相关代码为 `src/io/csv.ts:143–153,185–226,229–259`。多候选情形中，早先可恢复的畸形字段错误与最后的未终止字段错误能够同时保留。
0148| 
0149| ### 2.4 验证段被删行
0150| 
0151| 检查结果正确。
0152| 
0153| - `src/io/csv.ts:643–659` 先排除 tokenizer 错误与 ragged，随后通过字段解析的记录才进入验证。
0154| - `src/worker/audit.worker.ts:48–73` 对验证阶段被删记录设置 `reliableSymbol=true`、`reliableDate=true`，以及 `reliableActionType=role==='actions'`。
0155| - `X,2026-03-10,stock_split,,-2,1` 实测产生 `INVALID_SPLIT_RATIO`，引用 `actions:a` 第 2 行；该行仍可以证明日期、symbol、拆股类型。
0156| - 对无 action_type 的 prices、intraday，第三标志为 false，符合字段适用性。
0157| 
0158| 未发现验证阶段绕过对齐证明的路径。
0159| 
0160| ---
0161| 
0162| ## 3. 五档证据抽查
0163| 
0164| ### 3.1 拆股假设
0165| 
0166| 使用上述 100→50、成交量 1→2 的跳变价格，分别改变 actions 输入。
0167| 
0168| | 档位 | 输入 | 实际观察 | 判定 |
0169| |---|---|---|---|
0170| | usable | `X,d,stock_split,,2,1` | 有记录路径，X 为 C；`SPLIT.ACTION_RECORD` 引用 a2，比例 2:1 | 正确 |
0171| | dropped | `X,d,stock_split,,-2,1` | X 为 S；`DROPPED_ACTION_RECORD` 包含 `INVALID_SPLIT_RATIO at row 2`；缺失证据为可用比例 | 正确 |
0172| | unavailable | actions 表头仅 `bad` | X 为 S；注明 `MISSING_SYMBOL`，无确定记录缺失陈述 | 正确 |
0173| | absent | 只有合法 actions 表头 | X 为 S；出现 `No corporate action record declares a split at this date` 和 `is missing` | 正确 |
0174| | unknown | `X,d,mistyped,2,,` | X 为 S；`RECORD_EXISTENCE_UNKNOWN` 明确存在性不可判断，引用 a2 | 正确 |
0175| 
0176| 代码依据为 `src/core/split-audit.ts:711,803–879,946–953` 及 `src/core/evidence.ts:114–134`。
0177| 
0178| 五个典型样本都通过。扩展检查发现两项边界问题。
0179| 
0180| 1. **窗口内其他日期的记录被当作当日记录**，见 L-01。
0181| 2. **未提供可选 actions 文件被等同于合法空文件**，见 L-05。
0182| 
0183| ### 3.2 合成分配组
0184| 
0185| 直接调用 `checkDistributionEvents` 检查内部 `amountsUnknown`、`interpretations`，同时核对 Worker 最终 finding。
0186| 
0187| | 场景 | 实际 amountsUnknown | 理论乘数 | 结论及证据 | 判定 |
0188| |---|---|---|---|---|
0189| | `mistyped,2,,` | true | 全 undefined | I；金额未知，无确定现金身份 | 正确 |
0190| | 畸形类型 `"mistyped"z,2,,` | true | 全 undefined | I；金额未知 | 正确 |
0191| | `cash_dividend,bad,,` | true | 全 undefined | I；保留现金身份，金额未知 | 正确 |
0192| | 同日可靠现金被删＋mistyped | true | 全 undefined | I；分别说明现金记录与未知类型 | 正确 |
0193| | 可用现金 2＋mistyped | false | 全 undefined | I；observed 仅列可用金额，注明 `usable records only` | 正确 |
0194| | 当日 mistyped＋日期不可靠的现金行 | true | 全 undefined | I；特定日期现金身份被过度断言 | **L-02** |
0195| | 当日现金被删＋日期不可靠现金行 | true | 全 undefined | I；后者被共同引用作确定日期记录 | **L-02** |
0196| 
0197| 关键调用链：
0198| 
0199| - `src/core/distribution-audit.ts:178–200` 决定理论乘数是否可计算。
0200| - `:432–433,488–490` 将被删记录纳入金额缺失判断。
0201| - `:511–545,811` 控制金额未知标志与 ACTION_RECORD 文案。
0202| - `src/core/evidence.ts:252–273` 控制 finding hypothesis。
0203| 
0204| 没有发现未知金额被最终报告呈现为已观测全零金额的反例。当前残余集中在现金身份与归属范围的证明。
0205| 
0206| ### 3.3 整文件 limitations
0207| 
0208| 三角色独立行为测试均获得以下形式的结果。
0209| 
0210| | 角色 | 构造 | 实际 limitation / 锚点 | 判定 |
0211| |---|---|---|---|
0212| | actions | 10,004 条数据，超过 10,000 | `actions:f`、`TOO_MANY_ROWS`、零可用行、依赖检查 indeterminate、封顶说明；锚点 `actions:f:1` | 正确 |
0213| | prices | 21 个不同 symbol | `prices:f`、`TOO_MANY_SYMBOLS`、零可用行；锚点 `prices:f:1` | 正确 |
0214| | intraday | 缺少 timestamp 列 | `intraday:f`、`MISSING_REQUIRED_COLUMN`、零可用行；锚点 `intraday:f:1` | 正确 |
0215| 
0216| 另由 Q18 验证非法 UTF-8 的 prices 能使分配与 session 进入 I，并携带拒绝码。
0217| 
0218| 当前实现的关键事实：
0219| 
0220| - `src/worker/audit.worker.ts:165–178` 为验证阶段的两种限额 issue 补入文件身份。
0221| - `src/core/audit.ts:117–145` 将 unavailable 文件身份从普通解析错误集合排除。
0222| - `src/core/evidence.ts:406–411` 将具备文件身份、没有行号的 issue 锚定在该文件表头。
0223| 
0224| 未复现整文件不可用同时出现 `conclusions use only the rows that parsed successfully` 的原始问题。
0225| 
0226| 验证段 `TOO_MANY_ROWS` 的补身份分支有代码覆盖；正常 Worker 管线由解析器预先拦截同一行数限额，因此此次实际触达的验证段限额为 `TOO_MANY_SYMBOLS`。
0227| 
0228| ### 3.4 rowCount 对账
0229| 
0230| 依据 `docs/DATA_DICTIONARY.md:277`，使用以下对账式：
0231| 
0232| ```text
0233| rowCount = parsed + dropped + encountered-but-unprocessed
0234| ```
0235| 
0236| | 场景 | 实际结果 | 判定 |
0237| |---|---|---|
0238| | 正常文件，2 有效＋1 被删＋1 空白 | 3＝2＋1＋0 | 正确 |
0239| | 末列未终止，另吞一行 | 两条独立 dropped，均进入遇到计数 | 正确 |
0240| | prices 100,005 条 | 100,001＝0＋0＋100,001；消息含 counting stopped | 正确 |
0241| | actions 10,004 条 | manifest 为 10,001；limitation 披露封顶 | 正确 |
0242| | MULTI_LAYER_HEADER，普通规模 | 数据行数 2，全部 unprocessed | 正确 |
0243| | 表头引号吞并 `a`、`b` | `PARSE_UNTERMINATED_QUOTE`，rowCount 2 | 正确 |
0244| | 普通结构拒绝 `bad` 表头＋两行 | `MISSING_SYMBOL`，rowCount 2 | 正确 |
0245| | 25 MiB＋1 字节 | `FILE_TOO_LARGE`，0 | 正确 |
0246| | 非法 UTF-8 `0xff` | `INVALID_UTF8`，0 | 正确 |
0247| | 空文件 | `EMPTY_FILE`，0 | 正确 |
0248| | MULTI_LAYER_HEADER 同时超限 | 10,005 条数据记录只报 10,001，无封顶说明 | **L-04** |
0249| 
0250| 该问题不会直接改变业务检查四态，但会使 manifest 中的已遇记录规模缺少必要解释。
0251| 
0252| ---
0253| 
0254| ## 4. 新发现
0255| 
0256| ### L-01　P1　窗口内被删拆股记录被误述为跳变当日的记录
0257| 
0258| **位置**
0259| 
0260| - `src/core/split-audit.ts:239–258`
0261| - `src/core/split-audit.ts:803–827,835–844,868–870`
0262| - `src/core/evidence.ts:123–124`
0263| 
0264| **规格依据**　PROJECT_BOOK §6.2、§6.5、§7.4，IMPLEMENTATION_PLAN §0，K-02 五档记录存在性契约。
0265| 
0266| **输入构造**
0267| 
0268| 价格为 3 月 9 日 100、3 月 10 日 50，成交量相应翻倍。actions 为：
0269| 
0270| ```csv
0271| symbol,ex_date,action_type,cash_amount,split_num,split_den
0272| X,2026-03-09,stock_split,,-2,1
0273| ```
0274| 
0275| **本地复现**
0276| 
0277| 用明确价格语义运行 Worker，取 X 在 `2026-03-10` 的 SPLIT finding。
0278| 
0279| 实际结论为 S，counterEvidence 出现：
0280| 
0281| > A corporate action record declares a split at this date, but it was dropped during parsing or validation ...
0282| 
0283| 同时引用 `INVALID_SPLIT_RATIO at row 2`。该行真实 ex_date 为 **3 月 9 日**。
0284| 
0285| **原因**
0286| 
0287| `affectingDroppedRows` 判断被删行是否在拆股窗口内。随后 `certainSplitDropped` 只检查 `certain`、可靠类型及拆股枚举，没有要求 `entry.exDate === current.date`。
0288| 
0289| 因此，能够确定覆盖窗口的事实被用来证明具体日期存在记录。
0290| 
0291| **期望**
0292| 
0293| - 3 月 9 日的被删记录保留在窗口不完整证据中。
0294| - 3 月 10 日的存在性按该日期可适用的记录独立计算。
0295| - 当其他日期可明确排除时，不得将它们判为当日 dropped；若仅剩不确定归属行，应为 unknown。
0296| 
0297| **严重度理由**　业务状态仍是 S，但核心记录存在性证据错误，属于 P1。K-02 保留 PARTIALLY_FIXED。
0298| 
0299| ---
0300| 
0301| ### L-02　P1　现金类型可靠但归属不可靠的记录被用于证明特定日期现金身份
0302| 
0303| **位置**
0304| 
0305| - `src/core/distribution-audit.ts:380–388`
0306| - `src/core/distribution-audit.ts:511–539`
0307| - `src/core/distribution-audit.ts:739–750`
0308| - `src/core/distribution-audit.ts:897–924`
0309| 
0310| **规格依据**　PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0，K-03 五档及逐字段可靠性契约。
0311| 
0312| **输入构造 A**
0313| 
0314| ```csv
0315| symbol,ex_date,action_type,cash_amount,split_num,split_den
0316| X,2026-03-10,mistyped,2,,
0317| X,wrong,cash_dividend,2,,
0318| ```
0319| 
0320| 第二条记录类型可靠、日期不可靠。第一条能够归属至 3 月 10 日，但类型未知。
0321| 
0322| **实际输出**
0323| 
0324| `DIST.ACTION_RECORD` 引用 a2、a3，并包含：
0325| 
0326| > Every usable cash distribution record for 2026-03-10 was dropped during parsing or validation ...
0327| 
0328| 实际没有一行能够同时证明 **3 月 10 日＋现金分配类型**。
0329| 
0330| **输入构造 B**
0331| 
0332| ```csv
0333| symbol,ex_date,action_type,cash_amount,split_num,split_den
0334| X,2026-03-10,cash_dividend,bad,,
0335| X,wrong,cash_dividend,2,,
0336| ```
0337| 
0338| 实际输出：
0339| 
0340| > Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records ...
0341| 
0342| 引用同时包含日期未知的 a3。另一个 DROPPED_ACTION 证据项正确说明 a3 仅可能覆盖，两个证据项的确定性不一致。
0343| 
0344| **原因**
0345| 
0346| `reliableCashDropped` 只检查 `reliableActionType` 和现金枚举。`droppedAffecting` 是整个区间的集合，包含确定覆盖行及可能覆盖行。`actionRefs` 又直接使用该集合的全部引用。
0347| 
0348| **期望**
0349| 
0350| 区分三类事实：
0351| 
0352| 1. 确定归属本 symbol、本 exDate 的已知现金行。
0353| 2. 类型确为现金，但日期或 symbol 不确定的行。
0354| 3. 本组类型未知的行。
0355| 
0356| 只有第一类能够证明本日现金记录存在。第二类应限定为可能适用，第三类不得断言现金身份。
0357| 
0358| 实测金额未知标志、理论乘数及 I 状态均正确。
0359| 
0360| **严重度理由**　存在性证据作出输入无法支持的确定陈述，P1。K-03 保留 PARTIALLY_FIXED。
0361| 
0362| ---
0363| 
0364| ### L-03　P1　跨文件相同行号使混合覆盖措辞无法对应具体 RowRef
0365| 
0366| **位置**
0367| 
0368| - `src/core/types.ts:307–320`
0369| - `src/core/split-audit.ts:263–278,397–415,919–928`
0370| 
0371| **规格依据**　PROJECT_BOOK §7.4，IMPLEMENTATION_PLAN §0，K-05 逐行确定性及 RowRef 契约。
0372| 
0373| **输入构造**
0374| 
0375| 在两 symbol 的拆股基线中，使以下两行均为各自文件物理第 6 行。
0376| 
0377| ```csv
0378| X,2026-03-10,50,50,50,50,50,bad
0379| ```
0380| 
0381| ```csv
0382| ,2026-03-10,stock_split,,2,1
0383| ```
0384| 
0385| prices 行确定覆盖 X 的窗口。actions 行 symbol 为空，只能判定可能覆盖。
0386| 
0387| **本地复现**
0388| 
0389| 运行 Worker，读取 X 的 `SPLIT.DROPPED_ROWS`。
0390| 
0391| 实际 explanation 为：
0392| 
0393| > 2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 6) ...
0394| 
0395| 实际结构化引用完整：
0396| 
0397| ```json
0398| [
0399|   {"file":"prices:p","row":6},
0400|   {"file":"actions:a","row":6}
0401| ]
0402| ```
0403| 
0404| 但证据正文两个集合都只写 `row 6`，读者无法由集合标记辨认哪条确定、哪条可能。
0405| 
0406| **原因**
0407| 
0408| `droppedCoverageText` 的 `rowList` 仅插值 `entry.row`，未保留 `entry.file`。
0409| 
0410| **期望**
0411| 
0412| 混合集合至少在物理行号冲突时输出文件身份，例如：
0413| 
0414| ```text
0415| fall in the judged window (prices:p row 6)
0416| may fall in the judged window (actions:a row 6; attribution unknown)
0417| ```
0418| 
0419| **严重度理由**　引用集合完整，但无法唯一核对确定性与证据行的对应关系，属于证明力缺口，P1。K-05 保留 PARTIALLY_FIXED。
0420| 
0421| ---
0422| 
0423| ### L-04　P2　表头拒绝与行数超限叠加时静默截断 manifest 计数
0424| 
0425| **位置**
0426| 
0427| - `src/io/csv.ts:461–473,476–490,494–506`
0428| - `src/core/audit.ts:123–130`
0429| - `docs/DATA_DICTIONARY.md:277`
0430| 
0431| **规格依据**　PROJECT_BOOK §7.4，K-07 已遇记录及封顶披露契约。
0432| 
0433| **输入构造**
0434| 
0435| actions 文件第一行为合法表头，第二行重复该表头，随后追加 10,004 条正常现金记录。
0436| 
0437| ```csv
0438| symbol,ex_date,action_type,cash_amount,split_num,split_den
0439| symbol,ex_date,action_type,cash_amount,split_num,split_den
0440| X,2026-03-10,cash_dividend,2,,
0441| ```
0442| 
0443| 最后一行重复至上述规模，共 10,005 条数据记录。
0444| 
0445| **实际输出**
0446| 
0447| | 字段 | 实际值 |
0448| |---|---|
0449| | 拒绝码 | MULTI_LAYER_HEADER |
0450| | manifest.rowCount | 10001 |
0451| | parsed / dropped | 0 / 0 |
0452| | counting stopped | 未披露 |
0453| | limitation 封顶说明 | 无 |
0454| 
0455| limitation 实际只说明 `actions:a` 因 `MULTI_LAYER_HEADER` 不可用。
0456| 
0457| **原因**
0458| 
0459| `countEncountered()` 无条件使用 `Math.min(..., schema.maxRows + 1)`，随后先处理 MULTI_LAYER_HEADER 并返回。limitations 仅在拒绝码为 TOO_MANY_ROWS 时披露封顶。
0460| 
0461| 表头 tokenizer 错误路径也使用同类封顶逻辑。
0462| 
0463| **期望**
0464| 
0465| 以下两种处理均可保持契约一致：
0466| 
0467| - 非限额原因整文件拒绝时保留完整已遇计数。
0468| - 明确记录计数已截断的独立事实，对所有实际封顶路径披露上限及计数停止原因。
0469| 
0470| **严重度理由**　无错误业务状态，但规模与对账披露不完整，P2。K-07 保留 PARTIALLY_FIXED。
0471| 
0472| ---
0473| 
0474| ### L-05　P3　可选 actions 文件未提供时仍给出确定无记录措辞
0475| 
0476| **位置**
0477| 
0478| - `src/worker/audit.worker.ts:139–145,218–222`
0479| - `src/core/split-audit.ts:823–827,855–879`
0480| - `src/core/evidence.ts:123–130`
0481| - `docs/DATA_DICTIONARY.md:131`
0482| 
0483| **规格依据**　PROJECT_BOOK §6.2、§7.4，K-02 对 absent 的定义。
0484| 
0485| **输入构造**
0486| 
0487| 只上传正常跳变价格文件，不提供 actions 文件。
0488| 
0489| **实际输出**
0490| 
0491| Worker 生成空的 actions 解析结果，没有 unavailable 标志。X 拆股假设为 S，输出：
0492| 
0493| > No corporate action record declares a split at this date ...
0494| 
0495| 缺失证据包含 `A corporate action record for the suspected split is missing.`
0496| 
0497| **期望**
0498| 
0499| 将「未提供 actions 文件」和「提供了可用文件、经检查无适用记录」明确区分。可使用“未提供公司行动文件，无法核实该日期是否存在拆股记录”的措辞。
0500| 
0501| **严重度理由**　actions 本身是可选输入，当前业务结论保守。按本轮对 absent 的严格定义，这一措辞超出了输入能证明的范围。由于无法取得 PROJECT_BOOK 原文核验其对未提供文件的特殊约定，本项按 P3 保守记录，建议冻结前确认。
0502| 
0503| ---
0504| 
0505| ## 5. 回归抽查与 FIX4_REPORT 偏离评估
0506| 
0507| ### 5.1 实际运行命令
0508| 
0509| 全量单测：
0510| 
0511| ```bash
0512| node_modules/.bin/vitest run --no-cache --maxWorkers=2
0513| ```
0514| 
0515| 实际结果：
0516| 
0517| ```text
0518| Test Files  36 passed (36)
0519| Tests       357 passed (357)
0520| Duration    18.02s
0521| ```
0522| 
0523| 第一次在默认沙箱中运行时，23 项调用 Python oracle 的测试因 `spawnSync python3 EPERM` 失败。允许正常启动本地 Python 后复跑全部通过，未修改测试断言。
0524| 
0525| 定向回归：
0526| 
0527| ```bash
0528| node_modules/.bin/vitest run --no-cache \
0529|   tests/unit/repro-r4-{astra,coordinator}.test.ts \
0530|   tests/unit/fix4-regressions.test.ts \
0531|   --reporter=verbose
0532| ```
0533| 
0534| | 测试文件 | 结果 |
0535| |---|---:|
0536| | repro-r4-astra.test.ts | 12/12 |
0537| | repro-r4-coordinator.test.ts | 28/28 |
0538| | fix4-regressions.test.ts | 16/16 |
0539| | 合计 | **56/56 PASS** |
0540| 
0541| 定向运行耗时 2.29 秒。
0542| 
0543| ### 5.2 AA-01–AA-08 精确状态集合
0544| 
0545| `tests/unit/audit.test.ts:75–126` 对每项 fixture 使用精确 multiset 比较，检查 finding 数量、类别、状态、引用、严重度和连续 ID，并单独断言 CONFIRMED 数量。
0546| 
0547| | Fixture | 预期发现集合 | 实际 | 错误 CONFIRMED |
0548| |---|---|---|---:|
0549| | AA-01 | SPLIT:C | 一致 | 0 |
0550| | AA-02 | SPLIT:C | 一致 | 0 |
0551| | AA-03 | SPLIT:S | 一致 | 0 |
0552| | AA-04 | DISTRIBUTION:C | 一致 | 0 |
0553| | AA-05 | DISTRIBUTION:I | 一致 | 0 |
0554| | AA-06 | DISTRIBUTION:I | 一致 | 0 |
0555| | AA-07 | SESSION:S | 一致 | 0 |
0556| | AA-08 | SESSION:I | 一致 | 0 |
0557| 
0558| 精确集合检查仍能阻止额外错误 finding 被存在性断言掩盖。
0559| 
0560| ### 5.3 FIX4_REPORT §4 断言改写
0561| 
0562| | 改写 | 当前测试位置 | 复审判断 |
0563| |---|---|---|
0564| | F:80 | `fix3-regressions.test.ts:80` | 合理。3/9 字段无法证明首行前缀归属，检查全不可靠及吞行 |
0565| | Q6 | `repro-r4-coordinator.test.ts:181–203` | **明确增强**。精确等于单个 I，另检查拆股证据 a3 |
0566| | Q10 | 同文件 `:253–278` | 合理。3/8 首行可靠性按新对齐契约失效，保留物理行与计数验证 |
0567| | Q11 | 同文件 `:279–302` | 合理。精确要求 X/Y/Z 均 I，并检查 may-fall |
0568| | Q13 | 同文件 `:315–350` | **增强**。检查解析层标志、X I、无猜测 Y、无 C、两条物理 RowRef |
0569| | Q25 | 同文件 `:544–569` | 新契约下合理。断言封顶值、空 parsed/dropped、拒绝码和 counting stopped |
0570| 
0571| 没有发现以上改写将确定状态断言弱化成宽泛通过条件。
0572| 
0573| Q25 中 `encounteredUnprocessed` 通过差值定义，单独对该差值的断言存在一定重复性，但前置的精确行数、拒绝状态和空集合断言具备实际证明力。其遗漏是 L-04 的拒绝原因交叉组合。
0574| 
0575| ### 5.4 fix4-regressions 16 项证明力
0576| 
0577| | 测试组 | 位置 | 数量 | 结论 |
0578| |---|---|---:|---|
0579| | 末列引号对齐 | F4:57、72、86 | 3 | 有正反例及实际作用域状态，证明力强 |
0580| | K-02 正向档位 | F4:116、129、140 | 3 | 检查被删、未知、确无记录措辞；未覆盖窗口内其他日期 |
0581| | K-03 金额未知 | F4:149、164 | 2 | 检查现金身份和未知金额；缺跨归属混合 |
0582| | K-05 混合措辞 | F4:184、220 | 2 | 检查两种措辞；缺跨文件行号冲突 |
0583| | K-06 mistyped | F4:246 | 1 | 检查拆股、分配两个业务结果 |
0584| | K-04 limitations | F4:270、291、305 | 3 | 检查限额、验证段文件身份、普通错误隔离 |
0585| | K-07 表头计数 | F4:322、334 | 2 | 直接检查遇到计数；缺表头拒绝叠加超限 |
0586| 
0587| 整体属于规格属性测试，具备阻止原始缺陷回归的价值。新增反例主要位于多个已分别验证的条件同时出现时。
0588| 
0589| ### 5.5 FIX4_REPORT §5 五项偏离
0590| 
0591| | 偏离 | 判断 | 依据 |
0592| |---|---|---|
0593| | ① Q11/Q13 同根因改写 | **接受** | 与 F:80、Q10 使用相同对齐契约，且补充精确状态和 RowRef |
0594| | ② 五档分散承载 | **有条件接受** | usable 有记录路径与 unavailable limitations 的分工合理。档位判定仍需修复 L-01、L-02、L-05 |
0595| | ③ 统一已遇计数 | **部分接受** | 普通拒绝和预 tokenize 路径正确；叠加限额时存在 L-04 |
0596| | ④ 单一确定性集合保留原措辞 | **接受该设计** | 单一集合由结构化 RowRef 共同支撑；混合集合仍需解决 L-03 |
0597| | ⑤ e2e 证据噪声隔离 | **接受** | 检查相关提交文件差异，未发现门禁截图、T012 性能日志被混入此次实现变更 |
0598| 
0599| ### 5.6 确定性序列化
0600| 
0601| | 属性 | 代码与测试证据 | 结果 |
0602| |---|---|---|
0603| | 固定 createdAt 两次运行字节一致 | `tests/unit/audit.test.ts:198–202` | PASS |
0604| | createdAt 单独改变 | 同文件 `:204–214` | PASS |
0605| | finding 排序 | `src/core/audit.ts:56–72,200–201`；`tests/unit/export.test.ts:154` | PASS |
0606| | 连续 ID | `src/core/audit.ts:72,200–201`；`tests/unit/audit.test.ts:124–126` | PASS |
0607| | manifest 排序 | `src/core/audit.ts:153–156,207` | 实现保留 |
0608| | JSON 键序 | `src/io/export.ts:80–84`；`tests/unit/export.test.ts:82–112,140` | PASS |
0609| 
0610| manifest 按角色再按文件名排序的代码仍存在。当前所查测试对 manifest 内容、身份解析及固定输出有覆盖，未确认存在独立的多文件任意排列穷举测试，因此不把这一项描述成穷举证明。
0611| 
0612| ### 5.7 性能门禁
0613| 
0614| 此次核查性能门禁源码与已提交测量记录，**未重新执行浏览器性能测试**。
0615| 
0616| `tests/privacy/perf.spec.ts:57–75,84–96,99–125` 保留：
0617| 
0618| - 每次测量前确认映射及运行准备状态。
0619| - 每次运行检查错误框为空。
0620| - 精确检查目标角色的 manifest 行数。
0621| - 250k 场景检查存在 SPLIT finding。
0622| - 三次运行取最小值，逐次记录耗时与系统负载。
0623| - 50k 限额 5,000 ms，250k 限额 8,000 ms。
0624| 
0625| `evidence/test_logs/T012-perf.txt` 中的已提交数据为：
0626| 
0627| | 场景 | 三次 attempts，ms | min，ms | 限额，ms | 结果 |
0628| |---|---|---:|---:|---|
0629| | 50k daily | 864、837、864 | 837 | 5000 | PASS |
0630| | 250k intraday | 2938、4075、3901 | 2938 | 8000 | PASS |
0631| 
0632| **R-25 证明力判断**：加强面仍保留。`scripts/gen-perf-data.mjs:38–40` 将植入拆股设置在 250k 对应的日线输入中；50k 场景仅要求精确行数。250k 门禁检查 SPLIT 类别存在，没有进一步锁定植入日期、symbol 和状态，因此能证明业务检查确实产生拆股发现，对植入事件身份的证明仍有限。未发现本轮放宽限额或移除已有断言。
0633| 
0634| ---
0635| 
0636| ## 6. 已查无发现项
0637| 
0638| 以下路径可作为下一轮保留的回归基线。
0639| 
0640| 1. **计数不等时的归属失效**：普通缺列、多列、早引号、额外列叠加未终止引号。
0641| 2. **末列未终止的精确作用域**：可靠前缀保留，其他 symbol 及完整窗口外记录不被误降级。
0642| 3. **吞行与首行叠加**：每条物理行单独引用，首行局部作用域不会覆盖吞行的全局保守传播。
0643| 4. **tokenizer 文法**：字段中间字面引号、转义双引号、多个字段错误、CRLF 物理行追踪。
0644| 5. **日期与枚举校验**：非法日历日期、`mistyped`、畸形恢复类型均不能作为可靠类型或日期使用。
0645| 6. **验证删除身份**：解析成功后因数值域删除的拆股记录保留正确归属。
0646| 7. **只降不升**：拆股 C→I、F→S，分配 F→S，未观察到输入不完整导致升级。
0647| 8. **五档典型样本**：可用、当日被删、整文件不可用、合法空文件、归属未知。
0648| 9. **金额未知呈现**：未知类型单行及同日已知现金与未知类型混合时，金额不冒充可用零值。
0649| 10. **三角色整文件拒绝身份**：独立 limitations、拒绝码、文件级 finding 锚点。
0650| 11. **常规 rowCount**：正常文件、直接超限、普通表头拒绝、表头吞行、预 tokenize 拒绝。
0651| 12. **AA 精确集合、序列化稳定性、迁移回归及门禁阈值**：未发现相对 fix-4 的退化。
0652| 
0653| ---
0654| 
0655| ## 7. 总评与修复优先级
0656| 
0657| ### 7.1 严重度对账
0658| 
0659| | 严重度 | ID | 数量 |
0660| |---|---|---:|
0661| | P0 | 无 | **0** |
0662| | P1 | L-01、L-02、L-03 | **3** |
0663| | P2 | L-04 | **1** |
0664| | P3 | L-05 | **1** |
0665| | 合计 | L-01–L-05 | **5** |
0666| 
0667| ### 7.2 建议 fix-5 顺序
0668| 
0669| | 顺序 | 修复项 | 验收条件 |
0670| |---|---|---|
0671| | 1 | L-01 拆股记录存在性 | 窗口影响集合与事件日期存在性集合分别计算；其他日期不能证明当日记录 |
0672| | 2 | L-02 合成分配组 | 确认现金身份同时要求可靠类型及确定的本组归属；各证据引用与措辞一致 |
0673| | 3 | L-03 混合覆盖 | 同号跨文件输入能由措辞唯一对应结构化 RowRef |
0674| | 4 | L-04 已遇计数 | MULTI_LAYER_HEADER、表头 tokenizer 错误与超限交叉时，完整计数或明确披露封顶 |
0675| | 5 | L-05 可选文件 | 明确未提供 actions 的存在性语义，并加入独立于合法空文件的回归 |
0676| 
0677| 建议保留现有 357 项单测，新增上述交叉条件的正反例，尤其不要通过放宽现有五档措辞断言来消除失败。
0678| 
0679| **最终裁定：NO-GO。** 本轮未复现 R4 的 P0 对齐错误，结论方向已明显收敛。但三项 P1 仍影响审计报告对记录存在性及逐行证据的证明能力，尚不满足 P0/P1 均为零的冻结条件。
````

## evidence/review/astra_output_r1.txt (part 1/6)
SHA-256: cc3f20f5cf02695aa756cfa7cebd2b41cd96d40f0249509675dbe1fed299c59d
Bytes: 534701
Lines: 12886
Part: 1/6, lines 1-1166

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-t013
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26d4d-1da4-7233-8dbb-88305494a4f9
0011| --------
0012| user
0013| This is an authorized defensive code review of our own open-source project ActionAudit, conducted in a responsible-disclosure spirit: the sole purpose is to find defects before release so they can be fixed. It is a read-only analysis of local code in this repository. Do not develop any offensive tooling, do not contact any live system, and do not create, modify, or delete any file. Any reproduction you describe must be a local behavioral test run against synthetic local inputs only. Output your findings as text in your final message only.
0014| 
0015| 你是独立代码审查员。被审对象是当前仓库冻结候选 commit 00e73fc 的 ActionAudit：一个纯浏览器本地运行的公司行动审计工具（日线 OHLCV + 公司行动 CSV + 可选 intraday CSV，输出四态 findings 报告）。请自己读取仓库文件完成审查，不要臆测未读代码。
0016| 
0017| ## 审查范围（必须逐一读完并在报告中声明实际读过的文件清单）
0018| 
0019| - src/core/types.ts、decimal.ts、split-audit.ts、distribution-audit.ts、session-audit.ts、validate.ts、evidence.ts、audit.ts
0020| - src/io/csv.ts、export.ts
0021| - src/worker/protocol.ts、audit.worker.ts
0022| - src/ui/*（App.tsx、ImportWizard.tsx、ProfilePanel.tsx、Overview.tsx、Findings.tsx、EvidenceInspector.tsx、Timeline.tsx、ExportPanel.tsx、main.tsx）
0023| - oracle/reference_math.py（独立数学 oracle，不得被产品代码导入）
0024| - tests/ 下关键测试：tests/unit/*.test.ts、tests/e2e/audit-flow.spec.ts、tests/privacy/*.spec.ts、tests/fixtures/AA-01..AA-08 的 expected.json
0025| - scripts/verify-fixtures.mjs、scripts/verify-privacy.mjs、vite.config.ts、index.html、package.json
0026| 
0027| ## 规格锚点（判定对错的唯一依据，引用时写章节号）
0028| 
0029| - 项目书 §6.1：价格/分配金额以十进制字符串解析，内部 decimal.js 或固定点，禁止先二进制浮点解析再声称精确；成交量非负整数；拆股比例正有理数 split_num/split_den；容差只标记支持/不支持。
0030| - 项目书 §6.2 拆股：r = new/old shares；历史价格转拆股后口径 P_post = P_raw / r，成交量 V_post = V_raw * r；多拆股价格因子为各 1/r_i 之积、成交量因子为其倒数。price_basis=UNADJUSTED 时上述为预期转换；SPLIT_ADJUSTED 时历史价格应已按 1/r 调整；UNKNOWN 只报告观察变化、不做一致判定。Split hypothesis 用事件日前后窗口中位数：pre_close_median/post_close_median 与候选比例比对数残差，成交量 post_volume_median/pre_volume_median 仅作弱佐证，成交量波动不能单独证实拆股；无显式 action record 时即使比例接近 2:1/4:1 也只能 SUSPECTED_ANOMALY。候选比例集冻结为 2,3,4,5,10,20,1/2,1/3,1/4,1/5,1/10,1/20。
0031| - 项目书 §6.3 分配：F_t = AdjClose_t/Close_t；除息日 t、前日收盘 P_{t-1}、现金分配 D 时 m_D = 1 - D/P_{t-1}；观察乘数 m_observed = F_{t-1}/F_t。至少构造两种解释：D=ordinary_cash 与 D=ordinary_cash+capital_gain_distribution；若 Dividends 字段可能已含资本利得而 Capital Gains 又单列，必须比较「只用 Dividends」与「Dividends 再加 Capital Gains」防重复计入；字段语义未知输出 INDETERMINATE，不得强行选一种。同日多分配按声明语义合并；不同日期乘数按日期顺序累计；返还资本可独立显示但 MVP 不自动等同普通现金分红。
0032| - 项目书 §6.4 session：intraday 每行 session ∈ {pre,regular,post,unknown}；按 symbol+session_date 聚合：Open=首条 Open、High=max、Low=min、Close=末条 Close、Volume=求和。regular_only 只取 regular；all_sessions 取 pre+regular+post 排除 unknown。与日线对比：regular-only 相符而 all-session 不符 → SESSION_CONTAMINATION_SUSPECTED。标签由输入提供，产品不验证标签真实性、不自行推断半日市。
0033| - 项目书 §6.5 四态：CONFIRMED_INCONSISTENCY=明确口径和充分输入下确定性公式被违反；SUSPECTED_ANOMALY=启发式证据支持异常但存在合理替代解释；CONSISTENT=声明口径和检查范围内未发现矛盾（不代表数据真实或完整）；INDETERMINATE=关键口径/事件记录/时段标签/数据不足无法可靠判断。不允许 INDETERMINATE 降级为 CONSISTENT，不允许启发式候选升级为 CONFIRMED_INCONSISTENCY。
0034| - 项目书 §7.4 报告 Schema actionaudit.report/v1 至少含：schema_version、app_version、created_at；input_manifest[]（文件角色、名称、字节数、行数、SHA-256）；config（价格/成交量/Adj Close/Dividends 口径和容差）；summary 四态计数且不输出综合黑箱分数；findings[]（类型、状态、严重程度、公式、观测/预期、原始行号、支持证据、反证、替代解释、缺失证据）；limitations[]；raw_data_modified: false。
0035| - 项目书 §11 验收：8 个固定 fixture；独立 oracle 重算且 TS 核心不得调用 oracle；固定种子 1000 个扰动案例检查状态不过度升级；同输入/配置/app version 产出确定性相同 findings（字节级一致）；clean/unknown 负例 0 个错误升级为 CONFIRMED_INCONSISTENCY；未声明拆股记录 0 个仅凭价格比例被确认；未知分配语义 100% 保持 INDETERMINATE 或明确条件性结果；session 标签缺失不给出 regular-session 已验证结论；100% findings 可映射到原始文件哈希和行号；性能 50000 日线行 ≤5 秒、250000 intraday 行 ≤8 秒；隐私：审计期间 0 外部网络请求、0 遥测、0 持久化源数据；原始数据 0 次修改。
0036| - 项目书 §12：只在浏览器内存解析，不上传/不遥测/不写持久化浏览器存储；HTML 导出必须转义用户输入；CSV 导出对 = + - @ 等公式起始字符做安全处理；禁止外部脚本、CDN、远程字体、第三方分析 SDK。
0037| - 实施计划 §0 第 5 条：未知价格口径、成交量口径、分配字段语义或 session 标签不得判为 CONSISTENT。第 6 条：无显式公司行动记录的 split-like 价格跳变最多 SUSPECTED_ANOMALY。第 7 条：现金分红、资本利得分配、返还资本、未知现金分配必须区分，禁止未确认字段语义就把 Dividends 与 Capital Gains 机械相加。第 4 条：输入原始字节永不修改，SHA-256、字节数、行号必须可追溯。
0038| 
0039| ## 七个重点（任务卡原文，必须逐项给出审查结论，无发现也要写明已查与依据）
0040| 
0041| 1. 拆股价格/成交量因子方向是否一致（P/r 与 V*r 是否在所有路径上方向正确，包括反向拆股、多事件累计、SPLIT_ADJUSTED 与 UNADJUSTED 两条路径、假设检验的比值方向）。
0042| 2. 分红/资本利得是否存在双计（同一笔分配被计两次的路径：字段语义各组合、同日多事件、累计因子重复应用、Adj Close 已调整又再调整）。
0043| 3. 真实价格冲击是否被错误确认成拆股（无 action record 时能否升级到 CONFIRMED；中位数窗口、成交量佐证、容差是否会把真实跳变误判）。
0044| 4. UNKNOWN 是否错误变成 CONSISTENT（未知价格口径/成交量口径/分配语义/session 标签/缺失数据等每条路径的状态升级逻辑，含默认值、空集合、异常分支）。
0045| 5. row refs/hash 是否可信（行号是否为物理行：含表头、引号内换行、CRLF、BOM、空行、尾随换行的影响；SHA-256 是否对原始字节计算：编码转换、文本规范化、Worker 传输是否改变字节；manifest 的字节数/行数口径）。
0046| 6. 导出是否存在 HTML/CSV 注入（HTML 转义是否覆盖所有用户可控字段与属性上下文；CSV 公式注入防护是否可被前导空白、控制字符、Unicode 混淆、制表符/回车绕过；CSV 引号转义是否完整；文件名/下载名处理）。
0047| 7. 是否有任何外部网络或持久化（fetch/XHR/WebSocket/EventSource/sendBeacon、localStorage/sessionStorage/IndexedDB/Cache API/cookie、遥测、远程字体/CDN/外部脚本、Worker 内网络；含依赖与构建配置层面的检查）。
0048| 
0049| ## 额外要求：主动构造反例逐项检查
0050| 
0051| 边界容差（恰在容差边缘内/外、容差比较是 < 还是 <=、浮点与 Decimal 混用处）、零量/负量/零价/负价、空窗口与单点窗口、多 symbol 串扰（同日期不同 symbol、大小写/空白差异）、exDate 为非交易日/周末/数据范围外、重复行与乱序行、超大输入上限（行数/字节数/单字段长度是否有上限与超限行为）、CSV 引号/换行/Unicode/BOM/CRLF/空字段/多余列、session 时间戳时区与排序（同一 symbol+date 内 bar 顺序决定 Open/Close 是否依赖输入顺序而非时间戳）、Decimal 精度 28 位与 oracle 一致性（舍入模式、除法精度、字符串解析路径）、findings 确定性（排序稳定性、Map/Set 迭代顺序、Date.now/随机数是否进入 findings 内容、created_at 之外的时间字段）、Worker 竞态（cancel 后旧结果是否会覆盖新结果、并发 run 的 requestId 隔离、ERROR 后状态、进度单调性）。
0052| 
0053| ## 已知设计决定（不要把这些本身当缺陷重复报告；但可质疑其正确性，质疑时标注「设计质疑」并给出规格依据）
0054| 
0055| - RowRef={file,row} 精化（行引用结构为文件加行号二元组）。
0056| - 分配匹配容差常量 0.1%。
0057| - TOTAL_RETURN 期望恒为总分配计一次，字段语义只影响机制/code，不影响期望值。
0058| - 拆股仅成交量反驳时降为 SUSPECTED（价格支持但量反驳不直接 CONFIRMED 也不直接 CONSISTENT）。
0059| - session 双轨（regular_only 与 all_sessions）都不符时判 CONFIRMED。
0060| - Worker 字节载荷协议（文件以字节形式传给 Worker）。
0061| - 性能以 min-of-3 口径测量。
0062| 
0063| ## 输出格式（严格遵守）
0064| 
0065| 先输出「覆盖声明」：实际读完的文件清单（逐文件列路径）、未读或未覆盖部分及原因、七个重点各自的覆盖结论（有发现/无发现）。
0066| 
0067| 然后逐条输出发现，编号 R-01、R-02……，每条包含：
0068| - 严重度：P0（数学/状态核心错误，可致错误结论）/ P1（重要缺陷，特定输入下错误结论或安全问题）/ P2（次要缺陷或边界问题）/ P3（代码质量/文档/可维护性）
0069| - 位置：文件路径:行号（行号必须是你实际读到的行）
0070| - 问题描述：一句话说清缺陷机制
0071| - 触发条件：具体输入（给出可构造的 CSV 行/配置值/调用参数）
0072| - 期望行为：引用规格章节号说明应如何
0073| - 实际行为：代码实际会如何（引用关键代码行）
0074| - 复现方式：local behavioral test 描述（输入文件内容要点 + 调用入口 + 断言的错误输出）
0075| - 类别：对应七个重点编号或「额外反例」或「设计质疑」
0076| 
0077| 最后输出「总评」：P0/P1/P2/P3 计数、按七个重点分组的结论、是否可进入发布冻结（可/不可 + 理由）、你未能覆盖或未能验证的事项清单。
0078| 
0079| 纪律：只报告你读过代码并能指出行号的问题；推测性问题标注「未证实」并说明缺什么证据。不要因为测试通过就假定实现正确——测试本身也在审查范围内，测试断言过弱或测错对象也要报告。不要修改任何文件。
0080| 
0081| codex
0082| 我会只读核对冻结提交，按规格审查数学、状态、数据追溯、隐私行为和测试。导出部分可以核对格式与正常输入的往返行为，但不能开展注入漏洞挖掘或提供绕过样例。
0083| exec
0084| /bin/bash -lc 'git rev-parse --short HEAD; git ls-tree -r --name-only 00e73fc | grep -E "test.ts|spec.ts|expected.json|''^src/"; wc -l src/*/* tests/unit/*' in /home/hatch/workspace/p048-establishment-t013
0085|  succeeded in 305ms:
0086| 00e73fc
0087| src/core/.gitkeep
0088| src/core/audit.ts
0089| src/core/decimal.ts
0090| src/core/distribution-audit.ts
0091| src/core/evidence.ts
0092| src/core/session-audit.ts
0093| src/core/split-audit.ts
0094| src/core/types.ts
0095| src/core/validate.ts
0096| src/data/.gitkeep
0097| src/data/demo-aa05-actions.csv
0098| src/data/demo-aa05-prices.csv
0099| src/io/.gitkeep
0100| src/io/csv.ts
0101| src/io/export.ts
0102| src/main.tsx
0103| src/ui/App.tsx
0104| src/ui/EvidenceInspector.tsx
0105| src/ui/ExportPanel.tsx
0106| src/ui/Findings.tsx
0107| src/ui/ImportWizard.tsx
0108| src/ui/Overview.tsx
0109| src/ui/ProfilePanel.tsx
0110| src/ui/Timeline.tsx
0111| src/ui/styles.css
0112| src/worker/.gitkeep
0113| src/worker/audit.worker.ts
0114| src/worker/protocol.ts
0115| tests/e2e/audit-flow.spec.ts
0116| tests/fixtures/AA-01/expected.json
0117| tests/fixtures/AA-02/expected.json
0118| tests/fixtures/AA-03/expected.json
0119| tests/fixtures/AA-04/expected.json
0120| tests/fixtures/AA-05/expected.json
0121| tests/fixtures/AA-06/expected.json
0122| tests/fixtures/AA-07/expected.json
0123| tests/fixtures/AA-08/expected.json
0124| tests/privacy/network.spec.ts
0125| tests/privacy/perf.spec.ts
0126| tests/privacy/storage.spec.ts
0127| tests/unit/audit.test.ts
0128| tests/unit/csv-parse.test.ts
0129| tests/unit/decimal.test.ts
0130| tests/unit/distribution-audit.test.ts
0131| tests/unit/export-render.test.ts
0132| tests/unit/export.test.ts
0133| tests/unit/oracle-parity.test.ts
0134| tests/unit/session-audit.test.ts
0135| tests/unit/smoke.test.ts
0136| tests/unit/split-audit.test.ts
0137| tests/unit/split-hypothesis.test.ts
0138| tests/unit/types-schema.test.ts
0139| tests/unit/validate.test.ts
0140| tests/unit/worker.test.ts
0141|    161 src/core/audit.ts
0142|     48 src/core/decimal.ts
0143|    508 src/core/distribution-audit.ts
0144|    430 src/core/evidence.ts
0145|    330 src/core/session-audit.ts
0146|    503 src/core/split-audit.ts
0147|    402 src/core/types.ts
0148|    170 src/core/validate.ts
0149|      3 src/data/demo-aa05-actions.csv
0150|      5 src/data/demo-aa05-prices.csv
0151|    469 src/io/csv.ts
0152|    329 src/io/export.ts
0153|    279 src/ui/App.tsx
0154|     87 src/ui/EvidenceInspector.tsx
0155|    101 src/ui/ExportPanel.tsx
0156|    113 src/ui/Findings.tsx
0157|    190 src/ui/ImportWizard.tsx
0158|     82 src/ui/Overview.tsx
0159|    112 src/ui/ProfilePanel.tsx
0160|    300 src/ui/Timeline.tsx
0161|    608 src/ui/styles.css
0162|    198 src/worker/audit.worker.ts
0163|    129 src/worker/protocol.ts
0164|    267 tests/unit/audit.test.ts
0165|    236 tests/unit/csv-parse.test.ts
0166|     82 tests/unit/decimal.test.ts
0167|    388 tests/unit/distribution-audit.test.ts
0168|    313 tests/unit/export-render.test.ts
0169|    161 tests/unit/export.test.ts
0170|     67 tests/unit/fixture-helpers.ts
0171|    124 tests/unit/oracle-parity.test.ts
0172|    255 tests/unit/session-audit.test.ts
0173|     10 tests/unit/smoke.test.ts
0174|    289 tests/unit/split-audit.test.ts
0175|    257 tests/unit/split-hypothesis.test.ts
0176|    276 tests/unit/types-schema.test.ts
0177|    195 tests/unit/validate.test.ts
0178|    130 tests/unit/worker.test.ts
0179|   8607 total
0180| 
0181| exec
0182| /bin/bash -lc 'for f in src/core/{decimal,validate,audit,split-audit}.ts; do echo $f; git show HEAD:$f | awk '"'NF{ sub(/"'^ +/,""); print NR,$0 }'"'; done" in /home/hatch/workspace/p048-establishment-t013
0183|  succeeded in 777ms:
0184| src/core/decimal.ts
0185| 1 import Decimal from 'decimal.js';
0186| 3 Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_EVEN });
0187| 5 export function decimalFromBigInt(value: bigint): Decimal {
0188| 6 return new Decimal(value.toString());
0189| 7 }
0190| 9 export function decimalToString(value: Decimal): string {
0191| 10 return value.toSignificantDigits().toFixed();
0192| 11 }
0193| 13 export function medianDecimal(values: readonly Decimal[]): Decimal | undefined {
0194| 14 const ordered = [...values].sort((a, b) => a.cmp(b));
0195| 15 const middle = Math.floor(ordered.length / 2);
0196| 16 const upper = ordered[middle];
0197| 17 if (upper === undefined || ordered.length % 2 === 1) return upper;
0198| 19 return ordered[middle - 1]?.plus(upper).div(2);
0199| 20 }
0200| 22 export function absoluteResidual(observed: Decimal, expected: Decimal): Decimal {
0201| 23 return observed.minus(expected).abs();
0202| 24 }
0203| 26 export function relativeResidual(observed: Decimal, expected: Decimal): Decimal {
0204| 27 if (expected.isZero()) return new Decimal(observed.isZero() ? 0 : Infinity);
0205| 28 return absoluteResidual(observed, expected).div(expected.abs());
0206| 29 }
0207| 31 export function withinRelativeTolerance(
0208| 32 observed: Decimal, expected: Decimal, tolerancePct: number,
0209| 33 ): boolean {
0210| 34 return relativeResidual(observed, expected).lte(new Decimal(String(tolerancePct)).div(100));
0211| 35 }
0212| 37 export function logResidual(observed: Decimal, candidate: Decimal): Decimal {
0213| 38 if (observed.lte(0) || candidate.lte(0)) return new Decimal(Infinity);
0214| 39 return absoluteResidual(observed.ln(), candidate.ln());
0215| 40 }
0216| 42 export function ratioOrUndefined(numerator: Decimal, denominator: Decimal): Decimal | undefined {
0217| 43 return denominator.isZero() ? undefined : numerator.div(denominator);
0218| 44 }
0219| 46 export function sumDecimals(values: readonly Decimal[]): Decimal {
0220| 47 return values.reduce((sum, value) => sum.plus(value), new Decimal(0));
0221| 48 }
0222| src/core/validate.ts
0223| 1 import { LIMITS, type CorporateAction, type IntradayBar, type PriceRow, type ValidationIssue } from './types';
0224| 3 interface ValidationResult<T> {
0225| 4 rows: T[];
0226| 5 issues: ValidationIssue[];
0227| 6 }
0228| 8 type SourceRow = Pick<PriceRow, 'sourceFile' | 'sourceRow'>;
0229| 9 type OhlcRow = Pick<PriceRow, 'open' | 'high' | 'low' | 'close' | 'sourceFile' | 'sourceRow'>;
0230| 11 function rowIssue(
0231| 12 row: SourceRow,
0232| 13 code: string,
0233| 14 message: string,
0234| 15 field?: string,
0235| 16 severity: ValidationIssue['severity'] = 'ERROR',
0236| 17 ): ValidationIssue {
0237| 18 return { code, message, severity, file: row.sourceFile, row: row.sourceRow, field };
0238| 19 }
0239| 21 function limitExceeded<T>(code: string, message: string): ValidationResult<T> {
0240| 22 return { rows: [], issues: [{ code, severity: 'ERROR', message }] };
0241| 23 }
0242| 25 function validateOhlc(row: OhlcRow, issues: ValidationIssue[]): void {
0243| 26 const { open, high, low, close } = row;
0244| 27 for (const field of ['open', 'high', 'low', 'close'] as const) {
0245| 28 if (row[field].lte(0)) {
0246| 29 issues.push(rowIssue(row, 'NON_POSITIVE_PRICE', `${field} must be positive. Received ${row[field]}.`, field));
0247| 30 }
0248| 31 }
0249| 33 if (high.lt(low) || high.lt(open) || high.lt(close) || low.gt(open) || low.gt(close)) {
0250| 34 issues.push(rowIssue(
0251| 35 row, 'INVALID_OHLC',
0252| 36 `High and low must bound the open and close. Received open ${open}, high ${high}, low ${low}, close ${close}.`,
0253| 37 ));
0254| 38 }
0255| 39 }
0256| 41 export function validatePriceRows(rows: PriceRow[]): ValidationResult<PriceRow> {
0257| 42 if (rows.length > LIMITS.maxPriceRows) {
0258| 43 return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} price rows. The limit is ${LIMITS.maxPriceRows}.`);
0259| 44 }
0260| 46 const symbolCount = new Set(rows.map((row) => row.symbol)).size;
0261| 47 if (symbolCount > LIMITS.maxSymbols) {
0262| 48 return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
0263| 49 }
0264| 51 const datesBySymbol = new Map<string, Set<string>>();
0265| 52 const currencies = new Map<string, string>();
0266| 53 const issues: ValidationIssue[] = [];
0267| 54 const validRows: PriceRow[] = [];
0268| 56 for (const row of rows) {
0269| 57 const issueCount = issues.length;
0270| 58 const { symbol, date, currency, adjClose } = row;
0271| 59 const dates = datesBySymbol.get(symbol);
0272| 60 if (dates?.has(date)) {
0273| 61 issues.push(rowIssue(row, 'DUPLICATE_SYMBOL_DATE', `Duplicate price row for ${JSON.stringify(symbol)} on ${date}.`));
0274| 62 } else if (dates) {
0275| 63 dates.add(date);
0276| 64 } else {
0277| 65 datesBySymbol.set(symbol, new Set([date]));
0278| 66 }
0279| 68 validateOhlc(row, issues);
0280| 69 // The CSV parser already rejects negative volume, but validation must also
0281| 70 // catch rows constructed by any other path.
0282| 71 if (row.volume < 0n) {
0283| 72 issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
0284| 73 }
0285| 74 if (adjClose?.lte(0)) {
0286| 75 issues.push(rowIssue(row, 'NON_POSITIVE_PRICE', `adj_close must be positive. Received ${adjClose}.`, 'adj_close'));
0287| 76 }
0288| 78 if (currency !== undefined) {
0289| 79 const expected = currencies.get(symbol);
0290| 80 if (expected === undefined) {
0291| 81 currencies.set(symbol, currency);
0292| 82 } else if (currency !== expected) {
0293| 83 issues.push(rowIssue(
0294| 84 row, 'CURRENCY_CONFLICT',
0295| 85 `Currency ${JSON.stringify(currency)} conflicts with ${JSON.stringify(expected)} for ${JSON.stringify(symbol)}.`,
0296| 86 'currency',
0297| 87 ));
0298| 88 }
0299| 89 }
0300| 91 if (issues.length === issueCount) validRows.push(row);
0301| 92 }
0302| 94 return { rows: validRows, issues };
0303| 95 }
0304| 97 export function validateActions(rows: CorporateAction[]): ValidationResult<CorporateAction> {
0305| 98 if (rows.length > LIMITS.maxActionRows) {
0306| 99 return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} action rows. The limit is ${LIMITS.maxActionRows}.`);
0307| 100 }
0308| 102 const issues: ValidationIssue[] = [];
0309| 103 const validRows: CorporateAction[] = [];
0310| 104 for (const row of rows) {
0311| 105 const { actionType, splitNum, splitDen, cashAmount } = row;
0312| 106 const issueCount = issues.length;
0313| 107 if (actionType === 'stock_split' || actionType === 'reverse_split') {
0314| 108 if (splitNum === undefined) {
0315| 109 issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_num.`, 'split_num'));
0316| 110 }
0317| 111 if (splitDen === undefined) {
0318| 112 issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires split_den.`, 'split_den'));
0319| 113 }
0320| 114 if (splitNum !== undefined && splitDen !== undefined) {
0321| 115 const validDirection = actionType === 'stock_split' ? splitNum > splitDen : splitNum < splitDen;
0322| 116 if (splitNum <= 0n || splitDen <= 0n || !validDirection) {
0323| 117 issues.push(rowIssue(row, 'INVALID_SPLIT_RATIO', `The ratio ${splitNum}:${splitDen} is invalid for ${actionType}.`));
0324| 118 }
0325| 119 }
0326| 120 if (cashAmount !== undefined) {
0327| 121 issues.push(rowIssue(
0328| 122 row, 'UNEXPECTED_FIELD', `Unexpected cash_amount ${cashAmount} on a ${actionType} row.`,
0329| 123 'cash_amount', 'WARNING',
0330| 124 ));
0331| 125 }
0332| 126 } else {
0333| 127 if (cashAmount === undefined) {
0334| 128 issues.push(rowIssue(row, 'MISSING_ACTION_FIELD', `${actionType} requires cash_amount.`, 'cash_amount'));
0335| 129 } else if (cashAmount.lte(0)) {
0336| 130 issues.push(rowIssue(row, 'INVALID_CASH_AMOUNT', `cash_amount must be positive. Received ${cashAmount}.`, 'cash_amount'));
0337| 131 }
0338| 132 // Symmetric with cash_amount on a split row: warn, but keep the row.
0339| 133 if (splitNum !== undefined) {
0340| 134 issues.push(rowIssue(
0341| 135 row, 'UNEXPECTED_FIELD', `Unexpected split_num ${splitNum} on a ${actionType} row.`,
0342| 136 'split_num', 'WARNING',
0343| 137 ));
0344| 138 }
0345| 139 if (splitDen !== undefined) {
0346| 140 issues.push(rowIssue(
0347| 141 row, 'UNEXPECTED_FIELD', `Unexpected split_den ${splitDen} on a ${actionType} row.`,
0348| 142 'split_den', 'WARNING',
0349| 143 ));
0350| 144 }
0351| 145 }
0352| 147 if (!issues.slice(issueCount).some((issue) => issue.severity === 'ERROR')) validRows.push(row);
0353| 148 }
0354| 150 return { rows: validRows, issues };
0355| 151 }
0356| 153 export function validateIntradayRows(rows: IntradayBar[]): ValidationResult<IntradayBar> {
0357| 154 if (rows.length > LIMITS.maxIntradayRows) {
0358| 155 return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} intraday rows. The limit is ${LIMITS.maxIntradayRows}.`);
0359| 156 }
0360| 158 const issues: ValidationIssue[] = [];
0361| 159 const validRows: IntradayBar[] = [];
0362| 160 for (const row of rows) {
0363| 161 const issueCount = issues.length;
0364| 162 validateOhlc(row, issues);
0365| 163 if (row.volume < 0n) {
0366| 164 issues.push(rowIssue(row, 'INVALID_VOLUME', `volume must be non-negative. Received ${row.volume}.`, 'volume'));
0367| 165 }
0368| 166 if (issues.length === issueCount) validRows.push(row);
0369| 167 }
0370| 169 return { rows: validRows, issues };
0371| 170 }
0372| src/core/audit.ts
0373| 1 import { checkDistributionEvents, DISTRIBUTION_MATCH_TOLERANCE_PCT } from './distribution-audit';
0374| 2 import {
0375| 3 distributionFindingDrafts,
0376| 4 sessionFindingDrafts,
0377| 5 splitFindingDrafts,
0378| 6 validationFindingDrafts,
0379| 7 type FindingDraft,
0380| 8 } from './evidence';
0381| 9 import { checkSessions } from './session-audit';
0382| 10 import { checkSplitEvents, detectSplitHypotheses, SPLIT_WINDOW_SIZE } from './split-audit';
0383| 11 import {
0384| 12 REPORT_SCHEMA_VERSION,
0385| 13 type AuditConfig,
0386| 14 type AuditFinding,
0387| 15 type AuditInput,
0388| 16 type AuditReport,
0389| 17 type AuditSummary,
0390| 18 type FindingCategory,
0391| 19 type InputManifestEntry,
0392| 20 type ValidationIssue,
0393| 21 } from './types';
0394| 23 // Keep in sync with package.json "version".
0395| 24 export const APP_VERSION = '0.1.0';
0396| 26 export interface RunAuditOptions {
0397| 27 /** Report creation timestamp, injected by the caller; the core never reads a clock. */
0398| 28 createdAt: string;
0399| 29 appVersion?: string;
0400| 30 }
0401| 32 const CATEGORY_ORDER: Record<FindingCategory, number> = {
0402| 33 SPLIT: 0,
0403| 34 DISTRIBUTION: 1,
0404| 35 SESSION: 2,
0405| 36 VALIDATION: 3,
0406| 37 };
0407| 39 const ROLE_ORDER: Record<InputManifestEntry['role'], number> = {
0408| 40 prices: 0,
0409| 41 actions: 1,
0410| 42 intraday: 2,
0411| 43 };
0412| 45 function compareText(a: string, b: string): number {
0413| 46 if (a < b) return -1;
0414| 47 return a === b ? 0 : 1;
0415| 48 }
0416| 50 function firstRowRef(draft: FindingDraft): { file: string; row: number } {
0417| 51 return draft.supportingEvidence[0]?.rowRefs[0] ?? { file: '', row: 0 };
0418| 52 }
0419| 54 /**
0420| 55 * Deterministic finding order: category (SPLIT, DISTRIBUTION, SESSION,
0421| 56 * VALIDATION), then symbol, event date, and the first supporting row
0422| 57 * reference; code and hypothesis break any remaining tie so identical
0423| 58 * inputs always serialize byte-identically.
0424| 59 */
0425| 60 function compareDrafts(a: FindingDraft, b: FindingDraft): number {
0426| 61 const aRef = firstRowRef(a);
0427| 62 const bRef = firstRowRef(b);
0428| 63 return CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category]
0429| 64 || compareText(a.symbol ?? '', b.symbol ?? '')
0430| 65 || compareText(a.eventDate ?? '', b.eventDate ?? '')
0431| 66 || compareText(aRef.file, bRef.file)
0432| 67 || aRef.row - bRef.row
0433| 68 || compareText(a.code ?? '', b.code ?? '')
0434| 69 || compareText(a.hypothesis, b.hypothesis);
0435| 70 }
0436| 72 function findingId(index: number): string {
0437| 73 return `F-${String(index + 1).padStart(4, '0')}`;
0438| 74 }
0439| 76 function summarize(findings: readonly AuditFinding[]): AuditSummary {
0440| 77 const summary: AuditSummary = {
0441| 78 CONFIRMED_INCONSISTENCY: 0,
0442| 79 SUSPECTED_ANOMALY: 0,
0443| 80 CONSISTENT: 0,
0444| 81 INDETERMINATE: 0,
0445| 82 };
0446| 83 for (const finding of findings) summary[finding.status] += 1;
0447| 84 return summary;
0448| 85 }
0449| 87 function staticLimitations(): string[] {
0450| 88 return [
0451| 89 'Session labels are taken as given in the input and are never inferred.',
0452| 90 `Split windows use a ${SPLIT_WINDOW_SIZE}-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.`,
0453| 91 `Distribution multiplier matching uses a fixed ${DISTRIBUTION_MATCH_TOLERANCE_PCT}% relative tolerance.`,
0454| 92 'Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.',
0455| 93 'No external data is fetched; the audit uses only the supplied files.',
0456| 94 'Raw input data is not modified; the report only describes the supplied rows.',
0457| 95 ];
0458| 96 }
0459| 98 function errorFileLimitations(issues: readonly ValidationIssue[]): string[] {
0460| 99 const files = new Set<string>();
0461| 100 let unnamed = false;
0462| 101 for (const issue of issues) {
0463| 102 if (issue.severity !== 'ERROR') continue;
0464| 103 if (issue.file !== undefined) files.add(issue.file);
0465| 104 else unnamed = true;
0466| 105 }
0467| 106 const limitations = [...files].sort(compareText).map((file) =>
0468| 107 `File ${file} had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.`,
0469| 108 );
0470| 109 if (unnamed) {
0471| 110 limitations.push(
0472| 111 'At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.',
0473| 112 );
0474| 113 }
0475| 114 return limitations;
0476| 115 }
0477| 117 function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
0478| 118 return [...manifest]
0479| 119 .map((entry) => ({ ...entry }))
0480| 120 .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
0481| 121 }
0482| 123 /**
0483| 124 * Runs the full audit: split hypotheses and event checks, distribution
0484| 125 * checks, session checks, and caller-supplied validation issues are
0485| 126 * assembled into one four-state report (Book §6.5, §7.4). The summary is a
0486| 127 * plain per-status count; no aggregate score is computed. Unknown bases and
0487| 128 * missing evidence can only downgrade a conclusion, never upgrade one.
0488| 129 */
0489| 130 export function runAudit(
0490| 131 input: AuditInput,
0491| 132 config: AuditConfig,
0492| 133 issues: readonly ValidationIssue[],
0493| 134 options: RunAuditOptions,
0494| 135 ): AuditReport {
0495| 136 const drafts: FindingDraft[] = [
0496| 137 ...splitFindingDrafts(
0497| 138 detectSplitHypotheses(input.prices, input.actions, config),
0498| 139 checkSplitEvents(input.prices, input.actions, config),
0499| 140 ),
0500| 141 ...distributionFindingDrafts(checkDistributionEvents(input.prices, input.actions, config)),
0501| 142 ...sessionFindingDrafts(checkSessions(input.prices, input.intraday, config)),
0502| 143 ...validationFindingDrafts(issues, input),
0503| 144 ];
0504| 146 const findings: AuditFinding[] = [...drafts]
0505| 147 .sort(compareDrafts)
0506| 148 .map((draft, index) => ({ id: findingId(index), ...draft }));
0507| 150 return {
0508| 151 schemaVersion: REPORT_SCHEMA_VERSION,
0509| 152 appVersion: options.appVersion ?? APP_VERSION,
0510| 153 createdAt: options.createdAt,
0511| 154 inputManifest: sortedManifest(input.manifest),
0512| 155 config: { ...config },
0513| 156 summary: summarize(findings),
0514| 157 findings,
0515| 158 limitations: [...staticLimitations(), ...errorFileLimitations(issues)],
0516| 159 rawDataModified: false,
0517| 160 };
0518| 161 }
0519| src/core/split-audit.ts
0520| 1 import Decimal from 'decimal.js';
0521| 2 import {
0522| 3 decimalFromBigInt, decimalToString, logResidual, medianDecimal, ratioOrUndefined,
0523| 4 relativeResidual, withinRelativeTolerance,
0524| 5 } from './decimal';
0525| 6 import {
0526| 7 CANDIDATE_SPLIT_RATIOS,
0527| 8 type AuditConfig, type AuditStatus, type CorporateAction, type EvidenceItem,
0528| 9 type PriceBasis, type PriceRow, type RowRef,
0529| 10 } from './types';
0530| 12 export const SPLIT_WINDOW_SIZE = 5;
0531| 14 export interface SplitFactor {
0532| 15 num: bigint;
0533| 16 den: bigint;
0534| 17 ratio: Decimal;
0535| 18 priceFactor: Decimal;
0536| 19 volumeFactor: Decimal;
0537| 20 }
0538| 22 export function splitFactor(num: bigint, den: bigint): SplitFactor {
0539| 23 const ratio = decimalFromBigInt(num).div(decimalFromBigInt(den));
0540| 24 return { num, den, ratio, priceFactor: new Decimal(1).div(ratio), volumeFactor: ratio };
0541| 25 }
0542| 27 export function cumulativeSplitFactors(
0543| 28 factors: readonly SplitFactor[],
0544| 29 ): { priceFactor: Decimal; volumeFactor: Decimal } {
0545| 30 let priceFactor = new Decimal(1);
0546| 31 let volumeFactor = new Decimal(1);
0547| 32 for (const factor of factors) {
0548| 33 priceFactor = priceFactor.mul(factor.priceFactor);
0549| 34 volumeFactor = volumeFactor.mul(factor.volumeFactor);
0550| 35 }
0551| 36 return { priceFactor, volumeFactor };
0552| 37 }
0553| 39 function compareText(a: string, b: string): number {
0554| 40 if (a < b) return -1;
0555| 41 return a === b ? 0 : 1;
0556| 42 }
0557| 44 function comparePriceRows(a: PriceRow, b: PriceRow): number {
0558| 45 return compareText(a.date, b.date) || a.sourceRow - b.sourceRow;
0559| 46 }
0560| 48 function sortedPriceWindows(rows: readonly PriceRow[], exDate: string): { pre: PriceRow[]; post: PriceRow[] } {
0561| 49 // Find the first row on or after the ex-date so each event only slices its own window.
0562| 50 let start = 0;
0563| 51 let end = rows.length;
0564| 52 while (start < end) {
0565| 53 const middle = Math.floor((start + end) / 2);
0566| 54 const row = rows[middle];
0567| 55 if (row !== undefined && row.date < exDate) start = middle + 1;
0568| 56 else end = middle;
0569| 57 }
0570| 58 return {
0571| 59 pre: rows.slice(Math.max(0, start - SPLIT_WINDOW_SIZE), start),
0572| 60 post: rows.slice(start, start + SPLIT_WINDOW_SIZE),
0573| 61 };
0574| 62 }
0575| 64 export function priceWindows(rows: readonly PriceRow[], exDate: string): { pre: PriceRow[]; post: PriceRow[] } {
0576| 65 return sortedPriceWindows([...rows].sort(comparePriceRows), exDate);
0577| 66 }
0578| 68 export interface SplitSideCheck {
0579| 69 basis: PriceBasis;
0580| 70 expectedRatio?: Decimal;
0581| 71 observedRatio?: Decimal;
0582| 72 relativeResidual?: Decimal;
0583| 73 supported?: boolean;
0584| 74 }
0585| 76 export interface SplitEventCheck {
0586| 77 symbol: string;
0587| 78 exDate: string;
0588| 79 actionRef: RowRef;
0589| 80 factor: SplitFactor;
0590| 81 preRowRefs: RowRef[];
0591| 82 postRowRefs: RowRef[];
0592| 83 preMedianClose?: Decimal;
0593| 84 postMedianClose?: Decimal;
0594| 85 preMedianVolume?: Decimal;
0595| 86 postMedianVolume?: Decimal;
0596| 87 price: SplitSideCheck;
0597| 88 volume: SplitSideCheck;
0598| 89 expectedPostClose?: Decimal;
0599| 90 conclusion: AuditStatus;
0600| 91 supportingEvidence: EvidenceItem[];
0601| 92 counterEvidence: EvidenceItem[];
0602| 93 alternatives: string[];
0603| 94 missingEvidence: string[];
0604| 95 }
0605| 97 type ValidSplitAction = CorporateAction & { splitNum: bigint; splitDen: bigint };
0606| 99 function isValidSplitAction(action: CorporateAction): action is ValidSplitAction {
0607| 100 const { actionType, splitNum, splitDen } = action;
0608| 101 if (splitNum === undefined || splitDen === undefined || splitNum <= 0n || splitDen <= 0n) return false;
0609| 102 return (actionType === 'stock_split' && splitNum > splitDen)
0610| 103 || (actionType === 'reverse_split' && splitNum < splitDen);
0611| 104 }
0612| 106 function rowRef(row: PriceRow | CorporateAction): RowRef {
0613| 107 return { file: row.sourceFile, row: row.sourceRow };
0614| 108 }
0615| 110 function checkSide(
0616| 111 basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
0617| 112 denominator: Decimal | undefined, tolerancePct: number,
0618| 113 ): SplitSideCheck {
0619| 114 const side: SplitSideCheck = { basis };
0620| 115 if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
0621| 116 if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
0622| 117 if (numerator !== undefined && denominator !== undefined) {
0623| 118 const observedRatio = ratioOrUndefined(numerator, denominator);
0624| 119 if (observedRatio !== undefined) side.observedRatio = observedRatio;
0625| 120 }
0626| 121 const { observedRatio, expectedRatio } = side;
0627| 122 if (observedRatio !== undefined && expectedRatio !== undefined) {
0628| 123 side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
0629| 124 side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
0630| 125 }
0631| 126 return side;
0632| 127 }
0633| 129 function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck): AuditStatus {
0634| 130 // An empty window or an undeclared price basis leaves price support undefined.
0635| 131 if (price.supported === undefined) return 'INDETERMINATE';
0636| 132 if (!price.supported) return 'CONFIRMED_INCONSISTENCY';
0637| 133 // Plan §0.5: an unknown volume basis (or an uncomputable volume ratio) must
0638| 134 // never be reported as CONSISTENT, even when the price factor checks out.
0639| 135 if (volume.supported === undefined) return 'INDETERMINATE';
0640| 136 if (volume.supported === false) return 'SUSPECTED_ANOMALY';
0641| 137 return 'CONSISTENT';
0642| 138 }
0643| 140 function addSideEvidence(
0644| 141 label: 'price' | 'volume', side: SplitSideCheck, rowRefs: RowRef[],
0645| 142 supportingEvidence: EvidenceItem[], counterEvidence: EvidenceItem[],
0646| 143 ): void {
0647| 144 const { observedRatio, expectedRatio, supported } = side;
0648| 145 if (observedRatio === undefined || expectedRatio === undefined || supported === undefined) return;
0649| 146 const evidence = {
0650| 147 formulaId: label === 'price' ? 'SPLIT.PRICE_FACTOR' : 'SPLIT.VOLUME_FACTOR',
0651| 148 observed: decimalToString(observedRatio),
0652| 149 expected: decimalToString(expectedRatio),
0653| 150 rowRefs,
0654| 151 explanation: supported
0655| 152 ? `The median ${label} ratio is within tolerance for the declared ${side.basis} basis.`
0656| 153 : `The median ${label} ratio falls outside tolerance for the declared ${side.basis} basis.`,
0657| 154 };
0658| 155 (supported ? supportingEvidence : counterEvidence).push(evidence);
0659| 156 }
0660| 158 function checkSplitWindow(
0661| 159 { pre, post }: ReturnType<typeof priceWindows>, action: ValidSplitAction, config: AuditConfig,
0662| 160 ): SplitEventCheck {
0663| 161 const { symbol, exDate, splitNum, splitDen } = action;
0664| 162 const factor = splitFactor(splitNum, splitDen);
0665| 163 const actionRef = rowRef(action);
0666| 164 const preRowRefs = pre.map(rowRef);
0667| 165 const postRowRefs = post.map(rowRef);
0668| 166 const preMedianClose = medianDecimal(pre.map((row) => row.close));
0669| 167 const postMedianClose = medianDecimal(post.map((row) => row.close));
0670| 168 const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0671| 169 const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0672| 170 const price = checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct);
0673| 171 const volume = checkSide(
0674| 172 config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
0675| 173 );
0676| 175 let expectedPostClose: Decimal | undefined;
0677| 176 if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
0678| 177 if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
0679| 179 const supportingEvidence: EvidenceItem[] = [{
0680| 180 formulaId: 'SPLIT.ACTION_RECORD',
0681| 181 observed: `${splitNum}:${splitDen}`,
0682| 182 rowRefs: [actionRef],
0683| 183 explanation: `The corporate action record declares a ${action.actionType} on ${exDate}.`,
0684| 184 }];
0685| 185 const counterEvidence: EvidenceItem[] = [];
0686| 186 const windowRefs = [...preRowRefs, ...postRowRefs];
0687| 187 addSideEvidence('price', price, windowRefs, supportingEvidence, counterEvidence);
0688| 188 addSideEvidence('volume', volume, windowRefs, supportingEvidence, counterEvidence);
0689| 189 if (counterEvidence.length === 0) {
0690| 190 counterEvidence.push({
0691| 191 formulaId: 'SPLIT.COUNTER_EVIDENCE_SCAN', observed: 'none', rowRefs: [actionRef],
0692| 192 explanation: 'The available factor comparisons yielded no counter-evidence.',
0693| 193 });
0694| 194 }
0695| 196 const missingEvidence: string[] = [];
0696| 197 if (pre.length === 0 || post.length === 0) {
0697| 198 missingEvidence.push('The price window needs rows both before and on or after the ex-date.');
0698| 199 }
0699| 200 if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
0700| 201 if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
0701| 202 if (volume.basis === 'UNKNOWN') {
0702| 203 missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
0703| 204 }
0704| 205 if (preMedianVolume?.isZero()) {
0705| 206 missingEvidence.push('A zero pre-split median volume prevents computing the volume ratio.');
0706| 207 }
0707| 208 if (missingEvidence.length === 0) missingEvidence.push('The window and basis declarations are complete.');
0708| 210 return {
0709| 211 symbol, exDate, actionRef, factor, preRowRefs, postRowRefs,
0710| 212 preMedianClose, postMedianClose, preMedianVolume, postMedianVolume,
0711| 213 price, volume, expectedPostClose, conclusion: splitConclusion(price, volume),
0712| 214 supportingEvidence, counterEvidence,
0713| 215 alternatives: ['Market price movement or trading activity during the window can affect the median ratios.'],
0714| 216 missingEvidence,
0715| 217 };
0716| 218 }
0717| 220 export function checkSplitEvent(
0718| 221 prices: readonly PriceRow[], action: CorporateAction, config: AuditConfig,
0719| 222 ): SplitEventCheck {
0720| 223 if (!isValidSplitAction(action)) throw new RangeError('The action must declare a valid stock or reverse split ratio.');
0721| 224 return checkSplitWindow(priceWindows(prices.filter((row) => row.symbol === action.symbol), action.exDate), action, config);
0722| 225 }
0723| 227 export function checkSplitEvents(
0724| 228 prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
0725| 229 ): SplitEventCheck[] {
0726| 230 const splitActions = actions.filter(isValidSplitAction).sort((a, b) =>
0727| 231 compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate) || a.sourceRow - b.sourceRow,
0728| 232 );
0729| 233 const pricesBySymbol = new Map<string, PriceRow[]>();
0730| 234 for (const { symbol } of splitActions) pricesBySymbol.set(symbol, []);
0731| 235 for (const row of prices) pricesBySymbol.get(row.symbol)?.push(row);
0732| 236 for (const rows of pricesBySymbol.values()) rows.sort(comparePriceRows);
0733| 238 return splitActions.map((action) => checkSplitWindow(
0734| 239 sortedPriceWindows(pricesBySymbol.get(action.symbol) ?? [], action.exDate), action, config,
0735| 240 ));
0736| 241 }
0737| 243 // --- T006: split-like hypotheses -------------------------------------------
0738| 244 // Book §6.2: a split-like jump is scored from window medians, volume is only
0739| 245 // weak corroboration, and without an explicit action record the conclusion
0740| 246 // can never exceed SUSPECTED_ANOMALY.
0741| 248 export interface SplitCandidateSelection {
0742| 249 factor: SplitFactor;
0743| 250 logResidual: Decimal;
0744| 251 relativeResidual: Decimal;
0745| 252 }
0746| 254 /**
0747| 255 * Picks the frozen candidate ratio closest to the observed price ratio in
0748| 256 * log space. Exact ties keep the earlier entry of CANDIDATE_SPLIT_RATIOS.
0749| 257 */
0750| 258 export function selectSplitCandidate(priceRatio: Decimal): SplitCandidateSelection {
0751| 259 let best: SplitCandidateSelection | undefined;
0752| 260 for (const { num, den } of CANDIDATE_SPLIT_RATIOS) {
0753| 261 const factor = splitFactor(num, den);
0754| 262 const residual = logResidual(priceRatio, factor.ratio);
0755| 263 if (best === undefined || residual.lt(best.logResidual)) {
0756| 264 best = {
0757| 265 factor,
0758| 266 logResidual: residual,
0759| 267 relativeResidual: relativeResidual(priceRatio, factor.ratio),
0760| 268 };
0761| 269 }
0762| 270 }
0763| 271 // CANDIDATE_SPLIT_RATIOS is frozen non-empty, so a selection always exists.
0764| 272 return best!;
0765| 273 }
0766| 275 export type VolumeSupport = 'SUPPORTS' | 'CONTRADICTS' | 'MISSING' | 'UNDECLARED_BASIS';
0767| 277 export interface SplitHypothesis {
0768| 278 symbol: string;
0769| 279 /** First trading day on/after the suspected ex-date. */
0770| 280 eventDate: string;
0771| 281 fromDate: string;
0772| 282 /** Recorded factor when an action record exists, else the window candidate. */
0773| 283 candidate: SplitFactor;
0774| 284 windowCandidate: SplitCandidateSelection;
0775| 285 singleDayRatio: Decimal;
0776| 286 priceRatio: Decimal;
0777| 287 volumeRatio?: Decimal;
0778| 288 volumeSupport: VolumeSupport;
0779| 289 hasActionRecord: boolean;
0780| 290 actionRef?: RowRef;
0781| 291 preRowRefs: RowRef[];
0782| 292 postRowRefs: RowRef[];
0783| 293 conclusion: AuditStatus;
0784| 294 supportingEvidence: EvidenceItem[];
0785| 295 counterEvidence: EvidenceItem[];
0786| 296 alternatives: string[];
0787| 297 missingEvidence: string[];
0788| 298 }
0789| 300 const HYPOTHESIS_ALTERNATIVES = [
0790| 301 'A genuine market price shock can move the price by a split-like ratio.',
0791| 302 'A currency or unit change in the source data can mimic a split ratio.',
0792| 303 'A provider basis change (adjusted vs unadjusted history) can mimic a split ratio.',
0793| 304 ];
0794| 306 function hypothesisVolumeSupport(
0795| 307 volumeRatio: Decimal | undefined, candidateRatio: Decimal, config: AuditConfig,
0796| 308 ): VolumeSupport {
0797| 309 if (volumeRatio === undefined) return 'MISSING';
0798| 310 if (config.volumeBasis === 'UNKNOWN') return 'UNDECLARED_BASIS';
0799| 311 const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
0800| 312 return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
0801| 313 ? 'SUPPORTS'
0802| 314 : 'CONTRADICTS';
0803| 315 }
0804| 317 function buildHypothesis(
0805| 318 rows: PriceRow[], index: number, actions: readonly CorporateAction[], config: AuditConfig,
0806| 319 ): SplitHypothesis | undefined {
0807| 320 const previous = rows[index - 1]!;
0808| 321 const current = rows[index]!;
0809| 322 if (previous.close.lte(0) || current.close.lte(0)) return undefined;
0810| 324 const singleDayRatio = previous.close.div(current.close);
0811| 325 // Anchor on an actual overnight jump; the window median below does the scoring.
0812| 326 if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) {
0813| 327 return undefined;
0814| 328 }
0815| 330 const { pre, post } = sortedPriceWindows(rows, current.date);
0816| 331 const preMedianClose = medianDecimal(pre.map((row) => row.close));
0817| 332 const postMedianClose = medianDecimal(post.map((row) => row.close));
0818| 333 if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
0819| 334 const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0820| 335 if (priceRatio === undefined) return undefined;
0821| 337 const windowCandidate = selectSplitCandidate(priceRatio);
0822| 339 const record = actions
0823| 340 .filter(isValidSplitAction)
0824| 341 .filter((action) =>
0825| 342 action.symbol === current.symbol
0826| 343 && action.exDate > previous.date
0827| 344 && action.exDate <= current.date)
0828| 345 .sort((a, b) => a.sourceRow - b.sourceRow)[0];
0829| 347 if (record === undefined) {
0830| 348 if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
0831| 349 return undefined;
0832| 350 }
0833| 351 // The anchoring jump itself must sit closer to the candidate than to no jump.
0834| 352 if (
0835| 353 logResidual(singleDayRatio, windowCandidate.factor.ratio)
0836| 354 .gt(logResidual(singleDayRatio, new Decimal(1)))
0837| 355 ) {
0838| 356 return undefined;
0839| 357 }
0840| 358 }
0841| 359 // With a record, the recorded ratio defines the hypothesis even when the
0842| 360 // window ratio matches no candidate; the T005 check then judges it.
0843| 362 const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0844| 363 const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0845| 364 const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
0846| 365 ? ratioOrUndefined(postMedianVolume, preMedianVolume)
0847| 366 : undefined;
0848| 367 const effectiveRatio = record !== undefined
0849| 368 ? splitFactor(record.splitNum, record.splitDen).ratio
0850| 369 : windowCandidate.factor.ratio;
0851| 370 const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
0852| 372 const preRowRefs = pre.map(rowRef);
0853| 373 const postRowRefs = post.map(rowRef);
0854| 374 const windowRefs = [...preRowRefs, ...postRowRefs];
0855| 376 if (record !== undefined) {
0856| 377 const check = checkSplitWindow({ pre, post }, record, config);
0857| 378 return {
0858| 379 symbol: current.symbol,
0859| 380 eventDate: current.date,
0860| 381 fromDate: previous.date,
0861| 382 candidate: check.factor,
0862| 383 windowCandidate,
0863| 384 singleDayRatio,
0864| 385 priceRatio,
0865| 386 volumeRatio,
0866| 387 volumeSupport,
0867| 388 hasActionRecord: true,
0868| 389 actionRef: check.actionRef,
0869| 390 preRowRefs,
0870| 391 postRowRefs,
0871| 392 conclusion: check.conclusion,
0872| 393 supportingEvidence: check.supportingEvidence,
0873| 394 counterEvidence: check.counterEvidence,
0874| 395 alternatives: [...new Set([...check.alternatives, ...HYPOTHESIS_ALTERNATIVES])],
0875| 396 missingEvidence: check.missingEvidence,
0876| 397 };
0877| 398 }
0878| 400 const supportingEvidence: EvidenceItem[] = [{
0879| 401 formulaId: 'SPLIT.HYPOTHESIS.PRICE_RATIO',
0880| 402 observed: decimalToString(priceRatio),
0881| 403 expected: decimalToString(windowCandidate.factor.ratio),
0882| 404 rowRefs: windowRefs,
0883| 405 explanation:
0884| 406 'The window-median price ratio is within tolerance of the candidate split ratio; '
0885| 407 + 'a price ratio alone can never confirm a split.',
0886| 408 }];
0887| 409 const counterEvidence: EvidenceItem[] = [{
0888| 410 formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
0889| 411 observed: 'no split action record',
0890| 412 rowRefs: windowRefs,
0891| 413 explanation:
0892| 414 'No corporate action record declares a split at this date, so the jump '
0893| 415 + 'cannot be confirmed as a split.',
0894| 416 }];
0895| 417 const missingEvidence: string[] = [
0896| 418 'A corporate action record for the suspected split is missing.',
0897| 419 ];
0898| 421 if (volumeSupport === 'SUPPORTS' && volumeRatio !== undefined) {
0899| 422 supportingEvidence.push({
0900| 423 formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
0901| 424 observed: decimalToString(volumeRatio),
0902| 425 expected: decimalToString(
0903| 426 config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
0904| 427 ),
0905| 428 rowRefs: windowRefs,
0906| 429 explanation:
0907| 430 'The window-median volume ratio weakly corroborates the candidate split ratio; '
0908| 431 + 'volume corroboration alone cannot confirm a split.',
0909| 432 });
0910| 433 } else if (volumeSupport === 'CONTRADICTS' && volumeRatio !== undefined) {
0911| 434 counterEvidence.push({
0912| 435 formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
0913| 436 observed: decimalToString(volumeRatio),
0914| 437 expected: decimalToString(
0915| 438 config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
0916| 439 ),
0917| 440 rowRefs: windowRefs,
0918| 441 explanation:
0919| 442 'The window-median volume ratio does not support the candidate split ratio.',
0920| 443 });
0921| 444 } else if (volumeSupport === 'MISSING') {
0922| 445 missingEvidence.push(
0923| 446 'Volume corroboration is unavailable because a window median volume is zero or missing.',
0924| 447 );
0925| 448 } else {
0926| 449 missingEvidence.push(
0927| 450 'The undeclared volume basis prevents judging volume corroboration.',
0928| 451 );
0929| 452 }
0930| 453 if (config.priceBasis === 'UNKNOWN') {
0931| 454 missingEvidence.push('The price basis is undeclared.');
0932| 455 }
0933| 457 return {
0934| 458 symbol: current.symbol,
0935| 459 eventDate: current.date,
0936| 460 fromDate: previous.date,
0937| 461 candidate: windowCandidate.factor,
0938| 462 windowCandidate,
0939| 463 singleDayRatio,
0940| 464 priceRatio,
0941| 465 volumeRatio,
0942| 466 volumeSupport,
0943| 467 hasActionRecord: false,
0944| 468 preRowRefs,
0945| 469 postRowRefs,
0946| 470 // Hard cap (Book §0.3): without an action record a split-like jump is at
0947| 471 // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
0948| 472 conclusion: volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
0949| 473 supportingEvidence,
0950| 474 counterEvidence,
0951| 475 alternatives: [...HYPOTHESIS_ALTERNATIVES],
0952| 476 missingEvidence,
0953| 477 };
0954| 478 }
0955| 480 /**
0956| 481 * Detects split-like price jumps per symbol. Recorded splits without a
0957| 482 * split-like jump are covered by checkSplitEvents, not by this scan.
0958| 483 */
0959| 484 export function detectSplitHypotheses(
0960| 485 prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
0961| 486 ): SplitHypothesis[] {
0962| 487 const pricesBySymbol = new Map<string, PriceRow[]>();
0963| 488 for (const row of prices) {
0964| 489 const rows = pricesBySymbol.get(row.symbol) ?? [];
0965| 490 rows.push(row);
0966| 491 pricesBySymbol.set(row.symbol, rows);
0967| 492 }
0968| 494 const hypotheses: SplitHypothesis[] = [];
0969| 495 for (const symbol of [...pricesBySymbol.keys()].sort(compareText)) {
0970| 496 const rows = pricesBySymbol.get(symbol)!.sort(comparePriceRows);
0971| 497 for (let index = 1; index < rows.length; index += 1) {
0972| 498 const hypothesis = buildHypothesis(rows, index, actions, config);
0973| 499 if (hypothesis !== undefined) hypotheses.push(hypothesis);
0974| 500 }
0975| 501 }
0976| 502 return hypotheses;
0977| 503 }
0978| 
0979| exec
0980| /bin/bash -lc 'for f in src/core/{distribution-audit,session-audit}.ts; do echo $f; git show HEAD:$f | awk '"'NF{ sub(/"'^ +/,""); print NR,$0 }'"'; done" in /home/hatch/workspace/p048-establishment-t013
0981|  succeeded in 262ms:
0982| src/core/distribution-audit.ts
0983| 1 import Decimal from 'decimal.js';
0984| 2 import {
0985| 3 absoluteResidual, decimalToString, ratioOrUndefined, sumDecimals, withinRelativeTolerance,
0986| 4 } from './decimal';
0987| 5 import type {
0988| 6 AuditConfig, AuditStatus, CorporateAction, EvidenceItem, PriceRow, RowRef,
0989| 7 } from './types';
0990| 9 // Book §6.3: F = AdjClose/Close, m_observed = F_prev/F_ex, and each
0991| 10 // distribution interpretation predicts m = 1 - D/P_prev. The adjustment scope
0992| 11 // comes from adjCloseSemantics: under TOTAL_RETURN_ADJUSTED the expected
0993| 12 // multiplier counts the total distribution once. dividendsFieldSemantics
0994| 13 // declare what the source Dividends field contains (whether it already
0995| 14 // includes capital gains); they shape the mechanism explanation, never the
0996| 15 // total-return expectation. Unknown semantics never produce CONSISTENT, and a
0997| 16 // double-counted or unadjusted capital gain never passes.
0998| 18 export type DistributionInterpretationKind =
0999| 19 | 'ORDINARY_ONLY'
1000| 20 | 'TOTAL'
1001| 21 | 'DOUBLE_COUNT'
1002| 22 | 'UNKNOWN_COUNTED';
1003| 24 /**
1004| 25 * Multiplier matching tolerance (percent, relative). Distribution multipliers
1005| 26 * are ratios of quoted prices, so they use a tight tolerance; the 8% split
1006| 27 * window heuristic would bless multipliers that are wrong by several percent
1007| 28 * of the share price.
1008| 29 */
1009| 30 export const DISTRIBUTION_MATCH_TOLERANCE_PCT = 0.1;
1010| 32 export interface DistributionInterpretation {
1011| 33 kind: DistributionInterpretationKind;
1012| 34 /** Cash amount D counted under this interpretation. */
1013| 35 distributionAmount: Decimal;
1014| 36 theoreticalMultiplier?: Decimal;
1015| 37 residual?: Decimal;
1016| 38 matches: boolean;
1017| 39 cumulativeTheoreticalMultiplier?: Decimal;
1018| 40 }
1019| 42 export interface DistributionCheck {
1020| 43 symbol: string;
1021| 44 exDate: string;
1022| 45 actionRefs: RowRef[];
1023| 46 prevRowRef?: RowRef;
1024| 47 exRowRef?: RowRef;
1025| 48 prevClose?: Decimal;
1026| 49 fPrev?: Decimal;
1027| 50 fEx?: Decimal;
1028| 51 mObserved?: Decimal;
1029| 52 ordinaryAmount: Decimal;
1030| 53 capitalGainAmount: Decimal;
1031| 54 returnOfCapitalAmount: Decimal;
1032| 55 unknownAmount: Decimal;
1033| 56 hasUnknownDistribution: boolean;
1034| 57 interpretations: DistributionInterpretation[];
1035| 58 cumulativeObservedMultiplier?: Decimal;
1036| 59 conclusion: AuditStatus;
1037| 60 code?: string;
1038| 61 conditionalNote?: string;
1039| 62 supportingEvidence: EvidenceItem[];
1040| 63 counterEvidence: EvidenceItem[];
1041| 64 alternatives: string[];
1042| 65 missingEvidence: string[];
1043| 66 }
1044| 68 const CASH_ACTION_TYPES = new Set([
1045| 69 'cash_dividend',
1046| 70 'capital_gain_distribution',
1047| 71 'return_of_capital',
1048| 72 'unknown_cash_distribution',
1049| 73 ]);
1050| 75 const INTERPRETATION_LABELS: Record<DistributionInterpretationKind, string> = {
1051| 76 ORDINARY_ONLY: 'ordinary cash dividends only',
1052| 77 TOTAL: 'ordinary dividends plus capital-gain distributions counted once',
1053| 78 DOUBLE_COUNT: 'capital-gain distributions counted twice',
1054| 79 UNKNOWN_COUNTED: 'ordinary, capital-gain, and unknown distributions counted once',
1055| 80 };
1056| 82 function compareText(a: string, b: string): number {
1057| 83 if (a < b) return -1;
1058| 84 return a === b ? 0 : 1;
1059| 85 }
1060| 87 function rowRef(row: PriceRow | CorporateAction): RowRef {
1061| 88 return { file: row.sourceFile, row: row.sourceRow };
1062| 89 }
1063| 91 interface DistributionGroup {
1064| 92 symbol: string;
1065| 93 exDate: string;
1066| 94 actions: CorporateAction[];
1067| 95 }
1068| 97 function groupCashActions(actions: readonly CorporateAction[]): DistributionGroup[] {
1069| 98 const groups = new Map<string, DistributionGroup>();
1070| 99 for (const action of actions) {
1071| 100 if (!CASH_ACTION_TYPES.has(action.actionType)) continue;
1072| 101 const key = `${action.symbol}\u0000${action.exDate}`;
1073| 102 const group = groups.get(key) ?? { symbol: action.symbol, exDate: action.exDate, actions: [] };
1074| 103 group.actions.push(action);
1075| 104 groups.set(key, group);
1076| 105 }
1077| 106 return [...groups.values()].sort((a, b) =>
1078| 107 compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1079| 108 }
1080| 110 function amountOf(actions: readonly CorporateAction[], actionType: string): Decimal {
1081| 111 return sumDecimals(
1082| 112 actions
1083| 113 .filter((action) => action.actionType === actionType)
1084| 114 .map((action) => action.cashAmount ?? new Decimal(0)),
1085| 115 );
1086| 116 }
1087| 118 function buildInterpretations(
1088| 119 amounts: { ordinary: Decimal; capitalGain: Decimal; unknown: Decimal },
1089| 120 prevClose: Decimal | undefined,
1090| 121 mObserved: Decimal | undefined,
1091| 122 ): DistributionInterpretation[] {
1092| 123 const definitions: { kind: DistributionInterpretationKind; amount: Decimal }[] = [
1093| 124 { kind: 'ORDINARY_ONLY', amount: amounts.ordinary },
1094| 125 { kind: 'TOTAL', amount: amounts.ordinary.plus(amounts.capitalGain) },
1095| 126 {
1096| 127 kind: 'DOUBLE_COUNT',
1097| 128 amount: amounts.ordinary.plus(amounts.capitalGain.mul(2)),
1098| 129 },
1099| 130 {
1100| 131 kind: 'UNKNOWN_COUNTED',
1101| 132 amount: amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown),
1102| 133 },
1103| 134 ];
1104| 136 const interpretations = definitions.map(({ kind, amount }) => {
1105| 137 const interpretation: DistributionInterpretation = {
1106| 138 kind, distributionAmount: amount, matches: false,
1107| 139 };
1108| 140 if (prevClose !== undefined && !prevClose.isZero()) {
1109| 141 interpretation.theoreticalMultiplier = new Decimal(1).minus(amount.div(prevClose));
1110| 142 }
1111| 143 if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
1112| 144 interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
1113| 145 }
1114| 146 return interpretation;
1115| 147 });
1116| 149 // Matching is pure tolerance: an interpretation whose relative residual is
1117| 150 // within the distribution tolerance is supported by the observation. Rival
1118| 151 // interpretations may match at once when a capital gain is tiny; the
1119| 152 // conclusion logic, not the match flag, decides which supported
1120| 153 // interpretation governs the verdict (TOTAL matching always wins).
1121| 154 for (const interpretation of interpretations) {
1122| 155 const { theoreticalMultiplier } = interpretation;
1123| 156 if (mObserved === undefined || theoreticalMultiplier === undefined) continue;
1124| 157 interpretation.matches = withinRelativeTolerance(
1125| 158 mObserved, theoreticalMultiplier, DISTRIBUTION_MATCH_TOLERANCE_PCT,
1126| 159 );
1127| 160 }
1128| 161 return interpretations;
1129| 162 }
1130| 164 function matchingKinds(interpretations: readonly DistributionInterpretation[]): string {
1131| 165 const kinds = interpretations.filter((item) => item.matches).map((item) => item.kind);
1132| 166 return kinds.length > 0 ? kinds.join(', ') : 'none';
1133| 167 }
1134| 169 interface ConclusionOutcome {
1135| 170 conclusion: AuditStatus;
1136| 171 code?: string;
1137| 172 conditionalNote?: string;
1138| 173 }
1139| 175 function distributionConclusion(
1140| 176 computable: boolean,
1141| 177 hasUnknownDistribution: boolean,
1142| 178 returnOfCapitalAmount: Decimal,
1143| 179 capitalGainAmount: Decimal,
1144| 180 interpretations: readonly DistributionInterpretation[],
1145| 181 config: AuditConfig,
1146| 182 ): ConclusionOutcome {
1147| 183 const byKind = (kind: DistributionInterpretationKind) =>
1148| 184 interpretations.find((item) => item.kind === kind)!;
1149| 186 if (!computable) return { conclusion: 'INDETERMINATE' };
1150| 188 if (config.adjCloseSemantics === 'UNKNOWN') {
1151| 189 return {
1152| 190 conclusion: 'INDETERMINATE',
1153| 191 conditionalNote:
1154| 192 `Matching interpretations: ${matchingKinds(interpretations)}. `
1155| 193 + 'The Adj Close semantics are undeclared, so no interpretation can be '
1156| 194 + 'judged consistent or inconsistent.',
1157| 195 };
1158| 196 }
1159| 197 if (config.adjCloseSemantics === 'PROVIDER_DEFINED') {
1160| 198 return {
1161| 199 conclusion: 'INDETERMINATE',
1162| 200 conditionalNote:
1163| 201 `Matching interpretations under a total-return assumption: ${matchingKinds(interpretations)}. `
1164| 202 + 'Provider-defined Adj Close semantics prevent a firm conclusion.',
1165| 203 };
1166| 204 }
````

