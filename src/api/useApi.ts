import { useCallback, useEffect, useState, type DependencyList } from 'react';
import { api, ApiError } from './client';

export interface ApiState<T> {
  /**
   * Latest data. Kept while a refetch runs (after a backend change, reload(), or new deps),
   * so screens don't flash back to a skeleton.
   */
  data: T | undefined;
  /** Last error, always an ApiError (unknown failures are wrapped). Cleared on the next success. */
  error: ApiError | undefined;
  /** True until the first result (data or error) arrives. Show the loading state only then. */
  loading: boolean;
  /** Fetch again now (e.g. a "Try again" button). */
  reload: () => void;
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  const message = error instanceof Error ? error.message : String(error);
  return new ApiError('INVALID_STATE', message);
}

/**
 * Standard data hook every screen uses (docs/mock-api.md §2).
 *
 *   const { data, error, loading, reload } = useApi(() => api.teacher.getPickupBoard(classId), [classId]);
 *
 * - calls the loader on mount, whenever `deps` change, and on reload()
 * - refetches on every backend change (`api.subscribe`), including changes from another tab
 * - keeps the previous data while refetching
 * - ignores responses that arrive after a newer request started or after unmount
 *
 * Like useEffect, list every value the loader reads in `deps`.
 */
export function useApi<T>(loader: () => Promise<T>, deps: DependencyList): ApiState<T> {
  const [result, setResult] = useState<{ data?: T; error?: ApiError; settled: boolean }>({
    settled: false,
  });
  const [reloadCount, setReloadCount] = useState(0);
  const reload = useCallback(() => setReloadCount((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    let latest = 0;

    const fetchNow = () => {
      const id = ++latest;
      loader().then(
        (data) => {
          if (active && id === latest) setResult({ data, error: undefined, settled: true });
        },
        (err: unknown) => {
          if (active && id === latest)
            setResult((prev) => ({ data: prev.data, error: toApiError(err), settled: true }));
        },
      );
    };

    fetchNow();
    const unsubscribe = api.subscribe(fetchNow);
    return () => {
      active = false;
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps are supplied by the caller, like useEffect
  }, [...deps, reloadCount]);

  return { data: result.data, error: result.error, loading: !result.settled, reload };
}
