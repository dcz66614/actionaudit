# P048 ActionAudit T013 fix-5 修复报告

Round 5 复审（8 FIXED / 4 PARTIAL / 新发现 L-01–L-05 全 CONFIRMED，P0=0、P1×3、P2×1、P3×1，NO-GO）的修复按协调员 fix-5 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报五条）实现。R5 复现基线：9 failed / 14 passed（23 项）；修复后 23 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3），另新增 14 项裁定分支回归。残余的 4 条 PARTIAL（K-02、K-03、K-05、K-07）与 L-01/L-05、L-02、L-03、L-04 分别同根，本轮一并关闭。

## 1. 分组提交

| 组 | Commit | 内容 |
| --- | --- | --- |
| fix5-1 证据证明精度 | `25aedb0` | 裁定 1、2、3、5（L-01、L-02、L-03、L-05） |
| fix5-2 计数披露 | （本 commit） | 裁定 4（L-04）+ repro-r5 迁移 |

每组门禁证据：`evidence/test_logs/FIX5-<n>-gates.txt`；进度记录：`05_code_review/FIX5_PROGRESS.md`。

## 2. 逐条修复说明

### fix5-1（`25aedb0`）

- **L-01 存在性集合与窗口集合分离（裁定 1）**：`buildMergedHypothesis` 的 `certainSplitDropped` 增加 `entry.exDate === current.date`（假设事件日）条件，并保持 certain 归属（可靠 symbol + 可靠日期 + 窗口内）与可靠拆股类型双校验。窗口内异日 certain 拆股行单列 `SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT` 证据：「A dropped split record dated <exDate> (<file identity>) falls in the judged window; whether it relates to this jump is unknown」，引用其行身份，不得冒充当日记录；missingEvidence 同步单列。异日行不强制 unknown 档——其可靠日期已排除当日存在性，仅剩它时为 absent（确定无记录陈述仍可证）；`unknownActionRows` 改为非 certain-split 的 affecting action 行（归属不明或类型不可靠才使存在性不可判定）。
- **L-02 现金身份要求 certain 归属（裁定 2）**：`buildCheck` 现金分类三分为 `certainCashDropped`（可靠现金类型 + certain 归属 + exDate == 本组 exDate，唯一可证明当日现金身份者）、`possibleCashDropped`（类型可靠但 symbol/日期归属不可靠，或仅对联合区间他日 certain）、`unknownTypeDropped`。合成组解释与 missingEvidence 按三类分别陈述：certain 存在时保留「Every cash distribution record for <exDate> was dropped」，possible 行单列「cash-type record(s) with attribution unknown may also involve <exDate>; whether they belong to this symbol and date cannot be proven」；无 certain 时入 unknown 档（「dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven…whether a cash distribution record exists cannot be determined」）。金额标未知（`amountsUnknown`）与结论 INDETERMINATE 不变。symbol 不可靠、日期不可靠双变体均覆盖（repro 变体 A/B 为日期变体，回归集补 symbol 变体与联合区间他日变体）。
- **L-03 逐行文件身份（裁定 3）**：`types.ts` 新增 `droppedRowIdentity`（`role:fileName:row`，与 RowRef.file 身份一致）；`droppedCoverageText` 的确定/可能两组行列表、split/distribution/session 的 `CODE at row N` observed 文本、validation 锚点文本全部改逐行携带文件身份，跨文件同行号可辨且与结构化 RowRef 一一对应。
- **L-05 not-provided 档位（裁定 5）**：`AuditInput.notProvidedFiles` 新增，Worker 在 actions/intraday 未提供时置位，与「已提供但不可用」（`unavailableFiles`）区分传递。`SplitHypothesis.recordExistence` 新增 `not-provided` 档：counterEvidence、missingEvidence 与 evidence.ts 假设句均按档措辞（「No actions file was provided, so whether a corporate action record declares a split at this date cannot be determined」），与「文件可用但无记录」的 absent 档明确区分；limitations 单列未提供行（actions：「No actions file was provided…」、intraday：「No intraday file was provided; session checks could not be performed.」）。

### fix5-2（本 commit）

- **L-04 rowCount 封顶披露（裁定 4）**：`countEncountered` 改全量已遇计数（去掉 `Math.min` 封顶与提前 break）；表头 tokenizer 错误路径的吞并行计数同样不封顶。仅 `TOO_MANY_ROWS` 拒绝把 `dataRowCount` 封顶为 limit+1，拒绝消息注明 counting stopped 且真实计数可能更高；limitations 封顶句改述为「The manifest rowCount is capped at the row limit plus one (limit rejection); the true encountered record count may be higher.」。非限额整文件拒绝（MULTI_LAYER_HEADER、表头 tokenizer 错误、表头结构错误）报完整已遇计数，对账式恒成立。`docs/DATA_DICTIONARY.md` §277 对账式注明封顶情形，§262 补 fix-5 证据精度契约（L-01/L-02/L-03/L-05）；`types.ts`/`export.ts` 计数注释同步。
- **repro-r5 迁移**：两复现文件迁入 `tests/unit/`，`vitest.repro-r5.config.ts` 删除（运行日志保留，同 fix-4 口径）。

## 3. 回归测试位置与迁移映射

R5 复现 23 项（astra 6 + coordinator 17）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：

| 来源 | 迁入 | 内容 |
| --- | --- | --- |
| `evidence/review/repro-r5-astra.test.ts` | `tests/unit/repro-r5-astra.test.ts` | L-01、L-02 A/B、L-03、L-04、L-05（6 项） |
| `evidence/review/repro-r5-coordinator.test.ts` | `tests/unit/repro-r5-coordinator.test.ts` | Q1–Q18 对照矩阵 + Q7b/Q8/Q9 缺陷（17 项） |
| 新增 | `tests/unit/fix5-regressions.test.ts` | 14 项：L-01 异日措辞/窗外/双行/unknown 交叉、L-02 symbol 变体+联合区间、L-03 distribution/session 身份、L-04 表头错误叠加超限/封顶披露/不误报封顶、L-05 三态对照（未提供/可用空文件/不可用） |

## 4. 断言改写与理由

| 测试 | 改写 | 理由 |
| --- | --- | --- |
| repro-r5-astra L-04 期望计数 | `dataRowCount == 10005` → `10004` | 原断言把表头行计入已遇数据记录（10005 = 文件总行数），与 rowCount 契约「表头除外」及 coordinator Q9 口径（100002）矛盾；10004 = 重复表头行 1 + 现金记录 10003，为完整已遇计数。缺陷断言强度不变（封顶值 10001 仍被拒），属复现测试算术纠正而非弱化，测试内已注明 |
| fix4-regressions K-05 两处行列表 | `(row 22)`/`(row 23)` → `(prices:prices.csv:22)`/`(prices:prices.csv:23)` | 裁定 3：覆盖措辞逐行携带文件身份 |
| fix4-regressions K-02 dropped 行引用 | `INVALID_SPLIT_RATIO at row 2` → `INVALID_SPLIT_RATIO at actions:actions.csv:2` | 裁定 3：同类逐行措辞携带文件身份 |
| repro-r4-coordinator Q14 | `DUPLICATE_SYMBOL_DATE at row 3` → `DUPLICATE_SYMBOL_DATE at prices:prices.csv:3` | 裁定 3：同上 |
| fix4-regressions K-04 limitations 精确句 | 封顶句改述为「is capped at the row limit plus one (limit rejection); the true encountered record count may be higher」 | 裁定 4：封顶披露须明示真实计数可能更高 |

另：distribution unknown 档句式在代码侧保留「whether a cash distribution record exists cannot be determined」子串（日期置于其后），fix4 既有断言无须改写。既有单测其余 352 项无一改写即全过。

## 5. 与裁定的偏离与实现细化

1. **L-04 实现路线**：裁定字面为「凡封顶（含表头拒绝叠加超限）须披露」；实现采用 R5 报告修复方向的第二路线——非限额拒绝不封顶、报完整已遇计数（复现断言 10004/100002 亦按此口径），封顶只发生在 `TOO_MANY_ROWS` 且披露真实计数可能更高。表头拒绝叠加超限情形因此无封顶可披露，manifest 计数完整，满足裁定的证明目的（计数不静默截断）。
2. **L-01 异日行不强制 unknown**：可靠日期的异日拆股行可明确排除其当日存在性，故仅剩异日行时为 absent 档 + 异日单列证据（R5 期望「异日记录可明确排除且无其他候选时为 absent」）；与归属不明行并存时为 unknown 档 + 异日单列证据。回归集四分支全覆盖。
3. **L-02 联合区间他日 certain 行**：certain 归属但 exDate 为联合区间内他日的现金行，对本组日期按 possibleCash 处理（其可靠日期证明它不属于本组日期）；同区间他日组自身的现金身份判定不受影响。回归集联合区间用例覆盖。
4. **L-05 intraday 侧**：intraday 未提供时无 session 检查可承载档位措辞，由 limitations 单列行承载；actions 未提供时分配侧无检查生成，同样由 limitations + 拆股假设 not-provided 档承载（同 fix-4 偏离②的落点口径）。
5. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试、文档与门禁日志（同 fix-4 偏离⑤）。
6. **环境噪声（如实记录）**：fix5-2 门禁首跑时 `validate.test.ts` 的 250k 行用例在机器负载 ~15 下触发 5s 默认超时（单独加长超时即过，本轮未触及 validate 代码）；负载回落后全量重跑干净通过，证据日志为干净运行。

## 6. 最终门禁

| 命令 | Exit | 结果 |
| --- | --- | --- |
| `npm run typecheck` | 0 | — |
| `npm run test` | 0 | 39 files / 394 tests 全过（基线 357 + repro-r5 迁移 23 + 新增 14） |
| `npm run build` | 0 | — |
| `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
| `npm run test:e2e` | 0 | 18 passed（含 perf 50k/250k） |
| `node scripts/verify-privacy.mjs` | 0 | 全 PASS |

Repro 基线 9 failed / 14 passed（23 tests）→ 迁移后 23/23 全绿，缺陷断言未弱化（L-04 一处算术纠正见 §4）。两组门禁证据：`evidence/test_logs/FIX5-1-gates.txt`（368 tests）、`FIX5-2-gates.txt`（394 tests），六命令 exit 均为 0。
