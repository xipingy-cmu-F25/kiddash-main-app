import { useMemo } from 'react';
import { qrPath } from './qr';
import styles from './PickupPass.module.css';

export interface PickupPassProps {
  /** The API `qrPayload` (“kiddash-demo://pass/…”). The teacher's scanner reads it. */
  payload: string;
  /** Human-readable pass code, for typing in when a scan isn't possible. */
  code: string;
  /** e.g. “David Han · Dad” */
  guardianLabel: string;
  /** e.g. “On Justin’s approved pickup list” */
  approval: string;
  status: 'active' | 'expired' | 'revoked';
}

/**
 * Figma “QR / Demo pickup pass”: a real, scannable QR of `payload` with the guardian and their
 * approval under it. An expired pass fades its QR (the screen says why). Showing a pass never means a child has been released.
 */
export function PickupPass({ payload, code, guardianLabel, approval, status }: PickupPassProps) {
  const qr = useMemo(() => qrPath(payload), [payload]);
  const quiet = 2;
  const box = qr.size + quiet * 2;
  const usable = status === 'active';
  return (
    <div className={styles.pass} data-status={status}>
      <div className={styles.code}>
        <svg
          className={styles.qr}
          viewBox={`${-quiet} ${-quiet} ${box} ${box}`}
          role="img"
          aria-label={usable ? `Pickup pass QR code ${code}` : `Expired pickup pass ${code}`}
          shapeRendering="crispEdges"
        >
          <rect x={-quiet} y={-quiet} width={box} height={box} className={styles.paper} />
          <path d={qr.d} className={styles.ink} />
        </svg>
      </div>
      <p className={styles.codeText}>
        <span className={styles.muted}>Code</span> {code}
      </p>
      <div className={styles.who}>
        <p className={styles.guardian}>{guardianLabel}</p>
        <p className={styles.approval}>✓ {approval}</p>
      </div>
    </div>
  );
}
