import type { ReactNode } from 'react';
import type { ApiError } from '../../../api/client';
import { Button, Chip, Notice, Skeleton, TextLink, type SkeletonShape } from '../../../components';
import styles from './screen.module.css';

/** First load of a screen (design-system §7). Later refetches keep the old data on screen. */
export function LoadingState({
  shapes = ['title', 'tile', 'row', 'row'],
  label = 'Loading',
}: {
  shapes?: SkeletonShape[];
  label?: string;
}) {
  return <Skeleton shapes={shapes} label={label} />;
}

/** “Offline · Last sync 3:14 PM” (E04 chip). Read screens keep their last data and show this. */
export function OfflineChip({ error }: { error: ApiError | undefined }) {
  if (error?.code !== 'OFFLINE') return null;
  const label = error.details.lastSyncLabel;
  return (
    <Chip tone="warning">
      {typeof label === 'string' ? `Offline · Last sync ${label}` : 'Offline'}
    </Chip>
  );
}

/**
 * A screen that failed before it had any data. NOT_FOUND gets “We couldn’t find that” and a
 * way back (mock-api §5); everything else can be retried.
 */
export function ErrorState({
  error,
  onRetry,
  backTo = '/teacher',
  backLabel = 'Back to pickup',
}: {
  error: ApiError;
  onRetry: () => void;
  backTo?: string;
  backLabel?: string;
}) {
  if (error.code === 'NOT_FOUND') {
    return (
      <div className={styles.stack}>
        <Notice tone="warning" title="We couldn’t find that" role="alert" />
        <TextLink to={backTo}>{backLabel}</TextLink>
      </div>
    );
  }
  return (
    <div className={styles.stack}>
      <OfflineChip error={error} />
      <Notice
        tone="warning"
        role="alert"
        title={error.code === 'OFFLINE' ? 'You’re offline.' : 'We couldn’t load this.'}
      >
        <p>Check the connection and try again.</p>
      </Notice>
      <Button variant="secondary" size="compact" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

/**
 * Standard “loading → error → content” switch for a useApi() result.
 * Content renders as soon as data exists, even if a later refetch failed (offline chip on top).
 */
export function ApiContent<T>({
  state,
  children,
  shapes,
  backTo,
  backLabel,
}: {
  state: { data: T | undefined; error: ApiError | undefined; loading: boolean; reload: () => void };
  children: (data: T) => ReactNode;
  shapes?: SkeletonShape[];
  backTo?: string;
  backLabel?: string;
}) {
  if (state.data !== undefined)
    return (
      <>
        <OfflineChip error={state.error} />
        {children(state.data)}
      </>
    );
  if (state.error)
    return (
      <ErrorState
        error={state.error}
        onRetry={state.reload}
        backTo={backTo}
        backLabel={backLabel}
      />
    );
  return <LoadingState shapes={shapes} />;
}
