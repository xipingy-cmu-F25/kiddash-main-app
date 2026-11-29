import type { ReactNode } from 'react';
import { Chip, Icon } from '@/components/atoms';
import './PickupPass.css';

export interface PickupPassProps {
  studentName: string;
  guardianName: string;
  /** Human-readable pass code shown under the symbol. */
  code: string;
  status: 'active' | 'expired' | 'revoked';
  detail?: ReactNode;
}

/** The parent's pickup pass. Showing a pass does not mean a child has been released. */
export function PickupPass({ studentName, guardianName, code, status, detail }: PickupPassProps) {
  return (
    <div className="kd-pass" data-status={status}>
      {/* The mock backend issues a demo payload, so this is a symbol, not a scannable QR code. */}
      <Icon name="qr" className="kd-pass-symbol" alt="Pickup pass symbol" />
      <code>{code}</code>
      <strong>{studentName} · {guardianName}</strong>
      <p>Authorized guardian</p>
      <Chip tone={status === 'active' ? 'success' : 'attention'}>{status === 'active' ? 'Active pass' : status === 'expired' ? 'Expired pass' : 'Pass revoked'}</Chip>
      {detail && <p>{detail}</p>}
    </div>
  );
}
