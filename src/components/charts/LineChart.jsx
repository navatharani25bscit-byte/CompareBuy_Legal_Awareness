// CompareBuy line chart component
import { formatMonthLabel } from '../../utils/calculations.js';

export default function LineChart({ series = [], formatValue = (v) => String(v) }) {
  const width = 640;
  const height = 220;
  const pad = { top: 18, right: 18, bottom: 34, left: 18 };
  const chartWidth = width - pad.left - pad.right;
  const chartHeight = height - pad.top - pad.bottom;

  if (series.length === 0) {
    return <div className="chart-empty">Add purchases to see your spending trend.</div>;
  }

  const maxValue = Math.max(...series.map((s) => Number(s.amount) || 0), 1);
  const yMax = maxValue * 1.15;
  const count = series.length;
  const xAt = (i) => pad.left + (count === 1 ? chartWidth / 2 : (i / (count - 1)) * chartWidth);
  const yAt = (value) => pad.top + chartHeight - ((Number(value) || 0) / yMax) * chartHeight;

  const points = series.map((item, i) => ({ x: xAt(i), y: yAt(item.amount), item }));
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(pad.top + chartHeight).toFixed(1)} L ${points[0].x.toFixed(1)} ${(pad.top + chartHeight).toFixed(1)} Z`;
  const gridLines = [0, 0.5, 1].map((ratio) => pad.top + chartHeight * ratio);

  return (
    <div className="line-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Monthly spending trend">
        <defs>
          <linearGradient id="cb-area-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {gridLines.map((y, i) => (
          <line key={i} x1={pad.left} x2={width - pad.right} y1={y} y2={y} className="chart-grid-line" />
        ))}
        <path d={areaPath} fill="url(#cb-area-gradient)" />
        <path d={linePath} className="chart-line" />
        {points.map((point, i) => (
          <g key={point.item.key || i}>
            <circle cx={point.x} cy={point.y} r="5" className="chart-point">
              <title>{`${formatMonthLabel(point.item.key)}: ${formatValue(point.item.amount)} (${point.item.count} purchases)`}</title>
            </circle>
            <text x={point.x} y={height - 8} textAnchor="middle" className="chart-axis-label">
              {formatMonthLabel(point.item.key)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
