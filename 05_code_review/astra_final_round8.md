# ActionAudit T013 Round 8 定向复审报告

**审查结论：NO-GO，暂不进入发布冻结。**

被审版本为 `2b3cb6d`。fix-7 已消除 R7 的八个具体触发场景，但公式可证性全域仍有反例。其中，**未声明币种与已声明币种混用时，可以得到错误方向的确定性结论**，应优先修复。

| 指标 | 本轮结果 |
|---|---:|
| FIXED | 10 |
| PARTIALLY_FIXED | 1 |
| NOT_FIXED | 0 |
| P0 | 1 |
| P1 | 4 |
| P2 | 1 |
| P3 | 1 |
| 全量单测 | 462/462 |
| R7 迁移回归 | 16/16 |
| fix7 新增回归 | 17/17 |
| AA fixture 错误 CONFIRMED | 0 |

本轮只读审查仓库，补充行为测试在 `/tmp` 中运行，未修改项目源码、既有测试或规格。实际执行了 38 组补充 Worker 输入、1 组核心层缺金额输入，以及 5 组核心层跨区间计算检查。

**规格依据限制。** 工作树没有独立的冻结规格文件。本报告依据 R7 报告、`astra_final_round7.md` 保存的规格引用、历史报告和 `BUILD_LOG.md` 的协调员裁定，未独立核对规格哈希。特别是 G-01 的严重度依据本轮明确要求的公式可证性契约；若冻结规格另有明确的空币种继承规则，需要据原文重新裁定。

---

## 1. 逐条裁定

为便于阅读，下文采用以下文件缩写。所有源码行号均对应 `2b3cb6d`。

| 缩写 | 文件 |
|---|---|
| D | `src/core/distribution-audit.ts` |
| S | `src/core/split-audit.ts` |
| E | `src/core/evidence.ts` |
| A | `tests/unit/repro-r7-astra.test.ts` |
| C | `tests/unit/repro-r7-coordinator.test.ts` |
| F | `tests/unit/fix7-regressions.test.ts` |
| R6A | `tests/unit/repro-r6-astra.test.ts` |

### 1.1 裁定表

| ID | 裁定 | 代码证据 | 回归测试及证明力 | 理由 |
|---|---|---|---|---|
| H-01 | **FIXED** | D:479–511、521–525、576–580、693–698、739–744、789–791、819–830；E:258–281 | A:84 `cross-currency amounts do not prove a negative ordinary amount or numeric multipliers`；F:63 `withholds the derived ordinary amount and contradiction for a single mixed-currency group`；F:80 `retains D but withholds the multiplier…`。均检查实质属性，A 对乘数的否定断言稍窄 | 原始 USD 现金、EUR 资本利得触发已不能证明负值或输出跨币种理论乘数。同类金额聚合及空币种是独立通道，见 G-01、G-02 |
| H-02 | **FIXED** | D:505–508、576–580、737–787 | A:110 `a proven-negative group is not presented as a valid multiplier-1 event`；F:92 `retains a genuine zero…`；F:136 `reports every applicable joint blocker…`。正反对照有效 | 原始矛盾组联合证据已经显示双 unknown，合法零组仍保留数值 |
| H-03 | **FIXED** | D:464–498、698–711、804–814、833–842、945–950；E:276–281 | A:134 `a dropped split row does not make cash amounts possibly incomplete`；C:65、95、121、173、189，分别覆盖 C1、C2、C5、C4、C6；F:176–205 同日限定和区间措辞。有效 | 完整组不再继承他组或可靠拆股删行的金额限定 |
| H-04 | **FIXED** | S:852–889、909–923、947–995；E:122–131 | A:155 `A1: observed scopes the unknown to symbol attribution…`、173 `B: hypothesis does not call one off-date set the only dropped candidates`；F:246 `scopes off-date existence evidence to rows with unresolved symbol attribution`。F 同时检查日期与 RowRef，证明力较强 | 异日变体的 observed、解释、假设及缺失证据已收窄到真正未决的 symbol |
| H-05 | **FIXED** | S:237–262、281–312、435、1036 | A:192 `a dropped action row does not make price/volume medians incomplete`、206 `control: a dropped price row in the window does support the median claim`；F:230–244 `uses conditional median wording for a $kind split…`。覆盖两个调用点 | 行动输入与价格中位数输入已分开归因 |
| H-06 | **FIXED** | D:464–508、739–759、819–830、989–1006 | A:222 `cash and capital-gain totals stay provable when only the ROC amount is missing`；F:106 `preserves complete D and proves negative ordinary…`、126 `still proves a same-currency negative ordinary amount`、157–172 `attributes unknown totals…`。有效 | 可靠 ROC 删行不能再抹去现金与资本利得的可证矛盾，整体结论保持 I |
| H-07 | **FIXED** | D:387–388、612–623 | A:245 `H-07: certain-branch attribution-unknown clause names its rows`。直接验证子集身份 | certain 分支补入了对应删行身份 |
| H-08 | **FIXED** | D:624–678 | A:264 `H-08: two same-date other-date records are not described in the singular`；F:207–227 `uses plural clauses for multiple other-date rows…`。验证复数、动词及大小写 | 原始他日多行句式已修复，外围模板另有语法问题，见 G-07 |
| J-04 | **FIXED** | S:852–923、947–995；E:122–131 | R6A:234、253、268 的 A1/A2/B；A:155、173；F:246。覆盖异日排除和当日候选并存 | 可靠异日不再被当作事件日候选，未找到原契约的直接反例 |
| K-02 | **FIXED** | S:237–312、852–923、968–995、1036、1060–1063；E:122–138 | R6A:234–284、A:155–220、F:230–269，另有 C:142 `R7-C3 certain cash row dropped at split event date stays absent tier` | 本轮六档及中位数范围复核未见直接反例 |
| K-03 | **PARTIALLY_FIXED** | D:145–149、188–199、479–511、521–525、568–580、691–711、804–814；E:258–281 | `fix4-regressions.test.ts`:150、165；A:84–153、222–243；F:63–205。原测试验证了多个必要属性，但没有覆盖以下全域反例 | 空币种、类别内部跨币种合计、缺金额零代入、内部 interpretations 和未定类型对拆股因子的影响尚未完整处理 |

**裁定口径说明。** H-01 按原始明确异币种相减与联合乘数场景裁定 FIXED。G-01、G-02 对应此前未被该场景覆盖的输入维度。K-03 是全域公式契约，因此保留 PARTIALLY_FIXED。

### 1.2 FIX7_REPORT §4 独立核对

使用以下历史比较，分别检查两个提交。

```bash
git diff eca485c^ eca485c --numstat -- tests src
git diff 5184b0f^ 5184b0f --numstat -- tests src
git diff 5184b0f^ 5184b0f -- tests/unit/fix7-regressions.test.ts
git diff --stat 5184b0f 2b3cb6d -- src tests
```

核实结果如下。

| 检查项 | 结果 |
|---|---|
| `eca485c` 对既有 429 项单测的修改 | 无 |
| `eca485c` 新增 `fix7-regressions.test.ts` | 158 行新增，0 行删除 |
| `5184b0f` 对既有 429 项单测的修改 | 无 |
| `5184b0f` 对 fix7 回归文件的修改 | 116 行新增，4 行删除 |
| 删除的 `expect` 行 | 0 |
| R7 Astra 迁移文件 | 281 行，逐字节一致 |
| R7 Coordinator 迁移文件 | 206 行，逐字节一致 |
| `5184b0f` 到合并后 HEAD 的源码与测试差异 | 无 |
| `src/io/csv.ts` | 两次 fix7 提交均未修改 |

逐字比较也实际执行了以下操作，两次 `cmp` 均成功。

```bash
git show eca485c^:evidence/review/repro-r7-astra.test.ts \
  | cmp - tests/unit/repro-r7-astra.test.ts

git show eca485c^:evidence/review/repro-r7-coordinator.test.ts \
  | cmp - tests/unit/repro-r7-coordinator.test.ts
```

fix7-2 删除的四行分别是 `runWorker` 的原函数签名、两条内联价格数据和固定 DISTRIBUTION 类别过滤。新版本将这些值参数化，默认行为保持一致。

**裁定：§4「断言改写为零」属实。**

### 1.3 FIX7_REPORT §5 五项偏离与细化

| 项目 | 判断 | 独立核查 |
|---|---|---|
| ① 币种冲突时 interpretations 置空 | 原始场景成立，存在其他通道遗漏 | D:578–580 实际构造四个 `{kind, matches:false}` 对象。`distributionAmount`、理论乘数及残差均缺省。D:255、789–791、866–868、1241–1246 和 E:258–268 可安全消费。类别内部金额聚合仍不安全，见 G-02 |
| ② 异日变体断言事件日无记录 | 成立 | S:656–664 的有效行动锚定先于无记录假设。S:866–872 将未提供、不可用、当日被删、当日候选置于异日变体之前。ragged 行不会被误作为可靠异日证据 |
| ③ DROPPED_ACTION 区间级改述 | 成立，措辞仍可更精确 | D:833–842 明确指向 observation interval。完整组不再被说成本组有未知追加金额。ROC-only 情形建议进一步明确未知的是全部分配记录金额，而非特指 TOTAL 理论的 D |
| ④ e2e 噪声不入提交 | 成立 | 两个提交的文件差异没有重生成的截图或 T012 计时日志，只有修复日志、审查材料、源码与回归文件等预期变化 |
| ⑤ Oracle EPERM | 本轮独立复现并排除 | 沙箱首跑 439 通过、23 失败，均涉及 `spawnSync python3 EPERM`。获准在沙箱外运行同一命令后 462/462 通过。没有引入 preload 或源码变通 |

另有一项报告自述需要纠正。FIX7_REPORT:20 将“现金等于资本利得”描述为 D=0，和实际公式不一致。D:158–168 中 `TOTAL = ordinary + capitalGain`。当现金 3、资本利得 3 时，ordinary=0，TOTAL D=3。F:92–104 也正确断言了 D=3，真正的 D=0 对照是 03-12 的纯 ROC 组。详见 G-06。

---

## 2. 公式可证性矩阵

### 2.0 测试约定

除复用原始 R7 用例外，补充 Worker 测试以 F:6–60 的配置和请求结构构造。

```csv
symbol,date,open,high,low,close,adj_close,volume,currency
X,2026-03-09,100,100,100,100,98,1,USD
X,2026-03-13,100,100,100,100,100,1,USD
```

行动表头如下。

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
```

默认配置为 UNADJUSTED、TOTAL_RETURN_ADJUSTED、INCLUDES_CAPITAL_GAINS，观测乘数为 0.98。

矩阵简写如下。

- `C` 表示 cash_dividend，`G` 表示 capital_gain_distribution。
- `R` 表示 return_of_capital，`U` 表示 unknown_cash_distribution。
- `×` 表示使用 `bad`、负值等输入导致该行被删。
- 未注明时日期为 2026-03-10，币种为 USD。
- `I`、`S`、`CST`、`F` 分别表示 INDETERMINATE、SUSPECTED、CONSISTENT、CONFIRMED。
- 当前代码中的 SUSPECTED 枚举实际为 `SUSPECTED_ANOMALY`，见 `src/core/types.ts:4`。本报告沿用仓库实际枚举。

### 2.1 币种冲突与四个公式呈现面

| 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
|---|---|---|---|
| 1A 原始 H-01，10 日 C2 USD、G3 EUR，11 日 C4 USD；负值矛盾 | 不证明负值 | D:479–508、819–830，无 `DIST.FIELD_SEMANTICS_CONTRADICTION`，无 `derivedOrdinary=-1` | 正确 |
| 1B 同一输入，普通金额 | 普通金额不可计算 | D:693–708、E:278，`ordinary=not computable (conflicting currencies)` | 正确 |
| 1C 同一输入，联合 D 和乘数 | 冲突组 D 未知，第二组可保留 D=4，两个乘数均未知 | D:737–744，`2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown` | 正确 |
| 1D 同一输入，interpretations | 不存在跨币种 D 合计或有效理论乘数 | D:578–580，四种解释金额、乘数、累计理论值均缺省 | 正确 |
| 1E 同一输入，原始分类金额与币种 | 原始 2、3 可分别保留，须能辨明各自币种 | D:693–697 显示 `cashDividend=2`、`capitalGain=3`；D:968 仅显示 `Conflicting currencies (EUR, USD)`，没有金额到币种的对应关系 | **有问题，G-02** |
| 1F 单日 C2 USD、G3 EUR | 无跨币种普通金额、假设期望、匹配或资本利得机制判决 | D:255、576–583、789–791、879–910；E:258–281。仅保留观测 0.98，结论 I | 正确 |
| 1G 10 日 C2 USD，11 日 C4 EUR | 两组 D 可计算，区间乘数不可比较 | D:739–762，`D=2, multiplier=unknown`、`D=4, multiplier=unknown`，解释点名冲突 | 正确 |
| 1H C2 空币种、G3 EUR，价格 EUR | 共同计价基础未证，不能证明负值 | D:481–486、522–525 跳过空币种，实际 `derivedOrdinary=-1` | **错误，G-01** |
| 1I C2 空币种、G1 EUR，价格 EUR | 无继承依据时不能确定匹配 | D:316–328，`total-distribution expectation 0.98`，实际 CST | **错误，G-01** |
| 1J C4 空币种、G1 EUR，价格 EUR | 无继承依据时不能确定不一致 | D:330–367，`total-distribution expectation 0.96`，实际 F | **错误，G-01** |
| 1K C2 USD、G3 EUR、C×，11 日 C4 | 金额缺失及币种冲突分别说明 | D:750–762、966–1006，同时出现 `marked ex-date amounts are unknown` 与 `Conflicting currencies prevent comparing amounts with prices.` | 正确 |
| 1L C2 USD、G3 USD | 负值矛盾照常生成 | D:505–508、819–830，`cashDividend=2, capitalGain=3, derivedOrdinary=-1`，I | 正确 |
| 1M 同日 C2 USD、C3 EUR、G1 USD | 不产生跨币种现金合计 | D:145–149、414、693，实际 `cashDividend=5` | **错误，G-02** |
| 1N 同日分别构造 G2 USD+G3 EUR、R2 USD+R3 EUR、U2 USD+U3 EUR | 各类均须在同币种内聚合 | D:414–417、695–697、804–814，分别输出 `capitalGain=5`、`returnOfCapital=5`、`unknown=5` | **错误，G-02** |
| 1O ORDINARY_ONLY，C2 USD、C3 EUR | 普通金额也不能跨币种合计 | D:500、510、694，实际 `ordinary=5`；E:278 显示 `ordinary 5` | **错误，G-02** |

**核心层累计链检查。** 在冲突区间之后追加 03-16 的完整事件，实测当前冲突区间四种理论累计值缺省，后续正常区间没有从 1 重启。观测累计值仍为 0.98，因为只使用可比的价格调整因子。D:1236–1246 的行为正确。

### 2.2 被否定理论与有效零组

| 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
|---|---|---|---|
| 2A 原始 H-02，10 日 C2，11 日 G3 | 10 日正常，11 日理论被否定 | D:737–767，`03-10: D=2, multiplier=0.98`、`03-11: D=unknown, multiplier=unknown`，点名 11 日否定 | 正确 |
| 2B C3、G3，同日 | ordinary=0，TOTAL D=3 | D:158–168、500、742–744；F:92–104 显示 `D=3, multiplier=0.97` | 代码正确，报告口径见 G-06 |
| 2C 独立 ROC1 完整组 | TOTAL D=0，乘数 1 | F:92–104、D:158–168、742–744，`D=0, multiplier=1` | 正确 |
| 2D 10 日 G3、11 日 G4 | 两组均否定，均不得显示有效理论事件 | D:505–508、739–740、763–767，两个 `D=unknown, multiplier=unknown`，使用复数 `ex-dates` | 正确 |
| 2E 单日 C2、G3 | 可陈述真实负值推导，无理论匹配 | D:257–268、576–580、819–830，`ordinary=-1`、`derivedOrdinary=-1`，无 MATCH，I | 正确 |
| 2F 10 日 C×、11 日 C2+G3、12 日 C4 EUR | 缺金额、理论否定、币种冲突同时披露 | D:750–785；F:136–154，三个原因均存在，12 日 D=4、乘数 unknown | 正确 |
| 2G 10 日 C2+G3 EUR、11 日 G3、12 日 C× | 10 日不得证明负值，11 日可证明，12 日金额未知 | D:505–508、739–767，三个组均双 unknown，否定只点名 11 日 | 正确 |
| 2H ORDINARY_ONLY，C2、G3 | 不生成 INCLUDES 否定 | D:428、500–508，ordinary=2，TOTAL D=5，无专属 contradiction | 正确 |
| 2I 核心层单日 C2、G3 | 有效解释不得把已否定理论当作可用 D | D:188–199、578–580，四种 `distributionAmount` 仍为 `-1, 2, 5, 2`，乘数缺省 | **内部证明力缺口，G-04** |

这里需要区分两件事。保留负值推导用于解释矛盾合法；向核心 API 消费方提供没有有效性标志的理论金额则需要更严格的契约。

### 2.3 ROC、现金、资本利得及未知类别

| 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
|---|---|---|---|
| 3A C2、G3、R× | 负值可证，不出现现金与资本利得一致性无法核实句，整体 I | D:473–498、505–508、819–830、989–1006；实际 `derivedOrdinary=-1`，无错误一致性句 | 正确 |
| 3B C2、G3、C× | 仅现金总额未知，资本利得 3 保留 | D:989–1006，`the cash total is unknown because dropped rows may add to the cash total`，无 contradiction | 正确 |
| 3C C2、G3、G× | 仅资本利得总额未知 | D:989–1006，`the capital-gain total is unknown` | 正确 |
| 3D C2、G3、mistyped | 四类均可追加，不能证明负值 | D:464–498，四个 coverage 均不完整，`the cash and capital-gain totals are unknown` | 正确，拆股因子另见 G-05 |
| 3E Worker 输入 C2、G 空金额 | 验证删行并归因 | `validate.ts:133–136`、D:945–950，C2 保留，G 删行，附 usable-only | 正确 |
| 3F 核心层可用 C 缺金额、G3 | 现金总额及 ordinary 未知，不能显示确定的 0 和 -3 | D:145–149、469–470、500、693–694、942–944，实际 `cashDividend=0, ordinary=-3, capitalGain=3`，同时称现金未知 | **错误，G-03** |
| 3G 10 日 C2+R×、11 日 C4 | 可证 D、逐组乘数保留，联合比较受限 | D:739–759，`D=2, multiplier=0.98` 和 `D=4, multiplier=0.96`，解释 `Other distribution amounts are unknown.` | 正确 |
| 3H C2、G3、U× | 未知分配类别独立影响，原负值可证 | D:476–498、505–508，`derivedOrdinary=-1` 保留，无现金类一致性未知句 | 正确 |
| 3I 10 日 C2、11 日仅 R× | 11 日全部分配金额未知，现金+资本利得投影可为零 | D:473–498、691–698、739–759，11 日 `D=0, multiplier=1`，其 ACTION_RECORD 为 `amounts unknown` | 在 D 明确定义为现金+资本利得时成立 |
| 3J 10 日 C2、11 日仅 U× | TOTAL 投影不受 U 影响，UNKNOWN_COUNTED 不可计算 | D:158–168、188–199、476–498，联合 TOTAL 为 0，但内部 UNKNOWN_COUNTED 留有确定金额 | **部分错误，G-04** |

**关于 usable-only 数值。** `C2、G3、C×` 在 Worker 报告中仍会出现 `ordinary=-1`，但同一记录和假设均明确限定为 usable records only，且没有据此证明原始语义矛盾。按本轮保留可用行小计的裁定，这一呈现可接受。核心层可用记录本身缺金额时不具备同样的限定，属于 G-03。

### 2.4 逐类别完整性与限定隔离

| 场景及关键输入 | 契约预期 | 实际路径与陈述 | 判定 |
|---|---|---|---|
| 4A C2、R1、C× | ACTION_RECORD 和假设有限定，ROC 无限定 | D:698–711、812–814；E:280；F:176–194，分别为是、是、否 | 正确 |
| 4B C2、R1、R× | ACTION_RECORD 与 ROC 有限定，假设无限定 | 同上，分别为是、是、否，受影响对象正确 | 正确 |
| 4C 10 日 C2，11 日 C× | 10 日任何本组限定均不出现 | D:464–498、698–711、833–842、945–950；C:65。10 日 `D=2`，他日另行说明 | 正确 |
| 4D C2 与可靠 stock_split 删行 | 金额保持完整，拆股因子未知 | D:1093–1097、571–572、844–853；E:280。`the split factor is unknown`，无金额限定 | 正确 |
| 4E 日期可靠但 symbol 不可靠的异日 C× | 不能追加本组 | D:440–443、464–465、1141–1145；C:95。明确排除本日 | 正确 |
| 4F 日期不可靠且 symbol 为 X 的 G× | 保守波及 X 的可达日期 | D:464–470、1141–1145，出现资本利得未知 | 正确 |
| 4G 日期可靠、symbol 可靠、同类 C× | 精确作用于 C | D:464–476，现金 coverage 不完整，其他三类不变 | 正确 |
| 4H 日期可靠、类型不可靠 | 同日四类均可追加 | D:467–476，`!row.reliableActionType` 对四类成立 | 正确 |
| 4I 日期可靠、类型可靠为 R | 不能追加 C、G、U | D:467–498，仅 ROC coverage 不完整 | 正确 |
| 4J 同组完整，区间只有其他可能归属的日期 | 本组不加限定，区间保持保守 | D:464–465、518–519、755–758，`Dropped distribution records leave the interval incomplete.` | 正确 |

### 2.5 中位数样本、存在性、行身份

拆股补充样本使用 03-10 前后价格从 100 跳至 50，成交量从 1 至 2。窗口外对照补齐前后各 5 条价格，避免短窗口边界产生歧义。

| 场景 | 契约预期 | 实际路径与陈述 | 判定 |
|---|---|---|---|
| 5A 价格完整，仅行动行被删 | 不断言中位数输入不完整 | S:281–307、435、1036；A:192。`The corporate-action input for the window is incomplete.` | 正确 |
| 5B certain 落窗价格删行 | 保留确定性样本缺失句 | S:292–300；A:206。`window medians were computed from incomplete input` | 正确 |
| 5C symbol 或日期不确定的价格删行 | 条件措辞 | S:292–300；F:230–244。`window medians may rest on incomplete input` | 正确 |
| 5D 完整十条价格窗口之外，追加 2025-01-01 价格错误行 | 不影响该窗口 | S:205–212、237–245。未出现对应 `SPLIT.DROPPED_ROWS` | 正确 |
| 5E 记录检查与无记录假设检查 | 两处措辞一致 | S:435、1036 共用 `droppedWindowEvidence`；F 两项参数化测试实际通过 | 正确 |
| 5F H-04 A，03-09 symbol 不可靠拆股行 | 排除事件日，仅 symbol 未决 | S:872–879、912–920。`no split record for the event date; symbol attribution of off-date dropped row(s) undetermined` | 正确 |
| 5G H-04 B，可靠 03-09 拆股删行、symbol 不可靠 03-06 拆股删行 | 两条通道分开，不能称 03-06 是所有候选 | S:858–879、947–963；A:173。存在 OFF_DATE_DROPPED_SPLIT，原错误 `only` 消失 | 正确 |
| 5H 03-06 symbol 不可靠拆股行，03-09 symbol 可靠的 mistyped 行 | 未决 symbol 日期只列 03-06 | S:865、873–879、885–889；F:246。UNKNOWN 的 RowRef 仅 `actions:actions.csv:2`，03-09 单列 | 正确 |
| 5I 上述异日行再加当日 mistyped | 回落标准 unknown | S:864–872、912–923。`split record existence undetermined`，引用当日候选，异日证据保留 | 正确 |
| 5J 异日行再加 ragged 行 | 不得使用 ragged 行的表面日期排除事件日 | `csv.ts:575–584`、S:861–872。`split record existence undetermined`，引用 RAGGED_ROW | 正确 |
| 5K symbol 不可靠、日期可靠 | 只断言日历事实 | S:885–889，`has a date inside the judged window range` | 正确 |
| 5L symbol 与日期双可靠的他日行 | 确定窗口措辞可保留 | S:885–887，`falls in the judged window` | 正确 |
| 5M certain 现金删行与 attributionUnknown 并存 | 后者须有自身身份 | D:612–623、A:245，`Additional dropped cash-type record(s) with attribution unknown (…)` 带对应身份 | 正确 |
| 5N 他日多条 certain、uncertain 和未知类型行 | 复数与大小写一致 | D:624–678；A:264、F:207–227。`cash records … are`、`cash-type records … are not records`、`rows … have unknown type` | 正确 |

#### 异日证伪为什么成立

本轮专门检查了出现“事件日没有记录”所需的先决条件。

1. S:656–664 从可用行动记录中匹配 `(previous.date, current.date]` 内的有效拆股。
2. S:866–872 对未提供文件、不可用文件、确定当日拆股删行优先分档。
3. S:861–865 只有可靠日期且不同于事件日的行才可排除。
4. `csv.ts:575–584` 对字段数不匹配、被吞行及未终止引号位置施加可靠性限制。
5. S:1060–1063 无记录假设仍最多为 SUSPECTED。

在本轮可构造的上述路径中，没有出现可用当日拆股记录或可能当日记录仍被断言不存在的反例。

### 2.6 同 finding 内证据互斥扫描

| 交叉场景 | 同 finding 实际证据 | 判定 |
|---|---|---|
| 不同日期的币种冲突组 × 联合区间 × 真实负值组 × 缺金额组 | D:739–785、819–830。10 日不可比较，11 日理论被否定，12 日缺金额。联合项三个原因全部存在，负值证据只在其所属组出现 | 正确 |
| ROC 不完整 × 负值矛盾 × 一致性句 | D:505–508、819–830、989–1006。存在 `derivedOrdinary=-1`，没有现金与资本利得总额未知句，I | 正确 |
| 完整组 × 联合区间 × DROPPED_ACTION × missingEvidence | D:833–842、945–950。完整组 D=2，未知项指向其他 ex-date 和区间 | 正确 |
| 币种冲突 × 同类金额聚合 | 同一 finding 同时存在 `Conflicting currencies (EUR, USD) prevent comparing amounts with prices.` 和 `cashDividend=5` | **错误，G-02** |
| 核心层金额缺失 × 已确定普通金额 | `cashDividend=0, ordinary=-3` 与 `the cash total is unknown` 同现 | **错误，G-03** |
| 类型未定行动删行 × 已知拆股 × 剥离乘数 | 类型未定行可能为拆股，但仍呈现 `distribution multiplier after stripping the in-interval split factor 1.96` | **错误，G-05** |
| 未提供或不可用行动文件 × 无记录结论 | `audit.ts:121–143`、S:866–872、927–945、E:131–138 分开陈述未提供、不可用、可用而缺记录 | 本轮未见互斥 |

### 2.7 结论方向与整体完整性等价性

#### 结论方向

| 输入类别 | 实际结论 | 判断 |
|---|---|---|
| 明确币种冲突 | I | 正确 |
| 现金或资本利得不完整 | I | 正确 |
| ROC-only 删行且负值可证 | I | 正确，恢复负值证据没有误升 |
| 已否定 INCLUDES 理论 | I | 正确 |
| 无记录拆股异日 unknown | S | 正确 |
| 无记录拆股并存当日未知候选 | S | 正确 |
| 可靠日期被 ragged 破坏 | S 或 I | 正确 |
| 空币种现金与 EUR 金额混用，金额恰好匹配 | CST | **G-01** |
| 空币种现金与 EUR 金额混用，金额不匹配 | F | **G-01** |

D:588–590 与 S:189–193 的显式降级函数没有被 fix-7 改写。未发现新增呈现分支直接导致升级。G-01 的问题来自比较资格判定本身。

#### 四类 OR 与修复前整体完整性的等价性

本轮独立读取了 `eca485c^` 的 D:464–473，旧逻辑为以下四类集合的并集。

- 本日确定现金类型删行。
- 本日或日期未知的归属不确定现金类型删行。
- 可靠本日、类型未知删行。
- 日期和类型均未定的删行。

新逻辑位于 D:464–498。对任意已经进入 `droppedAffecting` 的行 \(r\)，记：

\[
B(r,d)=\neg r.reliableDate\ \lor\ r.exDate=d
\]

对于类别 \(c\)：

\[
T(r,c)=\neg r.reliableActionType\ \lor\ r.actionType=c
\]

则：

\[
\mathrm{droppedUnknown}(c,d)
=\exists r:\ B(r,d)\land T(r,c)
\]

D:1093–1097 已经排除了可靠拆股类型。`csv.ts:611–614` 保证可靠类型必须属于合法枚举。因此进入现金候选集合的行，只要类型可靠，就必定属于四个现金类别之一。类型不可靠时四个 \(T(r,c)\) 都成立。

所以：

\[
\bigvee_c\mathrm{droppedUnknown}(c,d)
=\exists r:\ B(r,d)
\]

这与旧四子集并集等价。四类可用行缺金额的 OR 也等价于旧的 `!entry.actions.every(action => action.cashAmount !== undefined)`。

| 边界 | 旧逻辑 | 新逻辑 |
|---|---|---|
| 日期可靠、他日、类型可靠 | 不追加 | 不追加 |
| 日期可靠、他日、类型不可靠 | 不追加 | 不追加 |
| 日期不可靠、类型可靠 | 追加 | 仅追加对应类别 |
| 日期不可靠、类型不可靠 | 追加 | 四类均追加 |
| symbol 不可靠、同日可靠 | 可能追加 | 按类型追加 |
| 可靠拆股类型 | 在此集合外 | 在此集合外 |
| 合法现金类别的可用行缺金额 | 不完整 | 对应类别不完整 |

**结论：在解析器与验证器可产生的合法数据结构内，未发现整体 `amountsComplete` 的等价性退化。** 新旧逻辑的差别在于逐类别证明精度，而非整体完整性方向。

---

## 3. 回归抽查

### 3.1 AA-01 至 AA-08 精确集合

实际运行了 `tests/unit/audit.test.ts`。其第 76–83 行为精确期望集合，第 113–117 行对完整 finding 多重集合排序后使用 `toEqual`，可以发现额外 finding，而非仅检查某条预期是否存在。

| Fixture | 期望 | 实际 | 错误 CONFIRMED |
|---|---|---|---:|
| AA-01 | SPLIT:CONSISTENT | 一致 | 0 |
| AA-02 | SPLIT:CONSISTENT | 一致 | 0 |
| AA-03 | SPLIT:SUSPECTED_ANOMALY | 一致 | 0 |
| AA-04 | DISTRIBUTION:CONSISTENT | 一致 | 0 |
| AA-05 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
| AA-06 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
| AA-07 | SESSION:SUSPECTED_ANOMALY | 一致 | 0 |
| AA-08 | SESSION:INDETERMINATE | 一致 | 0 |

**正确，8/8，错误 CONFIRMED 为 0。**

### 3.2 实际单测结果

全量命令：

```bash
npm test -- --no-cache
```

第一次在沙箱内执行：

```text
Test Files  4 failed | 41 passed (45)
Tests       23 failed | 439 passed (462)
Error: spawnSync python3 EPERM
```

获准解除该执行限制后，原命令重跑：

```text
Test Files  45 passed (45)
Tests       462 passed (462)
Duration    21.80s
```

另行执行定向测试：

```bash
npm test -- --no-cache \
  tests/unit/repro-r7 \
  tests/unit/fix7-regressions \
  tests/unit/audit.test.ts
```

```text
Test Files  4 passed (4)
Tests       53 passed (53)
Duration    1.90s
```

其中：

| 测试文件 | 项数 | 结果 |
|---|---:|---|
| repro-r7-astra | 10 | 全绿 |
| repro-r7-coordinator | 6 | 全绿 |
| fix7-regressions | 17 | 全绿 |
| audit | 20 | 全绿 |

#### 17 项新增回归的证明力

| 覆盖内容 | 数量 | 判断 |
|---|---:|---|
| 单组明确币种冲突 | 1 | 正向检查不可计算表达和负值矛盾禁用，有效 |
| 组内可比而区间币种冲突 | 1 | 检查 D 保留、乘数禁用，有效 |
| 真实零组和完整联合比较 | 1 | 精确检查 2、3、0 三个 D 及对应乘数，有效 |
| ROC 删行、完整 D 与可证负值共存 | 1 | 同时检查证据和 I，有效 |
| 同币种负值 | 1 | 检查完整 `derivedOrdinary=-1`，有效 |
| 三重联合阻断原因 | 1 | 精确检查组别、原因和禁止比较句，有效 |
| 现金、资本利得、未知类型三种删行 | 3 | 检查未知类别和无错误 contradiction，有效 |
| 同日现金与 ROC 两种限定 | 2 | 同时检查三个呈现位置，有效 |
| 区间级 DROPPED_ACTION | 1 | 检查区间措辞及异日说明，有效 |
| 他日多行两类引导方式 | 2 | 对复数和大小写有效 |
| 有记录、无记录两种 may-fall 价格 | 2 | 对两个调用点有效 |
| 异日 unresolved symbol 集合 | 1 | 同时验证引用身份、日期和措辞，有效 |

17 项都验证了实际规格属性。未覆盖的关键维度是同类混币、空币种继承、可用行金额缺失的核心 API、内部 `distributionAmount` 有效性，以及类型未知行对拆股剥离公式的影响。

### 3.3 K-01 对齐不退化

| 抽查 | 测试位置 | 结果 |
|---|---|---|
| 末列未终止引号、字段数相等 | `repro-r5-coordinator.test.ts:79`，Q1 | X 降级到 I，Y 保持 CONSISTENT |
| 早引号，字段数小于表头 | `repro-r4-astra.test.ts:163`，F | 未误采用表面前缀 |
| 字段数大于表头 | `repro-r5-coordinator.test.ts:88`，Q2 | X、Y 均降级 |
| 可靠前缀的 CONFIRMED 降级 | `repro-r5-coordinator.test.ts:159`，Q17 | 仅相关 symbol 降级 |

代码依据为 `src/io/csv.ts:575–584、594–614`。

```ts
const alignmentProvable =
  detail?.swallowed !== true && fieldCount === header.length;
```

并且字段索引必须严格小于 `unterminatedFieldIndex`。

**正确。fix-7 没有修改 csv.ts，对齐判定未退化。**

### 3.4 确定性序列化

本轮验证了两个层次。

- `audit.test.ts:198–213` 原有测试使用同一 createdAt 两次独立运行，并检查时间变化只影响相应输出位置。
- 38 组补充 Worker 测试分别运行两次，将报告时间统一为同一个固定值，再调用 `serializeReport` 比较完整字符串，全部字节一致。后者验证除时间注入之外的整个输出路径。

| 维度 | 代码证据 | 判断 |
|---|---|---|
| finding 排序 | `audit.ts:55–70、215` | 明确比较 category、symbol、日期及引用 |
| ID 分配 | `audit.ts:72–74、216` | 排序后按索引分配 |
| manifest 顺序 | `audit.ts:167–170、222` | 角色顺序和文件名确定 |
| 输出键序 | `src/io/export.ts:52–110`；`export.test.ts:86–110` | 显式构造并有回归 |
| 四个类别 | D:473–476 | 固定调用顺序 |
| 币种集合 | D:968 | 输出前使用 `sort(compareText)` |
| 异日日期名单 | S:873–875 | 去重后排序 |
| 他日分组 | D:376–385 | 明确按日期排序 |
| 理论否定日期 | D:505–508、1114、1213–1216 | 基于确定的组别顺序 |
| 行身份列表 | D:387–388、1128–1147 | 相同输入按确定迭代顺序生成 |

**正确，未发现 fix-7 新呈现引入非确定性。**

### 3.5 性能门禁证明力

检查了 `tests/privacy/perf.spec.ts` 和 `scripts/gen-perf-data.mjs`。

| 项目 | 代码证据 | 结论 |
|---|---|---|
| 50k daily | perf.spec.ts:99–112 | manifest 精确要求 50000 行，限额 5000ms |
| 250k intraday | perf.spec.ts:114–128 | manifest 精确要求 prices 2500、intraday 250000，限额 8000ms |
| 植入异常 | gen-perf-data.mjs:38–51；perf.spec.ts:70–73、124 | 250k 组植入价格 100→50，要求可见 SPLIT finding |
| 50k 异常 | gen-perf-data.mjs:27–35 | 均一价格样本，没有植入异常，因此该组没有要求 SPLIT finding |
| 三次尝试 | perf.spec.ts:84–96 | 保存每次原始耗时、负载和 min，按最小值判限 |
| 防止仅运行价格文件 | perf.spec.ts:49–70 | 等待各输入完成映射，计时后再验证各 role 行数 |

**原有 R-25 门禁未退化。** 250k 的异常断言使用可见 SPLIT 类别，并没有精确锁定植入日期和比例。当前场景只有一个刻意植入的拆股样式跳变，具有实际证明力。

但需要明确，此门禁没有覆盖大量分配行动和删行。

D:1199–1206 对每个 group 调用 `buildCheck`。D:460–476 在每次调用中再次遍历 cluster 全部组，并针对每组重新过滤删行。设同一区间有 \(g\) 个组、\(d\) 个相关删行，则这里的最坏扫描量包含：

\[
O(g^2d)
\]

此外，D:1107–1110 为每条可确定删行调用 `groups.some`，本身也存在组别与删行的乘积扫描。

四种类别数量是常数，但参与分类的行集合不是常数。fix7 之前已经存在嵌套组别分类，当前实现没有消除该复杂度。既有性能门禁没有行动文件，无法证明这部分性能。

本轮没有重新执行浏览器性能测试，也没有测得违反冻结时限的实际样本。故此处记录为**已确认的复杂度与覆盖限制**，不另报实际性能超限。FIX7 提交保留的日志也不足以独立重建协调员当次三次原始 attempts。

---

## 4. 新发现

### G-01 · P0 · 未声明币种参与确定性公式及结论

**位置**

- `src/io/csv.ts:797、814`
- D:479–486、500、505–508、521–525、576–583、316–367
- E:258–281

**触发条件**

价格使用 EUR，其他配置采用上述完整声明。

```csv
symbol,date,open,high,low,close,adj_close,volume,currency
X,2026-03-09,100,100,100,100,98,1,EUR
X,2026-03-13,100,100,100,100,100,1,EUR
```

分别执行三组行动数据。

```csv
X,2026-03-10,cash_dividend,2,,,
X,2026-03-10,capital_gain_distribution,3,,,EUR
```

```csv
X,2026-03-10,cash_dividend,2,,,
X,2026-03-10,capital_gain_distribution,1,,,EUR
```

```csv
X,2026-03-10,cash_dividend,4,,,
X,2026-03-10,capital_gain_distribution,1,,,EUR
```

**期望行为**

根据 §6.3、§6.5、§7.4 和计划 §0 的公式可证性要求，未声明金额的币种如果没有明确继承依据，就不能证明它与 EUR 金额、EUR 价格共享计价基础。

**本地行为测试**

通过 `handleAuditRequest` 导入以上数据，读取 DISTRIBUTION finding。

| 输入 | 实际输出 |
|---|---|
| 空币种 2，EUR 3 | `cashDividend=2, capitalGain=3, derivedOrdinary=-1` |
| 空币种 2，EUR 1 | `CONSISTENT`，`total-distribution expectation 0.98` |
| 空币种 4，EUR 1 | `CONFIRMED_INCONSISTENCY`，`total-distribution expectation 0.96` |

后两项还出现：

> The distribution inputs and semantics declarations are complete.

**根因**

`subtractionCurrencies` 和区间 `currencies` 都忽略 undefined。集合中只有 EUR 时，程序直接获得比较资格，没有证明未声明行也采用 EUR。

`docs/DATA_DICTIONARY.md:125、139` 表明 currency 是可选字段。可选不自动证明继承规则。当前源码及核查到的规格引用没有提供这种规则。

**严重度依据**

本轮已实际得到正反两个方向的确定性结论，符合用户给出的 P0 定义。

**修复优先级：第一。** 建议先明确币种继承契约，区分全部未声明、部分未声明、明确一致及明确冲突。至少不能让部分未声明的金额在没有可证继承政策时直接进入确定性结论。

---

### G-02 · P1 · 分类金额在币种门禁之前已经跨币种相加

**位置**

D:145–149、414–417、462–463、479–500、510、693–697、804–814；E:278–280。

**触发条件**

```csv
X,2026-03-10,cash_dividend,2,,,USD
X,2026-03-10,cash_dividend,3,,,EUR
X,2026-03-10,capital_gain_distribution,1,,,USD
```

同样将前两行替换为资本利得、ROC 或 unknown_cash_distribution，可触发对应类别问题。

**期望行为**

根据 §6.3、§6.5、§7.4 和 K-03，原始金额可以按币种分别陈述，跨币种的类别总和不能呈现为单个确定数值。

**本地行为测试**

通过 Worker 分别运行四类混币和 ORDINARY_ONLY 对照。

| 类别 | 实际错误输出 |
|---|---|
| cash_dividend | `cashDividend=5` |
| capital_gain_distribution | `capitalGain=5` |
| return_of_capital | `returnOfCapital=5`，另有 `DIST.RETURN_OF_CAPITAL observed=5` |
| unknown_cash_distribution | `unknown=5` |
| ORDINARY_ONLY 的 cash_dividend | `cashDividend=5, ordinary=5` |

同一 finding 还会说明：

> Conflicting currencies (EUR, USD) prevent comparing amounts with prices.

报告没有给出分类金额和币种之间的对应关系。即便原始 H-01 的两个不同行类型没有同类相加，输出的币种集合也不能证明哪个金额属于哪个币种。

**根因**

`amountOf` 先按 `actionType` 过滤，再直接 `sumDecimals`。D:479–486 的币种判断发生在聚合之后。ORDINARY_ONLY 还可经 D:510 绕过普通金额的可比性表达。

**修复建议**

按类别和币种共同建模。只有该类别自身可比时，才生成单一类别总额。不可比时保留分币种原始数值和 RowRef，并禁止相关派生普通金额。

---

### G-03 · P1 · 核心层可用记录缺金额仍被零代入，形成相互矛盾的证据

**位置**

D:145–149、464–471、500、510–511、691–711、942–944、989–1006。

**触发条件**

直接调用公开核心函数 `checkDistributionEvents`，提供同日两条 CorporateAction：

```text
cash_dividend             cashAmount = undefined
capital_gain_distribution cashAmount = 3
```

配置为 INCLUDES。

**期望行为**

依据 §6.3、§7.4 和 K-03，现金总额未知，资本利得 3 可证，普通金额未知。不得把缺失现金当作零。

**本地行为测试**

本轮直接运行核心 API 的结果：

```text
cashDividend=0, ordinary=-3, capitalGain=3,
returnOfCapital=0, unknown=0
```

同一对象的 `missingEvidence` 同时包含：

> A cash distribution record is missing its cash amount.

> Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 since the cash total is unknown because a usable record is missing its cash amount.

**根因**

D:148 对缺金额使用 `?? new Decimal(0)`。虽然类别完整性会识别缺失，D:510 的 `ordinaryComputable` 没有要求金额完整，D:698 的限定也只考虑被删行。

**可达性说明**

正常 Worker 流程中，`validate.ts:133–136` 会首先把此类记录作为验证失败处理。因此本次明确确认的是核心 API 证据契约缺陷，尚未证明可经正常 CSV Worker 路径得到同一未限定的错误结论。

**修复建议**

将可用行本身的金额缺失传递给分类金额和普通金额的呈现条件，单独区分零、缺失、可用行小计。

---

### G-04 · P1 · theoryBroken 阻止了乘数，却仍向核心消费方返回不可证的 distributionAmount

**位置**

D:43–44、158–168、188–203、576–580、1036–1042。

**触发条件**

核心层使用两组现金可见记录：

```text
2026-03-10 C4、G3，同日另有可靠 C 删行
```

以及：

```text
2026-03-10 C4、G3，同日另有可靠 U 删行
```

另以 C2、G3 的已否定理论作对照。

**期望行为**

§6.3、§7.4、K-03 要求按公式真正使用的分量控制确定性金额。现金总额可能追加时，不能将当前可用小计作为完整 D。U 未知时，依赖 U 的 UNKNOWN_COUNTED 解释不能获得完整 D。

**本地行为测试**

直接读取 `checkDistributionEvents(...).interpretations`。

| 输入 | ORDINARY_ONLY | TOTAL | DOUBLE_COUNT | UNKNOWN_COUNTED |
|---|---:|---:|---:|---:|
| C4、G3、C× | 1 | 4 | 7 | 4 |
| C4、G3、U× | 1 | 4 | 7 | 4 |
| C2、G3，理论已否定 | -1 | 2 | 5 | 2 |
| 核心层 C 缺金额、G3 | -3 | 0 | 3 | 0 |

上述场景所有理论乘数均缺省，累计理论链也正确断开。但 `distributionAmount` 是确定的 Decimal，既没有有效性标记，也没有“仅可用记录小计”限定。

**根因**

D:191 在 `theoryComputable` 判断之前无条件生成 `distributionAmount`。D:578–580 仅对明确币种冲突提供真正缺省的金额。

**影响范围**

当前报告层 MATCH/MISMATCH 消费路径会检查乘数，因此上述错误金额没有全部泄漏至最终 JSON 报告。不过 `DistributionCheck` 的直接消费方能够读到不可证的确定值，属于核心公式证明力缺口。

**修复建议**

分别定义每一种解释的金额依赖和语义有效性。完整性不满足时令 `distributionAmount` 缺省；如需保留诊断小计，应使用含义明确的独立字段。

---

### G-05 · P1 · 类型不可靠行动删行没有传播至拆股剥离公式

**位置**

D:544–572、720–735、1093–1097、1149–1163；S:247–259；E:263–265。

**触发条件**

```csv
X,2026-03-10,cash_dividend,2,,,USD
X,2026-03-10,mistyped,1,,,USD
X,2026-03-10,stock_split,,2,1,USD
```

使用前述观测乘数为 0.98 的价格数据。

**期望行为**

根据 §6.2、§6.3、§6.5、§7.4 及逐字段可靠性契约，不可靠的 action_type 可能是现金类，也可能是拆股类。只要可能还有被删拆股因子，就不能将已知 2:1 因子当作完整因子积。

**本地行为测试**

Worker 输出的假设文本包含：

> distribution multiplier after stripping the in-interval split factor 1.96

并生成：

```text
DIST.SPLIT_FACTOR_STRIPPED
observed = 1.96
```

同一 finding 的 DROPPED_ACTION 已引用：

```text
UNKNOWN_ACTION_TYPE at actions:actions.csv:3
```

该 finding 保持 INDETERMINATE，但是剥离乘数表现为确定数值。

**根因**

S:247–259 对类型不可靠行保守地认为它可能影响拆股窗口。分配侧 D:1093–1097 将其划入 `cashDropped`，而 `splitDropped` 只接纳可靠、已识别的拆股类型。

D:571 于是得到 `splitFactorUnknown=false`，已有拆股因子积被视为完整。

**修复建议**

将类型不确定的行动行同时传递给所有可能依赖该类型的公式，确保两类作用域分别使用可靠日期和 symbol 判断。保留原始 `mObserved`，完整剥离结果应标未知。检查相应观测累计链是否需要同步断开。

---

### G-06 · P2 · FIX7_REPORT 对真实零组的定义与实际公式不符

**位置**

- `05_code_review/FIX7_REPORT.md:20`
- D:158–168、500、742–744
- F:92–104

**报告表述**

> 真实零组（现金=资本利得）保留 D=0。

**本地行为测试**

```csv
X,2026-03-10,cash_dividend,2,,,USD
X,2026-03-10,capital_gain_distribution,2,,,USD
X,2026-03-11,cash_dividend,3,,,USD
```

实际：

```text
cashDividend=2, ordinary=0, capitalGain=2
2026-03-10: D=2, multiplier=0.98
```

这符合 §6.3 的解释公式：

\[
ordinary = cash-capitalGain
\]

\[
D_{\text{TOTAL}} = ordinary+capitalGain = cash
\]

F:92–104 中真正的 D=0 来自只有 ROC 的 03-12 组。

**裁定**

程序与测试正确，修复报告和本轮请求中沿用的示例口径错误。这个差异容易导致下一轮引入错误的零值断言。

**修复建议**

修正文档，将 ordinary=0 与 TOTAL D=0 分列说明。无需改动当前正确的公式测试。

---

### G-07 · P3 · 修复后的他日子句外围仍混用单复数

**位置**

D:833–842、945–950。

**触发条件**

只有一条确定现金删行，例如：

```csv
X,2026-03-10,cash_dividend,2,,,USD
X,2026-03-10,cash_dividend,bad,,,USD
```

**本地行为测试**

实际 `missingEvidence` 为：

> 1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash amounts for 2026-03-10 are unknown.

`falls` 与 `were` 在同一主语下不一致。DROPPED_ACTION 也有同类表达。

**期望行为**

依据 §7.4 的证据可读性要求，单数记录使用 `row … falls … was dropped`，复数记录使用 `rows … fall … were dropped`。

H-08 原始针对的其他日期记录子句已经修复，本项属于其外围的独立模板问题。

---

## 5. 已查无发现项

以下路径本轮已经核实，后续可保留作为回归基线。

1. **明确异币种的现金与资本利得相减。** 原始 H-01 反例已消除。
2. **明确币种冲突时 interpretations 的 undefined 消费。** MATCH、MISMATCH、资本利得 verdict 及理论累计链未发现缺省金额回落为零的路径。
3. **被否定理论在 INTERVAL_JOINT 中作为有效零事件。** 原反例已消除。
4. **同币种负值及双负值的有效证据。** 数值、所属日期、理论否定原因正确。
5. **仅 ROC 删行时恢复负值矛盾。** 事实恢复没有导致 INDETERMINATE 误升。
6. **可靠日期排除本组、日期不可靠保守扩大。** 四类现金覆盖符合最小作用域。
7. **ACTION_RECORD、ROC、假设文本三处 usable-only 限定。** 已按各自依赖范围隔离。
8. **异日 symbol 未决集合。** observed、hypothesis、explanation、missingEvidence 和引用范围在检查场景内一致。
9. **当日候选与异日候选并存。** 能回落标准 unknown。
10. **未提供、不可用、被删行动文件的区分。** 本轮没有发现直接互斥陈述。
11. **两处中位数输入证据。** 行动删行、certain 价格删行、may-fall 价格删行和完整窗口外对照均正确。
12. **H-07 和 H-08 原始子集身份与复数表达。**
13. **整体金额完整性旧、新逻辑等价性。**
14. **AA-01 至 AA-08、K-01、R7 迁移及既有断言完整性。**
15. **确定性排序、ID、manifest、JSON 键序及新增呈现。**
16. **原有性能门禁限额及 min-of-3 机制。** 不包含大量行动组和删行的性能证明。

---

## 6. 总评与修复优先级

| 严重度 | ID | 数量 |
|---|---|---:|
| P0 | G-01 | 1 |
| P1 | G-02、G-03、G-04、G-05 | 4 |
| P2 | G-06 | 1 |
| P3 | G-07 | 1 |
| **合计** | | **7** |

### 建议 fix-8 分组

**第一优先级 — G-01、G-02，统一金额计价基础。**

先确定空币种继承规则，再将可比性检查前移至各类别聚合阶段。避免分类合计、普通金额、理论 D 和最终结论使用不同的币种资格标准。

**第二优先级 — G-03、G-04，统一公式分量完整性。**

覆盖 Worker 与核心 API。每个派生金额都应能区分完整值、可用行小计、未知值以及已被语义否定的解释。保留可证的独立分量。

**第三优先级 — G-05，补齐类型不可靠行的拆股因子传播。**

统一拆股审计与分配审计对未知行动类型的可能性判断，并覆盖已知拆股和不确定拆股候选并存时的剥离结果与累计链。

**第四优先级 — G-06、G-07，纠正公式说明和外围模板。**

保留现有真实零组测试，同时补充“普通金额为零、TOTAL D 非零”的明确对照。

性能方面，建议保留现有 50k/250k 门禁，另外测量包含大量同区间 ex-date 与被删行动行的输入，并保存原始 attempts。当前没有证据证明该路径已违反时间限额。

### 最终裁定

**NO-GO。**

fix-7 的 462 项单测全部通过，R7 原始缺陷修复有效，测试迁移及断言完整性也得到独立确认。当前阻止冻结的主要原因是金额可比性仍有确定性结论反例，以及辅助公式和核心返回值仍存在证据超出可证明范围的路径。

按照 P0/P1 均为零方可冻结的标准，建议完成 fix-8 后再进行定向复审。
