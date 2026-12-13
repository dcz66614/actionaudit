import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { runAudit } from '../../src/core/audit';
import { checkDistributionEvents } from '../../src/core/distribution-audit';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditInput, type AuditReport, type CorporateAction,
  type DroppedRow, type IntradayBar, type PriceRow,
} from '../../src/core/types';
import { handleAuditRequest } from '../../src/worker/audit.worker';
import type { WorkerResponse } from '../../src/worker/protocol';

const CONFIG: AuditConfig = {
  ...DEFAULT_AUDIT_CONFIG,
  priceBasis: 'UNADJUSTED',
  volumeBasis: 'UNADJUSTED',
  adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
  dividendsFieldSemantics: 'INCLUDES_CAPITAL_GAINS',
};
const EVENT_DATE = '2026-03-10';

async function workerReport(prices: PriceRow[], actionLines: string[] = []) {
  const encoder = new TextEncoder();
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({
    type: 'AUDIT', requestId: 'fix9-currency', config: CONFIG,
    files: [
      {
        role: 'prices', fileName: 'prices.csv',
        bytes: encoder.encode([
          'symbol,date,open,high,low,close,adj_close,volume,currency',
          ...prices.map((p) => [p.symbol, p.date, p.open, p.high, p.low, p.close, p.adjClose, p.volume, p.currency].join(',')),
        ].join('\n')).buffer,
      },
      {
        role: 'actions', fileName: 'actions.csv',
        bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actionLines].join('\n')).buffer,
      },
    ],
  }, (response) => responses.push(response));
  const result = responses.find((response) => response.type === 'RESULT');
  if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

function price(date: string, close: number, sourceRow: number, currency: string | undefined): PriceRow {
  const value = new Decimal(close);
  return {
    symbol: 'X', date, currency, open: value, high: value, low: value, close: value, adjClose: value,
    volume: BigInt(100 / close), sourceFile: 'prices:prices.csv', sourceRow,
  };
}

function mergedPrices(interiorCurrency: string | undefined): PriceRow[] {
  return [100, 100, 100, 50, 25, 25, 25].map((close, index) =>
    price(`2026-03-${String(index + 7).padStart(2, '0')}`, close, index + 2, index === 3 ? interiorCurrency : 'EUR'));
}

function splitFinding(report: AuditReport) {
  const findings = report.findings.filter((finding) => finding.category === 'SPLIT' && finding.eventDate === EVENT_DATE);
  expect(findings).toHaveLength(1);
  return findings[0]!;
}

function corePrices(): PriceRow[] {
  return [
    { ...price('2026-03-09', 100, 2, 'EUR'), adjClose: new Decimal(98) },
    price('2026-03-13', 100, 3, 'EUR'),
  ];
}

function action(
  actionType: CorporateAction['actionType'], amount: number, sourceRow: number, currency: string | undefined,
): CorporateAction {
  return {
    symbol: 'X', exDate: EVENT_DATE, actionType, currency, cashAmount: new Decimal(amount),
    sourceFile: 'actions:actions.csv', sourceRow,
  };
}

function coreReport(input: Partial<AuditInput>): AuditReport {
  return runAudit(
    { prices: [], actions: [], intraday: [], manifest: [], ...input },
    CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' },
  );
}

const currencyAssumption = 'the audit assumes a common currency basis for those rows';

const cash=action('cash_dividend',2,2,'EUR')
const second={...cash,sourceRow:3,exDate:'2026-03-11'}
const split={symbol:'X',actionType:'stock_split' as const,exDate:EVENT_DATE,splitNum:2n,splitDen:1n,sourceFile:'actions:actions.csv',sourceRow:4}
const blank=corePrices().map(p=>({...p,currency:undefined}))
const conflict:DroppedRow={role:'prices',file:'prices:prices.csv',row:5,date:EVENT_DATE,code:'CURRENCY_CONFLICT',symbol:'X',reliableDate:true,reliableSymbol:true,reliableActionType:false}
it('joint partial reliance',()=>{
 const r=coreReport({prices:blank,actions:[{...cash,currency:undefined},{...second,currency:undefined,cashAmount:undefined}]})
 expect(r.findings.filter(f=>f.category==='DISTRIBUTION')).toHaveLength(2)
 for(const f of r.findings.filter(f=>f.category==='DISTRIBUTION')){
 expect(JSON.stringify(f)).toContain('multiplier=0.98')
 expect(JSON.stringify(f.missingEvidence)).not.toContain('common currency basis')
 }
 expect(r.limitations.join()).not.toContain(currencyAssumption)
})
it('single incomplete disclosure control',()=>{
 const r=coreReport({prices:blank,actions:[{...cash,currency:undefined},action('unknown_cash_distribution',1,3,undefined)]})
 expect(r.limitations.join()).toContain(currencyAssumption)
 expect(JSON.stringify(r.findings)).not.toContain('declarations are complete')
})
it('negative sibling fallback',()=>{
 const r=coreReport({prices:corePrices(),actions:[cash,second,{...action('capital_gain_distribution',3,4,'EUR'),exDate:second.exDate}]})
 expect(r.findings.find(f=>f.eventDate===EVENT_DATE)!.missingEvidence.join()).toContain('declarations are complete')
})
for(const currency of [undefined,'USD']){
 for(const i of [1,5])it('recorded median '+i+currency,()=>{
 const prices=mergedPrices('EUR').map((p,i)=>i<3?p:price(p.date,50,p.sourceRow,'EUR'));prices[i]!.currency=currency
 const f=splitFinding(coreReport({prices,actions:[split]}))
 expect(f.status).toBe('INDETERMINATE')
 expect(f.missingEvidence.join()).toContain('prices.csv:'+(i+2))
 })
 it('joint and strip '+currency,()=>{
 for(const endpoint of [true,false]){
 const prices=corePrices();if(endpoint)prices[1]!.currency=currency
 const actions=[cash,endpoint?second:{...second,currency},split]
 const checks=checkDistributionEvents(prices,actions,CONFIG)
 expect(checks).toHaveLength(2)
 for(const c of checks){
 expect(c.conclusion).toBe('INDETERMINATE')
 expect(c.mDistribution?.toString()).toBe('1.96')
 expect(c.interpretations.every(i=>!i.theoreticalMultiplier)).toBe(true)
 if(currency===undefined)expect(c.missingEvidence.join()).toContain(endpoint?'prices.csv:3':'actions.csv:3')
 else expect(c.missingEvidence.join()).toContain('EUR, USD')
 }
 }
 })
}
it('bad numeric gap',async()=>{
 const prices=mergedPrices('EUR'); prices[3]!.close='bad' as unknown as Decimal
 const f=(await workerReport(prices)).findings.find(f=>f.category==='SPLIT')!
 expect(f.eventDate).toBe('2026-03-11')
 expect(JSON.stringify(f)).toContain('prices.csv:5')
})
it('session and interval drops',()=>{
 const daily=price(EVENT_DATE,50,5,'USD')
 const bar={symbol:'X',sessionDate:EVENT_DATE,timestamp:EVENT_DATE+'T15:30:00Z',session:'regular' as const,open:daily.open,high:daily.high,low:daily.low,close:daily.close,volume:daily.volume,sourceFile:'intraday:i.csv',sourceRow:2}
 const r=coreReport({prices:corePrices(),actions:[cash,split],intraday:[bar],droppedPrices:[conflict]})
 for(const cat of ['SESSION','DISTRIBUTION','SPLIT']){
 const f=r.findings.find(f=>f.category===cat)!
 expect(['INDETERMINATE','SUSPECTED_ANOMALY']).toContain(f.status)
 expect(JSON.stringify(f)).toContain('prices.csv:5')
 }
})
it('recorded gap',async()=>{
 const f=splitFinding(await workerReport(mergedPrices('USD'),['X,2026-03-10,stock_split,,4,1,EUR']))
 expect(f.status).toBe('INDETERMINATE')
 expect(JSON.stringify(f)).toContain('prices.csv:5')
 expect(JSON.stringify(f)).toContain('first trading day on or after the ex-date in the price data is 2026-03-11')
})
it('unknown sibling fallback',async()=>{
 const r=await workerReport(corePrices(),['X,2026-03-10,cash_dividend,2,,,EUR','X,2026-03-11,unknown_cash_distribution,1,,,EUR'])
 const f=r.findings.find(f=>f.category==='DISTRIBUTION'&&f.eventDate===EVENT_DATE)!
 expect(f.status).toBe('INDETERMINATE')
 expect(f.hypothesis).toContain('unknown cash distribution')
 expect(f.missingEvidence.join()).toContain('declarations are complete')
})
it('zero only',()=>{
 const r=coreReport({prices:blank,actions:[action('cash_dividend',0,2,'EUR')]})
 expect(r.limitations.join()).toContain(currencyAssumption)
})
it('mixed session basis',()=>{
 const daily=price(EVENT_DATE,50,5,'EUR')
 const bar={symbol:'X',sessionDate:EVENT_DATE,timestamp:EVENT_DATE+'T15:30:00Z',session:'regular' as const,open:daily.open,high:daily.high,low:daily.low,close:daily.close,volume:daily.volume,sourceFile:'intraday:i.csv',sourceRow:2}
 for(const currency of ['EUR',undefined]){
 const r=coreReport({prices:[{...daily,currency}],intraday:[bar]})
 expect(r.findings.find(f=>f.category==='SESSION')!.status).toBe('CONSISTENT')
 }
})
it('session missing middle bar and currency-conflict daily drop',()=>{
 const daily=price(EVENT_DATE,50,5,'EUR')
 const bar={symbol:'X',sessionDate:EVENT_DATE,timestamp:EVENT_DATE+'T15:30:00Z',session:'regular' as const,open:daily.open,high:daily.high,low:daily.low,close:daily.close,volume:1n,sourceFile:'intraday:i.csv',sourceRow:2}
 const intraday=[bar,{...bar,timestamp:EVENT_DATE+'T15:32:00Z',sourceRow:4}]
 const droppedIntraday:DroppedRow[]=[{...conflict,role:'intraday',sessionDate:EVENT_DATE,file:bar.sourceFile,row:3,code:'INVALID_NUMBER'}]
 for(const input of [{prices:[daily],droppedIntraday},{prices:[],droppedPrices:[conflict]}]){
 const f=coreReport({...input,intraday}).findings.find(f=>f.category==='SESSION')!
 expect(f.status).toBe('INDETERMINATE')
 expect(JSON.stringify(f)).toContain(input.prices.length?'i.csv:3':'prices.csv:5')
 }
})
it('conflicting price versus action cannot be located from the finding',()=>{
 const a=coreReport({prices:corePrices(),actions:[{...cash,currency:'USD'}]})
 const b=coreReport({prices:corePrices().map((p,i)=>i?{...p,currency:'USD'}:p),actions:[cash]})
 expect(a.findings).toEqual(b.findings)
})
