# P048 ActionAudit — T013 定向复审报告（Round 3）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `b6946c5`（分支 `p048-r3`；fix-2 五 commit 已合并：`60221a7`、`be11c51`、`a4a921b`、`a216e05`、`1fe0e44`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 3（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 2 报告 `05_code_review/REVIEW_REPORT_R2.md`、修复报告 `05_code_review/FIX2_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round3.md` |
| 复审原始输出 | `evidence/review/astra_output_round3.txt`（317,419 字节，exit 0，90,453 tokens）、`astra_final_round3.md`（提取的最终答复） |
| 复现证据 | `evidence/review/repro-r3-astra.test.ts`（Astra 新发现 M-01–M-07 + M-10 共 9 项，全部复现失败）、`repro-r3-coordinator.test.ts`（协调员传播矩阵探针 19 项：16 对照通过、3 缺陷复现）、`vitest.repro-r3.config.ts`、`repro_r3_astra_run.txt`、`repro_r3_coordinator_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 30 files / 262 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 18 passed（首轮与 Codex/探针并发时 perf 250k 三次尝试 22677/26098/29013ms 超 8000ms 限，机器空闲后单独重跑 perf 两项全过，日志 `evidence/review/gates_round3.txt`、`e2e_round3.txt`、`perf_round3_rerun.txt`） |

**核实方法**：协调员逐条阅读了 Astra 21 条裁定与 7 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：M-01（双变体）、M-02（含无 Y 行对照 CONFIRMED）、M-03（双顺序）、M-04、M-05、M-06、M-07 均经复现确认，无 REJECTED。协调员另行发现 3 条 Astra 未报告的问题（M-08、M-09、M-10，其中 M-10 由 Astra 的观察项提升），均已复现。协调员另以 19 项探针独立抽查传播矩阵（窗口边缘、区间边缘、双向降级、验证通道、跨 symbol 隔离、tokenizer 物理行、文件身份），16 项对照通过。

**Codex 调用记录**：单次调用成功，未被 cybersecurity-risk flag 拦截，exit 0，输出完整覆盖逐条裁定、20 组传播矩阵、两项边界专项、新代码面四项与回归抽查。Astra 在沙箱内自行运行了 Worker 级复现（脚本存其 /tmp，未入仓）；其结论与协调员独立复现一致。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 21 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（Astra M-01–M-07 + 协调员 M-08–M-10） | 4（M-01、M-02、M-03、M-08） | 2（M-04、M-07） | 3（M-05、M-06、M-10） | 1（M-09） |
| **合计（逐 ID 门禁计数）** | **4** | **2** | **3** | **1** |

21 条裁定汇总：FIXED 16、PARTIALLY_FIXED 5（R-04、R-05、N-02、N-11、N-14）、NOT_FIXED 0。fix-2 的传播架构在单点路径上成立（协调员 16 项对照探针与 Astra 20 组矩阵中 15 组正确），残余缺陷集中在**归属可靠性的组合面**：同一记录多个畸形字段（M-01）、未终止引号吞并后续记录（M-02）、ragged 行字段错位（M-08）——三者都是「归属提取把猜测值当可靠值」，与 R2 的 N-02 同根；另有一条跨检查通道遗漏（被删日线未达 session，M-03）。

**阻断发布的直接理由**（均为已复现的错误结论，非推测）：

1. 同一记录两个畸形字段时，第二个畸形字段的恢复值被当作可靠 symbol/action_type，目标检查仍可 `CONSISTENT`（M-01）；增加一个错误字段反而使结论从 INDETERMINATE 恢复为 CONSISTENT，直接违反只降不升。
2. 未终止引号吞并后续有效记录，被吞记录所属 symbol 的冲突数据消失，session 误判 `CONSISTENT`（对照组为 `CONFIRMED_INCONSISTENCY`，M-02）。
3. 同日两条冲突日线时 session 结论由文件顺序决定 `CONSISTENT` 或 `CONFIRMED_INCONSISTENCY`，被删日线未传播至 session 检查（M-03）。
4. ragged 行多出的前导单元格使被删价格行被误归属到其他 symbol（或日期被移出窗口），拆股检查误判 `CONSISTENT`（M-08）。

按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。修复须另开全新会话（任务卡纪律），优先级见 §7。

## 3. 逐条裁定核实（21 条）

协调员核实结论与 Astra 一致（16 FIXED / 5 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 Astra 明示规则：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 M 项（N-15→M-03）；同一归属/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回归用例名见 `astra_final_round3.md` §1，此处记协调员核实方式。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| R-04 | **PARTIALLY_FIXED** | 直接路径（缺标签、日历无效、空 symbol）已修复；多畸形字段（M-01）与吞行（M-02）仍可绕过保守归属，双复现确认 |
| R-05 | **PARTIALLY_FIXED** | 区间传播与合成组已实现；归属不可靠时仍误归属（M-01/M-08），且缺 symbol 时区间外误降级（M-05） |
| R-11 | FIXED | 读码 + 探针 P5：三文件同名、字面名含角色前缀均唯一映射；每个 RowRef 恰解析到一个 manifest 条目 |
| R-14 | FIXED | 读码：三码集互斥、枚举测试 fail-closed。负量词法分类另计 M-10（P2，不推翻分级架构） |
| R-18 | FIXED | 读码 + parity 四项现算对照确认为 oracle 现算 vs TS；droppedRows 不在 oracle 证明范围内（§6 观察） |
| R-21 | FIXED | 读码：per-role 代次共享、过期读取不提交不清标记；五种交错静态追踪无误。e2e flow 11 双向并发覆盖不足（观察） |
| N-01 | FIXED | 读码 `clusterCashDropped` 区间并集；探针与 Astra 矩阵 05 均双成员 INDETERMINATE 且引用同一被删行 |
| N-02 | **PARTIALLY_FIXED** | R2 双变体已修复（探针 P7 通过）；多错误字段与 ragged 错位仍误归属（M-01、M-08） |
| N-03 | FIXED | 读码：合成组 actionRefs 回退被删行；报告结构校验通过（探针 P4a 附带验证） |
| N-04 | FIXED | 读码：三确认分支共用 `confirm()`，UNKNOWN 统一降 SUSPECTED（distribution-audit.ts:300-335） |
| N-05 | FIXED | 同 R-11；探针 P5 含 validation 锚定到 intraday 身份的断言 |
| N-06 | FIXED | 读码：整数解析失败 INVALID_NUMBER；已解析域违反保留确定性码。带符号整数另计 M-10 |
| N-07 | FIXED | 读码：missingAmount 使理论乘数 undefined 并断链。被删价格行区间的累计链另计 M-09（P3） |
| N-08 | FIXED | 读码：三条件分离标准已明示于注释与字典，阴性/阳性双测在位 |
| N-09 | FIXED | 同 R-18；oracle 不读 expected、不调 TS，fixture.json 仅供声明配置 |
| N-10 | FIXED | 同 R-21 |
| N-11 | **PARTIALLY_FIXED** | 尾随畸形引号恢复已修复（探针 P4b）；未终止引号吞行（M-02）与多错误字段（M-01）未覆盖 |
| N-12 | FIXED | 读码：文案区分 rendered/matching/total（Findings.tsx:100-102）；e2e flow 12 绿 |
| N-13 | FIXED | 读码 + 探针 P3d：区间内被删拆股使分配 INDETERMINATE；prevRow 同日边界不误降级 |
| N-14 | **PARTIALLY_FIXED** | 普通拼写错误双通道已覆盖；畸形 action_type 作第二错误字段时被误认已知现金类型（M-01 变体 B） |
| N-15 | FIXED | 探针 P3a/P3b/P6/P8/P9：满窗位移、短窗补入、验证通道、CONFIRMED→SUSPECTED 双向降级均正确。日线→session 通道遗漏另计 M-03 |

FIX2_REPORT §5 五项偏离复核（协调员与 Astra 一致）：① 未识别类型扩大至拆股窗口——接受（方向保守）；② 理论链断裂扩展——接受；③ tokenizer 错误字段保守归属——原则接受、实现不完整（M-01/M-02/M-08 即其反例）；④ 分配区间含端点——接受；⑤ PARSE_STRUCTURE_MISMATCH 移除——接受。

## 4. droppedRows 传播矩阵抽查汇总

Astra 20 组组合 + 协调员 19 项探针，覆盖：被删来源（价格/现金/拆股/未识别类型/intraday）× 检查（拆股记录型/无记录假设/分配/session/validation）× 归属（齐全/仅 symbol/均不可提取）× 原因（坏标签、坏时间戳、非数值、金额缺失、未识别 action_type、未终止引号、超限、重复键、OHLC 矛盾）。

**正确（抽查通过）**：满窗位移（首行前/末行后不误降级）、短窗补入、相邻拆股隔离界、区间联合传播、被删拆股开闭区间 (prevDate, exRowDate]、prevRow 同日不误降级、区间外现金行不影响区间内结论、CONFIRMED→SUSPECTED 与 CONSISTENT→INDETERMINATE 双向降级、解析/验证两通道等价传播（INVALID_NUMBER 与 INVALID_OHLC/DUPLICATE 均达拆股与分配）、跨 symbol 隔离、不可归属行动行全 symbol 保守降级、被删日线缺失时 session INDETERMINATE、降级证据引用被删行且 missingEvidence 明示。

**错误**：M-01（矩阵 15）、M-02（矩阵 16）、M-03（矩阵 17）、M-05（边界专项 B 两行）、M-08（协调员探针 P1a/P1b）。系统级「只降不升」不变量在降级函数层面成立（`downgradeForDroppedRows` 正确），但 M-01/M-02/M-03/M-08 使被删事实根本未进入目标检查，不变量在系统层面不成立。

## 5. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r3_astra_run.txt`（M-01–M-07、M-10）与 `repro_r3_coordinator_run.txt`（M-08、M-09）。

### 5.1 M-01 同一记录多个畸形字段，后续错误字段仍被当作可靠身份（Astra）

- **严重度**：P0｜**状态**：CONFIRMED（双变体复现）
- **位置**：`src/io/csv.ts:167-180`（`error ??=` 只保留首个错误）、`csv.ts:446-462`（reliable() 只排除单个 fieldIndex）
- **问题**：tokenizer 每条记录只保存第一个错误的 fieldIndex；归属判断只排除该索引。第二个畸形字段的恢复值（如 `"Y"z`→`Yz`、`"cash_"dividend`→`cash_dividend`）被认作可靠 symbol/action_type。
- **触发 A**（session）：intraday 含 note 首列，行 `"a"b,"Y"z,...` → 被删行归属 Yz，X 的 session 仍 `CONSISTENT` 且不引用该行。
- **触发 B**（拆股）：actions 行 `"X"z,2026-03-10,"cash_"dividend,2,,` → action_type 被认作已知现金类型，拆股检查排除该行 → `CONSISTENT`（仅保留一个错误字段时为 INDETERMINATE——多一个错误反而升级结论）。
- **期望**（§6.2、§6.4、§6.5、§7.4、计划 §0）：全部畸形字段均不可靠；归属按完整不可靠字段集判定。
- **复现**：`repro-r3-astra.test.ts` M-01 ×2。
- **修复方向**：tokenizer 保存全部不可靠字段索引（及未终止引号的不可提取起始索引），noteDropped 按集合判定；补 symbol/date/action_type 分别作第二错误字段的回归。

### 5.2 M-02 未终止引号吞并后续有效记录（Astra）

- **严重度**：P0｜**状态**：CONFIRMED（复现，含对照组）
- **位置**：`src/io/csv.ts:147-172`（未闭合时 index=length）、`csv.ts:446-462`
- **问题**：未终止引号把文件尾部全部吞入该字段；被吞的后续记录不产生任何 droppedRow。droppedRow 本身按引号前字段归属（Y/03-10），被吞内容可能属于其他 symbol/日期却无任何传播。
- **触发**：X 日线 50；intraday 依次 X bar 50、Y 行 `"bad` 未终止、X bar 70。X session `CONSISTENT`；删去 Y 行的对照为 `CONFIRMED_INCONSISTENCY`。
- **期望**（§6.4、§6.5、§7.4、N-11 裁定）：无法无歧义恢复记录边界时，未解析尾部作为归属不明的输入缺失传播，禁止据此确认一致。
- **复现**：`repro-r3-astra.test.ts` M-02。
- **修复方向**：确认 EOF 未闭合后，未终止记录的归属一律按不可归属处理（或尾部单独生成归属不明 droppedRow）；补「未终止引号后接同/异 symbol 有效记录」回归。

### 5.3 M-03 被删日线未传播至 session 检查（Astra）

- **严重度**：P0｜**状态**：CONFIRMED（双顺序复现）
- **位置**：`src/core/audit.ts:151`（checkSessions 只收 droppedIntraday）；`src/core/session-audit.ts:423-476`
- **问题**：Worker 已构造 droppedPrices 并传给拆股/分配，但 session 检查未接收。同一 (symbol,date) 两条冲突日线时，验证保留首条、删除次条；session 对照基准随文件顺序翻转。
- **触发**：日线 50 与 70 同日冲突 + intraday 50。50 在前 → session `CONSISTENT`；70 在前 → `CONFIRMED_INCONSISTENCY`。两次均无被删日线引用。
- **期望**（§6.4、§6.5、计划 §0）：同日竞争日线使对照基准不可靠，session 降 `INDETERMINATE` 并引用被删日线。fix-2 裁定列举价格传播时未列 session，属跨检查遗漏。
- **复现**：`repro-r3-astra.test.ts` M-03（双顺序均断言 INDETERMINATE + 引用行 3）。
- **修复方向**：checkSessions 增加 droppedPrices 上下文，按 symbol+date 归属（日期不可提取扩大至该 symbol 全部 session，symbol 不可提取再扩大）；证据区分被删日线与被删 intraday。

### 5.4 M-04 文件整体拒绝时相关检查缺少输入不可用证据（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现）
- **位置**：`src/io/csv.ts:395-410`（TOO_MANY_ROWS 等在 droppedRows 建立前返回）；`src/core/split-audit.ts:798-820`
- **问题**：actions 文件超限（10001 行）整体拒绝后，核心以空行动数组生成无记录假设，missingEvidence 称「A corporate action record for the suspected split is missing」——断言记录不存在，而事实是文件未读。结论被无记录上限压在 SUSPECTED，未观察到误确认，故 P1。
- **期望**（§6.2、§6.5、§7.4）：区分「已完整审计、未找到记录」与「行动文件无法解析、无法判断」；相关 findings 携带文件级缺失事实。
- **复现**：`repro-r3-astra.test.ts` M-04。
- **修复方向**：增加文件级输入完整性状态（超限/缺必要列/结构拒绝），向相关检查传播文件级缺失证据（不虚构逐行 droppedRows）。

### 5.5 M-05 现金行动缺 symbol 但日期可靠时区间外误降级（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:837-839`（unattributable 只过滤 symbol）
- **问题**：cashDropped 不可归属路径丢弃已可靠提取的 exDate：缺 symbol、exDate=03-11 的被删现金行降级了 (03-09,03-10] 区间的分配结论。过度保守，无错误确认/一致。
- **期望**（§6.3、§6.5）：未知 symbol 扩大 symbol 集合，但可靠日期仍可排除无关区间（与 clusterSplitDropped 的开闭区间过滤一致）。
- **复现**：`repro-r3-astra.test.ts` M-05。
- **修复方向**：现金不可归属路径与拆股路径共用区间过滤，symbol 与日期可靠性分别判断。

### 5.6 M-06 不可归属行动在证据中被描述为确定落在区间内（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:686-692`（对照价格分支 693-700 有不可归属说明）
- **问题**：exDate 不可提取的被删拆股行使分配降级（正确），但 missingEvidence 称「split record(s) inside the observation interval were dropped」——无证据证明其确在区间内。拆股侧同类文本正确注明归属不明，两处不一致。
- **期望**（§7.4、计划 §0）：区分「确定落入区间」与「无法排除落入区间」。
- **复现**：`repro-r3-astra.test.ts` M-06。
- **修复方向**：现金/拆股行动的 missingEvidence 与价格分支一致地附加不可归属说明。

### 5.7 M-07 仅含未终止空引用的错误记录未计入 manifest 行数（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现）
- **位置**：`src/io/csv.ts:395-401`（计数 `isBlank` 跳过）vs `csv.ts:487`（处理时 error 记录不跳过）
- **问题**：记录 `"`（未终止空引用）恢复为 cells=[''] 并携带错误：计数阶段按 blank 跳过（manifest rowCount 不含它），处理阶段却生成 PARSE_UNTERMINATE_QUOTE 并进 droppedRows。manifest 行数与实际参与解析/错误报告的记录数不一致，削弱 §7.4 可追溯性与 R-25 性能门禁的证明力。
- **期望**（§7.4）：计数与处理采用同一空记录标准；该例 rowCount 应为 2。
- **复现**：`repro-r3-astra.test.ts` M-07。
- **修复方向**：统一 `isIgnorableRecord()` 判定用于计数与逐行处理；补 `"`、空引用未闭合、正常空行对照回归。

### 5.8 M-08 ragged 行字段错位使被删行被误归属（协调员新增）

- **严重度**：P0｜**状态**：CONFIRMED（双变体复现）
- **位置**：`src/io/csv.ts:494-498`（RAGGED_ROW 时 noteDropped 无可靠性标记）、`csv.ts:467-479`（按列索引提取）
- **问题**：ragged 行（单元格数 ≠ 表头）按固定列索引提取 symbol/date。多出单元格使字段错位时，提取值是猜测：前导杂散单元格使 symbol 读成他值、date 读成空；多出日期状单元格使 date 读成窗口外日期。与 M-01 同属归属可靠性契约，但机制不同（M-01 的修复不覆盖 ragged）。
- **触发 A**：价格行 `Y,X,2026-03-12,50,50,50,50,50,2`（9 单元格）→ 提取 symbol=Y、date 不可提取 → X 的拆股检查不降级 → `CONSISTENT`。
- **触发 B**：价格行 `X,2026-03-03,2026-03-12,50,50,50,50,50,2` → 提取 date=03-03，落在满前窗之外 → 不降级 → `CONSISTENT`。
- **期望**（§6.5、计划 §0、N-02 原则）：字段对齐不可靠时归属不可提取，保守降级。
- **复现**：`repro-r3-coordinator.test.ts` P1a/P1b。
- **修复方向**：RAGGED_ROW 一律按归属不可提取处理（symbol/date/action_type 均不可靠），或仅当多出/缺少的单元格位置可证明在全部归属字段之后时才提取（简单方案取前者）。

### 5.9 M-09 被删价格行区间的累计链未断裂（协调员新增）

- **严重度**：P3｜**状态**：CONFIRMED（检查层复现；无用户面呈现）
- **位置**：`src/core/distribution-audit.ts:403-404,459-461,917-933`
- **问题**：区间内有被删价格行时结论正确降级，但理论乘数仍以幸存端点的 prevClose 计算，累计理论链继续连乘（探针实测第二区间累计 0.9506）。缺失金额区间按 R-16 断链，被删价格行区间不断链，两类「环节不可靠」处理不一致。
- **影响限定**：累计乘数目前不进入 findings/证据/导出/UI（协调员全仓 grep 核实），仅作检查层数学量与 oracle parity 对照面；oracle 无被删行概念，parity 不受影响。故 P3，记录以便累计值将来呈现前先对齐语义。
- **期望**（R-16 原则）：端点可能被置换的区间，理论（及观察）累计链断裂。
- **复现**：`repro-r3-coordinator.test.ts` P2。
- **修复方向**：droppedPrices 非空时该区间理论乘数置 undefined（与 missingAmount 同路）；观察链同理评估。

### 5.10 M-10 带符号整数被分类为解析失败而非域违反（协调员提升 Astra 观察）

- **严重度**：P2｜**状态**：CONFIRMED（复现）
- **位置**：`src/io/csv.ts:40`（INTEGER_PATTERN `/^\d+$/`）、`csv.ts:566-581`；对照 `src/core/validate.ts:63-65`、`docs/DATA_DICTIONARY.md:252`
- **问题**：CSV `volume=-1` 因整数文法不接受符号而报 INVALID_NUMBER→INDETERMINATE；数据字典明示「negative volume」属确定性矛盾→CONFIRMED，validate 层的负量检查从 CSV 路径不可达。`split_num=-2`、`volume=+5` 同理。方向保守（少确认），但码表与行为不一致，INVALID_VOLUME 在产品路径上成死码。
- **期望**（§6.5、R-14 裁定）：带符号整数是已解析数值，负量/非正比例走域违反确认；非数字文本仍走 INVALID_NUMBER。
- **复现**：`repro-r3-astra.test.ts` M-10。
- **修复方向**：整数文法接受可选符号并解析为 bigint，域检查交 validate 层；同步 csv-parse 既有断言（fix-2 §4 改写的负 volume 期望须回改并说明）。

## 6. 已查无发现项（避免误报）

以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round3.md` §4–§6 与协调员探针对照组）：

- **拆股窗口覆盖判定**：满窗位移、短窗补入、相邻事件隔离界、端点同日重复行均正确（`windowCoversDate`，split-audit.ts:200-211）。
- **分配区间归属（已知 symbol/日期路径）**：区间联合传播、被删拆股开闭区间、区间外现金行隔离、prevRow 同日边界均正确。
- **降级方向**：CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED 双向实测正确；无记录假设在扰动与被删价格场景下不产生 C/F。
- **解析/验证双通道**：INVALID_NUMBER 与 INVALID_OHLC/DUPLICATE 等验证段删除同等传播至拆股与分配；VALIDATION 确定性确认与业务检查降级可并存且自洽。
- **tokenizer 正常语义**：字段起始引号、字段内字面引号（C-02）、转义引号、引号内 CRLF 后物理行、CR-only、BOM+CRLF、空文件（EMPTY_FILE）、仅表头均正确（探针 P4c/P4d 含 BOM+CRLF+引号内 CRLF 的物理行 5 断言）。
- **文件身份**：三文件同名、字面角色前缀名、反序传入、JSON/HTML/CSV 导出身份一致；核心 `runAudit` 直接调用时身份规范化依赖 Worker 输入契约（边界说明，非缺陷）。
- **oracle 独立性**：不读 expected 答案、不调 TS、不 import TS 产物；四项新 parity 为真实现算对照。证明力缺口：oracle 不实现 droppedRows 生命周期，parity 不能证明传播正确性——传播正确性由 repro 回归集与本轮矩阵承担（建议 fix-3 维护独立的输入—预期状态矩阵）。
- **loadSeq 代次**：五种交错（demo 中手动选择、手动中点 demo、Remove 后旧 demo 完成、连续两次 demo、demo 后替换单槽位）静态追踪无守卫遗漏；e2e flow 11 未真正覆盖反向并发（补测建议，非缺陷）。
- **回归抽查**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 合计 0；1000 扰动 Worker 路径 0 CONFIRMED/0 CONSISTENT 且检测数 >300 非空转；固定 createdAt 字节确定性成立。性能门禁：manifest 精确行数 + 植入异常存在断言在位，但行数证明的是逻辑记录规模而非有效行数——协调员同意 Astra 意见，fix-3 应补有效行数断言（解析/验证错误为 0、validated rows 精确计数、植入异常精确匹配），本轮不另计 M 项（M-07 为其计数一致性反例，已计 P1）。

## 7. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **归属可靠性统一化（P0 根因组）**：tokenizer 记录全部不可靠字段（M-01）；未终止引号尾部按归属不明传播（M-02）；ragged 行归属不可提取（M-08）。三者同一契约：提取值不可靠时一律走不可归属保守通道。此组同时关闭 R-04/R-05/N-02/N-11/N-14 的 PARTIALLY_FIXED。
2. **被删日线传播至 session（M-03）**：checkSessions 接收 droppedPrices，同日竞争日线降 INDETERMINATE。
3. **文件级完整性传播（M-04）+ 计数一致性（M-07）**：整体拒绝产生文件级缺失事实；计数与处理共用空记录判定。
4. **保守范围与呈现收紧**：M-05 日期有界过滤、M-06 证据措辞、M-10 带符号整数文法、M-09 累计链断裂对齐。
5. **门禁补强**：性能 fixture 有效行数断言；demo/手动双向真交错时序测试；降级断言精确化（精确状态 + RowRef + missingEvidence，替代「非 CONSISTENT」弱断言）。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r3-astra.test.ts` + `repro-r3-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 4，P0/P1=0 方可进 T014。

## 8. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round3.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round3.txt` | 复审完整输出原文（317,419 字节，exit 0） |
| `evidence/review/astra_final_round3.md` | 复审最终答复提取件（逐条裁定、20 组矩阵、M-01–M-07、新代码面、总评） |
| `evidence/review/repro-r3-astra.test.ts` | Astra 新发现复现（M-01×2、M-02、M-03、M-04、M-05、M-06、M-07、M-10） |
| `evidence/review/repro-r3-coordinator.test.ts` | 协调员探针（M-08×2、M-09 + 16 项对照：窗口/区间边缘、双向降级、验证通道、跨 symbol、tokenizer、文件身份） |
| `evidence/review/vitest.repro-r3.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r3.config.ts`） |
| `evidence/review/repro_r3_astra_run.txt` | Astra 复现运行日志（9 缺陷断言失败） |
| `evidence/review/repro_r3_coordinator_run.txt` | 协调员探针运行日志（3 缺陷断言失败、16 对照通过） |
| `evidence/review/gates_round3.txt`、`e2e_round3.txt`、`perf_round3_rerun.txt` | 基线门禁日志（typecheck/test 262/build/verify:fixtures、e2e 18、perf 空闲重跑） |

未验证事项（如实记录）：loadSeq 反向并发的真实浏览器时序（静态追踪 + flow 11 部分覆盖）；M-09 的累计值无用户面呈现（grep 核实，未做 UI 全量走查）；与 PapaParse 的历史行为差分等价性（延续 R2 记录）；性能门禁本轮首跑受并发负载影响、空闲重跑通过（min-of-3 口径不变）。
