# P048 ActionAudit — T013 定向复审报告（Round 10）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `116c193`（分支 `p048-r10`；fix-9 两 commit 已合并：`ea917e1`、`40b9ae4`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——本轮单次调用 exit 0 完整产出最终答复（R9 的 workspace credits 耗尽已恢复），未被 cybersecurity-risk flag 拦截。Astra 裁定：F-01/F-02/F-03/F-05/F-06 FIXED、F-04/K-03 PARTIALLY_FIXED；新发现 E-01–E-04（P1×2、P2×2）。协调员逐条读码核实并以本地行为测试独立复现全部四条（E-01 另扩至坏数值变体），另增 E-05–E-07 三条（协调员探针 X-01–X-03） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 10（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 9 报告 `05_code_review/REVIEW_REPORT_R9.md`、修复报告 `05_code_review/FIX9_REPORT.md`、`docs/DATA_DICTIONARY.md`「Currency basis contract」节、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round10.md` |
| 复审原始输出 | `evidence/review/astra_output_round10.txt`（251,435 字节，exit 0，含最终答复）、`evidence/review/r10.test.ts` + `r10.config.ts`（Astra 17 项观察探针，协调员复跑 17/17 通过） |
| 复现证据 | `evidence/review/repro-r10-coordinator.test.ts`（协调员 15 项：9 项缺陷断言全部复现失败——E-01a、E-01b、E-02、E-03、E-03b、E-04、X-01、X-02、X-03；6 项对照 C1–C6 全部通过）、`vitest.repro-r10.config.ts`、`repro_r10_coordinator_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 50 files / 554 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed 首跑全过（perf 两项在限内，Astra 结束后机器空闲时运行）（日志 `evidence/review/gates_round10.txt`、`e2e_round10.txt`） |

**核实方法**：Astra 完成门禁行集矩阵 11 点抽查与 17 项观察探针。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：E-01（冲突与坏数值双变体）、E-02、E-03（Astra 变体 + UNKNOWN 语义 D 相加变体 E-03b）、E-04 均经复现确认；协调员另以三项探针发现并复现 E-05（未声明行求和呈现）、E-06（零中位数披露缺口，核心 API）、E-07（跨删行间隙的 single-day 措辞），无 REJECTED。协调员独立核实 FIX9_REPORT §4「断言改写四处」：git diff 显示恰四处单复数子串改写，强度不变；§3 迁移逐字性以 `git show 3837e8d:evidence/review/repro-r9-coordinator.test.ts` 与迁入文件 cmp 核对，逐字节一致。Astra 未独立核对规格哈希（工作树无规格原文，口径同 R8/R9，如实记录）。

**Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。R9 建议的「额度恢复后以同提示词补跑完整 Astra 复审」本轮已实现（R10 提示词即按 R9 建议结构编写）。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 7 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（Astra E-01–E-04 + 协调员 E-05–E-07，全部复现确认） | 0 | 2（E-01、E-02） | 3（E-03、E-04、E-05） | 2（E-06、E-07） |
| **合计（逐 ID 门禁计数）** | **0** | **2** | **3** | **2** |

7 条裁定汇总：FIXED 5（F-01、F-02、F-03、F-05、F-06）、PARTIALLY_FIXED 2（F-04、K-03）、NOT_FIXED 0。fix-9 的两条主线在原始触发上全部成立：合并窗口中间行（含 Worker 冲突删行通道）已进入币种门禁、间隙冲突删行定事件日而坏数值删行不移日；TOTAL 金额按真实分量依赖门禁；全未声明假设在单事件路径动态披露且完整性兜底句已限定；零金额退出币种参与者；session 与同族模板单复数成句；币种未证时假设措辞中性。门禁行集完整性矩阵（§4）全部计算点通过——本轮未发现参与行漏出门禁行集的情形。残余集中在证据陈述的作用域精度：记录拆股的「首个交易日」陈述未计入被删观测（E-01，P1）；联合区间 finding 的完整性兜底按单事件作用域判定、与联合结论作用域不一致（E-02，P1）；联合逐事件计算的假设依赖未纳入披露判定（E-03，P2）；已声明冲突不点名冲突行（E-04，P2）；未声明行被求和呈现为已证小计（E-05，P2）；零中位数时中位数比值呈现无披露（E-06，P3，核心 API）；跨删行间隙的 single-day 措辞（E-07，P3）。

**阻断发布的直接理由**（已复现的证据过强，非推测）：其一，ex-date 当日价格行被删（冲突或坏数值）时，记录拆股 finding 的 SPLIT.ACTION_RECORD 证据仍称「The first trading day on or after the ex-date in the price data is 2026-03-11」——所供价格数据中存在 03-10 观测，该陈述与输入直接矛盾（E-01）。其二，联合区间内 03-11 为 unknown 类别时，03-10 finding 的结论正确为 INDETERMINATE 且假设文本引用了该 unknown 分配，同一 finding 的 missingEvidence 却称「The distribution inputs and semantics declarations are complete.」——同一报告内自相矛盾（E-02）。两条均为证据陈述超出/违背输入可证明事实，按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R9 P0=0/P1×1 → R10 P0=0/P1×2；门禁覆盖面缺口已清零，残余转为证据作用域精度（联合作用域、删行观测定日、依赖判定覆盖面）。修复须另开全新会话（任务卡纪律），优先级见 §7。

## 3. 逐条裁定核实（7 条）

协调员核实结论：5 FIXED / 2 PARTIALLY_FIXED / 0 NOT_FIXED。裁定口径沿用 R5–R9：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 E 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。F 条按 R9 原始触发判定，K-03 按契约全域判定（证据行号与回归用例名见下表）。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| F-01 | FIXED | 读码 gateRows 并入 interior（split-audit.ts:879-885）、droppedCurrencyConflictRows 并入窗口门禁（split-audit.ts:183-191、451-456）、间隙冲突删行定日（split-audit.ts:896-904）、比值证据与 code 同步门禁（split-audit.ts:945-967）；协调员对照 C1（Worker 冲突中间行：INDETERMINATE、事件日 03-10、observedNote、单日比值 withheld）通过；迁移 F-01/F-01b 与 fix9 回归 9 项全绿。E-01 为独立的定日陈述缺陷（文本在 fix-9 前已存在，门禁本身正确），按口径另计 E 项 |
| F-02 | FIXED | 读码 computableKinds 移除全局 priceComparisonProven 前置、逐解释依赖行集币种门禁（distribution-audit.ts:661-681）；迁移 F-02/F-02b 与 fix9 回归（ROC/unknown 未声明保留 TOTAL、现金未声明对照）全绿；乘数全局门与结论门禁保留为既定保守口径。E-04（冲突点名）与 E-05（未声明求和呈现）为归属/呈现面独立问题，另计 E 项 |
| F-03 | FIXED | 读码 participatesInCurrencyBasis 跳过零金额行（distribution-audit.ts:154-167）、clusterAmountRows 同步过滤（distribution-audit.ts:504-508）；迁移 F-03 与 fix9 零金额四变体（含「仅零行声明时仍按全未声明假设」）全绿；零行不再被点名（undeclaredOrdinaryRows 经 currencyBasis 过滤） |
| F-04 | **PARTIALLY_FIXED** | 单事件路径成立：limitations 动态追加（audit.ts:216-223）、完整性兜底限定表述（distribution-audit.ts:169-173、split-audit.ts:433-437）、拆股假设明示句；协调员对照 C5（全未声明 CONSISTENT 披露 + 限定句）通过。残余：联合区间逐事件计算（INTERVAL_JOINT 的 D/multiplier 呈现）的假设依赖未纳入判定谓词（distribution-audit.ts:682-690），E-03 双变体复现——同一披露契约的直接反例 |
| F-05 | FIXED | 读码 sessionCoverageClauses 四处 + bar 模板按集合单复数（session-audit.ts:81-88、367-386、441-473）、evidence.ts session 假设文本三处（evidence.ts:351-361）、拆股/分配同族清扫；迁移 F-05 与 fix9 单复数回归全绿。残余清扫：`Split(s)`（distribution-audit.ts:870）为无计数泛称、动词与标签一致，不构成单数误用；`price row(s)` 复数标签裁量见 §5（接受，不计缺陷） |
| F-06 | FIXED | 读码未证变体中性改述（split-audit.ts:1016-1020、1094-1125）、evidence.ts 兜底句改「for this event」（evidence.ts:268）；迁移 F-06 与 fix9 双通道回归全绿；已证时措辞逐字节保留（含「the suspected split」仅出现在 priceCurrencyBasisProven 分支，split-audit.ts:1019、1095、1098） |
| K-03 | **PARTIALLY_FIXED** | 原始公式可证性触发与门禁行集全域核查通过（§4 矩阵）；证据完整性与陈述可证性仍有直接反例（E-01 定日陈述、E-02 完整性作用域、E-03 依赖披露、E-05 未声明求和） |

FIX9_REPORT §4「断言改写四处」复核（协调员 git diff 独立核实）：恰四处，均为单复数修复的必然结果，断言仍钉同一子句与行身份，强度不变。§5 五项偏离：① Worker 冲突删行并入门禁 + 间隙定日——接受（矩阵 §4 验证：冲突删行定日、坏数值不移日对照均成立；定日陈述的残余面另计 E-01）；② `price row(s)` 复数标签保留——裁量结论：接受，不计缺陷（复数场景下标签准确、单数误用已消除、R9 对照 C1 正则逐字锁定；改名属可选编辑清理）；③ F-04 依赖判定口径——部分接受，联合逐事件呈现面缺口另计 E-03（P2）；④ e2e 噪声隔离——接受（协调员本轮 e2e 后已恢复截图与日志为父提交版本）；⑤ Codex 沙箱 EPERM——本轮 Astra 沙箱首跑同现 oracle 子进程失败类、授权重跑 554/554，协调员本机全绿，接受。

## 4. 门禁行集完整性矩阵与披露自洽抽查

Astra 11 点矩阵 + 协调员 15 项复现/对照，覆盖全部公式/比值/中位数计算点。

**正确（矩阵通过）**：合并假设单日比值与 combinedJump——中间行未声明/USD/冲突三变体全 INDETERMINATE、code 与 SINGLE_DAY_RATIO/PRICE_RATIO 同步 withheld、中间行点名；记录窗口 pre/post 中位数——参与行未声明/异币种双侧门禁并点名；Worker CURRENCY_CONFLICT 删行——合并与记录双通道并入门禁、间隙冲突删行定事件日且 firstObservedDate 披露、坏数值删行不移日（H-05 对照保持）；拆股剥离——已知因子剥离的 m_dist 为无量纲量照常呈现、理论比较按端点+金额门禁 withholding、可靠类型坏比率删行使因子未知（协调员 C4）；分配联合乘积——第二事件金额/端点币种异常使双事件 INDETERMINATE 且无理论乘积、未声明行点名；分配分量依赖——ROC/unknown 未声明保留 TOTAL、依赖者 withheld；零参与者——零行不作废 EUR 相减与比较；累计链——理论链断链不重启、删行端点双链断裂（读码核实）；session 聚合——被删日线冲突与中间 intraday 缺失均 INDETERMINATE 并点名（intraday 无币种字段，schema 内无币种面）；分配区间内冲突删行——结论降级且 DROPPED_PRICE_ROW 点名（协调员 C3，m_observed 为同行因子比、无量纲，证据保留合理）；结论保守性全程只降不升，错误 CONFIRMED 为 0；AA-01..AA-08 精确集合一致；repro-r9 迁移 14 项仍绿且逐字节迁移；确定性序列化双跑字节一致（协调员 C6）；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 首跑 18/18）。

**披露自洽抽查**：全未声明假设的 limitations 动态披露在单事件与拆股路径成立（实际依赖判定：金额/乘数呈现、矛盾已证、多行纯小计、跨行相减四条件覆盖单事件呈现面）；finding 依赖假设且 missingEvidence 非空时不另加假设句的口径可接受（limitations 承载披露，Astra 单事件对照与协调员 C5 均确认）；完整性兜底句出现条件为 missingEvidence 为空且依赖时改限定表述——单事件作用域内自洽，联合作用域失效（E-02）；TOTAL 按真实分量依赖门禁成立（ROC/unknown 未声明不作废 TOTAL）；零金额币种不变性成立；`price row(s)` 字面标签裁量为接受（见 §3）；同 finding 证据互斥扫描：除 E-02（完整性句与假设文本引用 unknown 分配互斥）外无新互斥（矛盾可证与价格门禁并存、类别 unknown 与 ordinary 点名一致、剥离 unknown 与 mDistribution 缺省一致、联合区间 sibling 矛盾在 INTERVAL_JOINT 明示 negated 且 sibling finding 呈 FIELD_SEMANTICS_CONTRADICTION——协调员 C2 确认该变体完整性句成立：输入完整但与声明矛盾，「declarations are complete」字面为真，不计缺陷）。

**错误**：E-01（定日陈述）、E-02（完整性作用域）、E-03（联合呈现依赖披露）、E-04（冲突点名）、E-05（未声明求和）、E-06（零中位数披露）、E-07（single-day 跨间隙措辞）。错误集中在证据陈述作用域（联合 vs 单事件、幸存行 vs 所供观测）与披露判定覆盖面两面；门禁行集本身无缺口。

## 5. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r10_coordinator_run.txt`（9 缺陷断言失败、6 对照通过）。

### 5.1 E-01 记录拆股「首个交易日」陈述未计入被删观测（Astra，协调员复现并扩至坏数值变体）

- **严重度**：P1｜**状态**：CONFIRMED（冲突与坏数值双变体复现）
- **位置**：`src/core/split-audit.ts:472-482`（SPLIT.ACTION_RECORD 证据「The first trading day on or after the ex-date in the price data is {post[0].date}」，post 为幸存行集）、`src/core/evidence.ts:90-103`（记录假设文本「first observed on trading day {firstObservedDate}」同族）
- **问题**：ex-date 当日价格行被删（CURRENCY_CONFLICT 或坏数值）时，结论正确降级 INDETERMINATE 且删行被点名，但 ACTION_RECORD 证据仍称 03-11 为「价格数据中 ex-date 当日或之后的首个交易日」。所供价格数据中存在 03-10 观测（仅因币种冲突/数值不可用被拒），该陈述与输入直接矛盾。结论方向保守，故非 P0；但支持证据作出可被输入证伪的事实陈述，按证据陈述超出可证明事实计 P1。合并假设通道已由 fix-9 的 observedNote 正确披露同类间隙，记录通道未同步。
- **触发**：Worker 路径价格 03-07..09 EUR 100、03-10 USD 50（或 close=bad EUR）、03-11..13 EUR 25，记录 4:1 拆股 ex-date 03-10。
- **期望**（§6.2、§6.5、§7.4）：区分「首个幸存可用观测」与「所供数据中的首个交易日」；存在 [exDate, post0) 内被删价格行时，证据须限定为幸存行并承认更早的被拒观测（与合并通道 observedNote 同口径）。
- **复现**：`repro-r10-coordinator.test.ts` E-01a、E-01b；Astra `r10.test.ts` recorded gap。
- **修复方向**：checkSplitWindow 在 dropped 含日期落在 [exDate, post[0].date) 的价格删行时改述 ACTION_RECORD（first surviving usable price row + 点名被删行）；记录假设文本 firstObservedDate 措辞同步限定。

### 5.2 E-02 联合区间 finding 完整性兜底按单事件作用域判定（Astra，协调员复现）

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/distribution-audit.ts:461-463`（hasUnknownDistribution 按本组 actions）、`distribution-audit.ts:599-604`（clusterHasUnknown 按集群）、`distribution-audit.ts:691-694`（结论用 clusterHasUnknown）、`distribution-audit.ts:1188-1193`（unknown 句与完整性兜底用本事件 hasUnknownDistribution）
- **问题**：联合区间内 03-11 为 unknown_cash_distribution 时，03-10 finding 结论正确 INDETERMINATE、假设文本引用该 unknown 分配，但其 missingEvidence 为空而落入兜底「The distribution inputs and semantics declarations are complete.」——同一 finding 同时承认关键未知输入又称语义声明完整，自相矛盾。结论的联合作用域（R-03）与 missingEvidence 的单事件作用域不一致。结论保守，故非 P0；报告内自相矛盾的完整性陈述计 P1。
- **触发**：Worker 路径 EUR 价格 03-09/03-13，03-10 cash_dividend EUR 2，03-11 unknown_cash_distribution EUR 1，同区间。
- **期望**（§6.3、§6.5、§7.4）：联合判定的 missingEvidence 按联合作用域生成——任一成员事件的未知类别须在每个受影响 finding 点名（或至少抑制完整性兜底）。
- **复现**：`repro-r10-coordinator.test.ts` E-02；Astra `r10.test.ts` unknown sibling fallback。对照 C2 确认 sibling 矛盾变体不构成同类缺陷（输入完整、INTERVAL_JOINT 明示 negated）。
- **修复方向**：missingEvidence 的 unknown 类别句改按 clusterHasUnknown 判定并点名未知类别的 ex-date 与行；或完整性兜底增加联合作用域前置条件（集群任一成员存在未声明语义输入时不落兜底）。

### 5.3 E-03 联合逐事件计算的假设依赖未纳入披露判定（Astra，协调员复现双变体）

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/core/distribution-audit.ts:682-690`（commonCurrencyBasisAssumed 谓词四条件）、`distribution-audit.ts:888-895`（INTERVAL_JOINT perEvent 呈现 D 与 multiplier）、`src/core/audit.ts:216-223`（limitations 依赖任一检查标志）
- **问题**：全未声明联合区间内，03-11 金额缺失使 interpretations 全 withheld，但 INTERVAL_JOINT 仍呈现 03-10 的「D=2, multiplier=0.98」（priceComparisonProven 在全未声明下为真）。该乘数计算依赖共同基础假设，谓词四条件（interpretations 呈现、矛盾已证、多行小计、跨行相减）均不覆盖逐事件呈现：limitations 无假设条目、finding 无假设句。UNKNOWN 语义变体下 D=3（现金+资本利得跨类别相加）同理。数值在契约假设下正确、结论保守，故 P2（披露缺口，与 F-04 同类）。
- **触发**：核心层价格与金额全未声明，03-10 cash 2，03-11 cash 金额缺失，同区间（E-03b：UNKNOWN 语义 + 03-10 cash 2 + capGain 1）。
- **期望**（§7.4、§11、fix-9 裁定③）：凡呈现的计算依赖假设即披露——谓词须纳入 INTERVAL_JOINT 逐事件 D/multiplier 的呈现（任一事件呈现数值 D 或 multiplier 且 universe 全未声明）。
- **复现**：`repro-r10-coordinator.test.ts` E-03、E-03b；Astra `r10.test.ts` joint partial reliance。
- **修复方向**：commonCurrencyBasisAssumed 增加条件：joint 且任一 clusterEvent 将呈现数值 D 或 multiplier（与 perEvent 的呈现条件同集：cashCapGainComplete && subtractionComparable && 未被否定；multiplier 另需 priceComparisonProven）。

### 5.4 E-04 已声明币种冲突不点名冲突行（Astra，协调员复现）

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/core/distribution-audit.ts:1129-1132`（冲突句仅列币种集合）、`distribution-audit.ts:1133-1150`（未声明分支逐行点名，对照）
- **问题**：冲突分支 missingEvidence 仅称「Conflicting currencies (EUR, USD) prevent comparing amounts with prices.」，不标识哪行声明哪种币种。两个审计（USD 在金额行 vs USD 在端点价格行）产出逐字相同的 finding 数组，报告读者无法定位分歧来源。门禁与结论正确，故 P2（归属精度，与拆股侧冲突点名口径不一致）。
- **触发**：核心层审计 A：EUR 价格 + USD 现金 2；审计 B：EUR/USD 端点价格 + EUR 现金 2。
- **期望**（§7.4）：冲突句逐行点名参与行与其声明币种（与未声明分支及拆股窗口 CURRENCY_BASIS_UNPROVEN 同口径）。
- **复现**：`repro-r10-coordinator.test.ts` E-04；Astra `r10.test.ts` conflicting price versus action。
- **修复方向**：冲突句改述为逐行清单（amount/price row 身份 + 币种），ordinaryUncomputableReason 的 conflicting 分支同步点名。

### 5.5 E-05 未声明行被求和呈现为已证小计（协调员）

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/core/distribution-audit.ts:177-184`（currencyBreakdown 对未声明组求和）、`distribution-audit.ts:570-575`（presentCategory 非 comparable 时走 breakdown）
- **问题**：现金 EUR 2 + 未声明 1 + 未声明 1（同 ex-date）时，类别呈现为「EUR 2 + undeclared 2」。两行未声明币种彼此之间亦未证明同币种（全未声明共同基础假设在混合 universe 下不适用），「undeclared 2」陈述了一个未经证明的合计，与 G-02「类别总额只在已证同币种组内相加」契约不一致。结论 INDETERMINATE 且 ordinary 正确 withheld 并逐行点名，故 P2（呈现过强）。
- **触发**：核心层 EUR 价格 + 现金 EUR 2、未声明 1、未声明 1。
- **期望**（§6.3、§7.4、G-02 契约）：未声明行逐行呈现（或标注为未证合计），不得以单一小计数字呈现未证明同币种组的总和。
- **复现**：`repro-r10-coordinator.test.ts` X-01。
- **修复方向**：currencyBreakdown 的未声明组改为逐行列示（undeclared 1 + undeclared 1）或加「basis unproven」限定；已声明币种组求和不变。

### 5.6 E-06 零中位数时中位数比值呈现无假设披露（协调员）

- **严重度**：P3｜**状态**：CONFIRMED（核心 API 复现；Worker 路径经 validate.ts:27-31 以 NON_POSITIVE_PRICE 删行不可达）
- **位置**：`src/core/split-audit.ts:462-463`（commonCurrencyBasisAssumed 要求 price.observedRatio 已定义）、`split-audit.ts:196-214`（checkSide 在分母为零时 observedRatio 未定义）、`src/core/evidence.ts:90-103`（记录假设文本无条件呈现 priceRatio）
- **问题**：全未声明窗口 pre 中位数为 0（核心 API 零收盘行）时，checkSide 的 observedRatio 未定义使披露标志为 false，但记录假设文本仍呈现「window-median close ratio is 0 (single-day ratio 2)」——该中位数比值在共同基础假设下计算，报告无任何披露。结论 INDETERMINATE 正确，影响限核心 API 直接消费方且触发需零收盘行，故 P3。
- **触发**：核心层 pre closes [0,0,100]、post [50,50,50]，全未声明，记录 2:1。
- **期望**（§7.4、§11）：披露判定以「中位数比值已呈现」为准（含 priceRatio 呈现路径），不以 checkSide.observedRatio 的可定义性为准。
- **复现**：`repro-r10-coordinator.test.ts` X-02。
- **修复方向**：记录窗口标志改为「priceCurrencyBasisProven 且窗口全未声明且（observedRatio 已定义或 medians 已计算呈现）」；或以 medians 存在性替代 observedRatio 条件。

### 5.7 E-07 合并单日比值跨删行间隙仍称 single-day（协调员）

- **严重度**：P3｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:948-957`（SINGLE_DAY_RATIO 证据模板）、`split-audit.ts:738-760`（findAnchors 以幸存行相邻定义锚点）
- **问题**：合并簇首锚点的单日比值跨越被删行间隙（03-09 → 03-11，03-10 行因坏数值被删）时，证据仍称「Single-day close ratio into 2026-03-11」。比值本身是相邻幸存收盘之比，数值无误；finding 另有 DROPPED_ROWS 证据与 missingEvidence 点名删行，故仅该证据项的时间精度措辞过强，计 P3。
- **触发**：Worker 路径 closes 100,100,100,[03-10 close=bad 被删],50,25,25,25 EUR。
- **期望**（§7.4）：锚点间隙内存在被删价格行时，比值证据限定为相邻幸存行之比并注明间隙（与冲突间隙 observedNote 同口径）。
- **复现**：`repro-r10-coordinator.test.ts` X-03。
- **修复方向**：SINGLE_DAY_RATIO 模板在锚点两行之间存在被删价格行时改述（如「close ratio from the previous surviving row … across dropped price data」）。

## 6. 已查无发现项（避免误报）

以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §2/§4 与协调员对照组）：

- **fix-9 原始触发面**：F-01 中间行三变体与 Worker 通道、F-02 双变体、F-03 四变体、F-04 单事件四情形、F-05 单复数、F-06 双通道——原始触发全部消除（F-04 联合呈现面残余另计 E-03）。
- **门禁行集其余面**：记录窗口双侧门禁、剥离因子未知传播（类型不可靠与可靠坏比率双通道）、联合乘积门禁、累计链断裂、session 双通道降级、分配区间冲突删行降级与点名、不确定冲突删行（归属不可靠）按 possible 披露且结论降级——均与既定契约一致。
- **披露其余面**：内部可比组负值矛盾保留而价格比较 withheld；sibling 矛盾变体完整性句成立（对照 C2）；`price row(s)` 复数标签准确（裁量接受）；`Split(s)` 泛称无计数误用；同 finding 互斥扫描除 E-02 外无新互斥。
- **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r9 迁移 14 项全绿且逐字节迁移、断言改写四处属实；K-01 对齐可证性不退化；确定性序列化双跑字节一致；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 首跑 18/18）。
- **非缺陷观察（不计 E 项）**：币种未证窗口在原始比值不匹配候选时不生成假设 finding（无错误陈述，沿 R9 记录）；乘数全局 theoryBroken 门为既定保守口径，本轮不重裁；intraday schema 无币种字段，session 币种面以日线删行通道为限（Astra 记录，schema 扩展属产品决策非缺陷）。

## 7. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **证据陈述作用域统一（E-01、E-02，P1）**：记录拆股定日陈述计入 [exDate, post0) 内被删观测（限定幸存行 + 点名）；联合区间 missingEvidence 按联合作用域生成（sibling 未知类别点名并抑制完整性兜底）。回归须覆盖冲突/坏数值双变体与 sibling unknown/provenNegative 双变体对照。
2. **披露判定覆盖呈现面（E-03、E-04、E-05，P2）**：依赖谓词纳入 INTERVAL_JOINT 逐事件呈现；冲突句逐行点名币种；未声明组逐行呈现不求和。
3. **措辞精度（E-06、E-07，P3）**：披露标志以中位数呈现为准；single-day 比值跨间隙时限定措辞。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify-privacy）并以本报告复现测试（`repro-r10-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 11，P0/P1=0 方可进 T014。

## 8. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round10.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round10.txt` | 复审完整输出原文（251,435 字节，exit 0） |
| `evidence/review/r10.test.ts`、`r10.config.ts` | Astra 17 项观察探针（协调员复跑 17/17） |
| `evidence/review/repro-r10-coordinator.test.ts` | 协调员复现与对照（E-01a/b、E-02、E-03、E-03b、E-04、X-01=E-05、X-02=E-06、X-03=E-07、C1–C6） |
| `evidence/review/vitest.repro-r10.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r10.config.ts`） |
| `evidence/review/repro_r10_coordinator_run.txt` | 复现运行日志（9 缺陷断言失败、6 对照通过） |
| `evidence/review/gates_round10.txt`、`e2e_round10.txt` | 基线门禁日志（build/verify:fixtures/verify-privacy 全 exit 0、e2e 首跑 18/18） |

未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 E-01–E-04 经协调员读码 + 复现独立成立，E-05–E-07 为协调员独立发现；Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R9 报告与历史章节引用）；E-06 可达性限核心 API（Worker 经 validate 删行）；E-01 的坏数值变体为协调员扩围（Astra 触发为冲突变体，同一文本同根因）；协调员单测运行与 Astra 调用时段重叠，554/554 全过无负载 flake，e2e 在 Astra 结束后空闲运行首跑全过。
