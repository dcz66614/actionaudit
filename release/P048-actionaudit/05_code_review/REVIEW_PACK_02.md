## 05_code_review/FIX2_PROGRESS.md (part 2/2)
SHA-256: fb0d873df38b9b011a7a2a1b381cfab0e776b702d1895f284ed424c0c5d7f617
Bytes: 5096
Lines: 43
Part: 2/2, lines 9-43

````text
0009|   - 分配：现金/未识别类型被删行按区间（cluster）聚合传播全体成员（N-01/N-14）；被删拆股行使区间因子未知→INDETERMINATE（N-13）；被删价格行按区间覆盖降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED，N-15）；合成组证据引用被删行（N-03）；缺失金额断理论链（N-07）。
0010|   - 拆股：窗口覆盖判定（隔离界 + 满窗位移）驱动被删价格行/被删拆股行/未识别类型行的降级；记录型与无记录假设同路。
0011|   - Session：归属不可提取的被删行在 missingEvidence 注明归属不明。
0012| - 回归：`tests/unit/repro-r2-dropped.test.ts` 15 测试（迁移 8 + 新增裁定分支 7）全绿。
0013| - 门禁：typecheck/test(239)/build/verify:fixtures 全 exit 0（`evidence/test_logs/FIX2-1-gates.txt`）。
0014| 
0015| ## fix2-2 状态与身份（完成）
0016| 
0017| - 范围：N-04、N-05、N-06/R-14、N-08（文档对齐）。
0018| - 实现：
0019|   - N-04：priceBasis UNKNOWN 时分配 CONFIRMED→SUSPECTED（保留机制 code 与条件性说明），与 session R-08 对齐。
0020|   - N-05：RowRef.file 恒为 `${role}:${fileName}`；manifest 保留原始名、(role,fileName) 为映射键；anchorIssue 按身份重建；UI 证据显示身份名、manifest 表原始名+role（既有）。
0021|   - N-06：整数解析失败改 INVALID_NUMBER；确定性码仅保留解析成功后的域违反；新增 `WARNING_VALIDATION_CODES`；`tests/unit/validation-codes.test.ts` 枚举 csv/validate 全部发出码并断言恰归一类 + 无陈旧条目（fail-closed）；DATA_DICTIONARY 码表同步。
0022|   - N-08：接受分离条件，代码注释与 DATA_DICTIONARY R-07 表述对齐（三条件明示），行为不变。
0023| - 回归：`tests/unit/repro-r2-status.test.ts` 9 测试（N-05/N-08 断言按裁定改写，理由见文件头）+ validation-codes 3 测试；既有 rowRefs 期望更新：repro-r11（R-11 改身份唯一性、R-12 两 ref）、repro-r01（1 ref 前缀）、audit.test（1 ref）、export.test（1 ref）、csv-parse（INVALID_VOLUME→INVALID_NUMBER ×2）。
0024| - 门禁：typecheck/test(251)/build/verify:fixtures 全 exit 0（`evidence/test_logs/FIX2-2-gates.txt`）。
0025| 
0026| ## fix2-3 输入与 oracle（完成）
0027| 
0028| - 范围：N-11、N-09/R-18。
0029| - 实现：
0030|   - N-11：扫描+解析合并为单一 tokenizer（`tokenizeCsv`，记录切分/单元格/物理起始行同一状态机）；畸形尾随引号→行级 INVALID_CSV、未终止引号→行级 PARSE_UNTERMINATED_QUOTE，均只丢本记录并进 droppedRows；PARSE_STRUCTURE_MISMATCH 整文件拒绝移除（码集与字典同步）。tokenizer 错误字段的归属按字段可靠性处理（畸形字段不可提取、未终止引号其后字段全不可提取），保守降级。
0031|   - N-09：oracle 对齐——锚点合并（C-01 集群+守卫）、INCLUDES 派生普通金额（读 fixture.json config）、缺失金额断理论链/缺 AdjClose 只断观察链/缺端点仍成簇、同日多拆股唯一 exDate 窗口界（修 IndexError）、空窗口/零量 undefined、纳秒时间戳排序、拆股有效性（方向）对齐、jump 改为 TS 假设定义（AA-04..07 的退化 jump 变 null，expected.json 已重生成，其余字段逐项一致）。
0032| - 回归：`tests/unit/repro-r2-csv.test.ts` 7 测试（迁移 N-11+对照组，新增未终止引号与传播）；oracle-parity 新增四项独立断言（锚点合并/INCLUDES/断链/同日多拆股，oracle 现算 vs TS）。
0033| - 迁移收尾：`evidence/review/repro-r2-*.test.ts` 与 repro 配置已删除（git 历史保留，运行日志保留）；迁移映射：N-01/02/03/07/13/14/15→repro-r2-dropped，N-04/05/06/08→repro-r2-status，N-11+对照→repro-r2-csv。
0034| - 门禁：typecheck/test(262)/build/verify:fixtures 全 exit 0（`evidence/test_logs/FIX2-3-gates.txt`）。
0035| 
0036| ## fix2-4 UI（完成）
0037| 
0038| - 范围：N-10/R-21、N-12。
0039| - 实现：
0040|   - N-10：per-role loadSeq 代次上提 App 共享（beginLoad/isLoadCurrent/endLoad/invalidateLoad）；demo 载入按 role 取代次、逐 role 应用、按代次清加载标记；手动选择与 Remove 走同一代次。
0041|   - N-12：Findings 计数文案改为 “Showing {rendered} of {visible} matching findings ({total} total)”，与实际渲染行数一致（新增 data-testid=findings-count）。
0042| - 回归：E2E flow 11（demo 延迟读取下手动选文件不被覆盖、再次 demo 反超）、flow 12（251 findings 计数 250/251→251/251 与渲染行数一致）。
0043| - 门禁：typecheck/test(262)/build/verify:fixtures/test:e2e(18) 全 exit 0（`evidence/test_logs/FIX2-4-gates.txt`）。
````

## 05_code_review/FIX2_REPORT.md
SHA-256: 8384bfec80c81d03ad71a4abaaa3c5e17202e9859bf0cc2b9dfb273bce4572ed
Bytes: 11519
Lines: 92

````text
0001| # P048 ActionAudit T013 fix-2 修复报告
0002| 
0003| Round 2 复审（24 FIXED / 6 PARTIAL / 新发现 N-01–N-15 全 CONFIRMED，NO-GO）的修复按协调员 fix-2 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报九条）实现。R2 复现基线 14 缺陷断言失败 / 2 对照通过；修复后 16 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3）。
0004| 
0005| ## 1. 分组提交
0006| 
0007| | 组 | Commit | 内容 |
0008| | --- | --- | --- |
0009| | fix2-1 droppedRows 传播统一化 | `60221a7` | 裁定第 1 条全部 + N-03/N-07（R-04/R-05、N-01/N-02/N-03/N-07/N-13/N-14/N-15） |
0010| | fix2-2 状态与身份 | `be11c51` | N-04、N-05、N-06/R-14、N-08 文档对齐 |
0011| | fix2-3 输入与 oracle | `a4a921b` | N-11、N-09/R-18 |
0012| | fix2-4 UI | `a216e05` | N-10/R-21、N-12 |
0013| 
0014| 每组门禁证据：`evidence/test_logs/FIX2-<n>-gates.txt`；进度记录：`05_code_review/FIX2_PROGRESS.md`。
0015| 
0016| ## 2. 逐条修复说明
0017| 
0018| ### fix2-1（`60221a7`）
0019| 
0020| - **结构化通道**：`DroppedRow` 新增 `role` 与价格行 `date`；`AuditInput.droppedPrices` 新通道（Worker 组装解析+验证两段被删价格行）；各 check 接收统一 dropped 上下文，降级只降不升（`downgradeForDroppedRows`：CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），降级时证据引用被删行、missingEvidence 注明归属不明情形。
0021| - **N-02/R-04 归属提取**：`rawDate` 复用正式日历校验（`isCalendarDate`，2026-02-30 不再归入不存在的日期组）；symbol 回退 defaultSymbol 仅在 symbol 列未映射时，映射列空单元格为不可归属。Session 侧既有保守归属（symbol 已知→该 symbol 全部 session 检查；symbol 不明→全部）由此真正生效。
0022| - **N-01/R-05 区间传播**：现金类与未识别类型被删行按观察区间（cluster）聚合去重后传入每个成员检查，同区间全体成员 INDETERMINATE 并引用被删行。
0023| - **N-14 未识别 action_type**：过滤条件由「现金集 ∪ undefined」改为「排除已知拆股类型」——未识别字符串（如 `dividnd`）与 undefined 一律进入保守通道；同 (symbol, exDate) 建合成组，exDate/symbol 不可提取时按不可归属保守传播。
0024| - **N-13 被删拆股行**：拆股类被删行按区间归属（exDate ∈ (prevDate, exRowDate]）传入分配检查，因子未知→mDistribution 不可计算→INDETERMINATE（`DIST.DROPPED_SPLIT_ACTION` 证据）；同 symbol 拆股检查若窗口覆盖该 exDate 亦降级。
0025| - **N-15 被删价格行**：拆股窗口覆盖判定用实际窗口（隔离界 prev/nextExDate + 满窗位移：满 5 行的半窗排除更早/更晚日期，短窗包含）；分配区间覆盖判定用 [prevRow.date, exRow.date]（含重复日期行）；日期不可提取→该 symbol 全部相关检查降级，symbol 不可提取→全部降级。记录型与无记录拆股假设同路降级。
0026| - **N-03 合成组证据**：全部现金行被删的合成组以被删行行号为证据 rowRefs（`DIST.ACTION_RECORD` 改述被删记录），`evidence.ts` 兜底引用同步回退到 droppedActionRefs，报告结构校验通过。
0027| - **N-07 累计链**：缺失金额（被删或保留行 amount undefined）使理论乘数 undefined、理论累计链断裂并保持，不再按 0 连乘；观察链独立（AdjClose 缺失只断观察链）。理论链同断条件：货币冲突、INCLUDES 派生普通金额为负（同属「理论环节不可计算」）。
0028| 
0029| ### fix2-2（`be11c51`）
0030| 
0031| - **N-04**：priceBasis UNKNOWN 时分配全部确认分支（DOUBLE_COUNT / CAPITAL_GAIN_NOT_ADJUSTED / 普通不匹配）降 SUSPECTED，保留机制 code 并附条件性说明，与 session R-08 对齐。
0032| - **N-05/R-11 文件身份**：`RowRef.file` 恒为 `${role}:${fileName}`（角色唯一故身份唯一，字面含角色前缀的文件名亦唯一）；manifest fileName 保留原始名、(role, fileName) 为映射键；`anchorIssue` 按身份重建引用；UI 证据显示身份名、manifest 表原始名+role 列（既有）。消歧身份与第三个字面名重合的二次碰撞在构造上不可能。
0033| - **N-06/R-14 码集**：整数解析失败（非数字、超 64 字符）改 `INVALID_NUMBER`；`INVALID_VOLUME`/`INVALID_SPLIT_RATIO` 仅保留给解析成功后的域违反（负量、非正/方向矛盾比例，由 validate 层发出）。`evidence.ts` 三集合（CONFIRMED 7 / INDETERMINATE 21 / WARNING 2）与 DATA_DICTIONARY 码表逐一对应；新增 `tests/unit/validation-codes.test.ts` 以源码枚举断言每个发出码恰归一类且无陈旧条目（fail-closed）。
0034| - **N-08**：接受 R-07 实现的额外分离条件（替代候选须与记录比例分离超容差），`matchedAlternativeCandidate` 注释与 DATA_DICTIONARY R-07 表述改为三条件明示，行为不变。
0035| 
0036| ### fix2-3（`a4a921b`）
0037| 
0038| - **N-11**：`scanRecords`+`parseCsvRecords` 两状态机合并为单一 tokenizer（`tokenizeCsv`）：同一状态机切分记录、提取单元格、给出物理起始行。畸形尾随引号→行级 `INVALID_CSV`（字段按未引用文本续读恢复后续字段），未终止引号→行级 `PARSE_UNTERMINATED_QUOTE`（带行号）；两者只丢本记录并进 droppedRows 传播，不再整文件 `PARSE_STRUCTURE_MISMATCH`（该码已移除，码集/字典同步）。tokenizer 错误字段的归属按字段可靠性处理：畸形字段本身不可提取，未终止引号其后字段全不可提取，保守降级。C-02 字段起始引号语义保持，既有用例全绿；无引号/无 CR 快速路径保留（perf 不回退）。
0039| - **N-09/R-18 oracle 对齐**：`oracle/reference_math.py` 对齐锚点合并（C-01 集群+组合守卫+窗口隔离）、INCLUDES 派生普通金额（读 fixture.json 的 dividendsFieldSemantics）、缺失金额断理论链/缺 AdjClose 只断观察链/缺端点仍成簇并断链、同日多拆股唯一 exDate 窗口界（修 IndexError）、空窗口/零量 undefined、纳秒时间戳排序、拆股有效性（方向）与 TS 一致。`jump` 改为 TS 假设定义（首个通过守卫的无记录合并假设）；AA-04..07 旧 oracle 的退化 jump（比值 1、无锚点）变为 null，expected.json 已重生成，其余字段逐项核对一致。parity 新增四项独立断言（锚点合并 100→50→25、INCLUDES 派生、断链双场景、同日多拆股累计，均为 oracle 现算 vs TS）。
0040| 
0041| ### fix2-4（`a216e05`）
0042| 
0043| - **N-10/R-21**：per-role loadSeq 代次上提 App 共享（beginLoad/isLoadCurrent/endLoad/invalidateLoad）；demo 载入按 role 取代次、逐 role 应用、按代次清加载标记；手动选择与 Remove 走同一代次——最后一次选择胜出，运行前全部当前读取结束。E2E flow 11 以延迟 demo 读取验证双向胜出。
0044| - **N-12**：Findings 计数文案改为 “Showing {rendered} of {visible} matching findings ({total} total)”，与实际渲染行数一致；E2E flow 12 以 251 findings 验证 250/251→展开 251/251 与渲染行数。
0045| 
0046| ## 3. 回归测试位置与迁移映射
0047| 
0048| R2 复现 16 项（14 缺陷 + 2 对照）全部转绿并迁入：
0049| 
0050| | 来源 | 迁入 | 内容 |
0051| | --- | --- | --- |
0052| | repro-r2-astra N-01/N-02A/N-02B/N-03/N-07；repro-r2-candidates N-13/N-14/N-15 | `tests/unit/repro-r2-dropped.test.ts` | 8 项迁移 + 7 项裁定分支新增（被删价格行分配降级双向、区间隔离、被删拆股行拆股降级、不可归属双案、链独立性） |
0053| | repro-r2-candidates N-04/N-05；repro-r2-astra N-06×2/N-08 | `tests/unit/repro-r2-status.test.ts` | 5 项迁移（N-05/N-08 按裁定改写，见 §4）+ 4 项新增（N-04 普通不匹配、N-05 Astra 三碰撞、N-06 解析后矛盾仍确认、N-08 分离阳性） |
0054| | repro-r2-astra N-11；repro-r2-candidates 解析器对照组 | `tests/unit/repro-r2-csv.test.ts` | 3 项迁移 + 4 项新增（dropped 身份、畸形行传播、未终止引号双案） |
0055| | 新增 | `tests/unit/validation-codes.test.ts` | N-06 码集 fail-closed 枚举 3 测试 |
0056| | 新增 | `tests/unit/oracle-parity.test.ts` | N-09 四项独立 parity 断言 |
0057| | 新增 | `tests/e2e/audit-flow.spec.ts` flow 11/12 | N-10 竞态、N-12 计数 |
0058| 
0059| `evidence/review/repro-r2-*.test.ts` 与 repro 配置已删除（git 历史保留，运行日志 `repro_r2_run.txt` 保留）。
0060| 
0061| ## 4. 既有断言改写与理由
0062| 
0063| | 测试 | 改写 | 理由 |
0064| | --- | --- | --- |
0065| | N-05 repro（candidates） | 「manifest fileName 唯一」→「身份 `${role}:${fileName}` 唯一且每个 RowRef 恰解析到一个 manifest 条目」 | 裁定将 manifest 改为保留原始名、身份为映射键；原断言代理的 §7.4 属性（引用恰解析到一个哈希）由新断言直接验证，未弱化 |
0066| | N-08 repro（astra） | recorded 21:10/observed 1.9 期望 CONFIRMED→SUSPECTED + `SPLIT.PRICE_DEVIATION_UNCONFIRMED` | 裁定接受分离条件并修订 R-07 标准；原 repro 按旧裁定字面编写，R2 报告明示须先裁定 |
0067| | N-07 repro setup | dropped 字面量补 `role: 'actions'` | fix-2 DroppedRow 结构化契约要求 role；断言不变 |
0068| | `repro-r11-r12-r14` R-11 | manifest 名唯一→身份唯一 + 双身份 ref 存在断言 | 同 N-05 裁定 |
0069| | `repro-r11-r12-r14` R-12、`repro-r01-r13-r15`、`audit.test`、`export.test` | rowRefs 期望 `prices.csv`→`prices:prices.csv` 等（共 5 处） | N-05：RowRef.file 恒为身份名 |
0070| | `csv-parse.test` ×2 | 解析期 INVALID_VOLUME→INVALID_NUMBER（小数/负 volume） | N-06：解析失败类码 |
0071| | AA-04..07 `expected.json` | jump 对象→null（重生成） | N-09：oracle jump 对齐 TS 假设定义（无锚点即无假设）；其余字段逐项一致 |
0072| 
0073| ## 5. 与裁定的偏离
0074| 
0075| 1. **未识别 action_type 的拆股侧覆盖**：裁定写「同 (symbol, exDate) 拆股检查降级」；实现用窗口覆盖判定（exDate 落入窗口即降级），是同 exDate 规则的超集——只多降级、从不升级，方向保守。
0076| 2. **理论链断裂条件扩展**：裁定 N-07 明文为缺失金额；实现同时把货币冲突与 INCLUDES 派生普通金额为负视为理论环节不可计算（同 R-16「不可计算环节断链」原则），oracle 同步。
0077| 3. **tokenizer 错误字段归属**：裁定要求错误记录进 droppedRows 传播；实现对错误字段本身（及未终止引号其后字段）按不可提取处理，避免用恢复猜测值（如 `"X"y`→`Xy`）错误归属——属「归属不可提取保守降级」的实现细化。
0078| 4. **分配区间覆盖含端点**：被删价格行日期落在 [prevRow.date, exRow.date] 即降级（含与端点同日的重复行），裁定原文为「区间覆盖其日期」，端点同日行可能与端点行竞争，故含端点。
0079| 5. **PARSE_STRUCTURE_MISMATCH 码移除**：tokenizer 统一后该码不可达，按码集无陈旧条目纪律移除并同步字典；N-11 裁定「不再整文件 PARSE_STRUCTURE_MISMATCH」即此意。
0080| 
0081| ## 6. 最终门禁
0082| 
0083| | 命令 | Exit | 结果 |
0084| | --- | --- | --- |
0085| | `npm run typecheck` | 0 | — |
0086| | `npm run test` | 0 | 30 files / 262 tests 全过（基线 224 + 新增 38） |
0087| | `npm run build` | 0 | — |
0088| | `npm run test:e2e` | 0 | 18 passed（基线 16 + flow 11/12） |
0089| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0090| | `node scripts/verify-privacy.mjs` | 0 | 11 针全 PASS |
0091| 
0092| Repro 基线 14 failed / 2 passed（16 tests）→ 迁移后 16/16 全绿（含 2 项按裁定改写的断言，见 §4）。Perf 门禁随 e2e 全过（50k ≤5s、250k ≤8s，min-of-3 口径不变）。
````

## 05_code_review/FIX3_PROGRESS.md
SHA-256: eb8c4808d366f3ac8018b35f8dfb44aa5996dcb88a40e8014ac6c2f5e2d27b23
Bytes: 3658
Lines: 25

````text
0001| # P048 ActionAudit T013 fix-3 进度
0002| 
0003| ## fix3-1 归属可靠性（裁定 1、2、5）— 完成（`0c9f0a3`）
0004| 
0005| - tokenizer 记录全部畸形字段（`errors[]` + `unterminatedFieldIndex`），未终止引号报告吞并物理行（`swallowedLines`）；每条被吞行产生一条归属全不可靠的 dropped 记录，`PARSE_UNTERMINATED_QUOTE` issue 锚定首行（M-01、M-02）。
0006| - `DroppedRow` 新增逐字段可靠性 `reliableSymbol/reliableDate/reliableActionType`；值字段仅在可靠时携带。ragged（单元格数 ≠ 表头）全部归属不可靠（M-08）；验证段被删行三标志按构造可靠。
0007| - 传播作用域精确化：可靠 symbol 排除他 symbol、可靠日期按窗口/区间/sessionDate 界定范围、不可靠字段按未知保守处理（M-05）；现金不可归属路径按 (prevRow, exRow] 区间过滤。
0008| - 证据措辞：确定覆盖「falls in the interval / fall in the judged window」，归属不明「may fall in the interval (attribution unknown)」等（M-06）。
0009| - repro-r3：基线 12 failed/16 passed → 本组后 5 failed/23 passed（余 M-03、M-04、M-07、M-10、P2，属 fix3-2/3）。
0010| - 门禁（`evidence/test_logs/FIX3-1-gates.txt`）：typecheck/test/build/verify:fixtures exit 0（unit 262 全过）。
0011| 
0012| ## fix3-2 传播补全（裁定 3、4）— 完成
0013| 
0014| - 被删日线（含 `DUPLICATE_SYMBOL_DATE` 被删重复行）经 `checkSessions` 新通道传播：同 (symbol, sessionDate) session 检查 INDETERMINATE，证据 `SESSION.DROPPED_DAILY_BAR` 引用被删行并注明日线身份歧义/缺失；归属不可靠时按裁定 5 作用域保守降级（M-03）。
0015| - 分配累计链：区间内有被删价格行时理论与观察累计链断裂并保持 undefined；区间自身乘数仍参与结论判定（降级方向不变，P9 保持 SUSPECTED）（M-09）。
0016| - 文件级不可用：`FileParseResult.unavailableCode` 标记整文件拒绝（FILE_TOO_LARGE/INVALID_UTF8/EMPTY_FILE/表头错误/MULTI_LAYER_HEADER/TOO_MANY_ROWS/列结构拒绝），Worker 另识别验证段整文件限额；`AuditInput.unavailableFiles` 传播至拆股/分配/session 检查。拆股无记录假设改述「无可用行动记录（actions 文件不可用：<code>）」，missingEvidence 含文件级条目，不再断言记录不存在（M-04）。prices 不可用时审计仍产出报告（验证 findings + INDETERMINATE 检查），不崩溃。
0017| - repro-r3：本组后 2 failed/26 passed（余 M-07、M-10，属 fix3-3）。
0018| - 门禁（`evidence/test_logs/FIX3-2-gates.txt`）：typecheck/test/build/verify:fixtures/test:e2e exit 0（unit 262、e2e 18 全过）。
0019| 
0020| ## fix3-3 输入标准（裁定 6、7）— 完成
0021| 
0022| - rowCount 标准：计数与逐行处理共用同一 ignorable 判定（无 tokenizer 错误且全单元格空白才算纯空行）；`dataRowCount` = 已解析行 + 已丢弃记录（未终止记录按其跨越的物理行数计），三文件一致，manifest rowCount 与 rows+droppedRows 恒可对账（M-07）。
0023| - 带符号整数：`volume/split_num/split_den` 接受可选前导 +/- 后纯数字 → bigint；负 volume → `INVALID_VOLUME`（CONFIRMED）、split_num/den ≤0 → `INVALID_SPLIT_RATIO`、其余不可解析 → `INVALID_NUMBER`（M-10）。码集归类不变（两码本就在 CONFIRMED 集），DATA_DICTIONARY 同步。
0024| - repro-r3 28 项全绿并迁入 `tests/unit/repro-r3-astra.test.ts`、`tests/unit/repro-r3-coordinator.test.ts`（断言未弱化）；新增 `tests/unit/fix3-regressions.test.ts` 11 项裁定分支回归。
0025| - 门禁（`evidence/test_logs/FIX3-3-gates.txt`）：六命令 exit 0（unit 33 files/301 tests、e2e 18 全过）。
````

## 05_code_review/FIX3_REPORT.md
SHA-256: 1b7f6d98dc852cee8af14682ac9a28e69eea0a7587f8314c6dd4473c73a1e7b3
Bytes: 10193
Lines: 83

````text
0001| # P048 ActionAudit T013 fix-3 修复报告
0002| 
0003| Round 3 复审（16 FIXED / 5 PARTIAL / 新发现 M-01–M-10 全 CONFIRMED，NO-GO）的修复按协调员 fix-3 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报八条）实现。R3 复现基线 12 缺陷断言失败 / 16 对照通过（28 项）；修复后 28 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3），另新增 11 项裁定分支回归。
0004| 
0005| ## 1. 分组提交
0006| 
0007| | 组 | Commit | 内容 |
0008| | --- | --- | --- |
0009| | fix3-1 归属可靠性 | `0c9f0a3` | 裁定 1、2、5（M-01、M-02、M-05、M-06、M-08） |
0010| | fix3-2 传播补全 | `e282bb9` | 裁定 3、4（M-03、M-04、M-09） |
0011| | fix3-3 输入标准 | `c22fb1d` | 裁定 6、7（M-07、M-10）+ repro-r3 迁移 |
0012| 
0013| 每组门禁证据：`evidence/test_logs/FIX3-<n>-gates.txt`；进度记录：`05_code_review/FIX3_PROGRESS.md`。
0014| 
0015| ## 2. 逐条修复说明
0016| 
0017| ### fix3-1（`0c9f0a3`）
0018| 
0019| - **逐字段可靠性契约（M-01、M-08，裁定 1）**：`DroppedRow` 新增 `reliableSymbol`/`reliableDate`/`reliableActionType`；值字段仅在可靠时携带，传播只用可靠字段做作用域判定，不可靠按未知保守处理。字段可靠条件：自身单元格解析无误（非空、日期日历合法、未被畸形/未终止引号污染）。tokenizer 改记全部畸形字段（`errors[]` + `unterminatedFieldIndex`），同一记录多个畸形字段全部标记不可靠，不再只标首个。ragged 行（单元格数 ≠ 表头数）全部归属不可靠。验证段被删行三标志按构造可靠（已解析行）。
0020| - **未终止引号吞并（M-02，裁定 2）**：保持 CSV 语义（引号内容至 EOF），tokenizer 报告吞并行数与起始行（`swallowedLines`）；被吞并的每个物理行各产生一条 dropped 记录（归属全部不可靠、code `PARSE_UNTERMINATED_QUOTE`），`PARSE_UNTERMINATED_QUOTE` 验证 issue 锚定首行。被吞 span 内的记录不再静默消失，经保守降级传播。
0021| - **归属作用域精确化（M-05、M-06，裁定 5）**：symbol 不可靠但日期可靠 → 只降级区间/窗口/sessionDate 覆盖该日期的检查（跨 symbol）；日期不可靠但 symbol 可靠 → 只降级该 symbol 的检查；两者皆不可靠 → 全降级。现金不可归属路径与拆股路径共用 (prevRow, exRow] 区间过滤，不再丢弃可靠 exDate。证据措辞：归属可靠且确定覆盖 →「falls in the interval / fall in the judged window」；归属不明 →「may fall in the interval (attribution unknown)」等，不确定不再写成确定。
0022| 
0023| ### fix3-2（`e282bb9`）
0024| 
0025| - **被删日线传播至 session（M-03，裁定 3）**：`checkSessions` 新增 droppedPrices 通道；被删价格行（含 `DUPLICATE_SYMBOL_DATE` 被删的重复日线）使同 (symbol, sessionDate) 的 session 检查 INDETERMINATE（文件顺序不再翻转结论），证据 `SESSION.DROPPED_DAILY_BAR` 引用被删行并注明日线身份歧义/缺失；归属不可靠时按裁定 5 作用域保守降级。
0026| - **累计链断裂（M-09，裁定 3）**：区间内存在被删价格行时，分配累计理论链断裂并保持 undefined；观察累计链同断（区间端点可能被置换）。区间自身乘数仍参与结论判定，降级方向不变（CONFIRMED→SUSPECTED 保持）。
0027| - **文件级不可用证据（M-04，裁定 4）**：`FileParseResult.unavailableCode` 标记整文件拒绝（`FILE_TOO_LARGE`/`INVALID_UTF8`/`EMPTY_FILE`/表头 tokenizer 错误/`MULTI_LAYER_HEADER`/`TOO_MANY_ROWS`/列结构拒绝），Worker 另识别验证段整文件限额（`TOO_MANY_ROWS`/`TOO_MANY_SYMBOLS` 致 0 行）；`AuditInput.unavailableFiles` 传播至拆股/分配/session 检查。拆股无记录假设改述「无可用行动记录（actions 文件不可用：<code>）」，missingEvidence 含文件级条目，不再断言记录不存在；prices 不可用时审计仍产出报告（验证 findings + INDETERMINATE 检查），不崩溃。
0028| 
0029| ### fix3-3（`c22fb1d`）
0030| 
0031| - **rowCount 标准（M-07，裁定 6）**：计数与逐行处理共用同一 ignorable 判定（无 tokenizer 错误且全单元格空白才算纯空行）；manifest `rowCount` = tokenizer 数据记录总数（已解析行 + 已丢弃记录，未终止记录按其跨越物理行数计，纯空行不计），三文件一致，恒与 rows+droppedRows 对账。既有测试期望无一受影响（原计数仅在「空白但带错误」记录上与新标准分歧）。
0032| - **带符号整数（M-10，裁定 7）**：整数解析（volume、split_num、split_den）接受可选前导 +/- 后纯数字 → bigint；负 volume → `INVALID_VOLUME`（确定性矛盾→CONFIRMED），split_num/den ≤0 → `INVALID_SPLIT_RATIO`，其余不可解析 → `INVALID_NUMBER`。码集归类不变（两码本就在 CONFIRMED 集，`validation-codes.test.ts` 枚举仍全过）；DATA_DICTIONARY 同步整数文法、rowCount 标准与逐字段可靠性契约。
0033| 
0034| ### PARTIAL 收尾对照（裁定 8）
0035| 
0036| | ID | R3 残余面 | fix-3 关闭证据 |
0037| | --- | --- | --- |
0038| | R-04 | 多畸形字段（M-01）与吞行（M-02）绕过保守归属 | 逐字段可靠性 + 吞并逐行 dropped：repro M-01×2、M-02 转绿；`fix3-regressions` 标志/吞并行测试 |
0039| | R-05 | 归属不可靠误归属（M-01/M-08）、缺 symbol 区间外误降级（M-05） | ragged 全不可靠 + 日期有界作用域：repro P1a/P1b、M-05 转绿；symbol 有界回归（日期不可靠只降本 symbol） |
0040| | N-02 | 多错误字段与 ragged 错位仍误归属 | 同一逐字段契约统一覆盖三机制：M-01、M-08 转绿，P7 对照保持 |
0041| | N-11 | 未终止引号吞行（M-02）与多错误字段未覆盖 | tokenizer 全错误记录 + 吞并逐行传播：M-02 转绿，P4a/P4b 对照保持 |
0042| | N-14 | 畸形 action_type 作第二错误字段被误认已知现金类型 | action_type 可靠性独立判定：M-01 变体 B 转绿 |
0043| 
0044| ## 3. 回归测试位置与迁移映射
0045| 
0046| R3 复现 28 项（12 缺陷 + 16 对照）全部转绿并迁入，断言未弱化（仅文件头加迁移注记）：
0047| 
0048| | 来源 | 迁入 | 内容 |
0049| | --- | --- | --- |
0050| | `evidence/review/repro-r3-astra.test.ts` | `tests/unit/repro-r3-astra.test.ts` | M-01×2、M-02、M-03、M-04、M-05、M-06、M-07、M-10（9 项） |
0051| | `evidence/review/repro-r3-coordinator.test.ts` | `tests/unit/repro-r3-coordinator.test.ts` | M-08×2（P1a/P1b）、M-09（P2）+ 16 项对照（P3/P4/P5/P6/P7/P8/P9/P10/P11/P12） |
0052| | 新增 | `tests/unit/fix3-regressions.test.ts` | 11 项：可靠性标志直测、日期作第二畸形字段、symbol 有界传播、解析通道被删日线、prices 不可用不崩溃、空行计数、吞并行计数、负拆股比例、`+5`/`5.0` 整数 |
0053| 
0054| `evidence/review/vitest.repro-r3.config.ts` 已删除（git 历史保留，运行日志 `repro_r3_*_run.txt` 保留）。
0055| 
0056| ## 4. 既有断言改写与理由
0057| 
0058| | 测试 | 改写 | 理由 |
0059| | --- | --- | --- |
0060| | `csv-parse.test.ts` 负 volume | 解析期 `INVALID_NUMBER` + rows=[] → 解析成功 volume=-5n、无 `INVALID_NUMBER` | 裁定 7：带符号整数是已解析数值，负量由验证层报 `INVALID_VOLUME`（CONFIRMED）；回改 fix-2 N-06 对该用例的期望，M-10 repro 在 Worker 层断言最终码与分级 |
0061| | `repro-r2-dropped.test.ts` 两处 DroppedRow 字面量 | 补 `reliableSymbol/reliableDate/reliableActionType: true` | fix-3 DroppedRow 结构化契约要求三标志；断言不变 |
0062| 
0063| ## 5. 与裁定的偏离与实现细化
0064| 
0065| 1. **未终止记录首行归属**：Astra 修复方向曾建议未终止记录整体按不可归属；协调员裁定 1（逐字段独立判定）+ 裁定 2（被吞行逐行 dropped）组合下，首行引号前字段保持自身可靠性（如 `Y,2026-03-10,"bad` 的 symbol/date 可靠），引号字段及其后不可靠，被吞行全部不可靠。未知尾部由被吞行记录覆盖保守传播，首行精确归属只增加降级、从不升级。
0066| 2. **M-09 断链层级**：断裂在累计累积层实现——区间理论乘数仍计算并参与本区间结论（保持 P9 的 CONFIRMED→SUSPECTED 降级语义），但累计理论（及观察）乘数置 undefined 并保持。R3 修复方向「理论乘数置 undefined」若直达区间乘数会把 P9 类结论改判 INDETERMINATE，与既定降级方向冲突；累计层断链满足 P2 断言与 R-16 原则。
0067| 3. **M-04 覆盖面**：文件级不可用标注落在既有检查上（拆股假设改述、拆股/分配/session 的 missingEvidence 文件级条目）。intraday 文件不可用时不合成 session 检查（无 intraday 分组即无重构对象），文件级事实由验证 findings 与报告 limitations 承载。验证段整文件限额（`TOO_MANY_SYMBOLS` 等致 0 行）同按不可用处理，超出裁定「0 解析行」字面但同属整文件拒绝。
0068| 4. **rowCount 与吞并行**：未终止记录按跨越物理行数计入 rowCount，与其产生的 dropped 记录数一致（裁定 6「已解析行 + 已丢弃记录」）；tokenizer 原生记录数为 1 的读法会使 rowCount 与 droppedRows 对账失败。
0069| 5. **多错误 issue 锚定**：一条记录多个 tokenizer 错误只发一条验证 issue（未终止引号优先于畸形引号），全部错误字段仍逐一标记不可靠；issue 计数不随畸形字段数膨胀。
0070| 6. **现金归属确定性措辞**：经 droppedByKey 精确归属的现金行记为确定覆盖；经日期作用域进入的不可归属现金行（symbol 不可靠）措辞为「may fall in the interval (attribution unknown)」，即使其可靠日期确在区间内——symbol 归属仍不明。
0071| 
0072| ## 6. 最终门禁
0073| 
0074| | 命令 | Exit | 结果 |
0075| | --- | --- | --- |
0076| | `npm run typecheck` | 0 | — |
0077| | `npm run test` | 0 | 33 files / 301 tests 全过（基线 262 + repro-r3 迁移 28 + 新增 11） |
0078| | `npm run build` | 0 | — |
0079| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0080| | `npm run test:e2e` | 0 | 18 passed |
0081| | `node scripts/verify-privacy.mjs` | 0 | 11 针全 PASS |
0082| 
0083| Repro 基线 12 failed / 16 passed（28 tests）→ 迁移后 28/28 全绿，断言未弱化。Perf 门禁随 e2e 全过（50k ≤5s、250k ≤8s，min-of-3 口径不变）。
````

## 05_code_review/FIX4_PROGRESS.md
SHA-256: 6bcf69b817b1d6f1ef89e956714e2fc69679c95debacd19ce1abb3e74c26b3b8
Bytes: 4367
Lines: 27

````text
0001| # P048 ActionAudit T013 fix-4 进度
0002| 
0003| Round 4 复审（10 FIXED / 5 PARTIAL / 新发现 K-01–K-07 全 CONFIRMED，NO-GO）的修复按协调员 fix-4 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报七条）分组实现。R4 复现基线：astra 12 项缺陷断言失败、coordinator 27 对照通过 / 1 缺陷（K-07）失败。
0004| 
0005| ## fix4-1 K-01 对齐可证性
0006| 
0007| - 复现红：`npx vitest run --config evidence/review/vitest.repro-r4.config.ts -t "K-01"` → 6 failed（变体 A–F）。
0008| - 修复：`src/io/csv.ts` 移除未终止记录对齐检查的无条件豁免；tokenizer 输出每记录 `fieldCount` 与 `unterminatedFieldIndex`；归属字段对齐可证条件 = `fieldCount == header.length` 且字段位于未终止引号开启位置之前（引号占末列时其前字段可证），不满足则该字段及之后全部不可靠（计数条件为记录级，故计数不可证时全字段不可靠）。`src/core/types.ts` 与 `docs/DATA_DICTIONARY.md` 同步对齐可证性契约。
0009| - 断言改写：`tests/unit/fix3-regressions.test.ts` F:80（未终止首行前缀可靠性）按新契约改写并注明理由；新增 `tests/unit/fix4-regressions.test.ts` 末列引号正向回归 3 项。
0010| - 转绿：K-01 6/6 通过。门禁 `evidence/test_logs/FIX4-1-gates.txt`：typecheck/test/build/verify:fixtures 全 exit 0（test 34 files / 304 tests）。coordinator 探针 Q10/Q11/Q13 与 Q25 的旧契约断言在 fix4-3 迁移时按新契约改写（Q10/Q11/Q13 编码 fix-3 偏离①首行可靠性，Q25 编码旧 rowCount 对账）。
0011| 
0012| ## fix4-2 K-02/K-03 五档证据 + K-05 逐行措辞 + K-06
0013| 
0014| - 复现红：K-02×2、K-03、K-05、K-06 共 5 failed。
0015| - K-06：`csv.ts` noteDropped 的 reliableActionType 增加 ACTION_TYPES 枚举校验（与日期日历校验同标准）；消费者二次判断保留。
0016| - K-05：`types.ts` 新增 `droppedCoverageText`（确定/可能分组、逐行 row 列表）；split/distribution 措辞函数改用之；session 四处 `every(certain)` 二值措辞改为分组子句（certain「for this session date」/ possible「may belong to this session date」，各带行号）。
0017| - K-02：`SplitHypothesis.recordExistence` 五档（usable/dropped/unavailable/absent/unknown）；dropped 档引用被删行（code+行号）并改述 missingEvidence，unknown 档明示存在性不可判定，仅 absent 档保留确定无记录陈述；`evidence.ts` hypothesis 文本按档位措辞。
0018| - K-03：合成分配组按可靠现金被删 / 类型不明被删分类措辞；`DistributionCheck.amountsUnknown` 标记无可用现金记录，证据 observed 与 hypothesis 文本呈现金额未知，不再呈现全零聚合；action_type 不可靠时结论保持 INDETERMINATE（missingAmount 使 computable=false）。
0019| - 新增 fix4 回归 8 项（五档正向措辞、金额未知、split/session 混合措辞、mistyped 传播）。转绿 5/5。门禁 `evidence/test_logs/FIX4-2-gates.txt`：typecheck/test(312)/build/verify:fixtures/test:e2e(18) 全 exit 0。
0020| 
0021| ## fix4-3 K-04/K-07 + repro-r4 迁移
0022| 
0023| - 复现红：K-04、Q25（K-07）2 failed。
0024| - K-04：`audit.ts` errorFileLimitations 读取 unavailableFiles + manifest，整文件不可用单独表述（身份 + 拒绝码 + 无可用行 + 依赖检查 indeterminate），与普通解析错误行分开；TOO_MANY_ROWS 另注 rowCount 封顶。Worker 给验证段整文件限额 issue（TOO_MANY_ROWS/TOO_MANY_SYMBOLS）补 file 身份，limitations 不再退化为 unnamed input。
0025| - K-07：rowCount = tokenizer 已遇数据记录数；限额拒绝在限额+1 处封顶计数（`countEncountered`），表头 tokenizer 错误路径同样计已遇记录（含表头引号吞并行）；对账式 = parsed + dropped + encountered-unprocessed。DATA_DICTIONARY、types.ts、export.ts 注释同步。
0026| - 迁移：repro-r4 两文件 `git mv` 入 tests/unit（40 项全绿），`vitest.repro-r4.config.ts` 删除（运行日志保留）。断言改写：Q10/Q11/Q13（fix-3 偏离①首行可靠性→K-01 新契约）、Q25（旧对账→K-07 封顶契约，100005 行验证封顶）；Q6 弱断言改强（精确状态 + RowRef）。新增 fix4 回归 5 项（limitations 三情形、MULTI_LAYER/表头错误已遇计数）。
0027| - 门禁 `evidence/test_logs/FIX4-3-gates.txt`：typecheck/test(357)/build/verify:fixtures/test:e2e(18)/verify:privacy 全 exit 0。
````

## 05_code_review/FIX4_REPORT.md
SHA-256: 9ed0a2dcd9626eda6e4182c92f345fee3373217d41357f15ea45bf737bfad94f
Bytes: 11013
Lines: 78

````text
0001| # P048 ActionAudit T013 fix-4 修复报告
0002| 
0003| Round 4 复审（10 FIXED / 5 PARTIAL / 新发现 K-01–K-07 全 CONFIRMED，NO-GO）的修复按协调员 fix-4 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报七条）实现。R4 复现基线：astra 12 项缺陷断言失败、coordinator 27 对照通过 / 1 缺陷（K-07）失败（40 项）；修复后 40 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3），另新增 16 项裁定分支回归。
0004| 
0005| ## 1. 分组提交
0006| 
0007| | 组 | Commit | 内容 |
0008| | --- | --- | --- |
0009| | fix4-1 K-01 对齐可证性 | `5ecfd8f` | 裁定 1（K-01；同时关闭 M-08/R-04/R-05/N-02/N-11 的 PARTIAL） |
0010| | fix4-2 五档证据与逐行措辞 | `5d538fb` | 裁定 2、4、5（K-02、K-03、K-05、K-06） |
0011| | fix4-3 文件级事实与 rowCount | `b58a876` | 裁定 3、6（K-04、K-07）+ repro-r4 迁移 |
0012| 
0013| 每组门禁证据：`evidence/test_logs/FIX4-<n>-gates.txt`；进度记录：`05_code_review/FIX4_PROGRESS.md`。
0014| 
0015| ## 2. 逐条修复说明
0016| 
0017| ### fix4-1（`5ecfd8f`）
0018| 
0019| - **K-01 对齐可证性收紧（裁定 1）**：`tokenizeCsv` 每记录输出 `fieldCount` 与 `unterminatedFieldIndex`；`noteDropped` 移除未终止记录对齐检查的无条件豁免。归属字段对齐可证条件：`fieldCount == header.length` 且该字段位于任何未终止引号开启位置之前（引号占末列时其前字段可证对齐）；cells < header 的早引号情形（变体 F）同样不可证。不满足条件→该字段及之后全部字段归属不可靠（计数条件为记录级，计数不可证时全字段不可靠）；被吞行维持全不可靠。ragged（cells≠header）维持全不可靠（M-08）。`src/core/types.ts` 逐字段可靠性契约注释与 `docs/DATA_DICTIONARY.md` 同步对齐可证性表述，fix-3 偏离①收窄至末列情形。
0020| - **PARTIAL 关闭对照**：M-08/R-04/R-05/N-02/N-11 的残余均为同一根因（未终止豁免使错位身份可信）；K-01 六变体（A–F）转绿即五条残余面关闭：A 拆股+session 双 symbol INDETERMINATE、B CONFIRMED→SUSPECTED 双 symbol、C 现金错位双 symbol 分配 INDETERMINATE、D 错位 action_type 不再作可靠现金、E intraday 错位 session INDETERMINATE、F 早引号双 symbol INDETERMINATE。末列引号正向回归（`fix4-regressions` 3 项）证明可证情形仍保持精确归属（末列引号只降本 symbol）。
0021| 
0022| ### fix4-2（`5d538fb`）
0023| 
0024| - **K-02 拆股假设五档证据（裁定 2）**：`SplitHypothesis.recordExistence` 五档——①usable（有可用记录，有记录假设路径）②dropped（记录存在但被删：certain 归属 + 可靠拆股类型的被删行，证据引用 code 与行号，missingEvidence 改述为缺可用比例）③unavailable（文件整体不可用，注明 code，M-04 既有）④absent（可用文件中确无记录，保留确定无记录陈述）⑤unknown（归属不明：可能有记录但归属不可靠，明示存在性不可判定）。仅 absent 档断言「No corporate action record declares a split at this date」/「…is missing」；`evidence.ts` hypothesis 文本按档位措辞（dropped 档「provided but dropped」、unknown 档「whether one exists cannot be determined」）。
0025| - **K-03 合成分配组五档证据（裁定 2）**：合成组按可靠现金被删 / 类型不明被删分类——可靠现金被删保留现金身份陈述（「Every cash distribution record … was dropped」），类型不明（`reliableActionType=false`，含枚举无效）不得断言现金身份，措辞为存在性不可判定；混合情形分别陈述。`DistributionCheck.amountsUnknown` 标记无可用现金记录：`DIST.ACTION_RECORD` observed 与 finding hypothesis 文本呈现金额未知，不再以全零聚合冒充事实；有可用记录但有被删行时金额标注「usable records only」。action_type 不可靠时结论 INDETERMINATE（`missingAmount` 使 computable=false，理论乘数保持 undefined）。
0026| - **K-05 逐行覆盖措辞（裁定 4）**：`types.ts` 新增 `droppedCoverageText`——确定覆盖组与可能覆盖组分别陈述、各带行号列表（「fall in the judged window (row 22) and may fall in the judged window (attribution unknown) (row 23)」）；单一确定性集合保持原措辞。split/distribution 措辞函数改用之；session 四处 `every(certain)` 二值措辞改为分组子句（certain「for this session date」/ possible「may belong to this session date」，各带行号），混合场景不再统一降格为 may-fall。
0027| - **K-06 枚举可靠性（裁定 5）**：`noteDropped` 的 `reliableActionType` 增加 `ACTION_TYPES` 枚举校验，与日期日历校验同标准；枚举无效值（如 `mistyped`）标不可靠、值不携带。消费者二次判断（split 现金排除、distribution isReliableSplit）保留不变。
0028| 
0029| ### fix4-3（`b58a876`）
0030| 
0031| - **K-04 limitations 文件级表述（裁定 3）**：`errorFileLimitations` 读取 `unavailableFiles` 与 manifest，整文件不可用单独成行（「File actions:actions.csv was unavailable (TOO_MANY_ROWS); no usable rows could be read from it, so checks depending on it are indeterminate.」），与普通解析错误行分开；不可用文件不再同时出现「conclusions use only the rows that parsed successfully」的误导表述。Worker 给验证段整文件限额 issue（`TOO_MANY_ROWS`/`TOO_MANY_SYMBOLS`）补 file 身份，limitations 与 finding 锚点不再退化为 unnamed input。
0032| - **K-07 rowCount 契约对账（裁定 6）**：`dataRowCount`（manifest rowCount）= tokenizer 已遇数据记录数（纯空行除外，未终止记录按物理行计）；限额拒绝在限额+1 处封顶计数（`countEncountered`，TOO_MANY_ROWS 消息注明 counting stopped），limitations 注明限额拒绝与封顶口径。对账式：rowCount = parsed + dropped + encountered-unprocessed（可用文件末项为 0；整文件拒绝的已遇记录为末项；表头 tokenizer 错误路径同样计已遇记录，含表头引号吞并行；预 tokenize 拒绝——超大/非法 UTF-8/空文件——已遇为 0）。`docs/DATA_DICTIONARY.md`、`types.ts`、`export.ts` 定义与代码一致；manifest 与 dropped 记录数可按此对账。
0033| 
0034| ## 3. 回归测试位置与迁移映射
0035| 
0036| R4 复现 40 项（astra 12 + coordinator 28）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：
0037| 
0038| | 来源 | 迁入 | 内容 |
0039| | --- | --- | --- |
0040| | `evidence/review/repro-r4-astra.test.ts` | `tests/unit/repro-r4-astra.test.ts` | K-01 A–F、K-02×2、K-03、K-04、K-05、K-06（12 项） |
0041| | `evidence/review/repro-r4-coordinator.test.ts` | `tests/unit/repro-r4-coordinator.test.ts` | Q0–Q27 对照矩阵 + K-07 Q25（28 项） |
0042| | 新增 | `tests/unit/fix4-regressions.test.ts` | 16 项：末列引号可证性、五档正向措辞（dropped/unknown/absent）、金额未知、split/session 混合措辞、mistyped 传播、limitations 三情形、MULTI_LAYER/表头错误已遇计数 |
0043| 
0044| `evidence/review/vitest.repro-r4.config.ts` 已删除（git 历史保留，运行日志 `repro_r4_*_run.txt` 保留）。
0045| 
0046| ## 4. 断言改写与理由
0047| 
0048| | 测试 | 改写 | 理由 |
0049| | --- | --- | --- |
0050| | `fix3-regressions.test.ts` F:80（未终止首行前缀可靠性） | 首行 `symbol='Y'`/`sessionDate` 可靠 → 三标志全不可靠、值不携带 | 裁定 1：3 字段 vs 9 列头对齐不可证；fix-3 偏离①收窄至末列情形 |
0051| | repro-r4 Q10 首行可靠性 | `reliableSymbol/Date: true` → false/false | 同上（3 vs 8 列头） |
0052| | repro-r4 Q11（尾部未终止、他 symbol 不受影响） | Y/Z CONSISTENT → X/Y/Z 全 INDETERMINATE + may-fall 措辞断言 | 同上（3 vs 6 列头）：归属不明到达每个拆股窗口；原断言编码偏离①的精确归属，属同一改写类（派工简报点名 F:80 与 Q10，Q11/Q13 同根因一并改写并在此说明） |
0053| | repro-r4 Q13（偏离①组合） | Y session 由被删行可靠归属创建 → 不再合成 Y 检查；断言改为 X INDETERMINATE + 双行 RowRef + 无 CONSISTENT session + 解析层全不可靠 | 同上（3 vs 9 列头）：归属不明的被删行只降级既有检查，不以猜测身份合成检查 |
0054| | repro-r4 Q25（rowCount 对账） | `dataRowCount == rows + droppedRows`（拒绝文件）→ 封顶契约：100005 行输入仍 `dataRowCount == maxPriceRows+1`，对账式含 encountered-unprocessed 项，消息含 counting stopped | 裁定 6 新契约替代旧「恒对账」表述 |
0055| | repro-r4 Q6 弱断言 | `every(status !== CONSISTENT)` → 精确 `['INDETERMINATE']` + 被删行 RowRef 引用 | R4 §6 门禁补强建议（改强非改弱） |
0056| 
0057| 既有单测其余 301 项无一改写即全过。
0058| 
0059| ## 5. 与裁定的偏离与实现细化
0060| 
0061| 1. **Q11/Q13 改写范围**：派工简报点名改写 F:80 与 Q10；Q11/Q13 编码同一偏离①（未终止首行前缀可靠性），在 K-01 新契约下原期望（他 symbol CONSISTENT、Y 检查由猜测归属合成）与裁定直接冲突，按「既有单测与裁定冲突时按裁定改写」一并改写，理由逐项记于 §4 与测试内注释。改写方向均为更保守（降级面扩大），无断言弱化。
0062| 2. **K-02/K-03 五档的档位①与③落点**：档位①（可用记录存在）由有记录假设/非合成分配组既有证据承载；档位③（文件整体不可用）在分配侧无检查可承载（actions 不可用时无分配组生成），由拆股假设 unavailable 档 + K-04 limitations 承载。合成分配组只可能出现在可用文件内（被删行来自可用文件），故其档位集合为 ②/⑤ 及混合。
0063| 3. **K-07 已遇计数覆盖面**：裁定字面为「整文件限额拒绝」封顶计数；实现将已遇计数统一到全部整文件拒绝路径（MULTI_LAYER_HEADER、表头结构拒绝、表头 tokenizer 错误含表头引号吞并行），预 tokenize 拒绝（FILE_TOO_LARGE/INVALID_UTF8/EMPTY_FILE）已遇为 0。三种拒绝路径口径由此统一，对账式恒成立。
0064| 4. **K-05 单一确定性集合措辞不变**：分组措辞仅在混合集合时展开行号列表；全确定/全可能集合保持 fix-3 原措辞字符串，既有措辞断言（Q1/Q5/Q8）无一改写。
0065| 5. **e2e 证据噪声隔离**：fix4-2/fix4-3 门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试与门禁日志。
0066| 
0067| ## 6. 最终门禁
0068| 
0069| | 命令 | Exit | 结果 |
0070| | --- | --- | --- |
0071| | `npm run typecheck` | 0 | — |
0072| | `npm run test` | 0 | 36 files / 357 tests 全过（基线 301 + repro-r4 迁移 40 + 新增 16） |
0073| | `npm run build` | 0 | — |
0074| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0075| | `npm run test:e2e` | 0 | 18 passed |
0076| | `node scripts/verify-privacy.mjs` | 0 | 全 PASS |
0077| 
0078| Repro 基线 13 failed / 27 passed（40 tests）→ 迁移后 40/40 全绿，缺陷断言未弱化。Perf 门禁随 e2e 全过（50k ≤5s、250k ≤8s，min-of-3 口径不变）。
````

## 05_code_review/FIX5_PROGRESS.md
SHA-256: d09f891a3a6836c8d03ddfa1741fbb1191943c342d159e26c44b95da72e4260a
Bytes: 4756
Lines: 25

````text
0001| # P048 ActionAudit T013 fix-5 进度
0002| 
0003| ## 基线（2026-12-13）
0004| 
0005| - 分支 `p048-fix5`，base `4d59e7a`。
0006| - repro-r5 基线：9 failed / 14 passed（23 项）——astra 6 缺陷（L-01、L-02 A/B、L-03、L-04、L-05）+ coordinator 3 缺陷（Q7b、Q8、Q9），与 R5 报告一致。
0007| 
0008| ## fix5-1 证据证明精度（L-01、L-02、L-03、L-05）
0009| 
0010| - L-01：`buildMergedHypothesis` 存在性集合与窗口集合分离——`certainSplitDropped` 增加 `exDate === current.date`（事件日）条件；窗口内异日 certain 拆股行单列 `SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT` 证据（「A dropped split record dated <exDate> (<identity>) falls in the judged window; whether it relates to this jump is unknown」），不强制 unknown 档（可靠日期已排除其当日存在性）；`unknownActionRows` 改为非 certain-split 的 affecting action 行。
0011| - L-02：`buildCheck` 现金身份三分类——`certainCashDropped`（可靠现金类型 + certain 归属 + exDate == 本组 exDate）才证明当日现金身份；`possibleCashDropped`（类型可靠但归属不可靠，或仅对联合区间他日 certain）单列 attribution-unknown 措辞；合成组解释与 missingEvidence 按三类分别陈述；金额未知（`amountsUnknown`）与 INDETERMINATE 不变。symbol 不可靠与日期不可靠双变体均覆盖（回归集补 symbol 变体与联合区间变体）。
0012| - L-03：`types.ts` 新增 `droppedRowIdentity`（`role:fileName:row`）；`droppedCoverageText` 行列表、split/distribution/session 的 `at row N` observed 文本、validation 锚点文本全部改逐行文件身份；确定/可能两组分别列述时每行带身份。
0013| - L-05：`AuditInput.notProvidedFiles` 新增；Worker 在 actions/intraday 未提供时置位（与已提供但不可用的 `unavailableFiles` 区分传递）；`SplitHypothesis.recordExistence` 新增 `not-provided` 档（假设文本、counterEvidence、missingEvidence、evidence.ts 假设句均按档措辞「no actions file was provided…cannot be determined」）；limitations 单列未提供行（actions/intraday）。
0014| - 既有单测改写 3 处（均属 L-03 行身份格式冲突）：fix4-regressions 两处、repro-r4-coordinator Q14 一处；另 distribution unknown 档句式保留「exists cannot be determined」子串（代码侧调整，无测试改写）。
0015| - 新增回归 `tests/unit/fix5-regressions.test.ts` 11 项（L-01 异日/窗外/双行/unknown 交叉、L-02 symbol 变体+联合区间、L-03 distribution/session 身份、L-05 三态对照）。
0016| - repro-r5：21 passed / 2 failed（仅 L-04、Q9，属 fix5-2）。
0017| - 门禁（`evidence/test_logs/FIX5-1-gates.txt`）：typecheck/test（37 files / 368 tests）/build/verify:fixtures/verify-privacy/test:e2e（18 passed）全部 exit 0。e2e 重生成的截图与 T012 日志已恢复为父提交版本，不入提交（同 fix-4 偏离⑤口径）。
0018| 
0019| ## fix5-2 计数披露（L-04 + repro-r5 迁移）
0020| 
0021| - L-04：`countEncountered` 改全量已遇计数（去掉 `Math.min` 封顶与提前 break）；表头 tokenizer 错误路径的吞并行计数同样不封顶。仅 `TOO_MANY_ROWS` 拒绝把 `dataRowCount` 封顶为 limit+1，拒绝消息注明 counting stopped 且真实计数可能更高；limitations 封顶句改述为「capped at the row limit plus one…the true encountered record count may be higher」。`docs/DATA_DICTIONARY.md` §277 对账式注明封顶情形（仅限额拒绝封顶、其余整文件拒绝报完整已遇计数），§262 补 fix-5 证据精度契约（L-01 存在性/窗口分离、L-02 现金身份归属、L-03 逐行身份、L-05 not-provided）；`types.ts`/`export.ts` 计数注释同步。
0022| - repro-r5 迁移：`evidence/review/repro-r5-astra.test.ts`、`repro-r5-coordinator.test.ts` 迁入 `tests/unit/`（23 项全绿）；`vitest.repro-r5.config.ts` 删除（运行日志保留）。
0023| - 断言改写 2 处：① repro-r5-astra L-04 期望 10005→10004——原断言把表头行计入已遇数据记录，与 rowCount 契约（表头除外）及 coordinator Q9 口径（100002）矛盾；10004 为完整已遇计数，封顶值 10001 仍被拒，缺陷断言强度不变，测试内已注明。② fix4-regressions K-04 limitations 精确句按 L-04 新披露措辞改写。
0024| - 新增 L-04 回归 3 项（表头 tokenizer 错误叠加超限全量计数、限额封顶+limitations 披露、MULTI_LAYER 超限全量计数且不误报封顶），并入 `tests/unit/fix5-regressions.test.ts`（共 14 项）。
0025| - 环境噪声：`validate.test.ts` 的 250k 行用例在机器负载 ~15 时两次触发 5s 默认超时（单独加长超时即过，代码未触及 validate）；最终门禁以干净全量运行为准，证据 `evidence/test_logs/FIX5-2-gates.txt`。
````

## 05_code_review/FIX5_REPORT.md
SHA-256: 5a37bfe608d70097be8799d69fefb455069ffdebf14024b292c2042bd56ba4d9
Bytes: 9902
Lines: 70

````text
0001| # P048 ActionAudit T013 fix-5 修复报告
0002| 
0003| Round 5 复审（8 FIXED / 4 PARTIAL / 新发现 L-01–L-05 全 CONFIRMED，P0=0、P1×3、P2×1、P3×1，NO-GO）的修复按协调员 fix-5 裁定（`00_control/BUILD_LOG.md` 末节 + 派工简报五条）实现。R5 复现基线：9 failed / 14 passed（23 项）；修复后 23 项全部转绿并迁入 `tests/unit/` 作回归集（迁移映射见 §3），另新增 14 项裁定分支回归。残余的 4 条 PARTIAL（K-02、K-03、K-05、K-07）与 L-01/L-05、L-02、L-03、L-04 分别同根，本轮一并关闭。
0004| 
0005| ## 1. 分组提交
0006| 
0007| | 组 | Commit | 内容 |
0008| | --- | --- | --- |
0009| | fix5-1 证据证明精度 | `25aedb0` | 裁定 1、2、3、5（L-01、L-02、L-03、L-05） |
0010| | fix5-2 计数披露 | （本 commit） | 裁定 4（L-04）+ repro-r5 迁移 |
0011| 
0012| 每组门禁证据：`evidence/test_logs/FIX5-<n>-gates.txt`；进度记录：`05_code_review/FIX5_PROGRESS.md`。
0013| 
0014| ## 2. 逐条修复说明
0015| 
0016| ### fix5-1（`25aedb0`）
0017| 
0018| - **L-01 存在性集合与窗口集合分离（裁定 1）**：`buildMergedHypothesis` 的 `certainSplitDropped` 增加 `entry.exDate === current.date`（假设事件日）条件，并保持 certain 归属（可靠 symbol + 可靠日期 + 窗口内）与可靠拆股类型双校验。窗口内异日 certain 拆股行单列 `SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT` 证据：「A dropped split record dated <exDate> (<file identity>) falls in the judged window; whether it relates to this jump is unknown」，引用其行身份，不得冒充当日记录；missingEvidence 同步单列。异日行不强制 unknown 档——其可靠日期已排除当日存在性，仅剩它时为 absent（确定无记录陈述仍可证）；`unknownActionRows` 改为非 certain-split 的 affecting action 行（归属不明或类型不可靠才使存在性不可判定）。
0019| - **L-02 现金身份要求 certain 归属（裁定 2）**：`buildCheck` 现金分类三分为 `certainCashDropped`（可靠现金类型 + certain 归属 + exDate == 本组 exDate，唯一可证明当日现金身份者）、`possibleCashDropped`（类型可靠但 symbol/日期归属不可靠，或仅对联合区间他日 certain）、`unknownTypeDropped`。合成组解释与 missingEvidence 按三类分别陈述：certain 存在时保留「Every cash distribution record for <exDate> was dropped」，possible 行单列「cash-type record(s) with attribution unknown may also involve <exDate>; whether they belong to this symbol and date cannot be proven」；无 certain 时入 unknown 档（「dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven…whether a cash distribution record exists cannot be determined」）。金额标未知（`amountsUnknown`）与结论 INDETERMINATE 不变。symbol 不可靠、日期不可靠双变体均覆盖（repro 变体 A/B 为日期变体，回归集补 symbol 变体与联合区间他日变体）。
0020| - **L-03 逐行文件身份（裁定 3）**：`types.ts` 新增 `droppedRowIdentity`（`role:fileName:row`，与 RowRef.file 身份一致）；`droppedCoverageText` 的确定/可能两组行列表、split/distribution/session 的 `CODE at row N` observed 文本、validation 锚点文本全部改逐行携带文件身份，跨文件同行号可辨且与结构化 RowRef 一一对应。
0021| - **L-05 not-provided 档位（裁定 5）**：`AuditInput.notProvidedFiles` 新增，Worker 在 actions/intraday 未提供时置位，与「已提供但不可用」（`unavailableFiles`）区分传递。`SplitHypothesis.recordExistence` 新增 `not-provided` 档：counterEvidence、missingEvidence 与 evidence.ts 假设句均按档措辞（「No actions file was provided, so whether a corporate action record declares a split at this date cannot be determined」），与「文件可用但无记录」的 absent 档明确区分；limitations 单列未提供行（actions：「No actions file was provided…」、intraday：「No intraday file was provided; session checks could not be performed.」）。
0022| 
0023| ### fix5-2（本 commit）
0024| 
0025| - **L-04 rowCount 封顶披露（裁定 4）**：`countEncountered` 改全量已遇计数（去掉 `Math.min` 封顶与提前 break）；表头 tokenizer 错误路径的吞并行计数同样不封顶。仅 `TOO_MANY_ROWS` 拒绝把 `dataRowCount` 封顶为 limit+1，拒绝消息注明 counting stopped 且真实计数可能更高；limitations 封顶句改述为「The manifest rowCount is capped at the row limit plus one (limit rejection); the true encountered record count may be higher.」。非限额整文件拒绝（MULTI_LAYER_HEADER、表头 tokenizer 错误、表头结构错误）报完整已遇计数，对账式恒成立。`docs/DATA_DICTIONARY.md` §277 对账式注明封顶情形，§262 补 fix-5 证据精度契约（L-01/L-02/L-03/L-05）；`types.ts`/`export.ts` 计数注释同步。
0026| - **repro-r5 迁移**：两复现文件迁入 `tests/unit/`，`vitest.repro-r5.config.ts` 删除（运行日志保留，同 fix-4 口径）。
0027| 
0028| ## 3. 回归测试位置与迁移映射
0029| 
0030| R5 复现 23 项（astra 6 + coordinator 17）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：
0031| 
0032| | 来源 | 迁入 | 内容 |
0033| | --- | --- | --- |
0034| | `evidence/review/repro-r5-astra.test.ts` | `tests/unit/repro-r5-astra.test.ts` | L-01、L-02 A/B、L-03、L-04、L-05（6 项） |
0035| | `evidence/review/repro-r5-coordinator.test.ts` | `tests/unit/repro-r5-coordinator.test.ts` | Q1–Q18 对照矩阵 + Q7b/Q8/Q9 缺陷（17 项） |
0036| | 新增 | `tests/unit/fix5-regressions.test.ts` | 14 项：L-01 异日措辞/窗外/双行/unknown 交叉、L-02 symbol 变体+联合区间、L-03 distribution/session 身份、L-04 表头错误叠加超限/封顶披露/不误报封顶、L-05 三态对照（未提供/可用空文件/不可用） |
0037| 
0038| ## 4. 断言改写与理由
0039| 
0040| | 测试 | 改写 | 理由 |
0041| | --- | --- | --- |
0042| | repro-r5-astra L-04 期望计数 | `dataRowCount == 10005` → `10004` | 原断言把表头行计入已遇数据记录（10005 = 文件总行数），与 rowCount 契约「表头除外」及 coordinator Q9 口径（100002）矛盾；10004 = 重复表头行 1 + 现金记录 10003，为完整已遇计数。缺陷断言强度不变（封顶值 10001 仍被拒），属复现测试算术纠正而非弱化，测试内已注明 |
0043| | fix4-regressions K-05 两处行列表 | `(row 22)`/`(row 23)` → `(prices:prices.csv:22)`/`(prices:prices.csv:23)` | 裁定 3：覆盖措辞逐行携带文件身份 |
0044| | fix4-regressions K-02 dropped 行引用 | `INVALID_SPLIT_RATIO at row 2` → `INVALID_SPLIT_RATIO at actions:actions.csv:2` | 裁定 3：同类逐行措辞携带文件身份 |
0045| | repro-r4-coordinator Q14 | `DUPLICATE_SYMBOL_DATE at row 3` → `DUPLICATE_SYMBOL_DATE at prices:prices.csv:3` | 裁定 3：同上 |
0046| | fix4-regressions K-04 limitations 精确句 | 封顶句改述为「is capped at the row limit plus one (limit rejection); the true encountered record count may be higher」 | 裁定 4：封顶披露须明示真实计数可能更高 |
0047| 
0048| 另：distribution unknown 档句式在代码侧保留「whether a cash distribution record exists cannot be determined」子串（日期置于其后），fix4 既有断言无须改写。既有单测其余 352 项无一改写即全过。
0049| 
0050| ## 5. 与裁定的偏离与实现细化
0051| 
0052| 1. **L-04 实现路线**：裁定字面为「凡封顶（含表头拒绝叠加超限）须披露」；实现采用 R5 报告修复方向的第二路线——非限额拒绝不封顶、报完整已遇计数（复现断言 10004/100002 亦按此口径），封顶只发生在 `TOO_MANY_ROWS` 且披露真实计数可能更高。表头拒绝叠加超限情形因此无封顶可披露，manifest 计数完整，满足裁定的证明目的（计数不静默截断）。
0053| 2. **L-01 异日行不强制 unknown**：可靠日期的异日拆股行可明确排除其当日存在性，故仅剩异日行时为 absent 档 + 异日单列证据（R5 期望「异日记录可明确排除且无其他候选时为 absent」）；与归属不明行并存时为 unknown 档 + 异日单列证据。回归集四分支全覆盖。
0054| 3. **L-02 联合区间他日 certain 行**：certain 归属但 exDate 为联合区间内他日的现金行，对本组日期按 possibleCash 处理（其可靠日期证明它不属于本组日期）；同区间他日组自身的现金身份判定不受影响。回归集联合区间用例覆盖。
0055| 4. **L-05 intraday 侧**：intraday 未提供时无 session 检查可承载档位措辞，由 limitations 单列行承载；actions 未提供时分配侧无检查生成，同样由 limitations + 拆股假设 not-provided 档承载（同 fix-4 偏离②的落点口径）。
0056| 5. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试、文档与门禁日志（同 fix-4 偏离⑤）。
0057| 6. **环境噪声（如实记录）**：fix5-2 门禁首跑时 `validate.test.ts` 的 250k 行用例在机器负载 ~15 下触发 5s 默认超时（单独加长超时即过，本轮未触及 validate 代码）；负载回落后全量重跑干净通过，证据日志为干净运行。
0058| 
0059| ## 6. 最终门禁
0060| 
0061| | 命令 | Exit | 结果 |
0062| | --- | --- | --- |
0063| | `npm run typecheck` | 0 | — |
0064| | `npm run test` | 0 | 39 files / 394 tests 全过（基线 357 + repro-r5 迁移 23 + 新增 14） |
0065| | `npm run build` | 0 | — |
0066| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0067| | `npm run test:e2e` | 0 | 18 passed（含 perf 50k/250k） |
0068| | `node scripts/verify-privacy.mjs` | 0 | 全 PASS |
0069| 
0070| Repro 基线 9 failed / 14 passed（23 tests）→ 迁移后 23/23 全绿，缺陷断言未弱化（L-04 一处算术纠正见 §4）。两组门禁证据：`evidence/test_logs/FIX5-1-gates.txt`（368 tests）、`FIX5-2-gates.txt`（394 tests），六命令 exit 均为 0。
````

## 05_code_review/FIX6_PROGRESS.md
SHA-256: ee59b9ff1572e4a5cd8d46e32c8081119c5a876760285f57e1e48c5470594b52
Bytes: 1064
Lines: 13

````text
0001| # P048 ActionAudit T013 fix-6 进度
0002| 
0003| 基线（base `0f0ef64`）：repro-r6 两集 12 failed / 15 passed（27 项），与 R6 报告一致（astra 10 缺陷失败 + 1 对照通过；coordinator Q2/Q2b 失败 + 14 对照通过）。
0004| 
0005| ## fix6-1（J-02/J-03 + csv 注释）
0006| - 状态：完成。Codex gpt-6.2-sol 施工，协调员亲自复核 diff + 复跑门禁。
0007| - repro-r6：12 failed → 8 failed / 19 passed（J-02×2、J-03×2 转绿；余 J-01×2、Q2/Q2b、J-04×3、J-05 属 fix6-2）。
0008| - 门禁（evidence/test_logs/FIX6-1-gates.txt）：typecheck/test(394)/build/verify:fixtures/test:e2e(18) exit 全 0。
0009| 
0010| ## fix6-2（J-01/J-05/J-04 + repro 迁移）
0011| - 状态：完成。Codex gpt-6.2-sol 施工，协调员复核 diff 后做三处混合情形措辞小修（见 FIX6_REPORT §5）。
0012| - repro-r6：8 failed → 27/27 全绿，迁入 tests/unit/（vitest.repro-r6.config.ts 删除）；新增 fix6-regressions 8 项。
0013| - 门禁（evidence/test_logs/FIX6-2-gates.txt）：typecheck/test(429)/build/verify:fixtures/test:e2e(18)/verify-privacy exit 全 0。
````

## 05_code_review/FIX6_REPORT.md
SHA-256: 99c0de5d44b33261a19214c20126bd2095bb8697595bb9c43d306b76b3915d10
Bytes: 9332
Lines: 64

````text
0001| # P048 ActionAudit T013 fix-6 修复报告
0002| 
0003| Round 6 复审（7 FIXED / 2 PARTIAL / 新发现 J-01–J-05 全 CONFIRMED，P0=0、P1×4、P2×1，NO-GO）的修复按协调员 fix-6 裁定实现。裁定通则：**证据项与主计算同等受约束**——公式值、身份断言、组别归属、存在性措辞继承主检查的约束（归属确定性、日期范围、未知传播），同 finding 内多条证据不得互相矛盾。R6 复现基线：12 failed / 15 passed（27 项）；fix6-1 后 8/19，fix6-2 后 27/27 全绿并迁入 `tests/unit/`（映射见 §3），另新增 8 项裁定分支回归。结论状态全程不变（Codex 两组均以状态对拍验证，协调员复核）。
0004| 
0005| ## 1. 分组提交
0006| 
0007| | 组 | Commit | 内容 |
0008| | --- | --- | --- |
0009| | fix6-1 联合区间辅助证据受约束 | `f3c272f` | J-02、J-03、csv 计数注释、同族三项（§2） |
0010| | fix6-2 归属措辞与存在性分流 | （本 commit） | J-01、J-05、J-04、repro-r6 迁移 |
0011| 
0012| 每组门禁证据：`evidence/test_logs/FIX6-<n>-gates.txt`；进度记录：`05_code_review/FIX6_PROGRESS.md`；Codex 提示词：`evidence/review/fix6_1_codex_prompt.md`、`fix6_2_codex_prompt.md`。
0013| 
0014| ## 2. 逐条修复说明
0015| 
0016| ### fix6-1（`f3c272f`）
0017| 
0018| - **现金子集分类（J-02/J-03/J-01/J-05 共同地基）**：`buildCheck` 新增 `classifyDroppedCash(date)`，按可靠日期先分流：`certainCashDropped`（certain 归属 + 可靠现金类型 + 本组日期）、`otherDateProvenCash`（可靠现金类型 + 可靠日期 ≠ 本组日期，可靠日期独立排除本组候选资格）、`attributionUnknownCash`（可靠现金类型、非 certain、非他日已证——日期不可靠或日期等于本组但 symbol 不可靠）、`unknownTypeThisDate` / `unknownTypeOtherDate` / `unknownTypeUnattributed`。fix6-1 阶段措辞经别名保持字节等价，fix6-2 再按子集重写。
0019| - **逐组金额完整性**：`groupAmountsComplete(g)` = 该组无可用行缺金额，且无被删行可为该组追加现金/资本利得金额（certainCash@该组、attributionUnknownCash、unknownTypeThisDate@该组、unknownTypeUnattributed 破坏完整性；他日已证行不影响本组）。
0020| - **J-02 INTERVAL_JOINT**：逐组呈现——完整组数值 `D=<total>, multiplier=<…>`，不完整组 `D=unknown, multiplier=unknown`；rowRefs 并入被删行引用；任一组不完整时说明联合比较无法完成。完整组真实零总额仍可呈现 D=0（已证事实）。
0021| - **J-03 语义矛盾**：`provenNegativeDates` = INCLUDES 语义下金额完整且推导普通金额为负的组别。矛盾证据仅生成于负值组自身的 finding（自述数值与断言一致、引用本组行、措辞点名 ex-date）；`theoryBroken` 与结论改用 provenNegativeDates（结论状态等价：不完整组的可用集负值必伴随 missingAmount）；结论 conditionalNote 点名负值 ex-date；missingEvidence 的「记录与声明矛盾」项仅在负值组出现，金额不完整组改述「一致性无法验证（被删行使现金与资本利得总额未知）」或「可用记录缺金额」。对照组（bad→4 推导为正、无矛盾）保持。
0022| - **同族三项**：RETURN_OF_CAPITAL 证据在有被删行时加 usable-only 限定；`distributionHypothesisText` 金额括号在有被删行动行时加 usable-records-only 限定；结论 note 点名日期（上条）。
0023| - **csv 注释**：计数注释改述真实优先顺序——表头 tokenizer 错误与 MULTI_LAYER_HEADER 在限额判定前（报全量计数，超限亦然）；表头结构错误在限额判定后，超限时以 TOO_MANY_ROWS 拒绝（封顶披露、结构缺陷不单独报告），限额内结构拒绝报全量计数。纯注释，无行为变化。
0024| 
0025| ### fix6-2（本 commit）
0026| 
0027| - **J-01 他日 certain 子集**：合成组解释与 missingEvidence 按子集逐条成句。他日已证现金行：certain 归属者「A dropped cash record dated <date> (<行身份>) is proven to belong to another ex-date of the joint interval and is not a record for <exDate>」；symbol 不可靠但日期可靠者「reliably dated <date> … is not a record for <exDate>, although whether it belongs to this symbol cannot be proven」。归属真未知者保留「may also involve / whether they belong to this symbol and date cannot be proven」。与同 finding 的 DROPPED_ACTION certain 分组（falls in the interval）一致。
0028| - **J-05 逐行限定**：未知类型句式一律带行身份（`the dropped row(s) with unknown type (actions:actions.csv:2) may involve a cash distribution`），他日未知类型行单列日期句；整体句式「the dropped action row(s) cited have unknown type」消除。
0029| - **J-04 可靠日期分流**：`unknownActionRows` 按可靠日期分 `offDateUnknownRows`（可靠日期 ≠ 事件日）与 `eventDateUnknownRows`。档位：有当日候选 → unknown（标准措辞、引用当日候选行身份）；仅剩异日行且全部 symbol 可靠（⇒ 本 symbol 他日行）→ absent + 异日披露证据；仅剩异日行但含 symbol 不可靠行 → unknown 的异日变体（`unknownOffDateOnly`）：hypothesis、counterEvidence、missingEvidence 均披露可靠日期、明示其不能为当日记录，不确定性仅限 symbol 归属。新增证据项 `SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION` 逐行披露异日行（日期 + 行身份 + 可靠日期排除当日候选）；certain 拆股异日行仍走既有 OFF_DATE_DROPPED_SPLIT 通道。missingEvidence 标准 unknown 句改述可用性/存在性分离：「No usable corporate action record is available …; whether an original record declaring a split at this date exists cannot be determined」。
0030| - **repro-r6 迁移**：两复现文件迁入 `tests/unit/`，`vitest.repro-r6.config.ts` 删除（运行日志保留，同 fix-5 口径）。
0031| 
0032| ## 3. 回归测试位置与迁移映射
0033| 
0034| R6 复现 27 项（astra 11 + coordinator 16）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：
0035| 
0036| | 来源 | 迁入 | 内容 |
0037| | --- | --- | --- |
0038| | `evidence/review/repro-r6-astra.test.ts` | `tests/unit/repro-r6-astra.test.ts` | J-01 A/B、J-02 双变体、J-03 A/B+对照、J-04 A1/A2/B、J-05（11 项） |
0039| | `evidence/review/repro-r6-coordinator.test.ts` | `tests/unit/repro-r6-coordinator.test.ts` | Q1–Q12 对照矩阵 + Q2/Q2b 缺陷（16 项） |
0040| | 新增 | `tests/unit/fix6-regressions.test.ts` | 8 项：J-02 不可归属行使可用组亦不完整/完整联合数值呈现、J-03 资本利得被删不可验证、J-01 symbol 不可靠他日行、J-05 certain 分支限定、J-04 absent 分支/混合分支/certain+unknown 并存 |
0041| 
0042| ## 4. 断言改写与理由
0043| 
0044| **无断言改写。** 两组修复后既有 394 项单测全部原样通过（fix6-1、fix6-2 门禁各复跑一次），repro-r6 27 项原样转绿。fix5 的 L-02 联合区间回归（fix5-regressions「a cash row certain only for another ex-date」）断言仅要求不冒充当日身份 + cannot be determined，新措辞仍满足，无需改写。
0045| 
0046| ## 5. 与裁定的偏离与实现细化
0047| 
0048| 1. **J-04 档位二分（Q3 约束）**：R6 期望允许「全部候选可靠异日时入 absent 或保留 unknown 明示日期」两路；协调员探针 Q3（symbol 不可靠异日行）钉死 unknown 档（禁 absent 句、禁 OFF_DATE_DROPPED_SPLIT、须含 cannot be determined）。实现按 symbol 可靠性二分：异日行全部 symbol 可靠 → absent（当日存在性已证伪，A2 型）；含 symbol 不可靠行 → unknown 异日变体（不确定性仅限 symbol 归属，当日候选资格已被可靠日期排除）。与裁定「可靠日期且异日的行不进当日候选」一致。
0049| 2. **协调员三处措辞小修（fix6-2 内）**：Codex 初稿在异日变体的主解释/missingEvidence/hypothesis 中以整体句式描述 symbol 归属未知，混合情形（可靠+不可靠 symbol 并存）下过宽；改为逐行限定（「for the row(s) whose symbol attribution is unknown」、missingEvidence 名单仅列 symbol 不可靠行、hypothesis「whether they all belong」）。同族原则的当场应用。
0050| 3. **J-03 结论等价性**：theoryBroken 由 interval 级 ordinaryNegative 改为 provenNegativeDates；不完整组的可用集负值恒伴随 missingAmount（被删行或缺金额），故结论状态逐输入不变（Codex 状态对拍 + 全量回归证实）。
0051| 4. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），提交只含源码、测试与门禁日志（同 fix-4/5 口径）。
0052| 
0053| ## 6. 最终门禁
0054| 
0055| | 命令 | Exit | 结果 |
0056| | --- | --- | --- |
0057| | `npm run typecheck` | 0 | — |
0058| | `npm run test` | 0 | 42 files / 429 tests 全过（基线 394 + repro-r6 迁移 27 + 新增 8） |
0059| | `npm run build` | 0 | — |
0060| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0061| | `npm run test:e2e` | 0 | 18 passed（含 perf 50k/250k） |
0062| | `node scripts/verify-privacy.mjs` | 0 | 全 PASS |
0063| 
0064| Repro 基线 12 failed / 15 passed（27 tests）→ fix6-1 后 8/19 → 迁移后 27/27 全绿，缺陷断言未弱化（无改写，§4）。两组门禁证据：`evidence/test_logs/FIX6-1-gates.txt`（394 tests + e2e）、`FIX6-2-gates.txt`（429 tests + e2e + privacy），六命令 exit 均为 0。
````

## 05_code_review/FIX7_PROGRESS.md
SHA-256: 17693651ef57b12a50292af453198105e81afe5fe75c151b7a4408b6101c5154
Bytes: 721
Lines: 5

````text
0001| # P048 T013 fix-7 进度
0002| 
0003| - 基线（2026-12-13，base 0489d2d，分支 p048-fix7）：repro-r7 两集 16 项 = 12 failed / 4 passed（Astra 9 缺陷 + 1 对照；协调员 3 缺陷 + 3 对照）。
0004| - fix7-1（H-01/H-02/H-06 公式可证性）：完成。repro-r7 7/16（H-01/H-02/H-06 转绿，9 项 fix7-2 待修）；typecheck/test 438/build/verify:fixtures/privacy/e2e 18 全 exit 0（evidence/test_logs/FIX7-1-gates.txt）。
0005| - fix7-2（H-03/H-04/H-05/H-07/H-08 范围收窄 + repro 迁移）：完成。repro-r7 16/16 全绿迁入 tests/unit（逐字节）；typecheck/test 462/build/verify:fixtures/privacy/e2e 18 全 exit 0（evidence/test_logs/FIX7-2-gates.txt）。最终报告 05_code_review/FIX7_REPORT.md。
````

## 05_code_review/FIX7_REPORT.md
SHA-256: 480220b7e7a23623dcccee8922fb8523e1981976ec848e8296cc0ed0b8431089
Bytes: 10650
Lines: 70

````text
0001| # P048 ActionAudit T013 fix-7 修复报告
0002| 
0003| Round 7 复审（4 FIXED / 3 PARTIALLY_FIXED / 新发现 H-01–H-08 全 CONFIRMED，P0=0、P1×6、P2×1、P3×1，NO-GO）的修复按协调员 fix-7 裁定实现。裁定通则：**公式可证性与影响范围按最小作用域**——①公式层：币种冲突阻止一切跨币种算术、被否定理论不得以有效事件呈现、未知按分量传播不整组未知；②范围层：不完整限定按组别自身完整性触发、样本完整性只由相关行类型决定、存在性措辞只断言真正未决的维度。R7 复现基线：12 failed / 4 passed（16 项）；fix7-1 后 9 failed / 7 passed，fix7-2 后 16/16 全绿并迁入 `tests/unit/`（逐字节迁移，见 §3），另新增 17 项同族回归。结论状态全程不变（两组门禁全量回归证实；H-06 恢复可证矛盾证据时状态仍 INDETERMINATE）。
0004| 
0005| ## 1. 分组提交
0006| 
0007| | 组 | Commit | 内容 |
0008| | --- | --- | --- |
0009| | fix7-1 公式可证性 | `eca485c` | H-01、H-02、H-06 + 逐类别完整性地基 |
0010| | fix7-2 影响范围收窄 | （本 commit） | H-03、H-04、H-05、H-07、H-08、repro-r7 迁移 |
0011| 
0012| 每组门禁证据：`evidence/test_logs/FIX7-<n>-gates.txt`；进度记录：`05_code_review/FIX7_PROGRESS.md`；Codex 提示词：`evidence/review/fix7_1_codex_prompt.md`、`fix7_2_codex_prompt.md`（gpt-6.2-sol，两组均单次调用 exit 0）。
0013| 
0014| ## 2. 逐条修复说明
0015| 
0016| ### fix7-1（`eca485c`）
0017| 
0018| - **逐类别完整性地基（H-06）**：组金额完整性按四类分别建模（cash_dividend / capital_gain_distribution / return_of_capital / unknown_cash_distribution）。被删行「可为类别 C 在 ex-date D 追加金额」当且仅当日期作用域成立（certain 且 exDate=D，或未被可靠日期证明为他日）且类型作用域成立（类型不可靠可为任一类别，或可靠类型恰为 C）。类别完整 = 无被删行可追加且该类可用行无缺金额。四类 OR 与原 `droppedAmountsUnknown` 逐输入等价；整体 `amountsComplete` 保持原义。`DistributionCheck` 新增 `cashCapGainDroppedUnknown`、`rocDroppedUnknown`、`amountsDroppedUnknown`、`ordinaryComputable` 供 fix7-2 收窄限定。
0019| - **H-01 币种门禁**：逐组 `subtractionComparable`（该组现金+资本利得可用行的已定义币种 ≤1 种）。`provenNegativeDates` 改为 INCLUDES ∧ 现金+资本利得完整 ∧ 可相减 ∧ 推导为负——跨币种相减不再证明负值矛盾，可靠 ROC 删行也不再抑制可证矛盾（H-06 同条）。币种冲突时 interpretations 整体置空（`distributionAmount` 改可选、冲突时不产出），`ordinaryAmount` 置 0 占位且一切呈现（ACTION_RECORD observed、假设文本）改述 `not computable (conflicting currencies)`，原始分类金额照常数值呈现。同族扫描：MULTIPLIER_MATCH、资本利得 verdict 证据、累计乘数链均已受 theoryBroken/computable 门禁；SPLIT_FACTOR_STRIPPED 的「compared with」句补 theoryBroken 门禁。
0020| - **H-02 被否定理论**：INTERVAL_JOINT 逐组三重门禁——provenNegative 组、现金+资本利得不完整组、不可相减组均呈现 `D=unknown, multiplier=unknown`；内部可比但区间币种冲突时保留数值 D、乘数 unknown。现金等于资本利得时 ordinary=0，TOTAL D 等于现金金额（非零）。纯资本返还（ROC）组的 TOTAL D=0。解释句仅在联合比较实际可算（theoryBroken 为假且 mDistribution 已定义）时使用「multiplied together and compared once」；不可算时改述组合方式并逐项点名原因（金额未知 / 币种冲突 / 理论被否定并点名 ex-date / 观测乘数不可用）。
0021| - **H-06 一致性句**：改按现金+资本利得完整性触发，逐类点名未知总额（仅现金 / 仅资本利得 / 两者），删行归因只加于被删行可追加的类别，纯可用行缺金额时保留原缺金额措辞。仅可靠 ROC 被删时该句不出现、FIELD_SEMANTICS_CONTRADICTION 照常生成。
0022| 
0023| ### fix7-2（本 commit）
0024| 
0025| - **H-03 限定收窄**：ACTION_RECORD 的 usable-only 限定（observed 后缀 + explanation 句）改以本组 `amountsDroppedUnknown` 触发；RETURN_OF_CAPITAL 限定改以 `rocDroppedUnknown`；假设文本限定改以 `cashCapGainDroppedUnknown`。missingEvidence 的「any cash distribution amount … beyond the usable records is unknown」子句删除（它恰在被删行全部被证明属于他日时触发，断言为假；逐子集子句已完整陈述未知项，既有测试只断言该子句不应出现）。同族复核：DROPPED_ACTION 改述为区间级断言（「total distribution amount across the observation interval is unknown」），不再暗示本组金额未知；missingAmount 与 INTERVAL_JOINT 的区间级计算门禁保持（计算守卫与证据限定分工不同）。
0026| - **H-04 异日 unknown 变体**：RECORD_EXISTENCE_UNKNOWN 的 observed 按 unknownOffDateOnly 分支——异日变体改述「no split record for the event date; symbol attribution of off-date dropped row(s) undetermined」，非异日变体保留存在性不可判定。`only` 集合限定改为实际集合：explanation、missingEvidence、假设文本统一为「dropped row(s) with unresolved symbol attribution」，日期名单只列 symbol 不可靠行（`offDateSymbolUnknownRows`），引用行同步收窄。symbol 不可靠行的窗口措辞改述日历事实（「has a date inside the judged window range」），不再确定断言其落入本 symbol 的判定窗口；symbol+日期双可靠行的确定措辞保留（fix5 既有断言文本不变）。
0027| - **H-05 中位数样本**：新增 `droppedWindowEvidence` 统一两处 SPLIT.DROPPED_ROWS，按 `entry.role` 拆分——价格删行 certain 落窗才断言「window medians were computed from incomplete input」，may-fall 价格行改述「may rest on incomplete input」，行动删行只陈述 corporate-action 输入不完整、不作中位数断言；missingEvidence 同步按价格样本/行动输入分别陈述。结论降级逻辑不变。对照（certain 价格删行）原句保留。
0028| - **H-07**：certain 分支 attributionUnknown 句补 `(${droppedIdentities(attributionUnknownCash)})`，与非 certain 分支一致。
0029| - **H-08**：otherDateProvenCash 与 unknownTypeOtherDate 的合成句及 missing 子句按行数单复数成句（主语、动词、record(s) 全部对应），大小写约定（certain 引导后 `. ` 连接大写、`; ` 连接小写）保持。
0030| - **repro-r7 迁移**：两复现文件迁入 `tests/unit/`，`vitest.repro-r7.config.ts` 删除（运行日志保留，同 fix-5/6 口径）。
0031| 
0032| ## 3. 回归测试位置与迁移映射
0033| 
0034| R7 复现 16 项（astra 10 + coordinator 6）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：
0035| 
0036| | 来源 | 迁入 | 内容 |
0037| | --- | --- | --- |
0038| | `evidence/review/repro-r7-astra.test.ts` | `tests/unit/repro-r7-astra.test.ts` | H-01、H-02、H-03 拆股变体、H-04 A/B、H-05+对照、H-06、H-07、H-08（10 项） |
0039| | `evidence/review/repro-r7-coordinator.test.ts` | `tests/unit/repro-r7-coordinator.test.ts` | C1/C2/C5 缺陷 + C3/C4/C6 对照（6 项） |
0040| | 新增 | `tests/unit/fix7-regressions.test.ts` | 17 项：fix7-1 九项（单组跨币种无矛盾/无数值普通金额、纯资本返还（ROC）组的 TOTAL D=0、仅 ROC 删行联合 D 数值+负值可证、同币种负值对照等）+ fix7-2 八项（ROC 限定同日变体、may-fall 价格行中位数措辞、他日复数不确定行、异日变体含可靠 symbol 行并存等） |
0041| 
0042| 迁移逐字核实：两迁移文件与原证据文件逐字节一致（相对 import 深度相同，无需改路径）。
0043| 
0044| 更正（见 [R8 复审报告](REVIEW_REPORT_R8.md) §5.6 G-06）：原报告混淆了普通股息为零和 TOTAL D 为零。现金等于资本利得时 ordinary=0，TOTAL D 仍等于现金金额。程序公式无误。
0045| 
0046| ## 4. 断言改写与理由
0047| 
0048| **无断言改写。** 两组修复后既有 429 项单测全部原样通过，repro-r7 16 项原样转绿。fix7-regressions 在 fix7-2 中仅做测试辅助函数泛化（runWorker 参数化，expect 行零删除）。一致性句措辞由「because dropped rows leave the cash and capital-gain totals unknown」改为逐类点名句式——既有断言只要求含「cannot be verified」，强度不变。
0049| 
0050| ## 5. 与裁定的偏离与实现细化
0051| 
0052| 1. **H-01 interpretations 整体置空**：币种冲突时 interpretations 不再产出 `distributionAmount`（改可选字段），强于「仅门禁乘数呈现」——跨币种 D 合计本身即不可证明的派生值，与裁定「币种冲突阻止一切跨币种算术」一致；消费方（MULTIPLIER_MATCH、累计链）均已按 undefined 处理。
0053| 2. **H-04 异日变体断言事件日无记录**：假设文本与 observed 改述「no split record for the event date」——可靠日期已证明全部被删行非事件日候选、可用文件无事件日记录，事件日存在性实际已证伪，未决的仅 symbol 归属；recordExistence 档位仍为 unknown（窗口输入完整性未决，结论上限不变），与裁定「存在性措辞只断言真正未决的维度」一致。
0054| 3. **DROPPED_ACTION 区间级改述**：H-03 同族复核中将「total distribution amount is unknown」明确限定为观察区间级断言，避免完整组 finding 内暗示本组金额未知；触发条件（区间内有被删现金行）不变，结论降级不变。
0055| 4. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4/5/6 口径。
0056| 5. **Codex 沙箱 oracle EPERM**：Codex 两组均报告其沙箱内 Node 拉起 Python oracle 时 EPERM、改在沙箱外复跑通过；施工员本机亲自复跑全部六命令（见 §6），结果一致，无需 preload 类变通入仓。
0057| 
0058| ## 6. 最终门禁
0059| 
0060| | 命令 | fix7-1 | fix7-2（最终） |
0061| | --- | --- | --- |
0062| | repro-r7 | 7/16（H-01/H-02/H-06 绿） | 16/16（迁入 unit 后计入下行） |
0063| | `npm run typecheck` | exit 0 | exit 0 |
0064| | `npm run test` | 43 files / 438 tests | 45 files / 462 tests |
0065| | `npm run build` | exit 0 | exit 0 |
0066| | `npm run verify:fixtures` | exit 0 | exit 0 |
0067| | `npm run test:e2e` | 18 passed | 18 passed |
0068| | `node scripts/verify-privacy.mjs` | exit 0 | exit 0 |
0069| 
0070| Repro 基线 12 failed / 4 passed（16 项）→ fix7-1 后 9/7 → fix7-2 后 16/16 全绿，缺陷断言未弱化（无改写，§4）。两组门禁证据：`evidence/test_logs/FIX7-1-gates.txt`、`FIX7-2-gates.txt`，六命令 exit 均为 0。规格原文与 AA fixture 期望未动。
````

## 05_code_review/FIX8_PROGRESS.md
SHA-256: 14737f40af24a654a757d7dc18a91e9758a95d770907fe50af858f4e4c972e72
Bytes: 596
Lines: 7

````text
0001| # P048 T013 fix-8 progress
0002| 
0003| - Baseline (5746379): repro-r8 10 failed / 8 passed (18). Unit baseline 462 (R8).
0004| - fix8-1 (G-01/G-02 unified pricing basis): in progress.
0005| - fix8-2 (G-03..G-07 + repro migration): pending.
0006| - fix8-1 done: repro-r8 14/18 (remaining G-03/04/05/07). Gates: typecheck 0, test 478/478 (46 files), build 0, verify:fixtures 0, e2e 18 passed, privacy 0.
0007| - fix8-2 done: repro-r8 18/18 migrated byte-identical; gates typecheck 0, test 513/513 (48 files), build 0, verify:fixtures 0, e2e 18, privacy 0. One assertion rewrite (repro-r4-coordinator:177 falls). FIX8_REPORT written.
````

## 05_code_review/FIX8_REPORT.md
SHA-256: d23156dd674bb0ac0d1c6ce9a575624c1add4cb1463b2607e78390d295d6336f
Bytes: 11340
Lines: 69

````text
0001| # P048 ActionAudit T013 fix-8 修复报告
0002| 
0003| Round 8 复审（10 FIXED / 1 PARTIALLY_FIXED / 新发现 G-01–G-07 全 CONFIRMED，P0×1、P1×4、P2×1、P3×1，NO-GO）的修复按协调员 fix-8 裁定实现。裁定通则：**计价基础与公式分量完整性统一**——未声明币种 = 计价基础未证实；公式分量缺失 = 分量未知传播；逐条审查同族生成点，不只修报告点名处。协调员已查冻结规格原文：currency 仅可选、无继承条款，G-01 P0 成立。R8 复现基线：10 failed / 8 passed（18 项）；fix8-1 后 14/18（余 G-03/04/05/07）；fix8-2 后 18/18 全绿并迁入 `tests/unit/`（逐字节迁移，见 §3），另新增 fix8 回归 33 项。
0004| 
0005| ## 1. 分组提交
0006| 
0007| | 组 | Commit | 内容 |
0008| | --- | --- | --- |
0009| | fix8-1 统一计价基础 | `27794e4` | G-01、G-02 + 拆股窗口币种基础同族 + 数据字典币种契约 |
0010| | fix8-2 分量完整性与模板 | （本 commit） | G-03、G-04、G-05、G-06、G-07、repro-r8 迁移 |
0011| 
0012| 每组门禁证据：`evidence/test_logs/FIX8-<n>-gates.txt`；进度记录：`05_code_review/FIX8_PROGRESS.md`；Codex 提示词：`evidence/review/fix8_1_codex_prompt.md`、`fix8_2_codex_prompt.md`（gpt-6.2-sol，两组均单次调用 exit 0；fix8-2 的拆股模板单复数同族修复由施工员亲自补做，见 §4）。
0013| 
0014| ## 2. 逐条修复说明
0015| 
0016| ### fix8-1（`27794e4`）
0017| 
0018| 币种契约（四情形，写入 `docs/DATA_DICTIONARY.md`「Currency basis contract (fix-8)」节）：①全部未声明（比较全域——区间金额行 + 价格行——无任何已声明币种）：共同未声明基础假设，确定性公式成立（假设在数据字典明示；AA fixture 与既有测试依赖此口径，协调员探针 C1/C4/C8 对照即此情形）；②部分未声明：基础未证实；③已声明一致：基础已证；④已声明冲突：基础未证实。参与者 = 进入公式的金额行（cashAmount 已定义者）；缺席类别贡献中性零、非参与者。
0019| 
0020| - **G-01（P0）**：`subtractionComparable` 改按参与者全集判定——已声明币种 ≤1 且（无未声明参与者，或全域未声明）才可相减；`priceComparisonProven` 要求全域未声明，或全部金额行与全部价格行已声明同一币种。`computable` 与 `theoryBroken` 改以 `priceComparisonProven` 为门（原仅查已声明冲突集合）。负值矛盾、乘数、CONSISTENT/CONFIRMED 三方向在部分未声明下全部转为 INDETERMINATE；missingEvidence 点名未声明行身份（`role:fileName:row`，含价格行未声明情形）；已声明冲突时保留原「Conflicting currencies」句并追加未声明行点名。内部可比组（EUR 现金 < EUR 资本利得 vs USD 价格）的负值矛盾仍可证（协调员探针 C3），价格比较单独被门禁——相减可证性与价格比较可证性分开建模。
0021| - **G-02**：类别呈现改按类别自身币种可比性——可比才呈现单一总额；不可比呈现分币种明细（如 `cashDividend=USD 2 + EUR 3`、未声明组标 `undeclared`），跨组不呈现合计。`DistributionCheck` 新增 `categoryPresentations`、`ordinaryUncomputableReason`、`currencyBasisProven`；ACTION_RECORD、RETURN_OF_CAPITAL（触发改任一 ROC 金额行 >0）、假设文本资本利得部分统一走呈现层。ordinary 不可算原因分三档：已声明冲突保留原文 `not computable (conflicting currencies)`、部分未声明点名行身份、缺金额（fix8-2）。INTERVAL_JOINT 逐组 D 保留内部可比组的数值 D、乘数按 `priceComparisonProven` 门禁；interpretations 的 `distributionAmount` 先按币种/价格基础门禁（完整性门禁在 fix8-2 补齐）。
0022| - **同族（拆股窗口币种基础）**：拆股中位数比值同属跨字段确定性算术。窗口价格行币种基础未证（已声明 >1，或已声明 ≥1 且有未声明行）时，`checkSplitWindow` 价格侧 supported 置 undefined、比值与期望收盘价不呈现、结论 INDETERMINATE，证据 `SPLIT.CURRENCY_BASIS_UNPROVEN` 点名行；无记录假设同理（`SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN`、结论 INDETERMINATE、不再发 split-like-jump code、假设文本不作 split-like 断言）。Worker 路径下已声明冲突的价格行本就被 validate 以 CURRENCY_CONFLICT 删行传播，部分未声明（空白币种行）此前可达，现已封堵。session 检查无币种字段（intraday 模式无 currency 列），无同族面。
0023| 
0024| ### fix8-2（本 commit）
0025| 
0026| - **G-03**：类别呈现对缺金额行改 `unknown` / `unknown (usable subtotal X)`（X 为可比时的可用小计或分币种明细），零/缺失/可用小计三者分开；`ordinaryComputable` 增加缺金额门（INCLUDES 查现金+资本利得、否则查现金），不可算原因首档 `not computable (missing amount for <行身份>)`；ACTION_RECORD 解释逐类别点名缺金额行。删行造成的不完整保留既有「usable records only」限定口径不变（可用小计已标注，协调员探针 C1）。
0027| - **G-04**：`computableKinds` 按解释的真实分量依赖门禁 `distributionAmount`——每种解释要求其依赖类别在全部区间事件中完整（无删行不确定性且无缺金额行）；INCLUDES 理论被否定时全部解释金额缺省。乘数保留全局 theoryBroken 门。ROC-only 不完整不作废 TOTAL 金额（ROC 非 D 分量），乘数仍缺省——依赖作用域与 INTERVAL_JOINT 既有口径一致。
0028| - **G-05**：类型不可靠删行（`!reliableActionType`）按拆股侧同一作用域（symbol 未被排除、可靠日期须落入 (prev, ex]、日期不可靠按可能）传播至剥离公式：`splitFactorUnknown` 含可能拆股行，`mDistribution` 置 undefined，SPLIT_FACTOR_STRIPPED 呈现 `observed=unknown` 并点名可能拆股行、声明已知因子积不 provably 完整；missingEvidence 同步点名。可靠现金型删行不触发（现金行不可能是拆股），可靠异日行不触发；累计观测链随 `mDistribution` 缺省断开（既有机制）。
0029| - **G-06**：更正 `05_code_review/FIX7_REPORT.md` 两处口径——现金=资本利得时 ordinary=0、TOTAL D=cash（非零），真 D=0 为纯 ROC 组；报告内加更正注引 R8 §5.6。程序行为未动（本就正确），fix8 回归补 ordinary=0 与 TOTAL D=2 对照断言。
0030| - **G-07**：分配侧六处删行模板（DROPPED_ACTION / DROPPED_SPLIT_ACTION / DROPPED_PRICE_ROW 及三处 missingEvidence）按集合实际单复数成句（主语 row/rows、falls/fall、was/were）。同族：拆股侧 `droppedWindowEvidence` 同样改单复数（施工员补做，含一处既有断言改写，见 §4）。session 侧模板（`N intraday row(s) ... were dropped`）经扫描同有单数混用，但不在 G-07 点名位置、且有既有断言锁定其子串，本轮未改，记入 §5 偏离供 R9 裁量。
0031| 
0032| ## 3. 回归测试位置与迁移映射
0033| 
0034| R8 复现 18 项（astra 10 + coordinator 8）全部转绿并迁入，缺陷断言未弱化（改写项见 §4）：
0035| 
0036| | 来源 | 迁入 | 内容 |
0037| | --- | --- | --- |
0038| | `evidence/review/repro-r8-astra.test.ts` | `tests/unit/repro-r8-astra.test.ts` | G-01 三变体、G-02 双变体、G-03、G-04、G-05、G-06 对照、G-07（10 项） |
0039| | `evidence/review/repro-r8-coordinator.test.ts` | `tests/unit/repro-r8-coordinator.test.ts` | C2 同根缺陷 + C1/C3–C8 对照（8 项） |
0040| | 新增 | `tests/unit/fix8-regressions.test.ts` | 33 项：fix8-1 十六项（部分未声明三方向+行点名、全未声明对照、四类别混币明细、价格未声明、EUR 组 vs USD 价格、拆股窗口币种）+ fix8-2 十七项（G-03 四变体、G-04 四场景+ROC 依赖对照、G-05 三情形、G-07 单复数、G-06 对照） |
0041| 
0042| 迁移逐字核实：两迁移文件与原证据文件逐字节一致（`cmp` 核对，相对 import 深度相同）；`vitest.repro-r8.config.ts` 已删除（运行日志保留，同 fix-5/6/7 口径）。
0043| 
0044| ## 4. 断言改写与理由
0045| 
0046| **一处改写**：`tests/unit/repro-r4-coordinator.test.ts:177`，单条确定删行场景的覆盖断言由 `toContain('fall in the judged window')` 改为 `toContain('falls in the judged window')`。理由：G-07 同族修复使单数集合的覆盖动词为 falls；断言意图（certain 覆盖措辞、非 may-fall）不变，强度不变（仍同时断言不含 may-fall 句）。其余既有断言零改写：fix8-1 后 462 既有原样通过（478 = 462 + 16 新回归），fix8-2 后 513 = 478 + 18 迁移 + 17 新回归。
0047| 
0048| ## 5. 与裁定的偏离与实现细化
0049| 
0050| 1. **全部未声明的共同基础假设**：裁定「未声明币种 = 计价基础未证实」按 R8 §5.1 期望的四情形建模落实——全部未声明时共同基础假设在数据字典明示后确定性公式成立；任一币种被声明后，未声明参与者即基础未证实。依据：冻结规格无继承条款（部分未声明无依据继承），而协调员探针 C1/C4/C8 与 AA fixture 的对照口径即全部未声明可算；若按字面把全部未声明也判未证实，将推翻全部 fixture 期望（任务纪律禁止擅动）。
0051| 2. **拆股窗口币种基础（同族扩展）**：G 条未点名拆股侧，但裁定通则要求同族审查；窗口中位数比值与分配乘数同属计价基础算术，部分未声明价格行经 Worker 可达，故一并门禁。结论方向只收紧（INDETERMINATE），无既有测试受影响。
0052| 3. **G-03 删行与缺金额分工**：删行不完整保留「usable records only」可用小计呈现（既有契约，C1 对照锁定），缺金额（可用行无金额）改 unknown 呈现——两者都是「分量未知」，但删行小计已有显式限定标注、缺金额此前被零代入无标注，修复按证据自洽标准分开处理。
0053| 4. **session 模板单复数未改**：`session-audit.ts` / `evidence.ts` 的 `N row(s) ... were dropped` 模板在 N=1 时同有单复数混用（P3 类）。G-07 点名位置仅分配侧模板，且 fix4 回归断言锁定 session 子串；本轮只修分配侧 + 拆股侧（拆股侧改写一处断言，§4），session 侧记此供 R9 裁量，未擅自扩大改写面。
0054| 5. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4/5/6/7 口径。
0055| 6. **Codex 沙箱 oracle EPERM**：Codex 两组均报告其沙箱内 Python oracle 拉起 EPERM、沙箱外复跑通过；施工员本机亲自复跑全部命令（见 §6），结果一致。
0056| 
0057| ## 6. 最终门禁
0058| 
0059| | 命令 | fix8-1 | fix8-2（最终） |
0060| | --- | --- | --- |
0061| | repro-r8 | 14/18（G-01/G-02/C2 绿） | 18/18（迁入 unit 后计入下行） |
0062| | `npm run typecheck` | exit 0 | exit 0 |
0063| | `npm run test` | 46 files / 478 tests | 48 files / 513 tests |
0064| | `npm run build` | exit 0 | exit 0 |
0065| | `npm run verify:fixtures` | exit 0 | exit 0 |
0066| | `npm run test:e2e` | 18 passed | 18 passed |
0067| | `node scripts/verify-privacy.mjs` | exit 0 | exit 0 |
0068| 
0069| Repro 基线 10 failed / 8 passed（18 项）→ fix8-1 后 4/14 → fix8-2 后 18/18 全绿。断言改写一处（§4，强度不变）。两组门禁证据：`evidence/test_logs/FIX8-1-gates.txt`、`FIX8-2-gates.txt`，全部 exit 0。规格原文（`~/workspace/verify/p048/`）与 AA fixture 期望未动。
````

## 05_code_review/FIX9_PROGRESS.md
SHA-256: d5eed298e03f45ba274db2840ca4684fd40ec2f9f623fbe8b4021f8c912f9a4c
Bytes: 2507
Lines: 17

````text
0001| # P048 T013 fix-9 进度
0002| 
0003| 施工员：全新会话（base `a80644d`，分支 `p048-fix9`）。编码重活走 Codex `gpt-6.2-sol`（`~/workspace/bin/codex-0.177.3`）；额度失败则施工员亲自施工并如实记录。
0004| 
0005| ## 基线（fail-before）
0006| 
0007| `npx vitest run --config evidence/review/vitest.repro-r9.config.ts`：**8 failed / 6 passed（14 项）**，与 R9 报告一致（F-01、F-01b、F-02、F-02b、F-03、F-04、F-05、F-06 失败；C1–C6 对照通过）。
0008| 
0009| ## 分组
0010| 
0011| - fix9-1：F-01（合并窗口中间行进币种门禁行集）、F-02（TOTAL 金额按真实分量依赖门禁）+ 数据字典同步 + fix9 回归（fix9-1 部分）。
0012| - fix9-2：F-04（全未声明假设动态披露）、F-03（零金额币种不变性）、F-05（session 模板单复数）、F-06（币种未证时中性措辞）+ repro-r9 迁移 + FIX9_REPORT。
0013| 
0014| ## 状态
0015| 
0016| - [x] fix9-1 施工与门禁：Codex gpt-6.2-sol 单次调用 exit 0（78,952 tokens，额度正常），完成 F-01 核心门禁行集 + F-02 依赖门禁 + 字典 + 7 项回归；其报告 F-01b（Worker 通道）仍红——USD 中间行被 validate 以 CURRENCY_CONFLICT 删行、假设锚点移至 03-11。施工员补做：窗口内确定 CURRENCY_CONFLICT 删行并入币种门禁（合并假设 + 记录窗口同族）、锚点间隙内币种冲突删行定日（firstObservedDate 分开披露）、补 2 项 Worker 通道回归。间隙定日初版对全部删行生效、撞 H-05 对照（坏数值删行不移日），已收窄为仅币种冲突删行。门禁：repro 10/14（F-03–F-06 待 fix9-2）、typecheck 0、unit 522/522（49 files）、build 0、verify:fixtures 0、e2e 18/18、verify-privacy 0（`evidence/test_logs/FIX9-1-gates.txt`）。断言改写：零。
0017| - [x] fix9-2 施工与门禁：Codex gpt-6.2-sol 单次调用 exit 0（110,590 tokens）。F-04 动态披露（commonCurrencyBasisAssumed 三标志 + limitations 追加 + 完整性句限定）、F-03 零金额退出参与者、F-05 session/拆股/分配模板单复数清扫、F-06 未证时中性措辞；repro-r9 14/14 后逐字节迁入 tests/unit（施工员 cmp 复核），vitest.repro-r9.config.ts 删除。断言改写四处（fix4:242、fix8:102/157、repro-r7:168，均单复数必然结果、强度不变）。门禁（施工员亲自复跑）：typecheck 0、unit 554/554（50 files）、build 0、verify:fixtures 0、e2e 18/18、verify-privacy 0（`evidence/test_logs/FIX9-2-gates.txt`）。最终报告 `05_code_review/FIX9_REPORT.md`。
````

## 05_code_review/FIX9_REPORT.md
SHA-256: a1c6fffc02540ec5db07d1d41910e2fc28c7000168005bee1ecff38c8a423064
Bytes: 13152
Lines: 73

````text
0001| # P048 ActionAudit T013 fix-9 修复报告
0002| 
0003| Round 9 复审（7 FIXED / 1 PARTIALLY_FIXED / 新发现 F-01–F-06 全 CONFIRMED，P0=0、P1×1、P2×2、P3×3，NO-GO）的修复按协调员 fix-9 裁定实现。裁定通则：**门禁行集完整性 + 披露自洽**——凡参与比值/中位数/公式计算的行全部进入相应门禁行集；报告披露与实际依赖一致。R9 复现基线：8 failed / 6 passed（14 项）；fix9-1 后 10/14（余 F-03–F-06）；fix9-2 后 14/14 全绿并迁入 `tests/unit/`（逐字节迁移，见 §3），另新增 fix9 回归 27 项（fix9-1 九项 + fix9-2 十八项）。
0004| 
0005| ## 1. 分组提交
0006| 
0007| | 组 | Commit | 内容 |
0008| | --- | --- | --- |
0009| | fix9-1 门禁行集与依赖作用域 | `ea917e1` | F-01、F-02 + 数据字典同步 + fix9 回归（fix9-1 部分） |
0010| | fix9-2 披露与措辞 | （本 commit） | F-04、F-03、F-05、F-06、repro-r9 迁移 |
0011| 
0012| 每组门禁证据：`evidence/test_logs/FIX9-<n>-gates.txt`；进度记录：`05_code_review/FIX9_PROGRESS.md`；Codex 提示词：`evidence/review/fix9_1_codex_prompt.md`、`fix9_2_codex_prompt.md`（gpt-6.2-sol，两组均单次调用 exit 0，额度正常；fix9-1 的 F-01b Worker 通道由施工员补做，见 §2 与 §5 偏离①）。
0013| 
0014| ## 2. 逐条修复说明
0015| 
0016| ### fix9-1（`ea917e1`）
0017| 
0018| - **F-01（P1）**：合并拆股假设的币种门禁行集并入中间价格行 `rows[firstIndex:lastIndex]`（中位数行集不变）。中间行未声明或异币种时 `priceCurrencyBasisProven` 为 false：结论 INDETERMINATE、不发 SPLIT_LIKE_JUMP_NO_RECORD、SINGLE_DAY_RATIO 与 PRICE_RATIO 证据同步 withheld，`SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN` 点名中间行身份（`file:row (undeclared/USD)`）。门禁说明措辞由「median close ratio cannot be judged」拓宽为「window price ratios that use these rows cannot be judged」（`evidence.ts` 记录假设文本同步）。
0019|   - **Worker 通道（施工员补做）**：Codex 首版只覆盖核心层——Worker 路径下 USD 中间行先被 validate 以 CURRENCY_CONFLICT 删行，假设锚点移至下一行并仍 SUSPECTED + code（repro F-01b 红）。补做三点：①窗口内确定（certain）CURRENCY_CONFLICT 价格删行并入币种门禁行集（合并假设与记录窗口同族）——幸存行的共同币种不能证明跨越已声明异币种删行的基础；门禁证据点名删行（`file:row (dropped before the audit: CURRENCY_CONFLICT)`），结论 INDETERMINATE、code 与比值证据 withheld；②锚点间隙内（首锚点 prev 行与首 post 行之间）的币种冲突删行是仅因币种声明被拒的完整价格观测，事件定日于最早此类删行日期，`firstObservedDate` 保留首个幸存 post 行，假设文本披露「first observed on trading day …; the audit dropped price data dated in between, so the first day of the move cannot be proven」；③坏数值类删行不移日（无观测可定日，H-05 对照锁定此口径，见 §5 偏离①）。
0020| - **F-02（P2）**：`computableKinds` 移除全局 `priceComparisonProven` 前置条件，`distributionAmount` 改按每种解释的真实分量依赖门禁——完整性（既有）+ 分量金额行集的 `currencyBasis(...).comparable`（既有逐解释行集）；INCLUDES 理论被否定时全额 withheld 的前置条件保留。乘数（theoryBroken 全局门）、结论（computable）与 INTERVAL_JOINT 乘数呈现的 `priceComparisonProven` 门禁不变。ROC/unknown 币种未声明或冲突只作废依赖它们的解释（UNKNOWN_COUNTED）与自身呈现，不再作废 TOTAL/ORDINARY_ONLY/DOUBLE_COUNT 金额。数据字典 universe 定义同步收窄为逐解释分量行集 + 参与比较的金额行与端点价格行。
0021| 
0022| ### fix9-2（本 commit）
0023| 
0024| - **F-04（P2）**：全部未声明共同基础假设动态披露。`DistributionCheck`、`SplitEventCheck`、`SplitHypothesis` 新增 `commonCurrencyBasisAssumed`：分配侧 = universe 全未声明且实际使用了假设（任一解释金额/乘数已呈现、负值矛盾已证、任一类别以 ≥2 行呈现纯小计、或普通金额由非空现金减非空资本利得导出）；拆股记录侧 = 窗口全未声明且价格比值已计算呈现；合并假设 = 门禁行集全未声明（假设存在即比值已用）；记录假设继承其检查的标志。`runAudit` 在任一检查依赖假设时向 limitations 追加一条（「Where no currency is declared for any of the compared amount or price rows, the audit assumes a common currency basis for those rows; …」），未依赖时 limitations 与此前逐字节一致。依赖假设的 finding 其完整性兜底句改为限定表述（「complete apart from currency declarations: … so this check assumes a common currency basis」），不再无条件称输入完整；合并假设在依赖时另在 missingEvidence 明示假设句。`evidence.ts` 的 ensureStrings 兜底同步走同一文本函数。
0025| - **F-03（P3）**：零金额行退出币种参与者。`currencyBasis` 跳过 `cashAmount` 为零的行（价格行无此字段，不受影响）；`clusterAmountRows` 与 universe 全未声明判定同样只计非零金额行 + 价格行；未声明行点名不再点名零行。现金 EUR 2 + 资本利得 0（未声明）→ ordinary 可算为 2；现金 EUR 2 + ROC 0（未声明）+ EUR 价格 → 价格比较基础已证、乘数可算。类别呈现随之走纯小计（资本利得「0」）；真冲突时分币种明细仍汇总全部行。数据字典参与者定义补零金额例外。
0026| - **F-05（P3）**：session 侧删行模板按集合实际单复数成句——`session-audit.ts` 四处 `sessionCoverageClauses`（certain/possible × intraday/daily，证据说明与 missingEvidence）主语与动词随行数（1 row was / N rows were；possible 档「1 dropped intraday row may belong … and was dropped」），`bar(s)` 模板同族（bar carries / bars carry、observed 与说明句）；`evidence.ts` session 假设文本三处同改。拆股侧同族清扫：RECORD_EXISTENCE_UNKNOWN 的 observed/说明、OFF_DATE_DROPPED_SPLIT 与 OFF_DATE_UNKNOWN_ATTRIBUTION 的 observed、missingEvidence 的 dropped row(s) 句均按集合单复数；分配侧 synthetic 句（attribution-unknown 现金行、unknown-type 行）与币种未声明点名（amount row/rows、price row）同改。计数、行身份与条款结构未动。
0027| - **F-06（P3）**：币种基础未证时假设证据中性改述。missingEvidence 记录句以「this event」替代「the suspected split」，并追加「Whether the observed price move is split-like cannot be judged until the price currency basis is proven.」；`splitRecordNeeded` 未证变体改「would be needed to judge the observed price move as a split once the price currency basis is proven」；NO_ACTION_RECORD / DROPPED_ACTION_RECORD / RECORD_EXISTENCE_UNKNOWN 说明与异日删行句以「the observed price move cannot be confirmed as a split」「relates to this observed price move」「for this event」替代「the jump」预设；`evidence.ts` 兜底句改「A usable corporate action record for this event is unavailable.」。基础已证时措辞与此前逐字节一致（含「A corporate action record for the suspected split is missing.」）。
0028| 
0029| ## 3. 回归测试位置与迁移映射
0030| 
0031| R9 复现 14 项（8 缺陷 + 6 对照）全部转绿并迁入，缺陷断言未弱化（改写项见 §4，均不在迁移文件内）：
0032| 
0033| | 来源 | 迁入 | 内容 |
0034| | --- | --- | --- |
0035| | `evidence/review/repro-r9-coordinator.test.ts` | `tests/unit/repro-r9-coordinator.test.ts` | F-01 双变体、F-02 双变体、F-03–F-06、C1–C6（14 项） |
0036| | 新增 | `tests/unit/fix9-regressions.test.ts` | 27 项：fix9-1 九项（中间行未声明/USD 核心门禁、Worker 冲突删行门禁与间隙定日、记录窗口冲突删行门禁、干净合并对照、ROC 未声明/USD 依赖、unknown 未声明、现金未声明对照）+ fix9-2 十八项（F-04 动态披露四情形、F-03 零金额四变体、F-05 单复数、F-06 双通道中性措辞与已证对照） |
0037| 
0038| 迁移逐字核实：迁移文件与原证据文件逐字节一致（施工员 `cmp` 复核，相对 import 深度相同）；`vitest.repro-r9.config.ts` 已删除（运行日志保留，同 fix-5/6/7/8 口径）。迁移后 repro 文件进入 typecheck 范围，`src/worker/protocol.ts` 的 CANCEL 变体补 `files?: never` 使 repro 辅助函数的 `WorkerRequest['files']` 索引类型成立（协议语义不变：CANCEL 本就不带 files）。
0039| 
0040| ## 4. 断言改写与理由
0041| 
0042| **四处改写，强度不变**（均为 F-05 单复数修复的必然结果，断言仍钉同一子句、同一行身份/日期）：
0043| 
0044| 1. `tests/unit/fix4-regressions.test.ts:242`：单条确定删行场景 `toContain('intraday row(s) for this session date were dropped')` → `toContain('1 intraday row for this session date was dropped')`。相邻的 possible 归属断言未动。
0045| 2. `tests/unit/fix8-regressions.test.ts:102`：单条未声明金额行 `/amount row\(s\) actions:actions\.csv:2.*common pricing basis/` → `/amount row actions:actions\.csv:2.*common pricing basis/`。
0046| 3. `tests/unit/fix8-regressions.test.ts:157`：单条未声明价格行 `/price row\(s\) prices:prices\.csv:3.*common pricing basis/` → `/price row prices:prices\.csv:3.*common pricing basis/`。
0047| 4. `tests/unit/repro-r7-astra.test.ts:168`：单条异日删行 `toContain('excludes them as records for the event date 2026-03-10')` → `toContain('excludes it as a record for the event date 2026-03-10')`。
0048| 
0049| 其余既有断言零改写：fix9-1 后 522 = 513 + 9 新回归；fix9-2 后 554 = 522 + 14 迁移 + 18 新回归。
0050| 
0051| ## 5. 与裁定的偏离与实现细化
0052| 
0053| 1. **F-01 Worker 通道与间隙定日范围**：裁定「中间行未声明或异币种时假设转 INDETERMINATE 并点名行身份」在 Worker 路径下中间行先被删行，核心门禁行集无从包含它。实现把窗口内确定 CURRENCY_CONFLICT 删行并入行集（门禁语义等价：该行声明了异币种），并以间隙内冲突删行日期定事件日（repro F-01b 的 eventDate 断言即此口径）。间隙定日只对币种冲突删行生效：坏数值删行无可信观测，H-05 对照（repro-r7）锁定其事件日为观察日，初版全删行定日曾撞此对照，已收窄。记录窗口同族并入冲突删行门禁（裁定通则同族审查；只收紧结论）。
0054| 2. **F-05 分配侧价格行复数标签保留 `row(s)`**：币种未声明点名中，金额行复数用 `rows`、单数用 `row`；价格行单数用 `row`，复数（两端点价格均未声明）保留字面 `price row(s)`——协调员对照 C1 的正则 `/price row\(s\) prices:prices\.csv:2/` 逐字锁定该标签，迁移纪律要求 repro 逐字节不变。单数混用（F-05 缺陷本体）已消除；复数标签为协调员对照所钉，记此供 R10 裁量。
0055| 3. **F-04 依赖判定口径**：「实际依赖」按呈现/计算结果判定（金额或乘数已呈现、矛盾已证、多行纯小计、跨行相减导出普通金额；拆股侧比值已计算）。全未声明但一切金额被缺金额 withheld 且无多行小计的检查不触发披露（回归覆盖此情形）。分配侧 finding 在依赖假设且 missingEvidence 非空时不另加假设句（完整性兜底句不出现、不称完整；报告 limitations 承载披露）；拆股假设恒加明示句。两者均满足裁定「limitations 动态披露 + missingEvidence 不得称输入完整」。
0056| 4. **e2e 证据噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4/5/6/7/8 口径。
0057| 5. **Codex 沙箱 oracle/localhost EPERM**：Codex 两组均报告其沙箱内 Python oracle 与 localhost 预览被拦、沙箱外复跑通过；施工员本机亲自复跑全部命令（见 §6），结果一致。
0058| 
0059| ## 6. 最终门禁
0060| 
0061| | 命令 | fix9-1 | fix9-2（最终） |
0062| | --- | --- | --- |
0063| | repro-r9 | 10/14（F-01/F-02 绿） | 14/14（迁入 unit 后计入下行） |
0064| | `npm run typecheck` | exit 0 | exit 0 |
0065| | `npm run test` | 49 files / 522 tests | 50 files / 554 tests |
0066| | `npm run build` | exit 0 | exit 0 |
0067| | `npm run verify:fixtures` | exit 0 | exit 0 |
0068| | `npm run test:e2e` | 18 passed | 18 passed |
0069| | `node scripts/verify-privacy.mjs` | exit 0 | exit 0 |
0070| 
0071| Repro 基线 8 failed / 6 passed（14 项）→ fix9-1 后 4/10 → fix9-2 后 14/14 全绿。断言改写四处（§4，强度不变）。两组门禁证据：`evidence/test_logs/FIX9-1-gates.txt`、`FIX9-2-gates.txt`，全部 exit 0（repro 在 fix9-1 阶段 exit 1 为 F-03–F-06 未修的预期状态）。规格原文（`~/workspace/verify/p048/`）与 AA fixture 期望未动。
0072| 
0073| **Codex 额度情况**：gpt-6.2-sol 两组均单次调用 exit 0（fix9-1 78,952 tokens、fix9-2 110,590 tokens），无额度失败、无 cybersecurity-risk flag 拦截；R9 时 Astra 的 workspace credits 耗尽未影响 Sol 路线。fix9-1 的 F-01b Worker 通道为 Codex 报告未覆盖面，由施工员补做（§2、§5 偏离①），非额度原因。
````

## 05_code_review/FIX_PROGRESS.md (part 1/2)
SHA-256: 6e4bbbee5c7ab1b2a2618c3d9d8040b9e167c6a9306e3e22ad0c8e5ab82ad153
Bytes: 3646
Lines: 29
Part: 1/2, lines 1-27

````text
0001| # P048 T013 修复进度
0002| 
0003| ## 基线（2026-12-13）
0004| - base 2ce1167（分支 p048-fix）。repro 基线：30 failed / 6 passed（36 tests，12 files）。
0005| - 裁定优先于 repro 字面 setup 的两处：R-22（'' 哨兵，迁移测试改 setup、断言不变）、C-03（解析层拒绝 |exp|>30，迁移测试断言拒绝 + 有界序列化，更严）。详见 FIX_REPORT。
0006| 
0007| ## fix-1 状态正确性：R-01、R-02、R-03、R-04、R-05、R-16、C-01
0008| - commit d32645b。repro 对应条目全绿（R-01/02/03/04/05/16、C-01×2、weekend）；typecheck 0、unit 180/180、build 0。证据 evidence/test_logs/FIX-1-gates.txt。
0009| - C-01 守卫用组合跳变（单日比值连乘）而非逐锚点：100→70→50 第二腿单日比值离无跳变更近，逐锚点守卫会误杀合并假设；组合跳变与旧单锚点守卫在单锚点时等价。
0010| 
0011| ## fix-2 设计裁定：R-06、R-07、R-08、R-09、R-14
0012| - commit 58a0f48。typecheck 0、unit 180 通过 + 2 负载超时 flake（250k 行 TestTimeoutError 与 oracle parity；隔离重跑通过，VM load 14–19，与审查基线同类）、build 0。证据 evidence/test_logs/FIX-2-gates.txt。
0013| - repro：R-06/R-07/R-08/R-09/R-14 全绿。
0014| - 测试改写：split-audit 旧 CONFIRMED 用例拆为候选匹配型 CONFIRMED + 市场波动型 SUSPECTED；split-hypothesis 记录型用例改 33 收盘（3:1 匹配）并新增 60 收盘 SUSPECTED；distribution INCLUDES 臂改字段式记录 cash=4.20 / 1.25，AA-05 字面量记录新增矛盾 INDETERMINATE 用例；session 测试改用已声明口径配置并新增 UNKNOWN 降级断言；audit.test 伪 code DUPLICATE_DATE 改真实 DUPLICATE_SYMBOL_DATE；E2E flow 3/7 第二跑改 ORDINARY_ONLY。
0015| 
0016| ## fix-3 追溯与输入：R-10、R-11、R-12、R-13、R-15、R-17、R-22、R-23、R-24、C-02、C-03、S-01
0017| - 门禁：typecheck 0、unit 181 通过 + 1 负载超时 flake、build 0。证据 evidence/test_logs/FIX-3-gates.txt。
0018| - repro fix-3 子集 22/24 绿；2 红为已记录裁定偏离（R-22 '' 哨兵 setup、C-03 解析拒绝），fix-5 迁移时按裁定调整 setup、断言保留/加强。
0019| - 环境事件：03:38 workspace 写入触发 Disk quota exceeded（文件系统尚有 37G，配额层拦截）；清理自有 npm/tmp/perf 缓存约 280M 后恢复。配额可能复发，缓存保持精简。
0020| 
0021| ## fix-4 UI 竞态：R-20、R-21
0022| - commit d210da8。typecheck 0、unit 182/182、build 0、verify:fixtures 0；E2E 14 通过 + perf 250k 门禁在 loadavg 13–14 下超限（min-of-3 9452–10561ms > 8000ms）。Node 核心 bench：parse+validate+audit 共 5128ms（T012 基线 Worker 纯计算 4.3–4.6s、250k attempts 12802/5503/8574 @ load 7–8.6）——判定为环境负载非回归，证据与披露在 FIX-4-gates.txt；fix-5 最终门禁重跑 E2E 并披露 attempts/负载。
0023| - 新增 E2E flow 9（读文件期取消→换 profile 重跑→末次胜出）、flow 10（大+小文件导入竞态→manifest 双文件）。
0024| 
0025| ## fix-5 门禁补强：R-18、R-19、R-25、R-26 + repro 迁移
0026| - commit efa0dd9。最终门禁六命令全 exit 0：typecheck 0、unit 224/224（26 files）、build 0、verify:fixtures 0、verify-privacy 0、E2E 16/16。证据 evidence/test_logs/FIX-5-gates.txt。
0027| - repro 基线 30 failed / 6 passed → 迁移后 tests/unit 38/38 全绿（36 原断言 + 2 新增边界用例；R-22/C-03 按裁定调整 setup）。
````

