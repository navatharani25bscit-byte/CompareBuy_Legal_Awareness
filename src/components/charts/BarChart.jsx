// CompareBuy spending chart component
export default function BarChart({ data = [], formatValue = (v) => String(v), orientation = 'horizontal', color = 'var(--accent)' }) {
  if (data.length === 0) {
    return <div className="chart-empty">No data available for this chart.</div>;
  }

  if (orientation === 'vertical') {
    const max = Math.max(...data.map((d) => Number(d.value) || 0), 1);
    return (
      <div className="bar-chart-vertical">
        {data.map((item, index) => (
          <div className="bar-v-col" key={item.id || item.label || index} title={`${item.label}: ${formatValue(item.value)}`}>
            <span className="bar-v-value">{formatValue(item.value)}</span>
            <div className="bar-v-track">
              <div
                className="bar-v-fill"
                style={{ height: `${Math.max(2, ((Number(item.value) || 0) / max) * 100)}%`, background: item.color || color }}
              />
            </div>
            <span className="bar-v-label">{item.label}</span>
          </div>
        ))}
      </div>
    );
  }

  const max = Math.max(...data.map((d) => Number(d.value) || 0), 1);
  return (
    <div className="bar-chart-horizontal">
      {data.map((item, index) => (
        <div className="bar-row" key={item.id || item.label || index}>
          <div className="bar-row-head">
            <span className="bar-row-label">{item.label}</span>
            <span className="bar-row-value">{formatValue(item.value)}{item.meta ? <small> {item.meta}</small> : null}</span>
          </div>
          <div className="bar-row-track">
            <div
              className="bar-row-fill"
              style={{ width: `${Math.max(2, ((Number(item.value) || 0) / max) * 100)}%`, background: item.color || color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
