import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../../utils/cx';
import styles from './TextLink.module.css';

type AsLink = { to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>;
type AsButton = { to?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;
export type TextLinkProps = (AsLink | AsButton) & {
  /** Remove the side padding so the text lines up with the content edge. */ flush?: boolean;
};

/** Underlined text action with a 48 px target. A route link with `to`, otherwise a button. */
export function TextLink({ flush, className, ...props }: TextLinkProps) {
  const classes = cx(styles.link, flush && styles.flush, className);
  if (props.to !== undefined) return <Link className={classes} {...props} />;
  const { type = 'button', ...rest } = props;
  return <button type={type} className={classes} {...rest} />;
}
