import React from 'react';

/** Friendly cartoon blob mascot for the hero - simple face, soft and fun */
export const CartoonMascot: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-24 h-24 sm:w-28 sm:h-28 ${className}`}
    aria-hidden
  >
    {/* Blob body - rounded friendly shape */}
    <path
      d="M60 12c-26 0-48 22-48 48s22 48 48 48 48-22 48-48S86 12 60 12z"
      fill="rgba(255,255,255,0.25)"
      stroke="rgba(255,255,255,0.5)"
      strokeWidth="2"
    />
    {/* Eyes - big cartoon dots */}
    <ellipse cx="42" cy="52" rx="6" ry="8" fill="rgba(255,255,255,0.95)" />
    <ellipse cx="78" cy="52" rx="6" ry="8" fill="rgba(255,255,255,0.95)" />
    <circle cx="43" cy="51" r="2" fill="rgba(100,80,120,0.5)" />
    <circle cx="79" cy="51" r="2" fill="rgba(100,80,120,0.5)" />
    {/* Smile */}
    <path
      d="M44 68 Q60 82 76 68"
      stroke="rgba(255,255,255,0.9)"
      strokeWidth="3"
      strokeLinecap="round"
      fill="none"
    />
    {/* Blush */}
    <ellipse cx="32" cy="62" rx="5" ry="3" fill="rgba(255,255,255,0.2)" />
    <ellipse cx="88" cy="62" rx="5" ry="3" fill="rgba(255,255,255,0.2)" />
  </svg>
);
