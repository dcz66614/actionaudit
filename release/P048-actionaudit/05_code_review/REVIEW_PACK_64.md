## evidence/review/fix10_2_codex_output.txt (part 3/3)
SHA-256: d1a3e5596d2b47e01a9a43e0cd5a2efefc62b8800114216a36f70f009b75c17c
Bytes: 304486
Lines: 5646
Part: 3/3, lines 3663-5646

````text
3663| @@ -590,10 +601,13 @@
3664|    const returnOfCapitalAmount = rocCoverage.amount;
3665|    const unknownAmount = unknownCoverage.amount;
3666|    const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
3667| +  const ordinaryAmountRows = includesCapitalGains
3668| +    ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
3669| +    : cashCoverage.amountRows;
3670|    const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
3671|    const ordinaryUncomputableReason = ordinaryComputable ? undefined
3672|      : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
3673| -      : ordinaryCurrencyConflict ? 'not computable (conflicting currencies)'
3674| +      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
3675|          : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
3676|    const ordinaryAmount = currentEvent.ordinary;
3677|    const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
3678| @@ -675,6 +689,8 @@
3679|      }
3680|    }
3681|    const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
3682| +  const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
3683| +    !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
3684|    const commonCurrencyBasisAssumed = universeUndeclared && (
3685|      interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
3686|      || provenNegativeDates.length > 0
3687| @@ -683,6 +699,7 @@
3688|      )
3689|      || (includesCapitalGains && ordinaryComputable
3690|        && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
3691| +    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
3692|    );
3693|    const outcome = distributionConclusion(
3694|      computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
3695| @@ -883,7 +900,7 @@
3696|    }
3697|    if (joint && prevClose !== undefined && !prevClose.isZero()) {
3698|      const perEvent = clusterEvents.map((event) => {
3699| -      if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
3700| +      if (!presentsJointEventAmount(event)) {
3701|          return `${event.exDate}: D=unknown, multiplier=unknown`;
3702|        }
3703|        const total = kindAmount('TOTAL', event);
3704| @@ -904,8 +921,9 @@
3705|          ? 'Other distribution amounts are unknown.'
3706|          : 'Dropped distribution records leave the interval incomplete.');
3707|      }
3708| -    if (currencyConflict) {
3709| +    if (conflictingRows !== undefined) {
3710|        jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
3711| +      jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
3712|      } else if (!priceComparisonProven) {
3713|        jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
3714|      }
3715| @@ -1122,9 +1140,9 @@
3716|        + 'the interval input is incomplete.',
3717|      );
3718|    }
3719| -  if (currencyConflict) {
3720| +  if (conflictingRows !== undefined) {
3721|      missingEvidence.push(
3722| -      `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
3723| +      `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
3724|      );
3725|    }
3726|    if (!priceComparisonProven) {
3727| diff --git a/src/core/evidence.ts b/src/core/evidence.ts
3728| index 64a2b3e14bd4d3dd0afffca1fe2745c904d58504..6d758286fc20e8b52d9c8f742f46300d169af8dc
3729| --- a/src/core/evidence.ts
3730| +++ b/src/core/evidence.ts
3731| @@ -122,7 +122,7 @@
3732|  }
3733|  
3734|  function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
3735| -  const { candidate } = hypothesis;
3736| +  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
3737|    const volume = hypothesis.volumeRatio !== undefined
3738|      ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
3739|      : '';
3740| @@ -147,11 +147,18 @@
3741|    // Fix-9 F-01: when a certain price row dropped inside the anchor
3742|    // gap dates the event earlier than the first surviving post-jump
3743|    // row, say so; the move is first observed on firstObservedDate.
3744| -  const observedNote = hypothesis.firstObservedDate !== hypothesis.eventDate
3745| -    ? ` The move is first observed on trading day ${hypothesis.firstObservedDate}; `
3746| +  let observedNote = '';
3747| +  if (firstObservedDate !== eventDate) {
3748| +    observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
3749|        + 'the audit dropped price data dated in between, '
3750| -      + 'so the first day of the move cannot be proven.'
3751| -    : '';
3752| +      + 'so the first day of the move cannot be proven.';
3753| +  } else if (gapDroppedPrices?.length) {
3754| +    const definite = gapDroppedPrices.filter((row) => row.certain);
3755| +    const gapText = droppedPriceGapText(
3756| +      definite.length > 0 ? definite : gapDroppedPrices, `between the previous surviving row and ${eventDate}`,
3757| +    );
3758| +    observedNote = ` ${gapText.charAt(0).toUpperCase()}${gapText.slice(1)}, so the first day of the move cannot be proven.`;
3759| +  }
3760|    if (!hypothesis.priceCurrencyBasisProven) {
3761|      return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
3762|        + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
3763| diff --git a/src/core/split-audit.ts b/src/core/split-audit.ts
3764| index 309aa55e5abdb3b2a4fae059f001473eb93618f8..0827156274f84a5add20ebfa166f3f0d8256981a
3765| --- a/src/core/split-audit.ts
3766| +++ b/src/core/split-audit.ts
3767| @@ -326,7 +326,7 @@
3768|    | { identity: string; certain: false };
3769|  
3770|  function gapDroppedPriceRows(
3771| -  dropped: readonly AffectingDroppedRow[], exDate: string, firstSurvivingDate: string,
3772| +  dropped: readonly AffectingDroppedRow[], start: string, end: string, includeStart = true,
3773|  ) {
3774|    const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
3775|    const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
3776| @@ -336,7 +336,7 @@
3777|      const identity = droppedRowIdentity(entry);
3778|      if (!entry.reliableDate) {
3779|        possible.push({ entry, identity, certain: false });
3780| -    } else if (date !== undefined && exDate <= date && date < firstSurvivingDate) {
3781| +    } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
3782|        if (certain) definite.push({ entry, date, identity, certain: true });
3783|        else possible.push({ entry, identity, certain: false });
3784|      }
3785| @@ -344,7 +344,9 @@
3786|    return { definite, possible };
3787|  }
3788|  
3789| -export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
3790| +export function droppedPriceGapText(
3791| +  rows: readonly GapDroppedPrice[], between = 'between the ex-date and that row',
3792| +): string {
3793|    const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
3794|    const possible = rows.filter((row) => !row.certain);
3795|    const clauses: string[] = [];
3796| @@ -352,13 +354,13 @@
3797|      clauses.push(
3798|        `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
3799|        + `(${definite.map(({ identity }) => identity).join(', ')}) `
3800| -      + `${definite.length === 1 ? 'falls' : 'fall'} between the ex-date and that row`,
3801| +      + `${definite.length === 1 ? 'falls' : 'fall'} ${between}`,
3802|      );
3803|    }
3804|    if (possible.length > 0) {
3805|      clauses.push(
3806|        `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
3807| -      + 'may fall between the ex-date and that row',
3808| +      + `may fall ${between}`,
3809|      );
3810|    }
3811|    return clauses.join(', and ');
3812| @@ -499,10 +501,11 @@
3813|    const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
3814|    const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
3815|    const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
3816| +  const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
3817|    const price = priceCurrencyBasisProven
3818| -    ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
3819| +    ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
3820|      : { basis: config.priceBasis };
3821| -  const commonCurrencyBasisAssumed = price.observedRatio !== undefined
3822| +  const commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined
3823|      && windowRows.every((row) => row.currency === undefined);
3824|    const volume = checkSide(
3825|      config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
3826| @@ -594,6 +597,7 @@
3827|      );
3828|    }
3829|    if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
3830| +  if (preMedianClose?.isZero()) missingEvidence.push('A zero pre-split median close prevents computing the price ratio.');
3831|    if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
3832|    if (volume.basis === 'UNKNOWN') {
3833|      missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
3834| @@ -943,6 +947,15 @@
3835|    const priceCurrencyBasisProven = currencyEvidence === undefined;
3836|    const commonCurrencyBasisAssumed = priceCurrencyBasisProven
3837|      && gateRows.every((row) => row.currency === undefined);
3838| +  const anchorGap = (start: string, end: string) => {
3839| +    const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
3840| +    return {
3841| +      definite: definite.sort((a, b) => compareText(a.date, b.date)),
3842| +      possible: possible.filter(({ entry }) => !entry.reliableDate),
3843| +    };
3844| +  };
3845| +  const firstGap = anchorGap(previous.date, current.date);
3846| +  const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
3847|    // Fix-9 F-01: a certain price row dropped inside the first anchor
3848|    // gap (between the last pre-jump row and the first post-jump row)
3849|    // for a currency conflict is a complete price observation rejected
3850| @@ -952,14 +965,7 @@
3851|    // keeps the first surviving post-jump row, and the hypothesis text
3852|    // discloses the difference. Rows dropped for unusable values carry
3853|    // no observation to date a leg to and do not shift the event date.
3854| -  const gapDroppedDates = dropped
3855| -    .filter(({ entry, certain }) =>
3856| -      certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT'
3857| -      && entry.reliableDate && entry.date !== undefined
3858| -      && entry.date > previous.date && entry.date < current.date)
3859| -    .map(({ entry }) => entry.date!)
3860| -    .sort();
3861| -  const eventDate = gapDroppedDates[0] ?? current.date;
3862| +  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
3863|  
3864|    // The scan locates potentially relevant windows by their raw close values.
3865|    // Candidate-based evidence requires a proven window currency basis.
3866| @@ -1012,13 +1018,25 @@
3867|    }] : [];
3868|    if (priceCurrencyBasisProven && cluster.length > 1) {
3869|      for (const anchor of cluster) {
3870| +      const previousRow = rows[anchor.index - 1]!;
3871| +      const anchorRow = rows[anchor.index]!;
3872| +      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
3873| +      const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
3874| +      const ratioInto = `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`;
3875| +      let explanation = `Single-day close ratio into ${anchorRow.date}; adjacent ${mergeNote}`;
3876| +      if (definite.length > 0) {
3877| +        explanation = `${ratioInto}, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
3878| +          + `(${definite.map(({ identity }) => identity).join(', ')}); adjacent ${mergeNote}`;
3879| +      } else if (possible.length > 0) {
3880| +        explanation = `${ratioInto}; dropped price data with unknown attribution `
3881| +          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap. `
3882| +          + `Adjacent ${mergeNote}`;
3883| +      }
3884|        supportingEvidence.push({
3885|          formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
3886|          observed: decimalToString(anchor.singleDayRatio),
3887| -        rowRefs: [rowRef(rows[anchor.index - 1]!), rowRef(rows[anchor.index]!)],
3888| -        explanation:
3889| -          `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
3890| -          + 'within one window are reported as one hypothesis (combined window ratio above).',
3891| +        rowRefs: [rowRef(previousRow), rowRef(anchorRow)],
3892| +        explanation,
3893|        });
3894|      }
3895|    }
3896| @@ -1245,6 +1263,7 @@
3897|      symbol: current.symbol,
3898|      eventDate,
3899|      firstObservedDate: current.date,
3900| +    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
3901|      fromDate: previous.date,
3902|      candidate: windowCandidate.factor,
3903|      windowCandidate,
3904| 
3905| exec
3906| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
3907| npx vitest run --config evidence/review/vitest.repro-r10.config.ts' in /home/hatch/workspace/p048-establishment-fix10
3908|  succeeded in 3863ms:
3909| 
3910|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-fix10
3911| 
3912| 
3913|  Test Files  1 passed (1)
3914|       Tests  15 passed (15)
3915|    Start at  08:58:48
3916|    Duration  1.63s (transform 56%, tests 31%, import 9%, worker 4%)
3917| 
3918| 
3919| codex
3920| The coordinator repro passed all 15 tests after the code changes, up from 9 at baseline. I’ll move the repro byte-for-byte, add the targeted regression cases, and run the full suite.
3921| exec
3922| /bin/bash -lc 'snapshot=$(mktemp /tmp/p048-r10-repro.XXXXXX) &&
3923| cp evidence/review/repro-r10-coordinator.test.ts "$snapshot" &&
3924| mv evidence/review/repro-r10-coordinator.test.ts tests/unit/repro-r10-coordinator.test.ts &&
3925| cmp "$snapshot" tests/unit/repro-r10-coordinator.test.ts
3926| result=$?
3927| echo "migration cmp exit code $result"
3928| if [ "$result" -eq 0 ]; then
3929|   rm evidence/review/vitest.repro-r10.config.ts
3930| fi
3931| exit "$result"' in /home/hatch/workspace/p048-establishment-fix10
3932|  succeeded in 2ms:
3933| migration cmp exit code 0
3934| 
3935| apply patch
3936| patch: completed
3937| /home/hatch/workspace/p048-establishment-fix10/tests/unit/fix7-regressions.test.ts
3938| /home/hatch/workspace/p048-establishment-fix10/tests/unit/fix8-regressions.test.ts
3939| diff --git a/src/core/distribution-audit.ts b/src/core/distribution-audit.ts
3940| index 5867683173398402f63343ba29acff3381e5ec60..48e59b70c1ede0f8e4c71d47e725be7d9bf63c95
3941| --- a/src/core/distribution-audit.ts
3942| +++ b/src/core/distribution-audit.ts
3943| @@ -177,14 +177,24 @@
3944|    return rows.map((row) => `${row.sourceFile}:${row.sourceRow}`).join(', ');
3945|  }
3946|  
3947| +function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
3948| +  return rows.filter((row) => row.currency !== undefined)
3949| +    .map((row) => `${row.sourceFile}:${row.sourceRow} (${row.currency})`).join(', ');
3950| +}
3951| +
3952|  function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
3953| -  const sums = new Map<string | undefined, Decimal>();
3954| +  const sums = new Map<string, Decimal>();
3955| +  const undeclared: string[] = [];
3956|    for (const row of rows) {
3957| -    sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3958| +    if (row.currency === undefined) {
3959| +      undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
3960| +    } else {
3961| +      sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
3962| +    }
3963|    }
3964| -  const declared = [...sums.keys()].filter((currency) => currency !== undefined).sort(compareText);
3965| -  return [...declared, ...(sums.has(undefined) ? [undefined] : [])]
3966| -    .map((currency) => `${currency ?? 'undeclared'} ${decimalToString(sums.get(currency)!)}`).join(' + ');
3967| +  const declared = [...sums.keys()].sort(compareText)
3968| +    .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
3969| +  return [...declared, ...undeclared].join(' + ');
3970|  }
3971|  
3972|  interface EventAmounts {
3973| @@ -506,6 +516,7 @@
3974|    const universeUndeclared = universe.every((row) => row.currency === undefined);
3975|    const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
3976|    const currencyConflict = currencies.size > 1;
3977| +  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
3978|    const clusterEvents = cluster.groups.map((entry) => {
3979|      const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
3980|        (certain && row.exDate === entry.exDate) || !(row.reliableDate && row.exDate !== entry.exDate));
3981| @@ -590,10 +601,13 @@
3982|    const returnOfCapitalAmount = rocCoverage.amount;
3983|    const unknownAmount = unknownCoverage.amount;
3984|    const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
3985| +  const ordinaryAmountRows = includesCapitalGains
3986| +    ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
3987| +    : cashCoverage.amountRows;
3988|    const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
3989|    const ordinaryUncomputableReason = ordinaryComputable ? undefined
3990|      : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
3991| -      : ordinaryCurrencyConflict ? 'not computable (conflicting currencies)'
3992| +      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
3993|          : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
3994|    const ordinaryAmount = currentEvent.ordinary;
3995|    const currentGroupProvenNegative = provenNegativeDates.includes(exDate);
3996| @@ -675,6 +689,8 @@
3997|      }
3998|    }
3999|    const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
4000| +  const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
4001| +    !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
4002|    const commonCurrencyBasisAssumed = universeUndeclared && (
4003|      interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
4004|      || provenNegativeDates.length > 0
4005| @@ -683,6 +699,7 @@
4006|      )
4007|      || (includesCapitalGains && ordinaryComputable
4008|        && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
4009| +    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
4010|    );
4011|    const outcome = distributionConclusion(
4012|      computable, clusterHasUnknown, clusterReturnOfCapital, clusterCapitalGain,
4013| @@ -883,7 +900,7 @@
4014|    }
4015|    if (joint && prevClose !== undefined && !prevClose.isZero()) {
4016|      const perEvent = clusterEvents.map((event) => {
4017| -      if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
4018| +      if (!presentsJointEventAmount(event)) {
4019|          return `${event.exDate}: D=unknown, multiplier=unknown`;
4020|        }
4021|        const total = kindAmount('TOTAL', event);
4022| @@ -904,8 +921,9 @@
4023|          ? 'Other distribution amounts are unknown.'
4024|          : 'Dropped distribution records leave the interval incomplete.');
4025|      }
4026| -    if (currencyConflict) {
4027| +    if (conflictingRows !== undefined) {
4028|        jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
4029| +      jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
4030|      } else if (!priceComparisonProven) {
4031|        jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
4032|      }
4033| @@ -1122,9 +1140,9 @@
4034|        + 'the interval input is incomplete.',
4035|      );
4036|    }
4037| -  if (currencyConflict) {
4038| +  if (conflictingRows !== undefined) {
4039|      missingEvidence.push(
4040| -      `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
4041| +      `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
4042|      );
4043|    }
4044|    if (!priceComparisonProven) {
4045| diff --git a/src/core/evidence.ts b/src/core/evidence.ts
4046| index 64a2b3e14bd4d3dd0afffca1fe2745c904d58504..6d758286fc20e8b52d9c8f742f46300d169af8dc
4047| --- a/src/core/evidence.ts
4048| +++ b/src/core/evidence.ts
4049| @@ -122,7 +122,7 @@
4050|  }
4051|  
4052|  function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
4053| -  const { candidate } = hypothesis;
4054| +  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
4055|    const volume = hypothesis.volumeRatio !== undefined
4056|      ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
4057|      : '';
4058| @@ -147,11 +147,18 @@
4059|    // Fix-9 F-01: when a certain price row dropped inside the anchor
4060|    // gap dates the event earlier than the first surviving post-jump
4061|    // row, say so; the move is first observed on firstObservedDate.
4062| -  const observedNote = hypothesis.firstObservedDate !== hypothesis.eventDate
4063| -    ? ` The move is first observed on trading day ${hypothesis.firstObservedDate}; `
4064| +  let observedNote = '';
4065| +  if (firstObservedDate !== eventDate) {
4066| +    observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
4067|        + 'the audit dropped price data dated in between, '
4068| -      + 'so the first day of the move cannot be proven.'
4069| -    : '';
4070| +      + 'so the first day of the move cannot be proven.';
4071| +  } else if (gapDroppedPrices?.length) {
4072| +    const definite = gapDroppedPrices.filter((row) => row.certain);
4073| +    const gapText = droppedPriceGapText(
4074| +      definite.length > 0 ? definite : gapDroppedPrices, `between the previous surviving row and ${eventDate}`,
4075| +    );
4076| +    observedNote = ` ${gapText.charAt(0).toUpperCase()}${gapText.slice(1)}, so the first day of the move cannot be proven.`;
4077| +  }
4078|    if (!hypothesis.priceCurrencyBasisProven) {
4079|      return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
4080|        + `as split-like because the price currency basis is unproven. The event is reported ${recordNote}${observedNote}`;
4081| diff --git a/src/core/split-audit.ts b/src/core/split-audit.ts
4082| index 309aa55e5abdb3b2a4fae059f001473eb93618f8..0827156274f84a5add20ebfa166f3f0d8256981a
4083| --- a/src/core/split-audit.ts
4084| +++ b/src/core/split-audit.ts
4085| @@ -326,7 +326,7 @@
4086|    | { identity: string; certain: false };
4087|  
4088|  function gapDroppedPriceRows(
4089| -  dropped: readonly AffectingDroppedRow[], exDate: string, firstSurvivingDate: string,
4090| +  dropped: readonly AffectingDroppedRow[], start: string, end: string, includeStart = true,
4091|  ) {
4092|    const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
4093|    const possible: (Extract<GapDroppedPrice, { certain: false }> & { entry: DroppedRow })[] = [];
4094| @@ -336,7 +336,7 @@
4095|      const identity = droppedRowIdentity(entry);
4096|      if (!entry.reliableDate) {
4097|        possible.push({ entry, identity, certain: false });
4098| -    } else if (date !== undefined && exDate <= date && date < firstSurvivingDate) {
4099| +    } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
4100|        if (certain) definite.push({ entry, date, identity, certain: true });
4101|        else possible.push({ entry, identity, certain: false });
4102|      }
4103| @@ -344,7 +344,9 @@
4104|    return { definite, possible };
4105|  }
4106|  
4107| -export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
4108| +export function droppedPriceGapText(
4109| +  rows: readonly GapDroppedPrice[], between = 'between the ex-date and that row',
4110| +): string {
4111|    const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
4112|    const possible = rows.filter((row) => !row.certain);
4113|    const clauses: string[] = [];
4114| @@ -352,13 +354,13 @@
4115|      clauses.push(
4116|        `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
4117|        + `(${definite.map(({ identity }) => identity).join(', ')}) `
4118| -      + `${definite.length === 1 ? 'falls' : 'fall'} between the ex-date and that row`,
4119| +      + `${definite.length === 1 ? 'falls' : 'fall'} ${between}`,
4120|      );
4121|    }
4122|    if (possible.length > 0) {
4123|      clauses.push(
4124|        `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
4125| -      + 'may fall between the ex-date and that row',
4126| +      + `may fall ${between}`,
4127|      );
4128|    }
4129|    return clauses.join(', and ');
4130| @@ -499,10 +501,11 @@
4131|    const postMedianClose = priceCurrencyBasisProven ? medianDecimal(post.map((row) => row.close)) : undefined;
4132|    const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
4133|    const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
4134| +  const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
4135|    const price = priceCurrencyBasisProven
4136| -    ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
4137| +    ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
4138|      : { basis: config.priceBasis };
4139| -  const commonCurrencyBasisAssumed = price.observedRatio !== undefined
4140| +  const commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined
4141|      && windowRows.every((row) => row.currency === undefined);
4142|    const volume = checkSide(
4143|      config.volumeBasis, factor.ratio, postMedianVolume, preMedianVolume, config.volumeSupportTolerancePct,
4144| @@ -594,6 +597,7 @@
4145|      );
4146|    }
4147|    if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
4148| +  if (preMedianClose?.isZero()) missingEvidence.push('A zero pre-split median close prevents computing the price ratio.');
4149|    if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
4150|    if (volume.basis === 'UNKNOWN') {
4151|      missingEvidence.push('The undeclared volume basis prevents checking the volume factor.');
4152| @@ -943,6 +947,15 @@
4153|    const priceCurrencyBasisProven = currencyEvidence === undefined;
4154|    const commonCurrencyBasisAssumed = priceCurrencyBasisProven
4155|      && gateRows.every((row) => row.currency === undefined);
4156| +  const anchorGap = (start: string, end: string) => {
4157| +    const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
4158| +    return {
4159| +      definite: definite.sort((a, b) => compareText(a.date, b.date)),
4160| +      possible: possible.filter(({ entry }) => !entry.reliableDate),
4161| +    };
4162| +  };
4163| +  const firstGap = anchorGap(previous.date, current.date);
4164| +  const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
4165|    // Fix-9 F-01: a certain price row dropped inside the first anchor
4166|    // gap (between the last pre-jump row and the first post-jump row)
4167|    // for a currency conflict is a complete price observation rejected
4168| @@ -952,14 +965,7 @@
4169|    // keeps the first surviving post-jump row, and the hypothesis text
4170|    // discloses the difference. Rows dropped for unusable values carry
4171|    // no observation to date a leg to and do not shift the event date.
4172| -  const gapDroppedDates = dropped
4173| -    .filter(({ entry, certain }) =>
4174| -      certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT'
4175| -      && entry.reliableDate && entry.date !== undefined
4176| -      && entry.date > previous.date && entry.date < current.date)
4177| -    .map(({ entry }) => entry.date!)
4178| -    .sort();
4179| -  const eventDate = gapDroppedDates[0] ?? current.date;
4180| +  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
4181|  
4182|    // The scan locates potentially relevant windows by their raw close values.
4183|    // Candidate-based evidence requires a proven window currency basis.
4184| @@ -1012,13 +1018,25 @@
4185|    }] : [];
4186|    if (priceCurrencyBasisProven && cluster.length > 1) {
4187|      for (const anchor of cluster) {
4188| +      const previousRow = rows[anchor.index - 1]!;
4189| +      const anchorRow = rows[anchor.index]!;
4190| +      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
4191| +      const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
4192| +      const ratioInto = `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`;
4193| +      let explanation = `Single-day close ratio into ${anchorRow.date}; adjacent ${mergeNote}`;
4194| +      if (definite.length > 0) {
4195| +        explanation = `${ratioInto}, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
4196| +          + `(${definite.map(({ identity }) => identity).join(', ')}); adjacent ${mergeNote}`;
4197| +      } else if (possible.length > 0) {
4198| +        explanation = `${ratioInto}; dropped price data with unknown attribution `
4199| +          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap. `
4200| +          + `Adjacent ${mergeNote}`;
4201| +      }
4202|        supportingEvidence.push({
4203|          formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
4204|          observed: decimalToString(anchor.singleDayRatio),
4205| -        rowRefs: [rowRef(rows[anchor.index - 1]!), rowRef(rows[anchor.index]!)],
4206| -        explanation:
4207| -          `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
4208| -          + 'within one window are reported as one hypothesis (combined window ratio above).',
4209| +        rowRefs: [rowRef(previousRow), rowRef(anchorRow)],
4210| +        explanation,
4211|        });
4212|      }
4213|    }
4214| @@ -1245,6 +1263,7 @@
4215|      symbol: current.symbol,
4216|      eventDate,
4217|      firstObservedDate: current.date,
4218| +    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
4219|      fromDate: previous.date,
4220|      candidate: windowCandidate.factor,
4221|      windowCandidate,
4222| diff --git a/tests/unit/fix7-regressions.test.ts b/tests/unit/fix7-regressions.test.ts
4223| index c4c22caa3fff87467280a2e364c64d2661b6da15..cf310d516d7f87874765858ccea140d795dde890
4224| --- a/tests/unit/fix7-regressions.test.ts
4225| +++ b/tests/unit/fix7-regressions.test.ts
4226| @@ -66,11 +66,12 @@
4227|        'X,2026-03-10,capital_gain_distribution,3,,,EUR',
4228|      ]);
4229|      expect(finding!.status).toBe('INDETERMINATE');
4230| -    expect(finding!.hypothesis).toContain('ordinary not computable (conflicting currencies)');
4231| +    expect(finding!.hypothesis).toContain('ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
4232|      expect(finding!.hypothesis).not.toMatch(/ordinary\s+-?\d|total-distribution expectation/);
4233|      const record = finding!.supportingEvidence.find((item) => item.formulaId === 'DIST.ACTION_RECORD')!;
4234|      expect(record.observed).toBe(
4235| -      'cashDividend=2, ordinary=not computable (conflicting currencies), capitalGain=3, returnOfCapital=0, unknown=0',
4236| +      'cashDividend=2, ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), '
4237| +      + 'actions:actions.csv:3 (EUR)), capitalGain=3, returnOfCapital=0, unknown=0',
4238|      );
4239|      expect(record.explanation).toContain('the ordinary amount cannot be derived by subtraction');
4240|      expect(finding!.counterEvidence.map((item) => item.formulaId))
4241| diff --git a/tests/unit/fix8-regressions.test.ts b/tests/unit/fix8-regressions.test.ts
4242| index a957a02d109bc5994c5b3dabf9f3be387fb36d81..9cb52829930295f455ae34662a00d605d2714ee0
4243| --- a/tests/unit/fix8-regressions.test.ts
4244| +++ b/tests/unit/fix8-regressions.test.ts
4245| @@ -136,8 +136,8 @@
4246|      expect(record?.observed.split(', ')).toContain(`${field}=EUR 3 + USD 2`);
4247|      expect(record?.observed).not.toContain(`${field}=5`);
4248|      if (field === 'cashDividend') {
4249| -      expect(record?.observed).toContain('ordinary=not computable (conflicting currencies)');
4250| -      expect(finding.hypothesis).toContain('ordinary not computable (conflicting currencies)');
4251| +      expect(record?.observed).toContain('ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
4252| +      expect(finding.hypothesis).toContain('ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
4253|      }
4254|      if (field === 'returnOfCapital') {
4255|        expect(evidence(finding, 'DIST.RETURN_OF_CAPITAL')?.observed).toBe('EUR 3 + USD 2');
4256| @@ -170,7 +170,10 @@
4257|        .toBe('cashDividend=2, capitalGain=3, derivedOrdinary=-1');
4258|      expect(evidence(finding, 'DIST.INTERVAL_JOINT')?.observed)
4259|        .toBe('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown');
4260| -    expect(finding.missingEvidence).toContain('Conflicting currencies (EUR, USD) prevent comparing amounts with prices.');
4261| +    expect(finding.missingEvidence).toContain(
4262| +      'Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), '
4263| +      + 'actions:actions.csv:3 (EUR), actions:actions.csv:4 (EUR), prices:prices.csv:2 (USD), prices:prices.csv:3 (USD).',
4264| +    );
4265|      expectWithheldMultiplier(finding);
4266|    });
4267|  
4268| 
4269| exec
4270| /bin/bash -lc "cat >> tests/unit/fix10-regressions.test.ts <<'EOF'
4271| 
4272| const ASSUMPTION = 'assumes a common currency basis';
4273| const undeclaredDistributionPrices = distributionPrices.map((row) => ({ ...row, currency: undefined }));
4274| 
4275| describe('fix10-2 E-03 joint per-event currency assumption', () => {
4276|   it.each([
4277|     { semantics: 'INCLUDES_CAPITAL_GAINS', completeAmount: 'D=2, multiplier=0.98' },
4278|     { semantics: 'UNKNOWN', completeAmount: 'D=3, multiplier=0.97' },
4279|     { semantics: 'INCLUDES_CAPITAL_GAINS', completeAmount: undefined },
4280|   ] as const)('reports joint amounts and reliance under "'$semantics ($completeAmount)'"', ({ semantics, completeAmount }) => {
4281|     const actions = [
4282|       action('cash_dividend', completeAmount === undefined ? undefined : 2, 2),
4283|       action('cash_dividend', undefined, 3, SIBLING_DATE),
4284|       ...(semantics === 'UNKNOWN' ? [action('capital_gain_distribution', 1, 4)] : []),
4285|     ].map((row) => ({ ...row, currency: undefined }));
4286|     const report = runAudit(
4287|       { prices: undeclaredDistributionPrices, actions, intraday: [], manifest: [] },
4288|       { ...CONFIG, dividendsFieldSemantics: semantics }, [], { createdAt: '2026-01-01T00:00:00Z' },
4289|     );
4290|     const joint = finding(report, 'DISTRIBUTION').supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.INTERVAL_JOINT');
4291|     const unknown = 'D=unknown, multiplier=unknown';
4292|     expect(joint?.observed).toBe("'`${EVENT_DATE}: ${completeAmount ?? unknown}; ${SIBLING_DATE}: ${unknown}`);
4293|     if (completeAmount === undefined) {
4294|       expect(report.limitations.join('"' ')).not.toContain(ASSUMPTION);
4295|     } else {
4296|       expect(report.limitations.join(' ')).toContain(ASSUMPTION);
4297|     }
4298|   });
4299| });
4300| 
4301| describe('fix10-2 E-04 currency conflict identities', () => {
4302|   it('distinguishes a conflicting action currency from a conflicting endpoint price currency', () => {
4303|     const cash = action('cash_dividend', 2, 2);
4304|     const [previous, endpoint] = distributionPrices;
4305|     const a = finding(coreReport(distributionPrices, [{ ...cash, currency: 'USD' }]), 'DISTRIBUTION');
4306|     const b = finding(coreReport([previous"'!, { ...endpoint!, currency: '"'USD' }], [cash]), 'DISTRIBUTION');
4307|     const prefix = 'Conflicting currencies prevent comparing amounts with prices: ';
4308| 
4309|     expect(a.missingEvidence).toContain(prefix
4310|       + 'actions:actions.csv:2 (USD), prices:prices.csv:2 (EUR), prices:prices.csv:3 (EUR).');
4311|     expect(b.missingEvidence).toContain(prefix
4312|       + 'actions:actions.csv:2 (EUR), prices:prices.csv:2 (EUR), prices:prices.csv:3 (USD).');
4313|     expect(a.missingEvidence).not.toEqual(b.missingEvidence);
4314|   });
4315| 
4316|   it('lists only ordinary component rows in the ordinary reason and lists all participants in the joint evidence', () => {
4317|     const report = coreReport(distributionPrices, [
4318|       { ...action('cash_dividend', 2, 2), currency: 'USD' },
4319|       action('capital_gain_distribution', 1, 3),
4320|       action('cash_dividend', 2, 4, SIBLING_DATE),
4321|     ]);
4322|     const cash = finding(report, 'DISTRIBUTION');
4323|     const record = cash.supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.ACTION_RECORD');
4324|     const joint = cash.supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.INTERVAL_JOINT');
4325|     expect(record?.observed).toBe(
4326|       'cashDividend=2, ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), '
4327|       + 'actions:actions.csv:3 (EUR)), capitalGain=1, returnOfCapital=0, unknown=0',
4328|     );
4329|     expect(joint?.explanation).toContain(
4330|       'Conflicting currencies prevent comparing amounts with prices. '
4331|       + 'The conflicting rows are actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR), '
4332|       + 'actions:actions.csv:4 (EUR), prices:prices.csv:2 (EUR), prices:prices.csv:3 (EUR).',
4333|     );
4334|   });
4335| });
4336| 
4337| describe('fix10-2 E-05 category currency breakdown', () => {
4338|   it.each([
4339|     { components: [[1, undefined], [1, undefined]], breakdown: 'EUR 2 + undeclared 1 + undeclared 1' },
4340|     { components: [[1, 'USD'], [2, 'USD']], breakdown: 'EUR 2 + USD 3' },
4341|     { components: [[1, undefined]], breakdown: 'EUR 2 + undeclared 1' },
4342|     { components: [[2, undefined], [1, undefined]], breakdown: 'EUR 2 + undeclared 2 + undeclared 1' },
4343|   ] as const)('presents "'$breakdown'"', ({ components, breakdown }) => {
4344|     const report = coreReport(distributionPrices, [
4345|       action('cash_dividend', 2, 2),
4346|       ...components.map(([amount, currency], index) => ({ ...action('cash_dividend', amount, index + 3), currency })),
4347|     ]);
4348|     const record = finding(report, 'DISTRIBUTION').supportingEvidence.find(({ formulaId }) => formulaId === 'DIST.ACTION_RECORD');
4349|     expect(record?.observed).toContain("'`cashDividend=${breakdown}, ordinary=`);
4350|     if (breakdown === '"'EUR 2 + undeclared 1 + undeclared 1') {
4351|       expect(record?.observed).not.toContain('undeclared 2');
4352|     }
4353|   });
4354| });
4355| 
4356| describe('fix10-2 E-06 unusable recorded split medians', () => {
4357|   it.each([
4358|     { zeroSide: 'pre', currency: undefined, closes: [0, 0, 100, 50, 50, 50] },
4359|     { zeroSide: 'post', currency: undefined, closes: [100, 100, 100, 50, 0, 0] },
4360|     { zeroSide: 'pre', currency: 'EUR', closes: [0, 0, 100, 50, 50, 50] },
4361|   ] as const)('withholds the price check for a zero "'$zeroSide median ($currency)'"', ({ zeroSide, currency, closes }) => {
4362|     const prices = closes.map((close, index) => ({
4363|       ...price("'`2026-03-${String(index + 7).padStart(2, '"'0')}"'`, 100, index + 2),
4364|       close: new Decimal(close), currency,
4365|     }));
4366|     const record = { ...splitRecord, splitNum: 2n, currency };
4367|     const check = checkSplitEvent(prices, record, CONFIG);
4368|     const report = coreReport(prices, [record]);
4369|     const split = finding(report, '"'SPLIT');
4370| 
4371|     expect(check.price.observedRatio).toBeUndefined();
4372|     expect(check.price.supported).toBeUndefined();
4373|     expect(check.expectedPostClose?.toString()).toBe(zeroSide === 'pre' ? '0' : '50');
4374|     expect(check.conclusion).toBe('INDETERMINATE');
4375|     expect(split.status).toBe('INDETERMINATE');
4376|     expect(split.missingEvidence).toContain("'`A zero ${zeroSide}-split median close prevents computing the price ratio.`);
4377|     expect(check.commonCurrencyBasisAssumed).toBe(currency === undefined);
4378|     if (currency === undefined) {
4379|       expect(report.limitations.join('"' ')).toContain(ASSUMPTION);
4380|     } else {
4381|       expect(report.limitations.join(' ')).not.toContain(ASSUMPTION);
4382|     }
4383|     if (zeroSide === 'pre') expect(split.hypothesis).toContain('window-median close ratio is 0');
4384|   });
4385| });
4386| 
4387| describe('fix10-2 E-07 merged split anchor gaps', () => {
4388|   const mergedPrices = [
4389|     'X,2026-03-07,100,100,100,100,100,100,EUR',
4390|     'X,2026-03-08,100,100,100,100,100,100,EUR',
4391|     'X,2026-03-09,100,100,100,100,100,100,EUR',
4392|     'X,2026-03-11,50,50,50,50,50,200,EUR',
4393|     'X,2026-03-12,25,25,25,25,25,400,EUR',
4394|     'X,2026-03-13,25,25,25,25,25,400,EUR',
4395|     'X,2026-03-14,25,25,25,25,25,400,EUR',
4396|   ];
4397|   const mergeNote = 'adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
4398|   const ratios = (split: ReturnType<typeof finding>) => split.supportingEvidence
4399|     .filter(({ formulaId }) => formulaId === 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO')
4400|     .map(({ explanation }) => explanation);
4401| 
4402|   it('names the bad-numeric drop in both the first ratio and the hypothesis', async () => {
4403|     const prices = [...mergedPrices];
4404|     prices.splice(3, 0, 'X,2026-03-10,50,50,50,bad,50,200,EUR');
4405|     const split = finding(await workerReport(prices, []), 'SPLIT', SIBLING_DATE);
4406|     expect(ratios(split)).toEqual([
4407|       'Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09, '
4408|       + "'`spanning dropped price data dated 2026-03-10 (prices:prices.csv:5); ${mergeNote}`,
4409|       `Single-day close ratio into 2026-03-12; ${mergeNote}`,
4410|     ]);
4411|     expect(split.hypothesis).toContain(
4412|       '"'Dropped price data dated 2026-03-10 (prices:prices.csv:5) falls between the previous surviving row '
4413|       + 'and 2026-03-11, so the first day of the move cannot be proven.',
4414|     );
4415|   });
4416| 
4417|   it('qualifies the ratio and hypothesis when a dropped price row has no reliable date', async () => {
4418|     const prices = [...mergedPrices];
4419|     prices.splice(3, 0, 'X,bad-date,50,50,50,50,50,200,EUR');
4420|     const split = finding(await workerReport(prices, []), 'SPLIT', SIBLING_DATE);
4421|     expect(ratios(split)[0]).toBe(
4422|       'Close ratio into 2026-03-11 from the previous surviving row dated 2026-03-09; '
4423|       + 'dropped price data with unknown attribution (prices:prices.csv:5) may fall in this gap. '
4424|       + 'Adjacent split-like jumps within one window are reported as one hypothesis (combined window ratio above).',
4425|     );
4426|     expect(split.hypothesis).toContain(
4427|       'Dropped price data with unknown attribution (prices:prices.csv:5) may fall between the previous surviving row '
4428|       + 'and 2026-03-11, so the first day of the move cannot be proven.',
4429|     );
4430|   });
4431| 
4432|   it('keeps both original ratio explanations and omits a gap note when there are no drops', async () => {
4433|     const split = finding(await workerReport(mergedPrices, []), 'SPLIT', SIBLING_DATE);
4434|     expect(ratios(split)).toEqual([
4435|       "'`Single-day close ratio into 2026-03-11; ${mergeNote}`,
4436|       `Single-day close ratio into 2026-03-12; ${mergeNote}`,
4437|     ]);
4438|     expect(split.hypothesis).not.toMatch(/dropped price data|first day of the move cannot be proven/i);
4439|   });
4440| });
4441| EOF
4442| git diff --check' in /home/hatch/workspace/p048-establishment-fix10
4443|  succeeded in 4227ms:
4444| exec
4445| /bin/bash -lc "cat scripts/verify-privacy.mjs
4446| sed -n '285,321p' src/core/types.ts
4447| git status --short
4448| rg -n 'conflicting currencies:|Conflicting currencies prevent comparing amounts with prices:' tests/unit/fix{7,8}-regressions.test.ts" in /home/hatch/workspace/p048-establishment-fix10
4449|  succeeded in 102ms:
4450| // T012 privacy static gate: the product must never persist user data or
4451| // phone home. Scans src/, index.html, and the built dist/ bundle for
4452| // storage / telemetry literals. Any hit exits 1 with the offending lines.
4453| //
4454| // Test files are deliberately excluded (they name these APIs to assert
4455| // their absence at runtime). dist/ must exist — run `npm run build` first.
4456| import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
4457| import { join } from 'node:path';
4458| 
4459| const ROOT = process.cwd();
4460| // R-26: network-capable APIs are forbidden literals too — the product
4461| // must be incapable of phoning home, not merely observed not to.
4462| // Identifier needles match on word boundaries so unrelated identifiers
4463| // (React's internal `cacheSignal`) do not false-positive on `caches`.
4464| const NEEDLES = [
4465|   { label: 'localStorage', pattern: /\blocalStorage\b/i },
4466|   { label: 'sessionStorage', pattern: /\bsessionStorage\b/i },
4467|   { label: 'indexedDB', pattern: /\bindexedDB\b/i },
4468|   { label: 'sendBeacon', pattern: /\bsendBeacon\b/i },
4469|   { label: 'analytics', pattern: /\banalytics\b/i },
4470|   { label: 'fetch(', pattern: /\bfetch\s*\(/i },
4471|   { label: 'XMLHttpRequest', pattern: /\bXMLHttpRequest\b/i },
4472|   { label: 'WebSocket', pattern: /\bWebSocket\b/i },
4473|   { label: 'EventSource', pattern: /\bEventSource\b/i },
4474|   { label: 'document.cookie', pattern: /\bdocument\.cookie\b/i },
4475|   { label: 'caches', pattern: /\bcaches\b/i },
4476| ];
4477| 
4478| function walk(dir) {
4479|   const out = [];
4480|   for (const entry of readdirSync(dir)) {
4481|     const path = join(dir, entry);
4482|     if (statSync(path).isDirectory()) out.push(...walk(path));
4483|     else out.push(path);
4484|   }
4485|   return out;
4486| }
4487| 
4488| if (!existsSync(join(ROOT, 'dist'))) {
4489|   console.log('FAIL dist/ missing — run npm run build before the privacy gate');
4490|   process.exit(1);
4491| }
4492| 
4493| const files = [
4494|   ...walk(join(ROOT, 'src')),
4495|   join(ROOT, 'index.html'),
4496|   ...walk(join(ROOT, 'dist')),
4497| ].filter((path) => /\.(ts|tsx|js|mjs|css|html)$/.test(path));
4498| 
4499| let failures = 0;
4500| for (const { label, pattern } of NEEDLES) {
4501|   const hits = [];
4502|   for (const file of files) {
4503|     const lines = readFileSync(file, 'utf8').split('\n');
4504|     lines.forEach((line, index) => {
4505|       if (pattern.test(line)) {
4506|         hits.push(`${file.replace(`${ROOT}/`, '')}:${index + 1}: ${line.trim().slice(0, 160)}`);
4507|       }
4508|     });
4509|   }
4510|   if (hits.length === 0) {
4511|     console.log(`PASS no '${label}' in src/, index.html, dist/ (${files.length} files scanned)`);
4512|   } else {
4513|     failures += 1;
4514|     console.log(`FAIL '${label}' found:`);
4515|     for (const hit of hits) console.log(`  ${hit}`);
4516|   }
4517| }
4518| 
4519| if (failures > 0) {
4520|   console.log(`verify-privacy FAILED (${failures} needle(s) hit)`);
4521|   process.exit(1);
4522| }
4523| console.log('verify-privacy OK (no storage/telemetry literals)');
4524|  */
4525| export function droppedSymbolExcluded(entry: DroppedRow, symbol: string): boolean {
4526|   return entry.reliableSymbol && entry.symbol !== symbol;
4527| }
4528| 
4529| /**
4530|  * A dropped row bearing on one check, with whether its attribution to
4531|  * that check is certain (reliable symbol matching the check and a
4532|  * reliable date inside the judged scope) or merely possible
4533|  * (attribution unknown). Evidence wording must keep the two apart
4534|  * (fix-3 ruling 5): certain coverage "falls in" the scope, possible
4535|  * coverage "may fall in" it.
4536|  */
4537| export interface AffectingDroppedRow {
4538|   entry: DroppedRow;
4539|   certain: boolean;
4540| }
4541| 
4542| export function affectingCertainty(
4543|   entry: DroppedRow, symbol: string, dateInScope: boolean,
4544| ): boolean {
4545|   return entry.reliableSymbol && entry.symbol === symbol
4546|     && entry.reliableDate && dateInScope;
4547| }
4548| 
4549| /**
4550|  * Per-row identity for evidence wording (fix-5 L-03): the RowRef
4551|  * file identity (`role:fileName`) plus the physical row, so rows
4552|  * from different files that share a physical row number stay
4553|  * distinguishable in prose and map one-to-one onto the structured
4554|  * RowRefs.
4555|  */
4556| export function droppedRowIdentity(entry: DroppedRow): string {
4557|   return `${entry.file}:${entry.row}`;
4558| }
4559| 
4560| /**
4561|  D evidence/review/repro-r10-coordinator.test.ts
4562|  D evidence/review/vitest.repro-r10.config.ts
4563|  M src/core/distribution-audit.ts
4564|  M src/core/evidence.ts
4565|  M src/core/split-audit.ts
4566|  M tests/unit/fix10-regressions.test.ts
4567|  M tests/unit/fix7-regressions.test.ts
4568|  M tests/unit/fix8-regressions.test.ts
4569| ?? evidence/review/fix10_2_codex_output.txt
4570| ?? tests/unit/repro-r10-coordinator.test.ts
4571| tests/unit/fix8-regressions.test.ts:139:      expect(record?.observed).toContain('ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
4572| tests/unit/fix8-regressions.test.ts:140:      expect(finding.hypothesis).toContain('ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
4573| tests/unit/fix8-regressions.test.ts:174:      'Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), '
4574| tests/unit/fix7-regressions.test.ts:69:    expect(finding!.hypothesis).toContain('ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))');
4575| tests/unit/fix7-regressions.test.ts:73:      'cashDividend=2, ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), '
4576| 
4577| exec
4578| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4579| npm test' in /home/hatch/workspace/p048-establishment-fix10
4580| exec
4581| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4582| npm run build' in /home/hatch/workspace/p048-establishment-fix10
4583| exec
4584| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4585| npm run typecheck' in /home/hatch/workspace/p048-establishment-fix10
4586| exec
4587| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4588| npm run verify:fixtures' in /home/hatch/workspace/p048-establishment-fix10
4589|  exited 1 in 5054ms:
4590| 
4591| > actionaudit@0.1.0 verify:fixtures
4592| > node scripts/verify-fixtures.mjs
4593| 
4594| PASS AA-01 fixture.json id
4595| PASS AA-01 fixture.json config complete
4596| PASS AA-01 fixture.json expectedStatus in four states
4597| PASS AA-01 fixture.json derivation present
4598| FAIL AA-01 oracle run — Error: spawnSync python3 EPERM
4599| PASS AA-02 fixture.json id
4600| PASS AA-02 fixture.json config complete
4601| PASS AA-02 fixture.json expectedStatus in four states
4602| PASS AA-02 fixture.json derivation present
4603| FAIL AA-02 oracle run — Error: spawnSync python3 EPERM
4604| PASS AA-03 fixture.json id
4605| PASS AA-03 fixture.json config complete
4606| PASS AA-03 fixture.json expectedStatus in four states
4607| PASS AA-03 fixture.json derivation present
4608| FAIL AA-03 oracle run — Error: spawnSync python3 EPERM
4609| PASS AA-04 fixture.json id
4610| PASS AA-04 fixture.json config complete
4611| PASS AA-04 fixture.json expectedStatus in four states
4612| PASS AA-04 fixture.json derivation present
4613| FAIL AA-04 oracle run — Error: spawnSync python3 EPERM
4614| PASS AA-05 fixture.json id
4615| PASS AA-05 fixture.json config complete
4616| PASS AA-05 fixture.json expectedStatus in four states
4617| PASS AA-05 fixture.json derivation present
4618| FAIL AA-05 oracle run — Error: spawnSync python3 EPERM
4619| PASS AA-06 fixture.json id
4620| PASS AA-06 fixture.json config complete
4621| PASS AA-06 fixture.json expectedStatus in four states
4622| PASS AA-06 fixture.json derivation present
4623| FAIL AA-06 oracle run — Error: spawnSync python3 EPERM
4624| PASS AA-07 fixture.json id
4625| PASS AA-07 fixture.json config complete
4626| PASS AA-07 fixture.json expectedStatus in four states
4627| PASS AA-07 fixture.json derivation present
4628| FAIL AA-07 oracle run — Error: spawnSync python3 EPERM
4629| PASS AA-08 fixture.json id
4630| PASS AA-08 fixture.json config complete
4631| PASS AA-08 fixture.json expectedStatus in four states
4632| PASS AA-08 fixture.json derivation present
4633| FAIL AA-08 oracle run — Error: spawnSync python3 EPERM
4634| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
4635| PASS audit.ts rawDataModified literal false
4636| PASS types.ts rawDataModified: false type literal
4637| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
4638| PASS types.ts LIMITS maxSymbols 20
4639| PASS types.ts LIMITS maxPriceRows 100000
4640| PASS types.ts LIMITS maxActionRows 10000
4641| PASS types.ts LIMITS maxIntradayRows 250000
4642| PASS types.ts LIMITS maxFileBytes 25 MiB
4643| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
4644| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
4645| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
4646| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
4647| verify:fixtures FAILED (8 check(s))
4648| 
4649| exec
4650| /bin/bash -lc "rg -n 'spawn|oracle|TMP' scripts/verify-fixtures.mjs
4651| stat -c '%A %n' ~/workspace/tmp-cache/{tmp,playwright,npm}
4652| ls -l /usr/bin/python3 /usr/local/bin/python3
4653| python3 --version
4654| node -e \"const {spawnSync}=require('node:child_process'); const r=spawnSync('python3',['--version'],{encoding:'utf8'}); console.log(r.error ?? r.stdout)\"" in /home/hatch/workspace/p048-establishment-fix10
4655|  succeeded in 1149ms:
4656| 8://      Python oracle (oracle/reference_math.py <fixtureDir>), field for
4657| 16:// python3 for the oracle.
4658| 91:  let oracleOut;
4659| 93:    const stdout = execFileSync('python3', [join(ROOT, 'oracle', 'reference_math.py'), dir], { encoding: 'utf8' });
4660| 94:    oracleOut = JSON.parse(stdout);
4661| 96:    check(`${id} oracle run`, false, String(error));
4662| 99:  const diff = firstDiff(oracleOut, expected, id);
4663| 100:  check(`${id} expected.json == oracle (field for field)`, diff === null, diff ?? '');
4664| drwxrwx--- /home/hatch/workspace/tmp-cache/tmp
4665| drwxrwx--- /home/hatch/workspace/tmp-cache/playwright
4666| drwxrwx--- /home/hatch/workspace/tmp-cache/npm
4667| ls: cannot access '/usr/local/bin/python3': No such file or directory
4668| lrwxrwxrwx 1 root root 10 Jan  1  1970 /usr/bin/python3 -> python3.12
4669| Python 3.12.3
4670| Error: spawnSync python3 EPERM
4671|     at Object.spawnSync (node:internal/child_process:1191:20)
4672|     at spawnSync (node:child_process:929:24)
4673|     at [eval]:1:58
4674|     at runScriptInThisContext (node:internal/vm:219:10)
4675|     at node:internal/process/execution:451:12
4676|     at [eval]-wrapper:6:24
4677|     at runScriptInContext (node:internal/process/execution:449:60)
4678|     at evalFunction (node:internal/process/execution:283:30)
4679|     at evalTypeScript (node:internal/process/execution:295:3)
4680|     at node:internal/main/eval_string:71:3 {
4681|   errno: -1,
4682|   code: 'EPERM',
4683|   syscall: 'spawnSync python3',
4684|   path: 'python3',
4685|   spawnargs: [ '--version' ]
4686| }
4687| 
4688|  succeeded in 24009ms:
4689| 
4690| > actionaudit@0.1.0 build
4691| > vite build
4692| 
4693| vite v7.3.8 building client environment for production...
4694| transforming...
4695| ✓ 42 modules transformed.
4696| rendering chunks...
4697| computing gzip size...
4698| dist/index.html                         0.40 kB │ gzip:  0.27 kB
4699| dist/assets/audit.worker-C9Nh9h6e.js  133.43 kB
4700| dist/assets/index-DWlRpKQ2.css          7.78 kB │ gzip:  2.28 kB
4701| dist/assets/index-MHHe0xAT.js         299.16 kB │ gzip: 97.17 kB
4702| ✓ built in 10.92s
4703| 
4704| exec
4705| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4706| node scripts/verify-privacy.mjs' in /home/hatch/workspace/p048-establishment-fix10
4707| exec
4708| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4709| npm run test:e2e' in /home/hatch/workspace/p048-establishment-fix10
4710| exec
4711| /bin/bash -lc "export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4712| node -e \"const {spawnSync,spawn}=require('node:child_process'); for(const stdio of ['inherit','ignore','pipe']) console.log(stdio,spawnSync('/usr/bin/python3',['--version'],{stdio})); spawn('/usr/bin/python3',['--version'],{stdio:'inherit'}).on('error',console.log)\"" in /home/hatch/workspace/p048-establishment-fix10
4713|  succeeded in 2119ms:
4714| Python 3.12.3
4715| inherit {
4716|   status: 0,
4717|   signal: null,
4718|   output: [ null, null, null ],
4719|   pid: 10,
4720|   stdout: null,
4721|   stderr: null
4722| }
4723| ignore {
4724|   status: 0,
4725|   signal: null,
4726|   output: [ null, null, null ],
4727|   pid: 11,
4728|   stdout: null,
4729|   stderr: null
4730| }
4731| pipe {
4732|   error: Error: spawnSync /usr/bin/python3 EPERM
4733|       at Object.spawnSync (node:internal/child_process:1191:20)
4734|       at spawnSync (node:child_process:929:24)
4735|       at [eval]:1:122
4736|       at runScriptInThisContext (node:internal/vm:219:10)
4737|       at node:internal/process/execution:451:12
4738|       at [eval]-wrapper:6:24
4739|       at runScriptInContext (node:internal/process/execution:449:60)
4740|       at evalFunction (node:internal/process/execution:283:30)
4741|       at evalTypeScript (node:internal/process/execution:295:3)
4742|       at node:internal/main/eval_string:71:3 {
4743|     errno: -1,
4744|     code: 'EPERM',
4745|     syscall: 'spawnSync /usr/bin/python3',
4746|     path: '/usr/bin/python3',
4747|     spawnargs: [ '--version' ]
4748|   },
4749|   status: 0,
4750|   signal: null,
4751|   output: [
4752|     null,
4753|     <Buffer 50 79 74 68 6f 6e 20 33 2e 31 32 2e 33 0a>,
4754|     <Buffer >
4755|   ],
4756|   pid: 12,
4757|   stdout: <Buffer 50 79 74 68 6f 6e 20 33 2e 31 32 2e 33 0a>,
4758|   stderr: <Buffer >
4759| }
4760| Python 3.12.3
4761| 
4762|  succeeded in 2325ms:
4763| PASS no 'localStorage' in src/, index.html, dist/ (27 files scanned)
4764| PASS no 'sessionStorage' in src/, index.html, dist/ (27 files scanned)
4765| PASS no 'indexedDB' in src/, index.html, dist/ (27 files scanned)
4766| PASS no 'sendBeacon' in src/, index.html, dist/ (27 files scanned)
4767| PASS no 'analytics' in src/, index.html, dist/ (27 files scanned)
4768| PASS no 'fetch(' in src/, index.html, dist/ (27 files scanned)
4769| PASS no 'XMLHttpRequest' in src/, index.html, dist/ (27 files scanned)
4770| PASS no 'WebSocket' in src/, index.html, dist/ (27 files scanned)
4771| PASS no 'EventSource' in src/, index.html, dist/ (27 files scanned)
4772| PASS no 'document.cookie' in src/, index.html, dist/ (27 files scanned)
4773| PASS no 'caches' in src/, index.html, dist/ (27 files scanned)
4774| verify-privacy OK (no storage/telemetry literals)
4775| 
4776|  exited 1 in 14715ms:
4777| 
4778| > actionaudit@0.1.0 test:e2e
4779| > playwright test
4780| 
4781| Error: Process from config.webServer was not able to start. Exit code: 1
4782| 
4783| 
4784| codex
4785| The build and static privacy scan passed. Node is hitting a sandbox error when it captures Python output, which blocks the fixture verifier and oracle-backed unit tests. I’ll retry those gates with local subprocess access.
4786| exec
4787| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4788| npm run verify:fixtures' in /home/hatch/workspace/p048-establishment-fix10
4789| exec
4790| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4791| npm test' in /home/hatch/workspace/p048-establishment-fix10
4792|  succeeded in 6191ms:
4793| 
4794| > actionaudit@0.1.0 verify:fixtures
4795| > node scripts/verify-fixtures.mjs
4796| 
4797| PASS AA-01 fixture.json id
4798| PASS AA-01 fixture.json config complete
4799| PASS AA-01 fixture.json expectedStatus in four states
4800| PASS AA-01 fixture.json derivation present
4801| PASS AA-01 expected.json == oracle (field for field)
4802| PASS AA-02 fixture.json id
4803| PASS AA-02 fixture.json config complete
4804| PASS AA-02 fixture.json expectedStatus in four states
4805| PASS AA-02 fixture.json derivation present
4806| PASS AA-02 expected.json == oracle (field for field)
4807| PASS AA-03 fixture.json id
4808| PASS AA-03 fixture.json config complete
4809| PASS AA-03 fixture.json expectedStatus in four states
4810| PASS AA-03 fixture.json derivation present
4811| PASS AA-03 expected.json == oracle (field for field)
4812| PASS AA-04 fixture.json id
4813| PASS AA-04 fixture.json config complete
4814| PASS AA-04 fixture.json expectedStatus in four states
4815| PASS AA-04 fixture.json derivation present
4816| PASS AA-04 expected.json == oracle (field for field)
4817| PASS AA-05 fixture.json id
4818| PASS AA-05 fixture.json config complete
4819| PASS AA-05 fixture.json expectedStatus in four states
4820| PASS AA-05 fixture.json derivation present
4821| PASS AA-05 expected.json == oracle (field for field)
4822| PASS AA-06 fixture.json id
4823| PASS AA-06 fixture.json config complete
4824| PASS AA-06 fixture.json expectedStatus in four states
4825| PASS AA-06 fixture.json derivation present
4826| PASS AA-06 expected.json == oracle (field for field)
4827| PASS AA-07 fixture.json id
4828| PASS AA-07 fixture.json config complete
4829| PASS AA-07 fixture.json expectedStatus in four states
4830| PASS AA-07 fixture.json derivation present
4831| PASS AA-07 expected.json == oracle (field for field)
4832| PASS AA-08 fixture.json id
4833| PASS AA-08 fixture.json config complete
4834| PASS AA-08 fixture.json expectedStatus in four states
4835| PASS AA-08 fixture.json derivation present
4836| PASS AA-08 expected.json == oracle (field for field)
4837| PASS types.ts REPORT_SCHEMA_VERSION === 'actionaudit.report/v1'
4838| PASS audit.ts rawDataModified literal false
4839| PASS types.ts rawDataModified: false type literal
4840| PASS types.ts CANDIDATE_SPLIT_RATIOS = 2,3,4,5,10,20 + reciprocals
4841| PASS types.ts LIMITS maxSymbols 20
4842| PASS types.ts LIMITS maxPriceRows 100000
4843| PASS types.ts LIMITS maxActionRows 10000
4844| PASS types.ts LIMITS maxIntradayRows 250000
4845| PASS types.ts LIMITS maxFileBytes 25 MiB
4846| PASS types.ts DEFAULT_AUDIT_CONFIG priceTolerancePct 8
4847| PASS types.ts DEFAULT_AUDIT_CONFIG volumeSupportTolerancePct 45
4848| PASS types.ts DEFAULT_AUDIT_CONFIG sessionPriceTolerancePct 0.1
4849| PASS types.ts DEFAULT_AUDIT_CONFIG sessionVolumeTolerancePct 0.5
4850| verify:fixtures OK (all checks passed)
4851| 
4852| exec
4853| /bin/bash -lc 'export npm_config_cache=~/workspace/tmp-cache/npm TMPDIR=~/workspace/tmp-cache/tmp PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright npm_config_offline=true
4854| npm run test:e2e' in /home/hatch/workspace/p048-establishment-fix10
4855|  exited 1 in 79130ms:
4856| 
4857| > actionaudit@0.1.0 test
4858| > vitest run
4859| 
4860| 
4861|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-fix10
4862| 
4863|  ❯ tests/unit/oracle-parity.test.ts (19 tests | 18 failed) 8081ms
4864|    ❯ independent Python oracle parity (T003) (19)
4865|      × AA-01: oracle output equals the hand-derived expected values 528ms
4866|      × AA-02: oracle output equals the hand-derived expected values 572ms
4867|      × AA-03: oracle output equals the hand-derived expected values 499ms
4868|      × AA-04: oracle output equals the hand-derived expected values 519ms
4869|      × AA-05: oracle output equals the hand-derived expected values 288ms
4870|      × AA-06: oracle output equals the hand-derived expected values 226ms
4871|      × AA-07: oracle output equals the hand-derived expected values 502ms
4872|      × AA-08: oracle output equals the hand-derived expected values 368ms
4873|      × is deterministic: repeated oracle runs are byte-identical 199ms
4874|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 513ms
4875|      × orders bars by actual instant across differing UTC offsets 721ms
4876|      × keeps file order for bars sharing the same instant 668ms
4877|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 217ms
4878|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 598ms
4879|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 398ms
4880|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 371ms
4881|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 421ms
4882|      × never confirms a split without an action record (AA-03 guard) 183ms
4883|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 16568ms
4884|    ❯ split-like hypotheses (T006) (10)
4885|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 798ms
4886|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 2026ms
4887|    ❯ split event checks against fixtures and oracle (T005) (13)
4888|      × matches oracle cumulative factors across multiple events 696ms
4889|      × accumulates split factors per symbol in line with the oracle (R-18) 689ms
4890|      × matches the oracle on a reverse split 317ms
4891|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 761ms
4892|    ❯ distribution downgrades and grouping (T007) (7)
4893|      × accumulates multipliers across ex-dates in line with the oracle 397ms
4894| 
4895| ⎯⎯⎯⎯⎯⎯ Failed Tests 23 ⎯⎯⎯⎯⎯⎯⎯
4896| 
4897|  FAIL  tests/unit/distribution-audit.test.ts > distribution downgrades and grouping (T007) > accumulates multipliers across ex-dates in line with the oracle
4898| Error: spawnSync python3 EPERM
4899|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
4900|      51|
4901|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
4902|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
4903|        |                  ^
4904|      54|   return JSON.parse(stdout) as Record<string, unknown>;
4905|      55| }
4906|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
4907|  ❯ tests/unit/distribution-audit.test.ts:402:20
4908| 
4909| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/16]⎯
4910| 
4911|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-01: oracle output equals the hand-derived expected values
4912|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-02: oracle output equals the hand-derived expected values
4913|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-03: oracle output equals the hand-derived expected values
4914|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-04: oracle output equals the hand-derived expected values
4915|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-05: oracle output equals the hand-derived expected values
4916|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-06: oracle output equals the hand-derived expected values
4917|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-07: oracle output equals the hand-derived expected values
4918|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > AA-08: oracle output equals the hand-derived expected values
4919| Error: spawnSync python3 EPERM
4920|  ❯ runOracle tests/unit/oracle-parity.test.ts:20:18
4921|      18| function runOracle(fixtureId: string): unknown {
4922|      19|   const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
4923|      20|   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
4924|        |                  ^
4925|      21|   return JSON.parse(stdout);
4926|      22| }
4927|  ❯ tests/unit/oracle-parity.test.ts:45:14
4928| 
4929| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/16]⎯
4930| 
4931|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > is deterministic: repeated oracle runs are byte-identical
4932| Error: spawnSync python3 EPERM
4933|  ❯ tests/unit/oracle-parity.test.ts:51:19
4934|      49|   it('is deterministic: repeated oracle runs are byte-identical', () =…
4935|      50|     const dir = join(process.cwd(), 'tests', 'fixtures', 'AA-05');
4936|      51|     const first = execFileSync('python3', [ORACLE, dir], { encoding: '…
4937|        |                   ^
4938|      52|     const second = execFileSync('python3', [ORACLE, dir], { encoding: …
4939|      53|     expect(second).toBe(first);
4940| 
4941| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/16]⎯
4942| 
4943|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > aggregates AA-07 sessions by timestamp order when intraday rows are shuffled
4944| Error: spawnSync python3 EPERM
4945|  ❯ runOracleOnIntraday tests/unit/oracle-parity.test.ts:65:22
4946|      63|       copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.…
4947|      64|       writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
4948|      65|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4949|        |                      ^
4950|      66|       return JSON.parse(stdout) as { sessions: unknown };
4951|      67|     } finally {
4952|  ❯ tests/unit/oracle-parity.test.ts:88:12
4953| 
4954| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/16]⎯
4955| 
4956|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > orders bars by actual instant across differing UTC offsets
4957| Error: spawnSync python3 EPERM
4958|  ❯ runOracleOnIntraday tests/unit/oracle-parity.test.ts:65:22
4959|      63|       copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.…
4960|      64|       writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
4961|      65|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4962|        |                      ^
4963|      66|       return JSON.parse(stdout) as { sessions: unknown };
4964|      67|     } finally {
4965|  ❯ tests/unit/oracle-parity.test.ts:104:12
4966| 
4967| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/16]⎯
4968| 
4969|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > keeps file order for bars sharing the same instant
4970| Error: spawnSync python3 EPERM
4971|  ❯ runOracleOnIntraday tests/unit/oracle-parity.test.ts:65:22
4972|      63|       copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.…
4973|      64|       writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
4974|      65|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4975|        |                      ^
4976|      66|       return JSON.parse(stdout) as { sessions: unknown };
4977|      67|     } finally {
4978|  ❯ tests/unit/oracle-parity.test.ts:111:21
4979| 
4980| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/16]⎯
4981| 
4982|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > orders sub-millisecond bars by instant in TS and oracle alike (R-10)
4983| Error: spawnSync python3 EPERM
4984|  ❯ runOracleOnIntraday tests/unit/oracle-parity.test.ts:65:22
4985|      63|       copyFileSync(join(sourceDir, 'actions.csv'), join(dir, 'actions.…
4986|      64|       writeFileSync(join(dir, 'intraday.csv'), intradayCsv);
4987|      65|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
4988|        |                      ^
4989|      66|       return JSON.parse(stdout) as { sessions: unknown };
4990|      67|     } finally {
4991|  ❯ tests/unit/oracle-parity.test.ts:130:20
4992| 
4993| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/16]⎯
4994| 
4995|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle
4996| Error: spawnSync python3 EPERM
4997|  ❯ runOracleOnCsvs tests/unit/oracle-parity.test.ts:157:22
4998|     155|     try {
4999|     156|       for (const [name, text] of Object.entries(files)) writeFileSync(…
5000|     157|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
5001|        |                      ^
5002|     158|       return JSON.parse(stdout) as Record<string, any>;
5003|     159|     } finally {
5004|  ❯ tests/unit/oracle-parity.test.ts:183:20
5005| 
5006| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/16]⎯
5007| 
5008|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS
5009| Error: spawnSync python3 EPERM
5010|  ❯ runOracleOnCsvs tests/unit/oracle-parity.test.ts:157:22
5011|     155|     try {
5012|     156|       for (const [name, text] of Object.entries(files)) writeFileSync(…
5013|     157|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
5014|        |                      ^
5015|     158|       return JSON.parse(stdout) as Record<string, any>;
5016|     159|     } finally {
5017|  ❯ tests/unit/oracle-parity.test.ts:204:20
5018| 
5019| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/16]⎯
5020| 
5021|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 missing-amount chain break and AdjClose-independent theory chain agree
5022| Error: spawnSync python3 EPERM
5023|  ❯ runOracleOnCsvs tests/unit/oracle-parity.test.ts:157:22
5024|     155|     try {
5025|     156|       for (const [name, text] of Object.entries(files)) writeFileSync(…
5026|     157|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
5027|        |                      ^
5028|     158|       return JSON.parse(stdout) as Record<string, any>;
5029|     159|     } finally {
5030|  ❯ tests/unit/oracle-parity.test.ts:238:20
5031| 
5032| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/16]⎯
5033| 
5034|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > N-09 same-day multi-split: oracle accumulates both factors without crashing
5035| Error: spawnSync python3 EPERM
5036|  ❯ runOracleOnCsvs tests/unit/oracle-parity.test.ts:157:22
5037|     155|     try {
5038|     156|       for (const [name, text] of Object.entries(files)) writeFileSync(…
5039|     157|       const stdout = execFileSync('python3', [ORACLE, dir], { encoding…
5040|        |                      ^
5041|     158|       return JSON.parse(stdout) as Record<string, any>;
5042|     159|     } finally {
5043|  ❯ tests/unit/oracle-parity.test.ts:291:20
5044| 
5045| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/16]⎯
5046| 
5047|  FAIL  tests/unit/oracle-parity.test.ts > independent Python oracle parity (T003) > never confirms a split without an action record (AA-03 guard)
5048| Error: spawnSync python3 EPERM
5049|  ❯ runOracle tests/unit/oracle-parity.test.ts:20:18
5050|      18| function runOracle(fixtureId: string): unknown {
5051|      19|   const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
5052|      20|   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
5053|        |                  ^
5054|      21|   return JSON.parse(stdout);
5055|      22| }
5056|  ❯ tests/unit/oracle-parity.test.ts:306:20
5057| 
5058| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/16]⎯
5059| 
5060|  FAIL  tests/unit/split-audit.test.ts > split event checks against fixtures and oracle (T005) > matches oracle cumulative factors across multiple events
5061| Error: spawnSync python3 EPERM
5062|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
5063|      51|
5064|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
5065|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
5066|        |                  ^
5067|      54|   return JSON.parse(stdout) as Record<string, unknown>;
5068|      55| }
5069|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
5070|  ❯ tests/unit/split-audit.test.ts:229:20
5071| 
5072| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/16]⎯
5073| 
5074|  FAIL  tests/unit/split-audit.test.ts > split event checks against fixtures and oracle (T005) > accumulates split factors per symbol in line with the oracle (R-18)
5075| Error: spawnSync python3 EPERM
5076|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
5077|      51|
5078|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
5079|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
5080|        |                  ^
5081|      54|   return JSON.parse(stdout) as Record<string, unknown>;
5082|      55| }
5083|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
5084|  ❯ tests/unit/split-audit.test.ts:298:20
5085| 
5086| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/16]⎯
5087| 
5088|  FAIL  tests/unit/split-audit.test.ts > split event checks against fixtures and oracle (T005) > matches the oracle on a reverse split
5089| Error: spawnSync python3 EPERM
5090|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
5091|      51|
5092|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
5093|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
5094|        |                  ^
5095|      54|   return JSON.parse(stdout) as Record<string, unknown>;
5096|      55| }
5097|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
5098|  ❯ tests/unit/split-audit.test.ts:330:20
5099| 
5100| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/16]⎯
5101| 
5102|  FAIL  tests/unit/split-hypothesis.test.ts > split-like hypotheses (T006) > chooses the jump candidate from the window median, in line with the oracle (R-18)
5103| Error: spawnSync python3 EPERM
5104|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
5105|      51|
5106|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
5107|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
5108|        |                  ^
5109|      54|   return JSON.parse(stdout) as Record<string, unknown>;
5110|      55| }
5111|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
5112|  ❯ tests/unit/split-hypothesis.test.ts:90:20
5113| 
5114| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯
5115| 
5116| 
5117|  Test Files  4 failed | 48 passed (52)
5118|       Tests  23 failed | 571 passed (594)
5119|    Start at  09:00:27
5120|    Duration  65.23s (tests 74%, import 16%, transform 8%, worker 2%)
5121| 
5122|     Isolate  52 workers spawned · ~1.44s startup each (spawn + environment, per file)
5123|              at least ~23.60s faster with isolate: false — reuses workers across files instead of one per file
5124| 
5125| 
5126|  succeeded in 82801ms:
5127| 
5128| > actionaudit@0.1.0 typecheck
5129| > tsc --noEmit
5130| 
5131| 
5132| exec
5133| /bin/bash -lc 'git diff --check
5134| git diff --stat
5135| git show HEAD:evidence/review/repro-r10-coordinator.test.ts | cmp - tests/unit/repro-r10-coordinator.test.ts
5136| result=$?
5137| echo "HEAD-to-migrated cmp exit code $result"
5138| exit "$result"' in /home/hatch/workspace/p048-establishment-fix10
5139|  succeeded in 1702ms:
5140|  evidence/review/repro-r10-coordinator.test.ts | 300 --------------------------
5141|  evidence/review/vitest.repro-r10.config.ts    |   1 -
5142|  src/core/distribution-audit.ts                |  38 +++-
5143|  src/core/evidence.ts                          |  17 +-
5144|  src/core/split-audit.ts                       |  57 +++--
5145|  tests/unit/fix10-regressions.test.ts          | 170 +++++++++++++++
5146|  tests/unit/fix7-regressions.test.ts           |   5 +-
5147|  tests/unit/fix8-regressions.test.ts           |   9 +-
5148|  8 files changed, 257 insertions(+), 340 deletions(-)
5149| HEAD-to-migrated cmp exit code 0
5150| 
5151| exec
5152| /bin/bash -lc 'git status --short
5153| git diff -U2 -- src/core/distribution-audit.ts src/core/evidence.ts src/core/split-audit.ts' in /home/hatch/workspace/p048-establishment-fix10
5154|  succeeded in 2799ms:
5155|  D evidence/review/repro-r10-coordinator.test.ts
5156|  D evidence/review/vitest.repro-r10.config.ts
5157|  M evidence/screenshots/T012-01-aa01-split-consistent.png
5158|  M evidence/screenshots/T012-02-aa07-three-csv-session.png
5159|  M src/core/distribution-audit.ts
5160|  M src/core/evidence.ts
5161|  M src/core/split-audit.ts
5162|  M tests/unit/fix10-regressions.test.ts
5163|  M tests/unit/fix7-regressions.test.ts
5164|  M tests/unit/fix8-regressions.test.ts
5165| ?? evidence/review/fix10_2_codex_output.txt
5166| ?? tests/unit/repro-r10-coordinator.test.ts
5167| diff --git a/src/core/distribution-audit.ts b/src/core/distribution-audit.ts
5168| index 5867683..48e59b7 100644
5169| --- a/src/core/distribution-audit.ts
5170| +++ b/src/core/distribution-audit.ts
5171| @@ -178,12 +178,22 @@ function rowIdentities(rows: readonly (CorporateAction | PriceRow)[]): string {
5172|  }
5173|  
5174| +function declaredCurrencyRows(rows: readonly (CorporateAction | PriceRow)[]): string {
5175| +  return rows.filter((row) => row.currency !== undefined)
5176| +    .map((row) => `${row.sourceFile}:${row.sourceRow} (${row.currency})`).join(', ');
5177| +}
5178| +
5179|  function currencyBreakdown(rows: readonly (CorporateAction & { cashAmount: Decimal })[]): string {
5180| -  const sums = new Map<string | undefined, Decimal>();
5181| +  const sums = new Map<string, Decimal>();
5182| +  const undeclared: string[] = [];
5183|    for (const row of rows) {
5184| -    sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
5185| +    if (row.currency === undefined) {
5186| +      undeclared.push(`undeclared ${decimalToString(row.cashAmount)}`);
5187| +    } else {
5188| +      sums.set(row.currency, (sums.get(row.currency) ?? new Decimal(0)).plus(row.cashAmount));
5189| +    }
5190|    }
5191| -  const declared = [...sums.keys()].filter((currency) => currency !== undefined).sort(compareText);
5192| -  return [...declared, ...(sums.has(undefined) ? [undefined] : [])]
5193| -    .map((currency) => `${currency ?? 'undeclared'} ${decimalToString(sums.get(currency)!)}`).join(' + ');
5194| +  const declared = [...sums.keys()].sort(compareText)
5195| +    .map((currency) => `${currency} ${decimalToString(sums.get(currency)!)}`);
5196| +  return [...declared, ...undeclared].join(' + ');
5197|  }
5198|  
5199| @@ -507,4 +517,5 @@ function buildCheck(
5200|    const { declared: currencies, comparable: priceComparisonProven } = currencyBasis(universe, universeUndeclared);
5201|    const currencyConflict = currencies.size > 1;
5202| +  const conflictingRows = currencyConflict ? declaredCurrencyRows(universe) : undefined;
5203|    const clusterEvents = cluster.groups.map((entry) => {
5204|      const possibleDropped = droppedAffecting.filter(({ entry: row, certain }) =>
5205| @@ -591,8 +602,11 @@ function buildCheck(
5206|    const unknownAmount = unknownCoverage.amount;
5207|    const ordinaryCurrencyConflict = ordinaryBasis.declared.size > 1;
5208| +  const ordinaryAmountRows = includesCapitalGains
5209| +    ? [...cashCoverage.amountRows, ...capGainCoverage.amountRows]
5210| +    : cashCoverage.amountRows;
5211|    const undeclaredOrdinaryRows = rowIdentities(ordinaryBasis.undeclared);
5212|    const ordinaryUncomputableReason = ordinaryComputable ? undefined
5213|      : missingOrdinaryRows.length > 0 ? `not computable (missing amount for ${rowIdentities(missingOrdinaryRows)})`
5214| -      : ordinaryCurrencyConflict ? 'not computable (conflicting currencies)'
5215| +      : ordinaryCurrencyConflict ? `not computable (conflicting currencies: ${declaredCurrencyRows(ordinaryAmountRows)})`
5216|          : `not computable (currency not declared for ${undeclaredOrdinaryRows})`;
5217|    const ordinaryAmount = currentEvent.ordinary;
5218| @@ -676,4 +690,6 @@ function buildCheck(
5219|    }
5220|    const interpretations = buildInterpretations(clusterEvents, prevClose, mDistribution, computableKinds, !theoryBroken);
5221| +  const presentsJointEventAmount = (event: (typeof clusterEvents)[number]) =>
5222| +    !provenNegativeDates.includes(event.exDate) && event.cashCapGainComplete && event.subtractionComparable;
5223|    const commonCurrencyBasisAssumed = universeUndeclared && (
5224|      interpretations.some((item) => item.distributionAmount !== undefined || item.theoreticalMultiplier !== undefined)
5225| @@ -684,4 +700,5 @@ function buildCheck(
5226|      || (includesCapitalGains && ordinaryComputable
5227|        && cashCoverage.amountRows.length > 0 && capGainCoverage.amountRows.length > 0)
5228| +    || (joint && prevClose !== undefined && !prevClose.isZero() && clusterEvents.some(presentsJointEventAmount))
5229|    );
5230|    const outcome = distributionConclusion(
5231| @@ -884,5 +901,5 @@ function buildCheck(
5232|    if (joint && prevClose !== undefined && !prevClose.isZero()) {
5233|      const perEvent = clusterEvents.map((event) => {
5234| -      if (provenNegativeDates.includes(event.exDate) || !event.cashCapGainComplete || !event.subtractionComparable) {
5235| +      if (!presentsJointEventAmount(event)) {
5236|          return `${event.exDate}: D=unknown, multiplier=unknown`;
5237|        }
5238| @@ -905,6 +922,7 @@ function buildCheck(
5239|          : 'Dropped distribution records leave the interval incomplete.');
5240|      }
5241| -    if (currencyConflict) {
5242| +    if (conflictingRows !== undefined) {
5243|        jointLimitations.push('Conflicting currencies prevent comparing amounts with prices.');
5244| +      jointLimitations.push(`The conflicting rows are ${conflictingRows}.`);
5245|      } else if (!priceComparisonProven) {
5246|        jointLimitations.push('Undeclared currencies prevent proving a common pricing basis for amounts and prices.');
5247| @@ -1123,7 +1141,7 @@ function buildCheck(
5248|      );
5249|    }
5250| -  if (currencyConflict) {
5251| +  if (conflictingRows !== undefined) {
5252|      missingEvidence.push(
5253| -      `Conflicting currencies (${[...currencies].sort(compareText).join(', ')}) prevent comparing amounts with prices.`,
5254| +      `Conflicting currencies prevent comparing amounts with prices: ${conflictingRows}.`,
5255|      );
5256|    }
5257| diff --git a/src/core/evidence.ts b/src/core/evidence.ts
5258| index 64a2b3e..6d75828 100644
5259| --- a/src/core/evidence.ts
5260| +++ b/src/core/evidence.ts
5261| @@ -123,5 +123,5 @@ function splitCheckHypothesisText(check: SplitEventCheck): string {
5262|  
5263|  function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
5264| -  const { candidate } = hypothesis;
5265| +  const { candidate, eventDate, firstObservedDate, gapDroppedPrices } = hypothesis;
5266|    const volume = hypothesis.volumeRatio !== undefined
5267|      ? `, window-median volume ratio ${decimalToString(hypothesis.volumeRatio)}`
5268| @@ -148,9 +148,16 @@ function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
5269|    // gap dates the event earlier than the first surviving post-jump
5270|    // row, say so; the move is first observed on firstObservedDate.
5271| -  const observedNote = hypothesis.firstObservedDate !== hypothesis.eventDate
5272| -    ? ` The move is first observed on trading day ${hypothesis.firstObservedDate}; `
5273| +  let observedNote = '';
5274| +  if (firstObservedDate !== eventDate) {
5275| +    observedNote = ` The move is first observed on trading day ${firstObservedDate}; `
5276|        + 'the audit dropped price data dated in between, '
5277| -      + 'so the first day of the move cannot be proven.'
5278| -    : '';
5279| +      + 'so the first day of the move cannot be proven.';
5280| +  } else if (gapDroppedPrices?.length) {
5281| +    const definite = gapDroppedPrices.filter((row) => row.certain);
5282| +    const gapText = droppedPriceGapText(
5283| +      definite.length > 0 ? definite : gapDroppedPrices, `between the previous surviving row and ${eventDate}`,
5284| +    );
5285| +    observedNote = ` ${gapText.charAt(0).toUpperCase()}${gapText.slice(1)}, so the first day of the move cannot be proven.`;
5286| +  }
5287|    if (!hypothesis.priceCurrencyBasisProven) {
5288|      return `For ${hypothesis.symbol} on ${hypothesis.eventDate}, the close ratio across the window cannot be judged `
5289| diff --git a/src/core/split-audit.ts b/src/core/split-audit.ts
5290| index 309aa55..0827156 100644
5291| --- a/src/core/split-audit.ts
5292| +++ b/src/core/split-audit.ts
5293| @@ -327,5 +327,5 @@ type GapDroppedPrice =
5294|  
5295|  function gapDroppedPriceRows(
5296| -  dropped: readonly AffectingDroppedRow[], exDate: string, firstSurvivingDate: string,
5297| +  dropped: readonly AffectingDroppedRow[], start: string, end: string, includeStart = true,
5298|  ) {
5299|    const definite: (Extract<GapDroppedPrice, { certain: true }> & { entry: DroppedRow })[] = [];
5300| @@ -337,5 +337,5 @@ function gapDroppedPriceRows(
5301|      if (!entry.reliableDate) {
5302|        possible.push({ entry, identity, certain: false });
5303| -    } else if (date !== undefined && exDate <= date && date < firstSurvivingDate) {
5304| +    } else if (date !== undefined && (date > start || (includeStart && date === start)) && date < end) {
5305|        if (certain) definite.push({ entry, date, identity, certain: true });
5306|        else possible.push({ entry, identity, certain: false });
5307| @@ -345,5 +345,7 @@ function gapDroppedPriceRows(
5308|  }
5309|  
5310| -export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
5311| +export function droppedPriceGapText(
5312| +  rows: readonly GapDroppedPrice[], between = 'between the ex-date and that row',
5313| +): string {
5314|    const definite = rows.filter((row) => row.certain).sort((a, b) => compareText(a.date, b.date));
5315|    const possible = rows.filter((row) => !row.certain);
5316| @@ -353,5 +355,5 @@ export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
5317|        `dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
5318|        + `(${definite.map(({ identity }) => identity).join(', ')}) `
5319| -      + `${definite.length === 1 ? 'falls' : 'fall'} between the ex-date and that row`,
5320| +      + `${definite.length === 1 ? 'falls' : 'fall'} ${between}`,
5321|      );
5322|    }
5323| @@ -359,5 +361,5 @@ export function droppedPriceGapText(rows: readonly GapDroppedPrice[]): string {
5324|      clauses.push(
5325|        `dropped price data with unknown attribution (${possible.map(({ identity }) => identity).join(', ')}) `
5326| -      + 'may fall between the ex-date and that row',
5327| +      + `may fall ${between}`,
5328|      );
5329|    }
5330| @@ -500,8 +502,9 @@ function checkSplitWindow(
5331|    const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
5332|    const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
5333| +  const priceNumerator = preMedianClose?.isZero() ? undefined : preMedianClose;
5334|    const price = priceCurrencyBasisProven
5335| -    ? checkSide(config.priceBasis, factor.ratio, preMedianClose, postMedianClose, config.priceTolerancePct)
5336| +    ? checkSide(config.priceBasis, factor.ratio, priceNumerator, postMedianClose, config.priceTolerancePct)
5337|      : { basis: config.priceBasis };
5338| -  const commonCurrencyBasisAssumed = price.observedRatio !== undefined
5339| +  const commonCurrencyBasisAssumed = preMedianClose !== undefined && postMedianClose !== undefined
5340|      && windowRows.every((row) => row.currency === undefined);
5341|    const volume = checkSide(
5342| @@ -595,4 +598,5 @@ function checkSplitWindow(
5343|    }
5344|    if (price.basis === 'UNKNOWN') missingEvidence.push('The price basis is undeclared.');
5345| +  if (preMedianClose?.isZero()) missingEvidence.push('A zero pre-split median close prevents computing the price ratio.');
5346|    if (postMedianClose?.isZero()) missingEvidence.push('A zero post-split median close prevents computing the price ratio.');
5347|    if (volume.basis === 'UNKNOWN') {
5348| @@ -944,4 +948,13 @@ function buildMergedHypothesis(
5349|    const commonCurrencyBasisAssumed = priceCurrencyBasisProven
5350|      && gateRows.every((row) => row.currency === undefined);
5351| +  const anchorGap = (start: string, end: string) => {
5352| +    const { definite, possible } = gapDroppedPriceRows(dropped, start, end, false);
5353| +    return {
5354| +      definite: definite.sort((a, b) => compareText(a.date, b.date)),
5355| +      possible: possible.filter(({ entry }) => !entry.reliableDate),
5356| +    };
5357| +  };
5358| +  const firstGap = anchorGap(previous.date, current.date);
5359| +  const gapDroppedPrices = [...firstGap.definite, ...firstGap.possible].map(({ entry, ...observation }) => observation);
5360|    // Fix-9 F-01: a certain price row dropped inside the first anchor
5361|    // gap (between the last pre-jump row and the first post-jump row)
5362| @@ -953,12 +966,5 @@ function buildMergedHypothesis(
5363|    // discloses the difference. Rows dropped for unusable values carry
5364|    // no observation to date a leg to and do not shift the event date.
5365| -  const gapDroppedDates = dropped
5366| -    .filter(({ entry, certain }) =>
5367| -      certain && entry.role === 'prices' && entry.code === 'CURRENCY_CONFLICT'
5368| -      && entry.reliableDate && entry.date !== undefined
5369| -      && entry.date > previous.date && entry.date < current.date)
5370| -    .map(({ entry }) => entry.date!)
5371| -    .sort();
5372| -  const eventDate = gapDroppedDates[0] ?? current.date;
5373| +  const eventDate = firstGap.definite.find(({ entry }) => entry.code === 'CURRENCY_CONFLICT')?.date ?? current.date;
5374|  
5375|    // The scan locates potentially relevant windows by their raw close values.
5376| @@ -1013,11 +1019,23 @@ function buildMergedHypothesis(
5377|    if (priceCurrencyBasisProven && cluster.length > 1) {
5378|      for (const anchor of cluster) {
5379| +      const previousRow = rows[anchor.index - 1]!;
5380| +      const anchorRow = rows[anchor.index]!;
5381| +      const { definite, possible } = anchor === first ? firstGap : anchorGap(previousRow.date, anchorRow.date);
5382| +      const mergeNote = 'split-like jumps within one window are reported as one hypothesis (combined window ratio above).';
5383| +      const ratioInto = `Close ratio into ${anchorRow.date} from the previous surviving row dated ${previousRow.date}`;
5384| +      let explanation = `Single-day close ratio into ${anchorRow.date}; adjacent ${mergeNote}`;
5385| +      if (definite.length > 0) {
5386| +        explanation = `${ratioInto}, spanning dropped price data dated ${definite.map(({ date }) => date).join(', ')} `
5387| +          + `(${definite.map(({ identity }) => identity).join(', ')}); adjacent ${mergeNote}`;
5388| +      } else if (possible.length > 0) {
5389| +        explanation = `${ratioInto}; dropped price data with unknown attribution `
5390| +          + `(${possible.map(({ identity }) => identity).join(', ')}) may fall in this gap. `
5391| +          + `Adjacent ${mergeNote}`;
5392| +      }
5393|        supportingEvidence.push({
5394|          formulaId: 'SPLIT.HYPOTHESIS.SINGLE_DAY_RATIO',
5395|          observed: decimalToString(anchor.singleDayRatio),
5396| -        rowRefs: [rowRef(rows[anchor.index - 1]!), rowRef(rows[anchor.index]!)],
5397| -        explanation:
5398| -          `Single-day close ratio into ${rows[anchor.index]!.date}; adjacent split-like jumps `
5399| -          + 'within one window are reported as one hypothesis (combined window ratio above).',
5400| +        rowRefs: [rowRef(previousRow), rowRef(anchorRow)],
5401| +        explanation,
5402|        });
5403|      }
5404| @@ -1246,4 +1264,5 @@ function buildMergedHypothesis(
5405|      eventDate,
5406|      firstObservedDate: current.date,
5407| +    ...(gapDroppedPrices.length > 0 ? { gapDroppedPrices } : {}),
5408|      fromDate: previous.date,
5409|      candidate: windowCandidate.factor,
5410| 
5411|  succeeded in 58415ms:
5412| 
5413| > actionaudit@0.1.0 test
5414| > vitest run
5415| 
5416| 
5417|  RUN  v5.1.2 /home/hatch/workspace/p048-establishment-fix10
5418| 
5419| 
5420|  Test Files  52 passed (52)
5421|       Tests  594 passed (594)
5422|    Start at  09:01:18
5423|    Duration  52.69s (tests 76%, import 13%, transform 9%, worker 2%)
5424| 
5425|     Isolate  52 workers spawned · ~921ms startup each (spawn + environment, per file)
5426|              at least ~15.05s faster with isolate: false — reuses workers across files instead of one per file
5427| 
5428| 
5429| codex
5430| All 594 unit tests passed, including the 15 migrated repro tests, and all eight fixture oracle comparisons passed. Playwright is still running. It rewrites tracked screenshots during the gate, so I’ll restore those once it finishes.
5431| exec
5432| /bin/bash -lc "rg -n 'screenshot\\(|snapshot\\(' tests/e2e tests/privacy
5433| nl -ba tests/unit/fix8-regressions.test.ts | sed -n '167,180p'
5434| git diff --name-only -- evidence/screenshots
5435| git diff --cached --name-only" in /home/hatch/workspace/p048-establishment-fix10
5436|  succeeded in 8749ms:
5437| tests/e2e/helpers.ts:77:export async function screenshot(page: Page, name: string): Promise<void> {
5438| tests/e2e/helpers.ts:78:  await page.screenshot({ path: join(SCREENSHOTS, name), fullPage: true });
5439| tests/privacy/storage.spec.ts:24:  await screenshot(page, 'T012-privacy-storage.png');
5440| tests/privacy/network.spec.ts:49:  await screenshot(page, 'T012-privacy-network.png');
5441| tests/privacy/perf.spec.ts:109:  await screenshot(page, 'T012-perf-50000-daily.png');
5442| tests/privacy/perf.spec.ts:126:  await screenshot(page, 'T012-perf-250000-intraday.png');
5443| tests/e2e/audit-flow.spec.ts:40:    await screenshot(page, 'T012-01-aa01-split-consistent.png');
5444| tests/e2e/audit-flow.spec.ts:53:    await screenshot(page, 'T012-02-aa07-three-csv-session.png');
5445| tests/e2e/audit-flow.spec.ts:63:    await screenshot(page, 'T012-03a-aa05-unknown-indeterminate.png');
5446| tests/e2e/audit-flow.spec.ts:71:    await screenshot(page, 'T012-03b-aa05-ordinary-consistent.png');
5447| tests/e2e/audit-flow.spec.ts:98:    await screenshot(page, 'T012-04a-progress.png');
5448| tests/e2e/audit-flow.spec.ts:101:    await screenshot(page, 'T012-04b-progress-done.png');
5449| tests/e2e/audit-flow.spec.ts:117:    await screenshot(page, 'T012-05-evidence-inspector.png');
5450| tests/e2e/audit-flow.spec.ts:162:    await screenshot(page, 'T012-06-exports.png');
5451| tests/e2e/audit-flow.spec.ts:190:    await screenshot(page, 'T012-07-rerun-latest-wins.png');
5452| tests/e2e/audit-flow.spec.ts:201:    await screenshot(page, 'T012-08-aa08-session-indeterminate.png');
5453| tests/e2e/audit-flow.spec.ts:228:    await screenshot(page, 'T013-09-cancel-rerun-last-wins.png');
5454| tests/e2e/audit-flow.spec.ts:250:    await screenshot(page, 'T013-10-import-race-manifest.png');
5455| tests/e2e/audit-flow.spec.ts:288:    await screenshot(page, 'FIX2-11-demo-race.png');
5456| tests/e2e/audit-flow.spec.ts:325:    await screenshot(page, 'FIX2-12-findings-count.png');
5457|    167	
5458|    168	    expect(finding.status).toBe('INDETERMINATE');
5459|    169	    expect(evidence(finding, 'DIST.FIELD_SEMANTICS_CONTRADICTION')?.observed)
5460|    170	      .toBe('cashDividend=2, capitalGain=3, derivedOrdinary=-1');
5461|    171	    expect(evidence(finding, 'DIST.INTERVAL_JOINT')?.observed)
5462|    172	      .toBe('2026-03-10: D=unknown, multiplier=unknown; 2026-03-11: D=4, multiplier=unknown');
5463|    173	    expect(finding.missingEvidence).toContain(
5464|    174	      'Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), '
5465|    175	      + 'actions:actions.csv:3 (EUR), actions:actions.csv:4 (EUR), prices:prices.csv:2 (USD), prices:prices.csv:3 (USD).',
5466|    176	    );
5467|    177	    expectWithheldMultiplier(finding);
5468|    178	  });
5469|    179	
5470|    180	  it('keeps internally comparable joint amounts and withholds partial amounts and multipliers', async () => {
5471| evidence/screenshots/T012-01-aa01-split-consistent.png
5472| evidence/screenshots/T012-02-aa07-three-csv-session.png
5473| evidence/screenshots/T012-03a-aa05-unknown-indeterminate.png
5474| evidence/screenshots/T012-03b-aa05-ordinary-consistent.png
5475| evidence/screenshots/T012-04b-progress-done.png
5476| evidence/screenshots/T012-05-evidence-inspector.png
5477| evidence/screenshots/T012-06-exports.png
5478| evidence/screenshots/T012-07-rerun-latest-wins.png
5479| evidence/screenshots/T012-08-aa08-session-indeterminate.png
5480| evidence/screenshots/T013-09-cancel-rerun-last-wins.png
5481| evidence/screenshots/T013-10-import-race-manifest.png
5482| 
5483|  succeeded in 87556ms:
5484| 
5485| > actionaudit@0.1.0 test:e2e
5486| > playwright test
5487| 
5488| [WebServer] (node:67663) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
5489| [WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
5490| [WebServer] (node:67738) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
5491| [WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
5492| 
5493| Running 18 tests using 1 worker
5494| 
5495| (node:67794) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
5496| (Use `node --trace-warnings ...` to show where the warning was created)
5497|   ✓   1 tests/e2e/audit-flow.spec.ts:32:3 › ActionAudit main path (Plan §6.3) › flow 1: load AA-01 and see a CONSISTENT split finding (6.3s)
5498|   ✓   2 tests/e2e/audit-flow.spec.ts:43:3 › ActionAudit main path (Plan §6.3) › flow 2: import all three CSV kinds (AA-07) and see a SESSION finding (5.4s)
5499|   ✓   3 tests/e2e/audit-flow.spec.ts:56:3 › ActionAudit main path (Plan §6.3) › flow 3: change the declared profile (AA-05) and the conclusion changes (4.4s)
5500|   ✓   4 tests/e2e/audit-flow.spec.ts:74:3 › ActionAudit main path (Plan §6.3) › flow 4: running the audit shows progress, then results replace it (4.0s)
5501|   ✓   5 tests/e2e/audit-flow.spec.ts:104:3 › ActionAudit main path (Plan §6.3) › flow 5: clicking a finding shows supporting and counter evidence with file:row (1.1s)
5502|   ✓   6 tests/e2e/audit-flow.spec.ts:120:3 › ActionAudit main path (Plan §6.3) › flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header (2.7s)
5503|   ✓   7 tests/e2e/audit-flow.spec.ts:165:3 › ActionAudit main path (Plan §6.3) › flow 7: re-runs show the latest run only (stale requestId never wins) (1.4s)
5504|   ✓   8 tests/e2e/audit-flow.spec.ts:193:3 › ActionAudit main path (Plan §6.3) › flow 8: unknown session label shows INDETERMINATE (AA-08) (1.1s)
5505|   ✓   9 tests/e2e/audit-flow.spec.ts:207:3 › ActionAudit main path (Plan §6.3) › flow 9: cancel during read, re-run with another profile — last run wins (2.9s)
5506|   ✓  10 tests/e2e/audit-flow.spec.ts:234:3 › ActionAudit main path (Plan §6.3) › flow 10: import race — large then small file, manifest keeps both (1.6s)
5507|   ✓  11 tests/e2e/audit-flow.spec.ts:258:3 › ActionAudit main path (Plan §6.3) › flow 11: demo load and manual pick share the load generation — last selection wins (4.5s)
5508|   ✓  12 tests/e2e/audit-flow.spec.ts:293:3 › ActionAudit main path (Plan §6.3) › flow 12: findings count matches the rendered rows beyond one page (1.4s)
5509|   ✓  13 tests/privacy/network.spec.ts:19:1 › privacy: full audit + exports make zero external requests (1.0s)
5510|   ✓  14 tests/privacy/network.spec.ts:71:1 › privacy: exported HTML opened via file:// makes zero network requests (2.8s)
5511| (node:68756) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
5512| (Use `node --trace-warnings ...` to show where the warning was created)
5513|   ✓  15 tests/privacy/perf.spec.ts:99:1 › perf: 50,000 daily rows audit within 5s (4.1s)
5514|   ✓  16 tests/privacy/perf.spec.ts:113:1 › perf: 250,000 intraday rows audit within 8s (18.3s)
5515|   ✓  17 tests/privacy/storage.spec.ts:17:1 › privacy: audit leaves browser storage empty (1.3s)
5516| (node:68925) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
5517| (Use `node --trace-warnings ...` to show where the warning was created)
5518|   ✓  18 tests/privacy/storage.spec.ts:56:1 › privacy: no storage/telemetry literals in src or dist (936ms)
5519| 
5520|   18 passed (1.3m)
5521| 
5522| exec
5523| /bin/bash -lc "git diff --name-only -z -- evidence/screenshots |
5524| while IFS= read -r -d '' screenshot; do
5525|   git show \":"'$screenshot" > "$screenshot" || exit 1
5526| done
5527| git status --short
5528| git diff --check
5529| git show HEAD:evidence/review/repro-r10-coordinator.test.ts | cmp - tests/unit/repro-r10-coordinator.test.ts
5530| result=$?
5531| echo "final migrated repro cmp exit code $result"
5532| exit "$result"' in /home/hatch/workspace/p048-establishment-fix10
5533|  succeeded in 3540ms:
5534|  D evidence/review/repro-r10-coordinator.test.ts
5535|  D evidence/review/vitest.repro-r10.config.ts
5536|  M evidence/test_logs/T012-network.txt
5537|  M evidence/test_logs/T012-perf.txt
5538|  M evidence/test_logs/T013-export-file-check.html
5539|  M src/core/distribution-audit.ts
5540|  M src/core/evidence.ts
5541|  M src/core/split-audit.ts
5542|  M tests/unit/fix10-regressions.test.ts
5543|  M tests/unit/fix7-regressions.test.ts
5544|  M tests/unit/fix8-regressions.test.ts
5545| ?? evidence/review/fix10_2_codex_output.txt
5546| ?? tests/unit/repro-r10-coordinator.test.ts
5547| final migrated repro cmp exit code 0
5548| 
5549| exec
5550| /bin/bash -lc "git diff --name-only -z -- evidence/test_logs |
5551| while IFS= read -r -d '' log; do
5552|   git show \":"'$log" > "$log" || exit 1
5553| done
5554| git status --short
5555| git diff --check && git diff --quiet -- tests/fixtures evidence/screenshots evidence/test_logs' in /home/hatch/workspace/p048-establishment-fix10
5556|  succeeded in 277ms:
5557|  D evidence/review/repro-r10-coordinator.test.ts
5558|  D evidence/review/vitest.repro-r10.config.ts
5559|  M src/core/distribution-audit.ts
5560|  M src/core/evidence.ts
5561|  M src/core/split-audit.ts
5562|  M tests/unit/fix10-regressions.test.ts
5563|  M tests/unit/fix7-regressions.test.ts
5564|  M tests/unit/fix8-regressions.test.ts
5565| ?? evidence/review/fix10_2_codex_output.txt
5566| ?? tests/unit/repro-r10-coordinator.test.ts
5567| 
5568| codex
5569| Implemented fix10-2 for E-03 through E-07 and left the changes unstaged and uncommitted. The audit now discloses common-currency reliance when it presents joint per-event calculations or split medians, identifies rows in currency conflicts, lists undeclared amounts individually, withholds the split price ratio for a zero pre-split median, and qualifies merged ratios that span dropped price data.
5570| 
5571| The coordinator repro went from **9 passed / 6 failed** at baseline to **15 passed / 0 failed** before migration. `cmp` against the pre-move copy exited **0**, confirming the migrated file is byte-identical.
5572| 
5573| ### Gates
5574| 
5575| | Gate | Exit code | Result |
5576| |---|---:|---|
5577| | `npx vitest run --config evidence/review/vitest.repro-r10.config.ts` | 0 | 15 passed, 0 failed before migration |
5578| | `npm run typecheck` | 0 | No type errors |
5579| | `npm test` | 0 | 594 passed, 0 failed across 52 files, including the 15 migrated tests |
5580| | `npm run build` | 0 | 42 modules transformed |
5581| | `npm run verify:fixtures` | 0 | 53 checks passed, including all 8 AA oracle comparisons |
5582| | `npm run test:e2e` | 0 | 18 passed, 0 failed |
5583| | `node scripts/verify-privacy.mjs` | 0 | 11 checks passed across 27 files |
5584| 
5585| The initial sandboxed runs exited 1 for unit tests, fixture verification, and E2E. Python output capture blocked 23 unit tests and 8 fixture oracle checks, and the local preview server could not start. The retries passed with local subprocess and loopback access. I restored the tracked screenshots and test logs generated by Playwright. AA fixture expectations were untouched.
5586| 
5587| ### Files changed
5588| 
5589| - `src/core/distribution-audit.ts`
5590| - `src/core/split-audit.ts`
5591| - `src/core/evidence.ts`
5592| - `tests/unit/fix10-regressions.test.ts` — appended 15 regression cases
5593| - `tests/unit/fix7-regressions.test.ts`
5594| - `tests/unit/fix8-regressions.test.ts`
5595| - `evidence/review/repro-r10-coordinator.test.ts` → `tests/unit/repro-r10-coordinator.test.ts`
5596| - `evidence/review/vitest.repro-r10.config.ts` — deleted
5597| 
5598| ### Assertion rewrites
5599| 
5600| | File and line | Old → new |
5601| |---|---|
5602| | `tests/unit/fix7-regressions.test.ts:69` | `ordinary not computable (conflicting currencies)` → `ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` |
5603| | `tests/unit/fix7-regressions.test.ts:73` | `ordinary=not computable (conflicting currencies)` → `ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` within the full-string assertion |
5604| | `tests/unit/fix8-regressions.test.ts:139` | `ordinary=not computable (conflicting currencies)` → `ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` |
5605| | `tests/unit/fix8-regressions.test.ts:140` | `ordinary not computable (conflicting currencies)` → `ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` |
5606| | `tests/unit/fix8-regressions.test.ts:173` | `Conflicting currencies (EUR, USD) prevent comparing amounts with prices.` → `Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), actions:actions.csv:3 (EUR), actions:actions.csv:4 (EUR), prices:prices.csv:2 (USD), prices:prices.csv:3 (USD).` |
5607| tokens used
5608| 86,872
5609| Implemented fix10-2 for E-03 through E-07 and left the changes unstaged and uncommitted. The audit now discloses common-currency reliance when it presents joint per-event calculations or split medians, identifies rows in currency conflicts, lists undeclared amounts individually, withholds the split price ratio for a zero pre-split median, and qualifies merged ratios that span dropped price data.
5610| 
5611| The coordinator repro went from **9 passed / 6 failed** at baseline to **15 passed / 0 failed** before migration. `cmp` against the pre-move copy exited **0**, confirming the migrated file is byte-identical.
5612| 
5613| ### Gates
5614| 
5615| | Gate | Exit code | Result |
5616| |---|---:|---|
5617| | `npx vitest run --config evidence/review/vitest.repro-r10.config.ts` | 0 | 15 passed, 0 failed before migration |
5618| | `npm run typecheck` | 0 | No type errors |
5619| | `npm test` | 0 | 594 passed, 0 failed across 52 files, including the 15 migrated tests |
5620| | `npm run build` | 0 | 42 modules transformed |
5621| | `npm run verify:fixtures` | 0 | 53 checks passed, including all 8 AA oracle comparisons |
5622| | `npm run test:e2e` | 0 | 18 passed, 0 failed |
5623| | `node scripts/verify-privacy.mjs` | 0 | 11 checks passed across 27 files |
5624| 
5625| The initial sandboxed runs exited 1 for unit tests, fixture verification, and E2E. Python output capture blocked 23 unit tests and 8 fixture oracle checks, and the local preview server could not start. The retries passed with local subprocess and loopback access. I restored the tracked screenshots and test logs generated by Playwright. AA fixture expectations were untouched.
5626| 
5627| ### Files changed
5628| 
5629| - `src/core/distribution-audit.ts`
5630| - `src/core/split-audit.ts`
5631| - `src/core/evidence.ts`
5632| - `tests/unit/fix10-regressions.test.ts` — appended 15 regression cases
5633| - `tests/unit/fix7-regressions.test.ts`
5634| - `tests/unit/fix8-regressions.test.ts`
5635| - `evidence/review/repro-r10-coordinator.test.ts` → `tests/unit/repro-r10-coordinator.test.ts`
5636| - `evidence/review/vitest.repro-r10.config.ts` — deleted
5637| 
5638| ### Assertion rewrites
5639| 
5640| | File and line | Old → new |
5641| |---|---|
5642| | `tests/unit/fix7-regressions.test.ts:69` | `ordinary not computable (conflicting currencies)` → `ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` |
5643| | `tests/unit/fix7-regressions.test.ts:73` | `ordinary=not computable (conflicting currencies)` → `ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` within the full-string assertion |
5644| | `tests/unit/fix8-regressions.test.ts:139` | `ordinary=not computable (conflicting currencies)` → `ordinary=not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` |
5645| | `tests/unit/fix8-regressions.test.ts:140` | `ordinary not computable (conflicting currencies)` → `ordinary not computable (conflicting currencies: actions:actions.csv:2 (USD), actions:actions.csv:3 (EUR))` |
5646| | `tests/unit/fix8-regressions.test.ts:173` | `Conflicting currencies (EUR, USD) prevent comparing amounts with prices.` → `Conflicting currencies prevent comparing amounts with prices: actions:actions.csv:2 (EUR), actions:actions.csv:3 (EUR), actions:actions.csv:4 (EUR), prices:prices.csv:2 (USD), prices:prices.csv:3 (USD).` |
````

