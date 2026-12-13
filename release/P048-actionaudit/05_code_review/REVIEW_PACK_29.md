## evidence/review/astra_output_round2.txt (part 4/4)
SHA-256: 94644aad8289960c3c055b21d08b3473d34f49e0c7e83fc72c5c38932bc74b3b
Bytes: 298154
Lines: 4979
Part: 4/4, lines 4307-4979

````text
4307| `clusterEvents` 使用整个区间的有效事件，而 `buildCheck` 只接收 `droppedFor(group)`。因此两个使用相同观察乘数的检查，可以得到不同的输入完整性判断。
4308| 
4309| **本地行为测试**
4310| 
4311| - 周五 Close 为 100，AdjClose 为 98。
4312| - 周一 Close 为 100，AdjClose 为 100。
4313| - 周六现金分配 2。
4314| - 周日现金分配金额缺失。
4315| - 声明全部相关口径，采用 ORDINARY_ONLY。
4316| 
4317| 静态推导结果为周六检查可能返回 CONSISTENT，周日合成检查返回 INDETERMINATE。两者均使用同一个 `0.98` 观察乘数。
4318| 
4319| **期望行为**：依据 §6.3、§6.5、计划 §0，同一区间全部成员应共享缺失事实，均降 INDETERMINATE，并引用周日被删行。
4320| 
4321| **建议**：在生成区间后聚合、去重 droppedRows，再传入每个成员检查及累计逻辑。
4322| 
4323| ---
4324| 
4325| ### N-02 · P0 · 日期或 symbol 无法可靠提取时，保守降级不完整
4326| 
4327| **位置**：`src/io/csv.ts:41,436–455,514–518,551–562`；`src/core/session-audit.ts:445–460`；`src/core/distribution-audit.ts:706–727`
4328| 
4329| **触发条件**
4330| 
4331| `rawDate` 只检查日期字符串形状，正式日期解析还检查实际日历。另一个差异是 droppedRows 提取 symbol 时始终允许回退至 defaultSymbol，正式解析在已经映射 symbol 列时要求该单元格有值。
4332| 
4333| **本地行为测试 A**
4334| 
4335| 同一 symbol 具有一组可完全匹配日线的 regular bars，另有一条 `session_date=2026-02-30` 的记录。
4336| 
4337| 该记录正式解析失败，但 droppedRows 可以保留 `2026-02-30`，创建单独的无效日期组。其他有效日期不会收到无法归属的缺失标记。
4338| 
4339| **本地行为测试 B**
4340| 
4341| 设置 defaultSymbol 为 AAA，显式映射 symbol 列。输入 BBB 的完整 session，以及一条 symbol 为空的记录。
4342| 
4343| 正式解析报告 MISSING_SYMBOL，droppedRows 却可能将该行归给 AAA。BBB 组仍可能获得 CONSISTENT。
4344| 
4345| **期望行为**：依据 §6.4、§6.5、计划 §0，不能可靠识别日期或证券时，应执行与无法归属行一致的保守处理。只有确实使用默认证券映射时才能直接归入 defaultSymbol。
4346| 
4347| ---
4348| 
4349| ### N-03 · P1 · 全部现金行被删的合成组可能生成空证据引用
4350| 
4351| **位置**：`src/core/distribution-audit.ts:329,433–445,527–535,649,716–718`；`src/core/evidence.ts:60–74,262–280`；`src/core/types.ts:340–343`
4352| 
4353| **触发条件**
4354| 
4355| 某日期所有现金记录均因缺失金额或格式错误被删除。
4356| 
4357| 创建的合成组具有 `actions: []`，因此 `actionRefs=[]`。`DIST.ACTION_RECORD` 使用该空数组，组装 finding 时传给 `ensureEvidence` 的 fallback 同样为空。
4358| 
4359| **本地行为测试**
4360| 
4361| 输入两日有效价格和一条缺失 cash_amount 的现金分配。检查生成的 DISTRIBUTION finding 及 `validateAuditReportShape(report)`。
4362| 
4363| 静态推导应得到 INDETERMINATE，并存在引用被删行的反证，但同时至少一项 `rowRefs` 仍为空。
4364| 
4365| **期望行为**：依据 §7.4，报告中的证据引用满足冻结结构。合成组应以 droppedActionRefs 作为来源，并明确说明原始记录被删除。
4366| 
4367| 该问题中 finding 尚存在其他可用来源，因此按报告结构验收缺陷计 P1。
4368| 
4369| ---
4370| 
4371| ### N-04 · P0 · 未声明 priceBasis 的分配偏差仍可被确认
4372| 
4373| **位置**：`src/core/distribution-audit.ts:279–312,627–629`
4374| 
4375| **触发条件**
4376| 
4377| Adj Close 和 Dividends 语义明确，priceBasis 为 UNKNOWN，TOTAL 不匹配。
4378| 
4379| 代码只在 TOTAL 匹配时检查 priceBasis。DOUBLE_COUNT、ORDINARY_ONLY 及普通不匹配分支仍直接返回 CONFIRMED_INCONSISTENCY。
4380| 
4381| **本地行为测试**
4382| 
4383| - P_prev = 100。
4384| - 普通现金分配为 2。
4385| - `m_observed = 0.95`。
4386| - `adjCloseSemantics=TOTAL_RETURN_ADJUSTED`。
4387| - `dividendsFieldSemantics=ORDINARY_ONLY`。
4388| - `priceBasis=UNKNOWN`。
4389| 
4390| 理论 TOTAL 为 0.98。代码将进入最终确认分支。
4391| 
4392| **期望行为**：依据 §6.3、§6.5 和 §11，D 与 P_prev 是否具有共同价格口径尚未确认时，保留条件性偏差证据，不产生确定性确认。
4393| 
4394| **与 R-09 的关系**：原裁定明确要求的 CONSISTENT 降级已落地。本条针对另一方向的错误确认，单独计为新发现。
4395| 
4396| ---
4397| 
4398| ### N-05 · P0 · 消歧后的文件身份仍可能与第三个原始文件名重合
4399| 
4400| **位置**：`src/worker/audit.worker.ts:116–127,135–147,163–169`；`src/core/evidence.ts:353–361`
4401| 
4402| **触发条件**
4403| 
4404| 三个不同角色的输入文件名中，一组原始名称重复，第三个原始名称恰好等于已生成的角色前缀名称。
4405| 
4406| **本地行为测试**
4407| 
4408| 使用三个不同内容的合成 `WorkerFilePayload`。
4409| 
4410| | 角色 | 原始文件名 | 当前身份 |
4411| |---|---|---|
4412| | prices | `data.csv` | `prices:data.csv` |
4413| | actions | `data.csv` | `actions:data.csv` |
4414| | intraday | `prices:data.csv` | `prices:data.csv` |
4415| 
4416| 检查 manifest 中 fileName 唯一性及每个 RowRef 对应的 SHA-256 数量。
4417| 
4418| 当前生成规则只统计原始名称冲突，最终第一项与第三项仍具有相同身份。
4419| 
4420| **期望行为**：依据 §7.4，每个引用恰好解析到一个 manifest 条目。应在全部身份生成后验证最终唯一性，或使用独立于展示名称的稳定来源身份。
4421| 
4422| **范围说明**：这一边界可以在 Worker 接口层直接验证，文件名在特定操作系统的可选性可能不同。
4423| 
4424| ---
4425| 
4426| ### N-06 · P0 · 非数值整数输入被分类为确定性公式违反
4427| 
4428| **位置**：`src/io/csv.ts:539–548`；`src/core/validate.ts:63–65,120–124`；`src/core/evidence.ts:408–446`
4429| 
4430| **触发条件**
4431| 
4432| volume、split_num、split_den 的文本无法解析成整数。
4433| 
4434| CSV 层将整数格式错误和超长字段分别编码为 INVALID_VOLUME 或 INVALID_SPLIT_RATIO。这两个 code 均位于确定性确认集合。
4435| 
4436| **本地行为测试**
4437| 
4438| 分别输入以下原始值，其他字段保持有效。
4439| 
4440| | 字段 | 合成值 | 当前推导结果 |
4441| |---|---|---|
4442| | volume | `N/A` | CONFIRMED_INCONSISTENCY |
4443| | split_num | `unknown` | CONFIRMED_INCONSISTENCY |
4444| | split_den | 65 位十进制整数 | CONFIRMED_INCONSISTENCY |
4445| 
4446| 这些输入没有形成可以验证正负、方向或比例关系的有效数值。
4447| 
4448| **期望行为**：依据 §6.1、§6.5、§11，格式错误和长度超限应属于输入不足。已成功解析的负量、非正比例及方向错误才属于可以确认的矛盾。
4449| 
4450| **建议**：将整数解析失败归入独立解析 code 或 INVALID_NUMBER，保留验证层的确定性 code。
4451| 
4452| ---
4453| 
4454| ### N-07 · P1 · 缺失金额被隐式当作零，理论累计链仍可能继续
4455| 
4456| **位置**：`src/core/distribution-audit.ts:127–132,170–181,373–374,421–425,765–790`
4457| 
4458| **触发条件**
4459| 
4460| 区间内包含被删现金行或缺失金额，但存在可用的前一日收盘价。
4461| 
4462| `amountOf` 对缺失金额使用零，空合成组求和也得到零。`computable=false` 会约束结论，但构造理论解释和累计链没有使用相同完整性条件。
4463| 
4464| **本地行为测试**
4465| 
4466| 连续三个独立区间，P_prev 均为 100，现金分配金额依次为 2、缺失、3。
4467| 
4468| 理论 TOTAL 链可能形成：
4469| 
4470| | 区间 | 当前推导累计 |
4471| |---|---:|
4472| | 1 | 0.98 |
4473| | 2 | 0.98 |
4474| | 3 | 0.9506 |
4475| 
4476| 第二个区间的未知分配实际被计算为乘数 1。
4477| 
4478| **期望行为**：依据 §6.3、§6.5 及 R-16 裁定，无法计算的理论乘数应为 undefined，后续理论累计保持 undefined。观察链如仍有独立可计算数据，可分别保留。
4479| 
4480| ---
4481| 
4482| ### N-08 · P2 · 拆股替代候选的判定比裁定多一道容差条件
4483| 
4484| **位置**：`src/core/split-audit.ts:156–177`；`src/core/types.ts:104,119–132`
4485| 
4486| **触发条件**
4487| 
4488| 实际记录比例接近冻结候选，但观察值已经超出记录比例容差，同时仍在冻结候选容差内。
4489| 
4490| 当前判断同时要求：
4491| 
4492| 1. 观察值不支持期望比例。
4493| 2. 观察值支持替代候选。
4494| 3. 替代候选本身也不支持期望比例。
4495| 
4496| 第三项超出了协调员原文直接描述的两个判断。
4497| 
4498| **本地行为测试**
4499| 
4500| 使用默认价格容差 8%，记录比例 `21:10`，观察价格比值 `1.9`，冻结候选 `2:1`。
4501| 
4502| - 观察值相对 2.1 的偏差约 9.52%。
4503| - 观察值相对 2.0 的偏差为 5%。
4504| - 2.0 相对 2.1 的偏差约 4.76%。
4505| 
4506| 当前逻辑排除 2.0 候选，保持 SUSPECTED。
4507| 
4508| **期望行为**：依据 §6.1、§6.2 及 R-07 裁定，应明确“另一具体候选”是否要求与记录比例的容差区间分离。现实现更保守，尚未发现该差异产生错误确认，因此计 P2。
4509| 
4510| ---
4511| 
4512| ### N-09 · P1 · Oracle 尚未完整复现 TS 的区间、锚点和断链定义
4513| 
4514| **位置**：`oracle/reference_math.py:49–68,75–89,104–134,151–183,186–198,218–248,267–288,341–344,403`；对应 TS 证据见 §3.3。
4515| 
4516| **本地行为测试**
4517| 
4518| 1. 无记录价格序列 `100 → 50 → 25`，比较合并假设的窗口比值。
4519| 2. 首个分配日期早于所有价格，第二个分配日期具有有效观察区间。
4520| 3. 首区间缺少 AdjClose，但具备前收盘价和现金金额。
4521| 4. INCLUDES 模式下 cash=4.2、capitalGain=3。
4522| 5. 同一证券、同一 exDate 的两笔拆股记录。
4523| 
4524| 上述输入覆盖锚点合并、首区间缺失、独立理论链、字段语义及重复 exDate。
4525| 
4526| **期望行为**：依据 §6.1–§6.4、§11，oracle 应独立计算具有相同数学定义的可对照字段。具体差异见 §3.3。
4527| 
4528| ---
4529| 
4530| ### N-10 · P1 · Demo 与手动导入没有共享最新选择代次
4531| 
4532| **位置**：`src/ui/App.tsx:109–127`；`src/ui/ImportWizard.tsx:102–115,139–142`
4533| 
4534| **触发条件**
4535| 
4536| `loadDemo` 与手动导入并行，二者操作相同角色。
4537| 
4538| 手动导入维护 `loadSeqRef`，Demo 路径直接合并 prices 和 actions，未参与该序号。二者还共用布尔式角色加载状态。
4539| 
4540| **本地行为测试**
4541| 
4542| 使用可控制完成顺序的本地合成 File 读取。
4543| 
4544| 1. 启动 Demo 加载，暂缓其读取完成。
4545| 2. 选择自定义 prices，先完成自定义读取。
4546| 3. 再完成 Demo 读取。
4547| 4. 核对界面文件名及最终 manifest。
4548| 
4549| 当前路径允许较早启动的 Demo 覆盖后选文件。反向顺序还可能提前清除仍在读取的角色标记。
4550| 
4551| **期望行为**：依据 §7.4、§11，所有改变同一角色文件的入口共享代次管理，最后一次选择胜出，运行前所有当前读取均已结束。
4552| 
4553| ---
4554| 
4555| ### N-11 · P2 · 畸形尾随引号可能丢失具体物理行错误归属
4556| 
4557| **位置**：`src/io/csv.ts:81–110,190–218,377–386,411–420`
4558| 
4559| **触发条件**
4560| 
4561| 扫描器将字段中的第一个非转义闭引号视为引用结束，记录解析器在发现闭引号之后存在非分隔符字符时则继续寻找闭引号。
4562| 
4563| 两套状态机可能产生不同记录数量，提前进入 PARSE_STRUCTURE_MISMATCH。
4564| 
4565| **本地行为测试**
4566| 
4567| 使用合成 actions CSV，第一条数据的引号字段闭合后紧跟普通字符，下一物理行是完整有效记录。
4568| 
4569| ```csv
4570| symbol,ex_date,action_type,cash_amount
4571| "AAA"x,2026-03-01,cash_dividend,2
4572| BBB,2026-03-02,cash_dividend,3
4573| ```
4574| 
4575| 检查结果是否保留第 2 行的 INVALID_CSV 及第 3 行的有效记录。
4576| 
4577| 静态推导存在整文件结构错误提前返回的路径，具体引用行可能退化为文件级第 1 行。
4578| 
4579| **期望行为**：依据 §7.4、计划 §0，在可以明确定位畸形记录时，至少应保留其真实起始物理行及具体错误。对于无法可靠恢复的文件，可以拒绝整体解析并报告明确位置。
4580| 
4581| ---
4582| 
4583| ### N-12 · P3 · Findings 显示数量与已渲染数量不一致
4584| 
4585| **位置**：`src/ui/Findings.tsx:48–60,97–102,122–132`
4586| 
4587| **触发条件**
4588| 
4589| 筛选结果大于 250，尚未展开 Show all。
4590| 
4591| 计数显示采用 `visible.length`，实际 DOM 列表使用 `visible.slice(0,250)`。
4592| 
4593| **本地行为测试**
4594| 
4595| 传入 251 条 finding，保持默认筛选及未展开状态。
4596| 
4597| 界面显示 `251 of 251 shown`，实际只存在 250 个 finding 按钮。
4598| 
4599| **期望行为**：依据 §7.4 对报告可检查性的要求，区分匹配条数与实际显示条数，例如 `Showing 250 of 251 matching findings`。该问题不改变审计结论。
4600| 
4601| ---
4602| 
4603| ## 3. 新代码面专项审查
4604| 
4605| ### 3.1 CSV 解析器
4606| 
4607| #### RFC 4180 语义与行为用例
4608| 
4609| 下表以原始 CSV 字段或记录片段描述本地测试。物理换行用转义表示。
4610| 
4611| | 场景 | 合成本地输入 | 静态核对结果 |
4612| |---|---|---|
4613| | 引号内逗号 | `"AAA,BBB"` | 已查无发现。完整保留一个字段。 |
4614| | 双引号转义 | `"A""B"` | 已查无发现。解析为 `A"B`。 |
4615| | 空引用字段 | `""` | 已查无发现。保持空字段。 |
4616| | CRLF | `a,b\r\nc,d` | 已查无发现。记录边界规范化，物理行增加一次。 |
4617| | 混合行尾 | `a,b\r\nc,d\ne,f\rg,h` | 已查无发现。宽松接受 CRLF、LF、CR。 |
4618| | BOM | `\uFEFFsymbol,...` | 已查无发现。文件起始 BOM 被移除。 |
4619| | 引号内换行 | `"A\r\nB",2\r\nC,3` | 已查无发现。引号内 CRLF 保留，下条记录起始物理行为 3。 |
4620| | 尾随空行 | `a,b\n\n` | 已查无发现。扫描留存物理行，业务解析跳过空白记录。 |
4621| | 尾随分隔符 | `a,b,` | 已查无发现。保留第三个空字段。 |
4622| | 超长十进制 | 65 字符数字 | 已查无发现。受 C-03 数值长度约束。 |
4623| | 未闭合引号 | 最后一条记录 `"AAA,2` | 已查无发现。记录解析产生 unterminated 错误，并有起始记录索引。 |
4624| | 畸形尾随引号 | `"AAA"x,2` 后接有效行 | 有发现，见 N-11。 |
4625| | 未引用字段内裸引号 | `AA"A,2` | 与严格 RFC 4180 有差异，按 C-02 裁定保留字面引号。 |
4626| 
4627| **代码依据**：CSV:60–115、123–130、182–250、353–386、459–481、520–548。
4628| 
4629| **与严格 RFC 4180 的差异**
4630| 
4631| - 接受单独 LF、CR 行尾。
4632| - 接受未引用字段内部的字面双引号。
4633| - 业务层对字段执行 trim，并忽略所有单元格均为空白的记录。
4634| - 文件起始 BOM 作为编码兼容处理移除。
4635| 
4636| 以上属于明确的兼容性行为或上层业务规则，不应对外宣称完全严格的 RFC 4180 校验。
4637| 
4638| 超长普通文本字段未发现损坏其字段内容或物理行归属的直接证据。解析器仍主要依靠文件总字节上限约束普通文本字段。本轮没有实测内存或吞吐量，也没有执行旧版 PapaParse 的差分测试，无法证明全部历史行为等价。
4639| 
4640| ### 3.2 Findings 分页及选择
4641| 
4642| **位置**：`src/ui/Findings.tsx:20–60,97–132`
4643| 
4644| | 检查项 | 结论 |
4645| |---|---|
4646| | 初始渲染 | 已查无发现。最多渲染 250 条。 |
4647| | 筛选重置 | 已查无发现。四种筛选及 findings 变化触发 `setExpanded(false)`。 |
4648| | 第 251 条选中 | 已查无发现。索引 `>=250` 触发自动展开。 |
4649| | 已展开后改变筛选 | 已查无发现。先复位，若选中项仍位于首屏之外，后续 effect 可重新展开。 |
4650| | 筛选排除已选项 | 不强制修改筛选条件，自动展开不会使已被筛除的 finding 重新出现。 |
4651| | Show all 可达性 | 已查无发现。使用真实 button，结果超过 250 时提供展开入口。 |
4652| | 显示计数 | N-12。 |
4653| | Show all 性能 | 未实测。展开后全量渲染，复杂度随匹配 finding 数量增长。 |
4654| 
4655| 这里实际采用“首批 250 条 + 全部展开”，没有独立的第二页、上一页或下一页。展开使页外选择项进入 DOM，但代码中未见自动滚动到选中行的处理，因此本轮仅确认其可渲染性。
4656| 
4657| ### 3.3 Oracle 独立重算与 TS 数学定义
4658| 
4659| | 数学定义 | TS | Oracle | 裁定 |
4660| |---|---|---|---|
4661| | 拆股因子 `r`、`1/r` | SPL:22–37 | ORA:112–123 | 对齐 |
4662| | 分 symbol 累计拆股 | SPL:27–37，调用方分组 | ORA:99–123、140–148 | `cumulativeBySymbol` 对齐，兼容顶层字段仍跨 symbol 连乘 |
4663| | 相邻不同 exDate 截断窗口 | SPL:67–80、329–344 | ORA:57–68、104–134 | 一般情况对齐 |
4664| | 同日多拆股窗口 | TS 对日期去重 | Oracle 逐记录追加日期 | 不对齐，Oracle 可能产生空窗口 |
4665| | 空窗口及零成交量 | TS 使用 undefined 和降级 | ORA:49–55、75–89 直接取中位数和除法 | 不对齐 |
4666| | 冻结候选的中位数评分 | SPL:364 起、552–565 | ORA:167–174 | 单一正常跳变基本对齐 |
4667| | 跳变锚点选择 | SPL:439–459、693–745 | ORA:151–167 | 不对齐，Oracle 仅保留全局最大单日跳变 |
4668| | 相邻锚点合并 | SPL:542–577、739–742 | ORA:151–183 | 不对齐 |
4669| | 同时存在记录及无记录跳变 | SPL:693–745 | ORA:403 | 不对齐，只要存在拆股记录就关闭整个 jump 结果 |
4670| | 分配区间聚类 | DIST:729–744 | ORA:217–228 | 对有效唯一价格日期对齐 |
4671| | 同区间事件乘数连乘 | DIST:176–181 | ORA:272–280 | 对齐 |
4672| | 拆股因子剥离 | DIST:400–417 | ORA:254–261 | 对齐 |
4673| | INCLUDES 派生普通金额 | DIST:348–367 | ORA:186–198、267–279 | 不对齐，Oracle 固定以现金字段作为普通金额 |
4674| | 缺少 prevRow/exRow | DIST:735–744、765–790 | ORA:220–223 | 不对齐，Oracle 直接跳过区间 |
4675| | 缺少 AdjClose | TS 观察链与理论链分别计算 | ORA:245–248 | 不对齐，Oracle 将全部链置空 |
4676| | 已断链不重启 | DIST:772–783 | ORA:282–288 | 对已建立的 null/undefined 状态基本对齐 |
4677| | 时间戳精度 | SES:82–104，纳秒尺度 | ORA:341–344，Python datetime 微秒尺度 | 微秒以上精度不对齐 |
4678| 
4679| **关键结论**：R-18 已有显著改善，但独立 oracle 仍不足以覆盖本次实际发现的组合边界。
4680| 
4681| 尤其应增加以下最小对照：
4682| 
4683| - `100 → 50 → 25` 的组合跳变。
4684| - 首个分配无前收盘价，随后出现完整区间。
4685| - AdjClose 缺失而理论金额完整。
4686| - `INCLUDES_CAPITAL_GAINS` 下普通金额与 TOTAL 的差异。
4687| - 相同毫秒、相同微秒、不同纳秒的两条 bar。
4688| 
4689| ### 3.4 droppedRows、文件身份及联合区间
4690| 
4691| #### droppedRows
4692| 
4693| | 场景 | 结果 |
4694| |---|---|
4695| | 解析阶段丢弃正常可定位行 | 已查无发现，CSV:446–480。 |
4696| | 验证阶段丢弃正常可定位行 | 已查无发现，WRK:48–68、179–190。 |
4697| | symbol 和日期均可提取 | 正常按键归组。 |
4698| | symbol 真正为 undefined | SES:450–460、DIST:720–727 存在保守传播。 |
4699| | 日期真正为 undefined | 已知 symbol 时覆盖该证券已有组。 |
4700| | 字符串符合日期形状但日历无效 | N-02。 |
4701| | 映射的 symbol 为空且配置 defaultSymbol | N-02。 |
4702| | 全部现金行删除 | 会建立合成组，证据引用存在 N-03。 |
4703| | 同观察区间其他日期删除 | N-01。 |
4704| | 缺失金额后的累计 | N-07。 |
4705| 
4706| 另需注意，`DIST:706–707` 只接纳 actionType 未提供或属于已知现金类型的被删行。无法识别的非空 action_type 会进入验证错误，但不直接进入现金分配的保守传播。建议在后续验收明确这种记录是否属于潜在现金事件，避免依靠猜测补充业务语义。
4707| 
4708| #### 文件身份
4709| 
4710| 一般的 `prices.csv` 与同名 `actions.csv` 已正确使用角色前缀。无冲突名称保持原名，Overview 展示 manifest 身份，lookupIssueRow 按来源文件和物理行定位。
4711| 
4712| 同角色多文件在当前 UI 中没有独立槽位。Worker 接口的 `findFile` 使用 `.find`，重复角色时只选择第一份，这一行为不能等同于支持同角色多文件。
4713| 
4714| 最终名称的全局唯一性存在 N-05。
4715| 
4716| #### 联合区间及累计链
4717| 
4718| 完整输入的算术路径已查无发现。例如：
4719| 
4720| | 区间 | 分配金额 | 前收盘价 | 理论 TOTAL | 累计 TOTAL |
4721| |---|---|---:|---:|---:|
4722| | A | 2、3，两个 exDate | 100 | `0.98×0.97=0.9506` | 0.9506 |
4723| | B | 1 | 100 | 0.99 | 0.941094 |
4724| | C | 4 | 100 | 0.96 | 0.90345024 |
4725| 
4726| DIST:470–484 为联合区间生成逐日期金额及乘数证据。DIST:771–790 每个区间选择一个代表更新累计，并将累计结果复制给区间内各检查，完整输入下没有重复连乘。
4727| 
4728| 不完整输入存在 N-01、N-07。
4729| 
4730| ### 3.5 AA-01–AA-08 回归与确定性
4731| 
4732| #### Fixture 精确断言
4733| 
4734| 逐项核对 `tests/unit/audit.test.ts:75–126` 与八份 `fixture.json` 的 expectedStatus。
4735| 
4736| | Fixture | 精确期望多重集 | expectedStatus | 核对 |
4737| |---|---|---|---|
4738| | AA-01 | `SPLIT:CONSISTENT` ×1 | CONSISTENT | 一致 |
4739| | AA-02 | `SPLIT:CONSISTENT` ×1 | CONSISTENT | 一致 |
4740| | AA-03 | `SPLIT:SUSPECTED_ANOMALY` ×1 | SUSPECTED_ANOMALY | 一致 |
4741| | AA-04 | `DISTRIBUTION:CONSISTENT` ×1 | CONSISTENT | 一致 |
4742| | AA-05 | `DISTRIBUTION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
4743| | AA-06 | `DISTRIBUTION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
4744| | AA-07 | `SESSION:SUSPECTED_ANOMALY` ×1 | SUSPECTED_ANOMALY | 一致 |
4745| | AA-08 | `SESSION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
4746| 
4747| **已查无发现。** 精确数组比较会排除额外 finding、重复 finding 和类别错误。独立确认数量断言进一步覆盖错误 CONFIRMED。
4748| 
4749| 这是测试断言与 fixture 期望的静态一致性结论。本轮没有重新生成八份审计结果。
4750| 
4751| #### 字节确定性
4752| 
4753| **已查无发现，前提是输入、配置与 createdAt 完全相同。**
4754| 
4755| - `src/core/audit.ts:55–73` 固定类别、symbol、事件日期、首行引用、code 和 hypothesis 排序。
4756| - `src/core/audit.ts:117–120,150–158` 对 manifest 排序，并在 finding 排序后分配 ID。
4757| - `src/io/export.ts:47–114` 显式构造序列化键及可选字段，最后使用固定缩进 JSON.stringify。
4758| - `tests/unit/audit.test.ts:198–214` 覆盖相同 createdAt 的字节一致性及仅改变 createdAt 的差异。
4759| - `tests/unit/export-render.test.ts:225` 覆盖同一报告的重复渲染。
4760| 
4761| Worker 在 `src/worker/audit.worker.ts:193–194` 使用当前时间，因此两个独立实际运行的 JSON 不保证包含完全相同的时间戳。核心函数的确定性契约仍然成立。
4762| 
4763| #### R-25 性能门禁的剩余证明范围
4764| 
4765| 协调员指定的检查已经补齐，但要区分两个数量：
4766| 
4767| - CSV:390–396 的 `dataRowCount` 是非空原始数据记录数量。
4768| - WRK:163–169 将该数量写入 manifest。
4769| - WRK:175–178 交给审计的则是验证通过后的行集合。
4770| 
4771| 因此精确 manifest 行数能证明输入规模；单独依靠它仍无法证明 250,000 行全部进入聚合。建议下一轮增加有效记录数或合成数据的精确日成交量断言。
4772| 
4773| 本轮没有进行性能计时。FIX_REPORT 所记载的 6873ms 是上一轮最低一次测量值。
4774| 
4775| ### 3.6 时间戳纳秒与 UTC 偏移
4776| 
4777| **位置**：CSV:42、582–593；SES:65、82–104。
4778| 
4779| | 合成输入 | 预期 | 静态核对 |
4780| |---|---|---|
4781| | `2026-03-09T09:30:00.000000001-04:00` 与 `2026-03-09T13:30:00.000000001Z` | 同一时刻，按来源行稳定排序 | 已查无发现 |
4782| | `2026-03-09T09:30:00-05:00` 与 `2026-03-09T14:30:00Z` | 同一时刻 | 已查无发现 |
4783| | `2026-03-09T19:15:00+05:45` 与 `2026-03-09T13:30:00Z` | 同一时刻 | 已查无发现 |
4784| | `.000000001Z` 与 `.000000002Z` | 前者更早 | 已查无发现，剩余六位字符串保留纳秒差异 |
4785| | `.1Z` 与 `.100000000Z` | 同一时刻 | 已查无发现 |
4786| | `2026-03-09T13:30:00` | 缺少 offset，拒绝 | 已查无发现，TIMESTAMP_MISSING_OFFSET |
4787| | `2026-03-09T23:59:60Z` | 不可解析时拒绝 | 依赖 Date.parse，通常进入 INVALID_TIMESTAMP |
4788| | 超过九位小数 | 纳秒之后的精度不参与比较 | 精度边界，当前正则允许更长小数 |
4789| 
4790| 偏移处理使用整个 timestamp 计算实际毫秒，再比较同一毫秒内剩余的小数位。分钟级偏移和负偏移不会改变小数秒的相对顺序。
4791| 
4792| TS 与 Python oracle 在第七至第九位小数上存在精度差异，已计入 N-09。不同浏览器的 Date.parse 实际兼容性本轮未运行验证。
4793| 
4794| ## 4. R-14 全量 issue code 核对
4795| 
4796| 检索范围为 CSV 解析和验证中的实际 issue 产生点，以及 EVD:408–446 的映射集合。
4797| 
4798| 共核对 **30 个 ValidationIssue code**，其中 7 个确定性错误、21 个输入不足错误、2 个警告。另有两个 droppedRows 内部后备标记，单独列出。
4799| 
4800| ### 4.1 CONFIRMED_INCONSISTENCY
4801| 
4802| | Code | 产生位置 | 核对结论 |
4803| |---|---|---|
4804| | INVALID_OHLC | VAL:35 | 正确 |
4805| | DUPLICATE_SYMBOL_DATE | VAL:77 | 正确 |
4806| | NON_POSITIVE_PRICE | VAL:29、67 | 正确 |
4807| | INVALID_VOLUME | CSV:545；VAL:64、170 | **混合语义，见 N-06** |
4808| | INVALID_CASH_AMOUNT | VAL:136 | 正确 |
4809| | INVALID_SPLIT_RATIO | CSV:545；VAL:123 | **混合语义，见 N-06** |
4810| | CURRENCY_CONFLICT | VAL:83 | 正确 |
4811| 
4812| ### 4.2 INDETERMINATE
4813| 
4814| | Code | 产生位置 | 核对结论 |
4815| |---|---|---|
4816| | AMBIGUOUS_STRUCTURE | CSV:305、339、344 | 正确 |
4817| | EMPTY_FILE | CSV:373、381 | 正确 |
4818| | FILE_TOO_LARGE | CSV:279 | 正确 |
4819| | INVALID_CSV | CSV:415、466 | 正确 |
4820| | INVALID_DATE | CSV:562 | 正确 |
4821| | INVALID_NUMBER | CSV:536 | 正确 |
4822| | INVALID_SESSION_LABEL | CSV:576 | 正确 |
4823| | INVALID_TIMESTAMP | CSV:589 | 正确 |
4824| | INVALID_UTF8 | CSV:665 | 正确 |
4825| | MISSING_ACTION_FIELD | VAL:115、118、134 | 正确 |
4826| | MISSING_REQUIRED_COLUMN | CSV:319、328、330 | 正确 |
4827| | MISSING_SYMBOL | CSV:321、332、517 | 正确 |
4828| | MISSING_VALUE | CSV:510 | 正确 |
4829| | MULTI_LAYER_HEADER | CSV:400 | 正确 |
4830| | PARSE_STRUCTURE_MISMATCH | CSV:385 | 正确 |
4831| | RAGGED_ROW | CSV:471 | 正确 |
4832| | SESSION_LABEL_MISSING | CSV:569 | 正确 |
4833| | TIMESTAMP_MISSING_OFFSET | CSV:587 | 正确 |
4834| | TOO_MANY_ROWS | CSV:404；VAL:43、105、161 | 正确 |
4835| | TOO_MANY_SYMBOLS | VAL:48 | 正确 |
4836| | UNKNOWN_ACTION_TYPE | CSV:576 | 正确 |
4837| 
4838| ### 4.3 WARNING → SUSPECTED_ANOMALY
4839| 
4840| | Code | 产生位置 | 核对结论 |
4841| |---|---|---|
4842| | UNKNOWN_COLUMN | CSV:427 | 正确，警告路径 |
4843| | UNEXPECTED_FIELD | VAL:128、141、147 | 正确，警告路径 |
4844| 
4845| ### 4.4 内部后备标记
4846| 
4847| | Code | 位置 | 性质 |
4848| |---|---|---|
4849| | PARSE_DROPPED | CSV:480 | droppedRows 后备原因 |
4850| | VALIDATION_DROPPED | WRK:63 | droppedRows 后备原因 |
4851| 
4852| 这两个标记没有直接作为新增 ValidationIssue 发出，因此不属于遗漏的 ERROR 枚举。
4853| 
4854| `validationStatusForIssue` 只对确定性集合进行正向检查，其余 ERROR 默认 INDETERMINATE。显式输入不足集合主要用于文档化和覆盖检查。
4855| 
4856| **最终裁定**：未发现实际发出的 ERROR code 漏列。发现两个 code 的解析端与验证端语义冲突，直接影响错误确认数量，R-14 不能判完全修复。
4857| 
4858| ## 5. 总评与发布门禁
4859| 
4860| ### 5.1 按指定规则计数
4861| 
4862| Round 1 的 PARTIALLY_FIXED 按原严重度计入，新发现按本轮严重度计入。
4863| 
4864| | 来源 | P0 | P1 | P2 | P3 |
4865| |---|---:|---:|---:|---:|
4866| | Round 1 未完全修复 | 2 | 4 | 0 | 0 |
4867| | 本轮新发现 | 5 | 4 | 2 | 1 |
4868| | **合计** | **7** | **8** | **2** | **1** |
4869| 
4870| 具体对应如下。
4871| 
4872| - 旧 P0：R-04、R-05。
4873| - 旧 P1：R-11、R-14、R-18、R-21。
4874| - 新 P0：N-01、N-02、N-04、N-05、N-06。
4875| - 新 P1：N-03、N-07、N-09、N-10。
4876| - 新 P2：N-08、N-11。
4877| - 新 P3：N-12。
4878| 
4879| 以上为用户指定的逐 ID 门禁计数。旧项和新项之间存在共同根因，例如 R-11 与 N-05、R-14 与 N-06、R-18 与 N-09，不能将合计数理解为完全独立的根因数量。
4880| 
4881| ### 5.2 修复优先级建议
4882| 
4883| | 顺序 | 工作 | 关联发现 |
4884| |---|---|---|
4885| | 1 | 统一无法归属行的识别及区间级传播 | R-04、R-05、N-01、N-02 |
4886| | 2 | 将价格口径约束扩展至分配确认分支，区分解析失败和公式违反 | R-14、N-04、N-06 |
4887| | 3 | 保证最终文件身份唯一及合成组证据完整 | R-11、N-03、N-05 |
4888| | 4 | 让缺失理论金额真正中断累计链 | N-07 |
4889| | 5 | 补齐 oracle 独立重算、边界对照和 Demo 竞态 | R-18、R-21、N-09、N-10 |
4890| | 6 | 完善候选边界、CSV 错误归属和显示计数 | N-08、N-11、N-12 |
4891| 
4892| ### 5.3 冻结裁定
4893| 
4894| **NO-GO。**
4895| 
4896| 当前尚未满足 `00_control/BUILD_LOG.md` 中的 P0/P1 清零要求。最重要的阻断因素是输入不完整时仍可能输出 CONSISTENT 或 CONFIRMED_INCONSISTENCY，以及文件身份无法保证全局唯一。
4897| 
4898| 上一轮 224 个单测、16 个 E2E 通过的记录与本轮结论并不矛盾。已有测试大部分覆盖单一缺陷复现，本轮主要发现集中在多项修复同时作用的组合场景。
4899| 
4900| ## 6. 实际读取文件声明
4901| 
4902| 以下列出本轮实际读取或检索过内容的文件。部分文件按相关函数、行区间、断言和关键词定向读取，未将其表述为逐字全文审阅。
4903| 
4904| ### 6.1 控制与审查材料
4905| 
4906| - `05_code_review/REVIEW_REPORT.md`
4907| - `05_code_review/FIX_REPORT.md`
4908| - `00_control/BUILD_LOG.md`，T013 协调员裁定及修复合并末节
4909| 
4910| ### 6.2 产品源码及配置
4911| 
4912| - `src/core/audit.ts`
4913| - `src/core/decimal.ts`
4914| - `src/core/distribution-audit.ts`
4915| - `src/core/evidence.ts`
4916| - `src/core/session-audit.ts`
4917| - `src/core/split-audit.ts`
4918| - `src/core/types.ts`
4919| - `src/core/validate.ts`
4920| - `src/io/csv.ts`
4921| - `src/io/export.ts`
4922| - `src/worker/audit.worker.ts`
4923| - `src/ui/App.tsx`
4924| - `src/ui/ImportWizard.tsx`
4925| - `src/ui/Findings.tsx`
4926| - `src/ui/Overview.tsx`
4927| - `src/ui/Timeline.tsx`
4928| - `vite.config.ts`
4929| 
4930| ### 6.3 Oracle 与验收脚本
4931| 
4932| - `oracle/reference_math.py`
4933| - `scripts/gen-perf-data.mjs`
4934| - `scripts/verify-privacy.mjs`
4935| 
4936| ### 6.4 Round 1 回归用例
4937| 
4938| - `tests/unit/repro-csv-quote-scan.test.ts`
4939| - `tests/unit/repro-decimal-exponent.test.ts`
4940| - `tests/unit/repro-distribution-weekend.test.ts`
4941| - `tests/unit/repro-export-guard.test.ts`
4942| - `tests/unit/repro-export-matrix.test.ts`
4943| - `tests/unit/repro-hypothesis-duplicates.test.ts`
4944| - `tests/unit/repro-r01-r13-r15-splits.test.ts`
4945| - `tests/unit/repro-r02-r03-r05-r06-distributions.test.ts`
4946| - `tests/unit/repro-r04-r08-r10-r17-sessions.test.ts`
4947| - `tests/unit/repro-r11-r12-r14-traceability.test.ts`
4948| - `tests/unit/repro-r22-r23-r24-input.test.ts`
4949| - `tests/unit/repro-split-rally.test.ts`
4950| 
4951| ### 6.5 其他测试及 fixture
4952| 
4953| - `tests/unit/audit.test.ts`
4954| - `tests/unit/csv-parse.test.ts`
4955| - `tests/unit/distribution-audit.test.ts`
4956| - `tests/unit/export-render.test.ts`
4957| - `tests/unit/fixture-helpers.ts`
4958| - `tests/unit/oracle-parity.test.ts`
4959| - `tests/unit/session-audit.test.ts`
4960| - `tests/unit/split-audit.test.ts`
4961| - `tests/unit/split-hypothesis.test.ts`
4962| - `tests/unit/worker.test.ts`
4963| - `tests/e2e/audit-flow.spec.ts`
4964| - `tests/privacy/network.spec.ts`
4965| - `tests/privacy/perf.spec.ts`
4966| - `tests/privacy/storage.spec.ts`
4967| - `tests/fixtures/AA-01/fixture.json` 至 `tests/fixtures/AA-08/fixture.json` 的 expectedStatus 字段
4968| 
4969| ### 6.6 审查限制
4970| 
4971| - 本轮基于源码静态推导，未执行单测、E2E、oracle、生产构建或性能测试。
4972| - 未逐一重新审阅八份 fixture 的全部原始数据和手写 derivation。
4973| - 未对旧版 PapaParse 实施运行时差分验证。
4974| - 未实际验证浏览器异步调度、浏览器间 Date.parse 差异及 Show all 的渲染耗时。
4975| - 未对第三方依赖开展逐行审查。
4976| - 未开展新的安全漏洞挖掘。
4977| - 全程未对仓库执行写入、删除、提交或外部请求。
4978| 
4979| **最终结论：24 项 FIXED，6 项 PARTIALLY_FIXED，新增 12 项发现。发布冻结条件尚未满足。**
````

## evidence/review/astra_output_round3.txt (part 1/4)
SHA-256: 4f0b7b74d163aabb3f5503979e5e7195e46c9ae7338f810226da283ea1e40796
Bytes: 317419
Lines: 5695
Part: 1/4, lines 1-1210

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r3
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26db6-a41f-7623-a1a7-657c5d38b794
0011| --------
0012| user
0013| # P048 ActionAudit — T013 Round 3 定向复审请求
0014| 
0015| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0016| 
0017| ## 背景
0018| 
0019| - 被审 commit：`b6946c5`（分支 p048-r3）。Round 1 审查 30 条 → 修复 → Round 2 裁定 24 FIXED / 6 PARTIALLY_FIXED（R-04、R-05、R-11、R-14、R-18、R-21）+ 新发现 15 条（N-01–N-15，全部确认）→ fix-2 已修复（commit 60221a7、be11c51、a4a921b、a216e05、1fe0e44）。
0020| - 必读：`05_code_review/REVIEW_REPORT_R2.md`（R2 裁定与 N-01–N-15 明细）、`05_code_review/FIX2_REPORT.md`（fix-2 逐条修复说明、回归迁移映射、5 项偏离裁定）、`00_control/BUILD_LOG.md` 末两节（fix-2 裁定原文与合并记录）、冻结规格 `PROJECT_BOOK.md`（§6.1–§6.5、§7.4、§11、§12）与 `IMPLEMENTATION_PLAN.md` §0。
0021| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。
0022| 
0023| ## 任务 1：逐条裁定（21 条）
0024| 
0025| 对 R2 的 6 条 PARTIALLY_FIXED（R-04、R-05、R-11、R-14、R-18、R-21）与 15 条新发现（N-01–N-15）逐条给出：
0026| 
0027| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0028| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX2_REPORT 的自述）；
0029| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0030| 
0031| 特别注意 FIX2_REPORT §5 的 5 项偏离裁定：逐项判断偏离是否仍满足规格（只降不升、证据完整），若偏离引入了新的错误结论方向，计入新发现。
0032| 
0033| ## 任务 2：droppedRows 传播矩阵抽查（本轮重点）
0034| 
0035| 构造组合场景验证传播完整性。维度：
0036| 
0037| - 被删行来源：价格行 / 行动行（现金类、拆股类、未识别 action_type）/ intraday 行；
0038| - 检查类型：拆股检查（记录型与无记录假设两路）/ 分配检查 / session 检查 / validation 分级；
0039| - 归属可提取性：symbol+日期齐全 / 仅 symbol 可提取 / 均不可提取；
0040| - 被删原因：坏标签、坏时间戳、非数值、金额缺失、未识别 action_type、未终止引号、超限（字段超长/行数超限）。
0041| 
0042| 要求：
0043| 
0044| 1. 至少抽查 8 个组合（须跨越上述维度的不同取值，不要 8 个都只变一个维度）。每个组合写明：输入构造（关键行）、预期结论与降级方向、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误结论）。
0045| 2. 断言两条不变量：① 降级方向只降不升——被删行不得使任何检查从 INDETERMINATE/SUSPECTED 变为 CONSISTENT，或从 SUSPECTED 变为 CONFIRMED；② 降级时证据引用被删行（RowRef 指向被删行号），missingEvidence 明示缺失事实。
0046| 3. 两个边界专项必须覆盖：
0047|    - 被删价格行落在拆股窗口边缘（窗口首行之前一天 / 末行之后一天）不应误降级——窗口覆盖判定（满窗位移、短窗包含、隔离界）是否精确；
0048|    - 被删行动行在分配区间之外（exDate 在区间 (prevDate, exRowDate] 之外）不应影响区间内结论。
0049| 4. 另查：同一被删行同时命中多个检查时是否全部降级（无遗漏通道）；验证段被删（VALIDATION_DROPPED）与解析段被删（PARSE_DROPPED）两条通道是否同等传播；validation 分级本身对被删行的处理是否与传播后的结论自洽（例如被删行既产生 VALIDATION finding 又降级其他检查时，两处结论不矛盾）。
0050| 
0051| ## 任务 3：新代码面审查
0052| 
0053| 1. **单一 tokenizer**（`src/io/csv.ts` 的 tokenizeCsv）：未终止引号（行级错误 + 起始物理行 + 后续行恢复）、引号内换行（物理行号）、字段起始引号 vs 字段内引号（C-02 语义）、空文件、仅表头、BOM+CRLF 组合的物理行号正确性；错误字段归属（畸形字段本身不可提取、未终止引号其后字段全不可提取）是否被 droppedRows 提取正确消费；快速路径（无引号/无 CR）与慢路径语义是否一致。
0054| 2. **文件身份** `${role}:${fileName}`：三文件同名、字面名含冒号（如 actions 文件名就是 "prices:same.csv"）、manifest 映射唯一性（每个 RowRef 恰解析到一个 manifest 条目）；anchorIssue 按身份重建引用是否完备；UI 显示与导出（JSON/HTML/CSV）中的身份名一致性。
0055| 3. **oracle 对齐后的 parity 独立性**（`oracle/reference_math.py`）：oracle 是否仍为独立重算（不读 expected.json、不调用 TS 代码、不 import TS 产物）；对齐新增的四项 parity 断言是否真的是 oracle 现算 vs TS 对照；oracle 与 TS 在 droppedRows 相关语义上是否存在未对齐面（oracle 输入为干净 fixture，parity 是否覆盖被删行场景——若不覆盖，明确指出证明力缺口范围）。
0056| 4. **loadSeq 共享代次**（`src/ui/App.tsx`、`src/ui/ImportWizard.tsx`）：demo 与文件槽位交错选择的最终状态——demo 载入中途手动选择文件、手动读取中途点 demo、Remove 后 demo 完成、连续两次 demo、demo 完成后再手动替换单槽位；加载标记是否按代次清除（旧代次完成不得清掉新代次的加载态）；运行（Run）前是否保证全部当前读取结束。
0057| 
0058| ## 任务 4：回归抽查
0059| 
0060| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际是否逐项一致，错误 CONFIRMED 计数是否为 0（`tests/unit/audit.test.ts` 等）。
0061| 2. 1000 扰动 Worker 路径：无记录跳变假设在扰动下 0 CONFIRMED / 0 CONSISTENT 的断言是否仍在位且走 Worker 路径。
0062| 3. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序是否仍有测试覆盖。
0063| 4. 性能门禁证明力：manifest 行数断言是否仍精确（50k/250k 行数 + 植入异常 finding 存在）；合成数据无被删行时该断言证明的是输入规模——判断是否需要补「有效行数」断言（R2 观察项），给出明确意见。
0064| 
0065| ## 输出格式
0066| 
0067| 1. **逐条裁定表**：21 条（R-04、R-05、R-11、R-14、R-18、R-21、N-01–N-15），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0068| 2. **传播矩阵抽查表**：至少 8 个组合 + 2 个边界专项，每行：组合描述 / 预期 / 实际路径 / 判定。
0069| 3. **新发现**：M-01、M-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据/证明力缺口或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0070| 4. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0071| 5. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0072| 
0073| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX2_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
0074| 
0075| codex
0076| 我会先核对提交、冻结规格和前两轮记录，再用本地合成数据验证结论与证据。复审会区分实际运行结果和静态代码判断，仓库源码保持只读。
0077| exec
0078| /bin/bash -lc "git rev-parse --short HEAD; ls; ls tests/unit; find . -name PROJECT_BOOK.md -o -name IMPLEMENTATION_PLAN.md; grep '"'^#'"' 05_code_review/{REVIEW_REPORT_R2,FIX2_REPORT}.md | cut -c30-150; ls src/*" in /home/hatch/workspace/p048-establishment-r3
0079|  succeeded in 0ms:
0080| b6946c5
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
0100| audit.test.ts
0101| csv-parse.test.ts
0102| decimal.test.ts
0103| distribution-audit.test.ts
0104| export-render.test.ts
0105| export.test.ts
0106| fixture-helpers.ts
0107| oracle-parity.test.ts
0108| repro-csv-quote-scan.test.ts
0109| repro-decimal-exponent.test.ts
0110| repro-distribution-weekend.test.ts
0111| repro-export-guard.test.ts
0112| repro-export-matrix.test.ts
0113| repro-hypothesis-duplicates.test.ts
0114| repro-r01-r13-r15-splits.test.ts
0115| repro-r02-r03-r05-r06-distributions.test.ts
0116| repro-r04-r08-r10-r17-sessions.test.ts
0117| repro-r11-r12-r14-traceability.test.ts
0118| repro-r2-csv.test.ts
0119| repro-r2-dropped.test.ts
0120| repro-r2-status.test.ts
0121| repro-r22-r23-r24-input.test.ts
0122| repro-split-rally.test.ts
0123| session-audit.test.ts
0124| smoke.test.ts
0125| split-audit.test.ts
0126| split-hypothesis.test.ts
0127| types-schema.test.ts
0128| validate.test.ts
0129| validation-codes.test.ts
0130| worker.test.ts
0131| R2.md:# P048 ActionAudit — T013 独立复审报告（Round 2）
0132| R2.md:## 1. 元信息
0133| R2.md:## 2. 总评：不可进入发布冻结（NO-GO）
0134| R2.md:## 3. Round 1 逐条裁定核实
0135| R2.md:## 4. 新发现明细
0136| R2.md:### 4.1 N-01 同一观察区间的被删现金行未传播至全部成员（Astra）
0137| R2.md:### 4.2 N-02 日期或 symbol 无法可靠提取时保守降级不完整（Astra）
0138| R2.md:### 4.3 N-03 全部现金行被删的合成组生成空证据引用（Astra）
0139| R2.md:### 4.4 N-04 未声明 priceBasis 的分配偏差仍可被确认（Astra；协调员独立同现）
0140| R2.md:### 4.5 N-05 消歧后的文件身份仍可能与第三个原始文件名重合（Astra；协调员独立同现）
0141| R2.md:### 4.6 N-06 非数值整数输入被分类为确定性公式违反（Astra）
0142| R2.md:### 4.7 N-07 缺失金额被隐式当作零，理论累计链仍可能继续（Astra）
0143| R2.md:### 4.8 N-08 拆股替代候选判定比裁定多一道容差条件（Astra）
0144| R2.md:### 4.9 N-09 Oracle 尚未完整复现 TS 的区间、锚点和断链定义（Astra）
0145| R2.md:### 4.10 N-10 Demo 与手动导入没有共享最新选择代次（Astra）
0146| R2.md:### 4.11 N-11 畸形尾随引号使扫描/解析状态机分歧，整文件被拒（Astra）
0147| R2.md:### 4.12 N-12 Findings 显示数量与已渲染数量不一致（Astra）
0148| R2.md:### 4.13 N-13 区间内被删拆股记录未使分配检查降级（协调员新增）
0149| R2.md:### 4.14 N-14 无法识别 action_type 的被删行被排除在保守降级之外（协调员新增）
0150| R2.md:### 4.15 N-15 被删价格行未传播至拆股/分配检查（协调员新增）
0151| R2.md:## 5. 已查无发现项（避免误报）
0152| R2.md:## 6. 修复优先级建议（供修复会话，T013 复审不改源码）
0153| R2.md:## 7. 证据索引
0154| :# P048 ActionAudit T013 fix-2 修复报告
0155| :## 1. 分组提交
0156| :## 2. 逐条修复说明
0157| :### fix2-1（`60221a7`）
0158| :### fix2-2（`be11c51`）
0159| :### fix2-3（`a4a921b`）
0160| :### fix2-4（`a216e05`）
0161| :## 3. 回归测试位置与迁移映射
0162| :## 4. 既有断言改写与理由
0163| :## 5. 与裁定的偏离
0164| :## 6. 最终门禁
0165| src/main.tsx
0166| 
0167| src/core:
0168| audit.ts
0169| decimal.ts
0170| distribution-audit.ts
0171| evidence.ts
0172| session-audit.ts
0173| split-audit.ts
0174| types.ts
0175| validate.ts
0176| 
0177| src/data:
0178| demo-aa05-actions.csv
0179| demo-aa05-prices.csv
0180| 
0181| src/io:
0182| csv.ts
0183| export.ts
0184| 
0185| src/ui:
0186| App.tsx
0187| EvidenceInspector.tsx
0188| ExportPanel.tsx
0189| Findings.tsx
0190| ImportWizard.tsx
0191| Overview.tsx
0192| ProfilePanel.tsx
0193| Timeline.tsx
0194| styles.css
0195| 
0196| src/worker:
0197| audit.worker.ts
0198| protocol.ts
0199| 
0200| exec
0201| /bin/bash -lc "ls 00_control docs; cat 05_code_review/FIX2_REPORT.md; grep -E 'PARTIALLY|"'^## '"' 05_code_review/REVIEW_REPORT_R2.md; grep '"'^## '"' 00_control/BUILD_LOG.md|tail; ls node_modules/.bin |grep vite; node -v" in /home/hatch/workspace/p048-establishment-r3
0202|  succeeded in 0ms:
0203| 00_control:
0204| BUILD_LOG.md
0205| DAY1_GATE.md
0206| GATE_MATRIX.md
0207| TASK_INDEX.md
0208| 
0209| docs:
0210| DATA_DICTIONARY.md
0211| # P048 ActionAudit T013 fix-2 修复报告
0212| 
0213| Round 2 复审（24 FIXED / 6 PARTIAL / 新发现 N-01–N-15 全 CONFIRMED，NO-GO）的修复按协调员 fix-2 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报九条）实现。R2 复现基线 14 缺陷断言失败 / 2 对照通过；修复后 16 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3）。
0214| 
0215| ## 1. 分组提交
0216| 
0217| | 组 | Commit | 内容 |
0218| | --- | --- | --- |
0219| | fix2-1 droppedRows 传播统一化 | `60221a7` | 裁定第 1 条全部 + N-03/N-07（R-04/R-05、N-01/N-02/N-03/N-07/N-13/N-14/N-15） |
0220| | fix2-2 状态与身份 | `be11c51` | N-04、N-05、N-06/R-14、N-08 文档对齐 |
0221| | fix2-3 输入与 oracle | `a4a921b` | N-11、N-09/R-18 |
0222| | fix2-4 UI | `a216e05` | N-10/R-21、N-12 |
0223| 
0224| 每组门禁证据：`evidence/test_logs/FIX2-<n>-gates.txt`；进度记录：`05_code_review/FIX2_PROGRESS.md`。
0225| 
0226| ## 2. 逐条修复说明
0227| 
0228| ### fix2-1（`60221a7`）
0229| 
0230| - **结构化通道**：`DroppedRow` 新增 `role` 与价格行 `date`；`AuditInput.droppedPrices` 新通道（Worker 组装解析+验证两段被删价格行）；各 check 接收统一 dropped 上下文，降级只降不升（`downgradeForDroppedRows`：CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），降级时证据引用被删行、missingEvidence 注明归属不明情形。
0231| - **N-02/R-04 归属提取**：`rawDate` 复用正式日历校验（`isCalendarDate`，2026-02-30 不再归入不存在的日期组）；symbol 回退 defaultSymbol 仅在 symbol 列未映射时，映射列空单元格为不可归属。Session 侧既有保守归属（symbol 已知→该 symbol 全部 session 检查；symbol 不明→全部）由此真正生效。
0232| - **N-01/R-05 区间传播**：现金类与未识别类型被删行按观察区间（cluster）聚合去重后传入每个成员检查，同区间全体成员 INDETERMINATE 并引用被删行。
0233| - **N-14 未识别 action_type**：过滤条件由「现金集 ∪ undefined」改为「排除已知拆股类型」——未识别字符串（如 `dividnd`）与 undefined 一律进入保守通道；同 (symbol, exDate) 建合成组，exDate/symbol 不可提取时按不可归属保守传播。
0234| - **N-13 被删拆股行**：拆股类被删行按区间归属（exDate ∈ (prevDate, exRowDate]）传入分配检查，因子未知→mDistribution 不可计算→INDETERMINATE（`DIST.DROPPED_SPLIT_ACTION` 证据）；同 symbol 拆股检查若窗口覆盖该 exDate 亦降级。
0235| - **N-15 被删价格行**：拆股窗口覆盖判定用实际窗口（隔离界 prev/nextExDate + 满窗位移：满 5 行的半窗排除更早/更晚日期，短窗包含）；分配区间覆盖判定用 [prevRow.date, exRow.date]（含重复日期行）；日期不可提取→该 symbol 全部相关检查降级，symbol 不可提取→全部降级。记录型与无记录拆股假设同路降级。
0236| - **N-03 合成组证据**：全部现金行被删的合成组以被删行行号为证据 rowRefs（`DIST.ACTION_RECORD` 改述被删记录），`evidence.ts` 兜底引用同步回退到 droppedActionRefs，报告结构校验通过。
0237| - **N-07 累计链**：缺失金额（被删或保留行 amount undefined）使理论乘数 undefined、理论累计链断裂并保持，不再按 0 连乘；观察链独立（AdjClose 缺失只断观察链）。理论链同断条件：货币冲突、INCLUDES 派生普通金额为负（同属「理论环节不可计算」）。
0238| 
0239| ### fix2-2（`be11c51`）
0240| 
0241| - **N-04**：priceBasis UNKNOWN 时分配全部确认分支（DOUBLE_COUNT / CAPITAL_GAIN_NOT_ADJUSTED / 普通不匹配）降 SUSPECTED，保留机制 code 并附条件性说明，与 session R-08 对齐。
0242| - **N-05/R-11 文件身份**：`RowRef.file` 恒为 `${role}:${fileName}`（角色唯一故身份唯一，字面含角色前缀的文件名亦唯一）；manifest fileName 保留原始名、(role, fileName) 为映射键；`anchorIssue` 按身份重建引用；UI 证据显示身份名、manifest 表原始名+role 列（既有）。消歧身份与第三个字面名重合的二次碰撞在构造上不可能。
0243| - **N-06/R-14 码集**：整数解析失败（非数字、超 64 字符）改 `INVALID_NUMBER`；`INVALID_VOLUME`/`INVALID_SPLIT_RATIO` 仅保留给解析成功后的域违反（负量、非正/方向矛盾比例，由 validate 层发出）。`evidence.ts` 三集合（CONFIRMED 7 / INDETERMINATE 21 / WARNING 2）与 DATA_DICTIONARY 码表逐一对应；新增 `tests/unit/validation-codes.test.ts` 以源码枚举断言每个发出码恰归一类且无陈旧条目（fail-closed）。
0244| - **N-08**：接受 R-07 实现的额外分离条件（替代候选须与记录比例分离超容差），`matchedAlternativeCandidate` 注释与 DATA_DICTIONARY R-07 表述改为三条件明示，行为不变。
0245| 
0246| ### fix2-3（`a4a921b`）
0247| 
0248| - **N-11**：`scanRecords`+`parseCsvRecords` 两状态机合并为单一 tokenizer（`tokenizeCsv`）：同一状态机切分记录、提取单元格、给出物理起始行。畸形尾随引号→行级 `INVALID_CSV`（字段按未引用文本续读恢复后续字段），未终止引号→行级 `PARSE_UNTERMINATED_QUOTE`（带行号）；两者只丢本记录并进 droppedRows 传播，不再整文件 `PARSE_STRUCTURE_MISMATCH`（该码已移除，码集/字典同步）。tokenizer 错误字段的归属按字段可靠性处理：畸形字段本身不可提取，未终止引号其后字段全不可提取，保守降级。C-02 字段起始引号语义保持，既有用例全绿；无引号/无 CR 快速路径保留（perf 不回退）。
0249| - **N-09/R-18 oracle 对齐**：`oracle/reference_math.py` 对齐锚点合并（C-01 集群+组合守卫+窗口隔离）、INCLUDES 派生普通金额（读 fixture.json 的 dividendsFieldSemantics）、缺失金额断理论链/缺 AdjClose 只断观察链/缺端点仍成簇并断链、同日多拆股唯一 exDate 窗口界（修 IndexError）、空窗口/零量 undefined、纳秒时间戳排序、拆股有效性（方向）与 TS 一致。`jump` 改为 TS 假设定义（首个通过守卫的无记录合并假设）；AA-04..07 旧 oracle 的退化 jump（比值 1、无锚点）变为 null，expected.json 已重生成，其余字段逐项核对一致。parity 新增四项独立断言（锚点合并 100→50→25、INCLUDES 派生、断链双场景、同日多拆股累计，均为 oracle 现算 vs TS）。
0250| 
0251| ### fix2-4（`a216e05`）
0252| 
0253| - **N-10/R-21**：per-role loadSeq 代次上提 App 共享（beginLoad/isLoadCurrent/endLoad/invalidateLoad）；demo 载入按 role 取代次、逐 role 应用、按代次清加载标记；手动选择与 Remove 走同一代次——最后一次选择胜出，运行前全部当前读取结束。E2E flow 11 以延迟 demo 读取验证双向胜出。
0254| - **N-12**：Findings 计数文案改为 “Showing {rendered} of {visible} matching findings ({total} total)”，与实际渲染行数一致；E2E flow 12 以 251 findings 验证 250/251→展开 251/251 与渲染行数。
0255| 
0256| ## 3. 回归测试位置与迁移映射
0257| 
0258| R2 复现 16 项（14 缺陷 + 2 对照）全部转绿并迁入：
0259| 
0260| | 来源 | 迁入 | 内容 |
0261| | --- | --- | --- |
0262| | repro-r2-astra N-01/N-02A/N-02B/N-03/N-07；repro-r2-candidates N-13/N-14/N-15 | `tests/unit/repro-r2-dropped.test.ts` | 8 项迁移 + 7 项裁定分支新增（被删价格行分配降级双向、区间隔离、被删拆股行拆股降级、不可归属双案、链独立性） |
0263| | repro-r2-candidates N-04/N-05；repro-r2-astra N-06×2/N-08 | `tests/unit/repro-r2-status.test.ts` | 5 项迁移（N-05/N-08 按裁定改写，见 §4）+ 4 项新增（N-04 普通不匹配、N-05 Astra 三碰撞、N-06 解析后矛盾仍确认、N-08 分离阳性） |
0264| | repro-r2-astra N-11；repro-r2-candidates 解析器对照组 | `tests/unit/repro-r2-csv.test.ts` | 3 项迁移 + 4 项新增（dropped 身份、畸形行传播、未终止引号双案） |
0265| | 新增 | `tests/unit/validation-codes.test.ts` | N-06 码集 fail-closed 枚举 3 测试 |
0266| | 新增 | `tests/unit/oracle-parity.test.ts` | N-09 四项独立 parity 断言 |
0267| | 新增 | `tests/e2e/audit-flow.spec.ts` flow 11/12 | N-10 竞态、N-12 计数 |
0268| 
0269| `evidence/review/repro-r2-*.test.ts` 与 repro 配置已删除（git 历史保留，运行日志 `repro_r2_run.txt` 保留）。
0270| 
0271| ## 4. 既有断言改写与理由
0272| 
0273| | 测试 | 改写 | 理由 |
0274| | --- | --- | --- |
0275| | N-05 repro（candidates） | 「manifest fileName 唯一」→「身份 `${role}:${fileName}` 唯一且每个 RowRef 恰解析到一个 manifest 条目」 | 裁定将 manifest 改为保留原始名、身份为映射键；原断言代理的 §7.4 属性（引用恰解析到一个哈希）由新断言直接验证，未弱化 |
0276| | N-08 repro（astra） | recorded 21:10/observed 1.9 期望 CONFIRMED→SUSPECTED + `SPLIT.PRICE_DEVIATION_UNCONFIRMED` | 裁定接受分离条件并修订 R-07 标准；原 repro 按旧裁定字面编写，R2 报告明示须先裁定 |
0277| | N-07 repro setup | dropped 字面量补 `role: 'actions'` | fix-2 DroppedRow 结构化契约要求 role；断言不变 |
0278| | `repro-r11-r12-r14` R-11 | manifest 名唯一→身份唯一 + 双身份 ref 存在断言 | 同 N-05 裁定 |
0279| | `repro-r11-r12-r14` R-12、`repro-r01-r13-r15`、`audit.test`、`export.test` | rowRefs 期望 `prices.csv`→`prices:prices.csv` 等（共 5 处） | N-05：RowRef.file 恒为身份名 |
0280| | `csv-parse.test` ×2 | 解析期 INVALID_VOLUME→INVALID_NUMBER（小数/负 volume） | N-06：解析失败类码 |
0281| | AA-04..07 `expected.json` | jump 对象→null（重生成） | N-09：oracle jump 对齐 TS 假设定义（无锚点即无假设）；其余字段逐项一致 |
0282| 
0283| ## 5. 与裁定的偏离
0284| 
0285| 1. **未识别 action_type 的拆股侧覆盖**：裁定写「同 (symbol, exDate) 拆股检查降级」；实现用窗口覆盖判定（exDate 落入窗口即降级），是同 exDate 规则的超集——只多降级、从不升级，方向保守。
0286| 2. **理论链断裂条件扩展**：裁定 N-07 明文为缺失金额；实现同时把货币冲突与 INCLUDES 派生普通金额为负视为理论环节不可计算（同 R-16「不可计算环节断链」原则），oracle 同步。
0287| 3. **tokenizer 错误字段归属**：裁定要求错误记录进 droppedRows 传播；实现对错误字段本身（及未终止引号其后字段）按不可提取处理，避免用恢复猜测值（如 `"X"y`→`Xy`）错误归属——属「归属不可提取保守降级」的实现细化。
0288| 4. **分配区间覆盖含端点**：被删价格行日期落在 [prevRow.date, exRow.date] 即降级（含与端点同日的重复行），裁定原文为「区间覆盖其日期」，端点同日行可能与端点行竞争，故含端点。
0289| 5. **PARSE_STRUCTURE_MISMATCH 码移除**：tokenizer 统一后该码不可达，按码集无陈旧条目纪律移除并同步字典；N-11 裁定「不再整文件 PARSE_STRUCTURE_MISMATCH」即此意。
0290| 
0291| ## 6. 最终门禁
0292| 
0293| | 命令 | Exit | 结果 |
0294| | --- | --- | --- |
0295| | `npm run typecheck` | 0 | — |
0296| | `npm run test` | 0 | 30 files / 262 tests 全过（基线 224 + 新增 38） |
0297| | `npm run build` | 0 | — |
0298| | `npm run test:e2e` | 0 | 18 passed（基线 16 + flow 11/12） |
0299| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0300| | `node scripts/verify-privacy.mjs` | 0 | 11 针全 PASS |
0301| 
0302| Repro 基线 14 failed / 2 passed（16 tests）→ 迁移后 16/16 全绿（含 2 项按裁定改写的断言，见 §4）。Perf 门禁随 e2e 全过（50k ≤5s、250k ≤8s，min-of-3 口径不变）。
0303| ## 1. 元信息
0304| ## 2. 总评：不可进入发布冻结（NO-GO）
0305| | Round 1 未完全修复（PARTIALLY_FIXED，按原严重度） | 2（R-04、R-05） | 4（R-11、R-14、R-18、R-21） | 0 | 0 |
0306| 旧项与新项共享根因（R-04/R-05↔N-01/N-02/N-13/N-14/N-15 的 droppedRows 传播、R-11↔N-05、R-14↔N-06、R-18↔N-09、R-21↔N-10），合计数不是独立根因数。Round 1 裁定汇总：FIXED 24、PARTIALLY_FIXED 6、NOT_FIXED 0——单项修复均已落地，残余问题集中在多项修复同时作用的组合场景（区间×被删行、消歧×字面文件名、解析码×分级码集）。
0307| ## 3. Round 1 逐条裁定核实
0308| 协调员核实结论与 Astra 一致（24 FIXED / 6 PARTIALLY_FIXED / 0 NOT_FIXED）。下表为 Astra 裁定 + 协调员核实方式；证据行号与回归测试用例名见 `astra_final_round2.md` §1.2–§1.4，此处不重复抄录。
0309| | R-04 | **PARTIALLY_FIXED** | 正常缺失标签路径贯通；归属失败两路径未保守降级（N-02 双变体已复现） |
0310| | R-05 | **PARTIALLY_FIXED** | 同日缺失与合成组已实现；区间内跨日传播（N-01）、未知类型排除（N-14）、合成组空引用（N-03）未覆盖 |
0311| | R-11 | **PARTIALLY_FIXED** | 一般重名已消歧；消歧身份与字面文件名可再重合（N-05 已复现） |
0312| | R-14 | **PARTIALLY_FIXED** | 代码集枚举完整（30 码：7 确定性 + 21 输入不足 + 2 警告，协调员 grep 复核一致）；解析层整数格式错误与确定性违反共用 code（N-06） |
0313| | R-18 | **PARTIALLY_FIXED** | per-symbol 累计与中位数统计量已对齐；锚点合并、INCLUDES 派生、缺失区间/AdjClose 链、同日多拆股窗口仍不对齐（N-09，含 oracle 实测崩溃） |
0314| | R-21 | **PARTIALLY_FIXED** | 手动导入代次已共享；Demo 路径未参与代次（N-10，代码路径确认） |
0315| ## 4. 新发现明细
0316| ## 5. 已查无发现项（避免误报）
0317| ## 6. 修复优先级建议（供修复会话，T013 复审不改源码）
0318| ## 7. 证据索引
0319| ## 2026-12-13 T001–T004 施工与合并
0320| ## 2026-12-13 T005–T008 施工、修复与合并
0321| ## 2026-12-13 T009 施工与合并
0322| ## 2026-12-13 T010 施工与合并
0323| ## 2026-12-13 T011 施工与合并
0324| ## 2026-12-13 T012 施工与合并
0325| ## 2026-12-13 T013 独立审查与协调员裁定
0326| ## 2026-12-13 T013 修复完成与合并
0327| ## 2026-12-13 T013 复审 round 2 与 fix-2 裁定
0328| ## 2026-12-13 T013 fix-2 完成与合并
0329| vite
0330| vitest
0331| v24.22.1
0332| 
0333| exec
0334| /bin/bash -lc "find .. -iname '*project*book*' -o -iname '*implementation*plan*'; sed -n '/复审 round 2 与 fix-2 裁定/,"'$p'"' 00_control/BUILD_LOG.md|tail -25; grep -inE 'drop|window|isolation|cluster' src/core/{split,distribution,session}-audit.ts |sed 's/src\\/core\\/\\(...\\).*ts:/\\1/'; head -55 tests/unit/repro-r2-dropped.test.ts; ls tests/e2e" in /home/hatch/workspace/p048-establishment-r3
0335| exec
0336| /bin/bash -lc "ls ..|grep -i p048; sed -n '/复审 round 2 与 fix-2 裁定/,"'$p'"' 00_control/BUILD_LOG.md|tail -20; head -50 tests/unit/repro-r2-dropped.test.ts; grep -nE 'drop(ped)?[A-Z]|[Cc]overs' src/core/{split,distribution,session}-audit.ts |sed 's/src\\/core\\/\\(...\\).*ts:/\\1/'" in /home/hatch/workspace/p048-establishment-r3
0337|  succeeded in 0ms:
0338| p048-establishment
0339| p048-establishment-fix
0340| p048-establishment-fix2
0341| p048-establishment-r2
0342| p048-establishment-r3
0343| p048-establishment-t001
0344| p048-establishment-t005
0345| p048-establishment-t009
0346| p048-establishment-t010
0347| p048-establishment-t011
0348| p048-establishment-t012
0349| p048-establishment-t013
0350| ## 2026-12-13 T013 复审 round 2 与 fix-2 裁定
0351| 
0352| - R2 裁定（commit 0a7cac6，merge 28ea71c）：R1 三十条 24 FIXED / 6 PARTIAL（R-04、R-05、R-11、R-14、R-18、R-21）/ 0 NOT_FIXED；新发现 15 条全 CONFIRMED（N-01–N-15）。总评 NO-GO。残余集中在组合场景：droppedRows 传播不完整（同区间成员、归属错误、被删拆股行、未识别 action_type、被删价格行）、文件身份二次碰撞、R-14 码集边界（非数值整数）、R-09 反向（UNKNOWN 口径下分配 CONFIRMED 未降级）、oracle 未对齐新语义（实测崩溃）。
0353| - 协调员 fix-2 裁定：
0354|   - **droppedRows 传播统一化**：被删行按其可能影响的全部检查传播——intraday 被删行→对应 (symbol,sessionDate) session 检查 INDETERMINATE，归属不可提取时保守降级该 symbol 全部 session 检查（symbol 亦不可提取则全部）；价格被删行→窗口/区间覆盖其日期的拆股与分配检查降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），日期不可提取时该 symbol 全部相关检查降级；行动被删行：现金类→同区间联合检查全体成员 INDETERMINATE（N-01）；拆股类→区间内分配检查 INDETERMINATE（因子未知，N-13）；未识别 action_type→同 symbol+exDate 的分配与拆股检查均降级（N-14）。全现金行被删的合成组证据 rowRefs 引用被删行（N-03）。缺失金额使理论累计链断裂（undefined），不得按 0 继续（N-07）。
0355|   - **N-04**：priceBasis UNKNOWN 时分配 CONFIRMED→SUSPECTED（与 session 规则一致）。
0356|   - **N-05 文件身份**：RowRef.file 恒为 `${role}:${fileName}`（角色唯一故身份唯一）；manifest fileName 保留原名，映射按 role+fileName 组合；UI 证据区显示身份名。
0357|   - **N-06/R-14 码集**：解析失败类（INVALID_NUMBER 等不可解析）→INDETERMINATE；解析成功但数据矛盾类（负量、非正价、OHLC 关系、重复、现金≤0、拆股方向）→CONFIRMED。测试枚举 csv/validate 发出的全部 code 并断言逐一归类。
0358|   - **N-08**：接受 R-07 实现的额外分离条件（保守方向），裁定修订为：替代候选须与记录比例分离超容差。
0359|   - **N-09/R-18**：oracle 对齐锚点合并、INCLUDES 派生、缺失链断裂、同日多拆股；修 IndexError；parity 测试覆盖四项。
0360|   - **N-10/R-21**：demo 载入纳入 loadSeq 代次守卫。**N-11**：扫描与解析共用同一 tokenizer；未终止引号→行级 PARSE_UNTERMINATED_QUOTE 错误并丢该行（经 droppedRows 传播），不再整文件结构不一致。**N-12**：Findings 计数文案与实际渲染数一致。
0361| - fix-2 后 Astra round 3 定向复审（droppedRows 传播矩阵 + 新发现逐条），P0/P1=0 后进 T014。
0362| 
0363| ## 2026-12-13 T013 fix-2 完成与合并
0364| 
0365| - fix-2 五 commit：`60221a7`（droppedRows 传播统一化）、`be11c51`（N-04/05/06/08）、`a4a921b`（单一 tokenizer + oracle 对齐）、`a216e05`（loadSeq 共享 + 计数文案）、`1fe0e44`（FIX2_REPORT）。N-01–N-15 全修，repro-r2 基线 14 failed/2 passed → 16/16 全绿迁入 tests/unit。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 262/262，e2e 18/18。逐 commit 合并（merge e95d172…644f66b），树一致。
0366| - 偏离 5 项（FIX2_REPORT §5）协调员接受：未识别 action_type 拆股侧窗口覆盖超集、理论链断裂扩展至货币冲突/派生负值、tokenizer 错误字段保守归属、分配区间含端点、PARSE_STRUCTURE_MISMATCH 码移除（不可达）。AA-04–07 expected.json 的 jump 字段经 oracle 对齐后重生成为 null（旧 oracle 退化跳变，其余字段逐项一致，verify:fixtures 现算比对通过）。
0367| - 下一步：Astra round 3 定向复审（N-01–N-15 逐条裁定 + droppedRows 传播矩阵组合抽查 + tokenizer/oracle 新面）；P0/P1=0 → T013 关闭进 T014 冻结。
0368| // T013 fix-2 regression set (group fix2-1): migrated from
0369| // evidence/review/repro-r2-astra.test.ts (N-01, N-02A/B, N-03, N-07)
0370| // and repro-r2-candidates.test.ts (N-13, N-14, N-15). Assertions are
0371| // unchanged; the N-07 dropped-row literal gains the structured `role`
0372| // field the fix-2 DroppedRow contract requires. Additional tests at the
0373| // end cover ruling branches the round-2 repro set did not exercise.
0374| import { describe, expect, it } from 'vitest';
0375| import { checkDistributionEvents } from '../../src/core/distribution-audit';
0376| import {
0377|   DEFAULT_AUDIT_CONFIG, validateAuditReportShape,
0378|   type AuditConfig, type AuditReport,
0379| } from '../../src/core/types';
0380| import { parseActionsCsv, parsePricesCsv } from '../../src/io/csv';
0381| import { handleAuditRequest } from '../../src/worker/audit.worker';
0382| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0383| 
0384| const DECLARED: AuditConfig = {
0385|   ...DEFAULT_AUDIT_CONFIG,
0386|   priceBasis: 'UNADJUSTED',
0387|   volumeBasis: 'UNADJUSTED',
0388|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0389|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0390| };
0391| 
0392| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0393| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0394| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0395| 
0396| function bytes(text: string): ArrayBuffer {
0397|   const encoded = new TextEncoder().encode(text);
0398|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0399| }
0400| 
0401| async function runWorker(
0402|   requestId: string,
0403|   config: AuditConfig,
0404|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0405|   defaultSymbol?: string,
0406| ): Promise<AuditReport> {
0407|   const responses: WorkerResponse[] = [];
0408|   const request: WorkerRequest = {
0409|     type: 'AUDIT',
0410|     requestId,
0411|     config,
0412|     ...(defaultSymbol !== undefined ? { defaultSymbol } : {}),
0413|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0414|   };
0415|   await handleAuditRequest(request, (r) => responses.push(r));
0416|   const result = responses.find((r) => r.type === 'RESULT');
0417|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0418| spl103:  droppedRowRefs: RowRef[];
0419| spl200:function windowCoversDate(
0420| spl217: * window covers (N-13), and dropped action rows of unrecognized type
0421| spl229:  droppedPrices: readonly DroppedRow[],
0422| spl230:  droppedActions: readonly DroppedRow[],
0423| spl233:  for (const entry of droppedPrices) {
0424| spl236:      || windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)) {
0425| spl240:  for (const entry of droppedActions) {
0426| spl247:      || windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)) {
0427| spl254:function droppedEvidenceText(dropped: readonly DroppedRow[]): string {
0428| spl370:  const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0429| spl374:      observed: droppedEvidenceText(dropped),
0430| spl375:      rowRefs: droppedRowRefs,
0431| spl414:    symbol, exDate, actionRef, factor, preRowRefs, postRowRefs, droppedRowRefs,
0432| spl426:  droppedPrices: readonly DroppedRow[] = [],
0433| spl427:  droppedActions: readonly DroppedRow[] = [],
0434| spl433:    affectingDroppedRows(action.symbol, window.pre, window.post, {}, droppedPrices, droppedActions),
0435| spl439:  droppedPrices: readonly DroppedRow[] = [],
0436| spl440:  droppedActions: readonly DroppedRow[] = [],
0437| spl469:      affectingDroppedRows(action.symbol, window.pre, window.post, bounds, droppedPrices, droppedActions),
0438| spl534:  droppedRowRefs: RowRef[];
0439| spl614:  droppedPrices: readonly DroppedRow[] = [],
0440| spl615:  droppedActions: readonly DroppedRow[] = [],
0441| spl648:      current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
0442| spl668:    droppedRowRefs: check.droppedRowRefs,
0443| spl683:  droppedPrices: readonly DroppedRow[] = [],
0444| spl684:  droppedActions: readonly DroppedRow[] = [],
0445| spl806:    droppedPrices, droppedActions,
0446| spl808:  const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0447| spl812:      observed: droppedEvidenceText(dropped),
0448| spl813:      rowRefs: droppedRowRefs,
0449| spl839:    droppedRowRefs,
0450| spl862:  droppedPrices: readonly DroppedRow[] = [],
0451| spl863:  droppedActions: readonly DroppedRow[] = [],
0452| spl888:        rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
0453| spl905:          droppedPrices,
0454| spl906:          droppedActions,
0455| dis66:  droppedActionRefs: RowRef[];
0456| dis68:  droppedPriceRefs: RowRef[];
0457| dis readonly DroppedRow[],
0458| dis351:  droppedPrices: readonly DroppedRow[],
0459| dis358:  const droppedCashRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0460| dis359:  const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
0461| dis449:  const droppedSplitRefs = droppedSplits.map((entry) => ({ file: entry.file, row: entry.row }));
0462| dis450:  const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
0463| dis451:  const droppedPriceRefs = droppedPrices.map((entry) => ({ file: entry.file, row: entry.row }));
0464| dis456:  const splitFactorUnknown = droppedSplits.length > 0;
0465| dis469:  const conclusion = droppedPrices.length > 0
0466| dis579:      rowRefs: droppedCashRefs,
0467| dis585:  if (droppedSplits.length > 0) {
0468| dis588:      observed: droppedSplits.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
0469| dis589:      rowRefs: droppedSplitRefs,
0470| dis591:        `${droppedSplits.length} split record(s) inside the observation interval were dropped `
0471| dis596:  if (droppedPrices.length > 0) {
0472| dis599:      observed: droppedPrices.map((entry) => `${entry.code} at row ${entry.row}`).join('; '),
0473| dis600:      rowRefs: droppedPriceRefs,
0474| dis602:        `${droppedPrices.length} price row(s) inside the observation interval were dropped `
0475| dis686:  if (droppedSplits.length > 0) {
0476| dis688:      `${droppedSplits.length} split record(s) inside the observation interval were dropped `
0477| dis689:      + `before the audit (${droppedSplits.map((entry) => entry.code).join(', ')}); `
0478| dis693:  if (droppedPrices.length > 0) {
0479| dis694:    const unattributed = droppedPrices.some((entry) => entry.symbol === undefined || entry.date === undefined);
0480| dis696:      `${droppedPrices.length} price row(s) inside the observation interval were dropped `
0481| dis697:      + `before the audit (${droppedPrices.map((entry) => entry.code).join(', ')})`
0482| dis746:    droppedActionRefs,
0483| dis747:    droppedPriceRefs,
0484| dis776:  droppedActions: readonly DroppedRow[] = [],
0485| dis777:  droppedPrices: readonly DroppedRow[] = [],
0486| dis799:  const cashDropped = droppedActions.filter((entry) =>
0487| dis801:  const splitDropped = droppedActions.filter((entry) =>
0488| dis803:  const droppedByKey = new Map<string, DroppedRow[]>();
0489| dis808:      const list = droppedByKey.get(key) ?? [];
0490| dis810:      droppedByKey.set(key, list);
0491| dis835:      for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) add(entry);
0492| dis859:    return droppedPrices.filter((entry) => {
0493| ses42:  droppedBarCount: number;
0494| ses43:  droppedRowRefs: RowRef[];
0495| ses206:  const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0496| ses313:      rowRefs: droppedRowRefs,
0497| ses334:  const fallbackRefs = droppedRowRefs.length > 0
0498| ses335:    ? droppedRowRefs
0499| ses406:    droppedBarCount: dropped.length,
0500| ses407:    droppedRowRefs,
0501| ses427:  droppedIntraday: readonly DroppedRow[] = [],
0502| ses455:  for (const entry of droppedIntraday) {
0503| 
0504| exec
0505| /bin/bash -lc 'D=$(echo ../browser_downloads/*/p048-extracted); grep -n '"'"'^#'"' "'$D/PROJECT_BOOK.md|grep -E '"' (6|7|11|12)'; head -22 "'$D/IMPLEMENTATION_PLAN.md; nl -ba src/core/split-audit.ts|sed -n '"'200,214p;240,250p;370,390p;798,825p'; nl -ba src/core/distribution-audit.ts|sed -n '798,917p'; grep -nE 'quote|Quote|Limit|LIMIT|rawDate|INVALID_NUMBER|tokenize|malformed|invalidField' src/io/csv.ts; sed -n '51,88p' tests/unit/repro-r2-dropped.test.ts; ls -l node_modules/.bin/vitest" in /home/hatch/workspace/p048-establishment-r3
0506|  succeeded in 0ms:
0507| 337:## 6. 数学与算法契约
0508| 339:### 6.1 数值约定
0509| 347:### 6.2 拆股因子
0510| 376:### 6.3 现金分配与 `Adj Close`
0511| 404:### 6.4 交易时段重建
0512| 423:### 6.5 状态语义
0513| 440:## 7. 数据结构与接口
0514| 442:### 7.1 输入文件
0515| 482:### 7.2 标准类型
0516| 549:### 7.3 Worker 接口
0517| 562:### 7.4 报告 Schema
0518| 665:## 11. 最小验证实验与量化门槛
0519| 710:## 12. 隐私、安全与许可证
0520| # P048 ActionAudit（行动账）实施计划书
0521| 
0522| **副标题：14 个原子任务、独立数学 Oracle、证据型 UI 与可核验发布合同**
0523| 
0524|   项目           冻结值
0525|   -------------- ----------------------------------------------------------
0526|   PROJECT_ID     `P048`
0527|   SLUG           `actionaudit`
0528|   SPEC_VERSION   `1.0.0`
0529|   计划状态       `READY_FOR_DISPATCH / NO_CODE_BUILT`
0530|   权威产品契约   `PROJECT_BOOK.md 1.0.0`
0531|   立项日期       2026-11-29
0532|   总工程预算     76 小时；硬上限 88 小时
0533|   现金预算       £0 / \$0
0534|   周期           单人两周
0535|   许可证         MIT
0536|   总控           Muse（只调度、运行门禁、核验、归档，不写业务代码或测试）
0537| 
0538| > 本计划中的工时、阈值、性能和测试数字都是待施工门槛，不是已运行成绩。每一张编码、修复、审查或集成任务卡都必须在
0539| > Muse 已实测可用的免费模型平台开启全新会话；不依赖旧聊天记忆。
0540| 
0541| ------------------------------------------------------------------------
0542|    200	function windowCoversDate(
0543|    201	  pre: readonly PriceRow[],
0544|    202	  post: readonly PriceRow[],
0545|    203	  date: string,
0546|    204	  lowerInclusive?: string,
0547|    205	  upperExclusive?: string,
0548|    206	): boolean {
0549|    207	  if (lowerInclusive !== undefined && date < lowerInclusive) return false;
0550|    208	  if (upperExclusive !== undefined && date >= upperExclusive) return false;
0551|    209	  if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
0552|    210	  if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
0553|    211	  return true;
0554|    212	}
0555|    213	
0556|    214	/**
0557|    240	  for (const entry of droppedActions) {
0558|    241	    const type = entry.actionType;
0559|    242	    // Known cash rows cannot affect a split factor; split records and
0560|    243	    // rows of unrecognized type (possibly splits) can.
0561|    244	    if (type !== undefined && CASH_ACTION_TYPES.has(type)) continue;
0562|    245	    if (entry.symbol !== undefined && entry.symbol !== symbol) continue;
0563|    246	    if (entry.exDate === undefined
0564|    247	      || windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)) {
0565|    248	      affecting.push(entry);
0566|    249	    }
0567|    250	  }
0568|    370	  const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0569|    371	  if (dropped.length > 0) {
0570|    372	    counterEvidence.push({
0571|    373	      formulaId: 'SPLIT.DROPPED_ROWS',
0572|    374	      observed: droppedEvidenceText(dropped),
0573|    375	      rowRefs: droppedRowRefs,
0574|    376	      explanation:
0575|    377	        `${dropped.length} dropped row(s) fall inside the judged window (or cannot be ruled out `
0576|    378	        + 'for it), so the window medians were computed from incomplete input.',
0577|    379	    });
0578|    380	  }
0579|    381	  if (counterEvidence.length === 0) {
0580|    382	    counterEvidence.push({
0581|    383	      formulaId: 'SPLIT.COUNTER_EVIDENCE_SCAN', observed: 'none', rowRefs: [actionRef],
0582|    384	      explanation: 'The available factor comparisons yielded no counter-evidence.',
0583|    385	    });
0584|    386	  }
0585|    387	
0586|    388	  const missingEvidence: string[] = [];
0587|    389	  if (dropped.length > 0) {
0588|    390	    const unattributed = dropped.some((entry) =>
0589|    798	  // split check (the no-record cap already keeps this at SUSPECTED or
0590|    799	  // below, so the downgrade is recorded as evidence and missing input).
0591|    800	  const dropped = affectingDroppedRows(
0592|    801	    current.symbol, pre, post,
0593|    802	    {
0594|    803	      prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
0595|    804	      nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
0596|    805	    },
0597|    806	    droppedPrices, droppedActions,
0598|    807	  );
0599|    808	  const droppedRowRefs = dropped.map((entry) => ({ file: entry.file, row: entry.row }));
0600|    809	  if (dropped.length > 0) {
0601|    810	    counterEvidence.push({
0602|    811	      formulaId: 'SPLIT.DROPPED_ROWS',
0603|    812	      observed: droppedEvidenceText(dropped),
0604|    813	      rowRefs: droppedRowRefs,
0605|    814	      explanation:
0606|    815	        `${dropped.length} dropped row(s) fall inside the judged window (or cannot be ruled out `
0607|    816	        + 'for it), so the window medians were computed from incomplete input.',
0608|    817	    });
0609|    818	    missingEvidence.push(
0610|    819	      `${dropped.length} row(s) inside the judged window were dropped before the audit `
0611|    820	      + `(${dropped.map((entry) => entry.code).join(', ')}); the window input is incomplete.`,
0612|    821	    );
0613|    822	  }
0614|    823	
0615|    824	  return {
0616|    825	    symbol: current.symbol,
0617|    798	  // belong to.
0618|    799	  const cashDropped = droppedActions.filter((entry) =>
0619|    800	    entry.actionType === undefined || !SPLIT_ACTION_TYPES.has(entry.actionType));
0620|    801	  const splitDropped = droppedActions.filter((entry) =>
0621|    802	    entry.actionType !== undefined && SPLIT_ACTION_TYPES.has(entry.actionType));
0622|    803	  const droppedByKey = new Map<string, DroppedRow[]>();
0623|    804	  const unattributable: DroppedRow[] = [];
0624|    805	  for (const entry of cashDropped) {
0625|    806	    if (entry.symbol !== undefined && entry.exDate !== undefined) {
0626|    807	      const key = `${entry.symbol}\u0000${entry.exDate}`;
0627|    808	      const list = droppedByKey.get(key) ?? [];
0628|    809	      list.push(entry);
0629|    810	      droppedByKey.set(key, list);
0630|    811	      if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
0631|    812	        groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
0632|    813	      }
0633|    814	    } else {
0634|    815	      unattributable.push(entry);
0635|    816	    }
0636|    817	  }
0637|    818	  groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
0638|    819	
0639|    820	  // Fix-2 N-01: members of one observation interval share one observed
0640|    821	  // multiplier, so they share the dropped-row facts of the whole
0641|    822	  // interval: the cluster's cash-dropped set is the union over its
0642|    823	  // ex-dates (plus unattributable rows), passed to every member check.
0643|    824	  const clusterCashDropped = (cluster: IntervalCluster): DroppedRow[] => {
0644|    825	    const symbol = cluster.groups[0]!.symbol;
0645|    826	    const union: DroppedRow[] = [];
0646|    827	    const seen = new Set<string>();
0647|    828	    const add = (entry: DroppedRow) => {
0648|    829	      const key = `${entry.file}\u0000${entry.row}`;
0649|    830	      if (seen.has(key)) return;
0650|    831	      seen.add(key);
0651|    832	      union.push(entry);
0652|    833	    };
0653|    834	    for (const group of cluster.groups) {
0654|    835	      for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) add(entry);
0655|    836	    }
0656|    837	    for (const entry of unattributable) {
0657|    838	      if (entry.symbol === undefined || entry.symbol === symbol) add(entry);
0658|    839	    }
0659|    840	    return union;
0660|    841	  };
0661|    842	  // Fix-2 N-13: a dropped split record whose ex-date falls in
0662|    843	  // (prevDate, exRowDate] leaves the interval's split factor unknown.
0663|    844	  const clusterSplitDropped = (cluster: IntervalCluster): DroppedRow[] => {
0664|    845	    const symbol = cluster.groups[0]!.symbol;
0665|    846	    return splitDropped.filter((entry) => {
0666|    847	      if (entry.symbol !== undefined && entry.symbol !== symbol) return false;
0667|    848	      if (entry.exDate === undefined) return true;
0668|    849	      if (cluster.prevRow !== undefined && entry.exDate <= cluster.prevRow.date) return false;
0669|    850	      if (cluster.exRow !== undefined && entry.exDate > cluster.exRow.date) return false;
0670|    851	      return true;
0671|    852	    });
0672|    853	  };
0673|    854	  // Fix-2 N-15: a dropped price row dated within [prevDate, exRowDate]
0674|    855	  // could have been an interval endpoint (or displaced one), so the
0675|    856	  // interval input is incomplete.
0676|    857	  const clusterPriceDropped = (cluster: IntervalCluster): DroppedRow[] => {
0677|    858	    const symbol = cluster.groups[0]!.symbol;
0678|    859	    return droppedPrices.filter((entry) => {
0679|    860	      if (entry.symbol !== undefined && entry.symbol !== symbol) return false;
0680|    861	      if (entry.date === undefined) return true;
0681|    862	      if (cluster.prevRow !== undefined && entry.date < cluster.prevRow.date) return false;
0682|    863	      if (cluster.exRow !== undefined && entry.date > cluster.exRow.date) return false;
0683|    864	      return true;
0684|    865	    });
0685|    866	  };
0686|    867	
0687|    868	  // R-03: cluster ex-dates by observation interval (prevRow, exRow). The
0688|    869	  // interval identity is the pair of price rows the ex-date maps to.
0689|    870	  const clusters = new Map<string, IntervalCluster>();
0690|    871	  const clusterOf = new Map<DistributionGroup, IntervalCluster>();
0691|    872	  for (const group of groups) {
0692|    873	    const rows = pricesBySymbol.get(group.symbol) ?? [];
0693|    874	    const prevRow = [...rows].reverse().find((row) => row.date < group.exDate);
0694|    875	    const exRow = rows.find((row) => row.date >= group.exDate);
0695|    876	    const rowKey = (row: PriceRow | undefined) =>
0696|    877	      row === undefined ? 'none' : `${row.sourceFile}\u0000${row.sourceRow}`;
0697|    878	    const key = `${group.symbol}\u0000${rowKey(prevRow)}\u0000${rowKey(exRow)}`;
0698|    879	    const cluster = clusters.get(key) ?? { groups: [], prevRow, exRow };
0699|    880	    cluster.groups.push(group);
0700|    881	    clusters.set(key, cluster);
0701|    882	    clusterOf.set(group, cluster);
0702|    883	  }
0703|    884	
0704|    885	  const checks = groups.map((group) => {
0705|    886	    const cluster = clusterOf.get(group)!;
0706|    887	    return buildCheck(
0707|    888	      group, cluster, actions,
0708|    889	      clusterCashDropped(cluster), clusterSplitDropped(cluster), clusterPriceDropped(cluster),
0709|    890	      config,
0710|    891	    );
0711|    892	  });
0712|    893	
0713|    894	  // Multi-interval accumulation per symbol, in ex-date order. Each
0714|    895	  // observation interval multiplies the chain exactly once (R-03), and a
0715|    896	  // broken chain stays broken: once a link is uncomputable the cumulative
0716|    897	  // value remains undefined instead of restarting from 1 (R-16).
0717|    898	  const checksByGroup = new Map<DistributionGroup, DistributionCheck>();
0718|    899	  groups.forEach((group, index) => checksByGroup.set(group, checks[index]!));
0719|    900	  const orderedClusters = [...clusters.values()].sort((a, b) =>
0720|    901	    compareText(a.groups[0]!.symbol, b.groups[0]!.symbol)
0721|    902	    || compareText(a.groups[0]!.exDate, b.groups[0]!.exDate));
0722|    903	  const cumulativeBySymbol = new Map<string, {
0723|    904	    started: boolean;
0724|    905	    observed?: Decimal;
0725|    906	    theoretical: Map<DistributionInterpretationKind, Decimal | undefined>;
0726|    907	  }>();
0727|    908	  for (const cluster of orderedClusters) {
0728|    909	    const symbol = cluster.groups[0]!.symbol;
0729|    910	    const state = cumulativeBySymbol.get(symbol) ?? {
0730|    911	      started: false,
0731|    912	      observed: undefined,
0732|    913	      theoretical: new Map(),
0733|    914	    };
0734|    915	    const representative = checksByGroup.get(cluster.groups[0]!)!;
0735|    916	    const observedBase = state.started ? state.observed : new Decimal(1);
0736|    917	    state.observed = observedBase !== undefined && representative.mDistribution !== undefined
0737| 4:// code (R-26). tokenizeCsv below implements the exact record/quote
0738| 10:  LIMITS,
0739| 76:   * Row-level tokenizer error (malformed or unterminated quote).
0740| 79:   * unterminated quote every later field is swallowed with it.
0741| 99: * Fix-2 N-11: one tokenizer state machine splits records, extracts
0742| 103: * PARSE_STRUCTURE_MISMATCH on malformed trailing quotes).
0743| 106: * - a quote opens a quoted field only at field start (C-02: a quote
0744| 107: *   inside an unquoted field, e.g. symbol AB"CD, is literal text);
0745| 108: *   inside quotes `""` is an escaped quote and separators/delimiters
0746| 110: * - a closing quote followed by a character other than a delimiter,
0747| 111: *   separator, or EOF is malformed: the record carries an INVALID_CSV
0748| 112: *   error, the field continues as unquoted text to the next delimiter,
0749| 115: * - a quoted field unterminated at EOF carries a
0750| 120:function tokenizeCsv(text: string): TokenizedRecord[] {
0751| 122:  // Fast path: no quotes and no CR means records are plain lines.
0752| 147:          const quote = text.indexOf('"', index);
0753| 148:          if (quote === -1) {
0754| 152:          line += countPhysicalLines(text, segmentStart, quote);
0755| 153:          if (text[quote + 1] === '"') {
0756| 154:            segments.push(text.slice(segmentStart, quote), '"');
0757| 155:            index = quote + 2;
0758| 159:          segments.push(text.slice(segmentStart, quote));
0759| 160:          index = quote + 1;
0760| 168:            code: 'PARSE_UNTERMINATED_QUOTE', message: 'Quoted field unterminated',
0761| 179:              code: 'INVALID_CSV', message: 'Trailing quote on quoted field is malformed',
0762| 229: * tokenizer as the full parser, so the import preview offers exactly
0763| 230: * the columns the parser will see — including quoted headers
0764| 236:  const [header] = tokenizeCsv(content);
0765| 243:const DECIMAL_CACHE_LIMIT = 8192;
0766| 250:  if (decimalCache.size >= DECIMAL_CACHE_LIMIT) decimalCache.clear();
0767| 266:  role: 'prices', fields: PRICE_FIELDS, required: REQUIRED_PRICE_FIELDS, maxRows: LIMITS.maxPriceRows,
0768| 269:  role: 'actions', fields: ACTION_FIELDS, required: REQUIRED_ACTION_FIELDS, maxRows: LIMITS.maxActionRows,
0769| 272:  role: 'intraday', fields: INTRADAY_FIELDS, required: REQUIRED_INTRADAY_FIELDS, maxRows: LIMITS.maxIntradayRows,
0770| 284:    message: `The file has ${byteSize} bytes. The limit is ${LIMITS.maxFileBytes} bytes.`,
0771| 368:  if (byteSize > LIMITS.maxFileBytes) return fileTooLarge(result, byteSize);
0772| 379:  const records = tokenizeCsv(content);
0773| 435:  const rawDate = (cells: string[], field: string): string | undefined => {
0774| 444:    tokenizerError?: { code: string; fieldIndex: number },
0775| 446:    // Fix-2 N-11: a tokenizer-error field's recovered value is a guess
0776| 449:    // unterminated quote also swallows every later field.
0777| 451:      if (tokenizerError === undefined) return true;
0778| 454:      return tokenizerError.code === 'PARSE_UNTERMINATED_QUOTE'
0779| 455:        ? columnIndex < tokenizerError.fieldIndex
0780| 456:        : columnIndex !== tokenizerError.fieldIndex;
0781| 461:      reliable(field) ? rawDate(cells, field) : undefined;
0782| 483:  for (const [index, tokenized] of records.entries()) {
0783| 485:    const cells = tokenized.cells;
0784| 486:    const sourceRow = tokenized.startLine;
0785| 487:    if (tokenized.error === undefined && isBlank(cells)) continue;
0786| 489:    if (tokenized.error !== undefined) {
0787| 490:      // Fix-2 N-11: a malformed or unterminated quote drops only its
0788| 493:      record.error(tokenized.error.code, tokenized.error.message);
0789| 494:      noteDropped(cells, sourceRow, tokenized.error.code, tokenized.error);
0790| 563:    this.error('INVALID_NUMBER', `${field} has an invalid decimal value ${describeValue(value)}.`, field);
0791| 572:    // is a parse failure (INVALID_NUMBER -> INDETERMINATE), not a
0792| 578:      'INVALID_NUMBER',
0793| 684:  if (bytes.length > LIMITS.maxFileBytes) return fileTooLarge(result, bytes.length);
0794|   return result.report;
0795| }
0796| 
0797| describe('N-01 dropped cash row in a shared observation interval', () => {
0798|   it('both interval members downgrade when one member amount is missing', async () => {
0799|     const report = await runWorker('n01', DECLARED, [
0800|       {
0801|         role: 'prices', fileName: 'prices.csv',
0802|         text: [PRICE_HEADER,
0803|           'X,2026-03-06,100,100,100,100,98,1',
0804|           'X,2026-03-09,100,100,100,100,100,1',
0805|         ].join('\n'),
0806|       },
0807|       {
0808|         role: 'actions', fileName: 'actions.csv',
0809|         text: [ACTION_HEADER,
0810|           'X,2026-03-07,cash_dividend,2,,',
0811|           'X,2026-03-08,cash_dividend,,,',
0812|         ].join('\n'),
0813|       },
0814|     ]);
0815|     const dists = report.findings.filter((f) => f.category === 'DISTRIBUTION');
0816|     // Spec-correct (§6.3/§6.5): the shared interval input is incomplete,
0817|     // so no member may be CONSISTENT.
0818|     expect(dists.length).toBeGreaterThan(0);
0819|     expect(dists.every((f) => f.status !== 'CONSISTENT')).toBe(true);
0820|   });
0821| });
0822| 
0823| describe('N-02A calendar-invalid session_date in a dropped row', () => {
0824|   it('a 2026-02-30 intraday row downgrades the valid session day', async () => {
0825|     const report = await runWorker('n02a', DECLARED, [
0826|       {
0827|         role: 'prices', fileName: 'prices.csv',
0828|         text: [PRICE_HEADER, 'X,2026-03-10,100,100,100,100,100,1'].join('\n'),
0829|       },
0830|       {
0831|         role: 'intraday', fileName: 'intraday.csv',
0832| lrwxrwxrwx 6 root root 20 Dec 13 02:42 node_modules/.bin/vitest -> ../vitest/vitest.mjs
0833| 
0834| exec
0835| /bin/bash -lc 'node_modules/.bin/vitest run --no-cache >/tmp/r3unit 2>&1; tail /tmp/r3unit' in /home/hatch/workspace/p048-establishment-r3
0836| exec
0837| /bin/bash -lc 'D=$(echo ../browser_downloads/*/p048-extracted); sed -n '"'339,439p;562,588p;665,725p' "'$D/PROJECT_BOOK.md; sed -n '"'24,44p' "'$D/IMPLEMENTATION_PLAN.md; nl -ba src/io/csv.ts|sed -n '"'161,188p;386,409p;426,437p;461,480p;496,517p'; grep -nE 'drop|anchor|identity|fileName' src/worker/audit.worker.ts; grep -nE 'it\\(' tests/unit/repro-r2*|cut -c12-120" in /home/hatch/workspace/p048-establishment-r3
0838|  succeeded in 0ms:
0839| ### 6.1 数值约定
0840| 
0841| -   所有价格、分配金额以十进制字符串解析；内部使用 `decimal.js`
0842|     或经独立审查的固定点整数表示，禁止先用二进制浮点解析后再声称精确。
0843| -   成交量用非负整数；拆股比例用正有理数 `split_num / split_den`。
0844| -   每个公式都记录 `formula_id`、口径和容差。
0845| -   任何容差只用于标记"支持/不支持"，不把市场价格的自然波动解释成数学恒等式。
0846| 
0847| ### 6.2 拆股因子
0848| 
0849| 定义拆股比例：
0850| 
0851| \[ r = `\frac{\text{new shares}}{\text{old shares}}`{=tex} \]
0852| 
0853| 对拆股日前、尚未调整的历史价格和成交量，转换到拆股后股数口径：
0854| 
0855| \[ P\_{`\text{post-basis}`{=tex}} = `\frac{P_{\text{raw}}}{r}`{=tex},
0856| `\qquad`{=tex} V\_{`\text{post-basis}`{=tex}} =
0857| V\_{`\text{raw}`{=tex}}`\cdot `{=tex}r \]
0858| 
0859| 若存在多个拆股，价格因子为所有适用拆股 `1/r_i`
0860| 的乘积，成交量因子为其倒数。
0861| 
0862| -   `price_basis=UNADJUSTED`：将上述因子作为预期转换。
0863| -   `price_basis=SPLIT_ADJUSTED`：历史价格应已按 `1/r` 调整。
0864| -   `UNKNOWN`：只报告观察到的价格/成交量变化，不做"已一致"判定。
0865| 
0866| **Split hypothesis：**
0867| 对事件日前后窗口使用中位数，而非只看单日收盘跳变。计算
0868| `pre_close_median / post_close_median`
0869| 与候选拆股比例的对数残差；成交量用
0870| `post_volume_median / pre_volume_median`
0871| 作弱佐证。成交量波动不能单独证实拆股。没有显式 action record
0872| 时，即使比例接近 2:1 或 4:1，也只能是 `SUSPECTED_ANOMALY`。
0873| 
0874| 候选比例集冻结为常见正向/反向比例：`2, 3, 4, 5, 10, 20, 1/2, 1/3, 1/4, 1/5, 1/10, 1/20`。该集合用于产生候选，不代表完整覆盖所有公司行动。
0875| 
0876| ### 6.3 现金分配与 `Adj Close`
0877| 
0878| 定义观察到的调整因子：
0879| 
0880| \[ F_t = `\frac{AdjClose_t}{Close_t}`{=tex} \]
0881| 
0882| 若除息日为 `t`，前一交易日收盘价为 `P_{t-1}`，现金分配为
0883| `D`，常见价格调整乘数为：
0884| 
0885| \[ m_D = 1 - `\frac{D}{P_{t-1}}`{=tex} \]
0886| 
0887| 对相邻日期的观察因子，使用：
0888| 
0889| \[ m\_{`\text{observed}`{=tex}} = `\frac{F_{t-1}}{F_t}`{=tex} \]
0890| 
0891| 分别构造至少两种解释：
0892| 
0893| -   普通现金分红单独计入：`D = ordinary_cash`；
0894| -   总现金分配计入：`D = ordinary_cash + capital_gain_distribution`。
0895| 
0896| 若供应商的 `Dividends` 字段可能已包含资本利得分配，而 `Capital Gains`
0897| 又单列，则必须比较"只用 Dividends"与"Dividends 再加 Capital
0898| Gains"两种解释，防止重复计入。若字段语义未知，输出
0899| `INDETERMINATE`，不能强行选一种。
0900| 
0901| 同一除息日多个现金分配按用户声明的字段语义合并后计算；不同日期的调整乘数按日期顺序累计。返还资本可作为独立事件显示，但
0902| MVP 不把它自动等同于普通现金分红。
0903| 
0904| ### 6.4 交易时段重建
0905| 
0906| intraday 每行必须包含 `session ∈ {pre, regular, post, unknown}`。
0907| 
0908| 按 `symbol + session_date` 聚合：
0909| 
0910| -   Open：该组第一条 bar 的 Open；
0911| -   High：High 最大值；
0912| -   Low：Low 最小值；
0913| -   Close：最后一条 bar 的 Close；
0914| -   Volume：Volume 求和。
0915| 
0916| 分别计算： 1. `regular_only`：只取 `session=regular`； 2.
0917| `all_sessions`：取 `pre + regular + post`，但排除 `unknown`。
0918| 
0919| 与日线 CSV 的 OHLCV 对比。若 regular-only 与日线相符而 all-session
0920| 不符，输出
0921| `SESSION_CONTAMINATION_SUSPECTED`。标签由用户/数据源提供；本产品不验证标签是否真实，也不自行推断半日市。
0922| 
0923| ### 6.5 状态语义
0924| 
0925|   ----------------------------------------------------------------------------------------------
0926|   状态                                精确定义
0927|   ----------------------------------- ----------------------------------------------------------
0928|   `CONFIRMED_INCONSISTENCY`           在明确口径和充分输入下，确定性公式被违反
0929| 
0930|   `SUSPECTED_ANOMALY`                 启发式证据支持异常，但存在合理替代解释
0931| 
0932|   `CONSISTENT`                        在声明口径和检查范围内未发现矛盾；不代表数据真实或完整
0933| 
0934|   `INDETERMINATE`                     关键口径、事件记录、时段标签或数据不足，无法作出可靠判断
0935|   ----------------------------------------------------------------------------------------------
0936| 
0937| 不允许把 `INDETERMINATE` 降级为 `CONSISTENT`，不允许把启发式候选升级为
0938| `CONFIRMED_INCONSISTENCY`。
0939| 
0940| ### 7.4 报告 Schema
0941| 
0942| `actionaudit.report/v1` 至少包含：
0943| 
0944| -   `schema_version`、`app_version`、`created_at`；
0945| -   `input_manifest[]`：文件角色、名称、字节数、行数、SHA-256；
0946| -   `config`：价格/成交量/Adj Close/Dividends 口径和容差；
0947| -   `summary`：四态计数，不输出综合黑箱分数；
0948| -   `findings[]`：类型、状态、严重程度、公式、观测/预期、原始行号、支持证据、反证、替代解释和缺失证据；
0949| -   `limitations[]`：本次未覆盖的数据和假设；
0950| -   `raw_data_modified: false`。
0951| 
0952| ## 8. 技术架构与模块划分
0953| 
0954| ### 8.1 架构
0955| 
0956| -   React + TypeScript + Vite 单页应用；
0957| -   单个 Dedicated Web Worker 负责 CSV 解析后的计算和审计；
0958| -   浏览器内存持有输入数据；WebCrypto 计算 SHA-256；
0959| -   SVG/Recharts 绘制时间轴；
0960| -   本地静态服务器只负责分发已构建静态文件；
0961| -   无后端、无数据库、无账号、无网络业务请求。
0962| 
0963| ### 8.2 模块
0964| 
0965|   模块                               责任
0966|   ---------------------------------- -----------------------------------
0967| ## 11. 最小验证实验与量化门槛
0968| 
0969| 所有样本均为合成数据，不调用真实行情 API，不使用真人参与者。
0970| 
0971| 1.  建立至少 8 个固定 fixture：clean split、split-adjusted、false
0972|     split-like move、cash dividend、capital-gain inclusion、unknown
0973|     distribution、session contamination、unknown session label。
0974| 2.  独立 oracle 对拆股与分配公式重算；TypeScript 核心实现不得调用
0975|     oracle。
0976| 3.  对每个 fixture 保存原始输入 CSV、预期 JSON 和公式推导。
0977| 4.  用固定种子生成至少 1,000 个边界/扰动案例，检查状态不会过度升级。
0978| 5.  同一输入、配置和 app version 必须产生确定性相同的 findings 内容。
0979| 
0980| 验收指标：
0981| 
0982|   -----------------------------------------------------------------------
0983|   指标                                                               门槛
0984|   ------------------------------ ----------------------------------------
0985|   固定数学 oracle                             100% fixture 与独立结果一致
0986| 
0987|   Clean/unknown 负例                                     0 个被错误升级为
0988|                                                 `CONFIRMED_INCONSISTENCY`
0989| 
0990|   未声明拆股记录                             0 个仅凭价格比例被确认为拆股
0991| 
0992|   未知分配语义                                  100% 保持 `INDETERMINATE`
0993|                                                        或明确的条件性结果
0994| 
0995|   Session 标签缺失                      不给出 regular-session 已验证结论
0996| 
0997|   输入追溯                       100% findings 能映射到原始文件哈希和行号
0998| 
0999|   确定性                                  同输入/配置 findings 字节级一致
1000| 
1001|   运行性能                       50,000 日线行 ≤5 秒；250,000 intraday 行
1002|                                                       ≤8 秒（目标机实测）
1003| 
1004|   隐私                                 审计期间 0 外部网络请求；0 遥测；0
1005|                                                              持久化源数据
1006| 
1007|   原始数据                                                 0 次修改或覆盖
1008|   -----------------------------------------------------------------------
1009| 
1010| 性能门槛是目标，不是已测成绩。浏览器和 VM 环境必须在 T001 记录。
1011| 
1012| ## 12. 隐私、安全与许可证
1013| 
1014| -   只在浏览器内存中解析；不上传、不遥测、不写持久化浏览器存储。
1015| -   输入文件名、哈希和行号可以进入导出报告；源行摘录由用户显式选择。
1016| -   HTML 导出必须转义用户输入；CSV 导出对 `= + - @`
1017|     等公式起始字符做安全处理。
1018| -   禁止外部脚本、CDN、远程字体、第三方分析 SDK。
1019| -   项目许可证 MIT；依赖只允许 MIT/BSD/Apache-2.0 等与 MIT 兼容的许可。
1020| -   不复制 GPL-3.0-only 的 QuantSkills
1021|     实现，也不复制任何未核实许可的仓库代码。
1022| -   不随项目分发真实市场数据、供应商
1023|     CSV、行情截图或受许可限制的公告全文；演示数据全部自行生成。
1024| -   用户导入数据只由用户自行负责其数据使用许可；产品不提供再分发功能。
1025| 
1026| ## 13. 风险与最大反对意见
1027| 
1028| ## 0. 不可变施工决策
1029| 
1030| 1.  **产品范围以 `PROJECT_BOOK.md` 为唯一权威。**
1031|     如计划与项目书冲突，先停工并提交 ADR，不得由施工 Agent 自行解释。
1032| 2.  只实现日线 OHLCV + 公司行动 CSV 的审计；intraday
1033|     为可选输入，只做带显式 `pre/regular/post/unknown` 标签的聚合对照。
1034| 3.  **不抓取数据、不调用 API、不自动修复。** 禁止
1035|     yfinance、Massive、PandaData 运行时联网；禁止
1036|     LLM/GPU/账号/数据库/遥测。
1037| 4.  输入原始字节永不修改。所有计算只产生报告；原始文件
1038|     SHA-256、字节数、行号必须可追溯。
1039| 5.  未知价格口径、成交量口径、分配字段语义或 session 标签不得判为
1040|     `CONSISTENT`。
1041| 6.  无显式公司行动记录的 split-like 价格跳变最多为
1042|     `SUSPECTED_ANOMALY`，不能确认为拆股。
1043| 7.  现金分红、资本利得分配、返还资本和未知现金分配必须区分；禁止把
1044|     `Dividends` 和 `Capital Gains` 机械相加而不先确认字段语义。
1045| 8.  任何 findings
1046|     都必须含支持证据、反证、替代解释、缺失证据和原始行号；不输出不可解释的总分。
1047| 9.  全部验证使用合成数据，零真人参与；测试 oracle 与产品核心实现独立。
1048| 10. 开工前必须完成四份规范实体文件的内容与章节一致性核验，并归档到
1049|    161	          closed = true;
1050|    162	          break;
1051|    163	        }
1052|    164	        if (!closed) {
1053|    165	          line += countPhysicalLines(text, segmentStart, length);
1054|    166	          segments.push(text.slice(segmentStart, length));
1055|    167	          error ??= {
1056|    168	            code: 'PARSE_UNTERMINATED_QUOTE', message: 'Quoted field unterminated',
1057|    169	            fieldIndex: cells.length,
1058|    170	          };
1059|    171	          cells.push(segments.join(''));
1060|    172	          index = length;
1061|    173	        } else {
1062|    174	          const next = text[index];
1063|    175	          if (next === undefined || next === ',' || next === '\r' || next === '\n') {
1064|    176	            cells.push(segments.join(''));
1065|    177	          } else {
1066|    178	            error ??= {
1067|    179	              code: 'INVALID_CSV', message: 'Trailing quote on quoted field is malformed',
1068|    180	              fieldIndex: cells.length,
1069|    181	            };
1070|    182	            let end = index;
1071|    183	            while (end < length && text[end] !== ',' && text[end] !== '\r' && text[end] !== '\n') end += 1;
1072|    184	            segments.push(text.slice(index, end));
1073|    185	            cells.push(segments.join(''));
1074|    186	            index = end;
1075|    187	          }
1076|    188	        }
1077|    386	    result.issues.push({
1078|    387	      code: headerRecord.error.code, severity: 'ERROR', file: fileName,
1079|    388	      row: 1, message: headerRecord.error.message,
1080|    389	    });
1081|    390	    return result;
1082|    391	  }
1083|    392	  const header = headerRecord.cells;
1084|    393	
1085|    394	  result.header = header.map((cell) => cell.trim());
1086|    395	  let firstDataRecord: string[] | undefined;
1087|    396	  for (let index = 1; index < records.length; index += 1) {
1088|    397	    const cells = records[index]?.cells ?? [];
1089|    398	    if (isBlank(cells)) continue;
1090|    399	    firstDataRecord ??= cells;
1091|    400	    result.dataRowCount += 1;
1092|    401	  }
1093|    402	
1094|    403	  const headerCellCount = firstDataRecord?.filter((cell) => STANDARD_FIELDS.has(normalizeHeader(cell))).length ?? 0;
1095|    404	  if (headerCellCount >= 2) {
1096|    405	    report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
1097|    406	    return result;
1098|    407	  }
1099|    408	  if (result.dataRowCount > schema.maxRows) {
1100|    409	    report('TOO_MANY_ROWS', `The file has ${result.dataRowCount} data rows. The limit is ${schema.maxRows}.`);
1101|    426	  // Dropped records keep an identity extracted from their raw cells so the
1102|    427	  // audit checks can attribute the loss to a symbol and date (R-04/R-05)
1103|    428	  // instead of judging the surviving rows as if nothing were missing.
1104|    429	  const rawValue = (cells: string[], field: string): string | undefined => {
1105|    430	    const columnIndex = columns.get(field);
1106|    431	    if (columnIndex === undefined) return undefined;
1107|    432	    const value = cells[columnIndex]?.trim();
1108|    433	    return value === undefined || value === '' ? undefined : value;
1109|    434	  };
1110|    435	  const rawDate = (cells: string[], field: string): string | undefined => {
1111|    436	    const value = rawValue(cells, field);
1112|    437	    // Fix-2 N-02: attribution reuses the formal calendar validation, so a
1113|    461	      reliable(field) ? rawDate(cells, field) : undefined;
1114|    462	    const actionType = attributedValue('action_type')?.toLowerCase();
1115|    463	    // Fix-2 N-02: the default symbol fills attribution only when no
1116|    464	    // symbol column is mapped (the same condition under which the formal
1117|    465	    // parser would use it). A mapped-but-empty symbol cell is
1118|    466	    // unattributable, never silently the default symbol's row.
1119|    467	    const symbol = columns.has('symbol')
1120|    468	      ? attributedValue('symbol')
1121|    469	      : (options.defaultSymbol?.trim() ? options.defaultSymbol : undefined);
1122|    470	    result.droppedRows.push({
1123|    471	      role: schema.role,
1124|    472	      file: fileName,
1125|    473	      row: sourceRow,
1126|    474	      code,
1127|    475	      symbol,
1128|    476	      date: attributedDate('date'),
1129|    477	      sessionDate: attributedDate('session_date'),
1130|    478	      exDate: attributedDate('ex_date'),
1131|    479	      ...(actionType !== undefined ? { actionType } : {}),
1132|    480	    });
1133|    496	    }
1134|    497	    if (cells.length !== header.length) {
1135|    498	      record.error('RAGGED_ROW', `The row has ${cells.length} cells. The header has ${header.length} columns.`);
1136|    499	      noteDropped(cells, sourceRow, 'RAGGED_ROW');
1137|    500	      continue;
1138|    501	    }
1139|    502	    const issueCount = result.issues.length;
1140|    503	    const row = readRow(record);
1141|    504	    if (row !== undefined && result.issues.length === issueCount) {
1142|    505	      result.rows.push(row);
1143|    506	    } else {
1144|    507	      noteDropped(cells, sourceRow, result.issues[issueCount]?.code ?? 'PARSE_DROPPED');
1145|    508	    }
1146|    509	  }
1147|    510	  return result;
1148|    511	}
1149|    512	
1150|    513	class CsvRecord {
1151|    514	  constructor(
1152|    515	    private cells: string[],
1153|    516	    private columns: Map<string, number>,
1154|    517	    private issues: ValidationIssue[],
1155| 52:  identity: (row: T) => Partial<DroppedRow>,
1156| 55:  const dropped: DroppedRow[] = [];
1157| 61:    dropped.push({
1158| 67:      ...identity(row),
1159| 70:  return dropped;
1160| 118:  // identity is always `${role}:${fileName}`. Roles are unique per
1161| 120:  // literal file name itself looks like a disambiguated identity
1162| 122:  // identity is the parser sourceFile and therefore every RowRef.file;
1163| 123:  // the manifest keeps the original fileName next to its role, and the
1164| 124:  // identity is recovered as `${role}:${fileName}`.
1165| 125:  const identityOf = (file: WorkerFilePayload): string => `${file.role}:${file.fileName}`;
1166| 129:    new Uint8Array(pricesFile.bytes), identityOf(pricesFile),
1167| 137:    ? parseActionsBytes(new Uint8Array(actionsFile.bytes), identityOf(actionsFile), {
1168| 140:    : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
1169| 146:    ? parseIntradayBytes(new Uint8Array(intradayFile.bytes), identityOf(intradayFile), {
1170| 149:    : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
1171| 164:  // Manifest entries keep the original file name; (role, fileName) is
1172| 165:  // the mapping key that recovers the RowRef identity (fix-2 N-05).
1173| 167:    await buildManifestEntry('prices', pricesFile.fileName, new Uint8Array(pricesFile.bytes), pricesParsed.dataRowCount),
1174| 170:    manifest.push(await buildManifestEntry('actions', actionsFile.fileName, new Uint8Array(actionsFile.bytes), actionsParsed.dataRowCount));
1175| 173:    manifest.push(await buildManifestEntry('intraday', intradayFile.fileName, new Uint8Array(intradayFile.bytes), intradayParsed.dataRowCount));
1176| 183:    droppedIntraday: [
1177| 184:      ...intradayParsed.droppedRows,
1178| 189:    droppedActions: [
1179| 190:      ...actionsParsed.droppedRows,
1180| 196:    // Fix-2 N-15: dropped price rows reach the split/distribution checks
1181| 198:    droppedPrices: [
1182| 199:      ...pricesParsed.droppedRows,
1183| repro-r2-csv.test.ts:50:  it('valid row after a malformed-quote row survives with a row-level error', () => {
1184| repro-r2-csv.test.ts:60:  it('the malformed record enters droppedRows with its physical line and identity', (
1185| repro-r2-csv.test.ts:75:  it('a malformed-quote cash row downgrades its distribution through droppedRows', as
1186| repro-r2-csv.test.ts:98:  it('reports PARSE_UNTERMINATED_QUOTE on the record start line and drops only that r
1187| repro-r2-csv.test.ts:109:  it('an unterminated intraday record downgrades the session day through droppedRows
1188| repro-r2-csv.test.ts:129:  it('CR-only file with a quoted field parses with correct physical rows', () => {
1189| repro-r2-csv.test.ts:137:  it('quoted field with embedded CRLF keeps later physical rows correct', () => {
1190| repro-r2-dropped.test.ts:55:  it('both interval members downgrade when one member amount is missing', async (
1191| repro-r2-dropped.test.ts:81:  it('a 2026-02-30 intraday row downgrades the valid session day', async () => {
1192| repro-r2-dropped.test.ts:105:  it('the dropped row is not silently attributed to the default symbol only', as
1193| repro-r2-dropped.test.ts:129:  it('report shape stays valid when every cash row of a date was dropped', async
1194| repro-r2-dropped.test.ts:153:  it('theoretical cumulative stays undefined after a missing-amount interval', (
1195| repro-r2-dropped.test.ts:182:  it('distribution is not CONFIRMED when the interval split record was dropped a
1196| repro-r2-dropped.test.ts:210:  it('distribution is not CONSISTENT when a same-date row of unknown type was dr
1197| repro-r2-dropped.test.ts:235:  it('split is not CONSISTENT when a post-window price row was dropped', async (
1198| repro-r2-dropped.test.ts:262:  it('downgrades a CONSISTENT distribution to INDETERMINATE', async () => {
1199| repro-r2-dropped.test.ts:284:  it('downgrades a CONFIRMED distribution to SUSPECTED', async () => {
1200| repro-r2-dropped.test.ts:303:  it('a dropped price row in one interval does not downgrade another interval', 
1201| repro-r2-dropped.test.ts:325:  it('downgrades the recorded split check whose window covers the dropped split 
1202| repro-r2-dropped.test.ts:353:  it('a cash row with an unextractable ex-date downgrades every interval of its 
1203| repro-r2-dropped.test.ts:374:  it('a price row with an unextractable date downgrades the split check', async 
1204| repro-r2-dropped.test.ts:397:  it('the observed chain continues while the theoretical chain is broken', () =>
1205| repro-r2-status.test.ts:58:  it('double-count match does not CONFIRM while priceBasis is UNKNOWN', async () =
1206| repro-r2-status.test.ts:84:  it('a plain mismatch also downgrades to SUSPECTED under UNKNOWN basis, and confi
1207| repro-r2-status.test.ts:108:  it('every RowRef resolves to exactly one manifest entry when a literal name equ
1208| repro-r2-status.test.ts:136:  it('identities stay unique for the Astra triple-collision shape', async () => {
1209| repro-r2-status.test.ts:158:  it('volume "N/A" is input insufficiency, not a confirmed formula violation', as
1210| repro-r2-status.test.ts:170:  it('split_num "unknown" is input insufficiency, not a confirmed formula violati
````

