# 覆盖声明

**审查对象为 ActionAudit 冻结候选提交 `00e73fc`，审查结论为不可进入发布冻结。**

本次审查对照了指定的项目书章节和实施计划约束。已核对仓库 HEAD，读取指定文件，并对部分数学、状态、解析、追溯及 Worker 处理路径进行了本地合成输入行为验证。

全程未修改仓库文件，未创建或删除测试文件，未连接线上系统。

## 一、实际读完的文件清单

### 核心计算及报告组装

- `src/core/types.ts`
- `src/core/decimal.ts`
- `src/core/split-audit.ts`
- `src/core/distribution-audit.ts`
- `src/core/session-audit.ts`
- `src/core/validate.ts`
- `src/core/evidence.ts`
- `src/core/audit.ts`

### 输入输出及 Worker

- `src/io/csv.ts`
- `src/io/export.ts`
- `src/worker/protocol.ts`
- `src/worker/audit.worker.ts`

### 用户界面

- `src/ui/App.tsx`
- `src/ui/ImportWizard.tsx`
- `src/ui/ProfilePanel.tsx`
- `src/ui/Overview.tsx`
- `src/ui/Findings.tsx`
- `src/ui/EvidenceInspector.tsx`
- `src/ui/Timeline.tsx`
- `src/ui/ExportPanel.tsx`
- `src/ui/styles.css`
- `src/main.tsx`

仓库实际入口是 `src/main.tsx`，不存在 `src/ui/main.tsx`。

### 数学 oracle

- `oracle/reference_math.py`

### 单元测试及辅助文件

- `tests/unit/audit.test.ts`
- `tests/unit/csv-parse.test.ts`
- `tests/unit/decimal.test.ts`
- `tests/unit/distribution-audit.test.ts`
- `tests/unit/export-render.test.ts`
- `tests/unit/export.test.ts`
- `tests/unit/oracle-parity.test.ts`
- `tests/unit/session-audit.test.ts`
- `tests/unit/smoke.test.ts`
- `tests/unit/split-audit.test.ts`
- `tests/unit/split-hypothesis.test.ts`
- `tests/unit/types-schema.test.ts`
- `tests/unit/validate.test.ts`
- `tests/unit/worker.test.ts`
- `tests/unit/fixture-helpers.ts`

### E2E 与隐私测试

- `tests/e2e/audit-flow.spec.ts`
- `tests/e2e/helpers.ts`
- `tests/privacy/network.spec.ts`
- `tests/privacy/storage.spec.ts`
- `tests/privacy/perf.spec.ts`

### 固定 fixture 期望文件

- `tests/fixtures/AA-01/expected.json`
- `tests/fixtures/AA-02/expected.json`
- `tests/fixtures/AA-03/expected.json`
- `tests/fixtures/AA-04/expected.json`
- `tests/fixtures/AA-05/expected.json`
- `tests/fixtures/AA-06/expected.json`
- `tests/fixtures/AA-07/expected.json`
- `tests/fixtures/AA-08/expected.json`

### 验收脚本及构建配置

- `scripts/verify-fixtures.mjs`
- `scripts/verify-privacy.mjs`
- `vite.config.ts`
- `index.html`
- `package.json`

另读取了 `tests/fixtures/AA-05/fixture.json` 的完整内容，并通过本地程序读取八组 fixture 的 CSV 和配置进行计算验证。

## 二、未覆盖部分及原因

- 当前工作区没有 `dist/`。构建会生成文件，因此没有重新构建生产包。
- 没有执行会生成截图、日志、导出样本或临时目录的完整 Vitest、Playwright 测试套件。
- 对已安装的主要运行时依赖进行了针对网络和存储 API 的静态检索，没有逐行审阅全部第三方依赖及传递依赖。
- 第六项完成了导出实现阅读、正常 HTML/CSV 格式和 CSV 往返检查。未开展注入漏洞挖掘、绕过测试或构造注入复现。
- Worker 验证通过内存调用 `handleAuditRequest` 完成，没有启动真实浏览器 Worker。
- 未实际测量浏览器端 50,000 日线和 250,000 intraday 的端到端耗时。

## 三、七个重点覆盖结论

| 编号 | 审查重点 | 结论 | 主要发现 |
|---|---|---|---|
| 1 | 拆股价格及成交量因子方向 | 有发现 | 单事件方向正确，相邻事件窗口互相污染 |
| 2 | 分红及资本利得双计 | 有发现 | 含资本利得的原始金额存在语义歧义，同一观察区间可重复累计 |
| 3 | 真实价格冲击错误确认 | 有发现 | 无记录路径封顶正确，有记录路径把窗口偏差直接确认为矛盾 |
| 4 | UNKNOWN 错误升级 | 有发现 | 缺失标签或金额被过滤后，剩余数据可能得到一致结论 |
| 5 | RowRef、SHA-256 与 manifest | 有发现 | 原始字节哈希正确，存在文件身份歧义和关键证据行丢失 |
| 6 | HTML/CSV 导出 | 部分覆盖，正常格式无发现 | 转义及序列化实现已读，注入安全性未作完整验证 |
| 7 | 外部网络及持久化 | 产品源码静态检查无发现，验收覆盖有发现 | 未见产品主动外联或持久化，现有测试不足以证明全部隐私要求 |

## 四、实际执行的只读行为验证

使用本地已安装的 TypeScript 编译器在内存中转换源码，直接调用原有计算函数和 Worker 处理函数，没有生成编译产物。

### 固定 fixture

| Fixture | 实际 finding 状态 | Python oracle 与 expected.json | 两次 findings 序列化 |
|---|---|---|---|
| AA-01 | CONSISTENT | 一致 | 字节一致 |
| AA-02 | CONSISTENT | 一致 | 字节一致 |
| AA-03 | SUSPECTED_ANOMALY | 一致 | 字节一致 |
| AA-04 | CONSISTENT | 一致 | 字节一致 |
| AA-05 | INDETERMINATE | 一致 | 字节一致 |
| AA-06 | INDETERMINATE | 一致 | 字节一致 |
| AA-07 | SUSPECTED_ANOMALY | 一致 | 字节一致 |
| AA-08 | INDETERMINATE | 一致 | 字节一致 |

`verify-fixtures.mjs` 直接执行时，当前环境拒绝 Node 子进程调用 Python，产生八次 `spawnSync python3 EPERM`。随后直接运行 Python oracle，并逐一比较八份 JSON，全部一致。该环境问题没有计入产品缺陷。

### 其他实测

- 使用现有测试中的种子 `20261213` 和生成器执行 1000 个扰动案例，两次均检出 507 个候选，全部为 `SUSPECTED_ANOMALY`。
- 8% 相对容差下，期望值 100、观察值 107.99、108、108.01 的支持结果依次为 `true、true、false`。
- BOM、CRLF、引号内换行、中文、空行及尾随换行组合输入中，价格记录物理起始行为 2、4，行动记录为 2、5，均符合预期。
- 两份上述合成文件的 Worker manifest 字节数为 122、154，数据记录数均为 2，SHA-256 均与独立 Node 哈希计算一致。
- 普通包含中文、逗号、双引号和换行的 CSV 字段可以正确往返。

以下发现中，**实测**表示已执行对应的内存行为测试，**静态确认**表示由已读代码直接确定，**未证实**表示尚缺必要的运行环境或输入契约证据。

---

# 审查发现

为减少重复，以下合成 CSV 如未特别说明，均使用这些表头。

```csv
symbol,date,open,high,low,close,adj_close,volume
```

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
```

```csv
symbol,session_date,timestamp,session,open,high,low,close,volume
```

默认已声明配置使用 `UNADJUSTED` 价格及成交量、`TOTAL_RETURN_ADJUSTED`、`ORDINARY_ONLY`，其余使用项目默认容差。所有示例均为合成数据。

## R-01　相邻拆股互相污染中位数窗口，正确数据被确认不一致

**严重度　P0｜实测**

**位置**

- `src/core/split-audit.ts:48-61`
- `src/core/split-audit.ts:129-137`
- `src/core/split-audit.ts:158-177`
- `src/core/split-audit.ts:227-240`
- `tests/unit/split-audit.test.ts:191-236`

**问题描述**

每个拆股独立使用原始前后五行计算中位数，没有隔离窗口内其他拆股，也没有先统一价格和成交量口径。

**触发条件**

价格文件：

```csv
X,2026-03-10,100,100,100,100,100,1
X,2026-03-11,50,50,50,50,50,2
X,2026-03-12,25,25,25,25,25,4
```

行动文件：

```csv
X,2026-03-11,stock_split,,2,1
X,2026-03-12,stock_split,,2,1
```

**期望行为**

依据项目书 §6.2、§6.5、§11，两次拆股累计价格因子为 `1/4`，成交量因子为 `4`。两个相邻交易日的转换均完全正确，不应产生确定性矛盾。

**实际行为**

第一个事件的后窗中位数为 37.5，观察比例为 `100/37.5 = 2.666666…`。

第二个事件的前窗中位数为 75，观察比例为 `75/25 = 3`。

第 132 行将两次价格不支持都升级为 `CONFIRMED_INCONSISTENCY`。

虽然第 27–36 行实现了正确的累计因子函数，但产品其他路径没有调用它。

**复现方式**

将上述两份 CSV 以字节载荷传入 `handleAuditRequest`。实测得到两个 `SPLIT_FACTOR_MISMATCH`，两者均为 `CONFIRMED_INCONSISTENCY`，而两个单日比例均为 2。

现有多事件测试第 192 行明确安排每段五行数据，使窗口不会相互覆盖，没有覆盖本反例。

**类别　1、额外反例**

---

## R-02　拆股与现金分配同日发生，分配公式未剥离拆股因素

**严重度　P0｜实测**

**位置**

- `src/core/distribution-audit.ts:97-107`
- `src/core/distribution-audit.ts:252-293`
- `src/core/distribution-audit.ts:230-241`
- `src/core/audit.ts:136-143`

**问题描述**

分配检查只接收现金类事件组，没有处理相同观察区间内拆股对 `AdjClose/Close` 比率造成的变化。

**触发条件**

价格文件：

```csv
X,2026-03-10,100,100,100,100,49,1
X,2026-03-11,49,49,49,49,49,2
```

行动文件：

```csv
X,2026-03-11,stock_split,,2,1
X,2026-03-11,cash_dividend,2,,
```

现金额按拆股前每股口径声明。

**期望行为**

依据项目书 §6.2、§6.3、§6.5，拆股价格因子为 0.5，现金分配因子为 0.98，组合因子为：

\[
0.5\times0.98=0.49
\]

如果产品无法确认同日分配的每股口径，应返回 `INDETERMINATE`。

**实际行为**

第 275–281 行得到 `mObserved=0.49`，第 141 行仅计算现金分配预期 `0.98`，第 241 行确认不一致。

**复现方式**

调用 Worker 处理上述输入。实测同一报告出现：

- `SPLIT = CONSISTENT`
- `DISTRIBUTION = CONFIRMED_INCONSISTENCY`

没有证据表明分配算法考虑了已知拆股因子。

**类别　1、2、额外反例**

---

## R-03　不同除息日期复用同一观察区间，累计乘数被重复应用

**严重度　P0｜实测**

**位置**

- `src/core/distribution-audit.ts:97-107`
- `src/core/distribution-audit.ts:252-253`
- `src/core/distribution-audit.ts:479-505`
- `oracle/reference_math.py:155-167`

**问题描述**

多个不同 exDate 如果落在同一对价格记录之间，每个日期都会复用同一个 `F_prev/F_ex`，然后再次连乘。

**触发条件**

价格文件：

```csv
X,2026-03-06,100,100,100,100,98,1
X,2026-03-09,100,100,100,100,100,1
```

行动文件：

```csv
X,2026-03-07,cash_dividend,2,,
X,2026-03-08,cash_dividend,2,,
```

3 月 7 日和 8 日为周末，输入只有周五和周一的观察值。

**期望行为**

依据项目书 §6.3、§6.5，同一观察区间只能使用一次。若无法独立分辨两次事件的贡献，应当进行区间联合检查或保持 `INDETERMINATE`。

**实际行为**

两个事件都得到：

```text
mObserved = 0.98
TOTAL = 0.98
conclusion = CONSISTENT
```

第二个事件累计观察乘数变为：

\[
0.98^2=0.9604
\]

实际输入只提供了一次 0.98 的变化。

**复现方式**

调用 `checkDistributionEvents`，断言第二项 `cumulativeObservedMultiplier`。实测第一项为 `0.98`，第二项为 `0.9604`，两个事件均被判一致。

Python oracle 同样使用相同的价格区间搜索逻辑，因此单纯核对 oracle 不能排除此问题。

**类别　2、额外反例**

---

## R-04　缺失 session 标签的记录被删除，剩余记录仍可获得一致结论

**严重度　P0｜实测**

**位置**

- `src/io/csv.ts:351-365`
- `src/io/csv.ts:422-434`
- `src/worker/audit.worker.ts:111-119`
- `src/worker/audit.worker.ts:135-142`
- `src/core/session-audit.ts:164-188`
- `tests/unit/csv-parse.test.ts:199-213`

**问题描述**

空标签和非法标签在解析阶段被过滤，session 检查无法得知同一日期存在被删除的未知时段记录。

**触发条件**

日线：

```csv
X,2026-03-10,100,100,100,100,100,1
```

Intraday：

```csv
X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1
X,2026-03-10,2026-03-10T13:00:00Z,,100,100,100,100,1
```

**期望行为**

项目书 §6.4、§6.5、§11 和实施计划 §0 第5条明确要求缺失 session 标签时不得给出 regular-session 已验证结论。

**实际行为**

第二行产生 `SESSION_LABEL_MISSING`，随后被删除。

`checkSessions` 只能看到第一行，`unknownBars.length` 为零，两个聚合都与日线相同，第 188 行返回 `CONSISTENT`。

**复现方式**

调用 Worker，实测同一日期报告同时出现：

```text
SESSION       CONSISTENT
VALIDATION    CONFIRMED_INCONSISTENCY / SESSION_LABEL_MISSING
```

原有解析测试只验证坏行被拒绝，没有检查坏行删除后的 session 最终状态。

**类别　4**

---

## R-05　同日分配金额缺失时，剩余分配仍可被判一致

**严重度　P0｜实测**

**位置**

- `src/core/validate.ts:126-147`
- `src/worker/audit.worker.ts:112-119`
- `src/worker/audit.worker.ts:135-142`
- `src/core/distribution-audit.ts:255-262`
- `src/core/distribution-audit.ts:284-293`

**问题描述**

Worker 丢弃金额缺失的行动记录，使分配核心原本用于识别缺失金额的判断失去作用。

**触发条件**

价格文件：

```csv
X,2026-03-06,100,100,100,100,98,1
X,2026-03-09,100,100,100,100,100,1
```

行动文件：

```csv
X,2026-03-09,cash_dividend,2,,
X,2026-03-09,cash_dividend,,,
```

**期望行为**

依据项目书 §6.3、§6.5，同日现金总额未知，无法验证理论乘数，应保持 `INDETERMINATE`。

**实际行为**

第二条记录因 `MISSING_ACTION_FIELD` 被 `validateActions` 删除。

第 262 行检查 `actions.some(...cashAmount === undefined)` 时，缺金额的记录已经不存在，随后将总金额认定为 2 并返回 `CONSISTENT`。

**复现方式**

调用 Worker。实测结果为：

```text
DISTRIBUTION  CONSISTENT
VALIDATION    CONFIRMED_INCONSISTENCY / MISSING_ACTION_FIELD
```

分配 finding 自身没有说明该日期存在另一笔金额未知的记录。

**类别　2、4**

---

## R-06　已含资本利得的原始 Dividends 金额可能再次加上 Capital Gains

**严重度　P0｜设计质疑，行为实测，输入契约待确认**

**位置**

- `src/io/csv.ts:405-418`
- `src/core/distribution-audit.ts:118-134`
- `src/core/distribution-audit.ts:230-241`
- `src/core/distribution-audit.ts:255-258`
- `src/core/distribution-audit.ts:365-387`
- `tests/unit/distribution-audit.test.ts:195-220`

**问题描述**

当 `cash_dividend.cash_amount` 保存供应商已经包含资本利得的 Dividends 原始金额时，代码始终将该金额当作纯普通现金分配，再叠加一次资本利得。

**触发条件**

配置：

```text
adjCloseSemantics = TOTAL_RETURN_ADJUSTED
dividendsFieldSemantics = INCLUDES_CAPITAL_GAINS
```

行动文件：

```csv
X,2026-03-11,cash_dividend,4.20,,
X,2026-03-11,capital_gain_distribution,3.00,,
```

其中 4.20 已包含普通分配 1.20 和资本利得 3.00。前收盘为 100。

**期望行为**

依据项目书 §6.3、实施计划 §0 第7条，应比较仅计算 4.20 与重复计算为 7.20 的解释。

总回报正常预期仍然是总分配只计算一次，即 `0.958`。

**实际行为**

第 124–129 行构造的解释是：

| 解释 | 金额 | 乘数 |
|---|---:|---:|
| ORDINARY_ONLY | 4.20 | 0.958 |
| TOTAL | 7.20 | 0.928 |
| DOUBLE_COUNT | 10.20 | 0.898 |

对于原始字段本身已包含资本利得的输入，解释整体偏移了一档。

**复现方式**

保持除息日 Close 和 Adj Close 均为 100。

- 前日 Adj Close 为 95.8，实测返回 `CONFIRMED_INCONSISTENCY / CAPITAL_GAIN_NOT_ADJUSTED`。
- 前日 Adj Close 为 92.8，实测返回 `CONSISTENT`。

**设计质疑说明**

我没有把 TOTAL_RETURN 固定按总分配一次的决定本身列为缺陷。问题在于该决定依赖 `cash_dividend` 是否已经被预先规范化为纯普通现金。

AA-05 使用的是已拆分的 1.20 和 3.00。如果产品契约强制这种规范化，那么上述原始金额输入就需要明确识别、阻止或说明。当前已读 UI 和 CSV 路径未提供这种区分。

因此，计算行为已证实，真实供应商数据是否落入该路径尚取决于输入契约。

**类别　2、设计质疑**

---

## R-07　已记录拆股的中位数偏差被直接升级为确定性矛盾

**严重度　P0｜设计质疑，实测**

**位置**

- `src/core/split-audit.ts:129-137`
- `src/core/split-audit.ts:166-177`
- `src/core/split-audit.ts:213-215`
- `src/core/audit.ts:87-92`
- `tests/unit/split-audit.test.ts:161-170`
- `tests/unit/split-hypothesis.test.ts:140-149`

**问题描述**

存在行动记录时，代码仅凭市场价格中位数比值超出容差，就确认违反确定性转换公式。

**触发条件**

价格文件：

```csv
X,2026-03-10,100,100,100,100,100,1
X,2026-03-11,60,60,60,60,60,2
```

行动文件：

```csv
X,2026-03-11,stock_split,,2,1
```

拆股发生，同时存在真实的价格变化。

**期望行为**

项目书 §6.1、§6.2、§6.5 将窗口中位数描述为假设检验，容差只用于表示支持程度。

对不同交易日的市场价格，`100/2=50` 是转换后的历史价格基准，未必等于下一交易日实际收盘价。

当缺乏可直接比较的同一价格不同口径数据时，真实市场波动仍是合理解释。

**实际行为**

第 132 行：

```ts
if (!price.supported) return 'CONFIRMED_INCONSISTENCY';
```

即使只有前后各一个价格点，也会触发该判断。第 215 行同时承认市场变化可以影响中位数。

**复现方式**

调用 Worker。实测得到窗口比例 `1.666666…` 和 `CONFIRMED_INCONSISTENCY`。

将同一价格输入的显式拆股记录删除，代码不会将跳变确认成拆股。问题集中在有记录后对证据强度的处理。

原有单测明确要求确认该类偏差，因此需要同步重新审视测试判据。

**类别　1、3、设计质疑**

---

## R-08　UNKNOWN 价格或成交量口径未约束 session 一致状态

**严重度　P1｜实测**

**位置**

- `src/core/types.ts:99-108`
- `src/core/session-audit.ts:100-119`
- `src/core/session-audit.ts:176-197`
- `tests/unit/session-audit.test.ts:144-155`

**问题描述**

session 结论完全忽略 `priceBasis` 和 `volumeBasis`，默认两者均未知时依然可以返回 `CONSISTENT`。

**触发条件**

使用 `DEFAULT_AUDIT_CONFIG`。

日线：

```csv
X,2026-03-10,100,100,100,100,100,1
```

Intraday：

```csv
X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1
```

**期望行为**

实施计划 §0 第5条和项目书 §6.5 要求未知价格及成交量口径不得判为 `CONSISTENT`。

可以保留数值相符这一条件性观察。

**实际行为**

第 187–188 行只判断两条轨道是否匹配，直接返回 `CONSISTENT`。

**复现方式**

使用默认配置调用 Worker，实测 session 状态为 `CONSISTENT`。

原有测试第 149–154 行同样用默认 UNKNOWN 配置要求返回一致，测试固化了这一行为。

**类别　4**

---

## R-09　分配检查不考虑未知价格口径

**严重度　P1｜实测**

**位置**

- `src/core/distribution-audit.ts:175-241`
- `src/core/distribution-audit.ts:270-293`
- `src/core/distribution-audit.ts:401-432`

**问题描述**

计算 `D/P_prev` 时没有判断价格口径是否已声明，已知 Adj Close 和 Dividends 语义即可得到无条件一致结论。

**触发条件**

前收盘 100、前日 Adj Close 98，除息日 Close 与 Adj Close 均为 100，现金分配为 2。

配置：

```text
priceBasis = UNKNOWN
adjCloseSemantics = TOTAL_RETURN_ADJUSTED
dividendsFieldSemantics = ORDINARY_ONLY
```

**期望行为**

根据项目书 §6.3、§6.5 和实施计划 §0 第5条，未知价格口径下应保留条件性算术结果，避免无条件判定一致。

**实际行为**

第 188–229 行处理 Adj Close、未知现金、返还资本、Dividends 字段语义，但没有价格口径判断。第 234 行返回 `CONSISTENT`。

**复现方式**

使用上述参数调用 Worker。实测 `DISTRIBUTION = CONSISTENT`。

已明确为 UNKNOWN 的分配字段语义本身能够正确保持 `INDETERMINATE`，本发现仅针对价格口径。

**类别　4**

---

## R-10　亚毫秒时间戳排序丢失精度，正确日线被判不一致

**严重度　P1｜实测**

**位置**

- `src/io/csv.ts:39`
- `src/io/csv.ts:368-378`
- `src/core/session-audit.ts:62-75`
- `src/core/session-audit.ts:89-96`
- `oracle/reference_math.py:211-227`

**问题描述**

CSV 接受任意位数的小数秒，但 session 排序通过毫秒精度的 `Date.parse`，不同真实时刻可能被视为同一时刻。

**触发条件**

日线：

```csv
X,2026-03-10,100,110,100,110,110,2
```

Intraday 按时间倒序输入：

```csv
X,2026-03-10,2026-03-10T12:00:00.0002Z,regular,110,110,110,110,1
X,2026-03-10,2026-03-10T12:00:00.0001Z,regular,100,100,100,100,1
```

**期望行为**

依据项目书 §6.4、§6.5，较早记录提供 Open 100，较晚记录提供 Close 110。

**实际行为**

两个时间戳均被解析到同一毫秒，第 74 行使用物理行号打破平局，得到 Open 110、Close 100。

Python `datetime.fromisoformat` 能区分该例中的两个微秒级时间。

**复现方式**

调用 Worker。实测两条轨道都被判不匹配，返回 `CONFIRMED_INCONSISTENCY`。

已有测试覆盖不同 UTC 偏移和完全相同时间戳，没有覆盖亚毫秒精度。

**类别　额外反例**

---

## R-11　文件同名时 RowRef 无法唯一对应 SHA-256

**严重度　P1｜实测**

**位置**

- `src/core/types.ts:136-140`
- `src/core/evidence.ts:341-350`
- `src/ui/App.tsx:108-113`
- `src/worker/audit.worker.ts:122-131`
- `src/io/export.ts:47-54`

**问题描述**

不同文件角色可以使用相同文件名，而 RowRef 只保存文件名和物理行号，无法唯一确定原始文件哈希。

**触发条件**

通过 Worker 请求传入两份内容不同的文件：

```text
role=prices,  fileName=same.csv
role=actions, fileName=same.csv
```

两份文件均有第二行，行动文件第二行为拆股，价格文件第二行为前收盘。

**期望行为**

项目书 §7.4、§11 和实施计划 §0 第4条要求每个 finding 的行引用都能唯一映射到原始来源。

**实际行为**

manifest 存在两个不同哈希，证据同时出现：

```text
SPLIT.ACTION_RECORD  same.csv:2
SPLIT.PRICE_FACTOR   same.csv:2
```

仅凭 `file,row` 无法确定两者分别对应哪个 manifest 条目。

第 344–348 行的 `lookupIssueRow` 还会优先匹配价格文件，存在验证问题关联到另一角色数据的情况。

**复现方式**

以相同文件名调用 Worker，使用价格 `100→50`、成交量 `1→2` 和一条 2:1 行动。实测两类证据均包含 `same.csv:2`，manifest 中来源身份不同。

RowRef 二元组设计本身可以保留，但必须保证其中的文件身份唯一。

**类别　5**

---

## R-12　session finding 丢失日线来源及未知标签来源

**严重度　P1｜实测**

**位置**

- `src/core/session-audit.ts:201-227`
- `src/core/session-audit.ts:229-241`
- `src/core/session-audit.ts:280-291`
- `src/core/evidence.ts:301-330`
- `tests/unit/session-audit.test.ts:132-142`

**问题描述**

底层检查保存了日线和 unknown 行引用，转换为正式 finding 时没有完整传递这些引用。

**触发条件**

日线与 regular bar 相同，再加入同日一条显式 `unknown` bar。

```csv
X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1
X,2026-03-10,2026-03-10T13:00:00Z,unknown,100,100,100,100,1
```

**期望行为**

依据项目书 §7.4、§11 和实施计划 §0 第4条，聚合值、被比较的日线以及导致无法判断的未知标签，都应能够返回原始行。

**实际行为**

第 287–289 行保留了 `dailyRowRef`、`unknownRowRefs`，但 evidence 组装优先使用 regular 聚合行。

只有确认双轨不匹配时，第 237 行才明确添加日线引用。

**复现方式**

调用 Worker 检查最终 `supportingEvidence` 和 `counterEvidence` 的全部 `rowRefs`。

实测状态为 `INDETERMINATE`，引用只有 `intraday:2`，缺少：

- `prices:2`
- `intraday:3`

原有测试只检查底层 `SessionCheck.unknownRowRefs`，没有检查最终报告。

**类别　5**

---

## R-13　双口径 UNKNOWN 的拆股 finding 丢失观察价格来源

**严重度　P1｜实测**

**位置**

- `src/core/split-audit.ts:140-155`
- `src/core/split-audit.ts:179-194`
- `src/core/evidence.ts:88-94`
- `src/core/evidence.ts:141-161`

**问题描述**

未声明价格和成交量口径时，报告仍显示具体观察比例，但支持和反证中只保留行动记录行。

**触发条件**

默认 UNKNOWN 配置，价格 `100→50`，成交量 `1→2`，显式 2:1 拆股。

**期望行为**

项目书 §6.2 要求未知口径只报告观察变化，§7.4、§11 要求观察变化可追溯到价格行。

**实际行为**

第 145 行在缺少 `expectedRatio` 或 `supported` 时直接返回，连已经得到的观察值及其行引用也不加入证据。

最终 hypothesis 仍包含中位数比例和单日比例。

**复现方式**

调用 Worker。实测：

```text
status = INDETERMINATE
window-median close ratio = 2
single-day ratio = 2
```

全部支持和反证引用仅为 `actions:2`，没有价格文件引用。

状态正确，证据链不完整。

**类别　5**

---

## R-14　验证错误统一映射为确定性矛盾，混淆输入不足和公式违反

**严重度　P1｜实测**

**位置**

- `src/core/evidence.ts:386-395`
- `src/io/csv.ts:112-119`
- `src/io/csv.ts:351-365`
- `src/io/csv.ts:443-454`
- `tests/unit/audit.test.ts:207-257`

**问题描述**

所有 `ERROR` 严重度的验证问题都被无条件映射成 `CONFIRMED_INCONSISTENCY`，没有区分解析失败、处理能力上限和数据公式矛盾。

**触发条件**

例如：

- 缺失 session 标签。
- 缺失必需现金金额。
- 超出文件大小上限。
- 无法按 UTF-8 解码。

**期望行为**

项目书 §6.5 和 §11 要求确认不一致具有明确口径、充分输入和确定性公式违反。无法解析或缺少证据时，应区分输入错误与审计结论。

**实际行为**

第 392–394 行：

```ts
const status: AuditStatus = issue.severity === 'ERROR'
  ? 'CONFIRMED_INCONSISTENCY'
  : 'SUSPECTED_ANOMALY';
```

该映射直接进入报告四态计数。

**复现方式**

使用 R-04 或 R-05 的合成输入，检查 `summary.CONFIRMED_INCONSISTENCY`。实测均为 1，即便确认项只来自缺失字段。

超限和编码错误由相同代码路径静态确认。

**类别　4、额外反例**

---

## R-15　非交易日拆股的声明日期被替换为下一价格日期

**严重度　P1｜实测**

**位置**

- `src/core/split-audit.ts:339-345`
- `src/core/split-audit.ts:376-395`
- `src/core/evidence.ts:88-94`
- `src/core/evidence.ts:141-154`
- `src/core/evidence.ts:173-184`

**问题描述**

有跳变的已记录拆股使用首个可观察交易日作为 finding 的事件日期，并在文本中把该日期描述为公司行动声明的生效日期。

**触发条件**

前后日线分别为 2026-03-06 和 2026-03-09，价格从 100 变为 50。

行动记录：

```csv
X,2026-03-07,stock_split,,2,1
```

**期望行为**

依据项目书 §6.2、§7.4 和实施计划 §0 第4条，应保留原始行动的 exDate，并区分首次观察到变化的交易日期。

**实际行为**

第 380 行使用 `current.date`，第 153 行将该值写入 finding。

已锚定的原始检查随后被去重，因此原始 exDate 不再作为独立 finding 日期保留。

**复现方式**

调用 Worker。实测 hypothesis 包含：

```text
X declares a 2:1 split effective 2026-03-09
```

原始记录实际为 `2026-03-07`。底层行动证据与 finding 标题日期不一致。

**类别　5、额外反例**

---

## R-16　分配累计链中断后，理论累计乘数错误重新开始

**严重度　P2｜实测**

**位置**

- `src/core/distribution-audit.ts:482-505`

**问题描述**

理论乘数累计使用空值合并，将从未初始化和已经因缺数据而中断的状态都当成初始乘数 1。

**触发条件**

只有 2026-03-06 和 2026-03-09 两条价格记录。

行动文件：

```csv
X,2026-03-05,cash_dividend,2,,
X,2026-03-09,cash_dividend,2,,
```

第一笔缺少前收盘，第二笔可正常计算 0.98。

**期望行为**

依据项目书 §6.3、§6.5，完整累计链不可计算时，应保持不可计算，或明确标注新链的起始日期。

**实际行为**

第 498 行：

```ts
const previous = state.theoretical.get(interpretation.kind)
  ?? new Decimal(1);
```

第一笔保存的 `undefined` 在第二次读取时被替换为 1。

**复现方式**

调用 `checkDistributionEvents`。实测第二笔为：

```text
cumulativeObservedMultiplier = undefined
cumulativeTheoreticalMultiplier = 0.98
```

两条累计链对缺失证据的处理不一致。

目前累计值未完整进入最终 finding，因此严重度低于直接错误判定。

**类别　2、4**

---

## R-17　session 证据文本可能与实际比较结果相反

**严重度　P2｜实测**

**位置**

- `src/core/session-audit.ts:187-197`
- `src/core/session-audit.ts:216-227`
- `src/core/evidence.ts:281-298`

**问题描述**

all-session 匹配日线时，证据文本无条件声称 regular-only 不匹配。

**触发条件**

日线为 OHLC 全部 100、成交量 1。

Intraday：

```csv
X,2026-03-10,2026-03-10T12:00:00Z,regular,100,100,100,100,1
X,2026-03-10,2026-03-10T13:00:00Z,post,100,100,100,100,0
```

两条轨道均与日线完全相符，但 bar 数不同。

**期望行为**

依据项目书 §6.4、§7.4，证据应准确反映两种聚合均匹配。

**实际行为**

第 222–225 行仅根据 `allMatchesDaily` 选择文字。实测状态为 `CONSISTENT`，证据却写道：

> The all-session aggregation matches the daily bar, while the regular-only aggregation differs.

同一 finding 的 hypothesis 则正确说明两者都相符。

**复现方式**

调用 Worker，读取 `SESSION.ALL_AGGREGATE.explanation` 并与两个匹配布尔值比较，即可得到上述矛盾。

**类别　4、额外反例**

---

## R-18　分配累计和跳变 oracle 存在独立性及一致性覆盖缺口

**严重度　P1｜静态确认**

**位置**

- `oracle/reference_math.py:86-113`
- `oracle/reference_math.py:116-141`
- `oracle/reference_math.py:145-195`
- `src/core/split-audit.ts:330-337`
- `tests/unit/distribution-audit.test.ts:335-375`
- `tests/unit/oracle-parity.test.ts:33-39`

**问题描述**

oracle 的部分计算对象与 TS 核心不同，某些累计结果根本没有由 Python 独立重算。

**触发条件**

可以分别构造：

1. 两个 symbol 各有一笔拆股。
2. 单日跳变比例与五日中位数比例不同。
3. 两次分配使用同一价格观察区间。

**期望行为**

依据项目书 §6.1、§6.2、§6.3、§11，独立 oracle 应按照相同数学定义按 symbol 重算结果。

**实际行为**

- 第 88、101–102 行的累计拆股因子跨全部 symbol 共用。
- 第 103–104 行只计算第一笔拆股窗口。
- 第 121–133 行用单日比例和 `math.log(float(...))` 选候选，而 TS 使用 Decimal 窗口中位数。
- 第 145–195 行计算单笔分配，没有计算累计分配乘数。
- 分配单测第 370–374 行使用 TS Decimal 自行连乘 Python 单笔结果。

**复现方式**

构造两个 symbol，A 拆股 2:1、B 拆股 3:1，各自具备充分前后价格。调用 Python 的 `describe_splits`，其累计成交量因子会得到跨 symbol 的 6。

再以 R-03 的合成输入调用分配 oracle，可观察到两个同区间单笔结果，无法验证累计观察值是否重复使用。

**类别　1、2、额外反例**

---

## R-19　固定 fixture 的验收断言不足以排除额外错误确认

**严重度　P1｜静态确认**

**位置**

- `tests/unit/audit.test.ts:72-102`
- `tests/unit/audit.test.ts:104-124`
- `tests/unit/split-hypothesis.test.ts:230-256`
- `scripts/verify-fixtures.mjs:71-100`

**问题描述**

主要 fixture 验收只要求至少存在一个预期状态，扰动测试只覆盖无记录拆股候选，无法证明完整报告满足错误升级为零的要求。

**触发条件**

设一个合成 clean 报告包含：

```text
SPLIT       CONSISTENT
VALIDATION  CONFIRMED_INCONSISTENCY
```

或者同一个 fixture 同时产生预期 finding 和另一条错误确认。

**期望行为**

项目书 §11 要求 clean 和 unknown 负例错误确认数量为零，统计范围应覆盖完整报告及相关分类。

**实际行为**

第 98 行核心检查是：

```ts
expect(report.findings.some(
  (finding) => finding.status === expectedStatus
)).toBe(true);
```

存在期望状态即可通过。第 104–124 行只对三个指定 fixture 的特定分类增加约束。

1000 例扰动测试第 236 行使用空行动集合和 `UNADJUSTED` 配置，直接调用 `detectSplitHypotheses`，没有经过 Worker、验证过滤或最终报告组装。

**复现方式**

对上述合成 findings 执行相同的 `.some(...)` 断言，结果为 `true`。

再对照 R-04、R-05 的真实 Worker 输出，可见正确或预期状态与其他错误状态确实可能共存。

**类别　3、4、额外反例**

---

## R-20　Worker 并发运行的请求身份分配晚于异步文件读取

**严重度　P1｜静态确认，真实浏览器竞态未实测**

**位置**

- `src/ui/App.tsx:103-134`
- `src/ui/App.tsx:136-148`
- `src/ui/App.tsx:213-218`
- `tests/e2e/audit-flow.spec.ts:165-190`
- `tests/unit/worker.test.ts:61-75`

**问题描述**

运行请求先异步读取全部文件，完成后才创建 requestId 并进入 running 阶段，导致请求的新旧顺序由文件读取完成顺序决定。

**触发条件**

使用两个可控制完成顺序的本地合成 `File.arrayBuffer()` Promise：

1. 第一次点击 Run，读取 A，暂不完成。
2. 第二次点击 Run，读取 B。
3. B 先完成并发送请求。
4. A 后完成并发送请求。

**期望行为**

依据项目书 §7.4、§11 的配置和可复现要求，最终显示的报告应对应用户最后一次发起的配置和输入。

**实际行为**

第 111 行等待文件读取，第 120–121 行才建立当前请求身份。

上述顺序下，先发起的 A 最后写入 `currentRequestIdRef`，B 的结果可能被当成旧结果过滤。

另外，取消操作会终止 Worker，但仍在等待文件读取的旧调用保留原 Worker 引用，且没有运行代次检查。

**复现方式**

在本地组件行为测试中使用两个不同配置及受控 Promise，按上述顺序完成，检查最终发送的消息与接受的 RESULT。

当前 E2E 第 185 行对相同配置执行双击，即使错误地接受第一次结果，状态也可能完全相同，无法证明最后发起者获胜。

**未证实部分**

未启动真实浏览器验证具体调度时序。代码中的异步身份分配顺序已确认。

**类别　额外反例**

---

## R-21　导入界面异步读取可能覆盖已选择的其他文件

**严重度　P1｜静态确认，真实浏览器竞态未实测**

**位置**

- `src/ui/ImportWizard.tsx:59-62`
- `src/ui/ImportWizard.tsx:86-90`
- `src/ui/App.tsx:86-90`
- `tests/privacy/perf.spec.ts:43-50`

**问题描述**

文件读取完成后基于旧 React `slots` 快照构造完整状态，可能丢失并发载入的其他角色文件。

**触发条件**

连续选择较大的 actions 和 intraday 合成文件，使两次 `handleFile` 在前一次 `file.text()` 完成前启动。

**期望行为**

项目书 §7.4、§11 要求实际审计输入与 manifest 对应用户选择的文件集合。相互独立的文件导入应全部保留。

**实际行为**

第 88–89 行：

```ts
const slot = await slotFromFile(role, file);
onSlotsChange({ ...slots, [role]: slot });
```

两次调用如果捕获同一快照，则最后完成者会覆盖另一角色的更新。

另外，`importReady` 只强制 prices 存在，未检查其他文件是否仍在加载。

**复现方式**

使用受控的 `File.text()` Promise 依次完成两个角色导入，检查最终 `slots` 键集合以及 Worker 的 `files` 数组。

性能测试第 45–49 行已经记录过可选 intraday 尚未加载完毕就开始执行的情况，并通过测试等待规避。

**类别　额外反例**

---

## R-22　取消可选字段映射后，CSV 解析仍自动使用该字段

**严重度　P1｜解析行为实测，UI 路径静态确认**

**位置**

- `src/ui/ImportWizard.tsx:92-99`
- `src/ui/ImportWizard.tsx:157-166`
- `src/ui/App.tsx:115-119`
- `src/io/csv.ts:146-148`
- `src/io/csv.ts:391-401`

**问题描述**

界面选择 `(none)` 会删除映射键，解析器却将缺失映射键解释为按标准列名自动匹配。

**触发条件**

导入包含标准 `adj_close` 列的价格文件，随后在导入界面将 Adj Close 映射改成 `(none)`。

**期望行为**

依据项目书 §6.3、§6.5 和 §7.4，如果用户明确不使用 Adj Close 列，相关计算应视为缺少 Adj Close。

**实际行为**

第 96 行删除 `mapping.adj_close`。

解析器第 148 行在未指定映射时自动使用字段名，因此仍然读取 `adj_close`。

**复现方式**

对包含 Adj Close 的合成价格文件调用：

```ts
parsePricesCsv(text, 'p.csv', {
  mapping: { date: 'date' }
});
```

实测未显式映射的 `adj_close` 值仍被读取。

结合 UI 删除映射键的路径，用户主动取消字段后仍可能得到分配一致结论。

**类别　4、额外反例**

---

## R-23　CSV 表头预览与实际解析规则不一致

**严重度　P2｜静态确认**

**位置**

- `src/ui/ImportWizard.tsx:44-55`
- `src/ui/ImportWizard.tsx:64-72`
- `src/io/csv.ts:52-86`
- `src/io/csv.ts:200-203`

**问题描述**

导入界面直接按逗号拆分第一物理行，无法正确处理带引号的逗号表头或跨行表头。

**触发条件**

```csv
symbol,date,open,high,low,"Closing, Price",volume
X,2026-03-10,100,100,100,100,10
```

将自定义的 `Closing, Price` 映射为 `close`。

**期望行为**

依据项目书 §6.1、§7.4，界面选中的源列应与实际 CSV 解析出的完整字段一致。

**实际行为**

第 47 行：

```ts
return firstLine.split(',').map(...);
```

预览会拆成两个字段，而 PapaParse 会识别成一个字段。用户不能通过预览选择实际存在的完整表头。

**复现方式**

在本地调用 `previewHeaders` 和 `parsePricesCsv`，分别检查 UI 预览与解析器返回的 `header`。上述 CSV 的两者列数不同。

**类别　额外反例**

---

## R-24　无效价格行先占用唯一键，后续有效记录也被删除

**严重度　P2｜实测**

**位置**

- `src/core/validate.ts:56-68`
- `src/core/validate.ts:78-91`
- `tests/unit/validate.test.ts:64-69`

**问题描述**

价格记录在完成 OHLC、成交量和货币校验前就写入去重集合，使无效的首行阻止后续有效同日行进入计算。

**触发条件**

```csv
X,2026-03-10,0,0,0,0,0,1
X,2026-03-10,100,100,100,100,100,1
```

**期望行为**

依据项目书 §6.1、§6.5，应明确区分重复输入歧义与可用于计算的有效数据。若拒绝整个日期，应说明该日期没有采用任何记录。

**实际行为**

第一行在第 65 行注册日期，之后因价格为零被拒绝。第二行在第 60–61 行被识别为重复，最终两行都没有保留。

同样的先写入后校验逻辑也用于货币集合。

**复现方式**

调用 `parsePricesCsv` 后再调用 `validatePriceRows`。实测解析得到两行，验证后有效行数为零。

现有重复行单测只覆盖两条均有效的记录。

**类别　4、额外反例**

---

## R-25　性能验收没有证明 250,000 条 intraday 均进入审计

**严重度　P2｜静态确认**

**位置**

- `tests/privacy/perf.spec.ts:41-61`
- `tests/privacy/perf.spec.ts:94-108`
- `src/ui/Overview.tsx:24-27`
- `src/worker/audit.worker.ts:122-131`

**问题描述**

性能测试将 `2500 findings` 作为 250,000 条 intraday 实际参与计算的证明，但 finding 数量由 symbol 和日期分组数量决定。

**触发条件**

构造 2500 个日期，每个日期只提供一条合法 regular 记录，而非每日期 100 条。

**期望行为**

项目书 §11 的性能验收应证明实际处理了目标行数，并未因解析或验证问题大量丢弃数据。

**实际行为**

第 105 行要求：

```ts
'2500 findings'
```

每日期一条和每日期一百条都可能产生 2500 个 session findings。

`error-box` 只表示 Worker/UI 错误，不能排除报告内的输入过滤或验证问题。

**复现方式**

对 2500 日各一条 bar 的合成输入调用 `checkSessions`，结果长度仍为 2500。因此该断言不能单独证明目标数据量。

本发现不质疑已决定的 min-of-3 口径，也不表示实际性能已违反阈值。

**类别　额外反例**

---

## R-26　隐私验收的证明范围小于项目书要求

**严重度　P2｜静态确认**

**位置**

- `scripts/verify-privacy.mjs:11`
- `scripts/verify-privacy.mjs:28-45`
- `tests/privacy/storage.spec.ts:17-37`
- `tests/privacy/network.spec.ts:19-48`
- `package.json:6-19`

**问题描述**

现有隐私测试覆盖部分浏览器存储和请求行为，无法完整证明审计全过程满足所有零持久化及零外联要求。

**触发条件**

使用一般的本地合成审计输入，由完整浏览器流程执行导入、审计和导出，再对照测试实际采集的指标。

**期望行为**

项目书 §11、§12 要求验证审计期间零外部请求、零遥测、零持久化源数据，包含 Worker 及相关存储机制。

**实际行为**

静态脚本检查五个字符串。运行时存储检查主要读取 localStorage、sessionStorage 和 IndexedDB 的最终状态。

现有断言未完整覆盖 Cookie、Cache API 及全过程持久化行为，且静态检查依赖已经生成的 `dist/`。

**复现方式**

读取测试中返回的 `storage` 对象和静态检查列表，对照 §12 的验收范围即可确认覆盖差异。

本次没有发现产品源码实际执行外联、遥测或持久化源数据的行为。此项是测试证明范围问题，不代表已经发生隐私违规。

**类别　7**

---

# 其他反例及无发现项

以下为已经检查但没有独立形成缺陷的路径，避免将正确实现误报为问题。

## 1. 拆股数学方向

`src/core/split-audit.ts:22-36、110-125、166-177、306-314、330-337`。

| 项目 | 实际实现 | 结论 |
|---|---|---|
| 正向拆股 | `ratio=num/den` | 正确 |
| 历史价格因子 | `1/ratio` | 正确 |
| 历史成交量因子 | `ratio` | 正确 |
| 反向 1:5 拆股 | 价格因子 5，量因子 0.2 | 正确 |
| UNADJUSTED 观察价格 | `preMedianClose/postMedianClose` | 正确 |
| UNADJUSTED 观察成交量 | `postMedianVolume/preMedianVolume` | 正确 |
| SPLIT_ADJUSTED | 预期比值 1 | 正确 |
| 独立累计函数 | 顺序乘各价格、成交量因子 | 正确 |
| 无记录候选集 | 冻结的 12 项 | 正确 |
| 有记录价格相符、成交量反驳 | `SUSPECTED_ANOMALY` | 符合既定决定 |
| 无记录跳变 | 最多 `SUSPECTED_ANOMALY` | 正确 |

实际问题是多事件窗口隔离及确认依据，见 R-01、R-07。

## 2. 分配语义组合

`src/core/distribution-audit.ts:175-241`。

| 配置或输入 | 实际状态规则 | 结论 |
|---|---|---|
| Adj Close 为 UNKNOWN | INDETERMINATE | 正确 |
| Adj Close 为 PROVIDER_DEFINED | INDETERMINATE | 正确 |
| Dividends 语义 UNKNOWN | INDETERMINATE | 正确 |
| unknown_cash_distribution | INDETERMINATE | 正确 |
| return_of_capital | 独立显示并保持 INDETERMINATE | 正确 |
| 规范化后的普通现金与资本利得 | TOTAL 各计一次 | 正确 |
| 小额资本利得使多解释同时匹配 | TOTAL 匹配优先 | 符合既定决定 |
| 同日多笔明确普通分配 | 汇总一次 | 正确 |
| 不同观察区间的分配 | 按事件日期累计 | 正确 |
| 相同观察区间的不同日期 | 重复使用观察乘数 | R-03 |

没有发现产品对原始 Adj Close 再次执行调整并写回价格数据的路径。代码计算和比较乘数，没有修改原始行情。

## 3. 价格冲击、空窗口与零量

- `src/core/split-audit.ts:347-358、457-472` 对无记录候选设置了明确状态上限。
- 第 129–135 行在缺少价格比较时返回 `INDETERMINATE`。
- 前窗成交量中位数为零时，`ratioOrUndefined` 防止除零。
- 后窗成交量为零、前窗非零时，计算得到零比率，可以作为弱反证。
- 价格和成交量方向均没有反转。
- 单点窗口允许参与判断，错误确认风险见 R-07。
- 数据范围外、缺少前窗或后窗的拆股事件不会得到正常一致判定。

## 4. 数值解析与容差

`src/core/decimal.ts:3-47`、`src/io/csv.ts:313-334`、`src/ui/ProfilePanel.tsx:24-26`。

- 价格及分配金额从字符串直接构造 Decimal。
- 成交量和拆股分子分母从十进制整数字符串构造 BigInt。
- Decimal 精度为 28，有效舍入模式为 `ROUND_HALF_EVEN`。
- 本地 Python decimal 上下文也是 28 位 `ROUND_HALF_EVEN`。
- 除法使用 Decimal 运算，未发现先经 Number 解析价格再声称精确的路径。
- 相对容差使用 `.lte()`，边界包含在内。
- 预期值为零时，观察值同为零支持，否则残差为无穷。
- UI 的 `Number(raw)` 用于容差配置。Timeline 中 Number 转换用于绘图，未回流到数学判定。
- 负量、非整数成交量、零价及负价有拒绝路径。
- oracle 的候选对数计算使用 float，差异已计入 R-18。

## 5. 多 symbol、重复及乱序数据

- 拆股、分配、session 产品计算均按 symbol 分组。
- 价格和行动日期有排序步骤，正确格式的 ISO 日期可以按字符串比较。
- CSV 单元格使用 `trim()`，普通首尾空白会移除。
- symbol 大小写保持原样，`X` 与 `x` 被视为不同代码。指定规格没有要求强制合并，因此未作为缺陷。
- intraday 不同 UTC 偏移按实际时刻排序，对完全相同的时间戳按物理行号稳定排序。
- 合法重复 intraday 行会参与求和。由于规格没有定义同一时刻多 bar 是否必然重复，未直接将该行为认定为缺陷。
- 合法同日现金记录按金额合并，同样没有依据仅凭金额相同就判定重复。
- Python oracle 的跨 symbol 拆股累计问题见 R-18。

## 6. 大输入和 CSV 结构

`src/core/types.ts:110-116`、`src/io/csv.ts:180-275、437-456`。

| 项目 | 当前限制或行为 |
|---|---|
| 日线记录 | 100,000 |
| 公司行动记录 | 10,000 |
| Intraday 记录 | 250,000 |
| 单文件 | 25 MiB |
| 日线 symbol | 20 |
| 单独字段长度 | 未设置独立上限 |
| UTF-8 | fatal 解码 |
| 空白记录 | 跳过 |
| 多余未知列 | WARNING，忽略 |
| 行长度与表头不同 | RAGGED_ROW |
| 记录数超限 | TOO_MANY_ROWS，拒绝 |
| 字节数超限 | FILE_TOO_LARGE，拒绝 |

字节 API 在 UTF-8 解码前检查文件大小。UI 预览仍会先读取整个 `file.text()`，Worker 行数上限检查发生在解析之后。

未对极长字段和高负载情况下的浏览器资源消耗作动态验证，故不声称性能验收通过或失败。

## 7. 原始字节及报告确定性

`src/ui/App.tsx:108-133`、`src/worker/audit.worker.ts:122-148`、`src/io/export.ts:19-45`、`src/core/audit.ts:45-84、146-159`。

- Worker 通过 ArrayBuffer 接收原文件字节。
- SHA-256 使用原字节副本计算，没有基于重新编码后的 CSV 文本计算。
- `byteSize` 来自原始字节长度。
- `rowCount` 使用 `dataRowCount`，表示不含表头和空白记录的数据记录数，包括后续因字段验证失败而被拒绝的记录。
- 物理行号与记录数属于不同统计口径。
- BOM、CRLF、混合换行及合法引号内换行的实测结果正确。
- finding 采用分类、symbol、事件日期、首证据引用、code 和 hypothesis 排序。
- `Date.now()` 与随机请求 ID 仅用于 UI 请求身份。
- Worker 的当前时间仅写入 `createdAt`。
- 八个 fixture 重复执行的 findings 序列化均完全相同。
- 未发现产品代码导入 Python oracle。
- 未发现修改原始输入字节或将修复值写回源文件的路径。

来源身份与部分证据遗漏问题见 R-11 至 R-13。

## 8. 导出格式

`src/io/export.ts:82-115、119-159、184-244、267-329`、`src/ui/ExportPanel.tsx:13-24`。

- JSON 使用固定顺序的 `actionaudit.report/v1` 序列化结构。
- 四态分别计数，未发现黑箱总评分。
- HTML 为独立文档，包含内联样式及报告内容。
- CSV 使用 CRLF、字段引号包裹和内部双引号加倍。
- 已验证普通中文、引号、逗号和换行字段往返。
- 下载名从报告日期生成，不直接继承导入文件名。
- Blob URL 在下载后安排回收。

上述结论限于正常格式和实现结构。第六重点要求的完整注入安全判定未覆盖，不能将本项视为注入安全验收通过。

## 9. 外部网络及持久化

已检查产品源码、HTML、CSS、Worker、依赖声明及 Vite 配置。

- 没有在产品业务代码中发现主动调用 fetch、XHR、WebSocket、EventSource 或 sendBeacon。
- 没有发现产品业务代码使用 localStorage、sessionStorage、IndexedDB、Cache API 或 Cookie 保存源数据。
- 未见远程字体、CDN 资源、第三方分析 SDK。
- `index.html:10` 使用本地入口。
- `vite.config.ts:4-8` 配置本地预览和 ES Worker。
- PapaParse 依赖内部具有网络下载实现，但产品调用 `Papa.parse` 时传入本地文本，未启用下载模式。
- 页面导出通过本地 Blob 实现。

对生产构建的真实运行时零请求和零持久化未做独立动态证明。验收测试覆盖问题见 R-26。

## 10. Worker 状态与进度

- `audit.worker.ts:86-145` 的正常进度顺序为 `10、25、40、55、70、85、95`。
- 单次运行内进度单调。
- `App.tsx:55` 根据当前 requestId 过滤普通旧消息。
- `App.tsx:136-147` 取消时终止 Worker、清空请求身份并重新创建 Worker。
- Worker 普通 ERROR 响应使 UI 回到 profile。
- 处理函数捕获意外异常并构造 `AUDIT_FAILED`。
- 现有 Worker 取消单测仅验证预先收到 CANCEL 的情况。
- 异步读取阶段的并发身份问题见 R-20。
- 没有实际证明浏览器内所有取消时序及 Worker 异常后的恢复行为。

---

# 总评

## 一、严重度统计

| 严重度 | 数量 | 编号 |
|---|---:|---|
| P0 | **7** | R-01 至 R-07 |
| P1 | **13** | R-08 至 R-15、R-18 至 R-22 |
| P2 | **6** | R-16、R-17、R-23 至 R-26 |
| P3 | **0** | — |
| **合计** | **26** | |

其中包含两项明确标注的设计质疑 R-06、R-07，以及需要真实浏览器进一步验证调度条件的 R-20、R-21。

即使暂时排除两项 P0 设计质疑，仍有 **5 项已通过合成输入直接复现的 P0 核心问题**。

## 二、按七个重点归纳

| 重点 | 最终结论 |
|---|---|
| 1. 拆股方向 | 基础数学方向正确，连续拆股及与分配共同发生时存在核心错误 |
| 2. 分配双计 | 规范化独立金额的基本算法正确，存在观察区间重复累计和原始字段语义风险 |
| 3. 真实冲击 | 无记录封顶通过实测，有记录后仍存在启发式证据过度确认 |
| 4. UNKNOWN | 显式未知分配语义处理正确，输入过滤及部分默认口径存在错误升级 |
| 5. 追溯 | 字节哈希和基础物理行号处理正确，文件同名及关键行引用遗漏违反完整追溯要求 |
| 6. 导出 | 普通序列化格式检查无发现，注入安全性未完成专项验证 |
| 7. 隐私 | 产品源码静态检查无外联或持久化发现，生产运行时验收证明不完整 |

## 三、发布冻结决定

**不可进入发布冻结。**

直接阻断发布的理由如下。

1. **合法且完全正确的相邻拆股输入可以产生两条错误确认。**
2. **拆股与分配共同发生时，组合乘数没有正确处理。**
3. **两个事件可以重复使用同一价格观察区间，并同时获得一致结论。**
4. **缺失 session 标签和缺失分配金额的记录被删除后，剩余输入可以被错误验证为一致。**
5. **部分 finding 无法完整、唯一地返回产生结论的源文件哈希及物理行。**

这些问题直接影响项目书 §6.2–§6.5、§7.4、§11 和实施计划 §0 的验收要求。

建议冻结前优先修复 R-01 至 R-05，明确 R-06 的输入契约及 R-07 的确认标准，再完成 UNKNOWN 状态传递、来源追溯及回归测试补强。

## 四、尚未验证事项

- 真实浏览器生产构建的网络和持久化行为。
- HTML/CSV 注入专项安全验收。
- 已安装全部第三方依赖和传递依赖的完整代码审阅。
- 50,000 日线及 250,000 intraday 的浏览器端性能阈值。
- 极长字段条件下的实际内存消耗及界面响应性。
- 真实 Worker 的并发、取消、运行时异常及恢复时序。
- 不同浏览器引擎对高精度时间戳的行为一致性。
- `cash_dividend` 是否有额外且强制执行的供应商原始字段规范化契约。
- 完整 Vitest、Playwright 和生产构建验收流程。

本次结论基于冻结提交的实际代码和已完成的本地行为验证。八组 fixture 通过以及 1000 例无记录扰动未发生错误确认，均不能消除上述已经复现的发布阻断问题。
tokens used
134,687
