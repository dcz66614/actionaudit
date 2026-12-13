import type { AuditReport, AuditStatus } from '../core/types';

export const STATUS_LABELS: Record<AuditStatus, string> = {
  CONSISTENT: 'Consistent',
  SUSPECTED_ANOMALY: 'Suspected anomaly',
  CONFIRMED_INCONSISTENCY: 'Confirmed inconsistency',
  INDETERMINATE: 'Indeterminate',
};

export const STATUS_ORDER: AuditStatus[] = [
  'CONSISTENT', 'SUSPECTED_ANOMALY', 'CONFIRMED_INCONSISTENCY', 'INDETERMINATE',
];

interface OverviewProps {
  report: AuditReport;
  symbolCount: number;
}

export default function Overview({ report, symbolCount }: OverviewProps) {
  const { config } = report;
  return (
    <section className="card" aria-label="Overview">
      <h2>Audit overview</h2>
      <p className="muted">
        {report.findings.length} findings across {symbolCount} symbol{symbolCount === 1 ? '' : 's'}
        {' · '}report {report.schemaVersion} · created {report.createdAt}
      </p>

      <div className="status-cards">
        {STATUS_ORDER.map((status) => (
          <div key={status} className={`status-card status-${status.toLowerCase()}`}>
            <span className="status-count">{report.summary[status]}</span>
            <span className="status-name">{status}</span>
            <span className="status-label">{STATUS_LABELS[status]}</span>
          </div>
        ))}
      </div>
      <p className="muted">
        These are plain per-status counts. ActionAudit deliberately computes no aggregate score —
        a single number would hide exactly the counter-evidence this report exists to show.
      </p>

      <h3>Input manifest</h3>
      <table className="data-table">
        <thead>
          <tr><th>Role</th><th>File</th><th>Rows</th><th>Bytes</th><th>SHA-256</th></tr>
        </thead>
        <tbody>
          {report.inputManifest.map((entry) => (
            <tr key={`${entry.role}-${entry.fileName}`} data-testid={`manifest-row-${entry.role}`}>
              <td>{entry.role}</td>
              <td>{entry.fileName}</td>
              <td data-testid={`manifest-rowcount-${entry.role}`}>{entry.rowCount}</td>
              <td>{entry.byteSize}</td>
              <td><code title={entry.sha256}>{entry.sha256.slice(0, 12)}…</code></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Declared profile</h3>
      <table className="data-table config-table">
        <tbody>
          <tr><th>Price basis</th><td>{config.priceBasis}</td><th>Volume basis</th><td>{config.volumeBasis}</td></tr>
          <tr><th>Adj Close semantics</th><td>{config.adjCloseSemantics}</td><th>Dividends field semantics</th><td>{config.dividendsFieldSemantics}</td></tr>
          <tr>
            <th>Tolerances (%)</th>
            <td colSpan={3}>
              price {config.priceTolerancePct} · volume support {config.volumeSupportTolerancePct}
              {' · '}session price {config.sessionPriceTolerancePct} · session volume {config.sessionVolumeTolerancePct}
            </td>
          </tr>
        </tbody>
      </table>

      <h3>Limitations</h3>
      <ul className="limitations">
        {report.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
      </ul>
    </section>
  );
}
