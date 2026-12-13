# P048 ActionAudit T013 fix-4 进度

Round 4 复审（10 FIXED / 5 PARTIAL / 新发现 K-01–K-07 全 CONFIRMED，NO-GO）的修复按协调员 fix-4 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报七条）分组实现。R4 复现基线：astra 12 项缺陷断言失败、coordinator 27 对照通过 / 1 缺陷（K-07）失败。

## fix4-1 K-01 对齐可证性

- 复现红：`npx vitest run --config evidence/review/vitest.repro-r4.config.ts -t "K-01"` → 6 failed（变体 A–F）。
- 修复：`src/io/csv.ts` 移除未终止记录对齐检查的无条件豁免；tokenizer 输出每记录 `fieldCount` 与 `unterminatedFieldIndex`；归属字段对齐可证条件 = `fieldCount == header.length` 且字段位于未终止引号开启位置之前（引号占末列时其前字段可证），不满足则该字段及之后全部不可靠（计数条件为记录级，故计数不可证时全字段不可靠）。`src/core/types.ts` 与 `docs/DATA_DICTIONARY.md` 同步对齐可证性契约。
- 断言改写：`tests/unit/fix3-regressions.test.ts` F:80（未终止首行前缀可靠性）按新契约改写并注明理由；新增 `tests/unit/fix4-regressions.test.ts` 末列引号正向回归 3 项。
- 转绿：K-01 6/6 通过。门禁 `evidence/test_logs/FIX4-1-gates.txt`：typecheck/test/build/verify:fixtures 全 exit 0（test 34 files / 304 tests）。coordinator 探针 Q10/Q11/Q13 与 Q25 的旧契约断言在 fix4-3 迁移时按新契约改写（Q10/Q11/Q13 编码 fix-3 偏离①首行可靠性，Q25 编码旧 rowCount 对账）。

## fix4-2 K-02/K-03 五档证据 + K-05 逐行措辞 + K-06

- 复现红：K-02×2、K-03、K-05、K-06 共 5 failed。
- K-06：`csv.ts` noteDropped 的 reliableActionType 增加 ACTION_TYPES 枚举校验（与日期日历校验同标准）；消费者二次判断保留。
- K-05：`types.ts` 新增 `droppedCoverageText`（确定/可能分组、逐行 row 列表）；split/distribution 措辞函数改用之；session 四处 `every(certain)` 二值措辞改为分组子句（certain「for this session date」/ possible「may belong to this session date」，各带行号）。
- K-02：`SplitHypothesis.recordExistence` 五档（usable/dropped/unavailable/absent/unknown）；dropped 档引用被删行（code+行号）并改述 missingEvidence，unknown 档明示存在性不可判定，仅 absent 档保留确定无记录陈述；`evidence.ts` hypothesis 文本按档位措辞。
- K-03：合成分配组按可靠现金被删 / 类型不明被删分类措辞；`DistributionCheck.amountsUnknown` 标记无可用现金记录，证据 observed 与 hypothesis 文本呈现金额未知，不再呈现全零聚合；action_type 不可靠时结论保持 INDETERMINATE（missingAmount 使 computable=false）。
- 新增 fix4 回归 8 项（五档正向措辞、金额未知、split/session 混合措辞、mistyped 传播）。转绿 5/5。门禁 `evidence/test_logs/FIX4-2-gates.txt`：typecheck/test(312)/build/verify:fixtures/test:e2e(18) 全 exit 0。

## fix4-3 K-04/K-07 + repro-r4 迁移

- 复现红：K-04、Q25（K-07）2 failed。
- K-04：`audit.ts` errorFileLimitations 读取 unavailableFiles + manifest，整文件不可用单独表述（身份 + 拒绝码 + 无可用行 + 依赖检查 indeterminate），与普通解析错误行分开；TOO_MANY_ROWS 另注 rowCount 封顶。Worker 给验证段整文件限额 issue（TOO_MANY_ROWS/TOO_MANY_SYMBOLS）补 file 身份，limitations 不再退化为 unnamed input。
- K-07：rowCount = tokenizer 已遇数据记录数；限额拒绝在限额+1 处封顶计数（`countEncountered`），表头 tokenizer 错误路径同样计已遇记录（含表头引号吞并行）；对账式 = parsed + dropped + encountered-unprocessed。DATA_DICTIONARY、types.ts、export.ts 注释同步。
- 迁移：repro-r4 两文件 `git mv` 入 tests/unit（40 项全绿），`vitest.repro-r4.config.ts` 删除（运行日志保留）。断言改写：Q10/Q11/Q13（fix-3 偏离①首行可靠性→K-01 新契约）、Q25（旧对账→K-07 封顶契约，100005 行验证封顶）；Q6 弱断言改强（精确状态 + RowRef）。新增 fix4 回归 5 项（limitations 三情形、MULTI_LAYER/表头错误已遇计数）。
- 门禁 `evidence/test_logs/FIX4-3-gates.txt`：typecheck/test(357)/build/verify:fixtures/test:e2e(18)/verify:privacy 全 exit 0。
