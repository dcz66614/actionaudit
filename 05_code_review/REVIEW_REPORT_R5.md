# P048 ActionAudit — T013 定向复审报告（Round 5）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `b2f0484`（分支 `p048-r5`；fix-4 四 commit 已合并：`5ecfd8f`、`5d538fb`、`b58a876`、`0aca802`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 5（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 4 报告 `05_code_review/REVIEW_REPORT_R4.md`、修复报告 `05_code_review/FIX4_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round5.md` |
| 复审原始输出 | `evidence/review/astra_output_round5.txt`（271,851 字节，exit 0）、`astra_final_round5.md`（提取的最终答复）；首次调用因 Codex Responses WebSocket 重连失败 + 运行环境重启中断（部分输出 227,195 字节存 `astra_output_round5_attempt1_partial.txt`，无最终答复），第二次调用完整成功 |
| 复现证据 | `evidence/review/repro-r5-astra.test.ts`（Astra 新发现 L-01–L-05 共 6 项，全部复现失败）、`repro-r5-coordinator.test.ts`（协调员探针 17 项：14 对照通过、3 缺陷复现，与 L-02/L-03/L-04 同根）、`vitest.repro-r5.config.ts`、`repro_r5_astra_run.txt`、`repro_r5_coordinator_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 36 files / 357 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 18 passed（含 perf 50k/250k，机器空闲一次通过）；`node scripts/verify-privacy.mjs` exit 0（日志 `evidence/review/gates_round5.txt`、`e2e_round5.txt`、`privacy_round5.txt`） |

**核实方法**：协调员逐条阅读了 Astra 12 条裁定与 5 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：L-01、L-02（双变体）、L-03、L-04、L-05 均经复现确认，无 REJECTED。协调员另以 17 项探针独立抽查对齐可证性矩阵与五档证据边缘（末列引号正向、计数超限、畸形尾引号、表头列序置换、已引号 symbol、CONFIRMED 精确降级、session 作用域、五档混合、rowCount 对账），14 项对照通过，3 项缺陷复现与 Astra 的 L-02（变体 B）、L-03、L-04 同根（协调员探针在 Astra 输出完成前独立构造）。两路独立探针同根命中，交叉印证。

**Codex 调用记录**：共两次调用。首次调用运行约 7 分钟后 Codex Responses WebSocket 连接失败（Reconnecting 2/5、3/5），随后运行环境重启中断，无最终答复（部分输出保留）；第二次调用 exit 0，输出完整覆盖逐条裁定、20 组对齐矩阵、五档抽查与回归抽查。两次均未被 cybersecurity-risk flag 拦截。Astra 在沙箱内自行运行了独立行为测试（脚本存其 /tmp，未入仓）；其结论与协调员独立复现一致。Astra 注明工作树无独立规格文件，规格依据为 R4 输出中保存的章节原文与裁定引用，未独立核对规格哈希（如实记录）。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 12 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（Astra L-01–L-05，协调员 3 项同根探针并入） | 0 | 3（L-01、L-02、L-03） | 1（L-04） | 1（L-05） |
| **合计（逐 ID 门禁计数）** | **0** | **3** | **1** | **1** |

12 条裁定汇总：FIXED 8、PARTIALLY_FIXED 4（K-02、K-03、K-05、K-07）、NOT_FIXED 0。fix-4 的对齐可证性契约（K-01）完整成立——R4 的 P0 未复现，20 组矩阵 + 协调员 9 项对齐探针全对，末列引号正向情形不误杀、早引号与计数超限不误采用。残余全部落在**记录存在性与逐行证据的证明精度**：窗口覆盖被当作事件当日存在性（L-01）、类型可靠但归属不可靠的现金行被用来证明特定日期现金身份（L-02）、跨文件同行号使确定性分组无法对应 RowRef（L-03）。三条均为已复现的证据陈述超出输入可证明事实，结论方向保守（SUSPECTED/INDETERMINATE 不误升），故 P1 而非 P0。另有整文件拒绝计数静默封顶（L-04，P2）与未提供可选 actions 文件时 absent 措辞过强（L-05，P3）。

**阻断发布的直接理由**（均为已复现的错误证据，非推测）：

1. 窗口内其他日期的被删拆股记录使假设断言「A corporate action record declares a split at this date, but it was dropped」（L-01；记录真实 ex_date 为 2026-03-09，跳变日为 2026-03-10）。
2. 无任何一行同时证明「2026-03-10 + 现金类型」时，合成分配组仍断言「Every usable cash distribution record for 2026-03-10 was dropped」（L-02 变体 A）；日期不可靠的现金行被无限定地引用为当日记录（变体 B）。
3. prices 与 actions 各有一行物理行号同为 6 时，混合覆盖措辞两组同写「row 6」，确定性与 RowRef 的对应关系在正文中不可辨（L-03）。

按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R4 P0×1 → R5 P0×0，残余由错误结论收敛为证据证明精度。修复须另开全新会话（任务卡纪律），优先级见 §7。

## 3. 逐条裁定核实（12 条）

协调员核实结论与 Astra 一致（8 FIXED / 4 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R4：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 L 项；同一对齐/存在性/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回归用例名见 `astra_final_round5.md` §1，此处记协调员核实方式。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| K-01 | FIXED | 读码 fieldCount + unterminatedFieldIndex + alignmentProvable（csv.ts:183-226、259-276、569-579）；探针 Q1/Q2/Q3/Q11/Q12/Q17/Q18 与 Astra 矩阵 01–20 全对，末列正向不误杀、早引号不误采用 |
| K-02 | **PARTIALLY_FIXED** | 五档典型样本全对（探针 Q5/Q6、F4 三项）；窗口覆盖被用作当日存在性证明（L-01），未提供 actions 文件落入 absent（L-05） |
| K-03 | **PARTIALLY_FIXED** | 金额未知与单行/同日混合正确（探针 Q13）；reliableCashDropped 只查类型不查归属确定性，归属不可靠现金行证明特定日期身份（L-02，探针 Q7b 同根） |
| K-04 | FIXED | 读码 errorFileLimitations 读 unavailableFiles + Worker stampLimitFile（audit.ts:107-145、audit.worker.ts:158-178）；三角色限额/结构拒绝 limitations 与锚点正确 |
| K-05 | **PARTIALLY_FIXED** | 读码 droppedCoverageText 分组（types.ts:307-320）；同文件混合正确，跨文件同行号时正文行号列表不可辨（L-03，探针 Q8 同根） |
| K-06 | FIXED | 读码 reliableActionType 含 ACTION_TYPES 枚举校验（csv.ts:598-621）；探针 Q13 mistyped 传播正确 |
| K-07 | **PARTIALLY_FIXED** | 正常/限额/普通表头拒绝三情形对账成立（探针 Q14）；表头拒绝叠加超限时 countEncountered 静默封顶且无披露（L-04，探针 Q9 同根） |
| M-08 | FIXED | 普通 ragged 与未终止 ragged 统一计数条件（探针 Q2、矩阵 02/09） |
| R-04 | FIXED | 错位 intraday 与被吞行到达 session（探针 Q18、矩阵 12–15），未复现误 CONSISTENT |
| R-05 | FIXED | 错位现金行不再排除目标 symbol（矩阵 17）；L-02 属存在性证据问题，非传播作用域问题 |
| N-02 | FIXED | 逐字段可靠性与计数不可证统一失效（探针 Q4/Q4b/Q11） |
| N-11 | FIXED | 首行不再豁免计数证明、被吞行单独传播（矩阵 06/15、探针 Q14） |

FIX4_REPORT §4 断言改写复核（协调员 git 历史 diff 核实，与 Astra 一致）：Q6 改强（弱断言→精确状态 + RowRef）、Q10/Q11/Q13 按对齐新契约改写（方向更保守、补精确状态与引用）、Q25 按封顶契约改写（精确行数 + counting stopped），无断言弱化。§5 五项偏离：① Q11/Q13 同根因改写——接受；② 五档分散承载——有条件接受（档位判定残余见 L-01/L-02/L-05）；③ K-07 已遇计数统一——部分接受（叠加超限见 L-04）；④ K-05 单一集合原措辞——接受设计（混合集合见 L-03）；⑤ e2e 噪声未入提交——接受。

## 4. 对齐可证性矩阵抽查汇总

Astra 20 组组合 + 协调员 9 项对齐探针，覆盖：字段数（== / < / > 表头）× 未终止引号位置（无 / 末列 / 中间列 / 首列）× 归属字段位置（引号前 / 引号列 / 引号后被吞）× 检查类型（拆股记录型/无记录假设/分配/session）。

**正确（抽查通过）**：末列引号且 cells==header 时前缀被采用且只降本 symbol（探针 Q1/Q12/Q17、矩阵 01/16，含 CONFIRMED→SUSPECTED 精确降级、他 symbol 保持 CONFIRMED）；cells>header 引号在最终呈现列仍全不可靠（Q2、矩阵 04）；cells<header 早引号不采用错位字段（矩阵 03/13/19）；首列未终止全不可靠（矩阵 05）；畸形尾引号只污染本字段、其余字段精确作用域（Q3/Q4/Q4b、矩阵 07/08）；表头列序置换时引号列按映射列号判定（Q11）；首行精确归属与被吞行保守传播叠加不吸收（矩阵 06/15）；窗口外可靠日期不误降级（Q4、矩阵 18）；tokenizer 文法（字段中间字面引号、转义双引号、多字段错误下标、引号内逗号不增字段数）取值正确（Astra §2.3）；验证段被删行三标志按构造可靠成立（Astra §2.4）。

**错误**：对齐面无错误。本轮错误全部在证据层：L-01（矩阵外扩展：窗口内异日记录）、L-02（五档扩展：归属不可靠现金行）、L-03（措辞扩展：跨文件行号冲突）、L-04（计数扩展：拒绝×超限交叉）、L-05（档位扩展：未提供文件）。

## 5. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r5_astra_run.txt`（L-01–L-05）与 `repro_r5_coordinator_run.txt`（Q7b/Q8/Q9 同根 + 14 对照）。

### 5.1 L-01 窗口内被删拆股记录被误述为跳变当日的记录（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/split-audit.ts:239-258`（affectingDroppedRows 窗口作用域）、`split-audit.ts:823-827`（certainSplitDropped 只查 certain + 可靠拆股类型）、`split-audit.ts:835-844、868-870`、`src/core/evidence.ts:123-124`
- **问题**：五档的 dropped 档以窗口影响集合判定存在性。被删拆股记录只要确定覆盖窗口（reliableSymbol + reliableDate + 日期在窗口内），即被陈述为跳变当日存在拆股记录，不要求 `entry.exDate === current.date`。窗口覆盖证明的是「窗口输入不完整」，不是「当日有记录」。
- **触发**：actions 唯一行 `X,2026-03-09,stock_split,,-2,1`（验证删除）+ 2026-03-10 跳变价格 → 假设为 dropped 档，counterEvidence 断言「A corporate action record declares a split at this date, but it was dropped…」并引用该行；该行真实 ex_date 为 2026-03-09。结论 SUSPECTED 方向正确，故 P1。
- **期望**（§6.2、§6.5、§7.4、计划 §0、K-02 五档契约）：存在性集合与窗口影响集合分开计算——dropped 档要求可靠拆股类型 + 可靠 symbol + exDate 恰为事件日；窗口内异日记录只进入窗口不完整证据；仅剩归属不明行时为 unknown；异日记录可明确排除且无其他候选时为 absent。
- **复现**：`repro-r5-astra.test.ts` L-01。
- **修复方向**：certainSplitDropped 增加 exDate===current.date 条件；异日 certain 行保留在 SPLIT.DROPPED_ROWS 窗口证据中；补异日正反例回归（窗口内异日、窗口外异日、当日）。

### 5.2 L-02 现金类型可靠但归属不可靠的记录被用于证明特定日期现金身份（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（双变体复现；协调员探针 Q7b 独立同根命中）
- **位置**：`src/core/distribution-audit.ts:511-539`（reliableCashDropped 只查 reliableActionType + 现金枚举）、`distribution-audit.ts:380-388`（actionRefs 取区间集合全部引用）、`distribution-audit.ts:897-924`（clusterCashDropped 区间并集含可能覆盖行）
- **问题**：合成组现金身份判定只看类型可靠性，不看该行对本组（symbol+exDate）的归属确定性。类型确为现金但日期不可靠的行被用来证明特定日期存在现金记录；DIST.ACTION_RECORD 的引用与措辞把可能覆盖行写成当日记录，与同 finding 的 DROPPED_ACTION 证据（正确标注 may-fall）确定性不一致。金额未知、理论乘数 undefined、结论 INDETERMINATE 均正确，故 P1。
- **触发 A**：`X,2026-03-10,mistyped,2,,`（归属确定、类型未知）+ `X,wrong,cash_dividend,2,,`（类型可靠、日期不可靠）→ 断言「Every usable cash distribution record for 2026-03-10 was dropped…」；无一行同时证明当日+现金。
- **触发 B**：`X,2026-03-10,cash_dividend,bad,,`（当日现金被删）+ `X,wrong,cash_dividend,2,,` → 断言「Every cash distribution record for 2026-03-10 was dropped…the references cite the dropped records」，引用含日期未知的行 3 且无限定的归属说明。
- **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 五档契约）：现金身份证明要求可靠类型 + 确定的本组归属（certain）；类型可靠但归属不可靠的行限定为可能适用；类型未知行不得断言现金身份；证据引用与措辞按三类分别陈述。
- **复现**：`repro-r5-astra.test.ts` L-02 A/B；协调员 `repro-r5-coordinator.test.ts` Q7b。
- **修复方向**：reliableCashDropped 增加 certain 条件（本组归属确定）；非 certain 的可靠现金行单独成句（may involve）；actionRefs 按确定性分组引用或在措辞中限定。

### 5.3 L-03 跨文件相同行号使混合覆盖措辞无法对应具体 RowRef（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现；协调员探针 Q8 独立同根命中）
- **位置**：`src/core/types.ts:307-320`（droppedCoverageText 的 rowList 只插值 entry.row）、`src/core/split-audit.ts:273-278、401-415、919-928`
- **问题**：K-05 分组措辞以物理行号区分确定/可能两组，但行号不带文件身份。prices 与 actions 各有一行同为物理行 6 时，正文两组同写「row 6」，读者无法由正文判定哪条 RowRef 属确定组、哪条属可能组。结构化 RowRef 集合完整，但确定性与具体引用的对应关系不可核对——正是 K-05 契约（types.ts AffectingDroppedRow「Evidence wording must keep the two apart」）要保证的证明力。
- **触发**：prices 第 6 行 X 窗口内确定被删行 + actions 第 6 行 symbol 为空的可能被删行 → explanation 为「2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 6)…」，rowRefs 为 [{prices:p,6},{actions:a,6}]。
- **期望**（§7.4、计划 §0、K-05 逐行契约）：混合集合的行号列表携带文件身份（如「prices:p row 6」），或至少在行号冲突时补文件身份，使正文可唯一对应结构化 RowRef。
- **复现**：`repro-r5-astra.test.ts` L-03；协调员 `repro-r5-coordinator.test.ts` Q8。
- **修复方向**：rowList 输出 `${entry.file} row ${entry.row}`（或冲突时补文件）；session 分组措辞（session-audit.ts:64-80）同查——其 clauses 以计数+行号呈现，跨文件冲突面相同，一并处理。

### 5.4 L-04 表头拒绝与行数超限叠加时静默截断 manifest 计数（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（复现；协调员探针 Q9 独立同根命中）
- **位置**：`src/io/csv.ts:461-473`（countEncountered 无条件 `Math.min(..., schema.maxRows + 1)`）、`csv.ts:476-506`（表头错误与 MULTI_LAYER 先于 TOO_MANY_ROWS 返回）、`src/core/audit.ts:123-130`（封顶说明仅 TOO_MANY_ROWS）
- **问题**：countEncountered 对一切整文件拒绝路径封顶于 limit+1，但封顶披露（TOO_MANY_ROWS 消息 counting stopped + limitations 封顶说明）只在拒绝码为 TOO_MANY_ROWS 时出现。MULTI_LAYER_HEADER 或表头 tokenizer 错误与超限同现时，manifest rowCount 被截断为 limit+1（如 actions 10,005 条已遇记录报 10,001），拒绝码与 limitations 均不披露截断，与字典 §277「row-limit rejection caps…limitations state the limit rejection」的契约表述不一致：非限额拒绝的已遇计数应完整，或截断须披露。无业务结论影响，故 P2。
- **触发**：actions 合法表头 + 重复表头行 + 10,003 条现金记录（共 10,005 条数据记录）→ unavailableCode=MULTI_LAYER_HEADER、rowCount=10001、parsed/dropped=0/0、无 counting stopped、无封顶说明。协调员 prices 变体（100,002 条）同结果（100001）。
- **期望**（§7.4、K-07 已遇计数契约）：非限额拒绝保留完整已遇计数，或将「计数已截断」作为独立事实对所有实际封顶路径披露（消息 + limitations），字典与代码一致。
- **复现**：`repro-r5-astra.test.ts` L-04；协调员 `repro-r5-coordinator.test.ts` Q9。
- **修复方向**：countEncountered 记录是否截断（encounteredCapped 标志），整文件拒绝时若截断则在 issue 消息与 limitations 中披露；或非 TOO_MANY_ROWS 路径不封顶计数（计数成本为线性扫描，25 MiB 上限内可接受）。

### 5.5 L-05 可选 actions 文件未提供时仍给出确定无记录措辞（Astra）

- **严重度**：P3｜**状态**：CONFIRMED（复现）
- **位置**：`src/worker/audit.worker.ts:139-145、218-222`（未提供 actions 时空解析结果、无 unavailable 标志）、`src/core/split-audit.ts:823-827`（落入 absent 档）、`src/core/evidence.ts:123-130`；对照 `docs/DATA_DICTIONARY.md:131`（actions 文件可选）
- **问题**：五档 absent 的定义是「可用文件中确无记录」。未提供 actions 文件与提供了可用空文件被等同：假设断言「No corporate action record declares a split at this date」且 missingEvidence 称记录「is missing」——输入并未提供可供核查的行动文件，该陈述超出输入可证明范围。结论仍被无记录上限压在 SUSPECTED，方向保守，故 P3。
- **触发**：只上传跳变 prices、不提供 actions → X 假设为 absent 档确定措辞。
- **期望**（§6.2、§7.4、K-02 五档契约）：区分「未提供 actions 文件」与「可用文件中无适用记录」——前者措辞为未提供公司行动文件、无法核实当日是否存在拆股记录（可复用 unavailable 档表述或新增 not-provided 档），并有独立于合法空文件的回归。
- **复现**：`repro-r5-astra.test.ts` L-05。
- **修复方向**：Worker 在 actionsFile 缺失时向核心传递 not-provided 事实（如 unavailableFiles.actions='NOT_PROVIDED' 或独立标志），假设证据按此措辞；limitations 同步说明未提供文件。

## 6. 已查无发现项（避免误报）

以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round5.md` §2、§6 与协调员探针对照组）：

- **对齐可证性全矩阵**：计数不等全失效、末列引号精确作用域、吞行叠加、畸形尾引号逐字段、表头列序置换、窗口外不误降级（§4）。
- **五档典型样本**：usable/dropped/unavailable/absent/unknown 各一例措辞与引用正确（Astra §3.1）；金额未知呈现无全零冒充（§3.2）；三角色整文件 limitations 身份/拒绝码/锚点正确（§3.3）。
- **rowCount 常规情形**：正常文件、直接超限、普通表头拒绝、表头吞行、预 tokenize 拒绝（超大/非法 UTF-8/空文件）对账成立（探针 Q14、Astra §3.4）。
- **降级方向**：拆股 CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED（含精确归属只降本 symbol，探针 Q17）、分配 CONFIRMED→SUSPECTED，未观察到升级。
- **回归抽查**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 合计 0；repro-r4 迁移 40 项断言未弱化（协调员 git diff 核实）且全绿；确定性序列化（固定 createdAt 字节一致、排序/ID/manifest 键序）成立；性能门禁 R-25 加强面保留（manifest 行数精确 + 植入 SPLIT finding 存在，min-of-3 + attempts 披露），本轮 e2e 含 perf 一次通过。Astra 注：250k 门禁只查 SPLIT 类别存在、未锁定植入事件的日期/symbol/状态，证明力有限（既有边界，非本轮退化）。

## 7. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **存在性集合与窗口集合分离（L-01、L-02，P1）**：拆股 dropped 档要求 exDate 恰为事件日；合成组现金身份要求可靠类型 + 确定本组归属。两项同属「证据陈述不得超出归属可证明范围」，补异日/归属不明交叉回归并联合断言 hypothesis、counterEvidence、missingEvidence 全文。
2. **逐行措辞携带文件身份（L-03，P1）**：droppedCoverageText 与 session 分组措辞的行号列表补 entry.file；补跨文件同行号回归。
3. **计数截断披露（L-04，P2）与未提供文件档位（L-05，P3）**：截断事实对所有封顶路径披露或非限额路径完整计数；actions 未提供与可用空文件分开措辞。
4. **门禁补强**：五档回归补交叉条件（窗口内异日、归属不明现金混合、跨文件行号冲突、拒绝×超限、未提供文件），保留现有 357 项断言不放宽。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r5-astra.test.ts` + `repro-r5-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 6，P0/P1=0 方可进 T014。

## 8. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round5.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round5.txt` | 复审完整输出原文（271,851 字节，exit 0） |
| `evidence/review/astra_output_round5_attempt1_partial.txt` | 首次调用中断的部分输出（227,195 字节，WebSocket 重连失败 + 运行环境重启，无最终答复） |
| `evidence/review/astra_final_round5.md` | 复审最终答复提取件（逐条裁定、20 组矩阵、五档抽查、L-01–L-05、总评） |
| `evidence/review/repro-r5-astra.test.ts` | Astra 新发现复现（L-01、L-02 A/B、L-03、L-04、L-05） |
| `evidence/review/repro-r5-coordinator.test.ts` | 协调员探针（Q7b/Q8/Q9 同根缺陷 + 14 项对照：对齐矩阵、五档混合、rowCount 对账） |
| `evidence/review/vitest.repro-r5.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r5.config.ts`） |
| `evidence/review/repro_r5_astra_run.txt` | Astra 复现运行日志（6 缺陷断言失败） |
| `evidence/review/repro_r5_coordinator_run.txt` | 协调员探针运行日志（3 缺陷断言失败、14 对照通过） |
| `evidence/review/gates_round5.txt`、`e2e_round5.txt`、`privacy_round5.txt` | 基线门禁日志（typecheck/test 357/build/verify:fixtures、e2e 18 含 perf、verify-privacy） |

未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R4 输出保存的章节）；Astra 未重跑浏览器性能测试（核查门禁源码与已提交测量记录），协调员本轮 e2e 含 perf 一次通过（min-of-3 口径不变）；loadSeq 真实浏览器时序本轮未重测（e2e flow 11 绿）。
