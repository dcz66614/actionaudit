## 05_code_review/REVIEW_REPORT_R3.md (part 2/2)
SHA-256: 77a40c676137a1242ad447a45cc06b9e90b1f6783c0c00ca7b951ae88ebb4b73
Bytes: 26447
Lines: 217
Part: 2/2, lines 110-217

````text
0110| - **复现**：`repro-r3-astra.test.ts` M-03（双顺序均断言 INDETERMINATE + 引用行 3）。
0111| - **修复方向**：checkSessions 增加 droppedPrices 上下文，按 symbol+date 归属（日期不可提取扩大至该 symbol 全部 session，symbol 不可提取再扩大）；证据区分被删日线与被删 intraday。
0112| 
0113| ### 5.4 M-04 文件整体拒绝时相关检查缺少输入不可用证据（Astra）
0114| 
0115| - **严重度**：P1｜**状态**：CONFIRMED（复现）
0116| - **位置**：`src/io/csv.ts:395-410`（TOO_MANY_ROWS 等在 droppedRows 建立前返回）；`src/core/split-audit.ts:798-820`
0117| - **问题**：actions 文件超限（10001 行）整体拒绝后，核心以空行动数组生成无记录假设，missingEvidence 称「A corporate action record for the suspected split is missing」——断言记录不存在，而事实是文件未读。结论被无记录上限压在 SUSPECTED，未观察到误确认，故 P1。
0118| - **期望**（§6.2、§6.5、§7.4）：区分「已完整审计、未找到记录」与「行动文件无法解析、无法判断」；相关 findings 携带文件级缺失事实。
0119| - **复现**：`repro-r3-astra.test.ts` M-04。
0120| - **修复方向**：增加文件级输入完整性状态（超限/缺必要列/结构拒绝），向相关检查传播文件级缺失证据（不虚构逐行 droppedRows）。
0121| 
0122| ### 5.5 M-05 现金行动缺 symbol 但日期可靠时区间外误降级（Astra）
0123| 
0124| - **严重度**：P2｜**状态**：CONFIRMED（复现）
0125| - **位置**：`src/core/distribution-audit.ts:837-839`（unattributable 只过滤 symbol）
0126| - **问题**：cashDropped 不可归属路径丢弃已可靠提取的 exDate：缺 symbol、exDate=03-11 的被删现金行降级了 (03-09,03-10] 区间的分配结论。过度保守，无错误确认/一致。
0127| - **期望**（§6.3、§6.5）：未知 symbol 扩大 symbol 集合，但可靠日期仍可排除无关区间（与 clusterSplitDropped 的开闭区间过滤一致）。
0128| - **复现**：`repro-r3-astra.test.ts` M-05。
0129| - **修复方向**：现金不可归属路径与拆股路径共用区间过滤，symbol 与日期可靠性分别判断。
0130| 
0131| ### 5.6 M-06 不可归属行动在证据中被描述为确定落在区间内（Astra）
0132| 
0133| - **严重度**：P2｜**状态**：CONFIRMED（复现）
0134| - **位置**：`src/core/distribution-audit.ts:686-692`（对照价格分支 693-700 有不可归属说明）
0135| - **问题**：exDate 不可提取的被删拆股行使分配降级（正确），但 missingEvidence 称「split record(s) inside the observation interval were dropped」——无证据证明其确在区间内。拆股侧同类文本正确注明归属不明，两处不一致。
0136| - **期望**（§7.4、计划 §0）：区分「确定落入区间」与「无法排除落入区间」。
0137| - **复现**：`repro-r3-astra.test.ts` M-06。
0138| - **修复方向**：现金/拆股行动的 missingEvidence 与价格分支一致地附加不可归属说明。
0139| 
0140| ### 5.7 M-07 仅含未终止空引用的错误记录未计入 manifest 行数（Astra）
0141| 
0142| - **严重度**：P1｜**状态**：CONFIRMED（复现）
0143| - **位置**：`src/io/csv.ts:395-401`（计数 `isBlank` 跳过）vs `csv.ts:487`（处理时 error 记录不跳过）
0144| - **问题**：记录 `"`（未终止空引用）恢复为 cells=[''] 并携带错误：计数阶段按 blank 跳过（manifest rowCount 不含它），处理阶段却生成 PARSE_UNTERMINATE_QUOTE 并进 droppedRows。manifest 行数与实际参与解析/错误报告的记录数不一致，削弱 §7.4 可追溯性与 R-25 性能门禁的证明力。
0145| - **期望**（§7.4）：计数与处理采用同一空记录标准；该例 rowCount 应为 2。
0146| - **复现**：`repro-r3-astra.test.ts` M-07。
0147| - **修复方向**：统一 `isIgnorableRecord()` 判定用于计数与逐行处理；补 `"`、空引用未闭合、正常空行对照回归。
0148| 
0149| ### 5.8 M-08 ragged 行字段错位使被删行被误归属（协调员新增）
0150| 
0151| - **严重度**：P0｜**状态**：CONFIRMED（双变体复现）
0152| - **位置**：`src/io/csv.ts:494-498`（RAGGED_ROW 时 noteDropped 无可靠性标记）、`csv.ts:467-479`（按列索引提取）
0153| - **问题**：ragged 行（单元格数 ≠ 表头）按固定列索引提取 symbol/date。多出单元格使字段错位时，提取值是猜测：前导杂散单元格使 symbol 读成他值、date 读成空；多出日期状单元格使 date 读成窗口外日期。与 M-01 同属归属可靠性契约，但机制不同（M-01 的修复不覆盖 ragged）。
0154| - **触发 A**：价格行 `Y,X,2026-03-12,50,50,50,50,50,2`（9 单元格）→ 提取 symbol=Y、date 不可提取 → X 的拆股检查不降级 → `CONSISTENT`。
0155| - **触发 B**：价格行 `X,2026-03-03,2026-03-12,50,50,50,50,50,2` → 提取 date=03-03，落在满前窗之外 → 不降级 → `CONSISTENT`。
0156| - **期望**（§6.5、计划 §0、N-02 原则）：字段对齐不可靠时归属不可提取，保守降级。
0157| - **复现**：`repro-r3-coordinator.test.ts` P1a/P1b。
0158| - **修复方向**：RAGGED_ROW 一律按归属不可提取处理（symbol/date/action_type 均不可靠），或仅当多出/缺少的单元格位置可证明在全部归属字段之后时才提取（简单方案取前者）。
0159| 
0160| ### 5.9 M-09 被删价格行区间的累计链未断裂（协调员新增）
0161| 
0162| - **严重度**：P3｜**状态**：CONFIRMED（检查层复现；无用户面呈现）
0163| - **位置**：`src/core/distribution-audit.ts:403-404,459-461,917-933`
0164| - **问题**：区间内有被删价格行时结论正确降级，但理论乘数仍以幸存端点的 prevClose 计算，累计理论链继续连乘（探针实测第二区间累计 0.9506）。缺失金额区间按 R-16 断链，被删价格行区间不断链，两类「环节不可靠」处理不一致。
0165| - **影响限定**：累计乘数目前不进入 findings/证据/导出/UI（协调员全仓 grep 核实），仅作检查层数学量与 oracle parity 对照面；oracle 无被删行概念，parity 不受影响。故 P3，记录以便累计值将来呈现前先对齐语义。
0166| - **期望**（R-16 原则）：端点可能被置换的区间，理论（及观察）累计链断裂。
0167| - **复现**：`repro-r3-coordinator.test.ts` P2。
0168| - **修复方向**：droppedPrices 非空时该区间理论乘数置 undefined（与 missingAmount 同路）；观察链同理评估。
0169| 
0170| ### 5.10 M-10 带符号整数被分类为解析失败而非域违反（协调员提升 Astra 观察）
0171| 
0172| - **严重度**：P2｜**状态**：CONFIRMED（复现）
0173| - **位置**：`src/io/csv.ts:40`（INTEGER_PATTERN `/^\d+$/`）、`csv.ts:566-581`；对照 `src/core/validate.ts:63-65`、`docs/DATA_DICTIONARY.md:252`
0174| - **问题**：CSV `volume=-1` 因整数文法不接受符号而报 INVALID_NUMBER→INDETERMINATE；数据字典明示「negative volume」属确定性矛盾→CONFIRMED，validate 层的负量检查从 CSV 路径不可达。`split_num=-2`、`volume=+5` 同理。方向保守（少确认），但码表与行为不一致，INVALID_VOLUME 在产品路径上成死码。
0175| - **期望**（§6.5、R-14 裁定）：带符号整数是已解析数值，负量/非正比例走域违反确认；非数字文本仍走 INVALID_NUMBER。
0176| - **复现**：`repro-r3-astra.test.ts` M-10。
0177| - **修复方向**：整数文法接受可选符号并解析为 bigint，域检查交 validate 层；同步 csv-parse 既有断言（fix-2 §4 改写的负 volume 期望须回改并说明）。
0178| 
0179| ## 6. 已查无发现项（避免误报）
0180| 
0181| 以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round3.md` §4–§6 与协调员探针对照组）：
0182| 
0183| - **拆股窗口覆盖判定**：满窗位移、短窗补入、相邻事件隔离界、端点同日重复行均正确（`windowCoversDate`，split-audit.ts:200-211）。
0184| - **分配区间归属（已知 symbol/日期路径）**：区间联合传播、被删拆股开闭区间、区间外现金行隔离、prevRow 同日边界均正确。
0185| - **降级方向**：CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED 双向实测正确；无记录假设在扰动与被删价格场景下不产生 C/F。
0186| - **解析/验证双通道**：INVALID_NUMBER 与 INVALID_OHLC/DUPLICATE 等验证段删除同等传播至拆股与分配；VALIDATION 确定性确认与业务检查降级可并存且自洽。
0187| - **tokenizer 正常语义**：字段起始引号、字段内字面引号（C-02）、转义引号、引号内 CRLF 后物理行、CR-only、BOM+CRLF、空文件（EMPTY_FILE）、仅表头均正确（探针 P4c/P4d 含 BOM+CRLF+引号内 CRLF 的物理行 5 断言）。
0188| - **文件身份**：三文件同名、字面角色前缀名、反序传入、JSON/HTML/CSV 导出身份一致；核心 `runAudit` 直接调用时身份规范化依赖 Worker 输入契约（边界说明，非缺陷）。
0189| - **oracle 独立性**：不读 expected 答案、不调 TS、不 import TS 产物；四项新 parity 为真实现算对照。证明力缺口：oracle 不实现 droppedRows 生命周期，parity 不能证明传播正确性——传播正确性由 repro 回归集与本轮矩阵承担（建议 fix-3 维护独立的输入—预期状态矩阵）。
0190| - **loadSeq 代次**：五种交错（demo 中手动选择、手动中点 demo、Remove 后旧 demo 完成、连续两次 demo、demo 后替换单槽位）静态追踪无守卫遗漏；e2e flow 11 未真正覆盖反向并发（补测建议，非缺陷）。
0191| - **回归抽查**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 合计 0；1000 扰动 Worker 路径 0 CONFIRMED/0 CONSISTENT 且检测数 >300 非空转；固定 createdAt 字节确定性成立。性能门禁：manifest 精确行数 + 植入异常存在断言在位，但行数证明的是逻辑记录规模而非有效行数——协调员同意 Astra 意见，fix-3 应补有效行数断言（解析/验证错误为 0、validated rows 精确计数、植入异常精确匹配），本轮不另计 M 项（M-07 为其计数一致性反例，已计 P1）。
0192| 
0193| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0194| 
0195| 1. **归属可靠性统一化（P0 根因组）**：tokenizer 记录全部不可靠字段（M-01）；未终止引号尾部按归属不明传播（M-02）；ragged 行归属不可提取（M-08）。三者同一契约：提取值不可靠时一律走不可归属保守通道。此组同时关闭 R-04/R-05/N-02/N-11/N-14 的 PARTIALLY_FIXED。
0196| 2. **被删日线传播至 session（M-03）**：checkSessions 接收 droppedPrices，同日竞争日线降 INDETERMINATE。
0197| 3. **文件级完整性传播（M-04）+ 计数一致性（M-07）**：整体拒绝产生文件级缺失事实；计数与处理共用空记录判定。
0198| 4. **保守范围与呈现收紧**：M-05 日期有界过滤、M-06 证据措辞、M-10 带符号整数文法、M-09 累计链断裂对齐。
0199| 5. **门禁补强**：性能 fixture 有效行数断言；demo/手动双向真交错时序测试；降级断言精确化（精确状态 + RowRef + missingEvidence，替代「非 CONSISTENT」弱断言）。
0200| 
0201| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r3-astra.test.ts` + `repro-r3-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 4，P0/P1=0 方可进 T014。
0202| 
0203| ## 8. 证据索引
0204| 
0205| | 文件 | 内容 |
0206| |---|---|
0207| | `evidence/review/astra_prompt_round3.md` | 复审提示词（入库） |
0208| | `evidence/review/astra_output_round3.txt` | 复审完整输出原文（317,419 字节，exit 0） |
0209| | `evidence/review/astra_final_round3.md` | 复审最终答复提取件（逐条裁定、20 组矩阵、M-01–M-07、新代码面、总评） |
0210| | `evidence/review/repro-r3-astra.test.ts` | Astra 新发现复现（M-01×2、M-02、M-03、M-04、M-05、M-06、M-07、M-10） |
0211| | `evidence/review/repro-r3-coordinator.test.ts` | 协调员探针（M-08×2、M-09 + 16 项对照：窗口/区间边缘、双向降级、验证通道、跨 symbol、tokenizer、文件身份） |
0212| | `evidence/review/vitest.repro-r3.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r3.config.ts`） |
0213| | `evidence/review/repro_r3_astra_run.txt` | Astra 复现运行日志（9 缺陷断言失败） |
0214| | `evidence/review/repro_r3_coordinator_run.txt` | 协调员探针运行日志（3 缺陷断言失败、16 对照通过） |
0215| | `evidence/review/gates_round3.txt`、`e2e_round3.txt`、`perf_round3_rerun.txt` | 基线门禁日志（typecheck/test 262/build/verify:fixtures、e2e 18、perf 空闲重跑） |
0216| 
0217| 未验证事项（如实记录）：loadSeq 反向并发的真实浏览器时序（静态追踪 + flow 11 部分覆盖）；M-09 的累计值无用户面呈现（grep 核实，未做 UI 全量走查）；与 PapaParse 的历史行为差分等价性（延续 R2 记录）；性能门禁本轮首跑受并发负载影响、空闲重跑通过（min-of-3 口径不变）。
````

## 05_code_review/REVIEW_REPORT_R4.md
SHA-256: dde70abd5fd00f267ce9456f52a1a903a779dda880f4f06b70090e98cfcc2fbd
Bytes: 24707
Lines: 180

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 4）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `43f356b`（分支 `p048-r4`；fix-3 四 commit 已合并：`0c9f0a3`、`e282bb9`、`c22fb1d`、`acc65b7`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 4（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 3 报告 `05_code_review/REVIEW_REPORT_R3.md`、修复报告 `05_code_review/FIX3_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round4.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round4.txt`（312,702 字节，exit 0，83,235 tokens）、`astra_final_round4.md`（提取的最终答复） |
0014| | 复现证据 | `evidence/review/repro-r4-astra.test.ts`（Astra 新发现 K-01–K-06 共 12 项，全部复现失败）、`repro-r4-coordinator.test.ts`（协调员探针 28 项：27 对照通过、1 缺陷复现 K-07）、`vitest.repro-r4.config.ts`、`repro_r4_astra_run.txt`、`repro_r4_coordinator_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 33 files / 301 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 18 passed（含 perf 50k/250k，机器空闲一次通过，日志 `evidence/review/gates_round4.txt`、`e2e_round4.txt`） |
0016| 
0017| **核实方法**：协调员逐条阅读了 Astra 15 条裁定与 6 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：K-01（五变体 + 协调员扩展变体 F）、K-02（双变体）、K-03、K-04、K-05、K-06 均经复现确认，无 REJECTED。协调员另行发现 1 条 Astra 未计入的问题（K-07，Astra 在 §3.1 讨论后未另计缺陷），已复现。协调员另以 28 项探针独立抽查归属可靠性矩阵与新代码面（作用域精确性、措辞、吞并行号、被删日线双通道、文件级不可用三情形、带符号整数、降级方向），27 项对照通过。
0018| 
0019| **Codex 调用记录**：单次调用成功，未被 cybersecurity-risk flag 拦截，exit 0，输出完整覆盖逐条裁定、25 组可靠性矩阵、未终止记录首行专项、新代码面四项与回归抽查。Astra 在沙箱内自行运行了 Worker 级复现（脚本存其 /tmp，未入仓）；其结论与协调员独立复现一致。Astra 注明工作树无独立规格文件，规格依据为 R3 输出中保存的章节原文与裁定引用，未独立核对规格哈希（如实记录）。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 15 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（Astra K-01–K-06 + 协调员 K-07） | 1（K-01） | 2（K-02、K-03） | 3（K-04、K-05、K-06） | 1（K-07） |
0027| | **合计（逐 ID 门禁计数）** | **1** | **2** | **3** | **1** |
0028| 
0029| 15 条裁定汇总：FIXED 10、PARTIALLY_FIXED 5（M-08、R-04、R-05、N-02、N-11）、NOT_FIXED 0。fix-3 的逐字段可靠性契约在普通组合面上成立（协调员 27 项对照探针与 Astra 25 组矩阵中 20 组正确），残余集中在**未终止引号与列错位的交叉面**：fix-3 偏离①对未终止记录无条件豁免 ragged 对齐检查，引号前已出现的额外列使错位字段仍被当作可靠身份（K-01）。另有两条证据真实性问题：被删拆股记录仍被假设证据描述为记录不存在（K-02）、类型不可靠的合成分配组断言现金身份（K-03）——结论方向保守，但证据陈述超出输入可证明的事实。
0030| 
0031| **阻断发布的直接理由**（均为已复现的错误结论或错误证据，非推测）：
0032| 
0033| 1. ragged 多列 + 未终止引号组合下，被删行被误归属到其他 symbol，拆股与 session 误判 `CONSISTENT`，且可使错误 `CONFIRMED_INCONSISTENCY` 不降级（K-01；多一个解析错误反而恢复确定性结论）。
0034| 2. 已提供但被删除的拆股记录（比例无效或归属不明）存在时，无记录假设仍断言「No corporate action record declares a split at this date」与「record … is missing」（K-02）。
0035| 3. action_type 不可靠的唯一行动行使合成分配组证据断言「Every cash distribution record … was dropped」，把未知类型写成已确认的现金记录（K-03）。
0036| 
0037| 按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。修复须另开全新会话（任务卡纪律），优先级见 §7。
0038| 
0039| ## 3. 逐条裁定核实（15 条）
0040| 
0041| 协调员核实结论与 Astra 一致（10 FIXED / 5 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R3：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 K 项（M-04→K-02、M-06→K-05、N-14→K-06）；同一归属/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回归用例名见 `astra_final_round4.md` §1，此处记协调员核实方式。
0042| 
0043| | ID | 裁定 | 协调员核实 |
0044| |---|---|---|
0045| | M-01 | FIXED | 读码 `tokenizeCsv` errors[] 全记录 + `fieldClean` 逐字段排除（csv.ts:170-226、528-573）；探针 Q1/Q2/Q6 与 Astra 矩阵 01/15/16 均正确 |
0046| | M-02 | FIXED | 读码 swallowedLines 逐行 dropped（csv.ts:198-217、593-598）；探针 Q10/Q12/Q13 行号与对账正确。首行自身错位另计 K-01 |
0047| | M-03 | FIXED | 读码 checkSessions droppedPrices 通道（session-audit.ts:542-565）；探针 Q14/Q15/Q16 双顺序、验证/解析双通道、日期作用域均正确 |
0048| | M-04 | FIXED | 读码 unavailableCode/unavailableFiles 全链（csv.ts:433-481、audit.worker.ts:187-208、split-audit.ts:785-803）；探针 Q17/Q18/Q24 措辞与结构正确。逐行删除通道另计 K-02 |
0049| | M-05 | FIXED | 读码 cashDateInInterval 与拆股路径共用区间过滤（distribution-audit.ts:852-881）；探针 Q7 区间外不误降级、Q8 区间内降级 |
0050| | M-06 | FIXED | 读码 intervalCoverageText/windowCoverageText（distribution-audit.ts:353-356、split-audit.ts:272-275）；探针 Q5/Q8 措辞与可靠性一致。混合确定性集合另计 K-05 |
0051| | M-07 | FIXED | 读码 isIgnorable 统一计数/处理（csv.ts:453-460）；探针 Q10/Q25 可用文件对账恒等。整文件拒绝例外另计 K-07（P3） |
0052| | M-08 | **PARTIALLY_FIXED** | 普通 ragged 已修复（探针 Q3/Q4）；未终止引号豁免对齐检查（csv.ts:525-527），ragged+未终止组合仍误归属（K-01，六变体复现） |
0053| | M-09 | FIXED | 读码 chainBroken 累计层断链（distribution-audit.ts:965-992）；探针 Q23 CONFIRMED→SUSPECTED 方向保持 |
0054| | M-10 | FIXED | 读码 INTEGER_PATTERN 可选符号→bigint（csv.ts:44、670-684）+ validate 域检查；探针 Q20/Q21/Q22（-0、+5、-2、30 位、5.0）均正确 |
0055| | R-04 | **PARTIALLY_FIXED** | 普通畸形与吞行已覆盖；K-01 变体 E 使 X session 误 CONSISTENT |
0056| | R-05 | **PARTIALLY_FIXED** | 区间传播与日期作用域已实现（探针 Q7-Q9）；K-01 变体 C 使被删现金行错误排除 X |
0057| | N-02 | **PARTIALLY_FIXED** | 日历合法性与多字段标记正常；K-01 错位组合直接违反归属可靠性契约 |
0058| | N-11 | **PARTIALLY_FIXED** | 吞并恢复与物理行正确（探针 Q10/Q12）；未终止记录自身错位时错误保留身份（K-01），属同一恢复契约 |
0059| | N-14 | FIXED | 畸形 action_type 恢复值不再被认作已知现金（探针 Q6）；错位类型属 K-01，枚举无效标志语义另计 K-06 |
0060| 
0061| FIX3_REPORT §5 六项偏离复核（协调员与 Astra 一致）：① 未终止记录首行前缀可靠性——部分满足，正常对齐时安全，已多列首行豁免错位保护致 K-01，且协调员扩展变体 F 证明 cells ≤ header 的早引号情形同样不可证对齐（见 §5.1）；② M-09 累计层断链——满足；③ intraday 不合成 session、验证整文件限额按不可用——部分满足，limitations 文件级事实不足（K-04）；④ rowCount 吞并按物理行计——逐行处理范围内满足，整文件拒绝例外未写入契约（K-07）；⑤ 多 tokenizer 错误单 issue——满足；⑥ 日期作用域现金行 may-fall——单一确定性集合内满足，混合集合呈现问题见 K-05。
0062| 
0063| ## 4. 归属可靠性矩阵抽查汇总
0064| 
0065| Astra 25 组组合 + 协调员 28 项探针，覆盖：畸形字段组合（symbol 坏+日期好、symbol 好+日期坏、双坏、action_type 坏+其余好、ragged 缺字段、ragged 多字段）× 检查类型（拆股记录型/无记录假设/分配/session）× 作用域（区间内/外、窗口内/外、sessionDate 命中/不命中、跨 symbol）。
0066| 
0067| **正确（抽查通过）**：日期有界跨 symbol 降级且不命中窗口/区间/sessionDate 时不误降级（探针 Q1/Q7/Q27、矩阵 07/08/12/19）；symbol 有界降级不波及他 symbol（Q2/Q9/Q16、矩阵 09/13）；双坏与普通 ragged 全降级（Q3/Q4、矩阵 03/04/05）；可靠归属确定覆盖措辞 falls、归属不明 may-fall（Q5/Q8）；降级证据引用被删行物理行号（Q1/Q13/Q14）；验证段被删行三标志可靠（Q15、矩阵 10/20）；同一被删行多检查全降级（Q26、矩阵 06/15/17）；未终止记录正常对齐时首行精确归属不吸收被吞尾部（Q13、专项 1/2）；CONFIRMED→SUSPECTED 与 CONSISTENT→INDETERMINATE 双向降级（Q23）。
0068| 
0069| **错误**：K-01（矩阵 22–25、专项 4、探针变体 A–F）、K-02（矩阵 18/20）、K-03（矩阵 15 合成组证据）、K-05（矩阵 21）。系统级「只降不升」在降级函数层面成立，但 K-01 使被删事实被误归属而未进入目标检查，不变量在系统层面不成立。
0070| 
0071| ## 5. 新发现明细
0072| 
0073| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r4_astra_run.txt`（K-01–K-06）与 `repro_r4_coordinator_run.txt`（K-07）。
0074| 
0075| ### 5.1 K-01 ragged 多列与未终止引号组合使错误身份重新可信（Astra）
0076| 
0077| - **严重度**：P0｜**状态**：CONFIRMED（六变体复现，含协调员扩展变体 F）
0078| - **位置**：`src/io/csv.ts:525-527`（alignmentUnreliable 对未终止记录无条件豁免列数检查）、`csv.ts:528-573`
0079| - **问题**：未终止引号可解释尾部分隔符被吞导致的列数不足，却无法解释引号前已出现的额外列。当前豁免使错位后的 symbol/date/action_type 仍被当作可靠身份：被删行误归属他 symbol，目标检查不降级。协调员扩展变体 F 进一步证明：即使 cells ≤ header（早引号，如 `Y,2026-03-11,X,"bad`，4 cells vs 8 列头），引号前额外列同样不可证对齐——错位值仍可双双貌似合理（symbol=Y、date=2026-03-11），X 检查误 CONSISTENT。前缀对齐可证的充要条件是未终止字段恰占表头最后一列（cells == header，与普通记录的计数证明同标准）；其余情形额外列不可排除。
0080| - **触发 A**（拆股+session）：prices 追加 `Y,X,2026-03-10,50,50,50,50,50,"2`（9 cells）→ X 拆股与 session 均 `CONSISTENT` 且不引用该行；去掉未闭合引号的对照四检查全 INDETERMINATE——多一个解析错误反而恢复确定性结论。
0081| - **触发 B**（错误 CONFIRMED）：拆股后价改 100 的矛盾基线追加同一行 → X 仍 `CONFIRMED_INCONSISTENCY`（应降 SUSPECTED）。
0082| - **触发 C/D/E**：现金行错位使 X 分配 `CONSISTENT`；错位 `cash_dividend` 被认作可靠现金类型使双 symbol 拆股 `CONSISTENT`；intraday 错位使 X session `CONSISTENT`。
0083| - **触发 F**（协调员扩展）：`Y,2026-03-11,X,"bad` → X 拆股 `CONSISTENT`。
0084| - **期望**（§6.2–§6.5、§7.4、计划 §0、M-08 裁定）：对齐不可证时全部归属不可靠；未终止记录仅当 cells == header（引号占末列）时保留前缀可靠性，其余情形首行与被吞行同按全不可靠保守传播。
0085| - **复现**：`repro-r4-astra.test.ts` K-01 A–F。
0086| - **修复方向**：移除 alignmentUnreliable 的未终止豁免（cells ≠ header 即对齐不可靠，与普通 ragged 同标准）；补六变体回归并直接断言三标志与确切降级状态。注意 fix3-regressions F:80 与协调员探针 Q10 现断言未终止首行（cells < header）前缀可靠，修复后须按新契约改写并说明（偏离①收窄至末列情形）。
0087| 
0088| ### 5.2 K-02 已存在但被删除的拆股记录仍被描述为记录不存在（Astra）
0089| 
0090| - **严重度**：P1｜**状态**：CONFIRMED（双变体复现）
0091| - **位置**：`src/core/split-audit.ts:785-803`（无记录假设证据仅按 actionsUnavailableCode 分支）、`src/core/evidence.ts:119-127`
0092| - **问题**：M-04 只修复了整文件拒绝分支。逐行删除的拆股记录（验证删除的无效比例、归属不明的拆股行）已正确进入假设的 dropped 证据，但同一 finding 的反证与 missingEvidence 仍断言「No corporate action record declares a split at this date」「A corporate action record for the suspected split is missing」——与输入事实冲突：记录存在，缺的是可用比例或确定归属。结论被无记录上限压在 SUSPECTED，未观察到误确认，故 P1。
0093| - **触发**：actions 唯一行 `X,2026-03-10,stock_split,,-2,1`（验证删除）或 `,2026-03-10,stock_split,,2,1`（归属不明）+ 跳变价格 → 假设证据同时引用被删行又断言无记录。
0094| - **期望**（§6.2、§6.5、§7.4、计划 §0）：区分「已提供拆股记录但不可用」「可能存在适用记录（归属不明）」「确无记录」三档措辞；仅当输入足以排除适用记录时才作确定无记录陈述。
0095| - **复现**：`repro-r4-astra.test.ts` K-02 ×2。
0096| - **修复方向**：假设证据生成时纳入 affecting droppedActions 的类型/归属确定性：可靠拆股类型被删 →「已提供拆股记录但无法用于计算」；类型或归属不明 →「无法确定是否存在适用记录」。
0097| 
0098| ### 5.3 K-03 action_type 不可靠时合成分配组仍断言存在现金分配记录（Astra）
0099| 
0100| - **严重度**：P1｜**状态**：CONFIRMED（复现）
0101| - **位置**：`src/core/distribution-audit.ts:375-377、496-512、829-845`
0102| - **问题**：唯一行动行类型不可靠（如 `"cash_"dividend`）时，保守纳入分配通道正确，但合成组证据 `DIST.ACTION_RECORD` 断言「Every cash distribution record for 2026-03-10 was dropped…」且 observed 呈现全零金额聚合——把未知类型写成已确认的现金记录、全零聚合貌似已观测金额。结论 INDETERMINATE 方向正确，故 P1。
0103| - **期望**（§6.3、§6.5、§7.4、计划 §0）：区分「可靠现金类型但金额缺失」与「类型未知、可能涉及现金分配」；无可靠现金记录时金额表述为 unavailable/unknown，不得呈现全零聚合。
0104| - **复现**：`repro-r4-astra.test.ts` K-03。
0105| - **修复方向**：合成组记录来源分类（可靠现金被删 / 类型不明被删），证据措辞按分类生成。
0106| 
0107| ### 5.4 K-04 整文件不可用事实在 limitations 中退化为普通解析错误（Astra）
0108| 
0109| - **严重度**：P2｜**状态**：CONFIRMED（复现）
0110| - **位置**：`src/core/audit.ts:98-114、175`（errorFileLimitations 只读 issues，不读 unavailableFiles）
0111| - **问题**：unavailableFiles 已携带角色与拒绝码且相关检查证据正确，但 limitations 只称「had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully」——整文件拒绝（0 可用行）与部分解析不区分；TOO_MANY_SYMBOLS 的 issue 无 file 字段，limitations 退化为「unnamed input」。
0112| - **期望**（§7.4、M-04 文件级证据要求）：limitations 明示被整体拒绝的文件身份、拒绝码、零可用记录及受影响检查范围。
0113| - **复现**：`repro-r4-astra.test.ts` K-04。
0114| - **修复方向**：errorFileLimitations 接收 unavailableFiles 并生成文件级条目；验证段整文件限额 issue 补 file 身份。
0115| 
0116| ### 5.5 K-05 确定覆盖与可能覆盖混合时统一描述为可能覆盖（Astra）
0117| 
0118| - **严重度**：P2｜**状态**：CONFIRMED（复现）
0119| - **位置**：`src/core/split-audit.ts:272-275`、`src/core/distribution-audit.ts:353-356`、`src/core/session-audit.ts:325-353`（every(certain) 二值措辞）
0120| - **问题**：同一检查同时有确定覆盖与可能覆盖的被删行时，全部被描述为 may-fall。方向保守（低估确定性）、RowRef 齐全、无结论错误，但违反 types.ts AffectingDroppedRow 契约「Evidence wording must keep the two apart」与 §7.4 证据精度。
0121| - **触发**：分配区间内可靠现金被删行（确定）+ 归属不明被删行（可能）同现 → missingEvidence 统一 may-fall。
0122| - **期望**（§7.4、计划 §0）：确定与可能覆盖分开陈述并分别关联 RowRef。
0123| - **复现**：`repro-r4-astra.test.ts` K-05。
0124| - **修复方向**：措辞函数按 certain 分组生成两段文本（falls 组 + may-fall 组）。
0125| 
0126| ### 5.6 K-06 未识别 action_type 的 reliableActionType 仍为 true（Astra）
0127| 
0128| - **严重度**：P2｜**状态**：CONFIRMED（复现；结构化契约不一致，未观察到错误结论）
0129| - **位置**：`src/io/csv.ts:556-560`（reliableActionType 只查非空 + tokenizer 清洁，不查枚举）
0130| - **问题**：`action_type=mistyped` 被删行携带 actionType='mistyped' 且 reliableActionType=true。日期字段以日历合法性为可靠性条件（2026-02-30 不可靠），action_type 的正式校验是枚举，枚举无效却标可靠，两字段标准不一致。当前消费者（split 现金排除、distribution isReliableSplit）均以已知类型集合二次判断，未产生错误确定性结论；但结构化字段语义与契约（types.ts:215-224「in valid format」）不一致，后续消费者若信任该标志即破防。
0131| - **期望**（§6.5、计划 §0、逐字段可靠性契约）：未通过枚举校验的值标不可靠（原始文本如需诊断另存）；或修订契约明示该标志仅表提取可靠性并同步字典。
0132| - **复现**：`repro-r4-astra.test.ts` K-06。
0133| - **修复方向**：noteDropped 对 action_type 增加 ACTION_TYPES 枚举校验（与日期日历校验对称）。
0134| 
0135| ### 5.7 K-07 整文件拒绝时 rowCount 与对账契约不一致（协调员新增）
0136| 
0137| - **严重度**：P3｜**状态**：CONFIRMED（复现；Astra §3.1 讨论后未另计缺陷，协调员按字典契约计 P3）
0138| - **位置**：`src/io/csv.ts:453-481`（计数后 TOO_MANY_ROWS/MULTI_LAYER_HEADER 提前返回）；对照 `docs/DATA_DICTIONARY.md:277`
0139| - **问题**：字典明示 rowCount「always reconciles with parsed rows plus dropped records」。整文件拒绝（TOO_MANY_ROWS、MULTI_LAYER_HEADER）时 dataRowCount 保留计数（如 100001）而 rows+droppedRows=0，等式不成立；表头 tokenizer 错误路径则为 0。三种拒绝路径口径不一致。无结论影响，属契约文本与行为不一致。
0140| - **期望**（§7.4、M-07 裁定）：或拒绝文件 rowCount 归零保持对账，或在字典与类型注释中明示整文件拒绝例外（rowCount 表文件内记录规模）并统一三种路径。
0141| - **复现**：`repro-r4-coordinator.test.ts` Q25。
0142| - **修复方向**：二选一并同步 DATA_DICTIONARY 与 csv.ts 注释；补拒绝文件 rowCount 回归。
0143| 
0144| ## 6. 已查无发现项（避免误报）
0145| 
0146| 以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round4.md` §3、§7 与协调员探针对照组）：
0147| 
0148| - **普通多畸形字段与普通 ragged**：第二畸形字段（symbol/日期/action_type）恢复值不进入可靠身份；ragged 多列/缺列全不可靠（探针 Q1-Q6）。
0149| - **吞并传播物理面**：首行/中部/尾部未终止引号、吞并行数与 rowCount 对账（可用文件范围内）、被吞行物理行号（含 CRLF/CR 混合）、单 issue 锚定首行、纯空行与带错误空记录计数一致（Q10/Q12）。
0150| - **被删日线→session**：双有效行冲突双顺序、首行无效次行有效（R-24）、解析/验证双通道、归属作用域精确（Q14/Q15/Q16/Q27）。
0151| - **文件级不可用检查面**：actions 超限、prices 编码错误、intraday 表头错误三情形报告结构合法、检查 INDETERMINATE、假设改述无可用记录（Q17/Q18/Q19/Q24）；limitations 呈现问题另计 K-04。
0152| - **带符号整数**：-0→0n、+5→5n、-2→INVALID_SPLIT_RATIO、30 位 bigint 精确、5.0/+ /--5→INVALID_NUMBER（Q20/Q21/Q22）；Decimal 28 位有效数字为既定精度边界，非本轮引入。
0153| - **作用域与措辞（单一确定性集合）**：日期有界/符号有界精确、区间外不误降级、falls/may-fall 与可靠性一致、被删行引用齐全（Q1/Q5/Q7/Q8/Q9）。
0154| - **累计断链与降级方向**：M-09 累计层断链保持、CONFIRMED→SUSPECTED 不误降 INDETERMINATE（Q23）。
0155| - **回归抽查**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 合计 0；1000 扰动 Worker 路径 0 CONFIRMED/0 CONSISTENT 且检测数 >300；固定 createdAt 字节确定性成立；repro-r3 迁移 28 项断言未弱化（协调员 git 历史 diff 核实：仅文件头迁移注记差异）且全绿。Astra 指出迁移断言自身证明力边界（多处 `every(status !== CONSISTENT)` 弱断言、M-06 仅排除旧字符串、C 累计断言可选链）——fix-4 回归应改强断言（精确状态 + RowRef + 措辞正向断言）。
0156| 
0157| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0158| 
0159| 1. **对齐可证性收紧（K-01，P0）**：未终止记录仅当 cells == header 时保留前缀可靠性，其余全不可靠；六变体（含早引号变体 F）转强断言回归；同步改写 F:80 与字典偏离①表述。此项同时关闭 M-08/R-04/R-05/N-02/N-11 的 PARTIALLY_FIXED。
0160| 2. **记录存在性证据统一（K-02、K-03，P1）**：拆股假设与合成分配组按「有效记录 / 已提供但不可用 / 类型或归属不明 / 文件不可用 / 确无记录」五档生成证据；联合断言 hypothesis、supporting/counterEvidence、missingEvidence 全文。
0161| 3. **文件级与措辞收紧（K-04、K-05、K-06、K-07）**：unavailableFiles 写入 limitations；确定/可能覆盖分开陈述；action_type 枚举校验入可靠性；rowCount 拒绝例外入契约。
0162| 4. **门禁补强**：迁移弱断言改强（精确状态 + RowRef + 正向措辞）；ragged×未终止交叉矩阵入常驻回归。
0163| 
0164| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r4-astra.test.ts` + `repro-r4-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`（Q10 首行可靠性断言按新契约改写并说明）；再行 Astra 复审 round 5，P0/P1=0 方可进 T014。
0165| 
0166| ## 8. 证据索引
0167| 
0168| | 文件 | 内容 |
0169| |---|---|
0170| | `evidence/review/astra_prompt_round4.md` | 复审提示词（入库） |
0171| | `evidence/review/astra_output_round4.txt` | 复审完整输出原文（312,702 字节，exit 0） |
0172| | `evidence/review/astra_final_round4.md` | 复审最终答复提取件（逐条裁定、25 组矩阵、K-01–K-06、新代码面、总评） |
0173| | `evidence/review/repro-r4-astra.test.ts` | Astra 新发现复现（K-01 A–F、K-02×2、K-03、K-04、K-05、K-06） |
0174| | `evidence/review/repro-r4-coordinator.test.ts` | 协调员探针（K-07 Q25 + 27 项对照：可靠性矩阵、吞并行号、被删日线、文件不可用、带符号整数、降级方向） |
0175| | `evidence/review/vitest.repro-r4.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r4.config.ts`） |
0176| | `evidence/review/repro_r4_astra_run.txt` | Astra 复现运行日志（12 缺陷断言失败） |
0177| | `evidence/review/repro_r4_coordinator_run.txt` | 协调员探针运行日志（1 缺陷断言失败、27 对照通过） |
0178| | `evidence/review/gates_round4.txt`、`e2e_round4.txt` | 基线门禁日志（typecheck/test 301/build/verify:fixtures、e2e 18 含 perf） |
0179| 
0180| 未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R3 输出保存的章节）；loadSeq 真实浏览器时序本轮未重测（e2e flow 11 绿）；性能门禁本轮一次通过（min-of-3 口径不变）。
````

## 05_code_review/REVIEW_REPORT_R5.md
SHA-256: 9e857953a7b650f461658dfd1a54873974da4f64eefd200c99733c369d31edf0
Bytes: 24212
Lines: 157

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 5）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `b2f0484`（分支 `p048-r5`；fix-4 四 commit 已合并：`5ecfd8f`、`5d538fb`、`b58a876`、`0aca802`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 5（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 4 报告 `05_code_review/REVIEW_REPORT_R4.md`、修复报告 `05_code_review/FIX4_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round5.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round5.txt`（271,851 字节，exit 0）、`astra_final_round5.md`（提取的最终答复）；首次调用因 Codex Responses WebSocket 重连失败 + 运行环境重启中断（部分输出 227,195 字节存 `astra_output_round5_attempt1_partial.txt`，无最终答复），第二次调用完整成功 |
0014| | 复现证据 | `evidence/review/repro-r5-astra.test.ts`（Astra 新发现 L-01–L-05 共 6 项，全部复现失败）、`repro-r5-coordinator.test.ts`（协调员探针 17 项：14 对照通过、3 缺陷复现，与 L-02/L-03/L-04 同根）、`vitest.repro-r5.config.ts`、`repro_r5_astra_run.txt`、`repro_r5_coordinator_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 36 files / 357 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 18 passed（含 perf 50k/250k，机器空闲一次通过）；`node scripts/verify-privacy.mjs` exit 0（日志 `evidence/review/gates_round5.txt`、`e2e_round5.txt`、`privacy_round5.txt`） |
0016| 
0017| **核实方法**：协调员逐条阅读了 Astra 12 条裁定与 5 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：L-01、L-02（双变体）、L-03、L-04、L-05 均经复现确认，无 REJECTED。协调员另以 17 项探针独立抽查对齐可证性矩阵与五档证据边缘（末列引号正向、计数超限、畸形尾引号、表头列序置换、已引号 symbol、CONFIRMED 精确降级、session 作用域、五档混合、rowCount 对账），14 项对照通过，3 项缺陷复现与 Astra 的 L-02（变体 B）、L-03、L-04 同根（协调员探针在 Astra 输出完成前独立构造）。两路独立探针同根命中，交叉印证。
0018| 
0019| **Codex 调用记录**：共两次调用。首次调用运行约 7 分钟后 Codex Responses WebSocket 连接失败（Reconnecting 2/5、3/5），随后运行环境重启中断，无最终答复（部分输出保留）；第二次调用 exit 0，输出完整覆盖逐条裁定、20 组对齐矩阵、五档抽查与回归抽查。两次均未被 cybersecurity-risk flag 拦截。Astra 在沙箱内自行运行了独立行为测试（脚本存其 /tmp，未入仓）；其结论与协调员独立复现一致。Astra 注明工作树无独立规格文件，规格依据为 R4 输出中保存的章节原文与裁定引用，未独立核对规格哈希（如实记录）。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 12 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（Astra L-01–L-05，协调员 3 项同根探针并入） | 0 | 3（L-01、L-02、L-03） | 1（L-04） | 1（L-05） |
0027| | **合计（逐 ID 门禁计数）** | **0** | **3** | **1** | **1** |
0028| 
0029| 12 条裁定汇总：FIXED 8、PARTIALLY_FIXED 4（K-02、K-03、K-05、K-07）、NOT_FIXED 0。fix-4 的对齐可证性契约（K-01）完整成立——R4 的 P0 未复现，20 组矩阵 + 协调员 9 项对齐探针全对，末列引号正向情形不误杀、早引号与计数超限不误采用。残余全部落在**记录存在性与逐行证据的证明精度**：窗口覆盖被当作事件当日存在性（L-01）、类型可靠但归属不可靠的现金行被用来证明特定日期现金身份（L-02）、跨文件同行号使确定性分组无法对应 RowRef（L-03）。三条均为已复现的证据陈述超出输入可证明事实，结论方向保守（SUSPECTED/INDETERMINATE 不误升），故 P1 而非 P0。另有整文件拒绝计数静默封顶（L-04，P2）与未提供可选 actions 文件时 absent 措辞过强（L-05，P3）。
0030| 
0031| **阻断发布的直接理由**（均为已复现的错误证据，非推测）：
0032| 
0033| 1. 窗口内其他日期的被删拆股记录使假设断言「A corporate action record declares a split at this date, but it was dropped」（L-01；记录真实 ex_date 为 2026-03-09，跳变日为 2026-03-10）。
0034| 2. 无任何一行同时证明「2026-03-10 + 现金类型」时，合成分配组仍断言「Every usable cash distribution record for 2026-03-10 was dropped」（L-02 变体 A）；日期不可靠的现金行被无限定地引用为当日记录（变体 B）。
0035| 3. prices 与 actions 各有一行物理行号同为 6 时，混合覆盖措辞两组同写「row 6」，确定性与 RowRef 的对应关系在正文中不可辨（L-03）。
0036| 
0037| 按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R4 P0×1 → R5 P0×0，残余由错误结论收敛为证据证明精度。修复须另开全新会话（任务卡纪律），优先级见 §7。
0038| 
0039| ## 3. 逐条裁定核实（12 条）
0040| 
0041| 协调员核实结论与 Astra 一致（8 FIXED / 4 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R4：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 L 项；同一对齐/存在性/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回归用例名见 `astra_final_round5.md` §1，此处记协调员核实方式。
0042| 
0043| | ID | 裁定 | 协调员核实 |
0044| |---|---|---|
0045| | K-01 | FIXED | 读码 fieldCount + unterminatedFieldIndex + alignmentProvable（csv.ts:183-226、259-276、569-579）；探针 Q1/Q2/Q3/Q11/Q12/Q17/Q18 与 Astra 矩阵 01–20 全对，末列正向不误杀、早引号不误采用 |
0046| | K-02 | **PARTIALLY_FIXED** | 五档典型样本全对（探针 Q5/Q6、F4 三项）；窗口覆盖被用作当日存在性证明（L-01），未提供 actions 文件落入 absent（L-05） |
0047| | K-03 | **PARTIALLY_FIXED** | 金额未知与单行/同日混合正确（探针 Q13）；reliableCashDropped 只查类型不查归属确定性，归属不可靠现金行证明特定日期身份（L-02，探针 Q7b 同根） |
0048| | K-04 | FIXED | 读码 errorFileLimitations 读 unavailableFiles + Worker stampLimitFile（audit.ts:107-145、audit.worker.ts:158-178）；三角色限额/结构拒绝 limitations 与锚点正确 |
0049| | K-05 | **PARTIALLY_FIXED** | 读码 droppedCoverageText 分组（types.ts:307-320）；同文件混合正确，跨文件同行号时正文行号列表不可辨（L-03，探针 Q8 同根） |
0050| | K-06 | FIXED | 读码 reliableActionType 含 ACTION_TYPES 枚举校验（csv.ts:598-621）；探针 Q13 mistyped 传播正确 |
0051| | K-07 | **PARTIALLY_FIXED** | 正常/限额/普通表头拒绝三情形对账成立（探针 Q14）；表头拒绝叠加超限时 countEncountered 静默封顶且无披露（L-04，探针 Q9 同根） |
0052| | M-08 | FIXED | 普通 ragged 与未终止 ragged 统一计数条件（探针 Q2、矩阵 02/09） |
0053| | R-04 | FIXED | 错位 intraday 与被吞行到达 session（探针 Q18、矩阵 12–15），未复现误 CONSISTENT |
0054| | R-05 | FIXED | 错位现金行不再排除目标 symbol（矩阵 17）；L-02 属存在性证据问题，非传播作用域问题 |
0055| | N-02 | FIXED | 逐字段可靠性与计数不可证统一失效（探针 Q4/Q4b/Q11） |
0056| | N-11 | FIXED | 首行不再豁免计数证明、被吞行单独传播（矩阵 06/15、探针 Q14） |
0057| 
0058| FIX4_REPORT §4 断言改写复核（协调员 git 历史 diff 核实，与 Astra 一致）：Q6 改强（弱断言→精确状态 + RowRef）、Q10/Q11/Q13 按对齐新契约改写（方向更保守、补精确状态与引用）、Q25 按封顶契约改写（精确行数 + counting stopped），无断言弱化。§5 五项偏离：① Q11/Q13 同根因改写——接受；② 五档分散承载——有条件接受（档位判定残余见 L-01/L-02/L-05）；③ K-07 已遇计数统一——部分接受（叠加超限见 L-04）；④ K-05 单一集合原措辞——接受设计（混合集合见 L-03）；⑤ e2e 噪声未入提交——接受。
0059| 
0060| ## 4. 对齐可证性矩阵抽查汇总
0061| 
0062| Astra 20 组组合 + 协调员 9 项对齐探针，覆盖：字段数（== / < / > 表头）× 未终止引号位置（无 / 末列 / 中间列 / 首列）× 归属字段位置（引号前 / 引号列 / 引号后被吞）× 检查类型（拆股记录型/无记录假设/分配/session）。
0063| 
0064| **正确（抽查通过）**：末列引号且 cells==header 时前缀被采用且只降本 symbol（探针 Q1/Q12/Q17、矩阵 01/16，含 CONFIRMED→SUSPECTED 精确降级、他 symbol 保持 CONFIRMED）；cells>header 引号在最终呈现列仍全不可靠（Q2、矩阵 04）；cells<header 早引号不采用错位字段（矩阵 03/13/19）；首列未终止全不可靠（矩阵 05）；畸形尾引号只污染本字段、其余字段精确作用域（Q3/Q4/Q4b、矩阵 07/08）；表头列序置换时引号列按映射列号判定（Q11）；首行精确归属与被吞行保守传播叠加不吸收（矩阵 06/15）；窗口外可靠日期不误降级（Q4、矩阵 18）；tokenizer 文法（字段中间字面引号、转义双引号、多字段错误下标、引号内逗号不增字段数）取值正确（Astra §2.3）；验证段被删行三标志按构造可靠成立（Astra §2.4）。
0065| 
0066| **错误**：对齐面无错误。本轮错误全部在证据层：L-01（矩阵外扩展：窗口内异日记录）、L-02（五档扩展：归属不可靠现金行）、L-03（措辞扩展：跨文件行号冲突）、L-04（计数扩展：拒绝×超限交叉）、L-05（档位扩展：未提供文件）。
0067| 
0068| ## 5. 新发现明细
0069| 
0070| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r5_astra_run.txt`（L-01–L-05）与 `repro_r5_coordinator_run.txt`（Q7b/Q8/Q9 同根 + 14 对照）。
0071| 
0072| ### 5.1 L-01 窗口内被删拆股记录被误述为跳变当日的记录（Astra）
0073| 
0074| - **严重度**：P1｜**状态**：CONFIRMED（复现）
0075| - **位置**：`src/core/split-audit.ts:239-258`（affectingDroppedRows 窗口作用域）、`split-audit.ts:823-827`（certainSplitDropped 只查 certain + 可靠拆股类型）、`split-audit.ts:835-844、868-870`、`src/core/evidence.ts:123-124`
0076| - **问题**：五档的 dropped 档以窗口影响集合判定存在性。被删拆股记录只要确定覆盖窗口（reliableSymbol + reliableDate + 日期在窗口内），即被陈述为跳变当日存在拆股记录，不要求 `entry.exDate === current.date`。窗口覆盖证明的是「窗口输入不完整」，不是「当日有记录」。
0077| - **触发**：actions 唯一行 `X,2026-03-09,stock_split,,-2,1`（验证删除）+ 2026-03-10 跳变价格 → 假设为 dropped 档，counterEvidence 断言「A corporate action record declares a split at this date, but it was dropped…」并引用该行；该行真实 ex_date 为 2026-03-09。结论 SUSPECTED 方向正确，故 P1。
0078| - **期望**（§6.2、§6.5、§7.4、计划 §0、K-02 五档契约）：存在性集合与窗口影响集合分开计算——dropped 档要求可靠拆股类型 + 可靠 symbol + exDate 恰为事件日；窗口内异日记录只进入窗口不完整证据；仅剩归属不明行时为 unknown；异日记录可明确排除且无其他候选时为 absent。
0079| - **复现**：`repro-r5-astra.test.ts` L-01。
0080| - **修复方向**：certainSplitDropped 增加 exDate===current.date 条件；异日 certain 行保留在 SPLIT.DROPPED_ROWS 窗口证据中；补异日正反例回归（窗口内异日、窗口外异日、当日）。
0081| 
0082| ### 5.2 L-02 现金类型可靠但归属不可靠的记录被用于证明特定日期现金身份（Astra）
0083| 
0084| - **严重度**：P1｜**状态**：CONFIRMED（双变体复现；协调员探针 Q7b 独立同根命中）
0085| - **位置**：`src/core/distribution-audit.ts:511-539`（reliableCashDropped 只查 reliableActionType + 现金枚举）、`distribution-audit.ts:380-388`（actionRefs 取区间集合全部引用）、`distribution-audit.ts:897-924`（clusterCashDropped 区间并集含可能覆盖行）
0086| - **问题**：合成组现金身份判定只看类型可靠性，不看该行对本组（symbol+exDate）的归属确定性。类型确为现金但日期不可靠的行被用来证明特定日期存在现金记录；DIST.ACTION_RECORD 的引用与措辞把可能覆盖行写成当日记录，与同 finding 的 DROPPED_ACTION 证据（正确标注 may-fall）确定性不一致。金额未知、理论乘数 undefined、结论 INDETERMINATE 均正确，故 P1。
0087| - **触发 A**：`X,2026-03-10,mistyped,2,,`（归属确定、类型未知）+ `X,wrong,cash_dividend,2,,`（类型可靠、日期不可靠）→ 断言「Every usable cash distribution record for 2026-03-10 was dropped…」；无一行同时证明当日+现金。
0088| - **触发 B**：`X,2026-03-10,cash_dividend,bad,,`（当日现金被删）+ `X,wrong,cash_dividend,2,,` → 断言「Every cash distribution record for 2026-03-10 was dropped…the references cite the dropped records」，引用含日期未知的行 3 且无限定的归属说明。
0089| - **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 五档契约）：现金身份证明要求可靠类型 + 确定的本组归属（certain）；类型可靠但归属不可靠的行限定为可能适用；类型未知行不得断言现金身份；证据引用与措辞按三类分别陈述。
0090| - **复现**：`repro-r5-astra.test.ts` L-02 A/B；协调员 `repro-r5-coordinator.test.ts` Q7b。
0091| - **修复方向**：reliableCashDropped 增加 certain 条件（本组归属确定）；非 certain 的可靠现金行单独成句（may involve）；actionRefs 按确定性分组引用或在措辞中限定。
0092| 
0093| ### 5.3 L-03 跨文件相同行号使混合覆盖措辞无法对应具体 RowRef（Astra）
0094| 
0095| - **严重度**：P1｜**状态**：CONFIRMED（复现；协调员探针 Q8 独立同根命中）
0096| - **位置**：`src/core/types.ts:307-320`（droppedCoverageText 的 rowList 只插值 entry.row）、`src/core/split-audit.ts:273-278、401-415、919-928`
0097| - **问题**：K-05 分组措辞以物理行号区分确定/可能两组，但行号不带文件身份。prices 与 actions 各有一行同为物理行 6 时，正文两组同写「row 6」，读者无法由正文判定哪条 RowRef 属确定组、哪条属可能组。结构化 RowRef 集合完整，但确定性与具体引用的对应关系不可核对——正是 K-05 契约（types.ts AffectingDroppedRow「Evidence wording must keep the two apart」）要保证的证明力。
0098| - **触发**：prices 第 6 行 X 窗口内确定被删行 + actions 第 6 行 symbol 为空的可能被删行 → explanation 为「2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 6)…」，rowRefs 为 [{prices:p,6},{actions:a,6}]。
0099| - **期望**（§7.4、计划 §0、K-05 逐行契约）：混合集合的行号列表携带文件身份（如「prices:p row 6」），或至少在行号冲突时补文件身份，使正文可唯一对应结构化 RowRef。
0100| - **复现**：`repro-r5-astra.test.ts` L-03；协调员 `repro-r5-coordinator.test.ts` Q8。
0101| - **修复方向**：rowList 输出 `${entry.file} row ${entry.row}`（或冲突时补文件）；session 分组措辞（session-audit.ts:64-80）同查——其 clauses 以计数+行号呈现，跨文件冲突面相同，一并处理。
0102| 
0103| ### 5.4 L-04 表头拒绝与行数超限叠加时静默截断 manifest 计数（Astra）
0104| 
0105| - **严重度**：P2｜**状态**：CONFIRMED（复现；协调员探针 Q9 独立同根命中）
0106| - **位置**：`src/io/csv.ts:461-473`（countEncountered 无条件 `Math.min(..., schema.maxRows + 1)`）、`csv.ts:476-506`（表头错误与 MULTI_LAYER 先于 TOO_MANY_ROWS 返回）、`src/core/audit.ts:123-130`（封顶说明仅 TOO_MANY_ROWS）
0107| - **问题**：countEncountered 对一切整文件拒绝路径封顶于 limit+1，但封顶披露（TOO_MANY_ROWS 消息 counting stopped + limitations 封顶说明）只在拒绝码为 TOO_MANY_ROWS 时出现。MULTI_LAYER_HEADER 或表头 tokenizer 错误与超限同现时，manifest rowCount 被截断为 limit+1（如 actions 10,005 条已遇记录报 10,001），拒绝码与 limitations 均不披露截断，与字典 §277「row-limit rejection caps…limitations state the limit rejection」的契约表述不一致：非限额拒绝的已遇计数应完整，或截断须披露。无业务结论影响，故 P2。
0108| - **触发**：actions 合法表头 + 重复表头行 + 10,003 条现金记录（共 10,005 条数据记录）→ unavailableCode=MULTI_LAYER_HEADER、rowCount=10001、parsed/dropped=0/0、无 counting stopped、无封顶说明。协调员 prices 变体（100,002 条）同结果（100001）。
0109| - **期望**（§7.4、K-07 已遇计数契约）：非限额拒绝保留完整已遇计数，或将「计数已截断」作为独立事实对所有实际封顶路径披露（消息 + limitations），字典与代码一致。
0110| - **复现**：`repro-r5-astra.test.ts` L-04；协调员 `repro-r5-coordinator.test.ts` Q9。
0111| - **修复方向**：countEncountered 记录是否截断（encounteredCapped 标志），整文件拒绝时若截断则在 issue 消息与 limitations 中披露；或非 TOO_MANY_ROWS 路径不封顶计数（计数成本为线性扫描，25 MiB 上限内可接受）。
0112| 
0113| ### 5.5 L-05 可选 actions 文件未提供时仍给出确定无记录措辞（Astra）
0114| 
0115| - **严重度**：P3｜**状态**：CONFIRMED（复现）
0116| - **位置**：`src/worker/audit.worker.ts:139-145、218-222`（未提供 actions 时空解析结果、无 unavailable 标志）、`src/core/split-audit.ts:823-827`（落入 absent 档）、`src/core/evidence.ts:123-130`；对照 `docs/DATA_DICTIONARY.md:131`（actions 文件可选）
0117| - **问题**：五档 absent 的定义是「可用文件中确无记录」。未提供 actions 文件与提供了可用空文件被等同：假设断言「No corporate action record declares a split at this date」且 missingEvidence 称记录「is missing」——输入并未提供可供核查的行动文件，该陈述超出输入可证明范围。结论仍被无记录上限压在 SUSPECTED，方向保守，故 P3。
0118| - **触发**：只上传跳变 prices、不提供 actions → X 假设为 absent 档确定措辞。
0119| - **期望**（§6.2、§7.4、K-02 五档契约）：区分「未提供 actions 文件」与「可用文件中无适用记录」——前者措辞为未提供公司行动文件、无法核实当日是否存在拆股记录（可复用 unavailable 档表述或新增 not-provided 档），并有独立于合法空文件的回归。
0120| - **复现**：`repro-r5-astra.test.ts` L-05。
0121| - **修复方向**：Worker 在 actionsFile 缺失时向核心传递 not-provided 事实（如 unavailableFiles.actions='NOT_PROVIDED' 或独立标志），假设证据按此措辞；limitations 同步说明未提供文件。
0122| 
0123| ## 6. 已查无发现项（避免误报）
0124| 
0125| 以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round5.md` §2、§6 与协调员探针对照组）：
0126| 
0127| - **对齐可证性全矩阵**：计数不等全失效、末列引号精确作用域、吞行叠加、畸形尾引号逐字段、表头列序置换、窗口外不误降级（§4）。
0128| - **五档典型样本**：usable/dropped/unavailable/absent/unknown 各一例措辞与引用正确（Astra §3.1）；金额未知呈现无全零冒充（§3.2）；三角色整文件 limitations 身份/拒绝码/锚点正确（§3.3）。
0129| - **rowCount 常规情形**：正常文件、直接超限、普通表头拒绝、表头吞行、预 tokenize 拒绝（超大/非法 UTF-8/空文件）对账成立（探针 Q14、Astra §3.4）。
0130| - **降级方向**：拆股 CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED（含精确归属只降本 symbol，探针 Q17）、分配 CONFIRMED→SUSPECTED，未观察到升级。
0131| - **回归抽查**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 合计 0；repro-r4 迁移 40 项断言未弱化（协调员 git diff 核实）且全绿；确定性序列化（固定 createdAt 字节一致、排序/ID/manifest 键序）成立；性能门禁 R-25 加强面保留（manifest 行数精确 + 植入 SPLIT finding 存在，min-of-3 + attempts 披露），本轮 e2e 含 perf 一次通过。Astra 注：250k 门禁只查 SPLIT 类别存在、未锁定植入事件的日期/symbol/状态，证明力有限（既有边界，非本轮退化）。
0132| 
0133| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0134| 
0135| 1. **存在性集合与窗口集合分离（L-01、L-02，P1）**：拆股 dropped 档要求 exDate 恰为事件日；合成组现金身份要求可靠类型 + 确定本组归属。两项同属「证据陈述不得超出归属可证明范围」，补异日/归属不明交叉回归并联合断言 hypothesis、counterEvidence、missingEvidence 全文。
0136| 2. **逐行措辞携带文件身份（L-03，P1）**：droppedCoverageText 与 session 分组措辞的行号列表补 entry.file；补跨文件同行号回归。
0137| 3. **计数截断披露（L-04，P2）与未提供文件档位（L-05，P3）**：截断事实对所有封顶路径披露或非限额路径完整计数；actions 未提供与可用空文件分开措辞。
0138| 4. **门禁补强**：五档回归补交叉条件（窗口内异日、归属不明现金混合、跨文件行号冲突、拒绝×超限、未提供文件），保留现有 357 项断言不放宽。
0139| 
0140| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r5-astra.test.ts` + `repro-r5-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 6，P0/P1=0 方可进 T014。
0141| 
0142| ## 8. 证据索引
0143| 
0144| | 文件 | 内容 |
0145| |---|---|
0146| | `evidence/review/astra_prompt_round5.md` | 复审提示词（入库） |
0147| | `evidence/review/astra_output_round5.txt` | 复审完整输出原文（271,851 字节，exit 0） |
0148| | `evidence/review/astra_output_round5_attempt1_partial.txt` | 首次调用中断的部分输出（227,195 字节，WebSocket 重连失败 + 运行环境重启，无最终答复） |
0149| | `evidence/review/astra_final_round5.md` | 复审最终答复提取件（逐条裁定、20 组矩阵、五档抽查、L-01–L-05、总评） |
0150| | `evidence/review/repro-r5-astra.test.ts` | Astra 新发现复现（L-01、L-02 A/B、L-03、L-04、L-05） |
0151| | `evidence/review/repro-r5-coordinator.test.ts` | 协调员探针（Q7b/Q8/Q9 同根缺陷 + 14 项对照：对齐矩阵、五档混合、rowCount 对账） |
0152| | `evidence/review/vitest.repro-r5.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r5.config.ts`） |
0153| | `evidence/review/repro_r5_astra_run.txt` | Astra 复现运行日志（6 缺陷断言失败） |
0154| | `evidence/review/repro_r5_coordinator_run.txt` | 协调员探针运行日志（3 缺陷断言失败、14 对照通过） |
0155| | `evidence/review/gates_round5.txt`、`e2e_round5.txt`、`privacy_round5.txt` | 基线门禁日志（typecheck/test 357/build/verify:fixtures、e2e 18 含 perf、verify-privacy） |
0156| 
0157| 未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R4 输出保存的章节）；Astra 未重跑浏览器性能测试（核查门禁源码与已提交测量记录），协调员本轮 e2e 含 perf 一次通过（min-of-3 口径不变）；loadSeq 真实浏览器时序本轮未重测（e2e flow 11 绿）。
````

## 05_code_review/REVIEW_REPORT_R6.md
SHA-256: 0cf7bef31ea624323ab12ff551bf3f217e6bb501f4ae697f30fdda5d3f3697bd
Bytes: 27056
Lines: 160

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 6）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `0e2e141`（分支 `p048-r6`；fix-5 两 commit 已合并：`25aedb0`、`edbb020`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 6（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 5 报告 `05_code_review/REVIEW_REPORT_R5.md`、修复报告 `05_code_review/FIX5_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round6.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round6.txt`（413,448 字节，exit 0，112,360 tokens，单次调用成功，未被 cybersecurity-risk flag 拦截）、`05_code_review/astra_final_round6.md`（提取的最终答复）；Astra 附件已保全：`astra_evidence_round6.md`（逐场景证据原文）、`astra_samples_round6.json`（43 组 Worker 样本）、`astra_repro_pack_round6.zip`（其 `round6.test.ts` 探针与运行日志） |
0014| | 复现证据 | `evidence/review/repro-r6-astra.test.ts`（Astra 新发现 J-01–J-05 共 11 项：10 项缺陷断言全部复现失败、1 项对照通过）、`repro-r6-coordinator.test.ts`（协调员探针 16 项：14 对照通过、2 缺陷复现，与 J-01 同根）、`vitest.repro-r6.config.ts`、`repro_r6_astra_run.txt`、`repro_r6_coordinator_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 39 files / 394 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 18 passed（含 perf：50k min 853ms/限 5000、250k min 3421ms/限 8000，min-of-3 attempts 全披露于 T012-perf 本轮运行记录）；`node scripts/verify-privacy.mjs` exit 0（日志 `evidence/review/gates_round6.txt`、`e2e_round6.txt`、`privacy_round6.txt`） |
0016| 
0017| **核实方法**：协调员逐条阅读了 Astra 9 条裁定与 5 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：J-01（双变体）、J-02（双变体）、J-03（双变体 + 对照）、J-04（三变体）、J-05 均经复现确认，无 REJECTED。协调员另以 16 项探针独立抽查证据证明精度（合并双腿跳变、异日 symbol 不可靠、他 symbol 隔离、ragged 行、窗口边界、三文件行号冲突、可用+可能现金混合、可用+被删拆股并存、表头结构拒绝×限额、rowCount 对账、确定性序列化），14 项对照通过，2 项缺陷复现（Q2/Q2b）与 Astra 的 J-01 同根（协调员探针在 Astra 输出完成前独立构造）。两路独立探针同根命中，交叉印证。Astra 在临时副本中运行了自构造探针（8 项反例断言失败，归并为 J-01–J-05）与完整基线（394/394），并补充运行了协调员探针快照（14/2，与协调员结果一致）。Astra 注明工作树无独立规格文件，规格依据为 R5 报告与 `astra_final_round5.md` 保存的章节原文，未独立核对规格哈希（如实记录）。
0018| 
0019| **Codex 调用记录**：单次调用 exit 0，运行约 9 分钟，输出完整覆盖逐条裁定、六组证据证明精度抽查与回归抽查，未被 flag 拦截，无额度失败。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 9 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（Astra J-01–J-05，协调员 2 项同根探针并入） | 0 | 4（J-01、J-02、J-03、J-04） | 1（J-05） | 0 |
0027| | **合计（逐 ID 门禁计数）** | **0** | **4** | **1** | **0** |
0028| 
0029| 9 条裁定汇总：FIXED 7（L-01–L-05、K-05、K-07）、PARTIALLY_FIXED 2（K-02、K-03）、NOT_FIXED 0。fix-5 的五条契约在 R5 原始触发上全部成立：存在性/窗口集合分离（L-01）经窗口边界、合并双腿、截断窗口抽查无反例；逐行文件身份（L-03/K-05）经三文件同行号与三种导出格式抽查完整；rowCount 全量计数与封顶披露（L-04/K-07）经 15 种情形对账全成立；not-provided 六档（L-05）三态分离正确。残余全部落在**联合区间与存在性档位的证明精度扩展面**：联合区间辅助证据把未知金额呈现为零并虚构单位乘数（J-02）、字段语义矛盾证据错归组别且以缺失金额证明负值（J-03）、联合区间他日 certain 现金行被误述为归属未知（J-01）、拆股 unknown 档把可靠异日行纳入当日候选并混淆存在性与可用性（J-04）。四条均为已复现的证据陈述与输入可证明事实不一致，结论方向均保守（INDETERMINATE/SUSPECTED 不误升），故 P1 而非 P0。另有混合类型引用限定不清（J-05，P2）。
0030| 
0031| **阻断发布的直接理由**（均为已复现的错误证据，非推测）：
0032| 
0033| 1. 同一分配 finding 的 `DIST.ACTION_RECORD` 声明金额未知，`DIST.INTERVAL_JOINT` 却输出「2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1」且不引用造成金额未知的被删行（J-02）——K-03「不得以全零金额聚合冒充已观测金额」的直接反例。
0034| 2. INCLUDES_CAPITAL_GAINS 下，03-10 组的语义矛盾反证自述 `derivedOrdinary=2` 却断言推导为负（矛盾实际在 03-11 组）；同日现金金额被删时以 `0−3=−3` 确定断言记录与声明矛盾（J-03）。
0035| 3. 可靠归属 03-11 的现金行在 03-10 的解释中被写成「their symbol or date cannot be proven」「may also involve 2026-03-10」（J-01）——可证的归属被陈述为不可证，已排除的可能性被陈述为可能。
0036| 4. 唯一候选行可靠定日 03-09（symbol 或类型不可靠）时，拆股假设仍断言当日存在性「cannot be determined」且全文不披露已知日期 03-09（J-04）——可靠日期已排除该行的当日候选资格。
0037| 
0038| 按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R5 P0×0/P1×3 → R6 P0×0/P1×4（残余由 R5 触发面扩展到联合区间辅助证据与档位扩展面，根因仍是同一条：证据陈述须与逐字段可证明事实逐项对齐，辅助解释通道未受主计算同等约束）。修复须另开全新会话（任务卡纪律），优先级见 §7。
0039| 
0040| ## 3. 逐条裁定核实（9 条）
0041| 
0042| 协调员核实结论与 Astra 一致（7 FIXED / 2 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R5：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 J 项；同一证据证明精度契约仍有直接反例的判 PARTIALLY_FIXED。L 条按 R5 原始触发判定，K 条按契约全域判定（证据行号与回归用例名见 `astra_final_round6.md` §1，此处记协调员核实方式）。
0043| 
0044| | ID | 裁定 | 协调员核实 |
0045| |---|---|---|
0046| | L-01 | FIXED | 读码 certainSplitDropped 含 exDate===current.date、offDateSplitDropped 单列（split-audit.ts:835-859、903-911）；探针 Q1（合并双腿）、Q4（他 symbol 隔离）、Q5（ragged）、Q6（窗口边界）全对 |
0047| | L-02 | FIXED | 读码三分类 certain/possible/unknownType（distribution-audit.ts:520-524）；R5 A/B 与 symbol 变体仍绿；残余 J-01（他日 certain 行措辞）与 J-05（引用限定）属 K-03 全域扩展面，按口径另计 J 项 |
0048| | L-03 | FIXED | 读码 droppedRowIdentity + droppedCoverageText（types.ts:317-339）；探针 Q7 三文件行号冲突通过；Astra 三种导出格式逐一断言身份保留 |
0049| | L-04 | FIXED | 读码 countEncountered 全量计数、封顶仅 TOO_MANY_ROWS（csv.ts:466-512）；探针 Q10/Q11 对账成立；结构拒绝×超限的拒绝码优先级见 §6 非缺陷观察 |
0050| | L-05 | FIXED | 读码 notProvidedFiles 传递与六档措辞（audit.worker.ts:231-233、split-audit.ts:840-845、evidence.ts:129-134、audit.ts:121-130）；三态对照回归全绿 |
0051| | K-02 | **PARTIALLY_FIXED** | 六档典型路径全对（Astra §2.2）；可靠异日行（symbol/类型不可靠）仍进入 unknown 档并被暗示为当日候选、missingEvidence 混淆存在性与可用性（J-04） |
0052| | K-03 | **PARTIALLY_FIXED** | 主证据金额未知成立；联合区间辅助证据虚构 D=0（J-02）、语义矛盾证据错归与缺失金额证明负值（J-03）、他日 certain 行归属误述（J-01）、混合类型引用限定（J-05） |
0053| | K-05 | FIXED | 确定/可能分组、CODE observed、validation 锚点逐行身份与 RowRef 对应（Astra §2.5 八场景全对，协调员 Q7 同根通过） |
0054| | K-07 | FIXED | 正常/封顶/非限额拒绝/预 tokenize/验证段限额五类对账全成立（Astra §2.6 十五情形，协调员 Q10/Q11 同根通过） |
0055| 
0056| FIX5_REPORT §4 五处断言改写复核（协调员 git diff 抽查 + Astra 全量比对，一致）：L-04 期望 10005→10004 为表头计数算术纠正（缺陷强度不变，封顶值 10001 仍被拒）；K-05 两处行列表、K-02 dropped 行引用、Q14 锚点改强（新增文件身份断言）；K-04 封顶句改强（新增真实计数可能更高）。无断言弱化。§5 六项偏离：① 非限额拒绝全量计数——接受（无静默封顶，对账成立）；② 异日行不强制 unknown——原场景接受、扩展场景残余（J-04）；③ 他日 certain 现金按 possible——共享区间影响成立、措辞不接受（J-01）；④ 可选文件 limitations 分散承载——接受；⑤ e2e 噪声未入提交——接受；⑥ 负载超时干净重跑——接受（本轮 394 项复跑全过）。
0057| 
0058| ## 4. 证据证明精度抽查汇总
0059| 
0060| Astra 六组抽查（43 个 Worker 场景）+ 协调员 16 项探针，覆盖：存在性六档、窗口内异日被删拆股（六子情形）、现金身份三分类（含联合区间交叉）、跨文件同行号（八场景含导出）、rowCount 对账（十五情形）、结论方向保守性。
0061| 
0062| **正确（抽查通过）**：六档典型措辞与引用（仅 absent 出现确定无记录陈述，dropped 引用被删行身份、unknown 明示不可判定、unavailable 注明拒绝码、not-provided 明示未提供）；窗口内异日 certain 行不冒充当日记录、窗外异日不影响、异日+当日并存分开引用、窗口首末日包含、截断窗口边界正确、合并双腿第二腿记录单列不冒充首腿（探针 Q1）；certain 现金身份保留、归属不可靠现金行不证明身份、可用+可能混合金额标注 usable-only（探针 Q8）；跨文件同行号三文件可辨、JSON/HTML/CSV 导出保留身份、CSV 公式防护不退化（探针 Q7）；rowCount 正常/封顶披露/表头拒绝全量/预 tokenize/TOO_MANY_SYMBOLS 对账式全成立（探针 Q10/Q11）；全部降级只降不升（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED 精确作用域），无输入不完整导致误 CONSISTENT/CONFIRMED 的实例；确定性序列化（43 场景双跑字节一致，探针 Q12 同根通过）；K-01 对齐可证性不退化（末列引号正向、早引号、计数超限各一例）。
0063| 
0064| **错误**：J-01（联合区间他日现金归属误述）、J-02（联合区间未知金额呈现为零）、J-03（语义矛盾证据错归/缺失金额证明负值）、J-04（unknown 档异日候选暗示与存在性/可用性混淆）、J-05（混合类型引用限定）。错误全部落在辅助证据通道与档位扩展面，主计算路径（理论乘数可计算性、结论降级方向）无错误。
0065| 
0066| ## 5. 新发现明细
0067| 
0068| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r6_astra_run.txt`（J-01–J-05）与 `repro_r6_coordinator_run.txt`（Q2/Q2b 同根 + 14 对照）。
0069| 
0070| ### 5.1 J-01 联合区间中日期已确定的现金行被描述为归属未知（Astra）
0071| 
0072| - **严重度**：P1｜**状态**：CONFIRMED（双变体复现；协调员探针 Q2/Q2b 独立同根命中）
0073| - **位置**：`src/core/distribution-audit.ts:520-529`（possibleCashDropped 集合定义）、`distribution-audit.ts:540-544`（无 certain 分支措辞）、`distribution-audit.ts:768-782`（missingEvidence 同类措辞）
0074| - **问题**：possibleCashDropped 同时包含归属真正不可靠的现金行与 certain 归属但 exDate 为联合区间他日的现金行，两者共用「attribution unknown / cannot be proven / may also involve <本组日期>」模板。他日行的 symbol 与日期均可证、且已证明不属于本组日期，模板对其作出三重错误陈述：归属不可靠（假）、归属不可证（假）、可能涉及本组日期（已被排除）。与同 finding 的 DIST.DROPPED_ACTION 证据（该行按 interval-certain 分组「falls in the interval」）确定性表述互相矛盾。结论 INDETERMINATE 方向正确，故 P1。
0075| - **触发 A**：`X,2026-03-10,mistyped,2,,` + `X,2026-03-11,cash_dividend,bad,,`（联合区间）→ 03-10 解释断言「dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven」；03-11 行两字段均可靠。
0076| - **触发 B**：`X,2026-03-10,cash_dividend,bad,,` + `X,2026-03-11,cash_dividend,bad,,` → 03-10 解释断言他日行「may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven」，03-11 对称。
0077| - **期望**（§6.3、§6.5、§7.4、计划 §0、K-03/L-02 契约）：possibleCash 再分两类分别陈述——归属字段不可靠者（可能属于本组）与已证他日者（明确其日期与 RowRef、仅影响联合计算、不得称可能属于本组日期）；missingEvidence 同步三分。
0078| - **复现**：`repro-r6-astra.test.ts` J-01 A/B；协调员 `repro-r6-coordinator.test.ts` Q2/Q2b。
0079| - **修复方向**：possibleCashDropped 拆为 attributionUnknownCash 与 otherDateCertainCash 两子集，各自成句；他日句式给出日期与行身份（如「a dropped cash record dated 2026-03-11 (actions:…) belongs to another ex-date of the joint interval」）。
0080| 
0081| ### 5.2 J-02 联合区间 supportingEvidence 将未知现金金额呈现为零（Astra）
0082| 
0083| - **严重度**：P1｜**状态**：CONFIRMED（双变体复现）
0084| - **位置**：`src/core/distribution-audit.ts:595-610`（DIST.INTERVAL_JOINT 无可计算性约束）、`distribution-audit.ts:417-433`（clusterEvents 空集零占位）
0085| - **问题**：主计算已用 missingAmount/theoryBroken 阻止未知金额进入理论乘数裁定，但 INTERVAL_JOINT 辅助证据另行从 clusterEvents 计算每组 D 与乘数，不受同一约束：无可用金额的组呈现 `D=0, multiplier=1` 为观测事实，与同 finding 的 `amounts unknown` 直接矛盾，且 RowRef 只引价格端点、不引造成金额未知的被删行。正是 K-03「不得呈现全零金额聚合为事实」在联合通道的残余。
0086| - **触发**：联合区间两组现金均被删（bad）→ observed 为「2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1」；一组可用（2）、一组被删 → 「2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1」。
0087| - **期望**（§6.3、§6.5、§7.4、K-03 金额未知契约）：金额未知组显示 D=unknown、乘数不可计算，并引用相应被删行；联合证据说明联合比较为何无法完成。
0088| - **复现**：`repro-r6-astra.test.ts` J-02 双变体。
0089| - **修复方向**：INTERVAL_JOINT 按组可计算性呈现（该组 actions 为空或含被删现金行时 D=unknown）；rowRefs 并入被删行引用；或金额未知时整条证据改述为不可计算说明。
0090| 
0091| ### 5.3 J-03 字段语义矛盾证据错误归属，并可能使用缺失金额证明负值（Astra）
0092| 
0093| - **严重度**：P1｜**状态**：CONFIRMED（双变体复现 + 对照通过）
0094| - **位置**：`src/core/distribution-audit.ts:426`（ordinaryNegative 为联合区间级）、`distribution-audit.ts:638-650`（证据填当前组金额与引用）、`distribution-audit.ts:816-821`（missingEvidence 同源）
0095| - **问题**：ordinaryNegative 由 clusterEvents.some 产生（区间级），但 FIELD_SEMANTICS_CONTRADICTION 证据填入当前组的 cashDividend/capitalGain/derivedOrdinary 与当前组 actionRefs。触发 A 中 03-10 组证据自述 derivedOrdinary=2 却断言「subtracting would make the ordinary amount negative」，且只引用本组行——自相矛盾的反证。触发 B 中现金金额被删（missingAmount）时以可用集零占位算出 −3 并确定断言记录与声明矛盾；对照（bad→4）推导为 +1、矛盾消失，证明该「矛盾」由缺失金额虚构。结论保持 INDETERMINATE，故 P1。
0096| - **触发 A**：INCLUDES_CAPITAL_GAINS，`X,2026-03-10,cash_dividend,2,,` + `X,2026-03-11,capital_gain_distribution,3,,`（联合区间）。
0097| - **触发 B**：INCLUDES_CAPITAL_GAINS，`X,2026-03-11,cash_dividend,bad,,` + `X,2026-03-11,capital_gain_distribution,3,,`。
0098| - **期望**（§6.3、§6.5、§7.4、K-03 契约）：仅当相应日期金额足够完整（无被删现金行、无缺失金额）时断言语义矛盾；联合区间矛盾须标明真实发生日期、真实推导值与对应引用；金额不足时明示无法验证。
0099| - **复现**：`repro-r6-astra.test.ts` J-03 A/B + B 对照。
0100| - **修复方向**：ordinaryNegative 按组判定并携带组别；证据生成时以负值组的金额与引用填充（或仅在负值组自身 finding 上生成）；missingAmount 时不生成确定性矛盾证据，改述无法验证。
0101| 
0102| ### 5.4 J-04 拆股 unknown 档将可靠异日行纳入当日候选，并混淆存在性与可用性（Astra）
0103| 
0104| - **严重度**：P1｜**状态**：CONFIRMED（三变体复现）
0105| - **位置**：`src/core/split-audit.ts:839`（unknownActionRows 未按可靠日期排除异日行）、`split-audit.ts:871-879`（unknown 档 counterEvidence 措辞）、`split-audit.ts:917-919`（missingEvidence 措辞）、`src/core/evidence.ts:124-128`（hypothesis 措辞）
0106| - **问题**：unknownActionRows 收集全部非 certain-split 的窗口内候选行，不先用可靠日期排除异日行。唯一候选行可靠定日 03-09（symbol 空或类型 mistyped）时，该行已被可靠日期排除当日候选资格，假设却断言当日存在性「cannot be determined (dropped rows with unknown attribution may include one)」，且 finding 全文不披露已知日期 03-09——输入实际已确定：可用记录为零、被删候选全部异日，当日存在性可判定为 absent（附异日披露）或至少不得暗示该行可能是当日记录。触发 B 中 missingEvidence 写「Whether a usable corporate action record exists … cannot be determined」，混淆可用性（已知为无）与原始存在性（不可判定）。结论 SUSPECTED 上限正确，故 P1。
0107| - **触发 A1**：`,2026-03-09,stock_split,,-2,1`（symbol 不可靠、日期可靠）；**A2**：`X,2026-03-09,mistyped,2,,`（日期可靠、类型不可靠）；**B**：`,2026-03-10,stock_split,,2,1`（当日归属不确定，档位正确、措辞混淆）。
0108| - **期望**（§6.2、§6.5、§7.4、K-02/L-01 契约）：可靠异日行不得支撑当日存在性不可判定——全部候选可靠异日时入 absent 档并披露异日行（日期+行身份），或保留 unknown 档但明示已知日期、不暗示当日候选；missingEvidence 区分「无可用记录（已知）」与「原始记录是否存在（不可判定）」。
0109| - **复现**：`repro-r6-astra.test.ts` J-04 A1/A2/B。
0110| - **修复方向**：unknownActionRows 先按 reliableDate 分流：可靠异日行单列异日证据（复用 OFF_DATE 通道或新增异日未知归属句式），仅剩日期不可靠或当日候选时才入 unknown；unknown 模板改述为原始存在性不可判定、可用记录为零。
0111| 
0112| ### 5.5 J-05 混合现金类型证据的引用限定不清（Astra）
0113| 
0114| - **严重度**：P2｜**状态**：CONFIRMED（复现）
0115| - **位置**：`src/core/distribution-audit.ts:387-388`（actionRefs 取全部被删行）、`distribution-audit.ts:540-550`（unknown 分支句式）
0116| - **问题**：无 certain 分支的解释先陈述 possibleCash 存在，随后写「the dropped action row(s) cited have unknown type and may involve a cash distribution」——以整体引用集合描述未知类型，未限定其中只有类型未知行（如 mistyped 行）属此描述，可靠现金类型行被同一句式覆盖。主身份判断与金额未知正确，前句提供部分限定，故 P2。
0117| - **触发**：`X,2026-03-10,mistyped,2,,` + `X,wrong,cash_dividend,2,,` → 同一 DIST.ACTION_RECORD 引用两行，解释含上述整体句式。
0118| - **期望**（§6.3、§7.4、L-02 三分类契约）：按子集或逐行限定 unknownType 与 possibleCash 的陈述范围，使文字与引用一一对应。
0119| - **复现**：`repro-r6-astra.test.ts` J-05。
0120| - **修复方向**：unknownType 句式改带行身份（如「the dropped row(s) with unknown type (actions:…:2) may involve…」），与 J-01 的三分句式一并实现。
0121| 
0122| ## 6. 已查无发现项（避免误报）
0123| 
0124| 以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round6.md` §2、§5 与协调员探针对照组）：
0125| 
0126| - **存在性六档典型路径**：usable/dropped/unavailable/absent/unknown/not-provided 各一例措辞与引用正确，仅 absent 出现确定无记录陈述；当日 certain+归属不明并存、usable+被删并存的档位与降级正确。
0127| - **异日拆股主通道**：certain 异日行不冒充当日记录、窗外异日静默、窗口边界与截断窗口、合并双腿第二腿单列（探针 Q1/Q4/Q6）。
0128| - **逐行文件身份全域**：同文件/跨文件/三文件同行号、split/distribution/session/validation 锚点、JSON/HTML/CSV 三种导出身份保留、CSV 公式防护（探针 Q7）。
0129| - **rowCount 对账全域**：正常、吞并行、重复表头、表头 tokenizer 错误、结构拒绝、限额封顶披露、预 tokenize 拒绝、验证段 TOO_MANY_SYMBOLS 十五情形对账成立（探针 Q10/Q11）。
0130| - **降级方向与确定性**：无误升级实例；43 场景双跑序列化字节一致（探针 Q12）；AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r5 迁移 23 项全绿且断言未弱化；K-01 对齐可证性不退化。
0131| - **性能门禁**：R-25 加强面保留（manifest 行数精确 + 植入 SPLIT finding 存在、min-of-3 + attempts 披露、限额未放宽），本轮 e2e 实测 50k min 853ms、250k min 3421ms。Astra 注：250k 门禁未锁定植入事件的 symbol/日期/状态、超限全量扫描成本未被专门计时，属既有证明力边界，非本轮退化。
0132| - **非缺陷观察（不计 J 项）**：表头结构缺陷叠加超限时 TOO_MANY_ROWS 优先于结构拒绝码（csv.ts 判定顺序），封顶已披露、无静默截断，满足 L-04 契约；但 csv.ts:456-458 注释「header structure errors report the full encountered count, even past the row limit」在超限情形下不可达，注释表述过宽，建议 fix-6 顺手修正注释（协调员探针 Q10 与 Astra §2.6 一致记录）。
0133| 
0134| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0135| 
0136| 1. **联合区间辅助证据受主计算同等约束（J-02、J-03，P1）**：INTERVAL_JOINT 按组可计算性呈现（未知组 D=unknown、引用被删行）；ordinaryNegative 按组判定、证据引用真实负值组、missingAmount 时不生成确定性矛盾。两项同属「辅助解释通道绕过主计算的证明约束」，补联合区间未知金额与语义矛盾的交叉回归并联合断言全部 evidence item。
0137| 2. **现金三分类再分他日 certain 子集（J-01、J-05，P1/P2）**：possibleCash 拆为归属不可靠与已证他日两类分别成句（他日句给日期+行身份），unknownType 句式带行身份限定；missingEvidence 同步。
0138| 3. **拆股 unknown 档按可靠日期分流（J-04，P1）**：可靠异日行单列披露、不支撑当日不可判定；unknown 模板区分可用性与存在性。
0139| 4. **门禁补强**：回归集补联合区间（双未知组、可用+未知组、语义矛盾跨组、缺失金额负值）、异日部分可靠（symbol 不可靠/类型不可靠）交叉条件，保留现有 394 项断言不放宽；修正 csv.ts 计数注释的超限表述。
0140| 
0141| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r6-astra.test.ts` + `repro-r6-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 7，P0/P1=0 方可进 T014。
0142| 
0143| ## 8. 证据索引
0144| 
0145| | 文件 | 内容 |
0146| |---|---|
0147| | `evidence/review/astra_prompt_round6.md` | 复审提示词（入库） |
0148| | `evidence/review/astra_output_round6.txt` | 复审完整输出原文（413,448 字节，exit 0） |
0149| | `05_code_review/astra_final_round6.md` | 复审最终答复提取件（逐条裁定、六组抽查、J-01–J-05、总评） |
0150| | `evidence/review/astra_evidence_round6.md` | Astra 逐场景证据原文附件（43 场景 hypothesis/evidence/RowRef/limitations） |
0151| | `evidence/review/astra_samples_round6.json` | Astra 43 组 Worker 原始报告数据 |
0152| | `evidence/review/astra_repro_pack_round6.zip` | Astra 复现包（`round6.test.ts` 探针、运行日志、基线日志） |
0153| | `evidence/review/repro-r6-astra.test.ts` | Astra 新发现复现（J-01 A/B、J-02 双变体、J-03 A/B+对照、J-04 A1/A2/B、J-05） |
0154| | `evidence/review/repro-r6-coordinator.test.ts` | 协调员探针（Q2/Q2b 同根缺陷 + 14 项对照：合并双腿、异日隔离、窗口边界、三文件行号、rowCount 对账、确定性） |
0155| | `evidence/review/vitest.repro-r6.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r6.config.ts`） |
0156| | `evidence/review/repro_r6_astra_run.txt` | Astra 复现运行日志（10 缺陷断言失败、1 对照通过） |
0157| | `evidence/review/repro_r6_coordinator_run.txt` | 协调员探针运行日志（2 缺陷断言失败、14 对照通过） |
0158| | `evidence/review/gates_round6.txt`、`e2e_round6.txt`、`privacy_round6.txt` | 基线门禁日志（typecheck/test 394/build/verify:fixtures、e2e 18 含 perf、verify-privacy） |
0159| 
0160| 未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R5 报告与历史章节引用）；Astra 未重跑浏览器性能测试（核查门禁源码与历史测量记录），协调员本轮 e2e 含 perf 一次通过（50k min 853ms、250k min 3421ms，min-of-3 口径不变）；loadSeq 真实浏览器时序本轮未重测（e2e flow 11 绿）；unavailable 与同角色 droppedRows 并存的组合在标准 Worker 路径不可达（整文件拒绝返回空 droppedRows），未以人为矛盾的核心输入作样本。
````

## 05_code_review/REVIEW_REPORT_R7.md (part 1/2)
SHA-256: 9343e85b0b17f14b61df05ee6db2d0ee0e9197b51477009cb88cc58516ecb8c6
Bytes: 28757
Lines: 182
Part: 1/2, lines 1-161

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 7）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `e8af072`（分支 `p048-r7`；fix-6 两 commit 已合并：`f3c272f`、`31d86e2`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 7（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 6 报告 `05_code_review/REVIEW_REPORT_R6.md`、修复报告 `05_code_review/FIX6_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round7.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round7.txt`（422,927 字节，exit 0，单次调用成功，未被 cybersecurity-risk flag 拦截）、`05_code_review/astra_final_round7.md`（提取的最终答复） |
0014| | 复现证据 | `evidence/review/repro-r7-astra.test.ts`（Astra 新发现 H-01–H-08 共 10 项：9 项缺陷断言全部复现失败、1 项对照通过）、`repro-r7-coordinator.test.ts`（协调员探针 6 项：3 项缺陷复现、3 项对照通过）、`vitest.repro-r7.config.ts`、`repro_r7_astra_run.txt`、`repro_r7_coordinator_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 42 files / 429 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 首跑 17 passed / 1 failed（250k perf min-of-3 8204ms、限 8000，attempts 22926/23784/8204，机器负载尖峰），机器空闲后重跑 perf 两项全过（50k min 1424ms/限 5000、250k min 5934ms/限 8000）；`node scripts/verify-privacy.mjs` exit 0（日志 `evidence/review/gates_round7.txt`、`e2e_round7.txt`、`perf_round7_rerun.txt`、`privacy_round7.txt`） |
0016| 
0017| **核实方法**：协调员逐条阅读了 Astra 7 条裁定与 8 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：H-01、H-02、H-03（拆股删行变体）、H-04（A/B 双变体）、H-05（含价格删行对照通过）、H-06、H-07、H-08 均经复现确认，无 REJECTED。协调员另以 6 项探针独立抽查同 finding 内证据互斥（联合区间完整组限定、单组异日行、ROC 限定、拆股当日现金行对照、完整联合对照、不完整组对照），3 项缺陷复现与 Astra 的 H-03 同根（协调员探针在 Astra 输出完成前独立构造），3 项对照通过。两路独立探针同根命中，交叉印证。协调员另独立核实 FIX6_REPORT §4「断言改写为零」：fix6 两 commit 仅新增 3 个测试文件（fix6-regressions + 两迁移文件），迁移文件与原证据文件逐字节一致，既有测试零改写；csv.ts 仅注释变更。Astra 在临时副本中运行了自构造探针（53 组场景）与完整基线（429/429），并以 git 比对独立核实断言零改写。Astra 注明工作树无独立规格文件，规格依据为 R6 报告与 `astra_final_round6.md` 保存的章节原文，未独立核对规格哈希（如实记录）。
0018| 
0019| **Codex 调用记录**：单次调用 exit 0，运行约 10 分钟，输出完整覆盖逐条裁定、同 finding 内证据互斥扫描与回归抽查，未被 flag 拦截，无额度失败。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 7 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（Astra H-01–H-08，协调员 3 项同根探针并入 H-03） | 0 | 6（H-01–H-06） | 1（H-07） | 1（H-08） |
0027| | **合计（逐 ID 门禁计数）** | **0** | **6** | **1** | **1** |
0028| 
0029| 7 条裁定汇总：FIXED 4（J-01、J-02、J-03、J-05）、PARTIALLY_FIXED 3（J-04、K-02、K-03）、NOT_FIXED 0。fix-6 的修复在 R6 原始触发上全部成立：现金六分子集逐子集措辞（J-01/J-05）经六子集多类同现抽查无反例；INTERVAL_JOINT 逐组未知呈现（J-02）经双未知组、可用+未知组、不可归属行抽查无反例；语义矛盾按组归属（J-03）经跨组、双负值、资本利得被删抽查组别与数值自述正确；拆股异日分流（J-04）三处长句措辞已排除当日候选。残余全部落在**证据约束的维度扩展面**：币种可比性未约束派生值与理论乘数（H-01）、已被否定的语义理论仍以有效乘数事件呈现（H-02）、本组金额完整性与区间完整性未分离（H-03）、异日 unknown 变体的 observed 标签与 `only` 范围过宽（H-04）、被删行动行被误述为统计样本不完整（H-05）、可靠 ROC 删行抹去现金/资本利得可证事实（H-06）。六条均为已复现的证据陈述与输入可证明事实不一致，结论方向均保守（INDETERMINATE/SUSPECTED 不误升），故 P1 而非 P0。另有 certain 分支可能现金句缺行身份（H-07，P2）与他日多记录单数句式（H-08，P3）。
0030| 
0031| **阻断发布的直接理由**（均为已复现的错误证据，非推测）：
0032| 
0033| 1. 同一 finding 声明「Conflicting currencies (EUR, USD) prevent comparing amounts with prices」，同时断言 `derivedOrdinary=-1`「records contradict the declared semantics」并输出数值乘数 0.98/0.96（H-01）——跨币种裸数值相减证明了不可证明的矛盾。
0034| 2. 已证明与 INCLUDES 声明矛盾的组在 INTERVAL_JOINT 中呈现 `D=0, multiplier=1` 并称其乘数「multiplied together and compared once」，而主计算已 theoryBroken、从未执行该比较（H-02）。
0035| 3. 联合证据证明 03-10 组 `D=2` 完整，同 finding 的 missingEvidence 却称「any cash distribution amount for 2026-03-10 beyond the usable records is unknown」，且已确认被删行属于另一 ex-date（H-03）——同 finding 内证据直接互斥。
0036| 4. 异日 unknown 变体的 observed 仍断言「split record existence undetermined」，hypothesis 称异日集合为「the only dropped candidate rows」而同 finding 另列一条异日拆股记录（H-04）——J-04 原始 A1 输入上的直接残余。
0037| 5. 价格窗口十条日线完整、无价格删行时，被删行动行使证据断言「window medians were computed from incomplete input」（H-05）——中位数样本实际完整。
0038| 6. 唯一缺失金额是可靠 ROC 行时，missingEvidence 声称「dropped rows leave the cash and capital-gain totals unknown」，而现金 2 与资本利得 3 均完整、可证推导为 −1（H-06）。
0039| 
0040| 按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R5 P0×0/P1×3 → R6 P0×0/P1×4 → R7 P0×0/P1×6（P1 计数上升源于本轮互斥扫描把审查面扩展到币种、语义有效性、统计样本三条此前未系统覆盖的约束维度；根因仍是同一条：证据陈述须继承主计算的全部约束维度，fix-6 只补齐了归属/日期/未知传播三维）。修复须另开全新会话（任务卡纪律），优先级见 §7。
0041| 
0042| ## 3. 逐条裁定核实（7 条）
0043| 
0044| 协调员核实结论与 Astra 一致（4 FIXED / 3 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R5/R6：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 H 项；同一证据证明精度契约仍有直接反例的判 PARTIALLY_FIXED。J 条按 R6 原始触发判定，K 条按契约全域判定（证据行号与回归用例名见 `astra_final_round7.md` §1，此处记协调员核实方式）。
0045| 
0046| | ID | 裁定 | 协调员核实 |
0047| |---|---|---|
0048| | J-01 | FIXED | 读码六分子集与逐子集句式（distribution-audit.ts:436-453、583-637）；协调员探针 C2 对照部分（他日行「are not records for 2026-03-10」）通过；残余 H-03（完整组限定）与 H-07（certain 分支身份）属 K-03 全域扩展面，按口径另计 H 项 |
0049| | J-02 | FIXED | 读码逐组完整性与 D=unknown 呈现（distribution-audit.ts:461-477、691-712）；R6 双变体仍绿；残余 H-01（币种维度乘数）、H-02（语义有效性维度）为独立约束维度，按口径另计 H 项 |
0050| | J-03 | FIXED | 读码 provenNegativeDates 与本组生成（distribution-audit.ts:480-485、743-755）；跨组/双负值抽查组别正确；残余 H-01（跨币种相减）、H-06（ROC 完整性粒度）按口径另计 H 项 |
0051| | J-04 | **PARTIALLY_FIXED** | 三处长句已排除当日候选（split-audit.ts:888-897、945-952、evidence.ts:127-132）；observed 仍断言存在性不可判定、hypothesis `only` 范围过宽（H-04），残余在原始 A1 输入上 |
0052| | J-05 | FIXED | 读码 unknownType 句带行身份（distribution-audit.ts:620-627）；原始混合类型触发消除；certain 分支 attributionUnknown 句缺身份（H-07）为相邻子集的追溯精度问题，按口径另计 H 项（协调员注：J-05 期望曾提 possibleCash 限定，H-07 不构成错误归属、引用可经 DROPPED_ACTION 反查，故 P2 而非 J-05 残余 P1） |
0053| | K-02 | **PARTIALLY_FIXED** | 六档典型路径全对（Astra §2.4）；异日 unknown 变体 observed/`only` 残余（H-04）、窗口不完整原因误述（H-05） |
0054| | K-03 | **PARTIALLY_FIXED** | 缺失金额不再证明原始矛盾；币种（H-01）、语义有效性（H-02）、本组/区间完整性分离（H-03）、金额类别粒度（H-06）四维仍有全域反例 |
0055| 
0056| FIX6_REPORT §4「断言改写为零」复核（协调员 git diff 独立核实 + Astra git 比对，一致）：fix6-1 无测试文件变更；fix6-2 仅新增 fix6-regressions.test.ts（244 行）与两迁移文件（R100 逐字迁移）；既有 394 项断言零改写。声明属实。§5 四项偏离：① J-04 档位二分——部分接受（A2 absent 合法、A1 unknown 档位可接受，observed 残余 H-04）；② 三处混合措辞小修——部分接受（逐行限定有效，`only` 与 observed 残余 H-04）；③ theoryBroken 等价——接受（协调员读码证明：组不完整 ⇒ dropped.length>0 或某 action cashAmount 为 undefined ⇒ missingAmount 恒真，故 provenNegativeDates 改动逐输入状态等价；Astra 53 组前后对拍无差异）；④ e2e 噪声未入提交——接受。
0057| 
0058| ## 4. 同 finding 内证据互斥扫描汇总
0059| 
0060| Astra 六组扫描（53 个 Worker 场景）+ 协调员 6 项探针，覆盖：INTERVAL_JOINT 数值与 amounts unknown 一致性、语义矛盾组别归属与数值自述、现金六分子集措辞与 DROPPED_ACTION 分组一致性、拆股存在性六档（含异日可靠日期×symbol 不可靠变体）、missingEvidence 与 supportingEvidence 互斥、结论状态与证据强度保守性。
0061| 
0062| **正确（扫描通过）**：六档典型措辞与引用（仅 absent 出现确定无记录陈述，dropped 引用被删行身份、unknown 明示不可判定、unavailable 注明拒绝码、not-provided 明示未提供）；异日可靠日期×类型不可靠入 absent + 异日披露、当日候选与异日 unknown 主引用隔离、两条异日通道 RowRef 隔离；双负值组各自生成矛盾且 note 点名两日期、真实零推导不生成矛盾、ORDINARY_ONLY 不生成 INCLUDES 专属矛盾；现金六子集多类同现时未知类型句逐行限定、他日 certain 行承认归属已证；全部降级只降不升，无证据只支持 INDETERMINATE 却误升 CONSISTENT/CONFIRMED 的实例；确定性序列化（53 场景双跑字节一致）；AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r6 迁移 27 项全绿且逐字迁移；K-01 对齐可证性不退化；性能门禁 R-25 加强面保留（本轮 e2e 首跑 250k 因负载尖峰 8204ms 超限，空闲重跑 5934ms 通过，attempts 全披露）。
0063| 
0064| **错误**：H-01（币种冲突仍证明负值矛盾与数值乘数）、H-02（被否定理论以有效乘数事件呈现）、H-03（完整组被描述为可能不完整，含拆股删行触发 hypothesis 限定）、H-04（异日 unknown 变体 observed 与 `only` 范围过宽）、H-05（行动行删行误述为中位数样本不完整）、H-06（可靠 ROC 删行抹去现金/资本利得可证事实）、H-07（certain 分支可能现金句缺行身份）、H-08（他日多记录单数句式）。错误全部落在证据约束的维度扩展面（币种可比性、语义有效性、本组/区间完整性分离、统计样本归属、金额类别粒度），主计算路径（理论乘数可计算性、结论降级方向）无错误。
0065| 
0066| ## 5. 新发现明细
0067| 
0068| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r7_astra_run.txt`（H-01–H-08）与 `repro_r7_coordinator_run.txt`（C1/C2/C5 同根 + 3 对照）。
0069| 
0070| ### 5.1 H-01 币种冲突仍生成确定性负值矛盾和理论乘数（Astra）
0071| 
0072| - **严重度**：P1｜**状态**：CONFIRMED（复现）
0073| - **位置**：`src/core/distribution-audit.ts:480-498`（provenNegativeDates 无币种约束）、`distribution-audit.ts:691-701`（INTERVAL_JOINT 乘数无币种约束）、`distribution-audit.ts:743-755`（矛盾证据）
0074| - **问题**：currencyConflict 只约束 computable 与 theoryBroken，未约束 provenNegativeDates、派生普通金额与联合乘数。USD 现金 2 与 EUR 资本利得 3 被直接相减证明 derivedOrdinary=−1 并断言记录与声明矛盾，联合项输出 0.98/0.96 数值乘数；同 finding 的 missingEvidence 同时声明币种冲突阻止金额与价格比较。跨币种裸数值相减与无共同计价基础的乘数均超出输入可证明事实。结论 INDETERMINATE 方向正确，故 P1。
0075| - **触发**：INCLUDES_CAPITAL_GAINS，`X,2026-03-10,cash_dividend,2,,,USD` + `X,2026-03-10,capital_gain_distribution,3,,,EUR` + `X,2026-03-11,cash_dividend,4,,,USD`（联合区间）。
0076| - **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 契约）：币种不可比时不得相减证明负值、不得输出确定乘数；保留原始分类金额与币种，派生值标不可计算。
0077| - **复现**：`repro-r7-astra.test.ts` H-01。
0078| - **修复方向**：分别判定同组金额可否相减（同币种）、组金额可否与价格比较；provenNegativeDates 与 INTERVAL_JOINT 增加币种可比性条件。
0079| 
0080| ### 5.2 H-02 已被否定的 INCLUDES 理论仍在联合项中作为有效零乘数事件呈现（Astra）
0081| 
0082| - **严重度**：P1｜**状态**：CONFIRMED（复现）
0083| - **位置**：`src/core/distribution-audit.ts:154-163`（kindAmount）、`distribution-audit.ts:691-711`（INTERVAL_JOINT 仅检查 amountsComplete）
0084| - **问题**：INTERVAL_JOINT 只检查金额完整性，不检查语义有效性。已证明与 INCLUDES 声明矛盾的组（theoryBroken=true，主计算未执行理论比较）仍呈现 `D=0, multiplier=1`，解释称其乘数「multiplied together and compared once with the single observed multiplier」——把已被否定的理论呈现为正常参与比较的事件。金额完整与声明允许理论计算是两个不同条件，辅助证据未继承后者。
0085| - **触发**：INCLUDES_CAPITAL_GAINS，`X,2026-03-10,cash_dividend,2,,` + `X,2026-03-11,capital_gain_distribution,3,,`（联合区间，03-11 推导 −3）。
0086| - **期望**（§6.3、§6.5、§7.4、K-03 契约）：矛盾组可呈现原始数值与负值推导，理论乘数标不可计算；真实零组仍保留 D=0。
0087| - **复现**：`repro-r7-astra.test.ts` H-02。
0088| - **修复方向**：INTERVAL_JOINT 增加语义有效性条件（provenNegative 组乘数不可计算），联合解释同步改述。
0089| 
0090| ### 5.3 H-03 异日或确定拆股删行被描述为可能追加本组现金金额（Astra，协调员独立同根命中）
0091| 
0092| - **严重度**：P1｜**状态**：CONFIRMED（三变体复现：联合完整组、单组异日行、拆股删行；协调员探针 C1/C2/C5 独立同根）
0093| - **位置**：`src/core/distribution-audit.ts:649-667`（ACTION_RECORD 限定以区间级 dropped.length 触发）、`distribution-audit.ts:736-737`（RETURN_OF_CAPITAL 限定）、`distribution-audit.ts:869-876`（missingEvidence 本组金额未知句）、`src/core/evidence.ts:278-283`（hypothesis 限定以 droppedActionRefs 触发，含拆股删行）
0094| - **问题**：usable-only 限定与「本组追加金额未知」句以整个区间的删行存在为触发，未按本组完整性（droppedAmountsUnknown）收窄。场景 A 中 INTERVAL_JOINT 证明 03-10 组 D=2 完整、被删行已确认属于另一 ex-date，missingEvidence 却称 03-10 追加金额未知——同 finding 内直接互斥。场景 B 中唯一删行是可靠拆股行，hypothesis 仍称「dropped rows may add unknown amounts」——可靠拆股类型已排除现金身份。结论 INDETERMINATE 方向正确，故 P1。
0095| - **触发 A**：`X,2026-03-10,cash_dividend,2,,` + `X,2026-03-11,cash_dividend,bad,,`（联合区间）；**触发 B**：`X,2026-03-10,cash_dividend,2,,` + `X,2026-03-10,stock_split,,-2,1`。
0096| - **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 契约）：本组金额完整性、区间其他事件完整性、拆股因子未知分别陈述；仅对可能追加本组对应金额的删行使用 usable-only 限定。
0097| - **复现**：`repro-r7-astra.test.ts` H-03（场景 B）；协调员 `repro-r7-coordinator.test.ts` C1/C2/C5（场景 A 联合/单组/ROC 变体）。
0098| - **修复方向**：限定触发改用本组 droppedAmountsUnknown；evidence.ts hypothesis 限定区分现金删行与拆股删行；missingEvidence 本组金额未知句仅在本组不完整时生成，区间级未知另行陈述。
0099| 
0100| ### 5.4 H-04 拆股异日 unknown 变体仍存在存在性误述及范围过宽（Astra）
0101| 
0102| - **严重度**：P1｜**状态**：CONFIRMED（双变体复现）
0103| - **位置**：`src/core/split-audit.ts:883-897`（RECORD_EXISTENCE_UNKNOWN observed 无变体区分）、`split-audit.ts:859-865`（falls in the judged window 与 S:1015 may fall 不一致）、`src/core/evidence.ts:127-132`（hypothesis `only` 范围）
0104| - **问题**：异日 unknown 变体的 explanation/hypothesis/missingEvidence 三处长句已正确排除当日候选，但同一证据的 observed 仍为无条件「split record existence undetermined」——可靠日期已确定事件日无候选，不可判定的仅是异日行 symbol 归属。场景 B 中 hypothesis 称「the only dropped candidate rows are reliably dated 2026-03-06」，同 finding 的 OFF_DATE_DROPPED_SPLIT 却另列 03-09 拆股记录——`only` 覆盖集合与实际候选集合不符。结论 SUSPECTED 上限正确，故 P1。
0105| - **触发 A**：`,2026-03-09,stock_split,,-2,1`（R6 原始 A1）；**触发 B**：`X,2026-03-09,stock_split,,-2,1` + `,2026-03-06,stock_split,,-2,1`。
0106| - **期望**（§6.2、§6.5、§7.4、K-02/L-01 契约）：unknownOffDateOnly 提供独立 observed 文本（事件日已排除、仅异日 symbol 归属未知）；`only` 仅在确实覆盖全部所称候选集合时使用；窗口归属措辞区分日历日期落入范围与 symbol 归属。
0107| - **复现**：`repro-r7-astra.test.ts` H-04 A/B。
0108| - **修复方向**：observed 按 unknownOffDateOnly 分支改述；hypothesis 集合限定为「off-date rows with unresolved attribution」；S:862 与 S:1015 窗口措辞统一确定性口径。
0109| 
0110| ### 5.5 H-05 被删行动行被误述为导致价格及成交量中位数输入不完整（Astra）
0111| 
0112| - **严重度**：P1｜**状态**：CONFIRMED（复现 + 价格删行对照通过）
0113| - **位置**：`src/core/split-audit.ts:394-402`（有记录检查 SPLIT.DROPPED_ROWS）、`split-audit.ts:1009-1016`（假设检查同类句）
0114| - **问题**：SPLIT.DROPPED_ROWS 解释以全部被删行（价格行 + 行动行）为触发断言「the window medians were computed from incomplete input」，但中位数仅由价格窗口 pre/post 计算。价格十条日线完整、无价格删行、仅一条行动行被删时，该断言为假；symbol 不可靠行仅能证明 may fall 时仍确定推断样本不完整。行动记录缺失可使事件解释受限，但不能证明统计样本缺失。对照（价格行被删）该句成立，证明缺陷在触发范围而非句式本身。
0115| - **触发**：完整价格窗口 + `X,2026-03-10,stock_split,,-2,1`。
0116| - **期望**（§6.2、§6.5、§7.4）：按 entry.role 与覆盖确定性分别陈述——行动行只说明事件输入受限，价格删行再描述统计样本影响。
0117| - **复现**：`repro-r7-astra.test.ts` H-05 + 对照。
0118| - **修复方向**：SPLIT.DROPPED_ROWS 按角色拆分解释；中位数句仅在价格删行影响窗口时生成。
0119| 
0120| ### 5.6 H-06 可靠 ROC 删行使现金与资本利得可证事实被错误宣称未知（Astra）
0121| 
0122| - **严重度**：P1｜**状态**：CONFIRMED（复现）
0123| - **位置**：`src/core/distribution-audit.ts:430-439`（isReliableCash 含全部现金类）、`distribution-audit.ts:465-473`（组完整性统一粒度）、`distribution-audit.ts:916-922`（一致性不可验证句）
0124| - **问题**：组金额完整性以「任一现金类删行」为破坏条件，未按金额类别（现金股息/资本利得/ROC）分别建模。可靠 ROC 行被删时，missingEvidence 声称「dropped rows leave the cash and capital-gain totals unknown」，而现金 2 与资本利得 3 均完整、推导 −1 可证——既虚构了两类总额未知，又抑制了本可证明的语义矛盾证据。逐字段可靠性契约下，可靠类型已证明缺失的仅是 ROC 金额。结论 INDETERMINATE 方向正确，故 P1。
0125| - **触发**：INCLUDES_CAPITAL_GAINS，`X,2026-03-10,cash_dividend,2,,` + `X,2026-03-10,capital_gain_distribution,3,,` + `X,2026-03-10,return_of_capital,-1,,`。
0126| - **期望**（§6.3、§6.5、§7.4、逐字段可靠性契约）：整体完整性、现金股息完整性、资本利得完整性、ROC 完整性分别建模；整体状态保持保守，可证事实保留。
0127| - **复现**：`repro-r7-astra.test.ts` H-06。
0128| - **修复方向**：provenNegativeDates 改用现金+资本利得类别完整性；一致性不可验证句按类别点名未知总额。
0129| 
0130| ### 5.7 H-07 certain 分支的可能现金句缺少逐子集身份（Astra）
0131| 
0132| - **严重度**：P2｜**状态**：CONFIRMED（复现）
0133| - **位置**：`src/core/distribution-audit.ts:583-591`（certain 分支未调用 droppedIdentities）
0134| - **问题**：certain 分支的 attributionUnknownCash 句「Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10」不带行身份，相邻的未知类型句却明确列出身份；非 certain 分支已调用 droppedIdentities。完整 rowRefs 与 DROPPED_ACTION 可反向核实，未发生错误类型归属，故 P2。
0135| - **触发**：`X,2026-03-10,cash_dividend,-1,,` + `X,2026-03-10,mistyped,2,,` + `X,2026-03-xx,cash_dividend,-1,,` + `X,2026-03-xx,mistyped,2,,`。
0136| - **期望**（§6.3、§7.4、L-02 契约）：两分支统一使用子集身份。
0137| - **复现**：`repro-r7-astra.test.ts` H-07。
0138| - **修复方向**：certain 分支句式补 `(${droppedIdentities(attributionUnknownCash)})`。
0139| 
0140| ### 5.8 H-08 同一他日多条记录使用单数句式（Astra）
0141| 
0142| - **严重度**：P3｜**状态**：CONFIRMED（复现）
0143| - **位置**：`src/core/distribution-audit.ts:593-618`、`:629-637`
0144| - **问题**：他日两条现金删行时句式为「A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven…」，单数主语与两条记录不匹配。引用完整、无计数截断，故 P3。
0145| - **触发**：`X,2026-03-10,cash_dividend,-1,,` + 两条 `X,2026-03-11,cash_dividend,-1,,`。
0146| - **期望**（§7.4）：记录数量与引用表达一致。
0147| - **复现**：`repro-r7-astra.test.ts` H-08。
0148| - **修复方向**：按 rows.length 选择单复数或统一 record(s) 句式。
0149| 
0150| ## 6. 已查无发现项（避免误报）
0151| 
0152| 以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round7.md` §2、§5 与协调员探针对照组）：
0153| 
0154| - **fix-6 原始触发面**：J-01 他日 certain 误归属、J-02 双未知伪零、J-03 正值组误挂负值证据与缺金额证明矛盾、J-05 未知类型整体覆盖——原始触发全部消除。
0155| - **存在性六档典型路径**：usable/dropped/unavailable/absent/unknown/not-provided 各一例措辞与引用正确；异日可靠日期×类型不可靠 absent 合法；当日候选与异日 unknown 主引用隔离；两条异日通道 RowRef 隔离（协调员探针 C3：当日 certain 现金行不污染拆股档位）。
0156| - **语义矛盾组别归属**：双负值组各自引用本组行、note 点名两日期；真实零推导不生成矛盾；ORDINARY_ONLY 不生成 INCLUDES 专属矛盾；provenNegativeDates 主结论状态等价（读码证明 + 53 组对拍）。
0157| - **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r6 迁移 27 项全绿且逐字迁移、断言零改写；K-01 对齐可证性不退化；53 场景双跑序列化字节一致；性能门禁限额/min-of-3/manifest 行数未退化（首跑负载超限已空闲重跑通过并披露）。
0158| - **非缺陷观察（不计 H 项）**：Astra 建议复跑时保存实际性能 attempts 并补充大量行动组/删行的独立性能样本——属证明力增强建议，非本轮退化；协调员本轮 perf 重跑 attempts 已落盘 `evidence/review/perf_round7_rerun.txt` 与 T012-perf 记录。
0159| 
0160| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0161| 
````

