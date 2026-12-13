# P048 ActionAudit — T013 fix-11 修复报告

## 1. 元信息

| 项 | 内容 |
|---|---|
| 基线 | `280b90b`（分支 `p048-fix11`；R11 NO-GO：P0=0、P1×3、P2×2、P3×2，D-01–D-07） |
| 修复 commit | fix11-1 `9d5fb74`（D-01/D-02/D-07）；fix11-2（D-03/D-04/D-05/D-06 + repro 迁移 + 本报告，SHA 见 git log） |
| 施工方式 | 编码重活走 Codex `gpt-6.2-sol`（`codex-0.177.3`，显式 --model、stdin `-`、仅 --approve-for-me，提示词含授权防御性修复说明）；两组均单次 exit 0，**无额度失败**、无 cybersecurity-risk flag 拦截（fix11-1 73,435 tokens；fix11-2 42,648 tokens）。施工员逐组亲自读 diff 复核并复跑全部六命令 |
| fail-before | `npx vitest run --config evidence/review/vitest.repro-r11.config.ts`：7 failed / 12 passed（19 项），与 R11 报告一致 |
| 结论状态 | 全程未改任何结论/状态判定；AA fixture 期望未动；规格原文（`~/workspace/verify/p048/`）未动 |

## 2. 逐条修复说明

### fix11-1（`9d5fb74`）

- **D-01（P1）零中位数自洽**：`checkSplitWindow` 两句零中位数 missingEvidence 改为「A zero pre/post-split median close is not a usable price observation, so the price ratio cannot be judged.」；记录假设文本在算术比值为 0 时明示「but the pre-split median close is 0 and is not a usable price observation, so the window-median ratio cannot be judged as a split factor」——算术值与推断可用性分开表述（R11 §6.1 第一方案，Astra 探针 `zero pre evidence agrees` 期望此形）。零量中位数句未动（分母为零、比值真不可算且无假设文本呈现量比值，无矛盾）。
- **D-02（P1）合并逐腿定日**：`SplitHypothesis` 新增 `legs: {date, ratio}[]`（记录路径单腿；合并路径逐锚点，首腿日沿用既有 eventDate——含冲突删行定日变体）。合并假设文本多腿时逐腿定日（「moved by a split-like ratio of 2 on 2026-03-11 and by a further split-like ratio of 2 on 2026-03-12, a combined window ratio of 4」），组合比值不再定日到单腿日；单锚点句逐字节不变（回归钉死）。
- **D-07（P1）空区间守卫**：`gapDroppedPriceRows` 在 `end <= start` 时两集皆空。幸存行恰在 ex-date 时首个交易日已证实，ACTION_RECORD 恢复「The first trading day … is {exDate}」；possible 行仍由 DROPPED_ROWS 证据与 missingEvidence 点名（回归钉死 definite-on-ex-date 变体）。

### fix11-2

- **D-03（P2）预期中位数披露**：`commonCurrencyBasisAssumed` 改为 pre 中位数已定义且（post 中位数已定义或 expectedPostClose 已呈现）且窗口全未声明。pre-only 的 UNADJUSTED 与 SPLIT_ADJUSTED 呈现均披露；post-only 无派生呈现不披露（回归钉死两变体）。
- **D-04（P2）冲突点名排除零行**：`declaredCurrencyRows` 增加 `participatesInCurrencyBasis` 过滤；普通金额冲突原因与主冲突句同口径，零金额行不再被点名（universe 路径本已过滤、行为不变）。
- **D-05（P3）记录假设间隙改述**：`gapDroppedPrices` 非空时括号标签改 `surviving-row ratio`，无间隙保持 `single-day ratio` 逐字节；与 D-01 零比值限定句同括号正确组合。
- **D-06（P3）混合间隙双集齐述**：锚点解释 definite/possible 独立成句拼接（多锚点 definite-only/possible-only/无间隙三形逐字节保持 fix-10 钉死文本）；单锚点在间隙非空时新增 SINGLE_DAY_RATIO 证据（definite/possible/混合三形，rowRefs 含间隙行），无间隙不发（回归钉死）。

## 3. repro 迁移与新增回归

- `tests/unit/repro-r11-coordinator.test.ts`：与 `evidence/review/repro-r11-coordinator.test.ts` **逐字节一致**（cmp 核实），19/19。
- `tests/unit/repro-r11-astra.test.ts`：与 `evidence/review/r11.test.ts` 仅差一行类型修正（见 §5②），断言零改动；Astra 配置 27/27。
- `tests/unit/fix11-regressions.test.ts`（施工员新增 10 项）：D-01 check-only 路径与零 post 对称、D-02 三腿定日与单锚点逐字节、D-07 definite-on-ex-date、D-03 SPLIT_ADJUSTED/post-only/已声明三变体、D-06 单锚点 definite 形与无间隙不发。

## 4. 断言改写清单

1. `tests/unit/fix10-regressions.test.ts:319`（R11 所指 F10:304）：零中位数 missingEvidence 期望句由「prevents computing the price ratio」改为新 cannot-be-judged 句（D-01 修复必然结果）；同处新增 pre 侧假设文本含「not a usable price observation」断言，强度增强。`window-median close ratio is 0` 断言保留（现带不可推断限定，见 §5①）。
2. 除上外既有断言零改写（594 项既有测试原样通过；fix11-1 后 594/594）。

## 5. 偏离清单（请协调员/R12 裁量）

1. **D-01 呈现口径**：采用 R11 §6.1 第一方案——算术比值 0 保留呈现但明示不可用于因子推断，missingEvidence 改 cannot-be-judged；未采用「一致 withheld 数值」方案。任务简报「不得称 ratio is 0」按「不得把比值呈现为可判定」执行：现文本称 ratio is 0 后紧跟「cannot be judged as a split factor」，与 missingEvidence 陈述一致，且与 Astra 探针期望（ratio is 0 + 无 prevents-computing）相符。若 R12 要求 withheld 形，改动面仅记录假设一处。
2. **Astra 迁移非逐字节**：`repro-r11-astra.test.ts:153` 两处 `endpoints[0]`/`[1]` 加非空断言 `!`（`noUncheckedIndexedAccess` 下原探针在 tests/unit 触发 TS2322；evidence/review 原件不在 typecheck 范围）。类型层修正，断言与行为零变化。
3. **D-06 单锚点证据新增**：R11 描述预设 SINGLE_DAY_RATIO 证据存在，但协调员 D-cand-7 为单锚点场景、修复前无此证据项（复现以 TypeError 失败）。实现按「间隙非空即发」补齐，与 E-07 改述同口径；单锚点无间隙仍不发，既有「不含 SINGLE_DAY_RATIO」断言（均为币种未证场景）不受影响。
4. **e2e perf 负载噪声**：fix11-1 首跑 loadavg ~11 下 perf 两项失败（250k min 25,638ms/限 8,000ms），50k 重跑过、250k 仍败；fix11-2 全量 e2e 重跑 18/18 全过（含两 perf）。fix11-1 diff 为纯措辞、与性能无关；两轮日志均保留（FIX11-1-gates.txt 含失败记录与说明）。
5. **Codex 沙箱 EPERM**：两组 Codex 沙箱内 Python oracle 子进程被拦、授权重跑全绿（同 fix-4..10 口径）；施工员本机六命令亲自复跑一致，无变通入仓。

## 6. 门禁结果（施工员亲自复跑，日志 `evidence/test_logs/FIX11-1-gates.txt`、`FIX11-2-gates.txt`）

| 命令 | fix11-1 后 | fix11-2 后 |
|---|---|---|
| repro-r11（协调员） | 15 passed / 4 failed（D-cand-4..7 待 fix11-2，符合预期） | **19/19** |
| r11 Astra 配置 | — | **27/27** |
| `npm run typecheck` | exit 0 | exit 0 |
| `npm test` | 52 files / 594 tests 全过 | 55 files / **635 tests** 全过（594 + 迁移 31 + fix11 回归 10） |
| `npm run build` | exit 0 | exit 0 |
| `npm run verify:fixtures` | exit 0 | exit 0 |
| `npm run test:e2e` | 16/18（perf 负载噪声，见 §5④） | **18/18**（含 perf 两项） |

下一步：Astra round 12 定向复审（D-01–D-07 逐条 + 同 finding 自洽抽查）；P0/P1=0 → T014。
