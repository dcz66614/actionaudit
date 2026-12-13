# P048 ActionAudit — T013 Round 3 定向复审请求

这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。

## 背景

- 被审 commit：`b6946c5`（分支 p048-r3）。Round 1 审查 30 条 → 修复 → Round 2 裁定 24 FIXED / 6 PARTIALLY_FIXED（R-04、R-05、R-11、R-14、R-18、R-21）+ 新发现 15 条（N-01–N-15，全部确认）→ fix-2 已修复（commit 60221a7、be11c51、a4a921b、a216e05、1fe0e44）。
- 必读：`05_code_review/REVIEW_REPORT_R2.md`（R2 裁定与 N-01–N-15 明细）、`05_code_review/FIX2_REPORT.md`（fix-2 逐条修复说明、回归迁移映射、5 项偏离裁定）、`00_control/BUILD_LOG.md` 末两节（fix-2 裁定原文与合并记录）、冻结规格 `PROJECT_BOOK.md`（§6.1–§6.5、§7.4、§11、§12）与 `IMPLEMENTATION_PLAN.md` §0。
- 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。

## 任务 1：逐条裁定（21 条）

对 R2 的 6 条 PARTIALLY_FIXED（R-04、R-05、R-11、R-14、R-18、R-21）与 15 条新发现（N-01–N-15）逐条给出：

- 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
- 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX2_REPORT 的自述）；
- 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。

特别注意 FIX2_REPORT §5 的 5 项偏离裁定：逐项判断偏离是否仍满足规格（只降不升、证据完整），若偏离引入了新的错误结论方向，计入新发现。

## 任务 2：droppedRows 传播矩阵抽查（本轮重点）

构造组合场景验证传播完整性。维度：

- 被删行来源：价格行 / 行动行（现金类、拆股类、未识别 action_type）/ intraday 行；
- 检查类型：拆股检查（记录型与无记录假设两路）/ 分配检查 / session 检查 / validation 分级；
- 归属可提取性：symbol+日期齐全 / 仅 symbol 可提取 / 均不可提取；
- 被删原因：坏标签、坏时间戳、非数值、金额缺失、未识别 action_type、未终止引号、超限（字段超长/行数超限）。

要求：

1. 至少抽查 8 个组合（须跨越上述维度的不同取值，不要 8 个都只变一个维度）。每个组合写明：输入构造（关键行）、预期结论与降级方向、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误结论）。
2. 断言两条不变量：① 降级方向只降不升——被删行不得使任何检查从 INDETERMINATE/SUSPECTED 变为 CONSISTENT，或从 SUSPECTED 变为 CONFIRMED；② 降级时证据引用被删行（RowRef 指向被删行号），missingEvidence 明示缺失事实。
3. 两个边界专项必须覆盖：
   - 被删价格行落在拆股窗口边缘（窗口首行之前一天 / 末行之后一天）不应误降级——窗口覆盖判定（满窗位移、短窗包含、隔离界）是否精确；
   - 被删行动行在分配区间之外（exDate 在区间 (prevDate, exRowDate] 之外）不应影响区间内结论。
4. 另查：同一被删行同时命中多个检查时是否全部降级（无遗漏通道）；验证段被删（VALIDATION_DROPPED）与解析段被删（PARSE_DROPPED）两条通道是否同等传播；validation 分级本身对被删行的处理是否与传播后的结论自洽（例如被删行既产生 VALIDATION finding 又降级其他检查时，两处结论不矛盾）。

## 任务 3：新代码面审查

1. **单一 tokenizer**（`src/io/csv.ts` 的 tokenizeCsv）：未终止引号（行级错误 + 起始物理行 + 后续行恢复）、引号内换行（物理行号）、字段起始引号 vs 字段内引号（C-02 语义）、空文件、仅表头、BOM+CRLF 组合的物理行号正确性；错误字段归属（畸形字段本身不可提取、未终止引号其后字段全不可提取）是否被 droppedRows 提取正确消费；快速路径（无引号/无 CR）与慢路径语义是否一致。
2. **文件身份** `${role}:${fileName}`：三文件同名、字面名含冒号（如 actions 文件名就是 "prices:same.csv"）、manifest 映射唯一性（每个 RowRef 恰解析到一个 manifest 条目）；anchorIssue 按身份重建引用是否完备；UI 显示与导出（JSON/HTML/CSV）中的身份名一致性。
3. **oracle 对齐后的 parity 独立性**（`oracle/reference_math.py`）：oracle 是否仍为独立重算（不读 expected.json、不调用 TS 代码、不 import TS 产物）；对齐新增的四项 parity 断言是否真的是 oracle 现算 vs TS 对照；oracle 与 TS 在 droppedRows 相关语义上是否存在未对齐面（oracle 输入为干净 fixture，parity 是否覆盖被删行场景——若不覆盖，明确指出证明力缺口范围）。
4. **loadSeq 共享代次**（`src/ui/App.tsx`、`src/ui/ImportWizard.tsx`）：demo 与文件槽位交错选择的最终状态——demo 载入中途手动选择文件、手动读取中途点 demo、Remove 后 demo 完成、连续两次 demo、demo 完成后再手动替换单槽位；加载标记是否按代次清除（旧代次完成不得清掉新代次的加载态）；运行（Run）前是否保证全部当前读取结束。

## 任务 4：回归抽查

1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际是否逐项一致，错误 CONFIRMED 计数是否为 0（`tests/unit/audit.test.ts` 等）。
2. 1000 扰动 Worker 路径：无记录跳变假设在扰动下 0 CONFIRMED / 0 CONSISTENT 的断言是否仍在位且走 Worker 路径。
3. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序是否仍有测试覆盖。
4. 性能门禁证明力：manifest 行数断言是否仍精确（50k/250k 行数 + 植入异常 finding 存在）；合成数据无被删行时该断言证明的是输入规模——判断是否需要补「有效行数」断言（R2 观察项），给出明确意见。

## 输出格式

1. **逐条裁定表**：21 条（R-04、R-05、R-11、R-14、R-18、R-21、N-01–N-15），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
2. **传播矩阵抽查表**：至少 8 个组合 + 2 个边界专项，每行：组合描述 / 预期 / 实际路径 / 判定。
3. **新发现**：M-01、M-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据/证明力缺口或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
4. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
5. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。

请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX2_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
