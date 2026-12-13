# P048 ActionAudit — T013 定向复审报告（Round 12）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `1b09a5f`（分支 `p048-r12`；fix-11 两 commit 已合并：`9d5fb74`、`f50c078`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——单次调用 exit 0 完整产出最终答复（65,197 tokens），无额度失败、无 cybersecurity-risk flag 拦截。Astra 裁定：D-01/D-02/D-03/D-04/D-06/D-07/E-04/F-04 FIXED、D-05/K-03 PARTIALLY_FIXED；新发现 C-01–C-03（P1×1、P2×1、P3×1）。协调员逐条读码核实并以本地行为测试独立复现全部三条，另增 C-04 一条（协调员探针 P3，Astra 未覆盖的 check 文本通道），并把 C-01 作用域扩展到无间隙单锚点变体（探针 P24） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 12（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.2、§6.3、§7.4、§8.2、§11（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如实记录此限制）；round 11 报告 `05_code_review/REVIEW_REPORT_R11.md`、修复报告 `05_code_review/FIX11_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round12.md` |
| 复审原始输出 | `evidence/review/astra_output_round12.txt`（exit 0，含最终答复）、`evidence/review/r12.test.ts` + `vitest.r12.config.ts`（Astra 探针 15 项，协调员复跑 12 passed / 3 failed，3 项失败与 C-01–C-03 一一对应） |
| 复现证据 | `evidence/review/repro-r12-coordinator.test.ts`（协调员 26 项：5 项缺陷断言失败——P3=C-04、P23=C-01（间隙变体）、P24=C-01（无间隙变体）、P25=C-02、P26=C-03；21 项裁定验证/对照通过）、`vitest.repro-r12.config.ts`、`repro_r12_coordinator_run.txt`、`r12_astra_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 55 files / 635 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（perf 两项在限内，首跑即过）（日志 `evidence/review/gates_round12.txt`、`e2e_round12.txt`；e2e 截图/日志噪声已恢复为父提交版本） |

**核实方法**：Astra 完成 10 条逐条裁定、D-01 口径裁量、同 finding 自洽 7 点抽查、回归 4 点抽查与 15 项新探针。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了独立本地行为测试复现（断言规格正确行为，失败即复现缺陷）：C-01–C-03 均经复现确认，另以探针发现并复现 C-04（零 pre 中位数无锚点时 check 文本无限定呈现 expected post 中位数 0），无 REJECTED。协调员独立核实：repro-r11 协调员迁移逐字节一致（cmp）、Astra 迁移仅一行类型修正（`repro-r11-astra.test.ts:153` 两处 `!`）；FIX11 §4 唯一断言改写（fix10-regressions 零中位数句）强度增强；`git diff 280b90b..1b09a5f --stat` 确认 perf 规格未被 fix-11 触及。

**Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。Astra 沙箱内首跑 fixture/unit 遇 oracle 子进程 EPERM（同历轮），授权重跑后 635/635 与 verify:fixtures 全过，协调员本机结果一致。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 10 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（Astra C-01–C-03 + 协调员 C-04，全部复现确认） | 0 | 1（C-01） | 1（C-02） | 2（C-03、C-04） |
| **合计（逐 ID 门禁计数）** | **0** | **1** | **1** | **2** |

10 条裁定汇总：FIXED 8（D-01、D-02、D-03、D-04、D-06、D-07、E-04、F-04）、PARTIALLY_FIXED 2（D-05、K-03）、NOT_FIXED 0。fix-11 的主线在原始触发上全部成立：零中位数表述自洽（算术值与推断可用性分开表述）、合并组合比值逐腿定日、空区间守卫恢复首日已证陈述、expected 中位数披露谓词覆盖 pre-only 呈现、冲突点名统一参与者过滤、记录假设间隙改述、混合间隙双集齐述。残余集中在假设文本的定日/定性精度：单锚点假设仍把窗口中位数比值定日为当日实际移动（C-01，P1）；合并逐腿文本把未经逐腿评分的腿一律称 split-like（C-02，P2）；记录比值的 single-day 标签区间与锚点测量区间不一致（C-03，P3）；零中位数 check 文本无限定呈现派生 expected 值（C-04，P3）。

**阻断发布的直接理由**（已复现的证据过强，非推测）：单锚点无记录跳变中，前收盘 106、锚点收盘 25（实际幸存行比值 4.24），假设文本称「X close moved by a split-like ratio of 4 on 2026-03-11」——4 是窗口中位数比值（100/25），当日实际移动比值为 4.24，且同 finding 新增的 SINGLE_DAY_RATIO 证据正呈现 4.24；定日移动陈述被输入与同 finding 证据直接证伪（C-01）。按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R11 P0=0/P1×3 → R12 P0=0/P1×1；P1 残余为假设文本把窗口统计量当作定日观测的最后一层混淆，结论保守性全程未破（错误 CONFIRMED 仍为 0）。修复须另开全新会话（任务卡纪律），优先级见 §7。

## 3. D-01 口径裁量（FIX11 §5①）

**裁定：接受 fix-11 口径——算术比值 0 保留呈现但明示「cannot be judged as a split factor」满足证据自洽，不需要 withheld 数值形。Astra 与协调员一致。**

**(a) 三者一致。** 记录假设文本呈现「the window-median close ratio is 0」后紧跟「but the pre-split median close is 0 and is not a usable price observation, so the window-median ratio cannot be judged as a split factor」（`evidence.ts:103-111`）；missingEvidence 称零中位数「is not a usable price observation, so the price ratio cannot be judged」（`split-audit.ts:602-607`）；检查侧比值 withheld（`split-audit.ts:505-507`），结论 INDETERMINATE。三处对同一商数的陈述一致：算术可算（0/post=0）、推断不可用，无任何一句再称比值不可计算。协调员探针 P1（记录路径）、P2（零 post 对称）、P18（零比值 + 间隙组合括号）确认。

**(b) withheld 不必要。** 保留算术值并明示不可用于因子推断，与 R11 §6.1 第一方案一致，且比 withheld 保留了更多可核查信息（中位数商数本身可由读者复算）；自洽要求的是表述一致而非数值消失。

**(c) 残余通道另计 C-04。** 无锚点时浮现的 check 文本（`evidence.ts:115-126`）在零 pre 中位数时呈现「expected post-split median close 0」——该派生值由零中位数算出，却未带记录文本同款的不可推断限定。D-01 的比值矛盾本身已修复，故 D-01 判 FIXED，check 文本通道按新发现 C-04（P3）计。Astra 本轮将 check-only 路径判 PASS（比值呈现为 unavailable），未覆盖 expected 值呈现面；协调员探针 P3 复现后补计。

## 4. 逐条裁定核实（10 条）

协调员核实结论：8 FIXED / 2 PARTIALLY_FIXED / 0 NOT_FIXED，与 Astra 一致。裁定口径沿用 R5–R11：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 C 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| D-01 | FIXED | 读码记录文本零比值限定句（evidence.ts:103-111）、双侧 cannot-be-judged 句（split-audit.ts:602-607）、检查侧 withheld（:505-507）；协调员 P1/P2/P18 通过（记录/零 post 对称/零比值+间隙组合）。口径裁量见 §3；check 文本 expected 通道另计 C-04 |
| D-02 | FIXED | 读码 legs 构建（split-audit.ts:1291-1297 首腿日沿用 eventDate、逐锚点比值）与多腿文本（evidence.ts:170-181 逐腿定日 + 组合比值作窗口结果）；协调员 P4（两腿）、P5（三腿 2/2/2.5 组合 10）、P6（腿积 4 与窗口比值 5 分歧时 PRICE_RATIO 证据明示 median 基础）、P7（冲突定日变体走未证分支、不呈现腿比值）通过。单锚点通道的窗口比值定日为独立触发（前收盘≠pre 中位数），另计 C-01 |
| D-03 | FIXED | 读码披露标志（split-audit.ts:516-518：pre 已定义且 post 或 expected 已呈现且全未声明）、limitations 汇聚（audit.ts:216-218）；协调员 P11（UNADJUSTED pre-only）、P12（SPLIT_ADJUSTED pre-only）、P13（post-only 不披露）、P14（已声明不披露）通过 |
| D-04 | FIXED | 读码 declaredCurrencyRows 参与者过滤（distribution-audit.ts:180-182）、participatesInCurrencyBasis 仅排除零现金金额（:154-156，零收盘价格行仍为参与端点）；协调员 P15（普通原因排除 GBP 零行）、P16（联合区间全通道排除）通过 |
| D-05 | **PARTIALLY_FIXED** | 主通道成立：gapDroppedPrices 非空时标签改 surviving-row（evidence.ts:93-106），协调员 P17（删行在 ex-date）、P18 通过。残余：记录路径 gap 区间以 exDate 为起点（split-audit.ts:884），删行在 ex-date 之前、锚点测量区间跨越该删行时标签仍为 single-day（C-03 复现）——同一「跨间隙比值不得称 single-day」契约的直接反例 |
| D-06 | FIXED | 读码锚点解释 definite/possible 独立成句（split-audit.ts:1027-1061）、单锚点间隙非空发 SINGLE_DAY_RATIO 证据；协调员 P19（单锚点混合双句 + 双集 rowRefs）、P20（无间隙不发）、P21（多锚点混合 + merge note）通过 |
| D-07 | FIXED | 读码空区间守卫（split-audit.ts:331 `end <= start` 两集皆空）与首日陈述分支（:524-533）；协调员 P8（possible-only 在 ex-date：首日已证 + 删行仍被 DROPPED 证据点名）、P9（definite 删行恰在 ex-date）、P10（非退化间隙保留 cannot-be-proven）通过 |
| E-04 | FIXED | D-04 修复后冲突点名全通道统一参与者口径（主句 universe、普通原因、联合句同经 declaredCurrencyRows 过滤）；协调员 P15/P16 与迁移 C7 全绿，R11 的 PARTIAL 残余消除 |
| F-04 | FIXED | D-03 修复后披露谓词覆盖全部呈现面（双中位数、expected 呈现、INTERVAL_JOINT 逐事件呈现）；协调员 P11–P14 与迁移 C5/C6 全绿，R11 的 PARTIAL 残余消除 |
| K-03 | **PARTIALLY_FIXED** | 门禁行集与公式可证性全域无新缺口（§5 矩阵）；证据陈述可证性仍有直接反例（C-01 定日移动被输入证伪、C-02 逐腿定性超出证明、C-03 标签区间错位、C-04 派生值无限定呈现） |

FIX11_REPORT §4 唯一断言改写复核（协调员 git diff 独立核实）：fix10-regressions 零中位数期望句改 cannot-be-judged 形 + 新增「not a usable price observation」断言，仍钉同一子句且强度增强。§5 五项偏离：① D-01 呈现口径——裁量接受（§3），check 通道残余另计 C-04；② Astra 迁移一行类型修正——接受（diff 核实仅 `endpoints[0]!`/`[1]!` 两处非空断言，断言零改动）；③ D-06 单锚点证据新增——接受（P19/P20 确认间隙非空才发、rowRefs 含间隙行）；④ e2e perf 负载噪声——接受（本轮 e2e 首跑 18/18）；⑤ Codex 沙箱 EPERM——本轮 Astra 同现，授权重跑全绿，接受。

## 5. 同 finding 自洽抽查与回归抽查

Astra 7 点抽查 + 协调员 26 项复现/对照，覆盖任务书全部抽查面。

**正确**：逐腿定日多锚点面成立——两腿/三腿逐腿日期与逐锚点证据一致、组合比值作窗口结果不定日、冲突定日变体走未证分支不呈现腿比值、腿积与窗口中位数比值分歧时 PRICE_RATIO 证据明示 median 基础（P4–P7）；空区间守卫全域成立——possible/definite 删行恰在 ex-date 时首日已证、删行仍由 DROPPED 证据点名、非退化间隙保留 cannot-be-proven（P8–P10）；expected 披露谓词边界完整——UNADJUSTED/SPLIT_ADJUSTED pre-only 均披露、post-only 无派生呈现不披露、已声明不披露（P11–P14）；冲突点名零行排除完整——普通原因、主句、联合句全通道排除零现金行，零收盘价格端点行仍为参与者（P15/P16，Astra joint zero 探针确认）；混合间隙双集齐述单锚点新证据正确——definite/possible/混合/无间隙四形在单/多锚点均成立、rowRefs 含间隙行、无间隙不发（P19–P21）；结论保守性全程只降不升，错误 CONFIRMED 为 0；AA-01..AA-08 精确多重集一致（verify:fixtures 全过）；repro-r11 迁移集 19 项 + Astra 27 项仍绿（协调员本机 635/635，迁移逐字节/一行修正核实）；确定性序列化双跑一致（P22 含混合间隙多锚点，legs 按 cluster 序、definite 按日期序）；性能门禁证明力未退化（fix-11 未触 perf.spec.ts，限额/min-of-3/manifest 行数/植入异常断言原样，e2e 首跑 18/18）。

**错误**：C-01（单锚点窗口比值定日为实际移动）、C-02（逐腿 split-like 定性无逐腿评分）、C-03（记录标签区间错位）、C-04（零中位数 expected 值无限定）。错误集中在假设文本对「窗口统计量 / 锚点观测 / 首日区间」三者的混同——fix-11 修好了多锚点定日与首日区间，单锚点定日与记录标签区间仍用旧区间。门禁行集本身无缺口。

## 6. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r12_coordinator_run.txt`（5 缺陷断言失败、21 对照通过）与 `r12_astra_run.txt`（Astra 探针 12 passed / 3 failed）。

### 6.1 C-01 单锚点假设把窗口中位数比值定日为当日实际移动（Astra，协调员复现并扩展作用域）

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/evidence.ts:170-181`（单锚点句「moved by a split-like ratio of {priceRatio} on {eventDate}」）、`src/core/split-audit.ts:983-986`（priceRatio 为窗口中位数比值）、`split-audit.ts:1027-1059`（SINGLE_DAY_RATIO 证据呈现锚点实际比值）
- **问题**：单锚点无记录跳变中，前收盘 106 与 pre 中位数 100 不等时，假设文本称「X close moved by a split-like ratio of 4 on 2026-03-11」，而当日实际幸存行移动为 106→25（比值 4.24）；4 是窗口中位数比值（100/25）。间隙变体下同 finding 的 SINGLE_DAY_RATIO 证据正呈现 observed 4.24，与假设句同日数值直接冲突；无间隙变体（协调员 P24）同样把窗口比值定日为当日移动，仅因不发锚点证据而冲突不显形。结论 SUSPECTED 方向保守，故非 P0；定日移动陈述被输入证伪按 D-02 先例计 P1。fix-11 的「单锚点逐字节不变」回归场景中前收盘恰等于 pre 中位数，未覆盖分歧情形。
- **触发**：Worker 路径 closes 100,100,100,106（03-06..09），03-10 坏数值删行（间隙变体）或直接 03-10 起 25（无间隙变体），无行动记录。
- **期望**（§6.2、§7.4、K-03 契约）：定日移动使用锚点实际比值（prev 幸存收盘 → 锚点收盘），窗口中位数比值单独标识为窗口结果（如多锚点文本的 combined window ratio 形）；两值相等时现有句式可保留。
- **复现**：`repro-r12-coordinator.test.ts` P23（间隙变体）、P24（无间隙变体）；Astra `r12.test.ts:103` single date distinguishes median from anchor。
- **修复方向**：splitNoRecordHypothesisText 单锚点句改述为锚点比值定日 + 窗口比值窗口归属（legs 已备单腿数据：legs[0].ratio 即锚点比值）；回归须覆盖前收盘≠pre 中位数、无间隙、两值相等时文本可辨。

### 6.2 C-02 合并逐腿文本把未经逐腿评分的腿一律称 split-like（Astra，协调员复现）

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/core/evidence.ts:171-178`（逐腿「split-like ratio」措辞）、`src/core/split-audit.ts:809-811`（锚点仅要求移动超出 no-jump 容差）、`split-audit.ts:983-1002`（评分只在窗口/组合层）
- **问题**：合并候选中第一腿为普通价格移动（100→110，比值 0.909，距 1 比距任一冻结候选更近）时，文本称「moved by a split-like ratio of 0.9090909090909090909090909091 on 2026-03-10 and by a further split-like ratio of 4.4 on 2026-03-11, a combined window ratio of 4」。锚点检测只证明移动超出 8% no-jump 容差，评分只在窗口与组合层进行；逐腿 split-like 定性超出算法实际证明的范围。数值本身无误、结论保守，故 P2（定性过强）。该措辞为 fix-11 逐腿定日引入（修复前 split-like 只修饰组合比值）。
- **触发**：Worker 路径 pre 100×4，03-10 收盘 110，03-11 起 25，无行动记录。
- **期望**（§6.2、§7.4）：逐腿使用中性措辞（observed close ratio），split-like 定性只用于实际评分的层级（窗口/组合）；或逐腿评分后才予定性。
- **复现**：`repro-r12-coordinator.test.ts` P25；Astra `r12.test.ts:117` unscored leg。
- **修复方向**：legs 文本改中性措辞（「by a close ratio of …」），候选定性保留在 combined window ratio 与 candidate 括注；多腿回归（P4/P5 形）同步改写断言并说明理由。

### 6.3 C-03 记录比值在删行位于 ex-date 之前时仍称 single-day（Astra，协调员复现）

- **严重度**：P3｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:884`（记录路径 gap 区间以 `record.exDate` 为起点）、`src/core/evidence.ts:93`（ratioLabel 由 gapDroppedPrices 决定）
- **问题**：幸存行恰在 ex-date、删行位于 ex-date 之前（03-09 坏数值删行，幸存 03-08 与 03-10）时，锚点比值测量区间为 03-08→03-10、跨越被删观测，但 gap 区间 exDate→current.date 为空（D-07 守卫），假设文本仍称「(single-day ratio 4)」。首日陈述本身正确（03-10 为首个交易日，P26 控制断言通过），错误只在标签区间：single-day 标签应由锚点两端点区间决定，首日判定应保留 ex-date 区间，两区间不可混用。数值无误、结论保守，故 P3（术语精度，D-05 同族）。
- **触发**：Worker 路径记录 4:1 ex-date 03-10，03-09 行坏数值被删，幸存 03-08/03-10。
- **期望**（§7.4、D-05 裁定）：记录比值标签按 previous.date→current.date 区间内的删行判定；首日陈述区间不变。
- **复现**：`repro-r12-coordinator.test.ts` P26；Astra `r12.test.ts:77` pre-ex gap。
- **修复方向**：buildRecordedHypothesis 另以锚点区间（previous.date, current.date）计算标签用 gap 集，与首日 gap 集分离；回归覆盖删行在 ex-date 前/恰在 ex-date/在 ex-date 后三形。

### 6.4 C-04 零 pre 中位数无锚点时 check 文本无限定呈现 expected post 中位数 0（协调员）

- **严重度**：P3｜**状态**：CONFIRMED（核心层复现；Worker 路径零收盘行被校验删除、不可达）
- **位置**：`src/core/split-audit.ts:513-515`（expectedPostClose 由 pre 中位数派生）、`src/core/evidence.ts:123-126`（splitCheckHypothesisText 呈现 expected 值）
- **问题**：pre 收盘全零、无跳变锚点时，独立 check finding 文本称「the window-median close ratio is unavailable, expected post-split median close 0」。expected 0 由被同 finding missingEvidence 宣告为「not a usable price observation」的零中位数派生，呈现时未带记录文本同款的 cannot-be-judged 限定。fix-11 的 D-01 标准是「源自零中位数的数值保留呈现必须明示不可用于推断」，check 文本通道未贯彻该标准。结论 INDETERMINATE 正确且 missingEvidence 已披露中位数不可用，故 P3（呈现精度）。
- **触发**：核心层 pre closes [0,0,0]、post [50,50,50]，记录 2:1（UNADJUSTED 与 SPLIT_ADJUSTED 两形同现）。
- **期望**（§7.4、D-01 裁量）：pre 中位数为零时 expected 值或 withheld、或带不可推断限定呈现，与记录文本同口径。
- **复现**：`repro-r12-coordinator.test.ts` P3。
- **修复方向**：checkSplitWindow 在 preMedianClose 为零时不生成 expectedPostClose（披露标志的 expected 分支随之自然收窄，零中位数披露由 missingEvidence 承载）；或 check 文本在零中位数时给 expected 加限定。

## 7. 已查无发现项（避免误报）

以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §3/§4 与协调员对照组）：

- **fix-11 原始触发面**：D-01 记录/零 post/零比值+间隙三形、D-02 两腿/三腿/冲突定日三形、D-03 双 basis pre-only、D-04 普通/联合双通道、D-05 ex-date 删行形、D-06 单/多锚点混合形、D-07 possible/definite 在 ex-date 双形——原始触发全部消除（残余为新通道 C-01–C-04）。
- **自洽抽查其余面**：逐腿定日与逐锚点证据一致（腿积与窗口比值分歧时 median 基础明示）；空区间守卫与首日陈述双向正确；披露谓词边界完整（含币种未证时不呈现数值）；冲突点名参与者口径全通道一致（零收盘端点仍参与）；混合间隙四形双集齐述；同 finding 互斥扫描除 C-01/C-03/C-04 外无新互斥。
- **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r11 迁移 19 项逐字节 + Astra 27 项全绿、断言改写一处属实；确定性序列化双跑一致；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 首跑 18/18）。
- **非缺陷观察（不计 C 项）**：perf 植入异常断言只要求拆股 finding 可见、不核对植入事件身份/状态——既有限制未退化（Astra 记录，属门禁加强候选非缺陷）；规格原文不在工作树，§8.2 零分子规则沿 R11 裁定按保守有效性决定记录。

## 8. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **定日移动与窗口统计量分离（C-01，P1）**：单锚点假设句定日移动改用锚点比值、窗口比值作窗口归属；回归覆盖前收盘≠pre 中位数（间隙/无间隙双形）与两值相等形。注意 fix-11「单锚点逐字节不变」钉死断言须按新契约改写并说明（原场景两值相等，改写后文本应可辨地保持等价信息）。
2. **逐腿定性与标签区间（C-02 P2、C-03 P3）**：legs 文本改中性措辞（或逐腿评分）；记录标签 gap 区间改锚点端点区间、与首日区间分离。
3. **零中位数派生值（C-04，P3）**：pre 中位数为零时 withheld expected 或加限定，与记录文本同口径。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify-privacy）并以本报告复现测试（`repro-r12-coordinator.test.ts` 与 Astra `r12.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 13，P0/P1=0 方可进 T014。

## 9. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round12.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round12.txt` | 复审完整输出原文（exit 0，65,197 tokens） |
| `evidence/review/r12.test.ts`、`vitest.r12.config.ts` | Astra 探针（15 项，协调员复跑 12 passed / 3 failed） |
| `evidence/review/repro-r12-coordinator.test.ts` | 协调员复现与对照（P3=C-04、P23/P24=C-01、P25=C-02、P26=C-03，其余 21 项裁定验证/对照） |
| `evidence/review/vitest.repro-r12.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r12.config.ts`） |
| `evidence/review/repro_r12_coordinator_run.txt`、`r12_astra_run.txt` | 复现运行日志（协调员 5 缺陷失败/21 对照通过；Astra 12/3） |
| `evidence/review/gates_round12.txt`、`e2e_round12.txt` | 基线门禁日志（typecheck/build/verify:fixtures/verify-privacy 全 exit 0、unit 635/635、e2e 首跑 18/18） |

未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 C-01–C-03 经协调员读码 + 独立复现成立，C-04 为协调员独立发现（Astra 边界面未覆盖 check 文本 expected 呈现），C-01 作用域经协调员 P24 扩展至无间隙单锚点；规格原文不在工作树，章节引用沿历轮报告；C-01 的单锚点句式为 fix-11 前既有措辞，本轮因 fix-11 新增锚点证据与逐腿定日契约而被捕获。
