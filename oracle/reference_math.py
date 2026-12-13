"""Compute ActionAudit's fixture arithmetic directly from CSV inputs.

The oracle mirrors the TypeScript core's mathematical definitions
(including the fix-2 N-09 alignments: anchor merging, INCLUDES
derived ordinary amounts, missing-amount chain breaks, same-day
multi-split windows, undefined-on-empty-window handling, and
nanosecond timestamp ordering) so parity tests compare two
independent implementations of the same definitions.
"""

import csv
import decimal
import json
import re
import sys
from datetime import datetime
from decimal import Decimal
from pathlib import Path


decimal.getcontext().prec = 28
ONE = Decimal(1)
ZERO = Decimal(0)
WINDOW_SIZE = 5
SPLIT_TYPES = {"stock_split", "reverse_split"}
CASH_TYPES = {
    "cash_dividend",
    "capital_gain_distribution",
    "return_of_capital",
    "unknown_cash_distribution",
}
PRICE_FIELDS = ("open", "high", "low", "close")
KNOWN_SESSIONS = {"pre", "regular", "post"}
WHOLE_CANDIDATES = tuple(map(Decimal, (2, 3, 4, 5, 10, 20)))
CANDIDATES = WHOLE_CANDIDATES + tuple(ONE / ratio for ratio in WHOLE_CANDIDATES)
TIMESTAMP_RE = re.compile(
    r"^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.(\d+))?)?)(Z|[+-]\d{2}:\d{2})$"
)


def read_csv(path, *, optional=False):
    if optional and not path.is_file():
        return []
    with path.open(encoding="utf-8", newline="") as source:
        return list(csv.DictReader(source))


def read_config(fixture_dir):
    """Fixture-declared audit config (fixture.json), with TS defaults."""
    config = {"dividendsFieldSemantics": "UNKNOWN", "priceTolerancePct": 8}
    fixture_path = fixture_dir / "fixture.json"
    if fixture_path.is_file():
        declared = json.loads(fixture_path.read_text(encoding="utf-8")).get("config", {})
        for key in config:
            if key in declared:
                config[key] = declared[key]
    return config


def parse_bar(row):
    return {
        **row,
        **{field: Decimal(row[field]) for field in PRICE_FIELDS},
        "volume": int(row["volume"]),
    }


def decimal_text(value):
    return format(value.normalize(), "f")


def text_or_none(value):
    return decimal_text(value) if value is not None else None


def median(values):
    ordered = sorted(values)
    if not ordered:
        return None
    middle = len(ordered) // 2
    if len(ordered) % 2:
        return ordered[middle]
    return (ordered[middle - 1] + ordered[middle]) / 2


def ratio_or_none(numerator, denominator):
    if numerator is None or denominator is None or denominator == ZERO:
        return None
    return numerator / denominator


def within_tolerance(observed, expected, tolerance_pct):
    # Mirrors TS withinRelativeTolerance: |observed-expected|/|expected|
    # <= tolerance (percent), with zero expected requiring equality.
    if expected == ZERO:
        return observed == ZERO
    return abs(observed - expected) / abs(expected) * 100 <= Decimal(str(tolerance_pct))


def valid_split_ratio(action):
    """Split ratio for a direction-valid split record, else None.

    Mirrors TS isValidSplit: positive integer num/den, stock splits
    num > den, reverse splits num < den.
    """
    if action["action_type"] not in SPLIT_TYPES:
        return None
    try:
        num = int(action.get("split_num") or "")
        den = int(action.get("split_den") or "")
    except ValueError:
        return None
    if num <= 0 or den <= 0:
        return None
    if action["action_type"] == "stock_split" and num <= den:
        return None
    if action["action_type"] == "reverse_split" and num >= den:
        return None
    return Decimal(num) / Decimal(den), num, den


def price_windows(rows, date, prev_ex_date=None, next_ex_date=None):
    # R-01/R-18: windows are isolated by neighbouring split ex-dates of
    # the same symbol, mirroring the TypeScript sortedPriceWindows bounds.
    before = [
        row for row in rows
        if row["date"] < date and (prev_ex_date is None or row["date"] >= prev_ex_date)
    ][-WINDOW_SIZE:]
    after = [
        row for row in rows
        if row["date"] >= date and (next_ex_date is None or row["date"] < next_ex_date)
    ][:WINDOW_SIZE]
    return before, after


def median_volume(rows):
    return median(Decimal(row["volume"]) for row in rows)


def split_window(rows, ex_date, ratio, prev_ex_date=None, next_ex_date=None):
    before, after = price_windows(rows, ex_date, prev_ex_date, next_ex_date)
    pre_close = median(row["close"] for row in before)
    post_close = median(row["close"] for row in after)
    pre_volume = median_volume(before)
    post_volume = median_volume(after)
    return {
        "exDate": ex_date,
        "preMedianClose": text_or_none(pre_close),
        "postMedianClose": text_or_none(post_close),
        "priceRatio": text_or_none(ratio_or_none(pre_close, post_close)),
        "preMedianVolume": text_or_none(pre_volume),
        "postMedianVolume": text_or_none(post_volume),
        "volumeRatio": text_or_none(ratio_or_none(post_volume, pre_volume)),
        "expectedPostCloseUnadjusted": text_or_none(
            pre_close / ratio if pre_close is not None else None
        ),
        "hasSplitRecord": True,
    }


def describe_splits(actions, prices_by_symbol):
    splits = []
    cumulative_price = cumulative_volume = ONE
    # R-18: cumulative factors accumulate per symbol; the top-level pair
    # stays the product over all splits for single-symbol compatibility.
    cumulative_by_symbol = {}
    split_actions = []
    for action in actions:
        valid = valid_split_ratio(action)
        if valid is not None:
            split_actions.append((action, valid))
    # Fix-2 N-09: window bounds use the symbol's unique ex-dates, so
    # same-day multi-splits share one window instead of each split
    # bounding the next into an empty window (the old IndexError).
    ex_dates_by_symbol = {}
    for action, _ in split_actions:
        dates = ex_dates_by_symbol.setdefault(action["symbol"], [])
        if action["ex_date"] not in dates:
            dates.append(action["ex_date"])
    for dates in ex_dates_by_symbol.values():
        dates.sort()
    windows = []
    for action, (ratio, num, den) in split_actions:
        ex_date = action["ex_date"]
        symbol = action["symbol"]
        price_factor = ONE / ratio
        cumulative_price *= price_factor
        cumulative_volume *= ratio
        symbol_cumulative = cumulative_by_symbol.setdefault(
            symbol, {"price": ONE, "volume": ONE},
        )
        symbol_cumulative["price"] *= price_factor
        symbol_cumulative["volume"] *= ratio
        siblings = ex_dates_by_symbol[symbol]
        position = siblings.index(ex_date)
        prev_ex_date = siblings[position - 1] if position > 0 else None
        next_ex_date = siblings[position + 1] if position + 1 < len(siblings) else None
        windows.append(split_window(
            prices_by_symbol.get(symbol, []), ex_date, ratio, prev_ex_date, next_ex_date,
        ))
        splits.append({
            "exDate": ex_date,
            "num": decimal_text(Decimal(num)),
            "den": decimal_text(Decimal(den)),
            "ratio": decimal_text(ratio),
            "priceFactor": decimal_text(price_factor),
            "volumeFactor": decimal_text(ratio),
        })
    cumulative_text = {
        symbol: {
            "cumulativePriceFactor": decimal_text(values["price"]),
            "cumulativeVolumeFactor": decimal_text(values["volume"]),
        }
        for symbol, values in cumulative_by_symbol.items()
    }
    window = windows[0] if windows else None
    return splits, cumulative_price, cumulative_volume, window, windows, cumulative_text


def find_anchors(rows, actions, tolerance_pct):
    """Split-like jump anchors, mirroring TS findAnchors."""
    anchors = []
    for index in range(1, len(rows)):
        previous, current = rows[index - 1], rows[index]
        if previous["close"] <= ZERO or current["close"] <= ZERO:
            continue
        single_day_ratio = previous["close"] / current["close"]
        if within_tolerance(single_day_ratio, ONE, tolerance_pct):
            continue
        record = None
        for action in actions:
            if (
                valid_split_ratio(action) is not None
                and action["symbol"] == current["symbol"]
                and previous["date"] < action["ex_date"] <= current["date"]
            ):
                record = action
                break
        anchors.append({"index": index, "singleDayRatio": single_day_ratio, "record": record})
    return anchors


def describe_jump(prices_by_symbol, actions, tolerance_pct):
    """First unrecorded split-like hypothesis, mirroring TS
    detectSplitHypotheses merged clusters (C-01 anchor merging,
    R-01 window isolation, candidate tolerance + combined-jump
    guards). Recorded anchors bound windows but produce no jump
    entry of their own here (they are covered by split windows)."""
    for symbol in sorted(prices_by_symbol):
        rows = prices_by_symbol[symbol]
        anchors = find_anchors(rows, actions, tolerance_pct)
        cluster = []

        def build_merged(cluster_anchors, next_anchor_index):
            first, last = cluster_anchors[0], cluster_anchors[-1]
            first_position = anchors.index(first)
            prev_anchor_index = anchors[first_position - 1]["index"] if first_position > 0 else None
            pre_start = max(prev_anchor_index or 0, first["index"] - WINDOW_SIZE)
            post_end = min(
                len(rows), last["index"] + WINDOW_SIZE,
                next_anchor_index if next_anchor_index is not None else len(rows),
            )
            before = rows[pre_start:first["index"]]
            after = rows[last["index"]:post_end]
            pre_close = median(row["close"] for row in before)
            post_close = median(row["close"] for row in after)
            price_ratio = ratio_or_none(pre_close, post_close)
            if price_ratio is None:
                return None
            window_log = price_ratio.ln()
            candidate = min(CANDIDATES, key=lambda value: abs(window_log - value.ln()))
            if not within_tolerance(price_ratio, candidate, tolerance_pct):
                return None
            combined_jump = ONE
            for anchor in cluster_anchors:
                combined_jump *= anchor["singleDayRatio"]
            if abs(combined_jump.ln() - candidate.ln()) > abs(combined_jump.ln()):
                return None
            return {
                "fromDate": rows[first["index"] - 1]["date"],
                "toDate": rows[first["index"]]["date"],
                "priceRatio": decimal_text(first["singleDayRatio"]),
                "windowPriceRatio": decimal_text(price_ratio),
                "candidateRatio": decimal_text(candidate),
                "volumeRatio": text_or_none(ratio_or_none(median_volume(after), median_volume(before))),
                "hasSplitRecord": False,
            }

        for anchor in anchors:
            if anchor["record"] is not None:
                if cluster:
                    jump = build_merged(cluster, anchor["index"])
                    if jump is not None:
                        return jump
                    cluster = []
                continue
            if cluster and anchor["index"] - cluster[-1]["index"] > WINDOW_SIZE:
                jump = build_merged(cluster, anchor["index"])
                if jump is not None:
                    return jump
                cluster = []
            cluster.append(anchor)
        if cluster:
            jump = build_merged(cluster, None)
            if jump is not None:
                return jump
    return None


def event_amounts(totals, semantics):
    """Derived per-event amounts (fix-2 N-09, mirroring TS R-06):
    under INCLUDES_CAPITAL_GAINS the ordinary amount is the
    cash_dividend total minus the capital-gain total."""
    cash = totals.get("cash_dividend", ZERO)
    capital_gain = totals.get("capital_gain_distribution", ZERO)
    unknown = totals.get("unknown_cash_distribution", ZERO)
    ordinary = cash - capital_gain if semantics == "INCLUDES_CAPITAL_GAINS" else cash
    return {"ordinary": ordinary, "capitalGain": capital_gain, "unknown": unknown}


def kind_amount(kind, amounts):
    if kind == "ordinary":
        return amounts["ordinary"]
    if kind == "total":
        return amounts["ordinary"] + amounts["capitalGain"]
    if kind == "double_count":
        return amounts["ordinary"] + 2 * amounts["capitalGain"]
    return amounts["ordinary"] + amounts["capitalGain"] + amounts["unknown"]


def describe_distributions(actions, prices_by_symbol, semantics):
    # Events aggregate cash actions per (symbol, ex-date); events sharing
    # one observation interval (same previous and ex rows) form a cluster
    # whose theoretical multiplier is the per-event product (R-03/R-18).
    events_by_key = {}
    for action in actions:
        kind = action["action_type"]
        if kind in CASH_TYPES:
            key = (action["symbol"], action["ex_date"])
            totals = events_by_key.setdefault(key, {"missingAmount": False, "currencies": set()})
            raw_amount = action.get("cash_amount")
            if raw_amount is None or raw_amount == "":
                totals["missingAmount"] = True
            else:
                totals[kind] = totals.get(kind, ZERO) + Decimal(raw_amount)
            if action.get("currency"):
                totals["currencies"].add(action["currency"])

    splits_by_symbol = {}
    for action in actions:
        valid = valid_split_ratio(action)
        if valid is not None:
            splits_by_symbol.setdefault(action["symbol"], []).append((action["ex_date"], valid[0]))

    clusters = {}
    for (symbol, ex_date), totals in sorted(events_by_key.items()):
        rows = prices_by_symbol.get(symbol, [])
        previous = next((row for row in reversed(rows) if row["date"] < ex_date), None)
        current = next((row for row in rows if row["date"] >= ex_date), None)
        # Fix-2 N-09: a missing endpoint still forms a cluster (TS
        # emits a check and breaks the affected chains) instead of
        # silently skipping the interval.
        key = (
            symbol,
            previous["date"] if previous is not None else None,
            current["date"] if current is not None else None,
        )
        cluster = clusters.setdefault(key, {
            "symbol": symbol, "previous": previous, "current": current, "events": [],
        })
        cluster["events"].append((ex_date, totals))

    distributions = []
    # Cumulative chains run per symbol in ex-date order; a link that
    # cannot be computed breaks its chain (null thereafter), mirroring
    # the TypeScript R-16 rule. The theoretical chain breaks on a
    # missing amount, a currency conflict, a negative derived ordinary
    # amount, or a missing previous close; the observed chain breaks
    # when the observed multiplier is uncomputable (missing endpoint
    # or missing Adj Close). The chains break independently.
    chain_by_symbol = {}
    ordered = sorted(clusters.values(), key=lambda cluster: (cluster["events"][0][0], cluster["symbol"]))
    for cluster in ordered:
        symbol = cluster["symbol"]
        previous = cluster["previous"]
        current = cluster["current"]
        events = cluster["events"]
        chain = chain_by_symbol.setdefault(symbol, {
            "observed": ONE, "ordinary": ONE, "total": ONE,
            "double_count": ONE, "unknown_counted": ONE,
        })

        prev_close = previous["close"] if previous is not None else None
        f_prev = (
            ratio_or_none(previous["adj_close"], prev_close)
            if previous is not None else None
        )
        f_ex = (
            ratio_or_none(current["adj_close"], current["close"])
            if current is not None else None
        )
        observed = ratio_or_none(f_prev, f_ex)
        # R-02: strip split factors inside (prevDate, exRowDate].
        split_product = ONE
        has_split = False
        if previous is not None and current is not None:
            for split_ex_date, ratio in splits_by_symbol.get(symbol, []):
                if previous["date"] < split_ex_date <= current["date"]:
                    split_product *= ratio
                    has_split = True
        m_distribution = observed * split_product if observed is not None else None

        totals = {}
        currencies = set()
        missing_amount = False
        for _, event_totals in events:
            missing_amount = missing_amount or event_totals["missingAmount"]
            currencies |= event_totals["currencies"]
            for kind, amount in event_totals.items():
                if kind in CASH_TYPES:
                    totals[kind] = totals.get(kind, ZERO) + amount
        for row in (previous, current):
            if row is not None and row.get("currency"):
                currencies.add(row["currency"])
        derived = [event_amounts(event_totals, semantics) for _, event_totals in events]
        ordinary = sum((amounts["ordinary"] for amounts in derived), ZERO)
        capital_gain = totals.get("capital_gain_distribution", ZERO)
        return_of_capital = totals.get("return_of_capital", ZERO)
        unknown = totals.get("unknown_cash_distribution", ZERO)
        ordinary_negative = any(amounts["ordinary"] < ZERO for amounts in derived)
        theory_broken = (
            missing_amount or len(currencies) > 1 or ordinary_negative
            or prev_close is None or prev_close == ZERO
        )

        theoretical = {}
        for kind in ("ordinary", "total", "double_count", "unknown_counted"):
            if theory_broken:
                theoretical[kind] = None
                continue
            product = ONE
            for amounts in derived:
                product *= ONE - kind_amount(kind, amounts) / prev_close
            theoretical[kind] = product

        chain["observed"] = (
            chain["observed"] * m_distribution
            if chain["observed"] is not None and m_distribution is not None else None
        )
        for kind in ("ordinary", "total", "double_count", "unknown_counted"):
            chain[kind] = (
                chain[kind] * theoretical[kind]
                if chain[kind] is not None and theoretical[kind] is not None else None
            )

        distributions.append({
            "exDate": events[0][0],
            "exDates": [ex_date for ex_date, _ in events],
            "prevClose": text_or_none(prev_close),
            "fPrev": text_or_none(f_prev),
            "fEx": text_or_none(f_ex),
            "mObserved": text_or_none(observed),
            "splitFactorProduct": decimal_text(split_product) if has_split else None,
            "mDistribution": text_or_none(m_distribution),
            "ordinaryAmount": decimal_text(ordinary),
            "capitalGainAmount": decimal_text(capital_gain),
            "returnOfCapitalAmount": decimal_text(return_of_capital),
            "unknownAmount": decimal_text(unknown),
            "mOrdinary": text_or_none(theoretical["ordinary"]),
            "mTotal": text_or_none(theoretical["total"]),
            "mDoubleCount": text_or_none(theoretical["double_count"]),
            "mUnknownCounted": text_or_none(theoretical["unknown_counted"]),
            "residualOrdinary": text_or_none(
                abs(m_distribution - theoretical["ordinary"])
                if m_distribution is not None and theoretical["ordinary"] is not None else None),
            "residualTotal": text_or_none(
                abs(m_distribution - theoretical["total"])
                if m_distribution is not None and theoretical["total"] is not None else None),
            "residualDoubleCount": text_or_none(
                abs(m_distribution - theoretical["double_count"])
                if m_distribution is not None and theoretical["double_count"] is not None else None),
            "residualUnknownCounted": text_or_none(
                abs(m_distribution - theoretical["unknown_counted"])
                if m_distribution is not None and theoretical["unknown_counted"] is not None else None),
            "cumulativeObserved": text_or_none(chain["observed"]),
            "cumulativeTheoreticalOrdinary": text_or_none(chain["ordinary"]),
            "cumulativeTheoreticalTotal": text_or_none(chain["total"]),
            "cumulativeTheoreticalDoubleCount": text_or_none(chain["double_count"]),
            "cumulativeTheoreticalUnknownCounted": text_or_none(chain["unknown_counted"]),
            "hasUnknownDistribution": "unknown_cash_distribution" in totals,
        })
    return distributions


def aggregate_bars(bars):
    if not bars:
        return None
    return {
        "open": decimal_text(bars[0]["open"]),
        "high": decimal_text(max(bar["high"] for bar in bars)),
        "low": decimal_text(min(bar["low"] for bar in bars)),
        "close": decimal_text(bars[-1]["close"]),
        "volume": str(sum(bar["volume"] for bar in bars)),
    }


def parse_instant_key(timestamp):
    """Nanosecond-scale instant key (fix-2 N-09): the aware datetime
    at microsecond precision plus the 7th-9th fractional digits, so
    ordering matches the TS millisecond+remainder key. Python's
    stable sort keeps file order for bars sharing an instant."""
    match = TIMESTAMP_RE.match(timestamp)
    if match is None:
        return (datetime.fromisoformat(timestamp.replace("Z", "+00:00")), "000")
    fraction = match.group(2) or ""
    microsecond = fraction[:6].ljust(6, "0")
    remainder = fraction[6:9].ljust(3, "0")
    base = match.group(1)
    if fraction:
        base = base[: base.rindex(".")] + "." + microsecond
    instant = datetime.fromisoformat((base + match.group(3)).replace("Z", "+00:00"))
    return (instant, remainder)


def describe_sessions(intraday_rows, daily_rows):
    bars_by_session = {}
    for row in intraday_rows:
        key = (row["symbol"], row["session_date"])
        bars_by_session.setdefault(key, []).append(parse_bar(row))

    sessions = []
    for (symbol, session_date), bars in sorted(bars_by_session.items()):
        # Book §6.4: session Open/Close are the first/last bars in time order.
        # Python's sort is stable, so bars sharing an instant keep file order.
        bars = sorted(bars, key=lambda bar: parse_instant_key(bar["timestamp"]))
        regular = aggregate_bars([bar for bar in bars if bar["session"] == "regular"])
        all_sessions = aggregate_bars([bar for bar in bars if bar["session"] in KNOWN_SESSIONS])
        unknown_count = sum(bar["session"] == "unknown" for bar in bars)
        daily_row = daily_rows.get((symbol, session_date))
        daily = aggregate_bars([daily_row]) if daily_row is not None else None
        sessions.append({
            "symbol": symbol,
            "sessionDate": session_date,
            "regularOnly": regular,
            "allSessions": all_sessions,
            "unknownBarCount": unknown_count,
            "sessionVerifiable": unknown_count == 0,
            "daily": daily,
            "regularMatchesDaily": daily is not None and regular == daily,
            "allMatchesDaily": daily is not None and all_sessions == daily,
        })
    return sessions


def audit(fixture_dir):
    config = read_config(fixture_dir)
    price_rows = read_csv(fixture_dir / "prices.csv")
    price_rows.sort(key=lambda row: (row["symbol"], row["date"]))
    prices_by_symbol = {}
    daily_rows = {}
    for row in price_rows:
        price = parse_bar(row)
        adjusted_close = row.get("adj_close")
        price["adj_close"] = Decimal(adjusted_close) if adjusted_close else None
        prices_by_symbol.setdefault(row["symbol"], []).append(price)
        daily_rows[(row["symbol"], row["date"])] = price

    actions = read_csv(fixture_dir / "actions.csv", optional=True)
    actions.sort(key=lambda row: row["ex_date"])
    splits, cumulative_price, cumulative_volume, window, windows, cumulative_by_symbol = (
        describe_splits(actions, prices_by_symbol)
    )
    intraday_rows = read_csv(fixture_dir / "intraday.csv", optional=True)
    return {
        "fixture": fixture_dir.name,
        "splits": splits,
        "cumulativePriceFactor": decimal_text(cumulative_price),
        "cumulativeVolumeFactor": decimal_text(cumulative_volume),
        "cumulativeBySymbol": cumulative_by_symbol,
        "splitWindow": window,
        "splitWindows": windows,
        "jump": describe_jump(prices_by_symbol, actions, config["priceTolerancePct"]),
        "distributions": describe_distributions(
            actions, prices_by_symbol, config["dividendsFieldSemantics"],
        ),
        "sessions": describe_sessions(intraday_rows, daily_rows),
    }


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python3 oracle/reference_math.py <fixture_dir>")
    print(json.dumps(audit(Path(sys.argv[1])), indent=2, sort_keys=False))
