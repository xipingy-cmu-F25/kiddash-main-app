import type { ReactNode } from 'react';
import { Logo } from '@/components/atoms';
import './AppHeader.css';

/** 52 px app header: the logo, or a back control + title on focused flows, with one trailing control. */
export function AppHeader({ leading, title, trailing }: { leading?: ReactNode; title?: string; trailing?: ReactNode }) {
  return (
    <header className="kd-header">
      {leading ?? (title ? null : <Logo width={128} />)}
      {title && <h1 className="kd-type-title">{title}</h1>}
      {trailing && <div className="kd-header-trailing">{trailing}</div>}
    </header>
  );
}
