# ActionAudit reference mathematics

`reference_math.py` is an independent test-time oracle. It uses only the Python
3 standard library. ActionAudit has no runtime dependency on the oracle.

From the repository root, run

```sh
python3 oracle/reference_math.py tests/fixtures/AA-01
```

The script reads `prices.csv` and, when present, `actions.csv` and `intraday.csv`
from the supplied directory. It prints one JSON object to standard output.

## Formulas

- **Splits.** For a split with numerator `num` and denominator `den`, the ratio
  is `r = num / den`. The price factor is `1 / r` and the volume factor is `r`.
  Cumulative factors are the products of their respective factors, starting
  from 1. The first split's window uses the last five rows before its ex-date
  and the first five rows on or after it for that symbol. The price ratio is
  pre-median close divided by post-median close. The volume ratio is post-median
  volume divided by pre-median volume. Expected unadjusted post-split close is
  pre-median close divided by `r`.
- **Price jumps.** With no split records, the oracle selects the consecutive
  same-symbol pair with the largest absolute log of `previous close / current
  close`. Ties go to the earliest pair. The candidate minimizes the absolute
  log distance to that price ratio, with ties resolved by the frozen order
  `2, 3, 4, 5, 10, 20, 1/2, 1/3, 1/4, 1/5, 1/10, 1/20`. The volume ratio
  uses the same five-row windows, anchored to the second date of the pair.
- **Distributions.** Group cash actions by symbol and ex-date. Use the last
  close before the ex-date and the first close on or after it. The adjustment
  factor is `F_t = AdjClose_t / Close_t`, and the observed multiplier is
  `m_observed = F_prev / F_ex`. For an assumed cash amount `D`, the theoretical
  multiplier is `m_D = 1 - D / P_prev`, where `P_prev` is the previous close.
  The four assumptions for `D` are ordinary dividends alone, ordinary plus
  capital gains, ordinary plus twice the capital gains, and ordinary plus
  capital gains plus unknown cash. Each residual is `abs(m_observed - m_D)`.
  Return of capital is reported separately. A missing cash amount contributes
  zero. A group needs an adjusted close on both comparison rows.
- **Sessions.** Within each symbol and session date, preserve bar file order.
  The aggregate takes the first open, maximum high, minimum low, last close,
  and sum of volumes. The regular aggregate uses regular bars. The all-session
  aggregate uses pre, regular, and post bars. An empty aggregate is `null`.
  Match flags compare all five fields exactly against the daily row when it
  exists. Any bar labeled `unknown` makes the session unverifiable.

## Numeric policy and reproducibility

Prices and cash amounts are parsed directly from CSV text as `Decimal` with
precision 28. Decimal results are serialized with `format(d.normalize(), 'f')`.
Volumes are parsed as integers and volume sums are emitted as integer strings.
Volume medians use Decimal arithmetic, so an even-sized sample can have a
fractional median. Counts are JSON numbers. A median sorts its input and takes
the middle value for an odd count or the average of the two middle values for
an even count. Each side of a window contains up to five rows. Floating-point
logarithms are used only to rank jumps and candidate ratios.

The oracle uses no random numbers or wall-clock input and emits JSON in a
stable order. The fixtures are hand-built. Each fixture stores its hand-derived
expected output in `expected.json` and its derivation in `fixture.json`. The
parity test reads those files. The 1,000-case perturbation suite is a later task.

## Fixtures

| Fixture | Title | Expected status |
| --- | --- | --- |
| AA-01 | Clean 2:1 split, unadjusted basis | `CONSISTENT` |
| AA-02 | 2:1 split, history already split-adjusted | `CONSISTENT` |
| AA-03 | Real price shock that looks like a 2:1 split, no action record | `SUSPECTED_ANOMALY` |
| AA-04 | Ordinary cash dividend | `CONSISTENT` |
| AA-05 | Capital-gain distribution classification ambiguity | `INDETERMINATE` |
| AA-06 | Unknown cash distribution | `INDETERMINATE` |
| AA-07 | Pre/post session contamination of the daily bar | `SUSPECTED_ANOMALY` |
| AA-08 | Unknown session label blocks verification | `INDETERMINATE` |
