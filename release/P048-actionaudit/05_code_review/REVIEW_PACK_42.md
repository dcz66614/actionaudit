## evidence/review/astra_output_round6.txt (part 4/5)
SHA-256: 92ee87b5161d39af104438f38af14aae89161abdfe1714b57ca60e26492fa719
Bytes: 413448
Lines: 6320
Part: 4/5, lines 3886-5428

````text
3886|     // is therefore rejected as TOO_MANY_ROWS with a capped,
3887|     // disclosed count; the structure defect is not separately
3888|     // reported. The L-04 contract (no silent truncation) is met
3889|     // via disclosure; this probe pins that contract.
3890|   prices: 0,
3891|   actions: 1,
3892|   intraday: 2,
3893| };
3894| 
3895| function compareText(a: string, b: string): number {
3896|   if (a < b) return -1;
3897|   return a === b ? 0 : 1;
3898| }
3899| 
3900| function firstRowRef(draft: FindingDraft): { file: string; row: number } {
3901|   return draft.supportingEvidence[0]?.rowRefs[0] ?? { file: '', row: 0 };
3902| }
3903| 
3904| /**
3905|  * Deterministic finding order: category (SPLIT, DISTRIBUTION, SESSION,
3906|  * VALIDATION), then symbol, event date, and the first supporting row
3907|  * reference; code and hypothesis break any remaining tie so identical
3908|  * inputs always serialize byte-identically.
3909|  */
3910| function compareDrafts(a: FindingDraft, b: FindingDraft): number {
3911|   const aRef = firstRowRef(a);
3912|   const bRef = firstRowRef(b);
3913|   return CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category]
3914|     || compareText(a.symbol ?? '', b.symbol ?? '')
3915|     || compareText(a.eventDate ?? '', b.eventDate ?? '')
3916|     || compareText(aRef.file, bRef.file)
3917|     || aRef.row - bRef.row
3918|     || compareText(a.code ?? '', b.code ?? '')
3919|     || compareText(a.hypothesis, b.hypothesis);
3920| }
3921|     : '';
3922|   return (
3923|     `${hypothesis.symbol} declares a ${candidate.num}:${candidate.den} split ex-date `
3924|     + `${hypothesis.eventDate}${observed}; the window-median close ratio is ${decimalToString(hypothesis.priceRatio)} `
3925|     + `(single-day ratio ${decimalToString(hypothesis.singleDayRatio)}).`
3926|   );
3927| }
3928| 
3929| function splitCheckHypothesisText(check: SplitEventCheck): string {
3930|   const { factor } = check;
3931|   const observed = check.price.observedRatio !== undefined
3932|     ? decimalToString(check.price.observedRatio)
3933|     : 'unavailable';
3934|   const expected = check.expectedPostClose !== undefined
3935|     ? `, expected post-split median close ${decimalToString(check.expectedPostClose)}`
3936|     : '';
3937|   return (
3938|     `${check.symbol} declares a ${factor.num}:${factor.den} split ex-date ${check.exDate}; `
3939|     + `the window-median close ratio is ${observed}${expected}.`
3940|   );
3941| }
3942| 
3943| function splitNoRecordHypothesisText(hypothesis: SplitHypothesis): string {
3944|   const { candidate } = hypothesis;
3945|     actionRows.push(',2026-03-10,stock_split,,2,1');
3946|     const report = await runWorker('r5q8', [
3947|       { role: 'prices', fileName: 'prices.csv', text: priceRows.join('\n') },
3948|       { role: 'actions', fileName: 'actions.csv', text: actionRows.join('\n') },
3949|     ]);
3950|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
3951|     const droppedEvidence = finding.counterEvidence.find((e) => e.formulaId === 'SPLIT.DROPPED_ROWS')!;
3952|     // Both groups cite "row 22" (different files). The text must
3953|     // keep the two row-22 references distinguishable.
3954|     expect(droppedEvidence.explanation).toContain('fall in the judged window');
3955|     expect(droppedEvidence.explanation).toContain('may fall in the judged window');
3956|     const mentionsFiles = droppedEvidence.explanation.includes('prices:prices.csv')
3957|       || droppedEvidence.explanation.includes('actions:actions.csv');
3958|     expect(mentionsFiles).toBe(true);
3959|   });
3960| });
3961| 
3962| describe('R5 coordinator: rowCount reconciliation', () => {
3963|   it('Q14 usable file with swallowed lines: rowCount == parsed + dropped', () => {
3964|     const text = [PRICE_HEADER,
3965|       'X,2026-03-09,100,100,100,100,100,1',
3966|       'X,2026-03-10,50,50,50,50,50,"2',
3967| const SPLIT_ACTIONS = [ACTION_HEADER,
3968|   'X,2026-03-10,stock_split,,2,1',
3969|   'Y,2026-03-10,stock_split,,2,1',
3970| ].join('\n');
3971| 
3972| describe('R5 coordinator: alignment provability matrix', () => {
3973|   it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
3974|     const report = await runWorker('r5q1', [
3975|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,"2']) },
3976|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
3977|     ]);
3978|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
3979|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
3980|   });
3981| 
3982|   it('Q2 cells>header with quote in final present column: count unprovable, both downgrade', async () => {
3983|     const report = await runWorker('r5q2', [
3984|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(50, ['X,2026-03-10,50,50,50,50,50,50,"2']) },
3985|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
3986|     ]);
3987| 
3988| exec
3989| /bin/bash -lc "sed -n '248,287p;725,751p' src/core/distribution-audit.ts; rg -n 'ordinaryNegative|negative|contradict' src/core/distribution-audit.ts; sed -n '660,722p' src/core/split-audit.ts; rg -n 'SPLIT|cash|contradict' tests/unit/distribution-audit.test.ts|tail -15; rg -n 'SPLIT|UNKNOWN|rows' src/core/evidence.ts|tail -13; cat /tmp/r6/tests/unit/round6.test.ts|tail -12" in /home/hatch/workspace/p048-establishment-r6
3990|  succeeded in 0ms:
3991| ): ConclusionOutcome {
3992|   const byKind = (kind: DistributionInterpretationKind) =>
3993|     interpretations.find((item) => item.kind === kind)!;
3994| 
3995|   if (!computable) return { conclusion: 'INDETERMINATE' };
3996| 
3997|   if (ordinaryNegative) {
3998|     return {
3999|       conclusion: 'INDETERMINATE',
4000|       conditionalNote:
4001|         'Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than '
4002|         + 'the capital-gain total, so the derived ordinary amount would be negative: the records '
4003|         + 'contradict the declared field semantics and the distribution cannot be judged.',
4004|     };
4005|   }
4006| 
4007|   if (config.adjCloseSemantics === 'UNKNOWN') {
4008|     return {
4009|       conclusion: 'INDETERMINATE',
4010|       conditionalNote:
4011|         `Matching interpretations: ${matchingKinds(interpretations)}. `
4012|         + 'The Adj Close semantics are undeclared, so no interpretation can be '
4013|         + 'judged consistent or inconsistent.',
4014|     };
4015|   }
4016|   if (config.adjCloseSemantics === 'PROVIDER_DEFINED') {
4017|     return {
4018|       conclusion: 'INDETERMINATE',
4019|       conditionalNote:
4020|         `Matching interpretations under a total-return assumption: ${matchingKinds(interpretations)}. `
4021|         + 'Provider-defined Adj Close semantics prevent a firm conclusion.',
4022|     };
4023|   }
4024|   if (hasUnknownDistribution) {
4025|     return {
4026|       conclusion: 'INDETERMINATE',
4027|       conditionalNote:
4028|         'An unknown cash distribution is present; it is never relabelled as an '
4029|         + 'ordinary dividend, so the adjustment cannot be judged.',
4030|     };
4031|         ? 'The observed multiplier matches the ordinary-only interpretation even '
4032|           + 'though the Dividends field includes capital gains: the capital-gain '
4033|           + 'distribution is not reflected in the adjustment factor.'
4034|         : 'The observed multiplier matches the ordinary-only interpretation: the '
4035|           + 'adjustment reflects the ordinary dividend only, so the capital-gain '
4036|           + 'distribution is not reflected in the adjustment factor.',
4037|     });
4038|   }
4039|   if (counterEvidence.length === 0) {
4040|     counterEvidence.push({
4041|       formulaId: 'DIST.COUNTER_EVIDENCE_SCAN',
4042|       observed: 'none',
4043|       rowRefs: actionRefs,
4044|       explanation: 'The available multiplier comparisons yielded no counter-evidence.',
4045|     });
4046|   }
4047| 
4048|   const missingEvidence: string[] = [];
4049|   if (prevRow === undefined) {
4050|     missingEvidence.push('No price row before the ex-date provides the previous close P_prev.');
4051|   }
4052|   if (exRow === undefined) {
4053|     missingEvidence.push('No price row on or after the ex-date provides the ex-date adjustment factor.');
4054|   }
4055|   if (pricesUnavailableCode !== undefined) {
4056|     missingEvidence.push(
4057|       `The prices file is unavailable (${pricesUnavailableCode}); `
4058| 20:// negative result contradicts the declaration and stays INDETERMINATE);
4059| 247:  ordinaryNegative = false,
4060| 254:  if (ordinaryNegative) {
4061| 259:        + 'the capital-gain total, so the derived ordinary amount would be negative: the records '
4062| 260:        + 'contradict the declared field semantics and the distribution cannot be judged.',
4063| 404:  // subtracting them (a negative result means the records contradict the
4064| 426:  const ordinaryNegative = clusterEvents.some((event) => event.ordinary.lt(0));
4065| 488:  const theoryBroken = missingAmount || currencyConflict || ordinaryNegative;
4066| 493:    interpretations, config, ordinaryNegative,
4067| 638:  if (ordinaryNegative) {
4068| 649:        + 'negative, so the records contradict the declared semantics.',
4069| 816:  if (ordinaryNegative) {
4070|   prevAnchorIndex: number | undefined,
4071|   nextAnchorIndex: number | undefined,
4072|   splitExDates: readonly string[],
4073|   config: AuditConfig,
4074|   droppedPrices: readonly DroppedRow[] = [],
4075|   droppedActions: readonly DroppedRow[] = [],
4076| ): SplitHypothesis | undefined {
4077|   const previous = rows[anchor.index - 1]!;
4078|   const current = rows[anchor.index]!;
4079|   const record = anchor.record!;
4080|   let { pre, post } = anchorWindows(rows, anchor.index, anchor.index, prevAnchorIndex, nextAnchorIndex);
4081|   // Neighboring recorded splits bound the window as well (R-01).
4082|   const position = splitExDates.indexOf(record.exDate);
4083|   const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
4084|   const nextExDate = position >= 0 && position < splitExDates.length - 1
4085|     ? splitExDates[position + 1]
4086|     : undefined;
4087|   if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
4088|   if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
4089| 
4090|   const preMedianClose = medianDecimal(pre.map((row) => row.close));
4091|   const postMedianClose = medianDecimal(post.map((row) => row.close));
4092|   if (preMedianClose === undefined || postMedianClose === undefined) return undefined;
4093|   const priceRatio = ratioOrUndefined(preMedianClose, postMedianClose);
4094|   if (priceRatio === undefined) return undefined;
4095| 
4096|   const windowCandidate = selectSplitCandidate(priceRatio);
4097|   const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
4098|   const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
4099|   const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
4100|     ? ratioOrUndefined(postMedianVolume, preMedianVolume)
4101|     : undefined;
4102|   const effectiveRatio = splitFactor(record.splitNum, record.splitDen).ratio;
4103|   const volumeSupport = hypothesisVolumeSupport(volumeRatio, effectiveRatio, config);
4104| 
4105|   const check = checkSplitWindow(
4106|     { pre, post }, record, config,
4107|     affectingDroppedRows(
4108|       current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
4109|     ),
4110|   );
4111|   return {
4112|     symbol: current.symbol,
4113|     eventDate: record.exDate,
4114|     declaredExDate: record.exDate,
4115|     firstObservedDate: current.date,
4116|     fromDate: previous.date,
4117|     candidate: check.factor,
4118|     windowCandidate,
4119|     singleDayRatio: anchor.singleDayRatio,
4120|     singleDayRatios: [anchor.singleDayRatio],
4121|     priceRatio,
4122|     volumeRatio,
4123|     volumeSupport,
4124|     hasActionRecord: true,
4125|     recordExistence: 'usable',
4126|     actionRef: check.actionRef,
4127|     preRowRefs: pre.map(rowRef),
4128|     postRowRefs: post.map(rowRef),
4129|     droppedRowRefs: check.droppedRowRefs,
4130|     conclusion: check.conclusion,
4131|     supportingEvidence: check.supportingEvidence,
4132|     counterEvidence: check.counterEvidence,
4133| 261:      cashAction('2026-06-15', 'cash_dividend', '4.20', 2),
4134| 262:      cashAction('2026-06-15', 'capital_gain_distribution', '3.00', 3),
4135| 308:      prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2)], TOTAL_RETURN_ORDINARY,
4136| 322:      prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2)], TOTAL_RETURN_ORDINARY,
4137| 332:      prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2)], TOTAL_RETURN_ORDINARY,
4138| 344:      prices, [cashAction('2026-04-15', 'cash_dividend', '2.00', 2, 'EUR')], TOTAL_RETURN_ORDINARY,
4139| 356:      cashAction('2026-04-15', 'cash_dividend', '2.00', 2),
4140| 357:      cashAction('2026-04-15', 'return_of_capital', '1.00', 3),
4141| 376:      cashAction('2026-04-15', 'cash_dividend', '1.00', 2),
4142| 377:      cashAction('2026-04-15', 'cash_dividend', '1.00', 3),
4143| 397:      'symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref',
4144| 398:      'SYNTH,2026-04-15,cash_dividend,2.00,USD,,,multi',
4145| 399:      'SYNTH,2026-04-17,cash_dividend,3.00,USD,,,multi',
4146| 419:      cashAction('2026-04-15', 'cash_dividend', '2.00', 2),
4147| 420:      cashAction('2026-04-17', 'cash_dividend', '3.00', 3),
4148| 206:        'SPLIT.SUPPORTING_EVIDENCE_SCAN', 'The split factor comparisons yielded no supporting evidence.',
4149| 210:        'SPLIT.COUNTER_EVIDENCE_SCAN', 'The available factor comparisons yielded no counter-evidence.',
4150| 227:      category: 'SPLIT',
4151| 228:      code: SPLIT_LIKE_JUMP_NO_RECORD,
4152| 230:      severity: severityForStatus(hypothesis.conclusion, 'SPLIT'),
4153| 236:        'SPLIT.HYPOTHESIS.SUPPORTING_EVIDENCE_SCAN', 'The price-ratio scan yielded no supporting evidence.',
4154| 240:        'SPLIT.HYPOTHESIS.COUNTER_EVIDENCE_SCAN', 'The price-ratio scan yielded no counter-evidence.',
4155| 292:    // Fix-2 N-03: a synthetic group (all cash rows dropped) anchors its
4156| 293:    // evidence on the dropped rows, never on an empty reference list.
4157| 437: * unparseable value: bad dates, bad timestamps, ragged rows) and input
4158| 452:  'INVALID_SPLIT_RATIO',
4159| 477:  'UNKNOWN_ACTION_TYPE',
4160| 482:  'UNKNOWN_COLUMN',
4161| await go('edge',[s.replace('-10','-12'),b.replace('-10','-11'),b.replace('-10','-12')],q.map((l,i)=>i>=8?l.replaceAll('50','25'):l).join('\n'))
4162| await go('three',['','','','',u,v],q.map((l,i)=>i===5?l.slice(0,-1)+'bad':l).join('\n'),[INTRA_HEADER,'X,2026-03-09,2026-03-09T10:00:00Z,regular,100,100,100,100,1','','','','X,2026-03-09,2026-03-09T11:00:00Z,regular,100,100,100,100,bad'].join('\n'))
4163| await go('cross',['','','','',v.slice(1),v],q.map((l,i)=>i===5?l.slice(0,-1)+'bad':l).join('\n'))
4164| await go('symbols',[],[PRICE_HEADER,...Array.from({length:21},(_,i)=>q[5].replace('X','Z'+i))].join('\n'))
4165| const many=Array(10005).fill(v)
4166| await go('cap',many);await go('multi',[a,...many.slice(1)])
4167| for (const h of ['symbol,action_type','symbol,ex_date,action_type,cash_amount,split_num','"symbol"x,ex_date,action_type','"symbol'])for(const n of [1,10005]){
4168| const z=parseActionsCsv([h,...many.slice(0,n)].join('\n'),'actions:a')
4169| r[h+n]=[z.unavailableCode,z.dataRowCount,z.rows.length,z.droppedRows.length]}
4170| for(const bytes of [new Uint8Array(),new Uint8Array([255]),new Uint8Array(25*1024*1024+1)]){const z=parsePricesBytes(bytes,'prices:p');r[z.unavailableCode!]=z.dataRowCount}
4171| writeFileSync('/tmp/r6.json',JSON.stringify(r))
4172| })
4173| 
4174| exec
4175| /bin/bash -lc "sed -n '754,765p;812,824p' src/core/distribution-audit.ts; sed -n '578,613p' src/core/distribution-audit.ts; sed -n '294,314p' src/core/evidence.ts; sed -n '258,267p' src/core/evidence.ts; sed -n '263,273p' docs/DATA_DICTIONARY.md|cut -c1-155; cd /tmp/r6; sed -i \"/"'^writeFileSync/i DECLARED.dividendsFieldSemantics='"'INCLUDES_CAPITAL_GAINS'\\nconst g='X,2026-03-11,capital_gain_distribution,3,,'\\nawait go('syntheticZero',[c,g],joint);await go('positive',[v,g],joint);await go('incomplete',[t,g],joint);await go('fixed',[t.replace('bad','4'),g],joint)\" tests/unit/round6.test.ts
4176| npm test -- --no-cache round6 >/tmp/probelog; python3 - <<'PY'
4177| import json
4178| d=json.load(open('/tmp/r6.json'))
4179| for k in ['syntheticZero','positive','incomplete','fixed']:
4180|  for f in d[k]['findings']:
4181|   if f['category']=='DISTRIBUTION':
4182|    print(k,f['status'],f['hypothesis'],[e for e in f['counterEvidence'] if 'CONTRAD' in e['formulaId']],f['missingEvidence'][-1])
4183| PY" in /home/hatch/workspace/p048-establishment-r6
4184|  succeeded in 1444ms:
4185|   }
4186|   if (prevRow !== undefined && prevRow.adjClose === undefined) {
4187|     missingEvidence.push('The previous row has no Adj Close value.');
4188|   }
4189|   if (exRow !== undefined && exRow.adjClose === undefined) {
4190|     missingEvidence.push('The ex-date row has no Adj Close value.');
4191|   }
4192|   if (clusterActions.some((action) => action.cashAmount === undefined)) {
4193|     missingEvidence.push('A cash distribution record is missing its cash amount.');
4194|   }
4195|   if (dropped.length > 0) {
4196|     missingEvidence.push(
4197|       'The price basis is undeclared, so whether the distribution amounts and P_prev share a '
4198|       + 'basis cannot be verified.',
4199|     );
4200|   }
4201|   if (ordinaryNegative) {
4202|     missingEvidence.push(
4203|       'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total '
4204|       + 'at least the capital-gain total), or a corrected field-semantics declaration.',
4205|     );
4206|   }
4207|   if (hasUnknownDistribution) {
4208|     missingEvidence.push('The type of the unknown cash distribution is undeclared.');
4209|   }
4210|       explanation:
4211|         `F_prev = AdjClose/Close = ${decimalToString(fPrev)} and F_ex = ${decimalToString(fEx)}, `
4212|         + 'so m_observed = F_prev/F_ex.',
4213|     });
4214|   }
4215|   if (splitFactorProduct !== undefined && mObserved !== undefined && mDistribution !== undefined) {
4216|     supportingEvidence.push({
4217|       formulaId: 'DIST.SPLIT_FACTOR_STRIPPED',
4218|       observed: decimalToString(mDistribution),
4219|       expected: decimalToString(mObserved),
4220|       rowRefs: [...splitActionRefs, ...evidenceRefs],
4221|       explanation:
4222|         `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
4223|         + `to m_observed; stripping it gives m_dist = m_observed × ${decimalToString(splitFactorProduct)} `
4224|         + `= ${decimalToString(mDistribution)}, which is compared with the distribution multipliers.`,
4225|     });
4226|   }
4227|   if (joint && prevClose !== undefined && !prevClose.isZero()) {
4228|     const perEvent = cluster.groups.map((entry, index) => {
4229|       const amounts = clusterEvents[index]!;
4230|       const total = kindAmount('TOTAL', amounts);
4231|       const multiplier = new Decimal(1).minus(total.div(prevClose));
4232|       return `${entry.exDate}: D=${decimalToString(total)}, multiplier=${decimalToString(multiplier)}`;
4233|     });
4234|     supportingEvidence.push({
4235|       formulaId: 'DIST.INTERVAL_JOINT',
4236|       observed: perEvent.join('; '),
4237|       rowRefs: [...clusterActions.map(rowRef), ...evidenceRefs],
4238|       explanation:
4239|         `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
4240|         + 'multipliers are multiplied together and compared once with the single observed '
4241|         + 'multiplier; the interval is never counted twice.',
4242|     });
4243|   }
4244|   for (const interpretation of interpretations) {
4245|     if (!interpretation.matches || interpretation.theoreticalMultiplier === undefined) continue;
4246|     supportingEvidence: ensureEvidence(
4247|       check.supportingEvidence,
4248|       check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
4249|       'DIST.SUPPORTING_EVIDENCE_SCAN', 'The multiplier comparisons yielded no supporting evidence.',
4250|     ),
4251|     counterEvidence: ensureEvidence(
4252|       check.counterEvidence,
4253|       check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
4254|       'DIST.COUNTER_EVIDENCE_SCAN', 'The available multiplier comparisons yielded no counter-evidence.',
4255|     ),
4256|     alternatives: ensureStrings(
4257|       check.alternatives,
4258|       'The provider Adj Close semantics may differ from the declared semantics.',
4259|     ),
4260|     missingEvidence: ensureStrings(
4261|       check.missingEvidence,
4262|       'The distribution inputs and semantics declarations are complete.',
4263|     ),
4264|   }));
4265| }
4266| 
4267|   const observed = check.mObserved !== undefined
4268|     ? `observed Adj Close multiplier ${decimalToString(check.mObserved)}`
4269|     : 'no computable Adj Close multiplier';
4270|   const stripped = check.splitFactorProduct !== undefined && check.mDistribution !== undefined
4271|     ? `, distribution multiplier after stripping the in-interval split factor ${decimalToString(check.mDistribution)}`
4272|     : '';
4273|   const expected = total?.theoreticalMultiplier !== undefined
4274|     ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
4275|     : '';
4276|   const joint = check.intervalExDates.length > 1
4277| 
4278| ### Severity mapping and finding ids (T009)
4279| 
4280| | Status | Severity |
4281| | --- | --- |
4282| | `CONFIRMED_INCONSISTENCY` | `HIGH` |
4283| | `SUSPECTED_ANOMALY` | `MEDIUM` (`LOW` for `VALIDATION` warnings) |
4284| | `INDETERMINATE` | `LOW` |
4285| | `CONSISTENT` | `INFO` |
4286| 
4287| Findings are sorted by category (`SPLIT`, `DISTRIBUTION`, `SESSION`, `VALIDATION`), then symbol, event date, and the first supporting row reference (`file`
4288| syntheticZero INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [{'formulaId': 'DIST.FIELD_SEMANTICS_CONTRADICTION', 'observed': 'cashDividend=0, capitalGain=0, derivedOrdinary=0', 'rowRefs': [{'file': 'actions:a', 'row': 2}], 'explanation': 'The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.'}] Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.
4289| syntheticZero INDETERMINATE X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (ordinary -3, capital gain 3). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [{'formulaId': 'DIST.FIELD_SEMANTICS_CONTRADICTION', 'observed': 'cashDividend=0, capitalGain=3, derivedOrdinary=-3', 'rowRefs': [{'file': 'actions:a', 'row': 3}], 'explanation': 'The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.'}] Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.
4290| positive INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than the capital-gain total, so the derived ordinary amount would be negative: the records contradict the declared field semantics and the distribution cannot be judged. [{'formulaId': 'DIST.FIELD_SEMANTICS_CONTRADICTION', 'observed': 'cashDividend=2, capitalGain=0, derivedOrdinary=2', 'rowRefs': [{'file': 'actions:a', 'row': 2}], 'explanation': 'The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.'}] Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.
4291| positive INDETERMINATE X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (ordinary -3, capital gain 3). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than the capital-gain total, so the derived ordinary amount would be negative: the records contradict the declared field semantics and the distribution cannot be judged. [{'formulaId': 'DIST.FIELD_SEMANTICS_CONTRADICTION', 'observed': 'cashDividend=0, capitalGain=3, derivedOrdinary=-3', 'rowRefs': [{'file': 'actions:a', 'row': 3}], 'explanation': 'The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.'}] Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.
4292| incomplete INDETERMINATE X distribution ex-date 2026-03-11: observed Adj Close multiplier 1 (ordinary -3, capital gain 3). [{'formulaId': 'DIST.FIELD_SEMANTICS_CONTRADICTION', 'observed': 'cashDividend=0, capitalGain=3, derivedOrdinary=-3', 'rowRefs': [{'file': 'actions:a', 'row': 3}], 'explanation': 'The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.'}] Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.
4293| fixed CONFIRMED_INCONSISTENCY X distribution ex-date 2026-03-11: observed Adj Close multiplier 1, total-distribution expectation 0.96 (ordinary 1, capital gain 3). [] The distribution inputs and semantics declarations are complete.
4294| 
4295| exec
4296| /bin/bash -lc "python3 - <<'PY'
4297| import json
4298| d=json.load(open('/tmp/r6.json'))
4299| for k in ['other','knownOnly','both','rich','three','symbols','cap']:
4300|  print(k)
4301|  for f in d[k]['findings']:
4302|   if f['category']=='VALIDATION':continue
4303|   for e in f['supportingEvidence']+f['counterEvidence']:
4304|    if e['formulaId'] in ['DIST.INTERVAL_JOINT','SPLIT.DROPPED_ROWS','DIST.ACTION_RECORD']:print(e)
4305|  print(d[k]['limitations'][6:])
4306| PY
4307| rg -n 'evidenceRefs|joint|cumulative' src/core/distribution-audit.ts|head -20; cat /tmp/probelog|tail -7; grep -n 'Q10\\|Q2 joint' /tmp/suite|cut -c1-145; sed -n '294,309p' tests/unit/fix4-regressions.test.ts; sed -n '176,190p' tests/unit/repro-r5-astra.test.ts" in /home/hatch/workspace/p048-establishment-r6
4308|  succeeded in 125ms:
4309| other
4310| {'formulaId': 'SPLIT.DROPPED_ROWS', 'observed': 'UNKNOWN_ACTION_TYPE at actions:a:2', 'rowRefs': [{'file': 'actions:a', 'row': 2}], 'explanation': '1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.'}
4311| {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'amounts unknown (no usable cash distribution record)', 'rowRefs': [{'file': 'actions:a', 'row': 2}, {'file': 'actions:a', 'row': 3}], 'explanation': 'No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.'}
4312| {'formulaId': 'DIST.INTERVAL_JOINT', 'observed': '2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1', 'rowRefs': [{'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 3}], 'explanation': 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.'}
4313| {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'amounts unknown (no usable cash distribution record)', 'rowRefs': [{'file': 'actions:a', 'row': 2}, {'file': 'actions:a', 'row': 3}], 'explanation': 'Every cash distribution record for 2026-03-11 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.'}
4314| {'formulaId': 'DIST.INTERVAL_JOINT', 'observed': '2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1', 'rowRefs': [{'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 3}], 'explanation': 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.'}
4315| ['No intraday file was provided; session checks could not be performed.', 'File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.']
4316| knownOnly
4317| {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)', 'rowRefs': [{'file': 'actions:a', 'row': 2}], 'explanation': 'Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.'}
4318| {'formulaId': 'DIST.INTERVAL_JOINT', 'observed': '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1', 'rowRefs': [{'file': 'actions:a', 'row': 2}, {'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 3}], 'explanation': 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.'}
4319| {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'amounts unknown (no usable cash distribution record)', 'rowRefs': [{'file': 'actions:a', 'row': 3}], 'explanation': 'Every cash distribution record for 2026-03-11 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown.'}
4320| {'formulaId': 'DIST.INTERVAL_JOINT', 'observed': '2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1', 'rowRefs': [{'file': 'actions:a', 'row': 2}, {'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 3}], 'explanation': 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.'}
4321| ['No intraday file was provided; session checks could not be performed.', 'File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.']
4322| both
4323| {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'amounts unknown (no usable cash distribution record)', 'rowRefs': [{'file': 'actions:a', 'row': 2}, {'file': 'actions:a', 'row': 3}], 'explanation': 'Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. All amounts are unknown.'}
4324| {'formulaId': 'DIST.INTERVAL_JOINT', 'observed': '2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1', 'rowRefs': [{'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 3}], 'explanation': 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.'}
4325| {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'amounts unknown (no usable cash distribution record)', 'rowRefs': [{'file': 'actions:a', 'row': 2}, {'file': 'actions:a', 'row': 3}], 'explanation': 'Every cash distribution record for 2026-03-11 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-11; whether they belong to this symbol and date cannot be proven. All amounts are unknown.'}
4326| {'formulaId': 'DIST.INTERVAL_JOINT', 'observed': '2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1', 'rowRefs': [{'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 3}], 'explanation': 'Ex-dates 2026-03-10, 2026-03-11 share one observation interval, so their multipliers are multiplied together and compared once with the single observed multiplier; the interval is never counted twice.'}
4327| ['No intraday file was provided; session checks could not be performed.', 'File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.']
4328| rich
4329| {'formulaId': 'SPLIT.DROPPED_ROWS', 'observed': 'UNKNOWN_ACTION_TYPE at actions:a:5; INVALID_SPLIT_RATIO at actions:a:2', 'rowRefs': [{'file': 'actions:a', 'row': 5}, {'file': 'actions:a', 'row': 2}], 'explanation': '2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.'}
4330| {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'amounts unknown (no usable cash distribution record)', 'rowRefs': [{'file': 'actions:a', 'row': 3}, {'file': 'actions:a', 'row': 5}, {'file': 'actions:a', 'row': 4}], 'explanation': 'Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. Additional dropped row(s) with unknown type may also involve a cash distribution. All amounts are unknown.'}
4331| ['No intraday file was provided; session checks could not be performed.', 'File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.']
4332| three
4333| {'formulaId': 'SPLIT.DROPPED_ROWS', 'observed': 'INVALID_NUMBER at prices:p:6; MISSING_SYMBOL at actions:a:6', 'rowRefs': [{'file': 'prices:p', 'row': 6}, {'file': 'actions:a', 'row': 6}], 'explanation': '2 dropped row(s) fall in the judged window (prices:p:6) and may fall in the judged window (attribution unknown) (actions:a:6), so the window medians were computed from incomplete input.'}
4334| {'formulaId': 'DIST.ACTION_RECORD', 'observed': 'cashDividend=2, ordinary=2, capitalGain=0, returnOfCapital=0, unknown=0', 'rowRefs': [{'file': 'actions:a', 'row': 7}], 'explanation': 'Cash distribution records declare distributions on 2026-03-10; same-day records are merged.'}
4335| ['File actions:a had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.', 'File intraday:i had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.', 'File prices:p had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.']
4336| symbols
4337| ['No intraday file was provided; session checks could not be performed.', 'File prices:p was unavailable (TOO_MANY_SYMBOLS); no usable rows could be read from it, so checks depending on it are indeterminate.']
4338| cap
4339| ['No intraday file was provided; session checks could not be performed.', 'File actions:a was unavailable (TOO_MANY_ROWS); no usable rows could be read from it, so checks depending on it are indeterminate. The manifest rowCount is capped at the row limit plus one (limit rejection); the true encountered record count may be higher.']
4340| 48:  cumulativeTheoreticalMultiplier?: Decimal;
4341| 88:  cumulativeObservedMultiplier?: Decimal;
4342| 176: * once, jointly. distributionAmount reports the summed D across events.
4343| 191:    // leaves the theoretical multiplier undefined so the cumulative
4344| 391:  const joint = cluster.groups.length > 1;
4345| 414:  // observation interval are judged jointly (R-03), so the conclusion
4346| 505:  const evidenceRefs = priceRefs.length > 0 ? priceRefs : actionRefs;
4347| 513:  // ex-date of the joint interval) proves nothing about this
4348| 577:      rowRefs: evidenceRefs,
4349| 588:      rowRefs: [...splitActionRefs, ...evidenceRefs],
4350| 595:  if (joint && prevClose !== undefined && !prevClose.isZero()) {
4351| 605:      rowRefs: [...clusterActions.map(rowRef), ...evidenceRefs],
4352| 618:      rowRefs: evidenceRefs,
4353| 621:        + (joint
4354| 692:      rowRefs: evidenceRefs,
4355| 705:      rowRefs: evidenceRefs,
4356| 723:      rowRefs: evidenceRefs,
4357| 1020:  // broken chain stays broken: once a link is uncomputable the cumulative
4358| 1027:  const cumulativeBySymbol = new Map<string, {
4359| 1034:    const state = cumulativeBySymbol.get(symbol) ?? {
4360| 
4361| 
4362|  Test Files  1 passed (1)
4363|       Tests  1 passed (1)
4364|    Start at  06:19:18
4365|    Duration  887ms (tests 78%, transform 14%, import 7%, worker 1%)
4366| 
4367| 12: × tests/unit/repro-r6-coordinator.test.ts > R6-Q2 joint interval: other-date certain cash row wording > a reliably other-dated cash row must
4368| 14: × tests/unit/repro-r6-coordinator.test.ts > R6-Q2 joint interval: other-date certain cash row wording > certain branch: an other-date certai
4369| 45: ✓ tests/unit/repro-r6-coordinator.test.ts > R6-Q10 header structure rejection and the row limit > under the limit: a missing required colum
4370| 46: ✓ tests/unit/repro-r6-coordinator.test.ts > R6-Q10 header structure rejection and the row limit > past the limit: the limit rejection fires
4371| 68: FAIL  tests/unit/repro-r6-coordinator.test.ts > R6-Q2 joint interval: other-date certain cash row wording > a reliably other-dated cash row m
4372| 84: FAIL  tests/unit/repro-r6-coordinator.test.ts > R6-Q2 joint interval: other-date certain cash row wording > certain branch: an other-date cer
4373| 
4374|   it('a validation symbol-limit rejection names its file in limitations', async () => {
4375|     const prices = [PRICE_HEADER];
4376|     for (let i = 0; i < 21; i += 1) prices.push(`S${i},2026-03-10,50,50,50,50,50,2`);
4377|     const report = await runWorker('fix4-k04-symbols', [
4378|       { role: 'prices', fileName: 'prices.csv', text: prices.join('\n') },
4379|     ]);
4380|     expect(report.limitations.some(
4381|       (l) => l.includes('File prices:prices.csv was unavailable (TOO_MANY_SYMBOLS)'),
4382|     )).toBe(true);
4383|     expect(report.limitations.some((l) => l.includes('without a named file'))).toBe(false);
4384|     const validation = report.findings.find((f) => f.code === 'TOO_MANY_SYMBOLS')!;
4385|     expect(validation.supportingEvidence[0]?.rowRefs[0]?.file).toBe('prices:prices.csv');
4386|   });
4387| 
4388|   it('ordinary parse errors in a usable file keep the incomplete-parsing limitation', async () => {
4389|     const rows = [ACTION_HEADER, ACTION_HEADER];
4390|     for (let i = 0; i < 10003; i += 1) rows.push('X,2026-03-10,cash_dividend,2,,');
4391|     const parsed = parseActionsCsv(rows.join('\n'), 'actions:a');
4392|     expect(parsed.unavailableCode).toBe('MULTI_LAYER_HEADER');
4393|     // 10004 data records encountered (the duplicate header line
4394|     // plus 10003 cash records; the header itself is excluded by
4395|     // the rowCount contract, matching coordinator Q9's count).
4396|     // Only a row-limit rejection may cap at limit+1, with
4397|     // disclosure; the pre-fix capped value was 10001.
4398|     // (Fix-5 migration note: the round-5 original asserted 10005,
4399|     // counting the header line as a data record; corrected to the
4400|     // contract count without weakening the defect assertion.)
4401|     expect(parsed.dataRowCount).toBe(10004);
4402|   });
4403| });
4404| 
4405| codex
4406| 完整单测已通过，394/394。补充场景复现了两处直接矛盾，同一份 finding 既写金额未知，又列出 `D=0, multiplier=1`，另有一条把其他日期的负值解释套在本日正数上。我会把这些反例和原始回归的通过范围分开列出。
4407| exec
4408| /bin/bash -lc "sed -n '40,56p;83,112p;258,274p' 05_code_review/REVIEW_REPORT_R5.md; rg -n '§6.1|§6.4|§11|§12|§0' 05_code_review/REVIEW_REPORT_R4.md|cut -c1-175|head -16; rg -n 'role|fileName' src/worker/audit.worker.ts|head -18; sed -n '333,353p' tests/unit/repro-r5-coordinator.test.ts; sed -n '154,167p' tests/unit/repro-r5-coordinator.test.ts; grep -nE 'it\\(' tests/unit/fix4-regressions.test.ts|tail -14; grep 'R6-' /tmp/suite|grep '"'^ ✓'"'|wc -l; git status --short|head" in /home/hatch/workspace/p048-establishment-r6
4409|  succeeded in 143ms:
4410| 
4411| 协调员核实结论与 Astra 一致（8 FIXED / 4 PARTIALLY_FIXED / 0 NOT_FIXED）。裁定口径沿用 R4：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计 L 项；同一对齐/存在性/恢复契约仍有直接反例的判 PARTIALLY_FIXED。证据行号与回归用例名见 `astra_final_round5.md` §1，此处记协调员核实方式。
4412| 
4413| | ID | 裁定 | 协调员核实 |
4414| |---|---|---|
4415| | K-01 | FIXED | 读码 fieldCount + unterminatedFieldIndex + alignmentProvable（csv.ts:183-226、259-276、569-579）；探针 Q1/Q2/Q3/Q11/Q12/Q17/Q18 与 Astra 矩阵 01–20 全对，末列正向不误杀、早引号不误采用 |
4416| | K-02 | **PARTIALLY_FIXED** | 五档典型样本全对（探针 Q5/Q6、F4 三项）；窗口覆盖被用作当日存在性证明（L-01），未提供 actions 文件落入 absent（L-05） |
4417| | K-03 | **PARTIALLY_FIXED** | 金额未知与单行/同日混合正确（探针 Q13）；reliableCashDropped 只查类型不查归属确定性，归属不可靠现金行证明特定日期身份（L-02，探针 Q7b 同根） |
4418| | K-04 | FIXED | 读码 errorFileLimitations 读 unavailableFiles + Worker stampLimitFile（audit.ts:107-145、audit.worker.ts:158-178）；三角色限额/结构拒绝 limitations 与锚点正确 |
4419| | K-05 | **PARTIALLY_FIXED** | 读码 droppedCoverageText 分组（types.ts:307-320）；同文件混合正确，跨文件同行号时正文行号列表不可辨（L-03，探针 Q8 同根） |
4420| | K-06 | FIXED | 读码 reliableActionType 含 ACTION_TYPES 枚举校验（csv.ts:598-621）；探针 Q13 mistyped 传播正确 |
4421| | K-07 | **PARTIALLY_FIXED** | 正常/限额/普通表头拒绝三情形对账成立（探针 Q14）；表头拒绝叠加超限时 countEncountered 静默封顶且无披露（L-04，探针 Q9 同根） |
4422| | M-08 | FIXED | 普通 ragged 与未终止 ragged 统一计数条件（探针 Q2、矩阵 02/09） |
4423| | R-04 | FIXED | 错位 intraday 与被吞行到达 session（探针 Q18、矩阵 12–15），未复现误 CONSISTENT |
4424| | R-05 | FIXED | 错位现金行不再排除目标 symbol（矩阵 17）；L-02 属存在性证据问题，非传播作用域问题 |
4425| | N-02 | FIXED | 逐字段可靠性与计数不可证统一失效（探针 Q4/Q4b/Q11） |
4426| | N-11 | FIXED | 首行不再豁免计数证明、被吞行单独传播（矩阵 06/15、探针 Q14） |
4427| 
4428| - **严重度**：P1｜**状态**：CONFIRMED（双变体复现；协调员探针 Q7b 独立同根命中）
4429| - **位置**：`src/core/distribution-audit.ts:511-539`（reliableCashDropped 只查 reliableActionType + 现金枚举）、`distribution-audit.ts:380-388`（actionRefs 取区间集合全部引用）、`distribution-audit.ts:897-924`（clusterCashDropped 区间并集含可能覆盖行）
4430| - **问题**：合成组现金身份判定只看类型可靠性，不看该行对本组（symbol+exDate）的归属确定性。类型确为现金但日期不可靠的行被用来证明特定日期存在现金记录；DIST.ACTION_RECORD 的引用与措辞把可能覆盖行写成当日记录，与同 finding 的 DROPPED_ACTION 证据（正确标注 may-fall）确定性不一致。金额未知、理论乘数 undefined、结论 INDETERMINATE 均正确，故 P1。
4431| - **触发 A**：`X,2026-03-10,mistyped,2,,`（归属确定、类型未知）+ `X,wrong,cash_dividend,2,,`（类型可靠、日期不可靠）→ 断言「Every usable cash distribution record for 2026-03-10 was dropped…」；无一行同时证明当日+现金。
4432| - **触发 B**：`X,2026-03-10,cash_dividend,bad,,`（当日现金被删）+ `X,wrong,cash_dividend,2,,` → 断言「Every cash distribution record for 2026-03-10 was dropped…the references cite the dropped records」，引用含日期未知的行 3 且无限定的归属说明。
4433| - **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 五档契约）：现金身份证明要求可靠类型 + 确定的本组归属（certain）；类型可靠但归属不可靠的行限定为可能适用；类型未知行不得断言现金身份；证据引用与措辞按三类分别陈述。
4434| - **复现**：`repro-r5-astra.test.ts` L-02 A/B；协调员 `repro-r5-coordinator.test.ts` Q7b。
4435| - **修复方向**：reliableCashDropped 增加 certain 条件（本组归属确定）；非 certain 的可靠现金行单独成句（may involve）；actionRefs 按确定性分组引用或在措辞中限定。
4436| 
4437| ### 5.3 L-03 跨文件相同行号使混合覆盖措辞无法对应具体 RowRef（Astra）
4438| 
4439| - **严重度**：P1｜**状态**：CONFIRMED（复现；协调员探针 Q8 独立同根命中）
4440| - **位置**：`src/core/types.ts:307-320`（droppedCoverageText 的 rowList 只插值 entry.row）、`src/core/split-audit.ts:273-278、401-415、919-928`
4441| - **问题**：K-05 分组措辞以物理行号区分确定/可能两组，但行号不带文件身份。prices 与 actions 各有一行同为物理行 6 时，正文两组同写「row 6」，读者无法由正文判定哪条 RowRef 属确定组、哪条属可能组。结构化 RowRef 集合完整，但确定性与具体引用的对应关系不可核对——正是 K-05 契约（types.ts AffectingDroppedRow「Evidence wording must keep the two apart」）要保证的证明力。
4442| - **触发**：prices 第 6 行 X 窗口内确定被删行 + actions 第 6 行 symbol 为空的可能被删行 → explanation 为「2 dropped row(s) fall in the judged window (row 6) and may fall in the judged window (attribution unknown) (row 6)…」，rowRefs 为 [{prices:p,6},{actions:a,6}]。
4443| - **期望**（§7.4、计划 §0、K-05 逐行契约）：混合集合的行号列表携带文件身份（如「prices:p row 6」），或至少在行号冲突时补文件身份，使正文可唯一对应结构化 RowRef。
4444| - **复现**：`repro-r5-astra.test.ts` L-03；协调员 `repro-r5-coordinator.test.ts` Q8。
4445| - **修复方向**：rowList 输出 `${entry.file} row ${entry.row}`（或冲突时补文件）；session 分组措辞（session-audit.ts:64-80）同查——其 clauses 以计数+行号呈现，跨文件冲突面相同，一并处理。
4446| 
4447| ### 5.4 L-04 表头拒绝与行数超限叠加时静默截断 manifest 计数（Astra）
4448| 
4449| - **严重度**：P2｜**状态**：CONFIRMED（复现；协调员探针 Q9 独立同根命中）
4450| - **位置**：`src/io/csv.ts:461-473`（countEncountered 无条件 `Math.min(..., schema.maxRows + 1)`）、`csv.ts:476-506`（表头错误与 MULTI_LAYER 先于 TOO_MANY_ROWS 返回）、`src/core/audit.ts:123-130`（封顶说明仅 TOO_MANY_ROWS）
4451| - **问题**：countEncountered 对一切整文件拒绝路径封顶于 limit+1，但封顶披露（TOO_MANY_ROWS 消息 counting stopped + limitations 封顶说明）只在拒绝码为 TOO_MANY_ROWS 时出现。MULTI_LAYER_HEADER 或表头 tokenizer 错误与超限同现时，manifest rowCount 被截断为 limit+1（如 actions 10,005 条已遇记录报 10,001），拒绝码与 limitations 均不披露截断，与字典 §277「row-limit rejection caps…limitations state the limit rejection」的契约表述不一致：非限额拒绝的已遇计数应完整，或截断须披露。无业务结论影响，故 P2。
4452| - **触发**：actions 合法表头 + 重复表头行 + 10,003 条现金记录（共 10,005 条数据记录）→ unavailableCode=MULTI_LAYER_HEADER、rowCount=10001、parsed/dropped=0/0、无 counting stopped、无封顶说明。协调员 prices 变体（100,002 条）同结果（100001）。
4453| - **期望**（§7.4、K-07 已遇计数契约）：非限额拒绝保留完整已遇计数，或将「计数已截断」作为独立事实对所有实际封顶路径披露（消息 + limitations），字典与代码一致。
4454| - **复现**：`repro-r5-astra.test.ts` L-04；协调员 `repro-r5-coordinator.test.ts` Q9。
4455| - **修复方向**：countEncountered 记录是否截断（encounteredCapped 标志），整文件拒绝时若截断则在 issue 消息与 limitations 中披露；或非 TOO_MANY_ROWS 路径不封顶计数（计数成本为线性扫描，25 MiB 上限内可接受）。
4456| 
4457| 11:| 规格依据 | `PROJECT_BOOK.md` §6.1–§6.5、§7.4、§11、§12；`IMPLEMENTATION_PLAN.md` §0；round 3 报告 `05_code_review/REVIEW_REPORT_R3.md`、修复报告 `
4458| 84:- **期望**（§6.2–§6.5、§7.4、计划 §0、M-08 裁定）：对齐不可证时全部归属不可靠；未终止记录仅当 cells == header（引号占末列）时
4459| 94:- **期望**（§6.2、§6.5、§7.4、计划 §0）：区分「已提供拆股记录但不可用」「可能存在适用记录（归属不明）」「确无记录」三档
4460| 103:- **期望**（§6.3、§6.5、§7.4、计划 §0）：区分「可靠现金类型但金额缺失」与「类型未知、可能涉及现金分配」；无可靠现金记�
4461| 122:- **期望**（§7.4、计划 §0）：确定与可能覆盖分开陈述并分别关联 RowRef。
4462| 131:- **期望**（§6.5、计划 §0、逐字段可靠性契约）：未通过枚举校验的值标不可靠（原始文本如需诊断另存）；或修订契约明示该标
4463| 39:function findFile(files: readonly WorkerFilePayload[], role: WorkerFilePayload['role']): WorkerFilePayload | undefined {
4464| 40:  return files.find((file) => file.role === role);
4465| 49:  role: DroppedRow['role'],
4466| 62:      role,
4467| 71:      reliableActionType: role === 'actions',
4468| 123:  // identity is always `${role}:${fileName}`. Roles are unique per
4469| 128:  // the manifest keeps the original fileName next to its role, and the
4470| 129:  // identity is recovered as `${role}:${fileName}`.
4471| 130:  const identityOf = (file: WorkerFilePayload): string => `${file.role}:${file.fileName}`;
4472| 145:    : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
4473| 154:    : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
4474| 187:  // Manifest entries keep the original file name; (role, fileName) is
4475| 190:    await buildManifestEntry('prices', pricesFile.fileName, new Uint8Array(pricesFile.bytes), pricesParsed.dataRowCount),
4476| 193:    manifest.push(await buildManifestEntry('actions', actionsFile.fileName, new Uint8Array(actionsFile.bytes), actionsParsed.dataRowCount));
4477| 196:    manifest.push(await buildManifestEntry('intraday', intradayFile.fileName, new Uint8Array(intradayFile.bytes), intradayParsed.dataRowCount));
4478|   it('Q14 usable file with swallowed lines: rowCount == parsed + dropped', () => {
4479|     const text = [PRICE_HEADER,
4480|       'X,2026-03-09,100,100,100,100,100,1',
4481|       'X,2026-03-10,50,50,50,50,50,"2',
4482|       'X,2026-03-11,50,50,50,50,50,2',
4483|       'X,2026-03-12,50,50,50,50,50,2'].join('\n');
4484|     const parsed = parsePricesCsv(text, 'prices:prices.csv');
4485|     expect(parsed.dataRowCount).toBe(parsed.rows.length + parsed.droppedRows.length);
4486|     expect(parsed.dataRowCount).toBe(4);
4487|   });
4488| 
4489|   it('Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped', () => {
4490|     const rows = [PRICE_HEADER, 'symbol,date,open,high,low,close,adj_close,volume'];
4491|     for (let i = 0; i < 100001; i += 1) rows.push('X,2026-03-09,100,100,100,100,100,1');
4492|     const parsed = parsePricesCsv(rows.join('\n'), 'prices:prices.csv');
4493|     expect(parsed.unavailableCode).toBe('MULTI_LAYER_HEADER');
4494|     // Contract (types.ts / DATA_DICTIONARY): only a row-limit
4495|     // rejection caps the encountered count at limit+1. A
4496|     // multi-layer rejection must report every encountered record,
4497|     // or state the cap; 100002 records were encountered.
4498|     expect(parsed.dataRowCount).toBe(100002);
4499|     ]);
4500|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['INDETERMINATE']);
4501|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONSISTENT']);
4502|   });
4503| 
4504|   it('Q17 precise last-column-quote row downgrades CONFIRMED to SUSPECTED for X only', async () => {
4505|     const report = await runWorker('r5q17', [
4506|       { role: 'prices', fileName: 'prices.csv', text: splitPrices(100, ['X,2026-03-10,50,50,50,50,50,"2']) },
4507|       { role: 'actions', fileName: 'actions.csv', text: SPLIT_ACTIONS },
4508|     ]);
4509|     expect(statuses(report, 'SPLIT', 'X')).toEqual(['SUSPECTED_ANOMALY']);
4510|     expect(statuses(report, 'SPLIT', 'Y')).toEqual(['CONFIRMED_INCONSISTENCY']);
4511|   });
4512| 
4513| 86:  it('last-column quote attribution stays scoped to its own symbol', async () => {
4514| 116:  it('a dropped split record is stated as provided-but-dropped with its row', async () => {
4515| 130:  it('an unattributable split row leaves existence undetermined', async () => {
4516| 141:  it('a clean usable actions file still supports the definite no-record claim', async () => {
4517| 150:  it('a type-unreliable sole action row presents amounts as unknown, never zero aggregates', async () => {
4518| 165:  it('a reliably cash-typed dropped row keeps the cash identity but unknown amounts', async () => {
4519| 185:  it('split window evidence states certain and possible rows separately', async () => {
4520| 222:  it('session evidence states certain and possible rows separately', async () => {
4521| 248:  it('a mistyped action_type downgrades as unknown type, never as known cash', async () => {
4522| 272:  it('a limit-rejected actions file is stated as unavailable, apart from parse errors', async () => {
4523| 295:  it('a validation symbol-limit rejection names its file in limitations', async () => {
4524| 309:  it('ordinary parse errors in a usable file keep the incomplete-parsing limitation', async () => {
4525| 326:  it('a multi-layer header rejection reports encountered records as unprocessed', () => {
4526| 338:  it('a header tokenizer error still counts encountered data records', () => {
4527| 14
4528| ?? evidence/review/astra_output_round6.txt
4529| ?? evidence/review/astra_prompt_round6.md
4530| ?? evidence/review/gates_round6_partial.txt
4531| ?? evidence/review/repro-r6-coordinator.test.ts
4532| ?? evidence/review/vitest.repro-r6.config.ts
4533| 
4534| exec
4535| /bin/bash -lc 'cd /tmp/r6; sed -i "/''^DECLARED.dividends/i await go('"'sameFile',[b,u],p); await go('usableMix',[s,b,u],p); await go('partial',[v,c,w],joint);await go('symOther',[m,t.slice(1)],joint);await go('dateSplit',[s.replace('2026-03-10','wrong')]);await go('allBad',[a],PRICE_HEADER+'\\\\\\\\n'+PRICE_HEADER,INTRA_HEADER+'\\\\\\\\n'+INTRA_HEADER)\" tests/unit/round6.test.ts
4536| npm test -- --no-cache round6 repro-r5 fix5-regressions --reporter=verbose >/tmp/finaltests 2>&1; tail -10 /tmp/finaltests
4537| python3 - <<'PY'
4538| import json
4539| d=json.load(open('/tmp/r6.json'))
4540| for k in ['allBad','sameFile','usableMix','partial','symOther','dateSplit','mix','offB','bounds']:
4541|  print(k,d[k]['limitations'][6:] if k=='allBad' else '')
4542|  for f in d[k]['findings']:
4543|   if f['category']=='VALIDATION':continue
4544|   print(f['status'],f['hypothesis'])
4545|   for e in f['supportingEvidence']+f['counterEvidence']:
4546|    if 'DROPPED' in e['formulaId'] or 'ACTION_RECORD' in e['formulaId']:print(e['explanation'])
4547| PY" in /home/hatch/workspace/p048-establishment-r6
4548|  succeeded in 10125ms:
4549|  ✓ tests/unit/round6.test.ts > R6 observations 2330ms
4550| 
4551|  Test Files  4 passed (4)
4552|       Tests  38 passed (38)
4553|    Start at  06:19:56
4554|    Duration  7.08s (tests 75%, transform 12%, import 11%, worker 2%)
4555| 
4556|     Isolate  4 workers spawned · ~1.08s startup each (spawn + environment, per file)
4557|              at least ~359ms faster with isolate: false — reuses workers across files instead of one per file
4558| 
4559| allBad ['File prices:p was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.', 'File actions:a was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.', 'File intraday:i was unavailable (MULTI_LAYER_HEADER); no usable rows could be read from it, so checks depending on it are indeterminate.']
4560| sameFile 
4561| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used.
4562| A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
4563| 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3), so the window medians were computed from incomplete input.
4564| usableMix 
4565| INDETERMINATE X declares a 2:1 split ex-date 2026-03-10; the window-median close ratio is 2 (single-day ratio 2).
4566| The corporate action record declares a stock_split ex-date 2026-03-10. The first trading day on or after the ex-date in the price data is 2026-03-10.
4567| 2 dropped row(s) fall in the judged window (actions:a:3) and may fall in the judged window (attribution unknown) (actions:a:4), so the window medians were computed from incomplete input.
4568| partial 
4569| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no split action record.
4570| No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
4571| INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 2, capital gain 0).
4572| Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The amounts sum only the usable records; dropped rows may add unknown amounts.
4573| 2 dropped action row(s) falls in the interval (actions:a:3) and may fall in the interval (attribution unknown) (actions:a:4) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
4574| symOther 
4575| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-12 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one).
4576| 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
4577| INDETERMINATE X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record).
4578| No usable cash distribution record is available for 2026-03-10; dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven, and the dropped action row(s) cited have unknown type and may involve a cash distribution, so whether a cash distribution record exists cannot be determined for 2026-03-10 and any amount is unknown.
4579| 2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and bear on this distribution; they were dropped during parsing or validation, so the total distribution amount is unknown and the check cannot be judged.
4580| dateSplit 
4581| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one).
4582| 1 dropped row(s) may fall in the judged window (attribution unknown), so the window medians were computed from incomplete input.
4583| mix 
4584| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used.
4585| A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
4586| 2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3), so the window medians were computed from incomplete input.
4587| offB 
4588| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with a split action record that was provided but dropped before the audit and cannot be used.
4589| A corporate action record declares a split at this date, but it was dropped during parsing or validation, so its declared ratio cannot be used and the jump cannot be confirmed as a split.
4590| A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
4591| 2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
4592| bounds 
4593| SUSPECTED_ANOMALY X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no split action record.
4594| No corporate action record declares a split at this date, so the jump cannot be confirmed as a split.
4595| A dropped split record dated 2026-03-03 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A dropped split record dated 2026-03-16 (actions:a:3) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.
4596| 2 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
4597| 
4598| exec
4599| /bin/bash -lc "rg -n 'R6-Q|it\\(' /tmp/r6/tests/unit/repro-r6-coordinator.test.ts |tail -17; sed -n '150,170p' src/io/export.ts; rg -n 'it\\(' tests/unit/export.test.ts; sed -n '86,96p' tests/unit/repro-r5-astra.test.ts; sed -n '243,255p' src/core/session-audit.ts; rg -n 'id|sorted|order' tests/unit/audit.test.ts|grep -E 'id\\)|sort|order|F-'|head; sed -n '92,112p' src/worker/audit.worker.ts; git diff 25aedb0"'^ edbb020 -- src/io/csv.ts|grep '"'"'^@@'"'; grep -E '✓ tests/unit/(fix5|repro-r5)' /tmp/finaltests|cut -d' ' -f3|sort|uniq -c" in /home/hatch/workspace/p048-establishment-r6
4600|  succeeded in 0ms:
4601| 258:  it('a record dated one day before the full pre-window is outside and silent', async () => {
4602| 273:describe('R6-Q7 session wording with cross-file row-number collision', () => {
4603| 274:  it('prices row 6 and intraday row 6 stay distinguishable in session evidence', async () => {
4604| 302:describe('R6-Q8 usable cash record plus attribution-unreliable dropped cash row', () => {
4605| 303:  it('amounts are labelled usable-only and the dropped row is not asserted as a record for the date', async () => {
4606| 328:describe('R6-Q9 usable split record plus same-date dropped split record', () => {
4607| 329:  it('the recorded check is downgraded and cites the dropped row with its identity', async () => {
4608| 347:describe('R6-Q10 header structure rejection and the row limit', () => {
4609| 348:  it('under the limit: a missing required column reports the structure code and the full count', () => {
4610| 357:  it('past the limit: the limit rejection fires first; its cap must be disclosed', async () => {
4611| 385:describe('R6-Q11 normal-file rowCount reconciliation', () => {
4612| 386:  it('parsed + dropped equals the manifest rowCount, blank lines excluded', () => {
4613| 400:describe('R6-Q12 determinism with fix-5 evidence text', () => {
4614| 401:  it('two runs over the same rich input serialize byte-identically', async () => {
4615| 423:  it('core runAudit with an injected clock is byte-identical across runs', () => {
4616| 442:    const first = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
4617| 443:    const second = serializeReport(runAudit(input, DECLARED, [], { createdAt: '2026-12-13T00:00:00.000Z' }));
4618|     return `'${text}`;
4619|   }
4620|   return text;
4621| }
4622| 
4623| /**
4624|  * Encodes one CSV field per RFC 4180 plus the formula-injection guard:
4625|  * fields containing a comma, quote, CR, or LF are wrapped in double
4626|  * quotes with inner quotes doubled.
4627|  */
4628| export function csvField(text: string): string {
4629|   const guarded = guardFormulaLead(text);
4630|   if (/[",\r\n]/.test(guarded)) {
4631|     return `"${guarded.replaceAll('"', '""')}"`;
4632|   }
4633|   return guarded;
4634| }
4635| 
4636| function evidenceCsvText(items: EvidenceItem[]): string {
4637|   return items.map((item) => {
4638|     const rows = item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(';');
4639| 36:  it('matches the empty-input SHA-256 known vector', async () => {
4640| 42:  it('matches the "abc" SHA-256 known vector', async () => {
4641| 48:  it('throws instead of fabricating a hash when bytes are missing', async () => {
4642| 55:  it('builds a manifest entry with byte size, row count, and lowercase hex hash', async () => {
4643| 66:  it('rejects a negative or fractional row count', async () => {
4644| 73:  it('emits the fail-closed schema literals and a complete four-state summary', async () => {
4645| 74:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [], { createdAt: CREATED_AT });
4646| 124:  it('omits undefined optional keys instead of writing null', async () => {
4647| 125:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
4648| 154:  it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
4649| 155:    const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
4650| });
4651| 
4652| describe('L-02 type-reliable but attribution-unreliable cash row proves date cash identity', () => {
4653|   const distPrices = [PRICE_HEADER,
4654|     'X,2026-03-09,100,100,100,100,100,1',
4655|     'X,2026-03-10,100,100,100,100,102,1'].join('\n');
4656| 
4657|   it('A: mistyped certain row + wrong-date cash row must not assert cash records for the ex-date', async () => {
4658|     const report = await runWorker('l02a', [
4659|       { role: 'prices', fileName: 'prices.csv', text: distPrices },
4660|       {
4661| 
4662|   let conclusion: AuditStatus;
4663|   let code: string | undefined;
4664|   if (
4665|     ordered === undefined
4666|     || daily === undefined
4667|     || regularOnly === undefined
4668|     || unknownBars.length > 0
4669|     || dropped.length > 0
4670|     // Fix-3 M-03: a dropped daily bar for this session date (for
4671|     // example a competing duplicate removed by validation) makes the
4672|     // comparison benchmark ambiguous or missing, so the session
4673|     // cannot be verified either way.
4674| 68:  const { input, config, issues } = await loadAuditFixture(id);
4675| 87:  it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
4676| 88:    const { expectedStatus } = await loadAuditFixture(id);
4677| 89:    const report = await runFixture(id);
4678| 115:    expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
4679| 125:    const ids = report.findings.map((finding) => finding.id);
4680| 126:    expect(ids).toEqual(ids.map((_, index) => `F-${String(index + 1).padStart(4, '0')}`));
4681|           date: row.date,
4682|           close: decimalToString(row.close),
4683|           ...(row.adjClose !== undefined ? { adjClose: decimalToString(row.adjClose) } : {}),
4684|         })),
4685|         volumes: sorted.map((row) => ({ date: row.date, volume: row.volume.toString() })),
4686|       };
4687|     });
4688| }
4689| 
4690| async function runAuditPipeline(
4691|   request: Extract<WorkerRequest, { type: 'AUDIT' }>,
4692|   post: Post,
4693| ): Promise<void> {
4694|   const { requestId, files, mappings, defaultSymbol, config } = request;
4695|   const progress = (percent: number, stage: string) => post({ type: 'PROGRESS', requestId, percent, stage });
4696|   const isCancelled = () => cancelledRequestIds.has(requestId);
4697| 
4698|   if (isCancelled()) return postCancelled(requestId, post);
4699| 
4700|   const pricesFile = findFile(files, 'prices');
4701|   if (!pricesFile) {
4702| @@ -442,21 +442,25 @@ function parseCsv<T, F extends string>(
4703| @@ -465,11 +469,7 @@ function parseCsv<T, F extends string>(
4704| @@ -481,10 +481,9 @@ function parseCsv<T, F extends string>(
4705| @@ -500,10 +499,15 @@ function parseCsv<T, F extends string>(
4706|      14 tests/unit/fix5-regressions.test.ts
4707|       6 tests/unit/repro-r5-astra.test.ts
4708|      17 tests/unit/repro-r5-coordinator.test.ts
4709| 
4710| exec
4711| /bin/bash -lc "cd /tmp/r6
4712| cat >> tests/unit/round6.test.ts <<'EOF'
4713| import {readFileSync} from 'node:fs'
4714| function finding(key:string,date='10',category='DISTRIBUTION'){
4715|  const data=JSON.parse(readFileSync('/tmp/r6.json','utf8'))
4716|  return data[key].findings.find((f:any)=>f.eventDate==='2026-03-'+date && f.category===category)
4717| }
4718| function item(key:string,id:string,date='10'){
4719|  const f=finding(key,date)
4720|  return [...f.supportingEvidence,...f.counterEvidence].find(e=>e.formulaId==='DIST.'+id)
4721| }
4722| it('J-01 other date has a proven attribution',()=>expect(item('other','ACTION_RECORD').explanation).not.toContain('their symbol or date cannot be proven'))
4723| it('J-01 known date excluded',()=>expect(item('both','ACTION_RECORD').explanation).not.toContain('may also involve 2026-03-10'))
4724| it('J-02 unavailable amount never rendered as D=0',()=>expect(item('both','INTERVAL_JOINT')?.observed??'').not.toContain('D=0, multiplier=1'))
4725| it('J-03 local positive is not evidence of negative',()=>expect(item('positive','FIELD_SEMANTICS_CONTRADICTION')?.observed??'').not.toContain('derivedOrdinary=2'))
4726| it('J-03 dropped dividend cannot establish contradiction',()=>expect(item('incomplete','FIELD_SEMANTICS_CONTRADICTION','11')).toBeUndefined())
4727| it('J-04 reliable other date cannot be event candidate',()=>expect(finding('offSym','10','SPLIT').hypothesis).not.toContain('may include one'))
4728| it('J-04 usable availability is known',()=>expect(finding('unknown','10','SPLIT').missingEvidence.join(' ')).not.toContain('Whether a usable corporate action record exists'))
4729| it('J-05 mixed types cannot all be labelled unknown',()=>expect(item('A','ACTION_RECORD').explanation).not.toContain('the dropped action row(s) cited have unknown type'))
4730| EOF
4731| npm test -- --no-cache round6 --reporter=verbose > /tmp/r6log 2>&1; grep -E '"'^( ✓| ×|      Tests)'"' /tmp/r6log|cut -c1-110
4732| sed -n '385,399p' tests/unit/repro-r6-coordinator.test.ts; sed -n '125,137p' tests/unit/audit.test.ts; sed -n '110,120p' src/worker/audit.worker.ts; ls -lh /tmp/r6.json" in /home/hatch/workspace/p048-establishment-r6
4733|  succeeded in 1759ms:
4734|  ✓ tests/unit/round6.test.ts > R6 observations 643ms
4735|  × tests/unit/round6.test.ts > J-01 other date has a proven attribution 13ms
4736|  × tests/unit/round6.test.ts > J-01 known date excluded 7ms
4737|  × tests/unit/round6.test.ts > J-02 unavailable amount never rendered as D=0 23ms
4738|  × tests/unit/round6.test.ts > J-03 local positive is not evidence of negative 2ms
4739|  × tests/unit/round6.test.ts > J-03 dropped dividend cannot establish contradiction 4ms
4740|  × tests/unit/round6.test.ts > J-04 reliable other date cannot be event candidate 2ms
4741|  × tests/unit/round6.test.ts > J-04 usable availability is known 2ms
4742|  × tests/unit/round6.test.ts > J-05 mixed types cannot all be labelled unknown 3ms
4743|       Tests  8 failed | 1 passed (9)
4744| describe('R6-Q11 normal-file rowCount reconciliation', () => {
4745|   it('parsed + dropped equals the manifest rowCount, blank lines excluded', () => {
4746|     const text = [PRICE_HEADER,
4747|       'X,2026-03-09,100,100,100,100,100,1',
4748|       '',
4749|       'X,2026-03-10,100,100,100,100,100,bad',
4750|       '   ',
4751|       'X,2026-03-11,100,100,100,100,100,1',
4752|       'X,2026-03-12,100,100,100,100,100,1'].join('\n');
4753|     const parsed = parsePricesCsv(text, 'prices:prices.csv');
4754|     expect(parsed.dataRowCount).toBe(4);
4755|     expect(parsed.rows.length + parsed.droppedRows.length).toBe(4);
4756|   });
4757| });
4758| 
4759|     const ids = report.findings.map((finding) => finding.id);
4760|     expect(ids).toEqual(ids.map((_, index) => `F-${String(index + 1).padStart(4, '0')}`));
4761|   });
4762| 
4763|   it('AA-03 has no CONFIRMED split finding for the unrecorded price shock', async () => {
4764|     const report = await runFixture('AA-03');
4765|     const splits = report.findings.filter((finding) => finding.category === 'SPLIT');
4766|     expect(splits.length).toBeGreaterThan(0);
4767|     expect(splits.some((finding) => finding.status === 'CONFIRMED_INCONSISTENCY')).toBe(false);
4768|     expect(splits[0]?.code).toBe('SPLIT_LIKE_JUMP_NO_RECORD');
4769|   });
4770| 
4771|   it('AA-06 has no CONSISTENT distribution finding for the unknown distribution', async () => {
4772| 
4773|   const pricesFile = findFile(files, 'prices');
4774|   if (!pricesFile) {
4775|     post({
4776|       type: 'ERROR',
4777|       requestId,
4778|       code: 'MISSING_PRICES',
4779|       message: 'A daily prices CSV is required before an audit can run.',
4780|     });
4781|     return;
4782|   }
4783| -rw-rw---- 1 root root 289K Dec 13 06:20 /tmp/r6.json
4784| 
4785| exec
4786| /bin/bash -lc "python3 - <<'PY'
4787| import json,zipfile,os
4788| d=json.load(open('/tmp/r6.json'))
4789| with open('/tmp/R6-evidence.md','w') as out:
4790|  def p(*a):print(*a,file=out)
4791|  p('# ActionAudit 0e2e141 · R6 本地行为测试原文\\n\\n样本名对应 round6.test.ts 中的 go 参数。时间统一为 2026-12-13T00:00:00.000Z。此处列业务 finding，validation 全文见 r6.json。数组依次为拒绝码、计数、解析、删除。')
4792|  for k,x in d.items():
4793|   p('\\n##',k,'\\n')
4794|   if not isinstance(x,dict):p(x);continue
4795|   p('Manifest  ', ', '.join(str(a['role'])+' '+str(a['rowCount']) for a in x['inputManifest']),'\\n')
4796|   for l in x['limitations'][6:]:p('- ',l)
4797|   for f in x['findings']:
4798|    if f['category']=='VALIDATION': continue
4799|    p('\\n###',f['id'],f['category'],f['status'],'\\n');p(f['hypothesis'],'\\n')
4800|    for name in ['supportingEvidence','counterEvidence','missingEvidence']:
4801|     p('\\n**'+name+'**\\n')
4802|     for e in f[name]:
4803|      if type(e)==str:p('-',e);continue
4804|      p('-',e['formulaId'],'·',e['observed'],'·',', '.join(str(a['file'])+':'+str(a['row']) for a in e['rowRefs']),'·',e['explanation'])
4805| with zipfile.ZipFile('/tmp/R6-0e2e141.zip','w',zipfile.ZIP_DEFLATED) as z:
4806|  for path in ['R6-evidence.md','r6.json','r6log','unit2','finaltests','r6/tests/unit/round6.test.ts']:z.write('/tmp/'+path,os.path.basename(path))
4807|  z.writestr('README.txt','0e2e141 临时副本中将 round6.test.ts 放入 tests/unit，运行 npm test -- --no-cache round6 --reporter=verbose。第一个测试生成 /tmp/r6.json，后八项在同一次运行中读取它，按 J-01 至 J-05 断言。r6log 为该次结果。finaltests 为添加八项反例断言之前对 23+14+1 的运行。unit2 为未添加探针的完整基线。\\n')
4808| print(sum(isinstance(x,dict) for x in d.values()))
4809| PY
4810| git diff --stat HEAD; git rev-parse --abbrev-ref HEAD; grep -n 'R6-Q[23]' /tmp/r6/tests/unit/repro-r6-coordinator.test.ts; sed -n '153,165p' tests/unit/export.test.ts; sed -n '164,185p' tests/unit/fix4-regressions.test.ts" in /home/hatch/workspace/p048-establishment-r6
4811|  succeeded in 87ms:
4812| 43
4813| p048-r6
4814| 122:describe('R6-Q2 joint interval: other-date certain cash row wording', () => {
4815| 179:describe('R6-Q3 off-date split row with unreliable symbol', () => {
4816| 
4817|   it('keeps findings ordered by category, symbol, event date, and first row ref', async () => {
4818|     const report = runAudit(await emptyInput(), DEFAULT_AUDIT_CONFIG, [
4819|       { code: 'B_CODE', severity: 'WARNING', message: 'Second by code.', file: 'prices.csv', row: 9 },
4820|       { code: 'A_CODE', severity: 'WARNING', message: 'First by row.', file: 'prices.csv', row: 3 },
4821|     ], { createdAt: CREATED_AT });
4822|     expect(report.findings.map((finding) => finding.code)).toEqual(['A_CODE', 'B_CODE']);
4823|     expect(report.findings.map((finding) => finding.id)).toEqual(['F-0001', 'F-0002']);
4824|   });
4825| });
4826| 
4827|   it('a reliably cash-typed dropped row keeps the cash identity but unknown amounts', async () => {
4828|     const report = await runWorker('fix4-k03-dropped', [
4829|       {
4830|         role: 'prices', fileName: 'prices.csv',
4831|         text: [PRICE_HEADER,
4832|           'X,2026-03-09,100,100,100,100,100,1',
4833|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
4834|       },
4835|       { role: 'actions', fileName: 'actions.csv', text: [ACTION_HEADER, 'X,2026-03-10,cash_dividend,bad,,'].join('\n') },
4836|     ]);
4837|     const distribution = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
4838|     expect(distribution.status).toBe('INDETERMINATE');
4839|     const text = JSON.stringify(distribution);
4840|     expect(text).toContain('Every cash distribution record for 2026-03-10 was dropped');
4841|     expect(text).toContain('amounts unknown (no usable cash distribution record)');
4842|     expect(text).not.toContain('cashDividend=0');
4843|   });
4844| });
4845| 
4846| describe('fix4-2 K-05 mixed certain/possible coverage', () => {
4847|   it('split window evidence states certain and possible rows separately', async () => {
4848| 
4849| codex
4850| # P048 ActionAudit — T013 Round 6 定向复审报告
4851| 
4852| **总评：NO-GO，暂不进入 T014 发布冻结。**
4853| 
4854| 被审分支 `p048-r6`，commit `0e2e141`。本轮确认 fix-5 已消除 R5 的主要触发缺陷，但联合区间、现金金额呈现和拆股存在性解释仍有直接反例。
4855| 
4856| | 指标 | 本轮结果 |
4857| |---|---:|
4858| | FIXED | 7 |
4859| | PARTIALLY_FIXED | 2 |
4860| | NOT_FIXED | 0 |
4861| | P0 | 0 |
4862| | P1 | 4 |
4863| | P2 | 1 |
4864| | P3 | 0 |
4865| | 原仓库单测 | 394/394 通过 |
4866| | repro-r5 迁移集 | 23/23 通过 |
4867| | fix5 新增回归 | 14/14 通过 |
4868| | 本轮自构造反例断言 | 8 项失败，归并为 5 个发现 |
4869| 
4870| **最重要的发现是 J-02。** 同一个分配 finding 一方面明确声明金额未知，另一方面在 `DIST.INTERVAL_JOINT` 中输出 `D=0, multiplier=1`。这直接违反了 K-03 的金额证明精度契约。
4871| 
4872| ### 复审附件
4873| 
4874| - [下载 R6 本地复现包](sandbox:/tmp/R6-0e2e141.zip) — 包含补充测试源码、43 组 Worker 样本输出、反例运行日志及原始回归日志。
4875| - [逐场景证据原文](sandbox:/tmp/R6-evidence.md) — 包含 hypothesis、supportingEvidence、counterEvidence、missingEvidence、RowRef 及 limitations。
4876| - [原始 Worker 报告数据](sandbox:/tmp/r6.json)
4877| 
4878| 本轮在临时副本中运行测试，没有修改被审仓库源码或既有测试。
4879| 
4880| **规格依据限制**：已查阅 R5 报告、FIX5_REPORT、BUILD_LOG 末两节、实际存在于 `evidence/review/astra_final_round5.md` 的历史审查材料以及历轮规格引用。工作树没有独立冻结规格文件，未独立核对 PROJECT_BOOK 和 IMPLEMENTATION_PLAN 的规格哈希。下文章节号按历史报告及本轮给定契约引用。
4881| 
4882| 另须说明，当前代码 `src/core/types.ts:4` 的实际四态枚举使用 `SUSPECTED_ANOMALY`。以下将其简称为 S，与任务中的 SUSPECTED 对应。
4883| 
4884| ---
4885| 
4886| ## 1. 逐条裁定表
4887| 
4888| 下文代码路径简写如下。
4889| 
4890| - `S` = `src/core/split-audit.ts`
4891| - `D` = `src/core/distribution-audit.ts`
4892| - `T` = `src/core/types.ts`
4893| - `E` = `src/core/evidence.ts`
4894| - `A` = `src/core/audit.ts`
4895| - `W` = `src/worker/audit.worker.ts`
4896| - `CSV` = `src/io/csv.ts`
4897| - `Session` = `src/core/session-audit.ts`
4898| 
4899| 测试文件均位于 `tests/unit/`。
4900| 
4901| | ID | 裁定 | 当前代码证据 | 回归测试位置与证明力 | 裁定理由 |
4902| |---|---|---|---|---|
4903| | L-01 | **FIXED** | S:830–859、903–934 | `repro-r5-astra.test.ts:70`，`a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10`；`fix5-regressions.test.ts:73–149` 四分支。确实检查单列证据和日期引用 | R5 原始 certain 异日拆股不再证明当日存在性。 |
4904| | L-02 | **FIXED** | D:517–550、764–783 | `repro-r5-astra.test.ts:93,111` A/B；`repro-r5-coordinator.test.ts:267` Q7b；`fix5-regressions.test.ts:154` symbol 变体。能阻止原错误身份断言，未完全约束引用限定 | 原触发中归属不可靠的现金行不再独立证明当日现金身份。其他证据通道残余见 J-01、J-05。 |
4905| | L-03 | **FIXED** | T:317–339；S:264、397–405、974–979；D:655–680；Session:84、353–378 | `repro-r5-astra.test.ts:131`；`repro-r5-coordinator.test.ts:294` Q8；`fix5-regressions.test.ts:198,220`。原测试部分断言偏弱，本轮实测补足 | 跨文件同物理行号能够以文件身份区分。 |
4906| | L-04 | **FIXED** | CSV:464–512；A:137–144；W:186–197 | `repro-r5-astra.test.ts:175`；`repro-r5-coordinator.test.ts:344` Q9；`fix5-regressions.test.ts:244,254,273`。全量计数与封顶披露均有精确断言 | 表头 tokenizer、MULTI_LAYER_HEADER 拒绝不再静默封顶。 |
4907| | L-05 | **FIXED** | T:206–215；W:229–233、260–261；S:840–845、883–897、920–927；E:129–134；A:121–130 | `repro-r5-astra.test.ts:193`；`fix5-regressions.test.ts:293,304,315`。明确区分未提供、合法空文件、已拒绝 | 未提供文件不再进入 absent 档。 |
4908| | K-02 | **PARTIALLY_FIXED** | S:835–845、871–879、917–919；E:124–134 | `fix4-regressions.test.ts:116,130,141`；`repro-r5-coordinator.test.ts:189,204` Q5/Q6；本轮 `round6.test.ts` J-04 | 六档典型路径成立，但 unknown 档仍混淆记录存在性、可用性，以及可靠异日与当日候选。 |
4909| | K-03 | **PARTIALLY_FIXED** | D:387–388、417–433、520–550、595–610、638–650 | `fix4-regressions.test.ts:150,165`；`fix5-regressions.test.ts:173`；本轮 J-01、J-02、J-03、J-05 | 主证据的金额未知已修复，联合区间与字段语义证据仍能输出虚构金额或错误归属。 |
4910| | K-05 | **FIXED** | T:303–339；S:236–278；D:652–684；Session:350–379；E:400–425、510–516 | `fix4-regressions.test.ts:185,222`；`repro-r5-coordinator.test.ts:294`；`fix5-regressions.test.ts:198,220`；本轮 `three`、`cross` | 确定/可能分组、CODE observed、validation 锚点的文件身份可以对应结构化 RowRef。 |
4911| | K-07 | **FIXED** | CSV:333–342、426–443、464–525、841–851；W:186–197；A:137–144 | `repro-r5-coordinator.test.ts:333,344` Q14/Q9；`fix4-regressions.test.ts:326,338`；`fix5-regressions.test.ts:244–288` | 正常、封顶拒绝、非限额拒绝和预 tokenize 拒绝均能按约定对账，未发现静默截断。 |
4912| 
4913| ### 1.1 裁定边界
4914| 
4915| L-01 与 L-02 按本轮指定的原触发条件判 FIXED。K-02 与 K-03 按完整契约判 PARTIALLY_FIXED。
4916| 
4917| 例如 L-02 原始 A 变体已经不会输出「该日期的所有现金记录都被删除」，但同一 finding 的联合区间仍可能虚构 `D=0`。后者属于 K-03 全域反例，单独记入 J-02。
4918| 
4919| ---
4920| 
4921| ## 2. 证据证明精度抽查
4922| 
4923| ### 2.1 构造与结果记号
4924| 
4925| 拆股基准输入采用 `fix5-regressions.test.ts:52–70` 的价格序列，X 在 2026-03-10 从 100 跳至 50，成交量从 1 变为 2，前后各有五个价格观测。
4926| 
4927| 现金联合区间使用以下价格端点。
4928| 
4929| ```csv
4930| symbol,date,open,high,low,close,adj_close,volume
4931| X,2026-03-09,100,100,100,100,100,1
4932| X,2026-03-12,50,50,50,50,50,2
4933| ```
4934| 
4935| actions 表头统一为：
4936| 
4937| ```csv
4938| symbol,ex_date,action_type,cash_amount,split_num,split_den
4939| ```
4940| 
4941| 简称 `a2` 表示 `{file:"actions:a",row:2}`，`p6`、`i6` 同理。C、S、I、F 分别表示 CONSISTENT、SUSPECTED_ANOMALY、INDETERMINATE、CONFIRMED_INCONSISTENCY。
4942| 
4943| 以下表格摘录决定裁定的证据原文。完整证据可在[逐场景附件](sandbox:/tmp/R6-evidence.md)中逐项核对。
4944| 
4945| ### 2.2 第一组：存在性六档
4946| 
4947| | 场景与关键输入 | 预期 | 实际代码路径与陈述 | 判定 |
4948| |---|---|---|---|
4949| | usable，`X,2026-03-10,stock_split,,2,1` | 有记录，引用 a2，正常计算 | S:626–635、696–722；E:156–190。`X declares a 2:1 split ex-date 2026-03-10`，`SPLIT.ACTION_RECORD` 引用 a2，C | 正确 |
4950| | dropped，`X,2026-03-10,stock_split,,-2,1` | 证明当日记录已提供，缺可用比例 | S:835–848、861–869、914–916。`split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2)`；`A usable split ratio from the dropped split record…`，S | 正确 |
4951| | unavailable，重复 actions 表头 | 说明文件不可用及拒绝码 | CSV:495–499；W:205–227；S:883–895、923–926。`the actions file is unavailable: MULTI_LAYER_HEADER`，引用价格窗口，S | 正确 |
4952| | absent，仅合法 actions 表头 | 唯一允许确定无记录的档位 | S:845、887–897、927。`No corporate action record declares a split at this date`；`A corporate action record for the suspected split is missing.`，价格窗口 p2–p11，S | 正确 |
4953| | unknown，`,2026-03-10,stock_split,,2,1` | 记录存在性未知，已知没有可用记录 | S:871–879、917–919；E:126–128。`split record existence undetermined`，引用 `MISSING_SYMBOL at actions:a:2`，S。但 missingEvidence 写 `Whether a usable corporate action record exists … cannot be determined` | **措辞错误，J-04** |
4954| | not-provided，没有 actions 文件 | 未提供，不能核实，无确定缺失句 | W:231–233；S:883–892、920–922；E:129–131。`No actions file was provided, so whether a corporate action record declares a split at this date cannot be determined`，S | 正确 |
4955| | 当日 certain 被删＋空 symbol 被删 | dropped 优先，未知行仍须引用 | S:843–851、972–985。a2 进入 DROPPED_ACTION_RECORD，a3 进入可能覆盖组，S | 正确 |
4956| | usable＋当日 certain 被删＋空 symbol 被删 | 保留可用记录，降级并引用全部受影响行 | S:696–722、444。`fall in the judged window (actions:a:3) and may fall … (actions:a:4)`，C→I | 正确 |
4957| | unavailable＋同角色 dropped | 整文件不可用不能证明记录缺失 | W:205–227、234–261。标准 Worker 中 actions 整文件解析拒绝返回空 rows 和 droppedRows；actions 验证只有行数限额且先经过解析限额，此组合无正常可达输入 | Worker 路径无反例；未将人为矛盾的核心输入当作真实样本 |
4958| 
4959| 六档典型输入均未误升为 F；只有 absent 出现确定无记录陈述。unknown 档存在性与可用性的文字精度仍有残余。
4960| 
4961| ### 2.3 第二组：窗口内异日被删拆股
4962| 
4963| 窗口边界判断见 S:202–213、239–259、645–655、806–814。
4964| 
4965| | 场景 | 预期 | 实际路径与陈述 | 判定 |
4966| |---|---|---|---|
4967| | ① `X,2026-03-09,stock_split,,-2,1` | absent＋异日证据 | S:835–859、903–934。`A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown.`，S | 正确 |
4968| | ② 日期改为 2026-01-05 | 窗外不影响 | S:211–212、254–258。无 OFF_DATE_DROPPED_SPLIT，无对应窗口引用，仍 absent/S | 正确 |
4969| | ③ 异日 certain＋当日空 symbol | unknown＋异日单列 | S:837–850、903–934。a2 单列异日，a3 支撑存在性未知，S | 档位及引用正确，unknown 通用措辞见 J-04 |
4970| | ④ 异日 certain＋当日 certain | dropped，两个日期分开引用 | S:835–859、861–869、903–911。当日 a3，异日 a2，S | 正确 |
4971| | ⑤ `,2026-03-09,stock_split,,-2,1` | 日期排除当日身份，symbol 只影响窗口归属 | S:832–845；E:126–128。进入 unknown，出现 `dropped rows with unknown attribution may include one`，没有披露已知异日 | **错误，J-04** |
4972| | ⑤补充 `X,2026-03-09,mistyped,2,,` | 日期可靠、类型未知，只能影响窗口 | S:839、871–879。仍以该异日行表示当日存在性无法判断 | **错误，J-04** |
4973| | ⑤对照 `X,wrong,stock_split,,2,1` | 日期无法确定，确实可能为当日 | S:254–258、839–845。unknown，`INVALID_DATE at actions:a:2`，S | 存在性判定正确 |
4974| | ⑥ 窗口首日 03-03、末日 03-16 | 两端均包含 | S:209–212、855–859。两个日期分别出现在单列解释中，引用 a2、a3 | 正确 |
4975| | ⑥ 截断窗口，03-12 另有已记录锚点 | 03-11 包含、03-12 排除于前一个跳变窗口 | S:209–210、650–654、810–811。03-10 finding 仅引用 `dated 2026-03-11 (actions:a:3)` | 正确 |
4976| | 双腿合并 100→50→25，03-11 被删 | 不冒充首腿 03-10 记录 | S:740–765、903–934、1079–1085。合并事件日期为 03-10，03-11 在窗口中单列 | 正确 |
4977| | usable＋异日被删 | usable 记录保留，窗口降级 | S:696–722、397–405。a2 为可用记录，a3 在 DROPPED_ROWS 引用，C→I | 正确；有记录路径使用通用窗口证据 |
4978| 
4979| **关于偏离②**：在 symbol、日期、类型均可靠且日期不同的原始情形，异日行足以排除当日身份，因此保留 absent 可证。实现仍将部分可靠异日行送入 unknown，并在措辞中赋予其当日候选可能性，属于 J-04 的扩展反例。
4980| 
4981| ### 2.4 第三组：现金身份三分类
4982| 
4983| 现金作用域并集由 D:903–958 建立。分类发生在 D:517–525。最终证据由 D:526–571、595–610、638–684、764–783 产生。
4984| 
4985| | 场景与关键行 | 预期 | 实际路径与陈述 | 判定 |
4986| |---|---|---|---|
4987| | ① 当日 `X,2026-03-10,cash_dividend,bad,,` | certainCash，证明身份、金额未知 | D:520–525、533–539。`Every cash distribution record for 2026-03-10 was dropped during parsing or validation`，a2，I | 正确 |
4988| | ② A，`mistyped`＋`X,wrong,cash_dividend,2,,` | unknown，不声称当日现金存在 | D:540–550。`whether a cash distribution record exists cannot be determined for 2026-03-10`，I。随后将全部引用描述为 unknown type | 原身份修复成立；引用表述见 J-05 |
4989| | ② B，当日现金 bad＋wrong 日期现金 | 保留当日 certain，限定可能行 | D:533–539。`Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10`，a2、a3，I | 正确 |
4990| | ② symbol 变体，`mistyped`＋`,2026-03-10,cash_dividend,2,,` | unknown，归属不确定 | D:522–524、540–550。`unreliable attribution`，无确定现金身份，I | 身份正确；同样存在 J-05 措辞问题 |
4991| | ③ 03-10 mistyped＋03-11 certain 现金 bad | 03-10 不可证明现金存在，明确 03-11 是他日 | D:522–523、541–544。`their symbol or date cannot be proven`，但 a3 两字段均可靠 | **错误，J-01** |
4992| | ③ 03-10、03-11 均为 certain 现金 bad | 分别证明各日；他日仅影响联合计算 | D:526–529。03-10 解释称他日记录 `may also involve 2026-03-10`；03-11 对称发生 | **错误，J-01** |
4993| | ③ 他日组自身 | 每组自身身份独立 | D:520–521、533–535。03-11 仍输出 `Every cash distribution record for 2026-03-11 was dropped` | 自身身份正确，交叉限定错误 |
4994| | ④ certain＋possible＋unknownType | 三类均陈述，金额未知 | D:533–539、768–780。三类文字均存在，a2/a4/a3 全部引用，I | 主分类正确；引用顺序确定，未逐类隔离 |
4995| | ⑤ 可用现金 2＋wrong 日期现金 | 仅列可用金额，可能行不证明当日身份 | D:553–571。`cashDividend=2 … (usable records only; dropped rows may add unknown amounts)`，actionRefs 仅 a2，I | 正确 |
4996| | 联合组均无可用金额 | 不输出确定 D、理论乘数 | D:595–610。`2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1` | **错误，J-02** |
4997| | 联合组一日可用 2、另一日 cash bad | 可用日与未知日分开陈述 | D:595–610。`2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1` | **错误，J-02** |
4998| | INCLUDES_CAPITAL_GAINS，联合组一日普通分配为正、另一日推导为负 | 负值反证引用真正发生矛盾的组 | D:426、638–650。`derivedOrdinary=2` 的证据声称 ordinary 为负 | **错误，J-03** |
4999| | INCLUDES_CAPITAL_GAINS，同日现金金额被删＋资本利得 3 | 缺失金额阻止确定语义矛盾 | D:426、432–433、638–650。`cashDividend=0, capitalGain=3, derivedOrdinary=-3` | **错误，J-03** |
5000| 
5001| **关于偏离③**：联合区间的共享降级有必要，实际身份解释不满足证明精度。可靠日期为 03-11 的行对 03-10 的联合计算有影响，但其属于 03-10 的可能性已被排除。实现复用了归属不可靠行的解释模板，不能接受。
5002| 
5003| ### 2.5 第四组：跨文件同行号逐行身份
5004| 
5005| | 场景 | 预期 | 实际代码路径与陈述 | 判定 |
5006| |---|---|---|---|
5007| | prices 第 6 行确定＋actions 第 6 行可能 | 两组唯一可辨 | T:317–339；S:264–278、974–979。`fall in the judged window (prices:p:6) and may fall in the judged window (attribution unknown) (actions:a:6)` | 正确 |
5008| | 同文件确定＋可能 | 格式统一 | T:332–339。`(actions:a:2)` 与 `(actions:a:3)` 分组 | 正确 |
5009| | distribution 跨文件第 6 行 | CODE observed 对应 RowRef | D:652–684。`MISSING_SYMBOL at actions:a:6`、`INVALID_NUMBER at prices:p:6` | 正确 |
5010| | session 跨文件第 6 行 | daily 与 intraday 分离 | Session:350–379。`INVALID_NUMBER at intraday:i:6`、`INVALID_NUMBER at prices:p:6` | 正确 |
5011| | validation 锚点 | hypothesis 与 RowRef.file 一致 | E:400–425、498–516。`Validation issue INVALID_NUMBER (ERROR) at prices:p:6` | 正确 |
5012| | 三文件同行号 | 三种身份分别可追溯 | W:123–130；本轮 `three` 样本。p6、a6、i6 均在各自适用的 finding 中保留 | 正确 |
5013| | JSON、HTML、CSV 导出 | 保留完整身份 | `src/io/export.ts:56、85–119、168–211、215–227、274`。本轮三种渲染结果逐一断言三个身份存在 | 正确 |
5014| | CSV 公式防护 | 既有保护不退化 | `src/io/export.ts:145–165、168–175、191–211`。字段仍经 csvField，原导出回归通过 | 正确 |
5015| 
5016| 单一确定性集合在 T:337–338 返回简短覆盖句，不重复列出行列表，但 observed 和 RowRef 仍携带完整身份。R5 允许这一呈现方式，本轮不另计缺陷。
5017| 
5018| ### 2.6 第五组：rowCount 对账
5019| 
5020| 对账式采用字典 `docs/DATA_DICTIONARY.md:277` 的口径。
5021| 
5022| - P 为解析成功数。
5023| - D 为解析阶段 droppedRows 数。
5024| - U 为已遇但因整文件拒绝而未处理的记录数。
5025| - 正常或非限额拒绝时，`rowCount = P + D + U`。
5026| - TOO_MANY_ROWS 时，报告计数采用 `min(P + D + U, limit+1)` 并披露。
5027| 
5028| | 场景 | 实测对账 | 代码路径和披露 | 判定 |
5029| |---|---|---|---|
5030| | 正常文件，四条非空记录，一条数值错误 | `4 = 3 + 1 + 0` | CSV:464–476、630–650；空行和纯空白排除 | 正确 |
5031| | 未终止尾引号吞两行 | `4 = 1 + 3 + 0` | CSV:219–226、472、640–650；Q14 | 正确 |
5032| | actions 10,005 条普通数据 | 实际已遇 10,005，报告 10,001 | CSV:501–512；A:137–144。`counting stopped at 10001 encountered records`，limitations 明示 `the true encountered record count may be higher` | 正确，存在实现用语细节 |
5033| | R5 原始重复表头＋10,003 条现金记录 | `10004 = 0 + 0 + 10004` | CSV:493–499，MULTI_LAYER_HEADER，无封顶句 | 正确 |
5034| | 特意构造重复表头＋10,004 条现金记录 | `10005 = 0 + 0 + 10005` | 同上，本轮 `multi` 的 manifest 为 10005 | 正确 |
5035| | prices 重复表头＋100,001 条数据 | `100002 = 0 + 0 + 100002` | CSV:493–499；Q9 精确断言 | 正确 |
5036| | 表头 `"symbol"x`＋10,005 条 | `10005 = 0 + 0 + 10005` | CSV:476–489，INVALID_CSV | 正确 |
5037| | 表头 `"symbol` 未闭合吞 10,005 行 | `10005 = 0 + 0 + 10005` | CSV:219–226、483–488，PARSE_UNTERMINATED_QUOTE | 正确 |
5038| | prices 表头末列引号吞 100,002 行 | `100002 = 0 + 0 + 100002` | `fix5-regressions.test.ts:244–252`，实际运行通过 | 正确 |
5039| | 真正缺少必需列 ex_date，限额内 1 行 | `1 = 0 + 0 + 1` | CSV:516–525，MISSING_REQUIRED_COLUMN | 正确 |
5040| | 同样结构缺陷叠加 10,005 条 | `10001 = min(10005,10001)` | CSV:501–512 先于 resolveColumns，TOO_MANY_ROWS 优先 | 正确，封顶披露适用 |
5041| | FILE_TOO_LARGE，25 MiB＋1 字节 | `0 = 0 + 0 + 0` | CSV:333–342、841 | 正确 |
5042| | INVALID_UTF8，字节 FF | `0 = 0 + 0 + 0` | CSV:841–851 | 正确 |
5043| | EMPTY_FILE，零字节 | `0 = 0 + 0 + 0` | CSV:426–443 | 正确 |
5044| | 21 个 symbol，验证阶段 TOO_MANY_SYMBOLS | parser `21 = 21 + 0 + 0`，validation 保留 0 | `validate.ts:41–48`；W:165–178、190、205–219。manifest 保留 21，无封顶句 | 正确 |
5045| 
5046| **计数路线裁定：接受偏离①。**
5047| 
5048| `countEncountered` 现已遍历完整 records，表头未终止引号吞并行在 CSV:486 单独计入。因此非限额拒绝没有截断需要披露。
5049| 
5050| 两点需要在后续维护时保持清晰。
5051| 
5052| 1. 缺少结构必需列且超限时，现有优先级是行数拒绝先发生。不能笼统宣称所有存在表头结构问题的输入都会报告全量。
5053| 2. `counting stopped` 是裁定要求保留的输出用语。内部实现已经完成全量扫描，然后才将报告值限制为 limit+1。该措辞可理解为报告计数停止于此；不能据此推断解析器提前中断或节省了扫描成本。本轮不将这一实现细节另计缺陷。
5054| 
5055| ### 2.7 第六组：结论方向与证据精度汇总
5056| 
5057| | 检查属性 | 当前实现 | 结果 |
5058| |---|---|---|
5059| | 拆股一致结论遇作用域内被删行 | S:190–194、444 | C→I，正确 |
5060| | 拆股已确认矛盾遇作用域内被删行 | 同上；Q17 | F→S，正确 |
5061| | 无可用拆股记录的跳变 | S:1005–1010 | S 上限，无成交量时 I，正确 |
5062| | 分配存在被删现金、可能现金或未知类型 | D:432–433、488–499 | I，正确 |
5063| | 分配存在被删拆股因子 | D:482–493 | I，正确 |
5064| | session 存在被删 intraday 或日线 | Session:246–260 | I，正确 |
5065| | 存在性档位句 | S:830–934；E:124–134 | 有残余，J-04 |
5066| | 现金身份、金额、乘数句 | D:517–571、595–610、638–650 | 有残余，J-01、J-02、J-03、J-05 |
5067| | 确定/可能覆盖句与文件身份 | T:317–339，三个审计模块 | 正确 |
5068| | 计数句与封顶披露 | CSV:464–512；A:137–144 | 正确 |
5069| | 未提供文件、不可用文件 limitations | A:121–144；W:205–233 | 正确 |
5070| 
5071| 本轮业务场景中没有发现输入不完整导致误 C 或误 F 的实例。验证模块针对负拆股比例等已解析的确定数值矛盾独立产生 F，符合 E:429–452 的验证分级规则，不应误算作拆股业务结论升级。
5072| 
5073| ---
5074| 
5075| ## 3. 回归抽查
5076| 
5077| ### 3.1 AA-01–AA-08 精确集合
5078| 
5079| **结论：正确。**
5080| 
5081| 依据 `tests/unit/audit.test.ts:75–115`，测试比较排序后的完整 category/status 多重集合，同时验证报告结构和证据非空。
5082| 
5083| | Fixture | 期望完整集合 | 实际 | 一致 |
5084| |---|---|---|---|
5085| | AA-01 | SPLIT:C | SPLIT:C | 是 |
5086| | AA-02 | SPLIT:C | SPLIT:C | 是 |
5087| | AA-03 | SPLIT:S | SPLIT:S | 是 |
5088| | AA-04 | DISTRIBUTION:C | DISTRIBUTION:C | 是 |
5089| | AA-05 | DISTRIBUTION:I | DISTRIBUTION:I | 是 |
5090| | AA-06 | DISTRIBUTION:I | DISTRIBUTION:I | 是 |
5091| | AA-07 | SESSION:S | SESSION:S | 是 |
5092| | AA-08 | SESSION:I | SESSION:I | 是 |
5093| 
5094| 合计 8 个业务 finding，错误 CONFIRMED 为 **0**。
5095| 
5096| ### 3.2 实际测试命令与结果
5097| 
5098| 在临时副本执行完整基线：
5099| 
5100| ```bash
5101| npm test -- --no-cache --maxWorkers=2
5102| ```
5103| 
5104| ```text
5105| Test Files  39 passed (39)
5106| Tests       394 passed (394)
5107| Duration    18.82s
5108| ```
5109| 
5110| 首次普通沙箱运行有 23 项失败，均涉及 `spawnSync python3 EPERM`。获准在临时副本重跑后，上述 394 项全部通过，包含 Python oracle 对照和 250k validation 用例。
5111| 
5112| 定向运行：
5113| 
5114| ```bash
5115| npm test -- --no-cache repro-r5 fix5-regressions round6 --reporter=verbose
5116| ```
5117| 
5118| 在补充反例断言之前，结果为：
5119| 
5120| | 测试集 | 通过 |
5121| |---|---:|
5122| | `repro-r5-astra.test.ts` | 6/6 |
5123| | `repro-r5-coordinator.test.ts` | 17/17 |
5124| | `fix5-regressions.test.ts` | 14/14 |
5125| | 本轮 Worker 观察与确定性测试 | 1/1 |
5126| | 合计 | **38/38** |
5127| 
5128| 另外对工作树中已有、未纳入被审 commit 的 `evidence/review/repro-r6-coordinator.test.ts` 快照进行了补充运行。结果为 **14 passed / 2 failed**，两项失败均为联合区间他日现金归属措辞，对应 J-01。该文件仅作为补充行为观察，没有作为 `0e2e141` 的既有回归基线。
5129| 
5130| 最终自构造探针：
5131| 
5132| ```bash
5133| npm test -- --no-cache round6 --reporter=verbose
5134| ```
5135| 
5136| ```text
5137| Tests  8 failed | 1 passed (9)
5138| ```
5139| 
5140| 其中通过项生成完整观察样本，八项失败为刻意按期望行为编写的反例断言，分别落到 J-01–J-05。
5141| 
5142| ### 3.3 FIX5_REPORT §4 五处断言改写
5143| 
5144| 实际比对了 `25aedb0^` 与 `edbb020` 之间的测试差异及原迁移文件。
5145| 
5146| | 改写 | 核实位置 | 评价 |
5147| |---|---|---|
5148| | L-04，10005→10004 | `repro-r5-astra.test.ts:175–188` | **算术纠正，强度不变**。首表头不计，重复表头 1＋现金 10003。仍会拒绝错误 10001。 |
5149| | K-05 两处覆盖列表 | `fix4-regressions.test.ts:185–221` | **改强**。精确断言角色、文件名、行号及其确定性分组。 |
5150| | K-02 dropped 行 | `fix4-regressions.test.ts:116–129` | **改强**。保留错误码并验证文件身份。 |
5151| | Q14 DUPLICATE_SYMBOL_DATE | `repro-r4-coordinator.test.ts` Q14 | **改强**。错误码和行号保留，增加角色与文件名。 |
5152| | K-04 封顶句 | `fix4-regressions.test.ts:272–294` | **改强**。保留 limit+1，并明确真实计数可能更高。 |
5153| 
5154| `repro-r5-coordinator.test.ts` 与历史迁移源逐文件对比未发现差异。
5155| 
5156| **五处改写均未弱化原始断言。**
5157| 
5158| ### 3.4 fix5-regressions 14 项证明力
5159| 
5160| | 用例位置 | 用例内容 | 证明力评价 |
5161| |---|---|---|
5162| | :73 | 异日拆股单列 | 强，检查日期、行身份、RowRef、关系未知及 absent |
5163| | :96 | 窗外异日 | 有效，检查无异日证据及 absent；未精确比较整体状态 |
5164| | :110 | 当日＋异日 | 强，分别检查两组 RowRef |
5165| | :130 | 异日＋未知归属 | 有效，检查 unknown 和异日证据 |
5166| | :154 | symbol 不可靠现金 | 有效，检查 I、未知金额及拒绝当日身份 |
5167| | :173 | 联合区间他日现金 | **部分证明**，只检查未断言当日存在、他日身份成立，漏过错误的归属不可证明句及 `D=0` |
5168| | :198 | distribution 身份 | 有效，检查确定/可能分组身份；输入实际为同文件 |
5169| | :220 | session 身份 | 部分证明，只检查两个身份存在，未严格检查对应组 |
5170| | :244 | 表头 tokenizer 吞行超限 | 强，精确断言 100002 |
5171| | :254 | TOO_MANY_ROWS 披露 | 强，精确计数和 limitations，两者都检查 |
5172| | :273 | MULTI_LAYER_HEADER 超限 | 强，精确计数并拒绝错误封顶句 |
5173| | :293 | 未提供 actions | 有效，检查 hypothesis、两个可选角色 limitations |
5174| | :304 | 合法空 actions | 有效，肯定 absent 并排除 not-provided |
5175| | :315 | 已提供被拒绝 | 有效，检查 MULTI_LAYER_HEADER 及排除 not-provided |
5176| 
5177| 另外，R5 Astra L-03 与协调员 Q8 的既有断言使用文件名出现条件的逻辑 OR，无法证明两个文件身份均存在且绑定正确。本轮通过独立构造的 `three` 和 `cross` 样本补足这一点。实现本身通过。
5178| 
5179| ### 3.5 K-01 对齐可证性
5180| 
5181| **结论：正确，未退化。**
5182| 
5183| 关键实现为 CSV:573–584、590–624、648–650。fix-5 的 csv.ts diff 仅涉及此前的计数区域，没有修改这些判定。
5184| 
5185| | 输入 | 预期和实际 |
5186| |---|---|
5187| | `X,2026-03-10,50,50,50,50,50,"2` | 八列对齐，末列未终止。Q1 只有 X→I，Y 保持 C。 |
5188| | `Y,2026-03-11,X,"bad` | 早引号且字段少于表头。`repro-r4-astra.test.ts:163–177`，X/Y 均 I。 |
5189| | `X,2026-03-10,50,50,50,50,50,50,"2` | 九列对八列表头，全部归属不可靠。Q2，X/Y 均 I。 |
5190| | 末列未终止且原结论为 F | Q17，X→S，Y 保持 F。 |
5191| | 未终止吞两行 | Q14，对账为 4，吞并行均独立计入 dropped。 |
5192| 
5193| ### 3.6 确定性序列化
5194| 
5195| **结论：正确。**
5196| 
5197| - `audit.ts:58–70、215–216` 按类别、symbol、日期、首引用、code、hypothesis 排序并分配 ID。
5198| - `audit.ts:167–170、222` 对 manifest 按角色和文件名排序。
5199| - `export.ts:45–119` 显式构造序列化对象和键序。
5200| - `audit.test.ts:125–126、198–214` 检查连续 ID、固定 createdAt 字节一致性及仅改变时间的影响。
5201| - `export.test.ts:73–123、154–164` 检查序列化结构及排序。
5202| - D:935–958 的 `Set` 用于去重，输出由确定的遍历顺序加入数组。S:835–859 的 filter/map 也保留来源顺序。
5203| 
5204| 本轮 43 个 Worker 场景分别运行两次，统一 `createdAt` 后比较 `serializeReport` 完整字符串，全部字节一致。额外核心调用用例也在固定时钟下通过。
5205| 
5206| 某些被删行列表按解析阶段和验证阶段顺序排列，可能出现 `5,2` 或 `2,4,3`。它们没有按物理行号递增，但相同输入的结果稳定，当前确定性契约成立。
5207| 
5208| ### 3.7 性能门禁证明力
5209| 
5210| **结论：既有 R-25 加强面保留；超限全量扫描的额外成本未被专门测量。**
5211| 
5212| `tests/privacy/perf.spec.ts:57–75、84–96、99–125` 仍执行每次映射完成检查、manifest 精确行数检查、三次测量取最小值及原始 attempts 记录。
5213| 
5214| | 门禁 | 断言 | 已提交 attempts，ms | 最小值 | 限额 |
5215| |---|---|---|---:|---:|
5216| | 50k daily | prices=50000 | 864、837、864 | 837 | 5000 |
5217| | 250k intraday | prices=2500、intraday=250000、存在 SPLIT finding | 2938、4075、3901 | 2938 | 8000 |
5218| 
5219| 数据来自 `evidence/test_logs/T012-perf.txt`。本轮未重新执行浏览器性能门禁，不将历史耗时作为本轮实测。
5220| 
5221| 注意以下证明边界。
5222| 
5223| - `scripts/gen-perf-data.mjs:30–40` 的 50k 是平价数据，没有植入拆股。
5224| - 第 1250 日的植入异常位于 250k 配套日线。当前测试检查 SPLIT 类别存在，未进一步锁定 symbol、日期、状态。
5225| - CSV:466–475 的完整计数遍历是线性扫描。普通合法 250k 文件此前也必须扫描完，因此该路径没有新增提前退出损失。
5226| - 超限且小于 25 MiB 的文件，以及表头拒绝叠加极高记录数，不在现有两项浏览器性能门禁的独立计时覆盖内。
5227| - T:110–116 的 100k prices、10k actions、250k intraday、25 MiB 文件上限未放宽。
5228| 
5229| 以上属于门禁覆盖范围限制，现有证据不足以判定性能回退。本轮不将其计作已确认 J 项。
5230| 
5231| ### 3.8 FIX5_REPORT §5 六项偏离
5232| 
5233| | 项目 | 本轮裁定 | 依据 |
5234| |---|---|---|
5235| | ① 非限额拒绝全量计数 | 接受 | 无静默封顶，吞并行路径完整，对账成立 |
5236| | ② 异日行不强制 unknown | 原场景接受，扩展场景仍有问题 | certain 异日可排除当日；部分可靠异日进入错误解释，J-04 |
5237| | ③ 他日 certain 现金按 possible | **不接受现有措辞** | 共享区间影响成立，本组日期可能性陈述不成立，J-01 |
5238| | ④ 可选文件由 limitations 分散承载 | 接受 | W:145、154、231–233；A:121–144。未提供 actions 时无分配检查，未提供 intraday 时无 session 检查，三角色拒绝独立列明 |
5239| | ⑤ e2e 重生成噪声隔离 | 接受 | `git diff --name-only 25aedb0^ edbb020` 未包含重生成截图或 T012 原始性能文件 |
5240| | ⑥ validate 250k 超时后重跑 | 接受 | `evidence/test_logs/FIX5-2-gates.txt:10、56、60` 保存干净结果，本轮完整 394 项亦重新通过。历史首次负载数值未独立复测 |
5241| 
5242| ---
5243| 
5244| ## 4. 新发现
5245| 
5246| ### J-01 — P1：联合区间中日期已确定的现金行被描述为归属未知
5247| 
5248| **位置**
5249| 
5250| - `src/core/distribution-audit.ts:520–529`
5251| - `src/core/distribution-audit.ts:540–544`
5252| - `src/core/distribution-audit.ts:768–782`
5253| - `src/core/distribution-audit.ts:931–958`
5254| 
5255| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03、L-02 逐字段可靠性与现金身份证明契约。
5256| 
5257| **触发 A**
5258| 
5259| 使用 03-09、03-12 两个价格端点，输入：
5260| 
5261| ```csv
5262| X,2026-03-10,mistyped,2,,
5263| X,2026-03-11,cash_dividend,bad,,
5264| ```
5265| 
5266| 第二行的 symbol、日期和现金类型均可靠，只有金额无法解析。
5267| 
5268| **实际输出**
5269| 
5270| 03-10 的 `DIST.ACTION_RECORD`：
5271| 
5272| > dropped cash-type record(s) with unreliable attribution exist, but their symbol or date cannot be proven
5273| 
5274| **触发 B**
5275| 
5276| ```csv
5277| X,2026-03-10,cash_dividend,bad,,
5278| X,2026-03-11,cash_dividend,bad,,
5279| ```
5280| 
5281| 03-10 的实际输出：
5282| 
5283| > Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven.
5284| 
5285| 03-11 组发生对称错误。
5286| 
5287| **错误原因**
5288| 
5289| D:522–523 将所有未满足「certain 且本组同日」的可靠现金行放入 `possibleCashDropped`。该集合同时包含真正归属未知行和已经证明属于他日的行。两者共用 D:526–529 的解释模板。
5290| 
5291| **预期**
5292| 
5293| 应分别陈述：
5294| 
5295| - 可靠的本组现金身份；
5296| - 归属字段未知、可能属于本组的现金行；
5297| - 已知位于联合区间其他日期、仅影响联合计算的现金行。
5298| 
5299| 他日行应明确日期和 RowRef，不得称其可能属于本组日期。
5300| 
5301| **本地复现**
5302| 
5303| 附件 `round6.test.ts` 的 `other` 与 `both` 样本。两个反例断言均失败。额外协调员 Q2 两个分支独立复现。
5304| 
5305| 结论均为 I，未误升。
5306| 
5307| ---
5308| 
5309| ### J-02 — P1：联合区间 supportingEvidence 将未知现金金额呈现为零
5310| 
5311| **位置**
5312| 
5313| - `src/core/distribution-audit.ts:417–433`
5314| - `src/core/distribution-audit.ts:488–490`
5315| - `src/core/distribution-audit.ts:525、553–554`
5316| - `src/core/distribution-audit.ts:595–610`
5317| 
5318| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03 金额未知契约。
5319| 
5320| **触发**
5321| 
5322| ```csv
5323| X,2026-03-10,cash_dividend,bad,,
5324| X,2026-03-11,cash_dividend,bad,,
5325| ```
5326| 
5327| 两个 ex-date 均处于同一观察区间，均没有可用金额。
5328| 
5329| **实际输出**
5330| 
5331| `DIST.ACTION_RECORD` 正确声明：
5332| 
5333| > amounts unknown (no usable cash distribution record)
5334| 
5335| 同一个 finding 的 `DIST.INTERVAL_JOINT.observed` 却输出：
5336| 
5337| ```text
5338| 2026-03-10: D=0, multiplier=1; 2026-03-11: D=0, multiplier=1
5339| ```
5340| 
5341| 其 RowRef 只有 p2、p3，没有引用造成金额未知的 a2、a3。
5342| 
5343| 再将第一行改成可用金额 2，实际输出：
5344| 
5345| ```text
5346| 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=0, multiplier=1
5347| ```
5348| 
5349| **错误原因**
5350| 
5351| 主计算已经通过 `missingAmount` 和 `theoryBroken` 阻止了不可靠的理论乘数参与裁定。D:595–610 的补充解释另行从 `clusterEvents` 计算 D 和乘数，缺少相同的可计算性约束。空 actions 集合的内部零占位因而进入用户可见证据。
5352| 
5353| **预期**
5354| 
5355| 无可用金额的日期应显示 `D=unknown`、乘数不可计算，并引用相应被删行。联合证据应说明为什么无法完成联合比较。
5356| 
5357| **本地复现**
5358| 
5359| 附件 `both`、`other`、`knownOnly` 样本。`J-02 unavailable amount never rendered as D=0` 断言失败。
5360| 
5361| 结论保持 I。此项是 K-03 最直接的残余反例。
5362| 
5363| ---
5364| 
5365| ### J-03 — P1：字段语义矛盾证据错误归属，并可能使用缺失金额证明负值
5366| 
5367| **位置**
5368| 
5369| - `src/core/distribution-audit.ts:407–433`
5370| - `src/core/distribution-audit.ts:638–650`
5371| - `src/core/distribution-audit.ts:816–821`
5372| 
5373| **规格依据**：PROJECT_BOOK §6.3、§6.5、§7.4；IMPLEMENTATION_PLAN §0；K-03 金额及证据引用契约。
5374| 
5375| 配置 `dividendsFieldSemantics = INCLUDES_CAPITAL_GAINS`。
5376| 
5377| **触发 A：联合区间的其他日期出现负值**
5378| 
5379| ```csv
5380| X,2026-03-10,cash_dividend,2,,
5381| X,2026-03-11,capital_gain_distribution,3,,
5382| ```
5383| 
5384| 03-10 的实际反证：
5385| 
5386| ```text
5387| cashDividend=2, capitalGain=0, derivedOrdinary=2
5388| ```
5389| 
5390| 对应解释：
5391| 
5392| > The Dividends field is declared to include capital gains, yet the cash_dividend total is smaller than the capital-gain total: subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
5393| 
5394| 该项只引用 a2。其自身观察值为 `2−0=2`，无法证明负值。
5395| 
5396| **触发 B：同日现金金额被删**
5397| 
5398| ```csv
5399| X,2026-03-11,cash_dividend,bad,,
5400| X,2026-03-11,capital_gain_distribution,3,,
5401| ```
5402| 
5403| 实际输出：
5404| 
5405| ```text
5406| cashDividend=0, capitalGain=3, derivedOrdinary=-3
5407| ```
5408| 
5409| 随后确定陈述记录与声明矛盾。将 `bad` 改为 `4` 的对照样本中，实际推导变为 `4−3=1`，此语义矛盾消失。
5410| 
5411| 另在合成组与其他负值组联合时，复现了：
5412| 
5413| ```text
5414| cashDividend=0, capitalGain=0, derivedOrdinary=0
5415| ```
5416| 
5417| 同样被用于负值反证。
5418| 
5419| **错误原因**
5420| 
5421| D:426 使用 `clusterEvents.some(...)` 产生联合区间级 `ordinaryNegative`，D:638–650 填入当前组金额和当前组引用。同时，`ordinaryNegative` 的反证生成没有排除不可证明的缺失现金金额。
5422| 
5423| **预期**
5424| 
5425| 只有在相应日期金额足够完整时才断言语义矛盾。若联合区间内某个日期确有矛盾，应标明该日期、真实推导值及对应引用。金额不足时应明确无法验证。
5426| 
5427| **本地复现**
5428| 
````

