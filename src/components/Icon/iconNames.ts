/** Icons in src/assets/icons (Figma “Icon / *”, 14-5). */
export const ICON_NAMES = [
  'scan',
  'map',
  'pickup',
  'chat',
  'alerts',
  'search',
  'arrow',
  'back',
  'check',
  'close',
  'pin',
  'history',
  'qr',
  'menu',
] as const;
export type IconName = (typeof ICON_NAMES)[number];
