## src/ui/ExportPanel.tsx (part 2/2)
SHA-256: 5db410f723d4bbfdc1ca22ef951375c0ac51eb5f5eab2d2a0cd9d76bd18c96ff
Bytes: 3600
Lines: 101
Part: 2/2, lines 90-101

````text
0090|             Download findings.csv
0091|           </button>
0092|           <p className="muted">
0093|             One row per finding for spreadsheet review. Evidence columns carry the
0094|             formula id, observed and expected values, and <code>file:row</code> source
0095|             references; formula-injection lead characters are neutralized.
0096|           </p>
0097|         </div>
0098|       </div>
0099|     </section>
0100|   );
0101| }
````

## src/ui/Findings.tsx
SHA-256: 89ef3efa99f7ea8b214ee3fb0b851b279f4838d0c1784519b13f23d73913d329
Bytes: 6007
Lines: 144

````text
0001| import { useEffect, useMemo, useState } from 'react';
0002| import {
0003|   AUDIT_STATUSES,
0004|   FINDING_CATEGORIES,
0005|   type AuditFinding,
0006| } from '../core/types';
0007| import { STATUS_COLORS } from './Timeline';
0008| 
0009| interface FindingsProps {
0010|   findings: AuditFinding[];
0011|   selectedFindingId: string | null;
0012|   onSelectFinding: (id: string) => void;
0013| }
0014| 
0015| /**
0016|  * Filter bar plus the selectable findings list. The detail view for the
0017|  * selected finding lives in EvidenceInspector (T011); this component only
0018|  * filters, lists, and reports the selection.
0019|  */
0020| const FINDINGS_PAGE_SIZE = 250;
0021| 
0022| export default function Findings({ findings, selectedFindingId, onSelectFinding }: FindingsProps) {
0023|   const [statusFilter, setStatusFilter] = useState<string>('ALL');
0024|   const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
0025|   const [symbolFilter, setSymbolFilter] = useState<string>('ALL');
0026|   const [search, setSearch] = useState<string>('');
0027|   const [expanded, setExpanded] = useState(false);
0028| 
0029|   const symbols = useMemo(
0030|     () => [...new Set(findings.map((f) => f.symbol).filter((s): s is string => s !== undefined))].sort(),
0031|     [findings],
0032|   );
0033| 
0034|   const visible = useMemo(() => {
0035|     const needle = search.trim().toLowerCase();
0036|     return findings.filter((finding) => {
0037|       if (statusFilter !== 'ALL' && finding.status !== statusFilter) return false;
0038|       if (categoryFilter !== 'ALL' && finding.category !== categoryFilter) return false;
0039|       if (symbolFilter !== 'ALL' && finding.symbol !== symbolFilter) return false;
0040|       if (needle !== '') {
0041|         const haystack = `${finding.id} ${finding.code ?? ''} ${finding.hypothesis}`.toLowerCase();
0042|         if (!haystack.includes(needle)) return false;
0043|       }
0044|       return true;
0045|     });
0046|   }, [findings, statusFilter, categoryFilter, symbolFilter, search]);
0047| 
0048|   // Render at most one page of rows: a 250k-bar audit yields thousands
0049|   // of findings, and painting every row delays the results view. The
0050|   // full list is one click away, and selecting a finding outside the
0051|   // rendered page (e.g. from the timeline) expands the list.
0052|   const rendered = expanded ? visible : visible.slice(0, FINDINGS_PAGE_SIZE);
0053|   useEffect(() => {
0054|     setExpanded(false);
0055|   }, [statusFilter, categoryFilter, symbolFilter, search, findings]);
0056|   useEffect(() => {
0057|     if (selectedFindingId === null || expanded) return;
0058|     const index = visible.findIndex((finding) => finding.id === selectedFindingId);
0059|     if (index >= FINDINGS_PAGE_SIZE) setExpanded(true);
0060|   }, [selectedFindingId, visible, expanded]);
0061| 
0062|   return (
0063|     <section className="card findings-card" aria-label="Findings">
0064|       <h2>Findings</h2>
0065|       <div className="filter-bar">
0066|         <label>
0067|           Status
0068|           <select value={statusFilter} data-testid="filter-status" onChange={(event) => setStatusFilter(event.target.value)}>
0069|             <option value="ALL">All statuses</option>
0070|             {AUDIT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
0071|           </select>
0072|         </label>
0073|         <label>
0074|           Category
0075|           <select value={categoryFilter} data-testid="filter-category" onChange={(event) => setCategoryFilter(event.target.value)}>
0076|             <option value="ALL">All categories</option>
0077|             {FINDING_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
0078|           </select>
0079|         </label>
0080|         <label>
0081|           Symbol
0082|           <select value={symbolFilter} data-testid="filter-symbol" onChange={(event) => setSymbolFilter(event.target.value)}>
0083|             <option value="ALL">All symbols</option>
0084|             {symbols.map((symbol) => <option key={symbol} value={symbol}>{symbol}</option>)}
0085|           </select>
0086|         </label>
0087|         <label>
0088|           Search
0089|           <input
0090|             type="search"
0091|             value={search}
0092|             placeholder="hypothesis or code"
0093|             data-testid="filter-search"
0094|             onChange={(event) => setSearch(event.target.value)}
0095|           />
0096|         </label>
0097|         {/* Fix-2 N-12: the count states rendered vs matching vs total,
0098|             so it never claims more rows are on screen than are. */}
0099|         <span className="muted" data-testid="findings-count">
0100|           Showing {rendered.length} of {visible.length} matching findings ({findings.length} total)
0101|         </span>
0102|       </div>
0103| 
0104|       <div className="findings-list">
0105|           {visible.length === 0 ? <p className="muted">No findings match these filters.</p> : null}
0106|           {rendered.map((finding) => (
0107|             <button
0108|               key={finding.id}
0109|               type="button"
0110|               className={finding.id === selectedFindingId ? 'finding-row finding-selected' : 'finding-row'}
0111|               data-testid={`finding-row-${finding.id}`}
0112|               data-category={finding.category}
0113|               data-status={finding.status}
0114|               onClick={() => onSelectFinding(finding.id)}
0115|             >
0116|               <span className="finding-row-head">
0117|                 <strong>{finding.id}</strong>
0118|                 <span className="status-badge" style={{ backgroundColor: STATUS_COLORS[finding.status] }}>
0119|                   {finding.status}
0120|                 </span>
0121|                 <span className="muted">
0122|                   {finding.category}
0123|                   {finding.code ? ` · ${finding.code}` : ''}
0124|                   {finding.symbol ? ` · ${finding.symbol}` : ''}
0125|                   {finding.eventDate ? ` · ${finding.eventDate}` : ''}
0126|                 </span>
0127|               </span>
0128|               <span className="finding-hypothesis">{finding.hypothesis}</span>
0129|             </button>
0130|           ))}
0131|           {!expanded && visible.length > rendered.length ? (
0132|             <button
0133|               type="button"
0134|               className="btn btn-secondary"
0135|               data-testid="show-all-findings"
0136|               onClick={() => setExpanded(true)}
0137|             >
0138|               Show all {visible.length} findings
0139|             </button>
0140|           ) : null}
0141|       </div>
0142|     </section>
0143|   );
0144| }
````

## src/ui/ImportWizard.tsx
SHA-256: f179bd834d56eb0b263c0c3890881ca96618d2c2c9b18f93e6eaa946742e0193
Bytes: 8767
Lines: 228

````text
0001| import type { Dispatch, SetStateAction } from 'react';
0002| import {
0003|   ACTION_FIELDS,
0004|   INTRADAY_FIELDS,
0005|   PRICE_FIELDS,
0006|   REQUIRED_PRICE_FIELDS,
0007|   type FileRole,
0008| } from '../core/types';
0009| import { HEADER_ALIASES, parseHeaderRecord } from '../io/csv';
0010| 
0011| export interface ImportedSlot {
0012|   file: File;
0013|   headers: string[];
0014|   /** Standard field -> chosen source header; absent means unmapped. */
0015|   mapping: Record<string, string>;
0016| }
0017| 
0018| export type ImportSlots = Partial<Record<FileRole, ImportedSlot>>;
0019| 
0020| const ROLE_FIELDS: Record<FileRole, readonly string[]> = {
0021|   prices: PRICE_FIELDS,
0022|   actions: ACTION_FIELDS,
0023|   intraday: INTRADAY_FIELDS,
0024| };
0025| 
0026| const ROLE_REQUIRED: Record<FileRole, readonly string[]> = {
0027|   prices: REQUIRED_PRICE_FIELDS,
0028|   actions: ['ex_date', 'action_type'],
0029|   intraday: ['session_date', 'timestamp', 'session', 'open', 'high', 'low', 'close', 'volume'],
0030| };
0031| 
0032| const ROLE_LABELS: Record<FileRole, { title: string; note: string }> = {
0033|   prices: { title: 'Daily prices', note: 'Required. One row per symbol per trading day.' },
0034|   actions: { title: 'Corporate actions', note: 'Optional. Splits and cash distributions with ex-dates.' },
0035|   intraday: { title: 'Intraday bars', note: 'Optional. Bars with explicit pre / regular / post session labels.' },
0036| };
0037| 
0038| function normalizeHeader(value: string): string {
0039|   const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
0040|   return Object.hasOwn(HEADER_ALIASES, normalized)
0041|     ? HEADER_ALIASES[normalized as keyof typeof HEADER_ALIASES]
0042|     : normalized;
0043| }
0044| 
0045| /**
0046|  * Header preview for the mapping UI. Uses the parser's own quote-aware
0047|  * header record (R-23) so quoted commas/newlines in headers preview
0048|  * exactly as they will parse.
0049|  */
0050| export function previewHeaders(text: string): string[] {
0051|   return parseHeaderRecord(text);
0052| }
0053| 
0054| export function suggestMapping(role: FileRole, headers: readonly string[]): Record<string, string> {
0055|   const mapping: Record<string, string> = {};
0056|   for (const field of ROLE_FIELDS[role]) {
0057|     const match = headers.find((header) => normalizeHeader(header) === field);
0058|     if (match !== undefined) mapping[field] = match;
0059|   }
0060|   return mapping;
0061| }
0062| 
0063| export async function slotFromFile(role: FileRole, file: File): Promise<ImportedSlot> {
0064|   const headers = previewHeaders(await file.text());
0065|   return { file, headers, mapping: suggestMapping(role, headers) };
0066| }
0067| 
0068| export function missingRequiredFields(
0069|   role: FileRole,
0070|   slot: ImportedSlot | undefined,
0071|   defaultSymbol: string,
0072| ): string[] {
0073|   if (!slot) return role === 'prices' ? ['prices file'] : [];
0074|   // '' is the explicit "do not read this column" sentinel (R-22); it
0075|   // counts as unmapped for required fields, exactly like an absent key.
0076|   const missing = ROLE_REQUIRED[role].filter(
0077|     (field) => slot.mapping[field] === undefined || slot.mapping[field] === '',
0078|   );
0079|   const symbol = slot.mapping.symbol;
0080|   if ((symbol === undefined || symbol === '') && defaultSymbol.trim() === '') missing.push('symbol');
0081|   return missing;
0082| }
0083| 
0084| interface ImportWizardProps {
0085|   slots: ImportSlots;
0086|   /** Functional updates only (R-21): merges into the latest slots. */
0087|   onSlotsChange: Dispatch<SetStateAction<ImportSlots>>;
0088|   loadingRoles: ReadonlySet<FileRole>;
0089|   /**
0090|    * Fix-2 N-10: the per-role load generation lives in App so the
0091|    * demo loader and manual selection share one sequence per role.
0092|    * beginLoad allocates a generation and marks the role loading;
0093|    * endLoad clears loading only for the current generation;
0094|    * invalidateLoad supersedes any in-flight read (slot removal).
0095|    */
0096|   beginLoad: (role: FileRole) => number;
0097|   isLoadCurrent: (role: FileRole, seq: number) => boolean;
0098|   endLoad: (role: FileRole, seq: number) => void;
0099|   invalidateLoad: (role: FileRole) => void;
0100|   defaultSymbol: string;
0101|   onDefaultSymbolChange: (value: string) => void;
0102|   onLoadDemo: () => void;
0103| }
0104| 
0105| export default function ImportWizard({
0106|   slots, onSlotsChange, loadingRoles,
0107|   beginLoad, isLoadCurrent, endLoad, invalidateLoad,
0108|   defaultSymbol, onDefaultSymbolChange, onLoadDemo,
0109| }: ImportWizardProps) {
0110|   const handleFile = async (role: FileRole, file: File | undefined) => {
0111|     if (!file) return;
0112|     const seq = beginLoad(role);
0113|     try {
0114|       const slot = await slotFromFile(role, file);
0115|       if (!isLoadCurrent(role, seq)) return;
0116|       onSlotsChange((previous) => ({ ...previous, [role]: slot }));
0117|     } finally {
0118|       endLoad(role, seq);
0119|     }
0120|   };
0121| 
0122|   const handleMapping = (role: FileRole, field: string, header: string) => {
0123|     // R-22: "(none)" records the '' sentinel so the parser knows the
0124|     // column must not be read, instead of deleting the key (which the
0125|     // parser would read as "auto-match by standard name").
0126|     onSlotsChange((previous) => {
0127|       const slot = previous[role];
0128|       if (!slot) return previous;
0129|       return { ...previous, [role]: { ...slot, mapping: { ...slot.mapping, [field]: header } } };
0130|     });
0131|   };
0132| 
0133|   const clearSlot = (role: FileRole) => {
0134|     invalidateLoad(role);
0135|     onSlotsChange((previous) => {
0136|       const next = { ...previous };
0137|       delete next[role];
0138|       return next;
0139|     });
0140|   };
0141| 
0142|   return (
0143|     <section className="card" aria-label="Import files">
0144|       <div className="card-head">
0145|         <h2>1. Import CSV files</h2>
0146|         <button type="button" className="btn btn-secondary" data-testid="load-demo" onClick={onLoadDemo}>
0147|           Load demo data
0148|         </button>
0149|       </div>
0150|       <p className="muted">
0151|         Files are read in this browser tab only. Nothing is uploaded, and the original bytes are
0152|         never modified — the report records each file&apos;s SHA-256 instead.
0153|       </p>
0154| 
0155|       {(Object.keys(ROLE_LABELS) as FileRole[]).map((role) => {
0156|         const slot = slots[role];
0157|         const missing = missingRequiredFields(role, slot, defaultSymbol);
0158|         return (
0159|           <div key={role} className="slot" data-testid={`slot-${role}`}>
0160|             <div className="slot-head">
0161|               <h3>
0162|                 {ROLE_LABELS[role].title}
0163|                 {role === 'prices' ? <span className="required-tag">required</span> : null}
0164|               </h3>
0165|               <input
0166|                 type="file"
0167|                 accept=".csv,text/csv"
0168|                 aria-label={`${ROLE_LABELS[role].title} CSV file`}
0169|                 data-testid={`file-${role}`}
0170|                 onChange={(event) => void handleFile(role, event.target.files?.[0])}
0171|               />
0172|             </div>
0173|             <p className="muted">{ROLE_LABELS[role].note}</p>
0174|             {loadingRoles.has(role) ? (
0175|               <p className="muted" data-testid={`slot-loading-${role}`}>Reading file…</p>
0176|             ) : null}
0177|             {slot ? (
0178|               <>
0179|                 <p className="file-meta">
0180|                   <strong>{slot.file.name}</strong>
0181|                   {' · '}{(slot.file.size / 1024).toFixed(1)} KB
0182|                   {' · '}{slot.headers.length} header columns
0183|                   {' '}
0184|                   <button type="button" className="btn-link" onClick={() => clearSlot(role)}>Remove</button>
0185|                 </p>
0186|                 <div className="mapping-grid">
0187|                   {ROLE_FIELDS[role].map((field) => {
0188|                     const isMissing = missing.includes(field);
0189|                     return (
0190|                       <label key={field} className={isMissing ? 'mapping-field mapping-missing' : 'mapping-field'}>
0191|                         <span>
0192|                           {field}
0193|                           {ROLE_REQUIRED[role].includes(field) || field === 'symbol' ? ' *' : ''}
0194|                         </span>
0195|                         <select
0196|                           value={slot.mapping[field] ?? ''}
0197|                           data-testid={`mapping-${role}-${field}`}
0198|                           onChange={(event) => handleMapping(role, field, event.target.value)}
0199|                         >
0200|                           <option value="">(none)</option>
0201|                           {slot.headers.map((header) => (
0202|                             <option key={header} value={header}>{header}</option>
0203|                           ))}
0204|                         </select>
0205|                         {isMissing ? <span className="field-error">required — map a column or set a default symbol</span> : null}
0206|                       </label>
0207|                     );
0208|                   })}
0209|                 </div>
0210|               </>
0211|             ) : null}
0212|           </div>
0213|         );
0214|       })}
0215| 
0216|       <label className="default-symbol">
0217|         <span>Default symbol (used when a file has no symbol column)</span>
0218|         <input
0219|           type="text"
0220|           value={defaultSymbol}
0221|           placeholder="e.g. SYNTH"
0222|           data-testid="default-symbol"
0223|           onChange={(event) => onDefaultSymbolChange(event.target.value)}
0224|         />
0225|       </label>
0226|     </section>
0227|   );
0228| }
````

## src/ui/Overview.tsx
SHA-256: 6ebfbbbe36ec9e7573bbfe178d8e197c6feba1ba4761fa97d1e6afa13d6295fb
Bytes: 3189
Lines: 82

````text
0001| import type { AuditReport, AuditStatus } from '../core/types';
0002| 
0003| export const STATUS_LABELS: Record<AuditStatus, string> = {
0004|   CONSISTENT: 'Consistent',
0005|   SUSPECTED_ANOMALY: 'Suspected anomaly',
0006|   CONFIRMED_INCONSISTENCY: 'Confirmed inconsistency',
0007|   INDETERMINATE: 'Indeterminate',
0008| };
0009| 
0010| export const STATUS_ORDER: AuditStatus[] = [
0011|   'CONSISTENT', 'SUSPECTED_ANOMALY', 'CONFIRMED_INCONSISTENCY', 'INDETERMINATE',
0012| ];
0013| 
0014| interface OverviewProps {
0015|   report: AuditReport;
0016|   symbolCount: number;
0017| }
0018| 
0019| export default function Overview({ report, symbolCount }: OverviewProps) {
0020|   const { config } = report;
0021|   return (
0022|     <section className="card" aria-label="Overview">
0023|       <h2>Audit overview</h2>
0024|       <p className="muted">
0025|         {report.findings.length} findings across {symbolCount} symbol{symbolCount === 1 ? '' : 's'}
0026|         {' · '}report {report.schemaVersion} · created {report.createdAt}
0027|       </p>
0028| 
0029|       <div className="status-cards">
0030|         {STATUS_ORDER.map((status) => (
0031|           <div key={status} className={`status-card status-${status.toLowerCase()}`}>
0032|             <span className="status-count">{report.summary[status]}</span>
0033|             <span className="status-name">{status}</span>
0034|             <span className="status-label">{STATUS_LABELS[status]}</span>
0035|           </div>
0036|         ))}
0037|       </div>
0038|       <p className="muted">
0039|         These are plain per-status counts. ActionAudit deliberately computes no aggregate score —
0040|         a single number would hide exactly the counter-evidence this report exists to show.
0041|       </p>
0042| 
0043|       <h3>Input manifest</h3>
0044|       <table className="data-table">
0045|         <thead>
0046|           <tr><th>Role</th><th>File</th><th>Rows</th><th>Bytes</th><th>SHA-256</th></tr>
0047|         </thead>
0048|         <tbody>
0049|           {report.inputManifest.map((entry) => (
0050|             <tr key={`${entry.role}-${entry.fileName}`} data-testid={`manifest-row-${entry.role}`}>
0051|               <td>{entry.role}</td>
0052|               <td>{entry.fileName}</td>
0053|               <td data-testid={`manifest-rowcount-${entry.role}`}>{entry.rowCount}</td>
0054|               <td>{entry.byteSize}</td>
0055|               <td><code title={entry.sha256}>{entry.sha256.slice(0, 12)}…</code></td>
0056|             </tr>
0057|           ))}
0058|         </tbody>
0059|       </table>
0060| 
0061|       <h3>Declared profile</h3>
0062|       <table className="data-table config-table">
0063|         <tbody>
0064|           <tr><th>Price basis</th><td>{config.priceBasis}</td><th>Volume basis</th><td>{config.volumeBasis}</td></tr>
0065|           <tr><th>Adj Close semantics</th><td>{config.adjCloseSemantics}</td><th>Dividends field semantics</th><td>{config.dividendsFieldSemantics}</td></tr>
0066|           <tr>
0067|             <th>Tolerances (%)</th>
0068|             <td colSpan={3}>
0069|               price {config.priceTolerancePct} · volume support {config.volumeSupportTolerancePct}
0070|               {' · '}session price {config.sessionPriceTolerancePct} · session volume {config.sessionVolumeTolerancePct}
0071|             </td>
0072|           </tr>
0073|         </tbody>
0074|       </table>
0075| 
0076|       <h3>Limitations</h3>
0077|       <ul className="limitations">
0078|         {report.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
0079|       </ul>
0080|     </section>
0081|   );
0082| }
````

## src/ui/ProfilePanel.tsx
SHA-256: a9874c00d6d48a7d97efbddb2c8cece89dee1b798d2112fa7c1bbcd3fd0f6c04
Bytes: 5096
Lines: 118

````text
0001| import {
0002|   ADJ_CLOSE_SEMANTICS,
0003|   DIVIDENDS_FIELD_SEMANTICS,
0004|   PRICE_BASES,
0005|   validateAuditConfigShape,
0006|   type AuditConfig,
0007| } from '../core/types';
0008| 
0009| interface ProfilePanelProps {
0010|   config: AuditConfig;
0011|   onChange: (config: AuditConfig) => void;
0012| }
0013| 
0014| const TOLERANCES: { field: keyof AuditConfig; label: string; note: string }[] = [
0015|   { field: 'priceTolerancePct', label: 'Split price tolerance (%)', note: 'Window-median price ratio vs candidate split ratio.' },
0016|   { field: 'volumeSupportTolerancePct', label: 'Volume support tolerance (%)', note: 'Volume is weak corroboration only; it can never confirm a split.' },
0017|   { field: 'sessionPriceTolerancePct', label: 'Session price tolerance (%)', note: 'Intraday aggregation vs daily OHLC.' },
0018|   { field: 'sessionVolumeTolerancePct', label: 'Session volume tolerance (%)', note: 'Intraday aggregation vs daily volume.' },
0019| ];
0020| 
0021| export default function ProfilePanel({ config, onChange }: ProfilePanelProps) {
0022|   const errors = validateAuditConfigShape(config);
0023| 
0024|   const setTolerance = (field: keyof AuditConfig, raw: string) => {
0025|     onChange({ ...config, [field]: raw === '' ? Number.NaN : Number(raw) });
0026|   };
0027| 
0028|   return (
0029|     <section className="card" aria-label="Data profile">
0030|       <h2>2. Declare the data profile</h2>
0031|       <p className="muted">
0032|         Conclusions are only as strong as these declarations. Leaving a basis as UNKNOWN is safe:
0033|         the audit then reports what it observed but never judges a check CONSISTENT on that basis —
0034|         unknown semantics stay INDETERMINATE rather than being guessed.
0035|       </p>
0036| 
0037|       <div className="profile-grid">
0038|         <label className="mapping-field">
0039|           <span>Price basis (are historical prices split-adjusted?)</span>
0040|           <select
0041|             value={config.priceBasis}
0042|             data-testid="price-basis"
0043|             onChange={(event) => onChange({ ...config, priceBasis: event.target.value as AuditConfig['priceBasis'] })}
0044|           >
0045|             {PRICE_BASES.map((basis) => <option key={basis} value={basis}>{basis}</option>)}
0046|           </select>
0047|         </label>
0048|         <label className="mapping-field">
0049|           <span>Volume basis (is historical volume split-adjusted?)</span>
0050|           <select
0051|             value={config.volumeBasis}
0052|             data-testid="volume-basis"
0053|             onChange={(event) => onChange({ ...config, volumeBasis: event.target.value as AuditConfig['volumeBasis'] })}
0054|           >
0055|             {PRICE_BASES.map((basis) => <option key={basis} value={basis}>{basis}</option>)}
0056|           </select>
0057|         </label>
0058|         <label className="mapping-field">
0059|           <span>Adj Close semantics</span>
0060|           <select
0061|             value={config.adjCloseSemantics}
0062|             data-testid="adj-close-semantics"
0063|             onChange={(event) => onChange({ ...config, adjCloseSemantics: event.target.value as AuditConfig['adjCloseSemantics'] })}
0064|           >
0065|             {ADJ_CLOSE_SEMANTICS.map((value) => <option key={value} value={value}>{value}</option>)}
0066|           </select>
0067|         </label>
0068|         <label className="mapping-field">
0069|           <span>Dividends field semantics</span>
0070|           <select
0071|             value={config.dividendsFieldSemantics}
0072|             data-testid="dividends-semantics"
0073|             onChange={(event) => onChange({ ...config, dividendsFieldSemantics: event.target.value as AuditConfig['dividendsFieldSemantics'] })}
0074|           >
0075|             {DIVIDENDS_FIELD_SEMANTICS.map((value) => <option key={value} value={value}>{value}</option>)}
0076|           </select>
0077|           <span className="field-note">
0078|             cash_dividend records transcribe your source Dividends field as-is. Choose
0079|             INCLUDES_CAPITAL_GAINS when that field already contains capital-gain distributions —
0080|             the audit then subtracts the separately listed capital gains to derive the ordinary
0081|             amount instead of counting them twice.
0082|           </span>
0083|         </label>
0084|       </div>
0085| 
0086|       <h3>Tolerances</h3>
0087|       <p className="muted">Heuristic defaults for synthetic validation, not industry standards. Tolerances only mark support; they never upgrade a finding.</p>
0088|       <div className="profile-grid">
0089|         {TOLERANCES.map(({ field, label, note }) => {
0090|           const value = config[field] as number;
0091|           return (
0092|             <label key={field} className="mapping-field">
0093|               <span>{label}</span>
0094|               <input
0095|                 type="number"
0096|                 step="0.1"
0097|                 min="0"
0098|                 value={Number.isNaN(value) ? '' : value}
0099|                 data-testid={`tolerance-${field}`}
0100|                 onChange={(event) => setTolerance(field, event.target.value)}
0101|               />
0102|               <span className="field-note">{note}</span>
0103|             </label>
0104|           );
0105|         })}
0106|       </div>
0107| 
0108|       {errors.length > 0 ? (
0109|         <div className="error-box" role="alert">
0110|           <strong>Profile is not runnable yet:</strong>
0111|           <ul>
0112|             {errors.map((error) => <li key={error}>{error}</li>)}
0113|           </ul>
0114|         </div>
0115|       ) : null}
0116|     </section>
0117|   );
0118| }
````

## src/ui/Timeline.tsx
SHA-256: 99ec9850593988ef8b6f50344ce657a31f56251f929e63cc570b019a4356808e
Bytes: 12763
Lines: 306

````text
0001| import { useEffect, useMemo, useState } from 'react';
0002| import type { AuditFinding, AuditStatus } from '../core/types';
0003| import type { TimelineSeries } from '../worker/protocol';
0004| 
0005| export const STATUS_COLORS: Record<AuditStatus, string> = {
0006|   CONSISTENT: '#1a7f37',
0007|   SUSPECTED_ANOMALY: '#b45309',
0008|   CONFIRMED_INCONSISTENCY: '#b91c1c',
0009|   INDETERMINATE: '#6b7280',
0010| };
0011| 
0012| const EVENT_CATEGORIES = new Set(['SPLIT', 'DISTRIBUTION', 'SESSION']);
0013| const MAX_DRAWN_POINTS = 2000;
0014| 
0015| const WIDTH = 960;
0016| const MARGIN = { left: 72, right: 16, top: 30 };
0017| const PRICE_HEIGHT = 230;
0018| const VOLUME_HEIGHT = 84;
0019| const AXIS_HEIGHT = 34;
0020| const HEIGHT = MARGIN.top + PRICE_HEIGHT + 18 + VOLUME_HEIGHT + AXIS_HEIGHT;
0021| 
0022| interface NumericPoint {
0023|   date: string;
0024|   time: number;
0025|   close: number;
0026|   adjClose?: number;
0027|   volume: number;
0028| }
0029| 
0030| function toNumericPoints(series: TimelineSeries): NumericPoint[] {
0031|   const volumeByDate = new Map(series.volumes.map((v) => [v.date, Number(v.volume)]));
0032|   return series.points.map((point) => ({
0033|     date: point.date,
0034|     time: Date.parse(`${point.date}T00:00:00Z`),
0035|     close: Number(point.close),
0036|     adjClose: point.adjClose !== undefined ? Number(point.adjClose) : undefined,
0037|     volume: volumeByDate.get(point.date) ?? 0,
0038|   }));
0039| }
0040| 
0041| function downsample(points: NumericPoint[]): NumericPoint[] {
0042|   if (points.length <= MAX_DRAWN_POINTS) return points;
0043|   const stride = Math.ceil(points.length / MAX_DRAWN_POINTS);
0044|   const sampled = points.filter((_, index) => index % stride === 0);
0045|   const last = points[points.length - 1];
0046|   if (last && sampled[sampled.length - 1] !== last) sampled.push(last);
0047|   return sampled;
0048| }
0049| 
0050| function nearestPoint(points: readonly NumericPoint[], time: number): NumericPoint | undefined {
0051|   let best: NumericPoint | undefined;
0052|   let bestDistance = Number.POSITIVE_INFINITY;
0053|   for (const point of points) {
0054|     const distance = Math.abs(point.time - time);
0055|     if (distance < bestDistance) {
0056|       bestDistance = distance;
0057|       best = point;
0058|     }
0059|   }
0060|   return best;
0061| }
0062| 
0063| interface TimelineProps {
0064|   timeline: TimelineSeries[];
0065|   findings: AuditFinding[];
0066|   selectedFindingId: string | null;
0067|   onSelectFinding: (id: string) => void;
0068| }
0069| 
0070| export default function Timeline({ timeline, findings, selectedFindingId, onSelectFinding }: TimelineProps) {
0071|   const [symbol, setSymbol] = useState<string>('');
0072|   const series = useMemo(
0073|     () => timeline.find((entry) => entry.symbol === symbol) ?? timeline[0],
0074|     [timeline, symbol],
0075|   );
0076| 
0077|   useEffect(() => {
0078|     if (series && series.symbol !== symbol) setSymbol(series.symbol);
0079|   }, [series, symbol]);
0080| 
0081|   const points = useMemo(() => (series ? toNumericPoints(series) : []), [series]);
0082|   const drawn = useMemo(() => downsample(points), [points]);
0083|   const hasAdjClose = points.some((point) => point.adjClose !== undefined);
0084| 
0085|   const markers = useMemo(() => {
0086|     if (!series) return [];
0087|     return findings
0088|       .filter((finding) => EVENT_CATEGORIES.has(finding.category)
0089|         && finding.eventDate !== undefined
0090|         && (finding.symbol === undefined || finding.symbol === series.symbol))
0091|       .map((finding) => ({
0092|         finding,
0093|         time: Date.parse(`${finding.eventDate}T00:00:00Z`),
0094|         anchor: nearestPoint(points, Date.parse(`${finding.eventDate}T00:00:00Z`)),
0095|       }))
0096|       .filter((marker) => Number.isFinite(marker.time) && marker.anchor !== undefined);
0097|   }, [findings, points, series]);
0098| 
0099|   if (!series || points.length === 0) {
0100|     return (
0101|       <section className="card" aria-label="Timeline">
0102|         <h2>Evidence timeline</h2>
0103|         <p className="muted">No parsed price rows to draw. Check the VALIDATION findings below for what blocked parsing.</p>
0104|       </section>
0105|     );
0106|   }
0107| 
0108|   const plotWidth = WIDTH - MARGIN.left - MARGIN.right;
0109|   // Reduce, not spread: 100k points would overflow the argument stack.
0110|   const minTime = points.reduce((min, p) => Math.min(min, p.time), Number.POSITIVE_INFINITY);
0111|   const maxTime = points.reduce((max, p) => Math.max(max, p.time), Number.NEGATIVE_INFINITY);
0112|   const timeSpan = maxTime - minTime || 1;
0113|   const x = (time: number) => MARGIN.left + ((time - minTime) / timeSpan) * plotWidth;
0114| 
0115|   const priceValues = drawn.flatMap((p) => (p.adjClose !== undefined ? [p.close, p.adjClose] : [p.close]));
0116|   let minPrice = Math.min(...priceValues);
0117|   let maxPrice = Math.max(...priceValues);
0118|   if (minPrice === maxPrice) {
0119|     minPrice *= 0.95;
0120|     maxPrice *= 1.05;
0121|   }
0122|   const pad = (maxPrice - minPrice) * 0.06;
0123|   minPrice -= pad;
0124|   maxPrice += pad;
0125|   const yPrice = (value: number) => MARGIN.top + (1 - (value - minPrice) / (maxPrice - minPrice)) * PRICE_HEIGHT;
0126| 
0127|   const volumeTop = MARGIN.top + PRICE_HEIGHT + 18;
0128|   const maxVolume = Math.max(...drawn.map((p) => p.volume), 1);
0129|   const barWidth = Math.max(1, Math.min(18, (plotWidth / Math.max(drawn.length, 1)) * 0.7));
0130| 
0131|   const line = (pick: (p: NumericPoint) => number | undefined) => drawn
0132|     .map((point) => {
0133|       const value = pick(point);
0134|       return value === undefined ? null : `${x(point.time).toFixed(1)},${yPrice(value).toFixed(1)}`;
0135|     })
0136|     .filter((pair): pair is string => pair !== null)
0137|     .join(' ');
0138| 
0139|   // X-axis labels: the first and last trading days plus every event-marker
0140|   // date (T010 P3 observation: a marker date must appear in the tick labels
0141|   // so the event can be located on the axis). Candidates are accepted in
0142|   // priority order — event dates first, then the edges, then the midpoint —
0143|   // subject to a minimum pixel gap so labels never overlap.
0144|   const xTicks = (() => {
0145|     const candidates: { date: string; time: number; priority: number }[] = [];
0146|     const seen = new Set<string>();
0147|     const add = (date: string, time: number, priority: number) => {
0148|       if (seen.has(date)) return;
0149|       seen.add(date);
0150|       candidates.push({ date, time, priority });
0151|     };
0152|     for (const marker of markers) {
0153|       if (marker.finding.eventDate !== undefined && marker.anchor) {
0154|         // R-15: the tick sits at the nearest trading point (where the
0155|         // marker is drawn) but is labelled with the declared event date,
0156|         // so a non-trading-day ex-date never loses its marker or label.
0157|         add(marker.finding.eventDate, marker.anchor.time, 0);
0158|       }
0159|     }
0160|     const first = points[0];
0161|     const last = points[points.length - 1];
0162|     const middle = points[Math.floor((points.length - 1) / 2)];
0163|     if (first) add(first.date, first.time, 1);
0164|     if (last) add(last.date, last.time, 1);
0165|     if (middle) add(middle.date, middle.time, 2);
0166| 
0167|     const MIN_LABEL_GAP_PX = 86;
0168|     const accepted: { date: string; time: number }[] = [];
0169|     for (const candidate of [...candidates].sort((a, b) => a.priority - b.priority)) {
0170|       const candidateX = x(candidate.time);
0171|       if (accepted.every((other) => Math.abs(x(other.time) - candidateX) >= MIN_LABEL_GAP_PX)) {
0172|         accepted.push({ date: candidate.date, time: candidate.time });
0173|       }
0174|     }
0175|     return accepted.sort((a, b) => a.time - b.time);
0176|   })();
0177|   const yTicks = [minPrice, (minPrice + maxPrice) / 2, maxPrice];
0178| 
0179|   return (
0180|     <section className="card" aria-label="Timeline">
0181|       <div className="card-head">
0182|         <h2>Evidence timeline</h2>
0183|         {timeline.length > 1 ? (
0184|           <label className="symbol-select">
0185|             Symbol
0186|             <select value={series.symbol} data-testid="timeline-symbol" onChange={(event) => setSymbol(event.target.value)}>
0187|               {timeline.map((entry) => <option key={entry.symbol} value={entry.symbol}>{entry.symbol}</option>)}
0188|             </select>
0189|           </label>
0190|         ) : (
0191|           <span className="muted">{series.symbol} · {points.length} trading days</span>
0192|         )}
0193|       </div>
0194| 
0195|       <div className="legend">
0196|         <span><span className="legend-swatch legend-close" /> Close</span>
0197|         {hasAdjClose ? <span><span className="legend-swatch legend-adj" /> Adj Close</span> : null}
0198|         <span><span className="legend-swatch legend-volume" /> Volume</span>
0199|         <span className="muted">Vertical markers are dated findings; click one to inspect its evidence.</span>
0200|       </div>
0201| 
0202|       <svg
0203|         className="timeline-chart"
0204|         data-testid="timeline-chart"
0205|         viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
0206|         role="img"
0207|         aria-label={`Close${hasAdjClose ? ' and Adj Close' : ''} price chart with volume bars for ${series.symbol}`}
0208|       >
0209|         {/* price grid + y ticks */}
0210|         {yTicks.map((tick) => (
0211|           <g key={tick}>
0212|             <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={yPrice(tick)} y2={yPrice(tick)} className="grid-line" />
0213|             <text x={MARGIN.left - 8} y={yPrice(tick) + 4} textAnchor="end" className="axis-label">{tick.toFixed(2)}</text>
0214|           </g>
0215|         ))}
0216|         <text x={MARGIN.left - 8} y={16} textAnchor="end" className="axis-title">Price</text>
0217| 
0218|         {/* volume bars */}
0219|         {drawn.map((point) => {
0220|           const height = (point.volume / maxVolume) * VOLUME_HEIGHT;
0221|           return (
0222|             <rect
0223|               key={`v-${point.date}`}
0224|               x={x(point.time) - barWidth / 2}
0225|               y={volumeTop + VOLUME_HEIGHT - height}
0226|               width={barWidth}
0227|               height={height}
0228|               className="volume-bar"
0229|             />
0230|           );
0231|         })}
0232|         <text x={MARGIN.left - 8} y={volumeTop + 10} textAnchor="end" className="axis-title">Volume</text>
0233|         <text x={MARGIN.left - 8} y={volumeTop + VOLUME_HEIGHT} textAnchor="end" className="axis-label">
0234|           {maxVolume.toLocaleString('en-US')}
0235|         </text>
0236| 
0237|         {/* price lines */}
0238|         <polyline points={line((p) => p.close)} className="close-line" fill="none" />
0239|         {hasAdjClose ? <polyline points={line((p) => p.adjClose)} className="adj-line" fill="none" /> : null}
0240|         {drawn.length <= 60 ? drawn.map((point) => (
0241|           <circle key={`p-${point.date}`} cx={x(point.time)} cy={yPrice(point.close)} r={2.5} className="close-dot" />
0242|         )) : null}
0243| 
0244|         {/* event markers */}
0245|         {markers.map(({ finding, anchor }) => {
0246|           if (!anchor) return null;
0247|           const selected = finding.id === selectedFindingId;
0248|           const color = STATUS_COLORS[finding.status];
0249|           // R-15: draw at the nearest trading point so a non-trading-day
0250|           // event date (e.g. a Saturday ex-date) still lands on the chart.
0251|           const markerX = x(anchor.time);
0252|           return (
0253|             <g
0254|               key={finding.id}
0255|               className="event-marker"
0256|               data-testid={`marker-${finding.id}`}
0257|               onClick={() => onSelectFinding(finding.id)}
0258|             >
0259|               <title>{`${finding.id} · ${finding.category} · ${finding.eventDate} · ${finding.status}`}</title>
0260|               <line
0261|                 x1={markerX} x2={markerX}
0262|                 y1={MARGIN.top} y2={volumeTop + VOLUME_HEIGHT}
0263|                 stroke={color}
0264|                 strokeWidth={selected ? 2.5 : 1.2}
0265|                 strokeDasharray={selected ? undefined : '4 3'}
0266|                 opacity={selected ? 1 : 0.75}
0267|               />
0268|               <circle
0269|                 cx={markerX} cy={yPrice(anchor.close)}
0270|                 r={selected ? 7 : 5}
0271|                 fill={color}
0272|                 stroke="#ffffff"
0273|                 strokeWidth={selected ? 2.5 : 1.5}
0274|               />
0275|               {selected ? (
0276|                 <text x={markerX} y={MARGIN.top - 2} textAnchor="middle" className="marker-label" fill={color}>
0277|                   {finding.id}
0278|                 </text>
0279|               ) : null}
0280|             </g>
0281|           );
0282|         })}
0283| 
0284|         {/* x axis: real calendar dates */}
0285|         <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={volumeTop + VOLUME_HEIGHT} y2={volumeTop + VOLUME_HEIGHT} className="axis-line" />
0286|         {xTicks.map((tick) => {
0287|           const tickX = x(tick.time);
0288|           // Edge ticks anchor inward so the full YYYY-MM-DD label stays on-canvas.
0289|           const anchor = tickX < MARGIN.left + 40 ? 'start' : tickX > WIDTH - MARGIN.right - 40 ? 'end' : 'middle';
0290|           const labelX = anchor === 'start' ? MARGIN.left : anchor === 'end' ? WIDTH - MARGIN.right : tickX;
0291|           return (
0292|             <g key={tick.date}>
0293|               <line x1={tickX} x2={tickX} y1={volumeTop + VOLUME_HEIGHT} y2={volumeTop + VOLUME_HEIGHT + 5} className="axis-line" />
0294|               <text x={labelX} y={volumeTop + VOLUME_HEIGHT + 20} textAnchor={anchor} className="axis-label" data-x-tick={tick.date}>
0295|                 {tick.date}
0296|               </text>
0297|             </g>
0298|           );
0299|         })}
0300|       </svg>
0301|       {points.length > MAX_DRAWN_POINTS ? (
0302|         <p className="muted">Line drawn from a {drawn.length}-point sample of {points.length} rows; markers sit at the trading day nearest each event date.</p>
0303|       ) : null}
0304|     </section>
0305|   );
0306| }
````

## src/ui/styles.css
SHA-256: 4dfac0fef4999bae37402a1f78ad967d36975592e358fe537976058bdfaad78f
Bytes: 9702
Lines: 608

````text
0001| :root {
0002|   font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
0003|   line-height: 1.5;
0004|   color: #172432;
0005|   background: #f4f6f8;
0006|   --ink: #172432;
0007|   --muted: #55636f;
0008|   --border: #d5dce3;
0009|   --card: #ffffff;
0010|   --accent: #1d4ed8;
0011|   --accent-dark: #1e40af;
0012|   --error: #b91c1c;
0013|   --error-bg: #fdf2f2;
0014|   --consistent: #1a7f37;
0015|   --suspected: #b45309;
0016|   --confirmed: #b91c1c;
0017|   --indeterminate: #6b7280;
0018| }
0019| 
0020| * {
0021|   box-sizing: border-box;
0022| }
0023| 
0024| body {
0025|   margin: 0;
0026| }
0027| 
0028| .app {
0029|   max-width: 80rem;
0030|   margin-inline: auto;
0031|   padding: 1.5rem 1.25rem 3rem;
0032| }
0033| 
0034| .app-header h1 {
0035|   margin: 0;
0036|   font-size: 2rem;
0037|   letter-spacing: -0.01em;
0038| }
0039| 
0040| .tagline {
0041|   color: var(--muted);
0042|   max-width: 52rem;
0043|   margin: 0.35rem 0 1rem;
0044| }
0045| 
0046| .stage-steps {
0047|   display: flex;
0048|   gap: 0.5rem;
0049|   list-style: none;
0050|   margin: 0 0 1.25rem;
0051|   padding: 0;
0052|   flex-wrap: wrap;
0053| }
0054| 
0055| .step {
0056|   padding: 0.3rem 0.8rem;
0057|   border: 1px solid var(--border);
0058|   border-radius: 999px;
0059|   background: var(--card);
0060|   color: var(--muted);
0061|   font-size: 0.9rem;
0062| }
0063| 
0064| .step-active {
0065|   background: var(--accent);
0066|   border-color: var(--accent);
0067|   color: #ffffff;
0068|   font-weight: 600;
0069| }
0070| 
0071| .card {
0072|   background: var(--card);
0073|   border: 1px solid var(--border);
0074|   border-radius: 0.75rem;
0075|   padding: 1.25rem 1.5rem;
0076|   margin-bottom: 1.25rem;
0077|   box-shadow: 0 1px 2px rgba(23, 36, 50, 0.05);
0078| }
0079| 
0080| .card h2 {
0081|   margin-top: 0;
0082|   font-size: 1.3rem;
0083| }
0084| 
0085| .card h3 {
0086|   margin-bottom: 0.4rem;
0087| }
0088| 
0089| .card-head {
0090|   display: flex;
0091|   justify-content: space-between;
0092|   align-items: center;
0093|   gap: 1rem;
0094|   flex-wrap: wrap;
0095| }
0096| 
0097| .card-head h2 {
0098|   margin: 0;
0099| }
0100| 
0101| .muted {
0102|   color: var(--muted);
0103| }
0104| 
0105| .btn {
0106|   font: inherit;
0107|   border-radius: 0.5rem;
0108|   padding: 0.55rem 1.1rem;
0109|   cursor: pointer;
0110|   border: 1px solid transparent;
0111| }
0112| 
0113| .btn-primary {
0114|   background: var(--accent);
0115|   color: #ffffff;
0116|   font-weight: 600;
0117| }
0118| 
0119| .btn-primary:hover:not(:disabled) {
0120|   background: var(--accent-dark);
0121| }
0122| 
0123| .btn-secondary {
0124|   background: #ffffff;
0125|   border-color: var(--border);
0126|   color: var(--ink);
0127| }
0128| 
0129| .btn-secondary:hover {
0130|   border-color: var(--accent);
0131|   color: var(--accent-dark);
0132| }
0133| 
0134| .btn:disabled {
0135|   opacity: 0.5;
0136|   cursor: not-allowed;
0137| }
0138| 
0139| .btn-link {
0140|   font: inherit;
0141|   background: none;
0142|   border: none;
0143|   color: var(--accent);
0144|   cursor: pointer;
0145|   padding: 0;
0146|   text-decoration: underline;
0147| }
0148| 
0149| .actions-bar {
0150|   display: flex;
0151|   gap: 0.75rem;
0152|   align-items: center;
0153|   flex-wrap: wrap;
0154|   margin-bottom: 1.25rem;
0155| }
0156| 
0157| .error-box {
0158|   background: var(--error-bg);
0159|   border: 1px solid var(--error);
0160|   color: var(--error);
0161|   border-radius: 0.5rem;
0162|   padding: 0.75rem 1rem;
0163|   margin-bottom: 1.25rem;
0164| }
0165| 
0166| .slot {
0167|   border-top: 1px solid var(--border);
0168|   padding: 1rem 0;
0169| }
0170| 
0171| .slot-head {
0172|   display: flex;
0173|   justify-content: space-between;
0174|   align-items: center;
0175|   gap: 1rem;
0176|   flex-wrap: wrap;
0177| }
0178| 
0179| .slot-head h3 {
0180|   margin: 0;
0181| }
0182| 
0183| .required-tag {
0184|   margin-left: 0.5rem;
0185|   font-size: 0.75rem;
0186|   font-weight: 600;
0187|   color: var(--error);
0188|   text-transform: uppercase;
0189|   letter-spacing: 0.04em;
0190| }
0191| 
0192| .file-meta {
0193|   margin: 0.5rem 0;
0194| }
0195| 
0196| .mapping-grid,
0197| .profile-grid {
0198|   display: grid;
0199|   grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
0200|   gap: 0.75rem 1rem;
0201|   margin-top: 0.5rem;
0202| }
0203| 
0204| .mapping-field {
0205|   display: flex;
0206|   flex-direction: column;
0207|   gap: 0.25rem;
0208|   font-size: 0.92rem;
0209| }
0210| 
0211| .mapping-field select,
0212| .mapping-field input,
0213| .default-symbol input,
0214| .filter-bar select,
0215| .filter-bar input,
0216| .symbol-select select {
0217|   font: inherit;
0218|   padding: 0.4rem 0.5rem;
0219|   border: 1px solid var(--border);
0220|   border-radius: 0.375rem;
0221|   background: #ffffff;
0222|   color: var(--ink);
0223| }
0224| 
0225| .mapping-missing select {
0226|   border-color: var(--error);
0227|   outline: 1px solid var(--error);
0228| }
0229| 
0230| .field-error {
0231|   color: var(--error);
0232|   font-size: 0.82rem;
0233| }
0234| 
0235| .field-note {
0236|   color: var(--muted);
0237|   font-size: 0.82rem;
0238| }
0239| 
0240| .default-symbol {
0241|   display: flex;
0242|   flex-direction: column;
0243|   gap: 0.25rem;
0244|   max-width: 22rem;
0245|   margin-top: 1rem;
0246|   font-size: 0.92rem;
0247| }
0248| 
0249| .progress-track {
0250|   height: 0.75rem;
0251|   background: #e5eaef;
0252|   border-radius: 999px;
0253|   overflow: hidden;
0254|   margin: 1rem 0 0.5rem;
0255| }
0256| 
0257| .progress-fill {
0258|   height: 100%;
0259|   background: var(--accent);
0260|   transition: width 0.25s ease;
0261| }
0262| 
0263| .status-cards {
0264|   display: grid;
0265|   grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
0266|   gap: 0.75rem;
0267|   margin: 1rem 0;
0268| }
0269| 
0270| .status-card {
0271|   border: 1px solid var(--border);
0272|   border-top: 0.35rem solid var(--indeterminate);
0273|   border-radius: 0.5rem;
0274|   padding: 0.75rem 1rem;
0275|   display: flex;
0276|   flex-direction: column;
0277|   gap: 0.1rem;
0278| }
0279| 
0280| .status-consistent { border-top-color: var(--consistent); }
0281| .status-suspected_anomaly { border-top-color: var(--suspected); }
0282| .status-confirmed_inconsistency { border-top-color: var(--confirmed); }
0283| .status-indeterminate { border-top-color: var(--indeterminate); }
0284| 
0285| .status-count {
0286|   font-size: 1.9rem;
0287|   font-weight: 700;
0288|   line-height: 1.1;
0289| }
0290| 
0291| .status-name {
0292|   font-weight: 600;
0293|   font-size: 0.85rem;
0294|   letter-spacing: 0.02em;
0295| }
0296| 
0297| .status-label {
0298|   color: var(--muted);
0299|   font-size: 0.85rem;
0300| }
0301| 
0302| .data-table {
0303|   width: 100%;
0304|   border-collapse: collapse;
0305|   margin: 0.5rem 0 1rem;
0306|   font-size: 0.93rem;
0307| }
0308| 
0309| .data-table th,
0310| .data-table td {
0311|   border: 1px solid var(--border);
0312|   padding: 0.45rem 0.6rem;
0313|   text-align: left;
0314|   vertical-align: top;
0315| }
0316| 
0317| .data-table thead th {
0318|   background: #eef2f6;
0319| }
0320| 
0321| .config-table th {
0322|   background: #eef2f6;
0323|   width: 14rem;
0324| }
0325| 
0326| .limitations {
0327|   margin: 0.25rem 0;
0328|   padding-left: 1.25rem;
0329| }
0330| 
0331| .legend {
0332|   display: flex;
0333|   gap: 1.25rem;
0334|   flex-wrap: wrap;
0335|   align-items: center;
0336|   margin: 0.75rem 0 0.25rem;
0337|   font-size: 0.92rem;
0338| }
0339| 
0340| .legend-swatch {
0341|   display: inline-block;
0342|   width: 1.4rem;
0343|   height: 0.3rem;
0344|   border-radius: 0.15rem;
0345|   vertical-align: middle;
0346|   margin-right: 0.35rem;
0347| }
0348| 
0349| .legend-close { background: #1d4ed8; }
0350| .legend-adj { background: #0f766e; }
0351| .legend-volume { background: #9db8d6; height: 0.7rem; }
0352| 
0353| .symbol-select {
0354|   display: flex;
0355|   gap: 0.5rem;
0356|   align-items: center;
0357| }
0358| 
0359| .timeline-chart {
0360|   width: 100%;
0361|   height: auto;
0362|   display: block;
0363| }
0364| 
0365| .grid-line {
0366|   stroke: #e3e9ef;
0367|   stroke-width: 1;
0368| }
0369| 
0370| .axis-line {
0371|   stroke: #b7c2cd;
0372|   stroke-width: 1;
0373| }
0374| 
0375| .axis-label {
0376|   font-size: 12px;
0377|   fill: var(--muted);
0378| }
0379| 
0380| .axis-title {
0381|   font-size: 12px;
0382|   font-weight: 600;
0383|   fill: var(--ink);
0384| }
0385| 
0386| .close-line {
0387|   stroke: #1d4ed8;
0388|   stroke-width: 2;
0389| }
0390| 
0391| .adj-line {
0392|   stroke: #0f766e;
0393|   stroke-width: 2;
0394|   stroke-dasharray: 6 3;
0395| }
0396| 
0397| .close-dot {
0398|   fill: #1d4ed8;
0399| }
0400| 
0401| .volume-bar {
0402|   fill: #9db8d6;
0403| }
0404| 
0405| .event-marker {
0406|   cursor: pointer;
0407| }
0408| 
0409| .marker-label {
0410|   font-size: 12px;
0411|   font-weight: 700;
0412| }
0413| 
0414| .filter-bar {
0415|   display: flex;
0416|   gap: 1rem;
0417|   flex-wrap: wrap;
0418|   align-items: end;
0419|   margin-bottom: 1rem;
0420| }
0421| 
0422| .filter-bar label {
0423|   display: flex;
0424|   flex-direction: column;
0425|   gap: 0.25rem;
0426|   font-size: 0.9rem;
0427| }
0428| 
0429| .findings-layout {
0430|   display: grid;
0431|   grid-template-columns: minmax(20rem, 5fr) 7fr;
0432|   gap: 1.25rem;
0433|   align-items: start;
0434| }
0435| 
0436| @media (max-width: 60rem) {
0437|   .findings-layout {
0438|     grid-template-columns: 1fr;
0439|   }
0440| }
0441| 
0442| .findings-list {
0443|   display: flex;
0444|   flex-direction: column;
0445|   gap: 0.5rem;
0446|   max-height: 42rem;
0447|   overflow-y: auto;
0448|   padding-right: 0.25rem;
0449| }
0450| 
0451| .finding-row {
0452|   font: inherit;
0453|   text-align: left;
0454|   background: #ffffff;
0455|   border: 1px solid var(--border);
0456|   border-radius: 0.5rem;
0457|   padding: 0.6rem 0.75rem;
0458|   cursor: pointer;
0459|   display: flex;
0460|   flex-direction: column;
0461|   gap: 0.3rem;
0462| }
0463| 
0464| .finding-row:hover {
0465|   border-color: var(--accent);
0466| }
0467| 
0468| .finding-selected {
0469|   border-color: var(--accent);
0470|   box-shadow: 0 0 0 1px var(--accent);
0471|   background: #eff4ff;
0472| }
0473| 
0474| .finding-row-head {
0475|   display: flex;
0476|   gap: 0.5rem;
0477|   align-items: center;
0478|   flex-wrap: wrap;
0479|   font-size: 0.88rem;
0480| }
0481| 
0482| .finding-hypothesis {
0483|   font-size: 0.9rem;
0484|   color: var(--ink);
0485|   display: -webkit-box;
0486|   -webkit-line-clamp: 2;
0487|   -webkit-box-orient: vertical;
0488|   overflow: hidden;
0489| }
0490| 
0491| .status-badge {
0492|   color: #ffffff;
0493|   font-size: 0.72rem;
0494|   font-weight: 700;
0495|   letter-spacing: 0.03em;
0496|   padding: 0.15rem 0.5rem;
0497|   border-radius: 999px;
0498|   white-space: nowrap;
0499| }
0500| 
0501| .finding-detail {
0502|   border: 1px solid var(--border);
0503|   border-radius: 0.5rem;
0504|   padding: 1rem 1.25rem;
0505|   background: #fbfcfd;
0506| }
0507| 
0508| .finding-detail h3 {
0509|   margin-top: 0;
0510|   display: flex;
0511|   gap: 0.6rem;
0512|   align-items: center;
0513|   flex-wrap: wrap;
0514| }
0515| 
0516| .hypothesis {
0517|   font-size: 1rem;
0518| }
0519| 
0520| .evidence-block h4 {
0521|   margin: 1rem 0 0.35rem;
0522| }
0523| 
0524| .evidence-list {
0525|   list-style: none;
0526|   margin: 0;
0527|   padding: 0;
0528|   display: flex;
0529|   flex-direction: column;
0530|   gap: 0.6rem;
0531| }
0532| 
0533| .evidence-list li {
0534|   border: 1px solid var(--border);
0535|   border-radius: 0.375rem;
0536|   padding: 0.5rem 0.75rem;
0537|   background: #ffffff;
0538|   font-size: 0.92rem;
0539| }
0540| 
0541| .evidence-list p {
0542|   margin: 0.25rem 0;
0543| }
0544| 
0545| .evidence-head {
0546|   display: flex;
0547|   justify-content: space-between;
0548|   gap: 1rem;
0549|   flex-wrap: wrap;
0550| }
0551| 
0552| .app-footer {
0553|   color: var(--muted);
0554|   font-size: 0.9rem;
0555|   border-top: 1px solid var(--border);
0556|   padding-top: 1rem;
0557|   margin-top: 1.5rem;
0558| }
0559| 
0560| .findings-layout .card {
0561|   margin-bottom: 0;
0562| }
0563| 
0564| .evidence-inspector {
0565|   max-height: 52rem;
0566|   overflow-y: auto;
0567| }
0568| 
0569| .evidence-items {
0570|   display: flex;
0571|   flex-direction: column;
0572|   gap: 0.6rem;
0573| }
0574| 
0575| .evidence-item {
0576|   border: 1px solid var(--border);
0577|   border-radius: 0.375rem;
0578|   padding: 0.5rem 0.75rem;
0579|   background: #ffffff;
0580|   font-size: 0.92rem;
0581| }
0582| 
0583| .evidence-item summary {
0584|   cursor: pointer;
0585| }
0586| 
0587| .evidence-item p {
0588|   margin: 0.25rem 0;
0589| }
0590| 
0591| .row-refs {
0592|   font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
0593|   font-size: 0.85rem;
0594|   margin: 0.25rem 0 0.5rem;
0595|   padding-left: 1.25rem;
0596| }
0597| 
0598| .export-actions {
0599|   display: grid;
0600|   grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
0601|   gap: 1rem;
0602|   margin-top: 0.75rem;
0603| }
0604| 
0605| .export-option p {
0606|   margin: 0.5rem 0 0;
0607|   font-size: 0.92rem;
0608| }
````

## src/worker/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## src/worker/audit.worker.ts
SHA-256: 60e48827e7417c813a119354099709fea5b425695afa72c22de0b3040e3a5108
Bytes: 13170
Lines: 320

````text
0001| // Single dedicated audit worker (Book §4.1 step 5, Plan T010).
0002| //
0003| // handleAuditRequest holds the testable pipeline; the self.onmessage wiring
0004| // at the bottom only exists inside a real worker scope. Parsing happens
0005| // here (not on the main thread) so the report manifest hashes the untouched
0006| // source bytes and Decimal/bigint values never cross structured-clone.
0007| import { runAudit } from '../core/audit';
0008| import { decimalToString } from '../core/decimal';
0009| import type {
0010|   AuditInput,
0011|   CorporateAction,
0012|   DroppedRow,
0013|   FileParseResult,
0014|   IntradayBar,
0015|   PriceRow,
0016|   ValidationIssue,
0017| } from '../core/types';
0018| import { validateActions, validateIntradayRows, validatePriceRows } from '../core/validate';
0019| import { parseActionsBytes, parseIntradayBytes, parsePricesBytes } from '../io/csv';
0020| import { buildManifestEntry } from '../io/export';
0021| import {
0022|   isWorkerRequest,
0023|   type TimelineSeries,
0024|   type WorkerFilePayload,
0025|   type WorkerRequest,
0026|   type WorkerResponse,
0027| } from './protocol';
0028| 
0029| type Post = (response: WorkerResponse) => void;
0030| 
0031| // requestIds cancelled via a CANCEL message; checked between stages.
0032| const cancelledRequestIds = new Set<string>();
0033| 
0034| function postCancelled(requestId: string, post: Post): void {
0035|   cancelledRequestIds.delete(requestId);
0036|   post({ type: 'ERROR', requestId, code: 'CANCELLED', message: 'The audit was cancelled.' });
0037| }
0038| 
0039| function findFile(files: readonly WorkerFilePayload[], role: WorkerFilePayload['role']): WorkerFilePayload | undefined {
0040|   return files.find((file) => file.role === role);
0041| }
0042| 
0043| /**
0044|  * Rows that validation removed from the parsed set, as DroppedRow entries
0045|  * (R-04/R-05): the audit checks must see that these rows existed, with the
0046|  * validation code that removed them.
0047|  */
0048| function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
0049|   role: DroppedRow['role'],
0050|   parsed: readonly T[],
0051|   validated: { rows: T[]; issues: ValidationIssue[] },
0052|   identity: (row: T) => Partial<DroppedRow>,
0053| ): DroppedRow[] {
0054|   const kept = new Set(validated.rows.map((row) => row.sourceRow));
0055|   const dropped: DroppedRow[] = [];
0056|   for (const row of parsed) {
0057|     if (kept.has(row.sourceRow)) continue;
0058|     const issue = validated.issues.find(
0059|       (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
0060|     ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
0061|     dropped.push({
0062|       role,
0063|       file: row.sourceFile,
0064|       row: row.sourceRow,
0065|       code: issue?.code ?? 'VALIDATION_DROPPED',
0066|       symbol: row.symbol,
0067|       // A validation-dropped row parsed cleanly, so its attribution
0068|       // fields are reliable by construction (fix-3 contract).
0069|       reliableSymbol: true,
0070|       reliableDate: true,
0071|       reliableActionType: role === 'actions',
0072|       ...identity(row),
0073|     });
0074|   }
0075|   return dropped;
0076| }
0077| 
0078| function buildTimeline(prices: readonly PriceRow[]): TimelineSeries[] {
0079|   const bySymbol = new Map<string, PriceRow[]>();
0080|   for (const row of prices) {
0081|     const rows = bySymbol.get(row.symbol);
0082|     if (rows) rows.push(row);
0083|     else bySymbol.set(row.symbol, [row]);
0084|   }
0085|   return [...bySymbol.entries()]
0086|     .sort(([a], [b]) => (a < b ? -1 : a === b ? 0 : 1))
0087|     .map(([symbol, rows]) => {
0088|       const sorted = [...rows].sort((a, b) => (a.date < b.date ? -1 : a.date === b.date ? 0 : 1));
0089|       return {
0090|         symbol,
0091|         points: sorted.map((row) => ({
0092|           date: row.date,
0093|           close: decimalToString(row.close),
0094|           ...(row.adjClose !== undefined ? { adjClose: decimalToString(row.adjClose) } : {}),
0095|         })),
0096|         volumes: sorted.map((row) => ({ date: row.date, volume: row.volume.toString() })),
0097|       };
0098|     });
0099| }
0100| 
0101| async function runAuditPipeline(
0102|   request: Extract<WorkerRequest, { type: 'AUDIT' }>,
0103|   post: Post,
0104| ): Promise<void> {
0105|   const { requestId, files, mappings, defaultSymbol, config } = request;
0106|   const progress = (percent: number, stage: string) => post({ type: 'PROGRESS', requestId, percent, stage });
0107|   const isCancelled = () => cancelledRequestIds.has(requestId);
0108| 
0109|   if (isCancelled()) return postCancelled(requestId, post);
0110| 
0111|   const pricesFile = findFile(files, 'prices');
0112|   if (!pricesFile) {
0113|     post({
0114|       type: 'ERROR',
0115|       requestId,
0116|       code: 'MISSING_PRICES',
0117|       message: 'A daily prices CSV is required before an audit can run.',
0118|     });
0119|     return;
0120|   }
0121| 
0122|   // Fix-2 N-05 (superseding R-11's collision-only scheme): a file's
0123|   // identity is always `${role}:${fileName}`. Roles are unique per
0124|   // audit, so identities are unique by construction — including when a
0125|   // literal file name itself looks like a disambiguated identity
0126|   // (e.g. an intraday file literally named `prices:data.csv`). The
0127|   // identity is the parser sourceFile and therefore every RowRef.file;
0128|   // the manifest keeps the original fileName next to its role, and the
0129|   // identity is recovered as `${role}:${fileName}`.
0130|   const identityOf = (file: WorkerFilePayload): string => `${file.role}:${file.fileName}`;
0131| 
0132|   progress(10, 'Parsing prices');
0133|   const pricesParsed: FileParseResult<PriceRow> = parsePricesBytes(
0134|     new Uint8Array(pricesFile.bytes), identityOf(pricesFile),
0135|     { mapping: mappings?.prices, defaultSymbol },
0136|   );
0137|   if (isCancelled()) return postCancelled(requestId, post);
0138| 
0139|   progress(25, 'Parsing corporate actions');
0140|   const actionsFile = findFile(files, 'actions');
0141|   const actionsParsed: FileParseResult<CorporateAction> = actionsFile
0142|     ? parseActionsBytes(new Uint8Array(actionsFile.bytes), identityOf(actionsFile), {
0143|         mapping: mappings?.actions, defaultSymbol,
0144|       })
0145|     : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
0146|   if (isCancelled()) return postCancelled(requestId, post);
0147| 
0148|   progress(40, 'Parsing intraday bars');
0149|   const intradayFile = findFile(files, 'intraday');
0150|   const intradayParsed: FileParseResult<IntradayBar> = intradayFile
0151|     ? parseIntradayBytes(new Uint8Array(intradayFile.bytes), identityOf(intradayFile), {
0152|         mapping: mappings?.intraday, defaultSymbol,
0153|       })
0154|     : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
0155|   if (isCancelled()) return postCancelled(requestId, post);
0156| 
0157|   progress(55, 'Validating inputs');
0158|   const pricesValidated = validatePriceRows(pricesParsed.rows);
0159|   const actionsValidated = validateActions(actionsParsed.rows);
0160|   const intradayValidated = validateIntradayRows(intradayParsed.rows);
0161|   // Fix-4 K-04: validation whole-file limit issues carry no file
0162|   // identity of their own; stamp the identity of the file they
0163|   // rejected so limitations and finding anchors name the right file
0164|   // instead of degrading to an unnamed input.
0165|   const stampLimitFile = (
0166|     validated: { issues: ValidationIssue[] }, file: WorkerFilePayload | undefined,
0167|   ): void => {
0168|     if (file === undefined) return;
0169|     for (const issue of validated.issues) {
0170|       if (issue.file === undefined
0171|         && (issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS')) {
0172|         issue.file = identityOf(file);
0173|       }
0174|     }
0175|   };
0176|   stampLimitFile(pricesValidated, pricesFile);
0177|   stampLimitFile(actionsValidated, actionsFile);
0178|   stampLimitFile(intradayValidated, intradayFile);
0179|   const issues: ValidationIssue[] = [
0180|     ...pricesParsed.issues, ...pricesValidated.issues,
0181|     ...actionsParsed.issues, ...actionsValidated.issues,
0182|     ...intradayParsed.issues, ...intradayValidated.issues,
0183|   ];
0184|   if (isCancelled()) return postCancelled(requestId, post);
0185| 
0186|   progress(70, 'Building input manifest');
0187|   // Manifest entries keep the original file name; (role, fileName) is
0188|   // the mapping key that recovers the RowRef identity (fix-2 N-05).
0189|   const manifest = [
0190|     await buildManifestEntry('prices', pricesFile.fileName, new Uint8Array(pricesFile.bytes), pricesParsed.dataRowCount),
0191|   ];
0192|   if (actionsFile) {
0193|     manifest.push(await buildManifestEntry('actions', actionsFile.fileName, new Uint8Array(actionsFile.bytes), actionsParsed.dataRowCount));
0194|   }
0195|   if (intradayFile) {
0196|     manifest.push(await buildManifestEntry('intraday', intradayFile.fileName, new Uint8Array(intradayFile.bytes), intradayParsed.dataRowCount));
0197|   }
0198|   if (isCancelled()) return postCancelled(requestId, post);
0199| 
0200|   progress(85, 'Running audit');
0201|   // Fix-3 M-04: a provided file rejected as a whole (parse-level
0202|   // unavailableCode, or a validation whole-file limit that emptied a
0203|   // non-empty parse) is unavailable input, not evidence that records
0204|   // do not exist; the checks state this instead of asserting absence.
0205|   const unavailableCodeOf = <T,>(
0206|     parsed: FileParseResult<T>,
0207|     validated: { rows: T[]; issues: ValidationIssue[] },
0208|   ): string | undefined => {
0209|     if (parsed.unavailableCode !== undefined) return parsed.unavailableCode;
0210|     if (validated.rows.length === 0 && parsed.rows.length > 0) {
0211|       return validated.issues.find(
0212|         (issue) => issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS',
0213|       )?.code;
0214|     }
0215|     return undefined;
0216|   };
0217|   const unavailableFiles: AuditInput['unavailableFiles'] = {};
0218|   const pricesUnavailable = unavailableCodeOf(pricesParsed, pricesValidated);
0219|   if (pricesUnavailable !== undefined) unavailableFiles.prices = pricesUnavailable;
0220|   if (actionsFile) {
0221|     const code = unavailableCodeOf(actionsParsed, actionsValidated);
0222|     if (code !== undefined) unavailableFiles.actions = code;
0223|   }
0224|   if (intradayFile) {
0225|     const code = unavailableCodeOf(intradayParsed, intradayValidated);
0226|     if (code !== undefined) unavailableFiles.intraday = code;
0227|   }
0228|   // Fix-5 L-05: "not provided" is a distinct fact from "provided
0229|   // but unavailable" and from a usable empty file; the core states
0230|   // it as its own evidence tier instead of asserting absence.
0231|   const notProvidedFiles: AuditInput['notProvidedFiles'] = {};
0232|   if (!actionsFile) notProvidedFiles.actions = true;
0233|   if (!intradayFile) notProvidedFiles.intraday = true;
0234|   const input: AuditInput = {
0235|     prices: pricesValidated.rows,
0236|     actions: actionsValidated.rows,
0237|     intraday: intradayValidated.rows,
0238|     manifest,
0239|     droppedIntraday: [
0240|       ...intradayParsed.droppedRows,
0241|       ...validationDropped('intraday', intradayParsed.rows, intradayValidated, (row) => ({
0242|         sessionDate: row.sessionDate,
0243|       })),
0244|     ],
0245|     droppedActions: [
0246|       ...actionsParsed.droppedRows,
0247|       ...validationDropped('actions', actionsParsed.rows, actionsValidated, (row) => ({
0248|         exDate: row.exDate,
0249|         actionType: row.actionType,
0250|       })),
0251|     ],
0252|     // Fix-2 N-15: dropped price rows reach the split/distribution checks
0253|     // whose windows or intervals cover their dates.
0254|     droppedPrices: [
0255|       ...pricesParsed.droppedRows,
0256|       ...validationDropped('prices', pricesParsed.rows, pricesValidated, (row) => ({
0257|         date: row.date,
0258|       })),
0259|     ],
0260|     unavailableFiles,
0261|     notProvidedFiles,
0262|   };
0263|   // The worker owns the wall clock; the core stays clock-free (RunAuditOptions).
0264|   const report = runAudit(input, config, issues, { createdAt: new Date().toISOString() });
0265|   if (isCancelled()) return postCancelled(requestId, post);
0266| 
0267|   progress(95, 'Preparing timeline');
0268|   const timeline = buildTimeline(pricesValidated.rows);
0269|   cancelledRequestIds.delete(requestId);
0270|   post({ type: 'RESULT', requestId, report, timeline });
0271| }
0272| 
0273| /**
0274|  * Handles one worker request. CANCEL records the cancellation and posts
0275|  * nothing; the matching AUDIT (in flight or later) observes the flag at the
0276|  * next stage boundary and posts ERROR CANCELLED. Any unexpected failure is
0277|  * reported as ERROR AUDIT_FAILED instead of escaping to the worker global.
0278|  */
0279| export async function handleAuditRequest(request: WorkerRequest, post: Post): Promise<void> {
0280|   if (request.type === 'CANCEL') {
0281|     cancelledRequestIds.add(request.requestId);
0282|     return;
0283|   }
0284|   try {
0285|     await runAuditPipeline(request, post);
0286|   } catch (error) {
0287|     cancelledRequestIds.delete(request.requestId);
0288|     post({
0289|       type: 'ERROR',
0290|       requestId: request.requestId,
0291|       code: 'AUDIT_FAILED',
0292|       message: error instanceof Error ? error.message : 'The audit failed unexpectedly.',
0293|     });
0294|   }
0295| }
0296| 
0297| // Real-worker wiring only: in Vitest (node) `self` is undefined or lacks the
0298| // worker message surface, so importing this module stays side-effect free.
0299| if (typeof self !== 'undefined' && typeof (self as { postMessage?: unknown }).postMessage === 'function'
0300|   && typeof (self as { addEventListener?: unknown }).addEventListener === 'function') {
0301|   const scope = self as unknown as {
0302|     postMessage: (message: WorkerResponse) => void;
0303|     addEventListener: (type: 'message', listener: (event: MessageEvent<unknown>) => void) => void;
0304|   };
0305|   scope.addEventListener('message', (event) => {
0306|     if (!isWorkerRequest(event.data)) {
0307|       const requestId = (event.data as { requestId?: unknown } | null)?.requestId;
0308|       if (typeof requestId === 'string') {
0309|         scope.postMessage({
0310|           type: 'ERROR',
0311|           requestId,
0312|           code: 'INVALID_REQUEST',
0313|           message: 'The worker received a malformed audit request.',
0314|         });
0315|       }
0316|       return;
0317|     }
0318|     void handleAuditRequest(event.data, (response) => scope.postMessage(response));
0319|   });
0320| }
````

## src/worker/protocol.ts
SHA-256: c3d58aa11ef12f9e230c10dcdb7771afb30c1e3ae264619be4662c9cb964b604
Bytes: 4608
Lines: 129

````text
0001| // Worker protocol (T010).
0002| //
0003| // Deviation from Plan §4.3: the AUDIT payload carries the original file
0004| // bytes instead of a parsed AuditInput. PriceRow/CorporateAction hold
0005| // Decimal and bigint values, which structured-clone cannot transport
0006| // faithfully (Decimal methods are lost, bigint needs special handling),
0007| // and parsing inside the worker keeps the SHA-256 manifest anchored to the
0008| // untouched source bytes. The RESULT additionally carries a JSON-safe
0009| // timeline projection (decimal values as strings) so the UI can draw the
0010| // price/volume charts without re-parsing on the main thread. AuditReport
0011| // itself is JSON-safe and clones directly.
0012| import {
0013|   FILE_ROLES,
0014|   validateAuditConfigShape,
0015|   validateAuditReportShape,
0016|   type AuditConfig,
0017|   type AuditReport,
0018|   type ColumnMapping,
0019|   type FileRole,
0020| } from '../core/types';
0021| 
0022| export interface WorkerFilePayload {
0023|   role: FileRole;
0024|   fileName: string;
0025|   bytes: ArrayBuffer;
0026| }
0027| 
0028| export interface TimelinePoint {
0029|   /** YYYY-MM-DD */
0030|   date: string;
0031|   /** Decimal close serialized with decimalToString; the UI converts for drawing only. */
0032|   close: string;
0033|   adjClose?: string;
0034| }
0035| 
0036| export interface TimelineVolume {
0037|   /** YYYY-MM-DD */
0038|   date: string;
0039|   /** Non-negative integer volume serialized as a decimal string. */
0040|   volume: string;
0041| }
0042| 
0043| export interface TimelineSeries {
0044|   symbol: string;
0045|   points: TimelinePoint[];
0046|   volumes: TimelineVolume[];
0047| }
0048| 
0049| export type WorkerRequest =
0050|   | {
0051|       type: 'AUDIT';
0052|       requestId: string;
0053|       files: WorkerFilePayload[];
0054|       mappings?: Partial<Record<FileRole, ColumnMapping>>;
0055|       defaultSymbol?: string;
0056|       config: AuditConfig;
0057|     }
0058|   | { type: 'CANCEL'; requestId: string; files?: never };
0059| 
0060| export type WorkerResponse =
0061|   | { type: 'PROGRESS'; requestId: string; percent: number; stage: string }
0062|   | { type: 'RESULT'; requestId: string; report: AuditReport; timeline: TimelineSeries[] }
0063|   | { type: 'ERROR'; requestId: string; code: string; message: string };
0064| 
0065| function isRecord(value: unknown): value is Record<string, unknown> {
0066|   return typeof value === 'object' && value !== null && !Array.isArray(value);
0067| }
0068| 
0069| function isFileRole(value: unknown): value is FileRole {
0070|   return FILE_ROLES.some((role) => role === value);
0071| }
0072| 
0073| function isWorkerFilePayload(value: unknown): value is WorkerFilePayload {
0074|   return isRecord(value)
0075|     && isFileRole(value.role)
0076|     && typeof value.fileName === 'string'
0077|     && value.bytes instanceof ArrayBuffer;
0078| }
0079| 
0080| function isMappings(value: unknown): boolean {
0081|   if (value === undefined) return true;
0082|   if (!isRecord(value)) return false;
0083|   return Object.entries(value).every(([role, mapping]) => {
0084|     if (!isFileRole(role) || !isRecord(mapping)) return false;
0085|     return Object.values(mapping).every((header) => typeof header === 'string');
0086|   });
0087| }
0088| 
0089| export function isWorkerRequest(value: unknown): value is WorkerRequest {
0090|   if (!isRecord(value) || typeof value.requestId !== 'string') return false;
0091|   if (value.type === 'CANCEL') return true;
0092|   if (value.type !== 'AUDIT') return false;
0093|   return Array.isArray(value.files)
0094|     && value.files.every(isWorkerFilePayload)
0095|     && isMappings(value.mappings)
0096|     && (value.defaultSymbol === undefined || typeof value.defaultSymbol === 'string')
0097|     && validateAuditConfigShape(value.config).length === 0;
0098| }
0099| 
0100| function isTimeline(value: unknown): value is TimelineSeries[] {
0101|   if (!Array.isArray(value)) return false;
0102|   return value.every((series) => {
0103|     if (!isRecord(series) || typeof series.symbol !== 'string') return false;
0104|     if (!Array.isArray(series.points) || !Array.isArray(series.volumes)) return false;
0105|     const pointsOk = series.points.every((point) => isRecord(point)
0106|       && typeof point.date === 'string'
0107|       && typeof point.close === 'string'
0108|       && (point.adjClose === undefined || typeof point.adjClose === 'string'));
0109|     const volumesOk = series.volumes.every((volume) => isRecord(volume)
0110|       && typeof volume.date === 'string'
0111|       && typeof volume.volume === 'string');
0112|     return pointsOk && volumesOk;
0113|   });
0114| }
0115| 
0116| export function isWorkerResponse(value: unknown): value is WorkerResponse {
0117|   if (!isRecord(value) || typeof value.requestId !== 'string') return false;
0118| 
0119|   switch (value.type) {
0120|     case 'PROGRESS':
0121|       return typeof value.percent === 'number' && Number.isFinite(value.percent) && typeof value.stage === 'string';
0122|     case 'RESULT':
0123|       return validateAuditReportShape(value.report).length === 0 && isTimeline(value.timeline);
0124|     case 'ERROR':
0125|       return typeof value.code === 'string' && typeof value.message === 'string';
0126|     default:
0127|       return false;
0128|   }
0129| }
````

## tests/e2e/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## tests/e2e/audit-flow.spec.ts
SHA-256: adfbbad5534aa01f9655775e6fd0b688fd0cf4d6aa1129e32c710db8259f75b1
Bytes: 17016
Lines: 346

````text
0001| import { readFileSync } from 'node:fs';
0002| import { join } from 'node:path';
0003| import { expect, test } from '@playwright/test';
0004| import {
0005|   FIXTURES,
0006|   fixtureProfile,
0007|   goToProfile,
0008|   openApp,
0009|   runAudit,
0010|   screenshot,
0011|   setProfile,
0012|   sha256File,
0013|   uploadFixture,
0014|   watchConsoleErrors,
0015| } from './helpers';
0016| 
0017| // Plan §6.3 E2E: the eight main-path flows, driven through the real UI
0018| // against the production build. Any console error or pageerror fails the
0019| // test that produced it.
0020| test.describe('ActionAudit main path (Plan §6.3)', () => {
0021|   let consoleErrors: string[] = [];
0022| 
0023|   test.beforeEach(async ({ page }) => {
0024|     consoleErrors = watchConsoleErrors(page);
0025|     await openApp(page);
0026|   });
0027| 
0028|   test.afterEach(() => {
0029|     expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
0030|   });
0031| 
0032|   test('flow 1: load AA-01 and see a CONSISTENT split finding', async ({ page }) => {
0033|     await uploadFixture(page, 'AA-01', ['prices', 'actions']);
0034|     await goToProfile(page);
0035|     await setProfile(page, fixtureProfile('AA-01'));
0036|     await runAudit(page);
0037| 
0038|     const splitConsistent = page.locator('[data-category="SPLIT"][data-status="CONSISTENT"]');
0039|     await expect(splitConsistent.first()).toBeVisible();
0040|     await screenshot(page, 'T012-01-aa01-split-consistent.png');
0041|   });
0042| 
0043|   test('flow 2: import all three CSV kinds (AA-07) and see a SESSION finding', async ({ page }) => {
0044|     await uploadFixture(page, 'AA-07', ['prices', 'actions', 'intraday']);
0045|     await goToProfile(page);
0046|     await setProfile(page, fixtureProfile('AA-07'));
0047|     await runAudit(page);
0048| 
0049|     const session = page.locator('[data-category="SESSION"]');
0050|     await expect(session.first()).toBeVisible();
0051|     // AA-07 derivation: daily matches regular-only but not all-session.
0052|     await expect(page.locator('[data-category="SESSION"][data-status="SUSPECTED_ANOMALY"]').first()).toBeVisible();
0053|     await screenshot(page, 'T012-02-aa07-three-csv-session.png');
0054|   });
0055| 
0056|   test('flow 3: change the declared profile (AA-05) and the conclusion changes', async ({ page }) => {
0057|     await uploadFixture(page, 'AA-05', ['prices', 'actions']);
0058|     await goToProfile(page);
0059|     // Fixture profile: dividends semantics UNKNOWN -> INDETERMINATE.
0060|     await setProfile(page, fixtureProfile('AA-05'));
0061|     await runAudit(page);
0062|     await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]').first()).toBeVisible();
0063|     await screenshot(page, 'T012-03a-aa05-unknown-indeterminate.png');
0064| 
0065|     await page.getByRole('button', { name: 'Re-run with a different profile' }).click();
0066|     await expect(page.getByTestId('run-audit')).toBeVisible();
0067|     await setProfile(page, { ...fixtureProfile('AA-05'), dividendsFieldSemantics: 'ORDINARY_ONLY' });
0068|     await runAudit(page);
0069|     await expect(page.locator('[data-category="DISTRIBUTION"][data-status="CONSISTENT"]').first()).toBeVisible();
0070|     await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]')).toHaveCount(0);
0071|     await screenshot(page, 'T012-03b-aa05-ordinary-consistent.png');
0072|   });
0073| 
0074|   test('flow 4: running the audit shows progress, then results replace it', async ({ page }) => {
0075|     // A 20,000-row synthetic prices file keeps the Worker busy long enough
0076|     // for the running stage to be stably observable (with a 6-row fixture
0077|     // the progress UI can flash past between polls). The assertion polls
0078|     // for the progress stage text, then requires results with the progress
0079|     // element gone.
0080|     const lines = ['symbol,date,open,high,low,close,adj_close,volume,currency'];
0081|     const start = Date.UTC(2000, 0, 3);
0082|     for (let i = 0; i < 20_000; i += 1) {
0083|       const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
0084|       lines.push(`FLOW4,${date},100,101,99,100,100,1000000,USD`);
0085|     }
0086|     await page.getByTestId('file-prices').setInputFiles({
0087|       name: 'flow4-prices.csv',
0088|       mimeType: 'text/csv',
0089|       buffer: Buffer.from(`${lines.join('\n')}\n`),
0090|     });
0091|     await expect(page.getByTestId('continue-profile')).toBeEnabled();
0092|     await goToProfile(page);
0093| 
0094|     await page.getByTestId('run-audit').click();
0095|     await expect
0096|       .poll(async () => page.getByTestId('progress-stage').textContent().catch(() => null), { timeout: 15_000 })
0097|       .toMatch(/— \d+%/);
0098|     await screenshot(page, 'T012-04a-progress.png');
0099|     await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 30_000 });
0100|     await expect(page.getByTestId('progress-stage')).toHaveCount(0);
0101|     await screenshot(page, 'T012-04b-progress-done.png');
0102|   });
0103| 
0104|   test('flow 5: clicking a finding shows supporting and counter evidence with file:row', async ({ page }) => {
0105|     await uploadFixture(page, 'AA-01', ['prices', 'actions']);
0106|     await goToProfile(page);
0107|     await setProfile(page, fixtureProfile('AA-01'));
0108|     await runAudit(page);
0109| 
0110|     await page.locator('[data-category="SPLIT"]').first().click();
0111|     const inspector = page.getByTestId('evidence-inspector');
0112|     await expect(inspector).toBeVisible();
0113|     const text = await inspector.innerText();
0114|     expect(text).toContain('Supporting evidence');
0115|     expect(text).toContain('Counter-evidence');
0116|     expect(text).toMatch(/(prices|actions)\.csv:\d+/);
0117|     await screenshot(page, 'T012-05-evidence-inspector.png');
0118|   });
0119| 
0120|   test('flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header', async ({ page }) => {
0121|     const pricesPath = join(FIXTURES, 'AA-01', 'prices.csv');
0122|     const hashBefore = sha256File(pricesPath);
0123| 
0124|     await uploadFixture(page, 'AA-01', ['prices', 'actions']);
0125|     await goToProfile(page);
0126|     await setProfile(page, fixtureProfile('AA-01'));
0127|     await runAudit(page);
0128|     await expect(page.getByTestId('export-panel')).toBeVisible();
0129| 
0130|     const jsonDownloadPromise = page.waitForEvent('download');
0131|     await page.getByTestId('export-json').click();
0132|     const jsonDownload = await jsonDownloadPromise;
0133|     const jsonPath = await jsonDownload.path();
0134|     const report = JSON.parse(readFileSync(jsonPath!, 'utf8')) as {
0135|       schema_version: string;
0136|       raw_data_modified: boolean;
0137|       input_manifest: { role: string; sha256: string }[];
0138|     };
0139|     expect(report.schema_version).toBe('actionaudit.report/v1');
0140|     expect(report.raw_data_modified).toBe(false);
0141|     const pricesEntry = report.input_manifest.find((entry) => entry.role === 'prices');
0142|     expect(pricesEntry?.sha256).toBe(hashBefore);
0143| 
0144|     const htmlDownloadPromise = page.waitForEvent('download');
0145|     await page.getByTestId('export-html').click();
0146|     const htmlDownload = await htmlDownloadPromise;
0147|     const html = readFileSync((await htmlDownload.path())!, 'utf8');
0148|     expect(html).toMatch(/[0-9a-f]{64}/);
0149|     expect(html).toContain(hashBefore);
0150|     expect(html.toLowerCase()).not.toContain('<script');
0151| 
0152|     const csvDownloadPromise = page.waitForEvent('download');
0153|     await page.getByTestId('export-csv').click();
0154|     const csvDownload = await csvDownloadPromise;
0155|     const csv = readFileSync((await csvDownload.path())!, 'utf8');
0156|     expect(csv.split('\r\n')[0]).toBe(
0157|       'id,category,code,status,severity,symbol,event_date,hypothesis,supporting_evidence,counter_evidence,alternatives,missing_evidence',
0158|     );
0159| 
0160|     // Input immutability: the uploaded fixture bytes are untouched.
0161|     expect(sha256File(pricesPath)).toBe(hashBefore);
0162|     await screenshot(page, 'T012-06-exports.png');
0163|   });
0164| 
0165|   test('flow 7: re-runs show the latest run only (stale requestId never wins)', async ({ page }) => {
0166|     await uploadFixture(page, 'AA-05', ['prices', 'actions']);
0167|     await goToProfile(page);
0168|     await setProfile(page, fixtureProfile('AA-05'));
0169|     await runAudit(page);
0170|     await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]').first()).toBeVisible();
0171| 
0172|     // Second run under a different profile: the displayed conclusion must
0173|     // be the second run's, not the first.
0174|     await page.getByRole('button', { name: 'Re-run with a different profile' }).click();
0175|     await setProfile(page, { ...fixtureProfile('AA-05'), dividendsFieldSemantics: 'ORDINARY_ONLY' });
0176|     await runAudit(page);
0177|     await expect(page.locator('[data-category="DISTRIBUTION"][data-status="CONSISTENT"]').first()).toBeVisible();
0178|     await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]')).toHaveCount(0);
0179| 
0180|     // Race case: double-click Run so two AUDIT requests race; the final
0181|     // display must be the last request's result (CONSISTENT profile kept),
0182|     // with no error and no stale INDETERMINATE resurfacing.
0183|     await page.getByRole('button', { name: 'Re-run with a different profile' }).click();
0184|     await expect(page.getByTestId('run-audit')).toBeVisible();
0185|     await page.getByTestId('run-audit').dblclick();
0186|     await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 30_000 });
0187|     await expect(page.locator('[data-category="DISTRIBUTION"][data-status="CONSISTENT"]').first()).toBeVisible();
0188|     await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]')).toHaveCount(0);
0189|     await expect(page.getByTestId('error-box')).toHaveCount(0);
0190|     await screenshot(page, 'T012-07-rerun-latest-wins.png');
0191|   });
0192| 
0193|   test('flow 8: unknown session label shows INDETERMINATE (AA-08)', async ({ page }) => {
0194|     await uploadFixture(page, 'AA-08', ['prices', 'actions', 'intraday']);
0195|     await goToProfile(page);
0196|     await setProfile(page, fixtureProfile('AA-08'));
0197|     await runAudit(page);
0198| 
0199|     await expect(page.locator('[data-category="SESSION"][data-status="INDETERMINATE"]').first()).toBeVisible();
0200|     await expect(page.locator('[data-category="SESSION"][data-status="CONSISTENT"]')).toHaveCount(0);
0201|     await screenshot(page, 'T012-08-aa08-session-indeterminate.png');
0202|   });
0203| 
0204|   // R-20: Run allocates its generation synchronously; cancelling during
0205|   // the file-read phase must prevent the cancelled run from ever
0206|   // posting, and the next run's configuration is the one displayed.
0207|   test('flow 9: cancel during read, re-run with another profile — last run wins', async ({ page }) => {
0208|     await page.getByTestId('file-prices').setInputFiles({
0209|       name: 'race-prices.csv', mimeType: 'text/csv', buffer: Buffer.from(largePricesCsv()),
0210|     });
0211|     await page.getByTestId('file-actions').setInputFiles(join(FIXTURES, 'AA-05', 'actions.csv'));
0212|     await expect(page.getByTestId('continue-profile')).toBeEnabled();
0213|     await goToProfile(page);
0214|     await setProfile(page, fixtureProfile('AA-05')); // UNKNOWN semantics -> INDETERMINATE
0215| 
0216|     await page.getByTestId('run-audit').click();
0217|     // The running stage (and its Cancel button) appears synchronously.
0218|     await page.getByTestId('cancel-audit').click();
0219|     await expect(page.getByTestId('run-audit')).toBeVisible();
0220|     await page.waitForTimeout(1500);
0221|     await expect(page.getByTestId('timeline-chart')).toHaveCount(0);
0222| 
0223|     await setProfile(page, { ...fixtureProfile('AA-05'), dividendsFieldSemantics: 'ORDINARY_ONLY' });
0224|     await runAudit(page, 60_000);
0225|     await expect(page.locator('[data-category="DISTRIBUTION"][data-status="CONSISTENT"]').first()).toBeVisible();
0226|     await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]')).toHaveCount(0);
0227|     await expect(page.getByTestId('error-box')).toHaveCount(0);
0228|     await screenshot(page, 'T013-09-cancel-rerun-last-wins.png');
0229|   });
0230| 
0231|   // R-21: selecting a large prices file and then a small actions file
0232|   // back-to-back must keep both slots (functional slot updates), and
0233|   // the final manifest must contain both files.
0234|   test('flow 10: import race — large then small file, manifest keeps both', async ({ page }) => {
0235|     await page.getByTestId('file-prices').setInputFiles({
0236|       name: 'race-prices.csv', mimeType: 'text/csv', buffer: Buffer.from(largePricesCsv()),
0237|     });
0238|     // No wait for the prices slot to render: the actions selection races it.
0239|     await page.getByTestId('file-actions').setInputFiles(join(FIXTURES, 'AA-05', 'actions.csv'));
0240| 
0241|     await expect(page.getByTestId('slot-prices')).toContainText('race-prices.csv');
0242|     await expect(page.getByTestId('slot-actions')).toContainText('actions.csv');
0243|     await expect(page.getByTestId('continue-profile')).toBeEnabled();
0244| 
0245|     await goToProfile(page);
0246|     await setProfile(page, fixtureProfile('AA-05'));
0247|     await runAudit(page, 60_000);
0248|     await expect(page.getByText('race-prices.csv').first()).toBeVisible();
0249|     await expect(page.getByText('actions.csv').first()).toBeVisible();
0250|     await screenshot(page, 'T013-10-import-race-manifest.png');
0251|   });
0252| 
0253|   // Fix-2 N-10: the demo loader shares the per-role load generation
0254|   // with manual selection. With demo reads artificially delayed, a
0255|   // manual prices pick made after clicking Load demo must win the
0256|   // prices slot (and the demo actions slot still lands); a later
0257|   // demo click then wins prices back.
0258|   test('flow 11: demo load and manual pick share the load generation — last selection wins', async ({ page }) => {
0259|     await page.evaluate(() => {
0260|       const proto = File.prototype as unknown as { text: () => Promise<string> };
0261|       const original = proto.text;
0262|       proto.text = async function (this: File) {
0263|         if (this.name.startsWith('demo-')) {
0264|           await new Promise((resolve) => setTimeout(resolve, 1500));
0265|         }
0266|         return original.call(this);
0267|       };
0268|     });
0269| 
0270|     await page.getByTestId('load-demo').click();
0271|     await page.getByTestId('file-prices').setInputFiles({
0272|       name: 'manual-prices.csv',
0273|       mimeType: 'text/csv',
0274|       buffer: readFileSync(join(FIXTURES, 'AA-01', 'prices.csv')),
0275|     });
0276| 
0277|     await expect(page.getByTestId('slot-prices')).toContainText('manual-prices.csv');
0278|     // The delayed demo read finishes now; it must not clobber prices.
0279|     await page.waitForTimeout(2000);
0280|     await expect(page.getByTestId('slot-prices')).toContainText('manual-prices.csv');
0281|     await expect(page.getByTestId('slot-actions')).toContainText('demo-aa05-actions.csv');
0282|     await expect(page.getByTestId('continue-profile')).toBeEnabled();
0283| 
0284|     // A fresh demo click is the last selection and wins prices back.
0285|     await page.getByTestId('load-demo').click();
0286|     await expect(page.getByTestId('slot-prices')).toContainText('demo-aa05-prices.csv', { timeout: 10_000 });
0287|     await expect(page.getByTestId('continue-profile')).toBeEnabled();
0288|     await screenshot(page, 'FIX2-11-demo-race.png');
0289|   });
0290| 
0291|   // Fix-2 N-12: with more findings than one rendered page, the count
0292|   // text states rendered vs matching counts exactly.
0293|   test('flow 12: findings count matches the rendered rows beyond one page', async ({ page }) => {
0294|     const days: string[] = [];
0295|     const start = Date.UTC(2026, 0, 1);
0296|     for (let i = 0; i < 251; i += 1) {
0297|       days.push(new Date(start + i * 86_400_000).toISOString().slice(0, 10));
0298|     }
0299|     const pricesCsv = [
0300|       'symbol,date,open,high,low,close,adj_close,volume',
0301|       ...days.map((date) => `X,${date},100,100,100,100,100,1`),
0302|     ].join('\n');
0303|     const intradayCsv = [
0304|       'symbol,session_date,timestamp,session,open,high,low,close,volume',
0305|       ...days.map((date) => `X,${date},${date}T10:00:00Z,regular,100,100,100,100,1`),
0306|     ].join('\n');
0307|     await page.getByTestId('file-prices').setInputFiles({
0308|       name: 'many-prices.csv', mimeType: 'text/csv', buffer: Buffer.from(pricesCsv),
0309|     });
0310|     await page.getByTestId('file-intraday').setInputFiles({
0311|       name: 'many-intraday.csv', mimeType: 'text/csv', buffer: Buffer.from(intradayCsv),
0312|     });
0313|     await expect(page.getByTestId('continue-profile')).toBeEnabled();
0314|     await goToProfile(page);
0315|     await setProfile(page, fixtureProfile('AA-07'));
0316|     await runAudit(page, 60_000);
0317| 
0318|     await expect(page.getByTestId('findings-count'))
0319|       .toHaveText('Showing 250 of 251 matching findings (251 total)');
0320|     await expect(page.locator('[data-testid^="finding-row-"]')).toHaveCount(250);
0321|     await page.getByTestId('show-all-findings').click();
0322|     await expect(page.getByTestId('findings-count'))
0323|       .toHaveText('Showing 251 of 251 matching findings (251 total)');
0324|     await expect(page.locator('[data-testid^="finding-row-"]')).toHaveCount(251);
0325|     await screenshot(page, 'FIX2-12-findings-count.png');
0326|   });
0327| });
0328| 
0329| /**
0330|  * ~9,600 flat filler rows followed by the AA-05 price rows, so file
0331|  * reads take long enough to race while the audit still produces the
0332|  * AA-05 distribution finding.
0333|  */
0334| function largePricesCsv(): string {
0335|   const lines = ['symbol,date,open,high,low,close,adj_close,volume,currency'];
0336|   const start = Date.UTC(2000, 0, 3);
0337|   for (let i = 0; i < 9600; i += 1) {
0338|     const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
0339|     lines.push(`SYNTH,${date},99.5,101,98.5,100,100,1000000,USD`);
0340|   }
0341|   lines.push('SYNTH,2026-06-11,99.5,101,98.5,100,95.8,1000000,USD');
0342|   lines.push('SYNTH,2026-06-12,99.5,101,98.5,100,95.8,1000000,USD');
0343|   lines.push('SYNTH,2026-06-15,99.5,101,98.5,100,100,1000000,USD');
0344|   lines.push('SYNTH,2026-06-16,99.5,101,98.5,100,100,1000000,USD');
0345|   return lines.join('\n');
0346| }
````

## tests/e2e/helpers.ts
SHA-256: 565b456a2a566a37d5cc7f8ec0803b39e1889d993617d0f48e112608ec16f416
Bytes: 3228
Lines: 79

````text
0001| import { createHash } from 'node:crypto';
0002| import { readFileSync } from 'node:fs';
0003| import { join } from 'node:path';
0004| import { expect, type Page } from '@playwright/test';
0005| 
0006| export const FIXTURES = join(process.cwd(), 'tests', 'fixtures');
0007| export const SCREENSHOTS = join(process.cwd(), 'evidence', 'screenshots');
0008| 
0009| export interface ProfileConfig {
0010|   priceBasis: string;
0011|   volumeBasis: string;
0012|   adjCloseSemantics: string;
0013|   dividendsFieldSemantics: string;
0014| }
0015| 
0016| /** Fixture-declared profile (fixture.json config) for AA-01/05/07/08. */
0017| export function fixtureProfile(id: string): ProfileConfig {
0018|   const fixture = JSON.parse(readFileSync(join(FIXTURES, id, 'fixture.json'), 'utf8')) as {
0019|     config: ProfileConfig;
0020|   };
0021|   return fixture.config;
0022| }
0023| 
0024| export function sha256File(path: string): string {
0025|   return createHash('sha256').update(readFileSync(path)).digest('hex');
0026| }
0027| 
0028| /**
0029|  * Collects console errors and page errors. Every T012 spec asserts the
0030|  * collection is empty at the end of each test (Plan §6.3/T010: the main
0031|  * path must be free of console errors).
0032|  */
0033| export function watchConsoleErrors(page: Page): string[] {
0034|   const errors: string[] = [];
0035|   page.on('console', (message) => {
0036|     if (message.type() === 'error') errors.push(message.text());
0037|   });
0038|   page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
0039|   return errors;
0040| }
0041| 
0042| export async function openApp(page: Page): Promise<void> {
0043|   await page.goto('/', { waitUntil: 'load' });
0044|   await expect(page.getByTestId('load-demo')).toBeVisible();
0045| }
0046| 
0047| /** Uploads a fixture's CSVs through the real file inputs and maps columns. */
0048| export async function uploadFixture(page: Page, id: string, roles: string[]): Promise<void> {
0049|   for (const role of roles) {
0050|     await page.getByTestId(`file-${role}`).setInputFiles(join(FIXTURES, id, `${role}.csv`));
0051|     await expect(page.getByTestId(`slot-${role}`)).toContainText(`${role}.csv`);
0052|   }
0053|   await expect(page.getByTestId('mapping-prices-close')).toBeVisible();
0054|   await expect(page.getByTestId('continue-profile')).toBeEnabled();
0055| }
0056| 
0057| export async function goToProfile(page: Page): Promise<void> {
0058|   await page.getByTestId('continue-profile').click();
0059|   await expect(page.getByTestId('run-audit')).toBeVisible();
0060| }
0061| 
0062| export async function setProfile(page: Page, config: ProfileConfig): Promise<void> {
0063|   await page.getByTestId('price-basis').selectOption(config.priceBasis);
0064|   await page.getByTestId('volume-basis').selectOption(config.volumeBasis);
0065|   await page.getByTestId('adj-close-semantics').selectOption(config.adjCloseSemantics);
0066|   await page.getByTestId('dividends-semantics').selectOption(config.dividendsFieldSemantics);
0067|   await expect(page.getByTestId('run-audit')).toBeEnabled();
0068| }
0069| 
0070| /** Clicks Run and waits for the results stage; fails fast on an error box. */
0071| export async function runAudit(page: Page, timeoutMs = 30_000): Promise<void> {
0072|   await page.getByTestId('run-audit').click();
0073|   await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: timeoutMs });
0074|   await expect(page.getByTestId('error-box')).toHaveCount(0);
0075| }
0076| 
0077| export async function screenshot(page: Page, name: string): Promise<void> {
0078|   await page.screenshot({ path: join(SCREENSHOTS, name), fullPage: true });
0079| }
````

## tests/fixtures/.gitkeep
SHA-256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
Bytes: 0
Lines: 0

````text
````
EOF-NO-NEWLINE

## tests/fixtures/AA-01/actions.csv
SHA-256: 434a89354d8cd60cf1c80a7915eaa778cf5a24fbd7f793096e65750be7faf06a
Bytes: 132
Lines: 2

````text
0001| symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref
0002| SYNTH,2026-03-09,stock_split,,,2,1,synthetic-fixture
````

## tests/fixtures/AA-01/expected.json
SHA-256: aa02e9985aa2f63a8d4892b8314f61dfc7bbcc3a3f47e2eb8d8a641e0129a9f9
Bytes: 1065
Lines: 48

````text
0001| {
0002|   "fixture": "AA-01",
0003|   "splits": [
0004|     {
0005|       "exDate": "2026-03-09",
0006|       "num": "2",
0007|       "den": "1",
0008|       "ratio": "2",
0009|       "priceFactor": "0.5",
0010|       "volumeFactor": "2"
0011|     }
0012|   ],
0013|   "cumulativePriceFactor": "0.5",
0014|   "cumulativeVolumeFactor": "2",
0015|   "cumulativeBySymbol": {
0016|     "SYNTH": {
0017|       "cumulativePriceFactor": "0.5",
0018|       "cumulativeVolumeFactor": "2"
0019|     }
0020|   },
0021|   "splitWindow": {
0022|     "exDate": "2026-03-09",
0023|     "preMedianClose": "100",
0024|     "postMedianClose": "50",
0025|     "priceRatio": "2",
0026|     "preMedianVolume": "1000000",
0027|     "postMedianVolume": "2000000",
0028|     "volumeRatio": "2",
0029|     "expectedPostCloseUnadjusted": "50",
0030|     "hasSplitRecord": true
0031|   },
0032|   "splitWindows": [
0033|     {
0034|       "exDate": "2026-03-09",
0035|       "preMedianClose": "100",
0036|       "postMedianClose": "50",
0037|       "priceRatio": "2",
0038|       "preMedianVolume": "1000000",
0039|       "postMedianVolume": "2000000",
0040|       "volumeRatio": "2",
0041|       "expectedPostCloseUnadjusted": "50",
0042|       "hasSplitRecord": true
0043|     }
0044|   ],
0045|   "jump": null,
0046|   "distributions": [],
0047|   "sessions": []
0048| }
````

## tests/fixtures/AA-01/fixture.json
SHA-256: c170997ae9a703471d99b388ac7bc2ab51af04ccfe80192504c1d743434b6bbb
Bytes: 765
Lines: 16

````text
0001| {
0002|   "id": "AA-01",
0003|   "title": "Clean 2:1 split, unadjusted basis",
0004|   "config": {
0005|     "priceBasis": "UNADJUSTED",
0006|     "volumeBasis": "UNADJUSTED",
0007|     "adjCloseSemantics": "TOTAL_RETURN_ADJUSTED",
0008|     "dividendsFieldSemantics": "ORDINARY_ONLY",
0009|     "priceTolerancePct": 8,
0010|     "volumeSupportTolerancePct": 45,
0011|     "sessionPriceTolerancePct": 0.1,
0012|     "sessionVolumeTolerancePct": 0.5
0013|   },
0014|   "expectedStatus": "CONSISTENT",
0015|   "derivation": "r = 2/1 = 2. Price factor 1/r = 0.5; volume factor r = 2. Pre-median close 100 -> expected post close 100/2 = 50 (observed 50). Pre-median volume 1000000 -> expected 2000000 (observed 2000000). Price ratio 100/50 = 2, volume ratio 2000000/1000000 = 2. Explicit split record present, UNADJUSTED basis declared -> CONSISTENT."
0016| }
````
EOF-NO-NEWLINE

## tests/fixtures/AA-01/prices.csv
SHA-256: 306f7bc27c04afc6e8481b378b165835230fb46f2884214f8e7bb1917d28edb8
Bytes: 355
Lines: 7

````text
0001| symbol,date,open,high,low,close,adj_close,volume,currency
0002| SYNTH,2026-03-04,99.5,101,98.5,100,100,1000000,USD
0003| SYNTH,2026-03-05,99.5,101,98.5,100,100,1000000,USD
0004| SYNTH,2026-03-06,99.5,101,98.5,100,100,1000000,USD
0005| SYNTH,2026-03-09,49.5,50.5,49,50,50,2000000,USD
0006| SYNTH,2026-03-10,49.5,50.5,49,50,50,2000000,USD
0007| SYNTH,2026-03-11,49.5,50.5,49,50,50,2000000,USD
````

## tests/fixtures/AA-02/actions.csv
SHA-256: 434a89354d8cd60cf1c80a7915eaa778cf5a24fbd7f793096e65750be7faf06a
Bytes: 132
Lines: 2

````text
0001| symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref
0002| SYNTH,2026-03-09,stock_split,,,2,1,synthetic-fixture
````

## tests/fixtures/AA-02/expected.json
SHA-256: b9cb123275cb0c3c7d0c46b21615400aea7ef4e4f7fca89329437884f12619d6
Bytes: 1063
Lines: 48

````text
0001| {
0002|   "fixture": "AA-02",
0003|   "splits": [
0004|     {
0005|       "exDate": "2026-03-09",
0006|       "num": "2",
0007|       "den": "1",
0008|       "ratio": "2",
0009|       "priceFactor": "0.5",
0010|       "volumeFactor": "2"
0011|     }
0012|   ],
0013|   "cumulativePriceFactor": "0.5",
0014|   "cumulativeVolumeFactor": "2",
0015|   "cumulativeBySymbol": {
0016|     "SYNTH": {
0017|       "cumulativePriceFactor": "0.5",
0018|       "cumulativeVolumeFactor": "2"
0019|     }
0020|   },
0021|   "splitWindow": {
0022|     "exDate": "2026-03-09",
0023|     "preMedianClose": "50",
0024|     "postMedianClose": "50",
0025|     "priceRatio": "1",
0026|     "preMedianVolume": "2000000",
0027|     "postMedianVolume": "2000000",
0028|     "volumeRatio": "1",
0029|     "expectedPostCloseUnadjusted": "25",
0030|     "hasSplitRecord": true
0031|   },
0032|   "splitWindows": [
0033|     {
0034|       "exDate": "2026-03-09",
0035|       "preMedianClose": "50",
0036|       "postMedianClose": "50",
0037|       "priceRatio": "1",
0038|       "preMedianVolume": "2000000",
0039|       "postMedianVolume": "2000000",
0040|       "volumeRatio": "1",
0041|       "expectedPostCloseUnadjusted": "25",
0042|       "hasSplitRecord": true
0043|     }
0044|   ],
0045|   "jump": null,
0046|   "distributions": [],
0047|   "sessions": []
0048| }
````

## tests/fixtures/AA-02/fixture.json
SHA-256: 0de3874681b72072ac59c3c4f49e7121d3b7aa9d159ec687ab49f459f39b7dc9
Bytes: 790
Lines: 16

````text
0001| {
0002|   "id": "AA-02",
0003|   "title": "2:1 split, history already split-adjusted",
0004|   "config": {
0005|     "priceBasis": "SPLIT_ADJUSTED",
0006|     "volumeBasis": "SPLIT_ADJUSTED",
0007|     "adjCloseSemantics": "TOTAL_RETURN_ADJUSTED",
0008|     "dividendsFieldSemantics": "ORDINARY_ONLY",
0009|     "priceTolerancePct": 8,
0010|     "volumeSupportTolerancePct": 45,
0011|     "sessionPriceTolerancePct": 0.1,
0012|     "sessionVolumeTolerancePct": 0.5
0013|   },
0014|   "expectedStatus": "CONSISTENT",
0015|   "derivation": "Raw pre-split close 100 adjusted by 1/r = 0.5 gives 50, which is what the file shows before and after the ex-date. Price ratio 50/50 = 1 and volume ratio 1 under the declared SPLIT_ADJUSTED basis. expectedPostCloseUnadjusted = 50/2 = 25 shows what the unadjusted expectation would wrongly demand. -> CONSISTENT under declared basis."
0016| }
````
EOF-NO-NEWLINE

## tests/fixtures/AA-02/prices.csv
SHA-256: 4736642d08bc49c85b2366e9b05ab3f7cc0a8b28d20289c5a38aac3b6beb2ab9
Bytes: 346
Lines: 7

````text
0001| symbol,date,open,high,low,close,adj_close,volume,currency
0002| SYNTH,2026-03-04,49.5,50.5,49,50,50,2000000,USD
0003| SYNTH,2026-03-05,49.5,50.5,49,50,50,2000000,USD
0004| SYNTH,2026-03-06,49.5,50.5,49,50,50,2000000,USD
0005| SYNTH,2026-03-09,49.5,50.5,49,50,50,2000000,USD
0006| SYNTH,2026-03-10,49.5,50.5,49,50,50,2000000,USD
0007| SYNTH,2026-03-11,49.5,50.5,49,50,50,2000000,USD
````

## tests/fixtures/AA-03/actions.csv
SHA-256: d15e22bfe5c4b8985fda8c538e37157a345c6451612afd8728545243de373891
Bytes: 79
Lines: 1

````text
0001| symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref
````

## tests/fixtures/AA-03/expected.json
SHA-256: ac9f78908e26aa7602ee2c46fd28df118747b20dc03974fae4da77070a060267
Bytes: 429
Lines: 20

````text
0001| {
0002|   "fixture": "AA-03",
0003|   "splits": [],
0004|   "cumulativePriceFactor": "1",
0005|   "cumulativeVolumeFactor": "1",
0006|   "cumulativeBySymbol": {},
0007|   "splitWindow": null,
0008|   "splitWindows": [],
0009|   "jump": {
0010|     "fromDate": "2026-03-06",
0011|     "toDate": "2026-03-09",
0012|     "priceRatio": "2",
0013|     "windowPriceRatio": "2",
0014|     "candidateRatio": "2",
0015|     "volumeRatio": "1.05",
0016|     "hasSplitRecord": false
0017|   },
0018|   "distributions": [],
0019|   "sessions": []
0020| }
````

## tests/fixtures/AA-03/fixture.json
SHA-256: 6e52f88be30ed9e38bb5e6d21301e79f09d32b70492d87a1f95868e1709afe83
Bytes: 822
Lines: 16

````text
0001| {
0002|   "id": "AA-03",
0003|   "title": "Real price shock that looks like a 2:1 split, no action record",
0004|   "config": {
0005|     "priceBasis": "UNADJUSTED",
0006|     "volumeBasis": "UNADJUSTED",
0007|     "adjCloseSemantics": "TOTAL_RETURN_ADJUSTED",
0008|     "dividendsFieldSemantics": "ORDINARY_ONLY",
0009|     "priceTolerancePct": 8,
0010|     "volumeSupportTolerancePct": 45,
0011|     "sessionPriceTolerancePct": 0.1,
0012|     "sessionVolumeTolerancePct": 0.5
0013|   },
0014|   "expectedStatus": "SUSPECTED_ANOMALY",
0015|   "derivation": "Close ratio across 2026-03-06 -> 2026-03-09 is 100/50 = 2, matching candidate ratio 2. But volume median ratio is 1050000/1000000 = 1.05 (only +5%, far from the x2 a split implies) and there is no split action record. Price ratio alone can never confirm a split -> at most SUSPECTED_ANOMALY, with real price shock as an alternative explanation."
0016| }
````
EOF-NO-NEWLINE

## tests/fixtures/AA-03/prices.csv
SHA-256: fb38e63b3117ecc7987b367e0b1a767dbf787f9923600014efc07ae5f84de16a
Bytes: 355
Lines: 7

````text
0001| symbol,date,open,high,low,close,adj_close,volume,currency
0002| SYNTH,2026-03-04,99.5,101,98.5,100,100,1000000,USD
0003| SYNTH,2026-03-05,99.5,101,98.5,100,100,1000000,USD
0004| SYNTH,2026-03-06,99.5,101,98.5,100,100,1000000,USD
0005| SYNTH,2026-03-09,49.5,50.5,49,50,50,1050000,USD
0006| SYNTH,2026-03-10,49.5,50.5,49,50,50,1050000,USD
0007| SYNTH,2026-03-11,49.5,50.5,49,50,50,1050000,USD
````

## tests/fixtures/AA-04/actions.csv
SHA-256: 0d857de4620a0aa99888893b38d8511e2396ea852a06a2fbc1ca99b86d1f8283
Bytes: 139
Lines: 2

````text
0001| symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref
0002| SYNTH,2026-04-15,cash_dividend,2.00,USD,,,synthetic-fixture
````

## tests/fixtures/AA-04/expected.json
SHA-256: e17d84228e8f47384ba89926987d674ef131ac3b36c20afda8957302f1b50ac1
Bytes: 1126
Lines: 43

````text
0001| {
0002|   "fixture": "AA-04",
0003|   "splits": [],
0004|   "cumulativePriceFactor": "1",
0005|   "cumulativeVolumeFactor": "1",
0006|   "cumulativeBySymbol": {},
0007|   "splitWindow": null,
0008|   "splitWindows": [],
0009|   "jump": null,
0010|   "distributions": [
0011|     {
0012|       "exDate": "2026-04-15",
0013|       "exDates": [
0014|         "2026-04-15"
0015|       ],
0016|       "prevClose": "100",
0017|       "fPrev": "0.98",
0018|       "fEx": "1",
0019|       "mObserved": "0.98",
0020|       "splitFactorProduct": null,
0021|       "mDistribution": "0.98",
0022|       "ordinaryAmount": "2",
0023|       "capitalGainAmount": "0",
0024|       "returnOfCapitalAmount": "0",
0025|       "unknownAmount": "0",
0026|       "mOrdinary": "0.98",
0027|       "mTotal": "0.98",
0028|       "mDoubleCount": "0.98",
0029|       "mUnknownCounted": "0.98",
0030|       "residualOrdinary": "0",
0031|       "residualTotal": "0",
0032|       "residualDoubleCount": "0",
0033|       "residualUnknownCounted": "0",
0034|       "cumulativeObserved": "0.98",
0035|       "cumulativeTheoreticalOrdinary": "0.98",
0036|       "cumulativeTheoreticalTotal": "0.98",
0037|       "cumulativeTheoreticalDoubleCount": "0.98",
0038|       "cumulativeTheoreticalUnknownCounted": "0.98",
0039|       "hasUnknownDistribution": false
0040|     }
0041|   ],
0042|   "sessions": []
0043| }
````

## tests/fixtures/AA-04/fixture.json
SHA-256: 6f2ae7dcea74c812f82f0c11089b379feafb93395cabd18070391a5fa28d2221
Bytes: 639
Lines: 16

````text
0001| {
0002|   "id": "AA-04",
0003|   "title": "Ordinary cash dividend",
0004|   "config": {
0005|     "priceBasis": "UNADJUSTED",
0006|     "volumeBasis": "UNADJUSTED",
0007|     "adjCloseSemantics": "TOTAL_RETURN_ADJUSTED",
0008|     "dividendsFieldSemantics": "ORDINARY_ONLY",
0009|     "priceTolerancePct": 8,
0010|     "volumeSupportTolerancePct": 45,
0011|     "sessionPriceTolerancePct": 0.1,
0012|     "sessionVolumeTolerancePct": 0.5
0013|   },
0014|   "expectedStatus": "CONSISTENT",
0015|   "derivation": "F_prev = 98/100 = 0.98, F_ex = 100/100 = 1, m_observed = F_prev/F_ex = 0.98. Theoretical multiplier m_D = 1 - D/P_prev = 1 - 2/100 = 0.98. Residual 0 under TOTAL_RETURN_ADJUSTED + ORDINARY_ONLY -> CONSISTENT."
0016| }
````
EOF-NO-NEWLINE

## tests/fixtures/AA-04/prices.csv
SHA-256: c5edddf85f5210c553ebe59ef90e273f0404c2db80490e93d6c1dfc54cc01d61
Bytes: 260
Lines: 5

````text
0001| symbol,date,open,high,low,close,adj_close,volume,currency
0002| SYNTH,2026-04-13,99.5,101,98.5,100,98,1000000,USD
0003| SYNTH,2026-04-14,99.5,101,98.5,100,98,1000000,USD
0004| SYNTH,2026-04-15,99.5,101,98.5,100,100,1000000,USD
0005| SYNTH,2026-04-16,99.5,101,98.5,100,100,1000000,USD
````

## tests/fixtures/AA-05/actions.csv
SHA-256: 5fffb9de03d59a6de002d52f8c06d66fcc5d3ae04f503cc834459bded7d461d0
Bytes: 211
Lines: 3

````text
0001| symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref
0002| SYNTH,2026-06-15,cash_dividend,1.20,USD,,,synthetic-fixture
0003| SYNTH,2026-06-15,capital_gain_distribution,3.00,USD,,,synthetic-fixture
````

## tests/fixtures/AA-05/expected.json
SHA-256: 79f795c55dfffe9239a3f54ff6b954535d2a2a3ec3d785d83a3cc856544d32cc
Bytes: 1146
Lines: 43

````text
0001| {
0002|   "fixture": "AA-05",
0003|   "splits": [],
0004|   "cumulativePriceFactor": "1",
0005|   "cumulativeVolumeFactor": "1",
0006|   "cumulativeBySymbol": {},
0007|   "splitWindow": null,
0008|   "splitWindows": [],
0009|   "jump": null,
0010|   "distributions": [
0011|     {
0012|       "exDate": "2026-06-15",
0013|       "exDates": [
0014|         "2026-06-15"
0015|       ],
0016|       "prevClose": "100",
0017|       "fPrev": "0.958",
0018|       "fEx": "1",
0019|       "mObserved": "0.958",
0020|       "splitFactorProduct": null,
0021|       "mDistribution": "0.958",
0022|       "ordinaryAmount": "1.2",
0023|       "capitalGainAmount": "3",
0024|       "returnOfCapitalAmount": "0",
0025|       "unknownAmount": "0",
0026|       "mOrdinary": "0.988",
0027|       "mTotal": "0.958",
0028|       "mDoubleCount": "0.928",
0029|       "mUnknownCounted": "0.958",
0030|       "residualOrdinary": "0.03",
0031|       "residualTotal": "0",
0032|       "residualDoubleCount": "0.03",
0033|       "residualUnknownCounted": "0",
0034|       "cumulativeObserved": "0.958",
0035|       "cumulativeTheoreticalOrdinary": "0.988",
0036|       "cumulativeTheoreticalTotal": "0.958",
0037|       "cumulativeTheoreticalDoubleCount": "0.928",
0038|       "cumulativeTheoreticalUnknownCounted": "0.958",
0039|       "hasUnknownDistribution": false
0040|     }
0041|   ],
0042|   "sessions": []
0043| }
````

## tests/fixtures/AA-05/fixture.json
SHA-256: bf1284e38ad3abe6830b79a44d10c8deb1cf3a9d860a4bdf8c6c8e2b8eb565d8
Bytes: 982
Lines: 16

````text
0001| {
0002|   "id": "AA-05",
0003|   "title": "Capital-gain distribution classification ambiguity",
0004|   "config": {
0005|     "priceBasis": "UNADJUSTED",
0006|     "volumeBasis": "UNADJUSTED",
0007|     "adjCloseSemantics": "TOTAL_RETURN_ADJUSTED",
0008|     "dividendsFieldSemantics": "UNKNOWN",
0009|     "priceTolerancePct": 8,
0010|     "volumeSupportTolerancePct": 45,
0011|     "sessionPriceTolerancePct": 0.1,
0012|     "sessionVolumeTolerancePct": 0.5
0013|   },
0014|   "expectedStatus": "INDETERMINATE",
0015|   "derivation": "F_prev = 95.8/100 = 0.958, m_observed = 0.958. Ordinary-only: 1 - 1.20/100 = 0.988 (residual 0.03). Total distribution: 1 - (1.20+3.00)/100 = 0.958 (residual 0). Double-count trap: if the Dividends field already included the capital gain (4.20) and the separate 3.00 were added again, D = 7.20 -> 0.928 (residual 0.03). Observed factor matches total-distribution counted once. Field semantics are UNKNOWN in this fixture, so the audit must present both interpretations and stay INDETERMINATE rather than silently choosing one."
0016| }
````
EOF-NO-NEWLINE

## tests/fixtures/AA-05/prices.csv
SHA-256: 7a50440526feca4d07aa26d41950b384cd10b98991230a1427df7b900ae0abd3
Bytes: 264
Lines: 5

````text
0001| symbol,date,open,high,low,close,adj_close,volume,currency
0002| SYNTH,2026-06-11,99.5,101,98.5,100,95.8,1000000,USD
0003| SYNTH,2026-06-12,99.5,101,98.5,100,95.8,1000000,USD
0004| SYNTH,2026-06-15,99.5,101,98.5,100,100,1000000,USD
0005| SYNTH,2026-06-16,99.5,101,98.5,100,100,1000000,USD
````

## tests/fixtures/AA-06/actions.csv
SHA-256: 640537e67391891f6c2688827a62f74b212d5406930565fe7dfd738eb26fa023
Bytes: 151
Lines: 2

````text
0001| symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref
0002| SYNTH,2026-07-15,unknown_cash_distribution,2.50,USD,,,synthetic-fixture
````

## tests/fixtures/AA-06/expected.json
SHA-256: 4c16b4f6001f41403104ff7f09cdd44402a9bbdfe568d4c7ad21619ecf9d4408
Bytes: 1127
Lines: 43

````text
0001| {
0002|   "fixture": "AA-06",
0003|   "splits": [],
0004|   "cumulativePriceFactor": "1",
0005|   "cumulativeVolumeFactor": "1",
0006|   "cumulativeBySymbol": {},
0007|   "splitWindow": null,
0008|   "splitWindows": [],
0009|   "jump": null,
0010|   "distributions": [
0011|     {
0012|       "exDate": "2026-07-15",
0013|       "exDates": [
0014|         "2026-07-15"
0015|       ],
0016|       "prevClose": "100",
0017|       "fPrev": "0.975",
0018|       "fEx": "1",
0019|       "mObserved": "0.975",
0020|       "splitFactorProduct": null,
0021|       "mDistribution": "0.975",
0022|       "ordinaryAmount": "0",
0023|       "capitalGainAmount": "0",
0024|       "returnOfCapitalAmount": "0",
0025|       "unknownAmount": "2.5",
0026|       "mOrdinary": "1",
0027|       "mTotal": "1",
0028|       "mDoubleCount": "1",
0029|       "mUnknownCounted": "0.975",
0030|       "residualOrdinary": "0.025",
0031|       "residualTotal": "0.025",
0032|       "residualDoubleCount": "0.025",
0033|       "residualUnknownCounted": "0",
0034|       "cumulativeObserved": "0.975",
0035|       "cumulativeTheoreticalOrdinary": "1",
0036|       "cumulativeTheoreticalTotal": "1",
0037|       "cumulativeTheoreticalDoubleCount": "1",
0038|       "cumulativeTheoreticalUnknownCounted": "0.975",
0039|       "hasUnknownDistribution": true
0040|     }
0041|   ],
0042|   "sessions": []
0043| }
````

## tests/fixtures/AA-06/fixture.json
SHA-256: 4603df4bd4f8d8bf089dbdf0b123d7d28419911b092fcf2e2d058be406c38b18
Bytes: 738
Lines: 16

````text
0001| {
0002|   "id": "AA-06",
0003|   "title": "Unknown cash distribution",
0004|   "config": {
0005|     "priceBasis": "UNADJUSTED",
0006|     "volumeBasis": "UNADJUSTED",
0007|     "adjCloseSemantics": "TOTAL_RETURN_ADJUSTED",
0008|     "dividendsFieldSemantics": "UNKNOWN",
0009|     "priceTolerancePct": 8,
0010|     "volumeSupportTolerancePct": 45,
0011|     "sessionPriceTolerancePct": 0.1,
0012|     "sessionVolumeTolerancePct": 0.5
0013|   },
0014|   "expectedStatus": "INDETERMINATE",
0015|   "derivation": "F_prev = 97.5/100 = 0.975, m_observed = 0.975. Counting the unknown 2.50 gives 1 - 2.50/100 = 0.975 (residual 0), but the distribution type is unknown: it must not be relabelled an ordinary dividend. Ordinary/total interpretations that exclude it give 1 (residual 0.025). Unknown semantics -> INDETERMINATE."
0016| }
````
EOF-NO-NEWLINE

## tests/fixtures/AA-06/prices.csv
SHA-256: 69c50070c589aef9959aa26c6d37c426b908f034cd073c23d425ec3a1e63a622
Bytes: 264
Lines: 5

````text
0001| symbol,date,open,high,low,close,adj_close,volume,currency
0002| SYNTH,2026-07-13,99.5,101,98.5,100,97.5,1000000,USD
0003| SYNTH,2026-07-14,99.5,101,98.5,100,97.5,1000000,USD
0004| SYNTH,2026-07-15,99.5,101,98.5,100,100,1000000,USD
0005| SYNTH,2026-07-16,99.5,101,98.5,100,100,1000000,USD
````

## tests/fixtures/AA-07/actions.csv
SHA-256: d15e22bfe5c4b8985fda8c538e37157a345c6451612afd8728545243de373891
Bytes: 79
Lines: 1

````text
0001| symbol,ex_date,action_type,cash_amount,currency,split_num,split_den,source_ref
````

## tests/fixtures/AA-07/expected.json (part 1/2)
SHA-256: 102f221127f8afeb16a33ed047905e0001579dd66ba97c612e8422f6f6221dcc
Bytes: 881
Lines: 42
Part: 1/2, lines 1-3

````text
0001| {
0002|   "fixture": "AA-07",
0003|   "splits": [],
````

