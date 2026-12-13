## 05_code_review/REVIEW_REPORT_R11.md (part 2/2)
SHA-256: 69e54258c85aa8c24ead1c2c62c16b090e25bb7c74db84dc50a83b9b6edbff11
Bytes: 30518
Lines: 172
Part: 2/2, lines 137-172

````text
0137| - **问题**：锚点间隙同时含 definite 与 possible 删行时，rowRefs 双集齐全，但解释文本只述 definite 集（possible 分支为 else-if），与 rowRefs 及记录路径双句口径不一致。definite 陈述本身为真、possible 行仍被引用，故 P3（措辞完整性）。
0138| - **触发**：Worker 路径合并跳变首锚点间隙含坏数值删行（definite）+ 日期不可靠删行（possible）。
0139| - **期望**（§7.4、fix-10 两集裁定）：混合间隙双集均述（definite falls/fall + possible may fall），与记录路径同口径。
0140| - **复现**：`repro-r11-coordinator.test.ts` D-cand-7；Astra `r11.test.ts` mixed merged gap explains possible too。
0141| - **修复方向**：锚点解释改用 droppedPriceGapText 双句拼接（between 参数适配锚点间隙），definite/possible 独立成句。
0142| 
0143| ## 7. 已查无发现项（避免误报）
0144| 
0145| 以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §3/§4 与协调员对照组）：
0146| 
0147| - **fix-10 原始触发面**：E-01 冲突/坏数值双变体、E-02 sibling unknown、E-03 双变体、E-04 双审计可辨、E-05 双未声明行、E-06 披露、E-07 间隙改述——原始触发全部消除（残余为新通道 D-03–D-07）。
0148| - **陈述作用域其余面**：间隙两集划分边界（恰在 ex-date、ex-date 前、间隙外可靠日期、被删行动行排除、多 definite 行 fall/falls）；联合完整性三事件与删行变体；谓词与呈现同集（prevClose 零、D-only、multiplier 不单独呈现）；冲突主句点名完整性；未声明列示边界（含零行）；同 finding 互斥扫描除 D-01/D-02/D-07 外无新互斥。
0149| - **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r10 迁移 15 项全绿且逐字节迁移、断言改写五处属实；确定性序列化双跑一致；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 重跑 18/18）。
0150| - **非缺陷观察（不计 D 项）**：perf 植入异常断言只要求拆股 finding 可见、不核对植入事件身份/状态——既有限制未退化（Astra 记录，属门禁加强候选非缺陷）；规格 §8.2 原文不在工作树，E-06 零分子规则按保守有效性决定记录（§3）。
0151| 
0152| ## 8. 修复优先级建议（供修复会话，T013 复审不改源码）
0153| 
0154| 1. **证据自洽与定日（D-01、D-02、D-07，P1）**：零中位数表述统一（算术值与推断可用性分开表述，同步改写 F10:304 断言并说明）；合并假设组合比值改区间归属；firstPost.date===exDate 时不落间隙不可证明分支。回归须覆盖单锚点逐字节不变、零 post 对称、possible-only 非退化间隙对照。
0155| 2. **谓词边界（D-03、D-04，P2）**：披露标志覆盖 expectedPostClose 呈现面；冲突清单统一参与者过滤。
0156| 3. **术语与完整性（D-05、D-06，P3）**：记录假设 single-day 改述；合并锚点解释双集齐述。
0157| 
0158| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify-privacy）并以本报告复现测试（`repro-r11-coordinator.test.ts` 与 Astra `r11.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 12，P0/P1=0 方可进 T014。
0159| 
0160| ## 9. 证据索引
0161| 
0162| | 文件 | 内容 |
0163| |---|---|
0164| | `evidence/review/astra_prompt_round11.md` | 复审提示词（入库） |
0165| | `evidence/review/astra_output_round11.txt` | 复审完整输出原文（exit 0，47,496 tokens） |
0166| | `evidence/review/r11.test.ts`、`vitest.r11.config.ts` | Astra 探针（迁移 15 + 新探针 12，协调员复跑 21 passed / 6 failed） |
0167| | `evidence/review/repro-r11-coordinator.test.ts` | 协调员复现与对照（D-cand-1=D-07、D-cand-2=D-01、D-cand-3=D-02、D-cand-4=D-03、D-cand-5=D-04、D-cand-6=D-05、D-cand-7=D-06、C1–C12） |
0168| | `evidence/review/vitest.repro-r11.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r11.config.ts`） |
0169| | `evidence/review/repro_r11_coordinator_run.txt`、`r11_astra_run.txt` | 复现运行日志（协调员 7 缺陷失败/12 对照通过；Astra 21/6） |
0170| | `evidence/review/gates_round11.txt`、`e2e_round11.txt` | 基线门禁日志（typecheck/build/verify:fixtures/verify-privacy 全 exit 0、unit 594/594、e2e 重跑 18/18） |
0171| 
0172| 未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 D-01–D-06 经协调员读码 + 独立复现成立，D-07 为协调员独立发现（Astra 边界面未覆盖幸存行恰在 ex-date 的退化情形）；规格原文不在工作树，章节引用沿历轮报告，§8.2 零分子规则未能独立证实（按保守有效性决定记录）；e2e 首跑被 VM 重启中断于 16/18，重跑完整 18/18 并恢复截图/日志噪声为父提交版本；D-02 触发文本为 fix-10 前既有措辞，本轮首次被定日契约捕获。
````

## 05_code_review/REVIEW_REPORT_R12.md
SHA-256: 4227f8710d2a259af7610dc06b63abfbbf7b1ba607cb6164e038173c722ad0e3
Bytes: 24809
Lines: 143

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 12）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `1b09a5f`（分支 `p048-r12`；fix-11 两 commit 已合并：`9d5fb74`、`f50c078`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——单次调用 exit 0 完整产出最终答复（65,197 tokens），无额度失败、无 cybersecurity-risk flag 拦截。Astra 裁定：D-01/D-02/D-03/D-04/D-06/D-07/E-04/F-04 FIXED、D-05/K-03 PARTIALLY_FIXED；新发现 C-01–C-03（P1×1、P2×1、P3×1）。协调员逐条读码核实并以本地行为测试独立复现全部三条，另增 C-04 一条（协调员探针 P3，Astra 未覆盖的 check 文本通道），并把 C-01 作用域扩展到无间隙单锚点变体（探针 P24） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 12（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.2、§6.3、§7.4、§8.2、§11（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如实记录此限制）；round 11 报告 `05_code_review/REVIEW_REPORT_R11.md`、修复报告 `05_code_review/FIX11_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round12.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round12.txt`（exit 0，含最终答复）、`evidence/review/r12.test.ts` + `vitest.r12.config.ts`（Astra 探针 15 项，协调员复跑 12 passed / 3 failed，3 项失败与 C-01–C-03 一一对应） |
0014| | 复现证据 | `evidence/review/repro-r12-coordinator.test.ts`（协调员 26 项：5 项缺陷断言失败——P3=C-04、P23=C-01（间隙变体）、P24=C-01（无间隙变体）、P25=C-02、P26=C-03；21 项裁定验证/对照通过）、`vitest.repro-r12.config.ts`、`repro_r12_coordinator_run.txt`、`r12_astra_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 55 files / 635 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（perf 两项在限内，首跑即过）（日志 `evidence/review/gates_round12.txt`、`e2e_round12.txt`；e2e 截图/日志噪声已恢复为父提交版本） |
0016| 
0017| **核实方法**：Astra 完成 10 条逐条裁定、D-01 口径裁量、同 finding 自洽 7 点抽查、回归 4 点抽查与 15 项新探针。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了独立本地行为测试复现（断言规格正确行为，失败即复现缺陷）：C-01–C-03 均经复现确认，另以探针发现并复现 C-04（零 pre 中位数无锚点时 check 文本无限定呈现 expected post 中位数 0），无 REJECTED。协调员独立核实：repro-r11 协调员迁移逐字节一致（cmp）、Astra 迁移仅一行类型修正（`repro-r11-astra.test.ts:153` 两处 `!`）；FIX11 §4 唯一断言改写（fix10-regressions 零中位数句）强度增强；`git diff 280b90b..1b09a5f --stat` 确认 perf 规格未被 fix-11 触及。
0018| 
0019| **Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。Astra 沙箱内首跑 fixture/unit 遇 oracle 子进程 EPERM（同历轮），授权重跑后 635/635 与 verify:fixtures 全过，协调员本机结果一致。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 10 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（Astra C-01–C-03 + 协调员 C-04，全部复现确认） | 0 | 1（C-01） | 1（C-02） | 2（C-03、C-04） |
0027| | **合计（逐 ID 门禁计数）** | **0** | **1** | **1** | **2** |
0028| 
0029| 10 条裁定汇总：FIXED 8（D-01、D-02、D-03、D-04、D-06、D-07、E-04、F-04）、PARTIALLY_FIXED 2（D-05、K-03）、NOT_FIXED 0。fix-11 的主线在原始触发上全部成立：零中位数表述自洽（算术值与推断可用性分开表述）、合并组合比值逐腿定日、空区间守卫恢复首日已证陈述、expected 中位数披露谓词覆盖 pre-only 呈现、冲突点名统一参与者过滤、记录假设间隙改述、混合间隙双集齐述。残余集中在假设文本的定日/定性精度：单锚点假设仍把窗口中位数比值定日为当日实际移动（C-01，P1）；合并逐腿文本把未经逐腿评分的腿一律称 split-like（C-02，P2）；记录比值的 single-day 标签区间与锚点测量区间不一致（C-03，P3）；零中位数 check 文本无限定呈现派生 expected 值（C-04，P3）。
0030| 
0031| **阻断发布的直接理由**（已复现的证据过强，非推测）：单锚点无记录跳变中，前收盘 106、锚点收盘 25（实际幸存行比值 4.24），假设文本称「X close moved by a split-like ratio of 4 on 2026-03-11」——4 是窗口中位数比值（100/25），当日实际移动比值为 4.24，且同 finding 新增的 SINGLE_DAY_RATIO 证据正呈现 4.24；定日移动陈述被输入与同 finding 证据直接证伪（C-01）。按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R11 P0=0/P1×3 → R12 P0=0/P1×1；P1 残余为假设文本把窗口统计量当作定日观测的最后一层混淆，结论保守性全程未破（错误 CONFIRMED 仍为 0）。修复须另开全新会话（任务卡纪律），优先级见 §7。
0032| 
0033| ## 3. D-01 口径裁量（FIX11 §5①）
0034| 
0035| **裁定：接受 fix-11 口径——算术比值 0 保留呈现但明示「cannot be judged as a split factor」满足证据自洽，不需要 withheld 数值形。Astra 与协调员一致。**
0036| 
0037| **(a) 三者一致。** 记录假设文本呈现「the window-median close ratio is 0」后紧跟「but the pre-split median close is 0 and is not a usable price observation, so the window-median ratio cannot be judged as a split factor」（`evidence.ts:103-111`）；missingEvidence 称零中位数「is not a usable price observation, so the price ratio cannot be judged」（`split-audit.ts:602-607`）；检查侧比值 withheld（`split-audit.ts:505-507`），结论 INDETERMINATE。三处对同一商数的陈述一致：算术可算（0/post=0）、推断不可用，无任何一句再称比值不可计算。协调员探针 P1（记录路径）、P2（零 post 对称）、P18（零比值 + 间隙组合括号）确认。
0038| 
0039| **(b) withheld 不必要。** 保留算术值并明示不可用于因子推断，与 R11 §6.1 第一方案一致，且比 withheld 保留了更多可核查信息（中位数商数本身可由读者复算）；自洽要求的是表述一致而非数值消失。
0040| 
0041| **(c) 残余通道另计 C-04。** 无锚点时浮现的 check 文本（`evidence.ts:115-126`）在零 pre 中位数时呈现「expected post-split median close 0」——该派生值由零中位数算出，却未带记录文本同款的不可推断限定。D-01 的比值矛盾本身已修复，故 D-01 判 FIXED，check 文本通道按新发现 C-04（P3）计。Astra 本轮将 check-only 路径判 PASS（比值呈现为 unavailable），未覆盖 expected 值呈现面；协调员探针 P3 复现后补计。
0042| 
0043| ## 4. 逐条裁定核实（10 条）
0044| 
0045| 协调员核实结论：8 FIXED / 2 PARTIALLY_FIXED / 0 NOT_FIXED，与 Astra 一致。裁定口径沿用 R5–R11：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 C 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。
0046| 
0047| | ID | 裁定 | 协调员核实 |
0048| |---|---|---|
0049| | D-01 | FIXED | 读码记录文本零比值限定句（evidence.ts:103-111）、双侧 cannot-be-judged 句（split-audit.ts:602-607）、检查侧 withheld（:505-507）；协调员 P1/P2/P18 通过（记录/零 post 对称/零比值+间隙组合）。口径裁量见 §3；check 文本 expected 通道另计 C-04 |
0050| | D-02 | FIXED | 读码 legs 构建（split-audit.ts:1291-1297 首腿日沿用 eventDate、逐锚点比值）与多腿文本（evidence.ts:170-181 逐腿定日 + 组合比值作窗口结果）；协调员 P4（两腿）、P5（三腿 2/2/2.5 组合 10）、P6（腿积 4 与窗口比值 5 分歧时 PRICE_RATIO 证据明示 median 基础）、P7（冲突定日变体走未证分支、不呈现腿比值）通过。单锚点通道的窗口比值定日为独立触发（前收盘≠pre 中位数），另计 C-01 |
0051| | D-03 | FIXED | 读码披露标志（split-audit.ts:516-518：pre 已定义且 post 或 expected 已呈现且全未声明）、limitations 汇聚（audit.ts:216-218）；协调员 P11（UNADJUSTED pre-only）、P12（SPLIT_ADJUSTED pre-only）、P13（post-only 不披露）、P14（已声明不披露）通过 |
0052| | D-04 | FIXED | 读码 declaredCurrencyRows 参与者过滤（distribution-audit.ts:180-182）、participatesInCurrencyBasis 仅排除零现金金额（:154-156，零收盘价格行仍为参与端点）；协调员 P15（普通原因排除 GBP 零行）、P16（联合区间全通道排除）通过 |
0053| | D-05 | **PARTIALLY_FIXED** | 主通道成立：gapDroppedPrices 非空时标签改 surviving-row（evidence.ts:93-106），协调员 P17（删行在 ex-date）、P18 通过。残余：记录路径 gap 区间以 exDate 为起点（split-audit.ts:884），删行在 ex-date 之前、锚点测量区间跨越该删行时标签仍为 single-day（C-03 复现）——同一「跨间隙比值不得称 single-day」契约的直接反例 |
0054| | D-06 | FIXED | 读码锚点解释 definite/possible 独立成句（split-audit.ts:1027-1061）、单锚点间隙非空发 SINGLE_DAY_RATIO 证据；协调员 P19（单锚点混合双句 + 双集 rowRefs）、P20（无间隙不发）、P21（多锚点混合 + merge note）通过 |
0055| | D-07 | FIXED | 读码空区间守卫（split-audit.ts:331 `end <= start` 两集皆空）与首日陈述分支（:524-533）；协调员 P8（possible-only 在 ex-date：首日已证 + 删行仍被 DROPPED 证据点名）、P9（definite 删行恰在 ex-date）、P10（非退化间隙保留 cannot-be-proven）通过 |
0056| | E-04 | FIXED | D-04 修复后冲突点名全通道统一参与者口径（主句 universe、普通原因、联合句同经 declaredCurrencyRows 过滤）；协调员 P15/P16 与迁移 C7 全绿，R11 的 PARTIAL 残余消除 |
0057| | F-04 | FIXED | D-03 修复后披露谓词覆盖全部呈现面（双中位数、expected 呈现、INTERVAL_JOINT 逐事件呈现）；协调员 P11–P14 与迁移 C5/C6 全绿，R11 的 PARTIAL 残余消除 |
0058| | K-03 | **PARTIALLY_FIXED** | 门禁行集与公式可证性全域无新缺口（§5 矩阵）；证据陈述可证性仍有直接反例（C-01 定日移动被输入证伪、C-02 逐腿定性超出证明、C-03 标签区间错位、C-04 派生值无限定呈现） |
0059| 
0060| FIX11_REPORT §4 唯一断言改写复核（协调员 git diff 独立核实）：fix10-regressions 零中位数期望句改 cannot-be-judged 形 + 新增「not a usable price observation」断言，仍钉同一子句且强度增强。§5 五项偏离：① D-01 呈现口径——裁量接受（§3），check 通道残余另计 C-04；② Astra 迁移一行类型修正——接受（diff 核实仅 `endpoints[0]!`/`[1]!` 两处非空断言，断言零改动）；③ D-06 单锚点证据新增——接受（P19/P20 确认间隙非空才发、rowRefs 含间隙行）；④ e2e perf 负载噪声——接受（本轮 e2e 首跑 18/18）；⑤ Codex 沙箱 EPERM——本轮 Astra 同现，授权重跑全绿，接受。
0061| 
0062| ## 5. 同 finding 自洽抽查与回归抽查
0063| 
0064| Astra 7 点抽查 + 协调员 26 项复现/对照，覆盖任务书全部抽查面。
0065| 
0066| **正确**：逐腿定日多锚点面成立——两腿/三腿逐腿日期与逐锚点证据一致、组合比值作窗口结果不定日、冲突定日变体走未证分支不呈现腿比值、腿积与窗口中位数比值分歧时 PRICE_RATIO 证据明示 median 基础（P4–P7）；空区间守卫全域成立——possible/definite 删行恰在 ex-date 时首日已证、删行仍由 DROPPED 证据点名、非退化间隙保留 cannot-be-proven（P8–P10）；expected 披露谓词边界完整——UNADJUSTED/SPLIT_ADJUSTED pre-only 均披露、post-only 无派生呈现不披露、已声明不披露（P11–P14）；冲突点名零行排除完整——普通原因、主句、联合句全通道排除零现金行，零收盘价格端点行仍为参与者（P15/P16，Astra joint zero 探针确认）；混合间隙双集齐述单锚点新证据正确——definite/possible/混合/无间隙四形在单/多锚点均成立、rowRefs 含间隙行、无间隙不发（P19–P21）；结论保守性全程只降不升，错误 CONFIRMED 为 0；AA-01..AA-08 精确多重集一致（verify:fixtures 全过）；repro-r11 迁移集 19 项 + Astra 27 项仍绿（协调员本机 635/635，迁移逐字节/一行修正核实）；确定性序列化双跑一致（P22 含混合间隙多锚点，legs 按 cluster 序、definite 按日期序）；性能门禁证明力未退化（fix-11 未触 perf.spec.ts，限额/min-of-3/manifest 行数/植入异常断言原样，e2e 首跑 18/18）。
0067| 
0068| **错误**：C-01（单锚点窗口比值定日为实际移动）、C-02（逐腿 split-like 定性无逐腿评分）、C-03（记录标签区间错位）、C-04（零中位数 expected 值无限定）。错误集中在假设文本对「窗口统计量 / 锚点观测 / 首日区间」三者的混同——fix-11 修好了多锚点定日与首日区间，单锚点定日与记录标签区间仍用旧区间。门禁行集本身无缺口。
0069| 
0070| ## 6. 新发现明细
0071| 
0072| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r12_coordinator_run.txt`（5 缺陷断言失败、21 对照通过）与 `r12_astra_run.txt`（Astra 探针 12 passed / 3 failed）。
0073| 
0074| ### 6.1 C-01 单锚点假设把窗口中位数比值定日为当日实际移动（Astra，协调员复现并扩展作用域）
0075| 
0076| - **严重度**：P1｜**状态**：CONFIRMED
0077| - **位置**：`src/core/evidence.ts:170-181`（单锚点句「moved by a split-like ratio of {priceRatio} on {eventDate}」）、`src/core/split-audit.ts:983-986`（priceRatio 为窗口中位数比值）、`split-audit.ts:1027-1059`（SINGLE_DAY_RATIO 证据呈现锚点实际比值）
0078| - **问题**：单锚点无记录跳变中，前收盘 106 与 pre 中位数 100 不等时，假设文本称「X close moved by a split-like ratio of 4 on 2026-03-11」，而当日实际幸存行移动为 106→25（比值 4.24）；4 是窗口中位数比值（100/25）。间隙变体下同 finding 的 SINGLE_DAY_RATIO 证据正呈现 observed 4.24，与假设句同日数值直接冲突；无间隙变体（协调员 P24）同样把窗口比值定日为当日移动，仅因不发锚点证据而冲突不显形。结论 SUSPECTED 方向保守，故非 P0；定日移动陈述被输入证伪按 D-02 先例计 P1。fix-11 的「单锚点逐字节不变」回归场景中前收盘恰等于 pre 中位数，未覆盖分歧情形。
0079| - **触发**：Worker 路径 closes 100,100,100,106（03-06..09），03-10 坏数值删行（间隙变体）或直接 03-10 起 25（无间隙变体），无行动记录。
0080| - **期望**（§6.2、§7.4、K-03 契约）：定日移动使用锚点实际比值（prev 幸存收盘 → 锚点收盘），窗口中位数比值单独标识为窗口结果（如多锚点文本的 combined window ratio 形）；两值相等时现有句式可保留。
0081| - **复现**：`repro-r12-coordinator.test.ts` P23（间隙变体）、P24（无间隙变体）；Astra `r12.test.ts:103` single date distinguishes median from anchor。
0082| - **修复方向**：splitNoRecordHypothesisText 单锚点句改述为锚点比值定日 + 窗口比值窗口归属（legs 已备单腿数据：legs[0].ratio 即锚点比值）；回归须覆盖前收盘≠pre 中位数、无间隙、两值相等时文本可辨。
0083| 
0084| ### 6.2 C-02 合并逐腿文本把未经逐腿评分的腿一律称 split-like（Astra，协调员复现）
0085| 
0086| - **严重度**：P2｜**状态**：CONFIRMED
0087| - **位置**：`src/core/evidence.ts:171-178`（逐腿「split-like ratio」措辞）、`src/core/split-audit.ts:809-811`（锚点仅要求移动超出 no-jump 容差）、`split-audit.ts:983-1002`（评分只在窗口/组合层）
0088| - **问题**：合并候选中第一腿为普通价格移动（100→110，比值 0.909，距 1 比距任一冻结候选更近）时，文本称「moved by a split-like ratio of 0.9090909090909090909090909091 on 2026-03-10 and by a further split-like ratio of 4.4 on 2026-03-11, a combined window ratio of 4」。锚点检测只证明移动超出 8% no-jump 容差，评分只在窗口与组合层进行；逐腿 split-like 定性超出算法实际证明的范围。数值本身无误、结论保守，故 P2（定性过强）。该措辞为 fix-11 逐腿定日引入（修复前 split-like 只修饰组合比值）。
0089| - **触发**：Worker 路径 pre 100×4，03-10 收盘 110，03-11 起 25，无行动记录。
0090| - **期望**（§6.2、§7.4）：逐腿使用中性措辞（observed close ratio），split-like 定性只用于实际评分的层级（窗口/组合）；或逐腿评分后才予定性。
0091| - **复现**：`repro-r12-coordinator.test.ts` P25；Astra `r12.test.ts:117` unscored leg。
0092| - **修复方向**：legs 文本改中性措辞（「by a close ratio of …」），候选定性保留在 combined window ratio 与 candidate 括注；多腿回归（P4/P5 形）同步改写断言并说明理由。
0093| 
0094| ### 6.3 C-03 记录比值在删行位于 ex-date 之前时仍称 single-day（Astra，协调员复现）
0095| 
0096| - **严重度**：P3｜**状态**：CONFIRMED
0097| - **位置**：`src/core/split-audit.ts:884`（记录路径 gap 区间以 `record.exDate` 为起点）、`src/core/evidence.ts:93`（ratioLabel 由 gapDroppedPrices 决定）
0098| - **问题**：幸存行恰在 ex-date、删行位于 ex-date 之前（03-09 坏数值删行，幸存 03-08 与 03-10）时，锚点比值测量区间为 03-08→03-10、跨越被删观测，但 gap 区间 exDate→current.date 为空（D-07 守卫），假设文本仍称「(single-day ratio 4)」。首日陈述本身正确（03-10 为首个交易日，P26 控制断言通过），错误只在标签区间：single-day 标签应由锚点两端点区间决定，首日判定应保留 ex-date 区间，两区间不可混用。数值无误、结论保守，故 P3（术语精度，D-05 同族）。
0099| - **触发**：Worker 路径记录 4:1 ex-date 03-10，03-09 行坏数值被删，幸存 03-08/03-10。
0100| - **期望**（§7.4、D-05 裁定）：记录比值标签按 previous.date→current.date 区间内的删行判定；首日陈述区间不变。
0101| - **复现**：`repro-r12-coordinator.test.ts` P26；Astra `r12.test.ts:77` pre-ex gap。
0102| - **修复方向**：buildRecordedHypothesis 另以锚点区间（previous.date, current.date）计算标签用 gap 集，与首日 gap 集分离；回归覆盖删行在 ex-date 前/恰在 ex-date/在 ex-date 后三形。
0103| 
0104| ### 6.4 C-04 零 pre 中位数无锚点时 check 文本无限定呈现 expected post 中位数 0（协调员）
0105| 
0106| - **严重度**：P3｜**状态**：CONFIRMED（核心层复现；Worker 路径零收盘行被校验删除、不可达）
0107| - **位置**：`src/core/split-audit.ts:513-515`（expectedPostClose 由 pre 中位数派生）、`src/core/evidence.ts:123-126`（splitCheckHypothesisText 呈现 expected 值）
0108| - **问题**：pre 收盘全零、无跳变锚点时，独立 check finding 文本称「the window-median close ratio is unavailable, expected post-split median close 0」。expected 0 由被同 finding missingEvidence 宣告为「not a usable price observation」的零中位数派生，呈现时未带记录文本同款的 cannot-be-judged 限定。fix-11 的 D-01 标准是「源自零中位数的数值保留呈现必须明示不可用于推断」，check 文本通道未贯彻该标准。结论 INDETERMINATE 正确且 missingEvidence 已披露中位数不可用，故 P3（呈现精度）。
0109| - **触发**：核心层 pre closes [0,0,0]、post [50,50,50]，记录 2:1（UNADJUSTED 与 SPLIT_ADJUSTED 两形同现）。
0110| - **期望**（§7.4、D-01 裁量）：pre 中位数为零时 expected 值或 withheld、或带不可推断限定呈现，与记录文本同口径。
0111| - **复现**：`repro-r12-coordinator.test.ts` P3。
0112| - **修复方向**：checkSplitWindow 在 preMedianClose 为零时不生成 expectedPostClose（披露标志的 expected 分支随之自然收窄，零中位数披露由 missingEvidence 承载）；或 check 文本在零中位数时给 expected 加限定。
0113| 
0114| ## 7. 已查无发现项（避免误报）
0115| 
0116| 以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §3/§4 与协调员对照组）：
0117| 
0118| - **fix-11 原始触发面**：D-01 记录/零 post/零比值+间隙三形、D-02 两腿/三腿/冲突定日三形、D-03 双 basis pre-only、D-04 普通/联合双通道、D-05 ex-date 删行形、D-06 单/多锚点混合形、D-07 possible/definite 在 ex-date 双形——原始触发全部消除（残余为新通道 C-01–C-04）。
0119| - **自洽抽查其余面**：逐腿定日与逐锚点证据一致（腿积与窗口比值分歧时 median 基础明示）；空区间守卫与首日陈述双向正确；披露谓词边界完整（含币种未证时不呈现数值）；冲突点名参与者口径全通道一致（零收盘端点仍参与）；混合间隙四形双集齐述；同 finding 互斥扫描除 C-01/C-03/C-04 外无新互斥。
0120| - **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r11 迁移 19 项逐字节 + Astra 27 项全绿、断言改写一处属实；确定性序列化双跑一致；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 首跑 18/18）。
0121| - **非缺陷观察（不计 C 项）**：perf 植入异常断言只要求拆股 finding 可见、不核对植入事件身份/状态——既有限制未退化（Astra 记录，属门禁加强候选非缺陷）；规格原文不在工作树，§8.2 零分子规则沿 R11 裁定按保守有效性决定记录。
0122| 
0123| ## 8. 修复优先级建议（供修复会话，T013 复审不改源码）
0124| 
0125| 1. **定日移动与窗口统计量分离（C-01，P1）**：单锚点假设句定日移动改用锚点比值、窗口比值作窗口归属；回归覆盖前收盘≠pre 中位数（间隙/无间隙双形）与两值相等形。注意 fix-11「单锚点逐字节不变」钉死断言须按新契约改写并说明（原场景两值相等，改写后文本应可辨地保持等价信息）。
0126| 2. **逐腿定性与标签区间（C-02 P2、C-03 P3）**：legs 文本改中性措辞（或逐腿评分）；记录标签 gap 区间改锚点端点区间、与首日区间分离。
0127| 3. **零中位数派生值（C-04，P3）**：pre 中位数为零时 withheld expected 或加限定，与记录文本同口径。
0128| 
0129| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify-privacy）并以本报告复现测试（`repro-r12-coordinator.test.ts` 与 Astra `r12.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 13，P0/P1=0 方可进 T014。
0130| 
0131| ## 9. 证据索引
0132| 
0133| | 文件 | 内容 |
0134| |---|---|
0135| | `evidence/review/astra_prompt_round12.md` | 复审提示词（入库） |
0136| | `evidence/review/astra_output_round12.txt` | 复审完整输出原文（exit 0，65,197 tokens） |
0137| | `evidence/review/r12.test.ts`、`vitest.r12.config.ts` | Astra 探针（15 项，协调员复跑 12 passed / 3 failed） |
0138| | `evidence/review/repro-r12-coordinator.test.ts` | 协调员复现与对照（P3=C-04、P23/P24=C-01、P25=C-02、P26=C-03，其余 21 项裁定验证/对照） |
0139| | `evidence/review/vitest.repro-r12.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r12.config.ts`） |
0140| | `evidence/review/repro_r12_coordinator_run.txt`、`r12_astra_run.txt` | 复现运行日志（协调员 5 缺陷失败/21 对照通过；Astra 12/3） |
0141| | `evidence/review/gates_round12.txt`、`e2e_round12.txt` | 基线门禁日志（typecheck/build/verify:fixtures/verify-privacy 全 exit 0、unit 635/635、e2e 首跑 18/18） |
0142| 
0143| 未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 C-01–C-03 经协调员读码 + 独立复现成立，C-04 为协调员独立发现（Astra 边界面未覆盖 check 文本 expected 呈现），C-01 作用域经协调员 P24 扩展至无间隙单锚点；规格原文不在工作树，章节引用沿历轮报告；C-01 的单锚点句式为 fix-11 前既有措辞，本轮因 fix-11 新增锚点证据与逐腿定日契约而被捕获。
````

## 05_code_review/REVIEW_REPORT_R13.md
SHA-256: 48e927af19bce4b0d88d13da88f8b623c329afa3bff1050ecf76be93483b3ce7
Bytes: 20618
Lines: 130

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 13）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `1e52bcb`（分支 `p048-r13`；fix-12 两 commit 已合并：`7f0e6a9`、`5cfda18`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——单次调用 exit 0 完整产出最终答复（51,692 tokens），无额度失败、无 cybersecurity-risk flag 拦截。Astra 裁定：C-01/C-03/C-04/D-05 FIXED、C-02/K-03 PARTIALLY_FIXED；新发现 B-01–B-03（P2×1、P3×2）；总评 GO。协调员逐条读码核实并以独立探针复现全部三条新发现，与 Astra 裁定完全一致 |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 13（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.2、§7.4（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如实记录此限制）；round 12 报告 `05_code_review/REVIEW_REPORT_R12.md`、修复报告 `05_code_review/FIX12_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round13.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round13.txt`（exit 0，含最终答复）、`evidence/review/r13.test.ts` + `vitest.r13.config.ts`（Astra 探针 33 项，协调员复跑 20 passed / 13 failed，13 项失败与 B-01×10、B-02×2、B-03×1 一一对应） |
0014| | 复现证据 | `evidence/review/repro-r13-coordinator.test.ts`（协调员 15 项：7 项缺陷断言失败——Q1–Q4=B-01、Q7/Q8=B-02、Q15=B-03；8 项对照通过——Q5/Q6/Q9–Q14）、`vitest.repro-r13.config.ts`、`repro_r13_coordinator_run.txt`、`r13_astra_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 58 files / 684 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（perf 两项在限内，首跑即过）（日志 `evidence/review/gates_round13.txt`、`e2e_round13.txt`；e2e 截图/日志噪声已恢复为父提交版本） |
0016| 
0017| **核实方法**：Astra 完成 6 条逐条裁定、逐腿判据裁量、三类量区分 6 点抽查、回归 4 点抽查与 33 项新探针。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了独立本地行为测试复现（断言规格正确行为，失败即复现缺陷）：B-01–B-03 均经复现确认，无 REJECTED。协调员独立核实：repro-r12 双迁移逐字节一致（cmp 两文件均 identical）；FIX12 §4 两处断言改写（fix10-regressions、repro-r10-coordinator 的 expectedPostClose 期望）经 git diff 核实仍钉同一契约点；`git diff fe698e0..1e52bcb --stat` 确认 perf 规格未被 fix-12 触及。
0018| 
0019| **Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。Astra 沙箱内首跑 fixture/unit 遇 oracle 子进程 EPERM（同历轮），授权重跑后 684/684 与 verify:fixtures 全过，协调员本机结果一致。
0020| 
0021| ## 2. 总评：可进入发布冻结（GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 6 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（Astra B-01–B-03，协调员全部复现确认） | 0 | 0 | 1（B-01） | 2（B-02、B-03） |
0027| | **合计（逐 ID 门禁计数）** | **0** | **0** | **1** | **2** |
0028| 
0029| 6 条裁定汇总：FIXED 4（C-01、C-03、C-04、D-05）、PARTIALLY_FIXED 2（C-02、K-03）、NOT_FIXED 0。fix-12 的主线在原始触发上全部成立：单锚点定日移动改用锚点观测、窗口比值作窗口归属并标窗口范围；记录标签按测量区间判定、端点约定双侧正确；零中位数 expected withheld + 明示、披露口径自洽。残余集中在逐腿定性的判据强度：legIsSplitLike 只证明腿比值离候选比离无跳变更近，未叠加产品其余各处统一的 8% 容差，带宽内的腿（1.42/1.5/2.17/2.5/7.07/0.65 等）仍被定性为 split-like（B-01，P2）；记录/check 两路径的窗口比值未带窗口范围（B-02，P3）；合并证据的通用分组句对中性腿仍称 split-like jumps（B-03，P3）。
0030| 
0031| **GO 理由**：按 T013 验收标准（P0/P1 为 0 方可进 T014），当前候选 P0=0、P1=0，结论保守性全程未破（错误 CONFIRMED 仍为 0），三条残余均为定性/呈现精度类、数值与结论均正确。收敛轨迹：R11 P1×3 → R12 P1×1 → R13 P1=0。B-01 为最高优先级残余，建议以 fix-13 小修在 T014 冻结前后清理（见 §7），不阻断冻结。
0032| 
0033| ## 3. 逐腿判据裁量（FIX12 §5②）
0034| 
0035| **裁定：legIsSplitLike 判据不足以支撑分类定性「split-like」——定性须叠加配置容差（priceTolerancePct 8%）或对容差外腿改中性措辞。Astra 与协调员一致。**
0036| 
0037| **(a) 判据证明范围。** `legIsSplitLike`（`split-audit.ts:714-716`）只证明腿比值在 log 空间离最近冻结候选比离 1.0 更近。最近正候选为 2，故比值刚过 √2≈1.4142 即通过——1.42 腿距候选 2 相对残差 29% 仍判 split-like。该判据证明的是「候选比无跳变更能解释」，不是「候选是足够接近的匹配」。
0038| 
0039| **(b) 与产品其余判据不一致。** 产品其余各处 split-like 匹配一律走相对容差：记录侧支持（`split-audit.ts:194-208`）、替代因子匹配（`:237-238`）、窗口候选门禁（`:1013`）均用 `withinRelativeTolerance`（默认 8%，`types.ts:104`）。组合跳变门禁（`:1025-1026`）的 log 距离比较只是叠加在容差门禁窗口比值之下的否决项，从不单独产生定性标签。逐腿标签是唯一只靠 log 距离比较定性的位置：同一比值 2.5 作窗口比值时通不过门禁（不产生 finding），作腿时却称 split-like——同 finding 内术语标准不一致。
0040| 
0041| **(c) 探针证据。** Astra 边界探针（合并 + 单锚点双形）：1.42/1.5/2.5/7.07/0.65 五档均被标 split-like（相对残差 29%/25%/16.7%/41.4%/30%），1.84/2.16（8% 边界）与 2 正确标 split-like，1.2/0.909 正确中性。协调员独立复现：Q1 合并腿 1.5、Q2 单锚点腿 2.17（8.5%）、Q3 三腿 2.5、Q4 反向腿 0.6667（33%）四形均失败复现；Q5 腿 1.9（容差内）与 Q6 腿 1.41（阈值下）对照通过。全部探针 finding 结论均为 SUSPECTED_ANOMALY，数值无误，故 P2（定性过强，C-02 同类）。
0042| 
0043| **(d) 候选归属无误。** 组合门禁对窗口候选比较、逐腿对自身最近候选比较，但文本括注的 candidate 明确挂在组合窗口比值之后（`evidence.ts:188-190`），不显式断言任一腿独立匹配该候选；括注位置保留，问题只在逐腿定性本身（B-01）。
0044| 
0045| **(e) 修复方向。** 逐腿定性改 `withinRelativeTolerance(ratio, nearestCandidate.ratio, priceTolerancePct)`（log 距离比较可保留为附加条件）；容差外腿改中性「close ratio」。注意 P5 钉死断言「further split-like ratio of 2.5」（`repro-r12-coordinator.test.ts:180`）须按新契约改写并说明（2.5 相对残差 16.7%，改判中性）。
0046| 
0047| ## 4. 逐条裁定核实（6 条）
0048| 
0049| 协调员核实结论：4 FIXED / 2 PARTIALLY_FIXED / 0 NOT_FIXED，与 Astra 一致。裁定口径沿用 R5–R12：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 B 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。
0050| 
0051| | ID | 裁定 | 协调员核实 |
0052| |---|---|---|
0053| | C-01 | FIXED | 读码单腿定日改锚点比值 + 窗口比值窗口归属（evidence.ts:172-190）、窗口起止字段双 builder 填充（split-audit.ts:913-914、1315-1316）；协调员 Q14（间隙变体 4.24 定日）通过，迁移 P23/P24 与 fix12 两项回归（等值形/无间隙分歧形）全绿。窗口括注范围经 Q9 核实等于实际中位数行集（pre 首行至 post 末行，窗口大小 5） |
0054| | C-02 | **PARTIALLY_FIXED** | 原始触发（0.909 腿无评分定性）已修复：P25 与 fix12 两项逐腿回归全绿，1.2/0.909 判中性（Q6 对照）。残余：判据未叠加容差，带宽腿仍被分类定性（B-01 四形复现）——同一「定性不得超出证明范围」契约的直接反例 |
0055| | C-03 | FIXED | 读码测量区间集（split-audit.ts:902-903，`gapDroppedPriceRows(previous.date, current.date, false)`）与标签切换（evidence.ts:93）；P26 与 fix12 两项回归全绿；协调员 Q10（删行恰在 current 日 → single-day）通过，Astra 五形端点矩阵（previous 日/ ex-date 前/恰 ex-date/current 日/不可靠日期）全过，首日陈述区间保持分离 |
0056| | C-04 | FIXED | 读码 expected withheld（split-audit.ts:513-517）与明示句（evidence.ts:123-124）；P3 与 fix12 两项回归全绿；协调员 Q11（零 pre 有 post 时披露仍成立）、Q12（零 post 对称形 expected 呈现 + missingEvidence）通过；pre-only 零 pre 无派生呈现不披露，与 D-01 口径一致 |
0057| | D-05 | FIXED | C-03 修复后测量区间标签覆盖删行在 ex-date 前/恰在 ex-date/在 ex-date 后/不可靠日期四形（P17、P26、fix12 unknown 行回归、Astra 端点矩阵），R12 的 PARTIAL 残余消除 |
0058| | K-03 | **PARTIALLY_FIXED** | 门禁行集与公式可证性全域无新缺口；证据陈述可证性残余三条（B-01 逐腿定性、B-02 窗口范围缺失、B-03 通用分组句），均为 P2/P3 呈现类，无数值或结论错误 |
0059| 
0060| FIX12_REPORT §4 两处断言改写复核（协调员 git diff 独立核实）：fix10-regressions 零 pre 时 expectedPostClose 期望改 `toBeUndefined()`（零 post 侧 `'50'` 不变）；repro-r10-coordinator `toBeDefined()` 改 `toBeUndefined()`，其 X-02 披露断言不变且仍通过。两处均仍钉同一契约点（withheld 新契约），强度不变。§5 五项偏离：① 窗口括注位置——接受（Q9 核实括注日期等于实际行集）；② 逐腿判据——裁量不接受为充分判据，计 B-01（§3）；③ C-04 withheld+明示双措——接受（Q11/Q12 与 P3 全绿，口径自洽）；④ C-03 端点约定——接受（Q10 与 Astra 端点矩阵双侧正确，previous/current 端点日删行不跨测量区间，时序上成立）；⑤ Codex 沙箱 EPERM——本轮 Astra 同现，授权重跑全绿，接受。
0061| 
0062| ## 5. 三类量区分抽查与回归抽查
0063| 
0064| Astra 6 点抽查 + 协调员 15 项探针，覆盖任务书全部抽查面。
0065| 
0066| **正确**：窗口统计量/锚点观测区分在单锚点、合并、记录三路径成立——定日移动只由锚点观测陈述、窗口比值只作窗口归属、等值形两量角色仍可辨、间隙/无间隙双形正确（Q14、P23/P24、fix12 回归）；窗口括注日期等于实际中位数行集（Q9：窗口大小 5，pre 03-05..03-09、post 03-10..03-14 与 PRICE_RATIO 证据 rowRefs 10 行一致），邻居 ex-date 过滤后括注随过滤行集（Astra neighbors 探针）；single-day 标签按测量区间判定、端点约定双侧正确、首日区间分离（Q10、P26、Astra 五形矩阵，含删行恰在 previous 日保持 single-day 的时序成立性）；零中位数 withheld+明示与 D-01 口径一致——记录文本算术 0 保留加限定、check 文本 withheld 加明示、pre-only 零 pre 不披露、有 post 时披露成立、零 post 对称形正确、零量中位数按 §6.2 公式处理一致（Q11/Q12、P3、fix12 回归）；结论保守性全程只降不升，错误 CONFIRMED 为 0；AA-01..AA-08 精确多重集一致（verify:fixtures 全过）；repro-r12 迁移集 26 项 + Astra 15 项仍绿（协调员本机 684/684，迁移双 cmp 逐字节一致）；确定性序列化双跑一致（Q13 固定 createdAt 后字节相同，含合并腿与括注）；性能门禁证明力未退化（fix-12 未触 perf.spec.ts，限额/min-of-3/manifest 行数/植入异常断言原样，e2e 首跑 18/18）。
0067| 
0068| **错误**：B-01（逐腿定性判据弱于产品容差定义）、B-02（记录/check 路径窗口比值无窗口范围）、B-03（合并证据通用句对中性腿称 split-like jumps）。三条均为定性/呈现精度，数值与结论无误；门禁行集与公式层无缺口。
0069| 
0070| ## 6. 新发现明细
0071| 
0072| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r13_coordinator_run.txt`（7 缺陷失败/8 对照通过）与 `r13_astra_run.txt`（Astra 探针 20 passed / 13 failed）。
0073| 
0074| ### 6.1 B-01 容差外腿被分类定性为 split-like（Astra，协调员复现）
0075| 
0076| - **严重度**：P2｜**状态**：CONFIRMED
0077| - **位置**：`src/core/split-audit.ts:714-716`（legIsSplitLike 仅 log 距离比较）、`split-audit.ts:1321-1324`（逐腿 splitLike 赋值）、`src/core/evidence.ts:175-182`（逐腿定性措辞）
0078| - **问题**：腿比值离最近候选比离 1.0 更近即标 split-like，未叠加 8% 相对容差。合并腿 1.5（距候选 2 残差 25%）文本称「split-like ratio of 1.5 on 2026-03-10」；单锚点腿 2.17（8.5%）、三腿形 2.5（16.7%）、反向腿 0.6667（距 1/2 残差 33%）同然。同一比值作窗口比值时通不过容差门禁，作腿时却称 split-like，定性超出判据证明范围（判据只证明候选优于无跳变）。数值无误、结论 SUSPECTED 保守，故 P2（C-02 同类残余）。
0079| - **触发**：Worker 路径合并形 pre 150×4、03-10 收盘 100、03-11 起 37.5（腿 1.5/2.6667，窗口比值 4）；单锚点形 pre 100,100,100,108.5、03-10 起 50（锚点 2.17，窗口比值 2）。
0080| - **期望**（§6.2、§7.4）：逐腿定性叠加配置容差（相对残差 ≤ priceTolerancePct），容差外腿改中性「close ratio」；log 距离比较可保留为附加条件。
0081| - **复现**：`repro-r13-coordinator.test.ts` Q1–Q4；Astra `r13.test.ts:76-89`（1.42/1.5/2.5/7.07/0.65 合并+单锚点十形）。
0082| - **修复方向**：legIsSplitLike 改容差判据（或容差 + log 距离双条件）；P5 钉死断言「split-like ratio of 2.5」按新契约改写并说明；回归覆盖带宽五档与 8% 边界（1.84/2.16）。
0083| 
0084| ### 6.2 B-02 记录与 check 路径窗口比值未带窗口范围（Astra，协调员复现）
0085| 
0086| - **严重度**：P3｜**状态**：CONFIRMED
0087| - **位置**：`src/core/evidence.ts:101-128`（splitRecordHypothesisText、splitCheckHypothesisText 呈现窗口比值无范围）、`src/core/split-audit.ts:913-914`（记录 builder 已计算 windowStart/End 但文本未用）
0088| - **问题**：记录路径文本称「the window-median close ratio is 4 (single-day ratio 4)」、check 路径称「the window-median close ratio is 1, expected post-split median close 25」，均未标窗口起止日期；无记录路径已带「(window … to …)」括注。窗口行集可由证据 rowRefs 还原（两形均保留全部行引用），不产生错误定日陈述，故 P3（呈现完整性，三类量区分在记录/check 路径未贯彻窗口范围信息）。
0089| - **触发**：Worker 路径记录 4:1 ex-date 03-10、pre/post 各 4–5 行；check 形为同记录无锚点跳变的平坦序列。
0090| - **期望**（§6.2、§7.4、fix-12 三类量裁定）：三路径窗口比值呈现均带实际中位数行集的窗口范围（记录 builder 已备字段；check 侧需在 SplitEventCheck 或文本生成点补窗口起止日期）。
0091| - **复现**：`repro-r13-coordinator.test.ts` Q7/Q8；Astra `r13.test.ts:115-120`。
0092| - **修复方向**：记录文本括注并入窗口范围；check 文本同款（checkSplitWindow 以 pre[0]/post[last] 填充窗口起止，pre/post 为空时不呈现范围）。
0093| 
0094| ### 6.3 B-03 合并证据通用分组句对中性腿仍称 split-like jumps（Astra，协调员复现）
0095| 
0096| - **严重度**：P3｜**状态**：CONFIRMED
0097| - **位置**：`src/core/split-audit.ts:1062`（mergeNote 通用句）、`split-audit.ts:1076-1077`（合并时无条件附加）
0098| - **问题**：合并 finding 中中性腿（1.2，假设文本正确称 close ratio）的 SINGLE_DAY_RATIO 证据说明称「Single-day close ratio into 2026-03-10; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)」。通用分组句把本组跳变统称 split-like，与同 finding 假设文本对该腿的中性定性相左，易读作该腿已获 split-like 资格。该句描述分组策略、不显式断言候选匹配，数值无误，故 P3（措辞精度）。
0099| - **触发**：Worker 路径 pre 120×4、03-10 收盘 100（腿 1.2）、03-11 起 30（窗口比值 4）。
0100| - **期望**（§6.2、§7.4）：合并含未获 split-like 资格的腿时分组句改中性措辞（如「adjacent close-ratio jumps …」），或逐腿按其 splitLike 资格选用措辞。
0101| - **复现**：`repro-r13-coordinator.test.ts` Q15；Astra `r13.test.ts:121-126`。
0102| - **修复方向**：mergeNote 按 cluster 内腿资格分流——全腿 splitLike 时保留现句，否则中性分组句。
0103| 
0104| ## 7. 已查无发现项（避免误报）
0105| 
0106| 以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §3/§4 与协调员对照组）：
0107| 
0108| - **fix-12 原始触发面**：C-01 间隙/无间隙/等值三形、C-02 原始 0.909 触发、C-03 删行 ex-date 前/恰在/后三形、C-04 UNADJUSTED/SPLIT_ADJUSTED/pre-only 三形——原始触发全部消除（C-02 残余为判据带宽 B-01）。
0109| - **三类量抽查其余面**：窗口括注日期与实际行集一致（含邻居 ex-date 过滤形）；测量区间端点双侧正确（previous/current 端点日删行不跨区间、不可靠日期行保守判 surviving-row、previous==current 时记录锚点不可绑定）；零中位数全呈现点口径一致（含零量中位数按公式处理、币种未证时不呈现数值）；同 finding 互斥扫描除 B-01/B-03 外无新互斥（定日移动与锚点证据数值一致）。
0110| - **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r12 双迁移逐字节 + 41 项全绿、断言改写两处属实；确定性序列化双跑一致；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 首跑 18/18）。
0111| - **非缺陷观察（不计 B 项）**：perf 植入异常断言只要求拆股 finding 可见、不核对植入事件身份/状态——既有限制未退化（Astra 记录，属门禁加强候选非缺陷）；规格原文不在工作树，§6.2/§7.4 引用沿历轮报告；逐腿判据的容差叠加属实现一致性裁量（规格未单独规定逐腿标注算法），已按产品内统一定义裁定。
0112| 
0113| ## 8. 后续建议（T013 复审不改源码）
0114| 
0115| 1. **发布冻结**：P0/P1=0，满足 T014 进入条件，本轮总评 GO。
0116| 2. **fix-13 小修（建议冻结前或冻结期并行清理，不阻断）**：B-01 逐腿容差判据（改写 P5 钉死断言并说明）；B-02 记录/check 窗口范围括注；B-03 分组句中性化。修复后以本报告复现测试（`repro-r13-coordinator.test.ts` 与 Astra `r13.test.ts`）为回归集转绿迁入 `tests/unit/`，重跑全量门禁；因仅 P2/P3，可走定向复核而非整轮复审。
0117| 
0118| ## 9. 证据索引
0119| 
0120| | 文件 | 内容 |
0121| |---|---|
0122| | `evidence/review/astra_prompt_round13.md` | 复审提示词（入库） |
0123| | `evidence/review/astra_output_round13.txt` | 复审完整输出原文（exit 0，51,692 tokens） |
0124| | `evidence/review/r13.test.ts`、`vitest.r13.config.ts` | Astra 探针（33 项，协调员复跑 20 passed / 13 failed） |
0125| | `evidence/review/repro-r13-coordinator.test.ts` | 协调员复现与对照（Q1–Q4=B-01、Q7/Q8=B-02、Q15=B-03，其余 8 项对照） |
0126| | `evidence/review/vitest.repro-r13.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r13.config.ts`） |
0127| | `evidence/review/repro_r13_coordinator_run.txt`、`r13_astra_run.txt` | 复现运行日志（协调员 7 缺陷失败/8 对照通过；Astra 20/13） |
0128| | `evidence/review/gates_round13.txt`、`e2e_round13.txt` | 基线门禁日志（typecheck/build/verify:fixtures/verify-privacy 全 exit 0、unit 684/684、e2e 首跑 18/18） |
0129| 
0130| 未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 B-01–B-03 经协调员读码 + 独立复现成立；Astra 未复跑浏览器 perf 套件（仅查断言与 diff），协调员本机 e2e 首跑 18/18 已补；规格原文不在工作树，章节引用沿历轮报告；逐腿容差判据为实现一致性裁量（§3e），规格未单独规定逐腿标注算法。
````

## 05_code_review/REVIEW_REPORT_R14.md
SHA-256: 9a6a3b58ca85a7745e816a52922bae2008bebb4f58f5a5ff452122961e3105d6
Bytes: 14934
Lines: 97

````text
0001| # P048 ActionAudit — T013 B 条定向复核报告（Round 14）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `e5ea9e5`（分支 `p048-r14`；fix-13 commit `7b869cb` 已合并，base `757e345`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——单次调用 exit 0 完整产出最终答复（30,972 tokens），**无额度失败、无 cybersecurity-risk flag 拦截**。Astra 裁定：B-01/B-02/B-03/C-02/K-03 全部 FIXED；新发现 A-01（P3×1）；总评 GO。协调员逐条读码核实并以独立探针复核全部五条裁定与 A-01，与 Astra 裁定完全一致 |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 短复核协调员 round 14（驱动复核、逐条读码核实、新发现复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.2、§7.4（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如实记录此限制）；round 13 报告 `05_code_review/REVIEW_REPORT_R13.md`、修复报告 `05_code_review/FIX13_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末节 |
0012| | 复核提示词 | `evidence/review/astra_prompt_round14.md` |
0013| | 复核原始输出 | `evidence/review/astra_output_round14.txt`（exit 0，含最终答复与 Astra 自跑测试记录） |
0014| | 复现证据 | `evidence/review/repro-r14-coordinator.test.ts`（协调员 12 项：R1–R10 判据/窗口/分流/确定性探针全过，R11=A-01 缺陷断言失败即复现，R12 对照通过）、`vitest.repro-r14.config.ts`、`repro_r14_coordinator_run.txt`（11 passed / 1 failed） |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 61 files / 737 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（首跑全过，perf 两项在限内）（日志 `evidence/review/gates_round14.txt`、`e2e_round14.txt`；e2e 截图/日志噪声已恢复为父提交版本） |
0016| 
0017| **核实方法**：Astra 完成 5 条逐条裁定、判据边界矩阵（8 形实测）、三路径窗口核查、混合 cluster 核查、证据互斥与保守性扫描、回归抽查。协调员逐条阅读了裁定与新发现引用的源码行（`git diff 757e345..7b869cb -- src/` 全量 + 判据/窗口/分流实现段）；对每条裁定编写独立本地行为测试复核（R1–R10）；对 A-01 编写复现测试（R11 失败复现、R12 对照通过）。协调员独立核实：`withinRelativeTolerance` 以候选比值为分母、`.lte` 边界包含（`decimal.ts:38-42`）；记录 hypothesis 在 pre/post 任一侧中位数缺失时整体不构建（`split-audit.ts:893` 提前返回），故记录文本窗口字段恒有值；mergeNote 仅在 `isMerged` 时拼接（`split-audit.ts:1090-1092`）；锚点门禁为「单日比值偏离 1 超过配置容差」（`split-audit.ts:838`，findAnchors）。
0018| 
0019| **Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。Astra 沙箱内首跑 fixture/unit 遇 oracle 子进程 EPERM（同历轮），授权重跑后 737/737 与 verify:fixtures 全过，协调员本机结果一致。
0020| 
0021| ## 2. 总评：可进入发布冻结（GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 5 条裁定残余 | — | — | — | — |
0026| | 本轮新发现（Astra A-01，协调员复现确认） | 0 | 0 | 0 | 1（A-01） |
0027| | **合计（逐 ID 门禁计数）** | **0** | **0** | **0** | **1** |
0028| 
0029| 5 条裁定汇总：FIXED 5（B-01、B-02、B-03、C-02、K-03）、PARTIALLY_FIXED 0、NOT_FIXED 0。fix-13 三条修复全部成立：逐腿定性叠加配置容差后，容差外腿（1.42/1.5/2.17/2.5/7.07/0.65/0.6667 等）一律中性，8% 边界（1.84/2.16）包含、刚出边界（1.83/2.17、1.839999/2.160001）中性，判据双向跟随配置（4% 下 1.9 中性、20%/31% 下宽容差腿恢复 split-like），log 距离附加条件在宽容差下独立生效且在默认 8% 下不可能误杀（候选集最小为 2，容差合格区间 [1.84, 2.16] 整体位于 √2 几何边界之上）；三路径窗口范围括注均等于实际中位数行集，任一侧为空时不呈现范围也不呈现误导性比值；合并句 cluster 分流后中性腿不再被统称 split-like，逐腿定性在假设文本中逐腿保留，混合 cluster 的信息损失为零（分组句只作全 cluster 共同成立的陈述，逐腿标签在假设文本完整呈现）。
0030| 
0031| **GO 理由**：P0/P1/P2 全为 0，结论保守性全程未破（错误 CONFIRMED 仍为 0），唯一残余 A-01 为措辞精度类（「adjacent」可被读作连续交易观测，日期与数值均正确），且该措辞先于 fix-13 存在、非本轮修复引入。收敛轨迹：R11 P1×3 → R12 P1×1 → R13 P1=0/P2×1 → R14 P2=0。A-01 不阻断冻结，可在冻结期以一句话改述清理（见 §5）。
0032| 
0033| ## 3. 逐条裁定核实（5 条）
0034| 
0035| 协调员核实结论：5 FIXED / 0 PARTIALLY_FIXED / 0 NOT_FIXED，与 Astra 一致。
0036| 
0037| | ID | 裁定 | 代码证据（协调员读码） | 回归测试位置 |
0038| |---|---|---|---|
0039| | B-01 | FIXED | `legIsSplitLike`（`split-audit.ts:720-725`）= `withinRelativeTolerance(ratio, candidate.factor.ratio, tolerancePct) && logResidual < logResidual(ratio, 1)`；两调用点传 `config.priceTolerancePct`（记录 builder `:931`、合并 builder `:1063-1067`）；容差函数以候选为分母、`.lte` 含边界（`decimal.ts:38-42`）。协调员 R1（1.83 中性）、R2（2.16 split-like / 2.17 中性）、R3（4% 容差下 1.9 中性）、R4（31% 容差下 1.4 被 log 条件否决中性、2.857 split-like）全过；Astra 8 形矩阵（1.839999/1.84/2.16/2.160001、1.9@4%/5%、1.4/1.42@31%）一致 | `repro-r13-coordinator.test.ts` Q1–Q6、`repro-r13-astra.test.ts:76-88`、`fix13-regressions.test.ts:67`（20% 容差 2.5 腿恢复） |
0040| | B-02 | FIXED | 三路径均呈现窗口范围：记录文本 `evidence.ts:107`、check 文本 `:129-132`（双字段齐备才呈现）、无记录文本 `:193`；窗口端点均取实际中位数行集（记录 `split-audit.ts:922-923`、check `:623-626` 以 pre[0]/post[last] 且双侧非空才填充、合并 `:1331-1332`）。记录 hypothesis 在任一侧中位数缺失时不构建（`:893`），记录文本窗口字段恒有值、无 `undefined` 呈现面。协调员 R5（6 行 pre、窗口 5 时括注 03-03..03-16 等于实际行集且 rowRefs 一致）、R6（零 post 中位数：比值 unavailable + 真实窗口日期）、R7（无 post 行：无括注、无 undefined）全过 | `repro-r13-coordinator.test.ts` Q7–Q9、`fix13-regressions.test.ts:91,106` |
0041| | B-03 | FIXED | mergeNote 按 `legs.every(splitLike)` 分流（`split-audit.ts:1069-1071`），legs 与假设 legs 同源单次计算（`:1063-1067`、`:1334` 复用）；mergeNote 仅 `isMerged` 时拼接（`:1090-1092`）。逐腿定性在假设文本逐腿呈现（`evidence.ts:177-191`）。协调员 R8（混合形：假设文本「split-like ratio of 2」+「further close ratio of 1.5」、两腿证据均中性句）通过。过度降级评估：分组句描述分组策略本身，混合时改中性是唯一对全 cluster 共同成立的陈述，逐腿资格在假设文本完整保留，信息不减——不构成过度降级 | `repro-r13-coordinator.test.ts` Q15、`repro-r13-astra.test.ts:121`、`fix13-regressions.test.ts:125,145` |
0042| | C-02 | FIXED | R13 的 PARTIAL 残余即 B-01 判据带宽；B-01 修复后「定性不得超出证明范围」契约无直接反例：容差外腿一律「close ratio」，原始触发 0.909 与带宽五档（1.42/1.5/2.5/7.07/0.65）双形均中性（迁移集 48 项全绿） | `fix12-regressions.test.ts:121-145`、Q1–Q6、Astra 边界矩阵 |
0043| | K-03 | FIXED | R13 的 PARTIAL 残余三条（B-01/B-02/B-03）全部关闭；证据陈述可证性全域无新缺口：同 finding 互斥扫描（假设文本/证据说明/missingEvidence/披露口径）除 A-01 措辞外无新矛盾，门禁行集与公式层未被 fix-13 触及（diff 仅判据、窗口元数据与分组句） | Q1–Q15、Astra 33 项、fix13 回归 5 项 |
0044| 
0045| FIX13_REPORT §4 四处断言改写复核（协调员 git diff 独立核实）：P5 与 fix11 同形（2.5 腿改 close ratio + 否定断言）、fix12 C-02 两项（3.333/4.4 腿改中性 + 否定断言）均按新契约改钉并注明残差理由，强度不降反升；§5 三项偏离（容差字段名 priceTolerancePct、B-03 cluster 级分流、e2e 噪声隔离）与实现一致，接受。
0046| 
0047| ## 4. 判据与回归抽查
0048| 
0049| **判据边界**：8% 边界双侧包含（1.84/2.16 split-like）、刚出边界中性（1.83/2.17、Astra 的 1.839999/2.160001）；配置跟随双向成立（4%→1.9 中性、5%→1.9 split-like、20%→2.5 split-like、31%→1.42 split-like）；log 附加条件在宽容差下独立否决（1.4@31%：容差通过但离无跳变更近 → 中性），在默认 8% 下合格区间整体位于 √2 之上、不可能误杀，倒数方向对称。候选归属无误：容差内比值的 log 最近候选必为其容差候选（候选相邻倍率 ≥1.25，log 距离 0.077 < 0.146，无错配面）。
0050| 
0051| **窗口括注**：三路径括注日期等于实际中位数行集（含邻居 ex-date 过滤形，R5 rowRefs 交叉核实）；pre/post 任一侧为空时不呈现范围、比值 unavailable、无 undefined 文本（R6/R7、Astra 空侧矩阵）；零中位数披露口径不变（fix13 回归 + R6）。
0052| 
0053| **合并分流**：混合 cluster 假设文本逐腿定性完整（R8），分组句中性化不丢信息；全 split-like cluster 保留原句（fix13 回归钉死）。
0054| 
0055| **互斥与保守性**：同 finding 内假设文本、证据说明、missingEvidence、披露口径无新互斥（A-01 为措辞歧义非互斥）；全部探针 finding 结论保守，错误 CONFIRMED 为 0（R10；Astra 正向对照：记录 4:1 与观测 1 的 CONFIRMED 由既有替代因子规则支持，属正确确认）。
0056| 
0057| **回归**：AA-01..AA-08 精确多重集一致（verify:fixtures 全过，期望未动）；repro-r13 迁移集 15+33 项仍绿（本机 737/737 含迁移集）；确定性序列化双跑一致（R9 覆盖混合 cluster、记录、check 三形，固定 createdAt 后字节相同）。
0058| 
0059| ## 5. 新发现明细
0060| 
0061| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r14_coordinator_run.txt`（R11 失败/R12 对照通过）。
0062| 
0063| ### 5.1 A-01 合并证据句「adjacent」可被读作连续交易观测（Astra，协调员复现）
0064| 
0065| - **严重度**：P3｜**状态**：CONFIRMED
0066| - **位置**：`src/core/split-audit.ts:1069-1071`（mergeNote 文案）、`:1090-1092`（「adjacent」拼接）、`:1424-1428`（聚类规则：锚点间隔 ≤ SPLIT_WINDOW_SIZE=5 行即同 cluster）
0067| - **问题**：同 cluster 两锚点可相隔至多 5 行、中间隔着平坦观测，但证据说明一律称「adjacent split-like jumps」。该词在锚点序列意义上成立，但读者可理解为连续交易观测。finding 的日期、比值、结论均正确，逐腿日期在假设文本与证据中均明示，故 P3（措辞精度）。该措辞先于 fix-13 存在，非本轮修复引入。
0068| - **触发**：收盘序列 100×5（03-05..03-09）、50×5（03-10..03-14）、25×5（03-15..03-19），无记录：锚点 03-10 与 03-15 相隔 5 行、中间 4 行平坦，合并为一 finding（组合比值 4），两腿证据均称「adjacent split-like jumps within one window」。
0069| - **期望**（§6.2、§7.4 证据陈述精度）：分组句改述为不暗示连续性的窗口归属措辞（如「split-like jumps within one window are reported as one hypothesis」去掉 adjacent，或按锚点是否相邻行分流措辞）；中性变体同款。
0070| - **复现**：`repro-r14-coordinator.test.ts` R11（失败复现）；R12 对照（相邻日锚点时 adjacent 准确，通过）。
0071| - **修复方向**：mergeNote 去掉「adjacent」或按 cluster 内锚点行距分流；一句话改动 + R11 转绿迁入回归。不阻断发布冻结。
0072| 
0073| ## 6. 已查无发现项（避免误报）
0074| 
0075| - **B-01 判据面**：边界内外、配置双向跟随、log 否决独立生效、倒数方向、候选错配面（数学上不可能）均无缺陷；锚点门禁（偏离 1 超容差）与逐腿判据的相互作用无新缺口（R4 形中 1.4 腿可成锚点且被 log 条件正确否决定性）。
0076| - **B-02 窗口面**：记录路径窗口字段恒有值（中位数缺失时 hypothesis 不构建）、check 路径双侧非空才填充、零中位数时窗口日期为真实行集——无 `undefined` 呈现面、无误导性比值。
0077| - **B-03 分流面**：单锚点带间隙形不拼接 mergeNote（仅 isMerged 拼接）；混合 cluster 逐腿信息完整；全 split-like 形保留原句。
0078| - **回归与门禁**：AA 精确集、迁移集 48 项、确定性序列化、结论保守性全过；fix-13 diff 未触结论判定逻辑（`split-audit.ts:431-445` 结论谓词未变）、未触 fixture 期望/oracle/perf 规格。
0079| - **非缺陷观察（不计 A 项）**：规格原文不在工作树，§6.2/§7.4 引用沿历轮报告；Astra 沙箱 EPERM 为环境限制，授权重跑与本机结果一致。
0080| 
0081| ## 7. 后续建议（T013 复核不改源码）
0082| 
0083| 1. **发布冻结**：P0/P1/P2=0，满足 T014 进入条件，本轮总评 GO。T013 可关闭。
0084| 2. **A-01 清理（冻结期并行，不阻断）**：mergeNote 去「adjacent」或按行距分流措辞，R11 转绿迁入 `tests/unit/`；一句话改动，无需整轮复审，定向核对即可。清理后独立审查残余为零，R1 简报可述 P0–P3 全零。
0085| 
0086| ## 8. 证据索引
0087| 
0088| | 文件 | 内容 |
0089| |---|---|
0090| | `evidence/review/astra_prompt_round14.md` | 复核提示词（入库） |
0091| | `evidence/review/astra_output_round14.txt` | 复核完整输出原文（exit 0，30,972 tokens） |
0092| | `evidence/review/repro-r14-coordinator.test.ts` | 协调员探针与复现（R1–R4=B-01 边界/跟随/log 否决、R5–R7=B-02 窗口行集、R8=B-03 混合分流、R9/R10=确定性/保守性、R11=A-01 复现、R12=对照） |
0093| | `evidence/review/vitest.repro-r14.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r14.config.ts`） |
0094| | `evidence/review/repro_r14_coordinator_run.txt` | 复现运行日志（11 passed / 1 failed，失败=R11 即 A-01 复现） |
0095| | `evidence/review/gates_round14.txt`、`e2e_round14.txt` | 基线门禁日志（typecheck/build/verify:fixtures/verify-privacy 全 exit 0、unit 737/737、e2e 首跑 18/18） |
0096| 
0097| 未验证事项（如实记录）：Astra 本轮完整产出最终答复，5 条裁定与 A-01 经协调员读码 + 独立探针成立；Astra 未复跑浏览器 perf 套件（仅查断言与 diff），协调员本机 e2e 首跑 18/18 已补；规格原文不在工作树，章节引用沿历轮报告。
````

## 05_code_review/REVIEW_REPORT_R2.md
SHA-256: b6044a69d0f6a9df5fb0d925f35b51a29eb544d57389744821ff22833604e4a0
Bytes: 35398
Lines: 276

````text
0001| # P048 ActionAudit — T013 独立复审报告（Round 2）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `de5d22d`（分支 `p048-r2`；T013 修复 6 commit 已合并：`d32645b`、`58a0f48`、`57df057`、`d210da8`、`efa0dd9`、`aecbd99`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 2（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 1 报告 `05_code_review/REVIEW_REPORT.md`、修复报告 `05_code_review/FIX_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round2.md`（注：round 1 补充审查已占用 `astra_prompt_r2.md`/`astra_prompt_r2b.md` 两个文件名且被 round 1 报告引用，本轮改用 `round2` 后缀以免覆盖既有证据链） |
0013| | 复审原始输出 | `evidence/review/astra_output_round2.txt`（298,154 字节，exit 0）、`astra_final_round2.md`（提取的最终答复） |
0014| | 复现证据 | `evidence/review/repro-r2-astra.test.ts`（Astra 新发现 9 项）、`repro-r2-candidates.test.ts`（协调员候选 5 项 + 解析器边界 2 项）、`vitest.repro-r2.config.ts`、`repro_r2_run.txt`（14 缺陷断言失败、2 对照通过）、`oracle_same_exdate_crash.txt`（oracle 同日双拆股崩溃实测） |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 26 files / 224 tests 全过（含迁移 repro 38/38）；`npm run build` exit 0；`npm run test:e2e` 16 passed；`npm run verify:fixtures` exit 0（日志 `evidence/review/gates_round2.txt`、`e2e_round2.txt`） |
0016| 
0017| **核实方法**：协调员逐条阅读了 Astra 30 条裁定与 12 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：N-01、N-02（双变体）、N-03、N-04、N-05、N-06（双变体）、N-07、N-08、N-11 均经复现确认；N-09 经逐行读码 + oracle 实测崩溃确认；N-10 代码路径确认、真实浏览器时序未验证（标注 UNVERIFIED 时序部分）；N-12 经读码确认。协调员另行发现 3 条 Astra 未报告的问题（N-13、N-14、N-15），均已复现。无 REJECTED（Astra 新发现无误报；N-08 为与裁定字面偏离的保守实现，见 §4.8 裁定说明）。
0018| 
0019| **Codex 调用记录**：单次调用成功，未被 cybersecurity-risk flag 拦截，exit 0，输出完整覆盖逐条裁定、新代码面六项、回归抽查与 R-14 全量代码表。提示词未要求注入绕过矩阵（按 round 1 经验改为核查防护实现与测试覆盖），无拒绝发生。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | Round 1 未完全修复（PARTIALLY_FIXED，按原严重度） | 2（R-04、R-05） | 4（R-11、R-14、R-18、R-21） | 0 | 0 |
0026| | 本轮新发现（Astra N-01–N-12 + 协调员 N-13–N-15） | 7（N-01、N-02、N-04、N-05、N-06、N-13、N-14） | 5（N-03、N-07、N-09、N-10、N-15） | 2（N-08、N-11） | 1（N-12） |
0027| | **合计（逐 ID 门禁计数）** | **9** | **9** | **2** | **1** |
0028| 
0029| 旧项与新项共享根因（R-04/R-05↔N-01/N-02/N-13/N-14/N-15 的 droppedRows 传播、R-11↔N-05、R-14↔N-06、R-18↔N-09、R-21↔N-10），合计数不是独立根因数。Round 1 裁定汇总：FIXED 24、PARTIALLY_FIXED 6、NOT_FIXED 0——单项修复均已落地，残余问题集中在多项修复同时作用的组合场景（区间×被删行、消歧×字面文件名、解析码×分级码集）。
0030| 
0031| **阻断发布的直接理由**（均为已复现的错误结论或结构破坏，非推测）：
0032| 
0033| 1. 同一观察区间内一个成员金额缺失时，另一成员仍可获得 `CONSISTENT`（N-01）。
0034| 2. 日历无效日期（2026-02-30）或映射列空 symbol 的被删行被错误归属，有效 session 日仍可 `CONSISTENT`（N-02）；无法识别类型的被删行动行被排除在保守降级之外（N-14）。
0035| 3. 区间内拆股记录被删（不可用）时，分配检查未剥离因子而误判 `CONFIRMED_INCONSISTENCY`（N-13）。
0036| 4. `priceBasis=UNKNOWN` 时分配偏差仍可 `CONFIRMED`（N-04），与 §6.5 确认标准及 session 的 R-08 处理不一致。
0037| 5. 文件身份消歧后仍可与第三个字面文件名重合，RowRef 无法唯一映射 SHA-256（N-05）。
0038| 6. 非数值整数输入（volume `N/A`、split_num `unknown`）被分类为确定性公式违反而 `CONFIRMED`（N-06）。
0039| 7. 全部现金行被删时报告结构校验失败（证据 `rowRefs` 为空，N-03）。
0040| 
0041| 按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。修复须另开全新会话（任务卡纪律），优先级见 §6。
0042| 
0043| ## 3. Round 1 逐条裁定核实
0044| 
0045| 协调员核实结论与 Astra 一致（24 FIXED / 6 PARTIALLY_FIXED / 0 NOT_FIXED）。下表为 Astra 裁定 + 协调员核实方式；证据行号与回归测试用例名见 `astra_final_round2.md` §1.2–§1.4，此处不重复抄录。
0046| 
0047| | ID | 裁定 | 协调员核实 |
0048| |---|---|---|
0049| | R-01 | FIXED | 读码：`sortedPriceWindows` WindowBounds 双向截断、锚点窗隔离；迁移 repro 绿 |
0050| | R-02 | FIXED | 读码：`(prevDate, exRowDate]` 筛选 + `mObserved × Πr`；迁移 repro 绿。被删拆股组合见 N-13 |
0051| | R-03 | FIXED | 读码：区间聚类 + 理论连乘 + 累计逐区间；迁移 repro 绿。被删行传播见 N-01 |
0052| | R-04 | **PARTIALLY_FIXED** | 正常缺失标签路径贯通；归属失败两路径未保守降级（N-02 双变体已复现） |
0053| | R-05 | **PARTIALLY_FIXED** | 同日缺失与合成组已实现；区间内跨日传播（N-01）、未知类型排除（N-14）、合成组空引用（N-03）未覆盖 |
0054| | R-06 | FIXED | 读码：逐事件派生普通金额、负值 INDETERMINATE、解释由派生值构造；双向 repro 绿 |
0055| | R-07 | FIXED | 读码：候选匹配 + 反驳记录比例才 CONFIRMED；另有分离条件偏离裁定字面（N-08，P2） |
0056| | R-08 | FIXED | 读码：双口径约束 CONSISTENT 与 CONFIRMED 降级；repro 绿 |
0057| | R-09 | FIXED | 裁定明文的 CONSISTENT 约束已落地；反向 CONFIRMED 未约束（N-04，P0 新发现） |
0058| | R-10 | FIXED | 读码：毫秒 + 小数余部六位字符串比较；偏移/纳秒边界核对无发现（§3.6） |
0059| | R-11 | **PARTIALLY_FIXED** | 一般重名已消歧；消歧身份与字面文件名可再重合（N-05 已复现） |
0060| | R-12 | FIXED | 读码：`SESSION.DAILY_BAR`/`SESSION.UNKNOWN_LABELS` 入证据；repro 绿 |
0061| | R-13 | FIXED | 读码：`SPLIT.PRICE_OBSERVED`/`VOLUME_OBSERVED` 保留观察值与行引用；repro 绿 |
0062| | R-14 | **PARTIALLY_FIXED** | 代码集枚举完整（30 码：7 确定性 + 21 输入不足 + 2 警告，协调员 grep 复核一致）；解析层整数格式错误与确定性违反共用 code（N-06） |
0063| | R-15 | FIXED | 读码：eventDate 保留声明 exDate、首次观察日入证据、Timeline 锚定交易点；repro 绿 |
0064| | R-16 | FIXED | 已形成 undefined 的链不重启；缺失金额未形成断链条件（N-07） |
0065| | R-17 | FIXED | 读码：双轨四组合文本 + 中性兜底；repro 绿 |
0066| | R-18 | **PARTIALLY_FIXED** | per-symbol 累计与中位数统计量已对齐；锚点合并、INCLUDES 派生、缺失区间/AdjClose 链、同日多拆股窗口仍不对齐（N-09，含 oracle 实测崩溃） |
0067| | R-19 | FIXED | 读码：精确多重集 + 错误 CONFIRMED 计数 0 + Worker 路径 1000 扰动；AA-01..08 与 expectedStatus 逐项一致 |
0068| | R-20 | FIXED | 读码：点击即分配代次、读取后校验、取消失效；e2e flow 9 绿 |
0069| | R-21 | **PARTIALLY_FIXED** | 手动导入代次已共享；Demo 路径未参与代次（N-10，代码路径确认） |
0070| | R-22 | FIXED | 读码：`''` 哨兵贯通 UI 与解析器；repro 绿 |
0071| | R-23 | FIXED | 读码：预览复用 `parseHeaderRecord`；repro 绿 |
0072| | R-24 | FIXED | 读码：先字段校验后注册唯一键；repro 绿 |
0073| | R-25 | FIXED | 裁定指定的 manifest 精确行数 + SPLIT 存在断言已落地，e2e 绿。残余证明范围：manifest 行数证明输入规模、非全部行进入聚合（合成数据无被删行，实际风险低；建议下一轮补有效行数断言，记为观察项不计发现） |
0074| | R-26 | FIXED | 针集 11 项 + Cookie/Cache 运行时检查 + file:// 离线断言已落地，e2e 绿 |
0075| | S-01 | FIXED | 读码：前缀剥离（Unicode 空白/零宽/控制）+ 首字符防护接入 csvField 与证据子字段；矩阵 repro 绿 |
0076| | C-01 | FIXED | 读码：间距 ≤5 合并、组合跳变守卫、单日比值证据；repro 绿 |
0077| | C-02 | FIXED | 读码：扫描器仅字段起始识别引号；repro 绿。畸形尾随引号的扫描/解析状态机分歧见 N-11 |
0078| | C-03 | FIXED | 读码：长度 ≤64、\|exponent\|≤30、科学计数序列化；repro 绿 |
0079| 
0080| 协调员裁定专项核对（Astra §1.5，协调员复核一致）：R-06/R-01/C-01/R-02 符合；R-07 主要路径符合（多一道分离条件，N-08）；R-03/R-16 完整输入符合、缺失输入传播不完整（N-01/N-07）；R-04/R-05 部分符合（N-02/N-13/N-14/N-15）；R-08/R-09 明文降级符合（N-04 为裁定外方向）；R-14 枚举完整、产生条件混合（N-06）。
0081| 
0082| ## 4. 新发现明细
0083| 
0084| 状态标记：**CONFIRMED** = 协调员已读码并复现（或静态逐行确认）；**UNVERIFIED** = 尚缺运行环境证据的部分。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r2_run.txt`。
0085| 
0086| ### 4.1 N-01 同一观察区间的被删现金行未传播至全部成员（Astra）
0087| 
0088| - **严重度**：P0｜**状态**：CONFIRMED（复现）
0089| - **位置**：`src/core/distribution-audit.ts:354-374,706-748,765-790`
0090| - **问题**：`clusterEvents` 使用整个区间的有效事件联合判定，但 `buildCheck` 只接收 `droppedFor(group)`（本组 exDate 的被删行）。同一区间两个成员共享同一观察乘数，却得到不同的输入完整性判断。
0091| - **触发**：周五 Adj 98、周一 Adj 100（m=0.98）；周六现金分配 2、周日现金分配金额缺失（被删）。周六检查 `CONSISTENT`，周日合成组 `INDETERMINATE`。
0092| - **期望**（§6.3、§6.5、计划 §0）：同一区间全部成员共享缺失事实，均降 `INDETERMINATE` 并引用被删行。
0093| - **复现**：`repro-r2-astra.test.ts` N-01（周六成员 CONSISTENT，断言失败）。
0094| - **修复方向**：区间生成后聚合去重 droppedRows，传入每个成员检查与累计逻辑。
0095| 
0096| ### 4.2 N-02 日期或 symbol 无法可靠提取时保守降级不完整（Astra）
0097| 
0098| - **严重度**：P0｜**状态**：CONFIRMED（双变体复现）
0099| - **位置**：`src/io/csv.ts:41,436-455,514-518,551-562`；`src/core/session-audit.ts:445-460`；`src/core/distribution-audit.ts:706-727`
0100| - **问题**：① `rawDate` 只验日期形状（`^\d{4}-\d{2}-\d{2}$`），正式解析还验日历；`2026-02-30` 的被删行被归入一个永不存在的日期组，有效日期组收不到无法归属标记。② droppedRows 提取 symbol 时无条件回退 `defaultSymbol`，但 symbol 列已映射时空单元格正式解析报 `MISSING_SYMBOL`——被删行被归给默认 symbol，其他 symbol 组仍可 `CONSISTENT`。
0101| - **触发 A**：有效 regular bars 完全匹配日线 + 一条 `session_date=2026-02-30` 记录 → 有效日 `SESSION CONSISTENT`。
0102| - **触发 B**：`defaultSymbol=AAA`、symbol 列已映射；BBB 完整 session + 一条 symbol 为空的记录 → BBB 组 `CONSISTENT`。
0103| - **期望**（§6.4、§6.5、计划 §0）：不能可靠识别日期/symbol 时按无法归属行保守处理；仅当确实使用默认 symbol 映射（无 symbol 列）时才归入 defaultSymbol。
0104| - **复现**：`repro-r2-astra.test.ts` N-02A、N-02B（均 CONSISTENT，断言失败）。
0105| - **修复方向**：`rawDate` 复用正式日历校验；symbol 回退仅在 symbol 列未映射/未声明时启用，否则 symbol 记为 undefined 走无法归属通道。
0106| 
0107| ### 4.3 N-03 全部现金行被删的合成组生成空证据引用（Astra）
0108| 
0109| - **严重度**：P1｜**状态**：CONFIRMED（复现）
0110| - **位置**：`src/core/distribution-audit.ts:329,433-445,527-535,649,716-718`；`src/core/evidence.ts:60-74,262-280`；`src/core/types.ts:340-343`
0111| - **问题**：合成组 `actions: []` → `actionRefs=[]`；`DIST.ACTION_RECORD` 以空数组为 rowRefs，`ensureEvidence` 的 fallback 同样为空。报告结构校验（FR-10 证据数组非空）失败。
0112| - **触发**：两日有效价格 + 一条缺失 cash_amount 的现金分配。`validateAuditReportShape(report)` 返回 1 项错误（实测）。
0113| - **期望**（§7.4）：证据引用满足冻结结构；合成组以 droppedActionRefs 为来源并明示记录被删。
0114| - **复现**：`repro-r2-astra.test.ts` N-03（shape 校验非空，断言失败）。
0115| - **修复方向**：合成组的 actionRefs 回退到 droppedActionRefs；`DIST.ACTION_RECORD` 在无有效记录时改述被删记录。
0116| 
0117| ### 4.4 N-04 未声明 priceBasis 的分配偏差仍可被确认（Astra；协调员独立同现）
0118| 
0119| - **严重度**：P0｜**状态**：CONFIRMED（复现）
0120| - **位置**：`src/core/distribution-audit.ts:279-312,627-629`
0121| - **问题**：R-09 修复只在 TOTAL 匹配分支检查 priceBasis。DOUBLE_COUNT 匹配、ORDINARY_ONLY 匹配与普通不匹配分支在 `priceBasis=UNKNOWN` 时仍直接 `CONFIRMED_INCONSISTENCY`。D 与 P_prev 是否同口径未确认时，偏差不构成确定性公式违反（§6.5 确认须已声明口径）；session 检查（R-08）已对同类情形降级，两处标准不一致。
0122| - **触发**：P_prev=100、现金 2、m=0.95（理论 0.98）、TOTAL_RETURN_ADJUSTED + ORDINARY_ONLY + priceBasis UNKNOWN → `CONFIRMED_INCONSISTENCY`。协调员变体：现金 2 + 资本利得 3、m=0.92（DOUBLE_COUNT 匹配）→ `CONFIRMED_INCONSISTENCY / CAPITAL_GAIN_DOUBLE_COUNT`。
0123| - **与 R-09 的关系**：原裁定明文要求的 CONSISTENT 约束已落地（R-09 FIXED）；本条为反向错误确认，单独计新发现。
0124| - **复现**：`repro-r2-candidates.test.ts` N-04（CONFIRMED，断言失败）。
0125| - **修复方向**：priceBasis UNKNOWN 时确认分支降为 SUSPECTED/INDETERMINATE 并保留条件性偏差证据（与 session R-08 降级方式对齐，须协调员裁定降级目标态）。
0126| 
0127| ### 4.5 N-05 消歧后的文件身份仍可能与第三个原始文件名重合（Astra；协调员独立同现）
0128| 
0129| - **严重度**：P0｜**状态**：CONFIRMED（复现）
0130| - **位置**：`src/worker/audit.worker.ts:116-127,135-147,163-169`；`src/core/evidence.ts:353-361`
0131| - **问题**：消歧只统计原始文件名冲突。prices=`data.csv`、actions=`data.csv`、intraday=`prices:data.csv` 时，prices 身份生成为 `prices:data.csv`，与 intraday 的原始名重合——manifest 出现两个相同 fileName、不同 SHA-256，RowRef 再次歧义。协调员变体（prices=`actions:x.csv`、actions=`x.csv`、intraday=`x.csv`）同理复现（3 条 manifest 仅 2 个唯一名）。
0132| - **期望**（§7.4）：每个引用恰好解析到一个 manifest 条目。
0133| - **复现**：`repro-r2-candidates.test.ts` N-05（唯一名 2≠3，断言失败）。
0134| - **修复方向**：身份生成后验证最终唯一性（冲突时追加稳定后缀或改用与展示名独立的来源身份）；或对全部文件无条件使用 `role:fileName` 并对字面含角色前缀者再消歧。
0135| 
0136| ### 4.6 N-06 非数值整数输入被分类为确定性公式违反（Astra）
0137| 
0138| - **严重度**：P0｜**状态**：CONFIRMED（双变体复现）
0139| - **位置**：`src/io/csv.ts:539-548`；`src/core/validate.ts:63-65,120-124`；`src/core/evidence.ts:408-446`
0140| - **问题**：CSV 层整数解析失败（非数字、超 64 字符）编码为 `INVALID_VOLUME`/`INVALID_SPLIT_RATIO`，两码均在 R-14 的确定性确认集合内。格式错误没有形成可验证正负/方向/比例的数值，属输入不足而非公式违反；验证层对已解析数值的同名 code（负量、非正比例、方向错误）才是确定性矛盾。两层共用 code 使分级失效。
0141| - **触发**：volume=`N/A` → `VALIDATION CONFIRMED_INCONSISTENCY`；split_num=`unknown` → 同。65 位整数 split_den 同理（C-03 长度拒绝被误分类为确认）。
0142| - **期望**（§6.1、§6.5、§11）：解析失败 → INDETERMINATE；已解析数值的域违反 → CONFIRMED。
0143| - **复现**：`repro-r2-astra.test.ts` N-06 ×2（均 CONFIRMED，断言失败）。
0144| - **修复方向**：整数解析失败改用独立解析 code（如 `INVALID_NUMBER`），保留验证层确定性 code；同步 R-14 代码表与 DATA_DICTIONARY。
0145| 
0146| ### 4.7 N-07 缺失金额被隐式当作零，理论累计链仍可能继续（Astra）
0147| 
0148| - **严重度**：P1｜**状态**：CONFIRMED（复现，累计值 0.9506 与 Astra 推导一致）
0149| - **位置**：`src/core/distribution-audit.ts:127-132,170-181,373-374,421-425,765-790`
0150| - **问题**：`amountOf` 对缺失金额取 0、空合成组求和为 0；`computable=false` 约束了结论，但理论解释与累计链不使用同一完整性条件。缺失金额区间被算作乘数 1，理论链继续连乘。
0151| - **触发**：三区间 P_prev 均为 100，金额 2、缺失、3 → 理论 TOTAL 累计 0.98、0.98、0.9506（第二区间未知分配被当作 1）。
0152| - **期望**（§6.3、§6.5、R-16 裁定）：不可计算的理论乘数为 undefined，后续理论累计保持 undefined；观察链可独立保留。
0153| - **复现**：`repro-r2-astra.test.ts` N-07（累计 0.9506，断言失败）。
0154| - **修复方向**：累计链的理论链接入 `computable` 同源条件（缺失金额/被删行/货币冲突时理论乘数 undefined 并断链）。
0155| 
0156| ### 4.8 N-08 拆股替代候选判定比裁定多一道容差条件（Astra）
0157| 
0158| - **严重度**：P2｜**状态**：CONFIRMED（行为复现；保守方向，无错误确认）
0159| - **位置**：`src/core/split-audit.ts:156-177`；`src/core/types.ts:104,119-132`
0160| - **问题**：`matchedAlternativeCandidate` 要求三条件：观察值反驳期望、观察值支持替代候选、**替代候选本身也不支持期望**。裁定原文只写前两项（「观察比值在容差内匹配另一冻结候选且超出容差地反驳记录比例」）。记录 21:10、观察 1.9、候选 2:1（容差 8%）：观察相对 2.1 偏差 9.52%（反驳）、相对 2.0 偏差 5%（匹配），按裁定字面应 CONFIRMED；实现因 2.0 相对 2.1 偏差 4.76%（候选与期望不可分离）排除候选 → SUSPECTED。
0161| - **协调员裁定说明**：实现的分离条件在数学上更可辩护（候选与记录比例在容差内不可分离时，观察值无法确定性地区分「记录比例 + 市场漂移」与「候选比例」，§6.5 的确定性要求支持保守处理），且只产生少确认、从不产生误确认。本条计 P2 的理由是与协调员裁定字面不一致，须由协调员在修复轮明确：或修订裁定接受分离条件（推荐），或删除第三条件。不得静默保留分歧。
0162| - **复现**：`repro-r2-astra.test.ts` N-08（SUSPECTED，断言失败）。
0163| - **修复方向**：协调员先裁定，再改代码或改裁定文本并同步单测。
0164| 
0165| ### 4.9 N-09 Oracle 尚未完整复现 TS 的区间、锚点和断链定义（Astra）
0166| 
0167| - **严重度**：P1｜**状态**：CONFIRMED（逐行读码 + 实测崩溃）
0168| - **位置**：`oracle/reference_math.py:49-68,75-89,104-134,151-183,186-198,218-248,267-288,341-344,403`
0169| - **不对齐项**（协调员逐项核实）：
0170|   1. 同 symbol 同 exDate 多拆股：oracle 逐记录追加 exDate（不去重），第二条的 prev_ex_date 等于自身 exDate → 前窗为空 → `median([])` 抛 `IndexError`（实测，`oracle_same_exdate_crash.txt`，exit 1）；TS 对日期去重、窗口正常。
0171|   2. 空窗口/零量：oracle 直接取中位数与除法（崩溃或除零），TS 用 undefined 降级。
0172|   3. 跳变锚点：oracle 仅保留全局最大单日跳变、无锚点合并、无窗口隔离（`price_windows` 无 bounds）；TS 为逐锚点 + 间距合并（C-01）。
0173|   4. 存在任一拆股记录时 oracle 的 jump 恒为 None（`oracle/reference_math.py:403`）；TS 同时报告记录型与无记录跳变。
0174|   5. INCLUDES 派生：oracle `kind_amount` 固定以 cash_dividend 总额为普通金额，无字段语义输入，无法独立验证 R-06 的派生普通金额（fixtures 为 UNKNOWN 语义故 parity 不受影响）。
0175|   6. 缺 prevRow/exRow：oracle 直接跳过区间（链不中断、检查缺席）；TS 生成检查并按 R-16 断链。
0176|   7. 缺 AdjClose：oracle 将观察链与理论链全部置空；TS 理论链可由 prevClose 与金额独立计算。
0177|   8. 时间戳精度：TS 纳秒尺度（小数余部六位），oracle Python datetime 微秒尺度；第 7–9 位小数差异时排序可不一致。
0178| - **期望**（§6.1–§6.4、§11）：oracle 按相同数学定义独立重算可对照字段；至少补齐上述组合边界的对照用例（100→50→25 合并跳变、首区间缺前收盘、AdjClose 缺失而理论完整、INCLUDES 派生、纳秒级 bar、同日多拆股）。
0179| - **影响**：R-18 的独立重算证明力在组合边界上仍有缺口——本轮 N-01/N-07 类组合缺陷正是 oracle 未能对照排除的区域。
0180| 
0181| ### 4.10 N-10 Demo 与手动导入没有共享最新选择代次（Astra）
0182| 
0183| - **严重度**：P1｜**状态**：代码路径 CONFIRMED，浏览器时序 UNVERIFIED
0184| - **位置**：`src/ui/App.tsx:109-127`；`src/ui/ImportWizard.tsx:102-115,139-142`
0185| - **问题**：手动导入以 `loadSeqRef` 按角色管理代次，`loadDemo` 在 App 层直接合并 prices/actions 槽位，不参与该序号；两者共用布尔式 `loadingRoles`。Demo 读取完成可覆盖其后选择的手动文件（或反向使较早的手动选择胜过较晚的 Demo 点击），且 Demo 的 finally 可在手动读取未完成时清除加载标记，使 Continue/Run 提前可用。Demo 载荷为内存小字符串、读取快，竞态窗口窄，故时序部分未在真实浏览器验证。
0186| - **期望**（§7.4、§11）：所有改变同一角色文件的入口共享代次管理，最后一次选择胜出；运行前全部当前读取结束。
0187| - **修复方向**：loadDemo 纳入同一 per-role 代次（或将代次状态上提 App 并由两入口共用），加载标记按代次清除；补 e2e 竞态用例（可控完成顺序的合成 File）。
0188| 
0189| ### 4.11 N-11 畸形尾随引号使扫描/解析状态机分歧，整文件被拒（Astra）
0190| 
0191| - **严重度**：P2｜**状态**：CONFIRMED（复现）
0192| - **位置**：`src/io/csv.ts:81-110,190-218,377-386,411-420`
0193| - **问题**：扫描器将字段内第一个非转义闭引号视为引用结束；记录解析器在闭引号后跟非分隔符字符时继续寻找下一个闭引号（吞并后续行）。两状态机记录数不一致 → `PARSE_STRUCTURE_MISMATCH` 整文件拒绝，后续有效行丢失，错误归属退化为文件级。
0194| - **触发**：actions CSV 第 2 行 `"AAA"x,2026-03-01,cash_dividend,2`、第 3 行有效记录 → 整文件 0 行可用（实测断言失败）。fail-closed（不产生错误结论），但可定位的畸形行未保留真实物理行与具体错误，有效行被连带拒绝。属 C-02 修复（扫描/解析语义一致）的残余分歧面。
0195| - **期望**（§7.4、计划 §0）：可定位的畸形记录保留真实起始物理行与 INVALID_CSV 错误，其余有效行保留；无法可靠恢复时拒绝整体并报告明确位置。
0196| - **复现**：`repro-r2-astra.test.ts` N-11（rows 为空，断言失败）。
0197| - **修复方向**：统一两状态机对畸形尾随引号的恢复语义（解析器在闭引号后遇非分隔符时按扫描器语义结束引用、字段余部按未引用文本续读并记录行级错误），或记录数不一致时降级为逐行保守模式而非整文件拒绝。
0198| 
0199| ### 4.12 N-12 Findings 显示数量与已渲染数量不一致（Astra）
0200| 
0201| - **严重度**：P3｜**状态**：CONFIRMED（读码）
0202| - **位置**：`src/ui/Findings.tsx:48-60,97-102,122-132`
0203| - **问题**：计数文案用 `visible.length`（筛选匹配数），DOM 实际渲染 `visible.slice(0,250)`。251 条匹配未展开时界面显示「251 of 251 shown」，实际只有 250 个 finding 按钮。
0204| - **期望**（§7.4 可检查性）：区分匹配数与显示数（如「Showing 250 of 251 matching findings」）。不影响审计结论。
0205| - **修复方向**：文案改用 rendered.length 并注明匹配总数。
0206| 
0207| ### 4.13 N-13 区间内被删拆股记录未使分配检查降级（协调员新增）
0208| 
0209| - **严重度**：P0｜**状态**：CONFIRMED（复现）
0210| - **位置**：`src/core/distribution-audit.ts:396-418,706-707`；`src/worker/audit.worker.ts:179-184`
0211| - **问题**：R-02 因子剥离只处理通过验证的拆股（`isValidSplit` over surviving actions）。拆股记录被删时（缺 split_den、格式错误、RAGGED_ROW 等），其因子不被剥离，分配检查也不知道区间内存在一个不可用的拆股记录：`cashDropped` 过滤将 split 类型被删行排除在分配降级之外。价格实际含拆股因子时，分配被误判确认不一致。
0212| - **触发**：03-10 Close 100 Adj 49、03-11 Close 49 Adj 49（2:1 拆股 + 现金 2，组合因子 0.49 正确）；拆股行缺 split_den 被删 → `DISTRIBUTION CONFIRMED_INCONSISTENCY`（实测），同一报告拆股侧为无记录假设 SUSPECTED，自相矛盾（与 round 1 R-02 同型，成因换为被删记录）。
0213| - **期望**（§6.3、§6.5、计划 §0）：区间内存在被删拆股行时拆股因子未知，分配检查降 `INDETERMINATE` 并引用被删行。
0214| - **复现**：`repro-r2-candidates.test.ts` N-13（CONFIRMED，断言失败）。
0215| - **修复方向**：droppedActions 中 split 类型（及类型不可靠者，见 N-14）按 symbol + 区间归属传入分配检查；区间含被删拆股行时 `computable=false` 并以 `DIST.DROPPED_ACTION` 同类证据引用。
0216| 
0217| ### 4.14 N-14 无法识别 action_type 的被删行被排除在保守降级之外（协调员新增）
0218| 
0219| - **严重度**：P0｜**状态**：CONFIRMED（复现）
0220| - **位置**：`src/core/distribution-audit.ts:706-707`；`src/io/csv.ts:436-455`（noteDropped 提取）
0221| - **问题**：`cashDropped` 仅保留 `actionType===undefined` 或属于现金类型集的被删行。被删行的 action_type 单元格若为无法识别的字符串（如拼写错误 `dividnd`），提取值非空且不在现金集内 → 被过滤排除。该行完全可能是一笔金额未知的现金分配（其被删原因正是 `UNKNOWN_ACTION_TYPE`），同日总额未知却仍可判一致。
0222| - **触发**：03-11 cash_dividend 2（m=0.98）+ 同日 `dividnd` 5 被删 → `DISTRIBUTION CONSISTENT`（实测）。
0223| - **期望**（§6.3、§6.5、R-05 原则）：类型不可靠的被删行按可能为现金处理并保守降级；仅已知 split 类型可排除（且须满足 N-13 的区间归属）。
0224| - **复现**：`repro-r2-candidates.test.ts` N-14（CONSISTENT，断言失败）。
0225| - **修复方向**：过滤条件改为「排除已知 split 类型」，其余（现金类型、undefined、未识别字符串）一律进入保守通道。
0226| 
0227| ### 4.15 N-15 被删价格行未传播至拆股/分配检查（协调员新增）
0228| 
0229| - **严重度**：P1｜**状态**：CONFIRMED（复现）
0230| - **位置**：`src/worker/audit.worker.ts:175-184`（droppedPrices 未传递）；`src/core/split-audit.ts:67-80`（窗口）；`src/core/distribution-audit.ts:729-744`（区间映射）
0231| - **问题**：R-04/R-05 通道只传递被删 intraday 与 action 行。价格行被删（INVALID_NUMBER、INVALID_OHLC、RAGGED_ROW 等）时，拆股窗口中位数与分配区间映射在缺行数据上照常判定：窗口实际输入不完整却可判 `CONSISTENT`（小窗口时中位数可被缺行改变）；分配的 prevRow/exRow 被迫改用更远行，F 值跨越更长区间。被删行虽有 VALIDATION finding，但 §6.5 的 CONSISTENT 须「充分输入」——受影响的窗口/区间结论未降级，missingEvidence 仍声称窗口完整。
0232| - **触发**：2:1 拆股，后窗 50、（close=`abc` 被删）、50 → `SPLIT CONSISTENT`（实测）。
0233| - **期望**（§6.5、计划 §0「被删记录不得静默消失」）：被删价格行按 symbol+date 传递；拆股窗口或分配区间覆盖被删日期时结论降 `INDETERMINATE`（或至少 missingEvidence 明示缺行并引用），session 侧已有 daily 缺失降级不受影响。
0234| - **复现**：`repro-r2-candidates.test.ts` N-15（CONSISTENT，断言失败）。
0235| - **修复方向**：Worker 增加 droppedPrices 通道（解析 + 验证两段，与 intraday/actions 同构）；split 窗口与 distribution 区间按日期范围查被删行并降级。须协调员裁定降级粒度（窗口内任意被删行 vs 仅中位数敏感位置）——建议先按任意被删行保守降级。
0236| 
0237| ## 5. 已查无发现项（避免误报）
0238| 
0239| 以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round2.md` §3）：
0240| 
0241| - **CSV 解析器主体语义**：引号内逗号、双引号转义、空引用字段、CRLF/混合行尾、文件起始 BOM、引号内换行（物理行正确）、尾随空行/尾随分隔符、超长十进制（C-03 约束）、未闭合引号（行级错误 + 起始记录索引）、未引用字段内裸引号（C-02 裁定保留字面）均符合预期；协调员另测 CR-only 分隔 + 引号字段、引号内 CRLF 后物理行，均正确（`repro-r2-candidates.test.ts` 对照组通过）。与严格 RFC 4180 的差异（接受 LF/CR 行尾、字面引号、业务层 trim 与空记录跳过、BOM 移除）属明确兼容行为，不应宣称严格 RFC 4180 校验。未做与 PapaParse 的差分测试，历史行为等价性未完全证明（N-11 为已发现的唯一分歧面）。
0242| - **Findings 分页**：首屏 250 上限、四种筛选与 findings 变化重置展开、第 251 条选中自动展开、已展开后改筛选可再展开、Show all 为真实 button 均正确；筛选排除已选项时不强制改筛选（详情仍在 EvidenceInspector）；展开后无自动滚动到选中行（可渲染性已确认，滚动体验记观察）。Show all 全量渲染性能未实测（用户主动展开，复杂度随匹配数增长）。
0243| - **时间戳偏移处理**：不同 offset 同刻（-04:00/+05:45/负偏移）、纳秒级差异（.000000001 vs .000000002）、`.1Z` 与 `.100000000Z` 等刻、缺 offset 拒绝均正确；闰秒 `:60` 经 Date.parse 进入 INVALID_TIMESTAMP（依赖引擎，V8 实测路径为拒绝）；超过九位小数不参与比较（精度边界，oracle 微秒差异计入 N-09）。
0244| - **AA-01..AA-08 回归**：精确多重集与各 fixture expectedStatus 逐项一致，错误 CONFIRMED 计数断言在位；字节确定性在相同 createdAt 前提下成立（排序、manifest 排序、ID 分配、固定键序序列化均有测试覆盖）；Worker 注入当前时间使两次实际运行的 JSON 时间戳可不同，核心确定性契约不受影响。
0245| - **R-14 代码集枚举**：30 个 ValidationIssue code 全部归类（7 确定性 + 21 输入不足 + 2 警告），无遗漏；缺陷仅在 N-06 的产生条件混合。droppedRows 内部标记（PARSE_DROPPED/VALIDATION_DROPPED）不进入验证分级。
0246| - **文件身份一般路径**：无冲突保持原名、一般重名按 role 消歧、manifest/RowRef/lookupIssueRow/UI 显示一致；缺陷仅在 N-05 的二次重合边界。同角色双文件不可能（每角色单槽位）。
0247| - **区间联合完整输入路径**：多区间累计每区间只乘一次、断链保持 undefined（已形成断链时）、同区间理论连乘均正确；缺陷在缺失输入传播（N-01/N-07/N-13）。
0248| - **导出防护（S-01 修复面）**：前缀剥离覆盖 Unicode 空白/零宽/控制字符，首字符集含 `= + - @ | %`，证据子字段独立防护；矩阵 68 组合回归绿。本轮未开展新的安全漏洞挖掘（按任务范围）。
0249| 
0250| ## 6. 修复优先级建议（供修复会话，T013 复审不改源码）
0251| 
0252| 1. **droppedRows 传播统一化（P0 根因组）**：归属提取复用正式校验（日历、symbol 映射语义，N-02）；未知类型按可能现金处理（N-14）；被删拆股行按区间归属分配检查（N-13）；区间级聚合传播（N-01）；新增 droppedPrices 通道（N-15）；合成组证据引用回退（N-03）。同一机制修复 R-04/R-05 残余与 N-01/N-02/N-03/N-13/N-14/N-15。
0253| 2. **确认标准对称化**：priceBasis UNKNOWN 时分配确认分支降级（N-04，须先裁定降级目标态）；整数解析失败与确定性违反拆分 code（N-06，R-14 收尾）。
0254| 3. **文件身份最终唯一性**：身份生成后校验并消歧（N-05，R-11 收尾）。
0255| 4. **累计链完整性条件**：理论链接入 computable 同源条件（N-07）。
0256| 5. **Oracle 对齐补齐**：锚点合并、INCLUDES 派生、缺失区间/AdjClose 链、同日多拆股窗口、空窗口 undefined、纳秒精度（N-09，R-18 收尾）；补组合边界 parity 用例。
0257| 6. **UI 竞态与呈现**：Demo 纳入代次管理（N-10，R-21 收尾）；计数文案区分匹配/显示（N-12）。
0258| 7. **裁定澄清与解析器恢复语义**：N-08 先裁定后改（推荐接受分离条件并修订裁定文本）；N-11 统一畸形引号恢复语义。
0259| 
0260| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify:privacy）并以本报告复现测试（`repro-r2-astra.test.ts` + `repro-r2-candidates.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 3，P0/P1=0 方可进 T014。
0261| 
0262| ## 7. 证据索引
0263| 
0264| | 文件 | 内容 |
0265| |---|---|
0266| | `evidence/review/astra_prompt_round2.md` | 复审提示词（入库） |
0267| | `evidence/review/astra_output_round2.txt` | 复审完整输出原文（298,154 字节，exit 0） |
0268| | `evidence/review/astra_final_round2.md` | 复审最终答复提取件（逐条裁定表、N-01–N-12、专项审查、R-14 全量代码表、总评） |
0269| | `evidence/review/repro-r2-astra.test.ts` | Astra 新发现复现（N-01、N-02A/B、N-03、N-06×2、N-07、N-08、N-11） |
0270| | `evidence/review/repro-r2-candidates.test.ts` | 协调员候选复现（N-04、N-05、N-13、N-14、N-15 + 解析器边界对照组） |
0271| | `evidence/review/vitest.repro-r2.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r2.config.ts`） |
0272| | `evidence/review/repro_r2_run.txt` | 复现全量运行日志（14 缺陷断言失败、2 对照通过） |
0273| | `evidence/review/oracle_same_exdate_crash.txt` | oracle 同日双拆股 IndexError 实测（exit 1） |
0274| | `evidence/review/gates_round2.txt`、`e2e_round2.txt` | 基线门禁日志（typecheck/test 224/build/verify:fixtures、e2e 16） |
0275| 
0276| 未验证事项（如实记录）：N-10 的真实浏览器时序（Demo 载荷小、窗口窄）；Show all 全量渲染性能实测；与 PapaParse 的历史行为差分等价性；不同浏览器引擎对亚毫秒时间戳与 `:60` 闰秒的 Date.parse 一致性；50k/250k 性能本轮 e2e 已重跑通过（min-of-3 口径不变）。
````

## 05_code_review/REVIEW_REPORT_R3.md (part 1/2)
SHA-256: 77a40c676137a1242ad447a45cc06b9e90b1f6783c0c00ca7b951ae88ebb4b73
Bytes: 26447
Lines: 217
Part: 1/2, lines 1-109

````text
0001| # P048 ActionAudit — T013 定向复审报告（Round 3）
0002| 
0003| ## 1. 元信息
0004| 
0005| | 项 | 内容 |
0006| |---|---|
0007| | 被审对象 | ActionAudit commit `b6946c5`（分支 `p048-r3`；fix-2 五 commit 已合并：`60221a7`、`be11c51`、`a4a921b`、`a216e05`、`1fe0e44`） |
0008| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话，与构建/修复者不同模型） |
0009| | 审查日期 | 2026-12-13 |
0010| | 协调员 | T013 复审协调员 round 3（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0011| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 2 报告 `05_code_review/REVIEW_REPORT_R2.md`、修复报告 `05_code_review/FIX2_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0012| | 复审提示词 | `evidence/review/astra_prompt_round3.md` |
0013| | 复审原始输出 | `evidence/review/astra_output_round3.txt`（317,419 字节，exit 0，90,453 tokens）、`astra_final_round3.md`（提取的最终答复） |
0014| | 复现证据 | `evidence/review/repro-r3-astra.test.ts`（Astra 新发现 M-01–M-07 + M-10 共 9 项，全部复现失败）、`repro-r3-coordinator.test.ts`（协调员传播矩阵探针 19 项：16 对照通过、3 缺陷复现）、`vitest.repro-r3.config.ts`、`repro_r3_astra_run.txt`、`repro_r3_coordinator_run.txt` |
0015| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 30 files / 262 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`npm run test:e2e` 18 passed（首轮与 Codex/探针并发时 perf 250k 三次尝试 22677/26098/29013ms 超 8000ms 限，机器空闲后单独重跑 perf 两项全过，日志 `evidence/review/gates_round3.txt`、`e2e_round3.txt`、`perf_round3_rerun.txt`） |
0016| 
0017| **核实方法**：协调员逐条阅读了 Astra 21 条裁定与 7 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：M-01（双变体）、M-02（含无 Y 行对照 CONFIRMED）、M-03（双顺序）、M-04、M-05、M-06、M-07 均经复现确认，无 REJECTED。协调员另行发现 3 条 Astra 未报告的问题（M-08、M-09、M-10，其中 M-10 由 Astra 的观察项提升），均已复现。协调员另以 19 项探针独立抽查传播矩阵（窗口边缘、区间边缘、双向降级、验证通道、跨 symbol 隔离、tokenizer 物理行、文件身份），16 项对照通过。
0018| 
0019| **Codex 调用记录**：单次调用成功，未被 cybersecurity-risk flag 拦截，exit 0，输出完整覆盖逐条裁定、20 组传播矩阵、两项边界专项、新代码面四项与回归抽查。Astra 在沙箱内自行运行了 Worker 级复现（脚本存其 /tmp，未入仓）；其结论与协调员独立复现一致。
0020| 
0021| ## 2. 总评：不可进入发布冻结（NO-GO）
0022| 
0023| | 来源 | P0 | P1 | P2 | P3 |
0024| |---|---:|---:|---:|---:|
0025| | 21 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0026| | 本轮新发现（Astra M-01–M-07 + 协调员 M-08–M-10） | 4（M-01、M-02、M-03、M-08） | 2（M-04、M-07） | 3（M-05、M-06、M-10） | 1（M-09） |
0027| | **合计（逐 ID 门禁计数）** | **4** | **2** | **3** | **1** |
0028| 
0029| 21 条裁定汇总：FIXED 16、PARTIALLY_FIXED 5（R-04、R-05、N-02、N-11、N-14）、NOT_FIXED 0。fix-2 的传播架构在单点路径上成立（协调员 16 项对照探针与 Astra 20 组矩阵中 15 组正确），残余缺陷集中在**归属可靠性的组合面**：同一记录多个畸形字段（M-01）、未终止引号吞并后续记录（M-02）、ragged 行字段错位（M-08）——三者都是「归属提取把猜测值当可靠值」，与 R2 的 N-02 同根；另有一条跨检查通道遗漏（被删日线未达 session，M-03）。
0030| 
0031| **阻断发布的直接理由**（均为已复现的错误结论，非推测）：
0032| 
0033| 1. 同一记录两个畸形字段时，第二个畸形字段的恢复值被当作可靠 symbol/action_type，目标检查仍可 `CONSISTENT`（M-01）；增加一个错误字段反而使结论从 INDETERMINATE 恢复为 CONSISTENT，直接违反只降不升。
0034| 2. 未终止引号吞并后续有效记录，被吞记录所属 symbol 的冲突数据消失，session 误判 `CONSISTENT`（对照组为 `CONFIRMED_INCONSISTENCY`，M-02）。
0035| 3. 同日两条冲突日线时 session 结论由文件顺序决定 `CONSISTENT` 或 `CONFIRMED_INCONSISTENCY`，被删日线未传播至 session 检查（M-03）。
0036| 4. ragged 行多出的前导单元格使被删价格行被误归属到其他 symbol（或日期被移出窗口），拆股检查误判 `CONSISTENT`（M-08）。
0037| 
0038| 按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。修复须另开全新会话（任务卡纪律），优先级见 §7。
0039| 
0040| ## 3. 逐条裁定核实（21 条）
0041| 
0042| 协调员核实结论与 Astra 一致（16 FIXED / 5 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 Astra 明示规则：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 M 项（N-15→M-03）；同一归属/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回归用例名见 `astra_final_round3.md` §1，此处记协调员核实方式。
0043| 
0044| | ID | 裁定 | 协调员核实 |
0045| |---|---|---|
0046| | R-04 | **PARTIALLY_FIXED** | 直接路径（缺标签、日历无效、空 symbol）已修复；多畸形字段（M-01）与吞行（M-02）仍可绕过保守归属，双复现确认 |
0047| | R-05 | **PARTIALLY_FIXED** | 区间传播与合成组已实现；归属不可靠时仍误归属（M-01/M-08），且缺 symbol 时区间外误降级（M-05） |
0048| | R-11 | FIXED | 读码 + 探针 P5：三文件同名、字面名含角色前缀均唯一映射；每个 RowRef 恰解析到一个 manifest 条目 |
0049| | R-14 | FIXED | 读码：三码集互斥、枚举测试 fail-closed。负量词法分类另计 M-10（P2，不推翻分级架构） |
0050| | R-18 | FIXED | 读码 + parity 四项现算对照确认为 oracle 现算 vs TS；droppedRows 不在 oracle 证明范围内（§6 观察） |
0051| | R-21 | FIXED | 读码：per-role 代次共享、过期读取不提交不清标记；五种交错静态追踪无误。e2e flow 11 双向并发覆盖不足（观察） |
0052| | N-01 | FIXED | 读码 `clusterCashDropped` 区间并集；探针与 Astra 矩阵 05 均双成员 INDETERMINATE 且引用同一被删行 |
0053| | N-02 | **PARTIALLY_FIXED** | R2 双变体已修复（探针 P7 通过）；多错误字段与 ragged 错位仍误归属（M-01、M-08） |
0054| | N-03 | FIXED | 读码：合成组 actionRefs 回退被删行；报告结构校验通过（探针 P4a 附带验证） |
0055| | N-04 | FIXED | 读码：三确认分支共用 `confirm()`，UNKNOWN 统一降 SUSPECTED（distribution-audit.ts:300-335） |
0056| | N-05 | FIXED | 同 R-11；探针 P5 含 validation 锚定到 intraday 身份的断言 |
0057| | N-06 | FIXED | 读码：整数解析失败 INVALID_NUMBER；已解析域违反保留确定性码。带符号整数另计 M-10 |
0058| | N-07 | FIXED | 读码：missingAmount 使理论乘数 undefined 并断链。被删价格行区间的累计链另计 M-09（P3） |
0059| | N-08 | FIXED | 读码：三条件分离标准已明示于注释与字典，阴性/阳性双测在位 |
0060| | N-09 | FIXED | 同 R-18；oracle 不读 expected、不调 TS，fixture.json 仅供声明配置 |
0061| | N-10 | FIXED | 同 R-21 |
0062| | N-11 | **PARTIALLY_FIXED** | 尾随畸形引号恢复已修复（探针 P4b）；未终止引号吞行（M-02）与多错误字段（M-01）未覆盖 |
0063| | N-12 | FIXED | 读码：文案区分 rendered/matching/total（Findings.tsx:100-102）；e2e flow 12 绿 |
0064| | N-13 | FIXED | 读码 + 探针 P3d：区间内被删拆股使分配 INDETERMINATE；prevRow 同日边界不误降级 |
0065| | N-14 | **PARTIALLY_FIXED** | 普通拼写错误双通道已覆盖；畸形 action_type 作第二错误字段时被误认已知现金类型（M-01 变体 B） |
0066| | N-15 | FIXED | 探针 P3a/P3b/P6/P8/P9：满窗位移、短窗补入、验证通道、CONFIRMED→SUSPECTED 双向降级均正确。日线→session 通道遗漏另计 M-03 |
0067| 
0068| FIX2_REPORT §5 五项偏离复核（协调员与 Astra 一致）：① 未识别类型扩大至拆股窗口——接受（方向保守）；② 理论链断裂扩展——接受；③ tokenizer 错误字段保守归属——原则接受、实现不完整（M-01/M-02/M-08 即其反例）；④ 分配区间含端点——接受；⑤ PARSE_STRUCTURE_MISMATCH 移除——接受。
0069| 
0070| ## 4. droppedRows 传播矩阵抽查汇总
0071| 
0072| Astra 20 组组合 + 协调员 19 项探针，覆盖：被删来源（价格/现金/拆股/未识别类型/intraday）× 检查（拆股记录型/无记录假设/分配/session/validation）× 归属（齐全/仅 symbol/均不可提取）× 原因（坏标签、坏时间戳、非数值、金额缺失、未识别 action_type、未终止引号、超限、重复键、OHLC 矛盾）。
0073| 
0074| **正确（抽查通过）**：满窗位移（首行前/末行后不误降级）、短窗补入、相邻拆股隔离界、区间联合传播、被删拆股开闭区间 (prevDate, exRowDate]、prevRow 同日不误降级、区间外现金行不影响区间内结论、CONFIRMED→SUSPECTED 与 CONSISTENT→INDETERMINATE 双向降级、解析/验证两通道等价传播（INVALID_NUMBER 与 INVALID_OHLC/DUPLICATE 均达拆股与分配）、跨 symbol 隔离、不可归属行动行全 symbol 保守降级、被删日线缺失时 session INDETERMINATE、降级证据引用被删行且 missingEvidence 明示。
0075| 
0076| **错误**：M-01（矩阵 15）、M-02（矩阵 16）、M-03（矩阵 17）、M-05（边界专项 B 两行）、M-08（协调员探针 P1a/P1b）。系统级「只降不升」不变量在降级函数层面成立（`downgradeForDroppedRows` 正确），但 M-01/M-02/M-03/M-08 使被删事实根本未进入目标检查，不变量在系统层面不成立。
0077| 
0078| ## 5. 新发现明细
0079| 
0080| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r3_astra_run.txt`（M-01–M-07、M-10）与 `repro_r3_coordinator_run.txt`（M-08、M-09）。
0081| 
0082| ### 5.1 M-01 同一记录多个畸形字段，后续错误字段仍被当作可靠身份（Astra）
0083| 
0084| - **严重度**：P0｜**状态**：CONFIRMED（双变体复现）
0085| - **位置**：`src/io/csv.ts:167-180`（`error ??=` 只保留首个错误）、`csv.ts:446-462`（reliable() 只排除单个 fieldIndex）
0086| - **问题**：tokenizer 每条记录只保存第一个错误的 fieldIndex；归属判断只排除该索引。第二个畸形字段的恢复值（如 `"Y"z`→`Yz`、`"cash_"dividend`→`cash_dividend`）被认作可靠 symbol/action_type。
0087| - **触发 A**（session）：intraday 含 note 首列，行 `"a"b,"Y"z,...` → 被删行归属 Yz，X 的 session 仍 `CONSISTENT` 且不引用该行。
0088| - **触发 B**（拆股）：actions 行 `"X"z,2026-03-10,"cash_"dividend,2,,` → action_type 被认作已知现金类型，拆股检查排除该行 → `CONSISTENT`（仅保留一个错误字段时为 INDETERMINATE——多一个错误反而升级结论）。
0089| - **期望**（§6.2、§6.4、§6.5、§7.4、计划 §0）：全部畸形字段均不可靠；归属按完整不可靠字段集判定。
0090| - **复现**：`repro-r3-astra.test.ts` M-01 ×2。
0091| - **修复方向**：tokenizer 保存全部不可靠字段索引（及未终止引号的不可提取起始索引），noteDropped 按集合判定；补 symbol/date/action_type 分别作第二错误字段的回归。
0092| 
0093| ### 5.2 M-02 未终止引号吞并后续有效记录（Astra）
0094| 
0095| - **严重度**：P0｜**状态**：CONFIRMED（复现，含对照组）
0096| - **位置**：`src/io/csv.ts:147-172`（未闭合时 index=length）、`csv.ts:446-462`
0097| - **问题**：未终止引号把文件尾部全部吞入该字段；被吞的后续记录不产生任何 droppedRow。droppedRow 本身按引号前字段归属（Y/03-10），被吞内容可能属于其他 symbol/日期却无任何传播。
0098| - **触发**：X 日线 50；intraday 依次 X bar 50、Y 行 `"bad` 未终止、X bar 70。X session `CONSISTENT`；删去 Y 行的对照为 `CONFIRMED_INCONSISTENCY`。
0099| - **期望**（§6.4、§6.5、§7.4、N-11 裁定）：无法无歧义恢复记录边界时，未解析尾部作为归属不明的输入缺失传播，禁止据此确认一致。
0100| - **复现**：`repro-r3-astra.test.ts` M-02。
0101| - **修复方向**：确认 EOF 未闭合后，未终止记录的归属一律按不可归属处理（或尾部单独生成归属不明 droppedRow）；补「未终止引号后接同/异 symbol 有效记录」回归。
0102| 
0103| ### 5.3 M-03 被删日线未传播至 session 检查（Astra）
0104| 
0105| - **严重度**：P0｜**状态**：CONFIRMED（双顺序复现）
0106| - **位置**：`src/core/audit.ts:151`（checkSessions 只收 droppedIntraday）；`src/core/session-audit.ts:423-476`
0107| - **问题**：Worker 已构造 droppedPrices 并传给拆股/分配，但 session 检查未接收。同一 (symbol,date) 两条冲突日线时，验证保留首条、删除次条；session 对照基准随文件顺序翻转。
0108| - **触发**：日线 50 与 70 同日冲突 + intraday 50。50 在前 → session `CONSISTENT`；70 在前 → `CONFIRMED_INCONSISTENCY`。两次均无被删日线引用。
0109| - **期望**（§6.4、§6.5、计划 §0）：同日竞争日线使对照基准不可靠，session 降 `INDETERMINATE` 并引用被删日线。fix-2 裁定列举价格传播时未列 session，属跨检查遗漏。
````

