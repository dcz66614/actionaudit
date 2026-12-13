# P048 ActionAudit — T013 定向复审报告（Round 4）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `43f356b`（分支 `p048-r4`；fix-3 四 commit 已合并：`0c9f0a3`、`e282bb9`、`c22fb1d`、`acc65b7`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 4（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 3 报告 `05_code_review/REVIEW_REPORT_R3.md`、修复报告 `05_code_review/FIX3_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round4.md` |
| 复审原始输出 | `evidence/review/astra_output_round4.txt`（312,702 字节，exit 0，83,235 tokens）、`astra_final_round4.md`（提取的最终答复） |
| 复现证据 | `evidence/review/repro-r4-astra.test.ts`（Astra 新发现 K-01–K-06 共 12 项，全部复现失败）、`repro-r4-coordinator.test.ts`（协调员探针 28 项：27 对照通过、1 缺陷复现 K-07）、`vitest.repro-r4.config.ts`、`repro_r4_astra_run.txt`、`repro_r4_coordinator_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 33 files / 301 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 18 passed（含 perf 50k/250k，机器空闲一次通过，日志 `evidence/review/gates_round4.txt`、`e2e_round4.txt`） |

**核实方法**：协调员逐条阅读了 Astra 15 条裁定与 6 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：K-01（五变体 + 协调员扩展变体 F）、K-02（双变体）、K-03、K-04、K-05、K-06 均经复现确认，无 REJECTED。协调员另行发现 1 条 Astra 未计入的问题（K-07，Astra 在 §3.1 讨论后未另计缺陷），已复现。协调员另以 28 项探针独立抽查归属可靠性矩阵与新代码面（作用域精确性、措辞、吞并行号、被删日线双通道、文件级不可用三情形、带符号整数、降级方向），27 项对照通过。

**Codex 调用记录**：单次调用成功，未被 cybersecurity-risk flag 拦截，exit 0，输出完整覆盖逐条裁定、25 组可靠性矩阵、未终止记录首行专项、新代码面四项与回归抽查。Astra 在沙箱内自行运行了 Worker 级复现（脚本存其 /tmp，未入仓）；其结论与协调员独立复现一致。Astra 注明工作树无独立规格文件，规格依据为 R3 输出中保存的章节原文与裁定引用，未独立核对规格哈希（如实记录）。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 15 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（Astra K-01–K-06 + 协调员 K-07） | 1（K-01） | 2（K-02、K-03） | 3（K-04、K-05、K-06） | 1（K-07） |
| **合计（逐 ID 门禁计数）** | **1** | **2** | **3** | **1** |

15 条裁定汇总：FIXED 10、PARTIALLY_FIXED 5（M-08、R-04、R-05、N-02、N-11）、NOT_FIXED 0。fix-3 的逐字段可靠性契约在普通组合面上成立（协调员 27 项对照探针与 Astra 25 组矩阵中 20 组正确），残余集中在**未终止引号与列错位的交叉面**：fix-3 偏离①对未终止记录无条件豁免 ragged 对齐检查，引号前已出现的额外列使错位字段仍被当作可靠身份（K-01）。另有两条证据真实性问题：被删拆股记录仍被假设证据描述为记录不存在（K-02）、类型不可靠的合成分配组断言现金身份（K-03）——结论方向保守，但证据陈述超出输入可证明的事实。

**阻断发布的直接理由**（均为已复现的错误结论或错误证据，非推测）：

1. ragged 多列 + 未终止引号组合下，被删行被误归属到其他 symbol，拆股与 session 误判 `CONSISTENT`，且可使错误 `CONFIRMED_INCONSISTENCY` 不降级（K-01；多一个解析错误反而恢复确定性结论）。
2. 已提供但被删除的拆股记录（比例无效或归属不明）存在时，无记录假设仍断言「No corporate action record declares a split at this date」与「record … is missing」（K-02）。
3. action_type 不可靠的唯一行动行使合成分配组证据断言「Every cash distribution record … was dropped」，把未知类型写成已确认的现金记录（K-03）。

按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。修复须另开全新会话（任务卡纪律），优先级见 §7。

## 3. 逐条裁定核实（15 条）

协调员核实结论与 Astra 一致（10 FIXED / 5 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R3：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 K 项（M-04→K-02、M-06→K-05、N-14→K-06）；同一归属/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回归用例名见 `astra_final_round4.md` §1，此处记协调员核实方式。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| M-01 | FIXED | 读码 `tokenizeCsv` errors[] 全记录 + `fieldClean` 逐字段排除（csv.ts:170-226、528-573）；探针 Q1/Q2/Q6 与 Astra 矩阵 01/15/16 均正确 |
| M-02 | FIXED | 读码 swallowedLines 逐行 dropped（csv.ts:198-217、593-598）；探针 Q10/Q12/Q13 行号与对账正确。首行自身错位另计 K-01 |
| M-03 | FIXED | 读码 checkSessions droppedPrices 通道（session-audit.ts:542-565）；探针 Q14/Q15/Q16 双顺序、验证/解析双通道、日期作用域均正确 |
| M-04 | FIXED | 读码 unavailableCode/unavailableFiles 全链（csv.ts:433-481、audit.worker.ts:187-208、split-audit.ts:785-803）；探针 Q17/Q18/Q24 措辞与结构正确。逐行删除通道另计 K-02 |
| M-05 | FIXED | 读码 cashDateInInterval 与拆股路径共用区间过滤（distribution-audit.ts:852-881）；探针 Q7 区间外不误降级、Q8 区间内降级 |
| M-06 | FIXED | 读码 intervalCoverageText/windowCoverageText（distribution-audit.ts:353-356、split-audit.ts:272-275）；探针 Q5/Q8 措辞与可靠性一致。混合确定性集合另计 K-05 |
| M-07 | FIXED | 读码 isIgnorable 统一计数/处理（csv.ts:453-460）；探针 Q10/Q25 可用文件对账恒等。整文件拒绝例外另计 K-07（P3） |
| M-08 | **PARTIALLY_FIXED** | 普通 ragged 已修复（探针 Q3/Q4）；未终止引号豁免对齐检查（csv.ts:525-527），ragged+未终止组合仍误归属（K-01，六变体复现） |
| M-09 | FIXED | 读码 chainBroken 累计层断链（distribution-audit.ts:965-992）；探针 Q23 CONFIRMED→SUSPECTED 方向保持 |
| M-10 | FIXED | 读码 INTEGER_PATTERN 可选符号→bigint（csv.ts:44、670-684）+ validate 域检查；探针 Q20/Q21/Q22（-0、+5、-2、30 位、5.0）均正确 |
| R-04 | **PARTIALLY_FIXED** | 普通畸形与吞行已覆盖；K-01 变体 E 使 X session 误 CONSISTENT |
| R-05 | **PARTIALLY_FIXED** | 区间传播与日期作用域已实现（探针 Q7-Q9）；K-01 变体 C 使被删现金行错误排除 X |
| N-02 | **PARTIALLY_FIXED** | 日历合法性与多字段标记正常；K-01 错位组合直接违反归属可靠性契约 |
| N-11 | **PARTIALLY_FIXED** | 吞并恢复与物理行正确（探针 Q10/Q12）；未终止记录自身错位时错误保留身份（K-01），属同一恢复契约 |
| N-14 | FIXED | 畸形 action_type 恢复值不再被认作已知现金（探针 Q6）；错位类型属 K-01，枚举无效标志语义另计 K-06 |

FIX3_REPORT §5 六项偏离复核（协调员与 Astra 一致）：① 未终止记录首行前缀可靠性——部分满足，正常对齐时安全，已多列首行豁免错位保护致 K-01，且协调员扩展变体 F 证明 cells ≤ header 的早引号情形同样不可证对齐（见 §5.1）；② M-09 累计层断链——满足；③ intraday 不合成 session、验证整文件限额按不可用——部分满足，limitations 文件级事实不足（K-04）；④ rowCount 吞并按物理行计——逐行处理范围内满足，整文件拒绝例外未写入契约（K-07）；⑤ 多 tokenizer 错误单 issue——满足；⑥ 日期作用域现金行 may-fall——单一确定性集合内满足，混合集合呈现问题见 K-05。

## 4. 归属可靠性矩阵抽查汇总

Astra 25 组组合 + 协调员 28 项探针，覆盖：畸形字段组合（symbol 坏+日期好、symbol 好+日期坏、双坏、action_type 坏+其余好、ragged 缺字段、ragged 多字段）× 检查类型（拆股记录型/无记录假设/分配/session）× 作用域（区间内/外、窗口内/外、sessionDate 命中/不命中、跨 symbol）。

**正确（抽查通过）**：日期有界跨 symbol 降级且不命中窗口/区间/sessionDate 时不误降级（探针 Q1/Q7/Q27、矩阵 07/08/12/19）；symbol 有界降级不波及他 symbol（Q2/Q9/Q16、矩阵 09/13）；双坏与普通 ragged 全降级（Q3/Q4、矩阵 03/04/05）；可靠归属确定覆盖措辞 falls、归属不明 may-fall（Q5/Q8）；降级证据引用被删行物理行号（Q1/Q13/Q14）；验证段被删行三标志可靠（Q15、矩阵 10/20）；同一被删行多检查全降级（Q26、矩阵 06/15/17）；未终止记录正常对齐时首行精确归属不吸收被吞尾部（Q13、专项 1/2）；CONFIRMED→SUSPECTED 与 CONSISTENT→INDETERMINATE 双向降级（Q23）。

**错误**：K-01（矩阵 22–25、专项 4、探针变体 A–F）、K-02（矩阵 18/20）、K-03（矩阵 15 合成组证据）、K-05（矩阵 21）。系统级「只降不升」在降级函数层面成立，但 K-01 使被删事实被误归属而未进入目标检查，不变量在系统层面不成立。

## 5. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r4_astra_run.txt`（K-01–K-06）与 `repro_r4_coordinator_run.txt`（K-07）。

### 5.1 K-01 ragged 多列与未终止引号组合使错误身份重新可信（Astra）

- **严重度**：P0｜**状态**：CONFIRMED（六变体复现，含协调员扩展变体 F）
- **位置**：`src/io/csv.ts:525-527`（alignmentUnreliable 对未终止记录无条件豁免列数检查）、`csv.ts:528-573`
- **问题**：未终止引号可解释尾部分隔符被吞导致的列数不足，却无法解释引号前已出现的额外列。当前豁免使错位后的 symbol/date/action_type 仍被当作可靠身份：被删行误归属他 symbol，目标检查不降级。协调员扩展变体 F 进一步证明：即使 cells ≤ header（早引号，如 `Y,2026-03-11,X,"bad`，4 cells vs 8 列头），引号前额外列同样不可证对齐——错位值仍可双双貌似合理（symbol=Y、date=2026-03-11），X 检查误 CONSISTENT。前缀对齐可证的充要条件是未终止字段恰占表头最后一列（cells == header，与普通记录的计数证明同标准）；其余情形额外列不可排除。
- **触发 A**（拆股+session）：prices 追加 `Y,X,2026-03-10,50,50,50,50,50,"2`（9 cells）→ X 拆股与 session 均 `CONSISTENT` 且不引用该行；去掉未闭合引号的对照四检查全 INDETERMINATE——多一个解析错误反而恢复确定性结论。
- **触发 B**（错误 CONFIRMED）：拆股后价改 100 的矛盾基线追加同一行 → X 仍 `CONFIRMED_INCONSISTENCY`（应降 SUSPECTED）。
- **触发 C/D/E**：现金行错位使 X 分配 `CONSISTENT`；错位 `cash_dividend` 被认作可靠现金类型使双 symbol 拆股 `CONSISTENT`；intraday 错位使 X session `CONSISTENT`。
- **触发 F**（协调员扩展）：`Y,2026-03-11,X,"bad` → X 拆股 `CONSISTENT`。
- **期望**（§6.2–§6.5、§7.4、计划 §0、M-08 裁定）：对齐不可证时全部归属不可靠；未终止记录仅当 cells == header（引号占末列）时保留前缀可靠性，其余情形首行与被吞行同按全不可靠保守传播。
- **复现**：`repro-r4-astra.test.ts` K-01 A–F。
- **修复方向**：移除 alignmentUnreliable 的未终止豁免（cells ≠ header 即对齐不可靠，与普通 ragged 同标准）；补六变体回归并直接断言三标志与确切降级状态。注意 fix3-regressions F:80 与协调员探针 Q10 现断言未终止首行（cells < header）前缀可靠，修复后须按新契约改写并说明（偏离①收窄至末列情形）。

### 5.2 K-02 已存在但被删除的拆股记录仍被描述为记录不存在（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（双变体复现）
- **位置**：`src/core/split-audit.ts:785-803`（无记录假设证据仅按 actionsUnavailableCode 分支）、`src/core/evidence.ts:119-127`
- **问题**：M-04 只修复了整文件拒绝分支。逐行删除的拆股记录（验证删除的无效比例、归属不明的拆股行）已正确进入假设的 dropped 证据，但同一 finding 的反证与 missingEvidence 仍断言「No corporate action record declares a split at this date」「A corporate action record for the suspected split is missing」——与输入事实冲突：记录存在，缺的是可用比例或确定归属。结论被无记录上限压在 SUSPECTED，未观察到误确认，故 P1。
- **触发**：actions 唯一行 `X,2026-03-10,stock_split,,-2,1`（验证删除）或 `,2026-03-10,stock_split,,2,1`（归属不明）+ 跳变价格 → 假设证据同时引用被删行又断言无记录。
- **期望**（§6.2、§6.5、§7.4、计划 §0）：区分「已提供拆股记录但不可用」「可能存在适用记录（归属不明）」「确无记录」三档措辞；仅当输入足以排除适用记录时才作确定无记录陈述。
- **复现**：`repro-r4-astra.test.ts` K-02 ×2。
- **修复方向**：假设证据生成时纳入 affecting droppedActions 的类型/归属确定性：可靠拆股类型被删 →「已提供拆股记录但无法用于计算」；类型或归属不明 →「无法确定是否存在适用记录」。

### 5.3 K-03 action_type 不可靠时合成分配组仍断言存在现金分配记录（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:375-377、496-512、829-845`
- **问题**：唯一行动行类型不可靠（如 `"cash_"dividend`）时，保守纳入分配通道正确，但合成组证据 `DIST.ACTION_RECORD` 断言「Every cash distribution record for 2026-03-10 was dropped…」且 observed 呈现全零金额聚合——把未知类型写成已确认的现金记录、全零聚合貌似已观测金额。结论 INDETERMINATE 方向正确，故 P1。
- **期望**（§6.3、§6.5、§7.4、计划 §0）：区分「可靠现金类型但金额缺失」与「类型未知、可能涉及现金分配」；无可靠现金记录时金额表述为 unavailable/unknown，不得呈现全零聚合。
- **复现**：`repro-r4-astra.test.ts` K-03。
- **修复方向**：合成组记录来源分类（可靠现金被删 / 类型不明被删），证据措辞按分类生成。

### 5.4 K-04 整文件不可用事实在 limitations 中退化为普通解析错误（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/audit.ts:98-114、175`（errorFileLimitations 只读 issues，不读 unavailableFiles）
- **问题**：unavailableFiles 已携带角色与拒绝码且相关检查证据正确，但 limitations 只称「had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully」——整文件拒绝（0 可用行）与部分解析不区分；TOO_MANY_SYMBOLS 的 issue 无 file 字段，limitations 退化为「unnamed input」。
- **期望**（§7.4、M-04 文件级证据要求）：limitations 明示被整体拒绝的文件身份、拒绝码、零可用记录及受影响检查范围。
- **复现**：`repro-r4-astra.test.ts` K-04。
- **修复方向**：errorFileLimitations 接收 unavailableFiles 并生成文件级条目；验证段整文件限额 issue 补 file 身份。

### 5.5 K-05 确定覆盖与可能覆盖混合时统一描述为可能覆盖（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/split-audit.ts:272-275`、`src/core/distribution-audit.ts:353-356`、`src/core/session-audit.ts:325-353`（every(certain) 二值措辞）
- **问题**：同一检查同时有确定覆盖与可能覆盖的被删行时，全部被描述为 may-fall。方向保守（低估确定性）、RowRef 齐全、无结论错误，但违反 types.ts AffectingDroppedRow 契约「Evidence wording must keep the two apart」与 §7.4 证据精度。
- **触发**：分配区间内可靠现金被删行（确定）+ 归属不明被删行（可能）同现 → missingEvidence 统一 may-fall。
- **期望**（§7.4、计划 §0）：确定与可能覆盖分开陈述并分别关联 RowRef。
- **复现**：`repro-r4-astra.test.ts` K-05。
- **修复方向**：措辞函数按 certain 分组生成两段文本（falls 组 + may-fall 组）。

### 5.6 K-06 未识别 action_type 的 reliableActionType 仍为 true（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（复现；结构化契约不一致，未观察到错误结论）
- **位置**：`src/io/csv.ts:556-560`（reliableActionType 只查非空 + tokenizer 清洁，不查枚举）
- **问题**：`action_type=mistyped` 被删行携带 actionType='mistyped' 且 reliableActionType=true。日期字段以日历合法性为可靠性条件（2026-02-30 不可靠），action_type 的正式校验是枚举，枚举无效却标可靠，两字段标准不一致。当前消费者（split 现金排除、distribution isReliableSplit）均以已知类型集合二次判断，未产生错误确定性结论；但结构化字段语义与契约（types.ts:215-224「in valid format」）不一致，后续消费者若信任该标志即破防。
- **期望**（§6.5、计划 §0、逐字段可靠性契约）：未通过枚举校验的值标不可靠（原始文本如需诊断另存）；或修订契约明示该标志仅表提取可靠性并同步字典。
- **复现**：`repro-r4-astra.test.ts` K-06。
- **修复方向**：noteDropped 对 action_type 增加 ACTION_TYPES 枚举校验（与日期日历校验对称）。

### 5.7 K-07 整文件拒绝时 rowCount 与对账契约不一致（协调员新增）

- **严重度**：P3｜**状态**：CONFIRMED（复现；Astra §3.1 讨论后未另计缺陷，协调员按字典契约计 P3）
- **位置**：`src/io/csv.ts:453-481`（计数后 TOO_MANY_ROWS/MULTI_LAYER_HEADER 提前返回）；对照 `docs/DATA_DICTIONARY.md:277`
- **问题**：字典明示 rowCount「always reconciles with parsed rows plus dropped records」。整文件拒绝（TOO_MANY_ROWS、MULTI_LAYER_HEADER）时 dataRowCount 保留计数（如 100001）而 rows+droppedRows=0，等式不成立；表头 tokenizer 错误路径则为 0。三种拒绝路径口径不一致。无结论影响，属契约文本与行为不一致。
- **期望**（§7.4、M-07 裁定）：或拒绝文件 rowCount 归零保持对账，或在字典与类型注释中明示整文件拒绝例外（rowCount 表文件内记录规模）并统一三种路径。
- **复现**：`repro-r4-coordinator.test.ts` Q25。
- **修复方向**：二选一并同步 DATA_DICTIONARY 与 csv.ts 注释；补拒绝文件 rowCount 回归。

## 6. 已查无发现项（避免误报）

以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round4.md` §3、§7 与协调员探针对照组）：

- **普通多畸形字段与普通 ragged**：第二畸形字段（symbol/日期/action_type）恢复值不进入可靠身份；ragged 多列/缺列全不可靠（探针 Q1-Q6）。
- **吞并传播物理面**：首行/中部/尾部未终止引号、吞并行数与 rowCount 对账（可用文件范围内）、被吞行物理行号（含 CRLF/CR 混合）、单 issue 锚定首行、纯空行与带错误空记录计数一致（Q10/Q12）。
- **被删日线→session**：双有效行冲突双顺序、首行无效次行有效（R-24）、解析/验证双通道、归属作用域精确（Q14/Q15/Q16/Q27）。
- **文件级不可用检查面**：actions 超限、prices 编码错误、intraday 表头错误三情形报告结构合法、检查 INDETERMINATE、假设改述无可用记录（Q17/Q18/Q19/Q24）；limitations 呈现问题另计 K-04。
- **带符号整数**：-0→0n、+5→5n、-2→INVALID_SPLIT_RATIO、30 位 bigint 精确、5.0/+ /--5→INVALID_NUMBER（Q20/Q21/Q22）；Decimal 28 位有效数字为既定精度边界，非本轮引入。
- **作用域与措辞（单一确定性集合）**：日期有界/符号有界精确、区间外不误降级、falls/may-fall 与可靠性一致、被删行引用齐全（Q1/Q5/Q7/Q8/Q9）。
- **累计断链与降级方向**：M-09 累计层断链保持、CONFIRMED→SUSPECTED 不误降 INDETERMINATE（Q23）。
- **回归抽查**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 合计 0；1000 扰动 Worker 路径 0 CONFIRMED/0 CONSISTENT 且检测数 >300；固定 createdAt 字节确定性成立；repro-r3 迁移 28 项断言未弱化（协调员 git 历史 diff 核实：仅文件头迁移注记差异）且全绿。Astra 指出迁移断言自身证明力边界（多处 `every(status !== CONSISTENT)` 弱断言、M-06 仅排除旧字符串、C 累计断言可选链）——fix-4 回归应改强断言（精确状态 + RowRef + 措辞正向断言）。

## 7. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **对齐可证性收紧（K-01，P0）**：未终止记录仅当 cells == header 时保留前缀可靠性，其余全不可靠；六变体（含早引号变体 F）转强断言回归；同步改写 F:80 与字典偏离①表述。此项同时关闭 M-08/R-04/R-05/N-02/N-11 的 PARTIALLY_FIXED。
2. **记录存在性证据统一（K-02、K-03，P1）**：拆股假设与合成分配组按「有效记录 / 已提供但不可用 / 类型或归属不明 / 文件不可用 / 确无记录」五档生成证据；联合断言 hypothesis、supporting/counterEvidence、missingEvidence 全文。
3. **文件级与措辞收紧（K-04、K-05、K-06、K-07）**：unavailableFiles 写入 limitations；确定/可能覆盖分开陈述；action_type 枚举校验入可靠性；rowCount 拒绝例外入契约。
4. **门禁补强**：迁移弱断言改强（精确状态 + RowRef + 正向措辞）；ragged×未终止交叉矩阵入常驻回归。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r4-astra.test.ts` + `repro-r4-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`（Q10 首行可靠性断言按新契约改写并说明）；再行 Astra 复审 round 5，P0/P1=0 方可进 T014。

## 8. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round4.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round4.txt` | 复审完整输出原文（312,702 字节，exit 0） |
| `evidence/review/astra_final_round4.md` | 复审最终答复提取件（逐条裁定、25 组矩阵、K-01–K-06、新代码面、总评） |
| `evidence/review/repro-r4-astra.test.ts` | Astra 新发现复现（K-01 A–F、K-02×2、K-03、K-04、K-05、K-06） |
| `evidence/review/repro-r4-coordinator.test.ts` | 协调员探针（K-07 Q25 + 27 项对照：可靠性矩阵、吞并行号、被删日线、文件不可用、带符号整数、降级方向） |
| `evidence/review/vitest.repro-r4.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r4.config.ts`） |
| `evidence/review/repro_r4_astra_run.txt` | Astra 复现运行日志（12 缺陷断言失败） |
| `evidence/review/repro_r4_coordinator_run.txt` | 协调员探针运行日志（1 缺陷断言失败、27 对照通过） |
| `evidence/review/gates_round4.txt`、`e2e_round4.txt` | 基线门禁日志（typecheck/test 301/build/verify:fixtures、e2e 18 含 perf） |

未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R3 输出保存的章节）；loadSeq 真实浏览器时序本轮未重测（e2e flow 11 绿）；性能门禁本轮一次通过（min-of-3 口径不变）。
