# P048 ActionAudit T013 fix-3 修复报告

Round 3 复审（16 FIXED / 5 PARTIAL / 新发现 M-01–M-10 全 CONFIRMED，NO-GO）的修复按协调员 fix-3 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报八条）实现。R3 复现基线 12 缺陷断言失败 / 16 对照通过（28 项）；修复后 28 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3），另新增 11 项裁定分支回归。

## 1. 分组提交

| 组 | Commit | 内容 |
| --- | --- | --- |
| fix3-1 归属可靠性 | `0c9f0a3` | 裁定 1、2、5（M-01、M-02、M-05、M-06、M-08） |
| fix3-2 传播补全 | `e282bb9` | 裁定 3、4（M-03、M-04、M-09） |
| fix3-3 输入标准 | `c22fb1d` | 裁定 6、7（M-07、M-10）+ repro-r3 迁移 |

每组门禁证据：`evidence/test_logs/FIX3-<n>-gates.txt`；进度记录：`05_code_review/FIX3_PROGRESS.md`。

## 2. 逐条修复说明

### fix3-1（`0c9f0a3`）

- **逐字段可靠性契约（M-01、M-08，裁定 1）**：`DroppedRow` 新增 `reliableSymbol`/`reliableDate`/`reliableActionType`；值字段仅在可靠时携带，传播只用可靠字段做作用域判定，不可靠按未知保守处理。字段可靠条件：自身单元格解析无误（非空、日期日历合法、未被畸形/未终止引号污染）。tokenizer 改记全部畸形字段（`errors[]` + `unterminatedFieldIndex`），同一记录多个畸形字段全部标记不可靠，不再只标首个。ragged 行（单元格数 ≠ 表头数）全部归属不可靠。验证段被删行三标志按构造可靠（已解析行）。
- **未终止引号吞并（M-02，裁定 2）**：保持 CSV 语义（引号内容至 EOF），tokenizer 报告吞并行数与起始行（`swallowedLines`）；被吞并的每个物理行各产生一条 dropped 记录（归属全部不可靠、code `PARSE_UNTERMINATED_QUOTE`），`PARSE_UNTERMINATED_QUOTE` 验证 issue 锚定首行。被吞 span 内的记录不再静默消失，经保守降级传播。
- **归属作用域精确化（M-05、M-06，裁定 5）**：symbol 不可靠但日期可靠 → 只降级区间/窗口/sessionDate 覆盖该日期的检查（跨 symbol）；日期不可靠但 symbol 可靠 → 只降级该 symbol 的检查；两者皆不可靠 → 全降级。现金不可归属路径与拆股路径共用 (prevRow, exRow] 区间过滤，不再丢弃可靠 exDate。证据措辞：归属可靠且确定覆盖 →「falls in the interval / fall in the judged window」；归属不明 →「may fall in the interval (attribution unknown)」等，不确定不再写成确定。

### fix3-2（`e282bb9`）

- **被删日线传播至 session（M-03，裁定 3）**：`checkSessions` 新增 droppedPrices 通道；被删价格行（含 `DUPLICATE_SYMBOL_DATE` 被删的重复日线）使同 (symbol, sessionDate) 的 session 检查 INDETERMINATE（文件顺序不再翻转结论），证据 `SESSION.DROPPED_DAILY_BAR` 引用被删行并注明日线身份歧义/缺失；归属不可靠时按裁定 5 作用域保守降级。
- **累计链断裂（M-09，裁定 3）**：区间内存在被删价格行时，分配累计理论链断裂并保持 undefined；观察累计链同断（区间端点可能被置换）。区间自身乘数仍参与结论判定，降级方向不变（CONFIRMED→SUSPECTED 保持）。
- **文件级不可用证据（M-04，裁定 4）**：`FileParseResult.unavailableCode` 标记整文件拒绝（`FILE_TOO_LARGE`/`INVALID_UTF8`/`EMPTY_FILE`/表头 tokenizer 错误/`MULTI_LAYER_HEADER`/`TOO_MANY_ROWS`/列结构拒绝），Worker 另识别验证段整文件限额（`TOO_MANY_ROWS`/`TOO_MANY_SYMBOLS` 致 0 行）；`AuditInput.unavailableFiles` 传播至拆股/分配/session 检查。拆股无记录假设改述「无可用行动记录（actions 文件不可用：<code>）」，missingEvidence 含文件级条目，不再断言记录不存在；prices 不可用时审计仍产出报告（验证 findings + INDETERMINATE 检查），不崩溃。

### fix3-3（`c22fb1d`）

- **rowCount 标准（M-07，裁定 6）**：计数与逐行处理共用同一 ignorable 判定（无 tokenizer 错误且全单元格空白才算纯空行）；manifest `rowCount` = tokenizer 数据记录总数（已解析行 + 已丢弃记录，未终止记录按其跨越物理行数计，纯空行不计），三文件一致，恒与 rows+droppedRows 对账。既有测试期望无一受影响（原计数仅在「空白但带错误」记录上与新标准分歧）。
- **带符号整数（M-10，裁定 7）**：整数解析（volume、split_num、split_den）接受可选前导 +/- 后纯数字 → bigint；负 volume → `INVALID_VOLUME`（确定性矛盾→CONFIRMED），split_num/den ≤0 → `INVALID_SPLIT_RATIO`，其余不可解析 → `INVALID_NUMBER`。码集归类不变（两码本就在 CONFIRMED 集，`validation-codes.test.ts` 枚举仍全过）；DATA_DICTIONARY 同步整数文法、rowCount 标准与逐字段可靠性契约。

### PARTIAL 收尾对照（裁定 8）

| ID | R3 残余面 | fix-3 关闭证据 |
| --- | --- | --- |
| R-04 | 多畸形字段（M-01）与吞行（M-02）绕过保守归属 | 逐字段可靠性 + 吞并逐行 dropped：repro M-01×2、M-02 转绿；`fix3-regressions` 标志/吞并行测试 |
| R-05 | 归属不可靠误归属（M-01/M-08）、缺 symbol 区间外误降级（M-05） | ragged 全不可靠 + 日期有界作用域：repro P1a/P1b、M-05 转绿；symbol 有界回归（日期不可靠只降本 symbol） |
| N-02 | 多错误字段与 ragged 错位仍误归属 | 同一逐字段契约统一覆盖三机制：M-01、M-08 转绿，P7 对照保持 |
| N-11 | 未终止引号吞行（M-02）与多错误字段未覆盖 | tokenizer 全错误记录 + 吞并逐行传播：M-02 转绿，P4a/P4b 对照保持 |
| N-14 | 畸形 action_type 作第二错误字段被误认已知现金类型 | action_type 可靠性独立判定：M-01 变体 B 转绿 |

## 3. 回归测试位置与迁移映射

R3 复现 28 项（12 缺陷 + 16 对照）全部转绿并迁入，断言未弱化（仅文件头加迁移注记）：

| 来源 | 迁入 | 内容 |
| --- | --- | --- |
| `evidence/review/repro-r3-astra.test.ts` | `tests/unit/repro-r3-astra.test.ts` | M-01×2、M-02、M-03、M-04、M-05、M-06、M-07、M-10（9 项） |
| `evidence/review/repro-r3-coordinator.test.ts` | `tests/unit/repro-r3-coordinator.test.ts` | M-08×2（P1a/P1b）、M-09（P2）+ 16 项对照（P3/P4/P5/P6/P7/P8/P9/P10/P11/P12） |
| 新增 | `tests/unit/fix3-regressions.test.ts` | 11 项：可靠性标志直测、日期作第二畸形字段、symbol 有界传播、解析通道被删日线、prices 不可用不崩溃、空行计数、吞并行计数、负拆股比例、`+5`/`5.0` 整数 |

`evidence/review/vitest.repro-r3.config.ts` 已删除（git 历史保留，运行日志 `repro_r3_*_run.txt` 保留）。

## 4. 既有断言改写与理由

| 测试 | 改写 | 理由 |
| --- | --- | --- |
| `csv-parse.test.ts` 负 volume | 解析期 `INVALID_NUMBER` + rows=[] → 解析成功 volume=-5n、无 `INVALID_NUMBER` | 裁定 7：带符号整数是已解析数值，负量由验证层报 `INVALID_VOLUME`（CONFIRMED）；回改 fix-2 N-06 对该用例的期望，M-10 repro 在 Worker 层断言最终码与分级 |
| `repro-r2-dropped.test.ts` 两处 DroppedRow 字面量 | 补 `reliableSymbol/reliableDate/reliableActionType: true` | fix-3 DroppedRow 结构化契约要求三标志；断言不变 |

## 5. 与裁定的偏离与实现细化

1. **未终止记录首行归属**：Astra 修复方向曾建议未终止记录整体按不可归属；协调员裁定 1（逐字段独立判定）+ 裁定 2（被吞行逐行 dropped）组合下，首行引号前字段保持自身可靠性（如 `Y,2026-03-10,"bad` 的 symbol/date 可靠），引号字段及其后不可靠，被吞行全部不可靠。未知尾部由被吞行记录覆盖保守传播，首行精确归属只增加降级、从不升级。
2. **M-09 断链层级**：断裂在累计累积层实现——区间理论乘数仍计算并参与本区间结论（保持 P9 的 CONFIRMED→SUSPECTED 降级语义），但累计理论（及观察）乘数置 undefined 并保持。R3 修复方向「理论乘数置 undefined」若直达区间乘数会把 P9 类结论改判 INDETERMINATE，与既定降级方向冲突；累计层断链满足 P2 断言与 R-16 原则。
3. **M-04 覆盖面**：文件级不可用标注落在既有检查上（拆股假设改述、拆股/分配/session 的 missingEvidence 文件级条目）。intraday 文件不可用时不合成 session 检查（无 intraday 分组即无重构对象），文件级事实由验证 findings 与报告 limitations 承载。验证段整文件限额（`TOO_MANY_SYMBOLS` 等致 0 行）同按不可用处理，超出裁定「0 解析行」字面但同属整文件拒绝。
4. **rowCount 与吞并行**：未终止记录按跨越物理行数计入 rowCount，与其产生的 dropped 记录数一致（裁定 6「已解析行 + 已丢弃记录」）；tokenizer 原生记录数为 1 的读法会使 rowCount 与 droppedRows 对账失败。
5. **多错误 issue 锚定**：一条记录多个 tokenizer 错误只发一条验证 issue（未终止引号优先于畸形引号），全部错误字段仍逐一标记不可靠；issue 计数不随畸形字段数膨胀。
6. **现金归属确定性措辞**：经 droppedByKey 精确归属的现金行记为确定覆盖；经日期作用域进入的不可归属现金行（symbol 不可靠）措辞为「may fall in the interval (attribution unknown)」，即使其可靠日期确在区间内——symbol 归属仍不明。

## 6. 最终门禁

| 命令 | Exit | 结果 |
| --- | --- | --- |
| `npm run typecheck` | 0 | — |
| `npm run test` | 0 | 33 files / 301 tests 全过（基线 262 + repro-r3 迁移 28 + 新增 11） |
| `npm run build` | 0 | — |
| `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
| `npm run test:e2e` | 0 | 18 passed |
| `node scripts/verify-privacy.mjs` | 0 | 11 针全 PASS |

Repro 基线 12 failed / 16 passed（28 tests）→ 迁移后 28/28 全绿，断言未弱化。Perf 门禁随 e2e 全过（50k ≤5s、250k ≤8s，min-of-3 口径不变）。
