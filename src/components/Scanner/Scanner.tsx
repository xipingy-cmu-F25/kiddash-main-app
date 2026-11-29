import type { ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Scanner.module.css';

export type ScannerState = 'ready' | 'captured' | 'invalid';

const MESSAGE: Record<ScannerState, string> = {
  ready: 'Align the pickup code here',
  captured: '✓ Pickup pass verified',
  invalid: 'This pass can’t be used.',
};

export interface ScannerProps {
  state: ScannerState;
  message?: string;
  /** The live camera <video>. Without it the window shows the QR symbol. */
  children?: ReactNode;
}

/** Ink scanner surface with a honey scan window. A captured code identifies a pass; it never records a handoff. */
export function Scanner({ state, message, children }: ScannerProps) {
  return (
    <div className={styles.scanner} data-state={state} role="status" aria-live="polite">
      <div className={styles.window}>
        {children ?? (
          <Icon name={state === 'invalid' ? 'close' : 'qr'} size="large" tone="inverse" />
        )}
      </div>
      <p>{message ?? MESSAGE[state]}</p>
    </div>
  );
}
