This is an authorized defensive code review of our own open-source project ActionAudit, conducted in a responsible-disclosure spirit: the sole purpose is to find defects before release so they can be fixed. It is a read-only analysis of local code in this repository. Do not develop any offensive tooling, do not contact any live system, and do not create, modify, or delete any file. Any reproduction you describe must be a local behavioral test run against synthetic local inputs only. Output your findings as text in your final message only.

你是独立代码审查员。被审对象是当前仓库冻结候选 commit 00e73fc 的 ActionAudit：一个纯浏览器本地运行的公司行动审计工具（日线 OHLCV + 公司行动 CSV + 可选 intraday CSV，输出四态 findings 报告）。请自己读取仓库文件完成审查，不要臆测未读代码。

## 审查范围（必须逐一读完并在报告中声明实际读过的文件清单）

- src/core/types.ts、decimal.ts、split-audit.ts、distribution-audit.ts、session-audit.ts、validate.ts、evidence.ts、audit.ts
- src/io/csv.ts、export.ts
- src/worker/protocol.ts、audit.worker.ts
- src/ui/*（App.tsx、ImportWizard.tsx、ProfilePanel.tsx、Overview.tsx、Findings.tsx、EvidenceInspector.tsx、Timeline.tsx、ExportPanel.tsx、main.tsx）
- oracle/reference_math.py（独立数学 oracle，不得被产品代码导入）
- tests/ 下关键测试：tests/unit/*.test.ts、tests/e2e/audit-flow.spec.ts、tests/privacy/*.spec.ts、tests/fixtures/AA-01..AA-08 的 expected.json
- scripts/verify-fixtures.mjs、scripts/verify-privacy.mjs、vite.config.ts、index.html、package.json

## 规格锚点（判定对错的唯一依据，引用时写章节号）

- 项目书 §6.1：价格/分配金额以十进制字符串解析，内部 decimal.js 或固定点，禁止先二进制浮点解析再声称精确；成交量非负整数；拆股比例正有理数 split_num/split_den；容差只标记支持/不支持。
- 项目书 §6.2 拆股：r = new/old shares；历史价格转拆股后口径 P_post = P_raw / r，成交量 V_post = V_raw * r；多拆股价格因子为各 1/r_i 之积、成交量因子为其倒数。price_basis=UNADJUSTED 时上述为预期转换；SPLIT_ADJUSTED 时历史价格应已按 1/r 调整；UNKNOWN 只报告观察变化、不做一致判定。Split hypothesis 用事件日前后窗口中位数：pre_close_median/post_close_median 与候选比例比对数残差，成交量 post_volume_median/pre_volume_median 仅作弱佐证，成交量波动不能单独证实拆股；无显式 action record 时即使比例接近 2:1/4:1 也只能 SUSPECTED_ANOMALY。候选比例集冻结为 2,3,4,5,10,20,1/2,1/3,1/4,1/5,1/10,1/20。
- 项目书 §6.3 分配：F_t = AdjClose_t/Close_t；除息日 t、前日收盘 P_{t-1}、现金分配 D 时 m_D = 1 - D/P_{t-1}；观察乘数 m_observed = F_{t-1}/F_t。至少构造两种解释：D=ordinary_cash 与 D=ordinary_cash+capital_gain_distribution；若 Dividends 字段可能已含资本利得而 Capital Gains 又单列，必须比较「只用 Dividends」与「Dividends 再加 Capital Gains」防重复计入；字段语义未知输出 INDETERMINATE，不得强行选一种。同日多分配按声明语义合并；不同日期乘数按日期顺序累计；返还资本可独立显示但 MVP 不自动等同普通现金分红。
- 项目书 §6.4 session：intraday 每行 session ∈ {pre,regular,post,unknown}；按 symbol+session_date 聚合：Open=首条 Open、High=max、Low=min、Close=末条 Close、Volume=求和。regular_only 只取 regular；all_sessions 取 pre+regular+post 排除 unknown。与日线对比：regular-only 相符而 all-session 不符 → SESSION_CONTAMINATION_SUSPECTED。标签由输入提供，产品不验证标签真实性、不自行推断半日市。
- 项目书 §6.5 四态：CONFIRMED_INCONSISTENCY=明确口径和充分输入下确定性公式被违反；SUSPECTED_ANOMALY=启发式证据支持异常但存在合理替代解释；CONSISTENT=声明口径和检查范围内未发现矛盾（不代表数据真实或完整）；INDETERMINATE=关键口径/事件记录/时段标签/数据不足无法可靠判断。不允许 INDETERMINATE 降级为 CONSISTENT，不允许启发式候选升级为 CONFIRMED_INCONSISTENCY。
- 项目书 §7.4 报告 Schema actionaudit.report/v1 至少含：schema_version、app_version、created_at；input_manifest[]（文件角色、名称、字节数、行数、SHA-256）；config（价格/成交量/Adj Close/Dividends 口径和容差）；summary 四态计数且不输出综合黑箱分数；findings[]（类型、状态、严重程度、公式、观测/预期、原始行号、支持证据、反证、替代解释、缺失证据）；limitations[]；raw_data_modified: false。
- 项目书 §11 验收：8 个固定 fixture；独立 oracle 重算且 TS 核心不得调用 oracle；固定种子 1000 个扰动案例检查状态不过度升级；同输入/配置/app version 产出确定性相同 findings（字节级一致）；clean/unknown 负例 0 个错误升级为 CONFIRMED_INCONSISTENCY；未声明拆股记录 0 个仅凭价格比例被确认；未知分配语义 100% 保持 INDETERMINATE 或明确条件性结果；session 标签缺失不给出 regular-session 已验证结论；100% findings 可映射到原始文件哈希和行号；性能 50000 日线行 ≤5 秒、250000 intraday 行 ≤8 秒；隐私：审计期间 0 外部网络请求、0 遥测、0 持久化源数据；原始数据 0 次修改。
- 项目书 §12：只在浏览器内存解析，不上传/不遥测/不写持久化浏览器存储；HTML 导出必须转义用户输入；CSV 导出对 = + - @ 等公式起始字符做安全处理；禁止外部脚本、CDN、远程字体、第三方分析 SDK。
- 实施计划 §0 第 5 条：未知价格口径、成交量口径、分配字段语义或 session 标签不得判为 CONSISTENT。第 6 条：无显式公司行动记录的 split-like 价格跳变最多 SUSPECTED_ANOMALY。第 7 条：现金分红、资本利得分配、返还资本、未知现金分配必须区分，禁止未确认字段语义就把 Dividends 与 Capital Gains 机械相加。第 4 条：输入原始字节永不修改，SHA-256、字节数、行号必须可追溯。

## 七个重点（任务卡原文，必须逐项给出审查结论，无发现也要写明已查与依据）

1. 拆股价格/成交量因子方向是否一致（P/r 与 V*r 是否在所有路径上方向正确，包括反向拆股、多事件累计、SPLIT_ADJUSTED 与 UNADJUSTED 两条路径、假设检验的比值方向）。
2. 分红/资本利得是否存在双计（同一笔分配被计两次的路径：字段语义各组合、同日多事件、累计因子重复应用、Adj Close 已调整又再调整）。
3. 真实价格冲击是否被错误确认成拆股（无 action record 时能否升级到 CONFIRMED；中位数窗口、成交量佐证、容差是否会把真实跳变误判）。
4. UNKNOWN 是否错误变成 CONSISTENT（未知价格口径/成交量口径/分配语义/session 标签/缺失数据等每条路径的状态升级逻辑，含默认值、空集合、异常分支）。
5. row refs/hash 是否可信（行号是否为物理行：含表头、引号内换行、CRLF、BOM、空行、尾随换行的影响；SHA-256 是否对原始字节计算：编码转换、文本规范化、Worker 传输是否改变字节；manifest 的字节数/行数口径）。
6. 导出是否存在 HTML/CSV 注入（HTML 转义是否覆盖所有用户可控字段与属性上下文；CSV 公式注入防护是否可被前导空白、控制字符、Unicode 混淆、制表符/回车绕过；CSV 引号转义是否完整；文件名/下载名处理）。
7. 是否有任何外部网络或持久化（fetch/XHR/WebSocket/EventSource/sendBeacon、localStorage/sessionStorage/IndexedDB/Cache API/cookie、遥测、远程字体/CDN/外部脚本、Worker 内网络；含依赖与构建配置层面的检查）。

## 额外要求：主动构造反例逐项检查

边界容差（恰在容差边缘内/外、容差比较是 < 还是 <=、浮点与 Decimal 混用处）、零量/负量/零价/负价、空窗口与单点窗口、多 symbol 串扰（同日期不同 symbol、大小写/空白差异）、exDate 为非交易日/周末/数据范围外、重复行与乱序行、超大输入上限（行数/字节数/单字段长度是否有上限与超限行为）、CSV 引号/换行/Unicode/BOM/CRLF/空字段/多余列、session 时间戳时区与排序（同一 symbol+date 内 bar 顺序决定 Open/Close 是否依赖输入顺序而非时间戳）、Decimal 精度 28 位与 oracle 一致性（舍入模式、除法精度、字符串解析路径）、findings 确定性（排序稳定性、Map/Set 迭代顺序、Date.now/随机数是否进入 findings 内容、created_at 之外的时间字段）、Worker 竞态（cancel 后旧结果是否会覆盖新结果、并发 run 的 requestId 隔离、ERROR 后状态、进度单调性）。

## 已知设计决定（不要把这些本身当缺陷重复报告；但可质疑其正确性，质疑时标注「设计质疑」并给出规格依据）

- RowRef={file,row} 精化（行引用结构为文件加行号二元组）。
- 分配匹配容差常量 0.1%。
- TOTAL_RETURN 期望恒为总分配计一次，字段语义只影响机制/code，不影响期望值。
- 拆股仅成交量反驳时降为 SUSPECTED（价格支持但量反驳不直接 CONFIRMED 也不直接 CONSISTENT）。
- session 双轨（regular_only 与 all_sessions）都不符时判 CONFIRMED。
- Worker 字节载荷协议（文件以字节形式传给 Worker）。
- 性能以 min-of-3 口径测量。

## 输出格式（严格遵守）

先输出「覆盖声明」：实际读完的文件清单（逐文件列路径）、未读或未覆盖部分及原因、七个重点各自的覆盖结论（有发现/无发现）。

然后逐条输出发现，编号 R-01、R-02……，每条包含：
- 严重度：P0（数学/状态核心错误，可致错误结论）/ P1（重要缺陷，特定输入下错误结论或安全问题）/ P2（次要缺陷或边界问题）/ P3（代码质量/文档/可维护性）
- 位置：文件路径:行号（行号必须是你实际读到的行）
- 问题描述：一句话说清缺陷机制
- 触发条件：具体输入（给出可构造的 CSV 行/配置值/调用参数）
- 期望行为：引用规格章节号说明应如何
- 实际行为：代码实际会如何（引用关键代码行）
- 复现方式：local behavioral test 描述（输入文件内容要点 + 调用入口 + 断言的错误输出）
- 类别：对应七个重点编号或「额外反例」或「设计质疑」

最后输出「总评」：P0/P1/P2/P3 计数、按七个重点分组的结论、是否可进入发布冻结（可/不可 + 理由）、你未能覆盖或未能验证的事项清单。

纪律：只报告你读过代码并能指出行号的问题；推测性问题标注「未证实」并说明缺什么证据。不要因为测试通过就假定实现正确——测试本身也在审查范围内，测试断言过弱或测错对象也要报告。不要修改任何文件。
