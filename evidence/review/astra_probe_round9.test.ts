import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
import { distributionFindingDrafts } from '../../src/core/evidence';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditFinding, type CorporateAction,
  type DroppedRow, type PriceRow,
} from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';

const CONFIG: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
};

const EVENT_DATE = '2026-03-10';
const SPLIT_ACTION = 'X,2026-03-10,stock_split,,2,1,';

function distributionPrices(previousCurrency = 'EUR', exCurrency = previousCurrency): string[] {
  return [
    `X,2026-03-09,100,100,100,100,98,1,${previousCurrency}`,
    `X,2026-03-13,100,100,100,100,100,1,${exCurrency}`,
  ];
}

function splitPrices(currencies: string[]): string[] {
  return ['2026-03-05', '2026-03-06', '2026-03-09', EVENT_DATE, '2026-03-11', '2026-03-12']
    .map((date, index) => {
      const close = index < 3 ? 100 : 50;
      return `X,${date},${close},${close},${close},${close},${close},${index < 3 ? 1 : 2},${currencies[index] ?? ''}`;
    });
}

async function findingFor(
  actions: string[], prices = distributionPrices(),
  category: AuditFinding['category'] = 'DISTRIBUTION',
  dividendsFieldSemantics = CONFIG.dividendsFieldSemantics,
): Promise<AuditFinding> {
  const encoder = new TextEncoder();
  const request: WorkerRequest = {
    type: 'AUDIT',
    requestId: 'fix8-currency',
    config: { ...CONFIG, dividendsFieldSemantics },
    files: [
      {
        role: 'prices', fileName: 'prices.csv',
        bytes: encoder.encode([
          'symbol,date,open,high,low,close,adj_close,volume,currency', ...prices,
        ].join('\n')).buffer,
      },
      {
        role: 'actions', fileName: 'actions.csv',
        bytes: encoder.encode([
          'symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions,
        ].join('\n')).buffer,
      },
    ],
  };
  const responses: WorkerResponse[] = [];
  await handleAuditRequest(request, (response) => responses.push(response));
  const result = responses.find((response) => response.type === 'RESULT');
  if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  const findings = result.report.findings.filter((finding) =>
    finding.category === category && finding.symbol === 'X' && finding.eventDate === EVENT_DATE);
  expect(findings).toHaveLength(1);
  return findings[0]!;
}

function evidence(finding: AuditFinding, formulaId: string) {
  return [...finding.supportingEvidence, ...finding.counterEvidence].find((item) => item.formulaId === formulaId);
}
  const corePrices: PriceRow[] = ['2026-03-09', '2026-03-13'].map((date, index) => ({
    symbol: 'X', date, currency: 'EUR',
    open: new Decimal(100), high: new Decimal(100), low: new Decimal(100), close: new Decimal(100),
    adjClose: new Decimal(index === 0 ? 98 : 100), volume: 1n,
    sourceFile: 'prices:prices.csv', sourceRow: index + 2,
  }));

  function action(
    actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, currency = 'EUR',
  ): CorporateAction {
    return {
      symbol: 'X', exDate: EVENT_DATE, actionType, currency,
      cashAmount: amount === undefined ? undefined : new Decimal(amount),
      sourceFile: 'actions:actions.csv', sourceRow,
    };
  }

  function droppedAction(actionType?: DroppedRow['actionType']): DroppedRow {
    return {
      role: 'actions', file: 'actions:actions.csv', row: 8,
      code: actionType === undefined ? 'UNKNOWN_ACTION_TYPE' : 'INVALID_NUMBER',
      symbol: 'X', exDate: EVENT_DATE, actionType,
      reliableSymbol: true, reliableDate: true, reliableActionType: actionType !== undefined,
    };
  }

import {writeFileSync} from 'node:fs'
import {checkSplitEvent,detectSplitHypotheses} from '../../src/core/split-audit'
import {runAudit} from '../../src/core/audit'
it('R9 observations',async()=>{
const out:any={},C='cash_dividend',G='capital_gain_distribution',U='unknown_cash_distribution',R='return_of_capital'
const S={...action('stock_split',undefined,7),splitNum:2n,splitDen:1n}
const cases=['c2 g1','c4 g1','c2 g3','c2 c3','c2','c2 g1u','c2u g3','c2s c3 g1','r2s r3','g2s g3','u2s u3','c2s c3 c1u','c2 g3 c4u+','c4 g1 c3s+','c4 g1 c3u+','c? g3','c4 c?','c4 c2s c?','c2 r?','c2 r3 r?','c2 c?+','c2 u?','c2 g?','c2 g0u','c2 r0u','c2 u0u','c2 c?','c2 g1 c?+ g1+']
function run(name, spec,price='EUR',drops=[],splits=[],ord=false){
const a=spec.split(' ').map((x,i)=>({...action(({c:C,g:G,r:R,u:U})[x[0]],x[1]=='?'?undefined:+x[1],i+2),currency:x.includes('u')?undefined:x.includes('s')?'USD':'EUR',exDate:x.includes('+')?'2026-03-11':EVENT_DATE}))
const p=corePrices.map(x=>({...x,currency:price||undefined}))
const cfg=ord?{...CONFIG,dividendsFieldSemantics:'ORDINARY_ONLY'}:CONFIG
const rows=[...a,...splits]
const checks=checkDistributionEvents(p,rows,cfg,drops)
const report=()=>JSON.stringify(runAudit({prices:p,actions:rows,intraday:[],manifest:[]},cfg,[],{createdAt:'2026-01-01T00:00:00Z'}))
expect(report()).toBe(report())
out[name]={spec,price,drops,ord,checks,findings:distributionFindingDrafts(checks)}
}
for(const x of cases)run(x,x)
for(const x of ['c2u g1u','c4u g1u','c2u g3u','c2u c?u','c2 g1'])run('blank '+x,x,'')
for(const x of ['c4 g1','c2 g3','c4 g1 c3s+'])run('USD '+x,x,'USD')
for(const x of ['c?','c2 g?','c2s c3','c2 g2s'])run('ord '+x,x,'EUR',[],[],true)
const d=droppedAction(), off={...d,exDate:'2026-03-09'},other={...d,reliableSymbol:false,symbol:undefined,exDate:'2026-03-11'}
for(const [key,v] of Object.entries({type:d,cash:droppedAction(C),roc:droppedAction(R),unknown:droppedAction(U),off,date:{...off,reliableDate:false},symbol:{...other,exDate:EVENT_DATE},other,otherCash:{...other,reliableActionType:true,actionType:C}}))run(key,'c2','EUR',[v],[S])
run('none','c2','EUR',[d]);run('multi','c2','EUR',[d],[S,{...S,sourceRow:9,splitNum:3n}]);run('both','c2 c?','EUR',[droppedAction(C)])
run('blankdrop','c2u','',[droppedAction(C)])
for(const [k,b] of Object.entries({equal:'EUR',partial:'',conflict:'USD',blank:''})){
const pp=splitPrices(Array(6).fill(k==='blank'?'':'EUR').map((v,i)=>i===1?b:v))
const p=pp.map((l,i)=>{const t=l.split(',');return {...corePrices[0],sourceRow:i+2,date:t[1],currency:t[8]||undefined,close:new Decimal(t[2]),volume:BigInt(t[7])}})
out[k]={rec:checkSplitEvent(p,S,CONFIG),hyp:detectSplitHypotheses(p,[],CONFIG),worker:await findingFor([SPLIT_ACTION],pp,'SPLIT'),free:await findingFor([],pp,'SPLIT')}
}
const merged=[100,100,100,50,25,25,25].map((v,i)=>'X,2026-03-'+String(i+7).padStart(2,'0')+','+[v,v,v,v,v,100/v,i===3?'':'EUR'].join(','))
out.merged=await findingFor([],merged,'SPLIT')
writeFileSync('r9.json',JSON.stringify(out,(_,v)=>typeof v==='bigint'?String(v):v,2))
})
