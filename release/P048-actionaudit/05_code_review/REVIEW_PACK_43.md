## evidence/review/astra_output_round6.txt (part 5/5)
SHA-256: 92ee87b5161d39af104438f38af14aae89161abdfe1714b57ca60e26492fa719
Bytes: 413448
Lines: 6320
Part: 5/5, lines 5429-6320

````text
5429| 附件 `positive`、`syntheticZero`、`incomplete`、`fixed`。两项专门断言失败。缺失输入样本均为 I。
5430| 
5431| ---
5432| 
5433| ### J-04 — P1：拆股 unknown 档将可靠异日行纳入当日候选，并混淆存在性与可用性
5434| 
5435| **位置**
5436| 
5437| - `src/core/split-audit.ts:832–845`
5438| - `src/core/split-audit.ts:871–879`
5439| - `src/core/split-audit.ts:917–919`
5440| - `src/core/evidence.ts:124–128`
5441| 
5442| **规格依据**：PROJECT_BOOK §6.2、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-02、L-01 记录存在性及逐字段可靠性契约。
5443| 
5444| **触发 A**
5445| 
5446| 跳变日为 03-10，唯一 action 行为：
5447| 
5448| ```csv
5449| ,2026-03-09,stock_split,,-2,1
5450| ```
5451| 
5452| symbol 不可靠，日期 03-09 可靠。
5453| 
5454| **实际输出**
5455| 
5456| ```text
5457| with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one).
5458| ```
5459| 
5460| 另一个反证写道：
5461| 
5462| > Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol
5463| 
5464| 该行确实可能属于 X，但它不可能是 03-10 的记录。可靠日期已经排除了这一点。
5465| 
5466| 将输入改成 `X,2026-03-09,mistyped,2,,`，同样触发。
5467| 
5468| **触发 B**
5469| 
5470| ```csv
5471| ,2026-03-10,stock_split,,2,1
5472| ```
5473| 
5474| 此时当日是否存在记录确实无法判断。其 missingEvidence 仍写：
5475| 
5476| > Whether a usable corporate action record exists for the suspected split cannot be determined
5477| 
5478| 然而该文件已经处理完毕，当前没有可用拆股记录是已知事实。无法确定的是被删行能否证明原始记录存在。
5479| 
5480| **错误原因**
5481| 
5482| S:839 将所有不符合 `isCertainSplit` 的窗口内候选统一放入 `unknownActionRows`，未先根据可靠日期排除异日记录。unknown 模板又将记录存在性和可用性混用。
5483| 
5484| **预期**
5485| 
5486| - 可靠异日但 symbol 未知的记录可以保守影响窗口。
5487| - 保留 unknown 档时，也必须说明该行已知日期，不得暗示它可能属于本事件日。
5488| - 当日归属不确定时，明确区分「没有可用记录」与「原始记录是否存在无法证明」。
5489| 
5490| **本地复现**
5491| 
5492| 附件 `offSym`、`offType`、`unknown`、`dateSplit`。两项专门断言失败。
5493| 
5494| 本项没有否定 R5 原始 certain 异日场景的修复。其直接影响 K-02 的完整存在性契约。
5495| 
5496| ---
5497| 
5498| ### J-05 — P2：混合现金类型证据的引用限定不清
5499| 
5500| **位置**
5501| 
5502| - `src/core/distribution-audit.ts:387–388`
5503| - `src/core/distribution-audit.ts:540–550`
5504| - `src/core/distribution-audit.ts:561–563`
5505| 
5506| **规格依据**：PROJECT_BOOK §6.3、§7.4；IMPLEMENTATION_PLAN §0；L-02 三分类证据解释契约。
5507| 
5508| **触发**
5509| 
5510| ```csv
5511| X,2026-03-10,mistyped,2,,
5512| X,wrong,cash_dividend,2,,
5513| ```
5514| 
5515| a2 类型未知，a3 类型明确为现金且日期未知。
5516| 
5517| **实际输出**
5518| 
5519| 同一项 `DIST.ACTION_RECORD` 同时引用 a2、a3，解释中先写：
5520| 
5521| > dropped cash-type record(s) with unreliable attribution exist
5522| 
5523| 随后又写：
5524| 
5525| > the dropped action row(s) cited have unknown type and may involve a cash distribution
5526| 
5527| 后一处使用整体引用集合描述未知类型，未限定其中只有 a2 的类型未知。a3 已经能证明现金类型。
5528| 
5529| **预期**
5530| 
5531| 按行或按准确的子集合明确区分 unknownType 与 possibleCash，避免把整个引用集合描述成类型未知。
5532| 
5533| **本地复现**
5534| 
5535| 附件 `A`、`sym`。`J-05 mixed types cannot all be labelled unknown` 断言失败。
5536| 
5537| 本项定为 P2。主身份判断及金额未知正确，已有前句限定提供了部分解释，但整体引用的阅读仍有歧义。
5538| 
5539| ---
5540| 
5541| ## 5. 已查无发现项
5542| 
5543| 以下路径在当前被审版本中没有发现需要重新开启的缺陷。
5544| 
5545| 1. **K-01 对齐可证性**：末列未终止引号的可靠前缀、字段数不等、早引号、吞并行全不可靠，以及跨 symbol 的精确降级。
5546| 2. **L-01 原始触发**：03-09 certain 被删拆股不再被作为 03-10 的确定记录；异日单列引用正确。
5547| 3. **L-02 原始身份方向**：归属不可靠现金行不再独立证明特定日期现金存在。certain 现金身份保留。
5548| 4. **L-03 及 K-05**：同文件、跨文件、三文件同行号，拆股、分配、session、validation 身份及三种导出格式。
5549| 5. **L-04 及 K-07**：正常计数、吞并行、重复表头、表头 tokenizer、结构拒绝、限额封顶、预 tokenize 拒绝及验证阶段 symbol 限额。
5550| 6. **L-05**：actions 未提供、合法空文件、已提供被拒绝三态分离。intraday 未提供没有生成 session 检查。
5551| 7. **降级方向**：本轮没有发现新增证据句参与结论升级，未复现应降级却保持 C/F 的业务结果。
5552| 8. **确定性**：固定时间条件下异日证据、possible 现金解释、行身份和联合集合序列化稳定。
5553| 9. **回归迁移**：五处断言改写没有降低既有缺陷检测强度。
5554| 10. **性能门禁保留**：既有行数断言、250k 拆股发现检查、min-of-3 和原始耗时披露未被移除，限额未放宽。
5555| 
5556| ---
5557| 
5558| ## 6. 总评与修复优先级
5559| 
5560| ### 6.1 严重度对账
5561| 
5562| | 严重度 | 数量 | ID |
5563| |---|---:|---|
5564| | P0 | **0** | — |
5565| | P1 | **4** | J-01、J-02、J-03、J-04 |
5566| | P2 | **1** | J-05 |
5567| | P3 | **0** | — |
5568| 
5569| 本轮未发现错误业务结论方向，但发现四项足以影响审计证据可信度的 P1。
5570| 
5571| ### 6.2 建议 fix-6 顺序
5572| 
5573| | 优先级 | 修复项 | 最低回归要求 |
5574| |---|---|---|
5575| | 1 | **J-02** 联合区间金额未知 | 两个未知组、可用＋未知组均不得输出未知组的零金额或单位乘数，且补齐对应引用 |
5576| | 2 | **J-03** 负值语义证据 | 正值组不得自称负值；缺失现金金额不得证明字段语义矛盾；联合矛盾引用真实发生日期 |
5577| | 3 | **J-01** 联合区间他日现金归属 | 同时覆盖无 certain 和有 certain 两个模板，明确排除他日记录属于本组 |
5578| | 4 | **J-04** 拆股存在性 | 异日＋symbol 不可靠、异日＋类型未知、当日归属未知分别检查 hypothesis、counterEvidence、missingEvidence |
5579| | 5 | **J-05** 三分类引用限定 | 混合类型按集合或逐行准确限定，确保文字与引用一一对应 |
5580| 
5581| 建议将本轮复现包的八个反例断言在修复后迁入独立回归集，同时保留原始 394 项基线。下一轮应重点验证同一 finding 的全部 evidence item，尤其是辅助解释与主计算结果的一致性。
5582| 
5583| **最终裁定：NO-GO。** 当前 `0e2e141` 尚未满足 P0/P1 均为零的冻结条件。建议完成 fix-6 后再进行 T013 收口复审。
5584| tokens used
5585| 112,360
5586| # P048 ActionAudit — T013 Round 6 定向复审报告
5587| 
5588| **总评：NO-GO，暂不进入 T014 发布冻结。**
5589| 
5590| 被审分支 `p048-r6`，commit `0e2e141`。本轮确认 fix-5 已消除 R5 的主要触发缺陷，但联合区间、现金金额呈现和拆股存在性解释仍有直接反例。
5591| 
5592| | 指标 | 本轮结果 |
5593| |---|---:|
5594| | FIXED | 7 |
5595| | PARTIALLY_FIXED | 2 |
5596| | NOT_FIXED | 0 |
5597| | P0 | 0 |
5598| | P1 | 4 |
5599| | P2 | 1 |
5600| | P3 | 0 |
5601| | 原仓库单测 | 394/394 通过 |
5602| | repro-r5 迁移集 | 23/23 通过 |
5603| | fix5 新增回归 | 14/14 通过 |
5604| | 本轮自构造反例断言 | 8 项失败，归并为 5 个发现 |
5605| 
5606| **最重要的发现是 J-02。** 同一个分配 finding 一方面明确声明金额未知，另一方面在 `DIST.INTERVAL_JOINT` 中输出 `D=0, multiplier=1`。这直接违反了 K-03 的金额证明精度契约。
5607| 
5608| ### 复审附件
5609| 
5610| - [下载 R6 本地复现包](sandbox:/tmp/R6-0e2e141.zip) — 包含补充测试源码、43 组 Worker 样本输出、反例运行日志及原始回归日志。
5611| - [逐场景证据原文](sandbox:/tmp/R6-evidence.md) — 包含 hypothesis、supportingEvidence、counterEvidence、missingEvidence、RowRef 及 limitations。
5612| - [原始 Worker 报告数据](sandbox:/tmp/r6.json)
5613| 
5614| 本轮在临时副本中运行测试，没有修改被审仓库源码或既有测试。
5615| 
5616| **规格依据限制**：已查阅 R5 报告、FIX5_REPORT、BUILD_LOG 末两节、实际存在于 `evidence/review/astra_final_round5.md` 的历史审查材料以及历轮规格引用。工作树没有独立冻结规格文件，未独立核对 PROJECT_BOOK 和 IMPLEMENTATION_PLAN 的规格哈希。下文章节号按历史报告及本轮给定契约引用。
5617| 
5618| 另须说明，当前代码 `src/core/types.ts:4` 的实际四态枚举使用 `SUSPECTED_ANOMALY`。以下将其简称为 S，与任务中的 SUSPECTED 对应。
5619| 
5620| ---
5621| 
5622| ## 1. 逐条裁定表
5623| 
5624| 下文代码路径简写如下。
5625| 
5626| - `S` = `src/core/split-audit.ts`
5627| - `D` = `src/core/distribution-audit.ts`
5628| - `T` = `src/core/types.ts`
5629| - `E` = `src/core/evidence.ts`
5630| - `A` = `src/core/audit.ts`
5631| - `W` = `src/worker/audit.worker.ts`
5632| - `CSV` = `src/io/csv.ts`
5633| - `Session` = `src/core/session-audit.ts`
5634| 
5635| 测试文件均位于 `tests/unit/`。
5636| 
5637| | ID | 裁定 | 当前代码证据 | 回归测试位置与证明力 | 裁定理由 |
5638| |---|---|---|---|---|
5639| | L-01 | **FIXED** | S:830–859、903–934 | `repro-r5-astra.test.ts:70`，`a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10`；`fix5-regressions.test.ts:73–149` 四分支。确实检查单列证据和日期引用 | R5 原始 certain 异日拆股不再证明当日存在性。 |
5640| | L-02 | **FIXED** | D:517–550、764–783 | `repro-r5-astra.test.ts:93,111` A/B；`repro-r5-coordinator.test.ts:267` Q7b；`fix5-regressions.test.ts:154` symbol 变体。能阻止原错误身份断言，未完全约束引用限定 | 原触发中归属不可靠的现金行不再独立证明当日现金身份。其他证据通道残余见 J-01、J-05。 |
5641| | L-03 | **FIXED** | T:317–339；S:264、397–405、974–979；D:655–680；Session:84、353–378 | `repro-r5-astra.test.ts:131`；`repro-r5-coordinator.test.ts:294` Q8；`fix5-regressions.test.ts:198,220`。原测试部分断言偏弱，本轮实测补足 | 跨文件同物理行号能够以文件身份区分。 |
5642| | L-04 | **FIXED** | CSV:464–512；A:137–144；W:186–197 | `repro-r5-astra.test.ts:175`；`repro-r5-coordinator.test.ts:344` Q9；`fix5-regressions.test.ts:244,254,273`。全量计数与封顶披露均有精确断言 | 表头 tokenizer、MULTI_LAYER_HEADER 拒绝不再静默封顶。 |
5643| | L-05 | **FIXED** | T:206–215；W:229–233、260–261；S:840–845、883–897、920–927；E:129–134；A:121–130 | `repro-r5-astra.test.ts:193`；`fix5-regressions.test.ts:293,304,315`。明确区分未提供、合法空文件、已拒绝 | 未提供文件不再进入 absent 档。 |
5644| | K-02 | **PARTIALLY_FIXED** | S:835–845、871–879、917–919；E:124–134 | `fix4-regressions.test.ts:116,130,141`；`repro-r5-coordinator.test.ts:189,204` Q5/Q6；本轮 `round6.test.ts` J-04 | 六档典型路径成立，但 unknown 档仍混淆记录存在性、可用性，以及可靠异日与当日候选。 |
5645| | K-03 | **PARTIALLY_FIXED** | D:387–388、417–433、520–550、595–610、638–650 | `fix4-regressions.test.ts:150,165`；`fix5-regressions.test.ts:173`；本轮 J-01、J-02、J-03、J-05 | 主证据的金额未知已修复，联合区间与字段语义证据仍能输出虚构金额或错误归属。 |
5646| | K-05 | **FIXED** | T:303–339；S:236–278；D:652–684；Session:350–379；E:400–425、510–516 | `fix4-regressions.test.ts:185,222`；`repro-r5-coordinator.test.ts:294`；`fix5-regressions.test.ts:198,220`；本轮 `three`、`cross` | 确定/可能分组、CODE observed、validation 锚点的文件身份可以对应结构化 RowRef。 |
5647| | K-07 | **FIXED** | CSV:333–342、426–443、464–525、841–851；W:186–197；A:137–144 | `repro-r5-coordinator.test.ts:333,344` Q14/Q9；`fix4-regressions.test.ts:326,338`；`fix5-regressions.test.ts:244–288` | 正常、封顶拒绝、非限额拒绝和预 tokenize 拒绝均能按约定对账，未发现静默截断。 |
5648| 
5649| ### 1.1 裁定边界
5650| 
5651| L-01 与 L-02 按本轮指定的原触发条件判 FIXED。K-02 与 K-03 按完整契约判 PARTIALLY_FIXED。
5652| 
5653| 例如 L-02 原始 A 变体已经不会输出「该日期的所有现金记录都被删除」，但同一 finding 的联合区间仍可能虚构 `D=0`。后者属于 K-03 全域反例，单独记入 J-02。
5654| 
5655| ---
5656| 
5657| ## 2. 证据证明精度抽查
5658| 
5659| ### 2.1 构造与结果记号
5660| 
5661| 拆股基准输入采用 `fix5-regressions.test.ts:52–70` 的价格序列，X 在 2026-03-10 从 100 跳至 50，成交量从 1 变为 2，前后各有五个价格观测。
5662| 
5663| 现金联合区间使用以下价格端点。
5664| 
5665| ```csv
5666| symbol,date,open,high,low,close,adj_close,volume
5667| X,2026-03-09,100,100,100,100,100,1
5668| X,2026-03-12,50,50,50,50,50,2
5669| ```
5670| 
5671| actions 表头统一为：
5672| 
5673| ```csv
5674| symbol,ex_date,action_type,cash_amount,split_num,split_den
5675| ```
5676| 
5677| 简称 `a2` 表示 `{file:"actions:a",row:2}`，`p6`、`i6` 同理。C、S、I、F 分别表示 CONSISTENT、SUSPECTED_ANOMALY、INDETERMINATE、CONFIRMED_INCONSISTENCY。
5678| 
5679| 以下表格摘录决定裁定的证据原文。完整证据可在[逐场景附件](sandbox:/tmp/R6-evidence.md)中逐项核对。
5680| 
5681| ### 2.2 第一组：存在性六档
5682| 
5683| | 场景与关键输入 | 预期 | 实际代码路径与陈述 | 判定 |
5684| |---|---|---|---|
5685| | usable，`X,2026-03-10,stock_split,,2,1` | 有记录，引用 a2，正常计算 | S:626–635、696–722；E:156–190。`X declares a 2:1 split ex-date 2026-03-10`，`SPLIT.ACTION_RECORD` 引用 a2，C | 正确 |
5686| | dropped，`X,2026-03-10,stock_split,,-2,1` | 证明当日记录已提供，缺可用比例 | S:835–848、861–869、914–916。`split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2)`；`A usable split ratio from the dropped split record…`，S | 正确 |
5687| | unavailable，重复 actions 表头 | 说明文件不可用及拒绝码 | CSV:495–499；W:205–227；S:883–895、923–926。`the actions file is unavailable: MULTI_LAYER_HEADER`，引用价格窗口，S | 正确 |
5688| | absent，仅合法 actions 表头 | 唯一允许确定无记录的档位 | S:845、887–897、927。`No corporate action record declares a split at this date`；`A corporate action record for the suspected split is missing.`，价格窗口 p2–p11，S | 正确 |
5689| | unknown，`,2026-03-10,stock_split,,2,1` | 记录存在性未知，已知没有可用记录 | S:871–879、917–919；E:126–128。`split record existence undetermined`，引用 `MISSING_SYMBOL at actions:a:2`，S。但 missingEvidence 写 `Whether a usable corporate action record exists … cannot be determined` | **措辞错误，J-04** |
5690| | not-provided，没有 actions 文件 | 未提供，不能核实，无确定缺失句 | W:231–233；S:883–892、920–922；E:129–131。`No actions file was provided, so whether a corporate action record declares a split at this date cannot be determined`，S | 正确 |
5691| | 当日 certain 被删＋空 symbol 被删 | dropped 优先，未知行仍须引用 | S:843–851、972–985。a2 进入 DROPPED_ACTION_RECORD，a3 进入可能覆盖组，S | 正确 |
5692| | usable＋当日 certain 被删＋空 symbol 被删 | 保留可用记录，降级并引用全部受影响行 | S:696–722、444。`fall in the judged window (actions:a:3) and may fall … (actions:a:4)`，C→I | 正确 |
5693| | unavailable＋同角色 dropped | 整文件不可用不能证明记录缺失 | W:205–227、234–261。标准 Worker 中 actions 整文件解析拒绝返回空 rows 和 droppedRows；actions 验证只有行数限额且先经过解析限额，此组合无正常可达输入 | Worker 路径无反例；未将人为矛盾的核心输入当作真实样本 |
5694| 
5695| 六档典型输入均未误升为 F；只有 absent 出现确定无记录陈述。unknown 档存在性与可用性的文字精度仍有残余。
5696| 
5697| ### 2.3 第二组：窗口内异日被删拆股
5698| 
5699| 窗口边界判断见 S:202–213、239–259、645–655、806–814。
5700| 
5701| | 场景 | 预期 | 实际路径与陈述 | 判定 |
5702| |---|---|---|---|
5703| | ① `X,2026-03-09,stock_split,,-2,1` | absent＋异日证据 | S:835–859、903–934。`A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown.`，S | 正确 |
5704| | ② 日期改为 2026-01-05 | 窗外不影响 | S:211–212、254–258。无 OFF_DATE_DROPPED_SPLIT，无对应窗口引用，仍 absent/S | 正确 |
5705| | ③ 异日 certain＋当日空 symbol | unknown＋异日单列 | S:837–850、903–934。a2 单列异日，a3 支撑存在性未知，S | 档位及引用正确，unknown 通用措辞见 J-04 |
5706| | ④ 异日 certain＋当日 certain | dropped，两个日期分开引用 | S:835–859、861–869、903–911。当日 a3，异日 a2，S | 正确 |
5707| | ⑤ `,2026-03-09,stock_split,,-2,1` | 日期排除当日身份，symbol 只影响窗口归属 | S:832–845；E:126–128。进入 unknown，出现 `dropped rows with unknown attribution may include one`，没有披露已知异日 | **错误，J-04** |
5708| | ⑤补充 `X,2026-03-09,mistyped,2,,` | 日期可靠、类型未知，只能影响窗口 | S:839、871–879。仍以该异日行表示当日存在性无法判断 | **错误，J-04** |
5709| | ⑤对照 `X,wrong,stock_split,,2,1` | 日期无法确定，确实可能为当日 | S:254–258、839–845。unknown，`INVALID_DATE at actions:a:2`，S | 存在性判定正确 |
5710| | ⑥ 窗口首日 03-03、末日 03-16 | 两端均包含 | S:209–212、855–859。两个日期分别出现在单列解释中，引用 a2、a3 | 正确 |
5711| | ⑥ 截断窗口，03-12 另有已记录锚点 | 03-11 包含、03-12 排除于前一个跳变窗口 | S:209–210、650–654、810–811。03-10 finding 仅引用 `dated 2026-03-11 (actions:a:3)` | 正确 |
5712| | 双腿合并 100→50→25，03-11 被删 | 不冒充首腿 03-10 记录 | S:740–765、903–934、1079–1085。合并事件日期为 03-10，03-11 在窗口中单列 | 正确 |
5713| | usable＋异日被删 | usable 记录保留，窗口降级 | S:696–722、397–405。a2 为可用记录，a3 在 DROPPED_ROWS 引用，C→I | 正确；有记录路径使用通用窗口证据 |
5714| 
5715| **关于偏离②**：在 symbol、日期、类型均可靠且日期不同的原始情形，异日行足以排除当日身份，因此保留 absent 可证。实现仍将部分可靠异日行送入 unknown，并在措辞中赋予其当日候选可能性，属于 J-04 的扩展反例。
5716| 
5717| ### 2.4 第三组：现金身份三分类
5718| 
5719| 现金作用域并集由 D:903–958 建立。分类发生在 D:517–525。最终证据由 D:526–571、595–610、638–684、764–783 产生。
5720| 
5721| | 场景与关键行 | 预期 | 实际路径与陈述 | 判定 |
5722| |---|---|---|---|
5723| | ① 当日 `X,2026-03-10,cash_dividend,bad,,` | certainCash，证明身份、金额未知 | D:520–525、533–539。`Every cash distribution record for 2026-03-10 was dropped during parsing or validation`，a2，I | 正确 |
5724| | ② A，`mistyped`＋`X,wrong,cash_dividend,2,,` | unknown，不声称当日现金存在 | D:540–550。`whether a cash distribution record exists cannot be determined for 2026-03-10`，I。随后将全部引用描述为 unknown type | 原身份修复成立；引用表述见 J-05 |
5725| | ② B，当日现金 bad＋wrong 日期现金 | 保留当日 certain，限定可能行 | D:533–539。`Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10`，a2、a3，I | 正确 |
5726| | ② symbol 变体，`mistyped`＋`,2026-03-10,cash_dividend,2,,` | unknown，归属不确定 | D:522–524、540–550。`unreliable attribution`，无确定现金身份，I | 身份正确；同样存在 J-05 措辞问题 |
5727| | ③ 03-10 mistyped＋03-11 certain 现金 bad | 03-10 不可证明现金存在，明确 03-11 是他日 | D:522–523、541–544。`their symbol or date cannot be proven`，但 a3 两字段均可靠 | **错误，J-01** |
5728| | ③ 03-10、03-11 均为 certain 现金 bad | 分别证明各日；他日仅影响联合计算 | D:526–529。03-10 解释称他日记录 `may also involve 2026-03-10`；03-11 对称发生 | **错误，J-01** |
5729| | ③ 他日组自身 | 每组自身身份独立 | D:520–521、533–535。03-11 仍输出 `Every cash distribution record for 2026-03-11 was dropped` | 自身身份正确，交叉限定错误 |
5730| | ④ certain＋possible＋unknownType | 三类均陈述，金额未知 | D:533–539、768–780。三类文字均存在，a2/a4/a3 全部引用，I | 主分类正确；引用顺序确定，未逐类隔离 |
5731| | ⑤ 可用现金 2＋wrong 日期现金 | 仅列可用金额，可能行不证明当日身份 | D:553–571。`cashDividend=2 … (usable records only; dropped rows may add unknown amounts)`，actionRefs 仅 a2，I | 正确 |
5732| | 联合组均无可用金额 | 不输出确定 D、理论乘数 | D:595–610。`2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1` | **错误，J-02** |
5733| | 联合组一日可用 2、另一日 cash bad | 可用日与未知日分开陈述 | D:595–610。`2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1` | **错误，J-02** |
5734| | INCLUDES_CAPITAL_GAINS，联合组一日普通分配为正、另一日推导为负 | 负值反证引用真正发生矛盾的组 | D:426、638–650。`derivedOrdinary=2` 的证据声称 ordinary 为负 | **错误，J-03** |
5735| | INCLUDES_CAPITAL_GAINS，同日现金金额被删＋资本利得 3 | 缺失金额阻止确定语义矛盾 | D:426、432–433、638–650。`cashDividend=0, capitalGain=3, derivedOrdinary=-3` | **错误，J-03** |
5736| 
5737| **关于偏离③**：联合区间的共享降级有必要，实际身份解释不满足证明精度。可靠日期为 03-11 的行对 03-10 的联合计算有影响，但其属于 03-10 的可能性已被排除。实现复用了归属不可靠行的解释模板，不能接受。
5738| 
5739| ### 2.5 第四组：跨文件同行号逐行身份
5740| 
5741| | 场景 | 预期 | 实际代码路径与陈述 | 判定 |
5742| |---|---|---|---|
5743| | prices 第 6 行确定＋actions 第 6 行可能 | 两组唯一可辨 | T:317–339；S:264–278、974–979。`fall in the judged window (prices:p:6) and may fall in the judged window (attribution unknown) (actions:a:6)` | 正确 |
5744| | 同文件确定＋可能 | 格式统一 | T:332–339。`(actions:a:2)` 与 `(actions:a:3)` 分组 | 正确 |
5745| | distribution 跨文件第 6 行 | CODE observed 对应 RowRef | D:652–684。`MISSING_SYMBOL at actions:a:6`、`INVALID_NUMBER at prices:p:6` | 正确 |
5746| | session 跨文件第 6 行 | daily 与 intraday 分离 | Session:350–379。`INVALID_NUMBER at intraday:i:6`、`INVALID_NUMBER at prices:p:6` | 正确 |
5747| | validation 锚点 | hypothesis 与 RowRef.file 一致 | E:400–425、498–516。`Validation issue INVALID_NUMBER (ERROR) at prices:p:6` | 正确 |
5748| | 三文件同行号 | 三种身份分别可追溯 | W:123–130；本轮 `three` 样本。p6、a6、i6 均在各自适用的 finding 中保留 | 正确 |
5749| | JSON、HTML、CSV 导出 | 保留完整身份 | `src/io/export.ts:56、85–119、168–211、215–227、274`。本轮三种渲染结果逐一断言三个身份存在 | 正确 |
5750| | CSV 公式防护 | 既有保护不退化 | `src/io/export.ts:145–165、168–175、191–211`。字段仍经 csvField，原导出回归通过 | 正确 |
5751| 
5752| 单一确定性集合在 T:337–338 返回简短覆盖句，不重复列出行列表，但 observed 和 RowRef 仍携带完整身份。R5 允许这一呈现方式，本轮不另计缺陷。
5753| 
5754| ### 2.6 第五组：rowCount 对账
5755| 
5756| 对账式采用字典 `docs/DATA_DICTIONARY.md:277` 的口径。
5757| 
5758| - P 为解析成功数。
5759| - D 为解析阶段 droppedRows 数。
5760| - U 为已遇但因整文件拒绝而未处理的记录数。
5761| - 正常或非限额拒绝时，`rowCount = P + D + U`。
5762| - TOO_MANY_ROWS 时，报告计数采用 `min(P + D + U, limit+1)` 并披露。
5763| 
5764| | 场景 | 实测对账 | 代码路径和披露 | 判定 |
5765| |---|---|---|---|
5766| | 正常文件，四条非空记录，一条数值错误 | `4 = 3 + 1 + 0` | CSV:464–476、630–650；空行和纯空白排除 | 正确 |
5767| | 未终止尾引号吞两行 | `4 = 1 + 3 + 0` | CSV:219–226、472、640–650；Q14 | 正确 |
5768| | actions 10,005 条普通数据 | 实际已遇 10,005，报告 10,001 | CSV:501–512；A:137–144。`counting stopped at 10001 encountered records`，limitations 明示 `the true encountered record count may be higher` | 正确，存在实现用语细节 |
5769| | R5 原始重复表头＋10,003 条现金记录 | `10004 = 0 + 0 + 10004` | CSV:493–499，MULTI_LAYER_HEADER，无封顶句 | 正确 |
5770| | 特意构造重复表头＋10,004 条现金记录 | `10005 = 0 + 0 + 10005` | 同上，本轮 `multi` 的 manifest 为 10005 | 正确 |
5771| | prices 重复表头＋100,001 条数据 | `100002 = 0 + 0 + 100002` | CSV:493–499；Q9 精确断言 | 正确 |
5772| | 表头 `"symbol"x`＋10,005 条 | `10005 = 0 + 0 + 10005` | CSV:476–489，INVALID_CSV | 正确 |
5773| | 表头 `"symbol` 未闭合吞 10,005 行 | `10005 = 0 + 0 + 10005` | CSV:219–226、483–488，PARSE_UNTERMINATED_QUOTE | 正确 |
5774| | prices 表头末列引号吞 100,002 行 | `100002 = 0 + 0 + 100002` | `fix5-regressions.test.ts:244–252`，实际运行通过 | 正确 |
5775| | 真正缺少必需列 ex_date，限额内 1 行 | `1 = 0 + 0 + 1` | CSV:516–525，MISSING_REQUIRED_COLUMN | 正确 |
5776| | 同样结构缺陷叠加 10,005 条 | `10001 = min(10005,10001)` | CSV:501–512 先于 resolveColumns，TOO_MANY_ROWS 优先 | 正确，封顶披露适用 |
5777| | FILE_TOO_LARGE，25 MiB＋1 字节 | `0 = 0 + 0 + 0` | CSV:333–342、841 | 正确 |
5778| | INVALID_UTF8，字节 FF | `0 = 0 + 0 + 0` | CSV:841–851 | 正确 |
5779| | EMPTY_FILE，零字节 | `0 = 0 + 0 + 0` | CSV:426–443 | 正确 |
5780| | 21 个 symbol，验证阶段 TOO_MANY_SYMBOLS | parser `21 = 21 + 0 + 0`，validation 保留 0 | `validate.ts:41–48`；W:165–178、190、205–219。manifest 保留 21，无封顶句 | 正确 |
5781| 
5782| **计数路线裁定：接受偏离①。**
5783| 
5784| `countEncountered` 现已遍历完整 records，表头未终止引号吞并行在 CSV:486 单独计入。因此非限额拒绝没有截断需要披露。
5785| 
5786| 两点需要在后续维护时保持清晰。
5787| 
5788| 1. 缺少结构必需列且超限时，现有优先级是行数拒绝先发生。不能笼统宣称所有存在表头结构问题的输入都会报告全量。
5789| 2. `counting stopped` 是裁定要求保留的输出用语。内部实现已经完成全量扫描，然后才将报告值限制为 limit+1。该措辞可理解为报告计数停止于此；不能据此推断解析器提前中断或节省了扫描成本。本轮不将这一实现细节另计缺陷。
5790| 
5791| ### 2.7 第六组：结论方向与证据精度汇总
5792| 
5793| | 检查属性 | 当前实现 | 结果 |
5794| |---|---|---|
5795| | 拆股一致结论遇作用域内被删行 | S:190–194、444 | C→I，正确 |
5796| | 拆股已确认矛盾遇作用域内被删行 | 同上；Q17 | F→S，正确 |
5797| | 无可用拆股记录的跳变 | S:1005–1010 | S 上限，无成交量时 I，正确 |
5798| | 分配存在被删现金、可能现金或未知类型 | D:432–433、488–499 | I，正确 |
5799| | 分配存在被删拆股因子 | D:482–493 | I，正确 |
5800| | session 存在被删 intraday 或日线 | Session:246–260 | I，正确 |
5801| | 存在性档位句 | S:830–934；E:124–134 | 有残余，J-04 |
5802| | 现金身份、金额、乘数句 | D:517–571、595–610、638–650 | 有残余，J-01、J-02、J-03、J-05 |
5803| | 确定/可能覆盖句与文件身份 | T:317–339，三个审计模块 | 正确 |
5804| | 计数句与封顶披露 | CSV:464–512；A:137–144 | 正确 |
5805| | 未提供文件、不可用文件 limitations | A:121–144；W:205–233 | 正确 |
5806| 
5807| 本轮业务场景中没有发现输入不完整导致误 C 或误 F 的实例。验证模块针对负拆股比例等已解析的确定数值矛盾独立产生 F，符合 E:429–452 的验证分级规则，不应误算作拆股业务结论升级。
5808| 
5809| ---
5810| 
5811| ## 3. 回归抽查
5812| 
5813| ### 3.1 AA-01–AA-08 精确集合
5814| 
5815| **结论：正确。**
5816| 
5817| 依据 `tests/unit/audit.test.ts:75–115`，测试比较排序后的完整 category/status 多重集合，同时验证报告结构和证据非空。
5818| 
5819| | Fixture | 期望完整集合 | 实际 | 一致 |
5820| |---|---|---|---|
5821| | AA-01 | SPLIT:C | SPLIT:C | 是 |
5822| | AA-02 | SPLIT:C | SPLIT:C | 是 |
5823| | AA-03 | SPLIT:S | SPLIT:S | 是 |
5824| | AA-04 | DISTRIBUTION:C | DISTRIBUTION:C | 是 |
5825| | AA-05 | DISTRIBUTION:I | DISTRIBUTION:I | 是 |
5826| | AA-06 | DISTRIBUTION:I | DISTRIBUTION:I | 是 |
5827| | AA-07 | SESSION:S | SESSION:S | 是 |
5828| | AA-08 | SESSION:I | SESSION:I | 是 |
5829| 
5830| 合计 8 个业务 finding，错误 CONFIRMED 为 **0**。
5831| 
5832| ### 3.2 实际测试命令与结果
5833| 
5834| 在临时副本执行完整基线：
5835| 
5836| ```bash
5837| npm test -- --no-cache --maxWorkers=2
5838| ```
5839| 
5840| ```text
5841| Test Files  39 passed (39)
5842| Tests       394 passed (394)
5843| Duration    18.82s
5844| ```
5845| 
5846| 首次普通沙箱运行有 23 项失败，均涉及 `spawnSync python3 EPERM`。获准在临时副本重跑后，上述 394 项全部通过，包含 Python oracle 对照和 250k validation 用例。
5847| 
5848| 定向运行：
5849| 
5850| ```bash
5851| npm test -- --no-cache repro-r5 fix5-regressions round6 --reporter=verbose
5852| ```
5853| 
5854| 在补充反例断言之前，结果为：
5855| 
5856| | 测试集 | 通过 |
5857| |---|---:|
5858| | `repro-r5-astra.test.ts` | 6/6 |
5859| | `repro-r5-coordinator.test.ts` | 17/17 |
5860| | `fix5-regressions.test.ts` | 14/14 |
5861| | 本轮 Worker 观察与确定性测试 | 1/1 |
5862| | 合计 | **38/38** |
5863| 
5864| 另外对工作树中已有、未纳入被审 commit 的 `evidence/review/repro-r6-coordinator.test.ts` 快照进行了补充运行。结果为 **14 passed / 2 failed**，两项失败均为联合区间他日现金归属措辞，对应 J-01。该文件仅作为补充行为观察，没有作为 `0e2e141` 的既有回归基线。
5865| 
5866| 最终自构造探针：
5867| 
5868| ```bash
5869| npm test -- --no-cache round6 --reporter=verbose
5870| ```
5871| 
5872| ```text
5873| Tests  8 failed | 1 passed (9)
5874| ```
5875| 
5876| 其中通过项生成完整观察样本，八项失败为刻意按期望行为编写的反例断言，分别落到 J-01–J-05。
5877| 
5878| ### 3.3 FIX5_REPORT §4 五处断言改写
5879| 
5880| 实际比对了 `25aedb0^` 与 `edbb020` 之间的测试差异及原迁移文件。
5881| 
5882| | 改写 | 核实位置 | 评价 |
5883| |---|---|---|
5884| | L-04，10005→10004 | `repro-r5-astra.test.ts:175–188` | **算术纠正，强度不变**。首表头不计，重复表头 1＋现金 10003。仍会拒绝错误 10001。 |
5885| | K-05 两处覆盖列表 | `fix4-regressions.test.ts:185–221` | **改强**。精确断言角色、文件名、行号及其确定性分组。 |
5886| | K-02 dropped 行 | `fix4-regressions.test.ts:116–129` | **改强**。保留错误码并验证文件身份。 |
5887| | Q14 DUPLICATE_SYMBOL_DATE | `repro-r4-coordinator.test.ts` Q14 | **改强**。错误码和行号保留，增加角色与文件名。 |
5888| | K-04 封顶句 | `fix4-regressions.test.ts:272–294` | **改强**。保留 limit+1，并明确真实计数可能更高。 |
5889| 
5890| `repro-r5-coordinator.test.ts` 与历史迁移源逐文件对比未发现差异。
5891| 
5892| **五处改写均未弱化原始断言。**
5893| 
5894| ### 3.4 fix5-regressions 14 项证明力
5895| 
5896| | 用例位置 | 用例内容 | 证明力评价 |
5897| |---|---|---|
5898| | :73 | 异日拆股单列 | 强，检查日期、行身份、RowRef、关系未知及 absent |
5899| | :96 | 窗外异日 | 有效，检查无异日证据及 absent；未精确比较整体状态 |
5900| | :110 | 当日＋异日 | 强，分别检查两组 RowRef |
5901| | :130 | 异日＋未知归属 | 有效，检查 unknown 和异日证据 |
5902| | :154 | symbol 不可靠现金 | 有效，检查 I、未知金额及拒绝当日身份 |
5903| | :173 | 联合区间他日现金 | **部分证明**，只检查未断言当日存在、他日身份成立，漏过错误的归属不可证明句及 `D=0` |
5904| | :198 | distribution 身份 | 有效，检查确定/可能分组身份；输入实际为同文件 |
5905| | :220 | session 身份 | 部分证明，只检查两个身份存在，未严格检查对应组 |
5906| | :244 | 表头 tokenizer 吞行超限 | 强，精确断言 100002 |
5907| | :254 | TOO_MANY_ROWS 披露 | 强，精确计数和 limitations，两者都检查 |
5908| | :273 | MULTI_LAYER_HEADER 超限 | 强，精确计数并拒绝错误封顶句 |
5909| | :293 | 未提供 actions | 有效，检查 hypothesis、两个可选角色 limitations |
5910| | :304 | 合法空 actions | 有效，肯定 absent 并排除 not-provided |
5911| | :315 | 已提供被拒绝 | 有效，检查 MULTI_LAYER_HEADER 及排除 not-provided |
5912| 
5913| 另外，R5 Astra L-03 与协调员 Q8 的既有断言使用文件名出现条件的逻辑 OR，无法证明两个文件身份均存在且绑定正确。本轮通过独立构造的 `three` 和 `cross` 样本补足这一点。实现本身通过。
5914| 
5915| ### 3.5 K-01 对齐可证性
5916| 
5917| **结论：正确，未退化。**
5918| 
5919| 关键实现为 CSV:573–584、590–624、648–650。fix-5 的 csv.ts diff 仅涉及此前的计数区域，没有修改这些判定。
5920| 
5921| | 输入 | 预期和实际 |
5922| |---|---|
5923| | `X,2026-03-10,50,50,50,50,50,"2` | 八列对齐，末列未终止。Q1 只有 X→I，Y 保持 C。 |
5924| | `Y,2026-03-11,X,"bad` | 早引号且字段少于表头。`repro-r4-astra.test.ts:163–177`，X/Y 均 I。 |
5925| | `X,2026-03-10,50,50,50,50,50,50,"2` | 九列对八列表头，全部归属不可靠。Q2，X/Y 均 I。 |
5926| | 末列未终止且原结论为 F | Q17，X→S，Y 保持 F。 |
5927| | 未终止吞两行 | Q14，对账为 4，吞并行均独立计入 dropped。 |
5928| 
5929| ### 3.6 确定性序列化
5930| 
5931| **结论：正确。**
5932| 
5933| - `audit.ts:58–70、215–216` 按类别、symbol、日期、首引用、code、hypothesis 排序并分配 ID。
5934| - `audit.ts:167–170、222` 对 manifest 按角色和文件名排序。
5935| - `export.ts:45–119` 显式构造序列化对象和键序。
5936| - `audit.test.ts:125–126、198–214` 检查连续 ID、固定 createdAt 字节一致性及仅改变时间的影响。
5937| - `export.test.ts:73–123、154–164` 检查序列化结构及排序。
5938| - D:935–958 的 `Set` 用于去重，输出由确定的遍历顺序加入数组。S:835–859 的 filter/map 也保留来源顺序。
5939| 
5940| 本轮 43 个 Worker 场景分别运行两次，统一 `createdAt` 后比较 `serializeReport` 完整字符串，全部字节一致。额外核心调用用例也在固定时钟下通过。
5941| 
5942| 某些被删行列表按解析阶段和验证阶段顺序排列，可能出现 `5,2` 或 `2,4,3`。它们没有按物理行号递增，但相同输入的结果稳定，当前确定性契约成立。
5943| 
5944| ### 3.7 性能门禁证明力
5945| 
5946| **结论：既有 R-25 加强面保留；超限全量扫描的额外成本未被专门测量。**
5947| 
5948| `tests/privacy/perf.spec.ts:57–75、84–96、99–125` 仍执行每次映射完成检查、manifest 精确行数检查、三次测量取最小值及原始 attempts 记录。
5949| 
5950| | 门禁 | 断言 | 已提交 attempts，ms | 最小值 | 限额 |
5951| |---|---|---|---:|---:|
5952| | 50k daily | prices=50000 | 864、837、864 | 837 | 5000 |
5953| | 250k intraday | prices=2500、intraday=250000、存在 SPLIT finding | 2938、4075、3901 | 2938 | 8000 |
5954| 
5955| 数据来自 `evidence/test_logs/T012-perf.txt`。本轮未重新执行浏览器性能门禁，不将历史耗时作为本轮实测。
5956| 
5957| 注意以下证明边界。
5958| 
5959| - `scripts/gen-perf-data.mjs:30–40` 的 50k 是平价数据，没有植入拆股。
5960| - 第 1250 日的植入异常位于 250k 配套日线。当前测试检查 SPLIT 类别存在，未进一步锁定 symbol、日期、状态。
5961| - CSV:466–475 的完整计数遍历是线性扫描。普通合法 250k 文件此前也必须扫描完，因此该路径没有新增提前退出损失。
5962| - 超限且小于 25 MiB 的文件，以及表头拒绝叠加极高记录数，不在现有两项浏览器性能门禁的独立计时覆盖内。
5963| - T:110–116 的 100k prices、10k actions、250k intraday、25 MiB 文件上限未放宽。
5964| 
5965| 以上属于门禁覆盖范围限制，现有证据不足以判定性能回退。本轮不将其计作已确认 J 项。
5966| 
5967| ### 3.8 FIX5_REPORT §5 六项偏离
5968| 
5969| | 项目 | 本轮裁定 | 依据 |
5970| |---|---|---|
5971| | ① 非限额拒绝全量计数 | 接受 | 无静默封顶，吞并行路径完整，对账成立 |
5972| | ② 异日行不强制 unknown | 原场景接受，扩展场景仍有问题 | certain 异日可排除当日；部分可靠异日进入错误解释，J-04 |
5973| | ③ 他日 certain 现金按 possible | **不接受现有措辞** | 共享区间影响成立，本组日期可能性陈述不成立，J-01 |
5974| | ④ 可选文件由 limitations 分散承载 | 接受 | W:145、154、231–233；A:121–144。未提供 actions 时无分配检查，未提供 intraday 时无 session 检查，三角色拒绝独立列明 |
5975| | ⑤ e2e 重生成噪声隔离 | 接受 | `git diff --name-only 25aedb0^ edbb020` 未包含重生成截图或 T012 原始性能文件 |
5976| | ⑥ validate 250k 超时后重跑 | 接受 | `evidence/test_logs/FIX5-2-gates.txt:10、56、60` 保存干净结果，本轮完整 394 项亦重新通过。历史首次负载数值未独立复测 |
5977| 
5978| ---
5979| 
5980| ## 4. 新发现
5981| 
5982| ### J-01 — P1：联合区间中日期已确定的现金行被描述为归属未知
5983| 
5984| **位置**
5985| 
5986| - `src/core/distribution-audit.ts:520–529`
5987| - `src/core/distribution-audit.ts:540–544`
5988| - `src/core/distribution-audit.ts:768–782`
5989| - `src/core/distribution-audit.ts:931–958`
5990| 
5991| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03、L-02 逐字段可靠性与现金身份证明契约。
5992| 
5993| **触发 A**
5994| 
5995| 使用 03-09、03-12 两个价格端点，输入：
5996| 
5997| ```csv
5998| X,2026-03-10,mistyped,2,,
5999| X,2026-03-11,cash_dividend,bad,,
6000| ```
6001| 
6002| 第二行的 symbol、日期和现金类型均可靠，只有金额无法解析。
6003| 
6004| **实际输出**
6005| 
6006| 03-10 的 `DIST.ACTION_RECORD`：
6007| 
6008| > dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven
6009| 
6010| **触发 B**
6011| 
6012| ```csv
6013| X,2026-03-10,cash_dividend,bad,,
6014| X,2026-03-11,cash_dividend,bad,,
6015| ```
6016| 
6017| 03-10 的实际输出：
6018| 
6019| > Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven.
6020| 
6021| 03-11 组发生对称错误。
6022| 
6023| **错误原因**
6024| 
6025| D:522–523 将所有未满足「certain 且本组同日」的可靠现金行放入 `possibleCashDropped`。该集合同时包含真正归属未知行和已经证明属于他日的行。两者共用 D:526–529 的解释模板。
6026| 
6027| **预期**
6028| 
6029| 应分别陈述：
6030| 
6031| - 可靠的本组现金身份；
6032| - 归属字段未知、可能属于本组的现金行；
6033| - 已知位于联合区间其他日期、仅影响联合计算的现金行。
6034| 
6035| 他日行应明确日期和 RowRef，不得称其可能属于本组日期。
6036| 
6037| **本地复现**
6038| 
6039| 附件 `round6.test.ts` 的 `other` 与 `both` 样本。两个反例断言均失败。额外协调员 Q2 两个分支独立复现。
6040| 
6041| 结论均为 I，未误升。
6042| 
6043| ---
6044| 
6045| ### J-02 — P1：联合区间 supportingEvidence 将未知现金金额呈现为零
6046| 
6047| **位置**
6048| 
6049| - `src/core/distribution-audit.ts:417–433`
6050| - `src/core/distribution-audit.ts:488–490`
6051| - `src/core/distribution-audit.ts:525、553–554`
6052| - `src/core/distribution-audit.ts:595–610`
6053| 
6054| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03 金额未知契约。
6055| 
6056| **触发**
6057| 
6058| ```csv
6059| X,2026-03-10,cash_dividend,bad,,
6060| X,2026-03-11,cash_dividend,bad,,
6061| ```
6062| 
6063| 两个 ex-date 均处于同一观察区间，均没有可用金额。
6064| 
6065| **实际输出**
6066| 
6067| `DIST.ACTION_RECORD` 正确声明：
6068| 
6069| > amounts unknown (no usable cash distribution record)
6070| 
6071| 同一个 finding 的 `DIST.INTERVAL_JOINT.observed` 却输出：
6072| 
6073| ```text
6074| 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1
6075| ```
6076| 
6077| 其 RowRef 只有 p2、p3，没有引用造成金额未知的 a2、a3。
6078| 
6079| 再将第一行改成可用金额 2，实际输出：
6080| 
6081| ```text
6082| 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1
6083| ```
6084| 
6085| **错误原因**
6086| 
6087| 主计算已经通过 `missingAmount` 和 `theoryBroken` 阻止了不可靠的理论乘数参与裁定。D:595–610 的补充解释另行从 `clusterEvents` 计算 D 和乘数，缺少相同的可计算性约束。空 actions 集合的内部零占位因而进入用户可见证据。
6088| 
6089| **预期**
6090| 
6091| 无可用金额的日期应显示 `D=unknown`、乘数不可计算，并引用相应被删行。联合证据应说明为什么无法完成联合比较。
6092| 
6093| **本地复现**
6094| 
6095| 附件 `both`、`other`、`knownOnly` 样本。`J-02 unavailable amount never rendered as D=0` 断言失败。
6096| 
6097| 结论保持 I。此项是 K-03 最直接的残余反例。
6098| 
6099| ---
6100| 
6101| ### J-03 — P1：字段语义矛盾证据错误归属，并可能使用缺失金额证明负值
6102| 
6103| **位置**
6104| 
6105| - `src/core/distribution-audit.ts:407–433`
6106| - `src/core/distribution-audit.ts:638–650`
6107| - `src/core/distribution-audit.ts:816–821`
6108| 
6109| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03 金额及证据引用契约。
6110| 
6111| 配置 `dividendsFieldSemantics = INCLUDES_CAPITAL_GAINS`。
6112| 
6113| **触发 A：联合区间的其他日期出现负值**
6114| 
6115| ```csv
6116| X,2026-03-10,cash_dividend,2,,
6117| X,2026-03-11,capital_gain_distribution,3,,
6118| ```
6119| 
6120| 03-10 的实际反证：
6121| 
6122| ```text
6123| cashDividend=2, capitalGain=0, derivedOrdinary=2
6124| ```
6125| 
6126| 对应解释：
6127| 
6128| > The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
6129| 
6130| 该项只引用 a2。其自身观察值为 `2−0=2`，无法证明负值。
6131| 
6132| **触发 B：同日现金金额被删**
6133| 
6134| ```csv
6135| X,2026-03-11,cash_dividend,bad,,
6136| X,2026-03-11,capital_gain_distribution,3,,
6137| ```
6138| 
6139| 实际输出：
6140| 
6141| ```text
6142| cashDividend=0, capitalGain=3, derivedOrdinary=-3
6143| ```
6144| 
6145| 随后确定陈述记录与声明矛盾。将 `bad` 改为 `4` 的对照样本中，实际推导变为 `4−3=1`，此语义矛盾消失。
6146| 
6147| 另在合成组与其他负值组联合时，复现了：
6148| 
6149| ```text
6150| cashDividend=0, capitalGain=0, derivedOrdinary=0
6151| ```
6152| 
6153| 同样被用于负值反证。
6154| 
6155| **错误原因**
6156| 
6157| D:426 使用 `clusterEvents.some(...)` 产生联合区间级 `ordinaryNegative`，D:638–650 填入当前组金额和当前组引用。同时，`ordinaryNegative` 的反证生成没有排除不可证明的缺失现金金额。
6158| 
6159| **预期**
6160| 
6161| 只有在相应日期金额足够完整时才断言语义矛盾。若联合区间内某个日期确有矛盾，应标明该日期、真实推导值及对应引用。金额不足时应明确无法验证。
6162| 
6163| **本地复现**
6164| 
6165| 附件 `positive`、`syntheticZero`、`incomplete`、`fixed`。两项专门断言失败。缺失输入样本均为 I。
6166| 
6167| ---
6168| 
6169| ### J-04 — P1：拆股 unknown 档将可靠异日行纳入当日候选，并混淆存在性与可用性
6170| 
6171| **位置**
6172| 
6173| - `src/core/split-audit.ts:832–845`
6174| - `src/core/split-audit.ts:871–879`
6175| - `src/core/split-audit.ts:917–919`
6176| - `src/core/evidence.ts:124–128`
6177| 
6178| **规格依据**：PROJECT_BOOK §6.2、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-02、L-01 记录存在性及逐字段可靠性契约。
6179| 
6180| **触发 A**
6181| 
6182| 跳变日为 03-10，唯一 action 行为：
6183| 
6184| ```csv
6185| ,2026-03-09,stock_split,,-2,1
6186| ```
6187| 
6188| symbol 不可靠，日期 03-09 可靠。
6189| 
6190| **实际输出**
6191| 
6192| ```text
6193| with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one).
6194| ```
6195| 
6196| 另一个反证写道：
6197| 
6198| > Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol
6199| 
6200| 该行确实可能属于 X，但它不可能是 03-10 的记录。可靠日期已经排除了这一点。
6201| 
6202| 将输入改成 `X,2026-03-09,mistyped,2,,`，同样触发。
6203| 
6204| **触发 B**
6205| 
6206| ```csv
6207| ,2026-03-10,stock_split,,2,1
6208| ```
6209| 
6210| 此时当日是否存在记录确实无法判断。其 missingEvidence 仍写：
6211| 
6212| > Whether a usable corporate action record exists for the suspected split cannot be determined
6213| 
6214| 然而该文件已经处理完毕，当前没有可用拆股记录是已知事实。无法确定的是被删行能否证明原始记录存在。
6215| 
6216| **错误原因**
6217| 
6218| S:839 将所有不符合 `isCertainSplit` 的窗口内候选统一放入 `unknownActionRows`，未先根据可靠日期排除异日记录。unknown 模板又将记录存在性和可用性混用。
6219| 
6220| **预期**
6221| 
6222| - 可靠异日但 symbol 未知的记录可以保守影响窗口。
6223| - 保留 unknown 档时，也必须说明该行已知日期，不得暗示它可能属于本事件日。
6224| - 当日归属不确定时，明确区分「没有可用记录」与「原始记录是否存在无法证明」。
6225| 
6226| **本地复现**
6227| 
6228| 附件 `offSym`、`offType`、`unknown`、`dateSplit`。两项专门断言失败。
6229| 
6230| 本项没有否定 R5 原始 certain 异日场景的修复。其直接影响 K-02 的完整存在性契约。
6231| 
6232| ---
6233| 
6234| ### J-05 — P2：混合现金类型证据的引用限定不清
6235| 
6236| **位置**
6237| 
6238| - `src/core/distribution-audit.ts:387–388`
6239| - `src/core/distribution-audit.ts:540–550`
6240| - `src/core/distribution-audit.ts:561–563`
6241| 
6242| **规格依据**：PROJECT_BOOK §6.3、§7.4；IMPLEMENTATION_PLAN §0；L-02 三分类证据解释契约。
6243| 
6244| **触发**
6245| 
6246| ```csv
6247| X,2026-03-10,mistyped,2,,
6248| X,wrong,cash_dividend,2,,
6249| ```
6250| 
6251| a2 类型未知，a3 类型明确为现金且日期未知。
6252| 
6253| **实际输出**
6254| 
6255| 同一项 `DIST.ACTION_RECORD` 同时引用 a2、a3，解释中先写：
6256| 
6257| > dropped cash-type record(s) with unreliable attribution exist
6258| 
6259| 随后又写：
6260| 
6261| > the dropped action row(s) cited have unknown type and may involve a cash distribution
6262| 
6263| 后一处使用整体引用集合描述未知类型，未限定其中只有 a2 的类型未知。a3 已经能证明现金类型。
6264| 
6265| **预期**
6266| 
6267| 按行或按准确的子集合明确区分 unknownType 与 possibleCash，避免把整个引用集合描述成类型未知。
6268| 
6269| **本地复现**
6270| 
6271| 附件 `A`、`sym`。`J-05 mixed types cannot all be labelled unknown` 断言失败。
6272| 
6273| 本项定为 P2。主身份判断及金额未知正确，已有前句限定提供了部分解释，但整体引用的阅读仍有歧义。
6274| 
6275| ---
6276| 
6277| ## 5. 已查无发现项
6278| 
6279| 以下路径在当前被审版本中没有发现需要重新开启的缺陷。
6280| 
6281| 1. **K-01 对齐可证性**：末列未终止引号的可靠前缀、字段数不等、早引号、吞并行全不可靠，以及跨 symbol 的精确降级。
6282| 2. **L-01 原始触发**：03-09 certain 被删拆股不再被作为 03-10 的确定记录；异日单列引用正确。
6283| 3. **L-02 原始身份方向**：归属不可靠现金行不再独立证明特定日期现金存在。certain 现金身份保留。
6284| 4. **L-03 及 K-05**：同文件、跨文件、三文件同行号，拆股、分配、session、validation 身份及三种导出格式。
6285| 5. **L-04 及 K-07**：正常计数、吞并行、重复表头、表头 tokenizer、结构拒绝、限额封顶、预 tokenize 拒绝及验证阶段 symbol 限额。
6286| 6. **L-05**：actions 未提供、合法空文件、已提供被拒绝三态分离。intraday 未提供没有生成 session 检查。
6287| 7. **降级方向**：本轮没有发现新增证据句参与结论升级，未复现应降级却保持 C/F 的业务结果。
6288| 8. **确定性**：固定时间条件下异日证据、possible 现金解释、行身份和联合集合序列化稳定。
6289| 9. **回归迁移**：五处断言改写没有降低既有缺陷检测强度。
6290| 10. **性能门禁保留**：既有行数断言、250k 拆股发现检查、min-of-3 和原始耗时披露未被移除，限额未放宽。
6291| 
6292| ---
6293| 
6294| ## 6. 总评与修复优先级
6295| 
6296| ### 6.1 严重度对账
6297| 
6298| | 严重度 | 数量 | ID |
6299| |---|---:|---|
6300| | P0 | **0** | — |
6301| | P1 | **4** | J-01、J-02、J-03、J-04 |
6302| | P2 | **1** | J-05 |
6303| | P3 | **0** | — |
6304| 
6305| 本轮未发现错误业务结论方向，但发现四项足以影响审计证据可信度的 P1。
6306| 
6307| ### 6.2 建议 fix-6 顺序
6308| 
6309| | 优先级 | 修复项 | 最低回归要求 |
6310| |---|---|---|
6311| | 1 | **J-02** 联合区间金额未知 | 两个未知组、可用＋未知组均不得输出未知组的零金额或单位乘数，且补齐对应引用 |
6312| | 2 | **J-03** 负值语义证据 | 正值组不得自称负值；缺失现金金额不得证明字段语义矛盾；联合矛盾引用真实发生日期 |
6313| | 3 | **J-01** 联合区间他日现金归属 | 同时覆盖无 certain 和有 certain 两个模板，明确排除他日记录属于本组 |
6314| | 4 | **J-04** 拆股存在性 | 异日＋symbol 不可靠、异日＋类型未知、当日归属未知分别检查 hypothesis、counterEvidence、missingEvidence |
6315| | 5 | **J-05** 三分类引用限定 | 混合类型按集合或逐行准确限定，确保文字与引用一一对应 |
6316| 
6317| 建议将本轮复现包的八个反例断言在修复后迁入独立回归集，同时保留原始 394 项基线。下一轮应重点验证同一 finding 的全部 evidence item，尤其是辅助解释与主计算结果的一致性。
6318| 
6319| **最终裁定：NO-GO。** 当前 `0e2e141` 尚未满足 P0/P1 均为零的冻结条件。建议完成 fix-6 后再进行 T013 收口复审。
6320| EXIT=0
````

## evidence/review/astra_output_round7.txt (part 1/5)
SHA-256: 853b56a447c07a154ee6fa1233a3e8326be477f5ee438b7b164e0625ebf66d53
Bytes: 422927
Lines: 5953
Part: 1/5, lines 1-609

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r7
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26e27-dba6-7262-b5db-a7cd6a9d1727
0011| --------
0012| user
0013| # P048 ActionAudit — T013 Round 7 定向复审请求
0014| 
0015| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0016| 
0017| ## 背景
0018| 
0019| - 被审 commit：`e8af072`（分支 p048-r7；fix-6 两 commit 已合并：`f3c272f` fix6-1、`31d86e2` fix6-2）。审查轮次收敛：R1 P0×7 → R5（P0=0/P1×3，残余收敛为证据证明精度）→ R6（7 FIXED / 2 PARTIAL：K-02、K-03；新发现 J-01–J-05 全 CONFIRMED，P0=0、P1×4、P2×1）→ fix-6 已修复 J-01–J-05，断言改写为零（既有 394 项单测原样通过，repro-r6 27 项原样转绿并迁入 tests/unit/，另新增 8 项裁定分支回归，合计 429 项）。
0020| - 必读：`05_code_review/REVIEW_REPORT_R6.md`（R6 裁定、J-01–J-05 明细与期望、§7 修复优先级）、`05_code_review/FIX6_REPORT.md`（fix-6 逐条修复说明、回归迁移映射、断言改写为零的声明、4 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-6 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R6 报告各 J 项期望与 `05_code_review/astra_final_round6.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round6.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
0021| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。fix-6 通则（本轮审查主线）：**证据项与主计算同等受约束**——任何证据项（公式值、身份断言、组别归属、存在性措辞）都必须继承主检查的约束（归属确定性、日期范围、未知传播）；同 finding 内多条证据不得互相矛盾。fix-6 具体机制（请以代码为准逐项核对，不要把 FIX6_REPORT 自述当证据）：① 现金六分子集分类 `classifyDroppedCash(date)`——certainCashDropped / otherDateProvenCash / attributionUnknownCash / unknownTypeThisDate / unknownTypeOtherDate / unknownTypeUnattributed，按可靠日期先分流；② 逐组金额完整性 `groupAmountsComplete(g)`；③ DIST.INTERVAL_JOINT 逐组呈现（完整组数值、不完整组 D=unknown 且引用被删行）；④ `provenNegativeDates` 语义矛盾仅在金额完整且推导为负的组别自身 finding 生成；⑤ 拆股 unknown 档按可靠日期分流（offDateUnknownRows / eventDateUnknownRows）+ 新增证据项 SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION + 按 symbol 可靠性二分档位（异日行全部 symbol 可靠→absent；含 symbol 不可靠行→unknown 异日变体）；⑥ RETURN_OF_CAPITAL 与 hypothesis 金额括号的 usable-only 限定；⑦ csv.ts 计数注释按真实优先顺序改述。
0022| - 证据证明精度总原则：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。
0023| 
0024| ## 任务 1：逐条裁定（7 条）
0025| 
0026| 对 J-01–J-05 与 R6 的 2 条 PARTIALLY_FIXED（K-02、K-03）逐条给出：
0027| 
0028| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0029| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX6_REPORT 的自述）；
0030| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0031| 
0032| 裁定口径（沿用 R5/R6）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 H 项；同一证据证明精度 / 记录存在性 / 金额未知契约仍有直接反例的判 PARTIALLY_FIXED。J 条与 K 条同根对应（J-04↔K-02、J-01/J-02/J-03/J-05↔K-03）：请对每对分别裁定——J 条按其具体触发场景判定，K 条按其契约全域判定（K 条契约在本轮新构造场景下是否仍有反例）。
0033| 
0034| 特别注意 FIX6_REPORT §4「断言改写为零」声明与 §5 的 4 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致）：① J-04 档位按 symbol 可靠性二分（异日行全部 symbol 可靠→absent、含 symbol 不可靠行→unknown 异日变体）——判断 absent 档的确定无记录陈述在「异日行 symbol 可靠但类型不可靠」等中间情形下是否仍可证，unknown 异日变体的三处措辞（hypothesis、counterEvidence、missingEvidence）是否确实披露可靠日期且不暗示当日候选；② fix6-2 内三处混合情形措辞小修（逐行限定 symbol 归属未知）——判断混合情形（可靠+不可靠 symbol 并存、可靠+不可靠日期并存）下是否仍有整体句式过宽；③ J-03 theoryBroken 由区间级 ordinaryNegative 改为 provenNegativeDates 的逐输入等价性——请构造或追踪验证：不完整组的可用集负值是否恒伴随 missingAmount，是否存在金额不完整但 missingAmount 为假、且可用集推导为负的输入使结论状态改变（例如资本利得行被删而现金行完整、或金额缺失在可用行上）；④ e2e 证据噪声未入提交。另核查 §4：用 git diff 独立比对 fix6 两 commit 是否真的未改写任何既有断言（tests/unit 下既有文件除迁移外无断言变更），repro-r6 迁移 27 项是否为逐字迁移。若偏离或声明不实引入了新的证据过强或错误结论方向，计入新发现。
0035| 
0036| ## 任务 2：同 finding 内证据互斥扫描（本轮重点）
0037| 
0038| 系统构造场景，检查同一 finding 的证据项之间、证据与结论之间是否仍有矛盾。每个场景写明：输入构造（关键行）、按规格/契约的预期措辞与档位、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文与互相矛盾的另一条证据原文）。至少覆盖以下六组，每组至少一例、关键组须含正反例：
0039| 
0040| 1. **INTERVAL_JOINT 数值 vs amounts unknown 措辞**（J-02 深化）：① 联合区间双组金额均未知（R6 触发原样）——INTERVAL_JOINT 呈现 D=unknown、引用被删行，与同 finding 的 amounts unknown 措辞一致；② 一组可用、一组被删——可用组数值、被删组 unknown，联合比较无法完成说明在位；③ 双组完整且真实总额为零——D=0 呈现为已证事实是否合法（完整组真实零与未知零可辨）；④ 不可归属行（日期不可靠）存在时可用组是否仍被判不完整（fix6 回归声称如此，请独立验证）；⑤ 完整组与不完整组的 RowRef 引用是否各归其组、不串引；⑥ 单日（非联合）区间的同类辅助证据是否受同一约束（INTERVAL_JOINT 不出现时，其他 supportingEvidence 数值是否仍可能虚构）。
0041| 2. **语义矛盾组别归属与数值自述**（J-03 深化）：① 跨组矛盾（R6 触发 A 原样：03-10 现金 2、03-11 资本利得 3）——矛盾证据只出现在负值组自身 finding、自述数值与断言一致、引用本组行；② 现金金额被删（触发 B 原样）——不生成确定性矛盾、改述无法验证；③ 资本利得行被删而现金完整——一致性无法验证措辞是否在位、是否误报矛盾或误报一致；④ 双组均完整且均推导为负——两组各自生成矛盾证据、结论 note 点名两日期；⑤ INCLUDES 语义下完整组推导恰为零——零不算负、不生成矛盾；⑥ ORDINARY_ONLY 语义下同类输入——不生成 INCLUDES 专属矛盾证据。逐例核对 missingEvidence 的「记录与声明矛盾」项是否只在负值组出现。
0042| 3. **现金六分子集措辞彼此不冲突且与 DROPPED_ACTION 分组一致**（J-01/J-05 深化）：① 他日 certain 现金行（R6 触发 A/B 原样）——certain 归属者句式承认归属已证、只声明不属于本组日期；② 他日 symbol 不可靠但日期可靠的现金行——句式披露可靠日期、明示不属于本组日期、symbol 归属不可证；③ 归属真未知现金行（日期不可靠）——保留 may also involve 句式；④ 未知类型三子集（当日/他日/不可归属）各一例——句式带行身份、他日行单列日期句；⑤ 六子集多类同现——每类各成句、引用按子集限定、无整体句式覆盖他类；⑥ 逐例核对与同 finding 的 DIST.DROPPED_ACTION 证据分组（certain falls in the interval / possible may-fall）确定性表述一致，不出现一处称 certain、另一处称 unknown 的矛盾；⑦ certain 分支（本组已有 certain 现金被删）下 possible/unknownType 句式是否同样逐行限定。
0043| 4. **拆股存在性六档**（J-04/K-02 深化）：usable / dropped / unavailable / absent / unknown / not-provided 各构造一例，逐例核对 hypothesis、counterEvidence、missingEvidence 措辞与 RowRef 引用——仅 absent 档出现确定无记录陈述；dropped 档引用被删行身份与 code；unknown 档明示存在性不可判定且区分可用性（无可用记录为已知）与原始存在性（不可判定）；unavailable 档注明拒绝 code；not-provided 档明示未提供文件；usable 档走有记录路径。六例结论方向逐例核对。另须含：⑤ 异日可靠日期 × symbol 不可靠的 unknown 变体（R6 触发 A1 原样：`,2026-03-09,stock_split,,-2,1`）——三处措辞披露 2026-03-09、明示不能为当日记录、不确定性仅限 symbol 归属、OFF_DATE_UNKNOWN_ATTRIBUTION 证据项逐行披露；⑥ 异日可靠日期 × 类型不可靠（触发 A2 原样）——absent 档 + 异日披露；⑦ 异日行与当日候选并存——unknown 标准档且异日行单列披露、不混入当日候选引用；⑧ certain 拆股异日行与 unknown 异日行并存——两条异日通道（OFF_DATE_DROPPED_SPLIT 与 OFF_DATE_UNKNOWN_ATTRIBUTION）分开引用、不重复不遗漏；⑨ 当日归属不确定行（触发 B 原样）——unknown 标准档、missingEvidence 可用性/存在性分离句在位。
0044| 5. **missingEvidence 与 supportingEvidence 是否断言互斥事实**：跨上述各组场景逐 finding 核对——missingEvidence 声称「无法确定 X」时，supportingEvidence/counterEvidence 不得同时断言 X 的确定值或确定归属；missingEvidence 声称「记录与声明矛盾」时，supportingEvidence 的数值自述必须支持该矛盾；limitations 句与 finding 级证据不得一处称文件不可用、另一处按可用文件陈述。至少构造两例交叉场景：① 金额未知组（missingEvidence 称总额未知）× INTERVAL_JOINT 与 hypothesis 金额括号（usable-only 限定是否在位）；② 语义矛盾组（missingEvidence 称矛盾）× FIELD_SEMANTICS_CONTRADICTION 数值自述；③ RETURN_OF_CAPITAL 证据在有被删行时的 usable-only 限定与同 finding 金额未知措辞一致性。
0045| 6. **结论状态与证据强度的保守性**：全轮场景汇总核对——证据只支持 INDETERMINATE 时不得 CONSISTENT/CONFIRMED（分配侧）、证据只支持 SUSPECTED 上限时不得 CONFIRMED（拆股无记录侧）；所有降级只降不升；fix-6 新增证据文本（异日变体句、OFF_DATE_UNKNOWN_ATTRIBUTION、逐子集现金句、D=unknown 呈现）是否在任何场景下被用于支撑更强的结论；provenNegativeDates 改动后结论状态逐输入等价性（与任务 1 偏离③呼应，给出追踪或构造证据）。
0046| 
0047| ## 任务 3：回归抽查
0048| 
0049| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
0050| 2. repro-r6 迁移集 27 项（`tests/unit/repro-r6-astra.test.ts` 11 项 + `tests/unit/repro-r6-coordinator.test.ts` 16 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX6_REPORT §4 判断「断言改写为零」是否属实（git diff 核对迁移逐字性与既有断言未动）；`tests/unit/fix6-regressions.test.ts` 8 项是否断言规格属性（J-02 不可归属行使可用组亦不完整/完整联合数值呈现、J-03 资本利得被删不可验证、J-01 symbol 不可靠他日行、J-05 certain 分支限定、J-04 absent 分支/混合分支/certain+unknown 并存）。
0051| 3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-6 未触及对齐判定路径（csv.ts 仅注释变更，请以 git diff 核对）。
0052| 4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-6 新增证据文本（六子集句式、异日变体、OFF_DATE_UNKNOWN_ATTRIBUTION、D=unknown）是否引入非确定性（如 Set 迭代序、行号列表顺序、子集遍历顺序）。
0053| 5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-6 的逐组完整性与子集分类对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内。
0054| 
0055| ## 输出格式
0056| 
0057| 1. **逐条裁定表**：7 条（J-01–J-05、K-02、K-03），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0058| 2. **证据互斥扫描表**：按任务 2 六组逐场景：场景描述 / 预期 / 实际路径与陈述原文 / 判定。六档各一例、unknown 异日变体、现金六子集、INTERVAL_JOINT 双未知组、语义矛盾跨组须单独成行。
0059| 3. **回归抽查**：AA-01..AA-08、repro-r6 迁移 27 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
0060| 4. **新发现**：H-01、H-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或同 finding 内证据互相矛盾、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0061| 5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0062| 6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0063| 
0064| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX6_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
0065| 
0066| codex
0067| 我会先核对提交、规格摘录和测试迁移，再运行本地回归，用构造输入逐条比对同一 finding 的证据。全程不改仓库。
0068| exec
0069| /bin/bash -lc 'git log -4 --oneline; git diff --stat f3c272f''^ e8af072 | head -40; ls; ls tests/unit; cat package.json | head -55; for f in 05_code_review/{REVIEW_REPORT_R6,FIX6_REPORT,astra_final_round6}.md 00_control/BUILD_LOG.md; do grep -n '"'"'^## '"' "'$f|tail -14;done' in /home/hatch/workspace/p048-establishment-r7
0070|  succeeded in 39ms:
0071| e8af072 P048 control: T013 fix-6 merged (429 unit + 18 e2e, zero assertion rewrites), R7 next
0072| 06b9ba8 Merge P048 P048-T013 fix6-2: J-01/J-05 per-subset cash wording, J-04 re
0073| 46dc0ff Merge P048 P048-T013 fix6-1: J-02/J-03 joint-interval evidence constrai
0074| 31d86e2 P048-T013 fix6-2: J-01/J-05 per-subset cash wording, J-04 reliable-date split tier routing, repro-r6 migration + FIX6_REPORT
0075|  00_control/BUILD_LOG.md                            |   6 +
0076|  00_control/TASK_INDEX.md                           |   2 +-
0077|  05_code_review/FIX6_PROGRESS.md                    |  13 ++
0078|  05_code_review/FIX6_REPORT.md                      |  64 ++++++
0079|  evidence/review/fix6_1_codex_prompt.md             |  65 ++++++
0080|  evidence/review/fix6_2_codex_prompt.md             |  92 ++++++++
0081|  evidence/review/vitest.repro-r6.config.ts          |   8 -
0082|  evidence/test_logs/FIX6-1-gates.txt                |  23 ++
0083|  evidence/test_logs/FIX6-2-gates.txt                |  36 +++
0084|  src/core/distribution-audit.ts                     | 248 +++++++++++++++------
0085|  src/core/evidence.ts                               |  13 +-
0086|  src/core/split-audit.ts                            | 106 ++++++---
0087|  src/io/csv.ts                                      |  17 +-
0088|  tests/unit/fix6-regressions.test.ts                | 244 ++++++++++++++++++++
0089|  .../review => tests/unit}/repro-r6-astra.test.ts   |   0
0090|  .../unit}/repro-r6-coordinator.test.ts             |   0
0091|  16 files changed, 810 insertions(+), 127 deletions(-)
0092| 00_control
0093| 05_code_review
0094| LICENSE
0095| README.md
0096| THIRD_PARTY_NOTICES.md
0097| dist
0098| docs
0099| evidence
0100| index.html
0101| node_modules
0102| oracle
0103| package-lock.json
0104| package.json
0105| playwright.config.ts
0106| scripts
0107| src
0108| tests
0109| tsconfig.json
0110| vite.config.ts
0111| vitest.config.ts
0112| audit.test.ts
0113| csv-parse.test.ts
0114| decimal.test.ts
0115| distribution-audit.test.ts
0116| export-render.test.ts
0117| export.test.ts
0118| fix3-regressions.test.ts
0119| fix4-regressions.test.ts
0120| fix5-regressions.test.ts
0121| fix6-regressions.test.ts
0122| fixture-helpers.ts
0123| oracle-parity.test.ts
0124| repro-csv-quote-scan.test.ts
0125| repro-decimal-exponent.test.ts
0126| repro-distribution-weekend.test.ts
0127| repro-export-guard.test.ts
0128| repro-export-matrix.test.ts
0129| repro-hypothesis-duplicates.test.ts
0130| repro-r01-r13-r15-splits.test.ts
0131| repro-r02-r03-r05-r06-distributions.test.ts
0132| repro-r04-r08-r10-r17-sessions.test.ts
0133| repro-r11-r12-r14-traceability.test.ts
0134| repro-r2-csv.test.ts
0135| repro-r2-dropped.test.ts
0136| repro-r2-status.test.ts
0137| repro-r22-r23-r24-input.test.ts
0138| repro-r3-astra.test.ts
0139| repro-r3-coordinator.test.ts
0140| repro-r4-astra.test.ts
0141| repro-r4-coordinator.test.ts
0142| repro-r5-astra.test.ts
0143| repro-r5-coordinator.test.ts
0144| repro-r6-astra.test.ts
0145| repro-r6-coordinator.test.ts
0146| repro-split-rally.test.ts
0147| session-audit.test.ts
0148| smoke.test.ts
0149| split-audit.test.ts
0150| split-hypothesis.test.ts
0151| types-schema.test.ts
0152| validate.test.ts
0153| validation-codes.test.ts
0154| worker.test.ts
0155| {
0156|   "name": "actionaudit",
0157|   "version": "0.1.0",
0158|   "private": true,
0159|   "type": "module",
0160|   "scripts": {
0161|     "dev": "vite",
0162|     "build": "vite build",
0163|     "preview": "vite preview --port 4173",
0164|     "typecheck": "tsc --noEmit",
0165|     "test": "vitest run",
0166|     "test:e2e": "playwright test",
0167|     "verify:fixtures": "node scripts/verify-fixtures.mjs"
0168|   },
0169|   "dependencies": {
0170|     "decimal.js": "^10.6.0",
0171|     "react": "^19.3.1",
0172|     "react-dom": "^19.3.1"
0173|   },
0174|   "devDependencies": {
0175|     "@playwright/test": "^1.66.0",
0176|     "@types/node": "^24.19.5",
0177|     "@types/react": "^19.3.3",
0178|     "@types/react-dom": "^19.3.0",
0179|     "@vitejs/plugin-react": "^5.2.0",
0180|     "typescript": "^5.9.3",
0181|     "vite": "^7.3.8",
0182|     "vitest": "^5.1.2"
0183|   }
0184| }
0185| 3:## 1. 元信息
0186| 21:## 2. 总评：不可进入发布冻结（NO-GO）
0187| 40:## 3. 逐条裁定核实（9 条）
0188| 58:## 4. 证据证明精度抽查汇总
0189| 66:## 5. 新发现明细
0190| 122:## 6. 已查无发现项（避免误报）
0191| 134:## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0192| 143:## 8. 证据索引
0193| 5:## 1. 分组提交
0194| 14:## 2. 逐条修复说明
0195| 32:## 3. 回归测试位置与迁移映射
0196| 42:## 4. 断言改写与理由
0197| 46:## 5. 与裁定的偏离与实现细化
0198| 53:## 6. 最终门禁
0199| 37:## 1. 逐条裁定表
0200| 72:## 2. 证据证明精度抽查
0201| 226:## 3. 回归抽查
0202| 395:## 4. 新发现
0203| 692:## 5. 已查无发现项
0204| 709:## 6. 总评与修复优先级
0205| 34:## 2026-12-13 T011 施工与合并
0206| 39:## 2026-12-13 T012 施工与合并
0207| 44:## 2026-12-13 T013 独立审查与协调员裁定
0208| 62:## 2026-12-13 T013 修复完成与合并
0209| 69:## 2026-12-13 T013 复审 round 2 与 fix-2 裁定
0210| 82:## 2026-12-13 T013 fix-2 完成与合并
0211| 88:## 2026-12-13 T013 round 3 与 fix-3 裁定
0212| 101:## 2026-12-13 T013 fix-3 完成与合并
0213| 107:## 2026-12-13 T013 round 4 与 fix-4 裁定
0214| 116:## 2026-12-13 T013 fix-4 完成与合并
0215| 122:## 2026-12-13 T013 round 5 与 fix-5 裁定
0216| 133:## 2026-12-13 T013 fix-5 完成与合并
0217| 139:## 2026-12-13 T013 round 6 复审 NO-GO 与 fix-6 裁定
0218| 146:## 2026-12-13 T013 fix-6 完成与合并
0219| 
0220| exec
0221| /bin/bash -lc 'node -v; npm test -- --no-cache >/tmp/r7log 2>&1; tail /tmp/r7log' in /home/hatch/workspace/p048-establishment-r7
0222| exec
0223| /bin/bash -lc "tail -11 00_control/BUILD_LOG.md; cat 05_code_review/FIX6_REPORT.md; grep -E '期望|K-0[23] |"'^[-0-9]+'"\\. ' 05_code_review/REVIEW_REPORT_R6.md|tail -15; grep '§' 05_code_review/astra_final_round6.md|sort -u|head -22" in /home/hatch/workspace/p048-establishment-r7
0224|  succeeded in 149ms:
0225| 
0226| - R6（commit b2f686e，gpt-6.3-astra，单次调用 exit 0）：9 条裁定 FIXED 7 / PARTIAL 2（K-02→J-04、K-03→J-01/J-02/J-03/J-05）/ NOT_FIXED 0；新发现 J-01–J-05 全部 CONFIRMED：**P0=0、P1×4、P2×1**。NO-GO。基线门禁全绿（394 unit、18 e2e，perf 853/3421ms 一次通过）。FIX5 §4 改写无弱化；§5 偏离②③的残余即 J-04/J-01。
0227| - J-01：联合区间他日 certain 现金行被误述为归属未知，与同 finding 的 DROPPED_ACTION certain 分组矛盾。J-02：DIST.INTERVAL_JOINT 把未知金额呈现为 D=0、multiplier=1 且不引用被删行，与 amounts unknown 矛盾。J-03：FIELD_SEMANTICS_CONTRADICTION 错归组别；现金被删时以 0−3 虚构语义矛盾。J-04：拆股 unknown 档纳入可靠异日行（symbol/类型不可靠），断言当日存在性不可判定且不披露已知日期。J-05：混合类型引用整体句式描述未知类型，未按行限定。
0228| - **协调员裁定（fix-6 通则）：证据项与主计算同等受约束**——任何证据项（公式值、身份断言、组别归属、存在性措辞）都必须继承主检查的约束（归属确定性、日期范围、未知传播）；同 finding 内多条证据不得互相矛盾。细则：J-02 INTERVAL_JOINT 在金额未知时不得呈现数值 D/乘子（改未知措辞并引用被删行，或仅在全部金额已知时呈现数值）；J-03 语义矛盾按组别正确归属、金额被删时不得以 0 代入虚构矛盾；J-01 现金三分再分「他日 certain」子集（certain 归属到联合区间他日：措辞承认其归属已证实、只声明不属于本组日期，不得称归属未知）；J-05 混合类型引用逐行限定；J-04 拆股 unknown 档：可靠日期且异日的行不进当日候选（日期可靠即可排除当日存在性，与 fix-5 L-01 异日逻辑一致——日期可靠性独立于 symbol/类型可靠性），unknown 措辞披露已知的日期信息；missingEvidence 区分可用性与存在性。附带：csv.ts 计数注释表述修正（R6 观察）。
0229| - fix-6 后 Astra round 7 复审（J 条逐条 + 同族抽查：证据一致性矩阵——同 finding 内证据互斥扫描）；P0/P1=0 → T014。
0230| 
0231| ## 2026-12-13 T013 fix-6 完成与合并
0232| 
0233| - fix-6 两 commit：`f3c272f`（J-02/J-03 逐组金额完整性约束、语义矛盾仅在完整且推导为负的组别生成、csv 计数注释、RETURN_OF_CAPITAL/hypothesis usable-only 同族限定）、`31d86e2`（J-01/J-05 现金六分逐子集措辞、J-04 unknown 档按可靠日期分流 + OFF_DATE_UNKNOWN_ATTRIBUTION 证据项、repro 迁移 + FIX6_REPORT）。repro-r6 基线 12 failed/15 passed → 27/27 全绿；**断言改写为零**（394 既有 + 27 repro 原样通过）。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 429/429（42 files），e2e 18/18。逐 commit 合并（merge 46dc0ff、06b9ba8），树一致。
0234| - 偏离 4 项（FIX6_REPORT §5）协调员接受：J-04 档位按 symbol 可靠性二分；fix6-2 内三处混合情形措辞小修；J-03 theoryBroken→provenNegativeDates 逐输入等价；e2e 噪声未入提交。规格原文与 AA fixture 期望未动。
0235| - 下一步：Astra round 7 定向复审（J-01–J-05 + K-02/K-03 逐条裁定、同 finding 内证据互斥扫描、证据六档措辞终核、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0236| # P048 ActionAudit T013 fix-6 修复报告
0237| 
0238| Round 6 复审（7 FIXED / 2 PARTIAL / 新发现 J-01–J-05 全 CONFIRMED，P0=0、P1×4、P2×1，NO-GO）的修复按协调员 fix-6 裁定实现。裁定通则：**证据项与主计算同等受约束**——公式值、身份断言、组别归属、存在性措辞继承主检查的约束（归属确定性、日期范围、未知传播），同 finding 内多条证据不得互相矛盾。R6 复现基线：12 failed / 15 passed（27 项）；fix6-1 后 8/19，fix6-2 后 27/27 全绿并迁入 `tests/unit/`（映射见 §3），另新增 8 项裁定分支回归。结论状态全程不变（Codex 两组均以状态对拍验证，协调员复核）。
0239| 
0240| ## 1. 分组提交
0241| 
0242| | 组 | Commit | 内容 |
0243| | --- | --- | --- |
0244| | fix6-1 联合区间辅助证据受约束 | `f3c272f` | J-02、J-03、csv 计数注释、同族三项（§2） |
0245| | fix6-2 归属措辞与存在性分流 | （本 commit） | J-01、J-05、J-04、repro-r6 迁移 |
0246| 
0247| 每组门禁证据：`evidence/test_logs/FIX6-<n>-gates.txt`；进度记录：`05_code_review/FIX6_PROGRESS.md`；Codex 提示词：`evidence/review/fix6_1_codex_prompt.md`、`fix6_2_codex_prompt.md`。
0248| 
0249| ## 2. 逐条修复说明
0250| 
0251| ### fix6-1（`f3c272f`）
0252| 
0253| - **现金子集分类（J-02/J-03/J-01/J-05 共同地基）**：`buildCheck` 新增 `classifyDroppedCash(date)`，按可靠日期先分流：`certainCashDropped`（certain 归属 + 可靠现金类型 + 本组日期）、`otherDateProvenCash`（可靠现金类型 + 可靠日期 ≠ 本组日期，可靠日期独立排除本组候选资格）、`attributionUnknownCash`（可靠现金类型、非 certain、非他日已证——日期不可靠或日期等于本组但 symbol 不可靠）、`unknownTypeThisDate` / `unknownTypeOtherDate` / `unknownTypeUnattributed`。fix6-1 阶段措辞经别名保持字节等价，fix6-2 再按子集重写。
0254| - **逐组金额完整性**：`groupAmountsComplete(g)` = 该组无可用行缺金额，且无被删行可为该组追加现金/资本利得金额（certainCash@该组、attributionUnknownCash、unknownTypeThisDate@该组、unknownTypeUnattributed 破坏完整性；他日已证行不影响本组）。
0255| - **J-02 INTERVAL_JOINT**：逐组呈现——完整组数值 `D=<total>, multiplier=<…>`，不完整组 `D=unknown, multiplier=unknown`；rowRefs 并入被删行引用；任一组不完整时说明联合比较无法完成。完整组真实零总额仍可呈现 D=0（已证事实）。
0256| - **J-03 语义矛盾**：`provenNegativeDates` = INCLUDES 语义下金额完整且推导普通金额为负的组别。矛盾证据仅生成于负值组自身的 finding（自述数值与断言一致、引用本组行、措辞点名 ex-date）；`theoryBroken` 与结论改用 provenNegativeDates（结论状态等价：不完整组的可用集负值必伴随 missingAmount）；结论 conditionalNote 点名负值 ex-date；missingEvidence 的「记录与声明矛盾」项仅在负值组出现，金额不完整组改述「一致性无法验证（被删行使现金与资本利得总额未知）」或「可用记录缺金额」。对照组（bad→4 推导为正、无矛盾）保持。
0257| - **同族三项**：RETURN_OF_CAPITAL 证据在有被删行时加 usable-only 限定；`distributionHypothesisText` 金额括号在有被删行动行时加 usable-records-only 限定；结论 note 点名日期（上条）。
0258| - **csv 注释**：计数注释改述真实优先顺序——表头 tokenizer 错误与 MULTI_LAYER_HEADER 在限额判定前（报全量计数，超限亦然）；表头结构错误在限额判定后，超限时以 TOO_MANY_ROWS 拒绝（封顶披露、结构缺陷不单独报告），限额内结构拒绝报全量计数。纯注释，无行为变化。
0259| 
0260| ### fix6-2（本 commit）
0261| 
0262| - **J-01 他日 certain 子集**：合成组解释与 missingEvidence 按子集逐条成句。他日已证现金行：certain 归属者「A dropped cash record dated <date> (<行身份>) is proven to belong to another ex-date of the joint interval and is not a record for <exDate>」；symbol 不可靠但日期可靠者「reliably dated <date> … is not a record for <exDate>, although whether it belongs to this symbol cannot be proven」。归属真未知者保留「may also involve / whether they belong to this symbol and date cannot be proven」。与同 finding 的 DROPPED_ACTION certain 分组（falls in the interval）一致。
0263| - **J-05 逐行限定**：未知类型句式一律带行身份（`the dropped row(s) with unknown type (actions:actions.csv:2) may involve a cash distribution`），他日未知类型行单列日期句；整体句式「the dropped action row(s) cited have unknown type」消除。
0264| - **J-04 可靠日期分流**：`unknownActionRows` 按可靠日期分 `offDateUnknownRows`（可靠日期 ≠ 事件日）与 `eventDateUnknownRows`。档位：有当日候选 → unknown（标准措辞、引用当日候选行身份）；仅剩异日行且全部 symbol 可靠（⇒ 本 symbol 他日行）→ absent + 异日披露证据；仅剩异日行但含 symbol 不可靠行 → unknown 的异日变体（`unknownOffDateOnly`）：hypothesis、counterEvidence、missingEvidence 均披露可靠日期、明示其不能为当日记录，不确定性仅限 symbol 归属。新增证据项 `SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION` 逐行披露异日行（日期 + 行身份 + 可靠日期排除当日候选）；certain 拆股异日行仍走既有 OFF_DATE_DROPPED_SPLIT 通道。missingEvidence 标准 unknown 句改述可用性/存在性分离：「No usable corporate action record is available …; whether an original record declaring a split at this date exists cannot be determined」。
0265| - **repro-r6 迁移**：两复现文件迁入 `tests/unit/`，`vitest.repro-r6.config.ts` 删除（运行日志保留，同 fix-5 口径）。
0266| 
0267| ## 3. 回归测试位置与迁移映射
0268| 
0269| R6 复现 27 项（astra 11 + coordinator 16）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：
0270| 
0271| | 来源 | 迁入 | 内容 |
0272| | --- | --- | --- |
0273| | `evidence/review/repro-r6-astra.test.ts` | `tests/unit/repro-r6-astra.test.ts` | J-01 A/B、J-02 双变体、J-03 A/B+对照、J-04 A1/A2/B、J-05（11 项） |
0274| | `evidence/review/repro-r6-coordinator.test.ts` | `tests/unit/repro-r6-coordinator.test.ts` | Q1–Q12 对照矩阵 + Q2/Q2b 缺陷（16 项） |
0275| | 新增 | `tests/unit/fix6-regressions.test.ts` | 8 项：J-02 不可归属行使可用组亦不完整/完整联合数值呈现、J-03 资本利得被删不可验证、J-01 symbol 不可靠他日行、J-05 certain 分支限定、J-04 absent 分支/混合分支/certain+unknown 并存 |
0276| 
0277| ## 4. 断言改写与理由
0278| 
0279| **无断言改写。** 两组修复后既有 394 项单测全部原样通过（fix6-1、fix6-2 门禁各复跑一次），repro-r6 27 项原样转绿。fix5 的 L-02 联合区间回归（fix5-regressions「a cash row certain only for another ex-date」）断言仅要求不冒充当日身份 + cannot be determined，新措辞仍满足，无需改写。
0280| 
0281| ## 5. 与裁定的偏离与实现细化
0282| 
0283| 1. **J-04 档位二分（Q3 约束）**：R6 期望允许「全部候选可靠异日时入 absent 或保留 unknown 明示日期」两路；协调员探针 Q3（symbol 不可靠异日行）钉死 unknown 档（禁 absent 句、禁 OFF_DATE_DROPPED_SPLIT、须含 cannot be determined）。实现按 symbol 可靠性二分：异日行全部 symbol 可靠 → absent（当日存在性已证伪，A2 型）；含 symbol 不可靠行 → unknown 异日变体（不确定性仅限 symbol 归属，当日候选资格已被可靠日期排除）。与裁定「可靠日期且异日的行不进当日候选」一致。
0284| 2. **协调员三处措辞小修（fix6-2 内）**：Codex 初稿在异日变体的主解释/missingEvidence/hypothesis 中以整体句式描述 symbol 归属未知，混合情形（可靠+不可靠 symbol 并存）下过宽；改为逐行限定（「for the row(s) whose symbol attribution is unknown」、missingEvidence 名单仅列 symbol 不可靠行、hypothesis「whether they all belong」）。同族原则的当场应用。
0285| 3. **J-03 结论等价性**：theoryBroken 由 interval 级 ordinaryNegative 改为 provenNegativeDates；不完整组的可用集负值恒伴随 missingAmount（被删行或缺金额），故结论状态逐输入不变（Codex 状态对拍 + 全量回归证实）。
0286| 4. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试与门禁日志（同 fix-4/5 口径）。
0287| 
0288| ## 6. 最终门禁
0289| 
0290| | 命令 | Exit | 结果 |
0291| | --- | --- | --- |
0292| | `npm run typecheck` | 0 | — |
0293| | `npm run test` | 0 | 42 files / 429 tests 全过（基线 394 + repro-r6 迁移 27 + 新增 8） |
0294| | `npm run build` | 0 | — |
0295| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0296| | `npm run test:e2e` | 0 | 18 passed（含 perf 50k/250k） |
0297| | `node scripts/verify-privacy.mjs` | 0 | 全 PASS |
0298| 
0299| Repro 基线 12 failed / 15 passed（27 tests）→ fix6-1 后 8/19 → 迁移后 27/27 全绿，缺陷断言未弱化（无改写，§4）。两组门禁证据：`evidence/test_logs/FIX6-1-gates.txt`（394 tests + e2e）、`FIX6-2-gates.txt`（429 tests + e2e + privacy），六命令 exit 均为 0。
0300| 3. 可靠归属 03-11 的现金行在 03-10 的解释中被写成「their symbol or date cannot be proven」「may also involve 2026-03-10」（J-01）——可证的归属被陈述为不可证，已排除的可能性被陈述为可能。
0301| 4. 唯一候选行可靠定日 03-09（symbol 或类型不可靠）时，拆股假设仍断言当日存在性「cannot be determined」且全文不披露已知日期 03-09（J-04）——可靠日期已排除该行的当日候选资格。
0302| | L-02 | FIXED | 读码三分类 certain/possible/unknownType（distribution-audit.ts:520-524）；R5 A/B 与 symbol 变体仍绿；残余 J-01（他日 certain 行措辞）与 J-05（引用限定）属 K-03 全域扩展面，按口径另计 J 项 |
0303| | K-02 | **PARTIALLY_FIXED** | 六档典型路径全对（Astra §2.2）；可靠异日行（symbol/类型不可靠）仍进入 unknown 档并被暗示为当日候选、missingEvidence 混淆存在性与可用性（J-04） |
0304| | K-03 | **PARTIALLY_FIXED** | 主证据金额未知成立；联合区间辅助证据虚构 D=0（J-02）、语义矛盾证据错归与缺失金额证明负值（J-03）、他日 certain 行归属误述（J-01）、混合类型引用限定（J-05） |
0305| FIX5_REPORT §4 五处断言改写复核（协调员 git diff 抽查 + Astra 全量比对，一致）：L-04 期望 10005→10004 为表头计数算术纠正（缺陷强度不变，封顶值 10001 仍被拒）；K-05 两处行列表、K-02 dropped 行引用、Q14 锚点改强（新增文件身份断言）；K-04 封顶句改强（新增真实计数可能更高）。无断言弱化。§5 六项偏离：① 非限额拒绝全量计数——接受（无静默封顶，对账成立）；② 异日行不强制 unknown——原场景接受、扩展场景残余（J-04）；③ 他日 certain 现金按 possible——共享区间影响成立、措辞不接受（J-01）；④ 可选文件 limitations 分散承载——接受；⑤ e2e 噪声未入提交——接受；⑥ 负载超时干净重跑——接受（本轮 394 项复跑全过）。
0306| - **期望**（§6.3、§6.5、§7.4、计划 §0、K-03/L-02 契约）：possibleCash 再分两类分别陈述——归属字段不可靠者（可能属于本组）与已证他日者（明确其日期与 RowRef、仅影响联合计算、不得称可能属于本组日期）；missingEvidence 同步三分。
0307| - **期望**（§6.3、§6.5、§7.4、K-03 金额未知契约）：金额未知组显示 D=unknown、乘数不可计算，并引用相应被删行；联合证据说明联合比较为何无法完成。
0308| - **期望**（§6.3、§6.5、§7.4、K-03 契约）：仅当相应日期金额足够完整（无被删现金行、无缺失金额）时断言语义矛盾；联合区间矛盾须标明真实发生日期、真实推导值与对应引用；金额不足时明示无法验证。
0309| - **期望**（§6.2、§6.5、§7.4、K-02/L-01 契约）：可靠异日行不得支撑当日存在性不可判定——全部候选可靠异日时入 absent 档并披露异日行（日期+行身份），或保留 unknown 档但明示已知日期、不暗示当日候选；missingEvidence 区分「无可用记录（已知）」与「原始记录是否存在（不可判定）」。
0310| - **期望**（§6.3、§7.4、L-02 三分类契约）：按子集或逐行限定 unknownType 与 possibleCash 的陈述范围，使文字与引用一一对应。
0311| 1. **联合区间辅助证据受主计算同等约束（J-02、J-03，P1）**：INTERVAL_JOINT 按组可计算性呈现（未知组 D=unknown、引用被删行）；ordinaryNegative 按组判定、证据引用真实负值组、missingAmount 时不生成确定性矛盾。两项同属「辅助解释通道绕过主计算的证明约束」，补联合区间未知金额与语义矛盾的交叉回归并联合断言全部 evidence item。
0312| 2. **现金三分类再分他日 certain 子集（J-01、J-05，P1/P2）**：possibleCash 拆为归属不可靠与已证他日两类分别成句（他日句给日期+行身份），unknownType 句式带行身份限定；missingEvidence 同步。
0313| 3. **拆股 unknown 档按可靠日期分流（J-04，P1）**：可靠异日行单列披露、不支撑当日不可判定；unknown 模板区分可用性与存在性。
0314| 4. **门禁补强**：回归集补联合区间（双未知组、可用+未知组、语义矛盾跨组、缺失金额负值）、异日部分可靠（symbol 不可靠/类型不可靠）交叉条件，保留现有 394 项断言不放宽；修正 csv.ts 计数注释的超限表述。
0315| ### 3.3 FIX5_REPORT §4 五处断言改写
0316| ### 3.8 FIX5_REPORT §5 六项偏离
0317| **规格依据**：PROJECT_BOOK §6.2、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-02、L-01 记录存在性及逐字段可靠性契约。
0318| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03 金额及证据引用契约。
0319| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03 金额未知契约。
0320| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03、L-02 逐字段可靠性与现金身份证明契约。
0321| **规格依据**：PROJECT_BOOK §6.3、§7.4；IMPLEMENTATION_PLAN §0；L-02 三分类证据解释契约。
0322| 
0323| exec
0324| /bin/bash -lc "tail /tmp/r7log; head -70 tests/unit/repro-r6-coordinator*; grep -nE 'it\\(|test\\(' tests/unit/{repro-r6*,fix6*}; cd src/core; grep -nE 'missingAmount|Complete|Negative|unknown|Unknown|usable|dropped|multiplier|contradict' distribution-audit.ts;grep -nE 'unknown|Unknown|absent|unavailable|dropped|no usable' split-audit.ts" in /home/hatch/workspace/p048-establishment-r7
0325|  succeeded in 413ms:
0326|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r7
0327| 
0328|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 392ms
0329|    ❯ distribution downgrades and grouping (T007) (7)
0330|      × accumulates multipliers across ex-dates in line with the oracle 280ms
0331|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 824ms
0332|    ❯ split event checks against fixtures and oracle (T005) (13)
0333|      × matches oracle cumulative factors across multiple events 227ms
0334|      × accumulates split factors per symbol in line with the oracle (R-18) 255ms
0335|      × matches the oracle on a reverse split 216ms
0336| // T013 round 6: coordinator probes on fix-5 evidence proof
0337| // precision, constructed independently of the round-6 Astra
0338| // output. Assertions state spec-correct behaviour; a failing
0339| // assertion reproduces a defect through the real Worker pipeline
0340| // (or the parse / core API).
0341| import { describe, expect, it } from 'vitest';
0342| import {
0343|   DEFAULT_AUDIT_CONFIG,
0344|   type AuditConfig, type AuditInput, type AuditReport,
0345| } from '../../src/core/types';
0346| import { runAudit } from '../../src/core/audit';
0347| import { serializeReport } from '../../src/io/export';
0348| import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
0349| import { handleAuditRequest } from '../../src/worker/audit.worker';
0350| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0351| 
0352| const DECLARED: AuditConfig = {
0353|   ...DEFAULT_AUDIT_CONFIG,
0354|   priceBasis: 'UNADJUSTED',
0355|   volumeBasis: 'UNADJUSTED',
0356|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0357|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0358| };
0359| 
0360| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0361| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0362| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0363| 
0364| function bytes(text: string): ArrayBuffer {
0365|   const encoded = new TextEncoder().encode(text);
0366|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0367| }
0368| 
0369| async function runWorker(
0370|   requestId: string,
0371|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0372| ): Promise<AuditReport> {
0373|   const responses: WorkerResponse[] = [];
0374|   const request: WorkerRequest = {
0375|     type: 'AUDIT',
0376|     requestId,
0377|     config: DECLARED,
0378|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0379|   };
0380|   await handleAuditRequest(request, (r) => responses.push(r));
0381|   const result = responses.find((r) => r.type === 'RESULT');
0382|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0383|   return result.report;
0384| }
0385| 
0386| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0387|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0388| 
0389| function splitPrices(): string {
0390|   const rows = [PRICE_HEADER];
0391|   for (const s of ['X', 'Y']) {
0392|     rows.push(
0393|       `${s},2026-03-03,100,100,100,100,100,1`,
0394|       `${s},2026-03-04,100,100,100,100,100,1`,
0395|       `${s},2026-03-05,100,100,100,100,100,1`,
0396|       `${s},2026-03-06,100,100,100,100,100,1`,
0397|       `${s},2026-03-09,100,100,100,100,100,1`,
0398|       `${s},2026-03-10,50,50,50,50,50,2`,
0399|       `${s},2026-03-11,50,50,50,50,50,2`,
0400|       `${s},2026-03-12,50,50,50,50,50,2`,
0401|       `${s},2026-03-13,50,50,50,50,50,2`,
0402|       `${s},2026-03-16,50,50,50,50,50,2`,
0403|     );
0404|   }
0405|   return rows.join('\n');
0406| tests/unit/repro-r6-astra.test.ts:74:  it('A: mistyped 03-10 + certain cash 03-11 — 03-10 text must not call the 03-11 row unprovable', async () => {
0407| tests/unit/repro-r6-astra.test.ts:93:  it('B: certain cash both days — neither finding may say the other-date row may involve its date', async () => {
0408| tests/unit/repro-r6-astra.test.ts:117:  it('both groups amount-unknown: INTERVAL_JOINT must not present D=0 / multiplier=1 as observed', async () => {
0409| tests/unit/repro-r6-astra.test.ts:140:  it('one group usable, one unknown: only the usable group may show a numeric D', async () => {
0410| tests/unit/repro-r6-astra.test.ts:164:  it('A: a positive group must not carry a negative-derivation contradiction', async () => {
0411| tests/unit/repro-r6-astra.test.ts:192:  it('B: a dropped cash amount must not prove a semantics contradiction', async () => {
0412| tests/unit/repro-r6-astra.test.ts:214:  it('B control: the same input with a usable cash amount of 4 derives positive and states no contradiction', async () => {
0413| tests/unit/repro-r6-astra.test.ts:234:  it('A1: symbol-unreliable split row reliably dated 03-09 must not be implied to be a 03-10 candidate', async () => {
0414| tests/unit/repro-r6-astra.test.ts:253:  it('A2: type-unreliable row reliably dated 03-09 must not support event-date undeterminability', async () => {
0415| tests/unit/repro-r6-astra.test.ts:268:  it('B: event-date unattributable row — missing evidence must distinguish usable from existing', async () => {
0416| tests/unit/repro-r6-astra.test.ts:286:  it('the unknown-type clause must be scoped to the type-unknown row only', async () => {
0417| tests/unit/repro-r6-coordinator.test.ts:74:  it('a split record dated at leg 2 must not be dismissed as unrelated to the combined jump', async () => {
0418| tests/unit/repro-r6-coordinator.test.ts:123:  it('a reliably other-dated cash row must not be described as unprovable attribution', async () => {
0419| tests/unit/repro-r6-coordinator.test.ts:151:  it('certain branch: an other-date certain cash row must not be said to possibly involve this date', async () => {
0420| tests/unit/repro-r6-coordinator.test.ts:180:  it('symbol-unreliable off-date split row forces unknown, never absent or off-date certainty', async () => {
0421| tests/unit/repro-r6-coordinator.test.ts:201:  it('a reliably other-symbol split row does not touch the absent tier', async () => {
0422| tests/unit/repro-r6-coordinator.test.ts:218:  it('a ragged split-typed row at the event date proves neither existence nor absence', async () => {
0423| tests/unit/repro-r6-coordinator.test.ts:237:  it('records dated at the first pre-window date and last post-window date are off-date evidence', async () => {
0424| tests/unit/repro-r6-coordinator.test.ts:258:  it('a record dated one day before the full pre-window is outside and silent', async () => {
0425| tests/unit/repro-r6-coordinator.test.ts:274:  it('prices row 6 and intraday row 6 stay distinguishable in session evidence', async () => {
0426| tests/unit/repro-r6-coordinator.test.ts:303:  it('amounts are labelled usable-only and the dropped row is not asserted as a record for the date', async () => {
0427| tests/unit/repro-r6-coordinator.test.ts:329:  it('the recorded check is downgraded and cites the dropped row with its identity', async () => {
0428| tests/unit/repro-r6-coordinator.test.ts:348:  it('under the limit: a missing required column reports the structure code and the full count', () => {
0429| tests/unit/repro-r6-coordinator.test.ts:357:  it('past the limit: the limit rejection fires first; its cap must be disclosed', async () => {
0430| tests/unit/repro-r6-coordinator.test.ts:386:  it('parsed + dropped equals the manifest rowCount, blank lines excluded', () => {
0431| tests/unit/repro-r6-coordinator.test.ts:401:  it('two runs over the same rich input serialize byte-identically', async () => {
0432| tests/unit/repro-r6-coordinator.test.ts:423:  it('core runAudit with an injected clock is byte-identical across runs', () => {
0433| tests/unit/repro-r6-coordinator.test.ts:442:    const first = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
0434| tests/unit/repro-r6-coordinator.test.ts:443:    const second = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
0435| tests/unit/fix6-regressions.test.ts:73:  it('an unattributable cash row makes even a usable group amount-incomplete in INTERVAL_JOINT', async () => {
0436| tests/unit/fix6-regressions.test.ts:95:  it('a complete joint interval still renders numeric per-event amounts', async () => {
0437| tests/unit/fix6-regressions.test.ts:118:  it('a dropped capital-gain amount leaves semantics unverifiable, never contradicted', async () => {
0438| tests/unit/fix6-regressions.test.ts:139:  it('symbol-unreliable cash row reliably dated the other date is disclosed by date, never as possibly involving this date', async () => {
0439| tests/unit/fix6-regressions.test.ts:159:  it('certain branch scopes the unknown-type clause to its row identity', async () => {
0440| tests/unit/fix6-regressions.test.ts:180:  it('symbol-reliable type-unreliable off-date row yields absent with off-date disclosure', async () => {
0441| tests/unit/fix6-regressions.test.ts:199:  it('event-date unattributable plus off-date unknown row: standard unknown with off-date disclosure', async () => {
0442| tests/unit/fix6-regressions.test.ts:223:  it('certain off-date split plus symbol-unreliable off-date row keeps unknown tier and both disclosures', async () => {
0443| 7:  affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
0444| 16:// multiplier counts the total distribution once. cash_dividend records
0445| 20:// negative result contradicts the declaration and stays INDETERMINATE);
0446| 23:// DOUBLE_COUNT = ordinary + 2 x capital gain). Unknown semantics never
0447| 34: * Multiplier matching tolerance (percent, relative). Distribution multipliers
0448| 36: * window heuristic would bless multipliers that are wrong by several percent
0449| 68:  /** Action rows dropped before the audit that bear on this check (R-05). */
0450| 69:  droppedActionRefs: RowRef[];
0451| 70:  /** Price rows dropped inside this check's observation interval (fix-2 N-15). */
0452| 71:  droppedPriceRefs: RowRef[];
0453| 73:   * True when this ex-date has no usable cash distribution record
0454| 74:   * (synthetic group: every candidate record was dropped, fix-4
0455| 78:  amountsUnknown: boolean;
0456| 85:  unknownAmount: Decimal;
0457| 86:  hasUnknownDistribution: boolean;
0458| 102:  'unknown_cash_distribution',
0459| 109:  UNKNOWN_COUNTED: 'ordinary, capital-gain, and unknown distributions counted once',
0460| 151:  unknown: Decimal;
0461| 163:      return amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown);
0462| 174: * theoretical multiplier is the product of the per-event multipliers
0463| 175: * (1 - D_kind_i / P_prev); the single observed multiplier is compared
0464| 191:    // leaves the theoretical multiplier undefined so the cumulative
0465| 192:    // theoretical chain breaks instead of continuing as if the unknown
0466| 242:  hasUnknownDistribution: boolean,
0467| 247:  provenNegativeDates: readonly string[],
0468| 254:  if (provenNegativeDates.length > 0) {
0469| 255:    const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
0470| 260:        + `the capital-gain total for ${dateLabel} ${provenNegativeDates.join(', ')}, yielding `
0471| 261:        + 'a negative derived ordinary amount. The records contradict the declared field '
0472| 283:  if (hasUnknownDistribution) {
0473| 287:        'An unknown cash distribution is present; it is never relabelled as an '
0474| 309:  // expected multiplier always counts the total distribution once, whichever
0475| 319:          'The observed multiplier matches the total-distribution expectation, but the price '
0476| 337:          'The observed multiplier deviates from the total-distribution expectation, but the '
0477| 361: * (attribution unknown)"; a mixed set states both, each tied to
0478| 364:function intervalCoverageText(dropped: readonly AffectingDroppedRow[]): string {
0479| 365:  return droppedCoverageText(
0480| 366:    dropped,
0481| 368:    'may fall in the interval (attribution unknown)',
0482| 372:function droppedRowsByDate(rows: readonly AffectingDroppedRow[]): [string, AffectingDroppedRow[]][] {
0483| 383:function droppedIdentities(rows: readonly AffectingDroppedRow[]): string {
0484| 384:  return rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
0485| 391:  droppedAffecting: readonly AffectingDroppedRow[],
0486| 392:  droppedSplitsAffecting: readonly AffectingDroppedRow[],
0487| 393:  droppedPricesAffecting: readonly AffectingDroppedRow[],
0488| 397:  const dropped = droppedAffecting.map(({ entry }) => entry);
0489| 398:  const droppedSplits = droppedSplitsAffecting.map(({ entry }) => entry);
0490| 399:  const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
0491| 401:  // Fix-2 N-03: a synthetic group whose cash rows were all dropped has
0492| 402:  // no surviving action rows; its evidence cites the dropped rows
0493| 404:  const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0494| 405:  const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
0495| 413:  const unknownAmount = amountOf(actions, 'unknown_cash_distribution');
0496| 414:  const hasUnknownDistribution = actions.some(
0497| 415:    (action) => action.actionType === 'unknown_cash_distribution',
0498| 421:  // subtracting them (a negative result means the records contradict the
0499| 435:  // out other dates even when the row's symbol or type is unknown.
0500| 438:    const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
0501| 440:    const otherDateProvenCash = droppedAffecting.filter(({ entry }) =>
0502| 442:    const attributionUnknownCash = droppedAffecting.filter(({ entry, certain }) =>
0503| 444:    const unknownTypeThisDate = droppedAffecting.filter(({ entry }) =>
0504| 446:    const unknownTypeOtherDate = droppedAffecting.filter(({ entry }) =>
0505| 448:    const unknownTypeUnattributed = droppedAffecting.filter(({ entry }) =>
0506| 451:      certainCashDropped, otherDateProvenCash, attributionUnknownCash,
0507| 452:      unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
0508| 465:    const droppedAmountsUnknown = groupDroppedCash.certainCashDropped.length > 0
0509| 466:      || groupDroppedCash.attributionUnknownCash.length > 0
0510| 467:      || groupDroppedCash.unknownTypeThisDate.length > 0
0511| 468:      || groupDroppedCash.unknownTypeUnattributed.length > 0;
0512| 471:      droppedAmountsUnknown,
0513| 472:      amountsComplete: !droppedAmountsUnknown
0514| 476:      unknown: amountOf(entry.actions, 'unknown_cash_distribution'),
0515| 480:  const provenNegativeDates = includesCapitalGains
0516| 481:    ? clusterEvents.filter((event) => event.amountsComplete && event.ordinary.lt(0))
0517| 485:  const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
0518| 486:  const clusterHasUnknown = clusterActions.some(
0519| 487:    (action) => action.actionType === 'unknown_cash_distribution',
0520| 491:  const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
0521| 492:    || dropped.length > 0;
0522| 537:  const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
0523| 538:  const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
0524| 539:  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
0525| 541:  // Fix-2 N-13: a split record dropped inside the interval leaves the
0526| 542:  // split factor unknown, so the observed multiplier cannot be stripped
0527| 544:  const splitFactorUnknown = droppedSplits.length > 0;
0528| 545:  if (splitFactorUnknown) mDistribution = undefined;
0529| 547:  // An incomplete group's amounts already make missingAmount true for
0530| 548:  // the whole interval, even when its usable records suggest a negative.
0531| 549:  const theoryBroken = missingAmount || currencyConflict || provenNegativeDates.length > 0;
0532| 550:  const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
0533| 553:    computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
0534| 554:    interpretations, config, provenNegativeDates,
0535| 557:  // Fix-2 N-15: dropped price rows inside the interval downgrade the
0536| 559:  const conclusion = droppedPrices.length > 0
0537| 570:  // even when the symbol or type is unknown.
0538| 572:    certainCashDropped, attributionUnknownCash, otherDateProvenCash,
0539| 573:    unknownTypeThisDate, unknownTypeOtherDate, unknownTypeUnattributed,
0540| 575:  const amountsUnknown = actions.length === 0;
0541| 577:  const unknownTypeCandidates = new Set([...unknownTypeThisDate, ...unknownTypeUnattributed]);
0542| 579:  const droppedMissingClauses: string[] = [];
0543| 581:    droppedMissingClauses.push(`the dropped cash amounts for ${exDate} are unknown`);
0544| 583:  if (attributionUnknownCash.length > 0) {
0545| 585:      ? `Additional dropped cash-type record(s) with attribution unknown may also involve ${exDate}; `
0546| 587:      : `dropped cash-type record(s) with unreliable attribution exist (${droppedIdentities(attributionUnknownCash)}), `
0547| 589:    droppedMissingClauses.push(
0548| 590:      'whether the cash-type rows with attribution unknown belong to this symbol and date is unknown',
0549| 594:  for (const [date, rows] of droppedRowsByDate(otherDateProvenCash)) {
0550| 599:        `${article} dropped cash record dated ${date} (${droppedIdentities(certainRows)}) `
0551| 603:      droppedMissingClauses.push(
0552| 604:        `the dropped cash record(s) dated ${date} belong to another ex-date of the interval `
0553| 605:        + 'and their amounts are unknown',
0554| 610:        `${article} dropped cash-type record reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
0555| 613:      droppedMissingClauses.push(
0556| 614:        `the dropped cash-type record(s) reliably dated ${date} are not records for ${exDate}, `
0557| 615:        + 'and whether they belong to this symbol is unknown',
0558| 619:  if (unknownTypeCandidates.size > 0) {
0559| 620:    const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
0560| 622:      (hasCertainCash ? 'Additional dropped row(s) with unknown type' : 'the dropped row(s) with unknown type')
0561| 625:    droppedMissingClauses.push(
0562| 626:      `whether the unknown-type rows (${identities}) involve a cash distribution for ${exDate} is unknown`,
0563| 629:  for (const [date, rows] of droppedRowsByDate(unknownTypeOtherDate)) {
0564| 631:      `${article} dropped row reliably dated ${date} (${droppedIdentities(rows)}) `
0565| 632:      + `has unknown type and is not a record for ${exDate}`,
0566| 634:    droppedMissingClauses.push(
0567| 635:      `the dropped row(s) reliably dated ${date} have unknown type and are not records for ${exDate}`,
0568| 639:  // certain dropped cash or a dropped row of unknown type at this date.
0569| 641:    ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
0570| 642:      + 'the references cite the dropped records, whose amounts are unknown.'
0571| 643:      + (syntheticClauses.length > 0 ? ` ${syntheticClauses.join('. ')}. All amounts are unknown.` : '')
0572| 644:    : `No usable cash distribution record is available for ${exDate}; `
0573| 646:      + 'and any amount is unknown.';
0574| 649:    observed: amountsUnknown
0575| 650:      ? 'amounts unknown (no usable cash distribution record)'
0576| 655:        + `unknown=${decimalToString(unknownAmount)}`
0577| 656:        + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
0578| 658:    explanation: amountsUnknown
0579| 665:        + (dropped.length > 0
0580| 666:          ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
0581| 688:        + `= ${decimalToString(mDistribution)}, which is compared with the distribution multipliers.`,
0582| 693:      if (!event.amountsComplete) return `${event.exDate}: D=unknown, multiplier=unknown`;
0583| 695:      const multiplier = new Decimal(1).minus(total.div(prevClose));
0584| 696:      return `${event.exDate}: D=${decimalToString(total)}, multiplier=${decimalToString(multiplier)}`;
0585| 701:      rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
0586| 704:        + 'multipliers are multiplied together and compared once with the single observed '
0587| 705:        + 'multiplier; the interval is never counted twice.'
0588| 706:        + (clusterEvents.some((event) => !event.amountsComplete)
0589| 707:          ? ' The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
0590| 708:            + (clusterEvents.some((event) => event.droppedAmountsUnknown)
0591| 709:              ? ' The references include dropped records that may add amounts.'
0592| 722:        `The observed multiplier matches the ${INTERPRETATION_LABELS[interpretation.kind]} `
0593| 724:          ? `interpretation (product of per-event 1 - D_i/P_prev multipliers; combined D = ${decimalToString(interpretation.distributionAmount)}).`
0594| 735:        + 'ordinary dividend in any multiplier interpretation.'
0595| 736:        + (dropped.length > 0
0596| 737:          ? ' The amount sums only the usable records; dropped rows may add unknown amounts.'
0597| 743:  if (currentGroupProvenNegative) {
0598| 754:        + 'the ordinary amount negative, so the records contradict the declared semantics.',
0599| 757:  if (dropped.length > 0) {
0600| 760:      observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0601| 761:      rowRefs: droppedCashRefs,
0602| 763:        `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
0603| 764:        + 'and bear on this distribution; they were dropped during parsing or validation, '
0604| 765:        + 'so the total distribution amount is unknown and the check cannot be judged.',
0605| 768:  if (droppedSplits.length > 0) {
0606| 771:      observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0607| 772:      rowRefs: droppedSplitRefs,
0608| 774:        `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
0609| 775:        + 'and were dropped during parsing or validation, so the split factor in the observed '
````

