import React from 'react';

/** Small cartoon "No feed" character with speech bubble */
export const NoFeedCartoon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={`w-full max-w-[180px] mx-auto ${className}`} aria-hidden>
    <path d="M70 20c-22 0-40 18-40 40s18 40 40 40 40-18 40-40S92 20 70 20z" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
    <circle cx="58" cy="48" r="4" fill="rgba(255,255,255,0.9)" />
    <circle cx="82" cy="48" r="4" fill="rgba(255,255,255,0.9)" />
    <path d="M56 62 Q70 72 84 62" stroke="rgba(255,255,255,0.8)" strokeWidth="2" strokeLinecap="round" fill="none" />
    {/* Speech bubble */}
    <path d="M95 25 L125 25 L125 45 L105 45 L100 52 L95 45 Z" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
    <text x="115" y="40" textAnchor="middle" fill="rgba(255,255,255,0.95)" fontSize="10" fontFamily="system-ui">No feed!</text>
  </svg>
);

/** Happy camera cartoon */
export const CameraCartoon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={`w-full max-w-[120px] mx-auto ${className}`} aria-hidden>
    <rect x="15" y="25" width="70" height="45" rx="8" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
    <circle cx="50" cy="47" r="14" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" />
    <circle cx="50" cy="47" r="8" fill="rgba(255,255,255,0.25)" />
    <rect x="48" y="18" width="12" height="10" rx="2" fill="rgba(255,255,255,0.3)" />
    <circle cx="75" cy="38" r="4" fill="rgba(255,255,255,0.4)" />
    {/* Face */}
    <circle cx="35" cy="62" r="3" fill="rgba(255,255,255,0.7)" />
    <circle cx="65" cy="62" r="3" fill="rgba(255,255,255,0.7)" />
    <path d="M38 68 Q50 74 62 68" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
  </svg>
);

/** Lock with a heart - "yours only" */
export const LockHeartCartoon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={`w-full max-w-[120px] mx-auto ${className}`} aria-hidden>
    <path d="M25 45 L25 55 C25 72 50 85 50 85 C50 85 75 72 75 55 L75 45" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
    <rect x="35" y="35" width="30" height="25" rx="4" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
    <circle cx="50" cy="58" r="6" fill="rgba(255,255,255,0.25)" />
    <path d="M50 65 L50 72 M47 68 L50 72 L53 68" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M50 25 L50 35 M50 25 L44 30 M50 25 L56 30" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" />
    {/* Small heart */}
    <path d="M50 78 C46 74 40 78 50 84 C60 78 54 74 50 78 Z" fill="rgba(255,200,220,0.5)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
  </svg>
);
