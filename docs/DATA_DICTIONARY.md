# ActionAudit data dictionary

T002 freezes the standard types, CSV field names, audit configuration, report shape, and worker messages for ActionAudit. [Project Book §§6–7](https://drive.google.com/file/d/1lQ6rbv4DqQ9UMio16xoz39rsiY2NFj0a/view) · [Implementation Plan §4](https://drive.google.com/file/d/1IhjaMhicbiTQ92ZkzuW1ITPVQjjyo63Q/view)

## Numeric policy

T001 locks `decimal.js` at 10.6.0. Parse prices and cash amounts directly from decimal strings into `Decimal`. Passing through a JavaScript `number` first loses exact decimal information. Store volume as non-negative `bigint` and both split parts as positive `bigint`. The ratio `r = split_num / split_den` is a positive rational in new shares per old share. Preserve both parts for calculations so integer division cannot truncate a fractional ratio.

Integer fields (`volume`, `split_num`, `split_den`) accept an optional leading `+`/`-` sign followed by digits and parse to `bigint` (fix-3 M-10): a signed value is a parsed number, so a negative volume reports `INVALID_VOLUME` and a non-positive split part reports `INVALID_SPLIT_RATIO` — deterministic contradictions (`CONFIRMED_INCONSISTENCY`) raised by validation. Text that is not a signed integer (decimals, grouped numbers, words) remains a parse failure (`INVALID_NUMBER`, `INDETERMINATE`).

## Enum values

### AuditStatus (Book §6.5)

| Value | Meaning |
| --- | --- |
| `CONFIRMED_INCONSISTENCY` | A deterministic formula is violated under an explicit basis with sufficient input. |
| `SUSPECTED_ANOMALY` | Heuristic evidence supports an anomaly and reasonable alternative explanations remain. |
| `CONSISTENT` | The checks found no contradiction within the declared basis and scope. Data authenticity and completeness are outside this conclusion. |
| `INDETERMINATE` | An essential basis, action record, session label, or data item is missing or insufficient for a reliable judgment. |

### Severity

| Value | Meaning |
| --- | --- |
| `INFO` | Informational finding. |
| `LOW` | Low-severity finding. |
| `MEDIUM` | Moderate-severity finding. |
| `HIGH` | High-severity finding. |

### PriceBasis and VolumeBasis

Both types use the same values. Declare the price and volume bases independently.

| Value | Meaning |
| --- | --- |
| `UNADJUSTED` | The series uses the historical share basis in effect on each observation date. |
| `SPLIT_ADJUSTED` | Historical values have been converted to account for splits. |
| `UNKNOWN` | The basis is unspecified or unverified. |

### AdjCloseSemantics

| Value | Meaning |
| --- | --- |
| `TOTAL_RETURN_ADJUSTED` | The adjusted close is declared to reflect total-return adjustments. |
| `PROVIDER_DEFINED` | The adjusted close follows the data provider's stated methodology. |
| `UNKNOWN` | The adjusted-close methodology is unspecified or unverified. |

### DividendsFieldSemantics

| Value | Meaning |
| --- | --- |
| `ORDINARY_ONLY` | The source dividend field includes ordinary cash dividends only. |
| `INCLUDES_CAPITAL_GAINS` | The source dividend field already includes capital gain distributions. |
| `UNKNOWN` | Whether the source dividend field includes capital gains is unspecified or unverified. |

### ActionType

| Value | Meaning |
| --- | --- |
| `cash_dividend` | Ordinary cash dividend. |
| `capital_gain_distribution` | Cash distribution of capital gains. |
| `return_of_capital` | Cash classified as a return of capital. |
| `stock_split` | Forward split that increases the number of shares. |
| `reverse_split` | Share consolidation that decreases the number of shares. |
| `unknown_cash_distribution` | Cash distribution of unspecified classification. |

### SessionLabel

| Value | Meaning |
| --- | --- |
| `pre` | Before the regular session. |
| `regular` | Within the regular session. |
| `post` | After the regular session. |
| `unknown` | The source explicitly marks the session as unknown. |

### FindingCategory

| Value | Meaning |
| --- | --- |
| `SPLIT` | Split factor or split-like hypothesis check. |
| `DISTRIBUTION` | Cash distribution classification or adjusted-close factor check. |
| `SESSION` | Intraday session aggregation or comparison with a daily row. |
| `VALIDATION` | Input validity or integrity check. |

### FileRole

| Value | Meaning |
| --- | --- |
| `prices` | Daily price and volume CSV. |
| `actions` | Corporate action CSV. |
| `intraday` | Intraday bar CSV. |

### Validation issue severity

| Value | Meaning |
| --- | --- |
| `ERROR` | An input validation failure. |
| `WARNING` | An input condition that needs attention or limits an audit check. |

## CSV and parsed row contracts

Use a flat UTF-8 CSV with a single header row. The field names in the tables are the standard snake_case names. `ColumnMapping<F>` maps a standard field name to the corresponding source header. The parser records `sourceFile` and `sourceRow` on every parsed row. `sourceRow` is the 1-based physical line where the record starts, with the header at line 1.

Column mapping rules (R-22): an absent mapping key auto-matches the standard header name; the empty string `''` is the explicit "do not read this column" sentinel (the import UI's "(none)" choice) — a required field mapped to `''` is a `MISSING_REQUIRED_COLUMN` error, an optional field mapped to `''` contributes no values, and `symbol` mapped to `''` falls back to the default symbol.

File identity (R-11, superseded by fix-2 N-05): `sourceFile` is the file's identity, always `${role}:${fileName}` (for example `prices:data.csv`). Roles are unique per audit, so identities are unique by construction — including when a literal file name itself looks like an identity. Every `RowRef.file` carries the identity; the input manifest keeps the original `fileName` next to its `role`, and `(role, fileName)` recovers the identity, so every row ref resolves to exactly one manifest hash. Evidence views display the identity name; the manifest table displays the original name with its role.

Numeric bounds (C-03): decimal fields longer than 64 characters or with |exponent| > 30 are rejected as `INVALID_NUMBER`; integer fields longer than 64 characters are rejected. Serialized decimals whose adjusted exponent exceeds ±30 use scientific notation, so evidence strings stay bounded.

### PriceRow

The `prices` file is required. `PRICE_FIELDS` lists all standard columns below. `REQUIRED_PRICE_FIELDS` is `date, open, high, low, close, volume`. If the source omits `symbol`, the user supplies one symbol.

| Field | Type | Required in row? | CSV column | Notes |
| --- | --- | --- | --- | --- |
| `symbol` | `string` | Yes | `symbol` | Optional CSV column. A user-supplied symbol fills the row field when the column is omitted. |
| `date` | `string` | Yes | `date` | Trading date in `YYYY-MM-DD` format. |
| `open` | `Decimal` | Yes | `open` | Daily opening price. |
| `high` | `Decimal` | Yes | `high` | Daily high price. |
| `low` | `Decimal` | Yes | `low` | Daily low price. |
| `close` | `Decimal` | Yes | `close` | Daily closing price. |
| `adjClose` | `Decimal` | No | `adj_close` | Adjusted closing price under the declared semantics. |
| `volume` | `bigint` | Yes | `volume` | Daily volume under the declared volume basis. |
| `currency` | `string` | No | `currency` | Source currency for the price values. |
| `sourceFile` | `string` | Yes | — | Source CSV file name. |
| `sourceRow` | `number` | Yes | — | Physical CSV line where the daily record starts. |

### CorporateAction

The `actions` file is optional. `ACTION_FIELDS` lists all standard columns below. A parsed action requires `symbol`, `ex_date`, and `action_type`. A split calculation requires both ratio parts. A cash distribution calculation requires a cash amount.

| Field | Type | Required in row? | CSV column | Notes |
| --- | --- | --- | --- | --- |
| `symbol` | `string` | Yes | `symbol` | Instrument to which the action applies. |
| `exDate` | `string` | Yes | `ex_date` | Effective ex-date in `YYYY-MM-DD` format. |
| `actionType` | `ActionType` | Yes | `action_type` | One of the six action types. |
| `cashAmount` | `Decimal` | No | `cash_amount` | Cash per share for a distribution. For `cash_dividend` rows this transcribes the source Dividends field as-is (see Dividends field semantics below). |
| `currency` | `string` | No | `currency` | Source currency of the cash amount. |
| `splitNum` | `bigint` | No | `split_num` | Positive numerator of a split ratio. |
| `splitDen` | `bigint` | No | `split_den` | Positive denominator of a split ratio. |
| `sourceRef` | `string` | No | `source_ref` | Reference supplied with the action. |
| `sourceFile` | `string` | Yes | — | Source CSV file name. |
| `sourceRow` | `number` | Yes | — | Physical CSV line where the action record starts. |

### Currency basis contract (fix-8)

Currency is optional on each price and action row. A blank currency never inherits a declaration from another row. An absent distribution category contributes zero and adds no participant. A row with a cash amount of zero also adds no currency participant, because zero is the same in every currency. For a distribution interval, the all-undeclared assumption applies only when every usable distribution row with a nonzero cash amount and every available endpoint price row has a blank currency.

| Currency declarations among participants | Basis |
| --- | --- |
| All undeclared throughout the window or distribution interval | The audit assumes a common undeclared currency basis and allows deterministic calculations. |
| Undeclared participant with a declaration elsewhere in the window or distribution interval | The basis is unproven for formulas using the undeclared participant. Affected comparisons are `INDETERMINATE` and the evidence names the undeclared rows. |
| One consistent currency declared on every participant | The formula has a proven currency basis. |
| More than one declared currency | The basis is unproven because the currencies conflict. Affected comparisons are `INDETERMINATE`. |

When a finding's amounts, ratios, or conclusion rely on the all-undeclared common currency basis assumption, the report discloses the assumption in its limitations. The finding's missing-evidence text qualifies any claim that the inputs and declarations are complete, and split hypotheses without a usable action record explicitly disclose the assumption in their missing evidence.

Subtraction and definite category totals require a proven basis for their own amount rows. The audit reports per-currency subtotals, including an undeclared group when applicable, when a category's amounts cannot be combined. A within-amount comparison can use a proven basis even if the prices use a different currency.

An interpretation's `distributionAmount` requires complete component categories and a proven currency basis among its own component amount rows only. `TOTAL`, `ORDINARY_ONLY`, and `DOUBLE_COUNT` use cash and, where required by the interpretation, capital gains. `UNKNOWN_COUNTED` also uses unknown cash distributions. Return of capital is presented separately.

Amount-to-price comparisons require a proven currency basis across the participating distribution amount rows and the available endpoint price rows. This applies to theoretical distribution multipliers and conclusions that depend on them. Split window price ratios require a proven basis across every price row participating in the judged ratios, including interior rows of a merged multi-anchor window that enter single-day ratios. A price row dropped before the audit for a currency conflict inside the window also leaves the basis unproven. When a price row dropped for a currency conflict falls between the last pre-jump row and the first post-jump row, the hypothesis event date is the earliest such dropped row's date, and the first observed post-jump trading day is stated separately.

### IntradayBar

The `intraday` file is optional. Each parsed bar requires all nine standard columns listed below, which make up `INTRADAY_FIELDS`. The source supplies the trading session date and label explicitly.

| Field | Type | Required in row? | CSV column | Notes |
| --- | --- | --- | --- | --- |
| `symbol` | `string` | Yes | `symbol` | Instrument to which the bar applies. |
| `sessionDate` | `string` | Yes | `session_date` | Trading session date in `YYYY-MM-DD` format. |
| `timestamp` | `string` | Yes | `timestamp` | ISO 8601 timestamp with an explicit UTC offset. |
| `session` | `SessionLabel` | Yes | `session` | Session label supplied by the user or data source. |
| `open` | `Decimal` | Yes | `open` | Bar opening price. |
| `high` | `Decimal` | Yes | `high` | Bar high price. |
| `low` | `Decimal` | Yes | `low` | Bar low price. |
| `close` | `Decimal` | Yes | `close` | Bar closing price. |
| `volume` | `bigint` | Yes | `volume` | Bar volume. |
| `sourceFile` | `string` | Yes | — | Source CSV file name. |
| `sourceRow` | `number` | Yes | — | Physical CSV line where the bar record starts. |

`FileParseResult<T>` carries the `role`, `fileName`, parsed `rows`, validation `issues`, source `header`, and `dataRowCount`. A `ValidationIssue` has a `code`, `severity`, and `message`, with optional `file`, `row`, and `field`. `AuditInput` groups the parsed `prices`, `actions`, and `intraday` arrays with the `manifest`.

## AuditConfig

| Field | Type | Default | Meaning |
| --- | --- | --- | --- |
| `priceBasis` | `PriceBasis` | `UNKNOWN` | Split adjustment basis of the source prices. |
| `volumeBasis` | `VolumeBasis` | `UNKNOWN` | Split adjustment basis of the source volume. |
| `adjCloseSemantics` | `AdjCloseSemantics` | `UNKNOWN` | Meaning of the source adjusted close. |
| `dividendsFieldSemantics` | `DividendsFieldSemantics` | `UNKNOWN` | Treatment of capital gains in the source dividend field. |
| `priceTolerancePct` | `number` | 8% | Relative error tolerance for the split-window price ratio. |
| `volumeSupportTolerancePct` | `number` | 45% | Relative error tolerance for split volume support. |
| `sessionPriceTolerancePct` | `number` | 0.1% | Relative error tolerance for session OHLC comparisons. |
| `sessionVolumeTolerancePct` | `number` | 0.5% | Relative error tolerance for session volume comparisons. |

Tolerances are finite, non-negative percentages and are heuristic defaults for synthetic validation. They express how closely an observation supports a hypothesis. A check whose result depends on an `UNKNOWN` basis cannot yield `CONSISTENT`. A price jump without an action record can reach at most `SUSPECTED_ANOMALY` at any tolerance.

### Input limits

| Constant | Maximum |
| --- | ---: |
| `maxSymbols` | 20 symbols |
| `maxPriceRows` | 100,000 daily price rows |
| `maxActionRows` | 10,000 corporate action rows |
| `maxIntradayRows` | 250,000 intraday bars |
| `maxFileBytes` | 25 MiB per file (26,214,400 bytes) |

## Formulas and session aggregation

For an unadjusted historical observation before a split, the price factor is `1/r` and the volume factor is `r`. For multiple applicable splits, multiply their price factors and multiply their volume factors. Those cumulative factors are reciprocals.

The Book §6.2 candidate ratios are `2/1`, `3/1`, `4/1`, `5/1`, `10/1`, `20/1`, `1/2`, `1/3`, `1/4`, `1/5`, `1/10`, and `1/20`. Compare the ratio of the pre-event close median to the post-event close median with these candidates. The ratio of the post-event volume median to the pre-event volume median provides weak supporting evidence. Confirmation requires an explicit action record.

| Formula | Meaning |
| --- | --- |
| `F_t = AdjClose_t / Close_t` | Observed adjustment factor on trading date `t`. |
| `m_observed = F_{t-1} / F_t` | Observed adjustment multiplier across the ex-date. |
| `m_D = 1 - D / P_{t-1}` | Expected multiplier for the per-share cash distribution `D` and the previous trading day's closing price `P_{t-1}`. |

Compare the ordinary dividend amount and the amount that includes capital gains as separate hypotheses. If the source dividends already include capital gains, adding the separate capital gains field again double-counts the distribution. Unknown field semantics yield an `INDETERMINATE` conclusion. Combine same-date cash distributions under the declared semantics and multiply adjustments across dates in date order. Keep return of capital as a distinct event.

**Semantic merge (T013 R-06).** `cash_dividend` records transcribe the source Dividends field as-is; the audit derives the ordinary amount from the declared field semantics instead of assuming the records are pre-normalized. Under `INCLUDES_CAPITAL_GAINS`, ordinary = `cash_dividend` total − capital-gain total; a negative result means the records contradict the declaration and the check stays `INDETERMINATE` (`DIST.FIELD_SEMANTICS_CONTRADICTION` evidence). Under `ORDINARY_ONLY`, ordinary = `cash_dividend` total. Interpretations are built from the derived amounts: `TOTAL` = ordinary + capital gain, `DOUBLE_COUNT` = ordinary + 2 × capital gain, `UNKNOWN_COUNTED` = ordinary + capital gain + unknown.

**Observation intervals (T013 R-02/R-03).** Ex-dates that map to the same `(prevRow, exRow)` price interval share one observed multiplier and are judged jointly: each interpretation's theoretical multiplier is the product of the per-event multipliers `1 − D_i/P_prev`, and the cumulative chain multiplies once per interval. Splits whose ex-date falls in `(prevDate, exRowDate]` contribute their factor `1/r` to `m_observed`; the audit strips it back out (`m_dist = m_observed × Πr`, `DIST.SPLIT_FACTOR_STRIPPED` evidence) before comparing. `D` is per share on the `P_prev` (pre-split) basis, matching the stripped multiplier. A broken cumulative link stays uncomputable; the chain never restarts from 1.

Distribution multipliers match by pure tolerance: an interpretation matches when its relative residual against `m_dist` is at most `DISTRIBUTION_MATCH_TOLERANCE_PCT = 0.1` (percent, relative). Multipliers are ratios of quoted prices, so they take this tight tolerance; the 8% split-window heuristic would accept multipliers that are wrong by several percent of the share price. Several interpretations may match at once when a capital gain is tiny, so the conclusion logic decides the verdict: under `TOTAL_RETURN_ADJUSTED` the expected multiplier always counts the total distribution once, and a `TOTAL` match is `CONSISTENT` even if `DOUBLE_COUNT` also matches — except that an `UNKNOWN` price basis keeps a `TOTAL` match conditional (`INDETERMINATE`, T013 R-09) and downgrades every would-be confirmation to `SUSPECTED_ANOMALY` (fix-2 N-04), because `D/P_prev` presumes the amounts and `P_prev` share a basis and a confirmation requires that basis to be declared. The `dividendsFieldSemantics` declaration states what the source Dividends field contains; it never narrows the total-return expectation. It selects the mechanism explanation and failure code: a `DOUBLE_COUNT` match without a `TOTAL` match yields `CAPITAL_GAIN_DOUBLE_COUNT`, and an `ORDINARY_ONLY` match with a positive capital gain but no `TOTAL` match yields `CAPITAL_GAIN_NOT_ADJUSTED`.

**Split confirmation standard (T013 R-01/R-07; separation condition accepted by fix-2 N-08).** Split windows are isolated by neighboring split ex-dates (and neighboring jump anchors for hypotheses), so adjacent splits never enter each other's medians. A recorded split's median-ratio deviation confirms an inconsistency only when three conditions hold: the observed ratio matches a different concrete factor — another frozen candidate ratio, or 1.0 (no split effect) — within `priceTolerancePct`; the observed ratio refutes the recorded factor beyond tolerance; and the alternative candidate is itself separated from the recorded factor beyond tolerance (`SPLIT.ALTERNATIVE_FACTOR_MATCH` evidence). The separation condition keeps the standard deterministic: when the candidate and the recorded factor are within tolerance of each other, an observation matching the candidate cannot distinguish the candidate factor from the recorded factor plus market drift. A deviation meeting fewer than the three conditions is `SUSPECTED_ANOMALY`, because market movement inside the window can produce it. Price matching with volume refuting stays `SUSPECTED_ANOMALY`; volume unjudgeable stays `INDETERMINATE`.

**Session basis constraint (T013 R-08).** A session `CONSISTENT` requires both `priceBasis` and `volumeBasis` declared; with either `UNKNOWN` a numeric match is `INDETERMINATE` and a numeric mismatch is at most `SUSPECTED_ANOMALY`.

Group intraday bars by `symbol` and `session_date` and order them by timestamp. Aggregate `regular_only` from bars marked `regular`. Aggregate `all_sessions` from `pre`, `regular`, and `post`. Both aggregates exclude `unknown` bars. Use the first included bar's open, the maximum high, the minimum low, the last included bar's close, and the sum of included volumes. Compare each aggregate with the corresponding daily OHLCV. Book §6.4 identifies `SESSION_CONTAMINATION_SUSPECTED` when `regular_only` matches the daily row and `all_sessions` differs. A verified regular-session conclusion requires sufficient explicit session labels.

## Report schema

| `AuditReport` field | Book §7.4 schema field | Contents |
| --- | --- | --- |
| `schemaVersion` | `schema_version` | Literal `actionaudit.report/v1`. |
| `appVersion` | `app_version` | Application version string. |
| `createdAt` | `created_at` | Report creation timestamp string. |
| `inputManifest` | `input_manifest` | An array of entries with `role`, `fileName`, `byteSize`, `rowCount`, and `sha256` for each source file. |
| `config` | `config` | Audit bases, field semantics, and tolerances used for this report. |
| `summary` | `summary` | One non-negative integer count for each of the four audit statuses. |
| `findings` | `findings` | Array of `AuditFinding` records. |
| `limitations` | `limitations` | Strings describing gaps in data or assumptions for this audit. |
| `rawDataModified` | `raw_data_modified` | Always the literal boolean `false`. |

Each finding carries `id`, `category`, `status`, `severity`, and `hypothesis`, with optional `code`, `symbol`, and `eventDate`. The `supportingEvidence` and `counterEvidence` arrays hold evidence items. The `alternatives` and `missingEvidence` arrays hold strings. All four evidence arrays must be non-empty (Book §5 FR-10, §4.2); when no counter-evidence, alternative, or missing evidence exists, state that with an explicit entry such as "none found" instead of an empty array.

Each `EvidenceItem` carries `formulaId`, `observed`, optional `expected`, `explanation`, and a non-empty `rowRefs` array. `RowRef` refines Book §7.2's `number[]` into `{ file: string, row: number }` so each reference preserves the source file as well as its 1-based physical line. The manifest associates that file with its SHA-256.

The runtime report validator checks shape. T009 assembles the report: `src/core/evidence.ts` converts check results into findings, `src/core/audit.ts` orchestrates `runAudit`, and `src/io/export.ts` owns the SHA-256 manifest and the §7.4 JSON serialization.

### Finding assembly (T009)

`runAudit(input, config, issues, { createdAt, appVersion? })` combines four finding sources. `createdAt` is injected by the caller; the core never reads a clock or a random source, so identical input, config, and `createdAt` produce byte-identical findings and serialization.

| Category | Source | One finding per | `code` |
| --- | --- | --- | --- |
| `SPLIT` | `detectSplitHypotheses` + `checkSplitEvents` | Anchored hypothesis, unanchored event check, or record-less hypothesis | `SPLIT_FACTOR_MISMATCH` when a recorded split is `CONFIRMED_INCONSISTENCY`; `SPLIT_LIKE_JUMP_NO_RECORD` for a record-less hypothesis; otherwise omitted |
| `DISTRIBUTION` | `checkDistributionEvents` | `DistributionCheck` | The check's `code` (`CAPITAL_GAIN_DOUBLE_COUNT`, `CAPITAL_GAIN_NOT_ADJUSTED`), omitted when the check has none |
| `SESSION` | `checkSessions` | `SessionCheck` | The check's `code` (`SESSION_CONTAMINATION_SUSPECTED`), omitted when the check has none |
| `VALIDATION` | Caller-supplied `ValidationIssue[]` (parse issues plus validation issues) | Issue | The issue's `code` |

Split deduplication: a hypothesis anchored on an action record (matched by the record's `{ file, row }`) carries that record's T005 conclusion, and the matching event check is not repeated. Event checks with no anchoring hypothesis — for example a recorded split with no split-like price jump — stand alone. Record-less hypotheses keep their T006 conclusion, which is at most `SUSPECTED_ANOMALY`. Finding assembly never upgrades a status: unknown bases and missing evidence only downgrade (Book §6.5).

`eventDate` is the split hypothesis event date or the event check's ex-date for `SPLIT`, the ex-date for `DISTRIBUTION`, the session date for `SESSION`, and the date of the anchored source row for `VALIDATION` (omitted when no row can be located). Each `hypothesis` is one English sentence naming the symbol, date, and key values, with decimals formatted by `decimalToString`.

Validation anchoring: an issue with a file and row points at that row. A file-level issue points at the header row (row 1) of its file and says so in the evidence explanation. An issue with no file points at the header row of the manifest's `prices` entry (or the first manifest entry) and asserts no data row. Row numbers beyond the header row are never invented. The supporting evidence uses formula id `VALIDATION.<code>` with the issue message as `observed`; the counter-evidence is an explicit `none` scan entry; alternatives name two plausible causes; missing evidence states what a fix requires.

**Validation status grading (T013 R-14, completed by fix-2 N-06).** A validation `WARNING` becomes `SUSPECTED_ANOMALY` (severity `LOW`). A validation `ERROR` becomes `CONFIRMED_INCONSISTENCY` only for deterministic data contradictions — parsed values that violate a formula or domain rule on their face (negative volume, non-positive price, OHLC relations, duplicate keys, cash amount ≤ 0, split direction/ratio contradictions, currency conflicts). Parse failures — `INVALID_NUMBER` and every other unparseable value (bad date or timestamp formats, ragged rows, malformed CSV) — and input insufficiency (missing, oversized, or structurally ambiguous input) become `INDETERMINATE`, because they confirm nothing about the audited values. Every code emitted by `src/io/csv.ts` and `src/core/validate.ts` is classified in exactly one set in `src/core/evidence.ts` (`CONFIRMED_VALIDATION_CODES` / `INDETERMINATE_VALIDATION_CODES` / `WARNING_VALIDATION_CODES`); a unit test enumerates the emitted codes and fails on any unclassified code, and an unlisted code defaults to `INDETERMINATE` at runtime.

| Class | Status | Codes |
| --- | --- | --- |
| Deterministic data contradiction | `CONFIRMED_INCONSISTENCY` | `INVALID_OHLC`, `DUPLICATE_SYMBOL_DATE`, `NON_POSITIVE_PRICE`, `INVALID_VOLUME`, `INVALID_CASH_AMOUNT`, `INVALID_SPLIT_RATIO`, `CURRENCY_CONFLICT` |
| Input insufficiency | `INDETERMINATE` | `AMBIGUOUS_STRUCTURE`, `EMPTY_FILE`, `FILE_TOO_LARGE`, `INVALID_CSV`, `INVALID_DATE`, `INVALID_NUMBER`, `INVALID_SESSION_LABEL`, `INVALID_TIMESTAMP`, `INVALID_UTF8`, `MISSING_ACTION_FIELD`, `MISSING_REQUIRED_COLUMN`, `MISSING_SYMBOL`, `MISSING_VALUE`, `MULTI_LAYER_HEADER`, `PARSE_UNTERMINATED_QUOTE`, `RAGGED_ROW`, `SESSION_LABEL_MISSING`, `TIMESTAMP_MISSING_OFFSET`, `TOO_MANY_ROWS`, `TOO_MANY_SYMBOLS`, `UNKNOWN_ACTION_TYPE` |
| Warning | `SUSPECTED_ANOMALY` / `LOW` | `UNKNOWN_COLUMN`, `UNEXPECTED_FIELD` |

Rows dropped by parsing or validation are carried into the audit checks as structured `DroppedRow` entries (`role`, `file`, `row`, `code`, symbol/date/action-type identity, and per-field reliability flags `reliableSymbol`/`reliableDate`/`reliableActionType`; `FileParseResult.droppedRows` plus validation drops assembled by the Worker). Per-field reliability (fix-3, alignment provability tightened by fix-4 K-01): each attribution field is reliable only when its own cell parsed cleanly — present, calendar-valid for dates, a member of `ACTION_TYPES` for `action_type` (fix-4 K-06), unpolluted by any malformed quote in the record (every malformed field counts), not swallowed by an unterminated quote — and its column alignment is provable: the record's field count equals the header field count and the field sits before any unterminated quote's opening position (the quote then occupies the last column, so the fields before it are provably aligned). A ragged record (field count differing from the header), an extra cell written before an unterminated quote, and an early unterminated quote (field count below the header) all leave alignment unprovable — an extra leading cell can shift every field into plausible-but-wrong columns — so that field and every field after it are unreliable. Value fields carry a value only when reliable; an unreliable field is treated as unknown. An unterminated quote keeps CSV semantics (content runs to EOF) but every swallowed physical line becomes its own dropped record with fully unreliable attribution. Propagation is unified (fix-2) and scoped by reliable fields only (fix-3): a reliable symbol excludes other symbols, a reliable date bounds propagation to windows/intervals/session dates covering it, and an unreliable field widens conservatively. A dropped intraday row makes its `(symbol, sessionDate)` session check `INDETERMINATE`; a dropped daily price row (including a duplicate removed by validation) likewise makes its session check `INDETERMINATE` because the comparison benchmark is ambiguous or missing; a dropped price row downgrades the split checks whose windows cover its date and the distribution checks whose intervals cover it (`CONSISTENT` → `INDETERMINATE`, `CONFIRMED` → `SUSPECTED`) and breaks the distribution cumulative chains; a dropped cash or unrecognized-type action row makes every member of its observation interval `INDETERMINATE`; a dropped split record makes interval distribution checks `INDETERMINATE` (factor unknown) and downgrades split checks whose windows cover its ex-date. Evidence wording separates certain coverage ("falls in the interval") from possible coverage ("may fall in the interval (attribution unknown)"), and per-row wording carries the row's file identity (`role:fileName:row`, fix-5 L-03) so rows from different files sharing a physical row number stay distinguishable and map one-to-one onto the structured `RowRef`s. Record-existence evidence keeps the existence set apart from the window set (fix-5 L-01): a dropped split record proves a record at the event date only when its attribution is certain, its type reliably split, and its ex-date equals the event date; a dropped split record reliably dated inside the window but on another date is stated as window evidence ("whether it relates to this jump is unknown"), never as an event-date record. Cash identity for a distribution ex-date likewise requires a reliably cash-typed dropped row with certain attribution to that symbol and exact ex-date (fix-5 L-02); cash-typed rows with unreliable symbol or date attribution are stated as attribution unknown and the amounts stay unknown. Downgrades only ever weaken a conclusion, and the affected findings cite the dropped rows. A provided file rejected as a whole (oversized, invalid UTF-8, header structure errors, row limits) is recorded as unavailable input (`AuditInput.unavailableFiles`): dependent checks state that the file is unavailable instead of asserting that records do not exist. An optional file that was not provided at all is recorded separately (`AuditInput.notProvidedFiles`, fix-5 L-05): dependent checks and the report limitations state that no file was provided ("no actions file was provided"), distinct both from unavailability and from a usable file containing no applicable record.

### Severity mapping and finding ids (T009)

| Status | Severity |
| --- | --- |
| `CONFIRMED_INCONSISTENCY` | `HIGH` |
| `SUSPECTED_ANOMALY` | `MEDIUM` (`LOW` for `VALIDATION` warnings) |
| `INDETERMINATE` | `LOW` |
| `CONSISTENT` | `INFO` |

Findings are sorted by category (`SPLIT`, `DISTRIBUTION`, `SESSION`, `VALIDATION`), then symbol, event date, and the first supporting row reference (`file`, then `row`); `code` and `hypothesis` break remaining ties. Ids are assigned after sorting as `F-0001`, `F-0002`, … (four digits, zero-padded). The summary is a plain per-status count of the findings; no aggregate score exists.

### Input manifest and row counts (T009)

`buildManifestEntry(role, fileName, bytes, rowCount)` in `src/io/export.ts` hashes the untouched original bytes with WebCrypto SHA-256 (`sha256Hex`, lowercase hex). Missing bytes throw instead of producing a placeholder hash. `byteSize` is the original byte length. `rowCount` is the number of data records the tokenizer encountered for the file, header excluded (fix-3 M-07, contract completed by fix-4 K-07): pure blank lines excluded, an unterminated record counting once per physical line it spans. Counting and per-row processing share one ignorable standard (a record is blank only with no tokenizer error and all cells blank). The count reconciles as parsed rows + dropped records + encountered-but-unprocessed records: for a usable file the last term is zero, so `rowCount` equals parsed plus dropped; when a file is rejected as a whole, its encountered records were neither parsed nor dropped and form the last term. Only a row-limit rejection (`TOO_MANY_ROWS`) caps the encountered count at the row limit plus one — counting stops there — and the report limitations state the cap and that the true encountered record count may be higher; every other whole-file rejection (header tokenizer errors, multi-layer headers, header structure errors) reports the full encountered count even past the row limit, so the reconciliation above holds with the unprocessed term uncapped (fix-5 L-04). Files rejected before tokenization (oversized, invalid UTF-8, empty) encountered no data records and report `rowCount` 0. The report's `inputManifest` is sorted by role (`prices`, `actions`, `intraday`), then file name.

### Export key mapping (T009)

`serializeReport(report)` emits Book §7.4 snake_case with a fixed key order and two-space indentation. Optional keys (`code`, `symbol`, `event_date`, evidence `expected`) are omitted when undefined, never written as `null`.

| `AuditReport` field | Export key | Notes |
| --- | --- | --- |
| `schemaVersion` | `schema_version` | Literal `actionaudit.report/v1`. |
| `appVersion` | `app_version` | `APP_VERSION` in `src/core/audit.ts`, kept in sync with `package.json`. |
| `createdAt` | `created_at` | Caller-injected timestamp string. |
| `inputManifest[]` | `input_manifest[]` | Each entry: `role`, `file_name`, `sha256`, `bytes` (from `byteSize`), `rows` (from `rowCount`). |
| `config` | `config` | `price_basis`, `volume_basis`, `adj_close_semantics`, `dividends_field_semantics`, `price_tolerance_pct`, `volume_support_tolerance_pct`, `session_price_tolerance_pct`, `session_volume_tolerance_pct`. |
| `summary` | `summary` | `consistent`, `suspected_anomaly`, `confirmed_inconsistency`, `indeterminate`. |
| `findings[]` | `findings[]` | `id`, `category`, optional `code`, `status`, `severity`, optional `symbol`, optional `event_date`, `hypothesis`, `supporting_evidence`, `counter_evidence`, `alternatives`, `missing_evidence`. Evidence items: `formula_id`, `observed`, optional `expected`, `row_refs[{file, row}]`, `explanation`. |
| `limitations` | `limitations` | See below. |
| `rawDataModified` | `raw_data_modified` | Always `false`. |

### Limitations (T009)

Every report carries a static limitations list: session labels are taken as given and never inferred; split windows use the 5-trading-day median heuristic with volume as weak corroboration only; distribution multiplier matching uses the fixed 0.1% relative tolerance (`DISTRIBUTION_MATCH_TOLERANCE_PCT`); vendor basis declarations are trusted as declared and not independently verified; no external data is fetched; raw input data is not modified. When any input file has an `ERROR` validation issue, the report appends a line naming that file and stating that parsing is incomplete and conclusions use only the rows that parsed successfully. A file rejected as a whole is stated separately (fix-4 K-04): the line names the file identity and its rejection code, states that no usable rows could be read and that checks depending on it are indeterminate, and — for a `TOO_MANY_ROWS` limit rejection — that the manifest `rowCount` is capped at the limit plus one and the true encountered record count may be higher.

### HTML and CSV exports (T011)

`renderReportHtml(report)` in `src/io/export.ts` renders one self-contained HTML file: inline `<style>`, no scripts, and no external resources, so the file opens offline by double-click with no network access. It shows the generation time, schema and app versions, the four per-status counts (never an aggregate score), the input manifest table (role, file, rows, bytes, full SHA-256), the eight-value configuration table, the limitations, and every finding with its hypothesis and four evidence classes; row references render as `file:row`. Every dynamic string — file names, hypotheses, observed/expected values, explanations, limitations, configuration values — passes through `escapeHtml`, which escapes `&`, `<`, `>`, `"`, and `'` (as `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&#39;`), so report content can never inject markup into the exported page. The footer states that the file was generated locally, makes no external requests, and that the original data was not modified.

`renderFindingsCsv(report)` renders one RFC 4180 row per finding with CRLF line endings and this exact header:

```
id,category,code,status,severity,symbol,event_date,hypothesis,supporting_evidence,counter_evidence,alternatives,missing_evidence
```

Optional finding fields (`code`, `symbol`, `event_date`) render as empty fields when absent. Each evidence column joins its items with ` | `, and each item uses the format `formulaId observed=… expected=… rows=file:row;file:row :: explanation`; the `expected=…` part is omitted when the evidence item has no expected value. The `alternatives` and `missing_evidence` columns join their strings with ` | `.

`csvField(text)` encodes every CSV field: a field containing a comma, double quote, CR, or LF is wrapped in double quotes with inner quotes doubled. Before quoting, the spreadsheet formula-injection guard (OWASP) applies to every text field: a value whose first character is `=`, `+`, `-`, `@`, tab, or CR — or whose first non-space/tab character is one of `= + - @` — is prefixed with a single quote (`'`) so spreadsheet applications treat it as text, never as a formula. The same guard is applied to the `observed=` and `expected=` values embedded in evidence columns. The guard intentionally changes the displayed value by one leading quote; the JSON and HTML exports carry the original strings unchanged.

Download file names come from `exportFileName(report, kind)`: `actionaudit-report-<date>.json`, `actionaudit-report-<date>.html`, and `actionaudit-findings-<date>.csv`, where `<date>` is the date part (first 10 characters) of the report's `createdAt` with any character outside `[A-Za-z0-9-]` replaced by `-` (an empty result becomes `undated`). The Export panel generates each file locally from the in-memory report via a Blob download; nothing is uploaded. JSON export reuses the T009 `serializeReport` unchanged.

## Worker protocol

| Direction | Type | Fields in addition to `type` and string `requestId` |
| --- | --- | --- |
| Request | `AUDIT` | `input: AuditInput`, `config: AuditConfig` |
| Request | `CANCEL` | None. The request ID identifies the audit to cancel. |
| Response | `PROGRESS` | `percent: number` (finite), `stage: string` |
| Response | `RESULT` | `report: AuditReport` |
| Response | `ERROR` | `code: string`, `message: string` |

The request guard checks the four input arrays and the config shape for `AUDIT`. The response guard checks the report shape for `RESULT`. The consumer uses the request ID to discard stale responses after cancellation.
