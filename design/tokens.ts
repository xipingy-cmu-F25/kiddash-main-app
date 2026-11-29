/**
 * Kiddash design tokens for TypeScript (charts, canvas, inline SVG, tests).
 * Mirrors design/tokens.css. In normal components prefer CSS: `var(--kd-*)`.
 * Keep both files in sync in the same PR.
 */

export const palette = {
  ink: '#3E322A',
  cocoa: '#6B5A4C',
  white: '#FFFFFF',
  clay: '#DE7462',
  honey: '#F6C35A',
  sage: '#5F7F68',
  blush: '#F79A8B',
  mist: '#E2EADE',
  sky: '#DCE7E5',
  line: '#D8CFC0',
  paper: '#FBF5EA',
  cream: '#FFFBF4',
  neutral50: '#F7F7F6',
  neutral100: '#ECECEB',
} as const;

export const color = {
  surface: palette.white,
  surfaceSubtle: palette.neutral50,
  text: palette.ink,
  muted: palette.cocoa,
  border: palette.line,
  action: palette.honey,
  decision: palette.clay,
  attention: palette.blush,
  remaining: palette.mist,
  pickedUp: palette.neutral100,
  successSoft: palette.mist,
  info: palette.sky,
  warning: palette.honey,
  disabled: palette.neutral100,
} as const;

/** px values; CSS uses the rem equivalents (px / 16). */
export const space = { 0: 0, 4: 4, 8: 8, 12: 12, 16: 16, 20: 20, 24: 24, 32: 32, 40: 40, 48: 48, 56: 56, 64: 64 } as const;
export const radius = { 4: 4, 8: 8, 12: 12, 16: 16, 24: 24, 28: 28, 32: 32, 48: 48 } as const;

export const text = {
  caption: { size: 12, lineHeight: 16, weight: 400 },
  label: { size: 12, lineHeight: 16, weight: 700 },
  body: { size: 16, lineHeight: 24, weight: 400 },
  strong: { size: 16, lineHeight: 24, weight: 700 },
  button: { size: 20, lineHeight: 28, weight: 700 },
  title: { size: 24, lineHeight: 32, weight: 700 },
  heading: { size: 28, lineHeight: 36, weight: 700 },
  display: { size: 32, lineHeight: 40, weight: 700 },
  count: { size: 48, lineHeight: 56, weight: 700 },
} as const;

export const motion = { pressMs: 120, stateMs: 180, entranceMs: 240, cameraMs: 600 } as const;

export const layout = {
  screenWidth: 402,
  screenHeight: 874,
  gutter: 24,
  contentWidth: 354,
  statusBar: 48,
  header: 52,
  content: 674,
  nav: 100,
  control: 56,
  controlCompact: 48,
  touchMin: 48,
  focusWidth: 3,
  hairline: 1,
  accentBar: 4,
  countHeight: 112,
  openRowHeight: 72,
  rowHeight: 56,
  pressShift: 4,
  focusOffset: 4,
  avatarSmall: 32,
  avatarLarge: 56,
  avatarRing: 2,
  outlineBold: 2,
  lip: 3,
  walkWidth: 12,
  walkEdge: 15,
  sheetPeek: 172,
} as const;

export const staleOpacity = 0.45;

export type PaletteName = keyof typeof palette;
export type ColorRole = keyof typeof color;
export type TextStyle = keyof typeof text;
