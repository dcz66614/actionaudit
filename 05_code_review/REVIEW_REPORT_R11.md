# P048 ActionAudit — T013 定向复审报告（Round 11）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `5a38b75`（分支 `p048-r11`；fix-10 两 commit 已合并：`83eda4b`、`fd075ef`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——单次调用 exit 0 完整产出最终答复（47,496 tokens），无额度失败、无 cybersecurity-risk flag 拦截。Astra 裁定：E-01/E-02/E-03/E-05/E-06/E-07 FIXED、E-04/F-04/K-03 PARTIALLY_FIXED；新发现 D-01–D-06（P1×2、P2×2、P3×2）。协调员逐条读码核实并以本地行为测试独立复现全部六条，另增 D-07 一条（协调员探针 D-cand-1，Astra 未覆盖的退化情形） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 11（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§8.2、§11、§12（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如实记录此限制）；round 10 报告 `05_code_review/REVIEW_REPORT_R10.md`、修复报告 `05_code_review/FIX10_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round11.md` |
| 复审原始输出 | `evidence/review/astra_output_round11.txt`（exit 0，含最终答复）、`evidence/review/r11.test.ts` + `vitest.r11.config.ts`（Astra 探针：迁移集 15 项 + 新探针 12 项，协调员复跑 21 passed / 6 failed，6 项失败与 D-01–D-06 一一对应） |
| 复现证据 | `evidence/review/repro-r11-coordinator.test.ts`（协调员 19 项：7 项缺陷断言全部复现失败——D-cand-1=D-07、D-cand-2=D-01、D-cand-3=D-02、D-cand-4=D-03、D-cand-5=D-04、D-cand-6=D-05、D-cand-7=D-06；12 项对照 C1–C12 全部通过）、`vitest.repro-r11.config.ts`、`repro_r11_coordinator_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 52 files / 594 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（首跑在 VM 重启时中断于 16/18，重跑完整 18/18，perf 两项在限内）（日志 `evidence/review/gates_round11.txt`、`e2e_round11.txt`） |

**核实方法**：Astra 完成 9 条逐条裁定、E-06 专项复核、陈述作用域 7 点抽查、回归 4 点抽查与 12 项新探针。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了独立本地行为测试复现（断言规格正确行为，失败即复现缺陷）：D-01–D-06 均经复现确认，另以探针发现并复现 D-07（幸存行恰在 ex-date 时的「不可证明」退化措辞），无 REJECTED。协调员独立核实 FIX10_REPORT §4「断言改写五处」：git diff 显示恰五处，均为 E-04 点名改述的必然结果，改写后仍钉同一子句并新增行身份钉，强度增强；§3 迁移逐字性以 `git show 9f8370a:evidence/review/repro-r10-coordinator.test.ts` 与迁入文件 cmp 核对，逐字节一致。E-06 历史前提以 `git show 116c193` 源码独立核实（见 §3）。

**Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。Astra 沙箱内首跑 fixture/unit 遇 oracle 子进程 EPERM（同历轮），授权重跑后 594/594 与 verify:fixtures 全过，协调员本机结果一致。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 9 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（Astra D-01–D-06 + 协调员 D-07，全部复现确认） | 0 | 3（D-01、D-02、D-07） | 2（D-03、D-04） | 2（D-05、D-06） |
| **合计（逐 ID 门禁计数）** | **0** | **3** | **2** | **2** |

9 条裁定汇总：FIXED 6（E-01、E-02、E-03、E-05、E-06、E-07）、PARTIALLY_FIXED 3（E-04、F-04、K-03）、NOT_FIXED 0。fix-10 的主线在原始触发上全部成立：记录拆股定日陈述已计入被删观测（definite/possible 两集）、联合区间完整性按联合作用域判定、假设披露谓词覆盖 INTERVAL_JOINT 逐事件呈现、币种冲突逐行点名、未声明行逐行列示、零中位数比值保守化、single-day 间隙改述。残余集中在证据陈述的最后一层精度：零中位数 finding 内「比值是 0」与「比值不可计算」自相矛盾（D-01，P1）；合并假设把组合比值定日到首腿日期（D-02，P1）；幸存行恰在 ex-date 时仍称首个交易日不可证明（D-07，P1）；仅有 pre 价格时预期中位数呈现无假设披露（D-03，P2）；普通金额冲突原因误点名零金额行（D-04，P2）；记录假设文本仍称跨间隙比值为 single-day（D-05，P3）；合并锚点混合间隙说明漏 possible 集（D-06，P3）。

**阻断发布的直接理由**（已复现的证据过强，非推测）：其一，零 pre 中位数时同一 finding 的假设文本称「the window-median close ratio is 0」，missingEvidence 却称零中位数「prevents computing the price ratio」——同一商数两种说法，自相矛盾（D-01）。其二，合并假设称「close moved by a split-like ratio of 4 on 2026-03-11」，而所供数据中 03-11 收盘由 100 移至 50（比值 2），比值 4 的第二腿发生在 03-12——时间陈述被输入与同 finding 的逐锚点证据直接证伪（D-02）。其三，幸存价格行恰在 ex-date 当日时，ACTION_RECORD 证据称该日为首个幸存可用行、紧接着称「the first trading day in the supplied price data cannot be proven」——幸存行本身即证明首个交易日为 ex-date，该不可证明陈述被同证据项自身数据证伪（D-07）。三条均为证据陈述超出/违背输入可证明事实，按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R10 P0=0/P1×2 → R11 P0=0/P1×3；P1 计数微升源于审查面再扩一层（假设文本定日、退化间隙、呈现/判定一致性），结论保守性全程未破（错误 CONFIRMED 仍为 0）。修复须另开全新会话（任务卡纪律），优先级见 §7。

## 3. E-06 结论变化专项复核（FIX10 §5①）

**裁定：结论变化正确（保守方向），FIX10 对 R10 前提误差的记录准确；呈现一致性残余另计 D-01（P1）。**

**(a) 零 pre 中位数比值定为不可计算——正确。** 数学上 pre 中位数 0、post 中位数 50 时商数 0/50=0 有定义，与零 post 中位数、零 pre 量中位数的分母为零情形不对称；但把零价格中位数定为「不可用于拆股因子推断」是乘法价格比较的有效性规则：中位数为零意味着至少半数窗口收盘为零，该中位数不是可用价格观测。实现（`split-audit.ts:504` 零 pre 中位数不传分子、checkSide 比值未定义）使价格侧 supported 未定义，结论经既有路径为 INDETERMINATE（`split-audit.ts:428-444`）；移除比值只会关闭 supported/refuted 两分支，无任何路径被加强，SUSPECTED→INDETERMINATE 为保守方向。规格 §8.2 窗口中位数定义原文不在工作树，无法独立证实其是否明文要求拒绝零分子——此项按实现有效性决定记录，方向保守，接受。零 post 中位数句（:601）与零 pre 量中位数句（:606）与新增零 pre 句（:600）三句对称。

**(b) R10 前提误差记录——准确。** 协调员以 `git show 116c193` 独立核实：修复前 `checkSide` 收到未修改的 pre 中位数（`116c193:split-audit.ts:459-460`），`ratioOrUndefined` 只拒绝零分母（`116c193:decimal.ts:49-50`），故比值 0 已定义；披露谓词 `price.observedRatio !== undefined && 窗口全未声明` 为真，披露实际存在；比值 0 不匹配任何具体备选因子，结论为 SUSPECTED_ANOMALY。R10 报告 §5.6 的前提（observedRatio 未定义、结论 INDETERMINATE 正确、披露缺失）三点均与历史行为不符，repro 的前提断言（observedRatio 未定义）在修复前即失败。FIX10 §5.1 的更正记录准确。

**(c) 呈现一致性——不成立，计 D-01。** 记录假设构建以同一组中位数算出商数 0（`split-audit.ts:861-862`）并在假设文本呈现「the window-median close ratio is 0」（`evidence.ts:103-105`），同一 finding 的 missingEvidence 却称零中位数「prevents computing the price ratio」（`split-audit.ts:600`）。两者指同一商数，文本未区分「算术可算」与「不可用于推断」，构成同 finding 自相矛盾。E-06 原始缺陷（披露缺失）已修复（标志按中位数呈现判定，:508-509，协调员对照 C12 确认披露存在），故 E-06 判 FIXED，矛盾按 K-03 契约另计 D-01。fix10 回归 F10:304 明文接受两种说法并存，该断言在修复 D-01 时须同步改写并说明理由。

## 4. 逐条裁定核实（9 条）

协调员核实结论：6 FIXED / 3 PARTIALLY_FIXED / 0 NOT_FIXED，与 Astra 一致。裁定口径沿用 R5–R10：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 D 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| E-01 | FIXED | 读码 `gapDroppedPriceRows` 两集划分（split-audit.ts:328-345：certain+日期可靠落入间隙=definite；日期不可靠或归属不确定=possible；日期可靠在间隙外排除）、`droppedPriceGapText` 分集措辞（:347-367）、ACTION_RECORD 间隙改述（:518-540）、记录假设文本复用同一 affecting 集（:873-884、evidence.ts:92-102）；协调员对照 C1（definite+possible 混合：falls/may-fall 双句 + 行身份）、C2（ex-date 前删行不触发）通过；迁移 E-01a/E-01b 与 fix10 回归全绿。D-07 为 possible-only 退化通道（幸存行恰在 ex-date）的新增遗漏，原始触发已修复，按口径另计 D 项 |
| E-02 | FIXED | 读码 unknownRows 进入 clusterEvents（distribution-audit.ts:558）、hasUnknownDistribution/clusterHasUnknown 由行集派生（:583、:614，语义与旧 actions.some 等价——均为可用行集）、sibling unknown 逐 ex-date 点名（:1205-1213）；协调员对照 C3（三事件集群中间 unknown：双侧 finding 均点名、兜底抑制）、C4（sibling unknown 行被删：兜底仍抑制）通过；sibling proven-negative 变体完整性句保持字面为真（R10 裁定，F10:200 全绿） |
| E-03 | FIXED | 读码 `presentsJointEventAmount` 抽取共用（distribution-audit.ts:692-693），谓词新增 joint 条件（:694-703：joint + prevClose 可用非零 + 任一事件呈现数值 D），与 perEvent 呈现分支（:901-909）同集；协调员对照 C5（全未声明联合呈现 D=2 → limitations 披露）、C6（prevClose 为零：不呈现 D、结论 INDETERMINATE）通过；multiplier 仅在 priceComparisonProven 时呈现数值，D 单独呈现时金额间可比性已证、无假设依赖，谓词覆盖完整 |
| E-04 | **PARTIALLY_FIXED** | 主通道成立：冲突句与联合限制句按 universe 逐行点名（distribution-audit.ts:180-183、:519、:924-926、:1143-1146），协调员对照 C7（端点价格行 + 金额行点名、零行不入 universe）通过。残余：ordinaryUncomputableReason 的清单未过滤零金额行（:604-610 用未过滤 ordinaryAmountRows），零金额 GBP 行被误列为冲突参与者（D-04 复现）——同一「点名参与行」契约的直接反例 |
| E-05 | FIXED | 读码 currencyBreakdown 已声明组求和、未声明行逐行列示（distribution-audit.ts:185-197）；协调员对照 C8（EUR 2 + undeclared 1 + undeclared 3）通过；单行未声明呈现逐字节不变，零金额未声明行列示为 undeclared 0 无误导（Astra 探针确认） |
| E-06 | FIXED | 披露标志按中位数呈现判定（split-audit.ts:508-509），零 pre 中位数比值不可计算 + 对称 missingEvidence 句（:504-506、:600）；协调员对照 C9（零 post 对称、已声明币种零 pre 不误披露）、C12（全未声明零 pre 带披露）通过。结论变化专项裁定见 §3；呈现矛盾另计 D-01 |
| E-07 | FIXED | 读码锚点间隙 definite/possible 改述（split-audit.ts:950-968、:1019-1043）、合并假设文本首锚点间隙说明（evidence.ts:150-160）；协调员对照 C10（第二锚点间隙改述、无间隙锚点保留 single-day）通过。记录假设通道的 single-day 残余（D-05）与混合间隙 possible 漏述（D-06）为同族新通道，另计 D 项 |
| F-04 | **PARTIALLY_FIXED** | E-03 联合呈现面已补齐（谓词与呈现共用函数）；残余：仅有 pre 价格时预期 post 中位数呈现（evidence.ts:118-121、split-audit.ts:515）依赖共同基础假设，但披露标志要求双侧中位数俱在（:508），披露缺失（D-03 复现）——同一披露契约的直接反例 |
| K-03 | **PARTIALLY_FIXED** | 门禁行集与公式可证性全域无新缺口（§5 矩阵）；证据陈述可证性仍有直接反例（D-01 自相矛盾、D-02 定日证伪、D-07 不可证明证伪） |

FIX10_REPORT §4「断言改写五处」复核（协调员 git diff 独立核实）：恰五处，均为 E-04 冲突句改述的必然结果，改写后仍逐字钉同一子句并新增行身份钉，强度增强。§5 五项偏离：① E-06 前提口径——专项裁定接受（§3），呈现矛盾另计 D-01；② E-07 假设文本同族扩展——接受（对照 C10 与 fix10 回归确认冲突定日变体不重复追加）；③ E-04 联合限制句点名——接受（原句逐字节保留 + 追加清单）；④ possible 集口径对齐——接受（记录与合并双路径同口径，协调员 C1/C10 确认双分句与 rowRefs）；⑤ e2e 噪声隔离——接受（协调员本轮 e2e 后已恢复截图与日志为父提交版本）；⑥ Codex 沙箱 EPERM——本轮 Astra 同现，授权重跑全绿，接受。

## 5. 陈述作用域抽查与回归抽查

Astra 7 点抽查 + 协调员 19 项复现/对照，覆盖任务书全部抽查面。

**正确**：间隙两集划分全域一致——definite（certain+可靠日期落入间隙，含恰在 ex-date）/possible（日期不可靠、或可靠日期落入间隙但归属不确定）/排除（可靠日期在间隙外、被删行动行），记录路径双句呈现（协调员 C1）、合并路径 rowRefs 双集齐全；联合区间完整性按联合作用域（三事件中间 unknown 双侧点名 C3、sibling 删行兜底抑制 C4、proven-negative 变体完整性句字面为真）；披露谓词与呈现分支共用 presentsJointEventAmount（prevClose 为零不呈现 C6、D 呈现而 multiplier 未知时金额间可比性已证无假设依赖）；币种冲突主句与联合句点名完整（universe 含端点价格行与非零金额行，零行正确排除 C7）；未声明行逐行列示与已声明小计边界正确（C8、单行逐字节不变、零行列示无误导）；结论保守性全程只降不升，错误 CONFIRMED 为 0；AA-01..AA-08 精确多重集一致（verify:fixtures 53 项全过、audit.test.ts 多重集断言全绿）；repro-r10 迁移 15 项仍绿且逐字节迁移；确定性序列化双跑字节一致（协调员 C11 含间隙场景，Astra 记录/合并混合间隙双跑一致，definite 按日期排序、possible 按遍历序，均为确定序）；性能门禁证明力未退化（fix-10 未触 perf.spec.ts，限额/min-of-3/manifest 行数/植入异常断言原样，e2e 重跑 18/18）。

**错误**：D-01（零中位数自相矛盾）、D-02（合并组合比值定日）、D-07（退化间隙不可证明）、D-03（pre-only 预期呈现无披露）、D-04（普通冲突误点名零行）、D-05（记录假设 single-day 残余）、D-06（混合间隙 possible 漏述）。错误集中在假设文本通道（记录/合并假设文本未与证据通道同步作用域）与谓词边界（双侧中位数前置、清单未过滤参与者）两面；门禁行集本身无缺口。

## 6. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r11_coordinator_run.txt`（7 缺陷断言失败、12 对照通过）与 `r11_astra_run.txt`（Astra 探针 21 passed / 6 failed）。

### 6.1 D-01 零中位数 finding 内比值呈现与不可计算陈述自相矛盾（Astra，协调员复现）

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/evidence.ts:103-105`（假设文本呈现 priceRatio）、`src/core/split-audit.ts:600`（missingEvidence「prevents computing the price ratio」）、`split-audit.ts:861-862`（假设商数计算）、`split-audit.ts:504-506`（检查侧比值 withheld）
- **问题**：零 pre 中位数时，同一 finding 假设文本称「the window-median close ratio is 0 (single-day ratio 2)」，missingEvidence 却称零中位数「prevents computing the price ratio」。两者指同一组中位数的同一商数，文本未区分算术可算与推断不可用，报告内自相矛盾。结论 INDETERMINATE 正确且披露存在，故非 P0；同 finding 自相矛盾按 R10 E-02 先例计 P1。
- **触发**：核心层 pre closes [0,0,100]、post [50,50,50]，记录 2:1。
- **期望**（§7.4、§8.2、K-03 契约）：同一商数表述一致——或明示「算术比值为 0 但零中位数不可用于因子推断」，或一致 withheld 数值呈现；missingEvidence 改述为 prevents judging 类措辞。
- **复现**：`repro-r11-coordinator.test.ts` D-cand-2；Astra `r11.test.ts` zero pre evidence agrees。fix10 回归 F10:304 明文接受并存，修复时须同步改写并说明。
- **修复方向**：零中位数句改述为「a zero pre-split median close is not a usable price observation, so the price ratio cannot be judged」类；假设文本在零中位数时或标注比值不可用于推断、或改呈现 medians 本身。

### 6.2 D-02 合并假设把组合比值定日到首腿日期（Astra，协调员复现）

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/evidence.ts:165-168`（「close moved by a split-like ratio of {priceRatio} on {eventDate}」）、`src/core/split-audit.ts:920-925,968-988`（合并 priceRatio 为窗口组合比值、eventDate 为首锚点日）
- **问题**：两腿合并跳变（100→50→25）时，假设文本称「X close moved by a split-like ratio of 4 on 2026-03-11」。03-11 当日收盘由 100 移至 50（比值 2），比值 4 的第二腿发生在 03-12；同 finding 逐锚点证据正确呈现两腿。组合比值被定日到首腿日期，时间陈述被输入与自身证据证伪。结论方向保守，故非 P0；证据陈述被输入证伪按 R10 E-01 先例计 P1。
- **触发**：Worker 路径 closes 100（至 03-09）、50（03-11）、25（03-12 起），无行动记录。
- **期望**（§6.2、§7.4）：组合窗口结果归属观察区间/合并假设（如「across the window ending …」或逐腿定日），首锚点日可作事件索引但不得断言组合移动发生在该日。
- **复现**：`repro-r11-coordinator.test.ts` D-cand-3；Astra `r11.test.ts` combined move is not dated to first leg。
- **修复方向**：多锚点合并时假设文本改述为区间归属（首腿日 + 组合比值跨窗口完成），单锚点保持原句逐字节。

### 6.3 D-07 幸存行恰在 ex-date 时仍称首个交易日不可证明（协调员）

- **严重度**：P1｜**状态**：CONFIRMED（Worker 路径复现；Astra 探针未覆盖此退化情形）
- **位置**：`src/core/split-audit.ts:328-345`（gapDroppedPriceRows 的 possible 集无条件收录日期不可靠行）、`split-audit.ts:518-540`（ACTION_RECORD 间隙改述与「cannot be proven」收尾）
- **问题**：幸存价格行恰在 ex-date 当日、且 affecting 集含日期不可靠被删价格行时，证据称「The first surviving usable price row on or after the ex-date is 2026-03-10. Dropped price data with unknown attribution (…) may fall between the ex-date and that row, so the first trading day in the supplied price data cannot be proven from the surviving rows.」幸存行本身即证明 ex-date 当日或之后的首个交易日为 ex-date；「between the ex-date and that row」在该行即 ex-date 行时为空区间。不可证明陈述被同证据项自身数据证伪。结论不受影响且方向保守，故非 P0；证据陈述被输入证伪按 E-01/H-03 先例计 P1。
- **触发**：Worker 路径记录 4:1 拆股 ex-date 03-10，幸存行 03-10 收盘 25，另有一行日期字段不可用（not-a-date）的被删价格行。
- **期望**（§6.2、§7.4）：首个幸存行日期等于 ex-date 时首个交易日已证，证据保留原句或仅点名 possible 行而不称不可证明；possible 集的「may fall between」措辞在间隙为空时不得使用。
- **复现**：`repro-r11-coordinator.test.ts` D-cand-1。
- **修复方向**：checkSplitWindow 在 firstPost.date === exDate 时不落入间隙改述分支（possible 行仍由 DROPPED 证据与 missingEvidence 点名）；或 gapDroppedPriceRows 在 end<=start 时 definite/possible 均空。

### 6.4 D-03 仅有 pre 价格时预期中位数呈现无假设披露（Astra，协调员复现）

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:508-509`（披露标志要求双侧中位数俱在）、`split-audit.ts:515`（expectedPostClose 仅依赖 pre 中位数）、`src/core/evidence.ts:118-121`（呈现 expected post-split median close）
- **问题**：全未声明窗口仅有 pre 价格时，假设文本呈现「expected post-split median close 25」（由三行未声明价格的中位数 100 除以因子 4 派生），报告 limitations 无共同基础假设条目。该派生数值依赖共同基础假设，谓词双侧前置漏掉 pre-only 呈现面。结论 INDETERMINATE 正确，故 P2（披露缺口，与 F-04 同类）。
- **触发**：核心层 pre closes [80,100,120] 全未声明，记录 4:1，无 post 价格。
- **期望**（§7.4、§11、F-04 裁定）：披露判定以「依赖假设的数值已呈现」为准——expectedPostClose 已呈现且窗口全未声明即披露。
- **复现**：`repro-r11-coordinator.test.ts` D-cand-4；Astra `r11.test.ts` pre-only expected median discloses basis。
- **修复方向**：标志条件改为 preMedianClose 已定义且（postMedianClose 已定义或 expectedPostClose 已呈现）；或以「任一中位数派生数值呈现」替代双侧条件。

### 6.5 D-04 普通金额冲突原因误点名零金额行（Astra，协调员复现）

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/core/distribution-audit.ts:604-610`（ordinaryAmountRows 未过滤参与者）、`distribution-audit.ts:180-183`（declaredCurrencyRows 不过滤零金额）、对照 `distribution-audit.ts:154-167,510-519`（currencyBasis/universe 正确排除零行）
- **问题**：现金 EUR 2 + USD 1 + GBP 0 时，主冲突句正确排除 GBP 零行，普通金额冲突原因却称「conflicting currencies: actions:actions.csv:2 (EUR), actions:actions.csv:3 (USD), actions:actions.csv:4 (GBP)」——零金额行按 F-03 币种不变性不参与计价基础，不能贡献于冲突失败，点名构成错误归属。门禁与结论正确，故 P2（归属精度）。
- **触发**：核心层 EUR 端点价格 + 现金 EUR 2、USD 1、GBP 0。
- **期望**（§6.3、§7.4、F-03 契约）：冲突清单只列参与行（participatesInCurrencyBasis 为真者），与主句 universe 口径一致。
- **复现**：`repro-r11-coordinator.test.ts` D-cand-5；Astra `r11.test.ts` ordinary excludes zero。
- **修复方向**：ordinaryAmountRows 清单生成前按 participatesInCurrencyBasis 过滤（或 declaredCurrencyRows 增加参与者过滤参数，主句与普通句同口径）。

### 6.6 D-05 记录假设文本仍称跨间隙比值为 single-day（Astra，协调员复现）

- **严重度**：P3｜**状态**：CONFIRMED
- **位置**：`src/core/evidence.ts:103-105`（「(single-day ratio …)」无条件呈现）、`src/core/split-audit.ts:873-890`（记录假设 singleDayRatio 跨间隙计算）
- **问题**：记录拆股间隙有被删行时，假设文本已正确限定「first observed in the surviving price rows … dropped price data dated 2026-03-10 … falls between the ex-date and that row」，紧接着仍称该跨间隙比值为「single-day ratio 4」。比值数值无误且间隙已在同句披露，故仅术语精度，计 P3。
- **触发**：Worker 路径记录 4:1，03-10 行坏数值被删，幸存 03-09/03-11。
- **期望**（§7.4、E-07 裁定）：gapDroppedPrices 非空时改述为相邻幸存行比值（如「surviving-row ratio」），与合并证据通道同口径。
- **复现**：`repro-r11-coordinator.test.ts` D-cand-6；Astra `r11.test.ts` recorded gap avoids single-day claim。
- **修复方向**：splitRecordHypothesisText 在 gapDroppedPrices 非空时把 single-day 改述为 previous-surviving-row 措辞。

### 6.7 D-06 合并锚点混合间隙说明漏 possible 集（Astra，协调员复现）

- **严重度**：P3｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:1023-1042`（definite 分支 else-if possible）、对照 `split-audit.ts:347-367`（droppedPriceGapText 双句支持）
- **问题**：锚点间隙同时含 definite 与 possible 删行时，rowRefs 双集齐全，但解释文本只述 definite 集（possible 分支为 else-if），与 rowRefs 及记录路径双句口径不一致。definite 陈述本身为真、possible 行仍被引用，故 P3（措辞完整性）。
- **触发**：Worker 路径合并跳变首锚点间隙含坏数值删行（definite）+ 日期不可靠删行（possible）。
- **期望**（§7.4、fix-10 两集裁定）：混合间隙双集均述（definite falls/fall + possible may fall），与记录路径同口径。
- **复现**：`repro-r11-coordinator.test.ts` D-cand-7；Astra `r11.test.ts` mixed merged gap explains possible too。
- **修复方向**：锚点解释改用 droppedPriceGapText 双句拼接（between 参数适配锚点间隙），definite/possible 独立成句。

## 7. 已查无发现项（避免误报）

以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §3/§4 与协调员对照组）：

- **fix-10 原始触发面**：E-01 冲突/坏数值双变体、E-02 sibling unknown、E-03 双变体、E-04 双审计可辨、E-05 双未声明行、E-06 披露、E-07 间隙改述——原始触发全部消除（残余为新通道 D-03–D-07）。
- **陈述作用域其余面**：间隙两集划分边界（恰在 ex-date、ex-date 前、间隙外可靠日期、被删行动行排除、多 definite 行 fall/falls）；联合完整性三事件与删行变体；谓词与呈现同集（prevClose 零、D-only、multiplier 不单独呈现）；冲突主句点名完整性；未声明列示边界（含零行）；同 finding 互斥扫描除 D-01/D-02/D-07 外无新互斥。
- **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r10 迁移 15 项全绿且逐字节迁移、断言改写五处属实；确定性序列化双跑一致；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 重跑 18/18）。
- **非缺陷观察（不计 D 项）**：perf 植入异常断言只要求拆股 finding 可见、不核对植入事件身份/状态——既有限制未退化（Astra 记录，属门禁加强候选非缺陷）；规格 §8.2 原文不在工作树，E-06 零分子规则按保守有效性决定记录（§3）。

## 8. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **证据自洽与定日（D-01、D-02、D-07，P1）**：零中位数表述统一（算术值与推断可用性分开表述，同步改写 F10:304 断言并说明）；合并假设组合比值改区间归属；firstPost.date===exDate 时不落间隙不可证明分支。回归须覆盖单锚点逐字节不变、零 post 对称、possible-only 非退化间隙对照。
2. **谓词边界（D-03、D-04，P2）**：披露标志覆盖 expectedPostClose 呈现面；冲突清单统一参与者过滤。
3. **术语与完整性（D-05、D-06，P3）**：记录假设 single-day 改述；合并锚点解释双集齐述。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify-privacy）并以本报告复现测试（`repro-r11-coordinator.test.ts` 与 Astra `r11.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 12，P0/P1=0 方可进 T014。

## 9. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round11.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round11.txt` | 复审完整输出原文（exit 0，47,496 tokens） |
| `evidence/review/r11.test.ts`、`vitest.r11.config.ts` | Astra 探针（迁移 15 + 新探针 12，协调员复跑 21 passed / 6 failed） |
| `evidence/review/repro-r11-coordinator.test.ts` | 协调员复现与对照（D-cand-1=D-07、D-cand-2=D-01、D-cand-3=D-02、D-cand-4=D-03、D-cand-5=D-04、D-cand-6=D-05、D-cand-7=D-06、C1–C12） |
| `evidence/review/vitest.repro-r11.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r11.config.ts`） |
| `evidence/review/repro_r11_coordinator_run.txt`、`r11_astra_run.txt` | 复现运行日志（协调员 7 缺陷失败/12 对照通过；Astra 21/6） |
| `evidence/review/gates_round11.txt`、`e2e_round11.txt` | 基线门禁日志（typecheck/build/verify:fixtures/verify-privacy 全 exit 0、unit 594/594、e2e 重跑 18/18） |

未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 D-01–D-06 经协调员读码 + 独立复现成立，D-07 为协调员独立发现（Astra 边界面未覆盖幸存行恰在 ex-date 的退化情形）；规格原文不在工作树，章节引用沿历轮报告，§8.2 零分子规则未能独立证实（按保守有效性决定记录）；e2e 首跑被 VM 重启中断于 16/18，重跑完整 18/18 并恢复截图/日志噪声为父提交版本；D-02 触发文本为 fix-10 前既有措辞，本轮首次被定日契约捕获。
