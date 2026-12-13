## evidence/review/fix10_1_codex_output.txt (part 3/4)
SHA-256: e348346a7daf665ac98e4a9742a15f9ed0ad62de135f9035ec35add4d270c2aa
Bytes: 295383
Lines: 4932
Part: 3/4, lines 2580-4775

````text
2580| +  if (firstObservedDate !== eventDate) {
2581| +    observed = gapDroppedPrices?.length
2582| +      ? `, first observed in the surviving price rows on trading day ${firstObservedDate}; `
2583| +        + droppedPriceGapText(gapDroppedPrices)
2584| +      : `, first observed on trading day ${firstObservedDate}`;
2585| +  }
2586|    return (
2587|      `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
2588| -    + `${hypothesis.eventDate}${observed}; `
2589| +    + `${eventDate}${observed}; `
2590|      + (hypothesis.priceCurrencyBasisProven
2591|        ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
2592|          + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
2593| diff --git a/src/core/split-audit.ts b/src/core/split-audit.ts
2594| index e339a6d758bd14e1369ef23b086871390a027cd0..309aa55e5abdb3b2a4fae059f001473eb93618f8
2595| --- a/src/core/split-audit.ts
2596| +++ b/src/core/split-audit.ts
2597| @@ -321,6 +321,49 @@
2598|    return affecting;
2599|  }
2600|  
2601| +type GapDroppedPrice =
2602| +  | { date: string; identity: string; certain: true }
2603| +  | { identity: string; certain: false };
2604| +
2605| +function gapDroppedPriceRows(
2606| +  dropped: readonly AffectingDroppedRow[], exDate: string, firstSurvivingDate: string,
2607| +) {
2608| +  const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
2609| +  const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
2610| +  for (const { entry, certain } of dropped) {
2611| +    if (entry.role !== 'prices') continue;
2612| +    const date = entry.date;
2613| +    const identity = droppedRowIdentity(entry);
2614| +    if (!entry.reliableDate) {
2615| +      possible.push({ entry, identity, certain: false });
2616| +    } else if (date !== undefined && exDate <= date && date < firstSurvivingDate) {
2617| +      if (certain) definite.push({ entry, date, identity, certain: true });
2618| +      else possible.push({ entry, identity, certain: false });
2619| +    }
2620| +  }
2621| +  return { definite, possible };
2622| +}
2623| +
2624| +export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
2625| +  const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
2626| +  const possible = rows.filter((row) => !row.certain);
2627| +  const clauses: string[] = [];
2628| +  if (definite.length > 0) {
2629| +    clauses.push(
2630| +      `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
2631| +      + `(${definite.map(({ identity }) => identity).join(', ')}) `
2632| +      + `${definite.length === 1 ? 'falls' : 'fall'} between the ex-date and that row`,
2633| +    );
2634| +  }
2635| +  if (possible.length > 0) {
2636| +    clauses.push(
2637| +      `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
2638| +      + 'may fall between the ex-date and that row',
2639| +    );
2640| +  }
2641| +  return clauses.join(', and ');
2642| +}
2643| +
2644|  function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
2645|    return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
2646|  }
2647| @@ -469,15 +512,29 @@
2648|    if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
2649|    if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
2650|  
2651| +  const actionRecordRefs = [actionRef];
2652| +  const firstPost = post[0];
2653| +  let firstPostEvidence = '';
2654| +  if (firstPost !== undefined) {
2655| +    const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
2656| +    const gapRows = [...definite, ...possible];
2657| +    if (gapRows.length === 0) {
2658| +      firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
2659| +    } else {
2660| +      const gapText = droppedPriceGapText(gapRows);
2661| +      firstPostEvidence = ` The first surviving usable price row on or after the ex-date is ${firstPost.date}. `
2662| +        + gapText.charAt(0).toUpperCase() + gapText.slice(1)
2663| +        + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
2664| +      actionRecordRefs.push(...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })));
2665| +    }
2666| +  }
2667|    const supportingEvidence: EvidenceItem[] = [{
2668|      formulaId: 'SPLIT.ACTION_RECORD',
2669|      observed: `${splitNum}:${splitDen}`,
2670| -    rowRefs: [actionRef],
2671| +    rowRefs: actionRecordRefs,
2672|      explanation:
2673|        `The corporate action record declares a ${action.actionType} ex-date ${exDate}.`
2674| -      + (post[0] !== undefined
2675| -        ? ` The first trading day on or after the ex-date in the price data is ${post[0].date}.`
2676| -        : ''),
2677| +      + firstPostEvidence,
2678|    }];
2679|    const counterEvidence: EvidenceItem[] = [];
2680|    const windowRefs = [...preRowRefs, ...postRowRefs];
2681| @@ -653,8 +710,9 @@
2682|    eventDate: string;
2683|    /** Declared ex-date from the action record, when one exists. */
2684|    declaredExDate?: string;
2685| -  /** First trading day on/after the ex-date where the jump is observed. */
2686| +  /** Date of the surviving price row where the jump is first observed. */
2687|    firstObservedDate: string;
2688| +  gapDroppedPrices?: readonly GapDroppedPrice[];
2689|    fromDate: string;
2690|    /** Recorded factor when an action record exists, else the window candidate. */
2691|    candidate: SplitFactor;
2692| @@ -808,17 +866,18 @@
2693|    const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
2694|    const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
2695|  
2696| -  const check = checkSplitWindow(
2697| -    { pre, post }, record, config,
2698| -    affectingDroppedRows(
2699| -      current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
2700| -    ),
2701| +  const dropped = affectingDroppedRows(
2702| +    current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
2703|    );
2704| +  const check = checkSplitWindow({ pre, post }, record, config, dropped);
2705| +  const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
2706| +  const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
2707|    return {
2708|      symbol: current.symbol,
2709|      eventDate: record.exDate,
2710|      declaredExDate: record.exDate,
2711|      firstObservedDate: current.date,
2712| +    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
2713|      fromDate: previous.date,
2714|      candidate: check.factor,
2715|      windowCandidate,
2716| 
2717| codex
2718| The baseline reproduced all nine failures. The changes now qualify recorded split evidence with dropped price rows and name sibling unknown distributions in joint findings. I’ll add tests for both drop types, uncertain attribution, and the proven-negative control.
2719| apply patch
2720| patch: completed
2721| /home/hatch/workspace/p048-establishment-fix10/tests/unit/fix10-regressions.test.ts
2722| diff --git a/src/core/distribution-audit.ts b/src/core/distribution-audit.ts
2723| index c0eb3bdf8430b754993d5c6afe4f76c3e2834dde..5867683173398402f63343ba29acff3381e5ec60
2724| --- a/src/core/distribution-audit.ts
2725| +++ b/src/core/distribution-audit.ts
2726| @@ -458,10 +458,6 @@
2727|    const intervalExDates = cluster.groups.map((entry) => entry.exDate);
2728|    const joint = cluster.groups.length > 1;
2729|  
2730| -  const hasUnknownDistribution = actions.some(
2731| -    (action) => action.actionType === 'unknown_cash_distribution',
2732| -  );
2733| -
2734|    // R-06 semantic merge: cash_dividend records transcribe the source
2735|    // Dividends field. Under INCLUDES_CAPITAL_GAINS that field already
2736|    // contains the capital gains, so the ordinary amount is derived by
2737| @@ -548,6 +544,7 @@
2738|      return {
2739|        exDate: entry.exDate,
2740|        cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
2741| +      unknownRows: [...unknownCoverage.amountRows, ...unknownCoverage.missingAmountRows],
2742|        cashComplete: complete(cashCoverage),
2743|        capGainComplete: complete(capGainCoverage),
2744|        cashCapGainComplete,
2745| @@ -572,6 +569,7 @@
2746|        .map((event) => event.exDate)
2747|      : [];
2748|    const currentEvent = clusterEvents.find((event) => event.exDate === exDate)!;
2749| +  const hasUnknownDistribution = currentEvent.unknownRows.length > 0;
2750|    const {
2751|      cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
2752|      ordinaryBasis, ordinaryComputable, missingOrdinaryRows,
2753| @@ -599,9 +597,7 @@
2754|          : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
2755|    const ordinaryAmount = currentEvent.ordinary;
2756|    const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
2757| -  const clusterHasUnknown = clusterActions.some(
2758| -    (action) => action.actionType === 'unknown_cash_distribution',
2759| -  );
2760| +  const clusterHasUnknown = clusterEvents.some((event) => event.unknownRows.length > 0);
2761|    const clusterReturnOfCapital = sumDecimals(clusterEvents.map((event) => event.rocCoverage.amount));
2762|    const clusterCapitalGain = sumDecimals(clusterEvents.map((event) => event.capitalGain));
2763|    const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
2764| @@ -1188,6 +1184,13 @@
2765|    if (hasUnknownDistribution) {
2766|      missingEvidence.push('The type of the unknown cash distribution is undeclared.');
2767|    }
2768| +  for (const event of clusterEvents) {
2769| +    if (event.exDate === exDate || event.unknownRows.length === 0) continue;
2770| +    missingEvidence.push(
2771| +      `An unknown cash distribution on ex-date ${event.exDate} (${rowIdentities(event.unknownRows)}) `
2772| +      + 'shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed.',
2773| +    );
2774| +  }
2775|    if (missingEvidence.length === 0) {
2776|      missingEvidence.push(distributionCompletenessText(commonCurrencyBasisAssumed));
2777|    }
2778| diff --git a/src/core/evidence.ts b/src/core/evidence.ts
2779| index bcd26c33f5c959d3cbebb147a89b6e2d39237a16..64a2b3e14bd4d3dd0afffca1fe2745c904d58504
2780| --- a/src/core/evidence.ts
2781| +++ b/src/core/evidence.ts
2782| @@ -1,7 +1,7 @@
2783|  import { decimalToString } from './decimal';
2784|  import { distributionCompletenessText, type DistributionCheck } from './distribution-audit';
2785|  import type { SessionCheck } from './session-audit';
2786| -import { splitWindowCompletenessText, type SplitEventCheck, type SplitHypothesis } from './split-audit';
2787| +import { droppedPriceGapText, splitWindowCompletenessText, type SplitEventCheck, type SplitHypothesis } from './split-audit';
2788|  import type {
2789|    AuditFinding,
2790|    AuditInput,
2791| @@ -89,13 +89,17 @@
2792|    'the window price currency basis is unproven, so the window price ratios cannot be judged.';
2793|  
2794|  function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
2795| -  const { candidate } = hypothesis;
2796| -  const observed = hypothesis.firstObservedDate !== hypothesis.eventDate
2797| -    ? `, first observed on trading day ${hypothesis.firstObservedDate}`
2798| -    : '';
2799| +  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
2800| +  let observed = '';
2801| +  if (firstObservedDate !== eventDate) {
2802| +    observed = gapDroppedPrices?.length
2803| +      ? `, first observed in the surviving price rows on trading day ${firstObservedDate}; `
2804| +        + droppedPriceGapText(gapDroppedPrices)
2805| +      : `, first observed on trading day ${firstObservedDate}`;
2806| +  }
2807|    return (
2808|      `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
2809| -    + `${hypothesis.eventDate}${observed}; `
2810| +    + `${eventDate}${observed}; `
2811|      + (hypothesis.priceCurrencyBasisProven
2812|        ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
2813|          + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
2814| diff --git a/src/core/split-audit.ts b/src/core/split-audit.ts
2815| index e339a6d758bd14e1369ef23b086871390a027cd0..309aa55e5abdb3b2a4fae059f001473eb93618f8
2816| --- a/src/core/split-audit.ts
2817| +++ b/src/core/split-audit.ts
2818| @@ -321,6 +321,49 @@
2819|    return affecting;
2820|  }
2821|  
2822| +type GapDroppedPrice =
2823| +  | { date: string; identity: string; certain: true }
2824| +  | { identity: string; certain: false };
2825| +
2826| +function gapDroppedPriceRows(
2827| +  dropped: readonly AffectingDroppedRow[], exDate: string, firstSurvivingDate: string,
2828| +) {
2829| +  const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
2830| +  const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
2831| +  for (const { entry, certain } of dropped) {
2832| +    if (entry.role !== 'prices') continue;
2833| +    const date = entry.date;
2834| +    const identity = droppedRowIdentity(entry);
2835| +    if (!entry.reliableDate) {
2836| +      possible.push({ entry, identity, certain: false });
2837| +    } else if (date !== undefined && exDate <= date && date < firstSurvivingDate) {
2838| +      if (certain) definite.push({ entry, date, identity, certain: true });
2839| +      else possible.push({ entry, identity, certain: false });
2840| +    }
2841| +  }
2842| +  return { definite, possible };
2843| +}
2844| +
2845| +export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
2846| +  const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
2847| +  const possible = rows.filter((row) => !row.certain);
2848| +  const clauses: string[] = [];
2849| +  if (definite.length > 0) {
2850| +    clauses.push(
2851| +      `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
2852| +      + `(${definite.map(({ identity }) => identity).join(', ')}) `
2853| +      + `${definite.length === 1 ? 'falls' : 'fall'} between the ex-date and that row`,
2854| +    );
2855| +  }
2856| +  if (possible.length > 0) {
2857| +    clauses.push(
2858| +      `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
2859| +      + 'may fall between the ex-date and that row',
2860| +    );
2861| +  }
2862| +  return clauses.join(', and ');
2863| +}
2864| +
2865|  function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
2866|    return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
2867|  }
2868| @@ -469,15 +512,29 @@
2869|    if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
2870|    if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
2871|  
2872| +  const actionRecordRefs = [actionRef];
2873| +  const firstPost = post[0];
2874| +  let firstPostEvidence = '';
2875| +  if (firstPost !== undefined) {
2876| +    const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
2877| +    const gapRows = [...definite, ...possible];
2878| +    if (gapRows.length === 0) {
2879| +      firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
2880| +    } else {
2881| +      const gapText = droppedPriceGapText(gapRows);
2882| +      firstPostEvidence = ` The first surviving usable price row on or after the ex-date is ${firstPost.date}. `
2883| +        + gapText.charAt(0).toUpperCase() + gapText.slice(1)
2884| +        + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
2885| +      actionRecordRefs.push(...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })));
2886| +    }
2887| +  }
2888|    const supportingEvidence: EvidenceItem[] = [{
2889|      formulaId: 'SPLIT.ACTION_RECORD',
2890|      observed: `${splitNum}:${splitDen}`,
2891| -    rowRefs: [actionRef],
2892| +    rowRefs: actionRecordRefs,
2893|      explanation:
2894|        `The corporate action record declares a ${action.actionType} ex-date ${exDate}.`
2895| -      + (post[0] !== undefined
2896| -        ? ` The first trading day on or after the ex-date in the price data is ${post[0].date}.`
2897| -        : ''),
2898| +      + firstPostEvidence,
2899|    }];
2900|    const counterEvidence: EvidenceItem[] = [];
2901|    const windowRefs = [...preRowRefs, ...postRowRefs];
2902| @@ -653,8 +710,9 @@
2903|    eventDate: string;
2904|    /** Declared ex-date from the action record, when one exists. */
2905|    declaredExDate?: string;
2906| -  /** First trading day on/after the ex-date where the jump is observed. */
2907| +  /** Date of the surviving price row where the jump is first observed. */
2908|    firstObservedDate: string;
2909| +  gapDroppedPrices?: readonly GapDroppedPrice[];
2910|    fromDate: string;
2911|    /** Recorded factor when an action record exists, else the window candidate. */
2912|    candidate: SplitFactor;
2913| @@ -808,17 +866,18 @@
2914|    const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
2915|    const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
2916|  
2917| -  const check = checkSplitWindow(
2918| -    { pre, post }, record, config,
2919| -    affectingDroppedRows(
2920| -      current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
2921| -    ),
2922| +  const dropped = affectingDroppedRows(
2923| +    current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
2924|    );
2925| +  const check = checkSplitWindow({ pre, post }, record, config, dropped);
2926| +  const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
2927| +  const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
2928|    return {
2929|      symbol: current.symbol,
2930|      eventDate: record.exDate,
2931|      declaredExDate: record.exDate,
2932|      firstObservedDate: current.date,
2933| +    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
2934|      fromDate: previous.date,
2935|      candidate: check.factor,
2936|      windowCandidate,
2937| diff --git a/tests/unit/fix10-regressions.test.ts b/tests/unit/fix10-regressions.test.ts
2938| new file mode 100644
2939| index 0000000000000000000000000000000000000000..26136d9e38c792e2ec09ad528d02dd02fa21b0ba
2940| --- /dev/null
2941| +++ b/tests/unit/fix10-regressions.test.ts
2942| @@ -0,0 +1,213 @@
2943| +import { describe, expect, it } from 'vitest';
2944| +import Decimal from 'decimal.js';
2945| +import { runAudit } from '../../src/core/audit';
2946| +import { checkSplitEvent } from '../../src/core/split-audit';
2947| +import {
2948| +  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
2949| +  type DroppedRow, type PriceRow,
2950| +} from '../../src/core/types';
2951| +import { handleAuditRequest } from '../../src/worker/audit.worker';
2952| +import type { WorkerResponse } from '../../src/worker/protocol';
2953| +
2954| +const CONFIG: AuditConfig = {
2955| +  ...DEFAULT_AUDIT_CONFIG,
2956| +  priceBasis: 'UNADJUSTED',
2957| +  volumeBasis: 'UNADJUSTED',
2958| +  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
2959| +  dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
2960| +};
2961| +const EVENT_DATE = '2026-03-10';
2962| +const SIBLING_DATE = '2026-03-11';
2963| +const PRICE_FILE = 'prices:prices.csv';
2964| +const ACTION_FILE = 'actions:actions.csv';
2965| +const OWN_UNKNOWN = 'The type of the unknown cash distribution is undeclared.';
2966| +const COMPLETE = 'The distribution inputs and semantics declarations are complete.';
2967| +
2968| +async function workerReport(prices: string[], actions: string[]) {
2969| +  const encoder = new TextEncoder();
2970| +  const responses: WorkerResponse[] = [];
2971| +  await handleAuditRequest({
2972| +    type: 'AUDIT', requestId: 'fix10-evidence', config: CONFIG,
2973| +    files: [
2974| +      {
2975| +        role: 'prices', fileName: 'prices.csv',
2976| +        bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
2977| +      },
2978| +      {
2979| +        role: 'actions', fileName: 'actions.csv',
2980| +        bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
2981| +      },
2982| +    ],
2983| +  }, (response) => responses.push(response));
2984| +  const result = responses.find((response) => response.type === 'RESULT');
2985| +  if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
2986| +  return result.report;
2987| +}
2988| +
2989| +function price(date: string, close: number, sourceRow: number, adjClose = close): PriceRow {
2990| +  const value = new Decimal(close);
2991| +  return {
2992| +    symbol: 'X', date, currency: 'EUR', open: value, high: value, low: value, close: value,
2993| +    adjClose: new Decimal(adjClose), volume: BigInt(10_000 / close), sourceFile: PRICE_FILE, sourceRow,
2994| +  };
2995| +}
2996| +
2997| +function action(
2998| +  actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, exDate = EVENT_DATE,
2999| +): CorporateAction {
3000| +  return {
3001| +    symbol: 'X', exDate, actionType, currency: 'EUR',
3002| +    cashAmount: amount === undefined ? undefined : new Decimal(amount), sourceFile: ACTION_FILE, sourceRow,
3003| +  };
3004| +}
3005| +
3006| +function coreReport(prices: PriceRow[], actions: CorporateAction[]): AuditReport {
3007| +  return runAudit({ prices, actions, intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
3008| +}
3009| +
3010| +function finding(report: AuditReport, category: 'SPLIT' | 'DISTRIBUTION', date = EVENT_DATE) {
3011| +  const matches = report.findings.filter((entry) => entry.category === category && entry.eventDate === date);
3012| +  expect(matches).toHaveLength(1);
3013| +  return matches[0]!;
3014| +}
3015| +
3016| +function splitPrices(exDateRow: string) {
3017| +  return [
3018| +    'X,2026-03-07,100,100,100,100,100,100,EUR',
3019| +    'X,2026-03-08,100,100,100,100,100,100,EUR',
3020| +    'X,2026-03-09,100,100,100,100,100,100,EUR',
3021| +    exDateRow,
3022| +    'X,2026-03-11,25,25,25,25,25,400,EUR',
3023| +    'X,2026-03-12,25,25,25,25,25,400,EUR',
3024| +    'X,2026-03-13,25,25,25,25,25,400,EUR',
3025| +  ];
3026| +}
3027| +
3028| +const splitActionLine = 'X,2026-03-10,stock_split,,4,1,EUR';
3029| +const splitRecord: CorporateAction = { ...action('stock_split', undefined, 2), splitNum: 4n, splitDen: 1n };
3030| +const droppedPrice: DroppedRow = {
3031| +  role: 'prices', file: PRICE_FILE, row: 5, code: 'INVALID_NUMBER', symbol: 'X', date: EVENT_DATE,
3032| +  reliableSymbol: true, reliableDate: true, reliableActionType: false,
3033| +};
3034| +
3035| +function actionRecord({ supportingEvidence }: Pick<ReturnType<typeof checkSplitEvent>, 'supportingEvidence'>) {
3036| +  const evidence = supportingEvidence.find(({ formulaId }) => formulaId === 'SPLIT.ACTION_RECORD');
3037| +  expect(evidence).toBeDefined();
3038| +  return evidence!;
3039| +}
3040| +
3041| +describe('fix10-1 E-01 recorded split observations', () => {
3042| +  it.each([
3043| +    { reason: 'bad numeric', row: 'X,2026-03-10,50,50,50,bad,50,200,EUR', code: 'INVALID_NUMBER' },
3044| +    { reason: 'currency conflict', row: 'X,2026-03-10,50,50,50,50,50,200,USD', code: 'CURRENCY_CONFLICT' },
3045| +  ])('qualifies the Worker action record and hypothesis after a $reason drop', async ({ row, code }) => {
3046| +    const split = finding(await workerReport(splitPrices(row), [splitActionLine]), 'SPLIT');
3047| +    const record = actionRecord(split);
3048| +
3049| +    expect(split.status).toBe('INDETERMINATE');
3050| +    expect(split.missingEvidence.join(' ')).toContain(code);
3051| +    expect(record.explanation).toContain('The first surviving usable price row on or after the ex-date is 2026-03-11.');
3052| +    expect(record.explanation).toContain('Dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between');
3053| +    expect(record.explanation).toContain('the first trading day in the supplied price data cannot be proven');
3054| +    expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }, { file: PRICE_FILE, row: 5 }]);
3055| +    expect(split.hypothesis).toContain(
3056| +      'first observed in the surviving price rows on trading day 2026-03-11; '
3057| +      + 'dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the ex-date and that row',
3058| +    );
3059| +  });
3060| +
3061| +  it('preserves the original action record sentence when no rows were dropped', async () => {
3062| +    const prices = splitPrices('X,2026-03-10,25,25,25,25,25,400,EUR');
3063| +    const record = actionRecord(finding(await workerReport(prices, [splitActionLine]), 'SPLIT'));
3064| +
3065| +    expect(record.explanation).toBe('The corporate action record declares a stock_split ex-date 2026-03-10. '
3066| +      + 'The first trading day on or after the ex-date in the price data is 2026-03-10.');
3067| +    expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }]);
3068| +  });
3069| +
3070| +  it('qualifies the core action record for a certain price drop in the gap', () => {
3071| +    const prices = [price('2026-03-09', 100, 4), price(SIBLING_DATE, 25, 6)];
3072| +    const record = actionRecord(checkSplitEvent(prices, splitRecord, CONFIG, [droppedPrice]));
3073| +
3074| +    expect(record.explanation).toContain('The first surviving usable price row on or after the ex-date is 2026-03-11.');
3075| +    expect(record.explanation).toContain('Dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between');
3076| +    expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }, { file: PRICE_FILE, row: 5 }]);
3077| +  });
3078| +
3079| +  it('qualifies the core action record when the gap has only a possible price drop', () => {
3080| +    const prices = [price('2026-03-09', 100, 4), price(SIBLING_DATE, 25, 6)];
3081| +    const record = actionRecord(checkSplitEvent(prices, splitRecord, CONFIG, [
3082| +      { ...droppedPrice, symbol: undefined, reliableSymbol: false },
3083| +    ]));
3084| +
3085| +    expect(record.explanation).toContain('Dropped price data with unknown attribution (prices:prices.csv:5) may fall between');
3086| +    expect(record.rowRefs).toEqual([{ file: ACTION_FILE, row: 2 }, { file: PRICE_FILE, row: 5 }]);
3087| +  });
3088| +
3089| +  it('names definite and possible price drops together and excludes reliably out-of-gap rows', () => {
3090| +    const prices = [price('2026-03-09', 100, 4), price('2026-03-12', 25, 8)];
3091| +    const record = actionRecord(checkSplitEvent(prices, splitRecord, CONFIG, [
3092| +      { ...droppedPrice, date: SIBLING_DATE, row: 6 },
3093| +      { ...droppedPrice, date: '2026-03-13', row: 9, reliableSymbol: false },
3094| +      droppedPrice,
3095| +      { ...droppedPrice, date: undefined, row: 7, reliableDate: false },
3096| +    ]));
3097| +
3098| +    expect(record.explanation).toContain(
3099| +      'Dropped price data dated 2026-03-10, 2026-03-11 (prices:prices.csv:5, prices:prices.csv:6) '
3100| +      + 'fall between the ex-date and that row, and dropped price data with unknown attribution (prices:prices.csv:7) '
3101| +      + 'may fall between the ex-date and that row',
3102| +    );
3103| +    expect(record.rowRefs).toHaveLength(4);
3104| +    expect(record.rowRefs).not.toContainEqual({ file: PRICE_FILE, row: 9 });
3105| +  });
3106| +});
3107| +
3108| +const distributionPrices = [price('2026-03-09', 100, 2, 98), price('2026-03-13', 100, 3)];
3109| +
3110| +describe('fix10-1 E-02 joint distribution completeness', () => {
3111| +  it('names a sibling unknown in Worker findings and preserves its own unknown sentence', async () => {
3112| +    const report = await workerReport(
3113| +      ['X,2026-03-09,100,100,100,100,98,100,EUR', 'X,2026-03-13,100,100,100,100,100,100,EUR'],
3114| +      ['X,2026-03-10,cash_dividend,2,,,EUR', 'X,2026-03-11,unknown_cash_distribution,1,,,EUR'],
3115| +    );
3116| +    const cash = finding(report, 'DISTRIBUTION');
3117| +
3118| +    expect(cash.status).toBe('INDETERMINATE');
3119| +    expect(cash.missingEvidence).toEqual([
3120| +      'An unknown cash distribution on ex-date 2026-03-11 (actions:actions.csv:3) shares this observation interval; '
3121| +      + 'its type is undeclared, so the joint conclusion for this finding cannot be completed.',
3122| +    ]);
3123| +    expect(finding(report, 'DISTRIBUTION', SIBLING_DATE).missingEvidence).toEqual([OWN_UNKNOWN]);
3124| +  });
3125| +
3126| +  it('identifies a sibling unknown row even when its amount is missing', () => {
3127| +    const report = coreReport(distributionPrices, [
3128| +      action('cash_dividend', 2, 2), action('unknown_cash_distribution', undefined, 3, SIBLING_DATE),
3129| +    ]);
3130| +    const missing = finding(report, 'DISTRIBUTION').missingEvidence;
3131| +
3132| +    expect(missing.join(' ')).toContain('An unknown cash distribution on ex-date 2026-03-11 (actions:actions.csv:3)');
3133| +    expect(missing).not.toContain(COMPLETE);
3134| +  });
3135| +
3136| +  it('keeps only the original unknown-category sentence for a non-joint finding', () => {
3137| +    const report = coreReport(distributionPrices, [action('unknown_cash_distribution', 1, 2)]);
3138| +
3139| +    expect(finding(report, 'DISTRIBUTION').missingEvidence).toEqual([OWN_UNKNOWN]);
3140| +  });
3141| +
3142| +  it('keeps complete inputs and names a sibling proven-negative contradiction in joint evidence', () => {
3143| +    const report = coreReport(distributionPrices, [
3144| +      action('cash_dividend', 2, 2), action('cash_dividend', 2, 3, SIBLING_DATE),
3145| +      action('capital_gain_distribution', 3, 4, SIBLING_DATE),
3146| +    ]);
3147| +    const cash = finding(report, 'DISTRIBUTION');
3148| +    const joint = cash.supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.INTERVAL_JOINT');
3149| +    const sibling = finding(report, 'DISTRIBUTION', SIBLING_DATE);
3150| +
3151| +    expect(joint?.explanation).toContain('negated for ex-date 2026-03-11');
3152| +    expect(cash.missingEvidence).toEqual([COMPLETE]);
3153| +    expect(sibling.counterEvidence.map(({ formulaId }) => formulaId)).toContain('DIST.FIELD_SEMANTICS_CONTRADICTION');
3154| +  });
3155| +});
3156| 
3157| exec
3158| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
3159| npx vitest run --config evidence/review/vitest.repro-r10.config.ts' in /home/hatch/workspace/p048-establishment-fix10
3160| exec
3161| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
3162| npm test' in /home/hatch/workspace/p048-establishment-fix10
3163| exec
3164| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
3165| npm run verify:fixtures' in /home/hatch/workspace/p048-establishment-fix10
3166| exec
3167| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
3168| npm run typecheck' in /home/hatch/workspace/p048-establishment-fix10
3169| exec
3170| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
3171| npm run build' in /home/hatch/workspace/p048-establishment-fix10
3172|  exited 1 in 4643ms:
3173| 
3174| > actionaudit@0.1.0 verify:fixtures
3175| > node scripts/verify-fixtures.mjs
3176| 
3177| PASS AA-01 fixture.json id
3178| PASS AA-01 fixture.json config complete
3179| PASS AA-01 fixture.json expectedStatus in four states
3180| PASS AA-01 fixture.json derivation present
3181| FAIL AA-01 oracle run — Error: spawnSync python3 EPERM
3182| PASS AA-02 fixture.json id
3183| PASS AA-02 fixture.json config complete
3184| PASS AA-02 fixture.json expectedStatus in four states
3185| PASS AA-02 fixture.json derivation present
3186| FAIL AA-02 oracle run — Error: spawnSync python3 EPERM
3187| PASS AA-03 fixture.json id
3188| PASS AA-03 fixture.json config complete
3189| PASS AA-03 fixture.json expectedStatus in four states
3190| PASS AA-03 fixture.json derivation present
3191| FAIL AA-03 oracle run — Error: spawnSync python3 EPERM
3192| PASS AA-04 fixture.json id
3193| PASS AA-04 fixture.json config complete
3194| PASS AA-04 fixture.json expectedStatus in four states
3195| PASS AA-04 fixture.json derivation present
3196| FAIL AA-04 oracle run — Error: spawnSync python3 EPERM
3197| PASS AA-05 fixture.json id
3198| PASS AA-05 fixture.json config complete
3199| PASS AA-05 fixture.json expectedStatus in four states
3200| PASS AA-05 fixture.json derivation present
3201| FAIL AA-05 oracle run — Error: spawnSync python3 EPERM
3202| PASS AA-06 fixture.json id
3203| PASS AA-06 fixture.json config complete
3204| PASS AA-06 fixture.json expectedStatus in four states
3205| PASS AA-06 fixture.json derivation present
3206| FAIL AA-06 oracle run — Error: spawnSync python3 EPERM
3207| PASS AA-07 fixture.json id
3208| PASS AA-07 fixture.json config complete
3209| PASS AA-07 fixture.json expectedStatus in four states
3210| PASS AA-07 fixture.json derivation present
3211| FAIL AA-07 oracle run — Error: spawnSync python3 EPERM
3212| PASS AA-08 fixture.json id
3213| PASS AA-08 fixture.json config complete
3214| PASS AA-08 fixture.json expectedStatus in four states
3215| PASS AA-08 fixture.json derivation present
3216| FAIL AA-08 oracle run — Error: spawnSync python3 EPERM
3217| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
3218| PASS audit.ts rawDataModified literal false
3219| PASS types.ts rawDataModified: false type literal
3220| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
3221| PASS types.ts LIMITS maxSymbols 20
3222| PASS types.ts LIMITS maxPriceRows 100000
3223| PASS types.ts LIMITS maxActionRows 10000
3224| PASS types.ts LIMITS maxIntradayRows 250000
3225| PASS types.ts LIMITS maxFileBytes 25 MiB
3226| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
3227| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
3228| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
3229| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
3230| verify:fixtures FAILED (8 check(s))
3231| 
3232|  exited 1 in 16572ms:
3233| 
3234|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-fix10
3235| 
3236|  ❯ evidence/review/repro-r10-coordinator.test.ts (15 tests | 6 failed) 1328ms
3237|    ❯ R10 coordinator repro: candidate defects (failure = defect reproduced) (9)
3238|      × E-03 a displayed joint per-event multiplier discloses the common-basis assumption 54ms
3239|      × E-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption 97ms
3240|      × E-04 a declared currency conflict identifies the conflicting rows 51ms
3241|      × X-01 two undeclared cash rows are not summed into a proven undeclared subtotal 111ms
3242|      × X-02 a zero pre-split median still discloses common-basis reliance (core API) 81ms
3243|      × X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day 274ms
3244| 
3245| ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 6 ⎯⎯⎯⎯⎯⎯⎯
3246| 
3247|  FAIL  evidence/review/repro-r10-coordinator.test.ts > R10 coordinator repro: candidate defects (failure = defect reproduced) > E-03 a displayed joint per-event multiplier discloses the common-basis assumption
3248| AssertionError: expected false to be true // Object.is equality
3249| 
3250| - Expected
3251| + Received
3252| 
3253| - true
3254| + false
3255| 
3256|  ❯ evidence/review/repro-r10-coordinator.test.ts:132:23
3257|     130|     const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
3258|     131|       || finding.missingEvidence.join(' ').includes('common currency b…
3259|     132|     expect(disclosed).toBe(true);
3260|        |                       ^
3261|     133|   });
3262|     134|
3263| 
3264| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/6]⎯
3265| 
3266|  FAIL  evidence/review/repro-r10-coordinator.test.ts > R10 coordinator repro: candidate defects (failure = defect reproduced) > E-03b a displayed joint per-event D under UNKNOWN semantics discloses the assumption
3267| AssertionError: expected false to be true // Object.is equality
3268| 
3269| - Expected
3270| + Received
3271| 
3272| - true
3273| + false
3274| 
3275|  ❯ evidence/review/repro-r10-coordinator.test.ts:147:23
3276|     145|     const disclosed = report.limitations.join(' ').includes(ASSUMPTION)
3277|     146|       || finding.missingEvidence.join(' ').includes('common currency b…
3278|     147|     expect(disclosed).toBe(true);
3279|        |                       ^
3280|     148|   });
3281|     149|
3282| 
3283| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/6]⎯
3284| 
3285|  FAIL  evidence/review/repro-r10-coordinator.test.ts > R10 coordinator repro: candidate defects (failure = defect reproduced) > E-04 a declared currency conflict identifies the conflicting rows
3286| AssertionError: expected 'Conflicting currencies (EUR, USD) pre…' to contain 'actions:actions.csv:2'
3287| 
3288| Expected: "actions:actions.csv:2"
3289| Received: "Conflicting currencies (EUR, USD) prevent comparing amounts with prices."
3290| 
3291|  ❯ evidence/review/repro-r10-coordinator.test.ts:156:41
3292|     154|     const b = distFinding(coreReport(usdEndpoint, [action('cash_divide…
3293|     155|     // Audit A: the USD participant is the action row; audit B: the en…
3294|     156|     expect(a.missingEvidence.join(' ')).toContain('actions:actions.csv…
3295|        |                                         ^
3296|     157|     expect(b.missingEvidence.join(' ')).toContain('prices:prices.csv:3…
3297|     158|     expect(a.missingEvidence.join(' ')).toContain('USD');
3298| 
3299| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/6]⎯
3300| 
3301|  FAIL  evidence/review/repro-r10-coordinator.test.ts > R10 coordinator repro: candidate defects (failure = defect reproduced) > X-01 two undeclared cash rows are not summed into a proven undeclared subtotal
3302| AssertionError: expected 'cashDividend=EUR 2 + undeclared 2, or…' not to contain 'undeclared 2'
3303| 
3304| Expected: "undeclared 2"
3305| Received: "cashDividend=EUR 2 + undeclared 2, ordinary=not computable (currency not declared for actions:actions.csv:3, actions:actions.csv:4), capitalGain=0, returnOfCapital=0, unknown=0"
3306| 
3307|  ❯ evidence/review/repro-r10-coordinator.test.ts:174:33
3308|     172|     // Two rows with undeclared currency are not a proven same-currenc…
3309|     173|     // presenting their sum as "undeclared 2" states an unproven total.
3310|     174|     expect(record.observed).not.toContain('undeclared 2');
3311|        |                                 ^
3312|     175|   });
3313|     176|
3314| 
3315| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/6]⎯
3316| 
3317|  FAIL  evidence/review/repro-r10-coordinator.test.ts > R10 coordinator repro: candidate defects (failure = defect reproduced) > X-02 a zero pre-split median still discloses common-basis reliance (core API)
3318| AssertionError: expected 0 to be undefined
3319| 
3320| - Expected:
3321| undefined
3322| 
3323| + Received:
3324| Decimal {
3325|   "constructor": [Function Decimal],
3326|   "d": [
3327|     0,
3328|   ],
3329|   "e": 0,
3330|   "s": 1,
3331| }
3332| 
3333|  ❯ evidence/review/repro-r10-coordinator.test.ts:189:39
3334|     187|     const check = checkSplitEvent(prices, split, CONFIG);
3335|     188|     expect(check.expectedPostClose).toBeDefined();
3336|     189|     expect(check.price.observedRatio).toBeUndefined();
3337|        |                                       ^
3338|     190|     const report = coreReport(prices, [split]);
3339|     191|     const finding = report.findings.find((f) => f.category === 'SPLIT'…
3340| 
3341| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/6]⎯
3342| 
3343|  FAIL  evidence/review/repro-r10-coordinator.test.ts > R10 coordinator repro: candidate defects (failure = defect reproduced) > X-03 a merged single-day ratio spanning a dropped-row gap does not claim a single day
3344| AssertionError: expected 'Single-day close ratio into 2026-03-1…' to match /dropped|gap|surviving/
3345| 
3346| - Expected:
3347| /dropped|gap|surviving/
3348| 
3349| + Received:
3350| "Single-day close ratio into 2026-03-11; adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above)."
3351| 
3352|  ❯ evidence/review/repro-r10-coordinator.test.ts:218:34
3353|     216|     // row; calling it a single-day ratio without qualification overst…
3354|     217|     const gapRatio = singleDay.find((e) => e.explanation.includes('202…
3355|     218|     expect(gapRatio.explanation).toMatch(/dropped|gap|surviving/);
3356|        |                                  ^
3357|     219|   });
3358|     220| });
3359| 
3360| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/6]⎯
3361| 
3362| 
3363|  Test Files  1 failed (1)
3364|       Tests  6 failed | 9 passed (15)
3365|    Start at  08:50:30
3366|    Duration  7.50s (transform 61%, tests 26%, import 12%, environment 1%)
3367| 
3368| 
3369| exec
3370| /bin/bash -lc "sed -n '1,155p' scripts/verify-fixtures.mjs && command -v python3 && python3 --version && node -e 'console.log(require(\"node:child_process\").spawnSync(\"python3\",[\"--version\"],{encoding:\"utf8\"}))' && git diff --check" in /home/hatch/workspace/p048-establishment-fix10
3371|  succeeded in 2031ms:
3372| // T012 verify:fixtures — fail-closed fixture + frozen-literal gate.
3373| //
3374| // Checks, each printed with PASS/FAIL (any FAIL exits 1):
3375| //   1. All eight fixtures (AA-01..AA-08) carry fixture.json with id, config
3376| //      (all eight AuditConfig fields), expectedStatus in the four audit
3377| //      states, and a non-empty derivation.
3378| //   2. Each fixture's expected.json equals a fresh run of the independent
3379| //      Python oracle (oracle/reference_math.py <fixtureDir>), field for
3380| //      field — the same mechanism tests/unit/fixture-helpers.ts uses.
3381| //   3. Frozen specification literals in src/core/types.ts and audit.ts:
3382| //      REPORT_SCHEMA_VERSION, rawDataModified: false, CANDIDATE_SPLIT_RATIOS
3383| //      (2,3,4,5,10,20 and reciprocals), LIMITS (20 / 100000 / 10000 /
3384| //      250000 / 25 MiB), default tolerances (8 / 45 / 0.1 / 0.5).
3385| //
3386| // Runs under plain node (no build artifacts needed): reads files and calls
3387| // python3 for the oracle.
3388| import { execFileSync } from 'node:child_process';
3389| import { readFileSync } from 'node:fs';
3390| import { join } from 'node:path';
3391| 
3392| const ROOT = process.cwd();
3393| const FOUR_STATES = ['CONSISTENT', 'SUSPECTED_ANOMALY', 'CONFIRMED_INCONSISTENCY', 'INDETERMINATE'];
3394| const CONFIG_FIELDS = [
3395|   'priceBasis', 'volumeBasis', 'adjCloseSemantics', 'dividendsFieldSemantics',
3396|   'priceTolerancePct', 'volumeSupportTolerancePct', 'sessionPriceTolerancePct',
3397|   'sessionVolumeTolerancePct',
3398| ];
3399| 
3400| let failures = 0;
3401| function check(name, ok, detail = '') {
3402|   if (ok) {
3403|     console.log(`PASS ${name}`);
3404|   } else {
3405|     failures += 1;
3406|     console.log(`FAIL ${name}${detail ? ` — ${detail}` : ''}`);
3407|   }
3408| }
3409| 
3410| function canonical(value) {
3411|   if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
3412|   if (value !== null && typeof value === 'object') {
3413|     return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
3414|   }
3415|   return JSON.stringify(value);
3416| }
3417| 
3418| function firstDiff(actual, expected, path) {
3419|   if (canonical(actual) === canonical(expected)) return null;
3420|   if (actual === null || expected === null || typeof actual !== 'object' || typeof expected !== 'object') {
3421|     return `${path}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`;
3422|   }
3423|   if (Array.isArray(actual) !== Array.isArray(expected)) return `${path}: array/object mismatch`;
3424|   const keys = new Set([...Object.keys(actual), ...Object.keys(expected)]);
3425|   for (const key of keys) {
3426|     const diff = firstDiff(actual[key], expected[key], `${path}.${key}`);
3427|     if (diff) return diff;
3428|   }
3429|   return `${path}: values differ`;
3430| }
3431| 
3432| const fixtureIds = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
3433| for (const id of fixtureIds) {
3434|   const dir = join(ROOT, 'tests', 'fixtures', id);
3435|   let fixture;
3436|   try {
3437|     fixture = JSON.parse(readFileSync(join(dir, 'fixture.json'), 'utf8'));
3438|   } catch (error) {
3439|     check(`${id} fixture.json readable`, false, String(error));
3440|     continue;
3441|   }
3442|   check(`${id} fixture.json id`, fixture.id === id, `id=${JSON.stringify(fixture.id)}`);
3443|   const missingFields = CONFIG_FIELDS.filter((field) => !(field in (fixture.config ?? {})));
3444|   check(`${id} fixture.json config complete`, missingFields.length === 0, `missing: ${missingFields.join(', ')}`);
3445|   check(
3446|     `${id} fixture.json expectedStatus in four states`,
3447|     FOUR_STATES.includes(fixture.expectedStatus),
3448|     `expectedStatus=${JSON.stringify(fixture.expectedStatus)}`,
3449|   );
3450|   check(
3451|     `${id} fixture.json derivation present`,
3452|     typeof fixture.derivation === 'string' && fixture.derivation.trim().length > 0,
3453|   );
3454| 
3455|   let expected;
3456|   try {
3457|     expected = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
3458|   } catch (error) {
3459|     check(`${id} expected.json readable`, false, String(error));
3460|     continue;
3461|   }
3462|   let oracleOut;
3463|   try {
3464|     const stdout = execFileSync('python3', [join(ROOT, 'oracle', 'reference_math.py'), dir], { encoding: 'utf8' });
3465|     oracleOut = JSON.parse(stdout);
3466|   } catch (error) {
3467|     check(`${id} oracle run`, false, String(error));
3468|     continue;
3469|   }
3470|   const diff = firstDiff(oracleOut, expected, id);
3471|   check(`${id} expected.json == oracle (field for field)`, diff === null, diff ?? '');
3472| }
3473| 
3474| // Frozen literals.
3475| const typesSource = readFileSync(join(ROOT, 'src', 'core', 'types.ts'), 'utf8');
3476| const auditSource = readFileSync(join(ROOT, 'src', 'core', 'audit.ts'), 'utf8');
3477| 
3478| check(
3479|   "types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'",
3480|   typesSource.includes("export const REPORT_SCHEMA_VERSION = 'actionaudit.report/v1';"),
3481| );
3482| check(
3483|   'audit.ts rawDataModified literal false',
3484|   /rawDataModified:\s*false/.test(auditSource),
3485| );
3486| check(
3487|   'types.ts rawDataModified: false type literal',
3488|   typesSource.includes('rawDataModified: false;'),
3489| );
3490| 
3491| const ratiosBlock = typesSource.match(/CANDIDATE_SPLIT_RATIOS[^=]*=\s*\[([\s\S]*?)\];/);
3492| const ratioPairs = ratiosBlock
3493|   ? [...ratiosBlock[1].matchAll(/\{\s*num:\s*(\d+)n,\s*den:\s*(\d+)n\s*\}/g)].map((m) => `${m[1]}/${m[2]}`)
3494|   : [];
3495| const expectedRatios = ['2/1', '3/1', '4/1', '5/1', '10/1', '20/1', '1/2', '1/3', '1/4', '1/5', '1/10', '1/20'];
3496| check(
3497|   'types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals',
3498|   canonical([...ratioPairs].sort()) === canonical([...expectedRatios].sort()),
3499|   `found: ${ratioPairs.join(', ') || '(none)'}`,
3500| );
3501| 
3502| const limitChecks = [
3503|   ['maxSymbols 20', /maxSymbols:\s*20\b/],
3504|   ['maxPriceRows 100000', /maxPriceRows:\s*100_?000\b/],
3505|   ['maxActionRows 10000', /maxActionRows:\s*10_?000\b/],
3506|   ['maxIntradayRows 250000', /maxIntradayRows:\s*250_?000\b/],
3507|   ['maxFileBytes 25 MiB', /maxFileBytes:\s*25\s*\*\s*1024\s*\*\s*1024\b/],
3508| ];
3509| for (const [name, pattern] of limitChecks) {
3510|   check(`types.ts LIMITS ${name}`, pattern.test(typesSource));
3511| }
3512| 
3513| const toleranceChecks = [
3514|   ['priceTolerancePct 8', /priceTolerancePct:\s*8\b/],
3515|   ['volumeSupportTolerancePct 45', /volumeSupportTolerancePct:\s*45\b/],
3516|   ['sessionPriceTolerancePct 0.1', /sessionPriceTolerancePct:\s*0\.1\b/],
3517|   ['sessionVolumeTolerancePct 0.5', /sessionVolumeTolerancePct:\s*0\.5\b/],
3518| ];
3519| for (const [name, pattern] of toleranceChecks) {
3520|   check(`types.ts DEFAULT_AUDIT_CONFIG ${name}`, pattern.test(typesSource));
3521| }
3522| 
3523| if (failures > 0) {
3524|   console.log(`verify:fixtures FAILED (${failures} check(s))`);
3525|   process.exit(1);
3526| }
3527| /usr/bin/python3
3528| Python 3.12.3
3529| {
3530|   error: Error: spawnSync python3 EPERM
3531|       at Object.spawnSync (node:internal/child_process:1191:20)
3532|       at Object.spawnSync (node:child_process:929:24)
3533|       at [eval]:1:43
3534|       at runScriptInThisContext (node:internal/vm:219:10)
3535|       at node:internal/process/execution:451:12
3536|       at [eval]-wrapper:6:24
3537|       at runScriptInContext (node:internal/process/execution:449:60)
3538|       at evalFunction (node:internal/process/execution:283:30)
3539|       at evalTypeScript (node:internal/process/execution:295:3)
3540|       at node:internal/main/eval_string:71:3 {
3541|     errno: -1,
3542|     code: 'EPERM',
3543|     syscall: 'spawnSync python3',
3544|     path: 'python3',
3545|     spawnargs: [ '--version' ]
3546|   },
3547|   status: 0,
3548|   signal: null,
3549|   output: [ null, 'Python 3.12.3\n', '' ],
3550|   pid: 13,
3551|   stdout: 'Python 3.12.3\n',
3552|   stderr: ''
3553| }
3554| 
3555|  succeeded in 24616ms:
3556| 
3557| > actionaudit@0.1.0 build
3558| > vite build
3559| 
3560| vite v7.3.8 building client environment for production...
3561| transforming...
3562| ✓ 42 modules transformed.
3563| rendering chunks...
3564| computing gzip size...
3565| dist/index.html                         0.40 kB │ gzip:  0.27 kB
3566| dist/assets/audit.worker-Domvz7Z4.js  132.15 kB
3567| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
3568| dist/assets/index-DGb7iKYe.js         299.16 kB │ gzip: 97.17 kB
3569| ✓ built in 18.30s
3570| 
3571| exec
3572| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
3573| npm run verify:fixtures' in /home/hatch/workspace/p048-establishment-fix10
3574| exec
3575| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
3576| node scripts/verify-privacy.mjs' in /home/hatch/workspace/p048-establishment-fix10
3577|  succeeded in 2108ms:
3578| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
3579| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
3580| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
3581| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
3582| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
3583| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
3584| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
3585| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
3586| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
3587| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
3588| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
3589| verify-privacy OK (no storage/telemetry literals)
3590| 
3591|  succeeded in 6342ms:
3592| 
3593| > actionaudit@0.1.0 verify:fixtures
3594| > node scripts/verify-fixtures.mjs
3595| 
3596| PASS AA-01 fixture.json id
3597| PASS AA-01 fixture.json config complete
3598| PASS AA-01 fixture.json expectedStatus in four states
3599| PASS AA-01 fixture.json derivation present
3600| PASS AA-01 expected.json == oracle (field for field)
3601| PASS AA-02 fixture.json id
3602| PASS AA-02 fixture.json config complete
3603| PASS AA-02 fixture.json expectedStatus in four states
3604| PASS AA-02 fixture.json derivation present
3605| PASS AA-02 expected.json == oracle (field for field)
3606| PASS AA-03 fixture.json id
3607| PASS AA-03 fixture.json config complete
3608| PASS AA-03 fixture.json expectedStatus in four states
3609| PASS AA-03 fixture.json derivation present
3610| PASS AA-03 expected.json == oracle (field for field)
3611| PASS AA-04 fixture.json id
3612| PASS AA-04 fixture.json config complete
3613| PASS AA-04 fixture.json expectedStatus in four states
3614| PASS AA-04 fixture.json derivation present
3615| PASS AA-04 expected.json == oracle (field for field)
3616| PASS AA-05 fixture.json id
3617| PASS AA-05 fixture.json config complete
3618| PASS AA-05 fixture.json expectedStatus in four states
3619| PASS AA-05 fixture.json derivation present
3620| PASS AA-05 expected.json == oracle (field for field)
3621| PASS AA-06 fixture.json id
3622| PASS AA-06 fixture.json config complete
3623| PASS AA-06 fixture.json expectedStatus in four states
3624| PASS AA-06 fixture.json derivation present
3625| PASS AA-06 expected.json == oracle (field for field)
3626| PASS AA-07 fixture.json id
3627| PASS AA-07 fixture.json config complete
3628| PASS AA-07 fixture.json expectedStatus in four states
3629| PASS AA-07 fixture.json derivation present
3630| PASS AA-07 expected.json == oracle (field for field)
3631| PASS AA-08 fixture.json id
3632| PASS AA-08 fixture.json config complete
3633| PASS AA-08 fixture.json expectedStatus in four states
3634| PASS AA-08 fixture.json derivation present
3635| PASS AA-08 expected.json == oracle (field for field)
3636| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
3637| PASS audit.ts rawDataModified literal false
3638| PASS types.ts rawDataModified: false type literal
3639| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
3640| PASS types.ts LIMITS maxSymbols 20
3641| PASS types.ts LIMITS maxPriceRows 100000
3642| PASS types.ts LIMITS maxActionRows 10000
3643| PASS types.ts LIMITS maxIntradayRows 250000
3644| PASS types.ts LIMITS maxFileBytes 25 MiB
3645| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
3646| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
3647| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
3648| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
3649| verify:fixtures OK (all checks passed)
3650| 
3651| exec
3652| /bin/bash -lc "rg -n 'VITEST_MAX_WORKERS|availableParallelism' node_modules/vitest/dist/chunks | head -16 && git status --short && git diff --stat && sed -n '1,110p' tests/privacy/network.spec.ts" in /home/hatch/workspace/p048-establishment-fix10
3653|  succeeded in 830ms:
3654| node_modules/vitest/dist/chunks/index.6pLw0FLK.js:14:import os__default, { availableParallelism, homedir, tmpdir } from 'node:os';
3655| node_modules/vitest/dist/chunks/index.6pLw0FLK.js:1647:	const count = availableParallelism();
3656| node_modules/vitest/dist/chunks/index.6pLw0FLK.js:1652:		const count = availableParallelism();
3657| node_modules/vitest/dist/chunks/index.6pLw0FLK.js:7135:	const concurrent = limitConcurrency(os__default.availableParallelism() || 5);
3658| node_modules/vitest/dist/chunks/index.6pLw0FLK.js:9163:	if (process.env.VITEST_MAX_WORKERS) {
3659| node_modules/vitest/dist/chunks/index.6pLw0FLK.js:9164:		resolved.maxWorkers = Number.parseInt(process.env.VITEST_MAX_WORKERS);
3660| node_modules/vitest/dist/chunks/plugin.d.Bx2wJglX.d.ts:1994:	* Defaults to `Math.min(20, os.availableParallelism())`
3661| node_modules/vitest/dist/chunks/plugin.d.Bx2wJglX.d.ts:2648:		/** @default os.availableParallelism() */
3662| node_modules/vitest/dist/chunks/plugin.d.Bx2wJglX.d.ts:2652:		/** @default os.availableParallelism() */
3663| node_modules/vitest/dist/chunks/plugin.d.Bx2wJglX.d.ts:2790:	* @default os.availableParallelism()
3664| node_modules/vitest/dist/chunks/defaults.B1FCaFfh.js:35:	processingConcurrency: Math.min(20, os__default.availableParallelism()),
3665| node_modules/vitest/dist/chunks/cac.DnNTZKhD.js:1360:		description: "How many tests to process at the same time (default: os.availableParallelism())",
3666| node_modules/vitest/dist/chunks/cli-api.9v9AxcPO.js:5665:	transformConcurrency = os__default.availableParallelism();
3667| node_modules/vitest/dist/chunks/cli-api.9v9AxcPO.js:13750:		const concurrency = options?.concurrency ?? (typeof os__default.availableParallelism === "function" ? os__default.availableParallelism() : os__default.cpus().length);
3668|  M src/core/distribution-audit.ts
3669|  M src/core/evidence.ts
3670|  M src/core/split-audit.ts
3671| ?? 05_code_review/FIX10_PROGRESS.md
3672| ?? evidence/review/fix10_1_codex_output.txt
3673| ?? evidence/review/fix10_1_codex_prompt.md
3674| ?? evidence/review/fix10_2_codex_prompt.md
3675| ?? tests/unit/fix10-regressions.test.ts
3676| ?? tests/unit/zz-probe.test.ts
3677|  src/core/distribution-audit.ts | 17 +++++----
3678|  src/core/evidence.ts           | 16 +++++----
3679|  src/core/split-audit.ts        | 79 ++++++++++++++++++++++++++++++++++++------
3680|  3 files changed, 89 insertions(+), 23 deletions(-)
3681| import { writeFileSync } from 'node:fs';
3682| import { join } from 'node:path';
3683| import { expect, test } from '@playwright/test';
3684| import {
3685|   fixtureProfile,
3686|   goToProfile,
3687|   openApp,
3688|   runAudit,
3689|   screenshot,
3690|   setProfile,
3691|   uploadFixture,
3692|   watchConsoleErrors,
3693| } from '../e2e/helpers';
3694| 
3695| // Plan §6.4: during an audit there must be zero network requests beyond
3696| // the local static assets of the preview server. Every request is
3697| // recorded, and a route guard aborts (and counts) anything non-local, so
3698| // even a request the recorder might miss cannot slip through silently.
3699| test('privacy: full audit + exports make zero external requests', async ({ page }) => {
3700|   const consoleErrors = watchConsoleErrors(page);
3701|   const requests: string[] = [];
3702|   let abortedExternal = 0;
3703| 
3704|   page.on('request', (request) => {
3705|     requests.push(`${request.method()} ${request.url()}`);
3706|   });
3707|   await page.route('**/*', async (route) => {
3708|     const url = route.request().url();
3709|     if (url.startsWith('http://127.0.0.1:4173/') || url.startsWith('blob:') || url.startsWith('data:')) {
3710|       await route.continue();
3711|     } else {
3712|       abortedExternal += 1;
3713|       await route.abort();
3714|     }
3715|   });
3716| 
3717|   await openApp(page);
3718|   await uploadFixture(page, 'AA-07', ['prices', 'actions', 'intraday']);
3719|   await goToProfile(page);
3720|   await setProfile(page, fixtureProfile('AA-07'));
3721|   await runAudit(page);
3722| 
3723|   // Exports are part of the audited surface: exercise all three downloads.
3724|   for (const testId of ['export-json', 'export-html', 'export-csv']) {
3725|     const downloadPromise = page.waitForEvent('download');
3726|     await page.getByTestId(testId).click();
3727|     await downloadPromise;
3728|   }
3729|   await screenshot(page, 'T012-privacy-network.png');
3730| 
3731|   const external = requests.filter(
3732|     (entry) => !entry.includes('http://127.0.0.1:4173/') && !entry.includes('blob:') && !entry.includes('data:'),
3733|   );
3734|   const logLines = [
3735|     'T012 network request log (full audit: AA-07 import -> profile -> run -> JSON/HTML/CSV export)',
3736|     `total requests recorded: ${requests.length}`,
3737|     `external requests: ${external.length}`,
3738|     `route-guard aborted external: ${abortedExternal}`,
3739|     '',
3740|     ...requests,
3741|   ];
3742|   writeFileSync(join(process.cwd(), 'evidence', 'test_logs', 'T012-network.txt'), `${logLines.join('\n')}\n`);
3743| 
3744|   expect(external, `external requests: ${external.join(' | ')}`).toEqual([]);
3745|   expect(abortedExternal).toBe(0);
3746|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
3747| });
3748| 
3749| // R-26: the exported standalone HTML report must be self-contained —
3750| // opening it from disk (file://) makes zero network requests.
3751| test('privacy: exported HTML opened via file:// makes zero network requests', async ({ page }) => {
3752|   const consoleErrors = watchConsoleErrors(page);
3753|   await openApp(page);
3754|   await uploadFixture(page, 'AA-01', ['prices', 'actions']);
3755|   await goToProfile(page);
3756|   await setProfile(page, fixtureProfile('AA-01'));
3757|   await runAudit(page);
3758| 
3759|   const downloadPromise = page.waitForEvent('download');
3760|   await page.getByTestId('export-html').click();
3761|   const download = await downloadPromise;
3762|   const exportPath = join(process.cwd(), 'evidence', 'test_logs', 'T013-export-file-check.html');
3763|   await download.saveAs(exportPath);
3764| 
3765|   const filePage = await page.context().newPage();
3766|   const requests: string[] = [];
3767|   filePage.on('request', (request) => requests.push(request.url()));
3768|   await filePage.goto(`file://${exportPath}`, { waitUntil: 'load' });
3769|   await expect(filePage.locator('body')).toContainText('ActionAudit');
3770|   await filePage.waitForTimeout(1000);
3771| 
3772|   const networkRequests = requests.filter((url) => /^https?:/i.test(url));
3773|   expect(networkRequests, `network requests from exported HTML: ${networkRequests.join(' | ')}`).toEqual([]);
3774|   await filePage.close();
3775|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
3776| });
3777| 
3778| exec
3779| /bin/bash -lc "cat .gitignore && rg -n 'screenshot|writeFile|saveAs' tests/e2e tests/privacy && git ls-files evidence/screenshots evidence/test_logs | head -60 && sed -n '1,55p' tests/e2e/helpers.ts && ps -eo pid,comm,pcpu --sort=-pcpu | head -12" in /home/hatch/workspace/p048-establishment-fix10
3780|  succeeded in 800ms:
3781| node_modules/
3782| dist/
3783| test-results/
3784| playwright-report/
3785| *.log
3786| .DS_Store
3787| tests/e2e/helpers.ts:7:export const SCREENSHOTS = join(process.cwd(), 'evidence', 'screenshots');
3788| tests/e2e/helpers.ts:77:export async function screenshot(page: Page, name: string): Promise<void> {
3789| tests/e2e/helpers.ts:78:  await page.screenshot({ path: join(SCREENSHOTS, name), fullPage: true });
3790| tests/privacy/storage.spec.ts:8:  screenshot,
3791| tests/privacy/storage.spec.ts:24:  await screenshot(page, 'T012-privacy-storage.png');
3792| tests/privacy/network.spec.ts:1:import { writeFileSync } from 'node:fs';
3793| tests/privacy/network.spec.ts:9:  screenshot,
3794| tests/privacy/network.spec.ts:49:  await screenshot(page, 'T012-privacy-network.png');
3795| tests/privacy/network.spec.ts:62:  writeFileSync(join(process.cwd(), 'evidence', 'test_logs', 'T012-network.txt'), `${logLines.join('\n')}\n`);
3796| tests/privacy/network.spec.ts:83:  await download.saveAs(exportPath);
3797| tests/e2e/audit-flow.spec.ts:10:  screenshot,
3798| tests/e2e/audit-flow.spec.ts:40:    await screenshot(page, 'T012-01-aa01-split-consistent.png');
3799| tests/e2e/audit-flow.spec.ts:53:    await screenshot(page, 'T012-02-aa07-three-csv-session.png');
3800| tests/e2e/audit-flow.spec.ts:63:    await screenshot(page, 'T012-03a-aa05-unknown-indeterminate.png');
3801| tests/e2e/audit-flow.spec.ts:71:    await screenshot(page, 'T012-03b-aa05-ordinary-consistent.png');
3802| tests/e2e/audit-flow.spec.ts:98:    await screenshot(page, 'T012-04a-progress.png');
3803| tests/e2e/audit-flow.spec.ts:101:    await screenshot(page, 'T012-04b-progress-done.png');
3804| tests/e2e/audit-flow.spec.ts:117:    await screenshot(page, 'T012-05-evidence-inspector.png');
3805| tests/e2e/audit-flow.spec.ts:162:    await screenshot(page, 'T012-06-exports.png');
3806| tests/e2e/audit-flow.spec.ts:190:    await screenshot(page, 'T012-07-rerun-latest-wins.png');
3807| tests/e2e/audit-flow.spec.ts:201:    await screenshot(page, 'T012-08-aa08-session-indeterminate.png');
3808| tests/e2e/audit-flow.spec.ts:228:    await screenshot(page, 'T013-09-cancel-rerun-last-wins.png');
3809| tests/e2e/audit-flow.spec.ts:250:    await screenshot(page, 'T013-10-import-race-manifest.png');
3810| tests/e2e/audit-flow.spec.ts:288:    await screenshot(page, 'FIX2-11-demo-race.png');
3811| tests/e2e/audit-flow.spec.ts:325:    await screenshot(page, 'FIX2-12-findings-count.png');
3812| tests/privacy/perf.spec.ts:2:import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
3813| tests/privacy/perf.spec.ts:6:import { goToProfile, openApp, screenshot, watchConsoleErrors } from '../e2e/helpers';
3814| tests/privacy/perf.spec.ts:30:  writeFileSync(PERF_LOG, 'T012 performance measurements (click Run -> results rendered, min of 3 attempts)\n');
3815| tests/privacy/perf.spec.ts:109:  await screenshot(page, 'T012-perf-50000-daily.png');
3816| tests/privacy/perf.spec.ts:126:  await screenshot(page, 'T012-perf-250000-intraday.png');
3817| evidence/screenshots/.gitkeep
3818| evidence/screenshots/FIX2-11-demo-race.png
3819| evidence/screenshots/FIX2-12-findings-count.png
3820| evidence/screenshots/T010-01-import.png
3821| evidence/screenshots/T010-02-profile.png
3822| evidence/screenshots/T010-03-results.png
3823| evidence/screenshots/T010-04-finding-detail.png
3824| evidence/screenshots/T010-05-timeline.png
3825| evidence/screenshots/T011-01-inspector.png
3826| evidence/screenshots/T011-02-export.png
3827| evidence/screenshots/T011-03-timeline.png
3828| evidence/screenshots/T012-01-aa01-split-consistent.png
3829| evidence/screenshots/T012-02-aa07-three-csv-session.png
3830| evidence/screenshots/T012-03a-aa05-unknown-indeterminate.png
3831| evidence/screenshots/T012-03b-aa05-ordinary-consistent.png
3832| evidence/screenshots/T012-04a-progress.png
3833| evidence/screenshots/T012-04b-progress-done.png
3834| evidence/screenshots/T012-05-evidence-inspector.png
3835| evidence/screenshots/T012-06-exports.png
3836| evidence/screenshots/T012-07-rerun-latest-wins.png
3837| evidence/screenshots/T012-08-aa08-session-indeterminate.png
3838| evidence/screenshots/T012-perf-250000-intraday.png
3839| evidence/screenshots/T012-perf-50000-daily.png
3840| evidence/screenshots/T012-privacy-network.png
3841| evidence/screenshots/T012-privacy-storage.png
3842| evidence/screenshots/T013-09-cancel-rerun-last-wins.png
3843| evidence/screenshots/T013-10-import-race-manifest.png
3844| evidence/test_logs/FIX-1-gates.txt
3845| evidence/test_logs/FIX-2-gates.txt
3846| evidence/test_logs/FIX-3-gates.txt
3847| evidence/test_logs/FIX-4-gates.txt
3848| evidence/test_logs/FIX-5-gates.txt
3849| evidence/test_logs/FIX2-1-gates.txt
3850| evidence/test_logs/FIX2-2-gates.txt
3851| evidence/test_logs/FIX2-3-gates.txt
3852| evidence/test_logs/FIX2-4-gates.txt
3853| evidence/test_logs/FIX3-1-gates.txt
3854| evidence/test_logs/FIX3-2-gates.txt
3855| evidence/test_logs/FIX3-3-gates.txt
3856| evidence/test_logs/FIX4-1-gates.txt
3857| evidence/test_logs/FIX4-2-gates.txt
3858| evidence/test_logs/FIX4-3-gates.txt
3859| evidence/test_logs/FIX5-1-gates.txt
3860| evidence/test_logs/FIX5-2-gates.txt
3861| evidence/test_logs/FIX6-1-gates.txt
3862| evidence/test_logs/FIX6-2-gates.txt
3863| evidence/test_logs/FIX7-1-gates.txt
3864| evidence/test_logs/FIX7-2-gates.txt
3865| evidence/test_logs/FIX8-1-gates.txt
3866| evidence/test_logs/FIX8-2-gates.txt
3867| evidence/test_logs/FIX9-1-gates.txt
3868| evidence/test_logs/FIX9-2-gates.txt
3869| evidence/test_logs/NUL-fix-gates.txt
3870| evidence/test_logs/T001-fail-before.txt
3871| evidence/test_logs/T001-gates.txt
3872| evidence/test_logs/T002-fail-before.txt
3873| evidence/test_logs/T002-fix-fail-before.txt
3874| evidence/test_logs/T002-fix-gates.txt
3875| evidence/test_logs/T002-gates.txt
3876| evidence/test_logs/T003-fail-before.txt
3877| import { createHash } from 'node:crypto';
3878| import { readFileSync } from 'node:fs';
3879| import { join } from 'node:path';
3880| import { expect, type Page } from '@playwright/test';
3881| 
3882| export const FIXTURES = join(process.cwd(), 'tests', 'fixtures');
3883| export const SCREENSHOTS = join(process.cwd(), 'evidence', 'screenshots');
3884| 
3885| export interface ProfileConfig {
3886|   priceBasis: string;
3887|   volumeBasis: string;
3888|   adjCloseSemantics: string;
3889|   dividendsFieldSemantics: string;
3890| }
3891| 
3892| /** Fixture-declared profile (fixture.json config) for AA-01/05/07/08. */
3893| export function fixtureProfile(id: string): ProfileConfig {
3894|   const fixture = JSON.parse(readFileSync(join(FIXTURES, id, 'fixture.json'), 'utf8')) as {
3895|     config: ProfileConfig;
3896|   };
3897|   return fixture.config;
3898| }
3899| 
3900| export function sha256File(path: string): string {
3901|   return createHash('sha256').update(readFileSync(path)).digest('hex');
3902| }
3903| 
3904| /**
3905|  * Collects console errors and page errors. Every T012 spec asserts the
3906|  * collection is empty at the end of each test (Plan §6.3/T010: the main
3907|  * path must be free of console errors).
3908|  */
3909| export function watchConsoleErrors(page: Page): string[] {
3910|   const errors: string[] = [];
3911|   page.on('console', (message) => {
3912|     if (message.type() === 'error') errors.push(message.text());
3913|   });
3914|   page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
3915|   return errors;
3916| }
3917| 
3918| export async function openApp(page: Page): Promise<void> {
3919|   await page.goto('/', { waitUntil: 'load' });
3920|   await expect(page.getByTestId('load-demo')).toBeVisible();
3921| }
3922| 
3923| /** Uploads a fixture's CSVs through the real file inputs and maps columns. */
3924| export async function uploadFixture(page: Page, id: string, roles: string[]): Promise<void> {
3925|   for (const role of roles) {
3926|     await page.getByTestId(`file-${role}`).setInputFiles(join(FIXTURES, id, `${role}.csv`));
3927|     await expect(page.getByTestId(`slot-${role}`)).toContainText(`${role}.csv`);
3928|   }
3929|   await expect(page.getByTestId('mapping-prices-close')).toBeVisible();
3930|   await expect(page.getByTestId('continue-profile')).toBeEnabled();
3931| }
3932| fatal library error, lookup self
3933| 
3934|  exited 1 in 66447ms:
3935| 
3936| > actionaudit@0.1.0 test
3937| > vitest run
3938| 
3939| 
3940|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-fix10
3941| 
3942|  ❯ tests/unit/oracle-parity.test.ts (19 tests | 18 failed) 8814ms
3943|    ❯ independent Python oracle parity (T003) (19)
3944|      × AA-01: oracle output equals the hand-derived expected values 487ms
3945|      × AA-02: oracle output equals the hand-derived expected values 314ms
3946|      × AA-03: oracle output equals the hand-derived expected values 395ms
3947|      × AA-04: oracle output equals the hand-derived expected values 702ms
3948|      × AA-05: oracle output equals the hand-derived expected values 595ms
3949|      × AA-06: oracle output equals the hand-derived expected values 580ms
3950|      × AA-07: oracle output equals the hand-derived expected values 541ms
3951|      × AA-08: oracle output equals the hand-derived expected values 820ms
3952|      × is deterministic: repeated oracle runs are byte-identical 595ms
3953|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 98ms
3954|      × orders bars by actual instant across differing UTC offsets 195ms
3955|      × keeps file order for bars sharing the same instant 184ms
3956|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 182ms
3957|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 189ms
3958|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 1126ms
3959|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 682ms
3960|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 606ms
3961|      × never confirms a split without an action record (AA-03 guard) 403ms
3962|  ❯ tests/unit/validate.test.ts (14 tests | 1 failed) 7105ms
3963|    ❯ validateIntradayRows (3)
3964|      × rejects more than 250,000 intraday rows 6606ms
3965|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 19190ms
3966|    ❯ split-like hypotheses (T006) (10)
3967|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 486ms
3968|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 1893ms
3969|    ❯ split event checks against fixtures and oracle (T005) (13)
3970|      × matches oracle cumulative factors across multiple events 620ms
3971|      × accumulates split factors per symbol in line with the oracle (R-18) 484ms
3972|      × matches the oracle on a reverse split 317ms
3973|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 796ms
3974|    ❯ distribution downgrades and grouping (T007) (7)
3975|      × accumulates multipliers across ex-dates in line with the oracle 391ms
3976| 
3977| ⎯⎯⎯⎯⎯⎯ Failed Tests 24 ⎯⎯⎯⎯⎯⎯⎯
3978| 
3979|  FAIL  tests/unit/distribution-audit.test.ts > distribution downgrades and grouping (T007) > accumulates multipliers across ex-dates in line with the oracle
3980| Error: spawnSync python3 EPERM
3981|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
3982|      51|
3983|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
3984|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
3985|        |                  ^
3986|      54|   return JSON.parse(stdout) as Record<string, unknown>;
3987|      55| }
3988|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
3989|  ❯ tests/unit/distribution-audit.test.ts:402:20
3990| 
3991| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/17]⎯
3992| 
3993|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-01: oracle output equals the hand-derived expected values
3994|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-02: oracle output equals the hand-derived expected values
3995|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-03: oracle output equals the hand-derived expected values
3996|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-04: oracle output equals the hand-derived expected values
3997|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-05: oracle output equals the hand-derived expected values
3998|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-06: oracle output equals the hand-derived expected values
3999|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-07: oracle output equals the hand-derived expected values
4000|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-08: oracle output equals the hand-derived expected values
4001| Error: spawnSync python3 EPERM
4002|  ❯ runOracle tests/unit/oracle-parity.test.ts:20:18
4003|      18| function runOracle(fixtureId: string): unknown {
4004|      19|   const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
4005|      20|   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
4006|        |                  ^
4007|      21|   return JSON.parse(stdout);
4008|      22| }
4009|  ❯ tests/unit/oracle-parity.test.ts:45:14
4010| 
4011| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/17]⎯
4012| 
4013|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > is deterministic: repeated oracle runs are byte-identical
4014| Error: spawnSync python3 EPERM
4015|  ❯ tests/unit/oracle-parity.test.ts:51:19
4016|      49|   it('is deterministic: repeated oracle runs are byte-identical', () =…
4017|      50|     const dir = join(process.cwd(), 'tests', 'fixtures', 'AA-05');
4018|      51|     const first = execFileSync('python3', [ORACLE, dir], { encoding: '…
4019|        |                   ^
4020|      52|     const second = execFileSync('python3', [ORACLE, dir], { encoding: …
4021|      53|     expect(second).toBe(first);
4022| 
4023| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/17]⎯
4024| 
4025|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > aggregates AA-07 sessions by timestamp order when intraday rows are shuffled
4026| Error: spawnSync python3 EPERM
4027|  ❯ runOracleOnIntraday tests/unit/oracle-parity.test.ts:65:22
4028|      63|       copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.…
4029|      64|       writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
4030|      65|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4031|        |                      ^
4032|      66|       return JSON.parse(stdout) as { sessions: unknown };
4033|      67|     } finally {
4034|  ❯ tests/unit/oracle-parity.test.ts:88:12
4035| 
4036| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/17]⎯
4037| 
4038|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > orders bars by actual instant across differing UTC offsets
4039| Error: spawnSync python3 EPERM
4040|  ❯ runOracleOnIntraday tests/unit/oracle-parity.test.ts:65:22
4041|      63|       copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.…
4042|      64|       writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
4043|      65|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4044|        |                      ^
4045|      66|       return JSON.parse(stdout) as { sessions: unknown };
4046|      67|     } finally {
4047|  ❯ tests/unit/oracle-parity.test.ts:104:12
4048| 
4049| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/17]⎯
4050| 
4051|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > keeps file order for bars sharing the same instant
4052| Error: spawnSync python3 EPERM
4053|  ❯ runOracleOnIntraday tests/unit/oracle-parity.test.ts:65:22
4054|      63|       copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.…
4055|      64|       writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
4056|      65|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4057|        |                      ^
4058|      66|       return JSON.parse(stdout) as { sessions: unknown };
4059|      67|     } finally {
4060|  ❯ tests/unit/oracle-parity.test.ts:111:21
4061| 
4062| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/17]⎯
4063| 
4064|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > orders sub-millisecond bars by instant in TS and oracle alike (R-10)
4065| Error: spawnSync python3 EPERM
4066|  ❯ runOracleOnIntraday tests/unit/oracle-parity.test.ts:65:22
4067|      63|       copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.…
4068|      64|       writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
4069|      65|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4070|        |                      ^
4071|      66|       return JSON.parse(stdout) as { sessions: unknown };
4072|      67|     } finally {
4073|  ❯ tests/unit/oracle-parity.test.ts:130:20
4074| 
4075| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/17]⎯
4076| 
4077|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle
4078| Error: spawnSync python3 EPERM
4079|  ❯ runOracleOnCsvs tests/unit/oracle-parity.test.ts:157:22
4080|     155|     try {
4081|     156|       for (const [name, text] of Object.entries(files)) writeFileSync(…
4082|     157|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4083|        |                      ^
4084|     158|       return JSON.parse(stdout) as Record<string, any>;
4085|     159|     } finally {
4086|  ❯ tests/unit/oracle-parity.test.ts:183:20
4087| 
4088| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/17]⎯
4089| 
4090|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS
4091| Error: spawnSync python3 EPERM
4092|  ❯ runOracleOnCsvs tests/unit/oracle-parity.test.ts:157:22
4093|     155|     try {
4094|     156|       for (const [name, text] of Object.entries(files)) writeFileSync(…
4095|     157|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4096|        |                      ^
4097|     158|       return JSON.parse(stdout) as Record<string, any>;
4098|     159|     } finally {
4099|  ❯ tests/unit/oracle-parity.test.ts:204:20
4100| 
4101| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/17]⎯
4102| 
4103|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 missing-amount chain break and AdjClose-independent theory chain agree
4104| Error: spawnSync python3 EPERM
4105|  ❯ runOracleOnCsvs tests/unit/oracle-parity.test.ts:157:22
4106|     155|     try {
4107|     156|       for (const [name, text] of Object.entries(files)) writeFileSync(…
4108|     157|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4109|        |                      ^
4110|     158|       return JSON.parse(stdout) as Record<string, any>;
4111|     159|     } finally {
4112|  ❯ tests/unit/oracle-parity.test.ts:238:20
4113| 
4114| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/17]⎯
4115| 
4116|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 same-day multi-split: oracle accumulates both factors without crashing
4117| Error: spawnSync python3 EPERM
4118|  ❯ runOracleOnCsvs tests/unit/oracle-parity.test.ts:157:22
4119|     155|     try {
4120|     156|       for (const [name, text] of Object.entries(files)) writeFileSync(…
4121|     157|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4122|        |                      ^
4123|     158|       return JSON.parse(stdout) as Record<string, any>;
4124|     159|     } finally {
4125|  ❯ tests/unit/oracle-parity.test.ts:291:20
4126| 
4127| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/17]⎯
4128| 
4129|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > never confirms a split without an action record (AA-03 guard)
4130| Error: spawnSync python3 EPERM
4131|  ❯ runOracle tests/unit/oracle-parity.test.ts:20:18
4132|      18| function runOracle(fixtureId: string): unknown {
4133|      19|   const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
4134|      20|   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
4135|        |                  ^
4136|      21|   return JSON.parse(stdout);
4137|      22| }
4138|  ❯ tests/unit/oracle-parity.test.ts:306:20
4139| 
4140| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/17]⎯
4141| 
4142|  FAIL  tests/unit/split-audit.test.ts > split event checks against fixtures and oracle (T005) > matches oracle cumulative factors across multiple events
4143| Error: spawnSync python3 EPERM
4144|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
4145|      51|
4146|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
4147|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
4148|        |                  ^
4149|      54|   return JSON.parse(stdout) as Record<string, unknown>;
4150|      55| }
4151|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
4152|  ❯ tests/unit/split-audit.test.ts:229:20
4153| 
4154| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/17]⎯
4155| 
4156|  FAIL  tests/unit/split-audit.test.ts > split event checks against fixtures and oracle (T005) > accumulates split factors per symbol in line with the oracle (R-18)
4157| Error: spawnSync python3 EPERM
4158|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
4159|      51|
4160|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
4161|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
4162|        |                  ^
4163|      54|   return JSON.parse(stdout) as Record<string, unknown>;
4164|      55| }
4165|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
4166|  ❯ tests/unit/split-audit.test.ts:298:20
4167| 
4168| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/17]⎯
4169| 
4170|  FAIL  tests/unit/split-audit.test.ts > split event checks against fixtures and oracle (T005) > matches the oracle on a reverse split
4171| Error: spawnSync python3 EPERM
4172|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
4173|      51|
4174|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
4175|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
4176|        |                  ^
4177|      54|   return JSON.parse(stdout) as Record<string, unknown>;
4178|      55| }
4179|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
4180|  ❯ tests/unit/split-audit.test.ts:330:20
4181| 
4182| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/17]⎯
4183| 
4184|  FAIL  tests/unit/split-hypothesis.test.ts > split-like hypotheses (T006) > chooses the jump candidate from the window median, in line with the oracle (R-18)
4185| Error: spawnSync python3 EPERM
4186|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
4187|      51|
4188|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
4189|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
4190|        |                  ^
4191|      54|   return JSON.parse(stdout) as Record<string, unknown>;
4192|      55| }
4193|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
4194|  ❯ tests/unit/split-hypothesis.test.ts:90:20
4195| 
4196| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/17]⎯
4197| 
4198|  FAIL  tests/unit/validate.test.ts > validateIntradayRows > rejects more than 250,000 intraday rows
4199| TestTimeoutError: Test timed out in 5000ms.
4200| If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
4201|  ❯ tests/unit/validate.test.ts:189:3
4202|     187|   });
4203|     188|
4204|     189|   it('rejects more than 250,000 intraday rows', () => {
4205|        |   ^
4206|     190|     const rows = Array.from({ length: 250_001 }, (_, i) => bar({ sourc…
4207|     191|     const result = validateIntradayRows(rows);
4208| 
4209| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[17/17]⎯
4210| 
4211| 
4212|  Test Files  5 failed | 47 passed (52)
4213|       Tests  24 failed | 541 passed (565)
4214|    Start at  08:50:27
4215|    Duration  61.19s (tests 74%, import 13%, transform 12%, worker 2%)
4216| 
4217|     Isolate  52 workers spawned · ~1.15s startup each (spawn + environment, per file)
4218|              at least ~18.85s faster with isolate: false — reuses workers across files instead of one per file
4219| 
4220| 
4221|  succeeded in 68147ms:
4222| 
4223| > actionaudit@0.1.0 typecheck
4224| > tsc --noEmit
4225| 
4226| 
4227| codex
4228| The coordinator repro is at the expected 9 passed and 6 failed. E-01a, E-01b, E-02, and all six controls passed. The fixture gate passed on retry after the sandbox blocked Node’s Python subprocess, and I’ll retry the full unit suite the same way.
4229| exec
4230| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true VITEST_MAX_WORKERS=2
4231| npm test' in /home/hatch/workspace/p048-establishment-fix10
4232| exec
4233| /bin/bash -lc "rg -n 'process.cwd\\(|readFileSync|node:|\\.\\./' tests/e2e tests/privacy vite.config.ts && ls -ld node_modules && git diff --check" in /home/hatch/workspace/p048-establishment-fix10
4234|  succeeded in 270ms:
4235| tests/privacy/storage.spec.ts:1:import { execFileSync } from 'node:child_process';
4236| tests/privacy/storage.spec.ts:12:} from '../e2e/helpers';
4237| tests/privacy/storage.spec.ts:58:    cwd: process.cwd(),
4238| tests/e2e/helpers.ts:1:import { createHash } from 'node:crypto';
4239| tests/e2e/helpers.ts:2:import { readFileSync } from 'node:fs';
4240| tests/e2e/helpers.ts:3:import { join } from 'node:path';
4241| tests/e2e/helpers.ts:6:export const FIXTURES = join(process.cwd(), 'tests', 'fixtures');
4242| tests/e2e/helpers.ts:7:export const SCREENSHOTS = join(process.cwd(), 'evidence', 'screenshots');
4243| tests/e2e/helpers.ts:18:  const fixture = JSON.parse(readFileSync(join(FIXTURES, id, 'fixture.json'), 'utf8')) as {
4244| tests/e2e/helpers.ts:25:  return createHash('sha256').update(readFileSync(path)).digest('hex');
4245| tests/privacy/network.spec.ts:1:import { writeFileSync } from 'node:fs';
4246| tests/privacy/network.spec.ts:2:import { join } from 'node:path';
4247| tests/privacy/network.spec.ts:13:} from '../e2e/helpers';
4248| tests/privacy/network.spec.ts:62:  writeFileSync(join(process.cwd(), 'evidence', 'test_logs', 'T012-network.txt'), `${logLines.join('\n')}\n`);
4249| tests/privacy/network.spec.ts:82:  const exportPath = join(process.cwd(), 'evidence', 'test_logs', 'T013-export-file-check.html');
4250| tests/e2e/audit-flow.spec.ts:1:import { readFileSync } from 'node:fs';
4251| tests/e2e/audit-flow.spec.ts:2:import { join } from 'node:path';
4252| tests/e2e/audit-flow.spec.ts:134:    const report = JSON.parse(readFileSync(jsonPath!, 'utf8')) as {
4253| tests/e2e/audit-flow.spec.ts:147:    const html = readFileSync((await htmlDownload.path())!, 'utf8');
4254| tests/e2e/audit-flow.spec.ts:155:    const csv = readFileSync((await csvDownload.path())!, 'utf8');
4255| tests/e2e/audit-flow.spec.ts:274:      buffer: readFileSync(join(FIXTURES, 'AA-01', 'prices.csv')),
4256| tests/privacy/perf.spec.ts:1:import { execFileSync } from 'node:child_process';
4257| tests/privacy/perf.spec.ts:2:import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
4258| tests/privacy/perf.spec.ts:3:import { homedir } from 'node:os';
4259| tests/privacy/perf.spec.ts:4:import { join } from 'node:path';
4260| tests/privacy/perf.spec.ts:6:import { goToProfile, openApp, screenshot, watchConsoleErrors } from '../e2e/helpers';
4261| tests/privacy/perf.spec.ts:26:const PERF_LOG = join(process.cwd(), 'evidence', 'test_logs', 'T012-perf.txt');
4262| tests/privacy/perf.spec.ts:29:  execFileSync('node', ['scripts/gen-perf-data.mjs'], { cwd: process.cwd(), encoding: 'utf8' });
4263| tests/privacy/perf.spec.ts:35:    return readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
4264| drwxrwx--- 1 root root 1210 Dec 13 08:32 node_modules
4265| 
4266| exec
4267| /bin/bash -lc "sed -n '1,95p' tests/privacy/storage.spec.ts && sed -n '1,155p' tests/privacy/perf.spec.ts && sed -n '1,105p' scripts/gen-perf-data.mjs && cat vite.config.ts" in /home/hatch/workspace/p048-establishment-fix10
4268|  succeeded in 17ms:
4269| import { execFileSync } from 'node:child_process';
4270| import { expect, test } from '@playwright/test';
4271| import {
4272|   fixtureProfile,
4273|   goToProfile,
4274|   openApp,
4275|   runAudit,
4276|   screenshot,
4277|   setProfile,
4278|   uploadFixture,
4279|   watchConsoleErrors,
4280| } from '../e2e/helpers';
4281| 
4282| // Plan §6.4: no localStorage / sessionStorage / IndexedDB persistence and
4283| // no telemetry. Checked twice: at runtime after a full audit, and
4284| // statically over src/ + the built bundle (scripts/verify-privacy.mjs).
4285| test('privacy: audit leaves browser storage empty', async ({ page }) => {
4286|   const consoleErrors = watchConsoleErrors(page);
4287|   await openApp(page);
4288|   await uploadFixture(page, 'AA-01', ['prices', 'actions']);
4289|   await goToProfile(page);
4290|   await setProfile(page, fixtureProfile('AA-01'));
4291|   await runAudit(page);
4292|   await screenshot(page, 'T012-privacy-storage.png');
4293| 
4294|   const storage = await page.evaluate(async () => {
4295|     const databases = typeof indexedDB.databases === 'function' ? await indexedDB.databases() : [];
4296|     return {
4297|       localStorageLength: localStorage.length,
4298|       sessionStorageLength: sessionStorage.length,
4299|       databaseNames: databases.map((db) => db.name ?? ''),
4300|       // R-26: cookies and the Cache API are persistence surfaces too.
4301|       cookie: document.cookie,
4302|       cacheNames: typeof caches !== 'undefined' ? await caches.keys() : [],
4303|     };
4304|   });
4305|   expect(storage.localStorageLength).toBe(0);
4306|   expect(storage.sessionStorageLength).toBe(0);
4307|   expect(storage.databaseNames.filter((name) => /actionaudit/i.test(name))).toEqual([]);
4308|   expect(storage.databaseNames).toEqual([]);
4309|   expect(storage.cookie).toBe('');
4310|   expect(storage.cacheNames).toEqual([]);
4311|   expect(await page.context().cookies()).toEqual([]);
4312| 
4313|   // The audit Worker shares the origin's storage; check its Cache API
4314|   // surface as well (cookies are not exposed to workers).
4315|   for (const worker of page.workers()) {
4316|     const workerCaches = await worker.evaluate(async () => (
4317|       typeof caches !== 'undefined' ? await caches.keys() : []
4318|     ));
4319|     expect(workerCaches).toEqual([]);
4320|   }
4321|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
4322| });
4323| 
4324| test('privacy: no storage/telemetry literals in src or dist', () => {
4325|   const stdout = execFileSync('node', ['scripts/verify-privacy.mjs'], {
4326|     cwd: process.cwd(),
4327|     encoding: 'utf8',
4328|   });
4329|   expect(stdout).toContain('verify-privacy OK');
4330| });
4331| import { execFileSync } from 'node:child_process';
4332| import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
4333| import { homedir } from 'node:os';
4334| import { join } from 'node:path';
4335| import { expect, test, type Page } from '@playwright/test';
4336| import { goToProfile, openApp, screenshot, watchConsoleErrors } from '../e2e/helpers';
4337| 
4338| // Book §11 performance gate, measured end to end through the UI (click Run
4339| // -> results rendered; parsing and auditing run in the Web Worker):
4340| //   50,000 daily rows   <= 5s
4341| //   250,000 intraday    <= 8s
4342| // Data is generated by scripts/gen-perf-data.mjs into
4343| // ~/workspace/tmp-cache/perf/ (outside the repo).
4344| //
4345| // Measurement method: this VM is shared with other agents (4 vCPUs,
4346| // load average regularly above 6), and foreign load only ever adds
4347| // latency — single-shot runs of the intraday case measured 8074 ms and
4348| // 8630 ms under load spikes vs 5183 ms in a quieter window, while the
4349| // Worker compute itself (click -> last PROGRESS) measured ~4.3-4.6 s.
4350| // Each case therefore runs three timed attempts and asserts the minimum
4351| // (the standard capability estimator on a noisy machine) against the
4352| // Book's limit unchanged. Every attempt's milliseconds and the load
4353| // average are recorded in evidence/test_logs/T012-perf.txt and reported
4354| // in T012.md — nothing is hidden by the estimator.
4355| const PERF_DIR = join(homedir(), 'workspace', 'tmp-cache', 'perf');
4356| const PERF_LOG = join(process.cwd(), 'evidence', 'test_logs', 'T012-perf.txt');
4357| 
4358| test.beforeAll(() => {
4359|   execFileSync('node', ['scripts/gen-perf-data.mjs'], { cwd: process.cwd(), encoding: 'utf8' });
4360|   writeFileSync(PERF_LOG, 'T012 performance measurements (click Run -> results rendered, min of 3 attempts)\n');
4361| });
4362| 
4363| function loadAverage(): string {
4364|   try {
4365|     return readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
4366|   } catch {
4367|     return 'unknown';
4368|   }
4369| }
4370| 
4371| interface PerfExpectation {
4372|   /** Exact manifest rowCount per role (R-25: proves the full input ran). */
4373|   rowCounts: Record<string, string>;
4374|   /** The 2:1 split planted in the 2,500-day data must surface. */
4375|   expectSplitFinding?: boolean;
4376| }
4377| 
4378| async function timedAttempt(page: Page, files: Record<string, string>, expectation: PerfExpectation): Promise<number> {
4379|   await openApp(page);
4380|   for (const [role, path] of Object.entries(files)) {
4381|     await page.getByTestId(`file-${role}`).setInputFiles(path);
4382|     // Wait until the slot has actually read and mapped the file: the
4383|     // Continue button can enable on the prices slot alone while a large
4384|     // intraday file is still being read, which would silently time a
4385|     // prices-only audit (observed: a bogus 320 ms "250k" attempt).
4386|     await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
4387|     await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
4388|   }
4389|   await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
4390|   await goToProfile(page);
4391|   const started = Date.now();
4392|   await page.getByTestId('run-audit').click();
4393|   await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
4394|   const elapsed = Date.now() - started;
4395|   await expect(page.getByTestId('error-box')).toHaveCount(0);
4396|   // Prove the timed run really audited the intended input volume: the
4397|   // manifest rowCounts must match the generated files exactly.
4398|   for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
4399|     await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
4400|   }
4401|   if (expectation.expectSplitFinding) {
4402|     await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
4403|   }
4404|   return elapsed;
4405| }
4406| 
4407| async function perfGate(
4408|   page: Page,
4409|   files: Record<string, string>,
4410|   limitMs: number,
4411|   label: string,
4412|   expectation: PerfExpectation,
4413| ): Promise<void> {
4414|   const attempts: number[] = [];
4415|   for (let i = 0; i < 3; i += 1) {
4416|     const elapsed = await timedAttempt(page, files, expectation);
4417|     attempts.push(elapsed);
4418|     appendFileSync(PERF_LOG, `${label} attempt ${i + 1}: ${elapsed} ms (loadavg ${loadAverage()})\n`);
4419|   }
4420|   const best = Math.min(...attempts);
4421|   appendFileSync(
4422|     PERF_LOG,
4423|     `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
4424|   );
4425|   expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
4426|     .toBeLessThanOrEqual(limitMs);
4427| }
4428| 
4429| test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
4430|   test.setTimeout(300_000);
4431|   const consoleErrors = watchConsoleErrors(page);
4432|   await perfGate(
4433|     page,
4434|     { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
4435|     5_000,
4436|     '50000 daily rows',
4437|     { rowCounts: { prices: '50000' } },
4438|   );
4439|   await screenshot(page, 'T012-perf-50000-daily.png');
4440|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
4441| });
4442| 
4443| test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
4444|   test.setTimeout(300_000);
4445|   const consoleErrors = watchConsoleErrors(page);
4446|   await perfGate(
4447|     page,
4448|     {
4449|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
4450|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
4451|     },
4452|     8_000,
4453|     '250000 intraday rows',
4454|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
4455|   );
4456|   await screenshot(page, 'T012-perf-250000-intraday.png');
4457|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
4458| });
4459| // T012 performance-gate data generator (Book §11: 50,000 daily rows ≤5s,
4460| // 250,000 intraday rows ≤8s, measured in the Worker through the UI).
4461| //
4462| // Writes synthetic CSVs to ~/workspace/tmp-cache/perf/ (never into the
4463| // repo):
4464| //   perf-prices-50000.csv   50,000 daily rows, one symbol, flat prices
4465| //   perf-prices-2500.csv    2,500 daily rows matching the intraday file
4466| //   perf-intraday-250000.csv 250,000 regular-session bars (100 per day)
4467| //
4468| // Flat, internally consistent data keeps the audit on its main path
4469| // (parse -> validate -> split/distribution/session scans -> report)
4470| // without findings-list rendering dominating the measurement.
4471| import { mkdirSync, writeFileSync } from 'node:fs';
4472| import { homedir } from 'node:os';
4473| import { join } from 'node:path';
4474| 
4475| const OUT_DIR = join(homedir(), 'workspace', 'tmp-cache', 'perf');
4476| mkdirSync(OUT_DIR, { recursive: true });
4477| 
4478| function isoDate(start, offsetDays) {
4479|   const date = new Date(start.getTime() + offsetDays * 86_400_000);
4480|   return date.toISOString().slice(0, 10);
4481| }
4482| 
4483| const START = new Date(Date.UTC(2000, 0, 3));
4484| 
4485| // 50,000 daily rows.
4486| {
4487|   const lines = ['symbol,date,open,high,low,close,adj_close,volume,currency'];
4488|   for (let i = 0; i < 50_000; i += 1) {
4489|     lines.push(`PERF,${isoDate(START, i)},100,101,99,100,100,1000000,USD`);
4490|   }
4491|   writeFileSync(join(OUT_DIR, 'perf-prices-50000.csv'), `${lines.join('\n')}\n`);
4492|   console.log('wrote perf-prices-50000.csv (50000 rows)');
4493| }
4494| 
4495| // 2,500 daily rows + 250,000 intraday bars aggregating exactly to them.
4496| // R-25: a 2:1 split is planted at day 1250 (close 100 -> 50, volume
4497| // doubles) so the perf run must also produce a SPLIT finding; intraday
4498| // bars switch to post-split values the same day, keeping every session
4499| // aggregation consistent with its daily bar.
4500| {
4501|   const priceLines = ['symbol,date,open,high,low,close,adj_close,volume,currency'];
4502|   const intradayLines = ['symbol,session_date,timestamp,session,open,high,low,close,volume'];
4503|   for (let day = 0; day < 2_500; day += 1) {
4504|     const date = isoDate(START, day);
4505|     const postSplit = day >= 1_250;
4506|     // Daily bar: open = close, high +1%, low -1%, volume 100 bars/day.
4507|     const close = postSplit ? 50 : 100;
4508|     const high = postSplit ? 50.5 : 101;
4509|     const low = postSplit ? 49.5 : 99;
4510|     const barVolume = postSplit ? 20000 : 10000;
4511|     priceLines.push(`PERF,${date},${close},${high},${low},${close},${close},${barVolume * 100},USD`);
4512|     for (let bar = 0; bar < 100; bar += 1) {
4513|       const minutes = 9 * 60 + 30 + bar * 3; // 09:30 + 3-minute bars
4514|       const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
4515|       const mm = String(minutes % 60).padStart(2, '0');
4516|       const barHigh = bar === 50 ? high : close * 1.005;
4517|       const barLow = bar === 60 ? low : close * 0.995;
4518|       intradayLines.push(
4519|         `PERF,${date},${date}T${hh}:${mm}:00-04:00,regular,${close},${barHigh},${barLow},${close},${barVolume}`,
4520|       );
4521|     }
4522|   }
4523|   writeFileSync(join(OUT_DIR, 'perf-prices-2500.csv'), `${priceLines.join('\n')}\n`);
4524|   writeFileSync(join(OUT_DIR, 'perf-intraday-250000.csv'), `${intradayLines.join('\n')}\n`);
4525|   console.log('wrote perf-prices-2500.csv (2500 rows) and perf-intraday-250000.csv (250000 rows)');
4526| }
4527| import react from '@vitejs/plugin-react';
4528| import { defineConfig } from 'vite';
4529| 
4530| export default defineConfig({
4531|   plugins: [react()],
4532|   preview: { host: '127.0.0.1' },
4533|   worker: { format: 'es' },
4534|   // R-26: the modulepreload polyfill injects a fetch() call into the
4535|   // bundle; modern browsers support modulepreload natively, and the
4536|   // privacy gate forbids network literals in shipped code.
4537|   build: { modulePreload: { polyfill: false } },
4538| });
4539| 
4540| exec
4541| /bin/bash -lc 'run_dir=$(mktemp -d "$PWD/.fix10-e2e.XXXXXX") &&
4542| cp -R package.json playwright.config.ts vite.config.ts tsconfig.json index.html dist src scripts tests "$run_dir" &&
4543| ln -s "$PWD/node_modules" "$run_dir/node_modules" &&
4544| mkdir -p "$run_dir/evidence/screenshots" "$run_dir/evidence/test_logs" "$run_dir/perf-home" &&
4545| cat > "$run_dir/local-home.cjs" <<'"'EOF'
4546| const os = require('node:os');
4547| const { syncBuiltinESMExports } = require('node:module');
4548| os.homedir = () => process.env.ACTIONAUDIT_E2E_HOME;
4549| syncBuiltinESMExports();
4550| EOF
4551| printf '%s\\n' \""'$run_dir"' in /home/hatch/workspace/p048-establishment-fix10
4552|  succeeded in 198ms:
4553| /home/hatch/workspace/p048-establishment-fix10/.fix10-e2e.agM7uq
4554| 
4555| exec
4556| /bin/bash -lc 'git diff -- src/core/split-audit.ts src/core/evidence.ts src/core/distribution-audit.ts && ls -ld "$HOME/workspace/tmp-cache/playwright"/* && node --version && cat /proc/loadavg' in /home/hatch/workspace/p048-establishment-fix10
4557|  succeeded in 405ms:
4558| diff --git a/src/core/distribution-audit.ts b/src/core/distribution-audit.ts
4559| index c0eb3bd..5867683 100644
4560| --- a/src/core/distribution-audit.ts
4561| +++ b/src/core/distribution-audit.ts
4562| @@ -458,10 +458,6 @@ function buildCheck(
4563|    const intervalExDates = cluster.groups.map((entry) => entry.exDate);
4564|    const joint = cluster.groups.length > 1;
4565|  
4566| -  const hasUnknownDistribution = actions.some(
4567| -    (action) => action.actionType === 'unknown_cash_distribution',
4568| -  );
4569| -
4570|    // R-06 semantic merge: cash_dividend records transcribe the source
4571|    // Dividends field. Under INCLUDES_CAPITAL_GAINS that field already
4572|    // contains the capital gains, so the ordinary amount is derived by
4573| @@ -548,6 +544,7 @@ function buildCheck(
4574|      return {
4575|        exDate: entry.exDate,
4576|        cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
4577| +      unknownRows: [...unknownCoverage.amountRows, ...unknownCoverage.missingAmountRows],
4578|        cashComplete: complete(cashCoverage),
4579|        capGainComplete: complete(capGainCoverage),
4580|        cashCapGainComplete,
4581| @@ -572,6 +569,7 @@ function buildCheck(
4582|        .map((event) => event.exDate)
4583|      : [];
4584|    const currentEvent = clusterEvents.find((event) => event.exDate === exDate)!;
4585| +  const hasUnknownDistribution = currentEvent.unknownRows.length > 0;
4586|    const {
4587|      cashCoverage, capGainCoverage, rocCoverage, unknownCoverage,
4588|      ordinaryBasis, ordinaryComputable, missingOrdinaryRows,
4589| @@ -599,9 +597,7 @@ function buildCheck(
4590|          : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
4591|    const ordinaryAmount = currentEvent.ordinary;
4592|    const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
4593| -  const clusterHasUnknown = clusterActions.some(
4594| -    (action) => action.actionType === 'unknown_cash_distribution',
4595| -  );
4596| +  const clusterHasUnknown = clusterEvents.some((event) => event.unknownRows.length > 0);
4597|    const clusterReturnOfCapital = sumDecimals(clusterEvents.map((event) => event.rocCoverage.amount));
4598|    const clusterCapitalGain = sumDecimals(clusterEvents.map((event) => event.capitalGain));
4599|    const missingAmount = clusterActions.some((action) => action.cashAmount === undefined)
4600| @@ -1188,6 +1184,13 @@ function buildCheck(
4601|    if (hasUnknownDistribution) {
4602|      missingEvidence.push('The type of the unknown cash distribution is undeclared.');
4603|    }
4604| +  for (const event of clusterEvents) {
4605| +    if (event.exDate === exDate || event.unknownRows.length === 0) continue;
4606| +    missingEvidence.push(
4607| +      `An unknown cash distribution on ex-date ${event.exDate} (${rowIdentities(event.unknownRows)}) `
4608| +      + 'shares this observation interval; its type is undeclared, so the joint conclusion for this finding cannot be completed.',
4609| +    );
4610| +  }
4611|    if (missingEvidence.length === 0) {
4612|      missingEvidence.push(distributionCompletenessText(commonCurrencyBasisAssumed));
4613|    }
4614| diff --git a/src/core/evidence.ts b/src/core/evidence.ts
4615| index bcd26c3..64a2b3e 100644
4616| --- a/src/core/evidence.ts
4617| +++ b/src/core/evidence.ts
4618| @@ -1,7 +1,7 @@
4619|  import { decimalToString } from './decimal';
4620|  import { distributionCompletenessText, type DistributionCheck } from './distribution-audit';
4621|  import type { SessionCheck } from './session-audit';
4622| -import { splitWindowCompletenessText, type SplitEventCheck, type SplitHypothesis } from './split-audit';
4623| +import { droppedPriceGapText, splitWindowCompletenessText, type SplitEventCheck, type SplitHypothesis } from './split-audit';
4624|  import type {
4625|    AuditFinding,
4626|    AuditInput,
4627| @@ -89,13 +89,17 @@ const UNPROVEN_SPLIT_CURRENCY_TEXT =
4628|    'the window price currency basis is unproven, so the window price ratios cannot be judged.';
4629|  
4630|  function splitRecordHypothesisText(hypothesis: SplitHypothesis): string {
4631| -  const { candidate } = hypothesis;
4632| -  const observed = hypothesis.firstObservedDate !== hypothesis.eventDate
4633| -    ? `, first observed on trading day ${hypothesis.firstObservedDate}`
4634| -    : '';
4635| +  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
4636| +  let observed = '';
4637| +  if (firstObservedDate !== eventDate) {
4638| +    observed = gapDroppedPrices?.length
4639| +      ? `, first observed in the surviving price rows on trading day ${firstObservedDate}; `
4640| +        + droppedPriceGapText(gapDroppedPrices)
4641| +      : `, first observed on trading day ${firstObservedDate}`;
4642| +  }
4643|    return (
4644|      `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
4645| -    + `${hypothesis.eventDate}${observed}; `
4646| +    + `${eventDate}${observed}; `
4647|      + (hypothesis.priceCurrencyBasisProven
4648|        ? `the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
4649|          + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
4650| diff --git a/src/core/split-audit.ts b/src/core/split-audit.ts
4651| index e339a6d..309aa55 100644
4652| --- a/src/core/split-audit.ts
4653| +++ b/src/core/split-audit.ts
4654| @@ -321,6 +321,49 @@ function affectingDroppedRows(
4655|    return affecting;
4656|  }
4657|  
4658| +type GapDroppedPrice =
4659| +  | { date: string; identity: string; certain: true }
4660| +  | { identity: string; certain: false };
4661| +
4662| +function gapDroppedPriceRows(
4663| +  dropped: readonly AffectingDroppedRow[], exDate: string, firstSurvivingDate: string,
4664| +) {
4665| +  const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
4666| +  const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
4667| +  for (const { entry, certain } of dropped) {
4668| +    if (entry.role !== 'prices') continue;
4669| +    const date = entry.date;
4670| +    const identity = droppedRowIdentity(entry);
4671| +    if (!entry.reliableDate) {
4672| +      possible.push({ entry, identity, certain: false });
4673| +    } else if (date !== undefined && exDate <= date && date < firstSurvivingDate) {
4674| +      if (certain) definite.push({ entry, date, identity, certain: true });
4675| +      else possible.push({ entry, identity, certain: false });
4676| +    }
4677| +  }
4678| +  return { definite, possible };
4679| +}
4680| +
4681| +export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
4682| +  const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
4683| +  const possible = rows.filter((row) => !row.certain);
4684| +  const clauses: string[] = [];
4685| +  if (definite.length > 0) {
4686| +    clauses.push(
4687| +      `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
4688| +      + `(${definite.map(({ identity }) => identity).join(', ')}) `
4689| +      + `${definite.length === 1 ? 'falls' : 'fall'} between the ex-date and that row`,
4690| +    );
4691| +  }
4692| +  if (possible.length > 0) {
4693| +    clauses.push(
4694| +      `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
4695| +      + 'may fall between the ex-date and that row',
4696| +    );
4697| +  }
4698| +  return clauses.join(', and ');
4699| +}
4700| +
4701|  function droppedEvidenceText(dropped: readonly AffectingDroppedRow[]): string {
4702|    return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
4703|  }
4704| @@ -469,15 +512,29 @@ function checkSplitWindow(
4705|    if (price.basis === 'UNADJUSTED') expectedPostClose = preMedianClose?.div(factor.ratio);
4706|    if (price.basis === 'SPLIT_ADJUSTED') expectedPostClose = preMedianClose;
4707|  
4708| +  const actionRecordRefs = [actionRef];
4709| +  const firstPost = post[0];
4710| +  let firstPostEvidence = '';
4711| +  if (firstPost !== undefined) {
4712| +    const { definite, possible } = gapDroppedPriceRows(dropped, exDate, firstPost.date);
4713| +    const gapRows = [...definite, ...possible];
4714| +    if (gapRows.length === 0) {
4715| +      firstPostEvidence = ` The first trading day on or after the ex-date in the price data is ${firstPost.date}.`;
4716| +    } else {
4717| +      const gapText = droppedPriceGapText(gapRows);
4718| +      firstPostEvidence = ` The first surviving usable price row on or after the ex-date is ${firstPost.date}. `
4719| +        + gapText.charAt(0).toUpperCase() + gapText.slice(1)
4720| +        + ', so the first trading day in the supplied price data cannot be proven from the surviving rows.';
4721| +      actionRecordRefs.push(...gapRows.map(({ entry }) => ({ file: entry.file, row: entry.row })));
4722| +    }
4723| +  }
4724|    const supportingEvidence: EvidenceItem[] = [{
4725|      formulaId: 'SPLIT.ACTION_RECORD',
4726|      observed: `${splitNum}:${splitDen}`,
4727| -    rowRefs: [actionRef],
4728| +    rowRefs: actionRecordRefs,
4729|      explanation:
4730|        `The corporate action record declares a ${action.actionType} ex-date ${exDate}.`
4731| -      + (post[0] !== undefined
4732| -        ? ` The first trading day on or after the ex-date in the price data is ${post[0].date}.`
4733| -        : ''),
4734| +      + firstPostEvidence,
4735|    }];
4736|    const counterEvidence: EvidenceItem[] = [];
4737|    const windowRefs = [...preRowRefs, ...postRowRefs];
4738| @@ -653,8 +710,9 @@ export interface SplitHypothesis {
4739|    eventDate: string;
4740|    /** Declared ex-date from the action record, when one exists. */
4741|    declaredExDate?: string;
4742| -  /** First trading day on/after the ex-date where the jump is observed. */
4743| +  /** Date of the surviving price row where the jump is first observed. */
4744|    firstObservedDate: string;
4745| +  gapDroppedPrices?: readonly GapDroppedPrice[];
4746|    fromDate: string;
4747|    /** Recorded factor when an action record exists, else the window candidate. */
4748|    candidate: SplitFactor;
4749| @@ -808,17 +866,18 @@ function buildRecordedHypothesis(
4750|    const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
4751|    const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
4752|  
4753| -  const check = checkSplitWindow(
4754| -    { pre, post }, record, config,
4755| -    affectingDroppedRows(
4756| -      current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
4757| -    ),
4758| +  const dropped = affectingDroppedRows(
4759| +    current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
4760|    );
4761| +  const check = checkSplitWindow({ pre, post }, record, config, dropped);
4762| +  const { definite, possible } = gapDroppedPriceRows(dropped, record.exDate, current.date);
4763| +  const gapDroppedPrices = [...definite, ...possible].map(({ entry, ...observation }) => observation);
4764|    return {
4765|      symbol: current.symbol,
4766|      eventDate: record.exDate,
4767|      declaredExDate: record.exDate,
4768|      firstObservedDate: current.date,
4769| +    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
4770|      fromDate: previous.date,
4771|      candidate: check.factor,
4772|      windowCandidate,
4773| drwxrwx--- 1 root root  70 Dec 13 01:50 /home/hatch/workspace/tmp-cache/playwright/chromium-1259
4774| drwxrwx--- 1 root root 100 Dec 13 01:52 /home/hatch/workspace/tmp-cache/playwright/chromium_headless_shell-1259
4775| drwxrwx--- 1 root root  98 Dec 13 01:50 /home/hatch/workspace/tmp-cache/playwright/ffmpeg-1013
````

