# P048 ActionAudit T013 修复报告

独立审查（Codex gpt-6.3-astra）30 条问题（R-01–R-26、S-01、C-01–C-03）全部修复。修复按协调员裁定（`00_control/BUILD_LOG.md` 末节）实现；裁定与审查报告修复方向或 repro 字面 setup 冲突时以裁定为准，偏离逐项记录于 §4。

## 1. 分组提交

| 组 | Commit | 内容 |
| --- | --- | --- |
| fix-1 状态正确性 | `d32645b` | R-01 R-02 R-03 R-04 R-05 R-16 C-01 |
| fix-2 设计裁定 | `58a0f48` | R-06 R-07 R-08 R-09 R-14 |
| fix-3 追溯与输入 | `57df057` | R-10 R-11 R-12 R-13 R-15 R-17 R-22 R-23 R-24 C-02 C-03 S-01 |
| fix-4 UI 竞态 | `d210da8` | R-20 R-21 |
| fix-5 门禁补强 | `efa0dd9` | R-18 R-19 R-25 R-26 + repro 迁入 tests/unit |

每组门禁证据：`evidence/test_logs/FIX-<n>-gates.txt`。

## 2. 逐条修复说明

### fix-1（`d32645b`）

- **R-01 拆股窗口隔离**：`sortedPriceWindows` 增加 `WindowBounds`，同 symbol 相邻拆股 exDate 截断前后窗；假设检测改锚点式，窗口同时受相邻锚点与相邻拆股 exDate 双重截断。相邻两次正确 2:1 拆股不再互相污染中位数。
- **C-01 假设合并**：索引间距 ≤ `SPLIT_WINDOW_SIZE`(5) 的相邻无记录锚点合并为一条假设，组合窗口选候选、eventDate 取首锚点、证据含各单日比值（`SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO`）。守卫用组合跳变（单日比值连乘）与对数残差比较——100→70→50 的第二腿单日比值离无跳变更近，逐锚点守卫会误杀合并假设；单锚点时组合跳变与旧守卫等价。
- **R-02 拆股因子剥离**：分配观察区间 `(prevDate, exRowDate]` 内的拆股因子 Πr 从 m_observed 剥离，`mDistribution = mObserved × Πr`，证据新增 `DIST.SPLIT_FACTOR_STRIPPED`（含拆股行引用）。D 按 §6.3 相对 P_prev 口径登记于 DATA_DICTIONARY。
- **R-03 区间联合**：按 `(symbol, prevRow, exRow)` 聚类同区间事件；每种解释的理论乘数改为各事件 `1 − D_kind_i/P_prev` 连乘；证据 `DIST.INTERVAL_JOINT` 列各事件金额与乘数；累计链每区间只乘一次。
- **R-16 累计断链**：累计链用 `started` 标志区分未初始化与已断链，任一环不可计算后保持 undefined，不再 `?? 1` 重启。
- **R-04/R-05 被删行传递**：`FileParseResult.droppedRows`（解析器从原始单元格提取 symbol/sessionDate/exDate/actionType）；Worker 以行号对照解析前后集合生成 validation dropped。`checkSessions` 接收 droppedIntraday（按 symbol+sessionDate 归属，无法归属者保守归属全部组）：有被删行则该日 INDETERMINATE，证据 `SESSION.DROPPED_ROWS` 引用被删行。`checkDistributionEvents` 接收 droppedActions（按 symbol+exDate）：现金类被删行存在则 INDETERMINATE，证据 `DIST.DROPPED_ACTION`；全部现金行被删的日期建合成组。签名保持向后兼容（可选参数）。

### fix-2（`58a0f48`）

- **R-06 语义化合并**：`cash_dividend` 按供应商 Dividends 字段原样转录；INCLUDES_CAPITAL_GAINS 时派生普通金额 = cash 总额 − 资本利得总额，为负 → INDETERMINATE + `DIST.FIELD_SEMANTICS_CONTRADICTION` 证据；ORDINARY_ONLY 时普通 = cash 总额；UNKNOWN 解释照旧呈现。解释由派生金额构造（TOTAL = 普通+资本利得；DOUBLE_COUNT = 普通+2×资本利得；UNKNOWN_COUNTED = 普通+资本利得+未知）。ProfilePanel 旁注与 DATA_DICTIONARY 同步。AA-05（UNKNOWN）结论不变。
- **R-07 确认标准**：已记录拆股价格偏差升级 CONFIRMED 仅当观察比值在 priceTolerance 内匹配另一具体候选（冻结候选集加 1.0 无效应候选）且超出容差反驳记录比例；否则 SUSPECTED。证据 `SPLIT.ALTERNATIVE_FACTOR_MATCH` / `SPLIT.PRICE_DEVIATION_UNCONFIRMED`。AA-02 反证用例（observed 1 vs expected 2）仍 CONFIRMED。
- **R-08 Session 口径约束**：CONSISTENT 须 priceBasis 与 volumeBasis 均 ≠ UNKNOWN，否则 INDETERMINATE；CONFIRMED 在任一口径 UNKNOWN 时降 SUSPECTED；SUSPECTED 不变。missingEvidence 记录口径缺失。
- **R-09 分配口径约束**：TOTAL 匹配分支在 priceBasis UNKNOWN 时降 INDETERMINATE，其余结论不变。
- **R-14 验证分级**：`evidence.ts` 明示两代码集——确定性数据矛盾类（INVALID_OHLC、DUPLICATE_SYMBOL_DATE、NON_POSITIVE_PRICE、INVALID_VOLUME、INVALID_CASH_AMOUNT、INVALID_SPLIT_RATIO、CURRENCY_CONFLICT）→ CONFIRMED；输入不足类（21 个 code：MISSING_*、INVALID_UTF8、FILE_TOO_LARGE、TOO_MANY_*、RAGGED_ROW、INVALID_DATE、INVALID_TIMESTAMP、PARSE_STRUCTURE_MISMATCH 等）→ INDETERMINATE；未归类 code 默认 INDETERMINATE（fail-safe）；WARNING 维持 SUSPECTED/LOW。代码表写入 DATA_DICTIONARY。

### fix-3（`57df057`）

- **R-10 纳秒级时间戳比较**：`orderBars` 改为正则拆（主体、小数位、偏移），毫秒主体 Date.parse，小数余部补齐 6 位（纳秒尺度）字符串比较；无法解析 → 原 INDETERMINATE 路径。.0001/.0002 倒序 parity 用例在 fix-5 补入 oracle-parity。
- **R-11 文件身份**：Worker 检测同名文件，冲突时身份 `${role}:${fileName}`，贯穿 parser sourceFile、manifest fileName、RowRef；无冲突保持原名。`lookupIssueRow` 按身份精确匹配。
- **R-12 Session 证据引用**：`SESSION.DAILY_BAR`（日线行引用，supporting）与 `SESSION.UNKNOWN_LABELS`（未知标签行引用，counter）进入 finding 证据。
- **R-13 UNKNOWN 口径观察证据**：`SPLIT.PRICE_OBSERVED` / `SPLIT.VOLUME_OBSERVED` 在无期望因子可判时仍输出观察比值与窗口行引用。
- **R-15 exDate 保留**：已记录拆股 finding eventDate = 声明 exDate；`SplitHypothesis` 增加 `declaredExDate`/`firstObservedDate`，hypothesis 文本与 `SPLIT.ACTION_RECORD` 证据注明首次观察交易日。Timeline 竖线/标签改锚定最近交易点（`anchor.time`），xTicks 标签仍为 eventDate——非交易日 exDate 标记不再消失。
- **R-17 聚合文本**：`SESSION.ALL_AGGREGATE` 文本按 regular/all 双结果四组合生成，undefined 时用中性文本，不再误述。
- **R-22 显式不映射哨兵**：`mapping[field]===''` → 不读列；必填字段 '' → `MISSING_REQUIRED_COLUMN`；symbol '' 走 defaultSymbol/MISSING_SYMBOL。UI (none) 传 '' 而非删键；`missingRequiredFields` 把 '' 计为缺失。DATA_DICTIONARY 登记。
- **R-23 引号感知表头预览**：`csv.ts` 导出 `parseHeaderRecord`（scanRecords + 记录解析 preview 1）；ImportWizard 预览复用之。
- **R-24 键占用**：`validatePriceRows` 先做 OHLC/volume/adjClose 检查，无 ERROR 才做 duplicate+currency 检查并注册键；首个有效行胜出，双有效行仍 DUPLICATE。
- **C-02 引号扫描**：`scanRecords` 仅字段起始识别引号（跟踪 fieldStart，`""` 转义，闭合后 fieldStart=false），与解析器语义一致。
- **C-03 数值界**：解析层 decimal 字段长度 ≤64 且 |exponent|≤30，超界 `INVALID_NUMBER`；integer 字段长度 ≤64。`decimalToString` 调整指数超出 ±30 改科学计数（`toExponential()`，非有限值守卫）。
- **S-01 公式防护**：`csvField` 防护判定前剥离全部 Unicode 空白、零宽字符（ZWSP/ZWNJ/ZWJ/BOM）与控制字符（0x00–0x1F、0x7F）前缀；首个剩余字符 ∈ `= + - @ | %` → 前置单引号。矩阵 68 组合全绿。

### fix-4（`d210da8`）

- **R-20 运行代次**：`App.runAudit` 点击即同步分配 requestId/代次并进入 running 态，快照 slots/config/defaultSymbol；文件读取完成后校验代次再取/建 Worker 发送。cancel/startOver 使代次失效，读取完成不得发送。
- **R-21 导入竞态**：ImportWizard 函数式更新 slots（prop 改 SetStateAction），per-role 加载序号丢弃过期读取；加载状态上提 App（loadingRoles），加载中禁用 Continue/Run，槽位显示 `slot-loading-{role}` 指示；loadDemo 函数式合并。
- **E2E 新增**：flow 9（读文件期取消→换 profile 重跑→末次胜出）、flow 10（大+小文件先后选→manifest 双文件）。

### fix-5（`efa0dd9`）

- **R-18 Oracle 对齐**：拆股累计按 symbol 独立（`cumulativeBySymbol`，顶层字段保留单 symbol 兼容）；`splitWindows` 输出每个拆股的隔离窗口（`splitWindow` 保留首项）；跳变候选改窗口中位数 + Decimal `ln` 对数残差；分配按区间聚类、拆股剥离、新增累计 observed/理论乘数字段，断链为 null。8 个 fixture 的 `expected.json` 由 oracle 重生成，逐字段 diff 确认既有值零变化（仅新增字段）。Parity 测试改用 oracle 累计值独立断言（不再 TS 连乘代替）；新增多 symbol 累计、跳变窗口中位数、亚毫秒排序 parity 用例。
- **R-19 精确断言**：`audit.test.ts` fixture 断言改精确 `category:status` 多重集（逐 fixture 对照 derivation 人工核验，每 fixture 恰一条 finding）+ 错误 CONFIRMED 计数 = 0。1000 扰动补 Worker 路径版本（经 `handleAuditRequest` 断言无 CONFIRMED/CONSISTENT SPLIT；生成器抽到 `fixture-helpers.ts` 与假设扫共用同一种子）。
- **R-25 Perf 断言**：`gen-perf-data.mjs` 在 2500 日数据第 1250 日植入 2:1 拆股（拆股后 close 50、volume 2,000,000，intraday 同步后拆股值保持 session 一致）；perf 断言 manifest rowCount 精确值（Overview manifest 行加 `manifest-row-{role}`/`manifest-rowcount-{role}` testid）+ SPLIT finding 存在；50k 断言 manifest 50000。
- **R-26 隐私门禁**：`verify-privacy.mjs` 针集补 `fetch(`、`XMLHttpRequest`、`WebSocket`、`EventSource`、`document.cookie`、`caches`（词边界匹配，避免 React 内部 `cacheSignal` 误报）；`storage.spec.ts` 加 Cookie 与 Cache API 运行时检查（页面 + Worker）；`network.spec.ts` 加导出 HTML 经 file:// 打开零网络断言。配套：Vite `modulePreload.polyfill=false`（polyfill 向 bundle 注入 `fetch(`）；papaparse 替换为自研 CSV 解析器并卸载（其 bundle 含 XHR NetworkStreamer 死代码）。
- **性能修复（R-25 支撑）**：自研解析器采用 indexOf 切片扫描 + scanRecords 无引号/CR 快速路径；Decimal 字面量驻留缓存（有界 8192）；Findings 列表分页渲染（250 行/页 + Show all，选中页外 finding 自动展开）。250k intraday 解析快于 papaparse 基线。
- **Repro 迁移**：12 个 repro 文件迁入 `tests/unit/`（共 38 个测试，含新增 2 个边界用例），原文件自 `evidence/review/` 删除（git 历史保留）；迁移时去除 console.log，断言未弱化。

## 3. 既有单测改写与理由

| 测试 | 改写 | 理由 |
| --- | --- | --- |
| `split-audit.test.ts` 旧“post-split price violates factor → CONFIRMED” | 拆为候选匹配型（post close 100，ratio 1 匹配 1.0 候选）→ CONFIRMED + `SPLIT.ALTERNATIVE_FACTOR_MATCH`；市场波动型（post close 60，ratio 1.667 无候选）→ SUSPECTED + `SPLIT.PRICE_DEVIATION_UNCONFIRMED` | R-07 新确认标准 |
| `split-hypothesis.test.ts` 记录型确认用例 | post close 改 33（ratio≈3.03 匹配 3:1）→ CONFIRMED；新增 post close 60 → SUSPECTED | R-07 |
| `distribution-audit.test.ts` INCLUDES 臂 | 字段式记录 cash_dividend 4.20（=1.20+3.00）/ 1.25（=1.20+0.05）；“AA-05 CONSISTENT under INCLUDES”改字段式记录并断言派生 ordinary `'1.2'`；新增 AA-05 字面量记录与 INCLUDES 矛盾 → INDETERMINATE 用例 | R-06 语义化合并 |
| `session-audit.test.ts` CONSISTENT/CONFIRMED 用例 | 改用已声明口径配置（UNADJUSTED/UNADJUSTED）；新增默认 UNKNOWN → INDETERMINATE / SUSPECTED 降级断言 | R-08 |
| `audit.test.ts` 验证组装测试 | 伪 code `DUPLICATE_DATE` 改真实 `DUPLICATE_SYMBOL_DATE`（formulaId 同步） | R-14 分级后伪 code 默认 INDETERMINATE，断言须用真实确定性矛盾 code |
| `audit.test.ts` fixture 断言 | “expected status present”改精确多重集 + 错误 CONFIRMED=0 | R-19（这是门禁加强本身） |
| E2E flow 3/7 第二跑 | INCLUDES 期望 CONSISTENT 改 ORDINARY_ONLY → CONSISTENT；截图名 `T012-03b-aa05-includes-consistent.png` → `T012-03b-aa05-ordinary-consistent.png` | R-06：AA-05 原始记录与 INCLUDES 声明矛盾 → INDETERMINATE |
| `distribution-audit.test.ts` 累计断言 | TS 连乘期望改 oracle `cumulativeObserved`/`cumulativeTheoreticalOrdinary` 直接断言 | R-18 |
| `export-render.test.ts` Papa 往返解析 | 改自研独立 RFC4180 读取器（`fixture-helpers.parseCsvObjects`） | R-26：papaparse 卸载；独立实现避免与产品解析器同源 |

## 4. 与裁定的偏离

1. **R-22 repro setup**：原 repro 用“缺键”表示不映射；裁定定义 `''` 哨兵。迁移测试 setup 改为 `adj_close: ''`，断言（adjClose undefined）不变，并新增必填字段 `''` → `MISSING_REQUIRED_COLUMN` 断言。缺键仍为自动匹配（既有映射契约：部分映射时其余标准列按名读取），故不采纳原 repro 的字面 setup。
2. **C-03 repro 期望**：原 repro 期望 1e999999 行保留且序列化有界；裁定要求解析拒绝。迁移测试改为断言拒绝（`INVALID_NUMBER`、rows=1、dropped 记录）+ 直接 `Decimal('1e999999')` 序列化有界（更严），并加 1e30 接受 / 1e31 与 65 字符字段拒绝的边界用例。
3. **C-01 守卫形式**：裁定要求组合窗口选候选；守卫实现为组合跳变（单日比值连乘）的对数残差比较，而非逐锚点比较。逐锚点守卫在 100→70→50 情形会误杀合并假设（第二腿离无跳变更近）；组合形式在单锚点时与旧守卫等价，结论封顶不变。属实现形式选择，不改变裁定语义。
4. **R-26 针集匹配方式**：`caches` 等标识符针采用词边界正则匹配而非子串匹配。子串匹配命中 React 内部标识符 `cacheSignal`（与 Cache API 无关）；词边界仍命中任何真实 `caches` 全局使用。针集内容与裁定一致。
5. **papaparse 替换（R-26 配套）**：裁定未要求换解析器，但 `XMLHttpRequest` 针必然命中 papaparse 的 NetworkStreamer 死代码。自研解析器复刻其记录/引号语义（字段起始引号、`""` 转义、畸形尾随引号与未闭合引号的错误行归属、尾随分隔符的空记录），由既有 CSV 测试集 + 迁移 repro 全量验证；papaparse 依赖已卸载。
6. **Findings 分页渲染（R-25 支撑）**：裁定未要求 UI 改动。2501 条 finding 全量渲染使 perf 门禁在共享 VM 负载下超限；分页（250/页 + Show all + 选中自动展开）保留全部功能与可达性，perf 断言（manifest 精确行数 + SPLIT finding 存在）不变。

## 5. 最终门禁（fix-5，`evidence/test_logs/FIX-5-gates.txt`）

| 命令 | Exit | 结果 |
| --- | --- | --- |
| `npm run typecheck` | 0 | — |
| `npm run test` | 0 | 26 files / 224 tests 全过（含迁移 repro 38/38） |
| `npm run build` | 0 | — |
| `npm run test:e2e` | 0 | 16 passed（含 perf 两项） |
| `npm run verify:fixtures` | 0 | oracle == expected.json 全过 |
| `node scripts/verify-privacy.mjs` | 0 | 11 针全 PASS |

Repro 基线 30 failed / 6 passed（36 tests）→ 迁移后 38/38 全绿（36 原断言 + 2 新增边界用例）。

Perf 实测（min-of-3，全量 attempts 与负载披露于 `evidence/test_logs/T012-perf.txt`）：50k daily min 1491ms（限 5000）；250k intraday min 6873ms（限 8000；attempts 7009/8939/6873，loadavg 2.3–2.9）。

## 6. 环境事件记录

- fix-2/fix-3 期间 VM load 14–19，250k 行单测出现 TestTimeoutError flake（与审查基线同类），隔离重跑通过；fix-5 全量运行 224/224 无 flake。
- 2026-12-13 03:38 workspace 写入触发 Disk quota exceeded（文件系统尚有 37G，配额层拦截）；清理自有 npm/tmp/perf 缓存约 280M 后恢复。
- fix-4 门禁时 perf 250k 在 loadavg 13–14 下超限；fix-5 以解析器/渲染优化解决，最终门禁通过。attempts 与负载全程披露，未放宽限额、未改 min-of-3 口径。
