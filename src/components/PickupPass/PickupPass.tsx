import type { ReactNode } from 'react';
import { Chip } from '../Chip/Chip';
import { Icon } from '../Icon/Icon';
import { Text } from '../Text/Text';
import styles from './PickupPass.module.css';

export interface PickupPassProps {
  /** e.g. “David Han · Dad” */
  guardianLabel: string;
  /** e.g. “On Justin’s approved pickup list” */
  approval: string;
  /** Human-readable pass code. The teacher can type it when a scan isn't possible. */
  code: string;
  status: 'active' | 'expired' | 'revoked';
  /** The QR image for `qrPayload`. Until the QR renderer lands, the pass shows the code with a symbol. */
  qr?: ReactNode;
}

/** The parent's pickup pass. Showing a pass never means a child has been released. */
export function PickupPass({ guardianLabel, approval, code, status, qr }: PickupPassProps) {
  return (
    <div className={styles.pass} data-status={status}>
      <div className={styles.code}>{qr ?? <Icon name="qr" size="large" alt="" />}</div>
      <Text variant="button" as="p" aria-label={`Pass code ${code}`}>
        {code}
      </Text>
      <Text variant="strong">{guardianLabel}</Text>
      <Text variant="caption" muted>
        {approval}
      </Text>
      {status !== 'active' && (
        <Chip tone="attention">{status === 'expired' ? 'Pass expired' : 'Pass unavailable'}</Chip>
      )}
    </div>
  );
}
