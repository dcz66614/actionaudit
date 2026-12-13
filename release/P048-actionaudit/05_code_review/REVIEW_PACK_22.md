## evidence/review/astra_output_round11.txt (part 3/3)
SHA-256: 2d2daf1eed86c203c9448fae4593c35bd0eb51eb3dcca1101a683937c0690f3f
Bytes: 191763
Lines: 2779
Part: 3/3, lines 2423-2779

````text
2423| Product source remains unchanged. I created only the local review probes and their Vitest configuration.
2424| 
2425| ## 1. Per-item verdicts
2426| 
2427| Code references below are relative to `src/core/`. The regression test abbreviations refer to these files.
2428| 
2429| - **R10** — `tests/unit/repro-r10-coordinator.test.ts`
2430| - **F10** — `tests/unit/fix10-regressions.test.ts`
2431| - **R11** — `evidence/review/r11.test.ts`
2432| 
2433| | ID | Verdict | Code evidence | Regression test location |
2434| |---|---|---|---|
2435| | E-01 | **FIXED** | `split-audit.ts:324–367,518–540,873–884`; `evidence.ts:92–102` | R10:87 `E-01a recorded split ACTION_RECORD qualifies the first trading day after a currency-conflict drop`; R10:100 `E-01b recorded split ACTION_RECORD qualifies the first trading day after a bad-numeric drop`; F10:147 `names definite and possible price drops together and excludes reliably out-of-gap rows` |
2436| | E-02 | **FIXED** | `distribution-audit.ts:558,583,614,1205–1213` | R10:110 `E-02 a joint finding names the sibling unknown category instead of claiming completeness`; F10:200 `keeps complete inputs and names a sibling proven-negative contradiction in joint evidence` |
2437| | E-03 | **FIXED** | `distribution-audit.ts:692–703,901–909`; `audit.ts:216–223` | R10:122 `E-03 a displayed joint per-event multiplier discloses the common-basis assumption`; R10:135 `E-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption`; F10:223 `reports joint amounts and reliance under $semantics ($completeAmount)` |
2438| | E-04 | **PARTIALLY_FIXED** | `distribution-audit.ts:154–162,180–183,510–519,604–610,924–926,1143–1146` | R10:150 `E-04 a declared currency conflict identifies the conflicting rows`; F10:259 `lists only ordinary component rows in the ordinary reason and lists all participants in the joint evidence`; failing R11:143 `ordinary excludes zero` |
2439| | E-05 | **FIXED** | `distribution-audit.ts:185–197,527–533,588–597` | R10:162 `X-01 two undeclared cash rows are not summed into a proven undeclared subtotal`; F10:286 `presents $breakdown` |
2440| | E-06 | **FIXED** | `split-audit.ts:500–515,600–606,858–862`; `audit.ts:216–223` | R10:177 `X-02 a zero pre-split median still discloses common-basis reliance (core API)`; F10:304 `withholds the price check for a zero $zeroSide median ($currency)` |
2441| | E-07 | **FIXED** | `split-audit.ts:950–968,1019–1043`; `evidence.ts:150–160` | R10:200 `X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day`; F10:345 `names the bad-numeric drop in both the first ratio and the hypothesis`; F10:360 `qualifies the ratio and hypothesis when a dropped price row has no reliable date` |
2442| | F-04 | **PARTIALLY_FIXED** | `distribution-audit.ts:692–703`; `split-audit.ts:508–515`; `evidence.ts:118–121`; `audit.ts:216–223` | R10:281 `C5 an all-undeclared CONSISTENT distribution discloses the assumption and qualifies completeness`; F10:223 joint-amount suite; failing R11:162 `pre-only expected median discloses basis` |
2443| | K-03 | **PARTIALLY_FIXED** | `split-audit.ts:504–509,600,858–862,1019–1043`; `evidence.ts:103–105,165–168` | R10:110 joint-completeness regression; F10:304 zero-median suite; failing R11:108 `zero pre evidence agrees` and R11:169 `combined move is not dated to first leg` |
2444| 
2445| ### Verdict boundaries
2446| 
2447| - E-06 satisfies the original disclosure requirement. The newly introduced contradiction concerning computability is separately recorded as D-01 under K-03.
2448| - E-07 satisfies the original merged-anchor requirement to avoid calling a gap-spanning observation a single-day ratio. The recorded-hypothesis channel and mixed-gap explanation have separate findings.
2449| - E-04 remains partial because the conflict attribution itself includes a demonstrably nonparticipating row.
2450| - F-04 remains partial because the disclosure requirement covers every presented computation that depends on the assumption, including a pre-window-only expected price.
2451| 
2452| ## 2. E-06 special-review ruling
2453| 
2454| ### (a) Zero pre-median handling — accept the conservative conclusion change, with a qualification
2455| 
2456| The current implementation contains the following logic.
2457| 
2458| | Operation | Evidence | Result |
2459| |---|---|---|
2460| | Calculate pre/post close medians | `split-audit.ts:500–501` | A zero median is retained as a numeric median. |
2461| | Prepare the price-check numerator | `split-audit.ts:504–506` | A zero pre-median becomes unavailable to `checkSide`. |
2462| | Divide numerator by denominator | `decimal.ts:49–50` | Only a zero denominator prevents arithmetic division. |
2463| | Determine split conclusion | `split-audit.ts:428–444` | Undefined price support returns `INDETERMINATE`. |
2464| | Calculate volume ratio | `split-audit.ts:510–512,606` | Zero pre-volume median prevents division. |
2465| | Explain unavailable price checks | `split-audit.ts:600–601` | Both zero pre- and post-price medians receive missing-evidence sentences. |
2466| 
2467| There is an important mathematical distinction. With a pre-median of zero and post-median of 50, the arithmetic ratio is defined as `0 / 50 = 0`. A zero post-median or zero pre-volume median instead creates a zero denominator.
2468| 
2469| I accept treating a zero price median as **unusable for split-factor inference**. This is a defensible validity rule for a multiplicative price comparison and produces the conservative result.
2470| 
2471| I do not accept describing the underlying arithmetic as impossible while simultaneously presenting its result.
2472| 
2473| The cited PROJECT_BOOK §8.2 window-median definition supports reviewing the pre/post calculation. The specification itself is absent from this worktree, so I cannot independently establish whether it expressly requires rejecting a zero numerator. The conservative conclusion change should therefore be understood as an implementation validity decision.
2474| 
2475| **Conclusion direction verified.** Removing the observed ratio prevents entry into the supported or refuted price branches. The resulting price support is undefined and `splitConclusion` returns `INDETERMINATE`. No strengthened conclusion follows from this change.
2476| 
2477| ### (b) FIX10's correction of the R10 premise — accurate
2478| 
2479| Historical source at `116c193` establishes the behavior.
2480| 
2481| | Historical evidence | Implication |
2482| |---|---|
2483| | `src/core/split-audit.ts:459–460` | The unmodified pre-median was passed to `checkSide`. |
2484| | `src/core/split-audit.ts:201–208` | A defined numerator of zero was accepted and its ratio evaluated. |
2485| | `src/core/decimal.ts:49–50` | The calculation rejected only zero denominators. |
2486| | `src/core/split-audit.ts:383–392` | Unsupported price evidence without a matching concrete alternative returned `SUSPECTED_ANOMALY`. |
2487| | `src/core/split-audit.ts:462–463` | The disclosure predicate was true for a defined zero ratio with entirely undeclared currencies. |
2488| | `src/core/audit.ts:216–223` | The assumption was propagated into report limitations. |
2489| 
2490| The original repro at `tests/unit/repro-r10-coordinator.test.ts:177–198` supplies `[0, 0, 100]` before the split and `[50, 50, 50]` afterward. It asserts that `observedRatio` is undefined at line 189.
2491| 
2492| That assertion was incompatible with the historical implementation. It failed before the later disclosure assertion could establish an omission.
2493| 
2494| The historical outcome was therefore:
2495| 
2496| - Arithmetic price ratio `0`
2497| - Unsupported recorded factor
2498| - `SUSPECTED_ANOMALY`
2499| - Common currency basis disclosed
2500| 
2501| **FIX10_REPORT §5.1 accurately corrects the R10 premise.** I verified the historical behavior from source and the migrated assertions. I did not execute a separate historical checkout.
2502| 
2503| ### (c) Presented ratio versus withheld ratio — P1 contradiction
2504| 
2505| **Defect confirmed, D-01.**
2506| 
2507| The recorded-hypothesis builder calculates a quotient from the same window medians at `split-audit.ts:858–862`. It records the calculated ratio and invokes the window check at lines 876–890.
2508| 
2509| The hypothesis renders that number at `evidence.ts:103–105`.
2510| 
2511| The same finding consequently contains both statements:
2512| 
2513| > the window-median close ratio is 0
2514| 
2515| > A zero pre-split median close prevents computing the price ratio.
2516| 
2517| These refer to the same pre/post medians and the same quotient. There is no indication that the second sentence means a distinct quantity or merely the suitability of the ratio for inference.
2518| 
2519| The existing F10 test at `tests/unit/fix10-regressions.test.ts:304–327` explicitly accepts both statements. Its passing result consequently preserves this contradiction.
2520| 
2521| The appropriate repair is to distinguish arithmetic availability from inferential validity throughout the finding, or consistently withhold the ratio.
2522| 
2523| ## 3. Statement-scope spot checks
2524| 
2525| | # | Result | Evidence and ruling |
2526| |---|---|---|
2527| | 1. Dropped observations and global claims | **FAIL** | The classifier at `split-audit.ts:290–322,324–345` correctly separates definite and possible rows. Recorded first-day evidence uses both sets at lines 518–540 and `evidence.ts:92–102`. However, the recorded hypothesis still labels its anchor ratio single-day at `evidence.ts:105`. The merged mixed-gap explanation drops the possible clause at `split-audit.ts:1027–1034`. See D-05 and D-06. |
2528| | 2. Joint completeness fallback | **PASS** | `distribution-audit.ts:558,614,1205–1213` includes sibling unknown rows by date and identity and suppresses the completeness fallback. The three-event middle-unknown probe passes. The proven-negative variant preserves the literally true declarations-complete sentence and identifies the negated theory at lines 930–936. |
2529| | 3. Joint presentation and disclosure predicate | **PASS** | `distribution-audit.ts:692–703,901–909` uses the same eligibility predicate and usable nonzero `prevClose` guard. A multiplier cannot be presented without D. When `priceComparisonProven` is false, numeric D can appear with an unknown multiplier. The zero-previous-close and D-only probes pass. |
2530| | 4. Per-row currency-conflict attribution | **FAIL** | The main universe correctly excludes zero amounts and non-endpoint prices at `distribution-audit.ts:510–519`. Joint evidence uses that universe at lines 924–926. The ordinary conflict reason instead uses unfiltered amount rows at lines 604–610, introducing a false GBP participant in D-04. |
2531| | 5. Undeclared-row boundary | **PASS** | `distribution-audit.ts:185–197,588–597` sorts declared currency groups and appends each undeclared amount separately in input order. Existing tests cover unequal undeclared amounts and declared subtotals. The additional zero-amount probe produced `EUR 2 + undeclared 3 + undeclared 0 + undeclared 1`. |
2532| | 6. Same-finding evidence consistency | **FAIL** | The joint unknown/completeness and numeric-D checks passed. The zero-median hypothesis contradicts missing evidence, and a merged two-leg jump attributes its combined ratio to the first leg's date. See D-01 and D-02. |
2533| | 7. Conclusion conservativeness | **PASS** | The fix-10 diff changes the price-check input at `split-audit.ts:504–506`, which leads to the conservative branch at lines 428–430. The other reviewed changes affect disclosure or evidence presentation. No newly strengthened conclusion was identified. |
2534| 
2535| ### Dropped-row edge-case details
2536| 
2537| | Scenario | Observed behavior |
2538| |---|---|
2539| | Reliable, certain date exactly on the recorded ex-date | Included as definite when before the first surviving post row. |
2540| | Reliable date before the ex-date | Excluded from the recorded first-post gap. |
2541| | Reliable date outside the gap | Excluded even when symbol attribution is uncertain. |
2542| | Reliable in-gap date with uncertain symbol | Included as possible. |
2543| | Unreliable date | Included as possible when the row remains potentially applicable. |
2544| | Dropped action in the gap | Excluded from the price-gap classification. |
2545| | Multiple definite rows | Sorted by date and rendered with `fall`. |
2546| | One definite row | Rendered with `falls`. |
2547| | Possible rows | Rendered with `may fall` by the shared formatter. |
2548| | Both sets in recorded first-day evidence | Both clauses included. |
2549| | Both sets in merged anchor evidence | Both sets enter `rowRefs`, but only the definite set is described. |
2550| 
2551| The relevant shared formatting implementation is `split-audit.ts:350–367`. The merged anchor branch independently constructs its explanation at lines 1025–1034, which accounts for the divergence.
2552| 
2553| ## 4. Regression spot checks
2554| 
2555| ### 4.1 Gates and exact results
2556| 
2557| | Gate | Result | Exit code |
2558| |---|---|---:|
2559| | `npm run typecheck` | PASS | 0 |
2560| | `npm run verify:fixtures` | PASS, all eight fixtures | 0 |
2561| | `npm test` | PASS, 594/594 tests, 52/52 files | 0 |
2562| | Migrated R10 suite | PASS, 15/15 | 0 within full unit gate |
2563| | R11 probes | 6 passed, 6 failed | 1 |
2564| | Combined targeted R10 + R11 run | 21 passed, 6 failed, 27 total | 1 |
2565| 
2566| The initial sandboxed fixture check exited 1 because all eight Python oracle launches encountered `EPERM`. The initial sandboxed unit run similarly produced 571 passes and 23 failures. The authorized local reruns completed successfully with the results above.
2567| 
2568| No live system was contacted. I inspected the performance gate without launching a browser or running the end-to-end suite.
2569| 
2570| ### 4.2 AA-01 through AA-08 exact conclusion sets
2571| 
2572| The hand-checked expected finding multisets are in `tests/unit/audit.test.ts:72–87`, with the fixture assertions beginning at line 87. The unit suite passed, and `verify:fixtures` reported all eight expected JSON files equal to their oracle results field for field.
2573| 
2574| | Fixture | Exact finding multiset |
2575| |---|---|
2576| | AA-01 | `SPLIT:CONSISTENT` |
2577| | AA-02 | `SPLIT:CONSISTENT` |
2578| | AA-03 | `SPLIT:SUSPECTED_ANOMALY` |
2579| | AA-04 | `DISTRIBUTION:CONSISTENT` |
2580| | AA-05 | `DISTRIBUTION:INDETERMINATE` |
2581| | AA-06 | `DISTRIBUTION:INDETERMINATE` |
2582| | AA-07 | `SESSION:SUSPECTED_ANOMALY` |
2583| | AA-08 | `SESSION:INDETERMINATE` |
2584| 
2585| **PASS.** The fixture expectations and their multiset assertions were unchanged by fix-10.
2586| 
2587| ### 4.3 Deterministic serialization
2588| 
2589| **PASS.**
2590| 
2591| - `tests/unit/repro-r10-coordinator.test.ts:290–300` compares serialized joint-unknown reports from two executions.
2592| - `evidence/review/r11.test.ts:125–127` separately compares serialized reports from repeated recorded and merged mixed-gap audits.
2593| - Both report pairs were byte-identical.
2594| - `split-audit.ts:350–367,950–958` uses deterministic date ordering for definite rows and preserves possible-row traversal order.
2595| 
2596| This establishes repeatability for identical input ordering.
2597| 
2598| ### 4.4 Performance gate proving power
2599| 
2600| **PASS for unchanged gate strength.**
2601| 
2602| `git diff 9f8370a..5a38b75 --stat` showed 18 changed files. Neither `tests/privacy/perf.spec.ts` nor the e2e flow tests were changed.
2603| 
2604| | Assertion | Location in `tests/privacy/perf.spec.ts` |
2605| |---|---|
2606| | Wait for each imported file and mapping | 55–59 |
2607| | Require rendered results and no error box | 63–65 |
2608| | Exact manifest row counts | 68–69 |
2609| | Planted split finding must be visible | 71–72 |
2610| | Three timed attempts | 84–88 |
2611| | Minimum elapsed time compared with limit | 90–96 |
2612| | 50,000 daily rows, 5,000 ms limit | 99–108 |
2613| | 2,500 daily and 250,000 intraday rows, 8,000 ms limit | 113–125 |
2614| | Console-error checks | 110,127 |
2615| 
2616| The planted-anomaly assertion requires a visible split finding. It does not independently verify the exact planted event's identity or status. That existing limitation remains unchanged.
2617| 
2618| This is a source-level ruling on the gate's proving power. I obtained no new timing measurements.
2619| 
2620| ### 4.5 FIX10_REPORT §4 assertion rewrites
2621| 
2622| **PASS.** The diff contains exactly five rewritten assertions.
2623| 
2624| | Test location | Preserved assertion | Additional evidence pinned |
2625| |---|---|---|
2626| | `tests/unit/fix7-regressions.test.ts:69` | Ordinary uncomputable because of conflicting currencies | Action rows 2 USD and 3 EUR |
2627| | `tests/unit/fix7-regressions.test.ts:73–74` | Full observed category and ordinary presentation | Same two action identities and currencies |
2628| | `tests/unit/fix8-regressions.test.ts:139` | Ordinary conflict in record evidence | Action rows 2 USD and 3 EUR |
2629| | `tests/unit/fix8-regressions.test.ts:140` | Ordinary conflict in hypothesis | Same two action identities and currencies |
2630| | `tests/unit/fix8-regressions.test.ts:173–176` | Currency conflict prevents comparison with prices | Three EUR action rows and two USD price endpoints |
2631| 
2632| No assertion was deleted or changed to a less-specific matcher. Each replacement retains the original substantive clause and adds row identity.
2633| 
2634| ### 4.6 Repro migration byte check
2635| 
2636| **PASS.** Direct comparison of the historical and migrated files returned exit code 0.
2637| 
2638| ```bash
2639| git show 9f8370a:evidence/review/repro-r10-coordinator.test.ts \
2640|   | cmp - tests/unit/repro-r10-coordinator.test.ts
2641| ```
2642| 
2643| The migration is byte-identical.
2644| 
2645| ## 5. New findings
2646| 
2647| Specification references below follow the prior review reports and coordinator rulings. The PROJECT_BOOK text itself was unavailable for independent verification.
2648| 
2649| ### D-01 — P1 — Recorded zero-median finding contradicts itself
2650| 
2651| **Location:** `src/core/split-audit.ts:504–506,600,858–862,876–890`; `src/core/evidence.ts:103–105`.
2652| 
2653| **Trigger:** A recorded 2:1 split with pre-window closes `[0,0,100]` and post-window closes `[50,50,50]`, supplied through the core API.
2654| 
2655| **Observed:** The finding correctly receives `INDETERMINATE`. Its hypothesis presents a window-median close ratio of zero while its missing evidence says the price ratio cannot be computed.
2656| 
2657| **Expected:** Under PROJECT_BOOK §§7.4 and 8.2 and the K-03 provability contract, the report must consistently describe the same quotient. It may state that zero is the arithmetic ratio but unusable for split-factor inference, or withhold its numerical presentation consistently.
2658| 
2659| **Local regression:** `evidence/review/r11.test.ts:108–113`, `zero pre evidence agrees` — **FAIL**.
2660| 
2661| **Release impact:** Blocking. The evidence contradicts itself even though its conclusion is conservative.
2662| 
2663| ---
2664| 
2665| ### D-02 — P1 — Merged hypothesis attributes a combined move to the first leg's date
2666| 
2667| **Location:** `src/core/split-audit.ts:920–925,968–988,1019–1043`; `src/core/evidence.ts:165–168`.
2668| 
2669| **Trigger:** Supply an unrecorded split-like series with closes of 100 through March 9, 50 on March 11, and 25 from March 12 onward. No dropped row is needed.
2670| 
2671| **Observed:** The two individual anchor ratios are both 2. The combined window ratio is 4. The hypothesis nevertheless states:
2672| 
2673| > X close moved by a split-like ratio of 4 on 2026-03-11 (candidate 4:1, window-median volume ratio 4) with no split action record.
2674| 
2675| On March 11 the supplied close moved from 100 to 50. The second factor-of-two movement occurred on March 12. The accompanying per-anchor evidence establishes these two separate movements.
2676| 
2677| **Expected:** PROJECT_BOOK §§6.2 and 7.4 require attributing the combined window result to the observation interval or merged hypothesis. The first anchor may identify the event for indexing purposes, but it cannot establish that the full combined movement occurred on that date.
2678| 
2679| **Local regression:** `evidence/review/r11.test.ts:169–173`, `combined move is not dated to first leg` — **FAIL**.
2680| 
2681| **Release impact:** Blocking. The finding makes a temporal claim contradicted by its own supplied observations and individual anchor evidence.
2682| 
2683| ---
2684| 
2685| ### D-03 — P2 — Expected post-split median lacks assumption disclosure when only pre-event prices exist
2686| 
2687| **Location:** `src/core/split-audit.ts:500–515`; `src/core/evidence.ts:115–121`; `src/core/audit.ts:216–223`.
2688| 
2689| **Trigger:** Supply three undeclared-currency pre-event prices `[80,100,120]`, a recorded 4:1 split, and no post-event prices.
2690| 
2691| **Observed:** The finding presents an expected post-split median close of 25. The report has neither a common-basis limitation nor an equivalent missing-evidence disclosure. The status remains `INDETERMINATE`.
2692| 
2693| The disclosure predicate requires both close medians to exist at `split-audit.ts:508`, while the expected post-split median at line 515 depends only on the pre-median.
2694| 
2695| **Expected:** PROJECT_BOOK §§7.4 and 11 and the F-04 coordinator ruling require disclosure for every presented computation relying on the all-undeclared common currency basis. Computing a median from three undeclared price observations and deriving a numerical expected price qualifies.
2696| 
2697| **Local regression:** `evidence/review/r11.test.ts:162–168`, `pre-only expected median discloses basis` — **FAIL**.
2698| 
2699| ---
2700| 
2701| ### D-04 — P2 — Ordinary conflict explanation falsely includes a zero-amount currency participant
2702| 
2703| **Location:** `src/core/distribution-audit.ts:154–162,180–183,510–519,527–533,604–610`.
2704| 
2705| **Trigger:** Supply cash dividends of EUR 2, USD 1 and GBP 0 with EUR price endpoints.
2706| 
2707| **Observed:** The main conflict sentence excludes the zero GBP row correctly. The ordinary calculation's hypothesis identifies all three rows as conflicting, including `actions:actions.csv:4 (GBP)`.
2708| 
2709| The basis calculation excludes zero amounts. The ordinary conflict explanation subsequently enumerates unfiltered `amountRows`.
2710| 
2711| **Expected:** PROJECT_BOOK §§6.3 and 7.4 and the prior F-03 zero-amount invariance ruling require conflict attribution to identify the rows that participate in the failed currency comparison. The GBP zero amount cannot contribute to that failure.
2712| 
2713| **Local regression:** `evidence/review/r11.test.ts:143–147`, `ordinary excludes zero` — **FAIL**.
2714| 
2715| ---
2716| 
2717| ### D-05 — P3 — Recorded hypothesis still calls a gap-spanning ratio single-day
2718| 
2719| **Location:** `src/core/evidence.ts:92–105`; `src/core/split-audit.ts:873–890`.
2720| 
2721| **Trigger:** Supply a March 10 split record, surviving prices on March 9 and March 11, and a dropped March 10 price row.
2722| 
2723| **Observed:** The recorded hypothesis qualifies the first surviving observation and identifies the dropped price row. It then describes the March 9 to March 11 anchor as a `single-day ratio`.
2724| 
2725| **Expected:** PROJECT_BOOK §§6.2 and 7.4 and the E-07 wording ruling require qualifying gap-spanning ratios as ratios between surviving observations. The same terminology should apply to this recorded-hypothesis channel.
2726| 
2727| **Local regression:** `evidence/review/r11.test.ts:114–118`, `recorded gap avoids single-day claim` — **FAIL**.
2728| 
2729| The nearby gap disclosure mitigates this wording defect. I retain E-07 as fixed for its original merged-evidence channel.
2730| 
2731| ---
2732| 
2733| ### D-06 — P3 — Mixed merged-anchor explanation omits possible dropped observations
2734| 
2735| **Location:** `src/core/split-audit.ts:1023–1042`.
2736| 
2737| **Trigger:** Supply a merged split-like jump whose first anchor gap contains one definite dropped price observation, one uncertain-symbol row dated within the gap, and one unreliable-date row.
2738| 
2739| **Observed:** All three dropped rows appear in `rowRefs`. The anchor explanation describes only the definite row because the possible-row branch is an `else if`.
2740| 
2741| The recorded formatter already supports both clauses at `split-audit.ts:350–367`.
2742| 
2743| **Expected:** PROJECT_BOOK §§6.2 and 7.4 and the fix-10 two-set ruling require preserving the distinction between definite and possible observations when describing mixed gaps. The explanatory text should acknowledge both classifications consistently with its row references.
2744| 
2745| **Local regression:** `evidence/review/r11.test.ts:119–124`, `mixed merged gap explains possible too` — **FAIL**.
2746| 
2747| The definite-row statement remains true, and the possible rows remain referenced. I classify the missing explanation as wording precision.
2748| 
2749| ## 6. Overall verdict and freeze decision
2750| 
2751| | Severity | Count | Findings |
2752| |---|---:|---|
2753| | P0 | 0 | None |
2754| | P1 | **2** | D-01, D-02 |
2755| | P2 | 2 | D-03, D-04 |
2756| | P3 | 2 | D-05, D-06 |
2757| 
2758| **T014 release freeze: NO-GO.**
2759| 
2760| The required zero-P0/P1 threshold is unmet. D-01 and D-02 should be corrected before freeze. The conservative E-06 status change can remain, provided its explanation consistently distinguishes the arithmetic result from its suitability for inference.
2761| 
2762| The remaining P2/P3 findings should be addressed in the same evidence-scope correction where practical.
2763| 
2764| ### Review artifacts
2765| 
2766| - [Round 11 behavioral probes](evidence/review/r11.test.ts)
2767| - [Round 11 Vitest configuration](evidence/review/vitest.r11.config.ts)
2768| 
2769| Reproduce the targeted review locally with:
2770| 
2771| ```bash
2772| export npm_config_cache=~/workspace/tmp-cache/npm
2773| export TMPDIR=~/workspace/tmp-cache/tmp
2774| 
2775| node_modules/.bin/vitest run \
2776|   --config evidence/review/vitest.r11.config.ts
2777| ```
2778| 
2779| Expected result on `5a38b75` is **21 passed and 6 failed**, comprising all 15 migrated regressions and 12 new probes. The six failing assertions correspond to D-01 through D-06.
````

## evidence/review/astra_output_round12.txt (part 1/3)
SHA-256: 3aa11522021e7da54fb23d2cbf03707882b25c23bbb94c26996130eae60ef2e2
Bytes: 196459
Lines: 2853
Part: 1/3, lines 1-856

````text
0001| OpenAI Codex v0.177.3
0002| --------
0003| workdir: /home/hatch/workspace/p048-establishment-r12
0004| model: gpt-6.3-astra
0005| provider: openai
0006| approval: on-request
0007| sandbox: workspace-write [workdir, /tmp, $TMPDIR]
0008| reasoning effort: none
0009| reasoning summaries: none
0010| session id: 01a26ecd-bf68-7990-849d-6b16a67105be
0011| --------
0012| user
0013| This is an authorized defensive code review of our own open-source project ActionAudit before public release. It is read-only local analysis of the source in this workspace. Do not develop any tooling for unauthorized use and do not contact any live system. Reproduction steps, where needed, are local behavioral tests run against the local code only. The goal is to verify correctness and evidence quality so issues can be fixed before release.
0014| 
0015| You are the round 12 targeted re-reviewer for P048 ActionAudit (T013). The workspace is the current directory (commit 1b09a5f, branch p048-r12). Read these first: 05_code_review/REVIEW_REPORT_R11.md, 05_code_review/FIX11_REPORT.md, and the last two sections of 00_control/BUILD_LOG.md (fix-11 rulings and merge record). fix-11 (commits 9d5fb74, f50c078) claims to fix D-01..D-07 from round 11.
0016| 
0017| ## Task 1 — Per-item verdicts (10 items)
0018| Give a verdict for each of D-01..D-07 and the three R11 PARTIAL items E-04, F-04, K-03: FIXED / PARTIALLY_FIXED / NOT_FIXED. Each verdict must cite code evidence (file:line) and the regression test location (test file + test name). Verdict standard (same as rounds 5-11): if the original defect is fixed but a new independent channel omission exists, keep FIXED and report the new channel as a new finding; if the same contract still has a direct counterexample, mark PARTIALLY_FIXED. Judge D-items by their original R11 trigger plus the same contract; judge E-04 by the per-row naming contract (conflict sentences name exactly the participating rows); judge F-04 by the disclosure contract (every presented computation that relies on the all-undeclared common-basis assumption must be disclosed); judge K-03 by the full evidence-provability contract (no evidence statement may assert more than the inputs prove; same-finding evidence must not contradict itself).
0019| 
0020| ## Task 2 — D-01 presentation ruling (FIX11_REPORT section 5 item 1)
0021| fix-11 chose R11 section 6.1 option 1: the arithmetic ratio 0 is still presented ("window-median close ratio is 0") but immediately qualified with "cannot be judged as a split factor" wording, and the missingEvidence sentence now says the zero median is not a usable price observation so the price ratio cannot be judged. The alternative (withhold the numeric presentation entirely) was not taken. Rule on: does the retained presentation satisfy same-finding evidence self-consistency — i.e. are the hypothesis text, the missingEvidence sentence, and the numeric presentation mutually consistent (no statement claims the ratio both is 0 as a split factor and cannot be computed)? Is withholding required, or is the qualified presentation sufficient? Check also the check-only path (no record hypothesis text, e.g. INDETERMINATE check findings) and the zero post-median symmetric case, and the D-05 interaction (zero ratio plus a gap: the surviving-row label and the cannot-be-judged qualification in the same parenthesis). Cite file:line evidence.
0022| 
0023| ## Task 3 — Same-finding self-consistency spot checks
0024| Check each of the following and report pass/fail with file:line evidence; report any failure as a new finding:
0025| 1. Per-leg dating: the merged hypothesis text dates each leg ratio to its own anchor date and presents the combined ratio as a window result, never dated to a single leg date. Check: two-leg and three-leg merges; single-anchor merged text byte-identical to pre-fix; the conflict-dropped-row dating variant (first leg date follows the existing eventDate rule); recorded-split path single leg; the per-anchor SINGLE_DAY_RATIO evidence agrees with the hypothesis legs (dates and ratios).
0026| 2. Empty-interval guard: when the first surviving price row is exactly on the ex-date, the ACTION_RECORD evidence proves the first trading day is the ex-date and does not claim it cannot be proven. Check: possible-only gap on ex-date; definite row dated exactly on ex-date (the fix11 regression variant); gap with end before start edge cases; dropped rows still named via DROPPED_ROWS evidence and missingEvidence; non-degenerate gaps (first surviving row after ex-date) still use the cannot-be-proven wording correctly.
0027| 3. Expected post-median disclosure predicate boundary: the common-basis disclosure flag covers every presented derived median value. Check: pre-only UNADJUSTED and SPLIT_ADJUSTED presentations disclose; post-only (no derived presentation) does not disclose; declared-currency windows never disclose; both-medians case unchanged; any other presented derived value (expected post close in other evidence items, window medians in hypothesis text) that relies on the assumption is covered.
0028| 4. Conflict naming zero-row exclusion completeness: zero-amount rows are excluded from every conflict-naming channel. Check: ordinary amount conflict reason; main conflict sentence; INTERVAL_JOINT added sentence; zero rows participating in other conflict shapes (endpoint price rows with zero close, zero rows in joint intervals, undeclared zero rows in breakdowns); declaredCurrencyRows filtering is consistent across all callers.
0029| 5. Mixed-gap dual-set statement, single-anchor new evidence: anchor explanations state both definite and possible sets when both are present, and the new single-anchor SINGLE_DAY_RATIO evidence (emitted when the gap is non-empty) is correct. Check: definite-only / possible-only / mixed / no-gap shapes in both single-anchor and multi-anchor merges; rowRefs include gap rows; no-gap single anchor still emits no SINGLE_DAY_RATIO evidence; currency-unproven scenarios unaffected.
0030| 6. Same-finding mutually exclusive evidence scan: scan findings produced in your probes for mutually contradictory evidence statements (ratio presented vs ratio withheld, per-leg dates vs combined dating, first-day claims vs dropped-row claims, D presented vs amounts-unknown claims, disclosure claims vs presented values).
0031| 7. Conclusion conservativeness: no fix-11 change strengthens any conclusion; wrong CONFIRMED remains impossible in your probes.
0032| 
0033| ## Task 4 — Regression spot checks
0034| 1. AA-01..AA-08 exact conclusion sets unchanged (run npm run verify:fixtures or inspect fixtures; report result).
0035| 2. repro-r11 migrated sets still green: tests/unit/repro-r11-coordinator.test.ts (19 items) and tests/unit/repro-r11-astra.test.ts (Astra 27 items via its config) — run the unit tests and confirm counts. Verify the coordinator migration is byte-identical to evidence/review/repro-r11-coordinator.test.ts and the Astra migration differs only by the one type-assertion line (FIX11 section 5 item 2).
0036| 3. Deterministic serialization: run the audit twice on the same input (or rely on existing determinism tests) and confirm byte-identical output; note leg ordering and gap-row listing order must be deterministic.
0037| 4. Performance gate proving power: inspect the e2e perf assertions (limits, min-of-3, manifest row counts, planted-anomaly assertions) and confirm they were not weakened by fix-11 (verify via git diff 280b90b..1b09a5f --stat that perf specs were untouched).
0038| Also verify FIX11_REPORT section 4's single assertion rewrite (fix10-regressions zero-median sentence) via git diff: the rewritten assertion must still pin the same clause with added strength.
0039| 
0040| ## Output format
0041| 1. Per-item verdict table (10 rows: ID, verdict, code evidence file:line, regression test location).
0042| 2. D-01 presentation ruling (with evidence).
0043| 3. Same-finding self-consistency spot-check results (7 points, pass/fail + evidence).
0044| 4. Regression spot-check results (4 points + assertion-rewrite verification + migration byte checks).
0045| 5. New findings C-01, C-02, ... each with: severity P0-P3, file:line, trigger scenario, expected behavior citing spec section (PROJECT_BOOK sections as cited in prior rounds), and a local behavioral test description that reproduces it. Severity guide: P0 = wrong CONFIRMED/CONSISTENT or conclusion strengthened beyond proof; P1 = evidence statement contradicted by inputs or same-report self-contradiction; P2 = disclosure/attribution/presentation overstatement with conservative conclusion; P3 = wording precision.
0046| 6. Overall verdict: P0/P1 counts and whether the candidate may enter release freeze (T014). P0/P1 = 0 is required for freeze.
0047| 
0048| Write any probe tests you create under evidence/review/ (e.g. r12.test.ts with a vitest config) and run them; report exact pass/fail counts. Do not modify product source. Run the gates you need (typecheck, unit tests) and report exit codes. Environment: npm_config_cache=~/workspace/tmp-cache/npm, TMPDIR=~/workspace/tmp-cache/tmp.
0049| 
0050| 2026-12-13T09:48:29.233721Z ERROR codex_models_manager::manager: failed to load models cache: EOF while parsing a value at line 1 column 0
0051| codex
0052| I’ll read the round 11 reports and rulings first, then check the implementation and run the local regression gates. I’ll keep new probes under `evidence/review/`.
0053| exec
0054| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; cat 05_code_review/{REVIEW_REPORT_R11,FIX11_REPORT}.md; tail -35 00_control/BUILD_LOG.md' in /home/hatch/workspace/p048-establishment-r12
0055|  succeeded in 3ms:
0056| # P048 ActionAudit — T013 定向复审报告（Round 11）
0057| 
0058| ## 1. 元信息
0059| 
0060| | 项 | 内容 |
0061| |---|---|
0062| | 被审对象 | ActionAudit commit `5a38b75`（分支 `p048-r11`；fix-10 两 commit 已合并：`83eda4b`、`fd075ef`） |
0063| | 审查模型 | Codex `gpt-6.3-astra`（二进制 `codex-0.177.3`，独立会话）——单次调用 exit 0 完整产出最终答复（47,496 tokens），无额度失败、无 cybersecurity-risk flag 拦截。Astra 裁定：E-01/E-02/E-03/E-05/E-06/E-07 FIXED、E-04/F-04/K-03 PARTIALLY_FIXED；新发现 D-01–D-06（P1×2、P2×2、P3×2）。协调员逐条读码核实并以本地行为测试独立复现全部六条，另增 D-07 一条（协调员探针 D-cand-1，Astra 未覆盖的退化情形） |
0064| | 审查日期 | 2026-12-13 |
0065| | 协调员 | T013 复审协调员 round 11（驱动复审、逐条读码核实、新发现逐条复现、落盘报告；未修改任何产品源码） |
0066| | 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§8.2、§11、§12（规格原文不在工作树，章节引用沿历轮报告，Astra 与协调员均如实记录此限制）；round 10 报告 `05_code_review/REVIEW_REPORT_R10.md`、修复报告 `05_code_review/FIX10_REPORT.md`、协调员裁定 `00_control/BUILD_LOG.md` 末两节 |
0067| | 复审提示词 | `evidence/review/astra_prompt_round11.md` |
0068| | 复审原始输出 | `evidence/review/astra_output_round11.txt`（exit 0，含最终答复）、`evidence/review/r11.test.ts` + `vitest.r11.config.ts`（Astra 探针：迁移集 15 项 + 新探针 12 项，协调员复跑 21 passed / 6 failed，6 项失败与 D-01–D-06 一一对应） |
0069| | 复现证据 | `evidence/review/repro-r11-coordinator.test.ts`（协调员 19 项：7 项缺陷断言全部复现失败——D-cand-1=D-07、D-cand-2=D-01、D-cand-3=D-02、D-cand-4=D-03、D-cand-5=D-04、D-cand-6=D-05、D-cand-7=D-06；12 项对照 C1–C12 全部通过）、`vitest.repro-r11.config.ts`、`repro_r11_coordinator_run.txt` |
0070| | 基线门禁 | `npm run typecheck` exit 0；`npm run test` 52 files / 594 tests 全过；`npm run build` exit 0；`npm run verify:fixtures` exit 0；`node scripts/verify-privacy.mjs` exit 0；`npm run test:e2e` 18 passed（首跑在 VM 重启时中断于 16/18，重跑完整 18/18，perf 两项在限内）（日志 `evidence/review/gates_round11.txt`、`e2e_round11.txt`） |
0071| 
0072| **核实方法**：Astra 完成 9 条逐条裁定、E-06 专项复核、陈述作用域 7 点抽查、回归 4 点抽查与 12 项新探针。协调员逐条阅读了裁定与新发现引用的源码行；对每条新发现编写了独立本地行为测试复现（断言规格正确行为，失败即复现缺陷）：D-01–D-06 均经复现确认，另以探针发现并复现 D-07（幸存行恰在 ex-date 时的「不可证明」退化措辞），无 REJECTED。协调员独立核实 FIX10_REPORT §4「断言改写五处」：git diff 显示恰五处，均为 E-04 点名改述的必然结果，改写后仍钉同一子句并新增行身份钉，强度增强；§3 迁移逐字性以 `git show 9f8370a:evidence/review/repro-r10-coordinator.test.ts` 与迁入文件 cmp 核对，逐字节一致。E-06 历史前提以 `git show 116c193` 源码独立核实（见 §3）。
0073| 
0074| **Codex 调用记录**：单次调用 exit 0，无额度失败、无 flag 拦截。Astra 沙箱内首跑 fixture/unit 遇 oracle 子进程 EPERM（同历轮），授权重跑后 594/594 与 verify:fixtures 全过，协调员本机结果一致。
0075| 
0076| ## 2. 总评：不可进入发布冻结（NO-GO）
0077| 
0078| | 来源 | P0 | P1 | P2 | P3 |
0079| |---|---:|---:|---:|---:|
0080| | 9 条裁定残余（PARTIALLY_FIXED，按根因归入新发现计数，不重复计） | — | — | — | — |
0081| | 本轮新发现（Astra D-01–D-06 + 协调员 D-07，全部复现确认） | 0 | 3（D-01、D-02、D-07） | 2（D-03、D-04） | 2（D-05、D-06） |
0082| | **合计（逐 ID 门禁计数）** | **0** | **3** | **2** | **2** |
0083| 
0084| 9 条裁定汇总：FIXED 6（E-01、E-02、E-03、E-05、E-06、E-07）、PARTIALLY_FIXED 3（E-04、F-04、K-03）、NOT_FIXED 0。fix-10 的主线在原始触发上全部成立：记录拆股定日陈述已计入被删观测（definite/possible 两集）、联合区间完整性按联合作用域判定、假设披露谓词覆盖 INTERVAL_JOINT 逐事件呈现、币种冲突逐行点名、未声明行逐行列示、零中位数比值保守化、single-day 间隙改述。残余集中在证据陈述的最后一层精度：零中位数 finding 内「比值是 0」与「比值不可计算」自相矛盾（D-01，P1）；合并假设把组合比值定日到首腿日期（D-02，P1）；幸存行恰在 ex-date 时仍称首个交易日不可证明（D-07，P1）；仅有 pre 价格时预期中位数呈现无假设披露（D-03，P2）；普通金额冲突原因误点名零金额行（D-04，P2）；记录假设文本仍称跨间隙比值为 single-day（D-05，P3）；合并锚点混合间隙说明漏 possible 集（D-06，P3）。
0085| 
0086| **阻断发布的直接理由**（已复现的证据过强，非推测）：其一，零 pre 中位数时同一 finding 的假设文本称「the window-median close ratio is 0」，missingEvidence 却称零中位数「prevents computing the price ratio」——同一商数两种说法，自相矛盾（D-01）。其二，合并假设称「close moved by a split-like ratio of 4 on 2026-03-11」，而所供数据中 03-11 收盘由 100 移至 50（比值 2），比值 4 的第二腿发生在 03-12——时间陈述被输入与同 finding 的逐锚点证据直接证伪（D-02）。其三，幸存价格行恰在 ex-date 当日时，ACTION_RECORD 证据称该日为首个幸存可用行、紧接着称「the first trading day in the supplied price data cannot be proven」——幸存行本身即证明首个交易日为 ex-date，该不可证明陈述被同证据项自身数据证伪（D-07）。三条均为证据陈述超出/违背输入可证明事实，按 T013 验收标准（P0/P1 为 0 方可进 T014），**当前候选不可进入发布冻结**。收敛趋势：R1 P0×7 → R10 P0=0/P1×2 → R11 P0=0/P1×3；P1 计数微升源于审查面再扩一层（假设文本定日、退化间隙、呈现/判定一致性），结论保守性全程未破（错误 CONFIRMED 仍为 0）。修复须另开全新会话（任务卡纪律），优先级见 §7。
0087| 
0088| ## 3. E-06 结论变化专项复核（FIX10 §5①）
0089| 
0090| **裁定：结论变化正确（保守方向），FIX10 对 R10 前提误差的记录准确；呈现一致性残余另计 D-01（P1）。**
0091| 
0092| **(a) 零 pre 中位数比值定为不可计算——正确。** 数学上 pre 中位数 0、post 中位数 50 时商数 0/50=0 有定义，与零 post 中位数、零 pre 量中位数的分母为零情形不对称；但把零价格中位数定为「不可用于拆股因子推断」是乘法价格比较的有效性规则：中位数为零意味着至少半数窗口收盘为零，该中位数不是可用价格观测。实现（`split-audit.ts:504` 零 pre 中位数不传分子、checkSide 比值未定义）使价格侧 supported 未定义，结论经既有路径为 INDETERMINATE（`split-audit.ts:428-444`）；移除比值只会关闭 supported/refuted 两分支，无任何路径被加强，SUSPECTED→INDETERMINATE 为保守方向。规格 §8.2 窗口中位数定义原文不在工作树，无法独立证实其是否明文要求拒绝零分子——此项按实现有效性决定记录，方向保守，接受。零 post 中位数句（:601）与零 pre 量中位数句（:606）与新增零 pre 句（:600）三句对称。
0093| 
0094| **(b) R10 前提误差记录——准确。** 协调员以 `git show 116c193` 独立核实：修复前 `checkSide` 收到未修改的 pre 中位数（`116c193:split-audit.ts:459-460`），`ratioOrUndefined` 只拒绝零分母（`116c193:decimal.ts:49-50`），故比值 0 已定义；披露谓词 `price.observedRatio !== undefined && 窗口全未声明` 为真，披露实际存在；比值 0 不匹配任何具体备选因子，结论为 SUSPECTED_ANOMALY。R10 报告 §5.6 的前提（observedRatio 未定义、结论 INDETERMINATE 正确、披露缺失）三点均与历史行为不符，repro 的前提断言（observedRatio 未定义）在修复前即失败。FIX10 §5.1 的更正记录准确。
0095| 
0096| **(c) 呈现一致性——不成立，计 D-01。** 记录假设构建以同一组中位数算出商数 0（`split-audit.ts:861-862`）并在假设文本呈现「the window-median close ratio is 0」（`evidence.ts:103-105`），同一 finding 的 missingEvidence 却称零中位数「prevents computing the price ratio」（`split-audit.ts:600`）。两者指同一商数，文本未区分「算术可算」与「不可用于推断」，构成同 finding 自相矛盾。E-06 原始缺陷（披露缺失）已修复（标志按中位数呈现判定，:508-509，协调员对照 C12 确认披露存在），故 E-06 判 FIXED，矛盾按 K-03 契约另计 D-01。fix10 回归 F10:304 明文接受两种说法并存，该断言在修复 D-01 时须同步改写并说明理由。
0097| 
0098| ## 4. 逐条裁定核实（9 条）
0099| 
0100| 协调员核实结论：6 FIXED / 3 PARTIALLY_FIXED / 0 NOT_FIXED，与 Astra 一致。裁定口径沿用 R5–R10：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 D 项；同一契约仍有直接反例的判 PARTIALLY_FIXED。
0101| 
0102| | ID | 裁定 | 协调员核实 |
0103| |---|---|---|
0104| | E-01 | FIXED | 读码 `gapDroppedPriceRows` 两集划分（split-audit.ts:328-345：certain+日期可靠落入间隙=definite；日期不可靠或归属不确定=possible；日期可靠在间隙外排除）、`droppedPriceGapText` 分集措辞（:347-367）、ACTION_RECORD 间隙改述（:518-540）、记录假设文本复用同一 affecting 集（:873-884、evidence.ts:92-102）；协调员对照 C1（definite+possible 混合：falls/may-fall 双句 + 行身份）、C2（ex-date 前删行不触发）通过；迁移 E-01a/E-01b 与 fix10 回归全绿。D-07 为 possible-only 退化通道（幸存行恰在 ex-date）的新增遗漏，原始触发已修复，按口径另计 D 项 |
0105| | E-02 | FIXED | 读码 unknownRows 进入 clusterEvents（distribution-audit.ts:558）、hasUnknownDistribution/clusterHasUnknown 由行集派生（:583、:614，语义与旧 actions.some 等价——均为可用行集）、sibling unknown 逐 ex-date 点名（:1205-1213）；协调员对照 C3（三事件集群中间 unknown：双侧 finding 均点名、兜底抑制）、C4（sibling unknown 行被删：兜底仍抑制）通过；sibling proven-negative 变体完整性句保持字面为真（R10 裁定，F10:200 全绿） |
0106| | E-03 | FIXED | 读码 `presentsJointEventAmount` 抽取共用（distribution-audit.ts:692-693），谓词新增 joint 条件（:694-703：joint + prevClose 可用非零 + 任一事件呈现数值 D），与 perEvent 呈现分支（:901-909）同集；协调员对照 C5（全未声明联合呈现 D=2 → limitations 披露）、C6（prevClose 为零：不呈现 D、结论 INDETERMINATE）通过；multiplier 仅在 priceComparisonProven 时呈现数值，D 单独呈现时金额间可比性已证、无假设依赖，谓词覆盖完整 |
0107| | E-04 | **PARTIALLY_FIXED** | 主通道成立：冲突句与联合限制句按 universe 逐行点名（distribution-audit.ts:180-183、:519、:924-926、:1143-1146），协调员对照 C7（端点价格行 + 金额行点名、零行不入 universe）通过。残余：ordinaryUncomputableReason 的清单未过滤零金额行（:604-610 用未过滤 ordinaryAmountRows），零金额 GBP 行被误列为冲突参与者（D-04 复现）——同一「点名参与行」契约的直接反例 |
0108| | E-05 | FIXED | 读码 currencyBreakdown 已声明组求和、未声明行逐行列示（distribution-audit.ts:185-197）；协调员对照 C8（EUR 2 + undeclared 1 + undeclared 3）通过；单行未声明呈现逐字节不变，零金额未声明行列示为 undeclared 0 无误导（Astra 探针确认） |
0109| | E-06 | FIXED | 披露标志按中位数呈现判定（split-audit.ts:508-509），零 pre 中位数比值不可计算 + 对称 missingEvidence 句（:504-506、:600）；协调员对照 C9（零 post 对称、已声明币种零 pre 不误披露）、C12（全未声明零 pre 带披露）通过。结论变化专项裁定见 §3；呈现矛盾另计 D-01 |
0110| | E-07 | FIXED | 读码锚点间隙 definite/possible 改述（split-audit.ts:950-968、:1019-1043）、合并假设文本首锚点间隙说明（evidence.ts:150-160）；协调员对照 C10（第二锚点间隙改述、无间隙锚点保留 single-day）通过。记录假设通道的 single-day 残余（D-05）与混合间隙 possible 漏述（D-06）为同族新通道，另计 D 项 |
0111| | F-04 | **PARTIALLY_FIXED** | E-03 联合呈现面已补齐（谓词与呈现共用函数）；残余：仅有 pre 价格时预期 post 中位数呈现（evidence.ts:118-121、split-audit.ts:515）依赖共同基础假设，但披露标志要求双侧中位数俱在（:508），披露缺失（D-03 复现）——同一披露契约的直接反例 |
0112| | K-03 | **PARTIALLY_FIXED** | 门禁行集与公式可证性全域无新缺口（§5 矩阵）；证据陈述可证性仍有直接反例（D-01 自相矛盾、D-02 定日证伪、D-07 不可证明证伪） |
0113| 
0114| FIX10_REPORT §4「断言改写五处」复核（协调员 git diff 独立核实）：恰五处，均为 E-04 冲突句改述的必然结果，改写后仍逐字钉同一子句并新增行身份钉，强度增强。§5 五项偏离：① E-06 前提口径——专项裁定接受（§3），呈现矛盾另计 D-01；② E-07 假设文本同族扩展——接受（对照 C10 与 fix10 回归确认冲突定日变体不重复追加）；③ E-04 联合限制句点名——接受（原句逐字节保留 + 追加清单）；④ possible 集口径对齐——接受（记录与合并双路径同口径，协调员 C1/C10 确认双分句与 rowRefs）；⑤ e2e 噪声隔离——接受（协调员本轮 e2e 后已恢复截图与日志为父提交版本）；⑥ Codex 沙箱 EPERM——本轮 Astra 同现，授权重跑全绿，接受。
0115| 
0116| ## 5. 陈述作用域抽查与回归抽查
0117| 
0118| Astra 7 点抽查 + 协调员 19 项复现/对照，覆盖任务书全部抽查面。
0119| 
0120| **正确**：间隙两集划分全域一致——definite（certain+可靠日期落入间隙，含恰在 ex-date）/possible（日期不可靠、或可靠日期落入间隙但归属不确定）/排除（可靠日期在间隙外、被删行动行），记录路径双句呈现（协调员 C1）、合并路径 rowRefs 双集齐全；联合区间完整性按联合作用域（三事件中间 unknown 双侧点名 C3、sibling 删行兜底抑制 C4、proven-negative 变体完整性句字面为真）；披露谓词与呈现分支共用 presentsJointEventAmount（prevClose 为零不呈现 C6、D 呈现而 multiplier 未知时金额间可比性已证无假设依赖）；币种冲突主句与联合句点名完整（universe 含端点价格行与非零金额行，零行正确排除 C7）；未声明行逐行列示与已声明小计边界正确（C8、单行逐字节不变、零行列示无误导）；结论保守性全程只降不升，错误 CONFIRMED 为 0；AA-01..AA-08 精确多重集一致（verify:fixtures 53 项全过、audit.test.ts 多重集断言全绿）；repro-r10 迁移 15 项仍绿且逐字节迁移；确定性序列化双跑字节一致（协调员 C11 含间隙场景，Astra 记录/合并混合间隙双跑一致，definite 按日期排序、possible 按遍历序，均为确定序）；性能门禁证明力未退化（fix-10 未触 perf.spec.ts，限额/min-of-3/manifest 行数/植入异常断言原样，e2e 重跑 18/18）。
0121| 
0122| **错误**：D-01（零中位数自相矛盾）、D-02（合并组合比值定日）、D-07（退化间隙不可证明）、D-03（pre-only 预期呈现无披露）、D-04（普通冲突误点名零行）、D-05（记录假设 single-day 残余）、D-06（混合间隙 possible 漏述）。错误集中在假设文本通道（记录/合并假设文本未与证据通道同步作用域）与谓词边界（双侧中位数前置、清单未过滤参与者）两面；门禁行集本身无缺口。
0123| 
0124| ## 6. 新发现明细
0125| 
0126| 状态标记：**CONFIRMED** = 协调员已读码并复现。复现测试断言规格正确行为，运行失败即缺陷复现，日志在 `repro_r11_coordinator_run.txt`（7 缺陷断言失败、12 对照通过）与 `r11_astra_run.txt`（Astra 探针 21 passed / 6 failed）。
0127| 
0128| ### 6.1 D-01 零中位数 finding 内比值呈现与不可计算陈述自相矛盾（Astra，协调员复现）
0129| 
0130| - **严重度**：P1｜**状态**：CONFIRMED
0131| - **位置**：`src/core/evidence.ts:103-105`（假设文本呈现 priceRatio）、`src/core/split-audit.ts:600`（missingEvidence「prevents computing the price ratio」）、`split-audit.ts:861-862`（假设商数计算）、`split-audit.ts:504-506`（检查侧比值 withheld）
0132| - **问题**：零 pre 中位数时，同一 finding 假设文本称「the window-median close ratio is 0 (single-day ratio 2)」，missingEvidence 却称零中位数「prevents computing the price ratio」。两者指同一组中位数的同一商数，文本未区分算术可算与推断不可用，报告内自相矛盾。结论 INDETERMINATE 正确且披露存在，故非 P0；同 finding 自相矛盾按 R10 E-02 先例计 P1。
0133| - **触发**：核心层 pre closes [0,0,100]、post [50,50,50]，记录 2:1。
0134| - **期望**（§7.4、§8.2、K-03 契约）：同一商数表述一致——或明示「算术比值为 0 但零中位数不可用于因子推断」，或一致 withheld 数值呈现；missingEvidence 改述为 prevents judging 类措辞。
0135| - **复现**：`repro-r11-coordinator.test.ts` D-cand-2；Astra `r11.test.ts` zero pre evidence agrees。fix10 回归 F10:304 明文接受并存，修复时须同步改写并说明。
0136| - **修复方向**：零中位数句改述为「a zero pre-split median close is not a usable price observation, so the price ratio cannot be judged」类；假设文本在零中位数时或标注比值不可用于推断、或改呈现 medians 本身。
0137| 
0138| ### 6.2 D-02 合并假设把组合比值定日到首腿日期（Astra，协调员复现）
0139| 
0140| - **严重度**：P1｜**状态**：CONFIRMED
0141| - **位置**：`src/core/evidence.ts:165-168`（「close moved by a split-like ratio of {priceRatio} on {eventDate}」）、`src/core/split-audit.ts:920-925,968-988`（合并 priceRatio 为窗口组合比值、eventDate 为首锚点日）
0142| - **问题**：两腿合并跳变（100→50→25）时，假设文本称「X close moved by a split-like ratio of 4 on 2026-03-11」。03-11 当日收盘由 100 移至 50（比值 2），比值 4 的第二腿发生在 03-12；同 finding 逐锚点证据正确呈现两腿。组合比值被定日到首腿日期，时间陈述被输入与自身证据证伪。结论方向保守，故非 P0；证据陈述被输入证伪按 R10 E-01 先例计 P1。
0143| - **触发**：Worker 路径 closes 100（至 03-09）、50（03-11）、25（03-12 起），无行动记录。
0144| - **期望**（§6.2、§7.4）：组合窗口结果归属观察区间/合并假设（如「across the window ending …」或逐腿定日），首锚点日可作事件索引但不得断言组合移动发生在该日。
0145| - **复现**：`repro-r11-coordinator.test.ts` D-cand-3；Astra `r11.test.ts` combined move is not dated to first leg。
0146| - **修复方向**：多锚点合并时假设文本改述为区间归属（首腿日 + 组合比值跨窗口完成），单锚点保持原句逐字节。
0147| 
0148| ### 6.3 D-07 幸存行恰在 ex-date 时仍称首个交易日不可证明（协调员）
0149| 
0150| - **严重度**：P1｜**状态**：CONFIRMED（Worker 路径复现；Astra 探针未覆盖此退化情形）
0151| - **位置**：`src/core/split-audit.ts:328-345`（gapDroppedPriceRows 的 possible 集无条件收录日期不可靠行）、`split-audit.ts:518-540`（ACTION_RECORD 间隙改述与「cannot be proven」收尾）
0152| - **问题**：幸存价格行恰在 ex-date 当日、且 affecting 集含日期不可靠被删价格行时，证据称「The first surviving usable price row on or after the ex-date is 2026-03-10. Dropped price data with unknown attribution (…) may fall between the ex-date and that row, so the first trading day in the supplied price data cannot be proven from the surviving rows.」幸存行本身即证明 ex-date 当日或之后的首个交易日为 ex-date；「between the ex-date and that row」在该行即 ex-date 行时为空区间。不可证明陈述被同证据项自身数据证伪。结论不受影响且方向保守，故非 P0；证据陈述被输入证伪按 E-01/H-03 先例计 P1。
0153| - **触发**：Worker 路径记录 4:1 拆股 ex-date 03-10，幸存行 03-10 收盘 25，另有一行日期字段不可用（not-a-date）的被删价格行。
0154| - **期望**（§6.2、§7.4）：首个幸存行日期等于 ex-date 时首个交易日已证，证据保留原句或仅点名 possible 行而不称不可证明；possible 集的「may fall between」措辞在间隙为空时不得使用。
0155| - **复现**：`repro-r11-coordinator.test.ts` D-cand-1。
0156| - **修复方向**：checkSplitWindow 在 firstPost.date === exDate 时不落入间隙改述分支（possible 行仍由 DROPPED 证据与 missingEvidence 点名）；或 gapDroppedPriceRows 在 end<=start 时 definite/possible 均空。
0157| 
0158| ### 6.4 D-03 仅有 pre 价格时预期中位数呈现无假设披露（Astra，协调员复现）
0159| 
0160| - **严重度**：P2｜**状态**：CONFIRMED
0161| - **位置**：`src/core/split-audit.ts:508-509`（披露标志要求双侧中位数俱在）、`split-audit.ts:515`（expectedPostClose 仅依赖 pre 中位数）、`src/core/evidence.ts:118-121`（呈现 expected post-split median close）
0162| - **问题**：全未声明窗口仅有 pre 价格时，假设文本呈现「expected post-split median close 25」（由三行未声明价格的中位数 100 除以因子 4 派生），报告 limitations 无共同基础假设条目。该派生数值依赖共同基础假设，谓词双侧前置漏掉 pre-only 呈现面。结论 INDETERMINATE 正确，故 P2（披露缺口，与 F-04 同类）。
0163| - **触发**：核心层 pre closes [80,100,120] 全未声明，记录 4:1，无 post 价格。
0164| - **期望**（§7.4、§11、F-04 裁定）：披露判定以「依赖假设的数值已呈现」为准——expectedPostClose 已呈现且窗口全未声明即披露。
0165| - **复现**：`repro-r11-coordinator.test.ts` D-cand-4；Astra `r11.test.ts` pre-only expected median discloses basis。
0166| - **修复方向**：标志条件改为 preMedianClose 已定义且（postMedianClose 已定义或 expectedPostClose 已呈现）；或以「任一中位数派生数值呈现」替代双侧条件。
0167| 
0168| ### 6.5 D-04 普通金额冲突原因误点名零金额行（Astra，协调员复现）
0169| 
0170| - **严重度**：P2｜**状态**：CONFIRMED
0171| - **位置**：`src/core/distribution-audit.ts:604-610`（ordinaryAmountRows 未过滤参与者）、`distribution-audit.ts:180-183`（declaredCurrencyRows 不过滤零金额）、对照 `distribution-audit.ts:154-167,510-519`（currencyBasis/universe 正确排除零行）
0172| - **问题**：现金 EUR 2 + USD 1 + GBP 0 时，主冲突句正确排除 GBP 零行，普通金额冲突原因却称「conflicting currencies: actions:actions.csv:2 (EUR), actions:actions.csv:3 (USD), actions:actions.csv:4 (GBP)」——零金额行按 F-03 币种不变性不参与计价基础，不能贡献于冲突失败，点名构成错误归属。门禁与结论正确，故 P2（归属精度）。
0173| - **触发**：核心层 EUR 端点价格 + 现金 EUR 2、USD 1、GBP 0。
0174| - **期望**（§6.3、§7.4、F-03 契约）：冲突清单只列参与行（participatesInCurrencyBasis 为真者），与主句 universe 口径一致。
0175| - **复现**：`repro-r11-coordinator.test.ts` D-cand-5；Astra `r11.test.ts` ordinary excludes zero。
0176| - **修复方向**：ordinaryAmountRows 清单生成前按 participatesInCurrencyBasis 过滤（或 declaredCurrencyRows 增加参与者过滤参数，主句与普通句同口径）。
0177| 
0178| ### 6.6 D-05 记录假设文本仍称跨间隙比值为 single-day（Astra，协调员复现）
0179| 
0180| - **严重度**：P3｜**状态**：CONFIRMED
0181| - **位置**：`src/core/evidence.ts:103-105`（「(single-day ratio …)」无条件呈现）、`src/core/split-audit.ts:873-890`（记录假设 singleDayRatio 跨间隙计算）
0182| - **问题**：记录拆股间隙有被删行时，假设文本已正确限定「first observed in the surviving price rows … dropped price data dated 2026-03-10 … falls between the ex-date and that row」，紧接着仍称该跨间隙比值为「single-day ratio 4」。比值数值无误且间隙已在同句披露，故仅术语精度，计 P3。
0183| - **触发**：Worker 路径记录 4:1，03-10 行坏数值被删，幸存 03-09/03-11。
0184| - **期望**（§7.4、E-07 裁定）：gapDroppedPrices 非空时改述为相邻幸存行比值（如「surviving-row ratio」），与合并证据通道同口径。
0185| - **复现**：`repro-r11-coordinator.test.ts` D-cand-6；Astra `r11.test.ts` recorded gap avoids single-day claim。
0186| - **修复方向**：splitRecordHypothesisText 在 gapDroppedPrices 非空时把 single-day 改述为 previous-surviving-row 措辞。
0187| 
0188| ### 6.7 D-06 合并锚点混合间隙说明漏 possible 集（Astra，协调员复现）
0189| 
0190| - **严重度**：P3｜**状态**：CONFIRMED
0191| - **位置**：`src/core/split-audit.ts:1023-1042`（definite 分支 else-if possible）、对照 `split-audit.ts:347-367`（droppedPriceGapText 双句支持）
0192| - **问题**：锚点间隙同时含 definite 与 possible 删行时，rowRefs 双集齐全，但解释文本只述 definite 集（possible 分支为 else-if），与 rowRefs 及记录路径双句口径不一致。definite 陈述本身为真、possible 行仍被引用，故 P3（措辞完整性）。
0193| - **触发**：Worker 路径合并跳变首锚点间隙含坏数值删行（definite）+ 日期不可靠删行（possible）。
0194| - **期望**（§7.4、fix-10 两集裁定）：混合间隙双集均述（definite falls/fall + possible may fall），与记录路径同口径。
0195| - **复现**：`repro-r11-coordinator.test.ts` D-cand-7；Astra `r11.test.ts` mixed merged gap explains possible too。
0196| - **修复方向**：锚点解释改用 droppedPriceGapText 双句拼接（between 参数适配锚点间隙），definite/possible 独立成句。
0197| 
0198| ## 7. 已查无发现项（避免误报）
0199| 
0200| 以下路径经 Astra 探针与协调员双重核查未发现缺陷（细节见 Astra 输出 §3/§4 与协调员对照组）：
0201| 
0202| - **fix-10 原始触发面**：E-01 冲突/坏数值双变体、E-02 sibling unknown、E-03 双变体、E-04 双审计可辨、E-05 双未声明行、E-06 披露、E-07 间隙改述——原始触发全部消除（残余为新通道 D-03–D-07）。
0203| - **陈述作用域其余面**：间隙两集划分边界（恰在 ex-date、ex-date 前、间隙外可靠日期、被删行动行排除、多 definite 行 fall/falls）；联合完整性三事件与删行变体；谓词与呈现同集（prevClose 零、D-only、multiplier 不单独呈现）；冲突主句点名完整性；未声明列示边界（含零行）；同 finding 互斥扫描除 D-01/D-02/D-07 外无新互斥。
0204| - **回归与门禁**：AA-01..AA-08 精确多重集一致、错误 CONFIRMED 为 0；repro-r10 迁移 15 项全绿且逐字节迁移、断言改写五处属实；确定性序列化双跑一致；性能门禁限额/min-of-3/manifest 行数/植入异常断言未退化（e2e 重跑 18/18）。
0205| - **非缺陷观察（不计 D 项）**：perf 植入异常断言只要求拆股 finding 可见、不核对植入事件身份/状态——既有限制未退化（Astra 记录，属门禁加强候选非缺陷）；规格 §8.2 原文不在工作树，E-06 零分子规则按保守有效性决定记录（§3）。
0206| 
0207| ## 8. 修复优先级建议（供修复会话，T013 复审不改源码）
0208| 
0209| 1. **证据自洽与定日（D-01、D-02、D-07，P1）**：零中位数表述统一（算术值与推断可用性分开表述，同步改写 F10:304 断言并说明）；合并假设组合比值改区间归属；firstPost.date===exDate 时不落间隙不可证明分支。回归须覆盖单锚点逐字节不变、零 post 对称、possible-only 非退化间隙对照。
0210| 2. **谓词边界（D-03、D-04，P2）**：披露标志覆盖 expectedPostClose 呈现面；冲突清单统一参与者过滤。
0211| 3. **术语与完整性（D-05、D-06，P3）**：记录假设 single-day 改述；合并锚点解释双集齐述。
0212| 
0213| 修复后须重跑全量门禁（typecheck、unit、e2e、verify:fixtures、verify-privacy）并以本报告复现测试（`repro-r11-coordinator.test.ts` 与 Astra `r11.test.ts`）作为回归集转绿后迁入 `tests/unit/`；再行 Astra 复审 round 12，P0/P1=0 方可进 T014。
0214| 
0215| ## 9. 证据索引
0216| 
0217| | 文件 | 内容 |
0218| |---|---|
0219| | `evidence/review/astra_prompt_round11.md` | 复审提示词（入库） |
0220| | `evidence/review/astra_output_round11.txt` | 复审完整输出原文（exit 0，47,496 tokens） |
0221| | `evidence/review/r11.test.ts`、`vitest.r11.config.ts` | Astra 探针（迁移 15 + 新探针 12，协调员复跑 21 passed / 6 failed） |
0222| | `evidence/review/repro-r11-coordinator.test.ts` | 协调员复现与对照（D-cand-1=D-07、D-cand-2=D-01、D-cand-3=D-02、D-cand-4=D-03、D-cand-5=D-04、D-cand-6=D-05、D-cand-7=D-06、C1–C12） |
0223| | `evidence/review/vitest.repro-r11.config.ts` | 复现运行配置（`npx vitest run --config evidence/review/vitest.repro-r11.config.ts`） |
0224| | `evidence/review/repro_r11_coordinator_run.txt`、`r11_astra_run.txt` | 复现运行日志（协调员 7 缺陷失败/12 对照通过；Astra 21/6） |
0225| | `evidence/review/gates_round11.txt`、`e2e_round11.txt` | 基线门禁日志（typecheck/build/verify:fixtures/verify-privacy 全 exit 0、unit 594/594、e2e 重跑 18/18） |
0226| 
0227| 未验证事项（如实记录）：Astra 本轮完整产出最终答复，逐条裁定与 D-01–D-06 经协调员读码 + 独立复现成立，D-07 为协调员独立发现（Astra 边界面未覆盖幸存行恰在 ex-date 的退化情形）；规格原文不在工作树，章节引用沿历轮报告，§8.2 零分子规则未能独立证实（按保守有效性决定记录）；e2e 首跑被 VM 重启中断于 16/18，重跑完整 18/18 并恢复截图/日志噪声为父提交版本；D-02 触发文本为 fix-10 前既有措辞，本轮首次被定日契约捕获。
0228| # P048 ActionAudit — T013 fix-11 修复报告
0229| 
0230| ## 1. 元信息
0231| 
0232| | 项 | 内容 |
0233| |---|---|
0234| | 基线 | `280b90b`（分支 `p048-fix11`；R11 NO-GO：P0=0、P1×3、P2×2、P3×2，D-01–D-07） |
0235| | 修复 commit | fix11-1 `9d5fb74`（D-01/D-02/D-07）；fix11-2（D-03/D-04/D-05/D-06 + repro 迁移 + 本报告，SHA 见 git log） |
0236| | 施工方式 | 编码重活走 Codex `gpt-6.2-sol`（`codex-0.177.3`，显式 --model、stdin `-`、仅 --approve-for-me，提示词含授权防御性修复说明）；两组均单次 exit 0，**无额度失败**、无 cybersecurity-risk flag 拦截（fix11-1 73,435 tokens；fix11-2 42,648 tokens）。施工员逐组亲自读 diff 复核并复跑全部六命令 |
0237| | fail-before | `npx vitest run --config evidence/review/vitest.repro-r11.config.ts`：7 failed / 12 passed（19 项），与 R11 报告一致 |
0238| | 结论状态 | 全程未改任何结论/状态判定；AA fixture 期望未动；规格原文（`~/workspace/verify/p048/`）未动 |
0239| 
0240| ## 2. 逐条修复说明
0241| 
0242| ### fix11-1（`9d5fb74`）
0243| 
0244| - **D-01（P1）零中位数自洽**：`checkSplitWindow` 两句零中位数 missingEvidence 改为「A zero pre/post-split median close is not a usable price observation, so the price ratio cannot be judged.」；记录假设文本在算术比值为 0 时明示「but the pre-split median close is 0 and is not a usable price observation, so the window-median ratio cannot be judged as a split factor」——算术值与推断可用性分开表述（R11 §6.1 第一方案，Astra 探针 `zero pre evidence agrees` 期望此形）。零量中位数句未动（分母为零、比值真不可算且无假设文本呈现量比值，无矛盾）。
0245| - **D-02（P1）合并逐腿定日**：`SplitHypothesis` 新增 `legs: {date, ratio}[]`（记录路径单腿；合并路径逐锚点，首腿日沿用既有 eventDate——含冲突删行定日变体）。合并假设文本多腿时逐腿定日（「moved by a split-like ratio of 2 on 2026-03-11 and by a further split-like ratio of 2 on 2026-03-12, a combined window ratio of 4」），组合比值不再定日到单腿日；单锚点句逐字节不变（回归钉死）。
0246| - **D-07（P1）空区间守卫**：`gapDroppedPriceRows` 在 `end <= start` 时两集皆空。幸存行恰在 ex-date 时首个交易日已证实，ACTION_RECORD 恢复「The first trading day … is {exDate}」；possible 行仍由 DROPPED_ROWS 证据与 missingEvidence 点名（回归钉死 definite-on-ex-date 变体）。
0247| 
0248| ### fix11-2
0249| 
0250| - **D-03（P2）预期中位数披露**：`commonCurrencyBasisAssumed` 改为 pre 中位数已定义且（post 中位数已定义或 expectedPostClose 已呈现）且窗口全未声明。pre-only 的 UNADJUSTED 与 SPLIT_ADJUSTED 呈现均披露；post-only 无派生呈现不披露（回归钉死两变体）。
0251| - **D-04（P2）冲突点名排除零行**：`declaredCurrencyRows` 增加 `participatesInCurrencyBasis` 过滤；普通金额冲突原因与主冲突句同口径，零金额行不再被点名（universe 路径本已过滤、行为不变）。
0252| - **D-05（P3）记录假设间隙改述**：`gapDroppedPrices` 非空时括号标签改 `surviving-row ratio`，无间隙保持 `single-day ratio` 逐字节；与 D-01 零比值限定句同括号正确组合。
0253| - **D-06（P3）混合间隙双集齐述**：锚点解释 definite/possible 独立成句拼接（多锚点 definite-only/possible-only/无间隙三形逐字节保持 fix-10 钉死文本）；单锚点在间隙非空时新增 SINGLE_DAY_RATIO 证据（definite/possible/混合三形，rowRefs 含间隙行），无间隙不发（回归钉死）。
0254| 
0255| ## 3. repro 迁移与新增回归
0256| 
0257| - `tests/unit/repro-r11-coordinator.test.ts`：与 `evidence/review/repro-r11-coordinator.test.ts` **逐字节一致**（cmp 核实），19/19。
0258| - `tests/unit/repro-r11-astra.test.ts`：与 `evidence/review/r11.test.ts` 仅差一行类型修正（见 §5②），断言零改动；Astra 配置 27/27。
0259| - `tests/unit/fix11-regressions.test.ts`（施工员新增 10 项）：D-01 check-only 路径与零 post 对称、D-02 三腿定日与单锚点逐字节、D-07 definite-on-ex-date、D-03 SPLIT_ADJUSTED/post-only/已声明三变体、D-06 单锚点 definite 形与无间隙不发。
0260| 
0261| ## 4. 断言改写清单
0262| 
0263| 1. `tests/unit/fix10-regressions.test.ts:319`（R11 所指 F10:304）：零中位数 missingEvidence 期望句由「prevents computing the price ratio」改为新 cannot-be-judged 句（D-01 修复必然结果）；同处新增 pre 侧假设文本含「not a usable price observation」断言，强度增强。`window-median close ratio is 0` 断言保留（现带不可推断限定，见 §5①）。
0264| 2. 除上外既有断言零改写（594 项既有测试原样通过；fix11-1 后 594/594）。
0265| 
0266| ## 5. 偏离清单（请协调员/R12 裁量）
0267| 
0268| 1. **D-01 呈现口径**：采用 R11 §6.1 第一方案——算术比值 0 保留呈现但明示不可用于因子推断，missingEvidence 改 cannot-be-judged；未采用「一致 withheld 数值」方案。任务简报「不得称 ratio is 0」按「不得把比值呈现为可判定」执行：现文本称 ratio is 0 后紧跟「cannot be judged as a split factor」，与 missingEvidence 陈述一致，且与 Astra 探针期望（ratio is 0 + 无 prevents-computing）相符。若 R12 要求 withheld 形，改动面仅记录假设一处。
0269| 2. **Astra 迁移非逐字节**：`repro-r11-astra.test.ts:153` 两处 `endpoints[0]`/`[1]` 加非空断言 `!`（`noUncheckedIndexedAccess` 下原探针在 tests/unit 触发 TS2322；evidence/review 原件不在 typecheck 范围）。类型层修正，断言与行为零变化。
0270| 3. **D-06 单锚点证据新增**：R11 描述预设 SINGLE_DAY_RATIO 证据存在，但协调员 D-cand-7 为单锚点场景、修复前无此证据项（复现以 TypeError 失败）。实现按「间隙非空即发」补齐，与 E-07 改述同口径；单锚点无间隙仍不发，既有「不含 SINGLE_DAY_RATIO」断言（均为币种未证场景）不受影响。
0271| 4. **e2e perf 负载噪声**：fix11-1 首跑 loadavg ~11 下 perf 两项失败（250k min 25,638ms/限 8,000ms），50k 重跑过、250k 仍败；fix11-2 全量 e2e 重跑 18/18 全过（含两 perf）。fix11-1 diff 为纯措辞、与性能无关；两轮日志均保留（FIX11-1-gates.txt 含失败记录与说明）。
0272| 5. **Codex 沙箱 EPERM**：两组 Codex 沙箱内 Python oracle 子进程被拦、授权重跑全绿（同 fix-4..10 口径）；施工员本机六命令亲自复跑一致，无变通入仓。
0273| 
0274| ## 6. 门禁结果（施工员亲自复跑，日志 `evidence/test_logs/FIX11-1-gates.txt`、`FIX11-2-gates.txt`）
0275| 
0276| | 命令 | fix11-1 后 | fix11-2 后 |
0277| |---|---|---|
0278| | repro-r11（协调员） | 15 passed / 4 failed（D-cand-4..7 待 fix11-2，符合预期） | **19/19** |
0279| | r11 Astra 配置 | — | **27/27** |
0280| | `npm run typecheck` | exit 0 | exit 0 |
0281| | `npm test` | 52 files / 594 tests 全过 | 55 files / **635 tests** 全过（594 + 迁移 31 + fix11 回归 10） |
0282| | `npm run build` | exit 0 | exit 0 |
0283| | `npm run verify:fixtures` | exit 0 | exit 0 |
0284| | `npm run test:e2e` | 16/18（perf 负载噪声，见 §5④） | **18/18**（含 perf 两项） |
0285| 
0286| 下一步：Astra round 12 定向复审（D-01–D-07 逐条 + 同 finding 自洽抽查）；P0/P1=0 → T014。
0287| - F-01（唯一 P1）：合并拆股假设中间价格行未进入币种门禁——中间行未声明/USD 时仍 SUSPECTED + SPLIT_LIKE_JUMP_NO_RECORD，单日比值证据跨越未证实计价基础。F-02：ROC/unknown 币种未声明过度作废 TOTAL 金额（保守方向，与 G-04 依赖原则不一致）。F-03：零金额参与者币种不变性未建模（核心 API 可达）。F-04：全部未声明共同基础假设只在数据字典披露，报告 limitations/missingEvidence 无披露且称输入完整。F-05：session 侧模板单数混用残余。F-06：币种未证时假设 missingEvidence 预设「suspected split」措辞。
0288| - **协调员裁定（fix-9）：门禁行集完整性 + 披露自洽**——① F-01：币种门禁行集并入合并假设的中间价格行（凡参与比值/中位数计算的价格行全部进入门禁行集）；② F-02：TOTAL 金额按真实分量依赖门禁（ROC/unknown 未声明只影响依赖它们的解释，不作废 TOTAL）；③ F-04：全部未声明共同基础假设进入报告 limitations（动态披露：当且仅当本次审计实际依赖该假设时），missingEvidence 不得称输入完整；④ F-03 零金额参与者币种不变性建模；F-05 session 模板单复数；F-06 币种未证时 missingEvidence 措辞不预设结论。
0289| - fix-9 后 round 10 复审：Astra 额度恢复后以同提示词补跑完整复审作形式复核（R9 协调员建议）；额度未恢复时协调员独立复审 + 探针，结论标准不变（P0/P1=0 → T014）。收敛轨迹：R8 P0×1 → R9 P0=0/P1×1，残余为单一门禁覆盖面缺口 + 保守偏差/措辞类。
0290| 
0291| ## 2026-12-13 T013 fix-9 完成与合并
0292| 
0293| - fix-9 两 commit：`ea917e1`（F-01 合并窗口中间行进币种门禁行集 + Worker 冲突删行同族门禁、F-02 TOTAL 按真实分量依赖门禁、数据字典同步）、`40b9ae4`（F-04 全未声明假设动态披露、F-03 零金额币种不变性、F-05 单复数清扫、F-06 中性措辞、repro 迁移 + FIX9_REPORT）。repro-r9 基线 8 failed/6 passed → 14/14 全绿；新增 fix9 回归 27 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 554/554（50 files），e2e 18/18。逐 commit 合并（merge 67374a9、3daa1bb），树一致。
0294| - 断言改写 4 处（均为单复数修复必然结果，强度不变）。偏离 4 项（FIX9_REPORT §5）协调员接受：F-01 Worker 通道确定冲突删行并入门禁（施工员补做、Codex 首版如实报告 F-01b 仍红）；分配侧 `price row(s)` 字面标签保留（对照正则逐字锁定，单数混用缺陷本体已消除，供 R10 裁量）；F-04「实际依赖」按呈现/计算结果判定；e2e 噪声未入提交。Codex Sol 两组单次 exit 0，R9 Astra 额度耗尽未影响 Sol 路线。规格原文与 AA fixture 期望未动。
0295| - 下一步：round 10 复审（F-01–F-06 + K-03 逐条裁定、门禁行集完整性矩阵、披露自洽抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0296| 
0297| ## 2026-12-13 T013 round 10 复审 NO-GO 与 fix-10 裁定
0298| 
0299| - R10（commit 8ce305f）：**Astra 额度已恢复**，gpt-6.3-astra 单次调用 exit 0 完整产出（R9 补跑建议已实现）。7 条裁定 FIXED 5（F-01/F-02/F-03/F-05/F-06）/ PARTIAL 2（F-04→E-03、K-03）；新发现 E-01–E-07 全部 CONFIRMED：**P0=0、P1×2、P2×3、P3×2**。NO-GO。门禁行集完整性矩阵全部计算点通过——残余已从门禁覆盖面转为证据陈述作用域精度。基线全绿（554 unit、18 e2e 首跑全过）。FIX9 §5② `price row(s)` 复数标签裁量接受，不计缺陷。
0300| - E-01（P1）：记录拆股 ACTION_RECORD 称 03-11 为「价格数据中首个交易日」，未计入 03-10 被删观测（冲突与坏数值双变体）。E-02（P1）：联合区间 03-10 finding 的 missingEvidence 称语义声明完整，与同 finding 引用的 sibling unknown 类别自相矛盾（完整性兜底按单事件作用域判定）。E-03：INTERVAL_JOINT 逐事件 D/multiplier 依赖共同基础假设但未披露。E-04：已声明币种冲突仅列币种集合、不点名冲突行。E-05：两行未声明现金被求和呈现为「undeclared 2」已证小计。E-06：零 pre 中位数时中位数比值呈现无假设披露（核心 API）。E-07：合并 single-day 比值跨删行间隙仍称 single-day。
0301| - **协调员裁定（fix-10）：证据陈述作用域统一**——① E-01：「首个交易日」等全域陈述的作用域必须计入被删观测（删行存在时改述为可用数据中的首个观测日并点名被删行，或按被删观测日期修正陈述）；② E-02：完整性兜底句的作用域与 finding 实际引用范围一致（联合区间 finding 的完整性按区间全部事件判定，不按单事件）；③ E-03：假设披露判定覆盖 INTERVAL_JOINT 逐事件呈现（呈现即依赖）；④ E-04：币种冲突点名冲突行身份；⑤ E-05：未声明币种小计不得呈现为已证小计（分币种明细只对已声明币种成立，未声明行逐行呈现不求和为已证值）；⑥ E-06/E-07 措辞修正（中位数比值假设披露、single-day 跨间隙改述）。
0302| - fix-10 后 round 11 复审（E 条逐条 + 陈述作用域抽查）；P0/P1=0 → T014。
0303| 
0304| ## 2026-12-13 T013 fix-10 完成与合并
0305| 
0306| - fix-10 两 commit：`83eda4b`（E-01「首个交易日」陈述计入被删观测 definite/possible 两集、E-02 联合区间 missingEvidence 按联合作用域）、`fd075ef`（E-03 披露谓词纳入 INTERVAL_JOINT 逐事件呈现、E-04 冲突逐行点名、E-05 未声明行逐行列示、E-06 零 pre 中位数比值不可计算、E-07 single-day 间隙改述、repro 迁移 + FIX10_REPORT）。repro-r10 基线 9 failed/6 passed → 15/15 全绿；新增 fix10 回归 25 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 594/594（52 files），e2e 18/18。逐 commit 合并（merge cc9be49、ea1974b），树一致。
0307| - 断言改写 5 处（均为 E-04 点名必然结果，强度增强）。偏离 4 项（FIX10_REPORT §5）协调员接受，重点：E-06 前提口径——探针实测修复前比值=0 已定义、结论 SUSPECTED、披露实际已存在（与 R10 报告「结论 INDETERMINATE 正确」前提不符）；实现把零 pre 中位数比值定为不可计算（与零 post 中位数对称），repro 原断言零改写通过；**请 R11 复核此项结论变化（SUSPECTED→INDETERMINATE 是否正确保守方向）**。其余：E-07 同族扩展、施工员三处对齐小改、e2e 噪声隔离。规格原文与 AA fixture 期望未动。
0308| - 下一步：Astra round 11 定向复审（E-01–E-07 + F-04/K-03 逐条裁定、E-06 结论变化专项复核、陈述作用域抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0309| 
0310| ## 2026-12-13 T013 round 11 复审 NO-GO 与 fix-11 裁定
0311| 
0312| - R11（commit deb8b85，gpt-6.3-astra 单次 exit 0）：9 条裁定 FIXED 6（E-01/E-02/E-03/E-05/E-06/E-07）/ PARTIAL 3（E-04→D-04、F-04→D-03、K-03）；新发现 D-01–D-07 全部 CONFIRMED：**P0=0、P1×3、P2×2、P3×2**。NO-GO。基线全绿（594 unit、18 e2e 重跑过；首跑被 VM 重启中断已披露）。**E-06 专项裁定：结论变化 SUSPECTED→INDETERMINATE 正确**（零价格中位数不可用于因子推断，与零 post/零量中位数对称、方向保守）；FIX10 §5.1 对 R10 前提误差的记录准确。
0313| - D-01（P1）：零中位数 finding 内假设文本称「ratio is 0」与 missingEvidence「prevents computing」自相矛盾。D-02（P1）：合并假设把组合比值 4 定日到首腿日 03-11（当日实际移动比值 2）。D-07（P1，协调员发现）：幸存行恰在 ex-date 时仍称首个交易日「cannot be proven」，被同证据项自身数据证伪。D-03：仅有 pre 价格时 expected post 中位数呈现无假设披露。D-04：普通金额冲突原因误点名零金额 GBP 行。D-05：记录假设文本仍称跨间隙比值为 single-day。D-06：合并锚点混合间隙说明漏 possible 集。
0314| - **协调员裁定（fix-11）：同 finding 证据自洽终核**——① D-01：假设文本与 missingEvidence 对同一比值的可计算性陈述必须一致（比值不可计算时假设文本不得称 ratio is 0；同步改写 F10:304 断言）；② D-02：合并假设的组合比值定日按实际移动发生日（组合比值不得定日到单腿日；逐腿比值与组合比值分别定日）；③ D-07：幸存行在 ex-date 时首个交易日已证实，不得称 cannot be proven（陈述按证据项自身数据判定）；④ D-03 披露谓词覆盖 expected post 中位数呈现；D-04 冲突点名排除零金额行（零金额不参与冲突）；D-05 记录假设文本间隙改述；D-06 混合间隙说明覆盖 definite+possible 两集。
0315| - fix-11 后 round 12 复审（D 条逐条 + 同 finding 自洽抽查）；P0/P1=0 → T014。
0316| 
0317| ## 2026-12-13 T013 fix-11 完成与合并
0318| 
0319| - fix-11 两 commit：`9d5fb74`（D-01 零中位数自洽、D-02 合并逐腿定日、D-07 空区间守卫）、`f50c078`（D-03 预期中位数披露、D-04 冲突点名排除零行、D-05 surviving-row 改述、D-06 混合间隙双集齐述、repro 迁移 + FIX11_REPORT）。repro-r11 基线 7 failed/12 passed → 19/19 全绿，Astra 配置 27/27；新增 fix11 回归 10 项。协调员亲自复跑：typecheck/build/verify:fixtures exit 0，unit 635/635（55 files），e2e 18/18。逐 commit 合并（merge 3092ffb、612e894），树一致。
0320| - 断言改写仅 1 处（F10:304 零中位数期望句改 cannot-be-judged 形 + 新增断言，强度增强）。偏离 5 项（FIX11_REPORT §5）协调员接受，重点：D-01 采用 R11 §6.1 第一方案（算术比值 0 保留呈现但明示 cannot be judged as a split factor，未采用 withheld 数值形）——**请 R12 裁量此口径**；Astra 迁移一行类型修正；D-06 单锚点新增 SINGLE_DAY_RATIO 证据；e2e perf 负载噪声重跑过。结论状态全程未变，AA 期望与规格原文未动。
0321| - 下一步：Astra round 12 定向复审（D-01–D-07 + E-04/F-04/K-03 逐条裁定、D-01 口径裁量、同 finding 自洽抽查、回归抽查）；P0/P1=0 → T013 关闭，进 T014 冻结/Drive/R1 简报。
0322| 
0323| exec
0324| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; git diff 280b90b..1b09a5f --stat; cat 05_code_review/FIX11_REPORT.md | grep '"'^[-1-5]'"' | tail -6; ls; cat tests/unit/fix11*" in /home/hatch/workspace/p048-establishment-r12
0325|  succeeded in 9ms:
0326|  00_control/BUILD_LOG.md                  |   6 +
0327|  00_control/TASK_INDEX.md                 |   2 +-
0328|  05_code_review/FIX11_PROGRESS.md         |   6 +
0329|  05_code_review/FIX11_REPORT.md           |  59 +++++
0330|  evidence/test_logs/FIX11-1-gates.txt     |  77 ++++++
0331|  evidence/test_logs/FIX11-2-gates.txt     |  62 +++++
0332|  src/core/distribution-audit.ts           |   2 +-
0333|  src/core/evidence.ts                     |  26 +-
0334|  src/core/split-audit.ts                  |  50 ++--
0335|  tests/unit/fix10-regressions.test.ts     |   9 +-
0336|  tests/unit/fix11-regressions.test.ts     | 220 +++++++++++++++++
0337|  tests/unit/repro-r11-astra.test.ts       | 173 ++++++++++++++
0338|  tests/unit/repro-r11-coordinator.test.ts | 398 +++++++++++++++++++++++++++++++
0339|  13 files changed, 1065 insertions(+), 25 deletions(-)
0340| 2. 除上外既有断言零改写（594 项既有测试原样通过；fix11-1 后 594/594）。
0341| 1. **D-01 呈现口径**：采用 R11 §6.1 第一方案——算术比值 0 保留呈现但明示不可用于因子推断，missingEvidence 改 cannot-be-judged；未采用「一致 withheld 数值」方案。任务简报「不得称 ratio is 0」按「不得把比值呈现为可判定」执行：现文本称 ratio is 0 后紧跟「cannot be judged as a split factor」，与 missingEvidence 陈述一致，且与 Astra 探针期望（ratio is 0 + 无 prevents-computing）相符。若 R12 要求 withheld 形，改动面仅记录假设一处。
0342| 2. **Astra 迁移非逐字节**：`repro-r11-astra.test.ts:153` 两处 `endpoints[0]`/`[1]` 加非空断言 `!`（`noUncheckedIndexedAccess` 下原探针在 tests/unit 触发 TS2322；evidence/review 原件不在 typecheck 范围）。类型层修正，断言与行为零变化。
0343| 3. **D-06 单锚点证据新增**：R11 描述预设 SINGLE_DAY_RATIO 证据存在，但协调员 D-cand-7 为单锚点场景、修复前无此证据项（复现以 TypeError 失败）。实现按「间隙非空即发」补齐，与 E-07 改述同口径；单锚点无间隙仍不发，既有「不含 SINGLE_DAY_RATIO」断言（均为币种未证场景）不受影响。
0344| 4. **e2e perf 负载噪声**：fix11-1 首跑 loadavg ~11 下 perf 两项失败（250k min 25,638ms/限 8,000ms），50k 重跑过、250k 仍败；fix11-2 全量 e2e 重跑 18/18 全过（含两 perf）。fix11-1 diff 为纯措辞、与性能无关；两轮日志均保留（FIX11-1-gates.txt 含失败记录与说明）。
0345| 5. **Codex 沙箱 EPERM**：两组 Codex 沙箱内 Python oracle 子进程被拦、授权重跑全绿（同 fix-4..10 口径）；施工员本机六命令亲自复跑一致，无变通入仓。
0346| 00_control
0347| 05_code_review
0348| LICENSE
0349| README.md
0350| THIRD_PARTY_NOTICES.md
0351| docs
0352| evidence
0353| index.html
0354| node_modules
0355| oracle
0356| package-lock.json
0357| package.json
0358| playwright.config.ts
0359| scripts
0360| src
0361| tests
0362| tsconfig.json
0363| vite.config.ts
0364| vitest.config.ts
0365| import { describe, expect, it } from 'vitest';
0366| import Decimal from 'decimal.js';
0367| import { runAudit } from '../../src/core/audit';
0368| import {
0369|   DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
0370| } from '../../src/core/types';
0371| import { handleAuditRequest } from '../../src/worker/audit.worker';
0372| import type { WorkerResponse } from '../../src/worker/protocol';
0373| 
0374| const CONFIG: AuditConfig = {
0375|   ...DEFAULT_AUDIT_CONFIG,
0376|   priceBasis: 'UNADJUSTED',
0377|   volumeBasis: 'UNADJUSTED',
0378|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0379|   dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
0380| };
0381| const EVENT_DATE = '2026-03-10';
0382| const ASSUMPTION = 'assumes a common currency basis';
0383| 
0384| async function workerReport(prices: string[], actions: string[]) {
0385|   const encoder = new TextEncoder();
0386|   const responses: WorkerResponse[] = [];
0387|   await handleAuditRequest({
0388|     type: 'AUDIT', requestId: 'fix11', config: CONFIG,
0389|     files: [
0390|       {
0391|         role: 'prices', fileName: 'prices.csv',
0392|         bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
0393|       },
0394|       {
0395|         role: 'actions', fileName: 'actions.csv',
0396|         bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
0397|       },
0398|     ],
0399|   }, (response) => responses.push(response));
0400|   const result = responses.find((response) => response.type === 'RESULT');
0401|   if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0402|   return result.report;
0403| }
0404| 
0405| function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
0406|   const value = new Decimal(close);
0407|   return {
0408|     symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
0409|     adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
0410|   };
0411| }
0412| 
0413| function splitRecord(num: bigint, currency: string | undefined): CorporateAction {
0414|   return {
0415|     symbol: 'X', exDate: EVENT_DATE, actionType: 'stock_split', currency,
0416|     splitNum: num, splitDen: 1n, sourceFile: 'actions:actions.csv', sourceRow: 2,
0417|   };
0418| }
0419| 
0420| function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
0421|   return runAudit({ prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' });
0422| }
0423| 
0424| function splitFinding(report: AuditReport, date = EVENT_DATE) {
0425|   const matches = report.findings.filter((entry) => entry.category === 'SPLIT' && entry.eventDate === date);
0426|   expect(matches).toHaveLength(1);
0427|   return matches[0]!;
0428| }
0429| 
0430| describe('fix11-1 D-01 zero-median self-consistency', () => {
0431|   it('check-only zero pre-median (no jump anchor) never presents a ratio of 0', () => {
0432|     const report = coreReport([
0433|       price('2026-03-07', 0, 2, 'EUR'), price('2026-03-08', 0, 3, 'EUR'),
0434|       price('2026-03-09', 50, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
0435|       price('2026-03-11', 50, 6, 'EUR'), price('2026-03-12', 50, 7, 'EUR'),
0436|     ], [splitRecord(2n, 'EUR')]);
0437|     const finding = splitFinding(report);
0438|     expect(finding.status).toBe('INDETERMINATE');
0439|     expect(finding.hypothesis).not.toContain('ratio is 0');
0440|     expect(finding.missingEvidence.join(' ')).toContain(
0441|       'A zero pre-split median close is not a usable price observation, so the price ratio cannot be judged.',
0442|     );
0443|     expect(finding.missingEvidence.join(' ')).not.toContain('prevents computing the price ratio');
0444|   });
0445| 
0446|   it('zero post-median uses the same cannot-be-judged wording', () => {
0447|     const report = coreReport([
0448|       price('2026-03-07', 100, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
0449|       price('2026-03-09', 100, 4, 'EUR'), price('2026-03-10', 50, 5, 'EUR'),
0450|       price('2026-03-11', 0, 6, 'EUR'), price('2026-03-12', 0, 7, 'EUR'),
0451|     ], [splitRecord(2n, 'EUR')]);
0452|     const finding = splitFinding(report);
0453|     expect(finding.missingEvidence.join(' ')).toContain(
0454|       'A zero post-split median close is not a usable price observation, so the price ratio cannot be judged.',
0455|     );
0456|   });
0457| });
0458| 
0459| describe('fix11-1 D-02 merged per-leg dating', () => {
0460|   it('dates each of three legs separately and leaves the combined ratio undated', async () => {
0461|     const report = await workerReport([
0462|       'X,2026-03-06,200,200,200,200,200,100,EUR',
0463|       'X,2026-03-07,200,200,200,200,200,100,EUR',
0464|       'X,2026-03-08,200,200,200,200,200,100,EUR',
0465|       'X,2026-03-09,200,200,200,200,200,100,EUR',
0466|       'X,2026-03-11,100,100,100,100,100,200,EUR',
0467|       'X,2026-03-12,50,50,50,50,50,400,EUR',
0468|       'X,2026-03-13,20,20,20,20,20,1000,EUR',
0469|       'X,2026-03-14,20,20,20,20,20,1000,EUR',
0470|       'X,2026-03-15,20,20,20,20,20,1000,EUR',
0471|     ], []);
0472|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0473|     expect(finding.hypothesis).toContain('a split-like ratio of 2 on 2026-03-11');
0474|     expect(finding.hypothesis).toContain('a further split-like ratio of 2 on 2026-03-12');
0475|     expect(finding.hypothesis).toContain('a further split-like ratio of 2.5 on 2026-03-13');
0476|     expect(finding.hypothesis).toContain('a combined window ratio of 10');
0477|     expect(finding.hypothesis).not.toContain('ratio of 10 on');
0478|   });
0479| 
0480|   it('keeps the single-anchor move sentence byte-identical', async () => {
0481|     const report = await workerReport([
0482|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0483|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0484|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0485|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0486|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0487|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0488|     ], []);
0489|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0490|     expect(finding.hypothesis).toContain('X close moved by a split-like ratio of 4 on 2026-03-10');
0491|     expect(finding.hypothesis).not.toContain('combined window ratio');
0492|   });
0493| });
0494| 
0495| describe('fix11-1 D-07 empty-gap guard', () => {
0496|   it('a definite dropped row on the ex-date itself does not unprove the first trading day', async () => {
0497|     const report = await workerReport([
0498|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0499|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0500|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0501|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0502|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0503|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0504|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0505|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0506|     ], ['X,2026-03-10,stock_split,,4,1,EUR']);
0507|     const finding = splitFinding(report);
0508|     const record = finding.supportingEvidence.find((entry) => entry.formulaId === 'SPLIT.ACTION_RECORD')!;
0509|     expect(record.explanation).toContain('The first trading day on or after the ex-date in the price data is 2026-03-10.');
0510|     expect(record.explanation).not.toContain('cannot be proven');
0511|     // The dropped row is still named by the dropped-rows evidence.
0512|     expect(finding.missingEvidence.join(' ')).toContain('INVALID_NUMBER');
0513|   });
0514| });
0515| 
0516| describe('fix11-2 D-03 expected-median disclosure scope', () => {
0517|   it('SPLIT_ADJUSTED pre-only expected presentation also discloses', () => {
0518|     const report = coreReport([
0519|       price('2026-03-07', 80, 2, undefined), price('2026-03-08', 100, 3, undefined),
0520|       price('2026-03-09', 120, 4, undefined),
0521|     ], [splitRecord(4n, undefined)], { ...CONFIG, priceBasis: 'SPLIT_ADJUSTED' });
0522|     const finding = splitFinding(report);
0523|     expect(finding.hypothesis).toContain('expected post-split median close 100');
0524|     expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0525|   });
0526| 
0527|   it('post-only window presents no derived median and needs no disclosure', () => {
0528|     const report = coreReport([
0529|       price('2026-03-10', 25, 2, undefined), price('2026-03-11', 25, 3, undefined),
0530|       price('2026-03-12', 25, 4, undefined),
0531|     ], [splitRecord(4n, undefined)]);
0532|     const finding = splitFinding(report);
0533|     expect(finding.hypothesis).not.toContain('expected post-split median close');
0534|     expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0535|   });
0536| 
0537|   it('declared-currency pre-only window needs no common-basis disclosure', () => {
0538|     const report = coreReport([
0539|       price('2026-03-07', 80, 2, 'EUR'), price('2026-03-08', 100, 3, 'EUR'),
0540|       price('2026-03-09', 120, 4, 'EUR'),
0541|     ], [splitRecord(4n, 'EUR')]);
0542|     const finding = splitFinding(report);
0543|     expect(finding.hypothesis).toContain('expected post-split median close 25');
0544|     expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0545|   });
0546| });
0547| 
0548| describe('fix11-2 D-06 single-anchor gap evidence', () => {
0549|   it('single anchor with a definite-only gap gets a spanning ratio explanation', async () => {
0550|     const report = await workerReport([
0551|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0552|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0553|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0554|       'X,2026-03-10,50,50,50,bad,50,200,EUR',
0555|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0556|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0557|       'X,2026-03-13,25,25,25,25,25,400,EUR',
0558|     ], []);
0559|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0560|     const ratio = finding.supportingEvidence.find(
0561|       (entry) => entry.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0562|     )!;
0563|     expect(ratio.explanation).toBe(
0564|       'Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09, '
0565|       + 'spanning dropped price data dated 2026-03-10 (prices:prices.csv:5).',
0566|     );
0567|     expect(ratio.rowRefs.map((ref) => ref.row)).toContain(5);
0568|   });
0569| 
0570|   it('single anchor without a gap emits no single-day ratio evidence', async () => {
0571|     const report = await workerReport([
0572|       'X,2026-03-07,100,100,100,100,100,100,EUR',
0573|       'X,2026-03-08,100,100,100,100,100,100,EUR',
0574|       'X,2026-03-09,100,100,100,100,100,100,EUR',
0575|       'X,2026-03-10,25,25,25,25,25,400,EUR',
0576|       'X,2026-03-11,25,25,25,25,25,400,EUR',
0577|       'X,2026-03-12,25,25,25,25,25,400,EUR',
0578|     ], []);
0579|     const finding = report.findings.find((entry) => entry.category === 'SPLIT')!;
0580|     expect(finding.supportingEvidence.some(
0581|       (entry) => entry.formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0582|     )).toBe(false);
0583|   });
0584| });
0585| 
0586| exec
0587| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; for x in typecheck verify:fixtures test; do npm run $x >/tmp/r12$x 2>&1; echo $x $?; tail -6 /tmp/r12$x; done' in /home/hatch/workspace/p048-establishment-r12
0588| exec
0589| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; git diff 280b90b..HEAD -- src tests/unit/fix10*; cmp evidence/review/repro-r11-coordinator.test.ts tests/unit/repro-r11-coordinator.test.ts && echo identical; diff evidence/review/r11.test.ts tests/unit/repro-r11-astra.test.ts; grep -n 'it(' tests/unit/repro-r11-coor*; cat evidence/review/vitest.r11*; ls tests/e2e" in /home/hatch/workspace/p048-establishment-r12
0590|  succeeded in 0ms:
0591| diff --git a/src/core/distribution-audit.ts b/src/core/distribution-audit.ts
0592| index 48e59b7..f68ce7e 100644
0593| --- a/src/core/distribution-audit.ts
0594| +++ b/src/core/distribution-audit.ts
0595| @@ -178,7 +178,7 @@ function rowIdentities(rows: readonly (CorporateAction | PriceRow)[]): string {
0596|  }
0597|  
0598|  function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
0599| -  return rows.filter((row) => row.currency !== undefined)
0600| +  return rows.filter((row) => row.currency !== undefined && participatesInCurrencyBasis(row))
0601|      .map((row) => `${row.sourceFile}:${row.sourceRow} (${row.currency})`).join(', ');
0602|  }
0603|  
0604| diff --git a/src/core/evidence.ts b/src/core/evidence.ts
0605| index ab45a50..eff551d 100644
0606| --- a/src/core/evidence.ts
0607| +++ b/src/core/evidence.ts
0608| @@ -90,6 +90,7 @@ const UNPROVEN_SPLIT_CURRENCY_TEXT =
0609|  
0610|  function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
0611|    const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
0612| +  const ratioLabel = gapDroppedPrices?.length ? 'surviving-row ratio' : 'single-day ratio';
0613|    let observed = '';
0614|    if (firstObservedDate !== eventDate) {
0615|      observed = gapDroppedPrices?.length
0616| @@ -102,7 +103,11 @@ function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
0617|      + `${eventDate}${observed}; `
0618|      + (hypothesis.priceCurrencyBasisProven
0619|        ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
0620| -        + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
0621| +        + `(${ratioLabel} ${decimalToString(hypothesis.singleDayRatio)})`
0622| +        + (hypothesis.priceRatio.isZero()
0623| +          ? ', but the pre-split median close is 0 and is not a usable price observation, '
0624| +            + 'so the window-median ratio cannot be judged as a split factor.'
0625| +          : '.')
0626|        : UNPROVEN_SPLIT_CURRENCY_TEXT)
0627|    );
0628|  }
0629| @@ -122,7 +127,7 @@ function splitCheckHypothesisText(check: SplitEventCheck): string {
0630|  }
0631|  
0632|  function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
0633| -  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
0634| +  const { candidate, eventDate, firstObservedDate, gapDroppedPrices, legs, priceRatio } = hypothesis;
0635|    const volume = hypothesis.volumeRatio !== undefined
0636|      ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
0637|      : '';
0638| @@ -162,11 +167,18 @@ function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
0639|      return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
0640|        + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
0641|    }
0642| -  return (
0643| -    `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
0644| -    + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
0645| -    + recordNote + observedNote
0646| -  );
0647| +  let move = `by a split-like ratio of ${decimalToString(priceRatio)} on ${eventDate}`;
0648| +  if (legs.length > 1) {
0649| +    const legMoves = legs.map(({ date, ratio }, index) => {
0650| +      const description = index === 0 ? 'a split-like ratio' : 'a further split-like ratio';
0651| +      return `by ${description} of ${decimalToString(ratio)} on ${date}`;
0652| +    });
0653| +    const separator = legMoves.length === 2 ? ' and ' : ', and ';
0654| +    move = legMoves.slice(0, -1).join(', ') + separator + legMoves[legMoves.length - 1]
0655| +      + `, a combined window ratio of ${decimalToString(priceRatio)}`;
0656| +  }
0657| +  return `${hypothesis.symbol} close moved ${move} (candidate ${candidate.num}:${candidate.den}${volume}) `
0658| +    + recordNote + observedNote;
0659|  }
0660|  
0661|  function splitCode(status: AuditStatus): string | undefined {
0662| diff --git a/src/core/split-audit.ts b/src/core/split-audit.ts
0663| index a2af43f..cc888be 100644
0664| --- a/src/core/split-audit.ts
0665| +++ b/src/core/split-audit.ts
0666| @@ -328,6 +328,7 @@ type GapDroppedPrice =
0667|  function gapDroppedPriceRows(
0668|    dropped: readonly AffectingDroppedRow[], start: string, end: string, includeStart = true,
0669|  ) {
0670| +  if (end <= start) return { definite: [], possible: [] };
0671|    const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
0672|    const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
0673|    for (const { entry, certain } of dropped) {
0674| @@ -505,8 +506,6 @@ function checkSplitWindow(
0675|    const price = priceCurrencyBasisProven
0676|      ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
0677|      : { basis: config.priceBasis };
0678| -  const commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined
0679| -    && windowRows.every((row) => row.currency === undefined);
0680|    const volume = checkSide(
0681|      config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
0682|    );
0683| @@ -514,6 +513,9 @@ function checkSplitWindow(
0684|    let expectedPostClose: Decimal | undefined;
0685|    if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
0686|    if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
0687| +  const commonCurrencyBasisAssumed = preMedianClose !== undefined
0688| +    && (postMedianClose !== undefined || expectedPostClose !== undefined)
0689| +    && windowRows.every((row) => row.currency === undefined);
0690|  
0691|    const actionRecordRefs = [actionRef];
0692|    const firstPost = post[0];
0693| @@ -597,8 +599,12 @@ function checkSplitWindow(
0694|      );
0695|    }
0696|    if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
0697| -  if (preMedianClose?.isZero()) missingEvidence.push('A zero pre-split median close prevents computing the price ratio.');
0698| -  if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
0699| +  if (preMedianClose?.isZero()) {
0700| +    missingEvidence.push('A zero pre-split median close is not a usable price observation, so the price ratio cannot be judged.');
0701| +  }
0702| +  if (postMedianClose?.isZero()) {
0703| +    missingEvidence.push('A zero post-split median close is not a usable price observation, so the price ratio cannot be judged.');
0704| +  }
0705|    if (volume.basis === 'UNKNOWN') {
0706|      missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
0707|    }
0708| @@ -724,6 +730,7 @@ export interface SplitHypothesis {
0709|    singleDayRatio: Decimal;
0710|    /** Single-day ratios of every merged anchor (C-01); one entry when unmerged. */
0711|    singleDayRatios: Decimal[];
0712| +  legs: { date: string; ratio: Decimal }[];
0713|    /** Scan ratio used to locate candidate windows. Judging it requires a proven currency basis. */
0714|    priceRatio: Decimal;
0715|    priceCurrencyBasisProven: boolean;
0716| @@ -887,6 +894,7 @@ function buildRecordedHypothesis(
0717|      windowCandidate,
0718|      singleDayRatio: anchor.singleDayRatio,
0719|      singleDayRatios: [anchor.singleDayRatio],
0720| +    legs: [{ date: current.date, ratio: anchor.singleDayRatio }],
0721|      priceRatio,
0722|      priceCurrencyBasisProven: check.priceCurrencyBasisProven,
0723|      commonCurrencyBasisAssumed: check.commonCurrencyBasisAssumed,
0724| @@ -1016,28 +1024,38 @@ function buildMergedHypothesis(
0725|        'The window-median price ratio is within tolerance of the candidate split ratio; '
0726|        + 'a price ratio alone can never confirm a split.',
0727|    }] : [];
0728| -  if (priceCurrencyBasisProven && cluster.length > 1) {
0729| +  const isMerged = cluster.length > 1;
0730| +  if (priceCurrencyBasisProven) {
0731|      for (const anchor of cluster) {
0732|        const previousRow = rows[anchor.index - 1]!;
0733|        const anchorRow = rows[anchor.index]!;
0734|        const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
0735| +      const gapRows = [...definite, ...possible];
0736| +      if (!isMerged && gapRows.length === 0) continue;
0737| +
0738|        const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
0739| -      const ratioInto = `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`;
0740| -      let explanation = `Single-day close ratio into ${anchorRow.date}; adjacent ${mergeNote}`;
0741| +      let explanation = gapRows.length > 0
0742| +        ? `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`
0743| +        : `Single-day close ratio into ${anchorRow.date}`;
0744|        if (definite.length > 0) {
0745| -        explanation = `${ratioInto}, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
0746| -          + `(${definite.map(({ identity }) => identity).join(', ')}); adjacent ${mergeNote}`;
0747| -      } else if (possible.length > 0) {
0748| -        explanation = `${ratioInto}; dropped price data with unknown attribution `
0749| -          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap. `
0750| -          + `Adjacent ${mergeNote}`;
0751| +        explanation += `, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
0752| +          + `(${definite.map(({ identity }) => identity).join(', ')})`;
0753| +      }
0754| +      if (possible.length > 0) {
0755| +        explanation += '; dropped price data with unknown attribution '
0756| +          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap`;
0757| +      }
0758| +      if (isMerged) {
0759| +        explanation += possible.length > 0 ? `. Adjacent ${mergeNote}` : `; adjacent ${mergeNote}`;
0760| +      } else {
0761| +        explanation += '.';
0762|        }
0763|        supportingEvidence.push({
0764|          formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
0765|          observed: decimalToString(anchor.singleDayRatio),
0766|          rowRefs: [
0767|            rowRef(previousRow), rowRef(anchorRow),
0768| -          ...[...definite, ...possible].map(({ entry }) => ({ file: entry.file, row: entry.row })),
0769| +          ...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })),
0770|          ],
0771|          explanation,
0772|        });
0773| @@ -1272,6 +1290,10 @@ function buildMergedHypothesis(
0774|      windowCandidate,
0775|      singleDayRatio: first.singleDayRatio,
0776|      singleDayRatios: cluster.map((anchor) => anchor.singleDayRatio),
0777| +    legs: cluster.map((anchor, index) => ({
0778| +      date: index === 0 ? eventDate : rows[anchor.index]!.date,
0779| +      ratio: anchor.singleDayRatio,
0780| +    })),
0781|      priceRatio,
0782|      priceCurrencyBasisProven,
0783|      commonCurrencyBasisAssumed,
0784| diff --git a/tests/unit/fix10-regressions.test.ts b/tests/unit/fix10-regressions.test.ts
0785| index 021422c..02f45fb 100644
0786| --- a/tests/unit/fix10-regressions.test.ts
0787| +++ b/tests/unit/fix10-regressions.test.ts
0788| @@ -316,14 +316,19 @@ describe('fix10-2 E-06 unusable recorded split medians', () => {
0789|      expect(check.expectedPostClose?.toString()).toBe(zeroSide === 'pre' ? '0' : '50');
0790|      expect(check.conclusion).toBe('INDETERMINATE');
0791|      expect(split.status).toBe('INDETERMINATE');
0792| -    expect(split.missingEvidence).toContain(`A zero ${zeroSide}-split median close prevents computing the price ratio.`);
0793| +    expect(split.missingEvidence).toContain(
0794| +      `A zero ${zeroSide}-split median close is not a usable price observation, so the price ratio cannot be judged.`,
0795| +    );
0796|      expect(check.commonCurrencyBasisAssumed).toBe(currency === undefined);
0797|      if (currency === undefined) {
0798|        expect(report.limitations.join(' ')).toContain(ASSUMPTION);
0799|      } else {
0800|        expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
0801|      }
0802| -    if (zeroSide === 'pre') expect(split.hypothesis).toContain('window-median close ratio is 0');
0803| +    if (zeroSide === 'pre') {
0804| +      expect(split.hypothesis).toContain('window-median close ratio is 0');
0805| +      expect(split.hypothesis).toContain('not a usable price observation');
0806| +    }
0807|    });
0808|  });
0809|  
0810| identical
0811| 153c153
0812| <  const f=finding(coreReport([{...endpoints[0],close:new Decimal(0)},endpoints[1]],[cash(2,2),cash(1,3,11)]),'DISTRIBUTION')
0813| ---
0814| >  const f=finding(coreReport([{...endpoints[0]!,close:new Decimal(0)},endpoints[1]!],[cash(2,2),cash(1,3,11)]),'DISTRIBUTION')
0815| 60:  return runAudit(
0816| 92:  it('D-cand-1 ACTION_RECORD does not claim the first trading day is unprovable when a surviving row sits on the ex-date', async () => {
0817| 101:  it('D-cand-2 zero pre-median: hypothesis text and missingEvidence do not contradict on computability', () => {
0818| 123:  it('D-cand-3 (Astra D-02) merged hypothesis does not date the combined ratio to the first leg', async () => {
0819| 140:  it('D-cand-4 (Astra D-03) pre-only expected median presentation discloses the basis assumption', () => {
0820| 154:  it('D-cand-5 (Astra D-04) ordinary conflict reason does not name a zero-amount row', () => {
0821| 168:  it('D-cand-6 (Astra D-05) recorded hypothesis does not call a gap-spanning ratio single-day', async () => {
0822| 183:  it('D-cand-7 (Astra D-06) mixed merged gap explanation mentions possible rows too', async () => {
0823| 205:  it('C1 E-01 definite+possible gap mix: falls/fall and may-fall clauses with row identities', async () => {
0824| 225:  it('C2 E-01 dropped price row before the ex-date does not trigger gap wording', async () => {
0825| 241:  it('C3 E-02 three-event cluster: both outer findings name the middle unknown sibling', async () => {
0826| 260:  it('C4 E-02 sibling unknown row dropped (bad amount): completeness fallback stays suppressed', async () => {
0827| 273:  it('C5 E-03 joint all-undeclared with one presenting event discloses the assumption', () => {
0828| 287:  it('C6 E-03 joint with zero prevClose presents no D and needs no assumption disclosure', () => {
0829| 301:  it('C7 E-04 conflict naming covers endpoint price rows and amount rows; zero row not named', () => {
0830| 317:  it('C8 E-05 two undeclared rows listed singly after the declared subtotal', () => {
0831| 332:  it('C9 E-06 zero post-median symmetry and declared-currency zero pre-median', () => {
0832| 357:  it('C10 E-07 merged second-anchor gap reworded; no-gap anchor keeps single-day wording', async () => {
0833| 378:  it('C11 determinism: gap scenario serializes byte-identically across two runs', async () => {
0834| 385:  it('C12 E-06 all-undeclared zero pre-median carries the assumption disclosure', () => {
0835| export default {test:{include:['evidence/review/r11.test.ts','tests/unit/repro-r10-coordinator.test.ts']}}
0836| audit-flow.spec.ts
0837| helpers.ts
0838| 
0839| exec
0840| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp; grep -nE 'priceRatio|firstObservedDate|eventDate =|singleDayRatio|gapDroppedPriceRows|commonCurrencyBasisAssumed|first trading|DROPPED_ROWS|expectedPostClose' src/core/split-audit.ts; grep -nE 'participatesInCurrencyBasis|declaredCurrencyRows|conflict|undeclared' src/core/distribution-audit.ts; grep -nE 'perf|Math.min|250_000|50_000|manifest|planted' tests/e2e/audit*; sed -n '100,123p;168,202p' tests/unit/repro-r11-co*; tail -8 /tmp/r12test" in /home/hatch/workspace/p048-establishment-r12
0841|  exited 1 in 32ms:
0842| 112:  commonCurrencyBasisAssumed: boolean;
0843| 114:  expectedPostClose?: Decimal;
0844| 328:function gapDroppedPriceRows(
0845| 420:      formulaId: 'SPLIT.DROPPED_ROWS',
0846| 479:export function splitWindowCompletenessText(commonCurrencyBasisAssumed: boolean): string {
0847| 480:  return commonCurrencyBasisAssumed
0848| 513:  let expectedPostClose: Decimal | undefined;
0849| 514:  if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
0850| 515:  if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
0851| 516:  const commonCurrencyBasisAssumed = preMedianClose !== undefined
0852| 517:    && (postMedianClose !== undefined || expectedPostClose !== undefined)
0853| 524:    const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
0854| 527:      firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
0855| 532:        + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
0856| 614:  if (missingEvidence.length === 0) missingEvidence.push(splitWindowCompletenessText(commonCurrencyBasisAssumed));
````

