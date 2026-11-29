/** The shared icon set (src/assets/icons/icon-*.svg). */
export const ICON_NAMES = [
  'scan',
  'map',
  'pickup',
  'chat',
  'alerts',
  'search',
  'back',
  'check',
  'close',
  'pin',
  'history',
  'qr',
  'arrow',
  'menu',
] as const;
export type IconName = (typeof ICON_NAMES)[number];
