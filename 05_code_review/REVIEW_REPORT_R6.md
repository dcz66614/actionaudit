# P048 ActionAudit — T013 定向复审报告（Round 6）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `0e2e141`（分支 `p048-r6`；fix-5 两 commit 已合并：`25aedb0`、`edbb020`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 6（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 5 报告 `05_code_review/REVIEW_REPORT_R5.md`、修复报告 `05_code_review/FIX5_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round6.md` |
| 复审原始输出 | `evidence/review/astra_output_round6.txt`（413,448 字节，exit 0，112,360 tokens，单次调用成功，未被 cybersecurity-risk flag 拦截）、`05_code_review/astra_final_round6.md`（提取的最终答复）；Astra 附件已保全：`astra_evidence_round6.md`（逐场景证据原文）、`astra_samples_round6.json`（43 组 Worker 样本）、`astra_repro_pack_round6.zip`（其 `round6.test.ts` 探针与运行日志） |
| 复现证据 | `evidence/review/repro-r6-astra.test.ts`（Astra 新发现 J-01–J-05 共 11 项：10 项缺陷断言全部复现失败、1 项对照通过）、`repro-r6-coordinator.test.ts`（协调员探针 16 项：14 对照通过、2 缺陷复现，与 J-01 同根）、`vitest.repro-r6.config.ts`、`repro_r6_astra_run.txt`、`repro_r6_coordinator_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 39 files / 394 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 18 passed（含 perf：50k min 853ms/限 5000、250k min 3421ms/限 8000，min-of-3 attempts 全披露于 T012-perf 本轮运行记录）；`node scripts/verify-privacy.mjs` exit 0（日志 `evidence/review/gates_round6.txt`、`e2e_round6.txt`、`privacy_round6.txt`） |

**核实方法**：协调员逐条阅读了 Astra 9 条裁定与 5 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：J-01（双变体）、J-02（双变体）、J-03（双变体 + 对照）、J-04（三变体）、J-05 均经复现确认，无 REJECTED。协调员另以 16 项探针独立抽查证据证明精度（合并双腿跳变、异日 symbol 不可靠、他 symbol 隔离、ragged 行、窗口边界、三文件行号冲突、可用+可能现金混合、可用+被删拆股并存、表头结构拒绝×限额、rowCount 对账、确定性序列化），14 项对照通过，2 项缺陷复现（Q2/Q2b）与 Astra 的 J-01 同根（协调员探针在 Astra 输出完成前独立构造）。两路独立探针同根命中，交叉印证。Astra 在临时副本中运行了自构造探针（8 项反例断言失败，归并为 J-01–J-05）与完整基线（394/394），并补充运行了协调员探针快照（14/2，与协调员结果一致）。Astra 注明工作树无独立规格文件，规格依据为 R5 报告与 `astra_final_round5.md` 保存的章节原文，未独立核对规格哈希（如实记录）。

**Codex 调用记录**：单次调用 exit 0，运行约 9 分钟，输出完整覆盖逐条裁定、六组证据证明精度抽查与回归抽查，未被 flag 拦截，无额度失败。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 9 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（Astra J-01–J-05，协调员 2 项同根探针并入） | 0 | 4（J-01、J-02、J-03、J-04） | 1（J-05） | 0 |
| **合计（逐 ID 门禁计数）** | **0** | **4** | **1** | **0** |

9 条裁定汇总：FIXED 7（L-01–L-05、K-05、K-07）、PARTIALLY_FIXED 2（K-02、K-03）、NOT_FIXED 0。fix-5 的五条契约在 R5 原始触发上全部成立：存在性/窗口集合分离（L-01）经窗口边界、合并双腿、截断窗口抽查无反例；逐行文件身份（L-03/K-05）经三文件同行号与三种导出格式抽查完整；rowCount 全量计数与封顶披露（L-04/K-07）经 15 种情形对账全成立；not-provided 六档（L-05）三态分离正确。残余全部落在**联合区间与存在性档位的证明精度扩展面**：联合区间辅助证据把未知金额呈现为零并虚构单位乘数（J-02）、字段语义矛盾证据错归组别且以缺失金额证明负值（J-03）、联合区间他日 certain 现金行被误述为归属未知（J-01）、拆股 unknown 档把可靠异日行纳入当日候选并混淆存在性与可用性（J-04）。四条均为已复现的证据陈述与输入可证明事实不一致，结论方向均保守（INDETERMINATE/SUSPECTED 不误升），故 P1 而非 P0。另有混合类型引用限定不清（J-05，P2）。

**阻断发布的直接理由**（均为已复现的错误证据，非推测）：

1. 同一分配 finding 的 `DIST.ACTION_RECORD` 声明金额未知，`DIST.INTERVAL_JOINT` 却输出「2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1」且不引用造成金额未知的被删行（J-02）——K-03「不得以全零金额聚合冒充已观测金额」的直接反例。
2. INCLUDES_CAPITAL_GAINS 下，03-10 组的语义矛盾反证自述 `derivedOrdinary=2` 却断言推导为负（矛盾实际在 03-11 组）；同日现金金额被删时以 `0−3=−3` 确定断言记录与声明矛盾（J-03）。
3. 可靠归属 03-11 的现金行在 03-10 的解释中被写成「their symbol or date cannot be proven」「may also involve 2026-03-10」（J-01）——可证的归属被陈述为不可证，已排除的可能性被陈述为可能。
4. 唯一候选行可靠定日 03-09（symbol 或类型不可靠）时，拆股假设仍断言当日存在性「cannot be determined」且全文不披露已知日期 03-09（J-04）——可靠日期已排除该行的当日候选资格。

按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R5 P0×0/P1×3 → R6 P0×0/P1×4（残余由 R5 触发面扩展到联合区间辅助证据与档位扩展面，根因仍是同一条：证据陈述须与逐字段可证明事实逐项对齐，辅助解释通道未受主计算同等约束）。修复须另开全新会话（任务卡纪律），优先级见 §7。

## 3. 逐条裁定核实（9 条）

协调员核实结论与 Astra 一致（7 FIXED / 2 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R5：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 J 项；同一证据证明精度契约仍有直接反例的判 PARTIALLY_FIXED。L 条按 R5 原始触发判定，K 条按契约全域判定（证据行号与回归用例名见 `astra_final_round6.md` §1，此处记协调员核实方式）。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| L-01 | FIXED | 读码 certainSplitDropped 含 exDate===current.date、offDateSplitDropped 单列（split-audit.ts:835-859、903-911）；探针 Q1（合并双腿）、Q4（他 symbol 隔离）、Q5（ragged）、Q6（窗口边界）全对 |
| L-02 | FIXED | 读码三分类 certain/possible/unknownType（distribution-audit.ts:520-524）；R5 A/B 与 symbol 变体仍绿；残余 J-01（他日 certain 行措辞）与 J-05（引用限定）属 K-03 全域扩展面，按口径另计 J 项 |
| L-03 | FIXED | 读码 droppedRowIdentity + droppedCoverageText（types.ts:317-339）；探针 Q7 三文件行号冲突通过；Astra 三种导出格式逐一断言身份保留 |
| L-04 | FIXED | 读码 countEncountered 全量计数、封顶仅 TOO_MANY_ROWS（csv.ts:466-512）；探针 Q10/Q11 对账成立；结构拒绝×超限的拒绝码优先级见 §6 非缺陷观察 |
| L-05 | FIXED | 读码 notProvidedFiles 传递与六档措辞（audit.worker.ts:231-233、split-audit.ts:840-845、evidence.ts:129-134、audit.ts:121-130）；三态对照回归全绿 |
| K-02 | **PARTIALLY_FIXED** | 六档典型路径全对（Astra §2.2）；可靠异日行（symbol/类型不可靠）仍进入 unknown 档并被暗示为当日候选、missingEvidence 混淆存在性与可用性（J-04） |
| K-03 | **PARTIALLY_FIXED** | 主证据金额未知成立；联合区间辅助证据虚构 D=0（J-02）、语义矛盾证据错归与缺失金额证明负值（J-03）、他日 certain 行归属误述（J-01）、混合类型引用限定（J-05） |
| K-05 | FIXED | 确定/可能分组、CODE observed、validation 锚点逐行身份与 RowRef 对应（Astra §2.5 八场景全对，协调员 Q7 同根通过） |
| K-07 | FIXED | 正常/封顶/非限额拒绝/预 tokenize/验证段限额五类对账全成立（Astra §2.6 十五情形，协调员 Q10/Q11 同根通过） |

FIX5_REPORT §4 五处断言改写复核（协调员 git diff 抽查 + Astra 全量比对，一致）：L-04 期望 10005→10004 为表头计数算术纠正（缺陷强度不变，封顶值 10001 仍被拒）；K-05 两处行列表、K-02 dropped 行引用、Q14 锚点改强（新增文件身份断言）；K-04 封顶句改强（新增真实计数可能更高）。无断言弱化。§5 六项偏离：① 非限额拒绝全量计数——接受（无静默封顶，对账成立）；② 异日行不强制 unknown——原场景接受、扩展场景残余（J-04）；③ 他日 certain 现金按 possible——共享区间影响成立、措辞不接受（J-01）；④ 可选文件 limitations 分散承载——接受；⑤ e2e 噪声未入提交——接受；⑥ 负载超时干净重跑——接受（本轮 394 项复跑全过）。

## 4. 证据证明精度抽查汇总

Astra 六组抽查（43 个 Worker 场景）+ 协调员 16 项探针，覆盖：存在性六档、窗口内异日被删拆股（六子情形）、现金身份三分类（含联合区间交叉）、跨文件同行号（八场景含导出）、rowCount 对账（十五情形）、结论方向保守性。

**正确（抽查通过）**：六档典型措辞与引用（仅 absent 出现确定无记录陈述，dropped 引用被删行身份、unknown 明示不可判定、unavailable 注明拒绝码、not-provided 明示未提供）；窗口内异日 certain 行不冒充当日记录、窗外异日不影响、异日+当日并存分开引用、窗口首末日包含、截断窗口边界正确、合并双腿第二腿记录单列不冒充首腿（探针 Q1）；certain 现金身份保留、归属不可靠现金行不证明身份、可用+可能混合金额标注 usable-only（探针 Q8）；跨文件同行号三文件可辨、JSON/HTML/CSV 导出保留身份、CSV 公式防护不退化（探针 Q7）；rowCount 正常/封顶披露/表头拒绝全量/预 tokenize/TOO_MANY_SYMBOLS 对账式全成立（探针 Q10/Q11）；全部降级只降不升（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED 精确作用域），无输入不完整导致误 CONSISTENT/CONFIRMED 的实例；确定性序列化（43 场景双跑字节一致，探针 Q12 同根通过）；K-01 对齐可证性不退化（末列引号正向、早引号、计数超限各一例）。

**错误**：J-01（联合区间他日现金归属误述）、J-02（联合区间未知金额呈现为零）、J-03（语义矛盾证据错归/缺失金额证明负值）、J-04（unknown 档异日候选暗示与存在性/可用性混淆）、J-05（混合类型引用限定）。错误全部落在辅助证据通道与档位扩展面，主计算路径（理论乘数可计算性、结论降级方向）无错误。

## 5. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r6_astra_run.txt`（J-01–J-05）与 `repro_r6_coordinator_run.txt`（Q2/Q2b 同根 + 14 对照）。

### 5.1 J-01 联合区间中日期已确定的现金行被描述为归属未知（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（双变体复现；协调员探针 Q2/Q2b 独立同根命中）
- **位置**：`src/core/distribution-audit.ts:520-529`（possibleCashDropped 集合定义）、`distribution-audit.ts:540-544`（无 certain 分支措辞）、`distribution-audit.ts:768-782`（missingEvidence 同类措辞）
- **问题**：possibleCashDropped 同时包含归属真正不可靠的现金行与 certain 归属但 exDate 为联合区间他日的现金行，两者共用「attribution unknown / cannot be proven / may also involve <本组日期>」模板。他日行的 symbol 与日期均可证、且已证明不属于本组日期，模板对其作出三重错误陈述：归属不可靠（假）、归属不可证（假）、可能涉及本组日期（已被排除）。与同 finding 的 DIST.DROPPED_ACTION 证据（该行按 interval-certain 分组「falls in the interval」）确定性表述互相矛盾。结论 INDETERMINATE 方向正确，故 P1。
- **触发 A**：`X,2026-03-10,mistyped,2,,` + `X,2026-03-11,cash_dividend,bad,,`（联合区间）→ 03-10 解释断言「dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven」；03-11 行两字段均可靠。
- **触发 B**：`X,2026-03-10,cash_dividend,bad,,` + `X,2026-03-11,cash_dividend,bad,,` → 03-10 解释断言他日行「may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven」，03-11 对称。
- **期望**（§6.3、§6.5、§7.4、计划 §0、K-03/L-02 契约）：possibleCash 再分两类分别陈述——归属字段不可靠者（可能属于本组）与已证他日者（明确其日期与 RowRef、仅影响联合计算、不得称可能属于本组日期）；missingEvidence 同步三分。
- **复现**：`repro-r6-astra.test.ts` J-01 A/B；协调员 `repro-r6-coordinator.test.ts` Q2/Q2b。
- **修复方向**：possibleCashDropped 拆为 attributionUnknownCash 与 otherDateCertainCash 两子集，各自成句；他日句式给出日期与行身份（如「a dropped cash record dated 2026-03-11 (actions:…) belongs to another ex-date of the joint interval」）。

### 5.2 J-02 联合区间 supportingEvidence 将未知现金金额呈现为零（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（双变体复现）
- **位置**：`src/core/distribution-audit.ts:595-610`（DIST.INTERVAL_JOINT 无可计算性约束）、`distribution-audit.ts:417-433`（clusterEvents 空集零占位）
- **问题**：主计算已用 missingAmount/theoryBroken 阻止未知金额进入理论乘数裁定，但 INTERVAL_JOINT 辅助证据另行从 clusterEvents 计算每组 D 与乘数，不受同一约束：无可用金额的组呈现 `D=0, multiplier=1` 为观测事实，与同 finding 的 `amounts unknown` 直接矛盾，且 RowRef 只引价格端点、不引造成金额未知的被删行。正是 K-03「不得呈现全零金额聚合为事实」在联合通道的残余。
- **触发**：联合区间两组现金均被删（bad）→ observed 为「2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1」；一组可用（2）、一组被删 → 「2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1」。
- **期望**（§6.3、§6.5、§7.4、K-03 金额未知契约）：金额未知组显示 D=unknown、乘数不可计算，并引用相应被删行；联合证据说明联合比较为何无法完成。
- **复现**：`repro-r6-astra.test.ts` J-02 双变体。
- **修复方向**：INTERVAL_JOINT 按组可计算性呈现（该组 actions 为空或含被删现金行时 D=unknown）；rowRefs 并入被删行引用；或金额未知时整条证据改述为不可计算说明。

### 5.3 J-03 字段语义矛盾证据错误归属，并可能使用缺失金额证明负值（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（双变体复现 + 对照通过）
- **位置**：`src/core/distribution-audit.ts:426`（ordinaryNegative 为联合区间级）、`distribution-audit.ts:638-650`（证据填当前组金额与引用）、`distribution-audit.ts:816-821`（missingEvidence 同源）
- **问题**：ordinaryNegative 由 clusterEvents.some 产生（区间级），但 FIELD_SEMANTICS_CONTRADICTION 证据填入当前组的 cashDividend/capitalGain/derivedOrdinary 与当前组 actionRefs。触发 A 中 03-10 组证据自述 derivedOrdinary=2 却断言「subtracting would make the ordinary amount negative」，且只引用本组行——自相矛盾的反证。触发 B 中现金金额被删（missingAmount）时以可用集零占位算出 −3 并确定断言记录与声明矛盾；对照（bad→4）推导为 +1、矛盾消失，证明该「矛盾」由缺失金额虚构。结论保持 INDETERMINATE，故 P1。
- **触发 A**：INCLUDES_CAPITAL_GAINS，`X,2026-03-10,cash_dividend,2,,` + `X,2026-03-11,capital_gain_distribution,3,,`（联合区间）。
- **触发 B**：INCLUDES_CAPITAL_GAINS，`X,2026-03-11,cash_dividend,bad,,` + `X,2026-03-11,capital_gain_distribution,3,,`。
- **期望**（§6.3、§6.5、§7.4、K-03 契约）：仅当相应日期金额足够完整（无被删现金行、无缺失金额）时断言语义矛盾；联合区间矛盾须标明真实发生日期、真实推导值与对应引用；金额不足时明示无法验证。
- **复现**：`repro-r6-astra.test.ts` J-03 A/B + B 对照。
- **修复方向**：ordinaryNegative 按组判定并携带组别；证据生成时以负值组的金额与引用填充（或仅在负值组自身 finding 上生成）；missingAmount 时不生成确定性矛盾证据，改述无法验证。

### 5.4 J-04 拆股 unknown 档将可靠异日行纳入当日候选，并混淆存在性与可用性（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（三变体复现）
- **位置**：`src/core/split-audit.ts:839`（unknownActionRows 未按可靠日期排除异日行）、`split-audit.ts:871-879`（unknown 档 counterEvidence 措辞）、`split-audit.ts:917-919`（missingEvidence 措辞）、`src/core/evidence.ts:124-128`（hypothesis 措辞）
- **问题**：unknownActionRows 收集全部非 certain-split 的窗口内候选行，不先用可靠日期排除异日行。唯一候选行可靠定日 03-09（symbol 空或类型 mistyped）时，该行已被可靠日期排除当日候选资格，假设却断言当日存在性「cannot be determined (dropped rows with unknown attribution may include one)」，且 finding 全文不披露已知日期 03-09——输入实际已确定：可用记录为零、被删候选全部异日，当日存在性可判定为 absent（附异日披露）或至少不得暗示该行可能是当日记录。触发 B 中 missingEvidence 写「Whether a usable corporate action record exists … cannot be determined」，混淆可用性（已知为无）与原始存在性（不可判定）。结论 SUSPECTED 上限正确，故 P1。
- **触发 A1**：`,2026-03-09,stock_split,,-2,1`（symbol 不可靠、日期可靠）；**A2**：`X,2026-03-09,mistyped,2,,`（日期可靠、类型不可靠）；**B**：`,2026-03-10,stock_split,,2,1`（当日归属不确定，档位正确、措辞混淆）。
- **期望**（§6.2、§6.5、§7.4、K-02/L-01 契约）：可靠异日行不得支撑当日存在性不可判定——全部候选可靠异日时入 absent 档并披露异日行（日期+行身份），或保留 unknown 档但明示已知日期、不暗示当日候选；missingEvidence 区分「无可用记录（已知）」与「原始记录是否存在（不可判定）」。
- **复现**：`repro-r6-astra.test.ts` J-04 A1/A2/B。
- **修复方向**：unknownActionRows 先按 reliableDate 分流：可靠异日行单列异日证据（复用 OFF_DATE 通道或新增异日未知归属句式），仅剩日期不可靠或当日候选时才入 unknown；unknown 模板改述为原始存在性不可判定、可用记录为零。

### 5.5 J-05 混合现金类型证据的引用限定不清（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:387-388`（actionRefs 取全部被删行）、`distribution-audit.ts:540-550`（unknown 分支句式）
- **问题**：无 certain 分支的解释先陈述 possibleCash 存在，随后写「the dropped action row(s) cited have unknown type and may involve a cash distribution」——以整体引用集合描述未知类型，未限定其中只有类型未知行（如 mistyped 行）属此描述，可靠现金类型行被同一句式覆盖。主身份判断与金额未知正确，前句提供部分限定，故 P2。
- **触发**：`X,2026-03-10,mistyped,2,,` + `X,wrong,cash_dividend,2,,` → 同一 DIST.ACTION_RECORD 引用两行，解释含上述整体句式。
- **期望**（§6.3、§7.4、L-02 三分类契约）：按子集或逐行限定 unknownType 与 possibleCash 的陈述范围，使文字与引用一一对应。
- **复现**：`repro-r6-astra.test.ts` J-05。
- **修复方向**：unknownType 句式改带行身份（如「the dropped row(s) with unknown type (actions:…:2) may involve…」），与 J-01 的三分句式一并实现。

## 6. 已查无发现项（避免误报）

以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round6.md` §2、§5 与协调员探针对照组）：

- **存在性六档典型路径**：usable/dropped/unavailable/absent/unknown/not-provided 各一例措辞与引用正确，仅 absent 出现确定无记录陈述；当日 certain+归属不明并存、usable+被删并存的档位与降级正确。
- **异日拆股主通道**：certain 异日行不冒充当日记录、窗外异日静默、窗口边界与截断窗口、合并双腿第二腿单列（探针 Q1/Q4/Q6）。
- **逐行文件身份全域**：同文件/跨文件/三文件同行号、split/distribution/session/validation 锚点、JSON/HTML/CSV 三种导出身份保留、CSV 公式防护（探针 Q7）。
- **rowCount 对账全域**：正常、吞并行、重复表头、表头 tokenizer 错误、结构拒绝、限额封顶披露、预 tokenize 拒绝、验证段 TOO_MANY_SYMBOLS 十五情形对账成立（探针 Q10/Q11）。
- **降级方向与确定性**：无误升级实例；43 场景双跑序列化字节一致（探针 Q12）；AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r5 迁移 23 项全绿且断言未弱化；K-01 对齐可证性不退化。
- **性能门禁**：R-25 加强面保留（manifest 行数精确 + 植入 SPLIT finding 存在、min-of-3 + attempts 披露、限额未放宽），本轮 e2e 实测 50k min 853ms、250k min 3421ms。Astra 注：250k 门禁未锁定植入事件的 symbol/日期/状态、超限全量扫描成本未被专门计时，属既有证明力边界，非本轮退化。
- **非缺陷观察（不计 J 项）**：表头结构缺陷叠加超限时 TOO_MANY_ROWS 优先于结构拒绝码（csv.ts 判定顺序），封顶已披露、无静默截断，满足 L-04 契约；但 csv.ts:456-458 注释「header structure errors report the full encountered count, even past the row limit」在超限情形下不可达，注释表述过宽，建议 fix-6 顺手修正注释（协调员探针 Q10 与 Astra §2.6 一致记录）。

## 7. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **联合区间辅助证据受主计算同等约束（J-02、J-03，P1）**：INTERVAL_JOINT 按组可计算性呈现（未知组 D=unknown、引用被删行）；ordinaryNegative 按组判定、证据引用真实负值组、missingAmount 时不生成确定性矛盾。两项同属「辅助解释通道绕过主计算的证明约束」，补联合区间未知金额与语义矛盾的交叉回归并联合断言全部 evidence item。
2. **现金三分类再分他日 certain 子集（J-01、J-05，P1/P2）**：possibleCash 拆为归属不可靠与已证他日两类分别成句（他日句给日期+行身份），unknownType 句式带行身份限定；missingEvidence 同步。
3. **拆股 unknown 档按可靠日期分流（J-04，P1）**：可靠异日行单列披露、不支撑当日不可判定；unknown 模板区分可用性与存在性。
4. **门禁补强**：回归集补联合区间（双未知组、可用+未知组、语义矛盾跨组、缺失金额负值）、异日部分可靠（symbol 不可靠/类型不可靠）交叉条件，保留现有 394 项断言不放宽；修正 csv.ts 计数注释的超限表述。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r6-astra.test.ts` + `repro-r6-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 7，P0/P1=0 方可进 T014。

## 8. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round6.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round6.txt` | 复审完整输出原文（413,448 字节，exit 0） |
| `05_code_review/astra_final_round6.md` | 复审最终答复提取件（逐条裁定、六组抽查、J-01–J-05、总评） |
| `evidence/review/astra_evidence_round6.md` | Astra 逐场景证据原文附件（43 场景 hypothesis/evidence/RowRef/limitations） |
| `evidence/review/astra_samples_round6.json` | Astra 43 组 Worker 原始报告数据 |
| `evidence/review/astra_repro_pack_round6.zip` | Astra 复现包（`round6.test.ts` 探针、运行日志、基线日志） |
| `evidence/review/repro-r6-astra.test.ts` | Astra 新发现复现（J-01 A/B、J-02 双变体、J-03 A/B+对照、J-04 A1/A2/B、J-05） |
| `evidence/review/repro-r6-coordinator.test.ts` | 协调员探针（Q2/Q2b 同根缺陷 + 14 项对照：合并双腿、异日隔离、窗口边界、三文件行号、rowCount 对账、确定性） |
| `evidence/review/vitest.repro-r6.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r6.config.ts`） |
| `evidence/review/repro_r6_astra_run.txt` | Astra 复现运行日志（10 缺陷断言失败、1 对照通过） |
| `evidence/review/repro_r6_coordinator_run.txt` | 协调员探针运行日志（2 缺陷断言失败、14 对照通过） |
| `evidence/review/gates_round6.txt`、`e2e_round6.txt`、`privacy_round6.txt` | 基线门禁日志（typecheck/test 394/build/verify:fixtures、e2e 18 含 perf、verify-privacy） |

未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R5 报告与历史章节引用）；Astra 未重跑浏览器性能测试（核查门禁源码与历史测量记录），协调员本轮 e2e 含 perf 一次通过（50k min 853ms、250k min 3421ms，min-of-3 口径不变）；loadSeq 真实浏览器时序本轮未重测（e2e flow 11 绿）；unavailable 与同角色 droppedRows 并存的组合在标准 Worker 路径不可达（整文件拒绝返回空 droppedRows），未以人为矛盾的核心输入作样本。
