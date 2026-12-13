# ActionAudit 发布前独立复审报告 · Round 2

**审查对象**：`de5d22d`  
**审查方式**：本地只读静态审查  
**发布建议**：**暂不进入 T014 发布冻结。**

本轮发现，上一轮主要修复方向已经落实，但仍存在能够产生错误审计结论的组合输入，以及若干独立验收缺口。

本次没有修改、创建或删除文件，没有访问外部系统，没有执行可能产生缓存、日志或构建产物的测试。以下复现均为合成本地行为测试设计，代码推导结果与实际运行结果严格区分。安全相关部分仅核对既有修复及验收覆盖，未开展新的安全漏洞挖掘。

## 1. Round 1 逐条裁定

### 1.1 汇总

| 裁定 | 数量 |
|---|---:|
| FIXED | 24 |
| PARTIALLY_FIXED | 6 |
| NOT_FIXED | 0 |
| 合计 | 30 |

以下测试文件均相对于 `tests/unit/`，另外标注路径的 E2E、privacy 测试除外。测试覆盖表示存在相应回归用例，本轮没有重新执行。

为便于阅读，源码证据采用以下缩写。

| 缩写 | 文件 |
|---|---|
| SPL | `src/core/split-audit.ts` |
| DIST | `src/core/distribution-audit.ts` |
| SES | `src/core/session-audit.ts` |
| EVD | `src/core/evidence.ts` |
| VAL | `src/core/validate.ts` |
| CSV | `src/io/csv.ts` |
| EXP | `src/io/export.ts` |
| WRK | `src/worker/audit.worker.ts` |
| ORA | `oracle/reference_math.py` |
| APP | `src/ui/App.tsx` |
| IMP | `src/ui/ImportWizard.tsx` |

### 1.2 R-01–R-10

| ID | 裁定 | 证据 | 回归测试文件及用例名 |
|---|---|---|---|
| R-01 | FIXED | SPL:67–80、317–346、468–499、716–742。同 symbol 相邻 exDate 截断事件窗，相邻锚点截断假设窗。 | `repro-r01-r13-r15-splits.test.ts:43` — `two correct consecutive 2:1 splits produce no confirmed inconsistency` |
| R-02 | FIXED | DIST:396–418。筛选 `(prevDate, exRowDate]` 内有效拆股，计算 `mObserved × splitFactorProduct`。 | `repro-r02-r03-r05-r06-distributions.test.ts:45` — `combined split+dividend factor 0.49 is not a confirmed inconsistency` |
| R-03 | FIXED | DIST:165–201、729–792。按 symbol 和前后价格行聚类，理论逐事件连乘，累计逐区间更新。被删行组合问题另见 N-01。 | `repro-r02-r03-r05-r06-distributions.test.ts:68` — `two weekend distributions of 2 are not both consistent on one 0.98 move`；`repro-distribution-weekend.test.ts:36` — `does not confirm inconsistency when the factor reflects both weekend distributions` |
| R-04 | **PARTIALLY_FIXED** | CSV:436–455、514–518、551–562；WRK:179–184；SES:210–215、445–460。正常缺失标签可以降级，但部分无法可靠归属的行仍会被错误定向。见 N-02。 | `repro-r04-r08-r10-r17-sessions.test.ts:47` — `session is not consistent when a same-day bar has no label` |
| R-05 | **PARTIALLY_FIXED** | DIST:373–374、706–727、746–748。支持同日缺失及合成组，未将同区间其他日期的 droppedRows 一并传入；部分归属失败路径亦不完整。见 N-01、N-02、N-03。 | `repro-r02-r03-r05-r06-distributions.test.ts:87` — `distribution stays indeterminate when a same-day amount is missing` |
| R-06 | FIXED | DIST:141–156、235–244、348–367、519–525。INCLUDES 派生普通金额，负值降级，解释基于派生值。 | `repro-r02-r03-r05-r06-distributions.test.ts:116,125` — `correct total-once factor 0.958 is consistent`、`double-counted factor 0.928 is a confirmed double count`；`distribution-audit.test.ts:240` — `AA-05 literal records contradict an INCLUDES_CAPITAL_GAINS declaration (R-06)` |
| R-07 | FIXED | SPL:156–183、254–272。先要求观察值反驳期望，再检查冻结候选及 1.0，普通偏差保持 SUSPECTED。另有候选重叠边界，见 N-08。 | `repro-split-rally.test.ts:39` — `rally inside the post window is not a confirmed inconsistency`；`split-audit.test.ts:161,177` — `confirms an inconsistency when the observed ratio matches a different concrete factor (R-07)`、`only suspects an anomaly when the deviation matches no concrete factor (R-07)` |
| R-08 | FIXED | SES:236–241。任一口径 UNKNOWN 时，一致降 INDETERMINATE，确认降 SUSPECTED。 | `repro-r04-r08-r10-r17-sessions.test.ts:64` — `default UNKNOWN config keeps the session conclusion conditional` |
| R-09 | FIXED | DIST:292–305。TOTAL 匹配分支明确检查 priceBasis。原裁定要求的一致性约束已满足，反向不匹配另见 N-04。 | `repro-r02-r03-r05-r06-distributions.test.ts:137` — `unknown price basis keeps the distribution conclusion conditional` |
| R-10 | FIXED | SES:65、82–104。按实际毫秒、小数剩余六位、sourceRow 排序。 | `repro-r04-r08-r10-r17-sessions.test.ts:80` — `earlier sub-ms bar provides the open`；`oracle-parity.test.ts:119` — `orders sub-millisecond bars by instant in TS and oracle alike (R-10)` |

### 1.3 R-11–R-20

| ID | 裁定 | 证据 | 回归测试文件及用例名 |
|---|---|---|---|
| R-11 | **PARTIALLY_FIXED** | WRK:116–127、135–147、163–169；EVD:353–361；`src/ui/Overview.tsx:50–55`。一般重名已解决，但生成的身份与另一原始名称仍可能重复。见 N-05。 | `repro-r11-r12-r14-traceability.test.ts:45` — `every row ref resolves to exactly one manifest hash` |
| R-12 | FIXED | SES:287–307。日线及 unknown 标签分别进入证据。 | `repro-r11-r12-r14-traceability.test.ts:68` — `indeterminate session evidence cites the daily row and the unknown bar` |
| R-13 | FIXED | SPL:129–145、186–217。无期望比值仍保留观察值及窗口引用。 | `repro-r01-r13-r15-splits.test.ts:88` — `observed ratio evidence cites the price rows it was computed from` |
| R-14 | **PARTIALLY_FIXED** | EVD:408–446。ERROR 代码集覆盖完整，但 CSV:539–548 将不可解析整数与确定性数值违反共用 code，导致错误确认。见 N-06。 | `repro-r11-r12-r14-traceability.test.ts:92,110` — `a missing session label alone does not confirm an inconsistency`、`an oversized-file error is indeterminate, not a formula violation` |
| R-15 | FIXED | SPL:515–521；EVD:90–95、156、186；`src/ui/Timeline.tsx:157,251`。声明日期与首次观察日期分离。 | `repro-r01-r13-r15-splits.test.ts:67` — `finding eventDate keeps the declared exDate 2026-03-07` |
| R-16 | FIXED | DIST:759–790。`started` 区分首次初始化与断链，已为 undefined 的累计值不会重启。缺失金额未正确产生断链另见 N-07。 | `repro-r02-r03-r05-r06-distributions.test.ts:153` — `a broken cumulative chain stays uncomputable` |
| R-17 | FIXED | SES:266–286。regular/all 四种结果及不可判断分支分别构造文本。 | `repro-r04-r08-r10-r17-sessions.test.ts:94` — `all-aggregate evidence does not claim regular differs when both match` |
| R-18 | **PARTIALLY_FIXED** | ORA:57–68、94–148、151–183、199–323。已有独立累计及中位数计算，但锚点、缺失区间、字段语义等数学定义尚未完整对齐。见 N-09。 | `split-audit.test.ts:276` — `accumulates split factors per symbol in line with the oracle (R-18)`；`split-hypothesis.test.ts:70` — `chooses the jump candidate from the window median, in line with the oracle (R-18)`；`distribution-audit.test.ts:386` — `accumulates multipliers across ex-dates in line with the oracle` |
| R-19 | FIXED | `tests/unit/audit.test.ts:75–126`。精确多重集、expectedStatus、确认计数和连续 ID 均有断言。 | `audit.test.ts:87` — `%s produces a shape-valid report with the exact expected findings`；`worker.test.ts:138` — `1000-case perturbation sweep through the Worker (R-19, seed 20261213)` |
| R-20 | FIXED | APP:130–154、175–187、192–199。读取前分配代次，取消与重新开始使旧代次失效。 | `tests/e2e/audit-flow.spec.ts:207` — `flow 9: cancel during read, re-run with another profile — last run wins` |

### 1.4 R-21–R-26、S-01、C-01–C-03

| ID | 裁定 | 证据 | 回归测试文件及用例名 |
|---|---|---|---|
| R-21 | **PARTIALLY_FIXED** | IMP:102–115、128–137；APP:109–127、239、262。手动导入使用角色序号，但 Demo 另走异步路径，仍可能覆盖较新的选择。见 N-10。 | `tests/e2e/audit-flow.spec.ts:234` — `flow 10: import race — large then small file, manifest keeps both` |
| R-22 | FIXED | CSV:314–324；IMP:73–80、117–126。显式空字符串哨兵贯通 UI 和解析器。 | `repro-r22-r23-r24-input.test.ts:15,26` — `a field the user unmapped contributes no values`、`a required field mapped to the sentinel is a missing-column error` |
| R-23 | FIXED | CSV:123–130；IMP:50–65。预览与正式解析复用记录解析规则。 | `repro-r22-r23-r24-input.test.ts:36` — `preview keeps a quoted comma header as one column` |
| R-24 | FIXED | VAL:60–98。先校验字段，再执行唯一键及币种注册。 | `repro-r22-r23-r24-input.test.ts:48` — `the valid second row for the same symbol+date survives validation` |
| R-25 | FIXED | `tests/privacy/perf.spec.ts:67–73,99–127`；`scripts/gen-perf-data.mjs:38–52`。已落实协调员指定 manifest 精确行数及 SPLIT 存在断言。证明范围见 §3.5。 | `tests/privacy/perf.spec.ts:99,113` — `perf: 50,000 daily rows audit within 5s`、`perf: 250,000 intraday rows audit within 8s` |
| R-26 | FIXED | `scripts/verify-privacy.mjs:15–26`；`tests/privacy/storage.spec.ts:39–51`；`tests/privacy/network.spec.ts:71–95`。已补齐裁定要求的验收项。 | `tests/privacy/storage.spec.ts:17` — `privacy: audit leaves browser storage empty`；`tests/privacy/network.spec.ts:71` — `privacy: exported HTML opened via file:// makes zero network requests` |
| S-01 | FIXED | EXP:128–149、157–163、205。既有前缀防护及字段编码已接入导出路径。 | `repro-export-matrix.test.ts:23` — `guards every whitespace/control-prefixed formula lead`；`repro-export-guard.test.ts:20` — `control: known leads stay guarded` |
| C-01 | FIXED | SPL:542–577、601–610、716–745。按间距合并，组合窗口评分，并记录单日比值证据。 | `repro-hypothesis-duplicates.test.ts:31,39` — `emits one hypothesis for one two-day split-like move`、`emits one hypothesis for two consecutive halvings (100 -> 50 -> 25)` |
| C-02 | FIXED | CSV:81–98、182–228。仅字段起始引号启动引用状态。 | `repro-csv-quote-scan.test.ts:16` — `parses rows whose unquoted symbol contains a quote character` |
| C-03 | FIXED | CSV:520–548；`src/core/decimal.ts:16`。十进制长度、指数限制和科学计数输出均已实施。 | `repro-decimal-exponent.test.ts:23,35` — `rejects an extreme-exponent field at parse time and bounds serialization`、`accepts exponent 30 and rejects exponent 31 and over-long fields` |

### 1.5 协调员裁定专项核对

| 裁定 | 核对结果 |
|---|---|
| R-06 语义化合并 | 符合。按每个 exDate 派生普通金额，联合区间检查任一普通金额为负。 |
| R-07 确认标准 | 主要路径符合。候选集为 12 项加 1.0，额外存在候选与期望之间的容差排除条件。 |
| R-01 窗口隔离 | 符合。事件窗和锚点窗分别处理。 |
| C-01 假设合并 | 符合。相邻索引间距不超过 5 合并。 |
| R-02 因子剥离 | 符合。有效拆股严格使用左开右闭观察区间。 |
| R-03 区间联合 | 完整输入符合。缺失输入在区间成员之间传播不完整。 |
| R-16 累计断链 | 已形成 undefined 的链符合。缺失金额被转换为零时，断链条件未形成。 |
| R-04/R-05 droppedRows | 部分符合。正常删除路径贯通，归属失败及区间传播存在缺口。 |
| R-08/R-09 口径约束 | 明文规定的降级规则符合。分配反向确认仍有额外问题。 |
| R-14 验证分级 | 代码集枚举完整，个别 code 的产生条件混合了不同语义。 |

## 2. 新发现清单

以下每条复现均可使用内存中的合成 CSV、固定配置和本地纯函数或 Worker 请求完成，无需真实证券数据或网络。

### N-01 · P0 · 同一观察区间的被删现金行未传播至全部成员

**位置**：`src/core/distribution-audit.ts:354–374,706–748,765–790`

**触发条件**

两个不同除息日期共用前后价格行，其中一个日期有被删除的现金记录。

`clusterEvents` 使用整个区间的有效事件，而 `buildCheck` 只接收 `droppedFor(group)`。因此两个使用相同观察乘数的检查，可以得到不同的输入完整性判断。

**本地行为测试**

- 周五 Close 为 100，AdjClose 为 98。
- 周一 Close 为 100，AdjClose 为 100。
- 周六现金分配 2。
- 周日现金分配金额缺失。
- 声明全部相关口径，采用 ORDINARY_ONLY。

静态推导结果为周六检查可能返回 CONSISTENT，周日合成检查返回 INDETERMINATE。两者均使用同一个 `0.98` 观察乘数。

**期望行为**：依据 §6.3、§6.5、计划 §0，同一区间全部成员应共享缺失事实，均降 INDETERMINATE，并引用周日被删行。

**建议**：在生成区间后聚合、去重 droppedRows，再传入每个成员检查及累计逻辑。

---

### N-02 · P0 · 日期或 symbol 无法可靠提取时，保守降级不完整

**位置**：`src/io/csv.ts:41,436–455,514–518,551–562`；`src/core/session-audit.ts:445–460`；`src/core/distribution-audit.ts:706–727`

**触发条件**

`rawDate` 只检查日期字符串形状，正式日期解析还检查实际日历。另一个差异是 droppedRows 提取 symbol 时始终允许回退至 defaultSymbol，正式解析在已经映射 symbol 列时要求该单元格有值。

**本地行为测试 A**

同一 symbol 具有一组可完全匹配日线的 regular bars，另有一条 `session_date=2026-02-30` 的记录。

该记录正式解析失败，但 droppedRows 可以保留 `2026-02-30`，创建单独的无效日期组。其他有效日期不会收到无法归属的缺失标记。

**本地行为测试 B**

设置 defaultSymbol 为 AAA，显式映射 symbol 列。输入 BBB 的完整 session，以及一条 symbol 为空的记录。

正式解析报告 MISSING_SYMBOL，droppedRows 却可能将该行归给 AAA。BBB 组仍可能获得 CONSISTENT。

**期望行为**：依据 §6.4、§6.5、计划 §0，不能可靠识别日期或证券时，应执行与无法归属行一致的保守处理。只有确实使用默认证券映射时才能直接归入 defaultSymbol。

---

### N-03 · P1 · 全部现金行被删的合成组可能生成空证据引用

**位置**：`src/core/distribution-audit.ts:329,433–445,527–535,649,716–718`；`src/core/evidence.ts:60–74,262–280`；`src/core/types.ts:340–343`

**触发条件**

某日期所有现金记录均因缺失金额或格式错误被删除。

创建的合成组具有 `actions: []`，因此 `actionRefs=[]`。`DIST.ACTION_RECORD` 使用该空数组，组装 finding 时传给 `ensureEvidence` 的 fallback 同样为空。

**本地行为测试**

输入两日有效价格和一条缺失 cash_amount 的现金分配。检查生成的 DISTRIBUTION finding 及 `validateAuditReportShape(report)`。

静态推导应得到 INDETERMINATE，并存在引用被删行的反证，但同时至少一项 `rowRefs` 仍为空。

**期望行为**：依据 §7.4，报告中的证据引用满足冻结结构。合成组应以 droppedActionRefs 作为来源，并明确说明原始记录被删除。

该问题中 finding 尚存在其他可用来源，因此按报告结构验收缺陷计 P1。

---

### N-04 · P0 · 未声明 priceBasis 的分配偏差仍可被确认

**位置**：`src/core/distribution-audit.ts:279–312,627–629`

**触发条件**

Adj Close 和 Dividends 语义明确，priceBasis 为 UNKNOWN，TOTAL 不匹配。

代码只在 TOTAL 匹配时检查 priceBasis。DOUBLE_COUNT、ORDINARY_ONLY 及普通不匹配分支仍直接返回 CONFIRMED_INCONSISTENCY。

**本地行为测试**

- P_prev = 100。
- 普通现金分配为 2。
- `m_observed = 0.95`。
- `adjCloseSemantics=TOTAL_RETURN_ADJUSTED`。
- `dividendsFieldSemantics=ORDINARY_ONLY`。
- `priceBasis=UNKNOWN`。

理论 TOTAL 为 0.98。代码将进入最终确认分支。

**期望行为**：依据 §6.3、§6.5 和 §11，D 与 P_prev 是否具有共同价格口径尚未确认时，保留条件性偏差证据，不产生确定性确认。

**与 R-09 的关系**：原裁定明确要求的 CONSISTENT 降级已落地。本条针对另一方向的错误确认，单独计为新发现。

---

### N-05 · P0 · 消歧后的文件身份仍可能与第三个原始文件名重合

**位置**：`src/worker/audit.worker.ts:116–127,135–147,163–169`；`src/core/evidence.ts:353–361`

**触发条件**

三个不同角色的输入文件名中，一组原始名称重复，第三个原始名称恰好等于已生成的角色前缀名称。

**本地行为测试**

使用三个不同内容的合成 `WorkerFilePayload`。

| 角色 | 原始文件名 | 当前身份 |
|---|---|---|
| prices | `data.csv` | `prices:data.csv` |
| actions | `data.csv` | `actions:data.csv` |
| intraday | `prices:data.csv` | `prices:data.csv` |

检查 manifest 中 fileName 唯一性及每个 RowRef 对应的 SHA-256 数量。

当前生成规则只统计原始名称冲突，最终第一项与第三项仍具有相同身份。

**期望行为**：依据 §7.4，每个引用恰好解析到一个 manifest 条目。应在全部身份生成后验证最终唯一性，或使用独立于展示名称的稳定来源身份。

**范围说明**：这一边界可以在 Worker 接口层直接验证，文件名在特定操作系统的可选性可能不同。

---

### N-06 · P0 · 非数值整数输入被分类为确定性公式违反

**位置**：`src/io/csv.ts:539–548`；`src/core/validate.ts:63–65,120–124`；`src/core/evidence.ts:408–446`

**触发条件**

volume、split_num、split_den 的文本无法解析成整数。

CSV 层将整数格式错误和超长字段分别编码为 INVALID_VOLUME 或 INVALID_SPLIT_RATIO。这两个 code 均位于确定性确认集合。

**本地行为测试**

分别输入以下原始值，其他字段保持有效。

| 字段 | 合成值 | 当前推导结果 |
|---|---|---|
| volume | `N/A` | CONFIRMED_INCONSISTENCY |
| split_num | `unknown` | CONFIRMED_INCONSISTENCY |
| split_den | 65 位十进制整数 | CONFIRMED_INCONSISTENCY |

这些输入没有形成可以验证正负、方向或比例关系的有效数值。

**期望行为**：依据 §6.1、§6.5、§11，格式错误和长度超限应属于输入不足。已成功解析的负量、非正比例及方向错误才属于可以确认的矛盾。

**建议**：将整数解析失败归入独立解析 code 或 INVALID_NUMBER，保留验证层的确定性 code。

---

### N-07 · P1 · 缺失金额被隐式当作零，理论累计链仍可能继续

**位置**：`src/core/distribution-audit.ts:127–132,170–181,373–374,421–425,765–790`

**触发条件**

区间内包含被删现金行或缺失金额，但存在可用的前一日收盘价。

`amountOf` 对缺失金额使用零，空合成组求和也得到零。`computable=false` 会约束结论，但构造理论解释和累计链没有使用相同完整性条件。

**本地行为测试**

连续三个独立区间，P_prev 均为 100，现金分配金额依次为 2、缺失、3。

理论 TOTAL 链可能形成：

| 区间 | 当前推导累计 |
|---|---:|
| 1 | 0.98 |
| 2 | 0.98 |
| 3 | 0.9506 |

第二个区间的未知分配实际被计算为乘数 1。

**期望行为**：依据 §6.3、§6.5 及 R-16 裁定，无法计算的理论乘数应为 undefined，后续理论累计保持 undefined。观察链如仍有独立可计算数据，可分别保留。

---

### N-08 · P2 · 拆股替代候选的判定比裁定多一道容差条件

**位置**：`src/core/split-audit.ts:156–177`；`src/core/types.ts:104,119–132`

**触发条件**

实际记录比例接近冻结候选，但观察值已经超出记录比例容差，同时仍在冻结候选容差内。

当前判断同时要求：

1. 观察值不支持期望比例。
2. 观察值支持替代候选。
3. 替代候选本身也不支持期望比例。

第三项超出了协调员原文直接描述的两个判断。

**本地行为测试**

使用默认价格容差 8%，记录比例 `21:10`，观察价格比值 `1.9`，冻结候选 `2:1`。

- 观察值相对 2.1 的偏差约 9.52%。
- 观察值相对 2.0 的偏差为 5%。
- 2.0 相对 2.1 的偏差约 4.76%。

当前逻辑排除 2.0 候选，保持 SUSPECTED。

**期望行为**：依据 §6.1、§6.2 及 R-07 裁定，应明确“另一具体候选”是否要求与记录比例的容差区间分离。现实现更保守，尚未发现该差异产生错误确认，因此计 P2。

---

### N-09 · P1 · Oracle 尚未完整复现 TS 的区间、锚点和断链定义

**位置**：`oracle/reference_math.py:49–68,75–89,104–134,151–183,186–198,218–248,267–288,341–344,403`；对应 TS 证据见 §3.3。

**本地行为测试**

1. 无记录价格序列 `100 → 50 → 25`，比较合并假设的窗口比值。
2. 首个分配日期早于所有价格，第二个分配日期具有有效观察区间。
3. 首区间缺少 AdjClose，但具备前收盘价和现金金额。
4. INCLUDES 模式下 cash=4.2、capitalGain=3。
5. 同一证券、同一 exDate 的两笔拆股记录。

上述输入覆盖锚点合并、首区间缺失、独立理论链、字段语义及重复 exDate。

**期望行为**：依据 §6.1–§6.4、§11，oracle 应独立计算具有相同数学定义的可对照字段。具体差异见 §3.3。

---

### N-10 · P1 · Demo 与手动导入没有共享最新选择代次

**位置**：`src/ui/App.tsx:109–127`；`src/ui/ImportWizard.tsx:102–115,139–142`

**触发条件**

`loadDemo` 与手动导入并行，二者操作相同角色。

手动导入维护 `loadSeqRef`，Demo 路径直接合并 prices 和 actions，未参与该序号。二者还共用布尔式角色加载状态。

**本地行为测试**

使用可控制完成顺序的本地合成 File 读取。

1. 启动 Demo 加载，暂缓其读取完成。
2. 选择自定义 prices，先完成自定义读取。
3. 再完成 Demo 读取。
4. 核对界面文件名及最终 manifest。

当前路径允许较早启动的 Demo 覆盖后选文件。反向顺序还可能提前清除仍在读取的角色标记。

**期望行为**：依据 §7.4、§11，所有改变同一角色文件的入口共享代次管理，最后一次选择胜出，运行前所有当前读取均已结束。

---

### N-11 · P2 · 畸形尾随引号可能丢失具体物理行错误归属

**位置**：`src/io/csv.ts:81–110,190–218,377–386,411–420`

**触发条件**

扫描器将字段中的第一个非转义闭引号视为引用结束，记录解析器在发现闭引号之后存在非分隔符字符时则继续寻找闭引号。

两套状态机可能产生不同记录数量，提前进入 PARSE_STRUCTURE_MISMATCH。

**本地行为测试**

使用合成 actions CSV，第一条数据的引号字段闭合后紧跟普通字符，下一物理行是完整有效记录。

```csv
symbol,ex_date,action_type,cash_amount
"AAA"x,2026-03-01,cash_dividend,2
BBB,2026-03-02,cash_dividend,3
```

检查结果是否保留第 2 行的 INVALID_CSV 及第 3 行的有效记录。

静态推导存在整文件结构错误提前返回的路径，具体引用行可能退化为文件级第 1 行。

**期望行为**：依据 §7.4、计划 §0，在可以明确定位畸形记录时，至少应保留其真实起始物理行及具体错误。对于无法可靠恢复的文件，可以拒绝整体解析并报告明确位置。

---

### N-12 · P3 · Findings 显示数量与已渲染数量不一致

**位置**：`src/ui/Findings.tsx:48–60,97–102,122–132`

**触发条件**

筛选结果大于 250，尚未展开 Show all。

计数显示采用 `visible.length`，实际 DOM 列表使用 `visible.slice(0,250)`。

**本地行为测试**

传入 251 条 finding，保持默认筛选及未展开状态。

界面显示 `251 of 251 shown`，实际只存在 250 个 finding 按钮。

**期望行为**：依据 §7.4 对报告可检查性的要求，区分匹配条数与实际显示条数，例如 `Showing 250 of 251 matching findings`。该问题不改变审计结论。

---

## 3. 新代码面专项审查

### 3.1 CSV 解析器

#### RFC 4180 语义与行为用例

下表以原始 CSV 字段或记录片段描述本地测试。物理换行用转义表示。

| 场景 | 合成本地输入 | 静态核对结果 |
|---|---|---|
| 引号内逗号 | `"AAA,BBB"` | 已查无发现。完整保留一个字段。 |
| 双引号转义 | `"A""B"` | 已查无发现。解析为 `A"B`。 |
| 空引用字段 | `""` | 已查无发现。保持空字段。 |
| CRLF | `a,b\r\nc,d` | 已查无发现。记录边界规范化，物理行增加一次。 |
| 混合行尾 | `a,b\r\nc,d\ne,f\rg,h` | 已查无发现。宽松接受 CRLF、LF、CR。 |
| BOM | `\uFEFFsymbol,...` | 已查无发现。文件起始 BOM 被移除。 |
| 引号内换行 | `"A\r\nB",2\r\nC,3` | 已查无发现。引号内 CRLF 保留，下条记录起始物理行为 3。 |
| 尾随空行 | `a,b\n\n` | 已查无发现。扫描留存物理行，业务解析跳过空白记录。 |
| 尾随分隔符 | `a,b,` | 已查无发现。保留第三个空字段。 |
| 超长十进制 | 65 字符数字 | 已查无发现。受 C-03 数值长度约束。 |
| 未闭合引号 | 最后一条记录 `"AAA,2` | 已查无发现。记录解析产生 unterminated 错误，并有起始记录索引。 |
| 畸形尾随引号 | `"AAA"x,2` 后接有效行 | 有发现，见 N-11。 |
| 未引用字段内裸引号 | `AA"A,2` | 与严格 RFC 4180 有差异，按 C-02 裁定保留字面引号。 |

**代码依据**：CSV:60–115、123–130、182–250、353–386、459–481、520–548。

**与严格 RFC 4180 的差异**

- 接受单独 LF、CR 行尾。
- 接受未引用字段内部的字面双引号。
- 业务层对字段执行 trim，并忽略所有单元格均为空白的记录。
- 文件起始 BOM 作为编码兼容处理移除。

以上属于明确的兼容性行为或上层业务规则，不应对外宣称完全严格的 RFC 4180 校验。

超长普通文本字段未发现损坏其字段内容或物理行归属的直接证据。解析器仍主要依靠文件总字节上限约束普通文本字段。本轮没有实测内存或吞吐量，也没有执行旧版 PapaParse 的差分测试，无法证明全部历史行为等价。

### 3.2 Findings 分页及选择

**位置**：`src/ui/Findings.tsx:20–60,97–132`

| 检查项 | 结论 |
|---|---|
| 初始渲染 | 已查无发现。最多渲染 250 条。 |
| 筛选重置 | 已查无发现。四种筛选及 findings 变化触发 `setExpanded(false)`。 |
| 第 251 条选中 | 已查无发现。索引 `>=250` 触发自动展开。 |
| 已展开后改变筛选 | 已查无发现。先复位，若选中项仍位于首屏之外，后续 effect 可重新展开。 |
| 筛选排除已选项 | 不强制修改筛选条件，自动展开不会使已被筛除的 finding 重新出现。 |
| Show all 可达性 | 已查无发现。使用真实 button，结果超过 250 时提供展开入口。 |
| 显示计数 | N-12。 |
| Show all 性能 | 未实测。展开后全量渲染，复杂度随匹配 finding 数量增长。 |

这里实际采用“首批 250 条 + 全部展开”，没有独立的第二页、上一页或下一页。展开使页外选择项进入 DOM，但代码中未见自动滚动到选中行的处理，因此本轮仅确认其可渲染性。

### 3.3 Oracle 独立重算与 TS 数学定义

| 数学定义 | TS | Oracle | 裁定 |
|---|---|---|---|
| 拆股因子 `r`、`1/r` | SPL:22–37 | ORA:112–123 | 对齐 |
| 分 symbol 累计拆股 | SPL:27–37，调用方分组 | ORA:99–123、140–148 | `cumulativeBySymbol` 对齐，兼容顶层字段仍跨 symbol 连乘 |
| 相邻不同 exDate 截断窗口 | SPL:67–80、329–344 | ORA:57–68、104–134 | 一般情况对齐 |
| 同日多拆股窗口 | TS 对日期去重 | Oracle 逐记录追加日期 | 不对齐，Oracle 可能产生空窗口 |
| 空窗口及零成交量 | TS 使用 undefined 和降级 | ORA:49–55、75–89 直接取中位数和除法 | 不对齐 |
| 冻结候选的中位数评分 | SPL:364 起、552–565 | ORA:167–174 | 单一正常跳变基本对齐 |
| 跳变锚点选择 | SPL:439–459、693–745 | ORA:151–167 | 不对齐，Oracle 仅保留全局最大单日跳变 |
| 相邻锚点合并 | SPL:542–577、739–742 | ORA:151–183 | 不对齐 |
| 同时存在记录及无记录跳变 | SPL:693–745 | ORA:403 | 不对齐，只要存在拆股记录就关闭整个 jump 结果 |
| 分配区间聚类 | DIST:729–744 | ORA:217–228 | 对有效唯一价格日期对齐 |
| 同区间事件乘数连乘 | DIST:176–181 | ORA:272–280 | 对齐 |
| 拆股因子剥离 | DIST:400–417 | ORA:254–261 | 对齐 |
| INCLUDES 派生普通金额 | DIST:348–367 | ORA:186–198、267–279 | 不对齐，Oracle 固定以现金字段作为普通金额 |
| 缺少 prevRow/exRow | DIST:735–744、765–790 | ORA:220–223 | 不对齐，Oracle 直接跳过区间 |
| 缺少 AdjClose | TS 观察链与理论链分别计算 | ORA:245–248 | 不对齐，Oracle 将全部链置空 |
| 已断链不重启 | DIST:772–783 | ORA:282–288 | 对已建立的 null/undefined 状态基本对齐 |
| 时间戳精度 | SES:82–104，纳秒尺度 | ORA:341–344，Python datetime 微秒尺度 | 微秒以上精度不对齐 |

**关键结论**：R-18 已有显著改善，但独立 oracle 仍不足以覆盖本次实际发现的组合边界。

尤其应增加以下最小对照：

- `100 → 50 → 25` 的组合跳变。
- 首个分配无前收盘价，随后出现完整区间。
- AdjClose 缺失而理论金额完整。
- `INCLUDES_CAPITAL_GAINS` 下普通金额与 TOTAL 的差异。
- 相同毫秒、相同微秒、不同纳秒的两条 bar。

### 3.4 droppedRows、文件身份及联合区间

#### droppedRows

| 场景 | 结果 |
|---|---|
| 解析阶段丢弃正常可定位行 | 已查无发现，CSV:446–480。 |
| 验证阶段丢弃正常可定位行 | 已查无发现，WRK:48–68、179–190。 |
| symbol 和日期均可提取 | 正常按键归组。 |
| symbol 真正为 undefined | SES:450–460、DIST:720–727 存在保守传播。 |
| 日期真正为 undefined | 已知 symbol 时覆盖该证券已有组。 |
| 字符串符合日期形状但日历无效 | N-02。 |
| 映射的 symbol 为空且配置 defaultSymbol | N-02。 |
| 全部现金行删除 | 会建立合成组，证据引用存在 N-03。 |
| 同观察区间其他日期删除 | N-01。 |
| 缺失金额后的累计 | N-07。 |

另需注意，`DIST:706–707` 只接纳 actionType 未提供或属于已知现金类型的被删行。无法识别的非空 action_type 会进入验证错误，但不直接进入现金分配的保守传播。建议在后续验收明确这种记录是否属于潜在现金事件，避免依靠猜测补充业务语义。

#### 文件身份

一般的 `prices.csv` 与同名 `actions.csv` 已正确使用角色前缀。无冲突名称保持原名，Overview 展示 manifest 身份，lookupIssueRow 按来源文件和物理行定位。

同角色多文件在当前 UI 中没有独立槽位。Worker 接口的 `findFile` 使用 `.find`，重复角色时只选择第一份，这一行为不能等同于支持同角色多文件。

最终名称的全局唯一性存在 N-05。

#### 联合区间及累计链

完整输入的算术路径已查无发现。例如：

| 区间 | 分配金额 | 前收盘价 | 理论 TOTAL | 累计 TOTAL |
|---|---|---:|---:|---:|
| A | 2、3，两个 exDate | 100 | `0.98×0.97=0.9506` | 0.9506 |
| B | 1 | 100 | 0.99 | 0.941094 |
| C | 4 | 100 | 0.96 | 0.90345024 |

DIST:470–484 为联合区间生成逐日期金额及乘数证据。DIST:771–790 每个区间选择一个代表更新累计，并将累计结果复制给区间内各检查，完整输入下没有重复连乘。

不完整输入存在 N-01、N-07。

### 3.5 AA-01–AA-08 回归与确定性

#### Fixture 精确断言

逐项核对 `tests/unit/audit.test.ts:75–126` 与八份 `fixture.json` 的 expectedStatus。

| Fixture | 精确期望多重集 | expectedStatus | 核对 |
|---|---|---|---|
| AA-01 | `SPLIT:CONSISTENT` ×1 | CONSISTENT | 一致 |
| AA-02 | `SPLIT:CONSISTENT` ×1 | CONSISTENT | 一致 |
| AA-03 | `SPLIT:SUSPECTED_ANOMALY` ×1 | SUSPECTED_ANOMALY | 一致 |
| AA-04 | `DISTRIBUTION:CONSISTENT` ×1 | CONSISTENT | 一致 |
| AA-05 | `DISTRIBUTION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
| AA-06 | `DISTRIBUTION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
| AA-07 | `SESSION:SUSPECTED_ANOMALY` ×1 | SUSPECTED_ANOMALY | 一致 |
| AA-08 | `SESSION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |

**已查无发现。** 精确数组比较会排除额外 finding、重复 finding 和类别错误。独立确认数量断言进一步覆盖错误 CONFIRMED。

这是测试断言与 fixture 期望的静态一致性结论。本轮没有重新生成八份审计结果。

#### 字节确定性

**已查无发现，前提是输入、配置与 createdAt 完全相同。**

- `src/core/audit.ts:55–73` 固定类别、symbol、事件日期、首行引用、code 和 hypothesis 排序。
- `src/core/audit.ts:117–120,150–158` 对 manifest 排序，并在 finding 排序后分配 ID。
- `src/io/export.ts:47–114` 显式构造序列化键及可选字段，最后使用固定缩进 JSON.stringify。
- `tests/unit/audit.test.ts:198–214` 覆盖相同 createdAt 的字节一致性及仅改变 createdAt 的差异。
- `tests/unit/export-render.test.ts:225` 覆盖同一报告的重复渲染。

Worker 在 `src/worker/audit.worker.ts:193–194` 使用当前时间，因此两个独立实际运行的 JSON 不保证包含完全相同的时间戳。核心函数的确定性契约仍然成立。

#### R-25 性能门禁的剩余证明范围

协调员指定的检查已经补齐，但要区分两个数量：

- CSV:390–396 的 `dataRowCount` 是非空原始数据记录数量。
- WRK:163–169 将该数量写入 manifest。
- WRK:175–178 交给审计的则是验证通过后的行集合。

因此精确 manifest 行数能证明输入规模；单独依靠它仍无法证明 250,000 行全部进入聚合。建议下一轮增加有效记录数或合成数据的精确日成交量断言。

本轮没有进行性能计时。FIX_REPORT 所记载的 6873ms 是上一轮最低一次测量值。

### 3.6 时间戳纳秒与 UTC 偏移

**位置**：CSV:42、582–593；SES:65、82–104。

| 合成输入 | 预期 | 静态核对 |
|---|---|---|
| `2026-03-09T09:30:00.000000001-04:00` 与 `2026-03-09T13:30:00.000000001Z` | 同一时刻，按来源行稳定排序 | 已查无发现 |
| `2026-03-09T09:30:00-05:00` 与 `2026-03-09T14:30:00Z` | 同一时刻 | 已查无发现 |
| `2026-03-09T19:15:00+05:45` 与 `2026-03-09T13:30:00Z` | 同一时刻 | 已查无发现 |
| `.000000001Z` 与 `.000000002Z` | 前者更早 | 已查无发现，剩余六位字符串保留纳秒差异 |
| `.1Z` 与 `.100000000Z` | 同一时刻 | 已查无发现 |
| `2026-03-09T13:30:00` | 缺少 offset，拒绝 | 已查无发现，TIMESTAMP_MISSING_OFFSET |
| `2026-03-09T23:59:60Z` | 不可解析时拒绝 | 依赖 Date.parse，通常进入 INVALID_TIMESTAMP |
| 超过九位小数 | 纳秒之后的精度不参与比较 | 精度边界，当前正则允许更长小数 |

偏移处理使用整个 timestamp 计算实际毫秒，再比较同一毫秒内剩余的小数位。分钟级偏移和负偏移不会改变小数秒的相对顺序。

TS 与 Python oracle 在第七至第九位小数上存在精度差异，已计入 N-09。不同浏览器的 Date.parse 实际兼容性本轮未运行验证。

## 4. R-14 全量 issue code 核对

检索范围为 CSV 解析和验证中的实际 issue 产生点，以及 EVD:408–446 的映射集合。

共核对 **30 个 ValidationIssue code**，其中 7 个确定性错误、21 个输入不足错误、2 个警告。另有两个 droppedRows 内部后备标记，单独列出。

### 4.1 CONFIRMED_INCONSISTENCY

| Code | 产生位置 | 核对结论 |
|---|---|---|
| INVALID_OHLC | VAL:35 | 正确 |
| DUPLICATE_SYMBOL_DATE | VAL:77 | 正确 |
| NON_POSITIVE_PRICE | VAL:29、67 | 正确 |
| INVALID_VOLUME | CSV:545；VAL:64、170 | **混合语义，见 N-06** |
| INVALID_CASH_AMOUNT | VAL:136 | 正确 |
| INVALID_SPLIT_RATIO | CSV:545；VAL:123 | **混合语义，见 N-06** |
| CURRENCY_CONFLICT | VAL:83 | 正确 |

### 4.2 INDETERMINATE

| Code | 产生位置 | 核对结论 |
|---|---|---|
| AMBIGUOUS_STRUCTURE | CSV:305、339、344 | 正确 |
| EMPTY_FILE | CSV:373、381 | 正确 |
| FILE_TOO_LARGE | CSV:279 | 正确 |
| INVALID_CSV | CSV:415、466 | 正确 |
| INVALID_DATE | CSV:562 | 正确 |
| INVALID_NUMBER | CSV:536 | 正确 |
| INVALID_SESSION_LABEL | CSV:576 | 正确 |
| INVALID_TIMESTAMP | CSV:589 | 正确 |
| INVALID_UTF8 | CSV:665 | 正确 |
| MISSING_ACTION_FIELD | VAL:115、118、134 | 正确 |
| MISSING_REQUIRED_COLUMN | CSV:319、328、330 | 正确 |
| MISSING_SYMBOL | CSV:321、332、517 | 正确 |
| MISSING_VALUE | CSV:510 | 正确 |
| MULTI_LAYER_HEADER | CSV:400 | 正确 |
| PARSE_STRUCTURE_MISMATCH | CSV:385 | 正确 |
| RAGGED_ROW | CSV:471 | 正确 |
| SESSION_LABEL_MISSING | CSV:569 | 正确 |
| TIMESTAMP_MISSING_OFFSET | CSV:587 | 正确 |
| TOO_MANY_ROWS | CSV:404；VAL:43、105、161 | 正确 |
| TOO_MANY_SYMBOLS | VAL:48 | 正确 |
| UNKNOWN_ACTION_TYPE | CSV:576 | 正确 |

### 4.3 WARNING → SUSPECTED_ANOMALY

| Code | 产生位置 | 核对结论 |
|---|---|---|
| UNKNOWN_COLUMN | CSV:427 | 正确，警告路径 |
| UNEXPECTED_FIELD | VAL:128、141、147 | 正确，警告路径 |

### 4.4 内部后备标记

| Code | 位置 | 性质 |
|---|---|---|
| PARSE_DROPPED | CSV:480 | droppedRows 后备原因 |
| VALIDATION_DROPPED | WRK:63 | droppedRows 后备原因 |

这两个标记没有直接作为新增 ValidationIssue 发出，因此不属于遗漏的 ERROR 枚举。

`validationStatusForIssue` 只对确定性集合进行正向检查，其余 ERROR 默认 INDETERMINATE。显式输入不足集合主要用于文档化和覆盖检查。

**最终裁定**：未发现实际发出的 ERROR code 漏列。发现两个 code 的解析端与验证端语义冲突，直接影响错误确认数量，R-14 不能判完全修复。

## 5. 总评与发布门禁

### 5.1 按指定规则计数

Round 1 的 PARTIALLY_FIXED 按原严重度计入，新发现按本轮严重度计入。

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| Round 1 未完全修复 | 2 | 4 | 0 | 0 |
| 本轮新发现 | 5 | 4 | 2 | 1 |
| **合计** | **7** | **8** | **2** | **1** |

具体对应如下。

- 旧 P0：R-04、R-05。
- 旧 P1：R-11、R-14、R-18、R-21。
- 新 P0：N-01、N-02、N-04、N-05、N-06。
- 新 P1：N-03、N-07、N-09、N-10。
- 新 P2：N-08、N-11。
- 新 P3：N-12。

以上为用户指定的逐 ID 门禁计数。旧项和新项之间存在共同根因，例如 R-11 与 N-05、R-14 与 N-06、R-18 与 N-09，不能将合计数理解为完全独立的根因数量。

### 5.2 修复优先级建议

| 顺序 | 工作 | 关联发现 |
|---|---|---|
| 1 | 统一无法归属行的识别及区间级传播 | R-04、R-05、N-01、N-02 |
| 2 | 将价格口径约束扩展至分配确认分支，区分解析失败和公式违反 | R-14、N-04、N-06 |
| 3 | 保证最终文件身份唯一及合成组证据完整 | R-11、N-03、N-05 |
| 4 | 让缺失理论金额真正中断累计链 | N-07 |
| 5 | 补齐 oracle 独立重算、边界对照和 Demo 竞态 | R-18、R-21、N-09、N-10 |
| 6 | 完善候选边界、CSV 错误归属和显示计数 | N-08、N-11、N-12 |

### 5.3 冻结裁定

**NO-GO。**

当前尚未满足 `00_control/BUILD_LOG.md` 中的 P0/P1 清零要求。最重要的阻断因素是输入不完整时仍可能输出 CONSISTENT 或 CONFIRMED_INCONSISTENCY，以及文件身份无法保证全局唯一。

上一轮 224 个单测、16 个 E2E 通过的记录与本轮结论并不矛盾。已有测试大部分覆盖单一缺陷复现，本轮主要发现集中在多项修复同时作用的组合场景。

## 6. 实际读取文件声明

以下列出本轮实际读取或检索过内容的文件。部分文件按相关函数、行区间、断言和关键词定向读取，未将其表述为逐字全文审阅。

### 6.1 控制与审查材料

- `05_code_review/REVIEW_REPORT.md`
- `05_code_review/FIX_REPORT.md`
- `00_control/BUILD_LOG.md`，T013 协调员裁定及修复合并末节

### 6.2 产品源码及配置

- `src/core/audit.ts`
- `src/core/decimal.ts`
- `src/core/distribution-audit.ts`
- `src/core/evidence.ts`
- `src/core/session-audit.ts`
- `src/core/split-audit.ts`
- `src/core/types.ts`
- `src/core/validate.ts`
- `src/io/csv.ts`
- `src/io/export.ts`
- `src/worker/audit.worker.ts`
- `src/ui/App.tsx`
- `src/ui/ImportWizard.tsx`
- `src/ui/Findings.tsx`
- `src/ui/Overview.tsx`
- `src/ui/Timeline.tsx`
- `vite.config.ts`

### 6.3 Oracle 与验收脚本

- `oracle/reference_math.py`
- `scripts/gen-perf-data.mjs`
- `scripts/verify-privacy.mjs`

### 6.4 Round 1 回归用例

- `tests/unit/repro-csv-quote-scan.test.ts`
- `tests/unit/repro-decimal-exponent.test.ts`
- `tests/unit/repro-distribution-weekend.test.ts`
- `tests/unit/repro-export-guard.test.ts`
- `tests/unit/repro-export-matrix.test.ts`
- `tests/unit/repro-hypothesis-duplicates.test.ts`
- `tests/unit/repro-r01-r13-r15-splits.test.ts`
- `tests/unit/repro-r02-r03-r05-r06-distributions.test.ts`
- `tests/unit/repro-r04-r08-r10-r17-sessions.test.ts`
- `tests/unit/repro-r11-r12-r14-traceability.test.ts`
- `tests/unit/repro-r22-r23-r24-input.test.ts`
- `tests/unit/repro-split-rally.test.ts`

### 6.5 其他测试及 fixture

- `tests/unit/audit.test.ts`
- `tests/unit/csv-parse.test.ts`
- `tests/unit/distribution-audit.test.ts`
- `tests/unit/export-render.test.ts`
- `tests/unit/fixture-helpers.ts`
- `tests/unit/oracle-parity.test.ts`
- `tests/unit/session-audit.test.ts`
- `tests/unit/split-audit.test.ts`
- `tests/unit/split-hypothesis.test.ts`
- `tests/unit/worker.test.ts`
- `tests/e2e/audit-flow.spec.ts`
- `tests/privacy/network.spec.ts`
- `tests/privacy/perf.spec.ts`
- `tests/privacy/storage.spec.ts`
- `tests/fixtures/AA-01/fixture.json` 至 `tests/fixtures/AA-08/fixture.json` 的 expectedStatus 字段

### 6.6 审查限制

- 本轮基于源码静态推导，未执行单测、E2E、oracle、生产构建或性能测试。
- 未逐一重新审阅八份 fixture 的全部原始数据和手写 derivation。
- 未对旧版 PapaParse 实施运行时差分验证。
- 未实际验证浏览器异步调度、浏览器间 Date.parse 差异及 Show all 的渲染耗时。
- 未对第三方依赖开展逐行审查。
- 未开展新的安全漏洞挖掘。
- 全程未对仓库执行写入、删除、提交或外部请求。

**最终结论：24 项 FIXED，6 项 PARTIALLY_FIXED，新增 12 项发现。发布冻结条件尚未满足。**
tokens used
77,275
# ActionAudit 发布前独立复审报告 · Round 2

**审查对象**：`de5d22d`  
**审查方式**：本地只读静态审查  
**发布建议**：**暂不进入 T014 发布冻结。**

本轮发现，上一轮主要修复方向已经落实，但仍存在能够产生错误审计结论的组合输入，以及若干独立验收缺口。

本次没有修改、创建或删除文件，没有访问外部系统，没有执行可能产生缓存、日志或构建产物的测试。以下复现均为合成本地行为测试设计，代码推导结果与实际运行结果严格区分。安全相关部分仅核对既有修复及验收覆盖，未开展新的安全漏洞挖掘。

## 1. Round 1 逐条裁定

### 1.1 汇总

| 裁定 | 数量 |
|---|---:|
| FIXED | 24 |
| PARTIALLY_FIXED | 6 |
| NOT_FIXED | 0 |
| 合计 | 30 |

以下测试文件均相对于 `tests/unit/`，另外标注路径的 E2E、privacy 测试除外。测试覆盖表示存在相应回归用例，本轮没有重新执行。

为便于阅读，源码证据采用以下缩写。

| 缩写 | 文件 |
|---|---|
| SPL | `src/core/split-audit.ts` |
| DIST | `src/core/distribution-audit.ts` |
| SES | `src/core/session-audit.ts` |
| EVD | `src/core/evidence.ts` |
| VAL | `src/core/validate.ts` |
| CSV | `src/io/csv.ts` |
| EXP | `src/io/export.ts` |
| WRK | `src/worker/audit.worker.ts` |
| ORA | `oracle/reference_math.py` |
| APP | `src/ui/App.tsx` |
| IMP | `src/ui/ImportWizard.tsx` |

### 1.2 R-01–R-10

| ID | 裁定 | 证据 | 回归测试文件及用例名 |
|---|---|---|---|
| R-01 | FIXED | SPL:67–80、317–346、468–499、716–742。同 symbol 相邻 exDate 截断事件窗，相邻锚点截断假设窗。 | `repro-r01-r13-r15-splits.test.ts:43` — `two correct consecutive 2:1 splits produce no confirmed inconsistency` |
| R-02 | FIXED | DIST:396–418。筛选 `(prevDate, exRowDate]` 内有效拆股，计算 `mObserved × splitFactorProduct`。 | `repro-r02-r03-r05-r06-distributions.test.ts:45` — `combined split+dividend factor 0.49 is not a confirmed inconsistency` |
| R-03 | FIXED | DIST:165–201、729–792。按 symbol 和前后价格行聚类，理论逐事件连乘，累计逐区间更新。被删行组合问题另见 N-01。 | `repro-r02-r03-r05-r06-distributions.test.ts:68` — `two weekend distributions of 2 are not both consistent on one 0.98 move`；`repro-distribution-weekend.test.ts:36` — `does not confirm inconsistency when the factor reflects both weekend distributions` |
| R-04 | **PARTIALLY_FIXED** | CSV:436–455、514–518、551–562；WRK:179–184；SES:210–215、445–460。正常缺失标签可以降级，但部分无法可靠归属的行仍会被错误定向。见 N-02。 | `repro-r04-r08-r10-r17-sessions.test.ts:47` — `session is not consistent when a same-day bar has no label` |
| R-05 | **PARTIALLY_FIXED** | DIST:373–374、706–727、746–748。支持同日缺失及合成组，未将同区间其他日期的 droppedRows 一并传入；部分归属失败路径亦不完整。见 N-01、N-02、N-03。 | `repro-r02-r03-r05-r06-distributions.test.ts:87` — `distribution stays indeterminate when a same-day amount is missing` |
| R-06 | FIXED | DIST:141–156、235–244、348–367、519–525。INCLUDES 派生普通金额，负值降级，解释基于派生值。 | `repro-r02-r03-r05-r06-distributions.test.ts:116,125` — `correct total-once factor 0.958 is consistent`、`double-counted factor 0.928 is a confirmed double count`；`distribution-audit.test.ts:240` — `AA-05 literal records contradict an INCLUDES_CAPITAL_GAINS declaration (R-06)` |
| R-07 | FIXED | SPL:156–183、254–272。先要求观察值反驳期望，再检查冻结候选及 1.0，普通偏差保持 SUSPECTED。另有候选重叠边界，见 N-08。 | `repro-split-rally.test.ts:39` — `rally inside the post window is not a confirmed inconsistency`；`split-audit.test.ts:161,177` — `confirms an inconsistency when the observed ratio matches a different concrete factor (R-07)`、`only suspects an anomaly when the deviation matches no concrete factor (R-07)` |
| R-08 | FIXED | SES:236–241。任一口径 UNKNOWN 时，一致降 INDETERMINATE，确认降 SUSPECTED。 | `repro-r04-r08-r10-r17-sessions.test.ts:64` — `default UNKNOWN config keeps the session conclusion conditional` |
| R-09 | FIXED | DIST:292–305。TOTAL 匹配分支明确检查 priceBasis。原裁定要求的一致性约束已满足，反向不匹配另见 N-04。 | `repro-r02-r03-r05-r06-distributions.test.ts:137` — `unknown price basis keeps the distribution conclusion conditional` |
| R-10 | FIXED | SES:65、82–104。按实际毫秒、小数剩余六位、sourceRow 排序。 | `repro-r04-r08-r10-r17-sessions.test.ts:80` — `earlier sub-ms bar provides the open`；`oracle-parity.test.ts:119` — `orders sub-millisecond bars by instant in TS and oracle alike (R-10)` |

### 1.3 R-11–R-20

| ID | 裁定 | 证据 | 回归测试文件及用例名 |
|---|---|---|---|
| R-11 | **PARTIALLY_FIXED** | WRK:116–127、135–147、163–169；EVD:353–361；`src/ui/Overview.tsx:50–55`。一般重名已解决，但生成的身份与另一原始名称仍可能重复。见 N-05。 | `repro-r11-r12-r14-traceability.test.ts:45` — `every row ref resolves to exactly one manifest hash` |
| R-12 | FIXED | SES:287–307。日线及 unknown 标签分别进入证据。 | `repro-r11-r12-r14-traceability.test.ts:68` — `indeterminate session evidence cites the daily row and the unknown bar` |
| R-13 | FIXED | SPL:129–145、186–217。无期望比值仍保留观察值及窗口引用。 | `repro-r01-r13-r15-splits.test.ts:88` — `observed ratio evidence cites the price rows it was computed from` |
| R-14 | **PARTIALLY_FIXED** | EVD:408–446。ERROR 代码集覆盖完整，但 CSV:539–548 将不可解析整数与确定性数值违反共用 code，导致错误确认。见 N-06。 | `repro-r11-r12-r14-traceability.test.ts:92,110` — `a missing session label alone does not confirm an inconsistency`、`an oversized-file error is indeterminate, not a formula violation` |
| R-15 | FIXED | SPL:515–521；EVD:90–95、156、186；`src/ui/Timeline.tsx:157,251`。声明日期与首次观察日期分离。 | `repro-r01-r13-r15-splits.test.ts:67` — `finding eventDate keeps the declared exDate 2026-03-07` |
| R-16 | FIXED | DIST:759–790。`started` 区分首次初始化与断链，已为 undefined 的累计值不会重启。缺失金额未正确产生断链另见 N-07。 | `repro-r02-r03-r05-r06-distributions.test.ts:153` — `a broken cumulative chain stays uncomputable` |
| R-17 | FIXED | SES:266–286。regular/all 四种结果及不可判断分支分别构造文本。 | `repro-r04-r08-r10-r17-sessions.test.ts:94` — `all-aggregate evidence does not claim regular differs when both match` |
| R-18 | **PARTIALLY_FIXED** | ORA:57–68、94–148、151–183、199–323。已有独立累计及中位数计算，但锚点、缺失区间、字段语义等数学定义尚未完整对齐。见 N-09。 | `split-audit.test.ts:276` — `accumulates split factors per symbol in line with the oracle (R-18)`；`split-hypothesis.test.ts:70` — `chooses the jump candidate from the window median, in line with the oracle (R-18)`；`distribution-audit.test.ts:386` — `accumulates multipliers across ex-dates in line with the oracle` |
| R-19 | FIXED | `tests/unit/audit.test.ts:75–126`。精确多重集、expectedStatus、确认计数和连续 ID 均有断言。 | `audit.test.ts:87` — `%s produces a shape-valid report with the exact expected findings`；`worker.test.ts:138` — `1000-case perturbation sweep through the Worker (R-19, seed 20261213)` |
| R-20 | FIXED | APP:130–154、175–187、192–199。读取前分配代次，取消与重新开始使旧代次失效。 | `tests/e2e/audit-flow.spec.ts:207` — `flow 9: cancel during read, re-run with another profile — last run wins` |

### 1.4 R-21–R-26、S-01、C-01–C-03

| ID | 裁定 | 证据 | 回归测试文件及用例名 |
|---|---|---|---|
| R-21 | **PARTIALLY_FIXED** | IMP:102–115、128–137；APP:109–127、239、262。手动导入使用角色序号，但 Demo 另走异步路径，仍可能覆盖较新的选择。见 N-10。 | `tests/e2e/audit-flow.spec.ts:234` — `flow 10: import race — large then small file, manifest keeps both` |
| R-22 | FIXED | CSV:314–324；IMP:73–80、117–126。显式空字符串哨兵贯通 UI 和解析器。 | `repro-r22-r23-r24-input.test.ts:15,26` — `a field the user unmapped contributes no values`、`a required field mapped to the sentinel is a missing-column error` |
| R-23 | FIXED | CSV:123–130；IMP:50–65。预览与正式解析复用记录解析规则。 | `repro-r22-r23-r24-input.test.ts:36` — `preview keeps a quoted comma header as one column` |
| R-24 | FIXED | VAL:60–98。先校验字段，再执行唯一键及币种注册。 | `repro-r22-r23-r24-input.test.ts:48` — `the valid second row for the same symbol+date survives validation` |
| R-25 | FIXED | `tests/privacy/perf.spec.ts:67–73,99–127`；`scripts/gen-perf-data.mjs:38–52`。已落实协调员指定 manifest 精确行数及 SPLIT 存在断言。证明范围见 §3.5。 | `tests/privacy/perf.spec.ts:99,113` — `perf: 50,000 daily rows audit within 5s`、`perf: 250,000 intraday rows audit within 8s` |
| R-26 | FIXED | `scripts/verify-privacy.mjs:15–26`；`tests/privacy/storage.spec.ts:39–51`；`tests/privacy/network.spec.ts:71–95`。已补齐裁定要求的验收项。 | `tests/privacy/storage.spec.ts:17` — `privacy: audit leaves browser storage empty`；`tests/privacy/network.spec.ts:71` — `privacy: exported HTML opened via file:// makes zero network requests` |
| S-01 | FIXED | EXP:128–149、157–163、205。既有前缀防护及字段编码已接入导出路径。 | `repro-export-matrix.test.ts:23` — `guards every whitespace/control-prefixed formula lead`；`repro-export-guard.test.ts:20` — `control: known leads stay guarded` |
| C-01 | FIXED | SPL:542–577、601–610、716–745。按间距合并，组合窗口评分，并记录单日比值证据。 | `repro-hypothesis-duplicates.test.ts:31,39` — `emits one hypothesis for one two-day split-like move`、`emits one hypothesis for two consecutive halvings (100 -> 50 -> 25)` |
| C-02 | FIXED | CSV:81–98、182–228。仅字段起始引号启动引用状态。 | `repro-csv-quote-scan.test.ts:16` — `parses rows whose unquoted symbol contains a quote character` |
| C-03 | FIXED | CSV:520–548；`src/core/decimal.ts:16`。十进制长度、指数限制和科学计数输出均已实施。 | `repro-decimal-exponent.test.ts:23,35` — `rejects an extreme-exponent field at parse time and bounds serialization`、`accepts exponent 30 and rejects exponent 31 and over-long fields` |

### 1.5 协调员裁定专项核对

| 裁定 | 核对结果 |
|---|---|
| R-06 语义化合并 | 符合。按每个 exDate 派生普通金额，联合区间检查任一普通金额为负。 |
| R-07 确认标准 | 主要路径符合。候选集为 12 项加 1.0，额外存在候选与期望之间的容差排除条件。 |
| R-01 窗口隔离 | 符合。事件窗和锚点窗分别处理。 |
| C-01 假设合并 | 符合。相邻索引间距不超过 5 合并。 |
| R-02 因子剥离 | 符合。有效拆股严格使用左开右闭观察区间。 |
| R-03 区间联合 | 完整输入符合。缺失输入在区间成员之间传播不完整。 |
| R-16 累计断链 | 已形成 undefined 的链符合。缺失金额被转换为零时，断链条件未形成。 |
| R-04/R-05 droppedRows | 部分符合。正常删除路径贯通，归属失败及区间传播存在缺口。 |
| R-08/R-09 口径约束 | 明文规定的降级规则符合。分配反向确认仍有额外问题。 |
| R-14 验证分级 | 代码集枚举完整，个别 code 的产生条件混合了不同语义。 |

## 2. 新发现清单

以下每条复现均可使用内存中的合成 CSV、固定配置和本地纯函数或 Worker 请求完成，无需真实证券数据或网络。

### N-01 · P0 · 同一观察区间的被删现金行未传播至全部成员

**位置**：`src/core/distribution-audit.ts:354–374,706–748,765–790`

**触发条件**

两个不同除息日期共用前后价格行，其中一个日期有被删除的现金记录。

`clusterEvents` 使用整个区间的有效事件，而 `buildCheck` 只接收 `droppedFor(group)`。因此两个使用相同观察乘数的检查，可以得到不同的输入完整性判断。

**本地行为测试**

- 周五 Close 为 100，AdjClose 为 98。
- 周一 Close 为 100，AdjClose 为 100。
- 周六现金分配 2。
- 周日现金分配金额缺失。
- 声明全部相关口径，采用 ORDINARY_ONLY。

静态推导结果为周六检查可能返回 CONSISTENT，周日合成检查返回 INDETERMINATE。两者均使用同一个 `0.98` 观察乘数。

**期望行为**：依据 §6.3、§6.5、计划 §0，同一区间全部成员应共享缺失事实，均降 INDETERMINATE，并引用周日被删行。

**建议**：在生成区间后聚合、去重 droppedRows，再传入每个成员检查及累计逻辑。

---

### N-02 · P0 · 日期或 symbol 无法可靠提取时，保守降级不完整

**位置**：`src/io/csv.ts:41,436–455,514–518,551–562`；`src/core/session-audit.ts:445–460`；`src/core/distribution-audit.ts:706–727`

**触发条件**

`rawDate` 只检查日期字符串形状，正式日期解析还检查实际日历。另一个差异是 droppedRows 提取 symbol 时始终允许回退至 defaultSymbol，正式解析在已经映射 symbol 列时要求该单元格有值。

**本地行为测试 A**

同一 symbol 具有一组可完全匹配日线的 regular bars，另有一条 `session_date=2026-02-30` 的记录。

该记录正式解析失败，但 droppedRows 可以保留 `2026-02-30`，创建单独的无效日期组。其他有效日期不会收到无法归属的缺失标记。

**本地行为测试 B**

设置 defaultSymbol 为 AAA，显式映射 symbol 列。输入 BBB 的完整 session，以及一条 symbol 为空的记录。

正式解析报告 MISSING_SYMBOL，droppedRows 却可能将该行归给 AAA。BBB 组仍可能获得 CONSISTENT。

**期望行为**：依据 §6.4、§6.5、计划 §0，不能可靠识别日期或证券时，应执行与无法归属行一致的保守处理。只有确实使用默认证券映射时才能直接归入 defaultSymbol。

---

### N-03 · P1 · 全部现金行被删的合成组可能生成空证据引用

**位置**：`src/core/distribution-audit.ts:329,433–445,527–535,649,716–718`；`src/core/evidence.ts:60–74,262–280`；`src/core/types.ts:340–343`

**触发条件**

某日期所有现金记录均因缺失金额或格式错误被删除。

创建的合成组具有 `actions: []`，因此 `actionRefs=[]`。`DIST.ACTION_RECORD` 使用该空数组，组装 finding 时传给 `ensureEvidence` 的 fallback 同样为空。

**本地行为测试**

输入两日有效价格和一条缺失 cash_amount 的现金分配。检查生成的 DISTRIBUTION finding 及 `validateAuditReportShape(report)`。

静态推导应得到 INDETERMINATE，并存在引用被删行的反证，但同时至少一项 `rowRefs` 仍为空。

**期望行为**：依据 §7.4，报告中的证据引用满足冻结结构。合成组应以 droppedActionRefs 作为来源，并明确说明原始记录被删除。

该问题中 finding 尚存在其他可用来源，因此按报告结构验收缺陷计 P1。

---

### N-04 · P0 · 未声明 priceBasis 的分配偏差仍可被确认

**位置**：`src/core/distribution-audit.ts:279–312,627–629`

**触发条件**

Adj Close 和 Dividends 语义明确，priceBasis 为 UNKNOWN，TOTAL 不匹配。

代码只在 TOTAL 匹配时检查 priceBasis。DOUBLE_COUNT、ORDINARY_ONLY 及普通不匹配分支仍直接返回 CONFIRMED_INCONSISTENCY。

**本地行为测试**

- P_prev = 100。
- 普通现金分配为 2。
- `m_observed = 0.95`。
- `adjCloseSemantics=TOTAL_RETURN_ADJUSTED`。
- `dividendsFieldSemantics=ORDINARY_ONLY`。
- `priceBasis=UNKNOWN`。

理论 TOTAL 为 0.98。代码将进入最终确认分支。

**期望行为**：依据 §6.3、§6.5 和 §11，D 与 P_prev 是否具有共同价格口径尚未确认时，保留条件性偏差证据，不产生确定性确认。

**与 R-09 的关系**：原裁定明确要求的 CONSISTENT 降级已落地。本条针对另一方向的错误确认，单独计为新发现。

---

### N-05 · P0 · 消歧后的文件身份仍可能与第三个原始文件名重合

**位置**：`src/worker/audit.worker.ts:116–127,135–147,163–169`；`src/core/evidence.ts:353–361`

**触发条件**

三个不同角色的输入文件名中，一组原始名称重复，第三个原始名称恰好等于已生成的角色前缀名称。

**本地行为测试**

使用三个不同内容的合成 `WorkerFilePayload`。

| 角色 | 原始文件名 | 当前身份 |
|---|---|---|
| prices | `data.csv` | `prices:data.csv` |
| actions | `data.csv` | `actions:data.csv` |
| intraday | `prices:data.csv` | `prices:data.csv` |

检查 manifest 中 fileName 唯一性及每个 RowRef 对应的 SHA-256 数量。

当前生成规则只统计原始名称冲突，最终第一项与第三项仍具有相同身份。

**期望行为**：依据 §7.4，每个引用恰好解析到一个 manifest 条目。应在全部身份生成后验证最终唯一性，或使用独立于展示名称的稳定来源身份。

**范围说明**：这一边界可以在 Worker 接口层直接验证，文件名在特定操作系统的可选性可能不同。

---

### N-06 · P0 · 非数值整数输入被分类为确定性公式违反

**位置**：`src/io/csv.ts:539–548`；`src/core/validate.ts:63–65,120–124`；`src/core/evidence.ts:408–446`

**触发条件**

volume、split_num、split_den 的文本无法解析成整数。

CSV 层将整数格式错误和超长字段分别编码为 INVALID_VOLUME 或 INVALID_SPLIT_RATIO。这两个 code 均位于确定性确认集合。

**本地行为测试**

分别输入以下原始值，其他字段保持有效。

| 字段 | 合成值 | 当前推导结果 |
|---|---|---|
| volume | `N/A` | CONFIRMED_INCONSISTENCY |
| split_num | `unknown` | CONFIRMED_INCONSISTENCY |
| split_den | 65 位十进制整数 | CONFIRMED_INCONSISTENCY |

这些输入没有形成可以验证正负、方向或比例关系的有效数值。

**期望行为**：依据 §6.1、§6.5、§11，格式错误和长度超限应属于输入不足。已成功解析的负量、非正比例及方向错误才属于可以确认的矛盾。

**建议**：将整数解析失败归入独立解析 code 或 INVALID_NUMBER，保留验证层的确定性 code。

---

### N-07 · P1 · 缺失金额被隐式当作零，理论累计链仍可能继续

**位置**：`src/core/distribution-audit.ts:127–132,170–181,373–374,421–425,765–790`

**触发条件**

区间内包含被删现金行或缺失金额，但存在可用的前一日收盘价。

`amountOf` 对缺失金额使用零，空合成组求和也得到零。`computable=false` 会约束结论，但构造理论解释和累计链没有使用相同完整性条件。

**本地行为测试**

连续三个独立区间，P_prev 均为 100，现金分配金额依次为 2、缺失、3。

理论 TOTAL 链可能形成：

| 区间 | 当前推导累计 |
|---|---:|
| 1 | 0.98 |
| 2 | 0.98 |
| 3 | 0.9506 |

第二个区间的未知分配实际被计算为乘数 1。

**期望行为**：依据 §6.3、§6.5 及 R-16 裁定，无法计算的理论乘数应为 undefined，后续理论累计保持 undefined。观察链如仍有独立可计算数据，可分别保留。

---

### N-08 · P2 · 拆股替代候选的判定比裁定多一道容差条件

**位置**：`src/core/split-audit.ts:156–177`；`src/core/types.ts:104,119–132`

**触发条件**

实际记录比例接近冻结候选，但观察值已经超出记录比例容差，同时仍在冻结候选容差内。

当前判断同时要求：

1. 观察值不支持期望比例。
2. 观察值支持替代候选。
3. 替代候选本身也不支持期望比例。

第三项超出了协调员原文直接描述的两个判断。

**本地行为测试**

使用默认价格容差 8%，记录比例 `21:10`，观察价格比值 `1.9`，冻结候选 `2:1`。

- 观察值相对 2.1 的偏差约 9.52%。
- 观察值相对 2.0 的偏差为 5%。
- 2.0 相对 2.1 的偏差约 4.76%。

当前逻辑排除 2.0 候选，保持 SUSPECTED。

**期望行为**：依据 §6.1、§6.2 及 R-07 裁定，应明确“另一具体候选”是否要求与记录比例的容差区间分离。现实现更保守，尚未发现该差异产生错误确认，因此计 P2。

---

### N-09 · P1 · Oracle 尚未完整复现 TS 的区间、锚点和断链定义

**位置**：`oracle/reference_math.py:49–68,75–89,104–134,151–183,186–198,218–248,267–288,341–344,403`；对应 TS 证据见 §3.3。

**本地行为测试**

1. 无记录价格序列 `100 → 50 → 25`，比较合并假设的窗口比值。
2. 首个分配日期早于所有价格，第二个分配日期具有有效观察区间。
3. 首区间缺少 AdjClose，但具备前收盘价和现金金额。
4. INCLUDES 模式下 cash=4.2、capitalGain=3。
5. 同一证券、同一 exDate 的两笔拆股记录。

上述输入覆盖锚点合并、首区间缺失、独立理论链、字段语义及重复 exDate。

**期望行为**：依据 §6.1–§6.4、§11，oracle 应独立计算具有相同数学定义的可对照字段。具体差异见 §3.3。

---

### N-10 · P1 · Demo 与手动导入没有共享最新选择代次

**位置**：`src/ui/App.tsx:109–127`；`src/ui/ImportWizard.tsx:102–115,139–142`

**触发条件**

`loadDemo` 与手动导入并行，二者操作相同角色。

手动导入维护 `loadSeqRef`，Demo 路径直接合并 prices 和 actions，未参与该序号。二者还共用布尔式角色加载状态。

**本地行为测试**

使用可控制完成顺序的本地合成 File 读取。

1. 启动 Demo 加载，暂缓其读取完成。
2. 选择自定义 prices，先完成自定义读取。
3. 再完成 Demo 读取。
4. 核对界面文件名及最终 manifest。

当前路径允许较早启动的 Demo 覆盖后选文件。反向顺序还可能提前清除仍在读取的角色标记。

**期望行为**：依据 §7.4、§11，所有改变同一角色文件的入口共享代次管理，最后一次选择胜出，运行前所有当前读取均已结束。

---

### N-11 · P2 · 畸形尾随引号可能丢失具体物理行错误归属

**位置**：`src/io/csv.ts:81–110,190–218,377–386,411–420`

**触发条件**

扫描器将字段中的第一个非转义闭引号视为引用结束，记录解析器在发现闭引号之后存在非分隔符字符时则继续寻找闭引号。

两套状态机可能产生不同记录数量，提前进入 PARSE_STRUCTURE_MISMATCH。

**本地行为测试**

使用合成 actions CSV，第一条数据的引号字段闭合后紧跟普通字符，下一物理行是完整有效记录。

```csv
symbol,ex_date,action_type,cash_amount
"AAA"x,2026-03-01,cash_dividend,2
BBB,2026-03-02,cash_dividend,3
```

检查结果是否保留第 2 行的 INVALID_CSV 及第 3 行的有效记录。

静态推导存在整文件结构错误提前返回的路径，具体引用行可能退化为文件级第 1 行。

**期望行为**：依据 §7.4、计划 §0，在可以明确定位畸形记录时，至少应保留其真实起始物理行及具体错误。对于无法可靠恢复的文件，可以拒绝整体解析并报告明确位置。

---

### N-12 · P3 · Findings 显示数量与已渲染数量不一致

**位置**：`src/ui/Findings.tsx:48–60,97–102,122–132`

**触发条件**

筛选结果大于 250，尚未展开 Show all。

计数显示采用 `visible.length`，实际 DOM 列表使用 `visible.slice(0,250)`。

**本地行为测试**

传入 251 条 finding，保持默认筛选及未展开状态。

界面显示 `251 of 251 shown`，实际只存在 250 个 finding 按钮。

**期望行为**：依据 §7.4 对报告可检查性的要求，区分匹配条数与实际显示条数，例如 `Showing 250 of 251 matching findings`。该问题不改变审计结论。

---

## 3. 新代码面专项审查

### 3.1 CSV 解析器

#### RFC 4180 语义与行为用例

下表以原始 CSV 字段或记录片段描述本地测试。物理换行用转义表示。

| 场景 | 合成本地输入 | 静态核对结果 |
|---|---|---|
| 引号内逗号 | `"AAA,BBB"` | 已查无发现。完整保留一个字段。 |
| 双引号转义 | `"A""B"` | 已查无发现。解析为 `A"B`。 |
| 空引用字段 | `""` | 已查无发现。保持空字段。 |
| CRLF | `a,b\r\nc,d` | 已查无发现。记录边界规范化，物理行增加一次。 |
| 混合行尾 | `a,b\r\nc,d\ne,f\rg,h` | 已查无发现。宽松接受 CRLF、LF、CR。 |
| BOM | `\uFEFFsymbol,...` | 已查无发现。文件起始 BOM 被移除。 |
| 引号内换行 | `"A\r\nB",2\r\nC,3` | 已查无发现。引号内 CRLF 保留，下条记录起始物理行为 3。 |
| 尾随空行 | `a,b\n\n` | 已查无发现。扫描留存物理行，业务解析跳过空白记录。 |
| 尾随分隔符 | `a,b,` | 已查无发现。保留第三个空字段。 |
| 超长十进制 | 65 字符数字 | 已查无发现。受 C-03 数值长度约束。 |
| 未闭合引号 | 最后一条记录 `"AAA,2` | 已查无发现。记录解析产生 unterminated 错误，并有起始记录索引。 |
| 畸形尾随引号 | `"AAA"x,2` 后接有效行 | 有发现，见 N-11。 |
| 未引用字段内裸引号 | `AA"A,2` | 与严格 RFC 4180 有差异，按 C-02 裁定保留字面引号。 |

**代码依据**：CSV:60–115、123–130、182–250、353–386、459–481、520–548。

**与严格 RFC 4180 的差异**

- 接受单独 LF、CR 行尾。
- 接受未引用字段内部的字面双引号。
- 业务层对字段执行 trim，并忽略所有单元格均为空白的记录。
- 文件起始 BOM 作为编码兼容处理移除。

以上属于明确的兼容性行为或上层业务规则，不应对外宣称完全严格的 RFC 4180 校验。

超长普通文本字段未发现损坏其字段内容或物理行归属的直接证据。解析器仍主要依靠文件总字节上限约束普通文本字段。本轮没有实测内存或吞吐量，也没有执行旧版 PapaParse 的差分测试，无法证明全部历史行为等价。

### 3.2 Findings 分页及选择

**位置**：`src/ui/Findings.tsx:20–60,97–132`

| 检查项 | 结论 |
|---|---|
| 初始渲染 | 已查无发现。最多渲染 250 条。 |
| 筛选重置 | 已查无发现。四种筛选及 findings 变化触发 `setExpanded(false)`。 |
| 第 251 条选中 | 已查无发现。索引 `>=250` 触发自动展开。 |
| 已展开后改变筛选 | 已查无发现。先复位，若选中项仍位于首屏之外，后续 effect 可重新展开。 |
| 筛选排除已选项 | 不强制修改筛选条件，自动展开不会使已被筛除的 finding 重新出现。 |
| Show all 可达性 | 已查无发现。使用真实 button，结果超过 250 时提供展开入口。 |
| 显示计数 | N-12。 |
| Show all 性能 | 未实测。展开后全量渲染，复杂度随匹配 finding 数量增长。 |

这里实际采用“首批 250 条 + 全部展开”，没有独立的第二页、上一页或下一页。展开使页外选择项进入 DOM，但代码中未见自动滚动到选中行的处理，因此本轮仅确认其可渲染性。

### 3.3 Oracle 独立重算与 TS 数学定义

| 数学定义 | TS | Oracle | 裁定 |
|---|---|---|---|
| 拆股因子 `r`、`1/r` | SPL:22–37 | ORA:112–123 | 对齐 |
| 分 symbol 累计拆股 | SPL:27–37，调用方分组 | ORA:99–123、140–148 | `cumulativeBySymbol` 对齐，兼容顶层字段仍跨 symbol 连乘 |
| 相邻不同 exDate 截断窗口 | SPL:67–80、329–344 | ORA:57–68、104–134 | 一般情况对齐 |
| 同日多拆股窗口 | TS 对日期去重 | Oracle 逐记录追加日期 | 不对齐，Oracle 可能产生空窗口 |
| 空窗口及零成交量 | TS 使用 undefined 和降级 | ORA:49–55、75–89 直接取中位数和除法 | 不对齐 |
| 冻结候选的中位数评分 | SPL:364 起、552–565 | ORA:167–174 | 单一正常跳变基本对齐 |
| 跳变锚点选择 | SPL:439–459、693–745 | ORA:151–167 | 不对齐，Oracle 仅保留全局最大单日跳变 |
| 相邻锚点合并 | SPL:542–577、739–742 | ORA:151–183 | 不对齐 |
| 同时存在记录及无记录跳变 | SPL:693–745 | ORA:403 | 不对齐，只要存在拆股记录就关闭整个 jump 结果 |
| 分配区间聚类 | DIST:729–744 | ORA:217–228 | 对有效唯一价格日期对齐 |
| 同区间事件乘数连乘 | DIST:176–181 | ORA:272–280 | 对齐 |
| 拆股因子剥离 | DIST:400–417 | ORA:254–261 | 对齐 |
| INCLUDES 派生普通金额 | DIST:348–367 | ORA:186–198、267–279 | 不对齐，Oracle 固定以现金字段作为普通金额 |
| 缺少 prevRow/exRow | DIST:735–744、765–790 | ORA:220–223 | 不对齐，Oracle 直接跳过区间 |
| 缺少 AdjClose | TS 观察链与理论链分别计算 | ORA:245–248 | 不对齐，Oracle 将全部链置空 |
| 已断链不重启 | DIST:772–783 | ORA:282–288 | 对已建立的 null/undefined 状态基本对齐 |
| 时间戳精度 | SES:82–104，纳秒尺度 | ORA:341–344，Python datetime 微秒尺度 | 微秒以上精度不对齐 |

**关键结论**：R-18 已有显著改善，但独立 oracle 仍不足以覆盖本次实际发现的组合边界。

尤其应增加以下最小对照：

- `100 → 50 → 25` 的组合跳变。
- 首个分配无前收盘价，随后出现完整区间。
- AdjClose 缺失而理论金额完整。
- `INCLUDES_CAPITAL_GAINS` 下普通金额与 TOTAL 的差异。
- 相同毫秒、相同微秒、不同纳秒的两条 bar。

### 3.4 droppedRows、文件身份及联合区间

#### droppedRows

| 场景 | 结果 |
|---|---|
| 解析阶段丢弃正常可定位行 | 已查无发现，CSV:446–480。 |
| 验证阶段丢弃正常可定位行 | 已查无发现，WRK:48–68、179–190。 |
| symbol 和日期均可提取 | 正常按键归组。 |
| symbol 真正为 undefined | SES:450–460、DIST:720–727 存在保守传播。 |
| 日期真正为 undefined | 已知 symbol 时覆盖该证券已有组。 |
| 字符串符合日期形状但日历无效 | N-02。 |
| 映射的 symbol 为空且配置 defaultSymbol | N-02。 |
| 全部现金行删除 | 会建立合成组，证据引用存在 N-03。 |
| 同观察区间其他日期删除 | N-01。 |
| 缺失金额后的累计 | N-07。 |

另需注意，`DIST:706–707` 只接纳 actionType 未提供或属于已知现金类型的被删行。无法识别的非空 action_type 会进入验证错误，但不直接进入现金分配的保守传播。建议在后续验收明确这种记录是否属于潜在现金事件，避免依靠猜测补充业务语义。

#### 文件身份

一般的 `prices.csv` 与同名 `actions.csv` 已正确使用角色前缀。无冲突名称保持原名，Overview 展示 manifest 身份，lookupIssueRow 按来源文件和物理行定位。

同角色多文件在当前 UI 中没有独立槽位。Worker 接口的 `findFile` 使用 `.find`，重复角色时只选择第一份，这一行为不能等同于支持同角色多文件。

最终名称的全局唯一性存在 N-05。

#### 联合区间及累计链

完整输入的算术路径已查无发现。例如：

| 区间 | 分配金额 | 前收盘价 | 理论 TOTAL | 累计 TOTAL |
|---|---|---:|---:|---:|
| A | 2、3，两个 exDate | 100 | `0.98×0.97=0.9506` | 0.9506 |
| B | 1 | 100 | 0.99 | 0.941094 |
| C | 4 | 100 | 0.96 | 0.90345024 |

DIST:470–484 为联合区间生成逐日期金额及乘数证据。DIST:771–790 每个区间选择一个代表更新累计，并将累计结果复制给区间内各检查，完整输入下没有重复连乘。

不完整输入存在 N-01、N-07。

### 3.5 AA-01–AA-08 回归与确定性

#### Fixture 精确断言

逐项核对 `tests/unit/audit.test.ts:75–126` 与八份 `fixture.json` 的 expectedStatus。

| Fixture | 精确期望多重集 | expectedStatus | 核对 |
|---|---|---|---|
| AA-01 | `SPLIT:CONSISTENT` ×1 | CONSISTENT | 一致 |
| AA-02 | `SPLIT:CONSISTENT` ×1 | CONSISTENT | 一致 |
| AA-03 | `SPLIT:SUSPECTED_ANOMALY` ×1 | SUSPECTED_ANOMALY | 一致 |
| AA-04 | `DISTRIBUTION:CONSISTENT` ×1 | CONSISTENT | 一致 |
| AA-05 | `DISTRIBUTION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
| AA-06 | `DISTRIBUTION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |
| AA-07 | `SESSION:SUSPECTED_ANOMALY` ×1 | SUSPECTED_ANOMALY | 一致 |
| AA-08 | `SESSION:INDETERMINATE` ×1 | INDETERMINATE | 一致 |

**已查无发现。** 精确数组比较会排除额外 finding、重复 finding 和类别错误。独立确认数量断言进一步覆盖错误 CONFIRMED。

这是测试断言与 fixture 期望的静态一致性结论。本轮没有重新生成八份审计结果。

#### 字节确定性

**已查无发现，前提是输入、配置与 createdAt 完全相同。**

- `src/core/audit.ts:55–73` 固定类别、symbol、事件日期、首行引用、code 和 hypothesis 排序。
- `src/core/audit.ts:117–120,150–158` 对 manifest 排序，并在 finding 排序后分配 ID。
- `src/io/export.ts:47–114` 显式构造序列化键及可选字段，最后使用固定缩进 JSON.stringify。
- `tests/unit/audit.test.ts:198–214` 覆盖相同 createdAt 的字节一致性及仅改变 createdAt 的差异。
- `tests/unit/export-render.test.ts:225` 覆盖同一报告的重复渲染。

Worker 在 `src/worker/audit.worker.ts:193–194` 使用当前时间，因此两个独立实际运行的 JSON 不保证包含完全相同的时间戳。核心函数的确定性契约仍然成立。

#### R-25 性能门禁的剩余证明范围

协调员指定的检查已经补齐，但要区分两个数量：

- CSV:390–396 的 `dataRowCount` 是非空原始数据记录数量。
- WRK:163–169 将该数量写入 manifest。
- WRK:175–178 交给审计的则是验证通过后的行集合。

因此精确 manifest 行数能证明输入规模；单独依靠它仍无法证明 250,000 行全部进入聚合。建议下一轮增加有效记录数或合成数据的精确日成交量断言。

本轮没有进行性能计时。FIX_REPORT 所记载的 6873ms 是上一轮最低一次测量值。

### 3.6 时间戳纳秒与 UTC 偏移

**位置**：CSV:42、582–593；SES:65、82–104。

| 合成输入 | 预期 | 静态核对 |
|---|---|---|
| `2026-03-09T09:30:00.000000001-04:00` 与 `2026-03-09T13:30:00.000000001Z` | 同一时刻，按来源行稳定排序 | 已查无发现 |
| `2026-03-09T09:30:00-05:00` 与 `2026-03-09T14:30:00Z` | 同一时刻 | 已查无发现 |
| `2026-03-09T19:15:00+05:45` 与 `2026-03-09T13:30:00Z` | 同一时刻 | 已查无发现 |
| `.000000001Z` 与 `.000000002Z` | 前者更早 | 已查无发现，剩余六位字符串保留纳秒差异 |
| `.1Z` 与 `.100000000Z` | 同一时刻 | 已查无发现 |
| `2026-03-09T13:30:00` | 缺少 offset，拒绝 | 已查无发现，TIMESTAMP_MISSING_OFFSET |
| `2026-03-09T23:59:60Z` | 不可解析时拒绝 | 依赖 Date.parse，通常进入 INVALID_TIMESTAMP |
| 超过九位小数 | 纳秒之后的精度不参与比较 | 精度边界，当前正则允许更长小数 |

偏移处理使用整个 timestamp 计算实际毫秒，再比较同一毫秒内剩余的小数位。分钟级偏移和负偏移不会改变小数秒的相对顺序。

TS 与 Python oracle 在第七至第九位小数上存在精度差异，已计入 N-09。不同浏览器的 Date.parse 实际兼容性本轮未运行验证。

## 4. R-14 全量 issue code 核对

检索范围为 CSV 解析和验证中的实际 issue 产生点，以及 EVD:408–446 的映射集合。

共核对 **30 个 ValidationIssue code**，其中 7 个确定性错误、21 个输入不足错误、2 个警告。另有两个 droppedRows 内部后备标记，单独列出。

### 4.1 CONFIRMED_INCONSISTENCY

| Code | 产生位置 | 核对结论 |
|---|---|---|
| INVALID_OHLC | VAL:35 | 正确 |
| DUPLICATE_SYMBOL_DATE | VAL:77 | 正确 |
| NON_POSITIVE_PRICE | VAL:29、67 | 正确 |
| INVALID_VOLUME | CSV:545；VAL:64、170 | **混合语义，见 N-06** |
| INVALID_CASH_AMOUNT | VAL:136 | 正确 |
| INVALID_SPLIT_RATIO | CSV:545；VAL:123 | **混合语义，见 N-06** |
| CURRENCY_CONFLICT | VAL:83 | 正确 |

### 4.2 INDETERMINATE

| Code | 产生位置 | 核对结论 |
|---|---|---|
| AMBIGUOUS_STRUCTURE | CSV:305、339、344 | 正确 |
| EMPTY_FILE | CSV:373、381 | 正确 |
| FILE_TOO_LARGE | CSV:279 | 正确 |
| INVALID_CSV | CSV:415、466 | 正确 |
| INVALID_DATE | CSV:562 | 正确 |
| INVALID_NUMBER | CSV:536 | 正确 |
| INVALID_SESSION_LABEL | CSV:576 | 正确 |
| INVALID_TIMESTAMP | CSV:589 | 正确 |
| INVALID_UTF8 | CSV:665 | 正确 |
| MISSING_ACTION_FIELD | VAL:115、118、134 | 正确 |
| MISSING_REQUIRED_COLUMN | CSV:319、328、330 | 正确 |
| MISSING_SYMBOL | CSV:321、332、517 | 正确 |
| MISSING_VALUE | CSV:510 | 正确 |
| MULTI_LAYER_HEADER | CSV:400 | 正确 |
| PARSE_STRUCTURE_MISMATCH | CSV:385 | 正确 |
| RAGGED_ROW | CSV:471 | 正确 |
| SESSION_LABEL_MISSING | CSV:569 | 正确 |
| TIMESTAMP_MISSING_OFFSET | CSV:587 | 正确 |
| TOO_MANY_ROWS | CSV:404；VAL:43、105、161 | 正确 |
| TOO_MANY_SYMBOLS | VAL:48 | 正确 |
| UNKNOWN_ACTION_TYPE | CSV:576 | 正确 |

### 4.3 WARNING → SUSPECTED_ANOMALY

| Code | 产生位置 | 核对结论 |
|---|---|---|
| UNKNOWN_COLUMN | CSV:427 | 正确，警告路径 |
| UNEXPECTED_FIELD | VAL:128、141、147 | 正确，警告路径 |

### 4.4 内部后备标记

| Code | 位置 | 性质 |
|---|---|---|
| PARSE_DROPPED | CSV:480 | droppedRows 后备原因 |
| VALIDATION_DROPPED | WRK:63 | droppedRows 后备原因 |

这两个标记没有直接作为新增 ValidationIssue 发出，因此不属于遗漏的 ERROR 枚举。

`validationStatusForIssue` 只对确定性集合进行正向检查，其余 ERROR 默认 INDETERMINATE。显式输入不足集合主要用于文档化和覆盖检查。

**最终裁定**：未发现实际发出的 ERROR code 漏列。发现两个 code 的解析端与验证端语义冲突，直接影响错误确认数量，R-14 不能判完全修复。

## 5. 总评与发布门禁

### 5.1 按指定规则计数

Round 1 的 PARTIALLY_FIXED 按原严重度计入，新发现按本轮严重度计入。

| 来源 | P0 | P1 | P2 | P3 |
|---|---:|---:|---:|---:|
| Round 1 未完全修复 | 2 | 4 | 0 | 0 |
| 本轮新发现 | 5 | 4 | 2 | 1 |
| **合计** | **7** | **8** | **2** | **1** |

具体对应如下。

- 旧 P0：R-04、R-05。
- 旧 P1：R-11、R-14、R-18、R-21。
- 新 P0：N-01、N-02、N-04、N-05、N-06。
- 新 P1：N-03、N-07、N-09、N-10。
- 新 P2：N-08、N-11。
- 新 P3：N-12。

以上为用户指定的逐 ID 门禁计数。旧项和新项之间存在共同根因，例如 R-11 与 N-05、R-14 与 N-06、R-18 与 N-09，不能将合计数理解为完全独立的根因数量。

### 5.2 修复优先级建议

| 顺序 | 工作 | 关联发现 |
|---|---|---|
| 1 | 统一无法归属行的识别及区间级传播 | R-04、R-05、N-01、N-02 |
| 2 | 将价格口径约束扩展至分配确认分支，区分解析失败和公式违反 | R-14、N-04、N-06 |
| 3 | 保证最终文件身份唯一及合成组证据完整 | R-11、N-03、N-05 |
| 4 | 让缺失理论金额真正中断累计链 | N-07 |
| 5 | 补齐 oracle 独立重算、边界对照和 Demo 竞态 | R-18、R-21、N-09、N-10 |
| 6 | 完善候选边界、CSV 错误归属和显示计数 | N-08、N-11、N-12 |

### 5.3 冻结裁定

**NO-GO。**

当前尚未满足 `00_control/BUILD_LOG.md` 中的 P0/P1 清零要求。最重要的阻断因素是输入不完整时仍可能输出 CONSISTENT 或 CONFIRMED_INCONSISTENCY，以及文件身份无法保证全局唯一。

上一轮 224 个单测、16 个 E2E 通过的记录与本轮结论并不矛盾。已有测试大部分覆盖单一缺陷复现，本轮主要发现集中在多项修复同时作用的组合场景。

## 6. 实际读取文件声明

以下列出本轮实际读取或检索过内容的文件。部分文件按相关函数、行区间、断言和关键词定向读取，未将其表述为逐字全文审阅。

### 6.1 控制与审查材料

- `05_code_review/REVIEW_REPORT.md`
- `05_code_review/FIX_REPORT.md`
- `00_control/BUILD_LOG.md`，T013 协调员裁定及修复合并末节

### 6.2 产品源码及配置

- `src/core/audit.ts`
- `src/core/decimal.ts`
- `src/core/distribution-audit.ts`
- `src/core/evidence.ts`
- `src/core/session-audit.ts`
- `src/core/split-audit.ts`
- `src/core/types.ts`
- `src/core/validate.ts`
- `src/io/csv.ts`
- `src/io/export.ts`
- `src/worker/audit.worker.ts`
- `src/ui/App.tsx`
- `src/ui/ImportWizard.tsx`
- `src/ui/Findings.tsx`
- `src/ui/Overview.tsx`
- `src/ui/Timeline.tsx`
- `vite.config.ts`

### 6.3 Oracle 与验收脚本

- `oracle/reference_math.py`
- `scripts/gen-perf-data.mjs`
- `scripts/verify-privacy.mjs`

### 6.4 Round 1 回归用例

- `tests/unit/repro-csv-quote-scan.test.ts`
- `tests/unit/repro-decimal-exponent.test.ts`
- `tests/unit/repro-distribution-weekend.test.ts`
- `tests/unit/repro-export-guard.test.ts`
- `tests/unit/repro-export-matrix.test.ts`
- `tests/unit/repro-hypothesis-duplicates.test.ts`
- `tests/unit/repro-r01-r13-r15-splits.test.ts`
- `tests/unit/repro-r02-r03-r05-r06-distributions.test.ts`
- `tests/unit/repro-r04-r08-r10-r17-sessions.test.ts`
- `tests/unit/repro-r11-r12-r14-traceability.test.ts`
- `tests/unit/repro-r22-r23-r24-input.test.ts`
- `tests/unit/repro-split-rally.test.ts`

### 6.5 其他测试及 fixture

- `tests/unit/audit.test.ts`
- `tests/unit/csv-parse.test.ts`
- `tests/unit/distribution-audit.test.ts`
- `tests/unit/export-render.test.ts`
- `tests/unit/fixture-helpers.ts`
- `tests/unit/oracle-parity.test.ts`
- `tests/unit/session-audit.test.ts`
- `tests/unit/split-audit.test.ts`
- `tests/unit/split-hypothesis.test.ts`
- `tests/unit/worker.test.ts`
- `tests/e2e/audit-flow.spec.ts`
- `tests/privacy/network.spec.ts`
- `tests/privacy/perf.spec.ts`
- `tests/privacy/storage.spec.ts`
- `tests/fixtures/AA-01/fixture.json` 至 `tests/fixtures/AA-08/fixture.json` 的 expectedStatus 字段

### 6.6 审查限制

- 本轮基于源码静态推导，未执行单测、E2E、oracle、生产构建或性能测试。
- 未逐一重新审阅八份 fixture 的全部原始数据和手写 derivation。
- 未对旧版 PapaParse 实施运行时差分验证。
- 未实际验证浏览器异步调度、浏览器间 Date.parse 差异及 Show all 的渲染耗时。
- 未对第三方依赖开展逐行审查。
- 未开展新的安全漏洞挖掘。
- 全程未对仓库执行写入、删除、提交或外部请求。

**最终结论：24 项 FIXED，6 项 PARTIALLY_FIXED，新增 12 项发现。发布冻结条件尚未满足。**
