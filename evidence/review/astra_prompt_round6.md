# P048 ActionAudit — T013 Round 6 定向复审请求

这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。

## 背景

- 被审 commit：`0e2e141`（分支 p048-r6）。审查轮次收敛：R1 P0×7 → R2 → R3 → R4（P0×1，K-01 对齐可证性）→ R5（8 FIXED / 4 PARTIAL：K-02、K-03、K-05、K-07；新发现 L-01–L-05 全 CONFIRMED，P0=0、P1×3、P2×1、P3×1，残余已由错误结论收敛为证据证明精度）→ fix-5 已修复 L-01–L-05（commit `25aedb0` fix5-1：L-01 存在性/窗口集合分离、L-02 现金身份三分类、L-03 逐行文件身份、L-05 not-provided 档；`edbb020` fix5-2：L-04 rowCount 封顶披露 + repro-r5 迁移 + FIX5_REPORT）。
- 必读：`05_code_review/REVIEW_REPORT_R5.md`（R5 裁定、L-01–L-05 明细与期望、§7 修复优先级）、`05_code_review/FIX5_REPORT.md`（fix-5 逐条修复说明、回归迁移映射、断言改写理由、6 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-5 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R5 报告各 L 项期望与 `05_code_review/astra_final_round5.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round5.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
- 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。fix-5 新增/收紧五条证据证明精度契约：① **存在性集合与窗口集合分离**（L-01）——拆股假设「当日被删记录」档要求被删拆股行归属 certain（可靠 symbol + 可靠日期）+ 可靠拆股类型 + exDate 恰为事件日；窗口内异日被删拆股单列证据（「窗口内存在日期为 X 的被删拆股记录，与本跳变关系未知」），不得冒充当日记录；异日行不强制 unknown 档（其可靠日期已排除当日存在性，仅剩它时为 absent + 异日单列证据，与归属不明行并存时为 unknown + 异日单列证据）。② **现金身份三分类**（L-02）——certainCashDropped（可靠现金类型 + certain 归属 + exDate == 本组 exDate，唯一可证明当日现金身份者）/ possibleCashDropped（类型可靠但 symbol/日期归属不可靠，或 certain 归属但 exDate 为联合区间内他日）/ unknownTypeDropped；合成组解释与 missingEvidence 按三类分别陈述；无 certain 时入 unknown 档；金额未知（amountsUnknown）与结论 INDETERMINATE 不变。③ **逐行文件身份**（L-03）——覆盖措辞与 CODE observed 文本逐行携带 `role:fileName:row` 身份（droppedRowIdentity），跨文件同物理行号时正文可唯一对应结构化 RowRef；适用面含 droppedCoverageText 确定/可能两组、split/distribution/session 的 observed 文本、validation 锚点文本。④ **rowCount 封顶披露**（L-04）——countEncountered 全量已遇计数；仅 TOO_MANY_ROWS 拒绝把 dataRowCount 封顶为 limit+1 且消息注明 counting stopped、limitations 明示真实计数可能更高；非限额整文件拒绝（MULTI_LAYER_HEADER、表头 tokenizer 错误、表头结构错误）报完整已遇计数，对账式恒成立。⑤ **not-provided 档**（L-05）——存在性六档：usable / dropped / unavailable / absent / unknown / not-provided；可选文件未提供（AuditInput.notProvidedFiles）与「文件可用但无记录」（absent）、「已提供但不可用」（unavailable）三者区分措辞；limitations 单列未提供行。
- 证据证明精度总原则（本轮审查主线）：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。

## 任务 1：逐条裁定（9 条）

对 L-01–L-05 与 R5 的 4 条 PARTIALLY_FIXED（K-02、K-03、K-05、K-07）逐条给出：

- 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
- 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX5_REPORT 的自述）；
- 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。

裁定口径（沿用 R5）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 J 项；同一证据证明精度 / 记录存在性 / 计数契约仍有直接反例的判 PARTIALLY_FIXED。注意 L 条与 K 条同根对应（L-01/L-05↔K-02、L-02↔K-03、L-03↔K-05、L-04↔K-07）：请对每对分别裁定——L 条按其具体触发场景判定，K 条按其契约全域判定（K 条契约在本轮新构造场景下是否仍有反例）。

特别注意 FIX5_REPORT §4 断言改写与 §5 的 6 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致、计数对账）：① L-04 实现路线——非限额拒绝不封顶报全量、封顶仅 TOO_MANY_ROWS 并披露（裁定字面为「凡封顶须披露」，实现为「非限额路径无封顶可披露」），判断该路线是否满足裁定的证明目的（计数不静默截断、对账式成立、字典与代码一致），并核查表头 tokenizer 错误的吞并行计数路径是否确实不封顶；② L-01 异日行不强制 unknown（仅剩异日行 → absent + 异日单列证据）——判断 absent 档的确定无记录陈述在此情形下是否仍可证（异日行的可靠日期是否足以排除当日存在性，是否存在异日行日期可靠但 symbol 归属不可靠等中间情形使 absent 陈述过强）；③ L-02 联合区间他日 certain 行按 possible 处理——判断该行对本组日期的 possible 措辞是否准确（其可靠日期证明它不属于本组日期，措辞是否暗示了它可能属于本组日期）、他日组自身判定是否不受影响；④ L-05 intraday 未提供由 limitations 承载、actions 未提供时分配侧由 limitations + 拆股假设 not-provided 档承载——判断承载是否完整（分配检查在 actions 未提供时确实不生成、session 检查在 intraday 未提供时确实不生成、limitations 三角色措辞齐全）；⑤ e2e 证据噪声未入提交；⑥ validate.test.ts 250k 用例负载超时噪声已干净重跑。另核查 §4 断言改写 5 处（L-04 期望 10005→10004 表头计数算术纠正、K-05/K-02/Q14 行身份措辞、K-04 封顶句改述）是否为等价收紧或改强，有无断言被弱化。若偏离或改写引入了新的证据过强或错误结论方向，计入新发现。

## 任务 2：证据证明精度抽查（本轮重点）

构造场景验证证据陈述不超过输入可证明事实。每个场景写明：输入构造（关键行）、按规格/契约的预期措辞与档位、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文）。至少覆盖以下六组，每组至少一例、关键组须含正反例：

1. **存在性六档**：usable / dropped / unavailable / absent / unknown / not-provided 各构造一例，逐例核对 hypothesis、counterEvidence、missingEvidence 措辞与 RowRef 引用——仅 absent 档出现「No corporate action record declares a split at this date」与「…is missing」确定无记录陈述；dropped 档引用被删行身份与 code、missingEvidence 改述为缺可用比例；unknown 档明示存在性不可判定；unavailable 档注明拒绝 code；not-provided 档明示未提供文件、无法核实；usable 档走有记录路径。六例的结论方向（SUSPECTED 上限等）逐例核对。另查：六档判定在多候选行混合（当日 certain 被删 + 归属不明行、unavailable 与 dropped 并存等）时的档位选择是否保守且措辞不遗漏任何一类候选。
2. **窗口内异日被删拆股**（L-01 深化）：① 窗口内异日 certain 拆股行（R5 触发原样：ex_date 2026-03-09、跳变日 2026-03-10）——断言不冒充当日记录（无「declares a split at this date」）、异日单列证据引用其行身份与日期、档位为 absent 且 absent 陈述可证；② 窗口外异日拆股行——不进入窗口证据、不影响档位与结论；③ 窗口内异日行 + 归属不明行并存——档位 unknown 且异日单列证据仍在；④ 窗口内异日行 + 当日 certain 被删拆股并存——档位 dropped、当日行证明当日存在性、异日行不混入当日陈述；⑤ 异日行日期可靠但 symbol 不可靠（或类型可靠但日期仅窗口级可靠）——档位与措辞是否仍不过强；⑥ 异日行位于窗口边界（窗口首日/末日）与相邻锚点截断后的窗口边缘。
3. **现金身份三分类**（L-02 深化）：① certain 归属现金被删（可靠类型 + certain + exDate == 本组）——保留「Every cash distribution record for <exDate> was dropped」身份陈述、引用正确；② 归属不可靠现金行（日期不可靠变体 R5 A/B 原样 + symbol 不可靠变体）——入 unknown 档、无当日现金身份断言、possible 措辞限定归属；③ 联合区间他日 certain 现金行——对本组按 possible 陈述、措辞不暗示其属于本组日期、他日组自身身份判定正确；④ certain + possible + unknownType 三类同现——三类分别陈述、引用按类分组或措辞限定、金额未知与 INDETERMINATE 保持；⑤ 可用现金记录存在 + possible 现金被删行并存——金额标注与身份陈述是否仍不过强（usable 记录证明的身份范围与 possible 行的限定是否分开）。
4. **跨文件同行号逐行身份**（L-03 深化）：① prices 与 actions 各一行物理行号相同（如同为 6）且分属确定/可能两组（R5 触发原样）——正文两组行身份可辨、与结构化 RowRef 一一对应；② 同文件内确定/可能混合——行身份格式一致；③ distribution 与 session 的覆盖/observed 措辞在跨文件同行号时同样可辨；④ validation 锚点文本与 CODE observed 文本的行身份格式与 RowRef.file 一致；⑤ 三文件（prices/actions/intraday）同行号叠加情形。另查：行身份字符串在导出（JSON/HTML/CSV）中是否完整保留、CSV 公式防护是否受影响。
5. **rowCount 三情形对账**（L-04 深化）：① 正常文件——rowCount = parsed + dropped（空行除外口径）；② 限额封顶披露——TOO_MANY_ROWS 时 dataRowCount = limit+1、拒绝消息注明 counting stopped、limitations 明示真实计数可能更高、manifest 与字典 §277 表述一致；③ 表头拒绝全量计数——MULTI_LAYER_HEADER 叠加超限（R5 触发原样：10,005 条数据记录报完整已遇数而非 10,001）、表头 tokenizer 错误叠加超限、表头引号吞并行计数；④ 预 tokenize 拒绝（FILE_TOO_LARGE / INVALID_UTF8 / EMPTY_FILE）已遇为 0 的口径不变；⑤ TOO_MANY_SYMBOLS 等验证段限额与 rowCount 的关系。逐情形写出对账式并核对成立。
6. **结论方向保守性**：全轮场景汇总核对——所有降级只降不升（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED，不存在任何输入不完整情形使结论升级或维持不应有的 CONFIRMED/CONSISTENT）；无任何证据陈述强于输入事实（逐条列出本轮检查过的陈述类型：存在性档位句、身份句、覆盖句、计数句、limitations 句）；特别查：fix-5 新增的异日单列证据、possible 现金句、not-provided 句是否在任何场景下被用于支撑更强的结论或与同 finding 其他证据确定性不一致。

## 任务 3：回归抽查

1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
2. repro-r5 迁移集 23 项（`tests/unit/repro-r5-astra.test.ts` 6 项 + `tests/unit/repro-r5-coordinator.test.ts` 17 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX5_REPORT §4 改写表判断改写是否为等价收紧或改强，有无断言被弱化；`tests/unit/fix5-regressions.test.ts` 14 项是否断言规格属性（异日四分支、symbol 变体与联合区间、distribution/session 身份、表头错误叠加超限与封顶披露、not-provided 三态对照）。
3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-5 未触及对齐判定路径。
4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-5 新增证据文本（异日单列、possible 句、行身份）是否引入非确定性（如 Set 迭代序、行号列表顺序）。
5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-5 的全量已遇计数（去掉封顶与提前 break）对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内（计数为线性扫描、25 MiB 上限内）。

## 输出格式

1. **逐条裁定表**：9 条（L-01–L-05、K-02、K-03、K-05、K-07），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
2. **证据证明精度抽查表**：按任务 2 六组逐场景：场景描述 / 预期 / 实际路径与陈述原文 / 判定。六档各一例与异日、现金三分类、跨文件行号、rowCount 三情形须单独成行。
3. **回归抽查**：AA-01..AA-08、repro-r5 迁移 23 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
4. **新发现**：J-01、J-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。

请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX5_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
