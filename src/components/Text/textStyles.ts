/** The type scale (design-system §3), largest first. */
export const TEXT_STYLES = [
  'count',
  'display',
  'heading',
  'title',
  'button',
  'strong',
  'body',
  'label',
  'caption',
] as const;
export type TextStyle = (typeof TEXT_STYLES)[number];
