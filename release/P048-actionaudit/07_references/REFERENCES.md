# References and product comparison

The comparison summarizes the Day-1 gate's recorded findings. [Day-1 gate §§2–3](../../../00_control/DAY1_GATE.md#2-六项能力硬门book-13-原文清单) · [Project Book §15](../01_specification/PROJECT_BOOK.md)

| Capability | QuantSkills Auditor | Audit Historical Market Data | market-data-sanity-checker | yfinance price_repair |
| --- | --- | --- | --- | --- |
| 1. Fully offline local UI | Python CLI with an API input mode | Python pipeline requiring a Massive API key | Offline HTML output within a CLI, SDK, and CI workflow | Library repair feature that fetches data |
| 2. Explicit distribution semantics | Single cash dividend field | No user declaration | Rule thresholds and automatic header mapping | No user declaration |
| 3. Split price and volume evidence | No input volume | Reconstructed split-adjusted OHLCV for provider QA | Volume ratio supports the split rule in its CI gate | Volume and price may inform repairs internally |
| 4. Capital-gains dual-basis check | No capital-gains category | Dividend coverage | Ordinary dividend rules | Repair logic handles some double counts |
| 5. Session-aware aggregation | No session comparison | Daily data | No pre/regular/post-label comparison | Hourly reconstruction for repairs |
| 6. Row-level counter-evidence and original input hashes | JSON anomaly list | Heuristic scores with external research batches | Evidence and references with a 0–100 score | Repair output |

ActionAudit combines all six capabilities in one interactive workflow. The browser workbench runs offline, prompts for explicit source semantics, shows split price and volume evidence, compares capital-gains distribution interpretations, compares labeled session aggregates, and traces each finding's evidence to original rows and SHA-256 input hashes. Findings use four conclusion states. The Day-1 review found no neighbor with the complete set. ActionAudit copied no code, rules, or thresholds from any of the four neighbors.

## Reference list and borrowing boundaries

1. Capital-gains double-counting informed a regression scenario. The repair code was outside that use. [yfinance #2666](https://github.com/ranaroussi/yfinance/issues/2666)
2. A real price shock misclassified as a split informed a counterexample. The repair algorithm was outside that use. [yfinance #2660](https://github.com/ranaroussi/yfinance/issues/2660)
3. Confusion around the `auto_adjust` default informed the basis prompts. The report is an example of semantic ambiguity. [yfinance #2510](https://github.com/ranaroussi/yfinance/issues/2510)
4. A reported case of extended-hours contamination informed the session fixture. The reporter's sample rate applies to that case. [yfinance #3060](https://github.com/ranaroussi/yfinance/issues/3060)
5. The documented repair capabilities and false-positive risks informed the product comparison. [yfinance price repair documentation](https://github.com/ranaroussi/yfinance/blob/main/doc/source/advanced/price_repair.rst)
6. The public explanation supplies split and cash-distribution multiplier context used with explicit basis declarations. [Yahoo Finance Adjusted Close](https://in.help.yahoo.com/kb/adjusted-close-sln28256.html)
7. The formal price and volume factor treatment supplies methodological context for historical splits. ActionAudit covers the cases defined in its data dictionary. [CRSP Data Descriptions Guide](https://www.crsp.org/crsp_pdf/crsp-us-stock-indexes-databases-data-descriptions-guide-crspaccess/)
8. Special dividends, splits, and reverse splits provide methodology context. The MVP scope follows the Project Book. [CRSP Market Indexes Methodology Guide](https://www.crsp.org/wp-content/uploads/guides/CRSP_Market_Indexes_Methodology_Guide-March_2025.pdf)
9. Fund tax disclosures distinguish capital-gain distributions from ordinary income distributions. The audit's price-adjustment formulas follow the declared source basis. [IRS mutual fund distributions](https://www.irs.gov/faqs/capital-gains-losses-and-sale-of-home/mutual-funds-costs-distributions-etc/mutual-funds-costs-distributions-etc-4)
10. The project's input, output, and GPL-3.0-only license were considered for product comparison only. [QuantSkills Corporate Action Adjustment Auditor](https://github.com/quantskills/skill-corporate-action-adjustment-auditor)
11. Multi-source return and corporate-action reconciliation was considered for product comparison only. [Audit Historical Market Data](https://github.com/JohnDReynolds/audit-historical-market-data)
12. An end-to-end corporate-action pipeline was considered as an engineering precedent. ActionAudit uses its own local browser architecture. [Financial EOD Pipeline](https://github.com/tkalp/fin-eod-pipeline)
