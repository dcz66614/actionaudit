# P048 ActionAudit — T013 B 条定向复核报告（Round 14）

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit commit `e5ea9e5`（分支 `p048-r14`；fix-13 commit `7b869cb` 已合并，base `757e345`） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——单次调用 exit 0 完整产出最终答复（30,972 tokens），**无额度失败、无 cybersecurity-risk flag 拦截**。Astra 裁定：B-01/B-02/B-03/C-02/K-03 全部 FIXED；新发现 A-01（P3×1）；总评 GO。协调员逐条读码核实并以独立探针复核全部五条裁定与 A-01，与 Astra 裁定完全一致 |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 短复核协调员 round 14（驱动复核、逐条读码核实、新发现复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.2、§7.4（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如实记录此限制）；round 13 报告 `05_code_review/REVIEW_REPORT_R13.md`、修复报告 `05_code_review/FIX13_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末节 |
| 复核提示词 | `evidence/review/astra_prompt_round14.md` |
| 复核原始输出 | `evidence/review/astra_output_round14.txt`（exit 0，含最终答复与 Astra 自跑测试记录） |
| 复现证据 | `evidence/review/repro-r14-coordinator.test.ts`（协调员 12 项：R1–R10 判据/窗口/分流/确定性探针全过，R11=A-01 缺陷断言失败即复现，R12 对照通过）、`vitest.repro-r14.config.ts`、`repro_r14_coordinator_run.txt`（11 passed / 1 failed） |
| 基线门禁 | `npm run typecheck` exit 0；`npm run test` 61 files / 737 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（首跑全过，perf 两项在限内）（日志 `evidence/review/gates_round14.txt`、`e2e_round14.txt`；e2e 截图/日志噪声已恢复为父提交版本） |

**核实方法**：Astra 完成 5 条逐条裁定、判据边界矩阵（8 形实测）、三路径窗口核查、混合 cluster 核查、证据互斥与保守性扫描、回归抽查。协调员逐条阅读了裁定与新发现引用的源码行（`git diff 757e345..7b869cb -- src/` 全量 + 判据/窗口/分流实现段）；对每条裁定编写独立本地行为测试复核（R1–R10）；对 A-01 编写复现测试（R11 失败复现、R12 对照通过）。协调员独立核实：`withinRelativeTolerance` 以候选比值为分母、`.lte` 边界包含（`decimal.ts:38-42`）；记录 hypothesis 在 pre/post 任一侧中位数缺失时整体不构建（`split-audit.ts:893` 提前返回），故记录文本窗口字段恒有值；mergeNote 仅在 `isMerged` 时拼接（`split-audit.ts:1090-1092`）；锚点门禁为「单日比值偏离 1 超过配置容差」（`split-audit.ts:838`，findAnchors）。

**Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。Astra 沙箱内首跑 fixture/unit 遇 oracle 子进程 EPERM（同历轮），授权重跑后 737/737 与 verify:fixtures 全过，协调员本机结果一致。

## 2. 总评：可进入发布冻结（GO）

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| 5 条裁定残余 | — | — | — | — |
| 本轮新发现（Astra A-01，协调员复现确认） | 0 | 0 | 0 | 1（A-01） |
| **合计（逐 ID 门禁计数）** | **0** | **0** | **0** | **1** |

5 条裁定汇总：FIXED 5（B-01、B-02、B-03、C-02、K-03）、PARTIALLY_FIXED 0、NOT_FIXED 0。fix-13 三条修复全部成立：逐腿定性叠加配置容差后，容差外腿（1.42/1.5/2.17/2.5/7.07/0.65/0.6667 等）一律中性，8% 边界（1.84/2.16）包含、刚出边界（1.83/2.17、1.839999/2.160001）中性，判据双向跟随配置（4% 下 1.9 中性、20%/31% 下宽容差腿恢复 split-like），log 距离附加条件在宽容差下独立生效且在默认 8% 下不可能误杀（候选集最小为 2，容差合格区间 [1.84, 2.16] 整体位于 √2 几何边界之上）；三路径窗口范围括注均等于实际中位数行集，任一侧为空时不呈现范围也不呈现误导性比值；合并句 cluster 分流后中性腿不再被统称 split-like，逐腿定性在假设文本中逐腿保留，混合 cluster 的信息损失为零（分组句只作全 cluster 共同成立的陈述，逐腿标签在假设文本完整呈现）。

**GO 理由**：P0/P1/P2 全为 0，结论保守性全程未破（错误 CONFIRMED 仍为 0），唯一残余 A-01 为措辞精度类（「adjacent」可被读作连续交易观测，日期与数值均正确），且该措辞先于 fix-13 存在、非本轮修复引入。收敛轨迹：R11 P1×3 → R12 P1×1 → R13 P1=0/P2×1 → R14 P2=0。A-01 不阻断冻结，可在冻结期以一句话改述清理（见 §5）。

## 3. 逐条裁定核实（5 条）

协调员核实结论：5 FIXED / 0 PARTIALLY_FIXED / 0 NOT_FIXED，与 Astra 一致。

| ID | 裁定 | 代码证据（协调员读码） | 回归测试位置 |
|---|---|---|---|
| B-01 | FIXED | `legIsSplitLike`（`split-audit.ts:720-725`）= `withinRelativeTolerance(ratio, candidate.factor.ratio, tolerancePct) && logResidual < logResidual(ratio, 1)`；两调用点传 `config.priceTolerancePct`（记录 builder `:931`、合并 builder `:1063-1067`）；容差函数以候选为分母、`.lte` 含边界（`decimal.ts:38-42`）。协调员 R1（1.83 中性）、R2（2.16 split-like / 2.17 中性）、R3（4% 容差下 1.9 中性）、R4（31% 容差下 1.4 被 log 条件否决中性、2.857 split-like）全过；Astra 8 形矩阵（1.839999/1.84/2.16/2.160001、1.9@4%/5%、1.4/1.42@31%）一致 | `repro-r13-coordinator.test.ts` Q1–Q6、`repro-r13-astra.test.ts:76-88`、`fix13-regressions.test.ts:67`（20% 容差 2.5 腿恢复） |
| B-02 | FIXED | 三路径均呈现窗口范围：记录文本 `evidence.ts:107`、check 文本 `:129-132`（双字段齐备才呈现）、无记录文本 `:193`；窗口端点均取实际中位数行集（记录 `split-audit.ts:922-923`、check `:623-626` 以 pre[0]/post[last] 且双侧非空才填充、合并 `:1331-1332`）。记录 hypothesis 在任一侧中位数缺失时不构建（`:893`），记录文本窗口字段恒有值、无 `undefined` 呈现面。协调员 R5（6 行 pre、窗口 5 时括注 03-03..03-16 等于实际行集且 rowRefs 一致）、R6（零 post 中位数：比值 unavailable + 真实窗口日期）、R7（无 post 行：无括注、无 undefined）全过 | `repro-r13-coordinator.test.ts` Q7–Q9、`fix13-regressions.test.ts:91,106` |
| B-03 | FIXED | mergeNote 按 `legs.every(splitLike)` 分流（`split-audit.ts:1069-1071`），legs 与假设 legs 同源单次计算（`:1063-1067`、`:1334` 复用）；mergeNote 仅 `isMerged` 时拼接（`:1090-1092`）。逐腿定性在假设文本逐腿呈现（`evidence.ts:177-191`）。协调员 R8（混合形：假设文本「split-like ratio of 2」+「further close ratio of 1.5」、两腿证据均中性句）通过。过度降级评估：分组句描述分组策略本身，混合时改中性是唯一对全 cluster 共同成立的陈述，逐腿资格在假设文本完整保留，信息不减——不构成过度降级 | `repro-r13-coordinator.test.ts` Q15、`repro-r13-astra.test.ts:121`、`fix13-regressions.test.ts:125,145` |
| C-02 | FIXED | R13 的 PARTIAL 残余即 B-01 判据带宽；B-01 修复后「定性不得超出证明范围」契约无直接反例：容差外腿一律「close ratio」，原始触发 0.909 与带宽五档（1.42/1.5/2.5/7.07/0.65）双形均中性（迁移集 48 项全绿） | `fix12-regressions.test.ts:121-145`、Q1–Q6、Astra 边界矩阵 |
| K-03 | FIXED | R13 的 PARTIAL 残余三条（B-01/B-02/B-03）全部关闭；证据陈述可证性全域无新缺口：同 finding 互斥扫描（假设文本/证据说明/missingEvidence/披露口径）除 A-01 措辞外无新矛盾，门禁行集与公式层未被 fix-13 触及（diff 仅判据、窗口元数据与分组句） | Q1–Q15、Astra 33 项、fix13 回归 5 项 |

FIX13_REPORT §4 四处断言改写复核（协调员 git diff 独立核实）：P5 与 fix11 同形（2.5 腿改 close ratio + 否定断言）、fix12 C-02 两项（3.333/4.4 腿改中性 + 否定断言）均按新契约改钉并注明残差理由，强度不降反升；§5 三项偏离（容差字段名 priceTolerancePct、B-03 cluster 级分流、e2e 噪声隔离）与实现一致，接受。

## 4. 判据与回归抽查

**判据边界**：8% 边界双侧包含（1.84/2.16 split-like）、刚出边界中性（1.83/2.17、Astra 的 1.839999/2.160001）；配置跟随双向成立（4%→1.9 中性、5%→1.9 split-like、20%→2.5 split-like、31%→1.42 split-like）；log 附加条件在宽容差下独立否决（1.4@31%：容差通过但离无跳变更近 → 中性），在默认 8% 下合格区间整体位于 √2 之上、不可能误杀，倒数方向对称。候选归属无误：容差内比值的 log 最近候选必为其容差候选（候选相邻倍率 ≥1.25，log 距离 0.077 < 0.146，无错配面）。

**窗口括注**：三路径括注日期等于实际中位数行集（含邻居 ex-date 过滤形，R5 rowRefs 交叉核实）；pre/post 任一侧为空时不呈现范围、比值 unavailable、无 undefined 文本（R6/R7、Astra 空侧矩阵）；零中位数披露口径不变（fix13 回归 + R6）。

**合并分流**：混合 cluster 假设文本逐腿定性完整（R8），分组句中性化不丢信息；全 split-like cluster 保留原句（fix13 回归钉死）。

**互斥与保守性**：同 finding 内假设文本、证据说明、missingEvidence、披露口径无新互斥（A-01 为措辞歧义非互斥）；全部探针 finding 结论保守，错误 CONFIRMED 为 0（R10；Astra 正向对照：记录 4:1 与观测 1 的 CONFIRMED 由既有替代因子规则支持，属正确确认）。

**回归**：AA-01..AA-08 精确多重集一致（verify:fixtures 全过，期望未动）；repro-r13 迁移集 15+33 项仍绿（本机 737/737 含迁移集）；确定性序列化双跑一致（R9 覆盖混合 cluster、记录、check 三形，固定 createdAt 后字节相同）。

## 5. 新发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r14_coordinator_run.txt`（R11 失败/R12 对照通过）。

### 5.1 A-01 合并证据句「adjacent」可被读作连续交易观测（Astra，协调员复现）

- **严重度**：P3｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:1069-1071`（mergeNote 文案）、`:1090-1092`（「adjacent」拼接）、`:1424-1428`（聚类规则：锚点间隔 ≤ SPLIT_WINDOW_SIZE=5 行即同 cluster）
- **问题**：同 cluster 两锚点可相隔至多 5 行、中间隔着平坦观测，但证据说明一律称「adjacent split-like jumps」。该词在锚点序列意义上成立，但读者可理解为连续交易观测。finding 的日期、比值、结论均正确，逐腿日期在假设文本与证据中均明示，故 P3（措辞精度）。该措辞先于 fix-13 存在，非本轮修复引入。
- **触发**：收盘序列 100×5（03-05..03-09）、50×5（03-10..03-14）、25×5（03-15..03-19），无记录：锚点 03-10 与 03-15 相隔 5 行、中间 4 行平坦，合并为一 finding（组合比值 4），两腿证据均称「adjacent split-like jumps within one window」。
- **期望**（§6.2、§7.4 证据陈述精度）：分组句改述为不暗示连续性的窗口归属措辞（如「split-like jumps within one window are reported as one hypothesis」去掉 adjacent，或按锚点是否相邻行分流措辞）；中性变体同款。
- **复现**：`repro-r14-coordinator.test.ts` R11（失败复现）；R12 对照（相邻日锚点时 adjacent 准确，通过）。
- **修复方向**：mergeNote 去掉「adjacent」或按 cluster 内锚点行距分流；一句话改动 + R11 转绿迁入回归。不阻断发布冻结。

## 6. 已查无发现项（避免误报）

- **B-01 判据面**：边界内外、配置双向跟随、log 否决独立生效、倒数方向、候选错配面（数学上不可能）均无缺陷；锚点门禁（偏离 1 超容差）与逐腿判据的相互作用无新缺口（R4 形中 1.4 腿可成锚点且被 log 条件正确否决定性）。
- **B-02 窗口面**：记录路径窗口字段恒有值（中位数缺失时 hypothesis 不构建）、check 路径双侧非空才填充、零中位数时窗口日期为真实行集——无 `undefined` 呈现面、无误导性比值。
- **B-03 分流面**：单锚点带间隙形不拼接 mergeNote（仅 isMerged 拼接）；混合 cluster 逐腿信息完整；全 split-like 形保留原句。
- **回归与门禁**：AA 精确集、迁移集 48 项、确定性序列化、结论保守性全过；fix-13 diff 未触结论判定逻辑（`split-audit.ts:431-445` 结论谓词未变）、未触 fixture 期望/oracle/perf 规格。
- **非缺陷观察（不计 A 项）**：规格原文不在工作树，§6.2/§7.4 引用沿历轮报告；Astra 沙箱 EPERM 为环境限制，授权重跑与本机结果一致。

## 7. 后续建议（T013 复核不改源码）

1. **发布冻结**：P0/P1/P2=0，满足 T014 进入条件，本轮总评 GO。T013 可关闭。
2. **A-01 清理（冻结期并行，不阻断）**：mergeNote 去「adjacent」或按行距分流措辞，R11 转绿迁入 `tests/unit/`；一句话改动，无需整轮复审，定向核对即可。清理后独立审查残余为零，R1 简报可述 P0–P3 全零。

## 8. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_round14.md` | 复核提示词（入库） |
| `evidence/review/astra_output_round14.txt` | 复核完整输出原文（exit 0，30,972 tokens） |
| `evidence/review/repro-r14-coordinator.test.ts` | 协调员探针与复现（R1–R4=B-01 边界/跟随/log 否决、R5–R7=B-02 窗口行集、R8=B-03 混合分流、R9/R10=确定性/保守性、R11=A-01 复现、R12=对照） |
| `evidence/review/vitest.repro-r14.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r14.config.ts`） |
| `evidence/review/repro_r14_coordinator_run.txt` | 复现运行日志（11 passed / 1 failed，失败=R11 即 A-01 复现） |
| `evidence/review/gates_round14.txt`、`e2e_round14.txt` | 基线门禁日志（typecheck/build/verify:fixtures/verify-privacy 全 exit 0、unit 737/737、e2e 首跑 18/18） |

未验证事项（如实记录）：Astra 本轮完整产出最终答复，5 条裁定与 A-01 经协调员读码 + 独立探针成立；Astra 未复跑浏览器 perf 套件（仅查断言与 diff），协调员本机 e2e 首跑 18/18 已补；规格原文不在工作树，章节引用沿历轮报告。
