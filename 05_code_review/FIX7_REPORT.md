# P048 ActionAudit T013 fix-7 修复报告

Round 7 复审（4 FIXED / 3 PARTIALLY_FIXED / 新发现 H-01–H-08 全 CONFIRMED，P0=0、P1×6、P2×1、P3×1，NO-GO）的修复按协调员 fix-7 裁定实现。裁定通则：**公式可证性与影响范围按最小作用域**——①公式层：币种冲突阻止一切跨币种算术、被否定理论不得以有效事件呈现、未知按分量传播不整组未知；②范围层：不完整限定按组别自身完整性触发、样本完整性只由相关行类型决定、存在性措辞只断言真正未决的维度。R7 复现基线：12 failed / 4 passed（16 项）；fix7-1 后 9 failed / 7 passed，fix7-2 后 16/16 全绿并迁入 `tests/unit/`（逐字节迁移，见 §3），另新增 17 项同族回归。结论状态全程不变（两组门禁全量回归证实；H-06 恢复可证矛盾证据时状态仍 INDETERMINATE）。

## 1. 分组提交

| 组 | Commit | 内容 |
| --- | --- | --- |
| fix7-1 公式可证性 | `eca485c` | H-01、H-02、H-06 + 逐类别完整性地基 |
| fix7-2 影响范围收窄 | （本 commit） | H-03、H-04、H-05、H-07、H-08、repro-r7 迁移 |

每组门禁证据：`evidence/test_logs/FIX7-<n>-gates.txt`；进度记录：`05_code_review/FIX7_PROGRESS.md`；Codex 提示词：`evidence/review/fix7_1_codex_prompt.md`、`fix7_2_codex_prompt.md`（gpt-6.2-sol，两组均单次调用 exit 0）。

## 2. 逐条修复说明

### fix7-1（`eca485c`）

- **逐类别完整性地基（H-06）**：组金额完整性按四类分别建模（cash_dividend / capital_gain_distribution / return_of_capital / unknown_cash_distribution）。被删行「可为类别 C 在 ex-date D 追加金额」当且仅当日期作用域成立（certain 且 exDate=D，或未被可靠日期证明为他日）且类型作用域成立（类型不可靠可为任一类别，或可靠类型恰为 C）。类别完整 = 无被删行可追加且该类可用行无缺金额。四类 OR 与原 `droppedAmountsUnknown` 逐输入等价；整体 `amountsComplete` 保持原义。`DistributionCheck` 新增 `cashCapGainDroppedUnknown`、`rocDroppedUnknown`、`amountsDroppedUnknown`、`ordinaryComputable` 供 fix7-2 收窄限定。
- **H-01 币种门禁**：逐组 `subtractionComparable`（该组现金+资本利得可用行的已定义币种 ≤1 种）。`provenNegativeDates` 改为 INCLUDES ∧ 现金+资本利得完整 ∧ 可相减 ∧ 推导为负——跨币种相减不再证明负值矛盾，可靠 ROC 删行也不再抑制可证矛盾（H-06 同条）。币种冲突时 interpretations 整体置空（`distributionAmount` 改可选、冲突时不产出），`ordinaryAmount` 置 0 占位且一切呈现（ACTION_RECORD observed、假设文本）改述 `not computable (conflicting currencies)`，原始分类金额照常数值呈现。同族扫描：MULTIPLIER_MATCH、资本利得 verdict 证据、累计乘数链均已受 theoryBroken/computable 门禁；SPLIT_FACTOR_STRIPPED 的「compared with」句补 theoryBroken 门禁。
- **H-02 被否定理论**：INTERVAL_JOINT 逐组三重门禁——provenNegative 组、现金+资本利得不完整组、不可相减组均呈现 `D=unknown, multiplier=unknown`；内部可比但区间币种冲突时保留数值 D、乘数 unknown。现金等于资本利得时 ordinary=0，TOTAL D 等于现金金额（非零）。纯资本返还（ROC）组的 TOTAL D=0。解释句仅在联合比较实际可算（theoryBroken 为假且 mDistribution 已定义）时使用「multiplied together and compared once」；不可算时改述组合方式并逐项点名原因（金额未知 / 币种冲突 / 理论被否定并点名 ex-date / 观测乘数不可用）。
- **H-06 一致性句**：改按现金+资本利得完整性触发，逐类点名未知总额（仅现金 / 仅资本利得 / 两者），删行归因只加于被删行可追加的类别，纯可用行缺金额时保留原缺金额措辞。仅可靠 ROC 被删时该句不出现、FIELD_SEMANTICS_CONTRADICTION 照常生成。

### fix7-2（本 commit）

- **H-03 限定收窄**：ACTION_RECORD 的 usable-only 限定（observed 后缀 + explanation 句）改以本组 `amountsDroppedUnknown` 触发；RETURN_OF_CAPITAL 限定改以 `rocDroppedUnknown`；假设文本限定改以 `cashCapGainDroppedUnknown`。missingEvidence 的「any cash distribution amount … beyond the usable records is unknown」子句删除（它恰在被删行全部被证明属于他日时触发，断言为假；逐子集子句已完整陈述未知项，既有测试只断言该子句不应出现）。同族复核：DROPPED_ACTION 改述为区间级断言（「total distribution amount across the observation interval is unknown」），不再暗示本组金额未知；missingAmount 与 INTERVAL_JOINT 的区间级计算门禁保持（计算守卫与证据限定分工不同）。
- **H-04 异日 unknown 变体**：RECORD_EXISTENCE_UNKNOWN 的 observed 按 unknownOffDateOnly 分支——异日变体改述「no split record for the event date; symbol attribution of off-date dropped row(s) undetermined」，非异日变体保留存在性不可判定。`only` 集合限定改为实际集合：explanation、missingEvidence、假设文本统一为「dropped row(s) with unresolved symbol attribution」，日期名单只列 symbol 不可靠行（`offDateSymbolUnknownRows`），引用行同步收窄。symbol 不可靠行的窗口措辞改述日历事实（「has a date inside the judged window range」），不再确定断言其落入本 symbol 的判定窗口；symbol+日期双可靠行的确定措辞保留（fix5 既有断言文本不变）。
- **H-05 中位数样本**：新增 `droppedWindowEvidence` 统一两处 SPLIT.DROPPED_ROWS，按 `entry.role` 拆分——价格删行 certain 落窗才断言「window medians were computed from incomplete input」，may-fall 价格行改述「may rest on incomplete input」，行动删行只陈述 corporate-action 输入不完整、不作中位数断言；missingEvidence 同步按价格样本/行动输入分别陈述。结论降级逻辑不变。对照（certain 价格删行）原句保留。
- **H-07**：certain 分支 attributionUnknown 句补 `(${droppedIdentities(attributionUnknownCash)})`，与非 certain 分支一致。
- **H-08**：otherDateProvenCash 与 unknownTypeOtherDate 的合成句及 missing 子句按行数单复数成句（主语、动词、record(s) 全部对应），大小写约定（certain 引导后 `. ` 连接大写、`; ` 连接小写）保持。
- **repro-r7 迁移**：两复现文件迁入 `tests/unit/`，`vitest.repro-r7.config.ts` 删除（运行日志保留，同 fix-5/6 口径）。

## 3. 回归测试位置与迁移映射

R7 复现 16 项（astra 10 + coordinator 6）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：

| 来源 | 迁入 | 内容 |
| --- | --- | --- |
| `evidence/review/repro-r7-astra.test.ts` | `tests/unit/repro-r7-astra.test.ts` | H-01、H-02、H-03 拆股变体、H-04 A/B、H-05+对照、H-06、H-07、H-08（10 项） |
| `evidence/review/repro-r7-coordinator.test.ts` | `tests/unit/repro-r7-coordinator.test.ts` | C1/C2/C5 缺陷 + C3/C4/C6 对照（6 项） |
| 新增 | `tests/unit/fix7-regressions.test.ts` | 17 项：fix7-1 九项（单组跨币种无矛盾/无数值普通金额、纯资本返还（ROC）组的 TOTAL D=0、仅 ROC 删行联合 D 数值+负值可证、同币种负值对照等）+ fix7-2 八项（ROC 限定同日变体、may-fall 价格行中位数措辞、他日复数不确定行、异日变体含可靠 symbol 行并存等） |

迁移逐字核实：两迁移文件与原证据文件逐字节一致（相对 import 深度相同，无需改路径）。

更正（见 [R8 复审报告](REVIEW_REPORT_R8.md) §5.6 G-06）：原报告混淆了普通股息为零和 TOTAL D 为零。现金等于资本利得时 ordinary=0，TOTAL D 仍等于现金金额。程序公式无误。

## 4. 断言改写与理由

**无断言改写。** 两组修复后既有 429 项单测全部原样通过，repro-r7 16 项原样转绿。fix7-regressions 在 fix7-2 中仅做测试辅助函数泛化（runWorker 参数化，expect 行零删除）。一致性句措辞由「because dropped rows leave the cash and capital-gain totals unknown」改为逐类点名句式——既有断言只要求含「cannot be verified」，强度不变。

## 5. 与裁定的偏离与实现细化

1. **H-01 interpretations 整体置空**：币种冲突时 interpretations 不再产出 `distributionAmount`（改可选字段），强于「仅门禁乘数呈现」——跨币种 D 合计本身即不可证明的派生值，与裁定「币种冲突阻止一切跨币种算术」一致；消费方（MULTIPLIER_MATCH、累计链）均已按 undefined 处理。
2. **H-04 异日变体断言事件日无记录**：假设文本与 observed 改述「no split record for the event date」——可靠日期已证明全部被删行非事件日候选、可用文件无事件日记录，事件日存在性实际已证伪，未决的仅 symbol 归属；recordExistence 档位仍为 unknown（窗口输入完整性未决，结论上限不变），与裁定「存在性措辞只断言真正未决的维度」一致。
3. **DROPPED_ACTION 区间级改述**：H-03 同族复核中将「total distribution amount is unknown」明确限定为观察区间级断言，避免完整组 finding 内暗示本组金额未知；触发条件（区间内有被删现金行）不变，结论降级不变。
4. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4/5/6 口径。
5. **Codex 沙箱 oracle EPERM**：Codex 两组均报告其沙箱内 Node 拉起 Python oracle 时 EPERM、改在沙箱外复跑通过；施工员本机亲自复跑全部六命令（见 §6），结果一致，无需 preload 类变通入仓。

## 6. 最终门禁

| 命令 | fix7-1 | fix7-2（最终） |
| --- | --- | --- |
| repro-r7 | 7/16（H-01/H-02/H-06 绿） | 16/16（迁入 unit 后计入下行） |
| `npm run typecheck` | exit 0 | exit 0 |
| `npm run test` | 43 files / 438 tests | 45 files / 462 tests |
| `npm run build` | exit 0 | exit 0 |
| `npm run verify:fixtures` | exit 0 | exit 0 |
| `npm run test:e2e` | 18 passed | 18 passed |
| `node scripts/verify-privacy.mjs` | exit 0 | exit 0 |

Repro 基线 12 failed / 4 passed（16 项）→ fix7-1 后 9/7 → fix7-2 后 16/16 全绿，缺陷断言未弱化（无改写，§4）。两组门禁证据：`evidence/test_logs/FIX7-1-gates.txt`、`FIX7-2-gates.txt`，六命令 exit 均为 0。规格原文与 AA fixture 期望未动。
