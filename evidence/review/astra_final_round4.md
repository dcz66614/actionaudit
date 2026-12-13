# P048 ActionAudit — T013 Round 4 定向复审报告

**总评：NO-GO，暂不可进入发布冻结。**

被审提交 `43f356b`，本轮发现 **P0 × 1、P1 × 2、P2 × 3、P3 × 0**。15 条复审项中，10 条 FIXED，5 条 PARTIALLY_FIXED，0 条 NOT_FIXED。

最重要的残余问题是 **K-01：ragged 行与未终止引号同时出现时，逐字段可靠性契约仍可失效**。本地 Worker 行为测试已经复现错误的 `CONSISTENT` 和 `CONFIRMED_INCONSISTENCY`。

现有回归测试全部通过，包括 301 项单元测试、28 项 R3 迁移测试和 11 项 fix-3 新增测试。上述缺陷位于既有测试未覆盖的组合面。

## 审查范围与证据口径

- 已核实 HEAD 为 `43f356b`。
- 阅读了 R3 报告、FIX3_REPORT、BUILD_LOG 末两节、有关源码及回归测试。
- 当前工作树未包含独立的 `PROJECT_BOOK.md` 和 `IMPLEMENTATION_PLAN.md`。冻结规格依据本地 `evidence/review/astra_output_round3.txt:839–1048` 保存的章节原文，以及 R3 各项裁定引用。未独立核对原始规格文件哈希。
- 全程使用本地合成数据，调用实际 CSV 解析器及 `handleAuditRequest`，检查 Worker 报告和 `validateAuditReportShape`。组合测试脚本置于 `/tmp`，没有修改项目源码、测试或受版本控制的文档。
- 项目实际枚举使用 `SUSPECTED_ANOMALY`。下文使用该名称，与冻结规格及源码保持一致。

---

# 一、逐条裁定表

为控制表格宽度，使用以下路径缩写。

| 缩写 | 当前源码或测试文件 |
|---|---|
| CSV | `src/io/csv.ts` |
| SPL | `src/core/split-audit.ts` |
| DIST | `src/core/distribution-audit.ts` |
| SES | `src/core/session-audit.ts` |
| AUD | `src/core/audit.ts` |
| VAL | `src/core/validate.ts` |
| EVD | `src/core/evidence.ts` |
| WRK | `src/worker/audit.worker.ts` |
| TYP | `src/core/types.ts` |
| A | `tests/unit/repro-r3-astra.test.ts` |
| C | `tests/unit/repro-r3-coordinator.test.ts` |
| F | `tests/unit/fix3-regressions.test.ts` |

测试评价中，**强**表示直接断言目标规格属性，**部分**表示断言覆盖目标属性的一部分，仍存在漏检可能。

| ID | 裁定 | 当前代码证据 | 回归测试位置与用例 | 理由 |
|---|---|---|---|---|
| M-01 | **FIXED** | CSV:170–172、201–205、223–226、528–536、543–573 | A:54、74 `second malformed field` 两变体；F:67 `two malformed fields are both unreliable` | tokenizer 保存全部错误索引，第二个畸形字段不再使用恢复值。F 为强断言，A 的非 CONSISTENT 断言较弱。 |
| M-02 | **FIXED** | CSV:198–217、593–598 | A:95 `a swallowed conflicting bar must not leave the session CONSISTENT`；F:80 `an unterminated quote yields one dropped record per swallowed line` | 被吞物理行分别生成全不可靠 dropped 记录。F 强断言行号及归属，A 有冲突对照。首行自身的独立错位问题归 K-01。 |
| M-03 | **FIXED** | WRK:230–235；AUD:155–158；SES:221–235、340–353、405–414、542–565 | A:129 `conflicting duplicate daily bars`；F:149 `a parse-dropped competing daily bar` | 解析及验证丢弃的日线均进入 session。双顺序、明确状态和 RowRef 均有强断言。 |
| M-04 | **FIXED** | CSV:433–440、469–481、799；WRK:187–208；SPL:785–803；EVD:121–127 | A:148 `an over-limit actions file`；F:173 `an unavailable prices file` | 整文件拒绝已传递至相关检查。A 只检查 missingEvidence 正则，F 检查明确状态、错误码及结构。逐行删除后的记录存在性另计 K-02。 |
| M-05 | **FIXED** | DIST:852–855、877–881 | A:170 `dropped cash row dated after the interval`；C:148 `dropped cash row after the interval` | 可靠日期用于 `(prevRow, exRow]` 筛选，两项均直接断言区间外仍 CONSISTENT。 |
| M-06 | **FIXED** | DIST:353–356、604–613、705–716；SPL:272–275 | A:192 `missingEvidence does not claim the row is certainly inside the interval` | 单条不可归属行动已改用 may-fall。原测试仅排除旧字符串，未正向断言新措辞。混合确定性分组另计 K-05。 |
| M-07 | **FIXED** | CSV:453–460、581–598 | A:214 `an unterminated lone quote counts as a data record`；F:195、209 `pure blank lines`、`an unterminated span` | 含错误的空记录不再被计数阶段忽略。计数和实际删除记录数均有强断言。 |
| M-08 | **PARTIALLY_FIXED** | CSV:525–527、593–604 | C:75、96 `extra leading cell`、`extra date-like cell`；F:54 `a ragged record marks every attribution field unreliable` | 普通多列、缺列已修；未终止引号无条件豁免列数错位，额外列仍可能被信任。见 K-01。 |
| M-09 | **FIXED** | DIST:485–489、965–992 | C:462 `theoretical cumulative breaks when an interval endpoint may be displaced`；C:210 `distribution confirmation downgrades to SUSPECTED` | 理论及观察累计链永久断裂，区间乘数仍用于本区间判断。累计测试只覆盖 TOTAL 理论值，观察链主要由代码核实。 |
| M-10 | **FIXED** | CSV:44、670–684；VAL:63–64、113–123、169–170；EVD:430–439 | A:234 `volume=-1 ...`；F:221、236 `split_num=-2`、`volume=+5 ... volume=5.0` | 可选符号整数进入 bigint，再由验证层判域违反。负量、负比例、正号、非整数均有规格断言。 |
| R-04 | **PARTIALLY_FIXED** | CSV:525–536；SES:518–534 | A:54、95；F:102 `a malformed session_date downgrades only its own symbol` | 普通畸形和吞行已覆盖，但 K-01 的错位 intraday 首行仍能使 X session 误 CONSISTENT。 |
| R-05 | **PARTIALLY_FIXED** | CSV:525–527；DIST:836–849、862–881 | F:125 `a dropped cash row with reliable symbol but unreliable date`；C:303 `unattributable dropped action row` | 普通区间传播、日期过滤和合成组已修；K-01 可令被删现金行错误排除 X。 |
| N-02 | **PARTIALLY_FIXED** | CSV:498–507、525–536、543–573；TYP:215–224 | C:345、366 `unterminated quote in the symbol field`、`malformed quote on the amount field`；F:54、67 | 日历合法性和多字段标记正常，组合错位仍直接违反归属可靠性契约。 |
| N-11 | **PARTIALLY_FIXED** | CSV:198–232、525–527、583–599 | A:95；C:388 `BOM + CRLF + quoted CRLF keep physical row numbers`；F:80 | 独立吞并行恢复成功。未终止记录自身存在已可证明的错位时仍错误保留身份，属于同一恢复契约。 |
| N-14 | **FIXED** | CSV:534–536、556–560；SPL:247–257；DIST:829–835 | A:74 `second malformed field (action_type) must not be trusted as known cash`；F:67 | 畸形 action_type 的恢复值不会再被识别为已知现金类型。额外列导致整体错位属于 K-01；未知类型的标志语义见 K-06。 |

### 裁定汇总

| 裁定 | 数量 | ID |
|---|---:|---|
| FIXED | 10 | M-01–M-07、M-09、M-10、N-14 |
| PARTIALLY_FIXED | 5 | M-08、R-04、R-05、N-02、N-11 |
| NOT_FIXED | 0 | — |

五条 PARTIALLY_FIXED 共用 K-01 根因，严重度统计只计一次。

---

# 二、归属可靠性矩阵抽查

## 2.1 输入构造与断言标准

使用与 `A:16–22` 一致的明确口径配置。

- `priceBasis=UNADJUSTED`
- `volumeBasis=UNADJUSTED`
- `adjCloseSemantics=TOTAL_RETURN_ADJUSTED`
- `dividendsFieldSemantics=ORDINARY_ONLY`

基础数据如下，X、Y 两个 symbol 分别构造相同对照。

| 基线 | 构造 | 实测基线 |
|---|---|---|
| S，记录型拆股 | 03-05 至 03-09 收盘 100、量 1；03-10 至 03-14 收盘 50、量 2；03-10 明确 2:1 拆股 | X、Y 均 CONSISTENT |
| H，无记录假设 | 同 S 的日线，移除有效拆股记录 | X、Y 均 SUSPECTED_ANOMALY |
| D，现金分配 | 03-09 Close=100、AdjClose=98；03-10 两者均为 100；现金分红 2 | X、Y 均 CONSISTENT |
| T，session | 03-10 日线 OHLC 全 50、量 2；regular bar 与之相同 | X、Y 均 CONSISTENT |

以下使用简写：

- `d` = `2026-03-10`，`o` = `2026-03-11`。
- `V` = `50,50,50,50,50,2`，用于 prices。
- `B` = `2026-03-10T10:00:00Z,regular,50,50,50,50,2`，用于 intraday。
- `C` = CONSISTENT，`I` = INDETERMINATE，`S` = SUSPECTED_ANOMALY，`F` = CONFIRMED_INCONSISTENCY。
- `p22`、`a4`、`i4` 分别表示相应角色文件的物理行号，Worker 使用 `role:fileName` 身份。
- 四项断言顺序为 **方向 / 作用域 / 措辞 / RowRef 与 missingEvidence**。
- `—` 表示该项不应产生降级证据，实际也未产生。对于 H，状态维持 S 仍须验证相关证据是否增加。

## 2.2 实测矩阵

| # | 组合及追加关键行 | 预期 | 实际结果及路径 | 四项断言 / 判定 |
|---|---|---|---|---|
| 01 | T，symbol 畸形 `"Y"z,d,B` | X、Y 均 C→I | X、Y 均 I，i4 may belong。CSV:223–226、536 → SES:527–534、425–434 | ✓✓✓✓ 正确 |
| 02 | T，日期坏 `X,bad,B` | X→I，Y 保持 C | X I 引 i4，Y C。CSV:498–507 → SES:527–534 | ✓✓✓✓ 正确 |
| 03 | T，双坏 `,bad,B` | 跨 symbol 全降 I | X、Y 均 I，引 i4，归属未知。SES:517–534、325–338 | ✓✓✓✓ 正确 |
| 04 | T，ragged 缺列 `Y,d,bad` | 全降 I | X、Y 均 I，引 i4。CSV:525–527、601–604 → SES:527–534 | ✓✓✓✓ 正确 |
| 05 | T，ragged 多列 `Y,d,B,extra` | 全降 I | X、Y 均 I，引 i4，未按 Y 精确归属。CSV:525–527 → SES:527–534 | ✓✓✓✓ 正确 |
| 06 | S+T，日线缺 symbol、日期命中 `,d,bad,50,50,50,50,2` | 两机制、两个 symbol 均 C→I | 四个检查均 I，均引 p22，may。SPL:239–246；SES:542–549 | ✓✓✓✓ 正确 |
| 07 | S+T，缺 symbol、日期窗口内但 session 不命中 `,o,bad,50,50,50,50,2` | S 双降，T 双保留 | 两个 SPLIT 为 I 引 p22，两个 SESSION 为 C。SPL:202–214、239–246；SES:542–549 | ✓✓✓✓ 正确 |
| 08 | S+T，缺 symbol、完整窗口外 `,2026-03-15,V` | S、T 均保持 C | 四个检查均 C，无误引。SPL:209–213；SES:545–548 | ✓✓—— 正确 |
| 09 | S+T，可靠 X、日期坏 `X,bad,V` | X 两检查降 I，Y 均保持 C | X SPLIT、SESSION 均引 p22，Y 无降级。TYP:265–267；SPL:240–245；SES:545–549 | ✓✓✓✓ 正确 |
| 10 | S+T，日线 OHLC 矛盾 `X,d,50,40,50,50,50,2` | X 两检查降 I，Y 不变 | X 两检查均 I，p22 确定覆盖；Y C。VAL:58–75 → WRK:54–73 → SPL:239–246、SES:542–549 | ✓✓✓✓ 正确 |
| 11 | D，现金缺 symbol、区间内 `,d,cash_dividend,2,,` | X、Y 均 C→I | 双 I，a4，may fall。DIST:836–849、877–881、705–710 | ✓✓✓✓ 正确 |
| 12 | D，现金缺 symbol、区间外 `,o,cash_dividend,2,,` | X、Y 均保持 C | 双 C，无降级证据。DIST:852–855、877–881 | ✓✓—— 正确 |
| 13 | D，现金日期坏 `X,bad,cash_dividend,2,,` | X→I，Y 保持 C | X I 引 a4，Y C。DIST:877–881、705–710 | ✓✓✓✓ 正确 |
| 14 | D，金额坏、归属可靠 `X,d,cash_dividend,bad,,` | X→I，确定覆盖 | X I，a4，`falls in the interval`；Y C。DIST:837–845、872–875、593–603 | ✓✓✓✓ 正确 |
| 15 | S+D，类型畸形 `X,d,"cash_"dividend,2,,` | X 两机制降 I，Y 不变 | X 两机制 I，引 a4；未将恢复值作为可靠现金类型。CSV:534–536、556–560；SPL:251–257；DIST:829–845 | ✓✓✓✓ 正确，合成组另见 K-03 |
| 16 | S+D，symbol 和类型均畸形 `"Y"z,d,"cash_"dividend,2,,` | 两机制跨 symbol 降 I | 四个检查均 I，引 a4，may。CSV:223–226、536；SPL:247–257；DIST:877–881 | ✓✓✓✓ 正确 |
| 17 | S+D，双坏拆股 `,bad,stock_split,,2,1` | 两机制跨 symbol 降 I | 四个检查均 I，引 a4，may。SPL:247–257；DIST:887–898 | ✓✓✓✓ 正确 |
| 18 | H，窗口内缺 symbol 拆股 `,d,stock_split,,2,1` | 两假设仍 S，增加归属不明证据 | 均 S，引 a2，may；仍有无记录断言。SPL:785–803、844–866、888–890 | ✓✓✗✗ **K-02** |
| 19 | H，窗口外缺 symbol 拆股 `,2026-03-15,stock_split,,2,1` | 两假设保持 S，不附加该删除行 | 双 S，无 a2。SPL:202–214、844–852 | ✓✓—— 正确 |
| 20 | H，验证删除 `X,d,stock_split,,-2,1` | X 保持 S，须说明存在不可用拆股记录 | X S，a2 确定落窗，同时称无拆股记录；Y S。VAL:113–123 → WRK:221–227 → SPL:785–803 | ✓✓✗✗ **K-02** |
| 21 | D，确定现金行与未知现金行同现，a4=`X,d,cash_dividend,bad,,`，a5=`,bad,cash_dividend,2,,` | X 两行分别确定/可能，Y 仅可能 | X I 引 a4+a5，统一 may；Y I 引 a5。DIST:353–356、593–603、705–710 | ✓✓✗✓ **K-05** |
| 22 | S+T，多出前导列且最后字段未闭合 `Y,X,d,50,50,50,50,50,"2` | X、Y 均降 I | X 两项仍 C，Y 两项 I，仅 Y 引 p22。CSV:525–527 → SPL:240、SES:545 | ✗✗✗✗ **K-01** |
| 23 | D，错位且未闭合 `Y,X,d,cash_dividend,2,,"bad` | X、Y 均降 I | X C，Y I；X 未引 a4。CSV:525–527 → DIST:877–881 | ✗✗✗✗ **K-01** |
| 24 | S，错位类型 `X,d,cash_dividend,stock_split,,2,"1` | 不能排除拆股，跨 symbol 降 I | X、Y 拆股均 C，错误排除为现金。CSV:525–527、556–560 → SPL:251–252 | ✗✗✗✗ **K-01** |
| 25 | S，无跳变的明确拆股矛盾，同时追加 #22 | X、Y 均 F→S | X 仍 F，Y S；X 声称窗口完整。CSV:525–527 → SPL:239–246、410–419、441 | ✗✗✗✗ **K-01** |

### 2.3 未终止记录首行专项

单独构造相同日线、两条有效 intraday 基准行，然后追加：

```csv
Y,2026-03-10,"bad
X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
```

| 场景 | 预期 | 实际 | 判定 |
|---|---|---|---|
| 只有首行未闭合，无尾部 | Y 降 I，X 保持 C | X C；Y I，引 i4，确定归属 | ✓✓✓✓ |
| 首行未闭合并吞下一行 | X、Y 均降 I | X I 引 i5；Y I 引 i4+i5 | 方向、范围、引用正确；Y 混合措辞见 K-05 |
| 两个畸形字段再加未闭合字段，尾部 CRLF | 首行及尾部均保守传播，未终止 issue 一条 | X I，引 i3+i4；只有一条 `PARSE_UNTERMINATED_QUOTE` | ✓✓✓✓ |
| 首行已经多出列，再遇未闭合字段，无尾部 | 首行整体不可靠 | X 保持 C，错误保留了 Y 身份 | K-01 |

实现路径为 `CSV:198–217、525–536、593–598 → SES:518–534`。

**专项结论：**正常对齐时首行的精确归属没有吸收被吞行，尾部完整保守传播。偏离①只在首行对齐仍然成立时安全。当前代码把所有未终止记录都视为可以保留前缀，范围过宽。

### 2.4 恢复值、验证标志及多检查传播

| 核查项 | 结论 | 证据 |
|---|---|---|
| 第二个畸形 symbol 的恢复值参与精确匹配 | 未发现 | CSV:534–547 逐错误字段排除；DIST:837–838 要求 symbol 和日期均可靠 |
| `"cash_"dividend` 恢复为已知现金类型 | 未发现普通 tokenizer 恢复值误用 | CSV:556–560、570；SPL:251–252 |
| 列错位造成表面合法的现金类型 | **有问题** | K-01，未终止分支豁免 ragged 保护 |
| 验证段日线、intraday 归属可靠 | 成立 | CSV:606–611、645–649、690–693；WRK:54–73 |
| 验证段 actions 三个字段可靠 | 成立 | CSV:750–764、696–711；WRK:221–227。必须先通过枚举、日期和 symbol 解析 |
| 未识别 action_type 的解析删除标志 | **有问题** | CSV:556–560 对任意非空文本置可靠，见 K-06 |
| 同一价格删除行同时命中 SPLIT 和 SESSION | 正常 | 矩阵 #06、#09、#10 |
| 同一类型不明行动同时命中 SPLIT 和 DISTRIBUTION | 正常 | 矩阵 #15、#16、#17 |

---

# 三、新代码面核查

## 3.1 Tokenizer 吞并传播

**结论：有问题，主要为 K-01。物理行追踪本身通过。**

### 行号与计数实测

| 输入情形 | dataRowCount | 已解析 | dropped 物理行 | 未终止 issue 锚点 |
|---|---:|---:|---|---|
| 文件首行即 `"bad`，后接 CRLF、CR 内容 | 0 | 0 | 无 | 1，整文件拒绝 |
| 正常表头，第一数据行未闭合，后接 CRLF、CR | 3 | 0 | 2、3、4 | 2 |
| 表头、有效数据行、未闭合行、两个被吞物理行 | 4 | 1 | 3、4、5 | 3 |
| 有效行、纯空白行、独立 `"` | 2 | 1 | 4 | 4 |
| 未闭合记录位于 EOF，无后续物理行 | 该记录计 1 | 0 个新增 | 首行自身 | 首行自身 |

相关实现：

- `CSV:115–125` 将 CRLF 计为一次换行，独立 CR/LF 分别计一次。
- `CSV:186–200` 正确推进引号内物理行。
- `CSV:210–215` 尾部分隔符不额外生成空的 EOF 物理行。
- `CSV:453–460、581` 对计数及处理采用一致的空记录判定。
- `CSV:593–598` 只生成首行 issue，逐个添加被吞 dropped 记录。
- `CSV:109–111` 多错误时未终止引号优先。

### rowCount 恒等式的适用范围

进入逐记录解析流程后，实测满足：

```text
dataRowCount = rows.length + droppedRows.length
```

该等式**不能无条件扩展到整文件拒绝**。

例如 `TOO_MANY_ROWS` 情形下，实际 `dataRowCount=10001`，`rows=[]`，`droppedRows=[]`。列结构拒绝也可能保留已统计的行数。对应 `CSV:453–481`。

这符合整文件拒绝时保留逻辑输入规模、避免虚构逐行删除事实的设计。建议将该例外写入计数契约。未另计缺陷。

表头未终止则由 `CSV:433–440` 直接整文件拒绝，未进入数据记录处理。该行为与数据区域未终止的处置应明确区分。

## 3.2 被删日线传播至 session

**结论：正常归属路径正确，组合错位受 K-01 影响。**

| 情形 | 实际结果 | 判定 |
|---|---|---|
| 50 日线在前、70 日线在后，intraday=50 | I，引被删第 3 行 | 正确 |
| 70 日线在前、50 日线在后 | I，引被删第 3 行 | 正确 |
| OHLC 矛盾行在前，有效行在后 | I，引被删第 2 行 | 正确 |
| 有效行在前，OHLC 矛盾行在后 | I，引被删第 3 行 | 正确 |
| 非数值竞争日线 | I，引用解析删除行 | 正确 |
| symbol 不可靠，日期命中 | 对相同 sessionDate 跨 symbol 降 I | 正确 |
| symbol 不可靠，日期不命中 | 保持原状态 | 正确 |
| 日期不可靠，symbol 可靠 | 只降该 symbol | 正确 |

代码证据：

- `VAL:70–93` 无效日线不会占用唯一键，首个有效行胜出。
- `WRK:215–235` 解析删除和验证删除汇入统一输入。
- `AUD:155–158` 两路 dropped 输入均传给 `checkSessions`。
- `SES:221–235` 对竞争日线直接判 I。
- `SES:340–353、405–414` 输出 `SESSION.DROPPED_DAILY_BAR`、原始行引用及日线歧义/缺失说明。

**关于降级方向的口径差异：**用户概括中包含 CONFIRMED→SUSPECTED，但 M-03 原裁定及 `docs/DATA_DICTIONARY.md:262` 明确要求竞争日线导致 session INDETERMINATE。此处采用更具体的 M-03 冻结裁定，两种顺序均 I 为正确行为。

## 3.3 文件级不可用

**结论：检查方向及报告结构正确，报告 limitations 存在 K-04。**

全部下列 Worker 结果都成功返回，`validateAuditReportShape` 均为空数组。

| 输入 | 验证 finding | 相关检查 | limitations |
|---|---|---|---|
| actions 10001 行 | `TOO_MANY_ROWS` | 无记录假设 S，明确 `no usable ... unavailable: TOO_MANY_ROWS` | 只称该文件存在解析或验证错误 |
| prices 字节 `FF` | `INVALID_UTF8` | SPLIT、DISTRIBUTION、SESSION 均 I；相关检查说明 prices 不可用 | 未区分整体拒绝和部分解析 |
| intraday 首行未闭合 | `PARSE_UNTERMINATED_QUOTE` | 不产生虚构 SESSION；其他检查正常 | 只称 intraday 解析不完整 |
| intraday 缺必要列 | `MISSING_REQUIRED_COLUMN` | 无 SESSION；保留验证结果 | 同上 |
| prices 21 个 symbol | `TOO_MANY_SYMBOLS` | 依赖检查均 I，明确 prices 不可用 | 称存在未命名的输入错误 |
| 只有超 symbol 限额的 prices | `TOO_MANY_SYMBOLS` | 只有验证发现，无可构造的业务事件 | 无具体文件级不可用说明 |

代码追踪：

- 解析拒绝码 `CSV:325、422、430、439、466、471、479、799`。
- 验证限额转不可用 `WRK:187–208`。
- 拆股假设文件级措辞 `SPL:785–803`、`EVD:121–127`。
- prices 不可用的证据 `SPL:420–424`、`DIST:690–695`、`SES:399–404`。
- 结构化不可用事实未传播至 limitations，见 `AUD:98–114、175`。

当前只有 prices 验证层具有 `TOO_MANY_SYMBOLS` 检查，见 `VAL:41–49`。actions 和 intraday 的超行数通常已经被解析层拦截，不能把 Worker 的通用分支存在视为所有角色均实际经过该验证分支。

## 3.4 带符号整数

**结论：本轮范围内正确。**

| 关键值 | 解析及验证结果 | 判定 |
|---|---|---|
| `volume=-0` | `0n`，无 `INVALID_VOLUME` | 正确 |
| `volume=+5` | `5n`，无验证错误 | 正确 |
| `volume=-2` | `-2n`，进入 `INVALID_VOLUME` | 正确 |
| `split_num=-2` | `INVALID_SPLIT_RATIO`，CONFIRMED | 正确 |
| `split_den=-1` | `INVALID_SPLIT_RATIO` | 正确 |
| `123456789012345678901234567891` | 完整 bigint，日线与 intraday 相同大整数时 SESSION 为 C | 正确 |
| `5.0` | `INVALID_NUMBER` | 正确 |
| `+` | `INVALID_NUMBER` | 正确 |
| `--5` | `INVALID_NUMBER` | 正确 |
| ` 5` | trim 后 `5n` | 符合已有 CSV 字段统一 trim 语义 |

代码证据：

- `CSV:44、633–636、670–684` 可选单个符号、数字及 64 字符界限。
- `VAL:63–64、113–123、169–170` 域检查。
- `EVD:430–439` 域违反属于确定性验证矛盾。
- `SES:122、148–152、189` 使用 bigint 聚合、字符串及 Decimal 比较。
- `SPL:340–341、669–670、750–751` 从 bigint 进入 Decimal。
- `src/core/decimal.ts:3–7` 使用 `new Decimal(value.toString())`，没有先转 JavaScript Number。

精度边界需要明确：bigint 存储、求和及文本输出保留整数精度，后续 Decimal 比率运算采用项目既定 **28 位有效数字**。不能将其描述为所有后续算术均具有无限精度。未发现本轮整数修改引入 Number 转换或整数溢出。

---

# 四、新发现

## K-01 — Ragged 多列与未终止引号组合使错误身份重新可信

**严重度：P0，发布阻断。**

**位置**

- `src/io/csv.ts:525–527、528–536、543–573、593–604`
- `src/core/split-audit.ts:239–257、410–419、441`
- `src/core/distribution-audit.ts:836–849、877–881`
- `src/core/session-audit.ts:518–534、542–549`

### 根因

当前实现为：

```ts
const alignmentUnreliable = detail?.swallowed === true
  || (cells.length !== header.length
    && detail?.tokenized?.unterminatedFieldIndex === undefined);
```

存在未终止字段时，整个列数不等条件被豁免。

未闭合引号可以解释后续分隔符被吞并导致的列数不足，却无法解释**已经在引号前出现的额外列**。当实际列数已经超过表头，固定索引提取出的 symbol、日期、类型仍可能只是错位文本。

### 本地行为复现 A：拆股及 session

使用矩阵 S+T 基线，在 prices 第 22 行追加：

```csv
Y,X,2026-03-10,50,50,50,50,50,"2
```

prices 有 8 列，该记录已经产生 9 个单元格，最后一个引号未闭合。

通过实际 Worker 审计，结果为：

| 检查 | 应有 | 实际 |
|---|---|---|
| X SPLIT | INDETERMINATE | **CONSISTENT** |
| Y SPLIT | INDETERMINATE | INDETERMINATE |
| X SESSION | INDETERMINATE | **CONSISTENT** |
| Y SESSION | INDETERMINATE | INDETERMINATE |

X 检查没有引用第 22 行，拆股 missingEvidence 甚至显示：

> The window and basis declarations are complete.

对照组只去掉额外的未闭合引号，保留相同的前导错位列：

```csv
Y,X,2026-03-10,50,50,50,50,50,2
```

四个检查全部正确降为 I，均引用第 22 行。

这证明增加一个解析错误反而恢复了确定性结论。

### 本地行为复现 B：错误 CONFIRMED

将上述基线的拆股后价格改为 100，保留明确 2:1 拆股，使未受删除影响时产生确定性矛盾。

追加同一未闭合错位行后：

- 期望 X、Y 均从 CONFIRMED 降为 SUSPECTED。
- 实际 X 仍为 **CONFIRMED_INCONSISTENCY**。
- Y 正确降为 SUSPECTED_ANOMALY。

### 本地行为复现 C：现金分配

矩阵 D 基线追加：

```csv
Y,X,2026-03-10,cash_dividend,2,,"bad
```

实际 X 分配仍 **CONSISTENT**，Y 为 INDETERMINATE。X 没有引用删除行。

### 本地行为复现 D：action_type 错位

矩阵 S 基线追加：

```csv
X,2026-03-10,cash_dividend,stock_split,,2,"1
```

实际 X、Y 拆股全部保持 CONSISTENT。代码将错位得到的 `cash_dividend` 视为可靠现金标签，直接排除了拆股传播。

### 本地行为复现 E：intraday 自身错位

X 日线和有效 regular bar 均为 50，追加：

```csv
Y,X,2026-03-10,2026-03-10T11:00:00Z,regular,70,70,70,70,"2
```

X SESSION 实际仍为 **CONSISTENT**。

### 规格依据与修复方向

PROJECT_BOOK §6.2、§6.3、§6.4、§6.5、§7.4，IMPLEMENTATION_PLAN §0，以及 M-08 的逐字段可靠性裁定。

至少应保证已超过表头列数的记录无条件全归属不可靠。未终止字段只能在前缀对齐仍成立时保留前缀可靠性。补齐上述五个 Worker 回归，并直接断言三标志、被删行 RowRef 和确切降级状态。

---

## K-02 — 已存在但被删除的拆股记录仍被描述成记录不存在

**严重度：P1，发布阻断。**

**位置**

- `src/core/split-audit.ts:785–803、844–866`
- `src/core/evidence.ts:119–127、212–239`
- `src/worker/audit.worker.ts:221–227`

### 输入和复现

使用矩阵 H 基线，actions 只有：

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
X,2026-03-10,stock_split,,-2,1
```

本地通过 Worker 运行，获得：

- `INVALID_SPLIT_RATIO`，验证结论 CONFIRMED。
- X 的 `SPLIT_LIKE_JUMP_NO_RECORD`，SUSPECTED。
- `SPLIT.DROPPED_ROWS` 正确引用 actions 第 2 行。
- 同一 finding 的反证却写：

> No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.

missingEvidence 同时声称：

> A corporate action record for the suspected split is missing.

这些陈述与实际输入冲突。记录明确存在，缺少的是有效拆股比例。

另以 `,2026-03-10,stock_split,,2,1` 运行，无法确定 symbol 的删除行也没有阻止绝对的无记录断言。

### 期望

依据 §6.2、§6.5、§7.4 和计划 §0：

- 可靠归属且已知为拆股的删除行，应说明已提供拆股记录但无法用于计算。
- 可能属于该窗口的未知归属行动，应说明无法确定是否存在适用记录。
- 只有输入和相关归属足以排除适用记录时，才能作确定的无记录陈述。

M-04 已经修复整文件拒绝分支，但未覆盖逐行删除这一独立通道。

---

## K-03 — action_type 不可靠时，合成分配组仍断言存在现金分配记录

**严重度：P1，发布阻断。**

**位置**

- `src/core/distribution-audit.ts:375–377、496–512、829–845`
- `src/io/csv.ts:534–536、556–560`

### 输入和复现

使用矩阵 H 的价格基线，actions 唯一数据行为：

```csv
X,2026-03-10,"cash_"dividend,2,,
```

本地 Worker 结果：

- `INVALID_CSV`。
- 拆股假设 S。
- 合成 DISTRIBUTION 为 I。
- `DIST.ACTION_RECORD` 引用 actions 第 2 行，observed 为：

```text
cashDividend=0, ordinary=0, capitalGain=0,
returnOfCapital=0, unknown=0
```

解释为：

> Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.

### 问题与期望

该行的 action_type 已被正确标为不可靠，实际无法确认它是现金分配。保守地将它纳入两条检查通道是正确的，但证据不能进一步断言其现金身份，更不能让全零聚合值看上去像已观测到的金额。

依据 §6.3、§6.5、§7.4 和计划 §0，应明确区分：

- 有可靠现金类型，但金额缺失。
- 行动类型未知，可能涉及现金分配。
- 未提供可用现金金额，无法计算。

建议对合成组增加来源分类，并在没有可靠现金记录时使用 unavailable/unknown 表述。

---

## K-04 — 整文件不可用事实在 limitations 中退化为普通解析错误

**严重度：P2。**

**位置**

- `src/core/audit.ts:98–114、136、175`
- `src/core/validate.ts:21–23、46–49`
- `src/worker/audit.worker.ts:161–165、187–208`
- `src/core/evidence.ts:394–411`

### 输入和复现

分别运行以下本地 Worker 输入：

1. actions 10001 行。
2. prices 含非法 UTF-8 字节 `FF`。
3. intraday 表头未终止或列不足。
4. prices 含 21 个不同 symbol。

前三类均仅返回类似下面的 limitation：

> File actions:actions had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.

第四类实际返回：

> At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.

`unavailableFiles` 已携带角色和错误码，但 `errorFileLimitations()` 只使用原始 issues。

### 期望

依据 §7.4 和 M-04 的文件级证据要求，limitations 应明确标出：

- 被整体拒绝的文件身份。
- 拒绝原因。
- 零可用记录。
- 因此未执行或受限制的检查。

验证 finding 已保留关键错误码，相关业务检查方向正确，因此列为 P2。intraday 不合成 SESSION 的决定可以保留。

---

## K-05 — 确定覆盖与可能覆盖混合时，所有删除行被统一描述为可能覆盖

**严重度：P2。**

**位置**

- `src/core/split-audit.ts:272–275、392–414、853–866`
- `src/core/distribution-audit.ts:353–356、593–623、705–724`
- `src/core/session-audit.ts:325–353、405–434`

### 输入和复现

矩阵 D 基线追加：

```csv
X,2026-03-10,cash_dividend,bad,,
,bad,cash_dividend,2,,
```

X 的实际结果为 I，正确引用两行，但 missingEvidence 为：

> 2 dropped action row(s) may fall in the interval (attribution unknown) ...

第 4 行的 X 和日期均可靠，能够确定落入区间，第 5 行才属于可能覆盖。

相同现象已在拆股混合输入以及未终止记录的 Y 首行与未知尾部组合中复现。

### 期望

依据 §7.4、计划 §0 和 `TYP:271–288` 的逐行确定性契约，将确定覆盖与可能覆盖分开描述，并分别关联对应 RowRef。

现有实现没有把未知行升级成确定覆盖，也没有遗漏 RowRef，属于证据精度退化，列 P2。

---

## K-06 — 未识别 action_type 的 reliableActionType 仍为 true

**严重度：P2。**

**位置**

- `src/io/csv.ts:556–560、570–573、696–711`
- `src/core/types.ts:215–224、241–249`
- `src/core/split-audit.ts:247–257`
- `src/core/distribution-audit.ts:829–835`

### 输入和复现

调用实际 `parseActionsCsv`：

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
X,2026-03-10,mistyped,2,,
```

返回的删除记录包含：

```json
{
  "code": "UNKNOWN_ACTION_TYPE",
  "symbol": "X",
  "exDate": "2026-03-10",
  "actionType": "mistyped",
  "reliableSymbol": true,
  "reliableDate": true,
  "reliableActionType": true
}
```

解析器的枚举检查已经拒绝该值，`noteDropped` 仅检查其非空及 tokenizer 清洁性。

### 期望

依据 §6.5、计划 §0 及逐字段可靠性契约，未通过正式 action_type 枚举解析的值应标为不可靠；如需保留原始标签用于诊断，应与可靠类型分开存储。

当前拆股、分配消费者仍通过已知类型集合二次判断，因此未观察到因此产生的错误确定性结论。该项属于结构化字段语义不一致，列 P2。

如果项目决定将 `reliableActionType` 定义为“原始文本可准确提取”，则需要同步修改类型契约及相关文档，明确区别于已验证的行动类型。

---

# 五、FIX3_REPORT §5 六项偏离裁定

| 偏离项 | 裁定 | 实现证据及理由 |
|---|---|---|
| ① 未终止记录保留前缀可靠性 | **部分满足** | CSV:525–536。正常对齐及真实吞并尾部测试通过；已多列的首行仍豁免错位保护，导致 K-01。 |
| ② M-09 在累计层断链 | **满足** | DIST:485–489、972–990。保留区间判断所需乘数，累计值在断裂后不再恢复；P9 降级方向保持。 |
| ③ intraday 不合成 session，验证整文件限额视为不可用 | **部分满足** | AUD:155–158；WRK:187–208。无分组时不虚构 SESSION 合理，验证限额正常识别；limitations 文件级事实不足，见 K-04。 |
| ④ rowCount 按吞并物理行计 | **满足，逐行处理范围内** | CSV:210–215、453–460、593–598。物理行、EOF、空记录对账正确。整文件拒绝需要明确例外。 |
| ⑤ 多 tokenizer 错误只发一条 issue | **满足** | CSV:109–111、223–226、534–536、593–598。全部错误字段独立标记，未终止错误优先，首行单 issue。 |
| ⑥ 日期作用域现金行使用 may-fall | **满足，单一确定性集合内** | DIST:877–881、353–356。可靠日期不能替代未知 symbol。混合确定性呈现问题见 K-05。 |

偏离中直接引入错误结论方向的是①的实现边界。

---

# 六、回归抽查

## 6.1 实际运行结果

全量运行：

```bash
npm test -- --no-cache
```

| 项目 | 结果 |
|---|---:|
| Test Files | 33 / 33 passed |
| Tests | 301 / 301 passed |
| Exit code | 0 |
| Duration | 19.14s |

首次受限环境运行出现 23 个失败，错误均涉及 `spawnSync python3 EPERM`。允许本地 oracle 子进程后，以相同命令重跑，全量通过。首次失败没有作为产品缺陷计入。

专项运行：

```bash
npm test -- --no-cache \
  tests/unit/repro-r3-astra.test.ts \
  tests/unit/repro-r3-coordinator.test.ts \
  tests/unit/fix3-regressions.test.ts
```

| 项目 | 结果 |
|---|---:|
| Test Files | 3 / 3 passed |
| Tests | 39 / 39 passed |
| Exit code | 0 |
| Duration | 1.14s |

## 6.2 AA-01 至 AA-08 精确状态集合

`tests/unit/audit.test.ts:75–84、88–126` 使用完整的 `category:status` 多重集比较，同时检查 summary、证据结构和 ID。

| Fixture | 预期精确集合 | 实际 | 错误 CONFIRMED |
|---|---|---|---:|
| AA-01 | SPLIT:CONSISTENT | 一致 | 0 |
| AA-02 | SPLIT:CONSISTENT | 一致 | 0 |
| AA-03 | SPLIT:SUSPECTED_ANOMALY | 一致 | 0 |
| AA-04 | DISTRIBUTION:CONSISTENT | 一致 | 0 |
| AA-05 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
| AA-06 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
| AA-07 | SESSION:SUSPECTED_ANOMALY | 一致 | 0 |
| AA-08 | SESSION:INDETERMINATE | 一致 | 0 |

**八组完全一致，错误 CONFIRMED 合计 0。** 独立 Python oracle 相关单测亦在重跑中全绿。

## 6.3 1000 扰动 Worker 路径

`tests/unit/worker.test.ts:138–179`：

- 固定种子 `20261213`。
- 循环构造 1000 组价格 CSV。
- 每次通过 `handleAuditRequest`，包含真实输入解析、验证、审计和报告生成。
- 每次要求存在 RESULT。
- 所有 SPLIT finding 状态限定在 SUSPECTED_ANOMALY 或 INDETERMINATE。
- 最后直接断言 `splitFindings > 300`。

实测通过，证明：

| 指标 | 结果 |
|---|---:|
| 输入案例 | 1000 |
| 错误 CONFIRMED | 0 |
| 错误 CONSISTENT | 0 |
| 实际检测数 | >300 |

测试没有打印精确检测总数，因此只报告已由断言证明的下界。

## 6.4 确定性序列化

| 属性 | 实现或测试位置 | 结论 |
|---|---|---|
| 同输入、配置、createdAt 字节一致 | `audit.test.ts:198–201` | 通过 |
| 改变 createdAt 仅改变对应行 | `audit.test.ts:204–213` | 通过 |
| findings 排序 | AUD:163–165；`export.test.ts:154–164` | 通过 |
| 连续 ID 分配 | AUD:163–165；`audit.test.ts:125–126` | 通过 |
| manifest 角色顺序 | AUD:117–120、171；`worker.test.ts:47` | 通过 |
| 顶层、summary、config、finding 键序 | `export.test.ts:82–121、140–152` | 通过 |
| undefined 可选键省略 | `export.test.ts:124` 起 | 通过 |

覆盖边界：现有 manifest 顺序测试直接断言 prices、actions 两角色。本轮临时 Worker 测试还逆序传入 intraday、actions、prices，实际报告按 prices、actions、intraday 排列。现有排序测试对完整排序比较器的各级 tie-breaker 并没有逐一构造独立反例。

## 6.5 repro-r3 迁移完整性

使用迁移前 Git 历史提取原始文件，与当前文件进行统一 diff：

```bash
git show c22fb1d^:evidence/review/repro-r3-astra.test.ts \
  | diff -u - tests/unit/repro-r3-astra.test.ts

git show c22fb1d^:evidence/review/repro-r3-coordinator.test.ts \
  | diff -u - tests/unit/repro-r3-coordinator.test.ts
```

两份文件的差异均只有开头新增两行迁移说明注释。

| 测试集 | 项数 | 断言迁移 | 运行结果 |
|---|---:|---|---|
| repro-r3-astra | 9 | 原样保留 | 9/9 |
| repro-r3-coordinator | 19 | 原样保留 | 19/19 |
| 合计 | 28 | 未弱化 | **28/28** |

**迁移没有弱化断言。** 原始断言自身仍存在证明力边界：

- A:67–70、88–90、111–112 一类 `every(status !== CONSISTENT)` 未统一要求 finding 非空或精确目标状态。
- A:162–166 文件不可用仅要求正则命中，未同时禁止其他证据作相反陈述。
- A:207–210 M-06 仅排除特定旧字符串。
- C:93、112 ragged 两项检查非 CONSISTENT，没有禁止错误 CONFIRMED。
- C:485–487 累计断链使用可选链，缺失 TOTAL interpretation 也可能通过 `toBeUndefined()`。

这些限制有助于解释 28 项迁移回归全绿时仍能发现组合问题。

## 6.6 fix3-regressions 11 项测试质量

| 位置 | 用例 | 评价 |
|---|---|---|
| F:54–65 | `a ragged record marks every attribution field unreliable` | **强**，直接检查标志和恢复值删除；仅普通 ragged |
| F:67–78 | `two malformed fields are both unreliable while a clean field stays reliable` | **强**，检查独立可靠性及未污染日期 |
| F:80–98 | `an unterminated quote yields one dropped record per swallowed line` | **强**，逐行号和归属检查；未覆盖多列首行 |
| F:102–123 | `a malformed session_date downgrades only its own symbol` | **部分**，Y 精确断言，X 仅检查非 C |
| F:125–145 | `a dropped cash row ... stays within its symbol` | **部分**，隔离目标正确，X 未精确断言 I |
| F:149–171 | `a parse-dropped competing daily bar ...` | **强**，状态、RowRef、歧义措辞 |
| F:173–191 | `an unavailable prices file still produces a report ...` | **强**，错误码、状态、结构及文件级说明 |
| F:195–207 | `pure blank lines are not counted but dropped records are` | **强**，对账删除记录和计数 |
| F:209–219 | `an unterminated span counts once per physical line it covers` | **强**，恒等式和精确数量 |
| F:221–234 | `split_num=-2 is a parsed domain violation` | **强**，明确域违反及 CONFIRMED |
| F:236–249 | `volume=+5 ... volume=5.0 ...` | **部分**，区分文法正确，+5 分支未直接检查 bigint 值 |

总体评价：**8 项强、3 项部分**。11 项均有实际规格目的，没有发现纯粹复制实现现状作为期望的测试。

---

# 七、已查无发现项

以下路径在本轮限定输入内已验证正常，可作为后续复审的稳定对照。

1. **普通多畸形字段**：第二个错误字段为 symbol、日期或 action_type 时，恢复出的猜测值均不会直接进入可靠身份。
2. **普通 ragged 行**：多列、缺列均能触发全归属不可靠。
3. **吞并尾部**：每个被吞物理行产生独立删除记录，首行身份不会缩小尾部传播范围。
4. **换行计数**：CRLF、独立 CR、独立 LF、EOF 无额外内容的结尾换行均正确。
5. **空记录**：纯空白记录排除，带错误的独立空引号记录计入。
6. **单 issue 优先级**：多 tokenizer 错误合并为单 issue 时，未闭合错误优先，全部污染字段仍标记。
7. **现金日期边界**：可靠日期排除区间外记录，前端点开区间与后端点闭区间保持。
8. **拆股窗口边界**：完整窗口之外的删除行不误降，短窗口跨度内保守降级。
9. **跨 symbol 隔离**：可靠 symbol 与未知日期组合只影响该 symbol。
10. **日线解析删除和验证删除**：两条路径均传播至同日 SESSION。
11. **重复日线顺序**：冲突双有效行的前后次序不会再翻转 session 结论。
12. **无效行不占唯一键**：首个有效行胜出，删除记录仍保留原始物理引用。
13. **累计断链**：价格端点不可靠时，理论和观察累计均保持 undefined。
14. **整文件 actions 超行数**：假设改述为无可用行动记录，文件错误码正确。
15. **prices 非法 UTF-8**：仍返回结构合法的报告，现有依赖检查全部 I。
16. **intraday 表头拒绝**：不合成不存在的 SESSION，保留验证 finding。
17. **验证整文件 symbol 限额**：Worker 正确识别为不可用输入，业务检查未恢复确定性。
18. **带符号整数与 30 位整数**：解析、域分类、bigint 聚合及字符串传递通过。
19. **AA 固定样本、1000 Worker 扰动、确定性序列化**：现有门禁全部通过。
20. **R3 迁移**：28 项原始测试无断言变更，迁移后全部通过。

本轮没有重新运行浏览器 e2e、性能门禁及浏览器竞态测试，未对这些范围给出新的通过结论。

---

# 八、总评与修复优先级

## 8.1 缺陷统计

| 严重度 | 数量 | ID | 发布影响 |
|---|---:|---|---|
| P0 | **1** | K-01 | 错误 CONSISTENT、错误 CONFIRMED |
| P1 | **2** | K-02、K-03 | 证据作出与输入事实冲突或无法证明的陈述 |
| P2 | **3** | K-04、K-05、K-06 | 文件级事实、混合确定性措辞及标志契约 |
| P3 | 0 | — | — |
| **合计** | **6** | | |

## 8.2 建议修复顺序

**第一优先级：K-01。**

收紧 `CSV:525–527` 的未终止记录对齐豁免，增加多列与未闭合引号的交叉测试。必须同时验证拆股的 C→I、F→S、分配降级、session 降级以及 action_type 错位。

**第二优先级：K-02、K-03。**

统一拆股记录存在性与现金记录存在性的证据生成逻辑，区分有效记录、已知存在但不可用、类型或归属不明、文件不可用、确实未找到记录。增加对完整 hypothesis、supportingEvidence、counterEvidence、missingEvidence 的联合断言。

**第三优先级：K-04、K-05、K-06。**

将 `unavailableFiles` 写入 limitations，将确定和可能覆盖的删除记录分开陈述，统一未知行动类型的可靠性标志语义。

## 8.3 发布裁定

**NO-GO。**

`43f356b` 的 fix-3 已经关闭大部分 R3 原始缺陷，现有 301 项单测全部通过，迁移完整性也成立。但 K-01 的实测结果直接违反 §6.5 的充分输入要求，同时影响三种业务检查，并能造成两种错误确定性方向。K-02、K-03 进一步表明删除行传播到达检查之后，报告证据仍可能超出输入能够证明的事实。

在 **K-01、K-02、K-03 修复并补入可复现的强断言回归之前，不满足 P0/P1=0 的发布冻结条件**。
