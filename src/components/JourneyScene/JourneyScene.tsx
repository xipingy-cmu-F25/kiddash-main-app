import type { CSSProperties, ReactNode } from 'react';
import { Avatar } from '../Avatar/Avatar';
import { Landmark } from '../CampusMap/landmarks';
import { cx } from '../cx';
import styles from './JourneyScene.module.css';

export type JourneyState = 'start' | 'moving' | 'near' | 'atGate' | 'complete' | 'manual';

/** How far along the road the traveller sits (0 = home, 1 = gate). Illustrative, never a GPS fix. */
const PROGRESS: Record<JourneyState, number> = {
  start: 0.16,
  manual: 0.16,
  moving: 0.4,
  near: 0.74,
  atGate: 1,
  complete: 1,
};

// The road, in the scene's 360 × 170 viewBox: home (left) to the gate (right).
const ROAD = { p0: [44, 132], p1: [124, 176], p2: [214, 94], p3: [282, 124] } as const;
const ROAD_PATH = 'M44 132C124 176 214 94 282 124';
const W = 360;
const H = 170;

/** A point on the road (cubic Bézier), as percentages of the scene. */
function roadPoint(t: number): { left: number; top: number } {
  const u = 1 - t;
  const { p0, p1, p2, p3 } = ROAD;
  const at = (i: 0 | 1) =>
    u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i];
  return { left: (at(0) / W) * 100, top: (at(1) / H) * 100 };
}

export interface JourneySceneProps {
  /** The screen picks the state from the API `stage`; the scene never infers it. */
  state: JourneyState;
  /** Headline on the card, e.g. “A little closer.” */
  title: string;
  /** Line under it, e.g. “Justin is at school”. */
  subtitle?: string;
  /** Minutes to the gate while a sharing trip is on the way: shown big instead of the title. */
  etaMinutes?: number | null;
  /** Under the minutes, e.g. “min to North gate”. */
  etaLabel?: string;
  /** Top-right status, e.g. a <Chip> “Sharing for this trip”. */
  status?: ReactNode;
  /** The parent (traveller) and the child, shown together when the pickup is complete. */
  traveller: { initials: string; avatarUrl?: string | null };
  child: { initials: string; avatarUrl?: string | null };
  /**
   * While the parent slides “I’m at school”: how far the slide is, 0 to 1. The traveller rides
   * the road from where they are to the gate in step with the finger, and the gate wakes up near
   * the end. Null or 0 when nobody is sliding.
   */
  slide?: number | null;
}

/**
 * Parent Pickup hero (Figma “Journey / Shared scene”, chunky style like the campus map): home on
 * the left, the North gate on the right, and the parent's avatar along the road. Illustrative
 * progress, not a live map. Manual updates grey the traveller and dash the road.
 */
export function JourneyScene({
  state,
  title,
  subtitle,
  etaMinutes,
  etaLabel,
  status,
  traveller,
  child,
  slide,
}: JourneySceneProps) {
  const sliding = slide != null && slide > 0;
  const from = PROGRESS[state];
  const spot = roadPoint(sliding ? from + (1 - from) * slide : from);
  const together = state === 'complete';
  return (
    <figure
      className={styles.journey}
      data-state={state}
      data-sliding={sliding || undefined}
      data-nearly={(sliding && slide >= 0.85) || undefined}
    >
      <figcaption className={styles.caption}>
        <div className={styles.captionText}>
          {etaMinutes != null ? (
            <p className={styles.eta}>
              <span className={styles.etaNumber}>{etaMinutes}</span>{' '}
              <span className={styles.subtitle}>{etaLabel}</span>
            </p>
          ) : (
            <>
              <p className={styles.title}>{title}</p>
              {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </>
          )}
        </div>
        {status}
      </figcaption>
      <div className={styles.scene} aria-hidden="true">
        <svg className={styles.backdrop} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          <rect className={styles.sky} width={W} height={H} />
          <circle className={cx(styles.sun, styles.o)} cx="178" cy="34" r="15" />
          <path
            className={cx(styles.cloud, styles.o)}
            d="M44 46a10 10 0 0 1 18-6 12 12 0 0 1 22 4 8 8 0 0 1 0 16H48a7 7 0 0 1-4-14z"
          />
          <path
            className={cx(styles.cloud, styles.o)}
            d="M250 30a8 8 0 0 1 14-5 10 10 0 0 1 18 3 7 7 0 0 1 0 14h-29a6 6 0 0 1-3-12z"
          />
          <path className={cx(styles.hill, styles.o)} d="M-4 104Q70 78 150 100T364 92V174H-4z" />
          <path
            className={cx(styles.ground, styles.o)}
            d="M-4 120Q90 104 200 118T364 112V174H-4z"
          />
          <path className={styles.roadEdge} d={ROAD_PATH} />
          <path className={styles.road} d={ROAD_PATH} />
          <path className={styles.dash} d={ROAD_PATH} />
          {/* Home: a chunky little house with a darker lip, like the campus landmarks. */}
          <g transform="translate(14 92)">
            <rect className={styles.lipFill} x="4" y="20" width="44" height="30" rx="6" />
            <rect
              className={cx(styles.cream, styles.o)}
              x="4"
              y="16"
              width="44"
              height="30"
              rx="6"
            />
            <path
              className={cx(styles.clay, styles.o)}
              d="M0 22q0-4 4-6l20-12q2-1 4 0l20 12q4 2 4 6z"
            />
            <rect
              className={cx(styles.honey, styles.o)}
              x="20"
              y="30"
              width="12"
              height="16"
              rx="4"
            />
            <rect className={cx(styles.sky, styles.o)} x="9" y="26" width="8" height="8" rx="2" />
          </g>
        </svg>
        <div className={styles.gate}>
          <Landmark kind="gate" />
        </div>
        <span
          className={cx(styles.traveller, together && styles.together)}
          style={
            {
              '--x': `${spot.left}%`,
              '--y': `${spot.top}%`,
              // The pin grows as it nears the gate, so the slide feels like arriving.
              '--grow': sliding ? 1 + slide * 0.35 : 1,
            } as CSSProperties
          }
        >
          <span className={styles.bubble}>
            <Avatar initials={traveller.initials} src={traveller.avatarUrl} size="small" />
            {together && <Avatar initials={child.initials} src={child.avatarUrl} size="small" />}
          </span>
          <span className={styles.tail} />
        </span>
      </div>
    </figure>
  );
}
