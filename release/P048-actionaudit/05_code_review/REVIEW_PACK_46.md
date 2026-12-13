## evidence/review/astra_output_round7.txt (part 4/5)
SHA-256: 853b56a447c07a154ee6fa1233a3e8326be477f5ee438b7b164e0625ebf66d53
Bytes: 422927
Lines: 5953
Part: 4/5, lines 3691-5302

````text
3691| evtype X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; whether one exists cannot be determined (dropped rows with unknown attribution may include one). The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
3692| leg X close moved by a split-like ratio of 2 on 2026-03-10 (candidate 2:1, window-median volume ratio 2) with no usable split action record; the only dropped candidate rows are reliably dated 2026-03-06 (not the event date), so they cannot be split records for this date, but whether they all belong to this symbol cannot be determined. The window-median price ratio is within tolerance of the candidate split ratio; a price ratio alone can never confirm a split.
3693| all X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (distribution amounts unknown: no usable cash distribution record). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. A dropped cash record dated 2026-03-11 (actions:a:5) is proven to belong to another ex-date of the joint interval and is not a record for 2026-03-10. A dropped cash-type record reliably dated 2026-03-11 (actions:a:6) is not a record for 2026-03-10, although whether it belongs to this symbol cannot be proven. Additional dropped row(s) with unknown type (actions:a:3, actions:a:8) may also involve a cash distribution. A dropped row reliably dated 2026-03-11 (actions:a:7) has unknown type and is not a record for 2026-03-10. All amounts are unknown.
3694| ct X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary -1, capital gain 3, usable records only (dropped rows may add unknown amounts)). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. Cash distribution records declare distributions on 2026-03-10; same-day records are merged. The cash_dividend records transcribe a Dividends field that already includes capital gains, so the ordinary amount is derived by subtracting the capital-gain total. The amounts sum only the usable records; dropped rows may add unknown amounts.
3695| 
3696| exec
3697| /bin/bash -lc "node_modules/.bin/vitest run --no-cache --reporter=verbose tests/unit/repro-r6-*.test.ts tests/unit/fix6-regressions.test.ts > /tmp/R7/focused.txt; tail -10 /tmp/R7/focused.txt; wc -l /tmp/R7/worker.jsonl; sed -n '157,171p' src/core/evidence.ts; grep -n -E 'SPLIT.HYPOTHESIS|ratio' src/core/split-audit.ts|tail -12" in /home/hatch/workspace/p048-establishment-r7
3698|  succeeded in 2177ms:
3699|  ✓ tests/unit/repro-r6-astra.test.ts > J-04 split unknown tier treats reliably off-date rows as event-date candidates > A2: type-unreliable row reliably dated 03-09 must not support event-date undeterminability 97ms
3700|  ✓ tests/unit/fix6-regressions.test.ts > fix6-2 J-04 split off-date tier branches > certain off-date split plus symbol-unreliable off-date row keeps unknown tier and both disclosures 41ms
3701|  ✓ tests/unit/repro-r6-astra.test.ts > J-04 split unknown tier treats reliably off-date rows as event-date candidates > B: event-date unattributable row — missing evidence must distinguish usable from existing 58ms
3702|  ✓ tests/unit/repro-r6-astra.test.ts > J-05 mixed-type citation wording labels the whole cited set unknown-type > the unknown-type clause must be scoped to the type-unknown row only 4ms
3703| 
3704|  Test Files  3 passed (3)
3705|       Tests  35 passed (35)
3706|    Start at  06:51:19
3707|    Duration  1.78s (tests 61%, import 24%, transform 13%, worker 2%)
3708| 
3709| 49 /tmp/R7/worker.jsonl
3710| export function splitFindingDrafts(
3711|   hypotheses: readonly SplitHypothesis[],
3712|   checks: readonly SplitEventCheck[],
3713| ): FindingDraft[] {
3714|   const drafts: FindingDraft[] = [];
3715|   const anchoredRefs = new Set<string>();
3716| 
3717|   for (const hypothesis of hypotheses) {
3718|     if (!hypothesis.hasActionRecord || hypothesis.actionRef === undefined) continue;
3719|     const key = refKey(hypothesis.actionRef);
3720|     if (anchoredRefs.has(key)) continue;
3721|     anchoredRefs.add(key);
3722|     const fallbackRefs = [hypothesis.actionRef];
3723|     drafts.push({
3724|       category: 'SPLIT',
3725| 932:      formulaId: 'SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION',
3726| 942:      ? `A usable split ratio from the dropped split record (${droppedSplitText}); `
3727| 943:        + 'the record was provided but dropped before the audit, so its ratio is unknown.'
3728| 975:      formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
3729| 978:        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
3730| 982:        'The window-median volume ratio weakly corroborates the candidate split ratio; '
3731| 983:        + 'volume corroboration alone cannot confirm a split.',
3732| 987:      formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
3733| 990:        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
3734| 994:        'The window-median volume ratio does not support the candidate split ratio.',
3735| 998:      'Volume corroboration is unavailable because a window median volume is zero or missing.',
3736| 1002:      'The undeclared volume basis prevents judging volume corroboration.',
3737| 
3738| codex
3739| 我已用 49 组输入分别跑过修复前后的 Worker。按类别、symbol、日期和状态逐项对比，没有发现结论变化。异日拆股样本里，解释已排除当日候选，但 `observed` 仍写着 `split record existence undetermined`。我会把这个字段和三处正文分开裁定。
3740| exec
3741| /bin/bash -lc "python3 - <<'PY'
3742| import json
3743| for k,r,F,l,report,files in map(json.loads,open('/tmp/R7/worker.jsonl')):
3744|  if k in ['evtype','leg','all','mixed','gain','roc2','two','neg','bad','ab','singlecur']:
3745|   f=F[0];print(k,f['hypothesis'] if k in ['two','roc2'] else '',[(i['formulaId'],i['explanation'] if k in ['leg','evtype'] else i['observed'])for i in f['counterEvidence']],f['missingEvidence'][:2] if k in ['evtype','leg','all','gain','neg','singlecur'] else '')
3746| PY
3747| sed -n '45,76p' src/io/export.ts; git diff --name-status f3c272f"'^ HEAD -- tests/unit evidence/review/repro-r6*;git diff --name-status 31d86e2 HEAD -- src tests; cat /tmp/R7/probe.ts|tail -20' in /home/hatch/workspace/p048-establishment-r7
3748|  succeeded in 21ms:
3749| neg  [('DIST.COUNTER_EVIDENCE_SCAN', 'none')] ['The distribution inputs and semantics declarations are complete.']
3750| bad  [('DIST.DROPPED_ACTION', 'INVALID_CASH_AMOUNT at actions:a:2')] 
3751| gain  [('DIST.DROPPED_ACTION', 'INVALID_CASH_AMOUNT at actions:a:3')] ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_CASH_AMOUNT); the dropped cash amounts for 2026-03-10 are unknown.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.']
3752| two X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary -3, capital gain 3). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. Under the INCLUDES_CAPITAL_GAINS declaration the cash_dividend total is smaller than the capital-gain total for ex-dates 2026-03-10, 2026-03-11, yielding a negative derived ordinary amount. The records contradict the declared field semantics and the distribution cannot be judged. [('DIST.FIELD_SEMANTICS_CONTRADICTION', 'cashDividend=0, capitalGain=3, derivedOrdinary=-3')] 
3753| mixed  [('DIST.DROPPED_ACTION', 'UNKNOWN_ACTION_TYPE at actions:a:6; INVALID_CASH_AMOUNT at actions:a:2; UNKNOWN_ACTION_TYPE at actions:a:7; INVALID_CASH_AMOUNT at actions:a:3; MISSING_SYMBOL at actions:a:4; INVALID_DATE at actions:a:5; INVALID_DATE at actions:a:8')] 
3754| ab  [('SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN', 'split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2)'), ('SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION', 'dropped record(s) reliably dated inside the window but not at this date, with unknown attribution (MISSING_SYMBOL at actions:a:3)'), ('SPLIT.DROPPED_ROWS', 'MISSING_SYMBOL at actions:a:2; MISSING_SYMBOL at actions:a:3')] 
3755| roc2 X distribution ex-date 2026-03-10: observed Adj Close multiplier 1 (ordinary 0, capital gain 0, usable records only (dropped rows may add unknown amounts)). Ex-dates 2026-03-10, 2026-03-11 share one observation interval and are judged jointly. [('DIST.DROPPED_ACTION', 'INVALID_CASH_AMOUNT at actions:a:3')] 
3756| evtype  [('SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN', 'Whether a corporate action record declares a split at this date cannot be determined: dropped action row(s) whose attribution is unknown (actions:a:2) may include a split record for this symbol at this date, so the jump cannot be confirmed as a split.'), ('SPLIT.DROPPED_ROWS', '1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.')] ['No usable corporate action record is available for the suspected split; whether an original record declaring a split at this date exists cannot be determined (dropped action rows with unknown attribution: UNKNOWN_ACTION_TYPE at actions:a:2).', '1 dropped row(s) fall in the judged window and were dropped before the audit (UNKNOWN_ACTION_TYPE); the window input is incomplete.']
3757| leg  [('SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN', 'No usable split record is available for this date. The only dropped candidate row(s) are reliably dated 2026-03-06, which excludes them as records for the event date 2026-03-10; whether they belong to this symbol cannot be determined for the row(s) whose symbol attribution is unknown, so the window input is incomplete and the jump cannot be confirmed as a split.'), ('SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT', 'A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. The record(s) are not dated 2026-03-10, so they do not prove a split record for this jump.'), ('SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION', 'A dropped record reliably dated 2026-03-06 (actions:a:3) falls in the judged window; its reliable date excludes it as a record for the event date 2026-03-10, although whether it belongs to this symbol cannot be proven.'), ('SPLIT.DROPPED_ROWS', '2 dropped row(s) fall in the judged window (actions:a:2) and may fall in the judged window (attribution unknown) (actions:a:3), so the window medians were computed from incomplete input.')] ['No usable corporate action record is available for the suspected split. The dropped candidate row(s) are reliably dated 2026-03-06 and cannot be records for the event date; whether they belong to this symbol cannot be determined (symbol attribution unknown: MISSING_SYMBOL at actions:a:3). A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.', 'A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.']
3758| all  [('DIST.DROPPED_ACTION', 'UNKNOWN_ACTION_TYPE at actions:a:3; INVALID_CASH_AMOUNT at actions:a:2; UNKNOWN_ACTION_TYPE at actions:a:7; INVALID_CASH_AMOUNT at actions:a:5; INVALID_DATE at actions:a:4; MISSING_SYMBOL at actions:a:6; INVALID_DATE at actions:a:8')] ['7 dropped action row(s) falls in the interval (actions:a:3, actions:a:2, actions:a:7, actions:a:5) and may fall in the interval (attribution unknown) (actions:a:4, actions:a:6, actions:a:8) and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_CASH_AMOUNT, UNKNOWN_ACTION_TYPE, INVALID_CASH_AMOUNT, INVALID_DATE, MISSING_SYMBOL, INVALID_DATE); the dropped cash amounts for 2026-03-10 are unknown; whether the cash-type rows with attribution unknown belong to this symbol and date is unknown; the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval and their amounts are unknown; the dropped cash-type record(s) reliably dated 2026-03-11 are not records for 2026-03-10, and whether they belong to this symbol is unknown; whether the unknown-type rows (actions:a:3, actions:a:8) involve a cash distribution for 2026-03-10 is unknown; the dropped row(s) reliably dated 2026-03-11 have unknown type and are not records for 2026-03-10.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.']
3759| singlecur  [('DIST.FIELD_SEMANTICS_CONTRADICTION', 'cashDividend=2, capitalGain=3, derivedOrdinary=-1')] ['Conflicting currencies (EUR, USD) prevent comparing amounts with prices.', 'Records consistent with the INCLUDES_CAPITAL_GAINS declaration (a cash_dividend total at least the capital-gain total), or a corrected field-semantics declaration.']
3760|   }
3761|   const sha256 = await sha256Hex(bytes);
3762|   return { role, fileName, byteSize: bytes.byteLength, rowCount, sha256 };
3763| }
3764| 
3765| function serializeEvidence(item: EvidenceItem): Record<string, unknown> {
3766|   const serialized: Record<string, unknown> = {
3767|     formula_id: item.formulaId,
3768|     observed: item.observed,
3769|   };
3770|   if (item.expected !== undefined) serialized.expected = item.expected;
3771|   serialized.row_refs = item.rowRefs.map((ref) => ({ file: ref.file, row: ref.row }));
3772|   serialized.explanation = item.explanation;
3773|   return serialized;
3774| }
3775| 
3776| function serializeFinding(finding: AuditFinding): Record<string, unknown> {
3777|   const serialized: Record<string, unknown> = {
3778|     id: finding.id,
3779|     category: finding.category,
3780|   };
3781|   if (finding.code !== undefined) serialized.code = finding.code;
3782|   serialized.status = finding.status;
3783|   serialized.severity = finding.severity;
3784|   if (finding.symbol !== undefined) serialized.symbol = finding.symbol;
3785|   if (finding.eventDate !== undefined) serialized.event_date = finding.eventDate;
3786|   serialized.hypothesis = finding.hypothesis;
3787|   serialized.supporting_evidence = finding.supportingEvidence.map(serializeEvidence);
3788|   serialized.counter_evidence = finding.counterEvidence.map(serializeEvidence);
3789|   serialized.alternatives = [...finding.alternatives];
3790|   serialized.missing_evidence = [...finding.missingEvidence];
3791|   return serialized;
3792| A	tests/unit/fix6-regressions.test.ts
3793| R100	evidence/review/repro-r6-astra.test.ts	tests/unit/repro-r6-astra.test.ts
3794| R100	evidence/review/repro-r6-coordinator.test.ts	tests/unit/repro-r6-coordinator.test.ts
3795| const JOINT_PRICES = [PRICE_HEADER,
3796|   'X,2026-03-09,100,100,100,100,100,1',
3797|   'X,2026-03-12,50,50,50,50,50,2'].join('\n');
3798| 
3799| import {serializeReport} from './src/io/export'
3800| const c='cash_dividend',g='capital_gain_distribution',s='stock_split'
3801| const cases={both:'10cbad/11cbad',half:'10c2/11cbad',neg:'10c2/11g3',bad:'10c!/10g3',gain:'10c2/10g!',two:'10g3/11g4',zero:'10c3/10g3/11g4',ord:'10c2/11g3',roc:'10r2/10c!/11c3',mixed:'10c!/11c!/_11c!/xxc!/10t/11t/xxt',other:'10t2/11cbad',unc:'10c2/11c3/xxc!',cur:'10c2/10g3/11c4',single:'10c2/_11c!',usable:'10s2',drop:'10s-',abs:'',none:'',reject:'',a1:'_09s-',a2:'09t2',b:'_10s2',ab:'_10s-/_09s-',cd:'09s-/_09s-',mix:'09t/_06s-',cash:'10c2',multi:'10c2/10s-',onlysplit:'10c2/10s-',realzero:'10r2/11r3',ok:'10c3/10g3/11c1',un:'10t/xxc!',same:'10c!/10c!/11c!',mixdate:'_09s-/xxs-',cur2:'10c2/11c3',roc2:'10r2/11c!',dup:'10c!/11c!/11c!',typ:'10t/11t/xxt',rocd:'10c2/10g3/10r!',good:'10c2/11c3',blank:'10c/10g3',uonly:'10c!/xxc!',evtype:'10t2',leg:'09s-/_06s-',all:'10c!/10t2/xxc!/11c!/_11c!/11t2/xxt2',usym:'10t2/_11c!',um:'10c2/10g!/11c3',roc3:'10r2/10r!',ct:'10c2/10g3/11c!',singlecur:'10c2/10g3'}
3802| for(const [id,spec] of Object.entries(cases)){
3803| const split=Object.keys(cases).indexOf(id)>=14&&Object.keys(cases).indexOf(id)<27||['mixdate','evtype','leg'].includes(id)
3804| const rows=spec?spec.split('/').map((str,i)=>{
3805| const [,u,d,t,v]=str.match(/^(_?)(..)(.)(.*)$/)
3806| return [u?'':'X','2026-03-'+d,({c,g,s,t:'mistyped',r:'return_of_capital'})[t],t=='s'?'':v=='!'?'-1':v,t=='s'?v=='-'?'-2':'2':'',t=='s'?'1':''].join(',')+(id.includes('cur')?i==1?',EUR':',USD':'')
3807| }):[]
3808| const files:any=[{role:'prices',fileName:'p',text:split?splitPrices():JOINT_PRICES}]
3809| if(id!=='none')files.push({role:'actions',fileName:'a',text:id=='reject'?'x,y\na,b':[ACTION_HEADER+(id.includes('cur')?',currency':''),...rows].join('\n')})
3810| const run=()=>runWorker(id,files,{...DECLARED,dividendsFieldSemantics:['ord','other','both','half'].includes(id)||split?'ORDINARY_ONLY':'INCLUDES_CAPITAL_GAINS'})
3811| const r=await run(),r2=await run();r.createdAt=r2.createdAt='2026-12-13T00:00:00.000Z'
3812| if(serializeReport(r)!==serializeReport(r2))throw Error(id)
3813| console.log(JSON.stringify([id,rows,r.findings.filter(f=>f.symbol==='X'&&f.category===(split?'SPLIT':'DISTRIBUTION')),r.limitations,r,files]))
3814| }
3815| 
3816| exec
3817| /bin/bash -lc "nl -ba src/core/split-audit.ts|sed -n '391,418p;757,784p;1009,1023p';nl -ba src/core/evidence.ts|sed -n '292,317p';sed -n '834,850p' src/core/distribution-audit.ts;sed -n '42,51p' 05_code_review/FIX6_REPORT.md|head -3;git branch --show-current;grep -n 'K-03' 05_code_review/REVIEW_REPORT_R4.md |head -3" in /home/hatch/workspace/p048-establishment-r7
3818|  succeeded in 0ms:
3819|    391	          + 'can produce such a deviation, so it is suspected, not confirmed.',
3820|    392	      });
3821|    393	  }
3822|    394	  const droppedRowRefs = dropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
3823|    395	  if (dropped.length > 0) {
3824|    396	    counterEvidence.push({
3825|    397	      formulaId: 'SPLIT.DROPPED_ROWS',
3826|    398	      observed: droppedEvidenceText(dropped),
3827|    399	      rowRefs: droppedRowRefs,
3828|    400	      explanation:
3829|    401	        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
3830|    402	        + 'so the window medians were computed from incomplete input.',
3831|    403	    });
3832|    404	  }
3833|    405	  if (counterEvidence.length === 0) {
3834|    406	    counterEvidence.push({
3835|    407	      formulaId: 'SPLIT.COUNTER_EVIDENCE_SCAN', observed: 'none', rowRefs: [actionRef],
3836|    408	      explanation: 'The available factor comparisons yielded no counter-evidence.',
3837|    409	    });
3838|    410	  }
3839|    411	
3840|    412	  const missingEvidence: string[] = [];
3841|    413	  if (dropped.length > 0) {
3842|    414	    missingEvidence.push(
3843|    415	      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
3844|    416	      + `and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}); `
3845|    417	      + 'the window input is incomplete.',
3846|    418	    );
3847|    757	  }
3848|    758	  // The anchoring jump itself must sit closer to the candidate than to no
3849|    759	  // jump. For a merged cluster the relevant jump is the combined overnight
3850|    760	  // move (product of the single-day ratios): one leg of a two-day move can
3851|    761	  // sit marginally closer to no-jump while the combined move is split-like.
3852|    762	  const combinedJump = cluster.reduce(
3853|    763	    (product, anchor) => product.mul(anchor.singleDayRatio),
3854|    764	    new Decimal(1),
3855|    765	  );
3856|    766	  if (
3857|    767	    logResidual(combinedJump, windowCandidate.factor.ratio)
3858|    768	      .gt(logResidual(combinedJump, new Decimal(1)))
3859|    769	  ) {
3860|    770	    return undefined;
3861|    771	  }
3862|    772	
3863|    773	  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
3864|    774	  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
3865|    775	  const volumeRatio = preMedianVolume !== undefined && postMedianVolume !== undefined
3866|    776	    ? ratioOrUndefined(postMedianVolume, preMedianVolume)
3867|    777	    : undefined;
3868|    778	  const volumeSupport = hypothesisVolumeSupport(volumeRatio, windowCandidate.factor.ratio, config);
3869|    779	
3870|    780	  const preRowRefs = pre.map(rowRef);
3871|    781	  const postRowRefs = post.map(rowRef);
3872|    782	  const windowRefs = [...preRowRefs, ...postRowRefs];
3873|    783	
3874|    784	  const supportingEvidence: EvidenceItem[] = [{
3875|   1009	  if (dropped.length > 0) {
3876|   1010	    counterEvidence.push({
3877|   1011	      formulaId: 'SPLIT.DROPPED_ROWS',
3878|   1012	      observed: droppedEvidenceText(dropped),
3879|   1013	      rowRefs: droppedRowRefs,
3880|   1014	      explanation:
3881|   1015	        `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
3882|   1016	        + 'so the window medians were computed from incomplete input.',
3883|   1017	    });
3884|   1018	    missingEvidence.push(
3885|   1019	      `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
3886|   1020	      + `and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}); `
3887|   1021	      + 'the window input is incomplete.',
3888|   1022	    );
3889|   1023	  }
3890|    292	    category: 'DISTRIBUTION' as const,
3891|    293	    code: check.code,
3892|    294	    status: check.conclusion,
3893|    295	    severity: severityForStatus(check.conclusion, 'DISTRIBUTION'),
3894|    296	    symbol: check.symbol,
3895|    297	    eventDate: check.exDate,
3896|    298	    hypothesis: distributionHypothesisText(check),
3897|    299	    // Fix-2 N-03: a synthetic group (all cash rows dropped) anchors its
3898|    300	    // evidence on the dropped rows, never on an empty reference list.
3899|    301	    supportingEvidence: ensureEvidence(
3900|    302	      check.supportingEvidence,
3901|    303	      check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
3902|    304	      'DIST.SUPPORTING_EVIDENCE_SCAN', 'The multiplier comparisons yielded no supporting evidence.',
3903|    305	    ),
3904|    306	    counterEvidence: ensureEvidence(
3905|    307	      check.counterEvidence,
3906|    308	      check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
3907|    309	      'DIST.COUNTER_EVIDENCE_SCAN', 'The available multiplier comparisons yielded no counter-evidence.',
3908|    310	    ),
3909|    311	    alternatives: ensureStrings(
3910|    312	      check.alternatives,
3911|    313	      'The provider Adj Close semantics may differ from the declared semantics.',
3912|    314	    ),
3913|    315	    missingEvidence: ensureStrings(
3914|    316	      check.missingEvidence,
3915|    317	      'The distribution inputs and semantics declarations are complete.',
3916|           + 'adjustment reflects the ordinary dividend only, so the capital-gain '
3917|           + 'distribution is not reflected in the adjustment factor.',
3918|     });
3919|   }
3920|   if (counterEvidence.length === 0) {
3921|     counterEvidence.push({
3922|       formulaId: 'DIST.COUNTER_EVIDENCE_SCAN',
3923|       observed: 'none',
3924|       rowRefs: actionRefs,
3925|       explanation: 'The available multiplier comparisons yielded no counter-evidence.',
3926|     });
3927|   }
3928| 
3929|   const missingEvidence: string[] = [];
3930|   if (prevRow === undefined) {
3931|     missingEvidence.push('No price row before the ex-date provides the previous close P_prev.');
3932|   }
3933| ## 4. 断言改写与理由
3934| 
3935| **无断言改写。** 两组修复后既有 394 项单测全部原样通过（fix6-1、fix6-2 门禁各复跑一次），repro-r6 27 项原样转绿。fix5 的 L-02 联合区间回归（fix5-regressions「a cash row certain only for another ex-date」）断言仅要求不冒充当日身份 + cannot be determined，新措辞仍满足，无需改写。
3936| p048-r7
3937| 17:**核实方法**：协调员逐条阅读了 Astra 15 条裁定与 6 条新发现引用的源码行；对每条新发现编写了本地行为测试复现（断言规格正确行为，失败即复现缺陷）：K-01（五变体 + 协调员扩展变体 F）、K-02（双变体）、K-03、K-04、K-05、K-06 均经复现确认，无 REJECTED。协调员另行发现 1 条 Astra 未计入的问题（K-07，Astra 在 §3.1 讨论后未另计缺陷），已复现。协调员另以 28 项探针独立抽查归属可靠性矩阵与新代码面（作用域精确性、措辞、吞并行号、被删日线双通道、文件级不可用三情形、带符号整数、降级方向），27 项对照通过。
3938| 26:| 本轮新发现（Astra K-01–K-06 + 协调员 K-07） | 1（K-01） | 2（K-02、K-03） | 3（K-04、K-05、K-06） | 1（K-07） |
3939| 29:15 条裁定汇总：FIXED 10、PARTIALLY_FIXED 5（M-08、R-04、R-05、N-02、N-11）、NOT_FIXED 0。fix-3 的逐字段可靠性契约在普通组合面上成立（协调员 27 项对照探针与 Astra 25 组矩阵中 20 组正确），残余集中在**未终止引号与列错位的交叉面**：fix-3 偏离①对未终止记录无条件豁免 ragged 对齐检查，引号前已出现的额外列使错位字段仍被当作可靠身份（K-01）。另有两条证据真实性问题：被删拆股记录仍被假设证据描述为记录不存在（K-02）、类型不可靠的合成分配组断言现金身份（K-03）——结论方向保守，但证据陈述超出输入可证明的事实。
3940| 
3941| exec
3942| /bin/bash -lc "grep -n 'medianDecimal\\|windowCandidate =' src/core/split-audit.ts;grep -n 'SPLIT\\|dropped' tests/unit/repro-r6-coordinator*|grep -E '"'^18|''^19'"';git status --short --untracked-files=no;cat /tmp/r7full|tail -10;grep -nE 'it\\(' tests/unit/repro-r6-astra*|head -3; sed -n '194,201p' src/core/distribution-audit.ts" in /home/hatch/workspace/p048-establishment-r7
3943|  succeeded in 27ms:
3944| 3:  decimalFromBigInt, decimalToString, logResidual, medianDecimal, ratioOrUndefined,
3945| 341:  const preMedianClose = medianDecimal(pre.map((row) => row.close));
3946| 342:  const postMedianClose = medianDecimal(post.map((row) => row.close));
3947| 343:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
3948| 344:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
3949| 683:  const preMedianClose = medianDecimal(pre.map((row) => row.close));
3950| 684:  const postMedianClose = medianDecimal(post.map((row) => row.close));
3951| 689:  const windowCandidate = selectSplitCandidate(priceRatio);
3952| 690:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
3953| 691:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
3954| 748:  const preMedianClose = medianDecimal(pre.map((row) => row.close));
3955| 749:  const postMedianClose = medianDecimal(post.map((row) => row.close));
3956| 754:  const windowCandidate = selectSplitCandidate(priceRatio);
3957| 773:  const preMedianVolume = medianDecimal(pre.map((row) => decimalFromBigInt(row.volume)));
3958| 774:  const postMedianVolume = medianDecimal(post.map((row) => decimalFromBigInt(row.volume)));
3959| 188:    const finding = byCategory(report, 'SPLIT', 'X')[0]!;
3960| 192:    expect(text).not.toContain('declares a split at this date, but it was dropped');
3961| 196:      .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(false);
3962| 
3963| 
3964|  Test Files  42 passed (42)
3965|       Tests  429 passed (429)
3966|    Start at  06:48:10
3967|    Duration  20.95s (tests 83%, import 13%, transform 3%, worker 2%)
3968| 
3969|     Isolate  42 workers spawned · ~561ms startup each (spawn + environment, per file)
3970|              at least ~7.29s faster with isolate: false — reuses workers across files instead of one per file
3971| 
3972| 74:  it('A: mistyped 03-10 + certain cash 03-11 — 03-10 text must not call the 03-11 row unprovable', async () => {
3973| 93:  it('B: certain cash both days — neither finding may say the other-date row may involve its date', async () => {
3974| 117:  it('both groups amount-unknown: INTERVAL_JOINT must not present D=0 / multiplier=1 as observed', async () => {
3975|     if (theoryComputable && prevClose !== undefined && !prevClose.isZero()) {
3976|       let product = new Decimal(1);
3977|       for (const event of events) {
3978|         product = product.mul(new Decimal(1).minus(kindAmount(kind, event).div(prevClose)));
3979|       }
3980|       interpretation.theoreticalMultiplier = product;
3981|     }
3982|     if (mObserved !== undefined && interpretation.theoreticalMultiplier !== undefined) {
3983| 
3984| exec
3985| /bin/bash -lc "sed -i \"s/singlecur:'10c2\\/10g3'/singlecur:'10c2\\/10g3',rec:'10s2\\/09s-',missingdate:'10c"'!'"\\/xxc"'!'"\\/10t2',valid:'10c3\\/10g3',certainmix:'10c"'!'"\\/10t2\\/xxc"'!'"\\/xxt2'/;s/'evtype','leg'/'evtype','leg','rec'/\" /tmp/R7/probe.ts
3986| node_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r7.mjs </tmp/R7/probe.ts && node /tmp/r7.mjs >/tmp/R7/worker.jsonl
3987| sed 's@\\./src/@/tmp/r7old/src/@g' /tmp/R7/probe.ts|NODE_PATH="'$PWD/node_modules node_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r7old.mjs && node /tmp/r7old.mjs >/tmp/r7old.jsonl
3988| cp /tmp/r7full /tmp/R7/unit.txt
3989| cat >/tmp/r7summ.py <<'"'PY'
3990| import json, pathlib,zipfile
3991| p=pathlib.Path('/tmp/R7')
3992| def states(z):return [(i['category'],i.get('symbol'),i.get('eventDate'),i['status']) for i in z[4]['findings']]
3993| with open(p/'evidence.md','w') as o,open(p/'comparison.txt','w') as c:
3994|  def out(*a):print(*a,file=o)
3995|  out('# ActionAudit R7 · e8af072 逐场景原始证据\\n\\n在项目根目录以临时路径运行，Node 24。probe.ts 从标准输入编译，以便相对路径从项目根目录解析。每个场景经 Worker 双跑后统一 createdAt，再用 serializeReport 比较。worker.jsonl 每行依次为场景名、行动行摘要、X 目标 findings、limitations、完整报告、实际文件输入，拒绝与缺文件以最后一项为准。comparison.txt 为 0f0ef64 与 e8af072 所有 finding 的有序对照。\\n\\n"'```sh'"\\nnode_modules/.bin/esbuild --loader=ts --bundle --platform=node --format=esm --outfile=/tmp/r7.mjs </tmp/R7/probe.ts\\nnode /tmp/r7.mjs >/tmp/replay.jsonl\\n"'```'"')
3996|  for x,y in zip(*[map(json.loads,open(f)) for f in ['/tmp/R7/worker.jsonl','/tmp/r7old.jsonl']],strict=True):
3997|   k,r,F,l,report,files=x
3998|   assert states(x)==states(y) and x[-1]==y[-1] and F
3999|   print(k,'MATCH',states(x),file=c)
4000|   out('\\n##',k,'\\n')
4001|   for a in files:out(a['role'],a['fileName'],'\\n\\n"'```csv'"\\n'+a['text']+'\\n"'```'"\\n')
4002|   for f in F:
4003|    out('###',f['id'],f['eventDate'],f['status'],'\\n\\n',f['hypothesis'],'\\n')
4004|    out('|通道|公式|观测|说明|行引用|\\n|---|---|---|---|---|')
4005|    for t in ['supportingEvidence','counterEvidence']:
4006|     for i in f[t]:out('|',t,'|',i['formulaId'],'|',i['observed'],'|',i['explanation'],'|',', '.join(str(j['file'])+':'+str(j['row']) for j in i['rowRefs']),'|')
4007|    out('\\n**missingEvidence**\\n')
4008|    for m in f['missingEvidence']:out('-',m)
4009|   out('\\n**limitations**\\n')
4010|   for m in l:out('-',m)
4011|   if k in ('rec','valid'):print(k,F[0]['status'],F[0]['counterEvidence'])
4012| with zipfile.ZipFile('/tmp/ActionAudit-R7.zip','w',zipfile.ZIP_DEFLATED) as z:
4013|  for f in p.iterdir():z.write(f,'R7/'+f.name)
4014| PY
4015| python3 /tmp/r7summ.py;wc -l /tmp/R7/comparison.txt; ls -lh /tmp/ActionAudit-R7.zip" in /home/hatch/workspace/p048-establishment-r7
4016|  succeeded in 2097ms:
4017| 
4018|   ../../../../tmp/r7.mjs  223.9kb
4019| 
4020| ⚡ Done in 30ms
4021| 
4022|   ../../../../tmp/r7old.mjs  215.4kb
4023| 
4024| ⚡ Done in 26ms
4025| rec INDETERMINATE [{'formulaId': 'SPLIT.DROPPED_ROWS', 'observed': 'INVALID_SPLIT_RATIO at actions:a:3', 'rowRefs': [{'file': 'actions:a', 'row': 3}], 'explanation': '1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.'}]
4026| valid CONFIRMED_INCONSISTENCY [{'formulaId': 'DIST.MULTIPLIER_MISMATCH', 'observed': '1', 'expected': '0.97', 'rowRefs': [{'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 3}], 'explanation': 'The observed multiplier does not match the ordinary dividends plus capital-gain distributions counted once interpretation (residual 0.03).'}, {'formulaId': 'DIST.MULTIPLIER_MISMATCH', 'observed': '1', 'expected': '0.94', 'rowRefs': [{'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 3}], 'explanation': 'The observed multiplier does not match the capital-gain distributions counted twice interpretation (residual 0.06).'}, {'formulaId': 'DIST.MULTIPLIER_MISMATCH', 'observed': '1', 'expected': '0.97', 'rowRefs': [{'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 3}], 'explanation': 'The observed multiplier does not match the ordinary, capital-gain, and unknown distributions counted once interpretation (residual 0.03).'}, {'formulaId': 'DIST.CAPITAL_GAIN_NOT_ADJUSTED', 'observed': '1', 'expected': '0.97', 'rowRefs': [{'file': 'prices:p', 'row': 2}, {'file': 'prices:p', 'row': 3}], 'explanation': 'The observed multiplier matches the ordinary-only interpretation even though the Dividends field includes capital gains: the capital-gain distribution is not reflected in the adjustment factor.'}]
4027| 53 /tmp/R7/comparison.txt
4028| -rw-rw---- 1 root root 52K Dec 13 06:52 /tmp/ActionAudit-R7.zip
4029| 
4030| exec
4031| /bin/bash -lc "python3 - <<'PY'
4032| import json
4033| for k,r,F,l,report,files in map(json.loads,open('/tmp/R7/worker.jsonl')):
4034|  if k in ('leg','a1','a2','abs','drop','reject','none','all','bad','cur','roc3','certainmix','neg','half'):
4035|   f=F[0];print(k,[(i['formulaId'],i['observed'],[j['row'] for j in i['rowRefs']]) for i in f['counterEvidence']][:2],f['missingEvidence'][:1],f['supportingEvidence'][0]['explanation'] if k in ('certainmix','all') else '')
4036| PY
4037| sed -n '740,756p;338,365p' src/core/distribution-audit.ts;sed -n '121,140p' tests/unit/repro-r6-astra*; grep -n 'currency' src/io/csv.ts|tail -6;grep -n 'function droppedCoverageText' -A23 src/core/types.ts" in /home/hatch/workspace/p048-establishment-r7
4038|  succeeded in 0ms:
4039| half [('DIST.DROPPED_ACTION', 'INVALID_NUMBER at actions:a:3', [3])] ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_NUMBER); the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval and their amounts are unknown; any cash distribution amount for 2026-03-10 beyond the usable records is unknown.'] 
4040| neg [('DIST.COUNTER_EVIDENCE_SCAN', 'none', [2])] ['The distribution inputs and semantics declarations are complete.'] 
4041| bad [('DIST.DROPPED_ACTION', 'INVALID_CASH_AMOUNT at actions:a:2', [2])] ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_CASH_AMOUNT); the dropped cash amounts for 2026-03-10 are unknown.'] 
4042| cur [('DIST.FIELD_SEMANTICS_CONTRADICTION', 'cashDividend=2, capitalGain=3, derivedOrdinary=-1', [2, 3])] ['Conflicting currencies (EUR, USD) prevent comparing amounts with prices.'] 
4043| drop [('SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD', 'split action record provided but dropped (INVALID_SPLIT_RATIO at actions:a:2)', [2]), ('SPLIT.DROPPED_ROWS', 'INVALID_SPLIT_RATIO at actions:a:2', [2])] ['A usable split ratio from the dropped split record (INVALID_SPLIT_RATIO at actions:a:2); the record was provided but dropped before the audit, so its ratio is unknown.'] 
4044| abs [('SPLIT.HYPOTHESIS.NO_ACTION_RECORD', 'no split action record', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11])] ['A corporate action record for the suspected split is missing.'] 
4045| none [('SPLIT.HYPOTHESIS.NO_ACTION_RECORD', 'no corporate action record can be consulted (no actions file was provided)', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11])] ['Whether a corporate action record exists for the suspected split cannot be determined because no actions file was provided.'] 
4046| reject [('SPLIT.HYPOTHESIS.NO_ACTION_RECORD', 'no usable split action record (actions file unavailable: MISSING_SYMBOL)', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11])] ['No usable corporate action record is available for the suspected split (the actions file is unavailable: MISSING_SYMBOL); whether a split record exists cannot be determined.'] 
4047| a1 [('SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN', 'split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2)', [2]), ('SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION', 'dropped record(s) reliably dated inside the window but not at this date, with unknown attribution (MISSING_SYMBOL at actions:a:2)', [2])] ['No usable corporate action record is available for the suspected split. The dropped candidate row(s) are reliably dated 2026-03-09 and cannot be records for the event date; whether they belong to this symbol cannot be determined (symbol attribution unknown: MISSING_SYMBOL at actions:a:2). A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.'] 
4048| a2 [('SPLIT.HYPOTHESIS.NO_ACTION_RECORD', 'no split action record', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), ('SPLIT.HYPOTHESIS.OFF_DATE_UNKNOWN_ATTRIBUTION', 'dropped record(s) reliably dated inside the window but not at this date, with unknown attribution (UNKNOWN_ACTION_TYPE at actions:a:2)', [2])] ['A corporate action record for the suspected split is missing.'] 
4049| leg [('SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN', 'split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:3)', [3]), ('SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT', 'dropped split record(s) dated inside the window but not at this date (INVALID_SPLIT_RATIO at actions:a:2)', [2])] ['No usable corporate action record is available for the suspected split. The dropped candidate row(s) are reliably dated 2026-03-06 and cannot be records for the event date; whether they belong to this symbol cannot be determined (symbol attribution unknown: MISSING_SYMBOL at actions:a:3). A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.'] 
4050| all [('DIST.DROPPED_ACTION', 'UNKNOWN_ACTION_TYPE at actions:a:3; INVALID_CASH_AMOUNT at actions:a:2; UNKNOWN_ACTION_TYPE at actions:a:7; INVALID_CASH_AMOUNT at actions:a:5; INVALID_DATE at actions:a:4; MISSING_SYMBOL at actions:a:6; INVALID_DATE at actions:a:8', [3, 2, 7, 5, 4, 6, 8])] ['7 dropped action row(s) falls in the interval (actions:a:3, actions:a:2, actions:a:7, actions:a:5) and may fall in the interval (attribution unknown) (actions:a:4, actions:a:6, actions:a:8) and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_CASH_AMOUNT, UNKNOWN_ACTION_TYPE, INVALID_CASH_AMOUNT, INVALID_DATE, MISSING_SYMBOL, INVALID_DATE); the dropped cash amounts for 2026-03-10 are unknown; whether the cash-type rows with attribution unknown belong to this symbol and date is unknown; the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval and their amounts are unknown; the dropped cash-type record(s) reliably dated 2026-03-11 are not records for 2026-03-10, and whether they belong to this symbol is unknown; whether the unknown-type rows (actions:a:3, actions:a:8) involve a cash distribution for 2026-03-10 is unknown; the dropped row(s) reliably dated 2026-03-11 have unknown type and are not records for 2026-03-10.'] Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. A dropped cash record dated 2026-03-11 (actions:a:5) is proven to belong to another ex-date of the joint interval and is not a record for 2026-03-10. A dropped cash-type record reliably dated 2026-03-11 (actions:a:6) is not a record for 2026-03-10, although whether it belongs to this symbol cannot be proven. Additional dropped row(s) with unknown type (actions:a:3, actions:a:8) may also involve a cash distribution. A dropped row reliably dated 2026-03-11 (actions:a:7) has unknown type and is not a record for 2026-03-10. All amounts are unknown.
4051| roc3 [('DIST.DROPPED_ACTION', 'INVALID_CASH_AMOUNT at actions:a:3', [3])] ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_CASH_AMOUNT); the dropped cash amounts for 2026-03-10 are unknown.'] 
4052| certainmix [('DIST.DROPPED_ACTION', 'UNKNOWN_ACTION_TYPE at actions:a:3; INVALID_CASH_AMOUNT at actions:a:2; INVALID_DATE at actions:a:4; INVALID_DATE at actions:a:5', [3, 2, 4, 5])] ['4 dropped action row(s) falls in the interval (actions:a:3, actions:a:2) and may fall in the interval (attribution unknown) (actions:a:4, actions:a:5) and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_CASH_AMOUNT, INVALID_DATE, INVALID_DATE); the dropped cash amounts for 2026-03-10 are unknown; whether the cash-type rows with attribution unknown belong to this symbol and date is unknown; whether the unknown-type rows (actions:a:3, actions:a:5) involve a cash distribution for 2026-03-10 is unknown.'] Every cash distribution record for 2026-03-10 was dropped during parsing or validation; the references cite the dropped records, whose amounts are unknown. Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10; whether they belong to this symbol and date cannot be proven. Additional dropped row(s) with unknown type (actions:a:3, actions:a:5) may also involve a cash distribution. All amounts are unknown.
4053|           + 'price basis is undeclared, so whether the distribution amounts and P_prev share a '
4054|           + 'basis cannot be verified and the deviation cannot be confirmed.',
4055|       }
4056|       : { conclusion: 'CONFIRMED_INCONSISTENCY', code };
4057|   if (byKind('DOUBLE_COUNT').matches) {
4058|     return confirm('CAPITAL_GAIN_DOUBLE_COUNT');
4059|   }
4060|   if (byKind('ORDINARY_ONLY').matches && capitalGainAmount.gt(0)) {
4061|     return confirm('CAPITAL_GAIN_NOT_ADJUSTED');
4062|   }
4063|   return confirm();
4064| }
4065| 
4066| interface IntervalCluster {
4067|   groups: DistributionGroup[];
4068|   prevRow?: PriceRow;
4069|   exRow?: PriceRow;
4070| }
4071| 
4072| /**
4073|  * Fix-3 ruling 5 wording for interval coverage, per-row by fix-4
4074|  * K-05: certain attribution "falls in the interval"; coverage
4075|  * resting on an unreliable field "may fall in the interval
4076|  * (attribution unknown)"; a mixed set states both, each tied to
4077|  * its rows.
4078|  */
4079| function intervalCoverageText(dropped: readonly AffectingDroppedRow[]): string {
4080|   return droppedCoverageText(
4081|   }
4082| 
4083|   const counterEvidence: EvidenceItem[] = [];
4084|   if (currentGroupProvenNegative) {
4085|     counterEvidence.push({
4086|       formulaId: 'DIST.FIELD_SEMANTICS_CONTRADICTION',
4087|       observed:
4088|         `cashDividend=${decimalToString(cashDividendAmount)}, `
4089|         + `capitalGain=${decimalToString(capitalGainAmount)}, `
4090|         + `derivedOrdinary=${decimalToString(ordinaryAmount)}`,
4091|       rowRefs: actionRefs,
4092|       explanation:
4093|         'The Dividends field is declared to include capital gains, yet the cash_dividend total '
4094|         + `is smaller than the capital-gain total for ex-date ${exDate}. Subtracting would make `
4095|         + 'the ordinary amount negative, so the records contradict the declared semantics.',
4096|     });
4097|   }
4098|         role: 'actions', fileName: 'actions.csv',
4099|         text: [ACTION_HEADER,
4100|           'X,2026-03-10,cash_dividend,bad,,',
4101|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
4102|       },
4103|     ]);
4104|     const finding = byCategory(report, 'DISTRIBUTION', 'X')
4105|       .find((f) => f.eventDate === '2026-03-10')!;
4106|     expect(finding.status).toBe('INDETERMINATE');
4107|     const joint = finding.supportingEvidence
4108|       .find((e) => e.formulaId === 'DIST.INTERVAL_JOINT');
4109|     if (joint !== undefined) {
4110|       expect(joint.observed).not.toContain('D=0');
4111|       expect(joint.observed).not.toContain('multiplier=1');
4112|       // The dropped rows that make the amounts unknown must be cited.
4113|       expect(joint.rowRefs.some((r) => r.file === 'actions:actions.csv')).toBe(true);
4114|     }
4115|   });
4116| 
4117|   it('one group usable, one unknown: only the usable group may show a numeric D', async () => {
4118| 797:      ...ohlcv, symbol, date, adjClose, currency: record.optional('currency'),
4119| 814:      currency: record.optional('currency'), sourceRef: record.optional('source_ref'),
4120| 328:export function droppedCoverageText(
4121| 329-  dropped: readonly AffectingDroppedRow[],
4122| 330-  certainPhrase: string,
4123| 331-  possiblePhrase: string,
4124| 332-): string {
4125| 333-  const certain = dropped.filter(({ certain: isCertain }) => isCertain);
4126| 334-  const possible = dropped.filter(({ certain: isCertain }) => !isCertain);
4127| 335-  const rowList = (rows: readonly AffectingDroppedRow[]): string =>
4128| 336-    rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
4129| 337-  if (possible.length === 0) return certainPhrase;
4130| 338-  if (certain.length === 0) return possiblePhrase;
4131| 339-  return `${certainPhrase} (${rowList(certain)}) and ${possiblePhrase} (${rowList(possible)})`;
4132| 340-}
4133| 341-
4134| 342-export interface ValidationIssue {
4135| 343-  code: string;
4136| 344-  severity: 'ERROR' | 'WARNING';
4137| 345-  message: string;
4138| 346-  file?: string;
4139| 347-  row?: number;
4140| 348-  field?: string;
4141| 349-}
4142| 350-
4143| 351-export interface FileParseResult<T> {
4144| 
4145| exec
4146| /bin/bash -lc "grep -n '2026-03-10.*' tests/unit/repro-r6-astra* |grep -E '"'^19|''^20'"'; sed -n '375,385p' src/core/distribution-audit.ts;grep -n 'it(' tests/unit/repro-r6-coordinator*|head -5;grep -n 'function downgrade' src/core/*.ts;grep -nE 'expect\\(' tests/unit/repro-r6-coordinator*|grep -E '"'^19|''^18'"';git diff --exit-code 0f0ef64 e8af072 -- tests/privacy/perf.spec.ts scripts/gen-perf-data.mjs src/core/types.ts;cat /tmp/R7/comparison.txt|grep -E '"'^all |''^neg |''^half '"' |cut -c1-290" in /home/hatch/workspace/p048-establishment-r7
4147|  succeeded in 0ms:
4148|     const date = row.entry.exDate!; // The caller supplies reliably dated action rows.
4149|     const datedRows = byDate.get(date) ?? [];
4150|     datedRows.push(row);
4151|     byDate.set(date, datedRows);
4152|   }
4153|   return [...byDate.entries()].sort(([a], [b]) => compareText(a, b));
4154| }
4155| 
4156| function droppedIdentities(rows: readonly AffectingDroppedRow[]): string {
4157|   return rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
4158| }
4159| 74:  it('a split record dated at leg 2 must not be dismissed as unrelated to the combined jump', async () => {
4160| 123:  it('a reliably other-dated cash row must not be described as unprovable attribution', async () => {
4161| 151:  it('certain branch: an other-date certain cash row must not be said to possibly involve this date', async () => {
4162| 180:  it('symbol-unreliable off-date split row forces unknown, never absent or off-date certainty', async () => {
4163| 201:  it('a reliably other-symbol split row does not touch the absent tier', async () => {
4164| src/core/split-audit.ts:190:export function downgradeForDroppedRows(status: AuditStatus): AuditStatus {
4165| 190:    expect(text).toContain('cannot be determined');
4166| 191:    expect(text).not.toContain('No corporate action record declares a split at this date');
4167| 192:    expect(text).not.toContain('declares a split at this date, but it was dropped');
4168| 195:    expect(finding.counterEvidence
4169| half MATCH [('SPLIT', 'X', '2026-03-12', 'SUSPECTED_ANOMALY'), ('DISTRIBUTION', 'X', '2026-03-10', 'INDETERMINATE'), ('DISTRIBUTION', 'X', '2026-03-11', 'INDETERMINATE'), ('VALIDATION', None, None, 'INDETERMINATE')]
4170| neg MATCH [('SPLIT', 'X', '2026-03-12', 'SUSPECTED_ANOMALY'), ('DISTRIBUTION', 'X', '2026-03-10', 'INDETERMINATE'), ('DISTRIBUTION', 'X', '2026-03-11', 'INDETERMINATE')]
4171| all MATCH [('SPLIT', 'X', '2026-03-12', 'SUSPECTED_ANOMALY'), ('DISTRIBUTION', 'X', '2026-03-10', 'INDETERMINATE'), ('DISTRIBUTION', 'X', '2026-03-11', 'INDETERMINATE'), ('VALIDATION', None, None, 'CONFIRMED_INCONSISTENCY'), ('VALIDATION', None, None, 'INDETERMINATE'), ('VALIDATION', None,
4172| 
4173| codex
4174| 最终扩展到 53 组，修复前后所有 finding 的状态仍一致。性能门禁的 50k 数据是平价序列，250k 用例才植入拆股。两组都没有 actions 文件，无法证明新增逐组分类在大量删行下的耗时。我会把门禁实际覆盖范围和历史计时分开列出。
4175| exec
4176| /bin/bash -lc "sed -n '192,214p' tests/unit/repro-r6-astra*;sed -n '137,155p' tests/unit/fix6*;sed -n '153,165p' src/core/distribution-audit.ts;grep -n -E 'return_of_capital|unknown_cash_distribution' src/core/distribution-audit.ts|head;grep -n 'it(' tests/unit/fix6*;git status --short --untracked-files=no; python3 - <<'PY'
4177| import json
4178| for k,r,F,*_ in map(json.loads,open('/tmp/R7/worker.jsonl')):
4179|  if k in ['all','certainmix','usym','roc3','leg']:print(k,F[0]['missingEvidence'][:2])
4180| PY" in /home/hatch/workspace/p048-establishment-r7
4181|  succeeded in 47ms:
4182|   it('B: a dropped cash amount must not prove a semantics contradiction', async () => {
4183|     const prices = [PRICE_HEADER,
4184|       'X,2026-03-09,100,100,100,100,100,1',
4185|       'X,2026-03-12,100,100,100,100,102,1'].join('\n');
4186|     const report = await runWorker('j03b', [
4187|       { role: 'prices', fileName: 'prices.csv', text: prices },
4188|       {
4189|         role: 'actions', fileName: 'actions.csv',
4190|         text: [ACTION_HEADER,
4191|           'X,2026-03-11,cash_dividend,bad,,',
4192|           'X,2026-03-11,capital_gain_distribution,3,,'].join('\n'),
4193|       },
4194|     ], INCLUDES);
4195|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
4196|     expect(finding.status).toBe('INDETERMINATE');
4197|     const contradiction = finding.counterEvidence
4198|       .find((e) => e.formulaId === 'DIST.FIELD_SEMANTICS_CONTRADICTION');
4199|     // The cash total is unknown (its only record was dropped);
4200|     // 0 - 3 = -3 must not be presented as a proven contradiction.
4201|     expect(contradiction).toBeUndefined();
4202|   });
4203| 
4204|   it('B control: the same input with a usable cash amount of 4 derives positive and states no contradiction', async () => {
4205| 
4206| describe('fix6-2 J-01/J-05 wording variants', () => {
4207|   it('symbol-unreliable cash row reliably dated the other date is disclosed by date, never as possibly involving this date', async () => {
4208|     const report = await runWorker('fix6-j01-symunrel', [
4209|       { role: 'prices', fileName: 'prices.csv', text: JOINT_PRICES },
4210|       {
4211|         role: 'actions', fileName: 'actions.csv',
4212|         text: [ACTION_HEADER,
4213|           'X,2026-03-10,mistyped,2,,',
4214|           ',2026-03-11,cash_dividend,2,,'].join('\n'),
4215|       },
4216|     ]);
4217|     const march10 = byCategory(report, 'DISTRIBUTION', 'X')
4218|       .find((f) => f.eventDate === '2026-03-10')!;
4219|     const record = march10.supportingEvidence
4220|       .find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
4221|     expect(record.explanation).toContain('2026-03-11');
4222|     expect(record.explanation).not.toContain('may also involve 2026-03-10');
4223|     expect(record.explanation).not.toContain('their symbol or date cannot be proven');
4224| 
4225| function kindAmount(kind: DistributionInterpretationKind, amounts: EventAmounts): Decimal {
4226|   switch (kind) {
4227|     case 'ORDINARY_ONLY':
4228|       return amounts.ordinary;
4229|     case 'TOTAL':
4230|       return amounts.ordinary.plus(amounts.capitalGain);
4231|     case 'DOUBLE_COUNT':
4232|       return amounts.ordinary.plus(amounts.capitalGain.mul(2));
4233|     case 'UNKNOWN_COUNTED':
4234|       return amounts.ordinary.plus(amounts.capitalGain).plus(amounts.unknown);
4235|   }
4236| }
4237| 101:  'return_of_capital',
4238| 102:  'unknown_cash_distribution',
4239| 412:  const returnOfCapitalAmount = amountOf(actions, 'return_of_capital');
4240| 413:  const unknownAmount = amountOf(actions, 'unknown_cash_distribution');
4241| 415:    (action) => action.actionType === 'unknown_cash_distribution',
4242| 476:      unknown: amountOf(entry.actions, 'unknown_cash_distribution'),
4243| 487:    (action) => action.actionType === 'unknown_cash_distribution',
4244| 489:  const clusterReturnOfCapital = amountOf(clusterActions, 'return_of_capital');
4245| 73:  it('an unattributable cash row makes even a usable group amount-incomplete in INTERVAL_JOINT', async () => {
4246| 95:  it('a complete joint interval still renders numeric per-event amounts', async () => {
4247| 118:  it('a dropped capital-gain amount leaves semantics unverifiable, never contradicted', async () => {
4248| 139:  it('symbol-unreliable cash row reliably dated the other date is disclosed by date, never as possibly involving this date', async () => {
4249| 159:  it('certain branch scopes the unknown-type clause to its row identity', async () => {
4250| 180:  it('symbol-reliable type-unreliable off-date row yields absent with off-date disclosure', async () => {
4251| 199:  it('event-date unattributable plus off-date unknown row: standard unknown with off-date disclosure', async () => {
4252| 223:  it('certain off-date split plus symbol-unreliable off-date row keeps unknown tier and both disclosures', async () => {
4253| leg ['No usable corporate action record is available for the suspected split. The dropped candidate row(s) are reliably dated 2026-03-06 and cannot be records for the event date; whether they belong to this symbol cannot be determined (symbol attribution unknown: MISSING_SYMBOL at actions:a:3). A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.', 'A dropped split record dated 2026-03-09 (actions:a:2) falls in the judged window; whether it relates to this jump is unknown. A usable split record dated 2026-03-10 would be needed to confirm the jump as a split.']
4254| all ['7 dropped action row(s) falls in the interval (actions:a:3, actions:a:2, actions:a:7, actions:a:5) and may fall in the interval (attribution unknown) (actions:a:4, actions:a:6, actions:a:8) and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_CASH_AMOUNT, UNKNOWN_ACTION_TYPE, INVALID_CASH_AMOUNT, INVALID_DATE, MISSING_SYMBOL, INVALID_DATE); the dropped cash amounts for 2026-03-10 are unknown; whether the cash-type rows with attribution unknown belong to this symbol and date is unknown; the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval and their amounts are unknown; the dropped cash-type record(s) reliably dated 2026-03-11 are not records for 2026-03-10, and whether they belong to this symbol is unknown; whether the unknown-type rows (actions:a:3, actions:a:8) involve a cash distribution for 2026-03-10 is unknown; the dropped row(s) reliably dated 2026-03-11 have unknown type and are not records for 2026-03-10.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.']
4255| usym ['2 dropped action row(s) falls in the interval (actions:a:2) and may fall in the interval (attribution unknown) (actions:a:3) and were dropped before the audit (UNKNOWN_ACTION_TYPE, MISSING_SYMBOL); the dropped cash-type record(s) reliably dated 2026-03-11 are not records for 2026-03-10, and whether they belong to this symbol is unknown; whether the unknown-type rows (actions:a:2) involve a cash distribution for 2026-03-10 is unknown.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.']
4256| roc3 ['1 dropped action row(s) falls in the interval and were dropped before the audit (INVALID_CASH_AMOUNT); the dropped cash amounts for 2026-03-10 are unknown.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.']
4257| certainmix ['4 dropped action row(s) falls in the interval (actions:a:3, actions:a:2) and may fall in the interval (attribution unknown) (actions:a:4, actions:a:5) and were dropped before the audit (UNKNOWN_ACTION_TYPE, INVALID_CASH_AMOUNT, INVALID_DATE, INVALID_DATE); the dropped cash amounts for 2026-03-10 are unknown; whether the cash-type rows with attribution unknown belong to this symbol and date is unknown; whether the unknown-type rows (actions:a:3, actions:a:5) involve a cash distribution for 2026-03-10 is unknown.', 'Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.']
4258| 
4259| codex
4260| # ActionAudit T013 Round 7 定向复审报告
4261| 
4262| **总评：NO-GO，暂不进入 T014 发布冻结。**
4263| 
4264| 被审分支 `p048-r7`，commit `e8af072`。fix-6 已修复主要的金额缺失传播、语义矛盾错归和现金行身份误述问题，但仍有证据项绕过主计算约束，以及同一 finding 内措辞不一致的反例。
4265| 
4266| | 指标 | 本轮结果 |
4267| |---|---:|
4268| | FIXED | 4 |
4269| | PARTIALLY_FIXED | 3 |
4270| | NOT_FIXED | 0 |
4271| | P0 | 0 |
4272| | P1 | 6 |
4273| | P2 | 1 |
4274| | P3 | 1 |
4275| | 全量单测 | 429/429 通过 |
4276| | repro-r6 迁移集 | 27/27 通过 |
4277| | fix6 新增回归 | 8/8 通过 |
4278| | 自构造 Worker 场景 | 53 组 |
4279| | 修复前后结论状态差异 | 0 |
4280| 
4281| **最值得优先处理的是 H-01 和 H-04。** 前者可以在明确存在币种冲突时，直接以不同币种金额相减，生成确定性语义矛盾。后者在可靠异日行已经被排除为当日候选后，仍由 `counterEvidence.observed` 声明拆股记录存在性不可判定。
4282| 
4283| ### 复审附件
4284| 
4285| - [完整本地复现包](sandbox:/tmp/ActionAudit-R7.zip) — 包含探针源码、53 组原始 Worker 报告、修复前后状态对拍及测试日志。
4286| - [逐场景证据原文](sandbox:/tmp/R7/evidence.md) — 包含实际 CSV、hypothesis、全部 supportingEvidence、counterEvidence、missingEvidence、RowRef、limitations。
4287| - [原始 Worker 报告 JSONL](sandbox:/tmp/R7/worker.jsonl)
4288| - [修复前后状态对拍](sandbox:/tmp/R7/comparison.txt)
4289| - [35 项定向回归日志](sandbox:/tmp/R7/focused.txt) · [429 项全量回归日志](sandbox:/tmp/R7/unit.txt)
4290| 
4291| 本轮未修改仓库源码、测试或既有断言。自构造探针和对照基线均在临时目录运行。
4292| 
4293| **规格依据限制：** 已核阅 R6 报告、FIX6_REPORT、BUILD_LOG 末两节、`astra_final_round6.md` 及历轮报告中的规格引用。工作树没有独立冻结规格文件，无法独立核对 PROJECT_BOOK 和 IMPLEMENTATION_PLAN 的规格哈希。以下章节号沿用历史报告及本轮给定契约。
4294| 
4295| 代码实际使用 `SUSPECTED_ANOMALY`，下文简称 S，与任务中的 SUSPECTED 对应。其余简称为 C、F、I，分别对应 CONSISTENT、CONFIRMED_INCONSISTENCY、INDETERMINATE。
4296| 
4297| ---
4298| 
4299| # 1. 逐条裁定表
4300| 
4301| 为便于定位，以下使用文件缩写。
4302| 
4303| | 缩写 | 文件 |
4304| |---|---|
4305| | D | `src/core/distribution-audit.ts` |
4306| | S | `src/core/split-audit.ts` |
4307| | E | `src/core/evidence.ts` |
4308| | T | `src/core/types.ts` |
4309| | A | `tests/unit/repro-r6-astra.test.ts` |
4310| | Q | `tests/unit/repro-r6-coordinator.test.ts` |
4311| | R | `tests/unit/fix6-regressions.test.ts` |
4312| 
4313| | 编号 | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
4314| |---|---|---|---|---|
4315| | J-01 | **FIXED** | D:436–453、593–618、1038–1059 | A:74 `A: mistyped 03-10 + certain cash 03-11`；A:93 `B: certain cash both days`；Q:123、151。确实检查错误归属措辞 | 已证他日现金按日期分流，明确归属于联合区间另一日期，不再称其可能属于本组 |
4316| | J-02 | **FIXED** | D:461–477、691–712 | A:117 `both groups amount-unknown`；A:140 `one group usable, one unknown`；R:73、95。检查未知金额及完整组数值 | 原始缺失金额触发不再生成虚构零值，并引用删行。其他约束旁路独立计 H 项 |
4317| | J-03 | **FIXED** | D:480–485、743–755、910–922 | A:164 `A: a positive group must not carry a negative-derivation contradiction`；A:192、214；R:118。检查错归、缺失金额及正向对照 | 负值矛盾按本组完整性生成，原始 A/B 场景已修复。币种等独立问题见 H-01 |
4318| | J-04 | **PARTIALLY_FIXED** | S:830–865、883–897、930–952；E:124–132 | A:234、253、268；Q:180；R:180、199、223。断言覆盖日期披露及主要禁用短语，未覆盖完整 observed 语义 | A1 的三处长句已排除当日候选，但同一证据的 observed 仍断言存在性不可判定，见 H-04 |
4319| | J-05 | **FIXED** | D:583–637 | A:286 `the unknown-type clause must be scoped to the type-unknown row only`；R:159 `certain branch scopes the unknown-type clause to its row identity` | 原始混合类型整体误述已消除，unknown-type 句限定相应身份。其他引用精度见 H-07 |
4320| | K-02 | **PARTIALLY_FIXED** | S:718、826–969、1009–1022；E:124–138 | `fix4-regressions.test.ts`:116、130、272；`repro-r5-astra.test.ts`:193；A:234–283 | 六档典型路径正确，异日 unknown 仍存在直接反例，且窗口不完整原因被误述 |
4321| | K-03 | **PARTIALLY_FIXED** | D:465–498、549–551、647–667、691–755、869–922；E:278–283 | `fix4-regressions.test.ts`:150、165；Q:303；R:73–174 | 缺失值不再直接证明原始矛盾，但金额、币种、归属和辅助公式仍存在全域反例 |
4322| 
4323| ### 裁定口径说明
4324| 
4325| J-02 的原始问题是缺失金额被显示为零，J-03 的原始问题是负值矛盾错归及使用不完整金额证明矛盾。这些具体触发均已解决，因此保留 FIXED。
4326| 
4327| J-04 的残余直接出现在原始 A1 输入和原有存在性证据中，因此判 PARTIALLY_FIXED。
4328| 
4329| ## 1.1 FIX6_REPORT §4 断言改写核查
4330| 
4331| **声明属实。**
4332| 
4333| 独立执行 Git 比对，修复前基线为 `0f0ef64`。
4334| 
4335| ```bash
4336| git show --stat f3c272f
4337| git show --stat 31d86e2
4338| git diff --name-status 0f0ef64 e8af072 -- tests/unit evidence/review/repro-r6*
4339| git diff --summary 0f0ef64 e8af072
4340| git diff 31d86e2 e8af072 -- src tests
4341| ```
4342| 
4343| 结果如下。
4344| 
4345| | 对象 | Git 结果 | 裁定 |
4346| |---|---|---|
4347| | fix6-1 既有测试 | 无测试文件变更 | 正确 |
4348| | fix6-2 既有 394 项 | 无既有测试文件修改 | 正确 |
4349| | `repro-r6-astra.test.ts` | R100 | 逐字迁移 |
4350| | `repro-r6-coordinator.test.ts` | R100 | 逐字迁移 |
4351| | `fix6-regressions.test.ts` | A，新增 244 行 | 独立新增 |
4352| | fix6-2 到最终合并 | `src`、`tests` 无差异 | 正确 |
4353| | 截图及 T012 性能日志 | 无提交差异 | 正确 |
4354| 
4355| 没有发现通过删减断言、改变预期状态、修改既有测试输入取得绿灯的情况。
4356| 
4357| ## 1.2 FIX6_REPORT §5 四项偏离
4358| 
4359| | 偏离 | 判定 | 核查结果 |
4360| |---|---|---|
4361| | ① J-04 按 symbol 可靠性二分 | **部分接受** | S:835–850。可靠异日足以排除当日候选，即使类型未知，A2 的 absent 合法。A1 保留 unknown 可以接受，但 observed 仍过强 |
4362| | ② 三处混合措辞小修 | **部分接受** | E:128–130 的 `whether they all belong` 合法；S:892、949 按身份收窄有效。S:886、862 及混合异日集合的 `only` 仍有问题 |
4363| | ③ theoryBroken 等价 | **接受** | D:465–492、549–555、252–254。对正常 Worker 输入可证明状态等价，53 组前后对拍无差异 |
4364| | ④ e2e 噪声未入提交 | **接受** | Git 对比确认未提交重生成截图和 T012 历史日志。但不能据历史日志推出本轮实际 attempts |
4365| 
4366| ## 1.3 `provenNegativeDates` 等价性证明
4367| 
4368| 设某组金额不完整为 \(U_g\)，整个区间 `missingAmount` 为 \(M\)。
4369| 
4370| D:465–473 对组金额完整性的破坏条件有两类。
4371| 
4372| 1. 某个适用的被删现金或未知类型行存在。
4373| 2. 可用 action 的 `cashAmount` 为 `undefined`。
4374| 
4375| 第一类必然令 D:491–492 的 `dropped.length > 0` 成立。第二类必然令 `clusterActions.some(...)` 成立。
4376| 
4377| 因此：
4378| 
4379| \[
4380| U_g \Rightarrow M
4381| \]
4382| 
4383| 原实现的理论中断条件与新实现分别为：
4384| 
4385| \[
4386| B_{\rm old}=M\lor currencyConflict\lor ordinaryNegative
4387| \]
4388| 
4389| \[
4390| B_{\rm new}=M\lor currencyConflict\lor provenNegative
4391| \]
4392| 
4393| 两者可能产生差异的唯一位置，是某个不完整组出现可用集负值。此时 \(M\) 已经为真，故理论计算仍然中断。D:252 又首先判定 `!computable`，返回 I。
4394| 
4395| 具体行为对照：
4396| 
4397| | 场景 | 可用集普通金额 | missingAmount | 修复前 | 修复后 |
4398| |---|---:|---|---|---|
4399| | 现金被删、资本利得 3 | -3 | true | I | I |
4400| | 现金 2、资本利得被删 | 2 | true | I | I |
4401| | 现金空字段、资本利得 3 | -3 | true | I | I |
4402| | 现金 2、资本利得 3、ROC 被删 | -1 | true | I | I |
4403| | 完整现金 2、资本利得 3 | -1 | false | I | I |
4404| 
4405| 另外，`src/core/validate.ts:133–136` 会将缺失金额及非正现金金额转为验证错误。正常 Worker 路径不会把这种行当作有效金额行继续计算。
4406| 
4407| **未发现“金额不完整、missingAmount 为假、可用集推导为负”的正式输入反例。**
4408| 
4409| ---
4410| 
4411| # 2. 同 finding 内证据互斥扫描
4412| 
4413| 以下场景均可在[逐场景原文](sandbox:/tmp/R7/evidence.md)中按英文场景名定位。表内保留关键原文片段，附件提供未截断文本及实际引用。
4414| 
4415| 分配侧默认使用 X，价格日期为 03-09 和 03-12，前收盘价 100。拆股侧使用与 R6 相同的前后五日价格窗口，03-10 从 100 降到 50，成交量从 1 上升到 2。
4416| 
4417| 记号 `C2`、`G3`、`R2` 分别表示现金 2、资本利得 3、资本返还 2。`!` 表示金额无效被删，`?` 表示归属字段不可靠。日期均为 2026 年 3 月。
4418| 
4419| ## 2.1 INTERVAL_JOINT 数值与金额未知
4420| 
4421| | 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
4422| |---|---|---|---|
4423| | `both`，10 日、11 日现金均为 `bad` | 两组未知，引用两删行 | D:691–710。两日期均为 `D=unknown, multiplier=unknown`，引用 actions:a:2、3 | 正确 |
4424| | `half`，10 日 C2，11 日现金 `bad` | 10 日完整，11 日未知 | D:693–707。`2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown` | 联合公式正确，其他措辞见 H-03 |
4425| | `realzero`，两日仅有 R2、R3 | 普通股息与资本利得之和为真实零 | D:154–163、694–696。两组 `D=0, multiplier=1`，ROC 单列，状态 I | 正确 |
4426| | `unc`，两组有 C2、C3，另有日期无效现金 | 两组均可能受影响 | D:442–449、465–473。两组均为 `D=unknown` | 正确 |
4427| | `half`，引用隔离 | 可用组自身引用有效行，未知组引用删行，联合项引用全集 | D:404–405、701。10 日 ACTION_RECORD 引 a:2，11 日引 a:3，联合项含 a:2、a:3 和价格行 | 正确 |
4428| | `good`，两组 C2、C3 | 两组均数值化 | D:694–701。`D=2, multiplier=0.98` 与 `D=3, multiplier=0.97` | 正确 |
4429| | `single`，10 日 C2，异日 symbol 不可靠现金 | 单日金额不能因可靠异日行而被描述为可能增加 | D:649–667、870–872。`any cash distribution amount for 2026-03-10 beyond the usable records is unknown` | **H-03** |
4430| | `onlysplit`，10 日 C2，另有被删拆股 | 仅拆股因子未知 | D:538、544–545；E:282。`dropped rows may add unknown amounts` | **H-03** |
4431| | `cur2`，10 日 USD 2，11 日 EUR 3 | 禁止无共同币种依据的乘数 | D:498、549、691–701。仍生成 0.98 和 0.97 | **H-01** |
4432| | `neg`，10 日 C2，11 日 G3，INCLUDES | 矛盾组不可作为有效理论事件 | D:480–485、549、693–696。11 日仍显示 `D=0, multiplier=1` | **H-02** |
4433| 
4434| 这里特别区分两类零。
4435| 
4436| - `realzero` 的零来自完整普通股息及资本利得集合，ROC 明确另列。
4437| - `neg` 的零来自已经被判定不符合声明的 `-3 + 3`。主计算已拒绝该理论，联合项仍把它呈现为有效事件乘数。
4438| 
4439| ## 2.2 语义矛盾组别及数值自述
4440| 
4441| | 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
4442| |---|---|---|---|
4443| | `neg`，10 日 C2，11 日 G3 | 仅 11 日生成矛盾 | D:480–485、743–755。11 日 `cashDividend=0, capitalGain=3, derivedOrdinary=-3`，引用 a:3；10 日无矛盾项 | 组别正确，辅助公式见 H-02 |
4444| | R6 B，11 日现金 bad、G3 | 不得据 0−3 证明矛盾 | A:192–211；D:916–922。无矛盾项，声明 `cannot be verified` | 正确 |
4445| | `gain`，C2、G! | 不可验证，无确定矛盾或一致 | D:916–922。`Consistency ... cannot be verified`，I | 正确 |
4446| | `two`，10 日 G3、11 日 G4 | 两组分别矛盾，note 点名两日期 | D:254–262、743–755。分别 -3、-4，note 包含 `2026-03-10, 2026-03-11` | 归属正确，H-02 |
4447| | `valid`，C3、G3 | 推导零不矛盾 | D:481 使用 `.lt(0)`，普通金额 0，无矛盾项 | 正确 |
4448| | `ord`，10 日 C2、11 日 G3，ORDINARY_ONLY | 不产生 INCLUDES 专属矛盾 | D:424–428、479–483。无矛盾项 | 正确 |
4449| | `ct`，10 日 C2、G3，另一天现金被删 | 完整负值组仍可证明本组矛盾 | D:480–485、743–755。仅 10 日生成 -1 | 正确 |
4450| | `cur`，同日 USD 2、EUR 3 | 不允许直接相减证明矛盾 | D:743–755。`derivedOrdinary=-1` | **H-01** |
4451| | `rocd`，同日 C2、G3、R! | 已知类型的 ROC 不应抹去 C/G 可证性 | D:465–473、916–922。称现金和资本利得总额未知 | **H-06** |
4452| 
4453| `missingEvidence` 的确定性矛盾补救句位于 D:910–915，由 `currentGroupProvenNegative` 控制。普通同币种正向、零值、负值及被删现金场景均未出现跨组误挂。
4454| 
4455| ## 2.3 现金六分子集及 DROPPED_ACTION 一致性
4456| 
4457| 重点混合样本 `all` 为：
4458| 
4459| ```csv
4460| symbol,ex_date,action_type,cash_amount,split_num,split_den
4461| X,2026-03-10,cash_dividend,-1,,
4462| X,2026-03-10,mistyped,2,,
4463| X,2026-03-xx,cash_dividend,-1,,
4464| X,2026-03-11,cash_dividend,-1,,
4465| ,2026-03-11,cash_dividend,-1,,
4466| X,2026-03-11,mistyped,2,,
4467| X,2026-03-xx,mistyped,2,,
4468| ```
4469| 
4470| 对 03-10 finding 逐子集核对如下。
4471| 
4472| | 子集 | 输入行 | 预期 | 实际路径与原文 | 判定 |
4473| |---|---|---|---|---|
4474| | certainCashDropped | a:2 | 本组确定现金被删 | D:438–439、640–642。`Every cash distribution record for 2026-03-10 was dropped` | 身份正确 |
4475| | otherDateProvenCash，symbol 可靠 | a:5 | 他日已证，排除本日 | D:593–605。`is proven to belong to another ex-date ... and is not a record for 2026-03-10` | 正确 |
4476| | otherDateProvenCash，symbol 不可靠 | a:6 | 日期已证，symbol 未知 | D:607–618。`is not a record for 2026-03-10, although whether it belongs to this symbol cannot be proven` | 正确 |
4477| | attributionUnknownCash | a:4 | 可能涉及本日，限定行身份 | D:583–591。`Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10` | 方向正确，缺身份见 H-07 |
4478| | unknownTypeThisDate | a:3 | 已定日期，类型未知 | D:577、620–627。`unknown type (actions:a:3, actions:a:8)` | 类型限定正确，与不可定日行合句 |
4479| | unknownTypeOtherDate | a:7 | 他日明确排除本日 | D:629–637。`has unknown type and is not a record for 2026-03-10` | 正确 |
4480| | unknownTypeUnattributed | a:8 | 日期与类型均不可证 | D:448–449、620–627，与 a:3 合并为现金可能性候选 | 方向正确，精度见 H-07 |
4481| 
4482| 其余组合：
4483| 
4484| | 场景 | 预期 | 实际 | 判定 |
4485| |---|---|---|---|
4486| | `other`，R6 J-01 A | 他日 certain 不可误称归属未知 | D:596–605，明确 03-11 已归属 | 正确 |
4487| | `both`，R6 J-01 B | 两组互相排除他日 | D:596–605，两个方向均明确 `is not a record for` | 正确 |
4488| | `usym`，本日类型未知、他日 symbol 未知现金 | 不将异日行拖入本日候选 | D:607–618，披露日期及 symbol 未知 | 正确 |
4489| | `un`，本日类型未知、日期无效现金 | 可称可能涉及本日，须区分类型 | D:587–588、620–627，分别列 a:3、a:2 | 正确 |
4490| | `certainmix`，本日确定现金与未知类型及不可归属行共存 | 各类证据分别对应 | 未知类型限定 a:3、a:5；可能现金句无 a:4 身份 | **H-07** |
4491| | `dup`，同一他日两条现金被删 | 两条记录均须披露 | D:596–600。`A dropped cash record ... (actions:a:3, actions:a:4)` | **H-08** |
4492| 
4493| `DIST.DROPPED_ACTION` 的确定性分组由 D:364–369、757–766、1038–1059 和 T:328–339 共同决定。
4494| 
4495| 在 `all` 中，可靠 symbol、日期的第 2、3、5、7 行进入确定覆盖集合，第 4、6、8 行进入可能覆盖集合。未发现 J-01 原始的“已证明他日归属同时被称为不可证明”错误。
4496| 
4497| 但实现实际采用的是**六类计算集合、部分合并渲染**。D:577 的 `unknownTypeCandidates` 合并了当日类型未知与日期未知两类，不能声称六类都独立逐行成句。
4498| 
4499| ## 2.4 拆股存在性六档
4500| 
4501| 基础价格窗口每侧五行，引用 `prices:p:2–11`。以下未特别说明的行动文件身份为 `actions:a`。
4502| 
4503| | 档位及输入 | 预期 | hypothesis / counterEvidence / missingEvidence 实际 | 状态与判定 |
4504| |---|---|---|---|
4505| | usable，`usable`，10 日有效 2:1 | 有记录路径 | S:718；E:164–185。`SPLIT.ACTION_RECORD` 为 `2:1`，引用 a:2；价格量比均为 2 | C，正确 |
4506| | dropped，`drop`，10 日 -2:1 | 承认记录提供但被删 | S:873–882、941–943。`provided but dropped`，含 `INVALID_SPLIT_RATIO at actions:a:2`；缺少可用比例 | S，存在性正确，H-05 |
4507| | unavailable，`reject`，表头 `x,y` | 文件拒绝，不能断言不存在 | S:902–913、956–959。`actions file unavailable: MISSING_SYMBOL`，缺失项说明不能判定存在性 | S，正确 |
4508| | absent，`abs`，合法空行动文件 | 可以确定无当日记录 | S:904、913–914、960。`No corporate action record declares a split at this date`，引用价格窗口 | S，正确 |
4509| | unknown，`b`，当日空 symbol 拆股 | 无可用记录，原始存在性未知 | S:894–896、950–952。`whether an original record declaring a split at this date exists cannot be determined`，引用 a:2 | S，存在性正确，H-05 |
4510| | not-provided，`none` | 明示未提供 | S:900–909、953–955。`no actions file was provided`；limitations 同向 | S，正确 |
4511| 
4512| ### 深化矩阵
4513| 
4514| | 场景 | 预期 | 实际路径及原文 | 判定 |
4515| |---|---|---|---|
4516| | `a1`，`,2026-03-09,stock_split,,-2,1` | 当日候选已排除，未知仅限 symbol | E:128–130、S:889–893、946–949 的正文均披露 03-09，且明确排除当日；S:886 仍写 `split record existence undetermined` | **H-04** |
4517| | `a2`，`X,2026-03-09,mistyped,2,,` | absent + 异日披露 | S:835–845、859–861、930–936。`no split action record`，另列 a:2 的 `unknown type` 与日期 | 存在性正确 |
4518| | `ab`，当日、异日各一条 symbol 不可靠拆股 | 标准 unknown，仅当日进主引用 | S:853–857。主 unknown 引 a:2，异日项引 a:3 | 正确 |
4519| | `mixdate`，异日可靠日期与日期无效行 | 日期无效行保留当日可能性 | S:835–838、853–857。主项仅引 `INVALID_DATE at actions:a:3`，异日另列 | 正确 |
4520| | `cd`，异日 certain 拆股 + 同日 symbol 不可靠拆股 | 两条异日通道隔离 | S:921–936。OFF_DATE_DROPPED_SPLIT 引 a:2；OFF_DATE_UNKNOWN_ATTRIBUTION 引 a:3 | 分流正确，H-04 |
4521| | `mix`，03-09 类型未知且 symbol 可靠，03-06 symbol 未知 | 不得将两行均称 symbol 未知 | S:859–865 逐行解释；S:949 身份仅列 a:3；E:130 使用 `whether they all belong` | 局部措辞正确，H-04 |
4522| | `leg`，03-09 certain 拆股，03-06 symbol 未知拆股 | 两个异日均披露，不能声称只有一个日期 | E:128–130 仅称 `the only dropped candidate rows are reliably dated 2026-03-06`，另项明确存在 03-09 拆股 | **H-04** |
4523| | `evtype`，当日 symbol、日期可靠但类型未知 | 存在性未知，窗口归属已证 | S:894–896、1015–1016。保留可能拆股；错误地把行动行缺失说成中位数输入不完整 | **H-05** |
4524| | `rec`，有效当日拆股及异日无效拆股 | 有记录检查降级，引用异日行 | S:394–402、444。当日 C 降为 I，引用 a:3 | 降级正确，H-05 |
4525| 
4526| ### 对 absent 档的独立判断
4527| 
4528| 本轮认可 symbol 可靠、类型不可靠、日期已证异日时进入 absent。
4529| 
4530| 原因是当日拆股存在性需要日期匹配。日期已经可靠排除当日，类型是否可靠不会恢复其当日候选资格。
4531| 
4532| 保留 symbol 不可靠行的 unknown 异日变体也可以接受，前提是所有证据项都明确限定不确定性的对象。目前 S:886 未做到。
4533| 
4534| ## 2.5 missingEvidence 与其他证据的互斥检查
4535| 
4536| | 交叉场景 | 应有约束 | 实际 | 判定 |
4537| |---|---|---|---|
4538| | `bad`，金额未知 × 可用集负值 | 可报告可用集统计，不得证明确定语义矛盾 | D:656、665–666；E:282。`usable records only` 明确，无确定性矛盾 | 正确 |
4539| | `unc`，归属未知 × 联合公式 | 两组均不可计算 | D:693、706–709。两组未知且联合无法完成 | 正确 |
4540| | `half`，完整组 × 异日金额未知 | 完整组与区间不完整须区分 | D:696 证明本组 D=2，D:871 又称本组追加金额未知 | **H-03** |
4541| | `two`，missingEvidence 称记录矛盾 × 自述 | 各组数值必须支持自身矛盾 | D:747–754、910–915。分别 -3、-4 | 语义归属正确，H-02 |
4542| | `roc`，ROC 2 + 同日现金被删 | ROC 数值仅代表可用集 | D:728–739。`The amount sums only the usable records` | 正确 |
4543| | `roc2`，ROC 2 + 异日现金被删 | 不应暗示本日 ROC 可能因此增加 | D:736–737、E:282 仍统一称删行可能追加金额 | **H-03** |
4544| | `rocd`，ROC 被删 × 可证明 C/G 矛盾 | 类型可靠性应保留 | D:916–922 声称现金与资本利得总额未知 | **H-06** |
4545| | `cur`，币种冲突 × 语义矛盾 | 不可相减，不可证明负值 | D:895 声称币种阻止比较；D:748 确定 -1 | **H-01** |
4546| | `none`，未提供行动文件 × limitations | 全部表述保持未提供 | `audit.ts:121–129` 与 S:900–909、953–955 一致 | 正确 |
4547| | `reject`，行动文件拒绝 × limitations | 不得伪装成可用空文件 | `audit.ts:131–145`、S:902–913 均披露 MISSING_SYMBOL | 正确 |
4548| 
4549| ## 2.6 结论方向与保守性
4550| 
4551| | 检查面 | 实际结果 |
4552| |---|---|
4553| | 原始双未知分配 | I |
4554| | 一组完整、一组金额未知 | I |
4555| | 现金或资本利得缺失 | I |
4556| | 币种冲突 | I |
4557| | 完整负值语义矛盾 | I |
4558| | 被删拆股导致因子未知 | I |
4559| | 无记录、未知、文件拒绝、未提供的拆股假设 | S |
4560| | 有效拆股加窗口内被删拆股 | C → I |
4561| | 缺失金额下的旧负值与新负值判定 | 状态一致 |
4562| | 53 组修复前后全 finding 对拍 | 全部一致 |
4563| 
4564| 完整且声明充分的分配输入中，`ord`、`valid` 等对照样本出现 F，符合其观测乘数 1 与按声明计算的理论乘数不符的事实。这些对照没有缺失金额或币种冲突。
4565| 
4566| 拆股无记录路径的上限位于 S:1045–1047。正式降级函数位于 S:190–194。分配侧 `computable` 和降级路径位于 D:549–561。
4567| 
4568| **未观察到 fix-6 新增文本使任何状态升级。未发现 P0。**
4569| 
4570| ---
4571| 
4572| # 3. 回归抽查
4573| 
4574| ## 3.1 AA-01 至 AA-08
4575| 
4576| `tests/unit/audit.test.ts:72–123` 使用精确的 `category:status` 多重集合比较，并单独检查 CONFIRMED 数量。此次实际执行通过。
4577| 
4578| | Fixture | 预期精确集合 | 实际 | 错误 F |
4579| |---|---|---|---:|
4580| | AA-01 | SPLIT:C | 一致 | 0 |
4581| | AA-02 | SPLIT:C | 一致 | 0 |
4582| | AA-03 | SPLIT:S | 一致 | 0 |
4583| | AA-04 | DISTRIBUTION:C | 一致 | 0 |
4584| | AA-05 | DISTRIBUTION:I | 一致 | 0 |
4585| | AA-06 | DISTRIBUTION:I | 一致 | 0 |
4586| | AA-07 | SESSION:S | 一致 | 0 |
4587| | AA-08 | SESSION:I | 一致 | 0 |
4588| 
4589| **结论：正确，8/8，错误 CONFIRMED 为 0。**
4590| 
4591| ## 3.2 全量及迁移回归
4592| 
4593| 实际执行：
4594| 
4595| ```bash
4596| npm test -- --no-cache
4597| ```
4598| 
4599| 首轮由于执行环境禁止启动 Python 子进程，oracle 相关测试出现 `spawnSync python3 EPERM`。解除该执行限制后重新运行完整命令。
4600| 
4601| ```text
4602| Test Files  42 passed (42)
4603| Tests       429 passed (429)
4604| Duration    20.95s
4605| ```
4606| 
4607| 另行独立执行：
4608| 
4609| ```bash
4610| node_modules/.bin/vitest run --no-cache --reporter=verbose \
4611|   tests/unit/repro-r6-*.test.ts \
4612|   tests/unit/fix6-regressions.test.ts
4613| ```
4614| 
4615| ```text
4616| Test Files  3 passed (3)
4617| Tests       35 passed (35)
4618| Duration    1.78s
4619| ```
4620| 
4621| | 集合 | 通过 | 评价 |
4622| |---|---:|---|
4623| | 既有单测 | 394/394 | 无断言改写 |
4624| | repro-r6-astra | 11/11 | R100 |
4625| | repro-r6-coordinator | 16/16 | R100 |
4626| | fix6-regressions | 8/8 | 新增 |
4627| | 合计 | 429/429 | 正确 |
4628| 
4629| ### 新增 8 项断言的规格证明力
4630| 
4631| | 用例位置 | 实际证明属性 | 局限 |
4632| |---|---|---|
4633| | R:73–92 | 不可归属现金破坏两组金额完整性，并引用第 4 行 | 不检查所有金额辅助文本 |
4634| | R:95–111 | 两组完整数值 2、3，禁止 unknown | 未精确核对全部乘数及币种 |
4635| | R:118–134 | 资本利得被删不生成矛盾，明确不可验证 | 未区分被删行动具体类型 |
4636| | R:139–156 | symbol 不可靠异日现金披露日期并排除本日误述 | 未检查 missingEvidence 全文 |
4637| | R:159–175 | certain 分支限定未知类型身份 | 未检查 possible cash 身份 |
4638| | R:180–196 | 类型未知异日进入 absent，披露日期和行身份 | 未检查窗口中位数的解释 |
4639| | R:199–220 | 当日及异日 unknown 引用隔离 | 未覆盖异日-only observed |
4640| | R:223–242 | certain 与 unknown 两条异日通道均存在 | 未验证两条通道日期不同的 `only` 措辞 |
4641| 
4642| 八项均实际断言了规格属性，没有发现单纯锁定实现现状的空断言。但证明范围不足以覆盖本轮新增场景。
4643| 
4644| 另需注意 A:132–136、154–159 使用 `if (joint !== undefined)`。这能防止错误数值，但单靠这些断言不能保证联合项一定存在。R:73、95 对此提供了部分补强。
4645| 
4646| ## 3.3 K-01 对齐不退化
4647| 
4648| 当前实现位于 `src/io/csv.ts:574–585`。
4649| 
4650| ```ts
4651| const alignmentProvable =
4652|   detail?.swallowed !== true && fieldCount === header.length;
4653| ```
4654| 
4655| 随后按字段列号与 `unterminatedFieldIndex` 比较，并排除本列 tokenizer 错误。
4656| 
4657| | 抽查 | 回归位置 | 结果 |
4658| |---|---|---|
4659| | 末列引号，计数成立 | `repro-r5-coordinator.test.ts:79`，Q1 | 前缀采用，仅 X 降级 |
4660| | 早引号导致列数不足 | `repro-r4-astra.test.ts:163`，F | 不采用错位前缀，X、Y 均 I |
4661| | 列数超过表头 | `repro-r5-coordinator.test.ts:88`，Q2 | 全部归属不可靠 |
4662| | 吞并行 | `repro-r4-coordinator.test.ts:315`，Q13 | 首行及被吞尾部按不可证处理 |
4663| 
4664| 独立 `git diff 0f0ef64 e8af072 -- src/io/csv.ts` 确认两个变更块均为注释。
4665| 
4666| 真实计数优先级见 `csv.ts:486–519`，依次为表头 tokenizer 错误、多层表头、行数限制、表头结构。新注释与代码一致。
4667| 
4668| **结论：正确，K-01 无退化。**
4669| 
4670| ## 3.4 确定性序列化
4671| 
4672| | 检查 | 代码或测试 | 结果 |
4673| |---|---|---|
4674| | finding 排序 | `audit.ts:215` | 保留 |
4675| | ID 分配 | `audit.ts:216`；`export.test.ts:154–161` | 保留 |
4676| | manifest 排序 | `audit.ts:167–170、222`；`worker.test.ts:47` | 保留 |
4677| | 键序 | `export.ts:49–105`；`export.test.ts:82、94、112、140` | 保留 |
4678| | 注入固定 createdAt | Q:423–444 | 字节一致 |
4679| | 丰富 Worker 输入 | Q:401–420 | 归一时间后字节一致 |
4680| | 自构造 53 组 | 附件 `probe.ts` | 每组双跑一致 |
4681| 
4682| 新增逻辑中的 D:372–379 对日期排序，D:620–621 通过原数组过滤获得身份顺序，S:847–849 对去重日期再排序。T:333–339 保留输入遍历顺序。
4683| 
4684| 本轮额外的 Worker 双跑是在报告生成后统一 `createdAt` 再执行 `serializeReport`，与 Q:423 的核心 API 注入时钟测试分别验证。
4685| 
4686| **结论：正确。未发现新增 Set、Map 或分类遍历造成的非确定性。**
4687| 
4688| ## 3.5 性能门禁证明力
4689| 
4690| 代码核查如下。
4691| 
4692| | 项目 | 当前实现 | 评价 |
4693| |---|---|---|
4694| | 等待文件实际映射 | `tests/privacy/perf.spec.ts:48–60` | 正确 |
4695| | 计时区间 | :61–64，点击审计至图表可见 | 与既有口径一致 |
4696| | manifest 精确行数 | :66–70 | 正确 |
4697| | 植入异常存在 | :71–73、124 | 250k 检查 SPLIT 类别可见 |
4698| | 三次原始 attempts | :84–93 | 代码完整记录 |
4699| | min-of-3 | :90–96 | 正确 |
4700| | 50k 限额 | :99–108，5000 ms | 未放宽 |
4701| | 250k 限额 | :113–125，8000 ms | 未放宽 |
4702| | 输入上限 | T:110–116 | 100k/10k/250k/25 MiB 未变 |
4703| 
4704| 仓库现存 `evidence/test_logs/T012-perf.txt`：
4705| 
4706| | 负载 | 历史 attempts（ms） | 最小值 | 限额 |
4707| |---|---|---:|---:|
4708| | 50k daily | 864、837、864 | 837 | 5000 |
4709| | 250k intraday | 2938、4075、3901 | 2938 | 8000 |
4710| 
4711| **必须限定这份证据的适用范围。**
4712| 
4713| 1. `scripts/gen-perf-data.mjs:30–34` 的 50k 是平价序列，没有植入拆股。
4714| 2. 第 1250 日植入拆股位于 250k 配套日线，见生成器 :38 起。门禁仅检查 SPLIT 类别存在，未进一步锁定日期、symbol、状态。
4715| 3. 两个门禁均不提供 actions 文件，不会执行大量现金组和被删行动的六分分类。
4716| 4. D:436–449、461–468、1111–1118 的逐 finding、逐组、逐删行遍历，在同一区间 \(G\) 组、\(R\) 条删行的构造下，分类工作量上界可达 \(O(G^2R)\)。当前门禁无法测量这种组合。
4717| 5. 超大文件在进入主计算前拒绝，不能通过 250k 合法文件门禁证明新的行动分类路径开销。
4718| 
4719| 本轮没有重新运行 Playwright 性能门禁。fix6 提交中的日志证明历史 e2e 整体通过，但没有保存该次独立 attempts，不能把 T012 历史数字标为本轮实测。
4720| 
4721| **结论：既有 R-25 门禁未退化，原始计时披露机制完整。对 fix-6 行动分类性能的证明力有限。** 未观察到实际超时，故不将未测负载列为已确认性能缺陷。
4722| 
4723| ---
4724| 
4725| # 4. 新发现
4726| 
4727| 以下复现均经过实际 Worker 管线。
4728| 
4729| 使用附件 `probe.ts`，在项目根目录执行：
4730| 
4731| ```bash
4732| node_modules/.bin/esbuild --loader=ts --bundle \
4733|   --platform=node --format=esm \
4734|   --outfile=/tmp/r7.mjs </tmp/R7/probe.ts
4735| 
4736| node /tmp/r7.mjs >/tmp/replay.jsonl
4737| ```
4738| 
4739| 每条发现给出的场景名对应 JSONL 首字段及原文附件标题。
4740| 
4741| ## H-01 · P1 · 币种冲突仍生成确定性负值矛盾和理论乘数
4742| 
4743| **位置：** D:424–428、480–498、549–551、691–701、743–755、893–897。
4744| 
4745| **场景：** `cur`、`singlecur`、`cur2`。
4746| 
4747| ```csv
4748| symbol,ex_date,action_type,cash_amount,split_num,split_den,currency
4749| X,2026-03-10,cash_dividend,2,,,USD
4750| X,2026-03-10,capital_gain_distribution,3,,,EUR
4751| X,2026-03-11,cash_dividend,4,,,USD
4752| ```
4753| 
4754| 声明 `INCLUDES_CAPITAL_GAINS`。
4755| 
4756| **预期：** PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0。币种不可比时，不得使用不同币种的裸数值相减证明普通金额为负，也不得输出无共同计价基础的确定乘数。
4757| 
4758| **实际：** 状态 I，同一 finding 同时出现：
4759| 
4760| > Conflicting currencies (EUR, USD) prevent comparing amounts with prices.
4761| 
4762| > cashDividend=2, capitalGain=3, derivedOrdinary=-1
4763| 
4764| > The records contradict the declared semantics.
4765| 
4766| 联合项还显示：
4767| 
4768| > 2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=4, multiplier=0.96
4769| 
4770| **根因：** `currencyConflict` 约束了 `computable` 和 `theoryBroken`，没有约束 `provenNegativeDates`、辅助普通金额推导及联合事件乘数。
4771| 
4772| **修复建议：** 分别判定同组金额能否相减、组金额能否与价格比较。币种冲突时保留原始分类金额与币种，禁止无依据的派生值。
4773| 
4774| ---
4775| 
4776| ## H-02 · P1 · 已被否定的 INCLUDES 理论仍在联合项中作为有效零乘数事件呈现
4777| 
4778| **位置：** D:154–163、424–428、480–485、549–551、691–711、743–755。
4779| 
4780| **场景：** `neg`、`two`。
4781| 
4782| ```csv
4783| X,2026-03-10,cash_dividend,2,,
4784| X,2026-03-11,capital_gain_distribution,3,,
4785| ```
4786| 
4787| **预期：** §6.3、§6.5、§7.4。已经证明与字段声明矛盾的组不能继续呈现为可供理论比较的正常事件。
4788| 
4789| **实际：** 03-11 finding 同时声明：
4790| 
4791| > cashDividend=0, capitalGain=3, derivedOrdinary=-3
4792| 
4793| > Subtracting would make the ordinary amount negative, so the records contradict the declared semantics.
4794| 
4795| 联合项却显示：
4796| 
4797| > 2026-03-11: D=0, multiplier=1
4798| 
4799| 并解释：
4800| 
4801| > their multipliers are multiplied together and compared once with the single observed multiplier
4802| 
4803| 主计算在 D:549 已经令 `theoryBroken=true`，没有执行该有效理论比较。
4804| 
4805| **根因：** 联合项只检查 `amountsComplete`。金额完整与声明允许当前理论计算属于两个不同条件。
4806| 
4807| **修复建议：** 增加语义有效性条件。矛盾组可呈现原始数值及负值推导，标记理论乘数不可计算。真实零组仍保留 `D=0`。
4808| 
4809| ---
4810| 
4811| ## H-03 · P1 · 异日或确定拆股删行被描述为可能追加本组现金金额
4812| 
4813| **位置：** D:538、649–667、736–737、869–876；E:278–283。
4814| 
4815| **场景 A：** `half`。
4816| 
4817| ```csv
4818| X,2026-03-10,cash_dividend,2,,
4819| X,2026-03-11,cash_dividend,bad,,
4820| ```
4821| 
4822| 03-10 finding 的联合证据明确给出：
4823| 
4824| > 2026-03-10: D=2, multiplier=0.98
4825| 
4826| 同一 finding 的缺失证据却称：
4827| 
4828| > any cash distribution amount for 2026-03-10 beyond the usable records is unknown.
4829| 
4830| 同时已确认：
4831| 
4832| > the dropped cash record(s) dated 2026-03-11 belong to another ex-date of the interval
4833| 
4834| **场景 B：** `onlysplit`。
4835| 
4836| ```csv
4837| X,2026-03-10,cash_dividend,2,,
4838| X,2026-03-10,stock_split,,-2,1
4839| ```
4840| 
4841| 实际 hypothesis：
4842| 
4843| > ordinary 2, capital gain 0, usable records only (dropped rows may add unknown amounts)
4844| 
4845| 另一证据明确指出被删行是拆股：
4846| 
4847| > the split factor is unknown.
4848| 
4849| **预期：** §6.3、§6.5、§7.4、计划 §0。可靠日期排除本组现金候选，可靠拆股类型排除现金身份。本组金额完整性与联合比较完整性必须分别描述。
4850| 
4851| **根因：**
4852| 
4853| - D:656、665、736 判断整个区间是否有删行。
4854| - D:871 恰在没有本组现金候选时追加本日金额未知句。
4855| - E:282 判断 `droppedActionRefs`，其中 D:538 同时合并现金删行与拆股删行。
4856| 
4857| **修复建议：** 将本组金额不完整、区间其他事件不完整、拆股因子未知分别传递给证据层。仅对可能追加本组对应金额的删行使用 usable-only 补充措辞。
4858| 
4859| ---
4860| 
4861| ## H-04 · P1 · 拆股异日 unknown 变体仍存在存在性误述及范围过宽
4862| 
4863| **位置：** S:835–865、883–897、930–949；E:127–132。
4864| 
4865| **场景 A：** `a1`，R6 原始输入。
4866| 
4867| ```csv
4868| ,2026-03-09,stock_split,,-2,1
4869| ```
4870| 
4871| 目标事件为 03-10。
4872| 
4873| **实际：** `SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN.observed` 为：
4874| 
4875| > split record existence undetermined (dropped action rows: MISSING_SYMBOL at actions:a:2)
4876| 
4877| 同一 evidence 的 explanation 又称：
4878| 
4879| > which excludes them as records for the event date 2026-03-10
4880| 
4881| hypothesis 也明确：
4882| 
4883| > they cannot be split records for this date
4884| 
4885| 可靠日期已排除事件日候选，尚不能判定的是 symbol 归属。无条件的存在性不可判定标签超出了这个事实。
4886| 
4887| 此外，S:862 表述：
4888| 
4889| > falls in the judged window
4890| 
4891| 而同 finding 的 S:1015 对相同行使用：
4892| 
4893| > may fall in the judged window (attribution unknown)
4894| 
4895| 前者可以证明时间范围，无法证明属于该 symbol 的审计窗口。应明确区分日历日期落入范围与 symbol 归属。
4896| 
4897| **场景 B：** `leg`。
4898| 
4899| ```csv
4900| X,2026-03-09,stock_split,,-2,1
4901| ,2026-03-06,stock_split,,-2,1
4902| ```
4903| 
4904| hypothesis 称：
4905| 
4906| > the only dropped candidate rows are reliably dated 2026-03-06
4907| 
4908| 另一条 OFF_DATE_DROPPED_SPLIT 却明确列出 03-09 的拆股记录。
4909| 
4910| **预期：** §6.2、§6.5、§7.4、K-02/L-01。所有字段均限定未知对象，可靠异日集合分别披露；仅当确实覆盖全部所称候选集合时使用 `only`。
4911| 
4912| **修复建议：** 为 `unknownOffDateOnly` 提供独立的 observed 文本，明确事件日已排除、仅异日 symbol 归属未知。使用 `off-date rows with unresolved attribution` 限定集合。
4913| 
4914| ---
4915| 
4916| ## H-05 · P1 · 被删行动行被误述为导致价格及成交量中位数输入不完整
4917| 
4918| **位置：** S:247–259、341–344、394–402、748–749、773–782、1009–1016。
4919| 
4920| **场景：** `drop`、`evtype`、`a1`、`rec`。
4921| 
4922| 价格文件十条有效日线，前后各五行，无价格删行。行动文件仅加入：
4923| 
4924| ```csv
4925| X,2026-03-10,stock_split,,-2,1
4926| ```
4927| 
4928| **实际：**
4929| 
4930| > INVALID_SPLIT_RATIO at actions:a:2
4931| 
4932| > 1 dropped row(s) fall in the judged window, so the window medians were computed from incomplete input.
4933| 
4934| 而两个中位数计算实际分别使用完整价格窗口的 `pre`、`post`。被删的是行动文件中的比例记录。
4935| 
4936| 对于 `a1`，代码甚至在仅能证明 `may fall` 时继续确定地推断中位数采用了不完整输入。
4937| 
4938| **预期：** §6.2、§6.5、§7.4。行动记录缺失可使事件解释、比例或窗口判断不完整，但必须有价格行缺失的依据，才能断言中位数样本缺失。
4939| 
4940| **修复建议：** 按 `entry.role` 和覆盖确定性生成不同解释。行动行只说明事件输入及窗口解释受限，价格删行再单独描述统计样本影响。
4941| 
4942| ---
4943| 
4944| ## H-06 · P1 · 可靠 ROC 删行使现金与资本利得可证事实被错误宣称未知
4945| 
4946| **位置：** D:430–439、465–473、480–485、916–922。
4947| 
4948| **场景：** `rocd`。
4949| 
4950| ```csv
4951| X,2026-03-10,cash_dividend,2,,
4952| X,2026-03-10,capital_gain_distribution,3,,
4953| X,2026-03-10,return_of_capital,-1,,
4954| ```
4955| 
4956| **预期：** §6.3、§6.5、§7.4、逐字段可靠性契约。第三行类型已可靠确认为资本返还，其金额未知不影响现金股息 2 和资本利得 3 的身份及金额。整体检查仍可保守为 I。
4957| 
4958| **实际：**
4959| 
4960| > cashDividend=2, ordinary=-1, capitalGain=3, returnOfCapital=0, unknown=0 (usable records only; dropped rows may add unknown amounts)
4961| 
4962| missingEvidence 又声明：
4963| 
4964| > Consistency with the INCLUDES_CAPITAL_GAINS declaration cannot be verified for ex-date 2026-03-10 because dropped rows leave the cash and capital-gain totals unknown.
4965| 
4966| 唯一缺失的是 ROC 金额，没有证据支持现金及资本利得总额均未知。
4967| 
4968| **根因：** `isReliableCash` 包含全部现金类行动，后续将任一类缺失统一用于普通股息减资本利得的可证性判断。
4969| 
4970| **修复建议：** 将整体分配完整性、现金股息完整性、资本利得完整性、ROC 完整性分别建模。整体状态保持保守，同时保留能被可靠类型证明的事实。
4971| 
4972| ---
4973| 
4974| ## H-07 · P2 · certain 分支的可能现金句缺少逐子集身份
4975| 
4976| **位置：** D:404–405、583–591、620–627、640–657。
4977| 
4978| **场景：** `certainmix`、`all`。
4979| 
4980| ```csv
4981| X,2026-03-10,cash_dividend,-1,,
4982| X,2026-03-10,mistyped,2,,
4983| X,2026-03-xx,cash_dividend,-1,,
4984| X,2026-03-xx,mistyped,2,,
4985| ```
4986| 
4987| **预期：** §6.3、§7.4、L-02。不同已知类型及归属子集应能从正文直接对应到具体行。
4988| 
4989| **实际：**
4990| 
4991| > Additional dropped cash-type record(s) with attribution unknown may also involve 2026-03-10
4992| 
4993| 这里没有披露 a:4。而相邻的未知类型句明确列出了：
4994| 
4995| > Additional dropped row(s) with unknown type (actions:a:3, actions:a:5)
4996| 
4997| D:587 在非 certain 分支已经调用 `droppedIdentities(attributionUnknownCash)`，D:585 的 certain 分支遗漏了这一限定。
4998| 
4999| 完整 `rowRefs` 和 `DROPPED_ACTION` 仍可用于反向核实，未实际把未知类型错误赋予现金行，因此按 P2 处理。
5000| 
5001| **修复建议：** 两个分支统一使用子集身份，并将可靠当日未知类型与日期未知类型的已知信息分别披露。
5002| 
5003| ---
5004| 
5005| ## H-08 · P3 · 同一他日多条记录使用单数句式
5006| 
5007| **位置：** D:593–618、629–637。
5008| 
5009| **场景：** `dup`。
5010| 
5011| ```csv
5012| X,2026-03-10,cash_dividend,-1,,
5013| X,2026-03-11,cash_dividend,-1,,
5014| X,2026-03-11,cash_dividend,-1,,
5015| ```
5016| 
5017| **实际：**
5018| 
5019| > A dropped cash record dated 2026-03-11 (actions:a:3, actions:a:4) is proven to belong to another ex-date ...
5020| 
5021| 两个引用均在，没有发生计数截断。单数主语与两条记录不匹配。
5022| 
5023| **预期：** §7.4。记录数量和引用的表达保持一致。
5024| 
5025| **修复建议：** 根据 `rows.length` 选择单复数，或统一使用 `record(s)` 配合不依赖单复数的句式。
5026| 
5027| ---
5028| 
5029| # 5. 已查无发现项
5030| 
5031| 以下路径本轮已实际核对，建议下一轮保留回归，不必重新作为主要探索面。
5032| 
5033| | 已查路径 | 结果 |
5034| |---|---|
5035| | fix6 两提交既有测试断言 | 零改写 |
5036| | repro-r6 两文件 | 100% 逐字迁移 |
5037| | AA-01..AA-08 精确多重集合 | 全部匹配 |
5038| | K-01 末列引号、早引号、超列、吞行 | 无退化 |
5039| | CSV 计数优先级注释 | 与实现一致 |
5040| | J-01 他日 certain 现金误归属原始触发 | 已消除 |
5041| | J-02 双未知金额伪零原始触发 | 已消除 |
5042| | J-03 正值组误挂负值证据 | 已消除 |
5043| | J-03 缺现金金额直接证明语义矛盾 | 已消除 |
5044| | J-05 未知类型整体覆盖已知现金原始触发 | 已消除 |
5045| | 双负值组本组 RowRef、自述及日期 note | 正确 |
5046| | 真实零普通金额的非负判断 | 正确 |
5047| | ORDINARY_ONLY 不生成 INCLUDES 专属矛盾 | 正确 |
5048| | 合法空行动文件与未提供文件区分 | 正确 |
5049| | 不可用行动文件拒绝码及 limitations | 正确 |
5050| | 异日可靠日期、类型未知、symbol 可靠的 absent | 正确 |
5051| | 当日候选与异日 unknown 主引用隔离 | 正确 |
5052| | 两条异日证据通道的 RowRef 隔离 | 正确 |
5053| | hypothesis usable-only 原始缺失金额场景 | 正确 |
5054| | ROC 可用集限定原始场景 | 正确 |
5055| | `provenNegativeDates` 主结论状态等价性 | 正确 |
5056| | finding 排序、ID、manifest、固定键序 | 正确 |
5057| | 53 组双跑序列化 | 字节一致 |
5058| | 性能门禁限额、min-of-3、manifest 行数 | 未退化 |
5059| 
5060| ---
5061| 
5062| # 6. 总评及修复优先级
5063| 
5064| | 严重度 | 数量 | 编号 |
5065| |---|---:|---|
5066| | P0 | **0** | 无 |
5067| | P1 | **6** | H-01、H-02、H-03、H-04、H-05、H-06 |
5068| | P2 | **1** | H-07 |
5069| | P3 | **1** | H-08 |
5070| 
5071| ## 建议 fix-7 分组
5072| 
5073| ### 第一组：分配公式的可证性
5074| 
5075| 优先修复 H-01、H-02、H-06。
5076| 
5077| 把以下条件分别传递给公式生成及证据生成：
5078| 
5079| - 本组金额是否完整；
5080| - 参与相减的金额是否同币种可比；
5081| - 金额与价格是否可比；
5082| - 字段语义是否允许理论计算；
5083| - 各类行动的金额完整性是否影响当前公式。
5084| 
5085| 补齐联合区间与单日区间的币种冲突、双负值、可靠 ROC 被删对照。
5086| 
5087| ### 第二组：删行影响范围与存在性
5088| 
5089| 修复 H-03、H-04、H-05。
5090| 
5091| 分别表达本组金额、联合区间、拆股因子、价格统计样本和异日 symbol 归属受到的影响。对 `observed`、`explanation`、hypothesis、missingEvidence 同时执行断言，避免只修复其中一个输出字段。
5092| 
5093| ### 第三组：可追溯性及呈现
5094| 
5095| 修复 H-07、H-08。逐子集列出行身份，处理同日多行的数量表达。
5096| 
5097| 建议复跑时额外保存实际性能 attempts，并补充包含大量行动组及删行的独立性能样本。现有 250k intraday 门禁继续保留。
5098| 
5099| ---
5100| 
5101| **最终裁定：NO-GO。**
5102| 
5103| fix-6 的结论方向保持保守，断言改写为零的声明成立，429 项回归全部通过。但仍存在六项 P1，涉及跨币种确定性推导、无效理论乘数、删行作用域、拆股存在性及统计样本完整性的错误自述。
5104| 
5105| 按本轮冻结条件，需待 **P0=0 且 P1=0** 后再进入 T014。
5106| tokens used
5107| 155,921
5108| # ActionAudit T013 Round 7 定向复审报告
5109| 
5110| **总评：NO-GO，暂不进入 T014 发布冻结。**
5111| 
5112| 被审分支 `p048-r7`，commit `e8af072`。fix-6 已修复主要的金额缺失传播、语义矛盾错归和现金行身份误述问题，但仍有证据项绕过主计算约束，以及同一 finding 内措辞不一致的反例。
5113| 
5114| | 指标 | 本轮结果 |
5115| |---|---:|
5116| | FIXED | 4 |
5117| | PARTIALLY_FIXED | 3 |
5118| | NOT_FIXED | 0 |
5119| | P0 | 0 |
5120| | P1 | 6 |
5121| | P2 | 1 |
5122| | P3 | 1 |
5123| | 全量单测 | 429/429 通过 |
5124| | repro-r6 迁移集 | 27/27 通过 |
5125| | fix6 新增回归 | 8/8 通过 |
5126| | 自构造 Worker 场景 | 53 组 |
5127| | 修复前后结论状态差异 | 0 |
5128| 
5129| **最值得优先处理的是 H-01 和 H-04。** 前者可以在明确存在币种冲突时，直接以不同币种金额相减，生成确定性语义矛盾。后者在可靠异日行已经被排除为当日候选后，仍由 `counterEvidence.observed` 声明拆股记录存在性不可判定。
5130| 
5131| ### 复审附件
5132| 
5133| - [完整本地复现包](sandbox:/tmp/ActionAudit-R7.zip) — 包含探针源码、53 组原始 Worker 报告、修复前后状态对拍及测试日志。
5134| - [逐场景证据原文](sandbox:/tmp/R7/evidence.md) — 包含实际 CSV、hypothesis、全部 supportingEvidence、counterEvidence、missingEvidence、RowRef、limitations。
5135| - [原始 Worker 报告 JSONL](sandbox:/tmp/R7/worker.jsonl)
5136| - [修复前后状态对拍](sandbox:/tmp/R7/comparison.txt)
5137| - [35 项定向回归日志](sandbox:/tmp/R7/focused.txt) · [429 项全量回归日志](sandbox:/tmp/R7/unit.txt)
5138| 
5139| 本轮未修改仓库源码、测试或既有断言。自构造探针和对照基线均在临时目录运行。
5140| 
5141| **规格依据限制：** 已核阅 R6 报告、FIX6_REPORT、BUILD_LOG 末两节、`astra_final_round6.md` 及历轮报告中的规格引用。工作树没有独立冻结规格文件，无法独立核对 PROJECT_BOOK 和 IMPLEMENTATION_PLAN 的规格哈希。以下章节号沿用历史报告及本轮给定契约。
5142| 
5143| 代码实际使用 `SUSPECTED_ANOMALY`，下文简称 S，与任务中的 SUSPECTED 对应。其余简称为 C、F、I，分别对应 CONSISTENT、CONFIRMED_INCONSISTENCY、INDETERMINATE。
5144| 
5145| ---
5146| 
5147| # 1. 逐条裁定表
5148| 
5149| 为便于定位，以下使用文件缩写。
5150| 
5151| | 缩写 | 文件 |
5152| |---|---|
5153| | D | `src/core/distribution-audit.ts` |
5154| | S | `src/core/split-audit.ts` |
5155| | E | `src/core/evidence.ts` |
5156| | T | `src/core/types.ts` |
5157| | A | `tests/unit/repro-r6-astra.test.ts` |
5158| | Q | `tests/unit/repro-r6-coordinator.test.ts` |
5159| | R | `tests/unit/fix6-regressions.test.ts` |
5160| 
5161| | 编号 | 裁定 | 当前代码证据 | 回归测试及证明力 | 理由 |
5162| |---|---|---|---|---|
5163| | J-01 | **FIXED** | D:436–453、593–618、1038–1059 | A:74 `A: mistyped 03-10 + certain cash 03-11`；A:93 `B: certain cash both days`；Q:123、151。确实检查错误归属措辞 | 已证他日现金按日期分流，明确归属于联合区间另一日期，不再称其可能属于本组 |
5164| | J-02 | **FIXED** | D:461–477、691–712 | A:117 `both groups amount-unknown`；A:140 `one group usable, one unknown`；R:73、95。检查未知金额及完整组数值 | 原始缺失金额触发不再生成虚构零值，并引用删行。其他约束旁路独立计 H 项 |
5165| | J-03 | **FIXED** | D:480–485、743–755、910–922 | A:164 `A: a positive group must not carry a negative-derivation contradiction`；A:192、214；R:118。检查错归、缺失金额及正向对照 | 负值矛盾按本组完整性生成，原始 A/B 场景已修复。币种等独立问题见 H-01 |
5166| | J-04 | **PARTIALLY_FIXED** | S:830–865、883–897、930–952；E:124–132 | A:234、253、268；Q:180；R:180、199、223。断言覆盖日期披露及主要禁用短语，未覆盖完整 observed 语义 | A1 的三处长句已排除当日候选，但同一证据的 observed 仍断言存在性不可判定，见 H-04 |
5167| | J-05 | **FIXED** | D:583–637 | A:286 `the unknown-type clause must be scoped to the type-unknown row only`；R:159 `certain branch scopes the unknown-type clause to its row identity` | 原始混合类型整体误述已消除，unknown-type 句限定相应身份。其他引用精度见 H-07 |
5168| | K-02 | **PARTIALLY_FIXED** | S:718、826–969、1009–1022；E:124–138 | `fix4-regressions.test.ts`:116、130、272；`repro-r5-astra.test.ts`:193；A:234–283 | 六档典型路径正确，异日 unknown 仍存在直接反例，且窗口不完整原因被误述 |
5169| | K-03 | **PARTIALLY_FIXED** | D:465–498、549–551、647–667、691–755、869–922；E:278–283 | `fix4-regressions.test.ts`:150、165；Q:303；R:73–174 | 缺失值不再直接证明原始矛盾，但金额、币种、归属和辅助公式仍存在全域反例 |
5170| 
5171| ### 裁定口径说明
5172| 
5173| J-02 的原始问题是缺失金额被显示为零，J-03 的原始问题是负值矛盾错归及使用不完整金额证明矛盾。这些具体触发均已解决，因此保留 FIXED。
5174| 
5175| J-04 的残余直接出现在原始 A1 输入和原有存在性证据中，因此判 PARTIALLY_FIXED。
5176| 
5177| ## 1.1 FIX6_REPORT §4 断言改写核查
5178| 
5179| **声明属实。**
5180| 
5181| 独立执行 Git 比对，修复前基线为 `0f0ef64`。
5182| 
5183| ```bash
5184| git show --stat f3c272f
5185| git show --stat 31d86e2
5186| git diff --name-status 0f0ef64 e8af072 -- tests/unit evidence/review/repro-r6*
5187| git diff --summary 0f0ef64 e8af072
5188| git diff 31d86e2 e8af072 -- src tests
5189| ```
5190| 
5191| 结果如下。
5192| 
5193| | 对象 | Git 结果 | 裁定 |
5194| |---|---|---|
5195| | fix6-1 既有测试 | 无测试文件变更 | 正确 |
5196| | fix6-2 既有 394 项 | 无既有测试文件修改 | 正确 |
5197| | `repro-r6-astra.test.ts` | R100 | 逐字迁移 |
5198| | `repro-r6-coordinator.test.ts` | R100 | 逐字迁移 |
5199| | `fix6-regressions.test.ts` | A，新增 244 行 | 独立新增 |
5200| | fix6-2 到最终合并 | `src`、`tests` 无差异 | 正确 |
5201| | 截图及 T012 性能日志 | 无提交差异 | 正确 |
5202| 
5203| 没有发现通过删减断言、改变预期状态、修改既有测试输入取得绿灯的情况。
5204| 
5205| ## 1.2 FIX6_REPORT §5 四项偏离
5206| 
5207| | 偏离 | 判定 | 核查结果 |
5208| |---|---|---|
5209| | ① J-04 按 symbol 可靠性二分 | **部分接受** | S:835–850。可靠异日足以排除当日候选，即使类型未知，A2 的 absent 合法。A1 保留 unknown 可以接受，但 observed 仍过强 |
5210| | ② 三处混合措辞小修 | **部分接受** | E:128–130 的 `whether they all belong` 合法；S:892、949 按身份收窄有效。S:886、862 及混合异日集合的 `only` 仍有问题 |
5211| | ③ theoryBroken 等价 | **接受** | D:465–492、549–555、252–254。对正常 Worker 输入可证明状态等价，53 组前后对拍无差异 |
5212| | ④ e2e 噪声未入提交 | **接受** | Git 对比确认未提交重生成截图和 T012 历史日志。但不能据历史日志推出本轮实际 attempts |
5213| 
5214| ## 1.3 `provenNegativeDates` 等价性证明
5215| 
5216| 设某组金额不完整为 \(U_g\)，整个区间 `missingAmount` 为 \(M\)。
5217| 
5218| D:465–473 对组金额完整性的破坏条件有两类。
5219| 
5220| 1. 某个适用的被删现金或未知类型行存在。
5221| 2. 可用 action 的 `cashAmount` 为 `undefined`。
5222| 
5223| 第一类必然令 D:491–492 的 `dropped.length > 0` 成立。第二类必然令 `clusterActions.some(...)` 成立。
5224| 
5225| 因此：
5226| 
5227| \[
5228| U_g \Rightarrow M
5229| \]
5230| 
5231| 原实现的理论中断条件与新实现分别为：
5232| 
5233| \[
5234| B_{\rm old}=M\lor currencyConflict\lor ordinaryNegative
5235| \]
5236| 
5237| \[
5238| B_{\rm new}=M\lor currencyConflict\lor provenNegative
5239| \]
5240| 
5241| 两者可能产生差异的唯一位置，是某个不完整组出现可用集负值。此时 \(M\) 已经为真，故理论计算仍然中断。D:252 又首先判定 `!computable`，返回 I。
5242| 
5243| 具体行为对照：
5244| 
5245| | 场景 | 可用集普通金额 | missingAmount | 修复前 | 修复后 |
5246| |---|---:|---|---|---|
5247| | 现金被删、资本利得 3 | -3 | true | I | I |
5248| | 现金 2、资本利得被删 | 2 | true | I | I |
5249| | 现金空字段、资本利得 3 | -3 | true | I | I |
5250| | 现金 2、资本利得 3、ROC 被删 | -1 | true | I | I |
5251| | 完整现金 2、资本利得 3 | -1 | false | I | I |
5252| 
5253| 另外，`src/core/validate.ts:133–136` 会将缺失金额及非正现金金额转为验证错误。正常 Worker 路径不会把这种行当作有效金额行继续计算。
5254| 
5255| **未发现“金额不完整、missingAmount 为假、可用集推导为负”的正式输入反例。**
5256| 
5257| ---
5258| 
5259| # 2. 同 finding 内证据互斥扫描
5260| 
5261| 以下场景均可在[逐场景原文](sandbox:/tmp/R7/evidence.md)中按英文场景名定位。表内保留关键原文片段，附件提供未截断文本及实际引用。
5262| 
5263| 分配侧默认使用 X，价格日期为 03-09 和 03-12，前收盘价 100。拆股侧使用与 R6 相同的前后五日价格窗口，03-10 从 100 降到 50，成交量从 1 上升到 2。
5264| 
5265| 记号 `C2`、`G3`、`R2` 分别表示现金 2、资本利得 3、资本返还 2。`!` 表示金额无效被删，`?` 表示归属字段不可靠。日期均为 2026 年 3 月。
5266| 
5267| ## 2.1 INTERVAL_JOINT 数值与金额未知
5268| 
5269| | 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
5270| |---|---|---|---|
5271| | `both`，10 日、11 日现金均为 `bad` | 两组未知，引用两删行 | D:691–710。两日期均为 `D=unknown, multiplier=unknown`，引用 actions:a:2、3 | 正确 |
5272| | `half`，10 日 C2，11 日现金 `bad` | 10 日完整，11 日未知 | D:693–707。`2026-03-10: D=2, multiplier=0.98; 2026-03-11: D=unknown, multiplier=unknown` | 联合公式正确，其他措辞见 H-03 |
5273| | `realzero`，两日仅有 R2、R3 | 普通股息与资本利得之和为真实零 | D:154–163、694–696。两组 `D=0, multiplier=1`，ROC 单列，状态 I | 正确 |
5274| | `unc`，两组有 C2、C3，另有日期无效现金 | 两组均可能受影响 | D:442–449、465–473。两组均为 `D=unknown` | 正确 |
5275| | `half`，引用隔离 | 可用组自身引用有效行，未知组引用删行，联合项引用全集 | D:404–405、701。10 日 ACTION_RECORD 引 a:2，11 日引 a:3，联合项含 a:2、a:3 和价格行 | 正确 |
5276| | `good`，两组 C2、C3 | 两组均数值化 | D:694–701。`D=2, multiplier=0.98` 与 `D=3, multiplier=0.97` | 正确 |
5277| | `single`，10 日 C2，异日 symbol 不可靠现金 | 单日金额不能因可靠异日行而被描述为可能增加 | D:649–667、870–872。`any cash distribution amount for 2026-03-10 beyond the usable records is unknown` | **H-03** |
5278| | `onlysplit`，10 日 C2，另有被删拆股 | 仅拆股因子未知 | D:538、544–545；E:282。`dropped rows may add unknown amounts` | **H-03** |
5279| | `cur2`，10 日 USD 2，11 日 EUR 3 | 禁止无共同币种依据的乘数 | D:498、549、691–701。仍生成 0.98 和 0.97 | **H-01** |
5280| | `neg`，10 日 C2，11 日 G3，INCLUDES | 矛盾组不可作为有效理论事件 | D:480–485、549、693–696。11 日仍显示 `D=0, multiplier=1` | **H-02** |
5281| 
5282| 这里特别区分两类零。
5283| 
5284| - `realzero` 的零来自完整普通股息及资本利得集合，ROC 明确另列。
5285| - `neg` 的零来自已经被判定不符合声明的 `-3 + 3`。主计算已拒绝该理论，联合项仍把它呈现为有效事件乘数。
5286| 
5287| ## 2.2 语义矛盾组别及数值自述
5288| 
5289| | 场景及关键输入 | 预期 | 实际路径与陈述 | 判定 |
5290| |---|---|---|---|
5291| | `neg`，10 日 C2，11 日 G3 | 仅 11 日生成矛盾 | D:480–485、743–755。11 日 `cashDividend=0, capitalGain=3, derivedOrdinary=-3`，引用 a:3；10 日无矛盾项 | 组别正确，辅助公式见 H-02 |
5292| | R6 B，11 日现金 bad、G3 | 不得据 0−3 证明矛盾 | A:192–211；D:916–922。无矛盾项，声明 `cannot be verified` | 正确 |
5293| | `gain`，C2、G! | 不可验证，无确定矛盾或一致 | D:916–922。`Consistency ... cannot be verified`，I | 正确 |
5294| | `two`，10 日 G3、11 日 G4 | 两组分别矛盾，note 点名两日期 | D:254–262、743–755。分别 -3、-4，note 包含 `2026-03-10, 2026-03-11` | 归属正确，H-02 |
5295| | `valid`，C3、G3 | 推导零不矛盾 | D:481 使用 `.lt(0)`，普通金额 0，无矛盾项 | 正确 |
5296| | `ord`，10 日 C2、11 日 G3，ORDINARY_ONLY | 不产生 INCLUDES 专属矛盾 | D:424–428、479–483。无矛盾项 | 正确 |
5297| | `ct`，10 日 C2、G3，另一天现金被删 | 完整负值组仍可证明本组矛盾 | D:480–485、743–755。仅 10 日生成 -1 | 正确 |
5298| | `cur`，同日 USD 2、EUR 3 | 不允许直接相减证明矛盾 | D:743–755。`derivedOrdinary=-1` | **H-01** |
5299| | `rocd`，同日 C2、G3、R! | 已知类型的 ROC 不应抹去 C/G 可证性 | D:465–473、916–922。称现金和资本利得总额未知 | **H-06** |
5300| 
5301| `missingEvidence` 的确定性矛盾补救句位于 D:910–915，由 `currentGroupProvenNegative` 控制。普通同币种正向、零值、负值及被删现金场景均未出现跨组误挂。
5302| 
````

