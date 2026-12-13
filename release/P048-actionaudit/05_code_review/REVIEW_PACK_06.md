## 05_code_review/REVIEW_REPORT_R7.md (part 2/2)
SHA-256: 9343e85b0b17f14b61df05ee6db2d0ee0e9197b51477009cb88cc58516ecb8c6
Bytes: 28757
Lines: 182
Part: 2/2, lines 162-182

````text
0162| 1. **分配公式可证性维度补齐（H-01、H-02、H-06，P1）**：把本组金额完整性、相减同币种可比性、金额与价格可比性、语义有效性、金额类别完整性分别传递给公式生成与证据生成；provenNegativeDates 增加币种条件并改用现金+资本利得类别完整性；INTERVAL_JOINT 增加币种与语义有效性条件。补联合/单日币种冲突、双负值、可靠 ROC 被删交叉回归。
0163| 2. **删行影响范围与存在性收窄（H-03、H-04、H-05，P1）**：本组金额、联合区间、拆股因子、价格统计样本、异日 symbol 归属分别表达；usable-only 限定改用本组完整性触发；unknownOffDateOnly 独立 observed 与集合限定；SPLIT.DROPPED_ROWS 按角色拆分。回归须同时断言 observed、explanation、hypothesis、missingEvidence 四个输出字段。
0164| 3. **追溯性及呈现（H-07、H-08，P2/P3）**：certain 分支补子集身份；他日句式按行数单复数。
0165| 
0166| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r7-astra.test.ts` + `repro-r7-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 8，P0/P1=0 方可进 T014。
0167| 
0168| ## 8. 证据索引
0169| 
0170| | 文件 | 内容 |
0171| |---|---|
0172| | `evidence/review/astra_prompt_round7.md` | 复审提示词（入库） |
0173| | `evidence/review/astra_output_round7.txt` | 复审完整输出原文（422,927 字节，exit 0） |
0174| | `05_code_review/astra_final_round7.md` | 复审最终答复提取件（逐条裁定、互斥扫描、H-01–H-08、总评） |
0175| | `evidence/review/repro-r7-astra.test.ts` | Astra 新发现复现（H-01、H-02、H-03 拆股变体、H-04 A/B、H-05+对照、H-06、H-07、H-08） |
0176| | `evidence/review/repro-r7-coordinator.test.ts` | 协调员探针（C1/C2/C5 同根缺陷 + C3/C4/C6 对照） |
0177| | `evidence/review/vitest.repro-r7.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r7.config.ts`） |
0178| | `evidence/review/repro_r7_astra_run.txt` | Astra 复现运行日志（9 缺陷断言失败、1 对照通过；含协调员文件同跑记录） |
0179| | `evidence/review/repro_r7_coordinator_run.txt` | 协调员探针运行日志（3 缺陷断言失败、3 对照通过） |
0180| | `evidence/review/gates_round7.txt`、`e2e_round7.txt`、`perf_round7_rerun.txt`、`privacy_round7.txt` | 基线门禁日志（typecheck/test 429/build/verify:fixtures、e2e 首跑 17/18 含 perf 负载超限、perf 空闲重跑通过、verify-privacy） |
0181| 
0182| 未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R6 报告与历史章节引用）；Astra 未重跑浏览器性能测试（核查门禁源码与历史测量记录），协调员本轮 e2e 首跑 250k perf 因负载尖峰超限（min 8204ms）、空闲重跑通过（min 5934ms，50k min 1424ms），min-of-3 口径不变；loadSeq 真实浏览器时序本轮未重测（e2e flow 11 绿）；Astra 首轮全量测试因其执行环境限制出现 oracle 子进程 EPERM，解除限制后重跑 429/429（协调员本机复跑同为 429/429）。
````

## 05_code_review/REVIEW_REPORT_R8.md
SHA-256: 12d3a876359e4aa022be780861c605b0512d407d0e49fb98858881423a70d8ad
Bytes: 30569
Lines: 174

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 8）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `2b3cb6d`（分支 `p048-r8`；fix-7 两 commit 已合并：`eca485c`、`5184b0f`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 8（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 7 报告 `05_code_review/REVIEW_REPORT_R7.md`、修复报告 `05_code_review/FIX7_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round8.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round8.txt`（319,768 字节，exit 0，单次调用成功，未被 cybersecurity-risk flag 拦截）、`05_code_review/astra_final_round8.md`（提取的最终答复） |
0014| | 复现证据 | `evidence/review/repro-r8-astra.test.ts`（Astra 新发现 G-01–G-07 共 10 项：9 项缺陷断言全部复现失败、1 项 G-06 程序行为对照通过）、`repro-r8-coordinator.test.ts`（协调员探针 8 项：1 项缺陷复现、7 项对照通过）、`vitest.repro-r8.config.ts`、`repro_r8_astra_run.txt`、`repro_r8_coordinator_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 45 files / 462 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 18 passed（首跑全过，perf 两项在限内）；`node scripts/verify-privacy.mjs` exit 0（日志 `evidence/review/gates_round8.txt`、`e2e_round8.txt`） |
0016| 
0017| **核实方法**：协调员逐条阅读了 Astra 11 条裁定与 7 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：G-01（三变体：负值矛盾、误 CONSISTENT、误 CONFIRMED）、G-02（现金与 ROC 双变体）、G-03（核心 API）、G-04（核心 API）、G-05、G-07 均经复现确认，无 REJECTED；G-06 经读码与行为测试确认程序正确、缺陷在 FIX7_REPORT 文档口径。协调员另以 8 项探针独立抽查公式可证性矩阵（缺金额行限定、空币种相减、组内可比×价格冲突对照、ROC-only 联合 D、窗口外价格删行、窗口内价格删行对照、异日变体×可用现金记录、未知类型四类点名），1 项缺陷复现（C2 空币种相减证明矛盾，与 Astra G-01 同根，协调员探针在 Astra 输出完成前独立构造），7 项对照通过。协调员另独立核实 FIX7_REPORT §4「断言改写为零」：fix7 两 commit 对既有测试文件零修改（git diff 仅新增 fix7-regressions 与两迁移文件，迁移为 rename 零变更），与 Astra 的 git 比对一致。Astra 在临时副本中运行了自构造探针（38 组 Worker 输入、1 组核心层缺金额输入、5 组核心层跨区间检查）与完整基线（462/462），并以 git 比对独立核实断言零改写。Astra 注明工作树无独立规格文件，规格依据为 R7 报告与 `astra_final_round7.md` 保存的章节原文，未独立核对规格哈希（如实记录）；G-01 严重度依据本轮公式可证性契约，冻结规格若有明确空币种继承规则需据原文重裁——协调员查 `docs/DATA_DICTIONARY.md:125、139` 仅载 currency 为可选字段、无继承规则，与 Astra 判断一致。
0018| 
0019| **Codex 调用记录**：单次调用 exit 0，运行约 8 分钟，输出完整覆盖逐条裁定、公式可证性矩阵与回归抽查，未被 flag 拦截，无额度失败。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 11 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（Astra G-01–G-07，协调员 1 项同根探针并入 G-01） | 1（G-01） | 4（G-02–G-05） | 1（G-06） | 1（G-07） |
0027| | **合计（逐 ID 门禁计数）** | **1** | **4** | **1** | **1** |
0028| 
0029| 11 条裁定汇总：FIXED 10（H-01–H-08、J-04、K-02）、PARTIALLY_FIXED 1（K-03）、NOT_FIXED 0。fix-7 的修复在 R7 原始触发上全部成立：明确异币种相减与联合乘数门禁（H-01）经单日/联合/双原因并存抽查无反例；被否定理论联合呈现（H-02）经双否定、真实零组、单日区间抽查无反例；逐类别完整性与限定隔离（H-03/H-06）经四类作用域矩阵（日期×类型）抽查无反例；异日变体存在性收窄（H-04/J-04/K-02）经双通道并存、可靠 symbol 行并存抽查无反例；中位数样本归因（H-05）经行动删行/certain 价格删行/may-fall 价格行/窗口外删行四情形抽查无反例。残余全部落在**计价基础与公式分量的全域扩展面**：未声明币种被当作已证明同币种参与确定性公式与结论（G-01，P0——误 CONSISTENT 与误 CONFIRMED 均已复现）；类别总额在币种门禁之前已跨币种相加（G-02）；核心层缺金额零代入形成自相矛盾证据（G-03）；theoryBroken 只停乘数、未停 interpretations 的确定金额（G-04）；类型不可靠删行未传播至拆股剥离公式（G-05）。另有 FIX7_REPORT 真实零组口径错误（G-06，P2，程序正确）与单数删行模板单复数混用（G-07，P3）。
0030| 
0031| **阻断发布的直接理由**（均为已复现的错误结论或错误证据，非推测）：
0032| 
0033| 1. 价格 EUR、现金金额未声明币种 2、资本利得 EUR 1 时，结论为 CONSISTENT 且称「The distribution inputs and semantics declarations are complete」；现金改为 4 时结论为 CONFIRMED_INCONSISTENCY（G-01）——未声明币种与已声明币种共享计价基础从未被证明，两个方向的确定性结论均不可证。这是本轮唯一的错误结论方向缺陷，故 P0。
0034| 2. 同日现金 USD 2 + EUR 3 呈现 `cashDividend=5`，同 finding 同时声明「Conflicting currencies (EUR, USD) prevent comparing amounts with prices」（G-02）——类别合计在门禁之前已跨币种相加，且无金额↔币种对应关系。
0035| 3. 核心层可用现金记录缺金额时呈现 `cashDividend=0, ordinary=-3`，同一对象的 missingEvidence 同时称现金总额未知（G-03）——零代入使证据自相矛盾（正常 Worker 路径经 validate 删行不可达，核心 API 契约缺陷）。
0036| 4. 现金删行使理论不可算时，interpretations 仍返回确定的 `distributionAmount`（可用行小计），无有效性标记（G-04）——核心消费方读到不可证的确定 D（报告层 MATCH/MISMATCH 路径有乘数守卫，未全量泄漏至最终报告）。
0037| 5. 已知 2:1 拆股与类型不可靠删行并存时，剥离乘数呈现确定数值 1.96（G-05）——不可靠类型行可能是另一拆股记录，已知因子积不 provably 完整；结论 INDETERMINATE 方向正确，故 P1。
0038| 
0039| 按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R5–R7 P0=0 → R8 P0×1（P0 回升源于本轮矩阵把审查面扩展到未声明币种这一此前未系统覆盖的计价基础维度；根因仍是同一条：公式的每个输入分量必须可证，fix-7 只补齐了已声明币种冲突、语义有效性与类别完整性三维，未声明币种的继承资格与类别聚合的币种资格未建模）。修复须另开全新会话（任务卡纪律），优先级见 §7。
0040| 
0041| ## 3. 逐条裁定核实（11 条）
0042| 
0043| 协调员核实结论与 Astra 一致（10 FIXED / 1 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R5–R7：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 G 项；同一公式可证性契约仍有直接反例的判 PARTIALLY_FIXED。H 条按 R7 原始触发判定，K-03 按契约全域判定（证据行号与回归用例名见 `astra_final_round8.md` §1，此处记协调员核实方式）。
0044| 
0045| | ID | 裁定 | 协调员核实 |
0046| |---|---|---|
0047| | H-01 | FIXED | 读码 subtractionComparable 与三重门禁（distribution-audit.ts:479-511、576-580、739-744）；R7 原始触发仍绿；残余 G-01（空币种继承资格）、G-02（类别聚合币种资格）为独立输入维度，按口径另计 G 项，K-03 全域判 PARTIAL |
0048| | H-02 | FIXED | 读码 provenNegative 门禁与联合解释点名（distribution-audit.ts:505-508、737-787）；双否定/真实零组/单日抽查无反例；G-04（interpretations 金额有效性）为相邻呈现面，按口径另计 G 项 |
0049| | H-03 | FIXED | 读码逐类别 possibleDropped 与三处限定触发（distribution-audit.ts:464-498、698-711、804-814）；协调员探针 C4（ROC-only 联合 D）通过；G-05（类型不可靠行拆股因子传播）属拆股公式作用域，按口径另计 G 项 |
0050| | H-04 | FIXED | 读码 unknownOffDateOnly 分支与集合限定（split-audit.ts:852-889、909-923）；协调员探针 C7（异日变体×可用现金记录）通过 |
0051| | H-05 | FIXED | 读码 droppedWindowEvidence 角色拆分（split-audit.ts:281-312）；协调员探针 C5/C6（窗口外/窗口内价格删行）双对照通过 |
0052| | H-06 | FIXED | 读码类别完整性与逐类点名句（distribution-audit.ts:464-508、989-1006）；协调员探针 C8（未知类型四类点名）通过；G-03（核心层缺金额零代入）为核心 API 呈现面，按口径另计 G 项 |
0053| | H-07 | FIXED | 读码 certain 分支 droppedIdentities（distribution-audit.ts:612-623） |
0054| | H-08 | FIXED | 读码他日句式单复数（distribution-audit.ts:624-678）；外围模板单复数混用（G-07）为独立模板面，按口径另计 G 项 |
0055| | J-04 | FIXED | 读码异日分流与当日候选回落（split-audit.ts:852-923）；R6 A1/A2/B 与 R7 双触发仍绿 |
0056| | K-02 | FIXED | 六档与中位数范围复核无直接反例（Astra §2.5、协调员 C5/C6/C7） |
0057| | K-03 | **PARTIALLY_FIXED** | 原始公式可证性触发全对；空币种继承（G-01）、类别聚合币种资格（G-02）、核心层缺金额与 interpretations 金额有效性（G-03/G-04）、类型不可靠行拆股因子传播（G-05）五面仍有全域反例 |
0058| 
0059| FIX7_REPORT §4「断言改写为零」复核（协调员 git diff 独立核实 + Astra git 比对，一致）：fix7-1 无既有测试变更、仅新增 fix7-regressions 158 行；fix7-2 仅新增两迁移文件（rename 零变更）与 fix7-regressions 增补（expect 行零删除）。声明属实。§5 五项偏离：① interpretations 置空——原始场景接受（消费方 undefined 安全经读码确认），类别聚合残余 G-02；② 异日变体断言事件日无记录——接受（档位判定顺序使证伪前提成立，ragged 行不误入可靠异日证据）；③ DROPPED_ACTION 区间级改述——接受；④ e2e 噪声未入提交——接受；⑤ Codex 沙箱 oracle EPERM——接受（Astra 本轮独立复现同现象、沙箱外重跑 462/462，协调员本机同为 462/462）。另 FIX7_REPORT:20「真实零组（现金=资本利得）保留 D=0」口径错误（G-06）：TOTAL D = ordinary + capitalGain = cash，现金=资本利得时 ordinary=0 而 D=cash；真正的 D=0 是纯 ROC 组。程序与 F:92-104 测试正确，报告表述错误；本轮复审提示词沿用了该错误口径，协调员一并认领。
0060| 
0061| ## 4. 公式可证性矩阵汇总
0062| 
0063| Astra 七组矩阵（38 组 Worker 场景 + 核心层检查）+ 协调员 8 项探针，覆盖：币种冲突四呈现面（负值矛盾/乘数/D 合计/interpretations）、被否定理论联合与逐组呈现、ROC/现金/资本利得/未知分量传播、逐类别限定隔离、影响范围（中位数样本/usable-only/存在性）、同 finding 互斥扫描、结论保守性。
0064| 
0065| **正确（矩阵通过）**：明确异币种相减不证明负值、普通金额改述 not computable、冲突组 D 双 unknown 且完整组保留数值 D、interpretations 冲突时全缺省；被否定组双 unknown 并点名 ex-date、双否定复数点名、真实零组（纯 ROC）D=0 保留、ORDINARY_ONLY 不误触发否定门禁；仅 ROC 删行恢复可证矛盾且结论不误升、仅现金/仅资本利得不完整逐类点名、类型不可靠四类全受影响、Worker 缺金额行经 validate 删行归因正确；逐类别限定三处隔离（现金不完整不波及 ROC 限定、ROC 不完整不波及假设限定、本组完整不继承他组限定、可靠拆股删行不波及金额限定）；中位数四情形（行动删行无中位数断言、certain 价格删行保留确定句、may-fall 改述条件句、窗口外删行不触发）；异日变体双通道分开引用、日期名单只列 symbol 未决行、当日候选并存回落标准 unknown；累计理论链冲突后断开不重启；AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r7 迁移 16 项全绿且逐字迁移、断言零改写；K-01 对齐可证性不退化（csv.ts 未动）；确定性序列化双跑一致；性能门禁限额/min-of-3/manifest 行数未退化（e2e 首跑 18/18，perf 在限内）。
0066| 
0067| **错误**：G-01（未声明币种参与确定性公式与结论，含误 CONSISTENT/误 CONFIRMED）、G-02（类别总额跨币种相加）、G-03（核心层缺金额零代入自相矛盾）、G-04（interpretations 确定金额无有效性标记）、G-05（类型不可靠行未传播至拆股剥离）、G-06（FIX7_REPORT 零组口径错误，程序正确）、G-07（单数删行模板单复数混用）。错误集中在计价基础资格（空币种继承、类别聚合币种）与公式分量有效性（缺金额呈现、interpretations 金额标记、拆股因子完整性）两面；fix-7 已补齐的已声明币种冲突、语义有效性、类别完整性、影响范围四面无错误。
0068| 
0069| ## 5. 新发现明细
0070| 
0071| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r8_astra_run.txt`（G-01–G-07）与 `repro_r8_coordinator_run.txt`（C2 同根 + 7 对照）。
0072| 
0073| ### 5.1 G-01 未声明币种参与确定性公式及结论（Astra，协调员独立同根命中）
0074| 
0075| - **严重度**：P0｜**状态**：CONFIRMED（三变体复现：负值矛盾、误 CONSISTENT、误 CONFIRMED；协调员探针 C2 独立同根）
0076| - **位置**：`src/core/distribution-audit.ts:479-486`（subtractionCurrencies 忽略 undefined）、`distribution-audit.ts:500、505-508`（ordinary 与 provenNegativeDates）、`distribution-audit.ts:521-525`（区间 currencies 忽略 undefined）、`distribution-audit.ts:576-583、316-367`（theoryBroken 与结论）
0077| - **问题**：subtractionComparable 与 currencyConflict 都只统计已声明币种。价格 EUR、现金金额未声明币种、资本利得 EUR 时，集合只有 EUR，程序直接获得比较资格：现金 2 − 资本利得 3 证明 derivedOrdinary=−1 并断言记录与声明矛盾；现金 2、资本利得 1 时 TOTAL 期望 0.98 命中观测乘数，结论 CONSISTENT 并称输入完整；现金 4、资本利得 1 时结论 CONFIRMED_INCONSISTENCY。未声明金额与 EUR 金额/价格共享计价基础从未被证明（`docs/DATA_DICTIONARY.md:125、139` 仅载 currency 可选，无继承规则）。两个方向的确定性结论均不可证，故 P0。
0078| - **触发**：INCLUDES_CAPITAL_GAINS，价格 EUR（adj 98→100），`X,2026-03-10,cash_dividend,2,,,` + `X,2026-03-10,capital_gain_distribution,3,,,EUR`（矛盾变体）；现金 2/资本利得 1（CONSISTENT 变体）；现金 4/资本利得 1（CONFIRMED 变体）。
0079| - **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 契约）：未声明币种金额在无明确继承依据时不得与已声明币种金额相减、不得与已声明币种价格比较得出确定性结论；全部未声明、部分未声明、明确一致、明确冲突四情形须分别建模（全部未声明的共同基础假设须在数据字典明示）。
0080| - **复现**：`repro-r8-astra.test.ts` G-01 三项；协调员 `repro-r8-coordinator.test.ts` C2（价格 USD 变体）。
0081| - **修复方向**：先定币种继承契约并写入数据字典；subtractionComparable 与 currencyConflict 按契约处理 undefined（部分未声明时相减与价格比较均不可证，除非契约明示继承且继承对象唯一可证）。
0082| 
0083| ### 5.2 G-02 分类金额在币种门禁之前已经跨币种相加（Astra）
0084| 
0085| - **严重度**：P1｜**状态**：CONFIRMED（现金与 ROC 双变体复现；资本利得/unknown 类别同路径读码确认）
0086| - **位置**：`src/core/distribution-audit.ts:145-149`（amountOf 直接 sumDecimals）、`distribution-audit.ts:414-417、479-500、510`（聚合先于币种判定）、`distribution-audit.ts:693-697、804-814`（ACTION_RECORD 与 RETURN_OF_CAPITAL 呈现）
0087| - **问题**：amountOf 按 actionType 过滤后直接求和，币种判定发生在聚合之后。同日现金 USD 2 + EUR 3 呈现 `cashDividend=5`，ROC USD 2 + EUR 3 呈现 `returnOfCapital=5` 及 RETURN_OF_CAPITAL observed=5，资本利得与 unknown 类别同理；ORDINARY_ONLY 下 ordinary=5 同样跨币种合计。同 finding 同时声明币种冲突阻止金额与价格比较，且不给出金额↔币种对应关系。结论 INDETERMINATE 方向正确，故 P1。
0088| - **触发**：`X,2026-03-10,cash_dividend,2,,,USD` + `X,2026-03-10,cash_dividend,3,,,EUR` + `X,2026-03-10,capital_gain_distribution,1,,,USD`。
0089| - **期望**（§6.3、§6.5、§7.4、K-03 契约）：原始金额可按币种分别陈述；类别自身可比时才生成单一类别总额，不可比时保留分币种数值与 RowRef，相关派生普通金额禁止呈现。
0090| - **复现**：`repro-r8-astra.test.ts` G-02 双项。
0091| - **修复方向**：按类别×币种共同建模聚合；类别总额与 ordinary 的呈现条件增加类别自身币种可比性。
0092| 
0093| ### 5.3 G-03 核心层可用记录缺金额仍被零代入，形成相互矛盾的证据（Astra）
0094| 
0095| - **严重度**：P1｜**状态**：CONFIRMED（核心 API 复现；正常 Worker 路径经 validate.ts:133-136 删行不可达，如实记录）
0096| - **位置**：`src/core/distribution-audit.ts:145-149`（`?? new Decimal(0)`）、`distribution-audit.ts:464-471、500、510-511`（ordinaryComputable 不要求金额完整）、`distribution-audit.ts:691-711`（ACTION_RECORD 限定只看被删行）
0097| - **问题**：直接调用公开核心函数 checkDistributionEvents 并提供 cashAmount=undefined 的可用现金记录时，ACTION_RECORD 呈现 `cashDividend=0, ordinary=-3, capitalGain=3`，同一对象的 missingEvidence 同时称现金总额未知、一致性无法验证——缺失金额被零代入后与自述未知互斥。类别完整性已识别缺失，但 ordinaryComputable 与呈现限定未继承该约束。CorporateAction 类型允许 cashAmount 缺省，核心契约须处理，故 P1（可达性限核心 API 直接消费方）。
0098| - **触发**：核心层 INCLUDES，同日 cash_dividend（cashAmount=undefined）+ capital_gain_distribution 3。
0099| - **期望**（§6.3、§7.4、K-03 契约）：现金总额未知、资本利得 3 可证、普通金额未知；缺失不得当作零呈现，零/缺失/可用行小计须区分。
0100| - **复现**：`repro-r8-astra.test.ts` G-03。
0101| - **修复方向**：可用行缺金额传递至类别金额与普通金额的呈现条件（ordinaryComputable 增加金额完整性，ACTION_RECORD 限定覆盖缺金额情形）。
0102| 
0103| ### 5.4 G-04 theoryBroken 阻止了乘数，却仍向核心消费方返回不可证的 distributionAmount（Astra）
0104| 
0105| - **严重度**：P1｜**状态**：CONFIRMED（核心 API 复现）
0106| - **位置**：`src/core/distribution-audit.ts:188-203`（distributionAmount 无条件生成）、`distribution-audit.ts:576-580`（仅明确币种冲突时缺省）、`distribution-audit.ts:1036-1042`（DistributionCheck 返回）
0107| - **问题**：buildInterpretations 在 theoryComputable 判断之前无条件生成 distributionAmount。现金删行、未知类别删行、理论被否定、核心层缺金额四场景下理论乘数均正确缺省、累计链正确断开，但四种解释的 distributionAmount 仍是确定 Decimal（可用行小计或被否定理论的 D），无有效性标记、无「仅可用记录小计」限定。报告层 MATCH/MISMATCH 路径检查乘数，未全量泄漏至最终 JSON 报告；DistributionCheck 直接消费方读到不可证确定值，属核心公式证明力缺口，故 P1。
0108| - **触发**：核心层 C4、G3 + 同日可靠现金删行（四解释金额 1/4/7/4）；C2、G3 理论被否定（−1/2/5/2）。
0109| - **期望**（§6.3、§7.4、K-03 契约）：按每种解释真正依赖的分量控制确定性金额——完整性或语义有效性不满足时 distributionAmount 缺省；诊断小计如需保留须用含义明确的独立字段。
0110| - **复现**：`repro-r8-astra.test.ts` G-04。
0111| - **修复方向**：为每种解释定义金额依赖与语义有效性，distributionAmount 生成条件与 theoreticalMultiplier 对齐（币种冲突的既有缺省口径推广）。
0112| 
0113| ### 5.5 G-05 类型不可靠行动删行没有传播至拆股剥离公式（Astra）
0114| 
0115| - **严重度**：P1｜**状态**：CONFIRMED（复现）
0116| - **位置**：`src/core/distribution-audit.ts:1093-1097`（cashDropped/splitDropped 二分）、`distribution-audit.ts:571-572`（splitFactorUnknown）、`distribution-audit.ts:720-735`（SPLIT_FACTOR_STRIPPED 呈现）、`src/core/split-audit.ts:247-259`（拆股侧对类型不可靠行的保守处理）
0117| - **问题**：分配侧把类型不可靠删行全部划入 cashDropped，splitDropped 只接纳可靠已识别拆股类型；拆股侧对同一行保守认为可能影响拆股窗口。已知 2:1 拆股与 mistyped 删行并存时 splitFactorUnknown=false，剥离乘数呈现确定数值 1.96、假设文本称「distribution multiplier after stripping the in-interval split factor 1.96」，而 mistyped 行可能是另一拆股记录，已知因子积不 provably 完整。同 finding 的 DROPPED_ACTION 已引用该行，结论 INDETERMINATE 方向正确，故 P1。
0118| - **触发**：`X,2026-03-10,cash_dividend,2,,,USD` + `X,2026-03-10,mistyped,1,,,USD` + `X,2026-03-10,stock_split,,2,1,USD`（观测乘数 0.98）。
0119| - **期望**（§6.2、§6.3、§6.5、§7.4、逐字段可靠性契约）：类型不确定行同时传递给所有可能依赖该类型的公式；保留 mObserved，完整剥离结果标未知；累计链同步核查。
0120| - **复现**：`repro-r8-astra.test.ts` G-05。
0121| - **修复方向**：splitDropped 纳入类型不可靠行（按可靠日期/symbol 作用域判定），splitFactorUnknown 与剥离呈现继承该不确定性；与拆股侧可能性判断统一。
0122| 
0123| ### 5.6 G-06 FIX7_REPORT 对真实零组的定义与实际公式不符（Astra）
0124| 
0125| - **严重度**：P2｜**状态**：CONFIRMED（读码 + 行为测试确认程序正确、文档错误）
0126| - **位置**：`05_code_review/FIX7_REPORT.md:20`；对照 `src/core/distribution-audit.ts:158-168、742-744` 与 `tests/unit/fix7-regressions.test.ts:92-104`
0127| - **问题**：FIX7_REPORT 称「真实零组（现金=资本利得）保留 D=0」，实际 TOTAL D = ordinary + capitalGain = cash：现金 2、资本利得 2 时 ordinary=0、D=2、multiplier=0.98；F:92-104 中真正的 D=0 来自纯 ROC 组。程序与测试正确，报告口径错误，易使后续轮次引入错误零值断言。本轮复审提示词沿用了该口径，协调员一并认领。
0128| - **期望**（§6.3）：ordinary=0 与 TOTAL D=0 分列说明。
0129| - **复现**：`repro-r8-astra.test.ts` G-06（断言程序 D=2、ordinary=0，通过即证文档口径错误）。
0130| - **修复方向**：修正 FIX7_REPORT 表述（fix-8 报告中更正并注明），保留现有正确公式测试，补「ordinary=0、TOTAL D 非零」明确对照。
0131| 
0132| ### 5.7 G-07 修复后的他日子句外围仍混用单复数（Astra）
0133| 
0134| - **严重度**：P3｜**状态**：CONFIRMED（复现）
0135| - **位置**：`src/core/distribution-audit.ts:833-842`（DROPPED_ACTION）、`distribution-audit.ts:945-950`（missingEvidence 删行句）
0136| - **问题**：单条确定现金删行时 missingEvidence 为「1 dropped action row(s) falls in the interval and were dropped before the audit」——falls 与 were 在同一主语下单复数不一致，DROPPED_ACTION 同类。H-08 原始他日记录子句已修复，本项为外围独立模板问题，引用完整、无计数错误，故 P3。
0137| - **期望**（§7.4）：单数 row…falls…was dropped / 复数 rows…fall…were dropped，按行数成句。
0138| - **复现**：`repro-r8-astra.test.ts` G-07。
0139| - **修复方向**：intervalCoverageText 与两处模板按 dropped.length 选择单复数动词。
0140| 
0141| ## 6. 已查无发现项（避免误报）
0142| 
0143| 以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round8.md` §2、§5 与协调员探针对照组）：
0144| 
0145| - **fix-7 原始触发面**：H-01 明确异币种相减与联合乘数、H-02 被否定理论有效事件呈现、H-03 完整组误限定、H-04 异日变体 observed 与 only 范围、H-05 中位数样本误述、H-06 ROC 删行抹去可证事实、H-07 certain 分支身份、H-08 他日单数句式——原始触发全部消除。
0146| - **公式可证性已补齐面**：币种冲突时 interpretations 的 undefined 消费（MATCH/MISMATCH/资本利得 verdict/累计链无零回落）；双负值组各自点名；仅 ROC 删行恢复矛盾不误升结论；逐类别作用域四情形（他日 certain 排除、日期不可靠保守波及、同类精确作用、类型不可靠四类全受）；三处 usable-only 限定隔离；异日双通道与日期名单收窄；累计理论链冲突后断开不重启、观测链只用可比价格因子。
0147| - **影响范围面**：中位数四情形（行动删行/certain 价格删行/may-fall 价格行/窗口外删行）与两处调用点一致；存在性六档措辞与引用；未提供/不可用/被删文件区分。
0148| - **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r7 迁移 16 项全绿且逐字迁移、断言零改写；K-01 对齐可证性不退化；确定性序列化双跑字节一致；性能门禁限额/min-of-3/manifest 行数未退化（e2e 首跑 18/18 通过）。
0149| - **非缺陷观察（不计 G 项）**：Astra 建议补充大量行动组/删行的独立性能样本并保存原始 attempts——属证明力增强建议，无证据表明该路径违反限额；DROPPED_ACTION 区间级措辞在 ROC-only 情形可进一步点名未知对象，属措辞精度建议。
0150| 
0151| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0152| 
0153| 1. **统一金额计价基础（G-01、G-02，P0/P1）**：先定币种继承契约（全部未声明/部分未声明/明确一致/明确冲突四情形，全部未声明的共同基础假设写入数据字典），再将币种资格检查前移至类别聚合阶段——类别总额、普通金额、理论 D 与最终结论使用同一币种资格标准；部分未声明金额在无可证继承时不得进入确定性公式与结论。补空币种三变体（矛盾/CONSISTENT/CONFIRMED 方向）、四类别混币聚合、ORDINARY_ONLY 混币回归。
0154| 2. **统一公式分量完整性（G-03、G-04，P1）**：覆盖 Worker 与核心 API——每个派生金额区分完整值、可用行小计、未知值与已被语义否定的解释；ordinaryComputable 与呈现限定继承金额完整性；interpretations 的 distributionAmount 与 theoreticalMultiplier 同条件缺省（或独立小计字段）。补核心层缺金额、删行/否定/未知类别四场景的金额有效性回归。
0155| 3. **类型不可靠行拆股因子传播（G-05，P1）**：统一拆股审计与分配审计对未知行动类型的可能性判断；覆盖已知拆股与不确定拆股候选并存时的剥离结果与累计链。回归须同时断言 SPLIT_FACTOR_STRIPPED、假设文本与 mDistribution 三处。
0156| 4. **公式说明与外围模板（G-06、G-07，P2/P3）**：更正 FIX7_REPORT 零组口径（ordinary=0 与 TOTAL D=0 分列）；删行模板按行数单复数。
0157| 
0158| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r8-astra.test.ts` + `repro-r8-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 9，P0/P1=0 方可进 T014。
0159| 
0160| ## 8. 证据索引
0161| 
0162| | 文件 | 内容 |
0163| |---|---|
0164| | `evidence/review/astra_prompt_round8.md` | 复审提示词（入库） |
0165| | `evidence/review/astra_output_round8.txt` | 复审完整输出原文（319,768 字节，exit 0） |
0166| | `05_code_review/astra_final_round8.md` | 复审最终答复提取件（逐条裁定、公式可证性矩阵、G-01–G-07、总评） |
0167| | `evidence/review/repro-r8-astra.test.ts` | Astra 新发现复现（G-01 三变体、G-02 双变体、G-03、G-04、G-05、G-06 对照、G-07） |
0168| | `evidence/review/repro-r8-coordinator.test.ts` | 协调员探针（C2 同根缺陷 + C1/C3/C4/C5/C6/C7/C8 对照） |
0169| | `evidence/review/vitest.repro-r8.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r8.config.ts`） |
0170| | `evidence/review/repro_r8_astra_run.txt` | Astra 复现运行日志（9 缺陷断言失败、1 对照通过） |
0171| | `evidence/review/repro_r8_coordinator_run.txt` | 协调员探针运行日志（1 缺陷断言失败、7 对照通过） |
0172| | `evidence/review/gates_round8.txt`、`e2e_round8.txt` | 基线门禁日志（typecheck/test 462/build/verify:fixtures/verify-privacy、e2e 首跑 18/18） |
0173| 
0174| 未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R7 报告与历史章节引用）；G-01 的 P0 定级依据公式可证性契约与数据字典无继承规则的核查，冻结规格原文若另有空币种继承条款须据原文重裁（协调员已查数据字典无此条款）；Astra 未重跑浏览器性能测试（核查门禁源码与历史测量记录），协调员本轮 e2e 首跑 18/18 通过、perf 两项在限内；G-03/G-04 的可达性限于核心 API 直接消费方，正常 Worker 路径不可达（G-03 经 validate 删行、G-04 经报告层乘数守卫），已在明细中注明；Astra 首轮全量测试因其沙箱 oracle 子进程 EPERM 出现 23 失败，沙箱外重跑 462/462（协调员本机复跑同为 462/462）。
````

## 05_code_review/REVIEW_REPORT_R9.md
SHA-256: 54a0766d53aef34ed1d383e01a0f4dcee91a65919cd221e73999bd4b89e83fa8
Bytes: 29426
Lines: 149

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 9）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `cfb8296`（分支 `p048-r9`；fix-8 两 commit 已合并：`27794e4`、`c71886c`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——**额度中断**：单次调用运行约 4 分钟、消耗 105,324 tokens 后以 `Your workspace is out of credits` 终止（exit 1），未产出最终答复；Astra 已完成的工作（57 场景观察探针、聚焦测试 51 项、迁移逐字核实、两个边界线索）由协调员抢救并逐项核实，逐条裁定与新发现由协调员读码 + 本地行为测试完成（见下「核实方法」）。未被 cybersecurity-risk flag 拦截 |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 9（驱动复审、抢救 Astra 部分产出、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 8 报告 `05_code_review/REVIEW_REPORT_R8.md`、修复报告 `05_code_review/FIX8_REPORT.md`、`docs/DATA_DICTIONARY.md`「Currency basis contract (fix-8)」节、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round9.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round9.txt`（305,498 字节，exit 1，额度耗尽终止；含 Astra 全部中间命令与两条进度陈述，无最终答复）、`evidence/review/astra_probe_round9.test.ts`（Astra 57 场景观察探针源码，协调员从其临时副本抢救）、`evidence/review/astra_probe_summary_round9.md`（协调员对 Astra 探针结果 r9.json 的机械提取） |
0014| | 复现证据 | `evidence/review/repro-r9-coordinator.test.ts`（协调员 14 项：8 项缺陷断言全部复现失败——F-01、F-01b、F-02、F-02b、F-03、F-04、F-05、F-06；6 项对照 C1–C6 全部通过）、`vitest.repro-r9.config.ts`、`repro_r9_coordinator_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 48 files / 513 tests（首跑 512 过 + 1 项 validate 250k 超时失败——与 Codex 并发负载同现、Astra 沙箱同测亦失败；机器空闲后单跑该文件 14/14 通过，净 513/513）；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（首跑全过，perf 两项在限内）（日志 `evidence/review/gates_round9.txt`、`e2e_round9.txt`） |
0016| 
0017| **核实方法**：Astra 在临时副本中完成了 57 组观察场景（分配侧 52 组核心层场景 + 拆股侧 equal/partial/conflict/blank 四情形 × recorded/hypothesis/Worker/no-record 四通道 + 合并跳变 1 组）、聚焦测试（repro-r8 迁移 + fix8 回归 51 项全过、两迁移文件与 R8 证据逐字节一致），并在终止前留下了两个边界线索（合并跳变中间价格行币种；日期可靠、symbol 不可靠删行对区间解释金额的影响）。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：F-01（未声明与 USD 双变体）、F-02（ROC 与 unknown 双变体）、F-03、F-04、F-05、F-06 均经复现确认，无 REJECTED；Astra 的 merged 探针本身即 F-01 的独立复现（中间行未声明币种、结论 SUSPECTED_ANOMALY + SPLIT_LIKE_JUMP_NO_RECORD）。Astra 线索二（symbol 不可靠删行）经协调员读码与对照 C3 确认行为正确（本日金额保留、区间乘数 withheld、措辞分开引用）。协调员另以 6 项对照探针抽查价格未声明、内部可比组、作用域保留、确定性序列化、可靠现金删行不误触发剥离未知、ROC 缺金额依赖对照，全部通过。协调员独立核实 FIX8_REPORT §4「断言改写 1 处」：git diff 显示仅 `repro-r4-coordinator.test.ts:177` 一处 `fall`→`falls`（含注释行），强度不变；§3 迁移逐字性与 Astra 的 cmp 核对一致；csv 解析器（`src/io/csv.ts`）在 fix-8 两 commit 中未动。Astra 未独立核对规格哈希（工作树无规格原文，口径同 R8，如实记录）。
0018| 
0019| **Codex 调用记录**：单次调用 exit 1（额度耗尽，非 flag 拦截）。额度恢复后建议以同一提示词补跑 Astra 完整复审作为形式复核；本报告的裁定与发现均已由协调员以代码证据 + 复现独立成立，不依赖 Astra 最终答复。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 8 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（协调员 F-01–F-06，其中 F-01 源于 Astra 边界线索并经其 merged 探针独立复现） | 0 | 1（F-01） | 2（F-02、F-04） | 3（F-03、F-05、F-06） |
0027| | **合计（逐 ID 门禁计数）** | **0** | **1** | **2** | **3** |
0028| 
0029| 8 条裁定汇总：FIXED 7（G-01–G-07）、PARTIALLY_FIXED 1（K-03）、NOT_FIXED 0。fix-8 的修复在 R8 原始触发上全部成立：部分未声明三方向（负值矛盾/CONSISTENT/CONFIRMED）全部转 INDETERMINATE 且点名未声明行；四类别混币呈现分币种明细、无跨组合计；内部可比组（EUR<EUR vs USD 价格）负值矛盾可证而价格比较单独门禁；缺金额呈现 unknown / unknown (usable subtotal X) 且 ordinary 不可算逐行点名；distributionAmount 按分量依赖门禁（ROC-only 不完整保留 TOTAL 金额、乘数 withheld）；类型不可靠行传播至剥离公式且可靠现金行/可靠异日行不误触发；FIX7_REPORT 口径已更正；分配侧与拆股侧删行模板单复数成句。残余集中在 fix-8 自身扩展面的边缘：合并拆股假设的中间价格行未进入币种门禁（F-01，P1——单日比值证据跨越未证实计价基础）；ROC/unknown 类别币种未声明过度作废 TOTAL 金额，与 G-04 依赖原则不一致（F-02，P2，保守方向）；全部未声明共同基础假设只在数据字典披露、报告层无披露（F-04，P2）；零金额参与者币种不变性未建模（F-03，P3，核心 API 可达）；session 侧单数模板残余（F-05，P3，FIX8 §5 偏离④的裁量结论）；币种未证时假设 missingEvidence 预设「suspected split」措辞（F-06，P3）。
0030| 
0031| **阻断发布的直接理由**（已复现的证据过强，非推测）：合并跳变窗口中，中间价格行（第一跳的 post 行）币种未声明或为 USD、其余窗口行 EUR 时，`priceCurrencyBasisProven` 仍为 true，结论 SUSPECTED_ANOMALY 且发 SPLIT_LIKE_JUMP_NO_RECORD，supportingEvidence 呈现两条跨越未证实计价基础的 SINGLE_DAY_RATIO（F-01）——fix-8 拆股窗口币种门禁只覆盖 pre/post 中位数行集，未覆盖参与单日比值与 combinedJump 判定的中间行。结论方向有干净中位数比值支撑（非错误结论方向，故非 P0），但证据陈述超出输入可证明事实，按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R8 P0×1 → R9 P0=0、P1×1；残余已收敛为单一门禁覆盖面缺口（合并窗口中间行）与保守方向偏差/措辞类问题。修复须另开全新会话（任务卡纪律），优先级见 §7。
0032| 
0033| ## 3. 逐条裁定核实（8 条）
0034| 
0035| 协调员核实结论：7 FIXED / 1 PARTIALLY_FIXED / 0 NOT_FIXED。裁定口径沿用 R5–R8：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 F 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。G 条按 R8 原始触发判定，K-03 按契约全域判定（证据行号与回归用例名见下表，Astra 探针场景名见 `astra_probe_summary_round9.md`）。
0036| 
0037| | ID | 裁定 | 协调员核实 |
0038| |---|---|---|
0039| | G-01 | FIXED | 读码 currencyBasis 与双门禁（distribution-audit.ts:153-162、496、524、644-645）；Astra 探针 c2u g3 / c2 g1u / blank c2 g1 / USD c2 g3 等三方向全 INDETERMINATE 且点名；协调员对照 C1（价格未声明：相减保留、比较门禁、价格行点名）、C2（EUR<EUR vs USD：矛盾可证、乘数 withheld）通过。残余 F-02（过度门禁，保守方向）、F-04（全未声明披露）为独立呈现/依赖面，按口径另计 F 项 |
0040| | G-02 | FIXED | 读码 presentCategory 与 currencyBreakdown（distribution-audit.ts:168-176、565-578）；Astra 探针 c2s c3 g1（EUR 3 + USD 2）、r2s r3、g2s g3、c2s c3 c1u（EUR 3 + USD 2 + undeclared 1）四类别明细全对、无跨组合计；协调员 C4 序列化对照含明细字符串通过 |
0041| | G-03 | FIXED | 读码 presentCategory unknown 分支与 ordinaryComputable 缺金额门（distribution-audit.ts:527-536、565-588）；Astra 探针 c? g3 / c4 c? / c4 c2s c?（unknown (usable subtotal EUR 4 + USD 2)）/ c2 r3 r? 全对；Worker 路径零代入不可达（validate.ts:133-136 删行） |
0042| | G-04 | FIXED | 读码 computableKinds 依赖门禁（distribution-audit.ts:646-666）与 buildInterpretations（211-232）；Astra 探针 c2 r?（ROC 缺金额保留 TOTAL 金额）、c2 u?（仅 UNKNOWN_COUNTED withheld）、ord c2 g?（ORDINARY_ONLY 保留）全对；协调员 C6 对照通过。残余 F-02（币种维度未按依赖门禁）方向相反（过度 withheld），按口径另计 F 项 |
0043| | G-05 | FIXED | 读码 splitFactorUnknown 与 possibleSplits 作用域（distribution-audit.ts:639-640、842-855、1239-1244、1303-1316）；Astra 探针 type/cash/roc/unknown/off/date/symbol/other/otherCash 八场景全对（type→剥离 unknown；cash→1.96 照常；off→异日不触发且 03-10 CONFIRMED 成立；other→本日金额保留、区间乘数 withheld）；协调员 C3/C5 对照通过 |
0044| | G-06 | FIXED | FIX7_REPORT.md:20 已更正为 ordinary=0、TOTAL D=现金（非零），:44 更正注引 R8 §5.6；程序行为未动，fix8 回归含 ordinary=0 与 TOTAL D=2 对照 |
0045| | G-07 | FIXED | 读码 intervalCoverageText 按集合单复数（distribution-audit.ts:395-410）与拆股侧 droppedWindowEvidence；R8 G-07 原始触发（单数删行 falls/was）已消除；session 侧同族残余（FIX8 §5 偏离④）按口径另计 F-05（P3） |
0046| | K-03 | **PARTIALLY_FIXED** | 原始公式可证性触发全对；合并窗口中间行币种门禁缺口（F-01）、币种维度依赖门禁不一致（F-02）仍为契约全域反例 |
0047| 
0048| FIX8_REPORT §4「断言改写 1 处」复核（协调员 git diff 独立核实 + Astra cmp 核对，一致）：仅 `repro-r4-coordinator.test.ts:177` `fall`→`falls`（单数集合覆盖动词，断言意图与强度不变，仍同时断言不含 may-fall 句）；两迁移文件与 R8 证据逐字节一致。§5 六项偏离：① 全部未声明共同基础假设——契约口径接受（数据字典明示、四情形建模、AA fixture 与 R8 探针 C1/C4/C8 对照锁定），报告层披露缺口另计 F-04（P2）；② 拆股窗口币种门禁同族扩展——方向接受，覆盖面缺口（合并中间行）另计 F-01（P1）；③ G-03 删行保留 usable-only、缺金额改 unknown——接受（Astra 探针 both 场景：两重未知分别点名、无互斥）；④ session 模板未改——裁量结论：P3，计 F-05，不阻断冻结但应在 fix-9 一并修复；⑤ e2e 噪声隔离——接受（协调员本轮 e2e 后已恢复截图与日志为父提交版本）；⑥ Codex 沙箱 oracle EPERM——接受（Astra 本轮沙箱全量测试同现 oracle 子进程失败类，协调员本机 513/513）。
0049| 
0050| ## 4. 计价基础四情形矩阵与分量完整性汇总
0051| 
0052| Astra 57 组观察场景 + 协调员 14 项复现/对照，覆盖四情形 × 七呈现面与分量完整性六组。
0053| 
0054| **正确（矩阵通过）**：全部未声明下确定性公式成立（CONSISTENT/CONFIRMED/负值矛盾三方向与数据字典假设自洽，披露缺口见 F-04）；部分未声明下三方向全 INDETERMINATE、missingEvidence 点名金额行与价格行、内部可比组 D 保留而乘数 withheld、INTERVAL_JOINT 逐组 D/multiplier 分开呈现；全部已声明同币种下矛盾/CONSISTENT/CONFIRMED/单一总额/窗口比值照常（门禁未过度抑制）；已声明冲突下四类别分币种明细（含 undeclared 组）、ordinary 三档点名、Conflicting currencies 与未声明点名并存；拆股窗口 partial/conflict 下 recorded 与 hypothesis 双通道 INDETERMINATE + CURRENCY_BASIS_UNPROVEN 点名，Worker 冲突行经 CURRENCY_CONFLICT 删行后降级 INDETERMINATE 且披露输入不完整；缺金额 unknown 呈现与 usable subtotal 分币种明细、ordinary 首档点名；distributionAmount 依赖门禁（ROC 缺金额/删行保留 TOTAL、unknown 缺金额仅 UNKNOWN_COUNTED withheld、ORDINARY_ONLY 资本利得缺金额仅依赖者 withheld）；类型不可靠行八场景作用域（触发/可靠现金不触发/可靠异日不触发/日期不可靠按可能/symbol 不可靠分开引用）；同 finding 互斥扫描无新互斥（矛盾可证与价格门禁并存、类别 unknown 与 ordinary 点名一致、剥离 unknown 与 mDistribution 缺省一致）；结论保守性全程只降不升；AA-01..AA-08 精确集合一致、错误 CONFIRMED 为 0；repro-r8 迁移 18 项仍绿且逐字迁移；K-01 对齐路径未动（csv.ts 零 diff）；确定性序列化双跑字节一致（Astra 每场景 report() 双跑断言 + 协调员 C4）；性能门禁限额/min-of-3/manifest 行数断言未退化（e2e 首跑 18/18）。
0055| 
0056| **错误**：F-01（合并窗口中间行漏门禁）、F-02（ROC/unknown 币种未声明过度作废 TOTAL 金额）、F-03（零金额参与者）、F-04（全未声明报告层无披露）、F-05（session 单数模板）、F-06（未证时 suspected split 预设措辞）。错误集中在门禁覆盖面（中间行）与依赖作用域（币种维度）两面；fix-8 已补齐的部分未声明门禁、分币种呈现、缺金额呈现、依赖门禁（完整性维度）、剥离传播五面无错误。
0057| 
0058| ## 5. 新发现明细
0059| 
0060| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r9_coordinator_run.txt`（F-01–F-06 缺陷断言失败、C1–C6 对照通过）。
0061| 
0062| ### 5.1 F-01 合并拆股假设的中间价格行未进入币种门禁（Astra 线索，协调员复现）
0063| 
0064| - **严重度**：P1｜**状态**：CONFIRMED（未声明与 USD 双变体复现；Astra merged 探针独立同现）
0065| - **位置**：`src/core/split-audit.ts:708-720`（anchorWindows：pre=rows[preStart:firstIndex]、post=rows[lastIndex:postEnd]，中间行 rows[firstIndex:lastIndex] 不在任一集）、`split-audit.ts:808-812`（币种门禁只查 [...pre, ...post]）、`split-audit.ts:862-874`（SINGLE_DAY_RATIO 证据使用 rows[anchor.index-1] 与 rows[anchor.index]，含中间行）、`split-audit.ts:828-838`（combinedJump 参与假设存在判定）
0066| - **问题**：合并跳变（相邻锚点合并，C-01）时，中间价格行（第一跳的 post 行至最后一跳的 pre 行）参与单日比值与 combinedJump 计算，却不在币种门禁的行集内。中间行币种未声明或为 USD、其余窗口行 EUR 时，priceCurrencyBasisProven 仍为 true：结论 SUSPECTED_ANOMALY 并发 SPLIT_LIKE_JUMP_NO_RECORD，supportingEvidence 呈现两条跨越未证实计价基础的单日比值并称 adjacent split-like jumps。干净中位数比值（pre/post 行集）本身支撑 SUSPECTED 方向，故非 P0；但单日比值证据与假设存在判定（combinedJump 接近度）使用了未证实计价基础的行，证据陈述超出输入可证明事实，且与 fix-8「窗口币种基础未证时比值不呈现」的自述不一致，故 P1。单锚点假设与 recorded 路径无此缺口（锚点行分属 pre/post，已被门禁覆盖）。
0067| - **触发**：Worker 路径价格行 closes [100,100,100,50,25,25,25]（2026-03-07..13，量 100/close），第 4 行（close 50，2026-03-10）币种空白（或 USD），其余 EUR，无行动记录。
0068| - **期望**（§6.2、§6.5、§7.4、计价基础契约）：币种门禁行集须覆盖全部参与比值计算的价格行（含合并窗口中间行）；基础未证时单日比值不呈现、假设结论 INDETERMINATE、不发 split-like-jump code，与单锚点口径一致。
0069| - **复现**：`repro-r9-coordinator.test.ts` F-01、F-01b；Astra `astra_probe_round9.test.ts` merged 场景（结果见 `astra_probe_summary_round9.md`）。
0070| - **修复方向**：unprovenWindowCurrencyEvidence 的行集改为 pre + 中间行 + post（rows[firstIndex:lastIndex] 并入），或等价地把中间行纳入 anchorWindows 的门禁集（中位数行集不变）；补中间行未声明/USD/冲突三变体回归，并断言 SINGLE_DAY_RATIO 证据与 code 同步门禁。
0071| 
0072| ### 5.2 F-02 ROC/unknown 类别币种未声明过度作废 TOTAL 金额（协调员）
0073| 
0074| - **严重度**：P2｜**状态**：CONFIRMED（ROC 与 unknown 双变体复现）
0075| - **位置**：`src/core/distribution-audit.ts:496`（priceComparisonProven 的 universe 含全部金额行）、`distribution-audit.ts:646-666`（computableKinds 以 priceComparisonProven 为总 precondition）、`docs/DATA_DICTIONARY.md:146-162`（universe 定义含全部可用分配行）
0076| - **问题**：现金 EUR 2 + ROC 3（币种未声明）+ EUR 价格时，TOTAL 的 distributionAmount 被 withheld（undefined），结论 INDETERMINATE 且 missingEvidence 称金额与价格的共同基础不可证。但 ROC 不是 TOTAL 的分量：同一场景下 ROC 金额缺失（c2 r?）时 TOTAL 金额保留（2）、仅乘数 withheld——完整性维度按依赖门禁、币种维度却按全域门禁，两维度口径不一致。unknown 类别同理（TOTAL 不依赖 unknown 分量，UNKNOWN_COUNTED 才依赖）。结论方向保守正确，故 P2。乘数的全局 theoryBroken 门是 fix-2 以来的既定保守口径，不在本项范围；本项只涉 distributionAmount 的依赖作用域。
0077| - **触发**：核心层现金 EUR 2 + return_of_capital 3（币种未声明）+ EUR 价格（adj 98→100）；unknown 变体同构。
0078| - **期望**（§6.3、§7.4、G-04 依赖原则）：distributionAmount 按每种解释真实依赖的分量（含其币种基础）门禁——ROC/unknown 币种未声明只作废依赖它们的解释金额（UNKNOWN_COUNTED）与 ROC 自身呈现（undeclared 3 已正确），不作废 TOTAL/ORDINARY_ONLY/DOUBLE_COUNT 金额；数据字典 universe 定义同步收窄为「参与该比较的金额行」或分比较陈述。
0079| - **复现**：`repro-r9-coordinator.test.ts` F-02、F-02b（对照 C6：ROC 缺金额保留 TOTAL 金额）。
0080| - **修复方向**：computableKinds 的币种 precondition 改为逐解释依赖行集的 currencyBasis（与完整性依赖同集），priceComparisonProven 保留给乘数与结论门禁；补 ROC/unknown 未声明与冲突两变体回归。
0081| 
0082| ### 5.3 F-03 零金额参与者被当作计价基础参与者（协调员）
0083| 
0084| - **严重度**：P3｜**状态**：CONFIRMED（核心 API 复现；Worker 路径经 validate.ts:133-136 以 INVALID_CASH_AMOUNT 删行不可达）
0085| - **位置**：`src/core/distribution-audit.ts:493-496`（clusterAmountRows 含零金额行）、`distribution-audit.ts:153-162`（currencyBasis 不区分零金额）
0086| - **问题**：现金 EUR 2 + 资本利得 0（币种未声明）时 ordinary 不可算、点名该行。零金额在任何币种下均为零，相减 2−0=2 的可证性不依赖该行币种。核心 API 契约下 ordinaryAmount 与类别呈现（undeclared 0）可保留，但 ordinaryComputable 应为 true。影响限核心 API 直接消费方且方向保守，故 P3。
0087| - **期望**（§6.3、计价基础契约）：零金额行不构成计价基础参与者（与缺席类别中性零同理）；数据字典参与者定义补零金额例外。
0088| - **复现**：`repro-r9-coordinator.test.ts` F-03。
0089| - **修复方向**：currencyBasis 参与者过滤 cashAmount 为零的行（呈现层保留 undeclared 0 明细）；补零金额三类别回归。
0090| 
0091| ### 5.4 F-04 全部未声明共同基础假设未在报告层披露（协调员）
0092| 
0093| - **严重度**：P2｜**状态**：CONFIRMED（复现）
0094| - **位置**：`src/core/audit.ts:87-97`（staticLimitations 无币种假设条目）、`src/core/distribution-audit.ts:1143-1145`（missingEvidence 兜底「The distribution inputs and semantics declarations are complete.」）、`src/core/split-audit.ts:494`（「The window and basis declarations are complete.」）；对照 `docs/DATA_DICTIONARY.md:152`（假设仅在此明示）
0095| - **问题**：全部未声明时结论可为 CONSISTENT/CONFIRMED（分配侧）与 CONSISTENT（拆股侧），报告的 limitations 与 finding missingEvidence 均不提共同未声明基础假设，反而称输入完整。假设本身是 R8 §5.1 四情形契约的既定口径（数据字典已明示、AA fixture 依赖），结论方向按契约成立，故非 P0/P1；但报告是用户-facing 交付物，其他假设（容差、供应商声明可信）均在 limitations 披露，唯独币种假设只存在于数据字典，报告读者无法从报告本身得知结论以共同基础假设为前提。属披露完整性偏差，故 P2。
0096| - **期望**（§7.4、§11）：报告 limitations 增加币种共同基础假设条目，或在全域未声明的 finding missingEvidence 中点名该假设；「inputs complete」类措辞与假设披露并存时不互斥。
0097| - **复现**：`repro-r9-coordinator.test.ts` F-04。
0098| - **修复方向**：staticLimitations 增补一条（全未声明时假设共同币种基础）；或 per-finding 条件句（universeUndeclared 时追加）。补全未声明 CONSISTENT 报告的披露断言。
0099| 
0100| ### 5.5 F-05 session 侧删行模板单数混用残余（FIX8 §5 偏离④裁量）
0101| 
0102| - **严重度**：P3｜**状态**：CONFIRMED（复现）
0103| - **位置**：`src/core/session-audit.ts:358-361、374-377、436-439、458-461`（`N intraday row(s) ... were dropped` 等四处 sessionCoverageClauses 模板）、`src/core/evidence.ts:346、349`（`N intraday row(s) were dropped before the audit.`）
0104| - **问题**：单条被删行时呈现「1 intraday row(s) for this session date were dropped」——与 G-07 同族的单复数混用。引用完整、无计数错误，故 P3。FIX8 §5 偏离④记录未改原因（G-07 点名位置仅分配侧、fix4 回归锁定 session 子串）；本轮裁量：计入新发现，fix-9 应一并修复并同步改写锁定子串的断言（强度不变）。
0105| - **期望**（§7.4）：按集合实际单复数成句（1 row ... was dropped / N rows ... were dropped），与分配侧 intervalCoverageText 同口径。
0106| - **复现**：`repro-r9-coordinator.test.ts` F-05。
0107| - **修复方向**：sessionCoverageClauses 与 evidence.ts 两处按 rows.length 选择主语与动词；grep 全部 `row(s)` 模板同族清扫。
0108| 
0109| ### 5.6 F-06 币种未证时假设证据预设「suspected split」（协调员）
0110| 
0111| - **严重度**：P3｜**状态**：CONFIRMED（复现）
0112| - **位置**：`src/core/split-audit.ts:1026-1050`（missingEvidence 记录缺失句「A corporate action record for the suspected split is missing.」等）、`split-audit.ts:969-1000`（NO_ACTION_RECORD 解释「the jump cannot be confirmed as a split」）；对照 `src/core/evidence.ts:143-146`（假设文本已正确门禁为 cannot be judged as split-like）
0113| - **问题**：币种基础未证时，假设文本与结论已正确收紧（INDETERMINATE、无 code、文本称 cannot be judged as split-like），但同一 finding 的 missingEvidence 与记录存在性证据仍以「the suspected split」「the jump」预设跳变已被判定为 split-like——与同 finding 的 CURRENCY_BASIS_UNPROVEN「median close ratio cannot be judged」措辞张力。结论与证据引用均正确，故 P3。附带观察（不另计）：币种未证窗口仅在原始比值恰匹配候选因子时才生成假设 finding，不匹配时静默无 finding——无错误陈述，不计缺陷。
0114| - **期望**（§7.4）：币种未证时记录缺失句改述为中性措辞（如「whether a split record exists cannot be judged until the price currency basis is proven」类），与假设文本同口径。
0115| - **复现**：`repro-r9-coordinator.test.ts` F-06。
0116| - **修复方向**：missingEvidence 与 NO_ACTION_RECORD 解释在 !priceCurrencyBasisProven 时改述；补 partial/conflict 双通道措辞断言。
0117| 
0118| ## 6. 已查无发现项（避免误报）
0119| 
0120| 以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 `astra_probe_summary_round9.md` 与协调员对照组）：
0121| 
0122| - **fix-8 原始触发面**：G-01 三方向、G-02 四类别明细、G-03 unknown 呈现、G-04 四场景金额门禁、G-05 剥离传播、G-06 文档口径、G-07 分配/拆股模板——原始触发全部消除。
0123| - **计价基础四情形其余面**：价格未声明点名价格行、缺席类别中性零非参与者（c2 单行基础已证）、冲突+未声明并存双点名、联合区间逐组 D 保留与乘数分开门禁、拆股 recorded/hypothesis 双通道 partial/conflict 门禁、Worker CURRENCY_CONFLICT 删行衔接（降级 + 输入不完整披露）。
0124| - **分量完整性其余面**：缺金额与删行叠加双点名、ROC-only 依赖对照、ORDINARY_ONLY 资本利得缺金额逐解释门禁、类型不可靠行八场景作用域、symbol 不可靠异日行分开引用（Astra 线索二核实为正确行为）、累计链断开不重启。
0125| - **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r8 迁移 18 项全绿且逐字迁移、断言改写 1 处属实；K-01 对齐可证性不退化（csv.ts 零 diff）；确定性序列化双跑字节一致；性能门禁限额/min-of-3/manifest 行数未退化（e2e 首跑 18/18，perf 在限内）。
0126| - **非缺陷观察（不计 F 项）**：币种未证窗口在原始比值不匹配候选时不生成假设 finding（无错误陈述，见 F-06 附带观察）；乘数全局 theoryBroken 门（ROC 缺失亦 withheld 乘数）为 fix-2 以来的既定保守口径，本轮不重裁。
0127| 
0128| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0129| 
0130| 1. **合并窗口币种门禁覆盖中间行（F-01，P1）**：门禁行集并入 rows[firstIndex:lastIndex]；回归须同时断言结论、code、SINGLE_DAY_RATIO 证据与 CURRENCY_BASIS_UNPROVEN 点名四处，含未声明/USD/冲突三变体与单锚点对照。
0131| 2. **币种依赖作用域与披露（F-02、F-04，P2）**：distributionAmount 币种 precondition 改逐解释依赖行集（乘数全局门保留），数据字典 universe 定义同步；报告 limitations 或 per-finding 句披露全未声明共同基础假设。
0132| 3. **零参与者与措辞（F-03、F-05、F-06，P3）**：零金额行退出币种参与者；session/evidence 模板单复数清扫（含锁定子串断言同步改写）；币种未证时假设证据中性改述。
0133| 
0134| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify-privacy）并以本报告复现测试（`repro-r9-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 10（额度恢复后以同一提示词补跑完整 Astra 复审亦可），P0/P1=0 方可进 T014。
0135| 
0136| ## 8. 证据索引
0137| 
0138| | 文件 | 内容 |
0139| |---|---|
0140| | `evidence/review/astra_prompt_round9.md` | 复审提示词（入库） |
0141| | `evidence/review/astra_output_round9.txt` | 复审完整输出原文（305,498 字节，exit 1 额度耗尽终止，无最终答复） |
0142| | `evidence/review/astra_probe_round9.test.ts` | Astra 57 场景观察探针源码（协调员从其临时副本抢救） |
0143| | `evidence/review/astra_probe_summary_round9.md` | Astra 探针结果机械提取（逐场景结论/基础/呈现/解释金额） |
0144| | `evidence/review/repro-r9-coordinator.test.ts` | 协调员复现与对照（F-01 双变体、F-02 双变体、F-03–F-06、C1–C6） |
0145| | `evidence/review/vitest.repro-r9.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r9.config.ts`） |
0146| | `evidence/review/repro_r9_coordinator_run.txt` | 复现运行日志（8 缺陷断言失败、6 对照通过） |
0147| | `evidence/review/gates_round9.txt`、`e2e_round9.txt` | 基线门禁日志（typecheck/test 513/build/verify:fixtures/verify-privacy、e2e 首跑 18/18） |
0148| 
0149| 未验证事项（如实记录）：Astra 额度耗尽未产出最终答复，逐条裁定与新发现由协调员读码 + 复现独立完成（Astra 的 57 场景探针、51 项聚焦测试、迁移 cmp 核对与两条边界线索均已逐项复核并纳入）；额度恢复后建议补跑完整 Astra 复审作形式复核。Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R8 报告与历史章节引用）；F-04 的 P2 定级依据报告披露完整性（假设契约本身按 R8 §5.1 成立，冻结规格若要求报告层披露则升 P1，协调员查数据字典已明示假设、规格无报告层披露字面要求，维持 P2）；F-03 可达性限核心 API（Worker 经 validate 删行）；协调员首跑全量单测 1 项超时失败经空闲重跑证实为并发负载 flake（Astra 沙箱同测亦失败），非产品缺陷。
````

## 05_code_review/astra_final_round6.md
SHA-256: 7d701848655bb7d3270e9d2fc1eda98ed15b4a525779bedec431ecb170c2d6c5
Bytes: 42098
Lines: 734

````text
0001| # P048 ActionAudit — T013 Round 6 定向复审报告
0002| 
0003| **总评：NO-GO，暂不进入 T014 发布冻结。**
0004| 
0005| 被审分支 `p048-r6`，commit `0e2e141`。本轮确认 fix-5 已消除 R5 的主要触发缺陷，但联合区间、现金金额呈现和拆股存在性解释仍有直接反例。
0006| 
0007| | 指标 | 本轮结果 |
0008| |---|---:|
0009| | FIXED | 7 |
0010| | PARTIALLY_FIXED | 2 |
0011| | NOT_FIXED | 0 |
0012| | P0 | 0 |
0013| | P1 | 4 |
0014| | P2 | 1 |
0015| | P3 | 0 |
0016| | 原仓库单测 | 394/394 通过 |
0017| | repro-r5 迁移集 | 23/23 通过 |
0018| | fix5 新增回归 | 14/14 通过 |
0019| | 本轮自构造反例断言 | 8 项失败，归并为 5 个发现 |
0020| 
0021| **最重要的发现是 J-02。** 同一个分配 finding 一方面明确声明金额未知，另一方面在 `DIST.INTERVAL_JOINT` 中输出 `D=0, multiplier=1`。这直接违反了 K-03 的金额证明精度契约。
0022| 
0023| ### 复审附件
0024| 
0025| - [下载 R6 本地复现包](sandbox:/tmp/R6-0e2e141.zip) — 包含补充测试源码、43 组 Worker 样本输出、反例运行日志及原始回归日志。
0026| - [逐场景证据原文](sandbox:/tmp/R6-evidence.md) — 包含 hypothesis、supportingEvidence、counterEvidence、missingEvidence、RowRef 及 limitations。
0027| - [原始 Worker 报告数据](sandbox:/tmp/r6.json)
0028| 
0029| 本轮在临时副本中运行测试，没有修改被审仓库源码或既有测试。
0030| 
0031| **规格依据限制**：已查阅 R5 报告、FIX5_REPORT、BUILD_LOG 末两节、实际存在于 `evidence/review/astra_final_round5.md` 的历史审查材料以及历轮规格引用。工作树没有独立冻结规格文件，未独立核对 PROJECT_BOOK 和 IMPLEMENTATION_PLAN 的规格哈希。下文章节号按历史报告及本轮给定契约引用。
0032| 
0033| 另须说明，当前代码 `src/core/types.ts:4` 的实际四态枚举使用 `SUSPECTED_ANOMALY`。以下将其简称为 S，与任务中的 SUSPECTED 对应。
0034| 
0035| ---
0036| 
0037| ## 1. 逐条裁定表
0038| 
0039| 下文代码路径简写如下。
0040| 
0041| - `S` = `src/core/split-audit.ts`
0042| - `D` = `src/core/distribution-audit.ts`
0043| - `T` = `src/core/types.ts`
0044| - `E` = `src/core/evidence.ts`
0045| - `A` = `src/core/audit.ts`
0046| - `W` = `src/worker/audit.worker.ts`
0047| - `CSV` = `src/io/csv.ts`
0048| - `Session` = `src/core/session-audit.ts`
0049| 
0050| 测试文件均位于 `tests/unit/`。
0051| 
0052| | ID | 裁定 | 当前代码证据 | 回归测试位置与证明力 | 裁定理由 |
0053| |---|---|---|---|---|
0054| | L-01 | **FIXED** | S:830–859、903–934 | `repro-r5-astra.test.ts:70`，`a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10`；`fix5-regressions.test.ts:73–149` 四分支。确实检查单列证据和日期引用 | R5 原始 certain 异日拆股不再证明当日存在性。 |
0055| | L-02 | **FIXED** | D:517–550、764–783 | `repro-r5-astra.test.ts:93,111` A/B；`repro-r5-coordinator.test.ts:267` Q7b；`fix5-regressions.test.ts:154` symbol 变体。能阻止原错误身份断言，未完全约束引用限定 | 原触发中归属不可靠的现金行不再独立证明当日现金身份。其他证据通道残余见 J-01、J-05。 |
0056| | L-03 | **FIXED** | T:317–339；S:264、397–405、974–979；D:655–680；Session:84、353–378 | `repro-r5-astra.test.ts:131`；`repro-r5-coordinator.test.ts:294` Q8；`fix5-regressions.test.ts:198,220`。原测试部分断言偏弱，本轮实测补足 | 跨文件同物理行号能够以文件身份区分。 |
0057| | L-04 | **FIXED** | CSV:464–512；A:137–144；W:186–197 | `repro-r5-astra.test.ts:175`；`repro-r5-coordinator.test.ts:344` Q9；`fix5-regressions.test.ts:244,254,273`。全量计数与封顶披露均有精确断言 | 表头 tokenizer、MULTI_LAYER_HEADER 拒绝不再静默封顶。 |
0058| | L-05 | **FIXED** | T:206–215；W:229–233、260–261；S:840–845、883–897、920–927；E:129–134；A:121–130 | `repro-r5-astra.test.ts:193`；`fix5-regressions.test.ts:293,304,315`。明确区分未提供、合法空文件、已拒绝 | 未提供文件不再进入 absent 档。 |
0059| | K-02 | **PARTIALLY_FIXED** | S:835–845、871–879、917–919；E:124–134 | `fix4-regressions.test.ts:116,130,141`；`repro-r5-coordinator.test.ts:189,204` Q5/Q6；本轮 `round6.test.ts` J-04 | 六档典型路径成立，但 unknown 档仍混淆记录存在性、可用性，以及可靠异日与当日候选。 |
0060| | K-03 | **PARTIALLY_FIXED** | D:387–388、417–433、520–550、595–610、638–650 | `fix4-regressions.test.ts:150,165`；`fix5-regressions.test.ts:173`；本轮 J-01、J-02、J-03、J-05 | 主证据的金额未知已修复，联合区间与字段语义证据仍能输出虚构金额或错误归属。 |
0061| | K-05 | **FIXED** | T:303–339；S:236–278；D:652–684；Session:350–379；E:400–425、510–516 | `fix4-regressions.test.ts:185,222`；`repro-r5-coordinator.test.ts:294`；`fix5-regressions.test.ts:198,220`；本轮 `three`、`cross` | 确定/可能分组、CODE observed、validation 锚点的文件身份可以对应结构化 RowRef。 |
0062| | K-07 | **FIXED** | CSV:333–342、426–443、464–525、841–851；W:186–197；A:137–144 | `repro-r5-coordinator.test.ts:333,344` Q14/Q9；`fix4-regressions.test.ts:326,338`；`fix5-regressions.test.ts:244–288` | 正常、封顶拒绝、非限额拒绝和预 tokenize 拒绝均能按约定对账，未发现静默截断。 |
0063| 
0064| ### 1.1 裁定边界
0065| 
0066| L-01 与 L-02 按本轮指定的原触发条件判 FIXED。K-02 与 K-03 按完整契约判 PARTIALLY_FIXED。
0067| 
0068| 例如 L-02 原始 A 变体已经不会输出「该日期的所有现金记录都被删除」，但同一 finding 的联合区间仍可能虚构 `D=0`。后者属于 K-03 全域反例，单独记入 J-02。
0069| 
0070| ---
0071| 
0072| ## 2. 证据证明精度抽查
0073| 
0074| ### 2.1 构造与结果记号
0075| 
0076| 拆股基准输入采用 `fix5-regressions.test.ts:52–70` 的价格序列，X 在 2026-03-10 从 100 跳至 50，成交量从 1 变为 2，前后各有五个价格观测。
0077| 
0078| 现金联合区间使用以下价格端点。
0079| 
0080| ```csv
0081| symbol,date,open,high,low,close,adj_close,volume
0082| X,2026-03-09,100,100,100,100,100,1
0083| X,2026-03-12,50,50,50,50,50,2
0084| ```
0085| 
0086| actions 表头统一为：
0087| 
0088| ```csv
0089| symbol,ex_date,action_type,cash_amount,split_num,split_den
0090| ```
0091| 
0092| 简称 `a2` 表示 `{file:"actions:a",row:2}`，`p6`、`i6` 同理。C、S、I、F 分别表示 CONSISTENT、SUSPECTED_ANOMALY、INDETERMINATE、CONFIRMED_INCONSISTENCY。
0093| 
0094| 以下表格摘录决定裁定的证据原文。完整证据可在[逐场景附件](sandbox:/tmp/R6-evidence.md)中逐项核对。
0095| 
0096| ### 2.2 第一组：存在性六档
0097| 
0098| | 场景与关键输入 | 预期 | 实际代码路径与陈述 | 判定 |
0099| |---|---|---|---|
0100| | usable，`X,2026-03-10,stock_split,,2,1` | 有记录，引用 a2，正常计算 | S:626–635、696–722；E:156–190。`X declares a 2:1 split ex-date 2026-03-10`，`SPLIT.ACTION_RECORD` 引用 a2，C | 正确 |
0101| | dropped，`X,2026-03-10,stock_split,,-2,1` | 证明当日记录已提供，缺可用比例 | S:835–848、861–869、914–916。`split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2)`；`A usable split ratio from the dropped split record…`，S | 正确 |
0102| | unavailable，重复 actions 表头 | 说明文件不可用及拒绝码 | CSV:495–499；W:205–227；S:883–895、923–926。`the actions file is unavailable: MULTI_LAYER_HEADER`，引用价格窗口，S | 正确 |
0103| | absent，仅合法 actions 表头 | 唯一允许确定无记录的档位 | S:845、887–897、927。`No corporate action record declares a split at this date`；`A corporate action record for the suspected split is missing.`，价格窗口 p2–p11，S | 正确 |
0104| | unknown，`,2026-03-10,stock_split,,2,1` | 记录存在性未知，已知没有可用记录 | S:871–879、917–919；E:126–128。`split record existence undetermined`，引用 `MISSING_SYMBOL at actions:a:2`，S。但 missingEvidence 写 `Whether a usable corporate action record exists … cannot be determined` | **措辞错误，J-04** |
0105| | not-provided，没有 actions 文件 | 未提供，不能核实，无确定缺失句 | W:231–233；S:883–892、920–922；E:129–131。`No actions file was provided, so whether a corporate action record declares a split at this date cannot be determined`，S | 正确 |
0106| | 当日 certain 被删＋空 symbol 被删 | dropped 优先，未知行仍须引用 | S:843–851、972–985。a2 进入 DROPPED_ACTION_RECORD，a3 进入可能覆盖组，S | 正确 |
0107| | usable＋当日 certain 被删＋空 symbol 被删 | 保留可用记录，降级并引用全部受影响行 | S:696–722、444。`fall in the judged window (actions:a:3) and may fall … (actions:a:4)`，C→I | 正确 |
0108| | unavailable＋同角色 dropped | 整文件不可用不能证明记录缺失 | W:205–227、234–261。标准 Worker 中 actions 整文件解析拒绝返回空 rows 和 droppedRows；actions 验证只有行数限额且先经过解析限额，此组合无正常可达输入 | Worker 路径无反例；未将人为矛盾的核心输入当作真实样本 |
0109| 
0110| 六档典型输入均未误升为 F；只有 absent 出现确定无记录陈述。unknown 档存在性与可用性的文字精度仍有残余。
0111| 
0112| ### 2.3 第二组：窗口内异日被删拆股
0113| 
0114| 窗口边界判断见 S:202–213、239–259、645–655、806–814。
0115| 
0116| | 场景 | 预期 | 实际路径与陈述 | 判定 |
0117| |---|---|---|---|
0118| | ① `X,2026-03-09,stock_split,,-2,1` | absent＋异日证据 | S:835–859、903–934。`A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown.`，S | 正确 |
0119| | ② 日期改为 2026-01-05 | 窗外不影响 | S:211–212、254–258。无 OFF_DATE_DROPPED_SPLIT，无对应窗口引用，仍 absent/S | 正确 |
0120| | ③ 异日 certain＋当日空 symbol | unknown＋异日单列 | S:837–850、903–934。a2 单列异日，a3 支撑存在性未知，S | 档位及引用正确，unknown 通用措辞见 J-04 |
0121| | ④ 异日 certain＋当日 certain | dropped，两个日期分开引用 | S:835–859、861–869、903–911。当日 a3，异日 a2，S | 正确 |
0122| | ⑤ `,2026-03-09,stock_split,,-2,1` | 日期排除当日身份，symbol 只影响窗口归属 | S:832–845；E:126–128。进入 unknown，出现 `dropped rows with unknown attribution may include one`，没有披露已知异日 | **错误，J-04** |
0123| | ⑤补充 `X,2026-03-09,mistyped,2,,` | 日期可靠、类型未知，只能影响窗口 | S:839、871–879。仍以该异日行表示当日存在性无法判断 | **错误，J-04** |
0124| | ⑤对照 `X,wrong,stock_split,,2,1` | 日期无法确定，确实可能为当日 | S:254–258、839–845。unknown，`INVALID_DATE at actions:a:2`，S | 存在性判定正确 |
0125| | ⑥ 窗口首日 03-03、末日 03-16 | 两端均包含 | S:209–212、855–859。两个日期分别出现在单列解释中，引用 a2、a3 | 正确 |
0126| | ⑥ 截断窗口，03-12 另有已记录锚点 | 03-11 包含、03-12 排除于前一个跳变窗口 | S:209–210、650–654、810–811。03-10 finding 仅引用 `dated 2026-03-11 (actions:a:3)` | 正确 |
0127| | 双腿合并 100→50→25，03-11 被删 | 不冒充首腿 03-10 记录 | S:740–765、903–934、1079–1085。合并事件日期为 03-10，03-11 在窗口中单列 | 正确 |
0128| | usable＋异日被删 | usable 记录保留，窗口降级 | S:696–722、397–405。a2 为可用记录，a3 在 DROPPED_ROWS 引用，C→I | 正确；有记录路径使用通用窗口证据 |
0129| 
0130| **关于偏离②**：在 symbol、日期、类型均可靠且日期不同的原始情形，异日行足以排除当日身份，因此保留 absent 可证。实现仍将部分可靠异日行送入 unknown，并在措辞中赋予其当日候选可能性，属于 J-04 的扩展反例。
0131| 
0132| ### 2.4 第三组：现金身份三分类
0133| 
0134| 现金作用域并集由 D:903–958 建立。分类发生在 D:517–525。最终证据由 D:526–571、595–610、638–684、764–783 产生。
0135| 
0136| | 场景与关键行 | 预期 | 实际路径与陈述 | 判定 |
0137| |---|---|---|---|
0138| | ① 当日 `X,2026-03-10,cash_dividend,bad,,` | certainCash，证明身份、金额未知 | D:520–525、533–539。`Every cash distribution record for 2026-03-10 was dropped during parsing or validation`，a2，I | 正确 |
0139| | ② A，`mistyped`＋`X,wrong,cash_dividend,2,,` | unknown，不声称当日现金存在 | D:540–550。`whether a cash distribution record exists cannot be determined for 2026-03-10`，I。随后将全部引用描述为 unknown type | 原身份修复成立；引用表述见 J-05 |
0140| | ② B，当日现金 bad＋wrong 日期现金 | 保留当日 certain，限定可能行 | D:533–539。`Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10`，a2、a3，I | 正确 |
0141| | ② symbol 变体，`mistyped`＋`,2026-03-10,cash_dividend,2,,` | unknown，归属不确定 | D:522–524、540–550。`unreliable attribution`，无确定现金身份，I | 身份正确；同样存在 J-05 措辞问题 |
0142| | ③ 03-10 mistyped＋03-11 certain 现金 bad | 03-10 不可证明现金存在，明确 03-11 是他日 | D:522–523、541–544。`their symbol or date cannot be proven`，但 a3 两字段均可靠 | **错误，J-01** |
0143| | ③ 03-10、03-11 均为 certain 现金 bad | 分别证明各日；他日仅影响联合计算 | D:526–529。03-10 解释称他日记录 `may also involve 2026-03-10`；03-11 对称发生 | **错误，J-01** |
0144| | ③ 他日组自身 | 每组自身身份独立 | D:520–521、533–535。03-11 仍输出 `Every cash distribution record for 2026-03-11 was dropped` | 自身身份正确，交叉限定错误 |
0145| | ④ certain＋possible＋unknownType | 三类均陈述，金额未知 | D:533–539、768–780。三类文字均存在，a2/a4/a3 全部引用，I | 主分类正确；引用顺序确定，未逐类隔离 |
0146| | ⑤ 可用现金 2＋wrong 日期现金 | 仅列可用金额，可能行不证明当日身份 | D:553–571。`cashDividend=2 … (usable records only; dropped rows may add unknown amounts)`，actionRefs 仅 a2，I | 正确 |
0147| | 联合组均无可用金额 | 不输出确定 D、理论乘数 | D:595–610。`2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1` | **错误，J-02** |
0148| | 联合组一日可用 2、另一日 cash bad | 可用日与未知日分开陈述 | D:595–610。`2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1` | **错误，J-02** |
0149| | INCLUDES_CAPITAL_GAINS，联合组一日普通分配为正、另一日推导为负 | 负值反证引用真正发生矛盾的组 | D:426、638–650。`derivedOrdinary=2` 的证据声称 ordinary 为负 | **错误，J-03** |
0150| | INCLUDES_CAPITAL_GAINS，同日现金金额被删＋资本利得 3 | 缺失金额阻止确定语义矛盾 | D:426、432–433、638–650。`cashDividend=0, capitalGain=3, derivedOrdinary=-3` | **错误，J-03** |
0151| 
0152| **关于偏离③**：联合区间的共享降级有必要，实际身份解释不满足证明精度。可靠日期为 03-11 的行对 03-10 的联合计算有影响，但其属于 03-10 的可能性已被排除。实现复用了归属不可靠行的解释模板，不能接受。
0153| 
0154| ### 2.5 第四组：跨文件同行号逐行身份
0155| 
0156| | 场景 | 预期 | 实际代码路径与陈述 | 判定 |
0157| |---|---|---|---|
0158| | prices 第 6 行确定＋actions 第 6 行可能 | 两组唯一可辨 | T:317–339；S:264–278、974–979。`fall in the judged window (prices:p:6) and may fall in the judged window (attribution unknown) (actions:a:6)` | 正确 |
0159| | 同文件确定＋可能 | 格式统一 | T:332–339。`(actions:a:2)` 与 `(actions:a:3)` 分组 | 正确 |
0160| | distribution 跨文件第 6 行 | CODE observed 对应 RowRef | D:652–684。`MISSING_SYMBOL at actions:a:6`、`INVALID_NUMBER at prices:p:6` | 正确 |
0161| | session 跨文件第 6 行 | daily 与 intraday 分离 | Session:350–379。`INVALID_NUMBER at intraday:i:6`、`INVALID_NUMBER at prices:p:6` | 正确 |
0162| | validation 锚点 | hypothesis 与 RowRef.file 一致 | E:400–425、498–516。`Validation issue INVALID_NUMBER (ERROR) at prices:p:6` | 正确 |
0163| | 三文件同行号 | 三种身份分别可追溯 | W:123–130；本轮 `three` 样本。p6、a6、i6 均在各自适用的 finding 中保留 | 正确 |
0164| | JSON、HTML、CSV 导出 | 保留完整身份 | `src/io/export.ts:56、85–119、168–211、215–227、274`。本轮三种渲染结果逐一断言三个身份存在 | 正确 |
0165| | CSV 公式防护 | 既有保护不退化 | `src/io/export.ts:145–165、168–175、191–211`。字段仍经 csvField，原导出回归通过 | 正确 |
0166| 
0167| 单一确定性集合在 T:337–338 返回简短覆盖句，不重复列出行列表，但 observed 和 RowRef 仍携带完整身份。R5 允许这一呈现方式，本轮不另计缺陷。
0168| 
0169| ### 2.6 第五组：rowCount 对账
0170| 
0171| 对账式采用字典 `docs/DATA_DICTIONARY.md:277` 的口径。
0172| 
0173| - P 为解析成功数。
0174| - D 为解析阶段 droppedRows 数。
0175| - U 为已遇但因整文件拒绝而未处理的记录数。
0176| - 正常或非限额拒绝时，`rowCount = P + D + U`。
0177| - TOO_MANY_ROWS 时，报告计数采用 `min(P + D + U, limit+1)` 并披露。
0178| 
0179| | 场景 | 实测对账 | 代码路径和披露 | 判定 |
0180| |---|---|---|---|
0181| | 正常文件，四条非空记录，一条数值错误 | `4 = 3 + 1 + 0` | CSV:464–476、630–650；空行和纯空白排除 | 正确 |
0182| | 未终止尾引号吞两行 | `4 = 1 + 3 + 0` | CSV:219–226、472、640–650；Q14 | 正确 |
0183| | actions 10,005 条普通数据 | 实际已遇 10,005，报告 10,001 | CSV:501–512；A:137–144。`counting stopped at 10001 encountered records`，limitations 明示 `the true encountered record count may be higher` | 正确，存在实现用语细节 |
0184| | R5 原始重复表头＋10,003 条现金记录 | `10004 = 0 + 0 + 10004` | CSV:493–499，MULTI_LAYER_HEADER，无封顶句 | 正确 |
0185| | 特意构造重复表头＋10,004 条现金记录 | `10005 = 0 + 0 + 10005` | 同上，本轮 `multi` 的 manifest 为 10005 | 正确 |
0186| | prices 重复表头＋100,001 条数据 | `100002 = 0 + 0 + 100002` | CSV:493–499；Q9 精确断言 | 正确 |
0187| | 表头 `"symbol"x`＋10,005 条 | `10005 = 0 + 0 + 10005` | CSV:476–489，INVALID_CSV | 正确 |
0188| | 表头 `"symbol` 未闭合吞 10,005 行 | `10005 = 0 + 0 + 10005` | CSV:219–226、483–488，PARSE_UNTERMINATED_QUOTE | 正确 |
0189| | prices 表头末列引号吞 100,002 行 | `100002 = 0 + 0 + 100002` | `fix5-regressions.test.ts:244–252`，实际运行通过 | 正确 |
0190| | 真正缺少必需列 ex_date，限额内 1 行 | `1 = 0 + 0 + 1` | CSV:516–525，MISSING_REQUIRED_COLUMN | 正确 |
0191| | 同样结构缺陷叠加 10,005 条 | `10001 = min(10005,10001)` | CSV:501–512 先于 resolveColumns，TOO_MANY_ROWS 优先 | 正确，封顶披露适用 |
0192| | FILE_TOO_LARGE，25 MiB＋1 字节 | `0 = 0 + 0 + 0` | CSV:333–342、841 | 正确 |
0193| | INVALID_UTF8，字节 FF | `0 = 0 + 0 + 0` | CSV:841–851 | 正确 |
0194| | EMPTY_FILE，零字节 | `0 = 0 + 0 + 0` | CSV:426–443 | 正确 |
0195| | 21 个 symbol，验证阶段 TOO_MANY_SYMBOLS | parser `21 = 21 + 0 + 0`，validation 保留 0 | `validate.ts:41–48`；W:165–178、190、205–219。manifest 保留 21，无封顶句 | 正确 |
0196| 
0197| **计数路线裁定：接受偏离①。**
0198| 
0199| `countEncountered` 现已遍历完整 records，表头未终止引号吞并行在 CSV:486 单独计入。因此非限额拒绝没有截断需要披露。
0200| 
0201| 两点需要在后续维护时保持清晰。
0202| 
0203| 1. 缺少结构必需列且超限时，现有优先级是行数拒绝先发生。不能笼统宣称所有存在表头结构问题的输入都会报告全量。
0204| 2. `counting stopped` 是裁定要求保留的输出用语。内部实现已经完成全量扫描，然后才将报告值限制为 limit+1。该措辞可理解为报告计数停止于此；不能据此推断解析器提前中断或节省了扫描成本。本轮不将这一实现细节另计缺陷。
0205| 
0206| ### 2.7 第六组：结论方向与证据精度汇总
0207| 
0208| | 检查属性 | 当前实现 | 结果 |
0209| |---|---|---|
0210| | 拆股一致结论遇作用域内被删行 | S:190–194、444 | C→I，正确 |
0211| | 拆股已确认矛盾遇作用域内被删行 | 同上；Q17 | F→S，正确 |
0212| | 无可用拆股记录的跳变 | S:1005–1010 | S 上限，无成交量时 I，正确 |
0213| | 分配存在被删现金、可能现金或未知类型 | D:432–433、488–499 | I，正确 |
0214| | 分配存在被删拆股因子 | D:482–493 | I，正确 |
0215| | session 存在被删 intraday 或日线 | Session:246–260 | I，正确 |
0216| | 存在性档位句 | S:830–934；E:124–134 | 有残余，J-04 |
0217| | 现金身份、金额、乘数句 | D:517–571、595–610、638–650 | 有残余，J-01、J-02、J-03、J-05 |
0218| | 确定/可能覆盖句与文件身份 | T:317–339，三个审计模块 | 正确 |
0219| | 计数句与封顶披露 | CSV:464–512；A:137–144 | 正确 |
0220| | 未提供文件、不可用文件 limitations | A:121–144；W:205–233 | 正确 |
0221| 
0222| 本轮业务场景中没有发现输入不完整导致误 C 或误 F 的实例。验证模块针对负拆股比例等已解析的确定数值矛盾独立产生 F，符合 E:429–452 的验证分级规则，不应误算作拆股业务结论升级。
0223| 
0224| ---
0225| 
0226| ## 3. 回归抽查
0227| 
0228| ### 3.1 AA-01–AA-08 精确集合
0229| 
0230| **结论：正确。**
0231| 
0232| 依据 `tests/unit/audit.test.ts:75–115`，测试比较排序后的完整 category/status 多重集合，同时验证报告结构和证据非空。
0233| 
0234| | Fixture | 期望完整集合 | 实际 | 一致 |
0235| |---|---|---|---|
0236| | AA-01 | SPLIT:C | SPLIT:C | 是 |
0237| | AA-02 | SPLIT:C | SPLIT:C | 是 |
0238| | AA-03 | SPLIT:S | SPLIT:S | 是 |
0239| | AA-04 | DISTRIBUTION:C | DISTRIBUTION:C | 是 |
0240| | AA-05 | DISTRIBUTION:I | DISTRIBUTION:I | 是 |
0241| | AA-06 | DISTRIBUTION:I | DISTRIBUTION:I | 是 |
0242| | AA-07 | SESSION:S | SESSION:S | 是 |
0243| | AA-08 | SESSION:I | SESSION:I | 是 |
0244| 
0245| 合计 8 个业务 finding，错误 CONFIRMED 为 **0**。
0246| 
0247| ### 3.2 实际测试命令与结果
0248| 
0249| 在临时副本执行完整基线：
0250| 
0251| ```bash
0252| npm test -- --no-cache --maxWorkers=2
0253| ```
0254| 
0255| ```text
0256| Test Files  39 passed (39)
0257| Tests       394 passed (394)
0258| Duration    18.82s
0259| ```
0260| 
0261| 首次普通沙箱运行有 23 项失败，均涉及 `spawnSync python3 EPERM`。获准在临时副本重跑后，上述 394 项全部通过，包含 Python oracle 对照和 250k validation 用例。
0262| 
0263| 定向运行：
0264| 
0265| ```bash
0266| npm test -- --no-cache repro-r5 fix5-regressions round6 --reporter=verbose
0267| ```
0268| 
0269| 在补充反例断言之前，结果为：
0270| 
0271| | 测试集 | 通过 |
0272| |---|---:|
0273| | `repro-r5-astra.test.ts` | 6/6 |
0274| | `repro-r5-coordinator.test.ts` | 17/17 |
0275| | `fix5-regressions.test.ts` | 14/14 |
0276| | 本轮 Worker 观察与确定性测试 | 1/1 |
0277| | 合计 | **38/38** |
0278| 
0279| 另外对工作树中已有、未纳入被审 commit 的 `evidence/review/repro-r6-coordinator.test.ts` 快照进行了补充运行。结果为 **14 passed / 2 failed**，两项失败均为联合区间他日现金归属措辞，对应 J-01。该文件仅作为补充行为观察，没有作为 `0e2e141` 的既有回归基线。
0280| 
0281| 最终自构造探针：
0282| 
0283| ```bash
0284| npm test -- --no-cache round6 --reporter=verbose
0285| ```
0286| 
0287| ```text
0288| Tests  8 failed | 1 passed (9)
0289| ```
0290| 
0291| 其中通过项生成完整观察样本，八项失败为刻意按期望行为编写的反例断言，分别落到 J-01–J-05。
0292| 
0293| ### 3.3 FIX5_REPORT §4 五处断言改写
0294| 
0295| 实际比对了 `25aedb0^` 与 `edbb020` 之间的测试差异及原迁移文件。
0296| 
0297| | 改写 | 核实位置 | 评价 |
0298| |---|---|---|
0299| | L-04，10005→10004 | `repro-r5-astra.test.ts:175–188` | **算术纠正，强度不变**。首表头不计，重复表头 1＋现金 10003。仍会拒绝错误 10001。 |
0300| | K-05 两处覆盖列表 | `fix4-regressions.test.ts:185–221` | **改强**。精确断言角色、文件名、行号及其确定性分组。 |
0301| | K-02 dropped 行 | `fix4-regressions.test.ts:116–129` | **改强**。保留错误码并验证文件身份。 |
0302| | Q14 DUPLICATE_SYMBOL_DATE | `repro-r4-coordinator.test.ts` Q14 | **改强**。错误码和行号保留，增加角色与文件名。 |
0303| | K-04 封顶句 | `fix4-regressions.test.ts:272–294` | **改强**。保留 limit+1，并明确真实计数可能更高。 |
0304| 
0305| `repro-r5-coordinator.test.ts` 与历史迁移源逐文件对比未发现差异。
0306| 
0307| **五处改写均未弱化原始断言。**
0308| 
0309| ### 3.4 fix5-regressions 14 项证明力
0310| 
0311| | 用例位置 | 用例内容 | 证明力评价 |
0312| |---|---|---|
0313| | :73 | 异日拆股单列 | 强，检查日期、行身份、RowRef、关系未知及 absent |
0314| | :96 | 窗外异日 | 有效，检查无异日证据及 absent；未精确比较整体状态 |
0315| | :110 | 当日＋异日 | 强，分别检查两组 RowRef |
0316| | :130 | 异日＋未知归属 | 有效，检查 unknown 和异日证据 |
0317| | :154 | symbol 不可靠现金 | 有效，检查 I、未知金额及拒绝当日身份 |
0318| | :173 | 联合区间他日现金 | **部分证明**，只检查未断言当日存在、他日身份成立，漏过错误的归属不可证明句及 `D=0` |
0319| | :198 | distribution 身份 | 有效，检查确定/可能分组身份；输入实际为同文件 |
0320| | :220 | session 身份 | 部分证明，只检查两个身份存在，未严格检查对应组 |
0321| | :244 | 表头 tokenizer 吞行超限 | 强，精确断言 100002 |
0322| | :254 | TOO_MANY_ROWS 披露 | 强，精确计数和 limitations，两者都检查 |
0323| | :273 | MULTI_LAYER_HEADER 超限 | 强，精确计数并拒绝错误封顶句 |
0324| | :293 | 未提供 actions | 有效，检查 hypothesis、两个可选角色 limitations |
0325| | :304 | 合法空 actions | 有效，肯定 absent 并排除 not-provided |
0326| | :315 | 已提供被拒绝 | 有效，检查 MULTI_LAYER_HEADER 及排除 not-provided |
0327| 
0328| 另外，R5 Astra L-03 与协调员 Q8 的既有断言使用文件名出现条件的逻辑 OR，无法证明两个文件身份均存在且绑定正确。本轮通过独立构造的 `three` 和 `cross` 样本补足这一点。实现本身通过。
0329| 
0330| ### 3.5 K-01 对齐可证性
0331| 
0332| **结论：正确，未退化。**
0333| 
0334| 关键实现为 CSV:573–584、590–624、648–650。fix-5 的 csv.ts diff 仅涉及此前的计数区域，没有修改这些判定。
0335| 
0336| | 输入 | 预期和实际 |
0337| |---|---|
0338| | `X,2026-03-10,50,50,50,50,50,"2` | 八列对齐，末列未终止。Q1 只有 X→I，Y 保持 C。 |
0339| | `Y,2026-03-11,X,"bad` | 早引号且字段少于表头。`repro-r4-astra.test.ts:163–177`，X/Y 均 I。 |
0340| | `X,2026-03-10,50,50,50,50,50,50,"2` | 九列对八列表头，全部归属不可靠。Q2，X/Y 均 I。 |
0341| | 末列未终止且原结论为 F | Q17，X→S，Y 保持 F。 |
0342| | 未终止吞两行 | Q14，对账为 4，吞并行均独立计入 dropped。 |
0343| 
0344| ### 3.6 确定性序列化
0345| 
0346| **结论：正确。**
0347| 
0348| - `audit.ts:58–70、215–216` 按类别、symbol、日期、首引用、code、hypothesis 排序并分配 ID。
0349| - `audit.ts:167–170、222` 对 manifest 按角色和文件名排序。
0350| - `export.ts:45–119` 显式构造序列化对象和键序。
0351| - `audit.test.ts:125–126、198–214` 检查连续 ID、固定 createdAt 字节一致性及仅改变时间的影响。
0352| - `export.test.ts:73–123、154–164` 检查序列化结构及排序。
0353| - D:935–958 的 `Set` 用于去重，输出由确定的遍历顺序加入数组。S:835–859 的 filter/map 也保留来源顺序。
0354| 
0355| 本轮 43 个 Worker 场景分别运行两次，统一 `createdAt` 后比较 `serializeReport` 完整字符串，全部字节一致。额外核心调用用例也在固定时钟下通过。
0356| 
0357| 某些被删行列表按解析阶段和验证阶段顺序排列，可能出现 `5,2` 或 `2,4,3`。它们没有按物理行号递增，但相同输入的结果稳定，当前确定性契约成立。
0358| 
0359| ### 3.7 性能门禁证明力
0360| 
0361| **结论：既有 R-25 加强面保留；超限全量扫描的额外成本未被专门测量。**
0362| 
0363| `tests/privacy/perf.spec.ts:57–75、84–96、99–125` 仍执行每次映射完成检查、manifest 精确行数检查、三次测量取最小值及原始 attempts 记录。
0364| 
0365| | 门禁 | 断言 | 已提交 attempts，ms | 最小值 | 限额 |
0366| |---|---|---|---:|---:|
0367| | 50k daily | prices=50000 | 864、837、864 | 837 | 5000 |
0368| | 250k intraday | prices=2500、intraday=250000、存在 SPLIT finding | 2938、4075、3901 | 2938 | 8000 |
0369| 
0370| 数据来自 `evidence/test_logs/T012-perf.txt`。本轮未重新执行浏览器性能门禁，不将历史耗时作为本轮实测。
0371| 
0372| 注意以下证明边界。
0373| 
0374| - `scripts/gen-perf-data.mjs:30–40` 的 50k 是平价数据，没有植入拆股。
0375| - 第 1250 日的植入异常位于 250k 配套日线。当前测试检查 SPLIT 类别存在，未进一步锁定 symbol、日期、状态。
0376| - CSV:466–475 的完整计数遍历是线性扫描。普通合法 250k 文件此前也必须扫描完，因此该路径没有新增提前退出损失。
0377| - 超限且小于 25 MiB 的文件，以及表头拒绝叠加极高记录数，不在现有两项浏览器性能门禁的独立计时覆盖内。
0378| - T:110–116 的 100k prices、10k actions、250k intraday、25 MiB 文件上限未放宽。
0379| 
0380| 以上属于门禁覆盖范围限制，现有证据不足以判定性能回退。本轮不将其计作已确认 J 项。
0381| 
0382| ### 3.8 FIX5_REPORT §5 六项偏离
0383| 
0384| | 项目 | 本轮裁定 | 依据 |
0385| |---|---|---|
0386| | ① 非限额拒绝全量计数 | 接受 | 无静默封顶，吞并行路径完整，对账成立 |
0387| | ② 异日行不强制 unknown | 原场景接受，扩展场景仍有问题 | certain 异日可排除当日；部分可靠异日进入错误解释，J-04 |
0388| | ③ 他日 certain 现金按 possible | **不接受现有措辞** | 共享区间影响成立，本组日期可能性陈述不成立，J-01 |
0389| | ④ 可选文件由 limitations 分散承载 | 接受 | W:145、154、231–233；A:121–144。未提供 actions 时无分配检查，未提供 intraday 时无 session 检查，三角色拒绝独立列明 |
0390| | ⑤ e2e 重生成噪声隔离 | 接受 | `git diff --name-only 25aedb0^ edbb020` 未包含重生成截图或 T012 原始性能文件 |
0391| | ⑥ validate 250k 超时后重跑 | 接受 | `evidence/test_logs/FIX5-2-gates.txt:10、56、60` 保存干净结果，本轮完整 394 项亦重新通过。历史首次负载数值未独立复测 |
0392| 
0393| ---
0394| 
0395| ## 4. 新发现
0396| 
0397| ### J-01 — P1：联合区间中日期已确定的现金行被描述为归属未知
0398| 
0399| **位置**
0400| 
0401| - `src/core/distribution-audit.ts:520–529`
0402| - `src/core/distribution-audit.ts:540–544`
0403| - `src/core/distribution-audit.ts:768–782`
0404| - `src/core/distribution-audit.ts:931–958`
0405| 
0406| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03、L-02 逐字段可靠性与现金身份证明契约。
0407| 
0408| **触发 A**
0409| 
0410| 使用 03-09、03-12 两个价格端点，输入：
0411| 
0412| ```csv
0413| X,2026-03-10,mistyped,2,,
0414| X,2026-03-11,cash_dividend,bad,,
0415| ```
0416| 
0417| 第二行的 symbol、日期和现金类型均可靠，只有金额无法解析。
0418| 
0419| **实际输出**
0420| 
0421| 03-10 的 `DIST.ACTION_RECORD`：
0422| 
0423| > dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven
0424| 
0425| **触发 B**
0426| 
0427| ```csv
0428| X,2026-03-10,cash_dividend,bad,,
0429| X,2026-03-11,cash_dividend,bad,,
0430| ```
0431| 
0432| 03-10 的实际输出：
0433| 
0434| > Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven.
0435| 
0436| 03-11 组发生对称错误。
0437| 
0438| **错误原因**
0439| 
0440| D:522–523 将所有未满足「certain 且本组同日」的可靠现金行放入 `possibleCashDropped`。该集合同时包含真正归属未知行和已经证明属于他日的行。两者共用 D:526–529 的解释模板。
0441| 
0442| **预期**
0443| 
0444| 应分别陈述：
0445| 
0446| - 可靠的本组现金身份；
0447| - 归属字段未知、可能属于本组的现金行；
0448| - 已知位于联合区间其他日期、仅影响联合计算的现金行。
0449| 
0450| 他日行应明确日期和 RowRef，不得称其可能属于本组日期。
0451| 
0452| **本地复现**
0453| 
0454| 附件 `round6.test.ts` 的 `other` 与 `both` 样本。两个反例断言均失败。额外协调员 Q2 两个分支独立复现。
0455| 
0456| 结论均为 I，未误升。
0457| 
0458| ---
0459| 
0460| ### J-02 — P1：联合区间 supportingEvidence 将未知现金金额呈现为零
0461| 
0462| **位置**
0463| 
0464| - `src/core/distribution-audit.ts:417–433`
0465| - `src/core/distribution-audit.ts:488–490`
0466| - `src/core/distribution-audit.ts:525、553–554`
0467| - `src/core/distribution-audit.ts:595–610`
0468| 
0469| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03 金额未知契约。
0470| 
0471| **触发**
0472| 
0473| ```csv
0474| X,2026-03-10,cash_dividend,bad,,
0475| X,2026-03-11,cash_dividend,bad,,
0476| ```
0477| 
0478| 两个 ex-date 均处于同一观察区间，均没有可用金额。
0479| 
0480| **实际输出**
0481| 
0482| `DIST.ACTION_RECORD` 正确声明：
0483| 
0484| > amounts unknown (no usable cash distribution record)
0485| 
0486| 同一个 finding 的 `DIST.INTERVAL_JOINT.observed` 却输出：
0487| 
0488| ```text
0489| 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1
0490| ```
0491| 
0492| 其 RowRef 只有 p2、p3，没有引用造成金额未知的 a2、a3。
0493| 
0494| 再将第一行改成可用金额 2，实际输出：
0495| 
0496| ```text
0497| 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1
0498| ```
0499| 
0500| **错误原因**
0501| 
0502| 主计算已经通过 `missingAmount` 和 `theoryBroken` 阻止了不可靠的理论乘数参与裁定。D:595–610 的补充解释另行从 `clusterEvents` 计算 D 和乘数，缺少相同的可计算性约束。空 actions 集合的内部零占位因而进入用户可见证据。
0503| 
0504| **预期**
0505| 
0506| 无可用金额的日期应显示 `D=unknown`、乘数不可计算，并引用相应被删行。联合证据应说明为什么无法完成联合比较。
0507| 
0508| **本地复现**
0509| 
0510| 附件 `both`、`other`、`knownOnly` 样本。`J-02 unavailable amount never rendered as D=0` 断言失败。
0511| 
0512| 结论保持 I。此项是 K-03 最直接的残余反例。
0513| 
0514| ---
0515| 
0516| ### J-03 — P1：字段语义矛盾证据错误归属，并可能使用缺失金额证明负值
0517| 
0518| **位置**
0519| 
0520| - `src/core/distribution-audit.ts:407–433`
0521| - `src/core/distribution-audit.ts:638–650`
0522| - `src/core/distribution-audit.ts:816–821`
0523| 
0524| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03 金额及证据引用契约。
0525| 
0526| 配置 `dividendsFieldSemantics = INCLUDES_CAPITAL_GAINS`。
0527| 
0528| **触发 A：联合区间的其他日期出现负值**
0529| 
0530| ```csv
0531| X,2026-03-10,cash_dividend,2,,
0532| X,2026-03-11,capital_gain_distribution,3,,
0533| ```
0534| 
0535| 03-10 的实际反证：
0536| 
0537| ```text
0538| cashDividend=2, capitalGain=0, derivedOrdinary=2
0539| ```
0540| 
0541| 对应解释：
0542| 
0543| > The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
0544| 
0545| 该项只引用 a2。其自身观察值为 `2−0=2`，无法证明负值。
0546| 
0547| **触发 B：同日现金金额被删**
0548| 
0549| ```csv
0550| X,2026-03-11,cash_dividend,bad,,
0551| X,2026-03-11,capital_gain_distribution,3,,
0552| ```
0553| 
0554| 实际输出：
0555| 
0556| ```text
0557| cashDividend=0, capitalGain=3, derivedOrdinary=-3
0558| ```
0559| 
0560| 随后确定陈述记录与声明矛盾。将 `bad` 改为 `4` 的对照样本中，实际推导变为 `4−3=1`，此语义矛盾消失。
0561| 
0562| 另在合成组与其他负值组联合时，复现了：
0563| 
0564| ```text
0565| cashDividend=0, capitalGain=0, derivedOrdinary=0
0566| ```
0567| 
0568| 同样被用于负值反证。
0569| 
0570| **错误原因**
0571| 
0572| D:426 使用 `clusterEvents.some(...)` 产生联合区间级 `ordinaryNegative`，D:638–650 填入当前组金额和当前组引用。同时，`ordinaryNegative` 的反证生成没有排除不可证明的缺失现金金额。
0573| 
0574| **预期**
0575| 
0576| 只有在相应日期金额足够完整时才断言语义矛盾。若联合区间内某个日期确有矛盾，应标明该日期、真实推导值及对应引用。金额不足时应明确无法验证。
0577| 
0578| **本地复现**
0579| 
0580| 附件 `positive`、`syntheticZero`、`incomplete`、`fixed`。两项专门断言失败。缺失输入样本均为 I。
0581| 
0582| ---
0583| 
0584| ### J-04 — P1：拆股 unknown 档将可靠异日行纳入当日候选，并混淆存在性与可用性
0585| 
0586| **位置**
0587| 
0588| - `src/core/split-audit.ts:832–845`
0589| - `src/core/split-audit.ts:871–879`
0590| - `src/core/split-audit.ts:917–919`
0591| - `src/core/evidence.ts:124–128`
0592| 
0593| **规格依据**：PROJECT_BOOK §6.2、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-02、L-01 记录存在性及逐字段可靠性契约。
0594| 
0595| **触发 A**
0596| 
0597| 跳变日为 03-10，唯一 action 行为：
0598| 
0599| ```csv
0600| ,2026-03-09,stock_split,,-2,1
0601| ```
0602| 
0603| symbol 不可靠，日期 03-09 可靠。
0604| 
0605| **实际输出**
0606| 
0607| ```text
0608| with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one).
0609| ```
0610| 
0611| 另一个反证写道：
0612| 
0613| > Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown may include a split record for this symbol
0614| 
0615| 该行确实可能属于 X，但它不可能是 03-10 的记录。可靠日期已经排除了这一点。
0616| 
0617| 将输入改成 `X,2026-03-09,mistyped,2,,`，同样触发。
0618| 
0619| **触发 B**
0620| 
0621| ```csv
0622| ,2026-03-10,stock_split,,2,1
0623| ```
0624| 
0625| 此时当日是否存在记录确实无法判断。其 missingEvidence 仍写：
0626| 
0627| > Whether a usable corporate action record exists for the suspected split cannot be determined
0628| 
0629| 然而该文件已经处理完毕，当前没有可用拆股记录是已知事实。无法确定的是被删行能否证明原始记录存在。
0630| 
0631| **错误原因**
0632| 
0633| S:839 将所有不符合 `isCertainSplit` 的窗口内候选统一放入 `unknownActionRows`，未先根据可靠日期排除异日记录。unknown 模板又将记录存在性和可用性混用。
0634| 
0635| **预期**
0636| 
0637| - 可靠异日但 symbol 未知的记录可以保守影响窗口。
0638| - 保留 unknown 档时，也必须说明该行已知日期，不得暗示它可能属于本事件日。
0639| - 当日归属不确定时，明确区分「没有可用记录」与「原始记录是否存在无法证明」。
0640| 
0641| **本地复现**
0642| 
0643| 附件 `offSym`、`offType`、`unknown`、`dateSplit`。两项专门断言失败。
0644| 
0645| 本项没有否定 R5 原始 certain 异日场景的修复。其直接影响 K-02 的完整存在性契约。
0646| 
0647| ---
0648| 
0649| ### J-05 — P2：混合现金类型证据的引用限定不清
0650| 
0651| **位置**
0652| 
0653| - `src/core/distribution-audit.ts:387–388`
0654| - `src/core/distribution-audit.ts:540–550`
0655| - `src/core/distribution-audit.ts:561–563`
0656| 
0657| **规格依据**：PROJECT_BOOK §6.3、§7.4；IMPLEMENTATION_PLAN §0；L-02 三分类证据解释契约。
0658| 
0659| **触发**
0660| 
0661| ```csv
0662| X,2026-03-10,mistyped,2,,
0663| X,wrong,cash_dividend,2,,
0664| ```
0665| 
0666| a2 类型未知，a3 类型明确为现金且日期未知。
0667| 
0668| **实际输出**
0669| 
0670| 同一项 `DIST.ACTION_RECORD` 同时引用 a2、a3，解释中先写：
0671| 
0672| > dropped cash-type record(s) with unreliable attribution exist
0673| 
0674| 随后又写：
0675| 
0676| > the dropped action row(s) cited have unknown type and may involve a cash distribution
0677| 
0678| 后一处使用整体引用集合描述未知类型，未限定其中只有 a2 的类型未知。a3 已经能证明现金类型。
0679| 
0680| **预期**
0681| 
0682| 按行或按准确的子集合明确区分 unknownType 与 possibleCash，避免把整个引用集合描述成类型未知。
0683| 
0684| **本地复现**
0685| 
0686| 附件 `A`、`sym`。`J-05 mixed types cannot all be labelled unknown` 断言失败。
0687| 
0688| 本项定为 P2。主身份判断及金额未知正确，已有前句限定提供了部分解释，但整体引用的阅读仍有歧义。
0689| 
0690| ---
0691| 
0692| ## 5. 已查无发现项
0693| 
0694| 以下路径在当前被审版本中没有发现需要重新开启的缺陷。
0695| 
0696| 1. **K-01 对齐可证性**：末列未终止引号的可靠前缀、字段数不等、早引号、吞并行全不可靠，以及跨 symbol 的精确降级。
0697| 2. **L-01 原始触发**：03-09 certain 被删拆股不再被作为 03-10 的确定记录；异日单列引用正确。
0698| 3. **L-02 原始身份方向**：归属不可靠现金行不再独立证明特定日期现金存在。certain 现金身份保留。
0699| 4. **L-03 及 K-05**：同文件、跨文件、三文件同行号，拆股、分配、session、validation 身份及三种导出格式。
0700| 5. **L-04 及 K-07**：正常计数、吞并行、重复表头、表头 tokenizer、结构拒绝、限额封顶、预 tokenize 拒绝及验证阶段 symbol 限额。
0701| 6. **L-05**：actions 未提供、合法空文件、已提供被拒绝三态分离。intraday 未提供没有生成 session 检查。
0702| 7. **降级方向**：本轮没有发现新增证据句参与结论升级，未复现应降级却保持 C/F 的业务结果。
0703| 8. **确定性**：固定时间条件下异日证据、possible 现金解释、行身份和联合集合序列化稳定。
0704| 9. **回归迁移**：五处断言改写没有降低既有缺陷检测强度。
0705| 10. **性能门禁保留**：既有行数断言、250k 拆股发现检查、min-of-3 和原始耗时披露未被移除，限额未放宽。
0706| 
0707| ---
0708| 
0709| ## 6. 总评与修复优先级
0710| 
0711| ### 6.1 严重度对账
0712| 
0713| | 严重度 | 数量 | ID |
0714| |---|---:|---|
0715| | P0 | **0** | — |
0716| | P1 | **4** | J-01、J-02、J-03、J-04 |
0717| | P2 | **1** | J-05 |
0718| | P3 | **0** | — |
0719| 
0720| 本轮未发现错误业务结论方向，但发现四项足以影响审计证据可信度的 P1。
0721| 
0722| ### 6.2 建议 fix-6 顺序
0723| 
0724| | 优先级 | 修复项 | 最低回归要求 |
0725| |---|---|---|
0726| | 1 | **J-02** 联合区间金额未知 | 两个未知组、可用＋未知组均不得输出未知组的零金额或单位乘数，且补齐对应引用 |
0727| | 2 | **J-03** 负值语义证据 | 正值组不得自称负值；缺失现金金额不得证明字段语义矛盾；联合矛盾引用真实发生日期 |
0728| | 3 | **J-01** 联合区间他日现金归属 | 同时覆盖无 certain 和有 certain 两个模板，明确排除他日记录属于本组 |
0729| | 4 | **J-04** 拆股存在性 | 异日＋symbol 不可靠、异日＋类型未知、当日归属未知分别检查 hypothesis、counterEvidence、missingEvidence |
0730| | 5 | **J-05** 三分类引用限定 | 混合类型按集合或逐行准确限定，确保文字与引用一一对应 |
0731| 
0732| 建议将本轮复现包的八个反例断言在修复后迁入独立回归集，同时保留原始 394 项基线。下一轮应重点验证同一 finding 的全部 evidence item，尤其是辅助解释与主计算结果的一致性。
0733| 
0734| **最终裁定：NO-GO。** 当前 `0e2e141` 尚未满足 P0/P1 均为零的冻结条件。建议完成 fix-6 后再进行 T013 收口复审。
````

## 05_code_review/astra_final_round7.md (part 1/2)
SHA-256: 388eb6d1766c597ccfa9189bfc1e5310e3a507afc79040ca1534a4ad418f4456
Bytes: 82566
Lines: 1647
Part: 1/2, lines 1-119

````text
0001| # 1. 逐条裁定表
0002| 
0003| 为便于定位，以下使用文件缩写。
0004| 
0005| | 缩写 | 文件 |
0006| |---|---|
0007| | D | `src/core/distribution-audit.ts` |
0008| | S | `src/core/split-audit.ts` |
0009| | E | `src/core/evidence.ts` |
0010| | T | `src/core/types.ts` |
0011| | A | `tests/unit/repro-r6-astra.test.ts` |
0012| | Q | `tests/unit/repro-r6-coordinator.test.ts` |
0013| | R | `tests/unit/fix6-regressions.test.ts` |
0014| 
0015| | 编号 | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
0016| |---|---|---|---|---|
0017| | J-01 | **FIXED** | D:436–453、593–618、1038–1059 | A:74 `A: mistyped 03-10 + certain cash 03-11`；A:93 `B: certain cash both days`；Q:123、151。确实检查错误归属措辞 | 已证他日现金按日期分流，明确归属于联合区间另一日期，不再称其可能属于本组 |
0018| | J-02 | **FIXED** | D:461–477、691–712 | A:117 `both groups amount-unknown`；A:140 `one group usable, one unknown`；R:73、95。检查未知金额及完整组数值 | 原始缺失金额触发不再生成虚构零值，并引用删行。其他约束旁路独立计 H 项 |
0019| | J-03 | **FIXED** | D:480–485、743–755、910–922 | A:164 `A: a positive group must not carry a negative-derivation contradiction`；A:192、214；R:118。检查错归、缺失金额及正向对照 | 负值矛盾按本组完整性生成，原始 A/B 场景已修复。币种等独立问题见 H-01 |
0020| | J-04 | **PARTIALLY_FIXED** | S:830–865、883–897、930–952；E:124–132 | A:234、253、268；Q:180；R:180、199、223。断言覆盖日期披露及主要禁用短语，未覆盖完整 observed 语义 | A1 的三处长句已排除当日候选，但同一证据的 observed 仍断言存在性不可判定，见 H-04 |
0021| | J-05 | **FIXED** | D:583–637 | A:286 `the unknown-type clause must be scoped to the type-unknown row only`；R:159 `certain branch scopes the unknown-type clause to its row identity` | 原始混合类型整体误述已消除，unknown-type 句限定相应身份。其他引用精度见 H-07 |
0022| | K-02 | **PARTIALLY_FIXED** | S:718、826–969、1009–1022；E:124–138 | `fix4-regressions.test.ts`:116、130、272；`repro-r5-astra.test.ts`:193；A:234–283 | 六档典型路径正确，异日 unknown 仍存在直接反例，且窗口不完整原因被误述 |
0023| | K-03 | **PARTIALLY_FIXED** | D:465–498、549–551、647–667、691–755、869–922；E:278–283 | `fix4-regressions.test.ts`:150、165；Q:303；R:73–174 | 缺失值不再直接证明原始矛盾，但金额、币种、归属和辅助公式仍存在全域反例 |
0024| 
0025| ### 裁定口径说明
0026| 
0027| J-02 的原始问题是缺失金额被显示为零，J-03 的原始问题是负值矛盾错归及使用不完整金额证明矛盾。这些具体触发均已解决，因此保留 FIXED。
0028| 
0029| J-04 的残余直接出现在原始 A1 输入和原有存在性证据中，因此判 PARTIALLY_FIXED。
0030| 
0031| ## 1.1 FIX6_REPORT §4 断言改写核查
0032| 
0033| **声明属实。**
0034| 
0035| 独立执行 Git 比对，修复前基线为 `0f0ef64`。
0036| 
0037| ```bash
0038| git show --stat f3c272f
0039| git show --stat 31d86e2
0040| git diff --name-status 0f0ef64 e8af072 -- tests/unit evidence/review/repro-r6*
0041| git diff --summary 0f0ef64 e8af072
0042| git diff 31d86e2 e8af072 -- src tests
0043| ```
0044| 
0045| 结果如下。
0046| 
0047| | 对象 | Git 结果 | 裁定 |
0048| |---|---|---|
0049| | fix6-1 既有测试 | 无测试文件变更 | 正确 |
0050| | fix6-2 既有 394 项 | 无既有测试文件修改 | 正确 |
0051| | `repro-r6-astra.test.ts` | R100 | 逐字迁移 |
0052| | `repro-r6-coordinator.test.ts` | R100 | 逐字迁移 |
0053| | `fix6-regressions.test.ts` | A，新增 244 行 | 独立新增 |
0054| | fix6-2 到最终合并 | `src`、`tests` 无差异 | 正确 |
0055| | 截图及 T012 性能日志 | 无提交差异 | 正确 |
0056| 
0057| 没有发现通过删减断言、改变预期状态、修改既有测试输入取得绿灯的情况。
0058| 
0059| ## 1.2 FIX6_REPORT §5 四项偏离
0060| 
0061| | 偏离 | 判定 | 核查结果 |
0062| |---|---|---|
0063| | ① J-04 按 symbol 可靠性二分 | **部分接受** | S:835–850。可靠异日足以排除当日候选，即使类型未知，A2 的 absent 合法。A1 保留 unknown 可以接受，但 observed 仍过强 |
0064| | ② 三处混合措辞小修 | **部分接受** | E:128–130 的 `whether they all belong` 合法；S:892、949 按身份收窄有效。S:886、862 及混合异日集合的 `only` 仍有问题 |
0065| | ③ theoryBroken 等价 | **接受** | D:465–492、549–555、252–254。对正常 Worker 输入可证明状态等价，53 组前后对拍无差异 |
0066| | ④ e2e 噪声未入提交 | **接受** | Git 对比确认未提交重生成截图和 T012 历史日志。但不能据历史日志推出本轮实际 attempts |
0067| 
0068| ## 1.3 `provenNegativeDates` 等价性证明
0069| 
0070| 设某组金额不完整为 \(U_g\)，整个区间 `missingAmount` 为 \(M\)。
0071| 
0072| D:465–473 对组金额完整性的破坏条件有两类。
0073| 
0074| 1. 某个适用的被删现金或未知类型行存在。
0075| 2. 可用 action 的 `cashAmount` 为 `undefined`。
0076| 
0077| 第一类必然令 D:491–492 的 `dropped.length > 0` 成立。第二类必然令 `clusterActions.some(...)` 成立。
0078| 
0079| 因此：
0080| 
0081| \[
0082| U_g \Rightarrow M
0083| \]
0084| 
0085| 原实现的理论中断条件与新实现分别为：
0086| 
0087| \[
0088| B_{\rm old}=M\lor currencyConflict\lor ordinaryNegative
0089| \]
0090| 
0091| \[
0092| B_{\rm new}=M\lor currencyConflict\lor provenNegative
0093| \]
0094| 
0095| 两者可能产生差异的唯一位置，是某个不完整组出现可用集负值。此时 \(M\) 已经为真，故理论计算仍然中断。D:252 又首先判定 `!computable`，返回 I。
0096| 
0097| 具体行为对照：
0098| 
0099| | 场景 | 可用集普通金额 | missingAmount | 修复前 | 修复后 |
0100| |---|---:|---|---|---|
0101| | 现金被删、资本利得 3 | -3 | true | I | I |
0102| | 现金 2、资本利得被删 | 2 | true | I | I |
0103| | 现金空字段、资本利得 3 | -3 | true | I | I |
0104| | 现金 2、资本利得 3、ROC 被删 | -1 | true | I | I |
0105| | 完整现金 2、资本利得 3 | -1 | false | I | I |
0106| 
0107| 另外，`src/core/validate.ts:133–136` 会将缺失金额及非正现金金额转为验证错误。正常 Worker 路径不会把这种行当作有效金额行继续计算。
0108| 
0109| **未发现“金额不完整、missingAmount 为假、可用集推导为负”的正式输入反例。**
0110| 
0111| ---
0112| 
0113| # 2. 同 finding 内证据互斥扫描
0114| 
0115| 以下场景均可在[逐场景原文](sandbox:/tmp/R7/evidence.md)中按英文场景名定位。表内保留关键原文片段，附件提供未截断文本及实际引用。
0116| 
0117| 分配侧默认使用 X，价格日期为 03-09 和 03-12，前收盘价 100。拆股侧使用与 R6 相同的前后五日价格窗口，03-10 从 100 降到 50，成交量从 1 上升到 2。
0118| 
0119| 记号 `C2`、`G3`、`R2` 分别表示现金 2、资本利得 3、资本返还 2。`!` 表示金额无效被删，`?` 表示归属字段不可靠。日期均为 2026 年 3 月。
````

