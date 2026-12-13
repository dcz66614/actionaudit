import {
  ADJ_CLOSE_SEMANTICS,
  DIVIDENDS_FIELD_SEMANTICS,
  PRICE_BASES,
  validateAuditConfigShape,
  type AuditConfig,
} from '../core/types';

interface ProfilePanelProps {
  config: AuditConfig;
  onChange: (config: AuditConfig) => void;
}

const TOLERANCES: { field: keyof AuditConfig; label: string; note: string }[] = [
  { field: 'priceTolerancePct', label: 'Split price tolerance (%)', note: 'Window-median price ratio vs candidate split ratio.' },
  { field: 'volumeSupportTolerancePct', label: 'Volume support tolerance (%)', note: 'Volume is weak corroboration only; it can never confirm a split.' },
  { field: 'sessionPriceTolerancePct', label: 'Session price tolerance (%)', note: 'Intraday aggregation vs daily OHLC.' },
  { field: 'sessionVolumeTolerancePct', label: 'Session volume tolerance (%)', note: 'Intraday aggregation vs daily volume.' },
];

export default function ProfilePanel({ config, onChange }: ProfilePanelProps) {
  const errors = validateAuditConfigShape(config);

  const setTolerance = (field: keyof AuditConfig, raw: string) => {
    onChange({ ...config, [field]: raw === '' ? Number.NaN : Number(raw) });
  };

  return (
    <section className="card" aria-label="Data profile">
      <h2>2. Declare the data profile</h2>
      <p className="muted">
        Conclusions are only as strong as these declarations. Leaving a basis as UNKNOWN is safe:
        the audit then reports what it observed but never judges a check CONSISTENT on that basis —
        unknown semantics stay INDETERMINATE rather than being guessed.
      </p>

      <div className="profile-grid">
        <label className="mapping-field">
          <span>Price basis (are historical prices split-adjusted?)</span>
          <select
            value={config.priceBasis}
            data-testid="price-basis"
            onChange={(event) => onChange({ ...config, priceBasis: event.target.value as AuditConfig['priceBasis'] })}
          >
            {PRICE_BASES.map((basis) => <option key={basis} value={basis}>{basis}</option>)}
          </select>
        </label>
        <label className="mapping-field">
          <span>Volume basis (is historical volume split-adjusted?)</span>
          <select
            value={config.volumeBasis}
            data-testid="volume-basis"
            onChange={(event) => onChange({ ...config, volumeBasis: event.target.value as AuditConfig['volumeBasis'] })}
          >
            {PRICE_BASES.map((basis) => <option key={basis} value={basis}>{basis}</option>)}
          </select>
        </label>
        <label className="mapping-field">
          <span>Adj Close semantics</span>
          <select
            value={config.adjCloseSemantics}
            data-testid="adj-close-semantics"
            onChange={(event) => onChange({ ...config, adjCloseSemantics: event.target.value as AuditConfig['adjCloseSemantics'] })}
          >
            {ADJ_CLOSE_SEMANTICS.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label className="mapping-field">
          <span>Dividends field semantics</span>
          <select
            value={config.dividendsFieldSemantics}
            data-testid="dividends-semantics"
            onChange={(event) => onChange({ ...config, dividendsFieldSemantics: event.target.value as AuditConfig['dividendsFieldSemantics'] })}
          >
            {DIVIDENDS_FIELD_SEMANTICS.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <span className="field-note">
            cash_dividend records transcribe your source Dividends field as-is. Choose
            INCLUDES_CAPITAL_GAINS when that field already contains capital-gain distributions —
            the audit then subtracts the separately listed capital gains to derive the ordinary
            amount instead of counting them twice.
          </span>
        </label>
      </div>

      <h3>Tolerances</h3>
      <p className="muted">Heuristic defaults for synthetic validation, not industry standards. Tolerances only mark support; they never upgrade a finding.</p>
      <div className="profile-grid">
        {TOLERANCES.map(({ field, label, note }) => {
          const value = config[field] as number;
          return (
            <label key={field} className="mapping-field">
              <span>{label}</span>
              <input
                type="number"
                step="0.1"
                min="0"
                value={Number.isNaN(value) ? '' : value}
                data-testid={`tolerance-${field}`}
                onChange={(event) => setTolerance(field, event.target.value)}
              />
              <span className="field-note">{note}</span>
            </label>
          );
        })}
      </div>

      {errors.length > 0 ? (
        <div className="error-box" role="alert">
          <strong>Profile is not runnable yet:</strong>
          <ul>
            {errors.map((error) => <li key={error}>{error}</li>)}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
