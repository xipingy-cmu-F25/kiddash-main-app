import { useEffect, useRef, useState, type RefObject } from 'react';

export type CameraProblem = 'blocked' | 'unavailable';
export type CameraStatus = 'starting' | 'live' | 'stopped' | CameraProblem;

/** Browser camera errors → E02. `NotAllowedError` / `SecurityError` = the user or site blocked it. */
export function toCameraProblem(error: unknown): CameraProblem {
  const name = error instanceof DOMException || error instanceof Error ? error.name : '';
  return name === 'NotAllowedError' || name === 'SecurityError' ? 'blocked' : 'unavailable';
}

/**
 * Rear camera + QR decoding (product-spec §4.3), with `qr-scanner`.
 * - Opens `getUserMedia({ video: { facingMode: 'environment' } })` only while `active`.
 * - Stops as soon as one code is read, when `active` turns false, on unmount, and while the
 *   tab is hidden. Frames are decoded in memory and never saved.
 * - Remount (e.g. with a new `key`) to scan again after a read.
 * - No secure context (plain http on a phone) or no camera → 'unavailable'; denied → 'blocked'.
 */
export function useQrCamera(
  video: RefObject<HTMLVideoElement | null>,
  active: boolean,
  onRead: (text: string) => void,
): CameraStatus {
  const [status, setStatus] = useState<CameraStatus>('starting');
  const onReadRef = useRef(onRead);
  useEffect(() => {
    onReadRef.current = onRead;
  }, [onRead]);

  useEffect(() => {
    if (!active) return;
    const element = video.current;
    let cancelled = false;
    let scanner: { start(): Promise<void>; stop(): void; destroy(): void } | null = null;

    const fail = (problem: CameraProblem) => {
      if (!cancelled) setStatus(problem);
    };

    const open = async () => {
      if (!element || !window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        fail('unavailable');
        return;
      }
      try {
        const { default: QrScanner } = await import('qr-scanner');
        if (cancelled) return;
        const instance = new QrScanner(
          element,
          (result) => {
            if (cancelled) return;
            cancelled = true;
            instance.stop();
            setStatus('stopped');
            onReadRef.current(result.data);
          },
          {
            preferredCamera: 'environment',
            returnDetailedScanResult: true,
            maxScansPerSecond: 8,
          },
        );
        scanner = instance;
        await instance.start();
        if (!cancelled) setStatus('live');
      } catch (error) {
        scanner?.destroy();
        scanner = null;
        fail(toCameraProblem(error));
      }
    };

    const onVisibility = () => {
      if (!scanner || cancelled) return;
      if (document.hidden) {
        scanner.stop();
      } else {
        scanner.start().catch((error: unknown) => fail(toCameraProblem(error)));
      }
    };

    void open();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      scanner?.destroy();
    };
  }, [active, video]);

  return active ? status : 'stopped';
}
