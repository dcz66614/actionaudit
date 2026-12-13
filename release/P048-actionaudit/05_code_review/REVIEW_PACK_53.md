## evidence/review/astra_probe_round9.test.ts (part 2/2)
SHA-256: ceca6efb2118be598bb76baa7b48739ecc9741eed731a5c645286da26c120e7a
Bytes: 7109
Lines: 135
Part: 2/2, lines 73-135

````text
0073| function evidence(finding: AuditFinding, formulaId: string) {
0074|   return [...finding.supportingEvidence, ...finding.counterEvidence].find((item) => item.formulaId === formulaId);
0075| }
0076|   const corePrices: PriceRow[] = ['2026-03-09', '2026-03-13'].map((date, index) => ({
0077|     symbol: 'X', date, currency: 'EUR',
0078|     open: new Decimal(100), high: new Decimal(100), low: new Decimal(100), close: new Decimal(100),
0079|     adjClose: new Decimal(index === 0 ? 98 : 100), volume: 1n,
0080|     sourceFile: 'prices:prices.csv', sourceRow: index + 2,
0081|   }));
0082| 
0083|   function action(
0084|     actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, currency = 'EUR',
0085|   ): CorporateAction {
0086|     return {
0087|       symbol: 'X', exDate: EVENT_DATE, actionType, currency,
0088|       cashAmount: amount === undefined ? undefined : new Decimal(amount),
0089|       sourceFile: 'actions:actions.csv', sourceRow,
0090|     };
0091|   }
0092| 
0093|   function droppedAction(actionType?: DroppedRow['actionType']): DroppedRow {
0094|     return {
0095|       role: 'actions', file: 'actions:actions.csv', row: 8,
0096|       code: actionType === undefined ? 'UNKNOWN_ACTION_TYPE' : 'INVALID_NUMBER',
0097|       symbol: 'X', exDate: EVENT_DATE, actionType,
0098|       reliableSymbol: true, reliableDate: true, reliableActionType: actionType !== undefined,
0099|     };
0100|   }
0101| 
0102| import {writeFileSync} from 'node:fs'
0103| import {checkSplitEvent,detectSplitHypotheses} from '../../src/core/split-audit'
0104| import {runAudit} from '../../src/core/audit'
0105| it('R9 observations',async()=>{
0106| const out:any={},C='cash_dividend',G='capital_gain_distribution',U='unknown_cash_distribution',R='return_of_capital'
0107| const S={...action('stock_split',undefined,7),splitNum:2n,splitDen:1n}
0108| const cases=['c2 g1','c4 g1','c2 g3','c2 c3','c2','c2 g1u','c2u g3','c2s c3 g1','r2s r3','g2s g3','u2s u3','c2s c3 c1u','c2 g3 c4u+','c4 g1 c3s+','c4 g1 c3u+','c? g3','c4 c?','c4 c2s c?','c2 r?','c2 r3 r?','c2 c?+','c2 u?','c2 g?','c2 g0u','c2 r0u','c2 u0u','c2 c?','c2 g1 c?+ g1+']
0109| function run(name, spec,price='EUR',drops=[],splits=[],ord=false){
0110| const a=spec.split(' ').map((x,i)=>({...action(({c:C,g:G,r:R,u:U})[x[0]],x[1]=='?'?undefined:+x[1],i+2),currency:x.includes('u')?undefined:x.includes('s')?'USD':'EUR',exDate:x.includes('+')?'2026-03-11':EVENT_DATE}))
0111| const p=corePrices.map(x=>({...x,currency:price||undefined}))
0112| const cfg=ord?{...CONFIG,dividendsFieldSemantics:'ORDINARY_ONLY'}:CONFIG
0113| const rows=[...a,...splits]
0114| const checks=checkDistributionEvents(p,rows,cfg,drops)
0115| const report=()=>JSON.stringify(runAudit({prices:p,actions:rows,intraday:[],manifest:[]},cfg,[],{createdAt:'2026-01-01T00:00:00Z'}))
0116| expect(report()).toBe(report())
0117| out[name]={spec,price,drops,ord,checks,findings:distributionFindingDrafts(checks)}
0118| }
0119| for(const x of cases)run(x,x)
0120| for(const x of ['c2u g1u','c4u g1u','c2u g3u','c2u c?u','c2 g1'])run('blank '+x,x,'')
0121| for(const x of ['c4 g1','c2 g3','c4 g1 c3s+'])run('USD '+x,x,'USD')
0122| for(const x of ['c?','c2 g?','c2s c3','c2 g2s'])run('ord '+x,x,'EUR',[],[],true)
0123| const d=droppedAction(), off={...d,exDate:'2026-03-09'},other={...d,reliableSymbol:false,symbol:undefined,exDate:'2026-03-11'}
0124| for(const [key,v] of Object.entries({type:d,cash:droppedAction(C),roc:droppedAction(R),unknown:droppedAction(U),off,date:{...off,reliableDate:false},symbol:{...other,exDate:EVENT_DATE},other,otherCash:{...other,reliableActionType:true,actionType:C}}))run(key,'c2','EUR',[v],[S])
0125| run('none','c2','EUR',[d]);run('multi','c2','EUR',[d],[S,{...S,sourceRow:9,splitNum:3n}]);run('both','c2 c?','EUR',[droppedAction(C)])
0126| run('blankdrop','c2u','',[droppedAction(C)])
0127| for(const [k,b] of Object.entries({equal:'EUR',partial:'',conflict:'USD',blank:''})){
0128| const pp=splitPrices(Array(6).fill(k==='blank'?'':'EUR').map((v,i)=>i===1?b:v))
0129| const p=pp.map((l,i)=>{const t=l.split(',');return {...corePrices[0],sourceRow:i+2,date:t[1],currency:t[8]||undefined,close:new Decimal(t[2]),volume:BigInt(t[7])}})
0130| out[k]={rec:checkSplitEvent(p,S,CONFIG),hyp:detectSplitHypotheses(p,[],CONFIG),worker:await findingFor([SPLIT_ACTION],pp,'SPLIT'),free:await findingFor([],pp,'SPLIT')}
0131| }
0132| const merged=[100,100,100,50,25,25,25].map((v,i)=>'X,2026-03-'+String(i+7).padStart(2,'0')+','+[v,v,v,v,v,100/v,i===3?'':'EUR'].join(','))
0133| out.merged=await findingFor([],merged,'SPLIT')
0134| writeFileSync('r9.json',JSON.stringify(out,(_,v)=>typeof v==='bigint'?String(v):v,2))
0135| })
````

## evidence/review/astra_probe_summary_round9.md
SHA-256: 645591e62a21adbd59102ee8640a383d0c26aaf21c498033d60b09b452ab4f9b
Bytes: 14654
Lines: 62

````text
0001| # Astra round 9 partial probe summary (extracted by coordinator from r9.json)
0002| 
0003| Astra (gpt-6.3-astra) ran 57 observation scenarios in a temp copy before the workspace credit limit stopped the session (exit 1, 105,324 tokens). This file is the coordinator's mechanical extraction of conclusion-level fields from Astra's r9.json; full JSON retained in the coordinator session record. Scenario encoding: c=cash_dividend, g=capital_gain_distribution, r=return_of_capital, u=unknown_cash_distribution; digit=amount (?=missing); s=USD, u suffix=undeclared, +=ex-date 2026-03-11; prices EUR unless prefixed blank/USD; ord=ORDINARY_ONLY.
0004| 
0005| - `c2 g1`: concl=CONSISTENT basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:1/0.99,TOTAL:2/0.98,DOUBLE_COUNT:3/0.97,UNKNOWN_COUNTED:2/0.98]
0006| - `c4 g1`: concl=CONFIRMED_INCONSISTENCY basis=True ordComp=True pres={'cashDividend': '4', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:3/0.97,TOTAL:4/0.96,DOUBLE_COUNT:5/0.95,UNKNOWN_COUNTED:4/0.96]
0007| - `c2 g3`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '3', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0008| - `c2 c3`: concl=CONFIRMED_INCONSISTENCY basis=True ordComp=True pres={'cashDividend': '5', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:5/0.95,TOTAL:5/0.95,DOUBLE_COUNT:5/0.95,UNKNOWN_COUNTED:5/0.95]
0009| - `c2`: concl=CONSISTENT basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:2/0.98,TOTAL:2/0.98,DOUBLE_COUNT:2/0.98,UNKNOWN_COUNTED:2/0.98]
0010| - `c2 g1u`: concl=INDETERMINATE basis=False ordComp=False pres={'cashDividend': '2', 'capitalGain': 'undeclared 1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0011| - `c2u g3`: concl=INDETERMINATE basis=False ordComp=False pres={'cashDividend': 'undeclared 2', 'capitalGain': '3', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0012| - `c2s c3 g1`: concl=INDETERMINATE basis=False ordComp=False pres={'cashDividend': 'EUR 3 + USD 2', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0013| - `r2s r3`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '0', 'capitalGain': '0', 'returnOfCapital': 'EUR 3 + USD 2', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0014| - `g2s g3`: concl=INDETERMINATE basis=False ordComp=False pres={'cashDividend': '0', 'capitalGain': 'EUR 3 + USD 2', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0015| - `u2s u3`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '0', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': 'undeclared 5'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0016| - `c2s c3 c1u`: concl=INDETERMINATE basis=False ordComp=False pres={'cashDividend': 'EUR 3 + USD 2 + undeclared 1', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0017| - `c2 g3 c4u+`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '2', 'capitalGain': '3', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-] || concl=INDETERMINATE basis=False ordComp=False pres={'cashDividend': 'undeclared 4', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0018| - `c4 g1 c3s+`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '4', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-] || concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '3', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0019| - `c4 g1 c3u+`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '4', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-] || concl=INDETERMINATE basis=False ordComp=False pres={'cashDividend': 'undeclared 3', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0020| - `c? g3`: concl=INDETERMINATE basis=True ordComp=False pres={'cashDividend': 'unknown', 'capitalGain': '3', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0021| - `c4 c?`: concl=INDETERMINATE basis=True ordComp=False pres={'cashDividend': 'unknown (usable subtotal 4)', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0022| - `c4 c2s c?`: concl=INDETERMINATE basis=False ordComp=False pres={'cashDividend': 'unknown (usable subtotal EUR 4 + USD 2)', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0023| - `c2 r?`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': 'unknown', 'unknown': '0'} ints=[ORDINARY_ONLY:2/-,TOTAL:2/-,DOUBLE_COUNT:2/-,UNKNOWN_COUNTED:2/-]
0024| - `c2 r3 r?`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': 'unknown (usable subtotal 3)', 'unknown': '0'} ints=[ORDINARY_ONLY:2/-,TOTAL:2/-,DOUBLE_COUNT:2/-,UNKNOWN_COUNTED:2/-]
0025| - `c2 c?+`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-] || concl=INDETERMINATE basis=True ordComp=False pres={'cashDividend': 'unknown', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0026| - `c2 u?`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': 'unknown'} ints=[ORDINARY_ONLY:2/-,TOTAL:2/-,DOUBLE_COUNT:2/-,UNKNOWN_COUNTED:-/-]
0027| - `c2 g?`: concl=INDETERMINATE basis=True ordComp=False pres={'cashDividend': '2', 'capitalGain': 'unknown', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0028| - `c2 g0u`: concl=INDETERMINATE basis=False ordComp=False pres={'cashDividend': '2', 'capitalGain': 'undeclared 0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0029| - `c2 r0u`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': 'undeclared 0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0030| - `c2 u0u`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': 'undeclared 0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0031| - `c2 c?`: concl=INDETERMINATE basis=True ordComp=False pres={'cashDividend': 'unknown (usable subtotal 2)', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0032| - `c2 g1 c?+ g1+`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-] || concl=INDETERMINATE basis=True ordComp=False pres={'cashDividend': 'unknown', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0033| - `blank c2u g1u`: concl=CONSISTENT basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:1/0.99,TOTAL:2/0.98,DOUBLE_COUNT:3/0.97,UNKNOWN_COUNTED:2/0.98]
0034| - `blank c4u g1u`: concl=CONFIRMED_INCONSISTENCY basis=True ordComp=True pres={'cashDividend': '4', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:3/0.97,TOTAL:4/0.96,DOUBLE_COUNT:5/0.95,UNKNOWN_COUNTED:4/0.96]
0035| - `blank c2u g3u`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '3', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0036| - `blank c2u c?u`: concl=INDETERMINATE basis=True ordComp=False pres={'cashDividend': 'unknown (usable subtotal 2)', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0037| - `blank c2 g1`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '2', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0038| - `USD c4 g1`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '4', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0039| - `USD c2 g3`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '2', 'capitalGain': '3', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0040| - `USD c4 g1 c3s+`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '4', 'capitalGain': '1', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-] || concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '3', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0041| - `ord c?`: concl=INDETERMINATE basis=True ordComp=False pres={'cashDividend': 'unknown', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0042| - `ord c2 g?`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': 'unknown', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:2/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0043| - `ord c2s c3`: concl=INDETERMINATE basis=False ordComp=False pres={'cashDividend': 'EUR 3 + USD 2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0044| - `ord c2 g2s`: concl=INDETERMINATE basis=False ordComp=True pres={'cashDividend': '2', 'capitalGain': '2', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0045| - `type`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0046| - `cash`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0047| - `roc`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:2/-,TOTAL:2/-,DOUBLE_COUNT:2/-,UNKNOWN_COUNTED:2/-]
0048| - `unknown`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:2/-,TOTAL:2/-,DOUBLE_COUNT:2/-,UNKNOWN_COUNTED:-/-]
0049| - `off`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '0', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-] || concl=CONFIRMED_INCONSISTENCY basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:2/0.98,TOTAL:2/0.98,DOUBLE_COUNT:2/0.98,UNKNOWN_COUNTED:2/0.98]
0050| - `date`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0051| - `symbol`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0052| - `other`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:2/-,TOTAL:2/-,DOUBLE_COUNT:2/-,UNKNOWN_COUNTED:2/-]
0053| - `otherCash`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:2/-,TOTAL:2/-,DOUBLE_COUNT:2/-,UNKNOWN_COUNTED:2/-]
0054| - `none`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0055| - `multi`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0056| - `both`: concl=INDETERMINATE basis=True ordComp=False pres={'cashDividend': 'unknown (usable subtotal 2)', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0057| - `blankdrop`: concl=INDETERMINATE basis=True ordComp=True pres={'cashDividend': '2', 'capitalGain': '0', 'returnOfCapital': '0', 'unknown': '0'} ints=[ORDINARY_ONLY:-/-,TOTAL:-/-,DOUBLE_COUNT:-/-,UNKNOWN_COUNTED:-/-]
0058| - `equal`: rec=CONSISTENT hyp=['SUSPECTED_ANOMALY'] worker=CONSISTENT free=SUSPECTED_ANOMALY
0059| - `partial`: rec=INDETERMINATE hyp=['INDETERMINATE'] worker=INDETERMINATE free=INDETERMINATE
0060| - `conflict`: rec=INDETERMINATE hyp=['INDETERMINATE'] worker=INDETERMINATE free=SUSPECTED_ANOMALY
0061| - `blank`: rec=CONSISTENT hyp=['SUSPECTED_ANOMALY'] worker=CONSISTENT free=SUSPECTED_ANOMALY
0062| - `merged`: status=SUSPECTED_ANOMALY code=SPLIT_LIKE_JUMP_NO_RECORD hypothesis=X close moved by a split-like ratio of 4 on 2026-03-10 (candidate 4:1, window-median volume ratio 4) with no split action record.
````

## evidence/review/astra_prompt_r1.md
SHA-256: 83d0cee264cbc87a8567b4fc25d7b2ae77343dc2731180f1d68a00298db4af90
Bytes: 11216
Lines: 67

````text
0001| This is an authorized defensive code review of our own open-source project ActionAudit, conducted in a responsible-disclosure spirit: the sole purpose is to find defects before release so they can be fixed. It is a read-only analysis of local code in this repository. Do not develop any offensive tooling, do not contact any live system, and do not create, modify, or delete any file. Any reproduction you describe must be a local behavioral test run against synthetic local inputs only. Output your findings as text in your final message only.
0002| 
0003| 你是独立代码审查员。被审对象是当前仓库冻结候选 commit 00e73fc 的 ActionAudit：一个纯浏览器本地运行的公司行动审计工具（日线 OHLCV + 公司行动 CSV + 可选 intraday CSV，输出四态 findings 报告）。请自己读取仓库文件完成审查，不要臆测未读代码。
0004| 
0005| ## 审查范围（必须逐一读完并在报告中声明实际读过的文件清单）
0006| 
0007| - src/core/types.ts、decimal.ts、split-audit.ts、distribution-audit.ts、session-audit.ts、validate.ts、evidence.ts、audit.ts
0008| - src/io/csv.ts、export.ts
0009| - src/worker/protocol.ts、audit.worker.ts
0010| - src/ui/*（App.tsx、ImportWizard.tsx、ProfilePanel.tsx、Overview.tsx、Findings.tsx、EvidenceInspector.tsx、Timeline.tsx、ExportPanel.tsx、main.tsx）
0011| - oracle/reference_math.py（独立数学 oracle，不得被产品代码导入）
0012| - tests/ 下关键测试：tests/unit/*.test.ts、tests/e2e/audit-flow.spec.ts、tests/privacy/*.spec.ts、tests/fixtures/AA-01..AA-08 的 expected.json
0013| - scripts/verify-fixtures.mjs、scripts/verify-privacy.mjs、vite.config.ts、index.html、package.json
0014| 
0015| ## 规格锚点（判定对错的唯一依据，引用时写章节号）
0016| 
0017| - 项目书 §6.1：价格/分配金额以十进制字符串解析，内部 decimal.js 或固定点，禁止先二进制浮点解析再声称精确；成交量非负整数；拆股比例正有理数 split_num/split_den；容差只标记支持/不支持。
0018| - 项目书 §6.2 拆股：r = new/old shares；历史价格转拆股后口径 P_post = P_raw / r，成交量 V_post = V_raw * r；多拆股价格因子为各 1/r_i 之积、成交量因子为其倒数。price_basis=UNADJUSTED 时上述为预期转换；SPLIT_ADJUSTED 时历史价格应已按 1/r 调整；UNKNOWN 只报告观察变化、不做一致判定。Split hypothesis 用事件日前后窗口中位数：pre_close_median/post_close_median 与候选比例比对数残差，成交量 post_volume_median/pre_volume_median 仅作弱佐证，成交量波动不能单独证实拆股；无显式 action record 时即使比例接近 2:1/4:1 也只能 SUSPECTED_ANOMALY。候选比例集冻结为 2,3,4,5,10,20,1/2,1/3,1/4,1/5,1/10,1/20。
0019| - 项目书 §6.3 分配：F_t = AdjClose_t/Close_t；除息日 t、前日收盘 P_{t-1}、现金分配 D 时 m_D = 1 - D/P_{t-1}；观察乘数 m_observed = F_{t-1}/F_t。至少构造两种解释：D=ordinary_cash 与 D=ordinary_cash+capital_gain_distribution；若 Dividends 字段可能已含资本利得而 Capital Gains 又单列，必须比较「只用 Dividends」与「Dividends 再加 Capital Gains」防重复计入；字段语义未知输出 INDETERMINATE，不得强行选一种。同日多分配按声明语义合并；不同日期乘数按日期顺序累计；返还资本可独立显示但 MVP 不自动等同普通现金分红。
0020| - 项目书 §6.4 session：intraday 每行 session ∈ {pre,regular,post,unknown}；按 symbol+session_date 聚合：Open=首条 Open、High=max、Low=min、Close=末条 Close、Volume=求和。regular_only 只取 regular；all_sessions 取 pre+regular+post 排除 unknown。与日线对比：regular-only 相符而 all-session 不符 → SESSION_CONTAMINATION_SUSPECTED。标签由输入提供，产品不验证标签真实性、不自行推断半日市。
0021| - 项目书 §6.5 四态：CONFIRMED_INCONSISTENCY=明确口径和充分输入下确定性公式被违反；SUSPECTED_ANOMALY=启发式证据支持异常但存在合理替代解释；CONSISTENT=声明口径和检查范围内未发现矛盾（不代表数据真实或完整）；INDETERMINATE=关键口径/事件记录/时段标签/数据不足无法可靠判断。不允许 INDETERMINATE 降级为 CONSISTENT，不允许启发式候选升级为 CONFIRMED_INCONSISTENCY。
0022| - 项目书 §7.4 报告 Schema actionaudit.report/v1 至少含：schema_version、app_version、created_at；input_manifest[]（文件角色、名称、字节数、行数、SHA-256）；config（价格/成交量/Adj Close/Dividends 口径和容差）；summary 四态计数且不输出综合黑箱分数；findings[]（类型、状态、严重程度、公式、观测/预期、原始行号、支持证据、反证、替代解释、缺失证据）；limitations[]；raw_data_modified: false。
0023| - 项目书 §11 验收：8 个固定 fixture；独立 oracle 重算且 TS 核心不得调用 oracle；固定种子 1000 个扰动案例检查状态不过度升级；同输入/配置/app version 产出确定性相同 findings（字节级一致）；clean/unknown 负例 0 个错误升级为 CONFIRMED_INCONSISTENCY；未声明拆股记录 0 个仅凭价格比例被确认；未知分配语义 100% 保持 INDETERMINATE 或明确条件性结果；session 标签缺失不给出 regular-session 已验证结论；100% findings 可映射到原始文件哈希和行号；性能 50000 日线行 ≤5 秒、250000 intraday 行 ≤8 秒；隐私：审计期间 0 外部网络请求、0 遥测、0 持久化源数据；原始数据 0 次修改。
0024| - 项目书 §12：只在浏览器内存解析，不上传/不遥测/不写持久化浏览器存储；HTML 导出必须转义用户输入；CSV 导出对 = + - @ 等公式起始字符做安全处理；禁止外部脚本、CDN、远程字体、第三方分析 SDK。
0025| - 实施计划 §0 第 5 条：未知价格口径、成交量口径、分配字段语义或 session 标签不得判为 CONSISTENT。第 6 条：无显式公司行动记录的 split-like 价格跳变最多 SUSPECTED_ANOMALY。第 7 条：现金分红、资本利得分配、返还资本、未知现金分配必须区分，禁止未确认字段语义就把 Dividends 与 Capital Gains 机械相加。第 4 条：输入原始字节永不修改，SHA-256、字节数、行号必须可追溯。
0026| 
0027| ## 七个重点（任务卡原文，必须逐项给出审查结论，无发现也要写明已查与依据）
0028| 
0029| 1. 拆股价格/成交量因子方向是否一致（P/r 与 V*r 是否在所有路径上方向正确，包括反向拆股、多事件累计、SPLIT_ADJUSTED 与 UNADJUSTED 两条路径、假设检验的比值方向）。
0030| 2. 分红/资本利得是否存在双计（同一笔分配被计两次的路径：字段语义各组合、同日多事件、累计因子重复应用、Adj Close 已调整又再调整）。
0031| 3. 真实价格冲击是否被错误确认成拆股（无 action record 时能否升级到 CONFIRMED；中位数窗口、成交量佐证、容差是否会把真实跳变误判）。
0032| 4. UNKNOWN 是否错误变成 CONSISTENT（未知价格口径/成交量口径/分配语义/session 标签/缺失数据等每条路径的状态升级逻辑，含默认值、空集合、异常分支）。
0033| 5. row refs/hash 是否可信（行号是否为物理行：含表头、引号内换行、CRLF、BOM、空行、尾随换行的影响；SHA-256 是否对原始字节计算：编码转换、文本规范化、Worker 传输是否改变字节；manifest 的字节数/行数口径）。
0034| 6. 导出是否存在 HTML/CSV 注入（HTML 转义是否覆盖所有用户可控字段与属性上下文；CSV 公式注入防护是否可被前导空白、控制字符、Unicode 混淆、制表符/回车绕过；CSV 引号转义是否完整；文件名/下载名处理）。
0035| 7. 是否有任何外部网络或持久化（fetch/XHR/WebSocket/EventSource/sendBeacon、localStorage/sessionStorage/IndexedDB/Cache API/cookie、遥测、远程字体/CDN/外部脚本、Worker 内网络；含依赖与构建配置层面的检查）。
0036| 
0037| ## 额外要求：主动构造反例逐项检查
0038| 
0039| 边界容差（恰在容差边缘内/外、容差比较是 < 还是 <=、浮点与 Decimal 混用处）、零量/负量/零价/负价、空窗口与单点窗口、多 symbol 串扰（同日期不同 symbol、大小写/空白差异）、exDate 为非交易日/周末/数据范围外、重复行与乱序行、超大输入上限（行数/字节数/单字段长度是否有上限与超限行为）、CSV 引号/换行/Unicode/BOM/CRLF/空字段/多余列、session 时间戳时区与排序（同一 symbol+date 内 bar 顺序决定 Open/Close 是否依赖输入顺序而非时间戳）、Decimal 精度 28 位与 oracle 一致性（舍入模式、除法精度、字符串解析路径）、findings 确定性（排序稳定性、Map/Set 迭代顺序、Date.now/随机数是否进入 findings 内容、created_at 之外的时间字段）、Worker 竞态（cancel 后旧结果是否会覆盖新结果、并发 run 的 requestId 隔离、ERROR 后状态、进度单调性）。
0040| 
0041| ## 已知设计决定（不要把这些本身当缺陷重复报告；但可质疑其正确性，质疑时标注「设计质疑」并给出规格依据）
0042| 
0043| - RowRef={file,row} 精化（行引用结构为文件加行号二元组）。
0044| - 分配匹配容差常量 0.1%。
0045| - TOTAL_RETURN 期望恒为总分配计一次，字段语义只影响机制/code，不影响期望值。
0046| - 拆股仅成交量反驳时降为 SUSPECTED（价格支持但量反驳不直接 CONFIRMED 也不直接 CONSISTENT）。
0047| - session 双轨（regular_only 与 all_sessions）都不符时判 CONFIRMED。
0048| - Worker 字节载荷协议（文件以字节形式传给 Worker）。
0049| - 性能以 min-of-3 口径测量。
0050| 
0051| ## 输出格式（严格遵守）
0052| 
0053| 先输出「覆盖声明」：实际读完的文件清单（逐文件列路径）、未读或未覆盖部分及原因、七个重点各自的覆盖结论（有发现/无发现）。
0054| 
0055| 然后逐条输出发现，编号 R-01、R-02……，每条包含：
0056| - 严重度：P0（数学/状态核心错误，可致错误结论）/ P1（重要缺陷，特定输入下错误结论或安全问题）/ P2（次要缺陷或边界问题）/ P3（代码质量/文档/可维护性）
0057| - 位置：文件路径:行号（行号必须是你实际读到的行）
0058| - 问题描述：一句话说清缺陷机制
0059| - 触发条件：具体输入（给出可构造的 CSV 行/配置值/调用参数）
0060| - 期望行为：引用规格章节号说明应如何
0061| - 实际行为：代码实际会如何（引用关键代码行）
0062| - 复现方式：local behavioral test 描述（输入文件内容要点 + 调用入口 + 断言的错误输出）
0063| - 类别：对应七个重点编号或「额外反例」或「设计质疑」
0064| 
0065| 最后输出「总评」：P0/P1/P2/P3 计数、按七个重点分组的结论、是否可进入发布冻结（可/不可 + 理由）、你未能覆盖或未能验证的事项清单。
0066| 
0067| 纪律：只报告你读过代码并能指出行号的问题；推测性问题标注「未证实」并说明缺什么证据。不要因为测试通过就假定实现正确——测试本身也在审查范围内，测试断言过弱或测错对象也要报告。不要修改任何文件。
````

## evidence/review/astra_prompt_r2.md
SHA-256: 621c0668b5ea5192f104cc965919ea8c2c66b482dec65ba61b8f96bfc9f49986
Bytes: 4971
Lines: 38

````text
0001| This is an authorized defensive code review of our own open-source project ActionAudit, conducted in a responsible-disclosure spirit: the sole purpose is to find defects before release so they can be fixed. It is a read-only analysis of local code in this repository. Do not develop any offensive tooling, do not contact any live system, and do not create, modify, or delete any file. Any reproduction you describe must be a local behavioral test run against synthetic local inputs only. Output your findings as text in your final message only.
0002| 
0003| 你是独立代码审查员，本轮是上一轮审查的补充专项：只审查导出注入面（上一轮该重点未完成专项验证）。被审对象是当前仓库冻结候选 commit 00e73fc。
0004| 
0005| ## 审查范围（逐一读完并声明实际读过的文件）
0006| 
0007| - src/io/export.ts（全部：sha256Hex、buildManifestEntry、serializeReport、escapeHtml、guardFormulaLead、csvField、evidenceCsvText、renderFindingsCsv、renderReportHtml、exportFileName）
0008| - src/ui/ExportPanel.tsx（下载路径）
0009| - src/core/evidence.ts 中所有拼入 finding 文本的路径（hypothesis、explanation、observed/expected 中哪些部分来自用户输入：symbol、fileName、validation message 中的 describeValue、currency、source_ref 等）
0010| - src/io/csv.ts 中用户可控字符串进入报告的路径（symbol、currency、sourceRef、fileName、header 名、错误消息中的 describeValue）
0011| - tests/unit/export.test.ts、tests/unit/export-render.test.ts（断言是否真正覆盖注入面，还是只测正常格式）
0012| 
0013| ## 规格锚点
0014| 
0015| - 项目书 §12：HTML 导出必须转义用户输入；CSV 导出对 = + - @ 等公式起始字符做安全处理；只在浏览器内存解析，不上传、不遥测、不写持久化浏览器存储；禁止外部脚本、CDN、远程字体、第三方分析 SDK。
0016| - 项目书 §7.4：报告 Schema actionaudit.report/v1 的字段构成（JSON 导出）。
0017| - 实施计划 §6.4：HTML 文本必须转义；CSV 防公式注入。
0018| 
0019| ## 专项要求：主动构造绕过尝试（以 local behavioral test 形式描述并尽量实测）
0020| 
0021| 1. CSV 公式防护：逐一测试防护对以下首字符/前缀的覆盖：= + - @ 直接开头；前导空格、制表符、回车、换行、垂直制表符(0x0B)、换页符(0x0C) 及其混合后跟公式字符；Unicode 空白（U+00A0、U+2000–U+200A、U+202F、U+3000、U+FEFF）后跟公式字符；全角/同形字符（U+FF1D、U+FF0B、U+FF0D、U+FF20）；竖线 | 与百分号 % 开头；单引号开头；控制字符（0x00–0x1F）开头。说明每种在主流电子表格（Excel/LibreOffice/Google Sheets 的 CSV 导入）中是否会被当作公式，并区分「防护函数本身未覆盖」与「产品管线中该值能否到达字段首位」（注意 CSV 解析对单元格做了 trim，symbol 等字段的实际可达首字符集合）。
0022| 2. CSV 结构：字段含逗号、双引号、CR、LF、CRLF 时的引用与加倍是否完整；evidence 文本拼接（formulaId observed=… rows=file:row :: explanation）中用户可控片段（文件名、explanation 内的用户字符串）能否突破字段边界或改变列结构；行尾与文件尾处理。
0023| 3. HTML 导出：逐一检查每个动态字符串的插入上下文（元素文本、属性值、class 属性、title 元素、表格单元格）；转义是否覆盖 & < > " '；是否存在未转义的数值/枚举拼接；报告中是否出现可被用户字符串闭合的标签或属性；内联样式是否含用户数据；文档是否引用任何外部资源。
0024| 4. JSON 导出：序列化是否可能被用户字符串破坏结构（JSON.stringify 的保证范围）；键顺序与确定性。
0025| 5. 下载文件名：exportFileName 的字符处理是否足以防止路径分隔符或异常文件名；Blob 下载路径（ExportPanel）有无问题。
0026| 6. React UI 渲染面（顺带）：Findings/EvidenceInspector/Overview/Timeline 中用户字符串的渲染方式（React 默认转义是否被任何 dangerouslySetInnerHTML 或 href 拼接绕过）。
0027| 
0028| ## 输出格式（严格遵守）
0029| 
0030| 先输出「覆盖声明」：实际读完的文件清单、实际执行的 local behavioral test 清单（输入要点 + 观察输出）、未覆盖部分。
0031| 
0032| 然后逐条输出发现，编号 S-01、S-02……，每条包含：严重度 P0/P1/P2/P3、位置（文件:行号）、问题描述、触发条件（具体输入）、期望行为（引规格章节）、实际行为、复现方式（local behavioral test 描述）、可达性说明（该输入在产品管线中能否真实到达此位置）。
0033| 
0034| 无发现的检查项也要逐项写明「已查无发现」及依据（读了哪几行、测了哪些输入）。
0035| 
0036| 最后输出「总评」：P0/P1/P2/P3 计数、重点 6 是否可判定通过、未能验证的事项。
0037| 
0038| 纪律：只报告读过代码并能指出行号的问题；推测标注「未证实」。不要修改任何文件。
````

## evidence/review/astra_prompt_r2b.md
SHA-256: f4c5e7182ba475bb8730cdfaab4a6cb671c72bf69b02001f88465eeba63f6584
Bytes: 2495
Lines: 16

````text
0001| This is an authorized defensive code review of our own open-source project ActionAudit (frozen candidate commit 00e73fc), done before release so defects can be fixed. Read-only analysis of local code only; do not create, modify, or delete any file; do not contact any live system. Any verification you run must be a local behavioral test on synthetic local inputs. Output findings as text in your final message only.
0002| 
0003| 任务：核查导出模块的安全控制是否按规格正确实现（上一轮审查未覆盖此项，本轮补齐）。
0004| 
0005| 读这些文件：src/io/export.ts、src/ui/ExportPanel.tsx、src/core/evidence.ts、src/io/csv.ts、tests/unit/export.test.ts、tests/unit/export-render.test.ts。
0006| 
0007| 规格（项目书 §12、实施计划 §6.4）：HTML 导出必须转义用户输入；CSV 导出对 = + - @ 等公式起始字符做安全处理；导出文件不得引用外部资源。
0008| 
0009| 核查清单：
0010| 1. escapeHtml 是否覆盖 & < > " '，且 renderReportHtml 中每个动态字符串（文本、属性、class、title、表格）都经过转义；内联样式与文档结构是否含用户数据或外部引用。
0011| 2. guardFormulaLead/csvField 对公式起始字符的覆盖完整性：直接以 = + - @ 开头；以空格、制表符、回车、换行、0x0B、0x0C 或其混合开头再跟公式字符；以 Unicode 空白（U+00A0、U+2003、U+3000、U+FEFF）开头再跟公式字符；以 | 或 % 开头。用 local behavioral test 逐一验证防护是否生效，并结合 csv.ts 对单元格的 trim 行为说明哪些输入在产品管线中可达字段首位。
0012| 3. CSV 结构完整性：含逗号、双引号、CR、LF 的字段引用与加倍；evidence 文本拼接中用户可控片段（文件名、说明文字）能否改变列结构。
0013| 4. JSON 序列化确定性与结构完整性；exportFileName 的字符处理；ExportPanel 的 Blob 下载生命周期。
0014| 5. 现有导出测试是否真正断言上述安全控制，还是只测正常格式。
0015| 
0016| 输出：先给覆盖声明（读过的文件、实际执行的 local behavioral test 及观察输出）。发现编号 S-01…，每条含严重度 P0/P1/P2/P3、文件:行号、问题、触发输入、期望行为（引规格章节）、实际行为、复现方式、可达性说明。无发现的检查项逐项写明依据。最后给总评：各严重度计数、重点 6（导出注入面）是否可判定通过、未验证事项。只报告读过代码并能指出行号的问题；推测标注未证实。
````

## evidence/review/astra_prompt_round10.md
SHA-256: 7ee8ad257f4fb1865a1bdcdeaba01804a992c9c8f0ffc66073545613e8320184
Bytes: 6140
Lines: 53

````text
0001| This is an authorized defensive code review of our own open-source project ActionAudit before publication. It is a read-only local analysis of the source code in this workspace. The goal is to find correctness and disclosure issues so we can fix them before release. Do not build any harmful tooling and do not touch any live system. Reproduction means a local behavioral test script that runs the library functions with crafted in-memory inputs. Please review the code as an independent reviewer.
0002| 
0003| ## Context
0004| 
0005| ActionAudit is an offline audit tool that checks corporate-action data (splits, distributions, session aggregation) for consistency. It produces findings with four statuses: CONFIRMED, SUSPECTED_ANOMALY, INDETERMINATE, CONSISTENT. Core principle: never state a conclusion stronger than the inputs can prove; when a currency basis, amount, or attribution is unproven, downgrade the conclusion and name the missing evidence.
0006| 
0007| You are doing round 10, a targeted re-review. The reviewed commit is 116c193. Two fix commits are in scope: ea917e1 (fix9-1: gate row-set completeness) and 40b9ae4 (fix9-2: disclosure self-consistency).
0008| 
0009| Read these files first:
0010| - 05_code_review/REVIEW_REPORT_R9.md (round 9 findings F-01 to F-06, severities, triggers, expected behavior)
0011| - 05_code_review/FIX9_REPORT.md (what fix-9 claims to have done, regression locations, deviations in section 5)
0012| - 00_control/BUILD_LOG.md last two sections (fix-9 rulings and merge record)
0013| - docs/DATA_DICTIONARY.md currency basis contract section
0014| - src/core/split-audit.ts, src/core/distribution-audit.ts, src/core/audit.ts, src/core/evidence.ts, src/core/session-audit.ts, src/core/validate.ts
0015| - tests/unit/repro-r9-coordinator.test.ts (14 migrated items), tests/unit/fix9-regressions.test.ts (27 items)
0016| 
0017| ## What to check
0018| 
0019| ### 1. Per-item verdicts (7 items)
0020| For each of F-01, F-02, F-03, F-04, F-05, F-06 from the round 9 report, plus K-03 (the round 9 PARTIAL: formula provability across the whole contract), give a verdict: FIXED, PARTIALLY_FIXED, or NOT_FIXED. Each verdict needs code evidence (file:line) and the regression test location that covers it. Judge each item on its original trigger and on the whole contract surface it claims to cover.
0021| 
0022| ### 2. Gate row-set completeness matrix (main focus this round)
0023| For every formula, ratio, and median computation point, check whether the currency gate row-set covers every row that participates in the computation. Points to cover at minimum:
0024| - merged split-hypothesis interior rows (rows between the first and last anchor)
0025| - recorded split anchor windows (pre and post median sets)
0026| - Worker channel CURRENCY_CONFLICT dropped rows: a certain currency-conflict drop inside the window should downgrade the conclusion and name the dropped row; a bad-numeric drop must not shift the event date (control case)
0027| - split-factor stripping in distribution intervals (known split factor divided out of the observed multiplier)
0028| - distribution interval joint checks (multi-event products)
0029| - session aggregation (daily vs intraday sums)
0030| For each point, construct a scenario where an interior row or a dropped row carries a currency anomaly (undeclared currency, or a different declared currency) and verify the conclusion downgrades and the row is named. Report any computation point whose gate set is smaller than its participating row set.
0031| 
0032| ### 3. Disclosure self-consistency spot checks
0033| - The all-undeclared common-basis assumption must appear in report limitations exactly when the audit actually relied on it. Check the reliance boundary: a finding that relies on the assumption and has non-empty missingEvidence does not get a separate assumption sentence (FIX9 report section 5, deviation 3). Is that boundary self-consistent, or can a report rely on the assumption while neither limitations nor the finding discloses it?
0034| - The completeness fallback sentence in missingEvidence ("inputs are complete" style wording) must appear only under its stated conditions. Find its exact appearance conditions in code and test the boundaries.
0035| - TOTAL amounts must be gated by real component dependency: an undeclared ROC or unknown-category currency must not void a TOTAL amount that does not depend on it.
0036| - Zero-amount currency invariance: a zero amount row must not participate in the currency basis.
0037| - The literal label "price row(s)" retained for plural price rows (FIX9 report section 5, deviation 2): judge whether this is acceptable wording or a defect, and at what severity.
0038| - Same-finding evidence consistency: scan findings where two evidence items could contradict each other (for example a proven negative contradiction next to a currency-gated comparison).
0039| - Conclusion conservativeness: no scenario may produce CONFIRMED or CONSISTENT when an input needed for that conclusion is unproven.
0040| 
0041| ### 4. Regression spot checks
0042| - AA-01 to AA-08 fixtures still produce their exact expected conclusion sets.
0043| - The 14 migrated repro-r9 items still pass (run the tests).
0044| - Deterministic serialization: running the same audit twice gives byte-identical report output (apart from an injected timestamp).
0045| - Performance gates still have real proving power (row-count assertions plus a planted-anomaly finding assertion), not just a timer.
0046| 
0047| ## Output format
0048| 
0049| 1. A per-item verdict table: ID, verdict, code evidence (file:line), regression location.
0050| 2. New findings, numbered E-01, E-02, ... Each with: severity P0 (wrong strong conclusion), P1 (evidence overstates what inputs prove, or a gate misses participating rows), P2 (conservative-direction error or disclosure gap), P3 (wording); file:line; trigger inputs; expected behavior with the spec section it comes from (cite PROJECT_BOOK sections as referenced in the round 9 report); and a local behavioral test description that reproduces it.
0051| 3. An overall assessment: P0 and P1 counts, and whether the candidate can enter release freeze (P0 and P1 must both be zero).
0052| 
0053| Run the existing tests to ground your claims. If you write probe tests, keep them read-only with respect to product source: add them under evidence/review/ only, or describe them precisely enough to reproduce.
````

## evidence/review/astra_prompt_round11.md
SHA-256: a755b690f9399e31c2bffeedf416f6f97d89500c595301c1f2093d02fdc377e2
Bytes: 8897
Lines: 39

````text
0001| This is an authorized defensive code review of our own open-source project ActionAudit before public release. It is read-only local analysis of the source in this workspace. Do not develop any tooling for unauthorized use and do not contact any live system. Reproduction steps, where needed, are local behavioral tests run against the local code only. The goal is to verify correctness and evidence quality so issues can be fixed before release.
0002| 
0003| You are the round 11 targeted re-reviewer for P048 ActionAudit (T013). The workspace is the current directory (commit 5a38b75, branch p048-r11). Read these first: 05_code_review/REVIEW_REPORT_R10.md, 05_code_review/FIX10_REPORT.md, and the last two sections of 00_control/BUILD_LOG.md (fix-10 rulings and merge record). fix-10 (commits 83eda4b, fd075ef) claims to fix E-01..E-07 from round 10.
0004| 
0005| ## Task 1 — Per-item verdicts (9 items)
0006| Give a verdict for each of E-01..E-07 and the two R10 PARTIAL items F-04 and K-03: FIXED / PARTIALLY_FIXED / NOT_FIXED. Each verdict must cite code evidence (file:line) and the regression test location (test file + test name). Verdict standard (same as rounds 5-10): if the original defect is fixed but a new independent channel omission exists, keep FIXED and report the new channel as a new finding; if the same contract still has a direct counterexample, mark PARTIALLY_FIXED. Judge E-items by their original R10 trigger plus the same contract; judge F-04 by the disclosure contract (every presented computation that relies on the all-undeclared common-basis assumption must be disclosed); judge K-03 by the full evidence-provability contract (no evidence statement may assert more than the inputs prove; same-finding evidence must not contradict itself).
0007| 
0008| ## Task 2 — E-06 conclusion-change special review (FIX10_REPORT section 5 item 1)
0009| The fix changed the zero pre-split median case: before the fix, the price ratio (pre/post median) was defined as 0 and the conclusion was SUSPECTED_ANOMALY; after the fix the ratio is treated as not computable and the conclusion is INDETERMINATE, with a new missingEvidence sentence. The R10 report had assumed the pre-fix conclusion was already INDETERMINATE and only the disclosure flag was missing; FIX10 section 5.1 records that this premise was wrong (probe: ratio 0 defined, conclusion SUSPECTED, disclosure actually present). Rule on:
0010| (a) Is treating a zero pre-median ratio as not computable correct? Consider symmetry with the existing zero post-median handling and zero pre-volume-median handling, the spec's window-median ratio definition (PROJECT_BOOK section 8.2 as cited in prior rounds; note the spec text itself is not in this worktree — state what you can and cannot verify), and whether the change is in the conservative direction (SUSPECTED -> INDETERMINATE weakens a conclusion; check no path is strengthened).
0011| (b) Is the FIX10 record of the R10 premise error accurate? Verify from code (git history is available: compare commit 116c193 behavior via reading the pre-fix checkSide logic in git show) and from the repro test assertions.
0012| (c) After the change, is the record hypothesis text's presented median ratio ("window-median close ratio is 0") consistent with "ratio not computable"? Check evidence.ts and split-audit.ts for any self-contradiction: the hypothesis text presents a median ratio of 0 while checkSide says the ratio cannot be computed. Decide whether that is a defect (same-finding contradiction) or acceptable (different quantities), with file:line evidence.
0013| 
0014| ## Task 3 — Statement-scope spot checks
0015| Check each of the following and report pass/fail with file:line evidence; report any failure as a new finding:
0016| 1. Global statements (first/last trading day, window coverage, sample completeness) account for dropped observations via the definite/possible two-set split: verify gapDroppedPriceRows classification (certain+reliable date inside gap = definite; reliable date inside gap but attribution uncertain, or unreliable date possibly inside gap = possible; reliable date outside gap excluded) in BOTH the recorded-split path (checkSplitWindow / SPLIT.ACTION_RECORD and the record hypothesis text) and the merged path (per-anchor SINGLE_DAY_RATIO and merged hypothesis text). Probe edge cases: dropped row dated exactly on ex-date; dropped row dated before ex-date; dropped row with unreliable date; dropped action row (not a price row) in the gap; multiple gap rows mixing definite and possible (verb agreement falls/fall, may fall).
0017| 2. Joint-interval completeness fallback scope: missingEvidence for joint findings is generated at joint scope (sibling unknown categories named with ex-date and row identity; completeness fallback suppressed). Check the sibling proven-negative variant still behaves as R10 ruled (completeness sentence literally true, INTERVAL_JOINT marks negated). Check a three-event cluster where the middle event is unknown.
0018| 3. Assumption-disclosure predicate and presentation branch share presentsJointEventAmount: verify the predicate condition (joint + prevClose usable/nonzero + any event presents numeric D) exactly matches the perEvent presentation conditions, including the multiplier presentation (does presenting a multiplier without D, or D without multiplier, stay covered? check prevClose == 0 and priceComparisonProven == false cases).
0019| 4. Currency-conflict per-row naming completeness: the conflict sentence and ordinaryUncomputableReason name every declared participating row (amount rows + endpoint price rows) with role:fileName:row (CUR). Check whether rows that participate via clusterAmountRows filtering (zero-amount rows excluded) or via non-endpoint price rows are correctly included/excluded; check the INTERVAL_JOINT added sentence.
0020| 5. Undeclared-row listing boundary vs declared subtotals: currencyBreakdown lists each undeclared row singly and sums declared groups. Check mixed cases: one declared group + two undeclared rows; undeclared rows with different amounts; zero-amount undeclared rows; ordering stability.
0021| 6. Same-finding evidence contradiction scan: scan findings produced in your probes for mutually contradictory evidence statements (completeness vs unknown references, ratio presented vs ratio withheld, first-day claims vs dropped-row claims, D presented vs amounts-unknown claims).
0022| 7. Conclusion conservativeness: no fix-10 change strengthens any conclusion; wrong CONFIRMED remains impossible in your probes; E-06 direction checked in Task 2.
0023| 
0024| ## Task 4 — Regression spot checks
0025| 1. AA-01..AA-08 exact conclusion sets unchanged (run npm run verify:fixtures or inspect fixtures; report result).
0026| 2. repro-r10 migrated set (tests/unit/repro-r10-coordinator.test.ts, 15 items) still green — run the unit tests and confirm.
0027| 3. Deterministic serialization: run the audit twice on the same input (or rely on existing determinism tests) and confirm byte-identical output; note that gap-row listing order must be deterministic.
0028| 4. Performance gate proving power: inspect the e2e perf assertions (limits, min-of-3, manifest row counts, planted-anomaly assertions) and confirm they were not weakened by fix-10 (fix-10 should not have touched them; verify via git diff 9f8370a..5a38b75 --stat).
0029| Also verify FIX10_REPORT section 4's five assertion rewrites via git diff: each rewritten assertion must still pin the same clause and additionally pin row identity (no weakening). And verify the repro-r10 migration is byte-identical (git show 9f8370a:evidence/review/repro-r10-coordinator.test.ts vs tests/unit/repro-r10-coordinator.test.ts).
0030| 
0031| ## Output format
0032| 1. Per-item verdict table (9 rows: ID, verdict, code evidence file:line, regression test location).
0033| 2. E-06 special-review ruling (a/b/c above, each with evidence).
0034| 3. Statement-scope spot-check results (7 points, pass/fail + evidence).
0035| 4. Regression spot-check results (4 points + assertion-rewrite verification + migration byte check).
0036| 5. New findings D-01, D-02, ... each with: severity P0-P3, file:line, trigger scenario, expected behavior citing spec section (PROJECT_BOOK sections as cited in prior rounds), and a local behavioral test description that reproduces it. Severity guide: P0 = wrong CONFIRMED/CONSISTENT or conclusion strengthened beyond proof; P1 = evidence statement contradicted by inputs or same-report self-contradiction; P2 = disclosure/attribution/presentation overstatement with conservative conclusion; P3 = wording precision.
0037| 6. Overall verdict: P0/P1 counts and whether the candidate may enter release freeze (T014). P0/P1 = 0 is required for freeze.
0038| 
0039| Write any probe tests you create under evidence/review/ (e.g. r11.test.ts with a vitest config) and run them; report exact pass/fail counts. Do not modify product source. Run the gates you need (typecheck, unit tests) and report exit codes. Environment: npm_config_cache=~/workspace/tmp-cache/npm, TMPDIR=~/workspace/tmp-cache/tmp.
````

## evidence/review/astra_prompt_round12.md
SHA-256: f66ca0f02454d45752be4b70d94068595048597b4e4cdcd044af50b113b5dea4
Bytes: 8536
Lines: 36

````text
0001| This is an authorized defensive code review of our own open-source project ActionAudit before public release. It is read-only local analysis of the source in this workspace. Do not develop any tooling for unauthorized use and do not contact any live system. Reproduction steps, where needed, are local behavioral tests run against the local code only. The goal is to verify correctness and evidence quality so issues can be fixed before release.
0002| 
0003| You are the round 12 targeted re-reviewer for P048 ActionAudit (T013). The workspace is the current directory (commit 1b09a5f, branch p048-r12). Read these first: 05_code_review/REVIEW_REPORT_R11.md, 05_code_review/FIX11_REPORT.md, and the last two sections of 00_control/BUILD_LOG.md (fix-11 rulings and merge record). fix-11 (commits 9d5fb74, f50c078) claims to fix D-01..D-07 from round 11.
0004| 
0005| ## Task 1 — Per-item verdicts (10 items)
0006| Give a verdict for each of D-01..D-07 and the three R11 PARTIAL items E-04, F-04, K-03: FIXED / PARTIALLY_FIXED / NOT_FIXED. Each verdict must cite code evidence (file:line) and the regression test location (test file + test name). Verdict standard (same as rounds 5-11): if the original defect is fixed but a new independent channel omission exists, keep FIXED and report the new channel as a new finding; if the same contract still has a direct counterexample, mark PARTIALLY_FIXED. Judge D-items by their original R11 trigger plus the same contract; judge E-04 by the per-row naming contract (conflict sentences name exactly the participating rows); judge F-04 by the disclosure contract (every presented computation that relies on the all-undeclared common-basis assumption must be disclosed); judge K-03 by the full evidence-provability contract (no evidence statement may assert more than the inputs prove; same-finding evidence must not contradict itself).
0007| 
0008| ## Task 2 — D-01 presentation ruling (FIX11_REPORT section 5 item 1)
0009| fix-11 chose R11 section 6.1 option 1: the arithmetic ratio 0 is still presented ("window-median close ratio is 0") but immediately qualified with "cannot be judged as a split factor" wording, and the missingEvidence sentence now says the zero median is not a usable price observation so the price ratio cannot be judged. The alternative (withhold the numeric presentation entirely) was not taken. Rule on: does the retained presentation satisfy same-finding evidence self-consistency — i.e. are the hypothesis text, the missingEvidence sentence, and the numeric presentation mutually consistent (no statement claims the ratio both is 0 as a split factor and cannot be computed)? Is withholding required, or is the qualified presentation sufficient? Check also the check-only path (no record hypothesis text, e.g. INDETERMINATE check findings) and the zero post-median symmetric case, and the D-05 interaction (zero ratio plus a gap: the surviving-row label and the cannot-be-judged qualification in the same parenthesis). Cite file:line evidence.
0010| 
0011| ## Task 3 — Same-finding self-consistency spot checks
0012| Check each of the following and report pass/fail with file:line evidence; report any failure as a new finding:
0013| 1. Per-leg dating: the merged hypothesis text dates each leg ratio to its own anchor date and presents the combined ratio as a window result, never dated to a single leg date. Check: two-leg and three-leg merges; single-anchor merged text byte-identical to pre-fix; the conflict-dropped-row dating variant (first leg date follows the existing eventDate rule); recorded-split path single leg; the per-anchor SINGLE_DAY_RATIO evidence agrees with the hypothesis legs (dates and ratios).
0014| 2. Empty-interval guard: when the first surviving price row is exactly on the ex-date, the ACTION_RECORD evidence proves the first trading day is the ex-date and does not claim it cannot be proven. Check: possible-only gap on ex-date; definite row dated exactly on ex-date (the fix11 regression variant); gap with end before start edge cases; dropped rows still named via DROPPED_ROWS evidence and missingEvidence; non-degenerate gaps (first surviving row after ex-date) still use the cannot-be-proven wording correctly.
0015| 3. Expected post-median disclosure predicate boundary: the common-basis disclosure flag covers every presented derived median value. Check: pre-only UNADJUSTED and SPLIT_ADJUSTED presentations disclose; post-only (no derived presentation) does not disclose; declared-currency windows never disclose; both-medians case unchanged; any other presented derived value (expected post close in other evidence items, window medians in hypothesis text) that relies on the assumption is covered.
0016| 4. Conflict naming zero-row exclusion completeness: zero-amount rows are excluded from every conflict-naming channel. Check: ordinary amount conflict reason; main conflict sentence; INTERVAL_JOINT added sentence; zero rows participating in other conflict shapes (endpoint price rows with zero close, zero rows in joint intervals, undeclared zero rows in breakdowns); declaredCurrencyRows filtering is consistent across all callers.
0017| 5. Mixed-gap dual-set statement, single-anchor new evidence: anchor explanations state both definite and possible sets when both are present, and the new single-anchor SINGLE_DAY_RATIO evidence (emitted when the gap is non-empty) is correct. Check: definite-only / possible-only / mixed / no-gap shapes in both single-anchor and multi-anchor merges; rowRefs include gap rows; no-gap single anchor still emits no SINGLE_DAY_RATIO evidence; currency-unproven scenarios unaffected.
0018| 6. Same-finding mutually exclusive evidence scan: scan findings produced in your probes for mutually contradictory evidence statements (ratio presented vs ratio withheld, per-leg dates vs combined dating, first-day claims vs dropped-row claims, D presented vs amounts-unknown claims, disclosure claims vs presented values).
0019| 7. Conclusion conservativeness: no fix-11 change strengthens any conclusion; wrong CONFIRMED remains impossible in your probes.
0020| 
0021| ## Task 4 — Regression spot checks
0022| 1. AA-01..AA-08 exact conclusion sets unchanged (run npm run verify:fixtures or inspect fixtures; report result).
0023| 2. repro-r11 migrated sets still green: tests/unit/repro-r11-coordinator.test.ts (19 items) and tests/unit/repro-r11-astra.test.ts (Astra 27 items via its config) — run the unit tests and confirm counts. Verify the coordinator migration is byte-identical to evidence/review/repro-r11-coordinator.test.ts and the Astra migration differs only by the one type-assertion line (FIX11 section 5 item 2).
0024| 3. Deterministic serialization: run the audit twice on the same input (or rely on existing determinism tests) and confirm byte-identical output; note leg ordering and gap-row listing order must be deterministic.
0025| 4. Performance gate proving power: inspect the e2e perf assertions (limits, min-of-3, manifest row counts, planted-anomaly assertions) and confirm they were not weakened by fix-11 (verify via git diff 280b90b..1b09a5f --stat that perf specs were untouched).
0026| Also verify FIX11_REPORT section 4's single assertion rewrite (fix10-regressions zero-median sentence) via git diff: the rewritten assertion must still pin the same clause with added strength.
0027| 
0028| ## Output format
0029| 1. Per-item verdict table (10 rows: ID, verdict, code evidence file:line, regression test location).
0030| 2. D-01 presentation ruling (with evidence).
0031| 3. Same-finding self-consistency spot-check results (7 points, pass/fail + evidence).
0032| 4. Regression spot-check results (4 points + assertion-rewrite verification + migration byte checks).
0033| 5. New findings C-01, C-02, ... each with: severity P0-P3, file:line, trigger scenario, expected behavior citing spec section (PROJECT_BOOK sections as cited in prior rounds), and a local behavioral test description that reproduces it. Severity guide: P0 = wrong CONFIRMED/CONSISTENT or conclusion strengthened beyond proof; P1 = evidence statement contradicted by inputs or same-report self-contradiction; P2 = disclosure/attribution/presentation overstatement with conservative conclusion; P3 = wording precision.
0034| 6. Overall verdict: P0/P1 counts and whether the candidate may enter release freeze (T014). P0/P1 = 0 is required for freeze.
0035| 
0036| Write any probe tests you create under evidence/review/ (e.g. r12.test.ts with a vitest config) and run them; report exact pass/fail counts. Do not modify product source. Run the gates you need (typecheck, unit tests) and report exit codes. Environment: npm_config_cache=~/workspace/tmp-cache/npm, TMPDIR=~/workspace/tmp-cache/tmp.
````

## evidence/review/astra_prompt_round13.md
SHA-256: 7b47c68a462ff4aa1537f0a0dba839eeb0873f60ac7699ff1cefdc39476ec379
Bytes: 8638
Lines: 35

````text
0001| This is an authorized defensive code review of our own open-source project ActionAudit before public release. It is read-only local analysis of the source in this workspace. Do not develop any tooling for unauthorized use and do not contact any live system. Reproduction steps, where needed, are local behavioral tests run against the local code only. The goal is to verify correctness and evidence quality so issues can be fixed before release.
0002| 
0003| You are the round 13 targeted re-reviewer for P048 ActionAudit (T013). The workspace is the current directory (commit 1e52bcb, branch p048-r13). Read these first: 05_code_review/REVIEW_REPORT_R12.md, 05_code_review/FIX12_REPORT.md, and the last two sections of 00_control/BUILD_LOG.md (fix-12 rulings and merge record). fix-12 (commits 7f0e6a9, 5cfda18) claims to fix C-01..C-04 from round 12.
0004| 
0005| ## Task 1 — Per-item verdicts (6 items)
0006| Give a verdict for each of C-01..C-04 and the two R12 PARTIAL items D-05, K-03: FIXED / PARTIALLY_FIXED / NOT_FIXED. Each verdict must cite code evidence (file:line) and the regression test location (test file + test name). Verdict standard (same as rounds 5-12): if the original defect is fixed but a new independent channel omission exists, keep FIXED and report the new channel as a new finding; if the same contract still has a direct counterexample, mark PARTIALLY_FIXED. Judge C-items by their original R12 trigger plus the same contract; judge D-05 by the contract that a ratio whose measurement interval spans dropped price rows must not be labeled single-day; judge K-03 by the full evidence-provability contract (no evidence statement may assert more than the inputs prove; same-finding evidence must not contradict itself).
0007| 
0008| ## Task 2 — Per-leg scoring criterion ruling (FIX12_REPORT section 5 item 2)
0009| fix-12 added legIsSplitLike (src/core/split-audit.ts): a leg is labeled split-like when its ratio is closer in log space to its nearest frozen candidate than to 1.0 (no jump). No 8% relative tolerance is overlaid, so a 2.5 leg (relative residual 16.7% against candidate 3) is labeled split-like, while 0.909 and 1.2 legs are neutral. Rule on: (a) does this criterion support the categorical qualitative claim "split-like ratio" for a leg, or does the claim exceed what the criterion proves — note that everywhere else the product defines split-like matching through withinRelativeTolerance at priceTolerancePct 8% (window gate, alternative-factor match, side checks), while the combined-jump gate uses the closer-than-no-jump test only as a veto layered under the tolerance-gated window ratio, never as a labeling rule; (b) is a tolerance overlay required for leg labeling, and if so at what severity do you rate the current band (legs closer to a candidate than to 1.0 but more than 8% away from that candidate, e.g. leg ratios near 1.42, 1.5, 2.5, 7.07)? (c) consistency with the combined gate criterion: the combined gate compares against the window candidate, the leg test against the leg's own nearest candidate, which may differ from the window candidate named in the text bracket — does the text misattribute the leg's split-like quality to the window candidate? Probe boundary legs with local behavioral tests (e.g. 1.2, 1.42, 1.5, 2.5, 7.07, and a reverse-direction leg below 1) in merged and single-anchor shapes. Cite file:line evidence.
0010| 
0011| ## Task 3 — Three-quantity distinction spot checks
0012| The fix-12 general rule: window statistics (median ratios), anchor observations (single-day actual ratios), and interval quantities (first-day intervals, combined ratios) must be strictly distinguished in hypothesis text. Check each point and report pass/fail with file:line evidence; report any failure as a new finding:
0013| 1. All hypothesis text generation points (single-anchor, merged, recorded, check-only): window ratios are presented only as window statistics and never dated as a day's actual move; dated moves use anchor observations only. Include the equal-values case (anchor ratio equals window ratio) and the gap / no-gap variants.
0014| 2. Window-range bracket completeness: the no-record text bracket states the window start and end dates — verify they equal the first pre-window row date and last post-window row date actually used for the medians in both builders (anchorWindows slices, neighbor ex-date filtering on the recorded path), and whether the recorded-path and check-only texts present window-median ratios without any window range — judge whether that omission is a defect, and at what severity, given the evidence rowRefs.
0015| 3. Single-day label by measurement interval, endpoint convention: the recorded-path label now uses gapDroppedPriceRows(previous.date, current.date, includeStart=false). Check boundary shapes: dropped row dated exactly on previous.date; dropped row dated exactly on current.date; dropped row before the ex-date but inside the measurement interval; dropped row exactly on the ex-date; unreliable-date (possible-set) rows; previous.date equal to current.date. The first-day statement interval (ex-date based) must remain separate and correct in each shape.
0016| 4. Zero-median withheld-plus-explicit wording vs the D-01 ruling: checkSplitWindow no longer generates expectedPostClose when the pre median is zero, and the check text states no expected value can be judged. Check consistency across all zero-median presentation points: recorded text, check text, missingEvidence sentences, the common-basis disclosure flag in pre-only zero-pre and zero-pre-with-post shapes, zero post-median symmetric case, and any other presented value derived from a zero median (volume side included).
0017| 5. Same-finding mutually exclusive evidence scan: scan findings produced in your probes for contradictory statements (dated move vs anchor evidence, leg labels vs candidate bracket, window ratio vs window range, single-day label vs first-day statement, presented values vs withheld claims).
0018| 6. Conclusion conservativeness: no fix-12 change strengthens any conclusion; wrong CONFIRMED remains impossible in your probes.
0019| 
0020| ## Task 4 — Regression spot checks
0021| 1. AA-01..AA-08 exact conclusion sets unchanged (run npm run verify:fixtures; report result).
0022| 2. repro-r12 migrated sets still green: tests/unit/repro-r12-coordinator.test.ts (26 items) and tests/unit/repro-r12-astra.test.ts (15 items) — run the unit tests and confirm counts (684 total expected). Verify both migrations are byte-identical to evidence/review/repro-r12-coordinator.test.ts and evidence/review/r12.test.ts (cmp).
0023| 3. Deterministic serialization: run the audit twice on the same input (or rely on existing determinism tests) and confirm byte-identical output; leg ordering, gap-row listing order, and the new window-range bracket must be deterministic.
0024| 4. Performance gate proving power: inspect the e2e perf assertions (limits, min-of-3, manifest row counts, planted-anomaly assertions) and confirm they were not weakened by fix-12 (verify via git diff fe698e0..1e52bcb --stat that perf specs were untouched).
0025| Also verify FIX12_REPORT section 4's two assertion rewrites (fix10-regressions and repro-r10-coordinator expectedPostClose expectations) via git diff: each rewritten assertion must still pin the same contract point under the new withheld contract.
0026| 
0027| ## Output format
0028| 1. Per-item verdict table (6 rows: ID, verdict, code evidence file:line, regression test location).
0029| 2. Per-leg criterion ruling (with probe evidence).
0030| 3. Three-quantity spot-check results (6 points, pass/fail + evidence).
0031| 4. Regression spot-check results (4 points + assertion-rewrite verification + migration byte checks).
0032| 5. New findings B-01, B-02, ... each with: severity P0-P3, file:line, trigger scenario, expected behavior citing spec section (PROJECT_BOOK sections as cited in prior rounds), and a local behavioral test description that reproduces it. Severity guide: P0 = wrong CONFIRMED/CONSISTENT or conclusion strengthened beyond proof; P1 = evidence statement contradicted by inputs or same-report self-contradiction; P2 = disclosure/attribution/presentation overstatement with conservative conclusion; P3 = wording precision.
0033| 6. Overall verdict: P0/P1 counts and whether the candidate may enter release freeze (T014). P0/P1 = 0 is required for freeze.
0034| 
0035| Write any probe tests you create under evidence/review/ (e.g. r13.test.ts with a vitest config) and run them; report exact pass/fail counts. Do not modify product source. Run the gates you need (typecheck, unit tests) and report exit codes. Environment: npm_config_cache=~/workspace/tmp-cache/npm, TMPDIR=~/workspace/tmp-cache/tmp, PLAYWRIGHT_BROWSERS_PATH=~/workspace/tmp-cache/playwright.
````

## evidence/review/astra_prompt_round14.md
SHA-256: 28cd1d16b07691342ae5bfc4b1836c4a8129ba8277628f0f0e5b367ea7ba9f03
Bytes: 3613
Lines: 37

````text
0001| 这是一次授权的防御性代码审查：对象是我们自有开源项目 ActionAudit 的发布前复核（T013 round 14，B 条定向复核）。只做只读本地分析，不开发任何攻击工具，不接触任何 live 系统；目的是在发布前确认上一轮（round 13）三条残余发现的修复成立。任何复现一律写成 local behavioral test（本地行为测试）。请使用英文作答（代码与文件引用用原文）。
0002| 
0003| ## 背景
0004| 
0005| - 被审 commit：`e5ea9e5`（分支 p048-r14；fix-13 commit `7b869cb` 已合并，base `757e345`）。
0006| - Round 13 报告：`05_code_review/REVIEW_REPORT_R13.md`（总评 GO，P0=0/P1=0；6 条裁定 FIXED 4 / PARTIALLY_FIXED 2（C-02、K-03）；新发现 B-01 P2、B-02/B-03 P3）。
0007| - Fix-13 报告：`05_code_review/FIX13_REPORT.md`（B-01 legIsSplitLike 叠加 priceTolerancePct 容差 + log 距离附加条件；B-02 记录/check 路径补窗口范围括注；B-03 合并证据句按 cluster 逐腿资格分流；断言改写 4 处）。
0008| - 规格依据：PROJECT_BOOK.md §6.2、§7.4（规格原文不在工作树，章节引用沿历轮报告，如实记录此限制即可）。
0009| - 复现集：`tests/unit/repro-r13-coordinator.test.ts`（15 项）、`tests/unit/repro-r13-astra.test.ts`（33 项）、`tests/unit/fix13-regressions.test.ts`（5 项）。
0010| 
0011| ## 复核任务
0012| 
0013| ### 1. 逐条裁定（5 条）
0014| 对 B-01、B-02、B-03 与 R13 的 2 条 PARTIAL（C-02、K-03）逐条给出 FIXED / PARTIALLY_FIXED / NOT_FIXED，并附：
0015| - 代码证据（文件:行号，引当前 commit 的实现）；
0016| - 回归测试位置（文件:行号或测试名）。
0017| 
0018| ### 2. 判据抽查
0019| - legIsSplitLike 容差判据边界：相对残差恰在 8% 边界内外两侧（1.84/2.16 边界、刚出边界的比值）、配置容差变更时判据是否跟随（非硬编码）、log 距离附加条件是否过严（容差内但 log 距离条件否决的情形）或过松。
0020| - 窗口范围括注三路径一致性（无记录路径、记录路径、check 路径）：括注日期是否等于实际中位数行集；pre 或 post 任一侧为空时是否不呈现范围（且不呈现误导性比值）。
0021| - 合并句 cluster 分流：含任一中性腿时整句改中性是否过度降级（对 split-like 腿的信息损失）；逐腿定性是否仍在假设文本中逐腿呈现（split-like / close ratio 分别标注）。
0022| - 同 finding 内证据互斥扫描：假设文本、证据说明、missingEvidence、披露口径之间有无新的互相矛盾陈述。
0023| - 结论保守性：有无任何错误 CONFIRMED 或结论被错误上调。
0024| 
0025| ### 3. 回归抽查
0026| - AA-01..AA-08 精确结论集（verify:fixtures 期望未动，结论集精确一致）；
0027| - repro-r13 迁移集 15+33 项仍绿（请实际跑测试确认；注意沙箱内 oracle 子进程可能 EPERM，历轮需授权重跑，如遇此情况如实记录）；
0028| - 确定性序列化（同输入双跑字节一致）。
0029| 
0030| ### 4. 输出格式
0031| - 逐条裁定表（5 条：ID、裁定、代码证据、回归测试位置）；
0032| - 新发现清单（ID 用 A-01…，每条给严重度 P0–P3、文件:行号、触发条件、复现描述——复现写成 local behavioral test 的输入与期望）；
0033| - 总评（P0–P3 计数、是否可进入发布冻结）。
0034| 
0035| 严重度口径沿历轮：P0/P1 = 数值/结论错误或证据陈述被同 finding 自身数据证伪且影响结论可信度；P2 = 定性超出证明范围但数值与结论正确；P3 = 呈现/措辞精度。
0036| 
0037| 请基于真实读码与实测作答；未实测的项如实标注「未实测」及原因，不要假装跑过。
````

## evidence/review/astra_prompt_round2.md
SHA-256: b67b4db8e55c9c28b52575e5745a1a2a0b1829a5ccbbb03e14c26504adafcb4f
Bytes: 7304
Lines: 54

````text
0001| This is an authorized defensive code review of our own open-source project ActionAudit, conducted in a responsible-disclosure spirit: the sole purpose is to find defects before release so they can be fixed. It is a read-only analysis of local code in this repository. Do not develop any offensive tooling, do not contact any live system, and do not create, modify, or delete any file. Any reproduction you describe must be a local behavioral test run against synthetic local inputs only. Output your findings as text in your final message only.
0002| 
0003| 你是独立代码审查员，做发布前复审（round 2）。被审对象是当前仓库 commit de5d22d 的 ActionAudit：纯浏览器本地运行的公司行动审计工具（日线 OHLCV + 公司行动 CSV + 可选 intraday CSV，输出四态 findings 报告）。请自己读取仓库文件完成审查，不要臆测未读代码。
0004| 
0005| 背景：round 1 审查产出 30 条发现（R-01–R-26、S-01、C-01–C-03），全部已修复并合并（fix commit d32645b、58a0f48、57df057、d210da8、efa0dd9、aecbd99）。round 1 报告在 05_code_review/REVIEW_REPORT.md，逐条修复说明在 05_code_review/FIX_REPORT.md，协调员裁定在 00_control/BUILD_LOG.md 末节。round 1 复现测试已迁入 tests/unit/repro-*.test.ts 作回归集。请先读这三份文件，再读当前源码。
0006| 
0007| ## 任务 A：逐条核对 round 1 的 30 条发现
0008| 
0009| 对 R-01–R-26、S-01、C-01–C-03 每一条，给出裁定 FIXED / PARTIALLY_FIXED / NOT_FIXED，附代码证据（文件:行号）与是否有回归测试覆盖（给出测试文件与用例名）。特别核对以下协调员裁定的实现是否与裁定原文一致：
0010| 
0011| - R-06 语义化合并：INCLUDES_CAPITAL_GAINS 时普通金额 = cash_dividend 总额 − 资本利得总额，为负 → INDETERMINATE；ORDINARY_ONLY 时普通 = cash 总额；解释由派生金额构造。
0012| - R-07 确认标准：已记录拆股价格偏差仅当观察比值在容差内匹配另一具体候选（冻结候选集 + 1.0 无效应）且超出容差反驳记录比例时才 CONFIRMED，否则 SUSPECTED。
0013| - R-01 窗口隔离：拆股事件窗按相邻拆股 exDate 截断，假设窗按相邻锚点截断。
0014| - C-01 假设合并：间距 ≤ 窗口的相邻无记录锚点合并为一条假设。
0015| - R-02 因子剥离：分配观察区间内的拆股因子从 m_observed 剥离（m_dist = m_obs × Πr）。
0016| - R-03 区间联合：按 (prevRow, exRow) 聚类，理论乘数连乘，累计链每区间只乘一次；R-16 断链保持 undefined。
0017| - R-04/R-05 droppedRows 通道：解析/验证丢弃行以结构化 droppedRows 传递进 session/分配检查，受影响日期降 INDETERMINATE 并引用被删行。
0018| - R-08/R-09 口径约束：session CONSISTENT 须双口径已声明；CONFIRMED 在任一口径 UNKNOWN 时降 SUSPECTED；分配 CONSISTENT 须 priceBasis 已声明。
0019| - R-14 分级代码集完整性：grep 全部 issue code，逐一核对是否都已归类（确定性矛盾类 → CONFIRMED；输入不足类 → INDETERMINATE；未归类默认 INDETERMINATE）。列出你 grep 到的全部 code 与其归类，指出任何遗漏或错归类。
0020| 
0021| ## 任务 B：新代码面审查（修复引入的新风险）
0022| 
0023| 1. 自研 CSV 解析器（src/io/csv.ts，替换 papaparse）：核查引号处理、双引号转义、CRLF 与混合行尾、BOM、引号内换行、尾随空行与尾随分隔符、超长字段、物理行号（起始行）与旧行为一致性、未闭合引号与畸形尾随引号的错误归属。构造与 RFC 4180 语义对照的边界用例描述（本地行为测试描述即可），指出任何与标准语义不符之处。
0024| 2. Findings 分页渲染（src/ui/Findings.tsx，250/页）：选中 finding 跨页可见性、筛选后分页是否重置、Show all 的性能与可达性、选中页外 finding 自动展开逻辑的正确性。
0025| 3. droppedRows 通道：被删行信息完整性——当 symbol 或日期提取失败时是否仍保守降级（而非静默放过）；无法归属的被删行如何处理；全部现金行被删的日期是否建合成组。
0026| 4. 文件身份消歧（role:fileName）：manifest、RowRef、lookupIssueRow 三者一致性；UI 显示是否为消歧名；无冲突时是否保持原名；同名但不同角色之外的同名场景（如同角色两文件）是否可能。
0027| 5. 区间联合检查：累计链在多区间组合下是否正确（每区间只乘一次、断链传播）；同区间多事件与跨区间事件混合时的理论乘数与证据。
0028| 6. 时间戳纳秒比较的偏移处理：不同 UTC offset 的同一时刻是否相等、负偏移、闰秒 60 秒输入、偏移缺失、小时级偏移非整点（如 +05:45）。
0029| 
0030| ## 任务 C：回归风险抽查
0031| 
0032| - AA-01..AA-08 结论与 fixture expectedStatus 一致性：读 tests/unit/audit.test.ts 的精确断言（category:status 多重集），核对每 fixture 恰一条 finding 的断言是否与规格期望一致。
0033| - oracle 独立重算：R-18 后 oracle（oracle/reference_math.py）的累计/窗口统计量与 TS 定义对齐验证——逐项对照 oracle 与 TS 的数学定义（窗口隔离、区间聚类、拆股剥离、累计断链），指出任何仍不一致之处。
0034| - 确定性：两次序列化字节一致在新代码下是否仍成立（读相关测试与 audit.ts/export.ts 的排序与键序逻辑）。
0035| 
0036| ## 规格锚点（判定对错的唯一依据，引用时写章节号）
0037| 
0038| - 项目书 §6.1：容差只标记支持/不支持，不把市场波动解释成数学恒等式；数值以十进制字符串解析。
0039| - §6.2 拆股：r=new/old；价格因子 1/r、量因子 r；多拆股累计；UNKNOWN 只报告观察变化；无记录封顶 SUSPECTED；候选集冻结 12 项。
0040| - §6.3 分配：F=AdjClose/Close；m_D=1−D/P_prev；m_observed=F_prev/F_ex；双解释（普通 / 普通+资本利得）；不同日期乘数按序累计；禁止未确认字段语义就机械相加。
0041| - §6.4 session：按 timestamp 实际时刻排序聚合；未知标签不得给出 regular 已验证结论。
0042| - §6.5 四态：CONFIRMED 须确定性公式违反 + 充分输入 + 已声明口径；启发式不得升级；输入不足 → INDETERMINATE。
0043| - §7.4 追溯：100% findings 能映射到原始文件哈希与物理行号。
0044| - §11/§12：clean/unknown 负例错误确认 0；零外部请求、零持久化；导出防护（CSV 字段首字符防护、HTML 转义）。
0045| - 计划 §0：未知口径不得判 CONSISTENT；被删记录不得静默消失。
0046| 
0047| ## 输出格式
0048| 
0049| 1. 逐条裁定表：ID | 裁定（FIXED/PARTIALLY_FIXED/NOT_FIXED）| 证据（文件:行号）| 回归测试（文件+用例名，或"无"）。
0050| 2. 新发现清单：N-01…，每条含严重度（P0–P3）、文件:行号、触发条件、期望行为（引规格章节）、复现描述（本地行为测试）。无新发现的审查面也要逐项声明"已查无发现"并简述查法。
0051| 3. 总评：P0/P1 计数（PARTIALLY_FIXED/NOT_FIXED 按其原严重度计入，新发现按其严重度计入）、是否可进入发布冻结。
0052| 4. 声明你实际读过的文件清单。
0053| 
0054| 严重度定义：P0 = 错误结论（误确认/误一致）或数据不可追溯；P1 = 规格验收项不满足；P2 = 纵深/证明力/边界缺陷；P3 = 呈现与粒度问题。
````

## evidence/review/astra_prompt_round3.md
SHA-256: 9e907f64feecfd53a13edffb57e5ded5dfbe84120dc8d4611633d85a478a39c2
Bytes: 8026
Lines: 61

````text
0001| # P048 ActionAudit — T013 Round 3 定向复审请求
0002| 
0003| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0004| 
0005| ## 背景
0006| 
0007| - 被审 commit：`b6946c5`（分支 p048-r3）。Round 1 审查 30 条 → 修复 → Round 2 裁定 24 FIXED / 6 PARTIALLY_FIXED（R-04、R-05、R-11、R-14、R-18、R-21）+ 新发现 15 条（N-01–N-15，全部确认）→ fix-2 已修复（commit 60221a7、be11c51、a4a921b、a216e05、1fe0e44）。
0008| - 必读：`05_code_review/REVIEW_REPORT_R2.md`（R2 裁定与 N-01–N-15 明细）、`05_code_review/FIX2_REPORT.md`（fix-2 逐条修复说明、回归迁移映射、5 项偏离裁定）、`00_control/BUILD_LOG.md` 末两节（fix-2 裁定原文与合并记录）、冻结规格 `PROJECT_BOOK.md`（§6.1–§6.5、§7.4、§11、§12）与 `IMPLEMENTATION_PLAN.md` §0。
0009| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。
0010| 
0011| ## 任务 1：逐条裁定（21 条）
0012| 
0013| 对 R2 的 6 条 PARTIALLY_FIXED（R-04、R-05、R-11、R-14、R-18、R-21）与 15 条新发现（N-01–N-15）逐条给出：
0014| 
0015| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0016| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX2_REPORT 的自述）；
0017| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0018| 
0019| 特别注意 FIX2_REPORT §5 的 5 项偏离裁定：逐项判断偏离是否仍满足规格（只降不升、证据完整），若偏离引入了新的错误结论方向，计入新发现。
0020| 
0021| ## 任务 2：droppedRows 传播矩阵抽查（本轮重点）
0022| 
0023| 构造组合场景验证传播完整性。维度：
0024| 
0025| - 被删行来源：价格行 / 行动行（现金类、拆股类、未识别 action_type）/ intraday 行；
0026| - 检查类型：拆股检查（记录型与无记录假设两路）/ 分配检查 / session 检查 / validation 分级；
0027| - 归属可提取性：symbol+日期齐全 / 仅 symbol 可提取 / 均不可提取；
0028| - 被删原因：坏标签、坏时间戳、非数值、金额缺失、未识别 action_type、未终止引号、超限（字段超长/行数超限）。
0029| 
0030| 要求：
0031| 
0032| 1. 至少抽查 8 个组合（须跨越上述维度的不同取值，不要 8 个都只变一个维度）。每个组合写明：输入构造（关键行）、预期结论与降级方向、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误结论）。
0033| 2. 断言两条不变量：① 降级方向只降不升——被删行不得使任何检查从 INDETERMINATE/SUSPECTED 变为 CONSISTENT，或从 SUSPECTED 变为 CONFIRMED；② 降级时证据引用被删行（RowRef 指向被删行号），missingEvidence 明示缺失事实。
0034| 3. 两个边界专项必须覆盖：
0035|    - 被删价格行落在拆股窗口边缘（窗口首行之前一天 / 末行之后一天）不应误降级——窗口覆盖判定（满窗位移、短窗包含、隔离界）是否精确；
0036|    - 被删行动行在分配区间之外（exDate 在区间 (prevDate, exRowDate] 之外）不应影响区间内结论。
0037| 4. 另查：同一被删行同时命中多个检查时是否全部降级（无遗漏通道）；验证段被删（VALIDATION_DROPPED）与解析段被删（PARSE_DROPPED）两条通道是否同等传播；validation 分级本身对被删行的处理是否与传播后的结论自洽（例如被删行既产生 VALIDATION finding 又降级其他检查时，两处结论不矛盾）。
0038| 
0039| ## 任务 3：新代码面审查
0040| 
0041| 1. **单一 tokenizer**（`src/io/csv.ts` 的 tokenizeCsv）：未终止引号（行级错误 + 起始物理行 + 后续行恢复）、引号内换行（物理行号）、字段起始引号 vs 字段内引号（C-02 语义）、空文件、仅表头、BOM+CRLF 组合的物理行号正确性；错误字段归属（畸形字段本身不可提取、未终止引号其后字段全不可提取）是否被 droppedRows 提取正确消费；快速路径（无引号/无 CR）与慢路径语义是否一致。
0042| 2. **文件身份** `${role}:${fileName}`：三文件同名、字面名含冒号（如 actions 文件名就是 "prices:same.csv"）、manifest 映射唯一性（每个 RowRef 恰解析到一个 manifest 条目）；anchorIssue 按身份重建引用是否完备；UI 显示与导出（JSON/HTML/CSV）中的身份名一致性。
0043| 3. **oracle 对齐后的 parity 独立性**（`oracle/reference_math.py`）：oracle 是否仍为独立重算（不读 expected.json、不调用 TS 代码、不 import TS 产物）；对齐新增的四项 parity 断言是否真的是 oracle 现算 vs TS 对照；oracle 与 TS 在 droppedRows 相关语义上是否存在未对齐面（oracle 输入为干净 fixture，parity 是否覆盖被删行场景——若不覆盖，明确指出证明力缺口范围）。
0044| 4. **loadSeq 共享代次**（`src/ui/App.tsx`、`src/ui/ImportWizard.tsx`）：demo 与文件槽位交错选择的最终状态——demo 载入中途手动选择文件、手动读取中途点 demo、Remove 后 demo 完成、连续两次 demo、demo 完成后再手动替换单槽位；加载标记是否按代次清除（旧代次完成不得清掉新代次的加载态）；运行（Run）前是否保证全部当前读取结束。
0045| 
0046| ## 任务 4：回归抽查
0047| 
0048| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际是否逐项一致，错误 CONFIRMED 计数是否为 0（`tests/unit/audit.test.ts` 等）。
0049| 2. 1000 扰动 Worker 路径：无记录跳变假设在扰动下 0 CONFIRMED / 0 CONSISTENT 的断言是否仍在位且走 Worker 路径。
0050| 3. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序是否仍有测试覆盖。
0051| 4. 性能门禁证明力：manifest 行数断言是否仍精确（50k/250k 行数 + 植入异常 finding 存在）；合成数据无被删行时该断言证明的是输入规模——判断是否需要补「有效行数」断言（R2 观察项），给出明确意见。
0052| 
0053| ## 输出格式
0054| 
0055| 1. **逐条裁定表**：21 条（R-04、R-05、R-11、R-14、R-18、R-21、N-01–N-15），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0056| 2. **传播矩阵抽查表**：至少 8 个组合 + 2 个边界专项，每行：组合描述 / 预期 / 实际路径 / 判定。
0057| 3. **新发现**：M-01、M-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据/证明力缺口或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0058| 4. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0059| 5. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0060| 
0061| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX2_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
````

## evidence/review/astra_prompt_round4.md
SHA-256: 87376ab4d3c4e434a7b2b4236eb40c52b2ad4f7ad2ecc6f06a04a16197a66627
Bytes: 10866
Lines: 61

````text
0001| # P048 ActionAudit — T013 Round 4 定向复审请求
0002| 
0003| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0004| 
0005| ## 背景
0006| 
0007| - 被审 commit：`43f356b`（分支 p048-r4）。审查轮次：R1 30 条 → 修复 → R2（24 FIXED / 6 PARTIAL + N-01–N-15）→ fix-2 → R3（16 FIXED / 5 PARTIAL + M-01–M-10，全部已确认）→ fix-3 已全部修复（commit `0c9f0a3`、`e282bb9`、`c22fb1d`、`acc65b7`）。
0008| - 必读：`05_code_review/REVIEW_REPORT_R3.md`（R3 裁定与 M-01–M-10 明细）、`05_code_review/FIX3_REPORT.md`（fix-3 逐条修复说明、回归迁移映射、6 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-3 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R3 报告各 M 项期望）。
0009| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。fix-3 新增逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理；作用域精确化：symbol 不可靠但日期可靠 → 只降级区间/窗口/sessionDate 覆盖该日期的检查（跨 symbol）；日期不可靠但 symbol 可靠 → 只降级该 symbol；两者皆不可靠 → 全降级。证据措辞：归属可靠且确定覆盖 →「falls in the interval / fall in the judged window」；归属不明 →「may fall in the interval (attribution unknown)」。
0010| 
0011| ## 任务 1：逐条裁定（15 条）
0012| 
0013| 对 M-01–M-10 与 R3 的 5 条 PARTIALLY_FIXED（R-04、R-05、N-02、N-11、N-14）逐条给出：
0014| 
0015| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0016| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX3_REPORT 的自述）；
0017| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0018| 
0019| 裁定口径（沿用 R3）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 K 项；同一归属/恢复契约仍有直接反例的判 PARTIALLY_FIXED。
0020| 
0021| 特别注意 FIX3_REPORT §5 的 6 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致）：① 未终止记录首行引号前字段保持逐字段可靠性（被吞行全不可靠覆盖未知尾部）；② M-09 断链在累计层实现（区间乘数仍参与结论）；③ intraday 不可用不合成 session 检查、验证段整文件限额同按不可用；④ rowCount 吞并按物理行计；⑤ 多 tokenizer 错误只发一条 issue（字段仍全标记）；⑥ 日期作用域现金行措辞 may-fall。若偏离引入了新的错误结论方向，计入新发现。
0022| 
0023| ## 任务 2：归属可靠性矩阵抽查（本轮重点）
0024| 
0025| 构造组合场景验证逐字段可靠性契约。维度：
0026| 
0027| - 畸形字段组合：symbol 坏+日期好、symbol 好+日期坏、双坏、action_type 坏+其余好、ragged 缺字段、ragged 多字段；
0028| - 检查类型：拆股检查（记录型与无记录假设两路）/ 分配检查 / session 检查；
0029| - 作用域：区间内 / 区间外、窗口内 / 窗口外、sessionDate 命中 / 不命中、跨 symbol。
0030| 
0031| 要求：
0032| 
0033| 1. 至少抽查 10 个组合（须跨越上述维度的不同取值，不要 10 个都只变一个维度）。每个组合写明：输入构造（关键行）、预期结论与降级方向、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误结论）。
0034| 2. 每组合断言四条契约：① 降级只降不升（被删行不得使任何检查升级）；② 作用域精确（区间外/窗口外/他 symbol 的检查不误降级，可靠日期与可靠 symbol 分别起作用域限定作用）；③ 证据措辞 falls / may-fall 与可靠性一致（归属不明不得写成确定落入）；④ 被删行引用齐全（降级证据的 RowRef 指向被删行号，missingEvidence 明示缺失事实）。
0035| 3. 特别验证 fix-3 偏离项①：未终止记录首行引号前字段可靠性——构造「引号前 symbol 可靠、引号后字段不可靠」组合（如 `Y,2026-03-10,"bad` 后接被吞行），验证首行按可靠字段精确作用域、被吞行全不可靠保守传播，两者叠加时未知尾部不被首行的精确归属「吸收」而漏降级（即首行精确归属只增加降级、从不升级、也不缩小被吞行的保守范围）。
0036| 4. 另查：畸形字段的「恢复值」在任何路径上不得被当作可靠值使用（如恢复出的 symbol 字符串参与 droppedByKey 精确匹配、action_type 恢复值被认作已知类型）；验证段被删行三标志按构造可靠是否成立（验证段被删行的字段确已解析无误）；同一被删行同时命中多个检查时是否全部降级。
0037| 
0038| ## 任务 3：新代码面审查
0039| 
0040| 1. **tokenizer 吞并传播**（`src/io/csv.ts` 的 tokenizeCsv 与未终止引号处理）：未终止引号在文件首行 / 中部 / 尾部三种位置；吞并行数（swallowedLines）与 manifest rowCount 对账是否恒等（rowCount = 已解析行 + 已丢弃记录，未终止记录按跨越物理行数计）；被吞行物理行号正确性（被吞行 dropped 记录的 RowRef 行号指向各自物理行，引号内含 CRLF/CR 时物理行计数是否正确）；未终止记录本身只发一条 PARSE_UNTERMINATED_QUOTE issue 且锚定首行是否成立；纯空行与「空白但带错误」记录的计数/处理一致性（M-07 修复面）。
0041| 2. **被删日线→session**（`src/core/session-audit.ts`、`src/core/audit.ts`）：重复日线双有效行（同 symbol+date 两条有效但冲突的日线，验证保留首条、删除次条）与首行无效次行有效（R-24：无效行不占唯一键、首个有效行胜出）两种情形下 session 结论一致性；文件顺序翻转是否仍影响结论；解析通道被删日线（非数值等）与验证通道被删日线（重复键、OHLC 矛盾）是否同等传播至 session；被删日线归属不可靠（symbol/日期不可提取）时 session 降级作用域是否精确；证据 SESSION.DROPPED_DAILY_BAR 是否引用被删行并注明日线身份歧义/缺失；session 降级方向是否只降不升（CONFIRMED→SUSPECTED、CONSISTENT→INDETERMINATE）。
0042| 3. **文件级不可用**（`FileParseResult.unavailableCode`、`AuditInput.unavailableFiles`）：actions 超限（TOO_MANY_ROWS）、prices 编码错误（INVALID_UTF8）、intraday 表头错误（表头 tokenizer 错误/列结构拒绝）三种情形下报告完整性——不崩溃、报告结构校验通过、相关检查证据措辞（拆股假设改述「无可用行动记录（actions 文件不可用：<code>）」不得断言记录不存在）、limitations 是否含文件级事实、验证 findings 是否承载文件级事实；prices 不可用时审计仍产出报告（验证 findings + INDETERMINATE 检查）是否成立；intraday 不可用不合成 session 检查时文件级事实是否有落点；验证段整文件限额（TOO_MANY_SYMBOLS 等致 0 行）按不可用处理是否完备。
0043| 4. **带符号整数**（`src/io/csv.ts` 整数解析）：volume=-0、volume=+5、split_num=-2、超大整数（30 位）四条路径——解析结果（bigint 值、-0 是否归一为 0 且不误判 INVALID_VOLUME）、域违反分类（负 volume → INVALID_VOLUME 确定性矛盾、split_num/den ≤0 → INVALID_SPLIT_RATIO）、非数字文本仍走 INVALID_NUMBER、超大整数的精度与后续计算（bigint 是否全程无溢出/无 Number 转换丢精度）；`5.0`、`+`、`--5`、` 5`（前导空白）等边缘文法的分类是否合理。
0044| 
0045| ## 任务 4：回归抽查
0046| 
0047| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际是否逐项一致，错误 CONFIRMED 计数是否为 0（`tests/unit/audit.test.ts` 等）。
0048| 2. 1000 扰动 Worker 路径：无记录跳变假设在扰动下 0 CONFIRMED / 0 CONSISTENT 的断言是否仍在位且走 Worker 路径、检测数非空转。
0049| 3. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序是否仍有测试覆盖。
0050| 4. repro-r3 迁移集 28 项：`tests/unit/repro-r3-astra.test.ts` + `tests/unit/repro-r3-coordinator.test.ts` 断言是否未弱化（与 evidence/review 中 R3 原始复现对照）、是否仍全绿（请实际运行测试确认，并报告运行命令与结果）；`tests/unit/fix3-regressions.test.ts` 11 项是否断言规格属性。
0051| 
0052| ## 输出格式
0053| 
0054| 1. **逐条裁定表**：15 条（M-01–M-10、R-04、R-05、N-02、N-11、N-14），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0055| 2. **归属可靠性矩阵抽查表**：至少 10 个组合 + 未终止记录首行偏离项专项，每行：组合描述 / 预期 / 实际路径 / 判定（含四条契约断言结果）。
0056| 3. **新代码面核查**：四项各给出结论（正确 / 有问题），有问题者转入新发现编号。
0057| 4. **新发现**：K-01、K-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据/证明力缺口或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0058| 5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0059| 6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0060| 
0061| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX3_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
````

## evidence/review/astra_prompt_round5.md
SHA-256: 5594d8d5ac8f5445acd4c4faf408c5f3d5feba3b856b0f2886b83c0481de10e5
Bytes: 11792
Lines: 62

````text
0001| # P048 ActionAudit — T013 Round 5 定向复审请求
0002| 
0003| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0004| 
0005| ## 背景
0006| 
0007| - 被审 commit：`b2f0484`（分支 p048-r5）。审查轮次收敛：R1 P0×7 → R2 → R3 → R4（10 FIXED / 5 PARTIAL + 新发现 K-01–K-07 全 CONFIRMED，P0×1）→ fix-4 已修复 K-01–K-07（commit `5ecfd8f` K-01 对齐可证性、`5d538fb` K-02/K-03 五档证据 + K-05 逐行措辞 + K-06 枚举可靠性、`b58a876` K-04 limitations + K-07 rowCount 契约 + repro 迁移、`0aca802` FIX4_REPORT）。
0008| - 必读：`05_code_review/REVIEW_REPORT_R4.md`（R4 裁定与 K-01–K-07 明细、§7 修复优先级）、`05_code_review/FIX4_REPORT.md`（fix-4 逐条修复说明、回归迁移映射、断言改写理由、5 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-4 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R4 报告各 K 项期望）。
0009| - 核心语义速记：四态结论 CONSISTENT / SUSPECTED_INCONSISTENCY / CONFIRMED_INCONSISTENCY / INDETERMINATE；被删行（droppedRows）传播原则：输入不完整只许降级（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED），绝不升级；归属不可提取时保守扩大降级范围；证据须引用被删行。逐字段可靠性契约：被删行每个归属字段（symbol、日期、action_type）独立判定可靠性（reliableSymbol/reliableDate/reliableActionType），传播只用可靠字段做作用域判定，不可靠按未知保守处理；作用域精确化：symbol 不可靠但日期可靠 → 只降级区间/窗口/sessionDate 覆盖该日期的检查（跨 symbol）；日期不可靠但 symbol 可靠 → 只降级该 symbol；两者皆不可靠 → 全降级。证据措辞：归属可靠且确定覆盖 → falls；归属不明 → may-fall（attribution unknown）。fix-4 新增两条契约：① 对齐可证性——归属字段对齐可证条件为记录字段数 == 表头字段数，且该字段位于任何未终止引号开启位置之前（引号占末列时其前字段可证对齐）；cells < header 的早引号情形同样不可证；不满足条件时该字段及之后字段归属不可靠（计数不可证时全字段不可靠）；被吞行全不可靠。② 记录存在性五档证据——usable（有可用记录）/ dropped（记录存在但被删）/ unavailable（文件整体不可用）/ absent（可用文件中确无记录）/ unknown（归属不明、存在性不可判定）；仅 absent 档可断言记录不存在；合成分配组在 action_type 不可靠时不得断言现金身份、不得以全零金额聚合冒充已观测金额（金额标未知，amountsUnknown）。
0010| 
0011| ## 任务 1：逐条裁定（12 条）
0012| 
0013| 对 K-01–K-07 与 R4 的 5 条 PARTIALLY_FIXED（M-08、R-04、R-05、N-02、N-11）逐条给出：
0014| 
0015| - 裁定：FIXED / PARTIALLY_FIXED / NOT_FIXED；
0016| - 代码证据：文件:行号（引用当前代码的具体实现行，不要只复述 FIX4_REPORT 的自述）；
0017| - 回归测试位置：文件 + 用例名，并判断该测试是否真的断言了规格属性（而非只断言实现现状）。
0018| 
0019| 裁定口径（沿用 R4）：原始缺陷已修复、但新增独立通道遗漏的保留 FIXED 并另计新发现 L 项；同一对齐可证性 / 记录存在性 / 恢复契约仍有直接反例的判 PARTIALLY_FIXED。
0020| 
0021| 特别注意 FIX4_REPORT §4 断言改写与 §5 的 5 项偏离与实现细化，逐项判断是否仍满足规格（只降不升、证据完整、措辞与可靠性一致）：① Q11/Q13 与 F:80、Q10 同根因改写（改写方向均为更保守、无断言弱化）；② 五档①（可用记录存在）由有记录路径承载、③（文件整体不可用）在分配侧无检查可承载、由拆股假设 unavailable 档 + K-04 limitations 承载，合成分配组档位集合为 ②/⑤ 及混合；③ K-07 已遇计数统一到全部整文件拒绝路径（MULTI_LAYER_HEADER、表头结构拒绝、表头 tokenizer 错误含表头引号吞并行），预 tokenize 拒绝（FILE_TOO_LARGE/INVALID_UTF8/EMPTY_FILE）已遇为 0；④ K-05 单一确定性集合措辞保持原字符串，混合集合才展开行号列表；⑤ e2e 证据噪声未入提交。若偏离引入了新的错误结论方向，计入新发现。
0022| 
0023| ## 任务 2：对齐可证性矩阵抽查（本轮重点）
0024| 
0025| 构造组合验证 fix-4 的对齐可证性新契约。维度：
0026| 
0027| - 字段数：== 表头 / < 表头 / > 表头；
0028| - 未终止引号位置：无 / 末列 / 中间列 / 首列；
0029| - 归属字段位置：引号前 / 引号列 / 引号后（被吞行的归属字段视作引号后）；
0030| - 检查类型：拆股（记录型与无记录假设两路）/ 分配 / session。
0031| 
0032| 要求：
0033| 
0034| 1. 至少抽查 10 个组合（须跨越上述维度的不同取值，不要 10 个都只变一个维度）。每个组合写明：输入构造（关键行）、预期结论与降级方向、代码实际路径（文件:行号追踪）、判定（正确 / 错误，若错误给出实际错误结论）。
0035| 2. 每组合断言：可证对齐时归属被采用（精确作用域、不误降级无关检查）、不可证时保守降级且不误 CONSISTENT（CONSISTENT→INDETERMINATE、CONFIRMED→SUSPECTED 方向保持）、证据措辞与可靠性一致（falls / may-fall 按行可靠性）、被删行 RowRef 引用齐全。
0036| 3. 特别验证：① 引号占末列且字段数 == 表头时前缀字段确实被采用（不误杀——只降本 symbol / 本日期作用域，他 symbol / 窗口外检查保持 CONSISTENT）；② cells < header 早引号情形不采用错位字段（K-01 变体 F 类：引号前额外列不可排除时全不可靠）；③ cells > header 且引号在中间列 / 首列时引号前字段仍不可靠（计数条件为记录级）；④ 引号列自身与引号后字段在任何可证情形下均不可靠；⑤ 被吞行与首行叠加时首行精确归属不吸收被吞行的保守范围。
0037| 4. 另查：tokenizer 输出的 fieldCount 与 unterminatedFieldIndex 在引号开启于字段中间（非字段起始引号）、引号内含转义双引号、多未终止引号候选等边缘文法下的取值是否正确；noteDropped 的对齐判定是否对每条被删记录（含验证段被删行——验证段记录 fieldCount 恒等于表头、无未终止引号，其三标志是否仍按构造可靠）一致适用。
0038| 
0039| ## 任务 3：五档证据抽查
0040| 
0041| 1. **拆股假设五档**（`SplitHypothesis.recordExistence`）：usable / dropped / unavailable / absent / unknown 各构造一例，断言措辞与引用正确——仅 absent 档出现「No corporate action record declares a split at this date」与「…is missing」确定无记录陈述；dropped 档引用被删行 code 与行号、missingEvidence 改述为缺可用比例（不写记录缺失）；unknown 档明示存在性不可判定；unavailable 档注明拒绝 code；usable 档走有记录假设路径。五例的结论方向（SUSPECTED 上限等）逐例核对。
0042| 2. **合成分配组**：action_type 不可靠时（畸形恢复值、枚举无效如 mistyped）金额未知呈现——`DistributionCheck.amountsUnknown` 标记、`DIST.ACTION_RECORD` observed 与 finding hypothesis 不得呈现全零聚合为事实、不得断言现金身份；可靠现金被删时保留现金身份陈述；混合情形（可靠现金被删 + 类型不明被删同现）分别陈述；有可用记录但有被删行时金额标注「usable records only」；理论乘数在金额未知时保持 undefined、结论 INDETERMINATE。
0043| 3. **limitations 整文件不可用表述**：整文件不可用单独成行（文件身份 role:fileName、拒绝 code、零可用记录、受影响检查 indeterminate），与普通解析错误行分开；不可用文件不再同时出现「conclusions use only the rows that parsed successfully」；验证段整文件限额 issue（TOO_MANY_ROWS / TOO_MANY_SYMBOLS）携带 file 身份，limitations 与 finding 锚点不退化为 unnamed input；actions / prices / intraday 三角色各一例核对。
0044| 4. **rowCount 对账**：正常 / 限额拒绝 / 表头错误三情形 parsed + dropped + encountered 对账式成立——正常文件 rowCount = parsed + dropped；限额拒绝在限额+1 处封顶计数、消息注明 counting stopped、limitations 注明封顶口径；表头 tokenizer 错误（含表头引号吞并行）计已遇记录；MULTI_LAYER_HEADER 与预 tokenize 拒绝（超大 / 非法 UTF-8 / 空文件）已遇口径与字典一致；manifest rowCount 与 dropped 记录数可按对账式复核。
0045| 
0046| ## 任务 4：回归抽查
0047| 
0048| 1. AA-01..AA-08 结论精确集合：fixture 预期状态集合与实际逐项一致，错误 CONFIRMED 计数为 0。
0049| 2. repro-r4 迁移集 40 项（`tests/unit/repro-r4-astra.test.ts` 12 项 + `tests/unit/repro-r4-coordinator.test.ts` 28 项）仍全绿——请实际运行测试确认并报告命令与结果；对照 FIX4_REPORT §4 改写表判断改写是否为改强或等价收紧（Q6 弱断言改强、Q10/Q11/Q13 按新契约改写、Q25 按封顶契约改写），有无断言被弱化；`tests/unit/fix4-regressions.test.ts` 16 项是否断言规格属性（末列引号可证性、五档正向措辞、金额未知、混合措辞、mistyped 传播、limitations 三情形、已遇计数）。
0050| 3. 确定性序列化：相同输入两次运行（注入相同 createdAt）字节一致；排序、ID 分配、manifest 顺序、键序覆盖是否仍在。
0051| 4. 性能门禁证明力：50k / 250k 门禁是否仍断言 manifest 行数精确 + 植入异常 finding 存在（R-25 加强面），min-of-3 口径与原始 attempts 披露是否完备，限额未放宽。
0052| 
0053| ## 输出格式
0054| 
0055| 1. **逐条裁定表**：12 条（K-01–K-07、M-08、R-04、R-05、N-02、N-11），每条：裁定 + 代码证据（文件:行号）+ 回归测试位置 + 一句话理由。
0056| 2. **对齐可证性矩阵抽查表**：至少 10 个组合，每行：组合描述 / 预期 / 实际路径 / 判定（含四条契约断言结果）；末列引号正向用例与早引号用例须单独成行。
0057| 3. **五档证据抽查**：拆股五档各一例 + 合成分配组 + limitations + rowCount 三情形，各给出结论（正确 / 有问题），有问题者转入新发现编号。
0058| 4. **新发现**：L-01、L-02…，每条含：严重度（P0–P3）、文件:行号、触发条件（具体输入构造）、期望行为（引用规格章节号）、本地行为测试复现描述（输入、运行方式、错误输出）。严重度口径：P0 = 错误结论方向（误 CONSISTENT 或误 CONFIRMED）或结构破坏；P1 = 结论方向正确但证据/证明力缺口或竞态可致错误结论；P2 = 保守方向偏差或呈现问题；P3 = 文案/体验。
0059| 5. **已查无发现项**：明确列出查过且无问题的路径，避免后续轮次重复。
0060| 6. **总评**：P0/P1/P2/P3 计数（按 ID），是否可进入发布冻结（P0/P1=0 方可），以及若不可、修复优先级。
0061| 
0062| 请以代码事实为准：每条裁定与发现都要落到具体行号；不要把 FIX4_REPORT 的自述当作证据。若某条无法从代码确定，写明缺什么证据。
````

## evidence/review/astra_prompt_round6.md (part 1/2)
SHA-256: 6126bdcc1b9e39c0943a3b4c84ef432fc799700913580674acb589349b1e2341
Bytes: 16422
Lines: 52
Part: 1/2, lines 1-8

````text
0001| # P048 ActionAudit — T013 Round 6 定向复审请求
0002| 
0003| 这是一次授权的防御性代码审查：审查对象是审查者自有、尚未发布的开源项目（ActionAudit，一个离线运行的公司行动数据一致性审计工具），目的是在公开发布前发现正确性缺陷并修复。审查方式为只读本地分析：阅读仓库内的源码、规格与测试，不开发任何攻击工具，不访问任何在线系统，不处理真实用户数据。文中复现均指本地行为测试（local behavioral test）：在本地构造输入数据、运行本项目代码、观察输出结论是否与冻结规格一致。
0004| 
0005| ## 背景
0006| 
0007| - 被审 commit：`0e2e141`（分支 p048-r6）。审查轮次收敛：R1 P0×7 → R2 → R3 → R4（P0×1，K-01 对齐可证性）→ R5（8 FIXED / 4 PARTIAL：K-02、K-03、K-05、K-07；新发现 L-01–L-05 全 CONFIRMED，P0=0、P1×3、P2×1、P3×1，残余已由错误结论收敛为证据证明精度）→ fix-5 已修复 L-01–L-05（commit `25aedb0` fix5-1：L-01 存在性/窗口集合分离、L-02 现金身份三分类、L-03 逐行文件身份、L-05 not-provided 档；`edbb020` fix5-2：L-04 rowCount 封顶披露 + repro-r5 迁移 + FIX5_REPORT）。
0008| - 必读：`05_code_review/REVIEW_REPORT_R5.md`（R5 裁定、L-01–L-05 明细与期望、§7 修复优先级）、`05_code_review/FIX5_REPORT.md`（fix-5 逐条修复说明、回归迁移映射、断言改写理由、6 项偏离与实现细化）、`00_control/BUILD_LOG.md` 末两节（fix-5 裁定原文与合并记录）、冻结规格 PROJECT_BOOK §6.1–§6.5、§7.4、§11、§12 与 IMPLEMENTATION_PLAN §0（规格章节引用口径见 R5 报告各 L 项期望与 `05_code_review/astra_final_round5.md` 中保存的章节原文；工作树无独立规格文件，如需引用规格原文请以 astra_final_round5.md 与历轮报告中的引用为准，并注明未独立核对规格哈希）。
````

