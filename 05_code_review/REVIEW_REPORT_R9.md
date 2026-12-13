# P048 ActionAudit — T013 定向复审报告（Round 9）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `cfb8296`（分支 `p048-r9`；fix-8 两 commit 已合并：`27794e4`、`c71886c`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——**额度中断**：单次调用运行约 4 分钟、消耗 105,324 tokens 后以 `Your workspace is out of credits` 终止（exit 1），未产出最终答复；Astra 已完成的工作（57 场景观察探针、聚焦测试 51 项、迁移逐字核实、两个边界线索）由协调员抢救并逐项核实，逐条裁定与新发现由协调员读码 + 本地行为测试完成（见下「核实方法」）。未被 cybersecurity-risk flag 拦截 |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 9（驱动复审、抢救 Astra 部分产出、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 8 报告 `05_code_review/REVIEW_REPORT_R8.md`、修复报告 `05_code_review/FIX8_REPORT.md`、`docs/DATA_DICTIONARY.md`「Currency basis contract (fix-8)」节、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round9.md` |
| 复审原始输出 | `evidence/review/astra_output_round9.txt`（305,498 字节，exit 1，额度耗尽终止；含 Astra 全部中间命令与两条进度陈述，无最终答复）、`evidence/review/astra_probe_round9.test.ts`（Astra 57 场景观察探针源码，协调员从其临时副本抢救）、`evidence/review/astra_probe_summary_round9.md`（协调员对 Astra 探针结果 r9.json 的机械提取） |
| 复现证据 | `evidence/review/repro-r9-coordinator.test.ts`（协调员 14 项：8 项缺陷断言全部复现失败——F-01、F-01b、F-02、F-02b、F-03、F-04、F-05、F-06；6 项对照 C1–C6 全部通过）、`vitest.repro-r9.config.ts`、`repro_r9_coordinator_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 48 files / 513 tests（首跑 512 过 + 1 项 validate 250k 超时失败——与 Codex 并发负载同现、Astra 沙箱同测亦失败；机器空闲后单跑该文件 14/14 通过，净 513/513）；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（首跑全过，perf 两项在限内）（日志 `evidence/review/gates_round9.txt`、`e2e_round9.txt`） |

**核实方法**：Astra 在临时副本中完成了 57 组观察场景（分配侧 52 组核心层场景 + 拆股侧 equal/partial/conflict/blank 四情形 × recorded/hypothesis/Worker/no-record 四通道 + 合并跳变 1 组）、聚焦测试（repro-r8 迁移 + fix8 回归 51 项全过、两迁移文件与 R8 证据逐字节一致），并在终止前留下了两个边界线索（合并跳变中间价格行币种；日期可靠、symbol 不可靠删行对区间解释金额的影响）。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：F-01（未声明与 USD 双变体）、F-02（ROC 与 unknown 双变体）、F-03、F-04、F-05、F-06 均经复现确认，无 REJECTED；Astra 的 merged 探针本身即 F-01 的独立复现（中间行未声明币种、结论 SUSPECTED_ANOMALY + SPLIT_LIKE_JUMP_NO_RECORD）。Astra 线索二（symbol 不可靠删行）经协调员读码与对照 C3 确认行为正确（本日金额保留、区间乘数 withheld、措辞分开引用）。协调员另以 6 项对照探针抽查价格未声明、内部可比组、作用域保留、确定性序列化、可靠现金删行不误触发剥离未知、ROC 缺金额依赖对照，全部通过。协调员独立核实 FIX8_REPORT §4「断言改写 1 处」：git diff 显示仅 `repro-r4-coordinator.test.ts:177` 一处 `fall`→`falls`（含注释行），强度不变；§3 迁移逐字性与 Astra 的 cmp 核对一致；csv 解析器（`src/io/csv.ts`）在 fix-8 两 commit 中未动。Astra 未独立核对规格哈希（工作树无规格原文，口径同 R8，如实记录）。

**Codex 调用记录**：单次调用 exit 1（额度耗尽，非 flag 拦截）。额度恢复后建议以同一提示词补跑 Astra 完整复审作为形式复核；本报告的裁定与发现均已由协调员以代码证据 + 复现独立成立，不依赖 Astra 最终答复。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 8 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（协调员 F-01–F-06，其中 F-01 源于 Astra 边界线索并经其 merged 探针独立复现） | 0 | 1（F-01） | 2（F-02、F-04） | 3（F-03、F-05、F-06） |
| **合计（逐 ID 门禁计数）** | **0** | **1** | **2** | **3** |

8 条裁定汇总：FIXED 7（G-01–G-07）、PARTIALLY_FIXED 1（K-03）、NOT_FIXED 0。fix-8 的修复在 R8 原始触发上全部成立：部分未声明三方向（负值矛盾/CONSISTENT/CONFIRMED）全部转 INDETERMINATE 且点名未声明行；四类别混币呈现分币种明细、无跨组合计；内部可比组（EUR<EUR vs USD 价格）负值矛盾可证而价格比较单独门禁；缺金额呈现 unknown / unknown (usable subtotal X) 且 ordinary 不可算逐行点名；distributionAmount 按分量依赖门禁（ROC-only 不完整保留 TOTAL 金额、乘数 withheld）；类型不可靠行传播至剥离公式且可靠现金行/可靠异日行不误触发；FIX7_REPORT 口径已更正；分配侧与拆股侧删行模板单复数成句。残余集中在 fix-8 自身扩展面的边缘：合并拆股假设的中间价格行未进入币种门禁（F-01，P1——单日比值证据跨越未证实计价基础）；ROC/unknown 类别币种未声明过度作废 TOTAL 金额，与 G-04 依赖原则不一致（F-02，P2，保守方向）；全部未声明共同基础假设只在数据字典披露、报告层无披露（F-04，P2）；零金额参与者币种不变性未建模（F-03，P3，核心 API 可达）；session 侧单数模板残余（F-05，P3，FIX8 §5 偏离④的裁量结论）；币种未证时假设 missingEvidence 预设「suspected split」措辞（F-06，P3）。

**阻断发布的直接理由**（已复现的证据过强，非推测）：合并跳变窗口中，中间价格行（第一跳的 post 行）币种未声明或为 USD、其余窗口行 EUR 时，`priceCurrencyBasisProven` 仍为 true，结论 SUSPECTED_ANOMALY 且发 SPLIT_LIKE_JUMP_NO_RECORD，supportingEvidence 呈现两条跨越未证实计价基础的 SINGLE_DAY_RATIO（F-01）——fix-8 拆股窗口币种门禁只覆盖 pre/post 中位数行集，未覆盖参与单日比值与 combinedJump 判定的中间行。结论方向有干净中位数比值支撑（非错误结论方向，故非 P0），但证据陈述超出输入可证明事实，按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R8 P0×1 → R9 P0=0、P1×1；残余已收敛为单一门禁覆盖面缺口（合并窗口中间行）与保守方向偏差/措辞类问题。修复须另开全新会话（任务卡纪律），优先级见 §7。

## 3. 逐条裁定核实（8 条）

协调员核实结论：7 FIXED / 1 PARTIALLY_FIXED / 0 NOT_FIXED。裁定口径沿用 R5–R8：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 F 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。G 条按 R8 原始触发判定，K-03 按契约全域判定（证据行号与回归用例名见下表，Astra 探针场景名见 `astra_probe_summary_round9.md`）。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| G-01 | FIXED | 读码 currencyBasis 与双门禁（distribution-audit.ts:153-162、496、524、644-645）；Astra 探针 c2u g3 / c2 g1u / blank c2 g1 / USD c2 g3 等三方向全 INDETERMINATE 且点名；协调员对照 C1（价格未声明：相减保留、比较门禁、价格行点名）、C2（EUR<EUR vs USD：矛盾可证、乘数 withheld）通过。残余 F-02（过度门禁，保守方向）、F-04（全未声明披露）为独立呈现/依赖面，按口径另计 F 项 |
| G-02 | FIXED | 读码 presentCategory 与 currencyBreakdown（distribution-audit.ts:168-176、565-578）；Astra 探针 c2s c3 g1（EUR 3 + USD 2）、r2s r3、g2s g3、c2s c3 c1u（EUR 3 + USD 2 + undeclared 1）四类别明细全对、无跨组合计；协调员 C4 序列化对照含明细字符串通过 |
| G-03 | FIXED | 读码 presentCategory unknown 分支与 ordinaryComputable 缺金额门（distribution-audit.ts:527-536、565-588）；Astra 探针 c? g3 / c4 c? / c4 c2s c?（unknown (usable subtotal EUR 4 + USD 2)）/ c2 r3 r? 全对；Worker 路径零代入不可达（validate.ts:133-136 删行） |
| G-04 | FIXED | 读码 computableKinds 依赖门禁（distribution-audit.ts:646-666）与 buildInterpretations（211-232）；Astra 探针 c2 r?（ROC 缺金额保留 TOTAL 金额）、c2 u?（仅 UNKNOWN_COUNTED withheld）、ord c2 g?（ORDINARY_ONLY 保留）全对；协调员 C6 对照通过。残余 F-02（币种维度未按依赖门禁）方向相反（过度 withheld），按口径另计 F 项 |
| G-05 | FIXED | 读码 splitFactorUnknown 与 possibleSplits 作用域（distribution-audit.ts:639-640、842-855、1239-1244、1303-1316）；Astra 探针 type/cash/roc/unknown/off/date/symbol/other/otherCash 八场景全对（type→剥离 unknown；cash→1.96 照常；off→异日不触发且 03-10 CONFIRMED 成立；other→本日金额保留、区间乘数 withheld）；协调员 C3/C5 对照通过 |
| G-06 | FIXED | FIX7_REPORT.md:20 已更正为 ordinary=0、TOTAL D=现金（非零），:44 更正注引 R8 §5.6；程序行为未动，fix8 回归含 ordinary=0 与 TOTAL D=2 对照 |
| G-07 | FIXED | 读码 intervalCoverageText 按集合单复数（distribution-audit.ts:395-410）与拆股侧 droppedWindowEvidence；R8 G-07 原始触发（单数删行 falls/was）已消除；session 侧同族残余（FIX8 §5 偏离④）按口径另计 F-05（P3） |
| K-03 | **PARTIALLY_FIXED** | 原始公式可证性触发全对；合并窗口中间行币种门禁缺口（F-01）、币种维度依赖门禁不一致（F-02）仍为契约全域反例 |

FIX8_REPORT §4「断言改写 1 处」复核（协调员 git diff 独立核实 + Astra cmp 核对，一致）：仅 `repro-r4-coordinator.test.ts:177` `fall`→`falls`（单数集合覆盖动词，断言意图与强度不变，仍同时断言不含 may-fall 句）；两迁移文件与 R8 证据逐字节一致。§5 六项偏离：① 全部未声明共同基础假设——契约口径接受（数据字典明示、四情形建模、AA fixture 与 R8 探针 C1/C4/C8 对照锁定），报告层披露缺口另计 F-04（P2）；② 拆股窗口币种门禁同族扩展——方向接受，覆盖面缺口（合并中间行）另计 F-01（P1）；③ G-03 删行保留 usable-only、缺金额改 unknown——接受（Astra 探针 both 场景：两重未知分别点名、无互斥）；④ session 模板未改——裁量结论：P3，计 F-05，不阻断冻结但应在 fix-9 一并修复；⑤ e2e 噪声隔离——接受（协调员本轮 e2e 后已恢复截图与日志为父提交版本）；⑥ Codex 沙箱 oracle EPERM——接受（Astra 本轮沙箱全量测试同现 oracle 子进程失败类，协调员本机 513/513）。

## 4. 计价基础四情形矩阵与分量完整性汇总

Astra 57 组观察场景 + 协调员 14 项复现/对照，覆盖四情形 × 七呈现面与分量完整性六组。

**正确（矩阵通过）**：全部未声明下确定性公式成立（CONSISTENT/CONFIRMED/负值矛盾三方向与数据字典假设自洽，披露缺口见 F-04）；部分未声明下三方向全 INDETERMINATE、missingEvidence 点名金额行与价格行、内部可比组 D 保留而乘数 withheld、INTERVAL_JOINT 逐组 D/multiplier 分开呈现；全部已声明同币种下矛盾/CONSISTENT/CONFIRMED/单一总额/窗口比值照常（门禁未过度抑制）；已声明冲突下四类别分币种明细（含 undeclared 组）、ordinary 三档点名、Conflicting currencies 与未声明点名并存；拆股窗口 partial/conflict 下 recorded 与 hypothesis 双通道 INDETERMINATE + CURRENCY_BASIS_UNPROVEN 点名，Worker 冲突行经 CURRENCY_CONFLICT 删行后降级 INDETERMINATE 且披露输入不完整；缺金额 unknown 呈现与 usable subtotal 分币种明细、ordinary 首档点名；distributionAmount 依赖门禁（ROC 缺金额/删行保留 TOTAL、unknown 缺金额仅 UNKNOWN_COUNTED withheld、ORDINARY_ONLY 资本利得缺金额仅依赖者 withheld）；类型不可靠行八场景作用域（触发/可靠现金不触发/可靠异日不触发/日期不可靠按可能/symbol 不可靠分开引用）；同 finding 互斥扫描无新互斥（矛盾可证与价格门禁并存、类别 unknown 与 ordinary 点名一致、剥离 unknown 与 mDistribution 缺省一致）；结论保守性全程只降不升；AA-01..AA-08 精确集合一致、错误 CONFIRMED 为 0；repro-r8 迁移 18 项仍绿且逐字迁移；K-01 对齐路径未动（csv.ts 零 diff）；确定性序列化双跑字节一致（Astra 每场景 report() 双跑断言 + 协调员 C4）；性能门禁限额/min-of-3/manifest 行数断言未退化（e2e 首跑 18/18）。

**错误**：F-01（合并窗口中间行漏门禁）、F-02（ROC/unknown 币种未声明过度作废 TOTAL 金额）、F-03（零金额参与者）、F-04（全未声明报告层无披露）、F-05（session 单数模板）、F-06（未证时 suspected split 预设措辞）。错误集中在门禁覆盖面（中间行）与依赖作用域（币种维度）两面；fix-8 已补齐的部分未声明门禁、分币种呈现、缺金额呈现、依赖门禁（完整性维度）、剥离传播五面无错误。

## 5. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r9_coordinator_run.txt`（F-01–F-06 缺陷断言失败、C1–C6 对照通过）。

### 5.1 F-01 合并拆股假设的中间价格行未进入币种门禁（Astra 线索，协调员复现）

- **严重度**：P1｜**状态**：CONFIRMED（未声明与 USD 双变体复现；Astra merged 探针独立同现）
- **位置**：`src/core/split-audit.ts:708-720`（anchorWindows：pre=rows[preStart:firstIndex]、post=rows[lastIndex:postEnd]，中间行 rows[firstIndex:lastIndex] 不在任一集）、`split-audit.ts:808-812`（币种门禁只查 [...pre, ...post]）、`split-audit.ts:862-874`（SINGLE_DAY_RATIO 证据使用 rows[anchor.index-1] 与 rows[anchor.index]，含中间行）、`split-audit.ts:828-838`（combinedJump 参与假设存在判定）
- **问题**：合并跳变（相邻锚点合并，C-01）时，中间价格行（第一跳的 post 行至最后一跳的 pre 行）参与单日比值与 combinedJump 计算，却不在币种门禁的行集内。中间行币种未声明或为 USD、其余窗口行 EUR 时，priceCurrencyBasisProven 仍为 true：结论 SUSPECTED_ANOMALY 并发 SPLIT_LIKE_JUMP_NO_RECORD，supportingEvidence 呈现两条跨越未证实计价基础的单日比值并称 adjacent split-like jumps。干净中位数比值（pre/post 行集）本身支撑 SUSPECTED 方向，故非 P0；但单日比值证据与假设存在判定（combinedJump 接近度）使用了未证实计价基础的行，证据陈述超出输入可证明事实，且与 fix-8「窗口币种基础未证时比值不呈现」的自述不一致，故 P1。单锚点假设与 recorded 路径无此缺口（锚点行分属 pre/post，已被门禁覆盖）。
- **触发**：Worker 路径价格行 closes [100,100,100,50,25,25,25]（2026-03-07..13，量 100/close），第 4 行（close 50，2026-03-10）币种空白（或 USD），其余 EUR，无行动记录。
- **期望**（§6.2、§6.5、§7.4、计价基础契约）：币种门禁行集须覆盖全部参与比值计算的价格行（含合并窗口中间行）；基础未证时单日比值不呈现、假设结论 INDETERMINATE、不发 split-like-jump code，与单锚点口径一致。
- **复现**：`repro-r9-coordinator.test.ts` F-01、F-01b；Astra `astra_probe_round9.test.ts` merged 场景（结果见 `astra_probe_summary_round9.md`）。
- **修复方向**：unprovenWindowCurrencyEvidence 的行集改为 pre + 中间行 + post（rows[firstIndex:lastIndex] 并入），或等价地把中间行纳入 anchorWindows 的门禁集（中位数行集不变）；补中间行未声明/USD/冲突三变体回归，并断言 SINGLE_DAY_RATIO 证据与 code 同步门禁。

### 5.2 F-02 ROC/unknown 类别币种未声明过度作废 TOTAL 金额（协调员）

- **严重度**：P2｜**状态**：CONFIRMED（ROC 与 unknown 双变体复现）
- **位置**：`src/core/distribution-audit.ts:496`（priceComparisonProven 的 universe 含全部金额行）、`distribution-audit.ts:646-666`（computableKinds 以 priceComparisonProven 为总 precondition）、`docs/DATA_DICTIONARY.md:146-162`（universe 定义含全部可用分配行）
- **问题**：现金 EUR 2 + ROC 3（币种未声明）+ EUR 价格时，TOTAL 的 distributionAmount 被 withheld（undefined），结论 INDETERMINATE 且 missingEvidence 称金额与价格的共同基础不可证。但 ROC 不是 TOTAL 的分量：同一场景下 ROC 金额缺失（c2 r?）时 TOTAL 金额保留（2）、仅乘数 withheld——完整性维度按依赖门禁、币种维度却按全域门禁，两维度口径不一致。unknown 类别同理（TOTAL 不依赖 unknown 分量，UNKNOWN_COUNTED 才依赖）。结论方向保守正确，故 P2。乘数的全局 theoryBroken 门是 fix-2 以来的既定保守口径，不在本项范围；本项只涉 distributionAmount 的依赖作用域。
- **触发**：核心层现金 EUR 2 + return_of_capital 3（币种未声明）+ EUR 价格（adj 98→100）；unknown 变体同构。
- **期望**（§6.3、§7.4、G-04 依赖原则）：distributionAmount 按每种解释真实依赖的分量（含其币种基础）门禁——ROC/unknown 币种未声明只作废依赖它们的解释金额（UNKNOWN_COUNTED）与 ROC 自身呈现（undeclared 3 已正确），不作废 TOTAL/ORDINARY_ONLY/DOUBLE_COUNT 金额；数据字典 universe 定义同步收窄为「参与该比较的金额行」或分比较陈述。
- **复现**：`repro-r9-coordinator.test.ts` F-02、F-02b（对照 C6：ROC 缺金额保留 TOTAL 金额）。
- **修复方向**：computableKinds 的币种 precondition 改为逐解释依赖行集的 currencyBasis（与完整性依赖同集），priceComparisonProven 保留给乘数与结论门禁；补 ROC/unknown 未声明与冲突两变体回归。

### 5.3 F-03 零金额参与者被当作计价基础参与者（协调员）

- **严重度**：P3｜**状态**：CONFIRMED（核心 API 复现；Worker 路径经 validate.ts:133-136 以 INVALID_CASH_AMOUNT 删行不可达）
- **位置**：`src/core/distribution-audit.ts:493-496`（clusterAmountRows 含零金额行）、`distribution-audit.ts:153-162`（currencyBasis 不区分零金额）
- **问题**：现金 EUR 2 + 资本利得 0（币种未声明）时 ordinary 不可算、点名该行。零金额在任何币种下均为零，相减 2−0=2 的可证性不依赖该行币种。核心 API 契约下 ordinaryAmount 与类别呈现（undeclared 0）可保留，但 ordinaryComputable 应为 true。影响限核心 API 直接消费方且方向保守，故 P3。
- **期望**（§6.3、计价基础契约）：零金额行不构成计价基础参与者（与缺席类别中性零同理）；数据字典参与者定义补零金额例外。
- **复现**：`repro-r9-coordinator.test.ts` F-03。
- **修复方向**：currencyBasis 参与者过滤 cashAmount 为零的行（呈现层保留 undeclared 0 明细）；补零金额三类别回归。

### 5.4 F-04 全部未声明共同基础假设未在报告层披露（协调员）

- **严重度**：P2｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/audit.ts:87-97`（staticLimitations 无币种假设条目）、`src/core/distribution-audit.ts:1143-1145`（missingEvidence 兜底「The distribution inputs and semantics declarations are complete.」）、`src/core/split-audit.ts:494`（「The window and basis declarations are complete.」）；对照 `docs/DATA_DICTIONARY.md:152`（假设仅在此明示）
- **问题**：全部未声明时结论可为 CONSISTENT/CONFIRMED（分配侧）与 CONSISTENT（拆股侧），报告的 limitations 与 finding missingEvidence 均不提共同未声明基础假设，反而称输入完整。假设本身是 R8 §5.1 四情形契约的既定口径（数据字典已明示、AA fixture 依赖），结论方向按契约成立，故非 P0/P1；但报告是用户-facing 交付物，其他假设（容差、供应商声明可信）均在 limitations 披露，唯独币种假设只存在于数据字典，报告读者无法从报告本身得知结论以共同基础假设为前提。属披露完整性偏差，故 P2。
- **期望**（§7.4、§11）：报告 limitations 增加币种共同基础假设条目，或在全域未声明的 finding missingEvidence 中点名该假设；「inputs complete」类措辞与假设披露并存时不互斥。
- **复现**：`repro-r9-coordinator.test.ts` F-04。
- **修复方向**：staticLimitations 增补一条（全未声明时假设共同币种基础）；或 per-finding 条件句（universeUndeclared 时追加）。补全未声明 CONSISTENT 报告的披露断言。

### 5.5 F-05 session 侧删行模板单数混用残余（FIX8 §5 偏离④裁量）

- **严重度**：P3｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/session-audit.ts:358-361、374-377、436-439、458-461`（`N intraday row(s) ... were dropped` 等四处 sessionCoverageClauses 模板）、`src/core/evidence.ts:346、349`（`N intraday row(s) were dropped before the audit.`）
- **问题**：单条被删行时呈现「1 intraday row(s) for this session date were dropped」——与 G-07 同族的单复数混用。引用完整、无计数错误，故 P3。FIX8 §5 偏离④记录未改原因（G-07 点名位置仅分配侧、fix4 回归锁定 session 子串）；本轮裁量：计入新发现，fix-9 应一并修复并同步改写锁定子串的断言（强度不变）。
- **期望**（§7.4）：按集合实际单复数成句（1 row ... was dropped / N rows ... were dropped），与分配侧 intervalCoverageText 同口径。
- **复现**：`repro-r9-coordinator.test.ts` F-05。
- **修复方向**：sessionCoverageClauses 与 evidence.ts 两处按 rows.length 选择主语与动词；grep 全部 `row(s)` 模板同族清扫。

### 5.6 F-06 币种未证时假设证据预设「suspected split」（协调员）

- **严重度**：P3｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/split-audit.ts:1026-1050`（missingEvidence 记录缺失句「A corporate action record for the suspected split is missing.」等）、`split-audit.ts:969-1000`（NO_ACTION_RECORD 解释「the jump cannot be confirmed as a split」）；对照 `src/core/evidence.ts:143-146`（假设文本已正确门禁为 cannot be judged as split-like）
- **问题**：币种基础未证时，假设文本与结论已正确收紧（INDETERMINATE、无 code、文本称 cannot be judged as split-like），但同一 finding 的 missingEvidence 与记录存在性证据仍以「the suspected split」「the jump」预设跳变已被判定为 split-like——与同 finding 的 CURRENCY_BASIS_UNPROVEN「median close ratio cannot be judged」措辞张力。结论与证据引用均正确，故 P3。附带观察（不另计）：币种未证窗口仅在原始比值恰匹配候选因子时才生成假设 finding，不匹配时静默无 finding——无错误陈述，不计缺陷。
- **期望**（§7.4）：币种未证时记录缺失句改述为中性措辞（如「whether a split record exists cannot be judged until the price currency basis is proven」类），与假设文本同口径。
- **复现**：`repro-r9-coordinator.test.ts` F-06。
- **修复方向**：missingEvidence 与 NO_ACTION_RECORD 解释在 !priceCurrencyBasisProven 时改述；补 partial/conflict 双通道措辞断言。

## 6. 已查无发现项（避免误报）

以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 `astra_probe_summary_round9.md` 与协调员对照组）：

- **fix-8 原始触发面**：G-01 三方向、G-02 四类别明细、G-03 unknown 呈现、G-04 四场景金额门禁、G-05 剥离传播、G-06 文档口径、G-07 分配/拆股模板——原始触发全部消除。
- **计价基础四情形其余面**：价格未声明点名价格行、缺席类别中性零非参与者（c2 单行基础已证）、冲突+未声明并存双点名、联合区间逐组 D 保留与乘数分开门禁、拆股 recorded/hypothesis 双通道 partial/conflict 门禁、Worker CURRENCY_CONFLICT 删行衔接（降级 + 输入不完整披露）。
- **分量完整性其余面**：缺金额与删行叠加双点名、ROC-only 依赖对照、ORDINARY_ONLY 资本利得缺金额逐解释门禁、类型不可靠行八场景作用域、symbol 不可靠异日行分开引用（Astra 线索二核实为正确行为）、累计链断开不重启。
- **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r8 迁移 18 项全绿且逐字迁移、断言改写 1 处属实；K-01 对齐可证性不退化（csv.ts 零 diff）；确定性序列化双跑字节一致；性能门禁限额/min-of-3/manifest 行数未退化（e2e 首跑 18/18，perf 在限内）。
- **非缺陷观察（不计 F 项）**：币种未证窗口在原始比值不匹配候选时不生成假设 finding（无错误陈述，见 F-06 附带观察）；乘数全局 theoryBroken 门（ROC 缺失亦 withheld 乘数）为 fix-2 以来的既定保守口径，本轮不重裁。

## 7. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **合并窗口币种门禁覆盖中间行（F-01，P1）**：门禁行集并入 rows[firstIndex:lastIndex]；回归须同时断言结论、code、SINGLE_DAY_RATIO 证据与 CURRENCY_BASIS_UNPROVEN 点名四处，含未声明/USD/冲突三变体与单锚点对照。
2. **币种依赖作用域与披露（F-02、F-04，P2）**：distributionAmount 币种 precondition 改逐解释依赖行集（乘数全局门保留），数据字典 universe 定义同步；报告 limitations 或 per-finding 句披露全未声明共同基础假设。
3. **零参与者与措辞（F-03、F-05、F-06，P3）**：零金额行退出币种参与者；session/evidence 模板单复数清扫（含锁定子串断言同步改写）；币种未证时假设证据中性改述。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify-privacy）并以本报告复现测试（`repro-r9-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 10（额度恢复后以同一提示词补跑完整 Astra 复审亦可），P0/P1=0 方可进 T014。

## 8. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round9.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round9.txt` | 复审完整输出原文（305,498 字节，exit 1 额度耗尽终止，无最终答复） |
| `evidence/review/astra_probe_round9.test.ts` | Astra 57 场景观察探针源码（协调员从其临时副本抢救） |
| `evidence/review/astra_probe_summary_round9.md` | Astra 探针结果机械提取（逐场景结论/基础/呈现/解释金额） |
| `evidence/review/repro-r9-coordinator.test.ts` | 协调员复现与对照（F-01 双变体、F-02 双变体、F-03–F-06、C1–C6） |
| `evidence/review/vitest.repro-r9.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r9.config.ts`） |
| `evidence/review/repro_r9_coordinator_run.txt` | 复现运行日志（8 缺陷断言失败、6 对照通过） |
| `evidence/review/gates_round9.txt`、`e2e_round9.txt` | 基线门禁日志（typecheck/test 513/build/verify:fixtures/verify-privacy、e2e 首跑 18/18） |

未验证事项（如实记录）：Astra 额度耗尽未产出最终答复，逐条裁定与新发现由协调员读码 + 复现独立完成（Astra 的 57 场景探针、51 项聚焦测试、迁移 cmp 核对与两条边界线索均已逐项复核并纳入）；额度恢复后建议补跑完整 Astra 复审作形式复核。Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R8 报告与历史章节引用）；F-04 的 P2 定级依据报告披露完整性（假设契约本身按 R8 §5.1 成立，冻结规格若要求报告层披露则升 P1，协调员查数据字典已明示假设、规格无报告层披露字面要求，维持 P2）；F-03 可达性限核心 API（Worker 经 validate 删行）；协调员首跑全量单测 1 项超时失败经空闲重跑证实为并发负载 flake（Astra 沙箱同测亦失败），非产品缺陷。
