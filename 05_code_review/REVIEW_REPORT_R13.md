# P048 ActionAudit — T013 定向复审报告（Round 13）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `1e52bcb`（分支 `p048-r13`；fix-12 两 commit 已合并：`7f0e6a9`、`5cfda18`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——单次调用 exit 0 完整产出最终答复（51,692 tokens），无额度失败、无 cybersecurity-risk flag 拦截。Astra 裁定：C-01/C-03/C-04/D-05 FIXED、C-02/K-03 PARTIALLY_FIXED；新发现 B-01–B-03（P2×1、P3×2）；总评 GO。协调员逐条读码核实并以独立探针复现全部三条新发现，与 Astra 裁定完全一致 |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 13（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.2、§7.4（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如实记录此限制）；round 12 报告 `05_code_review/REVIEW_REPORT_R12.md`、修复报告 `05_code_review/FIX12_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round13.md` |
| 复审原始输出 | `evidence/review/astra_output_round13.txt`（exit 0，含最终答复）、`evidence/review/r13.test.ts` + `vitest.r13.config.ts`（Astra 探针 33 项，协调员复跑 20 passed / 13 failed，13 项失败与 B-01×10、B-02×2、B-03×1 一一对应） |
| 复现证据 | `evidence/review/repro-r13-coordinator.test.ts`（协调员 15 项：7 项缺陷断言失败——Q1–Q4=B-01、Q7/Q8=B-02、Q15=B-03；8 项对照通过——Q5/Q6/Q9–Q14）、`vitest.repro-r13.config.ts`、`repro_r13_coordinator_run.txt`、`r13_astra_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 58 files / 684 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（perf 两项在限内，首跑即过）（日志 `evidence/review/gates_round13.txt`、`e2e_round13.txt`；e2e 截图/日志噪声已恢复为父提交版本） |

**核实方法**：Astra 完成 6 条逐条裁定、逐腿判据裁量、三类量区分 6 点抽查、回归 4 点抽查与 33 项新探针。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了独立本地行为测试复现（断言规格正确行为，失败即复现缺陷）：B-01–B-03 均经复现确认，无 REJECTED。协调员独立核实：repro-r12 双迁移逐字节一致（cmp 两文件均 identical）；FIX12 §4 两处断言改写（fix10-regressions、repro-r10-coordinator 的 expectedPostClose 期望）经 git diff 核实仍钉同一契约点；`git diff fe698e0..1e52bcb --stat` 确认 perf 规格未被 fix-12 触及。

**Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。Astra 沙箱内首跑 fixture/unit 遇 oracle 子进程 EPERM（同历轮），授权重跑后 684/684 与 verify:fixtures 全过，协调员本机结果一致。

## 2. 总评：可进入发布冻结（GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 6 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（Astra B-01–B-03，协调员全部复现确认） | 0 | 0 | 1（B-01） | 2（B-02、B-03） |
| **合计（逐 ID 门禁计数）** | **0** | **0** | **1** | **2** |

6 条裁定汇总：FIXED 4（C-01、C-03、C-04、D-05）、PARTIALLY_FIXED 2（C-02、K-03）、NOT_FIXED 0。fix-12 的主线在原始触发上全部成立：单锚点定日移动改用锚点观测、窗口比值作窗口归属并标窗口范围；记录标签按测量区间判定、端点约定双侧正确；零中位数 expected withheld + 明示、披露口径自洽。残余集中在逐腿定性的判据强度：legIsSplitLike 只证明腿比值离候选比离无跳变更近，未叠加产品其余各处统一的 8% 容差，带宽内的腿（1.42/1.5/2.17/2.5/7.07/0.65 等）仍被定性为 split-like（B-01，P2）；记录/check 两路径的窗口比值未带窗口范围（B-02，P3）；合并证据的通用分组句对中性腿仍称 split-like jumps（B-03，P3）。

**GO 理由**：按 T013 验收标准（P0/P1 为 0 方可进 T014），当前候选 P0=0、P1=0，结论保守性全程未破（错误 CONFIRMED 仍为 0），三条残余均为定性/呈现精度类、数值与结论均正确。收敛轨迹：R11 P1×3 → R12 P1×1 → R13 P1=0。B-01 为最高优先级残余，建议以 fix-13 小修在 T014 冻结前后清理（见 §7），不阻断冻结。

## 3. 逐腿判据裁量（FIX12 §5②）

**裁定：legIsSplitLike 判据不足以支撑分类定性「split-like」——定性须叠加配置容差（priceTolerancePct 8%）或对容差外腿改中性措辞。Astra 与协调员一致。**

**(a) 判据证明范围。** `legIsSplitLike`（`split-audit.ts:714-716`）只证明腿比值在 log 空间离最近冻结候选比离 1.0 更近。最近正候选为 2，故比值刚过 √2≈1.4142 即通过——1.42 腿距候选 2 相对残差 29% 仍判 split-like。该判据证明的是「候选比无跳变更能解释」，不是「候选是足够接近的匹配」。

**(b) 与产品其余判据不一致。** 产品其余各处 split-like 匹配一律走相对容差：记录侧支持（`split-audit.ts:194-208`）、替代因子匹配（`:237-238`）、窗口候选门禁（`:1013`）均用 `withinRelativeTolerance`（默认 8%，`types.ts:104`）。组合跳变门禁（`:1025-1026`）的 log 距离比较只是叠加在容差门禁窗口比值之下的否决项，从不单独产生定性标签。逐腿标签是唯一只靠 log 距离比较定性的位置：同一比值 2.5 作窗口比值时通不过门禁（不产生 finding），作腿时却称 split-like——同 finding 内术语标准不一致。

**(c) 探针证据。** Astra 边界探针（合并 + 单锚点双形）：1.42/1.5/2.5/7.07/0.65 五档均被标 split-like（相对残差 29%/25%/16.7%/41.4%/30%），1.84/2.16（8% 边界）与 2 正确标 split-like，1.2/0.909 正确中性。协调员独立复现：Q1 合并腿 1.5、Q2 单锚点腿 2.17（8.5%）、Q3 三腿 2.5、Q4 反向腿 0.6667（33%）四形均失败复现；Q5 腿 1.9（容差内）与 Q6 腿 1.41（阈值下）对照通过。全部探针 finding 结论均为 SUSPECTED_ANOMALY，数值无误，故 P2（定性过强，C-02 同类）。

**(d) 候选归属无误。** 组合门禁对窗口候选比较、逐腿对自身最近候选比较，但文本括注的 candidate 明确挂在组合窗口比值之后（`evidence.ts:188-190`），不显式断言任一腿独立匹配该候选；括注位置保留，问题只在逐腿定性本身（B-01）。

**(e) 修复方向。** 逐腿定性改 `withinRelativeTolerance(ratio, nearestCandidate.ratio, priceTolerancePct)`（log 距离比较可保留为附加条件）；容差外腿改中性「close ratio」。注意 P5 钉死断言「further split-like ratio of 2.5」（`repro-r12-coordinator.test.ts:180`）须按新契约改写并说明（2.5 相对残差 16.7%，改判中性）。

## 4. 逐条裁定核实（6 条）

协调员核实结论：4 FIXED / 2 PARTIALLY_FIXED / 0 NOT_FIXED，与 Astra 一致。裁定口径沿用 R5–R12：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 B 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| C-01 | FIXED | 读码单腿定日改锚点比值 + 窗口比值窗口归属（evidence.ts:172-190）、窗口起止字段双 builder 填充（split-audit.ts:913-914、1315-1316）；协调员 Q14（间隙变体 4.24 定日）通过，迁移 P23/P24 与 fix12 两项回归（等值形/无间隙分歧形）全绿。窗口括注范围经 Q9 核实等于实际中位数行集（pre 首行至 post 末行，窗口大小 5） |
| C-02 | **PARTIALLY_FIXED** | 原始触发（0.909 腿无评分定性）已修复：P25 与 fix12 两项逐腿回归全绿，1.2/0.909 判中性（Q6 对照）。残余：判据未叠加容差，带宽腿仍被分类定性（B-01 四形复现）——同一「定性不得超出证明范围」契约的直接反例 |
| C-03 | FIXED | 读码测量区间集（split-audit.ts:902-903，`gapDroppedPriceRows(previous.date, current.date, false)`）与标签切换（evidence.ts:93）；P26 与 fix12 两项回归全绿；协调员 Q10（删行恰在 current 日 → single-day）通过，Astra 五形端点矩阵（previous 日/ ex-date 前/恰 ex-date/current 日/不可靠日期）全过，首日陈述区间保持分离 |
| C-04 | FIXED | 读码 expected withheld（split-audit.ts:513-517）与明示句（evidence.ts:123-124）；P3 与 fix12 两项回归全绿；协调员 Q11（零 pre 有 post 时披露仍成立）、Q12（零 post 对称形 expected 呈现 + missingEvidence）通过；pre-only 零 pre 无派生呈现不披露，与 D-01 口径一致 |
| D-05 | FIXED | C-03 修复后测量区间标签覆盖删行在 ex-date 前/恰在 ex-date/在 ex-date 后/不可靠日期四形（P17、P26、fix12 unknown 行回归、Astra 端点矩阵），R12 的 PARTIAL 残余消除 |
| K-03 | **PARTIALLY_FIXED** | 门禁行集与公式可证性全域无新缺口；证据陈述可证性残余三条（B-01 逐腿定性、B-02 窗口范围缺失、B-03 通用分组句），均为 P2/P3 呈现类，无数值或结论错误 |

FIX12_REPORT §4 两处断言改写复核（协调员 git diff 独立核实）：fix10-regressions 零 pre 时 expectedPostClose 期望改 `toBeUndefined()`（零 post 侧 `'50'` 不变）；repro-r10-coordinator `toBeDefined()` 改 `toBeUndefined()`，其 X-02 披露断言不变且仍通过。两处均仍钉同一契约点（withheld 新契约），强度不变。§5 五项偏离：① 窗口括注位置——接受（Q9 核实括注日期等于实际行集）；② 逐腿判据——裁量不接受为充分判据，计 B-01（§3）；③ C-04 withheld+明示双措——接受（Q11/Q12 与 P3 全绿，口径自洽）；④ C-03 端点约定——接受（Q10 与 Astra 端点矩阵双侧正确，previous/current 端点日删行不跨测量区间，时序上成立）；⑤ Codex 沙箱 EPERM——本轮 Astra 同现，授权重跑全绿，接受。

## 5. 三类量区分抽查与回归抽查

Astra 6 点抽查 + 协调员 15 项探针，覆盖任务书全部抽查面。

**正确**：窗口统计量/锚点观测区分在单锚点、合并、记录三路径成立——定日移动只由锚点观测陈述、窗口比值只作窗口归属、等值形两量角色仍可辨、间隙/无间隙双形正确（Q14、P23/P24、fix12 回归）；窗口括注日期等于实际中位数行集（Q9：窗口大小 5，pre 03-05..03-09、post 03-10..03-14 与 PRICE_RATIO 证据 rowRefs 10 行一致），邻居 ex-date 过滤后括注随过滤行集（Astra neighbors 探针）；single-day 标签按测量区间判定、端点约定双侧正确、首日区间分离（Q10、P26、Astra 五形矩阵，含删行恰在 previous 日保持 single-day 的时序成立性）；零中位数 withheld+明示与 D-01 口径一致——记录文本算术 0 保留加限定、check 文本 withheld 加明示、pre-only 零 pre 不披露、有 post 时披露成立、零 post 对称形正确、零量中位数按 §6.2 公式处理一致（Q11/Q12、P3、fix12 回归）；结论保守性全程只降不升，错误 CONFIRMED 为 0；AA-01..AA-08 精确多重集一致（verify:fixtures 全过）；repro-r12 迁移集 26 项 + Astra 15 项仍绿（协调员本机 684/684，迁移双 cmp 逐字节一致）；确定性序列化双跑一致（Q13 固定 createdAt 后字节相同，含合并腿与括注）；性能门禁证明力未退化（fix-12 未触 perf.spec.ts，限额/min-of-3/manifest 行数/植入异常断言原样，e2e 首跑 18/18）。

**错误**：B-01（逐腿定性判据弱于产品容差定义）、B-02（记录/check 路径窗口比值无窗口范围）、B-03（合并证据通用句对中性腿称 split-like jumps）。三条均为定性/呈现精度，数值与结论无误；门禁行集与公式层无缺口。

## 6. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r13_coordinator_run.txt`（7 缺陷失败/8 对照通过）与 `r13_astra_run.txt`（Astra 探针 20 passed / 13 failed）。

### 6.1 B-01 容差外腿被分类定性为 split-like（Astra，协调员复现）

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:714-716`（legIsSplitLike 仅 log 距离比较）、`split-audit.ts:1321-1324`（逐腿 splitLike 赋值）、`src/core/evidence.ts:175-182`（逐腿定性措辞）
- **问题**：腿比值离最近候选比离 1.0 更近即标 split-like，未叠加 8% 相对容差。合并腿 1.5（距候选 2 残差 25%）文本称「split-like ratio of 1.5 on 2026-03-10」；单锚点腿 2.17（8.5%）、三腿形 2.5（16.7%）、反向腿 0.6667（距 1/2 残差 33%）同然。同一比值作窗口比值时通不过容差门禁，作腿时却称 split-like，定性超出判据证明范围（判据只证明候选优于无跳变）。数值无误、结论 SUSPECTED 保守，故 P2（C-02 同类残余）。
- **触发**：Worker 路径合并形 pre 150×4、03-10 收盘 100、03-11 起 37.5（腿 1.5/2.6667，窗口比值 4）；单锚点形 pre 100,100,100,108.5、03-10 起 50（锚点 2.17，窗口比值 2）。
- **期望**（§6.2、§7.4）：逐腿定性叠加配置容差（相对残差 ≤ priceTolerancePct），容差外腿改中性「close ratio」；log 距离比较可保留为附加条件。
- **复现**：`repro-r13-coordinator.test.ts` Q1–Q4；Astra `r13.test.ts:76-89`（1.42/1.5/2.5/7.07/0.65 合并+单锚点十形）。
- **修复方向**：legIsSplitLike 改容差判据（或容差 + log 距离双条件）；P5 钉死断言「split-like ratio of 2.5」按新契约改写并说明；回归覆盖带宽五档与 8% 边界（1.84/2.16）。

### 6.2 B-02 记录与 check 路径窗口比值未带窗口范围（Astra，协调员复现）

- **严重度**：P3｜**状态**：CONFIRMED
- **位置**：`src/core/evidence.ts:101-128`（splitRecordHypothesisText、splitCheckHypothesisText 呈现窗口比值无范围）、`src/core/split-audit.ts:913-914`（记录 builder 已计算 windowStart/End 但文本未用）
- **问题**：记录路径文本称「the window-median close ratio is 4 (single-day ratio 4)」、check 路径称「the window-median close ratio is 1, expected post-split median close 25」，均未标窗口起止日期；无记录路径已带「(window … to …)」括注。窗口行集可由证据 rowRefs 还原（两形均保留全部行引用），不产生错误定日陈述，故 P3（呈现完整性，三类量区分在记录/check 路径未贯彻窗口范围信息）。
- **触发**：Worker 路径记录 4:1 ex-date 03-10、pre/post 各 4–5 行；check 形为同记录无锚点跳变的平坦序列。
- **期望**（§6.2、§7.4、fix-12 三类量裁定）：三路径窗口比值呈现均带实际中位数行集的窗口范围（记录 builder 已备字段；check 侧需在 SplitEventCheck 或文本生成点补窗口起止日期）。
- **复现**：`repro-r13-coordinator.test.ts` Q7/Q8；Astra `r13.test.ts:115-120`。
- **修复方向**：记录文本括注并入窗口范围；check 文本同款（checkSplitWindow 以 pre[0]/post[last] 填充窗口起止，pre/post 为空时不呈现范围）。

### 6.3 B-03 合并证据通用分组句对中性腿仍称 split-like jumps（Astra，协调员复现）

- **严重度**：P3｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:1062`（mergeNote 通用句）、`split-audit.ts:1076-1077`（合并时无条件附加）
- **问题**：合并 finding 中中性腿（1.2，假设文本正确称 close ratio）的 SINGLE_DAY_RATIO 证据说明称「Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)」。通用分组句把本组跳变统称 split-like，与同 finding 假设文本对该腿的中性定性相左，易读作该腿已获 split-like 资格。该句描述分组策略、不显式断言候选匹配，数值无误，故 P3（措辞精度）。
- **触发**：Worker 路径 pre 120×4、03-10 收盘 100（腿 1.2）、03-11 起 30（窗口比值 4）。
- **期望**（§6.2、§7.4）：合并含未获 split-like 资格的腿时分组句改中性措辞（如「adjacent close-ratio jumps …」），或逐腿按其 splitLike 资格选用措辞。
- **复现**：`repro-r13-coordinator.test.ts` Q15；Astra `r13.test.ts:121-126`。
- **修复方向**：mergeNote 按 cluster 内腿资格分流——全腿 splitLike 时保留现句，否则中性分组句。

## 7. 已查无发现项（避免误报）

以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §3/§4 与协调员对照组）：

- **fix-12 原始触发面**：C-01 间隙/无间隙/等值三形、C-02 原始 0.909 触发、C-03 删行 ex-date 前/恰在/后三形、C-04 UNADJUSTED/SPLIT_ADJUSTED/pre-only 三形——原始触发全部消除（C-02 残余为判据带宽 B-01）。
- **三类量抽查其余面**：窗口括注日期与实际行集一致（含邻居 ex-date 过滤形）；测量区间端点双侧正确（previous/current 端点日删行不跨区间、不可靠日期行保守判 surviving-row、previous==current 时记录锚点不可绑定）；零中位数全呈现点口径一致（含零量中位数按公式处理、币种未证时不呈现数值）；同 finding 互斥扫描除 B-01/B-03 外无新互斥（定日移动与锚点证据数值一致）。
- **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r12 双迁移逐字节 + 41 项全绿、断言改写两处属实；确定性序列化双跑一致；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 首跑 18/18）。
- **非缺陷观察（不计 B 项）**：perf 植入异常断言只要求拆股 finding 可见、不核对植入事件身份/状态——既有限制未退化（Astra 记录，属门禁加强候选非缺陷）；规格原文不在工作树，§6.2/§7.4 引用沿历轮报告；逐腿判据的容差叠加属实现一致性裁量（规格未单独规定逐腿标注算法），已按产品内统一定义裁定。

## 8. 后续建议（T013 复审不改源码）

1. **发布冻结**：P0/P1=0，满足 T014 进入条件，本轮总评 GO。
2. **fix-13 小修（建议冻结前或冻结期并行清理，不阻断）**：B-01 逐腿容差判据（改写 P5 钉死断言并说明）；B-02 记录/check 窗口范围括注；B-03 分组句中性化。修复后以本报告复现测试（`repro-r13-coordinator.test.ts` 与 Astra `r13.test.ts`）为回归集转绿迁入 `tests/unit/`，重跑全量门禁；因仅 P2/P3，可走定向复核而非整轮复审。

## 9. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round13.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round13.txt` | 复审完整输出原文（exit 0，51,692 tokens） |
| `evidence/review/r13.test.ts`、`vitest.r13.config.ts` | Astra 探针（33 项，协调员复跑 20 passed / 13 failed） |
| `evidence/review/repro-r13-coordinator.test.ts` | 协调员复现与对照（Q1–Q4=B-01、Q7/Q8=B-02、Q15=B-03，其余 8 项对照） |
| `evidence/review/vitest.repro-r13.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r13.config.ts`） |
| `evidence/review/repro_r13_coordinator_run.txt`、`r13_astra_run.txt` | 复现运行日志（协调员 7 缺陷失败/8 对照通过；Astra 20/13） |
| `evidence/review/gates_round13.txt`、`e2e_round13.txt` | 基线门禁日志（typecheck/build/verify:fixtures/verify-privacy 全 exit 0、unit 684/684、e2e 首跑 18/18） |

未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 B-01–B-03 经协调员读码 + 独立复现成立；Astra 未复跑浏览器 perf 套件（仅查断言与 diff），协调员本机 e2e 首跑 18/18 已补；规格原文不在工作树，章节引用沿历轮报告；逐腿容差判据为实现一致性裁量（§3e），规格未单独规定逐腿标注算法。
