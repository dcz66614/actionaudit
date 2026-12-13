## 05_code_review/astra_final_round8.md (part 2/2)
SHA-256: 47c41aca95454f4881479ec70d761630c630f6b843476b3780616beb905b0d6b
Bytes: 48451
Lines: 898
Part: 2/2, lines 448-898

````text
0448| | 异日日期名单 | S:873–875 | 去重后排序 |
0449| | 他日分组 | D:376–385 | 明确按日期排序 |
0450| | 理论否定日期 | D:505–508、1114、1213–1216 | 基于确定的组别顺序 |
0451| | 行身份列表 | D:387–388、1128–1147 | 相同输入按确定迭代顺序生成 |
0452| 
0453| **正确，未发现 fix-7 新呈现引入非确定性。**
0454| 
0455| ### 3.5 性能门禁证明力
0456| 
0457| 检查了 `tests/privacy/perf.spec.ts` 和 `scripts/gen-perf-data.mjs`。
0458| 
0459| | 项目 | 代码证据 | 结论 |
0460| |---|---|---|
0461| | 50k daily | perf.spec.ts:99–112 | manifest 精确要求 50000 行，限额 5000ms |
0462| | 250k intraday | perf.spec.ts:114–128 | manifest 精确要求 prices 2500、intraday 250000，限额 8000ms |
0463| | 植入异常 | gen-perf-data.mjs:38–51；perf.spec.ts:70–73、124 | 250k 组植入价格 100→50，要求可见 SPLIT finding |
0464| | 50k 异常 | gen-perf-data.mjs:27–35 | 均一价格样本，没有植入异常，因此该组没有要求 SPLIT finding |
0465| | 三次尝试 | perf.spec.ts:84–96 | 保存每次原始耗时、负载和 min，按最小值判限 |
0466| | 防止仅运行价格文件 | perf.spec.ts:49–70 | 等待各输入完成映射，计时后再验证各 role 行数 |
0467| 
0468| **原有 R-25 门禁未退化。** 250k 的异常断言使用可见 SPLIT 类别，并没有精确锁定植入日期和比例。当前场景只有一个刻意植入的拆股样式跳变，具有实际证明力。
0469| 
0470| 但需要明确，此门禁没有覆盖大量分配行动和删行。
0471| 
0472| D:1199–1206 对每个 group 调用 `buildCheck`。D:460–476 在每次调用中再次遍历 cluster 全部组，并针对每组重新过滤删行。设同一区间有 \(g\) 个组、\(d\) 个相关删行，则这里的最坏扫描量包含：
0473| 
0474| \[
0475| O(g^2d)
0476| \]
0477| 
0478| 此外，D:1107–1110 为每条可确定删行调用 `groups.some`，本身也存在组别与删行的乘积扫描。
0479| 
0480| 四种类别数量是常数，但参与分类的行集合不是常数。fix7 之前已经存在嵌套组别分类，当前实现没有消除该复杂度。既有性能门禁没有行动文件，无法证明这部分性能。
0481| 
0482| 本轮没有重新执行浏览器性能测试，也没有测得违反冻结时限的实际样本。故此处记录为**已确认的复杂度与覆盖限制**，不另报实际性能超限。FIX7 提交保留的日志也不足以独立重建协调员当次三次原始 attempts。
0483| 
0484| ---
0485| 
0486| ## 4. 新发现
0487| 
0488| ### G-01 · P0 · 未声明币种参与确定性公式及结论
0489| 
0490| **位置**
0491| 
0492| - `src/io/csv.ts:797、814`
0493| - D:479–486、500、505–508、521–525、576–583、316–367
0494| - E:258–281
0495| 
0496| **触发条件**
0497| 
0498| 价格使用 EUR，其他配置采用上述完整声明。
0499| 
0500| ```csv
0501| symbol,date,open,high,low,close,adj_close,volume,currency
0502| X,2026-03-09,100,100,100,100,98,1,EUR
0503| X,2026-03-13,100,100,100,100,100,1,EUR
0504| ```
0505| 
0506| 分别执行三组行动数据。
0507| 
0508| ```csv
0509| X,2026-03-10,cash_dividend,2,,,
0510| X,2026-03-10,capital_gain_distribution,3,,,EUR
0511| ```
0512| 
0513| ```csv
0514| X,2026-03-10,cash_dividend,2,,,
0515| X,2026-03-10,capital_gain_distribution,1,,,EUR
0516| ```
0517| 
0518| ```csv
0519| X,2026-03-10,cash_dividend,4,,,
0520| X,2026-03-10,capital_gain_distribution,1,,,EUR
0521| ```
0522| 
0523| **期望行为**
0524| 
0525| 根据 §6.3、§6.5、§7.4 和计划 §0 的公式可证性要求，未声明金额的币种如果没有明确继承依据，就不能证明它与 EUR 金额、EUR 价格共享计价基础。
0526| 
0527| **本地行为测试**
0528| 
0529| 通过 `handleAuditRequest` 导入以上数据，读取 DISTRIBUTION finding。
0530| 
0531| | 输入 | 实际输出 |
0532| |---|---|
0533| | 空币种 2，EUR 3 | `cashDividend=2, capitalGain=3, derivedOrdinary=-1` |
0534| | 空币种 2，EUR 1 | `CONSISTENT`，`total-distribution expectation 0.98` |
0535| | 空币种 4，EUR 1 | `CONFIRMED_INCONSISTENCY`，`total-distribution expectation 0.96` |
0536| 
0537| 后两项还出现：
0538| 
0539| > The distribution inputs and semantics declarations are complete.
0540| 
0541| **根因**
0542| 
0543| `subtractionCurrencies` 和区间 `currencies` 都忽略 undefined。集合中只有 EUR 时，程序直接获得比较资格，没有证明未声明行也采用 EUR。
0544| 
0545| `docs/DATA_DICTIONARY.md:125、139` 表明 currency 是可选字段。可选不自动证明继承规则。当前源码及核查到的规格引用没有提供这种规则。
0546| 
0547| **严重度依据**
0548| 
0549| 本轮已实际得到正反两个方向的确定性结论，符合用户给出的 P0 定义。
0550| 
0551| **修复优先级：第一。** 建议先明确币种继承契约，区分全部未声明、部分未声明、明确一致及明确冲突。至少不能让部分未声明的金额在没有可证继承政策时直接进入确定性结论。
0552| 
0553| ---
0554| 
0555| ### G-02 · P1 · 分类金额在币种门禁之前已经跨币种相加
0556| 
0557| **位置**
0558| 
0559| D:145–149、414–417、462–463、479–500、510、693–697、804–814；E:278–280。
0560| 
0561| **触发条件**
0562| 
0563| ```csv
0564| X,2026-03-10,cash_dividend,2,,,USD
0565| X,2026-03-10,cash_dividend,3,,,EUR
0566| X,2026-03-10,capital_gain_distribution,1,,,USD
0567| ```
0568| 
0569| 同样将前两行替换为资本利得、ROC 或 unknown_cash_distribution，可触发对应类别问题。
0570| 
0571| **期望行为**
0572| 
0573| 根据 §6.3、§6.5、§7.4 和 K-03，原始金额可以按币种分别陈述，跨币种的类别总和不能呈现为单个确定数值。
0574| 
0575| **本地行为测试**
0576| 
0577| 通过 Worker 分别运行四类混币和 ORDINARY_ONLY 对照。
0578| 
0579| | 类别 | 实际错误输出 |
0580| |---|---|
0581| | cash_dividend | `cashDividend=5` |
0582| | capital_gain_distribution | `capitalGain=5` |
0583| | return_of_capital | `returnOfCapital=5`，另有 `DIST.RETURN_OF_CAPITAL observed=5` |
0584| | unknown_cash_distribution | `unknown=5` |
0585| | ORDINARY_ONLY 的 cash_dividend | `cashDividend=5, ordinary=5` |
0586| 
0587| 同一 finding 还会说明：
0588| 
0589| > Conflicting currencies (EUR, USD) prevent comparing amounts with prices.
0590| 
0591| 报告没有给出分类金额和币种之间的对应关系。即便原始 H-01 的两个不同行类型没有同类相加，输出的币种集合也不能证明哪个金额属于哪个币种。
0592| 
0593| **根因**
0594| 
0595| `amountOf` 先按 `actionType` 过滤，再直接 `sumDecimals`。D:479–486 的币种判断发生在聚合之后。ORDINARY_ONLY 还可经 D:510 绕过普通金额的可比性表达。
0596| 
0597| **修复建议**
0598| 
0599| 按类别和币种共同建模。只有该类别自身可比时，才生成单一类别总额。不可比时保留分币种原始数值和 RowRef，并禁止相关派生普通金额。
0600| 
0601| ---
0602| 
0603| ### G-03 · P1 · 核心层可用记录缺金额仍被零代入，形成相互矛盾的证据
0604| 
0605| **位置**
0606| 
0607| D:145–149、464–471、500、510–511、691–711、942–944、989–1006。
0608| 
0609| **触发条件**
0610| 
0611| 直接调用公开核心函数 `checkDistributionEvents`，提供同日两条 CorporateAction：
0612| 
0613| ```text
0614| cash_dividend             cashAmount = undefined
0615| capital_gain_distribution cashAmount = 3
0616| ```
0617| 
0618| 配置为 INCLUDES。
0619| 
0620| **期望行为**
0621| 
0622| 依据 §6.3、§7.4 和 K-03，现金总额未知，资本利得 3 可证，普通金额未知。不得把缺失现金当作零。
0623| 
0624| **本地行为测试**
0625| 
0626| 本轮直接运行核心 API 的结果：
0627| 
0628| ```text
0629| cashDividend=0, ordinary=-3, capitalGain=3,
0630| returnOfCapital=0, unknown=0
0631| ```
0632| 
0633| 同一对象的 `missingEvidence` 同时包含：
0634| 
0635| > A cash distribution record is missing its cash amount.
0636| 
0637| > Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash total is unknown because a usable record is missing its cash amount.
0638| 
0639| **根因**
0640| 
0641| D:148 对缺金额使用 `?? new Decimal(0)`。虽然类别完整性会识别缺失，D:510 的 `ordinaryComputable` 没有要求金额完整，D:698 的限定也只考虑被删行。
0642| 
0643| **可达性说明**
0644| 
0645| 正常 Worker 流程中，`validate.ts:133–136` 会首先把此类记录作为验证失败处理。因此本次明确确认的是核心 API 证据契约缺陷，尚未证明可经正常 CSV Worker 路径得到同一未限定的错误结论。
0646| 
0647| **修复建议**
0648| 
0649| 将可用行本身的金额缺失传递给分类金额和普通金额的呈现条件，单独区分零、缺失、可用行小计。
0650| 
0651| ---
0652| 
0653| ### G-04 · P1 · theoryBroken 阻止了乘数，却仍向核心消费方返回不可证的 distributionAmount
0654| 
0655| **位置**
0656| 
0657| D:43–44、158–168、188–203、576–580、1036–1042。
0658| 
0659| **触发条件**
0660| 
0661| 核心层使用两组现金可见记录：
0662| 
0663| ```text
0664| 2026-03-10 C4、G3，同日另有可靠 C 删行
0665| ```
0666| 
0667| 以及：
0668| 
0669| ```text
0670| 2026-03-10 C4、G3，同日另有可靠 U 删行
0671| ```
0672| 
0673| 另以 C2、G3 的已否定理论作对照。
0674| 
0675| **期望行为**
0676| 
0677| §6.3、§7.4、K-03 要求按公式真正使用的分量控制确定性金额。现金总额可能追加时，不能将当前可用小计作为完整 D。U 未知时，依赖 U 的 UNKNOWN_COUNTED 解释不能获得完整 D。
0678| 
0679| **本地行为测试**
0680| 
0681| 直接读取 `checkDistributionEvents(...).interpretations`。
0682| 
0683| | 输入 | ORDINARY_ONLY | TOTAL | DOUBLE_COUNT | UNKNOWN_COUNTED |
0684| |---|---:|---:|---:|---:|
0685| | C4、G3、C× | 1 | 4 | 7 | 4 |
0686| | C4、G3、U× | 1 | 4 | 7 | 4 |
0687| | C2、G3，理论已否定 | -1 | 2 | 5 | 2 |
0688| | 核心层 C 缺金额、G3 | -3 | 0 | 3 | 0 |
0689| 
0690| 上述场景所有理论乘数均缺省，累计理论链也正确断开。但 `distributionAmount` 是确定的 Decimal，既没有有效性标记，也没有“仅可用记录小计”限定。
0691| 
0692| **根因**
0693| 
0694| D:191 在 `theoryComputable` 判断之前无条件生成 `distributionAmount`。D:578–580 仅对明确币种冲突提供真正缺省的金额。
0695| 
0696| **影响范围**
0697| 
0698| 当前报告层 MATCH/MISMATCH 消费路径会检查乘数，因此上述错误金额没有全部泄漏至最终 JSON 报告。不过 `DistributionCheck` 的直接消费方能够读到不可证的确定值，属于核心公式证明力缺口。
0699| 
0700| **修复建议**
0701| 
0702| 分别定义每一种解释的金额依赖和语义有效性。完整性不满足时令 `distributionAmount` 缺省；如需保留诊断小计，应使用含义明确的独立字段。
0703| 
0704| ---
0705| 
0706| ### G-05 · P1 · 类型不可靠行动删行没有传播至拆股剥离公式
0707| 
0708| **位置**
0709| 
0710| D:544–572、720–735、1093–1097、1149–1163；S:247–259；E:263–265。
0711| 
0712| **触发条件**
0713| 
0714| ```csv
0715| X,2026-03-10,cash_dividend,2,,,USD
0716| X,2026-03-10,mistyped,1,,,USD
0717| X,2026-03-10,stock_split,,2,1,USD
0718| ```
0719| 
0720| 使用前述观测乘数为 0.98 的价格数据。
0721| 
0722| **期望行为**
0723| 
0724| 根据 §6.2、§6.3、§6.5、§7.4 及逐字段可靠性契约，不可靠的 action_type 可能是现金类，也可能是拆股类。只要可能还有被删拆股因子，就不能将已知 2:1 因子当作完整因子积。
0725| 
0726| **本地行为测试**
0727| 
0728| Worker 输出的假设文本包含：
0729| 
0730| > distribution multiplier after stripping the in-interval split factor 1.96
0731| 
0732| 并生成：
0733| 
0734| ```text
0735| DIST.SPLIT_FACTOR_STRIPPED
0736| observed = 1.96
0737| ```
0738| 
0739| 同一 finding 的 DROPPED_ACTION 已引用：
0740| 
0741| ```text
0742| UNKNOWN_ACTION_TYPE at actions:actions.csv:3
0743| ```
0744| 
0745| 该 finding 保持 INDETERMINATE，但是剥离乘数表现为确定数值。
0746| 
0747| **根因**
0748| 
0749| S:247–259 对类型不可靠行保守地认为它可能影响拆股窗口。分配侧 D:1093–1097 将其划入 `cashDropped`，而 `splitDropped` 只接纳可靠、已识别的拆股类型。
0750| 
0751| D:571 于是得到 `splitFactorUnknown=false`，已有拆股因子积被视为完整。
0752| 
0753| **修复建议**
0754| 
0755| 将类型不确定的行动行同时传递给所有可能依赖该类型的公式，确保两类作用域分别使用可靠日期和 symbol 判断。保留原始 `mObserved`，完整剥离结果应标未知。检查相应观测累计链是否需要同步断开。
0756| 
0757| ---
0758| 
0759| ### G-06 · P2 · FIX7_REPORT 对真实零组的定义与实际公式不符
0760| 
0761| **位置**
0762| 
0763| - `05_code_review/FIX7_REPORT.md:20`
0764| - D:158–168、500、742–744
0765| - F:92–104
0766| 
0767| **报告表述**
0768| 
0769| > 真实零组（现金=资本利得）保留 D=0。
0770| 
0771| **本地行为测试**
0772| 
0773| ```csv
0774| X,2026-03-10,cash_dividend,2,,,USD
0775| X,2026-03-10,capital_gain_distribution,2,,,USD
0776| X,2026-03-11,cash_dividend,3,,,USD
0777| ```
0778| 
0779| 实际：
0780| 
0781| ```text
0782| cashDividend=2, ordinary=0, capitalGain=2
0783| 2026-03-10: D=2, multiplier=0.98
0784| ```
0785| 
0786| 这符合 §6.3 的解释公式：
0787| 
0788| \[
0789| ordinary = cash-capitalGain
0790| \]
0791| 
0792| \[
0793| D_{\text{TOTAL}} = ordinary+capitalGain = cash
0794| \]
0795| 
0796| F:92–104 中真正的 D=0 来自只有 ROC 的 03-12 组。
0797| 
0798| **裁定**
0799| 
0800| 程序与测试正确，修复报告和本轮请求中沿用的示例口径错误。这个差异容易导致下一轮引入错误的零值断言。
0801| 
0802| **修复建议**
0803| 
0804| 修正文档，将 ordinary=0 与 TOTAL D=0 分列说明。无需改动当前正确的公式测试。
0805| 
0806| ---
0807| 
0808| ### G-07 · P3 · 修复后的他日子句外围仍混用单复数
0809| 
0810| **位置**
0811| 
0812| D:833–842、945–950。
0813| 
0814| **触发条件**
0815| 
0816| 只有一条确定现金删行，例如：
0817| 
0818| ```csv
0819| X,2026-03-10,cash_dividend,2,,,USD
0820| X,2026-03-10,cash_dividend,bad,,,USD
0821| ```
0822| 
0823| **本地行为测试**
0824| 
0825| 实际 `missingEvidence` 为：
0826| 
0827| > 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash amounts for 2026-03-10 are unknown.
0828| 
0829| `falls` 与 `were` 在同一主语下不一致。DROPPED_ACTION 也有同类表达。
0830| 
0831| **期望行为**
0832| 
0833| 依据 §7.4 的证据可读性要求，单数记录使用 `row … falls … was dropped`，复数记录使用 `rows … fall … were dropped`。
0834| 
0835| H-08 原始针对的其他日期记录子句已经修复，本项属于其外围的独立模板问题。
0836| 
0837| ---
0838| 
0839| ## 5. 已查无发现项
0840| 
0841| 以下路径本轮已经核实，后续可保留作为回归基线。
0842| 
0843| 1. **明确异币种的现金与资本利得相减。** 原始 H-01 反例已消除。
0844| 2. **明确币种冲突时 interpretations 的 undefined 消费。** MATCH、MISMATCH、资本利得 verdict 及理论累计链未发现缺省金额回落为零的路径。
0845| 3. **被否定理论在 INTERVAL_JOINT 中作为有效零事件。** 原反例已消除。
0846| 4. **同币种负值及双负值的有效证据。** 数值、所属日期、理论否定原因正确。
0847| 5. **仅 ROC 删行时恢复负值矛盾。** 事实恢复没有导致 INDETERMINATE 误升。
0848| 6. **可靠日期排除本组、日期不可靠保守扩大。** 四类现金覆盖符合最小作用域。
0849| 7. **ACTION_RECORD、ROC、假设文本三处 usable-only 限定。** 已按各自依赖范围隔离。
0850| 8. **异日 symbol 未决集合。** observed、hypothesis、explanation、missingEvidence 和引用范围在检查场景内一致。
0851| 9. **当日候选与异日候选并存。** 能回落标准 unknown。
0852| 10. **未提供、不可用、被删行动文件的区分。** 本轮没有发现直接互斥陈述。
0853| 11. **两处中位数输入证据。** 行动删行、certain 价格删行、may-fall 价格删行和完整窗口外对照均正确。
0854| 12. **H-07 和 H-08 原始子集身份与复数表达。**
0855| 13. **整体金额完整性旧、新逻辑等价性。**
0856| 14. **AA-01 至 AA-08、K-01、R7 迁移及既有断言完整性。**
0857| 15. **确定性排序、ID、manifest、JSON 键序及新增呈现。**
0858| 16. **原有性能门禁限额及 min-of-3 机制。** 不包含大量行动组和删行的性能证明。
0859| 
0860| ---
0861| 
0862| ## 6. 总评与修复优先级
0863| 
0864| | 严重度 | ID | 数量 |
0865| |---|---|---:|
0866| | P0 | G-01 | 1 |
0867| | P1 | G-02、G-03、G-04、G-05 | 4 |
0868| | P2 | G-06 | 1 |
0869| | P3 | G-07 | 1 |
0870| | **合计** | | **7** |
0871| 
0872| ### 建议 fix-8 分组
0873| 
0874| **第一优先级 — G-01、G-02，统一金额计价基础。**
0875| 
0876| 先确定空币种继承规则，再将可比性检查前移至各类别聚合阶段。避免分类合计、普通金额、理论 D 和最终结论使用不同的币种资格标准。
0877| 
0878| **第二优先级 — G-03、G-04，统一公式分量完整性。**
0879| 
0880| 覆盖 Worker 与核心 API。每个派生金额都应能区分完整值、可用行小计、未知值以及已被语义否定的解释。保留可证的独立分量。
0881| 
0882| **第三优先级 — G-05，补齐类型不可靠行的拆股因子传播。**
0883| 
0884| 统一拆股审计与分配审计对未知行动类型的可能性判断，并覆盖已知拆股和不确定拆股候选并存时的剥离结果与累计链。
0885| 
0886| **第四优先级 — G-06、G-07，纠正公式说明和外围模板。**
0887| 
0888| 保留现有真实零组测试，同时补充“普通金额为零、TOTAL D 非零”的明确对照。
0889| 
0890| 性能方面，建议保留现有 50k/250k 门禁，另外测量包含大量同区间 ex-date 与被删行动行的输入，并保存原始 attempts。当前没有证据证明该路径已违反时间限额。
0891| 
0892| ### 最终裁定
0893| 
0894| **NO-GO。**
0895| 
0896| fix-7 的 462 项单测全部通过，R7 原始缺陷修复有效，测试迁移及断言完整性也得到独立确认。当前阻止冻结的主要原因是金额可比性仍有确定性结论反例，以及辅助公式和核心返回值仍存在证据超出可证明范围的路径。
0897| 
0898| 按照 P0/P1 均为零方可冻结的标准，建议完成 fix-8 后再进行定向复审。
````

## LICENSE
SHA-256: 559f758f121fcbd518107075e6b81e746ccf412ebc811c1244bd409e4b9d671f
Bytes: 1081
Lines: 21

````text
0001| MIT License
0002| 
0003| Copyright (c) 2026 ActionAudit contributors
0004| 
0005| Permission is hereby granted, free of charge, to any person obtaining a copy
0006| of this software and associated documentation files (the "Software"), to deal
0007| in the Software without restriction, including without limitation the rights
0008| to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
0009| copies of the Software, and to permit persons to whom the Software is
0010| furnished to do so, subject to the following conditions:
0011| 
0012| The above copyright notice and this permission notice shall be included in all
0013| copies or substantial portions of the Software.
0014| 
0015| THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
0016| IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
0017| FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
0018| AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
0019| LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
0020| OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
0021| SOFTWARE.
````

## README.md
SHA-256: c694058cd460b9aecdf41fe14250efa8c25cda4391a375dbe43ac6bf942c6a7f
Bytes: 3924
Lines: 56

````text
0001| # ActionAudit
0002| 
0003| ActionAudit is a local-first workbench for auditing corporate actions and price adjustments in CSV files you supply. It explains the evidence for each finding and leaves the source data intact. It never repairs prices or fetches market data.
0004| 
0005| ## Run locally
0006| 
0007| Use Node.js 24.x.
0008| 
0009| ```sh
0010| npm ci
0011| npm run dev
0012| ```
0013| 
0014| To serve the production build locally, run `npm run build` followed by `npm run preview`.
0015| 
0016| ```sh
0017| npm run typecheck
0018| npm run test
0019| npm run build
0020| npm run verify:fixtures
0021| npm run verify:release
0022| ```
0023| 
0024| `verify:fixtures` uses Python 3 for the independent fixture calculations. `verify:release` works in the packaged checkout and in a clean extract of the source ZIP. To run the browser tests, install Chromium with `npx playwright install chromium`, build the app, and run `npm run test:e2e`. Installing dependencies and Chromium may require internet access. See the [environment record](evidence/environment/T001.md) for the workspace cache settings.
0025| 
0026| ## Audit your CSVs
0027| 
0028| 1. Import a daily prices and volume CSV. Add a corporate actions CSV and an intraday bars CSV if available. Confirm the column mappings and supply a symbol if needed. See the [CSV schemas](docs/DATA_DICTIONARY.md#csv-and-parsed-row-contracts).
0029| 2. Declare the price basis, volume basis, adjusted-close semantics, and whether the source Dividends field already includes capital gains. Use `UNKNOWN` for each basis you cannot establish. The audit uses your declarations when it evaluates the data.
0030| 3. Run the audit. Use the timeline and Evidence Inspector to see each finding's supporting evidence, counter-evidence, alternative explanations, missing evidence, and original CSV row references.
0031| 4. Export the JSON report, self-contained offline HTML report, or findings CSV.
0032| 
0033| The split audit checks price and volume together, with volume as weak corroboration. The distribution audit compares adjustment factors under ordinary-dividend and capital-gains-inclusive interpretations and checks for double counting. Session-aware aggregation compares regular-only and all-session intraday OHLCV against daily rows using the supplied session labels. The report includes a SHA-256 manifest of the original input bytes and serializes deterministically for identical report inputs, including the generation timestamp.
0034| 
0035| ## Four-state conclusions
0036| 
0037| | State | Meaning |
0038| | --- | --- |
0039| | `CONSISTENT` | The checks found no contradiction within the declared basis and scope. Data authenticity and completeness are outside this conclusion. |
0040| | `SUSPECTED_ANOMALY` | Heuristic evidence supports an anomaly and reasonable alternative explanations remain. |
0041| | `CONFIRMED_INCONSISTENCY` | A deterministic formula is violated under an explicit basis with sufficient input. |
0042| | `INDETERMINATE` | An essential basis, action record, session label, or data item is missing or insufficient for a reliable judgment. |
0043| 
0044| A check that depends on an `UNKNOWN` basis can never yield `CONSISTENT`. A price jump without an action record can reach at most `SUSPECTED_ANOMALY`, never `CONFIRMED_INCONSISTENCY`.
0045| 
0046| ## Limits
0047| 
0048| An audit accepts up to 20 symbols, 100,000 daily price rows, 10,000 corporate action rows, 250,000 intraday rows, and 25 MiB per file. The split check uses a five-trading-day median-window heuristic. Tolerances are heuristics. Data authenticity is outside the audit's scope. Findings do not constitute investment advice. See the [data dictionary and report limitations](docs/DATA_DICTIONARY.md#report-schema).
0049| 
0050| ## Privacy and offline use
0051| 
0052| Once set up, the audit runs entirely in the browser tab and its worker, with zero external requests and no telemetry. User data is never uploaded or persisted in localStorage or IndexedDB. The original files are never modified. You choose when to download a report.
0053| 
0054| ## License
0055| 
0056| ActionAudit is distributed under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for dependency licenses.
````

## THIRD_PARTY_NOTICES.md
SHA-256: c6d13e5e5948f519c717bb976d7dd0aa4844cd2d654dd643df458dcb0de39b42
Bytes: 6873
Lines: 149

````text
0001| # Third-party dependency licenses
0002| 
0003| All runtime dependencies are MIT-licensed. The full lock contains only MIT, Apache-2.0, BSD-3-Clause, ISC, and CC-BY-4.0. CC-BY-4.0 applies to development-only caniuse-lite data. The lock contains no GNU General Public License family licenses, including the Affero and Lesser variants.
0004| 
0005| The table includes one row for every non-root package entry in the lockfile. Full license texts are available with installed packages in `node_modules`.
0006| 
0007| | Package | Version | License | Scope |
0008| | --- | --- | --- | --- |
0009| | @babel/code-frame | 7.29.17 | MIT | dev |
0010| | @babel/compat-data | 7.29.17 | MIT | dev |
0011| | @babel/core | 7.29.19 | MIT | dev |
0012| | @babel/generator | 7.29.19 | MIT | dev |
0013| | @babel/helper-compilation-targets | 7.29.17 | MIT | dev |
0014| | @babel/helper-globals | 7.29.17 | MIT | dev |
0015| | @babel/helper-module-imports | 7.29.17 | MIT | dev |
0016| | @babel/helper-module-transforms | 7.29.17 | MIT | dev |
0017| | @babel/helper-plugin-utils | 7.29.17 | MIT | dev |
0018| | @babel/helper-string-parser | 7.29.17 | MIT | dev |
0019| | @babel/helper-validator-identifier | 7.29.17 | MIT | dev |
0020| | @babel/helper-validator-option | 7.29.17 | MIT | dev |
0021| | @babel/helpers | 7.29.19 | MIT | dev |
0022| | @babel/parser | 7.29.19 | MIT | dev |
0023| | @babel/plugin-transform-react-jsx-self | 7.29.7 | MIT | dev |
0024| | @babel/plugin-transform-react-jsx-source | 7.29.7 | MIT | dev |
0025| | @babel/template | 7.29.17 | MIT | dev |
0026| | @babel/traverse | 7.29.18 | MIT | dev |
0027| | @babel/types | 7.29.18 | MIT | dev |
0028| | @esbuild/aix-ppc64 | 0.28.2 | MIT | dev |
0029| | @esbuild/android-arm | 0.28.2 | MIT | dev |
0030| | @esbuild/android-arm64 | 0.28.2 | MIT | dev |
0031| | @esbuild/android-x64 | 0.28.2 | MIT | dev |
0032| | @esbuild/darwin-arm64 | 0.28.2 | MIT | dev |
0033| | @esbuild/darwin-x64 | 0.28.2 | MIT | dev |
0034| | @esbuild/freebsd-arm64 | 0.28.2 | MIT | dev |
0035| | @esbuild/freebsd-x64 | 0.28.2 | MIT | dev |
0036| | @esbuild/linux-arm | 0.28.2 | MIT | dev |
0037| | @esbuild/linux-arm64 | 0.28.2 | MIT | dev |
0038| | @esbuild/linux-ia32 | 0.28.2 | MIT | dev |
0039| | @esbuild/linux-loong64 | 0.28.2 | MIT | dev |
0040| | @esbuild/linux-mips64el | 0.28.2 | MIT | dev |
0041| | @esbuild/linux-ppc64 | 0.28.2 | MIT | dev |
0042| | @esbuild/linux-riscv64 | 0.28.2 | MIT | dev |
0043| | @esbuild/linux-s390x | 0.28.2 | MIT | dev |
0044| | @esbuild/linux-x64 | 0.28.2 | MIT | dev |
0045| | @esbuild/netbsd-arm64 | 0.28.2 | MIT | dev |
0046| | @esbuild/netbsd-x64 | 0.28.2 | MIT | dev |
0047| | @esbuild/openbsd-arm64 | 0.28.2 | MIT | dev |
0048| | @esbuild/openbsd-x64 | 0.28.2 | MIT | dev |
0049| | @esbuild/openharmony-arm64 | 0.28.2 | MIT | dev |
0050| | @esbuild/sunos-x64 | 0.28.2 | MIT | dev |
0051| | @esbuild/win32-arm64 | 0.28.2 | MIT | dev |
0052| | @esbuild/win32-ia32 | 0.28.2 | MIT | dev |
0053| | @esbuild/win32-x64 | 0.28.2 | MIT | dev |
0054| | @jridgewell/gen-mapping | 0.3.13 | MIT | dev |
0055| | @jridgewell/remapping | 2.3.5 | MIT | dev |
0056| | @jridgewell/resolve-uri | 3.1.3 | MIT | dev |
0057| | @jridgewell/sourcemap-codec | 1.6.0 | MIT | dev |
0058| | @jridgewell/trace-mapping | 0.3.31 | MIT | dev |
0059| | @playwright/test | 1.66.0 | Apache-2.0 | dev |
0060| | @rolldown/pluginutils | 1.0.0-rc.3 | MIT | dev |
0061| | @rollup/rollup-android-arm-eabi | 4.70.2 | MIT | dev |
0062| | @rollup/rollup-android-arm64 | 4.70.2 | MIT | dev |
0063| | @rollup/rollup-android-x64 | 4.70.2 | MIT | dev |
0064| | @rollup/rollup-darwin-arm64 | 4.70.2 | MIT | dev |
0065| | @rollup/rollup-darwin-x64 | 4.70.2 | MIT | dev |
0066| | @rollup/rollup-freebsd-arm64 | 4.70.2 | MIT | dev |
0067| | @rollup/rollup-freebsd-x64 | 4.70.2 | MIT | dev |
0068| | @rollup/rollup-linux-arm-gnueabihf | 4.70.2 | MIT | dev |
0069| | @rollup/rollup-linux-arm-musleabihf | 4.70.2 | MIT | dev |
0070| | @rollup/rollup-linux-arm64-gnu | 4.70.2 | MIT | dev |
0071| | @rollup/rollup-linux-arm64-musl | 4.70.2 | MIT | dev |
0072| | @rollup/rollup-linux-loong64-gnu | 4.70.2 | MIT | dev |
0073| | @rollup/rollup-linux-loong64-musl | 4.70.2 | MIT | dev |
0074| | @rollup/rollup-linux-ppc64-gnu | 4.70.2 | MIT | dev |
0075| | @rollup/rollup-linux-ppc64-musl | 4.70.2 | MIT | dev |
0076| | @rollup/rollup-linux-riscv64-gnu | 4.70.2 | MIT | dev |
0077| | @rollup/rollup-linux-riscv64-musl | 4.70.2 | MIT | dev |
0078| | @rollup/rollup-linux-s390x-gnu | 4.70.2 | MIT | dev |
0079| | @rollup/rollup-linux-x64-gnu | 4.70.2 | MIT | dev |
0080| | @rollup/rollup-linux-x64-musl | 4.70.2 | MIT | dev |
0081| | @rollup/rollup-openbsd-x64 | 4.70.2 | MIT | dev |
0082| | @rollup/rollup-openharmony-arm64 | 4.70.2 | MIT | dev |
0083| | @rollup/rollup-win32-arm64-msvc | 4.70.2 | MIT | dev |
0084| | @rollup/rollup-win32-ia32-msvc | 4.70.2 | MIT | dev |
0085| | @rollup/rollup-win32-x64-gnu | 4.70.2 | MIT | dev |
0086| | @rollup/rollup-win32-x64-msvc | 4.70.2 | MIT | dev |
0087| | @types/babel__core | 7.20.5 | MIT | dev |
0088| | @types/babel__generator | 7.27.1 | MIT | dev |
0089| | @types/babel__template | 7.4.4 | MIT | dev |
0090| | @types/babel__traverse | 7.28.0 | MIT | dev |
0091| | @types/chai | 5.2.3 | MIT | dev |
0092| | @types/deep-eql | 4.0.2 | MIT | dev |
0093| | @types/estree | 1.0.11 | MIT | dev |
0094| | @types/node | 24.19.5 | MIT | dev |
0095| | @types/react | 19.3.3 | MIT | dev |
0096| | @types/react-dom | 19.3.0 | MIT | dev |
0097| | @vitejs/plugin-react | 5.2.0 | MIT | dev |
0098| | @vitest/mocker | 5.1.2 | MIT | dev |
0099| | @vitest/spy | 5.1.2 | MIT | dev |
0100| | assertion-error | 2.0.1 | MIT | dev |
0101| | baseline-browser-mapping | 2.11.44 | Apache-2.0 | dev |
0102| | browserslist | 4.29.6 | MIT | dev |
0103| | caniuse-lite | 1.0.30001833 | CC-BY-4.0 | dev |
0104| | chai | 6.3.0 | MIT | dev |
0105| | convert-source-map | 2.0.0 | MIT | dev |
0106| | csstype | 3.2.4 | MIT | dev |
0107| | debug | 4.4.3 | MIT | dev |
0108| | decimal.js | 10.6.0 | MIT | runtime |
0109| | electron-to-chromium | 1.5.506 | ISC | dev |
0110| | es-module-lexer | 2.3.2 | MIT | dev |
0111| | esbuild | 0.28.2 | MIT | dev |
0112| | escalade | 3.2.0 | MIT | dev |
0113| | estree-walker | 3.0.3 | MIT | dev |
0114| | expect-type | 1.4.0 | Apache-2.0 | dev |
0115| | fdir | 6.5.0 | MIT | dev |
0116| | fsevents | 2.3.3 | MIT | dev |
0117| | gensync | 1.0.0-beta.2 | MIT | dev |
0118| | js-tokens | 4.0.0 | MIT | dev |
0119| | jsesc | 3.1.0 | MIT | dev |
0120| | json5 | 2.2.3 | MIT | dev |
0121| | lru-cache | 5.1.1 | ISC | dev |
0122| | magic-string | 1.4.5 | MIT | dev |
0123| | ms | 2.1.3 | MIT | dev |
0124| | nanoid | 3.3.20 | MIT | dev |
0125| | node-releases | 2.0.69 | MIT | dev |
0126| | obug | 3.0.0 | MIT | dev |
0127| | picocolors | 1.1.1 | ISC | dev |
0128| | picomatch | 4.0.7 | MIT | dev |
0129| | playwright | 1.66.0 | Apache-2.0 | dev |
0130| | playwright-core | 1.66.0 | Apache-2.0 | dev |
0131| | postcss | 8.5.35 | MIT | dev |
0132| | react | 19.3.1 | MIT | runtime |
0133| | react-dom | 19.3.1 | MIT | runtime |
0134| | react-refresh | 0.18.0 | MIT | dev |
0135| | rollup | 4.70.2 | MIT | dev |
0136| | scheduler | 0.28.0 | MIT | runtime |
0137| | semver | 6.3.2 | ISC | dev |
0138| | source-map-js | 1.3.0 | BSD-3-Clause | dev |
0139| | std-env | 4.3.0 | MIT | dev |
0140| | tinybench | 6.2.5 | MIT | dev |
0141| | tinyexec | 1.5.1 | MIT | dev |
0142| | tinyglobby | 0.2.17 | MIT | dev |
0143| | typescript | 5.9.3 | Apache-2.0 | dev |
0144| | undici-types | 7.24.6 | MIT | dev |
0145| | update-browserslist-db | 1.4.0 | MIT | dev |
0146| | vite | 7.3.8 | MIT | dev |
0147| | vitest | 5.1.2 | MIT | dev |
0148| | why-is-node-running | 3.2.1 | MIT | dev |
0149| | yallist | 3.1.1 | ISC | dev |
````

## docs/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## docs/DATA_DICTIONARY.md
SHA-256: 493832089cc4ff8bcdab71464c3c60e6a4eb506db6ff01222c0f8d2d3fa8cbfd
Bytes: 40389
Lines: 344

````text
0001| # ActionAudit data dictionary
0002| 
0003| T002 freezes the standard types, CSV field names, audit configuration, report shape, and worker messages for ActionAudit. [Project Book §§6–7](https://drive.google.com/file/d/1lQ6rbv4DqQ9UMio16xoz39rsiY2NFj0a/view) · [Implementation Plan §4](https://drive.google.com/file/d/1IhjaMhicbiTQ92ZkzuW1ITPVQjjyo63Q/view)
0004| 
0005| ## Numeric policy
0006| 
0007| T001 locks `decimal.js` at 10.6.0. Parse prices and cash amounts directly from decimal strings into `Decimal`. Passing through a JavaScript `number` first loses exact decimal information. Store volume as non-negative `bigint` and both split parts as positive `bigint`. The ratio `r = split_num / split_den` is a positive rational in new shares per old share. Preserve both parts for calculations so integer division cannot truncate a fractional ratio.
0008| 
0009| Integer fields (`volume`, `split_num`, `split_den`) accept an optional leading `+`/`-` sign followed by digits and parse to `bigint` (fix-3 M-10): a signed value is a parsed number, so a negative volume reports `INVALID_VOLUME` and a non-positive split part reports `INVALID_SPLIT_RATIO` — deterministic contradictions (`CONFIRMED_INCONSISTENCY`) raised by validation. Text that is not a signed integer (decimals, grouped numbers, words) remains a parse failure (`INVALID_NUMBER`, `INDETERMINATE`).
0010| 
0011| ## Enum values
0012| 
0013| ### AuditStatus (Book §6.5)
0014| 
0015| | Value | Meaning |
0016| | --- | --- |
0017| | `CONFIRMED_INCONSISTENCY` | A deterministic formula is violated under an explicit basis with sufficient input. |
0018| | `SUSPECTED_ANOMALY` | Heuristic evidence supports an anomaly and reasonable alternative explanations remain. |
0019| | `CONSISTENT` | The checks found no contradiction within the declared basis and scope. Data authenticity and completeness are outside this conclusion. |
0020| | `INDETERMINATE` | An essential basis, action record, session label, or data item is missing or insufficient for a reliable judgment. |
0021| 
0022| ### Severity
0023| 
0024| | Value | Meaning |
0025| | --- | --- |
0026| | `INFO` | Informational finding. |
0027| | `LOW` | Low-severity finding. |
0028| | `MEDIUM` | Moderate-severity finding. |
0029| | `HIGH` | High-severity finding. |
0030| 
0031| ### PriceBasis and VolumeBasis
0032| 
0033| Both types use the same values. Declare the price and volume bases independently.
0034| 
0035| | Value | Meaning |
0036| | --- | --- |
0037| | `UNADJUSTED` | The series uses the historical share basis in effect on each observation date. |
0038| | `SPLIT_ADJUSTED` | Historical values have been converted to account for splits. |
0039| | `UNKNOWN` | The basis is unspecified or unverified. |
0040| 
0041| ### AdjCloseSemantics
0042| 
0043| | Value | Meaning |
0044| | --- | --- |
0045| | `TOTAL_RETURN_ADJUSTED` | The adjusted close is declared to reflect total-return adjustments. |
0046| | `PROVIDER_DEFINED` | The adjusted close follows the data provider's stated methodology. |
0047| | `UNKNOWN` | The adjusted-close methodology is unspecified or unverified. |
0048| 
0049| ### DividendsFieldSemantics
0050| 
0051| | Value | Meaning |
0052| | --- | --- |
0053| | `ORDINARY_ONLY` | The source dividend field includes ordinary cash dividends only. |
0054| | `INCLUDES_CAPITAL_GAINS` | The source dividend field already includes capital gain distributions. |
0055| | `UNKNOWN` | Whether the source dividend field includes capital gains is unspecified or unverified. |
0056| 
0057| ### ActionType
0058| 
0059| | Value | Meaning |
0060| | --- | --- |
0061| | `cash_dividend` | Ordinary cash dividend. |
0062| | `capital_gain_distribution` | Cash distribution of capital gains. |
0063| | `return_of_capital` | Cash classified as a return of capital. |
0064| | `stock_split` | Forward split that increases the number of shares. |
0065| | `reverse_split` | Share consolidation that decreases the number of shares. |
0066| | `unknown_cash_distribution` | Cash distribution of unspecified classification. |
0067| 
0068| ### SessionLabel
0069| 
0070| | Value | Meaning |
0071| | --- | --- |
0072| | `pre` | Before the regular session. |
0073| | `regular` | Within the regular session. |
0074| | `post` | After the regular session. |
0075| | `unknown` | The source explicitly marks the session as unknown. |
0076| 
0077| ### FindingCategory
0078| 
0079| | Value | Meaning |
0080| | --- | --- |
0081| | `SPLIT` | Split factor or split-like hypothesis check. |
0082| | `DISTRIBUTION` | Cash distribution classification or adjusted-close factor check. |
0083| | `SESSION` | Intraday session aggregation or comparison with a daily row. |
0084| | `VALIDATION` | Input validity or integrity check. |
0085| 
0086| ### FileRole
0087| 
0088| | Value | Meaning |
0089| | --- | --- |
0090| | `prices` | Daily price and volume CSV. |
0091| | `actions` | Corporate action CSV. |
0092| | `intraday` | Intraday bar CSV. |
0093| 
0094| ### Validation issue severity
0095| 
0096| | Value | Meaning |
0097| | --- | --- |
0098| | `ERROR` | An input validation failure. |
0099| | `WARNING` | An input condition that needs attention or limits an audit check. |
0100| 
0101| ## CSV and parsed row contracts
0102| 
0103| Use a flat UTF-8 CSV with a single header row. The field names in the tables are the standard snake_case names. `ColumnMapping<F>` maps a standard field name to the corresponding source header. The parser records `sourceFile` and `sourceRow` on every parsed row. `sourceRow` is the 1-based physical line where the record starts, with the header at line 1.
0104| 
0105| Column mapping rules (R-22): an absent mapping key auto-matches the standard header name; the empty string `''` is the explicit "do not read this column" sentinel (the import UI's "(none)" choice) — a required field mapped to `''` is a `MISSING_REQUIRED_COLUMN` error, an optional field mapped to `''` contributes no values, and `symbol` mapped to `''` falls back to the default symbol.
0106| 
0107| File identity (R-11, superseded by fix-2 N-05): `sourceFile` is the file's identity, always `${role}:${fileName}` (for example `prices:data.csv`). Roles are unique per audit, so identities are unique by construction — including when a literal file name itself looks like an identity. Every `RowRef.file` carries the identity; the input manifest keeps the original `fileName` next to its `role`, and `(role, fileName)` recovers the identity, so every row ref resolves to exactly one manifest hash. Evidence views display the identity name; the manifest table displays the original name with its role.
0108| 
0109| Numeric bounds (C-03): decimal fields longer than 64 characters or with |exponent| > 30 are rejected as `INVALID_NUMBER`; integer fields longer than 64 characters are rejected. Serialized decimals whose adjusted exponent exceeds ±30 use scientific notation, so evidence strings stay bounded.
0110| 
0111| ### PriceRow
0112| 
0113| The `prices` file is required. `PRICE_FIELDS` lists all standard columns below. `REQUIRED_PRICE_FIELDS` is `date, open, high, low, close, volume`. If the source omits `symbol`, the user supplies one symbol.
0114| 
0115| | Field | Type | Required in row? | CSV column | Notes |
0116| | --- | --- | --- | --- | --- |
0117| | `symbol` | `string` | Yes | `symbol` | Optional CSV column. A user-supplied symbol fills the row field when the column is omitted. |
0118| | `date` | `string` | Yes | `date` | Trading date in `YYYY-MM-DD` format. |
0119| | `open` | `Decimal` | Yes | `open` | Daily opening price. |
0120| | `high` | `Decimal` | Yes | `high` | Daily high price. |
0121| | `low` | `Decimal` | Yes | `low` | Daily low price. |
0122| | `close` | `Decimal` | Yes | `close` | Daily closing price. |
0123| | `adjClose` | `Decimal` | No | `adj_close` | Adjusted closing price under the declared semantics. |
0124| | `volume` | `bigint` | Yes | `volume` | Daily volume under the declared volume basis. |
0125| | `currency` | `string` | No | `currency` | Source currency for the price values. |
0126| | `sourceFile` | `string` | Yes | — | Source CSV file name. |
0127| | `sourceRow` | `number` | Yes | — | Physical CSV line where the daily record starts. |
0128| 
0129| ### CorporateAction
0130| 
0131| The `actions` file is optional. `ACTION_FIELDS` lists all standard columns below. A parsed action requires `symbol`, `ex_date`, and `action_type`. A split calculation requires both ratio parts. A cash distribution calculation requires a cash amount.
0132| 
0133| | Field | Type | Required in row? | CSV column | Notes |
0134| | --- | --- | --- | --- | --- |
0135| | `symbol` | `string` | Yes | `symbol` | Instrument to which the action applies. |
0136| | `exDate` | `string` | Yes | `ex_date` | Effective ex-date in `YYYY-MM-DD` format. |
0137| | `actionType` | `ActionType` | Yes | `action_type` | One of the six action types. |
0138| | `cashAmount` | `Decimal` | No | `cash_amount` | Cash per share for a distribution. For `cash_dividend` rows this transcribes the source Dividends field as-is (see Dividends field semantics below). |
0139| | `currency` | `string` | No | `currency` | Source currency of the cash amount. |
0140| | `splitNum` | `bigint` | No | `split_num` | Positive numerator of a split ratio. |
0141| | `splitDen` | `bigint` | No | `split_den` | Positive denominator of a split ratio. |
0142| | `sourceRef` | `string` | No | `source_ref` | Reference supplied with the action. |
0143| | `sourceFile` | `string` | Yes | — | Source CSV file name. |
0144| | `sourceRow` | `number` | Yes | — | Physical CSV line where the action record starts. |
0145| 
0146| ### Currency basis contract (fix-8)
0147| 
0148| Currency is optional on each price and action row. A blank currency never inherits a declaration from another row. An absent distribution category contributes zero and adds no participant. A row with a cash amount of zero also adds no currency participant, because zero is the same in every currency. For a distribution interval, the all-undeclared assumption applies only when every usable distribution row with a nonzero cash amount and every available endpoint price row has a blank currency.
0149| 
0150| | Currency declarations among participants | Basis |
0151| | --- | --- |
0152| | All undeclared throughout the window or distribution interval | The audit assumes a common undeclared currency basis and allows deterministic calculations. |
0153| | Undeclared participant with a declaration elsewhere in the window or distribution interval | The basis is unproven for formulas using the undeclared participant. Affected comparisons are `INDETERMINATE` and the evidence names the undeclared rows. |
0154| | One consistent currency declared on every participant | The formula has a proven currency basis. |
0155| | More than one declared currency | The basis is unproven because the currencies conflict. Affected comparisons are `INDETERMINATE`. |
0156| 
0157| When a finding's amounts, ratios, or conclusion rely on the all-undeclared common currency basis assumption, the report discloses the assumption in its limitations. The finding's missing-evidence text qualifies any claim that the inputs and declarations are complete, and split hypotheses without a usable action record explicitly disclose the assumption in their missing evidence.
0158| 
0159| Subtraction and definite category totals require a proven basis for their own amount rows. The audit reports per-currency subtotals, including an undeclared group when applicable, when a category's amounts cannot be combined. A within-amount comparison can use a proven basis even if the prices use a different currency.
0160| 
0161| An interpretation's `distributionAmount` requires complete component categories and a proven currency basis among its own component amount rows only. `TOTAL`, `ORDINARY_ONLY`, and `DOUBLE_COUNT` use cash and, where required by the interpretation, capital gains. `UNKNOWN_COUNTED` also uses unknown cash distributions. Return of capital is presented separately.
0162| 
0163| Amount-to-price comparisons require a proven currency basis across the participating distribution amount rows and the available endpoint price rows. This applies to theoretical distribution multipliers and conclusions that depend on them. Split window price ratios require a proven basis across every price row participating in the judged ratios, including interior rows of a merged multi-anchor window that enter single-day ratios. A price row dropped before the audit for a currency conflict inside the window also leaves the basis unproven. When a price row dropped for a currency conflict falls between the last pre-jump row and the first post-jump row, the hypothesis event date is the earliest such dropped row's date, and the first observed post-jump trading day is stated separately.
0164| 
0165| ### IntradayBar
0166| 
0167| The `intraday` file is optional. Each parsed bar requires all nine standard columns listed below, which make up `INTRADAY_FIELDS`. The source supplies the trading session date and label explicitly.
0168| 
0169| | Field | Type | Required in row? | CSV column | Notes |
0170| | --- | --- | --- | --- | --- |
0171| | `symbol` | `string` | Yes | `symbol` | Instrument to which the bar applies. |
0172| | `sessionDate` | `string` | Yes | `session_date` | Trading session date in `YYYY-MM-DD` format. |
0173| | `timestamp` | `string` | Yes | `timestamp` | ISO 8601 timestamp with an explicit UTC offset. |
0174| | `session` | `SessionLabel` | Yes | `session` | Session label supplied by the user or data source. |
0175| | `open` | `Decimal` | Yes | `open` | Bar opening price. |
0176| | `high` | `Decimal` | Yes | `high` | Bar high price. |
0177| | `low` | `Decimal` | Yes | `low` | Bar low price. |
0178| | `close` | `Decimal` | Yes | `close` | Bar closing price. |
0179| | `volume` | `bigint` | Yes | `volume` | Bar volume. |
0180| | `sourceFile` | `string` | Yes | — | Source CSV file name. |
0181| | `sourceRow` | `number` | Yes | — | Physical CSV line where the bar record starts. |
0182| 
0183| `FileParseResult<T>` carries the `role`, `fileName`, parsed `rows`, validation `issues`, source `header`, and `dataRowCount`. A `ValidationIssue` has a `code`, `severity`, and `message`, with optional `file`, `row`, and `field`. `AuditInput` groups the parsed `prices`, `actions`, and `intraday` arrays with the `manifest`.
0184| 
0185| ## AuditConfig
0186| 
0187| | Field | Type | Default | Meaning |
0188| | --- | --- | --- | --- |
0189| | `priceBasis` | `PriceBasis` | `UNKNOWN` | Split adjustment basis of the source prices. |
0190| | `volumeBasis` | `VolumeBasis` | `UNKNOWN` | Split adjustment basis of the source volume. |
0191| | `adjCloseSemantics` | `AdjCloseSemantics` | `UNKNOWN` | Meaning of the source adjusted close. |
0192| | `dividendsFieldSemantics` | `DividendsFieldSemantics` | `UNKNOWN` | Treatment of capital gains in the source dividend field. |
0193| | `priceTolerancePct` | `number` | 8% | Relative error tolerance for the split-window price ratio. |
0194| | `volumeSupportTolerancePct` | `number` | 45% | Relative error tolerance for split volume support. |
0195| | `sessionPriceTolerancePct` | `number` | 0.1% | Relative error tolerance for session OHLC comparisons. |
0196| | `sessionVolumeTolerancePct` | `number` | 0.5% | Relative error tolerance for session volume comparisons. |
0197| 
0198| Tolerances are finite, non-negative percentages and are heuristic defaults for synthetic validation. They express how closely an observation supports a hypothesis. A check whose result depends on an `UNKNOWN` basis cannot yield `CONSISTENT`. A price jump without an action record can reach at most `SUSPECTED_ANOMALY` at any tolerance.
0199| 
0200| ### Input limits
0201| 
0202| | Constant | Maximum |
0203| | --- | ---: |
0204| | `maxSymbols` | 20 symbols |
0205| | `maxPriceRows` | 100,000 daily price rows |
0206| | `maxActionRows` | 10,000 corporate action rows |
0207| | `maxIntradayRows` | 250,000 intraday bars |
0208| | `maxFileBytes` | 25 MiB per file (26,214,400 bytes) |
0209| 
0210| ## Formulas and session aggregation
0211| 
0212| For an unadjusted historical observation before a split, the price factor is `1/r` and the volume factor is `r`. For multiple applicable splits, multiply their price factors and multiply their volume factors. Those cumulative factors are reciprocals.
0213| 
0214| The Book §6.2 candidate ratios are `2/1`, `3/1`, `4/1`, `5/1`, `10/1`, `20/1`, `1/2`, `1/3`, `1/4`, `1/5`, `1/10`, and `1/20`. Compare the ratio of the pre-event close median to the post-event close median with these candidates. The ratio of the post-event volume median to the pre-event volume median provides weak supporting evidence. Confirmation requires an explicit action record.
0215| 
0216| | Formula | Meaning |
0217| | --- | --- |
0218| | `F_t = AdjClose_t / Close_t` | Observed adjustment factor on trading date `t`. |
0219| | `m_observed = F_{t-1} / F_t` | Observed adjustment multiplier across the ex-date. |
0220| | `m_D = 1 - D / P_{t-1}` | Expected multiplier for the per-share cash distribution `D` and the previous trading day's closing price `P_{t-1}`. |
0221| 
0222| Compare the ordinary dividend amount and the amount that includes capital gains as separate hypotheses. If the source dividends already include capital gains, adding the separate capital gains field again double-counts the distribution. Unknown field semantics yield an `INDETERMINATE` conclusion. Combine same-date cash distributions under the declared semantics and multiply adjustments across dates in date order. Keep return of capital as a distinct event.
0223| 
0224| **Semantic merge (T013 R-06).** `cash_dividend` records transcribe the source Dividends field as-is; the audit derives the ordinary amount from the declared field semantics instead of assuming the records are pre-normalized. Under `INCLUDES_CAPITAL_GAINS`, ordinary = `cash_dividend` total − capital-gain total; a negative result means the records contradict the declaration and the check stays `INDETERMINATE` (`DIST.FIELD_SEMANTICS_CONTRADICTION` evidence). Under `ORDINARY_ONLY`, ordinary = `cash_dividend` total. Interpretations are built from the derived amounts: `TOTAL` = ordinary + capital gain, `DOUBLE_COUNT` = ordinary + 2 × capital gain, `UNKNOWN_COUNTED` = ordinary + capital gain + unknown.
0225| 
0226| **Observation intervals (T013 R-02/R-03).** Ex-dates that map to the same `(prevRow, exRow)` price interval share one observed multiplier and are judged jointly: each interpretation's theoretical multiplier is the product of the per-event multipliers `1 − D_i/P_prev`, and the cumulative chain multiplies once per interval. Splits whose ex-date falls in `(prevDate, exRowDate]` contribute their factor `1/r` to `m_observed`; the audit strips it back out (`m_dist = m_observed × Πr`, `DIST.SPLIT_FACTOR_STRIPPED` evidence) before comparing. `D` is per share on the `P_prev` (pre-split) basis, matching the stripped multiplier. A broken cumulative link stays uncomputable; the chain never restarts from 1.
0227| 
0228| Distribution multipliers match by pure tolerance: an interpretation matches when its relative residual against `m_dist` is at most `DISTRIBUTION_MATCH_TOLERANCE_PCT = 0.1` (percent, relative). Multipliers are ratios of quoted prices, so they take this tight tolerance; the 8% split-window heuristic would accept multipliers that are wrong by several percent of the share price. Several interpretations may match at once when a capital gain is tiny, so the conclusion logic decides the verdict: under `TOTAL_RETURN_ADJUSTED` the expected multiplier always counts the total distribution once, and a `TOTAL` match is `CONSISTENT` even if `DOUBLE_COUNT` also matches — except that an `UNKNOWN` price basis keeps a `TOTAL` match conditional (`INDETERMINATE`, T013 R-09) and downgrades every would-be confirmation to `SUSPECTED_ANOMALY` (fix-2 N-04), because `D/P_prev` presumes the amounts and `P_prev` share a basis and a confirmation requires that basis to be declared. The `dividendsFieldSemantics` declaration states what the source Dividends field contains; it never narrows the total-return expectation. It selects the mechanism explanation and failure code: a `DOUBLE_COUNT` match without a `TOTAL` match yields `CAPITAL_GAIN_DOUBLE_COUNT`, and an `ORDINARY_ONLY` match with a positive capital gain but no `TOTAL` match yields `CAPITAL_GAIN_NOT_ADJUSTED`.
0229| 
0230| **Split confirmation standard (T013 R-01/R-07; separation condition accepted by fix-2 N-08).** Split windows are isolated by neighboring split ex-dates (and neighboring jump anchors for hypotheses), so adjacent splits never enter each other's medians. A recorded split's median-ratio deviation confirms an inconsistency only when three conditions hold: the observed ratio matches a different concrete factor — another frozen candidate ratio, or 1.0 (no split effect) — within `priceTolerancePct`; the observed ratio refutes the recorded factor beyond tolerance; and the alternative candidate is itself separated from the recorded factor beyond tolerance (`SPLIT.ALTERNATIVE_FACTOR_MATCH` evidence). The separation condition keeps the standard deterministic: when the candidate and the recorded factor are within tolerance of each other, an observation matching the candidate cannot distinguish the candidate factor from the recorded factor plus market drift. A deviation meeting fewer than the three conditions is `SUSPECTED_ANOMALY`, because market movement inside the window can produce it. Price matching with volume refuting stays `SUSPECTED_ANOMALY`; volume unjudgeable stays `INDETERMINATE`.
0231| 
0232| **Session basis constraint (T013 R-08).** A session `CONSISTENT` requires both `priceBasis` and `volumeBasis` declared; with either `UNKNOWN` a numeric match is `INDETERMINATE` and a numeric mismatch is at most `SUSPECTED_ANOMALY`.
0233| 
0234| Group intraday bars by `symbol` and `session_date` and order them by timestamp. Aggregate `regular_only` from bars marked `regular`. Aggregate `all_sessions` from `pre`, `regular`, and `post`. Both aggregates exclude `unknown` bars. Use the first included bar's open, the maximum high, the minimum low, the last included bar's close, and the sum of included volumes. Compare each aggregate with the corresponding daily OHLCV. Book §6.4 identifies `SESSION_CONTAMINATION_SUSPECTED` when `regular_only` matches the daily row and `all_sessions` differs. A verified regular-session conclusion requires sufficient explicit session labels.
0235| 
0236| ## Report schema
0237| 
0238| | `AuditReport` field | Book §7.4 schema field | Contents |
0239| | --- | --- | --- |
0240| | `schemaVersion` | `schema_version` | Literal `actionaudit.report/v1`. |
0241| | `appVersion` | `app_version` | Application version string. |
0242| | `createdAt` | `created_at` | Report creation timestamp string. |
0243| | `inputManifest` | `input_manifest` | An array of entries with `role`, `fileName`, `byteSize`, `rowCount`, and `sha256` for each source file. |
0244| | `config` | `config` | Audit bases, field semantics, and tolerances used for this report. |
0245| | `summary` | `summary` | One non-negative integer count for each of the four audit statuses. |
0246| | `findings` | `findings` | Array of `AuditFinding` records. |
0247| | `limitations` | `limitations` | Strings describing gaps in data or assumptions for this audit. |
0248| | `rawDataModified` | `raw_data_modified` | Always the literal boolean `false`. |
0249| 
0250| Each finding carries `id`, `category`, `status`, `severity`, and `hypothesis`, with optional `code`, `symbol`, and `eventDate`. The `supportingEvidence` and `counterEvidence` arrays hold evidence items. The `alternatives` and `missingEvidence` arrays hold strings. All four evidence arrays must be non-empty (Book §5 FR-10, §4.2); when no counter-evidence, alternative, or missing evidence exists, state that with an explicit entry such as "none found" instead of an empty array.
0251| 
0252| Each `EvidenceItem` carries `formulaId`, `observed`, optional `expected`, `explanation`, and a non-empty `rowRefs` array. `RowRef` refines Book §7.2's `number[]` into `{ file: string, row: number }` so each reference preserves the source file as well as its 1-based physical line. The manifest associates that file with its SHA-256.
0253| 
0254| The runtime report validator checks shape. T009 assembles the report: `src/core/evidence.ts` converts check results into findings, `src/core/audit.ts` orchestrates `runAudit`, and `src/io/export.ts` owns the SHA-256 manifest and the §7.4 JSON serialization.
0255| 
0256| ### Finding assembly (T009)
0257| 
0258| `runAudit(input, config, issues, { createdAt, appVersion? })` combines four finding sources. `createdAt` is injected by the caller; the core never reads a clock or a random source, so identical input, config, and `createdAt` produce byte-identical findings and serialization.
0259| 
0260| | Category | Source | One finding per | `code` |
0261| | --- | --- | --- | --- |
0262| | `SPLIT` | `detectSplitHypotheses` + `checkSplitEvents` | Anchored hypothesis, unanchored event check, or record-less hypothesis | `SPLIT_FACTOR_MISMATCH` when a recorded split is `CONFIRMED_INCONSISTENCY`; `SPLIT_LIKE_JUMP_NO_RECORD` for a record-less hypothesis; otherwise omitted |
0263| | `DISTRIBUTION` | `checkDistributionEvents` | `DistributionCheck` | The check's `code` (`CAPITAL_GAIN_DOUBLE_COUNT`, `CAPITAL_GAIN_NOT_ADJUSTED`), omitted when the check has none |
0264| | `SESSION` | `checkSessions` | `SessionCheck` | The check's `code` (`SESSION_CONTAMINATION_SUSPECTED`), omitted when the check has none |
0265| | `VALIDATION` | Caller-supplied `ValidationIssue[]` (parse issues plus validation issues) | Issue | The issue's `code` |
0266| 
0267| Split deduplication: a hypothesis anchored on an action record (matched by the record's `{ file, row }`) carries that record's T005 conclusion, and the matching event check is not repeated. Event checks with no anchoring hypothesis — for example a recorded split with no split-like price jump — stand alone. Record-less hypotheses keep their T006 conclusion, which is at most `SUSPECTED_ANOMALY`. Finding assembly never upgrades a status: unknown bases and missing evidence only downgrade (Book §6.5).
0268| 
0269| `eventDate` is the split hypothesis event date or the event check's ex-date for `SPLIT`, the ex-date for `DISTRIBUTION`, the session date for `SESSION`, and the date of the anchored source row for `VALIDATION` (omitted when no row can be located). Each `hypothesis` is one English sentence naming the symbol, date, and key values, with decimals formatted by `decimalToString`.
0270| 
0271| Validation anchoring: an issue with a file and row points at that row. A file-level issue points at the header row (row 1) of its file and says so in the evidence explanation. An issue with no file points at the header row of the manifest's `prices` entry (or the first manifest entry) and asserts no data row. Row numbers beyond the header row are never invented. The supporting evidence uses formula id `VALIDATION.<code>` with the issue message as `observed`; the counter-evidence is an explicit `none` scan entry; alternatives name two plausible causes; missing evidence states what a fix requires.
0272| 
0273| **Validation status grading (T013 R-14, completed by fix-2 N-06).** A validation `WARNING` becomes `SUSPECTED_ANOMALY` (severity `LOW`). A validation `ERROR` becomes `CONFIRMED_INCONSISTENCY` only for deterministic data contradictions — parsed values that violate a formula or domain rule on their face (negative volume, non-positive price, OHLC relations, duplicate keys, cash amount ≤ 0, split direction/ratio contradictions, currency conflicts). Parse failures — `INVALID_NUMBER` and every other unparseable value (bad date or timestamp formats, ragged rows, malformed CSV) — and input insufficiency (missing, oversized, or structurally ambiguous input) become `INDETERMINATE`, because they confirm nothing about the audited values. Every code emitted by `src/io/csv.ts` and `src/core/validate.ts` is classified in exactly one set in `src/core/evidence.ts` (`CONFIRMED_VALIDATION_CODES` / `INDETERMINATE_VALIDATION_CODES` / `WARNING_VALIDATION_CODES`); a unit test enumerates the emitted codes and fails on any unclassified code, and an unlisted code defaults to `INDETERMINATE` at runtime.
0274| 
0275| | Class | Status | Codes |
0276| | --- | --- | --- |
0277| | Deterministic data contradiction | `CONFIRMED_INCONSISTENCY` | `INVALID_OHLC`, `DUPLICATE_SYMBOL_DATE`, `NON_POSITIVE_PRICE`, `INVALID_VOLUME`, `INVALID_CASH_AMOUNT`, `INVALID_SPLIT_RATIO`, `CURRENCY_CONFLICT` |
0278| | Input insufficiency | `INDETERMINATE` | `AMBIGUOUS_STRUCTURE`, `EMPTY_FILE`, `FILE_TOO_LARGE`, `INVALID_CSV`, `INVALID_DATE`, `INVALID_NUMBER`, `INVALID_SESSION_LABEL`, `INVALID_TIMESTAMP`, `INVALID_UTF8`, `MISSING_ACTION_FIELD`, `MISSING_REQUIRED_COLUMN`, `MISSING_SYMBOL`, `MISSING_VALUE`, `MULTI_LAYER_HEADER`, `PARSE_UNTERMINATED_QUOTE`, `RAGGED_ROW`, `SESSION_LABEL_MISSING`, `TIMESTAMP_MISSING_OFFSET`, `TOO_MANY_ROWS`, `TOO_MANY_SYMBOLS`, `UNKNOWN_ACTION_TYPE` |
0279| | Warning | `SUSPECTED_ANOMALY` / `LOW` | `UNKNOWN_COLUMN`, `UNEXPECTED_FIELD` |
0280| 
0281| Rows dropped by parsing or validation are carried into the audit checks as structured `DroppedRow` entries (`role`, `file`, `row`, `code`, symbol/date/action-type identity, and per-field reliability flags `reliableSymbol`/`reliableDate`/`reliableActionType`; `FileParseResult.droppedRows` plus validation drops assembled by the Worker). Per-field reliability (fix-3, alignment provability tightened by fix-4 K-01): each attribution field is reliable only when its own cell parsed cleanly — present, calendar-valid for dates, a member of `ACTION_TYPES` for `action_type` (fix-4 K-06), unpolluted by any malformed quote in the record (every malformed field counts), not swallowed by an unterminated quote — and its column alignment is provable: the record's field count equals the header field count and the field sits before any unterminated quote's opening position (the quote then occupies the last column, so the fields before it are provably aligned). A ragged record (field count differing from the header), an extra cell written before an unterminated quote, and an early unterminated quote (field count below the header) all leave alignment unprovable — an extra leading cell can shift every field into plausible-but-wrong columns — so that field and every field after it are unreliable. Value fields carry a value only when reliable; an unreliable field is treated as unknown. An unterminated quote keeps CSV semantics (content runs to EOF) but every swallowed physical line becomes its own dropped record with fully unreliable attribution. Propagation is unified (fix-2) and scoped by reliable fields only (fix-3): a reliable symbol excludes other symbols, a reliable date bounds propagation to windows/intervals/session dates covering it, and an unreliable field widens conservatively. A dropped intraday row makes its `(symbol, sessionDate)` session check `INDETERMINATE`; a dropped daily price row (including a duplicate removed by validation) likewise makes its session check `INDETERMINATE` because the comparison benchmark is ambiguous or missing; a dropped price row downgrades the split checks whose windows cover its date and the distribution checks whose intervals cover it (`CONSISTENT` → `INDETERMINATE`, `CONFIRMED` → `SUSPECTED`) and breaks the distribution cumulative chains; a dropped cash or unrecognized-type action row makes every member of its observation interval `INDETERMINATE`; a dropped split record makes interval distribution checks `INDETERMINATE` (factor unknown) and downgrades split checks whose windows cover its ex-date. Evidence wording separates certain coverage ("falls in the interval") from possible coverage ("may fall in the interval (attribution unknown)"), and per-row wording carries the row's file identity (`role:fileName:row`, fix-5 L-03) so rows from different files sharing a physical row number stay distinguishable and map one-to-one onto the structured `RowRef`s. Record-existence evidence keeps the existence set apart from the window set (fix-5 L-01): a dropped split record proves a record at the event date only when its attribution is certain, its type reliably split, and its ex-date equals the event date; a dropped split record reliably dated inside the window but on another date is stated as window evidence ("whether it relates to this jump is unknown"), never as an event-date record. Cash identity for a distribution ex-date likewise requires a reliably cash-typed dropped row with certain attribution to that symbol and exact ex-date (fix-5 L-02); cash-typed rows with unreliable symbol or date attribution are stated as attribution unknown and the amounts stay unknown. Downgrades only ever weaken a conclusion, and the affected findings cite the dropped rows. A provided file rejected as a whole (oversized, invalid UTF-8, header structure errors, row limits) is recorded as unavailable input (`AuditInput.unavailableFiles`): dependent checks state that the file is unavailable instead of asserting that records do not exist. An optional file that was not provided at all is recorded separately (`AuditInput.notProvidedFiles`, fix-5 L-05): dependent checks and the report limitations state that no file was provided ("no actions file was provided"), distinct both from unavailability and from a usable file containing no applicable record.
0282| 
0283| ### Severity mapping and finding ids (T009)
0284| 
0285| | Status | Severity |
0286| | --- | --- |
0287| | `CONFIRMED_INCONSISTENCY` | `HIGH` |
0288| | `SUSPECTED_ANOMALY` | `MEDIUM` (`LOW` for `VALIDATION` warnings) |
0289| | `INDETERMINATE` | `LOW` |
0290| | `CONSISTENT` | `INFO` |
0291| 
0292| Findings are sorted by category (`SPLIT`, `DISTRIBUTION`, `SESSION`, `VALIDATION`), then symbol, event date, and the first supporting row reference (`file`, then `row`); `code` and `hypothesis` break remaining ties. Ids are assigned after sorting as `F-0001`, `F-0002`, … (four digits, zero-padded). The summary is a plain per-status count of the findings; no aggregate score exists.
0293| 
0294| ### Input manifest and row counts (T009)
0295| 
0296| `buildManifestEntry(role, fileName, bytes, rowCount)` in `src/io/export.ts` hashes the untouched original bytes with WebCrypto SHA-256 (`sha256Hex`, lowercase hex). Missing bytes throw instead of producing a placeholder hash. `byteSize` is the original byte length. `rowCount` is the number of data records the tokenizer encountered for the file, header excluded (fix-3 M-07, contract completed by fix-4 K-07): pure blank lines excluded, an unterminated record counting once per physical line it spans. Counting and per-row processing share one ignorable standard (a record is blank only with no tokenizer error and all cells blank). The count reconciles as parsed rows + dropped records + encountered-but-unprocessed records: for a usable file the last term is zero, so `rowCount` equals parsed plus dropped; when a file is rejected as a whole, its encountered records were neither parsed nor dropped and form the last term. Only a row-limit rejection (`TOO_MANY_ROWS`) caps the encountered count at the row limit plus one — counting stops there — and the report limitations state the cap and that the true encountered record count may be higher; every other whole-file rejection (header tokenizer errors, multi-layer headers, header structure errors) reports the full encountered count even past the row limit, so the reconciliation above holds with the unprocessed term uncapped (fix-5 L-04). Files rejected before tokenization (oversized, invalid UTF-8, empty) encountered no data records and report `rowCount` 0. The report's `inputManifest` is sorted by role (`prices`, `actions`, `intraday`), then file name.
0297| 
0298| ### Export key mapping (T009)
0299| 
0300| `serializeReport(report)` emits Book §7.4 snake_case with a fixed key order and two-space indentation. Optional keys (`code`, `symbol`, `event_date`, evidence `expected`) are omitted when undefined, never written as `null`.
0301| 
0302| | `AuditReport` field | Export key | Notes |
0303| | --- | --- | --- |
0304| | `schemaVersion` | `schema_version` | Literal `actionaudit.report/v1`. |
0305| | `appVersion` | `app_version` | `APP_VERSION` in `src/core/audit.ts`, kept in sync with `package.json`. |
0306| | `createdAt` | `created_at` | Caller-injected timestamp string. |
0307| | `inputManifest[]` | `input_manifest[]` | Each entry: `role`, `file_name`, `sha256`, `bytes` (from `byteSize`), `rows` (from `rowCount`). |
0308| | `config` | `config` | `price_basis`, `volume_basis`, `adj_close_semantics`, `dividends_field_semantics`, `price_tolerance_pct`, `volume_support_tolerance_pct`, `session_price_tolerance_pct`, `session_volume_tolerance_pct`. |
0309| | `summary` | `summary` | `consistent`, `suspected_anomaly`, `confirmed_inconsistency`, `indeterminate`. |
0310| | `findings[]` | `findings[]` | `id`, `category`, optional `code`, `status`, `severity`, optional `symbol`, optional `event_date`, `hypothesis`, `supporting_evidence`, `counter_evidence`, `alternatives`, `missing_evidence`. Evidence items: `formula_id`, `observed`, optional `expected`, `row_refs[{file, row}]`, `explanation`. |
0311| | `limitations` | `limitations` | See below. |
0312| | `rawDataModified` | `raw_data_modified` | Always `false`. |
0313| 
0314| ### Limitations (T009)
0315| 
0316| Every report carries a static limitations list: session labels are taken as given and never inferred; split windows use the 5-trading-day median heuristic with volume as weak corroboration only; distribution multiplier matching uses the fixed 0.1% relative tolerance (`DISTRIBUTION_MATCH_TOLERANCE_PCT`); vendor basis declarations are trusted as declared and not independently verified; no external data is fetched; raw input data is not modified. When any input file has an `ERROR` validation issue, the report appends a line naming that file and stating that parsing is incomplete and conclusions use only the rows that parsed successfully. A file rejected as a whole is stated separately (fix-4 K-04): the line names the file identity and its rejection code, states that no usable rows could be read and that checks depending on it are indeterminate, and — for a `TOO_MANY_ROWS` limit rejection — that the manifest `rowCount` is capped at the limit plus one and the true encountered record count may be higher.
0317| 
0318| ### HTML and CSV exports (T011)
0319| 
0320| `renderReportHtml(report)` in `src/io/export.ts` renders one self-contained HTML file: inline `<style>`, no scripts, and no external resources, so the file opens offline by double-click with no network access. It shows the generation time, schema and app versions, the four per-status counts (never an aggregate score), the input manifest table (role, file, rows, bytes, full SHA-256), the eight-value configuration table, the limitations, and every finding with its hypothesis and four evidence classes; row references render as `file:row`. Every dynamic string — file names, hypotheses, observed/expected values, explanations, limitations, configuration values — passes through `escapeHtml`, which escapes `&`, `<`, `>`, `"`, and `'` (as `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&#39;`), so report content can never inject markup into the exported page. The footer states that the file was generated locally, makes no external requests, and that the original data was not modified.
0321| 
0322| `renderFindingsCsv(report)` renders one RFC 4180 row per finding with CRLF line endings and this exact header:
0323| 
0324| ```
0325| id,category,code,status,severity,symbol,event_date,hypothesis,supporting_evidence,counter_evidence,alternatives,missing_evidence
0326| ```
0327| 
0328| Optional finding fields (`code`, `symbol`, `event_date`) render as empty fields when absent. Each evidence column joins its items with ` | `, and each item uses the format `formulaId observed=… expected=… rows=file:row;file:row :: explanation`; the `expected=…` part is omitted when the evidence item has no expected value. The `alternatives` and `missing_evidence` columns join their strings with ` | `.
0329| 
0330| `csvField(text)` encodes every CSV field: a field containing a comma, double quote, CR, or LF is wrapped in double quotes with inner quotes doubled. Before quoting, the spreadsheet formula-injection guard (OWASP) applies to every text field: a value whose first character is `=`, `+`, `-`, `@`, tab, or CR — or whose first non-space/tab character is one of `= + - @` — is prefixed with a single quote (`'`) so spreadsheet applications treat it as text, never as a formula. The same guard is applied to the `observed=` and `expected=` values embedded in evidence columns. The guard intentionally changes the displayed value by one leading quote; the JSON and HTML exports carry the original strings unchanged.
0331| 
0332| Download file names come from `exportFileName(report, kind)`: `actionaudit-report-<date>.json`, `actionaudit-report-<date>.html`, and `actionaudit-findings-<date>.csv`, where `<date>` is the date part (first 10 characters) of the report's `createdAt` with any character outside `[A-Za-z0-9-]` replaced by `-` (an empty result becomes `undated`). The Export panel generates each file locally from the in-memory report via a Blob download; nothing is uploaded. JSON export reuses the T009 `serializeReport` unchanged.
0333| 
0334| ## Worker protocol
0335| 
0336| | Direction | Type | Fields in addition to `type` and string `requestId` |
0337| | --- | --- | --- |
0338| | Request | `AUDIT` | `input: AuditInput`, `config: AuditConfig` |
0339| | Request | `CANCEL` | None. The request ID identifies the audit to cancel. |
0340| | Response | `PROGRESS` | `percent: number` (finite), `stage: string` |
0341| | Response | `RESULT` | `report: AuditReport` |
0342| | Response | `ERROR` | `code: string`, `message: string` |
0343| 
0344| The request guard checks the four input arrays and the config shape for `AUDIT`. The response guard checks the report shape for `RESULT`. The consumer uses the request ID to discard stale responses after cancellation.
````

## evidence/environment/T001.md
SHA-256: 9185937c3937134a4373b4400a4fc680152eb70602aa65b38a41f8d65780c954
Bytes: 2938
Lines: 64

````text
0001| # T001 environment and verification
0002| 
0003| ## Controller probe
0004| 
0005| - Date (UTC): 2026-12-13T00:25:31Z
0006| - node v24.22.1 (exit 0), npm 10.9.4 (exit 0)
0007| - platform/arch: linux x64
0008| - git version 2.43.0
0009| - Python 3.12.3 via python3 (bare `python` not found)
0010| - uname: Linux htch-runtime 7.0.0-56-generic #1 SMP PREEMPT_DYNAMIC Mon Dec 7 13:13:59 UTC 2026 x86_64 x86_64 x86_64 GNU/Linux
0011| - MemTotal 8189836 kB, MemAvailable 5022608 kB, 4 CPUs
0012| - Disk: /dev/mapper/rv 150G total, 111G used, 39G avail (75%)
0013| - Worktree: /home/hatch/workspace/p048-establishment-t001, branch p048-t001, base commit 9cb5a2ae7a2e17dcd3663eaf69aafc0a109dd774
0014| - Pre-existing Playwright browser cache at ~/.cache/ms-playwright (chromium-1228/1248/1254/1255 etc.), but this project must use a persistent project cache path (see below).
0015| 
0016| ## npm and browser environment
0017| 
0018| ```sh
0019| export npm_config_cache=$HOME/workspace/tmp-cache/npm TMPDIR=$HOME/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=$HOME/workspace/tmp-cache/playwright
0020| ```
0021| 
0022| ## Resolved versions
0023| 
0024| | Tool or dependency | Exact version |
0025| | --- | --- |
0026| | Node.js | v24.22.1 |
0027| | npm | 10.9.4 |
0028| | decimal.js | 10.6.0 |
0029| | papaparse | 5.7.1 |
0030| | react | 19.3.1 |
0031| | react-dom | 19.3.1 |
0032| | @playwright/test | 1.66.0 |
0033| | @types/node | 24.19.5 |
0034| | @types/papaparse | 5.5.2 |
0035| | @types/react | 19.3.3 |
0036| | @types/react-dom | 19.3.0 |
0037| | @vitejs/plugin-react | 5.2.0 |
0038| | typescript | 5.9.3 |
0039| | vite | 7.3.8 |
0040| | vitest | 5.1.2 |
0041| | playwright | 1.66.0 |
0042| 
0043| `package-lock.json` SHA-256 from `sha256sum`: `420bfd5bb16b730a11877c6afbbcad023860cb4b5573d6fcbbb2c59938847a4c`
0044| 
0045| ## Playwright browser
0046| 
0047| - `npx playwright --version` reported `Version 1.66.0` (exit 0).
0048| - `npx playwright install chromium` exited 0. Chromium `160.0.8195.19` (revision `1259`) is installed at `/home/hatch/workspace/tmp-cache/playwright/chromium-1259`.
0049| - The headless shell is installed at `/home/hatch/workspace/tmp-cache/playwright/chromium_headless_shell-1259`.
0050| 
0051| ## Gate results
0052| 
0053| | Command | Exit code | Result |
0054| | --- | --- | --- |
0055| | `npm ci --prefer-offline --no-audit --no-fund` | 0 | Clean install from the lockfile |
0056| | `npm run typecheck` | 0 | TypeScript check passed |
0057| | `npm run test` | 0 | 1 test file and 2 tests passed |
0058| | `npm run build` | 0 | Production build completed |
0059| 
0060| A one-off Playwright smoke check against the Vite preview at `http://127.0.0.1:4173` exited 0. Chromium rendered the production page and the page made 0 external requests. T001 has no Playwright test files.
0061| 
0062| ## Controller re-verification
0063| 
0064| The construction controller independently re-ran the acceptance gates (plain `npm ci`, `npm run typecheck`, `npm run test`, `npm run build`) — all exit 0, 2 tests passed in 1 file, lockfile SHA-256 unchanged at `420bfd5bb16b730a11877c6afbbcad023860cb4b5573d6fcbbb2c59938847a4c`. Full log: `evidence/test_logs/T001-gates.txt`. Fail-before evidence (gates failing with ENOENT before the skeleton existed): `evidence/test_logs/T001-fail-before.txt`.
````

## evidence/export_samples/findings.csv
SHA-256: 629300f301b23839e8aa26141afc0ee62af81a46d0d51dfbf8ffd57868d25712
Bytes: 2029
Lines: 2

````text
0001| id,category,code,status,severity,symbol,event_date,hypothesis,supporting_evidence,counter_evidence,alternatives,missing_evidence
0002| F-0001,DISTRIBUTION,,INDETERMINATE,LOW,SYNTH,2026-06-15,"SYNTH distribution ex-date 2026-06-15: observed Adj Close multiplier 0.958, total-distribution expectation 0.958 (ordinary 1.2, capital gain 3). Matching interpretations: TOTAL, UNKNOWN_COUNTED. The Dividends field semantics are undeclared, so the matching interpretation cannot be selected as the verdict.","DIST.ACTION_RECORD observed=cashDividend=1.2, ordinary=1.2, capitalGain=3, returnOfCapital=0, unknown=0 rows=actions.csv:2;actions.csv:3 :: Cash distribution records declare distributions on 2026-06-15; same-day records are merged. | DIST.ADJ_FACTOR observed=0.958 rows=prices.csv:3;prices.csv:4 :: F_prev = AdjClose/Close = 0.958 and F_ex = 1, so m_observed = F_prev/F_ex. | DIST.MULTIPLIER_MATCH observed=0.958 expected=0.958 rows=prices.csv:3;prices.csv:4 :: The observed multiplier matches the ordinary dividends plus capital-gain distributions counted once interpretation (1 - D/P_prev with D = 4.2). | DIST.MULTIPLIER_MATCH observed=0.958 expected=0.958 rows=prices.csv:3;prices.csv:4 :: The observed multiplier matches the ordinary, capital-gain, and unknown distributions counted once interpretation (1 - D/P_prev with D = 4.2).",DIST.MULTIPLIER_MISMATCH observed=0.958 expected=0.988 rows=prices.csv:3;prices.csv:4 :: The observed multiplier does not match the ordinary cash dividends only interpretation (residual 0.03). | DIST.MULTIPLIER_MISMATCH observed=0.958 expected=0.928 rows=prices.csv:3;prices.csv:4 :: The observed multiplier does not match the capital-gain distributions counted twice interpretation (residual 0.03).,The provider Adj Close semantics may differ from the declared semantics. | A distribution may be misclassified in the source records. | Close and Adj Close may come from different data vintages. | The ex-date may be misaligned with the price rows.,The Dividends field semantics are undeclared.
````

## evidence/export_samples/report.html
SHA-256: e14f0318d1358311708a22b0330f4088a602dac48374582ddcbe493ec62ae671
Bytes: 6925
Lines: 25

````text
0001| <!DOCTYPE html>
0002| <html lang="en">
0003| <head>
0004| <meta charset="utf-8">
0005| <title>ActionAudit report 2026-12-13T02:00:00.000Z</title>
0006| <style>body{font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#172432;background:#f4f6f8;margin:0;padding:2rem 1rem}main{max-width:60rem;margin:0 auto;background:#fff;border:1px solid #d5dce3;border-radius:.75rem;padding:2rem}h1{margin-top:0}h2{border-top:1px solid #d5dce3;padding-top:1.25rem}table{border-collapse:collapse;width:100%;margin:.5rem 0 1rem;font-size:.92rem}th,td{border:1px solid #d5dce3;padding:.4rem .6rem;text-align:left;vertical-align:top;word-break:break-word}th{background:#eef2f6}.muted{color:#55636f}.hash{font-family:monospace;font-size:.8rem;word-break:break-all}.finding{border:1px solid #d5dce3;border-radius:.5rem;padding:1rem 1.25rem;margin:1rem 0}.badge{color:#fff;font-size:.72rem;font-weight:700;padding:.15rem .5rem;border-radius:999px}.badge-consistent{background:#1a7f37}.badge-suspected_anomaly{background:#b45309}.badge-confirmed_inconsistency{background:#b91c1c}.badge-indeterminate{background:#6b7280}.evidence{list-style:none;padding:0}.evidence li{border:1px solid #d5dce3;border-radius:.375rem;padding:.5rem .75rem;margin:.5rem 0}.row-refs{font-family:monospace;font-size:.85rem}footer{color:#55636f;border-top:1px solid #d5dce3;margin-top:2rem;padding-top:1rem}</style>
0007| </head>
0008| <body>
0009| <main>
0010| <h1>ActionAudit report</h1>
0011| <p>Generated: 2026-12-13T02:00:00.000Z<br>Schema: actionaudit.report/v1<br>App version: 0.1.0</p>
0012| <h2>Summary (counts by status)</h2>
0013| <table><thead><tr><th>Status</th><th>Findings</th></tr></thead><tbody><tr><th>CONFIRMED_INCONSISTENCY</th><td>0</td></tr><tr><th>SUSPECTED_ANOMALY</th><td>0</td></tr><tr><th>CONSISTENT</th><td>0</td></tr><tr><th>INDETERMINATE</th><td>1</td></tr></tbody></table>
0014| <h2>Input manifest</h2>
0015| <table><thead><tr><th>Role</th><th>File</th><th>Rows</th><th>Bytes</th><th>SHA-256</th></tr></thead><tbody><tr><td>prices</td><td>prices.csv</td><td>4</td><td>264</td><td class="hash">7a50440526feca4d07aa26d41950b384cd10b98991230a1427df7b900ae0abd3</td></tr><tr><td>actions</td><td>actions.csv</td><td>2</td><td>211</td><td class="hash">5fffb9de03d59a6de002d52f8c06d66fcc5d3ae04f503cc834459bded7d461d0</td></tr></tbody></table>
0016| <h2>Audit configuration (declared bases and tolerances)</h2>
0017| <table><tbody><tr><th>price_basis</th><td>UNADJUSTED</td></tr><tr><th>volume_basis</th><td>UNADJUSTED</td></tr><tr><th>adj_close_semantics</th><td>TOTAL_RETURN_ADJUSTED</td></tr><tr><th>dividends_field_semantics</th><td>UNKNOWN</td></tr><tr><th>price_tolerance_pct</th><td>8</td></tr><tr><th>volume_support_tolerance_pct</th><td>45</td></tr><tr><th>session_price_tolerance_pct</th><td>0.1</td></tr><tr><th>session_volume_tolerance_pct</th><td>0.5</td></tr></tbody></table>
0018| <h2>Limitations</h2>
0019| <ul><li>Session labels are taken as given in the input and are never inferred.</li><li>Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.</li><li>Distribution multiplier matching uses a fixed 0.1% relative tolerance.</li><li>Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.</li><li>No external data is fetched; the audit uses only the supplied files.</li><li>Raw input data is not modified; the report only describes the supplied rows.</li></ul>
0020| <h2>Findings (1)</h2>
0021| <article class="finding"><h3>F-0001 <span class="badge badge-indeterminate">INDETERMINATE</span></h3><p class="muted">DISTRIBUTION · SYNTH · event 2026-06-15 · severity LOW</p><p class="hypothesis">SYNTH distribution ex-date 2026-06-15: observed Adj Close multiplier 0.958, total-distribution expectation 0.958 (ordinary 1.2, capital gain 3). Matching interpretations: TOTAL, UNKNOWN_COUNTED. The Dividends field semantics are undeclared, so the matching interpretation cannot be selected as the verdict.</p><h4>Supporting evidence</h4><ul class="evidence"><li><p><code>DIST.ACTION_RECORD</code></p><p><strong>Observed:</strong> cashDividend=1.2, ordinary=1.2, capitalGain=3, returnOfCapital=0, unknown=0</p><p><strong>Rows:</strong></p><ul class="row-refs"><li>actions.csv:2</li><li>actions.csv:3</li></ul><p>Cash distribution records declare distributions on 2026-06-15; same-day records are merged.</p></li><li><p><code>DIST.ADJ_FACTOR</code></p><p><strong>Observed:</strong> 0.958</p><p><strong>Rows:</strong></p><ul class="row-refs"><li>prices.csv:3</li><li>prices.csv:4</li></ul><p>F_prev = AdjClose/Close = 0.958 and F_ex = 1, so m_observed = F_prev/F_ex.</p></li><li><p><code>DIST.MULTIPLIER_MATCH</code></p><p><strong>Observed:</strong> 0.958</p><p><strong>Expected:</strong> 0.958</p><p><strong>Rows:</strong></p><ul class="row-refs"><li>prices.csv:3</li><li>prices.csv:4</li></ul><p>The observed multiplier matches the ordinary dividends plus capital-gain distributions counted once interpretation (1 - D/P_prev with D = 4.2).</p></li><li><p><code>DIST.MULTIPLIER_MATCH</code></p><p><strong>Observed:</strong> 0.958</p><p><strong>Expected:</strong> 0.958</p><p><strong>Rows:</strong></p><ul class="row-refs"><li>prices.csv:3</li><li>prices.csv:4</li></ul><p>The observed multiplier matches the ordinary, capital-gain, and unknown distributions counted once interpretation (1 - D/P_prev with D = 4.2).</p></li></ul><h4>Counter-evidence</h4><ul class="evidence"><li><p><code>DIST.MULTIPLIER_MISMATCH</code></p><p><strong>Observed:</strong> 0.958</p><p><strong>Expected:</strong> 0.988</p><p><strong>Rows:</strong></p><ul class="row-refs"><li>prices.csv:3</li><li>prices.csv:4</li></ul><p>The observed multiplier does not match the ordinary cash dividends only interpretation (residual 0.03).</p></li><li><p><code>DIST.MULTIPLIER_MISMATCH</code></p><p><strong>Observed:</strong> 0.958</p><p><strong>Expected:</strong> 0.928</p><p><strong>Rows:</strong></p><ul class="row-refs"><li>prices.csv:3</li><li>prices.csv:4</li></ul><p>The observed multiplier does not match the capital-gain distributions counted twice interpretation (residual 0.03).</p></li></ul><h4>Alternative explanations</h4><ul><li>The provider Adj Close semantics may differ from the declared semantics.</li><li>A distribution may be misclassified in the source records.</li><li>Close and Adj Close may come from different data vintages.</li><li>The ex-date may be misaligned with the price rows.</li></ul><h4>Missing evidence</h4><ul><li>The Dividends field semantics are undeclared.</li></ul></article>
0022| <footer><p>Generated locally by ActionAudit in your browser. This file makes no external requests and works fully offline. Your original input data was not modified (raw_data_modified: false). Row references use the 1-based physical line of each source file, header included, and each source file is identified by the SHA-256 in the input manifest.</p></footer>
0023| </main>
0024| </body>
0025| </html>
````

## evidence/export_samples/report.json
SHA-256: 278d8a82e3e77b7c0801e1b143382615eb640275bd7002dcd0b97763fa2cfd68
Bytes: 5577
Lines: 164

````text
0001| {
0002|   "schema_version": "actionaudit.report/v1",
0003|   "app_version": "0.1.0",
0004|   "created_at": "2026-12-13T02:00:00.000Z",
0005|   "input_manifest": [
0006|     {
0007|       "role": "prices",
0008|       "file_name": "prices.csv",
0009|       "sha256": "7a50440526feca4d07aa26d41950b384cd10b98991230a1427df7b900ae0abd3",
0010|       "bytes": 264,
0011|       "rows": 4
0012|     },
0013|     {
0014|       "role": "actions",
0015|       "file_name": "actions.csv",
0016|       "sha256": "5fffb9de03d59a6de002d52f8c06d66fcc5d3ae04f503cc834459bded7d461d0",
0017|       "bytes": 211,
0018|       "rows": 2
0019|     }
0020|   ],
0021|   "config": {
0022|     "price_basis": "UNADJUSTED",
0023|     "volume_basis": "UNADJUSTED",
0024|     "adj_close_semantics": "TOTAL_RETURN_ADJUSTED",
0025|     "dividends_field_semantics": "UNKNOWN",
0026|     "price_tolerance_pct": 8,
0027|     "volume_support_tolerance_pct": 45,
0028|     "session_price_tolerance_pct": 0.1,
0029|     "session_volume_tolerance_pct": 0.5
0030|   },
0031|   "summary": {
0032|     "consistent": 0,
0033|     "suspected_anomaly": 0,
0034|     "confirmed_inconsistency": 0,
0035|     "indeterminate": 1
0036|   },
0037|   "findings": [
0038|     {
0039|       "id": "F-0001",
0040|       "category": "DISTRIBUTION",
0041|       "status": "INDETERMINATE",
0042|       "severity": "LOW",
0043|       "symbol": "SYNTH",
0044|       "event_date": "2026-06-15",
0045|       "hypothesis": "SYNTH distribution ex-date 2026-06-15: observed Adj Close multiplier 0.958, total-distribution expectation 0.958 (ordinary 1.2, capital gain 3). Matching interpretations: TOTAL, UNKNOWN_COUNTED. The Dividends field semantics are undeclared, so the matching interpretation cannot be selected as the verdict.",
0046|       "supporting_evidence": [
0047|         {
0048|           "formula_id": "DIST.ACTION_RECORD",
0049|           "observed": "cashDividend=1.2, ordinary=1.2, capitalGain=3, returnOfCapital=0, unknown=0",
0050|           "row_refs": [
0051|             {
0052|               "file": "actions.csv",
0053|               "row": 2
0054|             },
0055|             {
0056|               "file": "actions.csv",
0057|               "row": 3
0058|             }
0059|           ],
0060|           "explanation": "Cash distribution records declare distributions on 2026-06-15; same-day records are merged."
0061|         },
0062|         {
0063|           "formula_id": "DIST.ADJ_FACTOR",
0064|           "observed": "0.958",
0065|           "row_refs": [
0066|             {
0067|               "file": "prices.csv",
0068|               "row": 3
0069|             },
0070|             {
0071|               "file": "prices.csv",
0072|               "row": 4
0073|             }
0074|           ],
0075|           "explanation": "F_prev = AdjClose/Close = 0.958 and F_ex = 1, so m_observed = F_prev/F_ex."
0076|         },
0077|         {
0078|           "formula_id": "DIST.MULTIPLIER_MATCH",
0079|           "observed": "0.958",
0080|           "expected": "0.958",
0081|           "row_refs": [
0082|             {
0083|               "file": "prices.csv",
0084|               "row": 3
0085|             },
0086|             {
0087|               "file": "prices.csv",
0088|               "row": 4
0089|             }
0090|           ],
0091|           "explanation": "The observed multiplier matches the ordinary dividends plus capital-gain distributions counted once interpretation (1 - D/P_prev with D = 4.2)."
0092|         },
0093|         {
0094|           "formula_id": "DIST.MULTIPLIER_MATCH",
0095|           "observed": "0.958",
0096|           "expected": "0.958",
0097|           "row_refs": [
0098|             {
0099|               "file": "prices.csv",
0100|               "row": 3
0101|             },
0102|             {
0103|               "file": "prices.csv",
0104|               "row": 4
0105|             }
0106|           ],
0107|           "explanation": "The observed multiplier matches the ordinary, capital-gain, and unknown distributions counted once interpretation (1 - D/P_prev with D = 4.2)."
0108|         }
0109|       ],
0110|       "counter_evidence": [
0111|         {
0112|           "formula_id": "DIST.MULTIPLIER_MISMATCH",
0113|           "observed": "0.958",
0114|           "expected": "0.988",
0115|           "row_refs": [
0116|             {
0117|               "file": "prices.csv",
0118|               "row": 3
0119|             },
0120|             {
0121|               "file": "prices.csv",
0122|               "row": 4
0123|             }
0124|           ],
0125|           "explanation": "The observed multiplier does not match the ordinary cash dividends only interpretation (residual 0.03)."
0126|         },
0127|         {
0128|           "formula_id": "DIST.MULTIPLIER_MISMATCH",
0129|           "observed": "0.958",
0130|           "expected": "0.928",
0131|           "row_refs": [
0132|             {
0133|               "file": "prices.csv",
0134|               "row": 3
0135|             },
0136|             {
0137|               "file": "prices.csv",
0138|               "row": 4
0139|             }
0140|           ],
0141|           "explanation": "The observed multiplier does not match the capital-gain distributions counted twice interpretation (residual 0.03)."
0142|         }
0143|       ],
0144|       "alternatives": [
0145|         "The provider Adj Close semantics may differ from the declared semantics.",
0146|         "A distribution may be misclassified in the source records.",
0147|         "Close and Adj Close may come from different data vintages.",
0148|         "The ex-date may be misaligned with the price rows."
0149|       ],
0150|       "missing_evidence": [
0151|         "The Dividends field semantics are undeclared."
0152|       ]
0153|     }
0154|   ],
0155|   "limitations": [
0156|     "Session labels are taken as given in the input and are never inferred.",
0157|     "Split windows use a 5-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.",
0158|     "Distribution multiplier matching uses a fixed 0.1% relative tolerance.",
0159|     "Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.",
0160|     "No external data is fetched; the audit uses only the supplied files.",
0161|     "Raw input data is not modified; the report only describes the supplied rows."
0162|   ],
0163|   "raw_data_modified": false
0164| }
````
EOF-NO-NEWLINE

## evidence/hashes/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## evidence/release/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## evidence/release/T014-freeze-gates.txt
SHA-256: 130fcf24797e1d9f2a68c59bf7d92213681e1ec0fdf2c86901e099afca7bcbc1
Bytes: 1039
Lines: 14

````text
0001| P048 T014 freeze gates (2026-12-13, coordinator-run on source commit 3bbd34e + freeze packaging tree)
0002| Environment: Linux x64 VM (restarted mid-run; gates re-run in full after restart), Node v24.22.1, npm 10.9.4, Python 3.12.3, Chromium 160.0.8195.19 (Playwright 1.66.0)
0003| npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright
0004| 
0005| npm run typecheck -> exit 0
0006| npm run test -> exit 0, 62 files / 749 tests passed
0007| npm run build -> exit 0
0008| npm run verify:fixtures -> exit 0 (AA-01..AA-08 oracle field-for-field, spec literals)
0009| npm run test:e2e -> exit 0, 18 passed
0010|   perf 50,000 daily: attempts 1534/1928/1701 ms, min 1534 ms (limit 5000) PASS
0011|   perf 250,000 intraday: attempts 3626/3628/5592 ms, min 3626 ms (limit 8000) PASS
0012| npm run package:release -> deterministic double-run, byte-identical (hashes in FREEZE.md)
0013| npm run verify:release -> exit 0, all checks PASS (see FREEZE.md)
0014| Clean-copy verification: see evidence/release/clean-copy/ (outside ZIP) and FREEZE.md.
````

## evidence/review/astra_evidence_round6.md (part 1/2)
SHA-256: 7613384a9c5b3de63e87d36481fb125d067e89ffe1161c4c1daf08783ee1b55e
Bytes: 117665
Lines: 1672
Part: 1/2, lines 1-286

````text
0001| # ActionAudit 0e2e141 · R6 本地行为测试原文
0002| 
0003| 样本名对应 round6.test.ts 中的 go 参数。时间统一为 2026-12-13T00:00:00.000Z。此处列业务 finding，validation 全文见 r6.json。数组依次为拒绝码、计数、解析、删除。
0004| 
0005| ## usable 
0006| 
0007| Manifest   prices 10, actions 1 
0008| 
0009| -  No intraday file was provided; session checks could not be performed.
0010| 
0011| ### F-0001 SPLIT CONSISTENT 
0012| 
0013| X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2). 
0014| 
0015| 
0016| **supportingEvidence**
0017| 
0018| - SPLIT.ACTION_RECORD · 2:1 · actions:a:2 · The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10.
0019| - SPLIT.PRICE_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median price ratio is within tolerance for the declared UNADJUSTED basis.
0020| - SPLIT.VOLUME_FACTOR · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The median volume ratio is within tolerance for the declared UNADJUSTED basis.
0021| 
0022| **counterEvidence**
0023| 
0024| - SPLIT.COUNTER_EVIDENCE_SCAN · none · actions:a:2 · The available factor comparisons yielded no counter-evidence.
0025| 
0026| **missingEvidence**
0027| 
0028| - The window and basis declarations are complete.
0029| 
0030| ## dropped 
0031| 
0032| Manifest   prices 10, actions 1 
0033| 
0034| -  No intraday file was provided; session checks could not be performed.
0035| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0036| 
0037| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0038| 
0039| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. 
0040| 
0041| 
0042| **supportingEvidence**
0043| 
0044| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0045| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0046| 
0047| **counterEvidence**
0048| 
0049| - SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD · split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
0050| - SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0051| 
0052| **missingEvidence**
0053| 
0054| - A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:a:2); the record was provided but dropped before the audit, so its ratio is unknown.
0055| - 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.
0056| 
0057| ## absent 
0058| 
0059| Manifest   prices 10, actions 0 
0060| 
0061| -  No intraday file was provided; session checks could not be performed.
0062| 
0063| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0064| 
0065| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 
0066| 
0067| 
0068| **supportingEvidence**
0069| 
0070| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0071| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0072| 
0073| **counterEvidence**
0074| 
0075| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0076| 
0077| **missingEvidence**
0078| 
0079| - A corporate action record for the suspected split is missing.
0080| 
0081| ## unknown 
0082| 
0083| Manifest   prices 10, actions 1 
0084| 
0085| -  No intraday file was provided; session checks could not be performed.
0086| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0087| 
0088| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0089| 
0090| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
0091| 
0092| 
0093| **supportingEvidence**
0094| 
0095| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0096| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0097| 
0098| **counterEvidence**
0099| 
0100| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2) · actions:a:2 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
0101| - SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:2 · actions:a:2 · 1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input.
0102| 
0103| **missingEvidence**
0104| 
0105| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:a:2).
0106| - 1 dropped row(s) may fall in the judged window (attribution unknown) and were dropped before the audit (MISSING_SYMBOL); the window input is incomplete.
0107| 
0108| ## rejected 
0109| 
0110| Manifest   prices 10, actions 1 
0111| 
0112| -  No intraday file was provided; session checks could not be performed.
0113| -  File actions:a was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.
0114| 
0115| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0116| 
0117| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record (the actions file is unavailable: MULTI_LAYER_HEADER). 
0118| 
0119| 
0120| **supportingEvidence**
0121| 
0122| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0123| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0124| 
0125| **counterEvidence**
0126| 
0127| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no usable split action record (actions file unavailable: MULTI_LAYER_HEADER) · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The actions file is unavailable, so no usable corporate action record can be consulted for this date and the jump cannot be confirmed as a split.
0128| 
0129| **missingEvidence**
0130| 
0131| - No usable corporate action record is available for the suspected split (the actions file is unavailable: MULTI_LAYER_HEADER); whether a split record exists cannot be determined.
0132| 
0133| ## mix 
0134| 
0135| Manifest   prices 10, actions 2 
0136| 
0137| -  No intraday file was provided; session checks could not be performed.
0138| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0139| 
0140| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0141| 
0142| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. 
0143| 
0144| 
0145| **supportingEvidence**
0146| 
0147| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0148| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0149| 
0150| **counterEvidence**
0151| 
0152| - SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD · split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
0153| - SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:3; INVALID_SPLIT_RATIO at actions:a:2 · actions:a:3, actions:a:2 · 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3), so the window medians were computed from incomplete input.
0154| 
0155| **missingEvidence**
0156| 
0157| - A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:a:2); the record was provided but dropped before the audit, so its ratio is unknown.
0158| - 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3) and were dropped before the audit (MISSING_SYMBOL, INVALID_SPLIT_RATIO); the window input is incomplete.
0159| 
0160| ## off 
0161| 
0162| Manifest   prices 10, actions 1 
0163| 
0164| -  No intraday file was provided; session checks could not be performed.
0165| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0166| 
0167| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0168| 
0169| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 
0170| 
0171| 
0172| **supportingEvidence**
0173| 
0174| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0175| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0176| 
0177| **counterEvidence**
0178| 
0179| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0180| - SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
0181| - SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:2 · actions:a:2 · 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0182| 
0183| **missingEvidence**
0184| 
0185| - A corporate action record for the suspected split is missing.
0186| - A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
0187| - 1 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO); the window input is incomplete.
0188| 
0189| ## offU 
0190| 
0191| Manifest   prices 10, actions 2 
0192| 
0193| -  No intraday file was provided; session checks could not be performed.
0194| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0195| 
0196| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0197| 
0198| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
0199| 
0200| 
0201| **supportingEvidence**
0202| 
0203| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0204| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0205| 
0206| **counterEvidence**
0207| 
0208| - SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN · split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:3) · actions:a:3 · Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol, so the jump cannot be confirmed as a split.
0209| - SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
0210| - SPLIT.DROPPED_ROWS · MISSING_SYMBOL at actions:a:3; INVALID_SPLIT_RATIO at actions:a:2 · actions:a:3, actions:a:2 · 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3), so the window medians were computed from incomplete input.
0211| 
0212| **missingEvidence**
0213| 
0214| - Whether a usable corporate action record exists for the suspected split cannot be determined (dropped action rows with unknown attribution: MISSING_SYMBOL at actions:a:3).
0215| - A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
0216| - 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3) and were dropped before the audit (MISSING_SYMBOL, INVALID_SPLIT_RATIO); the window input is incomplete.
0217| 
0218| ## offB 
0219| 
0220| Manifest   prices 10, actions 2 
0221| 
0222| -  No intraday file was provided; session checks could not be performed.
0223| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0224| 
0225| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0226| 
0227| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used. 
0228| 
0229| 
0230| **supportingEvidence**
0231| 
0232| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0233| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0234| 
0235| **counterEvidence**
0236| 
0237| - SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD · split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:3) · actions:a:3 · A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
0238| - SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT · dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2) · actions:a:2 · A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
0239| - SPLIT.DROPPED_ROWS · INVALID_SPLIT_RATIO at actions:a:2; INVALID_SPLIT_RATIO at actions:a:3 · actions:a:2, actions:a:3 · 2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0240| 
0241| **missingEvidence**
0242| 
0243| - A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:a:3); the record was provided but dropped before the audit, so its ratio is unknown.
0244| - A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.
0245| - 2 dropped row(s) fall in the judged window and were dropped before the audit (INVALID_SPLIT_RATIO, INVALID_SPLIT_RATIO); the window input is incomplete.
0246| 
0247| ## outside 
0248| 
0249| Manifest   prices 10, actions 1 
0250| 
0251| -  No intraday file was provided; session checks could not be performed.
0252| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0253| 
0254| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0255| 
0256| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record. 
0257| 
0258| 
0259| **supportingEvidence**
0260| 
0261| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
0262| - SPLIT.HYPOTHESIS.VOLUME_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median volume ratio weakly corroborates the candidate split ratio; volume corroboration alone cannot confirm a split.
0263| 
0264| **counterEvidence**
0265| 
0266| - SPLIT.HYPOTHESIS.NO_ACTION_RECORD · no split action record · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
0267| 
0268| **missingEvidence**
0269| 
0270| - A corporate action record for the suspected split is missing.
0271| 
0272| ## offSym 
0273| 
0274| Manifest   prices 10, actions 1 
0275| 
0276| -  No intraday file was provided; session checks could not be performed.
0277| -  File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.
0278| 
0279| ### F-0001 SPLIT SUSPECTED_ANOMALY 
0280| 
0281| X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). 
0282| 
0283| 
0284| **supportingEvidence**
0285| 
0286| - SPLIT.HYPOTHESIS.PRICE_RATIO · 2 · prices:p:2, prices:p:3, prices:p:4, prices:p:5, prices:p:6, prices:p:7, prices:p:8, prices:p:9, prices:p:10, prices:p:11 · The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
````

