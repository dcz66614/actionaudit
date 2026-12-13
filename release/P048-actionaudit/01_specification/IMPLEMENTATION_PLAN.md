# P048 ActionAudit（行动账）实施计划书

**副标题：14 个原子任务、独立数学 Oracle、证据型 UI 与可核验发布合同**

  项目           冻结值
  -------------- ----------------------------------------------------------
  PROJECT_ID     `P048`
  SLUG           `actionaudit`
  SPEC_VERSION   `1.0.0`
  计划状态       `READY_FOR_DISPATCH / NO_CODE_BUILT`
  权威产品契约   `PROJECT_BOOK.md 1.0.0`
  立项日期       2026-11-29
  总工程预算     76 小时；硬上限 88 小时
  现金预算       £0 / \$0
  周期           单人两周
  许可证         MIT
  总控           Muse（只调度、运行门禁、核验、归档，不写业务代码或测试）

> 本计划中的工时、阈值、性能和测试数字都是待施工门槛，不是已运行成绩。每一张编码、修复、审查或集成任务卡都必须在
> Muse 已实测可用的免费模型平台开启全新会话；不依赖旧聊天记忆。

------------------------------------------------------------------------

## 0. 不可变施工决策

1.  **产品范围以 `PROJECT_BOOK.md` 为唯一权威。**
    如计划与项目书冲突，先停工并提交 ADR，不得由施工 Agent 自行解释。
2.  只实现日线 OHLCV + 公司行动 CSV 的审计；intraday
    为可选输入，只做带显式 `pre/regular/post/unknown` 标签的聚合对照。
3.  **不抓取数据、不调用 API、不自动修复。** 禁止
    yfinance、Massive、PandaData 运行时联网；禁止
    LLM/GPU/账号/数据库/遥测。
4.  输入原始字节永不修改。所有计算只产生报告；原始文件
    SHA-256、字节数、行号必须可追溯。
5.  未知价格口径、成交量口径、分配字段语义或 session 标签不得判为
    `CONSISTENT`。
6.  无显式公司行动记录的 split-like 价格跳变最多为
    `SUSPECTED_ANOMALY`，不能确认为拆股。
7.  现金分红、资本利得分配、返还资本和未知现金分配必须区分；禁止把
    `Dividends` 和 `Capital Gains` 机械相加而不先确认字段语义。
8.  任何 findings
    都必须含支持证据、反证、替代解释、缺失证据和原始行号；不输出不可解释的总分。
9.  全部验证使用合成数据，零真人参与；测试 oracle 与产品核心实现独立。
10. 开工前必须完成四份规范实体文件的内容与章节一致性核验，并归档到
    Drive。
11. 默认目标系统为 Muse 本轮实测 VM；历史环境记录为 Linux，T001
    必须重新探测。未在 Windows 实跑时只能写 `WINDOWS_NOT_TESTED`。
12. 76 小时为计划工作量，88 小时为绝对上限。若预计超过 88
    小时，先削减非核心 UI，不得扩张预算或引入收费服务。

## 1. 里程碑与工时

  -----------------------------------------------------------------------------------------------------------
  阶段                   任务                          计划小时 退出门槛
  ---------------------- ---------------- --------------------- ---------------------------------------------
  S0 契约与工程骨架      T001--T002                           6 环境、目录、版本锁、数据契约冻结

  S1 数学内核与解析      T003--T008                          40 Oracle、解析、拆股、分配、session
                                                                检查全部通过

  S2 报告与交互          T009--T011                          17 报告 Schema、哈希、时间轴、证据面板和导出完成

  S3                     T012--T014                          13 自动化回归、隐私/离线门禁、审查和发布包通过
  集成、独立审查、发布                                          

  **合计**               **T001--T014**                  **76** **硬上限 88 小时**
  -----------------------------------------------------------------------------------------------------------

### 1.1 依赖图

``` mermaid
flowchart TD
  T001[T001 环境与仓库] --> T002[T002 契约冻结]
  T002 --> T003[T003 合成 Fixtures + 独立 Oracle]
  T002 --> T004[T004 CSV 解析与校验]
  T003 --> T005[T005 拆股因子内核]
  T004 --> T005
  T005 --> T006[T006 Split 假设与反证]
  T005 --> T007[T007 分配分类与 Adj Close]
  T004 --> T008[T008 Session 聚合]
  T006 --> T009[T009 报告 Schema 与哈希]
  T007 --> T009
  T008 --> T009
  T009 --> T010[T010 Worker 与 UI 时间轴]
  T010 --> T011[T011 Evidence Inspector + 导出]
  T011 --> T012[T012 E2E / 离线 / 隐私]
  T012 --> T013[T013 独立审查与修复]
  T013 --> T014[T014 发布冻结与交接]
```

允许 T006、T007、T008 在接口冻结后分开目录并行施工；不得同时修改
`types.ts`、`report.ts` 或同一 UI 文件。合并由集成施工 Agent 执行，Muse
只运行门禁和归档，不写业务代码。

## 2. T001 环境探测与版本策略

T001 必须执行并归档真实输出：

``` bash
node -v
npm -v
node -p "process.platform + ' ' + process.arch"
git --version
python --version
```

Linux 追加：

``` bash
uname -a
cat /proc/meminfo | head -n 3
df -h .
```

Windows 使用 PowerShell：

``` powershell
$PSVersionTable
Get-ComputerInfo | Select-Object WindowsProductName, OsArchitecture, CsProcessors, CsTotalPhysicalMemory
Get-PSDrive
```

记录： - OS、CPU 架构、CPU 核数、内存、磁盘空间； -
Node/npm/Git/Python/浏览器/Playwright 版本； -
工作区绝对路径、当前分支、base commit； - 是否已安装 Playwright
浏览器； - 实测日期与命令退出码。

目标版本家族：Node 24.x、React 19.x、TypeScript 5.x、Vite
7.x、Vitest、Playwright。精确补丁版本由 T001 的兼容实测确定并锁入
`package-lock.json`。不得下载运行时依赖，不得使用 CDN。

Python 仅用于测试期独立 Oracle；产品运行不依赖 Python。若 VM 没有
Python，T003 在独立 `oracle/` 目录使用纯 Node
标准库编写第二实现，并在交接中说明原因；不得因此给产品增加 Python
运行依赖。

## 3. 工作区布局

``` text
P048-actionaudit/
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── index.html
├── README.md
├── LICENSE
├── THIRD_PARTY_NOTICES.md
├── .gitignore
├── src/
│   ├── core/
│   │   ├── types.ts
│   │   ├── decimal.ts
│   │   ├── validate.ts
│   │   ├── split-audit.ts
│   │   ├── distribution-audit.ts
│   │   ├── session-audit.ts
│   │   ├── evidence.ts
│   │   └── audit.ts
│   ├── io/
│   │   ├── csv.ts
│   │   └── export.ts
│   ├── worker/
│   │   ├── protocol.ts
│   │   └── audit.worker.ts
│   ├── data/
│   │   └── fixtures.ts
│   └── ui/
│       ├── App.tsx
│       ├── ImportWizard.tsx
│       ├── ProfilePanel.tsx
│       ├── Overview.tsx
│       ├── Timeline.tsx
│       ├── Findings.tsx
│       ├── EvidenceInspector.tsx
│       ├── ExportPanel.tsx
│       └── styles.css
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── privacy/
│   └── fixtures/
├── oracle/
│   ├── reference_math.py
│   └── README.md
├── scripts/
│   ├── verify_fixtures.mjs
│   └── verify_release.mjs
├── docs/
│   ├── DATA_DICTIONARY.md
│   ├── KNOWN_LIMITATIONS.md
│   └── TEST_PLAN.md
├── REVIEW_INDEX.md
├── REVIEW_PACK_01.md
└── evidence/
    ├── environment/
    ├── test_logs/
    ├── screenshots/
    ├── hashes/
    └── release/
```

所有绝对路径以 T001 记录为准；禁止假设用户目录或盘符。

## 4. 数据与接口契约（T002 冻结）

### 4.1 输入

`prices.csv` 必需字段：`date, open, high, low, close, volume`；可选
`symbol, adj_close, currency`。

`actions.csv`
可选字段：`symbol, ex_date, action_type, cash_amount, currency, split_num, split_den, source_ref`。

`intraday.csv`
可选字段：`symbol, session_date, timestamp, session, open, high, low, close, volume`。

最大输入规模： - 20 个 symbol； - 100,000 行日线； - 10,000
行公司行动； - 250,000 条 intraday bars； - 单文件 25 MiB。

多层表头、非 UTF-8、无法确定的多 ticker
列结构必须拒绝并说明导出/映射要求，不得猜测。

### 4.2 核心配置

``` ts
interface AuditConfig {
  priceBasis: "UNADJUSTED" | "SPLIT_ADJUSTED" | "UNKNOWN";
  volumeBasis: "UNADJUSTED" | "SPLIT_ADJUSTED" | "UNKNOWN";
  adjCloseSemantics: "TOTAL_RETURN_ADJUSTED" | "PROVIDER_DEFINED" | "UNKNOWN";
  dividendsFieldSemantics: "ORDINARY_ONLY" | "INCLUDES_CAPITAL_GAINS" | "UNKNOWN";
  priceTolerancePct: number;
  volumeSupportTolerancePct: number;
  sessionPriceTolerancePct: number;
  sessionVolumeTolerancePct: number;
}
```

容差初始默认值： - 拆股窗口价格比例相对误差：8%； -
成交量佐证相对误差：45%； - session OHLC 相对误差：0.1%； - session
Volume 相对误差：0.5%。

这些是用于合成验证的启发式默认值，不是行业标准；必须在报告配置中明示，可在
UI 修改。容差只能影响支持强度，不得将没有行动记录的价格跳变确认为拆股。

### 4.3 Worker 契约

``` ts
type WorkerRequest =
  | { type: "AUDIT"; requestId: string; input: AuditInput; config: AuditConfig }
  | { type: "CANCEL"; requestId: string };

type WorkerResponse =
  | { type: "PROGRESS"; requestId: string; percent: number; stage: string }
  | { type: "RESULT"; requestId: string; report: AuditReport }
  | { type: "ERROR"; requestId: string; code: string; message: string };
```

单 Worker 负责计算；UI 只展示结果，不重复计算。取消操作必须使旧
requestId 结果被丢弃，不能覆盖新一次审计。

## 5. 任务卡（每张卡独立新会话）

### P048-T001 --- 环境探测、仓库骨架与依赖锁（3h）

-   目标：记录 VM 实测环境，创建仓库和可重复构建骨架。
-   输入：本计划、四份规格文件、Muse 指定工作区。
-   输出：`package.json`、锁文件、基础配置、`evidence/environment/T001.md`。
-   禁止修改：项目书、计划书、后续数据契约。
-   验收命令：`npm ci`、`npm run typecheck`、`npm run test`、`npm run build`。
-   证据：完整环境输出、命令日志、commit SHA、锁文件 SHA-256。
-   完成定义：干净安装、空测试、空构建全部退出码 0；版本已冻结。
-   失败回退：回退到最后成功的基础 commit；不得用 CDN
    或全局未锁定包替代。

### P048-T002 --- 标准类型、CSV Schema 与口径配置冻结（3h）

-   目标：建立
    `PriceRow`、`CorporateAction`、`IntradayBar`、`AuditConfig`、`AuditFinding`、`AuditReport`
    和 Worker 协议。
-   输入：项目书 §6--§8。
-   输出：`src/core/types.ts`、`src/worker/protocol.ts`、`docs/DATA_DICTIONARY.md`。
-   禁止修改：T001 依赖锁、UI 组件、算法文件。
-   验收：类型检查通过；Schema
    正例/反例单测齐全；字段名、状态枚举和口径选项与项目书一致。
-   证据：类型定义、Schema 测试、数据字典、冻结 commit。
-   完成定义：所有后续任务可只依赖冻结接口。
-   失败回退：接口未冻结不得启动 T003--T011。

### P048-T003 --- 合成 Fixtures 与独立数学 Oracle（7h）

-   目标：建立独立的拆股/分配数学 oracle 和固定合成案例。
-   输入：项目书 §6、§10。
-   输出：`oracle/reference_math.py`、`tests/fixtures/AA-01..AA-08`、`tests/unit/oracle-parity.test.ts`。
-   禁止修改：`src/core/*.ts`、UI、Worker。
-   验收：至少 8 个 fixture；独立 oracle 能计算 split price/volume
    因子、cash distribution multiplier 和两种 capital-gain 解释。
-   证据：fixture 原始 CSV、oracle 输出、逐案例公式、固定 seed。
-   完成定义：TS 测试可与独立 oracle 比对；不得由同一实现生成 expected
    和 actual。
-   失败回退：数学口径有歧义时回到项目书 ADR，不允许自行换公式。

### P048-T004 --- CSV 解析、列映射和输入校验（5h）

-   目标：解析三类 CSV，保留源行号，校验
    OHLC、日期、币种、事件和规模限制。
-   输入：T002 契约、T003 fixtures。
-   输出：`src/io/csv.ts`、`src/core/validate.ts`、对应 unit tests。
-   禁止修改：拆股/分配算法、UI。
-   验收：正确接受平面 UTF-8 CSV；拒绝重复日期、负
    volume、非正价格、非法 OHLC、无效 split
    ratio、超限文件；未知字段语义保持 UNKNOWN。
-   证据：正反例测试日志、行号追踪样例、输入 hash。
-   完成定义：每个解析行都能定位到源文件与原始行号。
-   失败回退：解析歧义必须明确报错，不允许 silent coercion。

### P048-T005 --- 拆股因子数学内核（9h）

-   目标：实现有理拆股比例、累计价格/成交量反向因子和口径条件判断。
-   输入：T003 oracle、T004 标准行。
-   输出：`src/core/decimal.ts`、`src/core/split-audit.ts`。
-   禁止修改：分配算法、session 算法、报告/UI。
-   验收：2:1、3:2、反向拆股、多事件累计、已拆股调整和 UNKNOWN
    口径案例与 oracle 一致；价格因子与 volume 因子互为倒数。
-   证据：公式 parity、边界测试、固定案例报告。
-   完成定义：100% 固定 split fixtures 通过。
-   失败回退：回退模块；不得用普通 `number` 四舍五入掩盖十进制错误。

### P048-T006 --- Split-like 假设、成交量佐证与反证（7h）

-   目标：计算窗口中位数、候选拆股比例、价格残差、成交量佐证及替代解释。
-   输入：T005。
-   输出：`src/core/split-audit.ts`
    的候选/证据部分、`tests/unit/split-hypothesis.test.ts`。
-   禁止修改：T005 基础因子函数、分配/session 模块。
-   验收：无 action record 的 2:1/4:1 形状最多
    `SUSPECTED_ANOMALY`；真实价格冲击 fixture 不得
    `CONFIRMED`；成交量缺失时降级。
-   证据：false-positive fixture、support/counter-evidence
    JSON、状态矩阵。
-   完成定义：零个无行动记录的案例被确认成拆股。
-   失败回退：若候选规则误报，降低结论状态，不得通过提高阈值把案例隐藏。

### P048-T007 --- 分配分类与 Adj Close 因子检查（6h）

-   目标：区分普通现金分红、资本利得分配、返还资本和未知分配；比较不同口径的调整乘数。
-   输入：T003 oracle、T004 行、T005 十进制工具。
-   输出：`src/core/distribution-audit.ts`、对应 tests。
-   禁止修改：split/session 模块、报告/UI。
-   验收：`F=AdjClose/Close`；`F_prev/F_ex` 与 `1-D/P_prev`
    对照；ordinary-only 与 total-distribution
    两种解释分别输出；未知字段语义必须降级。
-   证据：AA-04/AA-05/AA-06 报告和 oracle parity。
-   完成定义：资本利得不会被静默并入普通分红；不会双计后仍输出
    CONSISTENT。
-   失败回退：任何供应商字段含义不明时输出 INDETERMINATE。

### P048-T008 --- Session-aware intraday 聚合（6h）

-   目标：按用户标签聚合 regular-only 和 all-session bars，比较日线
    OHLCV。
-   输入：T004 标准 intraday 行、T003 fixtures。
-   输出：`src/core/session-audit.ts`、`tests/unit/session-audit.test.ts`。
-   禁止修改：split/distribution 内核。
-   验收：regular-only O/H/L/C/V 与人工 oracle 一致；盘前/盘后污染
    fixture 被识别；unknown session 标签不能生成"已验证"结论。
-   证据：AA-07/AA-08 两条聚合轨迹、逐行来源。
-   完成定义：不依赖交易所日历，不自行推断标签。
-   失败回退：缺少 session_date/timestamp offset/session 时返回
    INDETERMINATE。

### P048-T009 --- 证据装配、状态机与 SHA-256 清单（4h）

-   目标：统一所有算法 findings，构建报告 Schema 和原始文件身份清单。
-   输入：T006--T008 输出。
-   输出：`src/core/evidence.ts`、`src/core/audit.ts`、`src/io/export.ts`
    的报告数据部分。
-   禁止修改：算法核心和 UI。
-   验收：四态规则严格；每条 finding 有 row
    refs、formulaId、support/counter、alternatives、missing
    evidence；每个文件 SHA-256。
-   证据：Schema validation、哈希复算、报告样例。
-   完成定义：未知不能被转成 CONSISTENT；`raw_data_modified=false`。
-   失败回退：缺失来源时降级状态，不得伪造行号或 hash。

### P048-T010 --- Worker 与主界面可视化（8h）

-   目标：实现单 Worker、导入向导、口径配置、总览、时间轴和发现列表。
-   输入：T009 报告契约。
-   输出：`src/worker/audit.worker.ts`、`src/ui/ImportWizard.tsx`、`ProfilePanel.tsx`、`Overview.tsx`、`Timeline.tsx`、`Findings.tsx`。
-   禁止修改：核心数学模块、报告 Schema。
-   验收：导入→配置→运行→结果完整；Worker 可取消；旧 requestId
    不覆盖新结果；时间轴事件标记与 findings 同步。
-   证据：Playwright 截图、Worker 测试、交互录屏或逐步截图。
-   完成定义：主路径无控制台错误，核心图表可读。
-   失败回退：先保留简洁时间轴和表格，禁止为视觉效果扩张依赖。

### P048-T011 --- Evidence Inspector 与导出（5h）

-   目标：实现支持/反证面板及 JSON/HTML/findings CSV 导出。
-   输入：T009 Schema、T010 UI。
-   输出：`src/ui/EvidenceInspector.tsx`、`src/ui/ExportPanel.tsx`、导出实现和测试。
-   禁止修改：算法状态、公式、输入解析。
-   验收：所有 finding 可查看支持、反证、替代解释、缺失证据；HTML
    转义；CSV 防公式注入；导出包含输入 hash 与口径。
-   证据：导出样例、恶意字符串测试、文件 SHA-256。
-   完成定义：离线报告可打开，finding 行号可追溯。
-   失败回退：优先保证 JSON/HTML 正确；低价值装饰可延后。

### P048-T012 --- 集成回归、E2E、离线与隐私门禁（4h）

-   目标：端到端验证全部主路径和数据保护约束。
-   输入：T001--T011。
-   输出：`tests/e2e/`、`tests/privacy/`、`evidence/test_logs/T012.md`。
-   禁止修改：未经任务卡授权不得改算法核心。
-   验收命令：

``` bash
npm ci
npm run typecheck
npm run test
npm run build
npm run test:e2e
npm run verify:fixtures
```

-   额外门禁：浏览器网络面板/自动化拦截确认审计期间无外部请求；检查无
    localStorage/IndexedDB/遥测调用；检查输入文件不被修改。
-   证据：完整 stdout/stderr、退出码、Playwright
    报告、截图、网络请求清单。
-   完成定义：全部命令真实退出码 0；不允许用模拟日志。
-   失败回退：失败项形成最小复现，交新会话修复；不得跳过门禁。

### P048-T013 --- 独立代码审查与修复（6h）

-   目标：由不同模型/独立会话审查数学、状态升级、数据保护、UI 和导出。
-   输入：冻结候选 commit、`REVIEW_INDEX.md`、源码审查包、测试日志。
-   输出：`05_code_review/REVIEW_REPORT.md`、修复 commit、回归日志。
-   禁止修改：审查 Agent 不直接编辑源码；修复必须另开全新会话。
-   审查重点：
    1.  拆股价格/成交量因子方向是否一致；
    2.  分红/资本利得是否存在双计；
    3.  真实价格冲击是否被错误确认成拆股；
    4.  UNKNOWN 是否错误变成 CONSISTENT；
    5.  row refs/hash 是否可信；
    6.  导出是否存在 HTML/CSV 注入；
    7.  是否有任何外部网络或持久化。
-   验收：P0/P1 为 0；P2 必须登记；所有修复重跑全量门禁。
-   证据：审查报告、问题复现、修复 commit、独立复测日志。
-   完成定义：审查者与构建者尽可能不同模型/不同会话。
-   失败回退：未关闭的核心问题退回 T001--T012 对应模块，不进入发布。

### P048-T014 --- 文档、打包、哈希与终审交接（3h）

-   目标：整理 README、运行说明、限制、依赖许可、源码清单和发布包。
-   输入：已通过 T012/T013 的冻结 commit。
-   输出：`source-release.zip`、`MANIFEST.sha256`、`SOURCE_FILE_LIST.txt`、`REVIEW_INDEX.md`、`REVIEW_PACK_01..N.md`、`evidence/release/`。
-   禁止修改：未批准不得改算法或功能。
-   验收命令：

``` bash
npm ci
npm run typecheck
npm run test
npm run build
npm run test:e2e
npm run verify:release
```

-   证据：commit SHA、源码 ZIP SHA-256、文件数、每文件
    hash、完整测试日志、截图、依赖许可报告。
-   完成定义：源码、构建产物、依赖锁、文档、测试证据和审查包均与冻结
    commit 对应；上传 Drive 后逐项核对。
-   失败回退：包/manifest 不一致则重新构建和核验，不允许手工改 hash。

## 6. 测试与审查策略

### 6.1 单元测试

-   `validate`：日期、OHLC、volume、symbol、币种、split ratio、action
    type。
-   `split-audit`：2:1、3:2、反向拆股、多事件、split-adjusted/raw
    basis。
-   `distribution-audit`：ordinary-only、capital-gains-included、unknown、多个同日分配、累计因子。
-   `session-audit`：regular-only、all-session、pre/post、unknown
    标签、早收盘标签由输入提供。
-   `evidence`：状态不能过度升级；反证缺失时保持弱结论。

### 6.2 独立 Oracle

-   Oracle 不导入产品代码。
-   至少 8 个固定 fixture；固定 seed 的 1,000 个随机扰动案例。
-   对拆股因子、分配乘数和 session OHLCV 聚合进行独立计算。
-   每个 fixture 存储 input、expected、oracle stdout 和 SHA-256。

### 6.3 E2E

Playwright 至少覆盖： 1. 打开应用并载入 AA-01； 2. 导入三类 CSV； 3.
改变价格/分配口径； 4. 运行审计并显示进度； 5. 点击 finding
查看支持/反证； 6. 导出 JSON/HTML/CSV； 7. 重新运行并确认旧结果不覆盖新
requestId； 8. 缺失 session 标签时显示 INDETERMINATE。

### 6.4 隐私与安全

-   审计期间网络请求应为 0（本地静态文件加载除外）。
-   不存在遥测、analytics、remote fonts、CDN。
-   不调用 `localStorage`、`sessionStorage`、`IndexedDB` 保存用户数据。
-   HTML 文本必须转义；CSV 防公式注入。
-   源文件导入后计算 hash；不得修改用户原文件。

### 6.5 独立审查

构建者与审查者使用不同模型或至少不同全新会话。审查包必须包含完整源文件或逐批源码文本、行号、冻结
commit、manifest、测试日志、fixture、运行截图和依赖清单。审查者不以 Muse
自评为依据。

## 7. Muse 调度与交接合同

Muse 只做： - 选用已实测免费模型平台； - 创建全新会话并传入任务包； -
记录任务状态、commit 和证据； - 运行门禁命令、核验日志、管理
worktree； - 由施工 Agent 合并，不亲自写业务代码； - 上传 Drive
并核对文件/哈希； - 生成 `REVIEW_INDEX.md` 和 `REVIEW_PACK_XX.md`； -
将四个规格文件和项目文件夹加入
ChatGPT「量产项目」来源（在权限与界面支持的前提下）。

每张任务卡必须携带： - `TASK_ID`； - 目标； - 输入路径和 base commit； -
输出路径； - 禁止修改的文件； - 验收命令； - 预期证据； - 完成定义； -
失败回退； - 本任务唯一文件所有权清单。

禁止并发编辑同一文件。优先 Git worktree；任务完成后先验收、再合并。

### 7.1 模型工种（不指定虚构模型名）

Muse 仅从自己已实测可用的免费模型清单中选择： - TypeScript 工程实现； -
数学/金融口径实现； - 独立 Python Oracle； - React/可视化； -
独立代码审查； - 集成、文档与发布。

不假定模型额度、速度或能力，不要求新账号，不要求付费服务。

## 8. 风险分级与处理

  ---------------------------------------------------------------------------------
  风险                     等级                    处理
  ------------------------ ----------------------- --------------------------------
  拆股因子方向错误         P0                      数学 oracle 阻断

  未知口径被判 CONSISTENT  P0                      fail-closed 状态测试

  无 action record         P0                      false-positive fixture
  的跳变被确认成拆股                               

  资本利得分配重复计入     P1                      双口径对照

  session 标签缺失仍输出   P1                      INDETERMINATE 门禁
  regular-session PASS                             

  输入文件被覆盖或上传     P1                      哈希与网络/存储检查

  HTML/CSV 注入            P1                      转义与公式注入测试

  图表布局细节             P2                      不阻断核心审计

  极端大文件超出规定上限   P2                      明确拒绝并提示分片，不无限扩容
  ---------------------------------------------------------------------------------

不为极低概率、低影响的装饰问题无限延期。核心数学、错误状态升级、原始数据保护和离线要求不可降级。

## 9. 交付目录与发布清单

``` text
P048-actionaudit/
├── 01_specification/
│   ├── PROJECT_BOOK.md
│   ├── PROJECT_BOOK.docx
│   ├── IMPLEMENTATION_PLAN.md
│   └── IMPLEMENTATION_PLAN.docx
├── 02_tasks_and_handoffs/
│   ├── TASK_INDEX.md
│   └── T001..T014/
├── 03_source/
│   ├── source-release.zip
│   ├── MANIFEST.sha256
│   ├── SOURCE_FILE_LIST.txt
│   └── Git commit metadata
├── 04_tests_and_evidence/
│   ├── environment/
│   ├── test_logs/
│   ├── screenshots/
│   ├── fixtures/
│   └── privacy/
├── 05_code_review/
│   ├── REVIEW_INDEX.md
│   ├── REVIEW_PACK_01..N.md
│   └── REVIEW_REPORT.md
├── 06_release/
│   ├── release-notes.md
│   ├── dependency-licenses.md
│   └── release-verification.md
└── 07_references/
    └── REFERENCES.md
```

### 发布前逐项检查

-   [ ] 四份规格文件非空、章节对应、版本一致、DOCX 可打开。
-   [ ] MIT LICENSE、第三方依赖许可清单完整。
-   [ ] `npm ci`、typecheck、unit、build、E2E、release verify
    全部真实通过。
-   [ ] 独立 oracle 和固定 fixture 全部通过。
-   [ ] 0 个无行动记录拆股确认误报。
-   [ ] UNKNOWN 口径不被判为 CONSISTENT。
-   [ ] 原始输入哈希与导入前一致；没有外部网络请求和遥测。
-   [ ] UI 截图覆盖导入、口径、时间轴、反证和导出。
-   [ ] 源码 ZIP、manifest、文件清单和 Git commit 对应。
-   [ ] `REVIEW_INDEX.md` 与 `REVIEW_PACK_XX.md` 覆盖全部应审文件。
-   [ ] Muse 上传 Drive 后逐个真实读取并核对文件；未读到的标为
    `NOT_READ`。
-   [ ] 同一立项对话进行 GPT-6 独立终审；只有 `FINAL_VERDICT: PASS`
    才能发布。

## 10. 第一周动手步骤（40 小时）

第一周只完成 S0 和 S1 的前半，禁止提前铺开完整 UI。

  ----------------------------------------------------------------------------------------------------------------
  日程                              工时 动作                                    当日交付
  ---------------- --------------------- --------------------------------------- ---------------------------------
  Day 1                               6h T001 环境探测/仓库骨架；T002 类型、CSV  环境报告、锁文件、冻结接口
                                         Schema、口径契约                        

  Day 2                               7h T003 建立 8 个合成 fixture 和独立数学   fixture、oracle、parity 测试
                                         oracle                                  

  Day 3                               5h T004 CSV 解析、列映射、数据校验         parser、validator、行号追溯测试

  Day 4                               9h T005                                    split engine、oracle parity
                                         拆股价格/成交量反向因子和累计拆股数学   

  Day 5                               7h T006 split-like                         false split fixture、状态矩阵
                                         候选、成交量佐证、反证和状态降级        

  Day 6（缓冲）                       6h T007 分红/资本利得双口径、Adj Close     distribution engine、AA-04/05/06
                                         因子检查                                

  **合计**                       **40h**                                         **第一周阶段门槛：T001--T007
                                                                                 通过**
  ----------------------------------------------------------------------------------------------------------------

第一周结束时必须能够用命令行测试脚本对合成 CSV 输出结构化
findings；不要求 UI 完成。若 T005--T007 的公式 parity
不通过，第二周不得用图表包装未验证的数学结果。

## 11. 第二周安排（36 小时）

  日程            工时 动作
  ---------- --------- -------------------------------------------------
  Day 7             6h T008 session-aware intraday 聚合
  Day 8             4h T009 evidence/report schema、SHA-256
  Day 9             8h T010 Worker、导入向导、时间轴、findings
  Day 10            5h T011 反证面板、JSON/HTML/CSV 导出
  Day 11            4h T012 E2E、离线和隐私门禁
  Day 12            6h T013 独立审查、修复和回归
  Day 13            3h T014 文档、打包、manifest、Drive 归档与终审交接
  **合计**     **36h** 

如果 T012/T013
发现核心问题，优先削减动画、图表装饰或额外导出格式，不削减数学
oracle、反证状态、原始文件哈希、隐私门禁和独立终审。

## 12. 最终交接包格式

Muse 发起 GPT 终审前必须交付：

1.  项目文件夹 URL 和四份规格文件 URL；
2.  Git commit、source ZIP SHA-256、字节数、文件数；
3.  `MANIFEST.sha256` 与源码文件清单；
4.  `REVIEW_INDEX.md`、所有 `REVIEW_PACK_XX.md`；
5.  关键核心文件原文：`split-audit.ts`、`distribution-audit.ts`、`session-audit.ts`、`evidence.ts`、`validate.ts`、Worker
    protocol、export、安全相关配置；
6.  独立 oracle、fixture 和所有测试日志；
7.  真实浏览器截图/演示证据；
8.  依赖锁和许可清单；
9.  真实运行环境、OS、浏览器版本；
10. 明确列出未实测平台和未覆盖功能。

ZIP 或大文件无法被 ChatGPT 直接读取时，Muse
必须生成分批纯文本源码审查包；不能仅提供文件名或 Drive
链接并声称已读取。

------------------------------------------------------------------------

**施工状态：READY_FOR_DISPATCH / NO_CODE_BUILT。总预算：76h。**
