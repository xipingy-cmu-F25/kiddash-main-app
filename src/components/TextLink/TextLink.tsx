import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cx } from '../cx';
import styles from './TextLink.module.css';

export interface TextLinkProps extends Omit<LinkProps, 'children'> {
  children: ReactNode;
}

/** Underlined in-app link with a 48px target (“‹ Back to pickup”, “Demo controls”). */
export function TextLink({ className, ...rest }: TextLinkProps) {
  return <Link className={cx(styles.link, className)} {...rest} />;
}
