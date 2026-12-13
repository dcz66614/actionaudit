# P048 ActionAudit — T013 独立代码审查报告

## 1. 元信息

| 项 | 内容 |
|---|---|
| 被审对象 | ActionAudit 冻结候选 commit `00e73fc`（分支 `p048-t013`，T012 已验证合并：180 unit + 13 e2e） |
| 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建者不同模型） |
| 审查日期 | 2026-12-13 |
| 协调员 | T013 独立审查协调员（驱动审查、逐条核实、最小复现、落盘报告；未修改任何产品源码） |
| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0、§6.4、§6.5、T013 任务卡 |
| 审查提示词 | `evidence/review/astra_prompt_r1.md`（主审查）、`astra_prompt_r2.md`、`astra_prompt_r2b.md`（重点 6 补充） |
| 审查原始输出 | `evidence/review/astra_output_r1.txt`（全文，含工具记录）、`astra_final_r1.md`（提取的最终答复）、`astra_output_r2.txt`、`astra_output_r2b.txt`、`astra_final_r2b.md` |
| 复现证据 | `evidence/review/repro-*.test.ts`（12 个本地行为测试文件）+ `repro_run_r1.txt`、`repro_export_matrix_run.txt`、`repro_decimal_hang.txt`；运行方式：`npx vitest run --config evidence/review/vitest.repro.config.ts` |
| 基线门禁 | `npm run typecheck` 退出 0（`base_typecheck.txt`）；`npm run test` 首轮 179/180（1 个 250k 行构造测试在并发 CPU 争用下 5s 超时），单文件重跑 14/14 通过，基线为 180/180（`base_unit_tests.txt`、`base_validate_rerun.txt`） |

**核实方法**：协调员逐条阅读了 Astra 26 条发现引用的源码行，并对每条 P0/P1 与多数 P2 编写了最小复现（本地行为测试，断言规格正确行为，失败即复现缺陷）。Astra 自称「实测」的发现均经协调员独立复现确认；静态类发现（R-18、R-19、R-25、R-26）经协调员逐行读码确认；R-20、R-21 的代码路径已确认、真实浏览器时序未验证，标注 UNVERIFIED（时序部分）。协调员另行发现 4 条 Astra 未报告的问题（C-01、C-02、C-03、S-01），均已复现。

**Codex 调用记录**：主审查（r1）一次成功，未被 cybersecurity-risk flag 拦截，输出完整覆盖七个重点中的六个半（重点 6 自述未完成注入专项验证）。补充审查 r2 被模型拒绝（拒绝开展注入绕过测试）；按纪律缩短提示词、重述防御 framing 后重试 r2b，模型完成了常规格式/序列化/下载生命周期核查，但仍拒绝公式防护矩阵与可达性分析。两次拒绝均如实记录（`astra_output_r2.txt`、`astra_output_r2b.txt`），未换模型硬闯。重点 6 的专项矩阵由协调员补齐验证（`repro-export-matrix.test.ts`），报告中明确区分审查员结论与协调员结论。

## 2. 总评：不可进入发布冻结

| 严重度 | 数量 | 编号 |
|---|---:|---|
| P0 | 7 | R-01 – R-07 |
| P1 | 12 | R-08 – R-15、R-18、R-19、R-21、R-22 |
| P2 | 9 | R-16、R-17、R-20、R-23、R-25、R-26、C-02、C-03、S-01 |
| P3 | 2 | R-24、C-01 |
| **合计** | **30** | Astra 26 条全部 CONFIRMED（无 REJECTED）+ 协调员新增 4 条 |

严重度裁定说明：R-20 由 Astra 的 P1 调整为 P2（竞态窗口仅为文件读取时长，且相同输入的重复点击无害，危害需在读取窗口内改动配置/文件）；R-24 由 P2 调整为 P3（同日重复行整体拒绝是可辩护的 fail-closed 行为，缺陷在重复判定语义误导）。其余严重度与 Astra 一致。R-06、R-07 为设计质疑，经协调员核对规格原文后确认成立（见各条）。

**阻断发布的直接理由**（均为已复现的错误结论，非推测）：

1. 完全正确的相邻两次 2:1 拆股被双双判为 `CONFIRMED_INCONSISTENCY`（R-01）。
2. 拆股与现金分配同日发生时，正确的组合因子 0.49 被判确认不一致（R-02）。
3. 同一观察区间的两次分配被重复使用同一乘数，可同时误判一致或误判确认（R-03）。
4. 缺失 session 标签 / 缺失分配金额的记录被过滤后，剩余数据仍可获得 `CONSISTENT`（R-04、R-05），违反计划 §0 第 5 条与项目书 §11。
5. `INCLUDES_CAPITAL_GAINS` 声明下期望整体偏移一档：正确数据被确认不一致、双计数据被判一致（R-06）。
6. 已记录拆股仅凭中位数偏差（可由正常市场波动造成）即升级为确定性矛盾（R-07）。

上述问题直接违反项目书 §6.2–§6.5、§11 与计划 §0 的验收要求。按 T013 任务卡验收标准（P0/P1 为 0），**当前候选不可进入 T014 发布冻结**。修复须另开全新会话（任务卡纪律），本报告第 5 节给出修复优先级。

## 3. 七个重点覆盖结论

| # | 重点 | 结论 | 主要发现 |
|---|---|---|---|
| 1 | 拆股价格/成交量因子方向 | 基础方向正确；多事件与同日分配场景有核心错误 | R-01、R-02、R-07 |
| 2 | 分红/资本利得双计 | 规范化金额的基本算法正确；观察区间复用与字段语义处理错误 | R-03、R-05、R-06、R-16 |
| 3 | 真实价格冲击误确认拆股 | 无记录封顶正确；有记录时启发式偏差被过度确认 | R-07（R-01 叠加） |
| 4 | UNKNOWN 变 CONSISTENT | 显式未知语义处理正确；过滤丢弃与部分口径未传递导致错误升级 | R-04、R-05、R-08、R-09、R-14、R-22 |
| 5 | row refs/hash 可信度 | 原始字节哈希与物理行号基础正确；文件身份歧义与关键引用遗漏 | R-11、R-12、R-13、R-15 |
| 6 | 导出 HTML/CSV 注入 | HTML/JSON/CSV 结构经验证无注入发现；CSV 公式防护存在覆盖缺口（可达性受限） | S-01（协调员补齐验证，见 §4.27） |
| 7 | 外部网络或持久化 | 产品源码无外联/持久化发现；验收证明范围不足 | R-26 |

重点 6 覆盖说明：Astra r1 完成了导出实现阅读与正常格式往返检查，自述未做注入专项；r2/r2b 两次拒绝专项矩阵。协调员补齐：防护矩阵 68 种组合实测、HTML 敌对字符串端到端测试、CSV 结构往返测试、解析 trim 可达性分析（`repro-export-matrix.test.ts`、`repro-export-guard.test.ts`）。结论见 S-01 与 §4.27 的无发现项。

重点 7 覆盖说明：Astra 静态检索 + 协调员复核（`grep` 全仓 fetch/XHR/WebSocket/storage/cookie/dangerouslySetInnerHTML 均无产品代码命中；`index.html` 无外部资源；`vite.config.ts` 无远程配置；PapaParse 仅以本地文本调用、未启用下载模式）。T012 的 Playwright 网络拦截测试（`tests/privacy/network.spec.ts`）为运行时证据；其证明范围缺口见 R-26。

## 4. 发现明细

状态标记：**CONFIRMED** = 协调员已读码并复现（或静态逐行确认）；**UNVERIFIED** = 尚缺运行环境证据的部分。每条「复现」给出证据文件；复现测试断言规格正确行为，运行失败即缺陷复现，完整日志在 `repro_run_r1.txt`。

### 4.1 R-01 相邻拆股互相污染中位数窗口，正确数据被确认不一致

- **严重度**：P0（Astra P0，裁定 P0）｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:48-61`（窗口切片）、`:129-137`（结论升级）、`:158-177`、`:227-240`；`tests/unit/split-audit.test.ts:191-236`
- **问题**：每个拆股独立用原始前后 5 行算中位数，窗口内其他拆股不隔离、价格/量口径不先统一。已实现的累计因子函数（`:27-36`）无产品路径调用。
- **触发**：价格 100（03-10）→50（03-11）→25（03-12），量 1→2→4；两条 2:1 拆股记录 exDate 03-11、03-12。
- **期望**（§6.2、§6.5、§11）：累计价格因子 1/4、量因子 4，两次转换均正确，不得确认矛盾。
- **实际**：事件 1 后窗中位数 37.5，比例 2.667；事件 2 前窗中位数 75，比例 3；两者均 `CONFIRMED_INCONSISTENCY / SPLIT_FACTOR_MISMATCH`，尽管两个单日比例均为 2。
- **复现**：`repro-r01-r13-r15-splits.test.ts`（Worker 路径）；日志 `R-01 2026-03-11 CONFIRMED_INCONSISTENCY ... ratio is 2.666...`。
- **修复方向**：窗口须按事件边界隔离（前窗止于上一事件、后窗止于下一事件），或先将窗口价格/量统一到事件口径再取中位数；多事件测试须覆盖相邻事件。

### 4.2 R-02 拆股与现金分配同日发生，分配公式未剥离拆股因素

- **严重度**：P0｜**状态**：CONFIRMED
- **位置**：`src/core/distribution-audit.ts:97-107`（仅现金组）、`:230-241`、`:252-293`；`src/core/audit.ts:136-143`
- **问题**：`m_observed = F_{t-1}/F_t` 在观察区间含拆股时同时包含拆股因子 `1/r` 与分配因子，分配检查未剥离已知拆股因子。
- **触发**：03-10 Close 100、Adj 49；03-11 Close 49、Adj 49（2:1 拆股 + 现金分配 2，拆股前口径）；同日两条记录。
- **期望**（§6.2、§6.3、§6.5）：组合因子 0.5×0.98=0.49 与观察一致；或口径不可确认时 `INDETERMINATE`。
- **实际**：`mObserved=0.49` 与现金预期 0.98 比较 → `CONFIRMED_INCONSISTENCY`；同一报告 SPLIT 为 `CONSISTENT`，自相矛盾。
- **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`；日志 `R-02 SPLIT CONSISTENT / DISTRIBUTION CONFIRMED_INCONSISTENCY`。
- **修复方向**：分配观察区间 (prevDate, exRowDate] 内的拆股因子须从 `m_observed` 中剥离（或等价地调整理论乘数），拆股记录已在 actions 中可得。

### 4.3 R-03 不同除息日期复用同一观察区间，累计乘数被重复应用

- **严重度**：P0｜**状态**：CONFIRMED（两个方向均复现）
- **位置**：`src/core/distribution-audit.ts:97-107`、`:252-253`、`:479-505`；`oracle/reference_math.py:155-167`
- **问题**：多个 exDate 落在同一对价格记录之间时，每个事件复用同一 `F_prev/F_ex` 独立判定，累计链再连乘同一观察值。累计乘数已计算但不参与结论。
- **触发 A（误判一致）**：周五 Adj 98、周一 Adj 100（m=0.98）；周六、周日各一笔分配 2。两事件均得 m=0.98=TOTAL → 均 `CONSISTENT`，累计观察 0.9604；真实组合预期应为 0.96，数据实际只反映一笔分配。
- **触发 B（误判确认，协调员变体）**：周五 Adj 95、周一 Adj 100（m=0.95=1−5/100）；周六分配 2、周日分配 3。两事件分别以 0.98、0.97 判定 → 均 `CONFIRMED_INCONSISTENCY`，而组合因子完全正确。
- **期望**（§6.3「不同日期的调整乘数按日期顺序累计」、§6.5）：同一观察区间只能使用一次；须做区间联合检查（组合 D 对同一 m）或保持 `INDETERMINATE`。
- **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`（触发 A）、`repro-distribution-weekend.test.ts`（触发 B）。
- **修复方向**：按「有效交易区间」分组：映射到同一 (prevRow, exRow) 的事件合并为联合检查，理论乘数连乘后与单次观察比较；累计链与结论须一致。

### 4.4 R-04 缺失 session 标签的记录被删除，剩余记录仍可获得一致结论

- **严重度**：P0｜**状态**：CONFIRMED
- **位置**：`src/io/csv.ts:351-365`（label 校验）、`:422-434`（坏行丢弃）；`src/worker/audit.worker.ts:111-119`、`:135-142`；`src/core/session-audit.ts:164-188`
- **问题**：空/非法 session 标签在解析阶段产生 ERROR 并丢弃该行，session 检查看不到被删记录，`unknownBars.length=0`。
- **触发**：日线 03-10 OHLC 100 量 1；intraday 一条 regular（相同值）+ 一条 session 为空。
- **期望**（§6.4、§6.5、§11、计划 §0.5）：标签缺失不得给出 regular-session 已验证结论。
- **实际**：同一报告 `SESSION CONSISTENT` + `VALIDATION CONFIRMED_INCONSISTENCY / SESSION_LABEL_MISSING`。
- **复现**：`repro-r04-r08-r10-r17-sessions.test.ts`（Worker 路径）。
- **修复方向**：解析/验证丢弃的 intraday 行须以「未知标签存在」的形式传递给 session 检查（按 symbol+sessionDate 记录被删行数），或 session 检查接收 issues 并对受影响日期降为 `INDETERMINATE`。同类问题见 R-05。

### 4.5 R-05 同日分配金额缺失时，剩余分配仍可被判一致

- **严重度**：P0｜**状态**：CONFIRMED
- **位置**：`src/core/validate.ts:126-147`；`src/worker/audit.worker.ts:112-119`、`:135-142`；`src/core/distribution-audit.ts:255-262`、`:284-293`
- **问题**：金额缺失的行动记录被 `validateActions` 删除，分配核心的 `missingAmount` 检查（`:262`）在 Worker 路径成为死代码。
- **触发**：03-09 两条 cash_dividend：金额 2 与金额缺失；价格因子 m=0.98。
- **期望**（§6.3、§6.5）：同日总额未知 → `INDETERMINATE`。
- **实际**：`DISTRIBUTION CONSISTENT`（总额按 2 判定），分配 finding 未提及同日另一笔金额未知记录。
- **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`（Worker 路径）。
- **修复方向**：同 R-04：被删行动记录须按 symbol+exDate 传递「金额未知」标记进分配检查。

### 4.6 R-06 已含资本利得的原始 Dividends 金额被再次加上 Capital Gains（设计质疑）

- **严重度**：P0（设计质疑，行为已复现）｜**状态**：CONFIRMED
- **位置**：`src/core/distribution-audit.ts:118-134`（解释构造）、`:230-241`、`:255-258`；`src/io/csv.ts:405-418`；`tests/unit/distribution-audit.test.ts:195-220`
- **问题**：`cash_dividend` 金额恒被当作纯普通现金。`INCLUDES_CAPITAL_GAINS` 声明下，若 cash_dividend 记录承载供应商 Dividends 字段原始值（已含资本利得），解释整体偏移一档：ORDINARY_ONLY=4.20、TOTAL=7.20、DOUBLE_COUNT=10.20。
- **触发**：前收盘 100；cash_dividend 4.20（=普通 1.20+资本利得 3.00）、capital_gain 3.00；`TOTAL_RETURN_ADJUSTED + INCLUDES_CAPITAL_GAINS`。
- **期望**（§6.3：比较「只用 Dividends」与「Dividends 再加 Capital Gains」；计划 §0.7：禁止未确认字段语义就机械相加；DATA_DICTIONARY：「Combine same-date cash distributions under the declared semantics」）：总分配计一次的预期为 0.958。
- **实际**：前日 Adj 95.8（m=0.958，正确）→ `CONFIRMED_INCONSISTENCY / CAPITAL_GAIN_NOT_ADJUSTED`；前日 Adj 92.8（m=0.928，供应商双计）→ `CONSISTENT`。两个方向均错。
- **裁定依据**：已知设计决定「TOTAL_RETURN 期望恒为总分配计一次、字段语义只影响机制/code」仅在 cash_dividend 已被规范化为纯普通金额时成立；规格与数据字典未建立该规范化契约（字典将 cash_dividend 定义为普通现金，但未要求用户对含资本利得的源字段先行拆分，UI 亦无此说明），且字典明文要求按声明语义合并。故按 §6.3 的供应商字段框架判定为缺陷。
- **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`（双向）。
- **修复方向**：`INCLUDES_CAPITAL_GAINS` 时由 cash_dividend 总额减去资本利得得普通金额（结果为负或矛盾时 `INDETERMINATE`）；或正式收紧输入契约（记录必须为规范化普通金额）并在 UI/文档中明示拆分义务、增加一致性校验。二选一须由修复会话按规格定夺并同步测试。

### 4.7 R-07 已记录拆股的中位数偏差被直接升级为确定性矛盾（设计质疑）

- **严重度**：P0（设计质疑，行为已复现）｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:129-137`、`:166-177`、`:213-215`；`src/core/audit.ts:87-92`；`tests/unit/split-audit.test.ts:161-170`
- **问题**：有行动记录时，仅凭窗口中位数比值超出容差即 `CONFIRMED_INCONSISTENCY`，即使窗口只有前后各一个价格点。
- **触发**：拆股 2:1，价格 100→60（拆股叠加真实上涨），量 1→2。比例 1.667 → `CONFIRMED_INCONSISTENCY`。协调员变体：后窗收盘 50,52,55,58,60（中位数 55，比例 1.818，残差 9.09%>8%），量完全支持 → 仍 `CONFIRMED_INCONSISTENCY`。
- **期望**（§6.1「任何容差只用于标记支持/不支持，不把市场价格的自然波动解释成数学恒等式」；§6.2 将中位数比值定义为假设检验统计量；§6.5 CONFIRMED 须为确定性公式违反、启发式不得升级）：市场波动是合理解释时至多 `SUSPECTED_ANOMALY`。
- **实际**：`split-audit.ts:132` 无条件升级；同文件 `:215` 的替代解释文本自认市场变化可影响中位数。
- **复现**：`repro-split-rally.test.ts`（含平坦后窗 CONSISTENT 对照组）。
- **修复方向**：须确立确认标准：中位数偏差本身只支持 SUSPECTED；CONFIRMED 需确定性证据（如同一价格双口径数据直接矛盾、或偏差大到市场波动不可解释并有规格依据的阈值）。现有单测（`split-audit.test.ts:161-170`）固化了旧判据，须同步修订。

### 4.8 R-08 UNKNOWN 价格或成交量口径未约束 session 一致状态

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/session-audit.ts:100-119`、`:176-197`；`src/core/types.ts:99-108`；`tests/unit/session-audit.test.ts:144-155`
- **问题**：session 结论完全忽略 `priceBasis`/`volumeBasis`，默认全 UNKNOWN 配置下仍返回 `CONSISTENT`。
- **期望**（计划 §0.5：未知价格/成交量口径不得判为 CONSISTENT；§6.5）：保留数值相符的条件性观察，结论降为 `INDETERMINATE`。
- **实际**：默认配置 Worker 实测 `SESSION CONSISTENT`；现有单测以默认 UNKNOWN 配置断言一致，固化了该行为。
- **复现**：`repro-r04-r08-r10-r17-sessions.test.ts`。

### 4.9 R-09 分配检查不考虑未知价格口径

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/distribution-audit.ts:175-241`、`:270-293`、`:401-432`
- **问题**：`D/P_prev` 计算不检查价格口径声明；Adj Close 与 Dividends 语义已知即可无条件 `CONSISTENT`。价格口径（拆股调整与否）影响 P_prev 与每股金额的同口径性。
- **触发**：AA-04 型输入，`priceBasis=UNKNOWN`、其余已声明 → `DISTRIBUTION CONSISTENT`。
- **期望**（§6.3、§6.5、计划 §0.5）：未知价格口径下保留条件性算术结果，不作无条件一致判定。
- **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`。

### 4.10 R-10 亚毫秒时间戳排序丢失精度，正确日线被判不一致

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/io/csv.ts:39`（时间戳正则允许任意小数位）、`:368-378`；`src/core/session-audit.ts:62-75`、`:89-96`；`oracle/reference_math.py:211-227`
- **问题**：排序经毫秒精度 `Date.parse`，亚毫秒级不同时刻被视为同一时刻后按物理行号打破平局。
- **触发**：日线 Open 100 / Close 110；intraday 倒序输入 `.0002Z`（110）与 `.0001Z`（100）。`Date.parse` 两者同为 1773144000000 → 聚合 Open 110、Close 100 → `CONFIRMED_INCONSISTENCY`。Python oracle 的 `fromisoformat` 可区分微秒。
- **期望**（§6.4）：按真实时刻排序，较早 bar 提供 Open。
- **复现**：`repro-r04-r08-r10-r17-sessions.test.ts`。
- **修复方向**：以字符串规范化比较时间戳（同偏移规范化 + 小数位补齐比较）或限制小数位并对超精度输入降为 `INDETERMINATE`；不得静默按行号排序。

### 4.11 R-11 文件同名时 RowRef 无法唯一对应 SHA-256

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/types.ts:136-140`；`src/core/evidence.ts:341-350`；`src/ui/App.tsx:108-113`；`src/worker/audit.worker.ts:122-131`；`src/io/export.ts:47-54`
- **问题**：不同角色文件可同名（如两份 `same.csv`），RowRef 仅存 `{file,row}`，无法唯一映射到 manifest 的哈希条目；`lookupIssueRow` 还优先匹配价格文件，可能把验证问题关联到另一角色数据。
- **实际**：manifest 两条 `same.csv` 哈希不同；证据同时出现 `SPLIT.ACTION_RECORD same.csv:2` 与 `SPLIT.PRICE_FACTOR same.csv:2`，不可区分。
- **期望**（§7.4、§11「100% findings 能映射到原始文件哈希和行号」、计划 §0.4）：行引用须唯一对应来源文件。
- **复现**：`repro-r11-r12-r14-traceability.test.ts`。
- **修复方向**：保留 RowRef 二元组设计，但须保证文件身份唯一（Worker 层对同名文件按角色消歧命名并同步 manifest，或 RowRef 文件标识改用角色限定名）。

### 4.12 R-12 session finding 丢失日线来源及未知标签来源

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/session-audit.ts:201-227`、`:229-241`、`:280-291`；`src/core/evidence.ts:301-330`
- **问题**：底层检查保存 `dailyRowRef`、`unknownRowRefs`，但 finding 证据组装未传递；日线引用仅在双轨不匹配确认时添加。
- **触发**：regular bar 与日线相同 + 一条显式 unknown bar → `INDETERMINATE`，全部 rowRefs 仅 `intraday.csv:2`，缺 `prices.csv:2` 与 `intraday.csv:3`。
- **期望**（§7.4、§11）：被比较的日线与导致无法判断的未知标签均可回溯到原始行。
- **复现**：`repro-r11-r12-r14-traceability.test.ts`。

### 4.13 R-13 双口径 UNKNOWN 的拆股 finding 丢失观察价格来源

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:140-155`、`:179-194`；`src/core/evidence.ts:88-94`、`:141-161`
- **问题**：`addSideEvidence` 在缺 `expectedRatio`/`supported`（UNKNOWN 口径）时直接返回，已计算的观察比例及其价格行引用不进入证据；hypothesis 文本仍报告比例 2。
- **实际**：默认 UNKNOWN 配置下 `INDETERMINATE` 状态正确，但全部引用仅 `actions.csv:2`，观察变化不可追溯。
- **期望**（§6.2 UNKNOWN 只报告观察变化；§7.4、§11 可追溯）：观察值须带价格行引用。
- **复现**：`repro-r01-r13-r15-splits.test.ts`。

### 4.14 R-14 验证错误统一映射为确定性矛盾，混淆输入不足和公式违反

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/evidence.ts:386-395`；`src/io/csv.ts:112-119`、`:351-365`、`:443-454`；`tests/unit/audit.test.ts:207-257`
- **问题**：所有 `ERROR` 级验证问题无条件映射 `CONFIRMED_INCONSISTENCY`，不区分数据公式矛盾（INVALID_OHLC、重复行）与输入不足/不可处理（缺失标签、缺失金额、FILE_TOO_LARGE、INVALID_UTF8、解析结构错误）。
- **实际**：缺失 session 标签一例即令 `summary.CONFIRMED_INCONSISTENCY=1`；`FILE_TOO_LARGE` 亦映射为确认不一致。
- **期望**（§6.5、§11）：确认不一致须有明确口径、充分输入与确定性公式违反；输入不足类应为 `INDETERMINATE`（或独立的输入错误呈现，不进入公式违反计数）。
- **复现**：`repro-r11-r12-r14-traceability.test.ts`（Worker 摘要 + FILE_TOO_LARGE 单元路径）。

### 4.15 R-15 非交易日拆股的声明日期被替换为下一价格日期

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:339-345`、`:376-395`；`src/core/evidence.ts:88-94`、`:141-154`、`:173-184`
- **问题**：锚定跳变的已记录拆股以首个可观察交易日 `current.date` 作为 finding `eventDate`，文本写为「declares a 2:1 split effective 2026-03-09」，而行动记录 exDate 为周六 2026-03-07；原检查被去重后声明日期不再保留。
- **期望**（§6.2、§7.4、计划 §0.4）：保留原始 exDate，首次观察日期另行区分。
- **复现**：`repro-r01-r13-r15-splits.test.ts`。

### 4.16 R-16 分配累计链中断后，理论累计乘数错误重新开始

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/core/distribution-audit.ts:482-505`
- **问题**：`state.theoretical.get(kind) ?? new Decimal(1)` 将「从未初始化」与「已中断（存 undefined）」混同，理论链在缺口后从 1 重启；观察链正确保持 undefined。
- **实际**：首笔缺前收盘、次笔可算时，`cumulativeObserved=undefined` 而 `cumulativeTheoretical=0.98`。累计值目前未进入 finding 文本，故低于直接错误判定；但与 R-03 的修复相关，累计语义须先正确。
- **复现**：`repro-r02-r03-r05-r06-distributions.test.ts`。

### 4.17 R-17 session 证据文本可能与实际比较结果相反

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/core/session-audit.ts:187-197`、`:216-227`；`src/core/evidence.ts:281-298`
- **问题**：`SESSION.ALL_AGGREGATE` 文本仅按 `allMatchesDaily` 选择，匹配时无条件声称 regular-only 不匹配。
- **触发**：regular bar 与 post bar（量 0）使双轨均与日线相符 → `CONSISTENT`，证据却写「while the regular-only aggregation differs」，与同 finding 的 hypothesis 矛盾。
- **复现**：`repro-r04-r08-r10-r17-sessions.test.ts`。

### 4.18 R-18 分配累计和跳变 oracle 存在独立性及一致性覆盖缺口

- **严重度**：P1｜**状态**：CONFIRMED（静态逐行确认）
- **位置**：`oracle/reference_math.py:86-113`、`:116-141`、`:145-195`；`src/core/split-audit.ts:330-337`；`tests/unit/distribution-audit.test.ts:335-375`；`tests/unit/oracle-parity.test.ts:33-39`
- **问题**：① oracle 累计拆股因子跨全部 symbol 共用（两 symbol 各一拆股时累计量因子得 6）；② 只计算第一笔拆股窗口；③ 跳变候选用单日比例 + `math.log(float)`，TS 用 Decimal 窗口中位数，统计量不同；④ oracle 不计算累计分配乘数，单测以 TS Decimal 连乘 oracle 单笔结果代替独立重算。
- **期望**（§6.1–§6.3、§11；计划 §6.2：对拆股因子、分配乘数、session 聚合独立计算）：oracle 按相同数学定义、按 symbol 独立重算。
- **影响**：R-03 类区间复用错误无法被 oracle 对照排除。

### 4.19 R-19 固定 fixture 的验收断言不足以排除额外错误确认

- **严重度**：P1｜**状态**：CONFIRMED（静态逐行确认）
- **位置**：`tests/unit/audit.test.ts:72-124`；`tests/unit/split-hypothesis.test.ts:230-256`；`scripts/verify-fixtures.mjs:71-100`
- **问题**：核心断言为 `findings.some(status === expectedStatus)`，期望状态存在即通过；仅 AA-03/06/08 有分类级附加约束。1000 例扰动测试以空行动集合直接调 `detectSplitHypotheses`，不经 Worker、验证过滤与报告组装。
- **期望**（§11：clean/unknown 负例错误确认为 0）：断言须覆盖完整报告（预期状态集合 + 错误确认计数为 0）。
- **影响**：R-04、R-05 型「预期状态与错误状态共存」可穿过现有门禁。

### 4.20 R-20 Worker 并发运行的请求身份分配晚于异步文件读取

- **严重度**：P2（Astra P1，裁定 P2）｜**状态**：代码路径 CONFIRMED，浏览器时序 UNVERIFIED
- **位置**：`src/ui/App.tsx:103-134`、`:136-148`、`:213-218`；`tests/e2e/audit-flow.spec.ts:165-190`
- **问题**：`runAudit` 先 `await slot.file.arrayBuffer()` 读全部文件，之后才生成 requestId、写 `currentRequestIdRef`、进入 running 阶段。两次点击的胜负由读取完成顺序而非点击顺序决定；读取期间 Run 按钮仍可用、无取消入口。现有 E2E 双击同配置，无法证明最后发起者获胜。
- **裁定理由**：窗口仅为文件读取时长；相同输入重复点击结果一致；Worker 消息已有 requestId 陈旧过滤。危害需在窗口内改动文件/配置，故 P2。
- **修复方向**：点击时即分配 requestId/运行代次并进入 running 态，读取完成后校验代次再发送。

### 4.21 R-21 导入界面异步读取可能覆盖已选择的其他文件

- **严重度**：P1｜**状态**：代码路径 CONFIRMED，浏览器时序 UNVERIFIED
- **位置**：`src/ui/ImportWizard.tsx:59-62`、`:86-90`；`src/ui/App.tsx:86-90`；`tests/privacy/perf.spec.ts:43-50`
- **问题**：`handleFile` 在 `await slotFromFile` 后以渲染期 `slots` 快照整体写回；两次导入在首个 `file.text()` 完成前启动时，后完成者覆盖先完成者的角色槽位。`importReady` 不检查其他文件是否仍在加载，可选 intraday 可被静默丢失后直接审计。perf 测试注释已记录同类时序问题并以等待规避。
- **期望**（§7.4、§11）：实际审计输入与 manifest 须对应用户选择的文件集合。
- **修复方向**：函数式状态更新（基于最新 slots 合并单角色），并以加载中状态禁用继续/运行。

### 4.22 R-22 取消可选字段映射后，CSV 解析仍自动使用该字段

- **严重度**：P1｜**状态**：CONFIRMED
- **位置**：`src/ui/ImportWizard.tsx:92-99`、`:157-166`；`src/ui/App.tsx:115-119`；`src/io/csv.ts:146-148`、`:391-401`
- **问题**：UI 选 `(none)` 删除映射键，解析器将缺失映射键解释为按标准列名自动匹配。用户明确不使用 `adj_close` 列时，解析仍读取该列并可得出分配一致结论。映射类型无「显式不映射」的表达（传空字符串会触发 MISSING_REQUIRED_COLUMN）。
- **期望**（§6.3、§6.5、§7.4）：用户声明不使用某列时，相关计算按缺失处理。
- **复现**：`repro-r22-r23-r24-input.test.ts`（`adjClose=98` 仍被读取）。

### 4.23 R-23 CSV 表头预览与实际解析规则不一致

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/ui/ImportWizard.tsx:44-55`、`:64-72`；`src/io/csv.ts:52-86`、`:200-203`
- **问题**：预览以逗号直拆首物理行，带引号逗号表头（`"Closing, Price"`）被拆成两列，用户无法在映射下拉中选择真实完整表头；跨行表头同理。
- **复现**：`repro-r22-r23-r24-input.test.ts`（预览 8 列 vs 解析器 7 列）。

### 4.24 R-24 无效价格行先占用唯一键，后续有效记录也被删除

- **严重度**：P3（Astra P2，裁定 P3）｜**状态**：CONFIRMED（行为）
- **位置**：`src/core/validate.ts:56-68`、`:78-91`；`tests/unit/validate.test.ts:64-69`
- **问题**：去重集合在 OHLC/量/货币校验前写入：首行（零价）注册日期后被拒，次行（有效）被判 `DUPLICATE_SYMBOL_DATE`，两行均不保留；货币集合同理。
- **裁定理由**：同 symbol+date 双行本身构成输入歧义，整体拒绝是可辩护的 fail-closed；缺陷在于次行被描述为「重复」而首行实际已被拒绝，证据语义误导，且未明示「该日期无记录被采用」。
- **复现**：`repro-r22-r23-r24-input.test.ts`（`valid=0`，issues 含 `DUPLICATE_SYMBOL_DATE@3`）。

### 4.25 R-25 性能验收没有证明 250,000 条 intraday 均进入审计

- **严重度**：P2｜**状态**：CONFIRMED（静态确认）
- **位置**：`tests/privacy/perf.spec.ts:41-61`、`:94-108`；`src/core/session-audit.ts:301-330`（每组一个 check）
- **问题**：以 `2500 findings` 作为 250k 行参与计算的证明，但 finding 数由 symbol+日期分组数决定：2500 日各 1 条与各 100 条均得 2500。测试未断言 manifest `rowCount` 或验证丢弃数。`error-box` 为空不能排除报告内过滤。
- **说明**：不质疑 min-of-3 口径，不表示实际性能违反阈值；仅证明力不足。

### 4.26 R-26 隐私验收的证明范围小于项目书要求

- **严重度**：P2｜**状态**：CONFIRMED（静态确认；未发现产品实际违规）
- **位置**：`scripts/verify-privacy.mjs:11`、`:28-45`；`tests/privacy/storage.spec.ts:17-37`；`tests/privacy/network.spec.ts:19-48`
- **问题**：静态针集仅 5 个字符串（localStorage/sessionStorage/indexedDB/sendBeacon/analytics），不含 fetch/XHR/WebSocket/EventSource/cookie/Cache API；运行时存储检查仅终态的 local/session/IndexedDB，未覆盖 Cookie 与 Cache API（含 Worker 可用的 Cache API）及全过程持久化。网络测试本身较强（路由守卫拦截并计数外部请求、覆盖导入→审计→三导出）。
- **期望**（§11、§12）：零外部请求、零遥测、零持久化源数据的证明须覆盖上述机制。

### 4.27 S-01 CSV 公式防护覆盖缺口（协调员补齐验证；重点 6）

- **严重度**：P2｜**状态**：CONFIRMED（函数级缺口 + 可达性分析）
- **位置**：`src/io/export.ts:126-160`（`FORMULA_LEAD_CHARS`、`guardFormulaLead`、`csvField`）
- **实测矩阵**（68 种组合：17 种前缀 × `= + - @`）：已防护 20 种（无前缀、空格、制表符、CR、制表+空格）；未防护 48 种：LF、VT(0x0B)、FF(0x0C)、空格+CR、空格+LF、NBSP、EM SPACE、IDEOGRAPHIC SPACE、BOM、ZWSP、SOH(0x01)、US(0x1F) 各 ×4。空格+CR/LF 混合前缀甚至绕过现有空格/制表剥离逻辑。
- **可达性**：CSV 解析对单元格 `trim()`（`src/io/csv.ts` CsvRecord.optional），空白类前缀（空格、制表、CR、LF、VT、FF、NBSP、EM SPACE、IDEOGRAPHIC SPACE、BOM）在 symbol 等字段到达导出前已被剥离；控制字符（0x00–0x08、0x0E–0x1F）与 ZWSP 不被 trim，实测 symbol `\x01=EVIL` 完整通过解析且 `csvField` 未防护。字段首位用户文本仅 symbol（symbol 列与 hypothesis 首词）；其余字段为枚举、固定文本或内部生成值。
- **风险裁定**：主流电子表格（Excel/Sheets/LibreOffice）仅在可选前导空格/制表（及 OWASP 所列 CR）后以 `= + - @` 开头时按公式求值；LF/VT/FF/Unicode 空白/控制字符/ZWSP 前缀的单元格按文本处理，未证明显式公式执行路径。故定 P2 纵深防御缺口：§12「等公式起始字符」要求防护对前缀类稳健，且防护函数作为导出面不应依赖解析层 trim 的偶然覆盖。
- **复现**：`repro-export-matrix.test.ts`、`repro-export-guard.test.ts`；日志 `repro_export_matrix_run.txt`。
- **修复方向**：防护判定前剥离全部 Unicode 空白、零宽与控制字符前缀（或等价地：首个非空白/非控制字符为公式字符即加引号前缀），并补矩阵单测。
- **重点 6 无发现项（已验证）**：HTML 全部动态字符串经 `escapeHtml`（& < > " '），敌对 symbol `"><svg onload=alert(1)>` 与文件名 `x"><script>...` 端到端测试无原始标记泄漏、无外部引用；JSON 经 `JSON.stringify` 结构安全且确定性；CSV 引用/加倍完整，敌对文件名（引号+逗号+换行）下 12 列往返稳定（逗号分隔）；`exportFileName` 字符处理与 Blob 下载生命周期正常（Astra r2b 亦确认）。

### 4.28 C-01 连续两次减半产生两条重叠的拆股假设 finding（协调员新增）

- **严重度**：P3｜**状态**：CONFIRMED
- **位置**：`src/core/split-audit.ts:330-472`（`buildHypothesis` 逐日锚定、无跨日合并）
- **问题**：价格 100→50→25（连续两日减半）产生两条候选 4:1 的 `SUSPECTED_ANOMALY` finding（eventDate 03-09、03-10），窗口证据高度重叠，同一价格路径被双重计数。状态封顶正确（未误确认），缺陷在 finding 粒度与摘要计数膨胀。协调员初版变体（100→70→50）被对数守卫正确抑制为一条，精确减半变体因平局（单日比值与候选/无跳变等距）双双通过。
- **复现**：`repro-hypothesis-duplicates.test.ts`。

### 4.29 C-02 未加引号字段内的引号字符导致整文件被拒（协调员新增）

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/io/csv.ts:52-86`（`scanRecords`）、`:200-203`（记录数一致性检查）
- **问题**：物理行扫描将未加引号字段内的 `"` 一律视为引号开关，与 PapaParse 的字段起始引号语义不一致；symbol `AB"CD` 使扫描记录数与解析记录数不一致，整文件以 `PARSE_STRUCTURE_MISMATCH` 拒绝、0 行可用。fail-closed（不产生错误结论），但可读文件被整体拒绝，且错误信息指向结构不一致而非具体行。
- **复现**：`repro-csv-quote-scan.test.ts`（`rows=0 issues=["PARSE_STRUCTURE_MISMATCH"]`）。
- **修复方向**：扫描器按 CSV 语义仅在字段起始处识别引号（与 PapaParse 一致），或不一致时降级为逐行物理行号的保守模式而非整文件拒绝。

### 4.30 C-03 极端十进制指数使证据字符串化膨胀或挂起（协调员新增）

- **严重度**：P2｜**状态**：CONFIRMED
- **位置**：`src/io/csv.ts:313-334`（十进制解析）、`src/core/decimal.ts:9-11`（`decimalToString` 定点序列化）；单字段长度无上限（`src/core/types.ts:110-116` 仅有行数/文件字节上限）
- **问题**：`1e999999` 通过十进制正则且有限，`decimalToString` 定点展开为 1,000,000 字符（实测）；`1e999999999` 的字符串化 10 秒未完成（超时终止）。含极端指数的 Adj Close/OHLC 经 session 聚合文本、分配 F 值证据等路径进入报告生成，Worker 将长时间占用（UI 取消可终止 Worker 恢复，但审计无法完成）。拆股分子/分母超长数字串同理进入证据文本。
- **期望**（§6.1 数值约定、§11 性能门槛的稳健性）：数值域须有界，超界输入以验证错误拒绝而非挂起。
- **复现**：`repro-decimal-exponent.test.ts`（长度 1000000）、`repro_decimal_hang.txt`（10s 超时）。
- **修复方向**：解析层限制指数范围与字段长度（如 |exponent| ≤ 30、字段 ≤ 64 字符），超界报 `INVALID_NUMBER`；或序列化改用科学计数法有界形式。

## 5. 已查无发现项（避免误报）

以下路径经 Astra 与协调员双重核查未发现缺陷：

- **拆股基础方向**：`ratio=num/den`、价格因子 `1/r`、量因子 `r`、反向拆股、UNADJUSTED 观察比值方向、SPLIT_ADJUSTED 预期 1、候选集冻结 12 项、无记录封顶 `SUSPECTED_ANOMALY`、价格相符量反驳降 SUSPECTED（既定决定）均正确。
- **分配语义组合**：Adj Close UNKNOWN/PROVIDER_DEFINED、Dividends 语义 UNKNOWN、unknown 现金、返还资本均保持 `INDETERMINATE`；小额资本利得下 TOTAL 匹配优先（既定决定）；无「对原始 Adj Close 再次调整写回」路径，原始数据不被修改。
- **数值与容差**：价格/金额由字符串直构 Decimal（精度 28、ROUND_HALF_EVEN，与 oracle 一致）；量与拆股比例由整数字符串构 BigInt；相对容差 `.lte()` 边界包含（8% 下 107.99/108/108.01 实测 true/true/false）；零量除零有防护；负量/非整数/零负价有拒绝路径。
- **追溯基础**：SHA-256 对原始字节计算（Worker 字节载荷，`new Uint8Array(bytes)` 副本入 WebCrypto）；BOM/CRLF/引号内换行/空行/尾随换行组合下物理起始行实测正确（价格行 2、4，行动行 2、5）；manifest 字节数与独立哈希一致；八 fixture 两次 findings 序列化字节一致；核心不读时钟（createdAt 注入）、不导入 oracle。
- **导出格式**：JSON 固定键序、可选键省略、`raw_data_modified:false`；HTML 自包含内联样式、无脚本无外部资源；CSV CRLF + 引用加倍，普通中文/引号/逗号/换行往返正确；下载名不继承导入文件名。
- **隐私静态面**：产品源码无 fetch/XHR/WebSocket/EventSource/sendBeacon/localStorage/sessionStorage/IndexedDB/Cache/cookie 调用，无远程字体/CDN/分析 SDK（证明范围缺口见 R-26）。
- **Worker 正常路径**：进度单调（10→95），requestId 陈旧过滤，取消终止并重建 Worker，异常收敛为 `AUDIT_FAILED`。

## 6. 修复优先级建议（供修复会话，T013 不改源码）

1. **先修 P0 的状态错误**：R-04/R-05 的「被删记录须传递未知标记」（同一机制修复两条）；R-03 区间联合检查；R-01 窗口隔离；R-02 拆股因子剥离。
2. **设计裁定两项**：R-06 输入契约（语义化合并 vs 规范化契约）与 R-07 确认标准（中位数偏差的确认门槛）须先定规格口径再改代码，并同步修订固化旧行为的单测（`split-audit.test.ts:161-170`、`session-audit.test.ts:144-155`、`distribution-audit.test.ts:195-220`）。
3. **P1 传递与追溯**：R-08/R-09 口径传递、R-11 文件身份唯一、R-12/R-13 证据引用补全、R-14 验证状态分级、R-15 exDate 保留、R-22 显式不映射、R-21 导入竞态。
4. **门禁补强**：R-18 oracle 按 symbol 独立重算（含累计分配、窗口统计量对齐）、R-19 fixture 全报告断言（错误确认计数为 0）、R-25 性能证明改断言 manifest 行数、R-26 隐私针集与运行时覆盖补全。
5. **P2/P3 随批**：R-16、R-17、R-20、R-23、R-24、C-01、C-02、C-03、S-01。

修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试作为回归集（修复后各 repro 断言应转绿）。

## 7. 证据索引

| 文件 | 内容 |
|---|---|
| `evidence/review/astra_prompt_r1.md` | 主审查提示词（入库） |
| `evidence/review/astra_output_r1.txt` | 主审查完整输出原文（534,701 字节） |
| `evidence/review/astra_final_r1.md` | 主审查最终答复提取件 |
| `evidence/review/astra_prompt_r2.md` / `astra_output_r2.txt` | 重点 6 补充提示词与模型拒绝原文 |
| `evidence/review/astra_prompt_r2b.md` / `astra_output_r2b.txt` / `astra_final_r2b.md` | 缩短重试提示词、输出原文与最终答复提取件（部分核查） |
| `evidence/review/vitest.repro.config.ts` | 复现测试运行配置 |
| `evidence/review/repro-r01-r13-r15-splits.test.ts` | R-01、R-13、R-15 |
| `evidence/review/repro-r02-r03-r05-r06-distributions.test.ts` | R-02、R-03、R-05、R-06、R-09、R-16 |
| `evidence/review/repro-distribution-weekend.test.ts` | R-03 误判确认方向 |
| `evidence/review/repro-split-rally.test.ts` | R-07（含对照组） |
| `evidence/review/repro-r04-r08-r10-r17-sessions.test.ts` | R-04、R-08、R-10、R-17 |
| `evidence/review/repro-r11-r12-r14-traceability.test.ts` | R-11、R-12、R-14 |
| `evidence/review/repro-r22-r23-r24-input.test.ts` | R-22、R-23、R-24 |
| `evidence/review/repro-export-guard.test.ts`、`repro-export-matrix.test.ts` | S-01 矩阵与可达性、HTML/CSV 结构验证 |
| `evidence/review/repro-csv-quote-scan.test.ts` | C-02 |
| `evidence/review/repro-decimal-exponent.test.ts`、`repro_decimal_hang.txt` | C-03 |
| `evidence/review/repro-hypothesis-duplicates.test.ts` | C-01 |
| `evidence/review/repro_run_r1.txt` | 复现全量运行日志（28 个缺陷断言失败、对照组通过） |
| `evidence/review/repro_export_matrix_run.txt` | 重点 6 矩阵运行日志 |
| `evidence/review/base_typecheck.txt`、`base_unit_tests.txt`、`base_validate_rerun.txt` | 基线门禁日志 |

未验证事项（如实记录）：真实浏览器生产构建的网络/持久化运行时行为（T012 已有 Playwright 证据，本轮未重跑 e2e）；R-20/R-21 的浏览器真实时序；50k/250k 浏览器端性能实测；第三方依赖逐行审阅（仅静态检索网络/存储 API）；不同浏览器引擎对亚毫秒时间戳的行为一致性。
