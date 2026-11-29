import { useEffect, useRef } from 'react';
import { Chip } from '../Chip/Chip';
import { Icon } from '../Icon/Icon';
import styles from './Scanner.module.css';
import { useQrCamera, type CameraStatus } from './useQrCamera';

export type ScannerState = 'ready' | 'captured' | 'invalid';

export interface ScannerProps {
  /** Camera runs only while true (T05 is open and waiting for a pass). */
  active: boolean;
  /** The decoded QR text, e.g. `kiddash-demo://pass/KD-…`. Called once; the camera then stops. */
  onRead: (text: string) => void;
  /** Called with 'blocked' / 'unavailable' when the camera can't start (→ E02). */
  onCameraStatus?: (status: CameraStatus) => void;
  state?: ScannerState;
}

const STATE_TEXT: Record<ScannerState, string> = {
  ready: 'Align the pickup code here',
  captured: 'Pickup pass captured',
  invalid: 'This pass can’t be used.',
};

/**
 * Scanner surface (design-system §6): ink surface, honey scan window with the live rear-camera
 * video. A read identifies a pass only; it never confirms identity or records a handoff.
 */
export function Scanner({ active, onRead, onCameraStatus, state = 'ready' }: ScannerProps) {
  const video = useRef<HTMLVideoElement>(null);
  const status = useQrCamera(video, active, onRead);
  useEffect(() => {
    onCameraStatus?.(status);
  }, [status, onCameraStatus]);

  return (
    <div className={styles.scanner} data-state={state} data-camera={status}>
      <div className={styles.window}>
        {/* Never `hidden`: qr-scanner treats a hidden video as off-screen. The icon covers it instead. */}
        <video ref={video} className={styles.video} muted playsInline aria-label="Camera view" />
        {status !== 'live' && (
          <span className={styles.cover}>
            <Icon name="qr" className={styles.placeholder} />
          </span>
        )}
      </div>
      <p className={styles.text}>{STATE_TEXT[state]}</p>
      {status === 'live' && <Chip tone="successSoft">Camera on</Chip>}
      {status === 'starting' && active && <Chip>Starting camera…</Chip>}
    </div>
  );
}
