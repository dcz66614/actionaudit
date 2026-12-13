import {
  AUDIT_STATUSES,
  type AuditFinding,
  type AuditReport,
  type EvidenceItem,
  type FileRole,
  type InputManifestEntry,
} from '../core/types';

// T009 owns the report-data half of export: input-file identity (SHA-256
// manifest) and the Book §7.4 JSON serialization. T011 adds the HTML and
// findings-CSV renderers below; serializeReport behavior is unchanged.

/**
 * SHA-256 of the original file bytes as lowercase hex, via WebCrypto.
 * Missing bytes throw: a hash is never fabricated or placeholder-filled
 * (Plan §0.4, T009 failure fallback).
 */
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  if (bytes === undefined || bytes === null || !(bytes instanceof Uint8Array)) {
    throw new TypeError('sha256Hex requires the original file bytes as a Uint8Array.');
  }
  const digest = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes));
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Builds one input-manifest entry. `rowCount` is the number of data
 * records the tokenizer encountered for the file (header excluded;
 * fix-4 K-07: parsed + dropped + encountered-but-unprocessed; only a
 * row-limit rejection caps the count at the limit plus one, fix-5
 * L-04); `byteSize` and `sha256` describe the untouched original
 * bytes.
 */
export async function buildManifestEntry(
  role: FileRole,
  fileName: string,
  bytes: Uint8Array,
  rowCount: number,
): Promise<InputManifestEntry> {
  if (!Number.isInteger(rowCount) || rowCount < 0) {
    throw new RangeError(`rowCount must be a non-negative integer; received ${rowCount}.`);
  }
  const sha256 = await sha256Hex(bytes);
  return { role, fileName, byteSize: bytes.byteLength, rowCount, sha256 };
}

function serializeEvidence(item: EvidenceItem): Record<string, unknown> {
  const serialized: Record<string, unknown> = {
    formula_id: item.formulaId,
    observed: item.observed,
  };
  if (item.expected !== undefined) serialized.expected = item.expected;
  serialized.row_refs = item.rowRefs.map((ref) => ({ file: ref.file, row: ref.row }));
  serialized.explanation = item.explanation;
  return serialized;
}

function serializeFinding(finding: AuditFinding): Record<string, unknown> {
  const serialized: Record<string, unknown> = {
    id: finding.id,
    category: finding.category,
  };
  if (finding.code !== undefined) serialized.code = finding.code;
  serialized.status = finding.status;
  serialized.severity = finding.severity;
  if (finding.symbol !== undefined) serialized.symbol = finding.symbol;
  if (finding.eventDate !== undefined) serialized.event_date = finding.eventDate;
  serialized.hypothesis = finding.hypothesis;
  serialized.supporting_evidence = finding.supportingEvidence.map(serializeEvidence);
  serialized.counter_evidence = finding.counterEvidence.map(serializeEvidence);
  serialized.alternatives = [...finding.alternatives];
  serialized.missing_evidence = [...finding.missingEvidence];
  return serialized;
}

/**
 * Serializes a report to the Book §7.4 `actionaudit.report/v1` JSON shape:
 * snake_case keys in a fixed order, optional keys omitted (never null) when
 * undefined, and `raw_data_modified` always false. Identical reports
 * serialize byte-identically.
 */
export function serializeReport(report: AuditReport): string {
  const serialized = {
    schema_version: report.schemaVersion,
    app_version: report.appVersion,
    created_at: report.createdAt,
    input_manifest: report.inputManifest.map((entry) => ({
      role: entry.role,
      file_name: entry.fileName,
      sha256: entry.sha256,
      bytes: entry.byteSize,
      rows: entry.rowCount,
    })),
    config: {
      price_basis: report.config.priceBasis,
      volume_basis: report.config.volumeBasis,
      adj_close_semantics: report.config.adjCloseSemantics,
      dividends_field_semantics: report.config.dividendsFieldSemantics,
      price_tolerance_pct: report.config.priceTolerancePct,
      volume_support_tolerance_pct: report.config.volumeSupportTolerancePct,
      session_price_tolerance_pct: report.config.sessionPriceTolerancePct,
      session_volume_tolerance_pct: report.config.sessionVolumeTolerancePct,
    },
    summary: {
      consistent: report.summary.CONSISTENT,
      suspected_anomaly: report.summary.SUSPECTED_ANOMALY,
      confirmed_inconsistency: report.summary.CONFIRMED_INCONSISTENCY,
      indeterminate: report.summary.INDETERMINATE,
    },
    findings: report.findings.map(serializeFinding),
    limitations: [...report.limitations],
    raw_data_modified: report.rawDataModified,
  };
  return JSON.stringify(serialized, null, 2);
}

/** Escapes the five HTML-special characters. Every dynamic string in the
 *  HTML report passes through here (T011 acceptance: HTML escaping). */
export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const FORMULA_LEAD_CHARS = new Set(['=', '+', '-', '@', '|', '%']);
// Prefix characters stripped before the guard decision (S-01): all
// Unicode whitespace (\s covers NBSP, EM/IDEOGRAPHIC SPACE, BOM, VT, FF,
// LF, CR, tab, space), zero-width characters, and C0/DEL control chars.
const GUARD_PREFIX_PATTERN = /^[\s\u200B\u200C\u200D\uFEFF\u0000-\u001F\u007F]+/u;

/**
 * Spreadsheet formula-injection guard (OWASP, hardened by S-01): after
 * stripping any whitespace / zero-width / control-character prefix, a
 * value whose first remaining character is one of `= + - @ | %` is
 * prefixed with a single quote so spreadsheet apps treat it as text,
 * never a formula. The guard does not rely on the CSV parser's trim:
 * control-prefixed symbols survive parsing and must still be guarded.
 */
function guardFormulaLead(text: string): string {
  if (text.length === 0) return text;
  const stripped = text.replace(GUARD_PREFIX_PATTERN, '');
  const first = stripped[0];
  if (first !== undefined && FORMULA_LEAD_CHARS.has(first)) {
    return `'${text}`;
  }
  return text;
}

/**
 * Encodes one CSV field per RFC 4180 plus the formula-injection guard:
 * fields containing a comma, quote, CR, or LF are wrapped in double
 * quotes with inner quotes doubled.
 */
export function csvField(text: string): string {
  const guarded = guardFormulaLead(text);
  if (/[",\r\n]/.test(guarded)) {
    return `"${guarded.replaceAll('"', '""')}"`;
  }
  return guarded;
}

function evidenceCsvText(items: EvidenceItem[]): string {
  return items.map((item) => {
    const rows = item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(';');
    const expected = item.expected !== undefined
      ? ` expected=${guardFormulaLead(item.expected)}`
      : '';
    return `${item.formulaId} observed=${guardFormulaLead(item.observed)}${expected} rows=${rows} :: ${item.explanation}`;
  }).join(' | ');
}

export const FINDINGS_CSV_HEADER = [
  'id', 'category', 'code', 'status', 'severity', 'symbol', 'event_date',
  'hypothesis', 'supporting_evidence', 'counter_evidence', 'alternatives',
  'missing_evidence',
] as const;

/**
 * Renders findings as RFC 4180 CSV (CRLF line endings). Evidence columns
 * use `formulaId observed=… expected=… rows=file:row;file:row ::
 * explanation`, items joined by ` | `; alternatives and missing evidence
 * are joined by ` | `. Every text field passes the formula-injection
 * guard via csvField.
 */
export function renderFindingsCsv(report: AuditReport): string {
  const lines = [FINDINGS_CSV_HEADER.join(',')];
  for (const finding of report.findings) {
    const fields = [
      finding.id,
      finding.category,
      finding.code ?? '',
      finding.status,
      finding.severity,
      finding.symbol ?? '',
      finding.eventDate ?? '',
      finding.hypothesis,
      evidenceCsvText(finding.supportingEvidence),
      evidenceCsvText(finding.counterEvidence),
      finding.alternatives.join(' | '),
      finding.missingEvidence.join(' | '),
    ];
    lines.push(fields.map(csvField).join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}

function evidenceHtmlList(title: string, items: EvidenceItem[]): string {
  const rendered = items.map((item) => {
    const rows = item.rowRefs
      .map((ref) => `<li>${escapeHtml(ref.file)}:${ref.row}</li>`)
      .join('');
    const expected = item.expected !== undefined
      ? `<p><strong>Expected:</strong> ${escapeHtml(item.expected)}</p>`
      : '';
    return `<li><p><code>${escapeHtml(item.formulaId)}</code></p>`
      + `<p><strong>Observed:</strong> ${escapeHtml(item.observed)}</p>${expected}`
      + `<p><strong>Rows:</strong></p><ul class="row-refs">${rows}</ul>`
      + `<p>${escapeHtml(item.explanation)}</p></li>`;
  }).join('');
  return `<h4>${escapeHtml(title)}</h4><ul class="evidence">${rendered}</ul>`;
}

function stringListHtml(title: string, items: string[]): string {
  const rendered = items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  return `<h4>${escapeHtml(title)}</h4><ul>${rendered}</ul>`;
}

function findingHtml(finding: AuditFinding): string {
  const meta = [
    finding.category,
    finding.code ?? '',
    finding.symbol ?? '',
    finding.eventDate !== undefined ? `event ${finding.eventDate}` : '',
    `severity ${finding.severity}`,
  ].filter((part) => part !== '').join(' · ');
  return `<article class="finding"><h3>${escapeHtml(finding.id)} `
    + `<span class="badge badge-${escapeHtml(finding.status.toLowerCase())}">${escapeHtml(finding.status)}</span></h3>`
    + `<p class="muted">${escapeHtml(meta)}</p>`
    + `<p class="hypothesis">${escapeHtml(finding.hypothesis)}</p>`
    + evidenceHtmlList('Supporting evidence', finding.supportingEvidence)
    + evidenceHtmlList('Counter-evidence', finding.counterEvidence)
    + stringListHtml('Alternative explanations', finding.alternatives)
    + stringListHtml('Missing evidence', finding.missingEvidence)
    + '</article>';
}

const REPORT_HTML_STYLE = [
  'body{font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#172432;background:#f4f6f8;margin:0;padding:2rem 1rem}',
  'main{max-width:60rem;margin:0 auto;background:#fff;border:1px solid #d5dce3;border-radius:.75rem;padding:2rem}',
  'h1{margin-top:0}h2{border-top:1px solid #d5dce3;padding-top:1.25rem}',
  'table{border-collapse:collapse;width:100%;margin:.5rem 0 1rem;font-size:.92rem}',
  'th,td{border:1px solid #d5dce3;padding:.4rem .6rem;text-align:left;vertical-align:top;word-break:break-word}',
  'th{background:#eef2f6}.muted{color:#55636f}.hash{font-family:monospace;font-size:.8rem;word-break:break-all}',
  '.finding{border:1px solid #d5dce3;border-radius:.5rem;padding:1rem 1.25rem;margin:1rem 0}',
  '.badge{color:#fff;font-size:.72rem;font-weight:700;padding:.15rem .5rem;border-radius:999px}',
  '.badge-consistent{background:#1a7f37}.badge-suspected_anomaly{background:#b45309}',
  '.badge-confirmed_inconsistency{background:#b91c1c}.badge-indeterminate{background:#6b7280}',
  '.evidence{list-style:none;padding:0}.evidence li{border:1px solid #d5dce3;border-radius:.375rem;padding:.5rem .75rem;margin:.5rem 0}',
  '.row-refs{font-family:monospace;font-size:.85rem}footer{color:#55636f;border-top:1px solid #d5dce3;margin-top:2rem;padding-top:1rem}',
].join('');

/**
 * Renders a self-contained, offline HTML report: one file, inline styles,
 * no scripts and no external resources, so it opens by double-click with
 * no network. Every dynamic string is escaped via escapeHtml. The four
 * status counts are shown as counts only; there is no aggregate score.
 */
export function renderReportHtml(report: AuditReport): string {
  const summaryRows = AUDIT_STATUSES.map((status) => (
    `<tr><th>${escapeHtml(status)}</th><td>${report.summary[status]}</td></tr>`
  )).join('');
  const manifestRows = report.inputManifest.map((entry) => (
    `<tr><td>${escapeHtml(entry.role)}</td><td>${escapeHtml(entry.fileName)}</td>`
    + `<td>${entry.rowCount}</td><td>${entry.byteSize}</td>`
    + `<td class="hash">${escapeHtml(entry.sha256)}</td></tr>`
  )).join('');
  const configRows = [
    ['price_basis', report.config.priceBasis],
    ['volume_basis', report.config.volumeBasis],
    ['adj_close_semantics', report.config.adjCloseSemantics],
    ['dividends_field_semantics', report.config.dividendsFieldSemantics],
    ['price_tolerance_pct', String(report.config.priceTolerancePct)],
    ['volume_support_tolerance_pct', String(report.config.volumeSupportTolerancePct)],
    ['session_price_tolerance_pct', String(report.config.sessionPriceTolerancePct)],
    ['session_volume_tolerance_pct', String(report.config.sessionVolumeTolerancePct)],
  ].map(([key, value]) => `<tr><th>${escapeHtml(key!)}</th><td>${escapeHtml(value!)}</td></tr>`).join('');
  const limitations = report.limitations
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');
  const findings = report.findings.map(findingHtml).join('');

  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    + `<title>ActionAudit report ${escapeHtml(report.createdAt)}</title>\n`
    + `<style>${REPORT_HTML_STYLE}</style>\n</head>\n<body>\n<main>\n`
    + '<h1>ActionAudit report</h1>\n'
    + `<p>Generated: ${escapeHtml(report.createdAt)}<br>`
    + `Schema: ${escapeHtml(report.schemaVersion)}<br>`
    + `App version: ${escapeHtml(report.appVersion)}</p>\n`
    + '<h2>Summary (counts by status)</h2>\n'
    + `<table><thead><tr><th>Status</th><th>Findings</th></tr></thead><tbody>${summaryRows}</tbody></table>\n`
    + '<h2>Input manifest</h2>\n'
    + '<table><thead><tr><th>Role</th><th>File</th><th>Rows</th><th>Bytes</th><th>SHA-256</th></tr></thead>'
    + `<tbody>${manifestRows}</tbody></table>\n`
    + '<h2>Audit configuration (declared bases and tolerances)</h2>\n'
    + `<table><tbody>${configRows}</tbody></table>\n`
    + '<h2>Limitations</h2>\n'
    + `<ul>${limitations}</ul>\n`
    + `<h2>Findings (${report.findings.length})</h2>\n`
    + `${findings}\n`
    + '<footer><p>Generated locally by ActionAudit in your browser. '
    + 'This file makes no external requests and works fully offline. '
    + 'Your original input data was not modified (raw_data_modified: false). '
    + 'Row references use the 1-based physical line of each source file, header included, '
    + 'and each source file is identified by the SHA-256 in the input manifest.</p></footer>\n'
    + '</main>\n</body>\n</html>\n';
}

/**
 * Download file name for an export: `actionaudit-report-<date>.json|html`
 * or `actionaudit-findings-<date>.csv`, where <date> is the date part of
 * the report's createdAt with any non-alphanumeric character replaced by
 * a dash.
 */
export function exportFileName(report: AuditReport, kind: 'json' | 'html' | 'csv'): string {
  const datePart = report.createdAt.slice(0, 10).replace(/[^A-Za-z0-9-]/g, '-');
  const safeDate = datePart === '' ? 'undated' : datePart;
  return kind === 'csv'
    ? `actionaudit-findings-${safeDate}.csv`
    : `actionaudit-report-${safeDate}.${kind}`;
}
