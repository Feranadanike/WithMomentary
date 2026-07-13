/**
 * Art & theme reference for React Native / native app.
 * Copy this file (or the constants below) into your mobile project.
 * Use react-native-svg for SVG paths; expo-linear-gradient or react-native-linear-gradient for gradients.
 */

// =============================================================================
// 1. COLOUR PALETTE (use in StyleSheet / theme)
// =============================================================================

export const Colors = {
  // UI (from tailwind.config)
  misty: '#F8F9FA',
  dustySlate: '#8B9DC3',
  steelBlue: '#4A6FA5',
  blushPink: '#FF6B9D',
  sageGreen: '#A8D5BA',
  coolCharcoal: '#1A1A1A',
  pearlGrey: '#F0F0F0',
  timelineBlue: '#6B8DD6',
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  accent: '#EC4899',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',

  // Landing accent (coral/peach)
  coral: '#f5c4b5',
  coralHover: '#f8d0c4',
  coralText: '#2d1b4e',

  // Sparkle / stars
  sparkleDarkStroke: '#D4CCE8',
  sparkleDarkFillStart: 'rgba(200,190,220,0.35)',
  sparkleDarkFillEnd: 'rgba(230,222,248,0.55)',
  sparkleLightStroke: 'rgba(255,255,255,0.9)',
  sparkleLightFillStart: 'rgba(255,255,255,0.4)',
  sparkleLightFillEnd: 'rgba(255,255,255,0.85)',
};

// =============================================================================
// 2. BACKGROUND GRADIENTS (135deg = diagonal top-left to bottom-right)
// For LinearGradient: angle 135° → use start/end or equivalent in your lib.
// =============================================================================

/** Light theme: 7 stops */
export const gradientLight = {
  angle: 135,
  colors: ['#510a77', '#894aaa', '#a986bb', '#c9a0de', '#f1d3ff', '#eec9ff', '#9d5cba'] as const,
};

/** Dark theme: 8 stops */
export const gradientDark = {
  angle: 135,
  colors: [
    '#28023c', '#250536', '#3d0c58', '#622c7f',
    '#8b5fa1', '#a773be', '#9839c3', '#500a76',
  ] as const,
};

/** Landing overlay (deeper purple over base). Use as overlay with opacity. */
export const landingOverlay = {
  colors: [
    'rgba(26,10,46,0.85)',
    'rgba(45,20,75,0.75)',
    'rgba(60,25,90,0.7)',
    'rgba(75,35,110,0.65)',
  ] as const,
  angle: 135,
};

/** Onboarding modal card (purple gradient) */
export const onboardingCardGradient = {
  colors: [
    'rgba(120,80,160,0.95)',
    'rgba(160,100,180,0.9)',
    'rgba(140,80,160,0.95)',
  ] as const,
  angle: 135,
};

// =============================================================================
// 3. SPARKLE STAR (4-point, curved) – use with react-native-svg
// =============================================================================

/** Single sparkle path in unit coords; scale and translate per star. */
export const SPARKLE_PATH =
  'M 0,-1 C 0.25,-0.6 0.5,-0.2 0.7,0 C 0.5,0.2 0.25,0.6 0,1 C -0.25,0.6 -0.5,0.2 -0.7,0 C -0.5,-0.2 -0.25,-0.6 0,-1 Z';

/** Dark theme: star positions in 0–100 space (viewBox 0 0 100 100), size = scale. */
export const DARK_STARS = [
  { x: 12, y: 18, size: 0.7 },
  { x: 28, y: 55, size: 0.5 },
  { x: 45, y: 12, size: 0.9 },
  { x: 52, y: 48, size: 0.5 },
  { x: 18, y: 82, size: 0.6 },
  { x: 65, y: 72, size: 0.5 },
  { x: 78, y: 28, size: 0.6 },
  { x: 88, y: 88, size: 0.5 },
  { x: 35, y: 38, size: 0.6 },
  { x: 72, y: 52, size: 0.5 },
  { x: 8, y: 42, size: 0.7 },
  { x: 55, y: 78, size: 0.5 },
];

/** Light theme: star positions + opacity. */
export const LIGHT_STARS = [
  { x: 10, y: 22, size: 0.65, opacity: 1 },
  { x: 25, y: 58, size: 0.5, opacity: 0.85 },
  { x: 42, y: 14, size: 0.8, opacity: 1 },
  { x: 48, y: 45, size: 0.45, opacity: 0.7 },
  { x: 15, y: 78, size: 0.55, opacity: 0.9 },
  { x: 62, y: 68, size: 0.5, opacity: 0.8 },
  { x: 75, y: 32, size: 0.6, opacity: 0.9 },
  { x: 85, y: 85, size: 0.45, opacity: 0.75 },
  { x: 32, y: 35, size: 0.7, opacity: 0.95 },
  { x: 68, y: 52, size: 0.5, opacity: 0.8 },
  { x: 5, y: 48, size: 0.6, opacity: 0.85 },
  { x: 52, y: 82, size: 0.5, opacity: 0.7 },
  { x: 90, y: 18, size: 0.55, opacity: 0.9 },
  { x: 18, y: 62, size: 0.65, opacity: 0.85 },
];

// =============================================================================
// 4. CARTOON SVGs – path data for react-native-svg (Svg, Path, Circle, Ellipse, Rect)
// =============================================================================

/** CartoonMascot – blob with face. viewBox="0 0 120 120" */
export const CartoonMascotPaths = {
  viewBox: '0 0 120 120',
  body: { d: 'M60 12c-26 0-48 22-48 48s22 48 48 48 48-22 48-48S86 12 60 12z', fill: 'rgba(255,255,255,0.25)', stroke: 'rgba(255,255,255,0.5)', strokeWidth: 2 },
  eyeL: { cx: 42, cy: 52, rx: 6, ry: 8, fill: 'rgba(255,255,255,0.95)' },
  eyeR: { cx: 78, cy: 52, rx: 6, ry: 8, fill: 'rgba(255,255,255,0.95)' },
  pupilL: { cx: 43, cy: 51, r: 2, fill: 'rgba(100,80,120,0.5)' },
  pupilR: { cx: 79, cy: 51, r: 2, fill: 'rgba(100,80,120,0.5)' },
  smile: { d: 'M44 68 Q60 82 76 68', stroke: 'rgba(255,255,255,0.9)', strokeWidth: 3, fill: 'none' },
  blushL: { cx: 32, cy: 62, rx: 5, ry: 3, fill: 'rgba(255,255,255,0.2)' },
  blushR: { cx: 88, cy: 62, rx: 5, ry: 3, fill: 'rgba(255,255,255,0.2)' },
};

/** NoFeedCartoon. viewBox="0 0 140 100" */
export const NoFeedCartoonPaths = {
  viewBox: '0 0 140 100',
  body: { d: 'M70 20c-22 0-40 18-40 40s18 40 40 40 40-18 40-40S92 20 70 20z', fill: 'rgba(255,255,255,0.2)', stroke: 'rgba(255,255,255,0.4)', strokeWidth: 1.5 },
  eyeL: { cx: 58, cy: 48, r: 4, fill: 'rgba(255,255,255,0.9)' },
  eyeR: { cx: 82, cy: 48, r: 4, fill: 'rgba(255,255,255,0.9)' },
  smile: { d: 'M56 62 Q70 72 84 62', stroke: 'rgba(255,255,255,0.8)', strokeWidth: 2, fill: 'none' },
  bubble: { d: 'M95 25 L125 25 L125 45 L105 45 L100 52 L95 45 Z', fill: 'rgba(255,255,255,0.15)', stroke: 'rgba(255,255,255,0.35)', strokeWidth: 1.2 },
  label: 'No feed!', labelX: 115, labelY: 40,
};

/** CameraCartoon. viewBox="0 0 100 80" */
export const CameraCartoonPaths = {
  viewBox: '0 0 100 80',
  body: { x: 15, y: 25, width: 70, height: 45, rx: 8, fill: 'rgba(255,255,255,0.2)', stroke: 'rgba(255,255,255,0.45)', strokeWidth: 1.5 },
  lensOuter: { cx: 50, cy: 47, r: 14, fill: 'rgba(255,255,255,0.15)', stroke: 'rgba(255,255,255,0.4)', strokeWidth: 1.5 },
  lensInner: { cx: 50, cy: 47, r: 8, fill: 'rgba(255,255,255,0.25)' },
  flash: { x: 48, y: 18, width: 12, height: 10, rx: 2, fill: 'rgba(255,255,255,0.3)' },
  button: { cx: 75, cy: 38, r: 4, fill: 'rgba(255,255,255,0.4)' },
  faceEyeL: { cx: 35, cy: 62, r: 3, fill: 'rgba(255,255,255,0.7)' },
  faceEyeR: { cx: 65, cy: 62, r: 3, fill: 'rgba(255,255,255,0.7)' },
  faceSmile: { d: 'M38 68 Q50 74 62 68', stroke: 'rgba(255,255,255,0.6)', strokeWidth: 1.5, fill: 'none' },
};

/** LockHeartCartoon. viewBox="0 0 100 100" */
export const LockHeartCartoonPaths = {
  viewBox: '0 0 100 100',
  shackle: { d: 'M25 45 L25 55 C25 72 50 85 50 85 C50 85 75 72 75 55 L75 45', fill: 'rgba(255,255,255,0.15)', stroke: 'rgba(255,255,255,0.4)', strokeWidth: 2 },
  body: { x: 35, y: 35, width: 30, height: 25, rx: 4, fill: 'rgba(255,255,255,0.2)', stroke: 'rgba(255,255,255,0.45)', strokeWidth: 1.5 },
  keyhole: { cx: 50, cy: 58, r: 6, fill: 'rgba(255,255,255,0.25)' },
  keyholeSlot: { d: 'M50 65 L50 72 M47 68 L50 72 L53 68', stroke: 'rgba(255,255,255,0.5)', strokeWidth: 1.5, fill: 'none' },
  key: { d: 'M50 25 L50 35 M50 25 L44 30 M50 25 L56 30', stroke: 'rgba(255,255,255,0.4)', strokeWidth: 2, fill: 'none' },
  heart: { d: 'M50 78 C46 74 40 78 50 84 C60 78 54 74 50 78 Z', fill: 'rgba(255,200,220,0.5)', stroke: 'rgba(255,255,255,0.3)', strokeWidth: 1 },
};

// =============================================================================
// 5. RADIAL GLOWS (optional – for background atmosphere)
// CSS radial-gradient equivalents; in RN you can approximate with extra gradient layers or blur.
// =============================================================================

export const glowLight = [
  { ellipse: '100% 70%', at: '88% 50%', colors: ['rgba(244,236,247,0.7)', 'rgba(224,187,228,0.25)', 'transparent'] },
  { ellipse: '70% 50%', at: '75% 75%', colors: ['rgba(255,230,250,0.4)', 'transparent'] },
  { ellipse: '50% 50%', at: '30% 25%', colors: ['rgba(142,68,173,0.2)', 'transparent'] },
  { ellipse: '60% 40%', at: '15% 70%', colors: ['rgba(81,45,168,0.15)', 'transparent'] },
];

export const glowDark = [
  { ellipse: '120% 80%', at: '85% 50%', colors: ['rgba(192,143,255,0.5)', 'rgba(138,43,226,0.15)', 'transparent'] },
  { ellipse: '80% 60%', at: '70% 70%', colors: ['rgba(224,187,228,0.25)', 'transparent'] },
  { ellipse: '50% 40%', at: '25% 30%', colors: ['rgba(90,0,168,0.35)', 'transparent'] },
];
