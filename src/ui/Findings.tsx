import { useEffect, useMemo, useState } from 'react';
import {
  AUDIT_STATUSES,
  FINDING_CATEGORIES,
  type AuditFinding,
} from '../core/types';
import { STATUS_COLORS } from './Timeline';

interface FindingsProps {
  findings: AuditFinding[];
  selectedFindingId: string | null;
  onSelectFinding: (id: string) => void;
}

/**
 * Filter bar plus the selectable findings list. The detail view for the
 * selected finding lives in EvidenceInspector (T011); this component only
 * filters, lists, and reports the selection.
 */
const FINDINGS_PAGE_SIZE = 250;

export default function Findings({ findings, selectedFindingId, onSelectFinding }: FindingsProps) {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [symbolFilter, setSymbolFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [expanded, setExpanded] = useState(false);

  const symbols = useMemo(
    () => [...new Set(findings.map((f) => f.symbol).filter((s): s is string => s !== undefined))].sort(),
    [findings],
  );

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return findings.filter((finding) => {
      if (statusFilter !== 'ALL' && finding.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && finding.category !== categoryFilter) return false;
      if (symbolFilter !== 'ALL' && finding.symbol !== symbolFilter) return false;
      if (needle !== '') {
        const haystack = `${finding.id} ${finding.code ?? ''} ${finding.hypothesis}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [findings, statusFilter, categoryFilter, symbolFilter, search]);

  // Render at most one page of rows: a 250k-bar audit yields thousands
  // of findings, and painting every row delays the results view. The
  // full list is one click away, and selecting a finding outside the
  // rendered page (e.g. from the timeline) expands the list.
  const rendered = expanded ? visible : visible.slice(0, FINDINGS_PAGE_SIZE);
  useEffect(() => {
    setExpanded(false);
  }, [statusFilter, categoryFilter, symbolFilter, search, findings]);
  useEffect(() => {
    if (selectedFindingId === null || expanded) return;
    const index = visible.findIndex((finding) => finding.id === selectedFindingId);
    if (index >= FINDINGS_PAGE_SIZE) setExpanded(true);
  }, [selectedFindingId, visible, expanded]);

  return (
    <section className="card findings-card" aria-label="Findings">
      <h2>Findings</h2>
      <div className="filter-bar">
        <label>
          Status
          <select value={statusFilter} data-testid="filter-status" onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="ALL">All statuses</option>
            {AUDIT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <label>
          Category
          <select value={categoryFilter} data-testid="filter-category" onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="ALL">All categories</option>
            {FINDING_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </label>
        <label>
          Symbol
          <select value={symbolFilter} data-testid="filter-symbol" onChange={(event) => setSymbolFilter(event.target.value)}>
            <option value="ALL">All symbols</option>
            {symbols.map((symbol) => <option key={symbol} value={symbol}>{symbol}</option>)}
          </select>
        </label>
        <label>
          Search
          <input
            type="search"
            value={search}
            placeholder="hypothesis or code"
            data-testid="filter-search"
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        {/* Fix-2 N-12: the count states rendered vs matching vs total,
            so it never claims more rows are on screen than are. */}
        <span className="muted" data-testid="findings-count">
          Showing {rendered.length} of {visible.length} matching findings ({findings.length} total)
        </span>
      </div>

      <div className="findings-list">
          {visible.length === 0 ? <p className="muted">No findings match these filters.</p> : null}
          {rendered.map((finding) => (
            <button
              key={finding.id}
              type="button"
              className={finding.id === selectedFindingId ? 'finding-row finding-selected' : 'finding-row'}
              data-testid={`finding-row-${finding.id}`}
              data-category={finding.category}
              data-status={finding.status}
              onClick={() => onSelectFinding(finding.id)}
            >
              <span className="finding-row-head">
                <strong>{finding.id}</strong>
                <span className="status-badge" style={{ backgroundColor: STATUS_COLORS[finding.status] }}>
                  {finding.status}
                </span>
                <span className="muted">
                  {finding.category}
                  {finding.code ? ` · ${finding.code}` : ''}
                  {finding.symbol ? ` · ${finding.symbol}` : ''}
                  {finding.eventDate ? ` · ${finding.eventDate}` : ''}
                </span>
              </span>
              <span className="finding-hypothesis">{finding.hypothesis}</span>
            </button>
          ))}
          {!expanded && visible.length > rendered.length ? (
            <button
              type="button"
              className="btn btn-secondary"
              data-testid="show-all-findings"
              onClick={() => setExpanded(true)}
            >
              Show all {visible.length} findings
            </button>
          ) : null}
      </div>
    </section>
  );
}
