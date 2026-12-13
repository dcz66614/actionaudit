# P048 ActionAudit T013 fix-9 修复报告

Round 9 复审（7 FIXED / 1 PARTIALLY_FIXED / 新发现 F-01–F-06 全 CONFIRMED，P0=0、P1×1、P2×2、P3×3，NO-GO）的修复按协调员 fix-9 裁定实现。裁定通则：**门禁行集完整性 + 披露自洽**——凡参与比值/中位数/公式计算的行全部进入相应门禁行集；报告披露与实际依赖一致。R9 复现基线：8 failed / 6 passed（14 项）；fix9-1 后 10/14（余 F-03–F-06）；fix9-2 后 14/14 全绿并迁入 `tests/unit/`（逐字节迁移，见 §3），另新增 fix9 回归 27 项（fix9-1 九项 + fix9-2 十八项）。

## 1. 分组提交

| 组 | Commit | 内容 |
| --- | --- | --- |
| fix9-1 门禁行集与依赖作用域 | `ea917e1` | F-01、F-02 + 数据字典同步 + fix9 回归（fix9-1 部分） |
| fix9-2 披露与措辞 | （本 commit） | F-04、F-03、F-05、F-06、repro-r9 迁移 |

每组门禁证据：`evidence/test_logs/FIX9-<n>-gates.txt`；进度记录：`05_code_review/FIX9_PROGRESS.md`；Codex 提示词：`evidence/review/fix9_1_codex_prompt.md`、`fix9_2_codex_prompt.md`（gpt-6.2-sol，两组均单次调用 exit 0，额度正常；fix9-1 的 F-01b Worker 通道由施工员补做，见 §2 与 §5 偏离①）。

## 2. 逐条修复说明

### fix9-1（`ea917e1`）

- **F-01（P1）**：合并拆股假设的币种门禁行集并入中间价格行 `rows[firstIndex:lastIndex]`（中位数行集不变）。中间行未声明或异币种时 `priceCurrencyBasisProven` 为 false：结论 INDETERMINATE、不发 SPLIT_LIKE_JUMP_NO_RECORD、SINGLE_DAY_RATIO 与 PRICE_RATIO 证据同步 withheld，`SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN` 点名中间行身份（`file:row (undeclared/USD)`）。门禁说明措辞由「median close ratio cannot be judged」拓宽为「window price ratios that use these rows cannot be judged」（`evidence.ts` 记录假设文本同步）。
  - **Worker 通道（施工员补做）**：Codex 首版只覆盖核心层——Worker 路径下 USD 中间行先被 validate 以 CURRENCY_CONFLICT 删行，假设锚点移至下一行并仍 SUSPECTED + code（repro F-01b 红）。补做三点：①窗口内确定（certain）CURRENCY_CONFLICT 价格删行并入币种门禁行集（合并假设与记录窗口同族）——幸存行的共同币种不能证明跨越已声明异币种删行的基础；门禁证据点名删行（`file:row (dropped before the audit: CURRENCY_CONFLICT)`），结论 INDETERMINATE、code 与比值证据 withheld；②锚点间隙内（首锚点 prev 行与首 post 行之间）的币种冲突删行是仅因币种声明被拒的完整价格观测，事件定日于最早此类删行日期，`firstObservedDate` 保留首个幸存 post 行，假设文本披露「first observed on trading day …; the audit dropped price data dated in between, so the first day of the move cannot be proven」；③坏数值类删行不移日（无观测可定日，H-05 对照锁定此口径，见 §5 偏离①）。
- **F-02（P2）**：`computableKinds` 移除全局 `priceComparisonProven` 前置条件，`distributionAmount` 改按每种解释的真实分量依赖门禁——完整性（既有）+ 分量金额行集的 `currencyBasis(...).comparable`（既有逐解释行集）；INCLUDES 理论被否定时全额 withheld 的前置条件保留。乘数（theoryBroken 全局门）、结论（computable）与 INTERVAL_JOINT 乘数呈现的 `priceComparisonProven` 门禁不变。ROC/unknown 币种未声明或冲突只作废依赖它们的解释（UNKNOWN_COUNTED）与自身呈现，不再作废 TOTAL/ORDINARY_ONLY/DOUBLE_COUNT 金额。数据字典 universe 定义同步收窄为逐解释分量行集 + 参与比较的金额行与端点价格行。

### fix9-2（本 commit）

- **F-04（P2）**：全部未声明共同基础假设动态披露。`DistributionCheck`、`SplitEventCheck`、`SplitHypothesis` 新增 `commonCurrencyBasisAssumed`：分配侧 = universe 全未声明且实际使用了假设（任一解释金额/乘数已呈现、负值矛盾已证、任一类别以 ≥2 行呈现纯小计、或普通金额由非空现金减非空资本利得导出）；拆股记录侧 = 窗口全未声明且价格比值已计算呈现；合并假设 = 门禁行集全未声明（假设存在即比值已用）；记录假设继承其检查的标志。`runAudit` 在任一检查依赖假设时向 limitations 追加一条（「Where no currency is declared for any of the compared amount or price rows, the audit assumes a common currency basis for those rows; …」），未依赖时 limitations 与此前逐字节一致。依赖假设的 finding 其完整性兜底句改为限定表述（「complete apart from currency declarations: … so this check assumes a common currency basis」），不再无条件称输入完整；合并假设在依赖时另在 missingEvidence 明示假设句。`evidence.ts` 的 ensureStrings 兜底同步走同一文本函数。
- **F-03（P3）**：零金额行退出币种参与者。`currencyBasis` 跳过 `cashAmount` 为零的行（价格行无此字段，不受影响）；`clusterAmountRows` 与 universe 全未声明判定同样只计非零金额行 + 价格行；未声明行点名不再点名零行。现金 EUR 2 + 资本利得 0（未声明）→ ordinary 可算为 2；现金 EUR 2 + ROC 0（未声明）+ EUR 价格 → 价格比较基础已证、乘数可算。类别呈现随之走纯小计（资本利得「0」）；真冲突时分币种明细仍汇总全部行。数据字典参与者定义补零金额例外。
- **F-05（P3）**：session 侧删行模板按集合实际单复数成句——`session-audit.ts` 四处 `sessionCoverageClauses`（certain/possible × intraday/daily，证据说明与 missingEvidence）主语与动词随行数（1 row was / N rows were；possible 档「1 dropped intraday row may belong … and was dropped」），`bar(s)` 模板同族（bar carries / bars carry、observed 与说明句）；`evidence.ts` session 假设文本三处同改。拆股侧同族清扫：RECORD_EXISTENCE_UNKNOWN 的 observed/说明、OFF_DATE_DROPPED_SPLIT 与 OFF_DATE_UNKNOWN_ATTRIBUTION 的 observed、missingEvidence 的 dropped row(s) 句均按集合单复数；分配侧 synthetic 句（attribution-unknown 现金行、unknown-type 行）与币种未声明点名（amount row/rows、price row）同改。计数、行身份与条款结构未动。
- **F-06（P3）**：币种基础未证时假设证据中性改述。missingEvidence 记录句以「this event」替代「the suspected split」，并追加「Whether the observed price move is split-like cannot be judged until the price currency basis is proven.」；`splitRecordNeeded` 未证变体改「would be needed to judge the observed price move as a split once the price currency basis is proven」；NO_ACTION_RECORD / DROPPED_ACTION_RECORD / RECORD_EXISTENCE_UNKNOWN 说明与异日删行句以「the observed price move cannot be confirmed as a split」「relates to this observed price move」「for this event」替代「the jump」预设；`evidence.ts` 兜底句改「A usable corporate action record for this event is unavailable.」。基础已证时措辞与此前逐字节一致（含「A corporate action record for the suspected split is missing.」）。

## 3. 回归测试位置与迁移映射

R9 复现 14 项（8 缺陷 + 6 对照）全部转绿并迁入，缺陷断言未弱化（改写项见 §4，均不在迁移文件内）：

| 来源 | 迁入 | 内容 |
| --- | --- | --- |
| `evidence/review/repro-r9-coordinator.test.ts` | `tests/unit/repro-r9-coordinator.test.ts` | F-01 双变体、F-02 双变体、F-03–F-06、C1–C6（14 项） |
| 新增 | `tests/unit/fix9-regressions.test.ts` | 27 项：fix9-1 九项（中间行未声明/USD 核心门禁、Worker 冲突删行门禁与间隙定日、记录窗口冲突删行门禁、干净合并对照、ROC 未声明/USD 依赖、unknown 未声明、现金未声明对照）+ fix9-2 十八项（F-04 动态披露四情形、F-03 零金额四变体、F-05 单复数、F-06 双通道中性措辞与已证对照） |

迁移逐字核实：迁移文件与原证据文件逐字节一致（施工员 `cmp` 复核，相对 import 深度相同）；`vitest.repro-r9.config.ts` 已删除（运行日志保留，同 fix-5/6/7/8 口径）。迁移后 repro 文件进入 typecheck 范围，`src/worker/protocol.ts` 的 CANCEL 变体补 `files?: never` 使 repro 辅助函数的 `WorkerRequest['files']` 索引类型成立（协议语义不变：CANCEL 本就不带 files）。

## 4. 断言改写与理由

**四处改写，强度不变**（均为 F-05 单复数修复的必然结果，断言仍钉同一子句、同一行身份/日期）：

1. `tests/unit/fix4-regressions.test.ts:242`：单条确定删行场景 `toContain('intraday row(s) for this session date were dropped')` → `toContain('1 intraday row for this session date was dropped')`。相邻的 possible 归属断言未动。
2. `tests/unit/fix8-regressions.test.ts:102`：单条未声明金额行 `/amount row\(s\) actions:actions\.csv:2.*common pricing basis/` → `/amount row actions:actions\.csv:2.*common pricing basis/`。
3. `tests/unit/fix8-regressions.test.ts:157`：单条未声明价格行 `/price row\(s\) prices:prices\.csv:3.*common pricing basis/` → `/price row prices:prices\.csv:3.*common pricing basis/`。
4. `tests/unit/repro-r7-astra.test.ts:168`：单条异日删行 `toContain('excludes them as records for the event date 2026-03-10')` → `toContain('excludes it as a record for the event date 2026-03-10')`。

其余既有断言零改写：fix9-1 后 522 = 513 + 9 新回归；fix9-2 后 554 = 522 + 14 迁移 + 18 新回归。

## 5. 与裁定的偏离与实现细化

1. **F-01 Worker 通道与间隙定日范围**：裁定「中间行未声明或异币种时假设转 INDETERMINATE 并点名行身份」在 Worker 路径下中间行先被删行，核心门禁行集无从包含它。实现把窗口内确定 CURRENCY_CONFLICT 删行并入行集（门禁语义等价：该行声明了异币种），并以间隙内冲突删行日期定事件日（repro F-01b 的 eventDate 断言即此口径）。间隙定日只对币种冲突删行生效：坏数值删行无可信观测，H-05 对照（repro-r7）锁定其事件日为观察日，初版全删行定日曾撞此对照，已收窄。记录窗口同族并入冲突删行门禁（裁定通则同族审查；只收紧结论）。
2. **F-05 分配侧价格行复数标签保留 `row(s)`**：币种未声明点名中，金额行复数用 `rows`、单数用 `row`；价格行单数用 `row`，复数（两端点价格均未声明）保留字面 `price row(s)`——协调员对照 C1 的正则 `/price row\(s\) prices:prices\.csv:2/` 逐字锁定该标签，迁移纪律要求 repro 逐字节不变。单数混用（F-05 缺陷本体）已消除；复数标签为协调员对照所钉，记此供 R10 裁量。
3. **F-04 依赖判定口径**：「实际依赖」按呈现/计算结果判定（金额或乘数已呈现、矛盾已证、多行纯小计、跨行相减导出普通金额；拆股侧比值已计算）。全未声明但一切金额被缺金额 withheld 且无多行小计的检查不触发披露（回归覆盖此情形）。分配侧 finding 在依赖假设且 missingEvidence 非空时不另加假设句（完整性兜底句不出现、不称完整；报告 limitations 承载披露）；拆股假设恒加明示句。两者均满足裁定「limitations 动态披露 + missingEvidence 不得称输入完整」。
4. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4/5/6/7/8 口径。
5. **Codex 沙箱 oracle/localhost EPERM**：Codex 两组均报告其沙箱内 Python oracle 与 localhost 预览被拦、沙箱外复跑通过；施工员本机亲自复跑全部命令（见 §6），结果一致。

## 6. 最终门禁

| 命令 | fix9-1 | fix9-2（最终） |
| --- | --- | --- |
| repro-r9 | 10/14（F-01/F-02 绿） | 14/14（迁入 unit 后计入下行） |
| `npm run typecheck` | exit 0 | exit 0 |
| `npm run test` | 49 files / 522 tests | 50 files / 554 tests |
| `npm run build` | exit 0 | exit 0 |
| `npm run verify:fixtures` | exit 0 | exit 0 |
| `npm run test:e2e` | 18 passed | 18 passed |
| `node scripts/verify-privacy.mjs` | exit 0 | exit 0 |

Repro 基线 8 failed / 6 passed（14 项）→ fix9-1 后 4/10 → fix9-2 后 14/14 全绿。断言改写四处（§4，强度不变）。两组门禁证据：`evidence/test_logs/FIX9-1-gates.txt`、`FIX9-2-gates.txt`，全部 exit 0（repro 在 fix9-1 阶段 exit 1 为 F-03–F-06 未修的预期状态）。规格原文（`~/workspace/verify/p048/`）与 AA fixture 期望未动。

**Codex 额度情况**：gpt-6.2-sol 两组均单次调用 exit 0（fix9-1 78,952 tokens、fix9-2 110,590 tokens），无额度失败、无 cybersecurity-risk flag 拦截；R9 时 Astra 的 workspace credits 耗尽未影响 Sol 路线。fix9-1 的 F-01b Worker 通道为 Codex 报告未覆盖面，由施工员补做（§2、§5 偏离①），非额度原因。
