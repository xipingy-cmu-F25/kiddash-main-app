import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Icon } from '../Icon/Icon';
import { Spinner } from '../Spinner/Spinner';
import styles from './SlideToConfirm.module.css';

export interface SlideToConfirmProps {
  title: string;
  /** Says what sliding does, e.g. “Slide to tell Ms. Chen you’re at the North gate”. */
  subtitle?: string;
  /** Shows a spinner in the knob and blocks the control. */
  loading?: boolean;
  onConfirm: () => void;
}

/** How long a first tap stays armed for the second one. */
const ARMED_MS = 4000;
/** Share of the track the knob must cross. */
const COMMIT = 0.85;
const ARMED_TEXT = 'Tap again to confirm';

/**
 * An action that one stray tap must not trigger. Slide the knob to the end, or tap twice
 * (keyboard: Enter twice): the first tap only arms it and says so. Same chunky look as OpenRow.
 */
export function SlideToConfirm({
  title,
  subtitle,
  loading = false,
  onConfirm,
}: SlideToConfirmProps) {
  const knob = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; max: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);
  const disarm = useRef<number | undefined>(undefined);
  const [dx, setDx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [armed, setArmed] = useState(false);

  useEffect(() => () => window.clearTimeout(disarm.current), []);

  const confirm = () => {
    window.clearTimeout(disarm.current);
    setArmed(false);
    onConfirm();
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (loading || event.button !== 0 || !knob.current) return;
    const row = event.currentTarget.getBoundingClientRect();
    const k = knob.current.getBoundingClientRect();
    // The knob travels until its right edge is as far from the row's as its left edge is now.
    const max = Math.max(0, row.right - k.right - (k.left - row.left));
    drag.current = { x: event.clientX, max, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const next = Math.max(0, Math.min(d.max, event.clientX - d.x));
    if (next > 6) d.moved = true;
    setDx(next);
    setProgress(d.max ? next / d.max : 0);
  };

  const onPointerEnd = (event: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const done = event.type === 'pointerup' && d.max > 0 && dx >= d.max * COMMIT;
    // A drag ends with a click on the same button: that click must not count as a tap.
    skipClick.current = d.moved;
    setDx(0);
    setProgress(0);
    if (done) confirm();
  };

  const onClick = () => {
    if (skipClick.current) {
      skipClick.current = false;
      return;
    }
    if (armed) {
      confirm();
      return;
    }
    setArmed(true);
    window.clearTimeout(disarm.current);
    disarm.current = window.setTimeout(() => setArmed(false), ARMED_MS);
  };

  return (
    <button
      type="button"
      className={styles.row}
      disabled={loading}
      aria-busy={loading || undefined}
      data-armed={armed || undefined}
      data-dragging={dx > 0 || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClick={onClick}
      // The arrow is an image: without this the browser starts dragging the picture instead.
      onDragStart={(event) => event.preventDefault()}
    >
      <span
        ref={knob}
        className={styles.knob}
        aria-hidden="true"
        style={dx ? { transform: `translateX(${dx}px)` } : undefined}
      >
        {loading ? <Spinner /> : <Icon name="arrow" />}
      </span>
      <span className={styles.text} style={progress ? { opacity: 1 - progress } : undefined}>
        <span className={styles.title}>{title}</span>
        <span className={styles.subtitle} aria-live="polite">
          {armed ? ARMED_TEXT : subtitle}
        </span>
      </span>
    </button>
  );
}
