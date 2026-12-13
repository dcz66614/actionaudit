# ActionAudit

ActionAudit is a local-first workbench for auditing corporate actions and price adjustments in CSV files you supply. It explains the evidence for each finding and leaves the source data intact. It never repairs prices or fetches market data.

## Run locally

Use Node.js 24.x.

```sh
npm ci
npm run dev
```

To serve the production build locally, run `npm run build` followed by `npm run preview`.

```sh
npm run typecheck
npm run test
npm run build
npm run verify:fixtures
npm run verify:release
```

`verify:fixtures` uses Python 3 for the independent fixture calculations. `verify:release` works in the packaged checkout and in a clean extract of the source ZIP. To run the browser tests, install Chromium with `npx playwright install chromium`, build the app, and run `npm run test:e2e`. Installing dependencies and Chromium may require internet access. See the [environment record](evidence/environment/T001.md) for the workspace cache settings.

## Audit your CSVs

1. Import a daily prices and volume CSV. Add a corporate actions CSV and an intraday bars CSV if available. Confirm the column mappings and supply a symbol if needed. See the [CSV schemas](docs/DATA_DICTIONARY.md#csv-and-parsed-row-contracts).
2. Declare the price basis, volume basis, adjusted-close semantics, and whether the source Dividends field already includes capital gains. Use `UNKNOWN` for each basis you cannot establish. The audit uses your declarations when it evaluates the data.
3. Run the audit. Use the timeline and Evidence Inspector to see each finding's supporting evidence, counter-evidence, alternative explanations, missing evidence, and original CSV row references.
4. Export the JSON report, self-contained offline HTML report, or findings CSV.

The split audit checks price and volume together, with volume as weak corroboration. The distribution audit compares adjustment factors under ordinary-dividend and capital-gains-inclusive interpretations and checks for double counting. Session-aware aggregation compares regular-only and all-session intraday OHLCV against daily rows using the supplied session labels. The report includes a SHA-256 manifest of the original input bytes and serializes deterministically for identical report inputs, including the generation timestamp.

## Four-state conclusions

| State | Meaning |
| --- | --- |
| `CONSISTENT` | The checks found no contradiction within the declared basis and scope. Data authenticity and completeness are outside this conclusion. |
| `SUSPECTED_ANOMALY` | Heuristic evidence supports an anomaly and reasonable alternative explanations remain. |
| `CONFIRMED_INCONSISTENCY` | A deterministic formula is violated under an explicit basis with sufficient input. |
| `INDETERMINATE` | An essential basis, action record, session label, or data item is missing or insufficient for a reliable judgment. |

A check that depends on an `UNKNOWN` basis can never yield `CONSISTENT`. A price jump without an action record can reach at most `SUSPECTED_ANOMALY`, never `CONFIRMED_INCONSISTENCY`.

## Limits

An audit accepts up to 20 symbols, 100,000 daily price rows, 10,000 corporate action rows, 250,000 intraday rows, and 25 MiB per file. The split check uses a five-trading-day median-window heuristic. Tolerances are heuristics. Data authenticity is outside the audit's scope. Findings do not constitute investment advice. See the [data dictionary and report limitations](docs/DATA_DICTIONARY.md#report-schema).

## Privacy and offline use

Once set up, the audit runs entirely in the browser tab and its worker, with zero external requests and no telemetry. User data is never uploaded or persisted in localStorage or IndexedDB. The original files are never modified. You choose when to download a report.

## License

ActionAudit is distributed under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for dependency licenses.
