## evidence/review/astra_output_round3.txt (part 4/4)
SHA-256: 4f0b7b74d163aabb3f5503979e5e7195e46c9ae7338f810226da283ea1e40796
Bytes: 317419
Lines: 5695
Part: 4/4, lines 5079-5695

````text
5079| ```
5080| 
5081| 删除第 3 行、保留两条 X bar 的对照结果：
5082| 
5083| ```text
5084| SESSION X  CONFIRMED_INCONSISTENCY
5085| ```
5086| 
5087| 损坏的 Y 行导致 X 的真实冲突数据消失，X 获得错误一致结论。
5088| 
5089| **期望行为**
5090| 
5091| 依据 §6.4、§6.5、§7.4 和 N-11 裁定，后续可恢复记录应保留。无法无歧义恢复合法多行引用时，必须将未解析尾部可能涉及其他记录这一事实传播至相关检查。
5092| 
5093| 现有 RC:98 测试把未终止引号放在文件最后，没有覆盖后续有效数据。
5094| 
5095| **建议修复**
5096| 
5097| 保留合法多行引用语义。确认 EOF 未闭合之后，再采用明确的错误恢复策略；如果无法可靠恢复边界，至少将未解析尾部作为归属不明的输入缺失传播，禁止据此确认一致。
5098| 
5099| ---
5100| 
5101| ## M-03 — P0：被删日线未传播至 session，重复日线顺序决定 C 或 F
5102| 
5103| **位置**
5104| 
5105| - `src/core/validate.ts:71–77、89–98`
5106| - `src/worker/audit.worker.ts:196–203`
5107| - `src/core/audit.ts:138–151`
5108| - `src/core/session-audit.ts:423–433、455–476`
5109| 
5110| **根因**
5111| 
5112| W 已构造 `droppedPrices`，拆股和分配均收到它，但 session 调用为：
5113| 
5114| ```ts
5115| checkSessions(
5116|   input.prices,
5117|   input.intraday,
5118|   config,
5119|   input.droppedIntraday ?? [],
5120| )
5121| ```
5122| 
5123| 没有传递 droppedPrices。
5124| 
5125| **输入构造**
5126| 
5127| 同一 symbol、日期的两条合法日线彼此冲突：
5128| 
5129| ```csv
5130| symbol,date,open,high,low,close,adj_close,volume
5131| X,2026-03-10,50,50,50,50,50,2
5132| X,2026-03-10,70,70,70,70,50,2
5133| ```
5134| 
5135| intraday：
5136| 
5137| ```csv
5138| symbol,session_date,timestamp,session,open,high,low,close,volume
5139| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
5140| ```
5141| 
5142| 使用基础前后价格及行动，通过 Worker 运行两次，仅交换这两条日线的文件顺序。
5143| 
5144| | 文件顺序 | SPLIT | DISTRIBUTION | SESSION | VALIDATION |
5145| |---|---|---|---|---|
5146| | 50 在前，70 在后 | I | S | **C** | F，重复键 |
5147| | 70 在前，50 在后 | S | S | **F** | F，重复键 |
5148| 
5149| 两次 SESSION 均没有被删日线 RowRef 和 missingEvidence。
5150| 
5151| **期望行为**
5152| 
5153| 依据 §6.4 的日线对照要求、§6.5 的充分输入要求及本轮“可能影响的全部检查”原则，存在同日竞争日线时无法确定应使用哪一条作为可靠基准。
5154| 
5155| 建议两者统一为 INDETERMINATE，至少不得保留 C 或 F。
5156| 
5157| fix-2 原裁定列举价格传播时仅明确写出拆股和分配，这里属于此前未列出的跨检查遗漏。
5158| 
5159| **建议修复**
5160| 
5161| 为 `checkSessions` 增加被删日线上下文。按 symbol、date 归属，未知日期扩大至该 symbol 全部 session，未知 symbol 再保守扩大。证据中区分被删日线和被删 intraday。
5162| 
5163| ---
5164| 
5165| ## M-04 — P1：行动文件整体超限时，相关假设缺少行动输入不可用证据
5166| 
5167| **位置**
5168| 
5169| - `src/io/csv.ts:395–410`
5170| - `src/worker/audit.worker.ts:137–140、166–173、189–195`
5171| - `src/core/audit.ts:106–111、138–147`
5172| - `src/core/split-audit.ts:798–820`
5173| 
5174| **输入构造**
5175| 
5176| 保留基础 100→50 价格数据，行动文件为：
5177| 
5178| ```text
5179| 第 2 行      X,2026-03-10,stock_split,,2,1
5180| 其余 10000 行 X,2026-03-10,cash_dividend,2,,
5181| ```
5182| 
5183| 共 10001 条数据记录，超过 `src/core/types.ts:113` 的 10000 限制。
5184| 
5185| **本地 Worker 实测**
5186| 
5187| ```text
5188| manifest.actions.rowCount = 10001
5189| VALIDATION TOO_MANY_ROWS  INDETERMINATE
5190| SPLIT                     SUSPECTED_ANOMALY
5191| DISTRIBUTION              无结果
5192| ```
5193| 
5194| SPLIT 的 dropped 反证为空，missingEvidence 未指出行动文件超限而整体不可用。
5195| 
5196| CSV:408–410 在建立逐行 droppedRows 之前返回。随后核心以空行动数组生成无记录假设。
5197| 
5198| **期望行为**
5199| 
5200| 依据 §6.2、§6.5、§7.4，输入文件存在但整体无法审计时，应区分：
5201| 
5202| - 已完整审计，未找到对应行动。
5203| - 行动文件无法解析，因此无法判断是否存在记录。
5204| 
5205| 当前 validation 和全局 limitations 能提示错误，但单条假设的证据链不足。
5206| 
5207| **严重度说明**
5208| 
5209| 实测假设仍被限制在 SUSPECTED，没有观察到误确认，故列 P1。
5210| 
5211| **建议修复**
5212| 
5213| 增加文件级输入完整性状态。对超限、缺少必要列等整体拒绝场景，阻止相关审计运行，或向相关 findings 提供文件级缺失事实及可定位的文件引用。无需为超限文件创建大量虚构 droppedRows。
5214| 
5215| ---
5216| 
5217| ## M-05 — P2：现金行动缺 symbol 但日期可靠，错误影响区间外分配
5218| 
5219| **位置**
5220| 
5221| - `src/core/distribution-audit.ts:803–816、824–840`
5222| - 对照 `src/core/distribution-audit.ts:844–852`
5223| 
5224| **输入构造**
5225| 
5226| 基础价格数据，行动仅包含：
5227| 
5228| ```csv
5229| symbol,ex_date,action_type,cash_amount,split_num,split_den
5230| X,2026-03-10,cash_dividend,2,,
5231| ,2026-03-11,cash_dividend,2,,
5232| ```
5233| 
5234| 目标区间为 `(03-09,03-10]`。
5235| 
5236| **本地 Worker 实测**
5237| 
5238| | 输入 | 03-10 分配结果 |
5239| |---|---|
5240| | 只有第 2 行 | CONSISTENT |
5241| | 追加缺 symbol 的 03-11 行 | INDETERMINATE，引用 actions:3 |
5242| 
5243| 代码：
5244| 
5245| ```ts
5246| for (const entry of unattributable) {
5247|   if (entry.symbol === undefined || entry.symbol === symbol) add(entry);
5248| }
5249| ```
5250| 
5251| 即使 exDate 已可靠提取，日期约束也被丢弃。
5252| 
5253| **期望行为**
5254| 
5255| 依据 §6.3、§6.5 及本轮区间外边界要求，未知 symbol 应扩大可能的 symbol 集合，仍然可以使用可靠日期排除无关区间。
5256| 
5257| 03-11 的现金记录不会落入截至 03-10 的观察区间。
5258| 
5259| **严重度说明**
5260| 
5261| 属于过度保守，未产生错误确认或错误一致。
5262| 
5263| **建议修复**
5264| 
5265| 现金不可归属路径与 `clusterSplitDropped` 共用开闭区间过滤逻辑，分别判断 symbol 和日期的可靠性。
5266| 
5267| ---
5268| 
5269| ## M-06 — P2：不可归属的行动在证据中被描述为确定落在区间内
5270| 
5271| **位置**
5272| 
5273| - `src/core/distribution-audit.ts:575–594、680–692、844–852`
5274| - 对照 `src/core/distribution-audit.ts:693–700`
5275| 
5276| **输入构造**
5277| 
5278| ```csv
5279| X,xxx,stock_split,,x,1
5280| ```
5281| 
5282| exDate 不可提取，symbol 为 X。
5283| 
5284| **实际输出**
5285| 
5286| 分配降级 INDETERMINATE，引用正确的 actions 第 4 行，但 missingEvidence 输出：
5287| 
5288| ```text
5289| 1 split record(s) inside the observation interval were dropped
5290| before the audit (INVALID_DATE); the split factor is unknown.
5291| ```
5292| 
5293| 同一输入的拆股检查正确说明了无法归属日期：
5294| 
5295| ```text
5296| at least one dropped row could not be attributed to a symbol or date
5297| ```
5298| 
5299| **期望行为**
5300| 
5301| 依据 §7.4 和计划 §0.8，应区分已确定落入区间和无法排除落入区间。
5302| 
5303| 当前日期为 `xxx`，没有证据证明它一定发生在该区间内。
5304| 
5305| **建议修复**
5306| 
5307| 与 D:693–700 的价格分支一致，为现金及拆股行动分别增加不可归属说明，并在缺失证据中保留归属不确定性。
5308| 
5309| ---
5310| 
5311| ## M-07 — P1：仅含未终止空引用的错误记录未计入 manifest 行数
5312| 
5313| **位置**
5314| 
5315| - `src/io/csv.ts:164–172、355–356、395–401、483–495`
5316| - `src/worker/audit.worker.ts:166–173`
5317| 
5318| **输入构造**
5319| 
5320| ```csv
5321| symbol,session_date,timestamp,session,open,high,low,close,volume
5322| X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
5323| "
5324| ```
5325| 
5326| **本地 Worker 实测**
5327| 
5328| ```text
5329| manifest.intraday.rowCount = 1
5330| VALIDATION PARSE_UNTERMINATED_QUOTE row=3
5331| SESSION INDETERMINATE
5332| counterEvidence RowRef = intraday:same:3
5333| ```
5334| 
5335| tokenizer 将最后一条错误记录恢复为 `cells=['']`，并携带错误。
5336| 
5337| 计数阶段：
5338| 
5339| ```ts
5340| if (isBlank(cells)) continue;
5341| ```
5342| 
5343| 实际处理阶段：
5344| 
5345| ```ts
5346| if (tokenized.error === undefined && isBlank(cells)) continue;
5347| ```
5348| 
5349| 同一条记录在两处受到不同处理。它进入了错误与被删证据，却没有计入 manifest 数据记录数。
5350| 
5351| **期望行为**
5352| 
5353| 依据 §7.4 的 manifest 行数与原始输入可追溯要求，计数阶段和实际记录处理阶段应采用一致的空记录标准。
5354| 
5355| 这里存在两条逻辑数据记录，其中一条解析失败。其他普通解析失败的数据行会被计入 rowCount。
5356| 
5357| **严重度说明**
5358| 
5359| 该例实际状态降级正确，但 manifest 对实际参与解析和错误报告的数据记录计数不完整。由于本项目以可核验审计证据为发布条件，列 P1。
5360| 
5361| **建议修复**
5362| 
5363| 统一 `isIgnorableRecord()` 判定，并用于数据行计数与逐行处理。增加仅含 `"`、空引用未闭合以及正常空行的对照回归。
5364| 
5365| ---
5366| 
5367| # 4. 新代码面审查
5368| 
5369| ## 4.1 单一 tokenizer
5370| 
5371| | 检查点 | 证据 | 结论 |
5372| |---|---|---|
5373| | 快速路径 | CSV:120–128 | 无引号、无 CR 时按 LF 分割，普通输入物理行号正确 |
5374| | 慢速路径 | CSV:130–214 | 正常引号字段、转义引号、分隔符处理集中于同一个状态机 |
5375| | 字段起始引号 | CSV:140–162 | 仅字段开头进入 quoted 状态 |
5376| | 字段内引号 | CSV:189–197；`repro-csv-quote-scan.test.ts:16` | C-02 语义成立，`AB"CD` 保留字面引号 |
5377| | 尾随畸形引号 | CSV:174–186；RC:50、60、75 | 单个错误可定位，下一记录继续解析 |
5378| | 未终止引号位于 EOF | CSV:164–172；RC:98、109 | 起始物理行正确 |
5379| | 未终止引号后仍有记录 | CSV:147–172 | **M-02，错误吞行** |
5380| | 多个错误字段可靠性 | CSV:167–180、450–456 | **M-01，只跟踪首个错误** |
5381| | 引号内 CRLF | CSV:152、165；RC:137 | 既有测试通过，后续物理行正确 |
5382| | CR-only | RC:129 | 通过 |
5383| | 空文件 | CSV:373–383 | 本轮实测 EMPTY_FILE，0 行 |
5384| | 仅表头 | CSV:392–401、483–487 | 本轮实测 0 行、无行级错误 |
5385| | BOM+CRLF | CSV:373、120–214 | 本轮实测两条数据 sourceRow 为 2、3，与 LF 快速路径一致 |
5386| | 未终止空字段计数 | CSV:398、487 | **M-07，计数和处理标准不一致** |
5387| 
5388| 关于字段超长：当前真正参与本轮实测的是 65 位整数字段上限，CSV:570。没有将整数长度限制扩大解释成所有文本字段都存在相同长度限制。
5389| 
5390| ### 负量分类观察
5391| 
5392| CSV:40 的整数正则为 `/^\d+$/`，所以 CSV 中的 `-1` 实际产生 INVALID_NUMBER，未到达 V:63–65 的负量确认分支。本轮实测如此。
5393| 
5394| 这与现有 CSV 测试和整数词法定义相符。`INVALID_VOLUME` 的确定性确认分支仍可处理由其他入口构造的负 bigint。
5395| 
5396| 因此本轮不另计 M 项。但建议冻结前明确文档中“负量确认”指已解析数值域，避免读者预期 `volume=-1` 的 CSV 必然输出 CONFIRMED。
5397| 
5398| ## 4.2 文件身份、anchorIssue 与导出
5399| 
5400| ### 实测身份组合
5401| 
5402| | prices | actions | intraday | 唯一映射 |
5403| |---|---|---|---|
5404| | `same.csv` | `same.csv` | `same.csv` | 通过 |
5405| | `same.csv` | `prices:same.csv` | `same.csv` | 通过 |
5406| 
5407| 第二组实际身份：
5408| 
5409| ```text
5410| prices:same.csv
5411| actions:prices:same.csv
5412| intraday:same.csv
5413| ```
5414| 
5415| 本轮额外执行了以下断言：
5416| 
5417| - 反序传入三个文件，manifest 顺序仍为 prices、actions、intraday。
5418| - 每个 supportingEvidence 和 counterEvidence 的 `RowRef.file` 恰对应一个 manifest 条目。
5419| - 三个身份均出现在 JSON、HTML 和 CSV 导出中。
5420| 
5421| 代码证据：
5422| 
5423| | 路径 | 位置 |
5424| |---|---|
5425| | 解析身份 | W:125–149 |
5426| | 原始文件名及 manifest | W:164–173 |
5427| | 无文件名 validation issue 重建身份 | E:392–397 |
5428| | 已有文件身份的 validation issue | E:376–390 |
5429| | JSON RowRef | `src/io/export.ts:53` |
5430| | CSV RowRef | `src/io/export.ts:167–172` |
5431| | HTML RowRef | `src/io/export.ts:212–213` |
5432| | UI 证据 | `src/ui/EvidenceInspector.tsx:18、25–26` |
5433| | UI manifest 原始文件名及角色 | `src/ui/Overview.tsx:46–52` |
5434| 
5435| **结论：Worker 产品路径未发现身份碰撞或导出身份不一致。**
5436| 
5437| 边界说明：直接调用核心 `runAudit` 并自行传入未规范化的 `sourceFile` 或 `issue.file`，E:377–390 会照用传入值。现有 `audit.test.ts:259、266` 也使用原始文件名。因而身份规范化保证建立在 Worker 输入契约上，不能据此宣称所有任意构造的核心输入均具有规范身份。
5438| 
5439| ## 4.3 Oracle 独立性与 parity
5440| 
5441| ### 独立性裁定：通过
5442| 
5443| `oracle/reference_math.py:11–18、41–58、555–575` 采用 Python 标准库 decimal、CSV/JSON 及文件读取逻辑。
5444| 
5445| 检查结果：
5446| 
5447| - 没有从 `expected.json` 获取计算答案。
5448| - 没有调用 TS 产品代码。
5449| - 没有 import 编译后的 TS 产物。
5450| - `fixture.json` 只提供声明配置。
5451| - 使用原始 CSV 重新构造价格、行动及 intraday 数学对象。
5452| 
5453| `tests/unit/oracle-parity.test.ts:20、41–46、157` 中，expected 文件由测试侧读取，现算 oracle 结果来自独立 Python 进程。
5454| 
5455| ### 新增四项 parity 的实际证明力
5456| 
5457| | 测试 | Oracle 路径 | TS 对照 | 裁定 |
5458| |---|---|---|---|
5459| | OP:174 锚点合并 | O:220–308 | TS hypotheses 的 candidate 与 window ratio | 真正现算对照，100→50→25 合并为 4:1 |
5460| | OP:195 INCLUDES | O:310–347 | TS ordinaryAmount、TOTAL multiplier | 真正现算对照 |
5461| | OP:225 双断链 | O:360–445 | TS cumulative theoretical、observed | 真正现算，第一组同时检查双方预期为空，第二组直接比较 0.9506 |
5462| | OP:280 同日多拆股 | O:161–208 | TS cumulative factor | 累计因子真正现算对照，窗口两个 ratio 主要由 oracle 侧断言 |
5463| 
5464| ### droppedRows 证明力缺口
5465| 
5466| **不能将当前 oracle parity 解释为 droppedRows 传播已经独立验证。**
5467| 
5468| 关键原因：
5469| 
5470| 1. O:555–575 直接读取原始 CSV，未实现 Worker 的两阶段 droppedRows 生命周期。
5471| 2. OP:225 的缺金额用例直接调用 `parseActionsCsv` 后将 `actions.rows` 传入 `checkDistributionEvents`，未通过 Worker 的 `validateActions` 删除及重建过程。
5472| 3. Oracle 的缺金额处理 O:340–347 可以模拟数学输入缺项，但没有覆盖错误 CSV 恢复字段可靠性。
5473| 4. 同日多拆股 parity 未逐项比较 TS 与 oracle 的全部窗口证据。
5474| 
5475| 未证明的范围包括：
5476| 
5477| - PARSE_DROPPED 与 VALIDATION_DROPPED 的等价传播。
5478| - 不可归属 symbol/date 的扩散范围。
5479| - 被删价格对拆股窗口及分配端点的影响。
5480| - 有效记录与被删记录之间的区间聚合。
5481| - 未识别行动仍可能是拆股的处理。
5482| - 具体报告状态、RowRef、missingEvidence、manifest 行数。
5483| 
5484| 建议为这些属性维护独立的输入—预期状态矩阵。无需让数学 oracle 再实现整个产品 CSV 解析器。
5485| 
5486| ## 4.4 loadSeq 共享代次
5487| 
5488| 核心实现：
5489| 
5490| - `App.tsx:70–75` 为每个角色递增代次。
5491| - `App.tsx:76–82` 检查当前代次并仅清理对应 loading。
5492| - `App.tsx:83–86` Remove 使旧代次失效。
5493| - `App.tsx:139–154` demo 按角色取得代次，完成时逐角色判断。
5494| - `ImportWizard.tsx:112–118` 手动读取提交前验证代次。
5495| - `App.tsx:271、294` Continue 和 Run 均受 loadingRoles 限制。
5496| 
5497| | 交错操作 | 静态追踪结果 |
5498| |---|---|
5499| | demo 读取中手动选择 prices | 手动 prices 代次更大，demo 仅能更新仍有效的 actions |
5500| | 手动读取中点击 demo | demo 取得更大代次，旧手动完成后无法写入 |
5501| | Remove 后旧 demo 完成 | Remove 递增相应代次，旧 demo 不得恢复该角色 |
5502| | 连续两次 demo | 第二次取得两个新代次，第一次完成时两项均过期 |
5503| | demo 完成后手动替换单槽位 | 仅替换该角色，其他角色保持 |
5504| | 旧代次先完成 | `endLoad` 检查 seq，不能提前取消新读取的 loading |
5505| | Run 前 | 当前 UI 按钮要求 loadingRoles.size 为 0 |
5506| 
5507| **静态裁定：未发现这五种交错下的新代次错误。**
5508| 
5509| 测试覆盖仍有一个明确限制：E2E:258–290 先延迟 demo，再选择手动文件，等待两秒之后重新点击 demo。第二次点击没有与未完成的手动读取交错。
5510| 
5511| 建议增加受控 Promise 的时序测试，明确验证旧读取先完成时 Continue 和 Run 仍然禁用。本轮未将这一补测建议独立计为缺陷。
5512| 
5513| ---
5514| 
5515| # 5. 回归抽查
5516| 
5517| ## 5.1 AA-01 至 AA-08 精确结果集合
5518| 
5519| `tests/unit/audit.test.ts:74–84、87–126` 定义精确 category/status 多重集合，并单独计数 CONFIRMED。
5520| 
5521| 本轮完整运行通过。
5522| 
5523| | Fixture | 预期精确集合 | 实际 | 错误 CONFIRMED |
5524| |---|---|---|---:|
5525| | AA-01 | SPLIT CONSISTENT | 一致 | 0 |
5526| | AA-02 | SPLIT CONSISTENT | 一致 | 0 |
5527| | AA-03 | SPLIT SUSPECTED | 一致 | 0 |
5528| | AA-04 | DISTRIBUTION CONSISTENT | 一致 | 0 |
5529| | AA-05 | DISTRIBUTION INDETERMINATE | 一致 | 0 |
5530| | AA-06 | DISTRIBUTION INDETERMINATE | 一致 | 0 |
5531| | AA-07 | SESSION SUSPECTED | 一致 | 0 |
5532| | AA-08 | SESSION INDETERMINATE | 一致 | 0 |
5533| 
5534| **通过，8/8 精确集合一致，错误确认合计 0。**
5535| 
5536| 该套测试还逐条检查 supportingEvidence、counterEvidence、alternatives、missingEvidence 非空以及 RowRef 非空，见 `audit.test.ts:100–110`。
5537| 
5538| 范围限制是 fixture helper 直接构造核心输入，干净 fixture 的通过不能反证本轮组合缺陷。
5539| 
5540| ## 5.2 1000 扰动 Worker 路径
5541| 
5542| `tests/unit/worker.test.ts:138–180`：
5543| 
5544| - 固定种子 20261213。
5545| - 1000 次扰动。
5546| - 每次生成真实 CSV 字节。
5547| - 调用 `handleAuditRequest`。
5548| - 获取 RESULT 并筛选 SPLIT。
5549| - 每个 SPLIT 状态必须是 SUSPECTED 或 INDETERMINATE。
5550| - 另要求累计检测出的拆股假设大于 300，避免没有任何检测结果造成空通过。
5551| 
5552| 本轮测试实际通过。
5553| 
5554| **裁定：1000 次 Worker 路径中 0 CONFIRMED、0 CONSISTENT 的约束仍成立。**
5555| 
5556| 这里覆盖的是 Worker 请求处理函数全路径，未涉及浏览器跨线程消息调度。
5557| 
5558| ## 5.3 确定性序列化
5559| 
5560| | 属性 | 代码 | 测试 | 裁定 |
5561| |---|---|---|---|
5562| | 同输入、配置、createdAt 字节一致 | A:157–164；`export.ts:82–110` | `audit.test.ts:198–201` | 通过 |
5563| | createdAt 单独变化 | `export.ts:86` | `audit.test.ts:204–213` | 通过 |
5564| | findings 排序 | A:56–76、157 | `export.test.ts:154–160` | 有覆盖，主要验证行号排序 |
5565| | ID 分配 | A:157–158 | `audit.test.ts:124–126`；`export.test.ts:160` | 通过 |
5566| | manifest 顺序 | A:117–120、164 | `worker.test.ts:47`，本轮额外反序三文件测试 | 通过 |
5567| | JSON 顶层、summary、config、finding 键序 | `export.ts:82–110` | `export.test.ts:82–112、140` | 通过 |
5568| 
5569| `export.test.ts:154` 用例名称声称覆盖 category、symbol、event date 和首引用排序，但实际构造的是两条 VALIDATION issue，主要区分 row 3 和 row 9。
5570| 
5571| 建议补充多类别、多 symbol、同日期并列的排序回归，现有检查没有独立证明所有比较器分支。
5572| 
5573| ## 5.4 性能门禁证明力
5574| 
5575| `tests/privacy/perf.spec.ts:48–74、99–126`：
5576| 
5577| | 性能场景 | 当前断言 |
5578| |---|---|
5579| | 50000 日线 | manifest prices 精确等于 50000，限时 5 秒 |
5580| | 250000 intraday | manifest prices=2500、intraday=250000，限时 8 秒 |
5581| | 植入异常 | 250k 场景额外要求至少一个 SPLIT finding 可见 |
5582| 
5583| 当前断言确实比仅等待结果页面展示更强。
5584| 
5585| 但 W:166–173 使用的是：
5586| 
5587| ```ts
5588| pricesParsed.dataRowCount
5589| actionsParsed.dataRowCount
5590| intradayParsed.dataRowCount
5591| ```
5592| 
5593| CSV:395–401 在正式逐行解析和业务验证之前计算该数字。
5594| 
5595| 所以该门禁能证明文件中的逻辑数据记录规模，无法单独证明有多少有效记录实际经过核心聚合。M-07 还揭示某些 tokenizer 错误记录甚至存在计数不一致。
5596| 
5597| **明确意见：需要补有效行数断言。**
5598| 
5599| 建议保留现有 manifest 行数检查，再增加：
5600| 
5601| 1. 合成性能输入的解析错误和验证错误数量均为 0。
5602| 2. `pricesValidated.rows.length` 精确等于 50000 或 2500。
5603| 3. `intradayValidated.rows.length` 精确等于 250000。
5604| 4. performance fixture 的被删行数明确为 0。
5605| 5. 植入异常按预期 symbol、eventDate、category、status 精确匹配。
5606| 
5607| 可通过测试专用统计、独立 fixture 验证或 Worker 测试获取这些数据，不一定需要修改冻结报告 schema。
5608| 
5609| 当前性能用例只断言一个 SPLIT 可见，尚不能严密证明可见项就是预先植入的那一条。
5610| 
5611| 该项延续 R2 观察意见。本轮未重新测量实际耗时，也未额外计入 M 项。
5612| 
5613| ---
5614| 
5615| # 6. 已查无发现项
5616| 
5617| 以下路径已经实测或完成针对性代码审查，在列明范围内无需重复从零审查。
5618| 
5619| | 路径 | 范围及结论 |
5620| |---|---|
5621| | 拆股满窗位移 | 首行之前一天、末行之后一天均不会误降级 |
5622| | 拆股短窗 | 两侧可补入范围内的被删价格均会降级 |
5623| | 拆股隔离界 | 下一拆股日期不会污染上一事件窗口 |
5624| | 已知 symbol、日期的现金区间传播 | 同观察区间全部成员共享被删事实 |
5625| | 已知日期的被删拆股 | `(prevDate,exRowDate]` 左开右闭正确 |
5626| | 单一未知行动字符串 | 同时进入拆股及分配保守路径 |
5627| | 合成现金组结构 | 无有效现金行时仍有真实被删记录引用 |
5628| | 理论与观察累计链 | 缺金额断理论链，缺 Adj Close 单独断观察链 |
5629| | UNKNOWN priceBasis | 普通不匹配、重复计入及资本利得遗漏共用确认守卫 |
5630| | 整数不可解析 | `N/A`、`unknown`、65 位数字均按输入不足处理 |
5631| | 解析、验证行级通道 | 非数值和重复日期均能传播至拆股及分配 |
5632| | 无记录拆股 | 扰动及被删价格场景未产生 C/F |
5633| | CSV 正常物理行 | BOM、LF、CRLF、CR-only、合法引号内换行及字段内字面引号 |
5634| | 文件身份 | 三文件同名、字面冒号前缀、manifest 唯一映射 |
5635| | 导出身份 | JSON、HTML、CSV 均保留实际角色身份 |
5636| | Oracle 独立数学重算 | 未读 expected 答案，未调用 TS 产品代码 |
5637| | UI 共享代次 | 五种指定交错操作的代码路径未发现代次守卫遗漏 |
5638| | Findings 数量 | rendered/matching/total 计算与分页逻辑一致 |
5639| | 固定八个 fixture | 精确状态集合全部通过，错误确认 0 |
5640| | 确定性 | 固定 createdAt 序列化及既有键序测试通过 |
5641| 
5642| ---
5643| 
5644| # 7. 总评与发布建议
5645| 
5646| ## 7.1 缺陷统计
5647| 
5648| | 严重度 | 数量 | ID |
5649| |---|---:|---|
5650| | **P0** | **3** | M-01、M-02、M-03 |
5651| | **P1** | **2** | M-04、M-07 |
5652| | P2 | 2 | M-05、M-06 |
5653| | P3 | 0 | — |
5654| | **合计** | **7** | M-01–M-07 |
5655| 
5656| R-04、R-05、N-02、N-11、N-14 的 PARTIALLY_FIXED 与上述 M 项共享根因，不重复计入新缺陷总数。
5657| 
5658| ## 7.2 建议修复顺序
5659| 
5660| ### 第一优先级：消除错误结论方向
5661| 
5662| 1. **M-01：完整追踪所有不可靠 tokenizer 字段。**
5663| 2. **M-02：修复未闭合引用后的记录恢复及无法恢复时的保守传播。**
5664| 3. **M-03：将被删日线传播至 session 对照检查。**
5665| 
5666| 这三项均已有本地真实 Worker 行为反例，且能产生确定性的错误结论。
5667| 
5668| ### 第二优先级：补齐输入完整性证据
5669| 
5670| 4. **M-04：建立文件整体拒绝时的输入不可用传播。**
5671| 5. **M-07：统一 manifest 数据记录计数与正式解析的空记录条件。**
5672| 
5673| ### 第三优先级：收紧保守范围及呈现
5674| 
5675| 6. M-05：现金行动缺 symbol 时继续使用可靠日期进行区间排除。
5676| 7. M-06：区分区间内确定归属和无法排除归属。
5677| 
5678| ## 7.3 下一轮必须保留的回归断言
5679| 
5680| 建议 fix-3 至少固定以下属性：
5681| 
5682| - 同一 CSV 行两个及以上畸形字段，分别覆盖 symbol、日期、action_type。
5683| - 未终止引号后接同 symbol 和不同 symbol 的有效记录。
5684| - 冲突重复日线交换顺序后，session 均不允许 C/F。
5685| - 所有降级结果同时断言精确状态、角色身份、物理行号和 missingEvidence。
5686| - 同区间成员明确断言成员数量、各自日期及每个成员的精确状态。
5687| - 文件整体超限和行级错误分别检查。
5688| - 性能 fixture 验证实际有效行数。
5689| - demo 与手动读取双向真正交错，验证旧代次不得提前清除 loading。
5690| 
5691| ---
5692| 
5693| **最终裁定：NO-GO。**
5694| 
5695| fix-2 的主要架构改动有效，262 项现有单元测试全部通过。但本轮仍有 **3 个 P0、2 个 P1**。按照既定冻结条件，应继续 T013 修复及定向复审，清零 P0/P1 后再进入 T014。
````

## evidence/review/astra_output_round4.txt (part 1/4)
SHA-256: 14b827c6a396280a2ca11bfb625c2b7db64302cedb9d949d5d1aa5ec9404ca65
Bytes: 312702
Lines: 5116
Part: 1/4, lines 1-1176

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r4
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26dcf-42ef-7423-a260-c099350c6ef3
0011| --------
0012| user
0013| # P048 ActionAudit — T013 Round 4 定向复审请求
0014| 
0015| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0016| 
0017| ## 背景
0018| 
0019| - 被审 commit：`43f356b`（分支 p048-r4）。审查轮次：R1 30 条 → 修复 → R2（24 FIXED / 6 PARTIAL + N-01–N-15）→ fix-2 → R3（16 FIXED / 5 PARTIAL + M-01–M-10，全部已确认）→ fix-3 已全部修复（commit `0c9f0a3`、`e282bb9`、`c22fb1d`、`acc65b7`）。
0020| - 必读：`05_code_review/REVIEW_REPORT_R3.md`（R3 裁定与 M-01–M-10 明细）、`05_code_review/FIX3_REPORT.md`（fix-3 逐条修复说明、回归迁移映射、6 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-3 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R3 报告各 M 项期望）。
0021| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。fix-3 新增逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理；作用域精确化：symbol 不可靠但日期可靠 → 只降级区间/窗口/sessionDate 覆盖该日期的检查（跨 symbol）；日期不可靠但 symbol 可靠 → 只降级该 symbol；两者皆不可靠 → 全降级。证据措辞：归属可靠且确定覆盖 →「falls in the interval / fall in the judged window」；归属不明 →「may fall in the interval (attribution unknown)」。
0022| 
0023| ## 任务 1：逐条裁定（15 条）
0024| 
0025| 对 M-01–M-10 与 R3 的 5 条 PARTIALLY_FIXED（R-04、R-05、N-02、N-11、N-14）逐条给出：
0026| 
0027| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0028| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX3_REPORT 的自述）；
0029| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0030| 
0031| 裁定口径（沿用 R3）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 K 项；同一归属/恢复契约仍有直接反例的判 PARTIALLY_FIXED。
0032| 
0033| 特别注意 FIX3_REPORT §5 的 6 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致）：① 未终止记录首行引号前字段保持逐字段可靠性（被吞行全不可靠覆盖未知尾部）；② M-09 断链在累计层实现（区间乘数仍参与结论）；③ intraday 不可用不合成 session 检查、验证段整文件限额同按不可用；④ rowCount 吞并按物理行计；⑤ 多 tokenizer 错误只发一条 issue（字段仍全标记）；⑥ 日期作用域现金行措辞 may-fall。若偏离引入了新的错误结论方向，计入新发现。
0034| 
0035| ## 任务 2：归属可靠性矩阵抽查（本轮重点）
0036| 
0037| 构造组合场景验证逐字段可靠性契约。维度：
0038| 
0039| - 畸形字段组合：symbol 坏+日期好、symbol 好+日期坏、双坏、action_type 坏+其余好、ragged 缺字段、ragged 多字段；
0040| - 检查类型：拆股检查（记录型与无记录假设两路）/ 分配检查 / session 检查；
0041| - 作用域：区间内 / 区间外、窗口内 / 窗口外、sessionDate 命中 / 不命中、跨 symbol。
0042| 
0043| 要求：
0044| 
0045| 1. 至少抽查 10 个组合（须跨越上述维度的不同取值，不要 10 个都只变一个维度）。每个组合写明：输入构造（关键行）、预期结论与降级方向、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误结论）。
0046| 2. 每组合断言四条契约：① 降级只降不升（被删行不得使任何检查升级）；② 作用域精确（区间外/窗口外/他 symbol 的检查不误降级，可靠日期与可靠 symbol 分别起作用域限定作用）；③ 证据措辞 falls / may-fall 与可靠性一致（归属不明不得写成确定落入）；④ 被删行引用齐全（降级证据的 RowRef 指向被删行号，missingEvidence 明示缺失事实）。
0047| 3. 特别验证 fix-3 偏离项①：未终止记录首行引号前字段可靠性——构造「引号前 symbol 可靠、引号后字段不可靠」组合（如 `Y,2026-03-10,"bad` 后接被吞行），验证首行按可靠字段精确作用域、被吞行全不可靠保守传播，两者叠加时未知尾部不被首行的精确归属「吸收」而漏降级（即首行精确归属只增加降级、从不升级、也不缩小被吞行的保守范围）。
0048| 4. 另查：畸形字段的「恢复值」在任何路径上不得被当作可靠值使用（如恢复出的 symbol 字符串参与 droppedByKey 精确匹配、action_type 恢复值被认作已知类型）；验证段被删行三标志按构造可靠是否成立（验证段被删行的字段确已解析无误）；同一被删行同时命中多个检查时是否全部降级。
0049| 
0050| ## 任务 3：新代码面审查
0051| 
0052| 1. **tokenizer 吞并传播**（`src/io/csv.ts` 的 tokenizeCsv 与未终止引号处理）：未终止引号在文件首行 / 中部 / 尾部三种位置；吞并行数（swallowedLines）与 manifest rowCount 对账是否恒等（rowCount = 已解析行 + 已丢弃记录，未终止记录按跨越物理行数计）；被吞行物理行号正确性（被吞行 dropped 记录的 RowRef 行号指向各自物理行，引号内含 CRLF/CR 时物理行计数是否正确）；未终止记录本身只发一条 PARSE_UNTERMINATED_QUOTE issue 且锚定首行是否成立；纯空行与「空白但带错误」记录的计数/处理一致性（M-07 修复面）。
0053| 2. **被删日线→session**（`src/core/session-audit.ts`、`src/core/audit.ts`）：重复日线双有效行（同 symbol+date 两条有效但冲突的日线，验证保留首条、删除次条）与首行无效次行有效（R-24：无效行不占唯一键、首个有效行胜出）两种情形下 session 结论一致性；文件顺序翻转是否仍影响结论；解析通道被删日线（非数值等）与验证通道被删日线（重复键、OHLC 矛盾）是否同等传播至 session；被删日线归属不可靠（symbol/日期不可提取）时 session 降级作用域是否精确；证据 SESSION.DROPPED_DAILY_BAR 是否引用被删行并注明日线身份歧义/缺失；session 降级方向是否只降不升（CONFIRMED→SUSPECTED、CONSISTENT→INDETERMINATE）。
0054| 3. **文件级不可用**（`FileParseResult.unavailableCode`、`AuditInput.unavailableFiles`）：actions 超限（TOO_MANY_ROWS）、prices 编码错误（INVALID_UTF8）、intraday 表头错误（表头 tokenizer 错误/列结构拒绝）三种情形下报告完整性——不崩溃、报告结构校验通过、相关检查证据措辞（拆股假设改述「无可用行动记录（actions 文件不可用：<code>）」不得断言记录不存在）、limitations 是否含文件级事实、验证 findings 是否承载文件级事实；prices 不可用时审计仍产出报告（验证 findings + INDETERMINATE 检查）是否成立；intraday 不可用不合成 session 检查时文件级事实是否有落点；验证段整文件限额（TOO_MANY_SYMBOLS 等致 0 行）按不可用处理是否完备。
0055| 4. **带符号整数**（`src/io/csv.ts` 整数解析）：volume=-0、volume=+5、split_num=-2、超大整数（30 位）四条路径——解析结果（bigint 值、-0 是否归一为 0 且不误判 INVALID_VOLUME）、域违反分类（负 volume → INVALID_VOLUME 确定性矛盾、split_num/den ≤0 → INVALID_SPLIT_RATIO）、非数字文本仍走 INVALID_NUMBER、超大整数的精度与后续计算（bigint 是否全程无溢出/无 Number 转换丢精度）；`5.0`、`+`、`--5`、` 5`（前导空白）等边缘文法的分类是否合理。
0056| 
0057| ## 任务 4：回归抽查
0058| 
0059| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际是否逐项一致，错误 CONFIRMED 计数是否为 0（`tests/unit/audit.test.ts` 等）。
0060| 2. 1000 扰动 Worker 路径：无记录跳变假设在扰动下 0 CONFIRMED / 0 CONSISTENT 的断言是否仍在位且走 Worker 路径、检测数非空转。
0061| 3. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序是否仍有测试覆盖。
0062| 4. repro-r3 迁移集 28 项：`tests/unit/repro-r3-astra.test.ts` + `tests/unit/repro-r3-coordinator.test.ts` 断言是否未弱化（与 evidence/review 中 R3 原始复现对照）、是否仍全绿（请实际运行测试确认，并报告运行命令与结果）；`tests/unit/fix3-regressions.test.ts` 11 项是否断言规格属性。
0063| 
0064| ## 输出格式
0065| 
0066| 1. **逐条裁定表**：15 条（M-01–M-10、R-04、R-05、N-02、N-11、N-14），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0067| 2. **归属可靠性矩阵抽查表**：至少 10 个组合 + 未终止记录首行偏离项专项，每行：组合描述 / 预期 / 实际路径 / 判定（含四条契约断言结果）。
0068| 3. **新代码面核查**：四项各给出结论（正确 / 有问题），有问题者转入新发现编号。
0069| 4. **新发现**：K-01、K-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据/证明力缺口或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0070| 5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0071| 6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0072| 
0073| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX3_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
0074| 
0075| codex
0076| 我会先核对提交、冻结规格和 R3 复现，再运行现有测试与临时本地组合测试。仓库文件保持只读。
0077| exec
0078| /bin/bash -lc "git log -1 --oneline; ls; find . -name '*PROJECT_BOOK*' -o -name '*IMPLEMENTATION_PLAN*' -o -iname '*repro*r3*'; grep '"'^#'"' 05_code_review/{REVIEW_REPORT_R3,FIX3_REPORT}.md 00_control/BUILD_LOG.md | tail -45; ls tests/unit; cat package.json" in /home/hatch/workspace/p048-establishment-r4
0079|  succeeded in 0ms:
0080| 43f356b P048 control: T013 fix-3 merged (301 unit + 18 e2e), R4 next
0081| 00_control
0082| 05_code_review
0083| LICENSE
0084| README.md
0085| THIRD_PARTY_NOTICES.md
0086| docs
0087| evidence
0088| index.html
0089| node_modules
0090| oracle
0091| package-lock.json
0092| package.json
0093| playwright.config.ts
0094| scripts
0095| src
0096| tests
0097| tsconfig.json
0098| vite.config.ts
0099| vitest.config.ts
0100| ./evidence/review/repro_r3_astra_run.txt
0101| ./evidence/review/repro_r3_coordinator_run.txt
0102| ./tests/unit/repro-r3-astra.test.ts
0103| ./tests/unit/repro-r3-coordinator.test.ts
0104| 05_code_review/REVIEW_REPORT_R3.md:# P048 ActionAudit — T013 定向复审报告（Round 3）
0105| 05_code_review/REVIEW_REPORT_R3.md:## 1. 元信息
0106| 05_code_review/REVIEW_REPORT_R3.md:## 2. 总评：不可进入发布冻结（NO-GO）
0107| 05_code_review/REVIEW_REPORT_R3.md:## 3. 逐条裁定核实（21 条）
0108| 05_code_review/REVIEW_REPORT_R3.md:## 4. droppedRows 传播矩阵抽查汇总
0109| 05_code_review/REVIEW_REPORT_R3.md:## 5. 新发现明细
0110| 05_code_review/REVIEW_REPORT_R3.md:### 5.1 M-01 同一记录多个畸形字段，后续错误字段仍被当作可靠身份（Astra）
0111| 05_code_review/REVIEW_REPORT_R3.md:### 5.2 M-02 未终止引号吞并后续有效记录（Astra）
0112| 05_code_review/REVIEW_REPORT_R3.md:### 5.3 M-03 被删日线未传播至 session 检查（Astra）
0113| 05_code_review/REVIEW_REPORT_R3.md:### 5.4 M-04 文件整体拒绝时相关检查缺少输入不可用证据（Astra）
0114| 05_code_review/REVIEW_REPORT_R3.md:### 5.5 M-05 现金行动缺 symbol 但日期可靠时区间外误降级（Astra）
0115| 05_code_review/REVIEW_REPORT_R3.md:### 5.6 M-06 不可归属行动在证据中被描述为确定落在区间内（Astra）
0116| 05_code_review/REVIEW_REPORT_R3.md:### 5.7 M-07 仅含未终止空引用的错误记录未计入 manifest 行数（Astra）
0117| 05_code_review/REVIEW_REPORT_R3.md:### 5.8 M-08 ragged 行字段错位使被删行被误归属（协调员新增）
0118| 05_code_review/REVIEW_REPORT_R3.md:### 5.9 M-09 被删价格行区间的累计链未断裂（协调员新增）
0119| 05_code_review/REVIEW_REPORT_R3.md:### 5.10 M-10 带符号整数被分类为解析失败而非域违反（协调员提升 Astra 观察）
0120| 05_code_review/REVIEW_REPORT_R3.md:## 6. 已查无发现项（避免误报）
0121| 05_code_review/REVIEW_REPORT_R3.md:## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0122| 05_code_review/REVIEW_REPORT_R3.md:## 8. 证据索引
0123| 05_code_review/FIX3_REPORT.md:# P048 ActionAudit T013 fix-3 修复报告
0124| 05_code_review/FIX3_REPORT.md:## 1. 分组提交
0125| 05_code_review/FIX3_REPORT.md:## 2. 逐条修复说明
0126| 05_code_review/FIX3_REPORT.md:### fix3-1（`0c9f0a3`）
0127| 05_code_review/FIX3_REPORT.md:### fix3-2（`e282bb9`）
0128| 05_code_review/FIX3_REPORT.md:### fix3-3（`c22fb1d`）
0129| 05_code_review/FIX3_REPORT.md:### PARTIAL 收尾对照（裁定 8）
0130| 05_code_review/FIX3_REPORT.md:## 3. 回归测试位置与迁移映射
0131| 05_code_review/FIX3_REPORT.md:## 4. 既有断言改写与理由
0132| 05_code_review/FIX3_REPORT.md:## 5. 与裁定的偏离与实现细化
0133| 05_code_review/FIX3_REPORT.md:## 6. 最终门禁
0134| 00_control/BUILD_LOG.md:# P048 ActionAudit — 施工日志
0135| 00_control/BUILD_LOG.md:## 2026-12-13 Day-1 硬门
0136| 00_control/BUILD_LOG.md:## 2026-12-13 T001–T004 施工与合并
0137| 00_control/BUILD_LOG.md:## 2026-12-13 T005–T008 施工、修复与合并
0138| 00_control/BUILD_LOG.md:## 2026-12-13 T009 施工与合并
0139| 00_control/BUILD_LOG.md:## 2026-12-13 T010 施工与合并
0140| 00_control/BUILD_LOG.md:## 2026-12-13 T011 施工与合并
0141| 00_control/BUILD_LOG.md:## 2026-12-13 T012 施工与合并
0142| 00_control/BUILD_LOG.md:## 2026-12-13 T013 独立审查与协调员裁定
0143| 00_control/BUILD_LOG.md:## 2026-12-13 T013 修复完成与合并
0144| 00_control/BUILD_LOG.md:## 2026-12-13 T013 复审 round 2 与 fix-2 裁定
0145| 00_control/BUILD_LOG.md:## 2026-12-13 T013 fix-2 完成与合并
0146| 00_control/BUILD_LOG.md:## 2026-12-13 T013 round 3 与 fix-3 裁定
0147| 00_control/BUILD_LOG.md:## 2026-12-13 T013 fix-3 完成与合并
0148| audit.test.ts
0149| csv-parse.test.ts
0150| decimal.test.ts
0151| distribution-audit.test.ts
0152| export-render.test.ts
0153| export.test.ts
0154| fix3-regressions.test.ts
0155| fixture-helpers.ts
0156| oracle-parity.test.ts
0157| repro-csv-quote-scan.test.ts
0158| repro-decimal-exponent.test.ts
0159| repro-distribution-weekend.test.ts
0160| repro-export-guard.test.ts
0161| repro-export-matrix.test.ts
0162| repro-hypothesis-duplicates.test.ts
0163| repro-r01-r13-r15-splits.test.ts
0164| repro-r02-r03-r05-r06-distributions.test.ts
0165| repro-r04-r08-r10-r17-sessions.test.ts
0166| repro-r11-r12-r14-traceability.test.ts
0167| repro-r2-csv.test.ts
0168| repro-r2-dropped.test.ts
0169| repro-r2-status.test.ts
0170| repro-r22-r23-r24-input.test.ts
0171| repro-r3-astra.test.ts
0172| repro-r3-coordinator.test.ts
0173| repro-split-rally.test.ts
0174| session-audit.test.ts
0175| smoke.test.ts
0176| split-audit.test.ts
0177| split-hypothesis.test.ts
0178| types-schema.test.ts
0179| validate.test.ts
0180| validation-codes.test.ts
0181| worker.test.ts
0182| {
0183|   "name": "actionaudit",
0184|   "version": "0.1.0",
0185|   "private": true,
0186|   "type": "module",
0187|   "scripts": {
0188|     "dev": "vite",
0189|     "build": "vite build",
0190|     "preview": "vite preview --port 4173",
0191|     "typecheck": "tsc --noEmit",
0192|     "test": "vitest run",
0193|     "test:e2e": "playwright test",
0194|     "verify:fixtures": "node scripts/verify-fixtures.mjs"
0195|   },
0196|   "dependencies": {
0197|     "decimal.js": "^10.6.0",
0198|     "react": "^19.3.1",
0199|     "react-dom": "^19.3.1"
0200|   },
0201|   "devDependencies": {
0202|     "@playwright/test": "^1.66.0",
0203|     "@types/node": "^24.19.5",
0204|     "@types/react": "^19.3.3",
0205|     "@types/react-dom": "^19.3.0",
0206|     "@vitejs/plugin-react": "^5.2.0",
0207|     "typescript": "^5.9.3",
0208|     "vite": "^7.3.8",
0209|     "vitest": "^5.1.2"
0210|   }
0211| }
0212| 
0213| exec
0214| /bin/bash -lc 'npm test -- --no-cache >/tmp/r4log 2>&1' in /home/hatch/workspace/p048-establishment-r4
0215| exec
0216| /bin/bash -lc "ls 00_control docs evidence/review; sed -n '/round 3 与 fix-3/,"'$p'"' 00_control/BUILD_LOG.md; cat 05_code_review/FIX3_REPORT.md; grep -E 'PARTIAL|期望|规格' 05_code_review/REVIEW_REPORT_R3.md; node -v; ls src/core" in /home/hatch/workspace/p048-establishment-r4
0217|  succeeded in 4ms:
0218| 00_control:
0219| BUILD_LOG.md
0220| DAY1_GATE.md
0221| GATE_MATRIX.md
0222| TASK_INDEX.md
0223| 
0224| docs:
0225| DATA_DICTIONARY.md
0226| 
0227| evidence/review:
0228| astra_final_r1.md
0229| astra_final_r2b.md
0230| astra_final_round2.md
0231| astra_final_round3.md
0232| astra_output_r1.txt
0233| astra_output_r2.txt
0234| astra_output_r2b.txt
0235| astra_output_round2.txt
0236| astra_output_round3.txt
0237| astra_output_round4.txt
0238| astra_prompt_r1.md
0239| astra_prompt_r2.md
0240| astra_prompt_r2b.md
0241| astra_prompt_round2.md
0242| astra_prompt_round3.md
0243| astra_prompt_round4.md
0244| base_typecheck.txt
0245| base_unit_tests.txt
0246| base_validate_rerun.txt
0247| e2e_round2.txt
0248| e2e_round3.txt
0249| gates_round2.txt
0250| gates_round3.txt
0251| oracle_same_exdate_crash.txt
0252| perf_round3_rerun.txt
0253| repro_decimal_hang.txt
0254| repro_export_matrix_run.txt
0255| repro_r2_astra_run.txt
0256| repro_r2_run.txt
0257| repro_r3_astra_run.txt
0258| repro_r3_coordinator_run.txt
0259| repro_run_r1.txt
0260| ## 2026-12-13 T013 round 3 与 fix-3 裁定
0261| 
0262| - R3 裁定（commit 354e5de，merge f95671f）：21 条中 16 FIXED / 5 PARTIAL（R-04、R-05、N-02、N-11、N-14）/ 0 NOT_FIXED；新发现 M-01–M-10 全 CONFIRMED（P0×4：M-01 多畸形字段仅首错标记不可靠、M-02 未终止引号吞并后续记录、M-03 被删日线未传播至 session、M-08 ragged 错位误归属；P1×2：M-04 actions 文件整体拒绝后假设仍断言记录不存在、M-07 rowCount 计数不一致；P2×3：M-05 过度降级、M-06 证据措辞、M-10 带符号整数分类；P3×1：M-09 累计链）。传播矩阵其余组合（窗口边缘、区间边缘、双向降级、跨 symbol 隔离）均正确。总评 NO-GO。
0263| - 协调员 fix-3 裁定（归属可靠性契约统一化）：
0264|   - **逐字段可靠性**：被删行的每个归属字段（symbol、日期、action_type）独立判定可靠性——该字段自身解析无误才可靠；多畸形字段全部标记（M-01）。ragged 行（字段数≠表头数）全部归属不可靠（M-08）。
0265|   - **未终止引号**：保持 CSV 语义（引号内容至 EOF），但被吞并的每个物理行各产生一条 dropped 记录（归属不可靠）+ PARSE_UNTERMINATED_QUOTE 错误，被吞数据经保守降级传播（M-02）。
0266|   - **被删日线传播**：被删价格行（含重复日线被删）→ 同 (symbol, sessionDate) 的 session 检查 INDETERMINATE（M-03）；累计理论链在区间内有被删价格行时断裂（M-09）。
0267|   - **文件级不可用**：actions 文件整体拒绝（0 行 + 文件级 ERROR）时，拆股假设证据改述为「无可用行动记录（actions 文件不可用）」，不得断言记录不存在（M-04）；同理 prices/intraday 文件级不可用时相关检查证据注明。
0268|   - **rowCount 标准**：manifest rowCount = tokenizer 产出的数据记录数（已解析 + 已丢弃，空行除外），全文件一致（M-07）。
0269|   - **归属作用域**：symbol 不可靠但日期可靠的被删行，只降级区间覆盖该日期的检查（跨 symbol），不全量降级（M-05）；证据措辞区分「确定落在区间内」与「可能落在区间内（归属不明）」（M-06）。
0270|   - **带符号整数**：整数解析接受可选正负号→bigint，负量→INVALID_VOLUME（确定性矛盾）、负拆股分子/分母→INVALID_SPLIT_RATIO；不可解析→INVALID_NUMBER（M-10）。
0271| - fix-3 后 Astra round 4 定向复审（归属可靠性矩阵 + M 条逐条）；P0/P1=0 → T014。审查轮次已 3 轮，修复收敛中（每轮残余面缩小且同根因），继续同一纪律不降标准。
0272| 
0273| ## 2026-12-13 T013 fix-3 完成与合并
0274| 
0275| - fix-3 四 commit：`0c9f0a3`（逐字段可靠性+吞并传播+作用域措辞）、`e282bb9`（被删日线→session、累计断链、文件级不可用证据）、`c22fb1d`（rowCount 标准+带符号整数+repro 迁移）、`acc65b7`（FIX3_REPORT）。M-01–M-10 全修，repro-r3 基线 12 failed/16 passed → 28/28 全绿迁入 tests/unit。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 301/301，e2e 18/18。逐 commit 合并（merge 4ebf826…562bea7），树一致。
0276| - 偏离 6 项（FIX3_REPORT §5）协调员接受：未终止记录首行引号前字段保持逐字段可靠性（被吞行全不可靠覆盖未知尾部）；M-09 断链在累计层实现；intraday 不可用不合成 session 检查；rowCount 吞并按物理行计；多 tokenizer 错误只发一条 issue（字段仍全标记）；日期作用域现金行措辞 may-fall。
0277| - 下一步：Astra round 4 定向复审（M-01–M-10 + 5 PARTIAL 逐条裁定、归属可靠性矩阵组合抽查、tokenizer 新面）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0278| # P048 ActionAudit T013 fix-3 修复报告
0279| 
0280| Round 3 复审（16 FIXED / 5 PARTIAL / 新发现 M-01–M-10 全 CONFIRMED，NO-GO）的修复按协调员 fix-3 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报八条）实现。R3 复现基线 12 缺陷断言失败 / 16 对照通过（28 项）；修复后 28 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3），另新增 11 项裁定分支回归。
0281| 
0282| ## 1. 分组提交
0283| 
0284| | 组 | Commit | 内容 |
0285| | --- | --- | --- |
0286| | fix3-1 归属可靠性 | `0c9f0a3` | 裁定 1、2、5（M-01、M-02、M-05、M-06、M-08） |
0287| | fix3-2 传播补全 | `e282bb9` | 裁定 3、4（M-03、M-04、M-09） |
0288| | fix3-3 输入标准 | `c22fb1d` | 裁定 6、7（M-07、M-10）+ repro-r3 迁移 |
0289| 
0290| 每组门禁证据：`evidence/test_logs/FIX3-<n>-gates.txt`；进度记录：`05_code_review/FIX3_PROGRESS.md`。
0291| 
0292| ## 2. 逐条修复说明
0293| 
0294| ### fix3-1（`0c9f0a3`）
0295| 
0296| - **逐字段可靠性契约（M-01、M-08，裁定 1）**：`DroppedRow` 新增 `reliableSymbol`/`reliableDate`/`reliableActionType`；值字段仅在可靠时携带，传播只用可靠字段做作用域判定，不可靠按未知保守处理。字段可靠条件：自身单元格解析无误（非空、日期日历合法、未被畸形/未终止引号污染）。tokenizer 改记全部畸形字段（`errors[]` + `unterminatedFieldIndex`），同一记录多个畸形字段全部标记不可靠，不再只标首个。ragged 行（单元格数 ≠ 表头数）全部归属不可靠。验证段被删行三标志按构造可靠（已解析行）。
0297| - **未终止引号吞并（M-02，裁定 2）**：保持 CSV 语义（引号内容至 EOF），tokenizer 报告吞并行数与起始行（`swallowedLines`）；被吞并的每个物理行各产生一条 dropped 记录（归属全部不可靠、code `PARSE_UNTERMINATED_QUOTE`），`PARSE_UNTERMINATED_QUOTE` 验证 issue 锚定首行。被吞 span 内的记录不再静默消失，经保守降级传播。
0298| - **归属作用域精确化（M-05、M-06，裁定 5）**：symbol 不可靠但日期可靠 → 只降级区间/窗口/sessionDate 覆盖该日期的检查（跨 symbol）；日期不可靠但 symbol 可靠 → 只降级该 symbol 的检查；两者皆不可靠 → 全降级。现金不可归属路径与拆股路径共用 (prevRow, exRow] 区间过滤，不再丢弃可靠 exDate。证据措辞：归属可靠且确定覆盖 →「falls in the interval / fall in the judged window」；归属不明 →「may fall in the interval (attribution unknown)」等，不确定不再写成确定。
0299| 
0300| ### fix3-2（`e282bb9`）
0301| 
0302| - **被删日线传播至 session（M-03，裁定 3）**：`checkSessions` 新增 droppedPrices 通道；被删价格行（含 `DUPLICATE_SYMBOL_DATE` 被删的重复日线）使同 (symbol, sessionDate) 的 session 检查 INDETERMINATE（文件顺序不再翻转结论），证据 `SESSION.DROPPED_DAILY_BAR` 引用被删行并注明日线身份歧义/缺失；归属不可靠时按裁定 5 作用域保守降级。
0303| - **累计链断裂（M-09，裁定 3）**：区间内存在被删价格行时，分配累计理论链断裂并保持 undefined；观察累计链同断（区间端点可能被置换）。区间自身乘数仍参与结论判定，降级方向不变（CONFIRMED→SUSPECTED 保持）。
0304| - **文件级不可用证据（M-04，裁定 4）**：`FileParseResult.unavailableCode` 标记整文件拒绝（`FILE_TOO_LARGE`/`INVALID_UTF8`/`EMPTY_FILE`/表头 tokenizer 错误/`MULTI_LAYER_HEADER`/`TOO_MANY_ROWS`/列结构拒绝），Worker 另识别验证段整文件限额（`TOO_MANY_ROWS`/`TOO_MANY_SYMBOLS` 致 0 行）；`AuditInput.unavailableFiles` 传播至拆股/分配/session 检查。拆股无记录假设改述「无可用行动记录（actions 文件不可用：<code>）」，missingEvidence 含文件级条目，不再断言记录不存在；prices 不可用时审计仍产出报告（验证 findings + INDETERMINATE 检查），不崩溃。
0305| 
0306| ### fix3-3（`c22fb1d`）
0307| 
0308| - **rowCount 标准（M-07，裁定 6）**：计数与逐行处理共用同一 ignorable 判定（无 tokenizer 错误且全单元格空白才算纯空行）；manifest `rowCount` = tokenizer 数据记录总数（已解析行 + 已丢弃记录，未终止记录按其跨越物理行数计，纯空行不计），三文件一致，恒与 rows+droppedRows 对账。既有测试期望无一受影响（原计数仅在「空白但带错误」记录上与新标准分歧）。
0309| - **带符号整数（M-10，裁定 7）**：整数解析（volume、split_num、split_den）接受可选前导 +/- 后纯数字 → bigint；负 volume → `INVALID_VOLUME`（确定性矛盾→CONFIRMED），split_num/den ≤0 → `INVALID_SPLIT_RATIO`，其余不可解析 → `INVALID_NUMBER`。码集归类不变（两码本就在 CONFIRMED 集，`validation-codes.test.ts` 枚举仍全过）；DATA_DICTIONARY 同步整数文法、rowCount 标准与逐字段可靠性契约。
0310| 
0311| ### PARTIAL 收尾对照（裁定 8）
0312| 
0313| | ID | R3 残余面 | fix-3 关闭证据 |
0314| | --- | --- | --- |
0315| | R-04 | 多畸形字段（M-01）与吞行（M-02）绕过保守归属 | 逐字段可靠性 + 吞并逐行 dropped：repro M-01×2、M-02 转绿；`fix3-regressions` 标志/吞并行测试 |
0316| | R-05 | 归属不可靠误归属（M-01/M-08）、缺 symbol 区间外误降级（M-05） | ragged 全不可靠 + 日期有界作用域：repro P1a/P1b、M-05 转绿；symbol 有界回归（日期不可靠只降本 symbol） |
0317| | N-02 | 多错误字段与 ragged 错位仍误归属 | 同一逐字段契约统一覆盖三机制：M-01、M-08 转绿，P7 对照保持 |
0318| | N-11 | 未终止引号吞行（M-02）与多错误字段未覆盖 | tokenizer 全错误记录 + 吞并逐行传播：M-02 转绿，P4a/P4b 对照保持 |
0319| | N-14 | 畸形 action_type 作第二错误字段被误认已知现金类型 | action_type 可靠性独立判定：M-01 变体 B 转绿 |
0320| 
0321| ## 3. 回归测试位置与迁移映射
0322| 
0323| R3 复现 28 项（12 缺陷 + 16 对照）全部转绿并迁入，断言未弱化（仅文件头加迁移注记）：
0324| 
0325| | 来源 | 迁入 | 内容 |
0326| | --- | --- | --- |
0327| | `evidence/review/repro-r3-astra.test.ts` | `tests/unit/repro-r3-astra.test.ts` | M-01×2、M-02、M-03、M-04、M-05、M-06、M-07、M-10（9 项） |
0328| | `evidence/review/repro-r3-coordinator.test.ts` | `tests/unit/repro-r3-coordinator.test.ts` | M-08×2（P1a/P1b）、M-09（P2）+ 16 项对照（P3/P4/P5/P6/P7/P8/P9/P10/P11/P12） |
0329| | 新增 | `tests/unit/fix3-regressions.test.ts` | 11 项：可靠性标志直测、日期作第二畸形字段、symbol 有界传播、解析通道被删日线、prices 不可用不崩溃、空行计数、吞并行计数、负拆股比例、`+5`/`5.0` 整数 |
0330| 
0331| `evidence/review/vitest.repro-r3.config.ts` 已删除（git 历史保留，运行日志 `repro_r3_*_run.txt` 保留）。
0332| 
0333| ## 4. 既有断言改写与理由
0334| 
0335| | 测试 | 改写 | 理由 |
0336| | --- | --- | --- |
0337| | `csv-parse.test.ts` 负 volume | 解析期 `INVALID_NUMBER` + rows=[] → 解析成功 volume=-5n、无 `INVALID_NUMBER` | 裁定 7：带符号整数是已解析数值，负量由验证层报 `INVALID_VOLUME`（CONFIRMED）；回改 fix-2 N-06 对该用例的期望，M-10 repro 在 Worker 层断言最终码与分级 |
0338| | `repro-r2-dropped.test.ts` 两处 DroppedRow 字面量 | 补 `reliableSymbol/reliableDate/reliableActionType: true` | fix-3 DroppedRow 结构化契约要求三标志；断言不变 |
0339| 
0340| ## 5. 与裁定的偏离与实现细化
0341| 
0342| 1. **未终止记录首行归属**：Astra 修复方向曾建议未终止记录整体按不可归属；协调员裁定 1（逐字段独立判定）+ 裁定 2（被吞行逐行 dropped）组合下，首行引号前字段保持自身可靠性（如 `Y,2026-03-10,"bad` 的 symbol/date 可靠），引号字段及其后不可靠，被吞行全部不可靠。未知尾部由被吞行记录覆盖保守传播，首行精确归属只增加降级、从不升级。
0343| 2. **M-09 断链层级**：断裂在累计累积层实现——区间理论乘数仍计算并参与本区间结论（保持 P9 的 CONFIRMED→SUSPECTED 降级语义），但累计理论（及观察）乘数置 undefined 并保持。R3 修复方向「理论乘数置 undefined」若直达区间乘数会把 P9 类结论改判 INDETERMINATE，与既定降级方向冲突；累计层断链满足 P2 断言与 R-16 原则。
0344| 3. **M-04 覆盖面**：文件级不可用标注落在既有检查上（拆股假设改述、拆股/分配/session 的 missingEvidence 文件级条目）。intraday 文件不可用时不合成 session 检查（无 intraday 分组即无重构对象），文件级事实由验证 findings 与报告 limitations 承载。验证段整文件限额（`TOO_MANY_SYMBOLS` 等致 0 行）同按不可用处理，超出裁定「0 解析行」字面但同属整文件拒绝。
0345| 4. **rowCount 与吞并行**：未终止记录按跨越物理行数计入 rowCount，与其产生的 dropped 记录数一致（裁定 6「已解析行 + 已丢弃记录」）；tokenizer 原生记录数为 1 的读法会使 rowCount 与 droppedRows 对账失败。
0346| 5. **多错误 issue 锚定**：一条记录多个 tokenizer 错误只发一条验证 issue（未终止引号优先于畸形引号），全部错误字段仍逐一标记不可靠；issue 计数不随畸形字段数膨胀。
0347| 6. **现金归属确定性措辞**：经 droppedByKey 精确归属的现金行记为确定覆盖；经日期作用域进入的不可归属现金行（symbol 不可靠）措辞为「may fall in the interval (attribution unknown)」，即使其可靠日期确在区间内——symbol 归属仍不明。
0348| 
0349| ## 6. 最终门禁
0350| 
0351| | 命令 | Exit | 结果 |
0352| | --- | --- | --- |
0353| | `npm run typecheck` | 0 | — |
0354| | `npm run test` | 0 | 33 files / 301 tests 全过（基线 262 + repro-r3 迁移 28 + 新增 11） |
0355| | `npm run build` | 0 | — |
0356| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0357| | `npm run test:e2e` | 0 | 18 passed |
0358| | `node scripts/verify-privacy.mjs` | 0 | 11 针全 PASS |
0359| 
0360| Repro 基线 12 failed / 16 passed（28 tests）→ 迁移后 28/28 全绿，断言未弱化。Perf 门禁随 e2e 全过（50k ≤5s、250k ≤8s，min-of-3 口径不变）。
0361| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 2 报告 `05_code_review/REVIEW_REPORT_R2.md`、修复报告 `05_code_review/FIX2_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0362| **核实方法**：协调员逐条阅读了 Astra 21 条裁定与 7 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：M-01（双变体）、M-02（含无 Y 行对照 CONFIRMED）、M-03（双顺序）、M-04、M-05、M-06、M-07 均经复现确认，无 REJECTED。协调员另行发现 3 条 Astra 未报告的问题（M-08、M-09、M-10，其中 M-10 由 Astra 的观察项提升），均已复现。协调员另以 19 项探针独立抽查传播矩阵（窗口边缘、区间边缘、双向降级、验证通道、跨 symbol 隔离、tokenizer 物理行、文件身份），16 项对照通过。
0363| | 21 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0364| 21 条裁定汇总：FIXED 16、PARTIALLY_FIXED 5（R-04、R-05、N-02、N-11、N-14）、NOT_FIXED 0。fix-2 的传播架构在单点路径上成立（协调员 16 项对照探针与 Astra 20 组矩阵中 15 组正确），残余缺陷集中在**归属可靠性的组合面**：同一记录多个畸形字段（M-01）、未终止引号吞并后续记录（M-02）、ragged 行字段错位（M-08）——三者都是「归属提取把猜测值当可靠值」，与 R2 的 N-02 同根；另有一条跨检查通道遗漏（被删日线未达 session，M-03）。
0365| 协调员核实结论与 Astra 一致（16 FIXED / 5 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 Astra 明示规则：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 M 项（N-15→M-03）；同一归属/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回归用例名见 `astra_final_round3.md` §1，此处记协调员核实方式。
0366| | R-04 | **PARTIALLY_FIXED** | 直接路径（缺标签、日历无效、空 symbol）已修复；多畸形字段（M-01）与吞行（M-02）仍可绕过保守归属，双复现确认 |
0367| | R-05 | **PARTIALLY_FIXED** | 区间传播与合成组已实现；归属不可靠时仍误归属（M-01/M-08），且缺 symbol 时区间外误降级（M-05） |
0368| | N-02 | **PARTIALLY_FIXED** | R2 双变体已修复（探针 P7 通过）；多错误字段与 ragged 错位仍误归属（M-01、M-08） |
0369| | N-11 | **PARTIALLY_FIXED** | 尾随畸形引号恢复已修复（探针 P4b）；未终止引号吞行（M-02）与多错误字段（M-01）未覆盖 |
0370| | N-14 | **PARTIALLY_FIXED** | 普通拼写错误双通道已覆盖；畸形 action_type 作第二错误字段时被误认已知现金类型（M-01 变体 B） |
0371| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r3_astra_run.txt`（M-01–M-07、M-10）与 `repro_r3_coordinator_run.txt`（M-08、M-09）。
0372| - **期望**（§6.2、§6.4、§6.5、§7.4、计划 §0）：全部畸形字段均不可靠；归属按完整不可靠字段集判定。
0373| - **期望**（§6.4、§6.5、§7.4、N-11 裁定）：无法无歧义恢复记录边界时，未解析尾部作为归属不明的输入缺失传播，禁止据此确认一致。
0374| - **期望**（§6.4、§6.5、计划 §0）：同日竞争日线使对照基准不可靠，session 降 `INDETERMINATE` 并引用被删日线。fix-2 裁定列举价格传播时未列 session，属跨检查遗漏。
0375| - **期望**（§6.2、§6.5、§7.4）：区分「已完整审计、未找到记录」与「行动文件无法解析、无法判断」；相关 findings 携带文件级缺失事实。
0376| - **期望**（§6.3、§6.5）：未知 symbol 扩大 symbol 集合，但可靠日期仍可排除无关区间（与 clusterSplitDropped 的开闭区间过滤一致）。
0377| - **期望**（§7.4、计划 §0）：区分「确定落入区间」与「无法排除落入区间」。
0378| - **期望**（§7.4）：计数与处理采用同一空记录标准；该例 rowCount 应为 2。
0379| - **期望**（§6.5、计划 §0、N-02 原则）：字段对齐不可靠时归属不可提取，保守降级。
0380| - **期望**（R-16 原则）：端点可能被置换的区间，理论（及观察）累计链断裂。
0381| - **期望**（§6.5、R-14 裁定）：带符号整数是已解析数值，负量/非正比例走域违反确认；非数字文本仍走 INVALID_NUMBER。
0382| - **修复方向**：整数文法接受可选符号并解析为 bigint，域检查交 validate 层；同步 csv-parse 既有断言（fix-2 §4 改写的负 volume 期望须回改并说明）。
0383| 1. **归属可靠性统一化（P0 根因组）**：tokenizer 记录全部不可靠字段（M-01）；未终止引号尾部按归属不明传播（M-02）；ragged 行归属不可提取（M-08）。三者同一契约：提取值不可靠时一律走不可归属保守通道。此组同时关闭 R-04/R-05/N-02/N-11/N-14 的 PARTIALLY_FIXED。
0384| v24.22.1
0385| audit.ts
0386| decimal.ts
0387| distribution-audit.ts
0388| evidence.ts
0389| session-audit.ts
0390| split-audit.ts
0391| types.ts
0392| validate.ts
0393| 
0394| exec
0395| /bin/bash -lc "tail /tmp/r4log; git ls-files | grep -Ei 'project.book|implementation.plan'; grep -nE 'PROJECT_BOOK|IMPLEMENTATION_PLAN' evidence/review/astra_output_round3.txt | cut -c1-160 |head; cat tests/unit/repro-r3-astra.test.ts; grep -nE 'it\\(|expect\\(' tests/unit/{repro-r3-coordinator,fix3-regressions}.test.ts |sed 's/tests.*ts://'; for f in tests/unit/repro-r3*; do git show c22fb1d"'^:evidence/review/${f##*/}|diff -u - $f|head -16; done' in /home/hatch/workspace/p048-establishment-r4
0396|  succeeded in 518ms:
0397|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r4
0398| 
0399|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 299ms
0400|    ❯ distribution downgrades and grouping (T007) (7)
0401|      × accumulates multipliers across ex-dates in line with the oracle 193ms
0402|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 782ms
0403|    ❯ split event checks against fixtures and oracle (T005) (13)
0404|      × matches oracle cumulative factors across multiple events 207ms
0405|      × accumulates split factors per symbol in line with the oracle (R-18) 193ms
0406|      × matches the oracle on a reverse split 293ms
0407| 20:- 必读：`05_code_review/REVIEW_REPORT_R2.md`（R2 裁定与 N-01–N-15 明细）、`05_code_review/FIX2_REPORT.md`（fix-2 逐条修复说明、回归迁
0408| 78:/bin/bash -lc "git rev-parse --short HEAD; ls; ls tests/unit; find . -name PROJECT_BOOK.md -o -name IMPLEMENTATION_PLAN.md; grep '"'^#'"' 05_code_review/{REV
0409| 505:/bin/bash -lc 'D=$(echo ../browser_downloads/*/p048-extracted); grep -n '"'"'^#'"' "'$D/PROJECT_BOOK.md|grep -E '"' (6|7|11|12)'; head -22 "'$D/IMPLEMENTATI
0410| 530:  权威产品契约   `PROJECT_BOOK.md 1.0.0`
0411| 837:/bin/bash -lc 'D=$(echo ../browser_downloads/*/p048-extracted); sed -n '"'339,439p;562,588p;665,725p' "'$D/PROJECT_BOOK.md; sed -n '"'24,44p' "'$D/IMPLEMENT
0412| 1030:1.  **产品范围以 `PROJECT_BOOK.md` 为唯一权威。**
0413| 3694:冻结规格在当前工作树内没有副本，使用了本地已有的 `p048-extracted/PROJECT_BOOK.md`、`IMPLEMENTATION_PLAN.md`，版本均为 1.0.0�
0414| 4706:冻结规格在当前工作树内没有副本，使用了本地已有的 `p048-extracted/PROJECT_BOOK.md`、`IMPLEMENTATION_PLAN.md`，版本均为 1.0.0�
0415| // Migrated from evidence/review/ after fix-3 turned every assertion green;
0416| // assertions unchanged. Regression set for M-01..M-07 + M-10.
0417| // T013 round 3: coordinator reproductions of Astra findings
0418| // M-01..M-07 (evidence/review/astra_final_round3.md) plus M-10
0419| // (signed-integer classification, from Astra's observation).
0420| // Assertions state spec-correct behaviour; a failing assertion
0421| // reproduces the defect through the real Worker pipeline.
0422| import { describe, expect, it } from 'vitest';
0423| import {
0424|   DEFAULT_AUDIT_CONFIG, validateAuditReportShape,
0425|   type AuditConfig, type AuditReport,
0426| } from '../../src/core/types';
0427| import { handleAuditRequest } from '../../src/worker/audit.worker';
0428| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0429| 
0430| const DECLARED: AuditConfig = {
0431|   ...DEFAULT_AUDIT_CONFIG,
0432|   priceBasis: 'UNADJUSTED',
0433|   volumeBasis: 'UNADJUSTED',
0434|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0435|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0436| };
0437| 
0438| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0439| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0440| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0441| 
0442| function bytes(text: string): ArrayBuffer {
0443|   const encoded = new TextEncoder().encode(text);
0444|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0445| }
0446| 
0447| async function runWorker(
0448|   requestId: string,
0449|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0450| ): Promise<AuditReport> {
0451|   const responses: WorkerResponse[] = [];
0452|   const request: WorkerRequest = {
0453|     type: 'AUDIT',
0454|     requestId,
0455|     config: DECLARED,
0456|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0457|   };
0458|   await handleAuditRequest(request, (r) => responses.push(r));
0459|   const result = responses.find((r) => r.type === 'RESULT');
0460|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0461|   return result.report;
0462| }
0463| 
0464| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0465|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0466| 
0467| describe('M-01 multiple malformed fields in one record', () => {
0468|   it('second malformed field (symbol) must not be trusted for session attribution', async () => {
0469|     const report = await runWorker('m01a', [
0470|       {
0471|         role: 'prices', fileName: 'prices.csv',
0472|         text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0473|       },
0474|       {
0475|         role: 'intraday', fileName: 'intraday.csv',
0476|         text: [`note,${INTRA_HEADER}`,
0477|           'a,X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0478|           '"a"b,"Y"z,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n'),
0479|       },
0480|     ]);
0481|     const xSession = byCategory(report, 'SESSION', 'X');
0482|     expect(xSession.length).toBeGreaterThan(0);
0483|     // The recovered symbol "Yz" is a guess; the row is unattributable
0484|     // and must downgrade X's session check too.
0485|     expect(xSession.every((f) => f.status !== 'CONSISTENT')).toBe(true);
0486|   });
0487| 
0488|   it('second malformed field (action_type) must not be trusted as known cash', async () => {
0489|     const prices = [PRICE_HEADER,
0490|       'X,2026-03-09,100,100,100,100,100,1',
0491|       'X,2026-03-10,50,50,50,50,50,2'].join('\n');
0492|     const report = await runWorker('m01b', [
0493|       { role: 'prices', fileName: 'prices.csv', text: prices },
0494|       {
0495|         role: 'actions', fileName: 'actions.csv',
0496|         text: [ACTION_HEADER,
0497|           'X,2026-03-10,stock_split,,2,1',
0498|           '"X"z,2026-03-10,"cash_"dividend,2,,'].join('\n'),
0499|       },
0500|     ]);
0501|     // action_type recovered as cash_dividend is a guess; the row may
0502|     // be a split, so the split check must downgrade as well.
0503|     expect(byCategory(report, 'SPLIT', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0504|     expect(byCategory(report, 'DISTRIBUTION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0505|   });
0506| });
0507| 
0508| describe('M-02 unterminated quote swallowing later records', () => {
0509|   it('a swallowed conflicting bar must not leave the session CONSISTENT', async () => {
0510|     const prices = [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n');
0511|     const control = await runWorker('m02-control', [
0512|       { role: 'prices', fileName: 'prices.csv', text: prices },
0513|       {
0514|         role: 'intraday', fileName: 'intraday.csv',
0515|         text: [INTRA_HEADER,
0516|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0517|           'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n'),
0518|       },
0519|     ]);
0520|     expect(byCategory(control, 'SESSION', 'X')[0]?.status).toBe('CONFIRMED_INCONSISTENCY');
0521| 
0522|     const report = await runWorker('m02', [
0523|       { role: 'prices', fileName: 'prices.csv', text: prices },
0524|       {
0525|         role: 'intraday', fileName: 'intraday.csv',
0526|         text: [INTRA_HEADER,
0527|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0528|           'Y,2026-03-10,"bad',
0529|           'X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,2'].join('\n'),
0530|       },
0531|     ]);
0532|     // The unparsed tail may contain X records; X cannot be verified.
0533|     expect(byCategory(report, 'SESSION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0534|   });
0535| });
0536| 
0537| describe('M-03 dropped daily bar must reach the session check', () => {
0538|   const intraday = [INTRA_HEADER,
0539|     'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2'].join('\n');
0540|   const dupA = 'X,2026-03-10,50,50,50,50,50,2';
0541|   const dupB = 'X,2026-03-10,70,70,70,70,50,2';
0542| 
0543|   it('conflicting duplicate daily bars: session is INDETERMINATE in both orders', async () => {
0544|     for (const [id, rows] of [['m03a', [dupA, dupB]], ['m03b', [dupB, dupA]]] as const) {
0545|       const report = await runWorker(id, [
0546|         { role: 'prices', fileName: 'prices.csv', text: [PRICE_HEADER, ...rows].join('\n') },
0547|         { role: 'intraday', fileName: 'intraday.csv', text: intraday },
0548|       ]);
0549|       const session = byCategory(report, 'SESSION', 'X')[0];
0550|       expect(session?.status).toBe('INDETERMINATE');
0551|       const refs = [
0552|         ...session!.supportingEvidence.flatMap((e) => e.rowRefs),
0553|         ...session!.counterEvidence.flatMap((e) => e.rowRefs),
0554|       ];
0555|       // The dropped competing daily bar (physical row 3) is cited.
0556|       expect(refs).toContainEqual({ file: 'prices:prices.csv', row: 3 });
0557|     }
0558|   });
0559| });
0560| 
0561| describe('M-04 whole-file rejection evidence', () => {
0562|   it('an over-limit actions file marks split hypotheses as lacking action input', async () => {
0563|     const prices = [PRICE_HEADER,
0564|       'X,2026-03-09,100,100,100,100,100,1',
0565|       'X,2026-03-10,50,50,50,50,50,2'].join('\n');
0566|     const actions = [ACTION_HEADER, 'X,2026-03-10,stock_split,,2,1',
0567|       ...Array.from({ length: 10000 }, () => 'X,2026-03-10,cash_dividend,2,,')].join('\n');
0568|     const report = await runWorker('m04', [
0569|       { role: 'prices', fileName: 'prices.csv', text: prices },
0570|       { role: 'actions', fileName: 'actions.csv', text: actions },
0571|     ]);
0572|     expect(report.findings.some((f) => f.code === 'TOO_MANY_ROWS')).toBe(true);
0573|     const split = byCategory(report, 'SPLIT', 'X')[0];
0574|     expect(split).toBeDefined();
0575|     expect(split!.status).not.toBe('CONSISTENT');
0576|     const missing = split!.missingEvidence.join(' ');
0577|     // The hypothesis must not assert that no record exists when the
0578|     // actions file was rejected unread.
0579|     expect(missing).toMatch(/unavailable|rejected|over.*limit|TOO_MANY_ROWS/i);
0580|   });
0581| });
0582| 
0583| describe('M-05 reliable date must bound unattributable cash propagation', () => {
0584|   it('dropped cash row dated after the interval does not downgrade it', async () => {
0585|     const report = await runWorker('m05', [
0586|       {
0587|         role: 'prices', fileName: 'prices.csv',
0588|         text: [PRICE_HEADER,
0589|           'X,2026-03-09,100,100,100,100,98,1',
0590|           'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0591|       },
0592|       {
0593|         role: 'actions', fileName: 'actions.csv',
0594|         text: [ACTION_HEADER,
0595|           'X,2026-03-10,cash_dividend,2,,',
0596|           ',2026-03-11,cash_dividend,2,,'].join('\n'),
0597|       },
0598|     ]);
0599|     const dist = byCategory(report, 'DISTRIBUTION', 'X')
0600|       .find((f) => f.eventDate === '2026-03-10');
0601|     expect(dist?.status).toBe('CONSISTENT');
0602|   });
0603| });
0604| 
0605| describe('M-06 unattributable split row evidence wording', () => {
0606|   it('missingEvidence does not claim the row is certainly inside the interval', async () => {
0607|     const report = await runWorker('m06', [
0608|       {
0609|         role: 'prices', fileName: 'prices.csv',
0610|         text: [PRICE_HEADER,
0611|           'X,2026-03-09,100,100,100,100,98,1',
0612|           'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0613|       },
0614|       {
0615|         role: 'actions', fileName: 'actions.csv',
0616|         text: [ACTION_HEADER,
0617|           'X,2026-03-10,cash_dividend,2,,',
0618|           'X,xxx,stock_split,,x,1'].join('\n'),
0619|       },
0620|     ]);
0621|     const dist = byCategory(report, 'DISTRIBUTION', 'X')[0];
0622|     expect(dist?.status).toBe('INDETERMINATE');
0623|     expect(dist!.missingEvidence.join(' ')).not.toContain('inside the observation interval were dropped');
0624|   });
0625| });
0626| 
0627| describe('M-07 manifest row count for blank-but-erroneous records', () => {
0628|   it('an unterminated lone quote counts as a data record', async () => {
0629|     const report = await runWorker('m07', [
0630|       {
0631|         role: 'prices', fileName: 'prices.csv',
0632|         text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,2'].join('\n'),
0633|       },
0634|       {
0635|         role: 'intraday', fileName: 'intraday.csv',
0636|         text: [INTRA_HEADER,
0637|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0638|           '"'].join('\n'),
0639|       },
0640|     ]);
0641|     const entry = report.inputManifest.find((e) => e.role === 'intraday');
0642|     expect(entry?.rowCount).toBe(2);
0643|     expect(validateAuditReportShape(report)).toEqual([]);
0644|   });
0645| });
0646| 
0647| describe('M-10 signed integer classification (coordinator elevation of Astra observation)', () => {
0648|   it('volume=-1 is a parsed domain violation (CONFIRMED), not a parse failure', async () => {
0649|     const report = await runWorker('m10', [
0650|       {
0651|         role: 'prices', fileName: 'prices.csv',
0652|         text: [PRICE_HEADER, 'X,2026-03-10,50,50,50,50,50,-1'].join('\n'),
0653|       },
0654|     ]);
0655|     const validation = report.findings.find((f) => f.category === 'VALIDATION');
0656|     expect(validation?.code).toBe('INVALID_VOLUME');
0657|     expect(validation?.status).toBe('CONFIRMED_INCONSISTENCY');
0658|   });
0659| });
0660| 75:  it('extra leading cell must not misattribute a dropped price row to another symbol', async () => {
0661| 92:    expect(finding).toBeDefined();
0662| 93:    expect(finding!.status).not.toBe('CONSISTENT');
0663| 96:  it('extra date-like cell must not move a dropped price row outside the window', async () => {
0664| 111:    expect(finding).toBeDefined();
0665| 112:    expect(finding!.status).not.toBe('CONSISTENT');
0666| 117:  it('dropped price row before a full pre window does not downgrade the split', async () => {
0667| 127:    expect(splitFinding(report)?.status).toBe('CONSISTENT');
0668| 130:  it('dropped price row inside a short pre-window span downgrades the split', async () => {
0669| 145:    expect(splitFinding(report)?.status).toBe('INDETERMINATE');
0670| 148:  it('dropped cash row after the interval does not downgrade the interval conclusion', async () => {
0671| 165:    expect(first?.status).toBe('CONSISTENT');
0672| 168:  it('dropped split record on the prevRow date does not downgrade the distribution', async () => {
0673| 187:    expect(dist?.status).toBe('CONSISTENT');
0674| 192:  it('split confirmation downgrades to SUSPECTED when a window price row was dropped', async () => {
0675| 207:    expect(splitFinding(report)?.status).toBe('SUSPECTED_ANOMALY');
0676| 210:  it('distribution confirmation downgrades to SUSPECTED when an interval price row was dropped', async () => {
0677| 228:    expect(distFindings(report)[0]?.status).toBe('CONFIRMED_INCONSISTENCY');
0678| 245:    expect(distFindings(withDropped)[0]?.status).toBe('SUSPECTED_ANOMALY');
0679| 250:  it('INVALID_OHLC price row inside the split window downgrades like a parse drop', async () => {
0680| 260:    expect(splitFinding(report)?.status).toBe('INDETERMINATE');
0681| 262:    expect(validation?.status).toBe('CONFIRMED_INCONSISTENCY');
0682| 276:  it('dropped intraday row with calendar-invalid session_date downgrades only its symbol', async () => {
0683| 285:    expect(sessionFindings(report, 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0684| 286:    expect(sessionFindings(report, 'Y')[0]?.status).toBe('CONSISTENT');
0685| 289:  it('dropped daily bar leaves the session check INDETERMINATE, never CONSISTENT', async () => {
0686| 300:    expect(sessionFindings(report, 'X')[0]?.status).toBe('INDETERMINATE');
0687| 303:  it('unattributable dropped action row downgrades distribution checks of every symbol', async () => {
0688| 321:    expect(distFindings(report, 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0689| 322:    expect(distFindings(report, 'Y').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0690| 325:  it('dropped price row for X does not downgrade the Y split check', async () => {
0691| 339:    expect(splitFinding(report, 'X')?.status).toBe('INDETERMINATE');
0692| 340:    expect(splitFinding(report, 'Y')?.status).toBe('CONSISTENT');
0693| 345:  it('unterminated quote in the symbol field makes the action row unattributable', async () => {
0694| 361:    expect(validation).toBeDefined();
0695| 362:    expect(distFindings(report).every((f) => f.status !== 'CONSISTENT')).toBe(true);
0696| 363:    expect(validateAuditReportShape(report)).toEqual([]);
0697| 366:  it('malformed quote on the amount field keeps symbol/date attribution', async () => {
0698| 384:    expect(distFindings(report, 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0699| 385:    expect(distFindings(report, 'Y')[0]?.status).toBe('CONSISTENT');
0700| 388:  it('BOM + CRLF + quoted CRLF keep physical row numbers', async () => {
0701| 404:    expect(validation).toBeDefined();
0702| 406:    expect(refs).toContainEqual({ file: 'prices:prices.csv', row: 5 });
0703| 407:    expect(validateAuditReportShape(report)).toEqual([]);
0704| 410:  it('empty prices file and header-only actions file fail closed without crashing', async () => {
0705| 415:    expect(report.findings.some((f) => f.code === 'EMPTY_FILE')).toBe(true);
0706| 416:    expect(report.findings.every((f) => f.status !== 'CONSISTENT')).toBe(true);
0707| 417:    expect(validateAuditReportShape(report)).toEqual([]);
0708| 422:  it('every RowRef resolves to exactly one manifest entry', async () => {
0709| 442:    expect(new Set(identities).size).toBe(3);
0710| 447:    expect(allRefs.length).toBeGreaterThan(0);
0711| 449:      expect(identities.filter((id) => id === ref.file)).toHaveLength(1);
0712| 454:    expect(sessionIssue).toBeDefined();
0713| 456:    expect(refs).toContainEqual({ file: 'intraday:same.csv', row: 3 });
0714| 457:    expect(validateAuditReportShape(report)).toEqual([]);
0715| 462:  it('theoretical cumulative breaks when an interval endpoint may be displaced', async () => {
0716| 485:    expect(second).toBeDefined();
0717| 487:    expect(total?.cumulativeTheoreticalMultiplier).toBeUndefined();
0718| 54:  it('a ragged record marks every attribution field unreliable', () => {
0719| 58:    expect(result.droppedRows).toHaveLength(1);
0720| 60:    expect(dropped.code).toBe('RAGGED_ROW');
0721| 61:    expect(dropped.reliableSymbol).toBe(false);
0722| 62:    expect(dropped.reliableDate).toBe(false);
0723| 63:    expect(dropped.symbol).toBeUndefined();
0724| 64:    expect(dropped.date).toBeUndefined();
0725| 67:  it('two malformed fields are both unreliable while a clean field stays reliable', () => {
0726| 71:    expect(result.droppedRows).toHaveLength(1);
0727| 73:    expect(dropped.reliableSymbol).toBe(false);
0728| 74:    expect(dropped.reliableActionType).toBe(false);
0729| 75:    expect(dropped.reliableDate).toBe(true);
0730| 76:    expect(dropped.exDate).toBe('2026-03-10');
0731| 77:    expect(dropped.actionType).toBeUndefined();
0732| 80:  it('an unterminated quote yields one dropped record per swallowed line', () => {
0733| 89:    expect(result.rows).toHaveLength(1);
0734| 90:    expect(result.droppedRows.map((entry) => entry.row)).toEqual([3, 4, 5]);
0735| 91:    expect(result.droppedRows.every((entry) => entry.code === 'PARSE_UNTERMINATED_QUOTE')).toBe(true);
0736| 93:    expect(swallowed.reliableSymbol).toBe(false);
0737| 94:    expect(swallowed.reliableDate).toBe(false);
0738| 96:    expect(result.droppedRows[0]?.symbol).toBe('Y');
0739| 97:    expect(result.droppedRows[0]?.sessionDate).toBe('2026-03-10');
0740| 102:  it('a malformed session_date downgrades only its own symbol', async () => {
0741| 121:    expect(byCategory(report, 'SESSION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0742| 122:    expect(byCategory(report, 'SESSION', 'Y')[0]?.status).toBe('CONSISTENT');
0743| 125:  it('a dropped cash row with reliable symbol but unreliable date stays within its symbol', async () => {
0744| 143:    expect(byCategory(report, 'DISTRIBUTION', 'X').every((f) => f.status !== 'CONSISTENT')).toBe(true);
0745| 144:    expect(byCategory(report, 'DISTRIBUTION', 'Y')[0]?.status).toBe('CONSISTENT');
0746| 149:  it('a parse-dropped competing daily bar also makes the session INDETERMINATE', async () => {
0747| 164:    expect(session?.status).toBe('INDETERMINATE');
0748| 169:    expect(refs).toContainEqual({ file: 'prices:prices.csv', row: 3 });
0749| 170:    expect(session!.missingEvidence.join(' ')).toMatch(/ambiguous or missing/);
0750| 173:  it('an unavailable prices file still produces a report with INDETERMINATE checks', async () => {
0751| 185:    expect(report.findings.some((f) => f.code === 'MISSING_REQUIRED_COLUMN')).toBe(true);
0752| 187:    expect(split?.status).toBe('INDETERMINATE');
0753| 188:    expect(split!.missingEvidence.join(' ')).toMatch(/prices file is unavailable \(MISSING_REQUIRED_COLUMN\)/i);
0754| 189:    expect(report.findings.every((f) => f.status !== 'CONSISTENT')).toBe(true);
0755| 190:    expect(validateAuditReportShape(report)).toEqual([]);
0756| 195:  it('pure blank lines are not counted but dropped records are', () => {
0757| 204:    expect(result.rows).toHaveLength(1);
0758| 205:    expect(result.droppedRows).toHaveLength(1);
0759| 206:    expect(result.dataRowCount).toBe(2);
0760| 209:  it('an unterminated span counts once per physical line it covers', () => {
0761| 217:    expect(result.dataRowCount).toBe(result.rows.length + result.droppedRows.length);
0762| 218:    expect(result.dataRowCount).toBe(3);
0763| 221:  it('split_num=-2 is a parsed domain violation (INVALID_SPLIT_RATIO, CONFIRMED)', async () => {
0764| 233:    expect(validation?.status).toBe('CONFIRMED_INCONSISTENCY');
0765| 236:  it('volume=+5 parses as a valid volume and volume=5.0 stays INVALID_NUMBER', async () => {
0766| 243:    expect(ok.findings.some((f) => f.category === 'VALIDATION')).toBe(false);
0767| 248:    expect(bad.rows).toEqual([]);
0768| 249:    expect(bad.issues.map((issue) => issue.code)).toContain('INVALID_NUMBER');
0769| --- -	2026-12-13 05:10:52.093207682 +0000
0770| +++ tests/unit/repro-r3-astra.test.ts	2026-12-13 05:09:51.868258326 +0000
0771| @@ -1,3 +1,5 @@
0772| +// Migrated from evidence/review/ after fix-3 turned every assertion green;
0773| +// assertions unchanged. Regression set for M-01..M-07 + M-10.
0774|  // T013 round 3: coordinator reproductions of Astra findings
0775|  // M-01..M-07 (evidence/review/astra_final_round3.md) plus M-10
0776|  // (signed-integer classification, from Astra's observation).
0777| --- -	2026-12-13 05:10:52.267915687 +0000
0778| +++ tests/unit/repro-r3-coordinator.test.ts	2026-12-13 05:09:51.868650294 +0000
0779| @@ -1,3 +1,5 @@
0780| +// Migrated from evidence/review/ after fix-3 turned every assertion green;
0781| +// assertions unchanged. Regression set for M-08/M-09 + propagation controls.
0782|  // T013 round 3 coordinator probes: droppedRows propagation matrix
0783|  // combinations + candidate defects spotted while reading the fix-2
0784|  // code. Assertions state spec-correct behaviour (PROJECT_BOOK
0785| 
0786| exec
0787| /bin/bash -lc "tail -22 /tmp/r4log; ls oracle; sed -n '839,1046p' evidence/review/astra_output_round3.txt|grep -v '"'^$'"'; grep -nEi 'unavail|swallow|reliab|untermin|ragged|ignorable|integer|line\\+|errors|headerRow' src/io/csv.ts; grep -nEi 'dropped|unavail|may fall|falls in|cumulativeBroken' src/core/{split-audit,distribution-audit,session-audit,audit}.ts src/worker/audit.worker.ts|sed -E 's/src\\/core\\/(.).*ts:/\\1:/'" in /home/hatch/workspace/p048-establishment-r4
0788|  succeeded in 267ms:
0789|    ❯ independent Python oracle parity (T003) (19)
0790|      × AA-01: oracle output equals the hand-derived expected values 284ms
0791|      × AA-02: oracle output equals the hand-derived expected values 131ms
0792|      × AA-03: oracle output equals the hand-derived expected values 188ms
0793|      × AA-04: oracle output equals the hand-derived expected values 194ms
0794|      × AA-05: oracle output equals the hand-derived expected values 208ms
0795|      × AA-06: oracle output equals the hand-derived expected values 186ms
0796|      × AA-07: oracle output equals the hand-derived expected values 220ms
0797|      × AA-08: oracle output equals the hand-derived expected values 192ms
0798|      × is deterministic: repeated oracle runs are byte-identical 208ms
0799|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 301ms
0800|      × orders bars by actual instant across differing UTC offsets 206ms
0801|      × keeps file order for bars sharing the same instant 186ms
0802|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 203ms
0803|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 274ms
0804|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 120ms
0805|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 191ms
0806|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 189ms
0807|      × never confirms a split without an action record (AA-03 guard) 120ms
0808|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 7903ms
0809|    ❯ split-like hypotheses (T006) (10)
0810|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 206ms
0811| README.md
0812| reference_math.py
0813| ### 6.1 数值约定
0814| -   所有价格、分配金额以十进制字符串解析；内部使用 `decimal.js`
0815|     或经独立审查的固定点整数表示，禁止先用二进制浮点解析后再声称精确。
0816| -   成交量用非负整数；拆股比例用正有理数 `split_num / split_den`。
0817| -   每个公式都记录 `formula_id`、口径和容差。
0818| -   任何容差只用于标记"支持/不支持"，不把市场价格的自然波动解释成数学恒等式。
0819| ### 6.2 拆股因子
0820| 定义拆股比例：
0821| \[ r = `\frac{\text{new shares}}{\text{old shares}}`{=tex} \]
0822| 对拆股日前、尚未调整的历史价格和成交量，转换到拆股后股数口径：
0823| \[ P\_{`\text{post-basis}`{=tex}} = `\frac{P_{\text{raw}}}{r}`{=tex},
0824| `\qquad`{=tex} V\_{`\text{post-basis}`{=tex}} =
0825| V\_{`\text{raw}`{=tex}}`\cdot `{=tex}r \]
0826| 若存在多个拆股，价格因子为所有适用拆股 `1/r_i`
0827| 的乘积，成交量因子为其倒数。
0828| -   `price_basis=UNADJUSTED`：将上述因子作为预期转换。
0829| -   `price_basis=SPLIT_ADJUSTED`：历史价格应已按 `1/r` 调整。
0830| -   `UNKNOWN`：只报告观察到的价格/成交量变化，不做"已一致"判定。
0831| **Split hypothesis：**
0832| 对事件日前后窗口使用中位数，而非只看单日收盘跳变。计算
0833| `pre_close_median / post_close_median`
0834| 与候选拆股比例的对数残差；成交量用
0835| `post_volume_median / pre_volume_median`
0836| 作弱佐证。成交量波动不能单独证实拆股。没有显式 action record
0837| 时，即使比例接近 2:1 或 4:1，也只能是 `SUSPECTED_ANOMALY`。
0838| 候选比例集冻结为常见正向/反向比例：`2, 3, 4, 5, 10, 20, 1/2, 1/3, 1/4, 1/5, 1/10, 1/20`。该集合用于产生候选，不代表完整覆盖所有公司行动。
0839| ### 6.3 现金分配与 `Adj Close`
0840| 定义观察到的调整因子：
0841| \[ F_t = `\frac{AdjClose_t}{Close_t}`{=tex} \]
0842| 若除息日为 `t`，前一交易日收盘价为 `P_{t-1}`，现金分配为
0843| `D`，常见价格调整乘数为：
0844| \[ m_D = 1 - `\frac{D}{P_{t-1}}`{=tex} \]
0845| 对相邻日期的观察因子，使用：
0846| \[ m\_{`\text{observed}`{=tex}} = `\frac{F_{t-1}}{F_t}`{=tex} \]
0847| 分别构造至少两种解释：
0848| -   普通现金分红单独计入：`D = ordinary_cash`；
0849| -   总现金分配计入：`D = ordinary_cash + capital_gain_distribution`。
0850| 若供应商的 `Dividends` 字段可能已包含资本利得分配，而 `Capital Gains`
0851| 又单列，则必须比较"只用 Dividends"与"Dividends 再加 Capital
0852| Gains"两种解释，防止重复计入。若字段语义未知，输出
0853| `INDETERMINATE`，不能强行选一种。
0854| 同一除息日多个现金分配按用户声明的字段语义合并后计算；不同日期的调整乘数按日期顺序累计。返还资本可作为独立事件显示，但
0855| MVP 不把它自动等同于普通现金分红。
0856| ### 6.4 交易时段重建
0857| intraday 每行必须包含 `session ∈ {pre, regular, post, unknown}`。
0858| 按 `symbol + session_date` 聚合：
0859| -   Open：该组第一条 bar 的 Open；
0860| -   High：High 最大值；
0861| -   Low：Low 最小值；
0862| -   Close：最后一条 bar 的 Close；
0863| -   Volume：Volume 求和。
0864| 分别计算： 1. `regular_only`：只取 `session=regular`； 2.
0865| `all_sessions`：取 `pre + regular + post`，但排除 `unknown`。
0866| 与日线 CSV 的 OHLCV 对比。若 regular-only 与日线相符而 all-session
0867| 不符，输出
0868| `SESSION_CONTAMINATION_SUSPECTED`。标签由用户/数据源提供；本产品不验证标签是否真实，也不自行推断半日市。
0869| ### 6.5 状态语义
0870|   ----------------------------------------------------------------------------------------------
0871|   状态                                精确定义
0872|   ----------------------------------- ----------------------------------------------------------
0873|   `CONFIRMED_INCONSISTENCY`           在明确口径和充分输入下，确定性公式被违反
0874|   `SUSPECTED_ANOMALY`                 启发式证据支持异常，但存在合理替代解释
0875|   `CONSISTENT`                        在声明口径和检查范围内未发现矛盾；不代表数据真实或完整
0876|   `INDETERMINATE`                     关键口径、事件记录、时段标签或数据不足，无法作出可靠判断
0877|   ----------------------------------------------------------------------------------------------
0878| 不允许把 `INDETERMINATE` 降级为 `CONSISTENT`，不允许把启发式候选升级为
0879| `CONFIRMED_INCONSISTENCY`。
0880| ### 7.4 报告 Schema
0881| `actionaudit.report/v1` 至少包含：
0882| -   `schema_version`、`app_version`、`created_at`；
0883| -   `input_manifest[]`：文件角色、名称、字节数、行数、SHA-256；
0884| -   `config`：价格/成交量/Adj Close/Dividends 口径和容差；
0885| -   `summary`：四态计数，不输出综合黑箱分数；
0886| -   `findings[]`：类型、状态、严重程度、公式、观测/预期、原始行号、支持证据、反证、替代解释和缺失证据；
0887| -   `limitations[]`：本次未覆盖的数据和假设；
0888| -   `raw_data_modified: false`。
0889| ## 8. 技术架构与模块划分
0890| ### 8.1 架构
0891| -   React + TypeScript + Vite 单页应用；
0892| -   单个 Dedicated Web Worker 负责 CSV 解析后的计算和审计；
0893| -   浏览器内存持有输入数据；WebCrypto 计算 SHA-256；
0894| -   SVG/Recharts 绘制时间轴；
0895| -   本地静态服务器只负责分发已构建静态文件；
0896| -   无后端、无数据库、无账号、无网络业务请求。
0897| ### 8.2 模块
0898|   模块                               责任
0899|   ---------------------------------- -----------------------------------
0900| ## 11. 最小验证实验与量化门槛
0901| 所有样本均为合成数据，不调用真实行情 API，不使用真人参与者。
0902| 1.  建立至少 8 个固定 fixture：clean split、split-adjusted、false
0903|     split-like move、cash dividend、capital-gain inclusion、unknown
0904|     distribution、session contamination、unknown session label。
0905| 2.  独立 oracle 对拆股与分配公式重算；TypeScript 核心实现不得调用
0906|     oracle。
0907| 3.  对每个 fixture 保存原始输入 CSV、预期 JSON 和公式推导。
0908| 4.  用固定种子生成至少 1,000 个边界/扰动案例，检查状态不会过度升级。
0909| 5.  同一输入、配置和 app version 必须产生确定性相同的 findings 内容。
0910| 验收指标：
0911|   -----------------------------------------------------------------------
0912|   指标                                                               门槛
0913|   ------------------------------ ----------------------------------------
0914|   固定数学 oracle                             100% fixture 与独立结果一致
0915|   Clean/unknown 负例                                     0 个被错误升级为
0916|                                                 `CONFIRMED_INCONSISTENCY`
0917|   未声明拆股记录                             0 个仅凭价格比例被确认为拆股
0918|   未知分配语义                                  100% 保持 `INDETERMINATE`
0919|                                                        或明确的条件性结果
0920|   Session 标签缺失                      不给出 regular-session 已验证结论
0921|   输入追溯                       100% findings 能映射到原始文件哈希和行号
0922|   确定性                                  同输入/配置 findings 字节级一致
0923|   运行性能                       50,000 日线行 ≤5 秒；250,000 intraday 行
0924|                                                       ≤8 秒（目标机实测）
0925|   隐私                                 审计期间 0 外部网络请求；0 遥测；0
0926|                                                              持久化源数据
0927|   原始数据                                                 0 次修改或覆盖
0928|   -----------------------------------------------------------------------
0929| 性能门槛是目标，不是已测成绩。浏览器和 VM 环境必须在 T001 记录。
0930| ## 12. 隐私、安全与许可证
0931| -   只在浏览器内存中解析；不上传、不遥测、不写持久化浏览器存储。
0932| -   输入文件名、哈希和行号可以进入导出报告；源行摘录由用户显式选择。
0933| -   HTML 导出必须转义用户输入；CSV 导出对 `= + - @`
0934|     等公式起始字符做安全处理。
0935| -   禁止外部脚本、CDN、远程字体、第三方分析 SDK。
0936| -   项目许可证 MIT；依赖只允许 MIT/BSD/Apache-2.0 等与 MIT 兼容的许可。
0937| -   不复制 GPL-3.0-only 的 QuantSkills
0938|     实现，也不复制任何未核实许可的仓库代码。
0939| -   不随项目分发真实市场数据、供应商
0940|     CSV、行情截图或受许可限制的公告全文；演示数据全部自行生成。
0941| -   用户导入数据只由用户自行负责其数据使用许可；产品不提供再分发功能。
0942| ## 13. 风险与最大反对意见
0943| ## 0. 不可变施工决策
0944| 1.  **产品范围以 `PROJECT_BOOK.md` 为唯一权威。**
0945|     如计划与项目书冲突，先停工并提交 ADR，不得由施工 Agent 自行解释。
0946| 2.  只实现日线 OHLCV + 公司行动 CSV 的审计；intraday
0947|     为可选输入，只做带显式 `pre/regular/post/unknown` 标签的聚合对照。
0948| 3.  **不抓取数据、不调用 API、不自动修复。** 禁止
0949|     yfinance、Massive、PandaData 运行时联网；禁止
0950|     LLM/GPU/账号/数据库/遥测。
0951| 4.  输入原始字节永不修改。所有计算只产生报告；原始文件
0952|     SHA-256、字节数、行号必须可追溯。
0953| 5.  未知价格口径、成交量口径、分配字段语义或 session 标签不得判为
0954|     `CONSISTENT`。
0955| 6.  无显式公司行动记录的 split-like 价格跳变最多为
0956|     `SUSPECTED_ANOMALY`，不能确认为拆股。
0957| 7.  现金分红、资本利得分配、返还资本和未知现金分配必须区分；禁止把
0958|     `Dividends` 和 `Capital Gains` 机械相加而不先确认字段语义。
0959| 8.  任何 findings
0960|     都必须含支持证据、反证、替代解释、缺失证据和原始行号；不输出不可解释的总分。
0961| 40:// Fix-3 M-10: a signed integer is a parsed value, not a parse
0962| 44:const INTEGER_PATTERN = /^[+-]?\d+$/;
0963| 78:  /** Field the error occurred in; its recovered value is unreliable. */
0964| 89:   * can mark every polluted field unreliable. An unterminated quote
0965| 90:   * adds its own error and sets unterminatedFieldIndex.
0966| 92:  errors: TokenizerError[];
0967| 93:  /** Field index of an unterminated quote; it and every later field are swallowed. */
0968| 94:  unterminatedFieldIndex?: number;
0969| 96:   * Physical lines after startLine swallowed by an unterminated quote
0970| 98:   * unreliable attribution, so swallowed input never vanishes silently.
0971| 100:  swallowedLines: number[];
0972| 104: * The tokenizer error a record is reported under: an unterminated quote
0973| 105: * outranks malformed trailing quotes (it also swallows the file tail);
0974| 106: * otherwise the first malformed field. All errors still mark their
0975| 107: * fields unreliable for attribution.
0976| 110:  return record.errors.find((entry) => entry.code === 'PARSE_UNTERMINATED_QUOTE')
0977| 111:    ?? record.errors[0]!;
0978| 145: * - a quoted field unterminated at EOF carries a
0979| 146: *   PARSE_UNTERMINATED_QUOTE error on its record;
0980| 157:      errors: [],
0981| 158:      swallowedLines: [],
0982| 170:    const errors: TokenizerError[] = [];
0983| 171:    let unterminatedFieldIndex: number | undefined;
0984| 172:    let swallowedLines: number[] = [];
0985| 201:          unterminatedFieldIndex = cells.length;
0986| 202:          errors.push({
0987| 203:            code: 'PARSE_UNTERMINATED_QUOTE', message: 'Quoted field unterminated',
0988| 206:          // Fix-3 M-02: report every physical line the unterminated
0989| 207:          // field swallowed. The line at EOF counts only when it holds
0990| 209:          // empty final line that is not a swallowed record.
0991| 211:          const lastSwallowedLine = lastChar === '\n' || lastChar === '\r' ? line - 1 : line;
0992| 212:          swallowedLines = [];
0993| 213:          for (let swallowed = startLine + 1; swallowed <= lastSwallowedLine; swallowed += 1) {
0994| 214:            swallowedLines.push(swallowed);
0995| 223:            errors.push({
0996| 247:        records.push({ cells, startLine, errors, unterminatedFieldIndex, swallowedLines });
0997| 254:          records.push({ cells, startLine, errors, unterminatedFieldIndex, swallowedLines });
0998| 262:      records.push({ cells, startLine, errors, unterminatedFieldIndex, swallowedLines });
0999| 264:        records.push({ cells: [''], startLine: line, errors: [], swallowedLines: [] });
1000| 325:  result.unavailableCode = 'FILE_TOO_LARGE';
1001| 422:    result.unavailableCode = 'EMPTY_FILE';
1002| 430:    result.unavailableCode = 'EMPTY_FILE';
1003| 433:  if (headerRecord.errors.length > 0) {
1004| 439:    result.unavailableCode = primary.code;
1005| 445:  // Fix-3 M-07: counting and per-row processing share one ignorable
1006| 449:  // (an unterminated record counts once per physical line it spans,
1007| 453:  const isIgnorable = (record: TokenizedRecord): boolean =>
1008| 454:    record.errors.length === 0 && isBlank(record.cells);
1009| 458:    if (isIgnorable(record)) continue;
1010| 460:    result.dataRowCount += 1 + record.swallowedLines.length;
1011| 466:    result.unavailableCode = 'MULTI_LAYER_HEADER';
1012| 471:    result.unavailableCode = 'TOO_MANY_ROWS';
1013| 477:    // Header structure rejection: the file as a whole is unavailable
1014| 479:    result.unavailableCode = result.issues.find((issue) => issue.severity === 'ERROR')?.code
1015| 512:    detail?: { tokenized?: TokenizedRecord; swallowed?: boolean },
1016| 514:    // Fix-3 per-field reliability (M-01/M-08): a field's recovered
1017| 517:    // unterminated quote swallows it, when the record is ragged
1018| 519:    // guesswork), or when the whole physical line was swallowed.
1019| 520:    // Fields untouched by any of these keep their own reliability.
1020| 521:    // An unterminated record's shortfall is explained by the quote
1021| 522:    // swallowing delimiters at a known position, so fields before
1022| 523:    // the unterminated field stay aligned as written; the swallowed
1023| 524:    // lines carry the unknown tail as fully unreliable records.
1024| 525:    const alignmentUnreliable = detail?.swallowed === true
1025| 527:        && detail?.tokenized?.unterminatedFieldIndex === undefined);
1026| 529:      if (alignmentUnreliable) return false;
1027| 534:      if (tokenized.unterminatedFieldIndex !== undefined
1028| 535:        && columnIndex >= tokenized.unterminatedFieldIndex) return false;
1029| 536:      return !tokenized.errors.some((entry) => entry.fieldIndex === columnIndex);
1030| 543:    let reliableSymbol = false;
1031| 546:      reliableSymbol = fieldClean('symbol') && value !== undefined;
1032| 547:      symbol = reliableSymbol ? value : undefined;
1033| 548:    } else if (!alignmentUnreliable && options.defaultSymbol?.trim()) {
1034| 550:      reliableSymbol = true;
1035| 555:    const reliableDate = fieldClean(dateField) && dateValue !== undefined;
1036| 559:    const reliableActionType = schema.role === 'actions'
1037| 567:      date: schema.role === 'prices' && reliableDate ? dateValue : undefined,
1038| 568:      sessionDate: schema.role === 'intraday' && reliableDate ? dateValue : undefined,
1039| 569:      exDate: schema.role === 'actions' && reliableDate ? dateValue : undefined,
1040| 570:      ...(reliableActionType ? { actionType: actionTypeValue } : {}),
1041| 571:      reliableSymbol,
1042| 572:      reliableDate,
1043| 573:      reliableActionType,
1044| 581:    if (tokenized.errors.length === 0 && isBlank(cells)) continue;
1045| 583:    if (tokenized.errors.length > 0) {
1046| 584:      // Fix-2 N-11: a malformed or unterminated quote drops only its
1047| 587:      // M-02: an unterminated quote keeps CSV semantics (content runs
1048| 588:      // to EOF), but every swallowed physical line also becomes a
1049| 589:      // dropped record with fully unreliable attribution, so the
1050| 590:      // swallowed input propagates conservatively instead of
1051| 591:      // vanishing. The PARSE_UNTERMINATED_QUOTE issue stays anchored
1052| 596:      for (const swallowedLine of tokenized.swallowedLines) {
1053| 597:        noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
1054| 602:      record.error('RAGGED_ROW', `The row has ${cells.length} cells. The header has ${header.length} columns.`);
1055| 603:      noteDropped(cells, sourceRow, 'RAGGED_ROW');
1056| 670:  integer(field: 'volume' | 'split_num' | 'split_den'): bigint | undefined {
1057| 674:    if (value.length <= 64 && INTEGER_PATTERN.test(value)) return BigInt(value);
1058| 675:    // Fix-2 N-06 + fix-3 M-10: an unparseable integer (non-numeric
1059| 678:    // violation. A signed integer parses successfully; INVALID_VOLUME /
1060| 684:      `${field} must be an integer (optional sign followed by digits). Received ${describeValue(value)}.`,
1061| 731:    const volume = this.integer('volume');
1062| 756:    const splitNum = record.integer('split_num');
1063| 757:    const splitDen = record.integer('split_den');
1064| 799:    result.unavailableCode = 'INVALID_UTF8';
1065| s:8:  affectingCertainty, droppedSymbolExcluded,
1066| s:9:  type AffectingDroppedRow,
1067| s:10:  type AuditConfig, type AuditStatus, type CorporateAction, type DroppedRow, type EvidenceItem,
1068| s:104:  /** Dropped rows falling inside the judged window (fix-2 N-13/N-14/N-15). */
1069| s:105:  droppedRowRefs: RowRef[];
1070| s:185: * Fix-2 dropped-row downgrade (downgrade only, never upgrade): a check
1071| s:190:export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
1072| s:197: * Whether a dropped row dated `date` would have fallen inside the judged
1073| s:217: * Dropped rows bearing on one split window (fix-2, scoped by the
1074| s:219: * window (N-15), dropped split records whose ex-date the window
1075| s:220: * covers (N-13), and dropped action rows of unrecognized or
1076| s:230:function affectingDroppedRows(
1077| s:235:  droppedPrices: readonly DroppedRow[],
1078| s:236:  droppedActions: readonly DroppedRow[],
1079| s:237:): AffectingDroppedRow[] {
1080| s:238:  const affecting: AffectingDroppedRow[] = [];
1081| s:239:  for (const entry of droppedPrices) {
1082| s:240:    if (droppedSymbolExcluded(entry, symbol)) continue;
1083| s:247:  for (const entry of droppedActions) {
1084| s:253:    if (droppedSymbolExcluded(entry, symbol)) continue;
1085| s:263:function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
1086| s:264:  return dropped.map(({ entry }) => `${entry.code} at row ${entry.row}`).join('; ');
1087| s:272:function windowCoverageText(dropped: readonly AffectingDroppedRow[]): string {
1088| s:273:  return dropped.every(({ certain }) => certain)
1089| s:275:    : 'may fall in the judged window (attribution unknown)';
1090| s:330:  dropped: readonly AffectingDroppedRow[] = [],
1091| s:331:  pricesUnavailableCode?: string,
1092| s:391:  const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1093| s:392:  if (dropped.length > 0) {
1094| s:394:      formulaId: 'SPLIT.DROPPED_ROWS',
1095| s:395:      observed: droppedEvidenceText(dropped),
1096| s:396:      rowRefs: droppedRowRefs,
1097| s:398:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
1098| s:410:  if (dropped.length > 0) {
1099| s:412:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
1100| s:413:      + `and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}); `
1101| s:420:  if (pricesUnavailableCode !== undefined) {
1102| s:422:      `The prices file is unavailable (${pricesUnavailableCode}); `
1103| s:438:    symbol, exDate, actionRef, factor, preRowRefs, postRowRefs, droppedRowRefs,
1104| s:441:    conclusion: dropped.length > 0 ? downgradeForDroppedRows(baseConclusion) : baseConclusion,
1105| s:450:  droppedPrices: readonly DroppedRow[] = [],
1106| s:451:  droppedActions: readonly DroppedRow[] = [],
1107| s:457:    affectingDroppedRows(action.symbol, window.pre, window.post, {}, droppedPrices, droppedActions),
1108| s:463:  droppedPrices: readonly DroppedRow[] = [],
1109| s:464:  droppedActions: readonly DroppedRow[] = [],
1110| s:465:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
1111| s:494:      affectingDroppedRows(action.symbol, window.pre, window.post, bounds, droppedPrices, droppedActions),
1112| s:495:      unavailableFiles.prices,
1113| s:561:  actionsUnavailableCode?: string;
1114| s:565:  /** Dropped rows falling inside the judged window (fix-2). */
1115| s:566:  droppedRowRefs: RowRef[];
1116| s:646:  droppedPrices: readonly DroppedRow[] = [],
1117| s:647:  droppedActions: readonly DroppedRow[] = [],
1118| s:679:    affectingDroppedRows(
1119| s:680:      current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
1120| s:700:    droppedRowRefs: check.droppedRowRefs,
1121| s:715:  droppedPrices: readonly DroppedRow[] = [],
1122| s:716:  droppedActions: readonly DroppedRow[] = [],
1123| s:717:  actionsUnavailableCode?: string,
1124| s:784:  // usable record is available because the file is unavailable.
1125| s:787:    observed: actionsUnavailableCode !== undefined
1126| s:788:      ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
1127| s:791:    explanation: actionsUnavailableCode !== undefined
1128| s:792:      ? 'The actions file is unavailable, so no usable corporate action record can be '
1129| s:798:    actionsUnavailableCode !== undefined
1130| s:800:        + `(the actions file is unavailable: ${actionsUnavailableCode}); `
1131| s:830:      'Volume corroboration is unavailable because a window median volume is zero or missing.',
1132| s:841:  // Fix-2: dropped rows inside the hypothesis window downgrade like any
1133| s:844:  const dropped = affectingDroppedRows(
1134| s:850:    droppedPrices, droppedActions,
1135| s:852:  const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1136| s:853:  if (dropped.length > 0) {
1137| s:855:      formulaId: 'SPLIT.DROPPED_ROWS',
1138| s:856:      observed: droppedEvidenceText(dropped),
1139| s:857:      rowRefs: droppedRowRefs,
1140| s:859:        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
1141| s:863:      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
1142| s:864:      + `and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}); `
1143| s:882:    actionsUnavailableCode,
1144| s:885:    droppedRowRefs,
1145| s:888:    conclusion: downgradeForDroppedRows(
1146| s:908:  droppedPrices: readonly DroppedRow[] = [],
1147| s:909:  droppedActions: readonly DroppedRow[] = [],
1148| s:910:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
1149| s:935:        rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
1150| s:936:        unavailableFiles.actions,
1151| s:953:          droppedPrices,
1152| s:954:          droppedActions,
1153| d:5:import { downgradeForDroppedRows } from './split-audit';
1154| d:7:  affectingCertainty, droppedSymbolExcluded,
1155| d:8:  type AffectingDroppedRow,
1156| d:9:  type AuditConfig, type AuditStatus, type CorporateAction, type DroppedRow,
1157| d:61:  /** mObserved with in-interval split factors stripped (R-02); equals mObserved when no split falls in the interval. */
1158| d:68:  /** Action rows dropped before the audit that bear on this check (R-05). */
1159| d:69:  droppedActionRefs: RowRef[];
1160| d:70:  /** Price rows dropped inside this check's observation interval (fix-2 N-15). */
1161| d:71:  droppedPriceRefs: RowRef[];
1162| d:350: * "falls in the interval"; coverage resting on an unreliable field
1163| d:351: * "may fall in the interval (attribution unknown)".
1164| d:353:function intervalCoverageText(dropped: readonly AffectingDroppedRow[]): string {
1165| d:354:  return dropped.every(({ certain }) => certain)
1166| d:355:    ? 'falls in the interval'
1167| d:356:    : 'may fall in the interval (attribution unknown)';
1168| d:363:  droppedAffecting: readonly AffectingDroppedRow[],
1169| d:364:  droppedSplitsAffecting: readonly AffectingDroppedRow[],
1170| d:365:  droppedPricesAffecting: readonly AffectingDroppedRow[],
1171| d:367:  pricesUnavailableCode?: string,
1172| d:369:  const dropped = droppedAffecting.map(({ entry }) => entry);
1173| d:370:  const droppedSplits = droppedSplitsAffecting.map(({ entry }) => entry);
1174| d:371:  const droppedPrices = droppedPricesAffecting.map(({ entry }) => entry);
1175| d:373:  // Fix-2 N-03: a synthetic group whose cash rows were all dropped has
1176| d:374:  // no surviving action rows; its evidence cites the dropped rows
````

