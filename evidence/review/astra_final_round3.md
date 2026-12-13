# P048 ActionAudit — T013 Round 3 定向复审报告

**被审提交：`b6946c5`｜结论：NO-GO，暂不可进入 T014 发布冻结。**

本轮复审确认 fix-2 已解决多数原始复现问题，但组合输入仍能产生错误的 `CONSISTENT` 和 `CONFIRMED_INCONSISTENCY`。尤其是多字段 CSV 错误、未终止引号吞并后续记录，以及被删日线未传播至 session 检查。

| 项目 | 结果 |
|---|---:|
| 复审条目 | 21 |
| FIXED | 16 |
| PARTIALLY_FIXED | 5 |
| NOT_FIXED | 0 |
| 新发现 P0 | 3 |
| 新发现 P1 | 2 |
| 新发现 P2 | 2 |
| 新发现 P3 | 0 |
| 单元测试 | **262/262 通过** |

本轮使用本地源码、合成 CSV、实际 `handleAuditRequest` Worker 处理函数及独立 Python oracle。额外复现脚本仅存放在 `/tmp`，未修改仓库受版本控制的文件。首次单测因沙箱限制无法启动 Python，解除该执行限制后完整复跑通过。

冻结规格在当前工作树内没有副本，使用了本地已有的 `p048-extracted/PROJECT_BOOK.md`、`IMPLEMENTATION_PLAN.md`，版本均为 1.0.0。浏览器 E2E 和性能门禁本轮进行了源码与断言复查，未重新计时运行。

另有一处术语差异：实际冻结规格 §6.5 和代码使用 `SUSPECTED_ANOMALY`，下文简称 SUSPECTED。

---

# 1. 逐条裁定表

为缩短表格，以下文件使用简写，行号均针对 `b6946c5`。

| 简写 | 实际文件 |
|---|---|
| CSV | `src/io/csv.ts` |
| W | `src/worker/audit.worker.ts` |
| A | `src/core/audit.ts` |
| S | `src/core/split-audit.ts` |
| D | `src/core/distribution-audit.ts` |
| T | `src/core/session-audit.ts` |
| V | `src/core/validate.ts` |
| E | `src/core/evidence.ts` |
| O | `oracle/reference_math.py` |
| RD | `tests/unit/repro-r2-dropped.test.ts` |
| RS | `tests/unit/repro-r2-status.test.ts` |
| RC | `tests/unit/repro-r2-csv.test.ts` |
| OP | `tests/unit/oracle-parity.test.ts` |
| E2E | `tests/e2e/audit-flow.spec.ts` |

测试名称较长的，以文件行号及可唯一定位的用例名称前缀标识。

## 1.1 Round 1 遗留六项

| ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
|---|---|---|---|---|
| R-04 | **PARTIALLY_FIXED** | CSV:435–479；W:183–188；T:209–220、455–465 | `repro-r04-r08-r10-r17-sessions.test.ts:47` `session is not consistent when a same-day bar has no label`；RD:81、105。部分有效，主要断言非一致 | 直接缺标签、非法日历日期、空 symbol 已修复，但多畸形字段和吞行仍可绕过保守归属，见 M-01、M-02。 |
| R-05 | **PARTIALLY_FIXED** | D:358–359、403–404、799–852、885–891 | RD:55 `both interval members downgrade...`、129 `report shape stays valid...`、210 `distribution is not CONSISTENT...`。覆盖原始路径，但未精确验证全部成员和引用 | 已实现区间传播及合成组，但多个畸形字段仍可能造成错误行动归属，且缺 symbol、日期可靠时存在区间外误降级。 |
| R-11 | **FIXED** | W:125–149、166–173；E:376–397 | `repro-r11-r12-r14-traceability.test.ts:45` `every row ref resolves to exactly one manifest hash`；RS:108、136。有效 | Worker 全部 sourceFile 使用角色身份，manifest 保留原名。额外实测三文件同名和冒号字面名均唯一解析。 |
| R-14 | **FIXED** | CSV:566–581；V:63–65、121–124；E:412–470 | `validation-codes.test.ts:34、47、56`，RS:158、170、186。有效 | 输入解析失败与已解析的域矛盾分级分离，码集互斥且有陈旧码检查。负数 CSV 的词法分类另见观察说明。 |
| R-18 | **FIXED** | O:161–208、220–308、310–347、360–445 | OP:174、195、225、280 四项现算测试。有效但覆盖范围有限 | R2 指定的锚点、INCLUDES、断链、同日多拆股四个数学差异已对齐。未证明完整解析及 droppedRows 等价。 |
| R-21 | **FIXED** | `src/ui/App.tsx:56–86、132–156、271、294`；`ImportWizard.tsx:110–119、133–139` | E2E:234 flow 10、258 flow 11。有真实时序断言，但双向并发覆盖不足 | demo 和手动导入已共享每角色代次，过期读取不得提交或清除新代次加载状态。 |

## 1.2 Round 2 新发现十五项

| ID | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
|---|---|---|---|---|
| N-01 | **FIXED** | D:824–841、885–891 | RD:55 `both interval members downgrade when one member amount is missing`。偏弱 | 区间内归并去重后传给每个成员。本轮实测两个成员均 INDETERMINATE 且引用同一被删行；原测试只要求结果非空且均非一致。 |
| N-02 | **PARTIALLY_FIXED** | CSV:435–456、467–479；T:455–465 | RD:81 `a 2026-02-30 intraday row...`、105 `the dropped row is not silently attributed...`。部分有效 | R2 两个原始输入已修复，多个错误字段仍会错误保留猜测出的身份，见 M-01。 |
| N-03 | **FIXED** | D:358–359、478–489；E:275、280 | RD:129 `report shape stays valid when every cash row of a date was dropped`。有效但不充分 | 合成组有被删记录引用，报告结构有效。本轮另验证实际 actions 行号。 |
| N-04 | **FIXED** | D:300–335 | RS:58 `double-count match does not CONFIRM...`、84 `a plain mismatch also downgrades...`。有效 | 三个确认分支共用 `confirm()`，UNKNOWN 统一降 SUSPECTED，匹配时保持 INDETERMINATE。 |
| N-05 | **FIXED** | W:118–149、164–173；E:376–397 | RS:108 `every RowRef resolves to exactly one manifest entry...`、136 `identities stay unique...`。强 | 直接检验身份集合唯一及全部 RowRef 恰映射一个 manifest 条目，符合 §7.4。 |
| N-06 | **FIXED** | CSV:40、566–581；V:121–124；E:438–447 | RS:158 `volume "N/A"...`、170 `split_num "unknown"...`、186 `a parsed but misdirected split ratio...`。有效 | 非数值和超长整数均进入 INVALID_NUMBER，已解析的反向比例仍确认矛盾。 |
| N-07 | **FIXED** | D:179–189、403–404、459–461、917–933 | RD:153 `theoretical cumulative stays undefined...`、397 `the observed chain continues...`。强 | 缺失金额使理论乘数及后续累计保持 undefined，观察链独立。 |
| N-08 | **FIXED** | S:151–177 | RS:204 `recorded 21:10 with observed 1.9...`、223 `a separated alternative still confirms...`。强 | 已按协调员修订的三条件标准同时验证阴性及阳性。 |
| N-09 | **FIXED** | O:175–194、243–308、310–347、415–445 | OP:174、195、225、280。有效 | Python 独立计算四种原始差异，当前 parity 全过。 |
| N-10 | **FIXED** | `App.tsx:70–86、139–154`；`ImportWizard.tsx:112–118、134` | E2E:258 `flow 11: demo load and manual pick share the load generation...`。部分有效 | 代码代次守卫成立。flow 11 第二次 demo 在手动读取完成后启动，未真正覆盖相反方向并发。 |
| N-11 | **PARTIALLY_FIXED** | CSV:120–214、446–456、489–495 | RC:50、60、75、98、109、129、137。部分有效 | 尾随畸形引号恢复已修复。未终止引号仍可能吞后续有效行，单行多个错误也仅保存首个错误。 |
| N-12 | **FIXED** | `src/ui/Findings.tsx:52、100` | E2E:293 `flow 12: findings count matches the rendered rows beyond one page`。有效 | 数量同时区分 rendered、matching、total，测试验证 250/251 和展开结果。 |
| N-13 | **FIXED** | D:449–460、585–594、686–692、844–852 | RD:182 `distribution is not CONFIRMED...`、325 `downgrades the recorded split check...`。部分有效 | 区间内删除拆股使剥离因子不可计算，实际返回 INDETERMINATE。原始分配测试只要求非确认。 |
| N-14 | **PARTIALLY_FIXED** | D:799–803；S:240–248；CSV:446–462 | RD:210 `distribution is not CONSISTENT when a same-date row of unknown type was dropped`。偏弱 | 普通拼写错误已覆盖两个检查通道，但畸形 action_type 作为第二个错误字段时可被错误认作已知现金类型，见 M-01。 |
| N-15 | **FIXED** | W:196–203；S:200–211、233–239、417、798–820；D:469–471、857–865 | RD:235、262、284、303、374。有效，首个用例偏弱 | R2 指定的拆股与分配传播已经实现，满窗、短窗、区间隔离及双向降级实测正确。日线到 session 的遗漏单列 M-03。 |

**裁定口径：** 对原始缺陷已经修复、但新增独立检查通道遗漏的情况，保留原条目 FIXED 并新增 M 项。对于同一个归属或错误恢复契约仍存在直接反例的条目，判 PARTIALLY_FIXED。

## 1.3 FIX2_REPORT §5 五项偏离复核

| 偏离 | 裁定 | 代码与理由 |
|---|---|---|
| ① 未识别类型扩大至拆股窗口 | **接受，有实现例外** | S:240–248 排除已知现金类，将其余可能含拆股的记录按窗口保守传播。S:188–192、417 保证只降不升。正常未知字符串路径正确，但多错误字段使类型被错误恢复，见 M-01。 |
| ② 理论链断裂扩展至货币冲突、派生负值 | **接受** | D:397–410、459–461、921–925；O:415–438。输入单位冲突或普通金额为负时无法建立可信乘数，断链符合 §6.3、§6.5。 |
| ③ tokenizer 错误字段不得用于归属 | **原则接受，实现不完整** | CSV:167–180 使用 `error ??=`，CSV:450–456 只排除单个 fieldIndex。多字段错误和未终止引号存在 M-01、M-02。 |
| ④ 分配价格覆盖包含两端点 | **接受** | D:857–865。与端点同日的被删价格可能竞争端点，实测重复日期同时触发 VALIDATION 及分配降级。行动日期仍应采用开闭区间。 |
| ⑤ 移除 PARSE_STRUCTURE_MISMATCH | **接受** | CSV:120–214、379；E:438–452；`validation-codes.test.ts:34–54`。单 tokenizer 后无需双扫描一致性错误码，现有码集检查通过。 |

五项偏离中，**第三项的实际实现产生了新的 P0 反例**。

---

# 2. droppedRows 传播矩阵抽查

## 2.1 测试方法

直接调用 `src/worker/audit.worker.ts` 导出的 `handleAuditRequest`，传入 UTF-8 CSV 字节，检查 RESULT 中的 findings、状态、counterEvidence、missingEvidence、manifest 和 RowRef。

测试配置：

```text
priceBasis              UNADJUSTED
volumeBasis             UNADJUSTED
adjCloseSemantics       TOTAL_RETURN_ADJUSTED
dividendsFieldSemantics ORDINARY_ONLY
```

基础数据为 X，日期 2026-03-05 至 2026-03-14：

```csv
symbol,date,open,high,low,close,adj_close,volume
X,2026-03-09,100,100,100,100,98,1
X,2026-03-10,50,50,50,50,50,2
```

03-05～09 每日使用首行数值，03-10～14 每日使用第二行数值，构成拆股前后各五行。

基础行动：

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
X,2026-03-10,stock_split,,2,1
X,2026-03-10,cash_dividend,2,,
```

基础 intraday：

```csv
symbol,session_date,timestamp,session,open,high,low,close,volume
X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
```

基础结果为 SPLIT CONSISTENT、DISTRIBUTION CONFIRMED、SESSION CONSISTENT。刻意保留一个分配不匹配，便于检查 CONFIRMED 的降级方向。移除拆股行动后，分配基线为 CONSISTENT，跳变假设为 SUSPECTED。

下表使用：

- **C** = CONSISTENT
- **I** = INDETERMINATE
- **S** = SUSPECTED_ANOMALY
- **F** = CONFIRMED_INCONSISTENCY
- `p12`、`a4`、`i3` 分别表示 prices 第 12 行、actions 第 4 行、intraday 第 3 行。实际 RowRef 包含完整角色身份。

## 2.2 组合测试结果

| # | 组合与关键输入 | 预期 | 实际路径与结果 | 判定 |
|---|---|---|---|---|
| 01 | 价格，归属齐全，追加 `X,2026-03-10,abc,50,50,50,50,2` | 拆股 C→I，分配 F→S，validation I | CSV:563、507 → W:198–203 → S:233–239、417；D:469–471、857–865。实际 I/S/I，均引用 p12 | 正确 |
| 02 | 价格，归属齐全，追加同日有效重复价格 | 拆股 C→I，分配 F→S，重复键 validation F | V:74–77 → W:48–70、198–203 → S:417、D:469。实际 I/S/F，引用 p12 | 正确 |
| 03 | 无拆股记录，价格重复 | 无记录假设保持 S，不得 C/F，并附缺失事实 | S:798–820、842。实际 S，引用 p12，missingEvidence 有 dropped | 正确 |
| 04 | 现金，归属齐全，追加 `X,2026-03-10,cash_dividend,,,` | 分配 I，拆股不受已知现金类型影响 | V:133–136 → W:189–195 → D:403–404、824–841。实际 I，引用 a4；拆股 C | 正确 |
| 05 | 仅 03-08、03-10 两个价格端点，03-09 缺金额，03-10 有现金 | 两个区间成员均 I，引用同一被删行 | D:824–841、868–891。实际 03-09、03-10 均 I、均引用 a3 | 正确 |
| 06 | 拆股方向错误 `X,2026-03-10,stock_split,,1,2` | 拆股 I、分配 I、validation F | V:121–124 → W:189–195 → S:240–248、D:456–460。实际 I/I/F，引用 a4 | 正确 |
| 07 | 未识别类型 `X,2026-03-10,typo,2,,` | 拆股和分配均 I | CSV:591–600、462 → S:240–248、D:799–803。实际 I/I，引用 a4 | 正确 |
| 08 | 拆股，仅 symbol 可提取 `X,xxx,stock_split,,x,1` | X 的相关拆股和分配均 I | CSV:435–440 → S:246–248、D:847–849。实际 I/I，均引用 a4，但分配误称确定落在区间内 | 状态正确，M-06 |
| 09 | intraday，归属齐全，session=`bad` | SESSION C→I，validation I | CSV:591–600 → W:183–188 → T:209–220、309–315、370–376。实际 I，引用 i3 | 正确 |
| 10 | intraday，归属齐全，timestamp=`2026-03-10Z` | SESSION C→I | CSV:489–507 → T:455–465、209–220。实际 I，INVALID_TIMESTAMP，引用 i3 | 正确 |
| 11 | intraday，仅 symbol，session_date=`xxx` | X 全部 session I | CSV:435–440 → T:455–465。实际 I，引用 i3，注明归属不明 | 正确 |
| 12 | intraday，symbol、session_date 均空 | 所有相关 session I | CSV:467–479 → T:455–465。实际 I，引用 i3；validation MISSING_SYMBOL、MISSING_VALUE | 正确 |
| 13 | intraday，volume 为 65 位数字 | 行级输入不足，SESSION I | CSV:566–581 → W:183–188 → T:215–220。实际 I，INVALID_NUMBER，引用 i3 | 正确 |
| 14 | intraday，末行 session=`"regular`，引号未终止 | SESSION I，引用起始物理行 | CSV:164–172、489–495 → T:455–465。实际 I，引用 i3，PARSE_UNTERMINATED_QUOTE | 正确 |
| 15 | intraday，两个字段均为畸形尾随引号 | symbol 不可靠，X session 应 I | CSV:178–186、450–456 → T:455–465。实际 X 为 C，另生成错误身份的 I | **错误，M-01** |
| 16 | intraday，Y 未终止引号后接 X 有效冲突 bar | 后续记录恢复，或相关检查保守降级 | CSV:164–172、201–204 → T:455–465。实际 X 为 C，冲突 bar 消失 | **错误，M-02** |
| 17 | 价格，同日 50 和 70 两条冲突日线，同时提供 intraday 50 | 所有依赖该日线的检查降级 | A:138–151。拆股 I、分配 S，session 仍 C；交换两行，session 变 F | **错误，M-03** |
| 18 | actions 超限，1 条拆股加 10000 条现金 | 超限输入明确拒绝，或相关假设显式携带不可用行动文件事实 | CSV:408–410 → W:137–140、189–195。validation I，跳变 S，但无行动文件丢失证据 | **证据缺口，M-04** |
| 19 | 全部现金记录被删，仅 `X,2026-03-10,cash_dividend,,,` | 产生合成组 I，证据不得为空 | D:358–359、478–489、575–584。实际 I，引用 a2 | 正确 |
| 20 | action_type 未终止 `X,2026-03-10,"bad` | 类型不可靠，拆股与分配均 I | CSV:450–462 → S:240–248、D:799–803。实际 I/I，引用 a4 | 正确 |

## 2.3 边界专项 A：价格窗口

| 场景 | 输入变化 | 实际结果 | 判定 |
|---|---|---|---|
| 满前窗首行之前一天 | 03-05 至 03-09 满五行，追加 03-04 坏价格 | SPLIT C，不引用该行 | 正确 |
| 满后窗末行之后一天 | 03-10 至 03-14 满五行，追加 03-15 坏价格 | SPLIT C，不引用该行 | 正确 |
| 短前窗 | 删除原 03-05，追加 03-04 坏价格 | SPLIT I，引用 p11 | 正确 |
| 短后窗 | 删除原 03-14，追加 03-15 坏价格 | SPLIT I，引用 p11 | 正确 |
| 满窗端点同日重复 | 追加 03-10 重复价格 | SPLIT I，引用 p12 | 正确 |
| 下一拆股隔离界 | 增加 03-13 拆股，同时追加 03-13 重复价格 | 03-10 仍 C，03-13 检查引用被删行并降级 | 正确 |

核心判定在 `src/core/split-audit.ts:200–211`：

```ts
if (lowerInclusive !== undefined && date < lowerInclusive) return false;
if (upperExclusive !== undefined && date >= upperExclusive) return false;
if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
return true;
```

该实现正确区分了满窗位移、短窗可补入以及相邻事件隔离界。

**裁定：此专项未发现新的窗口方向错误。**

## 2.4 边界专项 B：分配区间外行动

检查目标区间 `(2026-03-09, 2026-03-10]`。

| 输入变化 | 预期 | 实际 | 判定 |
|---|---|---|---|
| 被删拆股 exDate=03-09 | 不影响 03-10 分配 | 03-10 保持 F | 正确 |
| 被删拆股 exDate=03-11 | 不影响 03-10 分配 | 03-10 保持 F | 正确 |
| 被删现金 exDate=03-09，symbol=X | 独立形成前一区间合成组 | 03-09 I，03-10 保持 F | 正确 |
| 被删现金 exDate=03-11，symbol 为空 | 日期足以排除 03-10 区间 | 03-10 从 C 降 I | **错误，M-05** |
| 被删现金 exDate=03-09，symbol 为空 | 左端点之外，不应影响当前区间 | 03-10 从 F 降 I | **错误，M-05** |

已知拆股路径 `D:844–852` 正确使用开闭区间。现金不可归属路径 `D:837–839` 仅过滤 symbol，遗漏仍然可靠的日期条件。

## 2.5 两条不变量裁定

### 不变量 ①：只降不升

`S:188–192` 的公共降级函数本身正确：

```ts
if (status === 'CONSISTENT') return 'INDETERMINATE';
if (status === 'CONFIRMED_INCONSISTENCY') return 'SUSPECTED_ANOMALY';
return status;
```

本轮额外检查了含 `DROPPED` 反证的 findings，均未保留 C 或 F。

但**系统级不变量不成立**。M-01、M-02、M-03 都能让被删事实根本没有进入目标检查，使其继续给出 C 或 F。仅验证降级函数无法发现这些错误。

### 不变量 ②：降级必须有被删行证据及 missingEvidence

正常行级传播路径通过抽查：

- 拆股记录型：S:370–379、388–397。
- 无记录假设：S:808–820。
- 分配：D:575–605、677–700。
- Session：T:309–315、370–376。

直接命中的行级测试均有实际 RowRef 和说明缺失的 missingEvidence。

存在三个例外：

1. 未进入检查的被删行完全缺证，见 M-01～M-03。
2. 文件级拒绝未转为相关检查的缺失输入证据，见 M-04。
3. 不可归属的行动被表述为确定落入区间，见 M-06。

### PARSE_DROPPED 与 VALIDATION_DROPPED

W:48–70、183–203 将解析和验证两阶段都汇入相同的 dropped 上下文。实际记录通常携带具体错误码，`PARSE_DROPPED`、`VALIDATION_DROPPED` 是找不到具体错误码时的回退值。

本轮对照确认：

| 删除原因 | validation | 拆股 | 分配 |
|---|---|---|---|
| 价格非数值 | I | I | S |
| 重复有效价格 | F | I | S |
| 行动拆股比例非数值 | I | I | I |
| 行动拆股方向矛盾 | F | I | I |

同一行的 VALIDATION F 与相关业务检查 I/S 可以同时成立。前者确认输入自身已经违反确定性约束，后者说明剩余输入不足以支持业务结论。

---

# 3. 新发现

## M-01 — P0：同一记录多个畸形字段，后续错误字段仍被当作可靠身份

**位置**

- `src/io/csv.ts:135–139、164–180、446–462`
- `src/core/session-audit.ts:455–465`
- `src/core/split-audit.ts:240–248`

**触发条件**

一个 CSV 逻辑记录有两个以上畸形字段。tokenizer 只保留第一个错误的 fieldIndex。

```ts
error ??= {
  code: 'INVALID_CSV',
  ...
  fieldIndex: cells.length,
};
```

归属判断只排除这个索引：

```ts
return tokenizerError.code === 'PARSE_UNTERMINATED_QUOTE'
  ? columnIndex < tokenizerError.fieldIndex
  : columnIndex !== tokenizerError.fieldIndex;
```

第二个畸形字段的恢复值被认作可靠值。

### 本地行为复现 A：session

在基础日线下提交：

```csv
note,symbol,session_date,timestamp,session,open,high,low,close,volume
a,X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
"a"b,"Y"z,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
```

通过 Worker 运行，实际得到：

```text
SESSION X   2026-03-10 CONSISTENT
SESSION Yz  2026-03-10 INDETERMINATE
VALIDATION INVALID_CSV INDETERMINATE
```

X 的检查没有引用第 3 行。

第二个字段 `"Y"z` 本身已经畸形，恢复出的 `Yz` 无法作为可靠 symbol。

### 本地行为复现 B：拆股

在基础行动之后追加：

```csv
"X"z,2026-03-10,"cash_"dividend,2,,
```

实测：

```text
SPLIT         CONSISTENT
DISTRIBUTION  INDETERMINATE
VALIDATION    INVALID_CSV
```

仅保留一个错误字段作为对照：

```csv
X,2026-03-10,"cash_"dividend,2,,
```

实测 SPLIT 和 DISTRIBUTION 均为 INDETERMINATE。

增加一个错误字段反而使拆股检查恢复为 CONSISTENT，直接违反只降不升原则。

**期望行为**

依据 §6.2、§6.4、§6.5、§7.4 及计划 §0，所有畸形字段都必须视为不可可靠提取。

**建议修复**

tokenizer 独立保存：

- 首个或全部诊断错误。
- 全部不可靠字段索引。
- 未终止引用导致的不可提取起始索引。

归属逻辑按完整可靠性集合判定。增加 symbol、date、action_type 分别为第二个错误字段的回归。

---

## M-02 — P0：未终止引号吞并后续有效记录，可令其他 symbol 误判一致

**位置**

- `src/io/csv.ts:147–172、199–204、489–495`
- `src/core/session-audit.ts:455–465`
- `tests/unit/repro-r2-csv.test.ts:98–107`

**输入构造**

基础日线 X 在 03-10 的 OHLC 均为 50，volume=2。

```csv
symbol,session_date,timestamp,session,open,high,low,close,volume
X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
Y,2026-03-10,"bad
X,2026-03-10,2026-03-10T10:00:00Z,regular,70,70,70,70,2
```

**实际路径**

tokenizer 搜索后续闭引号失败后执行：

```ts
segments.push(text.slice(segmentStart, length));
...
index = length;
```

第 4 行进入第 3 行的未终止字段。只生成一条属于 Y 的 droppedRow。

**本地 Worker 实测**

```text
SESSION X  CONSISTENT
SESSION Y  INDETERMINATE
VALIDATION PARSE_UNTERMINATED_QUOTE row=3
```

删除第 3 行、保留两条 X bar 的对照结果：

```text
SESSION X  CONFIRMED_INCONSISTENCY
```

损坏的 Y 行导致 X 的真实冲突数据消失，X 获得错误一致结论。

**期望行为**

依据 §6.4、§6.5、§7.4 和 N-11 裁定，后续可恢复记录应保留。无法无歧义恢复合法多行引用时，必须将未解析尾部可能涉及其他记录这一事实传播至相关检查。

现有 RC:98 测试把未终止引号放在文件最后，没有覆盖后续有效数据。

**建议修复**

保留合法多行引用语义。确认 EOF 未闭合之后，再采用明确的错误恢复策略；如果无法可靠恢复边界，至少将未解析尾部作为归属不明的输入缺失传播，禁止据此确认一致。

---

## M-03 — P0：被删日线未传播至 session，重复日线顺序决定 C 或 F

**位置**

- `src/core/validate.ts:71–77、89–98`
- `src/worker/audit.worker.ts:196–203`
- `src/core/audit.ts:138–151`
- `src/core/session-audit.ts:423–433、455–476`

**根因**

W 已构造 `droppedPrices`，拆股和分配均收到它，但 session 调用为：

```ts
checkSessions(
  input.prices,
  input.intraday,
  config,
  input.droppedIntraday ?? [],
)
```

没有传递 droppedPrices。

**输入构造**

同一 symbol、日期的两条合法日线彼此冲突：

```csv
symbol,date,open,high,low,close,adj_close,volume
X,2026-03-10,50,50,50,50,50,2
X,2026-03-10,70,70,70,70,50,2
```

intraday：

```csv
symbol,session_date,timestamp,session,open,high,low,close,volume
X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
```

使用基础前后价格及行动，通过 Worker 运行两次，仅交换这两条日线的文件顺序。

| 文件顺序 | SPLIT | DISTRIBUTION | SESSION | VALIDATION |
|---|---|---|---|---|
| 50 在前，70 在后 | I | S | **C** | F，重复键 |
| 70 在前，50 在后 | S | S | **F** | F，重复键 |

两次 SESSION 均没有被删日线 RowRef 和 missingEvidence。

**期望行为**

依据 §6.4 的日线对照要求、§6.5 的充分输入要求及本轮“可能影响的全部检查”原则，存在同日竞争日线时无法确定应使用哪一条作为可靠基准。

建议两者统一为 INDETERMINATE，至少不得保留 C 或 F。

fix-2 原裁定列举价格传播时仅明确写出拆股和分配，这里属于此前未列出的跨检查遗漏。

**建议修复**

为 `checkSessions` 增加被删日线上下文。按 symbol、date 归属，未知日期扩大至该 symbol 全部 session，未知 symbol 再保守扩大。证据中区分被删日线和被删 intraday。

---

## M-04 — P1：行动文件整体超限时，相关假设缺少行动输入不可用证据

**位置**

- `src/io/csv.ts:395–410`
- `src/worker/audit.worker.ts:137–140、166–173、189–195`
- `src/core/audit.ts:106–111、138–147`
- `src/core/split-audit.ts:798–820`

**输入构造**

保留基础 100→50 价格数据，行动文件为：

```text
第 2 行      X,2026-03-10,stock_split,,2,1
其余 10000 行 X,2026-03-10,cash_dividend,2,,
```

共 10001 条数据记录，超过 `src/core/types.ts:113` 的 10000 限制。

**本地 Worker 实测**

```text
manifest.actions.rowCount = 10001
VALIDATION TOO_MANY_ROWS  INDETERMINATE
SPLIT                     SUSPECTED_ANOMALY
DISTRIBUTION              无结果
```

SPLIT 的 dropped 反证为空，missingEvidence 未指出行动文件超限而整体不可用。

CSV:408–410 在建立逐行 droppedRows 之前返回。随后核心以空行动数组生成无记录假设。

**期望行为**

依据 §6.2、§6.5、§7.4，输入文件存在但整体无法审计时，应区分：

- 已完整审计，未找到对应行动。
- 行动文件无法解析，因此无法判断是否存在记录。

当前 validation 和全局 limitations 能提示错误，但单条假设的证据链不足。

**严重度说明**

实测假设仍被限制在 SUSPECTED，没有观察到误确认，故列 P1。

**建议修复**

增加文件级输入完整性状态。对超限、缺少必要列等整体拒绝场景，阻止相关审计运行，或向相关 findings 提供文件级缺失事实及可定位的文件引用。无需为超限文件创建大量虚构 droppedRows。

---

## M-05 — P2：现金行动缺 symbol 但日期可靠，错误影响区间外分配

**位置**

- `src/core/distribution-audit.ts:803–816、824–840`
- 对照 `src/core/distribution-audit.ts:844–852`

**输入构造**

基础价格数据，行动仅包含：

```csv
symbol,ex_date,action_type,cash_amount,split_num,split_den
X,2026-03-10,cash_dividend,2,,
,2026-03-11,cash_dividend,2,,
```

目标区间为 `(03-09,03-10]`。

**本地 Worker 实测**

| 输入 | 03-10 分配结果 |
|---|---|
| 只有第 2 行 | CONSISTENT |
| 追加缺 symbol 的 03-11 行 | INDETERMINATE，引用 actions:3 |

代码：

```ts
for (const entry of unattributable) {
  if (entry.symbol === undefined || entry.symbol === symbol) add(entry);
}
```

即使 exDate 已可靠提取，日期约束也被丢弃。

**期望行为**

依据 §6.3、§6.5 及本轮区间外边界要求，未知 symbol 应扩大可能的 symbol 集合，仍然可以使用可靠日期排除无关区间。

03-11 的现金记录不会落入截至 03-10 的观察区间。

**严重度说明**

属于过度保守，未产生错误确认或错误一致。

**建议修复**

现金不可归属路径与 `clusterSplitDropped` 共用开闭区间过滤逻辑，分别判断 symbol 和日期的可靠性。

---

## M-06 — P2：不可归属的行动在证据中被描述为确定落在区间内

**位置**

- `src/core/distribution-audit.ts:575–594、680–692、844–852`
- 对照 `src/core/distribution-audit.ts:693–700`

**输入构造**

```csv
X,xxx,stock_split,,x,1
```

exDate 不可提取，symbol 为 X。

**实际输出**

分配降级 INDETERMINATE，引用正确的 actions 第 4 行，但 missingEvidence 输出：

```text
1 split record(s) inside the observation interval were dropped
before the audit (INVALID_DATE); the split factor is unknown.
```

同一输入的拆股检查正确说明了无法归属日期：

```text
at least one dropped row could not be attributed to a symbol or date
```

**期望行为**

依据 §7.4 和计划 §0.8，应区分已确定落入区间和无法排除落入区间。

当前日期为 `xxx`，没有证据证明它一定发生在该区间内。

**建议修复**

与 D:693–700 的价格分支一致，为现金及拆股行动分别增加不可归属说明，并在缺失证据中保留归属不确定性。

---

## M-07 — P1：仅含未终止空引用的错误记录未计入 manifest 行数

**位置**

- `src/io/csv.ts:164–172、355–356、395–401、483–495`
- `src/worker/audit.worker.ts:166–173`

**输入构造**

```csv
symbol,session_date,timestamp,session,open,high,low,close,volume
X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2
"
```

**本地 Worker 实测**

```text
manifest.intraday.rowCount = 1
VALIDATION PARSE_UNTERMINATED_QUOTE row=3
SESSION INDETERMINATE
counterEvidence RowRef = intraday:same:3
```

tokenizer 将最后一条错误记录恢复为 `cells=['']`，并携带错误。

计数阶段：

```ts
if (isBlank(cells)) continue;
```

实际处理阶段：

```ts
if (tokenized.error === undefined && isBlank(cells)) continue;
```

同一条记录在两处受到不同处理。它进入了错误与被删证据，却没有计入 manifest 数据记录数。

**期望行为**

依据 §7.4 的 manifest 行数与原始输入可追溯要求，计数阶段和实际记录处理阶段应采用一致的空记录标准。

这里存在两条逻辑数据记录，其中一条解析失败。其他普通解析失败的数据行会被计入 rowCount。

**严重度说明**

该例实际状态降级正确，但 manifest 对实际参与解析和错误报告的数据记录计数不完整。由于本项目以可核验审计证据为发布条件，列 P1。

**建议修复**

统一 `isIgnorableRecord()` 判定，并用于数据行计数与逐行处理。增加仅含 `"`、空引用未闭合以及正常空行的对照回归。

---

# 4. 新代码面审查

## 4.1 单一 tokenizer

| 检查点 | 证据 | 结论 |
|---|---|---|
| 快速路径 | CSV:120–128 | 无引号、无 CR 时按 LF 分割，普通输入物理行号正确 |
| 慢速路径 | CSV:130–214 | 正常引号字段、转义引号、分隔符处理集中于同一个状态机 |
| 字段起始引号 | CSV:140–162 | 仅字段开头进入 quoted 状态 |
| 字段内引号 | CSV:189–197；`repro-csv-quote-scan.test.ts:16` | C-02 语义成立，`AB"CD` 保留字面引号 |
| 尾随畸形引号 | CSV:174–186；RC:50、60、75 | 单个错误可定位，下一记录继续解析 |
| 未终止引号位于 EOF | CSV:164–172；RC:98、109 | 起始物理行正确 |
| 未终止引号后仍有记录 | CSV:147–172 | **M-02，错误吞行** |
| 多个错误字段可靠性 | CSV:167–180、450–456 | **M-01，只跟踪首个错误** |
| 引号内 CRLF | CSV:152、165；RC:137 | 既有测试通过，后续物理行正确 |
| CR-only | RC:129 | 通过 |
| 空文件 | CSV:373–383 | 本轮实测 EMPTY_FILE，0 行 |
| 仅表头 | CSV:392–401、483–487 | 本轮实测 0 行、无行级错误 |
| BOM+CRLF | CSV:373、120–214 | 本轮实测两条数据 sourceRow 为 2、3，与 LF 快速路径一致 |
| 未终止空字段计数 | CSV:398、487 | **M-07，计数和处理标准不一致** |

关于字段超长：当前真正参与本轮实测的是 65 位整数字段上限，CSV:570。没有将整数长度限制扩大解释成所有文本字段都存在相同长度限制。

### 负量分类观察

CSV:40 的整数正则为 `/^\d+$/`，所以 CSV 中的 `-1` 实际产生 INVALID_NUMBER，未到达 V:63–65 的负量确认分支。本轮实测如此。

这与现有 CSV 测试和整数词法定义相符。`INVALID_VOLUME` 的确定性确认分支仍可处理由其他入口构造的负 bigint。

因此本轮不另计 M 项。但建议冻结前明确文档中“负量确认”指已解析数值域，避免读者预期 `volume=-1` 的 CSV 必然输出 CONFIRMED。

## 4.2 文件身份、anchorIssue 与导出

### 实测身份组合

| prices | actions | intraday | 唯一映射 |
|---|---|---|---|
| `same.csv` | `same.csv` | `same.csv` | 通过 |
| `same.csv` | `prices:same.csv` | `same.csv` | 通过 |

第二组实际身份：

```text
prices:same.csv
actions:prices:same.csv
intraday:same.csv
```

本轮额外执行了以下断言：

- 反序传入三个文件，manifest 顺序仍为 prices、actions、intraday。
- 每个 supportingEvidence 和 counterEvidence 的 `RowRef.file` 恰对应一个 manifest 条目。
- 三个身份均出现在 JSON、HTML 和 CSV 导出中。

代码证据：

| 路径 | 位置 |
|---|---|
| 解析身份 | W:125–149 |
| 原始文件名及 manifest | W:164–173 |
| 无文件名 validation issue 重建身份 | E:392–397 |
| 已有文件身份的 validation issue | E:376–390 |
| JSON RowRef | `src/io/export.ts:53` |
| CSV RowRef | `src/io/export.ts:167–172` |
| HTML RowRef | `src/io/export.ts:212–213` |
| UI 证据 | `src/ui/EvidenceInspector.tsx:18、25–26` |
| UI manifest 原始文件名及角色 | `src/ui/Overview.tsx:46–52` |

**结论：Worker 产品路径未发现身份碰撞或导出身份不一致。**

边界说明：直接调用核心 `runAudit` 并自行传入未规范化的 `sourceFile` 或 `issue.file`，E:377–390 会照用传入值。现有 `audit.test.ts:259、266` 也使用原始文件名。因而身份规范化保证建立在 Worker 输入契约上，不能据此宣称所有任意构造的核心输入均具有规范身份。

## 4.3 Oracle 独立性与 parity

### 独立性裁定：通过

`oracle/reference_math.py:11–18、41–58、555–575` 采用 Python 标准库 decimal、CSV/JSON 及文件读取逻辑。

检查结果：

- 没有从 `expected.json` 获取计算答案。
- 没有调用 TS 产品代码。
- 没有 import 编译后的 TS 产物。
- `fixture.json` 只提供声明配置。
- 使用原始 CSV 重新构造价格、行动及 intraday 数学对象。

`tests/unit/oracle-parity.test.ts:20、41–46、157` 中，expected 文件由测试侧读取，现算 oracle 结果来自独立 Python 进程。

### 新增四项 parity 的实际证明力

| 测试 | Oracle 路径 | TS 对照 | 裁定 |
|---|---|---|---|
| OP:174 锚点合并 | O:220–308 | TS hypotheses 的 candidate 与 window ratio | 真正现算对照，100→50→25 合并为 4:1 |
| OP:195 INCLUDES | O:310–347 | TS ordinaryAmount、TOTAL multiplier | 真正现算对照 |
| OP:225 双断链 | O:360–445 | TS cumulative theoretical、observed | 真正现算，第一组同时检查双方预期为空，第二组直接比较 0.9506 |
| OP:280 同日多拆股 | O:161–208 | TS cumulative factor | 累计因子真正现算对照，窗口两个 ratio 主要由 oracle 侧断言 |

### droppedRows 证明力缺口

**不能将当前 oracle parity 解释为 droppedRows 传播已经独立验证。**

关键原因：

1. O:555–575 直接读取原始 CSV，未实现 Worker 的两阶段 droppedRows 生命周期。
2. OP:225 的缺金额用例直接调用 `parseActionsCsv` 后将 `actions.rows` 传入 `checkDistributionEvents`，未通过 Worker 的 `validateActions` 删除及重建过程。
3. Oracle 的缺金额处理 O:340–347 可以模拟数学输入缺项，但没有覆盖错误 CSV 恢复字段可靠性。
4. 同日多拆股 parity 未逐项比较 TS 与 oracle 的全部窗口证据。

未证明的范围包括：

- PARSE_DROPPED 与 VALIDATION_DROPPED 的等价传播。
- 不可归属 symbol/date 的扩散范围。
- 被删价格对拆股窗口及分配端点的影响。
- 有效记录与被删记录之间的区间聚合。
- 未识别行动仍可能是拆股的处理。
- 具体报告状态、RowRef、missingEvidence、manifest 行数。

建议为这些属性维护独立的输入—预期状态矩阵。无需让数学 oracle 再实现整个产品 CSV 解析器。

## 4.4 loadSeq 共享代次

核心实现：

- `App.tsx:70–75` 为每个角色递增代次。
- `App.tsx:76–82` 检查当前代次并仅清理对应 loading。
- `App.tsx:83–86` Remove 使旧代次失效。
- `App.tsx:139–154` demo 按角色取得代次，完成时逐角色判断。
- `ImportWizard.tsx:112–118` 手动读取提交前验证代次。
- `App.tsx:271、294` Continue 和 Run 均受 loadingRoles 限制。

| 交错操作 | 静态追踪结果 |
|---|---|
| demo 读取中手动选择 prices | 手动 prices 代次更大，demo 仅能更新仍有效的 actions |
| 手动读取中点击 demo | demo 取得更大代次，旧手动完成后无法写入 |
| Remove 后旧 demo 完成 | Remove 递增相应代次，旧 demo 不得恢复该角色 |
| 连续两次 demo | 第二次取得两个新代次，第一次完成时两项均过期 |
| demo 完成后手动替换单槽位 | 仅替换该角色，其他角色保持 |
| 旧代次先完成 | `endLoad` 检查 seq，不能提前取消新读取的 loading |
| Run 前 | 当前 UI 按钮要求 loadingRoles.size 为 0 |

**静态裁定：未发现这五种交错下的新代次错误。**

测试覆盖仍有一个明确限制：E2E:258–290 先延迟 demo，再选择手动文件，等待两秒之后重新点击 demo。第二次点击没有与未完成的手动读取交错。

建议增加受控 Promise 的时序测试，明确验证旧读取先完成时 Continue 和 Run 仍然禁用。本轮未将这一补测建议独立计为缺陷。

---

# 5. 回归抽查

## 5.1 AA-01 至 AA-08 精确结果集合

`tests/unit/audit.test.ts:74–84、87–126` 定义精确 category/status 多重集合，并单独计数 CONFIRMED。

本轮完整运行通过。

| Fixture | 预期精确集合 | 实际 | 错误 CONFIRMED |
|---|---|---|---:|
| AA-01 | SPLIT CONSISTENT | 一致 | 0 |
| AA-02 | SPLIT CONSISTENT | 一致 | 0 |
| AA-03 | SPLIT SUSPECTED | 一致 | 0 |
| AA-04 | DISTRIBUTION CONSISTENT | 一致 | 0 |
| AA-05 | DISTRIBUTION INDETERMINATE | 一致 | 0 |
| AA-06 | DISTRIBUTION INDETERMINATE | 一致 | 0 |
| AA-07 | SESSION SUSPECTED | 一致 | 0 |
| AA-08 | SESSION INDETERMINATE | 一致 | 0 |

**通过，8/8 精确集合一致，错误确认合计 0。**

该套测试还逐条检查 supportingEvidence、counterEvidence、alternatives、missingEvidence 非空以及 RowRef 非空，见 `audit.test.ts:100–110`。

范围限制是 fixture helper 直接构造核心输入，干净 fixture 的通过不能反证本轮组合缺陷。

## 5.2 1000 扰动 Worker 路径

`tests/unit/worker.test.ts:138–180`：

- 固定种子 20261213。
- 1000 次扰动。
- 每次生成真实 CSV 字节。
- 调用 `handleAuditRequest`。
- 获取 RESULT 并筛选 SPLIT。
- 每个 SPLIT 状态必须是 SUSPECTED 或 INDETERMINATE。
- 另要求累计检测出的拆股假设大于 300，避免没有任何检测结果造成空通过。

本轮测试实际通过。

**裁定：1000 次 Worker 路径中 0 CONFIRMED、0 CONSISTENT 的约束仍成立。**

这里覆盖的是 Worker 请求处理函数全路径，未涉及浏览器跨线程消息调度。

## 5.3 确定性序列化

| 属性 | 代码 | 测试 | 裁定 |
|---|---|---|---|
| 同输入、配置、createdAt 字节一致 | A:157–164；`export.ts:82–110` | `audit.test.ts:198–201` | 通过 |
| createdAt 单独变化 | `export.ts:86` | `audit.test.ts:204–213` | 通过 |
| findings 排序 | A:56–76、157 | `export.test.ts:154–160` | 有覆盖，主要验证行号排序 |
| ID 分配 | A:157–158 | `audit.test.ts:124–126`；`export.test.ts:160` | 通过 |
| manifest 顺序 | A:117–120、164 | `worker.test.ts:47`，本轮额外反序三文件测试 | 通过 |
| JSON 顶层、summary、config、finding 键序 | `export.ts:82–110` | `export.test.ts:82–112、140` | 通过 |

`export.test.ts:154` 用例名称声称覆盖 category、symbol、event date 和首引用排序，但实际构造的是两条 VALIDATION issue，主要区分 row 3 和 row 9。

建议补充多类别、多 symbol、同日期并列的排序回归，现有检查没有独立证明所有比较器分支。

## 5.4 性能门禁证明力

`tests/privacy/perf.spec.ts:48–74、99–126`：

| 性能场景 | 当前断言 |
|---|---|
| 50000 日线 | manifest prices 精确等于 50000，限时 5 秒 |
| 250000 intraday | manifest prices=2500、intraday=250000，限时 8 秒 |
| 植入异常 | 250k 场景额外要求至少一个 SPLIT finding 可见 |

当前断言确实比仅等待结果页面展示更强。

但 W:166–173 使用的是：

```ts
pricesParsed.dataRowCount
actionsParsed.dataRowCount
intradayParsed.dataRowCount
```

CSV:395–401 在正式逐行解析和业务验证之前计算该数字。

所以该门禁能证明文件中的逻辑数据记录规模，无法单独证明有多少有效记录实际经过核心聚合。M-07 还揭示某些 tokenizer 错误记录甚至存在计数不一致。

**明确意见：需要补有效行数断言。**

建议保留现有 manifest 行数检查，再增加：

1. 合成性能输入的解析错误和验证错误数量均为 0。
2. `pricesValidated.rows.length` 精确等于 50000 或 2500。
3. `intradayValidated.rows.length` 精确等于 250000。
4. performance fixture 的被删行数明确为 0。
5. 植入异常按预期 symbol、eventDate、category、status 精确匹配。

可通过测试专用统计、独立 fixture 验证或 Worker 测试获取这些数据，不一定需要修改冻结报告 schema。

当前性能用例只断言一个 SPLIT 可见，尚不能严密证明可见项就是预先植入的那一条。

该项延续 R2 观察意见。本轮未重新测量实际耗时，也未额外计入 M 项。

---

# 6. 已查无发现项

以下路径已经实测或完成针对性代码审查，在列明范围内无需重复从零审查。

| 路径 | 范围及结论 |
|---|---|
| 拆股满窗位移 | 首行之前一天、末行之后一天均不会误降级 |
| 拆股短窗 | 两侧可补入范围内的被删价格均会降级 |
| 拆股隔离界 | 下一拆股日期不会污染上一事件窗口 |
| 已知 symbol、日期的现金区间传播 | 同观察区间全部成员共享被删事实 |
| 已知日期的被删拆股 | `(prevDate,exRowDate]` 左开右闭正确 |
| 单一未知行动字符串 | 同时进入拆股及分配保守路径 |
| 合成现金组结构 | 无有效现金行时仍有真实被删记录引用 |
| 理论与观察累计链 | 缺金额断理论链，缺 Adj Close 单独断观察链 |
| UNKNOWN priceBasis | 普通不匹配、重复计入及资本利得遗漏共用确认守卫 |
| 整数不可解析 | `N/A`、`unknown`、65 位数字均按输入不足处理 |
| 解析、验证行级通道 | 非数值和重复日期均能传播至拆股及分配 |
| 无记录拆股 | 扰动及被删价格场景未产生 C/F |
| CSV 正常物理行 | BOM、LF、CRLF、CR-only、合法引号内换行及字段内字面引号 |
| 文件身份 | 三文件同名、字面冒号前缀、manifest 唯一映射 |
| 导出身份 | JSON、HTML、CSV 均保留实际角色身份 |
| Oracle 独立数学重算 | 未读 expected 答案，未调用 TS 产品代码 |
| UI 共享代次 | 五种指定交错操作的代码路径未发现代次守卫遗漏 |
| Findings 数量 | rendered/matching/total 计算与分页逻辑一致 |
| 固定八个 fixture | 精确状态集合全部通过，错误确认 0 |
| 确定性 | 固定 createdAt 序列化及既有键序测试通过 |

---

# 7. 总评与发布建议

## 7.1 缺陷统计

| 严重度 | 数量 | ID |
|---|---:|---|
| **P0** | **3** | M-01、M-02、M-03 |
| **P1** | **2** | M-04、M-07 |
| P2 | 2 | M-05、M-06 |
| P3 | 0 | — |
| **合计** | **7** | M-01–M-07 |

R-04、R-05、N-02、N-11、N-14 的 PARTIALLY_FIXED 与上述 M 项共享根因，不重复计入新缺陷总数。

## 7.2 建议修复顺序

### 第一优先级：消除错误结论方向

1. **M-01：完整追踪所有不可靠 tokenizer 字段。**
2. **M-02：修复未闭合引用后的记录恢复及无法恢复时的保守传播。**
3. **M-03：将被删日线传播至 session 对照检查。**

这三项均已有本地真实 Worker 行为反例，且能产生确定性的错误结论。

### 第二优先级：补齐输入完整性证据

4. **M-04：建立文件整体拒绝时的输入不可用传播。**
5. **M-07：统一 manifest 数据记录计数与正式解析的空记录条件。**

### 第三优先级：收紧保守范围及呈现

6. M-05：现金行动缺 symbol 时继续使用可靠日期进行区间排除。
7. M-06：区分区间内确定归属和无法排除归属。

## 7.3 下一轮必须保留的回归断言

建议 fix-3 至少固定以下属性：

- 同一 CSV 行两个及以上畸形字段，分别覆盖 symbol、日期、action_type。
- 未终止引号后接同 symbol 和不同 symbol 的有效记录。
- 冲突重复日线交换顺序后，session 均不允许 C/F。
- 所有降级结果同时断言精确状态、角色身份、物理行号和 missingEvidence。
- 同区间成员明确断言成员数量、各自日期及每个成员的精确状态。
- 文件整体超限和行级错误分别检查。
- 性能 fixture 验证实际有效行数。
- demo 与手动读取双向真正交错，验证旧代次不得提前清除 loading。

---

**最终裁定：NO-GO。**

fix-2 的主要架构改动有效，262 项现有单元测试全部通过。但本轮仍有 **3 个 P0、2 个 P1**。按照既定冻结条件，应继续 T013 修复及定向复审，清零 P0/P1 后再进入 T014。
tokens used
