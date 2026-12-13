# P048 ActionAudit T013 fix-3 进度

## fix3-1 归属可靠性（裁定 1、2、5）— 完成（`0c9f0a3`）

- tokenizer 记录全部畸形字段（`errors[]` + `unterminatedFieldIndex`），未终止引号报告吞并物理行（`swallowedLines`）；每条被吞行产生一条归属全不可靠的 dropped 记录，`PARSE_UNTERMINATED_QUOTE` issue 锚定首行（M-01、M-02）。
- `DroppedRow` 新增逐字段可靠性 `reliableSymbol/reliableDate/reliableActionType`；值字段仅在可靠时携带。ragged（单元格数 ≠ 表头）全部归属不可靠（M-08）；验证段被删行三标志按构造可靠。
- 传播作用域精确化：可靠 symbol 排除他 symbol、可靠日期按窗口/区间/sessionDate 界定范围、不可靠字段按未知保守处理（M-05）；现金不可归属路径按 (prevRow, exRow] 区间过滤。
- 证据措辞：确定覆盖「falls in the interval / fall in the judged window」，归属不明「may fall in the interval (attribution unknown)」等（M-06）。
- repro-r3：基线 12 failed/16 passed → 本组后 5 failed/23 passed（余 M-03、M-04、M-07、M-10、P2，属 fix3-2/3）。
- 门禁（`evidence/test_logs/FIX3-1-gates.txt`）：typecheck/test/build/verify:fixtures exit 0（unit 262 全过）。

## fix3-2 传播补全（裁定 3、4）— 完成

- 被删日线（含 `DUPLICATE_SYMBOL_DATE` 被删重复行）经 `checkSessions` 新通道传播：同 (symbol, sessionDate) session 检查 INDETERMINATE，证据 `SESSION.DROPPED_DAILY_BAR` 引用被删行并注明日线身份歧义/缺失；归属不可靠时按裁定 5 作用域保守降级（M-03）。
- 分配累计链：区间内有被删价格行时理论与观察累计链断裂并保持 undefined；区间自身乘数仍参与结论判定（降级方向不变，P9 保持 SUSPECTED）（M-09）。
- 文件级不可用：`FileParseResult.unavailableCode` 标记整文件拒绝（FILE_TOO_LARGE/INVALID_UTF8/EMPTY_FILE/表头错误/MULTI_LAYER_HEADER/TOO_MANY_ROWS/列结构拒绝），Worker 另识别验证段整文件限额；`AuditInput.unavailableFiles` 传播至拆股/分配/session 检查。拆股无记录假设改述「无可用行动记录（actions 文件不可用：<code>）」，missingEvidence 含文件级条目，不再断言记录不存在（M-04）。prices 不可用时审计仍产出报告（验证 findings + INDETERMINATE 检查），不崩溃。
- repro-r3：本组后 2 failed/26 passed（余 M-07、M-10，属 fix3-3）。
- 门禁（`evidence/test_logs/FIX3-2-gates.txt`）：typecheck/test/build/verify:fixtures/test:e2e exit 0（unit 262、e2e 18 全过）。

## fix3-3 输入标准（裁定 6、7）— 完成

- rowCount 标准：计数与逐行处理共用同一 ignorable 判定（无 tokenizer 错误且全单元格空白才算纯空行）；`dataRowCount` = 已解析行 + 已丢弃记录（未终止记录按其跨越的物理行数计），三文件一致，manifest rowCount 与 rows+droppedRows 恒可对账（M-07）。
- 带符号整数：`volume/split_num/split_den` 接受可选前导 +/- 后纯数字 → bigint；负 volume → `INVALID_VOLUME`（CONFIRMED）、split_num/den ≤0 → `INVALID_SPLIT_RATIO`、其余不可解析 → `INVALID_NUMBER`（M-10）。码集归类不变（两码本就在 CONFIRMED 集），DATA_DICTIONARY 同步。
- repro-r3 28 项全绿并迁入 `tests/unit/repro-r3-astra.test.ts`、`tests/unit/repro-r3-coordinator.test.ts`（断言未弱化）；新增 `tests/unit/fix3-regressions.test.ts` 11 项裁定分支回归。
- 门禁（`evidence/test_logs/FIX3-3-gates.txt`）：六命令 exit 0（unit 33 files/301 tests、e2e 18 全过）。
