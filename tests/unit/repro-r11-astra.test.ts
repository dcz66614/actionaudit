import { describe, expect, it } from 'vitest';
import Decimal from 'decimal.js';
import { runAudit } from '../../src/core/audit';
import { checkSplitEvent } from '../../src/core/split-audit';
import {
  DEFAULT_AUDIT_CONFIG, type AuditConfig, type AuditReport, type CorporateAction,
  type DroppedRow, type PriceRow,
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
const SIBLING_DATE = '2026-03-11';
const PRICE_FILE = 'prices:prices.csv';
const ACTION_FILE = 'actions:actions.csv';
const OWN_UNKNOWN = 'The type of the unknown cash distribution is undeclared.';
const COMPLETE = 'The distribution inputs and semantics declarations are complete.';

async function workerReport(prices: string[], actions: string[]) {
  const encoder = new TextEncoder();
  const responses: WorkerResponse[] = [];
  await handleAuditRequest({
    type: 'AUDIT', requestId: 'fix10-evidence', config: CONFIG,
    files: [
      {
        role: 'prices', fileName: 'prices.csv',
        bytes: encoder.encode(['symbol,date,open,high,low,close,adj_close,volume,currency', ...prices].join('\n')).buffer,
      },
      {
        role: 'actions', fileName: 'actions.csv',
        bytes: encoder.encode(['symbol,ex_date,action_type,cash_amount,split_num,split_den,currency', ...actions].join('\n')).buffer,
      },
    ],
  }, (response) => responses.push(response));
  const result = responses.find((response) => response.type === 'RESULT');
  if (!result) throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
  return result.report;
}

function price(date: string, close: number, sourceRow: number, adjClose = close): PriceRow {
  const value = new Decimal(close);
  return {
    symbol: 'X', date, currency: 'EUR', open: value, high: value, low: value, close: value,
    adjClose: new Decimal(adjClose), volume: BigInt(10_000 / close), sourceFile: PRICE_FILE, sourceRow,
  };
}

function action(
  actionType: CorporateAction['actionType'], amount: number | undefined, sourceRow: number, exDate = EVENT_DATE,
): CorporateAction {
  return {
    symbol: 'X', exDate, actionType, currency: 'EUR',
    cashAmount: amount === undefined ? undefined : new Decimal(amount), sourceFile: ACTION_FILE, sourceRow,
  };
}

function coreReport(prices: PriceRow[], actions: CorporateAction[]): AuditReport {
  return runAudit({ prices, actions, intraday: [], manifest: [] }, CONFIG, [], { createdAt: '2026-01-01T00:00:00Z' });
}

function finding(report: AuditReport, category: 'SPLIT' | 'DISTRIBUTION', date = EVENT_DATE) {
  const matches = report.findings.filter((entry) => entry.category === category && entry.eventDate === date);
  expect(matches).toHaveLength(1);
  return matches[0]!;
}

function splitPrices(exDateRow: string) {
  return [
    'X,2026-03-07,100,100,100,100,100,100,EUR',
    'X,2026-03-08,100,100,100,100,100,100,EUR',
    'X,2026-03-09,100,100,100,100,100,100,EUR',
    exDateRow,
    'X,2026-03-11,25,25,25,25,25,400,EUR',
    'X,2026-03-12,25,25,25,25,25,400,EUR',
    'X,2026-03-13,25,25,25,25,25,400,EUR',
  ];
}

const splitActionLine = 'X,2026-03-10,stock_split,,4,1,EUR';
const splitRecord: CorporateAction = { ...action('stock_split', undefined, 2), splitNum: 4n, splitDen: 1n };
const droppedPrice: DroppedRow = {
  role: 'prices', file: PRICE_FILE, row: 5, code: 'INVALID_NUMBER', symbol: 'X', date: EVENT_DATE,
  reliableSymbol: true, reliableDate: true, reliableActionType: false,
};

function actionRecord({ supportingEvidence }: Pick<ReturnType<typeof checkSplitEvent>, 'supportingEvidence'>) {
  const evidence = supportingEvidence.find(({ formulaId }) => formulaId === 'SPLIT.ACTION_RECORD');
  expect(evidence).toBeDefined();
  return evidence!;
}

const distributionPrices = [price('2026-03-09', 100, 2, 98), price('2026-03-13', 100, 3)];
import { serializeReport } from '../../src/io/export'
const day=(n:number)=>'2026-03-'+String(n).padStart(2,'0')
const series=(values:number[])=>values.map((v,i)=>({...price(day(i+7),100,i+2),close:new Decimal(v),currency:undefined}))
const rows=[7,8,9,11,12,13,14].map((n,i)=>price(day(n),n<10?100:n===11?50:25,n-5))
function audit(actions:CorporateAction[],drops:DroppedRow[]){
 return runAudit({prices:rows,actions,droppedPrices:drops,intraday:[],manifest:[]},CONFIG,[],{createdAt:'2026-01-01T00:00:00Z'})
}
const mixed=[droppedPrice,{...droppedPrice,row:20,reliableSymbol:false,symbol:undefined},{...droppedPrice,row:21,reliableDate:false,date:undefined}]
it('zero pre evidence agrees',()=>{
 const f=finding(coreReport(series([0,0,100,50,50,50]),[{...splitRecord,splitNum:2n}]),'SPLIT')
 expect(f.status).toBe('INDETERMINATE')
 expect(f.hypothesis).toContain('window-median close ratio is 0')
 expect(f.missingEvidence.join(' ')).not.toContain('prevents computing the price ratio')
})
it('recorded gap avoids single-day claim',()=>{
 const f=finding(audit([splitRecord],mixed),'SPLIT')
 expect(f.hypothesis).toContain('may fall')
 expect(f.hypothesis).not.toContain('single-day ratio')
})
it('mixed merged gap explains possible too',()=>{
 const f=finding(audit([],mixed),'SPLIT',day(11))
 const e=f.supportingEvidence.find(x=>x.formulaId.endsWith('SINGLE_DAY_RATIO'))!
 expect(e.rowRefs.map(r=>r.row)).toEqual(expect.arrayContaining([20,21]))
 expect(e.explanation).toContain('may fall')
})
it('mixed gap deterministic',()=>{
 for(const a of [[],[splitRecord]])expect(serializeReport(audit(a,mixed))).toBe(serializeReport(audit(a,mixed)))
})
it('before and action excluded',()=>{
 const e=actionRecord(checkSplitEvent(rows,splitRecord,CONFIG,[{...droppedPrice,date:day(8)}],[{...droppedPrice,role:'actions',file:ACTION_FILE,exDate:EVENT_DATE}]))
 expect(e.rowRefs).toHaveLength(1)
})
const endpoints=[price(day(9),100,2,98),price(day(13),100,3)]
const cash=(n:number,r:number,d=10)=>action('cash_dividend',n,r,day(d))
it('middle unknown',()=>{
 const report=coreReport(endpoints,[cash(1,2),action('unknown_cash_distribution',1,3,day(11)),cash(1,4,12)])
 for(const n of [10,11,12]){
 const f=finding(report,'DISTRIBUTION',day(n))
 expect(f.missingEvidence).not.toContain(COMPLETE)
 expect(f.status).toBe('INDETERMINATE')
 if(n!==11)expect(f.missingEvidence.join(' ')).toContain(day(11)+' (actions:actions.csv:3)')
 }
})
it('ordinary excludes zero',()=>{
 const f=finding(coreReport(endpoints,[cash(2,2),{...cash(1,3),currency:'USD'},{...cash(0,4),currency:'GBP'}]),'DISTRIBUTION')
 expect(f.missingEvidence.join(' ')).not.toContain('GBP')
 expect(f.hypothesis).not.toContain('GBP')
})
it('undeclared zeros listed',()=>{
 const f=finding(coreReport(endpoints,[cash(2,2),...[3,0,1].map((v,i)=>({...cash(v,i+3),currency:undefined}))]),'DISTRIBUTION')
 expect(JSON.stringify(f)).toContain('EUR 2 + undeclared 3 + undeclared 0 + undeclared 1')
})
it('zero previous close suppresses joint',()=>{
 const f=finding(coreReport([{...endpoints[0]!,close:new Decimal(0)},endpoints[1]!],[cash(2,2),cash(1,3,11)]),'DISTRIBUTION')
 expect(JSON.stringify(f)).not.toContain('INTERVAL_JOINT')
})
it('D without multiplier and endpoint scope',()=>{
 const f=finding(coreReport([{...price(day(8),100,5),currency:'GBP'},...endpoints],[cash(2,2),{...cash(1,3,11),currency:'USD'}]),'DISTRIBUTION')
 const e=f.supportingEvidence.find(e=>e.formulaId==='DIST.INTERVAL_JOINT')!
 expect(e.observed).toContain('D=2, multiplier=unknown')
 expect(e.explanation).not.toContain('GBP')
})
it('pre-only expected median discloses basis',()=>{
 const report=coreReport(series([80,100,120]),[splitRecord])
 const f=finding(report,'SPLIT')
 expect(f.status).toBe('INDETERMINATE')
 expect(f.hypothesis).toContain('expected post-split median close 25')
 expect([...report.limitations,...f.missingEvidence].join(' ')).toContain('common currency basis')
})
it('combined move is not dated to first leg',()=>{
 const f=finding(audit([],[]),'SPLIT',day(11))
 expect(f.supportingEvidence.filter(e=>e.formulaId.endsWith('SINGLE_DAY_RATIO')).map(e=>e.observed)).toEqual(['2','2'])
 expect(f.hypothesis).not.toContain('ratio of 4 on 2026-03-11')
})
