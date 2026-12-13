# P048 ActionAudit — T013 Round 5 定向复审请求

这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。

## 背景

- 被审 commit：`b2f0484`（分支 p048-r5）。审查轮次收敛：R1 P0×7 → R2 → R3 → R4（10 FIXED / 5 PARTIAL + 新发现 K-01–K-07 全 CONFIRMED，P0×1）→ fix-4 已修复 K-01–K-07（commit `5ecfd8f` K-01 对齐可证性、`5d538fb` K-02/K-03 五档证据 + K-05 逐行措辞 + K-06 枚举可靠性、`b58a876` K-04 limitations + K-07 rowCount 契约 + repro 迁移、`0aca802` FIX4_REPORT）。
- 必读：`05_code_review/REVIEW_REPORT_R4.md`（R4 裁定与 K-01–K-07 明细、§7 修复优先级）、`05_code_review/FIX4_REPORT.md`（fix-4 逐条修复说明、回归迁移映射、断言改写理由、5 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-4 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R4 报告各 K 项期望）。
- 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理；作用域精确化：symbol 不可靠但日期可靠 → 只降级区间/窗口/sessionDate 覆盖该日期的检查（跨 symbol）；日期不可靠但 symbol 可靠 → 只降级该 symbol；两者皆不可靠 → 全降级。证据措辞：归属可靠且确定覆盖 → falls；归属不明 → may-fall（attribution unknown）。fix-4 新增两条契约：① 对齐可证性——归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前（引号占末列时其前字段可证对齐）；cells < header 的早引号情形同样不可证；不满足条件时该字段及之后字段归属不可靠（计数不可证时全字段不可靠）；被吞行全不可靠。② 记录存在性五档证据——usable（有可用记录）/ dropped（记录存在但被删）/ unavailable（文件整体不可用）/ absent（可用文件中确无记录）/ unknown（归属不明、存在性不可判定）；仅 absent 档可断言记录不存在；合成分配组在 action_type 不可靠时不得断言现金身份、不得以全零金额聚合冒充已观测金额（金额标未知，amountsUnknown）。

## 任务 1：逐条裁定（12 条）

对 K-01–K-07 与 R4 的 5 条 PARTIALLY_FIXED（M-08、R-04、R-05、N-02、N-11）逐条给出：

- 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
- 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX4_REPORT 的自述）；
- 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。

裁定口径（沿用 R4）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 L 项；同一对齐可证性 / 记录存在性 / 恢复契约仍有直接反例的判 PARTIALLY_FIXED。

特别注意 FIX4_REPORT §4 断言改写与 §5 的 5 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致）：① Q11/Q13 与 F:80、Q10 同根因改写（改写方向均为更保守、无断言弱化）；② 五档①（可用记录存在）由有记录路径承载、③（文件整体不可用）在分配侧无检查可承载、由拆股假设 unavailable 档 + K-04 limitations 承载，合成分配组档位集合为 ②/⑤ 及混合；③ K-07 已遇计数统一到全部整文件拒绝路径（MULTI_LAYER_HEADER、表头结构拒绝、表头 tokenizer 错误含表头引号吞并行），预 tokenize 拒绝（FILE_TOO_LARGE/INVALID_UTF8/EMPTY_FILE）已遇为 0；④ K-05 单一确定性集合措辞保持原字符串，混合集合才展开行号列表；⑤ e2e 证据噪声未入提交。若偏离引入了新的错误结论方向，计入新发现。

## 任务 2：对齐可证性矩阵抽查（本轮重点）

构造组合验证 fix-4 的对齐可证性新契约。维度：

- 字段数：== 表头 / < 表头 / > 表头；
- 未终止引号位置：无 / 末列 / 中间列 / 首列；
- 归属字段位置：引号前 / 引号列 / 引号后（被吞行的归属字段视作引号后）；
- 检查类型：拆股（记录型与无记录假设两路）/ 分配 / session。

要求：

1. 至少抽查 10 个组合（须跨越上述维度的不同取值，不要 10 个都只变一个维度）。每个组合写明：输入构造（关键行）、预期结论与降级方向、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误结论）。
2. 每组合断言：可证对齐时归属被采用（精确作用域、不误降级无关检查）、不可证时保守降级且不误 CONSISTENT（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED 方向保持）、证据措辞与可靠性一致（falls / may-fall 按行可靠性）、被删行 RowRef 引用齐全。
3. 特别验证：① 引号占末列且字段数 == 表头时前缀字段确实被采用（不误杀——只降本 symbol / 本日期作用域，他 symbol / 窗口外检查保持 CONSISTENT）；② cells < header 早引号情形不采用错位字段（K-01 变体 F 类：引号前额外列不可排除时全不可靠）；③ cells > header 且引号在中间列 / 首列时引号前字段仍不可靠（计数条件为记录级）；④ 引号列自身与引号后字段在任何可证情形下均不可靠；⑤ 被吞行与首行叠加时首行精确归属不吸收被吞行的保守范围。
4. 另查：tokenizer 输出的 fieldCount 与 unterminatedFieldIndex 在引号开启于字段中间（非字段起始引号）、引号内含转义双引号、多未终止引号候选等边缘文法下的取值是否正确；noteDropped 的对齐判定是否对每条被删记录（含验证段被删行——验证段记录 fieldCount 恒等于表头、无未终止引号，其三标志是否仍按构造可靠）一致适用。

## 任务 3：五档证据抽查

1. **拆股假设五档**（`SplitHypothesis.recordExistence`）：usable / dropped / unavailable / absent / unknown 各构造一例，断言措辞与引用正确——仅 absent 档出现「No corporate action record declares a split at this date」与「…is missing」确定无记录陈述；dropped 档引用被删行 code 与行号、missingEvidence 改述为缺可用比例（不写记录缺失）；unknown 档明示存在性不可判定；unavailable 档注明拒绝 code；usable 档走有记录假设路径。五例的结论方向（SUSPECTED 上限等）逐例核对。
2. **合成分配组**：action_type 不可靠时（畸形恢复值、枚举无效如 mistyped）金额未知呈现——`DistributionCheck.amountsUnknown` 标记、`DIST.ACTION_RECORD` observed 与 finding hypothesis 不得呈现全零聚合为事实、不得断言现金身份；可靠现金被删时保留现金身份陈述；混合情形（可靠现金被删 + 类型不明被删同现）分别陈述；有可用记录但有被删行时金额标注「usable records only」；理论乘数在金额未知时保持 undefined、结论 INDETERMINATE。
3. **limitations 整文件不可用表述**：整文件不可用单独成行（文件身份 role:fileName、拒绝 code、零可用记录、受影响检查 indeterminate），与普通解析错误行分开；不可用文件不再同时出现「conclusions use only the rows that parsed successfully」；验证段整文件限额 issue（TOO_MANY_ROWS / TOO_MANY_SYMBOLS）携带 file 身份，limitations 与 finding 锚点不退化为 unnamed input；actions / prices / intraday 三角色各一例核对。
4. **rowCount 对账**：正常 / 限额拒绝 / 表头错误三情形 parsed + dropped + encountered 对账式成立——正常文件 rowCount = parsed + dropped；限额拒绝在限额+1 处封顶计数、消息注明 counting stopped、limitations 注明封顶口径；表头 tokenizer 错误（含表头引号吞并行）计已遇记录；MULTI_LAYER_HEADER 与预 tokenize 拒绝（超大 / 非法 UTF-8 / 空文件）已遇口径与字典一致；manifest rowCount 与 dropped 记录数可按对账式复核。

## 任务 4：回归抽查

1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
2. repro-r4 迁移集 40 项（`tests/unit/repro-r4-astra.test.ts` 12 项 + `tests/unit/repro-r4-coordinator.test.ts` 28 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX4_REPORT §4 改写表判断改写是否为改强或等价收紧（Q6 弱断言改强、Q10/Q11/Q13 按新契约改写、Q25 按封顶契约改写），有无断言被弱化；`tests/unit/fix4-regressions.test.ts` 16 项是否断言规格属性（末列引号可证性、五档正向措辞、金额未知、混合措辞、mistyped 传播、limitations 三情形、已遇计数）。
3. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在。
4. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽。

## 输出格式

1. **逐条裁定表**：12 条（K-01–K-07、M-08、R-04、R-05、N-02、N-11），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
2. **对齐可证性矩阵抽查表**：至少 10 个组合，每行：组合描述 / 预期 / 实际路径 / 判定（含四条契约断言结果）；末列引号正向用例与早引号用例须单独成行。
3. **五档证据抽查**：拆股五档各一例 + 合成分配组 + limitations + rowCount 三情形，各给出结论（正确 / 有问题），有问题者转入新发现编号。
4. **新发现**：L-01、L-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据/证明力缺口或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。

请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX4_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
