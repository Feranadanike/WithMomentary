/**
 * Colour palettes for customizable theme. Each palette has light/dark gradients and glows,
 * plus accent and overlay colours for landing/onboarding.
 */

export type ColourThemeId = 'purple' | 'blue' | 'green' | 'neutral' | 'coral' | 'amber' | 'indigo' | 'violet' | 'black' | 'white';

/** All colour theme ids in display order. */
export const COLOUR_THEME_IDS: ColourThemeId[] = ['purple', 'blue', 'green', 'coral', 'amber', 'indigo', 'violet', 'neutral', 'black', 'white'];

export interface ColourPalette {
  lightGradient: string;
  darkGradient: string;
  lightGlows: string;
  darkGlows: string;
  accent: string;
  accentHover: string;
  accentText: string;
  landingOverlay: string;
  onboardingCard: string;
}

export const COLOUR_PALETTES: Record<ColourThemeId, ColourPalette> = {
  purple: {
    lightGradient: 'linear-gradient(135deg, #510a77, #894aaa, #a986bb, #c9a0de, #f1d3ff, #eec9ff, #9d5cba)',
    darkGradient: 'linear-gradient(135deg, #28023c, #250536, #3d0c58, #622c7f, #8b5fa1, #a773be, #9839c3, #500a76)',
    lightGlows: 'radial-gradient(ellipse 100% 70% at 88% 50%, rgba(244,236,247,0.7) 0%, rgba(224,187,228,0.25) 45%, transparent 70%), radial-gradient(ellipse 70% 50% at 75% 75%, rgba(255,230,250,0.4) 0%, transparent 55%), radial-gradient(ellipse 50% 50% at 30% 25%, rgba(142,68,173,0.2) 0%, transparent 55%), radial-gradient(ellipse 60% 40% at 15% 70%, rgba(81,45,168,0.15) 0%, transparent 55%)',
    darkGlows: 'radial-gradient(ellipse 120% 80% at 85% 50%, rgba(192,143,255,0.5) 0%, rgba(138,43,226,0.15) 40%, transparent 70%), radial-gradient(ellipse 80% 60% at 70% 70%, rgba(224,187,228,0.25) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 25% 30%, rgba(90,0,168,0.35) 0%, transparent 60%)',
    accent: '#f5c4b5',
    accentHover: '#f8d0c4',
    accentText: '#2d1b4e',
    landingOverlay: 'linear-gradient(135deg, rgba(26,10,46,0.85) 0%, rgba(45,20,75,0.75) 40%, rgba(60,25,90,0.7) 70%, rgba(75,35,110,0.65) 100%)',
    onboardingCard: 'linear-gradient(135deg, rgba(120,80,160,0.95) 0%, rgba(160,100,180,0.9) 50%, rgba(140,80,160,0.95) 100%)',
  },
  blue: {
    lightGradient: 'linear-gradient(135deg, #0c4a6e, #0369a1, #0ea5e9, #38bdf8, #7dd3fc, #bae6fd, #0ea5e9)',
    darkGradient: 'linear-gradient(135deg, #0c1929, #0f2744, #164e63, #155e75, #0e7490, #06b6d4, #22d3ee, #0891b2)',
    lightGlows: 'radial-gradient(ellipse 100% 70% at 88% 50%, rgba(224,242,254,0.7) 0%, rgba(186,230,253,0.3) 45%, transparent 70%), radial-gradient(ellipse 70% 50% at 75% 75%, rgba(186,230,253,0.4) 0%, transparent 55%), radial-gradient(ellipse 50% 50% at 30% 25%, rgba(56,189,248,0.2) 0%, transparent 55%), radial-gradient(ellipse 60% 40% at 15% 70%, rgba(3,105,161,0.15) 0%, transparent 55%)',
    darkGlows: 'radial-gradient(ellipse 120% 80% at 85% 50%, rgba(56,189,248,0.4) 0%, rgba(6,182,212,0.15) 40%, transparent 70%), radial-gradient(ellipse 80% 60% at 70% 70%, rgba(34,211,238,0.2) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 25% 30%, rgba(21,94,117,0.35) 0%, transparent 60%)',
    accent: '#7dd3fc',
    accentHover: '#bae6fd',
    accentText: '#0c1929',
    landingOverlay: 'linear-gradient(135deg, rgba(12,25,41,0.85) 0%, rgba(15,39,68,0.75) 40%, rgba(22,78,99,0.7) 70%, rgba(14,116,144,0.65) 100%)',
    onboardingCard: 'linear-gradient(135deg, rgba(21,94,117,0.95) 0%, rgba(6,182,212,0.9) 50%, rgba(8,145,178,0.95) 100%)',
  },
  green: {
    lightGradient: 'linear-gradient(135deg, #14532d, #166534, #22c55e, #4ade80, #86efac, #bbf7d0, #22c55e)',
    darkGradient: 'linear-gradient(135deg, #052e16, #064e3b, #065f46, #047857, #059669, #10b981, #34d399, #047857)',
    lightGlows: 'radial-gradient(ellipse 100% 70% at 88% 50%, rgba(220,252,231,0.7) 0%, rgba(187,247,208,0.3) 45%, transparent 70%), radial-gradient(ellipse 70% 50% at 75% 75%, rgba(187,247,208,0.4) 0%, transparent 55%), radial-gradient(ellipse 50% 50% at 30% 25%, rgba(74,222,128,0.2) 0%, transparent 55%), radial-gradient(ellipse 60% 40% at 15% 70%, rgba(22,101,52,0.15) 0%, transparent 55%)',
    darkGlows: 'radial-gradient(ellipse 120% 80% at 85% 50%, rgba(52,211,153,0.4) 0%, rgba(16,185,129,0.15) 40%, transparent 70%), radial-gradient(ellipse 80% 60% at 70% 70%, rgba(16,185,129,0.2) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 25% 30%, rgba(4,120,87,0.35) 0%, transparent 60%)',
    accent: '#86efac',
    accentHover: '#bbf7d0',
    accentText: '#052e16',
    landingOverlay: 'linear-gradient(135deg, rgba(5,46,22,0.85) 0%, rgba(6,78,59,0.75) 40%, rgba(6,95,70,0.7) 70%, rgba(4,120,87,0.65) 100%)',
    onboardingCard: 'linear-gradient(135deg, rgba(6,95,70,0.95) 0%, rgba(16,185,129,0.9) 50%, rgba(4,120,87,0.95) 100%)',
  },
  neutral: {
    lightGradient: 'linear-gradient(135deg, #374151, #4b5563, #6b7280, #9ca3af, #d1d5db, #e5e7eb, #6b7280)',
    darkGradient: 'linear-gradient(135deg, #111827, #1f2937, #374151, #4b5563, #6b7280, #9ca3af, #6b7280, #374151)',
    lightGlows: 'radial-gradient(ellipse 100% 70% at 88% 50%, rgba(243,244,246,0.6) 0%, rgba(229,231,235,0.25) 45%, transparent 70%), radial-gradient(ellipse 70% 50% at 75% 75%, rgba(229,231,235,0.35) 0%, transparent 55%), radial-gradient(ellipse 50% 50% at 30% 25%, rgba(156,163,175,0.2) 0%, transparent 55%), radial-gradient(ellipse 60% 40% at 15% 70%, rgba(75,85,99,0.12) 0%, transparent 55%)',
    darkGlows: 'radial-gradient(ellipse 120% 80% at 85% 50%, rgba(156,163,175,0.3) 0%, rgba(75,85,99,0.15) 40%, transparent 70%), radial-gradient(ellipse 80% 60% at 70% 70%, rgba(107,114,128,0.2) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 25% 30%, rgba(55,65,81,0.3) 0%, transparent 60%)',
    accent: '#f3f4f6',
    accentHover: '#e5e7eb',
    accentText: '#111827',
    landingOverlay: 'linear-gradient(135deg, rgba(17,24,39,0.85) 0%, rgba(31,41,55,0.75) 40%, rgba(55,65,81,0.7) 70%, rgba(75,85,99,0.65) 100%)',
    onboardingCard: 'linear-gradient(135deg, rgba(55,65,81,0.95) 0%, rgba(75,85,99,0.9) 50%, rgba(55,65,81,0.95) 100%)',
  },
  coral: {
    lightGradient: 'linear-gradient(135deg, #881337, #9f1239, #e11d48, #fb7185, #fda4af, #fecdd3, #e11d48)',
    darkGradient: 'linear-gradient(135deg, #4c0519, #881337, #9f1239, #be123c, #e11d48, #fb7185, #f43f5e, #9f1239)',
    lightGlows: 'radial-gradient(ellipse 100% 70% at 88% 50%, rgba(255,241,242,0.7) 0%, rgba(254,205,211,0.3) 45%, transparent 70%), radial-gradient(ellipse 70% 50% at 75% 75%, rgba(254,226,226,0.4) 0%, transparent 55%), radial-gradient(ellipse 50% 50% at 30% 25%, rgba(251,113,133,0.2) 0%, transparent 55%), radial-gradient(ellipse 60% 40% at 15% 70%, rgba(190,18,60,0.15) 0%, transparent 55%)',
    darkGlows: 'radial-gradient(ellipse 120% 80% at 85% 50%, rgba(251,113,133,0.4) 0%, rgba(225,29,72,0.15) 40%, transparent 70%), radial-gradient(ellipse 80% 60% at 70% 70%, rgba(253,164,175,0.25) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 25% 30%, rgba(159,18,57,0.35) 0%, transparent 60%)',
    accent: '#fda4af',
    accentHover: '#fecdd3',
    accentText: '#4c0519',
    landingOverlay: 'linear-gradient(135deg, rgba(76,5,25,0.85) 0%, rgba(136,19,55,0.75) 40%, rgba(159,18,57,0.7) 70%, rgba(190,18,60,0.65) 100%)',
    onboardingCard: 'linear-gradient(135deg, rgba(159,18,57,0.95) 0%, rgba(225,29,72,0.9) 50%, rgba(190,18,60,0.95) 100%)',
  },
  amber: {
    lightGradient: 'linear-gradient(135deg, #78350f, #b45309, #d97706, #f59e0b, #fbbf24, #fde68a, #d97706)',
    darkGradient: 'linear-gradient(135deg, #451a03, #78350f, #92400e, #b45309, #d97706, #f59e0b, #fbbf24, #b45309)',
    lightGlows: 'radial-gradient(ellipse 100% 70% at 88% 50%, rgba(255,251,235,0.7) 0%, rgba(254,243,199,0.3) 45%, transparent 70%), radial-gradient(ellipse 70% 50% at 75% 75%, rgba(254,249,195,0.4) 0%, transparent 55%), radial-gradient(ellipse 50% 50% at 30% 25%, rgba(251,191,36,0.2) 0%, transparent 55%), radial-gradient(ellipse 60% 40% at 15% 70%, rgba(217,119,6,0.15) 0%, transparent 55%)',
    darkGlows: 'radial-gradient(ellipse 120% 80% at 85% 50%, rgba(251,191,36,0.35) 0%, rgba(245,158,11,0.15) 40%, transparent 70%), radial-gradient(ellipse 80% 60% at 70% 70%, rgba(253,230,138,0.2) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 25% 30%, rgba(180,83,9,0.35) 0%, transparent 60%)',
    accent: '#fde68a',
    accentHover: '#fef3c7',
    accentText: '#451a03',
    landingOverlay: 'linear-gradient(135deg, rgba(69,26,3,0.85) 0%, rgba(120,53,15,0.75) 40%, rgba(146,64,14,0.7) 70%, rgba(180,83,9,0.65) 100%)',
    onboardingCard: 'linear-gradient(135deg, rgba(146,64,14,0.95) 0%, rgba(217,119,6,0.9) 50%, rgba(180,83,9,0.95) 100%)',
  },
  indigo: {
    lightGradient: 'linear-gradient(135deg, #312e81, #3730a3, #4f46e5, #6366f1, #818cf8, #a5b4fc, #4f46e5)',
    darkGradient: 'linear-gradient(135deg, #1e1b4b, #312e81, #3730a3, #4338ca, #4f46e5, #6366f1, #818cf8, #3730a3)',
    lightGlows: 'radial-gradient(ellipse 100% 70% at 88% 50%, rgba(238,242,255,0.7) 0%, rgba(199,210,254,0.3) 45%, transparent 70%), radial-gradient(ellipse 70% 50% at 75% 75%, rgba(224,231,255,0.4) 0%, transparent 55%), radial-gradient(ellipse 50% 50% at 30% 25%, rgba(129,140,248,0.2) 0%, transparent 55%), radial-gradient(ellipse 60% 40% at 15% 70%, rgba(79,70,229,0.15) 0%, transparent 55%)',
    darkGlows: 'radial-gradient(ellipse 120% 80% at 85% 50%, rgba(129,140,248,0.4) 0%, rgba(79,70,229,0.15) 40%, transparent 70%), radial-gradient(ellipse 80% 60% at 70% 70%, rgba(165,180,252,0.25) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 25% 30%, rgba(67,56,202,0.35) 0%, transparent 60%)',
    accent: '#a5b4fc',
    accentHover: '#c7d2fe',
    accentText: '#1e1b4b',
    landingOverlay: 'linear-gradient(135deg, rgba(30,27,75,0.85) 0%, rgba(49,46,129,0.75) 40%, rgba(55,48,163,0.7) 70%, rgba(67,56,202,0.65) 100%)',
    onboardingCard: 'linear-gradient(135deg, rgba(55,48,163,0.95) 0%, rgba(79,70,229,0.9) 50%, rgba(67,56,202,0.95) 100%)',
  },
  violet: {
    lightGradient: 'linear-gradient(135deg, #4c1d95, #5b21b6, #7c3aed, #8b5cf6, #a78bfa, #c4b5fd, #7c3aed)',
    darkGradient: 'linear-gradient(135deg, #2e1065, #4c1d95, #5b21b6, #6d28d9, #7c3aed, #8b5cf6, #a78bfa, #5b21b6)',
    lightGlows: 'radial-gradient(ellipse 100% 70% at 88% 50%, rgba(245,243,255,0.7) 0%, rgba(237,233,254,0.3) 45%, transparent 70%), radial-gradient(ellipse 70% 50% at 75% 75%, rgba(237,233,254,0.4) 0%, transparent 55%), radial-gradient(ellipse 50% 50% at 30% 25%, rgba(196,181,253,0.2) 0%, transparent 55%), radial-gradient(ellipse 60% 40% at 15% 70%, rgba(124,58,237,0.15) 0%, transparent 55%)',
    darkGlows: 'radial-gradient(ellipse 120% 80% at 85% 50%, rgba(167,139,250,0.4) 0%, rgba(124,58,237,0.15) 40%, transparent 70%), radial-gradient(ellipse 80% 60% at 70% 70%, rgba(196,181,253,0.25) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 25% 30%, rgba(109,40,217,0.35) 0%, transparent 60%)',
    accent: '#c4b5fd',
    accentHover: '#ddd6fe',
    accentText: '#2e1065',
    landingOverlay: 'linear-gradient(135deg, rgba(46,16,101,0.85) 0%, rgba(76,29,149,0.75) 40%, rgba(91,33,182,0.7) 70%, rgba(109,40,217,0.65) 100%)',
    onboardingCard: 'linear-gradient(135deg, rgba(91,33,182,0.95) 0%, rgba(124,58,237,0.9) 50%, rgba(109,40,217,0.95) 100%)',
  },
  black: {
    lightGradient: 'linear-gradient(135deg, #0f0f0f, #1a1a1a, #262626, #333, #404040, #525252, #262626)',
    darkGradient: 'linear-gradient(135deg, #000, #0a0a0a, #141414, #1a1a1a, #262626, #333, #1a1a1a, #0a0a0a)',
    lightGlows: 'radial-gradient(ellipse 80% 50% at 80% 40%, rgba(255,255,255,0.06) 0%, transparent 50%), radial-gradient(ellipse 60% 40% at 20% 70%, rgba(255,255,255,0.04) 0%, transparent 50%)',
    darkGlows: 'radial-gradient(ellipse 90% 60% at 85% 30%, rgba(255,255,255,0.05) 0%, transparent 55%), radial-gradient(ellipse 70% 50% at 15% 80%, rgba(255,255,255,0.03) 0%, transparent 50%)',
    accent: '#e5e5e5',
    accentHover: '#f5f5f5',
    accentText: '#0a0a0a',
    landingOverlay: 'linear-gradient(135deg, rgba(0,0,0,0.9) 0%, rgba(10,10,10,0.85) 40%, rgba(20,20,20,0.8) 70%, rgba(26,26,26,0.75) 100%)',
    onboardingCard: 'linear-gradient(135deg, rgba(20,20,20,0.98) 0%, rgba(38,38,38,0.95) 50%, rgba(26,26,26,0.98) 100%)',
  },
  white: {
    lightGradient: 'linear-gradient(135deg, #fafafa, #f5f5f5, #f0f0f0, #e5e5e5, #fafafa, #fff, #f0f0f0)',
    darkGradient: 'linear-gradient(135deg, #171717, #262626, #404040, #525252, #737373, #a3a3a3, #525252, #262626)',
    lightGlows: 'radial-gradient(ellipse 100% 70% at 90% 30%, rgba(0,0,0,0.04) 0%, transparent 50%), radial-gradient(ellipse 70% 50% at 10% 70%, rgba(0,0,0,0.03) 0%, transparent 50%)',
    darkGlows: 'radial-gradient(ellipse 80% 50% at 85% 40%, rgba(255,255,255,0.06) 0%, transparent 50%), radial-gradient(ellipse 60% 40% at 20% 70%, rgba(255,255,255,0.04) 0%, transparent 50%)',
    accent: '#171717',
    accentHover: '#262626',
    accentText: '#fafafa',
    landingOverlay: 'linear-gradient(135deg, rgba(250,250,250,0.92) 0%, rgba(245,245,245,0.9) 40%, rgba(240,240,240,0.88) 70%, rgba(255,255,255,0.9) 100%)',
    onboardingCard: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(245,245,245,0.92) 50%, rgba(250,250,250,0.95) 100%)',
  },
};
