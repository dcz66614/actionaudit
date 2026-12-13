# P048 ActionAudit — Day-1 硬门结论

日期：2026-12-13（UTC）　结论：**GO**（施工前提成立）

## 1. 规格一致性核验

| 检查项 | 结果 |
|---|---|
| PROJECT_BOOK.md 本地 | 41,000 B，SHA-256 `ad95b0eca9d397f796a3364738970be3f8a38bd5a1e483b557ed21a14c575dc6`，与简报一致 |
| IMPLEMENTATION_PLAN.md 本地 | 31,779 B，SHA-256 `4bb5365282c3e955edd949ec85d09d23f41bccd6bd7ac219559da151df3c17b1`，与简报一致 |
| Drive 01_specification | PROJECT_BOOK.md（MD5 `5f227db4…`）+ .docx（`76f02c2d…`）原有且与本地一致；IMPLEMENTATION_PLAN 两份原缺失，已按计划 §0.10 补传并回读核对：.md id `1IhjaMhicbiTQ92ZkzuW1ITPVQjjyo63Q` MD5 `bbd2ab9b…`，.docx id `1RwbN_HK47xpbN7PLK172Or9X6vi-Yd0v` MD5 `1251e9a4…`，均与本地一致 |
| DOCX 标题完整性 | PROJECT_BOOK.docx 45 个标题样式段（MD 46 个 `#` 标题，差 1 为文档题名行）；IMPLEMENTATION_PLAN.docx 38 个（MD 39 个，差 1 同理）。章节对应完整 |
| Drive 文件夹结构 | `1nYuayR7ZLuS1Ao6gkmwEap7H-KbhS70l` 下 00_control…07_references 八个子夹齐备 |

## 2. 六项能力硬门（Book §13 原文清单）

硬门原文：若已有活跃开源工具**同时具备全部六项**——①完全离线本地 UI ②显式分配口径 ③拆股价格/成交量双证据 ④资本利得分配双口径 ⑤session-aware 聚合 ⑥逐行反证与原始哈希——则 NO-GO。

2026-12-13 复核（GitHub 仓库页 live 读取）：

| 能力 | QuantSkills Auditor（0★, GPL-3.0） | Audit Historical Market Data（1★） | market-data-sanity-checker（5★, MIT, 695 commits, 活跃） | yfinance price_repair |
|---|---|---|---|---|
| ① 完全离线本地 UI | ✗ Python CLI 脚本，无 UI；含 PandaData API 接入模式 | ✗ Python 管道，需 Massive API key 下载数据 | △ 生成离线 HTML 报告，但产品是 CLI/SDK/CI 门禁，头牌用法是联网抓 Yahoo；无导入→口径声明→证据探索的本地工作台 | ✗ 库内修复功能，联网取数 |
| ② 显式分配口径 | ✗ 只有 cash_dividend 单字段，无口径声明/UNKNOWN 纪律 | ✗ 无用户口径声明 | ✗ 配置只有规则阈值；表头自动映射（猜测语义，与 P048 哲学相反） | ✗ |
| ③ 拆股价格/成交量双证据 | ✗ 输入无 volume 列 | △ 重建拆股调整 OHLCV 做 Massive QA，非假设+佐证框架 | ✓ SPLIT_NOT_ADJUSTED 用 volume_ratio 作支持证据（但以 critical/block 门禁结论呈现，非竞争假设） | △ 修复内部考量，非审计证据 |
| ④ 资本利得分配双口径 | ✗ 无资本利得概念 | ✗ 只有 dividends | ✗ 公司行动 9 条规则全是普通分红类，无资本利得分类与双乘数对照 | △ 修复层处理重复计入，非双口径审计输出 |
| ⑤ session-aware 聚合 | ✗ | ✗ 日线 only | ✗ 无 pre/regular/post 标签聚合对照 | △ 小时重建修复，非标签对照审计 |
| ⑥ 逐行反证与原始哈希 | ✗ JSON 异常清单，无反证/行号/哈希 | ✗ 启发式分数+外部研究批次，无反证结构与输入哈希 | ✗ 有 evidence+references，但无反证/替代解释/缺失证据结构、无原始行号、无输入 SHA-256 清单；且输出 0–100 总分（Book §4.2 明禁） | ✗ |

**判定**：无任何活跃开源工具同时具备六项。最接近者 market-data-sanity-checker（立项后新出现，2026-08-04 建仓）全中 1 项（③）、部分 1 项（①）。硬门通过，GO 成立。

## 3. 差异化定位（施工中必须守住）

P048 是**交互式证据工作台**：用户显式声明价格/成交量/Adj Close/Dividends 四种口径，未知即 INDETERMINATE；每条 finding 带支持证据、反证、替代解释、缺失证据与原始行号；资本利得双口径对照；session 标签聚合对照；输入 SHA-256 清单；四态结论、无黑箱总分、不抓取数据、不修复。mdsc 是 CI 数据门禁（分数+block/flag/review+供应商抓取），QuantSkills 是同构 CLI 审计脚本，Audit Historical 是跨供应商对照管道，yfinance 是修复器。四者均不复制代码/规则/阈值；mdsc 记入近邻对照文档（docs 中 COMPETITION 性质说明），不宣称全球首创。

## 4. 环境基线（T001 细化）

Node v24.22.1、npm 10.9.4、Python 3.12.3、git 2.43.0（Linux VM）。npm 缓存与 TMPDIR 指向持久盘 `~/workspace/tmp-cache/`。
