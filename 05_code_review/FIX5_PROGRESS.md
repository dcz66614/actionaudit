# P048 ActionAudit T013 fix-5 进度

## 基线（2026-12-13）

- 分支 `p048-fix5`，base `4d59e7a`。
- repro-r5 基线：9 failed / 14 passed（23 项）——astra 6 缺陷（L-01、L-02 A/B、L-03、L-04、L-05）+ coordinator 3 缺陷（Q7b、Q8、Q9），与 R5 报告一致。

## fix5-1 证据证明精度（L-01、L-02、L-03、L-05）

- L-01：`buildMergedHypothesis` 存在性集合与窗口集合分离——`certainSplitDropped` 增加 `exDate === current.date`（事件日）条件；窗口内异日 certain 拆股行单列 `SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT` 证据（「A dropped split record dated <exDate> (<identity>) falls in the judged window; whether it relates to this jump is unknown」），不强制 unknown 档（可靠日期已排除其当日存在性）；`unknownActionRows` 改为非 certain-split 的 affecting action 行。
- L-02：`buildCheck` 现金身份三分类——`certainCashDropped`（可靠现金类型 + certain 归属 + exDate == 本组 exDate）才证明当日现金身份；`possibleCashDropped`（类型可靠但归属不可靠，或仅对联合区间他日 certain）单列 attribution-unknown 措辞；合成组解释与 missingEvidence 按三类分别陈述；金额未知（`amountsUnknown`）与 INDETERMINATE 不变。symbol 不可靠与日期不可靠双变体均覆盖（回归集补 symbol 变体与联合区间变体）。
- L-03：`types.ts` 新增 `droppedRowIdentity`（`role:fileName:row`）；`droppedCoverageText` 行列表、split/distribution/session 的 `at row N` observed 文本、validation 锚点文本全部改逐行文件身份；确定/可能两组分别列述时每行带身份。
- L-05：`AuditInput.notProvidedFiles` 新增；Worker 在 actions/intraday 未提供时置位（与已提供但不可用的 `unavailableFiles` 区分传递）；`SplitHypothesis.recordExistence` 新增 `not-provided` 档（假设文本、counterEvidence、missingEvidence、evidence.ts 假设句均按档措辞「no actions file was provided…cannot be determined」）；limitations 单列未提供行（actions/intraday）。
- 既有单测改写 3 处（均属 L-03 行身份格式冲突）：fix4-regressions 两处、repro-r4-coordinator Q14 一处；另 distribution unknown 档句式保留「exists cannot be determined」子串（代码侧调整，无测试改写）。
- 新增回归 `tests/unit/fix5-regressions.test.ts` 11 项（L-01 异日/窗外/双行/unknown 交叉、L-02 symbol 变体+联合区间、L-03 distribution/session 身份、L-05 三态对照）。
- repro-r5：21 passed / 2 failed（仅 L-04、Q9，属 fix5-2）。
- 门禁（`evidence/test_logs/FIX5-1-gates.txt`）：typecheck/test（37 files / 368 tests）/build/verify:fixtures/verify-privacy/test:e2e（18 passed）全部 exit 0。e2e 重生成的截图与 T012 日志已恢复为父提交版本，不入提交（同 fix-4 偏离⑤口径）。

## fix5-2 计数披露（L-04 + repro-r5 迁移）

- L-04：`countEncountered` 改全量已遇计数（去掉 `Math.min` 封顶与提前 break）；表头 tokenizer 错误路径的吞并行计数同样不封顶。仅 `TOO_MANY_ROWS` 拒绝把 `dataRowCount` 封顶为 limit+1，拒绝消息注明 counting stopped 且真实计数可能更高；limitations 封顶句改述为「capped at the row limit plus one…the true encountered record count may be higher」。`docs/DATA_DICTIONARY.md` §277 对账式注明封顶情形（仅限额拒绝封顶、其余整文件拒绝报完整已遇计数），§262 补 fix-5 证据精度契约（L-01 存在性/窗口分离、L-02 现金身份归属、L-03 逐行身份、L-05 not-provided）；`types.ts`/`export.ts` 计数注释同步。
- repro-r5 迁移：`evidence/review/repro-r5-astra.test.ts`、`repro-r5-coordinator.test.ts` 迁入 `tests/unit/`（23 项全绿）；`vitest.repro-r5.config.ts` 删除（运行日志保留）。
- 断言改写 2 处：① repro-r5-astra L-04 期望 10005→10004——原断言把表头行计入已遇数据记录，与 rowCount 契约（表头除外）及 coordinator Q9 口径（100002）矛盾；10004 为完整已遇计数，封顶值 10001 仍被拒，缺陷断言强度不变，测试内已注明。② fix4-regressions K-04 limitations 精确句按 L-04 新披露措辞改写。
- 新增 L-04 回归 3 项（表头 tokenizer 错误叠加超限全量计数、限额封顶+limitations 披露、MULTI_LAYER 超限全量计数且不误报封顶），并入 `tests/unit/fix5-regressions.test.ts`（共 14 项）。
- 环境噪声：`validate.test.ts` 的 250k 行用例在机器负载 ~15 时两次触发 5s 默认超时（单独加长超时即过，代码未触及 validate）；最终门禁以干净全量运行为准，证据 `evidence/test_logs/FIX5-2-gates.txt`。
