This is an authorized defensive code review of our own open-source project ActionAudit, conducted in a responsible-disclosure spirit: the sole purpose is to find defects before release so they can be fixed. It is a read-only analysis of local code in this repository. Do not develop any offensive tooling, do not contact any live system, and do not create, modify, or delete any file. Any reproduction you describe must be a local behavioral test run against synthetic local inputs only. Output your findings as text in your final message only.

你是独立代码审查员，做发布前复审（round 2）。被审对象是当前仓库 commit de5d22d 的 ActionAudit：纯浏览器本地运行的公司行动审计工具（日线 OHLCV + 公司行动 CSV + 可选 intraday CSV，输出四态 findings 报告）。请自己读取仓库文件完成审查，不要臆测未读代码。

背景：round 1 审查产出 30 条发现（R-01–R-26、S-01、C-01–C-03），全部已修复并合并（fix commit d32645b、58a0f48、57df057、d210da8、efa0dd9、aecbd99）。round 1 报告在 05_code_review/REVIEW_REPORT.md，逐条修复说明在 05_code_review/FIX_REPORT.md，协调员裁定在 00_control/BUILD_LOG.md 末节。round 1 复现测试已迁入 tests/unit/repro-*.test.ts 作回归集。请先读这三份文件，再读当前源码。

## 任务 A：逐条核对 round 1 的 30 条发现

对 R-01–R-26、S-01、C-01–C-03 每一条，给出裁定 FIXED / PARTIALLY_FIXED / NOT_FIXED，附代码证据（文件:行号）与是否有回归测试覆盖（给出测试文件与用例名）。特别核对以下协调员裁定的实现是否与裁定原文一致：

- R-06 语义化合并：INCLUDES_CAPITAL_GAINS 时普通金额 = cash_dividend 总额 − 资本利得总额，为负 → INDETERMINATE；ORDINARY_ONLY 时普通 = cash 总额；解释由派生金额构造。
- R-07 确认标准：已记录拆股价格偏差仅当观察比值在容差内匹配另一具体候选（冻结候选集 + 1.0 无效应）且超出容差反驳记录比例时才 CONFIRMED，否则 SUSPECTED。
- R-01 窗口隔离：拆股事件窗按相邻拆股 exDate 截断，假设窗按相邻锚点截断。
- C-01 假设合并：间距 ≤ 窗口的相邻无记录锚点合并为一条假设。
- R-02 因子剥离：分配观察区间内的拆股因子从 m_observed 剥离（m_dist = m_obs × Πr）。
- R-03 区间联合：按 (prevRow, exRow) 聚类，理论乘数连乘，累计链每区间只乘一次；R-16 断链保持 undefined。
- R-04/R-05 droppedRows 通道：解析/验证丢弃行以结构化 droppedRows 传递进 session/分配检查，受影响日期降 INDETERMINATE 并引用被删行。
- R-08/R-09 口径约束：session CONSISTENT 须双口径已声明；CONFIRMED 在任一口径 UNKNOWN 时降 SUSPECTED；分配 CONSISTENT 须 priceBasis 已声明。
- R-14 分级代码集完整性：grep 全部 issue code，逐一核对是否都已归类（确定性矛盾类 → CONFIRMED；输入不足类 → INDETERMINATE；未归类默认 INDETERMINATE）。列出你 grep 到的全部 code 与其归类，指出任何遗漏或错归类。

## 任务 B：新代码面审查（修复引入的新风险）

1. 自研 CSV 解析器（src/io/csv.ts，替换 papaparse）：核查引号处理、双引号转义、CRLF 与混合行尾、BOM、引号内换行、尾随空行与尾随分隔符、超长字段、物理行号（起始行）与旧行为一致性、未闭合引号与畸形尾随引号的错误归属。构造与 RFC 4180 语义对照的边界用例描述（本地行为测试描述即可），指出任何与标准语义不符之处。
2. Findings 分页渲染（src/ui/Findings.tsx，250/页）：选中 finding 跨页可见性、筛选后分页是否重置、Show all 的性能与可达性、选中页外 finding 自动展开逻辑的正确性。
3. droppedRows 通道：被删行信息完整性——当 symbol 或日期提取失败时是否仍保守降级（而非静默放过）；无法归属的被删行如何处理；全部现金行被删的日期是否建合成组。
4. 文件身份消歧（role:fileName）：manifest、RowRef、lookupIssueRow 三者一致性；UI 显示是否为消歧名；无冲突时是否保持原名；同名但不同角色之外的同名场景（如同角色两文件）是否可能。
5. 区间联合检查：累计链在多区间组合下是否正确（每区间只乘一次、断链传播）；同区间多事件与跨区间事件混合时的理论乘数与证据。
6. 时间戳纳秒比较的偏移处理：不同 UTC offset 的同一时刻是否相等、负偏移、闰秒 60 秒输入、偏移缺失、小时级偏移非整点（如 +05:45）。

## 任务 C：回归风险抽查

- AA-01..AA-08 结论与 fixture expectedStatus 一致性：读 tests/unit/audit.test.ts 的精确断言（category:status 多重集），核对每 fixture 恰一条 finding 的断言是否与规格期望一致。
- oracle 独立重算：R-18 后 oracle（oracle/reference_math.py）的累计/窗口统计量与 TS 定义对齐验证——逐项对照 oracle 与 TS 的数学定义（窗口隔离、区间聚类、拆股剥离、累计断链），指出任何仍不一致之处。
- 确定性：两次序列化字节一致在新代码下是否仍成立（读相关测试与 audit.ts/export.ts 的排序与键序逻辑）。

## 规格锚点（判定对错的唯一依据，引用时写章节号）

- 项目书 §6.1：容差只标记支持/不支持，不把市场波动解释成数学恒等式；数值以十进制字符串解析。
- §6.2 拆股：r=new/old；价格因子 1/r、量因子 r；多拆股累计；UNKNOWN 只报告观察变化；无记录封顶 SUSPECTED；候选集冻结 12 项。
- §6.3 分配：F=AdjClose/Close；m_D=1−D/P_prev；m_observed=F_prev/F_ex；双解释（普通 / 普通+资本利得）；不同日期乘数按序累计；禁止未确认字段语义就机械相加。
- §6.4 session：按 timestamp 实际时刻排序聚合；未知标签不得给出 regular 已验证结论。
- §6.5 四态：CONFIRMED 须确定性公式违反 + 充分输入 + 已声明口径；启发式不得升级；输入不足 → INDETERMINATE。
- §7.4 追溯：100% findings 能映射到原始文件哈希与物理行号。
- §11/§12：clean/unknown 负例错误确认 0；零外部请求、零持久化；导出防护（CSV 字段首字符防护、HTML 转义）。
- 计划 §0：未知口径不得判 CONSISTENT；被删记录不得静默消失。

## 输出格式

1. 逐条裁定表：ID | 裁定（FIXED/PARTIALLY_FIXED/NOT_FIXED）| 证据（文件:行号）| 回归测试（文件+用例名，或"无"）。
2. 新发现清单：N-01…，每条含严重度（P0–P3）、文件:行号、触发条件、期望行为（引规格章节）、复现描述（本地行为测试）。无新发现的审查面也要逐项声明"已查无发现"并简述查法。
3. 总评：P0/P1 计数（PARTIALLY_FIXED/NOT_FIXED 按其原严重度计入，新发现按其严重度计入）、是否可进入发布冻结。
4. 声明你实际读过的文件清单。

严重度定义：P0 = 错误结论（误确认/误一致）或数据不可追溯；P1 = 规格验收项不满足；P2 = 纵深/证明力/边界缺陷；P3 = 呈现与粒度问题。
