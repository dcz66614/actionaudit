## evidence/review/astra_output_round8.txt (part 4/4)
SHA-256: 341cfa154ac1b3e21cc70e8d588c7e1605a3f461ef311a17c3d3cebcfdfe01eb
Bytes: 319768
Lines: 4700
Part: 4/4, lines 4200-4700

````text
4200| | 单组明确币种冲突 | 1 | 正向检查不可计算表达和负值矛盾禁用，有效 |
4201| | 组内可比而区间币种冲突 | 1 | 检查 D 保留、乘数禁用，有效 |
4202| | 真实零组和完整联合比较 | 1 | 精确检查 2、3、0 三个 D 及对应乘数，有效 |
4203| | ROC 删行、完整 D 与可证负值共存 | 1 | 同时检查证据和 I，有效 |
4204| | 同币种负值 | 1 | 检查完整 `derivedOrdinary=-1`，有效 |
4205| | 三重联合阻断原因 | 1 | 精确检查组别、原因和禁止比较句，有效 |
4206| | 现金、资本利得、未知类型三种删行 | 3 | 检查未知类别和无错误 contradiction，有效 |
4207| | 同日现金与 ROC 两种限定 | 2 | 同时检查三个呈现位置，有效 |
4208| | 区间级 DROPPED_ACTION | 1 | 检查区间措辞及异日说明，有效 |
4209| | 他日多行两类引导方式 | 2 | 对复数和大小写有效 |
4210| | 有记录、无记录两种 may-fall 价格 | 2 | 对两个调用点有效 |
4211| | 异日 unresolved symbol 集合 | 1 | 同时验证引用身份、日期和措辞，有效 |
4212| 
4213| 17 项都验证了实际规格属性。未覆盖的关键维度是同类混币、空币种继承、可用行金额缺失的核心 API、内部 `distributionAmount` 有效性，以及类型未知行对拆股剥离公式的影响。
4214| 
4215| ### 3.3 K-01 对齐不退化
4216| 
4217| | 抽查 | 测试位置 | 结果 |
4218| |---|---|---|
4219| | 末列未终止引号、字段数相等 | `repro-r5-coordinator.test.ts:79`，Q1 | X 降级到 I，Y 保持 CONSISTENT |
4220| | 早引号，字段数小于表头 | `repro-r4-astra.test.ts:163`，F | 未误采用表面前缀 |
4221| | 字段数大于表头 | `repro-r5-coordinator.test.ts:88`，Q2 | X、Y 均降级 |
4222| | 可靠前缀的 CONFIRMED 降级 | `repro-r5-coordinator.test.ts:159`，Q17 | 仅相关 symbol 降级 |
4223| 
4224| 代码依据为 `src/io/csv.ts:575–584、594–614`。
4225| 
4226| ```ts
4227| const alignmentProvable =
4228|   detail?.swallowed !== true && fieldCount === header.length;
4229| ```
4230| 
4231| 并且字段索引必须严格小于 `unterminatedFieldIndex`。
4232| 
4233| **正确。fix-7 没有修改 csv.ts，对齐判定未退化。**
4234| 
4235| ### 3.4 确定性序列化
4236| 
4237| 本轮验证了两个层次。
4238| 
4239| - `audit.test.ts:198–213` 原有测试使用同一 createdAt 两次独立运行，并检查时间变化只影响相应输出位置。
4240| - 38 组补充 Worker 测试分别运行两次，将报告时间统一为同一个固定值，再调用 `serializeReport` 比较完整字符串，全部字节一致。后者验证除时间注入之外的整个输出路径。
4241| 
4242| | 维度 | 代码证据 | 判断 |
4243| |---|---|---|
4244| | finding 排序 | `audit.ts:55–70、215` | 明确比较 category、symbol、日期及引用 |
4245| | ID 分配 | `audit.ts:72–74、216` | 排序后按索引分配 |
4246| | manifest 顺序 | `audit.ts:167–170、222` | 角色顺序和文件名确定 |
4247| | 输出键序 | `src/io/export.ts:52–110`；`export.test.ts:86–110` | 显式构造并有回归 |
4248| | 四个类别 | D:473–476 | 固定调用顺序 |
4249| | 币种集合 | D:968 | 输出前使用 `sort(compareText)` |
4250| | 异日日期名单 | S:873–875 | 去重后排序 |
4251| | 他日分组 | D:376–385 | 明确按日期排序 |
4252| | 理论否定日期 | D:505–508、1114、1213–1216 | 基于确定的组别顺序 |
4253| | 行身份列表 | D:387–388、1128–1147 | 相同输入按确定迭代顺序生成 |
4254| 
4255| **正确，未发现 fix-7 新呈现引入非确定性。**
4256| 
4257| ### 3.5 性能门禁证明力
4258| 
4259| 检查了 `tests/privacy/perf.spec.ts` 和 `scripts/gen-perf-data.mjs`。
4260| 
4261| | 项目 | 代码证据 | 结论 |
4262| |---|---|---|
4263| | 50k daily | perf.spec.ts:99–112 | manifest 精确要求 50000 行，限额 5000ms |
4264| | 250k intraday | perf.spec.ts:114–128 | manifest 精确要求 prices 2500、intraday 250000，限额 8000ms |
4265| | 植入异常 | gen-perf-data.mjs:38–51；perf.spec.ts:70–73、124 | 250k 组植入价格 100→50，要求可见 SPLIT finding |
4266| | 50k 异常 | gen-perf-data.mjs:27–35 | 均一价格样本，没有植入异常，因此该组没有要求 SPLIT finding |
4267| | 三次尝试 | perf.spec.ts:84–96 | 保存每次原始耗时、负载和 min，按最小值判限 |
4268| | 防止仅运行价格文件 | perf.spec.ts:49–70 | 等待各输入完成映射，计时后再验证各 role 行数 |
4269| 
4270| **原有 R-25 门禁未退化。** 250k 的异常断言使用可见 SPLIT 类别，并没有精确锁定植入日期和比例。当前场景只有一个刻意植入的拆股样式跳变，具有实际证明力。
4271| 
4272| 但需要明确，此门禁没有覆盖大量分配行动和删行。
4273| 
4274| D:1199–1206 对每个 group 调用 `buildCheck`。D:460–476 在每次调用中再次遍历 cluster 全部组，并针对每组重新过滤删行。设同一区间有 \(g\) 个组、\(d\) 个相关删行，则这里的最坏扫描量包含：
4275| 
4276| \[
4277| O(g^2d)
4278| \]
4279| 
4280| 此外，D:1107–1110 为每条可确定删行调用 `groups.some`，本身也存在组别与删行的乘积扫描。
4281| 
4282| 四种类别数量是常数，但参与分类的行集合不是常数。fix7 之前已经存在嵌套组别分类，当前实现没有消除该复杂度。既有性能门禁没有行动文件，无法证明这部分性能。
4283| 
4284| 本轮没有重新执行浏览器性能测试，也没有测得违反冻结时限的实际样本。故此处记录为**已确认的复杂度与覆盖限制**，不另报实际性能超限。FIX7 提交保留的日志也不足以独立重建协调员当次三次原始 attempts。
4285| 
4286| ---
4287| 
4288| ## 4. 新发现
4289| 
4290| ### G-01 · P0 · 未声明币种参与确定性公式及结论
4291| 
4292| **位置**
4293| 
4294| - `src/io/csv.ts:797、814`
4295| - D:479–486、500、505–508、521–525、576–583、316–367
4296| - E:258–281
4297| 
4298| **触发条件**
4299| 
4300| 价格使用 EUR，其他配置采用上述完整声明。
4301| 
4302| ```csv
4303| symbol,date,open,high,low,close,adj_close,volume,currency
4304| X,2026-03-09,100,100,100,100,98,1,EUR
4305| X,2026-03-13,100,100,100,100,100,1,EUR
4306| ```
4307| 
4308| 分别执行三组行动数据。
4309| 
4310| ```csv
4311| X,2026-03-10,cash_dividend,2,,,
4312| X,2026-03-10,capital_gain_distribution,3,,,EUR
4313| ```
4314| 
4315| ```csv
4316| X,2026-03-10,cash_dividend,2,,,
4317| X,2026-03-10,capital_gain_distribution,1,,,EUR
4318| ```
4319| 
4320| ```csv
4321| X,2026-03-10,cash_dividend,4,,,
4322| X,2026-03-10,capital_gain_distribution,1,,,EUR
4323| ```
4324| 
4325| **期望行为**
4326| 
4327| 根据 §6.3、§6.5、§7.4 和计划 §0 的公式可证性要求，未声明金额的币种如果没有明确继承依据，就不能证明它与 EUR 金额、EUR 价格共享计价基础。
4328| 
4329| **本地行为测试**
4330| 
4331| 通过 `handleAuditRequest` 导入以上数据，读取 DISTRIBUTION finding。
4332| 
4333| | 输入 | 实际输出 |
4334| |---|---|
4335| | 空币种 2，EUR 3 | `cashDividend=2, capitalGain=3, derivedOrdinary=-1` |
4336| | 空币种 2，EUR 1 | `CONSISTENT`，`total-distribution expectation 0.98` |
4337| | 空币种 4，EUR 1 | `CONFIRMED_INCONSISTENCY`，`total-distribution expectation 0.96` |
4338| 
4339| 后两项还出现：
4340| 
4341| > The distribution inputs and semantics declarations are complete.
4342| 
4343| **根因**
4344| 
4345| `subtractionCurrencies` 和区间 `currencies` 都忽略 undefined。集合中只有 EUR 时，程序直接获得比较资格，没有证明未声明行也采用 EUR。
4346| 
4347| `docs/DATA_DICTIONARY.md:125、139` 表明 currency 是可选字段。可选不自动证明继承规则。当前源码及核查到的规格引用没有提供这种规则。
4348| 
4349| **严重度依据**
4350| 
4351| 本轮已实际得到正反两个方向的确定性结论，符合用户给出的 P0 定义。
4352| 
4353| **修复优先级：第一。** 建议先明确币种继承契约，区分全部未声明、部分未声明、明确一致及明确冲突。至少不能让部分未声明的金额在没有可证继承政策时直接进入确定性结论。
4354| 
4355| ---
4356| 
4357| ### G-02 · P1 · 分类金额在币种门禁之前已经跨币种相加
4358| 
4359| **位置**
4360| 
4361| D:145–149、414–417、462–463、479–500、510、693–697、804–814；E:278–280。
4362| 
4363| **触发条件**
4364| 
4365| ```csv
4366| X,2026-03-10,cash_dividend,2,,,USD
4367| X,2026-03-10,cash_dividend,3,,,EUR
4368| X,2026-03-10,capital_gain_distribution,1,,,USD
4369| ```
4370| 
4371| 同样将前两行替换为资本利得、ROC 或 unknown_cash_distribution，可触发对应类别问题。
4372| 
4373| **期望行为**
4374| 
4375| 根据 §6.3、§6.5、§7.4 和 K-03，原始金额可以按币种分别陈述，跨币种的类别总和不能呈现为单个确定数值。
4376| 
4377| **本地行为测试**
4378| 
4379| 通过 Worker 分别运行四类混币和 ORDINARY_ONLY 对照。
4380| 
4381| | 类别 | 实际错误输出 |
4382| |---|---|
4383| | cash_dividend | `cashDividend=5` |
4384| | capital_gain_distribution | `capitalGain=5` |
4385| | return_of_capital | `returnOfCapital=5`，另有 `DIST.RETURN_OF_CAPITAL observed=5` |
4386| | unknown_cash_distribution | `unknown=5` |
4387| | ORDINARY_ONLY 的 cash_dividend | `cashDividend=5, ordinary=5` |
4388| 
4389| 同一 finding 还会说明：
4390| 
4391| > Conflicting currencies (EUR, USD) prevent comparing amounts with prices.
4392| 
4393| 报告没有给出分类金额和币种之间的对应关系。即便原始 H-01 的两个不同行类型没有同类相加，输出的币种集合也不能证明哪个金额属于哪个币种。
4394| 
4395| **根因**
4396| 
4397| `amountOf` 先按 `actionType` 过滤，再直接 `sumDecimals`。D:479–486 的币种判断发生在聚合之后。ORDINARY_ONLY 还可经 D:510 绕过普通金额的可比性表达。
4398| 
4399| **修复建议**
4400| 
4401| 按类别和币种共同建模。只有该类别自身可比时，才生成单一类别总额。不可比时保留分币种原始数值和 RowRef，并禁止相关派生普通金额。
4402| 
4403| ---
4404| 
4405| ### G-03 · P1 · 核心层可用记录缺金额仍被零代入，形成相互矛盾的证据
4406| 
4407| **位置**
4408| 
4409| D:145–149、464–471、500、510–511、691–711、942–944、989–1006。
4410| 
4411| **触发条件**
4412| 
4413| 直接调用公开核心函数 `checkDistributionEvents`，提供同日两条 CorporateAction：
4414| 
4415| ```text
4416| cash_dividend             cashAmount = undefined
4417| capital_gain_distribution cashAmount = 3
4418| ```
4419| 
4420| 配置为 INCLUDES。
4421| 
4422| **期望行为**
4423| 
4424| 依据 §6.3、§7.4 和 K-03，现金总额未知，资本利得 3 可证，普通金额未知。不得把缺失现金当作零。
4425| 
4426| **本地行为测试**
4427| 
4428| 本轮直接运行核心 API 的结果：
4429| 
4430| ```text
4431| cashDividend=0, ordinary=-3, capitalGain=3,
4432| returnOfCapital=0, unknown=0
4433| ```
4434| 
4435| 同一对象的 `missingEvidence` 同时包含：
4436| 
4437| > A cash distribution record is missing its cash amount.
4438| 
4439| > Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash total is unknown because a usable record is missing its cash amount.
4440| 
4441| **根因**
4442| 
4443| D:148 对缺金额使用 `?? new Decimal(0)`。虽然类别完整性会识别缺失，D:510 的 `ordinaryComputable` 没有要求金额完整，D:698 的限定也只考虑被删行。
4444| 
4445| **可达性说明**
4446| 
4447| 正常 Worker 流程中，`validate.ts:133–136` 会首先把此类记录作为验证失败处理。因此本次明确确认的是核心 API 证据契约缺陷，尚未证明可经正常 CSV Worker 路径得到同一未限定的错误结论。
4448| 
4449| **修复建议**
4450| 
4451| 将可用行本身的金额缺失传递给分类金额和普通金额的呈现条件，单独区分零、缺失、可用行小计。
4452| 
4453| ---
4454| 
4455| ### G-04 · P1 · theoryBroken 阻止了乘数，却仍向核心消费方返回不可证的 distributionAmount
4456| 
4457| **位置**
4458| 
4459| D:43–44、158–168、188–203、576–580、1036–1042。
4460| 
4461| **触发条件**
4462| 
4463| 核心层使用两组现金可见记录：
4464| 
4465| ```text
4466| 2026-03-10 C4、G3，同日另有可靠 C 删行
4467| ```
4468| 
4469| 以及：
4470| 
4471| ```text
4472| 2026-03-10 C4、G3，同日另有可靠 U 删行
4473| ```
4474| 
4475| 另以 C2、G3 的已否定理论作对照。
4476| 
4477| **期望行为**
4478| 
4479| §6.3、§7.4、K-03 要求按公式真正使用的分量控制确定性金额。现金总额可能追加时，不能将当前可用小计作为完整 D。U 未知时，依赖 U 的 UNKNOWN_COUNTED 解释不能获得完整 D。
4480| 
4481| **本地行为测试**
4482| 
4483| 直接读取 `checkDistributionEvents(...).interpretations`。
4484| 
4485| | 输入 | ORDINARY_ONLY | TOTAL | DOUBLE_COUNT | UNKNOWN_COUNTED |
4486| |---|---:|---:|---:|---:|
4487| | C4、G3、C× | 1 | 4 | 7 | 4 |
4488| | C4、G3、U× | 1 | 4 | 7 | 4 |
4489| | C2、G3，理论已否定 | -1 | 2 | 5 | 2 |
4490| | 核心层 C 缺金额、G3 | -3 | 0 | 3 | 0 |
4491| 
4492| 上述场景所有理论乘数均缺省，累计理论链也正确断开。但 `distributionAmount` 是确定的 Decimal，既没有有效性标记，也没有“仅可用记录小计”限定。
4493| 
4494| **根因**
4495| 
4496| D:191 在 `theoryComputable` 判断之前无条件生成 `distributionAmount`。D:578–580 仅对明确币种冲突提供真正缺省的金额。
4497| 
4498| **影响范围**
4499| 
4500| 当前报告层 MATCH/MISMATCH 消费路径会检查乘数，因此上述错误金额没有全部泄漏至最终 JSON 报告。不过 `DistributionCheck` 的直接消费方能够读到不可证的确定值，属于核心公式证明力缺口。
4501| 
4502| **修复建议**
4503| 
4504| 分别定义每一种解释的金额依赖和语义有效性。完整性不满足时令 `distributionAmount` 缺省；如需保留诊断小计，应使用含义明确的独立字段。
4505| 
4506| ---
4507| 
4508| ### G-05 · P1 · 类型不可靠行动删行没有传播至拆股剥离公式
4509| 
4510| **位置**
4511| 
4512| D:544–572、720–735、1093–1097、1149–1163；S:247–259；E:263–265。
4513| 
4514| **触发条件**
4515| 
4516| ```csv
4517| X,2026-03-10,cash_dividend,2,,,USD
4518| X,2026-03-10,mistyped,1,,,USD
4519| X,2026-03-10,stock_split,,2,1,USD
4520| ```
4521| 
4522| 使用前述观测乘数为 0.98 的价格数据。
4523| 
4524| **期望行为**
4525| 
4526| 根据 §6.2、§6.3、§6.5、§7.4 及逐字段可靠性契约，不可靠的 action_type 可能是现金类，也可能是拆股类。只要可能还有被删拆股因子，就不能将已知 2:1 因子当作完整因子积。
4527| 
4528| **本地行为测试**
4529| 
4530| Worker 输出的假设文本包含：
4531| 
4532| > distribution multiplier after stripping the in-interval split factor 1.96
4533| 
4534| 并生成：
4535| 
4536| ```text
4537| DIST.SPLIT_FACTOR_STRIPPED
4538| observed = 1.96
4539| ```
4540| 
4541| 同一 finding 的 DROPPED_ACTION 已引用：
4542| 
4543| ```text
4544| UNKNOWN_ACTION_TYPE at actions:actions.csv:3
4545| ```
4546| 
4547| 该 finding 保持 INDETERMINATE，但是剥离乘数表现为确定数值。
4548| 
4549| **根因**
4550| 
4551| S:247–259 对类型不可靠行保守地认为它可能影响拆股窗口。分配侧 D:1093–1097 将其划入 `cashDropped`，而 `splitDropped` 只接纳可靠、已识别的拆股类型。
4552| 
4553| D:571 于是得到 `splitFactorUnknown=false`，已有拆股因子积被视为完整。
4554| 
4555| **修复建议**
4556| 
4557| 将类型不确定的行动行同时传递给所有可能依赖该类型的公式，确保两类作用域分别使用可靠日期和 symbol 判断。保留原始 `mObserved`，完整剥离结果应标未知。检查相应观测累计链是否需要同步断开。
4558| 
4559| ---
4560| 
4561| ### G-06 · P2 · FIX7_REPORT 对真实零组的定义与实际公式不符
4562| 
4563| **位置**
4564| 
4565| - `05_code_review/FIX7_REPORT.md:20`
4566| - D:158–168、500、742–744
4567| - F:92–104
4568| 
4569| **报告表述**
4570| 
4571| > 真实零组（现金=资本利得）保留 D=0。
4572| 
4573| **本地行为测试**
4574| 
4575| ```csv
4576| X,2026-03-10,cash_dividend,2,,,USD
4577| X,2026-03-10,capital_gain_distribution,2,,,USD
4578| X,2026-03-11,cash_dividend,3,,,USD
4579| ```
4580| 
4581| 实际：
4582| 
4583| ```text
4584| cashDividend=2, ordinary=0, capitalGain=2
4585| 2026-03-10: D=2, multiplier=0.98
4586| ```
4587| 
4588| 这符合 §6.3 的解释公式：
4589| 
4590| \[
4591| ordinary = cash-capitalGain
4592| \]
4593| 
4594| \[
4595| D_{\text{TOTAL}} = ordinary+capitalGain = cash
4596| \]
4597| 
4598| F:92–104 中真正的 D=0 来自只有 ROC 的 03-12 组。
4599| 
4600| **裁定**
4601| 
4602| 程序与测试正确，修复报告和本轮请求中沿用的示例口径错误。这个差异容易导致下一轮引入错误的零值断言。
4603| 
4604| **修复建议**
4605| 
4606| 修正文档，将 ordinary=0 与 TOTAL D=0 分列说明。无需改动当前正确的公式测试。
4607| 
4608| ---
4609| 
4610| ### G-07 · P3 · 修复后的他日子句外围仍混用单复数
4611| 
4612| **位置**
4613| 
4614| D:833–842、945–950。
4615| 
4616| **触发条件**
4617| 
4618| 只有一条确定现金删行，例如：
4619| 
4620| ```csv
4621| X,2026-03-10,cash_dividend,2,,,USD
4622| X,2026-03-10,cash_dividend,bad,,,USD
4623| ```
4624| 
4625| **本地行为测试**
4626| 
4627| 实际 `missingEvidence` 为：
4628| 
4629| > 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash amounts for 2026-03-10 are unknown.
4630| 
4631| `falls` 与 `were` 在同一主语下不一致。DROPPED_ACTION 也有同类表达。
4632| 
4633| **期望行为**
4634| 
4635| 依据 §7.4 的证据可读性要求，单数记录使用 `row … falls … was dropped`，复数记录使用 `rows … fall … were dropped`。
4636| 
4637| H-08 原始针对的其他日期记录子句已经修复，本项属于其外围的独立模板问题。
4638| 
4639| ---
4640| 
4641| ## 5. 已查无发现项
4642| 
4643| 以下路径本轮已经核实，后续可保留作为回归基线。
4644| 
4645| 1. **明确异币种的现金与资本利得相减。** 原始 H-01 反例已消除。
4646| 2. **明确币种冲突时 interpretations 的 undefined 消费。** MATCH、MISMATCH、资本利得 verdict 及理论累计链未发现缺省金额回落为零的路径。
4647| 3. **被否定理论在 INTERVAL_JOINT 中作为有效零事件。** 原反例已消除。
4648| 4. **同币种负值及双负值的有效证据。** 数值、所属日期、理论否定原因正确。
4649| 5. **仅 ROC 删行时恢复负值矛盾。** 事实恢复没有导致 INDETERMINATE 误升。
4650| 6. **可靠日期排除本组、日期不可靠保守扩大。** 四类现金覆盖符合最小作用域。
4651| 7. **ACTION_RECORD、ROC、假设文本三处 usable-only 限定。** 已按各自依赖范围隔离。
4652| 8. **异日 symbol 未决集合。** observed、hypothesis、explanation、missingEvidence 和引用范围在检查场景内一致。
4653| 9. **当日候选与异日候选并存。** 能回落标准 unknown。
4654| 10. **未提供、不可用、被删行动文件的区分。** 本轮没有发现直接互斥陈述。
4655| 11. **两处中位数输入证据。** 行动删行、certain 价格删行、may-fall 价格删行和完整窗口外对照均正确。
4656| 12. **H-07 和 H-08 原始子集身份与复数表达。**
4657| 13. **整体金额完整性旧、新逻辑等价性。**
4658| 14. **AA-01 至 AA-08、K-01、R7 迁移及既有断言完整性。**
4659| 15. **确定性排序、ID、manifest、JSON 键序及新增呈现。**
4660| 16. **原有性能门禁限额及 min-of-3 机制。** 不包含大量行动组和删行的性能证明。
4661| 
4662| ---
4663| 
4664| ## 6. 总评与修复优先级
4665| 
4666| | 严重度 | ID | 数量 |
4667| |---|---|---:|
4668| | P0 | G-01 | 1 |
4669| | P1 | G-02、G-03、G-04、G-05 | 4 |
4670| | P2 | G-06 | 1 |
4671| | P3 | G-07 | 1 |
4672| | **合计** | | **7** |
4673| 
4674| ### 建议 fix-8 分组
4675| 
4676| **第一优先级 — G-01、G-02，统一金额计价基础。**
4677| 
4678| 先确定空币种继承规则，再将可比性检查前移至各类别聚合阶段。避免分类合计、普通金额、理论 D 和最终结论使用不同的币种资格标准。
4679| 
4680| **第二优先级 — G-03、G-04，统一公式分量完整性。**
4681| 
4682| 覆盖 Worker 与核心 API。每个派生金额都应能区分完整值、可用行小计、未知值以及已被语义否定的解释。保留可证的独立分量。
4683| 
4684| **第三优先级 — G-05，补齐类型不可靠行的拆股因子传播。**
4685| 
4686| 统一拆股审计与分配审计对未知行动类型的可能性判断，并覆盖已知拆股和不确定拆股候选并存时的剥离结果与累计链。
4687| 
4688| **第四优先级 — G-06、G-07，纠正公式说明和外围模板。**
4689| 
4690| 保留现有真实零组测试，同时补充“普通金额为零、TOTAL D 非零”的明确对照。
4691| 
4692| 性能方面，建议保留现有 50k/250k 门禁，另外测量包含大量同区间 ex-date 与被删行动行的输入，并保存原始 attempts。当前没有证据证明该路径已违反时间限额。
4693| 
4694| ### 最终裁定
4695| 
4696| **NO-GO。**
4697| 
4698| fix-7 的 462 项单测全部通过，R7 原始缺陷修复有效，测试迁移及断言完整性也得到独立确认。当前阻止冻结的主要原因是金额可比性仍有确定性结论反例，以及辅助公式和核心返回值仍存在证据超出可证明范围的路径。
4699| 
4700| 按照 P0/P1 均为零方可冻结的标准，建议完成 fix-8 后再进行定向复审。
````

## evidence/review/astra_output_round9.txt (part 1/3)
SHA-256: aa1c594a19f13bd140c553d3141d67fced0596c2f9a54fe5bda9103619c1df00
Bytes: 305498
Lines: 4611
Part: 1/3, lines 1-970

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r9
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26e69-d68e-70e2-a296-4fe15e23b6bb
0011| --------
0012| user
0013| # P048 ActionAudit — T013 Round 9 定向复审请求
0014| 
0015| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0016| 
0017| ## 背景
0018| 
0019| - 被审 commit：`cfb8296`（分支 p048-r9；fix-8 两 commit 已合并：`27794e4` fix8-1 统一计价基础、`c71886c` fix8-2 分量完整性与模板）。审查轮次收敛：R1 P0×7 → R5–R7 P0=0 → R8（11 条裁定 FIXED 10 / PARTIALLY_FIXED 1：K-03；新发现 G-01–G-07 全 CONFIRMED，P0×1、P1×4、P2×1、P3×1）→ fix-8 已修复 G-01–G-07，断言改写 1 处（repro-r4 单行场景覆盖动词 fall→falls，强度不变），repro-r8 18 项原样转绿并迁入 tests/unit/，另新增 33 项 fix8 回归，合计 513 项单测 + 18 项 e2e。
0020| - 必读：`05_code_review/REVIEW_REPORT_R8.md`（R8 裁定、G-01–G-07 明细与期望、§7 修复优先级）、`05_code_review/FIX8_REPORT.md`（fix-8 逐条修复说明、币种四情形契约、回归迁移映射、1 处断言改写声明、§5 六项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-8 裁定原文与合并记录）、`docs/DATA_DICTIONARY.md`「Currency basis contract (fix-8)」节、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R8 报告各 G 项期望与 `05_code_review/astra_final_round8.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round8.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
0021| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。
0022| - fix-8 通则（本轮审查主线）：**计价基础与公式分量完整性统一**——未声明币种 = 计价基础未证实（按四情形建模，全部未声明的共同基础假设须在数据字典明示）；公式分量缺失 = 分量未知传播；逐条审查同族生成点，不只修报告点名处。fix-8 具体机制（请以代码为准逐项核对，不要把 FIX8_REPORT 自述当证据）：① 币种四情形契约——参与者 = 进入公式的金额行（cashAmount 已定义者），缺席类别贡献中性零、非参与者；比较全域 = 区间金额行 + 价格行；全部未声明 → 共同未声明基础假设、确定性公式成立；部分未声明 → 基础未证实；已声明一致 → 基础已证；已声明冲突 → 基础未证实。② subtractionComparable 改按参与者全集判定（已声明币种 ≤1 且（无未声明参与者，或全域未声明）才可相减）；priceComparisonProven 要求全域未声明，或全部金额行与全部价格行已声明同一币种；computable 与 theoryBroken 改以 priceComparisonProven 为门；missingEvidence 点名未声明行身份（role:fileName:row，含价格行未声明情形）；已声明冲突时保留 Conflicting currencies 句并追加未声明行点名；内部可比组（EUR 现金 < EUR 资本利得 vs USD 价格）的负值矛盾仍可证，价格比较单独被门禁——相减可证性与价格比较可证性分开建模。③ 类别呈现按类别自身币种可比性——可比才呈现单一总额，不可比呈现分币种明细（如 cashDividend=USD 2 + EUR 3、未声明组标 undeclared），跨组不呈现合计；DistributionCheck 新增 categoryPresentations、ordinaryUncomputableReason、currencyBasisProven；ACTION_RECORD、RETURN_OF_CAPITAL（触发改任一 ROC 金额行 >0）、假设文本资本利得部分统一走呈现层；ordinary 不可算原因分三档（已声明冲突保留原文 not computable (conflicting currencies)、部分未声明点名行身份、缺金额）；INTERVAL_JOINT 逐组 D 保留内部可比组的数值 D、乘数按 priceComparisonProven 门禁；interpretations 的 distributionAmount 先按币种/价格基础门禁。④ 拆股窗口币种基础同族门禁——窗口价格行币种基础未证（已声明 >1，或已声明 ≥1 且有未声明行）时 checkSplitWindow 价格侧 supported 置 undefined、比值与期望收盘价不呈现、结论 INDETERMINATE，证据 SPLIT.CURRENCY_BASIS_UNPROVEN 点名行；无记录假设同理（SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN、结论 INDETERMINATE、不再发 split-like-jump code、假设文本不作 split-like 断言）；session 检查无币种字段，无同族面。⑤ 缺金额呈现——类别呈现对缺金额行改 unknown / unknown (usable subtotal X)（X 为可比时的可用小计或分币种明细），零/缺失/可用小计三者分开；ordinaryComputable 增加缺金额门（INCLUDES 查现金+资本利得、否则查现金），不可算原因首档 not computable (missing amount for <行身份>)；ACTION_RECORD 解释逐类别点名缺金额行；删行造成的不完整保留既有 usable records only 限定口径不变。⑥ distributionAmount 分量依赖门禁——computableKinds 按解释的真实分量依赖门禁：每种解释要求其依赖类别在全部区间事件中完整（无删行不确定性且无缺金额行）；INCLUDES 理论被否定时全部解释金额缺省；乘数保留全局 theoryBroken 门；ROC-only 不完整不作废 TOTAL 金额（ROC 非 D 分量），乘数仍缺省。⑦ 类型不可靠行传播至剥离公式——类型不可靠删行（!reliableActionType）按拆股侧同一作用域（symbol 未被排除、可靠日期须落入 (prev, ex]、日期不可靠按可能）传播：splitFactorUnknown 含可能拆股行，mDistribution 置 undefined，SPLIT_FACTOR_STRIPPED 呈现 observed=unknown 并点名可能拆股行、声明已知因子积不 provably 完整；missingEvidence 同步点名；可靠现金型删行不触发，可靠异日行不触发；累计观测链随 mDistribution 缺省断开。⑧ G-06 更正 FIX7_REPORT 两处口径（现金=资本利得时 ordinary=0、TOTAL D=cash，真 D=0 为纯 ROC 组），程序行为未动；G-07 分配侧六处删行模板 + 拆股侧 droppedWindowEvidence 按集合实际单复数成句；session 侧模板（N intraday row(s) ... were dropped）未改，记 FIX8_REPORT §5 偏离④供本轮裁量。
0023| - 证据证明精度总原则：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。公式值（派生金额、乘数、合计）与身份断言、组别归属、存在性措辞同等受约束：公式的每个输入分量必须可证，任一分量未知或不可比时公式结果不得以确定数值呈现；未知只传播到真正依赖该分量的派生值，可证分量照常呈现。计价基础是公式分量之一：金额与价格共享计价基础未被证明时，跨字段确定性算术（相减、乘数、类别合计、比值）不得呈现确定数值、不得支撑确定性结论。
0024| 
0025| ## 任务 1：逐条裁定（8 条）
0026| 
0027| 对 G-01–G-07 与 R8 的 1 条 PARTIALLY_FIXED（K-03）逐条给出：
0028| 
0029| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0030| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX8_REPORT 的自述）；
0031| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0032| 
0033| 裁定口径（沿用 R5–R8）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 F 项；同一计价基础 / 公式分量完整性 / 证据证明精度契约仍有直接反例的判 PARTIALLY_FIXED。G 条与 K-03 同根对应（G-01–G-05 均为 K-03 公式可证性契约的全域反例）：请对每条分别裁定——G 条按其具体触发场景判定，K-03 按其契约全域判定（契约在本轮新构造场景下是否仍有反例）。
0034| 
0035| 特别注意 FIX8_REPORT §4「断言改写 1 处」声明与 §5 的 6 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致、公式可证性、计价基础自洽）：① 全部未声明的共同基础假设（裁定字面「未声明 = 未证实」按四情形落实，全部未声明时确定性公式成立）——判断该假设在数据字典的明示是否充分、结论措辞（如输入完整类表述）是否自洽、是否存在误 CONSISTENT/CONFIRMED 路径（全未声明但价格与金额实际不同币种的不可证情形如何被假设覆盖、假设边界是否在结论中披露）；② 拆股窗口币种门禁同族扩展（只收紧结论）——判断门禁条件与分配侧契约是否一致（全域未声明窗口、部分未声明、已声明冲突三情形），结论与证据是否自洽，是否存在过度收紧或漏门禁（成交量侧、假设侧、累计链）；③ G-03 删行保留 usable-only 可用小计、缺金额改 unknown（两者同为分量未知但呈现分工不同）——判断分工是否证据自洽、是否存在删行小计被读作确定总额的路径、缺金额与删行叠加时点名是否完整；④ session 侧模板单数混用未改（N row(s) ... were dropped，N=1 时单复数混用，FIX8 §5 偏离④）——裁量该残余的严重度与是否须在本轮计入新发现（按 G-07 同族口径：引用完整、无计数错误者 P3），并核查 session 侧是否还有其他单复数或措辞同族面；⑤ e2e 证据噪声隔离（截图与 T012 日志不入提交）；⑥ Codex 沙箱 oracle EPERM（环境问题，协调员本机六命令全绿）。另核查 §4 与 §3：用 git diff 独立比对 fix8 两 commit（27794e4、c71886c）是否真的只改写了 1 处既有断言（repro-r4-coordinator.test.ts:177 fall→falls，强度不变），repro-r8 迁移 18 项是否为逐字迁移（与 R8 证据文件逐字节一致，vitest.repro-r8.config.ts 删除是否合理），fix8-regressions 33 项的 expect 行零删除。若偏离或声明不实引入了新的证据过强、公式不可证呈现、计价基础不自洽或错误结论方向，计入新发现。
0036| 
0037| ## 任务 2：计价基础四情形矩阵（本轮重点）
0038| 
0039| 系统构造场景，检查计价基础契约的四情形在每个公式呈现面上是否完整成立。每个场景写明：输入构造（关键行）、按规格/契约的预期呈现（数值 / unknown / 分币种明细 / 不呈现 + 措辞）、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文与被违反的约束）。四情形：全部未声明（共同基础假设）、部分未声明、全部已声明同币种、已声明冲突。每个情形须逐项检查七个呈现面：负值矛盾（FIELD_SEMANTICS_CONTRADICTION）、乘数（理论乘数与观测比较）、类别合计（分币种明细与单一总额的呈现条件）、interpretations（distributionAmount 与乘数）、拆股窗口中位数比值（含无记录假设侧）、内部可比组（EUR<EUR vs USD 价格）相减与价格比较分开门禁是否正确、missingEvidence 是否点名未声明行（含价格行未声明）。至少覆盖以下七组，每组至少一例、关键组须含正反例：
0040| 
0041| 1. **全部未声明（共同基础假设）**：① R8 协调员探针 C1/C4/C8 原样（全未声明价格与金额）——确定性公式成立、结论措辞与数据字典假设自洽；② 全未声明下负值矛盾（现金 2、资本利得 3）——矛盾可证是否合法、措辞是否披露共同基础假设；③ 全未声明下 CONSISTENT 与 CONFIRMED 两方向——结论是否成立、是否需在结论或限制中披露假设、是否存在误 CONSISTENT/CONFIRMED 路径（如价格行未声明但与金额实际不同币种时假设的覆盖边界）；④ 全未声明拆股窗口（价格行全无币种）——中位数比值与假设结论照常成立是否与分配侧口径一致；⑤ 全未声明 × 缺金额/删行叠加——计价基础假设与分量未知是否分别点名、不互相掩盖。
0042| 2. **部分未声明**：① R8 G-01 三变体原样（EUR 价格 + 空币种现金：负值矛盾变体、CONSISTENT 变体、CONFIRMED 变体）——三方向全部 INDETERMINATE、missingEvidence 点名未声明行；② 金额全声明、价格未声明（金额 EUR、价格空币种）——价格比较未证实、乘数与结论门禁、价格行点名；③ 价格声明、资本利得未声明而现金声明——相减不可证、ordinary 点名未声明行、类别呈现（现金单一总额保留、资本利得标 undeclared）；④ 未声明参与者为缺席类别（无资本利得行、现金 EUR、价格 EUR）——缺席类别中性零非参与者、基础已证、公式成立（正例对照，防过度收紧）；⑤ 部分未声明 × 联合区间多组——逐组基础判定与区间级 priceComparisonProven 是否一致、内部可比组 D 保留与乘数门禁是否分开；⑥ 部分未声明 × 拆股窗口（窗口内一价格行未声明、其余 EUR）——比值不呈现、SPLIT.CURRENCY_BASIS_UNPROVEN 点名、结论 INDETERMINATE；无记录假设同情形对照。
0043| 3. **全部已声明同币种**：① 同币种负值矛盾对照（现金 EUR 2、资本利得 EUR 3）——矛盾照常生成、数值自述正确，证明门禁未过度抑制；② 同币种 CONSISTENT/CONFIRMED 对照——结论成立；③ 同币种类别合计（现金 EUR 2 + EUR 3）——单一总额 5 合法呈现；④ 同币种拆股窗口——比值照常呈现；⑤ 同币种 × 缺金额/删行——计价基础已证但分量未知时呈现 unknown 而非数值、两重原因分别点名。
0044| 4. **已声明冲突**：① R8 G-02 触发原样（现金 USD 2 + EUR 3 + 资本利得 USD 1）——分币种明细 cashDividend=USD 2 + EUR 3、无跨组合计、ordinary not computable (conflicting currencies)、结论 INDETERMINATE；② ROC 混币（ROC USD 2 + EUR 3）——RETURN_OF_CAPITAL 分币种明细、observed 不呈现跨币种合计；③ 资本利得混币与 unknown 类别混币——同路径分币种明细；④ ORDINARY_ONLY 混币——ordinary 不呈现跨币种合计；⑤ 已声明冲突 × 未声明行并存（USD + EUR + 空币种三组）——Conflicting currencies 句保留且未声明行追加点名、分币种明细含 undeclared 组；⑥ 已声明冲突拆股窗口（Worker 路径下冲突价格行被 validate 以 CURRENCY_CONFLICT 删行传播——核查删行传播与窗口门禁的衔接，核心层直接构造冲突价格行的窗口行为）。
0045| 5. **内部可比组：相减可证性与价格比较可证性分开门禁**：① EUR 现金 2 < EUR 资本利得 3、USD 价格（协调员探针 C3）——负值矛盾可证、价格比较被门禁、乘数 unknown、结论 INDETERMINATE；② EUR 现金 4、EUR 资本利得 1、USD 价格且观测乘数恰命中 EUR 口径期望——不得 CONSISTENT（价格比较未证实）；③ 内部可比组 × 联合区间（组1 EUR 可比、组2 USD 可比、价格 USD）——逐组 D 保留、区间乘数门禁、解释句逐项点名；④ 内部可比组 × 类别呈现——组内类别单一总额合法、区间级类别合计不得跨组相加；⑤ 相减可比但类别自身不可比的边缘（现金混币而资本利得单一币种）——相减不可证、类别明细与 ordinary 点名是否一致。
0046| 6. **同 finding 内证据互斥扫描**（沿用 R7/R8 方法，跨上述各组逐 finding 核对）：missingEvidence 声称计价基础未证实时 supportingEvidence/counterEvidence 不得同时呈现跨基础确定数值；分币种明细与 Conflicting currencies 措辞一致；INTERVAL_JOINT 的 D/乘数呈现与同 finding 的基础未证实/分量未知措辞一致；类别 unknown 呈现与 ordinary 不可算点名一致；拆股窗口 CURRENCY_BASIS_UNPROVEN 与比值不呈现一致。至少构造两例交叉场景：① 部分未声明组 × INTERVAL_JOINT × FIELD_SEMANTICS_CONTRADICTION 三者同 finding；② 已声明冲突组 × 类别明细 × interpretations；③ 内部可比组（矛盾可证）× 价格比较门禁 × 结论。
0047| 7. **结论状态与证据强度的保守性**：全轮场景汇总核对——计价基础未证实时不得 CONSISTENT/CONFIRMED（分配侧）、窗口基础未证实时拆股结论不得超出 INDETERMINATE（无记录侧不得 SUSPECTED 以上）；所有降级只降不升；fix-8 新增呈现（分币种明细、unknown (usable subtotal X)、not computable 三档点名、SPLIT.CURRENCY_BASIS_UNPROVEN、SPLIT_FACTOR_STRIPPED observed=unknown）是否在任何场景下被用于支撑更强的结论；全部未声明假设成立时结论强度是否与假设披露匹配（假设未在结论层披露时 CONSISTENT 是否过强）；currencyBasisProven 与 priceComparisonProven 的判定全域是否与四情形契约逐情形等价（构造或追踪验证是否存在参与者判定边缘：缺席类别、零金额行、未知类别行、ROC 行是否参与价格比较基础判定、价格行集合的取法（区间端点行 vs 全部价格行））。
0048| 
0049| ## 任务 3：分量完整性抽查
0050| 
0051| 系统抽查公式分量完整性在 fix-8 后的全域表现。每个场景写明输入构造、预期呈现、代码实际路径、判定：
0052| 
0053| 1. **缺金额记录的 unknown 呈现与 ordinary 不可算点名**（G-03 深化）：① R8 G-03 触发原样（核心层现金缺金额 + 资本利得 3）——现金 unknown、资本利得 3 可证、ordinary 不可算点名缺金额行、无零代入；② 缺金额 × 可用小计（同类一行有金额一行缺金额）——unknown (usable subtotal X) 呈现、X 口径正确；③ 缺金额 × 混币（可用小计本身跨币种）——unknown 后附分币种明细、不呈现跨币种小计；④ 缺金额在 ROC 类别——ROC unknown 呈现、ordinary 不受影响（ROC 非 ordinary 分量）是否正确、RETURN_OF_CAPITAL 呈现与触发条件；⑤ 缺金额 × 删行叠加——两重未知分别点名、类别呈现不重复不遗漏；⑥ ORDINARY_ONLY 缺金额——ordinary 不可算点名现金行、interpretations 门禁。
0054| 2. **distributionAmount 按解释真实分量依赖门禁**（G-04 深化）：① R8 G-04 四场景原样（现金删行、未知类别删行、理论被否定、核心层缺金额）——乘数缺省且 distributionAmount 缺省；② ROC-only 不完整——TOTAL 金额保留（ROC 非 D 分量）、乘数缺省，依赖作用域正确（正例对照）；③ 仅资本利得不完整——依赖资本利得的解释（TOTAL 等）金额缺省、不依赖者（如 ORDINARY_ONLY 口径下）金额保留是否与真实依赖一致；④ 未知类别不完整——依赖 unknown 分量的解释（UNKNOWN_COUNTED 等）门禁、其余解释保留；⑤ 联合区间逐组不完整——interpretations 金额门禁按全部区间事件判定是否过度或不足（某组不完整时全区间金额缺省 vs 逐组呈现的自洽性）；⑥ 被否定理论 × interpretations——全部解释金额缺省、累计链断开、报告层 MATCH/MISMATCH 无零回落。
0055| 3. **类型不可靠行传播至剥离公式**（G-05 深化）：① R8 G-05 触发原样（已知 2:1 + mistyped 删行）——mDistribution 缺省、SPLIT_FACTOR_STRIPPED observed=unknown 并点名、missingEvidence 同步点名、累计链断开；② 可靠现金型删行并存——不误触发剥离未知、剥离乘数照常呈现（正例对照）；③ 可靠异日类型不可靠行（可靠日期在 (prev, ex] 之外）——不误触发；④ 日期不可靠的类型不可靠行——按可能触发、措辞区分确定与可能；⑤ symbol 不可靠的类型不可靠行——作用域判定与拆股侧同一口径（symbol 未被排除）；⑥ 类型不可靠行 × 无已知拆股（区间内无拆股记录）——剥离公式是否仍正确处理（无因子可剥离时不虚构未知或正确声明）；⑦ 类型不可靠行 × 多拆股因子积——已知因子积不 provably 完整的声明在位、mObserved 保留。
0056| 4. **session 侧模板单数混用残余裁量**（FIX8 §5 偏离④）：核查 session-audit.ts / evidence.ts 中 N row(s) ... were dropped 模板在 N=1 时的单复数混用，裁量严重度（P3 类：引用完整、无计数错误）与是否计入新发现；扫描 session 侧其他删行/计数模板的同族面（主语/动词单复数、record(s) 混用）；核查分配侧六处 + 拆股侧修复后的模板在单数/复数/零三情形下是否全部成句正确（G-07 原始触发 + 边缘：0 行时不生成该句、2 行以上复数成句）。
0057| 5. **同 finding 内证据互斥扫描**（分量面）：类别 unknown 呈现与 ordinary 数值不得同现；distributionAmount 缺省与乘数数值不得同现（依赖不一致时）；SPLIT_FACTOR_STRIPPED unknown 与 mDistribution 数值不得同现；missingEvidence 点名缺金额行与类别呈现的 unknown 归因一致；至少构造两例交叉场景：① 缺金额组 × INTERVAL_JOINT × interpretations；② 类型不可靠行 × 剥离呈现 × 累计链。
0058| 6. **结论保守性**（分量面）：分量未知时结论不误升；ROC-only 不完整保留 TOTAL 金额时结论仍 INDETERMINATE（乘数缺省）是否自洽；缺金额 unknown 呈现不被用于支撑 CONSISTENT/CONFIRMED；类型不可靠行使剥离未知时结论方向正确。
0059| 
0060| ## 任务 4：回归抽查
0061| 
0062| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
0063| 2. repro-r8 迁移集 18 项（`tests/unit/repro-r8-astra.test.ts` 10 项 + `tests/unit/repro-r8-coordinator.test.ts` 8 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX8_REPORT §3/§4 判断迁移逐字性与「断言改写 1 处」是否属实（git diff 核对两迁移文件与 R8 证据文件逐字节一致、既有断言除 repro-r4:177 外未动、fix8-regressions expect 行零删除）；`tests/unit/fix8-regressions.test.ts` 33 项是否断言规格属性（部分未声明三方向+行点名、全未声明对照、四类别混币明细、价格未声明、EUR 组 vs USD 价格、拆股窗口币种、G-03 四变体、G-04 四场景+ROC 依赖对照、G-05 三情形、G-07 单复数、G-06 对照等）。
0064| 3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-8 未触及对齐判定路径（以 git diff 核对 csv.ts 是否未动）。
0065| 4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-8 新增呈现（分币种明细的币种排序、未声明行点名列表顺序、categoryPresentations 结构、unknown (usable subtotal X) 数值格式、CURRENCY_BASIS_UNPROVEN 行点名顺序）是否引入非确定性（如 Map/Set 迭代序、币种集合顺序、行号列表顺序）。
0066| 5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-8 的币种基础判定、类别呈现与分量依赖门禁对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内（逐组逐类别判定是否为常数级、是否存在被删行×组别或币种集合的二次扫描）。
0067| 
0068| ## 输出格式
0069| 
0070| 1. **逐条裁定表**：8 条（G-01–G-07、K-03），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0071| 2. **计价基础四情形矩阵表**：按任务 2 七组逐场景：场景描述 / 预期呈现 / 实际路径与陈述原文 / 判定。四情形（全部未声明/部分未声明/全部已声明同币种/已声明冲突）× 七呈现面（负值矛盾/乘数/类别合计/interpretations/拆股窗口比值/内部可比组分开门禁/missingEvidence 点名）须单独成行覆盖。
0072| 3. **分量完整性抽查表**：按任务 3 六组逐场景：场景描述 / 预期呈现 / 实际路径与陈述原文 / 判定。缺金额 unknown、ROC-only 依赖对照、类型不可靠行三情形（触发/可靠现金不触发/可靠异日不触发）、session 模板裁量须单独成行。
0073| 4. **回归抽查**：AA-01..AA-08、repro-r8 迁移 18 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
0074| 5. **新发现**：F-01、F-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或公式呈现跨越不可证分量（含计价基础未证实）、或同 finding 内证据互相矛盾、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0075| 6. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0076| 7. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0077| 
0078| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX8_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
0079| 
0080| codex
0081| 我会先核对提交、规格引文和迁移差异，再运行本地测试与补充场景。复审报告和探针会放在仓库外，保持工作树只读。
0082| exec
0083| /bin/bash -lc 'git log -4 --oneline; git status --short; ls; ls 05_code_review | tail -30; git diff --stat 27794e4''^ c71886c | tail -30; which node; ls node_modules/.bin | head; ls /mnt/data' in /home/hatch/workspace/p048-establishment-r9
0084|  exited 2 in 0ms:
0085| cfb8296 P048 control: T013 fix-8 merged (513 unit + 18 e2e), R9 next
0086| e2d3d42 Merge P048 P048-T013 fix8-2: component completeness + split-factor prop
0087| d06b0d3 Merge P048 P048-T013 fix8-1: unified currency pricing basis (G-01/G-02)
0088| c71886c P048-T013 fix8-2: component completeness + split-factor propagation + templates (G-03..G-07) + repro-r8 migration
0089| ?? evidence/review/astra_output_round9.txt
0090| ?? evidence/review/astra_prompt_round9.md
0091| 00_control
0092| 05_code_review
0093| LICENSE
0094| README.md
0095| THIRD_PARTY_NOTICES.md
0096| docs
0097| evidence
0098| index.html
0099| node_modules
0100| oracle
0101| package-lock.json
0102| package.json
0103| playwright.config.ts
0104| scripts
0105| src
0106| tests
0107| tsconfig.json
0108| vite.config.ts
0109| vitest.config.ts
0110| FIX2_PROGRESS.md
0111| FIX2_REPORT.md
0112| FIX3_PROGRESS.md
0113| FIX3_REPORT.md
0114| FIX4_PROGRESS.md
0115| FIX4_REPORT.md
0116| FIX5_PROGRESS.md
0117| FIX5_REPORT.md
0118| FIX6_PROGRESS.md
0119| FIX6_REPORT.md
0120| FIX7_PROGRESS.md
0121| FIX7_REPORT.md
0122| FIX8_PROGRESS.md
0123| FIX8_REPORT.md
0124| FIX_PROGRESS.md
0125| FIX_REPORT.md
0126| REVIEW_REPORT.md
0127| REVIEW_REPORT_R2.md
0128| REVIEW_REPORT_R3.md
0129| REVIEW_REPORT_R4.md
0130| REVIEW_REPORT_R5.md
0131| REVIEW_REPORT_R6.md
0132| REVIEW_REPORT_R7.md
0133| REVIEW_REPORT_R8.md
0134| astra_final_round6.md
0135| astra_final_round7.md
0136| astra_final_round8.md
0137|  05_code_review/FIX7_REPORT.md                      |   6 +-
0138|  05_code_review/FIX8_PROGRESS.md                    |   7 +
0139|  05_code_review/FIX8_REPORT.md                      |  69 ++++
0140|  docs/DATA_DICTIONARY.md                            |  15 +
0141|  evidence/review/fix8_1_codex_prompt.md             |  29 ++
0142|  evidence/review/fix8_2_codex_prompt.md             |  34 ++
0143|  evidence/review/vitest.repro-r8.config.ts          |   7 -
0144|  evidence/test_logs/FIX8-1-gates.txt                | 207 +++++++++++
0145|  evidence/test_logs/FIX8-2-gates.txt                | 206 +++++++++++
0146|  src/core/distribution-audit.ts                     | 313 +++++++++++-----
0147|  src/core/evidence.ts                               |  29 +-
0148|  src/core/split-audit.ts                            |  78 +++-
0149|  tests/unit/fix8-regressions.test.ts                | 392 +++++++++++++++++++++
0150|  tests/unit/repro-r4-coordinator.test.ts            |   3 +-
0151|  .../review => tests/unit}/repro-r8-astra.test.ts   |   0
0152|  .../unit}/repro-r8-coordinator.test.ts             |   0
0153|  16 files changed, 1279 insertions(+), 116 deletions(-)
0154| /usr/bin/node
0155| baseline-browser-mapping
0156| browserslist
0157| esbuild
0158| jsesc
0159| json5
0160| nanoid
0161| parser
0162| playwright
0163| playwright-core
0164| rollup
0165| ls: cannot access '/mnt/data': No such file or directory
0166| 
0167| exec
0168| /bin/bash -lc "node -v; ls /opt; cat vitest.config.ts; grep -nE '"'^#|K-03|§6'"' 05_code_review/REVIEW_REPORT_R8.md | cut -c1-190; tail -14 05_code_review/FIX8_REPORT.md; tail -12 00_control/BUILD_LOG.md; grep -A15 'Currency basis contract' docs/DATA_DICTIONARY.md; grep -n '§' 05_code_review/astra_final_round8.md|head -12; git diff 27794e4"'^ c71886c -- tests/unit/repro-r4-coordinator*; for i in 27794e4 c71886c; do git show $i -- tests | grep '"'"'^-.*expect'"'; done; mkdir -p /mnt/data" in /home/hatch/workspace/p048-establishment-r9
0169|  exited 1 in 921ms:
0170| v24.22.1
0171| hatch
0172| hatch-image
0173| hatch-private
0174| meta-chromium
0175| muse
0176| import { defineConfig } from 'vitest/config';
0177| 
0178| export default defineConfig({
0179|   test: {
0180|     include: ['tests/unit/**/*.test.ts'],
0181|     environment: 'node',
0182|   },
0183| });
0184| 1:# P048 ActionAudit — T013 定向复审报告（Round 8）
0185| 3:## 1. 元信息
0186| 11:| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 7 报告 `05_code_review/REVIEW_REPORT_R7.md`、修复报告 `05_code_review/
0187| 21:## 2. 总评：不可进入发布冻结（NO-GO）
0188| 29:11 条裁定汇总：FIXED 10（H-01–H-08、J-04、K-02）、PARTIALLY_FIXED 1（K-03）、NOT_FIXED 0。fix-7 的修复在 R7 原始触发上全部成立：明确异币种相减与联�
0189| 41:## 3. 逐条裁定核实（11 条）
0190| 43:协调员核实结论与 Astra 一致（10 FIXED / 1 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R5–R7：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并
0191| 47:| H-01 | FIXED | 读码 subtractionComparable 与三重门禁（distribution-audit.ts:479-511、576-580、739-744）；R7 原始触发仍绿；残余 G-01（空币种继承资格）、G-0
0192| 57:| K-03 | **PARTIALLY_FIXED** | 原始公式可证性触发全对；空币种继承（G-01）、类别聚合币种资格（G-02）、核心层缺金额与 interpretations 金额有效性�
0193| 61:## 4. 公式可证性矩阵汇总
0194| 69:## 5. 新发现明细
0195| 73:### 5.1 G-01 未声明币种参与确定性公式及结论（Astra，协调员独立同根命中）
0196| 79:- **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 契约）：未声明币种金额在无明确继承依据时不得与已声明币种金额相减、不得与已声明币种价格�
0197| 83:### 5.2 G-02 分类金额在币种门禁之前已经跨币种相加（Astra）
0198| 89:- **期望**（§6.3、§6.5、§7.4、K-03 契约）：原始金额可按币种分别陈述；类别自身可比时才生成单一类别总额，不可比时保留分币种数值与 RowR
0199| 93:### 5.3 G-03 核心层可用记录缺金额仍被零代入，形成相互矛盾的证据（Astra）
0200| 99:- **期望**（§6.3、§7.4、K-03 契约）：现金总额未知、资本利得 3 可证、普通金额未知；缺失不得当作零呈现，零/缺失/可用行小计须区分。
0201| 103:### 5.4 G-04 theoryBroken 阻止了乘数，却仍向核心消费方返回不可证的 distributionAmount（Astra）
0202| 109:- **期望**（§6.3、§7.4、K-03 契约）：按每种解释真正依赖的分量控制确定性金额——完整性或语义有效性不满足时 distributionAmount 缺省；诊断�
0203| 113:### 5.5 G-05 类型不可靠行动删行没有传播至拆股剥离公式（Astra）
0204| 119:- **期望**（§6.2、§6.3、§6.5、§7.4、逐字段可靠性契约）：类型不确定行同时传递给所有可能依赖该类型的公式；保留 mObserved，完整剥离结果
0205| 123:### 5.6 G-06 FIX7_REPORT 对真实零组的定义与实际公式不符（Astra）
0206| 128:- **期望**（§6.3）：ordinary=0 与 TOTAL D=0 分列说明。
0207| 132:### 5.7 G-07 修复后的他日子句外围仍混用单复数（Astra）
0208| 141:## 6. 已查无发现项（避免误报）
0209| 151:## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0210| 160:## 8. 证据索引
0211| 
0212| ## 6. 最终门禁
0213| 
0214| | 命令 | fix8-1 | fix8-2（最终） |
0215| | --- | --- | --- |
0216| | repro-r8 | 14/18（G-01/G-02/C2 绿） | 18/18（迁入 unit 后计入下行） |
0217| | `npm run typecheck` | exit 0 | exit 0 |
0218| | `npm run test` | 46 files / 478 tests | 48 files / 513 tests |
0219| | `npm run build` | exit 0 | exit 0 |
0220| | `npm run verify:fixtures` | exit 0 | exit 0 |
0221| | `npm run test:e2e` | 18 passed | 18 passed |
0222| | `node scripts/verify-privacy.mjs` | exit 0 | exit 0 |
0223| 
0224| Repro 基线 10 failed / 8 passed（18 项）→ fix8-1 后 4/14 → fix8-2 后 18/18 全绿。断言改写一处（§4，强度不变）。两组门禁证据：`evidence/test_logs/FIX8-1-gates.txt`、`FIX8-2-gates.txt`，全部 exit 0。规格原文（`~/workspace/verify/p048/`）与 AA fixture 期望未动。
0225| ## 2026-12-13 T013 round 8 复审 NO-GO 与 fix-8 裁定
0226| 
0227| - R8（commit c515c9b，gpt-6.3-astra，单次调用 exit 0）：11 条裁定 FIXED 10（H-01–H-08、J-04、K-02）/ PARTIAL 1（K-03→G-03/G-04/G-05）；新发现 G-01–G-07 全部 CONFIRMED：**P0×1、P1×4、P2×1、P3×1**。NO-GO。基线门禁全绿（462 unit、18 e2e 首跑过）。FIX7 断言改写为零双重核实属实。P0 回升源于审查面扩展到未声明币种计价基础维度。
0228| - G-01（P0）：未声明币种金额被当作已证明同币种参与确定性公式——EUR 价格 + 空币种现金可得误 CONSISTENT 与误 CONFIRMED，并证明负值矛盾。**协调员已查冻结规格原文**：PROJECT_BOOK §7.1/§7.2 与 PLAN §4.1 仅载 currency 可选，无任何币种继承条款；数据字典亦无继承规则——G-01 P0 成立，无规格依据可假设继承。G-02：类别总额在币种门禁前跨币种相加（USD2+EUR3 呈现为 5）。G-03：核心层可用记录缺金额被零代入（Worker 路径不可达，核心 API 契约缺陷）。G-04：theoryBroken 只停乘数，interpretations 仍返回无有效性标记的确定 distributionAmount。G-05：类型不可靠删行未传播至拆股剥离公式（已知 2:1 + mistyped 并存时剥离乘数呈现确定 1.96）。G-06：FIX7_REPORT「现金=资本利得保留 D=0」口径错误（程序与测试正确，文档问题）。G-07：单数删行模板单复数混用。
0229| - **协调员裁定（fix-8 通则）：计价基础与公式分量完整性统一**——① 未声明币种 = 计价基础未证实：确定性跨字段算术（负值矛盾、乘数、类别合计）只在币种已声明且相同时成立；任一参与金额币种未声明或与价格币种不同 → 相关检查 INDETERMINATE（措辞点名未声明币种行身份），不得误 CONSISTENT/CONFIRMED；类别总额只在已证同币种组内相加，跨组不呈现合计。数据字典写入此契约（无继承假设）。② 公式分量完整性：核心层缺金额记录不得零代入（分量未知传播）；theoryBroken 时 interpretations 必须带有效性标记（被否定理论的 distributionAmount 不得作为确定值返回）。③ 类型不可靠删行传播至拆股剥离：可能为拆股的不可靠行使剥离因子未知（乘数不确定措辞）。④ G-06 更正 FIX7_REPORT 口径；G-07 模板单复数按集合实际。
0230| - fix-8 后 Astra round 9 复审（G 条逐条 + 计价基础矩阵 + 分量完整性抽查）；P0/P1=0 → T014。
0231| 
0232| ## 2026-12-13 T013 fix-8 完成与合并
0233| 
0234| - fix-8 两 commit：`27794e4`（G-01/G-02 统一计价基础四情形 + 拆股窗口币种门禁同族扩展 + 数据字典币种契约）、`c71886c`（G-03 缺金额 unknown 呈现、G-04 distributionAmount 按分量依赖门禁、G-05 类型不可靠行传播至剥离公式、G-06 FIX7_REPORT 口径更正、G-07 单复数、repro 迁移 + FIX8_REPORT）。repro-r8 基线 10 failed/8 passed → 18/18 全绿；新增 fix8 回归 33 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 513/513（48 files），e2e 18/18。逐 commit 合并（merge d06b0d3、e2d3d42），树一致。
0235| - 断言改写 1 处（repro-r4 单行场景 `fall`→`falls`，G-07 修复必然结果，强度不变）。偏离 5 项（FIX8_REPORT §5）协调员接受：全部未声明按共同基础假设可算（R8 §5.1 四情形 + AA fixture 口径，已写入数据字典；任一币种声明后未声明参与者即未证实）；拆股窗口币种门禁同族扩展（只收紧结论）；G-03 删行保留 usable-only 口径、缺金额改 unknown；session 侧模板单数混用未改（已记录供 R9 裁量）；e2e 噪声未入提交。规格原文与 AA fixture 期望未动。
0236| - 下一步：Astra round 9 定向复审（G-01–G-07 + K-03 逐条裁定、计价基础四情形矩阵、分量完整性抽查、session 模板残余裁量、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0237| ### Currency basis contract (fix-8)
0238| 
0239| Currency is optional on each price and action row. A blank currency never inherits a declaration from another row. For a distribution interval, the comparison universe consists of every usable distribution row with a cash amount and the available previous and ex-date price rows. An absent distribution category contributes zero and adds no participant.
0240| 
0241| | Currency declarations among participants | Basis |
0242| | --- | --- |
0243| | All undeclared throughout the comparison universe | The audit assumes a common undeclared currency basis and allows deterministic calculations. |
0244| | Partially undeclared | The basis is unproven when a formula uses an undeclared participant and the universe contains a declaration. Affected comparisons are `INDETERMINATE` and the evidence names the undeclared rows. |
0245| | One consistent currency declared on every participant | The formula has a proven currency basis. |
0246| | More than one declared currency | The basis is unproven because the currencies conflict. Affected comparisons are `INDETERMINATE`. |
0247| 
0248| Subtraction and definite category totals require a proven basis for their own amount rows. The audit reports per-currency subtotals, including an undeclared group when applicable, when a category's amounts cannot be combined. A within-amount comparison can use a proven basis even if the prices use a different currency.
0249| 
0250| Once any row in the distribution universe declares a currency, amount-to-price comparisons require every amount and every available endpoint price to declare the same currency. Theoretical distribution multipliers and conclusions that depend on those comparisons require this proven basis. Split window price ratios require a proven basis across all price rows used before and after the event.
0251| 
0252| ### IntradayBar
0253| 59:### 1.2 FIX7_REPORT §4 独立核对
0254| 96:**裁定：§4「断言改写为零」属实。**
0255| 98:### 1.3 FIX7_REPORT §5 五项偏离与细化
0256| 525:根据 §6.3、§6.5、§7.4 和计划 §0 的公式可证性要求，未声明金额的币种如果没有明确继承依据，就不能证明它与 EUR 金额、EUR 价格共享计价基础。
0257| 573:根据 §6.3、§6.5、§7.4 和 K-03，原始金额可以按币种分别陈述，跨币种的类别总和不能呈现为单个确定数值。
0258| 622:依据 §6.3、§7.4 和 K-03，现金总额未知，资本利得 3 可证，普通金额未知。不得把缺失现金当作零。
0259| 677:§6.3、§7.4、K-03 要求按公式真正使用的分量控制确定性金额。现金总额可能追加时，不能将当前可用小计作为完整 D。U 未知时，依赖 U 的 UNKNOWN_COUNTED 解释不能获得完整 D。
0260| 724:根据 §6.2、§6.3、§6.5、§7.4 及逐字段可靠性契约，不可靠的 action_type 可能是现金类，也可能是拆股类。只要可能还有被删拆股因子，就不能将已知 2:1 因子当作完整因子积。
0261| 786:这符合 §6.3 的解释公式：
0262| 833:依据 §7.4 的证据可读性要求，单数记录使用 `row … falls … was dropped`，复数记录使用 `rows … fall … were dropped`。
0263| diff --git a/tests/unit/repro-r4-coordinator.test.ts b/tests/unit/repro-r4-coordinator.test.ts
0264| index f03faa5..3d8eaef 100644
0265| --- a/tests/unit/repro-r4-coordinator.test.ts
0266| +++ b/tests/unit/repro-r4-coordinator.test.ts
0267| @@ -174,7 +174,8 @@ describe('R4 matrix: per-field reliability scoping (split checks)', () => {
0268|      ]);
0269|      expect(statuses(inside, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
0270|      const text = JSON.stringify(byCategory(inside, 'SPLIT', 'X')[0]);
0271| -    expect(text).toContain('fall in the judged window');
0272| +    // Fix-8 G-07: a single dropped row takes the singular verb.
0273| +    expect(text).toContain('falls in the judged window');
0274|      expect(text).not.toContain('may fall in the judged window');
0275|    });
0276|  
0277| -    expect(text).toContain('fall in the judged window');
0278| mkdir: cannot create directory ‘/mnt/data’: Read-only file system
0279| 
0280| exec
0281| /bin/bash -lc 'D=$(mktemp -d /tmp/r9.XXXX); echo $D >/tmp/r9dir; git archive HEAD | tar -x -C "$D"; ln -s "$PWD/node_modules" "$D/node_modules"; cd "$D"; node_modules/.bin/vitest run repro-r8 fix8-regressions > focused.log 2>&1; tail focused.log; node_modules/.bin/vitest run >unit.log 2>&1; tail unit.log' in /home/hatch/workspace/p048-establishment-r9
0282| exec
0283| /bin/bash -lc 'cd $(cat /tmp/r9dir); pwd; tail focused.log; tail unit.log; cd src/core; grep -nE '"'function |currency|Currency|Unknown|theoryBroken|Computable|computable|dropped|mDistribution' distribution-audit.ts; grep -nE 'function |urrency|supported|atio|volume' split-audit.ts; grep -nE 'dropped|\\(s\\)' session-audit.ts evidence.ts" in /home/hatch/workspace/p048-establishment-r9
0284|  succeeded in 498ms:
0285| /tmp/r9.oxJF
0286| 
0287|  RUN  v5.1.2 /tmp/r9.oxJF
0288| 
0289| 
0290|  Test Files  3 passed (3)
0291|       Tests  51 passed (51)
0292|    Start at  07:59:52
0293|    Duration  6.31s (transform 65%, tests 22%, import 13%)
0294| 
0295| 
0296|  RUN  v5.1.2 /tmp/r9.oxJF
0297| 
0298| 7:  affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
0299| 23:// DOUBLE_COUNT = ordinary + 2 x capital gain). Unknown semantics never
0300| 62:  mDistribution?: Decimal;
0301| 68:  /** Action rows dropped before the audit that bear on this check (R-05). */
0302| 69:  droppedActionRefs: RowRef[];
0303| 70:  /** Price rows dropped inside this check's observation interval (fix-2 N-15). */
0304| 71:  droppedPriceRefs: RowRef[];
0305| 74:   * (synthetic group: every candidate record was dropped, fix-4
0306| 78:  amountsUnknown: boolean;
0307| 79:  cashCapGainDroppedUnknown: boolean;
0308| 80:  rocDroppedUnknown: boolean;
0309| 81:  amountsDroppedUnknown: boolean;
0310| 82:  ordinaryComputable: boolean;
0311| 83:  ordinaryUncomputableReason?: string;
0312| 84:  currencyBasisProven: boolean;
0313| 93:  /** Ordinary amount derived under the declared field semantics (R-06). Zero when ordinaryComputable is false. */
0314| 99:  hasUnknownDistribution: boolean;
0315| 125:function compareText(a: string, b: string): number {
0316| 130:function rowRef(row: PriceRow | CorporateAction): RowRef {
0317| 140:function groupCashActions(actions: readonly CorporateAction[]): DistributionGroup[] {
0318| 153:function currencyBasis<T extends CorporateAction | PriceRow>(rows: readonly T[], universeUndeclared: boolean) {
0319| 157:    if (row.currency === undefined) undeclared.push(row);
0320| 158:    else declared.add(row.currency);
0321| 163:function rowIdentities(rows: readonly (CorporateAction | PriceRow)[]): string {
0322| 167:function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
0323| 170:    sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
0324| 172:  const declared = [...sums.keys()].filter((currency) => currency !== undefined).sort(compareText);
0325| 174:    .map((currency) => `${currency ?? 'undeclared'} ${decimalToString(sums.get(currency)!)}`).join(' + ');
0326| 183:function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
0327| 207:function buildInterpretations(
0328| 211:  computableKinds: ReadonlySet<DistributionInterpretationKind>,
0329| 212:  theoryComputable: boolean,
0330| 219:    if (!computableKinds.has(kind)) return interpretation;
0331| 225:    if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
0332| 253:function isValidSplit(action: CorporateAction): boolean {
0333| 260:function matchingKinds(interpretations: readonly DistributionInterpretation[]): string {
0334| 271:function distributionConclusion(
0335| 272:  computable: boolean,
0336| 273:  hasUnknownDistribution: boolean,
0337| 283:  if (!computable) return { conclusion: 'INDETERMINATE' };
0338| 314:  if (hasUnknownDistribution) {
0339| 395:function intervalCoverageText(dropped: readonly AffectingDroppedRow[], noun: string): string {
0340| 396:  const count = dropped.length;
0341| 397:  const certain = dropped.filter((row) => row.certain).length;
0342| 400:  const coverage = droppedCoverageText(
0343| 401:    dropped,
0344| 405:  const subject = `${count} dropped ${noun}${count === 1 ? '' : 's'}`;
0345| 406:  return `${subject}${mixed ? ` (${coverage})` : ` ${coverage} and`} ${count === 1 ? 'was' : 'were'} dropped`;
0346| 409:function droppedRowsByDate(rows: readonly AffectingDroppedRow[]): [string, AffectingDroppedRow[]][] {
0347| 420:function droppedIdentities(rows: readonly AffectingDroppedRow[]): string {
0348| 421:  return rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
0349| 424:function buildCheck(
0350| 428:  droppedAffecting: readonly AffectingDroppedRow[],
0351| 429:  droppedSplitsAffecting: readonly AffectingDroppedRow[],
0352| 430:  droppedPossibleSplits: readonly AffectingDroppedRow[],
0353| 431:  droppedPricesAffecting: readonly AffectingDroppedRow[],
0354| 435:  const dropped = droppedAffecting.map(({ entry }) => entry);
0355| 436:  const droppedSplits = droppedSplitsAffecting.map(({ entry }) => entry);
0356| 437:  const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
0357| 439:  // Fix-2 N-03: a synthetic group whose cash rows were all dropped has
0358| 440:  // no surviving action rows; its evidence cites the dropped rows
0359| 442:  const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0360| 443:  const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
0361| 448:  const hasUnknownDistribution = actions.some(
0362| 468:    const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
0363| 470:    const otherDateProvenCash = droppedAffecting.filter(({ entry }) =>
0364| 472:    const attributionUnknownCash = droppedAffecting.filter(({ entry, certain }) =>
0365| 474:    const unknownTypeThisDate = droppedAffecting.filter(({ entry }) =>
0366| 476:    const unknownTypeOtherDate = droppedAffecting.filter(({ entry }) =>
0367| 478:    const unknownTypeUnattributed = droppedAffecting.filter(({ entry }) =>
0368| 481:      certainCashDropped, otherDateProvenCash, attributionUnknownCash,
0369| 491:  // A missing amount and an absent category contribute no currency participant.
0370| 495:  const universeUndeclared = universe.every((row) => row.currency === undefined);
0371| 496:  const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
0372| 497:  const currencyConflict = currencies.size > 1;
0373| 499:    const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
0374| 502:      const droppedUnknown = possibleDropped.some(({ entry: row }) =>
0375| 509:      const basis = currencyBasis(amountRows, universeUndeclared);
0376| 511:      return { droppedUnknown, amountRows, missingAmountRows, basis, amount };
0377| 518:      !coverage.droppedUnknown && coverage.missingAmountRows.length === 0;
0378| 520:    const cashCapGainDroppedUnknown = cashCoverage.droppedUnknown || capGainCoverage.droppedUnknown;
0379| 521:    const subtractionBasis = currencyBasis(
0380| 529:    const ordinaryComputable = ordinaryBasis.comparable && missingOrdinaryRows.length === 0;
0381| 530:    const ordinary = ordinaryComputable
0382| 540:      cashDroppedUnknown: cashCoverage.droppedUnknown,
0383| 541:      capGainDroppedUnknown: capGainCoverage.droppedUnknown,
0384| 542:      cashCapGainDroppedUnknown,
0385| 543:      rocDroppedUnknown: rocCoverage.droppedUnknown,
0386| 544:      amountsDroppedUnknown: cashCapGainDroppedUnknown || rocCoverage.droppedUnknown || unknownCoverage.droppedUnknown,
0387| 548:      ordinaryComputable,
0388| 562:    ordinaryBasis, ordinaryComputable, missingOrdinaryRows,
0389| 565:    const subtotal = basis.comparable ? decimalToString(amount) : currencyBreakdown(amountRows);
0390| 579:  const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
0391| 581:  const ordinaryUncomputableReason = ordinaryComputable ? undefined
0392| 582:    : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
0393| 583:      : ordinaryCurrencyConflict ? 'not computable (conflicting currencies)'
0394| 584:        : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
0395| 587:  const clusterHasUnknown = clusterActions.some(
0396| 593:    || dropped.length > 0;
0397| 621:  let mDistribution = mObserved;
0398| 629:    mDistribution = mObserved.mul(splitFactorProduct);
0399| 632:  const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
0400| 633:  const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
0401| 634:  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
0402| 636:  // Fix-2 N-13: a split record dropped inside the interval leaves the
0403| 639:  const splitFactorUnknown = droppedSplits.length > 0 || droppedPossibleSplits.length > 0;
0404| 640:  if (splitFactorUnknown) mDistribution = undefined;
0405| 644:  const theoryBroken = missingAmount || !priceComparisonProven || provenNegativeDates.length > 0;
0406| 645:  const computable = mDistribution !== undefined && priceComparisonProven && !missingAmount && !splitFactorUnknown;
0407| 646:  const computableKinds = new Set<DistributionInterpretationKind>();
0408| 654:      && currencyBasis(includesCapitalGains ? totalRows : cashRows, universeUndeclared).comparable) {
0409| 655:      computableKinds.add('ORDINARY_ONLY');
0410| 657:    if (cashCapGainComplete && currencyBasis(totalRows, universeUndeclared).comparable) {
0411| 658:      computableKinds.add('TOTAL');
0412| 659:      computableKinds.add('DOUBLE_COUNT');
0413| 662:      && currencyBasis(unknownCountedRows, universeUndeclared).comparable) {
0414| 663:      computableKinds.add('UNKNOWN_COUNTED');
0415| 666:  const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
0416| 668:    computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
0417| 672:  // Fix-2 N-15: dropped price rows inside the interval downgrade the
0418| 674:  const conclusion = droppedPrices.length > 0
0419| 687:    certainCashDropped, attributionUnknownCash, otherDateProvenCash,
0420| 690:  const amountsUnknown = actions.length === 0;
0421| 694:  const droppedMissingClauses: string[] = [];
0422| 696:    droppedMissingClauses.push(`the dropped cash amounts for ${exDate} are unknown`);
0423| 698:  if (attributionUnknownCash.length > 0) {
0424| 700:      ? `Additional dropped cash-type record(s) with attribution unknown (${droppedIdentities(attributionUnknownCash)}) `
0425| 703:      : `dropped cash-type record(s) with unreliable attribution exist (${droppedIdentities(attributionUnknownCash)}), `
0426| 705:    droppedMissingClauses.push(
0427| 710:  const droppedSubject = hasCertainCash ? 'Dropped' : 'dropped';
0428| 711:  for (const [date, rows] of droppedRowsByDate(otherDateProvenCash)) {
0429| 717:        `${single ? `${article} dropped cash record` : `${droppedSubject} cash records`} `
0430| 718:        + `dated ${date} (${droppedIdentities(certainRows)}) `
0431| 722:      droppedMissingClauses.push(
0432| 724:          ? `the dropped cash record dated ${date} belongs to another ex-date of the interval and its amount is unknown`
0433| 725:          : `the dropped cash records dated ${date} belong to another ex-date of the interval and their amounts are unknown`,
0434| 731:        `${single ? `${article} dropped cash-type record` : `${droppedSubject} cash-type records`} `
0435| 732:        + `reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
0436| 736:      droppedMissingClauses.push(
0437| 738:          ? `whether the dropped cash-type record reliably dated ${date} belongs to this symbol is unknown, `
0438| 740:          : `the dropped cash-type records reliably dated ${date} are not records for ${exDate}, `
0439| 746:    const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
0440| 748:      (hasCertainCash ? 'Additional dropped row(s) with unknown type' : 'the dropped row(s) with unknown type')
0441| 751:    droppedMissingClauses.push(
0442| 755:  for (const [date, rows] of droppedRowsByDate(unknownTypeOtherDate)) {
0443| 759:      `${single ? `${article} dropped row` : `${droppedSubject} rows`} `
0444| 760:      + `reliably dated ${date} (${droppedIdentities(rows)}) ${typeAndDate} for ${exDate}`,
0445| 762:    droppedMissingClauses.push(
0446| 763:      `the dropped ${single ? 'row' : 'rows'} reliably dated ${date} ${typeAndDate} for ${exDate}`,
0447| 767:  // certain dropped cash or a dropped row of unknown type at this date.
0448| 769:    ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
0449| 770:      + 'the references cite the dropped records, whose amounts are unknown.'
0450| 775:  const ordinaryExplanation = ordinaryComputable
0451| 779:      : ordinaryCurrencyConflict
0452| 782:        : `Currency is not declared for ${undeclaredOrdinaryRows}. A common pricing basis cannot be proven, `
0453| 794:    observed: amountsUnknown
0454| 797:        + `ordinary=${ordinaryUncomputableReason ?? decimalToString(ordinaryAmount)}, `
0455| 801:        + (currentEvent.amountsDroppedUnknown ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
0456| 803:    explanation: amountsUnknown
0457| 814:        + (currentEvent.amountsDroppedUnknown
0458| 815:          ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
0459| 830:  if (splitFactorProduct !== undefined && mObserved !== undefined && mDistribution !== undefined) {
0460| 833:      observed: decimalToString(mDistribution),
0461| 839:        + `= ${decimalToString(mDistribution)}`
0462| 840:        + (!theoryBroken ? ', which is compared with the distribution multipliers.' : '.'),
0463| 842:  } else if (splitFactorProduct !== undefined && mObserved !== undefined && droppedPossibleSplits.length > 0) {
0464| 847:      rowRefs: [...splitActionRefs, ...evidenceRefs, ...droppedSplitRefs,
0465| 848:        ...droppedPossibleSplits.map(({ entry }) => ({ file: entry.file, row: entry.row }))],
0466| 851:        + `dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
0467| 852:        + `(${droppedIdentities(droppedPossibleSplits)}) may be further split records, so the stripped multiplier is unknown.`,
0468| 865:    // theoryBroken covers missing amounts (including categories outside D),
0469| 866:    // an unproven currency basis, and negated theories.
0470| 867:    const jointComparable = !theoryBroken && mDistribution !== undefined;
0471| 878:    if (currencyConflict) {
0472| 890:    if (mDistribution === undefined) {
0473| 896:      rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
0474| 904:        + (clusterEvents.some((event) => event.cashCapGainDroppedUnknown)
0475| 905:          ? ' The references include dropped records that may add amounts.'
0476| 916:      observed: decimalToString(mDistribution!),
0477| 934:        + (currentEvent.rocDroppedUnknown
0478| 935:          ? ' The amount sums only the usable records; dropped rows may add unknown amounts.'
0479| 957:  if (dropped.length > 0) {
0480| 960:      observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0481| 961:      rowRefs: droppedCashRefs,
0482| 963:        `${intervalCoverageText(droppedAffecting, 'action row')} during parsing or validation, `
0483| 968:  if (droppedSplits.length > 0) {
0484| 971:      observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0485| 972:      rowRefs: droppedSplitRefs,
0486| 974:        `${intervalCoverageText(droppedSplitsAffecting, 'split record')} during parsing or validation, `
0487| 979:  if (droppedPrices.length > 0) {
0488| 982:      observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0489| 983:      rowRefs: droppedPriceRefs,
0490| 985:        `${intervalCoverageText(droppedPricesAffecting, 'price row')} during parsing or validation, `
0491| 992:    if (mDistribution === undefined) continue;
0492| 995:      observed: decimalToString(mDistribution),
0493| 1006:      observed: decimalToString(mDistribution!),
0494| 1024:      observed: decimalToString(mDistribution!),
0495| 1069:  if (dropped.length > 0) {
0496| 1071:      `${intervalCoverageText(droppedAffecting, 'action row')} before the audit `
0497| 1072:      + `(${dropped.map((entry) => entry.code).join(', ')}); `
0498| 1073:      + `${droppedMissingClauses.join('; ')}.`,
0499| 1076:  if (droppedSplits.length > 0) {
0500| 1078:      `${intervalCoverageText(droppedSplitsAffecting, 'split record')} before the audit `
0501| 1079:      + `(${droppedSplits.map((entry) => entry.code).join(', ')}); `
0502| 1083:  if (droppedPossibleSplits.length > 0) {
0503| 1085:      `The split factor is unknown: dropped ${droppedPossibleSplits.length === 1 ? 'row' : 'rows'} with unknown type `
0504| 1086:      + `(${droppedIdentities(droppedPossibleSplits)}) may be split records in the interval.`,
0505| 1089:  if (droppedPrices.length > 0) {
0506| 1091:      `${intervalCoverageText(droppedPricesAffecting, 'price row')} before the audit `
0507| 1092:      + `(${droppedPrices.map((entry) => entry.code).join(', ')}); `
0508| 1096:  if (currencyConflict) {
0509| 1102:    const undeclaredAmounts = clusterAmountRows.filter((row) => row.currency === undefined);
0510| 1103:    const undeclaredPrices = priceRows.filter((row) => row.currency === undefined);
0511| 1110:        `Currency is not declared for ${undeclaredRows.join(' and ')}, `
0512| 1134:    const { cashComplete, capGainComplete, cashDroppedUnknown, capGainDroppedUnknown } = currentEvent;
0513| 1135:    const bothUnknown = !cashComplete && !capGainComplete;
0514| 1136:    const unknownTotals = bothUnknown ? 'the cash and capital-gain totals'
0515| 1138:    const droppedTotals = cashDroppedUnknown && capGainDroppedUnknown ? 'the cash and capital-gain totals'
0516| 1139:      : cashDroppedUnknown ? 'the cash total' : 'the capital-gain total';
0517| 1140:    const mixedCauses = bothUnknown && cashDroppedUnknown !== capGainDroppedUnknown;
0518| 1142:      ? `. Dropped rows may add to ${droppedTotals}. The ${cashDroppedUnknown ? 'capital-gain' : 'cash'} total `
0519| 1144:      : currentEvent.cashCapGainDroppedUnknown
0520| 1145:        ? ` because dropped rows may add to ${droppedTotals}.`
0521| 1149:      + `since ${unknownTotals} ${bothUnknown ? 'are' : 'is'} unknown${cause}`,
0522| 1152:  if (hasUnknownDistribution) {
0523| 1169:    mDistribution,
0524| 1173:    droppedActionRefs,
0525| 1174:    droppedPriceRefs,
0526| 1175:    amountsUnknown,
0527| 1176:    cashCapGainDroppedUnknown: currentEvent.cashCapGainDroppedUnknown,
0528| 1177:    rocDroppedUnknown: currentEvent.rocDroppedUnknown,
0529| 1178:    amountsDroppedUnknown: currentEvent.amountsDroppedUnknown,
0530| 1179:    ordinaryComputable,
0531| 1180:    ordinaryUncomputableReason,
0532| 1181:    currencyBasisProven: priceComparisonProven,
0533| 1188:    hasUnknownDistribution,
0534| 1207:export function checkDistributionEvents(
0535| 1211:  droppedActions: readonly DroppedRow[] = [],
0536| 1212:  droppedPrices: readonly DroppedRow[] = [],
0537| 1228:  // reliability contract: dropped action rows must reach every
0538| 1231:  // dropped action row (cash-typed, unrecognized type, or unreliable
0539| 1243:  const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
0540| 1244:  const splitDropped = droppedActions.filter(isReliableSplit);
0541| 1245:  const possibleSplitsDropped = droppedActions.filter((entry) => entry.role === 'actions' && !entry.reliableActionType);
0542| 1246:  const droppedByKey = new Map<string, DroppedRow[]>();
0543| 1252:      const list = droppedByKey.get(key) ?? [];
0544| 1254:      droppedByKey.set(key, list);
0545| 1270:  // multiplier, so they share the dropped-row facts of the whole
0546| 1271:  // interval: the cluster's cash-dropped set is the union over its
0547| 1285:      for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
0548| 1290:      if (droppedSymbolExcluded(entry, symbol)) continue;
0549| 1297:  // Fix-2 N-13: a dropped split record whose ex-date falls in
0550| 1303:      if (droppedSymbolExcluded(entry, symbol)) continue;
0551| 1312:  // Fix-2 N-15: a dropped price row dated within [prevDate, exRowDate]
0552| 1318:    for (const entry of droppedPrices) {
0553| 1319:      if (droppedSymbolExcluded(entry, symbol)) continue;
0554| 1359:  // broken chain stays broken: once a link is uncomputable the cumulative
0555| 1380:    // by dropped price rows breaks the cumulative chains (theoretical
0556| 1381:    // and observed), exactly like an uncomputable link (R-16): the
0557| 1383:    // dropped-row downgrade), but no cumulative value may silently
0558| 1385:    const chainBroken = representative.droppedPriceRefs.length > 0;
0559| 1387:    state.observed = !chainBroken && observedBase !== undefined && representative.mDistribution !== undefined
0560| 1388:      ? observedBase.mul(representative.mDistribution)
0561| 3:  decimalFromBigInt, decimalToString, logResidual, medianDecimal, ratioOrUndefined,
0562| 19:  ratio: Decimal;
0563| 21:  volumeFactor: Decimal;
0564| 24:export function splitFactor(num: bigint, den: bigint): SplitFactor {
0565| 25:  const ratio = decimalFromBigInt(num).div(decimalFromBigInt(den));
0566| 26:  return { num, den, ratio, priceFactor: new Decimal(1).div(ratio), volumeFactor: ratio };
0567| 29:export function cumulativeSplitFactors(
0568| 31:): { priceFactor: Decimal; volumeFactor: Decimal } {
0569| 33:  let volumeFactor = new Decimal(1);
0570| 36:    volumeFactor = volumeFactor.mul(factor.volumeFactor);
0571| 38:  return { priceFactor, volumeFactor };
0572| 41:function compareText(a: string, b: string): number {
0573| 46:function comparePriceRows(a: PriceRow, b: PriceRow): number {
0574| 57:function firstIndexOnOrAfter(rows: readonly PriceRow[], date: string): number {
0575| 69:function sortedPriceWindows(
0576| 85:export function priceWindows(rows: readonly PriceRow[], exDate: string): { pre: PriceRow[]; post: PriceRow[] } {
0577| 91:  expectedRatio?: Decimal;
0578| 92:  observedRatio?: Decimal;
0579| 94:  supported?: boolean;
0580| 111:  priceCurrencyBasisProven: boolean;
0581| 112:  volume: SplitSideCheck;
0582| 123:function isValidSplitAction(action: CorporateAction): action is ValidSplitAction {
0583| 130:function rowRef(row: PriceRow | CorporateAction): RowRef {
0584| 134:function unprovenWindowCurrencyEvidence(
0585| 137:  const currencies = new Set(rows.flatMap((row) => row.currency === undefined ? [] : [row.currency]));
0586| 139:  const undeclared = rows.filter((row) => row.currency === undefined);
0587| 142:  const conflicts = currencies.size > 1 ? rows.filter((row) => row.currency !== undefined) : [];
0588| 144:    `${row.sourceFile}:${row.sourceRow} (${row.currency ?? 'undeclared'})`).join(', ');
0589| 149:    explanation: `The window price currency basis is unproven for ${observed}, `
0590| 150:      + 'so the median close ratio cannot be judged.',
0591| 154:function checkSide(
0592| 155:  basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
0593| 159:  if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
0594| 160:  if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
0595| 162:    const observedRatio = ratioOrUndefined(numerator, denominator);
0596| 163:    if (observedRatio !== undefined) side.observedRatio = observedRatio;
0597| 165:  const { observedRatio, expectedRatio } = side;
0598| 166:  if (observedRatio !== undefined && expectedRatio !== undefined) {
0599| 167:    side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
0600| 168:    side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
0601| 174: * R-07 confirmation standard (separation condition accepted by the
0602| 175: * fix-2 N-08 ruling): a median-ratio deviation is heuristic evidence
0603| 177: * confirms an inconsistency only when the observed ratio matches a
0604| 181: * the recorded factor beyond tolerance. The separation condition
0605| 183: * tolerance of each other, an observation matching the candidate
0606| 186: * A deviation matching no concrete alternative also stays
0607| 189:function matchedAlternativeCandidate(
0608| 193:    ...CANDIDATE_SPLIT_RATIOS.map(({ num, den }) => splitFactor(num, den).ratio),
0609| 208: * (input is not sufficient) and cannot stay CONFIRMED (the deviation may
0610| 211:export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
0611| 219: * window: within the isolation bounds, and not displaced by a full
0612| 223:function windowCoversDate(
0613| 251:function affectingDroppedRows(
0614| 284:function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
0615| 294:function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
0616| 304:function droppedWindowEvidence(
0617| 311:  const explanation: string[] = [`${coverage}.`];
0618| 318:    explanation.push(hasMedians
0619| 329:    explanation.push(actionInput);
0620| 337:      explanation: explanation.join(' '),
0621| 343:function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
0622| 344:  // Price support requires usable windows and proven price and currency bases.
0623| 345:  if (price.supported === undefined) return 'INDETERMINATE';
0624| 346:  if (!price.supported) {
0625| 347:    const { observedRatio, expectedRatio } = price;
0626| 348:    if (observedRatio !== undefined && expectedRatio !== undefined
0627| 349:      && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
0628| 354:  // Plan §0.5: an unknown volume basis (or an uncomputable volume ratio) must
0629| 356:  if (volume.supported === undefined) return 'INDETERMINATE';
0630| 357:  if (volume.supported === false) return 'SUSPECTED_ANOMALY';
0631| 361:function addSideEvidence(
0632| 362:  label: 'price' | 'volume', side: SplitSideCheck, rowRefs: RowRef[],
0633| 365:  const { observedRatio, expectedRatio, supported } = side;
0634| 366:  // R-13: under an UNKNOWN basis there is no expected ratio to judge
0635| 367:  // against, but the observed ratio and the price rows it came from are
0636| 369:  if (observedRatio !== undefined && (expectedRatio === undefined || supported === undefined)) {
0637| 372:      observed: decimalToString(observedRatio),
0638| 374:      explanation:
0639| 375:        `The observed median ${label} ratio across the split window; the ${label} basis is `
0640| 380:  if (observedRatio === undefined || expectedRatio === undefined || supported === undefined) return;
0641| 383:    observed: decimalToString(observedRatio),
0642| 384:    expected: decimalToString(expectedRatio),
0643| 386:    explanation: supported
0644| 387:      ? `The median ${label} ratio is within tolerance for the declared ${side.basis} basis.`
0645| 388:      : `The median ${label} ratio falls outside tolerance for the declared ${side.basis} basis.`,
0646| 390:  (supported ? supportingEvidence : counterEvidence).push(evidence);
0647| 393:function checkSplitWindow(
0648| 403:  const currencyEvidence = unprovenWindowCurrencyEvidence([...pre, ...post], 'SPLIT.CURRENCY_BASIS_UNPROVEN');
0649| 404:  const priceCurrencyBasisProven = currencyEvidence === undefined;
0650| 405:  const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
0651| 406:  const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
0652| 407:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0653| 408:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0654| 409:  const price = priceCurrencyBasisProven
0655| 410:    ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
0656| 412:  const volume = checkSide(
0657| 413:    config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
0658| 417:  if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
0659| 424:    explanation:
0660| 433:  addSideEvidence('volume', volume, windowRefs, supportingEvidence, counterEvidence);
0661| 434:  if (price.supported === false && price.observedRatio !== undefined && price.expectedRatio !== undefined) {
0662| 436:      price.observedRatio, price.expectedRatio, config.priceTolerancePct,
0663| 441:        observed: decimalToString(price.observedRatio),
0664| 444:        explanation:
0665| 445:          `The observed price ratio matches the alternative factor ${decimalToString(alternative)} `
0666| 446:          + `within tolerance while refuting the recorded factor ${decimalToString(price.expectedRatio)}; `
0667| 451:        observed: decimalToString(price.observedRatio),
0668| 452:        expected: decimalToString(price.expectedRatio),
0669| 454:        explanation:
0670| 455:          'The median price ratio deviates from the recorded factor but matches no other concrete '
0671| 457:          + 'can produce such a deviation, so it is suspected, not confirmed.',
0672| 462:  if (currencyEvidence !== undefined) {
0673| 463:    counterEvidence.push(currencyEvidence);
0674| 464:    missingEvidence.push(currencyEvidence.explanation);
0675| 474:      explanation: 'The available factor comparisons yielded no counter-evidence.',
0676| 488:  if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
0677| 489:  if (volume.basis === 'UNKNOWN') {
0678| 490:    missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
0679| 493:    missingEvidence.push('A zero pre-split median volume prevents computing the volume ratio.');
0680| 495:  if (missingEvidence.length === 0) missingEvidence.push('The window and basis declarations are complete.');
0681| 497:  const baseConclusion = splitConclusion(price, volume, config.priceTolerancePct);
0682| 501:    price, priceCurrencyBasisProven, volume, expectedPostClose,
0683| 504:    alternatives: ['Market price movement or trading activity during the window can affect the median ratios.'],
0684| 509:export function checkSplitEvent(
0685| 514:  if (!isValidSplitAction(action)) throw new RangeError('The action must declare a valid stock or reverse split ratio.');
0686| 522:export function checkSplitEvents(
0687| 562:// Book §6.2: a split-like jump is scored from window medians, volume is only
0688| 563:// weak corroboration, and without an explicit action record the conclusion
0689| 573: * Picks the frozen candidate ratio closest to the observed price ratio in
0690| 576:export function selectSplitCandidate(priceRatio: Decimal): SplitCandidateSelection {
0691| 580:    const residual = logResidual(priceRatio, factor.ratio);
0692| 585:        relativeResidual: relativeResidual(priceRatio, factor.ratio),
0693| 610:  singleDayRatio: Decimal;
0694| 611:  /** Single-day ratios of every merged anchor (C-01); one entry when unmerged. */
0695| 612:  singleDayRatios: Decimal[];
0696| 613:  /** Scan ratio used to locate candidate windows. Judging it requires a proven currency basis. */
0697| 614:  priceRatio: Decimal;
0698| 615:  priceCurrencyBasisProven: boolean;
0699| 616:  volumeRatio?: Decimal;
0700| 617:  volumeSupport: VolumeSupport;
0701| 656:  'A genuine market price shock can move the price by a split-like ratio.',
0702| 657:  'A currency or unit change in the source data can mimic a split ratio.',
0703| 658:  'A provider basis change (adjusted vs unadjusted history) can mimic a split ratio.',
0704| 661:function hypothesisVolumeSupport(
0705| 662:  volumeRatio: Decimal | undefined, candidateRatio: Decimal, config: AuditConfig,
0706| 664:  if (volumeRatio === undefined) return 'MISSING';
0707| 665:  if (config.volumeBasis === 'UNKNOWN') return 'UNDECLARED_BASIS';
0708| 666:  const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
0709| 667:  return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
0710| 675:  singleDayRatio: Decimal;
0711| 679:function findAnchors(
0712| 687:    const singleDayRatio = previous.close.div(current.close);
0713| 689:    if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
0714| 697:    anchors.push({ index, singleDayRatio, record });
0715| 708:function anchorWindows(
0716| 720:function buildRecordedHypothesis(
0717| 746:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0718| 747:  if (priceRatio === undefined) return undefined;
0719| 749:  const windowCandidate = selectSplitCandidate(priceRatio);
0720| 750:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0721| 751:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0722| 752:  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
0723| 753:    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
0724| 755:  const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
0725| 756:  const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
0726| 772:    singleDayRatio: anchor.singleDayRatio,
0727| 773:    singleDayRatios: [anchor.singleDayRatio],
0728| 774:    priceRatio,
0729| 775:    priceCurrencyBasisProven: check.priceCurrencyBasisProven,
0730| 776:    volumeRatio,
0731| 777:    volumeSupport,
0732| 792:function buildMergedHypothesis(
0733| 808:  const currencyEvidence = unprovenWindowCurrencyEvidence(
0734| 811:  const priceCurrencyBasisProven = currencyEvidence === undefined;
0735| 814:  // Candidate-based evidence requires a proven window currency basis.
0736| 818:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0737| 819:  if (priceRatio === undefined) return undefined;
0738| 821:  const windowCandidate = selectSplitCandidate(priceRatio);
0739| 822:  if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
0740| 827:  // move (product of the single-day ratios): one leg of a two-day move can
0741| 830:    (product, anchor) => product.mul(anchor.singleDayRatio),
0742| 834:    logResidual(combinedJump, windowCandidate.factor.ratio)
0743| 840:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0744| 841:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0745| 842:  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
0746| 843:    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
0747| 845:  const volumeSupport = priceCurrencyBasisProven
0748| 846:    ? hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config)
0749| 853:  const supportingEvidence: EvidenceItem[] = priceCurrencyBasisProven ? [{
0750| 855:    observed: decimalToString(priceRatio),
0751| 856:    expected: decimalToString(windowCandidate.factor.ratio),
0752| 858:    explanation:
0753| 859:      'The window-median price ratio is within tolerance of the candidate split ratio; '
0754| 860:      + 'a price ratio alone can never confirm a split.',
0755| 862:  if (priceCurrencyBasisProven && cluster.length > 1) {
0756| 866:        observed: decimalToString(anchor.singleDayRatio),
0757| 868:        explanation:
0758| 869:          `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
0759| 870:          + 'within one window are reported as one hypothesis (combined window ratio above).',
0760| 889:  // Fix-6 J-04: evidence inherits the main computation's window,
0761| 947:      explanation:
0762| 949:        + 'during parsing or validation, so its declared ratio cannot be used and the '
0763| 959:        explanation: unknownOffDateOnly
0764| 976:        explanation: recordExistence === 'not-provided'
0765| 995:      explanation:
0766| 1006:      explanation: offDateUnknownSentences,
0767| 1012:      ? `A usable split ratio from the dropped split record (${droppedSplitText}); `
0768| 1013:        + 'the record was provided but dropped before the audit, so its ratio is unknown.'
0769| 1042:  if (volumeSupport === 'SUPPORTS' && volumeRatio !== undefined) {
0770| 1045:      observed: decimalToString(volumeRatio),
0771| 1047:        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
0772| 1050:      explanation:
0773| 1051:        'The window-median volume ratio weakly corroborates the candidate split ratio; '
0774| 1052:        + 'volume corroboration alone cannot confirm a split.',
0775| 1054:  } else if (volumeSupport === 'CONTRADICTS' && volumeRatio !== undefined) {
0776| 1057:      observed: decimalToString(volumeRatio),
0777| 1059:        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
0778| 1062:      explanation:
0779| 1063:        'The window-median volume ratio does not support the candidate split ratio.',
0780| 1065:  } else if (volumeSupport === 'MISSING') {
0781| 1067:      'Volume corroboration is unavailable because a window median volume is zero or missing.',
0782| 1069:  } else if (priceCurrencyBasisProven) {
0783| 1071:      'The undeclared volume basis prevents judging volume corroboration.',
0784| 1074:  if (currencyEvidence !== undefined) {
0785| 1075:    counterEvidence.push(currencyEvidence);
0786| 1076:    missingEvidence.push(currencyEvidence.explanation);
0787| 1095:    singleDayRatio: first.singleDayRatio,
0788| 1096:    singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
0789| 1097:    priceRatio,
0790| 1098:    priceCurrencyBasisProven,
0791| 1099:    volumeRatio,
0792| 1100:    volumeSupport,
0793| 1109:    // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
0794| 1111:      !priceCurrencyBasisProven || volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
0795| 1128:export function detectSplitHypotheses(
0796| session-audit.ts:4:  affectingCertainty, droppedRowIdentity, droppedSymbolExcluded,
0797| session-audit.ts:44:  /** Intraday rows dropped before this check ran (R-04). */
0798| session-audit.ts:45:  droppedBarCount: number;
0799| session-audit.ts:46:  droppedRowRefs: RowRef[];
0800| session-audit.ts:47:  /** Daily price rows dropped for this session date (fix-3 M-03). */
0801| session-audit.ts:48:  droppedDailyCount: number;
0802| session-audit.ts:49:  droppedPriceRefs: RowRef[];
0803| session-audit.ts:84:  return rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
0804| session-audit.ts:223:  droppedAffecting: readonly AffectingDroppedRow[] = [],
0805| session-audit.ts:224:  droppedPricesAffecting: readonly AffectingDroppedRow[] = [],
0806| session-audit.ts:227:  const dropped = droppedAffecting.map(({ entry }) => entry);
0807| session-audit.ts:228:  const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
0808| session-audit.ts:241:  const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0809| session-audit.ts:242:  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
0810| session-audit.ts:251:    || dropped.length > 0
0811| session-audit.ts:252:    // Fix-3 M-03: a dropped daily bar for this session date (for
0812| session-audit.ts:256:    || droppedPrices.length > 0
0813| session-audit.ts:343:      observed: `${unknownBars.length} bar(s) labelled unknown`,
0814| session-audit.ts:350:  if (dropped.length > 0) {
0815| session-audit.ts:353:      observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0816| session-audit.ts:354:      rowRefs: droppedRowRefs,
0817| session-audit.ts:357:          droppedAffecting,
0818| session-audit.ts:358:          (rows) => `${rows.length} intraday row(s) for this session date were dropped during parsing or `
0819| session-audit.ts:360:          (rows) => `${rows.length} dropped intraday row(s) may belong to this session date `
0820| session-audit.ts:361:            + `(attribution unknown) and were dropped during parsing or validation (${rowList(rows)})`,
0821| session-audit.ts:366:  if (droppedPrices.length > 0) {
0822| session-audit.ts:369:      observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0823| session-audit.ts:370:      rowRefs: droppedPriceRefs,
0824| session-audit.ts:373:          droppedPricesAffecting,
0825| session-audit.ts:374:          (rows) => `${rows.length} daily price row(s) for this session date were dropped during `
0826| session-audit.ts:376:          (rows) => `${rows.length} dropped daily price row(s) may belong to this session date `
0827| session-audit.ts:377:            + `(attribution unknown) and were dropped during parsing or validation (${rowList(rows)})`,
0828| session-audit.ts:397:  const fallbackRefs = droppedRowRefs.length > 0
0829| session-audit.ts:398:    ? droppedRowRefs
0830| session-audit.ts:399:    : droppedPriceRefs.length > 0
0831| session-audit.ts:400:      ? droppedPriceRefs
0832| session-audit.ts:432:  if (droppedPrices.length > 0) {
0833| session-audit.ts:435:        droppedPricesAffecting,
0834| session-audit.ts:436:        (rows) => `${rows.length} daily price row(s) for this session date were dropped before `
0835| session-audit.ts:438:        (rows) => `${rows.length} dropped daily price row(s) may belong to this session date `
0836| session-audit.ts:439:          + `(attribution unknown) and were dropped before the audit `
0837| session-audit.ts:450:      `${unknownBars.length} bar(s) carry the unknown session label; `
0838| session-audit.ts:454:  if (dropped.length > 0) {
0839| session-audit.ts:457:        droppedAffecting,
0840| session-audit.ts:458:        (rows) => `${rows.length} intraday row(s) for this session date were dropped before the audit `
0841| session-audit.ts:460:        (rows) => `${rows.length} dropped intraday row(s) may belong to this session date `
0842| session-audit.ts:461:          + `(attribution unknown) and were dropped before the audit `
0843| session-audit.ts:493:    droppedBarCount: dropped.length,
0844| session-audit.ts:494:    droppedRowRefs,
0845| session-audit.ts:495:    droppedDailyCount: droppedPrices.length,
0846| session-audit.ts:496:    droppedPriceRefs,
0847| session-audit.ts:516:  droppedIntraday: readonly DroppedRow[] = [],
0848| session-audit.ts:517:  droppedPrices: readonly DroppedRow[] = [],
0849| session-audit.ts:529:    dropped: AffectingDroppedRow[];
0850| session-audit.ts:534:    const group = groups.get(key) ?? { symbol, sessionDate, bars: [], dropped: [] };
0851| session-audit.ts:542:  // attributed to that session day (a day whose bars were all dropped
0852| session-audit.ts:549:  for (const entry of droppedIntraday) {
0853| session-audit.ts:552:      groupFor(entry.symbol, entry.sessionDate).dropped.push({ entry, certain: true });
0854| session-audit.ts:559:      if (droppedSymbolExcluded(entry, group.symbol)) continue;
0855| session-audit.ts:561:      group.dropped.push({
0856| session-audit.ts:568:  // Fix-3 M-03: dropped daily bars reach the session check of their
0857| session-audit.ts:570:  // rules as dropped intraday rows. Dropped price rows never create
0858| session-audit.ts:575:    for (const entry of droppedPrices) {
0859| session-audit.ts:576:      if (droppedSymbolExcluded(entry, group.symbol)) continue;
0860| session-audit.ts:594:      group.dropped,
0861| evidence.ts:128:  const recordNote = hypothesis.recordExistence === 'dropped'
0862| evidence.ts:129:    ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
0863| evidence.ts:132:        ? 'with no split action record for the event date. The dropped rows with unresolved symbol attribution '
0864| evidence.ts:136:          + '(dropped rows with unknown attribution may include one).'
0865| evidence.ts:286:  // Qualify the displayed amounts when dropped rows can change either total.
0866| evidence.ts:291:      + (check.cashCapGainDroppedUnknown ? ', usable records only (dropped rows may add unknown amounts)' : '')
0867| evidence.ts:308:    // Fix-2 N-03: a synthetic group (all cash rows dropped) anchors its
0868| evidence.ts:309:    // evidence on the dropped rows, never on an empty reference list.
0869| evidence.ts:312:      check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
0870| evidence.ts:317:      check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
0871| evidence.ts:343:    ? ` ${check.unknownBarCount} bar(s) carry the unknown session label.`
0872| evidence.ts:345:  const dropped = check.droppedBarCount > 0
0873| evidence.ts:346:    ? ` ${check.droppedBarCount} intraday row(s) were dropped before the audit.`
0874| evidence.ts:348:  const droppedDaily = check.droppedDailyCount > 0
0875| evidence.ts:349:    ? ` ${check.droppedDailyCount} daily price row(s) were dropped before the audit.`
0876| evidence.ts:353:    + `and the all-session aggregation ${all} the daily bar.${unknown}${dropped}${droppedDaily}`
0877| 
0878| exec
0879| /bin/bash -lc "cd src/core; nl -ba distribution-audit.ts|sed -n '183,204p;489,535p;589,601p;644,703p;765,855p'; grep -nE 'currency|Currency|singleDayRatio|Ratio|droppedWindowEvidence' split-audit.ts; sed -n '260,305p' evidence.ts; tail "'$(cat /tmp/r9dir)/unit.log' in /home/hatch/workspace/p048-establishment-r9
0880|  succeeded in 533ms:
0881|    183	function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
0882|    184	  switch (kind) {
0883|    185	    case 'ORDINARY_ONLY':
0884|    186	      return amounts.ordinary;
0885|    187	    case 'TOTAL':
0886|    188	      return amounts.ordinary.plus(amounts.capitalGain);
0887|    189	    case 'DOUBLE_COUNT':
0888|    190	      return amounts.ordinary.plus(amounts.capitalGain.mul(2));
0889|    191	    case 'UNKNOWN_COUNTED':
0890|    192	      return amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown);
0891|    193	  }
0892|    194	}
0893|    195	
0894|    196	const INTERPRETATION_KINDS: DistributionInterpretationKind[] = [
0895|    197	  'ORDINARY_ONLY', 'TOTAL', 'DOUBLE_COUNT', 'UNKNOWN_COUNTED',
0896|    198	];
0897|    199	
0898|    200	/**
0899|    201	 * Builds the four interpretations for one observation interval. When
0900|    202	 * several ex-dates share the interval (R-03), each interpretation's
0901|    203	 * theoretical multiplier is the product of the per-event multipliers
0902|    204	 * (1 - D_kind_i / P_prev); the single observed multiplier is compared
0903|    489	  // inputs come from the whole cluster, not this ex-date alone.
0904|    490	  const clusterActions = cluster.groups.flatMap((entry) => entry.actions);
0905|    491	  // A missing amount and an absent category contribute no currency participant.
0906|    492	  const clusterAmountRows = clusterActions.filter((action) => action.cashAmount !== undefined);
0907|    493	  const priceRows = [prevRow, exRow].filter((row) => row !== undefined);
0908|    494	  const universe = [...clusterAmountRows, ...priceRows];
0909|    495	  const universeUndeclared = universe.every((row) => row.currency === undefined);
0910|    496	  const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
0911|    497	  const currencyConflict = currencies.size > 1;
0912|    498	  const clusterEvents = cluster.groups.map((entry) => {
0913|    499	    const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
0914|    500	      (certain && row.exDate === entry.exDate) || !(row.reliableDate && row.exDate !== entry.exDate));
0915|    501	    const category = (actionType: string) => {
0916|    502	      const droppedUnknown = possibleDropped.some(({ entry: row }) =>
0917|    503	        !row.reliableActionType || row.actionType === actionType);
0918|    504	      const rows = entry.actions.filter((action) => action.actionType === actionType);
0919|    505	      const amountRows = rows.filter(
0920|    506	        (action): action is CorporateAction & { cashAmount: Decimal } => action.cashAmount !== undefined,
0921|    507	      );
0922|    508	      const missingAmountRows = rows.filter((action) => action.cashAmount === undefined);
0923|    509	      const basis = currencyBasis(amountRows, universeUndeclared);
0924|    510	      const amount = sumDecimals(amountRows.map((action) => action.cashAmount));
0925|    511	      return { droppedUnknown, amountRows, missingAmountRows, basis, amount };
0926|    512	    };
0927|    513	    const cashCoverage = category('cash_dividend');
0928|    514	    const capGainCoverage = category('capital_gain_distribution');
0929|    515	    const rocCoverage = category('return_of_capital');
0930|    516	    const unknownCoverage = category('unknown_cash_distribution');
0931|    517	    const complete = (coverage: ReturnType<typeof category>) =>
0932|    518	      !coverage.droppedUnknown && coverage.missingAmountRows.length === 0;
0933|    519	    const cashCapGainComplete = complete(cashCoverage) && complete(capGainCoverage);
0934|    520	    const cashCapGainDroppedUnknown = cashCoverage.droppedUnknown || capGainCoverage.droppedUnknown;
0935|    521	    const subtractionBasis = currencyBasis(
0936|    522	      [...cashCoverage.amountRows, ...capGainCoverage.amountRows], universeUndeclared,
0937|    523	    );
0938|    524	    const subtractionComparable = subtractionBasis.comparable;
0939|    525	    const ordinaryBasis = includesCapitalGains ? subtractionBasis : cashCoverage.basis;
0940|    526	    const missingOrdinaryRows = includesCapitalGains
0941|    527	      ? [...cashCoverage.missingAmountRows, ...capGainCoverage.missingAmountRows]
0942|    528	      : cashCoverage.missingAmountRows;
0943|    529	    const ordinaryComputable = ordinaryBasis.comparable && missingOrdinaryRows.length === 0;
0944|    530	    const ordinary = ordinaryComputable
0945|    531	      ? includesCapitalGains ? cashCoverage.amount.minus(capGainCoverage.amount) : cashCoverage.amount
0946|    532	      : new Decimal(0);
0947|    533	    return {
0948|    534	      exDate: entry.exDate,
0949|    535	      cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
0950|    589	  );
0951|    590	  const clusterReturnOfCapital = sumDecimals(clusterEvents.map((event) => event.rocCoverage.amount));
0952|    591	  const clusterCapitalGain = sumDecimals(clusterEvents.map((event) => event.capitalGain));
0953|    592	  const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
0954|    593	    || dropped.length > 0;
0955|    594	
0956|    595	  const prevClose = prevRow?.close;
0957|    596	  let fPrev: Decimal | undefined;
0958|    597	  let fEx: Decimal | undefined;
0959|    598	  let mObserved: Decimal | undefined;
0960|    599	  if (prevRow?.adjClose !== undefined && prevClose !== undefined) {
0961|    600	    fPrev = ratioOrUndefined(prevRow.adjClose, prevClose);
0962|    601	  }
0963|    644	  const theoryBroken = missingAmount || !priceComparisonProven || provenNegativeDates.length > 0;
0964|    645	  const computable = mDistribution !== undefined && priceComparisonProven && !missingAmount && !splitFactorUnknown;
0965|    646	  const computableKinds = new Set<DistributionInterpretationKind>();
0966|    647	  if (provenNegativeDates.length === 0 && (priceComparisonProven || priceRows.length === 0)) {
0967|    648	    const cashRows = clusterEvents.flatMap((event) => event.cashCoverage.amountRows);
0968|    649	    const totalRows = [...cashRows, ...clusterEvents.flatMap((event) => event.capGainCoverage.amountRows)];
0969|    650	    const unknownCountedRows = [...totalRows, ...clusterEvents.flatMap((event) => event.unknownCoverage.amountRows)];
0970|    651	    const cashComplete = clusterEvents.every((event) => event.cashComplete);
````

