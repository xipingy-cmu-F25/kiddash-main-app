import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { cx } from '@/utils/cx';
import './TextLink.css';

type AsLink = { href: string } & AnchorHTMLAttributes<HTMLAnchorElement>;
type AsButton = { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;
export type TextLinkProps = AsLink | AsButton;

/** Underlined text action with a 48 px target. Renders a link with `href`, otherwise a button. */
export function TextLink(props: TextLinkProps) {
  if (props.href !== undefined) {
    const { className, ...rest } = props;
    return <a className={cx('kd-link', className)} {...rest} />;
  }
  const { className, type = 'button', ...rest } = props;
  return <button type={type} className={cx('kd-link', className)} {...rest} />;
}
