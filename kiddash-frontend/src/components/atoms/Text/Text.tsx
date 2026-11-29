import type { ElementType, HTMLAttributes } from 'react';
import { cx } from '@/utils/cx';

export const TYPE_SCALE = ['count', 'display', 'heading', 'title', 'button', 'strong', 'body', 'caption'] as const;
export type TextVariant = (typeof TYPE_SCALE)[number];

export interface TextProps extends HTMLAttributes<HTMLElement> {
  variant?: TextVariant;
  as?: ElementType;
  muted?: boolean;
}

/** One step of the type scale. Pick the tag with `as` so headings stay real headings. */
export function Text({ variant = 'body', as: Tag = 'p', muted, className, ...rest }: TextProps) {
  return <Tag className={cx(`kd-type-${variant}`, muted && 'kd-muted', className)} {...rest} />;
}
