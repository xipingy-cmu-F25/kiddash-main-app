import type { CSSProperties } from 'react';
import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/iconNames';
import { Text } from '../Text/Text';
import styles from './JourneyScene.module.css';

export type JourneyState = 'start' | 'moving' | 'near' | 'atGate' | 'complete' | 'manual';

const STATES: Record<JourneyState, { progress: number; icon: IconName }> = {
  start: { progress: 4, icon: 'pickup' },
  moving: { progress: 32, icon: 'pickup' },
  near: { progress: 66, icon: 'pickup' },
  atGate: { progress: 88, icon: 'pickup' },
  complete: { progress: 100, icon: 'check' },
  manual: { progress: 4, icon: 'pin' },
};

export interface JourneySceneProps {
  /** The host supplies the state explicitly; the scene never infers it from a location. */
  state: JourneyState;
  /** Headline over the scene, e.g. “A little closer.” or “You’re here.” */
  title: string;
  /** Line under the headline, e.g. “Justin is at school” or “North gate”. */
  subtitle?: string;
  /** Minutes to the gate. Shown as a large numeral instead of the headline while sharing. */
  etaMinutes?: number | null;
  etaLabel?: string;
}

/** Parent Pickup hero. Illustrative progress, not a live map. The manual path has a greyed traveller. */
export function JourneyScene({ state, title, subtitle, etaMinutes, etaLabel }: JourneySceneProps) {
  const s = STATES[state];
  return (
    <div className={styles.journey} data-state={state}>
      <div className={styles.caption}>
        {etaMinutes != null ? (
          <p>
            <Text as="span" variant="display">
              {etaMinutes}
            </Text>
            <br />
            <Text as="span" variant="caption" muted>
              {etaLabel}
            </Text>
          </p>
        ) : (
          <>
            <Text as="h2" variant="title">
              {title}
            </Text>
            {subtitle && (
              <Text variant="caption" muted>
                {subtitle}
              </Text>
            )}
          </>
        )}
      </div>
      <div className={styles.scene} aria-hidden="true">
        <span className={styles.cloud} />
        <div className={styles.school}>
          <i />
          <b />
          <b />
          <span />
        </div>
        <div className={styles.road} />
        <span
          className={styles.traveler}
          style={{ '--journey-position': `${s.progress}%` } as CSSProperties}
        >
          <Icon name={s.icon} />
        </span>
      </div>
    </div>
  );
}
