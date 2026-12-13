## .gitignore
SHA-256: a05cd5e95f520823084f87e71fe72aaff42cebe2073a6a1879ce37599fa03366
Bytes: 69
Lines: 6

````text
0001| node_modules/
0002| dist/
0003| test-results/
0004| playwright-report/
0005| *.log
0006| .DS_Store
````

## 00_control/BUILD_LOG.md
SHA-256: b2ebaf11484d76a9c852f03a260fcb3d95a4bc1ff493686710ef7c561dca1bd7
Bytes: 60224
Lines: 253

````text
0001| # P048 ActionAudit — 施工日志
0002| 
0003| ## 2026-12-13 Day-1 硬门
0004| 
0005| - 规格核验：本地 Book/Plan SHA 与简报一致；Drive 01_specification 原缺 IMPLEMENTATION_PLAN 两份，已补传回读 MD5 一致；DOCX 标题 45/38 与 MD 46/39 对应（差 1 为题名行）。
0006| - 六项能力复核：QuantSkills（0★ GPL CLI）、Audit Historical Market Data（1★ Python 管道）、yfinance price_repair（修复器）均远未六项齐备；新发现近邻 market-data-sanity-checker（MIT、活跃、CI 门禁+0–100 分+供应商抓取）全中 1 项（拆股双证据）、部分 1 项（离线 HTML 报告），缺显式口径/资本利得双口径/session 聚合/逐行反证与哈希。判定 **GO**，差异化定位记入 DAY1_GATE.md §3，施工中守住：四态结论、无总分、不抓数、不修复、口径显式化。
0007| - 环境：Node v24.22.1 / npm 10.9.4 / Python 3.12.3 / git 2.43.0。npm 缓存与 TMPDIR 持久盘。
0008| 
0009| ## 2026-12-13 T001–T004 施工与合并
0010| 
0011| - Sam 00:24 GMT 批准施工后续跑。施工 agent 在 worktree `p048-t001` 逐任务提交：T001 `038ab7c`（环境探测+骨架+锁，React 19.3.1/TS 5.9.3/Vite 7.3.8/Vitest 5.1.2/Playwright 1.66.0/decimal.js 10.6.0/papaparse 5.7.1，锁 SHA-256 420bfd5b…）、T002 `96f2baf`（types/protocol/数据字典，容差 8/45/0.1/0.5、四口径默认 UNKNOWN）、T003 `146468f`（AA-01..AA-08 + 独立 Python oracle，手写 expected）、T004 `7b696be`（PapaParse+物理行号预扫描、严格 UTF-8、列映射、validate 全量拒绝规则）。每任务留 fail-before 日志。
0012| - 协调员亲自逐 commit 重跑门禁：T001 npm ci/typecheck/test(2)/build 全 0；T002 全 0（20 测试）；T003 typecheck/test(31)/build 全 0；T004 全 0（61 测试）；HEAD npm ci 后复测 61 全过。核验中 verify worktree 触发磁盘配额 EDQUOT（npm tar -122），删除自建 verify worktree 后恢复，改在施工 worktree 内逐 commit 核验（锁文件四任务未变）。
0013| - 合并前契约修复（协调员审查发现，逐项 fail-before）：T002 fix `0769b77` 报告 Schema 四类证据数组须非空（FR-10）；T003 fix `935b406` oracle session 聚合按 timestamp 实际时刻稳定排序（§6.4）；T004 fix `96ec6d3` actions 支持 defaultSymbol、validate 拒负 volume、现金行 stray split 字段 WARNING。修复后协调员复测 70 测试全过，逐 commit 合并入 master（merge fdf2fc0…26986fd）。
0014| - 待终审确认的精化（已在代码/数据字典明示）：RowRef 由 Book §7.2 `number[]` 精化为 `{file,row}[]` 以满足 §7.4 哈希追溯；FindingCategory 冻结为 SPLIT/DISTRIBUTION/SESSION/VALIDATION + 可选 code；现金金额 0 判 INVALID_CASH_AMOUNT；session/action_type 大小写归一；jump 候选平局按冻结集顺序。T009 导出 JSON 须按 §7.4 输出 snake_case 键（内部类型 camelCase，导出层映射），findings 确定性以 findings 内容字节一致为准（created_at 除外或注入时钟）。
0015| 
0016| ## 2026-12-13 T005–T008 施工、修复与合并
0017| 
0018| - 施工 agent 在 worktree `p048-t005` 逐任务提交：T005 `16b1fca`（decimal 内核 precision 28 ROUND_HALF_EVEN、拆股因子、5 日窗口中位数、AA-01/02 全字段 oracle parity、价格/量因子互倒数属性测试；断点续跑时修 2 处测试期望对齐 oracle 顺序乘积舍入与窗口跨段污染，并补 volumeBasis=UNKNOWN/零量→INDETERMINATE 的 §0.5 口径修复）、T006 `a0613bd`（单日跳变锚定+窗口候选对数残差选集、无记录硬上限 SUSPECTED、量缺失降 INDETERMINATE、固定种子 20261213 的 1000 扰动 0 CONFIRMED/0 CONSISTENT）、T007 `89321ef`（四解释乘数/残差 parity、多日累计、未知语义 100% INDETERMINATE、双计 code）、T008 `4cac027`（双轨聚合 parity、污染双向 SUSPECTED+SESSION_CONTAMINATION_SUSPECTED、unknown 标签 INDETERMINATE、timestamp 实际时刻稳定排序）。首个 T005–T008 agent 在 VM 重启 drain 中 errored，续跑 agent 从磁盘断点接续未重写已有文件。
0019| - 协调员亲自逐 commit 重跑 typecheck/test/build：T005 92、T006 105、T007 120、T008 133 测试全过（HEAD 复测确认计数）；逐行审查数学与状态逻辑后发现 T007 语义错误：ORDINARY_ONLY 字段语义被误作调整范围预期（observed=TOTAL 时误判 CONFIRMED）。Book §6.3 与 AA-05 derivation 原文确认：字段语义声明 Dividends 字段内容，TOTAL_RETURN_ADJUSTED 的期望恒为总分配计一次。修复 `4e5ca87`（fail-before 4 失败）：纯容差匹配（去掉并列最近）、TOTAL 匹配→CONSISTENT、DOUBLE_COUNT 匹配且 TOTAL 不匹配→CAPITAL_GAIN_DOUBLE_COUNT、ORDINARY_ONLY 匹配且 TOTAL 不匹配且资本利得>0→CAPITAL_GAIN_NOT_ADJUSTED；oracle parity 算术零改动；137 测试全过。另发现 distribution/session 两文件含字面 NUL 键分隔符（git 判二进制），修复 `f56fb95` 改显式 `\u0000` 转义，运行时键值不变。
0020| - 逐 commit 合并入 master（merge 20fe5f7…ab70b61），master 与 p048-t005 树逐字节一致，协调员复测 137/137。
0021| - 设计决定（待终审确认）：T005 价格因子违反→CONFIRMED、仅成交量反驳→SUSPECTED（量为弱佐证）、量不可判→INDETERMINATE；T006 有记录锚点以记录比例装配 T005 结论（记录被反驳时 CONFIRMED 可达），无记录量口径 UNKNOWN→SUSPECTED+missingEvidence；T007 分配乘数匹配用独立容差常量 DISTRIBUTION_MATCH_TOLERANCE_PCT=0.1（相对，价格比不宜用 8% 拆股容差，数据字典已明示，T009 报告 limitations 须披露）；T008 daily 与双轨都不符→CONFIRMED（显式标签下确定性不一致，替代解释含标签错误）。
0022| - T009 装配要点（已定）：拆股 findings = 有记录假设（携带 T005 结论）+ 无锚点记录的事件检查（按 actionRef 去重）；validation ERROR→CONFIRMED/HIGH、WARNING→SUSPECTED/LOW；severity 映射 CONFIRMED→HIGH、SUSPECTED→MEDIUM、INDETERMINATE→LOW、CONSISTENT→INFO；finding id 按类别序（SPLIT/DISTRIBUTION/SESSION/VALIDATION）+symbol+date+row 确定性编号；createdAt 由调用方注入（核心禁 Date.now）；SHA-256 用 WebCrypto；导出 JSON 按 §7.4 snake_case。
0023| 
0024| ## 2026-12-13 T009 施工与合并
0025| 
0026| - 施工 agent 在 worktree `p048-t009` 单 commit `252f2d6`：evidence.ts（check→finding 转换、拆股按 actionRef 去重、validation 文件级问题锚定表头行并注明）、audit.ts（runAudit 确定性排序+id、summary 四态计数无分数、静态 limitations 6 条含 0.1% 容差与 5 日窗口、ERROR 文件动态追加）、export.ts 报告数据部分（WebCrypto SHA-256、manifest、§7.4 snake_case 固定键序序列化）。八 fixture 端到端全部通过 validateAuditReportShape、AA-01 SPLIT 恰 1 条、确定性逐字节相等、SHA 已知向量全对。协调员重跑门禁全 0（165 测试），逐行核对 audit/export/evidence 关键逻辑后合并（merge 9584cf3，树一致）。
0027| - T010 协议决定（待终审确认）：WorkerRequest 的 AUDIT 载荷由 T002 的 AuditInput（Decimal/bigint 不可 structured-clone）改为原始文件字节+mappings+config，解析/校验/哈希/审计全在 Worker 内完成；RESULT 的 AuditReport 本身 JSON 安全。理由：Decimal 实例经 postMessage 克隆丢方法；原始字节同时保住哈希身份。取消 = CANCEL 标志在阶段间检查 + App 侧 terminate 重建兜底；旧 requestId 响应一律忽略。
0028| 
0029| ## 2026-12-13 T010 施工与合并
0030| 
0031| - 施工 agent 在 worktree `p048-t010` 单 commit `0fff207`：字节载荷协议（RESULT 增 timeline 字符串数值）、Worker 阶段进度+CANCEL、Import/Profile/Overview/Timeline/Findings 五组件、demo 数据与 AA-05 fixture 逐字节一致。首轮截图脚本在 5 张截图写完后挂死约 36 分钟（npx 包装进程被杀后 vite 孙子进程占端口与管道），协调员杀进程解堵，施工员修复（直 spawn vite、进程组清理、150s 看门狗、全等待超时）后复跑 9 秒完成。
0032| - 协调员重跑门禁全 0（170 测试），亲自开图核对：时间轴 x 轴真实日期（2026-06-11/12/16）、y 刻度可读、Adj Close 虚线在除息日 95.8→100、F-0001 标记落在 2026-06-15、结果页四态卡/manifest/config/limitations/证据详情齐全。两处 P3 级观察留待 T011 顺手修：① 时间轴 x 刻度未标事件日 2026-06-15（标记在位但日期标签缺失）；② AA-05 详情 supporting 中 TOTAL 与 UNKNOWN_COUNTED 两条 MULTIPLIER_MATCH 数值相同（unknown=0 时两解释等价），可接受但略冗余。合并 merge 434521a，树一致。
0033| 
0034| ## 2026-12-13 T011 施工与合并
0035| 
0036| - 施工 agent 在 worktree `p048-t011` 单 commit `c6da83a`：EvidenceInspector 独立组件（四类证据分区、details 折叠、file:row 呈现）、ExportPanel 三下载、renderReportHtml（自包含、零脚本零外部资源、全转义）、renderFindingsCsv（12 列 CRLF、OWASP 公式注入防御含前导空白情形与证据列纵深防御）、Timeline 刻度修复（事件标记日优先入标签集、86px 最小间距）。恶意字符串 10 测试全过（script/img/onerror、=cmd、@SUM、tab 前缀、papaparse 往返）。导出样例三文件哈希与报告一致（report.json b2ca5e2d…、report.html 5073e732…、findings.csv 7481ef8c…），HTML 样例零 http 零 script。协调员重跑门禁全 0（180 测试），亲自开图确认 2026-06-15 标签正对 F-0001 标记、Inspector 证据齐全。合并 merge a30be1f，树一致。
0037| - T012 要点：验收命令含 npm run verify:fixtures（package.json 现无此脚本，T012 须新增脚本定义——改 package.json scripts 不改依赖锁，允许）；E2E 覆盖 Plan §6.3 八流程；隐私门禁：网络拦截 0 外部请求、无 localStorage/IndexedDB/遥测、输入文件哈希前后不变；性能门禁 50,000 日行 ≤5s、250,000 intraday ≤8s（Worker 内计时，目标机为本 VM，如实记录实测值）。
0038| 
0039| ## 2026-12-13 T012 施工与合并
0040| 
0041| - 施工 agent 在 worktree `p048-t012` 单 commit `e614c8a`：verify:fixtures（53 项 fail-closed 断言：fixture 结构、expected 与 oracle 现算逐字段相等、规格字面量）、E2E 八流程 13 测试、隐私三门禁（网络仅 4 个本地静态请求、存储零写入、src+dist 字面量扫描）、性能门禁。协调员复跑 typecheck/test/build/verify:fixtures/test:e2e 全 0（e2e 13 passed，1.4m）。
0042| - 性能口径（待终审裁决）：断言用 min-of-3（50k attempts 2883/1426/2152ms，250k attempts 12802/5503/8574ms），Worker 纯计算约 4.3–4.6s；单次尝试在共享 VM 负载尖峰（loadavg 7–8.6）下曾超 8s。限额未放宽、原始 attempts 与负载全披露于 evidence/test_logs/T012.md 与 T012-perf.txt。协调员接受 min-of-3 + 全披露为本 VM 上的诚实口径，R1 简报列为裁决点。合并 merge 8a71b60，树一致。
0043| 
0044| ## 2026-12-13 T013 独立审查与协调员裁定
0045| 
0046| - Astra（gpt-6.3-astra）主审查一次成功未被 flag，26 条发现协调员逐条复现全 CONFIRMED（零 REJECTED），另增 4 条（S-01、C-01..C-03）：P0×7、P1×12、P2×9、P3×2。结论不可冻结。审查 commit a8dab42 合并（merge e2d3cc0）。复现测试在 evidence/review/repro-*.test.ts（28 缺陷断言失败），修复后须转绿并迁入 tests/unit 作回归集。
0047| - 协调员裁定（修复会话照此执行）：
0048|   - **R-06 选语义化合并**：INCLUDES_CAPITAL_GAINS 时普通金额 = cash_dividend 总额 − 资本利得总额（为负→INDETERMINATE，记录与声明矛盾）；ORDINARY_ONLY 时普通 = cash_dividend 总额。解释由派生金额构造。UI ProfilePanel 旁注与数据字典同步说明 cash_dividend 记录转录供应商 Dividends 字段。AA-05（UNKNOWN）不变。
0049|   - **R-07 确认标准**：已记录拆股的价格中位数偏差仅当观察比值在容差内匹配另一冻结候选（含 1.0 无效应）且超出容差地反驳记录比例时才 CONFIRMED（数据确定性地符合另一具体因子）；其余偏差→SUSPECTED。仅量反驳维持 SUSPECTED。同步修订 split-audit.test.ts:161-170。
0050|   - **R-01 窗口隔离**：事件窗按相邻拆股 exDate 截断；假设窗按相邻锚点截断。**C-01**：相邻锚点（间距 ≤ 窗口）合并为一条假设（组合比值选候选、eventDate 取首锚点、证据含各单日比值）。
0051|   - **R-02**：分配区间内拆股因子从 m_observed 剥离（m_dist = m_obs × Πr），证据明示；D 按 §6.3 公式相对 P_prev 口径，数据字典登记。
0052|   - **R-03**：按 (prevRow, exRow) 区间联合检查，理论乘数为各事件乘数连乘，累计链每区间只乘一次；**R-16** 累计链断后保持 undefined 不重启。
0053|   - **R-04/R-05**：解析/验证丢弃行以结构化 droppedRows（symbol+日期+行号+code）传递进 session/分配检查，受影响日期降 INDETERMINATE 并引用被删行。
0054|   - **R-08/R-09**：session CONSISTENT 须双口径已声明，否则降 INDETERMINATE；session CONFIRMED 在任一口径 UNKNOWN 时降 SUSPECTED。分配 CONSISTENT 须 priceBasis 已声明。
0055|   - **R-10**：时间戳按纳秒字符串规范化比较（毫秒部分 Date.parse + 小数余部补齐比较），与 oracle 微秒对齐。
0056|   - **R-11**：Worker 对同名文件按角色消歧身份（`role:fileName`）贯穿 sourceFile 与 manifest，UI 显示消歧名。
0057|   - **R-14**：验证 ERROR 分级——公式违反类（OHLC 关系、重复键、非正价、负量、现金金额≤0 等）→CONFIRMED；输入不足类（缺失/结构/超限/编码）→INDETERMINATE。代码集在 evidence.ts 明示、数据字典登记。
0058|   - **R-15**：已记录拆股 finding eventDate 保留声明 exDate，首次观察交易日另记于证据文本。**R-22**：显式不映射用空字符串哨兵（mapping[field]===''→不读该列）。**R-24**：无效行不占唯一键，首个有效行胜出。**C-02**：扫描器仅在字段起始识别引号。**C-03**：解析层限制 |exponent|≤30 且字段长度 ≤64（超界 INVALID_NUMBER），decimalToString 超 ±30 调整指数改科学计数。**S-01**：公式防护判定前剥离全部 Unicode 空白/零宽/控制前缀。
0059|   - 门禁补强：R-18 oracle 按 symbol 独立重算（累计拆股/累计分配/窗口中位数统计量与 TS 对齐）；R-19 fixture 全报告断言（预期状态集合精确 + 错误 CONFIRMED 计数 0）；R-25 性能断言 manifest 行数 + 植入异常 finding 存在；R-26 隐私针集补 fetch/XHR/WebSocket/EventSource/cookie/Cache + 运行时 Cookie/Cache 检查 + 导出 HTML file:// 离线打开断言。
0060| - 修复后 Astra 复审（round 2）覆盖改动区 + 全 repro 转绿，P0/P1=0 方可进 T014。
0061| 
0062| ## 2026-12-13 T013 修复完成与合并
0063| 
0064| - 修复会话 6 commit：fix-1 `d32645b`（R-01/02/03/04/05/16、C-01）、fix-2 `58a0f48`（R-06/07/08/09/14）、fix-3 `57df057`（R-10/11/12/13/15/17/22/23/24、C-02/03、S-01）、fix-4 `d210da8`（R-20/21）、fix-5 `efa0dd9`（R-18/19/25/26 + repro 迁移）、`aecbd99`（FIX_REPORT）。30 条全修；repro 基线 30 failed/6 passed → 迁移后 38/38 全绿并迁入 tests/unit/repro-*.test.ts。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 224/224，e2e 16/16。逐 commit 合并（merge 51b3664…86a8356），树一致。
0065| - 修复期 notable 变更（终审须明示）：① papaparse 被自研 CSV 解析器替换并卸载依赖（其 bundle 含 XHR 死代码触发 R-26 针；自研解析器复刻语义且更快，package-lock 已更新，npm ci 正常）——依赖清单变化，T014 许可清单按新锁重算；② Findings 分页渲染 250 行/页（250k intraday 产生 2500 findings 时的渲染性能）；③ Vite modulepreload polyfill 关闭（消除 fetch 针误报面）。偏离裁定 6 项均在 FIX_REPORT §4 说明，协调员接受（R-22 哨兵 setup、C-03 更严拒绝、C-01 组合守卫、R-26 词边界针、papaparse 替换、分页渲染）。
0066| - 性能：250k intraday min 6873ms（attempts 7009/8939/6873，限 8000），50k min 1491ms；R-25 加强后断言 manifest 行数精确 + 植入拆股 finding 存在。
0067| - 下一步：Astra 复审 round 2（改动区 + 设计裁定实现核对 + 新代码面：自研 CSV 解析器、分页渲染、droppedRows 通道）；P0/P1=0 后进 T014。
0068| 
0069| ## 2026-12-13 T013 复审 round 2 与 fix-2 裁定
0070| 
0071| - R2 裁定（commit 0a7cac6，merge 28ea71c）：R1 三十条 24 FIXED / 6 PARTIAL（R-04、R-05、R-11、R-14、R-18、R-21）/ 0 NOT_FIXED；新发现 15 条全 CONFIRMED（N-01–N-15）。总评 NO-GO。残余集中在组合场景：droppedRows 传播不完整（同区间成员、归属错误、被删拆股行、未识别 action_type、被删价格行）、文件身份二次碰撞、R-14 码集边界（非数值整数）、R-09 反向（UNKNOWN 口径下分配 CONFIRMED 未降级）、oracle 未对齐新语义（实测崩溃）。
0072| - 协调员 fix-2 裁定：
0073|   - **droppedRows 传播统一化**：被删行按其可能影响的全部检查传播——intraday 被删行→对应 (symbol,sessionDate) session 检查 INDETERMINATE，归属不可提取时保守降级该 symbol 全部 session 检查（symbol 亦不可提取则全部）；价格被删行→窗口/区间覆盖其日期的拆股与分配检查降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），日期不可提取时该 symbol 全部相关检查降级；行动被删行：现金类→同区间联合检查全体成员 INDETERMINATE（N-01）；拆股类→区间内分配检查 INDETERMINATE（因子未知，N-13）；未识别 action_type→同 symbol+exDate 的分配与拆股检查均降级（N-14）。全现金行被删的合成组证据 rowRefs 引用被删行（N-03）。缺失金额使理论累计链断裂（undefined），不得按 0 继续（N-07）。
0074|   - **N-04**：priceBasis UNKNOWN 时分配 CONFIRMED→SUSPECTED（与 session 规则一致）。
0075|   - **N-05 文件身份**：RowRef.file 恒为 `${role}:${fileName}`（角色唯一故身份唯一）；manifest fileName 保留原名，映射按 role+fileName 组合；UI 证据区显示身份名。
0076|   - **N-06/R-14 码集**：解析失败类（INVALID_NUMBER 等不可解析）→INDETERMINATE；解析成功但数据矛盾类（负量、非正价、OHLC 关系、重复、现金≤0、拆股方向）→CONFIRMED。测试枚举 csv/validate 发出的全部 code 并断言逐一归类。
0077|   - **N-08**：接受 R-07 实现的额外分离条件（保守方向），裁定修订为：替代候选须与记录比例分离超容差。
0078|   - **N-09/R-18**：oracle 对齐锚点合并、INCLUDES 派生、缺失链断裂、同日多拆股；修 IndexError；parity 测试覆盖四项。
0079|   - **N-10/R-21**：demo 载入纳入 loadSeq 代次守卫。**N-11**：扫描与解析共用同一 tokenizer；未终止引号→行级 PARSE_UNTERMINATED_QUOTE 错误并丢该行（经 droppedRows 传播），不再整文件结构不一致。**N-12**：Findings 计数文案与实际渲染数一致。
0080| - fix-2 后 Astra round 3 定向复审（droppedRows 传播矩阵 + 新发现逐条），P0/P1=0 后进 T014。
0081| 
0082| ## 2026-12-13 T013 fix-2 完成与合并
0083| 
0084| - fix-2 五 commit：`60221a7`（droppedRows 传播统一化）、`be11c51`（N-04/05/06/08）、`a4a921b`（单一 tokenizer + oracle 对齐）、`a216e05`（loadSeq 共享 + 计数文案）、`1fe0e44`（FIX2_REPORT）。N-01–N-15 全修，repro-r2 基线 14 failed/2 passed → 16/16 全绿迁入 tests/unit。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 262/262，e2e 18/18。逐 commit 合并（merge e95d172…644f66b），树一致。
0085| - 偏离 5 项（FIX2_REPORT §5）协调员接受：未识别 action_type 拆股侧窗口覆盖超集、理论链断裂扩展至货币冲突/派生负值、tokenizer 错误字段保守归属、分配区间含端点、PARSE_STRUCTURE_MISMATCH 码移除（不可达）。AA-04–07 expected.json 的 jump 字段经 oracle 对齐后重生成为 null（旧 oracle 退化跳变，其余字段逐项一致，verify:fixtures 现算比对通过）。
0086| - 下一步：Astra round 3 定向复审（N-01–N-15 逐条裁定 + droppedRows 传播矩阵组合抽查 + tokenizer/oracle 新面）；P0/P1=0 → T013 关闭进 T014 冻结。
0087| 
0088| ## 2026-12-13 T013 round 3 与 fix-3 裁定
0089| 
0090| - R3 裁定（commit 354e5de，merge f95671f）：21 条中 16 FIXED / 5 PARTIAL（R-04、R-05、N-02、N-11、N-14）/ 0 NOT_FIXED；新发现 M-01–M-10 全 CONFIRMED（P0×4：M-01 多畸形字段仅首错标记不可靠、M-02 未终止引号吞并后续记录、M-03 被删日线未传播至 session、M-08 ragged 错位误归属；P1×2：M-04 actions 文件整体拒绝后假设仍断言记录不存在、M-07 rowCount 计数不一致；P2×3：M-05 过度降级、M-06 证据措辞、M-10 带符号整数分类；P3×1：M-09 累计链）。传播矩阵其余组合（窗口边缘、区间边缘、双向降级、跨 symbol 隔离）均正确。总评 NO-GO。
0091| - 协调员 fix-3 裁定（归属可靠性契约统一化）：
0092|   - **逐字段可靠性**：被删行的每个归属字段（symbol、日期、action_type）独立判定可靠性——该字段自身解析无误才可靠；多畸形字段全部标记（M-01）。ragged 行（字段数≠表头数）全部归属不可靠（M-08）。
0093|   - **未终止引号**：保持 CSV 语义（引号内容至 EOF），但被吞并的每个物理行各产生一条 dropped 记录（归属不可靠）+ PARSE_UNTERMINATED_QUOTE 错误，被吞数据经保守降级传播（M-02）。
0094|   - **被删日线传播**：被删价格行（含重复日线被删）→ 同 (symbol, sessionDate) 的 session 检查 INDETERMINATE（M-03）；累计理论链在区间内有被删价格行时断裂（M-09）。
0095|   - **文件级不可用**：actions 文件整体拒绝（0 行 + 文件级 ERROR）时，拆股假设证据改述为「无可用行动记录（actions 文件不可用）」，不得断言记录不存在（M-04）；同理 prices/intraday 文件级不可用时相关检查证据注明。
0096|   - **rowCount 标准**：manifest rowCount = tokenizer 产出的数据记录数（已解析 + 已丢弃，空行除外），全文件一致（M-07）。
0097|   - **归属作用域**：symbol 不可靠但日期可靠的被删行，只降级区间覆盖该日期的检查（跨 symbol），不全量降级（M-05）；证据措辞区分「确定落在区间内」与「可能落在区间内（归属不明）」（M-06）。
0098|   - **带符号整数**：整数解析接受可选正负号→bigint，负量→INVALID_VOLUME（确定性矛盾）、负拆股分子/分母→INVALID_SPLIT_RATIO；不可解析→INVALID_NUMBER（M-10）。
0099| - fix-3 后 Astra round 4 定向复审（归属可靠性矩阵 + M 条逐条）；P0/P1=0 → T014。审查轮次已 3 轮，修复收敛中（每轮残余面缩小且同根因），继续同一纪律不降标准。
0100| 
0101| ## 2026-12-13 T013 fix-3 完成与合并
0102| 
0103| - fix-3 四 commit：`0c9f0a3`（逐字段可靠性+吞并传播+作用域措辞）、`e282bb9`（被删日线→session、累计断链、文件级不可用证据）、`c22fb1d`（rowCount 标准+带符号整数+repro 迁移）、`acc65b7`（FIX3_REPORT）。M-01–M-10 全修，repro-r3 基线 12 failed/16 passed → 28/28 全绿迁入 tests/unit。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 301/301，e2e 18/18。逐 commit 合并（merge 4ebf826…562bea7），树一致。
0104| - 偏离 6 项（FIX3_REPORT §5）协调员接受：未终止记录首行引号前字段保持逐字段可靠性（被吞行全不可靠覆盖未知尾部）；M-09 断链在累计层实现；intraday 不可用不合成 session 检查；rowCount 吞并按物理行计；多 tokenizer 错误只发一条 issue（字段仍全标记）；日期作用域现金行措辞 may-fall。
0105| - 下一步：Astra round 4 定向复审（M-01–M-10 + 5 PARTIAL 逐条裁定、归属可靠性矩阵组合抽查、tokenizer 新面）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0106| 
0107| ## 2026-12-13 T013 round 4 与 fix-4 裁定
0108| 
0109| - R4 裁定（commit 3e1c58b，merge 45f310e）：15 条中 10 FIXED / 5 PARTIAL（M-08、R-04、R-05、N-02、N-11，同根 K-01）/ 0 NOT_FIXED；新发现 K-01–K-07 全 CONFIRMED（P0×1、P1×2、P2×3、P3×1）。收敛趋势：R1 P0×7 → R2 P0×9（含部分项）→ R3 P0×4 → R4 P0×1，残余收敛到单一根因。基线门禁全绿（301 unit、18 e2e）。
0110| - 协调员 fix-4 裁定：
0111|   - **K-01 对齐可证性收紧**：移除 csv.ts 对齐检查的无条件豁免。归属字段对齐可证条件：记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前（引号占末列时其前字段可证对齐）；cells < header 的早引号情形同样不可证（变体 F）。不满足→该字段及之后字段归属不可靠。F:80 与探针 Q10 的首行可靠性断言按新契约改写。
0112|   - **K-02/K-03 记录存在性五档证据**：可用记录存在 / 记录存在但被删（引用被删行）/ 文件整体不可用 / 可用文件中无记录 / 归属不明——拆股假设与合成分配组证据按档位措辞；action_type 不可靠时不得断言现金身份、不得呈现全零金额聚合为事实（金额标未知）。
0113|   - **K-04**：limitations 读取 unavailableFiles，整文件不可用与普通解析错误分开表述。**K-05**：确定覆盖与可能覆盖逐行分别措辞（falls / may-fall 按行可靠性）。**K-06**：action_type 值不在枚举内→reliableActionType=false（与日期日历校验同标准）。**K-07**：rowCount 契约对账——整文件限额拒绝时 rowCount = tokenizer 已遇数据记录数（限额+1 封顶计数并在 limitations 注明），字典与代码一致。
0114| - fix-4 后 Astra round 5 定向复审（K 条逐条 + 对齐可证性矩阵）；P0/P1=0 → T014。
0115| 
0116| ## 2026-12-13 T013 fix-4 完成与合并
0117| 
0118| - fix-4 四 commit：`5ecfd8f`（K-01 对齐可证性：tokenizer 输出 fieldCount+unterminatedFieldIndex、移除未终止豁免）、`5d538fb`（K-02/K-03 五档证据、K-05 逐行措辞、K-06 枚举可靠性）、`b58a876`（K-04 limitations、K-07 rowCount 契约、repro 迁移）、`0aca802`（FIX4_REPORT）。K-01–K-07 全修，repro-r4 基线 13 failed/27 passed → 40/40 全绿。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 357/357，e2e 18/18。逐 commit 合并（merge b907549…1a26bb4），树一致。
0119| - 偏离 5 项（FIX4_REPORT §5）协调员接受：Q11/Q13 同根因改写、五档①由有记录路径承载、K-07 已遇计数统一全部整文件拒绝路径、K-05 单一确定性集合保持原措辞、e2e 噪声未入提交。
0120| - 下一步：Astra round 5 定向复审（K-01–K-07 + 5 PARTIAL 逐条裁定、对齐可证性矩阵、五档证据抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0121| 
0122| ## 2026-12-13 T013 round 5 与 fix-5 裁定
0123| 
0124| - R5 裁定（commit 78c783a，merge d81b6e1）：12 条中 8 FIXED / 4 PARTIAL（K-02、K-03、K-05、K-07）/ 0 NOT_FIXED；K-01 对齐可证性完整成立（20 组矩阵全对）。新发现 L-01–L-05 全 CONFIRMED：P0=0、P1×3（L-01 窗口内异日被删拆股被误述为当日记录、L-02 归属不可靠现金行证明特定日期身份、L-03 跨文件同行号措辞不可辨）、P2×1（L-04 rowCount 静默封顶无披露）、P3×1（L-05 未提供可选文件仍用 absent 档）。残余已由错误结论收敛为证据证明精度（结论方向均保守）。总评 NO-GO（P1 未清零）。
0125| - 协调员 fix-5 裁定：
0126|   - **L-01 存在性集合与窗口集合分离**：「当日被删记录」档位要求被删拆股行 exDate == 事件日（归属可靠）；窗口内异日被删拆股单列措辞（「窗口内存在日期为 X 的被删拆股记录，与本跳变关系未知」），不得冒充当日记录。
0127|   - **L-02**：现金类型可靠但 symbol/日期归属不可靠的行，不得用于证明特定日期的现金身份；合成组对该日期金额标未知、措辞入 unknown 档。
0128|   - **L-03**：覆盖措辞逐行携带文件身份（`role:fileName:row`），跨文件同行号可辨。
0129|   - **L-04**：rowCount 封顶时 limitations 明示（「rowCount capped at limit+1; true record count may exceed」类表述，含表头拒绝叠加超限情形）。
0130|   - **L-05**：可选文件未提供单列档位（not provided），与「文件可用但无记录」区分措辞。
0131| - fix-5 后 Astra round 6 定向复审（L 条逐条 + 证据证明精度抽查）；P0/P1=0 → T014。
0132| 
0133| ## 2026-12-13 T013 fix-5 完成与合并
0134| 
0135| - fix-5 两 commit：`25aedb0`（L-01 存在性/窗口分离、L-02 现金身份三分类、L-03 逐行文件身份、L-05 not-provided 档）、`edbb020`（L-04 rowCount 封顶披露 + repro 迁移 + FIX5_REPORT）。L-01–L-05 全修，repro-r5 基线 9 failed/14 passed → 23/23 全绿。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 394/394，e2e 18/18。逐 commit 合并（merge ef6a911、91ce8c4），树一致。
0136| - 偏离 6 项（FIX5_REPORT §5）协调员接受：L-04 非限额拒绝不封顶报全量（封顶仅 TOO_MANY_ROWS 并披露）；L-01 异日行不强制 unknown；L-02 联合区间他日 certain 行按 possible；L-05 intraday/分配侧由 limitations 承载；e2e 噪声未入提交；负载超时噪声已干净重跑。断言改写 5 处（L-04 期望 10005→10004 为表头计数算术纠正，缺陷强度不变）。
0137| - 下一步：Astra round 6 定向复审（L-01–L-05 + 4 PARTIAL 逐条裁定、证据证明精度抽查、存在性五档+not-provided 六档措辞核对）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0138| 
0139| ## 2026-12-13 T013 round 6 复审 NO-GO 与 fix-6 裁定
0140| 
0141| - R6（commit b2f686e，gpt-6.3-astra，单次调用 exit 0）：9 条裁定 FIXED 7 / PARTIAL 2（K-02→J-04、K-03→J-01/J-02/J-03/J-05）/ NOT_FIXED 0；新发现 J-01–J-05 全部 CONFIRMED：**P0=0、P1×4、P2×1**。NO-GO。基线门禁全绿（394 unit、18 e2e，perf 853/3421ms 一次通过）。FIX5 §4 改写无弱化；§5 偏离②③的残余即 J-04/J-01。
0142| - J-01：联合区间他日 certain 现金行被误述为归属未知，与同 finding 的 DROPPED_ACTION certain 分组矛盾。J-02：DIST.INTERVAL_JOINT 把未知金额呈现为 D=0、multiplier=1 且不引用被删行，与 amounts unknown 矛盾。J-03：FIELD_SEMANTICS_CONTRADICTION 错归组别；现金被删时以 0−3 虚构语义矛盾。J-04：拆股 unknown 档纳入可靠异日行（symbol/类型不可靠），断言当日存在性不可判定且不披露已知日期。J-05：混合类型引用整体句式描述未知类型，未按行限定。
0143| - **协调员裁定（fix-6 通则）：证据项与主计算同等受约束**——任何证据项（公式值、身份断言、组别归属、存在性措辞）都必须继承主检查的约束（归属确定性、日期范围、未知传播）；同 finding 内多条证据不得互相矛盾。细则：J-02 INTERVAL_JOINT 在金额未知时不得呈现数值 D/乘子（改未知措辞并引用被删行，或仅在全部金额已知时呈现数值）；J-03 语义矛盾按组别正确归属、金额被删时不得以 0 代入虚构矛盾；J-01 现金三分再分「他日 certain」子集（certain 归属到联合区间他日：措辞承认其归属已证实、只声明不属于本组日期，不得称归属未知）；J-05 混合类型引用逐行限定；J-04 拆股 unknown 档：可靠日期且异日的行不进当日候选（日期可靠即可排除当日存在性，与 fix-5 L-01 异日逻辑一致——日期可靠性独立于 symbol/类型可靠性），unknown 措辞披露已知的日期信息；missingEvidence 区分可用性与存在性。附带：csv.ts 计数注释表述修正（R6 观察）。
0144| - fix-6 后 Astra round 7 复审（J 条逐条 + 同族抽查：证据一致性矩阵——同 finding 内证据互斥扫描）；P0/P1=0 → T014。
0145| 
0146| ## 2026-12-13 T013 fix-6 完成与合并
0147| 
0148| - fix-6 两 commit：`f3c272f`（J-02/J-03 逐组金额完整性约束、语义矛盾仅在完整且推导为负的组别生成、csv 计数注释、RETURN_OF_CAPITAL/hypothesis usable-only 同族限定）、`31d86e2`（J-01/J-05 现金六分逐子集措辞、J-04 unknown 档按可靠日期分流 + OFF_DATE_UNKNOWN_ATTRIBUTION 证据项、repro 迁移 + FIX6_REPORT）。repro-r6 基线 12 failed/15 passed → 27/27 全绿；**断言改写为零**（394 既有 + 27 repro 原样通过）。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 429/429（42 files），e2e 18/18。逐 commit 合并（merge 46dc0ff、06b9ba8），树一致。
0149| - 偏离 4 项（FIX6_REPORT §5）协调员接受：J-04 档位按 symbol 可靠性二分；fix6-2 内三处混合情形措辞小修；J-03 theoryBroken→provenNegativeDates 逐输入等价；e2e 噪声未入提交。规格原文与 AA fixture 期望未动。
0150| - 下一步：Astra round 7 定向复审（J-01–J-05 + K-02/K-03 逐条裁定、同 finding 内证据互斥扫描、证据六档措辞终核、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0151| 
0152| ## 2026-12-13 T013 round 7 复审 NO-GO 与 fix-7 裁定
0153| 
0154| - R7（commit bc609b4，gpt-6.3-astra，单次调用 exit 0）：7 条裁定 FIXED 4（J-01/J-02/J-03/J-05）/ PARTIAL 3（J-04→H-04、K-02→H-04/H-05、K-03→H-01/H-02/H-03/H-06）；新发现 H-01–H-08 全部 CONFIRMED：**P0=0、P1×6、P2×1、P3×1**。NO-GO。基线门禁全绿（429 unit；e2e 首跑 perf 负载尖峰 8204ms 超限、空闲重跑通过并披露）。FIX6 断言改写为零经协调员 git 核实属实。
0155| - H-01 币种冲突仍跨币种相减证明负值矛盾并输出数值乘数，与同 finding「币种阻止比较」互斥；H-02 已被否定的 INCLUDES 理论在 INTERVAL_JOINT 中以 D=0/multiplier=1 有效事件呈现；H-03 完整组被描述为可能不完整（usable-only 限定以区间级删行触发，含拆股删行变体）；H-04 异日 unknown 变体 observed 断言存在性不可判定、hypothesis `only` 范围过宽；H-05 被删行动行被误述为中位数样本不完整；H-06 可靠 ROC 删行抹去现金/资本利得可证事实（虚构总额未知 + 抑制可证矛盾）；H-07 certain 分支可能现金句缺行身份；H-08 他日多记录单数句式。
0156| - **协调员裁定（fix-7 通则）：公式可证性与影响范围按最小作用域**——① 公式层：币种冲突阻止一切跨币种算术（负值矛盾与乘数不得呈现数值）；被否定理论不得以有效事件呈现（INCLUDES 被 FIELD_SEMANTICS_CONTRADICTION 否定时，INTERVAL_JOINT 不得含其 D=0 事件）；ROC 删行只使其自身金额未知，不得抹去现金/资本利得的可证事实与可证矛盾（未知按分量传播，不整组未知）。② 范围层：usable-only/不完整限定按组别自身完整性触发（不以区间级删行波及完整组）；被删行动行只影响行动证据、不影响中位数样本完整性（样本完整性只由价格删行决定）；异日 unknown 变体 observed 不得断言存在性不可判定（日期已证实异日，存在性问题只剩 symbol 归属）、`only` 范围按实际集合限定。③ 逐行身份与单复数按集合实际成句（H-07/H-08）。
0157| - fix-7 后 Astra round 8 复审（H 条逐条 + 公式可证性矩阵 + 影响范围抽查）；P0/P1=0 → T014。严重度收敛轨迹：R1 P0×7 → R5–R7 P0=0，P1 残余均为证据措辞/范围精度类，结论保守性未破。
0158| 
0159| ## 2026-12-13 T013 fix-7 完成与合并
0160| 
0161| - fix-7 两 commit：`eca485c`（H-01/H-02/H-06 公式可证性：逐类别完整性、币种门禁、被否定理论联合证据）、`5184b0f`（H-03/H-04/H-05/H-07/H-08 范围收窄、异日存在性措辞、中位数样本范围、行身份与单复数、repro 迁移 + FIX7_REPORT）。repro-r7 基线 12 failed/4 passed → 16/16 全绿（逐字节迁移）；**断言改写为零**（429 既有原样通过）；新增 fix7-regressions 17 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 462/462（45 files），e2e 18/18。逐 commit 合并（merge 5782ab6、103bdb1），树一致。
0162| - 偏离 5 项（FIX7_REPORT §5）协调员接受：H-01 币种冲突时 interpretations 整体置空（强于仅门禁乘数）；H-04 异日变体断言事件日存在性已证伪（档位仍 unknown、结论上限不变）；H-03 同族 DROPPED_ACTION 改区间级断言；e2e 噪声未入提交；Codex 沙箱 oracle EPERM 为其环境问题（本机六命令全绿，无变通入仓）。规格原文与 AA fixture 期望未动，结论状态全程不变。
0163| - 下一步：Astra round 8 定向复审（H-01–H-08 + J-04/K-02/K-03 逐条裁定、公式可证性矩阵、影响范围抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0164| 
0165| ## 2026-12-13 T013 round 8 复审 NO-GO 与 fix-8 裁定
0166| 
0167| - R8（commit c515c9b，gpt-6.3-astra，单次调用 exit 0）：11 条裁定 FIXED 10（H-01–H-08、J-04、K-02）/ PARTIAL 1（K-03→G-03/G-04/G-05）；新发现 G-01–G-07 全部 CONFIRMED：**P0×1、P1×4、P2×1、P3×1**。NO-GO。基线门禁全绿（462 unit、18 e2e 首跑过）。FIX7 断言改写为零双重核实属实。P0 回升源于审查面扩展到未声明币种计价基础维度。
0168| - G-01（P0）：未声明币种金额被当作已证明同币种参与确定性公式——EUR 价格 + 空币种现金可得误 CONSISTENT 与误 CONFIRMED，并证明负值矛盾。**协调员已查冻结规格原文**：PROJECT_BOOK §7.1/§7.2 与 PLAN §4.1 仅载 currency 可选，无任何币种继承条款；数据字典亦无继承规则——G-01 P0 成立，无规格依据可假设继承。G-02：类别总额在币种门禁前跨币种相加（USD2+EUR3 呈现为 5）。G-03：核心层可用记录缺金额被零代入（Worker 路径不可达，核心 API 契约缺陷）。G-04：theoryBroken 只停乘数，interpretations 仍返回无有效性标记的确定 distributionAmount。G-05：类型不可靠删行未传播至拆股剥离公式（已知 2:1 + mistyped 并存时剥离乘数呈现确定 1.96）。G-06：FIX7_REPORT「现金=资本利得保留 D=0」口径错误（程序与测试正确，文档问题）。G-07：单数删行模板单复数混用。
0169| - **协调员裁定（fix-8 通则）：计价基础与公式分量完整性统一**——① 未声明币种 = 计价基础未证实：确定性跨字段算术（负值矛盾、乘数、类别合计）只在币种已声明且相同时成立；任一参与金额币种未声明或与价格币种不同 → 相关检查 INDETERMINATE（措辞点名未声明币种行身份），不得误 CONSISTENT/CONFIRMED；类别总额只在已证同币种组内相加，跨组不呈现合计。数据字典写入此契约（无继承假设）。② 公式分量完整性：核心层缺金额记录不得零代入（分量未知传播）；theoryBroken 时 interpretations 必须带有效性标记（被否定理论的 distributionAmount 不得作为确定值返回）。③ 类型不可靠删行传播至拆股剥离：可能为拆股的不可靠行使剥离因子未知（乘数不确定措辞）。④ G-06 更正 FIX7_REPORT 口径；G-07 模板单复数按集合实际。
0170| - fix-8 后 Astra round 9 复审（G 条逐条 + 计价基础矩阵 + 分量完整性抽查）；P0/P1=0 → T014。
0171| 
0172| ## 2026-12-13 T013 fix-8 完成与合并
0173| 
0174| - fix-8 两 commit：`27794e4`（G-01/G-02 统一计价基础四情形 + 拆股窗口币种门禁同族扩展 + 数据字典币种契约）、`c71886c`（G-03 缺金额 unknown 呈现、G-04 distributionAmount 按分量依赖门禁、G-05 类型不可靠行传播至剥离公式、G-06 FIX7_REPORT 口径更正、G-07 单复数、repro 迁移 + FIX8_REPORT）。repro-r8 基线 10 failed/8 passed → 18/18 全绿；新增 fix8 回归 33 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 513/513（48 files），e2e 18/18。逐 commit 合并（merge d06b0d3、e2d3d42），树一致。
0175| - 断言改写 1 处（repro-r4 单行场景 `fall`→`falls`，G-07 修复必然结果，强度不变）。偏离 5 项（FIX8_REPORT §5）协调员接受：全部未声明按共同基础假设可算（R8 §5.1 四情形 + AA fixture 口径，已写入数据字典；任一币种声明后未声明参与者即未证实）；拆股窗口币种门禁同族扩展（只收紧结论）；G-03 删行保留 usable-only 口径、缺金额改 unknown；session 侧模板单数混用未改（已记录供 R9 裁量）；e2e 噪声未入提交。规格原文与 AA fixture 期望未动。
0176| - 下一步：Astra round 9 定向复审（G-01–G-07 + K-03 逐条裁定、计价基础四情形矩阵、分量完整性抽查、session 模板残余裁量、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0177| 
0178| ## 2026-12-13 T013 round 9 复审 NO-GO 与 fix-9 裁定
0179| 
0180| - R9（commit 3837e8d）：**Codex gpt-6.3-astra 额度耗尽**（单次调用约 4 分钟、105,324 tokens 后 "Your workspace is out of credits" 终止，未产出最终答复；非 flag 拦截）。协调员抢救 Astra 探针（57 场景、聚焦测试 51 项全过、迁移逐字节一致）并以协调员复现 14 项（8 缺陷/6 对照）独立完成裁定。8 条裁定 FIXED 7（G-01–G-07）/ PARTIAL 1（K-03→F-01/F-02/F-03）；新发现 F-01–F-06 全部 CONFIRMED：**P0=0、P1×1、P2×2、P3×3**。NO-GO。基线门禁全绿（513 unit、18 e2e）。
0181| - F-01（唯一 P1）：合并拆股假设中间价格行未进入币种门禁——中间行未声明/USD 时仍 SUSPECTED + SPLIT_LIKE_JUMP_NO_RECORD，单日比值证据跨越未证实计价基础。F-02：ROC/unknown 币种未声明过度作废 TOTAL 金额（保守方向，与 G-04 依赖原则不一致）。F-03：零金额参与者币种不变性未建模（核心 API 可达）。F-04：全部未声明共同基础假设只在数据字典披露，报告 limitations/missingEvidence 无披露且称输入完整。F-05：session 侧模板单数混用残余。F-06：币种未证时假设 missingEvidence 预设「suspected split」措辞。
0182| - **协调员裁定（fix-9）：门禁行集完整性 + 披露自洽**——① F-01：币种门禁行集并入合并假设的中间价格行（凡参与比值/中位数计算的价格行全部进入门禁行集）；② F-02：TOTAL 金额按真实分量依赖门禁（ROC/unknown 未声明只影响依赖它们的解释，不作废 TOTAL）；③ F-04：全部未声明共同基础假设进入报告 limitations（动态披露：当且仅当本次审计实际依赖该假设时），missingEvidence 不得称输入完整；④ F-03 零金额参与者币种不变性建模；F-05 session 模板单复数；F-06 币种未证时 missingEvidence 措辞不预设结论。
0183| - fix-9 后 round 10 复审：Astra 额度恢复后以同提示词补跑完整复审作形式复核（R9 协调员建议）；额度未恢复时协调员独立复审 + 探针，结论标准不变（P0/P1=0 → T014）。收敛轨迹：R8 P0×1 → R9 P0=0/P1×1，残余为单一门禁覆盖面缺口 + 保守偏差/措辞类。
0184| 
0185| ## 2026-12-13 T013 fix-9 完成与合并
0186| 
0187| - fix-9 两 commit：`ea917e1`（F-01 合并窗口中间行进币种门禁行集 + Worker 冲突删行同族门禁、F-02 TOTAL 按真实分量依赖门禁、数据字典同步）、`40b9ae4`（F-04 全未声明假设动态披露、F-03 零金额币种不变性、F-05 单复数清扫、F-06 中性措辞、repro 迁移 + FIX9_REPORT）。repro-r9 基线 8 failed/6 passed → 14/14 全绿；新增 fix9 回归 27 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 554/554（50 files），e2e 18/18。逐 commit 合并（merge 67374a9、3daa1bb），树一致。
0188| - 断言改写 4 处（均为单复数修复必然结果，强度不变）。偏离 4 项（FIX9_REPORT §5）协调员接受：F-01 Worker 通道确定冲突删行并入门禁（施工员补做、Codex 首版如实报告 F-01b 仍红）；分配侧 `price row(s)` 字面标签保留（对照正则逐字锁定，单数混用缺陷本体已消除，供 R10 裁量）；F-04「实际依赖」按呈现/计算结果判定；e2e 噪声未入提交。Codex Sol 两组单次 exit 0，R9 Astra 额度耗尽未影响 Sol 路线。规格原文与 AA fixture 期望未动。
0189| - 下一步：round 10 复审（F-01–F-06 + K-03 逐条裁定、门禁行集完整性矩阵、披露自洽抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0190| 
0191| ## 2026-12-13 T013 round 10 复审 NO-GO 与 fix-10 裁定
0192| 
0193| - R10（commit 8ce305f）：**Astra 额度已恢复**，gpt-6.3-astra 单次调用 exit 0 完整产出（R9 补跑建议已实现）。7 条裁定 FIXED 5（F-01/F-02/F-03/F-05/F-06）/ PARTIAL 2（F-04→E-03、K-03）；新发现 E-01–E-07 全部 CONFIRMED：**P0=0、P1×2、P2×3、P3×2**。NO-GO。门禁行集完整性矩阵全部计算点通过——残余已从门禁覆盖面转为证据陈述作用域精度。基线全绿（554 unit、18 e2e 首跑全过）。FIX9 §5② `price row(s)` 复数标签裁量接受，不计缺陷。
0194| - E-01（P1）：记录拆股 ACTION_RECORD 称 03-11 为「价格数据中首个交易日」，未计入 03-10 被删观测（冲突与坏数值双变体）。E-02（P1）：联合区间 03-10 finding 的 missingEvidence 称语义声明完整，与同 finding 引用的 sibling unknown 类别自相矛盾（完整性兜底按单事件作用域判定）。E-03：INTERVAL_JOINT 逐事件 D/multiplier 依赖共同基础假设但未披露。E-04：已声明币种冲突仅列币种集合、不点名冲突行。E-05：两行未声明现金被求和呈现为「undeclared 2」已证小计。E-06：零 pre 中位数时中位数比值呈现无假设披露（核心 API）。E-07：合并 single-day 比值跨删行间隙仍称 single-day。
0195| - **协调员裁定（fix-10）：证据陈述作用域统一**——① E-01：「首个交易日」等全域陈述的作用域必须计入被删观测（删行存在时改述为可用数据中的首个观测日并点名被删行，或按被删观测日期修正陈述）；② E-02：完整性兜底句的作用域与 finding 实际引用范围一致（联合区间 finding 的完整性按区间全部事件判定，不按单事件）；③ E-03：假设披露判定覆盖 INTERVAL_JOINT 逐事件呈现（呈现即依赖）；④ E-04：币种冲突点名冲突行身份；⑤ E-05：未声明币种小计不得呈现为已证小计（分币种明细只对已声明币种成立，未声明行逐行呈现不求和为已证值）；⑥ E-06/E-07 措辞修正（中位数比值假设披露、single-day 跨间隙改述）。
0196| - fix-10 后 round 11 复审（E 条逐条 + 陈述作用域抽查）；P0/P1=0 → T014。
0197| 
0198| ## 2026-12-13 T013 fix-10 完成与合并
0199| 
0200| - fix-10 两 commit：`83eda4b`（E-01「首个交易日」陈述计入被删观测 definite/possible 两集、E-02 联合区间 missingEvidence 按联合作用域）、`fd075ef`（E-03 披露谓词纳入 INTERVAL_JOINT 逐事件呈现、E-04 冲突逐行点名、E-05 未声明行逐行列示、E-06 零 pre 中位数比值不可计算、E-07 single-day 间隙改述、repro 迁移 + FIX10_REPORT）。repro-r10 基线 9 failed/6 passed → 15/15 全绿；新增 fix10 回归 25 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 594/594（52 files），e2e 18/18。逐 commit 合并（merge cc9be49、ea1974b），树一致。
0201| - 断言改写 5 处（均为 E-04 点名必然结果，强度增强）。偏离 4 项（FIX10_REPORT §5）协调员接受，重点：E-06 前提口径——探针实测修复前比值=0 已定义、结论 SUSPECTED、披露实际已存在（与 R10 报告「结论 INDETERMINATE 正确」前提不符）；实现把零 pre 中位数比值定为不可计算（与零 post 中位数对称），repro 原断言零改写通过；**请 R11 复核此项结论变化（SUSPECTED→INDETERMINATE 是否正确保守方向）**。其余：E-07 同族扩展、施工员三处对齐小改、e2e 噪声隔离。规格原文与 AA fixture 期望未动。
0202| - 下一步：Astra round 11 定向复审（E-01–E-07 + F-04/K-03 逐条裁定、E-06 结论变化专项复核、陈述作用域抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0203| 
0204| ## 2026-12-13 T013 round 11 复审 NO-GO 与 fix-11 裁定
0205| 
0206| - R11（commit deb8b85，gpt-6.3-astra 单次 exit 0）：9 条裁定 FIXED 6（E-01/E-02/E-03/E-05/E-06/E-07）/ PARTIAL 3（E-04→D-04、F-04→D-03、K-03）；新发现 D-01–D-07 全部 CONFIRMED：**P0=0、P1×3、P2×2、P3×2**。NO-GO。基线全绿（594 unit、18 e2e 重跑过；首跑被 VM 重启中断已披露）。**E-06 专项裁定：结论变化 SUSPECTED→INDETERMINATE 正确**（零价格中位数不可用于因子推断，与零 post/零量中位数对称、方向保守）；FIX10 §5.1 对 R10 前提误差的记录准确。
0207| - D-01（P1）：零中位数 finding 内假设文本称「ratio is 0」与 missingEvidence「prevents computing」自相矛盾。D-02（P1）：合并假设把组合比值 4 定日到首腿日 03-11（当日实际移动比值 2）。D-07（P1，协调员发现）：幸存行恰在 ex-date 时仍称首个交易日「cannot be proven」，被同证据项自身数据证伪。D-03：仅有 pre 价格时 expected post 中位数呈现无假设披露。D-04：普通金额冲突原因误点名零金额 GBP 行。D-05：记录假设文本仍称跨间隙比值为 single-day。D-06：合并锚点混合间隙说明漏 possible 集。
0208| - **协调员裁定（fix-11）：同 finding 证据自洽终核**——① D-01：假设文本与 missingEvidence 对同一比值的可计算性陈述必须一致（比值不可计算时假设文本不得称 ratio is 0；同步改写 F10:304 断言）；② D-02：合并假设的组合比值定日按实际移动发生日（组合比值不得定日到单腿日；逐腿比值与组合比值分别定日）；③ D-07：幸存行在 ex-date 时首个交易日已证实，不得称 cannot be proven（陈述按证据项自身数据判定）；④ D-03 披露谓词覆盖 expected post 中位数呈现；D-04 冲突点名排除零金额行（零金额不参与冲突）；D-05 记录假设文本间隙改述；D-06 混合间隙说明覆盖 definite+possible 两集。
0209| - fix-11 后 round 12 复审（D 条逐条 + 同 finding 自洽抽查）；P0/P1=0 → T014。
0210| 
0211| ## 2026-12-13 T013 fix-11 完成与合并
0212| 
0213| - fix-11 两 commit：`9d5fb74`（D-01 零中位数自洽、D-02 合并逐腿定日、D-07 空区间守卫）、`f50c078`（D-03 预期中位数披露、D-04 冲突点名排除零行、D-05 surviving-row 改述、D-06 混合间隙双集齐述、repro 迁移 + FIX11_REPORT）。repro-r11 基线 7 failed/12 passed → 19/19 全绿，Astra 配置 27/27；新增 fix11 回归 10 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 635/635（55 files），e2e 18/18。逐 commit 合并（merge 3092ffb、612e894），树一致。
0214| - 断言改写仅 1 处（F10:304 零中位数期望句改 cannot-be-judged 形 + 新增断言，强度增强）。偏离 5 项（FIX11_REPORT §5）协调员接受，重点：D-01 采用 R11 §6.1 第一方案（算术比值 0 保留呈现但明示 cannot be judged as a split factor，未采用 withheld 数值形）——**请 R12 裁量此口径**；Astra 迁移一行类型修正；D-06 单锚点新增 SINGLE_DAY_RATIO 证据；e2e perf 负载噪声重跑过。结论状态全程未变，AA 期望与规格原文未动。
0215| - 下一步：Astra round 12 定向复审（D-01–D-07 + E-04/F-04/K-03 逐条裁定、D-01 口径裁量、同 finding 自洽抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0216| 
0217| ## 2026-12-13 T013 round 12 复审 NO-GO 与 fix-12 裁定
0218| 
0219| - R12（commit 3238100，gpt-6.3-astra 单次 exit 0）：10 条裁定 FIXED 8（D-01/D-02/D-03/D-04/D-06/D-07/E-04/F-04）/ PARTIAL 2（D-05→C-03、K-03）；新发现 C-01–C-04 全部 CONFIRMED：**P0=0、P1×1、P2×1、P3×2**。NO-GO。基线全绿（635 unit、18 e2e 首跑过）。**D-01 口径裁量：接受 fix-11 口径**（算术比值 0 保留呈现但明示 cannot be judged，三者自洽，不需要 withheld）。收敛轨迹 R11 P1×3 → R12 P1×1；结论保守性未破（错误 CONFIRMED 仍为 0）。
0220| - C-01（P1）：单锚点假设把窗口中位数比值定日为当日实际移动（前收盘 106→25 实际 4.24，文本称 ratio of 4 on 该日），被输入与同 finding 新增锚点证据证伪；无间隙变体同样受影响（作用域为单锚点整体）。C-02：合并逐腿文本把未经逐腿评分的腿一律称 split-like（0.909 普通移动腿），定性超出算法证明范围（fix-11 逐腿措辞引入）。C-03：记录比值标签区间错位（删行在 ex-date 之前、锚点测量跨删行时仍称 single-day）。C-04（协调员发现）：零 pre 中位数无锚点时 check 文本无限定呈现「expected post-split median close 0」，未贯彻 D-01 明示标准。
0221| - **协调员裁定（fix-12）：假设文本三类量严格区分**——① 窗口统计量（中位数比值）、锚点观测（单日实际比值）、区间量（首日区间/组合比值）三类不得混同：窗口比值措辞标明窗口统计属性与窗口范围，不得定日为当日实际移动；当日实际移动只由锚点观测陈述。② 逐腿定性只对经逐腿评分的腿成立（未评分腿改中性措辞）。③ single-day 标签按测量区间判定（跨删行即非 single-day，不论删行在 ex-date 前后）。④ D-01 明示标准贯彻到全部中位数呈现点（含无锚点 check 文本）。
0222| - fix-12 后 round 13 复审（C 条逐条 + 三类量区分抽查）；P0/P1=0 → T014。
0223| 
0224| ## 2026-12-13 T013 fix-12 完成与合并
0225| 
0226| - fix-12 两 commit：`7f0e6a9`（C-01 单锚点定日改用锚点比值、窗口比值另述并标窗口起止、C-02 逐腿评分 legIsSplitLike 决定 split-like 定性）、`5cfda18`（C-03 记录标签按锚点测量区间判定、C-04 零 pre 中位数 expectedPostClose withheld + 明示句、repro 迁移 + FIX12_REPORT）。repro-r12 基线协调员 5 failed/21 passed、Astra 3/12 → 26/26、15/15 全绿；新增 fix12 回归 8 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 684/684（58 files），e2e 18/18。逐 commit 合并（merge 387cd85、53d10cd），树一致。
0227| - 断言改写 2 处（均为 C-04 withheld 契约必然结果，强度不变）。偏离 5 项（FIX12_REPORT §5）协调员接受，重点：逐腿评分判据未叠加 8% 容差（2.5 腿相对残差 16.7%，叠加则须改写 P5/fix11 钉死断言；现判据下 2.5/4.4 split-like、0.909/1.2 中性）——**请 R13 裁量此判据**；窗口范围括注位置对齐小改；C-04 withheld+明示双措；C-03 测量区间端点约定。结论状态全程未改，AA 期望与规格原文未动。
0228| - 下一步：Astra round 13 定向复审（C-01–C-04 + D-05/K-03 逐条裁定、逐腿判据裁量、三类量区分抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0229| 
0230| ## 2026-12-13 T013 round 13 复审 GO 与 fix-13 清理裁定
0231| 
0232| - R13（commit aa4835b，gpt-6.3-astra 单次 exit 0）：6 条裁定 FIXED 4（C-01/C-03/C-04/D-05）/ PARTIAL 2（C-02、K-03，残余同为 B-01）；新发现 B-01–B-03 全部 CONFIRMED：**P0=0、P1=0、P2×1、P3×2 → 总评 GO，可进入 T014 发布冻结**。基线全绿（684 unit、18 e2e 首跑过）。收敛轨迹：R1 P0×7/P1×12 → R13 P0/P1=0，13 轮审查、12 轮修复，测试 180→684。
0233| - 逐腿判据裁量：legIsSplitLike 判据不足（只证明离候选比离无跳变更近，未叠加产品统一 8% 容差；1.42 腿残差 29% 即判 split-like，同一比值作窗口比值却通不过门禁）。B-01（P2）：容差外腿（1.5/2.17/2.5/7.07/0.65，残差 8.5%–41%）被分类定性 split-like；数值无误、结论保守。B-02（P3）：记录/check 两路径窗口比值未带窗口范围。B-03（P3）：合并证据通用句「adjacent split-like jumps」对中性腿仍统称 split-like。
0234| - **协调员裁定：T013 GO 成立；冻结前做 fix-13 小修清理**（B-01 逐腿判据叠加配置容差——容差内 split-like、容差外中性，改写 P5 钉死断言 2.5 腿并注明理由；B-02 记录/check 路径补窗口范围括注；B-03 合并证据句按逐腿定性分组），复现集转绿迁入 tests/unit，协调员定向复核 + Astra 短复核（B 条逐条）后进 T014。P2/P3 清零后冻结，R1 简报可述独立审查残余为零。
0235| 
0236| ## 2026-12-13 T013 fix-13 清理完成与合并
0237| 
0238| - fix-13 单 commit `7b869cb`：B-01 legIsSplitLike 叠加 priceTolerancePct（默认 8%）容差 + log 距离附加条件（1.42 腿残差 29% 判中性；20% 配置下 2.5 腿恢复 split-like，证明判据跟随配置）；B-02 记录/check 两路径补窗口范围括注；B-03 合并句按 cluster 逐腿资格分流。repro-r13 协调员 7 failed/8 passed → 15/15，Astra 13 failed/20 passed → 33/33；新增 fix13 回归 5 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 737/737（61 files），e2e 18/18。合并（merge 33b51a7），树一致。
0239| - 断言改写 4 处（P5 2.5 腿 + 同形 3 处，均注明理由并新增否定断言，强度不降）。偏离 3 项（FIX13_REPORT §5）协调员接受：容差字段为 priceTolerancePct（简报笔误）；B-03 cluster 级分流；e2e 噪声未入提交。结论状态全程未改，规格原文未动。
0240| - 下一步：Astra 短复核（B-01–B-03 + C-02/K-03 逐条裁定）；P0–P3 全零 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0241| 
0242| ## 2026-12-13 T013 round 14 短复核 GO 与 A-01 清理裁定
0243| 
0244| - R14（commit 49f85fd，gpt-6.3-astra 单次 exit 0）：5 条裁定全 FIXED（B-01/B-02/B-03/C-02/K-03）；新发现仅 A-01（P3，CONFIRMED）：合并证据句「adjacent split-like jumps」——聚类规则允许锚点相隔至多 5 行（中间平坦行），「adjacent」可被读作连续交易观测；日期/数值/结论均正确。**总评 GO（P0/P1/P2=0）**。基线全绿（737 unit、18 e2e 首跑过、确定性序列化双跑一致、错误 CONFIRMED 为 0）。收敛轨迹：R11 P1×3 → R12 P1×1 → R13 P2×1 → R14 P2=0。
0245| - **协调员裁定：T013 关闭（GO）；A-01 冻结期一句话清理**（去 adjacent 或按行距分流；repro-r14 R11 转绿迁入回归），随后 T014 冻结。清理后独立审查残余为零，R1 简报如实述之。
0246| - T013 全程：13 轮审查（R1 P0×7/P1×12 → R14 P0–P2=0）、13 轮修复、测试 180→737 unit + 18 e2e；审查面从结论正确性（R1–R4）→ 证据证明精度（R5–R8）→ 门禁覆盖面（R9–R10）→ 陈述作用域（R11–R14）逐层收敛；结论保守性（UNKNOWN 不得 CONSISTENT、无记录拆股不得 CONFIRMED、错误 CONFIRMED=0）全程未破。
0247| 
0248| ## 2026-12-13 T014 发布冻结
0249| 
0250| - A-01 在源码提交 `3bbd34e` 按锚点行距分流措辞，仅相邻观测使用 adjacent。repro-r14 原样迁入单元回归集，协调员记录 749 个单元测试及 18 个 E2E 通过，见 `evidence/test_logs/T014-A01-gates.txt`。
0251| - 按 Plan §9 组织 `release/P048-actionaudit/` 的 01–07 目录，原样复制四份规格与测试证据，并生成逐任务记录、依赖许可清单和可重建的逐文件审阅包。
0252| - `npm run package:release` 按路径字节序打包，固定 ZIP 时间、权限及压缩设置，内存双跑校验逐字节一致。ZIP 的 SHA-256、字节数、文件数及冻结提交记录于 ZIP 外的 `06_release/FREEZE.md`（打包确定性双跑一致由 `verify:release` 断言）。
0253| - `npm run verify:release` 对双重重建、ZIP 与清单、文件列表、审阅覆盖与文本重建、规格哈希、依赖许可、交付文件及排除项逐项判定，任何失败均返回非零。验证支持仓库及无外层 ZIP 和清单的干净解压副本。
````

## 00_control/DAY1_GATE.md
SHA-256: 6bc1adad23b992a751c3087c4aff48a8fec8319e2517fd1207aff3c47d210286
Bytes: 4437
Lines: 38

````text
0001| # P048 ActionAudit — Day-1 硬门结论
0002| 
0003| 日期：2026-12-13（UTC）　结论：**GO**（施工前提成立）
0004| 
0005| ## 1. 规格一致性核验
0006| 
0007| | 检查项 | 结果 |
0008| |---|---|
0009| | PROJECT_BOOK.md 本地 | 41,000 B，SHA-256 `ad95b0eca9d397f796a3364738970be3f8a38bd5a1e483b557ed21a14c575dc6`，与简报一致 |
0010| | IMPLEMENTATION_PLAN.md 本地 | 31,779 B，SHA-256 `4bb5365282c3e955edd949ec85d09d23f41bccd6bd7ac219559da151df3c17b1`，与简报一致 |
0011| | Drive 01_specification | PROJECT_BOOK.md（MD5 `5f227db4…`）+ .docx（`76f02c2d…`）原有且与本地一致；IMPLEMENTATION_PLAN 两份原缺失，已按计划 §0.10 补传并回读核对：.md id `1IhjaMhicbiTQ92ZkzuW1ITPVQjjyo63Q` MD5 `bbd2ab9b…`，.docx id `1RwbN_HK47xpbN7PLK172Or9X6vi-Yd0v` MD5 `1251e9a4…`，均与本地一致 |
0012| | DOCX 标题完整性 | PROJECT_BOOK.docx 45 个标题样式段（MD 46 个 `#` 标题，差 1 为文档题名行）；IMPLEMENTATION_PLAN.docx 38 个（MD 39 个，差 1 同理）。章节对应完整 |
0013| | Drive 文件夹结构 | `1nYuayR7ZLuS1Ao6gkmwEap7H-KbhS70l` 下 00_control…07_references 八个子夹齐备 |
0014| 
0015| ## 2. 六项能力硬门（Book §13 原文清单）
0016| 
0017| 硬门原文：若已有活跃开源工具**同时具备全部六项**——①完全离线本地 UI ②显式分配口径 ③拆股价格/成交量双证据 ④资本利得分配双口径 ⑤session-aware 聚合 ⑥逐行反证与原始哈希——则 NO-GO。
0018| 
0019| 2026-12-13 复核（GitHub 仓库页 live 读取）：
0020| 
0021| | 能力 | QuantSkills Auditor（0★, GPL-3.0） | Audit Historical Market Data（1★） | market-data-sanity-checker（5★, MIT, 695 commits, 活跃） | yfinance price_repair |
0022| |---|---|---|---|---|
0023| | ① 完全离线本地 UI | ✗ Python CLI 脚本，无 UI；含 PandaData API 接入模式 | ✗ Python 管道，需 Massive API key 下载数据 | △ 生成离线 HTML 报告，但产品是 CLI/SDK/CI 门禁，头牌用法是联网抓 Yahoo；无导入→口径声明→证据探索的本地工作台 | ✗ 库内修复功能，联网取数 |
0024| | ② 显式分配口径 | ✗ 只有 cash_dividend 单字段，无口径声明/UNKNOWN 纪律 | ✗ 无用户口径声明 | ✗ 配置只有规则阈值；表头自动映射（猜测语义，与 P048 哲学相反） | ✗ |
0025| | ③ 拆股价格/成交量双证据 | ✗ 输入无 volume 列 | △ 重建拆股调整 OHLCV 做 Massive QA，非假设+佐证框架 | ✓ SPLIT_NOT_ADJUSTED 用 volume_ratio 作支持证据（但以 critical/block 门禁结论呈现，非竞争假设） | △ 修复内部考量，非审计证据 |
0026| | ④ 资本利得分配双口径 | ✗ 无资本利得概念 | ✗ 只有 dividends | ✗ 公司行动 9 条规则全是普通分红类，无资本利得分类与双乘数对照 | △ 修复层处理重复计入，非双口径审计输出 |
0027| | ⑤ session-aware 聚合 | ✗ | ✗ 日线 only | ✗ 无 pre/regular/post 标签聚合对照 | △ 小时重建修复，非标签对照审计 |
0028| | ⑥ 逐行反证与原始哈希 | ✗ JSON 异常清单，无反证/行号/哈希 | ✗ 启发式分数+外部研究批次，无反证结构与输入哈希 | ✗ 有 evidence+references，但无反证/替代解释/缺失证据结构、无原始行号、无输入 SHA-256 清单；且输出 0–100 总分（Book §4.2 明禁） | ✗ |
0029| 
0030| **判定**：无任何活跃开源工具同时具备六项。最接近者 market-data-sanity-checker（立项后新出现，2026-08-04 建仓）全中 1 项（③）、部分 1 项（①）。硬门通过，GO 成立。
0031| 
0032| ## 3. 差异化定位（施工中必须守住）
0033| 
0034| P048 是**交互式证据工作台**：用户显式声明价格/成交量/Adj Close/Dividends 四种口径，未知即 INDETERMINATE；每条 finding 带支持证据、反证、替代解释、缺失证据与原始行号；资本利得双口径对照；session 标签聚合对照；输入 SHA-256 清单；四态结论、无黑箱总分、不抓取数据、不修复。mdsc 是 CI 数据门禁（分数+block/flag/review+供应商抓取），QuantSkills 是同构 CLI 审计脚本，Audit Historical 是跨供应商对照管道，yfinance 是修复器。四者均不复制代码/规则/阈值；mdsc 记入近邻对照文档（docs 中 COMPETITION 性质说明），不宣称全球首创。
0035| 
0036| ## 4. 环境基线（T001 细化）
0037| 
0038| Node v24.22.1、npm 10.9.4、Python 3.12.3、git 2.43.0（Linux VM）。npm 缓存与 TMPDIR 指向持久盘 `~/workspace/tmp-cache/`。
````

## 00_control/GATE_MATRIX.md
SHA-256: ef2881e2570f7ce0ec9474d58f06be6c9b8749beba13f480edc260faafde6304
Bytes: 5536
Lines: 60

````text
0001| # P048 ActionAudit — 门禁矩阵（逐条锚定冻结规格）
0002| 
0003| 规格：PROJECT_BOOK.md 1.0.0（SHA-256 ad95b0ec…）/ IMPLEMENTATION_PLAN.md 1.0.0（4bb53652…）。门禁定义必须等于规格要求；verify 脚本对规格字面量 fail-closed 断言。
0004| 
0005| ## 功能需求门禁（Book §5）
0006| 
0007| | ID | 需求 | 锚点 | 验收方式 |
0008| |---|---|---|---|
0009| | FR-01 | 导入日线 CSV | Book §5, §7.1 | 单测：UTF-8 单层表头、多 symbol、列映射 |
0010| | FR-02 | 导入公司行动 CSV | Book §5, §7.1 | 单测：六种 action_type 全覆盖 |
0011| | FR-03 | 可选 intraday CSV | Book §5, §7.1 | 单测：session_date+offset timestamp+session 标签缺一即拒绝/降级 |
0012| | FR-04 | 输入完整性检查 | Book §5 | 单测：重复日期、非正价格、负量、OHLC 关系、无效比例、币种冲突 |
0013| | FR-05 | 拆股一致性检查 | Book §5, §6.2 | Oracle parity：价格/成交量因子互为倒数、多事件累计 |
0014| | FR-06 | 拆股误判防护 | Book §5, §6.2, §6.5 | AA-03 fixture：无 action record 最高 SUSPECTED；1000 扰动案例 0 误升级 |
0015| | FR-07 | 分配分类检查 | Book §5, §6.3 | AA-05/AA-06：四类分配区分、双计防护 |
0016| | FR-08 | Adj Close 因子检查 | Book §5, §6.3 | Oracle parity：F=AdjClose/Close、F_prev/F_ex vs 1−D/P_prev、双口径残差 |
0017| | FR-09 | 时段污染检查 | Book §5, §6.4 | AA-07/AA-08：regular-only vs all-session 对照、unknown 标签不验证 |
0018| | FR-10 | 证据与反证 | Book §5, §7.2 | Schema 断言：每条 finding 含 formulaId/观测/预期/行号/反证/替代/缺失 |
0019| | FR-11 | 原始证据保全 | Book §5, §7.4 | 输入 SHA-256 清单；raw_data_modified=false；导入前后哈希一致 |
0020| | FR-12 | 报告导出 | Book §5, §7.4 | report.json（actionaudit.report/v1）/report.html/findings.csv；HTML 转义、CSV 防注入 |
0021| | FR-13 | 合成演示 | Book §5, §10, §11 | ≥8 确定性 fixture（AA-01…AA-08）+ Load demo |
0022| | FR-14 | 完全离线 | Book §5, §11 | E2E 网络拦截：审计期间 0 外部请求；无 localStorage/IndexedDB/遥测 |
0023| 
0024| ## 量化门槛（Book §11）
0025| 
0026| | 指标 | 门槛 |
0027| |---|---|
0028| | 固定数学 oracle | 100% fixture 与独立 Python oracle 一致 |
0029| | Clean/unknown 负例 | 0 个误升级 CONFIRMED_INCONSISTENCY |
0030| | 未声明拆股记录 | 0 个仅凭价格比例确认拆股 |
0031| | 未知分配语义 | 100% INDETERMINATE 或明确条件性结果 |
0032| | Session 标签缺失 | 不给出 regular-session 已验证结论 |
0033| | 输入追溯 | 100% findings 映射到原始文件哈希+行号 |
0034| | 确定性 | 同输入/配置 findings 字节级一致 |
0035| | 性能 | 50,000 日线行 ≤5s；250,000 intraday 行 ≤8s（目标机实测，Worker 内） |
0036| | 隐私 | 0 外部请求、0 遥测、0 持久化源数据 |
0037| | 原始数据 | 0 次修改 |
0038| 
0039| ## 任务门禁（Plan §5 任务卡）
0040| 
0041| | 任务 | 产出（计划原文） | 验收（计划原文） |
0042| |---|---|---|
0043| | T001 | package.json、锁文件、基础配置、evidence/environment/T001.md | npm ci / typecheck / test / build 全 0；版本冻结 |
0044| | T002 | src/core/types.ts、src/worker/protocol.ts、docs/DATA_DICTIONARY.md | 类型检查；Schema 正反例；枚举与 Book §6–§8 一致 |
0045| | T003 | oracle/reference_math.py、tests/fixtures/AA-01..AA-08、tests/unit/oracle-parity.test.ts | ≥8 fixture；oracle 独立计算 split 因子/分配乘数/双口径 |
0046| | T004 | src/io/csv.ts、src/core/validate.ts、unit tests | 接受平面 UTF-8；拒绝重复日期/负量/非正价格/非法 OHLC/无效比例/超限；行号追溯 |
0047| | T005 | src/core/decimal.ts、src/core/split-audit.ts | 2:1/3:2/反向/多事件/已调整/UNKNOWN 与 oracle 一致；因子互为倒数 |
0048| | T006 | split-audit 候选/证据部分、tests/unit/split-hypothesis.test.ts | 无 record 2:1/4:1 最高 SUSPECTED；真实冲击不 CONFIRMED；量缺失降级 |
0049| | T007 | src/core/distribution-audit.ts + tests | F 与 1−D/P_prev 对照；双口径分别输出；未知语义降级；不双计出 CONSISTENT |
0050| | T008 | src/core/session-audit.ts、tests/unit/session-audit.test.ts | regular-only 与人工 oracle 一致；污染识别；unknown 不验证 |
0051| | T009 | src/core/evidence.ts、src/core/audit.ts、src/io/export.ts 报告数据部分 | 四态严格；finding 全字段；每文件 SHA-256；未知不转 CONSISTENT |
0052| | T010 | src/worker/audit.worker.ts、ImportWizard/ProfilePanel/Overview/Timeline/Findings | 导入→配置→运行→结果完整；可取消；旧 requestId 不覆盖；标记同步；截图 |
0053| | T011 | EvidenceInspector.tsx、ExportPanel.tsx、导出实现+测试 | 全 finding 可查四类证据；HTML 转义；CSV 防注入；导出含哈希与口径 |
0054| | T012 | tests/e2e/、tests/privacy/、evidence/test_logs/T012.md | npm ci/typecheck/test/build/test:e2e/verify:fixtures 全 0；网络 0 外部请求 |
0055| | T013 | 05_code_review/REVIEW_REPORT.md、修复 commit、回归日志 | P0/P1=0；P2 登记；修复后全量门禁重跑（审查用 Codex gpt-6.3-astra） |
0056| | T014 | source-release.zip、MANIFEST.sha256、SOURCE_FILE_LIST.txt、REVIEW_INDEX.md、REVIEW_PACK_01..N.md、evidence/release/ | npm ci/typecheck/test/build/test:e2e/verify:release 全 0；zip 两次构建字节一致；Drive 回读核对 |
0057| 
0058| ## 风险门禁（Plan §8）
0059| 
0060| P0：拆股因子方向错误（oracle 阻断）、UNKNOWN 被判 CONSISTENT（fail-closed 测试）、无 record 跳变被确认拆股（false-positive fixture）。P1：资本利得双计、session 标签缺失仍 PASS、输入被覆盖/上传、HTML/CSV 注入。
````

## 00_control/TASK_INDEX.md
SHA-256: af9ce12d91bdd7b0328cc8018263c8555d509fb884385d51bfb4ab2d279b94a6
Bytes: 3155
Lines: 22

````text
0001| # P048 ActionAudit — 任务索引
0002| 
0003| 规格：SPEC 1.0.0 FROZEN（Book ad95b0ec… / Plan 4bb53652…）。Day-1 硬门：GO（2026-12-13，见 DAY1_GATE.md）。
0004| 
0005| | 任务 | 内容 | 状态 | 证据 |
0006| |---|---|---|---|
0007| | T001 | 环境探测、仓库骨架与依赖锁 | DONE | commit 038ab7c；evidence/environment/T001.md；协调员重跑 npm ci/typecheck/test(2)/build 全 0 |
0008| | T002 | 标准类型、CSV Schema 与口径配置冻结 | DONE | commit 96f2baf + fix 0769b77（证据四数组非空）；test 20→21 |
0009| | T003 | 合成 Fixtures 与独立数学 Oracle | DONE | commit 146468f + fix 935b406（session 按时刻排序）；8 fixture parity 全过 |
0010| | T004 | CSV 解析、列映射和输入校验 | DONE | commit 7b696be + fix 96ec6d3（actions defaultSymbol/负量/ stray 字段）；最终 70 测试全过 |
0011| | T005 | 拆股因子数学内核 | DONE | commit 16b1fca；AA-01/02 oracle parity、3:2/反向/多事件、价格量因子互倒数；协调员逐 commit 重跑门禁全 0（92 测试） |
0012| | T006 | Split-like 假设、成交量佐证与反证 | DONE | commit a0613bd；无记录上限 SUSPECTED、1000 固定种子扰动 0 CONFIRMED；105 测试 |
0013| | T007 | 分配分类与 Adj Close 因子检查 | DONE | commit 89321ef + fix 4e5ca87（TOTAL_RETURN 期望恒为总分配计一次，字段语义只影响机制/code；纯容差匹配）；AA-04/05/06 四解释 parity；137 测试 |
0014| | T008 | Session-aware intraday 聚合 | DONE | commit 4cac027；双轨聚合 parity、污染 SUSPECTED、unknown 标签 INDETERMINATE、时刻稳定排序；133 测试（fix 后 137） |
0015| | T009 | 证据装配、状态机与 SHA-256 清单 | DONE | commit 252f2d6；runAudit 四态装配、拆股去重（AA-01 恰 1 条）、WebCrypto SHA-256、§7.4 snake_case 导出、确定性逐字节；协调员重跑门禁全 0（165 测试） |
0016| | T010 | Worker 与主界面可视化 | DONE | commit 0fff207；字节载荷协议、Worker 可取消+旧 requestId 丢弃、时间轴真实日期轴+标记同步；协调员重跑门禁全 0（170 测试）并亲自核对 5 张截图 |
0017| | T011 | Evidence Inspector 与导出 | DONE | commit c6da83a；四类证据面板、HTML 全转义离线自包含、CSV 公式注入防御、时间轴事件日刻度修复；协调员重跑门禁全 0（180 测试）并核对样例哈希与截图 |
0018| | T012 | 集成回归、E2E、离线与隐私门禁 | DONE | commit e614c8a；六命令全 0、E2E 八流程 13 passed、网络 0 外部请求、存储零写入、性能 50k min 1426ms/250k min 5503ms（min-of-3 全披露）；协调员复跑 e2e 13 passed |
0019| | T013 | 独立代码审查与修复（Codex gpt-6.3-astra） | DONE（R14 GO） | R14 P0/P1/P2=0、5 条全 FIXED；仅剩 P3 A-01（adjacent 措辞）冻结期一句话清理；随后 T014 |
0020| | T014 | 文档、打包、哈希与终审交接 | DONE | freeze release/P048-actionaudit (source-release.zip + MANIFEST + REVIEW_PACKs + verify:release); see BUILD_LOG T014 section |
0021| 
0022| 终审：R1 简报由协调员写，主聊串行发送（GPT-6.2 Extra High）。GitHub 上传待终审 PASS 后主聊处理（计划见 handoff/GITHUB_UPLOAD_PLAN.md，T014 后写）。
````

## 05_code_review/FIX10_PROGRESS.md
SHA-256: 5629af42d555d48c65744bffa142fba8b1b448f63df3edbb02057aeb7ae5a1ed
Bytes: 1767
Lines: 5

````text
0001| # P048 T013 fix-10 进度
0002| 
0003| - 基线（2026-12-13 08:45 GMT）：repro-r10 9 failed / 6 passed（与 R10 报告一致）。X-02 失败点在前提断言 `observedRatio toBeUndefined`：实测比值为 0（pre/post，pre 中位数 0 时分子为零、比值已定义），披露实际已存在、结论为 SUSPECTED_ANOMALY，与协调员期望（比值未定义、结论 INDETERMINATE）不一致。处理：零 pre 中位数时价格比值按不可计算处理（与零 post 中位数、零 pre 量中位数对称），披露标志改按中位数已计算呈现判定——满足 repro 原断言与协调员期望结论，理由记入 FIX10_REPORT。
0004| - fix10-1（E-01/E-02）：Codex gpt-6.2-sol 单次 exit 0（95,531 tokens，无额度失败、无 flag）。repro 9f/6p → 6f/9p（E-01a/E-01b/E-02 转绿，C1–C6 保持）。施工员亲自复跑：typecheck 0、unit 564/564（51 files，含 10 项 fix10 回归）、build 0、verify:fixtures 0、privacy 0、e2e 18/18（日志 evidence/test_logs/FIX10-1-gates.txt）。e2e 噪声（截图/T012 日志）已恢复父提交版本，不入提交。
0005| - fix10-2（E-03–E-07 + repro 迁移）：Codex gpt-6.2-sol 单次 exit 0（86,872 tokens，无额度失败、无 flag）。repro 迁移前 15/15 全绿，逐字节迁入 tests/unit（施工员 cmp 核对一致）。断言改写 5 处（E-04 冲突句，强度增强）。施工员复核后三处对齐小改（possible 间隙集口径与记录路径一致、SINGLE_DAY_RATIO 补间隙 rowRefs、合并假设间隙说明双分句），亲自复跑：typecheck 0、unit 594/594（52 files）、build 0、verify:fixtures 0、privacy 0、e2e 18/18（日志 evidence/test_logs/FIX10-2-gates.txt）。e2e 噪声已恢复父提交版本。FIX10_REPORT.md 已落盘。
````

## 05_code_review/FIX10_REPORT.md
SHA-256: e45c3c4ce986c12223b0bab6addaa8064f6a9764d06372b053cecb36a72f5cd7
Bytes: 11721
Lines: 97

````text
0001| # P048 ActionAudit — T013 fix-10 修复报告
0002| 
0003| ## 1. 摘要
0004| 
0005| - 修复对象：R10 报告（`05_code_review/REVIEW_REPORT_R10.md`）新发现 E-01–E-07（P1×2、P2×3、P3×2，全部 CONFIRMED）。
0006| - 协调员通则（BUILD_LOG 末节）：证据陈述作用域统一——任何全域/完整性陈述的作用域必须与 finding 实际引用范围一致，并计入被删观测；呈现依赖假设的计算即触发披露。
0007| - 两组提交（分支 `p048-fix10`，base `9f8370a`）：
0008|   - fix10-1 `83eda4b`：E-01、E-02。
0009|   - fix10-2（本报告所在提交）：E-03–E-07 + repro-r10 迁移。
0010| - repro-r10：基线 9 failed / 6 passed → fix10-1 后 6 failed / 9 passed → fix10-2 后 15/15 全绿，逐字节迁入 `tests/unit/repro-r10-coordinator.test.ts`（cmp 与迁移前一致，exit 0），`evidence/review/vitest.repro-r10.config.ts` 已删除。
0011| - 新增回归 `tests/unit/fix10-regressions.test.ts` 25 项（fix10-1 10 项 + fix10-2 15 项）。单元测试 554（50 files）→ 594（52 files）。AA fixture 期望与规格原文未动；结论保守性不变（错误 CONFIRMED 仍为 0，verify:fixtures 53 项全过）。
0012| 
0013| ## 2. 逐条修复说明
0014| 
0015| ### E-01（P1）记录拆股「首个交易日」陈述计入被删观测
0016| 
0017| - `src/core/split-audit.ts` 新增 `gapDroppedPriceRows(dropped, start, end, includeStart)`：对影响窗口的被删价格行按间隙 [exDate, 首个幸存行日期) 分 definite（certain + 日期可靠 + 落在间隙内）与 possible（日期可靠落在间隙但归属不确定，或日期不可靠、可能落在间隙）两集；日期可靠且在间隙外者排除。`droppedPriceGapText` 生成分集措辞（definite「falls/fall」、possible「may fall」，逐行 `role:fileName:row` 身份）。
0018| - `checkSplitWindow` 的 SPLIT.ACTION_RECORD：无间隙删行时原句逐字节保留；有删行时改述为「The first surviving usable price row on or after the ex-date is …」+ 间隙删行点名（日期 + 行身份）+「the first trading day in the supplied price data cannot be proven from the surviving rows」，间隙行 ref 并入证据 rowRefs。冲突与坏数值双变体同路覆盖（两者均为 certain 价格删行）。
0019| - 记录假设文本（`src/core/evidence.ts` splitRecordHypothesisText）：`buildRecordedHypothesis` 复用同一 affecting 集合算间隙集并经 `SplitHypothesis.gapDroppedPrices` 携带；有间隙删行时「first observed on trading day」改述为「first observed in the surviving price rows on trading day …」+ 间隙点名；无间隙删行时逐字节不变。
0020| 
0021| ### E-02（P1）联合区间完整性兜底按联合作用域判定
0022| 
0023| - `src/core/distribution-audit.ts`：每事件 unknown 行集（金额行 + 缺金额行）进入 clusterEvents（`unknownRows`）；`hasUnknownDistribution` 与 `clusterHasUnknown` 改由该行集派生（语义不变）。
0024| - missingEvidence：本事件 unknown 保留原句「The type of the unknown cash distribution is undeclared.」；每个 sibling ex-date 的 unknown 行另加一句点名 ex-date 与行身份（「An unknown cash distribution on ex-date … shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed.」）。完整性兜底句不变，因 missingEvidence 非空而不再触发。
0025| - sibling proven-negative 路径未动（R10 §4 裁定：输入完整但与声明矛盾时完整性句字面为真，INTERVAL_JOINT 已明示 negated）。
0026| 
0027| ### E-03（P2）假设披露判定覆盖 INTERVAL_JOINT 逐事件呈现
0028| 
0029| - `commonCurrencyBasisAssumed` 谓词新增条件：joint 且 prevClose 可用（非零）且任一事件呈现数值 D。呈现判定抽为 `presentsJointEventAmount(event)`（未被 provenNegative 否定 + cashCapGainComplete + subtractionComparable），与 perEvent 呈现分支共用同一函数，判定与呈现同集。UNKNOWN 语义下 D=3（跨类别相加）变体同覆盖。
0030| 
0031| ### E-04（P2）已声明币种冲突点名冲突行
0032| 
0033| - missingEvidence 冲突句改述为「Conflicting currencies prevent comparing amounts with prices: {行身份 (币种) 清单}.」，清单为 universe 参与行（金额行 + 端点价格行）中全部已声明币种行，`role:fileName:row (CUR)` 格式。
0034| - `ordinaryUncomputableReason` 冲突分支改述为「not computable (conflicting currencies: {普通金额分量行的已声明清单})」。
0035| - INTERVAL_JOINT 限制句保留原句逐字节，后加一句「The conflicting rows are ….」同清单点名（同族扩展，见 §5③）。
0036| 
0037| ### E-05（P2）未声明币种行不得求和呈现为已证小计
0038| 
0039| - `currencyBreakdown`：已声明币种组照常求和；未声明行逐行列示「undeclared {金额}」（行序），不再合并为单一小计。单行未声明呈现与改前逐字节一致（`undeclared 1`），既有单行呈现断言（如 repro-r9 的 `EUR 3 + USD 2 + undeclared 1`）不受影响。
0040| 
0041| ### E-06（P3）零 pre 中位数时中位数比值呈现带假设披露
0042| 
0043| - 零 pre 中位数时价格比值按不可计算处理：checkSide 不传分子，observedRatio/supported 保持未定义，结论经既有路径为 INDETERMINATE；新增 missingEvidence 句「A zero pre-split median close prevents computing the price ratio.」（与零 post 中位数句、零 pre 量中位数句对称）。expectedPostClose 仍按 pre 中位数计算呈现（为 0）。
0044| - 披露标志改按中位数呈现判定：`preMedianClose !== undefined && postMedianClose !== undefined && 窗口行全未声明`（中位数仅在币种基础已证时计算，已证条件蕴含）。记录假设文本呈现的「window-median close ratio is 0」由此带披露；冲突门禁时中位数未定义、标志仍为 false（fix9 回归保持）。
0045| 
0046| ### E-07（P3）合并 single-day 比值跨删行间隙改述
0047| 
0048| - `buildMergedHypothesis` 每锚点按 (前一幸存行日期, 锚点行日期) 间隙算 definite/possible 删行集（复用 E-01 helper，includeStart=false）：definite 时改述为「Close ratio into … from the previous surviving row dated …, spanning dropped price data dated …（行身份）」；仅 possible 时改述为 previous-surviving-row +「may fall in this gap」；无间隙删行时原句逐字节保留。间隙行 ref 并入证据 rowRefs。
0049| - 同族扩展：首锚点间隙有删行且事件日为幸存行日（坏数值变体）时，合并假设文本追加间隙说明（「…falls/may fall between the previous surviving row and {eventDate}, so the first day of the move cannot be proven.」）；冲突定日变体已有 observedNote 披露，不重复追加。
0050| 
0051| ## 3. repro 迁移
0052| 
0053| - 迁移前 repro 15/15 全绿（Codex 记录 + 施工员以迁入后全量单测复核：594 含 15 项迁移测试全过）。
0054| - `evidence/review/repro-r10-coordinator.test.ts` → `tests/unit/repro-r10-coordinator.test.ts`，施工员以 `git show HEAD:evidence/review/repro-r10-coordinator.test.ts` 与迁入文件 cmp 核对，逐字节一致（exit 0）；断言零改写。`evidence/review/vitest.repro-r10.config.ts` 已删除（同 fix-9 迁移口径）。
0055| 
0056| ## 4. 断言改写清单及理由
0057| 
0058| 共 5 处，均为 E-04 冲突句改述的必然结果；改写后仍逐字钉同一子句并新增行身份钉，强度不降（实为增强）：
0059| 
0060| | 位置 | 旧 → 新 |
0061| |---|---|
0062| | tests/unit/fix7-regressions.test.ts:69 | `ordinary not computable (conflicting currencies)` → `ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` |
0063| | tests/unit/fix7-regressions.test.ts:73 | `ordinary=not computable (conflicting currencies)` → 同上新串（全串断言内） |
0064| | tests/unit/fix8-regressions.test.ts:139 | `ordinary=not computable (conflicting currencies)` → 同上新串 |
0065| | tests/unit/fix8-regressions.test.ts:140 | `ordinary not computable (conflicting currencies)` → 同上新串 |
0066| | tests/unit/fix8-regressions.test.ts:173 | `Conflicting currencies (EUR, USD) prevent comparing amounts with prices.` → `Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), actions:actions.csv:3 (EUR), actions:actions.csv:4 (EUR), prices:prices.csv:2 (USD), prices:prices.csv:3 (USD).` |
0067| 
0068| ## 5. 与裁定的偏离与实现细化
0069| 
0070| 1. **E-06 前提与实现口径**：协调员 repro 的前提断言为 `check.price.observedRatio` 未定义、报告称结论 INDETERMINATE 正确；施工员探针实测修复前行为为比值 0 已定义（比值 = pre/post，pre 中位数 0 时分子为零）、结论 SUSPECTED_ANOMALY、且披露实际已存在（标志因比值已定义而为 true）。协调员的修复方向只写了标志改按中位数呈现判定，单改标志无法满足 repro 前提断言与期望结论。实现据此把零 pre 中位数比值定为不可计算（与零 post 中位数、零 pre 量中位数既有口径对称：零价格中位数不是可用比值观测），标志按中位数呈现判定；repro 原断言零改写通过，结论为协调员期望的 INDETERMINATE。此项超出报告字面修复方向，语义依据如上，请 R11 复核。
0071| 2. **E-07 假设文本同族扩展**：裁定只要求 single-day 比值证据改述；实现另在合并假设文本追加首锚点间隙说明（坏数值变体下「close moved … on {eventDate}」同样跨删行间隙陈述移动日）。与通则「陈述作用域统一」一致，冲突定日变体不重复追加。
0072| 3. **E-04 联合限制句点名**：修复方向点名 missingEvidence 与 ordinaryUncomputableReason；实现另在 INTERVAL_JOINT 限制句后加一句冲突行清单（原句逐字节保留，既有子串断言不受影响）。同族陈述同口径。
0073| 4. **possible 间隙集口径对齐**：Codex 首版在合并锚点间隙把 possible 集收窄为日期不可靠行；施工员复核后改回与记录路径一致（日期可靠落在间隙但 symbol 归属不确定的行同入 possible 集，措辞「unknown attribution … may fall」），并给 SINGLE_DAY_RATIO 证据补间隙行 rowRefs、合并假设文本间隙说明改用 definite+possible 双分句。改后全量门禁复跑全绿（见 §6）。
0074| 5. **e2e 噪声隔离**：两组门禁跑 e2e 时 Playwright 重生成的截图与 T012 日志不入提交（恢复为父提交版本），同 fix-4..9 口径。
0075| 6. **Codex 沙箱 EPERM**：Codex 两组沙箱内 Python oracle 子进程与 localhost 预览被拦、授权重跑通过；施工员本机亲自复跑全部命令（见 §6），结果一致。
0076| 
0077| ## 6. 最终门禁（施工员亲自复跑）
0078| 
0079| 日志：`evidence/test_logs/FIX10-1-gates.txt`、`evidence/test_logs/FIX10-2-gates.txt`。
0080| 
0081| | 命令 | fix10-1 | fix10-2 |
0082| |---|---|---|
0083| | repro-r10 | exit 1（6 failed / 9 passed，预期：E-03/E-03b/E-04/X-01/X-02/X-03 未修） | 迁移前 15/15（Codex 记录）；迁移后并入单测 |
0084| | npm run typecheck | exit 0 | exit 0 |
0085| | npm test | exit 0（564 passed，51 files） | exit 0（594 passed，52 files，含迁移 15 项） |
0086| | npm run build | exit 0 | exit 0 |
0087| | npm run verify:fixtures | exit 0 | exit 0 |
0088| | node scripts/verify-privacy.mjs | exit 0 | exit 0 |
0089| | npm run test:e2e | exit 0（18 passed） | exit 0（18 passed） |
0090| 
0091| ## 7. Codex 额度情况
0092| 
0093| - fix10-1：Codex gpt-6.2-sol（codex-0.177.3，显式 --model，提示词 stdin）单次 exit 0，95,531 tokens。
0094| - fix10-2：同路线单次 exit 0，86,872 tokens。
0095| - 两组均无额度失败、无 cybersecurity-risk flag 拦截；施工员亲自施工部分仅为 §5④ 的三处对齐小改（possible 集口径、rowRefs、双分句）与报告/提交。
0096| 
0097| 下一步：Astra round 11 定向复审（E 条逐条 + 陈述作用域抽查）；P0/P1=0 → T014。
````

## 05_code_review/FIX11_PROGRESS.md
SHA-256: 8a49eb8403d918a226a06aada861818ee63252ebc155f9af0a9e0d1450686e50
Bytes: 602
Lines: 6

````text
0001| # P048 T013 fix-11 进度
0002| 
0003| - 基线（fail-before）：repro-r11 → 7 failed / 12 passed（19 项），与 R11 报告一致。
0004| - fix11-1（D-01/D-02/D-07）：commit `9d5fb74`。repro 15/19（余 D-cand-4..7）；typecheck/test(594)/build/verify:fixtures exit 0；e2e 首跑 perf 负载噪声 16/18，fix11-2 重跑 18/18。
0005| - fix11-2（D-03/D-04/D-05/D-06 + repro 迁移 + fix11 回归 10 项）：repro 19/19、Astra 27/27、typecheck/build/verify:fixtures exit 0、unit 635/635、e2e 18/18。报告 `05_code_review/FIX11_REPORT.md`。
0006| - Codex：gpt-6.2-sol 两组单次 exit 0，无额度失败。
````

## 05_code_review/FIX11_REPORT.md
SHA-256: b4ce16615af85e865579281fe16e650dd2e833f1da663cee6d50c1a51a67c135
Bytes: 7317
Lines: 59

````text
0001| # P048 ActionAudit — T013 fix-11 修复报告
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 基线 | `280b90b`（分支 `p048-fix11`；R11 NO-GO：P0=0、P1×3、P2×2、P3×2，D-01–D-07） |
0008| | 修复 commit | fix11-1 `9d5fb74`（D-01/D-02/D-07）；fix11-2（D-03/D-04/D-05/D-06 + repro 迁移 + 本报告，SHA 见 git log） |
0009| | 施工方式 | 编码重活走 Codex `gpt-6.2-sol`（`codex-0.177.3`，显式 --model、stdin `-`、仅 --approve-for-me，提示词含授权防御性修复说明）；两组均单次 exit 0，**无额度失败**、无 cybersecurity-risk flag 拦截（fix11-1 73,435 tokens；fix11-2 42,648 tokens）。施工员逐组亲自读 diff 复核并复跑全部六命令 |
0010| | fail-before | `npx vitest run --config evidence/review/vitest.repro-r11.config.ts`：7 failed / 12 passed（19 项），与 R11 报告一致 |
0011| | 结论状态 | 全程未改任何结论/状态判定；AA fixture 期望未动；规格原文（`~/workspace/verify/p048/`）未动 |
0012| 
0013| ## 2. 逐条修复说明
0014| 
0015| ### fix11-1（`9d5fb74`）
0016| 
0017| - **D-01（P1）零中位数自洽**：`checkSplitWindow` 两句零中位数 missingEvidence 改为「A zero pre/post-split median close is not a usable price observation, so the price ratio cannot be judged.」；记录假设文本在算术比值为 0 时明示「but the pre-split median close is 0 and is not a usable price observation, so the window-median ratio cannot be judged as a split factor」——算术值与推断可用性分开表述（R11 §6.1 第一方案，Astra 探针 `zero pre evidence agrees` 期望此形）。零量中位数句未动（分母为零、比值真不可算且无假设文本呈现量比值，无矛盾）。
0018| - **D-02（P1）合并逐腿定日**：`SplitHypothesis` 新增 `legs: {date, ratio}[]`（记录路径单腿；合并路径逐锚点，首腿日沿用既有 eventDate——含冲突删行定日变体）。合并假设文本多腿时逐腿定日（「moved by a split-like ratio of 2 on 2026-03-11 and by a further split-like ratio of 2 on 2026-03-12, a combined window ratio of 4」），组合比值不再定日到单腿日；单锚点句逐字节不变（回归钉死）。
0019| - **D-07（P1）空区间守卫**：`gapDroppedPriceRows` 在 `end <= start` 时两集皆空。幸存行恰在 ex-date 时首个交易日已证实，ACTION_RECORD 恢复「The first trading day … is {exDate}」；possible 行仍由 DROPPED_ROWS 证据与 missingEvidence 点名（回归钉死 definite-on-ex-date 变体）。
0020| 
0021| ### fix11-2
0022| 
0023| - **D-03（P2）预期中位数披露**：`commonCurrencyBasisAssumed` 改为 pre 中位数已定义且（post 中位数已定义或 expectedPostClose 已呈现）且窗口全未声明。pre-only 的 UNADJUSTED 与 SPLIT_ADJUSTED 呈现均披露；post-only 无派生呈现不披露（回归钉死两变体）。
0024| - **D-04（P2）冲突点名排除零行**：`declaredCurrencyRows` 增加 `participatesInCurrencyBasis` 过滤；普通金额冲突原因与主冲突句同口径，零金额行不再被点名（universe 路径本已过滤、行为不变）。
0025| - **D-05（P3）记录假设间隙改述**：`gapDroppedPrices` 非空时括号标签改 `surviving-row ratio`，无间隙保持 `single-day ratio` 逐字节；与 D-01 零比值限定句同括号正确组合。
0026| - **D-06（P3）混合间隙双集齐述**：锚点解释 definite/possible 独立成句拼接（多锚点 definite-only/possible-only/无间隙三形逐字节保持 fix-10 钉死文本）；单锚点在间隙非空时新增 SINGLE_DAY_RATIO 证据（definite/possible/混合三形，rowRefs 含间隙行），无间隙不发（回归钉死）。
0027| 
0028| ## 3. repro 迁移与新增回归
0029| 
0030| - `tests/unit/repro-r11-coordinator.test.ts`：与 `evidence/review/repro-r11-coordinator.test.ts` **逐字节一致**（cmp 核实），19/19。
0031| - `tests/unit/repro-r11-astra.test.ts`：与 `evidence/review/r11.test.ts` 仅差一行类型修正（见 §5②），断言零改动；Astra 配置 27/27。
0032| - `tests/unit/fix11-regressions.test.ts`（施工员新增 10 项）：D-01 check-only 路径与零 post 对称、D-02 三腿定日与单锚点逐字节、D-07 definite-on-ex-date、D-03 SPLIT_ADJUSTED/post-only/已声明三变体、D-06 单锚点 definite 形与无间隙不发。
0033| 
0034| ## 4. 断言改写清单
0035| 
0036| 1. `tests/unit/fix10-regressions.test.ts:319`（R11 所指 F10:304）：零中位数 missingEvidence 期望句由「prevents computing the price ratio」改为新 cannot-be-judged 句（D-01 修复必然结果）；同处新增 pre 侧假设文本含「not a usable price observation」断言，强度增强。`window-median close ratio is 0` 断言保留（现带不可推断限定，见 §5①）。
0037| 2. 除上外既有断言零改写（594 项既有测试原样通过；fix11-1 后 594/594）。
0038| 
0039| ## 5. 偏离清单（请协调员/R12 裁量）
0040| 
0041| 1. **D-01 呈现口径**：采用 R11 §6.1 第一方案——算术比值 0 保留呈现但明示不可用于因子推断，missingEvidence 改 cannot-be-judged；未采用「一致 withheld 数值」方案。任务简报「不得称 ratio is 0」按「不得把比值呈现为可判定」执行：现文本称 ratio is 0 后紧跟「cannot be judged as a split factor」，与 missingEvidence 陈述一致，且与 Astra 探针期望（ratio is 0 + 无 prevents-computing）相符。若 R12 要求 withheld 形，改动面仅记录假设一处。
0042| 2. **Astra 迁移非逐字节**：`repro-r11-astra.test.ts:153` 两处 `endpoints[0]`/`[1]` 加非空断言 `!`（`noUncheckedIndexedAccess` 下原探针在 tests/unit 触发 TS2322；evidence/review 原件不在 typecheck 范围）。类型层修正，断言与行为零变化。
0043| 3. **D-06 单锚点证据新增**：R11 描述预设 SINGLE_DAY_RATIO 证据存在，但协调员 D-cand-7 为单锚点场景、修复前无此证据项（复现以 TypeError 失败）。实现按「间隙非空即发」补齐，与 E-07 改述同口径；单锚点无间隙仍不发，既有「不含 SINGLE_DAY_RATIO」断言（均为币种未证场景）不受影响。
0044| 4. **e2e perf 负载噪声**：fix11-1 首跑 loadavg ~11 下 perf 两项失败（250k min 25,638ms/限 8,000ms），50k 重跑过、250k 仍败；fix11-2 全量 e2e 重跑 18/18 全过（含两 perf）。fix11-1 diff 为纯措辞、与性能无关；两轮日志均保留（FIX11-1-gates.txt 含失败记录与说明）。
0045| 5. **Codex 沙箱 EPERM**：两组 Codex 沙箱内 Python oracle 子进程被拦、授权重跑全绿（同 fix-4..10 口径）；施工员本机六命令亲自复跑一致，无变通入仓。
0046| 
0047| ## 6. 门禁结果（施工员亲自复跑，日志 `evidence/test_logs/FIX11-1-gates.txt`、`FIX11-2-gates.txt`）
0048| 
0049| | 命令 | fix11-1 后 | fix11-2 后 |
0050| |---|---|---|
0051| | repro-r11（协调员） | 15 passed / 4 failed（D-cand-4..7 待 fix11-2，符合预期） | **19/19** |
0052| | r11 Astra 配置 | — | **27/27** |
0053| | `npm run typecheck` | exit 0 | exit 0 |
0054| | `npm test` | 52 files / 594 tests 全过 | 55 files / **635 tests** 全过（594 + 迁移 31 + fix11 回归 10） |
0055| | `npm run build` | exit 0 | exit 0 |
0056| | `npm run verify:fixtures` | exit 0 | exit 0 |
0057| | `npm run test:e2e` | 16/18（perf 负载噪声，见 §5④） | **18/18**（含 perf 两项） |
0058| 
0059| 下一步：Astra round 12 定向复审（D-01–D-07 逐条 + 同 finding 自洽抽查）；P0/P1=0 → T014。
````

## 05_code_review/FIX12_PROGRESS.md
SHA-256: 09f506e5c16a362d96fa487d302cc078c5f931ef9fc16bcda514f6b7814db14d
Bytes: 1585
Lines: 19

````text
0001| # P048 T013 fix-12 进度
0002| 
0003| 施工员：fix-12 施工员（全新会话）。工作区分支 `p048-fix12`，base `fe698e0`。
0004| 
0005| ## 基线（fail-before，2026-12-13 09:56 GMT 施工员亲自复跑）
0006| 
0007| - `npx vitest run --config evidence/review/vitest.repro-r12.config.ts`：**5 failed / 21 passed (26)**——P3=C-04、P23=C-01（间隙）、P24=C-01（无间隙）、P25=C-02、P26=C-03，与 R12 报告一致。
0008| - `npx vitest run --config evidence/review/vitest.r12.config.ts`（Astra 探针）：**3 failed / 12 passed (15)**——C-01/C-02/C-03 各一。
0009| 
0010| ## 施工计划
0011| 
0012| - fix12-1（C-01/C-02）：单锚点定日改用锚点比值、窗口比值另述窗口统计属性与窗口范围；逐腿评分（沿用组合门禁的「离冻结候选比离无跳变更近」判据逐腿施加）决定 split-like 定性，未评分腿中性措辞。组后跑 typecheck/test/build/verify:fixtures + test:e2e，日志 `evidence/test_logs/FIX12-1-gates.txt`。
0013| - fix12-2（C-03/C-04 + 迁移）：记录标签按锚点测量区间判定；零 pre 中位数时 expected withheld 并在 check 文本加不可判定明示；repro-r12（协调员 + Astra）迁入 `tests/unit/`；新增 fix12 回归。组后跑四命令，日志 `evidence/test_logs/FIX12-2-gates.txt`。
0014| 
0015| ## 状态
0016| 
0017| - [x] fix12-1 施工与门禁（commit `7f0e6a9`；repro 24/26、Astra 14/15，余项属 fix12-2；typecheck/test 635/build/verify:fixtures/e2e 18 全绿）
0018| - [x] fix12-2 施工与门禁（repro 26/26、Astra 15/15；typecheck/test 684/build/verify:fixtures/verify-privacy/e2e 18 全绿）
0019| - [x] FIX12_REPORT.md
````

## 05_code_review/FIX12_REPORT.md
SHA-256: 1179a2238a80c59be3de227ec0922097697e1056fbee6b4a4cda62ae0e1ba58b
Bytes: 8356
Lines: 60

````text
0001| # P048 ActionAudit — T013 fix-12 修复报告
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 基线 | `fe698e0`（分支 `p048-fix12`；R12 NO-GO：P0=0、P1×1、P2×1、P3×2，C-01–C-04） |
0008| | 修复 commit | fix12-1 `7f0e6a9`（C-01/C-02）；fix12-2（C-03/C-04 + repro 迁移 + 本报告，SHA 见 git log） |
0009| | 施工方式 | 编码重活走 Codex `gpt-6.2-sol`（`codex-0.177.3`，显式 --model、stdin `-`、仅 --approve-for-me，提示词含授权防御性修复说明）；两组均单次 exit 0，**无额度失败**、无 cybersecurity-risk flag 拦截（fix12-1 34,841 tokens；fix12-2 35,475 tokens）。施工员逐组亲自读 diff 复核并复跑全部命令；fix12-1 窗口范围的括注位置由施工员做一处对齐小改（见 §5①）；repro 迁移与 fix12 回归由施工员亲自完成 |
0010| | fail-before | 协调员 repro：5 failed / 21 passed（26 项，P3=C-04、P23/P24=C-01、P25=C-02、P26=C-03）；Astra 探针：3 failed / 12 passed（15 项），与 R12 报告一致 |
0011| | 结论状态 | 全程未改任何结论/状态判定；AA fixture 期望未动；规格原文（`~/workspace/verify/p048/`）未动 |
0012| 
0013| 总则执行：窗口统计量（中位数比值）、锚点观测（单日实际比值）、区间量（首日区间/组合比值）三类量在假设文本中严格区分——窗口比值只作窗口归属并标明窗口范围，定日移动只由锚点观测陈述，逐腿定性只对经逐腿评分的腿成立，single-day 标签按测量区间判定。
0014| 
0015| ## 2. 逐条修复说明
0016| 
0017| ### fix12-1（`7f0e6a9`）
0018| 
0019| - **C-01（P1）单锚点定日改用锚点比值**：`splitNoRecordHypothesisText` 单腿时定日移动改述锚点观测（`legs[0].ratio` 定于 `legs[0].date`，如「split-like ratio of 4.24 on 2026-03-11」），窗口中位数比值另述为窗口统计量（「a window-median ratio of 4」）并在括注标明窗口范围（`window {windowStartDate} to {windowEndDate}`，两端为实际参与计算的 pre 首行与 post 末行日期，`SplitHypothesis` 新增两字段、双 builder 填充）。多腿的 combined window ratio 同样带窗口范围括注。间隙与无间隙变体同路覆盖；两值相等时定日句仍为锚点比值（数值相同、归属可辨），既有「split-like ratio of 4 on 2026-03-10」钉死断言保持。P23/P24 与 Astra C-01 探针转绿。
0020| - **C-02（P2）逐腿评分决定定性**：`legs` 新增 `splitLike` 字段，由新函数 `legIsSplitLike` 逐腿评分——腿比值在 log 空间离最近冻结候选比离无跳变（1.0）更近（`selectSplitCandidate(ratio).logResidual < logResidual(ratio, 1)`），与既有组合跳变门禁同一判据逐腿施加。评分通过的腿称 split-like（2、2.5、4.4、4.24 均通过），未通过的腿改中性措辞「a close ratio」（0.909、1.2）。split-like 定性自此只出现在经评分的层级：逐腿（评分通过时）与窗口/组合层（窗口比值经容差评分）。P25 与 Astra C-02 探针转绿；P4/P5/P21 逐腿定日断言零改写保持。
0021| 
0022| ### fix12-2
0023| 
0024| - **C-03（P3）single-day 标签按测量区间**：`buildRecordedHypothesis` 新增 `measurementGapDroppedPrices`，以锚点测量区间（previous.date → current.date，`gapDroppedPriceRows(..., false)`）计算；`splitRecordHypothesisText` 的 ratioLabel 改由测量集决定。首日陈述继续用 ex-date 区间集（`gapDroppedPrices` 未动），两区间分离。删行在 ex-date 之前、恰在 ex-date、ex-date 之后、以及 unknown-attribution 行可能落在测量区间内四形均判 surviving-row；删行恰在 previous 幸存日（端点日）不跨测量区间、保持 single-day（回归钉死）。P26 与 Astra C-03 探针转绿。
0025| - **C-04（P3）零 pre 中位数 expected withheld + 明示**：`checkSplitWindow` 在 pre 中位数为零时不生成 `expectedPostClose`（披露标志的 expected 分支随之收窄：pre-only 零中位数无派生呈现、不披露；有 post 时披露仍由 post 分支成立）；`splitCheckHypothesisText` 在零 pre 中位数时改述明示句「no expected post-split median close can be judged because the pre-split median close is 0 and is not a usable price observation」，与记录文本同口径。P3 转绿。
0026| 
0027| ## 3. repro 迁移与新增回归
0028| 
0029| - `tests/unit/repro-r12-coordinator.test.ts`：与 `evidence/review/repro-r12-coordinator.test.ts` **逐字节一致**（cmp 核实），26/26。
0030| - `tests/unit/repro-r12-astra.test.ts`：与 `evidence/review/r12.test.ts` **逐字节一致**（cmp 核实，本轮无需类型修正），15/15。
0031| - `tests/unit/fix12-regressions.test.ts`（施工员新增 8 项）：C-01 两值相等时锚点定日 + 窗口范围、4.24 无间隙定日与窗口分离；C-02 腿 1.2 中性/3.333 split-like、4.4 腿评分通过；C-03 unknown 行测量区间 surviving-row 且首日仍已证、删行在 previous 日保持 single-day；C-04 SPLIT_ADJUSTED 零 pre withheld + 明示句、pre-only 零 pre 无派生呈现且不披露。
0032| 
0033| ## 4. 断言改写清单
0034| 
0035| 1. `tests/unit/fix10-regressions.test.ts:316`：零 pre 中位数时 `expectedPostClose` 期望由 `'0'` 改为 `toBeUndefined()`（C-04 withheld 契约的必然结果）；零 post 侧 `'50'` 不变。强度不变：仍钉同一内部契约点，改钉新契约。
0036| 2. `tests/unit/repro-r10-coordinator.test.ts:188`：`expect(check.expectedPostClose).toBeDefined()` 改为 `toBeUndefined()`（同上）；该测试的披露断言（X-02 本旨）不变且仍通过（post 分支使披露标志成立）。
0037| 3. 除上外既有断言零改写（fix12-1 后 635/635 原样通过；fix12-2 后 684 = 635 + 迁移 41 + fix12 回归 8）。
0038| 
0039| ## 5. 偏离清单（请协调员/R13 裁量）
0040| 
0041| 1. **窗口范围括注位置（施工员对齐小改）**：Codex 首版把「over the window … to …」接在比值之后，Astra 探针 `three dates and leg observations` 钉死「combined window ratio of 10 (」子串而失败。施工员把窗口范围移入括注首位（`(window {start} to {end}; candidate …)`），比值后直接跟括注，Astra 断言零改写转绿；窗口统计属性与范围信息不减。
0042| 2. **逐腿评分判据**：采用「离最近冻结候选比离无跳变更近」（组合门禁同判据），未叠加 8% 容差——2.5 腿离最近候选 3 的相对残差 16.7% 超容差，若叠加容差则 P5/fix11 钉死断言须改写；现判据下 2.5 与 4.4 为 split-like、0.909 与 1.2 为中性。判据为真实逐腿评分（最近候选 log 残差比较），非无条件定性；请 R13 裁量此判据强度。
0043| 3. **C-04 采用 withheld + 明示双措**：R12 §6.4 方向为二选一；任务简报要求「加不可判定明示」，实现同时 withheld 数值（P3 钉死不得呈现「expected post-split median close 0」子串，单纯加限定保留数值形无法转绿 P3）。内部 `expectedPostClose` 一并 withheld，故有 §4 两处断言改写。
0044| 4. **C-03 测量区间端点约定**：`gapDroppedPriceRows(..., includeStart=false)`，与合并路径 anchorGap 同约定——删行恰在 previous 幸存日或 current 日（端点日）不算跨测量区间。unknown-attribution 行在测量区间非空时计入 possible 集（标签 surviving-row），与 D-05/D-06 既有口径一致。
0045| 5. **Codex 沙箱 EPERM**：两组 Codex 沙箱内 Python oracle 子进程被拦（23 项失败均为 spawnSync python3 EPERM，同 fix-4..11 口径）；施工员本机全部命令亲自复跑全绿，无变通入仓。
0046| 
0047| ## 6. 门禁结果（施工员亲自复跑，日志 `evidence/test_logs/FIX12-1-gates.txt`、`FIX12-2-gates.txt`）
0048| 
0049| | 命令 | fix12-1 后 | fix12-2 后 |
0050| |---|---|---|
0051| | repro-r12（协调员） | 24 passed / 2 failed（P3、P26 待 fix12-2，符合预期） | **26/26** |
0052| | r12 Astra 配置 | 14 passed / 1 failed（C-03 待 fix12-2） | **15/15** |
0053| | `npm run typecheck` | exit 0 | exit 0 |
0054| | `npm test` | 55 files / 635 tests 全过 | 58 files / **684 tests** 全过（635 + 迁移 41 + fix12 回归 8） |
0055| | `npm run build` | exit 0 | exit 0 |
0056| | `npm run verify:fixtures` | exit 0 | exit 0 |
0057| | `node scripts/verify-privacy.mjs` | — | exit 0 |
0058| | `npm run test:e2e` | **18/18**（首跑全过） | **18/18**（首跑全过） |
0059| 
0060| 下一步：Astra round 13 定向复审（C-01–C-04 逐条 + 三类量区分抽查）；P0/P1=0 → T014。
````

## 05_code_review/FIX13_PROGRESS.md
SHA-256: a51395ea6828301642e67ef9edc4842bb46bbae337ab5034d2a1344f6ecf91dd
Bytes: 1592
Lines: 11

````text
0001| # P048 T013 fix-13 进度
0002| 
0003| - 基线：分支 `p048-fix13`，base `757e345`（R13 GO 裁定 commit）。
0004| - 依据：`05_code_review/REVIEW_REPORT_R13.md`（B-01 P2、B-02/B-03 P3；§3 逐腿判据裁量）、`00_control/BUILD_LOG.md` 末节 fix-13 裁定、`05_code_review/FIX12_REPORT.md` §5②。
0005| - fail-before（施工员亲自复跑，2026-12-13）：协调员 repro-r13 `7 failed / 8 passed`（Q1–Q4=B-01、Q7/Q8=B-02、Q15=B-03）；Astra r13 `13 failed / 20 passed`（B-01×10、B-02×2、B-03×1）。与 R13 报告一致。
0006| - 修复清单：
0007|   - B-01：`legIsSplitLike` 叠加配置容差 `priceTolerancePct`（默认 8%，产品其余各处统一判据）；容差内 split-like、容差外中性「close ratio」；1.42 腿（残差 29%）判中性；改写 P5 钉死断言（2.5 腿）并在测试内注明判据裁量变更理由。
0008|   - B-02：记录/check 两路径窗口比值补窗口范围括注（窗口起止日期，与无记录路径一致）。
0009|   - B-03：合并证据通用句按逐腿定性分组（中性腿不得统称 split-like jumps）。
0010|   - repro-r13 两集转绿后迁入 `tests/unit/repro-r13-*.test.ts`（断言强度不变；P5 改写单独列明）。
0011| - 状态：施工完成。Codex gpt-6.2-sol 单次 exit 0（50,044 tokens，无额度失败）；施工员读 diff 复核并亲自复跑：repro-r13 15/15、r13 33/33、typecheck/build/verify:fixtures/verify-privacy exit 0、unit 737/737、e2e 18/18。repro 两集逐字节迁入 tests/unit，新增 fix13 回归 5 项。详见 `FIX13_REPORT.md`，门禁日志 `evidence/test_logs/FIX13-gates.txt`。
````

## 05_code_review/FIX13_REPORT.md
SHA-256: 4f0f7dc3fbefbda4e5e2966bb84a9ea49eaf3fdbf0102911849e0ecc3a50e118
Bytes: 6741
Lines: 55

````text
0001| # P048 ActionAudit — T013 fix-13 修复报告
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 修复对象 | R13 新发现 B-01（P2）、B-02（P3）、B-03（P3）（`05_code_review/REVIEW_REPORT_R13.md` §3、§6；协调员裁定 `00_control/BUILD_LOG.md` 末节） |
0008| | 基线 | 分支 `p048-fix13`，base `757e345` |
0009| | 施工方式 | 编码走 Codex `gpt-6.2-sol`（`codex-0.177.3`，显式 --model、stdin `-`、仅 --approve-for-me，提示词含授权防御性修复说明）；单次 exit 0，50,044 tokens，**无额度失败**、无 cybersecurity-risk flag 拦截。施工员逐文件读 diff 复核、亲自复跑全部命令；repro 迁移与 fix13 回归由施工员亲自完成 |
0010| | fail-before | 协调员 repro-r13：7 failed / 8 passed（Q1–Q4=B-01、Q7/Q8=B-02、Q15=B-03）；Astra r13：13 failed / 20 passed（B-01×10、B-02×2、B-03×1）。与 R13 报告一致 |
0011| | 结论状态 | 全程未改任何结论/状态判定；AA fixture 期望未动；规格原文（`~/workspace/verify/p048/`）未动 |
0012| 
0013| 总则执行：逐腿定性叠加产品统一的配置容差（容差内 split-like、容差外中性措辞）；三路径窗口比值呈现均带实际中位数行集的窗口范围；合并证据句按逐腿定性分组，中性腿不再被统称 split-like。
0014| 
0015| ## 2. 逐条修复说明
0016| 
0017| - **B-01（P2）逐腿判据叠加配置容差**：`legIsSplitLike(ratio, tolerancePct)` 改为 `withinRelativeTolerance(ratio, candidate.factor.ratio, tolerancePct) && candidate.logResidual.lt(logResidual(ratio, 1))`——容差条件与产品其余各处 split 匹配（记录侧支持、替代因子匹配、窗口候选门禁）统一，log 距离比较保留为附加条件（R13 §3e 允许）。两处调用点（记录 builder、合并 builder）传 `config.priceTolerancePct`（默认 8%）。结果：1.42 腿（残差 29%）判中性「close ratio」；1.5/2.5/7.07/0.65/2.17/0.6667 同判中性；1.84/2.16（8% 边界，残差恰 8%）与 1.9/2 判 split-like。Q1–Q4 与 Astra 十形带宽探针转绿，Q5/Q6 对照保持。
0018| - **B-02（P3）记录/check 路径补窗口范围**：`SplitEventCheck` 新增可选字段 `windowStartDate`/`windowEndDate`，`checkSplitWindow` 在 pre/post 均非空时以 `pre[0].date`/`post[last].date` 填充（实际中位数行集），任一侧为空时不填充、不呈现范围。记录文本在 `({ratioLabel} …)` 括注后追加 `(window {start} to {end})`（零中位数明示句与 ratioLabel 子串保持原样）；check 文本在 expected 子句后、句末前追加同款括注（币种未证的早返回不变，该路径不呈现窗口比值）。三路径窗口范围口径一致。Q7/Q8 与 Astra range 双形转绿。
0019| - **B-03（P3）合并证据句按逐腿定性分组**：合并 builder 先算 cluster 全部腿的 `splitLike` 资格（与 legs 数组同源、单次计算）；全腿 splitLike 时保留「split-like jumps within one window…」，含任一中性腿时改中性「close-ratio jumps within one window…」，该 cluster 全部腿的 SINGLE_DAY_RATIO 证据共用分组句。Q15 与 Astra neutral merge 探针转绿；全 split-like 形由 fix13 回归钉死保留原句。
0020| 
0021| ## 3. repro 迁移与新增回归
0022| 
0023| - `tests/unit/repro-r13-coordinator.test.ts`：与 `evidence/review/repro-r13-coordinator.test.ts` **逐字节一致**（cmp 核实），15/15。
0024| - `tests/unit/repro-r13-astra.test.ts`：与 `evidence/review/r13.test.ts` **逐字节一致**（cmp 核实），33/33。
0025| - `tests/unit/fix13-regressions.test.ts`（施工员新增 5 项）：B-01 判据跟随配置容差（20% 容差下 2.5 腿恢复 split-like，证明非硬编码 8%）；B-02 check 路径无 post 行时不呈现窗口范围且比值 unavailable、记录零中位数文本保留 `(single-day ratio 4)` 并带窗口范围与 cannot-be-judged 明示；B-03 全 split-like cluster 保留 split-like jumps 句、混合 cluster 全部腿证据（含 split-like 腿）改中性句。
0026| 
0027| ## 4. 断言改写清单
0028| 
0029| 均为 R13 §3 判据裁量变更（逐腿定性叠加 8% 配置容差）的必然结果；每处改钉新契约并新增否定断言（不得称 split-like），强度不降反升；每处均在测试内注明理由（残差数值）：
0030| 
0031| 1. `tests/unit/repro-r12-coordinator.test.ts` P5（任务书指定改写）：「further split-like ratio of 2.5 on 2026-03-13」改「further close ratio of 2.5 on 2026-03-13」+ `not.toContain('split-like ratio of 2.5')`。理由：2.5 距候选 3 相对残差 16.7%，超出 8% 容差，R13 B-01 判中性。
0032| 2. `tests/unit/fix11-regressions.test.ts:111`（P5 同形钉死断言）：同上改写 + 否定断言 + 理由注释。
0033| 3. `tests/unit/fix12-regressions.test.ts` C-02 两项：3.333 腿（距候选 3 残差 11.1%）与 4.4 腿（距候选 4 残差 10%）均超出容差，改判 close ratio 并加否定断言；两项测试标题与注释改述 R13 B-01 容差判据（原「nearer candidate than no-jump」判据即 B-01 本体）。1.2/0.909 中性断言不变。
0034| 4. 除上外既有断言零改写（684 既有中仅此 4 处受判据变更影响；4.24 腿残差 6% 保持 split-like，未受影响）。
0035| 
0036| ## 5. 偏离清单
0037| 
0038| 1. **容差字段名**：任务简报称「splitTolerancePct 8%」，产品配置字段实际为 `priceTolerancePct`（`types.ts:104`，默认 8），即 R13 §3 引用的同一判据；实现传 `config.priceTolerancePct`，无新字段。
0039| 2. **B-03 分组粒度**：按 R13 §6.3 主修复方向实现 cluster 级分流（全腿 splitLike 保留原句、否则全 cluster 中性句），而非逐腿各选措辞——分组句描述的是「相邻跳变合并为一个假设」的分组策略本身，cluster 含中性腿时对该 cluster 全部腿证据使用中性句可避免任一腿证据把相邻中性腿统称 split-like；逐腿定性在假设文本中仍逐腿呈现（split-like/close ratio 分别标注），信息不减。
0040| 3. **e2e 噪声未入提交**：e2e 运行改写的截图与 T012/T013 日志已恢复为父提交版本（同历轮口径）。
0041| 
0042| ## 6. 门禁结果（施工员亲自复跑，日志 `evidence/test_logs/FIX13-gates.txt`）
0043| 
0044| | 命令 | 结果 |
0045| |---|---|
0046| | repro-r13（协调员） | 7 failed / 8 passed → **15/15** |
0047| | r13 Astra 配置 | 13 failed / 20 passed → **33/33** |
0048| | `npm run typecheck` | exit 0 |
0049| | `npm test` | 61 files / **737 tests** 全过（684 + 迁移 48 + fix13 回归 5） |
0050| | `npm run build` | exit 0 |
0051| | `npm run verify:fixtures` | exit 0（AA-01..AA-08 精确一致，期望未动） |
0052| | `node scripts/verify-privacy.mjs` | exit 0 |
0053| | `npm run test:e2e` | **18/18**（首跑全过，perf 两项在限内） |
0054| 
0055| 下一步：协调员定向复核 + Astra 短复核（B 条逐条）后进 T014 发布冻结。
````

## 05_code_review/FIX2_PROGRESS.md (part 1/2)
SHA-256: fb0d873df38b9b011a7a2a1b381cfab0e776b702d1895f284ed424c0c5d7f617
Bytes: 5096
Lines: 43
Part: 1/2, lines 1-8

````text
0001| # P048 ActionAudit T013 fix-2 进度
0002| 
0003| ## fix2-1 droppedRows 传播统一化（完成）
0004| 
0005| - 范围：裁定第 1 条全部 + N-03/N-07（覆盖 R-04/R-05 PARTIAL、N-01/N-02/N-03/N-07/N-13/N-14/N-15）。
0006| - 实现：
0007|   - `DroppedRow` 结构化：新增 `role` 与价格行 `date`；`AuditInput.droppedPrices` 通道（Worker 组装解析+验证两段被删价格行）。
0008|   - 归属提取复用正式日历校验（`isCalendarDate`）；symbol 回退 defaultSymbol 仅在 symbol 列未映射时（N-02）。
````

