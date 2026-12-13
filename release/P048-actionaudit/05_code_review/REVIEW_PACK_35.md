## evidence/review/astra_output_round4.txt (part 4/4)
SHA-256: 14b827c6a396280a2ca11bfb625c2b7db64302cedb9d949d5d1aa5ec9404ca65
Bytes: 312702
Lines: 5116
Part: 4/4, lines 4910-5116

````text
4910| | ⑤ 多 tokenizer 错误只发一条 issue | **满足** | CSV:109–111、223–226、534–536、593–598。全部错误字段独立标记，未终止错误优先，首行单 issue。 |
4911| | ⑥ 日期作用域现金行使用 may-fall | **满足，单一确定性集合内** | DIST:877–881、353–356。可靠日期不能替代未知 symbol。混合确定性呈现问题见 K-05。 |
4912| 
4913| 偏离中直接引入错误结论方向的是①的实现边界。
4914| 
4915| ---
4916| 
4917| # 六、回归抽查
4918| 
4919| ## 6.1 实际运行结果
4920| 
4921| 全量运行：
4922| 
4923| ```bash
4924| npm test -- --no-cache
4925| ```
4926| 
4927| | 项目 | 结果 |
4928| |---|---:|
4929| | Test Files | 33 / 33 passed |
4930| | Tests | 301 / 301 passed |
4931| | Exit code | 0 |
4932| | Duration | 19.14s |
4933| 
4934| 首次受限环境运行出现 23 个失败，错误均涉及 `spawnSync python3 EPERM`。允许本地 oracle 子进程后，以相同命令重跑，全量通过。首次失败没有作为产品缺陷计入。
4935| 
4936| 专项运行：
4937| 
4938| ```bash
4939| npm test -- --no-cache \
4940|   tests/unit/repro-r3-astra.test.ts \
4941|   tests/unit/repro-r3-coordinator.test.ts \
4942|   tests/unit/fix3-regressions.test.ts
4943| ```
4944| 
4945| | 项目 | 结果 |
4946| |---|---:|
4947| | Test Files | 3 / 3 passed |
4948| | Tests | 39 / 39 passed |
4949| | Exit code | 0 |
4950| | Duration | 1.14s |
4951| 
4952| ## 6.2 AA-01 至 AA-08 精确状态集合
4953| 
4954| `tests/unit/audit.test.ts:75–84、88–126` 使用完整的 `category:status` 多重集比较，同时检查 summary、证据结构和 ID。
4955| 
4956| | Fixture | 预期精确集合 | 实际 | 错误 CONFIRMED |
4957| |---|---|---|---:|
4958| | AA-01 | SPLIT:CONSISTENT | 一致 | 0 |
4959| | AA-02 | SPLIT:CONSISTENT | 一致 | 0 |
4960| | AA-03 | SPLIT:SUSPECTED_ANOMALY | 一致 | 0 |
4961| | AA-04 | DISTRIBUTION:CONSISTENT | 一致 | 0 |
4962| | AA-05 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
4963| | AA-06 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
4964| | AA-07 | SESSION:SUSPECTED_ANOMALY | 一致 | 0 |
4965| | AA-08 | SESSION:INDETERMINATE | 一致 | 0 |
4966| 
4967| **八组完全一致，错误 CONFIRMED 合计 0。** 独立 Python oracle 相关单测亦在重跑中全绿。
4968| 
4969| ## 6.3 1000 扰动 Worker 路径
4970| 
4971| `tests/unit/worker.test.ts:138–179`：
4972| 
4973| - 固定种子 `20261213`。
4974| - 循环构造 1000 组价格 CSV。
4975| - 每次通过 `handleAuditRequest`，包含真实输入解析、验证、审计和报告生成。
4976| - 每次要求存在 RESULT。
4977| - 所有 SPLIT finding 状态限定在 SUSPECTED_ANOMALY 或 INDETERMINATE。
4978| - 最后直接断言 `splitFindings > 300`。
4979| 
4980| 实测通过，证明：
4981| 
4982| | 指标 | 结果 |
4983| |---|---:|
4984| | 输入案例 | 1000 |
4985| | 错误 CONFIRMED | 0 |
4986| | 错误 CONSISTENT | 0 |
4987| | 实际检测数 | >300 |
4988| 
4989| 测试没有打印精确检测总数，因此只报告已由断言证明的下界。
4990| 
4991| ## 6.4 确定性序列化
4992| 
4993| | 属性 | 实现或测试位置 | 结论 |
4994| |---|---|---|
4995| | 同输入、配置、createdAt 字节一致 | `audit.test.ts:198–201` | 通过 |
4996| | 改变 createdAt 仅改变对应行 | `audit.test.ts:204–213` | 通过 |
4997| | findings 排序 | AUD:163–165；`export.test.ts:154–164` | 通过 |
4998| | 连续 ID 分配 | AUD:163–165；`audit.test.ts:125–126` | 通过 |
4999| | manifest 角色顺序 | AUD:117–120、171；`worker.test.ts:47` | 通过 |
5000| | 顶层、summary、config、finding 键序 | `export.test.ts:82–121、140–152` | 通过 |
5001| | undefined 可选键省略 | `export.test.ts:124` 起 | 通过 |
5002| 
5003| 覆盖边界：现有 manifest 顺序测试直接断言 prices、actions 两角色。本轮临时 Worker 测试还逆序传入 intraday、actions、prices，实际报告按 prices、actions、intraday 排列。现有排序测试对完整排序比较器的各级 tie-breaker 并没有逐一构造独立反例。
5004| 
5005| ## 6.5 repro-r3 迁移完整性
5006| 
5007| 使用迁移前 Git 历史提取原始文件，与当前文件进行统一 diff：
5008| 
5009| ```bash
5010| git show c22fb1d^:evidence/review/repro-r3-astra.test.ts \
5011|   | diff -u - tests/unit/repro-r3-astra.test.ts
5012| 
5013| git show c22fb1d^:evidence/review/repro-r3-coordinator.test.ts \
5014|   | diff -u - tests/unit/repro-r3-coordinator.test.ts
5015| ```
5016| 
5017| 两份文件的差异均只有开头新增两行迁移说明注释。
5018| 
5019| | 测试集 | 项数 | 断言迁移 | 运行结果 |
5020| |---|---:|---|---|
5021| | repro-r3-astra | 9 | 原样保留 | 9/9 |
5022| | repro-r3-coordinator | 19 | 原样保留 | 19/19 |
5023| | 合计 | 28 | 未弱化 | **28/28** |
5024| 
5025| **迁移没有弱化断言。** 原始断言自身仍存在证明力边界：
5026| 
5027| - A:67–70、88–90、111–112 一类 `every(status !== CONSISTENT)` 未统一要求 finding 非空或精确目标状态。
5028| - A:162–166 文件不可用仅要求正则命中，未同时禁止其他证据作相反陈述。
5029| - A:207–210 M-06 仅排除特定旧字符串。
5030| - C:93、112 ragged 两项检查非 CONSISTENT，没有禁止错误 CONFIRMED。
5031| - C:485–487 累计断链使用可选链，缺失 TOTAL interpretation 也可能通过 `toBeUndefined()`。
5032| 
5033| 这些限制有助于解释 28 项迁移回归全绿时仍能发现组合问题。
5034| 
5035| ## 6.6 fix3-regressions 11 项测试质量
5036| 
5037| | 位置 | 用例 | 评价 |
5038| |---|---|---|
5039| | F:54–65 | `a ragged record marks every attribution field unreliable` | **强**，直接检查标志和恢复值删除；仅普通 ragged |
5040| | F:67–78 | `two malformed fields are both unreliable while a clean field stays reliable` | **强**，检查独立可靠性及未污染日期 |
5041| | F:80–98 | `an unterminated quote yields one dropped record per swallowed line` | **强**，逐行号和归属检查；未覆盖多列首行 |
5042| | F:102–123 | `a malformed session_date downgrades only its own symbol` | **部分**，Y 精确断言，X 仅检查非 C |
5043| | F:125–145 | `a dropped cash row ... stays within its symbol` | **部分**，隔离目标正确，X 未精确断言 I |
5044| | F:149–171 | `a parse-dropped competing daily bar ...` | **强**，状态、RowRef、歧义措辞 |
5045| | F:173–191 | `an unavailable prices file still produces a report ...` | **强**，错误码、状态、结构及文件级说明 |
5046| | F:195–207 | `pure blank lines are not counted but dropped records are` | **强**，对账删除记录和计数 |
5047| | F:209–219 | `an unterminated span counts once per physical line it covers` | **强**，恒等式和精确数量 |
5048| | F:221–234 | `split_num=-2 is a parsed domain violation` | **强**，明确域违反及 CONFIRMED |
5049| | F:236–249 | `volume=+5 ... volume=5.0 ...` | **部分**，区分文法正确，+5 分支未直接检查 bigint 值 |
5050| 
5051| 总体评价：**8 项强、3 项部分**。11 项均有实际规格目的，没有发现纯粹复制实现现状作为期望的测试。
5052| 
5053| ---
5054| 
5055| # 七、已查无发现项
5056| 
5057| 以下路径在本轮限定输入内已验证正常，可作为后续复审的稳定对照。
5058| 
5059| 1. **普通多畸形字段**：第二个错误字段为 symbol、日期或 action_type 时，恢复出的猜测值均不会直接进入可靠身份。
5060| 2. **普通 ragged 行**：多列、缺列均能触发全归属不可靠。
5061| 3. **吞并尾部**：每个被吞物理行产生独立删除记录，首行身份不会缩小尾部传播范围。
5062| 4. **换行计数**：CRLF、独立 CR、独立 LF、EOF 无额外内容的结尾换行均正确。
5063| 5. **空记录**：纯空白记录排除，带错误的独立空引号记录计入。
5064| 6. **单 issue 优先级**：多 tokenizer 错误合并为单 issue 时，未闭合错误优先，全部污染字段仍标记。
5065| 7. **现金日期边界**：可靠日期排除区间外记录，前端点开区间与后端点闭区间保持。
5066| 8. **拆股窗口边界**：完整窗口之外的删除行不误降，短窗口跨度内保守降级。
5067| 9. **跨 symbol 隔离**：可靠 symbol 与未知日期组合只影响该 symbol。
5068| 10. **日线解析删除和验证删除**：两条路径均传播至同日 SESSION。
5069| 11. **重复日线顺序**：冲突双有效行的前后次序不会再翻转 session 结论。
5070| 12. **无效行不占唯一键**：首个有效行胜出，删除记录仍保留原始物理引用。
5071| 13. **累计断链**：价格端点不可靠时，理论和观察累计均保持 undefined。
5072| 14. **整文件 actions 超行数**：假设改述为无可用行动记录，文件错误码正确。
5073| 15. **prices 非法 UTF-8**：仍返回结构合法的报告，现有依赖检查全部 I。
5074| 16. **intraday 表头拒绝**：不合成不存在的 SESSION，保留验证 finding。
5075| 17. **验证整文件 symbol 限额**：Worker 正确识别为不可用输入，业务检查未恢复确定性。
5076| 18. **带符号整数与 30 位整数**：解析、域分类、bigint 聚合及字符串传递通过。
5077| 19. **AA 固定样本、1000 Worker 扰动、确定性序列化**：现有门禁全部通过。
5078| 20. **R3 迁移**：28 项原始测试无断言变更，迁移后全部通过。
5079| 
5080| 本轮没有重新运行浏览器 e2e、性能门禁及浏览器竞态测试，未对这些范围给出新的通过结论。
5081| 
5082| ---
5083| 
5084| # 八、总评与修复优先级
5085| 
5086| ## 8.1 缺陷统计
5087| 
5088| | 严重度 | 数量 | ID | 发布影响 |
5089| |---|---:|---|---|
5090| | P0 | **1** | K-01 | 错误 CONSISTENT、错误 CONFIRMED |
5091| | P1 | **2** | K-02、K-03 | 证据作出与输入事实冲突或无法证明的陈述 |
5092| | P2 | **3** | K-04、K-05、K-06 | 文件级事实、混合确定性措辞及标志契约 |
5093| | P3 | 0 | — | — |
5094| | **合计** | **6** | | |
5095| 
5096| ## 8.2 建议修复顺序
5097| 
5098| **第一优先级：K-01。**
5099| 
5100| 收紧 `CSV:525–527` 的未终止记录对齐豁免，增加多列与未闭合引号的交叉测试。必须同时验证拆股的 C→I、F→S、分配降级、session 降级以及 action_type 错位。
5101| 
5102| **第二优先级：K-02、K-03。**
5103| 
5104| 统一拆股记录存在性与现金记录存在性的证据生成逻辑，区分有效记录、已知存在但不可用、类型或归属不明、文件不可用、确实未找到记录。增加对完整 hypothesis、supportingEvidence、counterEvidence、missingEvidence 的联合断言。
5105| 
5106| **第三优先级：K-04、K-05、K-06。**
5107| 
5108| 将 `unavailableFiles` 写入 limitations，将确定和可能覆盖的删除记录分开陈述，统一未知行动类型的可靠性标志语义。
5109| 
5110| ## 8.3 发布裁定
5111| 
5112| **NO-GO。**
5113| 
5114| `43f356b` 的 fix-3 已经关闭大部分 R3 原始缺陷，现有 301 项单测全部通过，迁移完整性也成立。但 K-01 的实测结果直接违反 §6.5 的充分输入要求，同时影响三种业务检查，并能造成两种错误确定性方向。K-02、K-03 进一步表明删除行传播到达检查之后，报告证据仍可能超出输入能够证明的事实。
5115| 
5116| 在 **K-01、K-02、K-03 修复并补入可复现的强断言回归之前，不满足 P0/P1=0 的发布冻结条件**。
````

## evidence/review/astra_output_round5.txt (part 1/3)
SHA-256: 88a8c774bdc3e9ed830f56f6dbbb5606272b05510b1384ed266bd0ef56ec596e
Bytes: 271851
Lines: 4578
Part: 1/3, lines 1-1470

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
0010| session id: 01a26dec-597b-7f13-92cf-f83b1bb9cf4e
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
0077| 我会先核对提交、冻结规格和上轮裁定，再运行本地回归与独立行为测试。审查保持只读，临时测试放在仓库外。
0078| exec
0079| /bin/bash -lc "git rev-parse --short HEAD; ls; find . -name 'PROJECT_BOOK*' -o -name 'IMPLEMENTATION_PLAN*'; git ls-files 'src/*.ts' | head -60; grep -n '"'^#'"' 05_code_review/{REVIEW_REPORT_R4,FIX4_REPORT}.md | tail -45" in /home/hatch/workspace/p048-establishment-r5
0080|  succeeded in 4ms:
0081| b2f0484
0082| 00_control
0083| 05_code_review
0084| LICENSE
0085| README.md
0086| THIRD_PARTY_NOTICES.md
0087| dist
0088| docs
0089| evidence
0090| index.html
0091| node_modules
0092| oracle
0093| package-lock.json
0094| package.json
0095| playwright.config.ts
0096| scripts
0097| src
0098| tests
0099| tsconfig.json
0100| vite.config.ts
0101| vitest.config.ts
0102| src/core/audit.ts
0103| src/core/decimal.ts
0104| src/core/distribution-audit.ts
0105| src/core/evidence.ts
0106| src/core/session-audit.ts
0107| src/core/split-audit.ts
0108| src/core/types.ts
0109| src/core/validate.ts
0110| src/io/csv.ts
0111| src/io/export.ts
0112| src/worker/audit.worker.ts
0113| src/worker/protocol.ts
0114| 05_code_review/REVIEW_REPORT_R4.md:1:# P048 ActionAudit — T013 定向复审报告（Round 4）
0115| 05_code_review/REVIEW_REPORT_R4.md:3:## 1. 元信息
0116| 05_code_review/REVIEW_REPORT_R4.md:21:## 2. 总评：不可进入发布冻结（NO-GO）
0117| 05_code_review/REVIEW_REPORT_R4.md:39:## 3. 逐条裁定核实（15 条）
0118| 05_code_review/REVIEW_REPORT_R4.md:63:## 4. 归属可靠性矩阵抽查汇总
0119| 05_code_review/REVIEW_REPORT_R4.md:71:## 5. 新发现明细
0120| 05_code_review/REVIEW_REPORT_R4.md:75:### 5.1 K-01 ragged 多列与未终止引号组合使错误身份重新可信（Astra）
0121| 05_code_review/REVIEW_REPORT_R4.md:88:### 5.2 K-02 已存在但被删除的拆股记录仍被描述为记录不存在（Astra）
0122| 05_code_review/REVIEW_REPORT_R4.md:98:### 5.3 K-03 action_type 不可靠时合成分配组仍断言存在现金分配记录（Astra）
0123| 05_code_review/REVIEW_REPORT_R4.md:107:### 5.4 K-04 整文件不可用事实在 limitations 中退化为普通解析错误（Astra）
0124| 05_code_review/REVIEW_REPORT_R4.md:116:### 5.5 K-05 确定覆盖与可能覆盖混合时统一描述为可能覆盖（Astra）
0125| 05_code_review/REVIEW_REPORT_R4.md:126:### 5.6 K-06 未识别 action_type 的 reliableActionType 仍为 true（Astra）
0126| 05_code_review/REVIEW_REPORT_R4.md:135:### 5.7 K-07 整文件拒绝时 rowCount 与对账契约不一致（协调员新增）
0127| 05_code_review/REVIEW_REPORT_R4.md:144:## 6. 已查无发现项（避免误报）
0128| 05_code_review/REVIEW_REPORT_R4.md:157:## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0129| 05_code_review/REVIEW_REPORT_R4.md:166:## 8. 证据索引
0130| 05_code_review/FIX4_REPORT.md:1:# P048 ActionAudit T013 fix-4 修复报告
0131| 05_code_review/FIX4_REPORT.md:5:## 1. 分组提交
0132| 05_code_review/FIX4_REPORT.md:15:## 2. 逐条修复说明
0133| 05_code_review/FIX4_REPORT.md:17:### fix4-1（`5ecfd8f`）
0134| 05_code_review/FIX4_REPORT.md:22:### fix4-2（`5d538fb`）
0135| 05_code_review/FIX4_REPORT.md:29:### fix4-3（`b58a876`）
0136| 05_code_review/FIX4_REPORT.md:34:## 3. 回归测试位置与迁移映射
0137| 05_code_review/FIX4_REPORT.md:46:## 4. 断言改写与理由
0138| 05_code_review/FIX4_REPORT.md:59:## 5. 与裁定的偏离与实现细化
0139| 05_code_review/FIX4_REPORT.md:67:## 6. 最终门禁
0140| 
0141| exec
0142| /bin/bash -lc "ls 00_control docs; grep 'PARTIALLY_FIXED' 05_code_review/REVIEW_REPORT_R4.md | cut -c1-330; sed -n '46,66p' 05_code_review/FIX4_REPORT.md; tail -12 00_control/BUILD_LOG.md; ls tests/unit; cat vitest.config.ts; ls node_modules/.bin" in /home/hatch/workspace/p048-establishment-r5
0143|  succeeded in 0ms:
0144| 00_control:
0145| BUILD_LOG.md
0146| DAY1_GATE.md
0147| GATE_MATRIX.md
0148| TASK_INDEX.md
0149| 
0150| docs:
0151| DATA_DICTIONARY.md
0152| | 15 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0153| 15 条裁定汇总：FIXED 10、PARTIALLY_FIXED 5（M-08、R-04、R-05、N-02、N-11）、NOT_FIXED 0。fix-3 的逐字段可靠性契约在普通组合面上成立（协调员 27 项对照探针与 Astra 25 组矩阵中 20 组正确），残余集中在**未终止引号与列错位的交叉面**：fix-3 偏离①对未终止记
0154| 协调员核实结论与 Astra 一致（10 FIXED / 5 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R3：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 K 项（M-04→K-02、M-06→K-05、N-14→K-06）；同一归属/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回�
0155| | M-08 | **PARTIALLY_FIXED** | 普通 ragged 已修复（探针 Q3/Q4）；未终止引号豁免对齐检查（csv.ts:525-527），ragged+未终止组合仍误归属（K-01，六变体复现） |
0156| | R-04 | **PARTIALLY_FIXED** | 普通畸形与吞行已覆盖；K-01 变体 E 使 X session 误 CONSISTENT |
0157| | R-05 | **PARTIALLY_FIXED** | 区间传播与日期作用域已实现（探针 Q7-Q9）；K-01 变体 C 使被删现金行错误排除 X |
0158| | N-02 | **PARTIALLY_FIXED** | 日历合法性与多字段标记正常；K-01 错位组合直接违反归属可靠性契约 |
0159| | N-11 | **PARTIALLY_FIXED** | 吞并恢复与物理行正确（探针 Q10/Q12）；未终止记录自身错位时错误保留身份（K-01），属同一恢复契约 |
0160| 1. **对齐可证性收紧（K-01，P0）**：未终止记录仅当 cells == header 时保留前缀可靠性，其余全不可靠；六变体（含早引号变体 F）转强断言回归；同步改写 F:80 与字典偏离①表述。此项同时关闭 M-08/R-04/R-05/N-02/N-11 的 PARTIALLY_FIXED。
0161| ## 4. 断言改写与理由
0162| 
0163| | 测试 | 改写 | 理由 |
0164| | --- | --- | --- |
0165| | `fix3-regressions.test.ts` F:80（未终止首行前缀可靠性） | 首行 `symbol='Y'`/`sessionDate` 可靠 → 三标志全不可靠、值不携带 | 裁定 1：3 字段 vs 9 列头对齐不可证；fix-3 偏离①收窄至末列情形 |
0166| | repro-r4 Q10 首行可靠性 | `reliableSymbol/Date: true` → false/false | 同上（3 vs 8 列头） |
0167| | repro-r4 Q11（尾部未终止、他 symbol 不受影响） | Y/Z CONSISTENT → X/Y/Z 全 INDETERMINATE + may-fall 措辞断言 | 同上（3 vs 6 列头）：归属不明到达每个拆股窗口；原断言编码偏离①的精确归属，属同一改写类（派工简报点名 F:80 与 Q10，Q11/Q13 同根因一并改写并在此说明） |
0168| | repro-r4 Q13（偏离①组合） | Y session 由被删行可靠归属创建 → 不再合成 Y 检查；断言改为 X INDETERMINATE + 双行 RowRef + 无 CONSISTENT session + 解析层全不可靠 | 同上（3 vs 9 列头）：归属不明的被删行只降级既有检查，不以猜测身份合成检查 |
0169| | repro-r4 Q25（rowCount 对账） | `dataRowCount == rows + droppedRows`（拒绝文件）→ 封顶契约：100005 行输入仍 `dataRowCount == maxPriceRows+1`，对账式含 encountered-unprocessed 项，消息含 counting stopped | 裁定 6 新契约替代旧「恒对账」表述 |
0170| | repro-r4 Q6 弱断言 | `every(status !== CONSISTENT)` → 精确 `['INDETERMINATE']` + 被删行 RowRef 引用 | R4 §6 门禁补强建议（改强非改弱） |
0171| 
0172| 既有单测其余 301 项无一改写即全过。
0173| 
0174| ## 5. 与裁定的偏离与实现细化
0175| 
0176| 1. **Q11/Q13 改写范围**：派工简报点名改写 F:80 与 Q10；Q11/Q13 编码同一偏离①（未终止首行前缀可靠性），在 K-01 新契约下原期望（他 symbol CONSISTENT、Y 检查由猜测归属合成）与裁定直接冲突，按「既有单测与裁定冲突时按裁定改写」一并改写，理由逐项记于 §4 与测试内注释。改写方向均为更保守（降级面扩大），无断言弱化。
0177| 2. **K-02/K-03 五档的档位①与③落点**：档位①（可用记录存在）由有记录假设/非合成分配组既有证据承载；档位③（文件整体不可用）在分配侧无检查可承载（actions 不可用时无分配组生成），由拆股假设 unavailable 档 + K-04 limitations 承载。合成分配组只可能出现在可用文件内（被删行来自可用文件），故其档位集合为 ②/⑤ 及混合。
0178| 3. **K-07 已遇计数覆盖面**：裁定字面为「整文件限额拒绝」封顶计数；实现将已遇计数统一到全部整文件拒绝路径（MULTI_LAYER_HEADER、表头结构拒绝、表头 tokenizer 错误含表头引号吞并行），预 tokenize 拒绝（FILE_TOO_LARGE/INVALID_UTF8/EMPTY_FILE）已遇为 0。三种拒绝路径口径由此统一，对账式恒成立。
0179| 4. **K-05 单一确定性集合措辞不变**：分组措辞仅在混合集合时展开行号列表；全确定/全可能集合保持 fix-3 原措辞字符串，既有措辞断言（Q1/Q5/Q8）无一改写。
0180| 5. **e2e 证据噪声隔离**：fix4-2/fix4-3 门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试与门禁日志。
0181| 
0182| - R4 裁定（commit 3e1c58b，merge 45f310e）：15 条中 10 FIXED / 5 PARTIAL（M-08、R-04、R-05、N-02、N-11，同根 K-01）/ 0 NOT_FIXED；新发现 K-01–K-07 全 CONFIRMED（P0×1、P1×2、P2×3、P3×1）。收敛趋势：R1 P0×7 → R2 P0×9（含部分项）→ R3 P0×4 → R4 P0×1，残余收敛到单一根因。基线门禁全绿（301 unit、18 e2e）。
0183| - 协调员 fix-4 裁定：
0184|   - **K-01 对齐可证性收紧**：移除 csv.ts 对齐检查的无条件豁免。归属字段对齐可证条件：记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前（引号占末列时其前字段可证对齐）；cells < header 的早引号情形同样不可证（变体 F）。不满足→该字段及之后字段归属不可靠。F:80 与探针 Q10 的首行可靠性断言按新契约改写。
0185|   - **K-02/K-03 记录存在性五档证据**：可用记录存在 / 记录存在但被删（引用被删行）/ 文件整体不可用 / 可用文件中无记录 / 归属不明——拆股假设与合成分配组证据按档位措辞；action_type 不可靠时不得断言现金身份、不得呈现全零金额聚合为事实（金额标未知）。
0186|   - **K-04**：limitations 读取 unavailableFiles，整文件不可用与普通解析错误分开表述。**K-05**：确定覆盖与可能覆盖逐行分别措辞（falls / may-fall 按行可靠性）。**K-06**：action_type 值不在枚举内→reliableActionType=false（与日期日历校验同标准）。**K-07**：rowCount 契约对账——整文件限额拒绝时 rowCount = tokenizer 已遇数据记录数（限额+1 封顶计数并在 limitations 注明），字典与代码一致。
0187| - fix-4 后 Astra round 5 定向复审（K 条逐条 + 对齐可证性矩阵）；P0/P1=0 → T014。
0188| 
0189| ## 2026-12-13 T013 fix-4 完成与合并
0190| 
0191| - fix-4 四 commit：`5ecfd8f`（K-01 对齐可证性：tokenizer 输出 fieldCount+unterminatedFieldIndex、移除未终止豁免）、`5d538fb`（K-02/K-03 五档证据、K-05 逐行措辞、K-06 枚举可靠性）、`b58a876`（K-04 limitations、K-07 rowCount 契约、repro 迁移）、`0aca802`（FIX4_REPORT）。K-01–K-07 全修，repro-r4 基线 13 failed/27 passed → 40/40 全绿。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 357/357，e2e 18/18。逐 commit 合并（merge b907549…1a26bb4），树一致。
0192| - 偏离 5 项（FIX4_REPORT §5）协调员接受：Q11/Q13 同根因改写、五档①由有记录路径承载、K-07 已遇计数统一全部整文件拒绝路径、K-05 单一确定性集合保持原措辞、e2e 噪声未入提交。
0193| - 下一步：Astra round 5 定向复审（K-01–K-07 + 5 PARTIAL 逐条裁定、对齐可证性矩阵、五档证据抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0194| audit.test.ts
0195| csv-parse.test.ts
0196| decimal.test.ts
0197| distribution-audit.test.ts
0198| export-render.test.ts
0199| export.test.ts
0200| fix3-regressions.test.ts
0201| fix4-regressions.test.ts
0202| fixture-helpers.ts
0203| oracle-parity.test.ts
0204| repro-csv-quote-scan.test.ts
0205| repro-decimal-exponent.test.ts
0206| repro-distribution-weekend.test.ts
0207| repro-export-guard.test.ts
0208| repro-export-matrix.test.ts
0209| repro-hypothesis-duplicates.test.ts
0210| repro-r01-r13-r15-splits.test.ts
0211| repro-r02-r03-r05-r06-distributions.test.ts
0212| repro-r04-r08-r10-r17-sessions.test.ts
0213| repro-r11-r12-r14-traceability.test.ts
0214| repro-r2-csv.test.ts
0215| repro-r2-dropped.test.ts
0216| repro-r2-status.test.ts
0217| repro-r22-r23-r24-input.test.ts
0218| repro-r3-astra.test.ts
0219| repro-r3-coordinator.test.ts
0220| repro-r4-astra.test.ts
0221| repro-r4-coordinator.test.ts
0222| repro-split-rally.test.ts
0223| session-audit.test.ts
0224| smoke.test.ts
0225| split-audit.test.ts
0226| split-hypothesis.test.ts
0227| types-schema.test.ts
0228| validate.test.ts
0229| validation-codes.test.ts
0230| worker.test.ts
0231| import { defineConfig } from 'vitest/config';
0232| 
0233| export default defineConfig({
0234|   test: {
0235|     include: ['tests/unit/**/*.test.ts'],
0236|     environment: 'node',
0237|   },
0238| });
0239| baseline-browser-mapping
0240| browserslist
0241| esbuild
0242| jsesc
0243| json5
0244| nanoid
0245| parser
0246| playwright
0247| playwright-core
0248| rollup
0249| semver
0250| tsc
0251| tsserver
0252| update-browserslist-db
0253| vite
0254| vitest
0255| why-is-node-running
0256| 
0257| exec
0258| /bin/bash -lc 'node_modules/.bin/vitest run --no-cache >/tmp/r5log 2>&1' in /home/hatch/workspace/p048-establishment-r5
0259| exec
0260| /bin/bash -lc "grep -nE 'it\\(|test\\(|const .*=' tests/unit/fix4-regressions.test.ts; grep -nE 'fieldCount|unterminated|noteDropped|dataRowCount|swallow' src/io/csv.ts; ls scripts; grep -n '§' 05_code_review/REVIEW_REPORT_R4.md | tail -10" in /home/hatch/workspace/p048-establishment-r5
0261|  succeeded in 0ms:
0262| 16:const DECLARED: AuditConfig = {
0263| 24:const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0264| 25:const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0265| 26:const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0266| 29:  const encoded = new TextEncoder().encode(text);
0267| 37:  const responses: WorkerResponse[] = [];
0268| 38:  const request: WorkerRequest = {
0269| 45:  const result = responses.find((r) => r.type === 'RESULT');
0270| 50:const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0271| 53:const statuses = (report: AuditReport, category: string, symbol?: string) =>
0272| 57:  it('an unterminated quote in the last column keeps prefix reliability', () => {
0273| 60:    const result = parsePricesCsv(
0274| 64:    const dropped = result.droppedRows[0]!;
0275| 72:  it('an extra cell before a last-column quote still defeats alignment', () => {
0276| 75:    const result = parsePricesCsv(
0277| 79:    const dropped = result.droppedRows[0]!;
0278| 86:  it('last-column quote attribution stays scoped to its own symbol', async () => {
0279| 87:    const prices = [PRICE_HEADER];
0280| 94:    const report = await runWorker('fix4-lastcol', [
0281| 112:  const jumpPrices = [PRICE_HEADER,
0282| 116:  it('a dropped split record is stated as provided-but-dropped with its row', async () => {
0283| 117:    const report = await runWorker('fix4-k02-dropped', [
0284| 121:    const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
0285| 122:    const text = JSON.stringify(hypothesis);
0286| 129:  it('an unattributable split row leaves existence undetermined', async () => {
0287| 130:    const report = await runWorker('fix4-k02-unknown', [
0288| 134:    const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
0289| 135:    const text = JSON.stringify(hypothesis);
0290| 140:  it('a clean usable actions file still supports the definite no-record claim', async () => {
0291| 141:    const report = await runWorker('fix4-k02-absent', [
0292| 145:    const text = JSON.stringify(byCategory(report, 'SPLIT', 'X')[0]);
0293| 149:  it('a type-unreliable sole action row presents amounts as unknown, never zero aggregates', async () => {
0294| 150:    const report = await runWorker('fix4-k03-unknown', [
0295| 154:    const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0296| 156:    const text = JSON.stringify(distribution);
0297| 164:  it('a reliably cash-typed dropped row keeps the cash identity but unknown amounts', async () => {
0298| 165:    const report = await runWorker('fix4-k03-dropped', [
0299| 174:    const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0300| 176:    const text = JSON.stringify(distribution);
0301| 184:  it('split window evidence states certain and possible rows separately', async () => {
0302| 185:    const prices = [PRICE_HEADER];
0303| 200:    const report = await runWorker('fix4-k05-split', [
0304| 215:    const text = JSON.stringify(byCategory(report, 'SPLIT', 'X')[0]);
0305| 220:  it('session evidence states certain and possible rows separately', async () => {
0306| 221:    const report = await runWorker('fix4-k05-session', [
0307| 237:    const session = byCategory(report, 'SESSION', 'X')[0]!;
0308| 239:    const text = JSON.stringify(session);
0309| 246:  it('a mistyped action_type downgrades as unknown type, never as known cash', async () => {
0310| 247:    const report = await runWorker('fix4-k06', [
0311| 264:    const text = JSON.stringify(byCategory(report, 'DISTRIBUTION', 'X')[0]);
0312| 270:  it('a limit-rejected actions file is stated as unavailable, apart from parse errors', async () => {
0313| 271:    const rows = [ACTION_HEADER];
0314| 273:    const report = await runWorker('fix4-k04-limit', [
0315| 277:    const unavailable = report.limitations.filter((l) => l.includes('was unavailable'));
0316| 287:    const entry = report.inputManifest.find((candidate) => candidate.role === 'actions')!;
0317| 291:  it('a validation symbol-limit rejection names its file in limitations', async () => {
0318| 292:    const prices = [PRICE_HEADER];
0319| 294:    const report = await runWorker('fix4-k04-symbols', [
0320| 301:    const validation = report.findings.find((f) => f.code === 'TOO_MANY_SYMBOLS')!;
0321| 305:  it('ordinary parse errors in a usable file keep the incomplete-parsing limitation', async () => {
0322| 306:    const report = await runWorker('fix4-k04-ordinary', [
0323| 322:  it('a multi-layer header rejection reports encountered records as unprocessed', () => {
0324| 323:    const result = parsePricesCsv(
0325| 334:  it('a header tokenizer error still counts encountered data records', () => {
0326| 335:    const result = parsePricesCsv(
0327| 86:   * K-01): together with unterminatedFieldIndex this is the input to
0328| 88:   * is provable only when fieldCount equals the header field count
0329| 89:   * and the field sits before any unterminated quote.
0330| 91:  fieldCount: number;
0331| 97:   * can mark every polluted field unreliable. An unterminated quote
0332| 98:   * adds its own error and sets unterminatedFieldIndex.
0333| 101:  /** Field index of an unterminated quote; it and every later field are swallowed. */
0334| 102:  unterminatedFieldIndex?: number;
0335| 104:   * Physical lines after startLine swallowed by an unterminated quote
0336| 106:   * unreliable attribution, so swallowed input never vanishes silently.
0337| 108:  swallowedLines: number[];
0338| 112: * The tokenizer error a record is reported under: an unterminated quote
0339| 113: * outranks malformed trailing quotes (it also swallows the file tail);
0340| 153: * - a quoted field unterminated at EOF carries a
0341| 166:        fieldCount: cells.length,
0342| 169:        swallowedLines: [],
0343| 183:    let unterminatedFieldIndex: number | undefined;
0344| 184:    let swallowedLines: number[] = [];
0345| 213:          unterminatedFieldIndex = cells.length;
0346| 215:            code: 'PARSE_UNTERMINATED_QUOTE', message: 'Quoted field unterminated',
0347| 218:          // Fix-3 M-02: report every physical line the unterminated
0348| 219:          // field swallowed. The line at EOF counts only when it holds
0349| 221:          // empty final line that is not a swallowed record.
0350| 224:          swallowedLines = [];
0351| 225:          for (let swallowed = startLine + 1; swallowed <= lastSwallowedLine; swallowed += 1) {
0352| 226:            swallowedLines.push(swallowed);
0353| 259:        records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0354| 266:          records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0355| 274:      records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0356| 276:        records.push({ cells: [''], fieldCount: 1, startLine: line, errors: [], swallowedLines: [] });
0357| 333:  return { role, fileName, rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
0358| 448:  // cell is blank. dataRowCount (the manifest rowCount) is the
0359| 450:  // lines excluded, an unterminated record counting once per
0360| 468:      result.dataRowCount = Math.min(
0361| 469:        result.dataRowCount + 1 + record.swallowedLines.length,
0362| 472:      if (result.dataRowCount > schema.maxRows) break;
0363| 483:    // Lines swallowed by an unterminated quote in the header itself
0364| 485:    result.dataRowCount = Math.min(
0365| 486:      headerRecord.swallowedLines.length, schema.maxRows + 1,
0366| 502:  if (result.dataRowCount > schema.maxRows) {
0367| 506:      + `(counting stopped at ${result.dataRowCount} encountered records). The limit is ${schema.maxRows}.`,
0368| 547:  const noteDropped = (
0369| 549:    detail?: { tokenized?: TokenizedRecord; swallowed?: boolean },
0370| 554:    // field counts, not just the first), when an unterminated quote
0371| 555:    // swallows it, when the whole physical line was swallowed, or
0372| 558:    // header field count AND the field sits before any unterminated
0373| 561:    // record). Fix-3 exempted unterminated records from the count
0374| 564:    // early-quote case (fieldCount < header, R4 variant F), where
0375| 569:    const fieldCount = detail?.tokenized?.fieldCount ?? cells.length;
0376| 570:    const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
0377| 577:      if (tokenized.unterminatedFieldIndex !== undefined
0378| 578:        && columnIndex >= tokenized.unterminatedFieldIndex) return false;
0379| 632:      // Fix-2 N-11: a malformed or unterminated quote drops only its
0380| 635:      // M-02: an unterminated quote keeps CSV semantics (content runs
0381| 636:      // to EOF), but every swallowed physical line also becomes a
0382| 638:      // swallowed input propagates conservatively instead of
0383| 643:      noteDropped(cells, sourceRow, primary.code, { tokenized });
0384| 644:      for (const swallowedLine of tokenized.swallowedLines) {
0385| 645:        noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
0386| 651:      noteDropped(cells, sourceRow, 'RAGGED_ROW');
0387| 659:      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
0388| gen-perf-data.mjs
0389| t010-screenshots.mjs
0390| t011-screenshots.mjs
0391| verify-fixtures.mjs
0392| verify-privacy.mjs
0393| 84:- **期望**（§6.2–§6.5、§7.4、计划 §0、M-08 裁定）：对齐不可证时全部归属不可靠；未终止记录仅当 cells == header（引号占末列）时保留前缀可靠性，其余情形首行与被吞行同按全不可靠保守传播。
0394| 94:- **期望**（§6.2、§6.5、§7.4、计划 §0）：区分「已提供拆股记录但不可用」「可能存在适用记录（归属不明）」「确无记录」三档措辞；仅当输入足以排除适用记录时才作确定无记录陈述。
0395| 103:- **期望**（§6.3、§6.5、§7.4、计划 §0）：区分「可靠现金类型但金额缺失」与「类型未知、可能涉及现金分配」；无可靠现金记录时金额表述为 unavailable/unknown，不得呈现全零聚合。
0396| 112:- **期望**（§7.4、M-04 文件级证据要求）：limitations 明示被整体拒绝的文件身份、拒绝码、零可用记录及受影响检查范围。
0397| 120:- **问题**：同一检查同时有确定覆盖与可能覆盖的被删行时，全部被描述为 may-fall。方向保守（低估确定性）、RowRef 齐全、无结论错误，但违反 types.ts AffectingDroppedRow 契约「Evidence wording must keep the two apart」与 §7.4 证据精度。
0398| 122:- **期望**（§7.4、计划 §0）：确定与可能覆盖分开陈述并分别关联 RowRef。
0399| 131:- **期望**（§6.5、计划 §0、逐字段可靠性契约）：未通过枚举校验的值标不可靠（原始文本如需诊断另存）；或修订契约明示该标志仅表提取可靠性并同步字典。
0400| 137:- **严重度**：P3｜**状态**：CONFIRMED（复现；Astra §3.1 讨论后未另计缺陷，协调员按字典契约计 P3）
0401| 140:- **期望**（§7.4、M-07 裁定）：或拒绝文件 rowCount 归零保持对账，或在字典与类型注释中明示整文件拒绝例外（rowCount 表文件内记录规模）并统一三种路径。
0402| 146:以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round4.md` §3、§7 与协调员探针对照组）：
0403| 
0404| exec
0405| /bin/bash -lc "tail /tmp/r5log; sed -n '10,53p;86,121p;246,265p' tests/unit/fix4-regressions.test.ts; grep -nE 'recordExistence|amountsUnknown|may fall|falls |unavailableFiles|reliableActionType|usable records only|counting stopped' src/core/*.ts; grep -nE 'fieldCount|unterminatedFieldIndex|dataRowCount|swallowedLines|inQuotes' src/io/csv.ts" in /home/hatch/workspace/p048-establishment-r5
0406|  succeeded in 120ms:
0407|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r5
0408| 
0409|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 385ms
0410|    ❯ distribution downgrades and grouping (T007) (7)
0411|      × accumulates multipliers across ex-dates in line with the oracle 277ms
0412|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 1045ms
0413|    ❯ split event checks against fixtures and oracle (T005) (13)
0414|      × matches oracle cumulative factors across multiple events 149ms
0415|      × accumulates split factors per symbol in line with the oracle (R-18) 471ms
0416|      × matches the oracle on a reverse split 284ms
0417|   type AuditConfig, type AuditReport,
0418| } from '../../src/core/types';
0419| import { parsePricesCsv } from '../../src/io/csv';
0420| import { handleAuditRequest } from '../../src/worker/audit.worker';
0421| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0422| 
0423| const DECLARED: AuditConfig = {
0424|   ...DEFAULT_AUDIT_CONFIG,
0425|   priceBasis: 'UNADJUSTED',
0426|   volumeBasis: 'UNADJUSTED',
0427|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0428|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0429| };
0430| 
0431| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0432| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0433| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0434| 
0435| function bytes(text: string): ArrayBuffer {
0436|   const encoded = new TextEncoder().encode(text);
0437|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0438| }
0439| 
0440| async function runWorker(
0441|   requestId: string,
0442|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0443| ): Promise<AuditReport> {
0444|   const responses: WorkerResponse[] = [];
0445|   const request: WorkerRequest = {
0446|     type: 'AUDIT',
0447|     requestId,
0448|     config: DECLARED,
0449|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0450|   };
0451|   await handleAuditRequest(request, (r) => responses.push(r));
0452|   const result = responses.find((r) => r.type === 'RESULT');
0453|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0454|   return result.report;
0455| }
0456| 
0457| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0458|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0459| 
0460| const statuses = (report: AuditReport, category: string, symbol?: string) =>
0461|   it('last-column quote attribution stays scoped to its own symbol', async () => {
0462|     const prices = [PRICE_HEADER];
0463|     for (const s of ['X', 'Y']) {
0464|       prices.push(
0465|         `${s},2026-03-09,100,100,100,100,100,1`,
0466|         `${s},2026-03-10,50,50,50,50,50,2`,
0467|       );
0468|     }
0469|     const report = await runWorker('fix4-lastcol', [
0470|       {
0471|         role: 'prices', fileName: 'prices.csv',
0472|         text: [...prices, 'X,2026-03-10,50,50,50,50,50,"2'].join('\n'),
0473|       },
0474|       {
0475|         role: 'actions', fileName: 'actions.csv',
0476|         text: [ACTION_HEADER,
0477|           'X,2026-03-10,stock_split,,2,1',
0478|           'Y,2026-03-10,stock_split,,2,1'].join('\n'),
0479|       },
0480|     ]);
0481|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0482|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
0483|   });
0484| });
0485| 
0486| describe('fix4-2 K-02/K-03 five-tier record existence', () => {
0487|   const jumpPrices = [PRICE_HEADER,
0488|     'X,2026-03-09,100,100,100,100,100,1',
0489|     'X,2026-03-10,50,50,50,50,50,2'].join('\n');
0490| 
0491|   it('a dropped split record is stated as provided-but-dropped with its row', async () => {
0492|     const report = await runWorker('fix4-k02-dropped', [
0493|       { role: 'prices', fileName: 'prices.csv', text: jumpPrices },
0494|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,stock_split,,-2,1'].join('\n') },
0495|     ]);
0496|     const hypothesis = byCategory(report, 'SPLIT', 'X')[0]!;
0497|   it('a mistyped action_type downgrades as unknown type, never as known cash', async () => {
0498|     const report = await runWorker('fix4-k06', [
0499|       {
0500|         role: 'prices', fileName: 'prices.csv',
0501|         text: [PRICE_HEADER,
0502|           'X,2026-03-09,100,100,100,100,100,1',
0503|           'X,2026-03-10,50,50,50,50,50,2',
0504|           'X,2026-03-11,50,50,50,50,50,2'].join('\n'),
0505|       },
0506|       {
0507|         role: 'actions', fileName: 'actions.csv',
0508|         text: [ACTION_HEADER,
0509|           'X,2026-03-10,stock_split,,2,1',
0510|           'X,2026-03-10,mistyped,2,,'].join('\n'),
0511|       },
0512|     ]);
0513|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0514|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
0515|     const text = JSON.stringify(byCategory(report, 'DISTRIBUTION', 'X')[0]);
0516|     expect(text).not.toContain('Every cash distribution record');
0517| src/core/audit.ts:107:  unavailableFiles: Partial<Record<InputManifestEntry['role'], string>>,
0518| src/core/audit.ts:117:  for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
0519| src/core/audit.ts:119:    const code = unavailableFiles[role]!;
0520| src/core/audit.ts:172:  const unavailableFiles = input.unavailableFiles ?? {};
0521| src/core/audit.ts:177:        unavailableFiles,
0522| src/core/audit.ts:181:        unavailableFiles,
0523| src/core/audit.ts:187:        unavailableFiles,
0524| src/core/audit.ts:193:        input.droppedPrices ?? [], unavailableFiles,
0525| src/core/audit.ts:211:    limitations: [...staticLimitations(), ...errorFileLimitations(issues, unavailableFiles, input.manifest)],
0526| src/core/distribution-audit.ts:61:  /** mObserved with in-interval split factors stripped (R-02); equals mObserved when no split falls in the interval. */
0527| src/core/distribution-audit.ts:78:  amountsUnknown: boolean;
0528| src/core/distribution-audit.ts:357: * K-05: certain attribution "falls in the interval"; coverage
0529| src/core/distribution-audit.ts:358: * resting on an unreliable field "may fall in the interval
0530| src/core/distribution-audit.ts:365:    'falls in the interval',
0531| src/core/distribution-audit.ts:366:    'may fall in the interval (attribution unknown)',
0532| src/core/distribution-audit.ts:455:  // R-02: splits whose ex-date falls in (prevDate, exRowDate] contribute
0533| src/core/distribution-audit.ts:512:    entry.reliableActionType && entry.actionType !== undefined
0534| src/core/distribution-audit.ts:514:  const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
0535| src/core/distribution-audit.ts:515:  const amountsUnknown = actions.length === 0;
0536| src/core/distribution-audit.ts:528:    observed: amountsUnknown
0537| src/core/distribution-audit.ts:535:        + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
0538| src/core/distribution-audit.ts:537:    explanation: amountsUnknown
0539| src/core/distribution-audit.ts:811:    amountsUnknown,
0540| src/core/distribution-audit.ts:842:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0541| src/core/distribution-audit.ts:870:    entry.reliableActionType && entry.actionType !== undefined
0542| src/core/distribution-audit.ts:925:  // Fix-2 N-13: a dropped split record whose ex-date falls in
0543| src/core/distribution-audit.ts:980:      config, unavailableFiles.prices,
0544| src/core/evidence.ts:123:  const recordNote = hypothesis.recordExistence === 'dropped'
0545| src/core/evidence.ts:125:    : hypothesis.recordExistence === 'unknown'
0546| src/core/evidence.ts:269:  const amounts = check.amountsUnknown
0547| src/core/session-audit.ts:518:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0548| src/core/session-audit.ts:596:      unavailableFiles.prices,
0549| src/core/split-audit.ts:251:    if (entry.reliableActionType && entry.actionType !== undefined
0550| src/core/split-audit.ts:277:    'may fall in the judged window (attribution unknown)',
0551| src/core/split-audit.ts:326:      : `The median ${label} ratio falls outside tolerance for the declared ${side.basis} basis.`,
0552| src/core/split-audit.ts:468:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0553| src/core/split-audit.ts:498:      unavailableFiles.prices,
0554| src/core/split-audit.ts:569:  recordExistence: 'usable' | 'dropped' | 'unavailable' | 'absent' | 'unknown';
0555| src/core/split-audit.ts:711:    recordExistence: 'usable',
0556| src/core/split-audit.ts:821:    certain && entry.reliableActionType && entry.actionType !== undefined
0557| src/core/split-audit.ts:823:  const recordExistence: SplitHypothesis['recordExistence'] =
0558| src/core/split-audit.ts:835:  const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
0559| src/core/split-audit.ts:845:    : recordExistence === 'unknown'
0560| src/core/split-audit.ts:868:    recordExistence === 'dropped'
0561| src/core/split-audit.ts:871:      : recordExistence === 'unknown'
0562| src/core/split-audit.ts:946:    recordExistence,
0563| src/core/split-audit.ts:975:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0564| src/core/split-audit.ts:1001:        unavailableFiles.actions,
0565| src/core/types.ts:206:  unavailableFiles?: Partial<Record<FileRole, string>>;
0566| src/core/types.ts:250:  /** Lowercased action_type, present only when reliableActionType is true. */
0567| src/core/types.ts:261:  reliableActionType: boolean;
0568| src/core/types.ts:286: * (fix-3 ruling 5): certain coverage "falls in" the scope, possible
0569| src/core/types.ts:287: * coverage "may fall in" it.
0570| 86:   * K-01): together with unterminatedFieldIndex this is the input to
0571| 88:   * is provable only when fieldCount equals the header field count
0572| 91:  fieldCount: number;
0573| 98:   * adds its own error and sets unterminatedFieldIndex.
0574| 102:  unterminatedFieldIndex?: number;
0575| 108:  swallowedLines: number[];
0576| 166:        fieldCount: cells.length,
0577| 169:        swallowedLines: [],
0578| 183:    let unterminatedFieldIndex: number | undefined;
0579| 184:    let swallowedLines: number[] = [];
0580| 213:          unterminatedFieldIndex = cells.length;
0581| 224:          swallowedLines = [];
0582| 226:            swallowedLines.push(swallowed);
0583| 259:        records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0584| 266:          records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0585| 274:      records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
0586| 276:        records.push({ cells: [''], fieldCount: 1, startLine: line, errors: [], swallowedLines: [] });
0587| 333:  return { role, fileName, rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
0588| 448:  // cell is blank. dataRowCount (the manifest rowCount) is the
0589| 468:      result.dataRowCount = Math.min(
0590| 469:        result.dataRowCount + 1 + record.swallowedLines.length,
0591| 472:      if (result.dataRowCount > schema.maxRows) break;
0592| 485:    result.dataRowCount = Math.min(
0593| 486:      headerRecord.swallowedLines.length, schema.maxRows + 1,
0594| 502:  if (result.dataRowCount > schema.maxRows) {
0595| 506:      + `(counting stopped at ${result.dataRowCount} encountered records). The limit is ${schema.maxRows}.`,
0596| 564:    // early-quote case (fieldCount < header, R4 variant F), where
0597| 569:    const fieldCount = detail?.tokenized?.fieldCount ?? cells.length;
0598| 570:    const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
0599| 577:      if (tokenized.unterminatedFieldIndex !== undefined
0600| 578:        && columnIndex >= tokenized.unterminatedFieldIndex) return false;
0601| 644:      for (const swallowedLine of tokenized.swallowedLines) {
0602| 
0603| exec
0604| /bin/bash -lc "tail -18 /tmp/r5log; head -10 tests/unit/fix4*; nl -ba src/core/split-audit.ts | sed -n '242,280p;818,855p'; nl -ba src/core/audit.ts|sed -n '117,145p'; sed -n '182,248p;450,502p' src/io/csv.ts; grep -nE 'certain|reliable|TOO_MANY' src/core/{validate,session-audit,distribution-audit}.ts | tail -38" in /home/hatch/workspace/p048-establishment-r5
0605|  succeeded in 113ms:
0606|      × AA-01: oracle output equals the hand-derived expected values 196ms
0607|      × AA-02: oracle output equals the hand-derived expected values 123ms
0608|      × AA-03: oracle output equals the hand-derived expected values 205ms
0609|      × AA-04: oracle output equals the hand-derived expected values 181ms
0610|      × AA-05: oracle output equals the hand-derived expected values 187ms
0611|      × AA-06: oracle output equals the hand-derived expected values 299ms
0612|      × AA-07: oracle output equals the hand-derived expected values 195ms
0613|      × AA-08: oracle output equals the hand-derived expected values 228ms
0614|      × is deterministic: repeated oracle runs are byte-identical 178ms
0615|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 194ms
0616|      × orders bars by actual instant across differing UTC offsets 130ms
0617|      × keeps file order for bars sharing the same instant 219ms
0618|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 172ms
0619|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 272ms
0620|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 301ms
0621|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 132ms
0622|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 331ms
0623|      × never confirms a split without an action record (AA-03 guard) 167ms
0624| // T013 fix-4 additional regressions: ruling branches the round-4
0625| // repro set does not cover directly (alignment provability at the
0626| // last column, five-tier record-existence wording, mixed
0627| // certain/possible coverage in split and session evidence,
0628| // limitations for whole-file unavailability, and the rowCount
0629| // limit-cap contract).
0630| import { describe, expect, it } from 'vitest';
0631| import {
0632|   DEFAULT_AUDIT_CONFIG, LIMITS,
0633|   type AuditConfig, type AuditReport,
0634|    242	      ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
0635|    243	      : undefined;
0636|    244	    if (inScope === false) continue;
0637|    245	    affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
0638|    246	  }
0639|    247	  for (const entry of droppedActions) {
0640|    248	    // Reliably-known cash rows cannot affect a split factor; split
0641|    249	    // records and rows whose type is unrecognized or unreliable
0642|    250	    // (possibly splits) can.
0643|    251	    if (entry.reliableActionType && entry.actionType !== undefined
0644|    252	      && CASH_ACTION_TYPES.has(entry.actionType)) continue;
0645|    253	    if (droppedSymbolExcluded(entry, symbol)) continue;
0646|    254	    const inScope = entry.reliableDate && entry.exDate !== undefined
0647|    255	      ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
0648|    256	      : undefined;
0649|    257	    if (inScope === false) continue;
0650|    258	    affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
0651|    259	  }
0652|    260	  return affecting;
0653|    261	}
0654|    262	
0655|    263	function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
0656|    264	  return dropped.map(({ entry }) => `${entry.code} at row ${entry.row}`).join('; ');
0657|    265	}
0658|    266	
0659|    267	/**
0660|    268	 * Fix-3 ruling 5 wording, per-row by fix-4 K-05: certain coverage is
0661|    269	 * stated as falling in the scope; coverage that rests on an
0662|    270	 * unreliable attribution field is stated as possibly falling in it,
0663|    271	 * never as certain; a mixed set states both, each tied to its rows.
0664|    272	 */
0665|    273	function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
0666|    274	  return droppedCoverageText(
0667|    275	    dropped,
0668|    276	    'fall in the judged window',
0669|    277	    'may fall in the judged window (attribution unknown)',
0670|    278	  );
0671|    279	}
0672|    280	
0673|    818	  const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
0674|    819	  const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
0675|    820	  const certainSplitDropped = droppedActionRows.filter(({ entry, certain }) =>
0676|    821	    certain && entry.reliableActionType && entry.actionType !== undefined
0677|    822	    && SPLIT_TYPES.has(entry.actionType));
0678|    823	  const recordExistence: SplitHypothesis['recordExistence'] =
0679|    824	    actionsUnavailableCode !== undefined ? 'unavailable'
0680|    825	      : certainSplitDropped.length > 0 ? 'dropped'
0681|    826	        : droppedActionRows.length > 0 ? 'unknown'
0682|    827	          : 'absent';
0683|    828	  const droppedSplitRefs = certainSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0684|    829	  const droppedSplitText = certainSplitDropped
0685|    830	    .map(({ entry }) => `${entry.code} at row ${entry.row}`).join('; ');
0686|    831	  const unknownActionRefs = droppedActionRows.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0687|    832	  const unknownActionText = droppedActionRows
0688|    833	    .map(({ entry }) => `${entry.code} at row ${entry.row}`).join('; ');
0689|    834	
0690|    835	  const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
0691|    836	    ? {
0692|    837	      formulaId: 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD',
0693|    838	      observed: `split action record provided but dropped (${droppedSplitText})`,
0694|    839	      rowRefs: droppedSplitRefs,
0695|    840	      explanation:
0696|    841	        'A corporate action record declares a split at this date, but it was dropped '
0697|    842	        + 'during parsing or validation, so its declared ratio cannot be used and the '
0698|    843	        + 'jump cannot be confirmed as a split.',
0699|    844	    }
0700|    845	    : recordExistence === 'unknown'
0701|    846	      ? {
0702|    847	        formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
0703|    848	        observed: `split record existence undetermined (dropped action rows: ${unknownActionText})`,
0704|    849	        rowRefs: unknownActionRefs,
0705|    850	        explanation:
0706|    851	          'Whether a corporate action record declares a split at this date cannot be '
0707|    852	          + 'determined: dropped action row(s) whose attribution is unknown may include '
0708|    853	          + 'a split record for this symbol, so the jump cannot be confirmed as a split.',
0709|    854	      }
0710|    855	      : {
0711|    117	  for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
0712|    118	    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
0713|    119	    const code = unavailableFiles[role]!;
0714|    120	    const identity = identityOf(role);
0715|    121	    unavailableIdentities.add(identity);
0716|    122	    unavailableCodes.add(code);
0717|    123	    limitations.push(
0718|    124	      `File ${identity} was unavailable (${code}); no usable rows could be read from it, `
0719|    125	      + 'so checks depending on it are indeterminate.'
0720|    126	      + (code === 'TOO_MANY_ROWS'
0721|    127	        ? ' The manifest rowCount counts encountered data records only up to the row '
0722|    128	          + 'limit plus one (limit rejection).'
0723|    129	        : ''),
0724|    130	    );
0725|    131	  }
0726|    132	  const files = new Set<string>();
0727|    133	  let unnamed = false;
0728|    134	  for (const issue of issues) {
0729|    135	    if (issue.severity !== 'ERROR') continue;
0730|    136	    if (issue.file !== undefined) {
0731|    137	      if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
0732|    138	    } else if (!unavailableCodes.has(issue.code)) {
0733|    139	      unnamed = true;
0734|    140	    }
0735|    141	  }
0736|    142	  limitations.push(...[...files].sort(compareText).map((file) =>
0737|    143	    `File ${file} had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.`,
0738|    144	  ));
0739|    145	  if (unnamed) {
0740|     const errors: TokenizerError[] = [];
0741|     let unterminatedFieldIndex: number | undefined;
0742|     let swallowedLines: number[] = [];
0743| 
0744|     for (;;) {
0745|       if (text[index] === '"') {
0746|         const segments: string[] = [];
0747|         let segmentStart = index + 1;
0748|         index += 1;
0749|         let closed = false;
0750|         while (index < length) {
0751|           const quote = text.indexOf('"', index);
0752|           if (quote === -1) {
0753|             index = length;
0754|             break;
0755|           }
0756|           line += countPhysicalLines(text, segmentStart, quote);
0757|           if (text[quote + 1] === '"') {
0758|             segments.push(text.slice(segmentStart, quote), '"');
0759|             index = quote + 2;
0760|             segmentStart = index;
0761|             continue;
0762|           }
0763|           segments.push(text.slice(segmentStart, quote));
0764|           index = quote + 1;
0765|           closed = true;
0766|           break;
0767|         }
0768|         if (!closed) {
0769|           line += countPhysicalLines(text, segmentStart, length);
0770|           segments.push(text.slice(segmentStart, length));
0771|           unterminatedFieldIndex = cells.length;
0772|           errors.push({
0773|             code: 'PARSE_UNTERMINATED_QUOTE', message: 'Quoted field unterminated',
0774|             fieldIndex: cells.length,
0775|           });
0776|           // Fix-3 M-02: report every physical line the unterminated
0777|           // field swallowed. The line at EOF counts only when it holds
0778|           // characters; a trailing separator inside the quote leaves an
0779|           // empty final line that is not a swallowed record.
0780|           const lastChar = text[length - 1];
0781|           const lastSwallowedLine = lastChar === '\n' || lastChar === '\r' ? line - 1 : line;
0782|           swallowedLines = [];
0783|           for (let swallowed = startLine + 1; swallowed <= lastSwallowedLine; swallowed += 1) {
0784|             swallowedLines.push(swallowed);
0785|           }
0786|           cells.push(segments.join(''));
0787|           index = length;
0788|         } else {
0789|           const next = text[index];
0790|           if (next === undefined || next === ',' || next === '\r' || next === '\n') {
0791|             cells.push(segments.join(''));
0792|           } else {
0793|             errors.push({
0794|               code: 'INVALID_CSV', message: 'Trailing quote on quoted field is malformed',
0795|               fieldIndex: cells.length,
0796|             });
0797|             let end = index;
0798|             while (end < length && text[end] !== ',' && text[end] !== '\r' && text[end] !== '\n') end += 1;
0799|             segments.push(text.slice(index, end));
0800|             cells.push(segments.join(''));
0801|             index = end;
0802|           }
0803|         }
0804|       } else {
0805|         let end = length;
0806|         const comma = text.indexOf(',', index);
0807|   // lines excluded, an unterminated record counting once per
0808|   // physical line it spans. For a usable file it reconciles exactly
0809|   // as parsed rows + dropped records. When the file is rejected as
0810|   // a whole, the encountered records were neither parsed nor
0811|   // dropped, so the reconciliation is parsed + dropped +
0812|   // encountered-but-unprocessed; a row-limit rejection caps the
0813|   // encountered count at the limit plus one (counting stops there,
0814|   // and the report limitations state the limit rejection). Files
0815|   // rejected before tokenization (oversized, invalid UTF-8, empty)
0816|   // encountered no data records and report 0.
0817|   const isIgnorable = (record: TokenizedRecord): boolean =>
0818|     record.errors.length === 0 && isBlank(record.cells);
0819|   const countEncountered = (): string[] | undefined => {
0820|     let first: string[] | undefined;
0821|     for (let index = 1; index < records.length; index += 1) {
0822|       const record = records[index]!;
0823|       if (isIgnorable(record)) continue;
0824|       first ??= record.cells;
0825|       result.dataRowCount = Math.min(
0826|         result.dataRowCount + 1 + record.swallowedLines.length,
0827|         schema.maxRows + 1,
0828|       );
0829|       if (result.dataRowCount > schema.maxRows) break;
0830|     }
0831|     return first;
0832|   };
0833|   if (headerRecord.errors.length > 0) {
0834|     const primary = primaryTokenizerError(headerRecord);
0835|     result.issues.push({
0836|       code: primary.code, severity: 'ERROR', file: fileName,
0837|       row: 1, message: primary.message,
0838|     });
0839|     result.unavailableCode = primary.code;
0840|     // Lines swallowed by an unterminated quote in the header itself
0841|     // are encountered data lines too (K-07).
0842|     result.dataRowCount = Math.min(
0843|       headerRecord.swallowedLines.length, schema.maxRows + 1,
0844|     );
0845|     countEncountered();
0846|     return result;
0847|   }
0848|   const header = headerRecord.cells;
0849| 
0850|   result.header = header.map((cell) => cell.trim());
0851|   const firstDataRecord = countEncountered();
0852| 
0853|   const headerCellCount = firstDataRecord?.filter((cell) => STANDARD_FIELDS.has(normalizeHeader(cell))).length ?? 0;
0854|   if (headerCellCount >= 2) {
0855|     report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
0856|     result.unavailableCode = 'MULTI_LAYER_HEADER';
0857|     return result;
0858|   }
0859|   if (result.dataRowCount > schema.maxRows) {
0860| src/core/session-audit.ts:544:  // are reliable (ruling 5): a reliable session date bounds the row
0861| src/core/session-audit.ts:545:  // to that date's session checks across symbols, a reliable symbol
0862| src/core/session-audit.ts:547:  // reliable reaches every check.
0863| src/core/session-audit.ts:550:    if (entry.reliableSymbol && entry.symbol !== undefined
0864| src/core/session-audit.ts:551:      && entry.reliableDate && entry.sessionDate !== undefined) {
0865| src/core/session-audit.ts:552:      groupFor(entry.symbol, entry.sessionDate).dropped.push({ entry, certain: true });
0866| src/core/session-audit.ts:560:      if (entry.reliableDate && entry.sessionDate !== group.sessionDate) continue;
0867| src/core/session-audit.ts:563:        certain: affectingCertainty(entry, group.symbol, entry.sessionDate === group.sessionDate),
0868| src/core/session-audit.ts:577:      if (entry.reliableDate && entry.date !== group.sessionDate) continue;
0869| src/core/session-audit.ts:580:        certain: affectingCertainty(entry, group.symbol, entry.date === group.sessionDate),
0870| src/core/distribution-audit.ts:357: * K-05: certain attribution "falls in the interval"; coverage
0871| src/core/distribution-audit.ts:358: * resting on an unreliable field "may fall in the interval
0872| src/core/distribution-audit.ts:509:  // were dropped; type-unreliable dropped rows (including
0873| src/core/distribution-audit.ts:511:  const reliableCashDropped = droppedAffecting.filter(({ entry }) =>
0874| src/core/distribution-audit.ts:512:    entry.reliableActionType && entry.actionType !== undefined
0875| src/core/distribution-audit.ts:514:  const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
0876| src/core/distribution-audit.ts:516:  const syntheticExplanation = reliableCashDropped.length > 0 && unknownTypeDropped.length === 0
0877| src/core/distribution-audit.ts:519:    : reliableCashDropped.length > 0
0878| src/core/distribution-audit.ts:743:      + (reliableCashDropped.length > 0 && unknownTypeDropped.length === 0
0879| src/core/distribution-audit.ts:745:        : reliableCashDropped.length > 0
0880| src/core/distribution-audit.ts:860:  // dropped action row (cash-typed, unrecognized type, or unreliable
0881| src/core/distribution-audit.ts:862:  // with reliable symbol+exDate is attributed to that ex-date and
0882| src/core/distribution-audit.ts:864:  // Scoping uses reliable fields only (fix-3 ruling 5): a reliable
0883| src/core/distribution-audit.ts:866:  // the symbol is unreliable (M-05), a reliable symbol bounds it to
0884| src/core/distribution-audit.ts:867:  // that symbol's checks when the date is unreliable, and a row with
0885| src/core/distribution-audit.ts:868:  // neither reliable reaches every check.
0886| src/core/distribution-audit.ts:870:    entry.reliableActionType && entry.actionType !== undefined
0887| src/core/distribution-audit.ts:877:    if (entry.reliableSymbol && entry.symbol !== undefined
0888| src/core/distribution-audit.ts:878:      && entry.reliableDate && entry.exDate !== undefined) {
0889| src/core/distribution-audit.ts:900:  // ex-dates (certain attribution) plus unattributable rows scoped by
0890| src/core/distribution-audit.ts:901:  // whichever fields are reliable, passed to every member check.
0891| src/core/distribution-audit.ts:906:    const add = (entry: DroppedRow, certain: boolean) => {
0892| src/core/distribution-audit.ts:910:      union.push({ entry, certain });
0893| src/core/distribution-audit.ts:919:      if (entry.reliableDate && entry.exDate !== undefined
0894| src/core/distribution-audit.ts:932:      const inScope = entry.reliableDate && entry.exDate !== undefined
0895| src/core/distribution-audit.ts:936:      affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
0896| src/core/distribution-audit.ts:948:      const inScope = entry.reliableDate && entry.date !== undefined
0897| src/core/distribution-audit.ts:953:      affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
0898| 
0899| exec
0900| /bin/bash -lc "sed -n '797,818p;835,880p' src/core/split-audit.ts; sed -n '117,141p' src/core/audit.ts; sed -n '510,542p' src/core/distribution-audit.ts; grep -nE 'TOO_MANY|reliable' src/core/validate.ts; tail -16 /tmp/r5log; grep -m2 -E 'Error|Module' /tmp/r5log; grep -nE 'it\\(|test\\(' tests/unit/repro-r4* | cut -c40-115" in /home/hatch/workspace/p048-establishment-r5
0901|  succeeded in 246ms:
0902|   // Fix-2: dropped rows inside the hypothesis window downgrade like
0903|   // any split check (the no-record cap already keeps this at
0904|   // SUSPECTED or below, so the downgrade is recorded as evidence and
0905|   // missing input). Computed before the record-existence evidence:
0906|   // fix-4 K-02 five-tier wording needs the dropped action rows.
0907|   const dropped = affectingDroppedRows(
0908|     current.symbol, pre, post,
0909|     {
0910|       prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
0911|       nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
0912|     },
0913|     droppedPrices, droppedActions,
0914|   );
0915|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0916| 
0917|   // Fix-4 K-02 five-tier record existence. Affecting action rows
0918|   // are already split-possible (reliably-cash rows are excluded by
0919|   // affectingDroppedRows). A certainly-attributed, reliably
0920|   // split-typed dropped row proves a record was provided but
0921|   // dropped; any other affecting action row leaves existence
0922|   // undetermined; only a clean usable file supports "no record".
0923|   const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
0924|   const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
0925|     ? {
0926|       formulaId: 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD',
0927|       observed: `split action record provided but dropped (${droppedSplitText})`,
0928|       rowRefs: droppedSplitRefs,
0929|       explanation:
0930|         'A corporate action record declares a split at this date, but it was dropped '
0931|         + 'during parsing or validation, so its declared ratio cannot be used and the '
0932|         + 'jump cannot be confirmed as a split.',
0933|     }
0934|     : recordExistence === 'unknown'
0935|       ? {
0936|         formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
0937|         observed: `split record existence undetermined (dropped action rows: ${unknownActionText})`,
0938|         rowRefs: unknownActionRefs,
0939|         explanation:
0940|           'Whether a corporate action record declares a split at this date cannot be '
0941|           + 'determined: dropped action row(s) whose attribution is unknown may include '
0942|           + 'a split record for this symbol, so the jump cannot be confirmed as a split.',
0943|       }
0944|       : {
0945|         formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
0946|         observed: actionsUnavailableCode !== undefined
0947|           ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
0948|           : 'no split action record',
0949|         rowRefs: windowRefs,
0950|         explanation: actionsUnavailableCode !== undefined
0951|           ? 'The actions file is unavailable, so no usable corporate action record can be '
0952|             + 'consulted for this date and the jump cannot be confirmed as a split.'
0953|           : 'No corporate action record declares a split at this date, so the jump '
0954|             + 'cannot be confirmed as a split.',
0955|       }];
0956|   const missingEvidence: string[] = [
0957|     recordExistence === 'dropped'
0958|       ? `A usable split ratio from the dropped split record (${droppedSplitText}); `
0959|         + 'the record was provided but dropped before the audit, so its ratio is unknown.'
0960|       : recordExistence === 'unknown'
0961|         ? 'Whether a usable corporate action record exists for the suspected split '
0962|           + `cannot be determined (dropped action rows with unknown attribution: ${unknownActionText}).`
0963|         : actionsUnavailableCode !== undefined
0964|           ? 'No usable corporate action record is available for the suspected split '
0965|             + `(the actions file is unavailable: ${actionsUnavailableCode}); `
0966|             + 'whether a split record exists cannot be determined.'
0967|           : 'A corporate action record for the suspected split is missing.',
0968|   ];
0969| 
0970|   for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
0971|     .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
0972|     const code = unavailableFiles[role]!;
0973|     const identity = identityOf(role);
0974|     unavailableIdentities.add(identity);
0975|     unavailableCodes.add(code);
0976|     limitations.push(
0977|       `File ${identity} was unavailable (${code}); no usable rows could be read from it, `
0978|       + 'so checks depending on it are indeterminate.'
0979|       + (code === 'TOO_MANY_ROWS'
0980|         ? ' The manifest rowCount counts encountered data records only up to the row '
0981|           + 'limit plus one (limit rejection).'
0982|         : ''),
0983|     );
0984|   }
0985|   const files = new Set<string>();
0986|   let unnamed = false;
0987|   for (const issue of issues) {
0988|     if (issue.severity !== 'ERROR') continue;
0989|     if (issue.file !== undefined) {
0990|       if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
0991|     } else if (!unavailableCodes.has(issue.code)) {
0992|       unnamed = true;
0993|     }
0994|   }
0995|   // enum-invalid types, K-06) prove nothing about cash identity.
0996|   const reliableCashDropped = droppedAffecting.filter(({ entry }) =>
0997|     entry.reliableActionType && entry.actionType !== undefined
0998|     && CASH_ACTION_TYPES.has(entry.actionType));
0999|   const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
1000|   const amountsUnknown = actions.length === 0;
1001|   const syntheticExplanation = reliableCashDropped.length > 0 && unknownTypeDropped.length === 0
1002|     ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
1003|       + 'the references cite the dropped records, whose amounts are unknown.'
1004|     : reliableCashDropped.length > 0
1005|       ? `Every usable cash distribution record for ${exDate} was dropped during parsing or `
1006|         + 'validation; additional dropped row(s) with unknown type may also involve a cash '
1007|         + 'distribution. All amounts are unknown.'
1008|       : `No usable cash distribution record is available for ${exDate}; the dropped action `
1009|         + 'row(s) cited have unknown type and may involve a cash distribution, so whether a '
1010|         + 'cash distribution record exists cannot be determined and any amount is unknown.';
1011|   const supportingEvidence: EvidenceItem[] = [{
1012|     formulaId: 'DIST.ACTION_RECORD',
1013|     observed: amountsUnknown
1014|       ? 'amounts unknown (no usable cash distribution record)'
1015|       : `cashDividend=${decimalToString(cashDividendAmount)}, `
1016|         + `ordinary=${decimalToString(ordinaryAmount)}, `
1017|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
1018|         + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
1019|         + `unknown=${decimalToString(unknownAmount)}`
1020|         + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
1021|     rowRefs: actionRefs,
1022|     explanation: amountsUnknown
1023|       ? syntheticExplanation
1024|       : (config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
1025|         ? `Cash distribution records declare distributions on ${exDate}; same-day records are merged. `
1026|           + 'The cash_dividend records transcribe a Dividends field that already includes capital '
1027|           + 'gains, so the ordinary amount is derived by subtracting the capital-gain total.'
1028| 43:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} price rows. The limit is ${LIMITS.maxPriceRows}.`);
1029| 48:    return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
1030| 105:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} action rows. The limit is ${LIMITS.maxActionRows}.`);
1031| 161:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} intraday rows. The limit is ${LIMITS.maxIntradayRows}.`);
1032|      × AA-06: oracle output equals the hand-derived expected values 299ms
1033|      × AA-07: oracle output equals the hand-derived expected values 195ms
1034|      × AA-08: oracle output equals the hand-derived expected values 228ms
1035|      × is deterministic: repeated oracle runs are byte-identical 178ms
1036|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 194ms
1037|      × orders bars by actual instant across differing UTC offsets 130ms
1038|      × keeps file order for bars sharing the same instant 219ms
1039|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 172ms
1040|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 272ms
1041|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 301ms
1042|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 132ms
1043|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 331ms
1044|      × never confirms a split without an action record (AA-03 guard) 167ms
1045|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 8087ms
1046|    ❯ split-like hypotheses (T006) (10)
1047|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 205ms
1048| it('A: extra leading cell + unterminated last field must downgrade both symb
1049|  it('B: same row must downgrade CONFIRMED to SUSPECTED for both symbols', as
1050|  it('C: misaligned cash row + unterminated tail must downgrade X distributio
1051|  it('D: misaligned action_type must not be trusted as known cash', async () 
1052|  it('E: misaligned intraday row + unterminated tail must downgrade X session
1053|  it('F (coordinator extension): early unterminated quote with cells <= heade
1054|  it('validation-dropped split record: hypothesis must not assert no record d
1055|  it('unattributable split row: hypothesis must not assert record absence eit
1056|  it('type-unreliable sole action row: evidence must not claim cash distribut
1057|  it('limitations name the unavailable file and its rejection code', async ()
1058|  it('certain and possible dropped rows are described separately', async () =
1059|  it('enum-invalid action_type is not a reliable attribution field', () => {
1060| :102:  it('Q0 control: clean fixture splits are CONSISTENT', async () => {
1061| :112:  it('Q1 symbol malformed + date reliable: date-bounded cross-symbol do
1062| :130:  it('Q2 symbol reliable + date calendar-invalid: symbol-bounded downgr
1063| :140:  it('Q3 ragged missing trailing fields: all attribution unreliable, ev
1064| :152:  it('Q4 ragged extra trailing field: all attribution unreliable', asyn
1065| :161:  it('Q5 reliable symbol+date outside full window: no over-downgrade, c
1066| :181:  it('Q6 action_type malformed as sole error: split and distribution bo
1067| :213:  it('Q7 dropped cash, symbol unreliable + reliable date outside interv
1068| :221:  it('Q8 dropped cash, symbol unreliable + reliable date inside interva
1069| :231:  it('Q9 dropped cash, symbol reliable + date unreliable: only that sym
1070| :253:  it('Q10 unterminated first data record swallows the tail; rowCount re
1071| :279:  it('Q11 unterminated at tail with no swallowed lines: alignment unpro
1072| :303:  it('Q12 swallowed lines with CRLF inside the quote keep physical line
1073| :315:  it('Q13 deviation-1 narrowed: early quote makes first record and swal
1074| :357:  it('Q14 duplicate valid dailies: INDETERMINATE in both file orders, c
1075| :373:  it('Q15 first daily invalid (OHLC), second valid: session INDETERMINA
1076| :388:  it('Q16 parse-dropped daily (bad volume) also reaches session, scoped
1077| :412:  it('Q17 actions over row limit: hypothesis states unavailability, nev
1078| :434:  it('Q18 prices invalid UTF-8: report stays valid, checks INDETERMINAT
1079| :459:  it('Q19 intraday header error: no session checks synthesized, file fa
1080| :476:  it('Q20 volume=-0 and volume=+5 parse as valid values', async () => {
1081| :490:  it('Q21 split_num=-2 is a deterministic domain violation (CONFIRMED)'
1082| :500:  it('Q22 30-digit volume parses exactly; 5.0 stays INVALID_NUMBER', as
1083| :524:  it('Q24 split event check with prices unavailable: INDETERMINATE with
1084| :544:  it('Q25 manifest rowCount reconciles with parsed + dropped records (u
1085| :572:  it('Q26 dropped split-typed action, symbol unreliable + date reliable
1086| :592:  it('Q27 dropped intraday row, date reliable + symbol unreliable: cros
1087| :620:  it('Q23 CONFIRMED distribution downgrades to SUSPECTED (not INDETERMI
1088| 
1089|  exited 1 in 21231ms:
1090| exec
1091| /bin/bash -lc "sed -n '117,137p' src/core/audit.ts; sed -n '511,535p' src/core/distribution-audit.ts; grep -nE 'TOO_MANY|reliable' src/core/validate.ts; sed -n '221,237p' tests/unit/fix4*; tail -8 /tmp/r5log; grep -m2 Error /tmp/r5log; ls oracle; grep -nE 'action_type|cash_dividend' tests/unit/repro-r4-astra* |head; grep -nE 'rowCount|attempt|finding' tests/e2e/*perf*" in /home/hatch/workspace/p048-establishment-r5
1092|  exited 2 in 8ms:
1093|   for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
1094|     .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
1095|     const code = unavailableFiles[role]!;
1096|     const identity = identityOf(role);
1097|     unavailableIdentities.add(identity);
1098|     unavailableCodes.add(code);
1099|     limitations.push(
1100|       `File ${identity} was unavailable (${code}); no usable rows could be read from it, `
1101|       + 'so checks depending on it are indeterminate.'
1102|       + (code === 'TOO_MANY_ROWS'
1103|         ? ' The manifest rowCount counts encountered data records only up to the row '
1104|           + 'limit plus one (limit rejection).'
1105|         : ''),
1106|     );
1107|   }
1108|   const files = new Set<string>();
1109|   let unnamed = false;
1110|   for (const issue of issues) {
1111|     if (issue.severity !== 'ERROR') continue;
1112|     if (issue.file !== undefined) {
1113|       if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
1114|   const reliableCashDropped = droppedAffecting.filter(({ entry }) =>
1115|     entry.reliableActionType && entry.actionType !== undefined
1116|     && CASH_ACTION_TYPES.has(entry.actionType));
1117|   const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
1118|   const amountsUnknown = actions.length === 0;
1119|   const syntheticExplanation = reliableCashDropped.length > 0 && unknownTypeDropped.length === 0
1120|     ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
1121|       + 'the references cite the dropped records, whose amounts are unknown.'
1122|     : reliableCashDropped.length > 0
1123|       ? `Every usable cash distribution record for ${exDate} was dropped during parsing or `
1124|         + 'validation; additional dropped row(s) with unknown type may also involve a cash '
1125|         + 'distribution. All amounts are unknown.'
1126|       : `No usable cash distribution record is available for ${exDate}; the dropped action `
1127|         + 'row(s) cited have unknown type and may involve a cash distribution, so whether a '
1128|         + 'cash distribution record exists cannot be determined and any amount is unknown.';
1129|   const supportingEvidence: EvidenceItem[] = [{
1130|     formulaId: 'DIST.ACTION_RECORD',
1131|     observed: amountsUnknown
1132|       ? 'amounts unknown (no usable cash distribution record)'
1133|       : `cashDividend=${decimalToString(cashDividendAmount)}, `
1134|         + `ordinary=${decimalToString(ordinaryAmount)}, `
1135|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
1136|         + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
1137|         + `unknown=${decimalToString(unknownAmount)}`
1138|         + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
1139| 43:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} price rows. The limit is ${LIMITS.maxPriceRows}.`);
1140| 48:    return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
1141| 105:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} action rows. The limit is ${LIMITS.maxActionRows}.`);
1142| 161:    return limitExceeded('TOO_MANY_ROWS', `Received ${rows.length} intraday rows. The limit is ${LIMITS.maxIntradayRows}.`);
1143|     const report = await runWorker('fix4-k05-session', [
1144|       {
1145|         role: 'prices', fileName: 'prices.csv',
1146|         text: [PRICE_HEADER,
1147|           'X,2026-03-10,50,50,50,50,50,2',
1148|           'Y,2026-03-10,50,50,50,50,50,2'].join('\n'),
1149|       },
1150|       {
1151|         role: 'intraday', fileName: 'intraday.csv',
1152|         text: [INTRA_HEADER,
1153|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
1154|           'X,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,abc', // certain X drop
1155|           '"W"z,2026-03-10,2026-03-10T12:00:00Z,regular,50,50,50,50,2', // possible drop
1156|         ].join('\n'),
1157|       },
1158|     ]);
1159|     const session = byCategory(report, 'SESSION', 'X')[0]!;
1160|  Test Files  4 failed | 32 passed (36)
1161|       Tests  23 failed | 334 passed (357)
1162|    Start at  05:42:38
1163|    Duration  20.18s (tests 83%, import 11%, transform 3%, worker 3%)
1164| 
1165|     Isolate  36 workers spawned · ~633ms startup each (spawn + environment, per file)
1166|              at least ~6.96s faster with isolate: false — reuses workers across files instead of one per file
1167| 
1168| Error: spawnSync python3 EPERM
1169| Error: spawnSync python3 EPERM
1170| README.md
1171| reference_math.py
1172| 25:const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
1173| 124:          'X,2026-03-10,cash_dividend,2,,',
1174| 125:          'Y,2026-03-10,cash_dividend,2,,',
1175| 126:          'Y,X,2026-03-10,cash_dividend,2,,"bad'].join('\n'),
1176| 133:  it('D: misaligned action_type must not be trusted as known cash', async () => {
1177| 141:          'X,2026-03-10,cash_dividend,stock_split,,2,"1'].join('\n'),
1178| 145:    // cash_dividend cell is shifted text, not a reliable type.
1179| 231:    for (let i = 0; i < 10001; i += 1) rows.push('W,2026-01-05,cash_dividend,1,,');
1180| 252:          'X,2026-03-10,cash_dividend,2,,',
1181| 253:          'X,2026-03-10,cash_dividend,bad,,',
1182| grep: tests/e2e/*perf*: No such file or directory
1183| 
1184| exec
1185| /bin/bash -lc 'node_modules/.bin/vitest run --no-cache --maxWorkers=2' in /home/hatch/workspace/p048-establishment-r5
1186| codex
1187| 已核对 HEAD 为 `b2f0484`。仓库里没找到两份冻结规格原文，我会标明哪些判断依据复审请求、构建日志和 R4 的章节引用。首次单测有 23 项因沙箱拒绝启动 Python oracle 失败，已启动复跑。
1188|  succeeded in 18584ms:
1189| 
1190|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r5
1191| 
1192| 
1193|  Test Files  36 passed (36)
1194|       Tests  357 passed (357)
1195|    Start at  05:43:08
1196|    Duration  18.02s (tests 84%, import 12%, transform 3%, worker 2%)
1197| 
1198|     Isolate  36 workers spawned · ~363ms startup each (spawn + environment, per file)
1199|              at least ~6.17s faster with isolate: false — reuses workers across files instead of one per file
1200| 
1201| 
1202| exec
1203| /bin/bash -lc "cat >/tmp/r5.ts <<'EOF'
1204| EOF
1205| sed -n '8,48p' tests/unit/fix4* | sed \"s|../../src|"'$PWD/src|g" >>/tmp/r5.ts
1206| cat >>/tmp/r5.ts <<'"'EOF'
1207| const d='2026-03-10',x='X,'+d+',',s=x+'stock_split,,2,1',c=x+'cash_dividend,2,,',b=x+'cash_dividend,bad,,',u=x+'mistyped,2,,',p=x+'50,50,50,50,50,',i=x+d+'T10:00:00Z,regular,50,50,50,50,';
1208| const pair=t=>[t,t.replace(/"'^X/,'"'Y')].join('\\n'),P=PRICE_HEADER+'\\n'+pair('X,2026-03-09,100,100,100,100,100,1')+'\\n'+pair(p+'2'),I=INTRA_HEADER+'\\n'+pair(i+'2')
1209| async function go(n,a='',q='',h='',base=P){
1210| let r=await runWorker('test',[{role:'prices',fileName:'p',text:base+(q?'\\n'+q:'')},{role:'actions',fileName:'a',text:a==='"'!'"'?'bad':ACTION_HEADER+'\\n'+a},...h?[{role:'intraday',fileName:'i',text:I+'\\n'+h}]:[]])
1211| console.log(n,r.findings.filter(f=>['SPLIT','SESSION','DISTRIBUTION'].includes(f.category)).map(f=>f.category.slice(0,2)+f.symbol+f.status[0]).join(' '))
1212| console.log(JSON.stringify(r))
1213| }
1214| for(let [j,t] of [p+'\"2',p+'2,3',x+'\"a','Y,'+p+'\"2','\"X,'+p,p+'\"2\\nZ,bad',p+'a\"b',p+'\"a\"\"b',x+'3','X,2024-01-01,50,50,50,50,50,\"2'].entries())await go(j,pair(s),t)
1215| for(let [j,t] of ['',s,x+'stock_split,,-2,1',u,'"'!'"',b,b+'\\n'+u,c+'\\n'+u,'X,2026-03-09,stock_split,,-2,1',x+'stock_split,,2,\"1',x+'\"bad',u+'\\nY,2026-03-10,cash_dividend,bad,,'].entries())await go(10+j,t)
1216| for(let [j,t] of [i+'\"2',x+'\"a','Y,'+i+'\"2',i+'\"2\\nZ,bad'].entries())await go(22+j,'','',t)
1217| EOF
1218| tail -3 <(head -41 /tmp/r5.ts); ls tests; git grep -l attempts tests; grep -nE 'reliable|issue.file|rowCount' src/worker/audit.worker.ts; sed -n '109,130p' tests/unit/repro-r4-astra*; grep -n 'it(' tests/unit/audit.test.ts" in /home/hatch/workspace/p048-establishment-r5
1219|  succeeded in 0ms:
1220|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
1221|   return result.report;
1222| }
1223| e2e
1224| fixtures
1225| integration
1226| privacy
1227| unit
1228| tests/privacy/perf.spec.ts
1229| 68:      // fields are reliable by construction (fix-3 contract).
1230| 69:      reliableSymbol: true,
1231| 70:      reliableDate: true,
1232| 71:      reliableActionType: role === 'actions',
1233| 170:      if (issue.file === undefined
1234| 172:        issue.file = identityOf(file);
1235|   });
1236| 
1237|   it('C: misaligned cash row + unterminated tail must downgrade X distribution', async () => {
1238|     const report = await runWorker('k01c', [
1239|       {
1240|         role: 'prices', fileName: 'prices.csv',
1241|         text: [PRICE_HEADER,
1242|           'X,2026-03-09,100,100,100,100,100,1',
1243|           'X,2026-03-10,100,100,100,100,102,1',
1244|           'Y,2026-03-09,100,100,100,100,100,1',
1245|           'Y,2026-03-10,100,100,100,100,102,1'].join('\n'),
1246|       },
1247|       {
1248|         role: 'actions', fileName: 'actions.csv',
1249|         text: [ACTION_HEADER,
1250|           'X,2026-03-10,cash_dividend,2,,',
1251|           'Y,2026-03-10,cash_dividend,2,,',
1252|           'Y,X,2026-03-10,cash_dividend,2,,"bad'].join('\n'),
1253|       },
1254|     ]);
1255|     expect(statuses(report, 'DISTRIBUTION', 'X')).toEqual(['INDETERMINATE']);
1256|     expect(statuses(report, 'DISTRIBUTION', 'Y')).toEqual(['INDETERMINATE']);
1257| 69:  return runAudit(input, { ...config, ...configOverride }, issues, { createdAt: CREATED_AT });
1258| 129:  it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
1259| 137:  it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
1260| 144:  it('AA-08 has no CONSISTENT session finding while a label is unknown', async () => {
1261| 151:  it('AA-01 deduplicates the anchored hypothesis and the event check into one SPLIT finding', async () => {
1262| 160:  it('a recorded split with no price jump yields exactly one CONFIRMED split finding', async () => {
1263| 188:    const report = runAudit(input, config, [], { createdAt: CREATED_AT });
1264| 198:  it('serializes byte-identically for identical input, config, and createdAt', async () => {
1265| 204:  it('changing createdAt changes only the created_at line', async () => {
1266| 206:    const a = serializeReport(runAudit(input, config, issues, { createdAt: CREATED_AT })).split('\n');
1267| 208:      runAudit(input, config, issues, { createdAt: '2026-12-14T02:00:00.000Z' }),
1268| 209:    ).split('\n');
1269| 216:  it('an UNKNOWN price basis never yields a CONSISTENT split finding (AA-01 data)', async () => {
1270| 224:  it('UNKNOWN Adj Close semantics make the AA-04 distribution finding INDETERMINATE', async () => {
1271| 233:  it('maps ERROR and WARNING issues to findings anchored on real rows', async () => {
1272| 251:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
1273| 273:  it('anchors a file-less issue to the manifest header row instead of fabricating a row', async () => {
1274| 278:    const report = runAudit(input, config, issues, { createdAt: CREATED_AT });
1275| 286:  it('severity mapping follows the four-state rule with the validation WARNING exception', () => {
1276| 
1277| exec
1278| /bin/bash -lc "node_modules/.bin/esbuild /tmp/r5.ts --bundle --platform=node --format=esm --outfile=/tmp/r5.mjs && node /tmp/r5.mjs >/tmp/r5out; grep '"'^[0-9]'"' /tmp/r5out; sed -n '73,128p' tests/unit/audit.test.ts; grep -nE 'attempt|rowCount|finding|limit|Math.min' tests/privacy/perf.spec.ts; grep -nE 'sort|Id|ID' src/core/audit.ts; sed -n '185,243p' src/io/csv.ts" in /home/hatch/workspace/p048-establishment-r5
1279|  succeeded in 362ms:
1280| 
1281|   ../../../../tmp/r5.mjs  208.3kb
1282| 
1283| ⚡ Done in 27ms
1284| 0 SPXI SPYC
1285| 1 SPXI SPYI
1286| 2 SPXI SPYI
1287| 3 SPXI SPYI
1288| 4 SPXI SPYI
1289| 5 SPXI SPYI
1290| 6 SPXI SPYC
1291| 7 SPXI SPYC
1292| 8 SPXI SPYI
1293| 9 SPXI SPYC
1294| 10 SPXS SPYS
1295| 11 SPXC SPYS
1296| 12 SPXS SPYS
1297| 13 SPXS SPYS DIXI
1298| 14 SPXS SPYS
1299| 15 SPXS SPYS DIXI
1300| 16 SPXS SPYS DIXI
1301| 17 SPXS SPYS DIXI
1302| 18 SPXS SPYS
1303| 19 SPXS SPYS
1304| 20 SPXS SPYS
1305| 21 SPXS SPYS DIXI DIYI
1306| 22 SPXS SPYS SEXI SEYC
1307| 23 SPXS SPYS SEXI SEYI
1308| 24 SPXS SPYS SEXI SEYI
1309| 25 SPXS SPYS SEXI SEYI
1310| // against each fixture's derivation. A weaker "expected status present"
1311| // assertion let an extra erroneous CONFIRMED finding pass unnoticed.
1312| const EXPECTED_FINDING_MULTISETS: Record<string, string[]> = {
1313|   'AA-01': ['SPLIT:CONSISTENT'],
1314|   'AA-02': ['SPLIT:CONSISTENT'],
1315|   'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
1316|   'AA-04': ['DISTRIBUTION:CONSISTENT'],
1317|   'AA-05': ['DISTRIBUTION:INDETERMINATE'],
1318|   'AA-06': ['DISTRIBUTION:INDETERMINATE'],
1319|   'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
1320|   'AA-08': ['SESSION:INDETERMINATE'],
1321| };
1322| 
1323| describe('runAudit fixture end-to-end (T009)', () => {
1324|   it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
1325|     const { expectedStatus } = await loadAuditFixture(id);
1326|     const report = await runFixture(id);
1327| 
1328|     expect(validateAuditReportShape(report)).toEqual([]);
1329|     expect(report.rawDataModified).toBe(false);
1330|     expect(report.appVersion).toBe(APP_VERSION);
1331|     expect(report.createdAt).toBe(CREATED_AT);
1332| 
1333|     const summaryTotal = Object.values(report.summary).reduce((sum, count) => sum + count, 0);
1334|     expect(summaryTotal).toBe(report.findings.length);
1335|     expect(report.findings.length).toBeGreaterThan(0);
1336| 
1337|     for (const finding of report.findings) {
1338|       expect(finding.supportingEvidence.length).toBeGreaterThan(0);
1339|       expect(finding.counterEvidence.length).toBeGreaterThan(0);
1340|       expect(finding.alternatives.length).toBeGreaterThan(0);
1341|       expect(finding.missingEvidence.length).toBeGreaterThan(0);
1342|       for (const evidence of [...finding.supportingEvidence, ...finding.counterEvidence]) {
1343|         expect(evidence.rowRefs.length).toBeGreaterThan(0);
1344|         expect(evidence.formulaId.length).toBeGreaterThan(0);
1345|       }
1346|       expect(finding.severity).toBe(severityForStatus(finding.status, finding.category));
1347|     }
1348| 
1349|     const multiset = report.findings
1350|       .map((finding) => `${finding.category}:${finding.status}`)
1351|       .sort();
1352|     expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
1353|     // The fixture's declared expected status is part of the multiset, and
1354|     // no fixture expects a CONFIRMED finding: erroneous CONFIRMED count 0.
1355|     expect(multiset.some((entry) => entry.endsWith(`:${expectedStatus}`))).toBe(true);
1356|     const expectedConfirmed = EXPECTED_FINDING_MULTISETS[id]!
1357|       .filter((entry) => entry.endsWith(':CONFIRMED_INCONSISTENCY')).length;
1358|     expect(
1359|       report.findings.filter((finding) => finding.status === 'CONFIRMED_INCONSISTENCY'),
1360|     ).toHaveLength(expectedConfirmed);
1361| 
1362|     const ids = report.findings.map((finding) => finding.id);
1363|     expect(ids).toEqual(ids.map((_, index) => `F-${String(index + 1).padStart(4, '0')}`));
1364|   });
1365| 
1366| 20:// Each case therefore runs three timed attempts and asserts the minimum
1367| 22:// Book's limit unchanged. Every attempt's milliseconds and the load
1368| 30:  writeFileSync(PERF_LOG, 'T012 performance measurements (click Run -> results rendered, min of 3 attempts)\n');
1369| 42:  /** Exact manifest rowCount per role (R-25: proves the full input ran). */
1370| 43:  rowCounts: Record<string, string>;
1371| 55:    // prices-only audit (observed: a bogus 320 ms "250k" attempt).
1372| 67:  // manifest rowCounts must match the generated files exactly.
1373| 68:  for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
1374| 69:    await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
1375| 80:  limitMs: number,
1376| 84:  const attempts: number[] = [];
1377| 87:    attempts.push(elapsed);
1378| 88:    appendFileSync(PERF_LOG, `${label} attempt ${i + 1}: ${elapsed} ms (loadavg ${loadAverage()})\n`);
1379| 90:  const best = Math.min(...attempts);
1380| 93:    `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
1381| 95:  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1382| 96:    .toBeLessThanOrEqual(limitMs);
1383| 107:    { rowCounts: { prices: '50000' } },
1384| 124:    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1385| 36:  VALIDATION: 3,
1386| 56: * VALIDATION), then symbol, event date, and the first supporting row
1387| 72:function findingId(index: number): string {
1388| 114:  const unavailableIdentities = new Set<string>();
1389| 118:    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
1390| 121:    unavailableIdentities.add(identity);
1391| 137:      if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
1392| 142:  limitations.push(...[...files].sort(compareText).map((file) =>
1393| 153:function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
1394| 156:    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
1395| 200:    .sort(compareDrafts)
1396| 201:    .map((draft, index) => ({ id: findingId(index), ...draft }));
1397| 207:    inputManifest: sortedManifest(input.manifest),
1398| 
1399|     for (;;) {
1400|       if (text[index] === '"') {
1401|         const segments: string[] = [];
1402|         let segmentStart = index + 1;
1403|         index += 1;
1404|         let closed = false;
1405|         while (index < length) {
1406|           const quote = text.indexOf('"', index);
1407|           if (quote === -1) {
1408|             index = length;
1409|             break;
1410|           }
1411|           line += countPhysicalLines(text, segmentStart, quote);
1412|           if (text[quote + 1] === '"') {
1413|             segments.push(text.slice(segmentStart, quote), '"');
1414|             index = quote + 2;
1415|             segmentStart = index;
1416|             continue;
1417|           }
1418|           segments.push(text.slice(segmentStart, quote));
1419|           index = quote + 1;
1420|           closed = true;
1421|           break;
1422|         }
1423|         if (!closed) {
1424|           line += countPhysicalLines(text, segmentStart, length);
1425|           segments.push(text.slice(segmentStart, length));
1426|           unterminatedFieldIndex = cells.length;
1427|           errors.push({
1428|             code: 'PARSE_UNTERMINATED_QUOTE', message: 'Quoted field unterminated',
1429|             fieldIndex: cells.length,
1430|           });
1431|           // Fix-3 M-02: report every physical line the unterminated
1432|           // field swallowed. The line at EOF counts only when it holds
1433|           // characters; a trailing separator inside the quote leaves an
1434|           // empty final line that is not a swallowed record.
1435|           const lastChar = text[length - 1];
1436|           const lastSwallowedLine = lastChar === '\n' || lastChar === '\r' ? line - 1 : line;
1437|           swallowedLines = [];
1438|           for (let swallowed = startLine + 1; swallowed <= lastSwallowedLine; swallowed += 1) {
1439|             swallowedLines.push(swallowed);
1440|           }
1441|           cells.push(segments.join(''));
1442|           index = length;
1443|         } else {
1444|           const next = text[index];
1445|           if (next === undefined || next === ',' || next === '\r' || next === '\n') {
1446|             cells.push(segments.join(''));
1447|           } else {
1448|             errors.push({
1449|               code: 'INVALID_CSV', message: 'Trailing quote on quoted field is malformed',
1450|               fieldIndex: cells.length,
1451|             });
1452|             let end = index;
1453|             while (end < length && text[end] !== ',' && text[end] !== '\r' && text[end] !== '\n') end += 1;
1454|             segments.push(text.slice(index, end));
1455|             cells.push(segments.join(''));
1456|             index = end;
1457| 
1458| exec
1459| /bin/bash -lc "python3 - <<'PY'
1460| import json
1461| r=list(map(json.loads,open('/tmp/r5out').readlines()[1::2]))
1462| for n in [5,9,14,18,21]:
1463|  f=r[n]['findings'][n==21 and 2 or 0]
1464|  print(n,f['hypothesis'],[(e['formulaId'],e['observed'],e['rowRefs']) for e in f['supportingEvidence']+f['counterEvidence'] if 'DROP' in e['formulaId'] or 'RECORD' in e['formulaId']],f['missingEvidence'][:2])
1465| PY
1466| sed -n '48,77p;151,181p' src/worker/audit.worker.ts; sed -n '56,81p;99,126p' tests/privacy/perf.spec.ts; sed -n '288,318p' src/core/types.ts; grep -nE 'actionType|ACTION_TYPES|reliable' src/io/csv.ts |tail -20; grep -nE 'rowCount|已遇' docs/DATA_DICTIONARY.md" in /home/hatch/workspace/p048-establishment-r5
1467|  succeeded in 0ms:
1468| 5 X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). [('SPLIT.ACTION_RECORD', '2:1', [{'file': 'actions:a', 'row': 2}]), ('SPLIT.DROPPED_ROWS', 'PARSE_UNTERMINATED_QUOTE at row 6; PARSE_UNTERMINATED_QUOTE at row 7', [{'file': 'prices:p', 'row': 6}, {'file': 'prices:p', 'row': 7}])] ['2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 7) and were dropped before the audit (PARSE_UNTERMINATED_QUOTE, PARSE_UNTERMINATED_QUOTE); the window input is incomplete.']
1469| 9 X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). [('SPLIT.ACTION_RECORD', '2:1', [{'file': 'actions:a', 'row': 2}]), ('SPLIT.DROPPED_ROWS', 'PARSE_UNTERMINATED_QUOTE at row 6', [{'file': 'prices:p', 'row': 6}])] ['1 dropped row(s) fall in the judged window and were dropped before the audit (PARSE_UNTERMINATED_QUOTE); the window input is incomplete.']
1470| 14 X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record (the actions file is unavailable: MISSING_SYMBOL). [('SPLIT.HYPOTHESIS.NO_ACTION_RECORD', 'no usable split action record (actions file unavailable: MISSING_SYMBOL)', [{'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 4}])] ['No usable corporate action record is available for the suspected split (the actions file is unavailable: MISSING_SYMBOL); whether a split record exists cannot be determined.']
````

