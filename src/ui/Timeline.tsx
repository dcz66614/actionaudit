import { useEffect, useMemo, useState } from 'react';
import type { AuditFinding, AuditStatus } from '../core/types';
import type { TimelineSeries } from '../worker/protocol';

export const STATUS_COLORS: Record<AuditStatus, string> = {
  CONSISTENT: '#1a7f37',
  SUSPECTED_ANOMALY: '#b45309',
  CONFIRMED_INCONSISTENCY: '#b91c1c',
  INDETERMINATE: '#6b7280',
};

const EVENT_CATEGORIES = new Set(['SPLIT', 'DISTRIBUTION', 'SESSION']);
const MAX_DRAWN_POINTS = 2000;

const WIDTH = 960;
const MARGIN = { left: 72, right: 16, top: 30 };
const PRICE_HEIGHT = 230;
const VOLUME_HEIGHT = 84;
const AXIS_HEIGHT = 34;
const HEIGHT = MARGIN.top + PRICE_HEIGHT + 18 + VOLUME_HEIGHT + AXIS_HEIGHT;

interface NumericPoint {
  date: string;
  time: number;
  close: number;
  adjClose?: number;
  volume: number;
}

function toNumericPoints(series: TimelineSeries): NumericPoint[] {
  const volumeByDate = new Map(series.volumes.map((v) => [v.date, Number(v.volume)]));
  return series.points.map((point) => ({
    date: point.date,
    time: Date.parse(`${point.date}T00:00:00Z`),
    close: Number(point.close),
    adjClose: point.adjClose !== undefined ? Number(point.adjClose) : undefined,
    volume: volumeByDate.get(point.date) ?? 0,
  }));
}

function downsample(points: NumericPoint[]): NumericPoint[] {
  if (points.length <= MAX_DRAWN_POINTS) return points;
  const stride = Math.ceil(points.length / MAX_DRAWN_POINTS);
  const sampled = points.filter((_, index) => index % stride === 0);
  const last = points[points.length - 1];
  if (last && sampled[sampled.length - 1] !== last) sampled.push(last);
  return sampled;
}

function nearestPoint(points: readonly NumericPoint[], time: number): NumericPoint | undefined {
  let best: NumericPoint | undefined;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const point of points) {
    const distance = Math.abs(point.time - time);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = point;
    }
  }
  return best;
}

interface TimelineProps {
  timeline: TimelineSeries[];
  findings: AuditFinding[];
  selectedFindingId: string | null;
  onSelectFinding: (id: string) => void;
}

export default function Timeline({ timeline, findings, selectedFindingId, onSelectFinding }: TimelineProps) {
  const [symbol, setSymbol] = useState<string>('');
  const series = useMemo(
    () => timeline.find((entry) => entry.symbol === symbol) ?? timeline[0],
    [timeline, symbol],
  );

  useEffect(() => {
    if (series && series.symbol !== symbol) setSymbol(series.symbol);
  }, [series, symbol]);

  const points = useMemo(() => (series ? toNumericPoints(series) : []), [series]);
  const drawn = useMemo(() => downsample(points), [points]);
  const hasAdjClose = points.some((point) => point.adjClose !== undefined);

  const markers = useMemo(() => {
    if (!series) return [];
    return findings
      .filter((finding) => EVENT_CATEGORIES.has(finding.category)
        && finding.eventDate !== undefined
        && (finding.symbol === undefined || finding.symbol === series.symbol))
      .map((finding) => ({
        finding,
        time: Date.parse(`${finding.eventDate}T00:00:00Z`),
        anchor: nearestPoint(points, Date.parse(`${finding.eventDate}T00:00:00Z`)),
      }))
      .filter((marker) => Number.isFinite(marker.time) && marker.anchor !== undefined);
  }, [findings, points, series]);

  if (!series || points.length === 0) {
    return (
      <section className="card" aria-label="Timeline">
        <h2>Evidence timeline</h2>
        <p className="muted">No parsed price rows to draw. Check the VALIDATION findings below for what blocked parsing.</p>
      </section>
    );
  }

  const plotWidth = WIDTH - MARGIN.left - MARGIN.right;
  // Reduce, not spread: 100k points would overflow the argument stack.
  const minTime = points.reduce((min, p) => Math.min(min, p.time), Number.POSITIVE_INFINITY);
  const maxTime = points.reduce((max, p) => Math.max(max, p.time), Number.NEGATIVE_INFINITY);
  const timeSpan = maxTime - minTime || 1;
  const x = (time: number) => MARGIN.left + ((time - minTime) / timeSpan) * plotWidth;

  const priceValues = drawn.flatMap((p) => (p.adjClose !== undefined ? [p.close, p.adjClose] : [p.close]));
  let minPrice = Math.min(...priceValues);
  let maxPrice = Math.max(...priceValues);
  if (minPrice === maxPrice) {
    minPrice *= 0.95;
    maxPrice *= 1.05;
  }
  const pad = (maxPrice - minPrice) * 0.06;
  minPrice -= pad;
  maxPrice += pad;
  const yPrice = (value: number) => MARGIN.top + (1 - (value - minPrice) / (maxPrice - minPrice)) * PRICE_HEIGHT;

  const volumeTop = MARGIN.top + PRICE_HEIGHT + 18;
  const maxVolume = Math.max(...drawn.map((p) => p.volume), 1);
  const barWidth = Math.max(1, Math.min(18, (plotWidth / Math.max(drawn.length, 1)) * 0.7));

  const line = (pick: (p: NumericPoint) => number | undefined) => drawn
    .map((point) => {
      const value = pick(point);
      return value === undefined ? null : `${x(point.time).toFixed(1)},${yPrice(value).toFixed(1)}`;
    })
    .filter((pair): pair is string => pair !== null)
    .join(' ');

  // X-axis labels: the first and last trading days plus every event-marker
  // date (T010 P3 observation: a marker date must appear in the tick labels
  // so the event can be located on the axis). Candidates are accepted in
  // priority order — event dates first, then the edges, then the midpoint —
  // subject to a minimum pixel gap so labels never overlap.
  const xTicks = (() => {
    const candidates: { date: string; time: number; priority: number }[] = [];
    const seen = new Set<string>();
    const add = (date: string, time: number, priority: number) => {
      if (seen.has(date)) return;
      seen.add(date);
      candidates.push({ date, time, priority });
    };
    for (const marker of markers) {
      if (marker.finding.eventDate !== undefined && marker.anchor) {
        // R-15: the tick sits at the nearest trading point (where the
        // marker is drawn) but is labelled with the declared event date,
        // so a non-trading-day ex-date never loses its marker or label.
        add(marker.finding.eventDate, marker.anchor.time, 0);
      }
    }
    const first = points[0];
    const last = points[points.length - 1];
    const middle = points[Math.floor((points.length - 1) / 2)];
    if (first) add(first.date, first.time, 1);
    if (last) add(last.date, last.time, 1);
    if (middle) add(middle.date, middle.time, 2);

    const MIN_LABEL_GAP_PX = 86;
    const accepted: { date: string; time: number }[] = [];
    for (const candidate of [...candidates].sort((a, b) => a.priority - b.priority)) {
      const candidateX = x(candidate.time);
      if (accepted.every((other) => Math.abs(x(other.time) - candidateX) >= MIN_LABEL_GAP_PX)) {
        accepted.push({ date: candidate.date, time: candidate.time });
      }
    }
    return accepted.sort((a, b) => a.time - b.time);
  })();
  const yTicks = [minPrice, (minPrice + maxPrice) / 2, maxPrice];

  return (
    <section className="card" aria-label="Timeline">
      <div className="card-head">
        <h2>Evidence timeline</h2>
        {timeline.length > 1 ? (
          <label className="symbol-select">
            Symbol
            <select value={series.symbol} data-testid="timeline-symbol" onChange={(event) => setSymbol(event.target.value)}>
              {timeline.map((entry) => <option key={entry.symbol} value={entry.symbol}>{entry.symbol}</option>)}
            </select>
          </label>
        ) : (
          <span className="muted">{series.symbol} · {points.length} trading days</span>
        )}
      </div>

      <div className="legend">
        <span><span className="legend-swatch legend-close" /> Close</span>
        {hasAdjClose ? <span><span className="legend-swatch legend-adj" /> Adj Close</span> : null}
        <span><span className="legend-swatch legend-volume" /> Volume</span>
        <span className="muted">Vertical markers are dated findings; click one to inspect its evidence.</span>
      </div>

      <svg
        className="timeline-chart"
        data-testid="timeline-chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Close${hasAdjClose ? ' and Adj Close' : ''} price chart with volume bars for ${series.symbol}`}
      >
        {/* price grid + y ticks */}
        {yTicks.map((tick) => (
          <g key={tick}>
            <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={yPrice(tick)} y2={yPrice(tick)} className="grid-line" />
            <text x={MARGIN.left - 8} y={yPrice(tick) + 4} textAnchor="end" className="axis-label">{tick.toFixed(2)}</text>
          </g>
        ))}
        <text x={MARGIN.left - 8} y={16} textAnchor="end" className="axis-title">Price</text>

        {/* volume bars */}
        {drawn.map((point) => {
          const height = (point.volume / maxVolume) * VOLUME_HEIGHT;
          return (
            <rect
              key={`v-${point.date}`}
              x={x(point.time) - barWidth / 2}
              y={volumeTop + VOLUME_HEIGHT - height}
              width={barWidth}
              height={height}
              className="volume-bar"
            />
          );
        })}
        <text x={MARGIN.left - 8} y={volumeTop + 10} textAnchor="end" className="axis-title">Volume</text>
        <text x={MARGIN.left - 8} y={volumeTop + VOLUME_HEIGHT} textAnchor="end" className="axis-label">
          {maxVolume.toLocaleString('en-US')}
        </text>

        {/* price lines */}
        <polyline points={line((p) => p.close)} className="close-line" fill="none" />
        {hasAdjClose ? <polyline points={line((p) => p.adjClose)} className="adj-line" fill="none" /> : null}
        {drawn.length <= 60 ? drawn.map((point) => (
          <circle key={`p-${point.date}`} cx={x(point.time)} cy={yPrice(point.close)} r={2.5} className="close-dot" />
        )) : null}

        {/* event markers */}
        {markers.map(({ finding, anchor }) => {
          if (!anchor) return null;
          const selected = finding.id === selectedFindingId;
          const color = STATUS_COLORS[finding.status];
          // R-15: draw at the nearest trading point so a non-trading-day
          // event date (e.g. a Saturday ex-date) still lands on the chart.
          const markerX = x(anchor.time);
          return (
            <g
              key={finding.id}
              className="event-marker"
              data-testid={`marker-${finding.id}`}
              onClick={() => onSelectFinding(finding.id)}
            >
              <title>{`${finding.id} · ${finding.category} · ${finding.eventDate} · ${finding.status}`}</title>
              <line
                x1={markerX} x2={markerX}
                y1={MARGIN.top} y2={volumeTop + VOLUME_HEIGHT}
                stroke={color}
                strokeWidth={selected ? 2.5 : 1.2}
                strokeDasharray={selected ? undefined : '4 3'}
                opacity={selected ? 1 : 0.75}
              />
              <circle
                cx={markerX} cy={yPrice(anchor.close)}
                r={selected ? 7 : 5}
                fill={color}
                stroke="#ffffff"
                strokeWidth={selected ? 2.5 : 1.5}
              />
              {selected ? (
                <text x={markerX} y={MARGIN.top - 2} textAnchor="middle" className="marker-label" fill={color}>
                  {finding.id}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* x axis: real calendar dates */}
        <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={volumeTop + VOLUME_HEIGHT} y2={volumeTop + VOLUME_HEIGHT} className="axis-line" />
        {xTicks.map((tick) => {
          const tickX = x(tick.time);
          // Edge ticks anchor inward so the full YYYY-MM-DD label stays on-canvas.
          const anchor = tickX < MARGIN.left + 40 ? 'start' : tickX > WIDTH - MARGIN.right - 40 ? 'end' : 'middle';
          const labelX = anchor === 'start' ? MARGIN.left : anchor === 'end' ? WIDTH - MARGIN.right : tickX;
          return (
            <g key={tick.date}>
              <line x1={tickX} x2={tickX} y1={volumeTop + VOLUME_HEIGHT} y2={volumeTop + VOLUME_HEIGHT + 5} className="axis-line" />
              <text x={labelX} y={volumeTop + VOLUME_HEIGHT + 20} textAnchor={anchor} className="axis-label" data-x-tick={tick.date}>
                {tick.date}
              </text>
            </g>
          );
        })}
      </svg>
      {points.length > MAX_DRAWN_POINTS ? (
        <p className="muted">Line drawn from a {drawn.length}-point sample of {points.length} rows; markers sit at the trading day nearest each event date.</p>
      ) : null}
    </section>
  );
}
