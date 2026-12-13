## evidence/review/astra_output_round6.txt (part 2/5)
SHA-256: 92ee87b5161d39af104438f38af14aae89161abdfe1714b57ca60e26492fa719
Bytes: 413448
Lines: 6320
Part: 2/5, lines 326-2144

````text
0326| FIX4_REPORT §4 断言改写复核（协调员 git 历史 diff 核实，与 Astra 一致）：Q6 改强（弱断言→精确状态 + RowRef）、Q10/Q11/Q13 按对齐新契约改写（方向更保守、补精确状态与引用）、Q25 按封顶契约改写（精确行数 + counting stopped），无断言弱化。§5 五项偏离：① Q11/Q13 同根因改写——接受；② 五档分散承载——有条件接受（档位判定残余见 L-01/L-02/L-05）；③ K-07 已遇计数统一——部分接受（叠加超限见 L-04）；④ K-05 单一集合原措辞——接受设计（混合集合见 L-03）；⑤ e2e 噪声未入提交——接受。
0327| ## 4. 对齐可证性矩阵抽查汇总
0328| **正确（抽查通过）**：末列引号且 cells==header 时前缀被采用且只降本 symbol（探针 Q1/Q12/Q17、矩阵 01/16，含 CONFIRMED→SUSPECTED 精确降级、他 symbol 保持 CONFIRMED）；cells>header 引号在最终呈现列仍全不可靠（Q2、矩阵 04）；cells<header 早引号不采用错位字段（矩阵 03/13/19）；首列未终止全不可靠（矩阵 05）；畸形尾引号只污染本字段、其余字段精确作用域（Q3/Q4/Q4b、矩阵 07/08）；表头列序置换时引号列按映射列号判定（Q11）；首行精确归属与被吞行保守传播叠加不吸收（矩阵 06/15）；窗口外可靠日期不误降级（Q4、矩阵 18）；tokenizer 文法（字段中间字面引号、转义双引号、多字段错误下标、引号内逗号不增字段数）取值正确（Astra §2.3）；验证段被删行三标志按构造可靠成立（Astra §2.4）。
0329| ## 5. 新发现明细
0330| ### 5.1 L-01 窗口内被删拆股记录被误述为跳变当日的记录（Astra）
0331| - **期望**（§6.2、§6.5、§7.4、计划 §0、K-02 五档契约）：存在性集合与窗口影响集合分开计算——dropped 档要求可靠拆股类型 + 可靠 symbol + exDate 恰为事件日；窗口内异日记录只进入窗口不完整证据；仅剩归属不明行时为 unknown；异日记录可明确排除且无其他候选时为 absent。
0332| ### 5.2 L-02 现金类型可靠但归属不可靠的记录被用于证明特定日期现金身份（Astra）
0333| - **期望**（§6.3、§6.5、§7.4、计划 §0、K-03 五档契约）：现金身份证明要求可靠类型 + 确定的本组归属（certain）；类型可靠但归属不可靠的行限定为可能适用；类型未知行不得断言现金身份；证据引用与措辞按三类分别陈述。
0334| ### 5.3 L-03 跨文件相同行号使混合覆盖措辞无法对应具体 RowRef（Astra）
0335| - **问题**：K-05 分组措辞以物理行号区分确定/可能两组，但行号不带文件身份。prices 与 actions 各有一行同为物理行 6 时，正文两组同写「row 6」，读者无法由正文判定哪条 RowRef 属确定组、哪条属可能组。结构化 RowRef 集合完整，但确定性与具体引用的对应关系不可核对——正是 K-05 契约（types.ts AffectingDroppedRow「Evidence wording must keep the two apart」）要保证的证明力。
0336| - **期望**（§7.4、计划 §0、K-05 逐行契约）：混合集合的行号列表携带文件身份（如「prices:p row 6」），或至少在行号冲突时补文件身份，使正文可唯一对应结构化 RowRef。
0337| ### 5.4 L-04 表头拒绝与行数超限叠加时静默截断 manifest 计数（Astra）
0338| - **问题**：countEncountered 对一切整文件拒绝路径封顶于 limit+1，但封顶披露（TOO_MANY_ROWS 消息 counting stopped + limitations 封顶说明）只在拒绝码为 TOO_MANY_ROWS 时出现。MULTI_LAYER_HEADER 或表头 tokenizer 错误与超限同现时，manifest rowCount 被截断为 limit+1（如 actions 10,005 条已遇记录报 10,001），拒绝码与 limitations 均不披露截断，与字典 §277「row-limit rejection caps…limitations state the limit rejection」的契约表述不一致：非限额拒绝的已遇计数应完整，或截断须披露。无业务结论影响，故 P2。
0339| - **期望**（§7.4、K-07 已遇计数契约）：非限额拒绝保留完整已遇计数，或将「计数已截断」作为独立事实对所有实际封顶路径披露（消息 + limitations），字典与代码一致。
0340| ### 5.5 L-05 可选 actions 文件未提供时仍给出确定无记录措辞（Astra）
0341| - **期望**（§6.2、§7.4、K-02 五档契约）：区分「未提供 actions 文件」与「可用文件中无适用记录」——前者措辞为未提供公司行动文件、无法核实当日是否存在拆股记录（可复用 unavailable 档表述或新增 not-provided 档），并有独立于合法空文件的回归。
0342| ## 6. 已查无发现项（避免误报）
0343| 以下路径经 Astra 与协调员双重核查未发现缺陷（细节见 `astra_final_round5.md` §2、§6 与协调员探针对照组）：
0344| - **对齐可证性全矩阵**：计数不等全失效、末列引号精确作用域、吞行叠加、畸形尾引号逐字段、表头列序置换、窗口外不误降级（§4）。
0345| - **五档典型样本**：usable/dropped/unavailable/absent/unknown 各一例措辞与引用正确（Astra §3.1）；金额未知呈现无全零冒充（§3.2）；三角色整文件 limitations 身份/拒绝码/锚点正确（§3.3）。
0346| - **rowCount 常规情形**：正常文件、直接超限、普通表头拒绝、表头吞行、预 tokenize 拒绝（超大/非法 UTF-8/空文件）对账成立（探针 Q14、Astra §3.4）。
0347| ## 7. 修复优先级建议（供修复会话，T013 复审不改源码）
0348| ## 8. 证据索引
0349| 1:# P048 ActionAudit — T013 Round 5 定向复审报告
0350| 31:## 1. 逐条裁定表
0351| 42:### 1.1 K-01–K-07
0352| 54:### 1.2 R4 五条残余
0353| 68:## 2. 对齐可证性矩阵抽查
0354| 70:### 2.1 测试构造与实际路径
0355| 100:### 2.2 实测矩阵
0356| 129:### 2.3 不可构造组合及 tokenizer 文法
0357| 149:### 2.4 验证段被删行
0358| 162:## 3. 五档证据抽查
0359| 164:### 3.1 拆股假设
0360| 183:### 3.2 合成分配组
0361| 206:### 3.3 整文件 limitations
0362| 228:### 3.4 rowCount 对账
0363| 254:## 4. 新发现
0364| 256:### L-01　P1　窗口内被删拆股记录被误述为跳变当日的记录
0365| 264:**规格依据**　PROJECT_BOOK §6.2、§6.5、§7.4，IMPLEMENTATION_PLAN §0，K-02 五档记录存在性契约。
0366| 301:### L-02　P1　现金类型可靠但归属不可靠的记录被用于证明特定日期现金身份
0367| 310:**规格依据**　PROJECT_BOOK §6.3、§6.5、§7.4，IMPLEMENTATION_PLAN §0，K-03 五档及逐字段可靠性契约。
0368| 364:### L-03　P1　跨文件相同行号使混合覆盖措辞无法对应具体 RowRef
0369| 371:**规格依据**　PROJECT_BOOK §7.4，IMPLEMENTATION_PLAN §0，K-05 逐行确定性及 RowRef 契约。
0370| 423:### L-04　P2　表头拒绝与行数超限叠加时静默截断 manifest 计数
0371| 431:**规格依据**　PROJECT_BOOK §7.4，K-07 已遇记录及封顶披露契约。
0372| 474:### L-05　P3　可选 actions 文件未提供时仍给出确定无记录措辞
0373| 483:**规格依据**　PROJECT_BOOK §6.2、§7.4，K-02 对 absent 的定义。
0374| 505:## 5. 回归抽查与 FIX4_REPORT 偏离评估
0375| 507:### 5.1 实际运行命令
0376| 543:### 5.2 AA-01–AA-08 精确状态集合
0377| 560:### 5.3 FIX4_REPORT §4 断言改写
0378| 575:### 5.4 fix4-regressions 16 项证明力
0379| 589:### 5.5 FIX4_REPORT §5 五项偏离
0380| 599:### 5.6 确定性序列化
0381| 612:### 5.7 性能门禁
0382| 636:## 6. 已查无发现项
0383| 655:## 7. 总评与修复优先级
0384| 657:### 7.1 严重度对账
0385| 667:### 7.2 建议 fix-5 顺序
0386| 
0387| > actionaudit@0.1.0 test
0388| > vitest run --no-cache
0389| 
0390| 
0391|  RUN  v5.1.2 /tmp/r6
0392| 
0393|  ❯ tests/unit/distribution-audit.test.ts (20 tests | 1 failed) 318ms
0394|    ❯ distribution downgrades and grouping (T007) (7)
0395|      × accumulates multipliers across ex-dates in line with the oracle 202ms
0396| // T013 fix-5 additional regressions: ruling branches the round-5
0397| // repro set does not cover directly (L-01 off-date window wording
0398| // and its interplay with the unknown tier, L-02 symbol-unreliable
0399| // variant and joint-interval attribution, L-03 per-row file
0400| // identity in distribution and session wording, L-05 not-provided
0401| // versus usable-empty versus unavailable).
0402| import { describe, expect, it } from 'vitest';
0403| import {
0404|   DEFAULT_AUDIT_CONFIG,
0405|   type AuditConfig, type AuditReport,
0406| } from '../../src/core/types';
0407| import { parsePricesCsv } from '../../src/io/csv';
0408| import { handleAuditRequest } from '../../src/worker/audit.worker';
0409| import type { WorkerRequest, WorkerResponse } from '../../src/worker/protocol';
0410| 
0411| const DECLARED: AuditConfig = {
0412|   ...DEFAULT_AUDIT_CONFIG,
0413|   priceBasis: 'UNADJUSTED',
0414|   volumeBasis: 'UNADJUSTED',
0415|   adjCloseSemantics: 'TOTAL_RETURN_ADJUSTED',
0416|   dividendsFieldSemantics: 'ORDINARY_ONLY',
0417| };
0418| 
0419| const PRICE_HEADER = 'symbol,date,open,high,low,close,adj_close,volume';
0420| const ACTION_HEADER = 'symbol,ex_date,action_type,cash_amount,split_num,split_den';
0421| const INTRA_HEADER = 'symbol,session_date,timestamp,session,open,high,low,close,volume';
0422| 
0423| function bytes(text: string): ArrayBuffer {
0424|   const encoded = new TextEncoder().encode(text);
0425|   return encoded.buffer.slice(encoded.byteOffset, encoded.byteOffset + encoded.byteLength) as ArrayBuffer;
0426| }
0427| 
0428| async function runWorker(
0429|   requestId: string,
0430|   files: { role: 'prices' | 'actions' | 'intraday'; fileName: string; text: string }[],
0431| ): Promise<AuditReport> {
0432|   const responses: WorkerResponse[] = [];
0433|   const request: WorkerRequest = {
0434|     type: 'AUDIT',
0435|     requestId,
0436|     config: DECLARED,
0437|     files: files.map((f) => ({ role: f.role, fileName: f.fileName, bytes: bytes(f.text) })),
0438|   };
0439|   await handleAuditRequest(request, (r) => responses.push(r));
0440|   const result = responses.find((r) => r.type === 'RESULT');
0441|   if (!result || result.type !== 'RESULT') throw new Error(`expected RESULT, got ${JSON.stringify(responses)}`);
0442|   return result.report;
0443| }
0444| 
0445| const byCategory = (report: AuditReport, category: string, symbol?: string) =>
0446|   report.findings.filter((f) => f.category === category && (symbol === undefined || f.symbol === symbol));
0447| 
0448| function splitPrices(): string {
0449|   const rows = [PRICE_HEADER];
0450|   for (const s of ['X', 'Y']) {
0451|     rows.push(
0452|       `${s},2026-03-03,100,100,100,100,100,1`,
0453|       `${s},2026-03-04,100,100,100,100,100,1`,
0454|       `${s},2026-03-05,100,100,100,100,100,1`,
0455|       `${s},2026-03-06,100,100,100,100,100,1`,
0456|       `${s},2026-03-09,100,100,100,100,100,1`,
0457|       `${s},2026-03-10,50,50,50,50,50,2`,
0458|       `${s},2026-03-11,50,50,50,50,50,2`,
0459|       `${s},2026-03-12,50,50,50,50,50,2`,
0460|       `${s},2026-03-13,50,50,50,50,50,2`,
0461|       `${s},2026-03-16,50,50,50,50,50,2`,
0462|     );
0463|   }
0464|   return rows.join('\n');
0465| }
0466| 
0467| describe('fix5-1 L-01 existence set separated from window set', () => {
0468|   it('an off-date dropped split record is stated as window evidence, not as an event-date record', async () => {
0469|     const report = await runWorker('fix5-l01-offdate', [
0470|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0471|       {
0472|         role: 'actions', fileName: 'actions.csv',
0473|         text: [ACTION_HEADER, 'X,2026-03-09,stock_split,,-2,1'].join('\n'),
0474|       },
0475|     ]);
0476|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0477|     const offDate = finding.counterEvidence
0478|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
0479|     expect(offDate.explanation).toContain(
0480|       'A dropped split record dated 2026-03-09 (actions:actions.csv:2) falls in the judged window',
0481|     );
0482|     expect(offDate.explanation).toContain('whether it relates to this jump is unknown');
0483|     expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
0484|     // The reliably off-date record excludes itself: the definite
0485|     // no-record claim for 2026-03-10 remains provable.
0486|     const text = JSON.stringify(finding);
0487|     expect(text).toContain('No corporate action record declares a split at this date');
0488|     expect(finding.hypothesis).not.toContain('provided but dropped');
0489|   });
0490| 
0491|   it('an off-date record outside the window leaves the absent tier untouched', async () => {
0492|     const report = await runWorker('fix5-l01-outside', [
0493|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0494|       {
0495|         role: 'actions', fileName: 'actions.csv',
0496|         text: [ACTION_HEADER, 'X,2026-01-05,stock_split,,-2,1'].join('\n'),
0497|       },
0498|     ]);
0499|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0500|     expect(finding.counterEvidence
0501|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(false);
0502|     expect(JSON.stringify(finding)).toContain('No corporate action record declares a split at this date');
0503|   });
0504| 
0505|   it('same-date and off-date dropped split records are stated apart', async () => {
0506|     const report = await runWorker('fix5-l01-both', [
0507|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0508|       {
0509|         role: 'actions', fileName: 'actions.csv',
0510|         text: [ACTION_HEADER,
0511|           'X,2026-03-10,stock_split,,-2,1',
0512|           'X,2026-03-09,stock_split,,-3,1'].join('\n'),
0513|       },
0514|     ]);
0515|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0516|     const droppedRecord = finding.counterEvidence
0517|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD')!;
0518|     expect(droppedRecord.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 2 }]);
0519|     const offDate = finding.counterEvidence
0520|       .find((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')!;
0521|     expect(offDate.rowRefs).toEqual([{ file: 'actions:actions.csv', row: 3 }]);
0522|     expect(finding.hypothesis).toContain('provided but dropped');
0523|   });
0524| 
0525|   it('an off-date record plus an unattributable row leaves existence undetermined', async () => {
0526|     const report = await runWorker('fix5-l01-unknown', [
0527|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0528|       {
0529|         role: 'actions', fileName: 'actions.csv',
0530|         text: [ACTION_HEADER,
0531|           'X,2026-03-09,stock_split,,-2,1',
0532|           ',2026-03-10,stock_split,,2,1'].join('\n'),
0533|       },
0534|     ]);
0535|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0536|     const text = JSON.stringify(finding);
0537|     expect(text).toContain('cannot be determined');
0538|     expect(text).not.toContain('No corporate action record declares a split at this date');
0539|     expect(finding.counterEvidence
0540|       .some((e) => e.formulaId === 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT')).toBe(true);
0541|   });
0542| });
0543| 
0544| describe('fix5-1 L-02 cash identity requires certain attribution', () => {
0545|   const distPrices = [PRICE_HEADER,
0546|     'X,2026-03-09,100,100,100,100,100,1',
0547|     'X,2026-03-10,100,100,100,100,102,1'].join('\n');
0548| 
0549|   it('symbol-unreliable cash row cannot prove cash identity for the date', async () => {
0550|     const report = await runWorker('fix5-l02-symbol', [
0551|       { role: 'prices', fileName: 'prices.csv', text: distPrices },
0552|       {
0553|         role: 'actions', fileName: 'actions.csv',
0554|         text: [ACTION_HEADER,
0555|           'X,2026-03-10,mistyped,2,,',
0556|           ',2026-03-10,cash_dividend,2,,'].join('\n'),
0557|       },
0558|     ]);
0559|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0560|     expect(finding.status).toBe('INDETERMINATE');
0561|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0562|     expect(record.observed).toContain('amounts unknown');
0563|     expect(record.explanation).not.toContain('cash distribution record for 2026-03-10 was dropped');
0564|     expect(record.explanation).toContain('unreliable attribution');
0565|     expect(record.explanation).toContain('cannot be determined');
0566|   });
0567| 
0568|   it('a cash row certain only for another ex-date of the joint interval does not prove this date', async () => {
0569|     const prices = [PRICE_HEADER,
0570|       'X,2026-03-09,100,100,100,100,100,1',
0571|       'X,2026-03-12,100,100,100,100,102,1'].join('\n');
0572|     const report = await runWorker('fix5-l02-joint', [
0573|       { role: 'prices', fileName: 'prices.csv', text: prices },
0574|       {
0575|         role: 'actions', fileName: 'actions.csv',
0576|         text: [ACTION_HEADER,
0577|           'X,2026-03-10,mistyped,2,,',
0578|           'X,2026-03-11,cash_dividend,bad,,'].join('\n'),
0579|       },
0580|     ]);
0581|     const findings = byCategory(report, 'DISTRIBUTION', 'X');
0582|     const march10 = findings.find((f) => f.eventDate === '2026-03-10')!;
0583|     const march11 = findings.find((f) => f.eventDate === '2026-03-11')!;
0584|     const record10 = march10.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0585|     expect(record10.explanation).not.toContain('Every cash distribution record for 2026-03-10 was dropped');
0586|     expect(record10.explanation).toContain('cannot be determined');
0587|     const record11 = march11.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
0588|     expect(record11.explanation).toContain('Every cash distribution record for 2026-03-11 was dropped');
0589|   });
0590| });
0591| 
0592| describe('fix5-1 L-03 per-row file identity in coverage wording', () => {
0593|   it('distribution interval wording carries file identities per row', async () => {
0594|     const report = await runWorker('fix5-l03-dist', [
0595|       {
0596|         role: 'prices', fileName: 'prices.csv',
0597|         text: [PRICE_HEADER,
0598|           'X,2026-03-09,100,100,100,100,100,1',
0599|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0600|       },
0601|       {
0602|         role: 'actions', fileName: 'actions.csv',
0603|         text: [ACTION_HEADER,
0604|           'X,2026-03-10,cash_dividend,bad,,',
0605|           ',2026-03-10,cash_dividend,2,,'].join('\n'),
0606|       },
0607|     ]);
0608|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
0609|     const text = JSON.stringify(finding);
0610|     expect(text).toContain('falls in the interval (actions:actions.csv:2)');
0611|     expect(text).toContain('may fall in the interval (attribution unknown) (actions:actions.csv:3)');
0612|     expect(text).toContain('at actions:actions.csv:2');
0613|   });
0614| 
0615|   it('session dropped-row wording carries file identities per row', async () => {
0616|     const report = await runWorker('fix5-l03-session', [
0617|       {
0618|         role: 'prices', fileName: 'prices.csv',
0619|         text: [PRICE_HEADER,
0620|           'X,2026-03-10,50,50,50,50,50,2',
0621|           'Y,2026-03-10,50,50,50,50,50,2'].join('\n'),
0622|       },
0623|       {
0624|         role: 'intraday', fileName: 'intraday.csv',
0625|         text: [INTRA_HEADER,
0626|           'X,2026-03-10,2026-03-10T10:00:00Z,regular,50,50,50,50,2',
0627|           'X,2026-03-10,2026-03-10T11:00:00Z,regular,50,50,50,50,abc',
0628|           '"W"z,2026-03-10,2026-03-10T12:00:00Z,regular,50,50,50,50,2'].join('\n'),
0629|       },
0630|     ]);
0631|     const session = byCategory(report, 'SESSION', 'X')[0]!;
0632|     const text = JSON.stringify(session);
0633|     expect(text).toContain('intraday:intraday.csv:3');
0634|     expect(text).toContain('intraday:intraday.csv:4');
0635|   });
0636| });
0637| 
0638| describe('fix5-2 L-04 rowCount cap disclosure', () => {
0639|   it('a header tokenizer error combined with overflow reports the full encountered count', () => {
0640|     const rows = ['symbol,date,open,high,low,close,adj_close,"volume'];
0641|     for (let i = 0; i < 100002; i += 1) rows.push('X,2026-03-09,100,100,100,100,100,1');
0642|     const parsed = parsePricesCsv(rows.join('\n'), 'prices:prices.csv');
0643|     expect(parsed.unavailableCode).toBe('PARSE_UNTERMINATED_QUOTE');
0644|     // The header quote swallows every data line; all 100002 are
0645|     // encountered data records, past the 100000 limit, uncapped.
0646|     expect(parsed.dataRowCount).toBe(100002);
0647|   });
0648| 
0649|   it('a row-limit rejection caps at limit+1 and limitations disclose the cap', async () => {
0650|     const actionRows = [ACTION_HEADER];
0651|     for (let i = 0; i < 10005; i += 1) actionRows.push('X,2026-03-10,cash_dividend,2,,');
0652|     const report = await runWorker('fix5-l04-cap', [
0653|       {
0654|         role: 'prices', fileName: 'prices.csv',
0655|         text: [PRICE_HEADER,
0656|           'X,2026-03-09,100,100,100,100,100,1',
0657|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0658|       },
0659|       { role: 'actions', fileName: 'actions.csv', text: actionRows.join('\n') },
0660|     ]);
0661|     const entry = report.inputManifest.find((candidate) => candidate.role === 'actions')!;
0662|     expect(entry.rowCount).toBe(10001);
0663|     const line = report.limitations.find((candidate) => candidate.includes('TOO_MANY_ROWS'))!;
0664|     expect(line).toContain('capped at the row limit plus one');
0665|     expect(line).toContain('true encountered record count may be higher');
0666|   });
0667| 
0668|   it('a multi-layer rejection past the limit reports the full count and claims no cap', async () => {
0669|     const actionRows = [ACTION_HEADER, ACTION_HEADER];
0670|     for (let i = 0; i < 10003; i += 1) actionRows.push('X,2026-03-10,cash_dividend,2,,');
0671|     const report = await runWorker('fix5-l04-multilayer', [
0672|       {
0673|         role: 'prices', fileName: 'prices.csv',
0674|         text: [PRICE_HEADER,
0675|           'X,2026-03-09,100,100,100,100,100,1',
0676|           'X,2026-03-10,100,100,100,100,102,1'].join('\n'),
0677|       },
0678|       { role: 'actions', fileName: 'actions.csv', text: actionRows.join('\n') },
0679|     ]);
0680|     const entry = report.inputManifest.find((candidate) => candidate.role === 'actions')!;
0681|     expect(entry.rowCount).toBe(10004);
0682|     const line = report.limitations.find((candidate) => candidate.includes('MULTI_LAYER_HEADER'))!;
0683|     expect(line).not.toContain('capped');
0684|   });
0685| });
0686| 
0687| describe('fix5-1 L-05 not-provided optional files', () => {
0688|   it('no actions file: not-provided wording in hypothesis, evidence, and limitations', async () => {
0689|     const report = await runWorker('fix5-l05-none', [
0690|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0691|     ]);
0692|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0693|     expect(finding.hypothesis).toContain('no actions file was provided');
0694|     expect(finding.hypothesis).toContain('cannot be determined');
0695|     expect(report.limitations.some((line) => line.includes('No actions file was provided'))).toBe(true);
0696|     expect(report.limitations.some((line) => line.includes('No intraday file was provided'))).toBe(true);
0697|   });
0698| 
0699|   it('a provided usable empty actions file keeps the absent tier and no not-provided limitation', async () => {
0700|     const report = await runWorker('fix5-l05-empty', [
0701|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0702|       { role: 'actions', fileName: 'actions.csv', text: ACTION_HEADER },
0703|     ]);
0704|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0705|     expect(JSON.stringify(finding)).toContain('No corporate action record declares a split at this date');
0706|     expect(finding.hypothesis).not.toContain('no actions file was provided');
0707|     expect(report.limitations.some((line) => line.includes('No actions file was provided'))).toBe(false);
0708|   });
0709| 
0710|   it('a provided but rejected actions file keeps the unavailable tier, not not-provided', async () => {
0711|     const report = await runWorker('fix5-l05-unavailable', [
0712|       { role: 'prices', fileName: 'prices.csv', text: splitPrices() },
0713|       {
0714|         role: 'actions', fileName: 'actions.csv',
0715|         text: [ACTION_HEADER, ACTION_HEADER, 'X,2026-03-10,cash_dividend,2,,'].join('\n'),
0716|       },
0717|     ]);
0718|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
0719|     expect(finding.hypothesis).toContain('the actions file is unavailable: MULTI_LAYER_HEADER');
0720|     expect(finding.hypothesis).not.toContain('no actions file was provided');
0721|     expect(report.limitations.some((line) => line.includes('No actions file was provided'))).toBe(false);
0722|   });
0723| });
0724| 
0725| exec
0726| /bin/bash -lc "tail -25 /tmp/unit; rg -n 'certainCash|possibleCash|unknownType|amountsUnknown|attribution|cash distribution record|droppedRowIdentity' src/core/distribution*; rg -n 'recordExistence|unknownAction|certainSplit|offDate|droppedRowIdentity|windowStart|windowEnd|attribution' src/core/split*; rg -n 'notProvided|unavailable|droppedRowIdentity|limitations|sessionChecks' src/{worker/audit.worker,core/{audit,evidence,types,session*}}.ts; git log -4 --oneline" in /home/hatch/workspace/p048-establishment-r6
0727|  succeeded in 398ms:
0728|  ❯ tests/unit/split-audit.test.ts (16 tests | 3 failed) 931ms
0729|    ❯ split event checks against fixtures and oracle (T005) (13)
0730|      × matches oracle cumulative factors across multiple events 205ms
0731|      × accumulates split factors per symbol in line with the oracle (R-18) 184ms
0732|      × matches the oracle on a reverse split 136ms
0733|  ❯ tests/unit/oracle-parity.test.ts (19 tests | 18 failed) 3649ms
0734|    ❯ independent Python oracle parity (T003) (19)
0735|      × AA-01: oracle output equals the hand-derived expected values 208ms
0736|      × AA-02: oracle output equals the hand-derived expected values 128ms
0737|      × AA-03: oracle output equals the hand-derived expected values 181ms
0738|      × AA-04: oracle output equals the hand-derived expected values 270ms
0739|      × AA-05: oracle output equals the hand-derived expected values 138ms
0740|      × AA-06: oracle output equals the hand-derived expected values 261ms
0741|      × AA-07: oracle output equals the hand-derived expected values 132ms
0742|      × AA-08: oracle output equals the hand-derived expected values 195ms
0743|      × is deterministic: repeated oracle runs are byte-identical 192ms
0744|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 186ms
0745|      × orders bars by actual instant across differing UTC offsets 203ms
0746|      × keeps file order for bars sharing the same instant 234ms
0747|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 375ms
0748|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 185ms
0749|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 132ms
0750|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 112ms
0751|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 185ms
0752|      × never confirms a split without an action record (AA-03 guard) 312ms
0753| 7:  affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
0754| 73:   * True when this ex-date has no usable cash distribution record
0755| 78:  amountsUnknown: boolean;
0756| 357: * K-05: certain attribution "falls in the interval"; coverage
0757| 359: * (attribution unknown)"; a mixed set states both, each tied to
0758| 366:    'may fall in the interval (attribution unknown)',
0759| 508:  // with the fix-5 L-02 attribution requirement: cash identity for
0760| 510:  // row whose attribution to this symbol and this exact ex-date is
0761| 512:  // attribution is unreliable (or that is certain only for another
0762| 514:  // date's cash identity; it is stated as attribution unknown.
0763| 520:  const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
0764| 522:  const possibleCashDropped = droppedAffecting.filter(({ entry, certain }) =>
0765| 524:  const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
0766| 525:  const amountsUnknown = actions.length === 0;
0767| 526:  const possibleCashNote = possibleCashDropped.length > 0
0768| 527:    ? ' Additional dropped cash-type record(s) with attribution unknown may also involve '
0769| 530:  const unknownTypeNote = unknownTypeDropped.length > 0
0770| 533:  const syntheticExplanation = certainCashDropped.length > 0
0771| 534:    ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
0772| 536:      + possibleCashNote + unknownTypeNote
0773| 537:      + (possibleCashDropped.length > 0 || unknownTypeDropped.length > 0
0774| 540:    : `No usable cash distribution record is available for ${exDate}; `
0775| 541:      + (possibleCashDropped.length > 0
0776| 542:        ? 'dropped cash-type record(s) with unreliable attribution exist, but their symbol '
0777| 545:      + (unknownTypeDropped.length > 0
0778| 549:      + `whether a cash distribution record exists cannot be determined for ${exDate} `
0779| 553:    observed: amountsUnknown
0780| 554:      ? 'amounts unknown (no usable cash distribution record)'
0781| 562:    explanation: amountsUnknown
0782| 655:      observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0783| 666:      observed: droppedSplits.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0784| 677:      observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0785| 762:    missingEvidence.push('A cash distribution record is missing its cash amount.');
0786| 768:      + (certainCashDropped.length > 0 && possibleCashDropped.length === 0
0787| 769:        && unknownTypeDropped.length === 0
0788| 771:        : certainCashDropped.length > 0
0789| 773:            + (possibleCashDropped.length > 0
0790| 774:              ? ', whether the cash-type rows with attribution unknown belong to this '
0791| 777:            + (unknownTypeDropped.length > 0
0792| 845:    amountsUnknown,
0793| 934:  // ex-dates (certain attribution) plus unattributable rows scoped by
0794| 8:  affectingCertainty, droppedCoverageText, droppedRowIdentity, droppedSymbolExcluded,
0795| 227: * window). Each result records whether attribution to this window is
0796| 264:  return dropped.map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
0797| 270: * unreliable attribution field is stated as possibly falling in it,
0798| 277:    'may fall in the judged window (attribution unknown)',
0799| 569:   * this date; 'unknown' — dropped rows with unknown attribution may
0800| 573:  recordExistence: 'usable' | 'dropped' | 'unavailable' | 'not-provided' | 'absent' | 'unknown';
0801| 715:    recordExistence: 'usable',
0802| 835:  const certainSplitDropped = droppedActionRows.filter((row) =>
0803| 837:  const offDateSplitDropped = droppedActionRows.filter((row) =>
0804| 839:  const unknownActionRows = droppedActionRows.filter((row) => !isCertainSplit(row));
0805| 840:  const recordExistence: SplitHypothesis['recordExistence'] =
0806| 843:        : certainSplitDropped.length > 0 ? 'dropped'
0807| 844:          : unknownActionRows.length > 0 ? 'unknown'
0808| 846:  const droppedSplitRefs = certainSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0809| 847:  const droppedSplitText = certainSplitDropped
0810| 848:    .map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
0811| 849:  const unknownActionRefs = unknownActionRows.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0812| 850:  const unknownActionText = unknownActionRows
0813| 851:    .map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
0814| 852:  const offDateSplitRefs = offDateSplitDropped.map(({ entry }) => ({ file: entry.file, row: entry.row }));
0815| 853:  const offDateSplitText = offDateSplitDropped
0816| 854:    .map(({ entry }) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; ');
0817| 855:  const offDateSplitSentences = offDateSplitDropped
0818| 857:      `A dropped split record dated ${entry.exDate} (${droppedRowIdentity(entry)}) falls in the `
0819| 861:  const counterEvidence: EvidenceItem[] = [recordExistence === 'dropped'
0820| 871:    : recordExistence === 'unknown'
0821| 874:        observed: `split record existence undetermined (dropped action rows: ${unknownActionText})`,
0822| 875:        rowRefs: unknownActionRefs,
0823| 878:          + 'determined: dropped action row(s) whose attribution is unknown may include '
0824| 883:        observed: recordExistence === 'not-provided'
0825| 889:        explanation: recordExistence === 'not-provided'
0826| 903:  if (offDateSplitDropped.length > 0) {
0827| 906:      observed: `dropped split record(s) dated inside the window but not at this date (${offDateSplitText})`,
0828| 907:      rowRefs: offDateSplitRefs,
0829| 909:        `${offDateSplitSentences} The record(s) are not dated ${current.date}, so they do `
0830| 914:    recordExistence === 'dropped'
0831| 917:      : recordExistence === 'unknown'
0832| 919:          + `cannot be determined (dropped action rows with unknown attribution: ${unknownActionText}).`
0833| 920:        : recordExistence === 'not-provided'
0834| 929:  if (offDateSplitDropped.length > 0) {
0835| 931:      `${offDateSplitSentences} A usable split record dated ${current.date} would be needed `
0836| 1001:    recordExistence,
0837| src/core/evidence.ts:104:    : 'unavailable';
0838| src/core/evidence.ts:122:  // claim; dropped, unavailable, not-provided, and unknown tiers
0839| src/core/evidence.ts:133:          ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
0840| src/core/evidence.ts:248:        'A usable corporate action record for the suspected split is unavailable.',
0841| src/core/types.ts:183:  limitations: string[];
0842| src/core/types.ts:202:   * an unavailable file must state that the input is unavailable
0843| src/core/types.ts:206:  unavailableFiles?: Partial<Record<FileRole, string>>;
0844| src/core/types.ts:209:   * L-05): role -> true. Distinct from unavailableFiles (provided
0845| src/core/types.ts:213:   * exists. Absent roles were provided (usable or unavailable).
0846| src/core/types.ts:215:  notProvidedFiles?: Partial<Record<FileRole, true>>;
0847| src/core/types.ts:317:export function droppedRowIdentity(entry: DroppedRow): string {
0848| src/core/types.ts:336:    rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
0849| src/core/types.ts:373:  unavailableCode?: string;
0850| src/core/types.ts:564:  validateArray(value.limitations, 'limitations', problems, validateString);
0851| src/worker/audit.worker.ts:163:  // rejected so limitations and finding anchors name the right file
0852| src/worker/audit.worker.ts:202:  // unavailableCode, or a validation whole-file limit that emptied a
0853| src/worker/audit.worker.ts:203:  // non-empty parse) is unavailable input, not evidence that records
0854| src/worker/audit.worker.ts:205:  const unavailableCodeOf = <T,>(
0855| src/worker/audit.worker.ts:209:    if (parsed.unavailableCode !== undefined) return parsed.unavailableCode;
0856| src/worker/audit.worker.ts:217:  const unavailableFiles: AuditInput['unavailableFiles'] = {};
0857| src/worker/audit.worker.ts:218:  const pricesUnavailable = unavailableCodeOf(pricesParsed, pricesValidated);
0858| src/worker/audit.worker.ts:219:  if (pricesUnavailable !== undefined) unavailableFiles.prices = pricesUnavailable;
0859| src/worker/audit.worker.ts:221:    const code = unavailableCodeOf(actionsParsed, actionsValidated);
0860| src/worker/audit.worker.ts:222:    if (code !== undefined) unavailableFiles.actions = code;
0861| src/worker/audit.worker.ts:225:    const code = unavailableCodeOf(intradayParsed, intradayValidated);
0862| src/worker/audit.worker.ts:226:    if (code !== undefined) unavailableFiles.intraday = code;
0863| src/worker/audit.worker.ts:229:  // but unavailable" and from a usable empty file; the core states
0864| src/worker/audit.worker.ts:231:  const notProvidedFiles: AuditInput['notProvidedFiles'] = {};
0865| src/worker/audit.worker.ts:232:  if (!actionsFile) notProvidedFiles.actions = true;
0866| src/worker/audit.worker.ts:233:  if (!intradayFile) notProvidedFiles.intraday = true;
0867| src/worker/audit.worker.ts:260:    unavailableFiles,
0868| src/worker/audit.worker.ts:261:    notProvidedFiles,
0869| src/core/audit.ts:107:  unavailableFiles: Partial<Record<InputManifestEntry['role'], string>>,
0870| src/core/audit.ts:109:  notProvidedFiles: Partial<Record<InputManifestEntry['role'], true>> = {},
0871| src/core/audit.ts:115:  const unavailableIdentities = new Set<string>();
0872| src/core/audit.ts:116:  const unavailableCodes = new Set<string>();
0873| src/core/audit.ts:117:  const limitations: string[] = [];
0874| src/core/audit.ts:119:  // its own fact, distinct from a provided-but-unavailable file
0875| src/core/audit.ts:121:  for (const role of (Object.keys(notProvidedFiles) as InputManifestEntry['role'][])
0876| src/core/audit.ts:123:    if (notProvidedFiles[role] !== true) continue;
0877| src/core/audit.ts:124:    limitations.push(role === 'actions'
0878| src/core/audit.ts:131:  for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
0879| src/core/audit.ts:133:    const code = unavailableFiles[role]!;
0880| src/core/audit.ts:135:    unavailableIdentities.add(identity);
0881| src/core/audit.ts:136:    unavailableCodes.add(code);
0882| src/core/audit.ts:137:    limitations.push(
0883| src/core/audit.ts:138:      `File ${identity} was unavailable (${code}); no usable rows could be read from it, `
0884| src/core/audit.ts:151:      if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
0885| src/core/audit.ts:152:    } else if (!unavailableCodes.has(issue.code)) {
0886| src/core/audit.ts:156:  limitations.push(...[...files].sort(compareText).map((file) =>
0887| src/core/audit.ts:160:    limitations.push(
0888| src/core/audit.ts:164:  return limitations;
0889| src/core/audit.ts:186:  const unavailableFiles = input.unavailableFiles ?? {};
0890| src/core/audit.ts:187:  const notProvidedFiles = input.notProvidedFiles ?? {};
0891| src/core/audit.ts:192:        unavailableFiles, notProvidedFiles,
0892| src/core/audit.ts:196:        unavailableFiles,
0893| src/core/audit.ts:202:        unavailableFiles,
0894| src/core/audit.ts:208:        input.droppedPrices ?? [], unavailableFiles,
0895| src/core/audit.ts:226:    limitations: [...staticLimitations(), ...errorFileLimitations(issues, unavailableFiles, input.manifest, notProvidedFiles)],
0896| src/core/session-audit.ts:4:  affectingCertainty, droppedRowIdentity, droppedSymbolExcluded,
0897| src/core/session-audit.ts:84:  return rows.map(({ entry }) => droppedRowIdentity(entry)).join(', ');
0898| src/core/session-audit.ts:353:      observed: dropped.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0899| src/core/session-audit.ts:369:      observed: droppedPrices.map((entry) => `${entry.code} at ${droppedRowIdentity(entry)}`).join('; '),
0900| src/core/session-audit.ts:421:    missingEvidence.push('A bar timestamp cannot be parsed, so time ordering is unavailable.');
0901| src/core/session-audit.ts:428:      `The prices file is unavailable (${pricesUnavailableCode}); `
0902| src/core/session-audit.ts:464:      + '; their session labels and values are unavailable.',
0903| src/core/session-audit.ts:518:  unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
0904| src/core/session-audit.ts:596:      unavailableFiles.prices,
0905| 0e2e141 P048 control: T013 fix-5 merged (394 unit + 18 e2e), R6 next
0906| 91ce8c4 Merge P048 P048-T013 fix5-2: rowCount cap disclosure (L-04) + repro-r5
0907| ef6a911 Merge P048 P048-T013 fix5-1: evidence proof precision (L-01 existence/w
0908| edbb020 P048-T013 fix5-2: rowCount cap disclosure (L-04) + repro-r5 migration + FIX5_REPORT
0909| 
0910| exec
0911| /bin/bash -lc "tail -24 /tmp/unit; nl -ba src/core/distribution-audit.ts|sed -n '516,575p;763,795p'; nl -ba src/core/split-audit.ts|sed -n '236,262p;830,845p;862,901p;940,963p'; rg -n 'countEncountered|dataRowCount|TOO_MANY_ROWS|swallowed|headerError' src/io/csv.ts; rg -n 'python|oracle' tests/unit/fixture-helpers.ts; ls -a oracle; ls tests/e2e" in /home/hatch/workspace/p048-establishment-r6
0912|  succeeded in 254ms:
0913|      × matches the oracle on a reverse split 136ms
0914|  ❯ tests/unit/oracle-parity.test.ts (19 tests | 18 failed) 3649ms
0915|    ❯ independent Python oracle parity (T003) (19)
0916|      × AA-01: oracle output equals the hand-derived expected values 208ms
0917|      × AA-02: oracle output equals the hand-derived expected values 128ms
0918|      × AA-03: oracle output equals the hand-derived expected values 181ms
0919|      × AA-04: oracle output equals the hand-derived expected values 270ms
0920|      × AA-05: oracle output equals the hand-derived expected values 138ms
0921|      × AA-06: oracle output equals the hand-derived expected values 261ms
0922|      × AA-07: oracle output equals the hand-derived expected values 132ms
0923|      × AA-08: oracle output equals the hand-derived expected values 195ms
0924|      × is deterministic: repeated oracle runs are byte-identical 192ms
0925|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 186ms
0926|      × orders bars by actual instant across differing UTC offsets 203ms
0927|      × keeps file order for bars sharing the same instant 234ms
0928|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 375ms
0929|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 185ms
0930|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 132ms
0931|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 112ms
0932|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 185ms
0933|      × never confirms a split without an action record (AA-03 guard) 312ms
0934|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 7099ms
0935|    ❯ split-like hypotheses (T006) (10)
0936|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 274ms
0937|    516	  // K-06) likewise prove nothing about cash identity.
0938|    517	  const isReliableCash = (entry: DroppedRow): boolean =>
0939|    518	    entry.reliableActionType && entry.actionType !== undefined
0940|    519	    && CASH_ACTION_TYPES.has(entry.actionType);
0941|    520	  const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
0942|    521	    certain && isReliableCash(entry) && entry.exDate === exDate);
0943|    522	  const possibleCashDropped = droppedAffecting.filter(({ entry, certain }) =>
0944|    523	    isReliableCash(entry) && !(certain && entry.exDate === exDate));
0945|    524	  const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
0946|    525	  const amountsUnknown = actions.length === 0;
0947|    526	  const possibleCashNote = possibleCashDropped.length > 0
0948|    527	    ? ' Additional dropped cash-type record(s) with attribution unknown may also involve '
0949|    528	      + `${exDate}; whether they belong to this symbol and date cannot be proven.`
0950|    529	    : '';
0951|    530	  const unknownTypeNote = unknownTypeDropped.length > 0
0952|    531	    ? ' Additional dropped row(s) with unknown type may also involve a cash distribution.'
0953|    532	    : '';
0954|    533	  const syntheticExplanation = certainCashDropped.length > 0
0955|    534	    ? `Every cash distribution record for ${exDate} was dropped during parsing or validation; `
0956|    535	      + 'the references cite the dropped records, whose amounts are unknown.'
0957|    536	      + possibleCashNote + unknownTypeNote
0958|    537	      + (possibleCashDropped.length > 0 || unknownTypeDropped.length > 0
0959|    538	        ? ' All amounts are unknown.'
0960|    539	        : '')
0961|    540	    : `No usable cash distribution record is available for ${exDate}; `
0962|    541	      + (possibleCashDropped.length > 0
0963|    542	        ? 'dropped cash-type record(s) with unreliable attribution exist, but their symbol '
0964|    543	          + 'or date cannot be proven, and '
0965|    544	        : '')
0966|    545	      + (unknownTypeDropped.length > 0
0967|    546	        ? 'the dropped action row(s) cited have unknown type and may involve a cash '
0968|    547	          + 'distribution, so '
0969|    548	        : '')
0970|    549	      + `whether a cash distribution record exists cannot be determined for ${exDate} `
0971|    550	      + 'and any amount is unknown.';
0972|    551	  const supportingEvidence: EvidenceItem[] = [{
0973|    552	    formulaId: 'DIST.ACTION_RECORD',
0974|    553	    observed: amountsUnknown
0975|    554	      ? 'amounts unknown (no usable cash distribution record)'
0976|    555	      : `cashDividend=${decimalToString(cashDividendAmount)}, `
0977|    556	        + `ordinary=${decimalToString(ordinaryAmount)}, `
0978|    557	        + `capitalGain=${decimalToString(capitalGainAmount)}, `
0979|    558	        + `returnOfCapital=${decimalToString(returnOfCapitalAmount)}, `
0980|    559	        + `unknown=${decimalToString(unknownAmount)}`
0981|    560	        + (dropped.length > 0 ? ' (usable records only; dropped rows may add unknown amounts)' : ''),
0982|    561	    rowRefs: actionRefs,
0983|    562	    explanation: amountsUnknown
0984|    563	      ? syntheticExplanation
0985|    564	      : (config.dividendsFieldSemantics === 'INCLUDES_CAPITAL_GAINS'
0986|    565	        ? `Cash distribution records declare distributions on ${exDate}; same-day records are merged. `
0987|    566	          + 'The cash_dividend records transcribe a Dividends field that already includes capital '
0988|    567	          + 'gains, so the ordinary amount is derived by subtracting the capital-gain total.'
0989|    568	        : `Cash distribution records declare distributions on ${exDate}; same-day records are merged.`)
0990|    569	        + (dropped.length > 0
0991|    570	          ? ' The amounts sum only the usable records; dropped rows may add unknown amounts.'
0992|    571	          : ''),
0993|    572	  }];
0994|    573	  if (mObserved !== undefined && fPrev !== undefined && fEx !== undefined) {
0995|    574	    supportingEvidence.push({
0996|    575	      formulaId: 'DIST.ADJ_FACTOR',
0997|    763	  }
0998|    764	  if (dropped.length > 0) {
0999|    765	    missingEvidence.push(
1000|    766	      `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
1001|    767	      + `and were dropped before the audit (${dropped.map((entry) => entry.code).join(', ')}); `
1002|    768	      + (certainCashDropped.length > 0 && possibleCashDropped.length === 0
1003|    769	        && unknownTypeDropped.length === 0
1004|    770	        ? 'their amounts are unknown.'
1005|    771	        : certainCashDropped.length > 0
1006|    772	          ? 'the dropped cash amounts are unknown'
1007|    773	            + (possibleCashDropped.length > 0
1008|    774	              ? ', whether the cash-type rows with attribution unknown belong to this '
1009|    775	                + 'symbol and date is unknown'
1010|    776	              : '')
1011|    777	            + (unknownTypeDropped.length > 0
1012|    778	              ? ', and whether the unknown-type rows involve a cash distribution is unknown'
1013|    779	              : '')
1014|    780	            + '.'
1015|    781	          : 'whether they involve a cash distribution for this date, and any amount, '
1016|    782	            + 'is unknown.'),
1017|    783	    );
1018|    784	  }
1019|    785	  if (droppedSplits.length > 0) {
1020|    786	    missingEvidence.push(
1021|    787	      `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
1022|    788	      + `and were dropped before the audit (${droppedSplits.map((entry) => entry.code).join(', ')}); `
1023|    789	      + 'the split factor is unknown.',
1024|    790	    );
1025|    791	  }
1026|    792	  if (droppedPrices.length > 0) {
1027|    793	    missingEvidence.push(
1028|    794	      `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
1029|    795	      + `and were dropped before the audit (${droppedPrices.map((entry) => entry.code).join(', ')}); `
1030|    236	  droppedActions: readonly DroppedRow[],
1031|    237	): AffectingDroppedRow[] {
1032|    238	  const affecting: AffectingDroppedRow[] = [];
1033|    239	  for (const entry of droppedPrices) {
1034|    240	    if (droppedSymbolExcluded(entry, symbol)) continue;
1035|    241	    const inScope = entry.reliableDate && entry.date !== undefined
1036|    242	      ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
1037|    243	      : undefined;
1038|    244	    if (inScope === false) continue;
1039|    245	    affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1040|    246	  }
1041|    247	  for (const entry of droppedActions) {
1042|    248	    // Reliably-known cash rows cannot affect a split factor; split
1043|    249	    // records and rows whose type is unrecognized or unreliable
1044|    250	    // (possibly splits) can.
1045|    251	    if (entry.reliableActionType && entry.actionType !== undefined
1046|    252	      && CASH_ACTION_TYPES.has(entry.actionType)) continue;
1047|    253	    if (droppedSymbolExcluded(entry, symbol)) continue;
1048|    254	    const inScope = entry.reliableDate && entry.exDate !== undefined
1049|    255	      ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
1050|    256	      : undefined;
1051|    257	    if (inScope === false) continue;
1052|    258	    affecting.push({ entry, certain: affectingCertainty(entry, symbol, inScope === true) });
1053|    259	  }
1054|    260	  return affecting;
1055|    261	}
1056|    262	
1057|    830	  const SPLIT_TYPES = new Set(['stock_split', 'reverse_split']);
1058|    831	  const droppedActionRows = dropped.filter(({ entry }) => entry.role === 'actions');
1059|    832	  const isCertainSplit = ({ entry, certain }: AffectingDroppedRow): boolean =>
1060|    833	    certain && entry.reliableActionType && entry.actionType !== undefined
1061|    834	    && SPLIT_TYPES.has(entry.actionType);
1062|    835	  const certainSplitDropped = droppedActionRows.filter((row) =>
1063|    836	    isCertainSplit(row) && row.entry.exDate === current.date);
1064|    837	  const offDateSplitDropped = droppedActionRows.filter((row) =>
1065|    838	    isCertainSplit(row) && row.entry.exDate !== current.date);
1066|    839	  const unknownActionRows = droppedActionRows.filter((row) => !isCertainSplit(row));
1067|    840	  const recordExistence: SplitHypothesis['recordExistence'] =
1068|    841	    actionsNotProvided ? 'not-provided'
1069|    842	      : actionsUnavailableCode !== undefined ? 'unavailable'
1070|    843	        : certainSplitDropped.length > 0 ? 'dropped'
1071|    844	          : unknownActionRows.length > 0 ? 'unknown'
1072|    845	            : 'absent';
1073|    862	    ? {
1074|    863	      formulaId: 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD',
1075|    864	      observed: `split action record provided but dropped (${droppedSplitText})`,
1076|    865	      rowRefs: droppedSplitRefs,
1077|    866	      explanation:
1078|    867	        'A corporate action record declares a split at this date, but it was dropped '
1079|    868	        + 'during parsing or validation, so its declared ratio cannot be used and the '
1080|    869	        + 'jump cannot be confirmed as a split.',
1081|    870	    }
1082|    871	    : recordExistence === 'unknown'
1083|    872	      ? {
1084|    873	        formulaId: 'SPLIT.HYPOTHESIS.RECORD_EXISTENCE_UNKNOWN',
1085|    874	        observed: `split record existence undetermined (dropped action rows: ${unknownActionText})`,
1086|    875	        rowRefs: unknownActionRefs,
1087|    876	        explanation:
1088|    877	          'Whether a corporate action record declares a split at this date cannot be '
1089|    878	          + 'determined: dropped action row(s) whose attribution is unknown may include '
1090|    879	          + 'a split record for this symbol, so the jump cannot be confirmed as a split.',
1091|    880	      }
1092|    881	      : {
1093|    882	        formulaId: 'SPLIT.HYPOTHESIS.NO_ACTION_RECORD',
1094|    883	        observed: recordExistence === 'not-provided'
1095|    884	          ? 'no corporate action record can be consulted (no actions file was provided)'
1096|    885	          : actionsUnavailableCode !== undefined
1097|    886	            ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
1098|    887	            : 'no split action record',
1099|    888	        rowRefs: windowRefs,
1100|    889	        explanation: recordExistence === 'not-provided'
1101|    890	          ? 'No actions file was provided, so whether a corporate action record declares '
1102|    891	            + 'a split at this date cannot be determined and the jump cannot be confirmed '
1103|    892	            + 'as a split.'
1104|    893	          : actionsUnavailableCode !== undefined
1105|    894	            ? 'The actions file is unavailable, so no usable corporate action record can be '
1106|    895	              + 'consulted for this date and the jump cannot be confirmed as a split.'
1107|    896	            : 'No corporate action record declares a split at this date, so the jump '
1108|    897	              + 'cannot be confirmed as a split.',
1109|    898	      }];
1110|    899	  // Fix-5 L-01: window-internal dropped split records reliably
1111|    900	  // dated on another date are window evidence only. They are
1112|    901	  // stated on their own, with their dates and row identities, and
1113|    940	      expected: decimalToString(
1114|    941	        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
1115|    942	      ),
1116|    943	      rowRefs: windowRefs,
1117|    944	      explanation:
1118|    945	        'The window-median volume ratio weakly corroborates the candidate split ratio; '
1119|    946	        + 'volume corroboration alone cannot confirm a split.',
1120|    947	    });
1121|    948	  } else if (volumeSupport === 'CONTRADICTS' && volumeRatio !== undefined) {
1122|    949	    counterEvidence.push({
1123|    950	      formulaId: 'SPLIT.HYPOTHESIS.VOLUME_RATIO',
1124|    951	      observed: decimalToString(volumeRatio),
1125|    952	      expected: decimalToString(
1126|    953	        config.volumeBasis === 'UNADJUSTED' ? windowCandidate.factor.ratio : new Decimal(1),
1127|    954	      ),
1128|    955	      rowRefs: windowRefs,
1129|    956	      explanation:
1130|    957	        'The window-median volume ratio does not support the candidate split ratio.',
1131|    958	    });
1132|    959	  } else if (volumeSupport === 'MISSING') {
1133|    960	    missingEvidence.push(
1134|    961	      'Volume corroboration is unavailable because a window median volume is zero or missing.',
1135|    962	    );
1136|    963	  } else {
1137| 101:  /** Field index of an unterminated quote; it and every later field are swallowed. */
1138| 104:   * Physical lines after startLine swallowed by an unterminated quote
1139| 106:   * unreliable attribution, so swallowed input never vanishes silently.
1140| 108:  swallowedLines: number[];
1141| 169:        swallowedLines: [],
1142| 184:    let swallowedLines: number[] = [];
1143| 219:          // field swallowed. The line at EOF counts only when it holds
1144| 221:          // empty final line that is not a swallowed record.
1145| 224:          swallowedLines = [];
1146| 225:          for (let swallowed = startLine + 1; swallowed <= lastSwallowedLine; swallowed += 1) {
1147| 226:            swallowedLines.push(swallowed);
1148| 259:        records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
1149| 266:          records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
1150| 274:      records.push({ cells, fieldCount: cells.length, startLine, errors, unterminatedFieldIndex, swallowedLines });
1151| 276:        records.push({ cells: [''], fieldCount: 1, startLine: line, errors: [], swallowedLines: [] });
1152| 333:  return { role, fileName, rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
1153| 449:  // dataRowCount (the manifest rowCount) is the number of data
1154| 466:  const countEncountered = (): string[] | undefined => {
1155| 472:      result.dataRowCount += 1 + record.swallowedLines.length;
1156| 483:    // Lines swallowed by an unterminated quote in the header itself
1157| 486:    result.dataRowCount = headerRecord.swallowedLines.length;
1158| 487:    countEncountered();
1159| 493:  const firstDataRecord = countEncountered();
1160| 501:  if (result.dataRowCount > schema.maxRows) {
1161| 505:    result.dataRowCount = schema.maxRows + 1;
1162| 507:      'TOO_MANY_ROWS',
1163| 509:      + `(counting stopped at ${result.dataRowCount} encountered records; `
1164| 512:    result.unavailableCode = 'TOO_MANY_ROWS';
1165| 553:    detail?: { tokenized?: TokenizedRecord; swallowed?: boolean },
1166| 559:    // swallows it, when the whole physical line was swallowed, or
1167| 574:    const alignmentProvable = detail?.swallowed !== true && fieldCount === header.length;
1168| 640:      // to EOF), but every swallowed physical line also becomes a
1169| 642:      // swallowed input propagates conservatively instead of
1170| 648:      for (const swallowedLine of tokenized.swallowedLines) {
1171| 649:        noteDropped([], swallowedLine, 'PARSE_UNTERMINATED_QUOTE', { swallowed: true });
1172| 9:const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');
1173| 53:  const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encoding: 'utf8' });
1174| 155:/** Writes ad-hoc CSVs to a temp fixture directory and runs the Python oracle on them. */
1175| 157:  const dir = mkdtempSync(join(tmpdir(), 'actionaudit-oracle-'));
1176| .
1177| ..
1178| .gitkeep
1179| README.md
1180| reference_math.py
1181| audit-flow.spec.ts
1182| helpers.ts
1183| 
1184| exec
1185| /bin/bash -lc "tail -20 /tmp/unit; python3 oracle/reference_math.py src/data/fixtures/AA-01 2>&1|head; head -25 tests/unit/fixture-helpers.ts; rg -n 'windowCoversDate|prevExDate|nextExDate|DROPPED|usable' src/core/split-audit.ts; rg -n 'actionRefs|droppedAffecting|interval|exDates' src/core/distribution-audit.ts|tail -35; rg -n 'attempt|250|50_000|rowCount|planted' tests/e2e/audit-flow.spec.ts; rg -n 'rowCount|277' docs/DATA_DICTIONARY.md; cat vitest.config.ts" in /home/hatch/workspace/p048-establishment-r6
1186|  succeeded in 502ms:
1187|      × AA-02: oracle output equals the hand-derived expected values 128ms
1188|      × AA-03: oracle output equals the hand-derived expected values 181ms
1189|      × AA-04: oracle output equals the hand-derived expected values 270ms
1190|      × AA-05: oracle output equals the hand-derived expected values 138ms
1191|      × AA-06: oracle output equals the hand-derived expected values 261ms
1192|      × AA-07: oracle output equals the hand-derived expected values 132ms
1193|      × AA-08: oracle output equals the hand-derived expected values 195ms
1194|      × is deterministic: repeated oracle runs are byte-identical 192ms
1195|      × aggregates AA-07 sessions by timestamp order when intraday rows are shuffled 186ms
1196|      × orders bars by actual instant across differing UTC offsets 203ms
1197|      × keeps file order for bars sharing the same instant 234ms
1198|      × orders sub-millisecond bars by instant in TS and oracle alike (R-10) 375ms
1199|      × N-09 anchor merging: 100 -> 50 -> 25 is one combined 4:1 hypothesis in TS and oracle 185ms
1200|      × N-09 INCLUDES derived ordinary: oracle derives ordinary = cash - capital gain like TS 132ms
1201|      × N-09 missing-amount chain break and AdjClose-independent theory chain agree 112ms
1202|      × N-09 same-day multi-split: oracle accumulates both factors without crashing 185ms
1203|      × never confirms a split without an action record (AA-03 guard) 312ms
1204|  ❯ tests/unit/split-hypothesis.test.ts (14 tests | 1 failed) 7099ms
1205|    ❯ split-like hypotheses (T006) (10)
1206|      × chooses the jump candidate from the window median, in line with the oracle (R-18) 274ms
1207| Traceback (most recent call last):
1208|   File "/home/hatch/workspace/p048-establishment-r6/oracle/reference_math.py", line 593, in <module>
1209|     print(json.dumps(audit(Path(sys.argv[1])), indent=2, sort_keys=False))
1210|                      ^^^^^^^^^^^^^^^^^^^^^^^^
1211|   File "/home/hatch/workspace/p048-establishment-r6/oracle/reference_math.py", line 557, in audit
1212|     price_rows = read_csv(fixture_dir / "prices.csv")
1213|                  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
1214|   File "/home/hatch/workspace/p048-establishment-r6/oracle/reference_math.py", line 44, in read_csv
1215|     with path.open(encoding="utf-8", newline="") as source:
1216|          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
1217| import Decimal from 'decimal.js';
1218| import { execFileSync } from 'node:child_process';
1219| import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
1220| import { tmpdir } from 'node:os';
1221| import { join } from 'node:path';
1222| import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
1223| import type { AuditConfig, CorporateAction, IntradayBar, PriceRow } from '../../src/core/types';
1224| 
1225| const ORACLE = join(process.cwd(), 'oracle', 'reference_math.py');
1226| 
1227| export interface LoadedFixture {
1228|   id: string;
1229|   prices: PriceRow[];
1230|   actions: CorporateAction[];
1231|   intraday: IntradayBar[];
1232|   config: AuditConfig;
1233|   expected: Record<string, unknown>;
1234|   fixture: Record<string, unknown>;
1235| }
1236| 
1237| function readFixtureFile(id: string, name: string): string {
1238|   return readFileSync(join(process.cwd(), 'tests', 'fixtures', id, name), 'utf8');
1239| }
1240| 
1241| export function loadFixture(id: string): LoadedFixture {
1242| 52:  prevExDate?: string;
1243| 54:  nextExDate?: string;
1244| 77:  const preFloor = bounds.prevExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.prevExDate) : 0;
1245| 78:  const postCeiling = bounds.nextExDate !== undefined ? firstIndexOnOrAfter(rows, bounds.nextExDate) : rows.length;
1246| 202:function windowCoversDate(
1247| 242:      ? windowCoversDate(pre, post, entry.date, bounds.prevExDate, bounds.nextExDate)
1248| 255:      ? windowCoversDate(pre, post, entry.exDate, bounds.prevExDate, bounds.nextExDate)
1249| 397:      formulaId: 'SPLIT.DROPPED_ROWS',
1250| 426:      + 'no usable price rows could be read for the window.',
1251| 489:      prevExDate: position > 0 ? dates[position - 1] : undefined,
1252| 490:      nextExDate: position >= 0 && position < dates.length - 1 ? dates[position + 1] : undefined,
1253| 561:   * 'usable' — a usable split record exists (recorded hypothesis);
1254| 568:   * 'absent' — the usable actions file contains no split record for
1255| 573:  recordExistence: 'usable' | 'dropped' | 'unavailable' | 'not-provided' | 'absent' | 'unknown';
1256| 576:   * whole (fix-3 M-04): the hypothesis then reports no *usable*
1257| 673:  const prevExDate = position > 0 ? splitExDates[position - 1] : undefined;
1258| 674:  const nextExDate = position >= 0 && position < splitExDates.length - 1
1259| 677:  if (prevExDate !== undefined) pre = pre.filter((row) => row.date >= prevExDate);
1260| 678:  if (nextExDate !== undefined) post = post.filter((row) => row.date < nextExDate);
1261| 698:      current.symbol, pre, post, { prevExDate, nextExDate }, droppedPrices, droppedActions,
1262| 715:    recordExistence: 'usable',
1263| 810:      prevExDate: prevAnchorIndex !== undefined ? rows[prevAnchorIndex]!.date : undefined,
1264| 811:      nextExDate: nextAnchorIndex !== undefined ? rows[nextAnchorIndex]!.date : undefined,
1265| 829:  // clean usable file supports "no record".
1266| 863:      formulaId: 'SPLIT.HYPOTHESIS.DROPPED_ACTION_RECORD',
1267| 886:            ? `no usable split action record (actions file unavailable: ${actionsUnavailableCode})`
1268| 894:            ? 'The actions file is unavailable, so no usable corporate action record can be '
1269| 905:      formulaId: 'SPLIT.HYPOTHESIS.OFF_DATE_DROPPED_SPLIT',
1270| 915:      ? `A usable split ratio from the dropped split record (${droppedSplitText}); `
1271| 918:        ? 'Whether a usable corporate action record exists for the suspected split '
1272| 924:            ? 'No usable corporate action record is available for the suspected split '
1273| 931:      `${offDateSplitSentences} A usable split record dated ${current.date} would be needed `
1274| 974:      formulaId: 'SPLIT.DROPPED_ROWS',
1275| 520:  const certainCashDropped = droppedAffecting.filter(({ entry, certain }) =>
1276| 522:  const possibleCashDropped = droppedAffecting.filter(({ entry, certain }) =>
1277| 524:  const unknownTypeDropped = droppedAffecting.filter(({ entry }) => !entry.reliableActionType);
1278| 561:    rowRefs: actionRefs,
1279| 590:        `Split(s) in the observation interval contribute a factor of 1/${decimalToString(splitFactorProduct)} `
1280| 607:        `Ex-dates ${intervalExDates.join(', ')} share one observation interval, so their `
1281| 609:        + 'multiplier; the interval is never counted twice.',
1282| 630:      rowRefs: actionRefs,
1283| 645:      rowRefs: actionRefs,
1284| 658:        `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
1285| 669:        `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
1286| 680:        `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
1287| 681:        + 'and were dropped during parsing or validation, so the interval endpoints and '
1288| 737:      rowRefs: actionRefs,
1289| 752:      + 'no usable price rows could be read for the observation interval.',
1290| 766:      `${dropped.length} dropped action row(s) ${intervalCoverageText(droppedAffecting)} `
1291| 787:      `${droppedSplits.length} dropped split record(s) ${intervalCoverageText(droppedSplitsAffecting)} `
1292| 794:      `${droppedPrices.length} dropped price row(s) ${intervalCoverageText(droppedPricesAffecting)} `
1293| 796:      + 'the interval input is incomplete.',
1294| 832:    actionRefs,
1295| 842:    intervalExDates,
1296| 893:  // bear on the interval containing their ex-date (N-13); every other
1297| 899:  // date bounds propagation to intervals covering that date even when
1298| 926:  /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
1299| 931:  // Fix-2 N-01: members of one observation interval share one observed
1300| 933:  // interval: the cluster's cash-dropped set is the union over its
1301| 960:  // (prevDate, exRowDate] leaves the interval's split factor unknown.
1302| 975:  // could have been an interval endpoint (or displaced one), so the
1303| 976:  // interval input is incomplete.
1304| 992:  // R-03: cluster ex-dates by observation interval (prevRow, exRow). The
1305| 993:  // interval identity is the pair of price rows the ex-date maps to.
1306| 1018:  // Multi-interval accumulation per symbol, in ex-date order. Each
1307| 1019:  // observation interval multiplies the chain exactly once (R-03), and a
1308| 1040:    // Fix-3 M-09: an interval whose endpoints may have been displaced
1309| 1043:    // interval's own multipliers still judge its conclusion (with the
1310| 319:      .toHaveText('Showing 250 of 251 matching findings (251 total)');
1311| 320:    await expect(page.locator('[data-testid^="finding-row-"]')).toHaveCount(250);
1312| 224:| `inputManifest` | `input_manifest` | An array of entries with `role`, `fileName`, `byteSize`, `rowCount`, and `sha256` for each source file. |
1313| 277:`buildManifestEntry(role, fileName, bytes, rowCount)` in `src/io/export.ts` hashes the untouched original bytes with WebCrypto SHA-256 (`sha256Hex`, lowercase hex). Missing bytes throw instead of producing a placeholder hash. `byteSize` is the original byte length. `rowCount` is the number of data records the tokenizer encountered for the file, header excluded (fix-3 M-07, contract completed by fix-4 K-07): pure blank lines excluded, an unterminated record counting once per physical line it spans. Counting and per-row processing share one ignorable standard (a record is blank only with no tokenizer error and all cells blank). The count reconciles as parsed rows + dropped records + encountered-but-unprocessed records: for a usable file the last term is zero, so `rowCount` equals parsed plus dropped; when a file is rejected as a whole, its encountered records were neither parsed nor dropped and form the last term. Only a row-limit rejection (`TOO_MANY_ROWS`) caps the encountered count at the row limit plus one — counting stops there — and the report limitations state the cap and that the true encountered record count may be higher; every other whole-file rejection (header tokenizer errors, multi-layer headers, header structure errors) reports the full encountered count even past the row limit, so the reconciliation above holds with the unprocessed term uncapped (fix-5 L-04). Files rejected before tokenization (oversized, invalid UTF-8, empty) encountered no data records and report `rowCount` 0. The report's `inputManifest` is sorted by role (`prices`, `actions`, `intraday`), then file name.
1314| 288:| `inputManifest[]` | `input_manifest[]` | Each entry: `role`, `file_name`, `sha256`, `bytes` (from `byteSize`), `rows` (from `rowCount`). |
1315| 297:Every report carries a static limitations list: session labels are taken as given and never inferred; split windows use the 5-trading-day median heuristic with volume as weak corroboration only; distribution multiplier matching uses the fixed 0.1% relative tolerance (`DISTRIBUTION_MATCH_TOLERANCE_PCT`); vendor basis declarations are trusted as declared and not independently verified; no external data is fetched; raw input data is not modified. When any input file has an `ERROR` validation issue, the report appends a line naming that file and stating that parsing is incomplete and conclusions use only the rows that parsed successfully. A file rejected as a whole is stated separately (fix-4 K-04): the line names the file identity and its rejection code, states that no usable rows could be read and that checks depending on it are indeterminate, and — for a `TOO_MANY_ROWS` limit rejection — that the manifest `rowCount` is capped at the limit plus one and the true encountered record count may be higher.
1316| import { defineConfig } from 'vitest/config';
1317| 
1318| export default defineConfig({
1319|   test: {
1320|     include: ['tests/unit/**/*.test.ts'],
1321|     environment: 'node',
1322|   },
1323| });
1324| 
1325|  exited 1 in 24463ms:
1326| mkdir: cannot create directory ‘/mnt/data’: Read-only file system
1327| 
1328| exec
1329| /bin/bash -lc "cd /tmp/r6; python3 oracle/reference_math.py tests/fixtures/AA-01|head; tail -20 /tmp/unit; cat tests/unit/audit.test.ts|head -115; sed -n '202,224p;964,991p' src/core/split-audit.ts; sed -n '890,960p' src/core/distribution-audit.ts; rg -n 'attempts|250_000' tests|head -25; rg -n 'export function|rowRefs' src/io/export.ts|tail -25" in /home/hatch/workspace/p048-establishment-r6
1330|  succeeded in 15ms:
1331| {
1332|   "fixture": "AA-01",
1333|   "splits": [
1334|     {
1335|       "exDate": "2026-03-09",
1336|       "num": "2",
1337|       "den": "1",
1338|       "ratio": "2",
1339|       "priceFactor": "0.5",
1340|       "volumeFactor": "2"
1341|      51|
1342|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
1343|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
1344|        |                  ^
1345|      54|   return JSON.parse(stdout) as Record<string, unknown>;
1346|      55| }
1347|  ❯ runOracleOnCsvs tests/unit/fixture-helpers.ts:162:12
1348|  ❯ tests/unit/split-hypothesis.test.ts:90:20
1349| 
1350| ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯
1351| 
1352| 
1353|  Test Files  4 failed | 35 passed (39)
1354|       Tests  23 failed | 371 passed (394)
1355|    Start at  06:16:40
1356|    Duration  22.92s (tests 75%, transform 12%, import 11%, worker 3%)
1357| 
1358|     Isolate  39 workers spawned · ~633ms startup each (spawn + environment, per file)
1359|              at least ~7.60s faster with isolate: false — reuses workers across files instead of one per file
1360| 
1361| import { existsSync, readFileSync } from 'node:fs';
1362| import { join } from 'node:path';
1363| import { describe, expect, it } from 'vitest';
1364| import { APP_VERSION, runAudit } from '../../src/core/audit';
1365| import { severityForStatus } from '../../src/core/evidence';
1366| import {
1367|   validateAuditReportShape,
1368|   type AuditConfig,
1369|   type AuditInput,
1370|   type AuditReport,
1371|   type ValidationIssue,
1372| } from '../../src/core/types';
1373| import { validateActions, validateIntradayRows, validatePriceRows } from '../../src/core/validate';
1374| import { parseActionsCsv, parseIntradayCsv, parsePricesCsv } from '../../src/io/csv';
1375| import { buildManifestEntry, serializeReport } from '../../src/io/export';
1376| 
1377| const CREATED_AT = '2026-12-13T02:00:00.000Z';
1378| const FIXTURE_IDS = ['AA-01', 'AA-02', 'AA-03', 'AA-04', 'AA-05', 'AA-06', 'AA-07', 'AA-08'];
1379| 
1380| function fixturePath(id: string, name: string): string {
1381|   return join(process.cwd(), 'tests', 'fixtures', id, name);
1382| }
1383| 
1384| async function loadAuditFixture(id: string): Promise<{
1385|   input: AuditInput;
1386|   config: AuditConfig;
1387|   issues: ValidationIssue[];
1388|   expectedStatus: string;
1389| }> {
1390|   const fixture = JSON.parse(readFileSync(fixturePath(id, 'fixture.json'), 'utf8')) as {
1391|     config: AuditConfig;
1392|     expectedStatus: string;
1393|   };
1394|   const pricesText = readFileSync(fixturePath(id, 'prices.csv'), 'utf8');
1395|   const actionsText = readFileSync(fixturePath(id, 'actions.csv'), 'utf8');
1396|   const prices = parsePricesCsv(pricesText, 'prices.csv');
1397|   const actions = parseActionsCsv(actionsText, 'actions.csv');
1398|   const issues: ValidationIssue[] = [...prices.issues, ...actions.issues];
1399|   const validPrices = validatePriceRows(prices.rows);
1400|   const validActions = validateActions(actions.rows);
1401|   issues.push(...validPrices.issues, ...validActions.issues);
1402| 
1403|   const manifest = [
1404|     await buildManifestEntry('prices', 'prices.csv', new TextEncoder().encode(pricesText), prices.rows.length),
1405|     await buildManifestEntry('actions', 'actions.csv', new TextEncoder().encode(actionsText), actions.rows.length),
1406|   ];
1407|   let intraday: AuditInput['intraday'] = [];
1408|   if (existsSync(fixturePath(id, 'intraday.csv'))) {
1409|     const intradayText = readFileSync(fixturePath(id, 'intraday.csv'), 'utf8');
1410|     const parsed = parseIntradayCsv(intradayText, 'intraday.csv');
1411|     const valid = validateIntradayRows(parsed.rows);
1412|     issues.push(...parsed.issues, ...valid.issues);
1413|     intraday = valid.rows;
1414|     manifest.push(
1415|       await buildManifestEntry('intraday', 'intraday.csv', new TextEncoder().encode(intradayText), parsed.rows.length),
1416|     );
1417|   }
1418| 
1419|   return {
1420|     input: { prices: validPrices.rows, actions: validActions.rows, intraday, manifest },
1421|     config: fixture.config,
1422|     issues,
1423|     expectedStatus: fixture.expectedStatus,
1424|   };
1425| }
1426| 
1427| async function runFixture(id: string, configOverride?: Partial<AuditConfig>): Promise<AuditReport> {
1428|   const { input, config, issues } = await loadAuditFixture(id);
1429|   return runAudit(input, { ...config, ...configOverride }, issues, { createdAt: CREATED_AT });
1430| }
1431| 
1432| // R-19: exact expected finding multisets (category:status), hand-checked
1433| // against each fixture's derivation. A weaker "expected status present"
1434| // assertion let an extra erroneous CONFIRMED finding pass unnoticed.
1435| const EXPECTED_FINDING_MULTISETS: Record<string, string[]> = {
1436|   'AA-01': ['SPLIT:CONSISTENT'],
1437|   'AA-02': ['SPLIT:CONSISTENT'],
1438|   'AA-03': ['SPLIT:SUSPECTED_ANOMALY'],
1439|   'AA-04': ['DISTRIBUTION:CONSISTENT'],
1440|   'AA-05': ['DISTRIBUTION:INDETERMINATE'],
1441|   'AA-06': ['DISTRIBUTION:INDETERMINATE'],
1442|   'AA-07': ['SESSION:SUSPECTED_ANOMALY'],
1443|   'AA-08': ['SESSION:INDETERMINATE'],
1444| };
1445| 
1446| describe('runAudit fixture end-to-end (T009)', () => {
1447|   it.each(FIXTURE_IDS)('%s produces a shape-valid report with the exact expected findings', async (id) => {
1448|     const { expectedStatus } = await loadAuditFixture(id);
1449|     const report = await runFixture(id);
1450| 
1451|     expect(validateAuditReportShape(report)).toEqual([]);
1452|     expect(report.rawDataModified).toBe(false);
1453|     expect(report.appVersion).toBe(APP_VERSION);
1454|     expect(report.createdAt).toBe(CREATED_AT);
1455| 
1456|     const summaryTotal = Object.values(report.summary).reduce((sum, count) => sum + count, 0);
1457|     expect(summaryTotal).toBe(report.findings.length);
1458|     expect(report.findings.length).toBeGreaterThan(0);
1459| 
1460|     for (const finding of report.findings) {
1461|       expect(finding.supportingEvidence.length).toBeGreaterThan(0);
1462|       expect(finding.counterEvidence.length).toBeGreaterThan(0);
1463|       expect(finding.alternatives.length).toBeGreaterThan(0);
1464|       expect(finding.missingEvidence.length).toBeGreaterThan(0);
1465|       for (const evidence of [...finding.supportingEvidence, ...finding.counterEvidence]) {
1466|         expect(evidence.rowRefs.length).toBeGreaterThan(0);
1467|         expect(evidence.formulaId.length).toBeGreaterThan(0);
1468|       }
1469|       expect(finding.severity).toBe(severityForStatus(finding.status, finding.category));
1470|     }
1471| 
1472|     const multiset = report.findings
1473|       .map((finding) => `${finding.category}:${finding.status}`)
1474|       .sort();
1475|     expect(multiset).toEqual([...EXPECTED_FINDING_MULTISETS[id]!].sort());
1476| function windowCoversDate(
1477|   pre: readonly PriceRow[],
1478|   post: readonly PriceRow[],
1479|   date: string,
1480|   lowerInclusive?: string,
1481|   upperExclusive?: string,
1482| ): boolean {
1483|   if (lowerInclusive !== undefined && date < lowerInclusive) return false;
1484|   if (upperExclusive !== undefined && date >= upperExclusive) return false;
1485|   if (pre.length >= SPLIT_WINDOW_SIZE && date < pre[0]!.date) return false;
1486|   if (post.length >= SPLIT_WINDOW_SIZE && date > post[post.length - 1]!.date) return false;
1487|   return true;
1488| }
1489| 
1490| /**
1491|  * Dropped rows bearing on one split window (fix-2, scoped by the
1492|  * fix-3 per-field reliability contract): price rows dated inside the
1493|  * window (N-15), dropped split records whose ex-date the window
1494|  * covers (N-13), and dropped action rows of unrecognized or
1495|  * unreliable type (N-14 — possibly splits; the window-coverage test
1496|  * includes the same-exDate case). Reliably-known cash rows cannot
1497|  * affect a split factor and are excluded. Scoping uses reliable
1498|  * fields only: a reliable symbol different from the check's excludes
1499|     missingEvidence.push(
1500|       'The undeclared volume basis prevents judging volume corroboration.',
1501|     );
1502|   }
1503|   if (config.priceBasis === 'UNKNOWN') {
1504|     missingEvidence.push('The price basis is undeclared.');
1505|   }
1506| 
1507|   if (dropped.length > 0) {
1508|     counterEvidence.push({
1509|       formulaId: 'SPLIT.DROPPED_ROWS',
1510|       observed: droppedEvidenceText(dropped),
1511|       rowRefs: droppedRowRefs,
1512|       explanation:
1513|         `${dropped.length} dropped row(s) ${windowCoverageText(dropped)}, `
1514|         + 'so the window medians were computed from incomplete input.',
1515|     });
1516|     missingEvidence.push(
1517|       `${dropped.length} dropped row(s) ${windowCoverageText(dropped)} `
1518|       + `and were dropped before the audit (${dropped.map(({ entry }) => entry.code).join(', ')}); `
1519|       + 'the window input is incomplete.',
1520|     );
1521|   }
1522| 
1523|   return {
1524|     symbol: current.symbol,
1525|     eventDate: current.date,
1526|     firstObservedDate: current.date,
1527|   // R-05 + fix-2 (N-01/N-13/N-14), scoped by the fix-3 per-field
1528|   // reliability contract: dropped action rows must reach every
1529|   // distribution check they could bear on. Reliably split-typed rows
1530|   // bear on the interval containing their ex-date (N-13); every other
1531|   // dropped action row (cash-typed, unrecognized type, or unreliable
1532|   // type — possibly cash, N-14) is cash-possible. A cash-possible row
1533|   // with reliable symbol+exDate is attributed to that ex-date and
1534|   // creates a synthetic group when no surviving cash row shares it.
1535|   // Scoping uses reliable fields only (fix-3 ruling 5): a reliable
1536|   // date bounds propagation to intervals covering that date even when
1537|   // the symbol is unreliable (M-05), a reliable symbol bounds it to
1538|   // that symbol's checks when the date is unreliable, and a row with
1539|   // neither reliable reaches every check.
1540|   const isReliableSplit = (entry: DroppedRow): boolean =>
1541|     entry.reliableActionType && entry.actionType !== undefined
1542|     && SPLIT_ACTION_TYPES.has(entry.actionType);
1543|   const cashDropped = droppedActions.filter((entry) => !isReliableSplit(entry));
1544|   const splitDropped = droppedActions.filter(isReliableSplit);
1545|   const droppedByKey = new Map<string, DroppedRow[]>();
1546|   const unattributable: DroppedRow[] = [];
1547|   for (const entry of cashDropped) {
1548|     if (entry.reliableSymbol && entry.symbol !== undefined
1549|       && entry.reliableDate && entry.exDate !== undefined) {
1550|       const key = `${entry.symbol}\u0000${entry.exDate}`;
1551|       const list = droppedByKey.get(key) ?? [];
1552|       list.push(entry);
1553|       droppedByKey.set(key, list);
1554|       if (!groups.some((group) => group.symbol === entry.symbol && group.exDate === entry.exDate)) {
1555|         groups.push({ symbol: entry.symbol, exDate: entry.exDate, actions: [] });
1556|       }
1557|     } else {
1558|       unattributable.push(entry);
1559|     }
1560|   }
1561|   groups.sort((a, b) => compareText(a.symbol, b.symbol) || compareText(a.exDate, b.exDate));
1562| 
1563|   /** Whether ex-date `date` maps into the cluster's (prevRow, exRow] interval. */
1564|   const cashDateInInterval = (cluster: IntervalCluster, date: string): boolean =>
1565|     (cluster.prevRow === undefined || date > cluster.prevRow.date)
1566|     && (cluster.exRow === undefined || date <= cluster.exRow.date);
1567| 
1568|   // Fix-2 N-01: members of one observation interval share one observed
1569|   // multiplier, so they share the dropped-row facts of the whole
1570|   // interval: the cluster's cash-dropped set is the union over its
1571|   // ex-dates (certain attribution) plus unattributable rows scoped by
1572|   // whichever fields are reliable, passed to every member check.
1573|   const clusterCashDropped = (cluster: IntervalCluster): AffectingDroppedRow[] => {
1574|     const symbol = cluster.groups[0]!.symbol;
1575|     const union: AffectingDroppedRow[] = [];
1576|     const seen = new Set<string>();
1577|     const add = (entry: DroppedRow, certain: boolean) => {
1578|       const key = `${entry.file}\u0000${entry.row}`;
1579|       if (seen.has(key)) return;
1580|       seen.add(key);
1581|       union.push({ entry, certain });
1582|     };
1583|     for (const group of cluster.groups) {
1584|       for (const entry of droppedByKey.get(`${group.symbol}\u0000${group.exDate}`) ?? []) {
1585|         add(entry, true);
1586|       }
1587|     }
1588|     for (const entry of unattributable) {
1589|       if (droppedSymbolExcluded(entry, symbol)) continue;
1590|       if (entry.reliableDate && entry.exDate !== undefined
1591|         && !cashDateInInterval(cluster, entry.exDate)) continue;
1592|       add(entry, false);
1593|     }
1594|     return union;
1595|   };
1596|   // Fix-2 N-13: a dropped split record whose ex-date falls in
1597|   // (prevDate, exRowDate] leaves the interval's split factor unknown.
1598| tests/privacy/perf.spec.ts:20:// Each case therefore runs three timed attempts and asserts the minimum
1599| tests/privacy/perf.spec.ts:30:  writeFileSync(PERF_LOG, 'T012 performance measurements (click Run -> results rendered, min of 3 attempts)\n');
1600| tests/privacy/perf.spec.ts:84:  const attempts: number[] = [];
1601| tests/privacy/perf.spec.ts:87:    attempts.push(elapsed);
1602| tests/privacy/perf.spec.ts:90:  const best = Math.min(...attempts);
1603| tests/privacy/perf.spec.ts:93:    `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
1604| tests/privacy/perf.spec.ts:95:  expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1605| tests/unit/types-schema.test.ts:72:    expect(LIMITS.maxIntradayRows).toBe(250_000);
1606| 56:  serialized.row_refs = item.rowRefs.map((ref) => ({ file: ref.file, row: ref.row }));
1607| 85:export function serializeReport(report: AuditReport): string {
1608| 122:export function escapeHtml(text: string): string {
1609| 160:export function csvField(text: string): string {
1610| 170:    const rows = item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(';');
1611| 191:export function renderFindingsCsv(report: AuditReport): string {
1612| 215:    const rows = item.rowRefs
1613| 274:export function renderReportHtml(report: AuditReport): string {
1614| 330:export function exportFileName(report: AuditReport, kind: 'json' | 'html' | 'csv'): string {
1615| 
1616| exec
1617| /bin/bash -lc "grep -m3 -A5 'Error:' /tmp/unit; cat tests/privacy/perf.spec.ts|tail -74; rg -n 'it\\(' tests/unit/repro-r5*; sed -n '450,532p' src/io/csv.ts; rg -n 'actionRefs =|DROPPED|unknown|dropped' src/core/evidence.ts|head -38; ls evidence/test_logs|grep -i perf; git diff --name-only 25aedb0"'^ edbb020|head -45' in /home/hatch/workspace/p048-establishment-r6
1618|  succeeded in 73ms:
1619| Error: spawnSync python3 EPERM
1620|  ❯ runOracle tests/unit/fixture-helpers.ts:53:18
1621|      51|
1622|      52| export function runOracle(fixtureDir: string): Record<string, unknown>…
1623|      53|   const stdout = execFileSync('python3', [ORACLE, fixtureDir], { encod…
1624|        |                  ^
1625| --
1626| Error: spawnSync python3 EPERM
1627|  ❯ runOracle tests/unit/oracle-parity.test.ts:20:18
1628|      18| function runOracle(fixtureId: string): unknown {
1629|      19|   const dir = join(process.cwd(), 'tests', 'fixtures', fixtureId);
1630|      20|   const stdout = execFileSync('python3', [ORACLE, dir], { encoding: 'u…
1631|        |                  ^
1632| --
1633| Error: spawnSync python3 EPERM
1634|  ❯ tests/unit/oracle-parity.test.ts:51:19
1635|      49|   it('is deterministic: repeated oracle runs are byte-identical', () =…
1636|      50|     const dir = join(process.cwd(), 'tests', 'fixtures', 'AA-05');
1637|      51|     const first = execFileSync('python3', [ORACLE, dir], { encoding: '…
1638|        |                   ^
1639|     // prices-only audit (observed: a bogus 320 ms "250k" attempt).
1640|     await expect(page.getByTestId(`slot-${role}`)).toContainText(path.split('/').pop()!, { timeout: 60_000 });
1641|     await expect(page.getByTestId(`mapping-${role}-close`)).toBeVisible({ timeout: 60_000 });
1642|   }
1643|   await expect(page.getByTestId('continue-profile')).toBeEnabled({ timeout: 60_000 });
1644|   await goToProfile(page);
1645|   const started = Date.now();
1646|   await page.getByTestId('run-audit').click();
1647|   await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 120_000 });
1648|   const elapsed = Date.now() - started;
1649|   await expect(page.getByTestId('error-box')).toHaveCount(0);
1650|   // Prove the timed run really audited the intended input volume: the
1651|   // manifest rowCounts must match the generated files exactly.
1652|   for (const [role, rowCount] of Object.entries(expectation.rowCounts)) {
1653|     await expect(page.getByTestId(`manifest-rowcount-${role}`)).toHaveText(rowCount);
1654|   }
1655|   if (expectation.expectSplitFinding) {
1656|     await expect(page.locator('[data-category="SPLIT"]').first()).toBeVisible();
1657|   }
1658|   return elapsed;
1659| }
1660| 
1661| async function perfGate(
1662|   page: Page,
1663|   files: Record<string, string>,
1664|   limitMs: number,
1665|   label: string,
1666|   expectation: PerfExpectation,
1667| ): Promise<void> {
1668|   const attempts: number[] = [];
1669|   for (let i = 0; i < 3; i += 1) {
1670|     const elapsed = await timedAttempt(page, files, expectation);
1671|     attempts.push(elapsed);
1672|     appendFileSync(PERF_LOG, `${label} attempt ${i + 1}: ${elapsed} ms (loadavg ${loadAverage()})\n`);
1673|   }
1674|   const best = Math.min(...attempts);
1675|   appendFileSync(
1676|     PERF_LOG,
1677|     `${label}: min ${best} ms of [${attempts.join(', ')}] (limit ${limitMs} ms) -> ${best <= limitMs ? 'PASS' : 'FAIL'}\n`,
1678|   );
1679|   expect(best, `${label} min-of-3 ${best} ms (attempts ${attempts.join(', ')}), limit ${limitMs} ms`)
1680|     .toBeLessThanOrEqual(limitMs);
1681| }
1682| 
1683| test('perf: 50,000 daily rows audit within 5s', async ({ page }) => {
1684|   test.setTimeout(300_000);
1685|   const consoleErrors = watchConsoleErrors(page);
1686|   await perfGate(
1687|     page,
1688|     { prices: join(PERF_DIR, 'perf-prices-50000.csv') },
1689|     5_000,
1690|     '50000 daily rows',
1691|     { rowCounts: { prices: '50000' } },
1692|   );
1693|   await screenshot(page, 'T012-perf-50000-daily.png');
1694|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1695| });
1696| 
1697| test('perf: 250,000 intraday rows audit within 8s', async ({ page }) => {
1698|   test.setTimeout(300_000);
1699|   const consoleErrors = watchConsoleErrors(page);
1700|   await perfGate(
1701|     page,
1702|     {
1703|       prices: join(PERF_DIR, 'perf-prices-2500.csv'),
1704|       intraday: join(PERF_DIR, 'perf-intraday-250000.csv'),
1705|     },
1706|     8_000,
1707|     '250000 intraday rows',
1708|     { rowCounts: { prices: '2500', intraday: '250000' }, expectSplitFinding: true },
1709|   );
1710|   await screenshot(page, 'T012-perf-250000-intraday.png');
1711|   expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
1712| });
1713| tests/unit/repro-r5-astra.test.ts:70:  it('a dropped split record dated 2026-03-09 must not prove a record at 2026-03-10', async () => {
1714| tests/unit/repro-r5-astra.test.ts:93:  it('A: mistyped certain row + wrong-date cash row must not assert cash records for the ex-date', async () => {
1715| tests/unit/repro-r5-astra.test.ts:111:  it('B: certain cash dropped + wrong-date cash row must not cite the latter as a record for the ex-date', async () => {
1716| tests/unit/repro-r5-astra.test.ts:131:  it('row lists must distinguish files when physical row numbers collide', async () => {
1717| tests/unit/repro-r5-astra.test.ts:175:  it('multi-layer actions beyond the limit must report all encountered records or disclose the cap', () => {
1718| tests/unit/repro-r5-astra.test.ts:193:  it('no actions file must not produce the absent-tier definite wording', async () => {
1719| tests/unit/repro-r5-coordinator.test.ts:79:  it('Q1 last-column quote, cells==header: prefix adopted, only X downgrades', async () => {
1720| tests/unit/repro-r5-coordinator.test.ts:88:  it('Q2 cells>header with quote in final present column: count unprovable, both downgrade', async () => {
1721| tests/unit/repro-r5-coordinator.test.ts:97:  it('Q3 malformed trailing quote in volume only, cells==header: precise X downgrade', async () => {
1722| tests/unit/repro-r5-coordinator.test.ts:106:  it('Q4 malformed symbol quote, reliable date outside windows: no downgrade', async () => {
1723| tests/unit/repro-r5-coordinator.test.ts:115:  it('Q4b malformed symbol quote, reliable date inside windows: cross-symbol downgrade', async () => {
1724| tests/unit/repro-r5-coordinator.test.ts:124:  it('Q11 permuted header, quote in symbol column (last): symbol unreliable, date scopes cross-symbol', async () => {
1725| tests/unit/repro-r5-coordinator.test.ts:150:  it('Q12 properly quoted symbol + last-column quote: symbol reliable, X only', async () => {
1726| tests/unit/repro-r5-coordinator.test.ts:159:  it('Q17 precise last-column-quote row downgrades CONFIRMED to SUSPECTED for X only', async () => {
1727| tests/unit/repro-r5-coordinator.test.ts:168:  it('Q18 session: last-column quote intraday row scoped to its session date and symbol', async () => {
1728| tests/unit/repro-r5-coordinator.test.ts:189:  it('Q5 dropped tier with an additional unknown row: definite no-record text absent', async () => {
1729| tests/unit/repro-r5-coordinator.test.ts:204:  it('Q6 unknown tier, symbol reliable + date unreliable split row: existence undetermined', async () => {
1730| tests/unit/repro-r5-coordinator.test.ts:218:  it('Q13 synthetic group, mistyped type only: amounts unknown, no cash identity claim', async () => {
1731| tests/unit/repro-r5-coordinator.test.ts:240:  it('Q7 synthetic mixed: certain cash dropped + unattributable cash dropped', async () => {
1732| tests/unit/repro-r5-coordinator.test.ts:267:  it('Q7b synthetic branch-1 references must not present an unattributable row as a record for the ex-date', async () => {
1733| tests/unit/repro-r5-coordinator.test.ts:294:  it('Q8 mixed coverage row lists must distinguish files when row numbers collide', async () => {
1734| tests/unit/repro-r5-coordinator.test.ts:333:  it('Q14 usable file with swallowed lines: rowCount == parsed + dropped', () => {
1735| tests/unit/repro-r5-coordinator.test.ts:344:  it('Q9 multi-layer rejection beyond the row limit: encountered count is not silently capped', () => {
1736|   // records the tokenizer encountered, pure blank lines excluded,
1737|   // an unterminated record counting once per physical line it
1738|   // spans. For a usable file it reconciles exactly as parsed rows
1739|   // + dropped records. When the file is rejected as a whole, the
1740|   // encountered records were neither parsed nor dropped, so the
1741|   // reconciliation is parsed + dropped + encountered-but-
1742|   // unprocessed. Only a row-limit rejection caps the encountered
1743|   // count at the limit plus one (counting stops there, and the
1744|   // report limitations state the cap and that the true count may
1745|   // be higher); every other whole-file rejection — header
1746|   // tokenizer errors, multi-layer headers, header structure
1747|   // errors — reports the full encountered count, even past the
1748|   // row limit. Files rejected before tokenization (oversized,
1749|   // invalid UTF-8, empty) encountered no data records and report 0.
1750|   const isIgnorable = (record: TokenizedRecord): boolean =>
1751|     record.errors.length === 0 && isBlank(record.cells);
1752|   const countEncountered = (): string[] | undefined => {
1753|     let first: string[] | undefined;
1754|     for (let index = 1; index < records.length; index += 1) {
1755|       const record = records[index]!;
1756|       if (isIgnorable(record)) continue;
1757|       first ??= record.cells;
1758|       result.dataRowCount += 1 + record.swallowedLines.length;
1759|     }
1760|     return first;
1761|   };
1762|   if (headerRecord.errors.length > 0) {
1763|     const primary = primaryTokenizerError(headerRecord);
1764|     result.issues.push({
1765|       code: primary.code, severity: 'ERROR', file: fileName,
1766|       row: 1, message: primary.message,
1767|     });
1768|     result.unavailableCode = primary.code;
1769|     // Lines swallowed by an unterminated quote in the header itself
1770|     // are encountered data lines too (K-07), counted in full
1771|     // (fix-5 L-04: a header rejection never caps the count).
1772|     result.dataRowCount = headerRecord.swallowedLines.length;
1773|     countEncountered();
1774|     return result;
1775|   }
1776|   const header = headerRecord.cells;
1777| 
1778|   result.header = header.map((cell) => cell.trim());
1779|   const firstDataRecord = countEncountered();
1780| 
1781|   const headerCellCount = firstDataRecord?.filter((cell) => STANDARD_FIELDS.has(normalizeHeader(cell))).length ?? 0;
1782|   if (headerCellCount >= 2) {
1783|     report('MULTI_LAYER_HEADER', 'The first data record contains multiple column names. Use a single header record.');
1784|     result.unavailableCode = 'MULTI_LAYER_HEADER';
1785|     return result;
1786|   }
1787|   if (result.dataRowCount > schema.maxRows) {
1788|     // Fix-5 L-04: the row-limit rejection is the only path that
1789|     // caps the encountered count, at the limit plus one; the cap
1790|     // is disclosed here and in the report limitations.
1791|     result.dataRowCount = schema.maxRows + 1;
1792|     report(
1793|       'TOO_MANY_ROWS',
1794|       `The file has more than ${schema.maxRows} data rows `
1795|       + `(counting stopped at ${result.dataRowCount} encountered records; `
1796|       + `the true record count may be higher). The limit is ${schema.maxRows}.`,
1797|     );
1798|     result.unavailableCode = 'TOO_MANY_ROWS';
1799|     return result;
1800|   }
1801| 
1802|   const columns = resolveColumns(schema, result.header, options, report);
1803|   if (!columns || result.issues.length > 0) {
1804|     // Header structure rejection: the file as a whole is unavailable
1805|     // (fix-3 M-04), under the first structural error code.
1806|     result.unavailableCode = result.issues.find((issue) => issue.severity === 'ERROR')?.code
1807|       ?? 'AMBIGUOUS_STRUCTURE';
1808|     return result;
1809|   }
1810| 
1811|   const knownIndices = new Set(columns.values());
1812|   for (const [index, field] of header.entries()) {
1813|     if (!knownIndices.has(index)) {
1814|       result.issues.push({
1815|         code: 'UNKNOWN_COLUMN', severity: 'WARNING', file: fileName, field,
1816|         message: `Ignoring unknown column ${describeValue(field)}.`,
1817|       });
1818|     }
1819| 122:  // claim; dropped, unavailable, not-provided, and unknown tiers
1820| 124:  const recordNote = hypothesis.recordExistence === 'dropped'
1821| 125:    ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
1822| 126:    : hypothesis.recordExistence === 'unknown'
1823| 128:        + '(dropped rows with unknown attribution may include one).'
1824| 274:    ? '(distribution amounts unknown: no usable cash distribution record)'
1825| 292:    // Fix-2 N-03: a synthetic group (all cash rows dropped) anchors its
1826| 293:    // evidence on the dropped rows, never on an empty reference list.
1827| 296:      check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
1828| 301:      check.actionRefs.length > 0 ? check.actionRefs : check.droppedActionRefs,
1829| 326:  const unknown = check.unknownBarCount > 0
1830| 327:    ? ` ${check.unknownBarCount} bar(s) carry the unknown session label.`
1831| 329:  const dropped = check.droppedBarCount > 0
1832| 330:    ? ` ${check.droppedBarCount} intraday row(s) were dropped before the audit.`
1833| 332:  const droppedDaily = check.droppedDailyCount > 0
1834| 333:    ? ` ${check.droppedDailyCount} daily price row(s) were dropped before the audit.`
1835| 337:    + `and the all-session aggregation ${all} the daily bar.${unknown}${dropped}${droppedDaily}`
1836| 345:      ?? (check.dailyRowRef !== undefined ? [check.dailyRowRef] : check.unknownRowRefs);
1837| T012-perf.txt
1838| 05_code_review/FIX5_PROGRESS.md
1839| 05_code_review/FIX5_REPORT.md
1840| docs/DATA_DICTIONARY.md
1841| evidence/review/vitest.repro-r5.config.ts
1842| evidence/test_logs/FIX5-1-gates.txt
1843| evidence/test_logs/FIX5-2-gates.txt
1844| src/core/audit.ts
1845| src/core/distribution-audit.ts
1846| src/core/evidence.ts
1847| src/core/session-audit.ts
1848| src/core/split-audit.ts
1849| src/core/types.ts
1850| src/io/csv.ts
1851| src/io/export.ts
1852| src/worker/audit.worker.ts
1853| tests/unit/fix4-regressions.test.ts
1854| tests/unit/fix5-regressions.test.ts
1855| tests/unit/repro-r4-coordinator.test.ts
1856| tests/unit/repro-r5-astra.test.ts
1857| tests/unit/repro-r5-coordinator.test.ts
1858| 
1859| exec
1860| /bin/bash -lc 'npm test -- --no-cache --maxWorkers=2 > /tmp/unit2 2>&1' in /tmp/r6
1861| codex
1862| 已核对 `0e2e141`。规格引用保存在 `evidence/review/astra_final_round5.md`。首轮全量测试有 23 项因沙箱拒绝启动 Python oracle 而失败，我已在临时副本重跑。代码里还看到一个需要实测的分支，联合区间内日期已知的现金行可能被写成日期无法证明。
1863| exec
1864| /bin/bash -lc "cat evidence/test_logs/T012-perf.txt; sed -n '118,150p;264,292p' src/core/evidence.ts; sed -n '116,147p' src/core/audit.ts; sed -n '138,177p' tests/unit/repro-r5-astra.test.ts; rg -n 'actionRefs =|droppedActionRefs =' src/core/distribution*; rg -n 'TOO_MANY_SYMBOLS|maxSymbols|droppedRows' src/core/validate.ts|head -24; rg -n 'at \\"'$|at row|row '"\\"'$|anchor|createdAt'"' src/{core/*.ts,worker/audit.worker.ts}|grep -E 'validation|createdAt|issue|anchor'|tail -24; tail /tmp/unit2; cat tests/unit/repro-r5-astra.test.ts|sed -n '92,128p'; sed -n '1000,1098p' src/core/split-audit.ts" in /home/hatch/workspace/p048-establishment-r6
1865|  succeeded in 113ms:
1866| T012 performance measurements (click Run -> results rendered, min of 3 attempts)
1867| 50000 daily rows attempt 1: 864 ms (loadavg 2.99 3.70 4.01)
1868| 50000 daily rows attempt 2: 837 ms (loadavg 2.91 3.67 4.00)
1869| 50000 daily rows attempt 3: 864 ms (loadavg 2.91 3.67 4.00)
1870| 50000 daily rows: min 837 ms of [864, 837, 864] (limit 5000 ms) -> PASS
1871| 250000 intraday rows attempt 1: 2938 ms (loadavg 3.24 3.73 4.02)
1872| 250000 intraday rows attempt 2: 4075 ms (loadavg 3.14 3.70 4.00)
1873| 250000 intraday rows attempt 3: 3901 ms (loadavg 3.14 3.70 4.00)
1874| 250000 intraday rows: min 2938 ms of [2938, 4075, 3901] (limit 8000 ms) -> PASS
1875|     : '';
1876|   // Fix-4 K-02 record-existence tiers (fix-5 L-05 adds
1877|   // 'not-provided'): only the 'absent' tier (usable actions file,
1878|   // no split record for the date) supports a definite no-record
1879|   // claim; dropped, unavailable, not-provided, and unknown tiers
1880|   // state exactly what the input proves.
1881|   const recordNote = hypothesis.recordExistence === 'dropped'
1882|     ? 'with a split action record that was provided but dropped before the audit and cannot be used.'
1883|     : hypothesis.recordExistence === 'unknown'
1884|       ? 'with no usable split action record; whether one exists cannot be determined '
1885|         + '(dropped rows with unknown attribution may include one).'
1886|       : hypothesis.recordExistence === 'not-provided'
1887|         ? 'with no usable split action record; no actions file was provided, so whether '
1888|           + 'one exists cannot be determined.'
1889|         : hypothesis.actionsUnavailableCode !== undefined
1890|           ? `with no usable split action record (the actions file is unavailable: ${hypothesis.actionsUnavailableCode}).`
1891|           : 'with no split action record.';
1892|   return (
1893|     `${hypothesis.symbol} close moved by a split-like ratio of ${decimalToString(hypothesis.priceRatio)} `
1894|     + `on ${hypothesis.eventDate} (candidate ${candidate.num}:${candidate.den}${volume}) `
1895|     + recordNote
1896|   );
1897| }
1898| 
1899| function splitCode(status: AuditStatus): string | undefined {
1900|   return status === 'CONFIRMED_INCONSISTENCY' ? SPLIT_FACTOR_MISMATCH : undefined;
1901| }
1902| 
1903| /**
1904|  * Assembles SPLIT findings with the coordinator's deduplication rule:
1905|  * a hypothesis anchored on an action record carries that record's T005
1906|  * conclusion (the matching event check is not repeated), event checks with
1907|  * no anchoring hypothesis stand alone, and record-less hypotheses are
1908|   const expected = total?.theoreticalMultiplier !== undefined
1909|     ? `, total-distribution expectation ${decimalToString(total.theoreticalMultiplier)}`
1910|     : '';
1911|   const joint = check.intervalExDates.length > 1
1912|     ? ` Ex-dates ${check.intervalExDates.join(', ')} share one observation interval and are judged jointly.`
1913|     : '';
1914|   const note = check.conditionalNote !== undefined ? ` ${check.conditionalNote}` : '';
1915|   // Fix-4 K-03: a synthetic group has no usable cash record, so its
1916|   // zero amount placeholders must never read as observed amounts.
1917|   const amounts = check.amountsUnknown
1918|     ? '(distribution amounts unknown: no usable cash distribution record)'
1919|     : `(ordinary ${decimalToString(check.ordinaryAmount)}, `
1920|       + `capital gain ${decimalToString(check.capitalGainAmount)})`;
1921|   return (
1922|     `${check.symbol} distribution ex-date ${check.exDate}: ${observed}${stripped}${expected} `
1923|     + `${amounts}.${joint}${note}`
1924|   );
1925| }
1926| 
1927| export function distributionFindingDrafts(checks: readonly DistributionCheck[]): FindingDraft[] {
1928|   return checks.map((check) => ({
1929|     category: 'DISTRIBUTION' as const,
1930|     code: check.code,
1931|     status: check.conclusion,
1932|     severity: severityForStatus(check.conclusion, 'DISTRIBUTION'),
1933|     symbol: check.symbol,
1934|     eventDate: check.exDate,
1935|     hypothesis: distributionHypothesisText(check),
1936|     // Fix-2 N-03: a synthetic group (all cash rows dropped) anchors its
1937|   const unavailableCodes = new Set<string>();
1938|   const limitations: string[] = [];
1939|   // Fix-5 L-05: an optional file that was not provided at all is
1940|   // its own fact, distinct from a provided-but-unavailable file
1941|   // and from a usable file with no applicable records.
1942|   for (const role of (Object.keys(notProvidedFiles) as InputManifestEntry['role'][])
1943|     .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
1944|     if (notProvidedFiles[role] !== true) continue;
1945|     limitations.push(role === 'actions'
1946|       ? 'No actions file was provided; corporate action records could not be consulted, '
1947|         + 'so split and distribution checks that depend on them cannot confirm records.'
1948|       : role === 'intraday'
1949|         ? 'No intraday file was provided; session checks could not be performed.'
1950|         : `No ${role} file was provided; checks depending on it could not be performed.`);
1951|   }
1952|   for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
1953|     .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
1954|     const code = unavailableFiles[role]!;
1955|     const identity = identityOf(role);
1956|     unavailableIdentities.add(identity);
1957|     unavailableCodes.add(code);
1958|     limitations.push(
1959|       `File ${identity} was unavailable (${code}); no usable rows could be read from it, `
1960|       + 'so checks depending on it are indeterminate.'
1961|       + (code === 'TOO_MANY_ROWS'
1962|         ? ' The manifest rowCount is capped at the row limit plus one (limit '
1963|           + 'rejection); the true encountered record count may be higher.'
1964|         : ''),
1965|     );
1966|   }
1967|   const files = new Set<string>();
1968|   let unnamed = false;
1969|       'X,2026-03-11,50,50,50,50,50,2',
1970|       'X,2026-03-12,50,50,50,50,50,2',
1971|       'X,2026-03-13,50,50,50,50,50,2',
1972|       'X,2026-03-16,50,50,50,50,50,2',
1973|       'Y,2026-03-03,100,100,100,100,100,1',
1974|       'Y,2026-03-04,100,100,100,100,100,1',
1975|       'Y,2026-03-05,100,100,100,100,100,1',
1976|       'Y,2026-03-06,100,100,100,100,100,1',
1977|       'Y,2026-03-09,100,100,100,100,100,1',
1978|       'Y,2026-03-10,50,50,50,50,50,2',
1979|       'Y,2026-03-11,50,50,50,50,50,2',
1980|       'Y,2026-03-12,50,50,50,50,50,2',
1981|       'Y,2026-03-13,50,50,50,50,50,2',
1982|       'Y,2026-03-16,50,50,50,50,50,2'];
1983|     const actionRows = [ACTION_HEADER,
1984|       'Z1,2026-01-05,cash_dividend,1,,',
1985|       'Z2,2026-01-05,cash_dividend,1,,',
1986|       'Z3,2026-01-05,cash_dividend,1,,',
1987|       'Z4,2026-01-05,cash_dividend,1,,',
1988|       ',2026-03-10,stock_split,,2,1',
1989|       'X,2026-03-10,stock_split,,2,1',
1990|       'Y,2026-03-10,stock_split,,2,1'];
1991|     const report = await runWorker('l03', [
1992|       { role: 'prices', fileName: 'p', text: priceRows.join('\n') },
1993|       { role: 'actions', fileName: 'a', text: actionRows.join('\n') },
1994|     ]);
1995|     const finding = byCategory(report, 'SPLIT', 'X')[0]!;
1996|     const droppedEvidence = finding.counterEvidence.find((e) => e.formulaId === 'SPLIT.DROPPED_ROWS')!;
1997|     expect(droppedEvidence.explanation).toContain('fall in the judged window');
1998|     expect(droppedEvidence.explanation).toContain('may fall in the judged window');
1999|     const mentionsFiles = droppedEvidence.explanation.includes('prices:p')
2000|       || droppedEvidence.explanation.includes('actions:a');
2001|     expect(mentionsFiles).toBe(true);
2002|   });
2003| });
2004| 
2005| describe('L-04 header rejection combined with row-limit overflow caps count silently', () => {
2006|   it('multi-layer actions beyond the limit must report all encountered records or disclose the cap', () => {
2007|     const rows = [ACTION_HEADER, ACTION_HEADER];
2008|     for (let i = 0; i < 10003; i += 1) rows.push('X,2026-03-10,cash_dividend,2,,');
2009| 388:  const actionRefs = actions.length > 0 ? actions.map(rowRef) : droppedCashRefs;
2010| 479:  const droppedActionRefs = [...droppedCashRefs, ...droppedSplitRefs];
2011| 47:  if (symbolCount > LIMITS.maxSymbols) {
2012| 48:    return limitExceeded('TOO_MANY_SYMBOLS', `Received ${symbolCount} symbols. The limit is ${LIMITS.maxSymbols}.`);
2013| src/core/split-audit.ts:1081:      if (lastInCluster !== undefined && anchor.index - lastInCluster.index > SPLIT_WINDOW_SIZE) {
2014| src/core/split-audit.ts:1082:        flushCluster(anchor.index);
2015| src/core/split-audit.ts:1084:      cluster.push(anchor);
2016| src/core/types.ts:178:  createdAt: string;
2017| src/core/types.ts:548:  validateString(value.createdAt, 'createdAt', problems);
2018| src/core/evidence.ts:18:// evidence item anchored to real source rows. This module only converts the
2019| src/core/evidence.ts:57: * missing row references inherit the finding's own anchor refs (taken from
2020| src/core/evidence.ts:148: * a hypothesis anchored on an action record carries that record's T005
2021| src/core/evidence.ts:150: * no anchoring hypothesis stand alone, and record-less hypotheses are
2022| src/core/evidence.ts:158:  const anchoredRefs = new Set<string>();
2023| src/core/evidence.ts:163:    if (anchoredRefs.has(key)) continue;
2024| src/core/evidence.ts:164:    anchoredRefs.add(key);
2025| src/core/evidence.ts:194:    if (anchoredRefs.has(refKey(check.actionRef))) continue;
2026| src/core/evidence.ts:292:    // Fix-2 N-03: a synthetic group (all cash rows dropped) anchors its
2027| src/core/evidence.ts:395: * row points at that row; a file-level issue points at the header row (row
2028| src/core/evidence.ts:400:function anchorIssue(issue: ValidationIssue, input: AuditInput): IssueAnchor {
2029| src/core/evidence.ts:498:    const anchor = anchorIssue(issue, input);
2030| src/core/evidence.ts:501:    const where = anchor.eventDate !== undefined ? ` on ${anchor.eventDate}` : '';
2031| src/core/evidence.ts:507:      symbol: anchor.symbol,
2032| src/core/evidence.ts:508:      eventDate: anchor.eventDate,
2033| src/core/evidence.ts:510:        `Validation issue ${issue.code} (${issue.severity}) at ${anchor.ref.file}:${anchor.ref.row}${where}: `
2034| src/core/evidence.ts:515:        rowRefs: [anchor.ref],
2035| src/core/evidence.ts:516:        explanation: `${anchor.note}${fieldNote}`,
2036| src/core/evidence.ts:521:        rowRefs: [anchor.ref],
2037| 
2038| > actionaudit@0.1.0 test
2039| > vitest run --no-cache --maxWorkers=2
2040| 
2041| 
2042|  RUN  v5.1.2 /tmp/r6
2043| 
2044| 
2045|   it('A: mistyped certain row + wrong-date cash row must not assert cash records for the ex-date', async () => {
2046|     const report = await runWorker('l02a', [
2047|       { role: 'prices', fileName: 'prices.csv', text: distPrices },
2048|       {
2049|         role: 'actions', fileName: 'actions.csv',
2050|         text: [ACTION_HEADER,
2051|           'X,2026-03-10,mistyped,2,,',
2052|           'X,wrong,cash_dividend,2,,'].join('\n'),
2053|       },
2054|     ]);
2055|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
2056|     expect(finding.status).toBe('INDETERMINATE');
2057|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
2058|     // No row proves cash-type at 2026-03-10 simultaneously.
2059|     expect(record.explanation).not.toContain('cash distribution record for 2026-03-10 was dropped');
2060|     expect(record.explanation).toContain('cannot be determined');
2061|   });
2062| 
2063|   it('B: certain cash dropped + wrong-date cash row must not cite the latter as a record for the ex-date', async () => {
2064|     const report = await runWorker('l02b', [
2065|       { role: 'prices', fileName: 'prices.csv', text: distPrices },
2066|       {
2067|         role: 'actions', fileName: 'actions.csv',
2068|         text: [ACTION_HEADER,
2069|           'X,2026-03-10,cash_dividend,bad,,',
2070|           'X,wrong,cash_dividend,2,,'].join('\n'),
2071|       },
2072|     ]);
2073|     const finding = byCategory(report, 'DISTRIBUTION', 'X')[0]!;
2074|     const record = finding.supportingEvidence.find((e) => e.formulaId === 'DIST.ACTION_RECORD')!;
2075|     const citesRow3 = record.rowRefs.some((r) => r.file === 'actions:actions.csv' && r.row === 3);
2076|     const qualifies = record.explanation.includes('attribution unknown')
2077|       || record.explanation.includes('may also');
2078|     expect(citesRow3 && !qualifies).toBe(false);
2079|   });
2080| });
2081|     hasActionRecord: false,
2082|     recordExistence,
2083|     actionsUnavailableCode,
2084|     preRowRefs,
2085|     postRowRefs,
2086|     droppedRowRefs,
2087|     // Hard cap (Book §0.3): without an action record a split-like jump is at
2088|     // most SUSPECTED_ANOMALY, and without any volume evidence it is weaker still.
2089|     conclusion: downgradeForDroppedRows(
2090|       volumeSupport === 'MISSING' ? 'INDETERMINATE' : 'SUSPECTED_ANOMALY',
2091|     ),
2092|     supportingEvidence,
2093|     counterEvidence,
2094|     alternatives: [...HYPOTHESIS_ALTERNATIVES],
2095|     missingEvidence,
2096|   };
2097| }
2098| 
2099| /**
2100|  * Detects split-like price jumps per symbol. Recorded splits without a
2101|  * split-like jump are covered by checkSplitEvents, not by this scan.
2102|  * Adjacent unrecorded anchors (index gap at most the window size) merge
2103|  * into one hypothesis judged on the combined window (C-01); windows are
2104|  * isolated from neighboring anchors so adjacent events cannot contaminate
2105|  * each other's medians (R-01).
2106|  */
2107| export function detectSplitHypotheses(
2108|   prices: readonly PriceRow[], actions: readonly CorporateAction[], config: AuditConfig,
2109|   droppedPrices: readonly DroppedRow[] = [],
2110|   droppedActions: readonly DroppedRow[] = [],
2111|   unavailableFiles: Partial<Record<'prices' | 'actions' | 'intraday', string>> = {},
2112|   notProvidedFiles: Partial<Record<'prices' | 'actions' | 'intraday', true>> = {},
2113| ): SplitHypothesis[] {
2114|   const pricesBySymbol = new Map<string, PriceRow[]>();
2115|   for (const row of prices) {
2116|     const rows = pricesBySymbol.get(row.symbol) ?? [];
2117|     rows.push(row);
2118|     pricesBySymbol.set(row.symbol, rows);
2119|   }
2120| 
2121|   const hypotheses: SplitHypothesis[] = [];
2122|   for (const symbol of [...pricesBySymbol.keys()].sort(compareText)) {
2123|     const rows = pricesBySymbol.get(symbol)!.sort(comparePriceRows);
2124|     const anchors = findAnchors(rows, actions, config);
2125|     const splitExDates = [...new Set(
2126|       actions.filter(isValidSplitAction)
2127|         .filter((action) => action.symbol === symbol)
2128|         .map((action) => action.exDate),
2129|     )].sort(compareText);
2130| 
2131|     let cluster: JumpAnchor[] = [];
2132|     const flushCluster = (nextAnchorIndex: number | undefined) => {
2133|       if (cluster.length === 0) return;
2134|       const firstPosition = anchors.indexOf(cluster[0]!);
2135|       const prevAnchorIndex = firstPosition > 0 ? anchors[firstPosition - 1]!.index : undefined;
2136|       const hypothesis = buildMergedHypothesis(
2137|         rows, cluster, prevAnchorIndex, nextAnchorIndex, config, droppedPrices, droppedActions,
2138|         unavailableFiles.actions, notProvidedFiles.actions === true,
2139|       );
2140|       if (hypothesis !== undefined) hypotheses.push(hypothesis);
2141|       cluster = [];
2142|     };
2143| 
2144|     for (let position = 0; position < anchors.length; position += 1) {
````

