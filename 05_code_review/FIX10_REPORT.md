# P048 ActionAudit — T013 fix-10 修复报告

## 1. 摘要

- 修复对象：R10 报告（`05_code_review/REVIEW_REPORT_R10.md`）新发现 E-01–E-07（P1×2、P2×3、P3×2，全部 CONFIRMED）。
- 协调员通则（BUILD_LOG 末节）：证据陈述作用域统一——任何全域/完整性陈述的作用域必须与 finding 实际引用范围一致，并计入被删观测；呈现依赖假设的计算即触发披露。
- 两组提交（分支 `p048-fix10`，base `9f8370a`）：
  - fix10-1 `83eda4b`：E-01、E-02。
  - fix10-2（本报告所在提交）：E-03–E-07 + repro-r10 迁移。
- repro-r10：基线 9 failed / 6 passed → fix10-1 后 6 failed / 9 passed → fix10-2 后 15/15 全绿，逐字节迁入 `tests/unit/repro-r10-coordinator.test.ts`（cmp 与迁移前一致，exit 0），`evidence/review/vitest.repro-r10.config.ts` 已删除。
- 新增回归 `tests/unit/fix10-regressions.test.ts` 25 项（fix10-1 10 项 + fix10-2 15 项）。单元测试 554（50 files）→ 594（52 files）。AA fixture 期望与规格原文未动；结论保守性不变（错误 CONFIRMED 仍为 0，verify:fixtures 53 项全过）。

## 2. 逐条修复说明

### E-01（P1）记录拆股「首个交易日」陈述计入被删观测

- `src/core/split-audit.ts` 新增 `gapDroppedPriceRows(dropped, start, end, includeStart)`：对影响窗口的被删价格行按间隙 [exDate, 首个幸存行日期) 分 definite（certain + 日期可靠 + 落在间隙内）与 possible（日期可靠落在间隙但归属不确定，或日期不可靠、可能落在间隙）两集；日期可靠且在间隙外者排除。`droppedPriceGapText` 生成分集措辞（definite「falls/fall」、possible「may fall」，逐行 `role:fileName:row` 身份）。
- `checkSplitWindow` 的 SPLIT.ACTION_RECORD：无间隙删行时原句逐字节保留；有删行时改述为「The first surviving usable price row on or after the ex-date is …」+ 间隙删行点名（日期 + 行身份）+「the first trading day in the supplied price data cannot be proven from the surviving rows」，间隙行 ref 并入证据 rowRefs。冲突与坏数值双变体同路覆盖（两者均为 certain 价格删行）。
- 记录假设文本（`src/core/evidence.ts` splitRecordHypothesisText）：`buildRecordedHypothesis` 复用同一 affecting 集合算间隙集并经 `SplitHypothesis.gapDroppedPrices` 携带；有间隙删行时「first observed on trading day」改述为「first observed in the surviving price rows on trading day …」+ 间隙点名；无间隙删行时逐字节不变。

### E-02（P1）联合区间完整性兜底按联合作用域判定

- `src/core/distribution-audit.ts`：每事件 unknown 行集（金额行 + 缺金额行）进入 clusterEvents（`unknownRows`）；`hasUnknownDistribution` 与 `clusterHasUnknown` 改由该行集派生（语义不变）。
- missingEvidence：本事件 unknown 保留原句「The type of the unknown cash distribution is undeclared.」；每个 sibling ex-date 的 unknown 行另加一句点名 ex-date 与行身份（「An unknown cash distribution on ex-date … shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed.」）。完整性兜底句不变，因 missingEvidence 非空而不再触发。
- sibling proven-negative 路径未动（R10 §4 裁定：输入完整但与声明矛盾时完整性句字面为真，INTERVAL_JOINT 已明示 negated）。

### E-03（P2）假设披露判定覆盖 INTERVAL_JOINT 逐事件呈现

- `commonCurrencyBasisAssumed` 谓词新增条件：joint 且 prevClose 可用（非零）且任一事件呈现数值 D。呈现判定抽为 `presentsJointEventAmount(event)`（未被 provenNegative 否定 + cashCapGainComplete + subtractionComparable），与 perEvent 呈现分支共用同一函数，判定与呈现同集。UNKNOWN 语义下 D=3（跨类别相加）变体同覆盖。

### E-04（P2）已声明币种冲突点名冲突行

- missingEvidence 冲突句改述为「Conflicting currencies prevent comparing amounts with prices: {行身份 (币种) 清单}.」，清单为 universe 参与行（金额行 + 端点价格行）中全部已声明币种行，`role:fileName:row (CUR)` 格式。
- `ordinaryUncomputableReason` 冲突分支改述为「not computable (conflicting currencies: {普通金额分量行的已声明清单})」。
- INTERVAL_JOINT 限制句保留原句逐字节，后加一句「The conflicting rows are ….」同清单点名（同族扩展，见 §5③）。

### E-05（P2）未声明币种行不得求和呈现为已证小计

- `currencyBreakdown`：已声明币种组照常求和；未声明行逐行列示「undeclared {金额}」（行序），不再合并为单一小计。单行未声明呈现与改前逐字节一致（`undeclared 1`），既有单行呈现断言（如 repro-r9 的 `EUR 3 + USD 2 + undeclared 1`）不受影响。

### E-06（P3）零 pre 中位数时中位数比值呈现带假设披露

- 零 pre 中位数时价格比值按不可计算处理：checkSide 不传分子，observedRatio/supported 保持未定义，结论经既有路径为 INDETERMINATE；新增 missingEvidence 句「A zero pre-split median close prevents computing the price ratio.」（与零 post 中位数句、零 pre 量中位数句对称）。expectedPostClose 仍按 pre 中位数计算呈现（为 0）。
- 披露标志改按中位数呈现判定：`preMedianClose !== undefined && postMedianClose !== undefined && 窗口行全未声明`（中位数仅在币种基础已证时计算，已证条件蕴含）。记录假设文本呈现的「window-median close ratio is 0」由此带披露；冲突门禁时中位数未定义、标志仍为 false（fix9 回归保持）。

### E-07（P3）合并 single-day 比值跨删行间隙改述

- `buildMergedHypothesis` 每锚点按 (前一幸存行日期, 锚点行日期) 间隙算 definite/possible 删行集（复用 E-01 helper，includeStart=false）：definite 时改述为「Close ratio into … from the previous surviving row dated …, spanning dropped price data dated …（行身份）」；仅 possible 时改述为 previous-surviving-row +「may fall in this gap」；无间隙删行时原句逐字节保留。间隙行 ref 并入证据 rowRefs。
- 同族扩展：首锚点间隙有删行且事件日为幸存行日（坏数值变体）时，合并假设文本追加间隙说明（「…falls/may fall between the previous surviving row and {eventDate}, so the first day of the move cannot be proven.」）；冲突定日变体已有 observedNote 披露，不重复追加。

## 3. repro 迁移

- 迁移前 repro 15/15 全绿（Codex 记录 + 施工员以迁入后全量单测复核：594 含 15 项迁移测试全过）。
- `evidence/review/repro-r10-coordinator.test.ts` → `tests/unit/repro-r10-coordinator.test.ts`，施工员以 `git show HEAD:evidence/review/repro-r10-coordinator.test.ts` 与迁入文件 cmp 核对，逐字节一致（exit 0）；断言零改写。`evidence/review/vitest.repro-r10.config.ts` 已删除（同 fix-9 迁移口径）。

## 4. 断言改写清单及理由

共 5 处，均为 E-04 冲突句改述的必然结果；改写后仍逐字钉同一子句并新增行身份钉，强度不降（实为增强）：

| 位置 | 旧 → 新 |
|---|---|
| tests/unit/fix7-regressions.test.ts:69 | `ordinary not computable (conflicting currencies)` → `ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` |
| tests/unit/fix7-regressions.test.ts:73 | `ordinary=not computable (conflicting currencies)` → 同上新串（全串断言内） |
| tests/unit/fix8-regressions.test.ts:139 | `ordinary=not computable (conflicting currencies)` → 同上新串 |
| tests/unit/fix8-regressions.test.ts:140 | `ordinary not computable (conflicting currencies)` → 同上新串 |
| tests/unit/fix8-regressions.test.ts:173 | `Conflicting currencies (EUR, USD) prevent comparing amounts with prices.` → `Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), actions:actions.csv:3 (EUR), actions:actions.csv:4 (EUR), prices:prices.csv:2 (USD), prices:prices.csv:3 (USD).` |

## 5. 与裁定的偏离与实现细化

1. **E-06 前提与实现口径**：协调员 repro 的前提断言为 `check.price.observedRatio` 未定义、报告称结论 INDETERMINATE 正确；施工员探针实测修复前行为为比值 0 已定义（比值 = pre/post，pre 中位数 0 时分子为零）、结论 SUSPECTED_ANOMALY、且披露实际已存在（标志因比值已定义而为 true）。协调员的修复方向只写了标志改按中位数呈现判定，单改标志无法满足 repro 前提断言与期望结论。实现据此把零 pre 中位数比值定为不可计算（与零 post 中位数、零 pre 量中位数既有口径对称：零价格中位数不是可用比值观测），标志按中位数呈现判定；repro 原断言零改写通过，结论为协调员期望的 INDETERMINATE。此项超出报告字面修复方向，语义依据如上，请 R11 复核。
2. **E-07 假设文本同族扩展**：裁定只要求 single-day 比值证据改述；实现另在合并假设文本追加首锚点间隙说明（坏数值变体下「close moved … on {eventDate}」同样跨删行间隙陈述移动日）。与通则「陈述作用域统一」一致，冲突定日变体不重复追加。
3. **E-04 联合限制句点名**：修复方向点名 missingEvidence 与 ordinaryUncomputableReason；实现另在 INTERVAL_JOINT 限制句后加一句冲突行清单（原句逐字节保留，既有子串断言不受影响）。同族陈述同口径。
4. **possible 间隙集口径对齐**：Codex 首版在合并锚点间隙把 possible 集收窄为日期不可靠行；施工员复核后改回与记录路径一致（日期可靠落在间隙但 symbol 归属不确定的行同入 possible 集，措辞「unknown attribution … may fall」），并给 SINGLE_DAY_RATIO 证据补间隙行 rowRefs、合并假设文本间隙说明改用 definite+possible 双分句。改后全量门禁复跑全绿（见 §6）。
5. **e2e 噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4..9 口径。
6. **Codex 沙箱 EPERM**：Codex 两组沙箱内 Python oracle 子进程与 localhost 预览被拦、授权重跑通过；施工员本机亲自复跑全部命令（见 §6），结果一致。

## 6. 最终门禁（施工员亲自复跑）

日志：`evidence/test_logs/FIX10-1-gates.txt`、`evidence/test_logs/FIX10-2-gates.txt`。

| 命令 | fix10-1 | fix10-2 |
|---|---|---|
| repro-r10 | exit 1（6 failed / 9 passed，预期：E-03/E-03b/E-04/X-01/X-02/X-03 未修） | 迁移前 15/15（Codex 记录）；迁移后并入单测 |
| npm run typecheck | exit 0 | exit 0 |
| npm test | exit 0（564 passed，51 files） | exit 0（594 passed，52 files，含迁移 15 项） |
| npm run build | exit 0 | exit 0 |
| npm run verify:fixtures | exit 0 | exit 0 |
| node scripts/verify-privacy.mjs | exit 0 | exit 0 |
| npm run test:e2e | exit 0（18 passed） | exit 0（18 passed） |

## 7. Codex 额度情况

- fix10-1：Codex gpt-6.2-sol（codex-0.177.3，显式 --model，提示词 stdin）单次 exit 0，95,531 tokens。
- fix10-2：同路线单次 exit 0，86,872 tokens。
- 两组均无额度失败、无 cybersecurity-risk flag 拦截；施工员亲自施工部分仅为 §5④ 的三处对齐小改（possible 集口径、rowRefs、双分句）与报告/提交。

下一步：Astra round 11 定向复审（E 条逐条 + 陈述作用域抽查）；P0/P1=0 → T014。
