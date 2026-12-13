# P048 ActionAudit T013 fix-2 进度

## fix2-1 droppedRows 传播统一化（完成）

- 范围：裁定第 1 条全部 + N-03/N-07（覆盖 R-04/R-05 PARTIAL、N-01/N-02/N-03/N-07/N-13/N-14/N-15）。
- 实现：
  - `DroppedRow` 结构化：新增 `role` 与价格行 `date`；`AuditInput.droppedPrices` 通道（Worker 组装解析+验证两段被删价格行）。
  - 归属提取复用正式日历校验（`isCalendarDate`）；symbol 回退 defaultSymbol 仅在 symbol 列未映射时（N-02）。
  - 分配：现金/未识别类型被删行按区间（cluster）聚合传播全体成员（N-01/N-14）；被删拆股行使区间因子未知→INDETERMINATE（N-13）；被删价格行按区间覆盖降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED，N-15）；合成组证据引用被删行（N-03）；缺失金额断理论链（N-07）。
  - 拆股：窗口覆盖判定（隔离界 + 满窗位移）驱动被删价格行/被删拆股行/未识别类型行的降级；记录型与无记录假设同路。
  - Session：归属不可提取的被删行在 missingEvidence 注明归属不明。
- 回归：`tests/unit/repro-r2-dropped.test.ts` 15 测试（迁移 8 + 新增裁定分支 7）全绿。
- 门禁：typecheck/test(239)/build/verify:fixtures 全 exit 0（`evidence/test_logs/FIX2-1-gates.txt`）。

## fix2-2 状态与身份（完成）

- 范围：N-04、N-05、N-06/R-14、N-08（文档对齐）。
- 实现：
  - N-04：priceBasis UNKNOWN 时分配 CONFIRMED→SUSPECTED（保留机制 code 与条件性说明），与 session R-08 对齐。
  - N-05：RowRef.file 恒为 `${role}:${fileName}`；manifest 保留原始名、(role,fileName) 为映射键；anchorIssue 按身份重建；UI 证据显示身份名、manifest 表原始名+role（既有）。
  - N-06：整数解析失败改 INVALID_NUMBER；确定性码仅保留解析成功后的域违反；新增 `WARNING_VALIDATION_CODES`；`tests/unit/validation-codes.test.ts` 枚举 csv/validate 全部发出码并断言恰归一类 + 无陈旧条目（fail-closed）；DATA_DICTIONARY 码表同步。
  - N-08：接受分离条件，代码注释与 DATA_DICTIONARY R-07 表述对齐（三条件明示），行为不变。
- 回归：`tests/unit/repro-r2-status.test.ts` 9 测试（N-05/N-08 断言按裁定改写，理由见文件头）+ validation-codes 3 测试；既有 rowRefs 期望更新：repro-r11（R-11 改身份唯一性、R-12 两 ref）、repro-r01（1 ref 前缀）、audit.test（1 ref）、export.test（1 ref）、csv-parse（INVALID_VOLUME→INVALID_NUMBER ×2）。
- 门禁：typecheck/test(251)/build/verify:fixtures 全 exit 0（`evidence/test_logs/FIX2-2-gates.txt`）。

## fix2-3 输入与 oracle（完成）

- 范围：N-11、N-09/R-18。
- 实现：
  - N-11：扫描+解析合并为单一 tokenizer（`tokenizeCsv`，记录切分/单元格/物理起始行同一状态机）；畸形尾随引号→行级 INVALID_CSV、未终止引号→行级 PARSE_UNTERMINATED_QUOTE，均只丢本记录并进 droppedRows；PARSE_STRUCTURE_MISMATCH 整文件拒绝移除（码集与字典同步）。tokenizer 错误字段的归属按字段可靠性处理（畸形字段不可提取、未终止引号其后字段全不可提取），保守降级。
  - N-09：oracle 对齐——锚点合并（C-01 集群+守卫）、INCLUDES 派生普通金额（读 fixture.json config）、缺失金额断理论链/缺 AdjClose 只断观察链/缺端点仍成簇、同日多拆股唯一 exDate 窗口界（修 IndexError）、空窗口/零量 undefined、纳秒时间戳排序、拆股有效性（方向）对齐、jump 改为 TS 假设定义（AA-04..07 的退化 jump 变 null，expected.json 已重生成，其余字段逐项一致）。
- 回归：`tests/unit/repro-r2-csv.test.ts` 7 测试（迁移 N-11+对照组，新增未终止引号与传播）；oracle-parity 新增四项独立断言（锚点合并/INCLUDES/断链/同日多拆股，oracle 现算 vs TS）。
- 迁移收尾：`evidence/review/repro-r2-*.test.ts` 与 repro 配置已删除（git 历史保留，运行日志保留）；迁移映射：N-01/02/03/07/13/14/15→repro-r2-dropped，N-04/05/06/08→repro-r2-status，N-11+对照→repro-r2-csv。
- 门禁：typecheck/test(262)/build/verify:fixtures 全 exit 0（`evidence/test_logs/FIX2-3-gates.txt`）。

## fix2-4 UI（完成）

- 范围：N-10/R-21、N-12。
- 实现：
  - N-10：per-role loadSeq 代次上提 App 共享（beginLoad/isLoadCurrent/endLoad/invalidateLoad）；demo 载入按 role 取代次、逐 role 应用、按代次清加载标记；手动选择与 Remove 走同一代次。
  - N-12：Findings 计数文案改为 “Showing {rendered} of {visible} matching findings ({total} total)”，与实际渲染行数一致（新增 data-testid=findings-count）。
- 回归：E2E flow 11（demo 延迟读取下手动选文件不被覆盖、再次 demo 反超）、flow 12（251 findings 计数 250/251→251/251 与渲染行数一致）。
- 门禁：typecheck/test(262)/build/verify:fixtures/test:e2e(18) 全 exit 0（`evidence/test_logs/FIX2-4-gates.txt`）。
