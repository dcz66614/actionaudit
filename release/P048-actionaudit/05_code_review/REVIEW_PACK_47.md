## evidence/review/astra_output_round7.txt (part 5/5)
SHA-256: 853b56a447c07a154ee6fa1233a3e8326be477f5ee438b7b164e0625ebf66d53
Bytes: 422927
Lines: 5953
Part: 5/5, lines 5303-5953

````text
5303| ## 2.3 现金六分子集及 DROPPED_ACTION 一致性
5304| 
5305| 重点混合样本 `all` 为：
5306| 
5307| ```csv
5308| symbol,ex_date,action_type,cash_amount,split_num,split_den
5309| X,2026-03-10,cash_dividend,-1,,
5310| X,2026-03-10,mistyped,2,,
5311| X,2026-03-xx,cash_dividend,-1,,
5312| X,2026-03-11,cash_dividend,-1,,
5313| ,2026-03-11,cash_dividend,-1,,
5314| X,2026-03-11,mistyped,2,,
5315| X,2026-03-xx,mistyped,2,,
5316| ```
5317| 
5318| 对 03-10 finding 逐子集核对如下。
5319| 
5320| | 子集 | 输入行 | 预期 | 实际路径与原文 | 判定 |
5321| |---|---|---|---|---|
5322| | certainCashDropped | a:2 | 本组确定现金被删 | D:438–439、640–642。`Every cash distribution record for 2026-03-10 was dropped` | 身份正确 |
5323| | otherDateProvenCash，symbol 可靠 | a:5 | 他日已证，排除本日 | D:593–605。`is proven to belong to another ex-date ... and is not a record for 2026-03-10` | 正确 |
5324| | otherDateProvenCash，symbol 不可靠 | a:6 | 日期已证，symbol 未知 | D:607–618。`is not a record for 2026-03-10, although whether it belongs to this symbol cannot be proven` | 正确 |
5325| | attributionUnknownCash | a:4 | 可能涉及本日，限定行身份 | D:583–591。`Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10` | 方向正确，缺身份见 H-07 |
5326| | unknownTypeThisDate | a:3 | 已定日期，类型未知 | D:577、620–627。`unknown type (actions:a:3, actions:a:8)` | 类型限定正确，与不可定日行合句 |
5327| | unknownTypeOtherDate | a:7 | 他日明确排除本日 | D:629–637。`has unknown type and is not a record for 2026-03-10` | 正确 |
5328| | unknownTypeUnattributed | a:8 | 日期与类型均不可证 | D:448–449、620–627，与 a:3 合并为现金可能性候选 | 方向正确，精度见 H-07 |
5329| 
5330| 其余组合：
5331| 
5332| | 场景 | 预期 | 实际 | 判定 |
5333| |---|---|---|---|
5334| | `other`，R6 J-01 A | 他日 certain 不可误称归属未知 | D:596–605，明确 03-11 已归属 | 正确 |
5335| | `both`，R6 J-01 B | 两组互相排除他日 | D:596–605，两个方向均明确 `is not a record for` | 正确 |
5336| | `usym`，本日类型未知、他日 symbol 未知现金 | 不将异日行拖入本日候选 | D:607–618，披露日期及 symbol 未知 | 正确 |
5337| | `un`，本日类型未知、日期无效现金 | 可称可能涉及本日，须区分类型 | D:587–588、620–627，分别列 a:3、a:2 | 正确 |
5338| | `certainmix`，本日确定现金与未知类型及不可归属行共存 | 各类证据分别对应 | 未知类型限定 a:3、a:5；可能现金句无 a:4 身份 | **H-07** |
5339| | `dup`，同一他日两条现金被删 | 两条记录均须披露 | D:596–600。`A dropped cash record ... (actions:a:3, actions:a:4)` | **H-08** |
5340| 
5341| `DIST.DROPPED_ACTION` 的确定性分组由 D:364–369、757–766、1038–1059 和 T:328–339 共同决定。
5342| 
5343| 在 `all` 中，可靠 symbol、日期的第 2、3、5、7 行进入确定覆盖集合，第 4、6、8 行进入可能覆盖集合。未发现 J-01 原始的“已证明他日归属同时被称为不可证明”错误。
5344| 
5345| 但实现实际采用的是**六类计算集合、部分合并渲染**。D:577 的 `unknownTypeCandidates` 合并了当日类型未知与日期未知两类，不能声称六类都独立逐行成句。
5346| 
5347| ## 2.4 拆股存在性六档
5348| 
5349| 基础价格窗口每侧五行，引用 `prices:p:2–11`。以下未特别说明的行动文件身份为 `actions:a`。
5350| 
5351| | 档位及输入 | 预期 | hypothesis / counterEvidence / missingEvidence 实际 | 状态与判定 |
5352| |---|---|---|---|
5353| | usable，`usable`，10 日有效 2:1 | 有记录路径 | S:718；E:164–185。`SPLIT.ACTION_RECORD` 为 `2:1`，引用 a:2；价格量比均为 2 | C，正确 |
5354| | dropped，`drop`，10 日 -2:1 | 承认记录提供但被删 | S:873–882、941–943。`provided but dropped`，含 `INVALID_SPLIT_RATIO at actions:a:2`；缺少可用比例 | S，存在性正确，H-05 |
5355| | unavailable，`reject`，表头 `x,y` | 文件拒绝，不能断言不存在 | S:902–913、956–959。`actions file unavailable: MISSING_SYMBOL`，缺失项说明不能判定存在性 | S，正确 |
5356| | absent，`abs`，合法空行动文件 | 可以确定无当日记录 | S:904、913–914、960。`No corporate action record declares a split at this date`，引用价格窗口 | S，正确 |
5357| | unknown，`b`，当日空 symbol 拆股 | 无可用记录，原始存在性未知 | S:894–896、950–952。`whether an original record declaring a split at this date exists cannot be determined`，引用 a:2 | S，存在性正确，H-05 |
5358| | not-provided，`none` | 明示未提供 | S:900–909、953–955。`no actions file was provided`；limitations 同向 | S，正确 |
5359| 
5360| ### 深化矩阵
5361| 
5362| | 场景 | 预期 | 实际路径及原文 | 判定 |
5363| |---|---|---|---|
5364| | `a1`，`,2026-03-09,stock_split,,-2,1` | 当日候选已排除，未知仅限 symbol | E:128–130、S:889–893、946–949 的正文均披露 03-09，且明确排除当日；S:886 仍写 `split record existence undetermined` | **H-04** |
5365| | `a2`，`X,2026-03-09,mistyped,2,,` | absent + 异日披露 | S:835–845、859–861、930–936。`no split action record`，另列 a:2 的 `unknown type` 与日期 | 存在性正确 |
5366| | `ab`，当日、异日各一条 symbol 不可靠拆股 | 标准 unknown，仅当日进主引用 | S:853–857。主 unknown 引 a:2，异日项引 a:3 | 正确 |
5367| | `mixdate`，异日可靠日期与日期无效行 | 日期无效行保留当日可能性 | S:835–838、853–857。主项仅引 `INVALID_DATE at actions:a:3`，异日另列 | 正确 |
5368| | `cd`，异日 certain 拆股 + 同日 symbol 不可靠拆股 | 两条异日通道隔离 | S:921–936。OFF_DATE_DROPPED_SPLIT 引 a:2；OFF_DATE_UNKNOWN_ATTRIBUTION 引 a:3 | 分流正确，H-04 |
5369| | `mix`，03-09 类型未知且 symbol 可靠，03-06 symbol 未知 | 不得将两行均称 symbol 未知 | S:859–865 逐行解释；S:949 身份仅列 a:3；E:130 使用 `whether they all belong` | 局部措辞正确，H-04 |
5370| | `leg`，03-09 certain 拆股，03-06 symbol 未知拆股 | 两个异日均披露，不能声称只有一个日期 | E:128–130 仅称 `the only dropped candidate rows are reliably dated 2026-03-06`，另项明确存在 03-09 拆股 | **H-04** |
5371| | `evtype`，当日 symbol、日期可靠但类型未知 | 存在性未知，窗口归属已证 | S:894–896、1015–1016。保留可能拆股；错误地把行动行缺失说成中位数输入不完整 | **H-05** |
5372| | `rec`，有效当日拆股及异日无效拆股 | 有记录检查降级，引用异日行 | S:394–402、444。当日 C 降为 I，引用 a:3 | 降级正确，H-05 |
5373| 
5374| ### 对 absent 档的独立判断
5375| 
5376| 本轮认可 symbol 可靠、类型不可靠、日期已证异日时进入 absent。
5377| 
5378| 原因是当日拆股存在性需要日期匹配。日期已经可靠排除当日，类型是否可靠不会恢复其当日候选资格。
5379| 
5380| 保留 symbol 不可靠行的 unknown 异日变体也可以接受，前提是所有证据项都明确限定不确定性的对象。目前 S:886 未做到。
5381| 
5382| ## 2.5 missingEvidence 与其他证据的互斥检查
5383| 
5384| | 交叉场景 | 应有约束 | 实际 | 判定 |
5385| |---|---|---|---|
5386| | `bad`，金额未知 × 可用集负值 | 可报告可用集统计，不得证明确定语义矛盾 | D:656、665–666；E:282。`usable records only` 明确，无确定性矛盾 | 正确 |
5387| | `unc`，归属未知 × 联合公式 | 两组均不可计算 | D:693、706–709。两组未知且联合无法完成 | 正确 |
5388| | `half`，完整组 × 异日金额未知 | 完整组与区间不完整须区分 | D:696 证明本组 D=2，D:871 又称本组追加金额未知 | **H-03** |
5389| | `two`，missingEvidence 称记录矛盾 × 自述 | 各组数值必须支持自身矛盾 | D:747–754、910–915。分别 -3、-4 | 语义归属正确，H-02 |
5390| | `roc`，ROC 2 + 同日现金被删 | ROC 数值仅代表可用集 | D:728–739。`The amount sums only the usable records` | 正确 |
5391| | `roc2`，ROC 2 + 异日现金被删 | 不应暗示本日 ROC 可能因此增加 | D:736–737、E:282 仍统一称删行可能追加金额 | **H-03** |
5392| | `rocd`，ROC 被删 × 可证明 C/G 矛盾 | 类型可靠性应保留 | D:916–922 声称现金与资本利得总额未知 | **H-06** |
5393| | `cur`，币种冲突 × 语义矛盾 | 不可相减，不可证明负值 | D:895 声称币种阻止比较；D:748 确定 -1 | **H-01** |
5394| | `none`，未提供行动文件 × limitations | 全部表述保持未提供 | `audit.ts:121–129` 与 S:900–909、953–955 一致 | 正确 |
5395| | `reject`，行动文件拒绝 × limitations | 不得伪装成可用空文件 | `audit.ts:131–145`、S:902–913 均披露 MISSING_SYMBOL | 正确 |
5396| 
5397| ## 2.6 结论方向与保守性
5398| 
5399| | 检查面 | 实际结果 |
5400| |---|---|
5401| | 原始双未知分配 | I |
5402| | 一组完整、一组金额未知 | I |
5403| | 现金或资本利得缺失 | I |
5404| | 币种冲突 | I |
5405| | 完整负值语义矛盾 | I |
5406| | 被删拆股导致因子未知 | I |
5407| | 无记录、未知、文件拒绝、未提供的拆股假设 | S |
5408| | 有效拆股加窗口内被删拆股 | C → I |
5409| | 缺失金额下的旧负值与新负值判定 | 状态一致 |
5410| | 53 组修复前后全 finding 对拍 | 全部一致 |
5411| 
5412| 完整且声明充分的分配输入中，`ord`、`valid` 等对照样本出现 F，符合其观测乘数 1 与按声明计算的理论乘数不符的事实。这些对照没有缺失金额或币种冲突。
5413| 
5414| 拆股无记录路径的上限位于 S:1045–1047。正式降级函数位于 S:190–194。分配侧 `computable` 和降级路径位于 D:549–561。
5415| 
5416| **未观察到 fix-6 新增文本使任何状态升级。未发现 P0。**
5417| 
5418| ---
5419| 
5420| # 3. 回归抽查
5421| 
5422| ## 3.1 AA-01 至 AA-08
5423| 
5424| `tests/unit/audit.test.ts:72–123` 使用精确的 `category:status` 多重集合比较，并单独检查 CONFIRMED 数量。此次实际执行通过。
5425| 
5426| | Fixture | 预期精确集合 | 实际 | 错误 F |
5427| |---|---|---|---:|
5428| | AA-01 | SPLIT:C | 一致 | 0 |
5429| | AA-02 | SPLIT:C | 一致 | 0 |
5430| | AA-03 | SPLIT:S | 一致 | 0 |
5431| | AA-04 | DISTRIBUTION:C | 一致 | 0 |
5432| | AA-05 | DISTRIBUTION:I | 一致 | 0 |
5433| | AA-06 | DISTRIBUTION:I | 一致 | 0 |
5434| | AA-07 | SESSION:S | 一致 | 0 |
5435| | AA-08 | SESSION:I | 一致 | 0 |
5436| 
5437| **结论：正确，8/8，错误 CONFIRMED 为 0。**
5438| 
5439| ## 3.2 全量及迁移回归
5440| 
5441| 实际执行：
5442| 
5443| ```bash
5444| npm test -- --no-cache
5445| ```
5446| 
5447| 首轮由于执行环境禁止启动 Python 子进程，oracle 相关测试出现 `spawnSync python3 EPERM`。解除该执行限制后重新运行完整命令。
5448| 
5449| ```text
5450| Test Files  42 passed (42)
5451| Tests       429 passed (429)
5452| Duration    20.95s
5453| ```
5454| 
5455| 另行独立执行：
5456| 
5457| ```bash
5458| node_modules/.bin/vitest run --no-cache --reporter=verbose \
5459|   tests/unit/repro-r6-*.test.ts \
5460|   tests/unit/fix6-regressions.test.ts
5461| ```
5462| 
5463| ```text
5464| Test Files  3 passed (3)
5465| Tests       35 passed (35)
5466| Duration    1.78s
5467| ```
5468| 
5469| | 集合 | 通过 | 评价 |
5470| |---|---:|---|
5471| | 既有单测 | 394/394 | 无断言改写 |
5472| | repro-r6-astra | 11/11 | R100 |
5473| | repro-r6-coordinator | 16/16 | R100 |
5474| | fix6-regressions | 8/8 | 新增 |
5475| | 合计 | 429/429 | 正确 |
5476| 
5477| ### 新增 8 项断言的规格证明力
5478| 
5479| | 用例位置 | 实际证明属性 | 局限 |
5480| |---|---|---|
5481| | R:73–92 | 不可归属现金破坏两组金额完整性，并引用第 4 行 | 不检查所有金额辅助文本 |
5482| | R:95–111 | 两组完整数值 2、3，禁止 unknown | 未精确核对全部乘数及币种 |
5483| | R:118–134 | 资本利得被删不生成矛盾，明确不可验证 | 未区分被删行动具体类型 |
5484| | R:139–156 | symbol 不可靠异日现金披露日期并排除本日误述 | 未检查 missingEvidence 全文 |
5485| | R:159–175 | certain 分支限定未知类型身份 | 未检查 possible cash 身份 |
5486| | R:180–196 | 类型未知异日进入 absent，披露日期和行身份 | 未检查窗口中位数的解释 |
5487| | R:199–220 | 当日及异日 unknown 引用隔离 | 未覆盖异日-only observed |
5488| | R:223–242 | certain 与 unknown 两条异日通道均存在 | 未验证两条通道日期不同的 `only` 措辞 |
5489| 
5490| 八项均实际断言了规格属性，没有发现单纯锁定实现现状的空断言。但证明范围不足以覆盖本轮新增场景。
5491| 
5492| 另需注意 A:132–136、154–159 使用 `if (joint !== undefined)`。这能防止错误数值，但单靠这些断言不能保证联合项一定存在。R:73、95 对此提供了部分补强。
5493| 
5494| ## 3.3 K-01 对齐不退化
5495| 
5496| 当前实现位于 `src/io/csv.ts:574–585`。
5497| 
5498| ```ts
5499| const alignmentProvable =
5500|   detail?.swallowed !== true && fieldCount === header.length;
5501| ```
5502| 
5503| 随后按字段列号与 `unterminatedFieldIndex` 比较，并排除本列 tokenizer 错误。
5504| 
5505| | 抽查 | 回归位置 | 结果 |
5506| |---|---|---|
5507| | 末列引号，计数成立 | `repro-r5-coordinator.test.ts:79`，Q1 | 前缀采用，仅 X 降级 |
5508| | 早引号导致列数不足 | `repro-r4-astra.test.ts:163`，F | 不采用错位前缀，X、Y 均 I |
5509| | 列数超过表头 | `repro-r5-coordinator.test.ts:88`，Q2 | 全部归属不可靠 |
5510| | 吞并行 | `repro-r4-coordinator.test.ts:315`，Q13 | 首行及被吞尾部按不可证处理 |
5511| 
5512| 独立 `git diff 0f0ef64 e8af072 -- src/io/csv.ts` 确认两个变更块均为注释。
5513| 
5514| 真实计数优先级见 `csv.ts:486–519`，依次为表头 tokenizer 错误、多层表头、行数限制、表头结构。新注释与代码一致。
5515| 
5516| **结论：正确，K-01 无退化。**
5517| 
5518| ## 3.4 确定性序列化
5519| 
5520| | 检查 | 代码或测试 | 结果 |
5521| |---|---|---|
5522| | finding 排序 | `audit.ts:215` | 保留 |
5523| | ID 分配 | `audit.ts:216`；`export.test.ts:154–161` | 保留 |
5524| | manifest 排序 | `audit.ts:167–170、222`；`worker.test.ts:47` | 保留 |
5525| | 键序 | `export.ts:49–105`；`export.test.ts:82、94、112、140` | 保留 |
5526| | 注入固定 createdAt | Q:423–444 | 字节一致 |
5527| | 丰富 Worker 输入 | Q:401–420 | 归一时间后字节一致 |
5528| | 自构造 53 组 | 附件 `probe.ts` | 每组双跑一致 |
5529| 
5530| 新增逻辑中的 D:372–379 对日期排序，D:620–621 通过原数组过滤获得身份顺序，S:847–849 对去重日期再排序。T:333–339 保留输入遍历顺序。
5531| 
5532| 本轮额外的 Worker 双跑是在报告生成后统一 `createdAt` 再执行 `serializeReport`，与 Q:423 的核心 API 注入时钟测试分别验证。
5533| 
5534| **结论：正确。未发现新增 Set、Map 或分类遍历造成的非确定性。**
5535| 
5536| ## 3.5 性能门禁证明力
5537| 
5538| 代码核查如下。
5539| 
5540| | 项目 | 当前实现 | 评价 |
5541| |---|---|---|
5542| | 等待文件实际映射 | `tests/privacy/perf.spec.ts:48–60` | 正确 |
5543| | 计时区间 | :61–64，点击审计至图表可见 | 与既有口径一致 |
5544| | manifest 精确行数 | :66–70 | 正确 |
5545| | 植入异常存在 | :71–73、124 | 250k 检查 SPLIT 类别可见 |
5546| | 三次原始 attempts | :84–93 | 代码完整记录 |
5547| | min-of-3 | :90–96 | 正确 |
5548| | 50k 限额 | :99–108，5000 ms | 未放宽 |
5549| | 250k 限额 | :113–125，8000 ms | 未放宽 |
5550| | 输入上限 | T:110–116 | 100k/10k/250k/25 MiB 未变 |
5551| 
5552| 仓库现存 `evidence/test_logs/T012-perf.txt`：
5553| 
5554| | 负载 | 历史 attempts（ms） | 最小值 | 限额 |
5555| |---|---|---:|---:|
5556| | 50k daily | 864、837、864 | 837 | 5000 |
5557| | 250k intraday | 2938、4075、3901 | 2938 | 8000 |
5558| 
5559| **必须限定这份证据的适用范围。**
5560| 
5561| 1. `scripts/gen-perf-data.mjs:30–34` 的 50k 是平价序列，没有植入拆股。
5562| 2. 第 1250 日植入拆股位于 250k 配套日线，见生成器 :38 起。门禁仅检查 SPLIT 类别存在，未进一步锁定日期、symbol、状态。
5563| 3. 两个门禁均不提供 actions 文件，不会执行大量现金组和被删行动的六分分类。
5564| 4. D:436–449、461–468、1111–1118 的逐 finding、逐组、逐删行遍历，在同一区间 \(G\) 组、\(R\) 条删行的构造下，分类工作量上界可达 \(O(G^2R)\)。当前门禁无法测量这种组合。
5565| 5. 超大文件在进入主计算前拒绝，不能通过 250k 合法文件门禁证明新的行动分类路径开销。
5566| 
5567| 本轮没有重新运行 Playwright 性能门禁。fix6 提交中的日志证明历史 e2e 整体通过，但没有保存该次独立 attempts，不能把 T012 历史数字标为本轮实测。
5568| 
5569| **结论：既有 R-25 门禁未退化，原始计时披露机制完整。对 fix-6 行动分类性能的证明力有限。** 未观察到实际超时，故不将未测负载列为已确认性能缺陷。
5570| 
5571| ---
5572| 
5573| # 4. 新发现
5574| 
5575| 以下复现均经过实际 Worker 管线。
5576| 
5577| 使用附件 `probe.ts`，在项目根目录执行：
5578| 
5579| ```bash
5580| node_modules/.bin/esbuild --loader=ts --bundle \
5581|   --platform=node --format=esm \
5582|   --outfile=/tmp/r7.mjs </tmp/R7/probe.ts
5583| 
5584| node /tmp/r7.mjs >/tmp/replay.jsonl
5585| ```
5586| 
5587| 每条发现给出的场景名对应 JSONL 首字段及原文附件标题。
5588| 
5589| ## H-01 · P1 · 币种冲突仍生成确定性负值矛盾和理论乘数
5590| 
5591| **位置：** D:424–428、480–498、549–551、691–701、743–755、893–897。
5592| 
5593| **场景：** `cur`、`singlecur`、`cur2`。
5594| 
5595| ```csv
5596| symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
5597| X,2026-03-10,cash_dividend,2,,,USD
5598| X,2026-03-10,capital_gain_distribution,3,,,EUR
5599| X,2026-03-11,cash_dividend,4,,,USD
5600| ```
5601| 
5602| 声明 `INCLUDES_CAPITAL_GAINS`。
5603| 
5604| **预期：** PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0。币种不可比时，不得使用不同币种的裸数值相减证明普通金额为负，也不得输出无共同计价基础的确定乘数。
5605| 
5606| **实际：** 状态 I，同一 finding 同时出现：
5607| 
5608| > Conflicting currencies (EUR, USD) prevent comparing amounts with prices.
5609| 
5610| > cashDividend=2, capitalGain=3, derivedOrdinary=-1
5611| 
5612| > The records contradict the declared semantics.
5613| 
5614| 联合项还显示：
5615| 
5616| > 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=4, multiplier=0.96
5617| 
5618| **根因：** `currencyConflict` 约束了 `computable` 和 `theoryBroken`，没有约束 `provenNegativeDates`、辅助普通金额推导及联合事件乘数。
5619| 
5620| **修复建议：** 分别判定同组金额能否相减、组金额能否与价格比较。币种冲突时保留原始分类金额与币种，禁止无依据的派生值。
5621| 
5622| ---
5623| 
5624| ## H-02 · P1 · 已被否定的 INCLUDES 理论仍在联合项中作为有效零乘数事件呈现
5625| 
5626| **位置：** D:154–163、424–428、480–485、549–551、691–711、743–755。
5627| 
5628| **场景：** `neg`、`two`。
5629| 
5630| ```csv
5631| X,2026-03-10,cash_dividend,2,,
5632| X,2026-03-11,capital_gain_distribution,3,,
5633| ```
5634| 
5635| **预期：** §6.3、§6.5、§7.4。已经证明与字段声明矛盾的组不能继续呈现为可供理论比较的正常事件。
5636| 
5637| **实际：** 03-11 finding 同时声明：
5638| 
5639| > cashDividend=0, capitalGain=3, derivedOrdinary=-3
5640| 
5641| > Subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
5642| 
5643| 联合项却显示：
5644| 
5645| > 2026-03-11: D=0, multiplier=1
5646| 
5647| 并解释：
5648| 
5649| > their multipliers are multiplied together and compared once with the single observed multiplier
5650| 
5651| 主计算在 D:549 已经令 `theoryBroken=true`，没有执行该有效理论比较。
5652| 
5653| **根因：** 联合项只检查 `amountsComplete`。金额完整与声明允许当前理论计算属于两个不同条件。
5654| 
5655| **修复建议：** 增加语义有效性条件。矛盾组可呈现原始数值及负值推导，标记理论乘数不可计算。真实零组仍保留 `D=0`。
5656| 
5657| ---
5658| 
5659| ## H-03 · P1 · 异日或确定拆股删行被描述为可能追加本组现金金额
5660| 
5661| **位置：** D:538、649–667、736–737、869–876；E:278–283。
5662| 
5663| **场景 A：** `half`。
5664| 
5665| ```csv
5666| X,2026-03-10,cash_dividend,2,,
5667| X,2026-03-11,cash_dividend,bad,,
5668| ```
5669| 
5670| 03-10 finding 的联合证据明确给出：
5671| 
5672| > 2026-03-10: D=2, multiplier=0.98
5673| 
5674| 同一 finding 的缺失证据却称：
5675| 
5676| > any cash distribution amount for 2026-03-10 beyond the usable records is unknown.
5677| 
5678| 同时已确认：
5679| 
5680| > the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval
5681| 
5682| **场景 B：** `onlysplit`。
5683| 
5684| ```csv
5685| X,2026-03-10,cash_dividend,2,,
5686| X,2026-03-10,stock_split,,-2,1
5687| ```
5688| 
5689| 实际 hypothesis：
5690| 
5691| > ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)
5692| 
5693| 另一证据明确指出被删行是拆股：
5694| 
5695| > the split factor is unknown.
5696| 
5697| **预期：** §6.3、§6.5、§7.4、计划 §0。可靠日期排除本组现金候选，可靠拆股类型排除现金身份。本组金额完整性与联合比较完整性必须分别描述。
5698| 
5699| **根因：**
5700| 
5701| - D:656、665、736 判断整个区间是否有删行。
5702| - D:871 恰在没有本组现金候选时追加本日金额未知句。
5703| - E:282 判断 `droppedActionRefs`，其中 D:538 同时合并现金删行与拆股删行。
5704| 
5705| **修复建议：** 将本组金额不完整、区间其他事件不完整、拆股因子未知分别传递给证据层。仅对可能追加本组对应金额的删行使用 usable-only 补充措辞。
5706| 
5707| ---
5708| 
5709| ## H-04 · P1 · 拆股异日 unknown 变体仍存在存在性误述及范围过宽
5710| 
5711| **位置：** S:835–865、883–897、930–949；E:127–132。
5712| 
5713| **场景 A：** `a1`，R6 原始输入。
5714| 
5715| ```csv
5716| ,2026-03-09,stock_split,,-2,1
5717| ```
5718| 
5719| 目标事件为 03-10。
5720| 
5721| **实际：** `SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN.observed` 为：
5722| 
5723| > split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2)
5724| 
5725| 同一 evidence 的 explanation 又称：
5726| 
5727| > which excludes them as records for the event date 2026-03-10
5728| 
5729| hypothesis 也明确：
5730| 
5731| > they cannot be split records for this date
5732| 
5733| 可靠日期已排除事件日候选，尚不能判定的是 symbol 归属。无条件的存在性不可判定标签超出了这个事实。
5734| 
5735| 此外，S:862 表述：
5736| 
5737| > falls in the judged window
5738| 
5739| 而同 finding 的 S:1015 对相同行使用：
5740| 
5741| > may fall in the judged window (attribution unknown)
5742| 
5743| 前者可以证明时间范围，无法证明属于该 symbol 的审计窗口。应明确区分日历日期落入范围与 symbol 归属。
5744| 
5745| **场景 B：** `leg`。
5746| 
5747| ```csv
5748| X,2026-03-09,stock_split,,-2,1
5749| ,2026-03-06,stock_split,,-2,1
5750| ```
5751| 
5752| hypothesis 称：
5753| 
5754| > the only dropped candidate rows are reliably dated 2026-03-06
5755| 
5756| 另一条 OFF_DATE_DROPPED_SPLIT 却明确列出 03-09 的拆股记录。
5757| 
5758| **预期：** §6.2、§6.5、§7.4、K-02/L-01。所有字段均限定未知对象，可靠异日集合分别披露；仅当确实覆盖全部所称候选集合时使用 `only`。
5759| 
5760| **修复建议：** 为 `unknownOffDateOnly` 提供独立的 observed 文本，明确事件日已排除、仅异日 symbol 归属未知。使用 `off-date rows with unresolved attribution` 限定集合。
5761| 
5762| ---
5763| 
5764| ## H-05 · P1 · 被删行动行被误述为导致价格及成交量中位数输入不完整
5765| 
5766| **位置：** S:247–259、341–344、394–402、748–749、773–782、1009–1016。
5767| 
5768| **场景：** `drop`、`evtype`、`a1`、`rec`。
5769| 
5770| 价格文件十条有效日线，前后各五行，无价格删行。行动文件仅加入：
5771| 
5772| ```csv
5773| X,2026-03-10,stock_split,,-2,1
5774| ```
5775| 
5776| **实际：**
5777| 
5778| > INVALID_SPLIT_RATIO at actions:a:2
5779| 
5780| > 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
5781| 
5782| 而两个中位数计算实际分别使用完整价格窗口的 `pre`、`post`。被删的是行动文件中的比例记录。
5783| 
5784| 对于 `a1`，代码甚至在仅能证明 `may fall` 时继续确定地推断中位数采用了不完整输入。
5785| 
5786| **预期：** §6.2、§6.5、§7.4。行动记录缺失可使事件解释、比例或窗口判断不完整，但必须有价格行缺失的依据，才能断言中位数样本缺失。
5787| 
5788| **修复建议：** 按 `entry.role` 和覆盖确定性生成不同解释。行动行只说明事件输入及窗口解释受限，价格删行再单独描述统计样本影响。
5789| 
5790| ---
5791| 
5792| ## H-06 · P1 · 可靠 ROC 删行使现金与资本利得可证事实被错误宣称未知
5793| 
5794| **位置：** D:430–439、465–473、480–485、916–922。
5795| 
5796| **场景：** `rocd`。
5797| 
5798| ```csv
5799| X,2026-03-10,cash_dividend,2,,
5800| X,2026-03-10,capital_gain_distribution,3,,
5801| X,2026-03-10,return_of_capital,-1,,
5802| ```
5803| 
5804| **预期：** §6.3、§6.5、§7.4、逐字段可靠性契约。第三行类型已可靠确认为资本返还，其金额未知不影响现金股息 2 和资本利得 3 的身份及金额。整体检查仍可保守为 I。
5805| 
5806| **实际：**
5807| 
5808| > cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)
5809| 
5810| missingEvidence 又声明：
5811| 
5812| > Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.
5813| 
5814| 唯一缺失的是 ROC 金额，没有证据支持现金及资本利得总额均未知。
5815| 
5816| **根因：** `isReliableCash` 包含全部现金类行动，后续将任一类缺失统一用于普通股息减资本利得的可证性判断。
5817| 
5818| **修复建议：** 将整体分配完整性、现金股息完整性、资本利得完整性、ROC 完整性分别建模。整体状态保持保守，同时保留能被可靠类型证明的事实。
5819| 
5820| ---
5821| 
5822| ## H-07 · P2 · certain 分支的可能现金句缺少逐子集身份
5823| 
5824| **位置：** D:404–405、583–591、620–627、640–657。
5825| 
5826| **场景：** `certainmix`、`all`。
5827| 
5828| ```csv
5829| X,2026-03-10,cash_dividend,-1,,
5830| X,2026-03-10,mistyped,2,,
5831| X,2026-03-xx,cash_dividend,-1,,
5832| X,2026-03-xx,mistyped,2,,
5833| ```
5834| 
5835| **预期：** §6.3、§7.4、L-02。不同已知类型及归属子集应能从正文直接对应到具体行。
5836| 
5837| **实际：**
5838| 
5839| > Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10
5840| 
5841| 这里没有披露 a:4。而相邻的未知类型句明确列出了：
5842| 
5843| > Additional dropped row(s) with unknown type (actions:a:3, actions:a:5)
5844| 
5845| D:587 在非 certain 分支已经调用 `droppedIdentities(attributionUnknownCash)`，D:585 的 certain 分支遗漏了这一限定。
5846| 
5847| 完整 `rowRefs` 和 `DROPPED_ACTION` 仍可用于反向核实，未实际把未知类型错误赋予现金行，因此按 P2 处理。
5848| 
5849| **修复建议：** 两个分支统一使用子集身份，并将可靠当日未知类型与日期未知类型的已知信息分别披露。
5850| 
5851| ---
5852| 
5853| ## H-08 · P3 · 同一他日多条记录使用单数句式
5854| 
5855| **位置：** D:593–618、629–637。
5856| 
5857| **场景：** `dup`。
5858| 
5859| ```csv
5860| X,2026-03-10,cash_dividend,-1,,
5861| X,2026-03-11,cash_dividend,-1,,
5862| X,2026-03-11,cash_dividend,-1,,
5863| ```
5864| 
5865| **实际：**
5866| 
5867| > A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven to belong to another ex-date ...
5868| 
5869| 两个引用均在，没有发生计数截断。单数主语与两条记录不匹配。
5870| 
5871| **预期：** §7.4。记录数量和引用的表达保持一致。
5872| 
5873| **修复建议：** 根据 `rows.length` 选择单复数，或统一使用 `record(s)` 配合不依赖单复数的句式。
5874| 
5875| ---
5876| 
5877| # 5. 已查无发现项
5878| 
5879| 以下路径本轮已实际核对，建议下一轮保留回归，不必重新作为主要探索面。
5880| 
5881| | 已查路径 | 结果 |
5882| |---|---|
5883| | fix6 两提交既有测试断言 | 零改写 |
5884| | repro-r6 两文件 | 100% 逐字迁移 |
5885| | AA-01..AA-08 精确多重集合 | 全部匹配 |
5886| | K-01 末列引号、早引号、超列、吞行 | 无退化 |
5887| | CSV 计数优先级注释 | 与实现一致 |
5888| | J-01 他日 certain 现金误归属原始触发 | 已消除 |
5889| | J-02 双未知金额伪零原始触发 | 已消除 |
5890| | J-03 正值组误挂负值证据 | 已消除 |
5891| | J-03 缺现金金额直接证明语义矛盾 | 已消除 |
5892| | J-05 未知类型整体覆盖已知现金原始触发 | 已消除 |
5893| | 双负值组本组 RowRef、自述及日期 note | 正确 |
5894| | 真实零普通金额的非负判断 | 正确 |
5895| | ORDINARY_ONLY 不生成 INCLUDES 专属矛盾 | 正确 |
5896| | 合法空行动文件与未提供文件区分 | 正确 |
5897| | 不可用行动文件拒绝码及 limitations | 正确 |
5898| | 异日可靠日期、类型未知、symbol 可靠的 absent | 正确 |
5899| | 当日候选与异日 unknown 主引用隔离 | 正确 |
5900| | 两条异日证据通道的 RowRef 隔离 | 正确 |
5901| | hypothesis usable-only 原始缺失金额场景 | 正确 |
5902| | ROC 可用集限定原始场景 | 正确 |
5903| | `provenNegativeDates` 主结论状态等价性 | 正确 |
5904| | finding 排序、ID、manifest、固定键序 | 正确 |
5905| | 53 组双跑序列化 | 字节一致 |
5906| | 性能门禁限额、min-of-3、manifest 行数 | 未退化 |
5907| 
5908| ---
5909| 
5910| # 6. 总评及修复优先级
5911| 
5912| | 严重度 | 数量 | 编号 |
5913| |---|---:|---|
5914| | P0 | **0** | 无 |
5915| | P1 | **6** | H-01、H-02、H-03、H-04、H-05、H-06 |
5916| | P2 | **1** | H-07 |
5917| | P3 | **1** | H-08 |
5918| 
5919| ## 建议 fix-7 分组
5920| 
5921| ### 第一组：分配公式的可证性
5922| 
5923| 优先修复 H-01、H-02、H-06。
5924| 
5925| 把以下条件分别传递给公式生成及证据生成：
5926| 
5927| - 本组金额是否完整；
5928| - 参与相减的金额是否同币种可比；
5929| - 金额与价格是否可比；
5930| - 字段语义是否允许理论计算；
5931| - 各类行动的金额完整性是否影响当前公式。
5932| 
5933| 补齐联合区间与单日区间的币种冲突、双负值、可靠 ROC 被删对照。
5934| 
5935| ### 第二组：删行影响范围与存在性
5936| 
5937| 修复 H-03、H-04、H-05。
5938| 
5939| 分别表达本组金额、联合区间、拆股因子、价格统计样本和异日 symbol 归属受到的影响。对 `observed`、`explanation`、hypothesis、missingEvidence 同时执行断言，避免只修复其中一个输出字段。
5940| 
5941| ### 第三组：可追溯性及呈现
5942| 
5943| 修复 H-07、H-08。逐子集列出行身份，处理同日多行的数量表达。
5944| 
5945| 建议复跑时额外保存实际性能 attempts，并补充包含大量行动组及删行的独立性能样本。现有 250k intraday 门禁继续保留。
5946| 
5947| ---
5948| 
5949| **最终裁定：NO-GO。**
5950| 
5951| fix-6 的结论方向保持保守，断言改写为零的声明成立，429 项回归全部通过。但仍存在六项 P1，涉及跨币种确定性推导、无效理论乘数、删行作用域、拆股存在性及统计样本完整性的错误自述。
5952| 
5953| 按本轮冻结条件，需待 **P0=0 且 P1=0** 后再进入 T014。
````

## evidence/review/astra_output_round8.txt (part 1/4)
SHA-256: 341cfa154ac1b3e21cc70e8d588c7e1605a3f461ef311a17c3d3cebcfdfe01eb
Bytes: 319768
Lines: 4700
Part: 1/4, lines 1-843

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r8
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26e4d-24e5-73c3-b76e-7630a88fc048
0011| --------
0012| user
0013| # P048 ActionAudit — T013 Round 8 定向复审请求
0014| 
0015| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0016| 
0017| ## 背景
0018| 
0019| - 被审 commit：`2b3cb6d`（分支 p048-r8；fix-7 两 commit 已合并：`eca485c` fix7-1 公式可证性、`5184b0f` fix7-2 影响范围收窄）。审查轮次收敛：R1 P0×7 → R5（P0=0/P1×3，残余收敛为证据证明精度）→ R6（新发现 J-01–J-05，P0=0、P1×4）→ R7（7 条裁定 FIXED 4 / PARTIALLY_FIXED 3：J-04、K-02、K-03；新发现 H-01–H-08 全 CONFIRMED，P0=0、P1×6、P2×1、P3×1）→ fix-7 已修复 H-01–H-08，断言改写为零（既有 429 项单测原样通过，repro-r7 16 项原样转绿并迁入 tests/unit/，另新增 17 项 fix7 回归，合计 462 项）。
0020| - 必读：`05_code_review/REVIEW_REPORT_R7.md`（R7 裁定、H-01–H-08 明细与期望、§7 修复优先级）、`05_code_review/FIX7_REPORT.md`（fix-7 逐条修复说明、回归迁移映射、断言改写为零的声明、5 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-7 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R7 报告各 H 项期望与 `05_code_review/astra_final_round7.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round7.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
0021| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理。对齐可证性契约（K-01，R5 已完整成立，本轮只需回归抽查不退化）：归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前；不满足时该字段及之后字段归属不可靠；被吞行全不可靠。
0022| - fix-7 通则（本轮审查主线）：**公式可证性与影响范围按最小作用域**——①公式层：币种冲突阻止一切跨币种算术、被否定理论不得以有效事件呈现、未知按分量传播不整组未知；②范围层：不完整限定按组别自身完整性触发、样本完整性只由相关行类型决定、存在性措辞只断言真正未决的维度。fix-7 具体机制（请以代码为准逐项核对，不要把 FIX7_REPORT 自述当证据）：① 逐类别完整性——四类（cash_dividend / capital_gain_distribution / return_of_capital / unknown_cash_distribution）分别建模，被删行可追加类别 C 当且仅当日期作用域与类型作用域同时成立，类别完整 = 无可追加被删行且该类可用行无缺金额；DistributionCheck 新增 cashCapGainDroppedUnknown / rocDroppedUnknown / amountsDroppedUnknown / ordinaryComputable；② 币种门禁——逐组 subtractionComparable（现金+资本利得可用行已定义币种 ≤1 种），provenNegativeDates = INCLUDES ∧ 现金+资本利得完整 ∧ 可相减 ∧ 推导为负，币种冲突时 interpretations 整体置空（distributionAmount 可选）、ordinaryAmount 占位 0 且呈现改述 not computable (conflicting currencies)；③ INTERVAL_JOINT 逐组三重门禁——provenNegative 组、现金+资本利得不完整组、不可相减组呈现 D=unknown, multiplier=unknown，内部可比但区间币种冲突时保留数值 D、乘数 unknown，真实零组保留 D=0，解释句仅在联合比较实际可算时使用 multiplied together and compared once，否则改述组合方式并逐项点名原因；④ 一致性不可验证句按现金+资本利得完整性触发、逐类点名未知总额；⑤ 限定收窄——ACTION_RECORD usable-only 以本组 amountsDroppedUnknown 触发、RETURN_OF_CAPITAL 以 rocDroppedUnknown、假设文本以 cashCapGainDroppedUnknown，missingEvidence 删除 any cash distribution amount beyond the usable records 子句，DROPPED_ACTION 改述为区间级断言；⑥ 异日 unknown 变体——RECORD_EXISTENCE_UNKNOWN observed 按 unknownOffDateOnly 分支，only 集合限定改为实际集合（dropped row(s) with unresolved symbol attribution，日期名单只列 offDateSymbolUnknownRows），symbol 不可靠行窗口措辞改述日历事实；⑦ 中位数样本——droppedWindowEvidence 统一两处 SPLIT.DROPPED_ROWS，按 entry.role 拆分，certain 落窗价格删行才断言 window medians were computed from incomplete input，may-fall 价格行改述 may rest on incomplete input，行动删行只陈述 corporate-action 输入不完整；⑧ certain 分支 attributionUnknown 句补 droppedIdentities，他日句式按行数单复数。
0023| - 证据证明精度总原则：**任何证据陈述不得超出输入可证明的事实**——窗口覆盖只证明「窗口输入不完整」，不证明「当日有记录」；类型可靠只证明类型，不证明归属；确定性分组的正文必须能对应到具体 RowRef；计数截断必须披露或不存在；未提供的文件不能证明「记录不存在」。结论方向保守（SUSPECTED/INDETERMINATE 不误升）不豁免证据陈述过强。公式值（派生金额、乘数、合计）与身份断言、组别归属、存在性措辞同等受约束：公式的每个输入分量必须可证，任一分量未知或不可比时公式结果不得以确定数值呈现；未知只传播到真正依赖该分量的派生值，可证分量照常呈现。
0024| 
0025| ## 任务 1：逐条裁定（11 条）
0026| 
0027| 对 H-01–H-08 与 R7 的 3 条 PARTIALLY_FIXED（J-04、K-02、K-03）逐条给出：
0028| 
0029| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0030| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX7_REPORT 的自述）；
0031| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0032| 
0033| 裁定口径（沿用 R5/R6/R7）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 G 项；同一公式可证性 / 影响范围 / 证据证明精度契约仍有直接反例的判 PARTIALLY_FIXED。H 条与 J/K 条同根对应（H-04↔J-04/K-02、H-05↔K-02、H-01/H-02/H-03/H-06↔K-03）：请对每条分别裁定——H 条按其具体触发场景判定，J/K 条按其契约全域判定（契约在本轮新构造场景下是否仍有反例）。
0034| 
0035| 特别注意 FIX7_REPORT §4「断言改写为零」声明与 §5 的 5 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致、公式可证性）：① H-01 interpretations 整体置空（强于仅门禁乘数）——判断置空后消费方（MULTIPLIER_MATCH、累计链、假设文本、DROPPED_ACTION 等）是否全部按 undefined 安全处理，是否存在把 undefined 当 0 继续计算或呈现的路径，原始分类金额照常数值呈现是否与币种冲突措辞自洽（同币种内呈现 vs 跨币种合计）；② H-04 异日变体断言事件日存在性已证伪（observed/假设文本称 no split record for the event date，档位仍 unknown）——判断该断言在「可靠日期已证明全部被删行非事件日候选、可用文件无事件日记录」下是否真可证，是否存在可用文件含事件日记录但被删/不可用、或日期可靠性边缘（ragged、对齐不可证）使证伪不成立却仍断言的路径，档位与结论上限是否仍保守；③ DROPPED_ACTION 改区间级断言——判断区间级措辞是否在单日区间、联合区间、完整组 finding 内均不暗示本组金额未知，触发条件与结论降级是否不变；④ e2e 证据噪声未入提交；⑤ Codex 沙箱 oracle EPERM（环境问题，协调员本机六命令全绿）。另核查 §4：用 git diff 独立比对 fix7 两 commit（eca485c、5184b0f）是否真的未改写任何既有断言（tests/unit 下既有文件除迁移外无断言变更，fix7-regressions 的 expect 行零删除），repro-r7 迁移 16 项是否为逐字迁移（与 R7 证据文件逐字节一致）。若偏离或声明不实引入了新的证据过强、公式不可证呈现或错误结论方向，计入新发现。
0036| 
0037| ## 任务 2：公式可证性矩阵（本轮重点）
0038| 
0039| 系统构造场景，检查每类公式证据的可证性约束是否完整继承主计算的全部约束维度。每个场景写明：输入构造（关键行）、按规格/契约的预期呈现（数值 / unknown / 不呈现 + 措辞）、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误陈述原文与被违反的约束）。至少覆盖以下七组，每组至少一例、关键组须含正反例：
0040| 
0041| 1. **币种冲突：负值矛盾 / 乘数 / D 合计 / interpretations 全部不得跨币种呈现**（H-01 深化）：① R7 触发原样（USD 现金 2 + EUR 资本利得 3 + 联合区间 USD 现金 4）——不生成 FIELD_SEMANTICS_CONTRADICTION、不呈现 derivedOrdinary=-1、INTERVAL_JOINT 无数值乘数、interpretations 无跨币种 D 合计、原始分类金额保留且币种标注在位；② 单日（非联合）币种冲突——ACTION_RECORD observed、假设文本、资本利得 verdict 证据、累计乘数链均不得呈现跨币种派生值；③ 同组同币种、跨组异币种的联合区间——组内可相减时 D 数值保留是否合法、区间乘数是否仍 unknown、解释句是否逐项点名币种冲突；④ 币种缺失/未声明（空币种）与已定义币种并存——subtractionComparable 的 ≤1 种已定义币种口径是否把「未声明」误当「同币种可比」，构造空币种行 + EUR 行使相减不可证的反例或证明其可证；⑤ 币种冲突 × 金额不完整并存——两重不可证原因是否分别点名、不互相掩盖；⑥ 同币种负值对照（真实矛盾）——矛盾证据照常生成、数值自述正确，证明门禁未过度抑制。
0042| 2. **被否定理论（FIELD_SEMANTICS_CONTRADICTION）在 INTERVAL_JOINT 与逐组证据中不得以有效事件呈现**（H-02 深化）：① R7 触发原样（03-10 现金 2、03-11 资本利得 3，联合区间）——矛盾组 D=unknown, multiplier=unknown，解释句不称其乘数 multiplied together and compared once，原因点名理论被否定并点名 ex-date；② 真实零组（现金=资本利得）——D=0 保留为已证事实，与被否定组的 unknown 可辨；③ 双组均被否定 / 一组被否定一组完整正值——逐组呈现各归其组，联合比较不可算说明在位；④ 被否定组在单日区间（无 INTERVAL_JOINT）——逐组证据（ACTION_RECORD、假设文本、MULTIPLIER_MATCH）是否同样不以有效乘数呈现，ordinaryAmount 占位 0 是否在任何呈现路径漏出为确定值；⑤ 被否定 × 币种冲突 / 金额不完整叠加——三重门禁的点名是否完整、不重复不遗漏；⑥ ORDINARY_ONLY 语义下同类输入——不生成 INCLUDES 专属矛盾、不误触发 theoryBroken 门禁。
0043| 3. **ROC / 现金 / 资本利得分量未知按分量传播、可证分量照常呈现**（H-06 深化）：① R7 触发原样（现金 2 + 资本利得 3 + 可靠 ROC 行被删）——矛盾证据照常生成、一致性不可验证句不出现、ROC 金额未知单独陈述；② 仅现金类别不完整（现金行被删、资本利得完整）——一致性句只点名现金总额未知，资本利得可证事实保留，不虚构资本利得未知；③ 仅资本利得类别不完整——对称核对；④ 类型不可靠被删行（可为任一类别）——四类均受影响是否正确、点名是否完整；⑤ 可用行缺金额（非被删行）——删行归因不误加、缺金额措辞保留、类别完整性判定正确；⑥ ROC 未知 × 联合区间——INTERVAL_JOINT 中 ROC 不完整组 D 数值保留是否合法（D 只依赖现金+资本利得）、乘数与解释是否自洽；⑦ unknown_cash_distribution 类别——该类别的完整性与呈现是否独立建模、不串扰现金/资本利得结论。
0044| 4. **逐类别完整性：某类别不完整不波及其他类别的限定措辞**（H-03/H-06 交叉）：① 本组现金不完整、ROC 完整——RETURN_OF_CAPITAL 限定不出现、ACTION_RECORD 限定出现；② 本组 ROC 不完整、现金完整——反之；③ 区间他组不完整、本组完整（R7 H-03 场景 A 联合完整组）——本组 finding 无 usable-only 限定、无本组金额未知句，区间级未知另行陈述且不暗示本组；④ 拆股删行（可靠拆股类型）——假设文本无金额限定、missingEvidence 无本组金额未知（R7 H-03 场景 B）；⑤ 日期作用域边缘：被删行日期可靠且为他日 / 日期不可靠 / symbol 不可靠但日期可靠——类别可追加判定是否逐情形正确（他日 certain 不波及本组、日期不可靠保守波及）；⑥ 类型作用域边缘：可靠类型恰为 C / 类型不可靠 / 类型可靠但为他类——可追加判定是否正确。
0045| 5. **影响范围：中位数样本完整性只由价格删行决定、usable-only 限定只由本组完整性触发、存在性措辞只断言真正未决的维度**（H-03/H-04/H-05 深化）：① 中位数——价格十条日线完整 + 行动行被删（R7 H-05 触发）：无 medians incomplete 断言，行动输入不完整单独陈述；certain 落窗价格删行对照：原句保留；may-fall 价格行（symbol/日期归属不明）：may rest on incomplete input 措辞、不确定断言；价格删行落在窗口外：不触发中位数断言；两处 SPLIT.DROPPED_ROWS（有记录检查与假设检查）措辞一致；② usable-only——本组完整而区间他处有删行时三处限定（ACTION_RECORD、RETURN_OF_CAPITAL、假设文本）均不出现；本组不完整时限定出现且引用本组被删行；③ 存在性——异日 unknown 变体（R7 H-04 触发 A/B）：observed 断言事件日无记录 + 仅 symbol 归属未决，hypothesis/explanation/missingEvidence 集合限定为 unresolved symbol attribution、日期名单只列 symbol 不可靠行、引用行同步收窄；异日变体 × 可靠 symbol 异日行并存（fix7 回归声称覆盖）：两条异日通道分开引用、不重复不遗漏；当日候选并存时回落标准 unknown 档且异日行单列；symbol 不可靠行窗口措辞为日历事实（has a date inside the judged window range）、双可靠行确定措辞保留；④ 行身份与单复数（H-07/H-08）：certain 分支 attributionUnknown 句带 droppedIdentities、他日多记录复数成句（主语/动词/record(s) 对应）、大小写连接约定保持。
0046| 6. **同 finding 内证据互斥扫描**（沿用 R7 方法，跨上述各组逐 finding 核对）：missingEvidence 声称「无法确定 X」时 supportingEvidence/counterEvidence 不得同时断言 X 的确定值或确定归属；missingEvidence 声称币种冲突阻止比较时不得同现跨币种数值派生；INTERVAL_JOINT 的 D/乘数呈现与同 finding 的 amounts unknown / 理论被否定 / 币种冲突措辞一致；DROPPED_ACTION 区间级断言与本组完整性措辞不互斥；limitations 句与 finding 级证据不得一处称文件不可用、另一处按可用文件陈述。至少构造两例交叉场景：① 币种冲突组 × INTERVAL_JOINT × FIELD_SEMANTICS_CONTRADICTION 三者同 finding；② ROC 不完整组 × 矛盾证据 × 一致性句；③ 完整组（联合区间）× DROPPED_ACTION × missingEvidence。
0047| 7. **结论状态与证据强度的保守性**：全轮场景汇总核对——证据只支持 INDETERMINATE 时不得 CONSISTENT/CONFIRMED（分配侧）、证据只支持 SUSPECTED 上限时不得 CONFIRMED（拆股无记录侧）；所有降级只降不升；fix-7 新增呈现（D=unknown、not computable 改述、逐类点名句、异日变体证伪句、may rest 措辞）是否在任何场景下被用于支撑更强的结论；H-06 恢复可证矛盾证据后结论状态是否仍保守（INDETERMINATE 不误升）；逐类别完整性四类 OR 与原 droppedAmountsUnknown 逐输入等价性——请构造或追踪验证是否存在类别判定使整体 amountsComplete 与 fix-7 前不一致的输入（如类型可靠但日期作用域边缘、可用行缺金额的类别归属）。
0048| 
0049| ## 任务 3：回归抽查
0050| 
0051| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
0052| 2. repro-r7 迁移集 16 项（`tests/unit/repro-r7-astra.test.ts` 10 项 + `tests/unit/repro-r7-coordinator.test.ts` 6 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX7_REPORT §4 判断「断言改写为零」是否属实（git diff 核对迁移逐字性与既有断言未动）；`tests/unit/fix7-regressions.test.ts` 17 项是否断言规格属性（单组跨币种无矛盾/无数值普通金额、真实零组 D=0、仅 ROC 删行联合 D 数值+负值可证、同币种负值对照、ROC 限定同日变体、may-fall 价格行中位数措辞、他日复数不确定行、异日变体含可靠 symbol 行并存等）。
0053| 3. 对齐可证性（K-01）不退化抽查：末列引号正向（前缀采用、只降本 symbol）、早引号不误采用、计数超限全不可靠各一例，确认 fix-7 未触及对齐判定路径（以 git diff 核对 csv.ts 是否未动）。
0054| 4. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在；fix-7 新增呈现（逐类点名句、D=unknown 逐项点名原因、异日变体日期名单、单复数成句）是否引入非确定性（如 Set 迭代序、类别遍历顺序、行号列表顺序、币种集合顺序）。
0055| 5. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽；fix-7 的逐类别完整性与币种门禁对 250k intraday 与超大文件路径的性能影响是否在门禁覆盖内（逐组逐类别判定是否为常数级、是否存在被删行×组别的二次扫描）。
0056| 
0057| ## 输出格式
0058| 
0059| 1. **逐条裁定表**：11 条（H-01–H-08、J-04、K-02、K-03），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0060| 2. **公式可证性矩阵表**：按任务 2 七组逐场景：场景描述 / 预期呈现 / 实际路径与陈述原文 / 判定。币种冲突四呈现面、被否定理论联合呈现、ROC 分量传播、逐类别限定隔离、中位数样本三情形（行动删行/certain 价格删行/may-fall 价格行）、异日变体双触发须单独成行。
0061| 3. **回归抽查**：AA-01..AA-08、repro-r7 迁移 16 项运行结果、K-01 不退化、确定性序列化、性能门禁证明力，各给出结论（正确 / 有问题），有问题者转入新发现编号。
0062| 4. **新发现**：G-01、G-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据陈述超出输入可证明事实、或公式呈现跨越不可证分量、或同 finding 内证据互相矛盾、或证明力缺口、或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0063| 5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0064| 6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0065| 
0066| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX7_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
0067| 
0068| codex
0069| 我会先核对提交、规格摘录和测试迁移，再运行本地回归与补充场景。报告会区分实际运行结果、静态推导和无法独立核实的声明。
0070| exec
0071| /bin/bash -lc 'git log -4 --oneline; ls; git diff --stat eca485c''^ 5184b0f; cat package.json | head -45; cd 05_code_review; for f in REVIEW_REPORT_R7.md FIX7_REPORT.md astra_final_round7.md ../00_control/BUILD_LOG.md; do grep -n '"'"'^## '"' "'$f | tail -15; done' in /home/hatch/workspace/p048-establishment-r8
0072|  succeeded in 251ms:
0073| 2b3cb6d P048 control: T013 fix-7 merged (462 unit + 18 e2e, zero assertion rewrites), R8 next
0074| 103bdb1 Merge P048 P048-T013 fix7-2: minimal-scope qualifiers, off-date existen
0075| 5782ab6 Merge P048 P048-T013 fix7-1: formula provability — per-category compl
0076| 5184b0f P048-T013 fix7-2: minimal-scope qualifiers, off-date existence wording, median-sample scope, identities and plurals (H-03/H-04/H-05/H-07/H-08) + repro-r7 migration
0077| 00_control
0078| 05_code_review
0079| LICENSE
0080| README.md
0081| THIRD_PARTY_NOTICES.md
0082| docs
0083| evidence
0084| index.html
0085| node_modules
0086| oracle
0087| package-lock.json
0088| package.json
0089| playwright.config.ts
0090| scripts
0091| src
0092| tests
0093| tsconfig.json
0094| vite.config.ts
0095| vitest.config.ts
0096|  05_code_review/FIX7_PROGRESS.md                    |   5 +
0097|  05_code_review/FIX7_REPORT.md                      |  68 ++++++
0098|  evidence/review/fix7_1_codex_prompt.md             |  35 +++
0099|  evidence/review/fix7_2_codex_prompt.md             |  33 +++
0100|  evidence/review/vitest.repro-r7.config.ts          |   4 -
0101|  evidence/test_logs/FIX7-1-gates.txt                | 131 ++++++++++
0102|  evidence/test_logs/FIX7-2-gates.txt                |  25 ++
0103|  src/core/distribution-audit.ts                     | 214 +++++++++++-----
0104|  src/core/evidence.ts                               |  18 +-
0105|  src/core/split-audit.ts                            | 104 ++++----
0106|  tests/unit/fix7-regressions.test.ts                | 270 +++++++++++++++++++++
0107|  .../review => tests/unit}/repro-r7-astra.test.ts   |   0
0108|  .../unit}/repro-r7-coordinator.test.ts             |   0
0109|  13 files changed, 786 insertions(+), 121 deletions(-)
0110| {
0111|   "name": "actionaudit",
0112|   "version": "0.1.0",
0113|   "private": true,
0114|   "type": "module",
0115|   "scripts": {
0116|     "dev": "vite",
0117|     "build": "vite build",
0118|     "preview": "vite preview --port 4173",
0119|     "typecheck": "tsc --noEmit",
0120|     "test": "vitest run",
0121|     "test:e2e": "playwright test",
0122|     "verify:fixtures": "node scripts/verify-fixtures.mjs"
0123|   },
0124|   "dependencies": {
0125|     "decimal.js": "^10.6.0",
0126|     "react": "^19.3.1",
0127|     "react-dom": "^19.3.1"
0128|   },
0129|   "devDependencies": {
0130|     "@playwright/test": "^1.66.0",
0131|     "@types/node": "^24.19.5",
0132|     "@types/react": "^19.3.3",
0133|     "@types/react-dom": "^19.3.0",
0134|     "@vitejs/plugin-react": "^5.2.0",
0135|     "typescript": "^5.9.3",
0136|     "vite": "^7.3.8",
0137|     "vitest": "^5.1.2"
0138|   }
0139| }
0140| 3:## 1. 元信息
0141| 21:## 2. 总评：不可进入发布冻结（NO-GO）
0142| 42:## 3. 逐条裁定核实（7 条）
0143| 58:## 4. 同 finding 内证据互斥扫描汇总
0144| 66:## 5. 新发现明细
0145| 150:## 6. 已查无发现项（避免误报）
0146| 160:## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0147| 168:## 8. 证据索引
0148| 5:## 1. 分组提交
0149| 14:## 2. 逐条修复说明
0150| 32:## 3. 回归测试位置与迁移映射
0151| 44:## 4. 断言改写与理由
0152| 48:## 5. 与裁定的偏离与实现细化
0153| 56:## 6. 最终门禁
0154| 1099:## 2.6 结论方向与保守性
0155| 1124:## 3.1 AA-01 至 AA-08
0156| 1141:## 3.2 全量及迁移回归
0157| 1196:## 3.3 K-01 对齐不退化
0158| 1220:## 3.4 确定性序列化
0159| 1238:## 3.5 性能门禁证明力
0160| 1291:## H-01 · P1 · 币种冲突仍生成确定性负值矛盾和理论乘数
0161| 1326:## H-02 · P1 · 已被否定的 INCLUDES 理论仍在联合项中作为有效零乘数事件呈现
0162| 1361:## H-03 · P1 · 异日或确定拆股删行被描述为可能追加本组现金金额
0163| 1411:## H-04 · P1 · 拆股异日 unknown 变体仍存在存在性误述及范围过宽
0164| 1466:## H-05 · P1 · 被删行动行被误述为导致价格及成交量中位数输入不完整
0165| 1494:## H-06 · P1 · 可靠 ROC 删行使现金与资本利得可证事实被错误宣称未知
0166| 1524:## H-07 · P2 · certain 分支的可能现金句缺少逐子集身份
0167| 1555:## H-08 · P3 · 同一他日多条记录使用单数句式
0168| 1621:## 建议 fix-7 分组
0169| 39:## 2026-12-13 T012 施工与合并
0170| 44:## 2026-12-13 T013 独立审查与协调员裁定
0171| 62:## 2026-12-13 T013 修复完成与合并
0172| 69:## 2026-12-13 T013 复审 round 2 与 fix-2 裁定
0173| 82:## 2026-12-13 T013 fix-2 完成与合并
0174| 88:## 2026-12-13 T013 round 3 与 fix-3 裁定
0175| 101:## 2026-12-13 T013 fix-3 完成与合并
0176| 107:## 2026-12-13 T013 round 4 与 fix-4 裁定
0177| 116:## 2026-12-13 T013 fix-4 完成与合并
0178| 122:## 2026-12-13 T013 round 5 与 fix-5 裁定
0179| 133:## 2026-12-13 T013 fix-5 完成与合并
0180| 139:## 2026-12-13 T013 round 6 复审 NO-GO 与 fix-6 裁定
0181| 146:## 2026-12-13 T013 fix-6 完成与合并
0182| 152:## 2026-12-13 T013 round 7 复审 NO-GO 与 fix-7 裁定
0183| 159:## 2026-12-13 T013 fix-7 完成与合并
0184| 
0185| exec
0186| /bin/bash -lc 'node -v; npm test -- --no-cache > /tmp/r8log 2>&1; tail /tmp/r8log' in /home/hatch/workspace/p048-establishment-r8
0187| exec
0188| /bin/bash -lc 'for c in eca485c 5184b0f; do git diff $c''^ $c --numstat -- tests src evidence/review/repro*; done; for f in tests/unit/repro-r7*; do git show eca485c''^:evidence/review/${f##*/}|cmp - "$f" && echo identical; done
0189| cd 05_code_review; sed -n '"'152,"'$p'"' ../00_control/BUILD_LOG.md; sed -n '44,55p' FIX7_REPORT.md; grep -E '期望|J-04.*PART|K-0[23].*PART|"'^[1-3]'"\\. ' REVIEW_REPORT_R7.md; grep -nE '§(6|7|11|12|0)|未声明' astra_final_round7.md | head -26" in /home/hatch/workspace/p048-establishment-r8
0190|  succeeded in 432ms:
0191| 120	42	src/core/distribution-audit.ts
0192| 1	1	src/core/evidence.ts
0193| 158	0	tests/unit/fix7-regressions.test.ts
0194| 31	21	src/core/distribution-audit.ts
0195| 7	9	src/core/evidence.ts
0196| 60	44	src/core/split-audit.ts
0197| 116	4	tests/unit/fix7-regressions.test.ts
0198| 281	0	tests/unit/repro-r7-astra.test.ts
0199| 206	0	tests/unit/repro-r7-coordinator.test.ts
0200| identical
0201| identical
0202| ## 2026-12-13 T013 round 7 复审 NO-GO 与 fix-7 裁定
0203| 
0204| - R7（commit bc609b4，gpt-6.3-astra，单次调用 exit 0）：7 条裁定 FIXED 4（J-01/J-02/J-03/J-05）/ PARTIAL 3（J-04→H-04、K-02→H-04/H-05、K-03→H-01/H-02/H-03/H-06）；新发现 H-01–H-08 全部 CONFIRMED：**P0=0、P1×6、P2×1、P3×1**。NO-GO。基线门禁全绿（429 unit；e2e 首跑 perf 负载尖峰 8204ms 超限、空闲重跑通过并披露）。FIX6 断言改写为零经协调员 git 核实属实。
0205| - H-01 币种冲突仍跨币种相减证明负值矛盾并输出数值乘数，与同 finding「币种阻止比较」互斥；H-02 已被否定的 INCLUDES 理论在 INTERVAL_JOINT 中以 D=0/multiplier=1 有效事件呈现；H-03 完整组被描述为可能不完整（usable-only 限定以区间级删行触发，含拆股删行变体）；H-04 异日 unknown 变体 observed 断言存在性不可判定、hypothesis `only` 范围过宽；H-05 被删行动行被误述为中位数样本不完整；H-06 可靠 ROC 删行抹去现金/资本利得可证事实（虚构总额未知 + 抑制可证矛盾）；H-07 certain 分支可能现金句缺行身份；H-08 他日多记录单数句式。
0206| - **协调员裁定（fix-7 通则）：公式可证性与影响范围按最小作用域**——① 公式层：币种冲突阻止一切跨币种算术（负值矛盾与乘数不得呈现数值）；被否定理论不得以有效事件呈现（INCLUDES 被 FIELD_SEMANTICS_CONTRADICTION 否定时，INTERVAL_JOINT 不得含其 D=0 事件）；ROC 删行只使其自身金额未知，不得抹去现金/资本利得的可证事实与可证矛盾（未知按分量传播，不整组未知）。② 范围层：usable-only/不完整限定按组别自身完整性触发（不以区间级删行波及完整组）；被删行动行只影响行动证据、不影响中位数样本完整性（样本完整性只由价格删行决定）；异日 unknown 变体 observed 不得断言存在性不可判定（日期已证实异日，存在性问题只剩 symbol 归属）、`only` 范围按实际集合限定。③ 逐行身份与单复数按集合实际成句（H-07/H-08）。
0207| - fix-7 后 Astra round 8 复审（H 条逐条 + 公式可证性矩阵 + 影响范围抽查）；P0/P1=0 → T014。严重度收敛轨迹：R1 P0×7 → R5–R7 P0=0，P1 残余均为证据措辞/范围精度类，结论保守性未破。
0208| 
0209| ## 2026-12-13 T013 fix-7 完成与合并
0210| 
0211| - fix-7 两 commit：`eca485c`（H-01/H-02/H-06 公式可证性：逐类别完整性、币种门禁、被否定理论联合证据）、`5184b0f`（H-03/H-04/H-05/H-07/H-08 范围收窄、异日存在性措辞、中位数样本范围、行身份与单复数、repro 迁移 + FIX7_REPORT）。repro-r7 基线 12 failed/4 passed → 16/16 全绿（逐字节迁移）；**断言改写为零**（429 既有原样通过）；新增 fix7-regressions 17 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 462/462（45 files），e2e 18/18。逐 commit 合并（merge 5782ab6、103bdb1），树一致。
0212| - 偏离 5 项（FIX7_REPORT §5）协调员接受：H-01 币种冲突时 interpretations 整体置空（强于仅门禁乘数）；H-04 异日变体断言事件日存在性已证伪（档位仍 unknown、结论上限不变）；H-03 同族 DROPPED_ACTION 改区间级断言；e2e 噪声未入提交；Codex 沙箱 oracle EPERM 为其环境问题（本机六命令全绿，无变通入仓）。规格原文与 AA fixture 期望未动，结论状态全程不变。
0213| - 下一步：Astra round 8 定向复审（H-01–H-08 + J-04/K-02/K-03 逐条裁定、公式可证性矩阵、影响范围抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0214| ## 4. 断言改写与理由
0215| 
0216| **无断言改写。** 两组修复后既有 429 项单测全部原样通过，repro-r7 16 项原样转绿。fix7-regressions 在 fix7-2 中仅做测试辅助函数泛化（runWorker 参数化，expect 行零删除）。一致性句措辞由「because dropped rows leave the cash and capital-gain totals unknown」改为逐类点名句式——既有断言只要求含「cannot be verified」，强度不变。
0217| 
0218| ## 5. 与裁定的偏离与实现细化
0219| 
0220| 1. **H-01 interpretations 整体置空**：币种冲突时 interpretations 不再产出 `distributionAmount`（改可选字段），强于「仅门禁乘数呈现」——跨币种 D 合计本身即不可证明的派生值，与裁定「币种冲突阻止一切跨币种算术」一致；消费方（MULTIPLIER_MATCH、累计链）均已按 undefined 处理。
0221| 2. **H-04 异日变体断言事件日无记录**：假设文本与 observed 改述「no split record for the event date」——可靠日期已证明全部被删行非事件日候选、可用文件无事件日记录，事件日存在性实际已证伪，未决的仅 symbol 归属；recordExistence 档位仍为 unknown（窗口输入完整性未决，结论上限不变），与裁定「存在性措辞只断言真正未决的维度」一致。
0222| 3. **DROPPED_ACTION 区间级改述**：H-03 同族复核中将「total distribution amount is unknown」明确限定为观察区间级断言，避免完整组 finding 内暗示本组金额未知；触发条件（区间内有被删现金行）不变，结论降级不变。
0223| 4. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4/5/6 口径。
0224| 5. **Codex 沙箱 oracle EPERM**：Codex 两组均报告其沙箱内 Node 拉起 Python oracle 时 EPERM、改在沙箱外复跑通过；施工员本机亲自复跑全部六命令（见 §6），结果一致，无需 preload 类变通入仓。
0225| 
0226| 1. 同一 finding 声明「Conflicting currencies (EUR, USD) prevent comparing amounts with prices」，同时断言 `derivedOrdinary=-1`「records contradict the declared semantics」并输出数值乘数 0.98/0.96（H-01）——跨币种裸数值相减证明了不可证明的矛盾。
0227| 2. 已证明与 INCLUDES 声明矛盾的组在 INTERVAL_JOINT 中呈现 `D=0, multiplier=1` 并称其乘数「multiplied together and compared once」，而主计算已 theoryBroken、从未执行该比较（H-02）。
0228| 3. 联合证据证明 03-10 组 `D=2` 完整，同 finding 的 missingEvidence 却称「any cash distribution amount for 2026-03-10 beyond the usable records is unknown」，且已确认被删行属于另一 ex-date（H-03）——同 finding 内证据直接互斥。
0229| | J-04 | **PARTIALLY_FIXED** | 三处长句已排除当日候选（split-audit.ts:888-897、945-952、evidence.ts:127-132）；observed 仍断言存在性不可判定、hypothesis `only` 范围过宽（H-04），残余在原始 A1 输入上 |
0230| | J-05 | FIXED | 读码 unknownType 句带行身份（distribution-audit.ts:620-627）；原始混合类型触发消除；certain 分支 attributionUnknown 句缺身份（H-07）为相邻子集的追溯精度问题，按口径另计 H 项（协调员注：J-05 期望曾提 possibleCash 限定，H-07 不构成错误归属、引用可经 DROPPED_ACTION 反查，故 P2 而非 J-05 残余 P1） |
0231| | K-02 | **PARTIALLY_FIXED** | 六档典型路径全对（Astra §2.4）；异日 unknown 变体 observed/`only` 残余（H-04）、窗口不完整原因误述（H-05） |
0232| | K-03 | **PARTIALLY_FIXED** | 缺失金额不再证明原始矛盾；币种（H-01）、语义有效性（H-02）、本组/区间完整性分离（H-03）、金额类别粒度（H-06）四维仍有全域反例 |
0233| - **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 契约）：币种不可比时不得相减证明负值、不得输出确定乘数；保留原始分类金额与币种，派生值标不可计算。
0234| - **期望**（§6.3、§6.5、§7.4、K-03 契约）：矛盾组可呈现原始数值与负值推导，理论乘数标不可计算；真实零组仍保留 D=0。
0235| - **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 契约）：本组金额完整性、区间其他事件完整性、拆股因子未知分别陈述；仅对可能追加本组对应金额的删行使用 usable-only 限定。
0236| - **期望**（§6.2、§6.5、§7.4、K-02/L-01 契约）：unknownOffDateOnly 提供独立 observed 文本（事件日已排除、仅异日 symbol 归属未知）；`only` 仅在确实覆盖全部所称候选集合时使用；窗口归属措辞区分日历日期落入范围与 symbol 归属。
0237| - **期望**（§6.2、§6.5、§7.4）：按 entry.role 与覆盖确定性分别陈述——行动行只说明事件输入受限，价格删行再描述统计样本影响。
0238| - **期望**（§6.3、§6.5、§7.4、逐字段可靠性契约）：整体完整性、现金股息完整性、资本利得完整性、ROC 完整性分别建模；整体状态保持保守，可证事实保留。
0239| - **期望**（§6.3、§7.4、L-02 契约）：两分支统一使用子集身份。
0240| - **期望**（§7.4）：记录数量与引用表达一致。
0241| 1. **分配公式可证性维度补齐（H-01、H-02、H-06，P1）**：把本组金额完整性、相减同币种可比性、金额与价格可比性、语义有效性、金额类别完整性分别传递给公式生成与证据生成；provenNegativeDates 增加币种条件并改用现金+资本利得类别完整性；INTERVAL_JOINT 增加币种与语义有效性条件。补联合/单日币种冲突、双负值、可靠 ROC 被删交叉回归。
0242| 2. **删行影响范围与存在性收窄（H-03、H-04、H-05，P1）**：本组金额、联合区间、拆股因子、价格统计样本、异日 symbol 归属分别表达；usable-only 限定改用本组完整性触发；unknownOffDateOnly 独立 observed 与集合限定；SPLIT.DROPPED_ROWS 按角色拆分。回归须同时断言 observed、explanation、hypothesis、missingEvidence 四个输出字段。
0243| 3. **追溯性及呈现（H-07、H-08，P2/P3）**：certain 分支补子集身份；他日句式按行数单复数。
0244| 458:**预期：** PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0。币种不可比时，不得使用不同币种的裸数值相减证明普通金额为负，也不得输出无共同计价基础的确定乘数。
0245| 489:**预期：** §6.3、§6.5、§7.4。已经证明与字段声明矛盾的组不能继续呈现为可供理论比较的正常事件。
0246| 551:**预期：** §6.3、§6.5、§7.4、计划 §0。可靠日期排除本组现金候选，可靠拆股类型排除现金身份。本组金额完整性与联合比较完整性必须分别描述。
0247| 612:**预期：** §6.2、§6.5、§7.4、K-02/L-01。所有字段均限定未知对象，可靠异日集合分别披露；仅当确实覆盖全部所称候选集合时使用 `only`。
0248| 640:**预期：** §6.2、§6.5、§7.4。行动记录缺失可使事件解释、比例或窗口判断不完整，但必须有价格行缺失的依据，才能断言中位数样本缺失。
0249| 658:**预期：** §6.3、§6.5、§7.4、逐字段可靠性契约。第三行类型已可靠确认为资本返还，其金额未知不影响现金股息 2 和资本利得 3 的身份及金额。整体检查仍可保守为 I。
0250| 689:**预期：** §6.3、§7.4、L-02。不同已知类型及归属子集应能从正文直接对应到具体行。
0251| 725:**预期：** §7.4。记录数量和引用的表达保持一致。
0252| 1306:**预期：** PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0。币种不可比时，不得使用不同币种的裸数值相减证明普通金额为负，也不得输出无共同计价基础的确定乘数。
0253| 1337:**预期：** §6.3、§6.5、§7.4。已经证明与字段声明矛盾的组不能继续呈现为可供理论比较的正常事件。
0254| 1399:**预期：** §6.3、§6.5、§7.4、计划 §0。可靠日期排除本组现金候选，可靠拆股类型排除现金身份。本组金额完整性与联合比较完整性必须分别描述。
0255| 1460:**预期：** §6.2、§6.5、§7.4、K-02/L-01。所有字段均限定未知对象，可靠异日集合分别披露；仅当确实覆盖全部所称候选集合时使用 `only`。
0256| 1488:**预期：** §6.2、§6.5、§7.4。行动记录缺失可使事件解释、比例或窗口判断不完整，但必须有价格行缺失的依据，才能断言中位数样本缺失。
0257| 1506:**预期：** §6.3、§6.5、§7.4、逐字段可靠性契约。第三行类型已可靠确认为资本返还，其金额未知不影响现金股息 2 和资本利得 3 的身份及金额。整体检查仍可保守为 I。
0258| 1537:**预期：** §6.3、§7.4、L-02。不同已知类型及归属子集应能从正文直接对应到具体行。
0259| 1573:**预期：** §7.4。记录数量和引用的表达保持一致。
0260| 
0261| exec
0262| /bin/bash -lc "tail /tmp/r8log; cd src/core; grep -nE 'currency|Currency|Amount|Complete|Unknown|interpreta|multiplier|theoryBroken|status|dropped|negative' distribution-audit.ts; grep -nE 'offDate|OffDate|droppedWindowEvidence|medians|recordExistence|otherDate|judged window' split-audit.ts evidence.ts" in /home/hatch/workspace/p048-establishment-r8
0263|  succeeded in 287ms:
0264| 
0265| > actionaudit@0.1.0 test
0266| > vitest run --no-cache
0267| 
0268| 
0269|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r8
0270| 
0271|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 416ms
0272|    ❯ distribution downgrades and grouping (T007) (7)
0273|      × accumulates multipliers across ex-dates in line with the oracle 289ms
0274| 7:  affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
0275| 14:// distribution interpretation predicts m = 1 - D/P_prev. The adjustment scope
0276| 16:// multiplier counts the total distribution once. cash_dividend records
0277| 20:// negative result contradicts the declaration and stays INDETERMINATE);
0278| 23:// DOUBLE_COUNT = ordinary + 2 x capital gain). Unknown semantics never
0279| 34: * Multiplier matching tolerance (percent, relative). Distribution multipliers
0280| 36: * window heuristic would bless multipliers that are wrong by several percent
0281| 43:  /** Cash amount D counted under this interpretation, when currencies are comparable. */
0282| 44:  distributionAmount?: Decimal;
0283| 68:  /** Action rows dropped before the audit that bear on this check (R-05). */
0284| 69:  droppedActionRefs: RowRef[];
0285| 70:  /** Price rows dropped inside this check's observation interval (fix-2 N-15). */
0286| 71:  droppedPriceRefs: RowRef[];
0287| 74:   * (synthetic group: every candidate record was dropped, fix-4
0288| 78:  amountsUnknown: boolean;
0289| 79:  cashCapGainDroppedUnknown: boolean;
0290| 80:  rocDroppedUnknown: boolean;
0291| 81:  amountsDroppedUnknown: boolean;
0292| 84:  cashDividendAmount: Decimal;
0293| 86:  ordinaryAmount: Decimal;
0294| 87:  capitalGainAmount: Decimal;
0295| 88:  returnOfCapitalAmount: Decimal;
0296| 89:  unknownAmount: Decimal;
0297| 90:  hasUnknownDistribution: boolean;
0298| 91:  interpretations: DistributionInterpretation[];
0299| 148:      .map((action) => action.cashAmount ?? new Decimal(0)),
0300| 152:interface EventAmounts {
0301| 158:function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
0302| 176: * Builds the four interpretations for one observation interval. When
0303| 177: * several ex-dates share the interval (R-03), each interpretation's
0304| 178: * theoretical multiplier is the product of the per-event multipliers
0305| 179: * (1 - D_kind_i / P_prev); the single observed multiplier is compared
0306| 180: * once, jointly. distributionAmount reports the summed D across events.
0307| 183:  events: readonly EventAmounts[],
0308| 188:  const interpretations = INTERPRETATION_KINDS.map((kind) => {
0309| 189:    const interpretation: DistributionInterpretation = {
0310| 191:      distributionAmount: sumDecimals(events.map((event) => kindAmount(kind, event))),
0311| 195:    // leaves the theoretical multiplier undefined so the cumulative
0312| 201:        product = product.mul(new Decimal(1).minus(kindAmount(kind, event).div(prevClose)));
0313| 203:      interpretation.theoreticalMultiplier = product;
0314| 205:    if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
0315| 206:      interpretation.residual = absoluteResidual(mObserved, interpretation.theoreticalMultiplier);
0316| 208:    return interpretation;
0317| 211:  // Matching is pure tolerance: an interpretation whose relative residual is
0318| 213:  // interpretations may match at once when a capital gain is tiny; the
0319| 215:  // interpretation governs the verdict (TOTAL matching always wins).
0320| 216:  for (const interpretation of interpretations) {
0321| 217:    const { theoreticalMultiplier } = interpretation;
0322| 219:    interpretation.matches = withinRelativeTolerance(
0323| 223:  return interpretations;
0324| 233:function matchingKinds(interpretations: readonly DistributionInterpretation[]): string {
0325| 234:  const kinds = interpretations.filter((item) => item.matches).map((item) => item.kind);
0326| 246:  hasUnknownDistribution: boolean,
0327| 247:  returnOfCapitalAmount: Decimal,
0328| 248:  capitalGainAmount: Decimal,
0329| 249:  interpretations: readonly DistributionInterpretation[],
0330| 254:    interpretations.find((item) => item.kind === kind)!;
0331| 265:        + 'a negative derived ordinary amount. The records contradict the declared field '
0332| 274:        `Matching interpretations: ${matchingKinds(interpretations)}. `
0333| 275:        + 'The Adj Close semantics are undeclared, so no interpretation can be '
0334| 283:        `Matching interpretations under a total-return assumption: ${matchingKinds(interpretations)}. `
0335| 287:  if (hasUnknownDistribution) {
0336| 295:  if (returnOfCapitalAmount.gt(0)) {
0337| 307:        `Matching interpretations: ${matchingKinds(interpretations)}. `
0338| 309:        + 'interpretation cannot be selected as the verdict.',
0339| 313:  // expected multiplier always counts the total distribution once, whichever
0340| 323:          'The observed multiplier matches the total-distribution expectation, but the price '
0341| 341:          'The observed multiplier deviates from the total-distribution expectation, but the '
0342| 349:  if (byKind('ORDINARY_ONLY').matches && capitalGainAmount.gt(0)) {
0343| 368:function intervalCoverageText(dropped: readonly AffectingDroppedRow[]): string {
0344| 369:  return droppedCoverageText(
0345| 370:    dropped,
0346| 376:function droppedRowsByDate(rows: readonly AffectingDroppedRow[]): [string, AffectingDroppedRow[]][] {
0347| 387:function droppedIdentities(rows: readonly AffectingDroppedRow[]): string {
0348| 388:  return rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
0349| 395:  droppedAffecting: readonly AffectingDroppedRow[],
0350| 396:  droppedSplitsAffecting: readonly AffectingDroppedRow[],
0351| 397:  droppedPricesAffecting: readonly AffectingDroppedRow[],
0352| 401:  const dropped = droppedAffecting.map(({ entry }) => entry);
0353| 402:  const droppedSplits = droppedSplitsAffecting.map(({ entry }) => entry);
0354| 403:  const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
0355| 405:  // Fix-2 N-03: a synthetic group whose cash rows were all dropped has
0356| 406:  // no surviving action rows; its evidence cites the dropped rows
0357| 408:  const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0358| 409:  const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
0359| 414:  const cashDividendAmount = amountOf(actions, 'cash_dividend');
0360| 415:  const capitalGainAmount = amountOf(actions, 'capital_gain_distribution');
0361| 416:  const returnOfCapitalAmount = amountOf(actions, 'return_of_capital');
0362| 417:  const unknownAmount = amountOf(actions, 'unknown_cash_distribution');
0363| 418:  const hasUnknownDistribution = actions.some(
0364| 425:  // subtracting them (a negative result means the records contradict the
0365| 426:  // declaration). Under ORDINARY_ONLY (and UNKNOWN, where interpretations
0366| 438:    const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
0367| 440:    const otherDateProvenCash = droppedAffecting.filter(({ entry }) =>
0368| 442:    const attributionUnknownCash = droppedAffecting.filter(({ entry, certain }) =>
0369| 444:    const unknownTypeThisDate = droppedAffecting.filter(({ entry }) =>
0370| 446:    const unknownTypeOtherDate = droppedAffecting.filter(({ entry }) =>
0371| 448:    const unknownTypeUnattributed = droppedAffecting.filter(({ entry }) =>
0372| 451:      certainCashDropped, otherDateProvenCash, attributionUnknownCash,
0373| 464:    const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
0374| 467:      const droppedUnknown = possibleDropped.some(({ entry: row }) =>
0375| 469:      const complete = !droppedUnknown && !entry.actions.some((action) =>
0376| 470:        action.actionType === actionType && action.cashAmount === undefined);
0377| 471:      return { droppedUnknown, complete };
0378| 477:    const cashCapGainComplete = cashCoverage.complete && capGainCoverage.complete;
0379| 478:    const cashCapGainDroppedUnknown = cashCoverage.droppedUnknown || capGainCoverage.droppedUnknown;
0380| 481:      if (action.currency !== undefined
0381| 483:        subtractionCurrencies.add(action.currency);
0382| 489:      cashComplete: cashCoverage.complete,
0383| 490:      capGainComplete: capGainCoverage.complete,
0384| 491:      cashCapGainComplete,
0385| 492:      rocComplete: rocCoverage.complete,
0386| 493:      cashDroppedUnknown: cashCoverage.droppedUnknown,
0387| 494:      capGainDroppedUnknown: capGainCoverage.droppedUnknown,
0388| 495:      cashCapGainDroppedUnknown,
0389| 496:      rocDroppedUnknown: rocCoverage.droppedUnknown,
0390| 497:      amountsDroppedUnknown: cashCapGainDroppedUnknown || rocCoverage.droppedUnknown || unknownCoverage.droppedUnknown,
0391| 498:      amountsComplete: cashCapGainComplete && rocCoverage.complete && unknownCoverage.complete,
0392| 506:    ? clusterEvents.filter((event) => event.cashCapGainComplete && event.subtractionComparable && event.ordinary.lt(0))
0393| 511:  const ordinaryAmount = currentEvent.ordinary;
0394| 513:  const clusterHasUnknown = clusterActions.some(
0395| 518:  const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
0396| 519:    || dropped.length > 0;
0397| 522:  for (const action of clusterActions) if (action.currency !== undefined) currencies.add(action.currency);
0398| 523:  if (prevRow?.currency !== undefined) currencies.add(prevRow.currency);
0399| 524:  if (exRow?.currency !== undefined) currencies.add(exRow.currency);
0400| 525:  const currencyConflict = currencies.size > 1;
0401| 564:  const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
0402| 565:  const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
0403| 566:  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
0404| 568:  // Fix-2 N-13: a split record dropped inside the interval leaves the
0405| 569:  // split factor unknown, so the observed multiplier cannot be stripped
0406| 571:  const splitFactorUnknown = droppedSplits.length > 0;
0407| 572:  if (splitFactorUnknown) mDistribution = undefined;
0408| 574:  // An incomplete group's amounts already make missingAmount true for
0409| 575:  // the whole interval, even when its usable records suggest a negative.
0410| 576:  const theoryBroken = missingAmount || currencyConflict || provenNegativeDates.length > 0;
0411| 577:  const computable = mDistribution !== undefined && !currencyConflict && !missingAmount && !splitFactorUnknown;
0412| 578:  const interpretations: DistributionInterpretation[] = currencyConflict
0413| 580:    : buildInterpretations(clusterEvents, prevClose, mDistribution, !theoryBroken);
0414| 582:    computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
0415| 583:    interpretations, config, provenNegativeDates,
0416| 586:  // Fix-2 N-15: dropped price rows inside the interval downgrade the
0417| 588:  const conclusion = droppedPrices.length > 0
0418| 601:    certainCashDropped, attributionUnknownCash, otherDateProvenCash,
0419| 604:  const amountsUnknown = actions.length === 0;
0420| 608:  const droppedMissingClauses: string[] = [];
0421| 610:    droppedMissingClauses.push(`the dropped cash amounts for ${exDate} are unknown`);
0422| 612:  if (attributionUnknownCash.length > 0) {
0423| 614:      ? `Additional dropped cash-type record(s) with attribution unknown (${droppedIdentities(attributionUnknownCash)}) `
0424| 617:      : `dropped cash-type record(s) with unreliable attribution exist (${droppedIdentities(attributionUnknownCash)}), `
0425| 619:    droppedMissingClauses.push(
0426| 624:  const droppedSubject = hasCertainCash ? 'Dropped' : 'dropped';
0427| 625:  for (const [date, rows] of droppedRowsByDate(otherDateProvenCash)) {
0428| 631:        `${single ? `${article} dropped cash record` : `${droppedSubject} cash records`} `
0429| 632:        + `dated ${date} (${droppedIdentities(certainRows)}) `
0430| 636:      droppedMissingClauses.push(
0431| 638:          ? `the dropped cash record dated ${date} belongs to another ex-date of the interval and its amount is unknown`
0432| 639:          : `the dropped cash records dated ${date} belong to another ex-date of the interval and their amounts are unknown`,
0433| 645:        `${single ? `${article} dropped cash-type record` : `${droppedSubject} cash-type records`} `
0434| 646:        + `reliably dated ${date} (${droppedIdentities(uncertainRows)}) `
0435| 650:      droppedMissingClauses.push(
0436| 652:          ? `whether the dropped cash-type record reliably dated ${date} belongs to this symbol is unknown, `
0437| 654:          : `the dropped cash-type records reliably dated ${date} are not records for ${exDate}, `
0438| 660:    const identities = droppedIdentities(droppedAffecting.filter((row) => unknownTypeCandidates.has(row)));
0439| 662:      (hasCertainCash ? 'Additional dropped row(s) with unknown type' : 'the dropped row(s) with unknown type')
0440| 665:    droppedMissingClauses.push(
0441| 669:  for (const [date, rows] of droppedRowsByDate(unknownTypeOtherDate)) {
0442| 673:      `${single ? `${article} dropped row` : `${droppedSubject} rows`} `
0443| 674:      + `reliably dated ${date} (${droppedIdentities(rows)}) ${typeAndDate} for ${exDate}`,
0444| 676:    droppedMissingClauses.push(
0445| 677:      `the dropped ${single ? 'row' : 'rows'} reliably dated ${date} ${typeAndDate} for ${exDate}`,
0446| 681:  // certain dropped cash or a dropped row of unknown type at this date.
0447| 683:    ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
0448| 684:      + 'the references cite the dropped records, whose amounts are unknown.'
0449| 691:    observed: amountsUnknown
0450| 693:      : `cashDividend=${decimalToString(cashDividendAmount)}, `
0451| 694:        + `ordinary=${ordinaryComputable ? decimalToString(ordinaryAmount) : 'not computable (conflicting currencies)'}, `
0452| 695:        + `capitalGain=${decimalToString(capitalGainAmount)}, `
0453| 696:        + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
0454| 697:        + `unknown=${decimalToString(unknownAmount)}`
0455| 698:        + (currentEvent.amountsDroppedUnknown ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
0456| 700:    explanation: amountsUnknown
0457| 710:        + (currentEvent.amountsDroppedUnknown
0458| 711:          ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
0459| 734:        + (!theoryBroken ? ', which is compared with the distribution multipliers.' : '.'),
0460| 739:      if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
0461| 740:        return `${event.exDate}: D=unknown, multiplier=unknown`;
0462| 742:      const total = kindAmount('TOTAL', event);
0463| 743:      const multiplier = currencyConflict ? 'unknown' : decimalToString(new Decimal(1).minus(total.div(prevClose)));
0464| 744:      return `${event.exDate}: D=${decimalToString(total)}, multiplier=${multiplier}`;
0465| 746:    const unknownEventAmounts = clusterEvents.some((event) => !event.cashCapGainComplete);
0466| 747:    // theoryBroken covers missing amounts (including categories outside D),
0467| 748:    // currency conflicts (including within an ex-date), and negated theories.
0468| 749:    const jointComparable = !theoryBroken && mDistribution !== undefined;
0469| 751:      unknownEventAmounts
0470| 755:    if (!unknownEventAmounts && missingAmount) {
0471| 756:      jointLimitations.push(clusterEvents.some((event) => !event.amountsComplete)
0472| 760:    if (currencyConflict) {
0473| 771:      jointLimitations.push('The observed distribution multiplier is unavailable.');
0474| 776:      rowRefs: [...clusterActions.map(rowRef), ...priceRefs, ...droppedCashRefs],
0475| 780:          ? 'multipliers are multiplied together and compared once with the single observed '
0476| 781:            + 'multiplier; the interval is never counted twice.'
0477| 782:          : 'multipliers would be combined into a single product for one comparison. '
0478| 784:        + (clusterEvents.some((event) => event.cashCapGainDroppedUnknown)
0479| 785:          ? ' The references include dropped records that may add amounts.'
0480| 789:  for (const interpretation of interpretations) {
0481| 790:    if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined
0482| 791:      || interpretation.distributionAmount === undefined) continue;
0483| 795:      expected: decimalToString(interpretation.theoreticalMultiplier),
0484| 798:        `The observed multiplier matches the ${INTERPRETATION_LABELS[interpretation.kind]} `
0485| 800:          ? `interpretation (product of per-event 1 - D_i/P_prev multipliers; combined D = ${decimalToString(interpretation.distributionAmount)}).`
0486| 801:          : `interpretation (1 - D/P_prev with D = ${decimalToString(interpretation.distributionAmount)}).`),
0487| 804:  if (returnOfCapitalAmount.gt(0)) {
0488| 807:      observed: decimalToString(returnOfCapitalAmount),
0489| 811:        + 'ordinary dividend in any multiplier interpretation.'
0490| 812:        + (currentEvent.rocDroppedUnknown
0491| 813:          ? ' The amount sums only the usable records; dropped rows may add unknown amounts.'
0492| 823:        `cashDividend=${decimalToString(cashDividendAmount)}, `
0493| 824:        + `capitalGain=${decimalToString(capitalGainAmount)}, `
0494| 825:        + `derivedOrdinary=${decimalToString(ordinaryAmount)}`,
0495| 830:        + 'the ordinary amount negative, so the records contradict the declared semantics.',
0496| 833:  if (dropped.length > 0) {
0497| 836:      observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0498| 837:      rowRefs: droppedCashRefs,
0499| 839:        `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
0500| 840:        + 'and were dropped during parsing or validation, so the total distribution amount '
0501| 844:  if (droppedSplits.length > 0) {
0502| 847:      observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0503| 848:      rowRefs: droppedSplitRefs,
0504| 850:        `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
0505| 851:        + 'and were dropped during parsing or validation, so the split factor in the observed '
0506| 852:        + 'multiplier is unknown and cannot be stripped.',
0507| 855:  if (droppedPrices.length > 0) {
0508| 858:      observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0509| 859:      rowRefs: droppedPriceRefs,
0510| 861:        `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
0511| 862:        + 'and were dropped during parsing or validation, so the interval endpoints and '
0512| 866:  for (const interpretation of interpretations) {
0513| 867:    if (interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
0514| 872:      expected: decimalToString(interpretation.theoreticalMultiplier),
0515| 875:        `The observed multiplier does not match the ${INTERPRETATION_LABELS[interpretation.kind]} `
0516| 876:        + `interpretation (residual ${decimalToString(interpretation.residual ?? new Decimal(0))}).`,
0517| 884:        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
0518| 888:        ? 'The observed multiplier matches the double-count interpretation: the '
0519| 892:        : 'The observed multiplier matches the double-count interpretation: the '
0520| 902:        interpretations.find((item) => item.kind === 'TOTAL')!.theoreticalMultiplier!,
0521| 906:        ? 'The observed multiplier matches the ordinary-only interpretation even '
0522| 909:        : 'The observed multiplier matches the ordinary-only interpretation: the '
0523| 919:      explanation: 'The available multiplier comparisons yielded no counter-evidence.',
0524| 942:  if (clusterActions.some((action) => action.cashAmount === undefined)) {
0525| 945:  if (dropped.length > 0) {
0526| 947:      `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
0527| 948:      + `and were dropped before the audit (${dropped.map((entry) => entry.code).join(', ')}); `
0528| 949:      + `${droppedMissingClauses.join('; ')}.`,
0529| 952:  if (droppedSplits.length > 0) {
0530| 954:      `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
0531| 955:      + `and were dropped before the audit (${droppedSplits.map((entry) => entry.code).join(', ')}); `
0532| 959:  if (droppedPrices.length > 0) {
0533| 961:      `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
0534| 962:      + `and were dropped before the audit (${droppedPrices.map((entry) => entry.code).join(', ')}); `
0535| 966:  if (currencyConflict) {
0536| 989:  if (includesCapitalGains && !currentEvent.cashCapGainComplete) {
0537| 990:    const { cashComplete, capGainComplete, cashDroppedUnknown, capGainDroppedUnknown } = currentEvent;
0538| 991:    const bothUnknown = !cashComplete && !capGainComplete;
0539| 992:    const unknownTotals = bothUnknown ? 'the cash and capital-gain totals'
0540| 993:      : !cashComplete ? 'the cash total' : 'the capital-gain total';
0541| 994:    const droppedTotals = cashDroppedUnknown && capGainDroppedUnknown ? 'the cash and capital-gain totals'
0542| 995:      : cashDroppedUnknown ? 'the cash total' : 'the capital-gain total';
0543| 996:    const mixedCauses = bothUnknown && cashDroppedUnknown !== capGainDroppedUnknown;
0544| 998:      ? `. Dropped rows may add to ${droppedTotals}. The ${cashDroppedUnknown ? 'capital-gain' : 'cash'} total `
0545| 1000:      : currentEvent.cashCapGainDroppedUnknown
0546| 1001:        ? ` because dropped rows may add to ${droppedTotals}.`
0547| 1005:      + `since ${unknownTotals} ${bothUnknown ? 'are' : 'is'} unknown${cause}`,
0548| 1008:  if (hasUnknownDistribution) {
0549| 1029:    droppedActionRefs,
0550| 1030:    droppedPriceRefs,
0551| 1031:    amountsUnknown,
0552| 1032:    cashCapGainDroppedUnknown: currentEvent.cashCapGainDroppedUnknown,
0553| 1033:    rocDroppedUnknown: currentEvent.rocDroppedUnknown,
0554| 1034:    amountsDroppedUnknown: currentEvent.amountsDroppedUnknown,
0555| 1036:    cashDividendAmount,
0556| 1037:    ordinaryAmount,
0557| 1038:    capitalGainAmount,
0558| 1039:    returnOfCapitalAmount,
0559| 1040:    unknownAmount,
0560| 1041:    hasUnknownDistribution,
0561| 1042:    interpretations,
0562| 1064:  droppedActions: readonly DroppedRow[] = [],
0563| 1065:  droppedPrices: readonly DroppedRow[] = [],
0564| 1081:  // reliability contract: dropped action rows must reach every
0565| 1084:  // dropped action row (cash-typed, unrecognized type, or unreliable
0566| 1096:  const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
0567| 1097:  const splitDropped = droppedActions.filter(isReliableSplit);
0568| 1098:  const droppedByKey = new Map<string, DroppedRow[]>();
0569| 1104:      const list = droppedByKey.get(key) ?? [];
0570| 1106:      droppedByKey.set(key, list);
0571| 1122:  // multiplier, so they share the dropped-row facts of the whole
0572| 1123:  // interval: the cluster's cash-dropped set is the union over its
0573| 1137:      for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
0574| 1142:      if (droppedSymbolExcluded(entry, symbol)) continue;
0575| 1149:  // Fix-2 N-13: a dropped split record whose ex-date falls in
0576| 1155:      if (droppedSymbolExcluded(entry, symbol)) continue;
0577| 1164:  // Fix-2 N-15: a dropped price row dated within [prevDate, exRowDate]
0578| 1170:    for (const entry of droppedPrices) {
0579| 1171:      if (droppedSymbolExcluded(entry, symbol)) continue;
0580| 1231:    // by dropped price rows breaks the cumulative chains (theoretical
0581| 1233:    // interval's own multipliers still judge its conclusion (with the
0582| 1234:    // dropped-row downgrade), but no cumulative value may silently
0583| 1236:    const chainBroken = representative.droppedPriceRefs.length > 0;
0584| 1241:    for (const interpretation of representative.interpretations) {
0585| 1242:      const previous = state.started ? state.theoretical.get(interpretation.kind) : new Decimal(1);
0586| 1243:      const cumulative = !chainBroken && previous !== undefined && interpretation.theoreticalMultiplier !== undefined
0587| 1244:        ? previous.mul(interpretation.theoreticalMultiplier)
0588| 1246:      state.theoretical.set(interpretation.kind, cumulative);
0589| 1253:      for (const interpretation of check.interpretations) {
0590| 1254:        interpretation.cumulativeTheoreticalMultiplier = state.theoretical.get(interpretation.kind);
0591| split-audit.ts:74:  // from another split's segment never enter this event's medians, so two
0592| split-audit.ts:104:  /** Dropped rows falling inside the judged window (fix-2 N-13/N-14/N-15). */
0593| split-audit.ts:186: * whose judged window or interval lost input rows cannot stay CONSISTENT
0594| split-audit.ts:276:    'fall in the judged window',
0595| split-audit.ts:277:    'may fall in the judged window (attribution unknown)',
0596| split-audit.ts:281:function droppedWindowEvidence(
0597| split-audit.ts:296:        ? 'The dropped price input means the window medians were computed from incomplete input.'
0598| split-audit.ts:297:        : 'The dropped price input means the window medians may rest on incomplete input.'
0599| split-audit.ts:435:    const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, pre.length + post.length > 0);
0600| split-audit.ts:530:// Book §6.2: a split-like jump is scored from window medians, volume is only
0601| split-audit.ts:600:  recordExistence: 'usable' | 'dropped' | 'unavailable' | 'not-provided' | 'absent' | 'unknown';
0602| split-audit.ts:601:  unknownOffDateOnly?: boolean;
0603| split-audit.ts:602:  offDateUnknownDates?: string[];
0604| split-audit.ts:612:  /** Dropped rows falling inside the judged window (fix-2). */
0605| split-audit.ts:744:    recordExistence: 'usable',
0606| split-audit.ts:858:  const offDateSplitDropped = droppedActionRows.filter((row) =>
0607| split-audit.ts:861:  const isOffDate = ({ entry }: AffectingDroppedRow): boolean =>
0608| split-audit.ts:863:  const offDateUnknownRows = unknownActionRows.filter(isOffDate);
0609| split-audit.ts:864:  const eventDateUnknownRows = unknownActionRows.filter((row) => !isOffDate(row));
0610| split-audit.ts:865:  const offDateSymbolUnknownRows = offDateUnknownRows.filter(({ entry }) => !entry.reliableSymbol);
0611| split-audit.ts:866:  const recordExistence: SplitHypothesis['recordExistence'] =
0612| split-audit.ts:870:          : eventDateUnknownRows.length > 0 || offDateSymbolUnknownRows.length > 0 ? 'unknown'
0613| split-audit.ts:872:  const unknownOffDateOnly = recordExistence === 'unknown' && eventDateUnknownRows.length === 0;
0614| split-audit.ts:873:  const offDateUnknownDates = unknownOffDateOnly
0615| split-audit.ts:874:    ? [...new Set(offDateSymbolUnknownRows.map(({ entry }) => entry.exDate!))].sort()
0616| split-audit.ts:876:  const offDateUnknownDateText = offDateUnknownDates?.join(', ');
0617| split-audit.ts:879:  const unknownEvidenceRows = unknownOffDateOnly ? offDateSymbolUnknownRows : eventDateUnknownRows;
0618| split-audit.ts:884:  const offDateUnknownText = droppedEvidenceText(offDateUnknownRows);
0619| split-audit.ts:885:  const offDateUnknownSentences = offDateUnknownRows.map(({ entry }) => entry.reliableSymbol
0620| split-audit.ts:887:      + `and falls in the judged window; its reliable date excludes it as a record for the event date ${current.date}.`
0621| split-audit.ts:888:    : `A dropped record reliably dated ${entry.exDate} (${droppedRowIdentity(entry)}) has a date inside the judged window range; `
0622| split-audit.ts:891:  const offDateSplitRefs = offDateSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0623| split-audit.ts:892:  const offDateSplitText = droppedEvidenceText(offDateSplitDropped);
0624| split-audit.ts:893:  const offDateSplitSentences = offDateSplitDropped
0625| split-audit.ts:896:      + 'judged window; whether it relates to this jump is unknown.')
0626| split-audit.ts:899:  const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
0627| split-audit.ts:909:    : recordExistence === 'unknown'
0628| split-audit.ts:912:        observed: (unknownOffDateOnly
0629| split-audit.ts:916:        explanation: unknownOffDateOnly
0630| split-audit.ts:917:          ? `The dropped row(s) with unresolved symbol attribution are reliably dated ${offDateUnknownDateText}, `
0631| split-audit.ts:927:        observed: recordExistence === 'not-provided'
0632| split-audit.ts:933:        explanation: recordExistence === 'not-provided'
0633| split-audit.ts:947:  if (offDateSplitDropped.length > 0) {
0634| split-audit.ts:950:      observed: `dropped split record(s) dated inside the window but not at this date (${offDateSplitText})`,
0635| split-audit.ts:951:      rowRefs: offDateSplitRefs,
0636| split-audit.ts:953:        `${offDateSplitSentences} The record(s) are not dated ${current.date}, so they do `
0637| split-audit.ts:957:  if (offDateUnknownRows.length > 0) {
0638| split-audit.ts:961:        + `with unknown attribution (${offDateUnknownText})`,
0639| split-audit.ts:962:      rowRefs: offDateUnknownRows.map(({ entry }) => ({ file: entry.file, row: entry.row })),
0640| split-audit.ts:963:      explanation: offDateUnknownSentences,
0641| split-audit.ts:968:    recordExistence === 'dropped'
0642| split-audit.ts:971:      : recordExistence === 'unknown'
0643| split-audit.ts:972:        ? unknownOffDateOnly
0644| split-audit.ts:974:            + `${offDateUnknownDateText} and cannot be records for the event date. `
0645| split-audit.ts:979:        : recordExistence === 'not-provided'
0646| split-audit.ts:988:  if (offDateSplitDropped.length > 0) {
0647| split-audit.ts:989:    missingEvidence.push(`${offDateSplitSentences} ${splitRecordNeeded}`);
0648| split-audit.ts:991:  if (offDateUnknownRows.length > 0) {
0649| split-audit.ts:992:    if (recordExistence === 'absent') {
0650| split-audit.ts:993:      missingEvidence.push(`${offDateUnknownSentences} ${splitRecordNeeded}`);
0651| split-audit.ts:994:    } else if (recordExistence === 'unknown' && !unknownOffDateOnly) {
0652| split-audit.ts:995:      missingEvidence.push(offDateUnknownSentences);
0653| split-audit.ts:1036:    const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, true);
0654| split-audit.ts:1054:    recordExistence,
0655| split-audit.ts:1055:    ...(unknownOffDateOnly ? { unknownOffDateOnly, offDateUnknownDates } : {}),
0656| split-audit.ts:1078: * each other's medians (R-01).
0657| evidence.ts:122:  const recordNote = hypothesis.recordExistence === 'dropped'
0658| evidence.ts:124:    : hypothesis.recordExistence === 'unknown'
0659| evidence.ts:125:      ? hypothesis.unknownOffDateOnly
0660| evidence.ts:127:          + `are reliably dated ${hypothesis.offDateUnknownDates?.join(', ')}. `
0661| evidence.ts:131:      : hypothesis.recordExistence === 'not-provided'
0662| 
0663| exec
0664| /bin/bash -lc "tail -28 /tmp/r8log; head -68 tests/unit/fix7-regressions*; grep -nE ' (it|test)\\(' tests/unit/{fix7*,repro-r7*}; cd src/core; nl -ba distribution-audit.ts|sed -n '458,489p;578,581p;700,713p;750,772p;941,945p;1225,1245p'; nl -ba evidence.ts|sed -n '155,205p'; grep -in 'currency' *.ts |grep -v distribution; cd ../..; git diff 5184b0f"'^ 5184b0f -- tests/unit/fix*7*|grep '"'"'^-'"'" in /home/hatch/workspace/p048-establishment-r8
0665|  succeeded in 501ms:
0666| 
0667| > actionaudit@0.1.0 test
0668| > vitest run --no-cache
0669| 
0670| 
0671|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r8
0672| 
0673|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 416ms
0674|    ❯ distribution downgrades and grouping (T007) (7)
0675|      × accumulates multipliers across ex-dates in line with the oracle 289ms
0676|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 1095ms
0677|    ❯ split event checks against fixtures and oracle (T005) (13)
0678|      × matches oracle cumulative factors across multiple events 301ms
0679|      × accumulates split factors per symbol in line with the oracle (R-18) 218ms
0680|      × matches the oracle on a reverse split 387ms
0681| import { describe, expect, it } from 'vitest';
0682| import { DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditFinding } from '../../src/core/types';
0683| import { handleAuditRequest } from '../../src/worker/audit.worker';
0684| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0685| 
0686| const INCLUDES: AuditConfig = {
0687|   ...DEFAULT_AUDIT_CONFIG,
0688|   priceBasis: 'UNADJUSTED',
0689|   volumeBasis: 'UNADJUSTED',
0690|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0691|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0692| };
0693| 
0694| const DISTRIBUTION_PRICES = [
0695|   'X,2026-03-09,100,100,100,100,98,1,USD',
0696|   'X,2026-03-13,100,100,100,100,100,1,USD',
0697| ];
0698| const SPLIT_PRICES = [
0699|   'X,2026-03-05,100,100,100,100,100,1,USD',
0700|   'X,2026-03-06,100,100,100,100,100,1,USD',
0701|   'X,2026-03-09,100,100,100,100,100,1,USD',
0702|   'X,2026-03-10,50,50,50,50,50,2,USD',
0703|   'X,2026-03-11,50,50,50,50,50,2,USD',
0704|   'X,2026-03-12,50,50,50,50,50,2,USD',
0705| ];
0706| 
0707| async function runWorker(
0708|   requestId: string, actions: string[], prices = DISTRIBUTION_PRICES,
0709|   category: AuditFinding['category'] = 'DISTRIBUTION',
0710| ): Promise<AuditFinding[]> {
0711|   const encoder = new TextEncoder();
0712|   const request: WorkerRequest = {
0713|     type: 'AUDIT',
0714|     requestId,
0715|     config: INCLUDES,
0716|     files: [
0717|       {
0718|         role: 'prices',
0719|         fileName: 'prices.csv',
0720|         bytes: encoder.encode([
0721|           'symbol,date,open,high,low,close,adj_close,volume,currency',
0722|           ...prices,
0723|         ].join('\n')).buffer,
0724|       },
0725|       {
0726|         role: 'actions',
0727|         fileName: 'actions.csv',
0728|         bytes: encoder.encode([
0729|           'symbol,ex_date,action_type,cash_amount,split_num,split_den,currency',
0730|           ...actions,
0731|         ].join('\n')).buffer,
0732|       },
0733|     ],
0734|   };
0735|   const responses: WorkerResponse[] = [];
0736|   await handleAuditRequest(request, (response) => responses.push(response));
0737|   const result = responses.find((response) => response.type === 'RESULT');
0738|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0739|   return result.report.findings.filter((finding) => finding.category === category);
0740| }
0741| 
0742| describe('fix7-1 distribution evidence', () => {
0743|   it('withholds the derived ordinary amount and contradiction for a single mixed-currency group', async () => {
0744|     const [finding] = await runWorker('fix7-single-currency-conflict', [
0745|       'X,2026-03-10,cash_dividend,2,,,USD',
0746|       'X,2026-03-10,capital_gain_distribution,3,,,EUR',
0747|     ]);
0748|     expect(finding!.status).toBe('INDETERMINATE');
0749| tests/unit/fix7-regressions.test.ts:63:  it('withholds the derived ordinary amount and contradiction for a single mixed-currency group', async () => {
0750| tests/unit/fix7-regressions.test.ts:80:  it('retains D but withholds the multiplier for an internally comparable group in a currency conflict', async () => {
0751| tests/unit/fix7-regressions.test.ts:92:  it('retains a genuine zero and compares the single product for a complete joint interval', async () => {
0752| tests/unit/fix7-regressions.test.ts:106:  it('preserves complete D and proves negative ordinary on a separate date when only ROC rows drop', async () => {
0753| tests/unit/fix7-regressions.test.ts:126:  it('still proves a same-currency negative ordinary amount', async () => {
0754| tests/unit/fix7-regressions.test.ts:136:  it('reports every applicable joint blocker without suppressing an internally comparable contradiction', async () => {
0755| tests/unit/fix7-regressions.test.ts:196:  it('names the observation interval when a dropped record leaves a different ex-date incomplete', async () => {
0756| tests/unit/fix7-regressions.test.ts:246:  it('scopes off-date existence evidence to rows with unresolved symbol attribution', async () => {
0757| tests/unit/repro-r7-astra.test.ts:84:  it('cross-currency amounts do not prove a negative ordinary amount or numeric multipliers', async () => {
0758| tests/unit/repro-r7-astra.test.ts:110:  it('a proven-negative group is not presented as a valid multiplier-1 event', async () => {
0759| tests/unit/repro-r7-astra.test.ts:134:  it('a dropped split row does not make cash amounts possibly incomplete', async () => {
0760| tests/unit/repro-r7-astra.test.ts:155:  it('A1: observed scopes the unknown to symbol attribution, event date excluded', async () => {
0761| tests/unit/repro-r7-astra.test.ts:173:  it('B: hypothesis does not call one off-date set the only dropped candidates', async () => {
0762| tests/unit/repro-r7-astra.test.ts:192:  it('a dropped action row does not make price/volume medians incomplete', async () => {
0763| tests/unit/repro-r7-astra.test.ts:206:  it('control: a dropped price row in the window does support the median claim', async () => {
0764| tests/unit/repro-r7-astra.test.ts:222:  it('cash and capital-gain totals stay provable when only the ROC amount is missing', async () => {
0765| tests/unit/repro-r7-astra.test.ts:245:  it('H-07: certain-branch attribution-unknown clause names its rows', async () => {
0766| tests/unit/repro-r7-astra.test.ts:264:  it('H-08: two same-date other-date records are not described in the singular', async () => {
0767| tests/unit/repro-r7-coordinator.test.ts:65:  it('R7-C1 joint: complete 03-10 group is not described as possibly incomplete', async () => {
0768| tests/unit/repro-r7-coordinator.test.ts:95:  it('R7-C2 single group: symbol-unreliable other-date row does not make ex-date amount unknown', async () => {
0769| tests/unit/repro-r7-coordinator.test.ts:121:  it('R7-C5 return-of-capital note is scoped to rows that could add to this ex-date', async () => {
0770| tests/unit/repro-r7-coordinator.test.ts:142:  it('R7-C3 certain cash row dropped at split event date stays absent tier', async () => {
0771| tests/unit/repro-r7-coordinator.test.ts:173:  it('R7-C4 complete joint interval carries no dropped-row qualifiers', async () => {
0772| tests/unit/repro-r7-coordinator.test.ts:189:  it('R7-C6 incomplete group keeps its usable-only qualifier', async () => {
0773|    458	  // observation interval are judged jointly (R-03), so the conclusion
0774|    459	  // inputs come from the whole cluster, not this ex-date alone.
0775|    460	  const clusterActions = cluster.groups.flatMap((entry) => entry.actions);
0776|    461	  const clusterEvents = cluster.groups.map((entry) => {
0777|    462	    const cash = amountOf(entry.actions, 'cash_dividend');
0778|    463	    const capitalGain = amountOf(entry.actions, 'capital_gain_distribution');
0779|    464	    const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
0780|    465	      (certain && row.exDate === entry.exDate) || !(row.reliableDate && row.exDate !== entry.exDate));
0781|    466	    const category = (actionType: string) => {
0782|    467	      const droppedUnknown = possibleDropped.some(({ entry: row }) =>
0783|    468	        !row.reliableActionType || row.actionType === actionType);
0784|    469	      const complete = !droppedUnknown && !entry.actions.some((action) =>
0785|    470	        action.actionType === actionType && action.cashAmount === undefined);
0786|    471	      return { droppedUnknown, complete };
0787|    472	    };
0788|    473	    const cashCoverage = category('cash_dividend');
0789|    474	    const capGainCoverage = category('capital_gain_distribution');
0790|    475	    const rocCoverage = category('return_of_capital');
0791|    476	    const unknownCoverage = category('unknown_cash_distribution');
0792|    477	    const cashCapGainComplete = cashCoverage.complete && capGainCoverage.complete;
0793|    478	    const cashCapGainDroppedUnknown = cashCoverage.droppedUnknown || capGainCoverage.droppedUnknown;
0794|    479	    const subtractionCurrencies = new Set<string>();
0795|    480	    for (const action of entry.actions) {
0796|    481	      if (action.currency !== undefined
0797|    482	        && (action.actionType === 'cash_dividend' || action.actionType === 'capital_gain_distribution')) {
0798|    483	        subtractionCurrencies.add(action.currency);
0799|    484	      }
0800|    485	    }
0801|    486	    const subtractionComparable = subtractionCurrencies.size <= 1;
0802|    487	    return {
0803|    488	      exDate: entry.exDate,
0804|    489	      cashComplete: cashCoverage.complete,
0805|    578	  const interpretations: DistributionInterpretation[] = currencyConflict
0806|    579	    ? INTERPRETATION_KINDS.map((kind) => ({ kind, matches: false }))
0807|    580	    : buildInterpretations(clusterEvents, prevClose, mDistribution, !theoryBroken);
0808|    581	  const outcome = distributionConclusion(
0809|    700	    explanation: amountsUnknown
0810|    701	      ? syntheticExplanation
0811|    702	      : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`
0812|    703	        + (includesCapitalGains
0813|    704	          ? ' The cash_dividend records transcribe a Dividends field that already includes capital gains. '
0814|    705	            + (ordinaryComputable
0815|    706	              ? 'The ordinary amount is derived by subtracting the capital-gain total.'
0816|    707	              : 'The cash and capital-gain amounts are stated in conflicting currencies, '
0817|    708	                + 'so the ordinary amount cannot be derived by subtraction.')
0818|    709	          : '')
0819|    710	        + (currentEvent.amountsDroppedUnknown
0820|    711	          ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
0821|    712	          : ''),
0822|    713	  }];
0823|    750	    const jointLimitations = [
0824|    751	      unknownEventAmounts
0825|    752	        ? 'The joint comparison cannot be completed because the marked ex-date amounts are unknown.'
0826|    753	        : 'The joint comparison cannot be completed.',
0827|    754	    ];
0828|    755	    if (!unknownEventAmounts && missingAmount) {
0829|    756	      jointLimitations.push(clusterEvents.some((event) => !event.amountsComplete)
0830|    757	        ? 'Other distribution amounts are unknown.'
0831|    758	        : 'Dropped distribution records leave the interval incomplete.');
0832|    759	    }
0833|    760	    if (currencyConflict) {
0834|    761	      jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
0835|    762	    }
0836|    763	    if (provenNegativeDates.length > 0) {
0837|    764	      const dateLabel = provenNegativeDates.length === 1 ? 'ex-date' : 'ex-dates';
0838|    765	      jointLimitations.push(
0839|    766	        `The INCLUDES_CAPITAL_GAINS theory is negated for ${dateLabel} ${provenNegativeDates.join(', ')} `
0840|    767	        + 'because the records contradict the declared semantics.',
0841|    768	      );
0842|    769	    }
0843|    770	    if (mDistribution === undefined) {
````

