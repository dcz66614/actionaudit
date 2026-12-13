# P048 ActionAudit — T013 fix-12 修复报告

## 1. 元信息

| 项 | 内容 |
|---|---|
| 基线 | `fe698e0`（分支 `p048-fix12`；R12 NO-GO：P0=0、P1×1、P2×1、P3×2，C-01–C-04） |
| 修复 commit | fix12-1 `7f0e6a9`（C-01/C-02）；fix12-2（C-03/C-04 + repro 迁移 + 本报告，SHA 见 git log） |
| 施工方式 | 编码重活走 Codex `gpt-6.2-sol`（`codex-0.177.3`，显式 --model、stdin `-`、仅 --approve-for-me，提示词含授权防御性修复说明）；两组均单次 exit 0，**无额度失败**、无 cybersecurity-risk flag 拦截（fix12-1 34,841 tokens；fix12-2 35,475 tokens）。施工员逐组亲自读 diff 复核并复跑全部命令；fix12-1 窗口范围的括注位置由施工员做一处对齐小改（见 §5①）；repro 迁移与 fix12 回归由施工员亲自完成 |
| fail-before | 协调员 repro：5 failed / 21 passed（26 项，P3=C-04、P23/P24=C-01、P25=C-02、P26=C-03）；Astra 探针：3 failed / 12 passed（15 项），与 R12 报告一致 |
| 结论状态 | 全程未改任何结论/状态判定；AA fixture 期望未动；规格原文（`~/workspace/verify/p048/`）未动 |

总则执行：窗口统计量（中位数比值）、锚点观测（单日实际比值）、区间量（首日区间/组合比值）三类量在假设文本中严格区分——窗口比值只作窗口归属并标明窗口范围，定日移动只由锚点观测陈述，逐腿定性只对经逐腿评分的腿成立，single-day 标签按测量区间判定。

## 2. 逐条修复说明

### fix12-1（`7f0e6a9`）

- **C-01（P1）单锚点定日改用锚点比值**：`splitNoRecordHypothesisText` 单腿时定日移动改述锚点观测（`legs[0].ratio` 定于 `legs[0].date`，如「split-like ratio of 4.24 on 2026-03-11」），窗口中位数比值另述为窗口统计量（「a window-median ratio of 4」）并在括注标明窗口范围（`window {windowStartDate} to {windowEndDate}`，两端为实际参与计算的 pre 首行与 post 末行日期，`SplitHypothesis` 新增两字段、双 builder 填充）。多腿的 combined window ratio 同样带窗口范围括注。间隙与无间隙变体同路覆盖；两值相等时定日句仍为锚点比值（数值相同、归属可辨），既有「split-like ratio of 4 on 2026-03-10」钉死断言保持。P23/P24 与 Astra C-01 探针转绿。
- **C-02（P2）逐腿评分决定定性**：`legs` 新增 `splitLike` 字段，由新函数 `legIsSplitLike` 逐腿评分——腿比值在 log 空间离最近冻结候选比离无跳变（1.0）更近（`selectSplitCandidate(ratio).logResidual < logResidual(ratio, 1)`），与既有组合跳变门禁同一判据逐腿施加。评分通过的腿称 split-like（2、2.5、4.4、4.24 均通过），未通过的腿改中性措辞「a close ratio」（0.909、1.2）。split-like 定性自此只出现在经评分的层级：逐腿（评分通过时）与窗口/组合层（窗口比值经容差评分）。P25 与 Astra C-02 探针转绿；P4/P5/P21 逐腿定日断言零改写保持。

### fix12-2

- **C-03（P3）single-day 标签按测量区间**：`buildRecordedHypothesis` 新增 `measurementGapDroppedPrices`，以锚点测量区间（previous.date → current.date，`gapDroppedPriceRows(..., false)`）计算；`splitRecordHypothesisText` 的 ratioLabel 改由测量集决定。首日陈述继续用 ex-date 区间集（`gapDroppedPrices` 未动），两区间分离。删行在 ex-date 之前、恰在 ex-date、ex-date 之后、以及 unknown-attribution 行可能落在测量区间内四形均判 surviving-row；删行恰在 previous 幸存日（端点日）不跨测量区间、保持 single-day（回归钉死）。P26 与 Astra C-03 探针转绿。
- **C-04（P3）零 pre 中位数 expected withheld + 明示**：`checkSplitWindow` 在 pre 中位数为零时不生成 `expectedPostClose`（披露标志的 expected 分支随之收窄：pre-only 零中位数无派生呈现、不披露；有 post 时披露仍由 post 分支成立）；`splitCheckHypothesisText` 在零 pre 中位数时改述明示句「no expected post-split median close can be judged because the pre-split median close is 0 and is not a usable price observation」，与记录文本同口径。P3 转绿。

## 3. repro 迁移与新增回归

- `tests/unit/repro-r12-coordinator.test.ts`：与 `evidence/review/repro-r12-coordinator.test.ts` **逐字节一致**（cmp 核实），26/26。
- `tests/unit/repro-r12-astra.test.ts`：与 `evidence/review/r12.test.ts` **逐字节一致**（cmp 核实，本轮无需类型修正），15/15。
- `tests/unit/fix12-regressions.test.ts`（施工员新增 8 项）：C-01 两值相等时锚点定日 + 窗口范围、4.24 无间隙定日与窗口分离；C-02 腿 1.2 中性/3.333 split-like、4.4 腿评分通过；C-03 unknown 行测量区间 surviving-row 且首日仍已证、删行在 previous 日保持 single-day；C-04 SPLIT_ADJUSTED 零 pre withheld + 明示句、pre-only 零 pre 无派生呈现且不披露。

## 4. 断言改写清单

1. `tests/unit/fix10-regressions.test.ts:316`：零 pre 中位数时 `expectedPostClose` 期望由 `'0'` 改为 `toBeUndefined()`（C-04 withheld 契约的必然结果）；零 post 侧 `'50'` 不变。强度不变：仍钉同一内部契约点，改钉新契约。
2. `tests/unit/repro-r10-coordinator.test.ts:188`：`expect(check.expectedPostClose).toBeDefined()` 改为 `toBeUndefined()`（同上）；该测试的披露断言（X-02 本旨）不变且仍通过（post 分支使披露标志成立）。
3. 除上外既有断言零改写（fix12-1 后 635/635 原样通过；fix12-2 后 684 = 635 + 迁移 41 + fix12 回归 8）。

## 5. 偏离清单（请协调员/R13 裁量）

1. **窗口范围括注位置（施工员对齐小改）**：Codex 首版把「over the window … to …」接在比值之后，Astra 探针 `three dates and leg observations` 钉死「combined window ratio of 10 (」子串而失败。施工员把窗口范围移入括注首位（`(window {start} to {end}; candidate …)`），比值后直接跟括注，Astra 断言零改写转绿；窗口统计属性与范围信息不减。
2. **逐腿评分判据**：采用「离最近冻结候选比离无跳变更近」（组合门禁同判据），未叠加 8% 容差——2.5 腿离最近候选 3 的相对残差 16.7% 超容差，若叠加容差则 P5/fix11 钉死断言须改写；现判据下 2.5 与 4.4 为 split-like、0.909 与 1.2 为中性。判据为真实逐腿评分（最近候选 log 残差比较），非无条件定性；请 R13 裁量此判据强度。
3. **C-04 采用 withheld + 明示双措**：R12 §6.4 方向为二选一；任务简报要求「加不可判定明示」，实现同时 withheld 数值（P3 钉死不得呈现「expected post-split median close 0」子串，单纯加限定保留数值形无法转绿 P3）。内部 `expectedPostClose` 一并 withheld，故有 §4 两处断言改写。
4. **C-03 测量区间端点约定**：`gapDroppedPriceRows(..., includeStart=false)`，与合并路径 anchorGap 同约定——删行恰在 previous 幸存日或 current 日（端点日）不算跨测量区间。unknown-attribution 行在测量区间非空时计入 possible 集（标签 surviving-row），与 D-05/D-06 既有口径一致。
5. **Codex 沙箱 EPERM**：两组 Codex 沙箱内 Python oracle 子进程被拦（23 项失败均为 spawnSync python3 EPERM，同 fix-4..11 口径）；施工员本机全部命令亲自复跑全绿，无变通入仓。

## 6. 门禁结果（施工员亲自复跑，日志 `evidence/test_logs/FIX12-1-gates.txt`、`FIX12-2-gates.txt`）

| 命令 | fix12-1 后 | fix12-2 后 |
|---|---|---|
| repro-r12（协调员） | 24 passed / 2 failed（P3、P26 待 fix12-2，符合预期） | **26/26** |
| r12 Astra 配置 | 14 passed / 1 failed（C-03 待 fix12-2） | **15/15** |
| `npm run typecheck` | exit 0 | exit 0 |
| `npm test` | 55 files / 635 tests 全过 | 58 files / **684 tests** 全过（635 + 迁移 41 + fix12 回归 8） |
| `npm run build` | exit 0 | exit 0 |
| `npm run verify:fixtures` | exit 0 | exit 0 |
| `node scripts/verify-privacy.mjs` | — | exit 0 |
| `npm run test:e2e` | **18/18**（首跑全过） | **18/18**（首跑全过） |

下一步：Astra round 13 定向复审（C-01–C-04 逐条 + 三类量区分抽查）；P0/P1=0 → T014。
