# ActionAudit 0.1.0

ActionAudit is a local-first browser workbench for auditing corporate actions and price adjustments in user-supplied CSVs. It leaves the source files intact and performs the audit offline without fetching market data.

- Declare how prices, volumes, adjusted close, and dividends were represented at the source.
- Examine split price and volume evidence, compare distribution interpretations that account for capital gains, and compare regular-only and all-session intraday aggregates with daily rows.
- Inspect supporting evidence, counter-evidence, alternative explanations, missing evidence, and source row references. Review the SHA-256 input manifest and export JSON, self-contained HTML, or findings CSV.

| Conclusion | Meaning |
| --- | --- |
| `CONSISTENT` | The checks found no contradiction within the declared basis and scope. |
| `SUSPECTED_ANOMALY` | Heuristic evidence supports an anomaly and reasonable alternative explanations remain. |
| `CONFIRMED_INCONSISTENCY` | A deterministic formula is violated under an explicit basis with sufficient input. |
| `INDETERMINATE` | Essential evidence is missing or insufficient for a reliable judgment. |

Checks that depend on an unknown basis cannot return `CONSISTENT`. A price jump without an action record cannot return `CONFIRMED_INCONSISTENCY`. See the [README limits](../../../README.md#limits) and [data dictionary](../../../docs/DATA_DICTIONARY.md#report-schema) for the input limits, heuristic assumptions, and report disclosures.
