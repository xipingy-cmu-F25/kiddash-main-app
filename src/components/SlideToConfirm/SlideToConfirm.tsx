import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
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

/** Share of the track the knob must cross. */
const COMMIT = 0.85;
/** A tap only teaches: the knob peeks right and this hint shows for a moment. */
const HINT_TEXT = 'Slide the circle all the way to the right';
const HINT_MS = 2500;
/** Arrow keys move the knob this share of the track; reaching the end confirms. */
const KEY_STEP = 0.25;

/**
 * An action that one stray tap must not trigger. It reads as a track, not a button: a knob at the
 * left (it can carry the person's avatar), arrows on the track showing which way to go, and a trail
 * that fills in behind the knob as it moves. Past the end mark the track turns green (“Release to
 * confirm”). It only confirms by sliding: a tap makes the knob peek right and shows how. Keyboard and
 * assistive tech use it as a slider: Right arrow or End moves the knob, and reaching the end confirms.
 */
export function SlideToConfirm({
  title,
  subtitle,
  knob: rider,
  onProgress,
  loading = false,
  onConfirm,
}: SlideToConfirmProps) {
  const row = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; max: number; moved: boolean } | null>(null);
  const hintTimer = useRef<number | undefined>(undefined);
  const [dx, setDx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState(false);

  useEffect(() => () => window.clearTimeout(hintTimer.current), []);

  /** How far the knob can travel: until its right edge is as far from the row's as its left edge is now. */
  const travel = () => {
    if (!row.current || !knob.current) return 0;
    const r = row.current.getBoundingClientRect();
    const k = knob.current.getBoundingClientRect();
    return Math.max(0, r.right - k.right - (k.left - r.left) + dx);
  };

  const moveTo = (share: number, max = travel()) => {
    const next = Math.max(0, Math.min(1, share));
    setDx(next * max);
    setProgress(next);
    onProgress?.(next);
  };

  const confirm = () => {
    window.clearTimeout(hintTimer.current);
    setHint(false);
    moveTo(0);
    haptic('success');
    onConfirm();
  };

  const showHint = () => {
    setHint(true);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(false), HINT_MS);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (loading || event.button !== 0 || !knob.current) return;
    drag.current = { x: event.clientX, max: travel(), moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const next = Math.max(0, Math.min(d.max, event.clientX - d.x));
    if (next > 6) d.moved = true;
    moveTo(d.max ? next / d.max : 0, d.max);
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const done = event.type === 'pointerup' && d.max > 0 && dx >= d.max * COMMIT;
    if (done) confirm();
    else {
      moveTo(0, d.max);
      // A tap (no real drag) never confirms; it shows how to slide instead.
      if (!d.moved) showHint();
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (loading) return;
    const next =
      event.key === 'ArrowRight' || event.key === 'ArrowUp'
        ? progress + KEY_STEP
        : event.key === 'ArrowLeft' || event.key === 'ArrowDown'
          ? progress - KEY_STEP
          : event.key === 'End'
            ? 1
            : event.key === 'Home'
              ? 0
              : null;
    if (next === null) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        showHint();
      }
      return;
    }
    event.preventDefault();
    if (next >= 1) confirm();
    else moveTo(next);
  };

  return (
    <div
      ref={row}
      className={styles.row}
      role="slider"
      tabIndex={loading ? -1 : 0}
      aria-label={title}
      aria-description={subtitle}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      aria-valuetext={progress >= COMMIT ? 'Release to confirm' : `Slide to confirm: ${title}`}
      data-disabled={loading || undefined}
      data-hint={hint || undefined}
      data-dragging={dx > 0 || undefined}
      data-ready={progress >= COMMIT || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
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
          {hint ? HINT_TEXT : subtitle}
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
    </div>
  );
}
