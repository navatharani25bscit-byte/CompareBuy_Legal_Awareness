// CompareBuy donut chart component
export default function DonutChart({ data = [], formatValue = (v) => String(v), centerLabel = 'Total' }) {
  const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const segments = data.map((item, index) => {
    const fraction = total > 0 ? (Number(item.value) || 0) / total : 0;
    const length = fraction * circumference;
    const segment = {
      ...item,
      dasharray: `${Math.max(0, length - (data.length > 1 ? 2 : 0))} ${circumference}`,
      dashoffset: -offset,
      key: item.id || item.label || index
    };
    offset += length;
    return segment;
  });

  return (
    <div className="donut-wrap">
      <div className="donut-chart">
        <svg viewBox="0 0 180 180" role="img" aria-label={`${centerLabel} breakdown chart`}>
          <circle cx="90" cy="90" r={radius} fill="none" className="donut-track" strokeWidth="22" />
          {total > 0 ? segments.map((segment) => (
            <circle
              key={segment.key}
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={segment.color || '#0d9488'}
              strokeWidth="22"
              strokeDasharray={segment.dasharray}
              strokeDashoffset={segment.dashoffset}
              transform="rotate(-90 90 90)"
            >
              <title>{`${segment.label}: ${formatValue(segment.value)}`}</title>
            </circle>
          )) : null}
        </svg>
        <div className="donut-center">
          <span className="donut-center-label">{centerLabel}</span>
          <strong className="donut-center-value">{formatValue(total)}</strong>
        </div>
      </div>
      <ul className="chart-legend">
        {data.slice(0, 6).map((item, index) => (
          <li key={item.id || item.label || index}>
            <span className="legend-dot" style={{ background: item.color || '#64748b' }} />
            <span className="legend-label">{item.label}</span>
            <span className="legend-value">{formatValue(item.value)}</span>
          </li>
        ))}
        {data.length === 0 ? <li className="legend-empty">No data yet</li> : null}
      </ul>
    </div>
  );
}
