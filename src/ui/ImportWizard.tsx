import type { Dispatch, SetStateAction } from 'react';
import {
  ACTION_FIELDS,
  INTRADAY_FIELDS,
  PRICE_FIELDS,
  REQUIRED_PRICE_FIELDS,
  type FileRole,
} from '../core/types';
import { HEADER_ALIASES, parseHeaderRecord } from '../io/csv';

export interface ImportedSlot {
  file: File;
  headers: string[];
  /** Standard field -> chosen source header; absent means unmapped. */
  mapping: Record<string, string>;
}

export type ImportSlots = Partial<Record<FileRole, ImportedSlot>>;

const ROLE_FIELDS: Record<FileRole, readonly string[]> = {
  prices: PRICE_FIELDS,
  actions: ACTION_FIELDS,
  intraday: INTRADAY_FIELDS,
};

const ROLE_REQUIRED: Record<FileRole, readonly string[]> = {
  prices: REQUIRED_PRICE_FIELDS,
  actions: ['ex_date', 'action_type'],
  intraday: ['session_date', 'timestamp', 'session', 'open', 'high', 'low', 'close', 'volume'],
};

const ROLE_LABELS: Record<FileRole, { title: string; note: string }> = {
  prices: { title: 'Daily prices', note: 'Required. One row per symbol per trading day.' },
  actions: { title: 'Corporate actions', note: 'Optional. Splits and cash distributions with ex-dates.' },
  intraday: { title: 'Intraday bars', note: 'Optional. Bars with explicit pre / regular / post session labels.' },
};

function normalizeHeader(value: string): string {
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
  return Object.hasOwn(HEADER_ALIASES, normalized)
    ? HEADER_ALIASES[normalized as keyof typeof HEADER_ALIASES]
    : normalized;
}

/**
 * Header preview for the mapping UI. Uses the parser's own quote-aware
 * header record (R-23) so quoted commas/newlines in headers preview
 * exactly as they will parse.
 */
export function previewHeaders(text: string): string[] {
  return parseHeaderRecord(text);
}

export function suggestMapping(role: FileRole, headers: readonly string[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  for (const field of ROLE_FIELDS[role]) {
    const match = headers.find((header) => normalizeHeader(header) === field);
    if (match !== undefined) mapping[field] = match;
  }
  return mapping;
}

export async function slotFromFile(role: FileRole, file: File): Promise<ImportedSlot> {
  const headers = previewHeaders(await file.text());
  return { file, headers, mapping: suggestMapping(role, headers) };
}

export function missingRequiredFields(
  role: FileRole,
  slot: ImportedSlot | undefined,
  defaultSymbol: string,
): string[] {
  if (!slot) return role === 'prices' ? ['prices file'] : [];
  // '' is the explicit "do not read this column" sentinel (R-22); it
  // counts as unmapped for required fields, exactly like an absent key.
  const missing = ROLE_REQUIRED[role].filter(
    (field) => slot.mapping[field] === undefined || slot.mapping[field] === '',
  );
  const symbol = slot.mapping.symbol;
  if ((symbol === undefined || symbol === '') && defaultSymbol.trim() === '') missing.push('symbol');
  return missing;
}

interface ImportWizardProps {
  slots: ImportSlots;
  /** Functional updates only (R-21): merges into the latest slots. */
  onSlotsChange: Dispatch<SetStateAction<ImportSlots>>;
  loadingRoles: ReadonlySet<FileRole>;
  /**
   * Fix-2 N-10: the per-role load generation lives in App so the
   * demo loader and manual selection share one sequence per role.
   * beginLoad allocates a generation and marks the role loading;
   * endLoad clears loading only for the current generation;
   * invalidateLoad supersedes any in-flight read (slot removal).
   */
  beginLoad: (role: FileRole) => number;
  isLoadCurrent: (role: FileRole, seq: number) => boolean;
  endLoad: (role: FileRole, seq: number) => void;
  invalidateLoad: (role: FileRole) => void;
  defaultSymbol: string;
  onDefaultSymbolChange: (value: string) => void;
  onLoadDemo: () => void;
}

export default function ImportWizard({
  slots, onSlotsChange, loadingRoles,
  beginLoad, isLoadCurrent, endLoad, invalidateLoad,
  defaultSymbol, onDefaultSymbolChange, onLoadDemo,
}: ImportWizardProps) {
  const handleFile = async (role: FileRole, file: File | undefined) => {
    if (!file) return;
    const seq = beginLoad(role);
    try {
      const slot = await slotFromFile(role, file);
      if (!isLoadCurrent(role, seq)) return;
      onSlotsChange((previous) => ({ ...previous, [role]: slot }));
    } finally {
      endLoad(role, seq);
    }
  };

  const handleMapping = (role: FileRole, field: string, header: string) => {
    // R-22: "(none)" records the '' sentinel so the parser knows the
    // column must not be read, instead of deleting the key (which the
    // parser would read as "auto-match by standard name").
    onSlotsChange((previous) => {
      const slot = previous[role];
      if (!slot) return previous;
      return { ...previous, [role]: { ...slot, mapping: { ...slot.mapping, [field]: header } } };
    });
  };

  const clearSlot = (role: FileRole) => {
    invalidateLoad(role);
    onSlotsChange((previous) => {
      const next = { ...previous };
      delete next[role];
      return next;
    });
  };

  return (
    <section className="card" aria-label="Import files">
      <div className="card-head">
        <h2>1. Import CSV files</h2>
        <button type="button" className="btn btn-secondary" data-testid="load-demo" onClick={onLoadDemo}>
          Load demo data
        </button>
      </div>
      <p className="muted">
        Files are read in this browser tab only. Nothing is uploaded, and the original bytes are
        never modified — the report records each file&apos;s SHA-256 instead.
      </p>

      {(Object.keys(ROLE_LABELS) as FileRole[]).map((role) => {
        const slot = slots[role];
        const missing = missingRequiredFields(role, slot, defaultSymbol);
        return (
          <div key={role} className="slot" data-testid={`slot-${role}`}>
            <div className="slot-head">
              <h3>
                {ROLE_LABELS[role].title}
                {role === 'prices' ? <span className="required-tag">required</span> : null}
              </h3>
              <input
                type="file"
                accept=".csv,text/csv"
                aria-label={`${ROLE_LABELS[role].title} CSV file`}
                data-testid={`file-${role}`}
                onChange={(event) => void handleFile(role, event.target.files?.[0])}
              />
            </div>
            <p className="muted">{ROLE_LABELS[role].note}</p>
            {loadingRoles.has(role) ? (
              <p className="muted" data-testid={`slot-loading-${role}`}>Reading file…</p>
            ) : null}
            {slot ? (
              <>
                <p className="file-meta">
                  <strong>{slot.file.name}</strong>
                  {' · '}{(slot.file.size / 1024).toFixed(1)} KB
                  {' · '}{slot.headers.length} header columns
                  {' '}
                  <button type="button" className="btn-link" onClick={() => clearSlot(role)}>Remove</button>
                </p>
                <div className="mapping-grid">
                  {ROLE_FIELDS[role].map((field) => {
                    const isMissing = missing.includes(field);
                    return (
                      <label key={field} className={isMissing ? 'mapping-field mapping-missing' : 'mapping-field'}>
                        <span>
                          {field}
                          {ROLE_REQUIRED[role].includes(field) || field === 'symbol' ? ' *' : ''}
                        </span>
                        <select
                          value={slot.mapping[field] ?? ''}
                          data-testid={`mapping-${role}-${field}`}
                          onChange={(event) => handleMapping(role, field, event.target.value)}
                        >
                          <option value="">(none)</option>
                          {slot.headers.map((header) => (
                            <option key={header} value={header}>{header}</option>
                          ))}
                        </select>
                        {isMissing ? <span className="field-error">required — map a column or set a default symbol</span> : null}
                      </label>
                    );
                  })}
                </div>
              </>
            ) : null}
          </div>
        );
      })}

      <label className="default-symbol">
        <span>Default symbol (used when a file has no symbol column)</span>
        <input
          type="text"
          value={defaultSymbol}
          placeholder="e.g. SYNTH"
          data-testid="default-symbol"
          onChange={(event) => onDefaultSymbolChange(event.target.value)}
        />
      </label>
    </section>
  );
}
