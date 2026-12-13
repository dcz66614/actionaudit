import type { AuditFinding, EvidenceItem } from '../core/types';
import { STATUS_COLORS } from './Timeline';

interface EvidenceInspectorProps {
  finding: AuditFinding | null;
}

function EvidenceSection({ title, items }: { title: string; items: EvidenceItem[] }) {
  return (
    <div className="evidence-block">
      <h4>{title}</h4>
      <div className="evidence-items">
        {items.map((item, index) => (
          <details key={`${item.formulaId}-${index}`} className="evidence-item" open>
            <summary className="evidence-head">
              <code>{item.formulaId}</code>
              <span className="muted">
                rows {item.rowRefs.map((ref) => `${ref.file}:${ref.row}`).join(', ')}
              </span>
            </summary>
            <p><strong>Observed:</strong> {item.observed}</p>
            {item.expected !== undefined ? <p><strong>Expected:</strong> {item.expected}</p> : null}
            <p><strong>Source rows:</strong></p>
            <ul className="row-refs">
              {item.rowRefs.map((ref, refIndex) => (
                <li key={`${ref.file}-${ref.row}-${refIndex}`}>{ref.file}:{ref.row}</li>
              ))}
            </ul>
            <p>{item.explanation}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

function StringSection({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="evidence-block">
      <h4>{title}</h4>
      <ul>{items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
    </div>
  );
}

/**
 * Detail view for one finding: header, hypothesis, and the four evidence
 * classes (supporting, counter, alternatives, missing). Evidence items
 * are collapsible via native details/summary. Renders a placeholder when
 * no finding is selected.
 */
export default function EvidenceInspector({ finding }: EvidenceInspectorProps) {
  if (!finding) {
    return (
      <section className="card evidence-inspector" aria-label="Evidence inspector" data-testid="evidence-inspector">
        <h2>Evidence inspector</h2>
        <p className="muted">Select a finding to inspect its supporting evidence, counter-evidence, alternative explanations, and missing evidence.</p>
      </section>
    );
  }

  return (
    <section className="card evidence-inspector" aria-label="Evidence inspector" data-testid="evidence-inspector">
      <h2>Evidence inspector</h2>
      <div className="finding-detail" data-testid="finding-detail">
        <h3>
          {finding.id}
          <span className="status-badge" style={{ backgroundColor: STATUS_COLORS[finding.status] }}>
            {finding.status}
          </span>
        </h3>
        <p className="muted">
          {finding.category}
          {finding.code ? ` · ${finding.code}` : ''}
          {finding.symbol ? ` · ${finding.symbol}` : ''}
          {finding.eventDate ? ` · event ${finding.eventDate}` : ''}
          {` · severity ${finding.severity}`}
        </p>
        <p className="hypothesis">{finding.hypothesis}</p>
        <EvidenceSection title="Supporting evidence" items={finding.supportingEvidence} />
        <EvidenceSection title="Counter-evidence" items={finding.counterEvidence} />
        <StringSection title="Alternative explanations" items={finding.alternatives} />
        <StringSection title="Missing evidence" items={finding.missingEvidence} />
      </div>
    </section>
  );
}
