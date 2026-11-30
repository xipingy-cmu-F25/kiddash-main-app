import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { haptic } from '../haptics';
import { Spinner } from '../Spinner/Spinner';
import styles from './SlideToConfirm.module.css';

export interface SlideToConfirmProps {
  title: string;
  /** Optional second line. The arrows already say “slide”, so most uses need none. */
  subtitle?: string;
  /** What rides in the knob, e.g. the person's <Avatar>. Without it the knob is a plain disc. */
  knob?: ReactNode;
  /** How far along the knob is while a finger is on it, 0 to 1; back to 0 on release. */
  onProgress?: (progress: number) => void;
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
 * An action that one stray tap must not trigger. It reads as a track, not a button: a knob at the
 * left (it can carry the person's avatar), arrows on the track showing which way to go, and a trail that fills in behind
 * the knob as it moves. Past the end mark the track turns green (“Release to confirm”).
 * Without dragging: tap twice (keyboard: Enter twice); the first tap only arms it and says so.
 */
export function SlideToConfirm({
  title,
  subtitle,
  knob: rider,
  onProgress,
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
    haptic('success');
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
    onProgress?.(d.max ? next / d.max : 0);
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
    onProgress?.(0);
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
      data-ready={progress >= COMMIT || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClick={onClick}
      // Never let the browser start its own drag (of the row or anything in it).
      onDragStart={(event) => event.preventDefault()}
    >
      {/* The trail: everything the knob has passed fills in behind it. */}
      <span
        className={styles.trail}
        aria-hidden="true"
        style={dx ? { width: `calc(var(--knob) + ${dx}px)` } : undefined}
      />
      <span
        ref={knob}
        className={styles.knob}
        aria-hidden="true"
        style={dx ? { transform: `translateX(${dx}px)` } : undefined}
      >
        {loading ? <Spinner /> : rider}
      </span>
      <span className={styles.text} style={progress ? { opacity: 1 - progress } : undefined}>
        <span className={styles.title}>{title}</span>
        <span className={styles.subtitle} aria-live="polite">
          {armed ? ARMED_TEXT : subtitle}
        </span>
      </span>
      {/* The arrows sit on the track, ahead of the knob, and point where it should go. */}
      <span
        className={styles.arrows}
        aria-hidden="true"
        style={progress ? { opacity: 1 - progress } : undefined}
      >
        <span>›</span>
        <span>›</span>
        <span>›</span>
      </span>
      <span className={styles.release} aria-hidden="true">
        Release to confirm
      </span>
    </button>
  );
}
