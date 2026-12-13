# P048 ActionAudit — T013 Round 4 定向复审请求

这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。

## 背景

- 被审 commit：`43f356b`（分支 p048-r4）。审查轮次：R1 30 条 → 修复 → R2（24 FIXED / 6 PARTIAL + N-01–N-15）→ fix-2 → R3（16 FIXED / 5 PARTIAL + M-01–M-10，全部已确认）→ fix-3 已全部修复（commit `0c9f0a3`、`e282bb9`、`c22fb1d`、`acc65b7`）。
- 必读：`05_code_review/REVIEW_REPORT_R3.md`（R3 裁定与 M-01–M-10 明细）、`05_code_review/FIX3_REPORT.md`（fix-3 逐条修复说明、回归迁移映射、6 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-3 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R3 报告各 M 项期望）。
- 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。fix-3 新增逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理；作用域精确化：symbol 不可靠但日期可靠 → 只降级区间/窗口/sessionDate 覆盖该日期的检查（跨 symbol）；日期不可靠但 symbol 可靠 → 只降级该 symbol；两者皆不可靠 → 全降级。证据措辞：归属可靠且确定覆盖 →「falls in the interval / fall in the judged window」；归属不明 →「may fall in the interval (attribution unknown)」。

## 任务 1：逐条裁定（15 条）

对 M-01–M-10 与 R3 的 5 条 PARTIALLY_FIXED（R-04、R-05、N-02、N-11、N-14）逐条给出：

- 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
- 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX3_REPORT 的自述）；
- 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。

裁定口径（沿用 R3）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 K 项；同一归属/恢复契约仍有直接反例的判 PARTIALLY_FIXED。

特别注意 FIX3_REPORT §5 的 6 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致）：① 未终止记录首行引号前字段保持逐字段可靠性（被吞行全不可靠覆盖未知尾部）；② M-09 断链在累计层实现（区间乘数仍参与结论）；③ intraday 不可用不合成 session 检查、验证段整文件限额同按不可用；④ rowCount 吞并按物理行计；⑤ 多 tokenizer 错误只发一条 issue（字段仍全标记）；⑥ 日期作用域现金行措辞 may-fall。若偏离引入了新的错误结论方向，计入新发现。

## 任务 2：归属可靠性矩阵抽查（本轮重点）

构造组合场景验证逐字段可靠性契约。维度：

- 畸形字段组合：symbol 坏+日期好、symbol 好+日期坏、双坏、action_type 坏+其余好、ragged 缺字段、ragged 多字段；
- 检查类型：拆股检查（记录型与无记录假设两路）/ 分配检查 / session 检查；
- 作用域：区间内 / 区间外、窗口内 / 窗口外、sessionDate 命中 / 不命中、跨 symbol。

要求：

1. 至少抽查 10 个组合（须跨越上述维度的不同取值，不要 10 个都只变一个维度）。每个组合写明：输入构造（关键行）、预期结论与降级方向、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误结论）。
2. 每组合断言四条契约：① 降级只降不升（被删行不得使任何检查升级）；② 作用域精确（区间外/窗口外/他 symbol 的检查不误降级，可靠日期与可靠 symbol 分别起作用域限定作用）；③ 证据措辞 falls / may-fall 与可靠性一致（归属不明不得写成确定落入）；④ 被删行引用齐全（降级证据的 RowRef 指向被删行号，missingEvidence 明示缺失事实）。
3. 特别验证 fix-3 偏离项①：未终止记录首行引号前字段可靠性——构造「引号前 symbol 可靠、引号后字段不可靠」组合（如 `Y,2026-03-10,"bad` 后接被吞行），验证首行按可靠字段精确作用域、被吞行全不可靠保守传播，两者叠加时未知尾部不被首行的精确归属「吸收」而漏降级（即首行精确归属只增加降级、从不升级、也不缩小被吞行的保守范围）。
4. 另查：畸形字段的「恢复值」在任何路径上不得被当作可靠值使用（如恢复出的 symbol 字符串参与 droppedByKey 精确匹配、action_type 恢复值被认作已知类型）；验证段被删行三标志按构造可靠是否成立（验证段被删行的字段确已解析无误）；同一被删行同时命中多个检查时是否全部降级。

## 任务 3：新代码面审查

1. **tokenizer 吞并传播**（`src/io/csv.ts` 的 tokenizeCsv 与未终止引号处理）：未终止引号在文件首行 / 中部 / 尾部三种位置；吞并行数（swallowedLines）与 manifest rowCount 对账是否恒等（rowCount = 已解析行 + 已丢弃记录，未终止记录按跨越物理行数计）；被吞行物理行号正确性（被吞行 dropped 记录的 RowRef 行号指向各自物理行，引号内含 CRLF/CR 时物理行计数是否正确）；未终止记录本身只发一条 PARSE_UNTERMINATED_QUOTE issue 且锚定首行是否成立；纯空行与「空白但带错误」记录的计数/处理一致性（M-07 修复面）。
2. **被删日线→session**（`src/core/session-audit.ts`、`src/core/audit.ts`）：重复日线双有效行（同 symbol+date 两条有效但冲突的日线，验证保留首条、删除次条）与首行无效次行有效（R-24：无效行不占唯一键、首个有效行胜出）两种情形下 session 结论一致性；文件顺序翻转是否仍影响结论；解析通道被删日线（非数值等）与验证通道被删日线（重复键、OHLC 矛盾）是否同等传播至 session；被删日线归属不可靠（symbol/日期不可提取）时 session 降级作用域是否精确；证据 SESSION.DROPPED_DAILY_BAR 是否引用被删行并注明日线身份歧义/缺失；session 降级方向是否只降不升（CONFIRMED→SUSPECTED、CONSISTENT→INDETERMINATE）。
3. **文件级不可用**（`FileParseResult.unavailableCode`、`AuditInput.unavailableFiles`）：actions 超限（TOO_MANY_ROWS）、prices 编码错误（INVALID_UTF8）、intraday 表头错误（表头 tokenizer 错误/列结构拒绝）三种情形下报告完整性——不崩溃、报告结构校验通过、相关检查证据措辞（拆股假设改述「无可用行动记录（actions 文件不可用：<code>）」不得断言记录不存在）、limitations 是否含文件级事实、验证 findings 是否承载文件级事实；prices 不可用时审计仍产出报告（验证 findings + INDETERMINATE 检查）是否成立；intraday 不可用不合成 session 检查时文件级事实是否有落点；验证段整文件限额（TOO_MANY_SYMBOLS 等致 0 行）按不可用处理是否完备。
4. **带符号整数**（`src/io/csv.ts` 整数解析）：volume=-0、volume=+5、split_num=-2、超大整数（30 位）四条路径——解析结果（bigint 值、-0 是否归一为 0 且不误判 INVALID_VOLUME）、域违反分类（负 volume → INVALID_VOLUME 确定性矛盾、split_num/den ≤0 → INVALID_SPLIT_RATIO）、非数字文本仍走 INVALID_NUMBER、超大整数的精度与后续计算（bigint 是否全程无溢出/无 Number 转换丢精度）；`5.0`、`+`、`--5`、` 5`（前导空白）等边缘文法的分类是否合理。

## 任务 4：回归抽查

1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际是否逐项一致，错误 CONFIRMED 计数是否为 0（`tests/unit/audit.test.ts` 等）。
2. 1000 扰动 Worker 路径：无记录跳变假设在扰动下 0 CONFIRMED / 0 CONSISTENT 的断言是否仍在位且走 Worker 路径、检测数非空转。
3. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序是否仍有测试覆盖。
4. repro-r3 迁移集 28 项：`tests/unit/repro-r3-astra.test.ts` + `tests/unit/repro-r3-coordinator.test.ts` 断言是否未弱化（与 evidence/review 中 R3 原始复现对照）、是否仍全绿（请实际运行测试确认，并报告运行命令与结果）；`tests/unit/fix3-regressions.test.ts` 11 项是否断言规格属性。

## 输出格式

1. **逐条裁定表**：15 条（M-01–M-10、R-04、R-05、N-02、N-11、N-14），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
2. **归属可靠性矩阵抽查表**：至少 10 个组合 + 未终止记录首行偏离项专项，每行：组合描述 / 预期 / 实际路径 / 判定（含四条契约断言结果）。
3. **新代码面核查**：四项各给出结论（正确 / 有问题），有问题者转入新发现编号。
4. **新发现**：K-01、K-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据/证明力缺口或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。

请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX3_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
