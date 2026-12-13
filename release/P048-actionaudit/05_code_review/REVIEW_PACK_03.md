## 05_code_review/FIX_PROGRESS.md (part 2/2)
SHA-256: 6e4bbbee5c7ab1b2a2618c3d9d8040b9e167c6a9306e3e22ad0c8e5ab82ad153
Bytes: 3646
Lines: 29
Part: 2/2, lines 28-29

````text
0028| - perf：50k min 1491ms（限 5000）；250k min 6873ms（限 8000，attempts 7009/8939/6873）。优化：自研 indexOf 切片解析器（替代 papaparse，R-26 配套）、Decimal 驻留缓存、Findings 分页渲染。
0029| - 完整报告：05_code_review/FIX_REPORT.md。
````

## 05_code_review/FIX_REPORT.md
SHA-256: 65da8e81f8ae5c150f45f326e58fbb400b7851ef7b580e1597846149fad7f703
Bytes: 16148
Lines: 108

````text
0001| # P048 ActionAudit T013 修复报告
0002| 
0003| 独立审查（Codex gpt-6.3-astra）30 条问题（R-01–R-26、S-01、C-01–C-03）全部修复。修复按协调员裁定（`00_control/BUILD_LOG.md` 末节）实现；裁定与审查报告修复方向或 repro 字面 setup 冲突时以裁定为准，偏离逐项记录于 §4。
0004| 
0005| ## 1. 分组提交
0006| 
0007| | 组 | Commit | 内容 |
0008| | --- | --- | --- |
0009| | fix-1 状态正确性 | `d32645b` | R-01 R-02 R-03 R-04 R-05 R-16 C-01 |
0010| | fix-2 设计裁定 | `58a0f48` | R-06 R-07 R-08 R-09 R-14 |
0011| | fix-3 追溯与输入 | `57df057` | R-10 R-11 R-12 R-13 R-15 R-17 R-22 R-23 R-24 C-02 C-03 S-01 |
0012| | fix-4 UI 竞态 | `d210da8` | R-20 R-21 |
0013| | fix-5 门禁补强 | `efa0dd9` | R-18 R-19 R-25 R-26 + repro 迁入 tests/unit |
0014| 
0015| 每组门禁证据：`evidence/test_logs/FIX-<n>-gates.txt`。
0016| 
0017| ## 2. 逐条修复说明
0018| 
0019| ### fix-1（`d32645b`）
0020| 
0021| - **R-01 拆股窗口隔离**：`sortedPriceWindows` 增加 `WindowBounds`，同 symbol 相邻拆股 exDate 截断前后窗；假设检测改锚点式，窗口同时受相邻锚点与相邻拆股 exDate 双重截断。相邻两次正确 2:1 拆股不再互相污染中位数。
0022| - **C-01 假设合并**：索引间距 ≤ `SPLIT_WINDOW_SIZE`(5) 的相邻无记录锚点合并为一条假设，组合窗口选候选、eventDate 取首锚点、证据含各单日比值（`SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO`）。守卫用组合跳变（单日比值连乘）与对数残差比较——100→70→50 的第二腿单日比值离无跳变更近，逐锚点守卫会误杀合并假设；单锚点时组合跳变与旧守卫等价。
0023| - **R-02 拆股因子剥离**：分配观察区间 `(prevDate, exRowDate]` 内的拆股因子 Πr 从 m_observed 剥离，`mDistribution = mObserved × Πr`，证据新增 `DIST.SPLIT_FACTOR_STRIPPED`（含拆股行引用）。D 按 §6.3 相对 P_prev 口径登记于 DATA_DICTIONARY。
0024| - **R-03 区间联合**：按 `(symbol, prevRow, exRow)` 聚类同区间事件；每种解释的理论乘数改为各事件 `1 − D_kind_i/P_prev` 连乘；证据 `DIST.INTERVAL_JOINT` 列各事件金额与乘数；累计链每区间只乘一次。
0025| - **R-16 累计断链**：累计链用 `started` 标志区分未初始化与已断链，任一环不可计算后保持 undefined，不再 `?? 1` 重启。
0026| - **R-04/R-05 被删行传递**：`FileParseResult.droppedRows`（解析器从原始单元格提取 symbol/sessionDate/exDate/actionType）；Worker 以行号对照解析前后集合生成 validation dropped。`checkSessions` 接收 droppedIntraday（按 symbol+sessionDate 归属，无法归属者保守归属全部组）：有被删行则该日 INDETERMINATE，证据 `SESSION.DROPPED_ROWS` 引用被删行。`checkDistributionEvents` 接收 droppedActions（按 symbol+exDate）：现金类被删行存在则 INDETERMINATE，证据 `DIST.DROPPED_ACTION`；全部现金行被删的日期建合成组。签名保持向后兼容（可选参数）。
0027| 
0028| ### fix-2（`58a0f48`）
0029| 
0030| - **R-06 语义化合并**：`cash_dividend` 按供应商 Dividends 字段原样转录；INCLUDES_CAPITAL_GAINS 时派生普通金额 = cash 总额 − 资本利得总额，为负 → INDETERMINATE + `DIST.FIELD_SEMANTICS_CONTRADICTION` 证据；ORDINARY_ONLY 时普通 = cash 总额；UNKNOWN 解释照旧呈现。解释由派生金额构造（TOTAL = 普通+资本利得；DOUBLE_COUNT = 普通+2×资本利得；UNKNOWN_COUNTED = 普通+资本利得+未知）。ProfilePanel 旁注与 DATA_DICTIONARY 同步。AA-05（UNKNOWN）结论不变。
0031| - **R-07 确认标准**：已记录拆股价格偏差升级 CONFIRMED 仅当观察比值在 priceTolerance 内匹配另一具体候选（冻结候选集加 1.0 无效应候选）且超出容差反驳记录比例；否则 SUSPECTED。证据 `SPLIT.ALTERNATIVE_FACTOR_MATCH` / `SPLIT.PRICE_DEVIATION_UNCONFIRMED`。AA-02 反证用例（observed 1 vs expected 2）仍 CONFIRMED。
0032| - **R-08 Session 口径约束**：CONSISTENT 须 priceBasis 与 volumeBasis 均 ≠ UNKNOWN，否则 INDETERMINATE；CONFIRMED 在任一口径 UNKNOWN 时降 SUSPECTED；SUSPECTED 不变。missingEvidence 记录口径缺失。
0033| - **R-09 分配口径约束**：TOTAL 匹配分支在 priceBasis UNKNOWN 时降 INDETERMINATE，其余结论不变。
0034| - **R-14 验证分级**：`evidence.ts` 明示两代码集——确定性数据矛盾类（INVALID_OHLC、DUPLICATE_SYMBOL_DATE、NON_POSITIVE_PRICE、INVALID_VOLUME、INVALID_CASH_AMOUNT、INVALID_SPLIT_RATIO、CURRENCY_CONFLICT）→ CONFIRMED；输入不足类（21 个 code：MISSING_*、INVALID_UTF8、FILE_TOO_LARGE、TOO_MANY_*、RAGGED_ROW、INVALID_DATE、INVALID_TIMESTAMP、PARSE_STRUCTURE_MISMATCH 等）→ INDETERMINATE；未归类 code 默认 INDETERMINATE（fail-safe）；WARNING 维持 SUSPECTED/LOW。代码表写入 DATA_DICTIONARY。
0035| 
0036| ### fix-3（`57df057`）
0037| 
0038| - **R-10 纳秒级时间戳比较**：`orderBars` 改为正则拆（主体、小数位、偏移），毫秒主体 Date.parse，小数余部补齐 6 位（纳秒尺度）字符串比较；无法解析 → 原 INDETERMINATE 路径。.0001/.0002 倒序 parity 用例在 fix-5 补入 oracle-parity。
0039| - **R-11 文件身份**：Worker 检测同名文件，冲突时身份 `${role}:${fileName}`，贯穿 parser sourceFile、manifest fileName、RowRef；无冲突保持原名。`lookupIssueRow` 按身份精确匹配。
0040| - **R-12 Session 证据引用**：`SESSION.DAILY_BAR`（日线行引用，supporting）与 `SESSION.UNKNOWN_LABELS`（未知标签行引用，counter）进入 finding 证据。
0041| - **R-13 UNKNOWN 口径观察证据**：`SPLIT.PRICE_OBSERVED` / `SPLIT.VOLUME_OBSERVED` 在无期望因子可判时仍输出观察比值与窗口行引用。
0042| - **R-15 exDate 保留**：已记录拆股 finding eventDate = 声明 exDate；`SplitHypothesis` 增加 `declaredExDate`/`firstObservedDate`，hypothesis 文本与 `SPLIT.ACTION_RECORD` 证据注明首次观察交易日。Timeline 竖线/标签改锚定最近交易点（`anchor.time`），xTicks 标签仍为 eventDate——非交易日 exDate 标记不再消失。
0043| - **R-17 聚合文本**：`SESSION.ALL_AGGREGATE` 文本按 regular/all 双结果四组合生成，undefined 时用中性文本，不再误述。
0044| - **R-22 显式不映射哨兵**：`mapping[field]===''` → 不读列；必填字段 '' → `MISSING_REQUIRED_COLUMN`；symbol '' 走 defaultSymbol/MISSING_SYMBOL。UI (none) 传 '' 而非删键；`missingRequiredFields` 把 '' 计为缺失。DATA_DICTIONARY 登记。
0045| - **R-23 引号感知表头预览**：`csv.ts` 导出 `parseHeaderRecord`（scanRecords + 记录解析 preview 1）；ImportWizard 预览复用之。
0046| - **R-24 键占用**：`validatePriceRows` 先做 OHLC/volume/adjClose 检查，无 ERROR 才做 duplicate+currency 检查并注册键；首个有效行胜出，双有效行仍 DUPLICATE。
0047| - **C-02 引号扫描**：`scanRecords` 仅字段起始识别引号（跟踪 fieldStart，`""` 转义，闭合后 fieldStart=false），与解析器语义一致。
0048| - **C-03 数值界**：解析层 decimal 字段长度 ≤64 且 |exponent|≤30，超界 `INVALID_NUMBER`；integer 字段长度 ≤64。`decimalToString` 调整指数超出 ±30 改科学计数（`toExponential()`，非有限值守卫）。
0049| - **S-01 公式防护**：`csvField` 防护判定前剥离全部 Unicode 空白、零宽字符（ZWSP/ZWNJ/ZWJ/BOM）与控制字符（0x00–0x1F、0x7F）前缀；首个剩余字符 ∈ `= + - @ | %` → 前置单引号。矩阵 68 组合全绿。
0050| 
0051| ### fix-4（`d210da8`）
0052| 
0053| - **R-20 运行代次**：`App.runAudit` 点击即同步分配 requestId/代次并进入 running 态，快照 slots/config/defaultSymbol；文件读取完成后校验代次再取/建 Worker 发送。cancel/startOver 使代次失效，读取完成不得发送。
0054| - **R-21 导入竞态**：ImportWizard 函数式更新 slots（prop 改 SetStateAction），per-role 加载序号丢弃过期读取；加载状态上提 App（loadingRoles），加载中禁用 Continue/Run，槽位显示 `slot-loading-{role}` 指示；loadDemo 函数式合并。
0055| - **E2E 新增**：flow 9（读文件期取消→换 profile 重跑→末次胜出）、flow 10（大+小文件先后选→manifest 双文件）。
0056| 
0057| ### fix-5（`efa0dd9`）
0058| 
0059| - **R-18 Oracle 对齐**：拆股累计按 symbol 独立（`cumulativeBySymbol`，顶层字段保留单 symbol 兼容）；`splitWindows` 输出每个拆股的隔离窗口（`splitWindow` 保留首项）；跳变候选改窗口中位数 + Decimal `ln` 对数残差；分配按区间聚类、拆股剥离、新增累计 observed/理论乘数字段，断链为 null。8 个 fixture 的 `expected.json` 由 oracle 重生成，逐字段 diff 确认既有值零变化（仅新增字段）。Parity 测试改用 oracle 累计值独立断言（不再 TS 连乘代替）；新增多 symbol 累计、跳变窗口中位数、亚毫秒排序 parity 用例。
0060| - **R-19 精确断言**：`audit.test.ts` fixture 断言改精确 `category:status` 多重集（逐 fixture 对照 derivation 人工核验，每 fixture 恰一条 finding）+ 错误 CONFIRMED 计数 = 0。1000 扰动补 Worker 路径版本（经 `handleAuditRequest` 断言无 CONFIRMED/CONSISTENT SPLIT；生成器抽到 `fixture-helpers.ts` 与假设扫共用同一种子）。
0061| - **R-25 Perf 断言**：`gen-perf-data.mjs` 在 2500 日数据第 1250 日植入 2:1 拆股（拆股后 close 50、volume 2,000,000，intraday 同步后拆股值保持 session 一致）；perf 断言 manifest rowCount 精确值（Overview manifest 行加 `manifest-row-{role}`/`manifest-rowcount-{role}` testid）+ SPLIT finding 存在；50k 断言 manifest 50000。
0062| - **R-26 隐私门禁**：`verify-privacy.mjs` 针集补 `fetch(`、`XMLHttpRequest`、`WebSocket`、`EventSource`、`document.cookie`、`caches`（词边界匹配，避免 React 内部 `cacheSignal` 误报）；`storage.spec.ts` 加 Cookie 与 Cache API 运行时检查（页面 + Worker）；`network.spec.ts` 加导出 HTML 经 file:// 打开零网络断言。配套：Vite `modulePreload.polyfill=false`（polyfill 向 bundle 注入 `fetch(`）；papaparse 替换为自研 CSV 解析器并卸载（其 bundle 含 XHR NetworkStreamer 死代码）。
0063| - **性能修复（R-25 支撑）**：自研解析器采用 indexOf 切片扫描 + scanRecords 无引号/CR 快速路径；Decimal 字面量驻留缓存（有界 8192）；Findings 列表分页渲染（250 行/页 + Show all，选中页外 finding 自动展开）。250k intraday 解析快于 papaparse 基线。
0064| - **Repro 迁移**：12 个 repro 文件迁入 `tests/unit/`（共 38 个测试，含新增 2 个边界用例），原文件自 `evidence/review/` 删除（git 历史保留）；迁移时去除 console.log，断言未弱化。
0065| 
0066| ## 3. 既有单测改写与理由
0067| 
0068| | 测试 | 改写 | 理由 |
0069| | --- | --- | --- |
0070| | `split-audit.test.ts` 旧“post-split price violates factor → CONFIRMED” | 拆为候选匹配型（post close 100，ratio 1 匹配 1.0 候选）→ CONFIRMED + `SPLIT.ALTERNATIVE_FACTOR_MATCH`；市场波动型（post close 60，ratio 1.667 无候选）→ SUSPECTED + `SPLIT.PRICE_DEVIATION_UNCONFIRMED` | R-07 新确认标准 |
0071| | `split-hypothesis.test.ts` 记录型确认用例 | post close 改 33（ratio≈3.03 匹配 3:1）→ CONFIRMED；新增 post close 60 → SUSPECTED | R-07 |
0072| | `distribution-audit.test.ts` INCLUDES 臂 | 字段式记录 cash_dividend 4.20（=1.20+3.00）/ 1.25（=1.20+0.05）；“AA-05 CONSISTENT under INCLUDES”改字段式记录并断言派生 ordinary `'1.2'`；新增 AA-05 字面量记录与 INCLUDES 矛盾 → INDETERMINATE 用例 | R-06 语义化合并 |
0073| | `session-audit.test.ts` CONSISTENT/CONFIRMED 用例 | 改用已声明口径配置（UNADJUSTED/UNADJUSTED）；新增默认 UNKNOWN → INDETERMINATE / SUSPECTED 降级断言 | R-08 |
0074| | `audit.test.ts` 验证组装测试 | 伪 code `DUPLICATE_DATE` 改真实 `DUPLICATE_SYMBOL_DATE`（formulaId 同步） | R-14 分级后伪 code 默认 INDETERMINATE，断言须用真实确定性矛盾 code |
0075| | `audit.test.ts` fixture 断言 | “expected status present”改精确多重集 + 错误 CONFIRMED=0 | R-19（这是门禁加强本身） |
0076| | E2E flow 3/7 第二跑 | INCLUDES 期望 CONSISTENT 改 ORDINARY_ONLY → CONSISTENT；截图名 `T012-03b-aa05-includes-consistent.png` → `T012-03b-aa05-ordinary-consistent.png` | R-06：AA-05 原始记录与 INCLUDES 声明矛盾 → INDETERMINATE |
0077| | `distribution-audit.test.ts` 累计断言 | TS 连乘期望改 oracle `cumulativeObserved`/`cumulativeTheoreticalOrdinary` 直接断言 | R-18 |
0078| | `export-render.test.ts` Papa 往返解析 | 改自研独立 RFC4180 读取器（`fixture-helpers.parseCsvObjects`） | R-26：papaparse 卸载；独立实现避免与产品解析器同源 |
0079| 
0080| ## 4. 与裁定的偏离
0081| 
0082| 1. **R-22 repro setup**：原 repro 用“缺键”表示不映射；裁定定义 `''` 哨兵。迁移测试 setup 改为 `adj_close: ''`，断言（adjClose undefined）不变，并新增必填字段 `''` → `MISSING_REQUIRED_COLUMN` 断言。缺键仍为自动匹配（既有映射契约：部分映射时其余标准列按名读取），故不采纳原 repro 的字面 setup。
0083| 2. **C-03 repro 期望**：原 repro 期望 1e999999 行保留且序列化有界；裁定要求解析拒绝。迁移测试改为断言拒绝（`INVALID_NUMBER`、rows=1、dropped 记录）+ 直接 `Decimal('1e999999')` 序列化有界（更严），并加 1e30 接受 / 1e31 与 65 字符字段拒绝的边界用例。
0084| 3. **C-01 守卫形式**：裁定要求组合窗口选候选；守卫实现为组合跳变（单日比值连乘）的对数残差比较，而非逐锚点比较。逐锚点守卫在 100→70→50 情形会误杀合并假设（第二腿离无跳变更近）；组合形式在单锚点时与旧守卫等价，结论封顶不变。属实现形式选择，不改变裁定语义。
0085| 4. **R-26 针集匹配方式**：`caches` 等标识符针采用词边界正则匹配而非子串匹配。子串匹配命中 React 内部标识符 `cacheSignal`（与 Cache API 无关）；词边界仍命中任何真实 `caches` 全局使用。针集内容与裁定一致。
0086| 5. **papaparse 替换（R-26 配套）**：裁定未要求换解析器，但 `XMLHttpRequest` 针必然命中 papaparse 的 NetworkStreamer 死代码。自研解析器复刻其记录/引号语义（字段起始引号、`""` 转义、畸形尾随引号与未闭合引号的错误行归属、尾随分隔符的空记录），由既有 CSV 测试集 + 迁移 repro 全量验证；papaparse 依赖已卸载。
0087| 6. **Findings 分页渲染（R-25 支撑）**：裁定未要求 UI 改动。2501 条 finding 全量渲染使 perf 门禁在共享 VM 负载下超限；分页（250/页 + Show all + 选中自动展开）保留全部功能与可达性，perf 断言（manifest 精确行数 + SPLIT finding 存在）不变。
0088| 
0089| ## 5. 最终门禁（fix-5，`evidence/test_logs/FIX-5-gates.txt`）
0090| 
0091| | 命令 | Exit | 结果 |
0092| | --- | --- | --- |
0093| | `npm run typecheck` | 0 | — |
0094| | `npm run test` | 0 | 26 files / 224 tests 全过（含迁移 repro 38/38） |
0095| | `npm run build` | 0 | — |
0096| | `npm run test:e2e` | 0 | 16 passed（含 perf 两项） |
0097| | `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
0098| | `node scripts/verify-privacy.mjs` | 0 | 11 针全 PASS |
0099| 
0100| Repro 基线 30 failed / 6 passed（36 tests）→ 迁移后 38/38 全绿（36 原断言 + 2 新增边界用例）。
0101| 
0102| Perf 实测（min-of-3，全量 attempts 与负载披露于 `evidence/test_logs/T012-perf.txt`）：50k daily min 1491ms（限 5000）；250k intraday min 6873ms（限 8000；attempts 7009/8939/6873，loadavg 2.3–2.9）。
0103| 
0104| ## 6. 环境事件记录
0105| 
0106| - fix-2/fix-3 期间 VM load 14–19，250k 行单测出现 TestTimeoutError flake（与审查基线同类），隔离重跑通过；fix-5 全量运行 224/224 无 flake。
0107| - 2026-12-13 03:38 workspace 写入触发 Disk quota exceeded（文件系统尚有 37G，配额层拦截）；清理自有 npm/tmp/perf 缓存约 280M 后恢复。
0108| - fix-4 门禁时 perf 250k 在 loadavg 13–14 下超限；fix-5 以解析器/渲染优化解决，最终门禁通过。attempts 与负载全程披露，未放宽限额、未改 min-of-3 口径。
````

## 05_code_review/REVIEW_REPORT.md
SHA-256: 83d50e807788afea8014b871ea9aaac015a8e4e0b1a567016acee32d14f021c3
Bytes: 43074
Lines: 382

````text
0001| # P048 ActionAudit — T013 独立代码审查报告
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit 冻结候选 commit `00e73fc`（分支 `p048-t013`，T012 已验证合并：180 unit + 13 e2e） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建者不同模型） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 独立审查协调员（驱动审查、逐条核实、最小复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0、§6.4、§6.5、T013 任务卡 |
0012| | 审查提示词 | `evidence/review/astra_prompt_r1.md`（主审查）、`astra_prompt_r2.md`、`astra_prompt_r2b.md`（重点 6 补充） |
0013| | 审查原始输出 | `evidence/review/astra_output_r1.txt`（全文，含工具记录）、`astra_final_r1.md`（提取的最终答复）、`astra_output_r2.txt`、`astra_output_r2b.txt`、`astra_final_r2b.md` |
0014| | 复现证据 | `evidence/review/repro-*.test.ts`（12 个本地行为测试文件）+ `repro_run_r1.txt`、`repro_export_matrix_run.txt`、`repro_decimal_hang.txt`；运行方式：`npx vitest run --config evidence/review/vitest.repro.config.ts` |
0015| | 基线门禁 | `npm run typecheck` 退出 0（`base_typecheck.txt`）；`npm run test` 首轮 179/180（1 个 250k 行构造测试在并发 CPU 争用下 5s 超时），单文件重跑 14/14 通过，基线为 180/180（`base_unit_tests.txt`、`base_validate_rerun.txt`） |
0016| 
0017| **核实方法**：协调员逐条阅读了 Astra 26 条发现引用的源码行，并对每条 P0/P1 与多数 P2 编写了最小复现（本地行为测试，断言规格正确行为，失败即复现缺陷）。Astra 自称「实测」的发现均经协调员独立复现确认；静态类发现（R-18、R-19、R-25、R-26）经协调员逐行读码确认；R-20、R-21 的代码路径已确认、真实浏览器时序未验证，标注 UNVERIFIED（时序部分）。协调员另行发现 4 条 Astra 未报告的问题（C-01、C-02、C-03、S-01），均已复现。
0018| 
0019| **Codex 调用记录**：主审查（r1）一次成功，未被 cybersecurity-risk flag 拦截，输出完整覆盖七个重点中的六个半（重点 6 自述未完成注入专项验证）。补充审查 r2 被模型拒绝（拒绝开展注入绕过测试）；按纪律缩短提示词、重述防御 framing 后重试 r2b，模型完成了常规格式/序列化/下载生命周期核查，但仍拒绝公式防护矩阵与可达性分析。两次拒绝均如实记录（`astra_output_r2.txt`、`astra_output_r2b.txt`），未换模型硬闯。重点 6 的专项矩阵由协调员补齐验证（`repro-export-matrix.test.ts`），报告中明确区分审查员结论与协调员结论。
0020| 
0021| ## 2. 总评：不可进入发布冻结
0022| 
0023| | 严重度 | 数量 | 编号 |
0024| |---|---:|---|
0025| | P0 | 7 | R-01 – R-07 |
0026| | P1 | 12 | R-08 – R-15、R-18、R-19、R-21、R-22 |
0027| | P2 | 9 | R-16、R-17、R-20、R-23、R-25、R-26、C-02、C-03、S-01 |
0028| | P3 | 2 | R-24、C-01 |
0029| | **合计** | **30** | Astra 26 条全部 CONFIRMED（无 REJECTED）+ 协调员新增 4 条 |
0030| 
0031| 严重度裁定说明：R-20 由 Astra 的 P1 调整为 P2（竞态窗口仅为文件读取时长，且相同输入的重复点击无害，危害需在读取窗口内改动配置/文件）；R-24 由 P2 调整为 P3（同日重复行整体拒绝是可辩护的 fail-closed 行为，缺陷在重复判定语义误导）。其余严重度与 Astra 一致。R-06、R-07 为设计质疑，经协调员核对规格原文后确认成立（见各条）。
0032| 
0033| **阻断发布的直接理由**（均为已复现的错误结论，非推测）：
0034| 
0035| 1. 完全正确的相邻两次 2:1 拆股被双双判为 `CONFIRMED_INCONSISTENCY`（R-01）。
0036| 2. 拆股与现金分配同日发生时，正确的组合因子 0.49 被判确认不一致（R-02）。
0037| 3. 同一观察区间的两次分配被重复使用同一乘数，可同时误判一致或误判确认（R-03）。
0038| 4. 缺失 session 标签 / 缺失分配金额的记录被过滤后，剩余数据仍可获得 `CONSISTENT`（R-04、R-05），违反计划 §0 第 5 条与项目书 §11。
0039| 5. `INCLUDES_CAPITAL_GAINS` 声明下期望整体偏移一档：正确数据被确认不一致、双计数据被判一致（R-06）。
0040| 6. 已记录拆股仅凭中位数偏差（可由正常市场波动造成）即升级为确定性矛盾（R-07）。
0041| 
0042| 上述问题直接违反项目书 §6.2–§6.5、§11 与计划 §0 的验收要求。按 T013 任务卡验收标准（P0/P1 为 0），**当前候选不可进入 T014 发布冻结**。修复须另开全新会话（任务卡纪律），本报告第 5 节给出修复优先级。
0043| 
0044| ## 3. 七个重点覆盖结论
0045| 
0046| | # | 重点 | 结论 | 主要发现 |
0047| |---|---|---|---|
0048| | 1 | 拆股价格/成交量因子方向 | 基础方向正确；多事件与同日分配场景有核心错误 | R-01、R-02、R-07 |
0049| | 2 | 分红/资本利得双计 | 规范化金额的基本算法正确；观察区间复用与字段语义处理错误 | R-03、R-05、R-06、R-16 |
0050| | 3 | 真实价格冲击误确认拆股 | 无记录封顶正确；有记录时启发式偏差被过度确认 | R-07（R-01 叠加） |
0051| | 4 | UNKNOWN 变 CONSISTENT | 显式未知语义处理正确；过滤丢弃与部分口径未传递导致错误升级 | R-04、R-05、R-08、R-09、R-14、R-22 |
0052| | 5 | row refs/hash 可信度 | 原始字节哈希与物理行号基础正确；文件身份歧义与关键引用遗漏 | R-11、R-12、R-13、R-15 |
0053| | 6 | 导出 HTML/CSV 注入 | HTML/JSON/CSV 结构经验证无注入发现；CSV 公式防护存在覆盖缺口（可达性受限） | S-01（协调员补齐验证，见 §4.27） |
0054| | 7 | 外部网络或持久化 | 产品源码无外联/持久化发现；验收证明范围不足 | R-26 |
0055| 
0056| 重点 6 覆盖说明：Astra r1 完成了导出实现阅读与正常格式往返检查，自述未做注入专项；r2/r2b 两次拒绝专项矩阵。协调员补齐：防护矩阵 68 种组合实测、HTML 敌对字符串端到端测试、CSV 结构往返测试、解析 trim 可达性分析（`repro-export-matrix.test.ts`、`repro-export-guard.test.ts`）。结论见 S-01 与 §4.27 的无发现项。
0057| 
0058| 重点 7 覆盖说明：Astra 静态检索 + 协调员复核（`grep` 全仓 fetch/XHR/WebSocket/storage/cookie/dangerouslySetInnerHTML 均无产品代码命中；`index.html` 无外部资源；`vite.config.ts` 无远程配置；PapaParse 仅以本地文本调用、未启用下载模式）。T012 的 Playwright 网络拦截测试（`tests/privacy/network.spec.ts`）为运行时证据；其证明范围缺口见 R-26。
0059| 
0060| ## 4. 发现明细
0061| 
0062| 状态标记：**CONFIRMED** = 协调员已读码并复现（或静态逐行确认）；**UNVERIFIED** = 尚缺运行环境证据的部分。每条「复现」给出证据文件；复现测试断言规格正确行为，运行失败即缺陷复现，完整日志在 `repro_run_r1.txt`。
0063| 
0064| ### 4.1 R-01 相邻拆股互相污染中位数窗口，正确数据被确认不一致
0065| 
0066| - **严重度**：P0（Astra P0，裁定 P0）｜**状态**：CONFIRMED
0067| - **位置**：`src/core/split-audit.ts:48-61`（窗口切片）、`:129-137`（结论升级）、`:158-177`、`:227-240`；`tests/unit/split-audit.test.ts:191-236`
0068| - **问题**：每个拆股独立用原始前后 5 行算中位数，窗口内其他拆股不隔离、价格/量口径不先统一。已实现的累计因子函数（`:27-36`）无产品路径调用。
0069| - **触发**：价格 100（03-10）→50（03-11）→25（03-12），量 1→2→4；两条 2:1 拆股记录 exDate 03-11、03-12。
0070| - **期望**（§6.2、§6.5、§11）：累计价格因子 1/4、量因子 4，两次转换均正确，不得确认矛盾。
0071| - **实际**：事件 1 后窗中位数 37.5，比例 2.667；事件 2 前窗中位数 75，比例 3；两者均 `CONFIRMED_INCONSISTENCY / SPLIT_FACTOR_MISMATCH`，尽管两个单日比例均为 2。
0072| - **复现**：`repro-r01-r13-r15-splits.test.ts`（Worker 路径）；日志 `R-01 2026-03-11 CONFIRMED_INCONSISTENCY ... ratio is 2.666...`。
0073| - **修复方向**：窗口须按事件边界隔离（前窗止于上一事件、后窗止于下一事件），或先将窗口价格/量统一到事件口径再取中位数；多事件测试须覆盖相邻事件。
0074| 
0075| ### 4.2 R-02 拆股与现金分配同日发生，分配公式未剥离拆股因素
0076| 
0077| - **严重度**：P0｜**状态**：CONFIRMED
0078| - **位置**：`src/core/distribution-audit.ts:97-107`（仅现金组）、`:230-241`、`:252-293`；`src/core/audit.ts:136-143`
0079| - **问题**：`m_observed = F_{t-1}/F_t` 在观察区间含拆股时同时包含拆股因子 `1/r` 与分配因子，分配检查未剥离已知拆股因子。
0080| - **触发**：03-10 Close 100、Adj 49；03-11 Close 49、Adj 49（2:1 拆股 + 现金分配 2，拆股前口径）；同日两条记录。
0081| - **期望**（§6.2、§6.3、§6.5）：组合因子 0.5×0.98=0.49 与观察一致；或口径不可确认时 `INDETERMINATE`。
0082| - **实际**：`mObserved=0.49` 与现金预期 0.98 比较 → `CONFIRMED_INCONSISTENCY`；同一报告 SPLIT 为 `CONSISTENT`，自相矛盾。
0083| - **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`；日志 `R-02 SPLIT CONSISTENT / DISTRIBUTION CONFIRMED_INCONSISTENCY`。
0084| - **修复方向**：分配观察区间 (prevDate, exRowDate] 内的拆股因子须从 `m_observed` 中剥离（或等价地调整理论乘数），拆股记录已在 actions 中可得。
0085| 
0086| ### 4.3 R-03 不同除息日期复用同一观察区间，累计乘数被重复应用
0087| 
0088| - **严重度**：P0｜**状态**：CONFIRMED（两个方向均复现）
0089| - **位置**：`src/core/distribution-audit.ts:97-107`、`:252-253`、`:479-505`；`oracle/reference_math.py:155-167`
0090| - **问题**：多个 exDate 落在同一对价格记录之间时，每个事件复用同一 `F_prev/F_ex` 独立判定，累计链再连乘同一观察值。累计乘数已计算但不参与结论。
0091| - **触发 A（误判一致）**：周五 Adj 98、周一 Adj 100（m=0.98）；周六、周日各一笔分配 2。两事件均得 m=0.98=TOTAL → 均 `CONSISTENT`，累计观察 0.9604；真实组合预期应为 0.96，数据实际只反映一笔分配。
0092| - **触发 B（误判确认，协调员变体）**：周五 Adj 95、周一 Adj 100（m=0.95=1−5/100）；周六分配 2、周日分配 3。两事件分别以 0.98、0.97 判定 → 均 `CONFIRMED_INCONSISTENCY`，而组合因子完全正确。
0093| - **期望**（§6.3「不同日期的调整乘数按日期顺序累计」、§6.5）：同一观察区间只能使用一次；须做区间联合检查（组合 D 对同一 m）或保持 `INDETERMINATE`。
0094| - **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`（触发 A）、`repro-distribution-weekend.test.ts`（触发 B）。
0095| - **修复方向**：按「有效交易区间」分组：映射到同一 (prevRow, exRow) 的事件合并为联合检查，理论乘数连乘后与单次观察比较；累计链与结论须一致。
0096| 
0097| ### 4.4 R-04 缺失 session 标签的记录被删除，剩余记录仍可获得一致结论
0098| 
0099| - **严重度**：P0｜**状态**：CONFIRMED
0100| - **位置**：`src/io/csv.ts:351-365`（label 校验）、`:422-434`（坏行丢弃）；`src/worker/audit.worker.ts:111-119`、`:135-142`；`src/core/session-audit.ts:164-188`
0101| - **问题**：空/非法 session 标签在解析阶段产生 ERROR 并丢弃该行，session 检查看不到被删记录，`unknownBars.length=0`。
0102| - **触发**：日线 03-10 OHLC 100 量 1；intraday 一条 regular（相同值）+ 一条 session 为空。
0103| - **期望**（§6.4、§6.5、§11、计划 §0.5）：标签缺失不得给出 regular-session 已验证结论。
0104| - **实际**：同一报告 `SESSION CONSISTENT` + `VALIDATION CONFIRMED_INCONSISTENCY / SESSION_LABEL_MISSING`。
0105| - **复现**：`repro-r04-r08-r10-r17-sessions.test.ts`（Worker 路径）。
0106| - **修复方向**：解析/验证丢弃的 intraday 行须以「未知标签存在」的形式传递给 session 检查（按 symbol+sessionDate 记录被删行数），或 session 检查接收 issues 并对受影响日期降为 `INDETERMINATE`。同类问题见 R-05。
0107| 
0108| ### 4.5 R-05 同日分配金额缺失时，剩余分配仍可被判一致
0109| 
0110| - **严重度**：P0｜**状态**：CONFIRMED
0111| - **位置**：`src/core/validate.ts:126-147`；`src/worker/audit.worker.ts:112-119`、`:135-142`；`src/core/distribution-audit.ts:255-262`、`:284-293`
0112| - **问题**：金额缺失的行动记录被 `validateActions` 删除，分配核心的 `missingAmount` 检查（`:262`）在 Worker 路径成为死代码。
0113| - **触发**：03-09 两条 cash_dividend：金额 2 与金额缺失；价格因子 m=0.98。
0114| - **期望**（§6.3、§6.5）：同日总额未知 → `INDETERMINATE`。
0115| - **实际**：`DISTRIBUTION CONSISTENT`（总额按 2 判定），分配 finding 未提及同日另一笔金额未知记录。
0116| - **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`（Worker 路径）。
0117| - **修复方向**：同 R-04：被删行动记录须按 symbol+exDate 传递「金额未知」标记进分配检查。
0118| 
0119| ### 4.6 R-06 已含资本利得的原始 Dividends 金额被再次加上 Capital Gains（设计质疑）
0120| 
0121| - **严重度**：P0（设计质疑，行为已复现）｜**状态**：CONFIRMED
0122| - **位置**：`src/core/distribution-audit.ts:118-134`（解释构造）、`:230-241`、`:255-258`；`src/io/csv.ts:405-418`；`tests/unit/distribution-audit.test.ts:195-220`
0123| - **问题**：`cash_dividend` 金额恒被当作纯普通现金。`INCLUDES_CAPITAL_GAINS` 声明下，若 cash_dividend 记录承载供应商 Dividends 字段原始值（已含资本利得），解释整体偏移一档：ORDINARY_ONLY=4.20、TOTAL=7.20、DOUBLE_COUNT=10.20。
0124| - **触发**：前收盘 100；cash_dividend 4.20（=普通 1.20+资本利得 3.00）、capital_gain 3.00；`TOTAL_RETURN_ADJUSTED + INCLUDES_CAPITAL_GAINS`。
0125| - **期望**（§6.3：比较「只用 Dividends」与「Dividends 再加 Capital Gains」；计划 §0.7：禁止未确认字段语义就机械相加；DATA_DICTIONARY：「Combine same-date cash distributions under the declared semantics」）：总分配计一次的预期为 0.958。
0126| - **实际**：前日 Adj 95.8（m=0.958，正确）→ `CONFIRMED_INCONSISTENCY / CAPITAL_GAIN_NOT_ADJUSTED`；前日 Adj 92.8（m=0.928，供应商双计）→ `CONSISTENT`。两个方向均错。
0127| - **裁定依据**：已知设计决定「TOTAL_RETURN 期望恒为总分配计一次、字段语义只影响机制/code」仅在 cash_dividend 已被规范化为纯普通金额时成立；规格与数据字典未建立该规范化契约（字典将 cash_dividend 定义为普通现金，但未要求用户对含资本利得的源字段先行拆分，UI 亦无此说明），且字典明文要求按声明语义合并。故按 §6.3 的供应商字段框架判定为缺陷。
0128| - **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`（双向）。
0129| - **修复方向**：`INCLUDES_CAPITAL_GAINS` 时由 cash_dividend 总额减去资本利得得普通金额（结果为负或矛盾时 `INDETERMINATE`）；或正式收紧输入契约（记录必须为规范化普通金额）并在 UI/文档中明示拆分义务、增加一致性校验。二选一须由修复会话按规格定夺并同步测试。
0130| 
0131| ### 4.7 R-07 已记录拆股的中位数偏差被直接升级为确定性矛盾（设计质疑）
0132| 
0133| - **严重度**：P0（设计质疑，行为已复现）｜**状态**：CONFIRMED
0134| - **位置**：`src/core/split-audit.ts:129-137`、`:166-177`、`:213-215`；`src/core/audit.ts:87-92`；`tests/unit/split-audit.test.ts:161-170`
0135| - **问题**：有行动记录时，仅凭窗口中位数比值超出容差即 `CONFIRMED_INCONSISTENCY`，即使窗口只有前后各一个价格点。
0136| - **触发**：拆股 2:1，价格 100→60（拆股叠加真实上涨），量 1→2。比例 1.667 → `CONFIRMED_INCONSISTENCY`。协调员变体：后窗收盘 50,52,55,58,60（中位数 55，比例 1.818，残差 9.09%>8%），量完全支持 → 仍 `CONFIRMED_INCONSISTENCY`。
0137| - **期望**（§6.1「任何容差只用于标记支持/不支持，不把市场价格的自然波动解释成数学恒等式」；§6.2 将中位数比值定义为假设检验统计量；§6.5 CONFIRMED 须为确定性公式违反、启发式不得升级）：市场波动是合理解释时至多 `SUSPECTED_ANOMALY`。
0138| - **实际**：`split-audit.ts:132` 无条件升级；同文件 `:215` 的替代解释文本自认市场变化可影响中位数。
0139| - **复现**：`repro-split-rally.test.ts`（含平坦后窗 CONSISTENT 对照组）。
0140| - **修复方向**：须确立确认标准：中位数偏差本身只支持 SUSPECTED；CONFIRMED 需确定性证据（如同一价格双口径数据直接矛盾、或偏差大到市场波动不可解释并有规格依据的阈值）。现有单测（`split-audit.test.ts:161-170`）固化了旧判据，须同步修订。
0141| 
0142| ### 4.8 R-08 UNKNOWN 价格或成交量口径未约束 session 一致状态
0143| 
0144| - **严重度**：P1｜**状态**：CONFIRMED
0145| - **位置**：`src/core/session-audit.ts:100-119`、`:176-197`；`src/core/types.ts:99-108`；`tests/unit/session-audit.test.ts:144-155`
0146| - **问题**：session 结论完全忽略 `priceBasis`/`volumeBasis`，默认全 UNKNOWN 配置下仍返回 `CONSISTENT`。
0147| - **期望**（计划 §0.5：未知价格/成交量口径不得判为 CONSISTENT；§6.5）：保留数值相符的条件性观察，结论降为 `INDETERMINATE`。
0148| - **实际**：默认配置 Worker 实测 `SESSION CONSISTENT`；现有单测以默认 UNKNOWN 配置断言一致，固化了该行为。
0149| - **复现**：`repro-r04-r08-r10-r17-sessions.test.ts`。
0150| 
0151| ### 4.9 R-09 分配检查不考虑未知价格口径
0152| 
0153| - **严重度**：P1｜**状态**：CONFIRMED
0154| - **位置**：`src/core/distribution-audit.ts:175-241`、`:270-293`、`:401-432`
0155| - **问题**：`D/P_prev` 计算不检查价格口径声明；Adj Close 与 Dividends 语义已知即可无条件 `CONSISTENT`。价格口径（拆股调整与否）影响 P_prev 与每股金额的同口径性。
0156| - **触发**：AA-04 型输入，`priceBasis=UNKNOWN`、其余已声明 → `DISTRIBUTION CONSISTENT`。
0157| - **期望**（§6.3、§6.5、计划 §0.5）：未知价格口径下保留条件性算术结果，不作无条件一致判定。
0158| - **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`。
0159| 
0160| ### 4.10 R-10 亚毫秒时间戳排序丢失精度，正确日线被判不一致
0161| 
0162| - **严重度**：P1｜**状态**：CONFIRMED
0163| - **位置**：`src/io/csv.ts:39`（时间戳正则允许任意小数位）、`:368-378`；`src/core/session-audit.ts:62-75`、`:89-96`；`oracle/reference_math.py:211-227`
0164| - **问题**：排序经毫秒精度 `Date.parse`，亚毫秒级不同时刻被视为同一时刻后按物理行号打破平局。
0165| - **触发**：日线 Open 100 / Close 110；intraday 倒序输入 `.0002Z`（110）与 `.0001Z`（100）。`Date.parse` 两者同为 1773144000000 → 聚合 Open 110、Close 100 → `CONFIRMED_INCONSISTENCY`。Python oracle 的 `fromisoformat` 可区分微秒。
0166| - **期望**（§6.4）：按真实时刻排序，较早 bar 提供 Open。
0167| - **复现**：`repro-r04-r08-r10-r17-sessions.test.ts`。
0168| - **修复方向**：以字符串规范化比较时间戳（同偏移规范化 + 小数位补齐比较）或限制小数位并对超精度输入降为 `INDETERMINATE`；不得静默按行号排序。
0169| 
0170| ### 4.11 R-11 文件同名时 RowRef 无法唯一对应 SHA-256
0171| 
0172| - **严重度**：P1｜**状态**：CONFIRMED
0173| - **位置**：`src/core/types.ts:136-140`；`src/core/evidence.ts:341-350`；`src/ui/App.tsx:108-113`；`src/worker/audit.worker.ts:122-131`；`src/io/export.ts:47-54`
0174| - **问题**：不同角色文件可同名（如两份 `same.csv`），RowRef 仅存 `{file,row}`，无法唯一映射到 manifest 的哈希条目；`lookupIssueRow` 还优先匹配价格文件，可能把验证问题关联到另一角色数据。
0175| - **实际**：manifest 两条 `same.csv` 哈希不同；证据同时出现 `SPLIT.ACTION_RECORD same.csv:2` 与 `SPLIT.PRICE_FACTOR same.csv:2`，不可区分。
0176| - **期望**（§7.4、§11「100% findings 能映射到原始文件哈希和行号」、计划 §0.4）：行引用须唯一对应来源文件。
0177| - **复现**：`repro-r11-r12-r14-traceability.test.ts`。
0178| - **修复方向**：保留 RowRef 二元组设计，但须保证文件身份唯一（Worker 层对同名文件按角色消歧命名并同步 manifest，或 RowRef 文件标识改用角色限定名）。
0179| 
0180| ### 4.12 R-12 session finding 丢失日线来源及未知标签来源
0181| 
0182| - **严重度**：P1｜**状态**：CONFIRMED
0183| - **位置**：`src/core/session-audit.ts:201-227`、`:229-241`、`:280-291`；`src/core/evidence.ts:301-330`
0184| - **问题**：底层检查保存 `dailyRowRef`、`unknownRowRefs`，但 finding 证据组装未传递；日线引用仅在双轨不匹配确认时添加。
0185| - **触发**：regular bar 与日线相同 + 一条显式 unknown bar → `INDETERMINATE`，全部 rowRefs 仅 `intraday.csv:2`，缺 `prices.csv:2` 与 `intraday.csv:3`。
0186| - **期望**（§7.4、§11）：被比较的日线与导致无法判断的未知标签均可回溯到原始行。
0187| - **复现**：`repro-r11-r12-r14-traceability.test.ts`。
0188| 
0189| ### 4.13 R-13 双口径 UNKNOWN 的拆股 finding 丢失观察价格来源
0190| 
0191| - **严重度**：P1｜**状态**：CONFIRMED
0192| - **位置**：`src/core/split-audit.ts:140-155`、`:179-194`；`src/core/evidence.ts:88-94`、`:141-161`
0193| - **问题**：`addSideEvidence` 在缺 `expectedRatio`/`supported`（UNKNOWN 口径）时直接返回，已计算的观察比例及其价格行引用不进入证据；hypothesis 文本仍报告比例 2。
0194| - **实际**：默认 UNKNOWN 配置下 `INDETERMINATE` 状态正确，但全部引用仅 `actions.csv:2`，观察变化不可追溯。
0195| - **期望**（§6.2 UNKNOWN 只报告观察变化；§7.4、§11 可追溯）：观察值须带价格行引用。
0196| - **复现**：`repro-r01-r13-r15-splits.test.ts`。
0197| 
0198| ### 4.14 R-14 验证错误统一映射为确定性矛盾，混淆输入不足和公式违反
0199| 
0200| - **严重度**：P1｜**状态**：CONFIRMED
0201| - **位置**：`src/core/evidence.ts:386-395`；`src/io/csv.ts:112-119`、`:351-365`、`:443-454`；`tests/unit/audit.test.ts:207-257`
0202| - **问题**：所有 `ERROR` 级验证问题无条件映射 `CONFIRMED_INCONSISTENCY`，不区分数据公式矛盾（INVALID_OHLC、重复行）与输入不足/不可处理（缺失标签、缺失金额、FILE_TOO_LARGE、INVALID_UTF8、解析结构错误）。
0203| - **实际**：缺失 session 标签一例即令 `summary.CONFIRMED_INCONSISTENCY=1`；`FILE_TOO_LARGE` 亦映射为确认不一致。
0204| - **期望**（§6.5、§11）：确认不一致须有明确口径、充分输入与确定性公式违反；输入不足类应为 `INDETERMINATE`（或独立的输入错误呈现，不进入公式违反计数）。
0205| - **复现**：`repro-r11-r12-r14-traceability.test.ts`（Worker 摘要 + FILE_TOO_LARGE 单元路径）。
0206| 
0207| ### 4.15 R-15 非交易日拆股的声明日期被替换为下一价格日期
0208| 
0209| - **严重度**：P1｜**状态**：CONFIRMED
0210| - **位置**：`src/core/split-audit.ts:339-345`、`:376-395`；`src/core/evidence.ts:88-94`、`:141-154`、`:173-184`
0211| - **问题**：锚定跳变的已记录拆股以首个可观察交易日 `current.date` 作为 finding `eventDate`，文本写为「declares a 2:1 split effective 2026-03-09」，而行动记录 exDate 为周六 2026-03-07；原检查被去重后声明日期不再保留。
0212| - **期望**（§6.2、§7.4、计划 §0.4）：保留原始 exDate，首次观察日期另行区分。
0213| - **复现**：`repro-r01-r13-r15-splits.test.ts`。
0214| 
0215| ### 4.16 R-16 分配累计链中断后，理论累计乘数错误重新开始
0216| 
0217| - **严重度**：P2｜**状态**：CONFIRMED
0218| - **位置**：`src/core/distribution-audit.ts:482-505`
0219| - **问题**：`state.theoretical.get(kind) ?? new Decimal(1)` 将「从未初始化」与「已中断（存 undefined）」混同，理论链在缺口后从 1 重启；观察链正确保持 undefined。
0220| - **实际**：首笔缺前收盘、次笔可算时，`cumulativeObserved=undefined` 而 `cumulativeTheoretical=0.98`。累计值目前未进入 finding 文本，故低于直接错误判定；但与 R-03 的修复相关，累计语义须先正确。
0221| - **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`。
0222| 
0223| ### 4.17 R-17 session 证据文本可能与实际比较结果相反
0224| 
0225| - **严重度**：P2｜**状态**：CONFIRMED
0226| - **位置**：`src/core/session-audit.ts:187-197`、`:216-227`；`src/core/evidence.ts:281-298`
0227| - **问题**：`SESSION.ALL_AGGREGATE` 文本仅按 `allMatchesDaily` 选择，匹配时无条件声称 regular-only 不匹配。
0228| - **触发**：regular bar 与 post bar（量 0）使双轨均与日线相符 → `CONSISTENT`，证据却写「while the regular-only aggregation differs」，与同 finding 的 hypothesis 矛盾。
0229| - **复现**：`repro-r04-r08-r10-r17-sessions.test.ts`。
0230| 
0231| ### 4.18 R-18 分配累计和跳变 oracle 存在独立性及一致性覆盖缺口
0232| 
0233| - **严重度**：P1｜**状态**：CONFIRMED（静态逐行确认）
0234| - **位置**：`oracle/reference_math.py:86-113`、`:116-141`、`:145-195`；`src/core/split-audit.ts:330-337`；`tests/unit/distribution-audit.test.ts:335-375`；`tests/unit/oracle-parity.test.ts:33-39`
0235| - **问题**：① oracle 累计拆股因子跨全部 symbol 共用（两 symbol 各一拆股时累计量因子得 6）；② 只计算第一笔拆股窗口；③ 跳变候选用单日比例 + `math.log(float)`，TS 用 Decimal 窗口中位数，统计量不同；④ oracle 不计算累计分配乘数，单测以 TS Decimal 连乘 oracle 单笔结果代替独立重算。
0236| - **期望**（§6.1–§6.3、§11；计划 §6.2：对拆股因子、分配乘数、session 聚合独立计算）：oracle 按相同数学定义、按 symbol 独立重算。
0237| - **影响**：R-03 类区间复用错误无法被 oracle 对照排除。
0238| 
0239| ### 4.19 R-19 固定 fixture 的验收断言不足以排除额外错误确认
0240| 
0241| - **严重度**：P1｜**状态**：CONFIRMED（静态逐行确认）
0242| - **位置**：`tests/unit/audit.test.ts:72-124`；`tests/unit/split-hypothesis.test.ts:230-256`；`scripts/verify-fixtures.mjs:71-100`
0243| - **问题**：核心断言为 `findings.some(status === expectedStatus)`，期望状态存在即通过；仅 AA-03/06/08 有分类级附加约束。1000 例扰动测试以空行动集合直接调 `detectSplitHypotheses`，不经 Worker、验证过滤与报告组装。
0244| - **期望**（§11：clean/unknown 负例错误确认为 0）：断言须覆盖完整报告（预期状态集合 + 错误确认计数为 0）。
0245| - **影响**：R-04、R-05 型「预期状态与错误状态共存」可穿过现有门禁。
0246| 
0247| ### 4.20 R-20 Worker 并发运行的请求身份分配晚于异步文件读取
0248| 
0249| - **严重度**：P2（Astra P1，裁定 P2）｜**状态**：代码路径 CONFIRMED，浏览器时序 UNVERIFIED
0250| - **位置**：`src/ui/App.tsx:103-134`、`:136-148`、`:213-218`；`tests/e2e/audit-flow.spec.ts:165-190`
0251| - **问题**：`runAudit` 先 `await slot.file.arrayBuffer()` 读全部文件，之后才生成 requestId、写 `currentRequestIdRef`、进入 running 阶段。两次点击的胜负由读取完成顺序而非点击顺序决定；读取期间 Run 按钮仍可用、无取消入口。现有 E2E 双击同配置，无法证明最后发起者获胜。
0252| - **裁定理由**：窗口仅为文件读取时长；相同输入重复点击结果一致；Worker 消息已有 requestId 陈旧过滤。危害需在窗口内改动文件/配置，故 P2。
0253| - **修复方向**：点击时即分配 requestId/运行代次并进入 running 态，读取完成后校验代次再发送。
0254| 
0255| ### 4.21 R-21 导入界面异步读取可能覆盖已选择的其他文件
0256| 
0257| - **严重度**：P1｜**状态**：代码路径 CONFIRMED，浏览器时序 UNVERIFIED
0258| - **位置**：`src/ui/ImportWizard.tsx:59-62`、`:86-90`；`src/ui/App.tsx:86-90`；`tests/privacy/perf.spec.ts:43-50`
0259| - **问题**：`handleFile` 在 `await slotFromFile` 后以渲染期 `slots` 快照整体写回；两次导入在首个 `file.text()` 完成前启动时，后完成者覆盖先完成者的角色槽位。`importReady` 不检查其他文件是否仍在加载，可选 intraday 可被静默丢失后直接审计。perf 测试注释已记录同类时序问题并以等待规避。
0260| - **期望**（§7.4、§11）：实际审计输入与 manifest 须对应用户选择的文件集合。
0261| - **修复方向**：函数式状态更新（基于最新 slots 合并单角色），并以加载中状态禁用继续/运行。
0262| 
0263| ### 4.22 R-22 取消可选字段映射后，CSV 解析仍自动使用该字段
0264| 
0265| - **严重度**：P1｜**状态**：CONFIRMED
0266| - **位置**：`src/ui/ImportWizard.tsx:92-99`、`:157-166`；`src/ui/App.tsx:115-119`；`src/io/csv.ts:146-148`、`:391-401`
0267| - **问题**：UI 选 `(none)` 删除映射键，解析器将缺失映射键解释为按标准列名自动匹配。用户明确不使用 `adj_close` 列时，解析仍读取该列并可得出分配一致结论。映射类型无「显式不映射」的表达（传空字符串会触发 MISSING_REQUIRED_COLUMN）。
0268| - **期望**（§6.3、§6.5、§7.4）：用户声明不使用某列时，相关计算按缺失处理。
0269| - **复现**：`repro-r22-r23-r24-input.test.ts`（`adjClose=98` 仍被读取）。
0270| 
0271| ### 4.23 R-23 CSV 表头预览与实际解析规则不一致
0272| 
0273| - **严重度**：P2｜**状态**：CONFIRMED
0274| - **位置**：`src/ui/ImportWizard.tsx:44-55`、`:64-72`；`src/io/csv.ts:52-86`、`:200-203`
0275| - **问题**：预览以逗号直拆首物理行，带引号逗号表头（`"Closing, Price"`）被拆成两列，用户无法在映射下拉中选择真实完整表头；跨行表头同理。
0276| - **复现**：`repro-r22-r23-r24-input.test.ts`（预览 8 列 vs 解析器 7 列）。
0277| 
0278| ### 4.24 R-24 无效价格行先占用唯一键，后续有效记录也被删除
0279| 
0280| - **严重度**：P3（Astra P2，裁定 P3）｜**状态**：CONFIRMED（行为）
0281| - **位置**：`src/core/validate.ts:56-68`、`:78-91`；`tests/unit/validate.test.ts:64-69`
0282| - **问题**：去重集合在 OHLC/量/货币校验前写入：首行（零价）注册日期后被拒，次行（有效）被判 `DUPLICATE_SYMBOL_DATE`，两行均不保留；货币集合同理。
0283| - **裁定理由**：同 symbol+date 双行本身构成输入歧义，整体拒绝是可辩护的 fail-closed；缺陷在于次行被描述为「重复」而首行实际已被拒绝，证据语义误导，且未明示「该日期无记录被采用」。
0284| - **复现**：`repro-r22-r23-r24-input.test.ts`（`valid=0`，issues 含 `DUPLICATE_SYMBOL_DATE@3`）。
0285| 
0286| ### 4.25 R-25 性能验收没有证明 250,000 条 intraday 均进入审计
0287| 
0288| - **严重度**：P2｜**状态**：CONFIRMED（静态确认）
0289| - **位置**：`tests/privacy/perf.spec.ts:41-61`、`:94-108`；`src/core/session-audit.ts:301-330`（每组一个 check）
0290| - **问题**：以 `2500 findings` 作为 250k 行参与计算的证明，但 finding 数由 symbol+日期分组数决定：2500 日各 1 条与各 100 条均得 2500。测试未断言 manifest `rowCount` 或验证丢弃数。`error-box` 为空不能排除报告内过滤。
0291| - **说明**：不质疑 min-of-3 口径，不表示实际性能违反阈值；仅证明力不足。
0292| 
0293| ### 4.26 R-26 隐私验收的证明范围小于项目书要求
0294| 
0295| - **严重度**：P2｜**状态**：CONFIRMED（静态确认；未发现产品实际违规）
0296| - **位置**：`scripts/verify-privacy.mjs:11`、`:28-45`；`tests/privacy/storage.spec.ts:17-37`；`tests/privacy/network.spec.ts:19-48`
0297| - **问题**：静态针集仅 5 个字符串（localStorage/sessionStorage/indexedDB/sendBeacon/analytics），不含 fetch/XHR/WebSocket/EventSource/cookie/Cache API；运行时存储检查仅终态的 local/session/IndexedDB，未覆盖 Cookie 与 Cache API（含 Worker 可用的 Cache API）及全过程持久化。网络测试本身较强（路由守卫拦截并计数外部请求、覆盖导入→审计→三导出）。
0298| - **期望**（§11、§12）：零外部请求、零遥测、零持久化源数据的证明须覆盖上述机制。
0299| 
0300| ### 4.27 S-01 CSV 公式防护覆盖缺口（协调员补齐验证；重点 6）
0301| 
0302| - **严重度**：P2｜**状态**：CONFIRMED（函数级缺口 + 可达性分析）
0303| - **位置**：`src/io/export.ts:126-160`（`FORMULA_LEAD_CHARS`、`guardFormulaLead`、`csvField`）
0304| - **实测矩阵**（68 种组合：17 种前缀 × `= + - @`）：已防护 20 种（无前缀、空格、制表符、CR、制表+空格）；未防护 48 种：LF、VT(0x0B)、FF(0x0C)、空格+CR、空格+LF、NBSP、EM SPACE、IDEOGRAPHIC SPACE、BOM、ZWSP、SOH(0x01)、US(0x1F) 各 ×4。空格+CR/LF 混合前缀甚至绕过现有空格/制表剥离逻辑。
0305| - **可达性**：CSV 解析对单元格 `trim()`（`src/io/csv.ts` CsvRecord.optional），空白类前缀（空格、制表、CR、LF、VT、FF、NBSP、EM SPACE、IDEOGRAPHIC SPACE、BOM）在 symbol 等字段到达导出前已被剥离；控制字符（0x00–0x08、0x0E–0x1F）与 ZWSP 不被 trim，实测 symbol `\x01=EVIL` 完整通过解析且 `csvField` 未防护。字段首位用户文本仅 symbol（symbol 列与 hypothesis 首词）；其余字段为枚举、固定文本或内部生成值。
0306| - **风险裁定**：主流电子表格（Excel/Sheets/LibreOffice）仅在可选前导空格/制表（及 OWASP 所列 CR）后以 `= + - @` 开头时按公式求值；LF/VT/FF/Unicode 空白/控制字符/ZWSP 前缀的单元格按文本处理，未证明显式公式执行路径。故定 P2 纵深防御缺口：§12「等公式起始字符」要求防护对前缀类稳健，且防护函数作为导出面不应依赖解析层 trim 的偶然覆盖。
0307| - **复现**：`repro-export-matrix.test.ts`、`repro-export-guard.test.ts`；日志 `repro_export_matrix_run.txt`。
0308| - **修复方向**：防护判定前剥离全部 Unicode 空白、零宽与控制字符前缀（或等价地：首个非空白/非控制字符为公式字符即加引号前缀），并补矩阵单测。
0309| - **重点 6 无发现项（已验证）**：HTML 全部动态字符串经 `escapeHtml`（& < > " '），敌对 symbol `"><svg onload=alert(1)>` 与文件名 `x"><script>...` 端到端测试无原始标记泄漏、无外部引用；JSON 经 `JSON.stringify` 结构安全且确定性；CSV 引用/加倍完整，敌对文件名（引号+逗号+换行）下 12 列往返稳定（逗号分隔）；`exportFileName` 字符处理与 Blob 下载生命周期正常（Astra r2b 亦确认）。
0310| 
0311| ### 4.28 C-01 连续两次减半产生两条重叠的拆股假设 finding（协调员新增）
0312| 
0313| - **严重度**：P3｜**状态**：CONFIRMED
0314| - **位置**：`src/core/split-audit.ts:330-472`（`buildHypothesis` 逐日锚定、无跨日合并）
0315| - **问题**：价格 100→50→25（连续两日减半）产生两条候选 4:1 的 `SUSPECTED_ANOMALY` finding（eventDate 03-09、03-10），窗口证据高度重叠，同一价格路径被双重计数。状态封顶正确（未误确认），缺陷在 finding 粒度与摘要计数膨胀。协调员初版变体（100→70→50）被对数守卫正确抑制为一条，精确减半变体因平局（单日比值与候选/无跳变等距）双双通过。
0316| - **复现**：`repro-hypothesis-duplicates.test.ts`。
0317| 
0318| ### 4.29 C-02 未加引号字段内的引号字符导致整文件被拒（协调员新增）
0319| 
0320| - **严重度**：P2｜**状态**：CONFIRMED
0321| - **位置**：`src/io/csv.ts:52-86`（`scanRecords`）、`:200-203`（记录数一致性检查）
0322| - **问题**：物理行扫描将未加引号字段内的 `"` 一律视为引号开关，与 PapaParse 的字段起始引号语义不一致；symbol `AB"CD` 使扫描记录数与解析记录数不一致，整文件以 `PARSE_STRUCTURE_MISMATCH` 拒绝、0 行可用。fail-closed（不产生错误结论），但可读文件被整体拒绝，且错误信息指向结构不一致而非具体行。
0323| - **复现**：`repro-csv-quote-scan.test.ts`（`rows=0 issues=["PARSE_STRUCTURE_MISMATCH"]`）。
0324| - **修复方向**：扫描器按 CSV 语义仅在字段起始处识别引号（与 PapaParse 一致），或不一致时降级为逐行物理行号的保守模式而非整文件拒绝。
0325| 
0326| ### 4.30 C-03 极端十进制指数使证据字符串化膨胀或挂起（协调员新增）
0327| 
0328| - **严重度**：P2｜**状态**：CONFIRMED
0329| - **位置**：`src/io/csv.ts:313-334`（十进制解析）、`src/core/decimal.ts:9-11`（`decimalToString` 定点序列化）；单字段长度无上限（`src/core/types.ts:110-116` 仅有行数/文件字节上限）
0330| - **问题**：`1e999999` 通过十进制正则且有限，`decimalToString` 定点展开为 1,000,000 字符（实测）；`1e999999999` 的字符串化 10 秒未完成（超时终止）。含极端指数的 Adj Close/OHLC 经 session 聚合文本、分配 F 值证据等路径进入报告生成，Worker 将长时间占用（UI 取消可终止 Worker 恢复，但审计无法完成）。拆股分子/分母超长数字串同理进入证据文本。
0331| - **期望**（§6.1 数值约定、§11 性能门槛的稳健性）：数值域须有界，超界输入以验证错误拒绝而非挂起。
0332| - **复现**：`repro-decimal-exponent.test.ts`（长度 1000000）、`repro_decimal_hang.txt`（10s 超时）。
0333| - **修复方向**：解析层限制指数范围与字段长度（如 |exponent| ≤ 30、字段 ≤ 64 字符），超界报 `INVALID_NUMBER`；或序列化改用科学计数法有界形式。
0334| 
0335| ## 5. 已查无发现项（避免误报）
0336| 
0337| 以下路径经 Astra 与协调员双重核查未发现缺陷：
0338| 
0339| - **拆股基础方向**：`ratio=num/den`、价格因子 `1/r`、量因子 `r`、反向拆股、UNADJUSTED 观察比值方向、SPLIT_ADJUSTED 预期 1、候选集冻结 12 项、无记录封顶 `SUSPECTED_ANOMALY`、价格相符量反驳降 SUSPECTED（既定决定）均正确。
0340| - **分配语义组合**：Adj Close UNKNOWN/PROVIDER_DEFINED、Dividends 语义 UNKNOWN、unknown 现金、返还资本均保持 `INDETERMINATE`；小额资本利得下 TOTAL 匹配优先（既定决定）；无「对原始 Adj Close 再次调整写回」路径，原始数据不被修改。
0341| - **数值与容差**：价格/金额由字符串直构 Decimal（精度 28、ROUND_HALF_EVEN，与 oracle 一致）；量与拆股比例由整数字符串构 BigInt；相对容差 `.lte()` 边界包含（8% 下 107.99/108/108.01 实测 true/true/false）；零量除零有防护；负量/非整数/零负价有拒绝路径。
0342| - **追溯基础**：SHA-256 对原始字节计算（Worker 字节载荷，`new Uint8Array(bytes)` 副本入 WebCrypto）；BOM/CRLF/引号内换行/空行/尾随换行组合下物理起始行实测正确（价格行 2、4，行动行 2、5）；manifest 字节数与独立哈希一致；八 fixture 两次 findings 序列化字节一致；核心不读时钟（createdAt 注入）、不导入 oracle。
0343| - **导出格式**：JSON 固定键序、可选键省略、`raw_data_modified:false`；HTML 自包含内联样式、无脚本无外部资源；CSV CRLF + 引用加倍，普通中文/引号/逗号/换行往返正确；下载名不继承导入文件名。
0344| - **隐私静态面**：产品源码无 fetch/XHR/WebSocket/EventSource/sendBeacon/localStorage/sessionStorage/IndexedDB/Cache/cookie 调用，无远程字体/CDN/分析 SDK（证明范围缺口见 R-26）。
0345| - **Worker 正常路径**：进度单调（10→95），requestId 陈旧过滤，取消终止并重建 Worker，异常收敛为 `AUDIT_FAILED`。
0346| 
0347| ## 6. 修复优先级建议（供修复会话，T013 不改源码）
0348| 
0349| 1. **先修 P0 的状态错误**：R-04/R-05 的「被删记录须传递未知标记」（同一机制修复两条）；R-03 区间联合检查；R-01 窗口隔离；R-02 拆股因子剥离。
0350| 2. **设计裁定两项**：R-06 输入契约（语义化合并 vs 规范化契约）与 R-07 确认标准（中位数偏差的确认门槛）须先定规格口径再改代码，并同步修订固化旧行为的单测（`split-audit.test.ts:161-170`、`session-audit.test.ts:144-155`、`distribution-audit.test.ts:195-220`）。
0351| 3. **P1 传递与追溯**：R-08/R-09 口径传递、R-11 文件身份唯一、R-12/R-13 证据引用补全、R-14 验证状态分级、R-15 exDate 保留、R-22 显式不映射、R-21 导入竞态。
0352| 4. **门禁补强**：R-18 oracle 按 symbol 独立重算（含累计分配、窗口统计量对齐）、R-19 fixture 全报告断言（错误确认计数为 0）、R-25 性能证明改断言 manifest 行数、R-26 隐私针集与运行时覆盖补全。
0353| 5. **P2/P3 随批**：R-16、R-17、R-20、R-23、R-24、C-01、C-02、C-03、S-01。
0354| 
0355| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试作为回归集（修复后各 repro 断言应转绿）。
0356| 
0357| ## 7. 证据索引
0358| 
0359| | 文件 | 内容 |
0360| |---|---|
0361| | `evidence/review/astra_prompt_r1.md` | 主审查提示词（入库） |
0362| | `evidence/review/astra_output_r1.txt` | 主审查完整输出原文（534,701 字节） |
0363| | `evidence/review/astra_final_r1.md` | 主审查最终答复提取件 |
0364| | `evidence/review/astra_prompt_r2.md` / `astra_output_r2.txt` | 重点 6 补充提示词与模型拒绝原文 |
0365| | `evidence/review/astra_prompt_r2b.md` / `astra_output_r2b.txt` / `astra_final_r2b.md` | 缩短重试提示词、输出原文与最终答复提取件（部分核查） |
0366| | `evidence/review/vitest.repro.config.ts` | 复现测试运行配置 |
0367| | `evidence/review/repro-r01-r13-r15-splits.test.ts` | R-01、R-13、R-15 |
0368| | `evidence/review/repro-r02-r03-r05-r06-distributions.test.ts` | R-02、R-03、R-05、R-06、R-09、R-16 |
0369| | `evidence/review/repro-distribution-weekend.test.ts` | R-03 误判确认方向 |
0370| | `evidence/review/repro-split-rally.test.ts` | R-07（含对照组） |
0371| | `evidence/review/repro-r04-r08-r10-r17-sessions.test.ts` | R-04、R-08、R-10、R-17 |
0372| | `evidence/review/repro-r11-r12-r14-traceability.test.ts` | R-11、R-12、R-14 |
0373| | `evidence/review/repro-r22-r23-r24-input.test.ts` | R-22、R-23、R-24 |
0374| | `evidence/review/repro-export-guard.test.ts`、`repro-export-matrix.test.ts` | S-01 矩阵与可达性、HTML/CSV 结构验证 |
0375| | `evidence/review/repro-csv-quote-scan.test.ts` | C-02 |
0376| | `evidence/review/repro-decimal-exponent.test.ts`、`repro_decimal_hang.txt` | C-03 |
0377| | `evidence/review/repro-hypothesis-duplicates.test.ts` | C-01 |
0378| | `evidence/review/repro_run_r1.txt` | 复现全量运行日志（28 个缺陷断言失败、对照组通过） |
0379| | `evidence/review/repro_export_matrix_run.txt` | 重点 6 矩阵运行日志 |
0380| | `evidence/review/base_typecheck.txt`、`base_unit_tests.txt`、`base_validate_rerun.txt` | 基线门禁日志 |
0381| 
0382| 未验证事项（如实记录）：真实浏览器生产构建的网络/持久化运行时行为（T012 已有 Playwright 证据，本轮未重跑 e2e）；R-20/R-21 的浏览器真实时序；50k/250k 浏览器端性能实测；第三方依赖逐行审阅（仅静态检索网络/存储 API）；不同浏览器引擎对亚毫秒时间戳的行为一致性。
````

## 05_code_review/REVIEW_REPORT_R10.md
SHA-256: 2f27a8429b3d9a1902e0a5bc52ee68eb1a328fed0e271d1d2d814a72b1dedfb5
Bytes: 29091
Lines: 163

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 10）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `116c193`（分支 `p048-r10`；fix-9 两 commit 已合并：`ea917e1`、`40b9ae4`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——本轮单次调用 exit 0 完整产出最终答复（R9 的 workspace credits 耗尽已恢复），未被 cybersecurity-risk flag 拦截。Astra 裁定：F-01/F-02/F-03/F-05/F-06 FIXED、F-04/K-03 PARTIALLY_FIXED；新发现 E-01–E-04（P1×2、P2×2）。协调员逐条读码核实并以本地行为测试独立复现全部四条（E-01 另扩至坏数值变体），另增 E-05–E-07 三条（协调员探针 X-01–X-03） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 10（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 9 报告 `05_code_review/REVIEW_REPORT_R9.md`、修复报告 `05_code_review/FIX9_REPORT.md`、`docs/DATA_DICTIONARY.md`「Currency basis contract」节、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round10.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round10.txt`（251,435 字节，exit 0，含最终答复）、`evidence/review/r10.test.ts` + `r10.config.ts`（Astra 17 项观察探针，协调员复跑 17/17 通过） |
0014| | 复现证据 | `evidence/review/repro-r10-coordinator.test.ts`（协调员 15 项：9 项缺陷断言全部复现失败——E-01a、E-01b、E-02、E-03、E-03b、E-04、X-01、X-02、X-03；6 项对照 C1–C6 全部通过）、`vitest.repro-r10.config.ts`、`repro_r10_coordinator_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 50 files / 554 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed 首跑全过（perf 两项在限内，Astra 结束后机器空闲时运行）（日志 `evidence/review/gates_round10.txt`、`e2e_round10.txt`） |
0016| 
0017| **核实方法**：Astra 完成门禁行集矩阵 11 点抽查与 17 项观察探针。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：E-01（冲突与坏数值双变体）、E-02、E-03（Astra 变体 + UNKNOWN 语义 D 相加变体 E-03b）、E-04 均经复现确认；协调员另以三项探针发现并复现 E-05（未声明行求和呈现）、E-06（零中位数披露缺口，核心 API）、E-07（跨删行间隙的 single-day 措辞），无 REJECTED。协调员独立核实 FIX9_REPORT §4「断言改写四处」：git diff 显示恰四处单复数子串改写，强度不变；§3 迁移逐字性以 `git show 3837e8d:evidence/review/repro-r9-coordinator.test.ts` 与迁入文件 cmp 核对，逐字节一致。Astra 未独立核对规格哈希（工作树无规格原文，口径同 R8/R9，如实记录）。
0018| 
0019| **Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。R9 建议的「额度恢复后以同提示词补跑完整 Astra 复审」本轮已实现（R10 提示词即按 R9 建议结构编写）。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 7 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（Astra E-01–E-04 + 协调员 E-05–E-07，全部复现确认） | 0 | 2（E-01、E-02） | 3（E-03、E-04、E-05） | 2（E-06、E-07） |
0027| | **合计（逐 ID 门禁计数）** | **0** | **2** | **3** | **2** |
0028| 
0029| 7 条裁定汇总：FIXED 5（F-01、F-02、F-03、F-05、F-06）、PARTIALLY_FIXED 2（F-04、K-03）、NOT_FIXED 0。fix-9 的两条主线在原始触发上全部成立：合并窗口中间行（含 Worker 冲突删行通道）已进入币种门禁、间隙冲突删行定事件日而坏数值删行不移日；TOTAL 金额按真实分量依赖门禁；全未声明假设在单事件路径动态披露且完整性兜底句已限定；零金额退出币种参与者；session 与同族模板单复数成句；币种未证时假设措辞中性。门禁行集完整性矩阵（§4）全部计算点通过——本轮未发现参与行漏出门禁行集的情形。残余集中在证据陈述的作用域精度：记录拆股的「首个交易日」陈述未计入被删观测（E-01，P1）；联合区间 finding 的完整性兜底按单事件作用域判定、与联合结论作用域不一致（E-02，P1）；联合逐事件计算的假设依赖未纳入披露判定（E-03，P2）；已声明冲突不点名冲突行（E-04，P2）；未声明行被求和呈现为已证小计（E-05，P2）；零中位数时中位数比值呈现无披露（E-06，P3，核心 API）；跨删行间隙的 single-day 措辞（E-07，P3）。
0030| 
0031| **阻断发布的直接理由**（已复现的证据过强，非推测）：其一，ex-date 当日价格行被删（冲突或坏数值）时，记录拆股 finding 的 SPLIT.ACTION_RECORD 证据仍称「The first trading day on or after the ex-date in the price data is 2026-03-11」——所供价格数据中存在 03-10 观测，该陈述与输入直接矛盾（E-01）。其二，联合区间内 03-11 为 unknown 类别时，03-10 finding 的结论正确为 INDETERMINATE 且假设文本引用了该 unknown 分配，同一 finding 的 missingEvidence 却称「The distribution inputs and semantics declarations are complete.」——同一报告内自相矛盾（E-02）。两条均为证据陈述超出/违背输入可证明事实，按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R9 P0=0/P1×1 → R10 P0=0/P1×2；门禁覆盖面缺口已清零，残余转为证据作用域精度（联合作用域、删行观测定日、依赖判定覆盖面）。修复须另开全新会话（任务卡纪律），优先级见 §7。
0032| 
0033| ## 3. 逐条裁定核实（7 条）
0034| 
0035| 协调员核实结论：5 FIXED / 2 PARTIALLY_FIXED / 0 NOT_FIXED。裁定口径沿用 R5–R9：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 E 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。F 条按 R9 原始触发判定，K-03 按契约全域判定（证据行号与回归用例名见下表）。
0036| 
0037| | ID | 裁定 | 协调员核实 |
0038| |---|---|---|
0039| | F-01 | FIXED | 读码 gateRows 并入 interior（split-audit.ts:879-885）、droppedCurrencyConflictRows 并入窗口门禁（split-audit.ts:183-191、451-456）、间隙冲突删行定日（split-audit.ts:896-904）、比值证据与 code 同步门禁（split-audit.ts:945-967）；协调员对照 C1（Worker 冲突中间行：INDETERMINATE、事件日 03-10、observedNote、单日比值 withheld）通过；迁移 F-01/F-01b 与 fix9 回归 9 项全绿。E-01 为独立的定日陈述缺陷（文本在 fix-9 前已存在，门禁本身正确），按口径另计 E 项 |
0040| | F-02 | FIXED | 读码 computableKinds 移除全局 priceComparisonProven 前置、逐解释依赖行集币种门禁（distribution-audit.ts:661-681）；迁移 F-02/F-02b 与 fix9 回归（ROC/unknown 未声明保留 TOTAL、现金未声明对照）全绿；乘数全局门与结论门禁保留为既定保守口径。E-04（冲突点名）与 E-05（未声明求和呈现）为归属/呈现面独立问题，另计 E 项 |
0041| | F-03 | FIXED | 读码 participatesInCurrencyBasis 跳过零金额行（distribution-audit.ts:154-167）、clusterAmountRows 同步过滤（distribution-audit.ts:504-508）；迁移 F-03 与 fix9 零金额四变体（含「仅零行声明时仍按全未声明假设」）全绿；零行不再被点名（undeclaredOrdinaryRows 经 currencyBasis 过滤） |
0042| | F-04 | **PARTIALLY_FIXED** | 单事件路径成立：limitations 动态追加（audit.ts:216-223）、完整性兜底限定表述（distribution-audit.ts:169-173、split-audit.ts:433-437）、拆股假设明示句；协调员对照 C5（全未声明 CONSISTENT 披露 + 限定句）通过。残余：联合区间逐事件计算（INTERVAL_JOINT 的 D/multiplier 呈现）的假设依赖未纳入判定谓词（distribution-audit.ts:682-690），E-03 双变体复现——同一披露契约的直接反例 |
0043| | F-05 | FIXED | 读码 sessionCoverageClauses 四处 + bar 模板按集合单复数（session-audit.ts:81-88、367-386、441-473）、evidence.ts session 假设文本三处（evidence.ts:351-361）、拆股/分配同族清扫；迁移 F-05 与 fix9 单复数回归全绿。残余清扫：`Split(s)`（distribution-audit.ts:870）为无计数泛称、动词与标签一致，不构成单数误用；`price row(s)` 复数标签裁量见 §5（接受，不计缺陷） |
0044| | F-06 | FIXED | 读码未证变体中性改述（split-audit.ts:1016-1020、1094-1125）、evidence.ts 兜底句改「for this event」（evidence.ts:268）；迁移 F-06 与 fix9 双通道回归全绿；已证时措辞逐字节保留（含「the suspected split」仅出现在 priceCurrencyBasisProven 分支，split-audit.ts:1019、1095、1098） |
0045| | K-03 | **PARTIALLY_FIXED** | 原始公式可证性触发与门禁行集全域核查通过（§4 矩阵）；证据完整性与陈述可证性仍有直接反例（E-01 定日陈述、E-02 完整性作用域、E-03 依赖披露、E-05 未声明求和） |
0046| 
0047| FIX9_REPORT §4「断言改写四处」复核（协调员 git diff 独立核实）：恰四处，均为单复数修复的必然结果，断言仍钉同一子句与行身份，强度不变。§5 五项偏离：① Worker 冲突删行并入门禁 + 间隙定日——接受（矩阵 §4 验证：冲突删行定日、坏数值不移日对照均成立；定日陈述的残余面另计 E-01）；② `price row(s)` 复数标签保留——裁量结论：接受，不计缺陷（复数场景下标签准确、单数误用已消除、R9 对照 C1 正则逐字锁定；改名属可选编辑清理）；③ F-04 依赖判定口径——部分接受，联合逐事件呈现面缺口另计 E-03（P2）；④ e2e 噪声隔离——接受（协调员本轮 e2e 后已恢复截图与日志为父提交版本）；⑤ Codex 沙箱 EPERM——本轮 Astra 沙箱首跑同现 oracle 子进程失败类、授权重跑 554/554，协调员本机全绿，接受。
0048| 
0049| ## 4. 门禁行集完整性矩阵与披露自洽抽查
0050| 
0051| Astra 11 点矩阵 + 协调员 15 项复现/对照，覆盖全部公式/比值/中位数计算点。
0052| 
0053| **正确（矩阵通过）**：合并假设单日比值与 combinedJump——中间行未声明/USD/冲突三变体全 INDETERMINATE、code 与 SINGLE_DAY_RATIO/PRICE_RATIO 同步 withheld、中间行点名；记录窗口 pre/post 中位数——参与行未声明/异币种双侧门禁并点名；Worker CURRENCY_CONFLICT 删行——合并与记录双通道并入门禁、间隙冲突删行定事件日且 firstObservedDate 披露、坏数值删行不移日（H-05 对照保持）；拆股剥离——已知因子剥离的 m_dist 为无量纲量照常呈现、理论比较按端点+金额门禁 withholding、可靠类型坏比率删行使因子未知（协调员 C4）；分配联合乘积——第二事件金额/端点币种异常使双事件 INDETERMINATE 且无理论乘积、未声明行点名；分配分量依赖——ROC/unknown 未声明保留 TOTAL、依赖者 withheld；零参与者——零行不作废 EUR 相减与比较；累计链——理论链断链不重启、删行端点双链断裂（读码核实）；session 聚合——被删日线冲突与中间 intraday 缺失均 INDETERMINATE 并点名（intraday 无币种字段，schema 内无币种面）；分配区间内冲突删行——结论降级且 DROPPED_PRICE_ROW 点名（协调员 C3，m_observed 为同行因子比、无量纲，证据保留合理）；结论保守性全程只降不升，错误 CONFIRMED 为 0；AA-01..AA-08 精确集合一致；repro-r9 迁移 14 项仍绿且逐字节迁移；确定性序列化双跑字节一致（协调员 C6）；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 首跑 18/18）。
0054| 
0055| **披露自洽抽查**：全未声明假设的 limitations 动态披露在单事件与拆股路径成立（实际依赖判定：金额/乘数呈现、矛盾已证、多行纯小计、跨行相减四条件覆盖单事件呈现面）；finding 依赖假设且 missingEvidence 非空时不另加假设句的口径可接受（limitations 承载披露，Astra 单事件对照与协调员 C5 均确认）；完整性兜底句出现条件为 missingEvidence 为空且依赖时改限定表述——单事件作用域内自洽，联合作用域失效（E-02）；TOTAL 按真实分量依赖门禁成立（ROC/unknown 未声明不作废 TOTAL）；零金额币种不变性成立；`price row(s)` 字面标签裁量为接受（见 §3）；同 finding 证据互斥扫描：除 E-02（完整性句与假设文本引用 unknown 分配互斥）外无新互斥（矛盾可证与价格门禁并存、类别 unknown 与 ordinary 点名一致、剥离 unknown 与 mDistribution 缺省一致、联合区间 sibling 矛盾在 INTERVAL_JOINT 明示 negated 且 sibling finding 呈 FIELD_SEMANTICS_CONTRADICTION——协调员 C2 确认该变体完整性句成立：输入完整但与声明矛盾，「declarations are complete」字面为真，不计缺陷）。
0056| 
0057| **错误**：E-01（定日陈述）、E-02（完整性作用域）、E-03（联合呈现依赖披露）、E-04（冲突点名）、E-05（未声明求和）、E-06（零中位数披露）、E-07（single-day 跨间隙措辞）。错误集中在证据陈述作用域（联合 vs 单事件、幸存行 vs 所供观测）与披露判定覆盖面两面；门禁行集本身无缺口。
0058| 
0059| ## 5. 新发现明细
0060| 
0061| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r10_coordinator_run.txt`（9 缺陷断言失败、6 对照通过）。
0062| 
0063| ### 5.1 E-01 记录拆股「首个交易日」陈述未计入被删观测（Astra，协调员复现并扩至坏数值变体）
0064| 
0065| - **严重度**：P1｜**状态**：CONFIRMED（冲突与坏数值双变体复现）
0066| - **位置**：`src/core/split-audit.ts:472-482`（SPLIT.ACTION_RECORD 证据「The first trading day on or after the ex-date in the price data is {post[0].date}」，post 为幸存行集）、`src/core/evidence.ts:90-103`（记录假设文本「first observed on trading day {firstObservedDate}」同族）
0067| - **问题**：ex-date 当日价格行被删（CURRENCY_CONFLICT 或坏数值）时，结论正确降级 INDETERMINATE 且删行被点名，但 ACTION_RECORD 证据仍称 03-11 为「价格数据中 ex-date 当日或之后的首个交易日」。所供价格数据中存在 03-10 观测（仅因币种冲突/数值不可用被拒），该陈述与输入直接矛盾。结论方向保守，故非 P0；但支持证据作出可被输入证伪的事实陈述，按证据陈述超出可证明事实计 P1。合并假设通道已由 fix-9 的 observedNote 正确披露同类间隙，记录通道未同步。
0068| - **触发**：Worker 路径价格 03-07..09 EUR 100、03-10 USD 50（或 close=bad EUR）、03-11..13 EUR 25，记录 4:1 拆股 ex-date 03-10。
0069| - **期望**（§6.2、§6.5、§7.4）：区分「首个幸存可用观测」与「所供数据中的首个交易日」；存在 [exDate, post0) 内被删价格行时，证据须限定为幸存行并承认更早的被拒观测（与合并通道 observedNote 同口径）。
0070| - **复现**：`repro-r10-coordinator.test.ts` E-01a、E-01b；Astra `r10.test.ts` recorded gap。
0071| - **修复方向**：checkSplitWindow 在 dropped 含日期落在 [exDate, post[0].date) 的价格删行时改述 ACTION_RECORD（first surviving usable price row + 点名被删行）；记录假设文本 firstObservedDate 措辞同步限定。
0072| 
0073| ### 5.2 E-02 联合区间 finding 完整性兜底按单事件作用域判定（Astra，协调员复现）
0074| 
0075| - **严重度**：P1｜**状态**：CONFIRMED
0076| - **位置**：`src/core/distribution-audit.ts:461-463`（hasUnknownDistribution 按本组 actions）、`distribution-audit.ts:599-604`（clusterHasUnknown 按集群）、`distribution-audit.ts:691-694`（结论用 clusterHasUnknown）、`distribution-audit.ts:1188-1193`（unknown 句与完整性兜底用本事件 hasUnknownDistribution）
0077| - **问题**：联合区间内 03-11 为 unknown_cash_distribution 时，03-10 finding 结论正确 INDETERMINATE、假设文本引用该 unknown 分配，但其 missingEvidence 为空而落入兜底「The distribution inputs and semantics declarations are complete.」——同一 finding 同时承认关键未知输入又称语义声明完整，自相矛盾。结论的联合作用域（R-03）与 missingEvidence 的单事件作用域不一致。结论保守，故非 P0；报告内自相矛盾的完整性陈述计 P1。
0078| - **触发**：Worker 路径 EUR 价格 03-09/03-13，03-10 cash_dividend EUR 2，03-11 unknown_cash_distribution EUR 1，同区间。
0079| - **期望**（§6.3、§6.5、§7.4）：联合判定的 missingEvidence 按联合作用域生成——任一成员事件的未知类别须在每个受影响 finding 点名（或至少抑制完整性兜底）。
0080| - **复现**：`repro-r10-coordinator.test.ts` E-02；Astra `r10.test.ts` unknown sibling fallback。对照 C2 确认 sibling 矛盾变体不构成同类缺陷（输入完整、INTERVAL_JOINT 明示 negated）。
0081| - **修复方向**：missingEvidence 的 unknown 类别句改按 clusterHasUnknown 判定并点名未知类别的 ex-date 与行；或完整性兜底增加联合作用域前置条件（集群任一成员存在未声明语义输入时不落兜底）。
0082| 
0083| ### 5.3 E-03 联合逐事件计算的假设依赖未纳入披露判定（Astra，协调员复现双变体）
0084| 
0085| - **严重度**：P2｜**状态**：CONFIRMED
0086| - **位置**：`src/core/distribution-audit.ts:682-690`（commonCurrencyBasisAssumed 谓词四条件）、`distribution-audit.ts:888-895`（INTERVAL_JOINT perEvent 呈现 D 与 multiplier）、`src/core/audit.ts:216-223`（limitations 依赖任一检查标志）
0087| - **问题**：全未声明联合区间内，03-11 金额缺失使 interpretations 全 withheld，但 INTERVAL_JOINT 仍呈现 03-10 的「D=2, multiplier=0.98」（priceComparisonProven 在全未声明下为真）。该乘数计算依赖共同基础假设，谓词四条件（interpretations 呈现、矛盾已证、多行小计、跨行相减）均不覆盖逐事件呈现：limitations 无假设条目、finding 无假设句。UNKNOWN 语义变体下 D=3（现金+资本利得跨类别相加）同理。数值在契约假设下正确、结论保守，故 P2（披露缺口，与 F-04 同类）。
0088| - **触发**：核心层价格与金额全未声明，03-10 cash 2，03-11 cash 金额缺失，同区间（E-03b：UNKNOWN 语义 + 03-10 cash 2 + capGain 1）。
0089| - **期望**（§7.4、§11、fix-9 裁定③）：凡呈现的计算依赖假设即披露——谓词须纳入 INTERVAL_JOINT 逐事件 D/multiplier 的呈现（任一事件呈现数值 D 或 multiplier 且 universe 全未声明）。
0090| - **复现**：`repro-r10-coordinator.test.ts` E-03、E-03b；Astra `r10.test.ts` joint partial reliance。
0091| - **修复方向**：commonCurrencyBasisAssumed 增加条件：joint 且任一 clusterEvent 将呈现数值 D 或 multiplier（与 perEvent 的呈现条件同集：cashCapGainComplete && subtractionComparable && 未被否定；multiplier 另需 priceComparisonProven）。
0092| 
0093| ### 5.4 E-04 已声明币种冲突不点名冲突行（Astra，协调员复现）
0094| 
0095| - **严重度**：P2｜**状态**：CONFIRMED
0096| - **位置**：`src/core/distribution-audit.ts:1129-1132`（冲突句仅列币种集合）、`distribution-audit.ts:1133-1150`（未声明分支逐行点名，对照）
0097| - **问题**：冲突分支 missingEvidence 仅称「Conflicting currencies (EUR, USD) prevent comparing amounts with prices.」，不标识哪行声明哪种币种。两个审计（USD 在金额行 vs USD 在端点价格行）产出逐字相同的 finding 数组，报告读者无法定位分歧来源。门禁与结论正确，故 P2（归属精度，与拆股侧冲突点名口径不一致）。
0098| - **触发**：核心层审计 A：EUR 价格 + USD 现金 2；审计 B：EUR/USD 端点价格 + EUR 现金 2。
0099| - **期望**（§7.4）：冲突句逐行点名参与行与其声明币种（与未声明分支及拆股窗口 CURRENCY_BASIS_UNPROVEN 同口径）。
0100| - **复现**：`repro-r10-coordinator.test.ts` E-04；Astra `r10.test.ts` conflicting price versus action。
0101| - **修复方向**：冲突句改述为逐行清单（amount/price row 身份 + 币种），ordinaryUncomputableReason 的 conflicting 分支同步点名。
0102| 
0103| ### 5.5 E-05 未声明行被求和呈现为已证小计（协调员）
0104| 
0105| - **严重度**：P2｜**状态**：CONFIRMED
0106| - **位置**：`src/core/distribution-audit.ts:177-184`（currencyBreakdown 对未声明组求和）、`distribution-audit.ts:570-575`（presentCategory 非 comparable 时走 breakdown）
0107| - **问题**：现金 EUR 2 + 未声明 1 + 未声明 1（同 ex-date）时，类别呈现为「EUR 2 + undeclared 2」。两行未声明币种彼此之间亦未证明同币种（全未声明共同基础假设在混合 universe 下不适用），「undeclared 2」陈述了一个未经证明的合计，与 G-02「类别总额只在已证同币种组内相加」契约不一致。结论 INDETERMINATE 且 ordinary 正确 withheld 并逐行点名，故 P2（呈现过强）。
0108| - **触发**：核心层 EUR 价格 + 现金 EUR 2、未声明 1、未声明 1。
0109| - **期望**（§6.3、§7.4、G-02 契约）：未声明行逐行呈现（或标注为未证合计），不得以单一小计数字呈现未证明同币种组的总和。
0110| - **复现**：`repro-r10-coordinator.test.ts` X-01。
0111| - **修复方向**：currencyBreakdown 的未声明组改为逐行列示（undeclared 1 + undeclared 1）或加「basis unproven」限定；已声明币种组求和不变。
0112| 
0113| ### 5.6 E-06 零中位数时中位数比值呈现无假设披露（协调员）
0114| 
0115| - **严重度**：P3｜**状态**：CONFIRMED（核心 API 复现；Worker 路径经 validate.ts:27-31 以 NON_POSITIVE_PRICE 删行不可达）
0116| - **位置**：`src/core/split-audit.ts:462-463`（commonCurrencyBasisAssumed 要求 price.observedRatio 已定义）、`split-audit.ts:196-214`（checkSide 在分母为零时 observedRatio 未定义）、`src/core/evidence.ts:90-103`（记录假设文本无条件呈现 priceRatio）
0117| - **问题**：全未声明窗口 pre 中位数为 0（核心 API 零收盘行）时，checkSide 的 observedRatio 未定义使披露标志为 false，但记录假设文本仍呈现「window-median close ratio is 0 (single-day ratio 2)」——该中位数比值在共同基础假设下计算，报告无任何披露。结论 INDETERMINATE 正确，影响限核心 API 直接消费方且触发需零收盘行，故 P3。
0118| - **触发**：核心层 pre closes [0,0,100]、post [50,50,50]，全未声明，记录 2:1。
0119| - **期望**（§7.4、§11）：披露判定以「中位数比值已呈现」为准（含 priceRatio 呈现路径），不以 checkSide.observedRatio 的可定义性为准。
0120| - **复现**：`repro-r10-coordinator.test.ts` X-02。
0121| - **修复方向**：记录窗口标志改为「priceCurrencyBasisProven 且窗口全未声明且（observedRatio 已定义或 medians 已计算呈现）」；或以 medians 存在性替代 observedRatio 条件。
0122| 
0123| ### 5.7 E-07 合并单日比值跨删行间隙仍称 single-day（协调员）
0124| 
0125| - **严重度**：P3｜**状态**：CONFIRMED
0126| - **位置**：`src/core/split-audit.ts:948-957`（SINGLE_DAY_RATIO 证据模板）、`split-audit.ts:738-760`（findAnchors 以幸存行相邻定义锚点）
0127| - **问题**：合并簇首锚点的单日比值跨越被删行间隙（03-09 → 03-11，03-10 行因坏数值被删）时，证据仍称「Single-day close ratio into 2026-03-11」。比值本身是相邻幸存收盘之比，数值无误；finding 另有 DROPPED_ROWS 证据与 missingEvidence 点名删行，故仅该证据项的时间精度措辞过强，计 P3。
0128| - **触发**：Worker 路径 closes 100,100,100,[03-10 close=bad 被删],50,25,25,25 EUR。
0129| - **期望**（§7.4）：锚点间隙内存在被删价格行时，比值证据限定为相邻幸存行之比并注明间隙（与冲突间隙 observedNote 同口径）。
0130| - **复现**：`repro-r10-coordinator.test.ts` X-03。
0131| - **修复方向**：SINGLE_DAY_RATIO 模板在锚点两行之间存在被删价格行时改述（如「close ratio from the previous surviving row … across dropped price data」）。
0132| 
0133| ## 6. 已查无发现项（避免误报）
0134| 
0135| 以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §2/§4 与协调员对照组）：
0136| 
0137| - **fix-9 原始触发面**：F-01 中间行三变体与 Worker 通道、F-02 双变体、F-03 四变体、F-04 单事件四情形、F-05 单复数、F-06 双通道——原始触发全部消除（F-04 联合呈现面残余另计 E-03）。
0138| - **门禁行集其余面**：记录窗口双侧门禁、剥离因子未知传播（类型不可靠与可靠坏比率双通道）、联合乘积门禁、累计链断裂、session 双通道降级、分配区间冲突删行降级与点名、不确定冲突删行（归属不可靠）按 possible 披露且结论降级——均与既定契约一致。
0139| - **披露其余面**：内部可比组负值矛盾保留而价格比较 withheld；sibling 矛盾变体完整性句成立（对照 C2）；`price row(s)` 复数标签准确（裁量接受）；`Split(s)` 泛称无计数误用；同 finding 互斥扫描除 E-02 外无新互斥。
0140| - **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r9 迁移 14 项全绿且逐字节迁移、断言改写四处属实；K-01 对齐可证性不退化；确定性序列化双跑字节一致；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 首跑 18/18）。
0141| - **非缺陷观察（不计 E 项）**：币种未证窗口在原始比值不匹配候选时不生成假设 finding（无错误陈述，沿 R9 记录）；乘数全局 theoryBroken 门为既定保守口径，本轮不重裁；intraday schema 无币种字段，session 币种面以日线删行通道为限（Astra 记录，schema 扩展属产品决策非缺陷）。
0142| 
0143| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0144| 
0145| 1. **证据陈述作用域统一（E-01、E-02，P1）**：记录拆股定日陈述计入 [exDate, post0) 内被删观测（限定幸存行 + 点名）；联合区间 missingEvidence 按联合作用域生成（sibling 未知类别点名并抑制完整性兜底）。回归须覆盖冲突/坏数值双变体与 sibling unknown/provenNegative 双变体对照。
0146| 2. **披露判定覆盖呈现面（E-03、E-04、E-05，P2）**：依赖谓词纳入 INTERVAL_JOINT 逐事件呈现；冲突句逐行点名币种；未声明组逐行呈现不求和。
0147| 3. **措辞精度（E-06、E-07，P3）**：披露标志以中位数呈现为准；single-day 比值跨间隙时限定措辞。
0148| 
0149| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify-privacy）并以本报告复现测试（`repro-r10-coordinator.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 11，P0/P1=0 方可进 T014。
0150| 
0151| ## 8. 证据索引
0152| 
0153| | 文件 | 内容 |
0154| |---|---|
0155| | `evidence/review/astra_prompt_round10.md` | 复审提示词（入库） |
0156| | `evidence/review/astra_output_round10.txt` | 复审完整输出原文（251,435 字节，exit 0） |
0157| | `evidence/review/r10.test.ts`、`r10.config.ts` | Astra 17 项观察探针（协调员复跑 17/17） |
0158| | `evidence/review/repro-r10-coordinator.test.ts` | 协调员复现与对照（E-01a/b、E-02、E-03、E-03b、E-04、X-01=E-05、X-02=E-06、X-03=E-07、C1–C6） |
0159| | `evidence/review/vitest.repro-r10.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r10.config.ts`） |
0160| | `evidence/review/repro_r10_coordinator_run.txt` | 复现运行日志（9 缺陷断言失败、6 对照通过） |
0161| | `evidence/review/gates_round10.txt`、`e2e_round10.txt` | 基线门禁日志（build/verify:fixtures/verify-privacy 全 exit 0、e2e 首跑 18/18） |
0162| 
0163| 未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 E-01–E-04 经协调员读码 + 复现独立成立，E-05–E-07 为协调员独立发现；Astra 未独立核对规格文件哈希（工作树无规格原文，依据 R9 报告与历史章节引用）；E-06 可达性限核心 API（Worker 经 validate 删行）；E-01 的坏数值变体为协调员扩围（Astra 触发为冲突变体，同一文本同根因）；协调员单测运行与 Astra 调用时段重叠，554/554 全过无负载 flake，e2e 在 Astra 结束后空闲运行首跑全过。
````

## 05_code_review/REVIEW_REPORT_R11.md (part 1/2)
SHA-256: 69e54258c85aa8c24ead1c2c62c16b090e25bb7c74db84dc50a83b9b6edbff11
Bytes: 30518
Lines: 172
Part: 1/2, lines 1-136

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 11）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `5a38b75`（分支 `p048-r11`；fix-10 两 commit 已合并：`83eda4b`、`fd075ef`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——单次调用 exit 0 完整产出最终答复（47,496 tokens），无额度失败、无 cybersecurity-risk flag 拦截。Astra 裁定：E-01/E-02/E-03/E-05/E-06/E-07 FIXED、E-04/F-04/K-03 PARTIALLY_FIXED；新发现 D-01–D-06（P1×2、P2×2、P3×2）。协调员逐条读码核实并以本地行为测试独立复现全部六条，另增 D-07 一条（协调员探针 D-cand-1，Astra 未覆盖的退化情形） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 11（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§8.2、§11、§12（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如实记录此限制）；round 10 报告 `05_code_review/REVIEW_REPORT_R10.md`、修复报告 `05_code_review/FIX10_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round11.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round11.txt`（exit 0，含最终答复）、`evidence/review/r11.test.ts` + `vitest.r11.config.ts`（Astra 探针：迁移集 15 项 + 新探针 12 项，协调员复跑 21 passed / 6 failed，6 项失败与 D-01–D-06 一一对应） |
0014| | 复现证据 | `evidence/review/repro-r11-coordinator.test.ts`（协调员 19 项：7 项缺陷断言全部复现失败——D-cand-1=D-07、D-cand-2=D-01、D-cand-3=D-02、D-cand-4=D-03、D-cand-5=D-04、D-cand-6=D-05、D-cand-7=D-06；12 项对照 C1–C12 全部通过）、`vitest.repro-r11.config.ts`、`repro_r11_coordinator_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 52 files / 594 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（首跑在 VM 重启时中断于 16/18，重跑完整 18/18，perf 两项在限内）（日志 `evidence/review/gates_round11.txt`、`e2e_round11.txt`） |
0016| 
0017| **核实方法**：Astra 完成 9 条逐条裁定、E-06 专项复核、陈述作用域 7 点抽查、回归 4 点抽查与 12 项新探针。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了独立本地行为测试复现（断言规格正确行为，失败即复现缺陷）：D-01–D-06 均经复现确认，另以探针发现并复现 D-07（幸存行恰在 ex-date 时的「不可证明」退化措辞），无 REJECTED。协调员独立核实 FIX10_REPORT §4「断言改写五处」：git diff 显示恰五处，均为 E-04 点名改述的必然结果，改写后仍钉同一子句并新增行身份钉，强度增强；§3 迁移逐字性以 `git show 9f8370a:evidence/review/repro-r10-coordinator.test.ts` 与迁入文件 cmp 核对，逐字节一致。E-06 历史前提以 `git show 116c193` 源码独立核实（见 §3）。
0018| 
0019| **Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。Astra 沙箱内首跑 fixture/unit 遇 oracle 子进程 EPERM（同历轮），授权重跑后 594/594 与 verify:fixtures 全过，协调员本机结果一致。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 9 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（Astra D-01–D-06 + 协调员 D-07，全部复现确认） | 0 | 3（D-01、D-02、D-07） | 2（D-03、D-04） | 2（D-05、D-06） |
0027| | **合计（逐 ID 门禁计数）** | **0** | **3** | **2** | **2** |
0028| 
0029| 9 条裁定汇总：FIXED 6（E-01、E-02、E-03、E-05、E-06、E-07）、PARTIALLY_FIXED 3（E-04、F-04、K-03）、NOT_FIXED 0。fix-10 的主线在原始触发上全部成立：记录拆股定日陈述已计入被删观测（definite/possible 两集）、联合区间完整性按联合作用域判定、假设披露谓词覆盖 INTERVAL_JOINT 逐事件呈现、币种冲突逐行点名、未声明行逐行列示、零中位数比值保守化、single-day 间隙改述。残余集中在证据陈述的最后一层精度：零中位数 finding 内「比值是 0」与「比值不可计算」自相矛盾（D-01，P1）；合并假设把组合比值定日到首腿日期（D-02，P1）；幸存行恰在 ex-date 时仍称首个交易日不可证明（D-07，P1）；仅有 pre 价格时预期中位数呈现无假设披露（D-03，P2）；普通金额冲突原因误点名零金额行（D-04，P2）；记录假设文本仍称跨间隙比值为 single-day（D-05，P3）；合并锚点混合间隙说明漏 possible 集（D-06，P3）。
0030| 
0031| **阻断发布的直接理由**（已复现的证据过强，非推测）：其一，零 pre 中位数时同一 finding 的假设文本称「the window-median close ratio is 0」，missingEvidence 却称零中位数「prevents computing the price ratio」——同一商数两种说法，自相矛盾（D-01）。其二，合并假设称「close moved by a split-like ratio of 4 on 2026-03-11」，而所供数据中 03-11 收盘由 100 移至 50（比值 2），比值 4 的第二腿发生在 03-12——时间陈述被输入与同 finding 的逐锚点证据直接证伪（D-02）。其三，幸存价格行恰在 ex-date 当日时，ACTION_RECORD 证据称该日为首个幸存可用行、紧接着称「the first trading day in the supplied price data cannot be proven」——幸存行本身即证明首个交易日为 ex-date，该不可证明陈述被同证据项自身数据证伪（D-07）。三条均为证据陈述超出/违背输入可证明事实，按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R10 P0=0/P1×2 → R11 P0=0/P1×3；P1 计数微升源于审查面再扩一层（假设文本定日、退化间隙、呈现/判定一致性），结论保守性全程未破（错误 CONFIRMED 仍为 0）。修复须另开全新会话（任务卡纪律），优先级见 §7。
0032| 
0033| ## 3. E-06 结论变化专项复核（FIX10 §5①）
0034| 
0035| **裁定：结论变化正确（保守方向），FIX10 对 R10 前提误差的记录准确；呈现一致性残余另计 D-01（P1）。**
0036| 
0037| **(a) 零 pre 中位数比值定为不可计算——正确。** 数学上 pre 中位数 0、post 中位数 50 时商数 0/50=0 有定义，与零 post 中位数、零 pre 量中位数的分母为零情形不对称；但把零价格中位数定为「不可用于拆股因子推断」是乘法价格比较的有效性规则：中位数为零意味着至少半数窗口收盘为零，该中位数不是可用价格观测。实现（`split-audit.ts:504` 零 pre 中位数不传分子、checkSide 比值未定义）使价格侧 supported 未定义，结论经既有路径为 INDETERMINATE（`split-audit.ts:428-444`）；移除比值只会关闭 supported/refuted 两分支，无任何路径被加强，SUSPECTED→INDETERMINATE 为保守方向。规格 §8.2 窗口中位数定义原文不在工作树，无法独立证实其是否明文要求拒绝零分子——此项按实现有效性决定记录，方向保守，接受。零 post 中位数句（:601）与零 pre 量中位数句（:606）与新增零 pre 句（:600）三句对称。
0038| 
0039| **(b) R10 前提误差记录——准确。** 协调员以 `git show 116c193` 独立核实：修复前 `checkSide` 收到未修改的 pre 中位数（`116c193:split-audit.ts:459-460`），`ratioOrUndefined` 只拒绝零分母（`116c193:decimal.ts:49-50`），故比值 0 已定义；披露谓词 `price.observedRatio !== undefined && 窗口全未声明` 为真，披露实际存在；比值 0 不匹配任何具体备选因子，结论为 SUSPECTED_ANOMALY。R10 报告 §5.6 的前提（observedRatio 未定义、结论 INDETERMINATE 正确、披露缺失）三点均与历史行为不符，repro 的前提断言（observedRatio 未定义）在修复前即失败。FIX10 §5.1 的更正记录准确。
0040| 
0041| **(c) 呈现一致性——不成立，计 D-01。** 记录假设构建以同一组中位数算出商数 0（`split-audit.ts:861-862`）并在假设文本呈现「the window-median close ratio is 0」（`evidence.ts:103-105`），同一 finding 的 missingEvidence 却称零中位数「prevents computing the price ratio」（`split-audit.ts:600`）。两者指同一商数，文本未区分「算术可算」与「不可用于推断」，构成同 finding 自相矛盾。E-06 原始缺陷（披露缺失）已修复（标志按中位数呈现判定，:508-509，协调员对照 C12 确认披露存在），故 E-06 判 FIXED，矛盾按 K-03 契约另计 D-01。fix10 回归 F10:304 明文接受两种说法并存，该断言在修复 D-01 时须同步改写并说明理由。
0042| 
0043| ## 4. 逐条裁定核实（9 条）
0044| 
0045| 协调员核实结论：6 FIXED / 3 PARTIALLY_FIXED / 0 NOT_FIXED，与 Astra 一致。裁定口径沿用 R5–R10：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 D 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。
0046| 
0047| | ID | 裁定 | 协调员核实 |
0048| |---|---|---|
0049| | E-01 | FIXED | 读码 `gapDroppedPriceRows` 两集划分（split-audit.ts:328-345：certain+日期可靠落入间隙=definite；日期不可靠或归属不确定=possible；日期可靠在间隙外排除）、`droppedPriceGapText` 分集措辞（:347-367）、ACTION_RECORD 间隙改述（:518-540）、记录假设文本复用同一 affecting 集（:873-884、evidence.ts:92-102）；协调员对照 C1（definite+possible 混合：falls/may-fall 双句 + 行身份）、C2（ex-date 前删行不触发）通过；迁移 E-01a/E-01b 与 fix10 回归全绿。D-07 为 possible-only 退化通道（幸存行恰在 ex-date）的新增遗漏，原始触发已修复，按口径另计 D 项 |
0050| | E-02 | FIXED | 读码 unknownRows 进入 clusterEvents（distribution-audit.ts:558）、hasUnknownDistribution/clusterHasUnknown 由行集派生（:583、:614，语义与旧 actions.some 等价——均为可用行集）、sibling unknown 逐 ex-date 点名（:1205-1213）；协调员对照 C3（三事件集群中间 unknown：双侧 finding 均点名、兜底抑制）、C4（sibling unknown 行被删：兜底仍抑制）通过；sibling proven-negative 变体完整性句保持字面为真（R10 裁定，F10:200 全绿） |
0051| | E-03 | FIXED | 读码 `presentsJointEventAmount` 抽取共用（distribution-audit.ts:692-693），谓词新增 joint 条件（:694-703：joint + prevClose 可用非零 + 任一事件呈现数值 D），与 perEvent 呈现分支（:901-909）同集；协调员对照 C5（全未声明联合呈现 D=2 → limitations 披露）、C6（prevClose 为零：不呈现 D、结论 INDETERMINATE）通过；multiplier 仅在 priceComparisonProven 时呈现数值，D 单独呈现时金额间可比性已证、无假设依赖，谓词覆盖完整 |
0052| | E-04 | **PARTIALLY_FIXED** | 主通道成立：冲突句与联合限制句按 universe 逐行点名（distribution-audit.ts:180-183、:519、:924-926、:1143-1146），协调员对照 C7（端点价格行 + 金额行点名、零行不入 universe）通过。残余：ordinaryUncomputableReason 的清单未过滤零金额行（:604-610 用未过滤 ordinaryAmountRows），零金额 GBP 行被误列为冲突参与者（D-04 复现）——同一「点名参与行」契约的直接反例 |
0053| | E-05 | FIXED | 读码 currencyBreakdown 已声明组求和、未声明行逐行列示（distribution-audit.ts:185-197）；协调员对照 C8（EUR 2 + undeclared 1 + undeclared 3）通过；单行未声明呈现逐字节不变，零金额未声明行列示为 undeclared 0 无误导（Astra 探针确认） |
0054| | E-06 | FIXED | 披露标志按中位数呈现判定（split-audit.ts:508-509），零 pre 中位数比值不可计算 + 对称 missingEvidence 句（:504-506、:600）；协调员对照 C9（零 post 对称、已声明币种零 pre 不误披露）、C12（全未声明零 pre 带披露）通过。结论变化专项裁定见 §3；呈现矛盾另计 D-01 |
0055| | E-07 | FIXED | 读码锚点间隙 definite/possible 改述（split-audit.ts:950-968、:1019-1043）、合并假设文本首锚点间隙说明（evidence.ts:150-160）；协调员对照 C10（第二锚点间隙改述、无间隙锚点保留 single-day）通过。记录假设通道的 single-day 残余（D-05）与混合间隙 possible 漏述（D-06）为同族新通道，另计 D 项 |
0056| | F-04 | **PARTIALLY_FIXED** | E-03 联合呈现面已补齐（谓词与呈现共用函数）；残余：仅有 pre 价格时预期 post 中位数呈现（evidence.ts:118-121、split-audit.ts:515）依赖共同基础假设，但披露标志要求双侧中位数俱在（:508），披露缺失（D-03 复现）——同一披露契约的直接反例 |
0057| | K-03 | **PARTIALLY_FIXED** | 门禁行集与公式可证性全域无新缺口（§5 矩阵）；证据陈述可证性仍有直接反例（D-01 自相矛盾、D-02 定日证伪、D-07 不可证明证伪） |
0058| 
0059| FIX10_REPORT §4「断言改写五处」复核（协调员 git diff 独立核实）：恰五处，均为 E-04 冲突句改述的必然结果，改写后仍逐字钉同一子句并新增行身份钉，强度增强。§5 五项偏离：① E-06 前提口径——专项裁定接受（§3），呈现矛盾另计 D-01；② E-07 假设文本同族扩展——接受（对照 C10 与 fix10 回归确认冲突定日变体不重复追加）；③ E-04 联合限制句点名——接受（原句逐字节保留 + 追加清单）；④ possible 集口径对齐——接受（记录与合并双路径同口径，协调员 C1/C10 确认双分句与 rowRefs）；⑤ e2e 噪声隔离——接受（协调员本轮 e2e 后已恢复截图与日志为父提交版本）；⑥ Codex 沙箱 EPERM——本轮 Astra 同现，授权重跑全绿，接受。
0060| 
0061| ## 5. 陈述作用域抽查与回归抽查
0062| 
0063| Astra 7 点抽查 + 协调员 19 项复现/对照，覆盖任务书全部抽查面。
0064| 
0065| **正确**：间隙两集划分全域一致——definite（certain+可靠日期落入间隙，含恰在 ex-date）/possible（日期不可靠、或可靠日期落入间隙但归属不确定）/排除（可靠日期在间隙外、被删行动行），记录路径双句呈现（协调员 C1）、合并路径 rowRefs 双集齐全；联合区间完整性按联合作用域（三事件中间 unknown 双侧点名 C3、sibling 删行兜底抑制 C4、proven-negative 变体完整性句字面为真）；披露谓词与呈现分支共用 presentsJointEventAmount（prevClose 为零不呈现 C6、D 呈现而 multiplier 未知时金额间可比性已证无假设依赖）；币种冲突主句与联合句点名完整（universe 含端点价格行与非零金额行，零行正确排除 C7）；未声明行逐行列示与已声明小计边界正确（C8、单行逐字节不变、零行列示无误导）；结论保守性全程只降不升，错误 CONFIRMED 为 0；AA-01..AA-08 精确多重集一致（verify:fixtures 53 项全过、audit.test.ts 多重集断言全绿）；repro-r10 迁移 15 项仍绿且逐字节迁移；确定性序列化双跑字节一致（协调员 C11 含间隙场景，Astra 记录/合并混合间隙双跑一致，definite 按日期排序、possible 按遍历序，均为确定序）；性能门禁证明力未退化（fix-10 未触 perf.spec.ts，限额/min-of-3/manifest 行数/植入异常断言原样，e2e 重跑 18/18）。
0066| 
0067| **错误**：D-01（零中位数自相矛盾）、D-02（合并组合比值定日）、D-07（退化间隙不可证明）、D-03（pre-only 预期呈现无披露）、D-04（普通冲突误点名零行）、D-05（记录假设 single-day 残余）、D-06（混合间隙 possible 漏述）。错误集中在假设文本通道（记录/合并假设文本未与证据通道同步作用域）与谓词边界（双侧中位数前置、清单未过滤参与者）两面；门禁行集本身无缺口。
0068| 
0069| ## 6. 新发现明细
0070| 
0071| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r11_coordinator_run.txt`（7 缺陷断言失败、12 对照通过）与 `r11_astra_run.txt`（Astra 探针 21 passed / 6 failed）。
0072| 
0073| ### 6.1 D-01 零中位数 finding 内比值呈现与不可计算陈述自相矛盾（Astra，协调员复现）
0074| 
0075| - **严重度**：P1｜**状态**：CONFIRMED
0076| - **位置**：`src/core/evidence.ts:103-105`（假设文本呈现 priceRatio）、`src/core/split-audit.ts:600`（missingEvidence「prevents computing the price ratio」）、`split-audit.ts:861-862`（假设商数计算）、`split-audit.ts:504-506`（检查侧比值 withheld）
0077| - **问题**：零 pre 中位数时，同一 finding 假设文本称「the window-median close ratio is 0 (single-day ratio 2)」，missingEvidence 却称零中位数「prevents computing the price ratio」。两者指同一组中位数的同一商数，文本未区分算术可算与推断不可用，报告内自相矛盾。结论 INDETERMINATE 正确且披露存在，故非 P0；同 finding 自相矛盾按 R10 E-02 先例计 P1。
0078| - **触发**：核心层 pre closes [0,0,100]、post [50,50,50]，记录 2:1。
0079| - **期望**（§7.4、§8.2、K-03 契约）：同一商数表述一致——或明示「算术比值为 0 但零中位数不可用于因子推断」，或一致 withheld 数值呈现；missingEvidence 改述为 prevents judging 类措辞。
0080| - **复现**：`repro-r11-coordinator.test.ts` D-cand-2；Astra `r11.test.ts` zero pre evidence agrees。fix10 回归 F10:304 明文接受并存，修复时须同步改写并说明。
0081| - **修复方向**：零中位数句改述为「a zero pre-split median close is not a usable price observation, so the price ratio cannot be judged」类；假设文本在零中位数时或标注比值不可用于推断、或改呈现 medians 本身。
0082| 
0083| ### 6.2 D-02 合并假设把组合比值定日到首腿日期（Astra，协调员复现）
0084| 
0085| - **严重度**：P1｜**状态**：CONFIRMED
0086| - **位置**：`src/core/evidence.ts:165-168`（「close moved by a split-like ratio of {priceRatio} on {eventDate}」）、`src/core/split-audit.ts:920-925,968-988`（合并 priceRatio 为窗口组合比值、eventDate 为首锚点日）
0087| - **问题**：两腿合并跳变（100→50→25）时，假设文本称「X close moved by a split-like ratio of 4 on 2026-03-11」。03-11 当日收盘由 100 移至 50（比值 2），比值 4 的第二腿发生在 03-12；同 finding 逐锚点证据正确呈现两腿。组合比值被定日到首腿日期，时间陈述被输入与自身证据证伪。结论方向保守，故非 P0；证据陈述被输入证伪按 R10 E-01 先例计 P1。
0088| - **触发**：Worker 路径 closes 100（至 03-09）、50（03-11）、25（03-12 起），无行动记录。
0089| - **期望**（§6.2、§7.4）：组合窗口结果归属观察区间/合并假设（如「across the window ending …」或逐腿定日），首锚点日可作事件索引但不得断言组合移动发生在该日。
0090| - **复现**：`repro-r11-coordinator.test.ts` D-cand-3；Astra `r11.test.ts` combined move is not dated to first leg。
0091| - **修复方向**：多锚点合并时假设文本改述为区间归属（首腿日 + 组合比值跨窗口完成），单锚点保持原句逐字节。
0092| 
0093| ### 6.3 D-07 幸存行恰在 ex-date 时仍称首个交易日不可证明（协调员）
0094| 
0095| - **严重度**：P1｜**状态**：CONFIRMED（Worker 路径复现；Astra 探针未覆盖此退化情形）
0096| - **位置**：`src/core/split-audit.ts:328-345`（gapDroppedPriceRows 的 possible 集无条件收录日期不可靠行）、`split-audit.ts:518-540`（ACTION_RECORD 间隙改述与「cannot be proven」收尾）
0097| - **问题**：幸存价格行恰在 ex-date 当日、且 affecting 集含日期不可靠被删价格行时，证据称「The first surviving usable price row on or after the ex-date is 2026-03-10. Dropped price data with unknown attribution (…) may fall between the ex-date and that row, so the first trading day in the supplied price data cannot be proven from the surviving rows.」幸存行本身即证明 ex-date 当日或之后的首个交易日为 ex-date；「between the ex-date and that row」在该行即 ex-date 行时为空区间。不可证明陈述被同证据项自身数据证伪。结论不受影响且方向保守，故非 P0；证据陈述被输入证伪按 E-01/H-03 先例计 P1。
0098| - **触发**：Worker 路径记录 4:1 拆股 ex-date 03-10，幸存行 03-10 收盘 25，另有一行日期字段不可用（not-a-date）的被删价格行。
0099| - **期望**（§6.2、§7.4）：首个幸存行日期等于 ex-date 时首个交易日已证，证据保留原句或仅点名 possible 行而不称不可证明；possible 集的「may fall between」措辞在间隙为空时不得使用。
0100| - **复现**：`repro-r11-coordinator.test.ts` D-cand-1。
0101| - **修复方向**：checkSplitWindow 在 firstPost.date === exDate 时不落入间隙改述分支（possible 行仍由 DROPPED 证据与 missingEvidence 点名）；或 gapDroppedPriceRows 在 end<=start 时 definite/possible 均空。
0102| 
0103| ### 6.4 D-03 仅有 pre 价格时预期中位数呈现无假设披露（Astra，协调员复现）
0104| 
0105| - **严重度**：P2｜**状态**：CONFIRMED
0106| - **位置**：`src/core/split-audit.ts:508-509`（披露标志要求双侧中位数俱在）、`split-audit.ts:515`（expectedPostClose 仅依赖 pre 中位数）、`src/core/evidence.ts:118-121`（呈现 expected post-split median close）
0107| - **问题**：全未声明窗口仅有 pre 价格时，假设文本呈现「expected post-split median close 25」（由三行未声明价格的中位数 100 除以因子 4 派生），报告 limitations 无共同基础假设条目。该派生数值依赖共同基础假设，谓词双侧前置漏掉 pre-only 呈现面。结论 INDETERMINATE 正确，故 P2（披露缺口，与 F-04 同类）。
0108| - **触发**：核心层 pre closes [80,100,120] 全未声明，记录 4:1，无 post 价格。
0109| - **期望**（§7.4、§11、F-04 裁定）：披露判定以「依赖假设的数值已呈现」为准——expectedPostClose 已呈现且窗口全未声明即披露。
0110| - **复现**：`repro-r11-coordinator.test.ts` D-cand-4；Astra `r11.test.ts` pre-only expected median discloses basis。
0111| - **修复方向**：标志条件改为 preMedianClose 已定义且（postMedianClose 已定义或 expectedPostClose 已呈现）；或以「任一中位数派生数值呈现」替代双侧条件。
0112| 
0113| ### 6.5 D-04 普通金额冲突原因误点名零金额行（Astra，协调员复现）
0114| 
0115| - **严重度**：P2｜**状态**：CONFIRMED
0116| - **位置**：`src/core/distribution-audit.ts:604-610`（ordinaryAmountRows 未过滤参与者）、`distribution-audit.ts:180-183`（declaredCurrencyRows 不过滤零金额）、对照 `distribution-audit.ts:154-167,510-519`（currencyBasis/universe 正确排除零行）
0117| - **问题**：现金 EUR 2 + USD 1 + GBP 0 时，主冲突句正确排除 GBP 零行，普通金额冲突原因却称「conflicting currencies: actions:actions.csv:2 (EUR), actions:actions.csv:3 (USD), actions:actions.csv:4 (GBP)」——零金额行按 F-03 币种不变性不参与计价基础，不能贡献于冲突失败，点名构成错误归属。门禁与结论正确，故 P2（归属精度）。
0118| - **触发**：核心层 EUR 端点价格 + 现金 EUR 2、USD 1、GBP 0。
0119| - **期望**（§6.3、§7.4、F-03 契约）：冲突清单只列参与行（participatesInCurrencyBasis 为真者），与主句 universe 口径一致。
0120| - **复现**：`repro-r11-coordinator.test.ts` D-cand-5；Astra `r11.test.ts` ordinary excludes zero。
0121| - **修复方向**：ordinaryAmountRows 清单生成前按 participatesInCurrencyBasis 过滤（或 declaredCurrencyRows 增加参与者过滤参数，主句与普通句同口径）。
0122| 
0123| ### 6.6 D-05 记录假设文本仍称跨间隙比值为 single-day（Astra，协调员复现）
0124| 
0125| - **严重度**：P3｜**状态**：CONFIRMED
0126| - **位置**：`src/core/evidence.ts:103-105`（「(single-day ratio …)」无条件呈现）、`src/core/split-audit.ts:873-890`（记录假设 singleDayRatio 跨间隙计算）
0127| - **问题**：记录拆股间隙有被删行时，假设文本已正确限定「first observed in the surviving price rows … dropped price data dated 2026-03-10 … falls between the ex-date and that row」，紧接着仍称该跨间隙比值为「single-day ratio 4」。比值数值无误且间隙已在同句披露，故仅术语精度，计 P3。
0128| - **触发**：Worker 路径记录 4:1，03-10 行坏数值被删，幸存 03-09/03-11。
0129| - **期望**（§7.4、E-07 裁定）：gapDroppedPrices 非空时改述为相邻幸存行比值（如「surviving-row ratio」），与合并证据通道同口径。
0130| - **复现**：`repro-r11-coordinator.test.ts` D-cand-6；Astra `r11.test.ts` recorded gap avoids single-day claim。
0131| - **修复方向**：splitRecordHypothesisText 在 gapDroppedPrices 非空时把 single-day 改述为 previous-surviving-row 措辞。
0132| 
0133| ### 6.7 D-06 合并锚点混合间隙说明漏 possible 集（Astra，协调员复现）
0134| 
0135| - **严重度**：P3｜**状态**：CONFIRMED
0136| - **位置**：`src/core/split-audit.ts:1023-1042`（definite 分支 else-if possible）、对照 `split-audit.ts:347-367`（droppedPriceGapText 双句支持）
````

