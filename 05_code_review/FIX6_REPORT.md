# P048 ActionAudit T013 fix-6 修复报告

Round 6 复审（7 FIXED / 2 PARTIAL / 新发现 J-01–J-05 全 CONFIRMED，P0=0、P1×4、P2×1，NO-GO）的修复按协调员 fix-6 裁定实现。裁定通则：**证据项与主计算同等受约束**——公式值、身份断言、组别归属、存在性措辞继承主检查的约束（归属确定性、日期范围、未知传播），同 finding 内多条证据不得互相矛盾。R6 复现基线：12 failed / 15 passed（27 项）；fix6-1 后 8/19，fix6-2 后 27/27 全绿并迁入 `tests/unit/`（映射见 §3），另新增 8 项裁定分支回归。结论状态全程不变（Codex 两组均以状态对拍验证，协调员复核）。

## 1. 分组提交

| 组 | Commit | 内容 |
| --- | --- | --- |
| fix6-1 联合区间辅助证据受约束 | `f3c272f` | J-02、J-03、csv 计数注释、同族三项（§2） |
| fix6-2 归属措辞与存在性分流 | （本 commit） | J-01、J-05、J-04、repro-r6 迁移 |

每组门禁证据：`evidence/test_logs/FIX6-<n>-gates.txt`；进度记录：`05_code_review/FIX6_PROGRESS.md`；Codex 提示词：`evidence/review/fix6_1_codex_prompt.md`、`fix6_2_codex_prompt.md`。

## 2. 逐条修复说明

### fix6-1（`f3c272f`）

- **现金子集分类（J-02/J-03/J-01/J-05 共同地基）**：`buildCheck` 新增 `classifyDroppedCash(date)`，按可靠日期先分流：`certainCashDropped`（certain 归属 + 可靠现金类型 + 本组日期）、`otherDateProvenCash`（可靠现金类型 + 可靠日期 ≠ 本组日期，可靠日期独立排除本组候选资格）、`attributionUnknownCash`（可靠现金类型、非 certain、非他日已证——日期不可靠或日期等于本组但 symbol 不可靠）、`unknownTypeThisDate` / `unknownTypeOtherDate` / `unknownTypeUnattributed`。fix6-1 阶段措辞经别名保持字节等价，fix6-2 再按子集重写。
- **逐组金额完整性**：`groupAmountsComplete(g)` = 该组无可用行缺金额，且无被删行可为该组追加现金/资本利得金额（certainCash@该组、attributionUnknownCash、unknownTypeThisDate@该组、unknownTypeUnattributed 破坏完整性；他日已证行不影响本组）。
- **J-02 INTERVAL_JOINT**：逐组呈现——完整组数值 `D=<total>, multiplier=<…>`，不完整组 `D=unknown, multiplier=unknown`；rowRefs 并入被删行引用；任一组不完整时说明联合比较无法完成。完整组真实零总额仍可呈现 D=0（已证事实）。
- **J-03 语义矛盾**：`provenNegativeDates` = INCLUDES 语义下金额完整且推导普通金额为负的组别。矛盾证据仅生成于负值组自身的 finding（自述数值与断言一致、引用本组行、措辞点名 ex-date）；`theoryBroken` 与结论改用 provenNegativeDates（结论状态等价：不完整组的可用集负值必伴随 missingAmount）；结论 conditionalNote 点名负值 ex-date；missingEvidence 的「记录与声明矛盾」项仅在负值组出现，金额不完整组改述「一致性无法验证（被删行使现金与资本利得总额未知）」或「可用记录缺金额」。对照组（bad→4 推导为正、无矛盾）保持。
- **同族三项**：RETURN_OF_CAPITAL 证据在有被删行时加 usable-only 限定；`distributionHypothesisText` 金额括号在有被删行动行时加 usable-records-only 限定；结论 note 点名日期（上条）。
- **csv 注释**：计数注释改述真实优先顺序——表头 tokenizer 错误与 MULTI_LAYER_HEADER 在限额判定前（报全量计数，超限亦然）；表头结构错误在限额判定后，超限时以 TOO_MANY_ROWS 拒绝（封顶披露、结构缺陷不单独报告），限额内结构拒绝报全量计数。纯注释，无行为变化。

### fix6-2（本 commit）

- **J-01 他日 certain 子集**：合成组解释与 missingEvidence 按子集逐条成句。他日已证现金行：certain 归属者「A dropped cash record dated <date> (<行身份>) is proven to belong to another ex-date of the joint interval and is not a record for <exDate>」；symbol 不可靠但日期可靠者「reliably dated <date> … is not a record for <exDate>, although whether it belongs to this symbol cannot be proven」。归属真未知者保留「may also involve / whether they belong to this symbol and date cannot be proven」。与同 finding 的 DROPPED_ACTION certain 分组（falls in the interval）一致。
- **J-05 逐行限定**：未知类型句式一律带行身份（`the dropped row(s) with unknown type (actions:actions.csv:2) may involve a cash distribution`），他日未知类型行单列日期句；整体句式「the dropped action row(s) cited have unknown type」消除。
- **J-04 可靠日期分流**：`unknownActionRows` 按可靠日期分 `offDateUnknownRows`（可靠日期 ≠ 事件日）与 `eventDateUnknownRows`。档位：有当日候选 → unknown（标准措辞、引用当日候选行身份）；仅剩异日行且全部 symbol 可靠（⇒ 本 symbol 他日行）→ absent + 异日披露证据；仅剩异日行但含 symbol 不可靠行 → unknown 的异日变体（`unknownOffDateOnly`）：hypothesis、counterEvidence、missingEvidence 均披露可靠日期、明示其不能为当日记录，不确定性仅限 symbol 归属。新增证据项 `SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION` 逐行披露异日行（日期 + 行身份 + 可靠日期排除当日候选）；certain 拆股异日行仍走既有 OFF_DATE_DROPPED_SPLIT 通道。missingEvidence 标准 unknown 句改述可用性/存在性分离：「No usable corporate action record is available …; whether an original record declaring a split at this date exists cannot be determined」。
- **repro-r6 迁移**：两复现文件迁入 `tests/unit/`，`vitest.repro-r6.config.ts` 删除（运行日志保留，同 fix-5 口径）。

## 3. 回归测试位置与迁移映射

R6 复现 27 项（astra 11 + coordinator 16）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：

| 来源 | 迁入 | 内容 |
| --- | --- | --- |
| `evidence/review/repro-r6-astra.test.ts` | `tests/unit/repro-r6-astra.test.ts` | J-01 A/B、J-02 双变体、J-03 A/B+对照、J-04 A1/A2/B、J-05（11 项） |
| `evidence/review/repro-r6-coordinator.test.ts` | `tests/unit/repro-r6-coordinator.test.ts` | Q1–Q12 对照矩阵 + Q2/Q2b 缺陷（16 项） |
| 新增 | `tests/unit/fix6-regressions.test.ts` | 8 项：J-02 不可归属行使可用组亦不完整/完整联合数值呈现、J-03 资本利得被删不可验证、J-01 symbol 不可靠他日行、J-05 certain 分支限定、J-04 absent 分支/混合分支/certain+unknown 并存 |

## 4. 断言改写与理由

**无断言改写。** 两组修复后既有 394 项单测全部原样通过（fix6-1、fix6-2 门禁各复跑一次），repro-r6 27 项原样转绿。fix5 的 L-02 联合区间回归（fix5-regressions「a cash row certain only for another ex-date」）断言仅要求不冒充当日身份 + cannot be determined，新措辞仍满足，无需改写。

## 5. 与裁定的偏离与实现细化

1. **J-04 档位二分（Q3 约束）**：R6 期望允许「全部候选可靠异日时入 absent 或保留 unknown 明示日期」两路；协调员探针 Q3（symbol 不可靠异日行）钉死 unknown 档（禁 absent 句、禁 OFF_DATE_DROPPED_SPLIT、须含 cannot be determined）。实现按 symbol 可靠性二分：异日行全部 symbol 可靠 → absent（当日存在性已证伪，A2 型）；含 symbol 不可靠行 → unknown 异日变体（不确定性仅限 symbol 归属，当日候选资格已被可靠日期排除）。与裁定「可靠日期且异日的行不进当日候选」一致。
2. **协调员三处措辞小修（fix6-2 内）**：Codex 初稿在异日变体的主解释/missingEvidence/hypothesis 中以整体句式描述 symbol 归属未知，混合情形（可靠+不可靠 symbol 并存）下过宽；改为逐行限定（「for the row(s) whose symbol attribution is unknown」、missingEvidence 名单仅列 symbol 不可靠行、hypothesis「whether they all belong」）。同族原则的当场应用。
3. **J-03 结论等价性**：theoryBroken 由 interval 级 ordinaryNegative 改为 provenNegativeDates；不完整组的可用集负值恒伴随 missingAmount（被删行或缺金额），故结论状态逐输入不变（Codex 状态对拍 + 全量回归证实）。
4. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试与门禁日志（同 fix-4/5 口径）。

## 6. 最终门禁

| 命令 | Exit | 结果 |
| --- | --- | --- |
| `npm run typecheck` | 0 | — |
| `npm run test` | 0 | 42 files / 429 tests 全过（基线 394 + repro-r6 迁移 27 + 新增 8） |
| `npm run build` | 0 | — |
| `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
| `npm run test:e2e` | 0 | 18 passed（含 perf 50k/250k） |
| `node scripts/verify-privacy.mjs` | 0 | 全 PASS |

Repro 基线 12 failed / 15 passed（27 tests）→ fix6-1 后 8/19 → 迁移后 27/27 全绿，缺陷断言未弱化（无改写，§4）。两组门禁证据：`evidence/test_logs/FIX6-1-gates.txt`（394 tests + e2e）、`FIX6-2-gates.txt`（429 tests + e2e + privacy），六命令 exit 均为 0。
