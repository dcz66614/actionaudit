## 05_code_review/astra_final_round7.md (part 2/2)
SHA-256: 388eb6d1766c597ccfa9189bfc1e5310e3a507afc79040ca1534a4ad418f4456
Bytes: 82566
Lines: 1647
Part: 2/2, lines 120-1647

````text
0120| 
0121| ## 2.1 INTERVAL_JOINT 数值与金额未知
0122| 
0123| | 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
0124| |---|---|---|---|
0125| | `both`，10 日、11 日现金均为 `bad` | 两组未知，引用两删行 | D:691–710。两日期均为 `D=unknown, multiplier=unknown`，引用 actions:a:2、3 | 正确 |
0126| | `half`，10 日 C2，11 日现金 `bad` | 10 日完整，11 日未知 | D:693–707。`2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown` | 联合公式正确，其他措辞见 H-03 |
0127| | `realzero`，两日仅有 R2、R3 | 普通股息与资本利得之和为真实零 | D:154–163、694–696。两组 `D=0, multiplier=1`，ROC 单列，状态 I | 正确 |
0128| | `unc`，两组有 C2、C3，另有日期无效现金 | 两组均可能受影响 | D:442–449、465–473。两组均为 `D=unknown` | 正确 |
0129| | `half`，引用隔离 | 可用组自身引用有效行，未知组引用删行，联合项引用全集 | D:404–405、701。10 日 ACTION_RECORD 引 a:2，11 日引 a:3，联合项含 a:2、a:3 和价格行 | 正确 |
0130| | `good`，两组 C2、C3 | 两组均数值化 | D:694–701。`D=2, multiplier=0.98` 与 `D=3, multiplier=0.97` | 正确 |
0131| | `single`，10 日 C2，异日 symbol 不可靠现金 | 单日金额不能因可靠异日行而被描述为可能增加 | D:649–667、870–872。`any cash distribution amount for 2026-03-10 beyond the usable records is unknown` | **H-03** |
0132| | `onlysplit`，10 日 C2，另有被删拆股 | 仅拆股因子未知 | D:538、544–545；E:282。`dropped rows may add unknown amounts` | **H-03** |
0133| | `cur2`，10 日 USD 2，11 日 EUR 3 | 禁止无共同币种依据的乘数 | D:498、549、691–701。仍生成 0.98 和 0.97 | **H-01** |
0134| | `neg`，10 日 C2，11 日 G3，INCLUDES | 矛盾组不可作为有效理论事件 | D:480–485、549、693–696。11 日仍显示 `D=0, multiplier=1` | **H-02** |
0135| 
0136| 这里特别区分两类零。
0137| 
0138| - `realzero` 的零来自完整普通股息及资本利得集合，ROC 明确另列。
0139| - `neg` 的零来自已经被判定不符合声明的 `-3 + 3`。主计算已拒绝该理论，联合项仍把它呈现为有效事件乘数。
0140| 
0141| ## 2.2 语义矛盾组别及数值自述
0142| 
0143| | 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
0144| |---|---|---|---|
0145| | `neg`，10 日 C2，11 日 G3 | 仅 11 日生成矛盾 | D:480–485、743–755。11 日 `cashDividend=0, capitalGain=3, derivedOrdinary=-3`，引用 a:3；10 日无矛盾项 | 组别正确，辅助公式见 H-02 |
0146| | R6 B，11 日现金 bad、G3 | 不得据 0−3 证明矛盾 | A:192–211；D:916–922。无矛盾项，声明 `cannot be verified` | 正确 |
0147| | `gain`，C2、G! | 不可验证，无确定矛盾或一致 | D:916–922。`Consistency ... cannot be verified`，I | 正确 |
0148| | `two`，10 日 G3、11 日 G4 | 两组分别矛盾，note 点名两日期 | D:254–262、743–755。分别 -3、-4，note 包含 `2026-03-10, 2026-03-11` | 归属正确，H-02 |
0149| | `valid`，C3、G3 | 推导零不矛盾 | D:481 使用 `.lt(0)`，普通金额 0，无矛盾项 | 正确 |
0150| | `ord`，10 日 C2、11 日 G3，ORDINARY_ONLY | 不产生 INCLUDES 专属矛盾 | D:424–428、479–483。无矛盾项 | 正确 |
0151| | `ct`，10 日 C2、G3，另一天现金被删 | 完整负值组仍可证明本组矛盾 | D:480–485、743–755。仅 10 日生成 -1 | 正确 |
0152| | `cur`，同日 USD 2、EUR 3 | 不允许直接相减证明矛盾 | D:743–755。`derivedOrdinary=-1` | **H-01** |
0153| | `rocd`，同日 C2、G3、R! | 已知类型的 ROC 不应抹去 C/G 可证性 | D:465–473、916–922。称现金和资本利得总额未知 | **H-06** |
0154| 
0155| `missingEvidence` 的确定性矛盾补救句位于 D:910–915，由 `currentGroupProvenNegative` 控制。普通同币种正向、零值、负值及被删现金场景均未出现跨组误挂。
0156| 
0157| ## 2.3 现金六分子集及 DROPPED_ACTION 一致性
0158| 
0159| 重点混合样本 `all` 为：
0160| 
0161| ```csv
0162| symbol,ex_date,action_type,cash_amount,split_num,split_den
0163| X,2026-03-10,cash_dividend,-1,,
0164| X,2026-03-10,mistyped,2,,
0165| X,2026-03-xx,cash_dividend,-1,,
0166| X,2026-03-11,cash_dividend,-1,,
0167| ,2026-03-11,cash_dividend,-1,,
0168| X,2026-03-11,mistyped,2,,
0169| X,2026-03-xx,mistyped,2,,
0170| ```
0171| 
0172| 对 03-10 finding 逐子集核对如下。
0173| 
0174| | 子集 | 输入行 | 预期 | 实际路径与原文 | 判定 |
0175| |---|---|---|---|---|
0176| | certainCashDropped | a:2 | 本组确定现金被删 | D:438–439、640–642。`Every cash distribution record for 2026-03-10 was dropped` | 身份正确 |
0177| | otherDateProvenCash，symbol 可靠 | a:5 | 他日已证，排除本日 | D:593–605。`is proven to belong to another ex-date ... and is not a record for 2026-03-10` | 正确 |
0178| | otherDateProvenCash，symbol 不可靠 | a:6 | 日期已证，symbol 未知 | D:607–618。`is not a record for 2026-03-10, although whether it belongs to this symbol cannot be proven` | 正确 |
0179| | attributionUnknownCash | a:4 | 可能涉及本日，限定行身份 | D:583–591。`Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10` | 方向正确，缺身份见 H-07 |
0180| | unknownTypeThisDate | a:3 | 已定日期，类型未知 | D:577、620–627。`unknown type (actions:a:3, actions:a:8)` | 类型限定正确，与不可定日行合句 |
0181| | unknownTypeOtherDate | a:7 | 他日明确排除本日 | D:629–637。`has unknown type and is not a record for 2026-03-10` | 正确 |
0182| | unknownTypeUnattributed | a:8 | 日期与类型均不可证 | D:448–449、620–627，与 a:3 合并为现金可能性候选 | 方向正确，精度见 H-07 |
0183| 
0184| 其余组合：
0185| 
0186| | 场景 | 预期 | 实际 | 判定 |
0187| |---|---|---|---|
0188| | `other`，R6 J-01 A | 他日 certain 不可误称归属未知 | D:596–605，明确 03-11 已归属 | 正确 |
0189| | `both`，R6 J-01 B | 两组互相排除他日 | D:596–605，两个方向均明确 `is not a record for` | 正确 |
0190| | `usym`，本日类型未知、他日 symbol 未知现金 | 不将异日行拖入本日候选 | D:607–618，披露日期及 symbol 未知 | 正确 |
0191| | `un`，本日类型未知、日期无效现金 | 可称可能涉及本日，须区分类型 | D:587–588、620–627，分别列 a:3、a:2 | 正确 |
0192| | `certainmix`，本日确定现金与未知类型及不可归属行共存 | 各类证据分别对应 | 未知类型限定 a:3、a:5；可能现金句无 a:4 身份 | **H-07** |
0193| | `dup`，同一他日两条现金被删 | 两条记录均须披露 | D:596–600。`A dropped cash record ... (actions:a:3, actions:a:4)` | **H-08** |
0194| 
0195| `DIST.DROPPED_ACTION` 的确定性分组由 D:364–369、757–766、1038–1059 和 T:328–339 共同决定。
0196| 
0197| 在 `all` 中，可靠 symbol、日期的第 2、3、5、7 行进入确定覆盖集合，第 4、6、8 行进入可能覆盖集合。未发现 J-01 原始的“已证明他日归属同时被称为不可证明”错误。
0198| 
0199| 但实现实际采用的是**六类计算集合、部分合并渲染**。D:577 的 `unknownTypeCandidates` 合并了当日类型未知与日期未知两类，不能声称六类都独立逐行成句。
0200| 
0201| ## 2.4 拆股存在性六档
0202| 
0203| 基础价格窗口每侧五行，引用 `prices:p:2–11`。以下未特别说明的行动文件身份为 `actions:a`。
0204| 
0205| | 档位及输入 | 预期 | hypothesis / counterEvidence / missingEvidence 实际 | 状态与判定 |
0206| |---|---|---|---|
0207| | usable，`usable`，10 日有效 2:1 | 有记录路径 | S:718；E:164–185。`SPLIT.ACTION_RECORD` 为 `2:1`，引用 a:2；价格量比均为 2 | C，正确 |
0208| | dropped，`drop`，10 日 -2:1 | 承认记录提供但被删 | S:873–882、941–943。`provided but dropped`，含 `INVALID_SPLIT_RATIO at actions:a:2`；缺少可用比例 | S，存在性正确，H-05 |
0209| | unavailable，`reject`，表头 `x,y` | 文件拒绝，不能断言不存在 | S:902–913、956–959。`actions file unavailable: MISSING_SYMBOL`，缺失项说明不能判定存在性 | S，正确 |
0210| | absent，`abs`，合法空行动文件 | 可以确定无当日记录 | S:904、913–914、960。`No corporate action record declares a split at this date`，引用价格窗口 | S，正确 |
0211| | unknown，`b`，当日空 symbol 拆股 | 无可用记录，原始存在性未知 | S:894–896、950–952。`whether an original record declaring a split at this date exists cannot be determined`，引用 a:2 | S，存在性正确，H-05 |
0212| | not-provided，`none` | 明示未提供 | S:900–909、953–955。`no actions file was provided`；limitations 同向 | S，正确 |
0213| 
0214| ### 深化矩阵
0215| 
0216| | 场景 | 预期 | 实际路径及原文 | 判定 |
0217| |---|---|---|---|
0218| | `a1`，`,2026-03-09,stock_split,,-2,1` | 当日候选已排除，未知仅限 symbol | E:128–130、S:889–893、946–949 的正文均披露 03-09，且明确排除当日；S:886 仍写 `split record existence undetermined` | **H-04** |
0219| | `a2`，`X,2026-03-09,mistyped,2,,` | absent + 异日披露 | S:835–845、859–861、930–936。`no split action record`，另列 a:2 的 `unknown type` 与日期 | 存在性正确 |
0220| | `ab`，当日、异日各一条 symbol 不可靠拆股 | 标准 unknown，仅当日进主引用 | S:853–857。主 unknown 引 a:2，异日项引 a:3 | 正确 |
0221| | `mixdate`，异日可靠日期与日期无效行 | 日期无效行保留当日可能性 | S:835–838、853–857。主项仅引 `INVALID_DATE at actions:a:3`，异日另列 | 正确 |
0222| | `cd`，异日 certain 拆股 + 同日 symbol 不可靠拆股 | 两条异日通道隔离 | S:921–936。OFF_DATE_DROPPED_SPLIT 引 a:2；OFF_DATE_UNKNOWN_ATTRIBUTION 引 a:3 | 分流正确，H-04 |
0223| | `mix`，03-09 类型未知且 symbol 可靠，03-06 symbol 未知 | 不得将两行均称 symbol 未知 | S:859–865 逐行解释；S:949 身份仅列 a:3；E:130 使用 `whether they all belong` | 局部措辞正确，H-04 |
0224| | `leg`，03-09 certain 拆股，03-06 symbol 未知拆股 | 两个异日均披露，不能声称只有一个日期 | E:128–130 仅称 `the only dropped candidate rows are reliably dated 2026-03-06`，另项明确存在 03-09 拆股 | **H-04** |
0225| | `evtype`，当日 symbol、日期可靠但类型未知 | 存在性未知，窗口归属已证 | S:894–896、1015–1016。保留可能拆股；错误地把行动行缺失说成中位数输入不完整 | **H-05** |
0226| | `rec`，有效当日拆股及异日无效拆股 | 有记录检查降级，引用异日行 | S:394–402、444。当日 C 降为 I，引用 a:3 | 降级正确，H-05 |
0227| 
0228| ### 对 absent 档的独立判断
0229| 
0230| 本轮认可 symbol 可靠、类型不可靠、日期已证异日时进入 absent。
0231| 
0232| 原因是当日拆股存在性需要日期匹配。日期已经可靠排除当日，类型是否可靠不会恢复其当日候选资格。
0233| 
0234| 保留 symbol 不可靠行的 unknown 异日变体也可以接受，前提是所有证据项都明确限定不确定性的对象。目前 S:886 未做到。
0235| 
0236| ## 2.5 missingEvidence 与其他证据的互斥检查
0237| 
0238| | 交叉场景 | 应有约束 | 实际 | 判定 |
0239| |---|---|---|---|
0240| | `bad`，金额未知 × 可用集负值 | 可报告可用集统计，不得证明确定语义矛盾 | D:656、665–666；E:282。`usable records only` 明确，无确定性矛盾 | 正确 |
0241| | `unc`，归属未知 × 联合公式 | 两组均不可计算 | D:693、706–709。两组未知且联合无法完成 | 正确 |
0242| | `half`，完整组 × 异日金额未知 | 完整组与区间不完整须区分 | D:696 证明本组 D=2，D:871 又称本组追加金额未知 | **H-03** |
0243| | `two`，missingEvidence 称记录矛盾 × 自述 | 各组数值必须支持自身矛盾 | D:747–754、910–915。分别 -3、-4 | 语义归属正确，H-02 |
0244| | `roc`，ROC 2 + 同日现金被删 | ROC 数值仅代表可用集 | D:728–739。`The amount sums only the usable records` | 正确 |
0245| | `roc2`，ROC 2 + 异日现金被删 | 不应暗示本日 ROC 可能因此增加 | D:736–737、E:282 仍统一称删行可能追加金额 | **H-03** |
0246| | `rocd`，ROC 被删 × 可证明 C/G 矛盾 | 类型可靠性应保留 | D:916–922 声称现金与资本利得总额未知 | **H-06** |
0247| | `cur`，币种冲突 × 语义矛盾 | 不可相减，不可证明负值 | D:895 声称币种阻止比较；D:748 确定 -1 | **H-01** |
0248| | `none`，未提供行动文件 × limitations | 全部表述保持未提供 | `audit.ts:121–129` 与 S:900–909、953–955 一致 | 正确 |
0249| | `reject`，行动文件拒绝 × limitations | 不得伪装成可用空文件 | `audit.ts:131–145`、S:902–913 均披露 MISSING_SYMBOL | 正确 |
0250| 
0251| ## 2.6 结论方向与保守性
0252| 
0253| | 检查面 | 实际结果 |
0254| |---|---|
0255| | 原始双未知分配 | I |
0256| | 一组完整、一组金额未知 | I |
0257| | 现金或资本利得缺失 | I |
0258| | 币种冲突 | I |
0259| | 完整负值语义矛盾 | I |
0260| | 被删拆股导致因子未知 | I |
0261| | 无记录、未知、文件拒绝、未提供的拆股假设 | S |
0262| | 有效拆股加窗口内被删拆股 | C → I |
0263| | 缺失金额下的旧负值与新负值判定 | 状态一致 |
0264| | 53 组修复前后全 finding 对拍 | 全部一致 |
0265| 
0266| 完整且声明充分的分配输入中，`ord`、`valid` 等对照样本出现 F，符合其观测乘数 1 与按声明计算的理论乘数不符的事实。这些对照没有缺失金额或币种冲突。
0267| 
0268| 拆股无记录路径的上限位于 S:1045–1047。正式降级函数位于 S:190–194。分配侧 `computable` 和降级路径位于 D:549–561。
0269| 
0270| **未观察到 fix-6 新增文本使任何状态升级。未发现 P0。**
0271| 
0272| ---
0273| 
0274| # 3. 回归抽查
0275| 
0276| ## 3.1 AA-01 至 AA-08
0277| 
0278| `tests/unit/audit.test.ts:72–123` 使用精确的 `category:status` 多重集合比较，并单独检查 CONFIRMED 数量。此次实际执行通过。
0279| 
0280| | Fixture | 预期精确集合 | 实际 | 错误 F |
0281| |---|---|---|---:|
0282| | AA-01 | SPLIT:C | 一致 | 0 |
0283| | AA-02 | SPLIT:C | 一致 | 0 |
0284| | AA-03 | SPLIT:S | 一致 | 0 |
0285| | AA-04 | DISTRIBUTION:C | 一致 | 0 |
0286| | AA-05 | DISTRIBUTION:I | 一致 | 0 |
0287| | AA-06 | DISTRIBUTION:I | 一致 | 0 |
0288| | AA-07 | SESSION:S | 一致 | 0 |
0289| | AA-08 | SESSION:I | 一致 | 0 |
0290| 
0291| **结论：正确，8/8，错误 CONFIRMED 为 0。**
0292| 
0293| ## 3.2 全量及迁移回归
0294| 
0295| 实际执行：
0296| 
0297| ```bash
0298| npm test -- --no-cache
0299| ```
0300| 
0301| 首轮由于执行环境禁止启动 Python 子进程，oracle 相关测试出现 `spawnSync python3 EPERM`。解除该执行限制后重新运行完整命令。
0302| 
0303| ```text
0304| Test Files  42 passed (42)
0305| Tests       429 passed (429)
0306| Duration    20.95s
0307| ```
0308| 
0309| 另行独立执行：
0310| 
0311| ```bash
0312| node_modules/.bin/vitest run --no-cache --reporter=verbose \
0313|   tests/unit/repro-r6-*.test.ts \
0314|   tests/unit/fix6-regressions.test.ts
0315| ```
0316| 
0317| ```text
0318| Test Files  3 passed (3)
0319| Tests       35 passed (35)
0320| Duration    1.78s
0321| ```
0322| 
0323| | 集合 | 通过 | 评价 |
0324| |---|---:|---|
0325| | 既有单测 | 394/394 | 无断言改写 |
0326| | repro-r6-astra | 11/11 | R100 |
0327| | repro-r6-coordinator | 16/16 | R100 |
0328| | fix6-regressions | 8/8 | 新增 |
0329| | 合计 | 429/429 | 正确 |
0330| 
0331| ### 新增 8 项断言的规格证明力
0332| 
0333| | 用例位置 | 实际证明属性 | 局限 |
0334| |---|---|---|
0335| | R:73–92 | 不可归属现金破坏两组金额完整性，并引用第 4 行 | 不检查所有金额辅助文本 |
0336| | R:95–111 | 两组完整数值 2、3，禁止 unknown | 未精确核对全部乘数及币种 |
0337| | R:118–134 | 资本利得被删不生成矛盾，明确不可验证 | 未区分被删行动具体类型 |
0338| | R:139–156 | symbol 不可靠异日现金披露日期并排除本日误述 | 未检查 missingEvidence 全文 |
0339| | R:159–175 | certain 分支限定未知类型身份 | 未检查 possible cash 身份 |
0340| | R:180–196 | 类型未知异日进入 absent，披露日期和行身份 | 未检查窗口中位数的解释 |
0341| | R:199–220 | 当日及异日 unknown 引用隔离 | 未覆盖异日-only observed |
0342| | R:223–242 | certain 与 unknown 两条异日通道均存在 | 未验证两条通道日期不同的 `only` 措辞 |
0343| 
0344| 八项均实际断言了规格属性，没有发现单纯锁定实现现状的空断言。但证明范围不足以覆盖本轮新增场景。
0345| 
0346| 另需注意 A:132–136、154–159 使用 `if (joint !== undefined)`。这能防止错误数值，但单靠这些断言不能保证联合项一定存在。R:73、95 对此提供了部分补强。
0347| 
0348| ## 3.3 K-01 对齐不退化
0349| 
0350| 当前实现位于 `src/io/csv.ts:574–585`。
0351| 
0352| ```ts
0353| const alignmentProvable =
0354|   detail?.swallowed !== true && fieldCount === header.length;
0355| ```
0356| 
0357| 随后按字段列号与 `unterminatedFieldIndex` 比较，并排除本列 tokenizer 错误。
0358| 
0359| | 抽查 | 回归位置 | 结果 |
0360| |---|---|---|
0361| | 末列引号，计数成立 | `repro-r5-coordinator.test.ts:79`，Q1 | 前缀采用，仅 X 降级 |
0362| | 早引号导致列数不足 | `repro-r4-astra.test.ts:163`，F | 不采用错位前缀，X、Y 均 I |
0363| | 列数超过表头 | `repro-r5-coordinator.test.ts:88`，Q2 | 全部归属不可靠 |
0364| | 吞并行 | `repro-r4-coordinator.test.ts:315`，Q13 | 首行及被吞尾部按不可证处理 |
0365| 
0366| 独立 `git diff 0f0ef64 e8af072 -- src/io/csv.ts` 确认两个变更块均为注释。
0367| 
0368| 真实计数优先级见 `csv.ts:486–519`，依次为表头 tokenizer 错误、多层表头、行数限制、表头结构。新注释与代码一致。
0369| 
0370| **结论：正确，K-01 无退化。**
0371| 
0372| ## 3.4 确定性序列化
0373| 
0374| | 检查 | 代码或测试 | 结果 |
0375| |---|---|---|
0376| | finding 排序 | `audit.ts:215` | 保留 |
0377| | ID 分配 | `audit.ts:216`；`export.test.ts:154–161` | 保留 |
0378| | manifest 排序 | `audit.ts:167–170、222`；`worker.test.ts:47` | 保留 |
0379| | 键序 | `export.ts:49–105`；`export.test.ts:82、94、112、140` | 保留 |
0380| | 注入固定 createdAt | Q:423–444 | 字节一致 |
0381| | 丰富 Worker 输入 | Q:401–420 | 归一时间后字节一致 |
0382| | 自构造 53 组 | 附件 `probe.ts` | 每组双跑一致 |
0383| 
0384| 新增逻辑中的 D:372–379 对日期排序，D:620–621 通过原数组过滤获得身份顺序，S:847–849 对去重日期再排序。T:333–339 保留输入遍历顺序。
0385| 
0386| 本轮额外的 Worker 双跑是在报告生成后统一 `createdAt` 再执行 `serializeReport`，与 Q:423 的核心 API 注入时钟测试分别验证。
0387| 
0388| **结论：正确。未发现新增 Set、Map 或分类遍历造成的非确定性。**
0389| 
0390| ## 3.5 性能门禁证明力
0391| 
0392| 代码核查如下。
0393| 
0394| | 项目 | 当前实现 | 评价 |
0395| |---|---|---|
0396| | 等待文件实际映射 | `tests/privacy/perf.spec.ts:48–60` | 正确 |
0397| | 计时区间 | :61–64，点击审计至图表可见 | 与既有口径一致 |
0398| | manifest 精确行数 | :66–70 | 正确 |
0399| | 植入异常存在 | :71–73、124 | 250k 检查 SPLIT 类别可见 |
0400| | 三次原始 attempts | :84–93 | 代码完整记录 |
0401| | min-of-3 | :90–96 | 正确 |
0402| | 50k 限额 | :99–108，5000 ms | 未放宽 |
0403| | 250k 限额 | :113–125，8000 ms | 未放宽 |
0404| | 输入上限 | T:110–116 | 100k/10k/250k/25 MiB 未变 |
0405| 
0406| 仓库现存 `evidence/test_logs/T012-perf.txt`：
0407| 
0408| | 负载 | 历史 attempts（ms） | 最小值 | 限额 |
0409| |---|---|---:|---:|
0410| | 50k daily | 864、837、864 | 837 | 5000 |
0411| | 250k intraday | 2938、4075、3901 | 2938 | 8000 |
0412| 
0413| **必须限定这份证据的适用范围。**
0414| 
0415| 1. `scripts/gen-perf-data.mjs:30–34` 的 50k 是平价序列，没有植入拆股。
0416| 2. 第 1250 日植入拆股位于 250k 配套日线，见生成器 :38 起。门禁仅检查 SPLIT 类别存在，未进一步锁定日期、symbol、状态。
0417| 3. 两个门禁均不提供 actions 文件，不会执行大量现金组和被删行动的六分分类。
0418| 4. D:436–449、461–468、1111–1118 的逐 finding、逐组、逐删行遍历，在同一区间 \(G\) 组、\(R\) 条删行的构造下，分类工作量上界可达 \(O(G^2R)\)。当前门禁无法测量这种组合。
0419| 5. 超大文件在进入主计算前拒绝，不能通过 250k 合法文件门禁证明新的行动分类路径开销。
0420| 
0421| 本轮没有重新运行 Playwright 性能门禁。fix6 提交中的日志证明历史 e2e 整体通过，但没有保存该次独立 attempts，不能把 T012 历史数字标为本轮实测。
0422| 
0423| **结论：既有 R-25 门禁未退化，原始计时披露机制完整。对 fix-6 行动分类性能的证明力有限。** 未观察到实际超时，故不将未测负载列为已确认性能缺陷。
0424| 
0425| ---
0426| 
0427| # 4. 新发现
0428| 
0429| 以下复现均经过实际 Worker 管线。
0430| 
0431| 使用附件 `probe.ts`，在项目根目录执行：
0432| 
0433| ```bash
0434| node_modules/.bin/esbuild --loader=ts --bundle \
0435|   --platform=node --format=esm \
0436|   --outfile=/tmp/r7.mjs </tmp/R7/probe.ts
0437| 
0438| node /tmp/r7.mjs >/tmp/replay.jsonl
0439| ```
0440| 
0441| 每条发现给出的场景名对应 JSONL 首字段及原文附件标题。
0442| 
0443| ## H-01 · P1 · 币种冲突仍生成确定性负值矛盾和理论乘数
0444| 
0445| **位置：** D:424–428、480–498、549–551、691–701、743–755、893–897。
0446| 
0447| **场景：** `cur`、`singlecur`、`cur2`。
0448| 
0449| ```csv
0450| symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
0451| X,2026-03-10,cash_dividend,2,,,USD
0452| X,2026-03-10,capital_gain_distribution,3,,,EUR
0453| X,2026-03-11,cash_dividend,4,,,USD
0454| ```
0455| 
0456| 声明 `INCLUDES_CAPITAL_GAINS`。
0457| 
0458| **预期：** PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0。币种不可比时，不得使用不同币种的裸数值相减证明普通金额为负，也不得输出无共同计价基础的确定乘数。
0459| 
0460| **实际：** 状态 I，同一 finding 同时出现：
0461| 
0462| > Conflicting currencies (EUR, USD) prevent comparing amounts with prices.
0463| 
0464| > cashDividend=2, capitalGain=3, derivedOrdinary=-1
0465| 
0466| > The records contradict the declared semantics.
0467| 
0468| 联合项还显示：
0469| 
0470| > 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=4, multiplier=0.96
0471| 
0472| **根因：** `currencyConflict` 约束了 `computable` 和 `theoryBroken`，没有约束 `provenNegativeDates`、辅助普通金额推导及联合事件乘数。
0473| 
0474| **修复建议：** 分别判定同组金额能否相减、组金额能否与价格比较。币种冲突时保留原始分类金额与币种，禁止无依据的派生值。
0475| 
0476| ---
0477| 
0478| ## H-02 · P1 · 已被否定的 INCLUDES 理论仍在联合项中作为有效零乘数事件呈现
0479| 
0480| **位置：** D:154–163、424–428、480–485、549–551、691–711、743–755。
0481| 
0482| **场景：** `neg`、`two`。
0483| 
0484| ```csv
0485| X,2026-03-10,cash_dividend,2,,
0486| X,2026-03-11,capital_gain_distribution,3,,
0487| ```
0488| 
0489| **预期：** §6.3、§6.5、§7.4。已经证明与字段声明矛盾的组不能继续呈现为可供理论比较的正常事件。
0490| 
0491| **实际：** 03-11 finding 同时声明：
0492| 
0493| > cashDividend=0, capitalGain=3, derivedOrdinary=-3
0494| 
0495| > Subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
0496| 
0497| 联合项却显示：
0498| 
0499| > 2026-03-11: D=0, multiplier=1
0500| 
0501| 并解释：
0502| 
0503| > their multipliers are multiplied together and compared once with the single observed multiplier
0504| 
0505| 主计算在 D:549 已经令 `theoryBroken=true`，没有执行该有效理论比较。
0506| 
0507| **根因：** 联合项只检查 `amountsComplete`。金额完整与声明允许当前理论计算属于两个不同条件。
0508| 
0509| **修复建议：** 增加语义有效性条件。矛盾组可呈现原始数值及负值推导，标记理论乘数不可计算。真实零组仍保留 `D=0`。
0510| 
0511| ---
0512| 
0513| ## H-03 · P1 · 异日或确定拆股删行被描述为可能追加本组现金金额
0514| 
0515| **位置：** D:538、649–667、736–737、869–876；E:278–283。
0516| 
0517| **场景 A：** `half`。
0518| 
0519| ```csv
0520| X,2026-03-10,cash_dividend,2,,
0521| X,2026-03-11,cash_dividend,bad,,
0522| ```
0523| 
0524| 03-10 finding 的联合证据明确给出：
0525| 
0526| > 2026-03-10: D=2, multiplier=0.98
0527| 
0528| 同一 finding 的缺失证据却称：
0529| 
0530| > any cash distribution amount for 2026-03-10 beyond the usable records is unknown.
0531| 
0532| 同时已确认：
0533| 
0534| > the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval
0535| 
0536| **场景 B：** `onlysplit`。
0537| 
0538| ```csv
0539| X,2026-03-10,cash_dividend,2,,
0540| X,2026-03-10,stock_split,,-2,1
0541| ```
0542| 
0543| 实际 hypothesis：
0544| 
0545| > ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)
0546| 
0547| 另一证据明确指出被删行是拆股：
0548| 
0549| > the split factor is unknown.
0550| 
0551| **预期：** §6.3、§6.5、§7.4、计划 §0。可靠日期排除本组现金候选，可靠拆股类型排除现金身份。本组金额完整性与联合比较完整性必须分别描述。
0552| 
0553| **根因：**
0554| 
0555| - D:656、665、736 判断整个区间是否有删行。
0556| - D:871 恰在没有本组现金候选时追加本日金额未知句。
0557| - E:282 判断 `droppedActionRefs`，其中 D:538 同时合并现金删行与拆股删行。
0558| 
0559| **修复建议：** 将本组金额不完整、区间其他事件不完整、拆股因子未知分别传递给证据层。仅对可能追加本组对应金额的删行使用 usable-only 补充措辞。
0560| 
0561| ---
0562| 
0563| ## H-04 · P1 · 拆股异日 unknown 变体仍存在存在性误述及范围过宽
0564| 
0565| **位置：** S:835–865、883–897、930–949；E:127–132。
0566| 
0567| **场景 A：** `a1`，R6 原始输入。
0568| 
0569| ```csv
0570| ,2026-03-09,stock_split,,-2,1
0571| ```
0572| 
0573| 目标事件为 03-10。
0574| 
0575| **实际：** `SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN.observed` 为：
0576| 
0577| > split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2)
0578| 
0579| 同一 evidence 的 explanation 又称：
0580| 
0581| > which excludes them as records for the event date 2026-03-10
0582| 
0583| hypothesis 也明确：
0584| 
0585| > they cannot be split records for this date
0586| 
0587| 可靠日期已排除事件日候选，尚不能判定的是 symbol 归属。无条件的存在性不可判定标签超出了这个事实。
0588| 
0589| 此外，S:862 表述：
0590| 
0591| > falls in the judged window
0592| 
0593| 而同 finding 的 S:1015 对相同行使用：
0594| 
0595| > may fall in the judged window (attribution unknown)
0596| 
0597| 前者可以证明时间范围，无法证明属于该 symbol 的审计窗口。应明确区分日历日期落入范围与 symbol 归属。
0598| 
0599| **场景 B：** `leg`。
0600| 
0601| ```csv
0602| X,2026-03-09,stock_split,,-2,1
0603| ,2026-03-06,stock_split,,-2,1
0604| ```
0605| 
0606| hypothesis 称：
0607| 
0608| > the only dropped candidate rows are reliably dated 2026-03-06
0609| 
0610| 另一条 OFF_DATE_DROPPED_SPLIT 却明确列出 03-09 的拆股记录。
0611| 
0612| **预期：** §6.2、§6.5、§7.4、K-02/L-01。所有字段均限定未知对象，可靠异日集合分别披露；仅当确实覆盖全部所称候选集合时使用 `only`。
0613| 
0614| **修复建议：** 为 `unknownOffDateOnly` 提供独立的 observed 文本，明确事件日已排除、仅异日 symbol 归属未知。使用 `off-date rows with unresolved attribution` 限定集合。
0615| 
0616| ---
0617| 
0618| ## H-05 · P1 · 被删行动行被误述为导致价格及成交量中位数输入不完整
0619| 
0620| **位置：** S:247–259、341–344、394–402、748–749、773–782、1009–1016。
0621| 
0622| **场景：** `drop`、`evtype`、`a1`、`rec`。
0623| 
0624| 价格文件十条有效日线，前后各五行，无价格删行。行动文件仅加入：
0625| 
0626| ```csv
0627| X,2026-03-10,stock_split,,-2,1
0628| ```
0629| 
0630| **实际：**
0631| 
0632| > INVALID_SPLIT_RATIO at actions:a:2
0633| 
0634| > 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
0635| 
0636| 而两个中位数计算实际分别使用完整价格窗口的 `pre`、`post`。被删的是行动文件中的比例记录。
0637| 
0638| 对于 `a1`，代码甚至在仅能证明 `may fall` 时继续确定地推断中位数采用了不完整输入。
0639| 
0640| **预期：** §6.2、§6.5、§7.4。行动记录缺失可使事件解释、比例或窗口判断不完整，但必须有价格行缺失的依据，才能断言中位数样本缺失。
0641| 
0642| **修复建议：** 按 `entry.role` 和覆盖确定性生成不同解释。行动行只说明事件输入及窗口解释受限，价格删行再单独描述统计样本影响。
0643| 
0644| ---
0645| 
0646| ## H-06 · P1 · 可靠 ROC 删行使现金与资本利得可证事实被错误宣称未知
0647| 
0648| **位置：** D:430–439、465–473、480–485、916–922。
0649| 
0650| **场景：** `rocd`。
0651| 
0652| ```csv
0653| X,2026-03-10,cash_dividend,2,,
0654| X,2026-03-10,capital_gain_distribution,3,,
0655| X,2026-03-10,return_of_capital,-1,,
0656| ```
0657| 
0658| **预期：** §6.3、§6.5、§7.4、逐字段可靠性契约。第三行类型已可靠确认为资本返还，其金额未知不影响现金股息 2 和资本利得 3 的身份及金额。整体检查仍可保守为 I。
0659| 
0660| **实际：**
0661| 
0662| > cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)
0663| 
0664| missingEvidence 又声明：
0665| 
0666| > Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.
0667| 
0668| 唯一缺失的是 ROC 金额，没有证据支持现金及资本利得总额均未知。
0669| 
0670| **根因：** `isReliableCash` 包含全部现金类行动，后续将任一类缺失统一用于普通股息减资本利得的可证性判断。
0671| 
0672| **修复建议：** 将整体分配完整性、现金股息完整性、资本利得完整性、ROC 完整性分别建模。整体状态保持保守，同时保留能被可靠类型证明的事实。
0673| 
0674| ---
0675| 
0676| ## H-07 · P2 · certain 分支的可能现金句缺少逐子集身份
0677| 
0678| **位置：** D:404–405、583–591、620–627、640–657。
0679| 
0680| **场景：** `certainmix`、`all`。
0681| 
0682| ```csv
0683| X,2026-03-10,cash_dividend,-1,,
0684| X,2026-03-10,mistyped,2,,
0685| X,2026-03-xx,cash_dividend,-1,,
0686| X,2026-03-xx,mistyped,2,,
0687| ```
0688| 
0689| **预期：** §6.3、§7.4、L-02。不同已知类型及归属子集应能从正文直接对应到具体行。
0690| 
0691| **实际：**
0692| 
0693| > Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10
0694| 
0695| 这里没有披露 a:4。而相邻的未知类型句明确列出了：
0696| 
0697| > Additional dropped row(s) with unknown type (actions:a:3, actions:a:5)
0698| 
0699| D:587 在非 certain 分支已经调用 `droppedIdentities(attributionUnknownCash)`，D:585 的 certain 分支遗漏了这一限定。
0700| 
0701| 完整 `rowRefs` 和 `DROPPED_ACTION` 仍可用于反向核实，未实际把未知类型错误赋予现金行，因此按 P2 处理。
0702| 
0703| **修复建议：** 两个分支统一使用子集身份，并将可靠当日未知类型与日期未知类型的已知信息分别披露。
0704| 
0705| ---
0706| 
0707| ## H-08 · P3 · 同一他日多条记录使用单数句式
0708| 
0709| **位置：** D:593–618、629–637。
0710| 
0711| **场景：** `dup`。
0712| 
0713| ```csv
0714| X,2026-03-10,cash_dividend,-1,,
0715| X,2026-03-11,cash_dividend,-1,,
0716| X,2026-03-11,cash_dividend,-1,,
0717| ```
0718| 
0719| **实际：**
0720| 
0721| > A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven to belong to another ex-date ...
0722| 
0723| 两个引用均在，没有发生计数截断。单数主语与两条记录不匹配。
0724| 
0725| **预期：** §7.4。记录数量和引用的表达保持一致。
0726| 
0727| **修复建议：** 根据 `rows.length` 选择单复数，或统一使用 `record(s)` 配合不依赖单复数的句式。
0728| 
0729| ---
0730| 
0731| # 5. 已查无发现项
0732| 
0733| 以下路径本轮已实际核对，建议下一轮保留回归，不必重新作为主要探索面。
0734| 
0735| | 已查路径 | 结果 |
0736| |---|---|
0737| | fix6 两提交既有测试断言 | 零改写 |
0738| | repro-r6 两文件 | 100% 逐字迁移 |
0739| | AA-01..AA-08 精确多重集合 | 全部匹配 |
0740| | K-01 末列引号、早引号、超列、吞行 | 无退化 |
0741| | CSV 计数优先级注释 | 与实现一致 |
0742| | J-01 他日 certain 现金误归属原始触发 | 已消除 |
0743| | J-02 双未知金额伪零原始触发 | 已消除 |
0744| | J-03 正值组误挂负值证据 | 已消除 |
0745| | J-03 缺现金金额直接证明语义矛盾 | 已消除 |
0746| | J-05 未知类型整体覆盖已知现金原始触发 | 已消除 |
0747| | 双负值组本组 RowRef、自述及日期 note | 正确 |
0748| | 真实零普通金额的非负判断 | 正确 |
0749| | ORDINARY_ONLY 不生成 INCLUDES 专属矛盾 | 正确 |
0750| | 合法空行动文件与未提供文件区分 | 正确 |
0751| | 不可用行动文件拒绝码及 limitations | 正确 |
0752| | 异日可靠日期、类型未知、symbol 可靠的 absent | 正确 |
0753| | 当日候选与异日 unknown 主引用隔离 | 正确 |
0754| | 两条异日证据通道的 RowRef 隔离 | 正确 |
0755| | hypothesis usable-only 原始缺失金额场景 | 正确 |
0756| | ROC 可用集限定原始场景 | 正确 |
0757| | `provenNegativeDates` 主结论状态等价性 | 正确 |
0758| | finding 排序、ID、manifest、固定键序 | 正确 |
0759| | 53 组双跑序列化 | 字节一致 |
0760| | 性能门禁限额、min-of-3、manifest 行数 | 未退化 |
0761| 
0762| ---
0763| 
0764| # 6. 总评及修复优先级
0765| 
0766| | 严重度 | 数量 | 编号 |
0767| |---|---:|---|
0768| | P0 | **0** | 无 |
0769| | P1 | **6** | H-01、H-02、H-03、H-04、H-05、H-06 |
0770| | P2 | **1** | H-07 |
0771| | P3 | **1** | H-08 |
0772| 
0773| ## 建议 fix-7 分组
0774| 
0775| ### 第一组：分配公式的可证性
0776| 
0777| 优先修复 H-01、H-02、H-06。
0778| 
0779| 把以下条件分别传递给公式生成及证据生成：
0780| 
0781| - 本组金额是否完整；
0782| - 参与相减的金额是否同币种可比；
0783| - 金额与价格是否可比；
0784| - 字段语义是否允许理论计算；
0785| - 各类行动的金额完整性是否影响当前公式。
0786| 
0787| 补齐联合区间与单日区间的币种冲突、双负值、可靠 ROC 被删对照。
0788| 
0789| ### 第二组：删行影响范围与存在性
0790| 
0791| 修复 H-03、H-04、H-05。
0792| 
0793| 分别表达本组金额、联合区间、拆股因子、价格统计样本和异日 symbol 归属受到的影响。对 `observed`、`explanation`、hypothesis、missingEvidence 同时执行断言，避免只修复其中一个输出字段。
0794| 
0795| ### 第三组：可追溯性及呈现
0796| 
0797| 修复 H-07、H-08。逐子集列出行身份，处理同日多行的数量表达。
0798| 
0799| 建议复跑时额外保存实际性能 attempts，并补充包含大量行动组及删行的独立性能样本。现有 250k intraday 门禁继续保留。
0800| 
0801| ---
0802| 
0803| **最终裁定：NO-GO。**
0804| 
0805| fix-6 的结论方向保持保守，断言改写为零的声明成立，429 项回归全部通过。但仍存在六项 P1，涉及跨币种确定性推导、无效理论乘数、删行作用域、拆股存在性及统计样本完整性的错误自述。
0806| 
0807| 按本轮冻结条件，需待 **P0=0 且 P1=0** 后再进入 T014。
0808| tokens used
0809| 155,921
0810| # ActionAudit T013 Round 7 定向复审报告
0811| 
0812| **总评：NO-GO，暂不进入 T014 发布冻结。**
0813| 
0814| 被审分支 `p048-r7`，commit `e8af072`。fix-6 已修复主要的金额缺失传播、语义矛盾错归和现金行身份误述问题，但仍有证据项绕过主计算约束，以及同一 finding 内措辞不一致的反例。
0815| 
0816| | 指标 | 本轮结果 |
0817| |---|---:|
0818| | FIXED | 4 |
0819| | PARTIALLY_FIXED | 3 |
0820| | NOT_FIXED | 0 |
0821| | P0 | 0 |
0822| | P1 | 6 |
0823| | P2 | 1 |
0824| | P3 | 1 |
0825| | 全量单测 | 429/429 通过 |
0826| | repro-r6 迁移集 | 27/27 通过 |
0827| | fix6 新增回归 | 8/8 通过 |
0828| | 自构造 Worker 场景 | 53 组 |
0829| | 修复前后结论状态差异 | 0 |
0830| 
0831| **最值得优先处理的是 H-01 和 H-04。** 前者可以在明确存在币种冲突时，直接以不同币种金额相减，生成确定性语义矛盾。后者在可靠异日行已经被排除为当日候选后，仍由 `counterEvidence.observed` 声明拆股记录存在性不可判定。
0832| 
0833| ### 复审附件
0834| 
0835| - [完整本地复现包](sandbox:/tmp/ActionAudit-R7.zip) — 包含探针源码、53 组原始 Worker 报告、修复前后状态对拍及测试日志。
0836| - [逐场景证据原文](sandbox:/tmp/R7/evidence.md) — 包含实际 CSV、hypothesis、全部 supportingEvidence、counterEvidence、missingEvidence、RowRef、limitations。
0837| - [原始 Worker 报告 JSONL](sandbox:/tmp/R7/worker.jsonl)
0838| - [修复前后状态对拍](sandbox:/tmp/R7/comparison.txt)
0839| - [35 项定向回归日志](sandbox:/tmp/R7/focused.txt) · [429 项全量回归日志](sandbox:/tmp/R7/unit.txt)
0840| 
0841| 本轮未修改仓库源码、测试或既有断言。自构造探针和对照基线均在临时目录运行。
0842| 
0843| **规格依据限制：** 已核阅 R6 报告、FIX6_REPORT、BUILD_LOG 末两节、`astra_final_round6.md` 及历轮报告中的规格引用。工作树没有独立冻结规格文件，无法独立核对 PROJECT_BOOK 和 IMPLEMENTATION_PLAN 的规格哈希。以下章节号沿用历史报告及本轮给定契约。
0844| 
0845| 代码实际使用 `SUSPECTED_ANOMALY`，下文简称 S，与任务中的 SUSPECTED 对应。其余简称为 C、F、I，分别对应 CONSISTENT、CONFIRMED_INCONSISTENCY、INDETERMINATE。
0846| 
0847| ---
0848| 
0849| # 1. 逐条裁定表
0850| 
0851| 为便于定位，以下使用文件缩写。
0852| 
0853| | 缩写 | 文件 |
0854| |---|---|
0855| | D | `src/core/distribution-audit.ts` |
0856| | S | `src/core/split-audit.ts` |
0857| | E | `src/core/evidence.ts` |
0858| | T | `src/core/types.ts` |
0859| | A | `tests/unit/repro-r6-astra.test.ts` |
0860| | Q | `tests/unit/repro-r6-coordinator.test.ts` |
0861| | R | `tests/unit/fix6-regressions.test.ts` |
0862| 
0863| | 编号 | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
0864| |---|---|---|---|---|
0865| | J-01 | **FIXED** | D:436–453、593–618、1038–1059 | A:74 `A: mistyped 03-10 + certain cash 03-11`；A:93 `B: certain cash both days`；Q:123、151。确实检查错误归属措辞 | 已证他日现金按日期分流，明确归属于联合区间另一日期，不再称其可能属于本组 |
0866| | J-02 | **FIXED** | D:461–477、691–712 | A:117 `both groups amount-unknown`；A:140 `one group usable, one unknown`；R:73、95。检查未知金额及完整组数值 | 原始缺失金额触发不再生成虚构零值，并引用删行。其他约束旁路独立计 H 项 |
0867| | J-03 | **FIXED** | D:480–485、743–755、910–922 | A:164 `A: a positive group must not carry a negative-derivation contradiction`；A:192、214；R:118。检查错归、缺失金额及正向对照 | 负值矛盾按本组完整性生成，原始 A/B 场景已修复。币种等独立问题见 H-01 |
0868| | J-04 | **PARTIALLY_FIXED** | S:830–865、883–897、930–952；E:124–132 | A:234、253、268；Q:180；R:180、199、223。断言覆盖日期披露及主要禁用短语，未覆盖完整 observed 语义 | A1 的三处长句已排除当日候选，但同一证据的 observed 仍断言存在性不可判定，见 H-04 |
0869| | J-05 | **FIXED** | D:583–637 | A:286 `the unknown-type clause must be scoped to the type-unknown row only`；R:159 `certain branch scopes the unknown-type clause to its row identity` | 原始混合类型整体误述已消除，unknown-type 句限定相应身份。其他引用精度见 H-07 |
0870| | K-02 | **PARTIALLY_FIXED** | S:718、826–969、1009–1022；E:124–138 | `fix4-regressions.test.ts`:116、130、272；`repro-r5-astra.test.ts`:193；A:234–283 | 六档典型路径正确，异日 unknown 仍存在直接反例，且窗口不完整原因被误述 |
0871| | K-03 | **PARTIALLY_FIXED** | D:465–498、549–551、647–667、691–755、869–922；E:278–283 | `fix4-regressions.test.ts`:150、165；Q:303；R:73–174 | 缺失值不再直接证明原始矛盾，但金额、币种、归属和辅助公式仍存在全域反例 |
0872| 
0873| ### 裁定口径说明
0874| 
0875| J-02 的原始问题是缺失金额被显示为零，J-03 的原始问题是负值矛盾错归及使用不完整金额证明矛盾。这些具体触发均已解决，因此保留 FIXED。
0876| 
0877| J-04 的残余直接出现在原始 A1 输入和原有存在性证据中，因此判 PARTIALLY_FIXED。
0878| 
0879| ## 1.1 FIX6_REPORT §4 断言改写核查
0880| 
0881| **声明属实。**
0882| 
0883| 独立执行 Git 比对，修复前基线为 `0f0ef64`。
0884| 
0885| ```bash
0886| git show --stat f3c272f
0887| git show --stat 31d86e2
0888| git diff --name-status 0f0ef64 e8af072 -- tests/unit evidence/review/repro-r6*
0889| git diff --summary 0f0ef64 e8af072
0890| git diff 31d86e2 e8af072 -- src tests
0891| ```
0892| 
0893| 结果如下。
0894| 
0895| | 对象 | Git 结果 | 裁定 |
0896| |---|---|---|
0897| | fix6-1 既有测试 | 无测试文件变更 | 正确 |
0898| | fix6-2 既有 394 项 | 无既有测试文件修改 | 正确 |
0899| | `repro-r6-astra.test.ts` | R100 | 逐字迁移 |
0900| | `repro-r6-coordinator.test.ts` | R100 | 逐字迁移 |
0901| | `fix6-regressions.test.ts` | A，新增 244 行 | 独立新增 |
0902| | fix6-2 到最终合并 | `src`、`tests` 无差异 | 正确 |
0903| | 截图及 T012 性能日志 | 无提交差异 | 正确 |
0904| 
0905| 没有发现通过删减断言、改变预期状态、修改既有测试输入取得绿灯的情况。
0906| 
0907| ## 1.2 FIX6_REPORT §5 四项偏离
0908| 
0909| | 偏离 | 判定 | 核查结果 |
0910| |---|---|---|
0911| | ① J-04 按 symbol 可靠性二分 | **部分接受** | S:835–850。可靠异日足以排除当日候选，即使类型未知，A2 的 absent 合法。A1 保留 unknown 可以接受，但 observed 仍过强 |
0912| | ② 三处混合措辞小修 | **部分接受** | E:128–130 的 `whether they all belong` 合法；S:892、949 按身份收窄有效。S:886、862 及混合异日集合的 `only` 仍有问题 |
0913| | ③ theoryBroken 等价 | **接受** | D:465–492、549–555、252–254。对正常 Worker 输入可证明状态等价，53 组前后对拍无差异 |
0914| | ④ e2e 噪声未入提交 | **接受** | Git 对比确认未提交重生成截图和 T012 历史日志。但不能据历史日志推出本轮实际 attempts |
0915| 
0916| ## 1.3 `provenNegativeDates` 等价性证明
0917| 
0918| 设某组金额不完整为 \(U_g\)，整个区间 `missingAmount` 为 \(M\)。
0919| 
0920| D:465–473 对组金额完整性的破坏条件有两类。
0921| 
0922| 1. 某个适用的被删现金或未知类型行存在。
0923| 2. 可用 action 的 `cashAmount` 为 `undefined`。
0924| 
0925| 第一类必然令 D:491–492 的 `dropped.length > 0` 成立。第二类必然令 `clusterActions.some(...)` 成立。
0926| 
0927| 因此：
0928| 
0929| \[
0930| U_g \Rightarrow M
0931| \]
0932| 
0933| 原实现的理论中断条件与新实现分别为：
0934| 
0935| \[
0936| B_{\rm old}=M\lor currencyConflict\lor ordinaryNegative
0937| \]
0938| 
0939| \[
0940| B_{\rm new}=M\lor currencyConflict\lor provenNegative
0941| \]
0942| 
0943| 两者可能产生差异的唯一位置，是某个不完整组出现可用集负值。此时 \(M\) 已经为真，故理论计算仍然中断。D:252 又首先判定 `!computable`，返回 I。
0944| 
0945| 具体行为对照：
0946| 
0947| | 场景 | 可用集普通金额 | missingAmount | 修复前 | 修复后 |
0948| |---|---:|---|---|---|
0949| | 现金被删、资本利得 3 | -3 | true | I | I |
0950| | 现金 2、资本利得被删 | 2 | true | I | I |
0951| | 现金空字段、资本利得 3 | -3 | true | I | I |
0952| | 现金 2、资本利得 3、ROC 被删 | -1 | true | I | I |
0953| | 完整现金 2、资本利得 3 | -1 | false | I | I |
0954| 
0955| 另外，`src/core/validate.ts:133–136` 会将缺失金额及非正现金金额转为验证错误。正常 Worker 路径不会把这种行当作有效金额行继续计算。
0956| 
0957| **未发现“金额不完整、missingAmount 为假、可用集推导为负”的正式输入反例。**
0958| 
0959| ---
0960| 
0961| # 2. 同 finding 内证据互斥扫描
0962| 
0963| 以下场景均可在[逐场景原文](sandbox:/tmp/R7/evidence.md)中按英文场景名定位。表内保留关键原文片段，附件提供未截断文本及实际引用。
0964| 
0965| 分配侧默认使用 X，价格日期为 03-09 和 03-12，前收盘价 100。拆股侧使用与 R6 相同的前后五日价格窗口，03-10 从 100 降到 50，成交量从 1 上升到 2。
0966| 
0967| 记号 `C2`、`G3`、`R2` 分别表示现金 2、资本利得 3、资本返还 2。`!` 表示金额无效被删，`?` 表示归属字段不可靠。日期均为 2026 年 3 月。
0968| 
0969| ## 2.1 INTERVAL_JOINT 数值与金额未知
0970| 
0971| | 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
0972| |---|---|---|---|
0973| | `both`，10 日、11 日现金均为 `bad` | 两组未知，引用两删行 | D:691–710。两日期均为 `D=unknown, multiplier=unknown`，引用 actions:a:2、3 | 正确 |
0974| | `half`，10 日 C2，11 日现金 `bad` | 10 日完整，11 日未知 | D:693–707。`2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown` | 联合公式正确，其他措辞见 H-03 |
0975| | `realzero`，两日仅有 R2、R3 | 普通股息与资本利得之和为真实零 | D:154–163、694–696。两组 `D=0, multiplier=1`，ROC 单列，状态 I | 正确 |
0976| | `unc`，两组有 C2、C3，另有日期无效现金 | 两组均可能受影响 | D:442–449、465–473。两组均为 `D=unknown` | 正确 |
0977| | `half`，引用隔离 | 可用组自身引用有效行，未知组引用删行，联合项引用全集 | D:404–405、701。10 日 ACTION_RECORD 引 a:2，11 日引 a:3，联合项含 a:2、a:3 和价格行 | 正确 |
0978| | `good`，两组 C2、C3 | 两组均数值化 | D:694–701。`D=2, multiplier=0.98` 与 `D=3, multiplier=0.97` | 正确 |
0979| | `single`，10 日 C2，异日 symbol 不可靠现金 | 单日金额不能因可靠异日行而被描述为可能增加 | D:649–667、870–872。`any cash distribution amount for 2026-03-10 beyond the usable records is unknown` | **H-03** |
0980| | `onlysplit`，10 日 C2，另有被删拆股 | 仅拆股因子未知 | D:538、544–545；E:282。`dropped rows may add unknown amounts` | **H-03** |
0981| | `cur2`，10 日 USD 2，11 日 EUR 3 | 禁止无共同币种依据的乘数 | D:498、549、691–701。仍生成 0.98 和 0.97 | **H-01** |
0982| | `neg`，10 日 C2，11 日 G3，INCLUDES | 矛盾组不可作为有效理论事件 | D:480–485、549、693–696。11 日仍显示 `D=0, multiplier=1` | **H-02** |
0983| 
0984| 这里特别区分两类零。
0985| 
0986| - `realzero` 的零来自完整普通股息及资本利得集合，ROC 明确另列。
0987| - `neg` 的零来自已经被判定不符合声明的 `-3 + 3`。主计算已拒绝该理论，联合项仍把它呈现为有效事件乘数。
0988| 
0989| ## 2.2 语义矛盾组别及数值自述
0990| 
0991| | 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
0992| |---|---|---|---|
0993| | `neg`，10 日 C2，11 日 G3 | 仅 11 日生成矛盾 | D:480–485、743–755。11 日 `cashDividend=0, capitalGain=3, derivedOrdinary=-3`，引用 a:3；10 日无矛盾项 | 组别正确，辅助公式见 H-02 |
0994| | R6 B，11 日现金 bad、G3 | 不得据 0−3 证明矛盾 | A:192–211；D:916–922。无矛盾项，声明 `cannot be verified` | 正确 |
0995| | `gain`，C2、G! | 不可验证，无确定矛盾或一致 | D:916–922。`Consistency ... cannot be verified`，I | 正确 |
0996| | `two`，10 日 G3、11 日 G4 | 两组分别矛盾，note 点名两日期 | D:254–262、743–755。分别 -3、-4，note 包含 `2026-03-10, 2026-03-11` | 归属正确，H-02 |
0997| | `valid`，C3、G3 | 推导零不矛盾 | D:481 使用 `.lt(0)`，普通金额 0，无矛盾项 | 正确 |
0998| | `ord`，10 日 C2、11 日 G3，ORDINARY_ONLY | 不产生 INCLUDES 专属矛盾 | D:424–428、479–483。无矛盾项 | 正确 |
0999| | `ct`，10 日 C2、G3，另一天现金被删 | 完整负值组仍可证明本组矛盾 | D:480–485、743–755。仅 10 日生成 -1 | 正确 |
1000| | `cur`，同日 USD 2、EUR 3 | 不允许直接相减证明矛盾 | D:743–755。`derivedOrdinary=-1` | **H-01** |
1001| | `rocd`，同日 C2、G3、R! | 已知类型的 ROC 不应抹去 C/G 可证性 | D:465–473、916–922。称现金和资本利得总额未知 | **H-06** |
1002| 
1003| `missingEvidence` 的确定性矛盾补救句位于 D:910–915，由 `currentGroupProvenNegative` 控制。普通同币种正向、零值、负值及被删现金场景均未出现跨组误挂。
1004| 
1005| ## 2.3 现金六分子集及 DROPPED_ACTION 一致性
1006| 
1007| 重点混合样本 `all` 为：
1008| 
1009| ```csv
1010| symbol,ex_date,action_type,cash_amount,split_num,split_den
1011| X,2026-03-10,cash_dividend,-1,,
1012| X,2026-03-10,mistyped,2,,
1013| X,2026-03-xx,cash_dividend,-1,,
1014| X,2026-03-11,cash_dividend,-1,,
1015| ,2026-03-11,cash_dividend,-1,,
1016| X,2026-03-11,mistyped,2,,
1017| X,2026-03-xx,mistyped,2,,
1018| ```
1019| 
1020| 对 03-10 finding 逐子集核对如下。
1021| 
1022| | 子集 | 输入行 | 预期 | 实际路径与原文 | 判定 |
1023| |---|---|---|---|---|
1024| | certainCashDropped | a:2 | 本组确定现金被删 | D:438–439、640–642。`Every cash distribution record for 2026-03-10 was dropped` | 身份正确 |
1025| | otherDateProvenCash，symbol 可靠 | a:5 | 他日已证，排除本日 | D:593–605。`is proven to belong to another ex-date ... and is not a record for 2026-03-10` | 正确 |
1026| | otherDateProvenCash，symbol 不可靠 | a:6 | 日期已证，symbol 未知 | D:607–618。`is not a record for 2026-03-10, although whether it belongs to this symbol cannot be proven` | 正确 |
1027| | attributionUnknownCash | a:4 | 可能涉及本日，限定行身份 | D:583–591。`Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10` | 方向正确，缺身份见 H-07 |
1028| | unknownTypeThisDate | a:3 | 已定日期，类型未知 | D:577、620–627。`unknown type (actions:a:3, actions:a:8)` | 类型限定正确，与不可定日行合句 |
1029| | unknownTypeOtherDate | a:7 | 他日明确排除本日 | D:629–637。`has unknown type and is not a record for 2026-03-10` | 正确 |
1030| | unknownTypeUnattributed | a:8 | 日期与类型均不可证 | D:448–449、620–627，与 a:3 合并为现金可能性候选 | 方向正确，精度见 H-07 |
1031| 
1032| 其余组合：
1033| 
1034| | 场景 | 预期 | 实际 | 判定 |
1035| |---|---|---|---|
1036| | `other`，R6 J-01 A | 他日 certain 不可误称归属未知 | D:596–605，明确 03-11 已归属 | 正确 |
1037| | `both`，R6 J-01 B | 两组互相排除他日 | D:596–605，两个方向均明确 `is not a record for` | 正确 |
1038| | `usym`，本日类型未知、他日 symbol 未知现金 | 不将异日行拖入本日候选 | D:607–618，披露日期及 symbol 未知 | 正确 |
1039| | `un`，本日类型未知、日期无效现金 | 可称可能涉及本日，须区分类型 | D:587–588、620–627，分别列 a:3、a:2 | 正确 |
1040| | `certainmix`，本日确定现金与未知类型及不可归属行共存 | 各类证据分别对应 | 未知类型限定 a:3、a:5；可能现金句无 a:4 身份 | **H-07** |
1041| | `dup`，同一他日两条现金被删 | 两条记录均须披露 | D:596–600。`A dropped cash record ... (actions:a:3, actions:a:4)` | **H-08** |
1042| 
1043| `DIST.DROPPED_ACTION` 的确定性分组由 D:364–369、757–766、1038–1059 和 T:328–339 共同决定。
1044| 
1045| 在 `all` 中，可靠 symbol、日期的第 2、3、5、7 行进入确定覆盖集合，第 4、6、8 行进入可能覆盖集合。未发现 J-01 原始的“已证明他日归属同时被称为不可证明”错误。
1046| 
1047| 但实现实际采用的是**六类计算集合、部分合并渲染**。D:577 的 `unknownTypeCandidates` 合并了当日类型未知与日期未知两类，不能声称六类都独立逐行成句。
1048| 
1049| ## 2.4 拆股存在性六档
1050| 
1051| 基础价格窗口每侧五行，引用 `prices:p:2–11`。以下未特别说明的行动文件身份为 `actions:a`。
1052| 
1053| | 档位及输入 | 预期 | hypothesis / counterEvidence / missingEvidence 实际 | 状态与判定 |
1054| |---|---|---|---|
1055| | usable，`usable`，10 日有效 2:1 | 有记录路径 | S:718；E:164–185。`SPLIT.ACTION_RECORD` 为 `2:1`，引用 a:2；价格量比均为 2 | C，正确 |
1056| | dropped，`drop`，10 日 -2:1 | 承认记录提供但被删 | S:873–882、941–943。`provided but dropped`，含 `INVALID_SPLIT_RATIO at actions:a:2`；缺少可用比例 | S，存在性正确，H-05 |
1057| | unavailable，`reject`，表头 `x,y` | 文件拒绝，不能断言不存在 | S:902–913、956–959。`actions file unavailable: MISSING_SYMBOL`，缺失项说明不能判定存在性 | S，正确 |
1058| | absent，`abs`，合法空行动文件 | 可以确定无当日记录 | S:904、913–914、960。`No corporate action record declares a split at this date`，引用价格窗口 | S，正确 |
1059| | unknown，`b`，当日空 symbol 拆股 | 无可用记录，原始存在性未知 | S:894–896、950–952。`whether an original record declaring a split at this date exists cannot be determined`，引用 a:2 | S，存在性正确，H-05 |
1060| | not-provided，`none` | 明示未提供 | S:900–909、953–955。`no actions file was provided`；limitations 同向 | S，正确 |
1061| 
1062| ### 深化矩阵
1063| 
1064| | 场景 | 预期 | 实际路径及原文 | 判定 |
1065| |---|---|---|---|
1066| | `a1`，`,2026-03-09,stock_split,,-2,1` | 当日候选已排除，未知仅限 symbol | E:128–130、S:889–893、946–949 的正文均披露 03-09，且明确排除当日；S:886 仍写 `split record existence undetermined` | **H-04** |
1067| | `a2`，`X,2026-03-09,mistyped,2,,` | absent + 异日披露 | S:835–845、859–861、930–936。`no split action record`，另列 a:2 的 `unknown type` 与日期 | 存在性正确 |
1068| | `ab`，当日、异日各一条 symbol 不可靠拆股 | 标准 unknown，仅当日进主引用 | S:853–857。主 unknown 引 a:2，异日项引 a:3 | 正确 |
1069| | `mixdate`，异日可靠日期与日期无效行 | 日期无效行保留当日可能性 | S:835–838、853–857。主项仅引 `INVALID_DATE at actions:a:3`，异日另列 | 正确 |
1070| | `cd`，异日 certain 拆股 + 同日 symbol 不可靠拆股 | 两条异日通道隔离 | S:921–936。OFF_DATE_DROPPED_SPLIT 引 a:2；OFF_DATE_UNKNOWN_ATTRIBUTION 引 a:3 | 分流正确，H-04 |
1071| | `mix`，03-09 类型未知且 symbol 可靠，03-06 symbol 未知 | 不得将两行均称 symbol 未知 | S:859–865 逐行解释；S:949 身份仅列 a:3；E:130 使用 `whether they all belong` | 局部措辞正确，H-04 |
1072| | `leg`，03-09 certain 拆股，03-06 symbol 未知拆股 | 两个异日均披露，不能声称只有一个日期 | E:128–130 仅称 `the only dropped candidate rows are reliably dated 2026-03-06`，另项明确存在 03-09 拆股 | **H-04** |
1073| | `evtype`，当日 symbol、日期可靠但类型未知 | 存在性未知，窗口归属已证 | S:894–896、1015–1016。保留可能拆股；错误地把行动行缺失说成中位数输入不完整 | **H-05** |
1074| | `rec`，有效当日拆股及异日无效拆股 | 有记录检查降级，引用异日行 | S:394–402、444。当日 C 降为 I，引用 a:3 | 降级正确，H-05 |
1075| 
1076| ### 对 absent 档的独立判断
1077| 
1078| 本轮认可 symbol 可靠、类型不可靠、日期已证异日时进入 absent。
1079| 
1080| 原因是当日拆股存在性需要日期匹配。日期已经可靠排除当日，类型是否可靠不会恢复其当日候选资格。
1081| 
1082| 保留 symbol 不可靠行的 unknown 异日变体也可以接受，前提是所有证据项都明确限定不确定性的对象。目前 S:886 未做到。
1083| 
1084| ## 2.5 missingEvidence 与其他证据的互斥检查
1085| 
1086| | 交叉场景 | 应有约束 | 实际 | 判定 |
1087| |---|---|---|---|
1088| | `bad`，金额未知 × 可用集负值 | 可报告可用集统计，不得证明确定语义矛盾 | D:656、665–666；E:282。`usable records only` 明确，无确定性矛盾 | 正确 |
1089| | `unc`，归属未知 × 联合公式 | 两组均不可计算 | D:693、706–709。两组未知且联合无法完成 | 正确 |
1090| | `half`，完整组 × 异日金额未知 | 完整组与区间不完整须区分 | D:696 证明本组 D=2，D:871 又称本组追加金额未知 | **H-03** |
1091| | `two`，missingEvidence 称记录矛盾 × 自述 | 各组数值必须支持自身矛盾 | D:747–754、910–915。分别 -3、-4 | 语义归属正确，H-02 |
1092| | `roc`，ROC 2 + 同日现金被删 | ROC 数值仅代表可用集 | D:728–739。`The amount sums only the usable records` | 正确 |
1093| | `roc2`，ROC 2 + 异日现金被删 | 不应暗示本日 ROC 可能因此增加 | D:736–737、E:282 仍统一称删行可能追加金额 | **H-03** |
1094| | `rocd`，ROC 被删 × 可证明 C/G 矛盾 | 类型可靠性应保留 | D:916–922 声称现金与资本利得总额未知 | **H-06** |
1095| | `cur`，币种冲突 × 语义矛盾 | 不可相减，不可证明负值 | D:895 声称币种阻止比较；D:748 确定 -1 | **H-01** |
1096| | `none`，未提供行动文件 × limitations | 全部表述保持未提供 | `audit.ts:121–129` 与 S:900–909、953–955 一致 | 正确 |
1097| | `reject`，行动文件拒绝 × limitations | 不得伪装成可用空文件 | `audit.ts:131–145`、S:902–913 均披露 MISSING_SYMBOL | 正确 |
1098| 
1099| ## 2.6 结论方向与保守性
1100| 
1101| | 检查面 | 实际结果 |
1102| |---|---|
1103| | 原始双未知分配 | I |
1104| | 一组完整、一组金额未知 | I |
1105| | 现金或资本利得缺失 | I |
1106| | 币种冲突 | I |
1107| | 完整负值语义矛盾 | I |
1108| | 被删拆股导致因子未知 | I |
1109| | 无记录、未知、文件拒绝、未提供的拆股假设 | S |
1110| | 有效拆股加窗口内被删拆股 | C → I |
1111| | 缺失金额下的旧负值与新负值判定 | 状态一致 |
1112| | 53 组修复前后全 finding 对拍 | 全部一致 |
1113| 
1114| 完整且声明充分的分配输入中，`ord`、`valid` 等对照样本出现 F，符合其观测乘数 1 与按声明计算的理论乘数不符的事实。这些对照没有缺失金额或币种冲突。
1115| 
1116| 拆股无记录路径的上限位于 S:1045–1047。正式降级函数位于 S:190–194。分配侧 `computable` 和降级路径位于 D:549–561。
1117| 
1118| **未观察到 fix-6 新增文本使任何状态升级。未发现 P0。**
1119| 
1120| ---
1121| 
1122| # 3. 回归抽查
1123| 
1124| ## 3.1 AA-01 至 AA-08
1125| 
1126| `tests/unit/audit.test.ts:72–123` 使用精确的 `category:status` 多重集合比较，并单独检查 CONFIRMED 数量。此次实际执行通过。
1127| 
1128| | Fixture | 预期精确集合 | 实际 | 错误 F |
1129| |---|---|---|---:|
1130| | AA-01 | SPLIT:C | 一致 | 0 |
1131| | AA-02 | SPLIT:C | 一致 | 0 |
1132| | AA-03 | SPLIT:S | 一致 | 0 |
1133| | AA-04 | DISTRIBUTION:C | 一致 | 0 |
1134| | AA-05 | DISTRIBUTION:I | 一致 | 0 |
1135| | AA-06 | DISTRIBUTION:I | 一致 | 0 |
1136| | AA-07 | SESSION:S | 一致 | 0 |
1137| | AA-08 | SESSION:I | 一致 | 0 |
1138| 
1139| **结论：正确，8/8，错误 CONFIRMED 为 0。**
1140| 
1141| ## 3.2 全量及迁移回归
1142| 
1143| 实际执行：
1144| 
1145| ```bash
1146| npm test -- --no-cache
1147| ```
1148| 
1149| 首轮由于执行环境禁止启动 Python 子进程，oracle 相关测试出现 `spawnSync python3 EPERM`。解除该执行限制后重新运行完整命令。
1150| 
1151| ```text
1152| Test Files  42 passed (42)
1153| Tests       429 passed (429)
1154| Duration    20.95s
1155| ```
1156| 
1157| 另行独立执行：
1158| 
1159| ```bash
1160| node_modules/.bin/vitest run --no-cache --reporter=verbose \
1161|   tests/unit/repro-r6-*.test.ts \
1162|   tests/unit/fix6-regressions.test.ts
1163| ```
1164| 
1165| ```text
1166| Test Files  3 passed (3)
1167| Tests       35 passed (35)
1168| Duration    1.78s
1169| ```
1170| 
1171| | 集合 | 通过 | 评价 |
1172| |---|---:|---|
1173| | 既有单测 | 394/394 | 无断言改写 |
1174| | repro-r6-astra | 11/11 | R100 |
1175| | repro-r6-coordinator | 16/16 | R100 |
1176| | fix6-regressions | 8/8 | 新增 |
1177| | 合计 | 429/429 | 正确 |
1178| 
1179| ### 新增 8 项断言的规格证明力
1180| 
1181| | 用例位置 | 实际证明属性 | 局限 |
1182| |---|---|---|
1183| | R:73–92 | 不可归属现金破坏两组金额完整性，并引用第 4 行 | 不检查所有金额辅助文本 |
1184| | R:95–111 | 两组完整数值 2、3，禁止 unknown | 未精确核对全部乘数及币种 |
1185| | R:118–134 | 资本利得被删不生成矛盾，明确不可验证 | 未区分被删行动具体类型 |
1186| | R:139–156 | symbol 不可靠异日现金披露日期并排除本日误述 | 未检查 missingEvidence 全文 |
1187| | R:159–175 | certain 分支限定未知类型身份 | 未检查 possible cash 身份 |
1188| | R:180–196 | 类型未知异日进入 absent，披露日期和行身份 | 未检查窗口中位数的解释 |
1189| | R:199–220 | 当日及异日 unknown 引用隔离 | 未覆盖异日-only observed |
1190| | R:223–242 | certain 与 unknown 两条异日通道均存在 | 未验证两条通道日期不同的 `only` 措辞 |
1191| 
1192| 八项均实际断言了规格属性，没有发现单纯锁定实现现状的空断言。但证明范围不足以覆盖本轮新增场景。
1193| 
1194| 另需注意 A:132–136、154–159 使用 `if (joint !== undefined)`。这能防止错误数值，但单靠这些断言不能保证联合项一定存在。R:73、95 对此提供了部分补强。
1195| 
1196| ## 3.3 K-01 对齐不退化
1197| 
1198| 当前实现位于 `src/io/csv.ts:574–585`。
1199| 
1200| ```ts
1201| const alignmentProvable =
1202|   detail?.swallowed !== true && fieldCount === header.length;
1203| ```
1204| 
1205| 随后按字段列号与 `unterminatedFieldIndex` 比较，并排除本列 tokenizer 错误。
1206| 
1207| | 抽查 | 回归位置 | 结果 |
1208| |---|---|---|
1209| | 末列引号，计数成立 | `repro-r5-coordinator.test.ts:79`，Q1 | 前缀采用，仅 X 降级 |
1210| | 早引号导致列数不足 | `repro-r4-astra.test.ts:163`，F | 不采用错位前缀，X、Y 均 I |
1211| | 列数超过表头 | `repro-r5-coordinator.test.ts:88`，Q2 | 全部归属不可靠 |
1212| | 吞并行 | `repro-r4-coordinator.test.ts:315`，Q13 | 首行及被吞尾部按不可证处理 |
1213| 
1214| 独立 `git diff 0f0ef64 e8af072 -- src/io/csv.ts` 确认两个变更块均为注释。
1215| 
1216| 真实计数优先级见 `csv.ts:486–519`，依次为表头 tokenizer 错误、多层表头、行数限制、表头结构。新注释与代码一致。
1217| 
1218| **结论：正确，K-01 无退化。**
1219| 
1220| ## 3.4 确定性序列化
1221| 
1222| | 检查 | 代码或测试 | 结果 |
1223| |---|---|---|
1224| | finding 排序 | `audit.ts:215` | 保留 |
1225| | ID 分配 | `audit.ts:216`；`export.test.ts:154–161` | 保留 |
1226| | manifest 排序 | `audit.ts:167–170、222`；`worker.test.ts:47` | 保留 |
1227| | 键序 | `export.ts:49–105`；`export.test.ts:82、94、112、140` | 保留 |
1228| | 注入固定 createdAt | Q:423–444 | 字节一致 |
1229| | 丰富 Worker 输入 | Q:401–420 | 归一时间后字节一致 |
1230| | 自构造 53 组 | 附件 `probe.ts` | 每组双跑一致 |
1231| 
1232| 新增逻辑中的 D:372–379 对日期排序，D:620–621 通过原数组过滤获得身份顺序，S:847–849 对去重日期再排序。T:333–339 保留输入遍历顺序。
1233| 
1234| 本轮额外的 Worker 双跑是在报告生成后统一 `createdAt` 再执行 `serializeReport`，与 Q:423 的核心 API 注入时钟测试分别验证。
1235| 
1236| **结论：正确。未发现新增 Set、Map 或分类遍历造成的非确定性。**
1237| 
1238| ## 3.5 性能门禁证明力
1239| 
1240| 代码核查如下。
1241| 
1242| | 项目 | 当前实现 | 评价 |
1243| |---|---|---|
1244| | 等待文件实际映射 | `tests/privacy/perf.spec.ts:48–60` | 正确 |
1245| | 计时区间 | :61–64，点击审计至图表可见 | 与既有口径一致 |
1246| | manifest 精确行数 | :66–70 | 正确 |
1247| | 植入异常存在 | :71–73、124 | 250k 检查 SPLIT 类别可见 |
1248| | 三次原始 attempts | :84–93 | 代码完整记录 |
1249| | min-of-3 | :90–96 | 正确 |
1250| | 50k 限额 | :99–108，5000 ms | 未放宽 |
1251| | 250k 限额 | :113–125，8000 ms | 未放宽 |
1252| | 输入上限 | T:110–116 | 100k/10k/250k/25 MiB 未变 |
1253| 
1254| 仓库现存 `evidence/test_logs/T012-perf.txt`：
1255| 
1256| | 负载 | 历史 attempts（ms） | 最小值 | 限额 |
1257| |---|---|---:|---:|
1258| | 50k daily | 864、837、864 | 837 | 5000 |
1259| | 250k intraday | 2938、4075、3901 | 2938 | 8000 |
1260| 
1261| **必须限定这份证据的适用范围。**
1262| 
1263| 1. `scripts/gen-perf-data.mjs:30–34` 的 50k 是平价序列，没有植入拆股。
1264| 2. 第 1250 日植入拆股位于 250k 配套日线，见生成器 :38 起。门禁仅检查 SPLIT 类别存在，未进一步锁定日期、symbol、状态。
1265| 3. 两个门禁均不提供 actions 文件，不会执行大量现金组和被删行动的六分分类。
1266| 4. D:436–449、461–468、1111–1118 的逐 finding、逐组、逐删行遍历，在同一区间 \(G\) 组、\(R\) 条删行的构造下，分类工作量上界可达 \(O(G^2R)\)。当前门禁无法测量这种组合。
1267| 5. 超大文件在进入主计算前拒绝，不能通过 250k 合法文件门禁证明新的行动分类路径开销。
1268| 
1269| 本轮没有重新运行 Playwright 性能门禁。fix6 提交中的日志证明历史 e2e 整体通过，但没有保存该次独立 attempts，不能把 T012 历史数字标为本轮实测。
1270| 
1271| **结论：既有 R-25 门禁未退化，原始计时披露机制完整。对 fix-6 行动分类性能的证明力有限。** 未观察到实际超时，故不将未测负载列为已确认性能缺陷。
1272| 
1273| ---
1274| 
1275| # 4. 新发现
1276| 
1277| 以下复现均经过实际 Worker 管线。
1278| 
1279| 使用附件 `probe.ts`，在项目根目录执行：
1280| 
1281| ```bash
1282| node_modules/.bin/esbuild --loader=ts --bundle \
1283|   --platform=node --format=esm \
1284|   --outfile=/tmp/r7.mjs </tmp/R7/probe.ts
1285| 
1286| node /tmp/r7.mjs >/tmp/replay.jsonl
1287| ```
1288| 
1289| 每条发现给出的场景名对应 JSONL 首字段及原文附件标题。
1290| 
1291| ## H-01 · P1 · 币种冲突仍生成确定性负值矛盾和理论乘数
1292| 
1293| **位置：** D:424–428、480–498、549–551、691–701、743–755、893–897。
1294| 
1295| **场景：** `cur`、`singlecur`、`cur2`。
1296| 
1297| ```csv
1298| symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
1299| X,2026-03-10,cash_dividend,2,,,USD
1300| X,2026-03-10,capital_gain_distribution,3,,,EUR
1301| X,2026-03-11,cash_dividend,4,,,USD
1302| ```
1303| 
1304| 声明 `INCLUDES_CAPITAL_GAINS`。
1305| 
1306| **预期：** PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0。币种不可比时，不得使用不同币种的裸数值相减证明普通金额为负，也不得输出无共同计价基础的确定乘数。
1307| 
1308| **实际：** 状态 I，同一 finding 同时出现：
1309| 
1310| > Conflicting currencies (EUR, USD) prevent comparing amounts with prices.
1311| 
1312| > cashDividend=2, capitalGain=3, derivedOrdinary=-1
1313| 
1314| > The records contradict the declared semantics.
1315| 
1316| 联合项还显示：
1317| 
1318| > 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=4, multiplier=0.96
1319| 
1320| **根因：** `currencyConflict` 约束了 `computable` 和 `theoryBroken`，没有约束 `provenNegativeDates`、辅助普通金额推导及联合事件乘数。
1321| 
1322| **修复建议：** 分别判定同组金额能否相减、组金额能否与价格比较。币种冲突时保留原始分类金额与币种，禁止无依据的派生值。
1323| 
1324| ---
1325| 
1326| ## H-02 · P1 · 已被否定的 INCLUDES 理论仍在联合项中作为有效零乘数事件呈现
1327| 
1328| **位置：** D:154–163、424–428、480–485、549–551、691–711、743–755。
1329| 
1330| **场景：** `neg`、`two`。
1331| 
1332| ```csv
1333| X,2026-03-10,cash_dividend,2,,
1334| X,2026-03-11,capital_gain_distribution,3,,
1335| ```
1336| 
1337| **预期：** §6.3、§6.5、§7.4。已经证明与字段声明矛盾的组不能继续呈现为可供理论比较的正常事件。
1338| 
1339| **实际：** 03-11 finding 同时声明：
1340| 
1341| > cashDividend=0, capitalGain=3, derivedOrdinary=-3
1342| 
1343| > Subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
1344| 
1345| 联合项却显示：
1346| 
1347| > 2026-03-11: D=0, multiplier=1
1348| 
1349| 并解释：
1350| 
1351| > their multipliers are multiplied together and compared once with the single observed multiplier
1352| 
1353| 主计算在 D:549 已经令 `theoryBroken=true`，没有执行该有效理论比较。
1354| 
1355| **根因：** 联合项只检查 `amountsComplete`。金额完整与声明允许当前理论计算属于两个不同条件。
1356| 
1357| **修复建议：** 增加语义有效性条件。矛盾组可呈现原始数值及负值推导，标记理论乘数不可计算。真实零组仍保留 `D=0`。
1358| 
1359| ---
1360| 
1361| ## H-03 · P1 · 异日或确定拆股删行被描述为可能追加本组现金金额
1362| 
1363| **位置：** D:538、649–667、736–737、869–876；E:278–283。
1364| 
1365| **场景 A：** `half`。
1366| 
1367| ```csv
1368| X,2026-03-10,cash_dividend,2,,
1369| X,2026-03-11,cash_dividend,bad,,
1370| ```
1371| 
1372| 03-10 finding 的联合证据明确给出：
1373| 
1374| > 2026-03-10: D=2, multiplier=0.98
1375| 
1376| 同一 finding 的缺失证据却称：
1377| 
1378| > any cash distribution amount for 2026-03-10 beyond the usable records is unknown.
1379| 
1380| 同时已确认：
1381| 
1382| > the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval
1383| 
1384| **场景 B：** `onlysplit`。
1385| 
1386| ```csv
1387| X,2026-03-10,cash_dividend,2,,
1388| X,2026-03-10,stock_split,,-2,1
1389| ```
1390| 
1391| 实际 hypothesis：
1392| 
1393| > ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)
1394| 
1395| 另一证据明确指出被删行是拆股：
1396| 
1397| > the split factor is unknown.
1398| 
1399| **预期：** §6.3、§6.5、§7.4、计划 §0。可靠日期排除本组现金候选，可靠拆股类型排除现金身份。本组金额完整性与联合比较完整性必须分别描述。
1400| 
1401| **根因：**
1402| 
1403| - D:656、665、736 判断整个区间是否有删行。
1404| - D:871 恰在没有本组现金候选时追加本日金额未知句。
1405| - E:282 判断 `droppedActionRefs`，其中 D:538 同时合并现金删行与拆股删行。
1406| 
1407| **修复建议：** 将本组金额不完整、区间其他事件不完整、拆股因子未知分别传递给证据层。仅对可能追加本组对应金额的删行使用 usable-only 补充措辞。
1408| 
1409| ---
1410| 
1411| ## H-04 · P1 · 拆股异日 unknown 变体仍存在存在性误述及范围过宽
1412| 
1413| **位置：** S:835–865、883–897、930–949；E:127–132。
1414| 
1415| **场景 A：** `a1`，R6 原始输入。
1416| 
1417| ```csv
1418| ,2026-03-09,stock_split,,-2,1
1419| ```
1420| 
1421| 目标事件为 03-10。
1422| 
1423| **实际：** `SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN.observed` 为：
1424| 
1425| > split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2)
1426| 
1427| 同一 evidence 的 explanation 又称：
1428| 
1429| > which excludes them as records for the event date 2026-03-10
1430| 
1431| hypothesis 也明确：
1432| 
1433| > they cannot be split records for this date
1434| 
1435| 可靠日期已排除事件日候选，尚不能判定的是 symbol 归属。无条件的存在性不可判定标签超出了这个事实。
1436| 
1437| 此外，S:862 表述：
1438| 
1439| > falls in the judged window
1440| 
1441| 而同 finding 的 S:1015 对相同行使用：
1442| 
1443| > may fall in the judged window (attribution unknown)
1444| 
1445| 前者可以证明时间范围，无法证明属于该 symbol 的审计窗口。应明确区分日历日期落入范围与 symbol 归属。
1446| 
1447| **场景 B：** `leg`。
1448| 
1449| ```csv
1450| X,2026-03-09,stock_split,,-2,1
1451| ,2026-03-06,stock_split,,-2,1
1452| ```
1453| 
1454| hypothesis 称：
1455| 
1456| > the only dropped candidate rows are reliably dated 2026-03-06
1457| 
1458| 另一条 OFF_DATE_DROPPED_SPLIT 却明确列出 03-09 的拆股记录。
1459| 
1460| **预期：** §6.2、§6.5、§7.4、K-02/L-01。所有字段均限定未知对象，可靠异日集合分别披露；仅当确实覆盖全部所称候选集合时使用 `only`。
1461| 
1462| **修复建议：** 为 `unknownOffDateOnly` 提供独立的 observed 文本，明确事件日已排除、仅异日 symbol 归属未知。使用 `off-date rows with unresolved attribution` 限定集合。
1463| 
1464| ---
1465| 
1466| ## H-05 · P1 · 被删行动行被误述为导致价格及成交量中位数输入不完整
1467| 
1468| **位置：** S:247–259、341–344、394–402、748–749、773–782、1009–1016。
1469| 
1470| **场景：** `drop`、`evtype`、`a1`、`rec`。
1471| 
1472| 价格文件十条有效日线，前后各五行，无价格删行。行动文件仅加入：
1473| 
1474| ```csv
1475| X,2026-03-10,stock_split,,-2,1
1476| ```
1477| 
1478| **实际：**
1479| 
1480| > INVALID_SPLIT_RATIO at actions:a:2
1481| 
1482| > 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
1483| 
1484| 而两个中位数计算实际分别使用完整价格窗口的 `pre`、`post`。被删的是行动文件中的比例记录。
1485| 
1486| 对于 `a1`，代码甚至在仅能证明 `may fall` 时继续确定地推断中位数采用了不完整输入。
1487| 
1488| **预期：** §6.2、§6.5、§7.4。行动记录缺失可使事件解释、比例或窗口判断不完整，但必须有价格行缺失的依据，才能断言中位数样本缺失。
1489| 
1490| **修复建议：** 按 `entry.role` 和覆盖确定性生成不同解释。行动行只说明事件输入及窗口解释受限，价格删行再单独描述统计样本影响。
1491| 
1492| ---
1493| 
1494| ## H-06 · P1 · 可靠 ROC 删行使现金与资本利得可证事实被错误宣称未知
1495| 
1496| **位置：** D:430–439、465–473、480–485、916–922。
1497| 
1498| **场景：** `rocd`。
1499| 
1500| ```csv
1501| X,2026-03-10,cash_dividend,2,,
1502| X,2026-03-10,capital_gain_distribution,3,,
1503| X,2026-03-10,return_of_capital,-1,,
1504| ```
1505| 
1506| **预期：** §6.3、§6.5、§7.4、逐字段可靠性契约。第三行类型已可靠确认为资本返还，其金额未知不影响现金股息 2 和资本利得 3 的身份及金额。整体检查仍可保守为 I。
1507| 
1508| **实际：**
1509| 
1510| > cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)
1511| 
1512| missingEvidence 又声明：
1513| 
1514| > Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.
1515| 
1516| 唯一缺失的是 ROC 金额，没有证据支持现金及资本利得总额均未知。
1517| 
1518| **根因：** `isReliableCash` 包含全部现金类行动，后续将任一类缺失统一用于普通股息减资本利得的可证性判断。
1519| 
1520| **修复建议：** 将整体分配完整性、现金股息完整性、资本利得完整性、ROC 完整性分别建模。整体状态保持保守，同时保留能被可靠类型证明的事实。
1521| 
1522| ---
1523| 
1524| ## H-07 · P2 · certain 分支的可能现金句缺少逐子集身份
1525| 
1526| **位置：** D:404–405、583–591、620–627、640–657。
1527| 
1528| **场景：** `certainmix`、`all`。
1529| 
1530| ```csv
1531| X,2026-03-10,cash_dividend,-1,,
1532| X,2026-03-10,mistyped,2,,
1533| X,2026-03-xx,cash_dividend,-1,,
1534| X,2026-03-xx,mistyped,2,,
1535| ```
1536| 
1537| **预期：** §6.3、§7.4、L-02。不同已知类型及归属子集应能从正文直接对应到具体行。
1538| 
1539| **实际：**
1540| 
1541| > Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10
1542| 
1543| 这里没有披露 a:4。而相邻的未知类型句明确列出了：
1544| 
1545| > Additional dropped row(s) with unknown type (actions:a:3, actions:a:5)
1546| 
1547| D:587 在非 certain 分支已经调用 `droppedIdentities(attributionUnknownCash)`，D:585 的 certain 分支遗漏了这一限定。
1548| 
1549| 完整 `rowRefs` 和 `DROPPED_ACTION` 仍可用于反向核实，未实际把未知类型错误赋予现金行，因此按 P2 处理。
1550| 
1551| **修复建议：** 两个分支统一使用子集身份，并将可靠当日未知类型与日期未知类型的已知信息分别披露。
1552| 
1553| ---
1554| 
1555| ## H-08 · P3 · 同一他日多条记录使用单数句式
1556| 
1557| **位置：** D:593–618、629–637。
1558| 
1559| **场景：** `dup`。
1560| 
1561| ```csv
1562| X,2026-03-10,cash_dividend,-1,,
1563| X,2026-03-11,cash_dividend,-1,,
1564| X,2026-03-11,cash_dividend,-1,,
1565| ```
1566| 
1567| **实际：**
1568| 
1569| > A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven to belong to another ex-date ...
1570| 
1571| 两个引用均在，没有发生计数截断。单数主语与两条记录不匹配。
1572| 
1573| **预期：** §7.4。记录数量和引用的表达保持一致。
1574| 
1575| **修复建议：** 根据 `rows.length` 选择单复数，或统一使用 `record(s)` 配合不依赖单复数的句式。
1576| 
1577| ---
1578| 
1579| # 5. 已查无发现项
1580| 
1581| 以下路径本轮已实际核对，建议下一轮保留回归，不必重新作为主要探索面。
1582| 
1583| | 已查路径 | 结果 |
1584| |---|---|
1585| | fix6 两提交既有测试断言 | 零改写 |
1586| | repro-r6 两文件 | 100% 逐字迁移 |
1587| | AA-01..AA-08 精确多重集合 | 全部匹配 |
1588| | K-01 末列引号、早引号、超列、吞行 | 无退化 |
1589| | CSV 计数优先级注释 | 与实现一致 |
1590| | J-01 他日 certain 现金误归属原始触发 | 已消除 |
1591| | J-02 双未知金额伪零原始触发 | 已消除 |
1592| | J-03 正值组误挂负值证据 | 已消除 |
1593| | J-03 缺现金金额直接证明语义矛盾 | 已消除 |
1594| | J-05 未知类型整体覆盖已知现金原始触发 | 已消除 |
1595| | 双负值组本组 RowRef、自述及日期 note | 正确 |
1596| | 真实零普通金额的非负判断 | 正确 |
1597| | ORDINARY_ONLY 不生成 INCLUDES 专属矛盾 | 正确 |
1598| | 合法空行动文件与未提供文件区分 | 正确 |
1599| | 不可用行动文件拒绝码及 limitations | 正确 |
1600| | 异日可靠日期、类型未知、symbol 可靠的 absent | 正确 |
1601| | 当日候选与异日 unknown 主引用隔离 | 正确 |
1602| | 两条异日证据通道的 RowRef 隔离 | 正确 |
1603| | hypothesis usable-only 原始缺失金额场景 | 正确 |
1604| | ROC 可用集限定原始场景 | 正确 |
1605| | `provenNegativeDates` 主结论状态等价性 | 正确 |
1606| | finding 排序、ID、manifest、固定键序 | 正确 |
1607| | 53 组双跑序列化 | 字节一致 |
1608| | 性能门禁限额、min-of-3、manifest 行数 | 未退化 |
1609| 
1610| ---
1611| 
1612| # 6. 总评及修复优先级
1613| 
1614| | 严重度 | 数量 | 编号 |
1615| |---|---:|---|
1616| | P0 | **0** | 无 |
1617| | P1 | **6** | H-01、H-02、H-03、H-04、H-05、H-06 |
1618| | P2 | **1** | H-07 |
1619| | P3 | **1** | H-08 |
1620| 
1621| ## 建议 fix-7 分组
1622| 
1623| ### 第一组：分配公式的可证性
1624| 
1625| 优先修复 H-01、H-02、H-06。
1626| 
1627| 把以下条件分别传递给公式生成及证据生成：
1628| 
1629| - 本组金额是否完整；
1630| - 参与相减的金额是否同币种可比；
1631| - 金额与价格是否可比；
1632| - 字段语义是否允许理论计算；
1633| - 各类行动的金额完整性是否影响当前公式。
1634| 
1635| 补齐联合区间与单日区间的币种冲突、双负值、可靠 ROC 被删对照。
1636| 
1637| ### 第二组：删行影响范围与存在性
1638| 
1639| 修复 H-03、H-04、H-05。
1640| 
1641| 分别表达本组金额、联合区间、拆股因子、价格统计样本和异日 symbol 归属受到的影响。对 `observed`、`explanation`、hypothesis、missingEvidence 同时执行断言，避免只修复其中一个输出字段。
1642| 
1643| ### 第三组：可追溯性及呈现
1644| 
1645| 修复 H-07、H-08。逐子集列出行身份，处理同日多行的数量表达。
1646| 
1647| 建议复跑时额外保存实际性能 attempts，并补充包含大量行动组及删行的独立性能样本。现有 250k intraday 门禁继续保留。
````

## 05_code_review/astra_final_round8.md (part 1/2)
SHA-256: 47c41aca95454f4881479ec70d761630c630f6b843476b3780616beb905b0d6b
Bytes: 48451
Lines: 898
Part: 1/2, lines 1-447

````text
0001| # ActionAudit T013 Round 8 定向复审报告
0002| 
0003| **审查结论：NO-GO，暂不进入发布冻结。**
0004| 
0005| 被审版本为 `2b3cb6d`。fix-7 已消除 R7 的八个具体触发场景，但公式可证性全域仍有反例。其中，**未声明币种与已声明币种混用时，可以得到错误方向的确定性结论**，应优先修复。
0006| 
0007| | 指标 | 本轮结果 |
0008| |---|---:|
0009| | FIXED | 10 |
0010| | PARTIALLY_FIXED | 1 |
0011| | NOT_FIXED | 0 |
0012| | P0 | 1 |
0013| | P1 | 4 |
0014| | P2 | 1 |
0015| | P3 | 1 |
0016| | 全量单测 | 462/462 |
0017| | R7 迁移回归 | 16/16 |
0018| | fix7 新增回归 | 17/17 |
0019| | AA fixture 错误 CONFIRMED | 0 |
0020| 
0021| 本轮只读审查仓库，补充行为测试在 `/tmp` 中运行，未修改项目源码、既有测试或规格。实际执行了 38 组补充 Worker 输入、1 组核心层缺金额输入，以及 5 组核心层跨区间计算检查。
0022| 
0023| **规格依据限制。** 工作树没有独立的冻结规格文件。本报告依据 R7 报告、`astra_final_round7.md` 保存的规格引用、历史报告和 `BUILD_LOG.md` 的协调员裁定，未独立核对规格哈希。特别是 G-01 的严重度依据本轮明确要求的公式可证性契约；若冻结规格另有明确的空币种继承规则，需要据原文重新裁定。
0024| 
0025| ---
0026| 
0027| ## 1. 逐条裁定
0028| 
0029| 为便于阅读，下文采用以下文件缩写。所有源码行号均对应 `2b3cb6d`。
0030| 
0031| | 缩写 | 文件 |
0032| |---|---|
0033| | D | `src/core/distribution-audit.ts` |
0034| | S | `src/core/split-audit.ts` |
0035| | E | `src/core/evidence.ts` |
0036| | A | `tests/unit/repro-r7-astra.test.ts` |
0037| | C | `tests/unit/repro-r7-coordinator.test.ts` |
0038| | F | `tests/unit/fix7-regressions.test.ts` |
0039| | R6A | `tests/unit/repro-r6-astra.test.ts` |
0040| 
0041| ### 1.1 裁定表
0042| 
0043| | ID | 裁定 | 代码证据 | 回归测试及证明力 | 理由 |
0044| |---|---|---|---|---|
0045| | H-01 | **FIXED** | D:479–511、521–525、576–580、693–698、739–744、789–791、819–830；E:258–281 | A:84 `cross-currency amounts do not prove a negative ordinary amount or numeric multipliers`；F:63 `withholds the derived ordinary amount and contradiction for a single mixed-currency group`；F:80 `retains D but withholds the multiplier…`。均检查实质属性，A 对乘数的否定断言稍窄 | 原始 USD 现金、EUR 资本利得触发已不能证明负值或输出跨币种理论乘数。同类金额聚合及空币种是独立通道，见 G-01、G-02 |
0046| | H-02 | **FIXED** | D:505–508、576–580、737–787 | A:110 `a proven-negative group is not presented as a valid multiplier-1 event`；F:92 `retains a genuine zero…`；F:136 `reports every applicable joint blocker…`。正反对照有效 | 原始矛盾组联合证据已经显示双 unknown，合法零组仍保留数值 |
0047| | H-03 | **FIXED** | D:464–498、698–711、804–814、833–842、945–950；E:276–281 | A:134 `a dropped split row does not make cash amounts possibly incomplete`；C:65、95、121、173、189，分别覆盖 C1、C2、C5、C4、C6；F:176–205 同日限定和区间措辞。有效 | 完整组不再继承他组或可靠拆股删行的金额限定 |
0048| | H-04 | **FIXED** | S:852–889、909–923、947–995；E:122–131 | A:155 `A1: observed scopes the unknown to symbol attribution…`、173 `B: hypothesis does not call one off-date set the only dropped candidates`；F:246 `scopes off-date existence evidence to rows with unresolved symbol attribution`。F 同时检查日期与 RowRef，证明力较强 | 异日变体的 observed、解释、假设及缺失证据已收窄到真正未决的 symbol |
0049| | H-05 | **FIXED** | S:237–262、281–312、435、1036 | A:192 `a dropped action row does not make price/volume medians incomplete`、206 `control: a dropped price row in the window does support the median claim`；F:230–244 `uses conditional median wording for a $kind split…`。覆盖两个调用点 | 行动输入与价格中位数输入已分开归因 |
0050| | H-06 | **FIXED** | D:464–508、739–759、819–830、989–1006 | A:222 `cash and capital-gain totals stay provable when only the ROC amount is missing`；F:106 `preserves complete D and proves negative ordinary…`、126 `still proves a same-currency negative ordinary amount`、157–172 `attributes unknown totals…`。有效 | 可靠 ROC 删行不能再抹去现金与资本利得的可证矛盾，整体结论保持 I |
0051| | H-07 | **FIXED** | D:387–388、612–623 | A:245 `H-07: certain-branch attribution-unknown clause names its rows`。直接验证子集身份 | certain 分支补入了对应删行身份 |
0052| | H-08 | **FIXED** | D:624–678 | A:264 `H-08: two same-date other-date records are not described in the singular`；F:207–227 `uses plural clauses for multiple other-date rows…`。验证复数、动词及大小写 | 原始他日多行句式已修复，外围模板另有语法问题，见 G-07 |
0053| | J-04 | **FIXED** | S:852–923、947–995；E:122–131 | R6A:234、253、268 的 A1/A2/B；A:155、173；F:246。覆盖异日排除和当日候选并存 | 可靠异日不再被当作事件日候选，未找到原契约的直接反例 |
0054| | K-02 | **FIXED** | S:237–312、852–923、968–995、1036、1060–1063；E:122–138 | R6A:234–284、A:155–220、F:230–269，另有 C:142 `R7-C3 certain cash row dropped at split event date stays absent tier` | 本轮六档及中位数范围复核未见直接反例 |
0055| | K-03 | **PARTIALLY_FIXED** | D:145–149、188–199、479–511、521–525、568–580、691–711、804–814；E:258–281 | `fix4-regressions.test.ts`:150、165；A:84–153、222–243；F:63–205。原测试验证了多个必要属性，但没有覆盖以下全域反例 | 空币种、类别内部跨币种合计、缺金额零代入、内部 interpretations 和未定类型对拆股因子的影响尚未完整处理 |
0056| 
0057| **裁定口径说明。** H-01 按原始明确异币种相减与联合乘数场景裁定 FIXED。G-01、G-02 对应此前未被该场景覆盖的输入维度。K-03 是全域公式契约，因此保留 PARTIALLY_FIXED。
0058| 
0059| ### 1.2 FIX7_REPORT §4 独立核对
0060| 
0061| 使用以下历史比较，分别检查两个提交。
0062| 
0063| ```bash
0064| git diff eca485c^ eca485c --numstat -- tests src
0065| git diff 5184b0f^ 5184b0f --numstat -- tests src
0066| git diff 5184b0f^ 5184b0f -- tests/unit/fix7-regressions.test.ts
0067| git diff --stat 5184b0f 2b3cb6d -- src tests
0068| ```
0069| 
0070| 核实结果如下。
0071| 
0072| | 检查项 | 结果 |
0073| |---|---|
0074| | `eca485c` 对既有 429 项单测的修改 | 无 |
0075| | `eca485c` 新增 `fix7-regressions.test.ts` | 158 行新增，0 行删除 |
0076| | `5184b0f` 对既有 429 项单测的修改 | 无 |
0077| | `5184b0f` 对 fix7 回归文件的修改 | 116 行新增，4 行删除 |
0078| | 删除的 `expect` 行 | 0 |
0079| | R7 Astra 迁移文件 | 281 行，逐字节一致 |
0080| | R7 Coordinator 迁移文件 | 206 行，逐字节一致 |
0081| | `5184b0f` 到合并后 HEAD 的源码与测试差异 | 无 |
0082| | `src/io/csv.ts` | 两次 fix7 提交均未修改 |
0083| 
0084| 逐字比较也实际执行了以下操作，两次 `cmp` 均成功。
0085| 
0086| ```bash
0087| git show eca485c^:evidence/review/repro-r7-astra.test.ts \
0088|   | cmp - tests/unit/repro-r7-astra.test.ts
0089| 
0090| git show eca485c^:evidence/review/repro-r7-coordinator.test.ts \
0091|   | cmp - tests/unit/repro-r7-coordinator.test.ts
0092| ```
0093| 
0094| fix7-2 删除的四行分别是 `runWorker` 的原函数签名、两条内联价格数据和固定 DISTRIBUTION 类别过滤。新版本将这些值参数化，默认行为保持一致。
0095| 
0096| **裁定：§4「断言改写为零」属实。**
0097| 
0098| ### 1.3 FIX7_REPORT §5 五项偏离与细化
0099| 
0100| | 项目 | 判断 | 独立核查 |
0101| |---|---|---|
0102| | ① 币种冲突时 interpretations 置空 | 原始场景成立，存在其他通道遗漏 | D:578–580 实际构造四个 `{kind, matches:false}` 对象。`distributionAmount`、理论乘数及残差均缺省。D:255、789–791、866–868、1241–1246 和 E:258–268 可安全消费。类别内部金额聚合仍不安全，见 G-02 |
0103| | ② 异日变体断言事件日无记录 | 成立 | S:656–664 的有效行动锚定先于无记录假设。S:866–872 将未提供、不可用、当日被删、当日候选置于异日变体之前。ragged 行不会被误作为可靠异日证据 |
0104| | ③ DROPPED_ACTION 区间级改述 | 成立，措辞仍可更精确 | D:833–842 明确指向 observation interval。完整组不再被说成本组有未知追加金额。ROC-only 情形建议进一步明确未知的是全部分配记录金额，而非特指 TOTAL 理论的 D |
0105| | ④ e2e 噪声不入提交 | 成立 | 两个提交的文件差异没有重生成的截图或 T012 计时日志，只有修复日志、审查材料、源码与回归文件等预期变化 |
0106| | ⑤ Oracle EPERM | 本轮独立复现并排除 | 沙箱首跑 439 通过、23 失败，均涉及 `spawnSync python3 EPERM`。获准在沙箱外运行同一命令后 462/462 通过。没有引入 preload 或源码变通 |
0107| 
0108| 另有一项报告自述需要纠正。FIX7_REPORT:20 将“现金等于资本利得”描述为 D=0，和实际公式不一致。D:158–168 中 `TOTAL = ordinary + capitalGain`。当现金 3、资本利得 3 时，ordinary=0，TOTAL D=3。F:92–104 也正确断言了 D=3，真正的 D=0 对照是 03-12 的纯 ROC 组。详见 G-06。
0109| 
0110| ---
0111| 
0112| ## 2. 公式可证性矩阵
0113| 
0114| ### 2.0 测试约定
0115| 
0116| 除复用原始 R7 用例外，补充 Worker 测试以 F:6–60 的配置和请求结构构造。
0117| 
0118| ```csv
0119| symbol,date,open,high,low,close,adj_close,volume,currency
0120| X,2026-03-09,100,100,100,100,98,1,USD
0121| X,2026-03-13,100,100,100,100,100,1,USD
0122| ```
0123| 
0124| 行动表头如下。
0125| 
0126| ```csv
0127| symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
0128| ```
0129| 
0130| 默认配置为 UNADJUSTED、TOTAL_RETURN_ADJUSTED、INCLUDES_CAPITAL_GAINS，观测乘数为 0.98。
0131| 
0132| 矩阵简写如下。
0133| 
0134| - `C` 表示 cash_dividend，`G` 表示 capital_gain_distribution。
0135| - `R` 表示 return_of_capital，`U` 表示 unknown_cash_distribution。
0136| - `×` 表示使用 `bad`、负值等输入导致该行被删。
0137| - 未注明时日期为 2026-03-10，币种为 USD。
0138| - `I`、`S`、`CST`、`F` 分别表示 INDETERMINATE、SUSPECTED、CONSISTENT、CONFIRMED。
0139| - 当前代码中的 SUSPECTED 枚举实际为 `SUSPECTED_ANOMALY`，见 `src/core/types.ts:4`。本报告沿用仓库实际枚举。
0140| 
0141| ### 2.1 币种冲突与四个公式呈现面
0142| 
0143| | 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
0144| |---|---|---|---|
0145| | 1A 原始 H-01，10 日 C2 USD、G3 EUR，11 日 C4 USD；负值矛盾 | 不证明负值 | D:479–508、819–830，无 `DIST.FIELD_SEMANTICS_CONTRADICTION`，无 `derivedOrdinary=-1` | 正确 |
0146| | 1B 同一输入，普通金额 | 普通金额不可计算 | D:693–708、E:278，`ordinary=not computable (conflicting currencies)` | 正确 |
0147| | 1C 同一输入，联合 D 和乘数 | 冲突组 D 未知，第二组可保留 D=4，两个乘数均未知 | D:737–744，`2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown` | 正确 |
0148| | 1D 同一输入，interpretations | 不存在跨币种 D 合计或有效理论乘数 | D:578–580，四种解释金额、乘数、累计理论值均缺省 | 正确 |
0149| | 1E 同一输入，原始分类金额与币种 | 原始 2、3 可分别保留，须能辨明各自币种 | D:693–697 显示 `cashDividend=2`、`capitalGain=3`；D:968 仅显示 `Conflicting currencies (EUR, USD)`，没有金额到币种的对应关系 | **有问题，G-02** |
0150| | 1F 单日 C2 USD、G3 EUR | 无跨币种普通金额、假设期望、匹配或资本利得机制判决 | D:255、576–583、789–791、879–910；E:258–281。仅保留观测 0.98，结论 I | 正确 |
0151| | 1G 10 日 C2 USD，11 日 C4 EUR | 两组 D 可计算，区间乘数不可比较 | D:739–762，`D=2, multiplier=unknown`、`D=4, multiplier=unknown`，解释点名冲突 | 正确 |
0152| | 1H C2 空币种、G3 EUR，价格 EUR | 共同计价基础未证，不能证明负值 | D:481–486、522–525 跳过空币种，实际 `derivedOrdinary=-1` | **错误，G-01** |
0153| | 1I C2 空币种、G1 EUR，价格 EUR | 无继承依据时不能确定匹配 | D:316–328，`total-distribution expectation 0.98`，实际 CST | **错误，G-01** |
0154| | 1J C4 空币种、G1 EUR，价格 EUR | 无继承依据时不能确定不一致 | D:330–367，`total-distribution expectation 0.96`，实际 F | **错误，G-01** |
0155| | 1K C2 USD、G3 EUR、C×，11 日 C4 | 金额缺失及币种冲突分别说明 | D:750–762、966–1006，同时出现 `marked ex-date amounts are unknown` 与 `Conflicting currencies prevent comparing amounts with prices.` | 正确 |
0156| | 1L C2 USD、G3 USD | 负值矛盾照常生成 | D:505–508、819–830，`cashDividend=2, capitalGain=3, derivedOrdinary=-1`，I | 正确 |
0157| | 1M 同日 C2 USD、C3 EUR、G1 USD | 不产生跨币种现金合计 | D:145–149、414、693，实际 `cashDividend=5` | **错误，G-02** |
0158| | 1N 同日分别构造 G2 USD+G3 EUR、R2 USD+R3 EUR、U2 USD+U3 EUR | 各类均须在同币种内聚合 | D:414–417、695–697、804–814，分别输出 `capitalGain=5`、`returnOfCapital=5`、`unknown=5` | **错误，G-02** |
0159| | 1O ORDINARY_ONLY，C2 USD、C3 EUR | 普通金额也不能跨币种合计 | D:500、510、694，实际 `ordinary=5`；E:278 显示 `ordinary 5` | **错误，G-02** |
0160| 
0161| **核心层累计链检查。** 在冲突区间之后追加 03-16 的完整事件，实测当前冲突区间四种理论累计值缺省，后续正常区间没有从 1 重启。观测累计值仍为 0.98，因为只使用可比的价格调整因子。D:1236–1246 的行为正确。
0162| 
0163| ### 2.2 被否定理论与有效零组
0164| 
0165| | 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
0166| |---|---|---|---|
0167| | 2A 原始 H-02，10 日 C2，11 日 G3 | 10 日正常，11 日理论被否定 | D:737–767，`03-10: D=2, multiplier=0.98`、`03-11: D=unknown, multiplier=unknown`，点名 11 日否定 | 正确 |
0168| | 2B C3、G3，同日 | ordinary=0，TOTAL D=3 | D:158–168、500、742–744；F:92–104 显示 `D=3, multiplier=0.97` | 代码正确，报告口径见 G-06 |
0169| | 2C 独立 ROC1 完整组 | TOTAL D=0，乘数 1 | F:92–104、D:158–168、742–744，`D=0, multiplier=1` | 正确 |
0170| | 2D 10 日 G3、11 日 G4 | 两组均否定，均不得显示有效理论事件 | D:505–508、739–740、763–767，两个 `D=unknown, multiplier=unknown`，使用复数 `ex-dates` | 正确 |
0171| | 2E 单日 C2、G3 | 可陈述真实负值推导，无理论匹配 | D:257–268、576–580、819–830，`ordinary=-1`、`derivedOrdinary=-1`，无 MATCH，I | 正确 |
0172| | 2F 10 日 C×、11 日 C2+G3、12 日 C4 EUR | 缺金额、理论否定、币种冲突同时披露 | D:750–785；F:136–154，三个原因均存在，12 日 D=4、乘数 unknown | 正确 |
0173| | 2G 10 日 C2+G3 EUR、11 日 G3、12 日 C× | 10 日不得证明负值，11 日可证明，12 日金额未知 | D:505–508、739–767，三个组均双 unknown，否定只点名 11 日 | 正确 |
0174| | 2H ORDINARY_ONLY，C2、G3 | 不生成 INCLUDES 否定 | D:428、500–508，ordinary=2，TOTAL D=5，无专属 contradiction | 正确 |
0175| | 2I 核心层单日 C2、G3 | 有效解释不得把已否定理论当作可用 D | D:188–199、578–580，四种 `distributionAmount` 仍为 `-1, 2, 5, 2`，乘数缺省 | **内部证明力缺口，G-04** |
0176| 
0177| 这里需要区分两件事。保留负值推导用于解释矛盾合法；向核心 API 消费方提供没有有效性标志的理论金额则需要更严格的契约。
0178| 
0179| ### 2.3 ROC、现金、资本利得及未知类别
0180| 
0181| | 场景及关键输入 | 契约预期 | 实际路径与输出 | 判定 |
0182| |---|---|---|---|
0183| | 3A C2、G3、R× | 负值可证，不出现现金与资本利得一致性无法核实句，整体 I | D:473–498、505–508、819–830、989–1006；实际 `derivedOrdinary=-1`，无错误一致性句 | 正确 |
0184| | 3B C2、G3、C× | 仅现金总额未知，资本利得 3 保留 | D:989–1006，`the cash total is unknown because dropped rows may add to the cash total`，无 contradiction | 正确 |
0185| | 3C C2、G3、G× | 仅资本利得总额未知 | D:989–1006，`the capital-gain total is unknown` | 正确 |
0186| | 3D C2、G3、mistyped | 四类均可追加，不能证明负值 | D:464–498，四个 coverage 均不完整，`the cash and capital-gain totals are unknown` | 正确，拆股因子另见 G-05 |
0187| | 3E Worker 输入 C2、G 空金额 | 验证删行并归因 | `validate.ts:133–136`、D:945–950，C2 保留，G 删行，附 usable-only | 正确 |
0188| | 3F 核心层可用 C 缺金额、G3 | 现金总额及 ordinary 未知，不能显示确定的 0 和 -3 | D:145–149、469–470、500、693–694、942–944，实际 `cashDividend=0, ordinary=-3, capitalGain=3`，同时称现金未知 | **错误，G-03** |
0189| | 3G 10 日 C2+R×、11 日 C4 | 可证 D、逐组乘数保留，联合比较受限 | D:739–759，`D=2, multiplier=0.98` 和 `D=4, multiplier=0.96`，解释 `Other distribution amounts are unknown.` | 正确 |
0190| | 3H C2、G3、U× | 未知分配类别独立影响，原负值可证 | D:476–498、505–508，`derivedOrdinary=-1` 保留，无现金类一致性未知句 | 正确 |
0191| | 3I 10 日 C2、11 日仅 R× | 11 日全部分配金额未知，现金+资本利得投影可为零 | D:473–498、691–698、739–759，11 日 `D=0, multiplier=1`，其 ACTION_RECORD 为 `amounts unknown` | 在 D 明确定义为现金+资本利得时成立 |
0192| | 3J 10 日 C2、11 日仅 U× | TOTAL 投影不受 U 影响，UNKNOWN_COUNTED 不可计算 | D:158–168、188–199、476–498，联合 TOTAL 为 0，但内部 UNKNOWN_COUNTED 留有确定金额 | **部分错误，G-04** |
0193| 
0194| **关于 usable-only 数值。** `C2、G3、C×` 在 Worker 报告中仍会出现 `ordinary=-1`，但同一记录和假设均明确限定为 usable records only，且没有据此证明原始语义矛盾。按本轮保留可用行小计的裁定，这一呈现可接受。核心层可用记录本身缺金额时不具备同样的限定，属于 G-03。
0195| 
0196| ### 2.4 逐类别完整性与限定隔离
0197| 
0198| | 场景及关键输入 | 契约预期 | 实际路径与陈述 | 判定 |
0199| |---|---|---|---|
0200| | 4A C2、R1、C× | ACTION_RECORD 和假设有限定，ROC 无限定 | D:698–711、812–814；E:280；F:176–194，分别为是、是、否 | 正确 |
0201| | 4B C2、R1、R× | ACTION_RECORD 与 ROC 有限定，假设无限定 | 同上，分别为是、是、否，受影响对象正确 | 正确 |
0202| | 4C 10 日 C2，11 日 C× | 10 日任何本组限定均不出现 | D:464–498、698–711、833–842、945–950；C:65。10 日 `D=2`，他日另行说明 | 正确 |
0203| | 4D C2 与可靠 stock_split 删行 | 金额保持完整，拆股因子未知 | D:1093–1097、571–572、844–853；E:280。`the split factor is unknown`，无金额限定 | 正确 |
0204| | 4E 日期可靠但 symbol 不可靠的异日 C× | 不能追加本组 | D:440–443、464–465、1141–1145；C:95。明确排除本日 | 正确 |
0205| | 4F 日期不可靠且 symbol 为 X 的 G× | 保守波及 X 的可达日期 | D:464–470、1141–1145，出现资本利得未知 | 正确 |
0206| | 4G 日期可靠、symbol 可靠、同类 C× | 精确作用于 C | D:464–476，现金 coverage 不完整，其他三类不变 | 正确 |
0207| | 4H 日期可靠、类型不可靠 | 同日四类均可追加 | D:467–476，`!row.reliableActionType` 对四类成立 | 正确 |
0208| | 4I 日期可靠、类型可靠为 R | 不能追加 C、G、U | D:467–498，仅 ROC coverage 不完整 | 正确 |
0209| | 4J 同组完整，区间只有其他可能归属的日期 | 本组不加限定，区间保持保守 | D:464–465、518–519、755–758，`Dropped distribution records leave the interval incomplete.` | 正确 |
0210| 
0211| ### 2.5 中位数样本、存在性、行身份
0212| 
0213| 拆股补充样本使用 03-10 前后价格从 100 跳至 50，成交量从 1 至 2。窗口外对照补齐前后各 5 条价格，避免短窗口边界产生歧义。
0214| 
0215| | 场景 | 契约预期 | 实际路径与陈述 | 判定 |
0216| |---|---|---|---|
0217| | 5A 价格完整，仅行动行被删 | 不断言中位数输入不完整 | S:281–307、435、1036；A:192。`The corporate-action input for the window is incomplete.` | 正确 |
0218| | 5B certain 落窗价格删行 | 保留确定性样本缺失句 | S:292–300；A:206。`window medians were computed from incomplete input` | 正确 |
0219| | 5C symbol 或日期不确定的价格删行 | 条件措辞 | S:292–300；F:230–244。`window medians may rest on incomplete input` | 正确 |
0220| | 5D 完整十条价格窗口之外，追加 2025-01-01 价格错误行 | 不影响该窗口 | S:205–212、237–245。未出现对应 `SPLIT.DROPPED_ROWS` | 正确 |
0221| | 5E 记录检查与无记录假设检查 | 两处措辞一致 | S:435、1036 共用 `droppedWindowEvidence`；F 两项参数化测试实际通过 | 正确 |
0222| | 5F H-04 A，03-09 symbol 不可靠拆股行 | 排除事件日，仅 symbol 未决 | S:872–879、912–920。`no split record for the event date; symbol attribution of off-date dropped row(s) undetermined` | 正确 |
0223| | 5G H-04 B，可靠 03-09 拆股删行、symbol 不可靠 03-06 拆股删行 | 两条通道分开，不能称 03-06 是所有候选 | S:858–879、947–963；A:173。存在 OFF_DATE_DROPPED_SPLIT，原错误 `only` 消失 | 正确 |
0224| | 5H 03-06 symbol 不可靠拆股行，03-09 symbol 可靠的 mistyped 行 | 未决 symbol 日期只列 03-06 | S:865、873–879、885–889；F:246。UNKNOWN 的 RowRef 仅 `actions:actions.csv:2`，03-09 单列 | 正确 |
0225| | 5I 上述异日行再加当日 mistyped | 回落标准 unknown | S:864–872、912–923。`split record existence undetermined`，引用当日候选，异日证据保留 | 正确 |
0226| | 5J 异日行再加 ragged 行 | 不得使用 ragged 行的表面日期排除事件日 | `csv.ts:575–584`、S:861–872。`split record existence undetermined`，引用 RAGGED_ROW | 正确 |
0227| | 5K symbol 不可靠、日期可靠 | 只断言日历事实 | S:885–889，`has a date inside the judged window range` | 正确 |
0228| | 5L symbol 与日期双可靠的他日行 | 确定窗口措辞可保留 | S:885–887，`falls in the judged window` | 正确 |
0229| | 5M certain 现金删行与 attributionUnknown 并存 | 后者须有自身身份 | D:612–623、A:245，`Additional dropped cash-type record(s) with attribution unknown (…)` 带对应身份 | 正确 |
0230| | 5N 他日多条 certain、uncertain 和未知类型行 | 复数与大小写一致 | D:624–678；A:264、F:207–227。`cash records … are`、`cash-type records … are not records`、`rows … have unknown type` | 正确 |
0231| 
0232| #### 异日证伪为什么成立
0233| 
0234| 本轮专门检查了出现“事件日没有记录”所需的先决条件。
0235| 
0236| 1. S:656–664 从可用行动记录中匹配 `(previous.date, current.date]` 内的有效拆股。
0237| 2. S:866–872 对未提供文件、不可用文件、确定当日拆股删行优先分档。
0238| 3. S:861–865 只有可靠日期且不同于事件日的行才可排除。
0239| 4. `csv.ts:575–584` 对字段数不匹配、被吞行及未终止引号位置施加可靠性限制。
0240| 5. S:1060–1063 无记录假设仍最多为 SUSPECTED。
0241| 
0242| 在本轮可构造的上述路径中，没有出现可用当日拆股记录或可能当日记录仍被断言不存在的反例。
0243| 
0244| ### 2.6 同 finding 内证据互斥扫描
0245| 
0246| | 交叉场景 | 同 finding 实际证据 | 判定 |
0247| |---|---|---|
0248| | 不同日期的币种冲突组 × 联合区间 × 真实负值组 × 缺金额组 | D:739–785、819–830。10 日不可比较，11 日理论被否定，12 日缺金额。联合项三个原因全部存在，负值证据只在其所属组出现 | 正确 |
0249| | ROC 不完整 × 负值矛盾 × 一致性句 | D:505–508、819–830、989–1006。存在 `derivedOrdinary=-1`，没有现金与资本利得总额未知句，I | 正确 |
0250| | 完整组 × 联合区间 × DROPPED_ACTION × missingEvidence | D:833–842、945–950。完整组 D=2，未知项指向其他 ex-date 和区间 | 正确 |
0251| | 币种冲突 × 同类金额聚合 | 同一 finding 同时存在 `Conflicting currencies (EUR, USD) prevent comparing amounts with prices.` 和 `cashDividend=5` | **错误，G-02** |
0252| | 核心层金额缺失 × 已确定普通金额 | `cashDividend=0, ordinary=-3` 与 `the cash total is unknown` 同现 | **错误，G-03** |
0253| | 类型未定行动删行 × 已知拆股 × 剥离乘数 | 类型未定行可能为拆股，但仍呈现 `distribution multiplier after stripping the in-interval split factor 1.96` | **错误，G-05** |
0254| | 未提供或不可用行动文件 × 无记录结论 | `audit.ts:121–143`、S:866–872、927–945、E:131–138 分开陈述未提供、不可用、可用而缺记录 | 本轮未见互斥 |
0255| 
0256| ### 2.7 结论方向与整体完整性等价性
0257| 
0258| #### 结论方向
0259| 
0260| | 输入类别 | 实际结论 | 判断 |
0261| |---|---|---|
0262| | 明确币种冲突 | I | 正确 |
0263| | 现金或资本利得不完整 | I | 正确 |
0264| | ROC-only 删行且负值可证 | I | 正确，恢复负值证据没有误升 |
0265| | 已否定 INCLUDES 理论 | I | 正确 |
0266| | 无记录拆股异日 unknown | S | 正确 |
0267| | 无记录拆股并存当日未知候选 | S | 正确 |
0268| | 可靠日期被 ragged 破坏 | S 或 I | 正确 |
0269| | 空币种现金与 EUR 金额混用，金额恰好匹配 | CST | **G-01** |
0270| | 空币种现金与 EUR 金额混用，金额不匹配 | F | **G-01** |
0271| 
0272| D:588–590 与 S:189–193 的显式降级函数没有被 fix-7 改写。未发现新增呈现分支直接导致升级。G-01 的问题来自比较资格判定本身。
0273| 
0274| #### 四类 OR 与修复前整体完整性的等价性
0275| 
0276| 本轮独立读取了 `eca485c^` 的 D:464–473，旧逻辑为以下四类集合的并集。
0277| 
0278| - 本日确定现金类型删行。
0279| - 本日或日期未知的归属不确定现金类型删行。
0280| - 可靠本日、类型未知删行。
0281| - 日期和类型均未定的删行。
0282| 
0283| 新逻辑位于 D:464–498。对任意已经进入 `droppedAffecting` 的行 \(r\)，记：
0284| 
0285| \[
0286| B(r,d)=\neg r.reliableDate\ \lor\ r.exDate=d
0287| \]
0288| 
0289| 对于类别 \(c\)：
0290| 
0291| \[
0292| T(r,c)=\neg r.reliableActionType\ \lor\ r.actionType=c
0293| \]
0294| 
0295| 则：
0296| 
0297| \[
0298| \mathrm{droppedUnknown}(c,d)
0299| =\exists r:\ B(r,d)\land T(r,c)
0300| \]
0301| 
0302| D:1093–1097 已经排除了可靠拆股类型。`csv.ts:611–614` 保证可靠类型必须属于合法枚举。因此进入现金候选集合的行，只要类型可靠，就必定属于四个现金类别之一。类型不可靠时四个 \(T(r,c)\) 都成立。
0303| 
0304| 所以：
0305| 
0306| \[
0307| \bigvee_c\mathrm{droppedUnknown}(c,d)
0308| =\exists r:\ B(r,d)
0309| \]
0310| 
0311| 这与旧四子集并集等价。四类可用行缺金额的 OR 也等价于旧的 `!entry.actions.every(action => action.cashAmount !== undefined)`。
0312| 
0313| | 边界 | 旧逻辑 | 新逻辑 |
0314| |---|---|---|
0315| | 日期可靠、他日、类型可靠 | 不追加 | 不追加 |
0316| | 日期可靠、他日、类型不可靠 | 不追加 | 不追加 |
0317| | 日期不可靠、类型可靠 | 追加 | 仅追加对应类别 |
0318| | 日期不可靠、类型不可靠 | 追加 | 四类均追加 |
0319| | symbol 不可靠、同日可靠 | 可能追加 | 按类型追加 |
0320| | 可靠拆股类型 | 在此集合外 | 在此集合外 |
0321| | 合法现金类别的可用行缺金额 | 不完整 | 对应类别不完整 |
0322| 
0323| **结论：在解析器与验证器可产生的合法数据结构内，未发现整体 `amountsComplete` 的等价性退化。** 新旧逻辑的差别在于逐类别证明精度，而非整体完整性方向。
0324| 
0325| ---
0326| 
0327| ## 3. 回归抽查
0328| 
0329| ### 3.1 AA-01 至 AA-08 精确集合
0330| 
0331| 实际运行了 `tests/unit/audit.test.ts`。其第 76–83 行为精确期望集合，第 113–117 行对完整 finding 多重集合排序后使用 `toEqual`，可以发现额外 finding，而非仅检查某条预期是否存在。
0332| 
0333| | Fixture | 期望 | 实际 | 错误 CONFIRMED |
0334| |---|---|---|---:|
0335| | AA-01 | SPLIT:CONSISTENT | 一致 | 0 |
0336| | AA-02 | SPLIT:CONSISTENT | 一致 | 0 |
0337| | AA-03 | SPLIT:SUSPECTED_ANOMALY | 一致 | 0 |
0338| | AA-04 | DISTRIBUTION:CONSISTENT | 一致 | 0 |
0339| | AA-05 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
0340| | AA-06 | DISTRIBUTION:INDETERMINATE | 一致 | 0 |
0341| | AA-07 | SESSION:SUSPECTED_ANOMALY | 一致 | 0 |
0342| | AA-08 | SESSION:INDETERMINATE | 一致 | 0 |
0343| 
0344| **正确，8/8，错误 CONFIRMED 为 0。**
0345| 
0346| ### 3.2 实际单测结果
0347| 
0348| 全量命令：
0349| 
0350| ```bash
0351| npm test -- --no-cache
0352| ```
0353| 
0354| 第一次在沙箱内执行：
0355| 
0356| ```text
0357| Test Files  4 failed | 41 passed (45)
0358| Tests       23 failed | 439 passed (462)
0359| Error: spawnSync python3 EPERM
0360| ```
0361| 
0362| 获准解除该执行限制后，原命令重跑：
0363| 
0364| ```text
0365| Test Files  45 passed (45)
0366| Tests       462 passed (462)
0367| Duration    21.80s
0368| ```
0369| 
0370| 另行执行定向测试：
0371| 
0372| ```bash
0373| npm test -- --no-cache \
0374|   tests/unit/repro-r7 \
0375|   tests/unit/fix7-regressions \
0376|   tests/unit/audit.test.ts
0377| ```
0378| 
0379| ```text
0380| Test Files  4 passed (4)
0381| Tests       53 passed (53)
0382| Duration    1.90s
0383| ```
0384| 
0385| 其中：
0386| 
0387| | 测试文件 | 项数 | 结果 |
0388| |---|---:|---|
0389| | repro-r7-astra | 10 | 全绿 |
0390| | repro-r7-coordinator | 6 | 全绿 |
0391| | fix7-regressions | 17 | 全绿 |
0392| | audit | 20 | 全绿 |
0393| 
0394| #### 17 项新增回归的证明力
0395| 
0396| | 覆盖内容 | 数量 | 判断 |
0397| |---|---:|---|
0398| | 单组明确币种冲突 | 1 | 正向检查不可计算表达和负值矛盾禁用，有效 |
0399| | 组内可比而区间币种冲突 | 1 | 检查 D 保留、乘数禁用，有效 |
0400| | 真实零组和完整联合比较 | 1 | 精确检查 2、3、0 三个 D 及对应乘数，有效 |
0401| | ROC 删行、完整 D 与可证负值共存 | 1 | 同时检查证据和 I，有效 |
0402| | 同币种负值 | 1 | 检查完整 `derivedOrdinary=-1`，有效 |
0403| | 三重联合阻断原因 | 1 | 精确检查组别、原因和禁止比较句，有效 |
0404| | 现金、资本利得、未知类型三种删行 | 3 | 检查未知类别和无错误 contradiction，有效 |
0405| | 同日现金与 ROC 两种限定 | 2 | 同时检查三个呈现位置，有效 |
0406| | 区间级 DROPPED_ACTION | 1 | 检查区间措辞及异日说明，有效 |
0407| | 他日多行两类引导方式 | 2 | 对复数和大小写有效 |
0408| | 有记录、无记录两种 may-fall 价格 | 2 | 对两个调用点有效 |
0409| | 异日 unresolved symbol 集合 | 1 | 同时验证引用身份、日期和措辞，有效 |
0410| 
0411| 17 项都验证了实际规格属性。未覆盖的关键维度是同类混币、空币种继承、可用行金额缺失的核心 API、内部 `distributionAmount` 有效性，以及类型未知行对拆股剥离公式的影响。
0412| 
0413| ### 3.3 K-01 对齐不退化
0414| 
0415| | 抽查 | 测试位置 | 结果 |
0416| |---|---|---|
0417| | 末列未终止引号、字段数相等 | `repro-r5-coordinator.test.ts:79`，Q1 | X 降级到 I，Y 保持 CONSISTENT |
0418| | 早引号，字段数小于表头 | `repro-r4-astra.test.ts:163`，F | 未误采用表面前缀 |
0419| | 字段数大于表头 | `repro-r5-coordinator.test.ts:88`，Q2 | X、Y 均降级 |
0420| | 可靠前缀的 CONFIRMED 降级 | `repro-r5-coordinator.test.ts:159`，Q17 | 仅相关 symbol 降级 |
0421| 
0422| 代码依据为 `src/io/csv.ts:575–584、594–614`。
0423| 
0424| ```ts
0425| const alignmentProvable =
0426|   detail?.swallowed !== true && fieldCount === header.length;
0427| ```
0428| 
0429| 并且字段索引必须严格小于 `unterminatedFieldIndex`。
0430| 
0431| **正确。fix-7 没有修改 csv.ts，对齐判定未退化。**
0432| 
0433| ### 3.4 确定性序列化
0434| 
0435| 本轮验证了两个层次。
0436| 
0437| - `audit.test.ts:198–213` 原有测试使用同一 createdAt 两次独立运行，并检查时间变化只影响相应输出位置。
0438| - 38 组补充 Worker 测试分别运行两次，将报告时间统一为同一个固定值，再调用 `serializeReport` 比较完整字符串，全部字节一致。后者验证除时间注入之外的整个输出路径。
0439| 
0440| | 维度 | 代码证据 | 判断 |
0441| |---|---|---|
0442| | finding 排序 | `audit.ts:55–70、215` | 明确比较 category、symbol、日期及引用 |
0443| | ID 分配 | `audit.ts:72–74、216` | 排序后按索引分配 |
0444| | manifest 顺序 | `audit.ts:167–170、222` | 角色顺序和文件名确定 |
0445| | 输出键序 | `src/io/export.ts:52–110`；`export.test.ts:86–110` | 显式构造并有回归 |
0446| | 四个类别 | D:473–476 | 固定调用顺序 |
0447| | 币种集合 | D:968 | 输出前使用 `sort(compareText)` |
````

