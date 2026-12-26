export const STATUS_COLORS = {
  neutral: '#64748b',
  primary: '#0f766e',
  success: '#16a34a',
  warning: '#d97706',
  danger: '#dc2626',
  info: '#2563eb',
  purple: '#7c3aed'
};

export function clampPercent(value) {
  const num = Number(value) || 0;
  return Math.max(0, Math.min(100, num));
}
