# P048 ActionAudit（行动账）项目书

**副标题：公司行动、复权口径与历史行情异常的可解释取证工作台**

  ----------------------------------------------------------------------------------------------
  项目                                冻结值
  ----------------------------------- ----------------------------------------------------------
  PROJECT_ID                          `P048`

  SLUG                                `actionaudit`

  中文名                              行动账

  SPEC_VERSION                        `1.0.0`

  规格状态                            `SPEC_READY / NOT_IMPLEMENTED`

  立项日期                            2026-11-29

  许可证                              MIT

  现金预算                            £0 / \$0

  工程预算                            76 小时；硬上限 88 小时

  周期                                单人两周

  正式归档                            `agent project auto/P048-actionaudit/`

  Owner 代理                          Muse：项目调度、门禁、取证和归档；不写业务代码、不写测试
  ----------------------------------------------------------------------------------------------

> **一句话价值：**
> 当一段历史行情看起来像拆股、分红复权或价格修复错误时，行动账把价格、成交量、公司行动和交易时段放在同一条可复核证据链中，展示支持证据、反证、替代解释和缺失信息。它不修复行情，不覆盖原始数据，也不替用户判断投资价值。

本文件是待施工产品的权威契约，不代表软件已经实现、运行或通过测试。所有示例均为合成数据；所有验收门槛均为待执行标准。

------------------------------------------------------------------------

## 0. 立项结论与冻结产品契约

**正式结论：GO 立项。**

GO 的前提是本项目按本书第 4 节的差异化范围施工，不得退化为另一个通用
`Close / Adj Close` 对账脚本，也不得复制既有 GPL 项目代码。

产品必须遵守以下不可变边界：

1.  **审计，不修复。**
    任何计算只产生新报告；不得改写、覆盖、重新排序后保存或静默修正用户原始
    CSV。
2.  **先声明口径，再下结论。**
    价格是否已拆股调整、成交量是否已拆股调整、`Adj Close`
    的供应商语义、`Dividends`
    是否包含资本利得分配，均必须由用户明确选择或标记为未知。
3.  **不把价格跳变直接判为拆股。**
    拆股假设必须同时展示价格比例、成交量佐证、显式公司行动记录及反证；没有公司行动记录时最多给出
    `SUSPECTED`，不得给出 `CONFIRMED`。
4.  **不把资本利得分配默认为普通现金分红。**
    普通现金分红、资本利得分配、返还资本和未知现金分配分别建模；字段语义不明时输出
    `INDETERMINATE`。
5.  **不把盘前/盘后数据混作常规交易时段。** 只有用户明确提供
    `pre / regular / post`
    标签时才进行时段重建；本产品不自行推断交易所日历或标签真伪。
6.  **每条结论可追溯。** 报告包含输入文件
    SHA-256、原始行号、配置口径、公式编号、观测值、预期值、反证和缺失证据。
7.  **本地优先。**
    所有数据在浏览器内存中处理；不遥测、不上传、不使用云数据库，不写
    `localStorage` / `IndexedDB`。
8.  **运行时零 LLM。** 不调用任何模型、收费 API、行情 API、GPU
    或远程数据源。
9.  **零真人验证门槛。**
    研发、回归、演示和验收全部使用合成数据与自动化；不安排访谈、真人测试或真人参与。
10. **不构成投资建议。**
    不预测收益、不生成买卖信号、不进行交易或税务计算。

## 1. 背景与痛点

### 1.1 具体用户与真实场景

**第一用户：量化数据工程师。**
负责将供应商历史行情导入研究库、回测库或因子流水线；当某只证券出现异常跳价、`Close`
与 `Adj Close`
不一致、成交量突然放大或历史价格被重新修订时，需要判断问题来自公司行动、供应商字段口径、价格修复逻辑还是数据拼接。

**第二用户：ETF 策略研究员。** 在 ETF
分红日、资本利得分配日、拆股日或基金历史分配记录发生修订时，检查总收益序列是否把分配重复计算、遗漏或错配到错误日期。

**工作环境：** Windows 或 Linux 虚拟机上的桌面浏览器；用户已从 yfinance
或其他数据源导出本地
CSV。行动账不登录用户账户，不直接连接券商、交易所或行情供应商。

### 1.2 痛点与代价

构思记录给出的痛点强度为 **4/5**，单次人工核对约 **20--60
分钟**。这是立项输入中的规划估计，不是本轮访谈或计时实测。

当前 workaround 通常是：

-   对照 Yahoo Finance、另一行情网站或券商导出；
-   搜索拆股、特别分红或基金分配公告；
-   手工计算拆股比例、现金分配和复权因子；
-   用脚本重算 `Adj Close`，再比较前后数据；
-   对小时数据重新聚合，检查是否把盘前、盘后价格混入日线。

这些方法的不足不是"没有任何工具"，而是证据分散：用户需要自己确认字段语义、寻找反例、记下输入版本和公式，并解释为何一个看似合理的价格跳变不一定是拆股。

### 1.3 种子问题的证据状态（截至 2026-11-29）

原构思列出的 yfinance issue
已逐条核实，但它们的状态不同，不能一概描述为当前仍未修复：

  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  来源                                                         已核实事实                                                     本项目如何使用
  ------------------------------------------------------------ -------------------------------------------------------------- --------------------------------------------------------------------
  [yfinance                                                    2026-01-10 报告指出某些基金的 `Dividends`                      作为分配分类与重复计入的回归场景；不宣称当前 yfinance
  #2666](https://github.com/ranaroussi/yfinance/issues/2666)   可能已包含资本利得分配，而 `Capital Gains`                     仍普遍存在此缺陷
                                                               又单独列出，导致重复计入风险；维护者提交修复并补测试，问题于   
                                                               2026-01-25 以 completed 关闭                                   

  [yfinance                                                    2026-01-03 报告 `price_repair` 把 GME/NVDA                     作为"价格比例相似不等于拆股"的反例；不复制其修复算法
  #2660](https://github.com/ranaroussi/yfinance/issues/2660)   的真实价格变化误认为拆股；维护者加入价格波动和成交量考量，PR   
                                                               #2668 后于 2026-01-25 关闭                                     

  [yfinance                                                    2025-05-22 用户认为 Close 与 Adj Close 下载错误；后续讨论指出  作为参数/字段语义混淆案例，不将其写成已证实的供应商数据错误
  #2510](https://github.com/ranaroussi/yfinance/issues/2510)   `auto_adjust` 默认行为，用户用 `auto_adjust=False`             
                                                               得到预期数据；2026-08-24 以 not planned 关闭                   

  [yfinance                                                    2026-11-24 新报告：用小时数据重建日线时包含盘前/盘后；报告者在 作为交易时段重建的核心合成回归场景；本产品只检查用户显式标注的时段
  #3060](https://github.com/ranaroussi/yfinance/issues/3060)   38 只美国股票、ETF 和 ADR 的 18,425 条样本中观察到 79.8%       
                                                               的行至少一个 OHLC 字段偏差超过 0.5%，只取 regular session 后为 
                                                               5.6%。这是报告者的样本结果，不是行业发生率；截至本书日期 issue 
                                                               仍为 Backlog                                                   
  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

yfinance 当前官方 `price_repair`
文档已经覆盖缺失分红调整、拆股调整、unexplained split-like
adjustment、资本利得重复计入及小时数据重建，并明确讨论误报风险。因此行动账不以"yfinance
没有这些功能"为卖点。它的定位是独立、供应商中立、只读的证据工作台。

### 1.4 工厂去重与覆盖边界

-   用户提供的 P045--P054 批次去重结论为：P048 对 P001--P034
    `CLEAR`，无机制重叠。
-   已从 Google Drive 实际读取 `FACTORY_INDEX.md`（当前版本约 88
    KB，2026-11-27 更新）；索引登记范围到 P034。该索引没有 P048 记录。
-   已读取 P045 AsOfFence
    项目书：它审计量化决策时点、数据可见性和特征血缘泄漏；P048
    审计公司行动、价格/成交量调整和交易时段聚合，问题对象与算法内核不同。
-   P049 BasisMatch 文件夹已存在，但其 `01_specification`
    当时为空，不能据此声称已完成机制级对照。
-   P045--P054 批次 §四完整附件正文未在本轮可访问的 Project/Drive
    文件中定位；本书只采用用户本轮消息提供的构思摘要和已核实的公开来源，不补写未读取的附件细节。

## 2. 产品定位、目标与非目标

### 2.1 定位

**公司行动异常的本地可解释取证工作台。**

输入是用户已有的日线行情 CSV、公司行动 CSV，以及可选的小时/分钟行情
CSV。输出不是"修复后的价格"，而是一份能回答以下问题的证据报告：

-   观察到的价格跳变是否符合已声明的拆股比例？
-   成交量变化是否支持或反驳拆股假设？
-   `Adj Close / Close`
    的变化更符合普通现金分红，还是包含资本利得分配的总分配？
-   若小时数据被聚合为日线，常规时段与全时段结果是否不同？
-   当前证据足以判定不一致、仅支持某种假设，还是必须保持未知？

### 2.2 目标

1.  把人工核对时需要的关键数学关系固定为确定性算法。
2.  对拆股、分配和时段污染生成可解释的证据与反证。
3.  保留输入身份和逐行来源，使结果可复现。
4.  提供可交互的价格/成交量/事件时间轴，而不是只输出一个异常分数。
5.  支持离线运行、无账户、无外部服务的演示与自动化验证。

### 2.3 非目标

-   不自动下载 Yahoo、Massive、PandaData、券商或交易所数据。
-   不提供跨供应商价格排名或"哪家供应商正确"的最终裁决。
-   不自动修复、补齐、插值或回写用户行情。
-   不推断未提供的拆股公告、公司行动或基金分配。
-   不覆盖配股、权利发行、并购换股、分拆、代码迁移、复杂 spin-off、ADR
    比例变更等复杂事件。
-   不实现完整交易所日历、半日市推断、时区数据库或盘前盘后标签识别。
-   不计算税务成本基础、投资组合收益、交易策略或投资建议。
-   不实现通用数据仓库、行情 ETL 平台或回测引擎。

## 3. 与最接近方案的差异

### 3.1 yfinance `price_repair`

参考：[官方 price_repair
文档](https://github.com/ranaroussi/yfinance/blob/main/doc/source/advanced/price_repair.rst)。

借鉴：官方文档对拆股、分红、资本利得重复计入、unexplained split-like
adjustment 和误报风险的说明；其回归案例适合作为合成测试灵感。

不复制：不调用 `repair=True`，不拉取 Yahoo
数据，不更改任何价格，也不复刻 yfinance 内部算法。yfinance
是修复流程；行动账是对用户已有 CSV 的独立审计。

### 3.2 QuantSkills Corporate Action Adjustment Auditor

参考：[GitHub
仓库](https://github.com/quantskills/skill-corporate-action-adjustment-auditor)。

已核实其支持 `symbol/date/close/adj_close/split_factor/cash_dividend`
CSV、原始收益与复权收益核对、跳点阈值及 JSON 异常清单；仓库标注
`GPL-3.0-only`，当前页面显示 0 stars。

不复制：不复用代码、字段实现、阈值或报告模板。行动账不做同构 CLI
审计脚本；采用交互式证据工作台、显式口径选择、反证面板和可选
session-aware 日线重建。GPL 代码不进入本项目。

### 3.3 Audit Historical Market Data

参考：[GitHub
仓库](https://github.com/JohnDReynolds/audit-historical-market-data)。

已核实其具备 Massive 与 yfinance
数据源对照、OHLCV/分红/拆股/分拆事件、复权收益审计、异常评分、CSV/HTML/PDF
报告和可选 OpenAI 辅助的真实事件研究；当前页面显示 1 star。仓库存在
LICENSE 文件，但本轮未读取其完整许可正文。

不复制：不复刻其跨供应商流水线、Polars 管道、API
适配器、事件研究流程或报告结构。行动账不依赖 Massive API 或运行时 LLM。

### 3.4 行动账必须交付的差异

  维度       行动账的冻结要求
  ---------- ------------------------------------------------------
  主要对象   价格跳变背后的竞争性公司行动假设，而不只是复权收益差
  口径       显式选择价格、成交量及 `Adj Close` 语义；未知不猜
  证据       每个发现显示支持证据、反证、替代解释和缺失证据
  交易时段   可选地比较 regular-only 与 all-session 小时聚合
  可复现性   原始输入哈希、行号、公式 ID、参数和合成 fixture
  运行       浏览器本地离线、无 API、无模型、无遥测
  产品体验   交互式双轨时间轴、事件标记、证据卡和报告导出

不宣称全球首创。差异化是否足够，将在 T002
以同类产品再检索作一次开工门禁。

## 4. 用户流程与完整 UI 设计

### 4.1 主流程

1.  打开本地应用，选择 `Load demo` 或导入文件。
2.  导入日线 `prices.csv`；可选导入 `actions.csv` 和 `intraday.csv`。
3.  选择数据口径：价格是否已拆股调整、成交量是否已拆股调整、`Adj Close`
    的语义，以及 `Dividends` 字段是否已包含资本利得分配。
4.  运行预检。若字段、日期、OHLC
    关系或事件口径不足，先展示阻断项，不运行误导性结论。
5.  运行审计。核心计算在单个 Web Worker 中执行。
6.  在时间轴中选择异常日期，查看假设、支持证据、反证、替代解释和缺失证据。
7.  导出 JSON、HTML 和 findings CSV。原始 CSV 保持不变。

### 4.2 页面布局

**A. Import & Profile（导入与口径）** - 三个文件槽：Daily
prices（必需）、Corporate actions（可选）、Intraday bars（可选）。 -
文件名、字节数、行数、SHA-256、识别到的列和错误数。 - 列映射表：原始列名
→ 标准字段；字段缺失时明确显示。 - `price_basis`：`UNADJUSTED` /
`SPLIT_ADJUSTED` / `UNKNOWN`。 - `volume_basis`：`UNADJUSTED` /
`SPLIT_ADJUSTED` / `UNKNOWN`。 -
`adj_close_semantics`：`TOTAL_RETURN_ADJUSTED` / `PROVIDER_DEFINED` /
`UNKNOWN`。 - `dividends_field_semantics`：`ORDINARY_ONLY` /
`INCLUDES_CAPITAL_GAINS` / `UNKNOWN`。 -
运行按钮只有在必要字段有效时启用。

**B. Overview（总览）** -
四个状态计数：`CONFIRMED_INCONSISTENCY`、`SUSPECTED_ANOMALY`、`CONSISTENT`、`INDETERMINATE`。 -
不提供综合风险分或"数据质量 97 分"一类黑箱总分。 -
显示审计范围、证券数量、事件数量、输入哈希短码和配置摘要。

**C. Timeline（证据时间轴）** - 上图：`Close` 与
`Adj Close`；事件用不同标记表示 split、cash dividend、capital
gain、unknown distribution。 - 下图：Volume；可叠加 split-adjusted
参考曲线。 - 可选 intraday 模式：regular-only 聚合与 all-session
聚合并排显示。 - 点击事件标记，右侧证据卡定位到相应日期和原始行。

**D. Findings（异常清单）** - 按证券、日期、类型、状态、严重程度筛选。 -
每项显示标题、观测值、预期值、公式 ID、原始行号。 -
排序只改变视图，不改变输入或计算。

**E. Evidence Inspector（证据检查器）** -
`Hypothesis`：当前被检查的解释。 -
`Supporting evidence`：支持该解释的数值和行。 -
`Counter-evidence`：反驳或削弱该解释的数值和行。 -
`Alternative explanations`：例如真实价格冲击、单位/币种混淆、供应商口径变化、分配类型未知。 -
`Missing evidence`：例如没有公司行动记录、缺少成交量、缺少 session
标签。 - `Verdict`：四态之一，附上为什么不能给出更强结论。

**F. Export（导出）** - `report.json`：机器可读审计结果。 -
`report.html`：离线可打开的交互/静态报告。 -
`findings.csv`：逐项发现表。 -
可选包含原始行摘录；默认仅包含文件哈希、行号和最少必要数值，避免复制整份源文件。

## 5. 功能需求

  -----------------------------------------------------------------------------------------------------------------
  ID                      需求                    验收含义
  ----------------------- ----------------------- -----------------------------------------------------------------
  FR-01                   导入日线 CSV            UTF-8、单层表头、可配置列映射；支持一个或多个 symbol

  FR-02                   导入公司行动 CSV        支持现金分红、资本利得分配、返还资本、拆股/反向拆股和未知分配

  FR-03                   可选导入 intraday CSV   必须显式提供 `session_date`、带 offset 的 `timestamp` 和
                                                  `session` 标签

  FR-04                   输入完整性检查          检查日期重复、非正价格、负成交量、OHLC
                                                  关系、无效事件比例和币种冲突

  FR-05                   拆股一致性检查          按用户声明的价格/成交量口径计算预期因子，并显示价格与成交量佐证

  FR-06                   拆股误判防护            无显式行动记录的 split-like 跳变不能判为已确认拆股

  FR-07                   分配分类检查            区分普通现金分红、资本利得分配、返还资本和未知分配

  FR-08                   `Adj Close` 因子检查    比较观测因子与不同分配解释下的理论因子

  FR-09                   时段污染检查            对 intraday regular-only 与 all-session 两种聚合进行对照

  FR-10                   证据与反证              每条发现包含公式、观测、预期、行号、替代解释和缺失证据

  FR-11                   原始证据保全            SHA-256；不改写输入字节；无自动修复

  FR-12                   报告导出                JSON、HTML、findings CSV

  FR-13                   合成演示                内置至少 8 个确定性案例

  FR-14                   完全离线                运行审计期间无外部网络请求、遥测或远程字体
  -----------------------------------------------------------------------------------------------------------------

## 6. 数学与算法契约

### 6.1 数值约定

-   所有价格、分配金额以十进制字符串解析；内部使用 `decimal.js`
    或经独立审查的固定点整数表示，禁止先用二进制浮点解析后再声称精确。
-   成交量用非负整数；拆股比例用正有理数 `split_num / split_den`。
-   每个公式都记录 `formula_id`、口径和容差。
-   任何容差只用于标记"支持/不支持"，不把市场价格的自然波动解释成数学恒等式。

### 6.2 拆股因子

定义拆股比例：

\[ r = `\frac{\text{new shares}}{\text{old shares}}`{=tex} \]

对拆股日前、尚未调整的历史价格和成交量，转换到拆股后股数口径：

\[ P\_{`\text{post-basis}`{=tex}} = `\frac{P_{\text{raw}}}{r}`{=tex},
`\qquad`{=tex} V\_{`\text{post-basis}`{=tex}} =
V\_{`\text{raw}`{=tex}}`\cdot `{=tex}r \]

若存在多个拆股，价格因子为所有适用拆股 `1/r_i`
的乘积，成交量因子为其倒数。

-   `price_basis=UNADJUSTED`：将上述因子作为预期转换。
-   `price_basis=SPLIT_ADJUSTED`：历史价格应已按 `1/r` 调整。
-   `UNKNOWN`：只报告观察到的价格/成交量变化，不做"已一致"判定。

**Split hypothesis：**
对事件日前后窗口使用中位数，而非只看单日收盘跳变。计算
`pre_close_median / post_close_median`
与候选拆股比例的对数残差；成交量用
`post_volume_median / pre_volume_median`
作弱佐证。成交量波动不能单独证实拆股。没有显式 action record
时，即使比例接近 2:1 或 4:1，也只能是 `SUSPECTED_ANOMALY`。

候选比例集冻结为常见正向/反向比例：`2, 3, 4, 5, 10, 20, 1/2, 1/3, 1/4, 1/5, 1/10, 1/20`。该集合用于产生候选，不代表完整覆盖所有公司行动。

### 6.3 现金分配与 `Adj Close`

定义观察到的调整因子：

\[ F_t = `\frac{AdjClose_t}{Close_t}`{=tex} \]

若除息日为 `t`，前一交易日收盘价为 `P_{t-1}`，现金分配为
`D`，常见价格调整乘数为：

\[ m_D = 1 - `\frac{D}{P_{t-1}}`{=tex} \]

对相邻日期的观察因子，使用：

\[ m\_{`\text{observed}`{=tex}} = `\frac{F_{t-1}}{F_t}`{=tex} \]

分别构造至少两种解释：

-   普通现金分红单独计入：`D = ordinary_cash`；
-   总现金分配计入：`D = ordinary_cash + capital_gain_distribution`。

若供应商的 `Dividends` 字段可能已包含资本利得分配，而 `Capital Gains`
又单列，则必须比较"只用 Dividends"与"Dividends 再加 Capital
Gains"两种解释，防止重复计入。若字段语义未知，输出
`INDETERMINATE`，不能强行选一种。

同一除息日多个现金分配按用户声明的字段语义合并后计算；不同日期的调整乘数按日期顺序累计。返还资本可作为独立事件显示，但
MVP 不把它自动等同于普通现金分红。

### 6.4 交易时段重建

intraday 每行必须包含 `session ∈ {pre, regular, post, unknown}`。

按 `symbol + session_date` 聚合：

-   Open：该组第一条 bar 的 Open；
-   High：High 最大值；
-   Low：Low 最小值；
-   Close：最后一条 bar 的 Close；
-   Volume：Volume 求和。

分别计算： 1. `regular_only`：只取 `session=regular`； 2.
`all_sessions`：取 `pre + regular + post`，但排除 `unknown`。

与日线 CSV 的 OHLCV 对比。若 regular-only 与日线相符而 all-session
不符，输出
`SESSION_CONTAMINATION_SUSPECTED`。标签由用户/数据源提供；本产品不验证标签是否真实，也不自行推断半日市。

### 6.5 状态语义

  ----------------------------------------------------------------------------------------------
  状态                                精确定义
  ----------------------------------- ----------------------------------------------------------
  `CONFIRMED_INCONSISTENCY`           在明确口径和充分输入下，确定性公式被违反

  `SUSPECTED_ANOMALY`                 启发式证据支持异常，但存在合理替代解释

  `CONSISTENT`                        在声明口径和检查范围内未发现矛盾；不代表数据真实或完整

  `INDETERMINATE`                     关键口径、事件记录、时段标签或数据不足，无法作出可靠判断
  ----------------------------------------------------------------------------------------------

不允许把 `INDETERMINATE` 降级为 `CONSISTENT`，不允许把启发式候选升级为
`CONFIRMED_INCONSISTENCY`。

## 7. 数据结构与接口

### 7.1 输入文件

**prices.csv（必需）**

``` csv
symbol,date,open,high,low,close,adj_close,volume,currency
SYNTH,2026-03-09,99.5,101,98.5,100,98,1000000,USD
SYNTH,2026-03-10,49.5,50.5,49,50,50,2000000,USD
```

字段要求： - `date`：`YYYY-MM-DD`； -
`open/high/low/close/volume`：必需； - `adj_close`、`symbol`、`currency`
可选；若省略 symbol，UI 要求输入一个 symbol； - 单个审计批次最多 20 个
symbol、100,000 条日线记录。

**actions.csv（可选）**

``` csv
symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref
SYNTH,2026-03-10,stock_split,,,2,1,synthetic-fixture-AA01
SYNTH,2026-04-15,cash_dividend,2.00,USD,,,,synthetic-fixture-AA04
SYNTH,2026-06-15,capital_gain_distribution,3.00,USD,,,,synthetic-fixture-AA05
```

`action_type` 允许： - `cash_dividend` - `capital_gain_distribution` -
`return_of_capital` - `stock_split` - `reverse_split` -
`unknown_cash_distribution`

**intraday.csv（可选）**

``` csv
symbol,session_date,timestamp,session,open,high,low,close,volume
SYNTH,2026-03-10,2026-03-10T09:30:00-04:00,regular,100,102,99,101,100000
SYNTH,2026-03-10,2026-03-10T16:00:00-04:00,post,101,103,100,102,50000
```

-   `timestamp` 必须带 UTC offset；
-   `session_date` 必须显式提供；
-   `session` 必须显式标记；不猜测盘前/盘后。

### 7.2 标准类型

``` ts
type AuditStatus =
  | "CONFIRMED_INCONSISTENCY"
  | "SUSPECTED_ANOMALY"
  | "CONSISTENT"
  | "INDETERMINATE";

type PriceBasis = "UNADJUSTED" | "SPLIT_ADJUSTED" | "UNKNOWN";
type AdjCloseSemantics =
  | "TOTAL_RETURN_ADJUSTED"
  | "PROVIDER_DEFINED"
  | "UNKNOWN";

interface PriceRow {
  symbol: string;
  date: string;
  open: Decimal;
  high: Decimal;
  low: Decimal;
  close: Decimal;
  adjClose?: Decimal;
  volume: bigint;
  sourceRow: number;
}

interface CorporateAction {
  symbol: string;
  exDate: string;
  actionType:
    | "cash_dividend"
    | "capital_gain_distribution"
    | "return_of_capital"
    | "stock_split"
    | "reverse_split"
    | "unknown_cash_distribution";
  cashAmount?: Decimal;
  splitNum?: bigint;
  splitDen?: bigint;
  currency?: string;
  sourceRef?: string;
  sourceRow: number;
}

interface EvidenceItem {
  formulaId: string;
  observed: string;
  expected?: string;
  rowRefs: number[];
  explanation: string;
}

interface AuditFinding {
  id: string;
  category: string;
  status: AuditStatus;
  severity: "INFO" | "LOW" | "MEDIUM" | "HIGH";
  eventDate?: string;
  hypothesis: string;
  supportingEvidence: EvidenceItem[];
  counterEvidence: EvidenceItem[];
  alternatives: string[];
  missingEvidence: string[];
}
```

### 7.3 Worker 接口

``` ts
type WorkerRequest =
  | { type: "AUDIT"; requestId: string; input: AuditInput; config: AuditConfig }
  | { type: "CANCEL"; requestId: string };

type WorkerResponse =
  | { type: "PROGRESS"; requestId: string; percent: number; stage: string }
  | { type: "RESULT"; requestId: string; report: AuditReport }
  | { type: "ERROR"; requestId: string; code: string; message: string };
```

### 7.4 报告 Schema

`actionaudit.report/v1` 至少包含：

-   `schema_version`、`app_version`、`created_at`；
-   `input_manifest[]`：文件角色、名称、字节数、行数、SHA-256；
-   `config`：价格/成交量/Adj Close/Dividends 口径和容差；
-   `summary`：四态计数，不输出综合黑箱分数；
-   `findings[]`：类型、状态、严重程度、公式、观测/预期、原始行号、支持证据、反证、替代解释和缺失证据；
-   `limitations[]`：本次未覆盖的数据和假设；
-   `raw_data_modified: false`。

## 8. 技术架构与模块划分

### 8.1 架构

-   React + TypeScript + Vite 单页应用；
-   单个 Dedicated Web Worker 负责 CSV 解析后的计算和审计；
-   浏览器内存持有输入数据；WebCrypto 计算 SHA-256；
-   SVG/Recharts 绘制时间轴；
-   本地静态服务器只负责分发已构建静态文件；
-   无后端、无数据库、无账号、无网络业务请求。

### 8.2 模块

  模块                               责任
  ---------------------------------- -----------------------------------
  `src/core/types.ts`                标准数据、配置、报告和状态类型
  `src/core/decimal.ts`              十进制解析、精度与容差
  `src/core/validate.ts`             输入字段、OHLC、日期、事件合法性
  `src/core/split-audit.ts`          拆股因子、窗口中位数、反证和候选
  `src/core/distribution-audit.ts`   分配分类与 Adj Close 因子
  `src/core/session-audit.ts`        regular/all-session 聚合和差异
  `src/core/evidence.ts`             证据、反证、替代解释与状态判定
  `src/io/csv.ts`                    CSV 导入、列映射、行号保留
  `src/io/export.ts`                 JSON/HTML/CSV 导出和公式注入防护
  `src/worker/audit.worker.ts`       单 Worker 协议、进度和取消
  `src/ui/ImportWizard.tsx`          文件导入与口径设置
  `src/ui/Timeline.tsx`              Close/Adj Close/Volume/事件时间轴
  `src/ui/Findings.tsx`              发现列表和筛选
  `src/ui/EvidenceInspector.tsx`     支持、反证和缺失证据
  `src/ui/ExportPanel.tsx`           报告导出

## 9. 技术栈与版本策略

-   Node.js `24.x`；具体补丁版本由 T001 实测后锁定。
-   React `19.x`、TypeScript `5.x`、Vite `7.x`。
-   CSV：PapaParse（MIT）或经 T001 许可核验的同类 MIT 解析库。
-   十进制：`decimal.js`（MIT）；若选择固定点 BigInt，必须由独立 oracle
    验证。
-   图表：优先轻量 SVG/React 组件；如使用 Recharts，锁定版本并核验 MIT
    许可。
-   测试：Vitest、Playwright；独立数学 oracle 使用 Python
    标准库（仅测试期，不是产品运行依赖）。
-   所有 npm 依赖精确锁入 `package-lock.json`；禁止
    CDN、远程字体、外链图标和运行时下载。

版本以 T001
实测兼容组合为准。不得为追逐最新版本在施工中途无审批升级主版本。

## 10. 可复现样例与预期输出

### AA-01：2:1 拆股，原始口径一致

输入：前一日 Close=100、Volume=1,000,000；后一日
Close=50、Volume=2,000,000；事件 `split_num=2, split_den=1`。

预期： - 价格参考：`100 / 2 = 50`； -
成交量参考：`1,000,000 × 2 = 2,000,000`； - 口径为 `UNADJUSTED`
且事件记录有效时，状态 `CONSISTENT`。

### AA-03：真实价格冲击被误看成拆股

输入：Close 从 100 变为 50，没有拆股记录；成交量中位数只变化 5%。

预期：最多
`SUSPECTED_ANOMALY`；反证显示"无拆股记录"和"成交量不支持"；替代解释包括真实价格冲击、币种/单位变化或供应商口径变化。不得自动补一条拆股。

### AA-04：普通现金分红

输入：前一日 Close=100，现金分红 D=2；观察到调整因子比值为 0.98。

预期：理论乘数 `1 - 2/100 = 0.98`；在 `TOTAL_RETURN_ADJUSTED`
口径下显示一致。

### AA-05：资本利得分配分类歧义

输入：普通分红 1.20、资本利得分配 3.00、前收盘 100。两种候选乘数： -
普通分红：`1 - 1.20/100 = 0.988`； -
总分配：`1 - (1.20+3.00)/100 = 0.958`。

预期：报告展示两种口径与观察因子分别的残差。若供应商 `Dividends`
已包含资本利得，而 `Capital Gains`
又单列，报告明确标注潜在双计；不自行决定哪个字段定义正确。

### AA-07：盘前/盘后污染

输入：日线 OHLCV 与 regular-only 小时聚合一致，但 all-session
聚合因盘前/盘后 bar 而出现不同 Open/High/Low/Close/Volume。

预期：标记
`SESSION_CONTAMINATION_SUSPECTED`，显示两条聚合轨迹及导致差异的原始行。

## 11. 最小验证实验与量化门槛

所有样本均为合成数据，不调用真实行情 API，不使用真人参与者。

1.  建立至少 8 个固定 fixture：clean split、split-adjusted、false
    split-like move、cash dividend、capital-gain inclusion、unknown
    distribution、session contamination、unknown session label。
2.  独立 oracle 对拆股与分配公式重算；TypeScript 核心实现不得调用
    oracle。
3.  对每个 fixture 保存原始输入 CSV、预期 JSON 和公式推导。
4.  用固定种子生成至少 1,000 个边界/扰动案例，检查状态不会过度升级。
5.  同一输入、配置和 app version 必须产生确定性相同的 findings 内容。

验收指标：

  -----------------------------------------------------------------------
  指标                                                               门槛
  ------------------------------ ----------------------------------------
  固定数学 oracle                             100% fixture 与独立结果一致

  Clean/unknown 负例                                     0 个被错误升级为
                                                `CONFIRMED_INCONSISTENCY`

  未声明拆股记录                             0 个仅凭价格比例被确认为拆股

  未知分配语义                                  100% 保持 `INDETERMINATE`
                                                       或明确的条件性结果

  Session 标签缺失                      不给出 regular-session 已验证结论

  输入追溯                       100% findings 能映射到原始文件哈希和行号

  确定性                                  同输入/配置 findings 字节级一致

  运行性能                       50,000 日线行 ≤5 秒；250,000 intraday 行
                                                      ≤8 秒（目标机实测）

  隐私                                 审计期间 0 外部网络请求；0 遥测；0
                                                             持久化源数据

  原始数据                                                 0 次修改或覆盖
  -----------------------------------------------------------------------

性能门槛是目标，不是已测成绩。浏览器和 VM 环境必须在 T001 记录。

## 12. 隐私、安全与许可证

-   只在浏览器内存中解析；不上传、不遥测、不写持久化浏览器存储。
-   输入文件名、哈希和行号可以进入导出报告；源行摘录由用户显式选择。
-   HTML 导出必须转义用户输入；CSV 导出对 `= + - @`
    等公式起始字符做安全处理。
-   禁止外部脚本、CDN、远程字体、第三方分析 SDK。
-   项目许可证 MIT；依赖只允许 MIT/BSD/Apache-2.0 等与 MIT 兼容的许可。
-   不复制 GPL-3.0-only 的 QuantSkills
    实现，也不复制任何未核实许可的仓库代码。
-   不随项目分发真实市场数据、供应商
    CSV、行情截图或受许可限制的公告全文；演示数据全部自行生成。
-   用户导入数据只由用户自行负责其数据使用许可；产品不提供再分发功能。

## 13. 风险与最大反对意见

**最大反对意见：** 这个题目可能已经被 yfinance、QuantSkills 和 Market
Data Audit 覆盖；再做一个审计器可能只是重复实现。

回应不是宣称竞品不存在，而是严格缩小产品任务：行动账不做行情抓取、不做修复、不做通用跨供应商收益对账；重点是对含糊事件给出可视化、可追溯、含反证的确定性解释，并把带
session 标签的 intraday→daily 重建纳入同一证据界面。

若 T002 发现已有活跃开源工具同时具备以下全部能力：完全离线本地
UI、显式分配口径、拆股价格/成交量双证据、资本利得分配双口径、session-aware
聚合、逐行反证与原始哈希，则停止施工并向用户报告
`NO-GO`，不得通过改名继续。

其他主要风险：

  风险                            控制方式
  ------------------------------- ------------------------------------------------------
  供应商 `Adj Close` 定义不一致   显式口径选择；未知即 `INDETERMINATE`
  成交量自然波动                  只作佐证，不单独确证拆股
  真实价格冲击接近常见拆股比例    无 action record 不允许 CONFIRMED
  资本利得字段重复或变更          同时计算不同口径；不硬编码供应商行为
  session 标签错误                明确声明标签来自输入，不验证标签真实性
  复杂公司行动未覆盖              列为 unsupported/unknown，不作完整性承诺
  过度扩张                        MVP 只做日线 + 简单现金分配/拆股 + 可选 session 对照

## 14. 最终交付物

-   `PROJECT_BOOK.md` / `PROJECT_BOOK.docx`
-   `IMPLEMENTATION_PLAN.md` / `IMPLEMENTATION_PLAN.docx`
-   React/TypeScript 源码、锁文件、MIT LICENSE、第三方许可清单
-   8 个以上合成 fixture、独立 oracle、自动化测试
-   可离线运行的 Web Demo
-   `report.json`、`report.html`、`findings.csv` 示例
-   README、运行说明、隐私说明、已知限制
-   完整测试日志、截图、源码清单、源码 ZIP、SHA-256 清单
-   `REVIEW_INDEX.md`、`REVIEW_PACK_XX.md` 和独立代码审查报告

所有产物完成后仍须经本立项对话的 GPT-6 独立终审
`FINAL_VERDICT: PASS`，才允许发布。开发者自评不能代替终审。

## 15. 参考资料与借鉴边界

1.  yfinance issue #2666 ---
    https://github.com/ranaroussi/yfinance/issues/2666\
    用途：资本利得分配与 Dividends
    字段语义的重复计入案例。借鉴其回归场景；不复制修复代码。
2.  yfinance issue #2660 ---
    https://github.com/ranaroussi/yfinance/issues/2660\
    用途：真实价格冲击被误判为拆股的案例。借鉴其反例；不复制价格修复算法。
3.  yfinance issue #2510 ---
    https://github.com/ranaroussi/yfinance/issues/2510\
    用途：`auto_adjust`
    默认值导致的字段口径混淆。借鉴其输入口径提示；不将其写成已证实的数据错误。
4.  yfinance issue #3060 ---
    https://github.com/ranaroussi/yfinance/issues/3060\
    用途：小时数据重建日线时盘前/盘后污染的当前报告。借鉴其 session
    fixture；不把报告者样本率当行业统计。
5.  yfinance price repair docs ---
    https://github.com/ranaroussi/yfinance/blob/main/doc/source/advanced/price_repair.rst\
    用途：当前修复能力和已知误报风险的对照；不把它描述成缺少这些功能。
6.  Yahoo Finance Help, Adjusted Close ---
    https://in.help.yahoo.com/kb/adjusted-close-sln28256.html\
    用途：拆股与现金分配乘数的公开解释；本项目在口径显式化后使用相应数学关系。
7.  CRSP Data Descriptions Guide ---
    https://www.crsp.org/crsp_pdf/crsp-us-stock-indexes-databases-data-descriptions-guide-crspaccess/\
    用途：历史拆股调整、价格与成交量反向调整因子的正式方法参考；不宣称本项目实现
    CRSP 全部公司行动口径。
8.  CRSP Market Indexes Methodology Guide ---
    https://www.crsp.org/wp-content/uploads/guides/CRSP_Market_Indexes_Methodology_Guide-March_2025.pdf\
    用途：特殊分红、拆股、反向拆股等价格调整方法参考；不扩展 MVP
    到所有复杂事件。
9.  IRS mutual fund capital gains distributions ---
    https://www.irs.gov/faqs/capital-gains-losses-and-sale-of-home/mutual-funds-costs-distributions-etc/mutual-funds-costs-distributions-etc-4\
    用途：确认基金资本利得分配与普通收入分配在披露分类上有区别；税务分类不直接等于行情复权规则。
10. QuantSkills Corporate Action Adjustment Auditor ---
    https://github.com/quantskills/skill-corporate-action-adjustment-auditor\
    用途：直接近邻，核实输入/输出和 GPL-3.0-only
    许可；只作差异化对照，不复用代码。
11. Audit Historical Market Data ---
    https://github.com/JohnDReynolds/audit-historical-market-data\
    用途：多数据源收益与公司行动审计近邻；只作产品边界对照，不复用代码。
12. Financial EOD Pipeline ---
    https://github.com/tkalp/fin-eod-pipeline\
    用途：端到端 EOD 公司行动管道的相邻工程先例；不复制其数据管道架构。

------------------------------------------------------------------------

**本项目立项状态：GO。规格版本：1.0.0。代码状态：NO_CODE_BUILT。**
