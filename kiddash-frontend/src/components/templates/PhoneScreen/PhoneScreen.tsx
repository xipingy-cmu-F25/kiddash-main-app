import type { ReactNode } from 'react';
import './PhoneScreen.css';

export interface PhoneScreenProps {
  header?: ReactNode;
  /** Scrolling content region with 24 px margins. */
  children: ReactNode;
  /** Pinned above the navigation: the primary action of the screen. */
  action?: ReactNode;
  nav?: ReactNode;
}

/** The 402 × 874 reference screen: header, scrolling content, pinned action, bottom navigation. */
export function PhoneScreen({ header, children, action, nav }: PhoneScreenProps) {
  return (
    <div className="kd-app">
      <div className="kd-screen">
        {header}
        <main className="kd-content">{children}</main>
        {action && <div className="kd-screen-action">{action}</div>}
        {nav}
      </div>
    </div>
  );
}
