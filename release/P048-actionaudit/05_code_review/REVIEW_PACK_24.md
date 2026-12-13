## evidence/review/astra_output_round12.txt (part 3/3)
SHA-256: 3aa11522021e7da54fb23d2cbf03707882b25c23bbb94c26996130eae60ef2e2
Bytes: 196459
Lines: 2853
Part: 3/3, lines 2827-2853

````text
2827| | Decision | Result |
2828| |---|---|
2829| | Original R11 regressions | All green |
2830| | Per-item verdicts | 8 fixed, 2 partially fixed |
2831| | New P0 | 0 |
2832| | New P1 | 1 |
2833| | New P2 | 1 |
2834| | New P3 | 1 |
2835| | T014 release freeze | **NO-GO** |
2836| 
2837| C-01 independently prevents satisfying the P0/P1 zero requirement. C-02 and C-03 should be addressed alongside it.
2838| 
2839| The recommended correction is to keep the window statistic, anchor observation, and first-trading-day interval distinct throughout evidence construction.
2840| 
2841| ### Reproduction artifacts
2842| 
2843| - [Round 12 behavioral probes](evidence/review/r12.test.ts)
2844| - [Round 12 Vitest configuration](evidence/review/vitest.r12.config.ts)
2845| 
2846| Run locally with:
2847| 
2848| ```bash
2849| node_modules/.bin/vitest run \
2850|   --config evidence/review/vitest.r12.config.ts
2851| ```
2852| 
2853| Current reproducible result: **15 tests, 12 passed, 3 failed, exit 1**. The three failures correspond to C-01, C-02 and C-03.
````

## evidence/review/astra_output_round13.txt (part 1/2)
SHA-256: f49f75dbccd1364a94dfa081c9f9a53befb8b908f8fa4963ea10af0c087be4de
Bytes: 174891
Lines: 2636
Part: 1/2, lines 1-1499

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r13
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26ee2-ca13-7d11-bb16-b6806f5e00f8
0011| --------
0012| user
0013| This is an authorized defensive code review of our own open-source project ActionAudit before public release. It is read-only local analysis of the source in this workspace. Do not develop any tooling for unauthorized use and do not contact any live system. Reproduction steps, where needed, are local behavioral tests run against the local code only. The goal is to verify correctness and evidence quality so issues can be fixed before release.
0014| 
0015| You are the round 13 targeted re-reviewer for P048 ActionAudit (T013). The workspace is the current directory (commit 1e52bcb, branch p048-r13). Read these first: 05_code_review/REVIEW_REPORT_R12.md, 05_code_review/FIX12_REPORT.md, and the last two sections of 00_control/BUILD_LOG.md (fix-12 rulings and merge record). fix-12 (commits 7f0e6a9, 5cfda18) claims to fix C-01..C-04 from round 12.
0016| 
0017| ## Task 1 — Per-item verdicts (6 items)
0018| Give a verdict for each of C-01..C-04 and the two R12 PARTIAL items D-05, K-03: FIXED / PARTIALLY_FIXED / NOT_FIXED. Each verdict must cite code evidence (file:line) and the regression test location (test file + test name). Verdict standard (same as rounds 5-12): if the original defect is fixed but a new independent channel omission exists, keep FIXED and report the new channel as a new finding; if the same contract still has a direct counterexample, mark PARTIALLY_FIXED. Judge C-items by their original R12 trigger plus the same contract; judge D-05 by the contract that a ratio whose measurement interval spans dropped price rows must not be labeled single-day; judge K-03 by the full evidence-provability contract (no evidence statement may assert more than the inputs prove; same-finding evidence must not contradict itself).
0019| 
0020| ## Task 2 — Per-leg scoring criterion ruling (FIX12_REPORT section 5 item 2)
0021| fix-12 added legIsSplitLike (src/core/split-audit.ts): a leg is labeled split-like when its ratio is closer in log space to its nearest frozen candidate than to 1.0 (no jump). No 8% relative tolerance is overlaid, so a 2.5 leg (relative residual 16.7% against candidate 3) is labeled split-like, while 0.909 and 1.2 legs are neutral. Rule on: (a) does this criterion support the categorical qualitative claim "split-like ratio" for a leg, or does the claim exceed what the criterion proves — note that everywhere else the product defines split-like matching through withinRelativeTolerance at priceTolerancePct 8% (window gate, alternative-factor match, side checks), while the combined-jump gate uses the closer-than-no-jump test only as a veto layered under the tolerance-gated window ratio, never as a labeling rule; (b) is a tolerance overlay required for leg labeling, and if so at what severity do you rate the current band (legs closer to a candidate than to 1.0 but more than 8% away from that candidate, e.g. leg ratios near 1.42, 1.5, 2.5, 7.07)? (c) consistency with the combined gate criterion: the combined gate compares against the window candidate, the leg test against the leg's own nearest candidate, which may differ from the window candidate named in the text bracket — does the text misattribute the leg's split-like quality to the window candidate? Probe boundary legs with local behavioral tests (e.g. 1.2, 1.42, 1.5, 2.5, 7.07, and a reverse-direction leg below 1) in merged and single-anchor shapes. Cite file:line evidence.
0022| 
0023| ## Task 3 — Three-quantity distinction spot checks
0024| The fix-12 general rule: window statistics (median ratios), anchor observations (single-day actual ratios), and interval quantities (first-day intervals, combined ratios) must be strictly distinguished in hypothesis text. Check each point and report pass/fail with file:line evidence; report any failure as a new finding:
0025| 1. All hypothesis text generation points (single-anchor, merged, recorded, check-only): window ratios are presented only as window statistics and never dated as a day's actual move; dated moves use anchor observations only. Include the equal-values case (anchor ratio equals window ratio) and the gap / no-gap variants.
0026| 2. Window-range bracket completeness: the no-record text bracket states the window start and end dates — verify they equal the first pre-window row date and last post-window row date actually used for the medians in both builders (anchorWindows slices, neighbor ex-date filtering on the recorded path), and whether the recorded-path and check-only texts present window-median ratios without any window range — judge whether that omission is a defect, and at what severity, given the evidence rowRefs.
0027| 3. Single-day label by measurement interval, endpoint convention: the recorded-path label now uses gapDroppedPriceRows(previous.date, current.date, includeStart=false). Check boundary shapes: dropped row dated exactly on previous.date; dropped row dated exactly on current.date; dropped row before the ex-date but inside the measurement interval; dropped row exactly on the ex-date; unreliable-date (possible-set) rows; previous.date equal to current.date. The first-day statement interval (ex-date based) must remain separate and correct in each shape.
0028| 4. Zero-median withheld-plus-explicit wording vs the D-01 ruling: checkSplitWindow no longer generates expectedPostClose when the pre median is zero, and the check text states no expected value can be judged. Check consistency across all zero-median presentation points: recorded text, check text, missingEvidence sentences, the common-basis disclosure flag in pre-only zero-pre and zero-pre-with-post shapes, zero post-median symmetric case, and any other presented value derived from a zero median (volume side included).
0029| 5. Same-finding mutually exclusive evidence scan: scan findings produced in your probes for contradictory statements (dated move vs anchor evidence, leg labels vs candidate bracket, window ratio vs window range, single-day label vs first-day statement, presented values vs withheld claims).
0030| 6. Conclusion conservativeness: no fix-12 change strengthens any conclusion; wrong CONFIRMED remains impossible in your probes.
0031| 
0032| ## Task 4 — Regression spot checks
0033| 1. AA-01..AA-08 exact conclusion sets unchanged (run npm run verify:fixtures; report result).
0034| 2. repro-r12 migrated sets still green: tests/unit/repro-r12-coordinator.test.ts (26 items) and tests/unit/repro-r12-astra.test.ts (15 items) — run the unit tests and confirm counts (684 total expected). Verify both migrations are byte-identical to evidence/review/repro-r12-coordinator.test.ts and evidence/review/r12.test.ts (cmp).
0035| 3. Deterministic serialization: run the audit twice on the same input (or rely on existing determinism tests) and confirm byte-identical output; leg ordering, gap-row listing order, and the new window-range bracket must be deterministic.
0036| 4. Performance gate proving power: inspect the e2e perf assertions (limits, min-of-3, manifest row counts, planted-anomaly assertions) and confirm they were not weakened by fix-12 (verify via git diff fe698e0..1e52bcb --stat that perf specs were untouched).
0037| Also verify FIX12_REPORT section 4's two assertion rewrites (fix10-regressions and repro-r10-coordinator expectedPostClose expectations) via git diff: each rewritten assertion must still pin the same contract point under the new withheld contract.
0038| 
0039| ## Output format
0040| 1. Per-item verdict table (6 rows: ID, verdict, code evidence file:line, regression test location).
0041| 2. Per-leg criterion ruling (with probe evidence).
0042| 3. Three-quantity spot-check results (6 points, pass/fail + evidence).
0043| 4. Regression spot-check results (4 points + assertion-rewrite verification + migration byte checks).
0044| 5. New findings B-01, B-02, ... each with: severity P0-P3, file:line, trigger scenario, expected behavior citing spec section (PROJECT_BOOK sections as cited in prior rounds), and a local behavioral test description that reproduces it. Severity guide: P0 = wrong CONFIRMED/CONSISTENT or conclusion strengthened beyond proof; P1 = evidence statement contradicted by inputs or same-report self-contradiction; P2 = disclosure/attribution/presentation overstatement with conservative conclusion; P3 = wording precision.
0045| 6. Overall verdict: P0/P1 counts and whether the candidate may enter release freeze (T014). P0/P1 = 0 is required for freeze.
0046| 
0047| Write any probe tests you create under evidence/review/ (e.g. r13.test.ts with a vitest config) and run them; report exact pass/fail counts. Do not modify product source. Run the gates you need (typecheck, unit tests) and report exit codes. Environment: npm_config_cache=~/workspace/tmp-cache/npm, TMPDIR=~/workspace/tmp-cache/tmp, PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright.
0048| 
0049| codex
0050| I’ll read the round 12 reports and rulings first, then run the local gates and add probes under `evidence/review/`. I’ll leave product source untouched.
0051| exec
0052| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; wc -l 05_code_review/{REVIEW_REPORT_R12,FIX12_REPORT}.md; grep -E '"'^#|PROJECT_BOOK|§'"' 05_code_review/REVIEW_REPORT_R12.md; cat 05_code_review/FIX12_REPORT.md; tail -24 00_control/BUILD_LOG.md" in /home/hatch/workspace/p048-establishment-r13
0053|  succeeded in 0ms:
0054|   143 05_code_review/REVIEW_REPORT_R12.md
0055|    60 05_code_review/FIX12_REPORT.md
0056|   203 total
0057| # P048 ActionAudit — T013 定向复审报告（Round 12）
0058| ## 1. 元信息
0059| | 规格依据 | `PROJECT_BOOK.md` §6.2、§6.3、§7.4、§8.2、§11（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如实记录此限制）；round 11 报告 `05_code_review/REVIEW_REPORT_R11.md`、修复报告 `05_code_review/FIX11_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0060| **核实方法**：Astra 完成 10 条逐条裁定、D-01 口径裁量、同 finding 自洽 7 点抽查、回归 4 点抽查与 15 项新探针。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了独立本地行为测试复现（断言规格正确行为，失败即复现缺陷）：C-01–C-03 均经复现确认，另以探针发现并复现 C-04（零 pre 中位数无锚点时 check 文本无限定呈现 expected post 中位数 0），无 REJECTED。协调员独立核实：repro-r11 协调员迁移逐字节一致（cmp）、Astra 迁移仅一行类型修正（`repro-r11-astra.test.ts:153` 两处 `!`）；FIX11 §4 唯一断言改写（fix10-regressions 零中位数句）强度增强；`git diff 280b90b..1b09a5f --stat` 确认 perf 规格未被 fix-11 触及。
0061| ## 2. 总评：不可进入发布冻结（NO-GO）
0062| **阻断发布的直接理由**（已复现的证据过强，非推测）：单锚点无记录跳变中，前收盘 106、锚点收盘 25（实际幸存行比值 4.24），假设文本称「X close moved by a split-like ratio of 4 on 2026-03-11」——4 是窗口中位数比值（100/25），当日实际移动比值为 4.24，且同 finding 新增的 SINGLE_DAY_RATIO 证据正呈现 4.24；定日移动陈述被输入与同 finding 证据直接证伪（C-01）。按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R11 P0=0/P1×3 → R12 P0=0/P1×1；P1 残余为假设文本把窗口统计量当作定日观测的最后一层混淆，结论保守性全程未破（错误 CONFIRMED 仍为 0）。修复须另开全新会话（任务卡纪律），优先级见 §7。
0063| ## 3. D-01 口径裁量（FIX11 §5①）
0064| **(b) withheld 不必要。** 保留算术值并明示不可用于因子推断，与 R11 §6.1 第一方案一致，且比 withheld 保留了更多可核查信息（中位数商数本身可由读者复算）；自洽要求的是表述一致而非数值消失。
0065| ## 4. 逐条裁定核实（10 条）
0066| | D-01 | FIXED | 读码记录文本零比值限定句（evidence.ts:103-111）、双侧 cannot-be-judged 句（split-audit.ts:602-607）、检查侧 withheld（:505-507）；协调员 P1/P2/P18 通过（记录/零 post 对称/零比值+间隙组合）。口径裁量见 §3；check 文本 expected 通道另计 C-04 |
0067| | K-03 | **PARTIALLY_FIXED** | 门禁行集与公式可证性全域无新缺口（§5 矩阵）；证据陈述可证性仍有直接反例（C-01 定日移动被输入证伪、C-02 逐腿定性超出证明、C-03 标签区间错位、C-04 派生值无限定呈现） |
0068| FIX11_REPORT §4 唯一断言改写复核（协调员 git diff 独立核实）：fix10-regressions 零中位数期望句改 cannot-be-judged 形 + 新增「not a usable price observation」断言，仍钉同一子句且强度增强。§5 五项偏离：① D-01 呈现口径——裁量接受（§3），check 通道残余另计 C-04；② Astra 迁移一行类型修正——接受（diff 核实仅 `endpoints[0]!`/`[1]!` 两处非空断言，断言零改动）；③ D-06 单锚点证据新增——接受（P19/P20 确认间隙非空才发、rowRefs 含间隙行）；④ e2e perf 负载噪声——接受（本轮 e2e 首跑 18/18）；⑤ Codex 沙箱 EPERM——本轮 Astra 同现，授权重跑全绿，接受。
0069| ## 5. 同 finding 自洽抽查与回归抽查
0070| ## 6. 新发现明细
0071| ### 6.1 C-01 单锚点假设把窗口中位数比值定日为当日实际移动（Astra，协调员复现并扩展作用域）
0072| - **期望**（§6.2、§7.4、K-03 契约）：定日移动使用锚点实际比值（prev 幸存收盘 → 锚点收盘），窗口中位数比值单独标识为窗口结果（如多锚点文本的 combined window ratio 形）；两值相等时现有句式可保留。
0073| ### 6.2 C-02 合并逐腿文本把未经逐腿评分的腿一律称 split-like（Astra，协调员复现）
0074| - **期望**（§6.2、§7.4）：逐腿使用中性措辞（observed close ratio），split-like 定性只用于实际评分的层级（窗口/组合）；或逐腿评分后才予定性。
0075| ### 6.3 C-03 记录比值在删行位于 ex-date 之前时仍称 single-day（Astra，协调员复现）
0076| - **期望**（§7.4、D-05 裁定）：记录比值标签按 previous.date→current.date 区间内的删行判定；首日陈述区间不变。
0077| ### 6.4 C-04 零 pre 中位数无锚点时 check 文本无限定呈现 expected post 中位数 0（协调员）
0078| - **期望**（§7.4、D-01 裁量）：pre 中位数为零时 expected 值或 withheld、或带不可推断限定呈现，与记录文本同口径。
0079| ## 7. 已查无发现项（避免误报）
0080| 以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §3/§4 与协调员对照组）：
0081| - **非缺陷观察（不计 C 项）**：perf 植入异常断言只要求拆股 finding 可见、不核对植入事件身份/状态——既有限制未退化（Astra 记录，属门禁加强候选非缺陷）；规格原文不在工作树，§8.2 零分子规则沿 R11 裁定按保守有效性决定记录。
0082| ## 8. 修复优先级建议（供修复会话，T013 复审不改源码）
0083| ## 9. 证据索引
0084| # P048 ActionAudit — T013 fix-12 修复报告
0085| 
0086| ## 1. 元信息
0087| 
0088| | 项 | 内容 |
0089| |---|---|
0090| | 基线 | `fe698e0`（分支 `p048-fix12`；R12 NO-GO：P0=0、P1×1、P2×1、P3×2，C-01–C-04） |
0091| | 修复 commit | fix12-1 `7f0e6a9`（C-01/C-02）；fix12-2（C-03/C-04 + repro 迁移 + 本报告，SHA 见 git log） |
0092| | 施工方式 | 编码重活走 Codex `gpt-6.2-sol`（`codex-0.177.3`，显式 --model、stdin `-`、仅 --approve-for-me，提示词含授权防御性修复说明）；两组均单次 exit 0，**无额度失败**、无 cybersecurity-risk flag 拦截（fix12-1 34,841 tokens；fix12-2 35,475 tokens）。施工员逐组亲自读 diff 复核并复跑全部命令；fix12-1 窗口范围的括注位置由施工员做一处对齐小改（见 §5①）；repro 迁移与 fix12 回归由施工员亲自完成 |
0093| | fail-before | 协调员 repro：5 failed / 21 passed（26 项，P3=C-04、P23/P24=C-01、P25=C-02、P26=C-03）；Astra 探针：3 failed / 12 passed（15 项），与 R12 报告一致 |
0094| | 结论状态 | 全程未改任何结论/状态判定；AA fixture 期望未动；规格原文（`~/workspace/verify/p048/`）未动 |
0095| 
0096| 总则执行：窗口统计量（中位数比值）、锚点观测（单日实际比值）、区间量（首日区间/组合比值）三类量在假设文本中严格区分——窗口比值只作窗口归属并标明窗口范围，定日移动只由锚点观测陈述，逐腿定性只对经逐腿评分的腿成立，single-day 标签按测量区间判定。
0097| 
0098| ## 2. 逐条修复说明
0099| 
0100| ### fix12-1（`7f0e6a9`）
0101| 
0102| - **C-01（P1）单锚点定日改用锚点比值**：`splitNoRecordHypothesisText` 单腿时定日移动改述锚点观测（`legs[0].ratio` 定于 `legs[0].date`，如「split-like ratio of 4.24 on 2026-03-11」），窗口中位数比值另述为窗口统计量（「a window-median ratio of 4」）并在括注标明窗口范围（`window {windowStartDate} to {windowEndDate}`，两端为实际参与计算的 pre 首行与 post 末行日期，`SplitHypothesis` 新增两字段、双 builder 填充）。多腿的 combined window ratio 同样带窗口范围括注。间隙与无间隙变体同路覆盖；两值相等时定日句仍为锚点比值（数值相同、归属可辨），既有「split-like ratio of 4 on 2026-03-10」钉死断言保持。P23/P24 与 Astra C-01 探针转绿。
0103| - **C-02（P2）逐腿评分决定定性**：`legs` 新增 `splitLike` 字段，由新函数 `legIsSplitLike` 逐腿评分——腿比值在 log 空间离最近冻结候选比离无跳变（1.0）更近（`selectSplitCandidate(ratio).logResidual < logResidual(ratio, 1)`），与既有组合跳变门禁同一判据逐腿施加。评分通过的腿称 split-like（2、2.5、4.4、4.24 均通过），未通过的腿改中性措辞「a close ratio」（0.909、1.2）。split-like 定性自此只出现在经评分的层级：逐腿（评分通过时）与窗口/组合层（窗口比值经容差评分）。P25 与 Astra C-02 探针转绿；P4/P5/P21 逐腿定日断言零改写保持。
0104| 
0105| ### fix12-2
0106| 
0107| - **C-03（P3）single-day 标签按测量区间**：`buildRecordedHypothesis` 新增 `measurementGapDroppedPrices`，以锚点测量区间（previous.date → current.date，`gapDroppedPriceRows(..., false)`）计算；`splitRecordHypothesisText` 的 ratioLabel 改由测量集决定。首日陈述继续用 ex-date 区间集（`gapDroppedPrices` 未动），两区间分离。删行在 ex-date 之前、恰在 ex-date、ex-date 之后、以及 unknown-attribution 行可能落在测量区间内四形均判 surviving-row；删行恰在 previous 幸存日（端点日）不跨测量区间、保持 single-day（回归钉死）。P26 与 Astra C-03 探针转绿。
0108| - **C-04（P3）零 pre 中位数 expected withheld + 明示**：`checkSplitWindow` 在 pre 中位数为零时不生成 `expectedPostClose`（披露标志的 expected 分支随之收窄：pre-only 零中位数无派生呈现、不披露；有 post 时披露仍由 post 分支成立）；`splitCheckHypothesisText` 在零 pre 中位数时改述明示句「no expected post-split median close can be judged because the pre-split median close is 0 and is not a usable price observation」，与记录文本同口径。P3 转绿。
0109| 
0110| ## 3. repro 迁移与新增回归
0111| 
0112| - `tests/unit/repro-r12-coordinator.test.ts`：与 `evidence/review/repro-r12-coordinator.test.ts` **逐字节一致**（cmp 核实），26/26。
0113| - `tests/unit/repro-r12-astra.test.ts`：与 `evidence/review/r12.test.ts` **逐字节一致**（cmp 核实，本轮无需类型修正），15/15。
0114| - `tests/unit/fix12-regressions.test.ts`（施工员新增 8 项）：C-01 两值相等时锚点定日 + 窗口范围、4.24 无间隙定日与窗口分离；C-02 腿 1.2 中性/3.333 split-like、4.4 腿评分通过；C-03 unknown 行测量区间 surviving-row 且首日仍已证、删行在 previous 日保持 single-day；C-04 SPLIT_ADJUSTED 零 pre withheld + 明示句、pre-only 零 pre 无派生呈现且不披露。
0115| 
0116| ## 4. 断言改写清单
0117| 
0118| 1. `tests/unit/fix10-regressions.test.ts:316`：零 pre 中位数时 `expectedPostClose` 期望由 `'0'` 改为 `toBeUndefined()`（C-04 withheld 契约的必然结果）；零 post 侧 `'50'` 不变。强度不变：仍钉同一内部契约点，改钉新契约。
0119| 2. `tests/unit/repro-r10-coordinator.test.ts:188`：`expect(check.expectedPostClose).toBeDefined()` 改为 `toBeUndefined()`（同上）；该测试的披露断言（X-02 本旨）不变且仍通过（post 分支使披露标志成立）。
0120| 3. 除上外既有断言零改写（fix12-1 后 635/635 原样通过；fix12-2 后 684 = 635 + 迁移 41 + fix12 回归 8）。
0121| 
0122| ## 5. 偏离清单（请协调员/R13 裁量）
0123| 
0124| 1. **窗口范围括注位置（施工员对齐小改）**：Codex 首版把「over the window … to …」接在比值之后，Astra 探针 `three dates and leg observations` 钉死「combined window ratio of 10 (」子串而失败。施工员把窗口范围移入括注首位（`(window {start} to {end}; candidate …)`），比值后直接跟括注，Astra 断言零改写转绿；窗口统计属性与范围信息不减。
0125| 2. **逐腿评分判据**：采用「离最近冻结候选比离无跳变更近」（组合门禁同判据），未叠加 8% 容差——2.5 腿离最近候选 3 的相对残差 16.7% 超容差，若叠加容差则 P5/fix11 钉死断言须改写；现判据下 2.5 与 4.4 为 split-like、0.909 与 1.2 为中性。判据为真实逐腿评分（最近候选 log 残差比较），非无条件定性；请 R13 裁量此判据强度。
0126| 3. **C-04 采用 withheld + 明示双措**：R12 §6.4 方向为二选一；任务简报要求「加不可判定明示」，实现同时 withheld 数值（P3 钉死不得呈现「expected post-split median close 0」子串，单纯加限定保留数值形无法转绿 P3）。内部 `expectedPostClose` 一并 withheld，故有 §4 两处断言改写。
0127| 4. **C-03 测量区间端点约定**：`gapDroppedPriceRows(..., includeStart=false)`，与合并路径 anchorGap 同约定——删行恰在 previous 幸存日或 current 日（端点日）不算跨测量区间。unknown-attribution 行在测量区间非空时计入 possible 集（标签 surviving-row），与 D-05/D-06 既有口径一致。
0128| 5. **Codex 沙箱 EPERM**：两组 Codex 沙箱内 Python oracle 子进程被拦（23 项失败均为 spawnSync python3 EPERM，同 fix-4..11 口径）；施工员本机全部命令亲自复跑全绿，无变通入仓。
0129| 
0130| ## 6. 门禁结果（施工员亲自复跑，日志 `evidence/test_logs/FIX12-1-gates.txt`、`FIX12-2-gates.txt`）
0131| 
0132| | 命令 | fix12-1 后 | fix12-2 后 |
0133| |---|---|---|
0134| | repro-r12（协调员） | 24 passed / 2 failed（P3、P26 待 fix12-2，符合预期） | **26/26** |
0135| | r12 Astra 配置 | 14 passed / 1 failed（C-03 待 fix12-2） | **15/15** |
0136| | `npm run typecheck` | exit 0 | exit 0 |
0137| | `npm test` | 55 files / 635 tests 全过 | 58 files / **684 tests** 全过（635 + 迁移 41 + fix12 回归 8） |
0138| | `npm run build` | exit 0 | exit 0 |
0139| | `npm run verify:fixtures` | exit 0 | exit 0 |
0140| | `node scripts/verify-privacy.mjs` | — | exit 0 |
0141| | `npm run test:e2e` | **18/18**（首跑全过） | **18/18**（首跑全过） |
0142| 
0143| 下一步：Astra round 13 定向复审（C-01–C-04 逐条 + 三类量区分抽查）；P0/P1=0 → T014。
0144| 
0145| - R11（commit deb8b85，gpt-6.3-astra 单次 exit 0）：9 条裁定 FIXED 6（E-01/E-02/E-03/E-05/E-06/E-07）/ PARTIAL 3（E-04→D-04、F-04→D-03、K-03）；新发现 D-01–D-07 全部 CONFIRMED：**P0=0、P1×3、P2×2、P3×2**。NO-GO。基线全绿（594 unit、18 e2e 重跑过；首跑被 VM 重启中断已披露）。**E-06 专项裁定：结论变化 SUSPECTED→INDETERMINATE 正确**（零价格中位数不可用于因子推断，与零 post/零量中位数对称、方向保守）；FIX10 §5.1 对 R10 前提误差的记录准确。
0146| - D-01（P1）：零中位数 finding 内假设文本称「ratio is 0」与 missingEvidence「prevents computing」自相矛盾。D-02（P1）：合并假设把组合比值 4 定日到首腿日 03-11（当日实际移动比值 2）。D-07（P1，协调员发现）：幸存行恰在 ex-date 时仍称首个交易日「cannot be proven」，被同证据项自身数据证伪。D-03：仅有 pre 价格时 expected post 中位数呈现无假设披露。D-04：普通金额冲突原因误点名零金额 GBP 行。D-05：记录假设文本仍称跨间隙比值为 single-day。D-06：合并锚点混合间隙说明漏 possible 集。
0147| - **协调员裁定（fix-11）：同 finding 证据自洽终核**——① D-01：假设文本与 missingEvidence 对同一比值的可计算性陈述必须一致（比值不可计算时假设文本不得称 ratio is 0；同步改写 F10:304 断言）；② D-02：合并假设的组合比值定日按实际移动发生日（组合比值不得定日到单腿日；逐腿比值与组合比值分别定日）；③ D-07：幸存行在 ex-date 时首个交易日已证实，不得称 cannot be proven（陈述按证据项自身数据判定）；④ D-03 披露谓词覆盖 expected post 中位数呈现；D-04 冲突点名排除零金额行（零金额不参与冲突）；D-05 记录假设文本间隙改述；D-06 混合间隙说明覆盖 definite+possible 两集。
0148| - fix-11 后 round 12 复审（D 条逐条 + 同 finding 自洽抽查）；P0/P1=0 → T014。
0149| 
0150| ## 2026-12-13 T013 fix-11 完成与合并
0151| 
0152| - fix-11 两 commit：`9d5fb74`（D-01 零中位数自洽、D-02 合并逐腿定日、D-07 空区间守卫）、`f50c078`（D-03 预期中位数披露、D-04 冲突点名排除零行、D-05 surviving-row 改述、D-06 混合间隙双集齐述、repro 迁移 + FIX11_REPORT）。repro-r11 基线 7 failed/12 passed → 19/19 全绿，Astra 配置 27/27；新增 fix11 回归 10 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 635/635（55 files），e2e 18/18。逐 commit 合并（merge 3092ffb、612e894），树一致。
0153| - 断言改写仅 1 处（F10:304 零中位数期望句改 cannot-be-judged 形 + 新增断言，强度增强）。偏离 5 项（FIX11_REPORT §5）协调员接受，重点：D-01 采用 R11 §6.1 第一方案（算术比值 0 保留呈现但明示 cannot be judged as a split factor，未采用 withheld 数值形）——**请 R12 裁量此口径**；Astra 迁移一行类型修正；D-06 单锚点新增 SINGLE_DAY_RATIO 证据；e2e perf 负载噪声重跑过。结论状态全程未变，AA 期望与规格原文未动。
0154| - 下一步：Astra round 12 定向复审（D-01–D-07 + E-04/F-04/K-03 逐条裁定、D-01 口径裁量、同 finding 自洽抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0155| 
0156| ## 2026-12-13 T013 round 12 复审 NO-GO 与 fix-12 裁定
0157| 
0158| - R12（commit 3238100，gpt-6.3-astra 单次 exit 0）：10 条裁定 FIXED 8（D-01/D-02/D-03/D-04/D-06/D-07/E-04/F-04）/ PARTIAL 2（D-05→C-03、K-03）；新发现 C-01–C-04 全部 CONFIRMED：**P0=0、P1×1、P2×1、P3×2**。NO-GO。基线全绿（635 unit、18 e2e 首跑过）。**D-01 口径裁量：接受 fix-11 口径**（算术比值 0 保留呈现但明示 cannot be judged，三者自洽，不需要 withheld）。收敛轨迹 R11 P1×3 → R12 P1×1；结论保守性未破（错误 CONFIRMED 仍为 0）。
0159| - C-01（P1）：单锚点假设把窗口中位数比值定日为当日实际移动（前收盘 106→25 实际 4.24，文本称 ratio of 4 on 该日），被输入与同 finding 新增锚点证据证伪；无间隙变体同样受影响（作用域为单锚点整体）。C-02：合并逐腿文本把未经逐腿评分的腿一律称 split-like（0.909 普通移动腿），定性超出算法证明范围（fix-11 逐腿措辞引入）。C-03：记录比值标签区间错位（删行在 ex-date 之前、锚点测量跨删行时仍称 single-day）。C-04（协调员发现）：零 pre 中位数无锚点时 check 文本无限定呈现「expected post-split median close 0」，未贯彻 D-01 明示标准。
0160| - **协调员裁定（fix-12）：假设文本三类量严格区分**——① 窗口统计量（中位数比值）、锚点观测（单日实际比值）、区间量（首日区间/组合比值）三类不得混同：窗口比值措辞标明窗口统计属性与窗口范围，不得定日为当日实际移动；当日实际移动只由锚点观测陈述。② 逐腿定性只对经逐腿评分的腿成立（未评分腿改中性措辞）。③ single-day 标签按测量区间判定（跨删行即非 single-day，不论删行在 ex-date 前后）。④ D-01 明示标准贯彻到全部中位数呈现点（含无锚点 check 文本）。
0161| - fix-12 后 round 13 复审（C 条逐条 + 三类量区分抽查）；P0/P1=0 → T014。
0162| 
0163| ## 2026-12-13 T013 fix-12 完成与合并
0164| 
0165| - fix-12 两 commit：`7f0e6a9`（C-01 单锚点定日改用锚点比值、窗口比值另述并标窗口起止、C-02 逐腿评分 legIsSplitLike 决定 split-like 定性）、`5cfda18`（C-03 记录标签按锚点测量区间判定、C-04 零 pre 中位数 expectedPostClose withheld + 明示句、repro 迁移 + FIX12_REPORT）。repro-r12 基线协调员 5 failed/21 passed、Astra 3/12 → 26/26、15/15 全绿；新增 fix12 回归 8 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 684/684（58 files），e2e 18/18。逐 commit 合并（merge 387cd85、53d10cd），树一致。
0166| - 断言改写 2 处（均为 C-04 withheld 契约必然结果，强度不变）。偏离 5 项（FIX12_REPORT §5）协调员接受，重点：逐腿评分判据未叠加 8% 容差（2.5 腿相对残差 16.7%，叠加则须改写 P5/fix11 钉死断言；现判据下 2.5/4.4 split-like、0.909/1.2 中性）——**请 R13 裁量此判据**；窗口范围括注位置对齐小改；C-04 withheld+明示双措；C-03 测量区间端点约定。结论状态全程未改，AA 期望与规格原文未动。
0167| - 下一步：Astra round 13 定向复审（C-01–C-04 + D-05/K-03 逐条裁定、逐腿判据裁量、三类量区分抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0168| 
0169| exec
0170| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; git status -sb; git rev-parse --short HEAD; for i in 'run typecheck' test 'run verify:fixtures'; do npm "'$i >/tmp/r13-${i##*} 2>&1; echo "$i $?"; tail -8 /tmp/r13-${i##*}; done' in /home/hatch/workspace/p048-establishment-r13
0171| exec
0172| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; git diff fe698e0..1e52bcb --stat; git diff -U2 fe698e0..1e52bcb -- tests/unit/{fix10-regressions,repro-r10-coordinator}.test.ts; cmp tests/unit/repro-r12-coordinator.test.ts evidence/review/repro-r12-coordinator.test.ts; echo $?; cmp tests/unit/repro-r12-astra.test.ts evidence/review/r12.test.ts; echo $?; cat tests/unit/fix12-regressions.test.ts; ls evidence/review/*12*; ls tests/e2e; find . -name PROJECT_BOOK.md' in /home/hatch/workspace/p048-establishment-r13
0173|  succeeded in 101ms:
0174|  00_control/BUILD_LOG.md                  |   6 +
0175|  00_control/TASK_INDEX.md                 |   2 +-
0176|  05_code_review/FIX12_PROGRESS.md         |  19 ++
0177|  05_code_review/FIX12_REPORT.md           |  60 ++++
0178|  evidence/test_logs/FIX12-1-gates.txt     | 150 +++++++++
0179|  evidence/test_logs/FIX12-2-gates.txt     |  71 ++++
0180|  src/core/evidence.ts                     |  30 +-
0181|  src/core/split-audit.ts                  |  37 +-
0182|  tests/unit/fix10-regressions.test.ts     |   6 +-
0183|  tests/unit/fix12-regressions.test.ts     | 210 ++++++++++++
0184|  tests/unit/repro-r10-coordinator.test.ts |   2 +-
0185|  tests/unit/repro-r12-astra.test.ts       | 137 ++++++++
0186|  tests/unit/repro-r12-coordinator.test.ts | 557 +++++++++++++++++++++++++++++++
0187|  13 files changed, 1270 insertions(+), 17 deletions(-)
0188| diff --git a/tests/unit/fix10-regressions.test.ts b/tests/unit/fix10-regressions.test.ts
0189| index 02f45fb..b4c121e 100644
0190| --- a/tests/unit/fix10-regressions.test.ts
0191| +++ b/tests/unit/fix10-regressions.test.ts
0192| @@ -314,5 +314,9 @@ describe('fix10-2 E-06 unusable recorded split medians', () => {
0193|      expect(check.price.observedRatio).toBeUndefined();
0194|      expect(check.price.supported).toBeUndefined();
0195| -    expect(check.expectedPostClose?.toString()).toBe(zeroSide === 'pre' ? '0' : '50');
0196| +    if (zeroSide === 'pre') {
0197| +      expect(check.expectedPostClose).toBeUndefined();
0198| +    } else {
0199| +      expect(check.expectedPostClose?.toString()).toBe('50');
0200| +    }
0201|      expect(check.conclusion).toBe('INDETERMINATE');
0202|      expect(split.status).toBe('INDETERMINATE');
0203| diff --git a/tests/unit/repro-r10-coordinator.test.ts b/tests/unit/repro-r10-coordinator.test.ts
0204| index f093ec2..8e731a4 100644
0205| --- a/tests/unit/repro-r10-coordinator.test.ts
0206| +++ b/tests/unit/repro-r10-coordinator.test.ts
0207| @@ -186,5 +186,5 @@ describe('R10 coordinator repro: candidate defects (failure = defect reproduced)
0208|      };
0209|      const check = checkSplitEvent(prices, split, CONFIG);
0210| -    expect(check.expectedPostClose).toBeDefined();
0211| +    expect(check.expectedPostClose).toBeUndefined();
0212|      expect(check.price.observedRatio).toBeUndefined();
0213|      const report = coreReport(prices, [split]);
0214| 0
0215| 0
0216| import { describe, expect, it } from 'vitest';
0217| import Decimal from 'decimal.js';
0218| import { runAudit } from '../../src/core/audit';
0219| import { checkSplitEvent } from '../../src/core/split-audit';
0220| import {
0221|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0222| } from '../../src/core/types';
0223| import { handleAuditRequest } from '../../src/worker/audit.worker';
0224| import type { WorkerResponse } from '../../src/worker/protocol';
0225| 
0226| const CONFIG: AuditConfig = {
0227|   ...DEFAULT_AUDIT_CONFIG,
0228|   priceBasis: 'UNADJUSTED',
0229|   volumeBasis: 'UNADJUSTED',
0230|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0231|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0232| };
0233| const EVENT_DATE = '2026-03-10';
0234| const ASSUMPTION = 'assumes a common currency basis';
0235| const SPLIT_ACTION = 'X,2026-03-10,stock_split,,4,1,EUR';
0236| 
0237| async function workerReport(prices: string[], actions: string[]) {
0238|   const encoder = new TextEncoder();
0239|   const responses: WorkerResponse[] = [];
0240|   await handleAuditRequest({
0241|     type: 'AUDIT', requestId: 'fix12', config: CONFIG,
0242|     files: [
0243|       {
0244|         role: 'prices', fileName: 'prices.csv',
0245|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0246|       },
0247|       {
0248|         role: 'actions', fileName: 'actions.csv',
0249|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0250|       },
0251|     ],
0252|   }, (response) => responses.push(response));
0253|   const result = responses.find((response) => response.type === 'RESULT');
0254|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0255|   return result.report;
0256| }
0257| 
0258| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0259|   const value = new Decimal(close);
0260|   return {
0261|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0262|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0263|   };
0264| }
0265| 
0266| function splitRecord(num: bigint, currency: string | undefined): CorporateAction {
0267|   return {
0268|     symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency,
0269|     splitNum: num, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0270|   };
0271| }
0272| 
0273| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0274|   return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
0275| }
0276| 
0277| function splitFinding(report: AuditReport, date = EVENT_DATE) {
0278|   const matches = report.findings.filter((entry) => entry.category === 'SPLIT' && entry.eventDate === date);
0279|   expect(matches).toHaveLength(1);
0280|   return matches[0]!;
0281| }
0282| 
0283| describe('fix12-1 C-01 window statistic vs anchor observation', () => {
0284|   it('equal anchor and window ratios: dated move is the anchor ratio, window ratio carries its window scope', async () => {
0285|     const report = await workerReport([
0286|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0287|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0288|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0289|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0290|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0291|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0292|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0293|     ], []);
0294|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0295|     expect(finding.hypothesis).toContain('X close moved by a split-like ratio of 4 on 2026-03-10');
0296|     expect(finding.hypothesis).toContain('a window-median ratio of 4');
0297|     expect(finding.hypothesis).toContain('(window 2026-03-07 to 2026-03-13;');
0298|     expect(finding.hypothesis).not.toContain('combined window ratio');
0299|   });
0300| 
0301|   it('divergent anchor ratio without a gap dates 4.24 and scopes the window ratio separately', async () => {
0302|     const report = await workerReport([
0303|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0304|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0305|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0306|       'X,2026-03-09,106,106,106,106,106,100,EUR',
0307|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0308|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0309|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0310|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0311|     ], []);
0312|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0313|     expect(finding.hypothesis).toContain('split-like ratio of 4.24 on 2026-03-10');
0314|     expect(finding.hypothesis).toContain('a window-median ratio of 4');
0315|     expect(finding.hypothesis).toContain('(window 2026-03-06 to 2026-03-13;');
0316|     expect(finding.hypothesis).not.toContain('ratio of 4 on');
0317|   });
0318| });
0319| 
0320| describe('fix12-1 C-02 per-leg split-like scoring', () => {
0321|   it('a leg nearer no-jump than any candidate is a close ratio; the scored leg stays split-like', async () => {
0322|     // Legs 120 -> 100 (1.2, nearer 1.0 than candidate 2) and
0323|     // 100 -> 30 (3.333..., nearer candidate 3); window ratio 120/30 = 4.
0324|     const report = await workerReport([
0325|       'X,2026-03-06,120,120,120,120,120,100,EUR',
0326|       'X,2026-03-07,120,120,120,120,120,100,EUR',
0327|       'X,2026-03-08,120,120,120,120,120,100,EUR',
0328|       'X,2026-03-09,120,120,120,120,120,100,EUR',
0329|       'X,2026-03-10,100,100,100,100,100,100,EUR',
0330|       'X,2026-03-11,30,30,30,30,30,400,EUR',
0331|       'X,2026-03-12,30,30,30,30,30,400,EUR',
0332|       'X,2026-03-13,30,30,30,30,30,400,EUR',
0333|       'X,2026-03-14,30,30,30,30,30,400,EUR',
0334|     ], []);
0335|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0336|     expect(finding.hypothesis).toContain('by a close ratio of 1.2 on 2026-03-10');
0337|     expect(finding.hypothesis).toContain('by a further split-like ratio of 3.333');
0338|     expect(finding.hypothesis).toContain('combined window ratio of 4');
0339|     expect(finding.hypothesis).not.toContain('split-like ratio of 1.2');
0340|   });
0341| 
0342|   it('the 4.4 leg of the C-02 trigger scores split-like (nearer candidate 4 than no-jump)', async () => {
0343|     const report = await workerReport([
0344|       'X,2026-03-06,100,100,100,100,100,100,EUR',
0345|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0346|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0347|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0348|       'X,2026-03-10,110,110,110,110,110,100,EUR',
0349|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0350|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0351|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0352|       'X,2026-03-14,25,25,25,25,25,400,EUR',
0353|     ], []);
0354|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0355|     expect(finding.hypothesis).toContain('by a close ratio of 0.909');
0356|     expect(finding.hypothesis).toContain('by a further split-like ratio of 4.4 on 2026-03-11');
0357|     expect(finding.hypothesis).not.toContain('split-like ratio of 0.909');
0358|   });
0359| });
0360| 
0361| describe('fix12-2 C-03 single-day label by measurement interval', () => {
0362|   it('an unknown-attribution dropped row keeps the label surviving-row while the first day stays proven', async () => {
0363|     const report = await workerReport([
0364|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0365|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0366|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0367|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0368|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0369|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0370|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0371|       'X,not-a-date,50,50,50,50,50,200,EUR',
0372|     ], [SPLIT_ACTION]);
0373|     const finding = splitFinding(report);
0374|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'SPLIT.ACTION_RECORD')!;
0375|     expect(record.explanation).toContain('first trading day on or after the ex-date in the price data is 2026-03-10');
0376|     // The measurement interval 2026-03-09 -> 2026-03-10 may contain the
0377|     // unknown-attribution row, so the ratio is not a single-day ratio.
0378|     expect(finding.hypothesis).toContain('surviving-row ratio 4');
0379|     expect(finding.hypothesis).not.toContain('single-day ratio');
0380|   });
0381| 
0382|   it('a dropped row dated on the previous surviving day does not span the measurement interval', async () => {
0383|     const report = await workerReport([
0384|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0385|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0386|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0387|       'X,2026-03-09,100,100,100,bad,100,100,EUR',
0388|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0389|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0390|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0391|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0392|     ], [SPLIT_ACTION]);
0393|     const finding = splitFinding(report);
0394|     expect(finding.hypothesis).toContain('single-day ratio 4');
0395|   });
0396| });
0397| 
0398| describe('fix12-2 C-04 zero pre-median expected value', () => {
0399|   it('SPLIT_ADJUSTED zero pre median: expected withheld with explicit cannot-be-judged clause', () => {
0400|     const prices = [
0401|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0402|       price('2026-03-09', 0, 4, undefined), price('2026-03-10', 50, 5, undefined),
0403|       price('2026-03-11', 50, 6, undefined), price('2026-03-12', 50, 7, undefined),
0404|     ];
0405|     const config = { ...CONFIG, priceBasis: 'SPLIT_ADJUSTED' as const };
0406|     const check = checkSplitEvent(prices, splitRecord(2n, undefined), config);
0407|     expect(check.expectedPostClose).toBeUndefined();
0408|     const finding = splitFinding(coreReport(prices, [splitRecord(2n, undefined)], config));
0409|     expect(finding.hypothesis).toContain('no expected post-split median close can be judged');
0410|     expect(finding.hypothesis).toContain('not a usable price observation');
0411|     expect(finding.hypothesis).not.toContain('expected post-split median close 0');
0412|   });
0413| 
0414|   it('pre-only zero pre median presents no derived value and needs no common-basis disclosure', () => {
0415|     const prices = [
0416|       price('2026-03-07', 0, 2, undefined), price('2026-03-08', 0, 3, undefined),
0417|       price('2026-03-09', 0, 4, undefined),
0418|     ];
0419|     const report = coreReport(prices, [splitRecord(2n, undefined)]);
0420|     const finding = splitFinding(report);
0421|     expect(finding.hypothesis).toContain('no expected post-split median close can be judged');
0422|     expect(finding.hypothesis).not.toContain('expected post-split median close 0');
0423|     expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0424|   });
0425| });
0426| evidence/review/astra_output_round12.txt
0427| evidence/review/astra_prompt_round12.md
0428| evidence/review/e2e_round12.txt
0429| evidence/review/gates_round12.txt
0430| evidence/review/r12.test.ts
0431| evidence/review/r12_astra_run.txt
0432| evidence/review/repro-r12-coordinator.test.ts
0433| evidence/review/repro_r12_coordinator_run.txt
0434| evidence/review/vitest.r12.config.ts
0435| evidence/review/vitest.repro-r12.config.ts
0436| audit-flow.spec.ts
0437| helpers.ts
0438| 
0439| exec
0440| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; cat evidence/review/vitest.r12.config.ts; grep -nE 'anchor|Window|Median|median|Tolerance|logResidual|gapDropped|splitLike|expectedPost|GapDropped|commonBasis' src/core/split-audit.ts; nl -ba src/core/evidence.ts | sed -n '76,165p'; grep -nE 'perf|Math.min|manifest|planted|toBeLess|SPLIT' tests/e2e/audit-flow.spec.ts; grep -nE 'it\\(.P(1 |2 |3 |2[3456])' tests/unit/repro-r12-coordinator.test.ts" in /home/hatch/workspace/p048-establishment-r13
0441|  succeeded in 201ms:
0442| export default {test:{include:['evidence/review/r12.test.ts']}}
0443| 3:  decimalFromBigInt, decimalToString, logResidual, medianDecimal, ratioOrUndefined,
0444| 4:  relativeResidual, withinRelativeTolerance,
0445| 50:interface WindowBounds {
0446| 69:function sortedPriceWindows(
0447| 70:  rows: readonly PriceRow[], exDate: string, bounds: WindowBounds = {},
0448| 74:  // from another split's segment never enter this event's medians, so two
0449| 85:export function priceWindows(rows: readonly PriceRow[], exDate: string): { pre: PriceRow[]; post: PriceRow[] } {
0450| 86:  return sortedPriceWindows([...rows].sort(comparePriceRows), exDate);
0451| 106:  preMedianClose?: Decimal;
0452| 107:  postMedianClose?: Decimal;
0453| 108:  preMedianVolume?: Decimal;
0454| 109:  postMedianVolume?: Decimal;
0455| 114:  expectedPostClose?: Decimal;
0456| 135:function unprovenWindowCurrencyEvidence(
0457| 208:    side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
0458| 215: * fix-2 N-08 ruling): a median-ratio deviation is heuristic evidence
0459| 237:    withinRelativeTolerance(observed, candidate, tolerancePct)
0460| 238:    && !withinRelativeTolerance(candidate, expected, tolerancePct));
0461| 295:  bounds: WindowBounds,
0462| 324:type GapDroppedPrice =
0463| 328:function gapDroppedPriceRows(
0464| 332:  const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
0465| 333:  const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
0466| 349:  rows: readonly GapDroppedPrice[], between = 'between the ex-date and that row',
0467| 390:function droppedWindowEvidence(
0468| 391:  dropped: readonly AffectingDroppedRow[], rowRefs: RowRef[], hasMedians: boolean,
0469| 404:    explanation.push(hasMedians
0470| 406:        ? 'The dropped price input means the window medians were computed from incomplete input.'
0471| 407:        : 'The dropped price input means the window medians may rest on incomplete input.'
0472| 429:function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
0473| 435:      && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
0474| 461:        `The observed median ${label} ratio across the split window; the ${label} basis is `
0475| 473:      ? `The median ${label} ratio is within tolerance for the declared ${side.basis} basis.`
0476| 474:      : `The median ${label} ratio falls outside tolerance for the declared ${side.basis} basis.`,
0477| 479:export function splitWindowCompletenessText(commonCurrencyBasisAssumed: boolean): string {
0478| 486:function checkSplitWindow(
0479| 487:  { pre, post }: ReturnType<typeof priceWindows>, action: ValidSplitAction, config: AuditConfig,
0480| 497:  const currencyEvidence = unprovenWindowCurrencyEvidence(
0481| 501:  const preMedianClose = priceCurrencyBasisProven ? medianDecimal(pre.map((row) => row.close)) : undefined;
0482| 502:  const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
0483| 503:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0484| 504:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0485| 505:  const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
0486| 507:    ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
0487| 510:    config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
0488| 513:  let expectedPostClose: Decimal | undefined;
0489| 514:  if (preMedianClose !== undefined && !preMedianClose.isZero()) {
0490| 515:    if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose.div(factor.ratio);
0491| 516:    if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
0492| 518:  const commonCurrencyBasisAssumed = preMedianClose !== undefined
0493| 519:    && (postMedianClose !== undefined || expectedPostClose !== undefined)
0494| 526:    const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
0495| 552:      price.observedRatio, price.expectedRatio, config.priceTolerancePct,
0496| 571:          'The median price ratio deviates from the recorded factor but matches no other concrete '
0497| 583:    const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, pre.length + post.length > 0);
0498| 604:  if (preMedianClose?.isZero()) {
0499| 605:    missingEvidence.push('A zero pre-split median close is not a usable price observation, so the price ratio cannot be judged.');
0500| 607:  if (postMedianClose?.isZero()) {
0501| 608:    missingEvidence.push('A zero post-split median close is not a usable price observation, so the price ratio cannot be judged.');
0502| 613:  if (preMedianVolume?.isZero()) {
0503| 614:    missingEvidence.push('A zero pre-split median volume prevents computing the volume ratio.');
0504| 616:  if (missingEvidence.length === 0) missingEvidence.push(splitWindowCompletenessText(commonCurrencyBasisAssumed));
0505| 618:  const baseConclusion = splitConclusion(price, volume, config.priceTolerancePct);
0506| 621:    preMedianClose, postMedianClose, preMedianVolume, postMedianVolume,
0507| 622:    price, priceCurrencyBasisProven, commonCurrencyBasisAssumed, volume, expectedPostClose,
0508| 625:    alternatives: ['Market price movement or trading activity during the window can affect the median ratios.'],
0509| 636:  const window = priceWindows(prices.filter((row) => row.symbol === action.symbol), action.exDate);
0510| 637:  return checkSplitWindow(
0511| 667:    const bounds: WindowBounds = {
0512| 671:    const window = sortedPriceWindows(pricesBySymbol.get(action.symbol) ?? [], action.exDate, bounds);
0513| 672:    return checkSplitWindow(
0514| 683:// Book §6.2: a split-like jump is scored from window medians, volume is only
0515| 689:  logResidual: Decimal;
0516| 701:    const residual = logResidual(priceRatio, factor.ratio);
0517| 702:    if (best === undefined || residual.lt(best.logResidual)) {
0518| 705:        logResidual: residual,
0519| 716:  return candidate.logResidual.lt(logResidual(ratio, new Decimal(1)));
0520| 732:  gapDroppedPrices?: readonly GapDroppedPrice[];
0521| 734:   * Dropped price rows falling inside the anchor measurement interval (previous
0522| 735:   * surviving row date to anchor row date). Drives the single-day vs surviving-row label.
0523| 737:  measurementGapDroppedPrices?: readonly GapDroppedPrice[];
0524| 747:  /** Single-day ratios of every merged anchor (C-01); one entry when unmerged. */
0525| 749:  legs: { date: string; ratio: Decimal; splitLike: boolean }[];
0526| 805:  return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
0527| 820:  const anchors: JumpAnchor[] = [];
0528| 826:    // Anchor on an actual overnight jump; the window median below does the scoring.
0529| 827:    if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
0530| 835:    anchors.push({ index, singleDayRatio, record });
0531| 837:  return anchors;
0532| 841: * Window rows for an anchor span [firstIndex, lastIndex], isolated from
0533| 842: * neighboring anchors (R-01): the pre window starts no earlier than the
0534| 843: * previous anchor's first post-jump row, and the post window ends before
0535| 844: * the next anchor's first post-jump row.
0536| 846:function anchorWindows(
0537| 860:  anchor: JumpAnchor,
0538| 868:  const previous = rows[anchor.index - 1]!;
0539| 869:  const current = rows[anchor.index]!;
0540| 870:  const record = anchor.record!;
0541| 871:  let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
0542| 881:  const preMedianClose = medianDecimal(pre.map((row) => row.close));
0543| 882:  const postMedianClose = medianDecimal(post.map((row) => row.close));
0544| 883:  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
0545| 884:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0546| 888:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0547| 889:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0548| 890:  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
0549| 891:    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
0550| 899:  const check = checkSplitWindow({ pre, post }, record, config, dropped);
0551| 900:  const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
0552| 901:  const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
0553| 902:  const measurementGap = gapDroppedPriceRows(dropped, previous.date, current.date, false);
0554| 903:  const measurementGapDroppedPrices = [...measurementGap.definite, ...measurementGap.possible]
0555| 910:    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
0556| 911:    measurementGapDroppedPrices,
0557| 917:    singleDayRatio: anchor.singleDayRatio,
0558| 918:    singleDayRatios: [anchor.singleDayRatio],
0559| 921:      ratio: anchor.singleDayRatio,
0560| 922:      splitLike: legIsSplitLike(anchor.singleDayRatio),
0561| 958:  const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
0562| 977:  const currencyEvidence = unprovenWindowCurrencyEvidence(
0563| 984:  const anchorGap = (start: string, end: string) => {
0564| 985:    const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
0565| 991:  const firstGap = anchorGap(previous.date, current.date);
0566| 992:  const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
0567| 993:  // Fix-9 F-01: a certain price row dropped inside the first anchor
0568| 1006:  const preMedianClose = medianDecimal(pre.map((row) => row.close));
0569| 1007:  const postMedianClose = medianDecimal(post.map((row) => row.close));
0570| 1008:  if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
0571| 1009:  const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
0572| 1013:  if (!withinRelativeTolerance(priceRatio, windowCandidate.factor.ratio, config.priceTolerancePct)) {
0573| 1016:  // The anchoring jump itself must sit closer to the candidate than to no
0574| 1021:    (product, anchor) => product.mul(anchor.singleDayRatio),
0575| 1025:    logResidual(combinedJump, windowCandidate.factor.ratio)
0576| 1026:      .gt(logResidual(combinedJump, new Decimal(1)))
0577| 1031:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
0578| 1032:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
0579| 1033:  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
0580| 1034:    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
0581| 1050:      'The window-median price ratio is within tolerance of the candidate split ratio; '
0582| 1055:    for (const anchor of cluster) {
0583| 1056:      const previousRow = rows[anchor.index - 1]!;
0584| 1057:      const anchorRow = rows[anchor.index]!;
0585| 1058:      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
0586| 1064:        ? `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`
0587| 1065:        : `Single-day close ratio into ${anchorRow.date}`;
0588| 1081:        observed: decimalToString(anchor.singleDayRatio),
0589| 1083:          rowRef(previousRow), rowRef(anchorRow),
0590| 1272:        'The window-median volume ratio weakly corroborates the candidate split ratio; '
0591| 1284:        'The window-median volume ratio does not support the candidate split ratio.',
0592| 1288:      'Volume corroboration is unavailable because a window median volume is zero or missing.',
0593| 1304:    const { evidence, missing } = droppedWindowEvidence(dropped, droppedRowRefs, true);
0594| 1313:    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
0595| 1320:    singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
0596| 1321:    legs: cluster.map((anchor, index) => ({
0597| 1322:      date: index === 0 ? eventDate : rows[anchor.index]!.date,
0598| 1323:      ratio: anchor.singleDayRatio,
0599| 1324:      splitLike: legIsSplitLike(anchor.singleDayRatio),
0600| 1353: * Adjacent unrecorded anchors (index gap at most the window size) merge
0601| 1355: * isolated from neighboring anchors so adjacent events cannot contaminate
0602| 1356: * each other's medians (R-01).
0603| 1375:    const anchors = findAnchors(rows, actions, config);
0604| 1385:      const firstPosition = anchors.indexOf(cluster[0]!);
0605| 1386:      const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
0606| 1395:    for (let position = 0; position < anchors.length; position += 1) {
0607| 1396:      const anchor = anchors[position]!;
0608| 1397:      if (anchor.record !== undefined) {
0609| 1398:        flushCluster(anchor.index);
0610| 1401:          anchor,
0611| 1402:          position > 0 ? anchors[position - 1]!.index : undefined,
0612| 1403:          position < anchors.length - 1 ? anchors[position + 1]!.index : undefined,
0613| 1413:      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
0614| 1414:        flushCluster(anchor.index);
0615| 1416:      cluster.push(anchor);
0616|     76	  }
0617|     77	  return copied;
0618|     78	}
0619|     79	
0620|     80	function ensureStrings(items: readonly string[], fallback: string): string[] {
0621|     81	  return items.length > 0 ? [...items] : [fallback];
0622|     82	}
0623|     83	
0624|     84	function refKey(ref: RowRef): string {
0625|     85	  return `${ref.file}\u0000${ref.row}`;
0626|     86	}
0627|     87	
0628|     88	const UNPROVEN_SPLIT_CURRENCY_TEXT =
0629|     89	  'the window price currency basis is unproven, so the window price ratios cannot be judged.';
0630|     90	
0631|     91	function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
0632|     92	  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
0633|     93	  const ratioLabel = hypothesis.measurementGapDroppedPrices?.length ? 'surviving-row ratio' : 'single-day ratio';
0634|     94	  let observed = '';
0635|     95	  if (firstObservedDate !== eventDate) {
0636|     96	    observed = gapDroppedPrices?.length
0637|     97	      ? `, first observed in the surviving price rows on trading day ${firstObservedDate}; `
0638|     98	        + droppedPriceGapText(gapDroppedPrices)
0639|     99	      : `, first observed on trading day ${firstObservedDate}`;
0640|    100	  }
0641|    101	  return (
0642|    102	    `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
0643|    103	    + `${eventDate}${observed}; `
0644|    104	    + (hypothesis.priceCurrencyBasisProven
0645|    105	      ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
0646|    106	        + `(${ratioLabel} ${decimalToString(hypothesis.singleDayRatio)})`
0647|    107	        + (hypothesis.priceRatio.isZero()
0648|    108	          ? ', but the pre-split median close is 0 and is not a usable price observation, '
0649|    109	            + 'so the window-median ratio cannot be judged as a split factor.'
0650|    110	          : '.')
0651|    111	      : UNPROVEN_SPLIT_CURRENCY_TEXT)
0652|    112	  );
0653|    113	}
0654|    114	
0655|    115	function splitCheckHypothesisText(check: SplitEventCheck): string {
0656|    116	  const { factor } = check;
0657|    117	  const declaration = `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `;
0658|    118	  if (!check.priceCurrencyBasisProven) return declaration + UNPROVEN_SPLIT_CURRENCY_TEXT;
0659|    119	
0660|    120	  const observed = check.price.observedRatio !== undefined
0661|    121	    ? decimalToString(check.price.observedRatio)
0662|    122	    : 'unavailable';
0663|    123	  const expected = check.preMedianClose?.isZero()
0664|    124	    ? ', and no expected post-split median close can be judged because the pre-split median close is 0 and is not a usable price observation'
0665|    125	    : check.expectedPostClose !== undefined
0666|    126	      ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
0667|    127	      : '';
0668|    128	  return declaration + `the window-median close ratio is ${observed}${expected}.`;
0669|    129	}
0670|    130	
0671|    131	function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
0672|    132	  const { candidate, eventDate, firstObservedDate, gapDroppedPrices, legs, priceRatio } = hypothesis;
0673|    133	  const volume = hypothesis.volumeRatio !== undefined
0674|    134	    ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
0675|    135	    : '';
0676|    136	  // Fix-4 K-02 record-existence tiers (fix-5 L-05 adds
0677|    137	  // 'not-provided'): the absent tier and the off-date-only
0678|    138	  // unknown variant both rule out an event-date split record.
0679|    139	  const recordNote = hypothesis.recordExistence === 'dropped'
0680|    140	    ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
0681|    141	    : hypothesis.recordExistence === 'unknown'
0682|    142	      ? hypothesis.unknownOffDateOnly
0683|    143	        ? 'with no split action record for the event date. The dropped rows with unresolved symbol attribution '
0684|    144	          + `are reliably dated ${hypothesis.offDateUnknownDates?.join(', ')}. `
0685|    145	          + 'Whether they belong to this symbol cannot be determined.'
0686|    146	        : 'with no usable split action record; whether one exists cannot be determined '
0687|    147	          + '(dropped rows with unknown attribution may include one).'
0688|    148	      : hypothesis.recordExistence === 'not-provided'
0689|    149	        ? 'with no usable split action record; no actions file was provided, so whether '
0690|    150	          + 'one exists cannot be determined.'
0691|    151	        : hypothesis.actionsUnavailableCode !== undefined
0692|    152	          ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
0693|    153	          : 'with no split action record.';
0694|    154	  // Fix-9 F-01: when a certain price row dropped inside the anchor
0695|    155	  // gap dates the event earlier than the first surviving post-jump
0696|    156	  // row, say so; the move is first observed on firstObservedDate.
0697|    157	  let observedNote = '';
0698|    158	  if (firstObservedDate !== eventDate) {
0699|    159	    observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
0700|    160	      + 'the audit dropped price data dated in between, '
0701|    161	      + 'so the first day of the move cannot be proven.';
0702|    162	  } else if (gapDroppedPrices?.length) {
0703|    163	    const gapText = droppedPriceGapText(
0704|    164	      gapDroppedPrices, `between the previous surviving row and ${eventDate}`,
0705|    165	    );
0706| 38:    const splitConsistent = page.locator('[data-category="SPLIT"][data-status="CONSISTENT"]');
0707| 110:    await page.locator('[data-category="SPLIT"]').first().click();
0708| 137:      input_manifest: { role: string; sha256: string }[];
0709| 141:    const pricesEntry = report.input_manifest.find((entry) => entry.role === 'prices');
0710| 233:  // the final manifest must contain both files.
0711| 234:  test('flow 10: import race — large then small file, manifest keeps both', async ({ page }) => {
0712| 250:    await screenshot(page, 'T013-10-import-race-manifest.png');
0713| 97:  it('P1 recorded zero pre: ratio 0 presented with cannot-be-judged qualification, no contradiction', () => {
0714| 112:  it('P2 zero post check: ratio unavailable, symmetric cannot-be-judged wording', () => {
0715| 126:  it('P3 candidate: zero pre with no anchor does not present an unqualified expected post median of 0', () => {
0716| 465:  it('P23 candidate (Astra C-01): single-anchor dated move uses the anchor ratio, not the window median', async () => {
0717| 487:  it('P24 candidate (C-01 scope): single-anchor dated move without a gap also uses the anchor ratio', async () => {
0718| 502:  it('P25 candidate (Astra C-02): an unscored leg is not characterized as split-like', async () => {
0719| 519:  it('P26 candidate (Astra C-03): recorded ratio spanning a pre-ex-date dropped row is not single-day', async () => {
0720| 
0721| exec
0722| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; nl -ba src/core/evidence.ts|sed -n '166,199p'; nl -ba src/core/split-audit.ts|sed -n '75,83p;328,346p;815,835p;850,855p;872,880p;905,916p;993,1005p;1310,1319p'; git ls-files '*perf*spec*'; grep -nE 'priceTolerancePct|CANDIDATE' src/core/types.ts; head -65 evidence/review/r12.test.ts; grep -n 'gap\\|dropped' tests/unit/repro-r12-astra.test.ts" in /home/hatch/workspace/p048-establishment-r13
0723|  succeeded in 115ms:
0724|    166	    observedNote = ` ${gapText.charAt(0).toUpperCase()}${gapText.slice(1)}, so the first day of the move cannot be proven.`;
0725|    167	  }
0726|    168	  if (!hypothesis.priceCurrencyBasisProven) {
0727|    169	    return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
0728|    170	      + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
0729|    171	  }
0730|    172	  let move: string;
0731|    173	  if (legs.length === 1) {
0732|    174	    const leg = legs[0]!;
0733|    175	    const description = leg.splitLike ? 'split-like ratio' : 'close ratio';
0734|    176	    move = `by a ${description} of ${decimalToString(leg.ratio)} on ${leg.date}, `
0735|    177	      + `a window-median ratio of ${decimalToString(priceRatio)}`;
0736|    178	  } else {
0737|    179	    const legMoves = legs.map(({ date, ratio, splitLike }, index) => {
0738|    180	      const description = splitLike ? 'split-like ratio' : 'close ratio';
0739|    181	      const further = index === 0 ? '' : 'further ';
0740|    182	      return `by a ${further}${description} of ${decimalToString(ratio)} on ${date}`;
0741|    183	    });
0742|    184	    const separator = legMoves.length === 2 ? ' and ' : ', and ';
0743|    185	    move = legMoves.slice(0, -1).join(', ') + separator + legMoves[legMoves.length - 1]
0744|    186	      + `, a combined window ratio of ${decimalToString(priceRatio)}`;
0745|    187	  }
0746|    188	  return `${hypothesis.symbol} close moved ${move} `
0747|    189	    + `(window ${hypothesis.windowStartDate} to ${hypothesis.windowEndDate}; `
0748|    190	    + `candidate ${candidate.num}:${candidate.den}${volume}) `
0749|    191	    + recordNote + observedNote;
0750|    192	}
0751|    193	
0752|    194	function splitCode(status: AuditStatus): string | undefined {
0753|    195	  return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
0754|    196	}
0755|    197	
0756|    198	/**
0757|    199	 * Assembles SPLIT findings with the coordinator's deduplication rule:
0758|     75	  // correct adjacent splits cannot contaminate each other.
0759|     76	  const start = firstIndexOnOrAfter(rows, exDate);
0760|     77	  const preFloor = bounds.prevExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.prevExDate) : 0;
0761|     78	  const postCeiling = bounds.nextExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.nextExDate) : rows.length;
0762|     79	  return {
0763|     80	    pre: rows.slice(Math.max(preFloor, start - SPLIT_WINDOW_SIZE), start),
0764|     81	    post: rows.slice(start, Math.min(postCeiling, start + SPLIT_WINDOW_SIZE)),
0765|     82	  };
0766|     83	}
0767|    328	function gapDroppedPriceRows(
0768|    329	  dropped: readonly AffectingDroppedRow[], start: string, end: string, includeStart = true,
0769|    330	) {
0770|    331	  if (end <= start) return { definite: [], possible: [] };
0771|    332	  const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
0772|    333	  const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
0773|    334	  for (const { entry, certain } of dropped) {
0774|    335	    if (entry.role !== 'prices') continue;
0775|    336	    const date = entry.date;
0776|    337	    const identity = droppedRowIdentity(entry);
0777|    338	    if (!entry.reliableDate) {
0778|    339	      possible.push({ entry, identity, certain: false });
0779|    340	    } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
0780|    341	      if (certain) definite.push({ entry, date, identity, certain: true });
0781|    342	      else possible.push({ entry, identity, certain: false });
0782|    343	    }
0783|    344	  }
0784|    345	  return { definite, possible };
0785|    346	}
0786|    815	}
0787|    816	
0788|    817	function findAnchors(
0789|    818	  rows: PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
0790|    819	): JumpAnchor[] {
0791|    820	  const anchors: JumpAnchor[] = [];
0792|    821	  for (let index = 1; index < rows.length; index += 1) {
0793|    822	    const previous = rows[index - 1]!;
0794|    823	    const current = rows[index]!;
0795|    824	    if (previous.close.lte(0) || current.close.lte(0)) continue;
0796|    825	    const singleDayRatio = previous.close.div(current.close);
0797|    826	    // Anchor on an actual overnight jump; the window median below does the scoring.
0798|    827	    if (withinRelativeTolerance(singleDayRatio, new Decimal(1), config.priceTolerancePct)) continue;
0799|    828	    const record = actions
0800|    829	      .filter(isValidSplitAction)
0801|    830	      .filter((action) =>
0802|    831	        action.symbol === current.symbol
0803|    832	        && action.exDate > previous.date
0804|    833	        && action.exDate <= current.date)
0805|    834	      .sort((a, b) => a.sourceRow - b.sourceRow)[0];
0806|    835	    anchors.push({ index, singleDayRatio, record });
0807|    850	  prevAnchorIndex: number | undefined,
0808|    851	  nextAnchorIndex: number | undefined,
0809|    852	): { pre: PriceRow[]; post: PriceRow[] } {
0810|    853	  const preStart = Math.max(prevAnchorIndex ?? 0, firstIndex - SPLIT_WINDOW_SIZE);
0811|    854	  const postEnd = Math.min(rows.length, lastIndex + SPLIT_WINDOW_SIZE, nextAnchorIndex ?? rows.length);
0812|    855	  return { pre: rows.slice(preStart, firstIndex), post: rows.slice(lastIndex, postEnd) };
0813|    872	  // Neighboring recorded splits bound the window as well (R-01).
0814|    873	  const position = splitExDates.indexOf(record.exDate);
0815|    874	  const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
0816|    875	  const nextExDate = position >= 0 && position < splitExDates.length - 1
0817|    876	    ? splitExDates[position + 1]
0818|    877	    : undefined;
0819|    878	  if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
0820|    879	  if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
0821|    880	
0822|    905	  return {
0823|    906	    symbol: current.symbol,
0824|    907	    eventDate: record.exDate,
0825|    908	    declaredExDate: record.exDate,
0826|    909	    firstObservedDate: current.date,
0827|    910	    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
0828|    911	    measurementGapDroppedPrices,
0829|    912	    fromDate: previous.date,
0830|    913	    windowStartDate: pre[0]!.date,
0831|    914	    windowEndDate: post[post.length - 1]!.date,
0832|    915	    candidate: check.factor,
0833|    916	    windowCandidate,
0834|    993	  // Fix-9 F-01: a certain price row dropped inside the first anchor
0835|    994	  // gap (between the last pre-jump row and the first post-jump row)
0836|    995	  // for a currency conflict is a complete price observation rejected
0837|    996	  // only for its currency declaration: the series contains an
0838|    997	  // observation on that day, so the move's first leg is dated there.
0839|    998	  // The event is dated to the earliest such day; firstObservedDate
0840|    999	  // keeps the first surviving post-jump row, and the hypothesis text
0841|   1000	  // discloses the difference. Rows dropped for unusable values carry
0842|   1001	  // no observation to date a leg to and do not shift the event date.
0843|   1002	  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
0844|   1003	
0845|   1004	  // The scan locates potentially relevant windows by their raw close values.
0846|   1005	  // Candidate-based evidence requires a proven window currency basis.
0847|   1310	    symbol: current.symbol,
0848|   1311	    eventDate,
0849|   1312	    firstObservedDate: current.date,
0850|   1313	    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
0851|   1314	    fromDate: previous.date,
0852|   1315	    windowStartDate: pre[0]!.date,
0853|   1316	    windowEndDate: post[post.length - 1]!.date,
0854|   1317	    candidate: windowCandidate.factor,
0855|   1318	    windowCandidate,
0856|   1319	    singleDayRatio: first.singleDayRatio,
0857| tests/privacy/perf.spec.ts
0858| 91:  priceTolerancePct: number;
0859| 104:  priceTolerancePct: 8,
0860| 119:export const CANDIDATE_SPLIT_RATIOS: readonly { num: bigint; den: bigint }[] = [
0861| 422:    'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct', 'sessionVolumeTolerancePct',
0862| import { describe, expect, it } from 'vitest';
0863| import Decimal from 'decimal.js';
0864| import { runAudit } from '../../src/core/audit';
0865| import { serializeReport } from '../../src/io/export';
0866| import {
0867|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0868| } from '../../src/core/types';
0869| import { handleAuditRequest } from '../../src/worker/audit.worker';
0870| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0871| 
0872| const CONFIG: AuditConfig = {
0873|   ...DEFAULT_AUDIT_CONFIG,
0874|   priceBasis: 'UNADJUSTED',
0875|   volumeBasis: 'UNADJUSTED',
0876|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0877|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0878| };
0879| const EVENT_DATE = '2026-03-10';
0880| const ASSUMPTION = 'assumes a common currency basis';
0881| 
0882| async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
0883|   const encoder = new TextEncoder();
0884|   const files: WorkerRequest['files'] = [
0885|     {
0886|       role: 'prices', fileName: 'prices.csv',
0887|       bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0888|     },
0889|     {
0890|       role: 'actions', fileName: 'actions.csv',
0891|       bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0892|     },
0893|   ];
0894|   const responses: WorkerResponse[] = [];
0895|   await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
0896|   const result = responses.find((r) => r.type === 'RESULT');
0897|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0898|   return result.report;
0899| }
0900| 
0901| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0902|   const value = new Decimal(close);
0903|   return {
0904|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0905|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0906|   };
0907| }
0908| 
0909| function action(
0910|   actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
0911|   currency: string | undefined, exDate = EVENT_DATE,
0912| ): CorporateAction {
0913|   return {
0914|     symbol: 'X', exDate, actionType, currency,
0915|     cashAmount: amount === undefined ? undefined : new Decimal(amount),
0916|     sourceFile: 'actions:actions.csv', sourceRow,
0917|   };
0918| }
0919| 
0920| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0921|   return runAudit(
0922|     { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
0923|   );
0924| }
0925| 
0926| const p=(d:number,c:number)=>`X,2026-03-${String(d).padStart(2,'0')},${c},${c},${c},${c},${c},100,EUR`
0927| 77:it('pre-ex gap',async()=>{
0928| 82:it('zero and gap',async()=>{
0929| 84: const f=runAudit({prices,actions:[{...action('stock_split',undefined,2,'EUR'),splitNum:4n,splitDen:1n}],manifest:[],intraday:[],droppedPrices:[{role:'prices',file:'prices:prices.csv',row:8,code:'INVALID_NUMBER',symbol:'X',date:EVENT_DATE,reliableSymbol:true,reliableDate:true,reliableActionType:false}]},CONFIG,[],{createdAt:'T'}).findings.find(x=>x.category==='SPLIT')!
0930| 88:for(const multi of [false,true])for(const shape of [0,1,2,3])it('gap '+multi+' '+shape,async()=>{
0931| 131:it('conflict first gap gates both legs',async()=>{
0932| 
0933| exec
0934| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; sed -n '66,101p;131,"'$p'"' evidence/review/r12.test.ts; sed -n '119,137p' src/core/types.ts; grep -nE 'expect|limit|runs|Math.min|000' tests/privacy/perf.spec.ts; sed -n '958,990p;1260,1291p' src/core/split-audit.ts; tail /tmp/r13-* |tail -24; grep -n 'SPLIT_WINDOW_SIZE =' src/core/*ts" in /home/hatch/workspace/p048-establishment-r13
0935|  succeeded in 116ms:
0936| const bad=(d:number)=>p(d,50).replace(',50,',',bad,')
0937| const possible=p(8,50).replace('2026-03-08','invalid')
0938| const record=['X,2026-03-10,stock_split,,4,1,EUR']
0939| const pre=[p(6,100),p(7,100),p(8,100)]
0940| const post=[p(11,25),p(12,25),p(13,25),p(14,25)]
0941| async function get(rows:string[],acts:string[]=[]){
0942|  const f=(await workerReport(rows,acts)).findings.find(x=>x.category==='SPLIT')!
0943|  console.log(f.status,f.hypothesis)
0944|  expect(f.status).not.toBe('CONFIRMED')
0945|  return f
0946| }
0947| it('pre-ex gap',async()=>{
0948|  const f=await get([...pre,bad(9),p(10,25),...post],record)
0949|  expect(f.supportingEvidence.find(x=>x.formulaId==='SPLIT.ACTION_RECORD')!.explanation).toContain('is 2026-03-10')
0950|  expect(f.hypothesis).toContain('surviving-row ratio 4')
0951| })
0952| it('zero and gap',async()=>{
0953|  const prices=[0,0,100,25,25,25].map((c,i)=>price('2026-03-'+String(i+7+Number(i>=3)).padStart(2,'0'),c,i+2,'EUR'))
0954|  const f=runAudit({prices,actions:[{...action('stock_split',undefined,2,'EUR'),splitNum:4n,splitDen:1n}],manifest:[],intraday:[],droppedPrices:[{role:'prices',file:'prices:prices.csv',row:8,code:'INVALID_NUMBER',symbol:'X',date:EVENT_DATE,reliableSymbol:true,reliableDate:true,reliableActionType:false}]},CONFIG,[],{createdAt:'T'}).findings.find(x=>x.category==='SPLIT')!
0955|  expect(f.status).toBe('INDETERMINATE')
0956|  expect(f.hypothesis).toMatch(/ratio is 0 \(surviving-row ratio 4\).*cannot be judged/)
0957| })
0958| for(const multi of [false,true])for(const shape of [0,1,2,3])it('gap '+multi+' '+shape,async()=>{
0959|  const rows=[...pre,p(9,100),...(shape&1?[bad(10)]:[]),...(shape&2?[possible]:[]),...(multi?[p(11,50)]:[]),...post.slice(+multi)]
0960|  const r=await workerReport(rows,[])
0961|  const f=r.findings.find(x=>x.category==='SPLIT')!
0962|  const legs=f.supportingEvidence.filter(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))
0963|  expect(legs.map(x=>x.observed)).toEqual(multi?['2','2']:shape?['4']:[])
0964|  if(shape){
0965|  const l=legs[0]!
0966|  expect(l.explanation.includes('spanning')).toBe(Boolean(shape&1))
0967|  expect(l.explanation.includes('may fall')).toBe(Boolean(shape&2))
0968|  expect(l.rowRefs.map(x=>x.row)).toEqual(expect.arrayContaining(shape===3?[6,7]:[6]))
0969|  expect(f.status).not.toBe('CONFIRMED')
0970|  }
0971|  expect(serializeReport({...r,createdAt:'T'})).toEqual(serializeReport({...await workerReport(rows,[]),createdAt:'T'}))
0972| it('conflict first gap gates both legs',async()=>{
0973|  const f=await get([...pre,p(9,100),p(10,60).replace('EUR','USD'),p(11,50),...post.slice(1)])
0974|  expect(f.eventDate).toBe(EVENT_DATE)
0975|  expect(f.status).toBe('INDETERMINATE')
0976|  expect(f.hypothesis).toContain('cannot be judged')
0977|  expect(f.supportingEvidence.some(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))).toBe(false)
0978| })
0979| export const CANDIDATE_SPLIT_RATIOS: readonly { num: bigint; den: bigint }[] = [
0980|   { num: 2n, den: 1n },
0981|   { num: 3n, den: 1n },
0982|   { num: 4n, den: 1n },
0983|   { num: 5n, den: 1n },
0984|   { num: 10n, den: 1n },
0985|   { num: 20n, den: 1n },
0986|   { num: 1n, den: 2n },
0987|   { num: 1n, den: 3n },
0988|   { num: 1n, den: 4n },
0989|   { num: 1n, den: 5n },
0990|   { num: 1n, den: 10n },
0991|   { num: 1n, den: 20n },
0992| ];
0993| 
0994| export const REPORT_SCHEMA_VERSION = 'actionaudit.report/v1';
0995| 
0996| // RowRef refines Book §7.2's number[] to retain the source file identity alongside each physical row.
0997| export interface RowRef {
0998| 5:import { expect, test, type Page } from '@playwright/test';
0999| 10://   50,000 daily rows   <= 5s
1000| 11://   250,000 intraday    <= 8s
1001| 17:// latency — single-shot runs of the intraday case measured 8074 ms and
1002| 20:// Each case therefore runs three timed attempts and asserts the minimum
1003| 22:// Book's limit unchanged. Every attempt's milliseconds and the load
1004| 45:  expectSplitFinding?: boolean;
1005| 48:async function timedAttempt(page: Page, files: Record<string, string>, expectation: PerfExpectation): Promise<number> {
1006| 56:    await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
1007| 57:    await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
1008| 59:  await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
1009| 63:  await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
1010| 65:  await expect(page.getByTestId('error-box')).toHaveCount(0);
1011| 68:  for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
1012| 69:    await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
1013| 71:  if (expectation.expectSplitFinding) {
1014| 72:    await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
1015| 80:  limitMs: number,
1016| 82:  expectation: PerfExpectation,
1017| 86:    const elapsed = await timedAttempt(page, files, expectation);
1018| 90:  const best = Math.min(...attempts);
1019| 93:    `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
1020| 95:  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1021| 96:    .toBeLessThanOrEqual(limitMs);
1022| 99:test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
1023| 100:  test.setTimeout(300_000);
1024| 104:    { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
1025| 105:    5_000,
1026| 106:    '50000 daily rows',
1027| 107:    { rowCounts: { prices: '50000' } },
1028| 109:  await screenshot(page, 'T012-perf-50000-daily.png');
1029| 110:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1030| 113:test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
1031| 114:  test.setTimeout(300_000);
1032| 120:      intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1033| 122:    8_000,
1034| 123:    '250000 intraday rows',
1035| 124:    { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1036| 126:  await screenshot(page, 'T012-perf-250000-intraday.png');
1037| 127:  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1038|   const { pre, post } = anchorWindows(rows, first.index, last.index, prevAnchorIndex, nextAnchorIndex);
1039|   const interior = rows.slice(first.index, last.index);
1040|   // Fix-2: dropped rows inside the hypothesis window downgrade like
1041|   // any split check (the no-record cap already keeps this at
1042|   // SUSPECTED or below, so the downgrade is recorded as evidence and
1043|   // missing input). Computed before the currency gate and the
1044|   // record-existence evidence: fix-4 K-02 five-tier wording needs
1045|   // the dropped action rows, and fix-9 F-01 puts certain
1046|   // currency-conflict price drops inside the gate set.
1047|   const dropped = affectingDroppedRows(
1048|     current.symbol, pre, post,
1049|     {
1050|       prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
1051|       nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
1052|     },
1053|     droppedPrices, droppedActions,
1054|   );
1055|   const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
1056|   const gateRows = [...pre, ...interior, ...post];
1057|   const currencyEvidence = unprovenWindowCurrencyEvidence(
1058|     gateRows, 'SPLIT.HYPOTHESIS.CURRENCY_BASIS_UNPROVEN',
1059|     droppedCurrencyConflictRows(dropped),
1060|   );
1061|   const priceCurrencyBasisProven = currencyEvidence === undefined;
1062|   const commonCurrencyBasisAssumed = priceCurrencyBasisProven
1063|     && gateRows.every((row) => row.currency === undefined);
1064|   const anchorGap = (start: string, end: string) => {
1065|     const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
1066|     return {
1067|       definite: definite.sort((a, b) => compareText(a.date, b.date)),
1068|       possible,
1069|     };
1070|   };
1071|     }
1072|   }
1073| 
1074|   if (volumeSupport === 'SUPPORTS' && volumeRatio !== undefined) {
1075|     supportingEvidence.push({
1076|       formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
1077|       observed: decimalToString(volumeRatio),
1078|       expected: decimalToString(
1079|         config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
1080|       ),
1081|       rowRefs: windowRefs,
1082|       explanation:
1083|         'The window-median volume ratio weakly corroborates the candidate split ratio; '
1084|         + 'volume corroboration alone cannot confirm a split.',
1085|     });
1086|   } else if (volumeSupport === 'CONTRADICTS' && volumeRatio !== undefined) {
1087|     counterEvidence.push({
1088|       formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
1089|       observed: decimalToString(volumeRatio),
1090|       expected: decimalToString(
1091|         config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
1092|       ),
1093|       rowRefs: windowRefs,
1094|       explanation:
1095|         'The window-median volume ratio does not support the candidate split ratio.',
1096|     });
1097|   } else if (volumeSupport === 'MISSING') {
1098|     missingEvidence.push(
1099|       'Volume corroboration is unavailable because a window median volume is zero or missing.',
1100|     );
1101|   } else if (priceCurrencyBasisProven) {
1102|     missingEvidence.push(
1103| 
1104| > actionaudit@0.1.0 test
1105| > vitest run
1106| 
1107| 
1108|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r13
1109| 
1110| src/core/split-audit.ts:14:export const SPLIT_WINDOW_SIZE = 5;
1111| 
1112| exec
1113| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; sed -n '194,212p;795,809p;1030,1048p;523,546p' src/core/split-audit.ts; ls -l /tmp/r13*; tail -8 /tmp/r13-test; grep -n 'volume\\|零量' 05_code_review/REVIEW_REPORT_R12.md |cut -c1-300; grep -n 'function .*Split' src/core/split-audit.ts" in /home/hatch/workspace/p048-establishment-r13
1114|  succeeded in 222ms:
1115| function checkSide(
1116|   basis: PriceBasis, splitRatio: Decimal, numerator: Decimal | undefined,
1117|   denominator: Decimal | undefined, tolerancePct: number,
1118| ): SplitSideCheck {
1119|   const side: SplitSideCheck = { basis };
1120|   if (basis === 'UNADJUSTED') side.expectedRatio = splitRatio;
1121|   if (basis === 'SPLIT_ADJUSTED') side.expectedRatio = new Decimal(1);
1122|   if (numerator !== undefined && denominator !== undefined) {
1123|     const observedRatio = ratioOrUndefined(numerator, denominator);
1124|     if (observedRatio !== undefined) side.observedRatio = observedRatio;
1125|   }
1126|   const { observedRatio, expectedRatio } = side;
1127|   if (observedRatio !== undefined && expectedRatio !== undefined) {
1128|     side.relativeResidual = relativeResidual(observedRatio, expectedRatio);
1129|     side.supported = withinRelativeTolerance(observedRatio, expectedRatio, tolerancePct);
1130|   }
1131|   return side;
1132| }
1133| 
1134|   const firstPost = post[0];
1135|   let firstPostEvidence = '';
1136|   if (firstPost !== undefined) {
1137|     const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
1138|     const gapRows = [...definite, ...possible];
1139|     if (gapRows.length === 0) {
1140|       firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
1141|     } else {
1142|       const gapText = droppedPriceGapText(gapRows);
1143|       firstPostEvidence = ` The first surviving usable price row on or after the ex-date is ${firstPost.date}. `
1144|         + gapText.charAt(0).toUpperCase() + gapText.slice(1)
1145|         + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
1146|       actionRecordRefs.push(...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })));
1147|     }
1148|   }
1149|   const supportingEvidence: EvidenceItem[] = [{
1150|     formulaId: 'SPLIT.ACTION_RECORD',
1151|     observed: `${splitNum}:${splitDen}`,
1152|     rowRefs: actionRecordRefs,
1153|     explanation:
1154|       `The corporate action record declares a ${action.actionType} ex-date ${exDate}.`
1155|       + firstPostEvidence,
1156|   }];
1157|   const counterEvidence: EvidenceItem[] = [];
1158|   'A currency or unit change in the source data can mimic a split ratio.',
1159|   'A provider basis change (adjusted vs unadjusted history) can mimic a split ratio.',
1160| ];
1161| 
1162| function hypothesisVolumeSupport(
1163|   volumeRatio: Decimal | undefined, candidateRatio: Decimal, config: AuditConfig,
1164| ): VolumeSupport {
1165|   if (volumeRatio === undefined) return 'MISSING';
1166|   if (config.volumeBasis === 'UNKNOWN') return 'UNDECLARED_BASIS';
1167|   const expected = config.volumeBasis === 'UNADJUSTED' ? candidateRatio : new Decimal(1);
1168|   return withinRelativeTolerance(volumeRatio, expected, config.volumeSupportTolerancePct)
1169|     ? 'SUPPORTS'
1170|     : 'CONTRADICTS';
1171| }
1172| 
1173| 
1174|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
1175|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
1176|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
1177|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
1178|     : undefined;
1179|   const volumeSupport = priceCurrencyBasisProven
1180|     ? hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config)
1181|     : 'UNPROVEN_PRICE_CURRENCY';
1182| 
1183|   const preRowRefs = pre.map(rowRef);
1184|   const postRowRefs = post.map(rowRef);
1185|   const windowRefs = [...preRowRefs, ...postRowRefs];
1186| 
1187|   const supportingEvidence: EvidenceItem[] = priceCurrencyBasisProven ? [{
1188|     formulaId: 'SPLIT.HYPOTHESIS.PRICE_RATIO',
1189|     observed: decimalToString(priceRatio),
1190|     expected: decimalToString(windowCandidate.factor.ratio),
1191|     rowRefs: windowRefs,
1192| -rw-rw---- 1 root root 1659 Dec 13 10:12 /tmp/r13-
1193| tail: cannot open '/tmp/r13-test' for reading: No such file or directory
1194| 24:export function splitFactor(num: bigint, den: bigint): SplitFactor {
1195| 29:export function cumulativeSplitFactors(
1196| 124:function isValidSplitAction(action: CorporateAction): action is ValidSplitAction {
1197| 429:function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
1198| 486:function checkSplitWindow(
1199| 630:export function checkSplitEvent(
1200| 643:export function checkSplitEvents(
1201| 697:export function selectSplitCandidate(priceRatio: Decimal): SplitCandidateSelection {
1202| 714:function legIsSplitLike(ratio: Decimal): boolean {
1203| 1358:export function detectSplitHypotheses(
1204| 
1205| exec
1206| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; tail -15 /tmp/r13-; sed -n '1358,1369p;429,447p' src/core/split-audit.ts; grep -nE 'it\\(' tests/unit/repro-r12-astra.test.ts" in /home/hatch/workspace/p048-establishment-r13
1207|  succeeded in 113ms:
1208|      × AA-07: oracle output equals the hand-derived expected values 194ms
1209|      × AA-08: oracle output equals the hand-derived expected values 213ms
1210|      × is deterministic: repeated oracle runs are byte-identical 301ms
1211|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 190ms
1212|      × orders bars by actual instant across differing UTC offsets 187ms
1213|      × keeps file order for bars sharing the same instant 204ms
1214|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 186ms
1215|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 195ms
1216|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 145ms
1217|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 179ms
1218|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 196ms
1219|      × never confirms a split without an action record (AA-03 guard) 186ms
1220|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 12457ms
1221|    ❯ split-like hypotheses (T006) (10)
1222|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 186ms
1223| function splitConclusion(price: SplitSideCheck, volume: SplitSideCheck, priceTolerancePct: number): AuditStatus {
1224|   // Price support requires usable windows and proven price and currency bases.
1225|   if (price.supported === undefined) return 'INDETERMINATE';
1226|   if (!price.supported) {
1227|     const { observedRatio, expectedRatio } = price;
1228|     if (observedRatio !== undefined && expectedRatio !== undefined
1229|       && matchedAlternativeCandidate(observedRatio, expectedRatio, priceTolerancePct) !== undefined) {
1230|       return 'CONFIRMED_INCONSISTENCY';
1231|     }
1232|     return 'SUSPECTED_ANOMALY';
1233|   }
1234|   // Plan §0.5: an unknown volume basis (or an uncomputable volume ratio) must
1235|   // never be reported as CONSISTENT, even when the price factor checks out.
1236|   if (volume.supported === undefined) return 'INDETERMINATE';
1237|   if (volume.supported === false) return 'SUSPECTED_ANOMALY';
1238|   return 'CONSISTENT';
1239| }
1240| 
1241| function addSideEvidence(
1242| export function detectSplitHypotheses(
1243|   prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
1244|   droppedPrices: readonly DroppedRow[] = [],
1245|   droppedActions: readonly DroppedRow[] = [],
1246|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
1247|   notProvidedFiles: Partial<Record<'prices' | 'actions' | 'intraday', true>> = {},
1248| ): SplitHypothesis[] {
1249|   const pricesBySymbol = new Map<string, PriceRow[]>();
1250|   for (const row of prices) {
1251|     const rows = pricesBySymbol.get(row.symbol) ?? [];
1252|     rows.push(row);
1253|     pricesBySymbol.set(row.symbol, rows);
1254| 60:  return runAudit(
1255| 77:it('pre-ex gap',async()=>{
1256| 82:it('zero and gap',async()=>{
1257| 84: const f=runAudit({prices,actions:[{...action('stock_split',undefined,2,'EUR'),splitNum:4n,splitDen:1n}],manifest:[],intraday:[],droppedPrices:[{role:'prices',file:'prices:prices.csv',row:8,code:'INVALID_NUMBER',symbol:'X',date:EVENT_DATE,reliableSymbol:true,reliableDate:true,reliableActionType:false}]},CONFIG,[],{createdAt:'T'}).findings.find(x=>x.category==='SPLIT')!
1258| 88:for(const multi of [false,true])for(const shape of [0,1,2,3])it('gap '+multi+' '+shape,async()=>{
1259| 103:it('single date distinguishes median from anchor',async()=>{
1260| 108:it('joint zero',()=>{
1261| 117:it('unscored leg',async()=>{
1262| 121:it('three dates and leg observations',async()=>{
1263| 131:it('conflict first gap gates both legs',async()=>{
1264| 
1265| codex
1266| Both migrated test files match their originals byte for byte. Typecheck passed. The unit run is showing oracle failures, so I’ll check the cause while I build the boundary probes.
1267| exec
1268| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; tail -12 /tmp/r13-; grep -nE 'spawnSync|python3' tests/unit/*oracle*; cat package.json|grep -E 'test\"|verify:fixtures'; sed -n '108,117p' evidence/review/r12.test.ts" in /home/hatch/workspace/p048-establishment-r13
1269|  succeeded in 119ms:
1270|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 145ms
1271|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 179ms
1272|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 196ms
1273|      × never confirms a split without an action record (AA-03 guard) 186ms
1274|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 12457ms
1275|    ❯ split-like hypotheses (T006) (10)
1276|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 186ms
1277|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 794ms
1278|    ❯ split event checks against fixtures and oracle (T005) (13)
1279|      × matches oracle cumulative factors across multiple events 224ms
1280|      × accumulates split factors per symbol in line with the oracle (R-18) 200ms
1281|      × matches the oracle on a reverse split 266ms
1282| 20:  const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1283| 51:    const first = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1284| 52:    const second = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1285| 65:      const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1286| 157:      const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1287|     "test": "vitest run",
1288|     "test:e2e": "playwright test",
1289|     "verify:fixtures": "node scripts/verify-fixtures.mjs"
1290|     "@playwright/test": "^1.66.0",
1291|     "vitest": "^5.1.2"
1292| it('joint zero',()=>{
1293|  const r=coreReport([price('2026-03-09',0,2,'USD'),price('2026-03-12',98,3,'EUR')],[action('cash_dividend',2,2,'EUR'),action('return_of_capital',0,3,'GBP'),action('cash_dividend',1,4,'USD','2026-03-11'),action('return_of_capital',0,5,undefined)])
1294|  const fs=r.findings.filter(x=>x.category==='DISTRIBUTION')
1295|  expect(fs).toHaveLength(2)
1296|  for(const f of fs){
1297|  expect(f.missingEvidence.join(' ')).toContain('prices:prices.csv:2 (USD)')
1298|  expect(JSON.stringify(f)).not.toContain('actions:actions.csv:3 (GBP)')
1299|  }
1300| })
1301| it('unscored leg',async()=>{
1302| 
1303| exec
1304| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; tail -10 /tmp/r13-; head -20 tests/unit/*oracle*; grep -n 'expected\\|conclusion' scripts/verify-fixtures.mjs|tail" in /home/hatch/workspace/p048-establishment-r13
1305|  succeeded in 125ms:
1306|    ❯ split-like hypotheses (T006) (10)
1307|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 186ms
1308|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 794ms
1309|    ❯ split event checks against fixtures and oracle (T005) (13)
1310|      × matches oracle cumulative factors across multiple events 224ms
1311|      × accumulates split factors per symbol in line with the oracle (R-18) 200ms
1312|      × matches the oracle on a reverse split 266ms
1313|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 423ms
1314|    ❯ distribution downgrades and grouping (T007) (7)
1315|      × accumulates multipliers across ex-dates in line with the oracle 296ms
1316| import { execFileSync } from 'node:child_process';
1317| import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
1318| import { tmpdir } from 'node:os';
1319| import { join } from 'node:path';
1320| import { describe, expect, it } from 'vitest';
1321| import { decimalToString } from '../../src/core/decimal';
1322| import { checkDistributionEvents } from '../../src/core/distribution-audit';
1323| import { checkSessions } from '../../src/core/session-audit';
1324| import { cumulativeSplitFactors, detectSplitHypotheses, splitFactor } from '../../src/core/split-audit';
1325| import {
1326|   AUDIT_STATUSES, DEFAULT_AUDIT_CONFIG, type AuditConfig,
1327| } from '../../src/core/types';
1328| import { parseActionsCsv, parseIntradayBytes, parsePricesBytes, parsePricesCsv } from '../../src/io/csv';
1329| 
1330| const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
1331| const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');
1332| 
1333| function runOracle(fixtureId: string): unknown {
1334|   const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
1335|   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'utf8' });
1336| 75:    `${id} fixture.json expectedStatus in four states`,
1337| 76:    FOUR_STATES.includes(fixture.expectedStatus),
1338| 77:    `expectedStatus=${JSON.stringify(fixture.expectedStatus)}`,
1339| 84:  let expected;
1340| 86:    expected = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
1341| 88:    check(`${id} expected.json readable`, false, String(error));
1342| 99:  const diff = firstDiff(oracleOut, expected, id);
1343| 100:  check(`${id} expected.json == oracle (field for field)`, diff === null, diff ?? '');
1344| 124:const expectedRatios = ['2/1', '3/1', '4/1', '5/1', '10/1', '20/1', '1/2', '1/3', '1/4', '1/5', '1/10', '1/20'];
1345| 127:  canonical([...ratioPairs].sort()) === canonical([...expectedRatios].sort()),
1346| 
1347| exec
1348| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; python3 oracle/reference_math.py tests/fixtures/AA-01 |head; tail /tmp/r13-; which python3; node -e 'console.log(require(\"child_process\").spawnSync(\"python3\",[\"--version\"]).error)'" in /home/hatch/workspace/p048-establishment-r13
1349|  succeeded in 52611ms:
1350| ## p048-r13
1351| ?? evidence/review/astra_output_round13.txt
1352| ?? evidence/review/astra_prompt_round13.md
1353| 1e52bcb
1354| run typecheck 0
1355| 
1356| > actionaudit@0.1.0 typecheck
1357| > tsc --noEmit
1358| 
1359| test 1
1360|  Test Files  4 failed | 54 passed (58)
1361|       Tests  23 failed | 661 passed (684)
1362|    Start at  10:12:03
1363|    Duration  33.03s (tests 76%, import 12%, transform 10%, worker 2%)
1364| 
1365|     Isolate  58 workers spawned · ~585ms startup each (spawn + environment, per file)
1366|              at least ~10.73s faster with isolate: false — reuses workers across files instead of one per file
1367| 
1368| run verify:fixtures 1
1369| PASS types.ts LIMITS maxActionRows 10000
1370| PASS types.ts LIMITS maxIntradayRows 250000
1371| PASS types.ts LIMITS maxFileBytes 25 MiB
1372| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
1373| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
1374| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
1375| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
1376| verify:fixtures FAILED (8 check(s))
1377| 
1378|  succeeded in 391ms:
1379| {
1380|   "fixture": "AA-01",
1381|   "splits": [
1382|     {
1383|       "exDate": "2026-03-09",
1384|       "num": "2",
1385|       "den": "1",
1386|       "ratio": "2",
1387|       "priceFactor": "0.5",
1388|       "volumeFactor": "2"
1389| PASS types.ts LIMITS maxSymbols 20
1390| PASS types.ts LIMITS maxPriceRows 100000
1391| PASS types.ts LIMITS maxActionRows 10000
1392| PASS types.ts LIMITS maxIntradayRows 250000
1393| PASS types.ts LIMITS maxFileBytes 25 MiB
1394| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
1395| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
1396| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
1397| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
1398| verify:fixtures FAILED (8 check(s))
1399| /usr/bin/python3
1400| Error: spawnSync python3 EPERM
1401|     at Object.spawnSync (node:internal/child_process:1191:20)
1402|     at Object.spawnSync (node:child_process:929:24)
1403|     at [eval]:1:38
1404|     at runScriptInThisContext (node:internal/vm:219:10)
1405|     at node:internal/process/execution:451:12
1406|     at [eval]-wrapper:6:24
1407|     at runScriptInContext (node:internal/process/execution:449:60)
1408|     at evalFunction (node:internal/process/execution:283:30)
1409|     at evalTypeScript (node:internal/process/execution:295:3)
1410|     at node:internal/main/eval_string:71:3 {
1411|   errno: -1,
1412|   code: 'EPERM',
1413|   syscall: 'spawnSync python3',
1414|   path: 'python3',
1415|   spawnargs: [ '--version' ]
1416| }
1417| 
1418| exec
1419| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; npm run verify:fixtures >/tmp/r13fixtures 2>&1; echo fixtures=$?; tail -2 /tmp/r13fixtures; npm test >/tmp/r13unit 2>&1; echo unit=$?; tail -10 /tmp/r13unit' in /home/hatch/workspace/p048-establishment-r13
1420| exec
1421| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright; cd evidence/review
1422| sed s/r12/r13/ vitest.r12.config.ts > vitest.r13.config.ts
1423| head -70 r12.test.ts > r13.test.ts
1424| cat >> r13.test.ts <<'EOF'
1425| import { detectSplitHypotheses, checkSplitEvent } from '../../src/core/split-audit'
1426| const day=(i:number)=>'2026-03-'+String(i).padStart(2,'0')
1427| const rows=(cs:number[])=>cs.map((c,i)=>price(day(i+5),c,i+2,'EUR'))
1428| const split=(d=10)=>({...action('stock_split',undefined,d,'EUR',day(d)),splitNum:4n,splitDen:1n})
1429| const finding=(r:AuditReport)=>r.findings.find(f=>f.category==='SPLIT')"'!
1430| for(const x of [1.2,1.42,1.5,2.5,7.07,.65,.909,2,1.84,2.16]){
1431|  for(const merged of [true,false])it((merged?'"'merged ':'single ')+x,()=>{
1432|  const a=Math.round(x*1000)
1433|  const k=x<1?.94:x===2.5?1.045:x===2||x===1.84||x===2.16?1:1.078
1434|  const cs=merged?[a,a,a,a,a,1000,a/4,a/4,a/4,a/4,a/4]:
1435|  [a*k*k,a*k*k,a*k*k,a*k,a,1000,1000/k,1000/k/k,1000/k/k,1000/k/k]
1436|  const f=finding(coreReport(rows(cs),[]))
1437|  if("'!merged && [1.2,.909].includes(x)){expect(f).toBeUndefined();return}
1438|  console.log(f?.status,f?.hypothesis)
1439|  expect(f.status).toMatch(/SUSPECTED|INDETERMINATE/)
1440|  expect(f.hypothesis).toContain('"'window '+day(5)+' to '+day(cs.length+4))
1441|  expect(f.hypothesis).toContain('ratio of '+x+' on '+day(10))
1442|  expect(f.hypothesis.includes('split-like ratio of '+x+' on')).toBe([2,1.84,2.16].includes(x))
1443|  })
1444| }
1445| for(const d of [8,9,10,11,0])it('drop '+d,async()=>{
1446|  const f=finding(await workerReport([...pre,d?bad(d):possible,...post],record))
1447|  expect(f.hypothesis).toContain(([8,11].includes(d)?'single-day':'surviving-row')+' ratio 4')
1448|  expect(f.supportingEvidence.find(e=>e.formulaId==='SPLIT.ACTION_RECORD')"'!.explanation.includes('"'cannot be proven')).toBe("'!d||d===10)
1449| })
1450| it('"'same date cannot bind record',()=>{
1451|  const rs=rows([100,25]);rs[1]"'!.date=rs[0]!.date
1452|  expect(detectSplitHypotheses(rs,[split(5)],CONFIG).some(h=>h.declaredExDate)).toBe(false)
1453| })
1454| it('"'neighbors',()=>{
1455|  const h=detectSplitHypotheses(rows([100,100,100,100,100,25,25,25,25,25]),[split(7),split(),split(13)],CONFIG).find(h=>h.eventDate===EVENT_DATE)"'!
1456|  expect([h.windowStartDate,h.windowEndDate]).toEqual([day(7),day(12)])
1457| })
1458| for(const side of ['"'pre','post'])it('volume '+side,()=>{
1459|  const rs=rows([100,100,100,100,100,25,25,25])
1460|  rs.forEach((r,i)=>{if((i<5)===(side==='pre'))r.volume=0n})
1461|  const c=checkSplitEvent(rs,split(),CONFIG)
1462|  console.log(c.volume,c.missingEvidence,finding(coreReport(rs,[])).hypothesis)
1463|  expect(c.volume.observedRatio?.toString()).toBe(side==='pre'?undefined:'0')
1464| })
1465| it('stable mixed gap',async()=>{
1466|  const run=async()=>serializeReport({...await workerReport([...pre,bad(10),possible,bad(9),p(11,50),...post.slice(1)],[]),createdAt:'T'})
1467|  expect(await run()).toEqual(await run())
1468| })
1469| EOF
1470| tail -2 /tmp/r13fixtures; tail -4 /tmp/r13unit
1471| cd ../..
1472| node_modules/.bin/vitest run --config evidence/review/vitest.r13.config.ts --reporter verbose >/tmp/probe13 2>&1; echo "'$?; grep -E '"'×|Tests |SUSPECTED|INDETERMINATE|Error:' /tmp/probe13|head -40" in /home/hatch/workspace/p048-establishment-r13
1473|  succeeded in 7720ms:
1474| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
1475| verify:fixtures OK (all checks passed)
1476| 
1477| 
1478|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-r13
1479| 
1480| 1
1481| SUSPECTED_ANOMALY X close moved by a close ratio of 1.2 on 2026-03-10 and by a further split-like ratio of 3.333333333333333333333333333 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1482| SUSPECTED_ANOMALY X close moved by a split-like ratio of 1.42 on 2026-03-10 and by a further split-like ratio of 2.816901408450704225352112676 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1483| SUSPECTED_ANOMALY X close moved by a split-like ratio of 1.42 on 2026-03-10, a window-median ratio of 1.917623696739520331783416762 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
1484| SUSPECTED_ANOMALY X close moved by a split-like ratio of 1.5 on 2026-03-10 and by a further split-like ratio of 2.666666666666666666666666667 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1485|  × evidence/review/r13.test.ts > merged 1.42 178ms
1486|  × evidence/review/r13.test.ts > single 1.42 96ms
1487| SUSPECTED_ANOMALY X close moved by a split-like ratio of 1.5 on 2026-03-10, a window-median ratio of 2.025658834584000582892240242 (window 2026-03-05 to 2026-03-14; candidate 2:1, window-median volume ratio 1) with no split action record.
1488| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2.5 on 2026-03-10 and by a further split-like ratio of 1.6 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1489| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2.5 on 2026-03-10, a window-median ratio of 2.981296501562499663396718491 (window 2026-03-05 to 2026-03-14; candidate 3:1, window-median volume ratio 1) with no split action record.
1490|  × evidence/review/r13.test.ts > merged 1.5 17ms
1491|  × evidence/review/r13.test.ts > single 1.5 17ms
1492|  × evidence/review/r13.test.ts > merged 2.5 74ms
1493| SUSPECTED_ANOMALY X close moved by a split-like ratio of 7.07 on 2026-03-10 and by a further split-like ratio of 0.5657708628005657708628005658 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1494| SUSPECTED_ANOMALY X close moved by a split-like ratio of 7.07 on 2026-03-10, a window-median ratio of 9.547605307005921651907575008 (window 2026-03-05 to 2026-03-14; candidate 10:1, window-median volume ratio 1) with no split action record.
1495| SUSPECTED_ANOMALY X close moved by a split-like ratio of 0.65 on 2026-03-10 and by a further split-like ratio of 6.153846153846153846153846154 on 2026-03-11, a combined window ratio of 4 (window 2026-03-05 to 2026-03-15; candidate 4:1, window-median volume ratio 1) with no split action record.
1496|  × evidence/review/r13.test.ts > single 2.5 18ms
1497|  × evidence/review/r13.test.ts > merged 7.07 78ms
1498|  × evidence/review/r13.test.ts > single 7.07 9ms
1499| SUSPECTED_ANOMALY X close moved by a split-like ratio of 0.65 on 2026-03-10, a window-median ratio of 0.5074868239999998435149687462 (window 2026-03-05 to 2026-03-14; candidate 1:2, window-median volume ratio 1) with no split action record.
````

