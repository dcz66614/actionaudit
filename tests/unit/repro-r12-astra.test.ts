import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { runAudit } from '../../src/core/audit';
import { serializeReport } from '../../src/io/export';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction, type PriceRow,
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
const ASSUMPTION = 'assumes a common currency basis';

async function workerReport(prices: string[], actions: string[], config: AuditConfig = CONFIG) {
  const encoder = new TextEncoder();
  const files: WorkerRequest['files'] = [
    {
      role: 'prices', fileName: 'prices.csv',
      bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
    },
    {
      role: 'actions', fileName: 'actions.csv',
      bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
    },
  ];
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({ type: 'AUDIT', requestId: 'r11', config, files }, (r) => responses.push(r));
  const result = responses.find((r) => r.type === 'RESULT');
  if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
  const value = new Decimal(close);
  return {
    symbol: 'X', date, currency, open: value, high: value, low: value, close: value,
    adjClose: value, volume: 100n, sourceFile: 'prices:prices.csv', sourceRow,
  };
}

function action(
  actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number,
  currency: string | undefined, exDate = EVENT_DATE,
): CorporateAction {
  return {
    symbol: 'X', exDate, actionType, currency,
    cashAmount: amount === undefined ? undefined : new Decimal(amount),
    sourceFile: 'actions:actions.csv', sourceRow,
  };
}

function coreReport(prices: PriceRow[], actions: CorporateAction[], config: AuditConfig = CONFIG): AuditReport {
  return runAudit(
    { prices, actions, intraday: [], manifest: [] }, config, [], { createdAt: '2026-01-01T00:00:00Z' },
  );
}

const p=(d:number,c:number)=>`X,2026-03-${String(d).padStart(2,'0')},${c},${c},${c},${c},${c},100,EUR`
const bad=(d:number)=>p(d,50).replace(',50,',',bad,')
const possible=p(8,50).replace('2026-03-08','invalid')
const record=['X,2026-03-10,stock_split,,4,1,EUR']
const pre=[p(6,100),p(7,100),p(8,100)]
const post=[p(11,25),p(12,25),p(13,25),p(14,25)]
async function get(rows:string[],acts:string[]=[]){
 const f=(await workerReport(rows,acts)).findings.find(x=>x.category==='SPLIT')!
 console.log(f.status,f.hypothesis)
 expect(f.status).not.toBe('CONFIRMED')
 return f
}
it('pre-ex gap',async()=>{
 const f=await get([...pre,bad(9),p(10,25),...post],record)
 expect(f.supportingEvidence.find(x=>x.formulaId==='SPLIT.ACTION_RECORD')!.explanation).toContain('is 2026-03-10')
 expect(f.hypothesis).toContain('surviving-row ratio 4')
})
it('zero and gap',async()=>{
 const prices=[0,0,100,25,25,25].map((c,i)=>price('2026-03-'+String(i+7+Number(i>=3)).padStart(2,'0'),c,i+2,'EUR'))
 const f=runAudit({prices,actions:[{...action('stock_split',undefined,2,'EUR'),splitNum:4n,splitDen:1n}],manifest:[],intraday:[],droppedPrices:[{role:'prices',file:'prices:prices.csv',row:8,code:'INVALID_NUMBER',symbol:'X',date:EVENT_DATE,reliableSymbol:true,reliableDate:true,reliableActionType:false}]},CONFIG,[],{createdAt:'T'}).findings.find(x=>x.category==='SPLIT')!
 expect(f.status).toBe('INDETERMINATE')
 expect(f.hypothesis).toMatch(/ratio is 0 \(surviving-row ratio 4\).*cannot be judged/)
})
for(const multi of [false,true])for(const shape of [0,1,2,3])it('gap '+multi+' '+shape,async()=>{
 const rows=[...pre,p(9,100),...(shape&1?[bad(10)]:[]),...(shape&2?[possible]:[]),...(multi?[p(11,50)]:[]),...post.slice(+multi)]
 const r=await workerReport(rows,[])
 const f=r.findings.find(x=>x.category==='SPLIT')!
 const legs=f.supportingEvidence.filter(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))
 expect(legs.map(x=>x.observed)).toEqual(multi?['2','2']:shape?['4']:[])
 if(shape){
 const l=legs[0]!
 expect(l.explanation.includes('spanning')).toBe(Boolean(shape&1))
 expect(l.explanation.includes('may fall')).toBe(Boolean(shape&2))
 expect(l.rowRefs.map(x=>x.row)).toEqual(expect.arrayContaining(shape===3?[6,7]:[6]))
 expect(f.status).not.toBe('CONFIRMED')
 }
 expect(serializeReport({...r,createdAt:'T'})).toEqual(serializeReport({...await workerReport(rows,[]),createdAt:'T'}))
})
it('single date distinguishes median from anchor',async()=>{
 const f=await get([...pre,p(9,106),bad(10),...post])
 expect(f.supportingEvidence.find(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))!.observed).toBe('4.24')
 expect(f.hypothesis).not.toContain('ratio of 4 on')
})
it('joint zero',()=>{
 const r=coreReport([price('2026-03-09',0,2,'USD'),price('2026-03-12',98,3,'EUR')],[action('cash_dividend',2,2,'EUR'),action('return_of_capital',0,3,'GBP'),action('cash_dividend',1,4,'USD','2026-03-11'),action('return_of_capital',0,5,undefined)])
 const fs=r.findings.filter(x=>x.category==='DISTRIBUTION')
 expect(fs).toHaveLength(2)
 for(const f of fs){
 expect(f.missingEvidence.join(' ')).toContain('prices:prices.csv:2 (USD)')
 expect(JSON.stringify(f)).not.toContain('actions:actions.csv:3 (GBP)')
 }
})
it('unscored leg',async()=>{
 const f=await get([...pre,p(9,100),p(10,110),...post])
 expect(f.hypothesis).not.toContain('split-like ratio of 0.909')
})
it('three dates and leg observations',async()=>{
 const f=await get([...pre,p(9,100),p(10,50),p(11,25),p(12,10),p(13,10),p(14,10),p(15,10)])
 const legs=f.supportingEvidence.filter(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))
 expect(legs.map(x=>x.observed)).toEqual(['2','2','2.5'])
 legs.forEach((l,i)=>{
 expect(l.explanation).toContain('into 2026-03-'+(10+i))
 expect(f.hypothesis).toContain('ratio of '+l.observed+' on 2026-03-'+(10+i))
 })
 expect(f.hypothesis).toContain('combined window ratio of 10 (')
})
it('conflict first gap gates both legs',async()=>{
 const f=await get([...pre,p(9,100),p(10,60).replace('EUR','USD'),p(11,50),...post.slice(1)])
 expect(f.eventDate).toBe(EVENT_DATE)
 expect(f.status).toBe('INDETERMINATE')
 expect(f.hypothesis).toContain('cannot be judged')
 expect(f.supportingEvidence.some(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))).toBe(false)
})
