import { Icon } from '../Icon/Icon';
import styles from './ArrivalStatus.module.css';

const COPY = {
  off: 'Location sharing is off',
  sharing: 'Sharing for this pickup only',
  manual: 'No location is being shared',
} as const;

/** Small row stating whether location sharing is on. Sharing starts only when the parent chooses it. */
export function ArrivalStatus({
  state,
  children,
}: {
  state: keyof typeof COPY;
  children?: string;
}) {
  return (
    <p className={styles.status}>
      <Icon name="pin" tone={state === 'sharing' ? 'default' : 'quiet'} />
      {children ?? COPY[state]}
    </p>
  );
}
