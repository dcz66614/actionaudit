// T012 performance-gate data generator (Book §11: 50,000 daily rows ≤5s,
// 250,000 intraday rows ≤8s, measured in the Worker through the UI).
//
// Writes synthetic CSVs to ~/workspace/tmp-cache/perf/ (never into the
// repo):
//   perf-prices-50000.csv   50,000 daily rows, one symbol, flat prices
//   perf-prices-2500.csv    2,500 daily rows matching the intraday file
//   perf-intraday-250000.csv 250,000 regular-session bars (100 per day)
//
// Flat, internally consistent data keeps the audit on its main path
// (parse -> validate -> split/distribution/session scans -> report)
// without findings-list rendering dominating the measurement.
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const OUT_DIR = join(homedir(), 'workspace', 'tmp-cache', 'perf');
mkdirSync(OUT_DIR, { recursive: true });

function isoDate(start, offsetDays) {
  const date = new Date(start.getTime() + offsetDays * 86_400_000);
  return date.toISOString().slice(0, 10);
}

const START = new Date(Date.UTC(2000, 0, 3));

// 50,000 daily rows.
{
  const lines = ['symbol,date,open,high,low,close,adj_close,volume,currency'];
  for (let i = 0; i < 50_000; i += 1) {
    lines.push(`PERF,${isoDate(START, i)},100,101,99,100,100,1000000,USD`);
  }
  writeFileSync(join(OUT_DIR, 'perf-prices-50000.csv'), `${lines.join('\n')}\n`);
  console.log('wrote perf-prices-50000.csv (50000 rows)');
}

// 2,500 daily rows + 250,000 intraday bars aggregating exactly to them.
// R-25: a 2:1 split is planted at day 1250 (close 100 -> 50, volume
// doubles) so the perf run must also produce a SPLIT finding; intraday
// bars switch to post-split values the same day, keeping every session
// aggregation consistent with its daily bar.
{
  const priceLines = ['symbol,date,open,high,low,close,adj_close,volume,currency'];
  const intradayLines = ['symbol,session_date,timestamp,session,open,high,low,close,volume'];
  for (let day = 0; day < 2_500; day += 1) {
    const date = isoDate(START, day);
    const postSplit = day >= 1_250;
    // Daily bar: open = close, high +1%, low -1%, volume 100 bars/day.
    const close = postSplit ? 50 : 100;
    const high = postSplit ? 50.5 : 101;
    const low = postSplit ? 49.5 : 99;
    const barVolume = postSplit ? 20000 : 10000;
    priceLines.push(`PERF,${date},${close},${high},${low},${close},${close},${barVolume * 100},USD`);
    for (let bar = 0; bar < 100; bar += 1) {
      const minutes = 9 * 60 + 30 + bar * 3; // 09:30 + 3-minute bars
      const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
      const mm = String(minutes % 60).padStart(2, '0');
      const barHigh = bar === 50 ? high : close * 1.005;
      const barLow = bar === 60 ? low : close * 0.995;
      intradayLines.push(
        `PERF,${date},${date}T${hh}:${mm}:00-04:00,regular,${close},${barHigh},${barLow},${close},${barVolume}`,
      );
    }
  }
  writeFileSync(join(OUT_DIR, 'perf-prices-2500.csv'), `${priceLines.join('\n')}\n`);
  writeFileSync(join(OUT_DIR, 'perf-intraday-250000.csv'), `${intradayLines.join('\n')}\n`);
  console.log('wrote perf-prices-2500.csv (2500 rows) and perf-intraday-250000.csv (250000 rows)');
}
