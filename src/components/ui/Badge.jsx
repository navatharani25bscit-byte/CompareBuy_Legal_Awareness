import { STATUS_COLORS } from '../../utils/uiHelpers.js';

export default function Badge({ children, tone = 'neutral', dot = false, className = '' }) {
  const color = STATUS_COLORS[tone] || tone;
  return (
    <span className={`badge ${className}`.trim()} style={{ '--badge-color': color }}>
      {dot ? <span className="badge-dot" /> : null}
      {children}
    </span>
  );
}
