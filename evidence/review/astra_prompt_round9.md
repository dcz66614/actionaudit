# P048 ActionAudit — T013 Round 9 定向复审请求

这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。

## 背景

- 被审 commit：`cfb8296`（分支 p048-r9；fix-8 两 commit 已合并：`27794e4` fix8-1 统一计价基础、`c71886c` fix8-2 分量完整性与模板）。审查轮次收敛：R1 P0×7 → R5–R7 P0=0 → R8（11 条裁定 FIXED 10 / PARTIALLY_FIXED 1：K-03；新发现 G-01–G-07 全 CONFIRMED，P0×1、P1×4、P2×1、P3×1）→ fix-8 已修复 G-01–G-07，断言改写 1 处（repro-r4 单行场景覆盖动词 fall→falls，强度不变），repro-r8 18 项原样转绿并迁入 tests/unit/，另新增 33 项 fix8 回归，合计 513 项单测 + 18 项 e2e。
- 必读：`05_code_review/REVIEW_REPORT_R8.md`（R8 裁定、G-01–G-07 明细与期望、§7 修复优先级）、`05_code_review/FIX8_REPORT.md`（fix-8 逐条修复说明、币种四情形契约、回归迁移映射、1 处断言改写声明、§5 六项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-8 裁定原文与合并记录）、`docs/DATA_DICTIONARY.md`「Currency basis contract (fix-8)」节、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R8 报告各 G 项期望与 `05_code_review/astra_final_round8.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round8.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
- 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。
- fix-8 通则（本轮审查主线）：**计价基础与公式分量完整性统一**——未声明币种 = 计价基础未证实（按四情形建模，全部未声明的共同基础假设须在数据字典明示）；公式分量缺失 = 分量未知传播；逐条审查同族生成点，不只修报告点名处。fix-8 具体机制（请以代码为准逐项核对，不要把 FIX8_REPORT 自述当证据）：① 币种四情形契约——参与者 = 进入公式的金额行（cashAmount 已定义者），缺席类别贡献中性零、非参与者；比较全域 = 区间金额行 + 价格行；全部未声明 → 共同未声明基础假设、确定性公式成立；部分未声明 → 基础未证实；已声明一致 → 基础已证；已声明冲突 → 基础未证实。② subtractionComparable 改按参与者全集判定（已声明币种 ≤1 且（无未声明参与者，或全域未声明）才可相减）；priceComparisonProven 要求全域未声明，或全部金额行与全部价格行已声明同一币种；computable 与 theoryBroken 改以 priceComparisonProven 为门；missingEvidence 点名未声明行身份（role:fileName:row，含价格行未声明情形）；已声明冲突时保留 Conflicting currencies 句并追加未声明行点名；内部可比组（EUR 现金 < EUR 资本利得 vs USD 价格）的负值矛盾仍可证，价格比较单独被门禁——相减可证性与价格比较可证性分开建模。③ 类别呈现按类别自身币种可比性——可比才呈现单一总额，不可比呈现分币种明细（如 cashDividend=USD 2 + EUR 3、未声明组标 undeclared），跨组不呈现合计；DistributionCheck 新增 categoryPresentations、ordinaryUncomputableReason、currencyBasisProven；ACTION_RECORD、RETURN_OF_CAPITAL（触发改任一 ROC 金额行 >0）、假设文本资本利得部分统一走呈现层；ordinary 不可算原因分三档（已声明冲突保留原文 not computable (conflicting currencies)、部分未声明点名行身份、缺金额）；INTERVAL_JOINT 逐组 D 保留内部可比组的数值 D、乘数按 priceComparisonProven 门禁；interpretations 的 distributionAmount 先按币种/价格基础门禁。④ 拆股窗口币种基础同族门禁——窗口价格行币种基础未证（已声明 >1，或已声明 ≥1 且有未声明行）时 checkSplitWindow 价格侧 supported 置 undefined、比值与期望收盘价不呈现、结论 INDETERMINATE，证据 SPLIT.CURRENCY_BASIS_UNPROVEN 点名行；无记录假设同理（SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN、结论 INDETERMINATE、不再发 split-like-jump code、假设文本不作 split-like 断言）；session 检查无币种字段，无同族面。⑤ 缺金额呈现——类别呈现对缺金额行改 unknown / unknown (usable subtotal X)（X 为可比时的可用小计或分币种明细），零/缺失/可用小计三者分开；ordinaryComputable 增加缺金额门（INCLUDES 查现金+资本利得、否则查现金），不可算原因首档 not computable (missing amount for <行身份>)；ACTION_RECORD 解释逐类别点名缺金额行；删行造成的不完整保留既有 usable records only 限定口径不变。⑥ distributionAmount 分量依赖门禁——computableKinds 按解释的真实分量依赖门禁：每种解释要求其依赖类别在全部区间事件中完整（无删行不确定性且无缺金额行）；INCLUDES 理论被否定时全部解释金额缺省；乘数保留全局 theoryBroken 门；ROC-only 不完整不作废 TOTAL 金额（ROC 非 D 分量），乘数仍缺省。⑦ 类型不可靠行传播至剥离公式——类型不可靠删行（!reliableActionType）按拆股侧同一作用域（symbol 未被排除、可靠日期须落入 (prev, ex]、日期不可靠按可能）传播：splitFactorUnknown 含可能拆股行，mDistribution 置 undefined，SPLIT_FACTOR_STRIPPED 呈现 observed=unknown 并点名可能拆股行、声明已知因子积不 provably 完整；missingEvidence 同步点名；可靠现金型删行不触发，可靠异日行不触发；累计观测链随 mDistribution 缺省断开。⑧ G-06 更正 FIX7_REPORT 两处口径（现金=资本利得时 ordinary=0、TOTAL D=cash，真 D=0 为纯 ROC 组），程序行为未动；G-07 分配侧六处删行模板 + 拆股侧 droppedWindowEvidence 按集合实际单复数成句；session 侧模板（N intraday row(s) ... were dropped）未改，记 FIX8_REPORT §5 偏离④供本轮裁量。
- 证据证明精度总原则：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。公式值（派生金额、乘数、合计）与身份断言、组别归属、存在性措辞同等受约束：公式的每个输入分量必须可证，任一分量未知或不可比时公式结果不得以确定数值呈现；未知只传播到真正依赖该分量的派生值，可证分量照常呈现。计价基础是公式分量之一：金额与价格共享计价基础未被证明时，跨字段确定性算术（相减、乘数、类别合计、比值）不得呈现确定数值、不得支撑确定性结论。

## 任务 1：逐条裁定（8 条）

对 G-01–G-07 与 R8 的 1 条 PARTIALLY_FIXED（K-03）逐条给出：

- 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
- 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX8_REPORT 的自述）；
- 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。

裁定口径（沿用 R5–R8）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 F 项；同一计价基础 / 公式分量完整性 / 证据证明精度契约仍有直接反例的判 PARTIALLY_FIXED。G 条与 K-03 同根对应（G-01–G-05 均为 K-03 公式可证性契约的全域反例）：请对每条分别裁定——G 条按其具体触发场景判定，K-03 按其契约全域判定（契约在本轮新构造场景下是否仍有反例）。

特别注意 FIX8_REPORT §4「断言改写 1 处」声明与 §5 的 6 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致、公式可证性、计价基础自洽）：① 全部未声明的共同基础假设（裁定字面「未声明 = 未证实」按四情形落实，全部未声明时确定性公式成立）——判断该假设在数据字典的明示是否充分、结论措辞（如输入完整类表述）是否自洽、是否存在误 CONSISTENT/CONFIRMED 路径（全未声明但价格与金额实际不同币种的不可证情形如何被假设覆盖、假设边界是否在结论中披露）；② 拆股窗口币种门禁同族扩展（只收紧结论）——判断门禁条件与分配侧契约是否一致（全域未声明窗口、部分未声明、已声明冲突三情形），结论与证据是否自洽，是否存在过度收紧或漏门禁（成交量侧、假设侧、累计链）；③ G-03 删行保留 usable-only 可用小计、缺金额改 unknown（两者同为分量未知但呈现分工不同）——判断分工是否证据自洽、是否存在删行小计被读作确定总额的路径、缺金额与删行叠加时点名是否完整；④ session 侧模板单数混用未改（N row(s) ... were dropped，N=1 时单复数混用，FIX8 §5 偏离④）——裁量该残余的严重度与是否须在本轮计入新发现（按 G-07 同族口径：引用完整、无计数错误者 P3），并核查 session 侧是否还有其他单复数或措辞同族面；⑤ e2e 证据噪声隔离（截图与 T012 日志不入提交）；⑥ Codex 沙箱 oracle EPERM（环境问题，协调员本机六命令全绿）。另核查 §4 与 §3：用 git diff 独立比对 fix8 两 commit（27794e4、c71886c）是否真的只改写了 1 处既有断言（repro-r4-coordinator.test.ts:177 fall→falls，强度不变），repro-r8 迁移 18 项是否为逐字迁移（与 R8 证据文件逐字节一致，vitest.repro-r8.config.ts 删除是否合理），fix8-regressions 33 项的 expect 行零删除。若偏离或声明不实引入了新的证据过强、公式不可证呈现、计价基础不自洽或错误结论方向，计入新发现。

## 任务 2：计价基础四情形矩阵（本轮重点）

系统构造场景，检查计价基础契约的四情形在每个公式呈现面上是否完整成立。每个场景写明：输入构造（关键行）、按规格/契约的预期呈现（数值 / unknown / 分币种明细 / 不呈现 + 措辞）、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文与被违反的约束）。四情形：全部未声明（共同基础假设）、部分未声明、全部已声明同币种、已声明冲突。每个情形须逐项检查七个呈现面：负值矛盾（FIELD_SEMANTICS_CONTRADICTION）、乘数（理论乘数与观测比较）、类别合计（分币种明细与单一总额的呈现条件）、interpretations（distributionAmount 与乘数）、拆股窗口中位数比值（含无记录假设侧）、内部可比组（EUR<EUR vs USD 价格）相减与价格比较分开门禁是否正确、missingEvidence 是否点名未声明行（含价格行未声明）。至少覆盖以下七组，每组至少一例、关键组须含正反例：

1. **全部未声明（共同基础假设）**：① R8 协调员探针 C1/C4/C8 原样（全未声明价格与金额）——确定性公式成立、结论措辞与数据字典假设自洽；② 全未声明下负值矛盾（现金 2、资本利得 3）——矛盾可证是否合法、措辞是否披露共同基础假设；③ 全未声明下 CONSISTENT 与 CONFIRMED 两方向——结论是否成立、是否需在结论或限制中披露假设、是否存在误 CONSISTENT/CONFIRMED 路径（如价格行未声明但与金额实际不同币种时假设的覆盖边界）；④ 全未声明拆股窗口（价格行全无币种）——中位数比值与假设结论照常成立是否与分配侧口径一致；⑤ 全未声明 × 缺金额/删行叠加——计价基础假设与分量未知是否分别点名、不互相掩盖。
2. **部分未声明**：① R8 G-01 三变体原样（EUR 价格 + 空币种现金：负值矛盾变体、CONSISTENT 变体、CONFIRMED 变体）——三方向全部 INDETERMINATE、missingEvidence 点名未声明行；② 金额全声明、价格未声明（金额 EUR、价格空币种）——价格比较未证实、乘数与结论门禁、价格行点名；③ 价格声明、资本利得未声明而现金声明——相减不可证、ordinary 点名未声明行、类别呈现（现金单一总额保留、资本利得标 undeclared）；④ 未声明参与者为缺席类别（无资本利得行、现金 EUR、价格 EUR）——缺席类别中性零非参与者、基础已证、公式成立（正例对照，防过度收紧）；⑤ 部分未声明 × 联合区间多组——逐组基础判定与区间级 priceComparisonProven 是否一致、内部可比组 D 保留与乘数门禁是否分开；⑥ 部分未声明 × 拆股窗口（窗口内一价格行未声明、其余 EUR）——比值不呈现、SPLIT.CURRENCY_BASIS_UNPROVEN 点名、结论 INDETERMINATE；无记录假设同情形对照。
3. **全部已声明同币种**：① 同币种负值矛盾对照（现金 EUR 2、资本利得 EUR 3）——矛盾照常生成、数值自述正确，证明门禁未过度抑制；② 同币种 CONSISTENT/CONFIRMED 对照——结论成立；③ 同币种类别合计（现金 EUR 2 + EUR 3）——单一总额 5 合法呈现；④ 同币种拆股窗口——比值照常呈现；⑤ 同币种 × 缺金额/删行——计价基础已证但分量未知时呈现 unknown 而非数值、两重原因分别点名。
4. **已声明冲突**：① R8 G-02 触发原样（现金 USD 2 + EUR 3 + 资本利得 USD 1）——分币种明细 cashDividend=USD 2 + EUR 3、无跨组合计、ordinary not computable (conflicting currencies)、结论 INDETERMINATE；② ROC 混币（ROC USD 2 + EUR 3）——RETURN_OF_CAPITAL 分币种明细、observed 不呈现跨币种合计；③ 资本利得混币与 unknown 类别混币——同路径分币种明细；④ ORDINARY_ONLY 混币——ordinary 不呈现跨币种合计；⑤ 已声明冲突 × 未声明行并存（USD + EUR + 空币种三组）——Conflicting currencies 句保留且未声明行追加点名、分币种明细含 undeclared 组；⑥ 已声明冲突拆股窗口（Worker 路径下冲突价格行被 validate 以 CURRENCY_CONFLICT 删行传播——核查删行传播与窗口门禁的衔接，核心层直接构造冲突价格行的窗口行为）。
5. **内部可比组：相减可证性与价格比较可证性分开门禁**：① EUR 现金 2 < EUR 资本利得 3、USD 价格（协调员探针 C3）——负值矛盾可证、价格比较被门禁、乘数 unknown、结论 INDETERMINATE；② EUR 现金 4、EUR 资本利得 1、USD 价格且观测乘数恰命中 EUR 口径期望——不得 CONSISTENT（价格比较未证实）；③ 内部可比组 × 联合区间（组1 EUR 可比、组2 USD 可比、价格 USD）——逐组 D 保留、区间乘数门禁、解释句逐项点名；④ 内部可比组 × 类别呈现——组内类别单一总额合法、区间级类别合计不得跨组相加；⑤ 相减可比但类别自身不可比的边缘（现金混币而资本利得单一币种）——相减不可证、类别明细与 ordinary 点名是否一致。
6. **同 finding 内证据互斥扫描**（沿用 R7/R8 方法，跨上述各组逐 finding 核对）：missingEvidence 声称计价基础未证实时 supportingEvidence/counterEvidence 不得同时呈现跨基础确定数值；分币种明细与 Conflicting currencies 措辞一致；INTERVAL_JOINT 的 D/乘数呈现与同 finding 的基础未证实/分量未知措辞一致；类别 unknown 呈现与 ordinary 不可算点名一致；拆股窗口 CURRENCY_BASIS_UNPROVEN 与比值不呈现一致。至少构造两例交叉场景：① 部分未声明组 × INTERVAL_JOINT × FIELD_SEMANTICS_CONTRADICTION 三者同 finding；② 已声明冲突组 × 类别明细 × interpretations；③ 内部可比组（矛盾可证）× 价格比较门禁 × 结论。
7. **结论状态与证据强度的保守性**：全轮场景汇总核对——计价基础未证实时不得 CONSISTENT/CONFIRMED（分配侧）、窗口基础未证实时拆股结论不得超出 INDETERMINATE（无记录侧不得 SUSPECTED 以上）；所有降级只降不升；fix-8 新增呈现（分币种明细、unknown (usable subtotal X)、not computable 三档点名、SPLIT.CURRENCY_BASIS_UNPROVEN、SPLIT_FACTOR_STRIPPED observed=unknown）是否在任何场景下被用于支撑更强的结论；全部未声明假设成立时结论强度是否与假设披露匹配（假设未在结论层披露时 CONSISTENT 是否过强）；currencyBasisProven 与 priceComparisonProven 的判定全域是否与四情形契约逐情形等价（构造或追踪验证是否存在参与者判定边缘：缺席类别、零金额行、未知类别行、ROC 行是否参与价格比较基础判定、价格行集合的取法（区间端点行 vs 全部价格行））。

## 任务 3：分量完整性抽查

系统抽查公式分量完整性在 fix-8 后的全域表现。每个场景写明输入构造、预期呈现、代码实际路径、判定：

1. **缺金额记录的 unknown 呈现与 ordinary 不可算点名**（G-03 深化）：① R8 G-03 触发原样（核心层现金缺金额 + 资本利得 3）——现金 unknown、资本利得 3 可证、ordinary 不可算点名缺金额行、无零代入；② 缺金额 × 可用小计（同类一行有金额一行缺金额）——unknown (usable subtotal X) 呈现、X 口径正确；③ 缺金额 × 混币（可用小计本身跨币种）——unknown 后附分币种明细、不呈现跨币种小计；④ 缺金额在 ROC 类别——ROC unknown 呈现、ordinary 不受影响（ROC 非 ordinary 分量）是否正确、RETURN_OF_CAPITAL 呈现与触发条件；⑤ 缺金额 × 删行叠加——两重未知分别点名、类别呈现不重复不遗漏；⑥ ORDINARY_ONLY 缺金额——ordinary 不可算点名现金行、interpretations 门禁。
2. **distributionAmount 按解释真实分量依赖门禁**（G-04 深化）：① R8 G-04 四场景原样（现金删行、未知类别删行、理论被否定、核心层缺金额）——乘数缺省且 distributionAmount 缺省；② ROC-only 不完整——TOTAL 金额保留（ROC 非 D 分量）、乘数缺省，依赖作用域正确（正例对照）；③ 仅资本利得不完整——依赖资本利得的解释（TOTAL 等）金额缺省、不依赖者（如 ORDINARY_ONLY 口径下）金额保留是否与真实依赖一致；④ 未知类别不完整——依赖 unknown 分量的解释（UNKNOWN_COUNTED 等）门禁、其余解释保留；⑤ 联合区间逐组不完整——interpretations 金额门禁按全部区间事件判定是否过度或不足（某组不完整时全区间金额缺省 vs 逐组呈现的自洽性）；⑥ 被否定理论 × interpretations——全部解释金额缺省、累计链断开、报告层 MATCH/MISMATCH 无零回落。
3. **类型不可靠行传播至剥离公式**（G-05 深化）：① R8 G-05 触发原样（已知 2:1 + mistyped 删行）——mDistribution 缺省、SPLIT_FACTOR_STRIPPED observed=unknown 并点名、missingEvidence 同步点名、累计链断开；② 可靠现金型删行并存——不误触发剥离未知、剥离乘数照常呈现（正例对照）；③ 可靠异日类型不可靠行（可靠日期在 (prev, ex] 之外）——不误触发；④ 日期不可靠的类型不可靠行——按可能触发、措辞区分确定与可能；⑤ symbol 不可靠的类型不可靠行——作用域判定与拆股侧同一口径（symbol 未被排除）；⑥ 类型不可靠行 × 无已知拆股（区间内无拆股记录）——剥离公式是否仍正确处理（无因子可剥离时不虚构未知或正确声明）；⑦ 类型不可靠行 × 多拆股因子积——已知因子积不 provably 完整的声明在位、mObserved 保留。
4. **session 侧模板单数混用残余裁量**（FIX8 §5 偏离④）：核查 session-audit.ts / evidence.ts 中 N row(s) ... were dropped 模板在 N=1 时的单复数混用，裁量严重度（P3 类：引用完整、无计数错误）与是否计入新发现；扫描 session 侧其他删行/计数模板的同族面（主语/动词单复数、record(s) 混用）；核查分配侧六处 + 拆股侧修复后的模板在单数/复数/零三情形下是否全部成句正确（G-07 原始触发 + 边缘：0 行时不生成该句、2 行以上复数成句）。
5. **同 finding 内证据互斥扫描**（分量面）：类别 unknown 呈现与 ordinary 数值不得同现；distributionAmount 缺省与乘数数值不得同现（依赖不一致时）；SPLIT_FACTOR_STRIPPED unknown 与 mDistribution 数值不得同现；missingEvidence 点名缺金额行与类别呈现的 unknown 归因一致；至少构造两例交叉场景：① 缺金额组 × INTERVAL_JOINT × interpretations；② 类型不可靠行 × 剥离呈现 × 累计链。
6. **结论保守性**（分量面）：分量未知时结论不误升；ROC-only 不完整保留 TOTAL 金额时结论仍 INDETERMINATE（乘数缺省）是否自洽；缺金额 unknown 呈现不被用于支撑 CONSISTENT/CONFIRMED；类型不可靠行使剥离未知时结论方向正确。

## 任务 4：回归抽查

1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
2. repro-r8 迁移集 18 项（`tests/unit/repro-r8-astra.test.ts` 10 项 + `tests/unit/repro-r8-coordinator.test.ts` 8 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX8_REPORT §3/§4 判断迁移逐字性与「断言改写 1 处」是否属实（git diff 核对两迁移文件与 R8 证据文件逐字节一致、既有断言除 repro-r4:177 外未动、fix8-regressions expect 行零删除）；`tests/unit/fix8-regressions.test.ts` 33 项是否断言规格属性（部分未声明三方向+行点名、全未声明对照、四类别混币明细、价格未声明、EUR 组 vs USD 价格、拆股窗口币种、G-03 四变体、G-04 四场景+ROC 依赖对照、G-05 三情形、G-07 单复数、G-06 对照等）。
3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-8 未触及对齐判定路径（以 git diff 核对 csv.ts 是否未动）。
4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-8 新增呈现（分币种明细的币种排序、未声明行点名列表顺序、categoryPresentations 结构、unknown (usable subtotal X) 数值格式、CURRENCY_BASIS_UNPROVEN 行点名顺序）是否引入非确定性（如 Map/Set 迭代序、币种集合顺序、行号列表顺序）。
5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-8 的币种基础判定、类别呈现与分量依赖门禁对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内（逐组逐类别判定是否为常数级、是否存在被删行×组别或币种集合的二次扫描）。

## 输出格式

1. **逐条裁定表**：8 条（G-01–G-07、K-03），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
2. **计价基础四情形矩阵表**：按任务 2 七组逐场景：场景描述 / 预期呈现 / 实际路径与陈述原文 / 判定。四情形（全部未声明/部分未声明/全部已声明同币种/已声明冲突）× 七呈现面（负值矛盾/乘数/类别合计/interpretations/拆股窗口比值/内部可比组分开门禁/missingEvidence 点名）须单独成行覆盖。
3. **分量完整性抽查表**：按任务 3 六组逐场景：场景描述 / 预期呈现 / 实际路径与陈述原文 / 判定。缺金额 unknown、ROC-only 依赖对照、类型不可靠行三情形（触发/可靠现金不触发/可靠异日不触发）、session 模板裁量须单独成行。
4. **回归抽查**：AA-01..AA-08、repro-r8 迁移 18 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
5. **新发现**：F-01、F-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或公式呈现跨越不可证分量（含计价基础未证实）、或同 finding 内证据互相矛盾、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
6. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
7. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。

请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX8_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
