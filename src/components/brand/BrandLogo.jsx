// CompareBuy brand logo component
import { useId } from 'react';

export default function BrandLogo({ size = 44, className = '' }) {
  const gradientId = useId();

  return (
    <svg
      className={`brand-logo ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="CompareBuy logo"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#14b8a6" />
          <stop offset="52%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="13" fill={`url(#${gradientId})`} />
      <path d="M24 12v24M15 36h18M10 19h28" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M10 19 5.5 28.5h9L10 19ZM38 19l-4.5 9.5h9L38 19Z" fill="rgba(255,255,255,0.18)" stroke="#fff" strokeWidth="2.1" strokeLinejoin="round" />
      <circle cx="24" cy="13.5" r="2.4" fill="#fff" />
    </svg>
  );
}
