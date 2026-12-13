# P048 ActionAudit — T013 Round 7 定向复审请求

这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。

## 背景

- 被审 commit：`e8af072`（分支 p048-r7；fix-6 两 commit 已合并：`f3c272f` fix6-1、`31d86e2` fix6-2）。审查轮次收敛：R1 P0×7 → R5（P0=0/P1×3，残余收敛为证据证明精度）→ R6（7 FIXED / 2 PARTIAL：K-02、K-03；新发现 J-01–J-05 全 CONFIRMED，P0=0、P1×4、P2×1）→ fix-6 已修复 J-01–J-05，断言改写为零（既有 394 项单测原样通过，repro-r6 27 项原样转绿并迁入 tests/unit/，另新增 8 项裁定分支回归，合计 429 项）。
- 必读：`05_code_review/REVIEW_REPORT_R6.md`（R6 裁定、J-01–J-05 明细与期望、§7 修复优先级）、`05_code_review/FIX6_REPORT.md`（fix-6 逐条修复说明、回归迁移映射、断言改写为零的声明、4 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-6 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R6 报告各 J 项期望与 `05_code_review/astra_final_round6.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round6.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
- 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。fix-6 通则（本轮审查主线）：**证据项与主计算同等受约束**——任何证据项（公式值、身份断言、组别归属、存在性措辞）都必须继承主检查的约束（归属确定性、日期范围、未知传播）；同 finding 内多条证据不得互相矛盾。fix-6 具体机制（请以代码为准逐项核对，不要把 FIX6_REPORT 自述当证据）：① 现金六分子集分类 `classifyDroppedCash(date)`——certainCashDropped / otherDateProvenCash / attributionUnknownCash / unknownTypeThisDate / unknownTypeOtherDate / unknownTypeUnattributed，按可靠日期先分流；② 逐组金额完整性 `groupAmountsComplete(g)`；③ DIST.INTERVAL_JOINT 逐组呈现（完整组数值、不完整组 D=unknown 且引用被删行）；④ `provenNegativeDates` 语义矛盾仅在金额完整且推导为负的组别自身 finding 生成；⑤ 拆股 unknown 档按可靠日期分流（offDateUnknownRows / eventDateUnknownRows）+ 新增证据项 SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION + 按 symbol 可靠性二分档位（异日行全部 symbol 可靠→absent；含 symbol 不可靠行→unknown 异日变体）；⑥ RETURN_OF_CAPITAL 与 hypothesis 金额括号的 usable-only 限定；⑦ csv.ts 计数注释按真实优先顺序改述。
- 证据证明精度总原则：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。

## 任务 1：逐条裁定（7 条）

对 J-01–J-05 与 R6 的 2 条 PARTIALLY_FIXED（K-02、K-03）逐条给出：

- 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
- 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX6_REPORT 的自述）；
- 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。

裁定口径（沿用 R5/R6）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 H 项；同一证据证明精度 / 记录存在性 / 金额未知契约仍有直接反例的判 PARTIALLY_FIXED。J 条与 K 条同根对应（J-04↔K-02、J-01/J-02/J-03/J-05↔K-03）：请对每对分别裁定——J 条按其具体触发场景判定，K 条按其契约全域判定（K 条契约在本轮新构造场景下是否仍有反例）。

特别注意 FIX6_REPORT §4「断言改写为零」声明与 §5 的 4 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致）：① J-04 档位按 symbol 可靠性二分（异日行全部 symbol 可靠→absent、含 symbol 不可靠行→unknown 异日变体）——判断 absent 档的确定无记录陈述在「异日行 symbol 可靠但类型不可靠」等中间情形下是否仍可证，unknown 异日变体的三处措辞（hypothesis、counterEvidence、missingEvidence）是否确实披露可靠日期且不暗示当日候选；② fix6-2 内三处混合情形措辞小修（逐行限定 symbol 归属未知）——判断混合情形（可靠+不可靠 symbol 并存、可靠+不可靠日期并存）下是否仍有整体句式过宽；③ J-03 theoryBroken 由区间级 ordinaryNegative 改为 provenNegativeDates 的逐输入等价性——请构造或追踪验证：不完整组的可用集负值是否恒伴随 missingAmount，是否存在金额不完整但 missingAmount 为假、且可用集推导为负的输入使结论状态改变（例如资本利得行被删而现金行完整、或金额缺失在可用行上）；④ e2e 证据噪声未入提交。另核查 §4：用 git diff 独立比对 fix6 两 commit 是否真的未改写任何既有断言（tests/unit 下既有文件除迁移外无断言变更），repro-r6 迁移 27 项是否为逐字迁移。若偏离或声明不实引入了新的证据过强或错误结论方向，计入新发现。

## 任务 2：同 finding 内证据互斥扫描（本轮重点）

系统构造场景，检查同一 finding 的证据项之间、证据与结论之间是否仍有矛盾。每个场景写明：输入构造（关键行）、按规格/契约的预期措辞与档位、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文与互相矛盾的另一条证据原文）。至少覆盖以下六组，每组至少一例、关键组须含正反例：

1. **INTERVAL_JOINT 数值 vs amounts unknown 措辞**（J-02 深化）：① 联合区间双组金额均未知（R6 触发原样）——INTERVAL_JOINT 呈现 D=unknown、引用被删行，与同 finding 的 amounts unknown 措辞一致；② 一组可用、一组被删——可用组数值、被删组 unknown，联合比较无法完成说明在位；③ 双组完整且真实总额为零——D=0 呈现为已证事实是否合法（完整组真实零与未知零可辨）；④ 不可归属行（日期不可靠）存在时可用组是否仍被判不完整（fix6 回归声称如此，请独立验证）；⑤ 完整组与不完整组的 RowRef 引用是否各归其组、不串引；⑥ 单日（非联合）区间的同类辅助证据是否受同一约束（INTERVAL_JOINT 不出现时，其他 supportingEvidence 数值是否仍可能虚构）。
2. **语义矛盾组别归属与数值自述**（J-03 深化）：① 跨组矛盾（R6 触发 A 原样：03-10 现金 2、03-11 资本利得 3）——矛盾证据只出现在负值组自身 finding、自述数值与断言一致、引用本组行；② 现金金额被删（触发 B 原样）——不生成确定性矛盾、改述无法验证；③ 资本利得行被删而现金完整——一致性无法验证措辞是否在位、是否误报矛盾或误报一致；④ 双组均完整且均推导为负——两组各自生成矛盾证据、结论 note 点名两日期；⑤ INCLUDES 语义下完整组推导恰为零——零不算负、不生成矛盾；⑥ ORDINARY_ONLY 语义下同类输入——不生成 INCLUDES 专属矛盾证据。逐例核对 missingEvidence 的「记录与声明矛盾」项是否只在负值组出现。
3. **现金六分子集措辞彼此不冲突且与 DROPPED_ACTION 分组一致**（J-01/J-05 深化）：① 他日 certain 现金行（R6 触发 A/B 原样）——certain 归属者句式承认归属已证、只声明不属于本组日期；② 他日 symbol 不可靠但日期可靠的现金行——句式披露可靠日期、明示不属于本组日期、symbol 归属不可证；③ 归属真未知现金行（日期不可靠）——保留 may also involve 句式；④ 未知类型三子集（当日/他日/不可归属）各一例——句式带行身份、他日行单列日期句；⑤ 六子集多类同现——每类各成句、引用按子集限定、无整体句式覆盖他类；⑥ 逐例核对与同 finding 的 DIST.DROPPED_ACTION 证据分组（certain falls in the interval / possible may-fall）确定性表述一致，不出现一处称 certain、另一处称 unknown 的矛盾；⑦ certain 分支（本组已有 certain 现金被删）下 possible/unknownType 句式是否同样逐行限定。
4. **拆股存在性六档**（J-04/K-02 深化）：usable / dropped / unavailable / absent / unknown / not-provided 各构造一例，逐例核对 hypothesis、counterEvidence、missingEvidence 措辞与 RowRef 引用——仅 absent 档出现确定无记录陈述；dropped 档引用被删行身份与 code；unknown 档明示存在性不可判定且区分可用性（无可用记录为已知）与原始存在性（不可判定）；unavailable 档注明拒绝 code；not-provided 档明示未提供文件；usable 档走有记录路径。六例结论方向逐例核对。另须含：⑤ 异日可靠日期 × symbol 不可靠的 unknown 变体（R6 触发 A1 原样：`,2026-03-09,stock_split,,-2,1`）——三处措辞披露 2026-03-09、明示不能为当日记录、不确定性仅限 symbol 归属、OFF_DATE_UNKNOWN_ATTRIBUTION 证据项逐行披露；⑥ 异日可靠日期 × 类型不可靠（触发 A2 原样）——absent 档 + 异日披露；⑦ 异日行与当日候选并存——unknown 标准档且异日行单列披露、不混入当日候选引用；⑧ certain 拆股异日行与 unknown 异日行并存——两条异日通道（OFF_DATE_DROPPED_SPLIT 与 OFF_DATE_UNKNOWN_ATTRIBUTION）分开引用、不重复不遗漏；⑨ 当日归属不确定行（触发 B 原样）——unknown 标准档、missingEvidence 可用性/存在性分离句在位。
5. **missingEvidence 与 supportingEvidence 是否断言互斥事实**：跨上述各组场景逐 finding 核对——missingEvidence 声称「无法确定 X」时，supportingEvidence/counterEvidence 不得同时断言 X 的确定值或确定归属；missingEvidence 声称「记录与声明矛盾」时，supportingEvidence 的数值自述必须支持该矛盾；limitations 句与 finding 级证据不得一处称文件不可用、另一处按可用文件陈述。至少构造两例交叉场景：① 金额未知组（missingEvidence 称总额未知）× INTERVAL_JOINT 与 hypothesis 金额括号（usable-only 限定是否在位）；② 语义矛盾组（missingEvidence 称矛盾）× FIELD_SEMANTICS_CONTRADICTION 数值自述；③ RETURN_OF_CAPITAL 证据在有被删行时的 usable-only 限定与同 finding 金额未知措辞一致性。
6. **结论状态与证据强度的保守性**：全轮场景汇总核对——证据只支持 INDETERMINATE 时不得 CONSISTENT/CONFIRMED（分配侧）、证据只支持 SUSPECTED 上限时不得 CONFIRMED（拆股无记录侧）；所有降级只降不升；fix-6 新增证据文本（异日变体句、OFF_DATE_UNKNOWN_ATTRIBUTION、逐子集现金句、D=unknown 呈现）是否在任何场景下被用于支撑更强的结论；provenNegativeDates 改动后结论状态逐输入等价性（与任务 1 偏离③呼应，给出追踪或构造证据）。

## 任务 3：回归抽查

1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
2. repro-r6 迁移集 27 项（`tests/unit/repro-r6-astra.test.ts` 11 项 + `tests/unit/repro-r6-coordinator.test.ts` 16 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX6_REPORT §4 判断「断言改写为零」是否属实（git diff 核对迁移逐字性与既有断言未动）；`tests/unit/fix6-regressions.test.ts` 8 项是否断言规格属性（J-02 不可归属行使可用组亦不完整/完整联合数值呈现、J-03 资本利得被删不可验证、J-01 symbol 不可靠他日行、J-05 certain 分支限定、J-04 absent 分支/混合分支/certain+unknown 并存）。
3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-6 未触及对齐判定路径（csv.ts 仅注释变更，请以 git diff 核对）。
4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-6 新增证据文本（六子集句式、异日变体、OFF_DATE_UNKNOWN_ATTRIBUTION、D=unknown）是否引入非确定性（如 Set 迭代序、行号列表顺序、子集遍历顺序）。
5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-6 的逐组完整性与子集分类对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内。

## 输出格式

1. **逐条裁定表**：7 条（J-01–J-05、K-02、K-03），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
2. **证据互斥扫描表**：按任务 2 六组逐场景：场景描述 / 预期 / 实际路径与陈述原文 / 判定。六档各一例、unknown 异日变体、现金六子集、INTERVAL_JOINT 双未知组、语义矛盾跨组须单独成行。
3. **回归抽查**：AA-01..AA-08、repro-r6 迁移 27 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
4. **新发现**：H-01、H-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或同 finding 内证据互相矛盾、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。

请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX6_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
