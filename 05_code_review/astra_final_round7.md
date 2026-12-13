# 1. 逐条裁定表

为便于定位，以下使用文件缩写。

| 缩写 | 文件 |
|---|---|
| D | `src/core/distribution-audit.ts` |
| S | `src/core/split-audit.ts` |
| E | `src/core/evidence.ts` |
| T | `src/core/types.ts` |
| A | `tests/unit/repro-r6-astra.test.ts` |
| Q | `tests/unit/repro-r6-coordinator.test.ts` |
| R | `tests/unit/fix6-regressions.test.ts` |

| 编号 | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
|---|---|---|---|---|
| J-01 | **FIXED** | D:436–453、593–618、1038–1059 | A:74 `A: mistyped 03-10 + certain cash 03-11`；A:93 `B: certain cash both days`；Q:123、151。确实检查错误归属措辞 | 已证他日现金按日期分流，明确归属于联合区间另一日期，不再称其可能属于本组 |
| J-02 | **FIXED** | D:461–477、691–712 | A:117 `both groups amount-unknown`；A:140 `one group usable, one unknown`；R:73、95。检查未知金额及完整组数值 | 原始缺失金额触发不再生成虚构零值，并引用删行。其他约束旁路独立计 H 项 |
| J-03 | **FIXED** | D:480–485、743–755、910–922 | A:164 `A: a positive group must not carry a negative-derivation contradiction`；A:192、214；R:118。检查错归、缺失金额及正向对照 | 负值矛盾按本组完整性生成，原始 A/B 场景已修复。币种等独立问题见 H-01 |
| J-04 | **PARTIALLY_FIXED** | S:830–865、883–897、930–952；E:124–132 | A:234、253、268；Q:180；R:180、199、223。断言覆盖日期披露及主要禁用短语，未覆盖完整 observed 语义 | A1 的三处长句已排除当日候选，但同一证据的 observed 仍断言存在性不可判定，见 H-04 |
| J-05 | **FIXED** | D:583–637 | A:286 `the unknown-type clause must be scoped to the type-unknown row only`；R:159 `certain branch scopes the unknown-type clause to its row identity` | 原始混合类型整体误述已消除，unknown-type 句限定相应身份。其他引用精度见 H-07 |
| K-02 | **PARTIALLY_FIXED** | S:718、826–969、1009–1022；E:124–138 | `fix4-regressions.test.ts`:116、130、272；`repro-r5-astra.test.ts`:193；A:234–283 | 六档典型路径正确，异日 unknown 仍存在直接反例，且窗口不完整原因被误述 |
| K-03 | **PARTIALLY_FIXED** | D:465–498、549–551、647–667、691–755、869–922；E:278–283 | `fix4-regressions.test.ts`:150、165；Q:303；R:73–174 | 缺失值不再直接证明原始矛盾，但金额、币种、归属和辅助公式仍存在全域反例 |

### 裁定口径说明

J-02 的原始问题是缺失金额被显示为零，J-03 的原始问题是负值矛盾错归及使用不完整金额证明矛盾。这些具体触发均已解决，因此保留 FIXED。

J-04 的残余直接出现在原始 A1 输入和原有存在性证据中，因此判 PARTIALLY_FIXED。

## 1.1 FIX6_REPORT §4 断言改写核查

**声明属实。**

独立执行 Git 比对，修复前基线为 `0f0ef64`。

```bash
git show --stat f3c272f
git show --stat 31d86e2
git diff --name-status 0f0ef64 e8af072 -- tests/unit evidence/review/repro-r6*
git diff --summary 0f0ef64 e8af072
git diff 31d86e2 e8af072 -- src tests
```

结果如下。

| 对象 | Git 结果 | 裁定 |
|---|---|---|
| fix6-1 既有测试 | 无测试文件变更 | 正确 |
| fix6-2 既有 394 项 | 无既有测试文件修改 | 正确 |
| `repro-r6-astra.test.ts` | R100 | 逐字迁移 |
| `repro-r6-coordinator.test.ts` | R100 | 逐字迁移 |
| `fix6-regressions.test.ts` | A，新增 244 行 | 独立新增 |
| fix6-2 到最终合并 | `src`、`tests` 无差异 | 正确 |
| 截图及 T012 性能日志 | 无提交差异 | 正确 |

没有发现通过删减断言、改变预期状态、修改既有测试输入取得绿灯的情况。

## 1.2 FIX6_REPORT §5 四项偏离

| 偏离 | 判定 | 核查结果 |
|---|---|---|
| ① J-04 按 symbol 可靠性二分 | **部分接受** | S:835–850。可靠异日足以排除当日候选，即使类型未知，A2 的 absent 合法。A1 保留 unknown 可以接受，但 observed 仍过强 |
| ② 三处混合措辞小修 | **部分接受** | E:128–130 的 `whether they all belong` 合法；S:892、949 按身份收窄有效。S:886、862 及混合异日集合的 `only` 仍有问题 |
| ③ theoryBroken 等价 | **接受** | D:465–492、549–555、252–254。对正常 Worker 输入可证明状态等价，53 组前后对拍无差异 |
| ④ e2e 噪声未入提交 | **接受** | Git 对比确认未提交重生成截图和 T012 历史日志。但不能据历史日志推出本轮实际 attempts |

## 1.3 `provenNegativeDates` 等价性证明

设某组金额不完整为 \(U_g\)，整个区间 `missingAmount` 为 \(M\)。

D:465–473 对组金额完整性的破坏条件有两类。

1. 某个适用的被删现金或未知类型行存在。
2. 可用 action 的 `cashAmount` 为 `undefined`。

第一类必然令 D:491–492 的 `dropped.length > 0` 成立。第二类必然令 `clusterActions.some(...)` 成立。

因此：

\[
U_g \Rightarrow M
\]

原实现的理论中断条件与新实现分别为：

\[
B_{\rm old}=M\lor currencyConflict\lor ordinaryNegative
\]

\[
B_{\rm new}=M\lor currencyConflict\lor provenNegative
\]

两者可能产生差异的唯一位置，是某个不完整组出现可用集负值。此时 \(M\) 已经为真，故理论计算仍然中断。D:252 又首先判定 `!computable`，返回 I。

具体行为对照：

| 场景 | 可用集普通金额 | missingAmount | 修复前 | 修复后 |
|---|---:|---|---|---|
| 现金被删、资本利得 3 | -3 | true | I | I |
| 现金 2、资本利得被删 | 2 | true | I | I |
| 现金空字段、资本利得 3 | -3 | true | I | I |
| 现金 2、资本利得 3、ROC 被删 | -1 | true | I | I |
| 完整现金 2、资本利得 3 | -1 | false | I | I |

另外，`src/core/validate.ts:133–136` 会将缺失金额及非正现金金额转为验证错误。正常 Worker 路径不会把这种行当作有效金额行继续计算。

**未发现“金额不完整、missingAmount 为假、可用集推导为负”的正式输入反例。**

---

# 2. 同 finding 内证据互斥扫描

以下场景均可在[逐场景原文](sandbox:/tmp/R7/evidence.md)中按英文场景名定位。表内保留关键原文片段，附件提供未截断文本及实际引用。

分配侧默认使用 X，价格日期为 03-09 和 03-12，前收盘价 100。拆股侧使用与 R6 相同的前后五日价格窗口，03-10 从 100 降到 50，成交量从 1 上升到 2。

记号 `C2`、`G3`、`R2` 分别表示现金 2、资本利得 3、资本返还 2。`!` 表示金额无效被删，`?` 表示归属字段不可靠。日期均为 2026 年 3 月。

## 2.1 INTERVAL_JOINT 数值与金额未知

| 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
|---|---|---|---|
| `both`，10 日、11 日现金均为 `bad` | 两组未知，引用两删行 | D:691–710。两日期均为 `D=unknown, multiplier=unknown`，引用 actions:a:2、3 | 正确 |
| `half`，10 日 C2，11 日现金 `bad` | 10 日完整，11 日未知 | D:693–707。`2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown` | 联合公式正确，其他措辞见 H-03 |
| `realzero`，两日仅有 R2、R3 | 普通股息与资本利得之和为真实零 | D:154–163、694–696。两组 `D=0, multiplier=1`，ROC 单列，状态 I | 正确 |
| `unc`，两组有 C2、C3，另有日期无效现金 | 两组均可能受影响 | D:442–449、465–473。两组均为 `D=unknown` | 正确 |
| `half`，引用隔离 | 可用组自身引用有效行，未知组引用删行，联合项引用全集 | D:404–405、701。10 日 ACTION_RECORD 引 a:2，11 日引 a:3，联合项含 a:2、a:3 和价格行 | 正确 |
| `good`，两组 C2、C3 | 两组均数值化 | D:694–701。`D=2, multiplier=0.98` 与 `D=3, multiplier=0.97` | 正确 |
| `single`，10 日 C2，异日 symbol 不可靠现金 | 单日金额不能因可靠异日行而被描述为可能增加 | D:649–667、870–872。`any cash distribution amount for 2026-03-10 beyond the usable records is unknown` | **H-03** |
| `onlysplit`，10 日 C2，另有被删拆股 | 仅拆股因子未知 | D:538、544–545；E:282。`dropped rows may add unknown amounts` | **H-03** |
| `cur2`，10 日 USD 2，11 日 EUR 3 | 禁止无共同币种依据的乘数 | D:498、549、691–701。仍生成 0.98 和 0.97 | **H-01** |
| `neg`，10 日 C2，11 日 G3，INCLUDES | 矛盾组不可作为有效理论事件 | D:480–485、549、693–696。11 日仍显示 `D=0, multiplier=1` | **H-02** |

这里特别区分两类零。

- `realzero` 的零来自完整普通股息及资本利得集合，ROC 明确另列。
- `neg` 的零来自已经被判定不符合声明的 `-3 + 3`。主计算已拒绝该理论，联合项仍把它呈现为有效事件乘数。

## 2.2 语义矛盾组别及数值自述

| 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
|---|---|---|---|
| `neg`，10 日 C2，11 日 G3 | 仅 11 日生成矛盾 | D:480–485、743–755。11 日 `cashDividend=0, capitalGain=3, derivedOrdinary=-3`，引用 a:3；10 日无矛盾项 | 组别正确，辅助公式见 H-02 |
| R6 B，11 日现金 bad、G3 | 不得据 0−3 证明矛盾 | A:192–211；D:916–922。无矛盾项，声明 `cannot be verified` | 正确 |
| `gain`，C2、G! | 不可验证，无确定矛盾或一致 | D:916–922。`Consistency ... cannot be verified`，I | 正确 |
| `two`，10 日 G3、11 日 G4 | 两组分别矛盾，note 点名两日期 | D:254–262、743–755。分别 -3、-4，note 包含 `2026-03-10, 2026-03-11` | 归属正确，H-02 |
| `valid`，C3、G3 | 推导零不矛盾 | D:481 使用 `.lt(0)`，普通金额 0，无矛盾项 | 正确 |
| `ord`，10 日 C2、11 日 G3，ORDINARY_ONLY | 不产生 INCLUDES 专属矛盾 | D:424–428、479–483。无矛盾项 | 正确 |
| `ct`，10 日 C2、G3，另一天现金被删 | 完整负值组仍可证明本组矛盾 | D:480–485、743–755。仅 10 日生成 -1 | 正确 |
| `cur`，同日 USD 2、EUR 3 | 不允许直接相减证明矛盾 | D:743–755。`derivedOrdinary=-1` | **H-01** |
| `rocd`，同日 C2、G3、R! | 已知类型的 ROC 不应抹去 C/G 可证性 | D:465–473、916–922。称现金和资本利得总额未知 | **H-06** |

`missingEvidence` 的确定性矛盾补救句位于 D:910–915，由 `currentGroupProvenNegative` 控制。普通同币种正向、零值、负值及被删现金场景均未出现跨组误挂。

## 2.3 现金六分子集及 DROPPED_ACTION 一致性

重点混合样本 `all` 为：

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
X,2026-03-10,cash_dividend,-1,,
X,2026-03-10,mistyped,2,,
X,2026-03-xx,cash_dividend,-1,,
X,2026-03-11,cash_dividend,-1,,
,2026-03-11,cash_dividend,-1,,
X,2026-03-11,mistyped,2,,
X,2026-03-xx,mistyped,2,,
```

对 03-10 finding 逐子集核对如下。

| 子集 | 输入行 | 预期 | 实际路径与原文 | 判定 |
|---|---|---|---|---|
| certainCashDropped | a:2 | 本组确定现金被删 | D:438–439、640–642。`Every cash distribution record for 2026-03-10 was dropped` | 身份正确 |
| otherDateProvenCash，symbol 可靠 | a:5 | 他日已证，排除本日 | D:593–605。`is proven to belong to another ex-date ... and is not a record for 2026-03-10` | 正确 |
| otherDateProvenCash，symbol 不可靠 | a:6 | 日期已证，symbol 未知 | D:607–618。`is not a record for 2026-03-10, although whether it belongs to this symbol cannot be proven` | 正确 |
| attributionUnknownCash | a:4 | 可能涉及本日，限定行身份 | D:583–591。`Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10` | 方向正确，缺身份见 H-07 |
| unknownTypeThisDate | a:3 | 已定日期，类型未知 | D:577、620–627。`unknown type (actions:a:3, actions:a:8)` | 类型限定正确，与不可定日行合句 |
| unknownTypeOtherDate | a:7 | 他日明确排除本日 | D:629–637。`has unknown type and is not a record for 2026-03-10` | 正确 |
| unknownTypeUnattributed | a:8 | 日期与类型均不可证 | D:448–449、620–627，与 a:3 合并为现金可能性候选 | 方向正确，精度见 H-07 |

其余组合：

| 场景 | 预期 | 实际 | 判定 |
|---|---|---|---|
| `other`，R6 J-01 A | 他日 certain 不可误称归属未知 | D:596–605，明确 03-11 已归属 | 正确 |
| `both`，R6 J-01 B | 两组互相排除他日 | D:596–605，两个方向均明确 `is not a record for` | 正确 |
| `usym`，本日类型未知、他日 symbol 未知现金 | 不将异日行拖入本日候选 | D:607–618，披露日期及 symbol 未知 | 正确 |
| `un`，本日类型未知、日期无效现金 | 可称可能涉及本日，须区分类型 | D:587–588、620–627，分别列 a:3、a:2 | 正确 |
| `certainmix`，本日确定现金与未知类型及不可归属行共存 | 各类证据分别对应 | 未知类型限定 a:3、a:5；可能现金句无 a:4 身份 | **H-07** |
| `dup`，同一他日两条现金被删 | 两条记录均须披露 | D:596–600。`A dropped cash record ... (actions:a:3, actions:a:4)` | **H-08** |

`DIST.DROPPED_ACTION` 的确定性分组由 D:364–369、757–766、1038–1059 和 T:328–339 共同决定。

在 `all` 中，可靠 symbol、日期的第 2、3、5、7 行进入确定覆盖集合，第 4、6、8 行进入可能覆盖集合。未发现 J-01 原始的“已证明他日归属同时被称为不可证明”错误。

但实现实际采用的是**六类计算集合、部分合并渲染**。D:577 的 `unknownTypeCandidates` 合并了当日类型未知与日期未知两类，不能声称六类都独立逐行成句。

## 2.4 拆股存在性六档

基础价格窗口每侧五行，引用 `prices:p:2–11`。以下未特别说明的行动文件身份为 `actions:a`。

| 档位及输入 | 预期 | hypothesis / counterEvidence / missingEvidence 实际 | 状态与判定 |
|---|---|---|---|
| usable，`usable`，10 日有效 2:1 | 有记录路径 | S:718；E:164–185。`SPLIT.ACTION_RECORD` 为 `2:1`，引用 a:2；价格量比均为 2 | C，正确 |
| dropped，`drop`，10 日 -2:1 | 承认记录提供但被删 | S:873–882、941–943。`provided but dropped`，含 `INVALID_SPLIT_RATIO at actions:a:2`；缺少可用比例 | S，存在性正确，H-05 |
| unavailable，`reject`，表头 `x,y` | 文件拒绝，不能断言不存在 | S:902–913、956–959。`actions file unavailable: MISSING_SYMBOL`，缺失项说明不能判定存在性 | S，正确 |
| absent，`abs`，合法空行动文件 | 可以确定无当日记录 | S:904、913–914、960。`No corporate action record declares a split at this date`，引用价格窗口 | S，正确 |
| unknown，`b`，当日空 symbol 拆股 | 无可用记录，原始存在性未知 | S:894–896、950–952。`whether an original record declaring a split at this date exists cannot be determined`，引用 a:2 | S，存在性正确，H-05 |
| not-provided，`none` | 明示未提供 | S:900–909、953–955。`no actions file was provided`；limitations 同向 | S，正确 |

### 深化矩阵

| 场景 | 预期 | 实际路径及原文 | 判定 |
|---|---|---|---|
| `a1`，`,2026-03-09,stock_split,,-2,1` | 当日候选已排除，未知仅限 symbol | E:128–130、S:889–893、946–949 的正文均披露 03-09，且明确排除当日；S:886 仍写 `split record existence undetermined` | **H-04** |
| `a2`，`X,2026-03-09,mistyped,2,,` | absent + 异日披露 | S:835–845、859–861、930–936。`no split action record`，另列 a:2 的 `unknown type` 与日期 | 存在性正确 |
| `ab`，当日、异日各一条 symbol 不可靠拆股 | 标准 unknown，仅当日进主引用 | S:853–857。主 unknown 引 a:2，异日项引 a:3 | 正确 |
| `mixdate`，异日可靠日期与日期无效行 | 日期无效行保留当日可能性 | S:835–838、853–857。主项仅引 `INVALID_DATE at actions:a:3`，异日另列 | 正确 |
| `cd`，异日 certain 拆股 + 同日 symbol 不可靠拆股 | 两条异日通道隔离 | S:921–936。OFF_DATE_DROPPED_SPLIT 引 a:2；OFF_DATE_UNKNOWN_ATTRIBUTION 引 a:3 | 分流正确，H-04 |
| `mix`，03-09 类型未知且 symbol 可靠，03-06 symbol 未知 | 不得将两行均称 symbol 未知 | S:859–865 逐行解释；S:949 身份仅列 a:3；E:130 使用 `whether they all belong` | 局部措辞正确，H-04 |
| `leg`，03-09 certain 拆股，03-06 symbol 未知拆股 | 两个异日均披露，不能声称只有一个日期 | E:128–130 仅称 `the only dropped candidate rows are reliably dated 2026-03-06`，另项明确存在 03-09 拆股 | **H-04** |
| `evtype`，当日 symbol、日期可靠但类型未知 | 存在性未知，窗口归属已证 | S:894–896、1015–1016。保留可能拆股；错误地把行动行缺失说成中位数输入不完整 | **H-05** |
| `rec`，有效当日拆股及异日无效拆股 | 有记录检查降级，引用异日行 | S:394–402、444。当日 C 降为 I，引用 a:3 | 降级正确，H-05 |

### 对 absent 档的独立判断

本轮认可 symbol 可靠、类型不可靠、日期已证异日时进入 absent。

原因是当日拆股存在性需要日期匹配。日期已经可靠排除当日，类型是否可靠不会恢复其当日候选资格。

保留 symbol 不可靠行的 unknown 异日变体也可以接受，前提是所有证据项都明确限定不确定性的对象。目前 S:886 未做到。

## 2.5 missingEvidence 与其他证据的互斥检查

| 交叉场景 | 应有约束 | 实际 | 判定 |
|---|---|---|---|
| `bad`，金额未知 × 可用集负值 | 可报告可用集统计，不得证明确定语义矛盾 | D:656、665–666；E:282。`usable records only` 明确，无确定性矛盾 | 正确 |
| `unc`，归属未知 × 联合公式 | 两组均不可计算 | D:693、706–709。两组未知且联合无法完成 | 正确 |
| `half`，完整组 × 异日金额未知 | 完整组与区间不完整须区分 | D:696 证明本组 D=2，D:871 又称本组追加金额未知 | **H-03** |
| `two`，missingEvidence 称记录矛盾 × 自述 | 各组数值必须支持自身矛盾 | D:747–754、910–915。分别 -3、-4 | 语义归属正确，H-02 |
| `roc`，ROC 2 + 同日现金被删 | ROC 数值仅代表可用集 | D:728–739。`The amount sums only the usable records` | 正确 |
| `roc2`，ROC 2 + 异日现金被删 | 不应暗示本日 ROC 可能因此增加 | D:736–737、E:282 仍统一称删行可能追加金额 | **H-03** |
| `rocd`，ROC 被删 × 可证明 C/G 矛盾 | 类型可靠性应保留 | D:916–922 声称现金与资本利得总额未知 | **H-06** |
| `cur`，币种冲突 × 语义矛盾 | 不可相减，不可证明负值 | D:895 声称币种阻止比较；D:748 确定 -1 | **H-01** |
| `none`，未提供行动文件 × limitations | 全部表述保持未提供 | `audit.ts:121–129` 与 S:900–909、953–955 一致 | 正确 |
| `reject`，行动文件拒绝 × limitations | 不得伪装成可用空文件 | `audit.ts:131–145`、S:902–913 均披露 MISSING_SYMBOL | 正确 |

## 2.6 结论方向与保守性

| 检查面 | 实际结果 |
|---|---|
| 原始双未知分配 | I |
| 一组完整、一组金额未知 | I |
| 现金或资本利得缺失 | I |
| 币种冲突 | I |
| 完整负值语义矛盾 | I |
| 被删拆股导致因子未知 | I |
| 无记录、未知、文件拒绝、未提供的拆股假设 | S |
| 有效拆股加窗口内被删拆股 | C → I |
| 缺失金额下的旧负值与新负值判定 | 状态一致 |
| 53 组修复前后全 finding 对拍 | 全部一致 |

完整且声明充分的分配输入中，`ord`、`valid` 等对照样本出现 F，符合其观测乘数 1 与按声明计算的理论乘数不符的事实。这些对照没有缺失金额或币种冲突。

拆股无记录路径的上限位于 S:1045–1047。正式降级函数位于 S:190–194。分配侧 `computable` 和降级路径位于 D:549–561。

**未观察到 fix-6 新增文本使任何状态升级。未发现 P0。**

---

# 3. 回归抽查

## 3.1 AA-01 至 AA-08

`tests/unit/audit.test.ts:72–123` 使用精确的 `category:status` 多重集合比较，并单独检查 CONFIRMED 数量。此次实际执行通过。

| Fixture | 预期精确集合 | 实际 | 错误 F |
|---|---|---|---:|
| AA-01 | SPLIT:C | 一致 | 0 |
| AA-02 | SPLIT:C | 一致 | 0 |
| AA-03 | SPLIT:S | 一致 | 0 |
| AA-04 | DISTRIBUTION:C | 一致 | 0 |
| AA-05 | DISTRIBUTION:I | 一致 | 0 |
| AA-06 | DISTRIBUTION:I | 一致 | 0 |
| AA-07 | SESSION:S | 一致 | 0 |
| AA-08 | SESSION:I | 一致 | 0 |

**结论：正确，8/8，错误 CONFIRMED 为 0。**

## 3.2 全量及迁移回归

实际执行：

```bash
npm test -- --no-cache
```

首轮由于执行环境禁止启动 Python 子进程，oracle 相关测试出现 `spawnSync python3 EPERM`。解除该执行限制后重新运行完整命令。

```text
Test Files  42 passed (42)
Tests       429 passed (429)
Duration    20.95s
```

另行独立执行：

```bash
node_modules/.bin/vitest run --no-cache --reporter=verbose \
  tests/unit/repro-r6-*.test.ts \
  tests/unit/fix6-regressions.test.ts
```

```text
Test Files  3 passed (3)
Tests       35 passed (35)
Duration    1.78s
```

| 集合 | 通过 | 评价 |
|---|---:|---|
| 既有单测 | 394/394 | 无断言改写 |
| repro-r6-astra | 11/11 | R100 |
| repro-r6-coordinator | 16/16 | R100 |
| fix6-regressions | 8/8 | 新增 |
| 合计 | 429/429 | 正确 |

### 新增 8 项断言的规格证明力

| 用例位置 | 实际证明属性 | 局限 |
|---|---|---|
| R:73–92 | 不可归属现金破坏两组金额完整性，并引用第 4 行 | 不检查所有金额辅助文本 |
| R:95–111 | 两组完整数值 2、3，禁止 unknown | 未精确核对全部乘数及币种 |
| R:118–134 | 资本利得被删不生成矛盾，明确不可验证 | 未区分被删行动具体类型 |
| R:139–156 | symbol 不可靠异日现金披露日期并排除本日误述 | 未检查 missingEvidence 全文 |
| R:159–175 | certain 分支限定未知类型身份 | 未检查 possible cash 身份 |
| R:180–196 | 类型未知异日进入 absent，披露日期和行身份 | 未检查窗口中位数的解释 |
| R:199–220 | 当日及异日 unknown 引用隔离 | 未覆盖异日-only observed |
| R:223–242 | certain 与 unknown 两条异日通道均存在 | 未验证两条通道日期不同的 `only` 措辞 |

八项均实际断言了规格属性，没有发现单纯锁定实现现状的空断言。但证明范围不足以覆盖本轮新增场景。

另需注意 A:132–136、154–159 使用 `if (joint !== undefined)`。这能防止错误数值，但单靠这些断言不能保证联合项一定存在。R:73、95 对此提供了部分补强。

## 3.3 K-01 对齐不退化

当前实现位于 `src/io/csv.ts:574–585`。

```ts
const alignmentProvable =
  detail?.swallowed !== true && fieldCount === header.length;
```

随后按字段列号与 `unterminatedFieldIndex` 比较，并排除本列 tokenizer 错误。

| 抽查 | 回归位置 | 结果 |
|---|---|---|
| 末列引号，计数成立 | `repro-r5-coordinator.test.ts:79`，Q1 | 前缀采用，仅 X 降级 |
| 早引号导致列数不足 | `repro-r4-astra.test.ts:163`，F | 不采用错位前缀，X、Y 均 I |
| 列数超过表头 | `repro-r5-coordinator.test.ts:88`，Q2 | 全部归属不可靠 |
| 吞并行 | `repro-r4-coordinator.test.ts:315`，Q13 | 首行及被吞尾部按不可证处理 |

独立 `git diff 0f0ef64 e8af072 -- src/io/csv.ts` 确认两个变更块均为注释。

真实计数优先级见 `csv.ts:486–519`，依次为表头 tokenizer 错误、多层表头、行数限制、表头结构。新注释与代码一致。

**结论：正确，K-01 无退化。**

## 3.4 确定性序列化

| 检查 | 代码或测试 | 结果 |
|---|---|---|
| finding 排序 | `audit.ts:215` | 保留 |
| ID 分配 | `audit.ts:216`；`export.test.ts:154–161` | 保留 |
| manifest 排序 | `audit.ts:167–170、222`；`worker.test.ts:47` | 保留 |
| 键序 | `export.ts:49–105`；`export.test.ts:82、94、112、140` | 保留 |
| 注入固定 createdAt | Q:423–444 | 字节一致 |
| 丰富 Worker 输入 | Q:401–420 | 归一时间后字节一致 |
| 自构造 53 组 | 附件 `probe.ts` | 每组双跑一致 |

新增逻辑中的 D:372–379 对日期排序，D:620–621 通过原数组过滤获得身份顺序，S:847–849 对去重日期再排序。T:333–339 保留输入遍历顺序。

本轮额外的 Worker 双跑是在报告生成后统一 `createdAt` 再执行 `serializeReport`，与 Q:423 的核心 API 注入时钟测试分别验证。

**结论：正确。未发现新增 Set、Map 或分类遍历造成的非确定性。**

## 3.5 性能门禁证明力

代码核查如下。

| 项目 | 当前实现 | 评价 |
|---|---|---|
| 等待文件实际映射 | `tests/privacy/perf.spec.ts:48–60` | 正确 |
| 计时区间 | :61–64，点击审计至图表可见 | 与既有口径一致 |
| manifest 精确行数 | :66–70 | 正确 |
| 植入异常存在 | :71–73、124 | 250k 检查 SPLIT 类别可见 |
| 三次原始 attempts | :84–93 | 代码完整记录 |
| min-of-3 | :90–96 | 正确 |
| 50k 限额 | :99–108，5000 ms | 未放宽 |
| 250k 限额 | :113–125，8000 ms | 未放宽 |
| 输入上限 | T:110–116 | 100k/10k/250k/25 MiB 未变 |

仓库现存 `evidence/test_logs/T012-perf.txt`：

| 负载 | 历史 attempts（ms） | 最小值 | 限额 |
|---|---|---:|---:|
| 50k daily | 864、837、864 | 837 | 5000 |
| 250k intraday | 2938、4075、3901 | 2938 | 8000 |

**必须限定这份证据的适用范围。**

1. `scripts/gen-perf-data.mjs:30–34` 的 50k 是平价序列，没有植入拆股。
2. 第 1250 日植入拆股位于 250k 配套日线，见生成器 :38 起。门禁仅检查 SPLIT 类别存在，未进一步锁定日期、symbol、状态。
3. 两个门禁均不提供 actions 文件，不会执行大量现金组和被删行动的六分分类。
4. D:436–449、461–468、1111–1118 的逐 finding、逐组、逐删行遍历，在同一区间 \(G\) 组、\(R\) 条删行的构造下，分类工作量上界可达 \(O(G^2R)\)。当前门禁无法测量这种组合。
5. 超大文件在进入主计算前拒绝，不能通过 250k 合法文件门禁证明新的行动分类路径开销。

本轮没有重新运行 Playwright 性能门禁。fix6 提交中的日志证明历史 e2e 整体通过，但没有保存该次独立 attempts，不能把 T012 历史数字标为本轮实测。

**结论：既有 R-25 门禁未退化，原始计时披露机制完整。对 fix-6 行动分类性能的证明力有限。** 未观察到实际超时，故不将未测负载列为已确认性能缺陷。

---

# 4. 新发现

以下复现均经过实际 Worker 管线。

使用附件 `probe.ts`，在项目根目录执行：

```bash
node_modules/.bin/esbuild --loader=ts --bundle \
  --platform=node --format=esm \
  --outfile=/tmp/r7.mjs </tmp/R7/probe.ts

node /tmp/r7.mjs >/tmp/replay.jsonl
```

每条发现给出的场景名对应 JSONL 首字段及原文附件标题。

## H-01 · P1 · 币种冲突仍生成确定性负值矛盾和理论乘数

**位置：** D:424–428、480–498、549–551、691–701、743–755、893–897。

**场景：** `cur`、`singlecur`、`cur2`。

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
X,2026-03-10,cash_dividend,2,,,USD
X,2026-03-10,capital_gain_distribution,3,,,EUR
X,2026-03-11,cash_dividend,4,,,USD
```

声明 `INCLUDES_CAPITAL_GAINS`。

**预期：** PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0。币种不可比时，不得使用不同币种的裸数值相减证明普通金额为负，也不得输出无共同计价基础的确定乘数。

**实际：** 状态 I，同一 finding 同时出现：

> Conflicting currencies (EUR, USD) prevent comparing amounts with prices.

> cashDividend=2, capitalGain=3, derivedOrdinary=-1

> The records contradict the declared semantics.

联合项还显示：

> 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=4, multiplier=0.96

**根因：** `currencyConflict` 约束了 `computable` 和 `theoryBroken`，没有约束 `provenNegativeDates`、辅助普通金额推导及联合事件乘数。

**修复建议：** 分别判定同组金额能否相减、组金额能否与价格比较。币种冲突时保留原始分类金额与币种，禁止无依据的派生值。

---

## H-02 · P1 · 已被否定的 INCLUDES 理论仍在联合项中作为有效零乘数事件呈现

**位置：** D:154–163、424–428、480–485、549–551、691–711、743–755。

**场景：** `neg`、`two`。

```csv
X,2026-03-10,cash_dividend,2,,
X,2026-03-11,capital_gain_distribution,3,,
```

**预期：** §6.3、§6.5、§7.4。已经证明与字段声明矛盾的组不能继续呈现为可供理论比较的正常事件。

**实际：** 03-11 finding 同时声明：

> cashDividend=0, capitalGain=3, derivedOrdinary=-3

> Subtracting would make the ordinary amount negative, so the records contradict the declared semantics.

联合项却显示：

> 2026-03-11: D=0, multiplier=1

并解释：

> their multipliers are multiplied together and compared once with the single observed multiplier

主计算在 D:549 已经令 `theoryBroken=true`，没有执行该有效理论比较。

**根因：** 联合项只检查 `amountsComplete`。金额完整与声明允许当前理论计算属于两个不同条件。

**修复建议：** 增加语义有效性条件。矛盾组可呈现原始数值及负值推导，标记理论乘数不可计算。真实零组仍保留 `D=0`。

---

## H-03 · P1 · 异日或确定拆股删行被描述为可能追加本组现金金额

**位置：** D:538、649–667、736–737、869–876；E:278–283。

**场景 A：** `half`。

```csv
X,2026-03-10,cash_dividend,2,,
X,2026-03-11,cash_dividend,bad,,
```

03-10 finding 的联合证据明确给出：

> 2026-03-10: D=2, multiplier=0.98

同一 finding 的缺失证据却称：

> any cash distribution amount for 2026-03-10 beyond the usable records is unknown.

同时已确认：

> the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval

**场景 B：** `onlysplit`。

```csv
X,2026-03-10,cash_dividend,2,,
X,2026-03-10,stock_split,,-2,1
```

实际 hypothesis：

> ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)

另一证据明确指出被删行是拆股：

> the split factor is unknown.

**预期：** §6.3、§6.5、§7.4、计划 §0。可靠日期排除本组现金候选，可靠拆股类型排除现金身份。本组金额完整性与联合比较完整性必须分别描述。

**根因：**

- D:656、665、736 判断整个区间是否有删行。
- D:871 恰在没有本组现金候选时追加本日金额未知句。
- E:282 判断 `droppedActionRefs`，其中 D:538 同时合并现金删行与拆股删行。

**修复建议：** 将本组金额不完整、区间其他事件不完整、拆股因子未知分别传递给证据层。仅对可能追加本组对应金额的删行使用 usable-only 补充措辞。

---

## H-04 · P1 · 拆股异日 unknown 变体仍存在存在性误述及范围过宽

**位置：** S:835–865、883–897、930–949；E:127–132。

**场景 A：** `a1`，R6 原始输入。

```csv
,2026-03-09,stock_split,,-2,1
```

目标事件为 03-10。

**实际：** `SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN.observed` 为：

> split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2)

同一 evidence 的 explanation 又称：

> which excludes them as records for the event date 2026-03-10

hypothesis 也明确：

> they cannot be split records for this date

可靠日期已排除事件日候选，尚不能判定的是 symbol 归属。无条件的存在性不可判定标签超出了这个事实。

此外，S:862 表述：

> falls in the judged window

而同 finding 的 S:1015 对相同行使用：

> may fall in the judged window (attribution unknown)

前者可以证明时间范围，无法证明属于该 symbol 的审计窗口。应明确区分日历日期落入范围与 symbol 归属。

**场景 B：** `leg`。

```csv
X,2026-03-09,stock_split,,-2,1
,2026-03-06,stock_split,,-2,1
```

hypothesis 称：

> the only dropped candidate rows are reliably dated 2026-03-06

另一条 OFF_DATE_DROPPED_SPLIT 却明确列出 03-09 的拆股记录。

**预期：** §6.2、§6.5、§7.4、K-02/L-01。所有字段均限定未知对象，可靠异日集合分别披露；仅当确实覆盖全部所称候选集合时使用 `only`。

**修复建议：** 为 `unknownOffDateOnly` 提供独立的 observed 文本，明确事件日已排除、仅异日 symbol 归属未知。使用 `off-date rows with unresolved attribution` 限定集合。

---

## H-05 · P1 · 被删行动行被误述为导致价格及成交量中位数输入不完整

**位置：** S:247–259、341–344、394–402、748–749、773–782、1009–1016。

**场景：** `drop`、`evtype`、`a1`、`rec`。

价格文件十条有效日线，前后各五行，无价格删行。行动文件仅加入：

```csv
X,2026-03-10,stock_split,,-2,1
```

**实际：**

> INVALID_SPLIT_RATIO at actions:a:2

> 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

而两个中位数计算实际分别使用完整价格窗口的 `pre`、`post`。被删的是行动文件中的比例记录。

对于 `a1`，代码甚至在仅能证明 `may fall` 时继续确定地推断中位数采用了不完整输入。

**预期：** §6.2、§6.5、§7.4。行动记录缺失可使事件解释、比例或窗口判断不完整，但必须有价格行缺失的依据，才能断言中位数样本缺失。

**修复建议：** 按 `entry.role` 和覆盖确定性生成不同解释。行动行只说明事件输入及窗口解释受限，价格删行再单独描述统计样本影响。

---

## H-06 · P1 · 可靠 ROC 删行使现金与资本利得可证事实被错误宣称未知

**位置：** D:430–439、465–473、480–485、916–922。

**场景：** `rocd`。

```csv
X,2026-03-10,cash_dividend,2,,
X,2026-03-10,capital_gain_distribution,3,,
X,2026-03-10,return_of_capital,-1,,
```

**预期：** §6.3、§6.5、§7.4、逐字段可靠性契约。第三行类型已可靠确认为资本返还，其金额未知不影响现金股息 2 和资本利得 3 的身份及金额。整体检查仍可保守为 I。

**实际：**

> cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)

missingEvidence 又声明：

> Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.

唯一缺失的是 ROC 金额，没有证据支持现金及资本利得总额均未知。

**根因：** `isReliableCash` 包含全部现金类行动，后续将任一类缺失统一用于普通股息减资本利得的可证性判断。

**修复建议：** 将整体分配完整性、现金股息完整性、资本利得完整性、ROC 完整性分别建模。整体状态保持保守，同时保留能被可靠类型证明的事实。

---

## H-07 · P2 · certain 分支的可能现金句缺少逐子集身份

**位置：** D:404–405、583–591、620–627、640–657。

**场景：** `certainmix`、`all`。

```csv
X,2026-03-10,cash_dividend,-1,,
X,2026-03-10,mistyped,2,,
X,2026-03-xx,cash_dividend,-1,,
X,2026-03-xx,mistyped,2,,
```

**预期：** §6.3、§7.4、L-02。不同已知类型及归属子集应能从正文直接对应到具体行。

**实际：**

> Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10

这里没有披露 a:4。而相邻的未知类型句明确列出了：

> Additional dropped row(s) with unknown type (actions:a:3, actions:a:5)

D:587 在非 certain 分支已经调用 `droppedIdentities(attributionUnknownCash)`，D:585 的 certain 分支遗漏了这一限定。

完整 `rowRefs` 和 `DROPPED_ACTION` 仍可用于反向核实，未实际把未知类型错误赋予现金行，因此按 P2 处理。

**修复建议：** 两个分支统一使用子集身份，并将可靠当日未知类型与日期未知类型的已知信息分别披露。

---

## H-08 · P3 · 同一他日多条记录使用单数句式

**位置：** D:593–618、629–637。

**场景：** `dup`。

```csv
X,2026-03-10,cash_dividend,-1,,
X,2026-03-11,cash_dividend,-1,,
X,2026-03-11,cash_dividend,-1,,
```

**实际：**

> A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven to belong to another ex-date ...

两个引用均在，没有发生计数截断。单数主语与两条记录不匹配。

**预期：** §7.4。记录数量和引用的表达保持一致。

**修复建议：** 根据 `rows.length` 选择单复数，或统一使用 `record(s)` 配合不依赖单复数的句式。

---

# 5. 已查无发现项

以下路径本轮已实际核对，建议下一轮保留回归，不必重新作为主要探索面。

| 已查路径 | 结果 |
|---|---|
| fix6 两提交既有测试断言 | 零改写 |
| repro-r6 两文件 | 100% 逐字迁移 |
| AA-01..AA-08 精确多重集合 | 全部匹配 |
| K-01 末列引号、早引号、超列、吞行 | 无退化 |
| CSV 计数优先级注释 | 与实现一致 |
| J-01 他日 certain 现金误归属原始触发 | 已消除 |
| J-02 双未知金额伪零原始触发 | 已消除 |
| J-03 正值组误挂负值证据 | 已消除 |
| J-03 缺现金金额直接证明语义矛盾 | 已消除 |
| J-05 未知类型整体覆盖已知现金原始触发 | 已消除 |
| 双负值组本组 RowRef、自述及日期 note | 正确 |
| 真实零普通金额的非负判断 | 正确 |
| ORDINARY_ONLY 不生成 INCLUDES 专属矛盾 | 正确 |
| 合法空行动文件与未提供文件区分 | 正确 |
| 不可用行动文件拒绝码及 limitations | 正确 |
| 异日可靠日期、类型未知、symbol 可靠的 absent | 正确 |
| 当日候选与异日 unknown 主引用隔离 | 正确 |
| 两条异日证据通道的 RowRef 隔离 | 正确 |
| hypothesis usable-only 原始缺失金额场景 | 正确 |
| ROC 可用集限定原始场景 | 正确 |
| `provenNegativeDates` 主结论状态等价性 | 正确 |
| finding 排序、ID、manifest、固定键序 | 正确 |
| 53 组双跑序列化 | 字节一致 |
| 性能门禁限额、min-of-3、manifest 行数 | 未退化 |

---

# 6. 总评及修复优先级

| 严重度 | 数量 | 编号 |
|---|---:|---|
| P0 | **0** | 无 |
| P1 | **6** | H-01、H-02、H-03、H-04、H-05、H-06 |
| P2 | **1** | H-07 |
| P3 | **1** | H-08 |

## 建议 fix-7 分组

### 第一组：分配公式的可证性

优先修复 H-01、H-02、H-06。

把以下条件分别传递给公式生成及证据生成：

- 本组金额是否完整；
- 参与相减的金额是否同币种可比；
- 金额与价格是否可比；
- 字段语义是否允许理论计算；
- 各类行动的金额完整性是否影响当前公式。

补齐联合区间与单日区间的币种冲突、双负值、可靠 ROC 被删对照。

### 第二组：删行影响范围与存在性

修复 H-03、H-04、H-05。

分别表达本组金额、联合区间、拆股因子、价格统计样本和异日 symbol 归属受到的影响。对 `observed`、`explanation`、hypothesis、missingEvidence 同时执行断言，避免只修复其中一个输出字段。

### 第三组：可追溯性及呈现

修复 H-07、H-08。逐子集列出行身份，处理同日多行的数量表达。

建议复跑时额外保存实际性能 attempts，并补充包含大量行动组及删行的独立性能样本。现有 250k intraday 门禁继续保留。

---

**最终裁定：NO-GO。**

fix-6 的结论方向保持保守，断言改写为零的声明成立，429 项回归全部通过。但仍存在六项 P1，涉及跨币种确定性推导、无效理论乘数、删行作用域、拆股存在性及统计样本完整性的错误自述。

按本轮冻结条件，需待 **P0=0 且 P1=0** 后再进入 T014。
tokens used
155,921
# ActionAudit T013 Round 7 定向复审报告

**总评：NO-GO，暂不进入 T014 发布冻结。**

被审分支 `p048-r7`，commit `e8af072`。fix-6 已修复主要的金额缺失传播、语义矛盾错归和现金行身份误述问题，但仍有证据项绕过主计算约束，以及同一 finding 内措辞不一致的反例。

| 指标 | 本轮结果 |
|---|---:|
| FIXED | 4 |
| PARTIALLY_FIXED | 3 |
| NOT_FIXED | 0 |
| P0 | 0 |
| P1 | 6 |
| P2 | 1 |
| P3 | 1 |
| 全量单测 | 429/429 通过 |
| repro-r6 迁移集 | 27/27 通过 |
| fix6 新增回归 | 8/8 通过 |
| 自构造 Worker 场景 | 53 组 |
| 修复前后结论状态差异 | 0 |

**最值得优先处理的是 H-01 和 H-04。** 前者可以在明确存在币种冲突时，直接以不同币种金额相减，生成确定性语义矛盾。后者在可靠异日行已经被排除为当日候选后，仍由 `counterEvidence.observed` 声明拆股记录存在性不可判定。

### 复审附件

- [完整本地复现包](sandbox:/tmp/ActionAudit-R7.zip) — 包含探针源码、53 组原始 Worker 报告、修复前后状态对拍及测试日志。
- [逐场景证据原文](sandbox:/tmp/R7/evidence.md) — 包含实际 CSV、hypothesis、全部 supportingEvidence、counterEvidence、missingEvidence、RowRef、limitations。
- [原始 Worker 报告 JSONL](sandbox:/tmp/R7/worker.jsonl)
- [修复前后状态对拍](sandbox:/tmp/R7/comparison.txt)
- [35 项定向回归日志](sandbox:/tmp/R7/focused.txt) · [429 项全量回归日志](sandbox:/tmp/R7/unit.txt)

本轮未修改仓库源码、测试或既有断言。自构造探针和对照基线均在临时目录运行。

**规格依据限制：** 已核阅 R6 报告、FIX6_REPORT、BUILD_LOG 末两节、`astra_final_round6.md` 及历轮报告中的规格引用。工作树没有独立冻结规格文件，无法独立核对 PROJECT_BOOK 和 IMPLEMENTATION_PLAN 的规格哈希。以下章节号沿用历史报告及本轮给定契约。

代码实际使用 `SUSPECTED_ANOMALY`，下文简称 S，与任务中的 SUSPECTED 对应。其余简称为 C、F、I，分别对应 CONSISTENT、CONFIRMED_INCONSISTENCY、INDETERMINATE。

---

# 1. 逐条裁定表

为便于定位，以下使用文件缩写。

| 缩写 | 文件 |
|---|---|
| D | `src/core/distribution-audit.ts` |
| S | `src/core/split-audit.ts` |
| E | `src/core/evidence.ts` |
| T | `src/core/types.ts` |
| A | `tests/unit/repro-r6-astra.test.ts` |
| Q | `tests/unit/repro-r6-coordinator.test.ts` |
| R | `tests/unit/fix6-regressions.test.ts` |

| 编号 | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
|---|---|---|---|---|
| J-01 | **FIXED** | D:436–453、593–618、1038–1059 | A:74 `A: mistyped 03-10 + certain cash 03-11`；A:93 `B: certain cash both days`；Q:123、151。确实检查错误归属措辞 | 已证他日现金按日期分流，明确归属于联合区间另一日期，不再称其可能属于本组 |
| J-02 | **FIXED** | D:461–477、691–712 | A:117 `both groups amount-unknown`；A:140 `one group usable, one unknown`；R:73、95。检查未知金额及完整组数值 | 原始缺失金额触发不再生成虚构零值，并引用删行。其他约束旁路独立计 H 项 |
| J-03 | **FIXED** | D:480–485、743–755、910–922 | A:164 `A: a positive group must not carry a negative-derivation contradiction`；A:192、214；R:118。检查错归、缺失金额及正向对照 | 负值矛盾按本组完整性生成，原始 A/B 场景已修复。币种等独立问题见 H-01 |
| J-04 | **PARTIALLY_FIXED** | S:830–865、883–897、930–952；E:124–132 | A:234、253、268；Q:180；R:180、199、223。断言覆盖日期披露及主要禁用短语，未覆盖完整 observed 语义 | A1 的三处长句已排除当日候选，但同一证据的 observed 仍断言存在性不可判定，见 H-04 |
| J-05 | **FIXED** | D:583–637 | A:286 `the unknown-type clause must be scoped to the type-unknown row only`；R:159 `certain branch scopes the unknown-type clause to its row identity` | 原始混合类型整体误述已消除，unknown-type 句限定相应身份。其他引用精度见 H-07 |
| K-02 | **PARTIALLY_FIXED** | S:718、826–969、1009–1022；E:124–138 | `fix4-regressions.test.ts`:116、130、272；`repro-r5-astra.test.ts`:193；A:234–283 | 六档典型路径正确，异日 unknown 仍存在直接反例，且窗口不完整原因被误述 |
| K-03 | **PARTIALLY_FIXED** | D:465–498、549–551、647–667、691–755、869–922；E:278–283 | `fix4-regressions.test.ts`:150、165；Q:303；R:73–174 | 缺失值不再直接证明原始矛盾，但金额、币种、归属和辅助公式仍存在全域反例 |

### 裁定口径说明

J-02 的原始问题是缺失金额被显示为零，J-03 的原始问题是负值矛盾错归及使用不完整金额证明矛盾。这些具体触发均已解决，因此保留 FIXED。

J-04 的残余直接出现在原始 A1 输入和原有存在性证据中，因此判 PARTIALLY_FIXED。

## 1.1 FIX6_REPORT §4 断言改写核查

**声明属实。**

独立执行 Git 比对，修复前基线为 `0f0ef64`。

```bash
git show --stat f3c272f
git show --stat 31d86e2
git diff --name-status 0f0ef64 e8af072 -- tests/unit evidence/review/repro-r6*
git diff --summary 0f0ef64 e8af072
git diff 31d86e2 e8af072 -- src tests
```

结果如下。

| 对象 | Git 结果 | 裁定 |
|---|---|---|
| fix6-1 既有测试 | 无测试文件变更 | 正确 |
| fix6-2 既有 394 项 | 无既有测试文件修改 | 正确 |
| `repro-r6-astra.test.ts` | R100 | 逐字迁移 |
| `repro-r6-coordinator.test.ts` | R100 | 逐字迁移 |
| `fix6-regressions.test.ts` | A，新增 244 行 | 独立新增 |
| fix6-2 到最终合并 | `src`、`tests` 无差异 | 正确 |
| 截图及 T012 性能日志 | 无提交差异 | 正确 |

没有发现通过删减断言、改变预期状态、修改既有测试输入取得绿灯的情况。

## 1.2 FIX6_REPORT §5 四项偏离

| 偏离 | 判定 | 核查结果 |
|---|---|---|
| ① J-04 按 symbol 可靠性二分 | **部分接受** | S:835–850。可靠异日足以排除当日候选，即使类型未知，A2 的 absent 合法。A1 保留 unknown 可以接受，但 observed 仍过强 |
| ② 三处混合措辞小修 | **部分接受** | E:128–130 的 `whether they all belong` 合法；S:892、949 按身份收窄有效。S:886、862 及混合异日集合的 `only` 仍有问题 |
| ③ theoryBroken 等价 | **接受** | D:465–492、549–555、252–254。对正常 Worker 输入可证明状态等价，53 组前后对拍无差异 |
| ④ e2e 噪声未入提交 | **接受** | Git 对比确认未提交重生成截图和 T012 历史日志。但不能据历史日志推出本轮实际 attempts |

## 1.3 `provenNegativeDates` 等价性证明

设某组金额不完整为 \(U_g\)，整个区间 `missingAmount` 为 \(M\)。

D:465–473 对组金额完整性的破坏条件有两类。

1. 某个适用的被删现金或未知类型行存在。
2. 可用 action 的 `cashAmount` 为 `undefined`。

第一类必然令 D:491–492 的 `dropped.length > 0` 成立。第二类必然令 `clusterActions.some(...)` 成立。

因此：

\[
U_g \Rightarrow M
\]

原实现的理论中断条件与新实现分别为：

\[
B_{\rm old}=M\lor currencyConflict\lor ordinaryNegative
\]

\[
B_{\rm new}=M\lor currencyConflict\lor provenNegative
\]

两者可能产生差异的唯一位置，是某个不完整组出现可用集负值。此时 \(M\) 已经为真，故理论计算仍然中断。D:252 又首先判定 `!computable`，返回 I。

具体行为对照：

| 场景 | 可用集普通金额 | missingAmount | 修复前 | 修复后 |
|---|---:|---|---|---|
| 现金被删、资本利得 3 | -3 | true | I | I |
| 现金 2、资本利得被删 | 2 | true | I | I |
| 现金空字段、资本利得 3 | -3 | true | I | I |
| 现金 2、资本利得 3、ROC 被删 | -1 | true | I | I |
| 完整现金 2、资本利得 3 | -1 | false | I | I |

另外，`src/core/validate.ts:133–136` 会将缺失金额及非正现金金额转为验证错误。正常 Worker 路径不会把这种行当作有效金额行继续计算。

**未发现“金额不完整、missingAmount 为假、可用集推导为负”的正式输入反例。**

---

# 2. 同 finding 内证据互斥扫描

以下场景均可在[逐场景原文](sandbox:/tmp/R7/evidence.md)中按英文场景名定位。表内保留关键原文片段，附件提供未截断文本及实际引用。

分配侧默认使用 X，价格日期为 03-09 和 03-12，前收盘价 100。拆股侧使用与 R6 相同的前后五日价格窗口，03-10 从 100 降到 50，成交量从 1 上升到 2。

记号 `C2`、`G3`、`R2` 分别表示现金 2、资本利得 3、资本返还 2。`!` 表示金额无效被删，`?` 表示归属字段不可靠。日期均为 2026 年 3 月。

## 2.1 INTERVAL_JOINT 数值与金额未知

| 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
|---|---|---|---|
| `both`，10 日、11 日现金均为 `bad` | 两组未知，引用两删行 | D:691–710。两日期均为 `D=unknown, multiplier=unknown`，引用 actions:a:2、3 | 正确 |
| `half`，10 日 C2，11 日现金 `bad` | 10 日完整，11 日未知 | D:693–707。`2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown` | 联合公式正确，其他措辞见 H-03 |
| `realzero`，两日仅有 R2、R3 | 普通股息与资本利得之和为真实零 | D:154–163、694–696。两组 `D=0, multiplier=1`，ROC 单列，状态 I | 正确 |
| `unc`，两组有 C2、C3，另有日期无效现金 | 两组均可能受影响 | D:442–449、465–473。两组均为 `D=unknown` | 正确 |
| `half`，引用隔离 | 可用组自身引用有效行，未知组引用删行，联合项引用全集 | D:404–405、701。10 日 ACTION_RECORD 引 a:2，11 日引 a:3，联合项含 a:2、a:3 和价格行 | 正确 |
| `good`，两组 C2、C3 | 两组均数值化 | D:694–701。`D=2, multiplier=0.98` 与 `D=3, multiplier=0.97` | 正确 |
| `single`，10 日 C2，异日 symbol 不可靠现金 | 单日金额不能因可靠异日行而被描述为可能增加 | D:649–667、870–872。`any cash distribution amount for 2026-03-10 beyond the usable records is unknown` | **H-03** |
| `onlysplit`，10 日 C2，另有被删拆股 | 仅拆股因子未知 | D:538、544–545；E:282。`dropped rows may add unknown amounts` | **H-03** |
| `cur2`，10 日 USD 2，11 日 EUR 3 | 禁止无共同币种依据的乘数 | D:498、549、691–701。仍生成 0.98 和 0.97 | **H-01** |
| `neg`，10 日 C2，11 日 G3，INCLUDES | 矛盾组不可作为有效理论事件 | D:480–485、549、693–696。11 日仍显示 `D=0, multiplier=1` | **H-02** |

这里特别区分两类零。

- `realzero` 的零来自完整普通股息及资本利得集合，ROC 明确另列。
- `neg` 的零来自已经被判定不符合声明的 `-3 + 3`。主计算已拒绝该理论，联合项仍把它呈现为有效事件乘数。

## 2.2 语义矛盾组别及数值自述

| 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
|---|---|---|---|
| `neg`，10 日 C2，11 日 G3 | 仅 11 日生成矛盾 | D:480–485、743–755。11 日 `cashDividend=0, capitalGain=3, derivedOrdinary=-3`，引用 a:3；10 日无矛盾项 | 组别正确，辅助公式见 H-02 |
| R6 B，11 日现金 bad、G3 | 不得据 0−3 证明矛盾 | A:192–211；D:916–922。无矛盾项，声明 `cannot be verified` | 正确 |
| `gain`，C2、G! | 不可验证，无确定矛盾或一致 | D:916–922。`Consistency ... cannot be verified`，I | 正确 |
| `two`，10 日 G3、11 日 G4 | 两组分别矛盾，note 点名两日期 | D:254–262、743–755。分别 -3、-4，note 包含 `2026-03-10, 2026-03-11` | 归属正确，H-02 |
| `valid`，C3、G3 | 推导零不矛盾 | D:481 使用 `.lt(0)`，普通金额 0，无矛盾项 | 正确 |
| `ord`，10 日 C2、11 日 G3，ORDINARY_ONLY | 不产生 INCLUDES 专属矛盾 | D:424–428、479–483。无矛盾项 | 正确 |
| `ct`，10 日 C2、G3，另一天现金被删 | 完整负值组仍可证明本组矛盾 | D:480–485、743–755。仅 10 日生成 -1 | 正确 |
| `cur`，同日 USD 2、EUR 3 | 不允许直接相减证明矛盾 | D:743–755。`derivedOrdinary=-1` | **H-01** |
| `rocd`，同日 C2、G3、R! | 已知类型的 ROC 不应抹去 C/G 可证性 | D:465–473、916–922。称现金和资本利得总额未知 | **H-06** |

`missingEvidence` 的确定性矛盾补救句位于 D:910–915，由 `currentGroupProvenNegative` 控制。普通同币种正向、零值、负值及被删现金场景均未出现跨组误挂。

## 2.3 现金六分子集及 DROPPED_ACTION 一致性

重点混合样本 `all` 为：

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
X,2026-03-10,cash_dividend,-1,,
X,2026-03-10,mistyped,2,,
X,2026-03-xx,cash_dividend,-1,,
X,2026-03-11,cash_dividend,-1,,
,2026-03-11,cash_dividend,-1,,
X,2026-03-11,mistyped,2,,
X,2026-03-xx,mistyped,2,,
```

对 03-10 finding 逐子集核对如下。

| 子集 | 输入行 | 预期 | 实际路径与原文 | 判定 |
|---|---|---|---|---|
| certainCashDropped | a:2 | 本组确定现金被删 | D:438–439、640–642。`Every cash distribution record for 2026-03-10 was dropped` | 身份正确 |
| otherDateProvenCash，symbol 可靠 | a:5 | 他日已证，排除本日 | D:593–605。`is proven to belong to another ex-date ... and is not a record for 2026-03-10` | 正确 |
| otherDateProvenCash，symbol 不可靠 | a:6 | 日期已证，symbol 未知 | D:607–618。`is not a record for 2026-03-10, although whether it belongs to this symbol cannot be proven` | 正确 |
| attributionUnknownCash | a:4 | 可能涉及本日，限定行身份 | D:583–591。`Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10` | 方向正确，缺身份见 H-07 |
| unknownTypeThisDate | a:3 | 已定日期，类型未知 | D:577、620–627。`unknown type (actions:a:3, actions:a:8)` | 类型限定正确，与不可定日行合句 |
| unknownTypeOtherDate | a:7 | 他日明确排除本日 | D:629–637。`has unknown type and is not a record for 2026-03-10` | 正确 |
| unknownTypeUnattributed | a:8 | 日期与类型均不可证 | D:448–449、620–627，与 a:3 合并为现金可能性候选 | 方向正确，精度见 H-07 |

其余组合：

| 场景 | 预期 | 实际 | 判定 |
|---|---|---|---|
| `other`，R6 J-01 A | 他日 certain 不可误称归属未知 | D:596–605，明确 03-11 已归属 | 正确 |
| `both`，R6 J-01 B | 两组互相排除他日 | D:596–605，两个方向均明确 `is not a record for` | 正确 |
| `usym`，本日类型未知、他日 symbol 未知现金 | 不将异日行拖入本日候选 | D:607–618，披露日期及 symbol 未知 | 正确 |
| `un`，本日类型未知、日期无效现金 | 可称可能涉及本日，须区分类型 | D:587–588、620–627，分别列 a:3、a:2 | 正确 |
| `certainmix`，本日确定现金与未知类型及不可归属行共存 | 各类证据分别对应 | 未知类型限定 a:3、a:5；可能现金句无 a:4 身份 | **H-07** |
| `dup`，同一他日两条现金被删 | 两条记录均须披露 | D:596–600。`A dropped cash record ... (actions:a:3, actions:a:4)` | **H-08** |

`DIST.DROPPED_ACTION` 的确定性分组由 D:364–369、757–766、1038–1059 和 T:328–339 共同决定。

在 `all` 中，可靠 symbol、日期的第 2、3、5、7 行进入确定覆盖集合，第 4、6、8 行进入可能覆盖集合。未发现 J-01 原始的“已证明他日归属同时被称为不可证明”错误。

但实现实际采用的是**六类计算集合、部分合并渲染**。D:577 的 `unknownTypeCandidates` 合并了当日类型未知与日期未知两类，不能声称六类都独立逐行成句。

## 2.4 拆股存在性六档

基础价格窗口每侧五行，引用 `prices:p:2–11`。以下未特别说明的行动文件身份为 `actions:a`。

| 档位及输入 | 预期 | hypothesis / counterEvidence / missingEvidence 实际 | 状态与判定 |
|---|---|---|---|
| usable，`usable`，10 日有效 2:1 | 有记录路径 | S:718；E:164–185。`SPLIT.ACTION_RECORD` 为 `2:1`，引用 a:2；价格量比均为 2 | C，正确 |
| dropped，`drop`，10 日 -2:1 | 承认记录提供但被删 | S:873–882、941–943。`provided but dropped`，含 `INVALID_SPLIT_RATIO at actions:a:2`；缺少可用比例 | S，存在性正确，H-05 |
| unavailable，`reject`，表头 `x,y` | 文件拒绝，不能断言不存在 | S:902–913、956–959。`actions file unavailable: MISSING_SYMBOL`，缺失项说明不能判定存在性 | S，正确 |
| absent，`abs`，合法空行动文件 | 可以确定无当日记录 | S:904、913–914、960。`No corporate action record declares a split at this date`，引用价格窗口 | S，正确 |
| unknown，`b`，当日空 symbol 拆股 | 无可用记录，原始存在性未知 | S:894–896、950–952。`whether an original record declaring a split at this date exists cannot be determined`，引用 a:2 | S，存在性正确，H-05 |
| not-provided，`none` | 明示未提供 | S:900–909、953–955。`no actions file was provided`；limitations 同向 | S，正确 |

### 深化矩阵

| 场景 | 预期 | 实际路径及原文 | 判定 |
|---|---|---|---|
| `a1`，`,2026-03-09,stock_split,,-2,1` | 当日候选已排除，未知仅限 symbol | E:128–130、S:889–893、946–949 的正文均披露 03-09，且明确排除当日；S:886 仍写 `split record existence undetermined` | **H-04** |
| `a2`，`X,2026-03-09,mistyped,2,,` | absent + 异日披露 | S:835–845、859–861、930–936。`no split action record`，另列 a:2 的 `unknown type` 与日期 | 存在性正确 |
| `ab`，当日、异日各一条 symbol 不可靠拆股 | 标准 unknown，仅当日进主引用 | S:853–857。主 unknown 引 a:2，异日项引 a:3 | 正确 |
| `mixdate`，异日可靠日期与日期无效行 | 日期无效行保留当日可能性 | S:835–838、853–857。主项仅引 `INVALID_DATE at actions:a:3`，异日另列 | 正确 |
| `cd`，异日 certain 拆股 + 同日 symbol 不可靠拆股 | 两条异日通道隔离 | S:921–936。OFF_DATE_DROPPED_SPLIT 引 a:2；OFF_DATE_UNKNOWN_ATTRIBUTION 引 a:3 | 分流正确，H-04 |
| `mix`，03-09 类型未知且 symbol 可靠，03-06 symbol 未知 | 不得将两行均称 symbol 未知 | S:859–865 逐行解释；S:949 身份仅列 a:3；E:130 使用 `whether they all belong` | 局部措辞正确，H-04 |
| `leg`，03-09 certain 拆股，03-06 symbol 未知拆股 | 两个异日均披露，不能声称只有一个日期 | E:128–130 仅称 `the only dropped candidate rows are reliably dated 2026-03-06`，另项明确存在 03-09 拆股 | **H-04** |
| `evtype`，当日 symbol、日期可靠但类型未知 | 存在性未知，窗口归属已证 | S:894–896、1015–1016。保留可能拆股；错误地把行动行缺失说成中位数输入不完整 | **H-05** |
| `rec`，有效当日拆股及异日无效拆股 | 有记录检查降级，引用异日行 | S:394–402、444。当日 C 降为 I，引用 a:3 | 降级正确，H-05 |

### 对 absent 档的独立判断

本轮认可 symbol 可靠、类型不可靠、日期已证异日时进入 absent。

原因是当日拆股存在性需要日期匹配。日期已经可靠排除当日，类型是否可靠不会恢复其当日候选资格。

保留 symbol 不可靠行的 unknown 异日变体也可以接受，前提是所有证据项都明确限定不确定性的对象。目前 S:886 未做到。

## 2.5 missingEvidence 与其他证据的互斥检查

| 交叉场景 | 应有约束 | 实际 | 判定 |
|---|---|---|---|
| `bad`，金额未知 × 可用集负值 | 可报告可用集统计，不得证明确定语义矛盾 | D:656、665–666；E:282。`usable records only` 明确，无确定性矛盾 | 正确 |
| `unc`，归属未知 × 联合公式 | 两组均不可计算 | D:693、706–709。两组未知且联合无法完成 | 正确 |
| `half`，完整组 × 异日金额未知 | 完整组与区间不完整须区分 | D:696 证明本组 D=2，D:871 又称本组追加金额未知 | **H-03** |
| `two`，missingEvidence 称记录矛盾 × 自述 | 各组数值必须支持自身矛盾 | D:747–754、910–915。分别 -3、-4 | 语义归属正确，H-02 |
| `roc`，ROC 2 + 同日现金被删 | ROC 数值仅代表可用集 | D:728–739。`The amount sums only the usable records` | 正确 |
| `roc2`，ROC 2 + 异日现金被删 | 不应暗示本日 ROC 可能因此增加 | D:736–737、E:282 仍统一称删行可能追加金额 | **H-03** |
| `rocd`，ROC 被删 × 可证明 C/G 矛盾 | 类型可靠性应保留 | D:916–922 声称现金与资本利得总额未知 | **H-06** |
| `cur`，币种冲突 × 语义矛盾 | 不可相减，不可证明负值 | D:895 声称币种阻止比较；D:748 确定 -1 | **H-01** |
| `none`，未提供行动文件 × limitations | 全部表述保持未提供 | `audit.ts:121–129` 与 S:900–909、953–955 一致 | 正确 |
| `reject`，行动文件拒绝 × limitations | 不得伪装成可用空文件 | `audit.ts:131–145`、S:902–913 均披露 MISSING_SYMBOL | 正确 |

## 2.6 结论方向与保守性

| 检查面 | 实际结果 |
|---|---|
| 原始双未知分配 | I |
| 一组完整、一组金额未知 | I |
| 现金或资本利得缺失 | I |
| 币种冲突 | I |
| 完整负值语义矛盾 | I |
| 被删拆股导致因子未知 | I |
| 无记录、未知、文件拒绝、未提供的拆股假设 | S |
| 有效拆股加窗口内被删拆股 | C → I |
| 缺失金额下的旧负值与新负值判定 | 状态一致 |
| 53 组修复前后全 finding 对拍 | 全部一致 |

完整且声明充分的分配输入中，`ord`、`valid` 等对照样本出现 F，符合其观测乘数 1 与按声明计算的理论乘数不符的事实。这些对照没有缺失金额或币种冲突。

拆股无记录路径的上限位于 S:1045–1047。正式降级函数位于 S:190–194。分配侧 `computable` 和降级路径位于 D:549–561。

**未观察到 fix-6 新增文本使任何状态升级。未发现 P0。**

---

# 3. 回归抽查

## 3.1 AA-01 至 AA-08

`tests/unit/audit.test.ts:72–123` 使用精确的 `category:status` 多重集合比较，并单独检查 CONFIRMED 数量。此次实际执行通过。

| Fixture | 预期精确集合 | 实际 | 错误 F |
|---|---|---|---:|
| AA-01 | SPLIT:C | 一致 | 0 |
| AA-02 | SPLIT:C | 一致 | 0 |
| AA-03 | SPLIT:S | 一致 | 0 |
| AA-04 | DISTRIBUTION:C | 一致 | 0 |
| AA-05 | DISTRIBUTION:I | 一致 | 0 |
| AA-06 | DISTRIBUTION:I | 一致 | 0 |
| AA-07 | SESSION:S | 一致 | 0 |
| AA-08 | SESSION:I | 一致 | 0 |

**结论：正确，8/8，错误 CONFIRMED 为 0。**

## 3.2 全量及迁移回归

实际执行：

```bash
npm test -- --no-cache
```

首轮由于执行环境禁止启动 Python 子进程，oracle 相关测试出现 `spawnSync python3 EPERM`。解除该执行限制后重新运行完整命令。

```text
Test Files  42 passed (42)
Tests       429 passed (429)
Duration    20.95s
```

另行独立执行：

```bash
node_modules/.bin/vitest run --no-cache --reporter=verbose \
  tests/unit/repro-r6-*.test.ts \
  tests/unit/fix6-regressions.test.ts
```

```text
Test Files  3 passed (3)
Tests       35 passed (35)
Duration    1.78s
```

| 集合 | 通过 | 评价 |
|---|---:|---|
| 既有单测 | 394/394 | 无断言改写 |
| repro-r6-astra | 11/11 | R100 |
| repro-r6-coordinator | 16/16 | R100 |
| fix6-regressions | 8/8 | 新增 |
| 合计 | 429/429 | 正确 |

### 新增 8 项断言的规格证明力

| 用例位置 | 实际证明属性 | 局限 |
|---|---|---|
| R:73–92 | 不可归属现金破坏两组金额完整性，并引用第 4 行 | 不检查所有金额辅助文本 |
| R:95–111 | 两组完整数值 2、3，禁止 unknown | 未精确核对全部乘数及币种 |
| R:118–134 | 资本利得被删不生成矛盾，明确不可验证 | 未区分被删行动具体类型 |
| R:139–156 | symbol 不可靠异日现金披露日期并排除本日误述 | 未检查 missingEvidence 全文 |
| R:159–175 | certain 分支限定未知类型身份 | 未检查 possible cash 身份 |
| R:180–196 | 类型未知异日进入 absent，披露日期和行身份 | 未检查窗口中位数的解释 |
| R:199–220 | 当日及异日 unknown 引用隔离 | 未覆盖异日-only observed |
| R:223–242 | certain 与 unknown 两条异日通道均存在 | 未验证两条通道日期不同的 `only` 措辞 |

八项均实际断言了规格属性，没有发现单纯锁定实现现状的空断言。但证明范围不足以覆盖本轮新增场景。

另需注意 A:132–136、154–159 使用 `if (joint !== undefined)`。这能防止错误数值，但单靠这些断言不能保证联合项一定存在。R:73、95 对此提供了部分补强。

## 3.3 K-01 对齐不退化

当前实现位于 `src/io/csv.ts:574–585`。

```ts
const alignmentProvable =
  detail?.swallowed !== true && fieldCount === header.length;
```

随后按字段列号与 `unterminatedFieldIndex` 比较，并排除本列 tokenizer 错误。

| 抽查 | 回归位置 | 结果 |
|---|---|---|
| 末列引号，计数成立 | `repro-r5-coordinator.test.ts:79`，Q1 | 前缀采用，仅 X 降级 |
| 早引号导致列数不足 | `repro-r4-astra.test.ts:163`，F | 不采用错位前缀，X、Y 均 I |
| 列数超过表头 | `repro-r5-coordinator.test.ts:88`，Q2 | 全部归属不可靠 |
| 吞并行 | `repro-r4-coordinator.test.ts:315`，Q13 | 首行及被吞尾部按不可证处理 |

独立 `git diff 0f0ef64 e8af072 -- src/io/csv.ts` 确认两个变更块均为注释。

真实计数优先级见 `csv.ts:486–519`，依次为表头 tokenizer 错误、多层表头、行数限制、表头结构。新注释与代码一致。

**结论：正确，K-01 无退化。**

## 3.4 确定性序列化

| 检查 | 代码或测试 | 结果 |
|---|---|---|
| finding 排序 | `audit.ts:215` | 保留 |
| ID 分配 | `audit.ts:216`；`export.test.ts:154–161` | 保留 |
| manifest 排序 | `audit.ts:167–170、222`；`worker.test.ts:47` | 保留 |
| 键序 | `export.ts:49–105`；`export.test.ts:82、94、112、140` | 保留 |
| 注入固定 createdAt | Q:423–444 | 字节一致 |
| 丰富 Worker 输入 | Q:401–420 | 归一时间后字节一致 |
| 自构造 53 组 | 附件 `probe.ts` | 每组双跑一致 |

新增逻辑中的 D:372–379 对日期排序，D:620–621 通过原数组过滤获得身份顺序，S:847–849 对去重日期再排序。T:333–339 保留输入遍历顺序。

本轮额外的 Worker 双跑是在报告生成后统一 `createdAt` 再执行 `serializeReport`，与 Q:423 的核心 API 注入时钟测试分别验证。

**结论：正确。未发现新增 Set、Map 或分类遍历造成的非确定性。**

## 3.5 性能门禁证明力

代码核查如下。

| 项目 | 当前实现 | 评价 |
|---|---|---|
| 等待文件实际映射 | `tests/privacy/perf.spec.ts:48–60` | 正确 |
| 计时区间 | :61–64，点击审计至图表可见 | 与既有口径一致 |
| manifest 精确行数 | :66–70 | 正确 |
| 植入异常存在 | :71–73、124 | 250k 检查 SPLIT 类别可见 |
| 三次原始 attempts | :84–93 | 代码完整记录 |
| min-of-3 | :90–96 | 正确 |
| 50k 限额 | :99–108，5000 ms | 未放宽 |
| 250k 限额 | :113–125，8000 ms | 未放宽 |
| 输入上限 | T:110–116 | 100k/10k/250k/25 MiB 未变 |

仓库现存 `evidence/test_logs/T012-perf.txt`：

| 负载 | 历史 attempts（ms） | 最小值 | 限额 |
|---|---|---:|---:|
| 50k daily | 864、837、864 | 837 | 5000 |
| 250k intraday | 2938、4075、3901 | 2938 | 8000 |

**必须限定这份证据的适用范围。**

1. `scripts/gen-perf-data.mjs:30–34` 的 50k 是平价序列，没有植入拆股。
2. 第 1250 日植入拆股位于 250k 配套日线，见生成器 :38 起。门禁仅检查 SPLIT 类别存在，未进一步锁定日期、symbol、状态。
3. 两个门禁均不提供 actions 文件，不会执行大量现金组和被删行动的六分分类。
4. D:436–449、461–468、1111–1118 的逐 finding、逐组、逐删行遍历，在同一区间 \(G\) 组、\(R\) 条删行的构造下，分类工作量上界可达 \(O(G^2R)\)。当前门禁无法测量这种组合。
5. 超大文件在进入主计算前拒绝，不能通过 250k 合法文件门禁证明新的行动分类路径开销。

本轮没有重新运行 Playwright 性能门禁。fix6 提交中的日志证明历史 e2e 整体通过，但没有保存该次独立 attempts，不能把 T012 历史数字标为本轮实测。

**结论：既有 R-25 门禁未退化，原始计时披露机制完整。对 fix-6 行动分类性能的证明力有限。** 未观察到实际超时，故不将未测负载列为已确认性能缺陷。

---

# 4. 新发现

以下复现均经过实际 Worker 管线。

使用附件 `probe.ts`，在项目根目录执行：

```bash
node_modules/.bin/esbuild --loader=ts --bundle \
  --platform=node --format=esm \
  --outfile=/tmp/r7.mjs </tmp/R7/probe.ts

node /tmp/r7.mjs >/tmp/replay.jsonl
```

每条发现给出的场景名对应 JSONL 首字段及原文附件标题。

## H-01 · P1 · 币种冲突仍生成确定性负值矛盾和理论乘数

**位置：** D:424–428、480–498、549–551、691–701、743–755、893–897。

**场景：** `cur`、`singlecur`、`cur2`。

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
X,2026-03-10,cash_dividend,2,,,USD
X,2026-03-10,capital_gain_distribution,3,,,EUR
X,2026-03-11,cash_dividend,4,,,USD
```

声明 `INCLUDES_CAPITAL_GAINS`。

**预期：** PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0。币种不可比时，不得使用不同币种的裸数值相减证明普通金额为负，也不得输出无共同计价基础的确定乘数。

**实际：** 状态 I，同一 finding 同时出现：

> Conflicting currencies (EUR, USD) prevent comparing amounts with prices.

> cashDividend=2, capitalGain=3, derivedOrdinary=-1

> The records contradict the declared semantics.

联合项还显示：

> 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=4, multiplier=0.96

**根因：** `currencyConflict` 约束了 `computable` 和 `theoryBroken`，没有约束 `provenNegativeDates`、辅助普通金额推导及联合事件乘数。

**修复建议：** 分别判定同组金额能否相减、组金额能否与价格比较。币种冲突时保留原始分类金额与币种，禁止无依据的派生值。

---

## H-02 · P1 · 已被否定的 INCLUDES 理论仍在联合项中作为有效零乘数事件呈现

**位置：** D:154–163、424–428、480–485、549–551、691–711、743–755。

**场景：** `neg`、`two`。

```csv
X,2026-03-10,cash_dividend,2,,
X,2026-03-11,capital_gain_distribution,3,,
```

**预期：** §6.3、§6.5、§7.4。已经证明与字段声明矛盾的组不能继续呈现为可供理论比较的正常事件。

**实际：** 03-11 finding 同时声明：

> cashDividend=0, capitalGain=3, derivedOrdinary=-3

> Subtracting would make the ordinary amount negative, so the records contradict the declared semantics.

联合项却显示：

> 2026-03-11: D=0, multiplier=1

并解释：

> their multipliers are multiplied together and compared once with the single observed multiplier

主计算在 D:549 已经令 `theoryBroken=true`，没有执行该有效理论比较。

**根因：** 联合项只检查 `amountsComplete`。金额完整与声明允许当前理论计算属于两个不同条件。

**修复建议：** 增加语义有效性条件。矛盾组可呈现原始数值及负值推导，标记理论乘数不可计算。真实零组仍保留 `D=0`。

---

## H-03 · P1 · 异日或确定拆股删行被描述为可能追加本组现金金额

**位置：** D:538、649–667、736–737、869–876；E:278–283。

**场景 A：** `half`。

```csv
X,2026-03-10,cash_dividend,2,,
X,2026-03-11,cash_dividend,bad,,
```

03-10 finding 的联合证据明确给出：

> 2026-03-10: D=2, multiplier=0.98

同一 finding 的缺失证据却称：

> any cash distribution amount for 2026-03-10 beyond the usable records is unknown.

同时已确认：

> the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval

**场景 B：** `onlysplit`。

```csv
X,2026-03-10,cash_dividend,2,,
X,2026-03-10,stock_split,,-2,1
```

实际 hypothesis：

> ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)

另一证据明确指出被删行是拆股：

> the split factor is unknown.

**预期：** §6.3、§6.5、§7.4、计划 §0。可靠日期排除本组现金候选，可靠拆股类型排除现金身份。本组金额完整性与联合比较完整性必须分别描述。

**根因：**

- D:656、665、736 判断整个区间是否有删行。
- D:871 恰在没有本组现金候选时追加本日金额未知句。
- E:282 判断 `droppedActionRefs`，其中 D:538 同时合并现金删行与拆股删行。

**修复建议：** 将本组金额不完整、区间其他事件不完整、拆股因子未知分别传递给证据层。仅对可能追加本组对应金额的删行使用 usable-only 补充措辞。

---

## H-04 · P1 · 拆股异日 unknown 变体仍存在存在性误述及范围过宽

**位置：** S:835–865、883–897、930–949；E:127–132。

**场景 A：** `a1`，R6 原始输入。

```csv
,2026-03-09,stock_split,,-2,1
```

目标事件为 03-10。

**实际：** `SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN.observed` 为：

> split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2)

同一 evidence 的 explanation 又称：

> which excludes them as records for the event date 2026-03-10

hypothesis 也明确：

> they cannot be split records for this date

可靠日期已排除事件日候选，尚不能判定的是 symbol 归属。无条件的存在性不可判定标签超出了这个事实。

此外，S:862 表述：

> falls in the judged window

而同 finding 的 S:1015 对相同行使用：

> may fall in the judged window (attribution unknown)

前者可以证明时间范围，无法证明属于该 symbol 的审计窗口。应明确区分日历日期落入范围与 symbol 归属。

**场景 B：** `leg`。

```csv
X,2026-03-09,stock_split,,-2,1
,2026-03-06,stock_split,,-2,1
```

hypothesis 称：

> the only dropped candidate rows are reliably dated 2026-03-06

另一条 OFF_DATE_DROPPED_SPLIT 却明确列出 03-09 的拆股记录。

**预期：** §6.2、§6.5、§7.4、K-02/L-01。所有字段均限定未知对象，可靠异日集合分别披露；仅当确实覆盖全部所称候选集合时使用 `only`。

**修复建议：** 为 `unknownOffDateOnly` 提供独立的 observed 文本，明确事件日已排除、仅异日 symbol 归属未知。使用 `off-date rows with unresolved attribution` 限定集合。

---

## H-05 · P1 · 被删行动行被误述为导致价格及成交量中位数输入不完整

**位置：** S:247–259、341–344、394–402、748–749、773–782、1009–1016。

**场景：** `drop`、`evtype`、`a1`、`rec`。

价格文件十条有效日线，前后各五行，无价格删行。行动文件仅加入：

```csv
X,2026-03-10,stock_split,,-2,1
```

**实际：**

> INVALID_SPLIT_RATIO at actions:a:2

> 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.

而两个中位数计算实际分别使用完整价格窗口的 `pre`、`post`。被删的是行动文件中的比例记录。

对于 `a1`，代码甚至在仅能证明 `may fall` 时继续确定地推断中位数采用了不完整输入。

**预期：** §6.2、§6.5、§7.4。行动记录缺失可使事件解释、比例或窗口判断不完整，但必须有价格行缺失的依据，才能断言中位数样本缺失。

**修复建议：** 按 `entry.role` 和覆盖确定性生成不同解释。行动行只说明事件输入及窗口解释受限，价格删行再单独描述统计样本影响。

---

## H-06 · P1 · 可靠 ROC 删行使现金与资本利得可证事实被错误宣称未知

**位置：** D:430–439、465–473、480–485、916–922。

**场景：** `rocd`。

```csv
X,2026-03-10,cash_dividend,2,,
X,2026-03-10,capital_gain_distribution,3,,
X,2026-03-10,return_of_capital,-1,,
```

**预期：** §6.3、§6.5、§7.4、逐字段可靠性契约。第三行类型已可靠确认为资本返还，其金额未知不影响现金股息 2 和资本利得 3 的身份及金额。整体检查仍可保守为 I。

**实际：**

> cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)

missingEvidence 又声明：

> Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.

唯一缺失的是 ROC 金额，没有证据支持现金及资本利得总额均未知。

**根因：** `isReliableCash` 包含全部现金类行动，后续将任一类缺失统一用于普通股息减资本利得的可证性判断。

**修复建议：** 将整体分配完整性、现金股息完整性、资本利得完整性、ROC 完整性分别建模。整体状态保持保守，同时保留能被可靠类型证明的事实。

---

## H-07 · P2 · certain 分支的可能现金句缺少逐子集身份

**位置：** D:404–405、583–591、620–627、640–657。

**场景：** `certainmix`、`all`。

```csv
X,2026-03-10,cash_dividend,-1,,
X,2026-03-10,mistyped,2,,
X,2026-03-xx,cash_dividend,-1,,
X,2026-03-xx,mistyped,2,,
```

**预期：** §6.3、§7.4、L-02。不同已知类型及归属子集应能从正文直接对应到具体行。

**实际：**

> Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10

这里没有披露 a:4。而相邻的未知类型句明确列出了：

> Additional dropped row(s) with unknown type (actions:a:3, actions:a:5)

D:587 在非 certain 分支已经调用 `droppedIdentities(attributionUnknownCash)`，D:585 的 certain 分支遗漏了这一限定。

完整 `rowRefs` 和 `DROPPED_ACTION` 仍可用于反向核实，未实际把未知类型错误赋予现金行，因此按 P2 处理。

**修复建议：** 两个分支统一使用子集身份，并将可靠当日未知类型与日期未知类型的已知信息分别披露。

---

## H-08 · P3 · 同一他日多条记录使用单数句式

**位置：** D:593–618、629–637。

**场景：** `dup`。

```csv
X,2026-03-10,cash_dividend,-1,,
X,2026-03-11,cash_dividend,-1,,
X,2026-03-11,cash_dividend,-1,,
```

**实际：**

> A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven to belong to another ex-date ...

两个引用均在，没有发生计数截断。单数主语与两条记录不匹配。

**预期：** §7.4。记录数量和引用的表达保持一致。

**修复建议：** 根据 `rows.length` 选择单复数，或统一使用 `record(s)` 配合不依赖单复数的句式。

---

# 5. 已查无发现项

以下路径本轮已实际核对，建议下一轮保留回归，不必重新作为主要探索面。

| 已查路径 | 结果 |
|---|---|
| fix6 两提交既有测试断言 | 零改写 |
| repro-r6 两文件 | 100% 逐字迁移 |
| AA-01..AA-08 精确多重集合 | 全部匹配 |
| K-01 末列引号、早引号、超列、吞行 | 无退化 |
| CSV 计数优先级注释 | 与实现一致 |
| J-01 他日 certain 现金误归属原始触发 | 已消除 |
| J-02 双未知金额伪零原始触发 | 已消除 |
| J-03 正值组误挂负值证据 | 已消除 |
| J-03 缺现金金额直接证明语义矛盾 | 已消除 |
| J-05 未知类型整体覆盖已知现金原始触发 | 已消除 |
| 双负值组本组 RowRef、自述及日期 note | 正确 |
| 真实零普通金额的非负判断 | 正确 |
| ORDINARY_ONLY 不生成 INCLUDES 专属矛盾 | 正确 |
| 合法空行动文件与未提供文件区分 | 正确 |
| 不可用行动文件拒绝码及 limitations | 正确 |
| 异日可靠日期、类型未知、symbol 可靠的 absent | 正确 |
| 当日候选与异日 unknown 主引用隔离 | 正确 |
| 两条异日证据通道的 RowRef 隔离 | 正确 |
| hypothesis usable-only 原始缺失金额场景 | 正确 |
| ROC 可用集限定原始场景 | 正确 |
| `provenNegativeDates` 主结论状态等价性 | 正确 |
| finding 排序、ID、manifest、固定键序 | 正确 |
| 53 组双跑序列化 | 字节一致 |
| 性能门禁限额、min-of-3、manifest 行数 | 未退化 |

---

# 6. 总评及修复优先级

| 严重度 | 数量 | 编号 |
|---|---:|---|
| P0 | **0** | 无 |
| P1 | **6** | H-01、H-02、H-03、H-04、H-05、H-06 |
| P2 | **1** | H-07 |
| P3 | **1** | H-08 |

## 建议 fix-7 分组

### 第一组：分配公式的可证性

优先修复 H-01、H-02、H-06。

把以下条件分别传递给公式生成及证据生成：

- 本组金额是否完整；
- 参与相减的金额是否同币种可比；
- 金额与价格是否可比；
- 字段语义是否允许理论计算；
- 各类行动的金额完整性是否影响当前公式。

补齐联合区间与单日区间的币种冲突、双负值、可靠 ROC 被删对照。

### 第二组：删行影响范围与存在性

修复 H-03、H-04、H-05。

分别表达本组金额、联合区间、拆股因子、价格统计样本和异日 symbol 归属受到的影响。对 `observed`、`explanation`、hypothesis、missingEvidence 同时执行断言，避免只修复其中一个输出字段。

### 第三组：可追溯性及呈现

修复 H-07、H-08。逐子集列出行身份，处理同日多行的数量表达。

建议复跑时额外保存实际性能 attempts，并补充包含大量行动组及删行的独立性能样本。现有 250k intraday 门禁继续保留。
