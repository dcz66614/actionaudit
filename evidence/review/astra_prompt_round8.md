# P048 ActionAudit — T013 Round 8 定向复审请求

这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。

## 背景

- 被审 commit：`2b3cb6d`（分支 p048-r8；fix-7 两 commit 已合并：`eca485c` fix7-1 公式可证性、`5184b0f` fix7-2 影响范围收窄）。审查轮次收敛：R1 P0×7 → R5（P0=0/P1×3，残余收敛为证据证明精度）→ R6（新发现 J-01–J-05，P0=0、P1×4）→ R7（7 条裁定 FIXED 4 / PARTIALLY_FIXED 3：J-04、K-02、K-03；新发现 H-01–H-08 全 CONFIRMED，P0=0、P1×6、P2×1、P3×1）→ fix-7 已修复 H-01–H-08，断言改写为零（既有 429 项单测原样通过，repro-r7 16 项原样转绿并迁入 tests/unit/，另新增 17 项 fix7 回归，合计 462 项）。
- 必读：`05_code_review/REVIEW_REPORT_R7.md`（R7 裁定、H-01–H-08 明细与期望、§7 修复优先级）、`05_code_review/FIX7_REPORT.md`（fix-7 逐条修复说明、回归迁移映射、断言改写为零的声明、5 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-7 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R7 报告各 H 项期望与 `05_code_review/astra_final_round7.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round7.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
- 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。
- fix-7 通则（本轮审查主线）：**公式可证性与影响范围按最小作用域**——①公式层：币种冲突阻止一切跨币种算术、被否定理论不得以有效事件呈现、未知按分量传播不整组未知；②范围层：不完整限定按组别自身完整性触发、样本完整性只由相关行类型决定、存在性措辞只断言真正未决的维度。fix-7 具体机制（请以代码为准逐项核对，不要把 FIX7_REPORT 自述当证据）：① 逐类别完整性——四类（cash_dividend / capital_gain_distribution / return_of_capital / unknown_cash_distribution）分别建模，被删行可追加类别 C 当且仅当日期作用域与类型作用域同时成立，类别完整 = 无可追加被删行且该类可用行无缺金额；DistributionCheck 新增 cashCapGainDroppedUnknown / rocDroppedUnknown / amountsDroppedUnknown / ordinaryComputable；② 币种门禁——逐组 subtractionComparable（现金+资本利得可用行已定义币种 ≤1 种），provenNegativeDates = INCLUDES ∧ 现金+资本利得完整 ∧ 可相减 ∧ 推导为负，币种冲突时 interpretations 整体置空（distributionAmount 可选）、ordinaryAmount 占位 0 且呈现改述 not computable (conflicting currencies)；③ INTERVAL_JOINT 逐组三重门禁——provenNegative 组、现金+资本利得不完整组、不可相减组呈现 D=unknown, multiplier=unknown，内部可比但区间币种冲突时保留数值 D、乘数 unknown，真实零组保留 D=0，解释句仅在联合比较实际可算时使用 multiplied together and compared once，否则改述组合方式并逐项点名原因；④ 一致性不可验证句按现金+资本利得完整性触发、逐类点名未知总额；⑤ 限定收窄——ACTION_RECORD usable-only 以本组 amountsDroppedUnknown 触发、RETURN_OF_CAPITAL 以 rocDroppedUnknown、假设文本以 cashCapGainDroppedUnknown，missingEvidence 删除 any cash distribution amount beyond the usable records 子句，DROPPED_ACTION 改述为区间级断言；⑥ 异日 unknown 变体——RECORD_EXISTENCE_UNKNOWN observed 按 unknownOffDateOnly 分支，only 集合限定改为实际集合（dropped row(s) with unresolved symbol attribution，日期名单只列 offDateSymbolUnknownRows），symbol 不可靠行窗口措辞改述日历事实；⑦ 中位数样本——droppedWindowEvidence 统一两处 SPLIT.DROPPED_ROWS，按 entry.role 拆分，certain 落窗价格删行才断言 window medians were computed from incomplete input，may-fall 价格行改述 may rest on incomplete input，行动删行只陈述 corporate-action 输入不完整；⑧ certain 分支 attributionUnknown 句补 droppedIdentities，他日句式按行数单复数。
- 证据证明精度总原则：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。公式值（派生金额、乘数、合计）与身份断言、组别归属、存在性措辞同等受约束：公式的每个输入分量必须可证，任一分量未知或不可比时公式结果不得以确定数值呈现；未知只传播到真正依赖该分量的派生值，可证分量照常呈现。

## 任务 1：逐条裁定（11 条）

对 H-01–H-08 与 R7 的 3 条 PARTIALLY_FIXED（J-04、K-02、K-03）逐条给出：

- 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
- 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX7_REPORT 的自述）；
- 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。

裁定口径（沿用 R5/R6/R7）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 G 项；同一公式可证性 / 影响范围 / 证据证明精度契约仍有直接反例的判 PARTIALLY_FIXED。H 条与 J/K 条同根对应（H-04↔J-04/K-02、H-05↔K-02、H-01/H-02/H-03/H-06↔K-03）：请对每条分别裁定——H 条按其具体触发场景判定，J/K 条按其契约全域判定（契约在本轮新构造场景下是否仍有反例）。

特别注意 FIX7_REPORT §4「断言改写为零」声明与 §5 的 5 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致、公式可证性）：① H-01 interpretations 整体置空（强于仅门禁乘数）——判断置空后消费方（MULTIPLIER_MATCH、累计链、假设文本、DROPPED_ACTION 等）是否全部按 undefined 安全处理，是否存在把 undefined 当 0 继续计算或呈现的路径，原始分类金额照常数值呈现是否与币种冲突措辞自洽（同币种内呈现 vs 跨币种合计）；② H-04 异日变体断言事件日存在性已证伪（observed/假设文本称 no split record for the event date，档位仍 unknown）——判断该断言在「可靠日期已证明全部被删行非事件日候选、可用文件无事件日记录」下是否真可证，是否存在可用文件含事件日记录但被删/不可用、或日期可靠性边缘（ragged、对齐不可证）使证伪不成立却仍断言的路径，档位与结论上限是否仍保守；③ DROPPED_ACTION 改区间级断言——判断区间级措辞是否在单日区间、联合区间、完整组 finding 内均不暗示本组金额未知，触发条件与结论降级是否不变；④ e2e 证据噪声未入提交；⑤ Codex 沙箱 oracle EPERM（环境问题，协调员本机六命令全绿）。另核查 §4：用 git diff 独立比对 fix7 两 commit（eca485c、5184b0f）是否真的未改写任何既有断言（tests/unit 下既有文件除迁移外无断言变更，fix7-regressions 的 expect 行零删除），repro-r7 迁移 16 项是否为逐字迁移（与 R7 证据文件逐字节一致）。若偏离或声明不实引入了新的证据过强、公式不可证呈现或错误结论方向，计入新发现。

## 任务 2：公式可证性矩阵（本轮重点）

系统构造场景，检查每类公式证据的可证性约束是否完整继承主计算的全部约束维度。每个场景写明：输入构造（关键行）、按规格/契约的预期呈现（数值 / unknown / 不呈现 + 措辞）、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文与被违反的约束）。至少覆盖以下七组，每组至少一例、关键组须含正反例：

1. **币种冲突：负值矛盾 / 乘数 / D 合计 / interpretations 全部不得跨币种呈现**（H-01 深化）：① R7 触发原样（USD 现金 2 + EUR 资本利得 3 + 联合区间 USD 现金 4）——不生成 FIELD_SEMANTICS_CONTRADICTION、不呈现 derivedOrdinary=-1、INTERVAL_JOINT 无数值乘数、interpretations 无跨币种 D 合计、原始分类金额保留且币种标注在位；② 单日（非联合）币种冲突——ACTION_RECORD observed、假设文本、资本利得 verdict 证据、累计乘数链均不得呈现跨币种派生值；③ 同组同币种、跨组异币种的联合区间——组内可相减时 D 数值保留是否合法、区间乘数是否仍 unknown、解释句是否逐项点名币种冲突；④ 币种缺失/未声明（空币种）与已定义币种并存——subtractionComparable 的 ≤1 种已定义币种口径是否把「未声明」误当「同币种可比」，构造空币种行 + EUR 行使相减不可证的反例或证明其可证；⑤ 币种冲突 × 金额不完整并存——两重不可证原因是否分别点名、不互相掩盖；⑥ 同币种负值对照（真实矛盾）——矛盾证据照常生成、数值自述正确，证明门禁未过度抑制。
2. **被否定理论（FIELD_SEMANTICS_CONTRADICTION）在 INTERVAL_JOINT 与逐组证据中不得以有效事件呈现**（H-02 深化）：① R7 触发原样（03-10 现金 2、03-11 资本利得 3，联合区间）——矛盾组 D=unknown, multiplier=unknown，解释句不称其乘数 multiplied together and compared once，原因点名理论被否定并点名 ex-date；② 真实零组（现金=资本利得）——D=0 保留为已证事实，与被否定组的 unknown 可辨；③ 双组均被否定 / 一组被否定一组完整正值——逐组呈现各归其组，联合比较不可算说明在位；④ 被否定组在单日区间（无 INTERVAL_JOINT）——逐组证据（ACTION_RECORD、假设文本、MULTIPLIER_MATCH）是否同样不以有效乘数呈现，ordinaryAmount 占位 0 是否在任何呈现路径漏出为确定值；⑤ 被否定 × 币种冲突 / 金额不完整叠加——三重门禁的点名是否完整、不重复不遗漏；⑥ ORDINARY_ONLY 语义下同类输入——不生成 INCLUDES 专属矛盾、不误触发 theoryBroken 门禁。
3. **ROC / 现金 / 资本利得分量未知按分量传播、可证分量照常呈现**（H-06 深化）：① R7 触发原样（现金 2 + 资本利得 3 + 可靠 ROC 行被删）——矛盾证据照常生成、一致性不可验证句不出现、ROC 金额未知单独陈述；② 仅现金类别不完整（现金行被删、资本利得完整）——一致性句只点名现金总额未知，资本利得可证事实保留，不虚构资本利得未知；③ 仅资本利得类别不完整——对称核对；④ 类型不可靠被删行（可为任一类别）——四类均受影响是否正确、点名是否完整；⑤ 可用行缺金额（非被删行）——删行归因不误加、缺金额措辞保留、类别完整性判定正确；⑥ ROC 未知 × 联合区间——INTERVAL_JOINT 中 ROC 不完整组 D 数值保留是否合法（D 只依赖现金+资本利得）、乘数与解释是否自洽；⑦ unknown_cash_distribution 类别——该类别的完整性与呈现是否独立建模、不串扰现金/资本利得结论。
4. **逐类别完整性：某类别不完整不波及其他类别的限定措辞**（H-03/H-06 交叉）：① 本组现金不完整、ROC 完整——RETURN_OF_CAPITAL 限定不出现、ACTION_RECORD 限定出现；② 本组 ROC 不完整、现金完整——反之；③ 区间他组不完整、本组完整（R7 H-03 场景 A 联合完整组）——本组 finding 无 usable-only 限定、无本组金额未知句，区间级未知另行陈述且不暗示本组；④ 拆股删行（可靠拆股类型）——假设文本无金额限定、missingEvidence 无本组金额未知（R7 H-03 场景 B）；⑤ 日期作用域边缘：被删行日期可靠且为他日 / 日期不可靠 / symbol 不可靠但日期可靠——类别可追加判定是否逐情形正确（他日 certain 不波及本组、日期不可靠保守波及）；⑥ 类型作用域边缘：可靠类型恰为 C / 类型不可靠 / 类型可靠但为他类——可追加判定是否正确。
5. **影响范围：中位数样本完整性只由价格删行决定、usable-only 限定只由本组完整性触发、存在性措辞只断言真正未决的维度**（H-03/H-04/H-05 深化）：① 中位数——价格十条日线完整 + 行动行被删（R7 H-05 触发）：无 medians incomplete 断言，行动输入不完整单独陈述；certain 落窗价格删行对照：原句保留；may-fall 价格行（symbol/日期归属不明）：may rest on incomplete input 措辞、不确定断言；价格删行落在窗口外：不触发中位数断言；两处 SPLIT.DROPPED_ROWS（有记录检查与假设检查）措辞一致；② usable-only——本组完整而区间他处有删行时三处限定（ACTION_RECORD、RETURN_OF_CAPITAL、假设文本）均不出现；本组不完整时限定出现且引用本组被删行；③ 存在性——异日 unknown 变体（R7 H-04 触发 A/B）：observed 断言事件日无记录 + 仅 symbol 归属未决，hypothesis/explanation/missingEvidence 集合限定为 unresolved symbol attribution、日期名单只列 symbol 不可靠行、引用行同步收窄；异日变体 × 可靠 symbol 异日行并存（fix7 回归声称覆盖）：两条异日通道分开引用、不重复不遗漏；当日候选并存时回落标准 unknown 档且异日行单列；symbol 不可靠行窗口措辞为日历事实（has a date inside the judged window range）、双可靠行确定措辞保留；④ 行身份与单复数（H-07/H-08）：certain 分支 attributionUnknown 句带 droppedIdentities、他日多记录复数成句（主语/动词/record(s) 对应）、大小写连接约定保持。
6. **同 finding 内证据互斥扫描**（沿用 R7 方法，跨上述各组逐 finding 核对）：missingEvidence 声称「无法确定 X」时 supportingEvidence/counterEvidence 不得同时断言 X 的确定值或确定归属；missingEvidence 声称币种冲突阻止比较时不得同现跨币种数值派生；INTERVAL_JOINT 的 D/乘数呈现与同 finding 的 amounts unknown / 理论被否定 / 币种冲突措辞一致；DROPPED_ACTION 区间级断言与本组完整性措辞不互斥；limitations 句与 finding 级证据不得一处称文件不可用、另一处按可用文件陈述。至少构造两例交叉场景：① 币种冲突组 × INTERVAL_JOINT × FIELD_SEMANTICS_CONTRADICTION 三者同 finding；② ROC 不完整组 × 矛盾证据 × 一致性句；③ 完整组（联合区间）× DROPPED_ACTION × missingEvidence。
7. **结论状态与证据强度的保守性**：全轮场景汇总核对——证据只支持 INDETERMINATE 时不得 CONSISTENT/CONFIRMED（分配侧）、证据只支持 SUSPECTED 上限时不得 CONFIRMED（拆股无记录侧）；所有降级只降不升；fix-7 新增呈现（D=unknown、not computable 改述、逐类点名句、异日变体证伪句、may rest 措辞）是否在任何场景下被用于支撑更强的结论；H-06 恢复可证矛盾证据后结论状态是否仍保守（INDETERMINATE 不误升）；逐类别完整性四类 OR 与原 droppedAmountsUnknown 逐输入等价性——请构造或追踪验证是否存在类别判定使整体 amountsComplete 与 fix-7 前不一致的输入（如类型可靠但日期作用域边缘、可用行缺金额的类别归属）。

## 任务 3：回归抽查

1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
2. repro-r7 迁移集 16 项（`tests/unit/repro-r7-astra.test.ts` 10 项 + `tests/unit/repro-r7-coordinator.test.ts` 6 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX7_REPORT §4 判断「断言改写为零」是否属实（git diff 核对迁移逐字性与既有断言未动）；`tests/unit/fix7-regressions.test.ts` 17 项是否断言规格属性（单组跨币种无矛盾/无数值普通金额、真实零组 D=0、仅 ROC 删行联合 D 数值+负值可证、同币种负值对照、ROC 限定同日变体、may-fall 价格行中位数措辞、他日复数不确定行、异日变体含可靠 symbol 行并存等）。
3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-7 未触及对齐判定路径（以 git diff 核对 csv.ts 是否未动）。
4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-7 新增呈现（逐类点名句、D=unknown 逐项点名原因、异日变体日期名单、单复数成句）是否引入非确定性（如 Set 迭代序、类别遍历顺序、行号列表顺序、币种集合顺序）。
5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-7 的逐类别完整性与币种门禁对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内（逐组逐类别判定是否为常数级、是否存在被删行×组别的二次扫描）。

## 输出格式

1. **逐条裁定表**：11 条（H-01–H-08、J-04、K-02、K-03），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
2. **公式可证性矩阵表**：按任务 2 七组逐场景：场景描述 / 预期呈现 / 实际路径与陈述原文 / 判定。币种冲突四呈现面、被否定理论联合呈现、ROC 分量传播、逐类别限定隔离、中位数样本三情形（行动删行/certain 价格删行/may-fall 价格行）、异日变体双触发须单独成行。
3. **回归抽查**：AA-01..AA-08、repro-r7 迁移 16 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
4. **新发现**：G-01、G-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或公式呈现跨越不可证分量、或同 finding 内证据互相矛盾、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。

请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX7_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
