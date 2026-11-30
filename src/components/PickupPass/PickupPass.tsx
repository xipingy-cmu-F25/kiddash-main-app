import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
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
 * A usable code can be enlarged to fill the screen (tap it, or “Make it bigger”), which is easier to scan at the gate.
 */
export function PickupPass({ payload, code, guardianLabel, approval, status }: PickupPassProps) {
  const qr = useMemo(() => qrPath(payload), [payload]);
  const [large, setLarge] = useState(false);
  const usable = status === 'active';
  return (
    <div className={styles.pass} data-status={status}>
      {/* The button below does the same for keyboards and screen readers. */}
      <div
        className={styles.code}
        data-zoomable={usable || undefined}
        onClick={usable ? () => setLarge(true) : undefined}
      >
        <Qr qr={qr} label={usable ? `Pickup code QR ${code}` : `Expired pickup code ${code}`} />
      </div>
      <p className={styles.codeText}>
        <span className={styles.muted}>Code</span> {code}
      </p>
      {usable && (
        <button type="button" className={styles.zoom} onClick={() => setLarge(true)}>
          Make it bigger
        </button>
      )}
      <div className={styles.who}>
        <p className={styles.guardian}>{guardianLabel}</p>
        <p className={styles.approval}>✓ {approval}</p>
      </div>
      {large && usable && (
        <LargeCode
          qr={qr}
          code={code}
          guardianLabel={guardianLabel}
          onClose={() => setLarge(false)}
        />
      )}
    </div>
  );
}

type QrShape = ReturnType<typeof qrPath>;
const QUIET = 2;

function Qr({ qr, label }: { qr: QrShape; label: string }) {
  const box = qr.size + QUIET * 2;
  return (
    <svg
      className={styles.qr}
      viewBox={`${-QUIET} ${-QUIET} ${box} ${box}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect x={-QUIET} y={-QUIET} width={box} height={box} className={styles.paper} />
      <path d={qr.d} className={styles.ink} />
    </svg>
  );
}

/** The code alone on a white screen, as large as the phone allows. Tap anywhere or Esc to close. */
function LargeCode({
  qr,
  code,
  guardianLabel,
  onClose,
}: {
  qr: QrShape;
  code: string;
  guardianLabel: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return createPortal(
    <div
      className={styles.large}
      role="dialog"
      aria-modal="true"
      aria-label="Pickup code, enlarged"
      onClick={onClose}
    >
      <div className={styles.largeQr}>
        <Qr qr={qr} label={`Large pickup code ${code}`} />
      </div>
      <p className={styles.largeCode}>{code}</p>
      <p className={styles.guardian}>{guardianLabel}</p>
      <button type="button" className={styles.zoom} autoFocus onClick={onClose}>
        Done
      </button>
    </div>,
    document.body,
  );
}
