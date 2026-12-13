# P048 ActionAudit — T013 定向复审报告（Round 7）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `e8af072`（分支 `p048-r7`；fix-6 两 commit 已合并：`f3c272f`、`31d86e2`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 7（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 6 报告 `05_code_review/REVIEW_REPORT_R6.md`、修复报告 `05_code_review/FIX6_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round7.md` |
| 复审原始输出 | `evidence/review/astra_output_round7.txt`（422,927 字节，exit 0，单次调用成功，未被 cybersecurity-risk flag 拦截）、`05_code_review/astra_final_round7.md`（提取的最终答复） |
| 复现证据 | `evidence/review/repro-r7-astra.test.ts`（Astra 新发现 H-01–H-08 共 10 项：9 项缺陷断言全部复现失败、1 项对照通过）、`repro-r7-coordinator.test.ts`（协调员探针 6 项：3 项缺陷复现、3 项对照通过）、`vitest.repro-r7.config.ts`、`repro_r7_astra_run.txt`、`repro_r7_coordinator_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 42 files / 429 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 首跑 17 passed / 1 failed（250k perf min-of-3 8204ms、限 8000，attempts 22926/23784/8204，机器负载尖峰），机器空闲后重跑 perf 两项全过（50k min 1424ms/限 5000、250k min 5934ms/限 8000）；`node scripts/verify-privacy.mjs` exit 0（日志 `evidence/review/gates_round7.txt`、`e2e_round7.txt`、`perf_round7_rerun.txt`、`privacy_round7.txt`） |

**核实方法**：协调员逐条阅读了 Astra 7 条裁定与 8 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：H-01、H-02、H-03（拆股删行变体）、H-04（A/B 双变体）、H-05（含价格删行对照通过）、H-06、H-07、H-08 均经复现确认，无 REJECTED。协调员另以 6 项探针独立抽查同 finding 内证据互斥（联合区间完整组限定、单组异日行、ROC 限定、拆股当日现金行对照、完整联合对照、不完整组对照），3 项缺陷复现与 Astra 的 H-03 同根（协调员探针在 Astra 输出完成前独立构造），3 项对照通过。两路独立探针同根命中，交叉印证。协调员另独立核实 FIX6_REPORT §4「断言改写为零」：fix6 两 commit 仅新增 3 个测试文件（fix6-regressions + 两迁移文件），迁移文件与原证据文件逐字节一致，既有测试零改写；csv.ts 仅注释变更。Astra 在临时副本中运行了自构造探针（53 组场景）与完整基线（429/429），并以 git 比对独立核实断言零改写。Astra 注明工作树无独立规格文件，规格依据为 R6 报告与 `astra_final_round6.md` 保存的章节原文，未独立核对规格哈希（如实记录）。

**Codex 调用记录**：单次调用 exit 0，运行约 10 分钟，输出完整覆盖逐条裁定、同 finding 内证据互斥扫描与回归抽查，未被 flag 拦截，无额度失败。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 7 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（Astra H-01–H-08，协调员 3 项同根探针并入 H-03） | 0 | 6（H-01–H-06） | 1（H-07） | 1（H-08） |
| **合计（逐 ID 门禁计数）** | **0** | **6** | **1** | **1** |

7 条裁定汇总：FIXED 4（J-01、J-02、J-03、J-05）、PARTIALLY_FIXED 3（J-04、K-02、K-03）、NOT_FIXED 0。fix-6 的修复在 R6 原始触发上全部成立：现金六分子集逐子集措辞（J-01/J-05）经六子集多类同现抽查无反例；INTERVAL_JOINT 逐组未知呈现（J-02）经双未知组、可用+未知组、不可归属行抽查无反例；语义矛盾按组归属（J-03）经跨组、双负值、资本利得被删抽查组别与数值自述正确；拆股异日分流（J-04）三处长句措辞已排除当日候选。残余全部落在**证据约束的维度扩展面**：币种可比性未约束派生值与理论乘数（H-01）、已被否定的语义理论仍以有效乘数事件呈现（H-02）、本组金额完整性与区间完整性未分离（H-03）、异日 unknown 变体的 observed 标签与 `only` 范围过宽（H-04）、被删行动行被误述为统计样本不完整（H-05）、可靠 ROC 删行抹去现金/资本利得可证事实（H-06）。六条均为已复现的证据陈述与输入可证明事实不一致，结论方向均保守（INDETERMINATE/SUSPECTED 不误升），故 P1 而非 P0。另有 certain 分支可能现金句缺行身份（H-07，P2）与他日多记录单数句式（H-08，P3）。

**阻断发布的直接理由**（均为已复现的错误证据，非推测）：

1. 同一 finding 声明「Conflicting currencies (EUR, USD) prevent comparing amounts with prices」，同时断言 `derivedOrdinary=-1`「records contradict the declared semantics」并输出数值乘数 0.98/0.96（H-01）——跨币种裸数值相减证明了不可证明的矛盾。
2. 已证明与 INCLUDES 声明矛盾的组在 INTERVAL_JOINT 中呈现 `D=0, multiplier=1` 并称其乘数「multiplied together and compared once」，而主计算已 theoryBroken、从未执行该比较（H-02）。
3. 联合证据证明 03-10 组 `D=2` 完整，同 finding 的 missingEvidence 却称「any cash distribution amount for 2026-03-10 beyond the usable records is unknown」，且已确认被删行属于另一 ex-date（H-03）——同 finding 内证据直接互斥。
4. 异日 unknown 变体的 observed 仍断言「split record existence undetermined」，hypothesis 称异日集合为「the only dropped candidate rows」而同 finding 另列一条异日拆股记录（H-04）——J-04 原始 A1 输入上的直接残余。
5. 价格窗口十条日线完整、无价格删行时，被删行动行使证据断言「window medians were computed from incomplete input」（H-05）——中位数样本实际完整。
6. 唯一缺失金额是可靠 ROC 行时，missingEvidence 声称「dropped rows leave the cash and capital-gain totals unknown」，而现金 2 与资本利得 3 均完整、可证推导为 −1（H-06）。

按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R5 P0×0/P1×3 → R6 P0×0/P1×4 → R7 P0×0/P1×6（P1 计数上升源于本轮互斥扫描把审查面扩展到币种、语义有效性、统计样本三条此前未系统覆盖的约束维度；根因仍是同一条：证据陈述须继承主计算的全部约束维度，fix-6 只补齐了归属/日期/未知传播三维）。修复须另开全新会话（任务卡纪律），优先级见 §7。

## 3. 逐条裁定核实（7 条）

协调员核实结论与 Astra 一致（4 FIXED / 3 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R5/R6：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 H 项；同一证据证明精度契约仍有直接反例的判 PARTIALLY_FIXED。J 条按 R6 原始触发判定，K 条按契约全域判定（证据行号与回归用例名见 `astra_final_round7.md` §1，此处记协调员核实方式）。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| J-01 | FIXED | 读码六分子集与逐子集句式（distribution-audit.ts:436-453、583-637）；协调员探针 C2 对照部分（他日行「are not records for 2026-03-10」）通过；残余 H-03（完整组限定）与 H-07（certain 分支身份）属 K-03 全域扩展面，按口径另计 H 项 |
| J-02 | FIXED | 读码逐组完整性与 D=unknown 呈现（distribution-audit.ts:461-477、691-712）；R6 双变体仍绿；残余 H-01（币种维度乘数）、H-02（语义有效性维度）为独立约束维度，按口径另计 H 项 |
| J-03 | FIXED | 读码 provenNegativeDates 与本组生成（distribution-audit.ts:480-485、743-755）；跨组/双负值抽查组别正确；残余 H-01（跨币种相减）、H-06（ROC 完整性粒度）按口径另计 H 项 |
| J-04 | **PARTIALLY_FIXED** | 三处长句已排除当日候选（split-audit.ts:888-897、945-952、evidence.ts:127-132）；observed 仍断言存在性不可判定、hypothesis `only` 范围过宽（H-04），残余在原始 A1 输入上 |
| J-05 | FIXED | 读码 unknownType 句带行身份（distribution-audit.ts:620-627）；原始混合类型触发消除；certain 分支 attributionUnknown 句缺身份（H-07）为相邻子集的追溯精度问题，按口径另计 H 项（协调员注：J-05 期望曾提 possibleCash 限定，H-07 不构成错误归属、引用可经 DROPPED_ACTION 反查，故 P2 而非 J-05 残余 P1） |
| K-02 | **PARTIALLY_FIXED** | 六档典型路径全对（Astra §2.4）；异日 unknown 变体 observed/`only` 残余（H-04）、窗口不完整原因误述（H-05） |
| K-03 | **PARTIALLY_FIXED** | 缺失金额不再证明原始矛盾；币种（H-01）、语义有效性（H-02）、本组/区间完整性分离（H-03）、金额类别粒度（H-06）四维仍有全域反例 |

FIX6_REPORT §4「断言改写为零」复核（协调员 git diff 独立核实 + Astra git 比对，一致）：fix6-1 无测试文件变更；fix6-2 仅新增 fix6-regressions.test.ts（244 行）与两迁移文件（R100 逐字迁移）；既有 394 项断言零改写。声明属实。§5 四项偏离：① J-04 档位二分——部分接受（A2 absent 合法、A1 unknown 档位可接受，observed 残余 H-04）；② 三处混合措辞小修——部分接受（逐行限定有效，`only` 与 observed 残余 H-04）；③ theoryBroken 等价——接受（协调员读码证明：组不完整 ⇒ dropped.length>0 或某 action cashAmount 为 undefined ⇒ missingAmount 恒真，故 provenNegativeDates 改动逐输入状态等价；Astra 53 组前后对拍无差异）；④ e2e 噪声未入提交——接受。

## 4. 同 finding 内证据互斥扫描汇总

Astra 六组扫描（53 个 Worker 场景）+ 协调员 6 项探针，覆盖：INTERVAL_JOINT 数值与 amounts unknown 一致性、语义矛盾组别归属与数值自述、现金六分子集措辞与 DROPPED_ACTION 分组一致性、拆股存在性六档（含异日可靠日期×symbol 不可靠变体）、missingEvidence 与 supportingEvidence 互斥、结论状态与证据强度保守性。

**正确（扫描通过）**：六档典型措辞与引用（仅 absent 出现确定无记录陈述，dropped 引用被删行身份、unknown 明示不可判定、unavailable 注明拒绝码、not-provided 明示未提供）；异日可靠日期×类型不可靠入 absent + 异日披露、当日候选与异日 unknown 主引用隔离、两条异日通道 RowRef 隔离；双负值组各自生成矛盾且 note 点名两日期、真实零推导不生成矛盾、ORDINARY_ONLY 不生成 INCLUDES 专属矛盾；现金六子集多类同现时未知类型句逐行限定、他日 certain 行承认归属已证；全部降级只降不升，无证据只支持 INDETERMINATE 却误升 CONSISTENT/CONFIRMED 的实例；确定性序列化（53 场景双跑字节一致）；AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r6 迁移 27 项全绿且逐字迁移；K-01 对齐可证性不退化；性能门禁 R-25 加强面保留（本轮 e2e 首跑 250k 因负载尖峰 8204ms 超限，空闲重跑 5934ms 通过，attempts 全披露）。

**错误**：H-01（币种冲突仍证明负值矛盾与数值乘数）、H-02（被否定理论以有效乘数事件呈现）、H-03（完整组被描述为可能不完整，含拆股删行触发 hypothesis 限定）、H-04（异日 unknown 变体 observed 与 `only` 范围过宽）、H-05（行动行删行误述为中位数样本不完整）、H-06（可靠 ROC 删行抹去现金/资本利得可证事实）、H-07（certain 分支可能现金句缺行身份）、H-08（他日多记录单数句式）。错误全部落在证据约束的维度扩展面（币种可比性、语义有效性、本组/区间完整性分离、统计样本归属、金额类别粒度），主计算路径（理论乘数可计算性、结论降级方向）无错误。

## 5. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r7_astra_run.txt`（H-01–H-08）与 `repro_r7_coordinator_run.txt`（C1/C2/C5 同根 + 3 对照）。

### 5.1 H-01 币种冲突仍生成确定性负值矛盾和理论乘数（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:480-498`（provenNegativeDates 无币种约束）、`distribution-audit.ts:691-701`（INTERVAL_JOINT 乘数无币种约束）、`distribution-audit.ts:743-755`（矛盾证据）
- **问题**：currencyConflict 只约束 computable 与 theoryBroken，未约束 provenNegativeDates、派生普通金额与联合乘数。USD 现金 2 与 EUR 资本利得 3 被直接相减证明 derivedOrdinary=−1 并断言记录与声明矛盾，联合项输出 0.98/0.96 数值乘数；同 finding 的 missingEvidence 同时声明币种冲突阻止金额与价格比较。跨币种裸数值相减与无共同计价基础的乘数均超出输入可证明事实。结论 INDETERMINATE 方向正确，故 P1。
- **触发**：INCLUDES_CAPITAL_GAINS，`X,2026-03-10,cash_dividend,2,,,USD` + `X,2026-03-10,capital_gain_distribution,3,,,EUR` + `X,2026-03-11,cash_dividend,4,,,USD`（联合区间）。
- **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 契约）：币种不可比时不得相减证明负值、不得输出确定乘数；保留原始分类金额与币种，派生值标不可计算。
- **复现**：`repro-r7-astra.test.ts` H-01。
- **修复方向**：分别判定同组金额可否相减（同币种）、组金额可否与价格比较；provenNegativeDates 与 INTERVAL_JOINT 增加币种可比性条件。

### 5.2 H-02 已被否定的 INCLUDES 理论仍在联合项中作为有效零乘数事件呈现（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:154-163`（kindAmount）、`distribution-audit.ts:691-711`（INTERVAL_JOINT 仅检查 amountsComplete）
- **问题**：INTERVAL_JOINT 只检查金额完整性，不检查语义有效性。已证明与 INCLUDES 声明矛盾的组（theoryBroken=true，主计算未执行理论比较）仍呈现 `D=0, multiplier=1`，解释称其乘数「multiplied together and compared once with the single observed multiplier」——把已被否定的理论呈现为正常参与比较的事件。金额完整与声明允许理论计算是两个不同条件，辅助证据未继承后者。
- **触发**：INCLUDES_CAPITAL_GAINS，`X,2026-03-10,cash_dividend,2,,` + `X,2026-03-11,capital_gain_distribution,3,,`（联合区间，03-11 推导 −3）。
- **期望**（§6.3、§6.5、§7.4、K-03 契约）：矛盾组可呈现原始数值与负值推导，理论乘数标不可计算；真实零组仍保留 D=0。
- **复现**：`repro-r7-astra.test.ts` H-02。
- **修复方向**：INTERVAL_JOINT 增加语义有效性条件（provenNegative 组乘数不可计算），联合解释同步改述。

### 5.3 H-03 异日或确定拆股删行被描述为可能追加本组现金金额（Astra，协调员独立同根命中）

- **严重度**：P1｜**状态**：CONFIRMED（三变体复现：联合完整组、单组异日行、拆股删行；协调员探针 C1/C2/C5 独立同根）
- **位置**：`src/core/distribution-audit.ts:649-667`（ACTION_RECORD 限定以区间级 dropped.length 触发）、`distribution-audit.ts:736-737`（RETURN_OF_CAPITAL 限定）、`distribution-audit.ts:869-876`（missingEvidence 本组金额未知句）、`src/core/evidence.ts:278-283`（hypothesis 限定以 droppedActionRefs 触发，含拆股删行）
- **问题**：usable-only 限定与「本组追加金额未知」句以整个区间的删行存在为触发，未按本组完整性（droppedAmountsUnknown）收窄。场景 A 中 INTERVAL_JOINT 证明 03-10 组 D=2 完整、被删行已确认属于另一 ex-date，missingEvidence 却称 03-10 追加金额未知——同 finding 内直接互斥。场景 B 中唯一删行是可靠拆股行，hypothesis 仍称「dropped rows may add unknown amounts」——可靠拆股类型已排除现金身份。结论 INDETERMINATE 方向正确，故 P1。
- **触发 A**：`X,2026-03-10,cash_dividend,2,,` + `X,2026-03-11,cash_dividend,bad,,`（联合区间）；**触发 B**：`X,2026-03-10,cash_dividend,2,,` + `X,2026-03-10,stock_split,,-2,1`。
- **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 契约）：本组金额完整性、区间其他事件完整性、拆股因子未知分别陈述；仅对可能追加本组对应金额的删行使用 usable-only 限定。
- **复现**：`repro-r7-astra.test.ts` H-03（场景 B）；协调员 `repro-r7-coordinator.test.ts` C1/C2/C5（场景 A 联合/单组/ROC 变体）。
- **修复方向**：限定触发改用本组 droppedAmountsUnknown；evidence.ts hypothesis 限定区分现金删行与拆股删行；missingEvidence 本组金额未知句仅在本组不完整时生成，区间级未知另行陈述。

### 5.4 H-04 拆股异日 unknown 变体仍存在存在性误述及范围过宽（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（双变体复现）
- **位置**：`src/core/split-audit.ts:883-897`（RECORD_EXISTENCE_UNKNOWN observed 无变体区分）、`split-audit.ts:859-865`（falls in the judged window 与 S:1015 may fall 不一致）、`src/core/evidence.ts:127-132`（hypothesis `only` 范围）
- **问题**：异日 unknown 变体的 explanation/hypothesis/missingEvidence 三处长句已正确排除当日候选，但同一证据的 observed 仍为无条件「split record existence undetermined」——可靠日期已确定事件日无候选，不可判定的仅是异日行 symbol 归属。场景 B 中 hypothesis 称「the only dropped candidate rows are reliably dated 2026-03-06」，同 finding 的 OFF_DATE_DROPPED_SPLIT 却另列 03-09 拆股记录——`only` 覆盖集合与实际候选集合不符。结论 SUSPECTED 上限正确，故 P1。
- **触发 A**：`,2026-03-09,stock_split,,-2,1`（R6 原始 A1）；**触发 B**：`X,2026-03-09,stock_split,,-2,1` + `,2026-03-06,stock_split,,-2,1`。
- **期望**（§6.2、§6.5、§7.4、K-02/L-01 契约）：unknownOffDateOnly 提供独立 observed 文本（事件日已排除、仅异日 symbol 归属未知）；`only` 仅在确实覆盖全部所称候选集合时使用；窗口归属措辞区分日历日期落入范围与 symbol 归属。
- **复现**：`repro-r7-astra.test.ts` H-04 A/B。
- **修复方向**：observed 按 unknownOffDateOnly 分支改述；hypothesis 集合限定为「off-date rows with unresolved attribution」；S:862 与 S:1015 窗口措辞统一确定性口径。

### 5.5 H-05 被删行动行被误述为导致价格及成交量中位数输入不完整（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现 + 价格删行对照通过）
- **位置**：`src/core/split-audit.ts:394-402`（有记录检查 SPLIT.DROPPED_ROWS）、`split-audit.ts:1009-1016`（假设检查同类句）
- **问题**：SPLIT.DROPPED_ROWS 解释以全部被删行（价格行 + 行动行）为触发断言「the window medians were computed from incomplete input」，但中位数仅由价格窗口 pre/post 计算。价格十条日线完整、无价格删行、仅一条行动行被删时，该断言为假；symbol 不可靠行仅能证明 may fall 时仍确定推断样本不完整。行动记录缺失可使事件解释受限，但不能证明统计样本缺失。对照（价格行被删）该句成立，证明缺陷在触发范围而非句式本身。
- **触发**：完整价格窗口 + `X,2026-03-10,stock_split,,-2,1`。
- **期望**（§6.2、§6.5、§7.4）：按 entry.role 与覆盖确定性分别陈述——行动行只说明事件输入受限，价格删行再描述统计样本影响。
- **复现**：`repro-r7-astra.test.ts` H-05 + 对照。
- **修复方向**：SPLIT.DROPPED_ROWS 按角色拆分解释；中位数句仅在价格删行影响窗口时生成。

### 5.6 H-06 可靠 ROC 删行使现金与资本利得可证事实被错误宣称未知（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:430-439`（isReliableCash 含全部现金类）、`distribution-audit.ts:465-473`（组完整性统一粒度）、`distribution-audit.ts:916-922`（一致性不可验证句）
- **问题**：组金额完整性以「任一现金类删行」为破坏条件，未按金额类别（现金股息/资本利得/ROC）分别建模。可靠 ROC 行被删时，missingEvidence 声称「dropped rows leave the cash and capital-gain totals unknown」，而现金 2 与资本利得 3 均完整、推导 −1 可证——既虚构了两类总额未知，又抑制了本可证明的语义矛盾证据。逐字段可靠性契约下，可靠类型已证明缺失的仅是 ROC 金额。结论 INDETERMINATE 方向正确，故 P1。
- **触发**：INCLUDES_CAPITAL_GAINS，`X,2026-03-10,cash_dividend,2,,` + `X,2026-03-10,capital_gain_distribution,3,,` + `X,2026-03-10,return_of_capital,-1,,`。
- **期望**（§6.3、§6.5、§7.4、逐字段可靠性契约）：整体完整性、现金股息完整性、资本利得完整性、ROC 完整性分别建模；整体状态保持保守，可证事实保留。
- **复现**：`repro-r7-astra.test.ts` H-06。
- **修复方向**：provenNegativeDates 改用现金+资本利得类别完整性；一致性不可验证句按类别点名未知总额。

### 5.7 H-07 certain 分支的可能现金句缺少逐子集身份（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:583-591`（certain 分支未调用 droppedIdentities）
- **问题**：certain 分支的 attributionUnknownCash 句「Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10」不带行身份，相邻的未知类型句却明确列出身份；非 certain 分支已调用 droppedIdentities。完整 rowRefs 与 DROPPED_ACTION 可反向核实，未发生错误类型归属，故 P2。
- **触发**：`X,2026-03-10,cash_dividend,-1,,` + `X,2026-03-10,mistyped,2,,` + `X,2026-03-xx,cash_dividend,-1,,` + `X,2026-03-xx,mistyped,2,,`。
- **期望**（§6.3、§7.4、L-02 契约）：两分支统一使用子集身份。
- **复现**：`repro-r7-astra.test.ts` H-07。
- **修复方向**：certain 分支句式补 `(${droppedIdentities(attributionUnknownCash)})`。

### 5.8 H-08 同一他日多条记录使用单数句式（Astra）

- **严重度**：P3｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:593-618`、`:629-637`
- **问题**：他日两条现金删行时句式为「A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven…」，单数主语与两条记录不匹配。引用完整、无计数截断，故 P3。
- **触发**：`X,2026-03-10,cash_dividend,-1,,` + 两条 `X,2026-03-11,cash_dividend,-1,,`。
- **期望**（§7.4）：记录数量与引用表达一致。
- **复现**：`repro-r7-astra.test.ts` H-08。
- **修复方向**：按 rows.length 选择单复数或统一 record(s) 句式。

## 6. 已查无发现项（避免误报）

以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round7.md` §2、§5 与协调员探针对照组）：

- **fix-6 原始触发面**：J-01 他日 certain 误归属、J-02 双未知伪零、J-03 正值组误挂负值证据与缺金额证明矛盾、J-05 未知类型整体覆盖——原始触发全部消除。
- **存在性六档典型路径**：usable/dropped/unavailable/absent/unknown/not-provided 各一例措辞与引用正确；异日可靠日期×类型不可靠 absent 合法；当日候选与异日 unknown 主引用隔离；两条异日通道 RowRef 隔离（协调员探针 C3：当日 certain 现金行不污染拆股档位）。
- **语义矛盾组别归属**：双负值组各自引用本组行、note 点名两日期；真实零推导不生成矛盾；ORDINARY_ONLY 不生成 INCLUDES 专属矛盾；provenNegativeDates 主结论状态等价（读码证明 + 53 组对拍）。
- **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r6 迁移 27 项全绿且逐字迁移、断言零改写；K-01 对齐可证性不退化；53 场景双跑序列化字节一致；性能门禁限额/min-of-3/manifest 行数未退化（首跑负载超限已空闲重跑通过并披露）。
- **非缺陷观察（不计 H 项）**：Astra 建议复跑时保存实际性能 attempts 并补充大量行动组/删行的独立性能样本——属证明力增强建议，非本轮退化；协调员本轮 perf 重跑 attempts 已落盘 `evidence/review/perf_round7_rerun.txt` 与 T012-perf 记录。

## 7. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **分配公式可证性维度补齐（H-01、H-02、H-06，P1）**：把本组金额完整性、相减同币种可比性、金额与价格可比性、语义有效性、金额类别完整性分别传递给公式生成与证据生成；provenNegativeDates 增加币种条件并改用现金+资本利得类别完整性；INTERVAL_JOINT 增加币种与语义有效性条件。补联合/单日币种冲突、双负值、可靠 ROC 被删交叉回归。
2. **删行影响范围与存在性收窄（H-03、H-04、H-05，P1）**：本组金额、联合区间、拆股因子、价格统计样本、异日 symbol 归属分别表达；usable-only 限定改用本组完整性触发；unknownOffDateOnly 独立 observed 与集合限定；SPLIT.DROPPED_ROWS 按角色拆分。回归须同时断言 observed、explanation、hypothesis、missingEvidence 四个输出字段。
3. **追溯性及呈现（H-07、H-08，P2/P3）**：certain 分支补子集身份；他日句式按行数单复数。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r7-astra.test.ts` + `repro-r7-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 8，P0/P1=0 方可进 T014。

## 8. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round7.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round7.txt` | 复审完整输出原文（422,927 字节，exit 0） |
| `05_code_review/astra_final_round7.md` | 复审最终答复提取件（逐条裁定、互斥扫描、H-01–H-08、总评） |
| `evidence/review/repro-r7-astra.test.ts` | Astra 新发现复现（H-01、H-02、H-03 拆股变体、H-04 A/B、H-05+对照、H-06、H-07、H-08） |
| `evidence/review/repro-r7-coordinator.test.ts` | 协调员探针（C1/C2/C5 同根缺陷 + C3/C4/C6 对照） |
| `evidence/review/vitest.repro-r7.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r7.config.ts`） |
| `evidence/review/repro_r7_astra_run.txt` | Astra 复现运行日志（9 缺陷断言失败、1 对照通过；含协调员文件同跑记录） |
| `evidence/review/repro_r7_coordinator_run.txt` | 协调员探针运行日志（3 缺陷断言失败、3 对照通过） |
| `evidence/review/gates_round7.txt`、`e2e_round7.txt`、`perf_round7_rerun.txt`、`privacy_round7.txt` | 基线门禁日志（typecheck/test 429/build/verify:fixtures、e2e 首跑 17/18 含 perf 负载超限、perf 空闲重跑通过、verify-privacy） |

未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R6 报告与历史章节引用）；Astra 未重跑浏览器性能测试（核查门禁源码与历史测量记录），协调员本轮 e2e 首跑 250k perf 因负载尖峰超限（min 8204ms）、空闲重跑通过（min 5934ms，50k min 1424ms），min-of-3 口径不变；loadSeq 真实浏览器时序本轮未重测（e2e flow 11 绿）；Astra 首轮全量测试因其执行环境限制出现 oracle 子进程 EPERM，解除限制后重跑 429/429（协调员本机复跑同为 429/429）。
