import type { AuditReport } from '../core/types';
import {
  exportFileName,
  renderFindingsCsv,
  renderReportHtml,
  serializeReport,
} from '../io/export';

interface ExportPanelProps {
  report: AuditReport;
}

function downloadTextFile(fileName: string, text: string, mimeType: string): void {
  const blob = new Blob([text], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Revoke after the click has been dispatched so the download is not cut off.
  window.setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * Export actions for a finished report: the §7.4 JSON, a self-contained
 * offline HTML report, and the findings CSV. Files are generated locally
 * from the in-memory report; nothing is uploaded.
 */
export default function ExportPanel({ report }: ExportPanelProps) {
  return (
    <section className="card export-panel" aria-label="Export report" data-testid="export-panel">
      <h2>Export report</h2>
      <p className="muted">
        This report holds {report.findings.length} findings and{' '}
        {report.inputManifest.length} input-file SHA-256 hashes. All three files are
        generated locally in your browser from this report; your original data is not modified.
      </p>
      <div className="export-actions">
        <div className="export-option">
          <button
            type="button"
            className="btn btn-primary"
            data-testid="export-json"
            onClick={() => downloadTextFile(
              exportFileName(report, 'json'),
              serializeReport(report),
              'application/json',
            )}
          >
            Download report.json
          </button>
          <p className="muted">
            Machine-readable <code>actionaudit.report/v1</code> JSON: input manifest with
            SHA-256 hashes, declared bases and tolerances, status counts, and every
            finding with its evidence and source row references.
          </p>
        </div>
        <div className="export-option">
          <button
            type="button"
            className="btn btn-primary"
            data-testid="export-html"
            onClick={() => downloadTextFile(
              exportFileName(report, 'html'),
              renderReportHtml(report),
              'text/html',
            )}
          >
            Download report.html
          </button>
          <p className="muted">
            A single self-contained HTML file with inline styles and no scripts or
            external resources. It opens offline by double-click and shows the same
            manifest, configuration, limitations, and per-finding evidence.
          </p>
        </div>
        <div className="export-option">
          <button
            type="button"
            className="btn btn-primary"
            data-testid="export-csv"
            onClick={() => downloadTextFile(
              exportFileName(report, 'csv'),
              renderFindingsCsv(report),
              'text/csv',
            )}
          >
            Download findings.csv
          </button>
          <p className="muted">
            One row per finding for spreadsheet review. Evidence columns carry the
            formula id, observed and expected values, and <code>file:row</code> source
            references; formula-injection lead characters are neutralized.
          </p>
        </div>
      </div>
    </section>
  );
}
