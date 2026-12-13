# P048 ActionAudit — T013 定向复审报告（Round 8）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `2b3cb6d`（分支 `p048-r8`；fix-7 两 commit 已合并：`eca485c`、`5184b0f`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 复审协调员 round 8（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 7 报告 `05_code_review/REVIEW_REPORT_R7.md`、修复报告 `05_code_review/FIX7_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
| 复审提示词 | `evidence/review/astra_prompt_round8.md` |
| 复审原始输出 | `evidence/review/astra_output_round8.txt`（319,768 字节，exit 0，单次调用成功，未被 cybersecurity-risk flag 拦截）、`05_code_review/astra_final_round8.md`（提取的最终答复） |
| 复现证据 | `evidence/review/repro-r8-astra.test.ts`（Astra 新发现 G-01–G-07 共 10 项：9 项缺陷断言全部复现失败、1 项 G-06 程序行为对照通过）、`repro-r8-coordinator.test.ts`（协调员探针 8 项：1 项缺陷复现、7 项对照通过）、`vitest.repro-r8.config.ts`、`repro_r8_astra_run.txt`、`repro_r8_coordinator_run.txt` |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 45 files / 462 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 18 passed（首跑全过，perf 两项在限内）；`node scripts/verify-privacy.mjs` exit 0（日志 `evidence/review/gates_round8.txt`、`e2e_round8.txt`） |

**核实方法**：协调员逐条阅读了 Astra 11 条裁定与 7 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：G-01（三变体：负值矛盾、误 CONSISTENT、误 CONFIRMED）、G-02（现金与 ROC 双变体）、G-03（核心 API）、G-04（核心 API）、G-05、G-07 均经复现确认，无 REJECTED；G-06 经读码与行为测试确认程序正确、缺陷在 FIX7_REPORT 文档口径。协调员另以 8 项探针独立抽查公式可证性矩阵（缺金额行限定、空币种相减、组内可比×价格冲突对照、ROC-only 联合 D、窗口外价格删行、窗口内价格删行对照、异日变体×可用现金记录、未知类型四类点名），1 项缺陷复现（C2 空币种相减证明矛盾，与 Astra G-01 同根，协调员探针在 Astra 输出完成前独立构造），7 项对照通过。协调员另独立核实 FIX7_REPORT §4「断言改写为零」：fix7 两 commit 对既有测试文件零修改（git diff 仅新增 fix7-regressions 与两迁移文件，迁移为 rename 零变更），与 Astra 的 git 比对一致。Astra 在临时副本中运行了自构造探针（38 组 Worker 输入、1 组核心层缺金额输入、5 组核心层跨区间检查）与完整基线（462/462），并以 git 比对独立核实断言零改写。Astra 注明工作树无独立规格文件，规格依据为 R7 报告与 `astra_final_round7.md` 保存的章节原文，未独立核对规格哈希（如实记录）；G-01 严重度依据本轮公式可证性契约，冻结规格若有明确空币种继承规则需据原文重裁——协调员查 `docs/DATA_DICTIONARY.md:125、139` 仅载 currency 为可选字段、无继承规则，与 Astra 判断一致。

**Codex 调用记录**：单次调用 exit 0，运行约 8 分钟，输出完整覆盖逐条裁定、公式可证性矩阵与回归抽查，未被 flag 拦截，无额度失败。

## 2. 总评：不可进入发布冻结（NO-GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 11 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
| 本轮新发现（Astra G-01–G-07，协调员 1 项同根探针并入 G-01） | 1（G-01） | 4（G-02–G-05） | 1（G-06） | 1（G-07） |
| **合计（逐 ID 门禁计数）** | **1** | **4** | **1** | **1** |

11 条裁定汇总：FIXED 10（H-01–H-08、J-04、K-02）、PARTIALLY_FIXED 1（K-03）、NOT_FIXED 0。fix-7 的修复在 R7 原始触发上全部成立：明确异币种相减与联合乘数门禁（H-01）经单日/联合/双原因并存抽查无反例；被否定理论联合呈现（H-02）经双否定、真实零组、单日区间抽查无反例；逐类别完整性与限定隔离（H-03/H-06）经四类作用域矩阵（日期×类型）抽查无反例；异日变体存在性收窄（H-04/J-04/K-02）经双通道并存、可靠 symbol 行并存抽查无反例；中位数样本归因（H-05）经行动删行/certain 价格删行/may-fall 价格行/窗口外删行四情形抽查无反例。残余全部落在**计价基础与公式分量的全域扩展面**：未声明币种被当作已证明同币种参与确定性公式与结论（G-01，P0——误 CONSISTENT 与误 CONFIRMED 均已复现）；类别总额在币种门禁之前已跨币种相加（G-02）；核心层缺金额零代入形成自相矛盾证据（G-03）；theoryBroken 只停乘数、未停 interpretations 的确定金额（G-04）；类型不可靠删行未传播至拆股剥离公式（G-05）。另有 FIX7_REPORT 真实零组口径错误（G-06，P2，程序正确）与单数删行模板单复数混用（G-07，P3）。

**阻断发布的直接理由**（均为已复现的错误结论或错误证据，非推测）：

1. 价格 EUR、现金金额未声明币种 2、资本利得 EUR 1 时，结论为 CONSISTENT 且称「The distribution inputs and semantics declarations are complete」；现金改为 4 时结论为 CONFIRMED_INCONSISTENCY（G-01）——未声明币种与已声明币种共享计价基础从未被证明，两个方向的确定性结论均不可证。这是本轮唯一的错误结论方向缺陷，故 P0。
2. 同日现金 USD 2 + EUR 3 呈现 `cashDividend=5`，同 finding 同时声明「Conflicting currencies (EUR, USD) prevent comparing amounts with prices」（G-02）——类别合计在门禁之前已跨币种相加，且无金额↔币种对应关系。
3. 核心层可用现金记录缺金额时呈现 `cashDividend=0, ordinary=-3`，同一对象的 missingEvidence 同时称现金总额未知（G-03）——零代入使证据自相矛盾（正常 Worker 路径经 validate 删行不可达，核心 API 契约缺陷）。
4. 现金删行使理论不可算时，interpretations 仍返回确定的 `distributionAmount`（可用行小计），无有效性标记（G-04）——核心消费方读到不可证的确定 D（报告层 MATCH/MISMATCH 路径有乘数守卫，未全量泄漏至最终报告）。
5. 已知 2:1 拆股与类型不可靠删行并存时，剥离乘数呈现确定数值 1.96（G-05）——不可靠类型行可能是另一拆股记录，已知因子积不 provably 完整；结论 INDETERMINATE 方向正确，故 P1。

按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R5–R7 P0=0 → R8 P0×1（P0 回升源于本轮矩阵把审查面扩展到未声明币种这一此前未系统覆盖的计价基础维度；根因仍是同一条：公式的每个输入分量必须可证，fix-7 只补齐了已声明币种冲突、语义有效性与类别完整性三维，未声明币种的继承资格与类别聚合的币种资格未建模）。修复须另开全新会话（任务卡纪律），优先级见 §7。

## 3. 逐条裁定核实（11 条）

协调员核实结论与 Astra 一致（10 FIXED / 1 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R5–R7：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 G 项；同一公式可证性契约仍有直接反例的判 PARTIALLY_FIXED。H 条按 R7 原始触发判定，K-03 按契约全域判定（证据行号与回归用例名见 `astra_final_round8.md` §1，此处记协调员核实方式）。

| ID | 裁定 | 协调员核实 |
|---|---|---|
| H-01 | FIXED | 读码 subtractionComparable 与三重门禁（distribution-audit.ts:479-511、576-580、739-744）；R7 原始触发仍绿；残余 G-01（空币种继承资格）、G-02（类别聚合币种资格）为独立输入维度，按口径另计 G 项，K-03 全域判 PARTIAL |
| H-02 | FIXED | 读码 provenNegative 门禁与联合解释点名（distribution-audit.ts:505-508、737-787）；双否定/真实零组/单日抽查无反例；G-04（interpretations 金额有效性）为相邻呈现面，按口径另计 G 项 |
| H-03 | FIXED | 读码逐类别 possibleDropped 与三处限定触发（distribution-audit.ts:464-498、698-711、804-814）；协调员探针 C4（ROC-only 联合 D）通过；G-05（类型不可靠行拆股因子传播）属拆股公式作用域，按口径另计 G 项 |
| H-04 | FIXED | 读码 unknownOffDateOnly 分支与集合限定（split-audit.ts:852-889、909-923）；协调员探针 C7（异日变体×可用现金记录）通过 |
| H-05 | FIXED | 读码 droppedWindowEvidence 角色拆分（split-audit.ts:281-312）；协调员探针 C5/C6（窗口外/窗口内价格删行）双对照通过 |
| H-06 | FIXED | 读码类别完整性与逐类点名句（distribution-audit.ts:464-508、989-1006）；协调员探针 C8（未知类型四类点名）通过；G-03（核心层缺金额零代入）为核心 API 呈现面，按口径另计 G 项 |
| H-07 | FIXED | 读码 certain 分支 droppedIdentities（distribution-audit.ts:612-623） |
| H-08 | FIXED | 读码他日句式单复数（distribution-audit.ts:624-678）；外围模板单复数混用（G-07）为独立模板面，按口径另计 G 项 |
| J-04 | FIXED | 读码异日分流与当日候选回落（split-audit.ts:852-923）；R6 A1/A2/B 与 R7 双触发仍绿 |
| K-02 | FIXED | 六档与中位数范围复核无直接反例（Astra §2.5、协调员 C5/C6/C7） |
| K-03 | **PARTIALLY_FIXED** | 原始公式可证性触发全对；空币种继承（G-01）、类别聚合币种资格（G-02）、核心层缺金额与 interpretations 金额有效性（G-03/G-04）、类型不可靠行拆股因子传播（G-05）五面仍有全域反例 |

FIX7_REPORT §4「断言改写为零」复核（协调员 git diff 独立核实 + Astra git 比对，一致）：fix7-1 无既有测试变更、仅新增 fix7-regressions 158 行；fix7-2 仅新增两迁移文件（rename 零变更）与 fix7-regressions 增补（expect 行零删除）。声明属实。§5 五项偏离：① interpretations 置空——原始场景接受（消费方 undefined 安全经读码确认），类别聚合残余 G-02；② 异日变体断言事件日无记录——接受（档位判定顺序使证伪前提成立，ragged 行不误入可靠异日证据）；③ DROPPED_ACTION 区间级改述——接受；④ e2e 噪声未入提交——接受；⑤ Codex 沙箱 oracle EPERM——接受（Astra 本轮独立复现同现象、沙箱外重跑 462/462，协调员本机同为 462/462）。另 FIX7_REPORT:20「真实零组（现金=资本利得）保留 D=0」口径错误（G-06）：TOTAL D = ordinary + capitalGain = cash，现金=资本利得时 ordinary=0 而 D=cash；真正的 D=0 是纯 ROC 组。程序与 F:92-104 测试正确，报告表述错误；本轮复审提示词沿用了该错误口径，协调员一并认领。

## 4. 公式可证性矩阵汇总

Astra 七组矩阵（38 组 Worker 场景 + 核心层检查）+ 协调员 8 项探针，覆盖：币种冲突四呈现面（负值矛盾/乘数/D 合计/interpretations）、被否定理论联合与逐组呈现、ROC/现金/资本利得/未知分量传播、逐类别限定隔离、影响范围（中位数样本/usable-only/存在性）、同 finding 互斥扫描、结论保守性。

**正确（矩阵通过）**：明确异币种相减不证明负值、普通金额改述 not computable、冲突组 D 双 unknown 且完整组保留数值 D、interpretations 冲突时全缺省；被否定组双 unknown 并点名 ex-date、双否定复数点名、真实零组（纯 ROC）D=0 保留、ORDINARY_ONLY 不误触发否定门禁；仅 ROC 删行恢复可证矛盾且结论不误升、仅现金/仅资本利得不完整逐类点名、类型不可靠四类全受影响、Worker 缺金额行经 validate 删行归因正确；逐类别限定三处隔离（现金不完整不波及 ROC 限定、ROC 不完整不波及假设限定、本组完整不继承他组限定、可靠拆股删行不波及金额限定）；中位数四情形（行动删行无中位数断言、certain 价格删行保留确定句、may-fall 改述条件句、窗口外删行不触发）；异日变体双通道分开引用、日期名单只列 symbol 未决行、当日候选并存回落标准 unknown；累计理论链冲突后断开不重启；AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r7 迁移 16 项全绿且逐字迁移、断言零改写；K-01 对齐可证性不退化（csv.ts 未动）；确定性序列化双跑一致；性能门禁限额/min-of-3/manifest 行数未退化（e2e 首跑 18/18，perf 在限内）。

**错误**：G-01（未声明币种参与确定性公式与结论，含误 CONSISTENT/误 CONFIRMED）、G-02（类别总额跨币种相加）、G-03（核心层缺金额零代入自相矛盾）、G-04（interpretations 确定金额无有效性标记）、G-05（类型不可靠行未传播至拆股剥离）、G-06（FIX7_REPORT 零组口径错误，程序正确）、G-07（单数删行模板单复数混用）。错误集中在计价基础资格（空币种继承、类别聚合币种）与公式分量有效性（缺金额呈现、interpretations 金额标记、拆股因子完整性）两面；fix-7 已补齐的已声明币种冲突、语义有效性、类别完整性、影响范围四面无错误。

## 5. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r8_astra_run.txt`（G-01–G-07）与 `repro_r8_coordinator_run.txt`（C2 同根 + 7 对照）。

### 5.1 G-01 未声明币种参与确定性公式及结论（Astra，协调员独立同根命中）

- **严重度**：P0｜**状态**：CONFIRMED（三变体复现：负值矛盾、误 CONSISTENT、误 CONFIRMED；协调员探针 C2 独立同根）
- **位置**：`src/core/distribution-audit.ts:479-486`（subtractionCurrencies 忽略 undefined）、`distribution-audit.ts:500、505-508`（ordinary 与 provenNegativeDates）、`distribution-audit.ts:521-525`（区间 currencies 忽略 undefined）、`distribution-audit.ts:576-583、316-367`（theoryBroken 与结论）
- **问题**：subtractionComparable 与 currencyConflict 都只统计已声明币种。价格 EUR、现金金额未声明币种、资本利得 EUR 时，集合只有 EUR，程序直接获得比较资格：现金 2 − 资本利得 3 证明 derivedOrdinary=−1 并断言记录与声明矛盾；现金 2、资本利得 1 时 TOTAL 期望 0.98 命中观测乘数，结论 CONSISTENT 并称输入完整；现金 4、资本利得 1 时结论 CONFIRMED_INCONSISTENCY。未声明金额与 EUR 金额/价格共享计价基础从未被证明（`docs/DATA_DICTIONARY.md:125、139` 仅载 currency 可选，无继承规则）。两个方向的确定性结论均不可证，故 P0。
- **触发**：INCLUDES_CAPITAL_GAINS，价格 EUR（adj 98→100），`X,2026-03-10,cash_dividend,2,,,` + `X,2026-03-10,capital_gain_distribution,3,,,EUR`（矛盾变体）；现金 2/资本利得 1（CONSISTENT 变体）；现金 4/资本利得 1（CONFIRMED 变体）。
- **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 契约）：未声明币种金额在无明确继承依据时不得与已声明币种金额相减、不得与已声明币种价格比较得出确定性结论；全部未声明、部分未声明、明确一致、明确冲突四情形须分别建模（全部未声明的共同基础假设须在数据字典明示）。
- **复现**：`repro-r8-astra.test.ts` G-01 三项；协调员 `repro-r8-coordinator.test.ts` C2（价格 USD 变体）。
- **修复方向**：先定币种继承契约并写入数据字典；subtractionComparable 与 currencyConflict 按契约处理 undefined（部分未声明时相减与价格比较均不可证，除非契约明示继承且继承对象唯一可证）。

### 5.2 G-02 分类金额在币种门禁之前已经跨币种相加（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（现金与 ROC 双变体复现；资本利得/unknown 类别同路径读码确认）
- **位置**：`src/core/distribution-audit.ts:145-149`（amountOf 直接 sumDecimals）、`distribution-audit.ts:414-417、479-500、510`（聚合先于币种判定）、`distribution-audit.ts:693-697、804-814`（ACTION_RECORD 与 RETURN_OF_CAPITAL 呈现）
- **问题**：amountOf 按 actionType 过滤后直接求和，币种判定发生在聚合之后。同日现金 USD 2 + EUR 3 呈现 `cashDividend=5`，ROC USD 2 + EUR 3 呈现 `returnOfCapital=5` 及 RETURN_OF_CAPITAL observed=5，资本利得与 unknown 类别同理；ORDINARY_ONLY 下 ordinary=5 同样跨币种合计。同 finding 同时声明币种冲突阻止金额与价格比较，且不给出金额↔币种对应关系。结论 INDETERMINATE 方向正确，故 P1。
- **触发**：`X,2026-03-10,cash_dividend,2,,,USD` + `X,2026-03-10,cash_dividend,3,,,EUR` + `X,2026-03-10,capital_gain_distribution,1,,,USD`。
- **期望**（§6.3、§6.5、§7.4、K-03 契约）：原始金额可按币种分别陈述；类别自身可比时才生成单一类别总额，不可比时保留分币种数值与 RowRef，相关派生普通金额禁止呈现。
- **复现**：`repro-r8-astra.test.ts` G-02 双项。
- **修复方向**：按类别×币种共同建模聚合；类别总额与 ordinary 的呈现条件增加类别自身币种可比性。

### 5.3 G-03 核心层可用记录缺金额仍被零代入，形成相互矛盾的证据（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（核心 API 复现；正常 Worker 路径经 validate.ts:133-136 删行不可达，如实记录）
- **位置**：`src/core/distribution-audit.ts:145-149`（`?? new Decimal(0)`）、`distribution-audit.ts:464-471、500、510-511`（ordinaryComputable 不要求金额完整）、`distribution-audit.ts:691-711`（ACTION_RECORD 限定只看被删行）
- **问题**：直接调用公开核心函数 checkDistributionEvents 并提供 cashAmount=undefined 的可用现金记录时，ACTION_RECORD 呈现 `cashDividend=0, ordinary=-3, capitalGain=3`，同一对象的 missingEvidence 同时称现金总额未知、一致性无法验证——缺失金额被零代入后与自述未知互斥。类别完整性已识别缺失，但 ordinaryComputable 与呈现限定未继承该约束。CorporateAction 类型允许 cashAmount 缺省，核心契约须处理，故 P1（可达性限核心 API 直接消费方）。
- **触发**：核心层 INCLUDES，同日 cash_dividend（cashAmount=undefined）+ capital_gain_distribution 3。
- **期望**（§6.3、§7.4、K-03 契约）：现金总额未知、资本利得 3 可证、普通金额未知；缺失不得当作零呈现，零/缺失/可用行小计须区分。
- **复现**：`repro-r8-astra.test.ts` G-03。
- **修复方向**：可用行缺金额传递至类别金额与普通金额的呈现条件（ordinaryComputable 增加金额完整性，ACTION_RECORD 限定覆盖缺金额情形）。

### 5.4 G-04 theoryBroken 阻止了乘数，却仍向核心消费方返回不可证的 distributionAmount（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（核心 API 复现）
- **位置**：`src/core/distribution-audit.ts:188-203`（distributionAmount 无条件生成）、`distribution-audit.ts:576-580`（仅明确币种冲突时缺省）、`distribution-audit.ts:1036-1042`（DistributionCheck 返回）
- **问题**：buildInterpretations 在 theoryComputable 判断之前无条件生成 distributionAmount。现金删行、未知类别删行、理论被否定、核心层缺金额四场景下理论乘数均正确缺省、累计链正确断开，但四种解释的 distributionAmount 仍是确定 Decimal（可用行小计或被否定理论的 D），无有效性标记、无「仅可用记录小计」限定。报告层 MATCH/MISMATCH 路径检查乘数，未全量泄漏至最终 JSON 报告；DistributionCheck 直接消费方读到不可证确定值，属核心公式证明力缺口，故 P1。
- **触发**：核心层 C4、G3 + 同日可靠现金删行（四解释金额 1/4/7/4）；C2、G3 理论被否定（−1/2/5/2）。
- **期望**（§6.3、§7.4、K-03 契约）：按每种解释真正依赖的分量控制确定性金额——完整性或语义有效性不满足时 distributionAmount 缺省；诊断小计如需保留须用含义明确的独立字段。
- **复现**：`repro-r8-astra.test.ts` G-04。
- **修复方向**：为每种解释定义金额依赖与语义有效性，distributionAmount 生成条件与 theoreticalMultiplier 对齐（币种冲突的既有缺省口径推广）。

### 5.5 G-05 类型不可靠行动删行没有传播至拆股剥离公式（Astra）

- **严重度**：P1｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:1093-1097`（cashDropped/splitDropped 二分）、`distribution-audit.ts:571-572`（splitFactorUnknown）、`distribution-audit.ts:720-735`（SPLIT_FACTOR_STRIPPED 呈现）、`src/core/split-audit.ts:247-259`（拆股侧对类型不可靠行的保守处理）
- **问题**：分配侧把类型不可靠删行全部划入 cashDropped，splitDropped 只接纳可靠已识别拆股类型；拆股侧对同一行保守认为可能影响拆股窗口。已知 2:1 拆股与 mistyped 删行并存时 splitFactorUnknown=false，剥离乘数呈现确定数值 1.96、假设文本称「distribution multiplier after stripping the in-interval split factor 1.96」，而 mistyped 行可能是另一拆股记录，已知因子积不 provably 完整。同 finding 的 DROPPED_ACTION 已引用该行，结论 INDETERMINATE 方向正确，故 P1。
- **触发**：`X,2026-03-10,cash_dividend,2,,,USD` + `X,2026-03-10,mistyped,1,,,USD` + `X,2026-03-10,stock_split,,2,1,USD`（观测乘数 0.98）。
- **期望**（§6.2、§6.3、§6.5、§7.4、逐字段可靠性契约）：类型不确定行同时传递给所有可能依赖该类型的公式；保留 mObserved，完整剥离结果标未知；累计链同步核查。
- **复现**：`repro-r8-astra.test.ts` G-05。
- **修复方向**：splitDropped 纳入类型不可靠行（按可靠日期/symbol 作用域判定），splitFactorUnknown 与剥离呈现继承该不确定性；与拆股侧可能性判断统一。

### 5.6 G-06 FIX7_REPORT 对真实零组的定义与实际公式不符（Astra）

- **严重度**：P2｜**状态**：CONFIRMED（读码 + 行为测试确认程序正确、文档错误）
- **位置**：`05_code_review/FIX7_REPORT.md:20`；对照 `src/core/distribution-audit.ts:158-168、742-744` 与 `tests/unit/fix7-regressions.test.ts:92-104`
- **问题**：FIX7_REPORT 称「真实零组（现金=资本利得）保留 D=0」，实际 TOTAL D = ordinary + capitalGain = cash：现金 2、资本利得 2 时 ordinary=0、D=2、multiplier=0.98；F:92-104 中真正的 D=0 来自纯 ROC 组。程序与测试正确，报告口径错误，易使后续轮次引入错误零值断言。本轮复审提示词沿用了该口径，协调员一并认领。
- **期望**（§6.3）：ordinary=0 与 TOTAL D=0 分列说明。
- **复现**：`repro-r8-astra.test.ts` G-06（断言程序 D=2、ordinary=0，通过即证文档口径错误）。
- **修复方向**：修正 FIX7_REPORT 表述（fix-8 报告中更正并注明），保留现有正确公式测试，补「ordinary=0、TOTAL D 非零」明确对照。

### 5.7 G-07 修复后的他日子句外围仍混用单复数（Astra）

- **严重度**：P3｜**状态**：CONFIRMED（复现）
- **位置**：`src/core/distribution-audit.ts:833-842`（DROPPED_ACTION）、`distribution-audit.ts:945-950`（missingEvidence 删行句）
- **问题**：单条确定现金删行时 missingEvidence 为「1 dropped action row(s) falls in the interval and were dropped before the audit」——falls 与 were 在同一主语下单复数不一致，DROPPED_ACTION 同类。H-08 原始他日记录子句已修复，本项为外围独立模板问题，引用完整、无计数错误，故 P3。
- **期望**（§7.4）：单数 row…falls…was dropped / 复数 rows…fall…were dropped，按行数成句。
- **复现**：`repro-r8-astra.test.ts` G-07。
- **修复方向**：intervalCoverageText 与两处模板按 dropped.length 选择单复数动词。

## 6. 已查无发现项（避免误报）

以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round8.md` §2、§5 与协调员探针对照组）：

- **fix-7 原始触发面**：H-01 明确异币种相减与联合乘数、H-02 被否定理论有效事件呈现、H-03 完整组误限定、H-04 异日变体 observed 与 only 范围、H-05 中位数样本误述、H-06 ROC 删行抹去可证事实、H-07 certain 分支身份、H-08 他日单数句式——原始触发全部消除。
- **公式可证性已补齐面**：币种冲突时 interpretations 的 undefined 消费（MATCH/MISMATCH/资本利得 verdict/累计链无零回落）；双负值组各自点名；仅 ROC 删行恢复矛盾不误升结论；逐类别作用域四情形（他日 certain 排除、日期不可靠保守波及、同类精确作用、类型不可靠四类全受）；三处 usable-only 限定隔离；异日双通道与日期名单收窄；累计理论链冲突后断开不重启、观测链只用可比价格因子。
- **影响范围面**：中位数四情形（行动删行/certain 价格删行/may-fall 价格行/窗口外删行）与两处调用点一致；存在性六档措辞与引用；未提供/不可用/被删文件区分。
- **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r7 迁移 16 项全绿且逐字迁移、断言零改写；K-01 对齐可证性不退化；确定性序列化双跑字节一致；性能门禁限额/min-of-3/manifest 行数未退化（e2e 首跑 18/18 通过）。
- **非缺陷观察（不计 G 项）**：Astra 建议补充大量行动组/删行的独立性能样本并保存原始 attempts——属证明力增强建议，无证据表明该路径违反限额；DROPPED_ACTION 区间级措辞在 ROC-only 情形可进一步点名未知对象，属措辞精度建议。

## 7. 修复优先级建议（供修复会话，T013 复审不改源码）

1. **统一金额计价基础（G-01、G-02，P0/P1）**：先定币种继承契约（全部未声明/部分未声明/明确一致/明确冲突四情形，全部未声明的共同基础假设写入数据字典），再将币种资格检查前移至类别聚合阶段——类别总额、普通金额、理论 D 与最终结论使用同一币种资格标准；部分未声明金额在无可证继承时不得进入确定性公式与结论。补空币种三变体（矛盾/CONSISTENT/CONFIRMED 方向）、四类别混币聚合、ORDINARY_ONLY 混币回归。
2. **统一公式分量完整性（G-03、G-04，P1）**：覆盖 Worker 与核心 API——每个派生金额区分完整值、可用行小计、未知值与已被语义否定的解释；ordinaryComputable 与呈现限定继承金额完整性；interpretations 的 distributionAmount 与 theoreticalMultiplier 同条件缺省（或独立小计字段）。补核心层缺金额、删行/否定/未知类别四场景的金额有效性回归。
3. **类型不可靠行拆股因子传播（G-05，P1）**：统一拆股审计与分配审计对未知行动类型的可能性判断；覆盖已知拆股与不确定拆股候选并存时的剥离结果与累计链。回归须同时断言 SPLIT_FACTOR_STRIPPED、假设文本与 mDistribution 三处。
4. **公式说明与外围模板（G-06、G-07，P2/P3）**：更正 FIX7_REPORT 零组口径（ordinary=0 与 TOTAL D=0 分列）；删行模板按行数单复数。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r8-astra.test.ts` + `repro-r8-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 9，P0/P1=0 方可进 T014。

## 8. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round8.md` | 复审提示词（入库） |
| `evidence/review/astra_output_round8.txt` | 复审完整输出原文（319,768 字节，exit 0） |
| `05_code_review/astra_final_round8.md` | 复审最终答复提取件（逐条裁定、公式可证性矩阵、G-01–G-07、总评） |
| `evidence/review/repro-r8-astra.test.ts` | Astra 新发现复现（G-01 三变体、G-02 双变体、G-03、G-04、G-05、G-06 对照、G-07） |
| `evidence/review/repro-r8-coordinator.test.ts` | 协调员探针（C2 同根缺陷 + C1/C3/C4/C5/C6/C7/C8 对照） |
| `evidence/review/vitest.repro-r8.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r8.config.ts`） |
| `evidence/review/repro_r8_astra_run.txt` | Astra 复现运行日志（9 缺陷断言失败、1 对照通过） |
| `evidence/review/repro_r8_coordinator_run.txt` | 协调员探针运行日志（1 缺陷断言失败、7 对照通过） |
| `evidence/review/gates_round8.txt`、`e2e_round8.txt` | 基线门禁日志（typecheck/test 462/build/verify:fixtures/verify-privacy、e2e 首跑 18/18） |

未验证事项（如实记录）：Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R7 报告与历史章节引用）；G-01 的 P0 定级依据公式可证性契约与数据字典无继承规则的核查，冻结规格原文若另有空币种继承条款须据原文重裁（协调员已查数据字典无此条款）；Astra 未重跑浏览器性能测试（核查门禁源码与历史测量记录），协调员本轮 e2e 首跑 18/18 通过、perf 两项在限内；G-03/G-04 的可达性限于核心 API 直接消费方，正常 Worker 路径不可达（G-03 经 validate 删行、G-04 经报告层乘数守卫），已在明细中注明；Astra 首轮全量测试因其沙箱 oracle 子进程 EPERM 出现 23 失败，沙箱外重跑 462/462（协调员本机复跑同为 462/462）。
