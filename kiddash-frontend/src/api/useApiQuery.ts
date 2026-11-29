import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';
import { api } from './client';

export interface QueryState<T> {
  data: T | undefined;
  error: unknown;
  /** True only until the first result arrives; refreshes keep showing the previous data. */
  loading: boolean;
  reload: () => void;
}

/**
 * Load data and keep it fresh: re-runs when `deps` change and whenever the backend reports a change
 * (including one made in another tab, e.g. a parent tapping "I'm at the gate").
 */
export function useApiQuery<T>(load: () => Promise<T>, deps: DependencyList): QueryState<T> {
  const [state, setState] = useState<{ data: T | undefined; error: unknown; loading: boolean }>({ data: undefined, error: null, loading: true });
  const latest = useRef(0);
  const loader = useRef(load);
  loader.current = load;

  const reload = useCallback(() => {
    const run = ++latest.current;
    loader.current().then(
      (data) => { if (run === latest.current) setState({ data, error: null, loading: false }); },
      (error) => { if (run === latest.current) setState((s) => ({ data: s.data, error, loading: false })); },
    );
  }, []);

  useEffect(() => {
    reload();
    const unsubscribe = api.subscribe(reload);
    return () => { latest.current++; unsubscribe(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...state, reload };
}
