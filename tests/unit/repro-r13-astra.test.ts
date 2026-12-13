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
import { detectSplitHypotheses, checkSplitEvent } from '../../src/core/split-audit'
const day=(i:number)=>'2026-03-'+String(i).padStart(2,'0')
const rows=(cs:number[])=>cs.map((c,i)=>price(day(i+5),c,i+2,'EUR'))
const split=(d=10)=>({...action('stock_split',undefined,d,'EUR',day(d)),splitNum:4n,splitDen:1n})
const finding=(r:AuditReport)=>r.findings.find(f=>f.category==='SPLIT')!
for(const x of [1.2,1.42,1.5,2.5,7.07,.65,.909,2,1.84,2.16]){
 for(const merged of [true,false])it((merged?'merged ':'single ')+x,()=>{
 const a=Math.round(x*1000)
 const k=x<1?.94:x===2.5?1.045:x===2||x===1.84||x===2.16?1:1.078
 const cs=merged?[a,a,a,a,a,1000,a/4,a/4,a/4,a/4,a/4]:
 [a*k*k,a*k*k,a*k*k,a*k,a,1000,1000/k,1000/k/k,1000/k/k,1000/k/k]
 const f=finding(coreReport(rows(cs),[]))
 if(!merged && [1.2,.909].includes(x)){expect(f).toBeUndefined();return}
 console.log(f?.status,f?.hypothesis)
 expect(f.status).toMatch(/SUSPECTED|INDETERMINATE/)
 expect(f.hypothesis).toContain('window '+day(5)+' to '+day(cs.length+4))
 expect(f.hypothesis).toContain('ratio of '+x+' on '+day(10))
 expect(f.hypothesis.includes('split-like ratio of '+x+' on')).toBe([2,1.84,2.16].includes(x))
 })
}
for(const d of [8,9,10,11,0])it('drop '+d,async()=>{
 const f=finding(await workerReport([...pre,d?bad(d):possible,...post],record))
 expect(f.hypothesis).toContain(([8,11].includes(d)?'single-day':'surviving-row')+' ratio 4')
 expect(f.supportingEvidence.find(e=>e.formulaId==='SPLIT.ACTION_RECORD')!.explanation.includes('cannot be proven')).toBe(!d||d===10)
})
it('same date cannot bind record',()=>{
 const rs=rows([100,25]);rs[1]!.date=rs[0]!.date
 expect(detectSplitHypotheses(rs,[split(5)],CONFIG).some(h=>h.declaredExDate)).toBe(false)
})
it('neighbors',()=>{
 const h=detectSplitHypotheses(rows([100,100,100,100,100,25,25,25,25,25]),[split(7),split(),split(13)],CONFIG).find(h=>h.eventDate===EVENT_DATE)!
 expect([h.windowStartDate,h.windowEndDate]).toEqual([day(7),day(12)])
})
for(const side of ['pre','post'])it('volume '+side,()=>{
 const rs=rows([100,100,100,100,100,25,25,25])
 rs.forEach((r,i)=>{if((i<5)===(side==='pre'))r.volume=0n})
 const c=checkSplitEvent(rs,split(),CONFIG)
 console.log(c.volume,c.missingEvidence,finding(coreReport(rs,[])).hypothesis)
 expect(c.volume.observedRatio?.toString()).toBe(side==='pre'?undefined:'0')
})
it('stable mixed gap',async()=>{
 const run=async()=>serializeReport({...await workerReport([...pre,bad(10),possible,bad(9),p(11,50),...post.slice(1)],[]),createdAt:'T'})
 expect(await run()).toEqual(await run())
})
for(const anchored of [true,false])it('range '+anchored,()=>{
 const f=finding(coreReport(rows([100,100,100,100,100,...Array(5).fill(anchored?25:100)]),[split()]))
 expect(f.hypothesis).toContain('window-median close ratio is '+(anchored?4:1))
 expect([...f.supportingEvidence,...f.counterEvidence].some(e=>e.formulaId.includes('PRICE')&&e.rowRefs.length===10)).toBe(true)
 expect(f.hypothesis).toContain('window 2026-03-05 to 2026-03-14')
})
it('neutral merge explanation',()=>{
 const f=finding(coreReport(rows([120,120,120,120,120,100,30,30,30,30]),[]))
 expect(f.hypothesis).toContain('close ratio of 1.2')
 const e=f.supportingEvidence.find(e=>e.formulaId.endsWith('SINGLE_DAY_RATIO')&&e.observed==='1.2')!
 expect(e.explanation).not.toContain('adjacent split-like jumps')
})
