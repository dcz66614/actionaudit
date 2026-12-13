## evidence/review/astra_prompt_round6.md (part 2/2)
SHA-256: 6126bdcc1b9e39c0943a3b4c84ef432fc799700913580674acb589349b1e2341
Bytes: 16422
Lines: 52
Part: 2/2, lines 9-52

````text
0009| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。fix-5 新增/收紧五条证据证明精度契约：① **存在性集合与窗口集合分离**（L-01）——拆股假设「当日被删记录」档要求被删拆股行归属 certain（可靠 symbol + 可靠日期）+ 可靠拆股类型 + exDate 恰为事件日；窗口内异日被删拆股单列证据（「窗口内存在日期为 X 的被删拆股记录，与本跳变关系未知」），不得冒充当日记录；异日行不强制 unknown 档（其可靠日期已排除当日存在性，仅剩它时为 absent + 异日单列证据，与归属不明行并存时为 unknown + 异日单列证据）。② **现金身份三分类**（L-02）——certainCashDropped（可靠现金类型 + certain 归属 + exDate == 本组 exDate，唯一可证明当日现金身份者）/ possibleCashDropped（类型可靠但 symbol/日期归属不可靠，或 certain 归属但 exDate 为联合区间内他日）/ unknownTypeDropped；合成组解释与 missingEvidence 按三类分别陈述；无 certain 时入 unknown 档；金额未知（amountsUnknown）与结论 INDETERMINATE 不变。③ **逐行文件身份**（L-03）——覆盖措辞与 CODE observed 文本逐行携带 `role:fileName:row` 身份（droppedRowIdentity），跨文件同物理行号时正文可唯一对应结构化 RowRef；适用面含 droppedCoverageText 确定/可能两组、split/distribution/session 的 observed 文本、validation 锚点文本。④ **rowCount 封顶披露**（L-04）——countEncountered 全量已遇计数；仅 TOO_MANY_ROWS 拒绝把 dataRowCount 封顶为 limit+1 且消息注明 counting stopped、limitations 明示真实计数可能更高；非限额整文件拒绝（MULTI_LAYER_HEADER、表头 tokenizer 错误、表头结构错误）报完整已遇计数，对账式恒成立。⑤ **not-provided 档**（L-05）——存在性六档：usable / dropped / unavailable / absent / unknown / not-provided；可选文件未提供（AuditInput.notProvidedFiles）与「文件可用但无记录」（absent）、「已提供但不可用」（unavailable）三者区分措辞；limitations 单列未提供行。
0010| - 证据证明精度总原则（本轮审查主线）：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。
0011| 
0012| ## 任务 1：逐条裁定（9 条）
0013| 
0014| 对 L-01–L-05 与 R5 的 4 条 PARTIALLY_FIXED（K-02、K-03、K-05、K-07）逐条给出：
0015| 
0016| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0017| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX5_REPORT 的自述）；
0018| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0019| 
0020| 裁定口径（沿用 R5）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 J 项；同一证据证明精度 / 记录存在性 / 计数契约仍有直接反例的判 PARTIALLY_FIXED。注意 L 条与 K 条同根对应（L-01/L-05↔K-02、L-02↔K-03、L-03↔K-05、L-04↔K-07）：请对每对分别裁定——L 条按其具体触发场景判定，K 条按其契约全域判定（K 条契约在本轮新构造场景下是否仍有反例）。
0021| 
0022| 特别注意 FIX5_REPORT §4 断言改写与 §5 的 6 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致、计数对账）：① L-04 实现路线——非限额拒绝不封顶报全量、封顶仅 TOO_MANY_ROWS 并披露（裁定字面为「凡封顶须披露」，实现为「非限额路径无封顶可披露」），判断该路线是否满足裁定的证明目的（计数不静默截断、对账式成立、字典与代码一致），并核查表头 tokenizer 错误的吞并行计数路径是否确实不封顶；② L-01 异日行不强制 unknown（仅剩异日行 → absent + 异日单列证据）——判断 absent 档的确定无记录陈述在此情形下是否仍可证（异日行的可靠日期是否足以排除当日存在性，是否存在异日行日期可靠但 symbol 归属不可靠等中间情形使 absent 陈述过强）；③ L-02 联合区间他日 certain 行按 possible 处理——判断该行对本组日期的 possible 措辞是否准确（其可靠日期证明它不属于本组日期，措辞是否暗示了它可能属于本组日期）、他日组自身判定是否不受影响；④ L-05 intraday 未提供由 limitations 承载、actions 未提供时分配侧由 limitations + 拆股假设 not-provided 档承载——判断承载是否完整（分配检查在 actions 未提供时确实不生成、session 检查在 intraday 未提供时确实不生成、limitations 三角色措辞齐全）；⑤ e2e 证据噪声未入提交；⑥ validate.test.ts 250k 用例负载超时噪声已干净重跑。另核查 §4 断言改写 5 处（L-04 期望 10005→10004 表头计数算术纠正、K-05/K-02/Q14 行身份措辞、K-04 封顶句改述）是否为等价收紧或改强，有无断言被弱化。若偏离或改写引入了新的证据过强或错误结论方向，计入新发现。
0023| 
0024| ## 任务 2：证据证明精度抽查（本轮重点）
0025| 
0026| 构造场景验证证据陈述不超过输入可证明事实。每个场景写明：输入构造（关键行）、按规格/契约的预期措辞与档位、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文）。至少覆盖以下六组，每组至少一例、关键组须含正反例：
0027| 
0028| 1. **存在性六档**：usable / dropped / unavailable / absent / unknown / not-provided 各构造一例，逐例核对 hypothesis、counterEvidence、missingEvidence 措辞与 RowRef 引用——仅 absent 档出现「No corporate action record declares a split at this date」与「…is missing」确定无记录陈述；dropped 档引用被删行身份与 code、missingEvidence 改述为缺可用比例；unknown 档明示存在性不可判定；unavailable 档注明拒绝 code；not-provided 档明示未提供文件、无法核实；usable 档走有记录路径。六例的结论方向（SUSPECTED 上限等）逐例核对。另查：六档判定在多候选行混合（当日 certain 被删 + 归属不明行、unavailable 与 dropped 并存等）时的档位选择是否保守且措辞不遗漏任何一类候选。
0029| 2. **窗口内异日被删拆股**（L-01 深化）：① 窗口内异日 certain 拆股行（R5 触发原样：ex_date 2026-03-09、跳变日 2026-03-10）——断言不冒充当日记录（无「declares a split at this date」）、异日单列证据引用其行身份与日期、档位为 absent 且 absent 陈述可证；② 窗口外异日拆股行——不进入窗口证据、不影响档位与结论；③ 窗口内异日行 + 归属不明行并存——档位 unknown 且异日单列证据仍在；④ 窗口内异日行 + 当日 certain 被删拆股并存——档位 dropped、当日行证明当日存在性、异日行不混入当日陈述；⑤ 异日行日期可靠但 symbol 不可靠（或类型可靠但日期仅窗口级可靠）——档位与措辞是否仍不过强；⑥ 异日行位于窗口边界（窗口首日/末日）与相邻锚点截断后的窗口边缘。
0030| 3. **现金身份三分类**（L-02 深化）：① certain 归属现金被删（可靠类型 + certain + exDate == 本组）——保留「Every cash distribution record for <exDate> was dropped」身份陈述、引用正确；② 归属不可靠现金行（日期不可靠变体 R5 A/B 原样 + symbol 不可靠变体）——入 unknown 档、无当日现金身份断言、possible 措辞限定归属；③ 联合区间他日 certain 现金行——对本组按 possible 陈述、措辞不暗示其属于本组日期、他日组自身身份判定正确；④ certain + possible + unknownType 三类同现——三类分别陈述、引用按类分组或措辞限定、金额未知与 INDETERMINATE 保持；⑤ 可用现金记录存在 + possible 现金被删行并存——金额标注与身份陈述是否仍不过强（usable 记录证明的身份范围与 possible 行的限定是否分开）。
0031| 4. **跨文件同行号逐行身份**（L-03 深化）：① prices 与 actions 各一行物理行号相同（如同为 6）且分属确定/可能两组（R5 触发原样）——正文两组行身份可辨、与结构化 RowRef 一一对应；② 同文件内确定/可能混合——行身份格式一致；③ distribution 与 session 的覆盖/observed 措辞在跨文件同行号时同样可辨；④ validation 锚点文本与 CODE observed 文本的行身份格式与 RowRef.file 一致；⑤ 三文件（prices/actions/intraday）同行号叠加情形。另查：行身份字符串在导出（JSON/HTML/CSV）中是否完整保留、CSV 公式防护是否受影响。
0032| 5. **rowCount 三情形对账**（L-04 深化）：① 正常文件——rowCount = parsed + dropped（空行除外口径）；② 限额封顶披露——TOO_MANY_ROWS 时 dataRowCount = limit+1、拒绝消息注明 counting stopped、limitations 明示真实计数可能更高、manifest 与字典 §277 表述一致；③ 表头拒绝全量计数——MULTI_LAYER_HEADER 叠加超限（R5 触发原样：10,005 条数据记录报完整已遇数而非 10,001）、表头 tokenizer 错误叠加超限、表头引号吞并行计数；④ 预 tokenize 拒绝（FILE_TOO_LARGE / INVALID_UTF8 / EMPTY_FILE）已遇为 0 的口径不变；⑤ TOO_MANY_SYMBOLS 等验证段限额与 rowCount 的关系。逐情形写出对账式并核对成立。
0033| 6. **结论方向保守性**：全轮场景汇总核对——所有降级只降不升（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED，不存在任何输入不完整情形使结论升级或维持不应有的 CONFIRMED/CONSISTENT）；无任何证据陈述强于输入事实（逐条列出本轮检查过的陈述类型：存在性档位句、身份句、覆盖句、计数句、limitations 句）；特别查：fix-5 新增的异日单列证据、possible 现金句、not-provided 句是否在任何场景下被用于支撑更强的结论或与同 finding 其他证据确定性不一致。
0034| 
0035| ## 任务 3：回归抽查
0036| 
0037| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
0038| 2. repro-r5 迁移集 23 项（`tests/unit/repro-r5-astra.test.ts` 6 项 + `tests/unit/repro-r5-coordinator.test.ts` 17 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX5_REPORT §4 改写表判断改写是否为等价收紧或改强，有无断言被弱化；`tests/unit/fix5-regressions.test.ts` 14 项是否断言规格属性（异日四分支、symbol 变体与联合区间、distribution/session 身份、表头错误叠加超限与封顶披露、not-provided 三态对照）。
0039| 3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-5 未触及对齐判定路径。
0040| 4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-5 新增证据文本（异日单列、possible 句、行身份）是否引入非确定性（如 Set 迭代序、行号列表顺序）。
0041| 5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-5 的全量已遇计数（去掉封顶与提前 break）对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内（计数为线性扫描、25 MiB 上限内）。
0042| 
0043| ## 输出格式
0044| 
0045| 1. **逐条裁定表**：9 条（L-01–L-05、K-02、K-03、K-05、K-07），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0046| 2. **证据证明精度抽查表**：按任务 2 六组逐场景：场景描述 / 预期 / 实际路径与陈述原文 / 判定。六档各一例与异日、现金三分类、跨文件行号、rowCount 三情形须单独成行。
0047| 3. **回归抽查**：AA-01..AA-08、repro-r5 迁移 23 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
0048| 4. **新发现**：J-01、J-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0049| 5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0050| 6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0051| 
0052| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX5_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
````

## evidence/review/astra_prompt_round7.md
SHA-256: 60fad50c72a7ee1dd5ff9dc224bb57627b62a1b6de803623f7673b17f50d7cff
Bytes: 16287
Lines: 52

````text
0001| # P048 ActionAudit — T013 Round 7 定向复审请求
0002| 
0003| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0004| 
0005| ## 背景
0006| 
0007| - 被审 commit：`e8af072`（分支 p048-r7；fix-6 两 commit 已合并：`f3c272f` fix6-1、`31d86e2` fix6-2）。审查轮次收敛：R1 P0×7 → R5（P0=0/P1×3，残余收敛为证据证明精度）→ R6（7 FIXED / 2 PARTIAL：K-02、K-03；新发现 J-01–J-05 全 CONFIRMED，P0=0、P1×4、P2×1）→ fix-6 已修复 J-01–J-05，断言改写为零（既有 394 项单测原样通过，repro-r6 27 项原样转绿并迁入 tests/unit/，另新增 8 项裁定分支回归，合计 429 项）。
0008| - 必读：`05_code_review/REVIEW_REPORT_R6.md`（R6 裁定、J-01–J-05 明细与期望、§7 修复优先级）、`05_code_review/FIX6_REPORT.md`（fix-6 逐条修复说明、回归迁移映射、断言改写为零的声明、4 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-6 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R6 报告各 J 项期望与 `05_code_review/astra_final_round6.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round6.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
0009| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。fix-6 通则（本轮审查主线）：**证据项与主计算同等受约束**——任何证据项（公式值、身份断言、组别归属、存在性措辞）都必须继承主检查的约束（归属确定性、日期范围、未知传播）；同 finding 内多条证据不得互相矛盾。fix-6 具体机制（请以代码为准逐项核对，不要把 FIX6_REPORT 自述当证据）：① 现金六分子集分类 `classifyDroppedCash(date)`——certainCashDropped / otherDateProvenCash / attributionUnknownCash / unknownTypeThisDate / unknownTypeOtherDate / unknownTypeUnattributed，按可靠日期先分流；② 逐组金额完整性 `groupAmountsComplete(g)`；③ DIST.INTERVAL_JOINT 逐组呈现（完整组数值、不完整组 D=unknown 且引用被删行）；④ `provenNegativeDates` 语义矛盾仅在金额完整且推导为负的组别自身 finding 生成；⑤ 拆股 unknown 档按可靠日期分流（offDateUnknownRows / eventDateUnknownRows）+ 新增证据项 SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION + 按 symbol 可靠性二分档位（异日行全部 symbol 可靠→absent；含 symbol 不可靠行→unknown 异日变体）；⑥ RETURN_OF_CAPITAL 与 hypothesis 金额括号的 usable-only 限定；⑦ csv.ts 计数注释按真实优先顺序改述。
0010| - 证据证明精度总原则：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。
0011| 
0012| ## 任务 1：逐条裁定（7 条）
0013| 
0014| 对 J-01–J-05 与 R6 的 2 条 PARTIALLY_FIXED（K-02、K-03）逐条给出：
0015| 
0016| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0017| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX6_REPORT 的自述）；
0018| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0019| 
0020| 裁定口径（沿用 R5/R6）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 H 项；同一证据证明精度 / 记录存在性 / 金额未知契约仍有直接反例的判 PARTIALLY_FIXED。J 条与 K 条同根对应（J-04↔K-02、J-01/J-02/J-03/J-05↔K-03）：请对每对分别裁定——J 条按其具体触发场景判定，K 条按其契约全域判定（K 条契约在本轮新构造场景下是否仍有反例）。
0021| 
0022| 特别注意 FIX6_REPORT §4「断言改写为零」声明与 §5 的 4 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致）：① J-04 档位按 symbol 可靠性二分（异日行全部 symbol 可靠→absent、含 symbol 不可靠行→unknown 异日变体）——判断 absent 档的确定无记录陈述在「异日行 symbol 可靠但类型不可靠」等中间情形下是否仍可证，unknown 异日变体的三处措辞（hypothesis、counterEvidence、missingEvidence）是否确实披露可靠日期且不暗示当日候选；② fix6-2 内三处混合情形措辞小修（逐行限定 symbol 归属未知）——判断混合情形（可靠+不可靠 symbol 并存、可靠+不可靠日期并存）下是否仍有整体句式过宽；③ J-03 theoryBroken 由区间级 ordinaryNegative 改为 provenNegativeDates 的逐输入等价性——请构造或追踪验证：不完整组的可用集负值是否恒伴随 missingAmount，是否存在金额不完整但 missingAmount 为假、且可用集推导为负的输入使结论状态改变（例如资本利得行被删而现金行完整、或金额缺失在可用行上）；④ e2e 证据噪声未入提交。另核查 §4：用 git diff 独立比对 fix6 两 commit 是否真的未改写任何既有断言（tests/unit 下既有文件除迁移外无断言变更），repro-r6 迁移 27 项是否为逐字迁移。若偏离或声明不实引入了新的证据过强或错误结论方向，计入新发现。
0023| 
0024| ## 任务 2：同 finding 内证据互斥扫描（本轮重点）
0025| 
0026| 系统构造场景，检查同一 finding 的证据项之间、证据与结论之间是否仍有矛盾。每个场景写明：输入构造（关键行）、按规格/契约的预期措辞与档位、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文与互相矛盾的另一条证据原文）。至少覆盖以下六组，每组至少一例、关键组须含正反例：
0027| 
0028| 1. **INTERVAL_JOINT 数值 vs amounts unknown 措辞**（J-02 深化）：① 联合区间双组金额均未知（R6 触发原样）——INTERVAL_JOINT 呈现 D=unknown、引用被删行，与同 finding 的 amounts unknown 措辞一致；② 一组可用、一组被删——可用组数值、被删组 unknown，联合比较无法完成说明在位；③ 双组完整且真实总额为零——D=0 呈现为已证事实是否合法（完整组真实零与未知零可辨）；④ 不可归属行（日期不可靠）存在时可用组是否仍被判不完整（fix6 回归声称如此，请独立验证）；⑤ 完整组与不完整组的 RowRef 引用是否各归其组、不串引；⑥ 单日（非联合）区间的同类辅助证据是否受同一约束（INTERVAL_JOINT 不出现时，其他 supportingEvidence 数值是否仍可能虚构）。
0029| 2. **语义矛盾组别归属与数值自述**（J-03 深化）：① 跨组矛盾（R6 触发 A 原样：03-10 现金 2、03-11 资本利得 3）——矛盾证据只出现在负值组自身 finding、自述数值与断言一致、引用本组行；② 现金金额被删（触发 B 原样）——不生成确定性矛盾、改述无法验证；③ 资本利得行被删而现金完整——一致性无法验证措辞是否在位、是否误报矛盾或误报一致；④ 双组均完整且均推导为负——两组各自生成矛盾证据、结论 note 点名两日期；⑤ INCLUDES 语义下完整组推导恰为零——零不算负、不生成矛盾；⑥ ORDINARY_ONLY 语义下同类输入——不生成 INCLUDES 专属矛盾证据。逐例核对 missingEvidence 的「记录与声明矛盾」项是否只在负值组出现。
0030| 3. **现金六分子集措辞彼此不冲突且与 DROPPED_ACTION 分组一致**（J-01/J-05 深化）：① 他日 certain 现金行（R6 触发 A/B 原样）——certain 归属者句式承认归属已证、只声明不属于本组日期；② 他日 symbol 不可靠但日期可靠的现金行——句式披露可靠日期、明示不属于本组日期、symbol 归属不可证；③ 归属真未知现金行（日期不可靠）——保留 may also involve 句式；④ 未知类型三子集（当日/他日/不可归属）各一例——句式带行身份、他日行单列日期句；⑤ 六子集多类同现——每类各成句、引用按子集限定、无整体句式覆盖他类；⑥ 逐例核对与同 finding 的 DIST.DROPPED_ACTION 证据分组（certain falls in the interval / possible may-fall）确定性表述一致，不出现一处称 certain、另一处称 unknown 的矛盾；⑦ certain 分支（本组已有 certain 现金被删）下 possible/unknownType 句式是否同样逐行限定。
0031| 4. **拆股存在性六档**（J-04/K-02 深化）：usable / dropped / unavailable / absent / unknown / not-provided 各构造一例，逐例核对 hypothesis、counterEvidence、missingEvidence 措辞与 RowRef 引用——仅 absent 档出现确定无记录陈述；dropped 档引用被删行身份与 code；unknown 档明示存在性不可判定且区分可用性（无可用记录为已知）与原始存在性（不可判定）；unavailable 档注明拒绝 code；not-provided 档明示未提供文件；usable 档走有记录路径。六例结论方向逐例核对。另须含：⑤ 异日可靠日期 × symbol 不可靠的 unknown 变体（R6 触发 A1 原样：`,2026-03-09,stock_split,,-2,1`）——三处措辞披露 2026-03-09、明示不能为当日记录、不确定性仅限 symbol 归属、OFF_DATE_UNKNOWN_ATTRIBUTION 证据项逐行披露；⑥ 异日可靠日期 × 类型不可靠（触发 A2 原样）——absent 档 + 异日披露；⑦ 异日行与当日候选并存——unknown 标准档且异日行单列披露、不混入当日候选引用；⑧ certain 拆股异日行与 unknown 异日行并存——两条异日通道（OFF_DATE_DROPPED_SPLIT 与 OFF_DATE_UNKNOWN_ATTRIBUTION）分开引用、不重复不遗漏；⑨ 当日归属不确定行（触发 B 原样）——unknown 标准档、missingEvidence 可用性/存在性分离句在位。
0032| 5. **missingEvidence 与 supportingEvidence 是否断言互斥事实**：跨上述各组场景逐 finding 核对——missingEvidence 声称「无法确定 X」时，supportingEvidence/counterEvidence 不得同时断言 X 的确定值或确定归属；missingEvidence 声称「记录与声明矛盾」时，supportingEvidence 的数值自述必须支持该矛盾；limitations 句与 finding 级证据不得一处称文件不可用、另一处按可用文件陈述。至少构造两例交叉场景：① 金额未知组（missingEvidence 称总额未知）× INTERVAL_JOINT 与 hypothesis 金额括号（usable-only 限定是否在位）；② 语义矛盾组（missingEvidence 称矛盾）× FIELD_SEMANTICS_CONTRADICTION 数值自述；③ RETURN_OF_CAPITAL 证据在有被删行时的 usable-only 限定与同 finding 金额未知措辞一致性。
0033| 6. **结论状态与证据强度的保守性**：全轮场景汇总核对——证据只支持 INDETERMINATE 时不得 CONSISTENT/CONFIRMED（分配侧）、证据只支持 SUSPECTED 上限时不得 CONFIRMED（拆股无记录侧）；所有降级只降不升；fix-6 新增证据文本（异日变体句、OFF_DATE_UNKNOWN_ATTRIBUTION、逐子集现金句、D=unknown 呈现）是否在任何场景下被用于支撑更强的结论；provenNegativeDates 改动后结论状态逐输入等价性（与任务 1 偏离③呼应，给出追踪或构造证据）。
0034| 
0035| ## 任务 3：回归抽查
0036| 
0037| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
0038| 2. repro-r6 迁移集 27 项（`tests/unit/repro-r6-astra.test.ts` 11 项 + `tests/unit/repro-r6-coordinator.test.ts` 16 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX6_REPORT §4 判断「断言改写为零」是否属实（git diff 核对迁移逐字性与既有断言未动）；`tests/unit/fix6-regressions.test.ts` 8 项是否断言规格属性（J-02 不可归属行使可用组亦不完整/完整联合数值呈现、J-03 资本利得被删不可验证、J-01 symbol 不可靠他日行、J-05 certain 分支限定、J-04 absent 分支/混合分支/certain+unknown 并存）。
0039| 3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-6 未触及对齐判定路径（csv.ts 仅注释变更，请以 git diff 核对）。
0040| 4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-6 新增证据文本（六子集句式、异日变体、OFF_DATE_UNKNOWN_ATTRIBUTION、D=unknown）是否引入非确定性（如 Set 迭代序、行号列表顺序、子集遍历顺序）。
0041| 5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-6 的逐组完整性与子集分类对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内。
0042| 
0043| ## 输出格式
0044| 
0045| 1. **逐条裁定表**：7 条（J-01–J-05、K-02、K-03），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0046| 2. **证据互斥扫描表**：按任务 2 六组逐场景：场景描述 / 预期 / 实际路径与陈述原文 / 判定。六档各一例、unknown 异日变体、现金六子集、INTERVAL_JOINT 双未知组、语义矛盾跨组须单独成行。
0047| 3. **回归抽查**：AA-01..AA-08、repro-r6 迁移 27 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
0048| 4. **新发现**：H-01、H-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或同 finding 内证据互相矛盾、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0049| 5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0050| 6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0051| 
0052| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX6_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
````

## evidence/review/astra_prompt_round8.md
SHA-256: 09170bcfa0820379fff3ce165e248556f379f1f52d898ad39c9e230c57e97d3f
Bytes: 20936
Lines: 54

````text
0001| # P048 ActionAudit — T013 Round 8 定向复审请求
0002| 
0003| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0004| 
0005| ## 背景
0006| 
0007| - 被审 commit：`2b3cb6d`（分支 p048-r8；fix-7 两 commit 已合并：`eca485c` fix7-1 公式可证性、`5184b0f` fix7-2 影响范围收窄）。审查轮次收敛：R1 P0×7 → R5（P0=0/P1×3，残余收敛为证据证明精度）→ R6（新发现 J-01–J-05，P0=0、P1×4）→ R7（7 条裁定 FIXED 4 / PARTIALLY_FIXED 3：J-04、K-02、K-03；新发现 H-01–H-08 全 CONFIRMED，P0=0、P1×6、P2×1、P3×1）→ fix-7 已修复 H-01–H-08，断言改写为零（既有 429 项单测原样通过，repro-r7 16 项原样转绿并迁入 tests/unit/，另新增 17 项 fix7 回归，合计 462 项）。
0008| - 必读：`05_code_review/REVIEW_REPORT_R7.md`（R7 裁定、H-01–H-08 明细与期望、§7 修复优先级）、`05_code_review/FIX7_REPORT.md`（fix-7 逐条修复说明、回归迁移映射、断言改写为零的声明、5 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-7 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R7 报告各 H 项期望与 `05_code_review/astra_final_round7.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round7.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
0009| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。
0010| - fix-7 通则（本轮审查主线）：**公式可证性与影响范围按最小作用域**——①公式层：币种冲突阻止一切跨币种算术、被否定理论不得以有效事件呈现、未知按分量传播不整组未知；②范围层：不完整限定按组别自身完整性触发、样本完整性只由相关行类型决定、存在性措辞只断言真正未决的维度。fix-7 具体机制（请以代码为准逐项核对，不要把 FIX7_REPORT 自述当证据）：① 逐类别完整性——四类（cash_dividend / capital_gain_distribution / return_of_capital / unknown_cash_distribution）分别建模，被删行可追加类别 C 当且仅当日期作用域与类型作用域同时成立，类别完整 = 无可追加被删行且该类可用行无缺金额；DistributionCheck 新增 cashCapGainDroppedUnknown / rocDroppedUnknown / amountsDroppedUnknown / ordinaryComputable；② 币种门禁——逐组 subtractionComparable（现金+资本利得可用行已定义币种 ≤1 种），provenNegativeDates = INCLUDES ∧ 现金+资本利得完整 ∧ 可相减 ∧ 推导为负，币种冲突时 interpretations 整体置空（distributionAmount 可选）、ordinaryAmount 占位 0 且呈现改述 not computable (conflicting currencies)；③ INTERVAL_JOINT 逐组三重门禁——provenNegative 组、现金+资本利得不完整组、不可相减组呈现 D=unknown, multiplier=unknown，内部可比但区间币种冲突时保留数值 D、乘数 unknown，真实零组保留 D=0，解释句仅在联合比较实际可算时使用 multiplied together and compared once，否则改述组合方式并逐项点名原因；④ 一致性不可验证句按现金+资本利得完整性触发、逐类点名未知总额；⑤ 限定收窄——ACTION_RECORD usable-only 以本组 amountsDroppedUnknown 触发、RETURN_OF_CAPITAL 以 rocDroppedUnknown、假设文本以 cashCapGainDroppedUnknown，missingEvidence 删除 any cash distribution amount beyond the usable records 子句，DROPPED_ACTION 改述为区间级断言；⑥ 异日 unknown 变体——RECORD_EXISTENCE_UNKNOWN observed 按 unknownOffDateOnly 分支，only 集合限定改为实际集合（dropped row(s) with unresolved symbol attribution，日期名单只列 offDateSymbolUnknownRows），symbol 不可靠行窗口措辞改述日历事实；⑦ 中位数样本——droppedWindowEvidence 统一两处 SPLIT.DROPPED_ROWS，按 entry.role 拆分，certain 落窗价格删行才断言 window medians were computed from incomplete input，may-fall 价格行改述 may rest on incomplete input，行动删行只陈述 corporate-action 输入不完整；⑧ certain 分支 attributionUnknown 句补 droppedIdentities，他日句式按行数单复数。
0011| - 证据证明精度总原则：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。公式值（派生金额、乘数、合计）与身份断言、组别归属、存在性措辞同等受约束：公式的每个输入分量必须可证，任一分量未知或不可比时公式结果不得以确定数值呈现；未知只传播到真正依赖该分量的派生值，可证分量照常呈现。
0012| 
0013| ## 任务 1：逐条裁定（11 条）
0014| 
0015| 对 H-01–H-08 与 R7 的 3 条 PARTIALLY_FIXED（J-04、K-02、K-03）逐条给出：
0016| 
0017| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0018| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX7_REPORT 的自述）；
0019| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0020| 
0021| 裁定口径（沿用 R5/R6/R7）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 G 项；同一公式可证性 / 影响范围 / 证据证明精度契约仍有直接反例的判 PARTIALLY_FIXED。H 条与 J/K 条同根对应（H-04↔J-04/K-02、H-05↔K-02、H-01/H-02/H-03/H-06↔K-03）：请对每条分别裁定——H 条按其具体触发场景判定，J/K 条按其契约全域判定（契约在本轮新构造场景下是否仍有反例）。
0022| 
0023| 特别注意 FIX7_REPORT §4「断言改写为零」声明与 §5 的 5 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致、公式可证性）：① H-01 interpretations 整体置空（强于仅门禁乘数）——判断置空后消费方（MULTIPLIER_MATCH、累计链、假设文本、DROPPED_ACTION 等）是否全部按 undefined 安全处理，是否存在把 undefined 当 0 继续计算或呈现的路径，原始分类金额照常数值呈现是否与币种冲突措辞自洽（同币种内呈现 vs 跨币种合计）；② H-04 异日变体断言事件日存在性已证伪（observed/假设文本称 no split record for the event date，档位仍 unknown）——判断该断言在「可靠日期已证明全部被删行非事件日候选、可用文件无事件日记录」下是否真可证，是否存在可用文件含事件日记录但被删/不可用、或日期可靠性边缘（ragged、对齐不可证）使证伪不成立却仍断言的路径，档位与结论上限是否仍保守；③ DROPPED_ACTION 改区间级断言——判断区间级措辞是否在单日区间、联合区间、完整组 finding 内均不暗示本组金额未知，触发条件与结论降级是否不变；④ e2e 证据噪声未入提交；⑤ Codex 沙箱 oracle EPERM（环境问题，协调员本机六命令全绿）。另核查 §4：用 git diff 独立比对 fix7 两 commit（eca485c、5184b0f）是否真的未改写任何既有断言（tests/unit 下既有文件除迁移外无断言变更，fix7-regressions 的 expect 行零删除），repro-r7 迁移 16 项是否为逐字迁移（与 R7 证据文件逐字节一致）。若偏离或声明不实引入了新的证据过强、公式不可证呈现或错误结论方向，计入新发现。
0024| 
0025| ## 任务 2：公式可证性矩阵（本轮重点）
0026| 
0027| 系统构造场景，检查每类公式证据的可证性约束是否完整继承主计算的全部约束维度。每个场景写明：输入构造（关键行）、按规格/契约的预期呈现（数值 / unknown / 不呈现 + 措辞）、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文与被违反的约束）。至少覆盖以下七组，每组至少一例、关键组须含正反例：
0028| 
0029| 1. **币种冲突：负值矛盾 / 乘数 / D 合计 / interpretations 全部不得跨币种呈现**（H-01 深化）：① R7 触发原样（USD 现金 2 + EUR 资本利得 3 + 联合区间 USD 现金 4）——不生成 FIELD_SEMANTICS_CONTRADICTION、不呈现 derivedOrdinary=-1、INTERVAL_JOINT 无数值乘数、interpretations 无跨币种 D 合计、原始分类金额保留且币种标注在位；② 单日（非联合）币种冲突——ACTION_RECORD observed、假设文本、资本利得 verdict 证据、累计乘数链均不得呈现跨币种派生值；③ 同组同币种、跨组异币种的联合区间——组内可相减时 D 数值保留是否合法、区间乘数是否仍 unknown、解释句是否逐项点名币种冲突；④ 币种缺失/未声明（空币种）与已定义币种并存——subtractionComparable 的 ≤1 种已定义币种口径是否把「未声明」误当「同币种可比」，构造空币种行 + EUR 行使相减不可证的反例或证明其可证；⑤ 币种冲突 × 金额不完整并存——两重不可证原因是否分别点名、不互相掩盖；⑥ 同币种负值对照（真实矛盾）——矛盾证据照常生成、数值自述正确，证明门禁未过度抑制。
0030| 2. **被否定理论（FIELD_SEMANTICS_CONTRADICTION）在 INTERVAL_JOINT 与逐组证据中不得以有效事件呈现**（H-02 深化）：① R7 触发原样（03-10 现金 2、03-11 资本利得 3，联合区间）——矛盾组 D=unknown, multiplier=unknown，解释句不称其乘数 multiplied together and compared once，原因点名理论被否定并点名 ex-date；② 真实零组（现金=资本利得）——D=0 保留为已证事实，与被否定组的 unknown 可辨；③ 双组均被否定 / 一组被否定一组完整正值——逐组呈现各归其组，联合比较不可算说明在位；④ 被否定组在单日区间（无 INTERVAL_JOINT）——逐组证据（ACTION_RECORD、假设文本、MULTIPLIER_MATCH）是否同样不以有效乘数呈现，ordinaryAmount 占位 0 是否在任何呈现路径漏出为确定值；⑤ 被否定 × 币种冲突 / 金额不完整叠加——三重门禁的点名是否完整、不重复不遗漏；⑥ ORDINARY_ONLY 语义下同类输入——不生成 INCLUDES 专属矛盾、不误触发 theoryBroken 门禁。
0031| 3. **ROC / 现金 / 资本利得分量未知按分量传播、可证分量照常呈现**（H-06 深化）：① R7 触发原样（现金 2 + 资本利得 3 + 可靠 ROC 行被删）——矛盾证据照常生成、一致性不可验证句不出现、ROC 金额未知单独陈述；② 仅现金类别不完整（现金行被删、资本利得完整）——一致性句只点名现金总额未知，资本利得可证事实保留，不虚构资本利得未知；③ 仅资本利得类别不完整——对称核对；④ 类型不可靠被删行（可为任一类别）——四类均受影响是否正确、点名是否完整；⑤ 可用行缺金额（非被删行）——删行归因不误加、缺金额措辞保留、类别完整性判定正确；⑥ ROC 未知 × 联合区间——INTERVAL_JOINT 中 ROC 不完整组 D 数值保留是否合法（D 只依赖现金+资本利得）、乘数与解释是否自洽；⑦ unknown_cash_distribution 类别——该类别的完整性与呈现是否独立建模、不串扰现金/资本利得结论。
0032| 4. **逐类别完整性：某类别不完整不波及其他类别的限定措辞**（H-03/H-06 交叉）：① 本组现金不完整、ROC 完整——RETURN_OF_CAPITAL 限定不出现、ACTION_RECORD 限定出现；② 本组 ROC 不完整、现金完整——反之；③ 区间他组不完整、本组完整（R7 H-03 场景 A 联合完整组）——本组 finding 无 usable-only 限定、无本组金额未知句，区间级未知另行陈述且不暗示本组；④ 拆股删行（可靠拆股类型）——假设文本无金额限定、missingEvidence 无本组金额未知（R7 H-03 场景 B）；⑤ 日期作用域边缘：被删行日期可靠且为他日 / 日期不可靠 / symbol 不可靠但日期可靠——类别可追加判定是否逐情形正确（他日 certain 不波及本组、日期不可靠保守波及）；⑥ 类型作用域边缘：可靠类型恰为 C / 类型不可靠 / 类型可靠但为他类——可追加判定是否正确。
0033| 5. **影响范围：中位数样本完整性只由价格删行决定、usable-only 限定只由本组完整性触发、存在性措辞只断言真正未决的维度**（H-03/H-04/H-05 深化）：① 中位数——价格十条日线完整 + 行动行被删（R7 H-05 触发）：无 medians incomplete 断言，行动输入不完整单独陈述；certain 落窗价格删行对照：原句保留；may-fall 价格行（symbol/日期归属不明）：may rest on incomplete input 措辞、不确定断言；价格删行落在窗口外：不触发中位数断言；两处 SPLIT.DROPPED_ROWS（有记录检查与假设检查）措辞一致；② usable-only——本组完整而区间他处有删行时三处限定（ACTION_RECORD、RETURN_OF_CAPITAL、假设文本）均不出现；本组不完整时限定出现且引用本组被删行；③ 存在性——异日 unknown 变体（R7 H-04 触发 A/B）：observed 断言事件日无记录 + 仅 symbol 归属未决，hypothesis/explanation/missingEvidence 集合限定为 unresolved symbol attribution、日期名单只列 symbol 不可靠行、引用行同步收窄；异日变体 × 可靠 symbol 异日行并存（fix7 回归声称覆盖）：两条异日通道分开引用、不重复不遗漏；当日候选并存时回落标准 unknown 档且异日行单列；symbol 不可靠行窗口措辞为日历事实（has a date inside the judged window range）、双可靠行确定措辞保留；④ 行身份与单复数（H-07/H-08）：certain 分支 attributionUnknown 句带 droppedIdentities、他日多记录复数成句（主语/动词/record(s) 对应）、大小写连接约定保持。
0034| 6. **同 finding 内证据互斥扫描**（沿用 R7 方法，跨上述各组逐 finding 核对）：missingEvidence 声称「无法确定 X」时 supportingEvidence/counterEvidence 不得同时断言 X 的确定值或确定归属；missingEvidence 声称币种冲突阻止比较时不得同现跨币种数值派生；INTERVAL_JOINT 的 D/乘数呈现与同 finding 的 amounts unknown / 理论被否定 / 币种冲突措辞一致；DROPPED_ACTION 区间级断言与本组完整性措辞不互斥；limitations 句与 finding 级证据不得一处称文件不可用、另一处按可用文件陈述。至少构造两例交叉场景：① 币种冲突组 × INTERVAL_JOINT × FIELD_SEMANTICS_CONTRADICTION 三者同 finding；② ROC 不完整组 × 矛盾证据 × 一致性句；③ 完整组（联合区间）× DROPPED_ACTION × missingEvidence。
0035| 7. **结论状态与证据强度的保守性**：全轮场景汇总核对——证据只支持 INDETERMINATE 时不得 CONSISTENT/CONFIRMED（分配侧）、证据只支持 SUSPECTED 上限时不得 CONFIRMED（拆股无记录侧）；所有降级只降不升；fix-7 新增呈现（D=unknown、not computable 改述、逐类点名句、异日变体证伪句、may rest 措辞）是否在任何场景下被用于支撑更强的结论；H-06 恢复可证矛盾证据后结论状态是否仍保守（INDETERMINATE 不误升）；逐类别完整性四类 OR 与原 droppedAmountsUnknown 逐输入等价性——请构造或追踪验证是否存在类别判定使整体 amountsComplete 与 fix-7 前不一致的输入（如类型可靠但日期作用域边缘、可用行缺金额的类别归属）。
0036| 
0037| ## 任务 3：回归抽查
0038| 
0039| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
0040| 2. repro-r7 迁移集 16 项（`tests/unit/repro-r7-astra.test.ts` 10 项 + `tests/unit/repro-r7-coordinator.test.ts` 6 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX7_REPORT §4 判断「断言改写为零」是否属实（git diff 核对迁移逐字性与既有断言未动）；`tests/unit/fix7-regressions.test.ts` 17 项是否断言规格属性（单组跨币种无矛盾/无数值普通金额、真实零组 D=0、仅 ROC 删行联合 D 数值+负值可证、同币种负值对照、ROC 限定同日变体、may-fall 价格行中位数措辞、他日复数不确定行、异日变体含可靠 symbol 行并存等）。
0041| 3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-7 未触及对齐判定路径（以 git diff 核对 csv.ts 是否未动）。
0042| 4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-7 新增呈现（逐类点名句、D=unknown 逐项点名原因、异日变体日期名单、单复数成句）是否引入非确定性（如 Set 迭代序、类别遍历顺序、行号列表顺序、币种集合顺序）。
0043| 5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-7 的逐类别完整性与币种门禁对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内（逐组逐类别判定是否为常数级、是否存在被删行×组别的二次扫描）。
0044| 
0045| ## 输出格式
0046| 
0047| 1. **逐条裁定表**：11 条（H-01–H-08、J-04、K-02、K-03），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0048| 2. **公式可证性矩阵表**：按任务 2 七组逐场景：场景描述 / 预期呈现 / 实际路径与陈述原文 / 判定。币种冲突四呈现面、被否定理论联合呈现、ROC 分量传播、逐类别限定隔离、中位数样本三情形（行动删行/certain 价格删行/may-fall 价格行）、异日变体双触发须单独成行。
0049| 3. **回归抽查**：AA-01..AA-08、repro-r7 迁移 16 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
0050| 4. **新发现**：G-01、G-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或公式呈现跨越不可证分量、或同 finding 内证据互相矛盾、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0051| 5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0052| 6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0053| 
0054| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX7_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
````

## evidence/review/astra_prompt_round9.md
SHA-256: 18d07b5ec1ffc246508c7fc0943c11d9b05ef9c3a7da1772fb3c880c68909fae
Bytes: 27105
Lines: 66

````text
0001| # P048 ActionAudit — T013 Round 9 定向复审请求
0002| 
0003| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0004| 
0005| ## 背景
0006| 
0007| - 被审 commit：`cfb8296`（分支 p048-r9；fix-8 两 commit 已合并：`27794e4` fix8-1 统一计价基础、`c71886c` fix8-2 分量完整性与模板）。审查轮次收敛：R1 P0×7 → R5–R7 P0=0 → R8（11 条裁定 FIXED 10 / PARTIALLY_FIXED 1：K-03；新发现 G-01–G-07 全 CONFIRMED，P0×1、P1×4、P2×1、P3×1）→ fix-8 已修复 G-01–G-07，断言改写 1 处（repro-r4 单行场景覆盖动词 fall→falls，强度不变），repro-r8 18 项原样转绿并迁入 tests/unit/，另新增 33 项 fix8 回归，合计 513 项单测 + 18 项 e2e。
0008| - 必读：`05_code_review/REVIEW_REPORT_R8.md`（R8 裁定、G-01–G-07 明细与期望、§7 修复优先级）、`05_code_review/FIX8_REPORT.md`（fix-8 逐条修复说明、币种四情形契约、回归迁移映射、1 处断言改写声明、§5 六项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-8 裁定原文与合并记录）、`docs/DATA_DICTIONARY.md`「Currency basis contract (fix-8)」节、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R8 报告各 G 项期望与 `05_code_review/astra_final_round8.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round8.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
0009| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。
0010| - fix-8 通则（本轮审查主线）：**计价基础与公式分量完整性统一**——未声明币种 = 计价基础未证实（按四情形建模，全部未声明的共同基础假设须在数据字典明示）；公式分量缺失 = 分量未知传播；逐条审查同族生成点，不只修报告点名处。fix-8 具体机制（请以代码为准逐项核对，不要把 FIX8_REPORT 自述当证据）：① 币种四情形契约——参与者 = 进入公式的金额行（cashAmount 已定义者），缺席类别贡献中性零、非参与者；比较全域 = 区间金额行 + 价格行；全部未声明 → 共同未声明基础假设、确定性公式成立；部分未声明 → 基础未证实；已声明一致 → 基础已证；已声明冲突 → 基础未证实。② subtractionComparable 改按参与者全集判定（已声明币种 ≤1 且（无未声明参与者，或全域未声明）才可相减）；priceComparisonProven 要求全域未声明，或全部金额行与全部价格行已声明同一币种；computable 与 theoryBroken 改以 priceComparisonProven 为门；missingEvidence 点名未声明行身份（role:fileName:row，含价格行未声明情形）；已声明冲突时保留 Conflicting currencies 句并追加未声明行点名；内部可比组（EUR 现金 < EUR 资本利得 vs USD 价格）的负值矛盾仍可证，价格比较单独被门禁——相减可证性与价格比较可证性分开建模。③ 类别呈现按类别自身币种可比性——可比才呈现单一总额，不可比呈现分币种明细（如 cashDividend=USD 2 + EUR 3、未声明组标 undeclared），跨组不呈现合计；DistributionCheck 新增 categoryPresentations、ordinaryUncomputableReason、currencyBasisProven；ACTION_RECORD、RETURN_OF_CAPITAL（触发改任一 ROC 金额行 >0）、假设文本资本利得部分统一走呈现层；ordinary 不可算原因分三档（已声明冲突保留原文 not computable (conflicting currencies)、部分未声明点名行身份、缺金额）；INTERVAL_JOINT 逐组 D 保留内部可比组的数值 D、乘数按 priceComparisonProven 门禁；interpretations 的 distributionAmount 先按币种/价格基础门禁。④ 拆股窗口币种基础同族门禁——窗口价格行币种基础未证（已声明 >1，或已声明 ≥1 且有未声明行）时 checkSplitWindow 价格侧 supported 置 undefined、比值与期望收盘价不呈现、结论 INDETERMINATE，证据 SPLIT.CURRENCY_BASIS_UNPROVEN 点名行；无记录假设同理（SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN、结论 INDETERMINATE、不再发 split-like-jump code、假设文本不作 split-like 断言）；session 检查无币种字段，无同族面。⑤ 缺金额呈现——类别呈现对缺金额行改 unknown / unknown (usable subtotal X)（X 为可比时的可用小计或分币种明细），零/缺失/可用小计三者分开；ordinaryComputable 增加缺金额门（INCLUDES 查现金+资本利得、否则查现金），不可算原因首档 not computable (missing amount for <行身份>)；ACTION_RECORD 解释逐类别点名缺金额行；删行造成的不完整保留既有 usable records only 限定口径不变。⑥ distributionAmount 分量依赖门禁——computableKinds 按解释的真实分量依赖门禁：每种解释要求其依赖类别在全部区间事件中完整（无删行不确定性且无缺金额行）；INCLUDES 理论被否定时全部解释金额缺省；乘数保留全局 theoryBroken 门；ROC-only 不完整不作废 TOTAL 金额（ROC 非 D 分量），乘数仍缺省。⑦ 类型不可靠行传播至剥离公式——类型不可靠删行（!reliableActionType）按拆股侧同一作用域（symbol 未被排除、可靠日期须落入 (prev, ex]、日期不可靠按可能）传播：splitFactorUnknown 含可能拆股行，mDistribution 置 undefined，SPLIT_FACTOR_STRIPPED 呈现 observed=unknown 并点名可能拆股行、声明已知因子积不 provably 完整；missingEvidence 同步点名；可靠现金型删行不触发，可靠异日行不触发；累计观测链随 mDistribution 缺省断开。⑧ G-06 更正 FIX7_REPORT 两处口径（现金=资本利得时 ordinary=0、TOTAL D=cash，真 D=0 为纯 ROC 组），程序行为未动；G-07 分配侧六处删行模板 + 拆股侧 droppedWindowEvidence 按集合实际单复数成句；session 侧模板（N intraday row(s) ... were dropped）未改，记 FIX8_REPORT §5 偏离④供本轮裁量。
0011| - 证据证明精度总原则：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。公式值（派生金额、乘数、合计）与身份断言、组别归属、存在性措辞同等受约束：公式的每个输入分量必须可证，任一分量未知或不可比时公式结果不得以确定数值呈现；未知只传播到真正依赖该分量的派生值，可证分量照常呈现。计价基础是公式分量之一：金额与价格共享计价基础未被证明时，跨字段确定性算术（相减、乘数、类别合计、比值）不得呈现确定数值、不得支撑确定性结论。
0012| 
0013| ## 任务 1：逐条裁定（8 条）
0014| 
0015| 对 G-01–G-07 与 R8 的 1 条 PARTIALLY_FIXED（K-03）逐条给出：
0016| 
0017| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0018| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX8_REPORT 的自述）；
0019| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0020| 
0021| 裁定口径（沿用 R5–R8）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 F 项；同一计价基础 / 公式分量完整性 / 证据证明精度契约仍有直接反例的判 PARTIALLY_FIXED。G 条与 K-03 同根对应（G-01–G-05 均为 K-03 公式可证性契约的全域反例）：请对每条分别裁定——G 条按其具体触发场景判定，K-03 按其契约全域判定（契约在本轮新构造场景下是否仍有反例）。
0022| 
0023| 特别注意 FIX8_REPORT §4「断言改写 1 处」声明与 §5 的 6 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致、公式可证性、计价基础自洽）：① 全部未声明的共同基础假设（裁定字面「未声明 = 未证实」按四情形落实，全部未声明时确定性公式成立）——判断该假设在数据字典的明示是否充分、结论措辞（如输入完整类表述）是否自洽、是否存在误 CONSISTENT/CONFIRMED 路径（全未声明但价格与金额实际不同币种的不可证情形如何被假设覆盖、假设边界是否在结论中披露）；② 拆股窗口币种门禁同族扩展（只收紧结论）——判断门禁条件与分配侧契约是否一致（全域未声明窗口、部分未声明、已声明冲突三情形），结论与证据是否自洽，是否存在过度收紧或漏门禁（成交量侧、假设侧、累计链）；③ G-03 删行保留 usable-only 可用小计、缺金额改 unknown（两者同为分量未知但呈现分工不同）——判断分工是否证据自洽、是否存在删行小计被读作确定总额的路径、缺金额与删行叠加时点名是否完整；④ session 侧模板单数混用未改（N row(s) ... were dropped，N=1 时单复数混用，FIX8 §5 偏离④）——裁量该残余的严重度与是否须在本轮计入新发现（按 G-07 同族口径：引用完整、无计数错误者 P3），并核查 session 侧是否还有其他单复数或措辞同族面；⑤ e2e 证据噪声隔离（截图与 T012 日志不入提交）；⑥ Codex 沙箱 oracle EPERM（环境问题，协调员本机六命令全绿）。另核查 §4 与 §3：用 git diff 独立比对 fix8 两 commit（27794e4、c71886c）是否真的只改写了 1 处既有断言（repro-r4-coordinator.test.ts:177 fall→falls，强度不变），repro-r8 迁移 18 项是否为逐字迁移（与 R8 证据文件逐字节一致，vitest.repro-r8.config.ts 删除是否合理），fix8-regressions 33 项的 expect 行零删除。若偏离或声明不实引入了新的证据过强、公式不可证呈现、计价基础不自洽或错误结论方向，计入新发现。
0024| 
0025| ## 任务 2：计价基础四情形矩阵（本轮重点）
0026| 
0027| 系统构造场景，检查计价基础契约的四情形在每个公式呈现面上是否完整成立。每个场景写明：输入构造（关键行）、按规格/契约的预期呈现（数值 / unknown / 分币种明细 / 不呈现 + 措辞）、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文与被违反的约束）。四情形：全部未声明（共同基础假设）、部分未声明、全部已声明同币种、已声明冲突。每个情形须逐项检查七个呈现面：负值矛盾（FIELD_SEMANTICS_CONTRADICTION）、乘数（理论乘数与观测比较）、类别合计（分币种明细与单一总额的呈现条件）、interpretations（distributionAmount 与乘数）、拆股窗口中位数比值（含无记录假设侧）、内部可比组（EUR<EUR vs USD 价格）相减与价格比较分开门禁是否正确、missingEvidence 是否点名未声明行（含价格行未声明）。至少覆盖以下七组，每组至少一例、关键组须含正反例：
0028| 
0029| 1. **全部未声明（共同基础假设）**：① R8 协调员探针 C1/C4/C8 原样（全未声明价格与金额）——确定性公式成立、结论措辞与数据字典假设自洽；② 全未声明下负值矛盾（现金 2、资本利得 3）——矛盾可证是否合法、措辞是否披露共同基础假设；③ 全未声明下 CONSISTENT 与 CONFIRMED 两方向——结论是否成立、是否需在结论或限制中披露假设、是否存在误 CONSISTENT/CONFIRMED 路径（如价格行未声明但与金额实际不同币种时假设的覆盖边界）；④ 全未声明拆股窗口（价格行全无币种）——中位数比值与假设结论照常成立是否与分配侧口径一致；⑤ 全未声明 × 缺金额/删行叠加——计价基础假设与分量未知是否分别点名、不互相掩盖。
0030| 2. **部分未声明**：① R8 G-01 三变体原样（EUR 价格 + 空币种现金：负值矛盾变体、CONSISTENT 变体、CONFIRMED 变体）——三方向全部 INDETERMINATE、missingEvidence 点名未声明行；② 金额全声明、价格未声明（金额 EUR、价格空币种）——价格比较未证实、乘数与结论门禁、价格行点名；③ 价格声明、资本利得未声明而现金声明——相减不可证、ordinary 点名未声明行、类别呈现（现金单一总额保留、资本利得标 undeclared）；④ 未声明参与者为缺席类别（无资本利得行、现金 EUR、价格 EUR）——缺席类别中性零非参与者、基础已证、公式成立（正例对照，防过度收紧）；⑤ 部分未声明 × 联合区间多组——逐组基础判定与区间级 priceComparisonProven 是否一致、内部可比组 D 保留与乘数门禁是否分开；⑥ 部分未声明 × 拆股窗口（窗口内一价格行未声明、其余 EUR）——比值不呈现、SPLIT.CURRENCY_BASIS_UNPROVEN 点名、结论 INDETERMINATE；无记录假设同情形对照。
0031| 3. **全部已声明同币种**：① 同币种负值矛盾对照（现金 EUR 2、资本利得 EUR 3）——矛盾照常生成、数值自述正确，证明门禁未过度抑制；② 同币种 CONSISTENT/CONFIRMED 对照——结论成立；③ 同币种类别合计（现金 EUR 2 + EUR 3）——单一总额 5 合法呈现；④ 同币种拆股窗口——比值照常呈现；⑤ 同币种 × 缺金额/删行——计价基础已证但分量未知时呈现 unknown 而非数值、两重原因分别点名。
0032| 4. **已声明冲突**：① R8 G-02 触发原样（现金 USD 2 + EUR 3 + 资本利得 USD 1）——分币种明细 cashDividend=USD 2 + EUR 3、无跨组合计、ordinary not computable (conflicting currencies)、结论 INDETERMINATE；② ROC 混币（ROC USD 2 + EUR 3）——RETURN_OF_CAPITAL 分币种明细、observed 不呈现跨币种合计；③ 资本利得混币与 unknown 类别混币——同路径分币种明细；④ ORDINARY_ONLY 混币——ordinary 不呈现跨币种合计；⑤ 已声明冲突 × 未声明行并存（USD + EUR + 空币种三组）——Conflicting currencies 句保留且未声明行追加点名、分币种明细含 undeclared 组；⑥ 已声明冲突拆股窗口（Worker 路径下冲突价格行被 validate 以 CURRENCY_CONFLICT 删行传播——核查删行传播与窗口门禁的衔接，核心层直接构造冲突价格行的窗口行为）。
0033| 5. **内部可比组：相减可证性与价格比较可证性分开门禁**：① EUR 现金 2 < EUR 资本利得 3、USD 价格（协调员探针 C3）——负值矛盾可证、价格比较被门禁、乘数 unknown、结论 INDETERMINATE；② EUR 现金 4、EUR 资本利得 1、USD 价格且观测乘数恰命中 EUR 口径期望——不得 CONSISTENT（价格比较未证实）；③ 内部可比组 × 联合区间（组1 EUR 可比、组2 USD 可比、价格 USD）——逐组 D 保留、区间乘数门禁、解释句逐项点名；④ 内部可比组 × 类别呈现——组内类别单一总额合法、区间级类别合计不得跨组相加；⑤ 相减可比但类别自身不可比的边缘（现金混币而资本利得单一币种）——相减不可证、类别明细与 ordinary 点名是否一致。
0034| 6. **同 finding 内证据互斥扫描**（沿用 R7/R8 方法，跨上述各组逐 finding 核对）：missingEvidence 声称计价基础未证实时 supportingEvidence/counterEvidence 不得同时呈现跨基础确定数值；分币种明细与 Conflicting currencies 措辞一致；INTERVAL_JOINT 的 D/乘数呈现与同 finding 的基础未证实/分量未知措辞一致；类别 unknown 呈现与 ordinary 不可算点名一致；拆股窗口 CURRENCY_BASIS_UNPROVEN 与比值不呈现一致。至少构造两例交叉场景：① 部分未声明组 × INTERVAL_JOINT × FIELD_SEMANTICS_CONTRADICTION 三者同 finding；② 已声明冲突组 × 类别明细 × interpretations；③ 内部可比组（矛盾可证）× 价格比较门禁 × 结论。
0035| 7. **结论状态与证据强度的保守性**：全轮场景汇总核对——计价基础未证实时不得 CONSISTENT/CONFIRMED（分配侧）、窗口基础未证实时拆股结论不得超出 INDETERMINATE（无记录侧不得 SUSPECTED 以上）；所有降级只降不升；fix-8 新增呈现（分币种明细、unknown (usable subtotal X)、not computable 三档点名、SPLIT.CURRENCY_BASIS_UNPROVEN、SPLIT_FACTOR_STRIPPED observed=unknown）是否在任何场景下被用于支撑更强的结论；全部未声明假设成立时结论强度是否与假设披露匹配（假设未在结论层披露时 CONSISTENT 是否过强）；currencyBasisProven 与 priceComparisonProven 的判定全域是否与四情形契约逐情形等价（构造或追踪验证是否存在参与者判定边缘：缺席类别、零金额行、未知类别行、ROC 行是否参与价格比较基础判定、价格行集合的取法（区间端点行 vs 全部价格行））。
0036| 
0037| ## 任务 3：分量完整性抽查
0038| 
0039| 系统抽查公式分量完整性在 fix-8 后的全域表现。每个场景写明输入构造、预期呈现、代码实际路径、判定：
0040| 
0041| 1. **缺金额记录的 unknown 呈现与 ordinary 不可算点名**（G-03 深化）：① R8 G-03 触发原样（核心层现金缺金额 + 资本利得 3）——现金 unknown、资本利得 3 可证、ordinary 不可算点名缺金额行、无零代入；② 缺金额 × 可用小计（同类一行有金额一行缺金额）——unknown (usable subtotal X) 呈现、X 口径正确；③ 缺金额 × 混币（可用小计本身跨币种）——unknown 后附分币种明细、不呈现跨币种小计；④ 缺金额在 ROC 类别——ROC unknown 呈现、ordinary 不受影响（ROC 非 ordinary 分量）是否正确、RETURN_OF_CAPITAL 呈现与触发条件；⑤ 缺金额 × 删行叠加——两重未知分别点名、类别呈现不重复不遗漏；⑥ ORDINARY_ONLY 缺金额——ordinary 不可算点名现金行、interpretations 门禁。
0042| 2. **distributionAmount 按解释真实分量依赖门禁**（G-04 深化）：① R8 G-04 四场景原样（现金删行、未知类别删行、理论被否定、核心层缺金额）——乘数缺省且 distributionAmount 缺省；② ROC-only 不完整——TOTAL 金额保留（ROC 非 D 分量）、乘数缺省，依赖作用域正确（正例对照）；③ 仅资本利得不完整——依赖资本利得的解释（TOTAL 等）金额缺省、不依赖者（如 ORDINARY_ONLY 口径下）金额保留是否与真实依赖一致；④ 未知类别不完整——依赖 unknown 分量的解释（UNKNOWN_COUNTED 等）门禁、其余解释保留；⑤ 联合区间逐组不完整——interpretations 金额门禁按全部区间事件判定是否过度或不足（某组不完整时全区间金额缺省 vs 逐组呈现的自洽性）；⑥ 被否定理论 × interpretations——全部解释金额缺省、累计链断开、报告层 MATCH/MISMATCH 无零回落。
0043| 3. **类型不可靠行传播至剥离公式**（G-05 深化）：① R8 G-05 触发原样（已知 2:1 + mistyped 删行）——mDistribution 缺省、SPLIT_FACTOR_STRIPPED observed=unknown 并点名、missingEvidence 同步点名、累计链断开；② 可靠现金型删行并存——不误触发剥离未知、剥离乘数照常呈现（正例对照）；③ 可靠异日类型不可靠行（可靠日期在 (prev, ex] 之外）——不误触发；④ 日期不可靠的类型不可靠行——按可能触发、措辞区分确定与可能；⑤ symbol 不可靠的类型不可靠行——作用域判定与拆股侧同一口径（symbol 未被排除）；⑥ 类型不可靠行 × 无已知拆股（区间内无拆股记录）——剥离公式是否仍正确处理（无因子可剥离时不虚构未知或正确声明）；⑦ 类型不可靠行 × 多拆股因子积——已知因子积不 provably 完整的声明在位、mObserved 保留。
0044| 4. **session 侧模板单数混用残余裁量**（FIX8 §5 偏离④）：核查 session-audit.ts / evidence.ts 中 N row(s) ... were dropped 模板在 N=1 时的单复数混用，裁量严重度（P3 类：引用完整、无计数错误）与是否计入新发现；扫描 session 侧其他删行/计数模板的同族面（主语/动词单复数、record(s) 混用）；核查分配侧六处 + 拆股侧修复后的模板在单数/复数/零三情形下是否全部成句正确（G-07 原始触发 + 边缘：0 行时不生成该句、2 行以上复数成句）。
0045| 5. **同 finding 内证据互斥扫描**（分量面）：类别 unknown 呈现与 ordinary 数值不得同现；distributionAmount 缺省与乘数数值不得同现（依赖不一致时）；SPLIT_FACTOR_STRIPPED unknown 与 mDistribution 数值不得同现；missingEvidence 点名缺金额行与类别呈现的 unknown 归因一致；至少构造两例交叉场景：① 缺金额组 × INTERVAL_JOINT × interpretations；② 类型不可靠行 × 剥离呈现 × 累计链。
0046| 6. **结论保守性**（分量面）：分量未知时结论不误升；ROC-only 不完整保留 TOTAL 金额时结论仍 INDETERMINATE（乘数缺省）是否自洽；缺金额 unknown 呈现不被用于支撑 CONSISTENT/CONFIRMED；类型不可靠行使剥离未知时结论方向正确。
0047| 
0048| ## 任务 4：回归抽查
0049| 
0050| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
0051| 2. repro-r8 迁移集 18 项（`tests/unit/repro-r8-astra.test.ts` 10 项 + `tests/unit/repro-r8-coordinator.test.ts` 8 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX8_REPORT §3/§4 判断迁移逐字性与「断言改写 1 处」是否属实（git diff 核对两迁移文件与 R8 证据文件逐字节一致、既有断言除 repro-r4:177 外未动、fix8-regressions expect 行零删除）；`tests/unit/fix8-regressions.test.ts` 33 项是否断言规格属性（部分未声明三方向+行点名、全未声明对照、四类别混币明细、价格未声明、EUR 组 vs USD 价格、拆股窗口币种、G-03 四变体、G-04 四场景+ROC 依赖对照、G-05 三情形、G-07 单复数、G-06 对照等）。
0052| 3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-8 未触及对齐判定路径（以 git diff 核对 csv.ts 是否未动）。
0053| 4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-8 新增呈现（分币种明细的币种排序、未声明行点名列表顺序、categoryPresentations 结构、unknown (usable subtotal X) 数值格式、CURRENCY_BASIS_UNPROVEN 行点名顺序）是否引入非确定性（如 Map/Set 迭代序、币种集合顺序、行号列表顺序）。
0054| 5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-8 的币种基础判定、类别呈现与分量依赖门禁对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内（逐组逐类别判定是否为常数级、是否存在被删行×组别或币种集合的二次扫描）。
0055| 
0056| ## 输出格式
0057| 
0058| 1. **逐条裁定表**：8 条（G-01–G-07、K-03），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0059| 2. **计价基础四情形矩阵表**：按任务 2 七组逐场景：场景描述 / 预期呈现 / 实际路径与陈述原文 / 判定。四情形（全部未声明/部分未声明/全部已声明同币种/已声明冲突）× 七呈现面（负值矛盾/乘数/类别合计/interpretations/拆股窗口比值/内部可比组分开门禁/missingEvidence 点名）须单独成行覆盖。
0060| 3. **分量完整性抽查表**：按任务 3 六组逐场景：场景描述 / 预期呈现 / 实际路径与陈述原文 / 判定。缺金额 unknown、ROC-only 依赖对照、类型不可靠行三情形（触发/可靠现金不触发/可靠异日不触发）、session 模板裁量须单独成行。
0061| 4. **回归抽查**：AA-01..AA-08、repro-r8 迁移 18 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
0062| 5. **新发现**：F-01、F-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或公式呈现跨越不可证分量（含计价基础未证实）、或同 finding 内证据互相矛盾、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0063| 6. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0064| 7. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0065| 
0066| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX8_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
````

## evidence/review/astra_repro_pack_round6.zip
SHA-256: 07e3f8196c97d1031b2da355fed8f0e07f99d2909c2fb1b467bcbe8c3190c9bd
Bytes: 30967
Binary file: original bytes are in source-release.zip at this path; SHA-256 above is the hash reference.

